import { expect, test } from "@playwright/test";
import {
  hasLiveSupabase,
  loginAsAllowedAccount,
  MISSING_SUPABASE_MESSAGE,
} from "./helpers";

test.describe("authentication and private access", () => {
  test("protected pages require login and expired link shows an error", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/masuk(\?next=%2F)?$/);
    await expect(
      page.getByRole("heading", { name: "Selamat datang kembali" }),
    ).toBeVisible();
    await expect(page.getByText("Hanya untuk kita berdua. Pendaftaran ditutup.")).toBeVisible();

    await page.goto("/atur-ulang-sandi");
    await expect(page).toHaveURL(/\/masuk\?next=%2Fatur-ulang-sandi$/);

    const exportResponse = await page.request.get("/api/ekspor", {
      maxRedirects: 0,
    });
    expect(exportResponse.status()).toBeGreaterThanOrEqual(300);
    expect(exportResponse.status()).toBeLessThan(400);
    expect(exportResponse.headers()["location"]).toContain("/masuk");

    await page.goto("/masuk?galat=tautan");
    await expect(page.locator('p[role="alert"]')).toContainText(
      "Tautan pemulihan tidak valid atau sudah kedaluwarsa",
    );
  });

  test("login form validates fields, toggles password visibility, and opens recovery", async ({
    page,
  }) => {
    await page.goto("/masuk");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(page.locator("#email-error")).toHaveText("Email wajib diisi.");
    await expect(page.locator("#sandi-error")).toHaveText(
      "Kata sandi wajib diisi.",
    );

    await page.locator("#email").fill("bukan-email");
    await page.locator("#sandi").fill("rahasia");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    await expect(page.locator("#email-error")).toHaveText(
      "Format email belum benar.",
    );

    const password = page.locator("#sandi");
    await expect(password).toHaveAttribute("type", "password");
    const toggle = page.getByRole("button", { name: "Tampilkan kata sandi" });
    const box = await toggle.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
    await toggle.click();
    await expect(password).toHaveAttribute("type", "text");
    await expect(
      page.getByRole("button", { name: "Sembunyikan kata sandi" }),
    ).toHaveAttribute("aria-pressed", "true");

    await page.getByRole("link", { name: "Lupa kata sandi?" }).click();
    await expect(page).toHaveURL(/\/lupa-sandi$/);
    await page.getByRole("button", { name: "Kirim tautan pemulihan" }).click();
    await expect(page.locator("#email-error")).toHaveText("Email wajib diisi.");

    await page.locator("#email").fill("bukan-email");
    await page.getByRole("button", { name: "Kirim tautan pemulihan" }).click();
    await expect(page.locator("#email-error")).toHaveText(
      "Format email belum benar.",
    );

    await page.getByRole("link", { name: "Kembali ke masuk" }).click();
    await expect(page).toHaveURL(/\/masuk$/);
  });

  test("wrong password shows a friendly error and stays signed out", async ({
    page,
  }) => {
    test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
    await page.goto("/masuk");
    await page.locator("#email").fill("jb018-salah@example.com");
    await page.locator("#sandi").fill("kata-sandi-yang-salah");
    await page.getByRole("button", { name: "Masuk", exact: true }).click();

    await expect(page.locator("#sandi-error")).toContainText(
      "Email atau kata sandi salah",
      { timeout: 20_000 },
    );
    await expect(page).toHaveURL(/\/masuk$/);
  });

  test("keyboard users can open and dismiss a memory pin with focus restored", async ({
    page,
    context,
  }) => {
    test.skip(!hasLiveSupabase, MISSING_SUPABASE_MESSAGE);
    const baseURL = test.info().project.use.baseURL ?? "http://localhost:3100";
    await loginAsAllowedAccount(context, baseURL);
    await page.goto("/");

    const pin = page.locator(".leaflet-marker-icon[title]").first();
    await pin.waitFor({ state: "visible", timeout: 20_000 });
    await pin.focus();
    await page.keyboard.press("Enter");

    const dialog = page.locator(
      '[role="dialog"][aria-label^="Detail kenangan"]',
    );
    await expect(dialog).toBeVisible({ timeout: 20_000 });
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect
      .poll(() =>
        page.evaluate(() =>
          Boolean(document.activeElement?.closest(".leaflet-marker-icon")),
        ),
      )
      .toBe(true);
  });
});
