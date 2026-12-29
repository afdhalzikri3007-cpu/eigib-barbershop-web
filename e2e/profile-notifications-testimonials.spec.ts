import { expect, test } from "@playwright/test";
import { loginViaUi, openAdminTab } from "./helpers";

test.describe("Profil, Notifikasi, Testimoni, Lupa Password & OAuth Guard", () => {
  test("Customer dapat mengubah profil di /profile lalu memulihkannya dan membuka panel notifikasi", async ({
    page,
  }) => {
    await loginViaUi(page, "customer@eigibbarbershop.com", "CustomerEigib2026!");
    await expect(page).toHaveURL(/\/$/);

    // 1. Cek panel Notifikasi (jika terlihat di desktop/mobile header)
    const notifBtn = page.locator('button[aria-label^="Notifikasi"]').first();
    if (await notifBtn.isVisible()) {
      await notifBtn.click();
      await expect(page.locator("body")).toContainText(/LIVE NOTIFICATIONS|Belum Dibaca|Notifikasi/i);
      const readAllBtn = page.getByRole("button", { name: /Baca Semua/i }).first();
      if (await readAllBtn.isVisible()) {
        await readAllBtn.click();
      }
      await page.keyboard.press("Escape");
    }

    // 2. Edit profil -> simpan -> pulihkan ke "Pelanggan Demo"
    await page.goto("/profile", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    const nameInput = page.locator("#profile-name");
    await expect(nameInput).toBeVisible();
    await nameInput.fill("Pelanggan Demo E2E");
    await page.getByRole("button", { name: /Simpan Perubahan/i }).click();
    await expect(page.locator("body")).toContainText(/berhasil|diperbarui/i);

    // Pulihkan nama semula
    await nameInput.fill("Pelanggan Demo");
    await page.getByRole("button", { name: /Simpan Perubahan/i }).click();
    await expect(page.locator("body")).toContainText(/Pelanggan Demo/i);
  });

  test("Customer mengirim Testimoni di beranda -> Owner memoderasi (Approve & Hapus) di /admin", async ({
    page,
    browser,
  }) => {
    test.setTimeout(90_000);
    const suffix = Date.now().toString().slice(-5);
    const headlineText = `Fade Presisi E2E ${suffix}`;

    // 1. Login sebagai Customer dan buka form testimoni via hash #tulis-testimoni
    await loginViaUi(page, "customer@eigibbarbershop.com", "CustomerEigib2026!");
    await expect(page).toHaveURL(/\/$/);

    await page.goto("/#tulis-testimoni", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    // Buka form testimoni hanya jika modal belum otomatis terbuka dari hash #tulis-testimoni
    const headlineInput = page.locator('input[placeholder*="Rapi"], input[placeholder*="Judul"], input[id*="headline"]').first();
    if (!(await headlineInput.isVisible().catch(() => false))) {
      const openFormBtn = page.getByRole("button", { name: /Tulis Testimoni/i }).first();
      if (await openFormBtn.isVisible().catch(() => false)) {
        await openFormBtn.click();
      }
    }

    // Isi judul & ulasan testimoni
    const quoteTextarea = page.locator("textarea").first();
    await headlineInput.waitFor({ state: "visible", timeout: 10_000 });
    await headlineInput.fill(headlineText);
    await quoteTextarea.fill("Potongan sangat rapi, bersih, dan tepat waktu sesuai jadwal booking.");

    await page.getByRole("button", { name: /Kirim Testimoni/i }).last().click();
    await expect(page.locator("body")).toContainText(/Menunggu persetujuan|terkirim|dikirim/i);

    // 2. Owner moderasi: Approve lalu Hapus di /admin tab TESTIMONI
    const ownerContext = await browser.newContext();
    const ownerPage = await ownerContext.newPage();
    try {
      await loginViaUi(ownerPage, "owner@eigibbarbershop.com", "OwnerEigib2026!");
      await expect(ownerPage).toHaveURL(/\/admin/);
      await ownerPage.waitForLoadState("networkidle");

      await openAdminTab(ownerPage, /^TESTIMONI/i);
      await expect(ownerPage.locator("body")).toContainText(headlineText);

      const tCard = ownerPage
        .locator("div")
        .filter({ hasText: headlineText })
        .filter({ has: ownerPage.getByRole("button", { name: /Setujui|Tayangkan/i }) })
        .last();
      await tCard.getByRole("button", { name: /Setujui|Tayangkan/i }).click();
      await expect(ownerPage.locator("body")).toContainText(/disetujui|tampil/i);

      // Hapus testimoni uji via popup konfirmasi agar database bersih
      const deleteCard = ownerPage
        .locator("div")
        .filter({ hasText: headlineText })
        .filter({ has: ownerPage.getByRole("button", { name: /^Hapus$/i }) })
        .last();
      await deleteCard.getByRole("button", { name: /^Hapus$/i }).click();
      await ownerPage
        .getByRole("button", { name: /Ya, Hapus Testimoni/i })
        .last()
        .click();
      await expect(ownerPage.locator("body")).not.toContainText(headlineText);
    } finally {
      await ownerContext.close();
    }
  });

  test("Lupa Password (/forgot-password) memproses permintaan kode reset & tombol Google OAuth tersedia di /login", async ({
    page,
  }) => {
    // 1. Cek tombol Google OAuth di /login
    await page.goto("/login", { waitUntil: "load" });
    const googleLink = page.getByRole("link", { name: /Masuk dengan Google/i });
    await expect(googleLink).toBeVisible();
    await expect(googleLink).toHaveAttribute("href", "/api/auth/google");

    // 2. Cek alur /forgot-password step 1 -> step 2 (verifikasi kode)
    await page.goto("/forgot-password", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");
    await page.locator('input[type="email"]').fill("customer@eigibbarbershop.com");
    await page.locator('button[type="submit"]').click();

    await expect(page.locator("body")).toContainText(/kode|verifikasi|terkirim/i);
  });
});
