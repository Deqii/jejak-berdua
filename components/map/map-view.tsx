"use client";

import dynamic from "next/dynamic";

const LeafletMap = dynamic(() => import("./leaflet-map"), {
  ssr: false,
  loading: () => (
    <div
      className="flex h-full w-full items-center justify-center bg-jb-sea"
      role="status"
      aria-live="polite"
    >
      <p className="font-display text-lg font-semibold text-jb-cocoa-700">
        Memuat peta...
      </p>
    </div>
  ),
});

export default LeafletMap;
