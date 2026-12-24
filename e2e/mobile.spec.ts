import { expect, test } from "@playwright/test";
import type { SupabaseClient } from "@supabase/supabase-js";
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

test("mobile two-step memory flow preserves state and uploads multiple photos", async ({
  page,
  context,
}, testInfo) => {
  test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  const session = await loginAsAllowedAccount(context, baseURL);
  partner = session.client;

  await context.route(/\/storage\/v1\/object\/photos\//, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    await route.continue();
  });

  await page.goto("/");
  await waitForMapReady(page);
  const baseline = await countMarkers(page);

  const nav = page.locator('nav[aria-label="Navigasi utama"]');
  await expect(nav).toBeVisible();
  await expect(
    page.getByRole("region", { name: "Ringkasan perjalanan" }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const step1 = page.locator('section[aria-label="Langkah 1: pilih lokasi"]');
  await expect(step1).toBeVisible();

  await clickEmptyMapPoint(page);
  await expect(step1.getByText(/· dari peta/)).toBeVisible();
  const coordinates = await step1
    .getByText(/^-?\d+\.\d{4}, -?\d+\.\d{4}/)
    .textContent();

  await step1.getByRole("button", { name: "Lanjut ke cerita" }).click();
  const step2 = page.locator('section[aria-label="Langkah 2: isi cerita"]');
  await expect(step2).toBeVisible();

  await step2.getByRole("button", { name: "Kembali ke pilih lokasi" }).click();
  await expect(step1).toBeVisible();
  await expect(step1.getByText(coordinates ?? "", { exact: false })).toBeVisible();
  await step1.getByRole("button", { name: "Lanjut ke cerita" }).click();
  await expect(step2).toBeVisible();

  const name = uniqueTestName("Mobile");
  const story = "Cerita mobile tiga foto dengan koneksi lambat.";
  await page.locator("#mobile-nama").fill(name);
  await page.locator("#mobile-tanggal").fill("2026-11-19");
  await page.locator("#mobile-cerita").fill(story);
  await step2.locator('input[type="file"]').setInputFiles(sampleImageFiles(3));
  await expect(step2.getByText("3 foto dipilih", { exact: true })).toBeVisible();

  await step2.getByRole("button", { name: "Kembali ke pilih lokasi" }).click();
  await expect(step1.getByText(/· dari peta/)).toBeVisible();
  await step1.getByRole("button", { name: "Lanjut ke cerita" }).click();
  await expect(page.locator("#mobile-nama")).toHaveValue(name);
  await expect(page.locator("#mobile-cerita")).toHaveValue(story);
  await expect(step2.getByText("3 foto dipilih", { exact: true })).toBeVisible();

  const uploading = page.getByText(/Mengunggah \d+ dari 3/).waitFor({
    timeout: 20_000,
  });
  await step2
    .getByRole("button", { name: "Simpan Kenangan", exact: true })
    .click();
  await uploading;

  await expect(page.getByText("Kenangan tersimpan")).toBeVisible({
    timeout: 40_000,
  });
  await page.getByRole("link", { name: "Lihat", exact: true }).click();

  const detail = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(detail).toBeVisible({ timeout: 20_000 });
  await expect(detail).toContainText(name);
  await expect(detail).toContainText(story);
  await expect(detail).toContainText("3 foto");

  const box = await detail.boundingBox();
  const viewport = page.viewportSize();
  expect(viewport).not.toBeNull();
  expect(box?.width).toBeGreaterThan(viewport!.width - 40);
  expect(box?.width).toBeLessThanOrEqual(viewport!.width);
  expect(box?.y).toBeGreaterThan(0);

  await detail.getByRole("button", { name: "Hapus kenangan" }).click();
  const confirm = page.locator('[role="alertdialog"]');
  await expect(confirm).toBeVisible();
  await expect(confirm).toContainText(name);
  await expect(confirm).toContainText("3 fotonya");
  await confirm.getByRole("button", { name: "Ya, hapus" }).click();
  await expect(confirm).toBeHidden();

  await expect
    .poll(() => countMarkers(page), { timeout: 20_000 })
    .toBe(baseline);
  await expect
    .poll(
      async () => {
        const { data } = await partner!
          .from("marks")
          .select("id")
          .eq("nama_lokasi", name);
        return data?.length ?? -1;
      },
      { timeout: 20_000 },
    )
    .toBe(0);

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBeLessThanOrEqual(1);
});

test("mobile bottom nav opens the list view and See on map jumps to the pin", async ({
  page,
  context,
}, testInfo) => {
  test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
  const baseURL = testInfo.project.use.baseURL ?? "http://localhost:3100";
  const session = await loginAsAllowedAccount(context, baseURL);
  partner = session.client;

  await page.goto("/");
  await waitForMapReady(page);

  const name = uniqueTestName("Mobile Daftar");
  const story = "Cerita daftar versi ponsel.";
  await page
    .getByRole("button", { name: "Tambah kenangan", exact: true })
    .click();
  const step1 = page.locator('section[aria-label="Langkah 1: pilih lokasi"]');
  await clickEmptyMapPoint(page);
  await step1.getByRole("button", { name: "Lanjut ke cerita" }).click();
  const step2 = page.locator('section[aria-label="Langkah 2: isi cerita"]');
  await page.locator("#mobile-nama").fill(name);
  await page.locator("#mobile-tanggal").fill("2026-11-20");
  await page.locator("#mobile-cerita").fill(story);
  await step2
    .getByRole("button", { name: "Simpan Kenangan", exact: true })
    .click();
  await expect(page.getByText("Kenangan tersimpan")).toBeVisible({
    timeout: 40_000,
  });
  await expect(
    page.locator(`.leaflet-marker-icon[title^="${name}"]`),
  ).toBeVisible({ timeout: 15_000 });

  const nav = page.locator('nav[aria-label="Navigasi utama"]');
  const listButton = nav.getByRole("button", {
    name: "Daftar",
    exact: true,
  });
  await listButton.click();
  await expect(listButton).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: "Jejak kita", level: 1 }),
  ).toBeVisible();

  const card = page.locator("[data-list-card]").filter({ hasText: name });
  await expect(card).toBeVisible();
  await expect(card).toContainText(story);

  const listOverflow = await page
    .locator(".jb-memory-list")
    .evaluate((element) => element.scrollWidth - element.clientWidth);
  expect(listOverflow).toBeLessThanOrEqual(1);

  await card.getByRole("link", { name: "Lihat di peta" }).click();
  const detail = page.locator('[role="dialog"][aria-label^="Detail kenangan"]');
  await expect(detail).toBeVisible({ timeout: 20_000 });
  await expect(detail).toContainText(name);
  await expect(page.locator(".jb-map-pin--selected")).toHaveCount(1);
  await page.keyboard.press("Escape");
});
