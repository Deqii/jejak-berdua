"use server";

import { revalidatePath } from "next/cache";
import { PHOTO_BUCKET } from "@/lib/media/photos";
import { getJourneyMarkById } from "@/lib/map/queries";
import { createClient } from "@/lib/supabase/server";
import type {
  MemoryActionResult,
  MemoryDetailResult,
  MemoryInput,
} from "@/lib/map/types";

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value: string): boolean {
  if (!DATE_PATTERN.test(value)) return false;

  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));

  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

function validateInput(input: MemoryInput): string | null {
  if (typeof input !== "object" || input === null) {
    return "Data kenangan tidak valid.";
  }

  const { lat, lng, nama_lokasi, tanggal_kunjungan, cerita } = input;

  if (typeof lat !== "number" || !Number.isFinite(lat) || lat < -90 || lat > 90) {
    return "Lokasi belum dipilih atau koordinat tidak valid.";
  }
  if (typeof lng !== "number" || !Number.isFinite(lng) || lng < -180 || lng > 180) {
    return "Lokasi belum dipilih atau koordinat tidak valid.";
  }
  if (typeof nama_lokasi !== "string" || !nama_lokasi.trim()) {
    return "Nama lokasi wajib diisi.";
  }
  if (typeof tanggal_kunjungan !== "string" || !isValidDate(tanggal_kunjungan)) {
    return "Tanggal kunjungan wajib diisi dengan benar.";
  }
  if (typeof cerita !== "string") {
    return "Cerita tidak valid.";
  }

  return null;
}

function toRecord(input: MemoryInput) {
  return {
    lat: input.lat,
    lng: input.lng,
    nama_lokasi: input.nama_lokasi.trim(),
    tanggal_kunjungan: input.tanggal_kunjungan,
    cerita: input.cerita.trim(),
  };
}

async function getAuthenticatedClient() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;
  return supabase;
}

export async function getMemoryDetail(
  id: string,
): Promise<MemoryDetailResult> {
  if (typeof id !== "string" || !id) {
    return { ok: false, error: "Kenangan tidak ditemukan." };
  }

  const supabase = await getAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Sesi sudah berakhir. Silakan masuk lagi." };
  }

  try {
    const mark = await getJourneyMarkById(supabase, id);
    if (!mark) {
      return { ok: false, error: "Kenangan tidak ditemukan." };
    }
    return { ok: true, mark };
  } catch (error) {
    console.error(
      "Gagal memuat detail kenangan:",
      error instanceof Error ? error.message : error,
    );
    return { ok: false, error: "Kenangan belum bisa dimuat. Coba lagi." };
  }
}

export async function createMemory(
  input: MemoryInput,
): Promise<MemoryActionResult> {
  const validationError = validateInput(input);
  if (validationError) return { ok: false, error: validationError };

  const supabase = await getAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Sesi sudah berakhir. Silakan masuk lagi." };
  }

  const { data, error } = await supabase
    .from("marks")
    .insert(toRecord(input))
    .select("id")
    .single();

  if (error || !data) {
    console.error("Gagal menambah kenangan:", error?.message);
    return { ok: false, error: "Kenangan belum tersimpan. Coba lagi." };
  }

  revalidatePath("/");
  return { ok: true, id: data.id };
}

export async function updateMemory(
  id: string,
  input: MemoryInput,
): Promise<MemoryActionResult> {
  if (typeof id !== "string" || !id) {
    return { ok: false, error: "Kenangan tidak ditemukan." };
  }

  const validationError = validateInput(input);
  if (validationError) return { ok: false, error: validationError };

  const supabase = await getAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Sesi sudah berakhir. Silakan masuk lagi." };
  }

  const { data, error } = await supabase
    .from("marks")
    .update(toRecord(input))
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Gagal mengubah kenangan:", error.message);
    return { ok: false, error: "Perubahan belum tersimpan. Coba lagi." };
  }
  if (!data) {
    return {
      ok: false,
      error: "Kenangan tidak ditemukan atau tidak bisa diubah.",
    };
  }

  revalidatePath("/");
  return { ok: true, id: data.id };
}

export async function deleteMemory(id: string): Promise<MemoryActionResult> {
  if (typeof id !== "string" || !id) {
    return { ok: false, error: "Kenangan tidak ditemukan." };
  }

  const supabase = await getAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Sesi sudah berakhir. Silakan masuk lagi." };
  }

  const { data: photoRows, error: photosError } = await supabase
    .from("photos")
    .select("storage_path")
    .eq("mark_id", id);

  if (photosError) {
    console.error("Gagal memuat foto kenangan:", photosError.message);
    return { ok: false, error: "Kenangan belum terhapus. Coba lagi." };
  }

  const storagePaths = ((photoRows ?? []) as { storage_path: string }[])
    .map((photo) => photo.storage_path)
    .filter((path): path is string => Boolean(path));

  if (storagePaths.length > 0) {
    const { error: storageError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove(storagePaths);

    if (storageError) {
      console.error(
        "Gagal menghapus objek foto dari storage:",
        storageError.message,
      );
      return {
        ok: false,
        error: "Foto kenangan belum bisa dibersihkan. Coba lagi.",
      };
    }
  }

  const { data, error } = await supabase
    .from("marks")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Gagal menghapus kenangan:", error.message);
    return { ok: false, error: "Kenangan belum terhapus. Coba lagi." };
  }
  if (!data) {
    return {
      ok: false,
      error: "Kenangan tidak ditemukan atau tidak bisa dihapus.",
    };
  }

  revalidatePath("/");
  return { ok: true, id: data.id };
}

export async function deletePhoto(
  photoId: string,
): Promise<MemoryActionResult> {
  if (typeof photoId !== "string" || !photoId) {
    return { ok: false, error: "Foto tidak ditemukan." };
  }

  const supabase = await getAuthenticatedClient();
  if (!supabase) {
    return { ok: false, error: "Sesi sudah berakhir. Silakan masuk lagi." };
  }

  const { data: photo, error: photoError } = await supabase
    .from("photos")
    .select("id, storage_path")
    .eq("id", photoId)
    .maybeSingle();

  if (photoError) {
    console.error("Gagal memuat foto:", photoError.message);
    return { ok: false, error: "Foto belum terhapus. Coba lagi." };
  }
  if (!photo) {
    return {
      ok: false,
      error: "Foto tidak ditemukan atau tidak bisa dihapus.",
    };
  }

  const storagePath = (photo as { storage_path: string | null }).storage_path;
  if (storagePath) {
    const { error: storageError } = await supabase.storage
      .from(PHOTO_BUCKET)
      .remove([storagePath]);

    if (storageError) {
      console.error(
        "Gagal menghapus objek foto dari storage:",
        storageError.message,
      );
      return {
        ok: false,
        error: "Foto belum bisa dibersihkan dari penyimpanan. Coba lagi.",
      };
    }
  }

  const { data, error } = await supabase
    .from("photos")
    .delete()
    .eq("id", photoId)
    .select("id")
    .maybeSingle();

  if (error) {
    console.error("Gagal menghapus foto:", error.message);
    return { ok: false, error: "Foto belum terhapus. Coba lagi." };
  }
  if (!data) {
    return {
      ok: false,
      error: "Foto tidak ditemukan atau tidak bisa dihapus.",
    };
  }

  revalidatePath("/");
  return { ok: true, id: data.id };
}
