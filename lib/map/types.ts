export interface MapMark {
  id: string;
  lat: number;
  lng: number;
  nama_lokasi: string;
  tanggal_kunjungan: string;
}

export interface MemoryPhoto {
  id: string;
  caption: string | null;
  urutan: number;
  url: string;
}

export interface JourneyMark extends MapMark {
  photo_count: number;
  photos: MemoryPhoto[];
  cerita: string;
  created_at: string;
  created_by: string | null;
  creator_name: string | null;
}

export interface JourneySummary {
  placeCount: number;
  photoCount: number;
  firstMonthLabel: string | null;
  latestPlace: string | null;
  latestMonthLabel: string | null;
}

export interface DraftPin {
  lat: number;
  lng: number;
}

export type LocationSource = "search" | "map";

export interface MemoryFormValues {
  nama_lokasi: string;
  tanggal_kunjungan: string;
  cerita: string;
}

export interface MemoryInput extends MemoryFormValues {
  lat: number;
  lng: number;
}

export interface MemoryActionResult {
  ok: boolean;
  id?: string;
  error?: string;
}

export type MemoryDetailResult =
  | { ok: true; mark: JourneyMark }
  | { ok: false; error: string };

export interface MapFocus {
  lat: number;
  lng: number;
  key: number;
}

export type PinVariant = "normal" | "selected" | "draft";

export type ViewMode = "map" | "list";
