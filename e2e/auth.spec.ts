import { expect, test, type Page } from "@playwright/test";

async function fillLoginAndSubmit(page: Page, identifier: string, password: string) {
  await page.waitForLoadState("networkidle");
  const identifierInput = page.getByRole("textbox", { name: /Email atau Username/i });
  const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });

  await identifierInput.click();
  await identifierInput.fill(identifier);
  await expect(identifierInput).toHaveValue(identifier);

  await passwordInput.click();
  await passwordInput.fill(password);
  await expect(passwordInput).toHaveValue(password);

  await page.getByRole("button", { name: /Masuk Sekarang/i }).click();
}

test.describe("Autentikasi & Proteksi Rute (Black-Box)", () => {
  test("Login gagal dengan password salah menampilkan pesan error dan tetap di /login", async ({
    page,
  }) => {
    await page.goto("/login", { waitUntil: "load" });
    await fillLoginAndSubmit(page, "customer@eigibbarbershop.com", "PasswordSalah123!");

    await expect(page).toHaveURL(/\/login/);
    await expect(page.locator("body")).toContainText(/salah|gagal|invalid|tidak ditemukan|tidak valid/i);
  });

  test("Login berhasil sebagai Customer demo lalu dapat membuka /profile", async ({ page }) => {
    await page.goto("/login", { waitUntil: "load" });
    await fillLoginAndSubmit(page, "customer@eigibbarbershop.com", "CustomerEigib2026!");

    await expect(page).toHaveURL(/\/$/);

    await page.goto("/profile", { waitUntil: "load" });
    await expect(page.locator("body")).toContainText(/Pelanggan Demo/i);
    await expect(page.locator("body")).toContainText(/customer@eigibbarbershop\.com/i);
  });

  test("Registrasi akun pelanggan baru berhasil dan langsung diarahkan ke /booking", async ({
    page,
  }) => {
    const uniqueSuffix = Date.now();
    const email = `e2e.customer.${uniqueSuffix}@example.com`;
    const phone = `0812${String(uniqueSuffix).slice(-8)}`;

    await page.goto("/register", { waitUntil: "load" });
    await page.waitForLoadState("networkidle");

    const nameInput = page.getByRole("textbox", { name: /Nama Lengkap/i });
    const phoneInput = page.getByRole("textbox", { name: /Nomor WhatsApp/i });
    const emailInput = page.getByRole("textbox", { name: /Alamat Email/i });
    const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });

    await nameInput.fill("E2E Tester");
    await expect(nameInput).toHaveValue("E2E Tester");
    await phoneInput.fill(phone);
    await expect(phoneInput).toHaveValue(phone);
    await emailInput.fill(email);
    await expect(emailInput).toHaveValue(email);
    await passwordInput.fill("TestPass123!");
    await expect(passwordInput).toHaveValue("TestPass123!");

    await page.getByRole("button", { name: /DAFTAR AKUN/i }).click();

    await expect(page).toHaveURL(/\/booking/);
  });

  test("Pengunjung tanpa login tidak bisa mengakses /admin", async ({ page }) => {
    await page.goto("/admin", { waitUntil: "load" });
    await expect(page).toHaveURL(/\/login/);
  });
});
