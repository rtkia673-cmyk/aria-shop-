import { describe, expect, it } from "vitest";
import {
  formatDate,
  formatDateTime,
  formatNumber,
  formatPrice,
  getDiscountPercent,
  shortOrderCode,
} from "./format";

describe("formatPrice", () => {
  it("formats number with Persian locale and تومان suffix", () => {
    const out = formatPrice(1234567);
    expect(out).toContain("تومان");
    // fa-IR uses Persian digits and grouping separators
    expect(out).toMatch(/[۰-۹٬]+ تومان/);
  });
});

describe("formatNumber", () => {
  it("formats number with Persian locale", () => {
    expect(formatNumber(98765)).toMatch(/[۰-۹٬]+/);
  });
});

describe("formatDate / formatDateTime", () => {
  it("formats a Date to a non-empty Persian string", () => {
    const d = new Date("2025-01-15T12:34:00Z");
    const date = formatDate(d);
    const dateTime = formatDateTime(d);
    expect(date.length).toBeGreaterThan(5);
    expect(dateTime.length).toBeGreaterThan(date.length);
    // should contain Persian digits
    expect(date).toMatch(/[۰-۹]/);
    expect(dateTime).toMatch(/[۰-۹]/);
  });

  it("accepts ISO string input", () => {
    expect(formatDate("2024-06-01")).toMatch(/[۰-۹]/);
  });
});

describe("getDiscountPercent", () => {
  it("returns null when no valid discount", () => {
    expect(getDiscountPercent(100000, null)).toBeNull();
    expect(getDiscountPercent(100000, undefined)).toBeNull();
    expect(getDiscountPercent(100000, 100000)).toBeNull();
    expect(getDiscountPercent(100000, 120000)).toBeNull();
    expect(getDiscountPercent(0, 10)).toBeNull();
  });

  it("returns rounded discount percent", () => {
    expect(getDiscountPercent(200000, 150000)).toBe(25);
    expect(getDiscountPercent(300000, 199000)).toBe(34);
  });
});

describe("shortOrderCode", () => {
  it("returns last 8 chars uppercased", () => {
    expect(shortOrderCode("ck_abc123def456")).toBe("123DEF456".slice(-8).toUpperCase());
    expect(shortOrderCode("order_abcd1234")).toBe("ABCD1234");
  });
});
