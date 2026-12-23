"use client";

import { CalendarHeart, Images, Pencil, Trash2, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { HeartDoodle } from "@/components/auth/artwork";
import { formatTanggal } from "@/lib/map/date";
import type { JourneyMark } from "@/lib/map/types";
import { PhotoGallery } from "./photo-gallery";

interface MemoryDetailProps {
  mark: JourneyMark;
  currentUserId: string | null;
  onClose: () => void;
  onEdit: () => void;
  onDelete: () => void;
}

export function MemoryDetail({
  mark,
  currentUserId,
  onClose,
  onEdit,
  onDelete,
}: MemoryDetailProps) {
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    closeRef.current?.focus();
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const isOwnMemory = Boolean(mark.created_by) && mark.created_by === currentUserId;
  const authorName = isOwnMemory
    ? "kamu"
    : (mark.creator_name ?? "pasangan kita");

  return (
    <aside
      role="dialog"
      aria-modal="false"
      aria-label={`Detail kenangan ${mark.nama_lokasi}`}
      className="absolute inset-x-0 bottom-0 z-[1200] flex max-h-[85dvh] flex-col gap-2.5 overflow-y-auto rounded-t-jb-xl border-2 border-b-0 border-white bg-jb-paper px-4 pt-2 pb-4 shadow-jb-lg md:top-24 md:right-4 md:bottom-4 md:left-auto md:max-h-none md:w-[464px] md:rounded-jb-xl md:border-b-2 md:px-6 md:py-5"
    >
      <div
        aria-hidden="true"
        className="mx-auto h-1.5 w-11 flex-none rounded-full bg-jb-blush-200 md:hidden"
      />

      <div className="flex flex-none items-center gap-2">
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-jb-butter px-3 font-body text-sm font-bold whitespace-nowrap text-jb-cocoa-900">
          <CalendarHeart
            aria-hidden="true"
            className="h-4 w-4"
            strokeWidth={2.2}
          />
          {formatTanggal(mark.tanggal_kunjungan)}
        </span>
        <span className="inline-flex h-8 items-center gap-1.5 rounded-full bg-jb-lavender px-3 font-body text-sm font-bold whitespace-nowrap text-jb-cocoa-900">
          <Images aria-hidden="true" className="h-4 w-4" strokeWidth={2.2} />
          {mark.photo_count} foto
        </span>
        <span className="flex-1" />
        <button
          ref={closeRef}
          type="button"
          onClick={onClose}
          aria-label="Tutup detail"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-jb-line bg-white text-jb-cocoa-900 hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          <X aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
      </div>

      <h2 className="flex-none font-display text-[28px] leading-[34px] font-semibold text-jb-cocoa-900 md:text-[32px] md:leading-[38px]">
        {mark.nama_lokasi}
      </h2>

      <PhotoGallery photos={mark.photos} placeName={mark.nama_lokasi} />

      <section className="rounded-jb-20 border-2 border-jb-blush-100 bg-jb-blush-50 px-4 py-3">
        <h3 className="flex items-center gap-1.5 font-display text-[15px] leading-[22px] font-semibold text-jb-rose-700">
          <HeartDoodle className="h-4 w-4" variant="rose" />
          Cerita kita
        </h3>
        <p className="mt-1.5 font-body text-base leading-[26px] font-semibold whitespace-pre-line text-jb-cocoa-900">
          {mark.cerita.trim() || "Belum ada cerita untuk kenangan ini."}
        </p>
      </section>

      <div className="mt-auto flex flex-wrap items-center gap-2.5 pt-2">
        <span className="flex h-8 w-8 flex-none items-center justify-center rounded-full border-2 border-white bg-jb-blush-100">
          <HeartDoodle className="h-4 w-4" variant="rose" />
        </span>
        <span className="min-w-0 flex-1 font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500">
          Ditambahkan oleh {authorName} pada {formatTanggal(mark.created_at)}
        </span>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit kenangan"
          className="inline-flex h-11 flex-none items-center justify-center gap-1.5 rounded-full border-2 border-jb-line bg-white px-4 font-display text-[15px] leading-none font-semibold text-jb-cocoa-900 shadow-[0_3px_0_#FFC8D8] transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          <Pencil aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
          Edit
        </button>
        <button
          type="button"
          onClick={onDelete}
          aria-label="Hapus kenangan"
          className="inline-flex h-11 flex-none items-center justify-center gap-1.5 rounded-full border-2 border-jb-danger bg-jb-danger px-4 font-display text-[15px] leading-none font-semibold text-white shadow-[0_3px_0_#7F1630] transition-colors hover:border-jb-danger-dark hover:bg-jb-danger-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
        >
          <Trash2 aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
          Hapus
        </button>
      </div>
    </aside>
  );
}
