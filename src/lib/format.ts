/**
 * Memformat angka nominal Rupiah dengan pemisah ribuan Indonesia.
 */
export function formatRupiah(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

/**
 * Mengurai string JSON array generik dengan aman dan mengembalikan fallback bila gagal.
 */
export function parseJsonArray<T>(raw: string, fallback: T[] = []): T[] {
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : fallback;
  } catch {
    return fallback;
  }
}

/**
 * Mengurai string JSON array bertipe string dengan aman dan mengembalikan fallback bila gagal.
 */
export function parseJsonStringArray(
  raw: string,
  fallback: string[] = []
): string[] {
  const parsed = parseJsonArray<unknown>(raw, fallback);
  return parsed.filter((item): item is string => typeof item === "string");
}

/**
 * Mengamankan teks dinamis sebelum disisipkan ke dokumen HTML cetak.
 */
export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
