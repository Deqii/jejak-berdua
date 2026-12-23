import type { SupabaseClient } from "@supabase/supabase-js";

export const MAX_PHOTOS_PER_MEMORY = 20;
export const PHOTO_BUCKET = "photos";
export const SIGNED_PHOTO_URL_EXPIRES_IN = 60 * 60;

export async function createSignedPhotoUrlMap(
  supabase: SupabaseClient,
  storagePaths: string[],
): Promise<Map<string, string>> {
  const urls = new Map<string, string>();
  const paths = Array.from(
    new Set(
      storagePaths.filter(
        (path): path is string => typeof path === "string" && path.length > 0,
      ),
    ),
  );

  if (paths.length === 0) return urls;

  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, SIGNED_PHOTO_URL_EXPIRES_IN);

  if (error) {
    console.error("Gagal membuat signed URL foto:", error.message);
    return urls;
  }

  for (const item of data ?? []) {
    if (item.path && item.signedUrl) {
      urls.set(item.path, item.signedUrl);
    }
  }

  return urls;
}
