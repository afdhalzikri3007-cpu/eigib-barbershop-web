import { AppError } from "@/lib/errors";
import { BlockedSlotItem } from "./shop-setting.service";

/**
 * Menghasilkan daftar slot jam aktif harian (step 1 jam) dari openTime hingga closeTime (inklusif),
 * dengan mengecualikan jam istirahat sholat (breakSlots).
 */
export function generateDailyActiveSlots(
  openTime: string,
  closeTime: string,
  breakSlots: string[]
): string[] {
  const openHour = Number(openTime.split(":")[0]);
  const closeHour = Number(closeTime.split(":")[0]);
  const breakSet = new Set(breakSlots);
  const slots: string[] = [];

  for (let hour = openHour; hour <= closeHour; hour++) {
    const slotStr = `${String(hour).padStart(2, "0")}:00`;
    if (!breakSet.has(slotStr)) {
      slots.push(slotStr);
    }
  }
  return slots;
}

/**
 * Menentukan daftar slot yang harus dikunci untuk suatu layanan:
 * - Durasi <= 60 menit: kunci 1 slot [startSlot].
 * - Durasi > 60 menit:
 *   - Jika startSlot adalah slot terakhir hari itu (mis. 21:00): tetap dilayani sampai selesai, kunci [startSlot].
 *   - Selain slot terakhir: kunci [startSlot, nextActiveSlot] (jika sebelum istirahat sholat, mis. 11:00, lanjut ke 13:00).
 */
export function resolveRequiredLockedSlots(
  activeSlots: string[],
  startSlot: string,
  durationMinutes: number
): string[] {
  const startIndex = activeSlots.indexOf(startSlot);
  if (startIndex === -1) {
    throw new AppError(
      `Slot jam '${startSlot}' tidak tersedia dalam jam operasional toko.`,
      400,
      "INVALID_TIME_SLOT"
    );
  }

  const slotsNeeded = durationMinutes > 60 ? 2 : 1;
  if (slotsNeeded === 1 || startIndex === activeSlots.length - 1) {
    return [startSlot];
  }

  return [activeSlots[startIndex], activeSlots[startIndex + 1]];
}

export function isSlotBlockedByOwner(
  dateStr: string,
  slot: string,
  blockedSlots: BlockedSlotItem[]
): boolean {
  return blockedSlots.some(
    (item) =>
      item.date === dateStr && (item.timeSlot === "ALL" || item.timeSlot === slot)
  );
}

export function parseLockedSlots(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
