import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { HistorySummary } from "@/features/materials/components/history-summary";
import { PAGE_SIZE, PurchaseList } from "@/features/materials/components/purchase-list";
import { getSampleMaterialHistory } from "@/features/materials/data/sample-material-history";
import { sampleMaterials } from "@/features/materials/data/sample-materials";
import {
  brandLabel,
  summarizeHistory,
  unitRatePaise,
} from "@/features/materials/lib/material-history";
import { wholePercents } from "@/features/materials/lib/materials";
import type { MaterialPurchase } from "@/features/materials/types";

const cement = getSampleMaterialHistory("Cement")!;

describe("HistorySummary", () => {
  it("shows total quantity, total spent with the average rate, and purchases", () => {
    render(<HistorySummary history={cement} />);

    expect(within(screen.getByRole("region", { name: "Total quantity" })).getByText("250")).toBeInTheDocument();
    const spent = screen.getByRole("region", { name: "Total spent" });
    expect(within(spent).getByText("₹1,00,000")).toBeInTheDocument();
    expect(within(spent).getByText("Average ₹400 per Bag")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Number of purchases" })).getByText("18")).toBeInTheDocument();
  });

  it("lists brands by spend, with 'Not specified' for purchases without a brand", () => {
    render(<HistorySummary history={cement} />);
    const items = within(screen.getByRole("region", { name: "Brand-wise summary" })).getAllByRole("listitem");

    expect(items.map((li) => li.textContent)).toEqual([
      expect.stringContaining("UltraTech49% of spend120 Bags₹49,000 total"),
      expect.stringContaining("Mycem39% of spend100 Bags₹39,000 total"),
      expect.stringContaining("Not specified12% of spend30 Bags₹12,000 total"),
    ]);
  });

  it("shows each unit separately and hides per-unit figures when units differ", () => {
    const mixed = summarizeHistory("Cement", [
      { id: "a", date: "2026-11-02", brand: "UltraTech", quantity: 10, unit: "Bags", amountPaise: 400000 },
      { id: "b", date: "2026-11-03", brand: "UltraTech", quantity: 50, unit: "KG", amountPaise: 250000 },
    ]);
    render(<HistorySummary history={mixed} />);

    const qty = screen.getByRole("region", { name: "Total quantity" });
    expect(within(qty).getByText("Bags")).toBeInTheDocument();
    expect(within(qty).getByText("KG")).toBeInTheDocument();
    expect(within(qty).getByText("Bought in different units")).toBeInTheDocument();
    expect(screen.queryByText(/Average .* per/)).not.toBeInTheDocument();
  });
});

describe("PurchaseList", () => {
  it("lists purchases newest first with brand, quantity, rate, amount and Repeat", () => {
    render(<PurchaseList purchases={cement.purchases} />);
    const rows = screen.getAllByRole("listitem");

    expect(rows).toHaveLength(18);
    expect(within(rows[0]).getByText("20 Nov 2026")).toBeInTheDocument();
    expect(within(rows[0]).getByText("Not specified")).toBeInTheDocument();
    expect(within(rows[1]).getByText("Mycem")).toBeInTheDocument();
    expect(within(rows[1]).getAllByText("₹1,600").length).toBeGreaterThan(0);
    expect(within(rows[2]).getByText(/2 Bags/)).toBeInTheDocument();
    expect(within(rows[0]).getByRole("link", { name: "Repeat the 20 Nov 2026 purchase" })).toHaveAttribute(
      "href",
      "/materials/new?repeat=c18",
    );
    expect(screen.getByText(/of 18 purchases/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });

  it("loads more after the first page", async () => {
    const many: MaterialPurchase[] = Array.from({ length: PAGE_SIZE + 5 }, (_, i) => ({
      id: `p${i}`,
      date: "2026-11-01",
      brand: null,
      quantity: 1,
      unit: "Bags",
      amountPaise: 40000,
    }));
    render(<PurchaseList purchases={many} />);

    expect(screen.getAllByRole("listitem")).toHaveLength(PAGE_SIZE);
    await userEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(PAGE_SIZE + 5);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
  });
});

describe("material history data and helpers", () => {
  it("matches every overview card: same totals and purchase count", () => {
    for (const m of sampleMaterials) {
      const h = getSampleMaterialHistory(m.name)!;
      expect(h.purchaseCount).toBe(m.purchaseCount);
      expect(h.totals).toEqual([
        { unit: m.unit, totalQuantity: m.totalQuantity, totalAmountPaise: m.totalAmountPaise },
      ]);
      const brandSum = h.brands.reduce((s, b) => s + b.totalAmountPaise, 0);
      expect(brandSum).toBe(m.totalAmountPaise);
    }
  });

  it("returns null for a material with no purchases", () => {
    expect(getSampleMaterialHistory("Marble")).toBeNull();
  });

  it("sorts newest first and treats a blank brand as not specified", () => {
    const h = summarizeHistory("Tiles", [
      { id: "a", date: "2026-10-01", brand: "  ", quantity: 1, unit: "Sq Ft", amountPaise: 100 },
      { id: "b", date: "2026-11-01", brand: null, quantity: 2, unit: "Sq Ft", amountPaise: 200 },
    ]);
    expect(h.purchases.map((p) => p.id)).toEqual(["b", "a"]);
    expect(h.brands).toEqual([{ brand: null, totalQuantity: 3, totalAmountPaise: 300 }]);
    expect(brandLabel(null)).toBe("Not specified");
  });

  it("rounds rates and percents safely", () => {
    expect(unitRatePaise(1950000, 50)).toBe(39000);
    expect(unitRatePaise(100, 0)).toBe(0);
    expect(wholePercents([1, 1, 1])).toEqual([34, 33, 33]);
    expect(wholePercents([0, 0])).toEqual([0, 0]);
  });
});
