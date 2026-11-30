import { describe, expect, it } from "vitest";
import {
  getSlotStartUtc,
  getWibTodayDateStr,
  isWithinBookingWindow,
} from "@/lib/datetime";
import {
  generateDailyActiveSlots,
  isSlotBlockedByOwner,
  resolveRequiredLockedSlots,
} from "@/services/slot.service";

describe("Aturan Slot Jadwal & Istirahat Sholat Eigib Barbershop", () => {
  const activeSlots = generateDailyActiveSlots("10:00", "21:00", [
    "12:00",
    "15:00",
    "18:00",
  ]);

  it("menghasilkan 9 slot aktif harian dengan mengecualikan Zuhur, Ashar, dan Magrib", () => {
    expect(activeSlots).toEqual([
      "10:00",
      "11:00",
      "13:00",
      "14:00",
      "16:00",
      "17:00",
      "19:00",
      "20:00",
      "21:00",
    ]);
  });

  it("layanan 60 menit hanya mengunci 1 slot", () => {
    expect(resolveRequiredLockedSlots(activeSlots, "10:00", 60)).toEqual(["10:00"]);
    expect(resolveRequiredLockedSlots(activeSlots, "11:00", 60)).toEqual(["11:00"]);
  });

  it("layanan 120 menit sebelum jam istirahat sholat mengunci slot tersebut dan slot aktif setelah istirahat", () => {
    // 11:00 -> istirahat Zuhur 12:00 -> lanjut 13:00
    expect(resolveRequiredLockedSlots(activeSlots, "11:00", 120)).toEqual([
      "11:00",
      "13:00",
    ]);
    // 14:00 -> istirahat Ashar 15:00 -> lanjut 16:00
    expect(resolveRequiredLockedSlots(activeSlots, "14:00", 120)).toEqual([
      "14:00",
      "16:00",
    ]);
    // 17:00 -> istirahat Magrib 18:00 -> lanjut 19:00
    expect(resolveRequiredLockedSlots(activeSlots, "17:00", 120)).toEqual([
      "17:00",
      "19:00",
    ]);
  });

  it("slot terakhir 21:00 bebas untuk layanan 120 menit dan hanya mengunci slot 21:00", () => {
    expect(resolveRequiredLockedSlots(activeSlots, "21:00", 120)).toEqual(["21:00"]);
  });

  it("menolak slot yang bukan bagian dari slot operasional", () => {
    expect(() => resolveRequiredLockedSlots(activeSlots, "12:00", 60)).toThrow();
  });

  it("mendeteksi blokir slot spesifik maupun seharian penuh (ALL) oleh Owner", () => {
    const blocked = [
      { date: "2026-12-01", timeSlot: "14:00", reason: "Keperluan" },
      { date: "2026-12-02", timeSlot: "ALL", reason: "Libur" },
    ];
    expect(isSlotBlockedByOwner("2026-12-01", "14:00", blocked)).toBe(true);
    expect(isSlotBlockedByOwner("2026-12-01", "16:00", blocked)).toBe(false);
    expect(isSlotBlockedByOwner("2026-12-02", "10:00", blocked)).toBe(true);
  });

  it("memvalidasi rentang booking H+0 sampai H+7 dan kalkulasi WIB -> UTC", () => {
    const now = new Date("2026-11-30T03:00:00.000Z"); // 10:00 WIB
    expect(getWibTodayDateStr(now)).toBe("2026-11-30");
    expect(isWithinBookingWindow("2026-11-30", 7, now)).toBe(true);
    expect(isWithinBookingWindow("2026-12-07", 7, now)).toBe(true);
    expect(isWithinBookingWindow("2026-12-08", 7, now)).toBe(false);
    expect(isWithinBookingWindow("2026-11-29", 7, now)).toBe(false);

    // 11:00 WIB = 04:00 UTC
    expect(getSlotStartUtc("2026-11-30", "11:00").toISOString()).toBe(
      "2026-11-30T04:00:00.000Z"
    );
  });
});
