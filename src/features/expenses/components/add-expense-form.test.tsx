import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AddExpenseForm } from "@/features/expenses/components/add-expense-form";
import {
  EMPTY_QUICK_EXPENSE,
  parseRupees,
  toCreateExpensePayload,
  toQuickExpenseFormValues,
} from "@/features/expenses/schemas/quick-expense.schema";
import { checkUploadFile } from "@/lib/file-rules";
import { EXPENSE_CATEGORIES } from "@/lib/constants";
import { sampleProject } from "@/features/project/data/sample-project";
import { getSampleExpenseDetails } from "@/features/expenses/data/sample-expense-details";

const STORAGE_KEY = "makemyhome:last-used:expense";

function renderForm(onClose = jest.fn()) {
  render(
    <AddExpenseForm
      categories={[...EXPENSE_CATEGORIES]}
      familyMembers={sampleProject.familyMembers}
      onClose={onClose}
      variant="page"
      titleId="add-expense-title"
    />,
  );
  return onClose;
}

async function fillValidForm() {
  await userEvent.type(screen.getByLabelText(/expense title/i), "Gate installation");
  await userEvent.type(screen.getByLabelText(/amount/i), "25,000");
  await userEvent.click(screen.getByRole("radio", { name: "Construction" }));
  await userEvent.click(screen.getByRole("radio", { name: "UPI" }));
  await userEvent.click(screen.getByRole("radio", { name: /Ramesh/ }));
  await userEvent.type(screen.getByLabelText(/description/i), "Main gate fitting with welding");
}

beforeEach(() => window.localStorage.clear());

describe("AddExpenseForm", () => {
  it("lists every required problem when saved empty", async () => {
    const onClose = renderForm();
    await userEvent.clear(screen.getByLabelText(/^date/i));
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));

    for (const message of [
      "Enter a title for this expense",
      "Enter an amount like 2500 or 2500.50",
      "Choose the date",
      "Choose a category",
      "Choose how it was paid",
      "Choose who paid",
      "Enter the reason for this expense",
    ]) {
      expect(await screen.findByText(message)).toBeInTheDocument();
    }
    expect(onClose).not.toHaveBeenCalled();
  });

  it("defaults the date to today and offers the five payment methods", () => {
    renderForm();
    expect(screen.getByLabelText(/^date/i)).not.toHaveValue("");
    for (const m of ["Cash", "UPI", "Bank Transfer", "Cheque", "Other"]) {
      expect(screen.getByRole("radio", { name: m })).toBeInTheDocument();
    }
  });

  it("saves a valid expense, remembers the choices and closes", async () => {
    const onClose = renderForm();
    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toEqual({
      category: "Construction",
      paymentMethod: "upi",
      paidByMemberId: "fm-1",
    });
  });

  it("pre-selects the last-used category, payment method and payer", () => {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ category: "Registry", paymentMethod: "cheque", paidByMemberId: "fm-3" }),
    );
    renderForm();
    expect(screen.getByRole("radio", { name: "Registry" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Cheque" })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Priya/ })).toBeChecked();
  });

  it("ignores remembered values that are no longer valid", () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ category: "Deleted", paidByMemberId: "gone" }));
    renderForm();
    expect(screen.queryByRole("radio", { checked: true })).not.toBeInTheDocument();
  });

  it("starts the next entry fresh after saving, keeping only the remembered choices", async () => {
    renderForm();
    await fillValidForm();
    await userEvent.click(screen.getByRole("button", { name: /save expense/i }));
    expect(screen.getByLabelText(/expense title/i)).toHaveValue("");
    expect(screen.getByLabelText(/amount/i)).toHaveValue("");
    expect(screen.getByRole("radio", { name: "Construction" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "UPI" })).toBeChecked();
  });

  it("clears the form on Cancel", async () => {
    const onClose = renderForm();
    await userEvent.type(screen.getByLabelText(/expense title/i), "Half typed");
    await userEvent.click(screen.getByRole("button", { name: "Cancel" }));
    expect(onClose).toHaveBeenCalled();
    expect(screen.getByLabelText(/expense title/i)).toHaveValue("");
  });

  it("adds a new category and selects it", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: /new/i }));
    await userEvent.type(screen.getByLabelText("New category name"), "Borewell{Enter}");
    expect(screen.getByRole("radio", { name: "Borewell" })).toBeChecked();
  });

  it("accepts a receipt photo and rejects files that are too large", async () => {
    renderForm();
    const input = screen.getByLabelText("Receipt or bill photo");

    const big = new File(["x"], "huge.jpg", { type: "image/jpeg" });
    Object.defineProperty(big, "size", { value: 11 * 1024 * 1024 });
    await userEvent.upload(input, big);
    expect(screen.getByText("Photos can be up to 10 MB.")).toBeInTheDocument();

    await userEvent.upload(input, new File(["bill"], "bill.pdf", { type: "application/pdf" }));
    expect(screen.getByText("bill.pdf")).toBeInTheDocument();
    expect(screen.getByText("1 file ready")).toBeInTheDocument();
  });
});

describe("amounts and payload", () => {
  it("parses rupee amounts with commas and paise", () => {
    expect(parseRupees("25,000")).toBe(25000);
    expect(parseRupees("₹ 2500.50")).toBe(2500.5);
    expect(parseRupees("12.345")).toBeNull();
    expect(parseRupees("abc")).toBeNull();
  });

  it("builds the POST /api/expenses body in whole paise", () => {
    expect(
      toCreateExpensePayload({
        ...EMPTY_QUICK_EXPENSE,
        title: " Gate installation ",
        amount: "25,000.50",
        date: "2026-11-18",
        category: "Construction",
        paymentMethod: "upi",
        paidByMemberId: "fm-1",
        description: "Main gate",
      }),
    ).toEqual({
      type: "quick",
      title: "Gate installation",
      description: "Main gate",
      category: "Construction",
      date: "2026-11-18",
      amountPaise: 2500050,
      paymentMethod: "upi",
      paidByMemberId: "fm-1",
      requestedByMemberId: null,
      fileIds: [],
    });
  });

  it("checks upload types", () => {
    expect(checkUploadFile({ type: "application/zip", size: 10, name: "a.zip" })).toMatch(/photo/);
    expect(checkUploadFile({ type: "", size: 10, name: "IMG_1.HEIC" })).toBeNull();
  });
});

describe("AddExpenseForm — edit and repeat", () => {
  const expense = getSampleExpenseDetails("e15")!;

  function renderWith(mode: "add" | "edit", purpose: "edit" | "repeat") {
    const onClose = jest.fn();
    render(
      <AddExpenseForm
        categories={[...EXPENSE_CATEGORIES]}
        familyMembers={sampleProject.familyMembers}
        onClose={onClose}
        variant="page"
        titleId="expense-form-title"
        mode={mode}
        prefill={toQuickExpenseFormValues(expense, purpose)}
      />,
    );
    return onClose;
  }

  it("edit: starts with every saved value and saves without changing remembered choices", async () => {
    const onClose = renderWith("edit", "edit");

    expect(screen.getByRole("heading", { name: "Edit Expense" })).toBeInTheDocument();
    expect(screen.getByLabelText(/expense title/i)).toHaveValue("Gate installation");
    expect(screen.getByLabelText(/amount/i)).toHaveValue("25000");
    expect(screen.getByLabelText(/^date/i)).toHaveValue("2026-11-18");
    expect(screen.getByRole("radio", { name: "UPI" })).toBeChecked();
    expect(screen.getByRole("radio", { name: /Ramesh/ })).toBeChecked();

    await userEvent.click(screen.getByRole("button", { name: "Save Changes" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("repeat: copies the expense but not its date", () => {
    renderWith("add", "repeat");

    expect(screen.getByRole("heading", { name: "Add Expense" })).toBeInTheDocument();
    expect(screen.getByLabelText(/expense title/i)).toHaveValue("Gate installation");
    expect(screen.getByLabelText(/^date/i)).not.toHaveValue("2026-11-18");
  });

  it("maps a saved expense to form values", () => {
    expect(toQuickExpenseFormValues(expense, "repeat")).toEqual({
      title: "Gate installation",
      description: "Main gate fitting with welding",
      category: "Construction",
      amount: "25000",
      paymentMethod: "upi",
      paidByMemberId: "fm-1",
      requestedByMemberId: "fm-2",
    });
    expect(toQuickExpenseFormValues(expense, "edit").date).toBe("2026-11-18");
  });
});
