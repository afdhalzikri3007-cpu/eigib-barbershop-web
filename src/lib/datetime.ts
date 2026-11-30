const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;

/**
 * Mengembalikan tanggal hari ini di zona waktu WIB (Asia/Jakarta) dalam format YYYY-MM-DD.
 */
export function getWibTodayDateStr(now: Date = new Date()): string {
  const wibDate = new Date(now.getTime() + WIB_OFFSET_MS);
  return wibDate.toISOString().slice(0, 10);
}

/**
 * Mengembalikan jam:menit saat ini di zona waktu WIB dalam format HH:mm.
 */
export function getWibNowTimeStr(now: Date = new Date()): string {
  const wibDate = new Date(now.getTime() + WIB_OFFSET_MS);
  return wibDate.toISOString().slice(11, 16);
}

/**
 * Mengonversi string YYYY-MM-DD menjadi objek Date UTC 00:00:00 untuk kolom @db.Date MySQL.
 */
export function parseBookingDate(dateStr: string): Date {
  return new Date(`${dateStr}T00:00:00.000Z`);
}

/**
 * Mengonversi objek Date (@db.Date) kembali menjadi string YYYY-MM-DD.
 */
export function formatDateToYmd(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Mengonversi tanggal (YYYY-MM-DD) dan jam slot WIB (HH:mm) menjadi objek Date UTC riil.
 */
export function getSlotStartUtc(dateStr: string, timeSlot: string): Date {
  const [hourStr, minuteStr] = timeSlot.split(":");
  const hour = Number(hourStr);
  const minute = Number(minuteStr);
  const utcMidnight = Date.parse(`${dateStr}T00:00:00.000Z`);
  return new Date(utcMidnight + (hour * 60 + minute) * 60 * 1000 - WIB_OFFSET_MS);
}

/**
 * Memeriksa apakah tanggal reservasi berada di rentang hari ini s.d. H+maxDays (WIB).
 */
export function isWithinBookingWindow(
  dateStr: string,
  maxDays = 7,
  now: Date = new Date()
): boolean {
  const todayStr = getWibTodayDateStr(now);
  const todayUtc = Date.parse(`${todayStr}T00:00:00.000Z`);
  const targetUtc = Date.parse(`${dateStr}T00:00:00.000Z`);
  const diffDays = (targetUtc - todayUtc) / (24 * 60 * 60 * 1000);
  return diffDays >= 0 && diffDays <= maxDays;
}
