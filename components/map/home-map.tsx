"use client";

import { useState } from "react";
import MapView from "./map-view";
import { DEMO_MARKS } from "@/lib/map/demo-marks";

export function HomeMap() {
  const [selectedId, setSelectedId] = useState<string | null>(null);

  return (
    <MapView
      marks={DEMO_MARKS}
      selectedId={selectedId}
      onSelect={(id) => setSelectedId(id)}
    />
  );
}
