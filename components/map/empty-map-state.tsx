"use client";

import { MapPinPlus } from "lucide-react";
import { WavingMascot } from "@/components/motion/waving-mascot";

interface EmptyMapStateProps {
  onCreate: () => void;
}

export function EmptyMapState({ onCreate }: EmptyMapStateProps) {
  return (
    <section
      aria-label="Peta masih kosong"
      className="pointer-events-none absolute inset-0 z-[1050] flex items-center justify-center px-4 pt-4 pb-[132px] md:pb-28"
    >
      <div className="pointer-events-auto flex w-full max-w-[388px] flex-col items-center rounded-jb-xl border-2 border-jb-white bg-jb-paper/95 px-5 py-6 text-center shadow-jb-lg">
        <p className="relative inline-flex h-[38px] items-center rounded-full border-2 border-jb-blush-200 bg-jb-white px-4 font-hand text-[22px] leading-none font-bold whitespace-nowrap text-jb-cocoa-900 shadow-jb-sm">
          belum ada kenangan di sini
          <span
            aria-hidden="true"
            className="absolute -bottom-[7px] left-1/2 -ml-[6px] h-3 w-3 rotate-45 border-r-2 border-b-2 border-jb-blush-200 bg-jb-white"
          />
        </p>

        <div aria-hidden="true" className="mt-2 flex justify-center">
          <WavingMascot className="h-[112px] w-[154px]" />
        </div>

        <button
          type="button"
          onClick={onCreate}
          className="mt-4 inline-flex h-12 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-5 font-display text-base leading-none font-semibold whitespace-nowrap text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
        >
          <MapPinPlus aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
          Tambah Kenangan Pertama
        </button>
      </div>
    </section>
  );
}
