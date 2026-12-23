"use client";

import { CircleCheck } from "lucide-react";
import { useEffect } from "react";

interface SaveToastProps {
  markId: string;
  onView: () => void;
  onDismiss: () => void;
}

export function SaveToast({ markId, onView, onDismiss }: SaveToastProps) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 6000);
    return () => clearTimeout(timer);
  }, [onDismiss, markId]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-auto absolute inset-x-3 bottom-28 z-[1600] flex h-[52px] items-center gap-2 rounded-jb-20 border-2 border-jb-white bg-jb-mint pr-2 pl-3.5 text-jb-mint-deep shadow-jb-lg md:inset-x-auto md:bottom-4 md:left-1/2 md:w-[420px] md:-translate-x-1/2"
    >
      <CircleCheck
        aria-hidden="true"
        className="h-[22px] w-[22px] flex-none"
        strokeWidth={2}
      />
      <span className="flex-1 font-body text-sm leading-[18px] font-extrabold">
        Kenangan tersimpan
      </span>
      <a
        href={`#kenangan-${markId}`}
        onClick={(event) => {
          event.preventDefault();
          onView();
        }}
        className="inline-flex h-11 items-center rounded-full px-2.5 font-display text-[15px] leading-none font-semibold text-jb-mint-deep underline decoration-2 underline-offset-2 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
      >
        Lihat
      </a>
    </div>
  );
}
