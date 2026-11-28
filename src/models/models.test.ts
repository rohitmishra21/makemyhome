/**
 * @jest-environment node
 */
import { Types } from "mongoose";
import { DailyUpdate, Expense, Professional, StoredFile } from "@/models";
import { excludeDeleted, excludeDeletedFromPipeline } from "@/models/shared";

const id = () => new Types.ObjectId();
const record = () => ({ projectId: id(), createdBy: id(), updatedBy: id() });

describe("Expense", () => {
  const base = { ...record(), category: "Construction", date: "2026-11-17", paymentMethod: "cash", paidByMemberId: id() };

  it("calculates a material purchase total = material + separate transport, and sets the title", async () => {
    const expense = new Expense({
      ...base,
      type: "material",
      amountPaise: 1, // ignored — the server calculates it
      material: {
        name: "Cement",
        quantity: 10,
        unit: "Bags",
        materialAmountPaise: 400000,
        transportMode: "separate",
        transportAmountPaise: 50000,
      },
    });
    await expense.validate();
    expect(expense.amountPaise).toBe(450000);
    expect(expense.title).toBe("Cement");
  });

  it("ignores a transport amount when transport is included in the price", async () => {
    const expense = new Expense({
      ...base,
      type: "material",
      material: {
        name: "Gitti",
        quantity: 1.5,
        unit: "Trucks",
        materialAmountPaise: 900000,
        transportMode: "included",
        transportAmountPaise: 50000,
      },
    });
    await expense.validate();
    expect(expense.material?.transportAmountPaise).toBe(0);
    expect(expense.amountPaise).toBe(900000);
  });

  it("requires the transport amount when transport is charged separately", async () => {
    const expense = new Expense({
      ...base,
      type: "material",
      material: { name: "Ret", quantity: 1, unit: "Trucks", materialAmountPaise: 600000, transportMode: "separate" },
    });
    await expect(expense.validate()).rejects.toMatchObject({
      errors: { "material.transportAmountPaise": expect.anything() },
    });
  });

  it("requires a description for a quick expense", async () => {
    const expense = new Expense({ ...base, type: "quick", title: "Gate installation", amountPaise: 2500000 });
    await expect(expense.validate()).rejects.toMatchObject({ errors: { description: expect.anything() } });
  });

  it("rejects money that is not whole paise", async () => {
    const expense = new Expense({ ...base, type: "quick", title: "Gate", description: "Main gate", amountPaise: 10.5 });
    await expect(expense.validate()).rejects.toMatchObject({ errors: { amountPaise: expect.anything() } });
  });

  it("rejects a date that is not YYYY-MM-DD", async () => {
    const expense = new Expense({ ...base, date: "17/11/2026", type: "quick", title: "Gate", description: "x", amountPaise: 100 });
    await expect(expense.validate()).rejects.toMatchObject({ errors: { date: expect.anything() } });
  });
});

describe("DailyUpdate", () => {
  it("needs at least one work entry", async () => {
    const update = new DailyUpdate({ ...record(), date: "2026-11-17", workersPresent: 6, entries: [] });
    await expect(update.validate()).rejects.toMatchObject({ errors: { entries: expect.anything() } });
  });

  it("needs a new status when an entry is linked to a task", async () => {
    const update = new DailyUpdate({
      ...record(),
      date: "2026-11-17",
      workersPresent: 6,
      entries: [{ roomId: id(), description: "Wall plaster", taskId: id() }],
    });
    await expect(update.validate()).rejects.toMatchObject({
      errors: { "entries.0.newStatus": expect.anything() },
    });
  });
});

describe("Professional", () => {
  it("removes spaces and +91 from the mobile number", async () => {
    const p = new Professional({ ...record(), fullName: "Suresh Kumar", profession: "Mistri / Mason", mobile: "+91 98765 43210" });
    await p.validate();
    expect(p.mobile).toBe("9876543210");
  });

  it("rejects a mobile number that is not a valid Indian mobile", async () => {
    const p = new Professional({ ...record(), fullName: "Suresh", profession: "Plumber", mobile: "12345" });
    await expect(p.validate()).rejects.toMatchObject({ errors: { mobile: expect.anything() } });
  });
});

describe("StoredFile", () => {
  const file = { ...record(), storageKey: "k", fileName: "a", folder: "bills" };

  it("allows a PDF up to 25 MB but an image only up to 10 MB", async () => {
    const pdf = new StoredFile({ ...file, mimeType: "application/pdf", sizeBytes: 20 * 1024 * 1024 });
    await expect(pdf.validate()).resolves.toBeUndefined();

    const image = new StoredFile({ ...file, mimeType: "image/jpeg", sizeBytes: 20 * 1024 * 1024 });
    await expect(image.validate()).rejects.toMatchObject({ errors: { sizeBytes: expect.anything() } });
  });

  it("rejects file types that are not allowed", async () => {
    const f = new StoredFile({ ...file, mimeType: "application/zip", sizeBytes: 100 });
    await expect(f.validate()).rejects.toMatchObject({ errors: { mimeType: expect.anything() } });
  });

  it("starts as pending until the upload is confirmed", () => {
    expect(new StoredFile(file).status).toBe("pending");
  });
});

describe("Soft delete", () => {
  it("hides deleted records by default", () => {
    const q = Expense.find({ type: "quick" });
    excludeDeleted(q);
    expect(q.getFilter()).toEqual({ type: "quick", deletedAt: null });
  });

  it("leaves the filter alone when the caller asks for deleted records", () => {
    const trash = Expense.find({ deletedAt: { $ne: null } });
    excludeDeleted(trash);
    expect(trash.getFilter()).toEqual({ deletedAt: { $ne: null } });

    const all = Expense.find({}).setOptions({ withDeleted: true });
    excludeDeleted(all);
    expect(all.getFilter()).toEqual({});
  });

  it("adds a deletedAt match to the start of aggregations", () => {
    const pipeline: Record<string, unknown>[] = [{ $group: { _id: "$category" } }];
    excludeDeletedFromPipeline(pipeline);
    expect(pipeline[0]).toEqual({ $match: { deletedAt: null } });
  });
});
