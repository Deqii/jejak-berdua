import fs from "node:fs";
import path from "node:path";
import {
  createClient,
  type Session,
  type SupabaseClient,
} from "@supabase/supabase-js";
import type { BrowserContext, Page } from "@playwright/test";

function loadEnvFile() {
  const envPath = path.resolve(process.cwd(), ".env");
  if (!fs.existsSync(envPath)) return;

  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const separator = trimmed.indexOf("=");
    if (separator <= 0) continue;

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();
    if (!(key in process.env)) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

export const env = {
  url: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  serviceKey: process.env.SUPABASE_SECRET_KEY ?? "",
};

export const hasLiveSupabase = Boolean(
  env.url && env.anonKey && env.serviceKey,
);

export const E2E_TAG = "E2E JB018";

export const MISSING_SUPABASE_MESSAGE =
  "Set NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SECRET_KEY to run live tests.";

export function uniqueTestName(label: string): string {
  return `${E2E_TAG} ${label} ${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

export function createAdminClient(): SupabaseClient {
  if (!hasLiveSupabase) {
    throw new Error(MISSING_SUPABASE_MESSAGE);
  }
  return createClient(env.url, env.serviceKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function sessionForEmail(email: string): Promise<Session> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.generateLink({
    type: "magiclink",
    email,
  });
  if (error) throw new Error(`generateLink failed: ${error.message}`);

  const client = createClient(env.url, env.anonKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: verified, error: verifyError } = await client.auth.verifyOtp({
    type: "magiclink",
    token_hash: data.properties.hashed_token,
  });
  if (verifyError) {
    throw new Error(`verifyOtp failed: ${verifyError.message}`);
  }
  if (!verified.session) {
    throw new Error("verifyOtp did not return a session");
  }
  return verified.session;
}

export async function sessionForExistingAccount(): Promise<Session> {
  const admin = createAdminClient();
  const { data, error } = await admin.auth.admin.listUsers();
  if (error) throw new Error(`listUsers failed: ${error.message}`);
  if (data.users.length === 0) {
    throw new Error("No existing Supabase account is available for E2E tests.");
  }
  return sessionForEmail(data.users[0].email ?? "");
}

export function authCookies(session: Session, baseURL: string) {
  const ref = new URL(env.url).hostname.split(".")[0];
  const key = `sb-${ref}-auth-token`;
  const encoded =
    "base64-" +
    Buffer.from(JSON.stringify(session), "utf8").toString("base64url");
  const chunks = encoded.match(/.{1,3000}/g) ?? [];
  return chunks.map((value, index) => ({
    name: `${key}.${index}`,
    value,
    url: baseURL,
  }));
}

export function partnerClient(session: Session): SupabaseClient {
  return createClient(env.url, env.anonKey, {
    accessToken: async () => session.access_token,
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function loginAsAllowedAccount(
  context: BrowserContext,
  baseURL: string,
): Promise<{ session: Session; client: SupabaseClient }> {
  const session = await sessionForExistingAccount();
  await context.addCookies(authCookies(session, baseURL));
  return { session, client: partnerClient(session) };
}

interface TaggedMarkRow {
  id: string;
  nama_lokasi: string;
  photos: { storage_path: string }[] | null;
}

export async function cleanupTaggedMarks(
  client: SupabaseClient,
  tag = E2E_TAG,
): Promise<void> {
  const { data, error } = await client
    .from("marks")
    .select("id, nama_lokasi, photos(storage_path)")
    .like("nama_lokasi", `${tag}%`);
  if (error) {
    console.error("Failed to list tagged test marks:", error.message);
    return;
  }

  const rows = (data ?? []) as unknown as TaggedMarkRow[];
  if (rows.length === 0) return;

  const paths = rows
    .flatMap((row) => row.photos ?? [])
    .map((photo) => photo.storage_path)
    .filter((value): value is string => Boolean(value));
  if (paths.length > 0) {
    const { error: storageError } = await client.storage
      .from("photos")
      .remove(paths);
    if (storageError) {
      console.error("Failed to clean test photos:", storageError.message);
    }
  }

  const { error: deleteError } = await client
    .from("marks")
    .delete()
    .in(
      "id",
      rows.map((row) => row.id),
    );
  if (deleteError) {
    console.error("Failed to clean test marks:", deleteError.message);
  }
}

export async function waitForMapReady(page: Page): Promise<void> {
  await page.locator(".leaflet-container").waitFor({ state: "visible" });
}

export async function clickEmptyMapPoint(page: Page): Promise<void> {
  const point = await page.evaluate(() => {
    const map = document.querySelector(".leaflet-container");
    if (!map) return null;
    const rect = map.getBoundingClientRect();
    const blocked =
      ".leaflet-marker-icon, .leaflet-control, .leaflet-popup, [role='dialog'], [role='alertdialog'], aside, section, nav, header, footer, button, a, input";

    for (
      let y = Math.max(rect.top + 110, 130);
      y < rect.bottom - 110;
      y += 12
    ) {
      for (let x = rect.left + 16; x < rect.right - 16; x += 12) {
        const element = document.elementFromPoint(x, y);
        if (!element || !map.contains(element)) continue;
        if (element.closest(blocked)) continue;
        return { x, y };
      }
    }
    return null;
  });

  if (!point) {
    throw new Error("Could not find an unobstructed point on the map");
  }
  await page.mouse.click(point.x, point.y);
}

export function samplePng(): Buffer {
  return Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAIAAAACCAYAAABytg0kAAAAFElEQVR42mP8z8BQz0AEYBxVSF+FABJADveWkH6oAAAAAElFTkSuQmCC",
    "base64",
  );
}

export function sampleImageFiles(count: number) {
  return Array.from({ length: count }, (_, index) => ({
    name: `photo-${index + 1}.png`,
    mimeType: "image/png",
    buffer: samplePng(),
  }));
}

export async function countMarkers(page: Page): Promise<number> {
  return page.locator("[data-mark-id]").count();
}
