import { io } from "next/cache";
import { Suspense } from "react";
import { HomeMap } from "@/components/map/home-map";
import { createSignedPhotoUrlMap } from "@/lib/media/photos";
import { createClient } from "@/lib/supabase/server";
import type { JourneyMark, MemoryPhoto } from "@/lib/map/types";

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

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

async function getJourneyMarks(
  supabase: SupabaseClient,
): Promise<JourneyMark[]> {
  const { data, error } = await supabase
    .from("marks")
    .select(
      "id, lat, lng, nama_lokasi, tanggal_kunjungan, cerita, created_at, created_by, photos(id, storage_path, caption, urutan)",
    )
    .order("tanggal_kunjungan", { ascending: true });

  if (error) {
    console.error("Gagal memuat data perjalanan:", error.message);
    return [];
  }

  const rows = (data ?? []) as MarkRow[];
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

async function MapSection() {
  await io();
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  const marks = await getJourneyMarks(supabase);

  return <HomeMap marks={marks} currentUserId={user?.id ?? null} />;
}

function MapFallback() {
  return (
    <div
      className="flex h-full w-full items-center justify-center bg-jb-sea"
      role="status"
      aria-live="polite"
    >
      <p className="font-display text-lg font-semibold text-jb-cocoa-700">
        Memuat kenangan...
      </p>
    </div>
  );
}

export default function Home() {
  return (
    <main className="relative h-dvh w-full overflow-hidden bg-jb-sea">
      <Suspense fallback={<MapFallback />}>
        <MapSection />
      </Suspense>
    </main>
  );
}
