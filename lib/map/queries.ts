import type { SupabaseClient } from "@supabase/supabase-js";
import { createSignedPhotoUrlMap } from "@/lib/media/photos";
import type { JourneyMark, MemoryPhoto } from "./types";

interface PhotoRow {
  id: string;
  storage_path: string;
  caption: string | null;
  urutan: number;
}

interface MarkRow {
  id: string;
  lat: number;
  lng: number;
  nama_lokasi: string;
  tanggal_kunjungan: string;
  cerita: string | null;
  created_at: string;
  created_by: string | null;
  photos: PhotoRow[] | null;
}

interface CreatorNameRow {
  user_id: string;
  display_name: string | null;
}

const MARK_SELECT =
  "id, lat, lng, nama_lokasi, tanggal_kunjungan, cerita, created_at, created_by, photos(id, storage_path, caption, urutan)";

async function getCreatorNames(
  supabase: SupabaseClient,
  userIds: string[],
): Promise<Map<string, string | null>> {
  const names = new Map<string, string | null>();
  if (userIds.length === 0) return names;

  const { data, error } = await supabase.rpc("get_creator_names", {
    user_ids: userIds,
  });

  if (error) {
    console.error("Gagal memuat nama pembuat kenangan:", error.message);
    return names;
  }

  for (const row of (data ?? []) as CreatorNameRow[]) {
    names.set(row.user_id, row.display_name);
  }

  return names;
}

async function hydrateJourneyMarks(
  supabase: SupabaseClient,
  rows: MarkRow[],
): Promise<JourneyMark[]> {
  const creatorIds = Array.from(
    new Set(
      rows
        .map((row) => row.created_by)
        .filter((id): id is string => Boolean(id)),
    ),
  );
  const allPhotoPaths = rows.flatMap(
    (row) => row.photos?.map((photo) => photo.storage_path) ?? [],
  );
  const [creatorNames, signedPhotoUrls] = await Promise.all([
    getCreatorNames(supabase, creatorIds),
    createSignedPhotoUrlMap(supabase, allPhotoPaths),
  ]);

  return rows.map((row) => {
    const photos: MemoryPhoto[] = [...(row.photos ?? [])]
      .sort((a, b) => a.urutan - b.urutan)
      .map((photo) => ({
        id: photo.id,
        caption: photo.caption,
        urutan: photo.urutan,
        url: signedPhotoUrls.get(photo.storage_path) ?? "",
      }));

    return {
      id: row.id,
      lat: row.lat,
      lng: row.lng,
      nama_lokasi: row.nama_lokasi,
      tanggal_kunjungan: row.tanggal_kunjungan,
      photo_count: photos.length,
      photos,
      cerita: row.cerita ?? "",
      created_at: row.created_at,
      created_by: row.created_by,
      creator_name: row.created_by
        ? (creatorNames.get(row.created_by) ?? null)
        : null,
    };
  });
}

export async function getJourneyMarks(
  supabase: SupabaseClient,
): Promise<JourneyMark[]> {
  const { data, error } = await supabase
    .from("marks")
    .select(MARK_SELECT)
    .order("tanggal_kunjungan", { ascending: true });

  if (error) {
    console.error("Gagal memuat data perjalanan:", error.message);
    return [];
  }

  return hydrateJourneyMarks(supabase, (data ?? []) as MarkRow[]);
}

export async function getJourneyMarkById(
  supabase: SupabaseClient,
  id: string,
): Promise<JourneyMark | null> {
  const { data, error } = await supabase
    .from("marks")
    .select(MARK_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throw new Error(error.message);
  }
  if (!data) return null;

  const marks = await hydrateJourneyMarks(supabase, [data as MarkRow]);
  return marks[0] ?? null;
}
