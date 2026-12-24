import { expect, test } from "@playwright/test";
import { env } from "./helpers";

test.describe("v1 deployment policy", () => {
  test("search engines are blocked via meta robots, robots.txt, and X-Robots-Tag", async ({
    page,
    request,
  }) => {
    await page.goto("/masuk");
    const metaRobots = page.locator('meta[name="robots"]');
    await expect(metaRobots).toHaveCount(1);
    const content = (await metaRobots.getAttribute("content")) ?? "";
    expect(content).toContain("noindex");
    expect(content).toContain("nofollow");

    const robots = await request.get("/robots.txt");
    expect(robots.ok()).toBe(true);
    expect(await robots.text()).toMatch(/Disallow:\s*\//);

    for (const path of ["/masuk", "/robots.txt", "/api/lokasi"]) {
      const response = await request.get(path);
      const header = response.headers()["x-robots-tag"] ?? "";
      expect(header, `${path} must send X-Robots-Tag`).toContain("noindex");
      expect(header).toContain("nofollow");
    }
  });

  test("server secret key is never sent to the browser", async ({ page }) => {
    test.skip(!env.serviceKey, "Set SUPABASE_SECRET_KEY to verify non-exposure.");

    await page.goto("/masuk");
    const html = await page.content();
    expect(html).not.toContain(env.serviceKey);
    expect(html).not.toContain("service_role");

    const scriptPaths = await page
      .locator('script[src^="/_next/"]')
      .evaluateAll((scripts) =>
        scripts.map((script) => script.getAttribute("src") ?? ""),
      );
    expect(scriptPaths.length).toBeGreaterThan(0);

    for (const src of scriptPaths) {
      const response = await page.request.get(src);
      expect(response.ok()).toBe(true);
      const body = await response.text();
      expect(body, `${src} must not contain the server secret`).not.toContain(
        env.serviceKey,
      );
      expect(body, `${src} must not contain a service_role key`).not.toContain(
        "service_role",
      );
    }
  });
});
