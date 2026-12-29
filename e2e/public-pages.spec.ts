import { expect, test } from "@playwright/test";

test.describe("Halaman Publik & Responsivitas (Black-Box)", () => {
  test("Landing page (/) memuat konten utama tanpa error dan tanpa horizontal overflow", async ({
    page,
  }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    const res = await page.goto("/", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);

    await expect(page.locator("body")).toContainText(/EIGIB/i);
    await expect(page.locator("body")).toContainText(/Cukur Rambut/i);

    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth > document.documentElement.clientWidth;
    });
    expect(overflow).toBe(false);
    expect(pageErrors).toHaveLength(0);
  });

  test("Halaman Katalog Produk (/products) tampil lengkap tanpa error", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    const res = await page.goto("/products", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);

    await expect(page.locator("body")).toContainText(/Hair/i);
    expect(pageErrors).toHaveLength(0);
  });

  test("Halaman Galeri (/gallery) tampil lengkap tanpa error", async ({ page }) => {
    const pageErrors: Error[] = [];
    page.on("pageerror", (err) => pageErrors.push(err));

    const res = await page.goto("/gallery", { waitUntil: "domcontentloaded" });
    expect(res?.status()).toBe(200);

    await expect(page.locator("body")).toContainText(/Archive|Gallery|Galeri/i);
    expect(pageErrors).toHaveLength(0);
  });

  test("Halaman Lupa Password (/forgot-password) dan 404 (/tidak-ditemukan) tampil dengan benar", async ({
    page,
  }) => {
    const forgotRes = await page.goto("/forgot-password", { waitUntil: "domcontentloaded" });
    expect(forgotRes?.status()).toBe(200);
    await expect(page.locator("input")).toBeVisible();

    const notFoundRes = await page.goto("/halaman-yang-tidak-ada-xyz", {
      waitUntil: "domcontentloaded",
    });
    expect(notFoundRes?.status()).toBe(404);
  });
});
