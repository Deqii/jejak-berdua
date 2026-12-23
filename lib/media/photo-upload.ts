import imageCompression from "browser-image-compression";
import type { SupabaseClient } from "@supabase/supabase-js";
import { MAX_PHOTOS_PER_MEMORY, PHOTO_BUCKET } from "./photos";

export { MAX_PHOTOS_PER_MEMORY, PHOTO_BUCKET };

export const COMPRESSION_OPTIONS = {
  maxSizeMB: 0.8,
  maxWidthOrHeight: 1920,
  useWebWorker: true,
  initialQuality: 0.82,
  fileType: "image/jpeg",
} as const;

export type PhotoUploadStatus = "pending" | "uploading" | "done" | "failed";

export interface PhotoUploadItem {
  id: string;
  file: File;
  previewUrl: string;
  status: PhotoUploadStatus;
  progress: number;
  error?: string;
}

export interface UploadPhotoParams {
  supabase: SupabaseClient;
  markId: string;
  file: File;
  order: number;
  onProgress?: (percent: number) => void;
}

export function compressPhoto(
  file: File,
  onProgress?: (percent: number) => void,
): Promise<File> {
  return imageCompression(file, {
    ...COMPRESSION_OPTIONS,
    onProgress: (progress) => {
      if (typeof progress === "number" && Number.isFinite(progress)) {
        onProgress?.(Math.min(100, Math.max(0, progress)));
      }
    },
  });
}

export async function getNextPhotoOrder(
  supabase: SupabaseClient,
  markId: string,
): Promise<number> {
  const { data, error } = await supabase
    .from("photos")
    .select("urutan")
    .eq("mark_id", markId)
    .order("urutan", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }

  const last = (data as { urutan: number } | null)?.urutan;
  return typeof last === "number" ? last + 1 : 0;
}

function safeExtension(type: string): string {
  if (type === "image/png") return "png";
  if (type === "image/webp") return "webp";
  return "jpg";
}

interface UploadObjectParams {
  baseUrl: string;
  anonKey: string;
  accessToken: string;
  path: string;
  file: Blob;
  onProgress?: (percent: number) => void;
}

export function uploadObjectWithProgress({
  baseUrl,
  anonKey,
  accessToken,
  path,
  file,
  onProgress,
}: UploadObjectParams): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    const encodedPath = path
      .split("/")
      .map((segment) => encodeURIComponent(segment))
      .join("/");
    const endpoint = `${baseUrl.replace(/\/$/, "")}/storage/v1/object/${PHOTO_BUCKET}/${encodedPath}`;

    xhr.open("POST", endpoint);
    xhr.setRequestHeader("Authorization", `Bearer ${accessToken}`);
    xhr.setRequestHeader("apikey", anonKey);
    xhr.setRequestHeader("x-upsert", "false");
    xhr.timeout = 120_000;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress?.(Math.min(100, Math.max(0, percent)));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve();
        return;
      }
      reject(new Error(`Unggah foto gagal (${xhr.status}).`));
    };
    xhr.onerror = () => reject(new Error("Tidak ada koneksi."));
    xhr.ontimeout = () => reject(new Error("Unggah foto terlalu lama."));

    const body = new FormData();
    body.append("cacheControl", "3600");
    body.append("", file);

    xhr.send(body);
  });
}

export async function uploadPhoto({
  supabase,
  markId,
  file,
  order,
  onProgress,
}: UploadPhotoParams): Promise<{ path: string }> {
  onProgress?.(0);
  const compressed = await compressPhoto(file, (percent) => {
    onProgress?.(Math.round(percent * 0.25));
  });
  onProgress?.(25);

  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    throw new Error("Sesi sudah berakhir. Silakan masuk lagi.");
  }

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!baseUrl || !anonKey) {
    throw new Error("Konfigurasi penyimpanan foto belum lengkap.");
  }

  const path = `${markId}/${crypto.randomUUID()}.${safeExtension(compressed.type)}`;

  await uploadObjectWithProgress({
    baseUrl,
    anonKey,
    accessToken: session.access_token,
    path,
    file: compressed,
    onProgress: (percent) => {
      onProgress?.(25 + Math.round(percent * 0.7));
    },
  });
  onProgress?.(95);

  const { error } = await supabase.from("photos").insert({
    mark_id: markId,
    storage_path: path,
    caption: null,
    urutan: order,
  });

  if (error) {
    try {
      await supabase.storage.from(PHOTO_BUCKET).remove([path]);
    } catch {
      // Best-effort cleanup; the photo record was not created.
    }
    throw new Error(error.message);
  }

  onProgress?.(100);
  return { path };
}
