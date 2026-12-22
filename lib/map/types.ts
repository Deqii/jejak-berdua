export interface MapMark {
  id: string;
  lat: number;
  lng: number;
  nama_lokasi: string;
  tanggal_kunjungan: string;
}

export interface DraftPin {
  lat: number;
  lng: number;
}

export type PinVariant = "normal" | "selected" | "draft";
