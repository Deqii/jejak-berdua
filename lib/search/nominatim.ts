import type { PlaceSearchResult } from "./types";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const CACHE_TTL_MS = 24 * 60 * 60 * 1000;
const MAX_CACHE_ENTRIES = 200;
const MIN_INTERVAL_MS = 1000;
const REQUEST_TIMEOUT_MS = 8000;
const RESULT_LIMIT = 5;

const DEFAULT_USER_AGENT =
  "JejakBerdua/1.0 (+https://github.com/Deqii/jejak-berdua)";

interface CacheEntry {
  expiresAt: number;
  results: PlaceSearchResult[];
}

interface NominatimItem {
  place_id: number | string;
  display_name: string;
  lat: string;
  lon: string;
  name?: string;
}

const cache = new Map<string, CacheEntry>();
let nextSlotAt = 0;

export function normalizeQuery(rawQuery: string): string {
  return rawQuery.trim().replace(/\s+/g, " ").toLowerCase();
}

function cacheKey(query: string): string {
  return `id|${query}`;
}

function readCache(key: string): PlaceSearchResult[] | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }
  return entry.results;
}

function writeCache(key: string, results: PlaceSearchResult[]): void {
  cache.delete(key);
  cache.set(key, { expiresAt: Date.now() + CACHE_TTL_MS, results });
  while (cache.size > MAX_CACHE_ENTRIES) {
    const oldest = cache.keys().next().value;
    if (oldest === undefined) break;
    cache.delete(oldest);
  }
}

async function acquireSlot(): Promise<void> {
  const now = Date.now();
  const slot = Math.max(now, nextSlotAt);
  nextSlotAt = slot + MIN_INTERVAL_MS;
  const delay = slot - now;
  if (delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

function buildHeaders(): HeadersInit {
  const userAgent =
    process.env.NOMINATIM_USER_AGENT?.trim() || DEFAULT_USER_AGENT;
  const contactEmail = process.env.NOMINATIM_EMAIL?.trim();

  return {
    "User-Agent": userAgent,
    Accept: "application/json",
    "Accept-Language": "id",
    ...(contactEmail ? { From: contactEmail } : {}),
  };
}

function parseResults(payload: unknown): PlaceSearchResult[] {
  if (!Array.isArray(payload)) return [];

  const results: PlaceSearchResult[] = [];
  const seen = new Set<string>();

  for (const item of payload as NominatimItem[]) {
    const lat = Number(item.lat);
    const lng = Number(item.lon);
    if (!Number.isFinite(lat) || !Number.isFinite(lng)) continue;

    const id = String(item.place_id);
    if (seen.has(id)) continue;
    seen.add(id);

    const name =
      item.name?.trim() || item.display_name.split(",")[0]?.trim() || "";

    results.push({
      id,
      name,
      displayName: item.display_name,
      lat,
      lng,
    });

    if (results.length >= RESULT_LIMIT) break;
  }

  return results;
}

export async function searchPlaces(
  rawQuery: string,
  options: { signal?: AbortSignal } = {},
): Promise<PlaceSearchResult[]> {
  const query = normalizeQuery(rawQuery);
  if (!query) return [];

  const key = cacheKey(query);
  const cached = readCache(key);
  if (cached) return cached;

  await acquireSlot();

  const url = new URL(NOMINATIM_URL);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "jsonv2");
  url.searchParams.set("limit", String(RESULT_LIMIT));
  url.searchParams.set("addressdetails", "1");
  url.searchParams.set("accept-language", "id");

  const timeout = AbortSignal.timeout(REQUEST_TIMEOUT_MS);
  const signal = options.signal
    ? AbortSignal.any([options.signal, timeout])
    : timeout;

  const response = await fetch(url, {
    headers: buildHeaders(),
    cache: "no-store",
    signal,
  });

  if (!response.ok) {
    throw new Error(`Nominatim responded with ${response.status}`);
  }

  const results = parseResults(await response.json());
  writeCache(key, results);
  return results;
}
