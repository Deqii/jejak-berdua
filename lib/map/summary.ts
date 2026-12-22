import type { JourneyMark, JourneySummary } from "./types";

const MONTHS_SHORT = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "Mei",
  "Jun",
  "Jul",
  "Agu",
  "Sep",
  "Okt",
  "Nov",
  "Des",
];

const MONTHS_FULL = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];

function parseMonth(isoDate: string) {
  const [year, month] = isoDate.split("-");
  return {
    year: Number(year),
    month: Number(month),
  };
}

function formatMonth(
  isoDate: string,
  names: readonly string[],
): string | null {
  const { year, month } = parseMonth(isoDate);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return null;
  if (month < 1 || month > 12) return null;
  return `${names[month - 1]} ${year}`;
}

export function summarizeJourney(
  marks: readonly JourneyMark[],
): JourneySummary {
  if (marks.length === 0) {
    return {
      placeCount: 0,
      photoCount: 0,
      firstMonthLabel: null,
      latestPlace: null,
      latestMonthLabel: null,
    };
  }

  const photoCount = marks.reduce(
    (total, mark) => total + mark.photo_count,
    0,
  );

  let earliest = marks[0];
  let latest = marks[0];
  for (const mark of marks) {
    if (mark.tanggal_kunjungan < earliest.tanggal_kunjungan) {
      earliest = mark;
    }
    if (mark.tanggal_kunjungan > latest.tanggal_kunjungan) {
      latest = mark;
    }
  }

  return {
    placeCount: marks.length,
    photoCount,
    firstMonthLabel: formatMonth(earliest.tanggal_kunjungan, MONTHS_SHORT),
    latestPlace: latest.nama_lokasi,
    latestMonthLabel: formatMonth(latest.tanggal_kunjungan, MONTHS_FULL),
  };
}
