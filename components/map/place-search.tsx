"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, MapPinPlus, Search } from "lucide-react";
import type { PlaceSearchResult } from "@/lib/search/types";

type SearchStatus = "idle" | "loading" | "results" | "empty" | "error";

interface PlaceSearchProps {
  onSelect: (place: PlaceSearchResult) => void;
  onManualPlace: () => void;
}

const COOLDOWN_MS = 1000;

export function PlaceSearch({ onSelect, onManualPlace }: PlaceSearchProps) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<PlaceSearchResult[]>([]);
  const [status, setStatus] = useState<SearchStatus>("idle");
  const [coolingDown, setCoolingDown] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const cooldownTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const requestId = useRef(0);

  useEffect(() => {
    return () => {
      if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    };
  }, []);

  useEffect(() => {
    if (status === "idle") return;

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setStatus("idle");
        setResults([]);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setStatus("idle");
        setResults([]);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [status]);

  function startCooldown() {
    setCoolingDown(true);
    if (cooldownTimer.current) clearTimeout(cooldownTimer.current);
    cooldownTimer.current = setTimeout(() => setCoolingDown(false), COOLDOWN_MS);
  }

  async function runSearch() {
    const trimmed = query.trim();
    if (!trimmed || status === "loading" || coolingDown) return;

    const id = ++requestId.current;
    setStatus("loading");
    setResults([]);

    try {
      const response = await fetch(`/api/lokasi?q=${encodeURIComponent(trimmed)}`, {
        cache: "no-store",
      });
      if (id !== requestId.current) return;

      if (!response.ok) {
        setStatus("error");
        return;
      }

      const data = (await response.json()) as {
        results?: PlaceSearchResult[];
      };
      const next = data.results ?? [];
      setResults(next);
      setStatus(next.length > 0 ? "results" : "empty");
    } catch {
      if (id === requestId.current) setStatus("error");
    } finally {
      if (id === requestId.current) startCooldown();
    }
  }

  function handleChange(value: string) {
    setQuery(value);
    if (status !== "idle") {
      setStatus("idle");
      setResults([]);
    }
  }

  function choosePlace(place: PlaceSearchResult) {
    setQuery(place.name);
    setStatus("idle");
    setResults([]);
    onSelect(place);
  }

  function placeManually() {
    setStatus("idle");
    setResults([]);
    onManualPlace();
  }

  const isSearching = status === "loading";

  return (
    <div ref={containerRef} className="relative w-full">
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          void runSearch();
        }}
        className="relative"
      >
        <label htmlFor="cari-tempat" className="sr-only">
          Cari tempat
        </label>
        <Search
          width={22}
          height={22}
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-jb-cocoa-500 md:left-[18px]"
        />
        <input
          id="cari-tempat"
          type="search"
          value={query}
          onChange={(event) => handleChange(event.target.value)}
          placeholder="Cari tempat di peta"
          autoComplete="off"
          className="h-[52px] w-full rounded-full border-2 border-jb-white bg-jb-paper pr-[100px] pl-12 font-body text-base font-semibold text-jb-cocoa-900 shadow-jb-md placeholder:text-jb-cocoa-500 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:h-14 md:pr-[108px] md:pl-[52px]"
        />
        <button
          type="submit"
          disabled={isSearching || coolingDown}
          className="absolute top-1 right-1 flex h-11 items-center justify-center gap-2 rounded-full bg-jb-rose-600 px-[18px] font-display text-base font-semibold text-jb-white transition-colors hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60 md:top-1.5 md:right-1.5 md:px-5"
        >
          {isSearching ? (
            <Loader2 width={18} height={18} className="animate-spin" aria-hidden="true" />
          ) : null}
          {isSearching ? "Mencari" : "Cari"}
        </button>
      </form>

      {status !== "idle" ? (
        <div className="absolute inset-x-0 top-[calc(100%+8px)] overflow-hidden rounded-jb-20 border-2 border-jb-white bg-jb-paper shadow-jb-lg">
          {status === "loading" ? (
            <p
              role="status"
              aria-live="polite"
              className="px-4 py-3 font-body text-sm font-semibold text-jb-cocoa-700"
            >
              Mencari tempat...
            </p>
          ) : null}

          {status === "results" ? (
            <ul role="list" className="max-h-80 overflow-y-auto py-1">
              {results.map((place) => (
                <li key={place.id}>
                  <button
                    type="button"
                    onClick={() => choosePlace(place)}
                    className="flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-jb-blush-50 focus-visible:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
                  >
                    <MapPinPlus
                      width={20}
                      height={20}
                      aria-hidden="true"
                      className="mt-0.5 flex-none text-jb-rose-600"
                    />
                    <span className="min-w-0">
                      <span className="block truncate font-body text-sm font-bold text-jb-cocoa-900">
                        {place.name}
                      </span>
                      <span className="mt-0.5 line-clamp-2 block font-body text-xs font-semibold text-jb-cocoa-500">
                        {place.displayName}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          ) : null}

          {status === "empty" ? (
            <div role="status" aria-live="polite" className="p-4">
              <p className="font-display text-[17px] font-semibold text-jb-cocoa-900">
                Tempat tidak ditemukan
              </p>
              <p className="mt-1 font-body text-sm font-semibold text-jb-cocoa-700">
                Coba nama yang lebih umum, atau ketuk peta untuk menaruh pin
                sendiri.
              </p>
              <button
                type="button"
                onClick={placeManually}
                className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-full border-2 border-jb-line bg-jb-white font-display text-[15px] font-semibold text-jb-cocoa-900 shadow-jb-secondary transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
              >
                <MapPinPlus width={20} height={20} aria-hidden="true" />
                Taruh pin di peta
              </button>
            </div>
          ) : null}

          {status === "error" ? (
            <div role="alert" className="p-4">
              <p className="font-display text-[17px] font-semibold text-jb-cocoa-900">
                Pencarian sedang bermasalah
              </p>
              <p className="mt-1 font-body text-sm font-semibold text-jb-cocoa-700">
                Periksa koneksi lalu coba lagi, atau taruh pin langsung di peta.
              </p>
              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  onClick={() => void runSearch()}
                  disabled={coolingDown}
                  className="flex h-11 flex-1 items-center justify-center rounded-full bg-jb-rose-600 font-display text-[15px] font-semibold text-jb-white transition-colors hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Coba lagi
                </button>
                <button
                  type="button"
                  onClick={placeManually}
                  className="flex h-11 flex-1 items-center justify-center gap-2 rounded-full border-2 border-jb-line bg-jb-white font-display text-[15px] font-semibold text-jb-cocoa-900 transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
                >
                  <MapPinPlus width={18} height={18} aria-hidden="true" />
                  Taruh pin
                </button>
              </div>
            </div>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}
