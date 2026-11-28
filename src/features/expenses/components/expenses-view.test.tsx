import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExpensesView } from "@/features/expenses/components/expenses-view";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { sampleProject } from "@/features/project/data/sample-project";
import { EXPENSE_CATEGORIES } from "@/lib/constants";

function renderView() {
  render(
    <ExpensesView
      expenses={sampleExpenses}
      categories={[...EXPENSE_CATEGORIES, "Borewell"]}
      familyMembers={sampleProject.familyMembers}
    />,
  );
}

const rowTitles = () =>
  screen.queryAllByRole("link").map((link) => link.querySelector(".text-title-md")?.textContent);

describe("ExpensesView", () => {
  it("groups expenses by day with day totals and links each row to its details", () => {
    renderView();
    const day = screen.getByRole("region", { name: /18 Nov 2026/ });
    expect(within(day).getByText("₹29,500")).toBeInTheDocument();
    const gate = screen.getByRole("link", { name: /Gate installation/ });
    expect(gate).toHaveAttribute("href", "/expenses/e15");
    expect(gate).toHaveTextContent("Ramesh (Father)");
    expect(gate).toHaveTextContent("UPI");
    expect(gate).toHaveTextContent("Receipt");
  });

  it("shows material purchases with quantity, unit and brand", () => {
    renderView();
    const cement = screen.getByRole("link", { name: /Cement — 10 Bags/ });
    expect(cement).toHaveTextContent("Material");
    expect(cement).toHaveTextContent("UltraTech");
    expect(cement).toHaveTextContent("₹4,500");
  });

  it("filters by type and search", async () => {
    renderView();
    await userEvent.click(screen.getByRole("radio", { name: "Material purchase" }));
    expect(rowTitles()).toHaveLength(6);

    await userEvent.click(screen.getByRole("radio", { name: "All" }));
    await userEvent.type(screen.getByRole("searchbox", { name: "Search expenses" }), "borewell");
    expect(rowTitles()).toEqual(["Borewell drilling"]);
  });

  it("filters by who paid", async () => {
    renderView();
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Payment made by" }), "fm-3");
    expect(rowTitles()).toEqual(["Electrical conduit & switch boxes", "Paint — 20 Litres"]);
  });

  it("shows an empty state that clears the filters", async () => {
    renderView();
    await userEvent.type(screen.getByRole("searchbox", { name: "Search expenses" }), "no such thing");
    expect(screen.getByText("No expenses match these filters")).toBeInTheDocument();

    await userEvent.click(screen.getAllByRole("button", { name: /clear filters/i })[0]!);
    expect(rowTitles().length).toBeGreaterThan(0);
  });

  it("loads more records on request", async () => {
    renderView();
    expect(rowTitles()).toHaveLength(10);
    await userEvent.click(screen.getByRole("button", { name: /load more \(5 more\)/i }));
    expect(rowTitles()).toHaveLength(15);
    expect(screen.queryByRole("button", { name: /load more/i })).not.toBeInTheDocument();
  });
});
