import { describe, expect, it } from "vitest";

import { formatDate, formatInterval, formatMoney, humanizeEnum } from "@/lib/format";

// Intl may separate the currency code with a non-breaking space; compare with plain spaces.
const money = (amount: string | null, currency: string) => formatMoney(amount, currency).replace(/\u00a0/g, " ");

describe("formatMoney", () => {
  it("formats BDT strings with two decimals", () => {
    expect(money("2875.00", "BDT")).toBe("BDT 2,875.00");
  });
  it("formats USD with a symbol", () => {
    expect(money("25", "USD")).toBe("$25.00");
  });
  it("keeps cents exactly", () => {
    expect(money("0.10", "USD")).toBe("$0.10");
    expect(money("1234567.89", "BDT")).toBe("BDT 1,234,567.89");
  });
  it("handles empty and invalid values", () => {
    expect(money(null, "BDT")).toBe("–");
    expect(money("", "BDT")).toBe("–");
    expect(money("abc", "BDT")).toBe("abc BDT");
  });
  it("falls back for unknown currency codes", () => {
    expect(money("10", "NOTACODE")).toBe("10.00 NOTACODE");
  });
});

describe("formatDate", () => {
  it("shows the date in Asia/Dhaka by default (UTC+6)", () => {
    // 20:00 UTC on 20 Dec is 02:00 on 21 Dec in Dhaka
    expect(formatDate("2026-12-20T20:00:00.000Z")).toBe("21 Dec 2026");
  });
  it("respects the given timezone", () => {
    expect(formatDate("2026-12-20T20:00:00.000Z", "UTC")).toBe("20 Dec 2026");
  });
  it("adds the time when asked", () => {
    expect(formatDate("2026-12-20T04:30:00.000Z", "Asia/Dhaka", true)).toBe("20 Dec 2026, 10:30 AM");
  });
  it("returns a dash for empty or invalid values", () => {
    expect(formatDate(null)).toBe("–");
    expect(formatDate("not a date")).toBe("–");
  });
});

describe("formatInterval / humanizeEnum", () => {
  it("formats intervals", () => {
    expect(formatInterval(1, "MONTH")).toBe("every month");
    expect(formatInterval(3, "MONTH")).toBe("every 3 months");
    expect(formatInterval(1, "YEAR")).toBe("every year");
  });
  it("humanizes enums", () => {
    expect(humanizeEnum("PAST_DUE")).toBe("Past due");
    expect(humanizeEnum("ACTIVE")).toBe("Active");
  });
});
