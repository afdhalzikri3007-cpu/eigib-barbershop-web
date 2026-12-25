import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { ZodError } from "zod";
import {
  formatDateToYmd,
  getSlotStartUtc,
  getUpcomingWibDates,
  getWibNowTimeStr,
  getWibTodayDateStr,
  isWithinBookingWindow,
  parseBookingDate,
} from "@/lib/datetime";
import { AppError, apiSuccess, handleApiError } from "@/lib/errors";
import { escapeHtml, formatRupiah, parseJsonStringArray } from "@/lib/format";
import { extractUploadedFile, parseOptionalJson, parsePositiveIntId } from "@/lib/request";
import {
  generateDailyActiveSlots,
  isSlotBlockedByOwner,
  parseLockedSlots,
  resolveRequiredLockedSlots,
} from "@/services/slot.service";

describe("White-Box Testing: Branch, Path, and Boundary Coverage", () => {
  describe("1. Slot Service (Basis Path & Branch Coverage)", () => {
    const activeSlots = generateDailyActiveSlots("10:00", "21:00", [
      "12:00",
      "15:00",
      "18:00",
    ]);

    it("Branch A: durasi <= 60 menit hanya mengunci 1 slot", () => {
      expect(resolveRequiredLockedSlots(activeSlots, "10:00", 30)).toEqual(["10:00"]);
      expect(resolveRequiredLockedSlots(activeSlots, "10:00", 60)).toEqual(["10:00"]);
    });

    it("Branch B: durasi > 60 menit pada slot terakhir tetap mengunci 1 slot", () => {
      expect(resolveRequiredLockedSlots(activeSlots, "21:00", 120)).toEqual(["21:00"]);
    });

    it("Branch C: durasi > 60 menit pada slot non-terakhir mengunci 2 slot aktif berurutan", () => {
      expect(resolveRequiredLockedSlots(activeSlots, "10:00", 90)).toEqual([
        "10:00",
        "11:00",
      ]);
      expect(resolveRequiredLockedSlots(activeSlots, "11:00", 120)).toEqual([
        "11:00",
        "13:00",
      ]);
    });

    it("Branch D: slot tidak valid melempar AppError INVALID_TIME_SLOT", () => {
      expect(() => resolveRequiredLockedSlots(activeSlots, "12:00", 60)).toThrow(AppError);
      expect(() => resolveRequiredLockedSlots(activeSlots, "22:00", 60)).toThrow(
        /tidak tersedia/i
      );
    });

    it("Branch E: isSlotBlockedByOwner (spesifik, ALL, dan tidak diblokir)", () => {
      const blocked = [
        { date: "2026-12-10", timeSlot: "14:00" },
        { date: "2026-12-11", timeSlot: "ALL" },
      ];
      expect(isSlotBlockedByOwner("2026-12-10", "14:00", blocked)).toBe(true);
      expect(isSlotBlockedByOwner("2026-12-10", "16:00", blocked)).toBe(false);
      expect(isSlotBlockedByOwner("2026-12-11", "10:00", blocked)).toBe(true);
      expect(isSlotBlockedByOwner("2026-12-12", "10:00", blocked)).toBe(false);
    });

    it("Branch F: parseLockedSlots menangani JSON valid, non-array, dan JSON rusak", () => {
      expect(parseLockedSlots('["10:00","11:00"]')).toEqual(["10:00", "11:00"]);
      expect(parseLockedSlots('{"slot":"10:00"}')).toEqual([]);
      expect(parseLockedSlots("invalid-json")).toEqual([]);
    });
  });

  describe("2. Datetime Utilities (WIB/UTC Conversion & Window)", () => {
    const fixedUtc = new Date("2026-12-25T05:30:00.000Z"); // 12:30 WIB

    it("mengonversi UTC ke tanggal dan jam WIB secara akurat", () => {
      expect(getWibTodayDateStr(fixedUtc)).toBe("2026-12-25");
      expect(getWibNowTimeStr(fixedUtc)).toBe("12:30");
    });

    it("parseBookingDate & formatDateToYmd bersifat round-trip", () => {
      const parsed = parseBookingDate("2026-12-25");
      expect(parsed.toISOString()).toBe("2026-12-25T00:00:00.000Z");
      expect(formatDateToYmd(parsed)).toBe("2026-12-25");
    });

    it("getSlotStartUtc mengonversi jam WIB ke UTC (-7 jam)", () => {
      expect(getSlotStartUtc("2026-12-25", "10:00").toISOString()).toBe(
        "2026-12-25T03:00:00.000Z"
      );
    });

    it("isWithinBookingWindow menguji batas bawah (<0), dalam rentang (0..7), dan batas atas (>7)", () => {
      expect(isWithinBookingWindow("2026-12-24", 7, fixedUtc)).toBe(false);
      expect(isWithinBookingWindow("2026-12-25", 7, fixedUtc)).toBe(true);
      expect(isWithinBookingWindow("2027-01-01", 7, fixedUtc)).toBe(true);
      expect(isWithinBookingWindow("2027-01-02", 7, fixedUtc)).toBe(false);
    });

    it("getUpcomingWibDates menghasilkan 8 hari (H+0 s.d. H+7) dengan label Hari Ini", () => {
      const list = getUpcomingWibDates(7, fixedUtc);
      expect(list).toHaveLength(8);
      expect(list[0]).toEqual({ ymd: "2026-12-25", label: "Hari Ini (25 Des)" });
      expect(list[7].ymd).toBe("2027-01-01");
    });
  });

  describe("3. Format & Request Helpers (All Branches)", () => {
    it("formatRupiah, parseJsonStringArray, dan escapeHtml", () => {
      expect(formatRupiah(35000)).toBe("Rp 35.000");
      expect(parseJsonStringArray('["a", 123, "b"]')).toEqual(["a", "b"]);
      expect(parseJsonStringArray("broken", ["fallback"])).toEqual(["fallback"]);
      expect(escapeHtml(`<script>"alert"&'x'</script>`)).toBe(
        "&lt;script&gt;&quot;alert&quot;&amp;&#39;x&#39;&lt;/script&gt;"
      );
    });

    it("parsePositiveIntId menerima integer > 0 dan menolak 0, negatif, desimal, atau string", () => {
      expect(parsePositiveIntId("42", "layanan", "INVALID_ID")).toBe(42);
      for (const bad of ["0", "-5", "3.14", "abc", ""]) {
        expect(() => parsePositiveIntId(bad, "layanan", "INVALID_ID")).toThrow(AppError);
      }
    });

    it("parseOptionalJson mengembalikan body valid atau fallback jika body kosong/rusak", async () => {
      const validReq = new NextRequest("http://localhost/test", {
        method: "POST",
        body: JSON.stringify({ reason: "ok" }),
      });
      expect(await parseOptionalJson(validReq, {})).toEqual({ reason: "ok" });

      const emptyReq = new NextRequest("http://localhost/test", { method: "POST" });
      expect(await parseOptionalJson(emptyReq, { fallback: true })).toEqual({
        fallback: true,
      });
    });

    it("extractUploadedFile mengembalikan File jika ada dan melempar MISSING_FILE jika tidak ada", async () => {
      const form = new FormData();
      form.append("file", new File(["hello"], "test.png", { type: "image/png" }));
      const reqWithFile = new NextRequest("http://localhost/test", {
        method: "POST",
        body: form,
      });
      const extracted = await extractUploadedFile(reqWithFile, "File wajib");
      expect(extracted.name).toBe("test.png");

      const emptyForm = new FormData();
      const reqWithoutFile = new NextRequest("http://localhost/test", {
        method: "POST",
        body: emptyForm,
      });
      await expect(
        extractUploadedFile(reqWithoutFile, "File wajib")
      ).rejects.toMatchObject({ code: "MISSING_FILE" });
    });
  });

  describe("4. Error Handling Layer (apiSuccess & handleApiError)", () => {
    it("apiSuccess mengembalikan status dan payload success:true", async () => {
      const res = apiSuccess({ ok: 1 }, 201);
      expect(res.status).toBe(201);
      expect(await res.json()).toEqual({ success: true, data: { ok: 1 } });
    });

    it("handleApiError memetakan AppError, ZodError, dan unknown Error secara tepat", async () => {
      const appRes = handleApiError(new AppError("Dilarang", 403, "FORBIDDEN"));
      expect(appRes.status).toBe(403);
      expect(await appRes.json()).toMatchObject({
        success: false,
        error: { code: "FORBIDDEN", message: "Dilarang" },
      });

      const zodErr = new ZodError([
        { code: "custom", path: ["email"], message: "Email invalid" },
      ]);
      const zodRes = handleApiError(zodErr);
      expect(zodRes.status).toBe(400);
      expect(await zodRes.json()).toMatchObject({
        success: false,
        error: { code: "VALIDATION_ERROR" },
      });

      const unknownRes = handleApiError(new Error("Unexpected crash"));
      expect(unknownRes.status).toBe(500);
      expect(await unknownRes.json()).toMatchObject({
        success: false,
        error: { code: "INTERNAL_SERVER_ERROR" },
      });
    });
  });
});
