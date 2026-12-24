"use client";

import { List, Map, MapPinPlus } from "lucide-react";
import type { ViewMode } from "@/lib/map/types";

interface BottomNavProps {
  activeView: ViewMode;
  onChangeView: (view: ViewMode) => void;
  onCreate: () => void;
}

const NAV_BUTTON_BASE =
  "flex h-14 w-24 flex-col items-center justify-center gap-[3px] rounded-jb-xl font-display text-[13px] leading-none font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900";

export function BottomNav({
  activeView,
  onChangeView,
  onCreate,
}: BottomNavProps) {
  const mapActive = activeView === "map";
  const listActive = activeView === "list";

  return (
    <nav
      aria-label="Navigasi utama"
      className="pointer-events-auto absolute inset-x-3 bottom-3 z-[1100] flex h-[72px] items-center justify-between rounded-jb-nav border-2 border-jb-white bg-jb-paper px-3 shadow-jb-md md:hidden"
    >
      <button
        type="button"
        aria-pressed={mapActive}
        onClick={() => onChangeView("map")}
        className={`${NAV_BUTTON_BASE} ${
          mapActive
            ? "bg-jb-rose-600 text-jb-white"
            : "bg-transparent text-jb-cocoa-900 hover:bg-jb-blush-50"
        }`}
      >
        <Map aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        Peta
      </button>

      <button
        type="button"
        onClick={onCreate}
        aria-label="Tambah kenangan"
        className="absolute top-[-24px] left-1/2 -ml-[34px] flex h-[68px] w-[68px] items-center justify-center rounded-full border-4 border-jb-paper bg-jb-rose-600 text-jb-white shadow-jb-press transition-colors hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
      >
        <MapPinPlus
          aria-hidden="true"
          className="h-[30px] w-[30px]"
          strokeWidth={2}
        />
      </button>
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 font-display text-xs leading-none font-semibold text-jb-cocoa-700"
      >
        Tambah
      </span>

      <button
        type="button"
        aria-pressed={listActive}
        onClick={() => onChangeView("list")}
        className={`${NAV_BUTTON_BASE} ${
          listActive
            ? "bg-jb-rose-600 text-jb-white"
            : "bg-transparent text-jb-cocoa-900 hover:bg-jb-blush-50"
        }`}
      >
        <List aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        Daftar
      </button>
    </nav>
  );
}
