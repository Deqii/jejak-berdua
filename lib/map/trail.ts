import type { MapMark } from "./types";

export function sortByVisitDate<T extends MapMark>(marks: readonly T[]): T[] {
  return [...marks].sort((a, b) => {
    const byDate = a.tanggal_kunjungan.localeCompare(b.tanggal_kunjungan);
    if (byDate !== 0) return byDate;
    return a.id.localeCompare(b.id);
  });
}
