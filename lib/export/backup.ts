import type { SupabaseClient } from "@supabase/supabase-js";
import { Zip, ZipPassThrough, strToU8 } from "fflate";
import { PHOTO_BUCKET } from "@/lib/media/photos";

export const BACKUP_FORMAT = "jejak-berdua-backup";
export const BACKUP_VERSION = 1;
export const BACKUP_ARCHIVE_PREFIX = "jejak-berdua";

export interface BackupMarkRow {
  id: string;
  lat: number;
  lng: number;
  nama_lokasi: string;
  tanggal_kunjungan: string;
  cerita: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
}

export interface BackupPhotoRow {
  id: string;
  mark_id: string;
  storage_path: string;
  caption: string | null;
  urutan: number;
  created_at: string;
  updated_at: string;
}

export interface BackupTables {
  marks: BackupMarkRow[];
  photos: BackupPhotoRow[];
}

export interface MissingPhoto {
  photo_id: string;
  storage_path: string;
  reason: string;
}

export interface BackupManifest {
  format: string;
  version: number;
  exported_at: string;
  counts: {
    marks: number;
    photos: number;
    photo_files: number;
  };
  missing_photos: MissingPhoto[];
  tables: BackupTables;
}

export async function fetchBackupTables(
  supabase: SupabaseClient,
): Promise<BackupTables> {
  const [marksResult, photosResult] = await Promise.all([
    supabase
      .from("marks")
      .select(
        "id, lat, lng, nama_lokasi, tanggal_kunjungan, cerita, created_by, created_at, updated_at",
      )
      .order("tanggal_kunjungan", { ascending: true })
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
    supabase
      .from("photos")
      .select(
        "id, mark_id, storage_path, caption, urutan, created_at, updated_at",
      )
      .order("created_at", { ascending: true })
      .order("id", { ascending: true }),
  ]);

  if (marksResult.error) {
    throw new Error(`Gagal memuat data kenangan: ${marksResult.error.message}`);
  }
  if (photosResult.error) {
    throw new Error(`Gagal memuat data foto: ${photosResult.error.message}`);
  }

  return {
    marks: (marksResult.data ?? []) as BackupMarkRow[],
    photos: (photosResult.data ?? []) as BackupPhotoRow[],
  };
}

function sqlString(value: string): string {
  return `'${value.replace(/'/g, "''")}'`;
}

function sqlNumber(value: number): string {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error("Angka pada data cadangan tidak valid.");
  }
  return String(value);
}

function sqlUserRef(value: string | null): string {
  if (!value) return "NULL";
  return `(select id from auth.users where id = ${sqlString(value)})`;
}

export function buildRestoreSql(tables: BackupTables): string {
  const lines: string[] = [
    "-- Jejak Berdua - pulihkan data kenangan ke Supabase",
    "-- Jalankan di Supabase Dashboard > SQL Editor.",
    "-- Setelah itu unggah isi folder photos/ ke bucket Storage privat bernama photos.",
    "begin;",
  ];

  if (tables.marks.length > 0) {
    lines.push(
      "",
      "insert into public.marks (id, lat, lng, nama_lokasi, tanggal_kunjungan, cerita, created_by, created_at, updated_at)",
      "values",
    );
    lines.push(
      tables.marks
        .map(
          (row) =>
            `  (${[
              sqlString(row.id),
              sqlNumber(row.lat),
              sqlNumber(row.lng),
              sqlString(row.nama_lokasi),
              sqlString(row.tanggal_kunjungan),
              sqlString(row.cerita),
              sqlUserRef(row.created_by),
              sqlString(row.created_at),
              sqlString(row.updated_at),
            ].join(", ")})`,
        )
        .join(",\n"),
    );
    lines.push("on conflict do nothing;");
  }

  if (tables.photos.length > 0) {
    lines.push(
      "",
      "insert into public.photos (id, mark_id, storage_path, caption, urutan, created_at, updated_at)",
      "values",
    );
    lines.push(
      tables.photos
        .map(
          (row) =>
            `  (${[
              sqlString(row.id),
              sqlString(row.mark_id),
              sqlString(row.storage_path),
              row.caption === null ? "NULL" : sqlString(row.caption),
              sqlNumber(row.urutan),
              sqlString(row.created_at),
              sqlString(row.updated_at),
            ].join(", ")})`,
        )
        .join(",\n"),
    );
    lines.push("on conflict do nothing;");
  }

  lines.push("", "commit;", "");

  return lines.join("\n");
}

export const RESTORE_GUIDE = `# Panduan memulihkan cadangan Jejak Berdua

Arsip ini berisi semua data yang dibutuhkan untuk memulihkan kenangan ke Supabase:

- \`backup.json\`: metadata lengkap tabel \`marks\` dan \`photos\`, beserta jumlah data dan daftar foto yang gagal disertakan.
- \`restore.sql\`: perintah SQL siap jalan untuk mengisi ulang tabel \`marks\` dan \`photos\`.
- \`photos/\`: berkas foto asli dengan struktur path yang sama seperti di bucket Storage \`photos\`.

## Langkah memulihkan

1. Pastikan project Supabase tujuan sudah memiliki tabel \`marks\`, tabel \`photos\`, bucket Storage privat bernama \`photos\`, dan kebijakan RLS dari folder \`supabase/migrations\` di repositori.
2. Buka Supabase Dashboard > **SQL Editor**, salin seluruh isi \`restore.sql\`, lalu klik **Run**. Script ini aman dijalankan berulang karena memakai \`on conflict do nothing\`.
3. Buka **Storage** > bucket \`photos\`, lalu unggah seluruh isi folder \`photos/\` tanpa mengubah struktur foldernya (contoh: \`<mark_id>/<nama-file>\`). Jangan jadikan bucket publik.
4. Jika memulihkan ke project Supabase baru, buat ulang akun di **Authentication > Users**, lalu tambahkan akun tersebut ke tabel \`allowed_users\`. Daftar akun tidak ikut diekspor karena dikelola oleh Supabase Auth.
5. Buka \`backup.json\` dan periksa bagian \`missing_photos\`. Jika daftarnya kosong, semua foto sudah tersimpan di arsip. Jika ada isinya, unggah foto tersebut secara manual ke path yang tertera.

## Catatan

- Kolom \`created_by\` pada \`restore.sql\` otomatis bernilai \`NULL\` jika UUID akun asal tidak ada di project tujuan, sehingga proses restore tidak gagal karena relasi akun.
- \`backup.json\` dapat dipakai untuk pemeriksaan atau impor manual bila diperlukan.
`;

function normalizeArchivePhotoPath(storagePath: string): string | null {
  const normalized = storagePath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!normalized) return null;

  const segments = normalized.split("/");
  if (
    segments.some(
      (segment) => !segment || segment === "." || segment === "..",
    )
  ) {
    return null;
  }

  return `${BACKUP_ARCHIVE_PREFIX}/photos/${segments.join("/")}`;
}

export interface BackupStreamOptions {
  supabase: SupabaseClient;
  tables: BackupTables;
  exportedAt?: string;
  signal?: AbortSignal;
}

export function createBackupZipStream({
  supabase,
  tables,
  exportedAt = new Date().toISOString(),
  signal,
}: BackupStreamOptions): ReadableStream<Uint8Array> {
  let controllerRef: ReadableStreamDefaultController<Uint8Array> | null = null;
  let resume: (() => void) | null = null;
  let cancelled = false;
  let zipRef: Zip | null = null;

  const waitForDemand = async () => {
    const controller = controllerRef;
    if (!controller) return;
    if (controller.desiredSize === null || controller.desiredSize > 0) return;
    await new Promise<void>((resolve) => {
      resume = resolve;
    });
  };

  const addTextFile = (zip: Zip, name: string, content: string) => {
    const file = new ZipPassThrough(name);
    zip.add(file);
    file.push(strToU8(content), true);
  };

  const releaseWaiter = () => {
    const resolve = resume;
    resume = null;
    resolve?.();
  };

  return new ReadableStream<Uint8Array>({
    start(controller) {
      controllerRef = controller;

      void (async () => {
        let finished = false;

        const fail = (error: unknown) => {
          if (finished || cancelled) return;
          finished = true;
          try {
            controller.error(error);
          } catch {
            // Stream already closed or cancelled.
          }
        };

        try {
          const zip = new Zip((error, chunk, final) => {
            if (error) {
              fail(error);
              return;
            }
            if (chunk && !cancelled) {
              try {
                controller.enqueue(chunk);
              } catch {
                cancelled = true;
              }
            }
            if (final && !finished && !cancelled) {
              finished = true;
              try {
                controller.close();
              } catch {
                // Stream already closed.
              }
            }
          });
          zipRef = zip;

          const missingPhotos: MissingPhoto[] = [];
          let photoFiles = 0;

          for (const photo of tables.photos) {
            if (cancelled) return;
            if (signal?.aborted) {
              fail(new Error("Ekspor dibatalkan."));
              return;
            }

            await waitForDemand();
            if (cancelled) return;
            if (signal?.aborted) {
              fail(new Error("Ekspor dibatalkan."));
              return;
            }

            const archivePath = normalizeArchivePhotoPath(photo.storage_path);
            if (!archivePath) {
              missingPhotos.push({
                photo_id: photo.id,
                storage_path: photo.storage_path,
                reason: "Path penyimpanan tidak valid.",
              });
              continue;
            }

            const { data: blob, error } = await supabase.storage
              .from(PHOTO_BUCKET)
              .download(photo.storage_path);

            if (error || !blob) {
              console.error(
                "Gagal mengunduh foto untuk ekspor:",
                photo.storage_path,
                error?.message,
              );
              missingPhotos.push({
                photo_id: photo.id,
                storage_path: photo.storage_path,
                reason: error?.message ?? "Berkas tidak ditemukan.",
              });
              continue;
            }

            const bytes = new Uint8Array(await blob.arrayBuffer());
            const file = new ZipPassThrough(archivePath);
            zip.add(file);
            file.push(bytes, true);
            photoFiles += 1;
          }

          const manifest: BackupManifest = {
            format: BACKUP_FORMAT,
            version: BACKUP_VERSION,
            exported_at: exportedAt,
            counts: {
              marks: tables.marks.length,
              photos: tables.photos.length,
              photo_files: photoFiles,
            },
            missing_photos: missingPhotos,
            tables,
          };

          if (cancelled) return;
          await waitForDemand();
          if (cancelled) return;

          addTextFile(
            zip,
            `${BACKUP_ARCHIVE_PREFIX}/backup.json`,
            `${JSON.stringify(manifest, null, 2)}\n`,
          );
          addTextFile(
            zip,
            `${BACKUP_ARCHIVE_PREFIX}/restore.sql`,
            buildRestoreSql(tables),
          );
          addTextFile(
            zip,
            `${BACKUP_ARCHIVE_PREFIX}/PANDUAN-PEMULIHAN.md`,
            RESTORE_GUIDE,
          );

          zip.end();
        } catch (error) {
          try {
            zipRef?.terminate();
          } catch {
            // Zip is already finished.
          }
          fail(error);
        }
      })();
    },
    pull() {
      releaseWaiter();
    },
    cancel() {
      cancelled = true;
      releaseWaiter();
      try {
        zipRef?.terminate();
      } catch {
        // Zip is already finished.
      }
    },
  });
}
