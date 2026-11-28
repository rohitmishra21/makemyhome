import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DailyUpdateForm } from "@/features/daily-updates/components/daily-update-form";
import { getDailyUpdateForEdit, getDailyUpdateOptions } from "@/features/daily-updates/data/daily-update-options";
import {
  dailyUpdateSchema,
  toDailyUpdatePayload,
  type DailyUpdateFormValues,
} from "@/features/daily-updates/schemas/daily-update.schema";

jest.mock("@/lib/use-today", () => ({ useToday: () => "2026-11-28" }));

const options = getDailyUpdateOptions();

function renderForm(props: Partial<Parameters<typeof DailyUpdateForm>[0]> = {}) {
  const onClose = jest.fn();
  render(<DailyUpdateForm options={options} variant="page" titleId="t" onClose={onClose} {...props} />);
  return onClose;
}
const entry = (n: number) => screen.getAllByRole("listitem").filter((li) => li.textContent?.startsWith(`Entry ${n}`))[0]!;

describe("DailyUpdateForm", () => {
  it("starts with today's date, 0 workers and one empty entry", () => {
    renderForm();
    expect(screen.getByRole("heading", { name: "Add Daily Update" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Update date/)).toHaveValue("2026-11-28");
    expect(screen.getByLabelText(/Workers present/)).toHaveValue("0");
    expect(screen.getByText("One update per date.")).toBeInTheDocument();
    expect(within(entry(1)).getByRole("button", { name: "Remove entry 1" })).toBeDisabled();
  });

  it("lists every problem when saved empty", async () => {
    const onClose = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "Save Update" }));
    expect(await screen.findByText("Choose the room or area")).toBeInTheDocument();
    expect(screen.getByText("Describe the work done")).toBeInTheDocument();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("refuses a date that already has an update, and a future date", async () => {
    renderForm();
    const date = screen.getByLabelText(/Update date/);
    await userEvent.clear(date);
    await userEvent.type(date, "2026-11-17");
    await userEvent.click(screen.getByRole("button", { name: "Save Update" }));
    expect(await screen.findByText(/already an update for this date/)).toBeInTheDocument();

    await userEvent.clear(date);
    await userEvent.type(date, "2026-12-01");
    await userEvent.click(screen.getByRole("button", { name: "Save Update" }));
    expect(await screen.findByText("The date can't be in the future")).toBeInTheDocument();
  });

  it("steps workers with − and +, never below 0", async () => {
    renderForm();
    const workers = screen.getByLabelText(/Workers present/);
    expect(screen.getByRole("button", { name: "One worker fewer" })).toBeDisabled();
    for (let i = 0; i < 6; i++) await userEvent.click(screen.getByRole("button", { name: "One more worker" }));
    expect(workers).toHaveValue("6");
    await userEvent.click(screen.getByRole("button", { name: "One worker fewer" }));
    expect(workers).toHaveValue("5");
  });

  it("links a task in the chosen room and needs its new status", async () => {
    renderForm();
    const first = within(entry(1));
    expect(first.getByLabelText(/Link to task/)).toBeDisabled();

    await userEvent.selectOptions(first.getByLabelText(/Room \/ Area/), "Bedroom 1");
    await userEvent.type(first.getByLabelText(/Work description/), "Ceiling plaster finished");
    const task = first.getByLabelText(/Link to task/);
    const labels = within(task).getAllByRole("option").map((o) => o.textContent);
    expect(labels).toEqual(["No task", "Plastering & Flooring → Ceiling plaster"]);

    const ceiling = within(task).getByRole("option", { name: "Plastering & Flooring → Ceiling plaster" });
    await userEvent.selectOptions(task, (ceiling as HTMLOptionElement).value);
    await userEvent.click(screen.getByRole("button", { name: "Save Update" }));
    expect(await screen.findByText("Choose the task's new status")).toBeInTheDocument();

    await userEvent.click(first.getByRole("radio", { name: /Completed/ }));
    // Changing the room clears the link.
    await userEvent.selectOptions(first.getByLabelText(/Room \/ Area/), "Kitchen");
    expect(first.getByLabelText(/Link to task/)).toHaveValue("");
    expect(first.queryByRole("radio", { name: /Completed/ })).not.toBeInTheDocument();
  });

  it("adds and removes areas, then saves", async () => {
    const onClose = renderForm();
    await userEvent.click(screen.getByRole("button", { name: "One more worker" }));
    await userEvent.selectOptions(within(entry(1)).getByLabelText(/Room \/ Area/), "Hall");
    await userEvent.type(within(entry(1)).getByLabelText(/Work description/), "Brickwork completed");

    await userEvent.click(screen.getByRole("button", { name: "Add another area" }));
    expect(screen.getByText("2 areas")).toBeInTheDocument();
    await userEvent.selectOptions(within(entry(2)).getByLabelText(/Room \/ Area/), "Kitchen");
    await userEvent.type(within(entry(2)).getByLabelText(/Work description/), "Material unloaded");
    await userEvent.click(screen.getByRole("button", { name: "Add another area" }));
    await userEvent.click(within(entry(3)).getByRole("button", { name: "Remove entry 3" }));
    expect(screen.getByText("2 areas")).toBeInTheDocument();

    await userEvent.type(screen.getByLabelText(/Tomorrow's planned work/), "Hall ceiling plaster");
    await userEvent.click(screen.getByRole("button", { name: "Save Update" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("rejects a PDF as a photo and accepts an image", async () => {
    renderForm();
    global.URL.createObjectURL = jest.fn(() => "blob:photo");
    const input = screen.getByLabelText("Add photos");
    await userEvent.upload(input, new File(["x"], "bill.pdf", { type: "application/pdf" }), { applyAccept: false });
    expect(screen.getByText("Use a photo (JPG, PNG, WEBP, HEIC).")).toBeInTheDocument();
    await userEvent.upload(input, new File(["x"], "site.jpg", { type: "image/jpeg" }));
    expect(screen.getByRole("img", { name: "site.jpg" })).toBeInTheDocument();
  });

  it("edits an update: keeps its own date and shows tasks it already moved", () => {
    const update = getDailyUpdateForEdit("du-1")!;
    renderForm({ mode: "edit", initial: update.values });

    expect(screen.getByRole("heading", { name: "Edit Daily Update" })).toBeInTheDocument();
    expect(screen.getByLabelText(/Update date/)).toHaveValue("2026-11-17");
    expect(screen.getByLabelText(/Workers present/)).toHaveValue("6");
    expect(within(entry(1)).getByText(/Task already updated: Wall plaster → Completed/)).toBeInTheDocument();
    expect(within(entry(3)).getByLabelText(/Room \/ Area/)).toHaveValue("room-4");
    expect(screen.getByRole("button", { name: "Save Changes" })).toBeInTheDocument();
  });
});

describe("daily update rules", () => {
  const valid: DailyUpdateFormValues = {
    date: "2026-11-28",
    workersPresent: "6",
    entries: [
      { roomId: "room-1", description: " Ceiling plaster finished ", taskId: "task-x", newStatus: "completed" },
      { roomId: "room-3", description: "Site cleaned", taskId: "", newStatus: "" },
    ],
    tomorrowPlan: "  ",
    remarks: "Water stopped",
  };
  const schema = dailyUpdateSchema({ today: "2026-11-28", takenDates: ["2026-11-17"] });

  it("accepts a valid update and builds the API body", () => {
    expect(schema.safeParse(valid).success).toBe(true);
    expect(toDailyUpdatePayload(valid, ["f1"])).toEqual({
      date: "2026-11-28",
      workersPresent: 6,
      entries: [
        { roomId: "room-1", description: "Ceiling plaster finished", taskId: "task-x", newStatus: "completed" },
        { roomId: "room-3", description: "Site cleaned" },
      ],
      tomorrowPlan: null,
      remarks: "Water stopped",
      fileIds: ["f1"],
    });
  });

  it("needs at least one entry and a whole number of workers", () => {
    expect(schema.safeParse({ ...valid, entries: [] }).success).toBe(false);
    expect(schema.safeParse({ ...valid, workersPresent: "-1" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, workersPresent: "2.5" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, workersPresent: "0" }).success).toBe(true);
  });

  it("only offers tasks that are not completed", () => {
    expect(options.tasks.some((t) => t.label.endsWith("Wall plaster") && t.roomId === "room-1")).toBe(false);
    expect(options.tasks.some((t) => t.label === "Roof Slab → Concrete casting")).toBe(true);
  });
});
