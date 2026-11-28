import { formatINR, paiseToRupees, rupeesToPaise } from "@/lib/money";
import { isValidBusinessDate, todayInIndia } from "@/lib/dates";
import { getDashboardGroup } from "@/lib/constants";

describe("money", () => {
  it("formats paise with Indian grouping", () => {
    expect(formatINR(10000000)).toBe("₹1,00,000");
    expect(formatINR(450000)).toBe("₹4,500");
    expect(formatINR(450050)).toBe("₹4,500.5");
  });

  it("converts between rupees and paise without float drift", () => {
    expect(rupeesToPaise(4500.5)).toBe(450050);
    expect(rupeesToPaise(0.1 + 0.2)).toBe(30);
    expect(paiseToRupees(450050)).toBe(4500.5);
  });
});

describe("dates", () => {
  it("uses India time for today", () => {
    // 20:00 UTC on 17 Nov is already 18 Nov (01:30) in India.
    expect(todayInIndia(new Date("2026-11-17T20:00:00Z"))).toBe("2026-11-18");
  });

  it("accepts only real YYYY-MM-DD dates", () => {
    expect(isValidBusinessDate("2026-11-17")).toBe(true);
    expect(isValidBusinessDate("2026-02-30")).toBe(false);
    expect(isValidBusinessDate("17-11-2026")).toBe(false);
  });
});

describe("dashboard groups", () => {
  it("maps categories to Plot, Finishing and Construction", () => {
    expect(getDashboardGroup("Registry")).toBe("plot");
    expect(getDashboardGroup("Interior")).toBe("finishing");
    expect(getDashboardGroup("Borewell")).toBe("construction"); // custom → construction
  });
});
