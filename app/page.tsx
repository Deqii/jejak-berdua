import { Suspense } from "react";
import { HomeMap } from "@/components/map/home-map";
import { createClient } from "@/lib/supabase/server";
import type { JourneyMark } from "@/lib/map/types";

interface MarkRow {
  id: string;
  lat: number;
  lng: number;
  nama_lokasi: string;
  tanggal_kunjungan: string;
  photos: { count: number }[] | null;
}

async function getJourneyMarks(): Promise<JourneyMark[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("marks")
    .select("id, lat, lng, nama_lokasi, tanggal_kunjungan, photos(count)")
    .order("tanggal_kunjungan", { ascending: true });

  if (error) {
    console.error("Gagal memuat data perjalanan:", error.message);
    return [];
  }

  return ((data ?? []) as MarkRow[]).map((row) => ({
    id: row.id,
    lat: row.lat,
    lng: row.lng,
    nama_lokasi: row.nama_lokasi,
    tanggal_kunjungan: row.tanggal_kunjungan,
    photo_count: row.photos?.[0]?.count ?? 0,
  }));
}

async function MapSection() {
  const marks = await getJourneyMarks();
  return <HomeMap marks={marks} />;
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
