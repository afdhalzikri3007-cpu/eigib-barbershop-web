import { expect, type Page, type PlaywrightWorkerArgs } from "@playwright/test";

// Valid 1x1 pixel PNG image buffer for upload tests (proof, gallery, QRIS)
export const TINY_PNG_BUFFER = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+ip1sAAAAASUVORK5CYII=",
  "base64"
);

export async function loginViaUi(
  page: Page,
  identifier: string,
  password: string,
  redirectPath?: string
) {
  const url = redirectPath ? `/login?redirect=${encodeURIComponent(redirectPath)}` : "/login";
  await page.goto(url, { waitUntil: "load" });

  // Tutup preloader jika tampil pada context baru
  const skipBtn = page.getByRole("button", { name: /SKIP/i });
  if (await skipBtn.isVisible().catch(() => false)) {
    await skipBtn.click().catch(() => {});
  }

  const identifierInput = page.getByRole("textbox", { name: /Email atau Username/i });
  const passwordInput = page.getByRole("textbox", { name: /Kata Sandi/i });
  await expect(identifierInput).toBeVisible();

  await identifierInput.click();
  await identifierInput.fill(identifier);
  await passwordInput.click();
  await passwordInput.fill(password);

  // Pastikan React state sudah terhidrasi penuh ("SIAP 2/2") sebelum submit
  await expect(page.locator("body")).toContainText("SIAP 2/2");

  await page.getByRole("button", { name: /Masuk Sekarang/i }).click();
}

export async function openAdminTab(page: Page, labelRegex: RegExp) {
  const desktopAside = page.locator("aside");
  if (await desktopAside.isVisible()) {
    await desktopAside.getByRole("button", { name: labelRegex }).first().click();
    return;
  }

  // Mobile drawer
  const menuBtn = page.locator("header").getByRole("button", { name: /MENU/i }).first();
  if (await menuBtn.isVisible()) {
    await menuBtn.click();
  }
  await page.getByRole("button", { name: labelRegex }).last().click();
}

export async function withShopOpen<T>(
  playwright: PlaywrightWorkerArgs["playwright"],
  fn: () => Promise<T>
): Promise<T> {
  const ownerApi = await playwright.request.newContext({
    baseURL: "http://localhost:3000",
  });
  let originalIsOpen = true;
  let toggled = false;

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
      toggled = true;
    }

    return await fn();
  } finally {
    if (toggled) {
      await ownerApi.patch("/api/admin/shop-setting", {
        data: { is_open: originalIsOpen },
      });
    }
    await ownerApi.dispose();
  }
}

export function getFutureWibDateYmd(daysAhead: number): string {
  const nowWib = new Date(Date.now() + 7 * 60 * 60 * 1000);
  nowWib.setUTCDate(nowWib.getUTCDate() + daysAhead);
  return nowWib.toISOString().slice(0, 10);
}
