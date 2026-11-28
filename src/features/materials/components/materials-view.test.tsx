import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MaterialsView } from "@/features/materials/components/materials-view";
import { MaterialsSummary } from "@/features/materials/components/materials-summary";
import { perUnitLabel } from "@/features/materials/components/material-card";
import {
  averageRatePaise,
  filterMaterials,
  materialHistoryHref,
  sortBySpend,
  spendShares,
  totalSpentPaise,
} from "@/features/materials/lib/materials";
import { sampleMaterials } from "@/features/materials/data/sample-materials";
import type { MaterialOverviewItem } from "@/features/materials/types";

const names = () => screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);

describe("MaterialsView", () => {
  it("lists every material, highest spend first, with quantity, spend and purchases", () => {
    render(<MaterialsView materials={sampleMaterials} />);

    expect(names()).toEqual([
      "Bricks / Eent",
      "Cement",
      "Steel / Loha",
      "Gitti",
      "Sand / Ret",
      "Pipes",
      "Paint",
    ]);
    const cement = screen.getByRole("link", { name: /Cement/ });
    expect(within(cement).getByText("₹1,00,000")).toBeInTheDocument();
    expect(within(cement).getByText("250 Bags")).toBeInTheDocument();
    expect(within(cement).getByText("18 purchases")).toBeInTheDocument();
    expect(within(cement).getByText("Avg ₹400 per Bag")).toBeInTheDocument();
    expect(within(screen.getByRole("link", { name: /Pipes/ })).getByText("1 purchase")).toBeInTheDocument();
  });

  it("opens a material's purchase history", () => {
    render(<MaterialsView materials={sampleMaterials} />);
    expect(screen.getByRole("link", { name: /Sand \/ Ret/ })).toHaveAttribute(
      "href",
      "/materials/history?name=Sand%20%2F%20Ret",
    );
  });

  it("searches by name, says when nothing matches, and clears", async () => {
    render(<MaterialsView materials={sampleMaterials} />);
    const search = screen.getByRole("searchbox", { name: "Search materials" });

    await userEvent.type(search, "ret");
    expect(names()).toEqual(["Sand / Ret"]);

    await userEvent.clear(search);
    await userEvent.type(search, "marble");
    expect(screen.getByText("No material matches your search")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(names()).toHaveLength(sampleMaterials.length);
  });

  it("shows an empty state before the first purchase", () => {
    render(<MaterialsView materials={[]} />);
    expect(screen.getByText("No material purchases yet")).toBeInTheDocument();
  });
});

describe("MaterialsSummary", () => {
  it("shows the total, the counts and each material's share", () => {
    render(<MaterialsSummary materials={sampleMaterials} />);

    expect(screen.getByText("₹4,48,200")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Materials bought" })).getByText("7")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Purchases recorded" })).getByText("50")).toBeInTheDocument();
    expect(screen.getByText("Others")).toBeInTheDocument();
  });
});

describe("materials helpers", () => {
  const item = (name: string, paise: number, unit = "Bags"): MaterialOverviewItem => ({
    name,
    unit,
    totalQuantity: 10,
    totalAmountPaise: paise,
    purchaseCount: 1,
  });

  it("keeps a material bought in two units as two rows", () => {
    const rows = [item("Cement", 100, "Bags"), item("Cement", 50, "KG")];
    expect(filterMaterials(rows, "cement")).toHaveLength(2);
    expect(filterMaterials(rows, "kg")).toEqual([rows[1]]);
  });

  it("sorts by spend, then name", () => {
    expect(sortBySpend([item("B", 5), item("A", 5), item("C", 9)]).map((m) => m.name)).toEqual([
      "C",
      "A",
      "B",
    ]);
  });

  it("makes shares that always add up to 100", () => {
    const shares = spendShares(sampleMaterials);
    expect(shares.reduce((sum, s) => sum + s.percent, 0)).toBe(100);
    expect(shares.map((s) => s.label)).toEqual([
      "Bricks / Eent",
      "Cement",
      "Steel / Loha",
      "Gitti",
      "Others",
    ]);
    const thirds = spendShares([item("A", 1), item("B", 1), item("C", 1)]);
    expect(thirds.reduce((sum, s) => sum + s.percent, 0)).toBe(100);
    expect(spendShares([])).toEqual([]);
  });

  it("works out totals, average rate and labels", () => {
    expect(totalSpentPaise(sampleMaterials)).toBe(44820000);
    expect(averageRatePaise(sampleMaterials[0])).toBe(40000);
    expect(averageRatePaise({ ...item("X", 100), totalQuantity: 0 })).toBe(0);
    expect(materialHistoryHref("Cement")).toBe("/materials/history?name=Cement");
    expect(["Bags", "Pieces", "Trucks", "Litres", "KG", "Sq Ft", "Feet"].map(perUnitLabel)).toEqual([
      "Bag",
      "Piece",
      "Truck",
      "Litre",
      "KG",
      "Sq Ft",
      "Feet",
    ]);
  });
});
