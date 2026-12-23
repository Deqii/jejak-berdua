"use client";

import {
  ArrowRight,
  CalendarHeart,
  Check,
  ChevronLeft,
  Heart,
  Info,
  MapPin,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
} from "react";
import { createMemory, updateMemory } from "@/app/actions/memories";
import { HeartDoodle } from "@/components/artwork";
import { PhotoUploadField } from "@/components/map/photo-upload-field";
import { useConnectionStatus } from "@/components/map/connection-status";
import {
  MAX_PHOTOS_PER_MEMORY,
  getNextPhotoOrder,
  uploadPhoto,
  type PhotoUploadItem,
} from "@/lib/media/photo-upload";
import { createClient } from "@/lib/supabase/client";
import { fireHeartRain } from "@/lib/motion/heart-rain";
import type {
  DraftPin,
  LocationSource,
  MemoryFormValues,
} from "@/lib/map/types";

interface MemoryFormProps {
  mode: "create" | "edit";
  memoryId?: string;
  photoCount?: number;
  values: MemoryFormValues;
  onChange: (patch: Partial<MemoryFormValues>) => void;
  draft: DraftPin | null;
  locationSource: LocationSource | null;
  onClose: () => void;
  onSaved: (markId?: string) => void;
}

type FieldErrors = {
  location?: string;
  nama_lokasi?: string;
  tanggal_kunjungan?: string;
  form?: string;
};

const INPUT_BASE =
  "h-[52px] w-full rounded-jb-lg border-2 bg-jb-white px-4 font-body text-base leading-6 font-semibold text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-jb-focus focus:outline-none";

function subscribeToMobile(callback: () => void) {
  const query = window.matchMedia("(max-width: 767px)");
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function getMobileSnapshot() {
  return window.matchMedia("(max-width: 767px)").matches;
}

function getServerMobileSnapshot() {
  return false;
}

function useIsMobile() {
  return useSyncExternalStore(
    subscribeToMobile,
    getMobileSnapshot,
    getServerMobileSnapshot,
  );
}

function formatCoords(draft: DraftPin): string {
  return `${draft.lat.toFixed(4)}, ${draft.lng.toFixed(4)}`;
}

function sourceLabel(source: LocationSource | null): string | null {
  if (source === "search") return "dari pencarian";
  if (source === "map") return "dari peta";
  return null;
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} role="alert" className="font-body text-sm font-bold text-jb-danger">
      {message}
    </p>
  );
}

export function MemoryForm({
  mode,
  memoryId,
  photoCount = 0,
  values,
  onChange,
  draft,
  locationSource,
  onClose,
  onSaved,
}: MemoryFormProps) {
  const router = useRouter();
  const isMobile = useIsMobile();
  const [mobileStep, setMobileStep] = useState<1 | 2>(1);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [photoItems, setPhotoItems] = useState<PhotoUploadItem[]>([]);
  const [photoError, setPhotoError] = useState<string | null>(null);
  const [savedMarkId, setSavedMarkId] = useState<string | null>(null);
  const photoItemsRef = useRef<PhotoUploadItem[]>([]);
  const connection = useConnectionStatus();
  const connectionErrorIdRef = useRef<number | null>(null);
  const handleSaveRef = useRef<() => Promise<void>>(async () => {});
  const savedTimerRef = useRef<number | null>(null);

  const isEdit = mode === "edit";
  const busy = saving || uploading || saved;
  const existingPhotoCount = isEdit ? photoCount : 0;
  const source = sourceLabel(locationSource);
  const coords = draft ? formatCoords(draft) : null;
  const placeHeading = values.nama_lokasi.trim() || "Lokasi di peta";

  useEffect(() => {
    photoItemsRef.current = photoItems;
  }, [photoItems]);

  useEffect(() => {
    return () => {
      photoItemsRef.current.forEach((item) =>
        URL.revokeObjectURL(item.previewUrl),
      );
      if (savedTimerRef.current !== null) {
        window.clearTimeout(savedTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    handleSaveRef.current = () => handleSave();
  });

  useEffect(() => {
    return () => {
      const id = connectionErrorIdRef.current;
      if (id !== null) connection?.clearError(id);
    };
  }, [connection]);

  function clearConnectionFailure() {
    const id = connectionErrorIdRef.current;
    if (id !== null) {
      connection?.clearError(id);
      connectionErrorIdRef.current = null;
    }
  }

  function reportConnectionFailure(retry: () => void | Promise<void>) {
    const id = connection?.reportError(retry) ?? null;
    connectionErrorIdRef.current = id;
  }

  function finishSave(markId: string) {
    clearConnectionFailure();
    router.refresh();
    setSaving(false);
    setUploading(false);
    setSaved(true);
    void fireHeartRain();
    if (savedTimerRef.current !== null) {
      window.clearTimeout(savedTimerRef.current);
    }
    savedTimerRef.current = window.setTimeout(() => {
      savedTimerRef.current = null;
      onSaved(markId);
    }, 3400);
  }

  function updateField(field: keyof MemoryFormValues, value: string) {
    onChange({ [field]: value });
    if (field === "cerita") {
      if (errors.form) setErrors((prev) => ({ ...prev, form: undefined }));
      return;
    }
    if (errors[field] || errors.form) {
      setErrors((prev) => ({
        ...prev,
        [field]: undefined,
        form: undefined,
      }));
    }
  }

  function handleNextStep() {
    if (!draft) {
      setErrors({ location: "Pilih lokasi di peta dulu, ya." });
      return;
    }
    setErrors({});
    setMobileStep(2);
  }

  function updatePhotoItem(
    id: string,
    patch: Partial<PhotoUploadItem>,
  ) {
    setPhotoItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }

  function handleAddPhotos(files: File[]) {
    if (busy) return;

    setPhotoError(null);
    const remaining =
      MAX_PHOTOS_PER_MEMORY - existingPhotoCount - photoItems.length;

    if (remaining <= 0) {
      setPhotoError(`Maksimal ${MAX_PHOTOS_PER_MEMORY} foto per kenangan.`);
      return;
    }

    const images = files.filter((file) => file.type.startsWith("image/"));
    if (images.length === 0) {
      setPhotoError("Pilih file gambar, ya.");
      return;
    }
    if (images.length < files.length) {
      setPhotoError("Hanya file gambar yang bisa ditambahkan.");
    }

    const accepted = images.slice(0, remaining);
    if (images.length > remaining) {
      setPhotoError(`Maksimal ${MAX_PHOTOS_PER_MEMORY} foto per kenangan.`);
    }

    const nextItems: PhotoUploadItem[] = accepted.map((file) => ({
      id: crypto.randomUUID(),
      file,
      previewUrl: URL.createObjectURL(file),
      status: "pending",
      progress: 0,
    }));

    setPhotoItems((prev) => [...prev, ...nextItems]);
  }

  async function runPhotoUploads(markId: string): Promise<boolean> {
    const targets = photoItems.filter((item) => item.status !== "done");
    if (targets.length === 0) return true;

    setUploading(true);
    setPhotoError(null);

    const supabase = createClient();
    let nextOrder: number;

    try {
      nextOrder = await getNextPhotoOrder(supabase, markId);
    } catch {
      setUploading(false);
      setPhotoError("Foto belum terunggah. Coba lagi.");
      return false;
    }

    let allOk = true;

    for (const item of targets) {
      updatePhotoItem(item.id, {
        status: "uploading",
        progress: 0,
        error: undefined,
      });

      try {
        await uploadPhoto({
          supabase,
          markId,
          file: item.file,
          order: nextOrder,
          onProgress: (percent) =>
            updatePhotoItem(item.id, { status: "uploading", progress: percent }),
        });
        nextOrder += 1;
        updatePhotoItem(item.id, {
          status: "done",
          progress: 100,
          error: undefined,
        });
      } catch (error) {
        allOk = false;
        updatePhotoItem(item.id, {
          status: "failed",
          progress: 0,
          error:
            error instanceof Error
              ? error.message
              : "Foto gagal diunggah.",
        });
      }
    }

    setUploading(false);
    return allOk;
  }

  async function handleRetryPhotos() {
    if (busy) return;

    const markId = isEdit ? memoryId : savedMarkId;
    if (!markId) return;

    const ok = await runPhotoUploads(markId);
    if (ok) {
      finishSave(markId);
    }
  }

  async function handleSave(event?: FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    if (busy) return;

    const nextErrors: FieldErrors = {};
    if (!draft) {
      nextErrors.location = "Pilih lokasi di peta dulu, ya.";
    }
    if (!values.nama_lokasi.trim()) {
      nextErrors.nama_lokasi = "Nama lokasi wajib diisi.";
    }
    if (!values.tanggal_kunjungan) {
      nextErrors.tanggal_kunjungan = "Tanggal kunjungan wajib diisi.";
    }

    if (
      nextErrors.location ||
      nextErrors.nama_lokasi ||
      nextErrors.tanggal_kunjungan
    ) {
      setErrors(nextErrors);
      return;
    }

    if (!draft) return;

    setErrors({});
    setPhotoError(null);
    setSaving(true);

    const input = {
      lat: draft.lat,
      lng: draft.lng,
      nama_lokasi: values.nama_lokasi,
      tanggal_kunjungan: values.tanggal_kunjungan,
      cerita: values.cerita,
    };

    try {
      let markId: string | null = null;

      if (isEdit && memoryId) {
        const result = await updateMemory(memoryId, input);
        if (!result.ok) {
          setErrors({
            form: result.error ?? "Kenangan belum tersimpan. Coba lagi.",
          });
          setSaving(false);
          return;
        }
        markId = memoryId;
      } else if (savedMarkId) {
        const result = await updateMemory(savedMarkId, input);
        if (!result.ok) {
          setErrors({
            form: result.error ?? "Kenangan belum tersimpan. Coba lagi.",
          });
          setSaving(false);
          return;
        }
        markId = savedMarkId;
      } else {
        const result = await createMemory(input);
        if (!result.ok || !result.id) {
          setErrors({
            form: result.error ?? "Kenangan belum tersimpan. Coba lagi.",
          });
          setSaving(false);
          return;
        }
        markId = result.id;
        setSavedMarkId(result.id);
      }

      setSaving(false);
      if (!markId) return;

      if (photoItems.some((item) => item.status !== "done")) {
        const ok = await runPhotoUploads(markId);
        if (!ok) return;
      }

      finishSave(markId);
    } catch {
      setErrors({
        form:
          !isEdit && savedMarkId
            ? "Foto belum terunggah. Coba lagi."
            : "Tidak ada koneksi. Perubahan belum tersimpan.",
      });
      setSaving(false);
      setUploading(false);
      reportConnectionFailure(() => handleSaveRef.current());
    }
  }

  function renderFields(prefix: string, compactStory = false) {
    return (
      <>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${prefix}-nama`}
            className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
          >
            Nama lokasi
          </label>
          <input
            id={`${prefix}-nama`}
            name="nama_lokasi"
            type="text"
            value={values.nama_lokasi}
            onChange={(event) => updateField("nama_lokasi", event.target.value)}
            aria-invalid={errors.nama_lokasi ? true : undefined}
            aria-describedby={
              errors.nama_lokasi ? `${prefix}-nama-error` : undefined
            }
            placeholder="Contoh: Gunung Rinjani"
            className={`${INPUT_BASE} ${
              errors.nama_lokasi ? "border-jb-danger" : "border-jb-line"
            }`}
          />
          <FieldError
            id={`${prefix}-nama-error`}
            message={errors.nama_lokasi}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${prefix}-tanggal`}
            className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
          >
            Tanggal
          </label>
          <div className="relative">
            <CalendarHeart
              aria-hidden="true"
              className="pointer-events-none absolute top-[15px] left-3.5 h-[22px] w-[22px] text-jb-cocoa-500"
              strokeWidth={2}
            />
            <input
              id={`${prefix}-tanggal`}
              name="tanggal_kunjungan"
              type="date"
              value={values.tanggal_kunjungan}
              onChange={(event) =>
                updateField("tanggal_kunjungan", event.target.value)
              }
              aria-invalid={errors.tanggal_kunjungan ? true : undefined}
              aria-describedby={
                errors.tanggal_kunjungan
                  ? `${prefix}-tanggal-error`
                  : undefined
              }
              className={`${INPUT_BASE} pr-3 pl-11 ${
                errors.tanggal_kunjungan
                  ? "border-jb-danger"
                  : "border-jb-line"
              }`}
            />
          </div>
          <FieldError
            id={`${prefix}-tanggal-error`}
            message={errors.tanggal_kunjungan}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor={`${prefix}-cerita`}
            className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
          >
            Cerita
          </label>
          <textarea
            id={`${prefix}-cerita`}
            name="cerita"
            rows={compactStory ? 5 : 4}
            value={values.cerita}
            onChange={(event) => updateField("cerita", event.target.value)}
            placeholder="Ceritakan momen kalian di sini..."
            className={`w-full resize-none rounded-jb-lg border-2 bg-jb-white px-4 py-1.5 font-hand text-2xl leading-8 text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-jb-focus focus:outline-none ${
              compactStory ? "h-[190px]" : "h-[148px]"
            } border-jb-line`}
            style={{
              backgroundImage:
                "repeating-linear-gradient(transparent 0 30px, var(--color-jb-blush-100) 30px 32px)",
              backgroundOrigin: "content-box",
              backgroundClip: "content-box",
              backgroundAttachment: "local",
            }}
          />
        </div>
      </>
    );
  }

  function renderFormError() {
    if (!errors.form) return null;
    return (
      <p
        role="alert"
        className="rounded-jb-md border-2 border-jb-danger bg-jb-blush-50 px-3 py-2 font-body text-sm font-bold text-jb-danger"
      >
        {errors.form}
      </p>
    );
  }

  function renderLocationError() {
    return (
      <FieldError
        id="lokasi-error"
        message={draft ? undefined : errors.location}
      />
    );
  }

  function renderLocationCard() {
    return (
      <div
        className={`flex min-h-[52px] items-center gap-2.5 rounded-jb-lg border-2 bg-jb-blush-50 px-4 ${
          !draft && errors.location ? "border-jb-danger" : "border-jb-blush-100"
        }`}
      >
        <MapPin
          aria-hidden="true"
          className="h-[22px] w-[22px] flex-none text-jb-rose-700"
          strokeWidth={2}
        />
        <div className="min-w-0 flex-1 py-2">
          <div className="truncate font-body text-base leading-5 font-extrabold text-jb-cocoa-900">
            {draft ? placeHeading : "Belum ada lokasi dipilih"}
          </div>
          <div className="truncate font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500">
            {coords ? `${coords}${source ? ` · ${source}` : ""}` : "Ketuk peta atau cari tempat"}
          </div>
        </div>
      </div>
    );
  }

  function renderPhotoField() {
    return (
      <PhotoUploadField
        items={photoItems}
        existingCount={existingPhotoCount}
        disabled={busy}
        limitMessage={photoError}
        onAddFiles={handleAddPhotos}
        onRetry={handleRetryPhotos}
      />
    );
  }

  function renderSaveButtons() {
    return (
      <>
        <button
          type="button"
          onClick={onClose}
          disabled={busy}
          className="inline-flex h-[52px] flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white px-6 font-display text-[17px] leading-none font-semibold text-jb-cocoa-900 shadow-jb-secondary transition-colors hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 disabled:cursor-not-allowed disabled:opacity-60"
        >
          Batal
        </button>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex h-[52px] flex-1 items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-5 font-display text-[17px] leading-none font-semibold text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none disabled:cursor-not-allowed disabled:opacity-70"
        >
          {saved ? (
            <Check aria-hidden="true" className="h-5 w-5" strokeWidth={2.4} />
          ) : (
            <Heart aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
          )}
          {uploading
            ? "Mengunggah…"
            : saving
              ? "Menyimpan…"
              : saved
                ? "Tersimpan"
                : "Simpan Kenangan"}
        </button>
      </>
    );
  }

  if (isMobile) {
    if (mobileStep === 1) {
      return (
        <section
          aria-label="Langkah 1: pilih lokasi"
          className="absolute inset-x-3 bottom-3 z-[1200] max-h-[calc(100dvh-11rem)] overflow-y-auto rounded-jb-xl border-2 border-jb-white bg-jb-paper p-4 shadow-jb-lg"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-jb-white bg-jb-blush-100">
              <HeartDoodle className="h-6 w-6" variant="rose" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-xl leading-6 font-semibold text-jb-cocoa-900">
                {isEdit ? "Ubah lokasi" : "Pilih lokasi"}
              </h1>
              <p className="font-hand text-[19px] leading-5 font-bold text-jb-rose-700">
                tandai tempat kalian
              </p>
            </div>
            <span className="inline-flex h-8 flex-none items-center rounded-full bg-jb-lavender px-3 font-body text-sm leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
              Langkah 1/2
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup form"
              className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
            >
              <X aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
            </button>
          </div>

          <div className="mt-2.5">
            {renderLocationCard()}
            {renderLocationError()}
          </div>

          <p className="mt-2 flex gap-1.5 font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500">
            <Info
              aria-hidden="true"
              className="mt-px h-4 w-4 flex-none"
              strokeWidth={2}
            />
            <span>
              Ketuk peta atau seret pin untuk memindahkan. Pencarian jalan
              setelah Enter.
            </span>
          </p>

          <button
            type="button"
            onClick={handleNextStep}
            className="mt-3 flex h-[52px] w-full items-center justify-center gap-2 rounded-full border-2 border-jb-rose-600 bg-jb-rose-600 px-5 font-display text-[17px] leading-none font-semibold text-jb-white shadow-jb-press transition-colors hover:border-jb-rose-700 hover:bg-jb-rose-700 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900 active:translate-y-1 active:shadow-none"
          >
            Lanjut ke cerita
            <ArrowRight aria-hidden="true" className="h-5 w-5" strokeWidth={2} />
          </button>
        </section>
      );
    }

    return (
      <section
        aria-label="Langkah 2: isi cerita"
        className="absolute inset-0 z-[1400] flex flex-col bg-jb-cream"
        style={{ background: "linear-gradient(var(--color-jb-blush-100) 0, var(--color-jb-cream) 230px)" }}
      >
        <header className="flex flex-none items-start gap-3 px-4 pt-3">
          <button
            type="button"
            onClick={() => setMobileStep(1)}
            aria-label="Kembali ke pilih lokasi"
            className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-2 border-jb-white bg-jb-paper text-jb-cocoa-900 shadow-jb-md hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
          >
            <ChevronLeft aria-hidden="true" className="h-6 w-6" strokeWidth={2} />
          </button>
          <div className="min-w-0 flex-1 pt-0.5">
            <h1 className="font-display text-2xl leading-6 font-semibold text-jb-cocoa-900">
              {isEdit ? "Ubah cerita" : "Isi cerita"}
            </h1>
            <p className="font-hand text-[19px] leading-5 font-bold whitespace-nowrap text-jb-rose-700">
              ceritakan momen kalian
            </p>
          </div>
          <span className="mt-2 inline-flex h-8 flex-none items-center rounded-full bg-jb-lavender px-3 font-body text-sm leading-none font-bold whitespace-nowrap text-jb-cocoa-900">
            Langkah 2/2
          </span>
        </header>

        <form
          noValidate
          onSubmit={handleSave}
          className="flex min-h-0 flex-1 flex-col"
        >
          <main className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto px-4 pt-4 pb-4">
            <div className="flex items-center gap-3 rounded-jb-lg border-2 border-jb-blush-100 bg-jb-blush-50 py-1.5 pr-2 pl-3">
              <span className="flex h-10 w-10 flex-none items-center justify-center rounded-full border-2 border-jb-blush-200 bg-jb-white text-jb-rose-700">
                <MapPin aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
              </span>
              <div className="min-w-0 flex-1">
                <div className="font-body text-xs leading-4 font-semibold text-jb-cocoa-500">
                  Lokasi di peta
                </div>
                <div className="truncate font-body text-base leading-5 font-extrabold text-jb-cocoa-900">
                  {coords ?? "Belum ada lokasi"}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileStep(1)}
                className="inline-flex h-11 flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white px-4 font-display text-[15px] leading-none font-semibold text-jb-cocoa-900 hover:bg-jb-blush-50 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
              >
                Ubah
              </button>
            </div>
            {renderLocationError()}

            {renderFields("mobile", true)}
            {renderPhotoField()}
            {renderFormError()}
          </main>

          <footer className="flex flex-none gap-3 border-t-2 border-jb-blush-100 bg-jb-paper px-4 pt-3 pb-6 shadow-jb-up">
            {renderSaveButtons()}
          </footer>
        </form>
      </section>
    );
  }

  return (
    <aside
      aria-label={isEdit ? "Form ubah kenangan" : "Form tambah kenangan"}
      className="absolute top-24 right-4 bottom-4 z-[1200] flex w-[464px] flex-col rounded-jb-xl border-2 border-jb-white bg-jb-paper px-6 py-5 shadow-jb-lg"
    >
      <form
        noValidate
        onSubmit={handleSave}
        className="flex min-h-0 flex-1 flex-col gap-4 overflow-y-auto"
      >
        <div className="flex flex-none items-center gap-3">
          <span className="flex h-12 w-12 flex-none items-center justify-center rounded-full border-2 border-jb-white bg-jb-blush-100">
            <HeartDoodle className="h-7 w-7" variant="rose" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 className="font-display text-2xl leading-7 font-semibold text-jb-cocoa-900">
              {isEdit ? "Ubah kenangan" : "Tambah kenangan baru"}
            </h2>
            <p className="font-hand text-[21px] leading-[22px] font-bold text-jb-rose-700">
              ceritakan momen kalian di sini
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup form"
            className="flex h-11 w-11 flex-none items-center justify-center rounded-full border-2 border-jb-line bg-jb-white text-jb-cocoa-900 hover:border-jb-cocoa-900 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-jb-cocoa-900"
          >
            <X aria-hidden="true" className="h-[22px] w-[22px]" strokeWidth={2} />
          </button>
        </div>

        <div className="flex flex-none flex-col gap-1.5">
          <span className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700">
            Lokasi di peta
          </span>
          {renderLocationCard()}
          {renderLocationError()}
          <p className="flex gap-1.5 font-body text-[13px] leading-[18px] font-semibold text-jb-cocoa-500">
            <Info
              aria-hidden="true"
              className="mt-px h-4 w-4 flex-none"
              strokeWidth={2}
            />
            <span>
              Klik peta atau seret pin untuk memindahkan. Pencarian di atas
              jalan setelah Enter, bukan saat mengetik.
            </span>
          </p>
        </div>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex gap-3">
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
              <label
                htmlFor="desktop-nama"
                className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
              >
                Nama lokasi
              </label>
              <input
                id="desktop-nama"
                name="nama_lokasi"
                type="text"
                value={values.nama_lokasi}
                onChange={(event) =>
                  updateField("nama_lokasi", event.target.value)
                }
                aria-invalid={errors.nama_lokasi ? true : undefined}
                aria-describedby={
                  errors.nama_lokasi ? "desktop-nama-error" : undefined
                }
                placeholder="Contoh: Gunung Rinjani"
                className={`${INPUT_BASE} ${
                  errors.nama_lokasi ? "border-jb-danger" : "border-jb-line"
                }`}
              />
              <FieldError
                id="desktop-nama-error"
                message={errors.nama_lokasi}
              />
            </div>
            <div className="flex w-[164px] flex-none flex-col gap-1.5">
              <label
                htmlFor="desktop-tanggal"
                className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
              >
                Tanggal
              </label>
              <div className="relative">
                <CalendarHeart
                  aria-hidden="true"
                  className="pointer-events-none absolute top-[15px] left-3.5 h-[22px] w-[22px] text-jb-cocoa-500"
                  strokeWidth={2}
                />
                <input
                  id="desktop-tanggal"
                  name="tanggal_kunjungan"
                  type="date"
                  value={values.tanggal_kunjungan}
                  onChange={(event) =>
                    updateField("tanggal_kunjungan", event.target.value)
                  }
                  aria-invalid={errors.tanggal_kunjungan ? true : undefined}
                  aria-describedby={
                    errors.tanggal_kunjungan
                      ? "desktop-tanggal-error"
                      : undefined
                  }
                  className={`${INPUT_BASE} pr-3 pl-11 ${
                    errors.tanggal_kunjungan
                      ? "border-jb-danger"
                      : "border-jb-line"
                  }`}
                />
              </div>
            </div>
          </div>
          <FieldError
            id="desktop-tanggal-error"
            message={errors.tanggal_kunjungan}
          />

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="desktop-cerita"
              className="font-body text-sm leading-none font-extrabold text-jb-cocoa-700"
            >
              Cerita
            </label>
            <textarea
              id="desktop-cerita"
              name="cerita"
              rows={4}
              value={values.cerita}
              onChange={(event) => updateField("cerita", event.target.value)}
              placeholder="Ceritakan momen kalian di sini..."
              className="h-[148px] w-full resize-none rounded-jb-lg border-2 border-jb-line bg-jb-white px-4 py-1.5 font-hand text-2xl leading-8 text-jb-cocoa-900 placeholder:text-jb-cocoa-500 focus:border-jb-cocoa-900 focus:shadow-jb-focus focus:outline-none"
              style={{
                backgroundImage:
                  "repeating-linear-gradient(transparent 0 30px, var(--color-jb-blush-100) 30px 32px)",
                backgroundOrigin: "content-box",
                backgroundClip: "content-box",
                backgroundAttachment: "local",
              }}
            />
          </div>
        </div>

        {renderPhotoField()}

        {renderFormError()}

        <div className="mt-auto flex flex-none gap-3 pt-2">
          {renderSaveButtons()}
        </div>
      </form>
    </aside>
  );
}
