"use client";

import {
  Check,
  CircleX,
  ImagePlus,
  LoaderCircle,
  RotateCcw,
  Triangle,
} from "lucide-react";
import { useRef, type ChangeEvent } from "react";
import {
  MAX_PHOTOS_PER_MEMORY,
  type PhotoUploadItem,
} from "@/lib/media/photo-upload";

interface PhotoUploadFieldProps {
  items: PhotoUploadItem[];
  existingCount: number;
  disabled?: boolean;
  limitMessage?: string | null;
  onAddFiles: (files: File[]) => void;
  onRetry: () => void;
}

function statusLabel(item: PhotoUploadItem): string {
  if (item.status === "done") return "Selesai";
  if (item.status === "failed") return "Gagal";
  if (item.status === "pending") return "Dipilih";
  return "Mengunggah";
}

function failureMessage(items: PhotoUploadItem[]): string {
  const failed = items.filter((item) => item.status === "failed");
  if (failed.length === 0) return "";
  if (failed.length === 1) {
    const index = items.indexOf(failed[0]) + 1;
    return `Foto ${index} gagal diunggah. Periksa koneksi, lalu coba lagi.`;
  }
  return `${failed.length} foto gagal diunggah. Periksa koneksi, lalu coba lagi.`;
}

export function PhotoUploadField({
  items,
  existingCount,
  disabled = false,
  limitMessage,
  onAddFiles,
  onRetry,
}: PhotoUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const total = items.length;
  const doneCount = items.filter((item) => item.status === "done").length;
  const failed = items.filter((item) => item.status === "failed");
  const uploadingItem = items.find((item) => item.status === "uploading");
  const atLimit = existingCount + total >= MAX_PHOTOS_PER_MEMORY;

  let countLabel: string | null = null;
  if (total > 0) {
    if (uploadingItem) {
      countLabel = `Mengunggah ${items.indexOf(uploadingItem) + 1} dari ${total}`;
    } else if (failed.length > 0) {
      countLabel = `${doneCount} dari ${total} terunggah`;
    } else if (doneCount === total) {
      countLabel = "Semua foto selesai";
    } else {
      countLabel = `${total} foto dipilih`;
    }
  } else if (existingCount > 0) {
    countLabel = `${existingCount} foto tersimpan`;
  }

  function handleInputChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length > 0) {
      onAddFiles(files);
    }
  }

  return (
    <div className="flex flex-col gap-2 rounded-jb-20 border-2 border-jb-blush-100 bg-jb-blush-50 p-3.5">
      <div className="flex items-baseline justify-between gap-3">
        <span className="font-body text-sm leading-[18px] font-extrabold text-jb-cocoa-700">
          Foto
        </span>
        {countLabel ? (
          <span
            role="status"
            aria-live="polite"
            className="font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-700"
          >
            {countLabel}
          </span>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-3">
        {items.map((item, index) => (
          <div key={item.id} className="w-20 flex-none">
            <div
              className={`relative h-20 w-20 overflow-hidden rounded-[18px] bg-jb-blush-100 shadow-jb-sm ${
                item.status === "failed"
                  ? "border-2 border-jb-danger"
                  : "border-[3px] border-jb-white"
              }`}
            >
              <div
                role="img"
                aria-label={`Pratinjau foto ${index + 1}`}
                className="h-full w-full bg-cover bg-center"
                style={{ backgroundImage: `url("${item.previewUrl}")` }}
              />

              {item.status === "uploading" ? (
                <>
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-jb-paper/70"
                  />
                  <div className="absolute inset-x-0 top-5 text-center font-body text-base leading-5 font-extrabold text-jb-cocoa-900">
                    {item.progress}%
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`Unggah foto ${index + 1}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={item.progress}
                    className="absolute inset-x-2 bottom-2 h-2 rounded-full bg-jb-white"
                  >
                    <div
                      className="h-2 rounded-full bg-jb-rose-600 transition-[width] duration-200"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                </>
              ) : null}

              {item.status === "failed" ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center bg-jb-blush-50/80 text-jb-danger"
                >
                  <CircleX className="h-[30px] w-[30px]" strokeWidth={2} />
                </div>
              ) : null}

              {item.status === "done" ? (
                <span
                  aria-hidden="true"
                  className="absolute -right-[5px] -bottom-[5px] flex h-7 w-7 items-center justify-center rounded-full border-2 border-jb-white bg-jb-mint text-jb-mint-deep"
                >
                  <Check className="h-4 w-4" strokeWidth={3} />
                </span>
              ) : null}

              {item.status === "pending" ? (
                <div
                  aria-hidden="true"
                  className="absolute inset-0 flex items-center justify-center bg-jb-cocoa-900/15 text-jb-white"
                >
                  <ImagePlus className="h-6 w-6" strokeWidth={2} />
                </div>
              ) : null}
            </div>
            <div
              className={`mt-1.5 text-center font-body text-[13px] leading-[18px] font-bold ${
                item.status === "done"
                  ? "text-jb-mint-deep"
                  : item.status === "failed"
                    ? "text-jb-danger"
                    : "text-jb-cocoa-700"
              }`}
            >
              {statusLabel(item)}
            </div>
          </div>
        ))}

        <div className="w-20 flex-none">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            disabled={disabled || atLimit}
            onChange={handleInputChange}
            className="sr-only"
            tabIndex={-1}
            aria-hidden="true"
          />
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={disabled || atLimit}
            aria-label="Tambah foto"
            className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-[18px] border-2 border-dashed border-jb-line bg-jb-blush-50 p-0 font-body text-[13px] leading-none font-bold text-jb-rose-700 hover:bg-jb-blush-100 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImagePlus className="h-[26px] w-[26px]" strokeWidth={2} />
            Tambah
          </button>
        </div>
      </div>

      {failed.length > 0 ? (
        <div className="flex items-center gap-2.5">
          <Triangle
            aria-hidden="true"
            className="h-5 w-5 flex-none text-jb-danger"
            strokeWidth={2}
          />
          <p className="min-w-0 flex-1 font-body text-[13px] leading-[18px] font-semibold text-jb-danger-dark">
            {failureMessage(items)}
          </p>
          <button
            type="button"
            onClick={onRetry}
            disabled={disabled}
            className="inline-flex h-11 flex-none items-center gap-1.5 rounded-full border-2 border-jb-danger bg-jb-white px-3.5 font-display text-[15px] leading-none font-semibold text-jb-danger hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {disabled ? (
              <LoaderCircle
                aria-hidden="true"
                className="h-[18px] w-[18px] animate-spin"
                strokeWidth={2}
              />
            ) : (
              <RotateCcw
                aria-hidden="true"
                className="h-[18px] w-[18px]"
                strokeWidth={2}
              />
            )}
            Coba lagi
          </button>
        </div>
      ) : null}

      {limitMessage ? (
        <p
          role="alert"
          className="font-body text-[13px] leading-[18px] font-bold text-jb-danger"
        >
          {limitMessage}
        </p>
      ) : null}

      <p className="font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500">
        {total > 0
          ? `${total} foto dipilih`
          : existingCount > 0
            ? `${existingCount} foto tersimpan`
            : "Belum ada foto dipilih"}
        {" · "}Foto dikompres otomatis sebelum diunggah.
      </p>
    </div>
  );
}
