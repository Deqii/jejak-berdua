"use client";

import "leaflet/dist/leaflet.css";
import L, {
  DomEvent,
  latLngBounds,
  type LeafletEvent,
  type Marker as LeafletMarker,
  type Polyline as LeafletPolyline,
} from "leaflet";
import { LocateFixed } from "lucide-react";
import { animate } from "motion";
import { useEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
  MapContainer,
  Marker,
  Polyline,
  TileLayer,
  useMap,
  useMapEvents,
} from "react-leaflet";
import { HEART_PATH } from "@/components/artwork";
import { prefersReducedMotion } from "@/lib/motion/reduced-motion";
import { sortByVisitDate } from "@/lib/map/trail";
import type { DraftPin, MapFocus, MapMark } from "@/lib/map/types";
import { createHeartIcon, createPinIcon } from "./pin-icons";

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

const TRAIL_DURATION_MS = 3400;
const TRAIL_START_DELAY_MS = 800;
const SPARK_COLORS = [
  "var(--color-jb-rose-500)",
  "var(--color-jb-rose-400)",
  "var(--color-jb-butter-deep)",
  "var(--color-jb-lavender-deep)",
];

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

    const target = L.latLng(focus.lat, focus.lng);
    const targetZoom = Math.max(map.getZoom(), 12);

    if (prefersReducedMotion()) {
      map.setView(target, targetZoom, { animate: false });
      return;
    }

    let stopped = false;
    let frame = 0;
    let safetyTimer = 0;

    function cancelPending() {
      window.cancelAnimationFrame(frame);
      window.clearTimeout(safetyTimer);
    }

    function stopChecking() {
      if (stopped) return;
      stopped = true;
      cancelPending();
    }

    function checkArrival() {
      if (stopped) return;
      const point = map.latLngToContainerPoint(target);
      const size = map.getSize();
      const dx = point.x - size.x / 2;
      const dy = point.y - size.y / 2;

      if (dx * dx + dy * dy < 16) {
        stopChecking();
        return;
      }
      frame = window.requestAnimationFrame(checkArrival);
    }

    map.stop();

    const isNear = map.getZoom() >= 7 && map.getBounds().contains(target);
    if (isNear) {
      map.panTo(target, {
        animate: true,
        duration: 2,
        easeLinearity: 0.12,
      });
    } else {
      map.flyTo(target, targetZoom, { animate: true, duration: 2.2 });
    }

    safetyTimer = window.setTimeout(() => {
      map.stop();
      stopChecking();
    }, 4000);
    frame = window.requestAnimationFrame(checkArrival);

    return () => {
      stopped = true;
      cancelPending();
      map.stop();
    };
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
    const reduced = prefersReducedMotion();

    if (marks.length === 1) {
      const only = marks[0];
      const target: [number, number] = [only.lat, only.lng];
      if (reduced) {
        map.setView(target, Math.max(map.getZoom(), 12), { animate: false });
      } else {
        map.flyTo(target, Math.max(map.getZoom(), 12), { duration: 1.2 });
      }
      return;
    }

    const bounds = latLngBounds(
      marks.map((mark) => [mark.lat, mark.lng] as [number, number]),
    );
    if (reduced) {
      map.fitBounds(bounds, { padding: [64, 64], maxZoom: 13, animate: false });
    } else {
      map.flyToBounds(bounds, {
        padding: [64, 64],
        maxZoom: 13,
        duration: 1.2,
      });
    }
  }

  return (
    <div
      ref={containerRef}
      className="absolute right-3 bottom-[224px] z-[1000] md:right-4 md:bottom-6"
    >
      <button
        type="button"
        onClick={handleClick}
        disabled={marks.length === 0}
        aria-label="Lihat semua kenangan"
        className="flex h-12 w-12 items-center justify-center rounded-full border-2 border-jb-white bg-jb-paper text-jb-rose-700 shadow-jb-md hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:opacity-50"
      >
        <LocateFixed
          aria-hidden="true"
          className="h-[22px] w-[22px]"
          strokeWidth={2}
        />
      </button>
    </div>
  );
}

function spawnHeartSparks(pin: HTMLElement) {
  for (let index = 0; index < 7; index += 1) {
    const spark = document.createElement("span");
    spark.setAttribute("aria-hidden", "true");
    spark.style.cssText =
      "position:absolute;left:50%;top:78%;width:13px;height:13px;margin:-6px 0 0 -6px;pointer-events:none;z-index:5;";
    const color = SPARK_COLORS[index % SPARK_COLORS.length];
    spark.innerHTML = `<svg width="13" height="13" viewBox="0 0 24 24" aria-hidden="true"><path d="${HEART_PATH}" fill="${color}" stroke="${color}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;
    pin.appendChild(spark);

    const angle = (Math.PI * 2 * index) / 7 - Math.PI / 2;
    const dx = Math.cos(angle) * 34;
    const dy = Math.sin(angle) * 34;

    animate(
      spark,
      {
        x: [0, dx],
        y: [0, dy],
        scale: [0.4, 1, 0.55],
        opacity: [1, 1, 0],
      },
      { duration: 0.7, ease: "easeOut" },
    );

    window.setTimeout(() => spark.remove(), 750);
  }
}

function usePinEntrance(
  markerRef: RefObject<LeafletMarker | null>,
  variant: "initial" | "new",
  initialIndex: number,
) {
  const playedRef = useRef(false);

  useEffect(() => {
    if (playedRef.current) return;
    const pin = markerRef.current
      ?.getElement()
      ?.querySelector<HTMLElement>(".jb-map-pin");
    if (!pin) return;
    playedRef.current = true;

    if (prefersReducedMotion()) return;

    if (variant === "new") {
      animate(
        pin,
        { scale: [0, 1], y: [-14, 0] },
        { type: "spring", bounce: 0.55, duration: 0.5 },
      );
      return;
    }

    const delay = Math.min(initialIndex, 10) * 0.12;
    animate(
      pin,
      { y: [-90, 0] },
      { type: "spring", bounce: 0.5, duration: 0.8, delay },
    );
    animate(pin, { opacity: [0, 1] }, { duration: 0.2, delay, ease: "easeOut" });

    const arrivalDelay = delay + 0.8;
    animate(
      pin,
      {
        y: [0, -26, 0],
        scaleY: [1, 1.1, 0.9, 1],
      },
      { duration: 0.55, delay: arrivalDelay, ease: "easeInOut" },
    );

    const sparkTimer = window.setTimeout(
      () => spawnHeartSparks(pin),
      arrivalDelay * 1000,
    );

    return () => window.clearTimeout(sparkTimer);
  }, [initialIndex, markerRef, variant]);
}

function AnimatedPinMarker({
  mark,
  selected,
  variant,
  initialIndex,
  onSelect,
}: {
  mark: MapMark;
  selected: boolean;
  variant: "initial" | "new";
  initialIndex: number;
  onSelect?: (id: string, element: HTMLElement | null) => void;
}) {
  const markerRef = useRef<LeafletMarker>(null);
  const icon = useMemo(
    () =>
      createPinIcon(
        mark.nama_lokasi,
        selected ? "selected" : "normal",
        mark.id,
      ),
    [mark.id, mark.nama_lokasi, selected],
  );

  usePinEntrance(markerRef, variant, initialIndex);

  const accessibleLabel = `${mark.nama_lokasi}, ${mark.tanggal_kunjungan}`;

  useEffect(() => {
    const element = markerRef.current?.getElement();
    if (!element) return;
    element.title = accessibleLabel;
    element.setAttribute("alt", accessibleLabel);
  }, [accessibleLabel]);

  return (
    <Marker
      ref={markerRef}
      position={[mark.lat, mark.lng]}
      icon={icon}
      title={accessibleLabel}
      alt={accessibleLabel}
      zIndexOffset={selected ? 1000 : 0}
      eventHandlers={{
        click(event) {
          const target = event.target as {
            getElement?: () => HTMLElement | null;
          };
          onSelect?.(mark.id, target.getElement?.() ?? null);
        },
        keydown(event) {
          const original = event.originalEvent as KeyboardEvent;
          if (original.key !== "Enter" && original.key !== " ") return;
          original.preventDefault();
          const target = event.target as {
            getElement?: () => HTMLElement | null;
          };
          onSelect?.(mark.id, target.getElement?.() ?? null);
        },
      }}
    />
  );
}

function findPinElement(container: HTMLElement, markId: string) {
  const holder = Array.from(
    container.querySelectorAll<HTMLElement>("[data-mark-id]"),
  ).find((element) => element.dataset.markId === markId);
  return holder?.querySelector<HTMLElement>(".jb-map-pin") ?? null;
}

function TrailLayer({
  orderedMarks,
  heartIcon,
}: {
  orderedMarks: readonly MapMark[];
  heartIcon: L.DivIcon;
}) {
  const map = useMap();
  const polylineRef = useRef<LeafletPolyline>(null);
  const startedRef = useRef(false);
  const renderer = useMemo(() => L.svg({ padding: 0.5 }), []);
  const positions = useMemo(
    () =>
      orderedMarks.map(
        (mark) => [mark.lat, mark.lng] as [number, number],
      ),
    [orderedMarks],
  );

  useEffect(() => {
    if (positions.length < 2) {
      startedRef.current = false;
      return;
    }
    if (startedRef.current) return;

    const polyline = polylineRef.current;
    if (!polyline) return;
    startedRef.current = true;

    const path = polyline.getElement() as SVGPathElement | null;
    const latlngs = positions.map(([lat, lng]) => L.latLng(lat, lng));
    const points = latlngs.map((latlng) =>
      map.latLngToLayerPoint(latlng),
    );
    const cumulative: number[] = [0];

    for (let index = 1; index < points.length; index += 1) {
      const previous = points[index - 1];
      const current = points[index];
      cumulative.push(
        cumulative[index - 1] + previous.distanceTo(current),
      );
    }

    const total = cumulative[cumulative.length - 1] ?? 0;
    if (total <= 0) return;

    if (prefersReducedMotion()) {
      if (path) path.style.strokeDasharray = "";
      return;
    }

    const heartMarker = L.marker(latlngs[0], {
      icon: heartIcon,
      interactive: false,
      keyboard: false,
      zIndexOffset: 1200,
    }).addTo(map);

    const popped = new Set<string>();
    const container = map.getContainer();
    let cancelled = false;
    let frame = 0;
    const start = performance.now() + TRAIL_START_DELAY_MS;

    function popPin(markId: string) {
      if (popped.has(markId)) return;
      popped.add(markId);
      const pin = findPinElement(container, markId);
      if (!pin) return;
      const target =
        pin.querySelector<HTMLElement>(".jb-map-pin__svg") ?? pin;
      animate(
        target,
        { scale: [0.72, 1.12, 1] },
        { duration: 0.42, ease: "easeOut" },
      );
    }

    function tick(now: number) {
      if (cancelled) return;

      const elapsed = Math.max(0, now - start);
      const progress = Math.min(1, elapsed / TRAIL_DURATION_MS);

      if (path) {
        const visibleDots = Math.floor((total * progress) / 10.1);
        path.style.strokeDasharray =
          visibleDots <= 0
            ? `0 ${total}`
            : `${"0.1 10 ".repeat(visibleDots)}0 ${total}`;
      }

      const distance = total * progress;
      let segment = 0;
      while (
        segment < cumulative.length - 2 &&
        cumulative[segment + 1] < distance
      ) {
        segment += 1;
      }

      const segmentStart = cumulative[segment];
      const segmentEnd = cumulative[segment + 1] ?? segmentStart;
      const ratio =
        segmentEnd > segmentStart
          ? (distance - segmentStart) / (segmentEnd - segmentStart)
          : 0;
      const from = points[segment];
      const to = points[segment + 1] ?? from;
      const point = L.point(
        from.x + (to.x - from.x) * ratio,
        from.y + (to.y - from.y) * ratio,
      );

      heartMarker.setLatLng(map.layerPointToLatLng(point));

      for (let index = 0; index < orderedMarks.length; index += 1) {
        if (distance >= cumulative[index] - 0.01) {
          popPin(orderedMarks[index].id);
        }
      }

      if (progress < 1) {
        frame = window.requestAnimationFrame(tick);
        return;
      }

      if (path) path.style.strokeDasharray = "";
      heartMarker.remove();
    }

    frame = window.requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      heartMarker.remove();
      if (path) path.style.strokeDasharray = "";
    };
  }, [heartIcon, map, orderedMarks, positions]);

  return (
    <Polyline
      ref={polylineRef}
      positions={positions}
      pathOptions={TRAIL_STYLE}
      renderer={renderer}
      smoothFactor={0}
      noClip
    />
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
  const [initialIds] = useState<Set<string>>(
    () => new Set(marks.map((mark) => mark.id)),
  );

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
          <TrailLayer orderedMarks={orderedMarks} heartIcon={heartIcon} />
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

      {orderedMarks.map((mark, index) => (
        <AnimatedPinMarker
          key={mark.id}
          mark={mark}
          selected={mark.id === selectedId}
          variant={initialIds.has(mark.id) ? "initial" : "new"}
          initialIndex={index}
          onSelect={onSelect}
        />
      ))}

      {draft ? (
        <Marker
          position={[draft.lat, draft.lng]}
          icon={draftIcon}
          draggable={Boolean(onDraftMove)}
          keyboard={false}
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
