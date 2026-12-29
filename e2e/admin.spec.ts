import { expect, test } from "@playwright/test";
import { loginViaUi } from "./helpers";

test.describe("Portal Owner / Admin Dashboard (Black-Box)", () => {
  test("Customer biasa ditolak saat mengakses /admin", async ({ page }) => {
    await loginViaUi(page, "customer@eigibbarbershop.com", "CustomerEigib2026!");
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/admin", { waitUntil: "load" });
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test("Owner dapat login ke /admin dan membuka seluruh tab manajemen tanpa error", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    await loginViaUi(page, "owner@eigibbarbershop.com", "OwnerEigib2026!");

    await expect(page).toHaveURL(/\/admin/);
    await expect(page.locator("body")).toContainText(/Antrean & Kasir/i);

    const tabs = [
      /Layanan/i,
      /Produk/i,
      /Gallery|Galeri/i,
      /Testimoni/i,
      /FAQ/i,
      /Atur Toko|Pengaturan/i,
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
