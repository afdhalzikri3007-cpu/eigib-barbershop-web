import { expect, test } from "@playwright/test";

test.describe("Portal Owner / Admin Dashboard (Black-Box)", () => {
  test("Customer biasa ditolak saat mengakses /admin", async ({ page }) => {
    await page.goto("/login", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    const identifierInput = page.getByRole("textbox", { name: /Email atau Username/i });
    const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });
    await identifierInput.fill("customer@eigibbarbershop.com");
    await expect(identifierInput).toHaveValue("customer@eigibbarbershop.com");
    await passwordInput.fill("CustomerEigib2026!");
    await expect(passwordInput).toHaveValue("CustomerEigib2026!");
    await page.getByRole("button", { name: /Masuk Sekarang/i }).click();
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/admin", { waitUntil: "load" });
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test("Owner dapat login ke /admin dan membuka seluruh tab manajemen tanpa error", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    await page.goto("/login", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    const identifierInput = page.getByRole("textbox", { name: /Email atau Username/i });
    const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });
    await identifierInput.fill("owner@eigibbarbershop.com");
    await expect(identifierInput).toHaveValue("owner@eigibbarbershop.com");
    await passwordInput.fill("OwnerEigib2026!");
    await expect(passwordInput).toHaveValue("OwnerEigib2026!");
    await page.getByRole("button", { name: /Masuk Sekarang/i }).click();

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("body")).toContainText(/Antrean & Kasir/i);

    const tabs = [
      /Layanan/i,
      /Produk/i,
      /Gallery|Galeri/i,
      /Testimoni/i,
      /FAQ/i,
      /Pengaturan/i,
      /Laporan/i,
      /Antrean/i,
    ];

    for (const tabRegex of tabs) {
      const tabBtn = page.getByRole("button", { name: tabRegex }).first();
      if (await tabBtn.isVisible()) {
        await tabBtn.click();
      }
    }

    // Cek modal Walk-In dapat dibuka dan ditutup
    const walkInBtn = page.getByRole("button", { name: /Walk-In/i }).first();
    await walkInBtn.click();
    await expect(page.locator("body")).toContainText(/Walk-In/i);
    await page.keyboard.press("Escape");

    expect(pageErrors).toHaveLength(0);
  });
});
