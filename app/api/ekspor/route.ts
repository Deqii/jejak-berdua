import { NextResponse } from "next/server";
import {
  createBackupZipStream,
  fetchBackupTables,
} from "@/lib/export/backup";
import { createClient } from "@/lib/supabase/server";

function timestampForFilename(date: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return [
    date.getUTCFullYear(),
    pad(date.getUTCMonth() + 1),
    pad(date.getUTCDate()),
    "-",
    pad(date.getUTCHours()),
    pad(date.getUTCMinutes()),
    pad(date.getUTCSeconds()),
  ].join("");
}

const NO_STORE_HEADERS = { "Cache-Control": "no-store" } as const;

export async function GET(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    return NextResponse.json(
      { error: "Sesi sudah berakhir. Silakan masuk lagi." },
      { status: 401, headers: NO_STORE_HEADERS },
    );
  }

  const { data: allowed, error: allowlistError } =
    await supabase.rpc("is_allowlisted");

  if (allowlistError) {
    console.error(
      "Gagal memeriksa izin ekspor:",
      allowlistError.message,
    );
    return NextResponse.json(
      { error: "Ekspor belum bisa diproses. Coba lagi." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }

  if (allowed !== true) {
    return NextResponse.json(
      { error: "Akun ini tidak memiliki akses ke data kenangan." },
      { status: 403, headers: NO_STORE_HEADERS },
    );
  }

  let tables;
  try {
    tables = await fetchBackupTables(supabase);
  } catch (error) {
    console.error(
      "Gagal menyiapkan ekspor:",
      error instanceof Error ? error.message : error,
    );
    return NextResponse.json(
      { error: "Data kenangan belum bisa diekspor. Coba lagi." },
      { status: 500, headers: NO_STORE_HEADERS },
    );
  }

  const exportedAt = new Date();
  const stream = createBackupZipStream({
    supabase,
    tables,
    exportedAt: exportedAt.toISOString(),
    signal: request.signal,
  });
  const filename = `jejak-berdua-backup-${timestampForFilename(exportedAt)}.zip`;

  return new Response(stream, {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
