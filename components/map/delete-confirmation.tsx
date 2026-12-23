"use client";

import { Trash2, TriangleAlert } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { HeartDoodle } from "@/components/artwork";
import { useConnectionStatus } from "@/components/map/connection-status";
import type { MemoryActionResult } from "@/lib/map/types";

interface DeleteConfirmationProps {
  placeName: string;
  photoCount: number;
  onCancel: () => void;
  onConfirm: () => Promise<MemoryActionResult>;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

function buildBody(placeName: string, photoCount: number): string {
  const target =
    photoCount > 0
      ? `${placeName} dan ${photoCount} fotonya`
      : placeName;

  return `${target} akan dihapus permanen. Tindakan ini tidak bisa dibatalkan.`;
}

export function DeleteConfirmation({
  placeName,
  photoCount,
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<Element | null>(null);
  const connection = useConnectionStatus();
  const connectionErrorIdRef = useRef<number | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    openerRef.current = document.activeElement;
    cancelRef.current?.focus();

    return () => {
      const opener = openerRef.current;
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus();
      }
    };
  }, []);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!deleting) onCancel();
        return;
      }

      if (event.key !== "Tab") return;

      const dialog = dialogRef.current;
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
  }, [deleting, onCancel]);

  useEffect(() => {
    return () => {
      const id = connectionErrorIdRef.current;
      if (id !== null) connection?.clearError(id);
    };
  }, [connection]);

  async function handleConfirm() {
    setDeleting(true);
    setError(null);

    try {
      const result = await onConfirm();
      if (!result.ok) {
        setError(result.error ?? "Kenangan belum terhapus. Coba lagi.");
        setDeleting(false);
        return;
      }
      const id = connectionErrorIdRef.current;
      if (id !== null) {
        connection?.clearError(id);
        connectionErrorIdRef.current = null;
      }
      setDeleting(false);
    } catch {
      setError("Tidak ada koneksi. Kenangan belum terhapus.");
      setDeleting(false);
      connectionErrorIdRef.current =
        connection?.reportError(() => handleConfirm()) ?? null;
    }
  }

  return (
    <div
      className="fixed inset-0 z-[1500] flex items-center justify-center bg-jb-cocoa-900/45 px-4 py-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !deleting) onCancel();
      }}
    >
      <div
        ref={dialogRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-confirm-title"
        aria-describedby="delete-confirm-body"
        aria-busy={deleting}
        tabIndex={-1}
        className="w-full max-w-[400px] rounded-jb-xl border-2 border-jb-white bg-jb-paper px-5 pt-5 pb-5 shadow-jb-lg"
      >
        <div className="flex items-start gap-3">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-2 border-jb-white bg-jb-blush-100">
            <HeartDoodle className="h-7 w-7" variant="rose" />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="delete-confirm-title"
              className="font-display text-[22px] leading-7 font-semibold text-jb-cocoa-900"
            >
              Hapus kenangan ini?
            </h2>
            <p className="font-hand text-[19px] leading-6 font-bold text-jb-rose-700">
              sayang, ini permanen
            </p>
          </div>
        </div>

        <p
          id="delete-confirm-body"
          className="mt-3 rounded-jb-20 border-2 border-jb-blush-100 bg-jb-blush-50 px-4 py-3 font-body text-[15px] leading-[24px] font-semibold text-jb-cocoa-900"
        >
          {buildBody(placeName, photoCount)}
        </p>

        {error ? (
          <p
            role="alert"
            className="mt-3 flex items-start gap-1.5 rounded-jb-md border-2 border-jb-danger bg-jb-blush-50 px-3 py-2 font-body text-sm font-bold text-jb-danger"
          >
            <TriangleAlert
              aria-hidden="true"
              className="mt-0.5 h-4 w-4 flex-none"
              strokeWidth={2}
            />
            {error}
          </p>
        ) : null}

        <div className="mt-4 flex gap-3">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="inline-flex h-[52px] flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white px-6 font-display text-[17px] leading-none font-semibold text-jb-cocoa-900 shadow-jb-secondary transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={deleting}
            className="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-jb-danger bg-jb-danger px-5 font-display text-[17px] leading-none font-semibold text-jb-white shadow-jb-danger transition-colors hover:bg-jb-danger-dark hover:border-jb-danger-dark focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70"
          >
            <Trash2 aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
            {deleting ? "Menghapus…" : "Ya, hapus"}
          </button>
        </div>
      </div>
    </div>
  );
}
