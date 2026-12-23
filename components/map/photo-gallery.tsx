"use client";

import {
  ChevronLeft,
  ChevronRight,
  Images,
  Trash2,
  Triangle,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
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

type FanSlot = {
  x: number;
  rotate: number;
};

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const FOUR_CARD_FAN: FanSlot[] = [
  { x: -120, rotate: -10 },
  { x: -40, rotate: -3.3 },
  { x: 40, rotate: 3.3 },
  { x: 120, rotate: 10 },
];

function fanSlotsFor(count: number): FanSlot[] {
  if (count <= 1) return [{ x: 0, rotate: 0 }];
  if (count === 2) {
    return [
      { x: -40, rotate: -3.3 },
      { x: 40, rotate: 3.3 },
    ];
  }
  if (count === 3) {
    return [
      { x: -120, rotate: -10 },
      { x: 0, rotate: 0 },
      { x: 120, rotate: 10 },
    ];
  }
  return FOUR_CARD_FAN;
}

const fanContainerVariants = {
  hidden: {},
  show: {
    transition: {
      delayChildren: 0.1,
      staggerChildren: 0.12,
    },
  },
};

const fanCardVariants = {
  hidden: {
    x: 0,
    y: 0,
    rotate: 0,
    scale: 0.9,
    opacity: 0,
  },
  show: (slot: FanSlot) => ({
    x: slot.x,
    y: 0,
    rotate: slot.rotate,
    scale: 1,
    opacity: 1,
    transition: {
      type: "spring" as const,
      stiffness: 160,
      damping: 14,
    },
  }),
};

const FAN_HOVER_TRANSITION = {
  type: "spring" as const,
  stiffness: 320,
  damping: 20,
};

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
  const deleteDialogRef = useRef<HTMLDivElement>(null);
  const deleteTriggerRef = useRef<HTMLButtonElement>(null);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);
  const connection = useConnectionStatus();
  const connectionErrorIdRef = useRef<number | null>(null);
  const reducedMotion = useReducedMotion();

  const total = photos.length;
  const activeIndex = total === 0 ? 0 : Math.min(selectedIndex, total - 1);
  const activePhoto = total > 0 ? photos[activeIndex] : null;
  const fanCount = Math.min(total, 4);
  const fanSlots = fanSlotsFor(fanCount);
  const fanStart =
    total <= 4
      ? 0
      : Math.min(Math.floor(activeIndex / 4) * 4, total - fanCount);
  const fanPhotos = photos
    .slice(fanStart, fanStart + fanCount)
    .map((photo, slotIndex) => ({
      photo,
      index: fanStart + slotIndex,
      slot: fanSlots[slotIndex],
    }));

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
    requestAnimationFrame(() => deleteTriggerRef.current?.focus());
  }

  useEffect(() => {
    if (!confirmingDelete) return;

    function handleKeyDown(event: globalThis.KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!deleting) {
          setConfirmingDelete(false);
          setDeleteError(null);
          requestAnimationFrame(() => deleteTriggerRef.current?.focus());
        }
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = deleteDialogRef.current;
      if (!dialog) return;

      const focusable = dialog.querySelectorAll<HTMLElement>(FOCUSABLE);
      if (focusable.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (!dialog.contains(active)) {
        event.preventDefault();
        (event.shiftKey ? last : first).focus();
        return;
      }

      if (event.shiftKey && (active === first || active === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && active === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [confirmingDelete, deleting]);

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
      requestAnimationFrame(() => {
        if (deleteTriggerRef.current?.isConnected) {
          deleteTriggerRef.current.focus();
        }
      });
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
        className="relative h-[156px] rounded-jb-20 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:h-[196px]"
      >
        <div className="pointer-events-none absolute inset-0 flex items-start justify-center pt-4 md:pt-4">
          <motion.div
            className="pointer-events-auto relative h-0 w-0 scale-[0.82] md:scale-100"
            variants={fanContainerVariants}
            initial={reducedMotion ? false : "hidden"}
            animate="show"
          >
            {fanPhotos.map(({ photo, index, slot }) => {
              const isActive = index === activeIndex;
              const photoCaption = captionOf(photo, index);
              return (
                <motion.button
                  key={photo.id}
                  type="button"
                  onClick={() => goTo(index)}
                  aria-label={`Foto ${index + 1}: ${photoCaption}`}
                  aria-current={isActive ? "true" : undefined}
                  custom={slot}
                  variants={fanCardVariants}
                  whileHover={
                    reducedMotion
                      ? undefined
                      : { y: -14, scale: 1.08, transition: FAN_HOVER_TRANSITION }
                  }
                  whileTap={
                    reducedMotion
                      ? undefined
                      : { y: -14, scale: 1.08, transition: FAN_HOVER_TRANSITION }
                  }
                  whileFocus={
                    reducedMotion
                      ? undefined
                      : { y: -14, scale: 1.08, transition: FAN_HOVER_TRANSITION }
                  }
                  className={`jb-pol absolute top-0 left-0 -ml-[75px] block w-[150px] cursor-pointer rounded-jb-sm border-0 bg-jb-white px-2 pt-2 pb-7 text-center shadow-jb-md focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 md:-ml-[90px] md:w-[180px] md:px-2.5 md:pt-2.5 md:pb-[34px] ${
                    isActive ? "z-30" : "z-10"
                  }`}
                >
                  <span className="relative block">
                    {photo.url ? (
                      <img
                        src={photo.url}
                        alt={altTextOf(photo, index, total, placeName)}
                        loading="lazy"
                        decoding="async"
                        width={160}
                        height={128}
                        className="block aspect-[5/4] w-full rounded-[3px] bg-jb-blush-100 object-cover"
                      />
                    ) : (
                      <span
                        role="img"
                        aria-label={altTextOf(photo, index, total, placeName)}
                        className="flex aspect-[5/4] w-full items-center justify-center rounded-[3px] bg-jb-blush-100 px-2 text-center font-body text-xs leading-4 font-semibold text-jb-cocoa-500"
                      >
                        Foto belum bisa dimuat
                      </span>
                    )}
                    <span className="absolute right-1.5 bottom-[8px] left-1.5 block truncate text-center font-hand text-[18px] leading-none font-bold text-jb-cocoa-700 md:bottom-[10px] md:text-[20px]">
                      {photoCaption}
                    </span>
                    <span
                      aria-hidden="true"
                      style={{
                        backgroundColor:
                          TAPE_COLORS[index % TAPE_COLORS.length],
                        backgroundImage:
                          "repeating-linear-gradient(45deg, rgba(255,255,255,0.5) 0 5px, transparent 5px 10px)",
                        transform: "rotate(-3deg)",
                      }}
                      className="absolute top-[-10px] left-1/2 -ml-[26px] h-[18px] w-[52px] rounded-[3px] opacity-90 shadow-jb-sm md:-ml-[34px] md:h-[22px] md:w-[68px]"
                    />
                  </span>
                </motion.button>
              );
            })}
          </motion.div>
        </div>

        <button
          type="button"
          onClick={() => goTo(activeIndex - 1)}
          disabled={total < 2}
          aria-label="Foto sebelumnya"
          className="absolute top-[52px] left-0 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 shadow-jb-sm hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-40 md:top-[70px]"
        >
          <ChevronLeft aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
        <button
          type="button"
          onClick={() => goTo(activeIndex + 1)}
          disabled={total < 2}
          aria-label="Foto berikutnya"
          className="absolute top-[52px] right-0 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 shadow-jb-sm hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-40 md:top-[70px]"
        >
          <ChevronRight aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
        <button
          ref={deleteTriggerRef}
          type="button"
          onClick={handleRequestDelete}
          disabled={deleting}
          aria-label="Hapus foto"
          className="absolute top-0 right-0 z-40 flex h-11 w-11 items-center justify-center rounded-full border-2 border-jb-danger bg-jb-white text-jb-danger shadow-jb-sm hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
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
                  alt={altTextOf(photo, index, total, placeName)}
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
          ref={deleteDialogRef}
          role="alertdialog"
          aria-label="Hapus foto ini?"
          aria-describedby="delete-photo-description"
          aria-busy={deleting}
          tabIndex={-1}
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
