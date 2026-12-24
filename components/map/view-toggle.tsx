"use client";

import { List, Map } from "lucide-react";
import type { ViewMode } from "@/lib/map/types";

interface ViewToggleProps {
  view: ViewMode;
  onChange: (view: ViewMode) => void;
  className?: string;
}

const OPTION_BASE =
  "inline-flex h-11 items-center justify-center gap-2 rounded-full px-4 font-display text-base leading-none font-semibold transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900";
const OPTION_ACTIVE = "bg-jb-rose-600 text-jb-white";
const OPTION_IDLE = "text-jb-cocoa-900 hover:bg-jb-blush-50";

export function ViewToggle({ view, onChange, className }: ViewToggleProps) {
  return (
    <div
      role="group"
      aria-label="Tampilan"
      className={`h-14 items-center gap-1 rounded-full border-2 border-jb-white bg-jb-paper p-1 shadow-jb-md ${className ?? ""}`}
    >
      <button
        type="button"
        aria-pressed={view === "map"}
        onClick={() => onChange("map")}
        className={`${OPTION_BASE} ${view === "map" ? OPTION_ACTIVE : OPTION_IDLE}`}
      >
        <Map aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
        Peta
      </button>
      <button
        type="button"
        aria-pressed={view === "list"}
        onClick={() => onChange("list")}
        className={`${OPTION_BASE} ${view === "list" ? OPTION_ACTIVE : OPTION_IDLE}`}
      >
        <List aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
        Daftar
      </button>
    </div>
  );
}
