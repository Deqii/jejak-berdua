"use client";

import "leaflet/dist/leaflet.css";
import { DomEvent, latLngBounds, type LeafletEvent } from "leaflet";
import { LocateFixed } from "lucide-react";
import { useEffect, useMemo, useRef } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { createHeartIcon, createPinIcon } from "./pin-icons";
import { sortByVisitDate } from "@/lib/map/trail";
import type { DraftPin, MapFocus, MapMark } from "@/lib/map/types";

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

const TRAIL_STYLE = {
  color: "var(--color-jb-rose-500)",
  weight: 4,
  opacity: 1,
  lineCap: "round" as const,
  lineJoin: "round" as const,
  dashArray: "0.1 10",
};

interface LeafletMapProps {
  marks: readonly MapMark[];
  selectedId?: string | null;
  draft?: DraftPin | null;
  focus?: MapFocus | null;
  center?: [number, number];
  zoom?: number;
  onSelect?: (id: string, element: HTMLElement | null) => void;
  onMapClick?: (lat: number, lng: number) => void;
  onDraftMove?: (lat: number, lng: number) => void;
}

function MapClickHandler({
  onMapClick,
}: {
  onMapClick?: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(event) {
      onMapClick?.(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

function MapFocusHandler({ focus }: { focus?: MapFocus | null }) {
  const map = useMap();

  useEffect(() => {
    if (!focus) return;
    const target: [number, number] = [focus.lat, focus.lng];
    map.flyTo(target, Math.max(map.getZoom(), 12), { duration: 1.6 });
  }, [focus, map]);

  return null;
}

function FitBoundsControl({ marks }: { marks: readonly MapMark[] }) {
  const map = useMap();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;
    DomEvent.disableClickPropagation(element);
    DomEvent.disableScrollPropagation(element);
  }, []);

  function handleClick() {
    if (marks.length === 0) return;

    if (marks.length === 1) {
      const only = marks[0];
      map.flyTo([only.lat, only.lng], Math.max(map.getZoom(), 12), {
        duration: 1.2,
      });
      return;
    }

    map.flyToBounds(
      latLngBounds(
        marks.map((mark) => [mark.lat, mark.lng] as [number, number]),
      ),
      { padding: [64, 64], maxZoom: 13, duration: 1.2 },
    );
  }

  return (
    <div ref={containerRef} className="absolute right-3 bottom-[224px] z-[1000] md:right-4 md:bottom-6">
      <button
        type="button"
        onClick={handleClick}
        disabled={marks.length === 0}
        aria-label="Lihat semua kenangan"
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-jb-white bg-jb-paper text-jb-rose-700 shadow-jb-md hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:opacity-50"
      >
        <LocateFixed aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
      </button>
    </div>
  );
}

export default function LeafletMap({
  marks,
  selectedId = null,
  draft = null,
  focus = null,
  center = [-2.2, 118],
  zoom = 5,
  onSelect,
  onMapClick,
  onDraftMove,
}: LeafletMapProps) {
  const orderedMarks = useMemo(() => sortByVisitDate(marks), [marks]);
  const heartIcon = useMemo(() => createHeartIcon(), []);
  const draftIcon = useMemo(() => createPinIcon("", "draft"), []);
  const trailPositions = useMemo(
    () =>
      orderedMarks.map(
        (mark) => [mark.lat, mark.lng] as [number, number],
      ),
    [orderedMarks],
  );

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      minZoom={4}
      maxZoom={19}
      zoomControl={false}
      className="h-full w-full"
    >
      <TileLayer
        url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution={OSM_ATTRIBUTION}
        maxZoom={19}
      />
      <MapClickHandler onMapClick={onMapClick} />
      <MapFocusHandler focus={focus} />
      <FitBoundsControl marks={marks} />

      {trailPositions.length > 1 ? (
        <>
          <Polyline
            positions={trailPositions}
            pathOptions={TRAIL_STYLE}
            smoothFactor={0}
            noClip
          />
          {trailPositions.map((position, index) => (
            <Marker
              key={`trail-heart-${orderedMarks[index].id}`}
              position={position}
              icon={heartIcon}
              interactive={false}
              keyboard={false}
              zIndexOffset={-100}
            />
          ))}
        </>
      ) : null}

      {orderedMarks.map((mark) => {
        const isSelected = mark.id === selectedId;
        return (
          <Marker
            key={mark.id}
            position={[mark.lat, mark.lng]}
            icon={createPinIcon(
              mark.nama_lokasi,
              isSelected ? "selected" : "normal",
              mark.id,
            )}
            title={`${mark.nama_lokasi}, ${mark.tanggal_kunjungan}`}
            alt={`${mark.nama_lokasi}, ${mark.tanggal_kunjungan}`}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{
              click(event) {
                const target = event.target as {
                  getElement?: () => HTMLElement | null;
                };
                onSelect?.(mark.id, target.getElement?.() ?? null);
              },
            }}
          />
        );
      })}

      {draft ? (
        <Marker
          position={[draft.lat, draft.lng]}
          icon={draftIcon}
          draggable={Boolean(onDraftMove)}
          zIndexOffset={1500}
          alt="Pin draf, seret untuk memindahkan"
          eventHandlers={{
            drag(event: LeafletEvent) {
              const target = event.target as {
                getLatLng?: () => { lat: number; lng: number };
              };
              const latlng = target.getLatLng?.();
              if (latlng) onDraftMove?.(latlng.lat, latlng.lng);
            },
            dragend(event: LeafletEvent) {
              const target = event.target as {
                getLatLng?: () => { lat: number; lng: number };
              };
              const latlng = target.getLatLng?.();
              if (latlng) onDraftMove?.(latlng.lat, latlng.lng);
            },
          }}
        />
      ) : null}
    </MapContainer>
  );
}
