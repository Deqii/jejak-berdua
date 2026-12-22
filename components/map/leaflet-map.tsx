"use client";

import "leaflet/dist/leaflet.css";
import type { LeafletEvent } from "leaflet";
import { useMemo } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMapEvents,
} from "react-leaflet";
import { createHeartIcon, createPinIcon } from "./pin-icons";
import { sortByVisitDate } from "@/lib/map/trail";
import type { DraftPin, MapMark } from "@/lib/map/types";

const OSM_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors';

const TRAIL_STYLE = {
  color: "#E0457A",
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
  center?: [number, number];
  zoom?: number;
  onSelect?: (id: string) => void;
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

export default function LeafletMap({
  marks,
  selectedId = null,
  draft = null,
  center = [-2.2, 118],
  zoom = 5,
  onSelect,
  onMapClick,
  onDraftMove,
}: LeafletMapProps) {
  const orderedMarks = useMemo(() => sortByVisitDate(marks), [marks]);
  const heartIcon = useMemo(() => createHeartIcon(), []);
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
            )}
            title={`${mark.nama_lokasi}, ${mark.tanggal_kunjungan}`}
            alt={`${mark.nama_lokasi}, ${mark.tanggal_kunjungan}`}
            zIndexOffset={isSelected ? 1000 : 0}
            eventHandlers={{
              click() {
                onSelect?.(mark.id);
              },
            }}
          />
        );
      })}

      {draft ? (
        <Marker
          position={[draft.lat, draft.lng]}
          icon={createPinIcon("", "draft")}
          draggable={Boolean(onDraftMove)}
          zIndexOffset={1500}
          alt="Pin draf"
          eventHandlers={{
            dragend(event: LeafletEvent) {
              const target = event.target as { getLatLng?: () => { lat: number; lng: number } };
              const latlng = target.getLatLng?.();
              if (latlng) onDraftMove?.(latlng.lat, latlng.lng);
            },
          }}
        />
      ) : null}
    </MapContainer>
  );
}
