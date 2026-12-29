import { expect, test } from "@playwright/test";

test.describe("Alur Booking & Tiket Reservasi Pelanggan (Black-Box)", () => {
  test("Customer login, membuat reservasi di /booking, melihat tiket di /reservations, lalu membatalkan reservasi", async ({
    page,
    playwright,
  }) => {
    // Cek status toko; jika sedang tutup sementara, buka sementara selama tes lalu pulihkan di akhir
    const ownerApi = await playwright.request.newContext({
      baseURL: "http://localhost:3000",
    });
    let originalIsOpen = true;
    let toggledShopOpen = false;

    try {
      const statusRes = await ownerApi.get("/api/shop-status");
      const statusJson = await statusRes.json();
      originalIsOpen = Boolean(statusJson?.data?.is_open);

      if (!originalIsOpen) {
        await ownerApi.post("/api/auth/login", {
          data: {
            identifier: "owner@eigibbarbershop.com",
            password: "OwnerEigib2026!",
          },
        });
        await ownerApi.patch("/api/admin/shop-setting", {
          data: { is_open: true },
        });
        toggledShopOpen = true;
      }

      // 1. Login sebagai customer demo
      await page.goto("/login?redirect=/booking", { waitUntil: "load" });
      await page.waitForLoadState("networkidle");

      const identifierInput = page.getByRole("textbox", { name: /Email atau Username/i });
      const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });
      await identifierInput.fill("customer@eigibbarbershop.com");
      await expect(identifierInput).toHaveValue("customer@eigibbarbershop.com");
      await passwordInput.fill("CustomerEigib2026!");
      await expect(passwordInput).toHaveValue("CustomerEigib2026!");
      await page.getByRole("button", { name: /Masuk Sekarang/i }).click();

      await expect(page).toHaveURL(/\/booking/);
      await page.waitForLoadState("networkidle");

      // 2. Pastikan form booking & daftar slot dimuat
      const submitBtn = page.getByRole("button", { name: /RESERVE YOUR SEAT/i });
      await expect(submitBtn).toBeVisible();
      await expect(submitBtn).toBeEnabled();

      // Tulis catatan gaya rambut (opsional)
      const noteTextarea = page.locator("textarea");
      if ((await noteTextarea.count()) > 0) {
        await noteTextarea.first().fill("E2E Test: Taper fade rapi samping");
      }

      // Pilih slot yang tersedia
      const availableSlot = page
        .locator("button:not([disabled])")
        .filter({ hasText: /^\d{2}:\d{2}$/ })
        .first();

      try {
        await availableSlot.waitFor({ state: "visible", timeout: 5000 });
      } catch {
        // Jika seluruh slot hari ini sudah lewat/penuh, pilih tanggal besok (H+1)
        await page.locator("button").filter({ hasText: /02\. Tanggal/i }).click();
        await page.locator("button").filter({ hasText: /H\+1/i }).first().click();
        await availableSlot.waitFor({ state: "visible", timeout: 5000 });
      }

      await availableSlot.click();

      // 3. Submit reservasi
      await submitBtn.click();

      // 4. Verifikasi Stage 2 (Kode Booking muncul)
      await expect(page.locator("body")).toContainText(/Kode Booking:\s*EIGIB-/i);
      const bodyText = await page.locator("body").innerText();
      const match = bodyText.match(/EIGIB-[A-Z0-9-]+/i);
      expect(match).not.toBeNull();
      const bookingCode = match![0];

      // 5. Buka /reservations dan verifikasi tiket muncul
      await page.getByRole("link", { name: /Upload Nanti di Tiket Saya/i }).click();
      await expect(page).toHaveURL(/\/reservations/);
      await expect(page.locator("body")).toContainText(bookingCode);

      // 6. Batalkan reservasi test agar slot bersih kembali
      const ticketCard = page
        .locator("div, article, section")
        .filter({ hasText: bookingCode })
        .first();
      const cancelBtn = ticketCard.getByRole("button", { name: /Batalkan/i }).first();
      await cancelBtn.click();

      const confirmCancelBtn = page.getByRole("button", {
        name: /Ya, Batalkan|Konfirmasi Batal|Batalkan Jadwal/i,
      });
      if ((await confirmCancelBtn.count()) > 0) {
        await confirmCancelBtn.last().click();
      }

      await expect(page.locator("body")).toContainText(/CANCELLED|Dibatalkan/i);
    } finally {
      if (toggledShopOpen) {
        await ownerApi.patch("/api/admin/shop-setting", {
          data: { is_open: originalIsOpen },
        });
      }
      await ownerApi.dispose();
    }
  });
});
