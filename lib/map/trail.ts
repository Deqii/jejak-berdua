import type { MapMark } from "./types";

export function sortByVisitDate(marks: readonly MapMark[]): MapMark[] {
  return [...marks].sort((a, b) => {
    const byDate = a.tanggal_kunjungan.localeCompare(b.tanggal_kunjungan);
    if (byDate !== 0) return byDate;
    return a.id.localeCompare(b.id);
  });
}
