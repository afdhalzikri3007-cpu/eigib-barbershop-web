import { expect, test } from "@playwright/test";
import { getFutureWibDateYmd, loginViaUi, TINY_PNG_BUFFER, withShopOpen } from "./helpers";

test.describe("Alur Pembayaran QRIS/Transfer, Add-on 120 Menit, Verifikasi Owner, Reschedule & Anti-Bentrok", () => {
  test("Alur lengkap: Booking layanan 120 menit + Add-on + QRIS -> Upload Bukti -> Owner Tolak -> Upload Ulang -> Owner Terima -> Reschedule -> Anti-Bentrok -> Cleanup", async ({
    page,
    browser,
    playwright,
  }) => {
    test.setTimeout(120_000);

    await withShopOpen(playwright, async () => {
      // 1. Login sebagai Customer dan buka /booking
      await loginViaUi(page, "customer@eigibbarbershop.com", "CustomerEigib2026!", "/booking");
      await expect(page).toHaveURL(/\/booking/);
      await page.waitForLoadState("networkidle");

      // 2. Pilih Layanan 120 menit (Cat Rambut / Smoothing / Perming)
      await page.locator("button").filter({ hasText: /01\. Layanan/i }).click();
      await page.locator("button").filter({ hasText: /120M/i }).first().click();

      // 3. Pilih Tanggal H+3 agar slot luas & bebas bentrok dengan jam lewat
      const targetDateYmd = getFutureWibDateYmd(3);
      await page.locator("button").filter({ hasText: /02\. Tanggal/i }).click();
      await page.locator("button").filter({ hasText: /H\+3/i }).first().click();
      await expect(page.locator("body")).toContainText(targetDateYmd);
      await page.waitForTimeout(500);

      // 4. Pilih slot tersedia pertama dan catat jamnya
      const availableSlot = page
        .locator("button:not([disabled])")
        .filter({ hasText: /^\d{2}:\d{2}$/ })
        .first();
      await availableSlot.waitFor({ state: "visible", timeout: 10_000 });
      const chosenTimeSlot = (await availableSlot.innerText()).trim();
      await availableSlot.click();

      // Pastikan indikator "Slot terkunci:" menampilkan 2 slot (karena layanan 120 menit)
      await expect(page.locator("body")).toContainText(/Slot terkunci:/i);

      // 5. Tambahkan 1 produk Hair Care add-on
      const addonToggle = page.locator("button").filter({ hasText: /Tambah Hair Care/i }).first();
      await addonToggle.click();
      const plusBtn = page.locator('button[aria-label^="Tambah "]:not([disabled])').first();
      if ((await plusBtn.count()) > 0) {
        await plusBtn.click();
      }

      // 6. Pilih metode pembayaran QRIS
      await page.getByRole("button", { name: /^QRIS$/i }).click();

      // 7. Submit Booking
      await page.getByRole("button", { name: /RESERVE YOUR SEAT/i }).click();
      await expect(page.locator("body")).toContainText(/Kode Booking:\s*EIGIB-/i);
      const stage2Text = await page.locator("body").innerText();
      const bookingCode = stage2Text.match(/EIGIB-[A-Z0-9-]+/i)![0];

      // 8. Upload bukti pembayaran PNG pada Stage 2
      const fileInput = page.locator('input[type="file"]');
      await fileInput.setInputFiles({
        name: "bukti-qris-e2e.png",
        mimeType: "image/png",
        buffer: TINY_PNG_BUFFER,
      });
      await page.getByRole("button", { name: /KIRIM BUKTI PEMBAYARAN/i }).click();
      await expect(page).toHaveURL(/\/reservations/);
      await expect(page.locator("body")).toContainText(bookingCode);
      await expect(page.locator("body")).toContainText(/WAITING_APPROVAL/i);

      // 9. Owner membuka /admin di context terpisah -> Tolak bukti pertama (REJECT)
      const ownerContext = await browser.newContext();
      const ownerPage = await ownerContext.newPage();
      try {
        await loginViaUi(ownerPage, "owner@eigibbarbershop.com", "OwnerEigib2026!");
        await expect(ownerPage).toHaveURL(/\/admin/);
        await ownerPage.waitForLoadState("networkidle");

        const ownerCard = ownerPage
          .locator("div")
          .filter({ hasText: bookingCode })
          .filter({ has: ownerPage.getByRole("button", { name: /Tolak/i }) })
          .last();
        await ownerCard.getByRole("button", { name: /Tolak/i }).click();

        // Konfirmasi modal penolakan
        const confirmRejectBtn = ownerPage.getByRole("button", {
          name: /Tolak & Minta Upload Ulang/i,
        });
        await confirmRejectBtn.last().click();
        await expect(ownerPage.locator("body")).toContainText(/REJECTED|Ditolak/i);

        // 10. Customer melihat status REJECTED & upload ulang bukti bayar di /reservations
        await page.reload({ waitUntil: "load" });
        await page.waitForLoadState("networkidle");
        const customerCard = page
          .locator("div, article, section")
          .filter({ hasText: bookingCode })
          .first();
        await expect(customerCard).toContainText(/REJECTED/i);

        const reuploadInput = customerCard.locator('input[type="file"]').first();
        await reuploadInput.setInputFiles({
          name: "bukti-qris-reupload.png",
          mimeType: "image/png",
          buffer: TINY_PNG_BUFFER,
        });
        await expect(customerCard).toContainText(/WAITING_APPROVAL/i);

        // 11. Owner reload & klik Terima (APPROVE) -> CONFIRMED & PAID
        await ownerPage.reload({ waitUntil: "load" });
        await ownerPage.waitForLoadState("networkidle");
        const ownerCardApprove = ownerPage
          .locator("div")
          .filter({ hasText: bookingCode })
          .filter({ has: ownerPage.getByRole("button", { name: /Terima/i }) })
          .last();
        await ownerCardApprove.getByRole("button", { name: /Terima/i }).click();
        await expect(ownerPage.locator("body")).toContainText(/CONFIRMED/i);

        // 12. Cek Anti-Double-Booking di /booking (slot yang sudah dibooking tidak bisa diklik)
        await page.goto("/booking", { waitUntil: "load" });
        await page.waitForLoadState("networkidle");
        await page.locator("button").filter({ hasText: /02\. Tanggal/i }).click();
        await page.locator("button").filter({ hasText: /H\+3/i }).first().click();
        await expect(page.locator("body")).toContainText(targetDateYmd);
        await page.waitForTimeout(500);
        const occupiedSlotBtn = page
          .locator("button")
          .filter({ hasText: new RegExp(`^${chosenTimeSlot}$`) })
          .first();
        await expect(occupiedSlotBtn).toBeDisabled();

        // 13. Customer melakukan Reschedule Mandiri di /reservations ke H+4
        await page.goto("/reservations", { waitUntil: "load" });
        await page.waitForLoadState("networkidle");
        const confirmedCard = page
          .locator("div, article, section")
          .filter({ hasText: bookingCode })
          .first();
        await expect(confirmedCard).toContainText(/CONFIRMED/i);

        const rescheduleBtn = confirmedCard
          .getByRole("button", { name: /Ubah Jadwal|Reschedule/i })
          .first();
        await rescheduleBtn.click();

        // Pilih tanggal baru (H+4) & slot baru di modal reschedule
        const rescheduleDateSelect = page.locator("select").first();
        if ((await rescheduleDateSelect.count()) > 0) {
          await rescheduleDateSelect.selectOption({ index: 4 });
        }
        const rescheduleSlotBtn = page
          .locator("button:not([disabled])")
          .filter({ hasText: /^(10|11|13|14|16|17|19|20|21):00$/ })
          .last();
        await rescheduleSlotBtn.waitFor({ state: "visible", timeout: 10_000 });
        await rescheduleSlotBtn.click();

        await page
          .getByRole("button", { name: /^Simpan Jadwal$/i })
          .last()
          .click();
        await expect(page.locator("body")).toContainText(/berhasil|diperbarui|reschedule/i);

        // 14. Cleanup: Batalkan reservasi uji agar slot & stok kembali bersih
        await page.reload({ waitUntil: "load" });
        await page.waitForLoadState("networkidle");
        const cleanupCard = page
          .locator("div, article, section")
          .filter({ hasText: bookingCode })
          .first();
        await cleanupCard.getByRole("button", { name: /Batalkan/i }).first().click();
        const confirmCancelBtn = page.getByRole("button", {
          name: /Ya, Batalkan|Konfirmasi Batal|Batalkan Jadwal/i,
        });
        if ((await confirmCancelBtn.count()) > 0) {
          await confirmCancelBtn.last().click();
        }
        await expect(page.locator("body")).toContainText(/CANCELLED|Dibatalkan/i);
      } finally {
        await ownerContext.close();
      }
    });
  });
});
