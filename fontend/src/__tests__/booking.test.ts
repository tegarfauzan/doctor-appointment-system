import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  calculateBookingTotals,
  getOrderStatusBadge,
  isExpiredPendingOrder,
} from "../utils/booking";
import {
  clearPendingBookingCodeForDoctor,
  getPendingBookingCodeForDoctor,
  getSavedBookingCodes,
  removeSavedBookingCode,
  saveBookingCode,
  setPendingBookingCodeForDoctor,
} from "../hooks/useBookings";
import { checkoutSchema } from "../schemas/checkoutSchema";
import { formatSlotDate } from "../utils/format";

const createMemoryStorage = () => {
  const store = new Map<string, string>();
  return {
    getItem: (key: string) => store.get(key) ?? null,
    setItem: (key: string, value: string) => {
      store.set(key, value);
    },
    removeItem: (key: string) => {
      store.delete(key);
    },
    clear: () => {
      store.clear();
    },
  };
};

describe("booking utils", () => {
  const nowMs = new Date("2026-12-21T10:00:00.000Z").getTime();

  it("treats Pending with future expires_at as active", () => {
    const order = {
      status: "Pending" as const,
      expires_at: "2026-12-21T10:00:01.000Z",
    };
    expect(isExpiredPendingOrder(order, nowMs)).toBe(false);
    expect(getOrderStatusBadge(order, nowMs)).toEqual({
      label: "Pending",
      className: "brand-badge-periwinkle",
    });
  });

  it("treats Pending with past, exact-boundary, or null expires_at as expired", () => {
    for (const expires_at of [
      "2026-12-21T09:59:59.000Z",
      "2026-12-21T10:00:00.000Z",
      null,
    ]) {
      const order = { status: "Pending" as const, expires_at };
      expect(isExpiredPendingOrder(order, nowMs)).toBe(true);
      expect(getOrderStatusBadge(order, nowMs)).toEqual({
        label: "Expired",
        className: "brand-badge-danger",
      });
    }
  });

  it("does not mark Waiting, Approved, or Rejected as expired even without expires_at", () => {
    expect(
      getOrderStatusBadge({ status: "Waiting", expires_at: null }, nowMs).label
    ).toBe("Waiting");
    expect(
      getOrderStatusBadge({ status: "Approved", expires_at: null }, nowMs).label
    ).toBe("Approved");
    expect(
      getOrderStatusBadge({ status: "Rejected", expires_at: null }, nowMs).label
    ).toBe("Rejected");
    expect(
      isExpiredPendingOrder({ status: "Waiting", expires_at: null }, nowMs)
    ).toBe(false);
  });
  it("calculates booking totals with 11% tax rounding and clamps invalid prices", () => {
    expect(calculateBookingTotals(250000)).toEqual({
      subTotal: 250000,
      taxTotal: 27500,
      grandTotal: 277500,
    });
    expect(calculateBookingTotals(100005)).toEqual({
      subTotal: 100005,
      taxTotal: 11001,
      grandTotal: 111006,
    });
    expect(calculateBookingTotals(0)).toEqual({
      subTotal: 0,
      taxTotal: 0,
      grandTotal: 0,
    });
    expect(calculateBookingTotals(-50000)).toEqual({
      subTotal: 0,
      taxTotal: 0,
      grandTotal: 0,
    });
  });

  it("formats slot dates in Asia/Jakarta and guards invalid input", () => {
    expect(formatSlotDate("2026-12-22")).toEqual({
      dayMonth: "22 Dec",
      weekday: "Tue",
    });
    expect(formatSlotDate("invalid")).toEqual({
      dayMonth: "-",
      weekday: "-",
    });
  });
});

describe("useBookings localStorage helpers", () => {
  beforeEach(() => {
    vi.stubGlobal("localStorage", createMemoryStorage());
  });

  it("normalizes, deduplicates, moves latest to front, ignores blank, and caps at 20 codes", () => {
    saveBookingCode("  bk-aaaa1111 ");
    saveBookingCode("   ");
    saveBookingCode("bk-bbbb2222");
    saveBookingCode("BK-AAAA1111");
    expect(getSavedBookingCodes()).toEqual(["BK-AAAA1111", "BK-BBBB2222"]);

    for (let i = 0; i < 25; i++) {
      saveBookingCode(`BK-CODE${String(i).padStart(2, "0")}`);
    }
    const saved = getSavedBookingCodes();
    expect(saved).toHaveLength(20);
    expect(saved[0]).toBe("BK-CODE24");
  });

  it("removes booking codes case-insensitively", () => {
    saveBookingCode("BK-KEEP1111");
    saveBookingCode("BK-DROP2222");
    removeSavedBookingCode(" bk-drop2222 ");
    expect(getSavedBookingCodes()).toEqual(["BK-KEEP1111"]);
  });

  it("handles corrupt JSON in localStorage safely", () => {
    localStorage.setItem("guest_booking_codes", "{not-json");
    localStorage.setItem("guest_pending_by_doctor", "[1,2,3]");
    expect(getSavedBookingCodes()).toEqual([]);
    expect(getPendingBookingCodeForDoctor(1)).toBeNull();
  });

  it("tracks and clears pending booking codes per doctor", () => {
    setPendingBookingCodeForDoctor(10, " bk-doc10 ");
    setPendingBookingCodeForDoctor(20, "bk-doc20");
    expect(getPendingBookingCodeForDoctor(10)).toBe("BK-DOC10");
    expect(getPendingBookingCodeForDoctor(20)).toBe("BK-DOC20");

    clearPendingBookingCodeForDoctor(10);
    expect(getPendingBookingCodeForDoctor(10)).toBeNull();
    expect(getPendingBookingCodeForDoctor(20)).toBe("BK-DOC20");
  });
});

describe("checkoutSchema", () => {
  const validProof = () =>
    new File([new Uint8Array(1024)], "proof.png", { type: "image/png" });

  it("accepts valid guest checkout payload and trims strings", () => {
    const parsed = checkoutSchema.safeParse({
      patient_name: "  Budi Santoso  ",
      patient_phone: "  +62 812-3456-7890  ",
      patient_gender: "Male",
      proof: validProof(),
    });
    expect(parsed.success).toBe(true);
    if (parsed.success) {
      expect(parsed.data.patient_name).toBe("Budi Santoso");
      expect(parsed.data.patient_phone).toBe("+62 812-3456-7890");
    }
  });

  it("rejects phone numbers with fewer than 8 digits", () => {
    for (const patient_phone of ["--------", "08-12-34", "1234567"]) {
      const result = checkoutSchema.safeParse({
        patient_name: "Budi",
        patient_phone,
        patient_gender: "Male",
        proof: validProof(),
      });
      expect(result.success).toBe(false);
    }
  });

  it("accepts jpeg/webp proof images and rejects svg/heic", () => {
    for (const type of ["image/jpeg", "image/webp"]) {
      expect(
        checkoutSchema.safeParse({
          patient_name: "Budi",
          patient_phone: "081234567890",
          patient_gender: "Male",
          proof: new File([new Uint8Array(100)], "proof", { type }),
        }).success
      ).toBe(true);
    }

    for (const type of ["image/svg+xml", "image/heic"]) {
      expect(
        checkoutSchema.safeParse({
          patient_name: "Budi",
          patient_phone: "081234567890",
          patient_gender: "Male",
          proof: new File([new Uint8Array(100)], "proof", { type }),
        }).success
      ).toBe(false);
    }
  });

  it("rejects short name, invalid gender, non-image file, and file over 2MB", () => {
    expect(
      checkoutSchema.safeParse({
        patient_name: "A",
        patient_phone: "081234567890",
        patient_gender: "Male",
        proof: validProof(),
      }).success
    ).toBe(false);

    expect(
      checkoutSchema.safeParse({
        patient_name: "Budi",
        patient_phone: "081234567890",
        patient_gender: "Other",
        proof: validProof(),
      }).success
    ).toBe(false);

    expect(
      checkoutSchema.safeParse({
        patient_name: "Budi",
        patient_phone: "081234567890",
        patient_gender: "Female",
        proof: new File([new Uint8Array(100)], "doc.pdf", {
          type: "application/pdf",
        }),
      }).success
    ).toBe(false);

    expect(
      checkoutSchema.safeParse({
        patient_name: "Budi",
        patient_phone: "081234567890",
        patient_gender: "Female",
        proof: new File([new Uint8Array(2 * 1024 * 1024 + 1)], "big.png", {
          type: "image/png",
        }),
      }).success
    ).toBe(false);
  });
});
