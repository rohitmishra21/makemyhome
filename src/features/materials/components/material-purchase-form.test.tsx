import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MaterialPurchaseForm } from "@/features/materials/components/material-purchase-form";
import { getMaterialPrefill, getMaterialPurchaseOptions } from "@/features/materials/data/material-purchase-options";
import {
  materialPurchaseSchema,
  parseQuantity,
  purchaseTotalPaise,
  toMaterialPurchasePayload,
  type MaterialPurchaseFormValues,
} from "@/features/materials/schemas/material-purchase.schema";

jest.mock("@/lib/use-today", () => ({ useToday: () => "2026-11-28" }));

const STORAGE_KEY = "makemyhome:last-used:material";
const options = getMaterialPurchaseOptions();

function renderForm(props: Partial<Parameters<typeof MaterialPurchaseForm>[0]> = {}) {
  const onClose = jest.fn();
  render(<MaterialPurchaseForm options={options} variant="page" titleId="t" onClose={onClose} {...props} />);
  return onClose;
}
const material = (name: string) => within(screen.getByRole("radiogroup", { name: "Material" })).getByRole("radio", { name });

async function fillValid() {
  await userEvent.click(material("Cement"));
  await userEvent.type(screen.getByLabelText(/^Quantity/), "10");
  await userEvent.type(screen.getByLabelText(/Material amount/), "4000");
  await userEvent.click(screen.getByRole("radio", { name: /Charged separately/ }));
  await userEvent.type(screen.getByLabelText(/Transportation amount/), "500");
  await userEvent.click(screen.getByRole("radio", { name: "Cash" }));
  await userEvent.click(screen.getByRole("radio", { name: /Rahul/ }));
}

beforeEach(() => window.localStorage.clear());

describe("MaterialPurchaseForm", () => {
  it("starts with today, Construction, and the predefined + custom materials", () => {
    renderForm();
    expect(screen.getByRole("heading", { name: "Add Material Purchase" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Purchase date/)).toHaveValue("2026-11-28");
    expect(screen.getByLabelText(/^Category/)).toHaveValue("Construction");
    expect(material("White Cement")).toBeInTheDocument();
    expect(screen.queryByLabelText(/Transportation amount/)).not.toBeInTheDocument();
  });

  it("fills the usual unit when a material is chosen", async () => {
    renderForm();
    await userEvent.click(material("Steel / Loha"));
    expect(screen.getByLabelText(/^Unit/)).toHaveValue("KG");
    await userEvent.click(material("Sand / Ret"));
    expect(screen.getByLabelText(/^Unit/)).toHaveValue("Trucks");
    expect(material("Sand / Ret")).toHaveAttribute("aria-checked", "true");
  });

  it("lists every required problem when saved empty", async () => {
    const onClose = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Save Purchase" }));
    for (const message of [
      "Choose the material",
      "Enter a quantity like 10 or 1.5",
      "Choose the unit",
      "Enter the material amount, like 4000",
      "Choose how transport was paid",
      "Choose how it was paid",
      "Choose who paid",
    ]) {
      expect(await screen.findByText(message)).toBeInTheDocument();
    }
    expect(onClose).not.toHaveBeenCalled();
  });

  it("adds separate transport to the live total, and needs its amount", async () => {
    renderForm();
    await userEvent.type(screen.getByLabelText(/Material amount/), "4000");
    expect(screen.getByText("₹4,000")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: /Charged separately/ }));
    await userEvent.click(screen.getByRole("button", { name: "Save Purchase" }));
    expect(await screen.findByText("Enter the transport amount, like 500")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Transportation amount/), "500");
    expect(screen.getByText("₹4,500")).toBeInTheDocument();
    expect(screen.getByText("Material + transport")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("radio", { name: /Included in price/ }));
    expect(screen.queryByLabelText(/Transportation amount/)).not.toBeInTheDocument();
    expect(screen.getByText("₹4,000")).toBeInTheDocument();
  });

  it("adds a custom material with its usual unit", async () => {
    renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Add material" }));
    await userEvent.type(screen.getByLabelText("New material name"), "Marble");
    await userEvent.click(screen.getAllByRole("button", { name: "Add material" }).at(-1)!);
    expect(screen.getByText("Choose its usual unit")).toBeInTheDocument();

    await userEvent.selectOptions(screen.getByLabelText("Usual unit"), "Sq Ft");
    await userEvent.click(screen.getAllByRole("button", { name: "Add material" }).at(-1)!);
    expect(material("Marble")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText(/^Unit/)).toHaveValue("Sq Ft");
  });

  it("saves, remembers the payment choices and starts fresh", async () => {
    const onClose = renderForm();
    await fillValid();
    await userEvent.click(screen.getByRole("button", { name: "Save Purchase" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(JSON.parse(window.localStorage.getItem(STORAGE_KEY)!)).toEqual({
      paymentMethod: "cash",
      paidByMemberId: "fm-2",
    });
    expect(screen.getByLabelText(/^Quantity/)).toHaveValue("");
  });

  it("refuses a future date and a zero quantity", async () => {
    renderForm();
    const date = screen.getByLabelText(/Purchase date/);
    await userEvent.clear(date);
    await userEvent.type(date, "2026-12-02");
    await userEvent.type(screen.getByLabelText(/^Quantity/), "0");
    await userEvent.click(screen.getByRole("button", { name: "Save Purchase" }));
    expect(await screen.findByText("The date can't be in the future")).toBeInTheDocument();
    expect(screen.getByText("Quantity must be more than 0")).toBeInTheDocument();
  });

  it("edits a purchase with every saved value", () => {
    renderForm({ mode: "edit", prefill: getMaterialPrefill("e14", "edit")! });
    expect(screen.getByRole("heading", { name: "Edit Material Purchase" })).toBeInTheDocument();
    expect(material("Cement")).toHaveAttribute("aria-checked", "true");
    expect(screen.getByLabelText(/Purchase date/)).toHaveValue("2026-11-18");
    expect(screen.getByLabelText(/^Quantity/)).toHaveValue("10");
    expect(screen.getByLabelText(/Material amount/)).toHaveValue("4000");
    expect(screen.getByLabelText(/Transportation amount/)).toHaveValue("500");
    expect(screen.getByText("₹4,500")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save Changes" })).toBeInTheDocument();
  });
});

describe("material purchase rules", () => {
  it("repeat copies everything but the date; history rows copy what they have", () => {
    const fromExpense = getMaterialPrefill("e14", "repeat")!;
    expect(fromExpense.date).toBeUndefined();
    expect(fromExpense).toMatchObject({ materialName: "Cement", quantity: "10", unit: "Bags", brand: "UltraTech", transportMode: "separate" });

    expect(getMaterialPrefill("c17", "repeat")).toEqual({
      materialName: "Cement",
      quantity: "4",
      unit: "Bags",
      brand: "Mycem",
      materialAmount: "1600",
    });
    expect(getMaterialPrefill("e15", "repeat")).toBeNull(); // a quick expense
    expect(getMaterialPrefill("c17", "edit")).toBeNull(); // history rows are not editable here
  });

  it("builds the API body with transport only when charged separately", () => {
    const values: MaterialPurchaseFormValues = {
      materialName: "Cement",
      date: "2026-11-28",
      quantity: "1.5",
      unit: "Trucks",
      brand: " ",
      materialAmount: "4,000",
      transportMode: "included",
      transportAmount: "500",
      category: "Construction",
      paymentMethod: "upi",
      paidByMemberId: "fm-1",
      requestedByMemberId: "",
      description: "",
    };
    expect(materialPurchaseSchema("2026-11-28").safeParse(values).success).toBe(true);
    expect(toMaterialPurchasePayload(values)).toMatchObject({
      type: "material",
      requestedByMemberId: null,
      description: null,
      material: { name: "Cement", quantity: 1.5, brand: null, materialAmountPaise: 400000, transportMode: "included", transportAmountPaise: 0 },
    });
    expect(purchaseTotalPaise({ ...values, transportMode: "separate" })).toBe(450000);
    expect(parseQuantity("1.555")).toBeNull();
  });
});
