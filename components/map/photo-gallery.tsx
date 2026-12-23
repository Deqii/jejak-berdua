"use client";

import {
  ChevronLeft,
  ChevronRight,
  Images,
  Trash2,
  Triangle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type TouchEvent,
} from "react";
import { deletePhoto } from "@/app/actions/memories";
import { useConnectionStatus } from "@/components/map/connection-status";
import type { MemoryPhoto } from "@/lib/map/types";

interface PhotoGalleryProps {
  photos: MemoryPhoto[];
  placeName: string;
}

const TAPE_COLORS = [
  "var(--color-jb-butter)",
  "var(--color-jb-blush-200)",
  "var(--color-jb-lavender)",
];

function captionOf(photo: MemoryPhoto, index: number): string {
  const caption = photo.caption?.trim();
  return caption ? caption : `Foto ${index + 1}`;
}

function altTextOf(
  photo: MemoryPhoto,
  index: number,
  total: number,
  placeName: string,
): string {
  const caption = photo.caption?.trim();
  if (caption) {
    return `${caption} — foto ${index + 1} dari ${total} di ${placeName}`;
  }
  return `Foto ${index + 1} dari ${total} di ${placeName}`;
}

export function PhotoGallery({ photos, placeName }: PhotoGalleryProps) {
  const router = useRouter();
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);
  const cancelDeleteRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const connection = useConnectionStatus();
  const connectionErrorIdRef = useRef<number | null>(null);

  const total = photos.length;
  const activeIndex = total === 0 ? 0 : Math.min(selectedIndex, total - 1);
  const activePhoto = total > 0 ? photos[activeIndex] : null;
  const caption = activePhoto ? captionOf(activePhoto, activeIndex) : "";

  useEffect(() => {
    return () => {
      const id = connectionErrorIdRef.current;
      if (id !== null) connection?.clearError(id);
    };
  }, [connection]);

  function goTo(index: number) {
    if (total === 0) return;
    setSelectedIndex(((index % total) + total) % total);
    setConfirmingDelete(false);
    setDeleteError(null);
  }

  function handleRequestDelete() {
    setConfirmingDelete(true);
    setDeleteError(null);
    requestAnimationFrame(() => cancelDeleteRef.current?.focus());
  }

  function handleCancelDelete() {
    if (deleting) return;
    setConfirmingDelete(false);
    setDeleteError(null);
  }

  async function handleConfirmDelete() {
    if (!activePhoto || deleting) return;

    setDeleting(true);
    setDeleteError(null);

    try {
      const result = await deletePhoto(activePhoto.id);
      if (!result.ok) {
        setDeleteError(result.error ?? "Foto belum terhapus. Coba lagi.");
        setDeleting(false);
        return;
      }

      setDeleting(false);
      setConfirmingDelete(false);
      setSelectedIndex((prev) => Math.max(0, Math.min(prev, total - 2)));
      const connectionId = connectionErrorIdRef.current;
      if (connectionId !== null) {
        connection?.clearError(connectionId);
        connectionErrorIdRef.current = null;
      }
      router.refresh();
    } catch {
      setDeleting(false);
      setDeleteError("Tidak ada koneksi. Foto belum terhapus.");
      connectionErrorIdRef.current =
        connection?.reportError(() => handleConfirmDelete()) ?? null;
    }
  }

  function handleCarouselKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    if (total < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(activeIndex - 1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(activeIndex + 1);
    }
  }

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    const touch = event.touches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  }

  function handleTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || total < 2) return;

    const touch = event.changedTouches[0];
    if (!touch) return;

    const deltaX = touch.clientX - start.x;
    const deltaY = touch.clientY - start.y;

    if (Math.abs(deltaX) < 40 || Math.abs(deltaX) < Math.abs(deltaY)) return;
    goTo(deltaX < 0 ? activeIndex + 1 : activeIndex - 1);
  }

  if (!activePhoto) {
    return (
      <section
        aria-label="Galeri foto kenangan"
        className="flex flex-none items-center justify-center gap-2 rounded-jb-20 border-2 border-dashed border-jb-blush-200 bg-jb-blush-50 px-4 py-5 font-body text-sm leading-5 font-semibold text-jb-cocoa-500"
      >
        <Images aria-hidden="true" className="h-5 w-5 flex-none" strokeWidth={2} />
        Belum ada foto untuk kenangan ini.
      </section>
    );
  }

  return (
    <section
      aria-label="Galeri foto kenangan"
      className="flex flex-none flex-col gap-2"
    >
      <div
        role="group"
        aria-roledescription="carousel"
        aria-label={`Foto kenangan ${placeName}`}
        tabIndex={0}
        onKeyDown={handleCarouselKeyDown}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative h-[204px] rounded-jb-20 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:h-[262px]"
      >
        <figure
          style={{
            transform: `rotate(${activeIndex % 2 === 0 ? "-2.5deg" : "2.5deg"})`,
          }}
          className="absolute top-[6px] left-1/2 -ml-[105px] w-[210px] rounded-jb-sm bg-jb-white px-[10px] pt-[10px] pb-[32px] shadow-jb-md transition-transform duration-200 motion-reduce:transition-none md:top-[10px] md:-ml-[130px] md:w-[260px] md:pb-[38px]"
        >
          {activePhoto.url ? (
            <img
              key={activePhoto.id}
              src={activePhoto.url}
              alt={altTextOf(activePhoto, activeIndex, total, placeName)}
              loading="lazy"
              decoding="async"
              width={240}
              height={192}
              className="block aspect-[5/4] w-full rounded-[3px] bg-jb-blush-100 object-cover"
            />
          ) : (
            <div
              role="img"
              aria-label={altTextOf(activePhoto, activeIndex, total, placeName)}
              className="flex aspect-[5/4] w-full items-center justify-center rounded-[3px] bg-jb-blush-100 px-3 text-center font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500"
            >
              Foto belum bisa dimuat
            </div>
          )}

          <figcaption className="absolute right-2 bottom-[9px] left-2 truncate text-center font-hand text-[20px] leading-none font-bold text-jb-cocoa-700 md:text-[22px]">
            {caption}
          </figcaption>
          <span
            aria-hidden="true"
            style={{
              backgroundColor: TAPE_COLORS[activeIndex % TAPE_COLORS.length],
              backgroundImage:
                "repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 5px, transparent 5px 10px)",
              transform: "rotate(-3deg)",
            }}
            className="absolute top-[-11px] left-1/2 -ml-[35px] h-[22px] w-[70px] rounded-[3px] opacity-90 shadow-jb-sm"
          />
        </figure>

        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={total < 2}
          aria-label="Foto sebelumnya"
          className="absolute top-[80px] left-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 shadow-jb-sm hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-40 md:top-[109px]"
        >
          <ChevronLeft aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={total < 2}
          aria-label="Foto berikutnya"
          className="absolute top-[80px] right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 shadow-jb-sm hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-40 md:top-[109px]"
        >
          <ChevronRight aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={handleRequestDelete}
          disabled={deleting}
          aria-label="Hapus foto"
          className="absolute top-0 right-0 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-danger bg-jb-white text-jb-danger shadow-jb-sm hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Trash2 aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-wrap justify-center gap-2">
        {photos.map((photo, index) => {
          const isActive = index === activeIndex;
          return (
            <button
              key={photo.id}
              type="button"
              onClick={() => goTo(index)}
              aria-label={`Foto ${index + 1}: ${captionOf(photo, index)}`}
              aria-current={isActive ? "true" : undefined}
              className={`h-11 w-11 flex-none overflow-hidden rounded-jb-md border-[3px] bg-jb-blush-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:h-12 md:w-12 ${
                isActive
                  ? "border-jb-rose-600 shadow-jb-selected"
                  : "border-jb-white shadow-jb-sm hover:border-jb-blush-200"
              }`}
            >
              {photo.url ? (
                <img
                  src={photo.url}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="flex h-full w-full items-center justify-center text-jb-cocoa-500">
                  <Images aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      {confirmingDelete ? (
        <div
          role="alertdialog"
          aria-label="Hapus foto ini?"
          aria-describedby="delete-photo-description"
          className="rounded-jb-lg border-2 border-jb-blush-100 bg-jb-blush-50 p-3"
        >
          <p
            id="delete-photo-description"
            className="font-body text-sm leading-5 font-semibold text-jb-cocoa-900"
          >
            Hapus foto ini? Tindakan ini tidak bisa dibatalkan.
          </p>

          {deleteError ? (
            <p
              role="alert"
              className="mt-2 flex items-start gap-1.5 font-body text-[13px] leading-[18px] font-bold text-jb-danger"
            >
              <Triangle
                aria-hidden="true"
                className="mt-0.5 h-4 w-4 flex-none"
                strokeWidth={2}
              />
              {deleteError}
            </p>
          ) : null}

          <div className="mt-2.5 flex gap-2">
            <button
              ref={cancelDeleteRef}
              type="button"
              onClick={handleCancelDelete}
              disabled={deleting}
              className="inline-flex h-11 flex-1 items-center justify-center rounded-full border-2 border-jb-line bg-jb-white px-4 font-display text-[15px] leading-none font-semibold text-jb-cocoa-900 hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              disabled={deleting}
              className="inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full border-2 border-jb-danger bg-jb-danger px-4 font-display text-[15px] leading-none font-semibold text-jb-white hover:border-jb-danger-dark hover:bg-jb-danger-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-70"
            >
              <Trash2 aria-hidden="true" className="h-4 w-4" strokeWidth={2} />
              {deleting ? "Menghapus…" : "Ya, hapus"}
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
