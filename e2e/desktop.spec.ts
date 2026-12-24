import fs from "node:fs";
import { expect, test, type Page } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
import { strFromU8, unzipSync } from "fflate";
import {
  MISSING_SUPABASE_MESSAGE,
  cleanupTaggedMarks,
  clickEmptyMapPoint,
  countMarkers,
  hasLiveSupabase,
  loginAsAllowedAccount,
  sampleImageFiles,
  uniqueTestName,
  waitForMapReady,
} from "./helpers";

test.describe.configure({ mode: "serial" });

let partner: SupabaseClient | null = null;

test.afterEach(async () => {
  if (!partner) return;
  await cleanupTaggedMarks(partner);
  partner = null;
});

async function openLoggedInMap(page: Page, context: Parameters<typeof loginAsAllowedAccount>[0], baseURL: string) {
  test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
  const session = await loginAsAllowedAccount(context, baseURL);
  partner = session.client;
  await page.goto("/");
  await waitForMapReady(page);
}

type CreatedMark = {
  id: string;
  nama_lokasi: string;
  cerita: string;
  photos: { id: string; storage_path: string; urutan: number }[];
};

async function findMarkByName(
  client: SupabaseClient,
  name: string,
): Promise<CreatedMark | null> {
  const { data, error } = await client
    .from("marks")
    .select("id, nama_lokasi, cerita, photos(id, storage_path, urutan)")
    .eq("nama_lokasi", name)
    .maybeSingle();
  if (error) throw new Error(`find mark failed: ${error.message}`);
  return data as unknown as CreatedMark | null;
}

async function waitForToast(page: Page) {
  await expect(page.getByText("Kenangan tersimpan")).toBeVisible({
    timeout: 40_000,
  });
}

test("desktop CRUD flow: upload, view, edit, keyboard focus, and delete", async ({
  page,
  context,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);

  await expect(page.locator(".leaflet-control-attribution")).toContainText(
    "OpenStreetMap",
  );
  await expect(
    page.getByRole("region", { name: "Ringkasan perjalanan" }),
  ).toBeVisible();

  const baseline = await countMarkers(page);
  if (baseline > 0) {
    const pin = page.locator(".leaflet-marker-icon[title]").first();
    await pin.focus();
    await page.keyboard.press("Enter");
    await expect(
      page.locator('[role="dialog"][aria-label^="Detail kenangan"]'),
    ).toBeVisible({ timeout: 20_000 });
    await page.keyboard.press("Escape");
    await expect(
      page.locator('[role="dialog"][aria-label^="Detail kenangan"]'),
    ).toBeHidden();
  }

  const name = uniqueTestName("Pantai");
  const editedName = `${name} Edit`;
  const date = "2026-11-17";
  const story = "Cerita awal untuk pengujian end-to-end.";
  const editedStory = "Cerita sudah diperbarui dan tetap tersimpan.";

  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const form = page.locator('aside[aria-label="Form tambah kenangan"]');
  await expect(form).toBeVisible();

  await clickEmptyMapPoint(page);
  await expect(form.getByText(/· dari peta/)).toBeVisible();

  await form.getByRole("button", { name: "Simpan Kenangan" }).click();
  await expect(form.locator("#desktop-nama-error")).toHaveText(
    "Nama lokasi wajib diisi.",
  );

  await page.locator("#desktop-nama").fill(name);
  await page.locator("#desktop-tanggal").fill(date);
  await page.locator("#desktop-cerita").fill(story);
  await form
    .locator('input[type="file"]')
    .setInputFiles(sampleImageFiles(2));
  await expect(form.getByText("2 foto dipilih", { exact: true })).toBeVisible();

  await page
    .getByRole("button", { name: "Simpan Kenangan", exact: true })
    .click();
  await waitForToast(page);
  await page.getByRole("link", { name: "Lihat", exact: true }).click();

  const detail = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(detail).toBeVisible({ timeout: 20_000 });
  await expect(detail).toContainText(name);
  await expect(detail).toContainText(story);
  await expect(detail).toContainText("2 foto");
  await expect(detail).toContainText("Ditambahkan oleh kamu");
  await expect(detail.locator("img").first()).toHaveAttribute(
    "src",
    /\/storage\/v1\/object\/sign\/photos\//,
  );
  await expect(page.locator(".jb-map-pin--selected")).toHaveCount(1);
  expect(await page.locator(".jb-map-pin__sparkle").count()).toBeGreaterThan(0);

  await expect
    .poll(async () => (await findMarkByName(partner!, name))?.photos.length ?? -1)
    .toBe(2);
  const createdMark = await findMarkByName(partner!, name);

  await detail.getByRole("button", { name: "Edit kenangan" }).click();
  const editForm = page.locator('aside[aria-label="Form ubah kenangan"]');
  await expect(editForm).toBeVisible();
  await expect(page.locator("#desktop-nama")).toHaveValue(name);
  await expect(page.locator("#desktop-tanggal")).toHaveValue(date);
  await expect(page.locator("#desktop-cerita")).toHaveValue(story);

  await page.locator("#desktop-nama").fill(editedName);
  await page.locator("#desktop-cerita").fill(editedStory);
  await editForm.getByRole("button", { name: "Simpan Kenangan" }).click();
  await waitForToast(page);
  await page.getByRole("link", { name: "Lihat", exact: true }).click();

  const editedDetail = page.locator(
    '[role="dialog"][aria-label^="Detail kenangan"]',
  );
  await expect(editedDetail).toContainText(editedName);
  await expect(editedDetail).toContainText(editedStory);
  await page.keyboard.press("Escape");
  await expect(editedDetail).toBeHidden();

  await expect(
    page.locator(`.leaflet-marker-icon[title^="${editedName}"]`),
  ).toBeVisible({ timeout: 15_000 });

  const markedPin = page.locator(`.leaflet-marker-icon[title^="${editedName}"]`);
  await markedPin.click({ force: true });
  const deleteTarget = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(deleteTarget).toBeVisible({ timeout: 20_000 });
  await deleteTarget.getByRole("button", { name: "Hapus kenangan" }).click();

  const confirm = page.locator('[role="alertdialog"]');
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText(editedName);
  await expect(confirm).toContainText("2 fotonya");
  await expect(confirm).toContainText("tidak bisa dibatalkan");

  await confirm.getByRole("button", { name: "Batal" }).click();
  await expect(confirm).toBeHidden();
  await expect(deleteTarget).toBeVisible();
  expect(await findMarkByName(partner!, editedName)).not.toBeNull();

  await deleteTarget.getByRole("button", { name: "Hapus kenangan" }).click();
  await confirm.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(confirm).toBeHidden();

  await expect
    .poll(() => countMarkers(page), { timeout: 20_000 })
    .toBe(baseline);
  await expect
    .poll(async () => (await findMarkByName(partner!, editedName)) === null, {
      timeout: 20_000,
    })
    .toBe(true);

  const leftBehind = await findMarkByName(partner!, editedName);
  expect(leftBehind).toBeNull();
  const { data: leftoverPhotos } = await partner!
    .from("photos")
    .select("id")
    .eq("mark_id", createdMark!.id);
  expect(leftoverPhotos ?? []).toHaveLength(0);
});

test("failed photo upload can be retried without re-uploading completed photos", async ({
  page,
  context,
}, testInfo) => {
  test.skip(
    testInfo.project.name !== "desktop-chromium",
    "Network failure path is covered once on desktop Chromium.",
  );
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);

  let storageRequests = 0;
  let failedFirst = false;
  await page.route(/\/storage\/v1\/object\/photos\//, async (route) => {
    storageRequests += 1;
    if (!failedFirst) {
      failedFirst = true;
      await route.abort("failed");
      return;
    }
    await route.continue();
  });

  const name = uniqueTestName("Gagal unggah");
  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const form = page.locator('aside[aria-label="Form tambah kenangan"]');
  await clickEmptyMapPoint(page);
  await page.locator("#desktop-nama").fill(name);
  await page.locator("#desktop-tanggal").fill("2026-11-18");
  await page.locator("#desktop-cerita").fill("Menguji coba lagi unggah foto.");
  await form.locator('input[type="file"]').setInputFiles(sampleImageFiles(2));
  await form.getByRole("button", { name: "Simpan Kenangan" }).click();

  await expect(form.getByRole("button", { name: "Coba lagi" })).toBeVisible({
    timeout: 30_000,
  });
  await expect(form.getByText("1 dari 2 terunggah")).toBeVisible();
  await expect(form.getByText(/Foto 1 gagal diunggah/)).toBeVisible();
  expect(storageRequests).toBe(2);

  await expect
    .poll(async () => (await findMarkByName(partner!, name))?.photos.length ?? -1)
    .toBe(1);

  await form.getByRole("button", { name: "Coba lagi" }).click();
  await waitForToast(page);
  expect(storageRequests).toBe(3);

  await page.getByRole("link", { name: "Lihat", exact: true }).click();
  const detail = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(detail).toContainText("2 foto");
  await expect
    .poll(async () => (await findMarkByName(partner!, name))?.photos.length ?? -1)
    .toBe(2);
});

test("photo picker caps a memory at 20 photos", async ({
  page,
  context,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);
  const baseline = await countMarkers(page);

  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const form = page.locator('aside[aria-label="Form tambah kenangan"]');
  await form
    .locator('input[type="file"]')
    .setInputFiles(sampleImageFiles(21));

  await expect(form.getByRole("alert")).toContainText(
    "Maksimal 20 foto per kenangan.",
  );
  await expect(form.getByText("20 foto dipilih", { exact: true })).toBeVisible();
  await form.getByRole("button", { name: "Batal" }).click();
  await expect(form).toBeHidden();
  expect(await countMarkers(page)).toBe(baseline);
});

test("place search submits only on Enter and supports empty and selected results", async ({
  page,
  context,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);

  let mode: "empty" | "results" = "empty";
  let requests = 0;
  await page.route("**/api/lokasi**", async (route) => {
    requests += 1;
    const results =
      mode === "empty"
        ? []
        : [
            {
              id: "node/123",
              name: "Monas",
              displayName: "Monumen Nasional, Gambir, Jakarta Pusat",
              lat: -6.175392,
              lng: 106.827153,
            },
          ];
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({ results }),
    });
  });

  const search = page.locator("#cari-tempat");
  await search.fill("zzzz-tidak-ada");
  await page.waitForTimeout(350);
  expect(requests).toBe(0);

  await search.press("Enter");
  await expect(page.getByText("Tempat tidak ditemukan")).toBeVisible();
  expect(requests).toBe(1);

  await page.getByRole("button", { name: "Taruh pin di peta" }).click();
  await expect(page.getByText("Ketuk peta untuk menaruh pin.")).toBeVisible();

  await expect(
    page.getByRole("button", { name: "Cari", exact: true }),
  ).toBeEnabled();
  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const form = page.locator('aside[aria-label="Form tambah kenangan"]');
  mode = "results";
  await search.fill("Monas");
  await page.waitForTimeout(350);
  expect(requests).toBe(1);

  await search.press("Enter");
  const result = page.getByRole("button", {
    name: /Monumen Nasional, Gambir/,
  });
  await expect(result).toBeVisible();
  expect(requests).toBe(2);
  await result.click();

  await expect(page.locator("#desktop-nama")).toHaveValue("Monas");
  await expect(form.getByText(/-6\.1754, 106\.8272 · dari pencarian/)).toBeVisible();
  await expect(page.locator(".jb-map-pin--draft")).toBeVisible();

  await form.getByRole("button", { name: "Batal" }).click();
  await expect(form).toBeHidden();
  await expect(page.locator(".jb-map-pin--draft")).toHaveCount(0);
});

test("list view toggle preserves map viewport and See on map jumps to the pin", async ({
  page,
  context,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);

  const name = uniqueTestName("Daftar");
  const story = "Cerita untuk tampilan daftar kenangan.";
  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  await clickEmptyMapPoint(page);
  await page.locator("#desktop-nama").fill(name);
  await page.locator("#desktop-tanggal").fill("2026-11-17");
  await page.locator("#desktop-cerita").fill(story);
  await page
    .getByRole("button", { name: "Simpan Kenangan", exact: true })
    .click();
  await waitForToast(page);
  await expect(
    page.locator(`.leaflet-marker-icon[title^="${name}"]`),
  ).toBeVisible({ timeout: 15_000 });

  const mapSnapshot = () =>
    page.evaluate(() => {
      const tile = document.querySelector<HTMLImageElement>(
        ".leaflet-tile-loaded",
      );
      const pane = document.querySelector<HTMLElement>(".leaflet-map-pane");
      return {
        tile: tile?.getAttribute("src") ?? null,
        transform: pane?.style.transform ?? null,
      };
    });

  const before = await mapSnapshot();
  expect(before.tile).not.toBeNull();

  const listButton = page.getByRole("button", {
    name: "Daftar",
    exact: true,
  });
  const mapButton = page.getByRole("button", { name: "Peta", exact: true });

  await listButton.click();
  await expect(listButton).toHaveAttribute("aria-pressed", "true");
  await expect(mapButton).toHaveAttribute("aria-pressed", "false");
  await expect(
    page.getByRole("heading", { name: "Jejak kita", level: 1 }),
  ).toBeVisible();

  const card = page.locator("[data-list-card]").filter({ hasText: name });
  await expect(card).toBeVisible();
  await expect(card).toContainText(story);
  await expect(
    card.getByRole("link", { name: "Lihat di peta" }),
  ).toBeVisible();
  await expect(
    page.getByText("masih ada tempat yang belum kita tandai", { exact: true }),
  ).toBeVisible();

  await mapButton.click();
  await expect(mapButton).toHaveAttribute("aria-pressed", "true");
  await page.waitForTimeout(600);
  const after = await mapSnapshot();
  expect(after.tile).toBe(before.tile);
  expect(after.transform).toBe(before.transform);

  await listButton.click();
  await expect(listButton).toHaveAttribute("aria-pressed", "true");
  await page
    .locator("[data-list-card]")
    .filter({ hasText: name })
    .getByRole("link", { name: "Lihat di peta" })
    .click();

  const detail = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(detail).toBeVisible({ timeout: 20_000 });
  await expect(detail).toContainText(name);
  await expect(page.locator(".jb-map-pin--selected")).toHaveCount(1);
  await page.keyboard.press("Escape");
});

test("export downloads a zip backup with JSON metadata, restore SQL, and photos", async ({
  page,
  context,
}, testInfo) => {
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  await openLoggedInMap(page, context, baseURL);

  const name = uniqueTestName("Ekspor");
  const story = "Cerita untuk menguji ekspor cadangan.";
  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const form = page.locator('aside[aria-label="Form tambah kenangan"]');
  await clickEmptyMapPoint(page);
  await page.locator("#desktop-nama").fill(name);
  await page.locator("#desktop-tanggal").fill("2026-11-19");
  await page.locator("#desktop-cerita").fill(story);
  await form.locator('input[type="file"]').setInputFiles(sampleImageFiles(1));
  await form.getByRole("button", { name: "Simpan Kenangan" }).click();
  await waitForToast(page);

  const downloadPromise = page.waitForEvent("download");
  await page.getByRole("link", { name: "Unduh cadangan data" }).click();
  const download = await downloadPromise;
  expect(download.suggestedFilename()).toMatch(
    /^jejak-berdua-backup-\d{8}-\d{6}\.zip$/,
  );

  const downloadPath = await download.path();
  expect(downloadPath).toBeTruthy();
  const files = unzipSync(new Uint8Array(fs.readFileSync(downloadPath!)));
  const names = Object.keys(files);

  const manifestName = names.find((entry) => entry.endsWith("/backup.json"));
  expect(manifestName).toBe("jejak-berdua/backup.json");
  const manifest = JSON.parse(strFromU8(files[manifestName!])) as {
    format: string;
    version: number;
    counts: { marks: number; photos: number; photo_files: number };
    missing_photos: unknown[];
    tables: {
      marks: { id: string; nama_lokasi: string; cerita: string }[];
      photos: { id: string; mark_id: string; storage_path: string }[];
    };
  };
  expect(manifest.format).toBe("jejak-berdua-backup");
  expect(manifest.version).toBe(1);
  expect(manifest.missing_photos).toEqual([]);

  const exportedMark = manifest.tables.marks.find(
    (mark) => mark.nama_lokasi === name,
  );
  expect(exportedMark).toBeTruthy();
  expect(exportedMark?.cerita).toBe(story);

  const exportedPhoto = manifest.tables.photos.find(
    (photo) => photo.mark_id === exportedMark?.id,
  );
  expect(exportedPhoto).toBeTruthy();
  expect(manifest.counts.photo_files).toBeGreaterThanOrEqual(1);

  const photoEntry = `jejak-berdua/photos/${exportedPhoto?.storage_path}`;
  expect(files[photoEntry]).toBeTruthy();
  expect(files[photoEntry].length).toBeGreaterThan(0);

  const sqlName = names.find((entry) => entry.endsWith("/restore.sql"));
  expect(sqlName).toBe("jejak-berdua/restore.sql");
  expect(strFromU8(files[sqlName!])).toContain(name);

  const guideName = names.find((entry) =>
    entry.endsWith("/PANDUAN-PEMULIHAN.md"),
  );
  expect(guideName).toBe("jejak-berdua/PANDUAN-PEMULIHAN.md");
});
