"use client";

import { LoaderCircle, RotateCcw, X } from "lucide-react";
import { Mascot } from "@/components/artwork";

const SHELL =
  "absolute inset-x-0 bottom-0 z-[1200] flex max-h-[85dvh] flex-col gap-2.5 overflow-y-auto rounded-t-jb-xl border-2 border-b-0 border-jb-white bg-jb-paper px-4 pt-2 pb-4 shadow-jb-lg md:top-24 md:right-4 md:bottom-4 md:left-auto md:max-h-none md:w-[464px] md:rounded-jb-xl md:border-b-2 md:px-6 md:py-5";

export function MemoryDetailSkeleton() {
  return (
    <aside
      role="status"
      aria-live="polite"
      aria-busy="true"
      aria-label="Memuat kenangan"
      className={SHELL}
    >
      <div
        aria-hidden="true"
        className="mx-auto h-1.5 w-11 flex-none rounded-full bg-jb-blush-200 md:hidden"
      />

      <div
        aria-hidden="true"
        className="flex flex-none items-center gap-2"
      >
        <div className="jb-sk h-8 w-[112px] rounded-full" />
        <div className="jb-sk h-8 w-[72px] rounded-full" />
        <span className="flex-1" />
        <div className="jb-sk h-11 w-11 rounded-full" />
      </div>

      <div aria-hidden="true" className="jb-sk h-8 w-[68%] flex-none" />

      <div aria-hidden="true" className="flex gap-4">
        <div className="w-[128px] flex-none -rotate-2 rounded-jb-sm bg-jb-white p-2.5 pb-7 shadow-jb-md">
          <div className="jb-sk h-[106px] w-full" />
          <div className="jb-sk mx-auto mt-2 h-2.5 w-16" />
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div className="flex gap-2">
            <div className="jb-sk h-7 w-24 rounded-full" />
            <div className="jb-sk h-7 w-14 rounded-full" />
          </div>
          <div className="jb-sk h-6 w-[75%]" />
          <div className="jb-sk h-3 w-full" />
          <div className="jb-sk h-3 w-[92%]" />
          <div className="jb-sk h-3 w-[64%]" />
        </div>
      </div>

      <div aria-hidden="true" className="jb-sk h-[88px] w-full rounded-jb-20" />

      <div className="mt-auto flex flex-none items-center gap-2.5 pt-2">
        <LoaderCircle
          aria-hidden="true"
          className="jb-spin h-[22px] w-[22px] flex-none text-jb-rose-600"
          strokeWidth={2}
        />
        <span className="font-display text-base leading-[22px] font-semibold text-jb-cocoa-700">
          Memuat kenangan
        </span>
        <span className="flex-1" />
        <Mascot variant="butter" className="h-9 w-9 flex-none" />
      </div>
    </aside>
  );
}

interface MemoryDetailErrorProps {
  message: string;
  onRetry: () => void;
  onClose: () => void;
}

export function MemoryDetailError({
  message,
  onRetry,
  onClose,
}: MemoryDetailErrorProps) {
  return (
    <aside
      role="alert"
      aria-label="Detail kenangan gagal dimuat"
      className={SHELL}
    >
      <div
        aria-hidden="true"
        className="mx-auto h-1.5 w-11 flex-none rounded-full bg-jb-blush-200 md:hidden"
      />

      <div className="flex flex-none items-center justify-between gap-2">
        <span className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700">
          Detail kenangan
        </span>
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup detail"
          className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
        >
          <X aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
        </button>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-jb-20 border-2 border-jb-blush-100 bg-jb-blush-50 px-4 py-6 text-center">
        <Mascot variant="sad" className="h-16 w-16 flex-none" />
        <p className="font-display text-lg leading-6 font-semibold text-jb-cocoa-900">
          Kenangan belum bisa dimuat
        </p>
        <p className="max-w-[300px] font-body text-sm leading-5 font-semibold text-jb-cocoa-700">
          {message}
        </p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-1 inline-flex h-11 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-5 font-display text-[15px] leading-none font-semibold text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
        >
          <RotateCcw aria-hidden="true" className="h-[18px] w-[18px]" strokeWidth={2} />
          Coba lagi
        </button>
      </div>
    </aside>
  );
}
