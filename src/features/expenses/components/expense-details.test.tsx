import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ExpenseDetails, weekdayOf } from "@/features/expenses/components/expense-details";
import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { sampleProject } from "@/features/project/data/sample-project";

function renderDetails(id: string) {
  const onClose = jest.fn();
  const onDeleted = jest.fn();
  render(
    <ExpenseDetails
      expense={getSampleExpenseDetails(id)!}
      familyMembers={sampleProject.familyMembers}
      variant="page"
      titleId="expense-title"
      onClose={onClose}
      onDeleted={onDeleted}
    />,
  );
  return { onClose, onDeleted };
}

describe("ExpenseDetails", () => {
  it("shows a quick expense with payer, requester, description and receipt", () => {
    renderDetails("e15");

    expect(screen.getByRole("heading", { level: 1, name: "Gate installation" })).toBeInTheDocument();
    expect(screen.getByText("₹25,000")).toBeInTheDocument();
    expect(screen.getByText("18 Nov 2026")).toBeInTheDocument();
    expect(screen.getByText("Wednesday")).toBeInTheDocument();
    expect(screen.getByText("UPI")).toBeInTheDocument();
    expect(screen.getByText("Ramesh Sharma")).toBeInTheDocument();
    expect(screen.getByText("Father")).toBeInTheDocument();
    expect(screen.getByText("Rahul Sharma")).toBeInTheDocument();
    expect(screen.getByText("Main gate fitting with welding")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /receipt\.jpg/ })).toHaveAttribute("target", "_blank");
  });

  it("links Edit and Repeat for a quick expense", () => {
    renderDetails("e15");
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/expenses/e15/edit");
    expect(screen.getByRole("link", { name: "Repeat" })).toHaveAttribute(
      "href",
      "/expenses/new?repeat=e15",
    );
  });

  it("shows the material and transport split for a material purchase", () => {
    renderDetails("e14");
    const section = screen.getByRole("region", { name: /material & transport/i });

    expect(within(section).getByText("10 Bags")).toBeInTheDocument();
    expect(within(section).getByText("UltraTech")).toBeInTheDocument();
    expect(within(section).getByText("₹4,000")).toBeInTheDocument();
    expect(within(section).getByText("Charged separately")).toBeInTheDocument();
    expect(within(section).getByText("₹500")).toBeInTheDocument();
    expect(within(section).getByText("₹4,500")).toBeInTheDocument();
    // Material purchases are edited and repeated in the material purchase form.
    expect(screen.getByRole("link", { name: "Edit" })).toHaveAttribute("href", "/expenses/e14/edit");
    expect(screen.getByRole("link", { name: "Repeat" })).toHaveAttribute("href", "/materials/new?repeat=e14");
  });

  it("says when no one requested it and no bill is attached", () => {
    renderDetails("e4");
    expect(screen.getByText("Not added")).toBeInTheDocument();
    expect(screen.getByText("No bill or receipt attached.")).toBeInTheDocument();
  });

  it("asks before deleting, and Cancel keeps the expense", async () => {
    const { onDeleted } = renderDetails("e15");

    await userEvent.click(screen.getByRole("button", { name: "Delete expense" }));
    const dialog = screen.getByRole("alertdialog", { name: "Delete this expense?" });
    expect(within(dialog).getByText(/moves to Recently Deleted/)).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(onDeleted).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole("button", { name: "Delete expense" }));
    await userEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(onDeleted).toHaveBeenCalledTimes(1);
  });

  it("closes with the × button", async () => {
    const { onClose } = renderDetails("e15");
    await userEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("sample expense details", () => {
  it("returns null for an unknown id", () => {
    expect(getSampleExpenseDetails("nope")).toBeNull();
  });

  it("matches the list: material + transport add up to the total, files match the count", () => {
    for (const item of sampleExpenses) {
      const details = getSampleExpenseDetails(item.id)!;
      expect(details.amountPaise).toBe(item.amountPaise);
      expect(details.files).toHaveLength(item.fileCount);
      if (details.material) {
        const { materialAmountPaise, transportAmountPaise, transportMode } = details.material;
        expect(materialAmountPaise + transportAmountPaise).toBe(details.amountPaise);
        if (transportMode !== "separate") expect(transportAmountPaise).toBe(0);
      }
    }
  });

  it("works out the weekday without a time-zone shift", () => {
    expect(weekdayOf("2026-11-18")).toBe("Wednesday");
    expect(weekdayOf("2026-01-01")).toBe("Thursday");
  });
});
