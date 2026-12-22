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

export function formatTanggal(isoDate: string): string {
  const [year, month, day] = isoDate
    .slice(0, 10)
    .split("-")
    .map((part) => Number(part));

  if (!Number.isFinite(year) || !Number.isFinite(month) || !Number.isFinite(day)) {
    return isoDate;
  }
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return isoDate;
  }

  return `${day} ${MONTHS_FULL[month - 1]} ${year}`;
}
