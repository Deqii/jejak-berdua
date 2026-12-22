"use client";

import { useMemo, useState } from "react";
import { LogoMark } from "@/components/auth/artwork";
import { SignOutButton } from "@/components/auth/sign-out-button";
import type {
  DraftPin,
  JourneyMark,
  MapFocus,
} from "@/lib/map/types";
import { summarizeJourney } from "@/lib/map/summary";
import type { PlaceSearchResult } from "@/lib/search/types";
import { JourneySummaryCard } from "./journey-summary";
import MapView from "./map-view";
import { PlaceSearch } from "./place-search";

interface HomeMapProps {
  marks: JourneyMark[];
}

export function HomeMap({ marks }: HomeMapProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<DraftPin | null>(null);
  const [focus, setFocus] = useState<MapFocus | null>(null);
  const [manualHint, setManualHint] = useState(false);
  const summary = useMemo(() => summarizeJourney(marks), [marks]);

  function handleSelectPlace(place: PlaceSearchResult) {
    setSelectedId(null);
    setDraft({ lat: place.lat, lng: place.lng });
    setFocus({ lat: place.lat, lng: place.lng, key: Date.now() });
    setManualHint(false);
  }

  function handleManualPlace() {
    setSelectedId(null);
    setDraft(null);
    setManualHint(true);
  }

  function handleMapClick(lat: number, lng: number) {
    setSelectedId(null);
    setDraft({ lat, lng });
    setManualHint(false);
  }

  function handleSelectMark(id: string) {
    setSelectedId(id);
    setFocus(null);
  }

  return (
    <>
      <div className="absolute inset-0">
        <MapView
          marks={marks}
          selectedId={selectedId}
          onSelect={handleSelectMark}
          draft={draft}
          focus={focus}
          onMapClick={handleMapClick}
          onDraftMove={(lat, lng) => setDraft({ lat, lng })}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-4 top-4 z-[1100] flex flex-wrap items-start gap-3">
        <div className="pointer-events-auto flex h-14 items-center gap-2.5 rounded-full border-2 border-white bg-jb-paper px-5 pl-4 shadow-jb-md">
          <LogoMark width={25} height={34} />
          <h1 className="font-display text-[22px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
            Jejak <span className="text-jb-rose-600">Berdua</span>
          </h1>
        </div>

        <div className="pointer-events-auto order-last w-full min-w-0 md:order-none md:w-auto md:max-w-[520px] md:flex-1">
          <PlaceSearch
            onSelect={handleSelectPlace}
            onManualPlace={handleManualPlace}
          />
        </div>

        <div className="pointer-events-auto ml-auto md:order-last">
          <SignOutButton />
        </div>
      </div>

      <div className="absolute inset-x-3 bottom-3 z-[1100] md:bottom-4 md:left-4 md:right-auto">
        <JourneySummaryCard summary={summary} />
      </div>

      {manualHint ? (
        <div
          role="status"
          className="pointer-events-none absolute inset-x-4 bottom-24 z-[1100] mx-auto max-w-sm rounded-jb-20 border-2 border-white bg-jb-paper px-4 py-3 text-center shadow-jb-md"
        >
          <p className="font-body text-sm font-semibold text-jb-cocoa-700">
            Ketuk peta untuk menaruh pin.
          </p>
        </div>
      ) : null}
    </>
  );
}
