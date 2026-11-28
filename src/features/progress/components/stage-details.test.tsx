import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { StageDetailsView } from "@/features/progress/components/stage-details-view";
import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";
import { sampleTaskPhotos } from "@/features/progress/data/sample-task-photos";
import { completionDateError, withStatus } from "@/features/progress/lib/task-rules";
import { checkPhotoFile } from "@/lib/file-rules";

jest.mock("@/lib/use-today", () => ({ useToday: () => "2026-11-28" }));

const plastering = sampleStages.find((s) => s.name === "Plastering & Flooring")!;

function renderStage(stage = plastering) {
  const photos = Object.fromEntries(
    stage.tasks.filter((t) => sampleTaskPhotos[t.id]).map((t) => [t.id, sampleTaskPhotos[t.id]!]),
  );
  render(<StageDetailsView stage={stage} rooms={sampleRooms} photos={photos} />);
}
const summary = () => within(screen.getByRole("region", { name: "Stage summary" }));
const room = (name: string) => screen.getByRole("region", { name });

describe("StageDetailsView", () => {
  it("shows the stage, its progress and the rooms in order (Stitch example)", () => {
    renderStage();

    expect(summary().getByRole("heading", { level: 1, name: "Plastering & Flooring" })).toBeInTheDocument();
    expect(summary().getByText("50%")).toBeInTheDocument();
    expect(summary().getByText(/Started 10 Nov 2026/)).toBeInTheDocument();
    const rooms = screen.getAllByRole("button", { expanded: false }).concat(screen.getAllByRole("button", { expanded: true }));
    expect(rooms).toHaveLength(4);
    expect(within(room("Bedroom 1")).getByText("75%")).toBeInTheDocument();
    expect(within(room("Kitchen")).getByText("50%")).toBeInTheDocument();
    expect(within(room("Hall")).getByText("0%")).toBeInTheDocument();
    expect(within(room("Whole House")).getByText("100%")).toBeInTheDocument();
  });

  it("opens the first room and toggles others", async () => {
    renderStage();
    expect(within(room("Bedroom 1")).getByText("Wall plaster")).toBeInTheDocument();
    expect(within(room("Kitchen")).queryByText("Wall plaster")).not.toBeInTheDocument();

    await userEvent.click(within(room("Hall")).getByRole("button", { expanded: false }));
    expect(within(room("Hall")).getByText("Italian marble laying")).toBeInTheDocument();
    expect(within(room("Hall")).getByText("Optional")).toBeInTheDocument();
  });

  it("changing a task's status updates the room and stage at once, with today's date", async () => {
    renderStage();
    const b1 = room("Bedroom 1");
    const ceiling = within(b1).getByRole("radiogroup", { name: "Status of Ceiling plaster" });

    await userEvent.click(within(ceiling).getByRole("radio", { name: "Completed" }));
    expect(within(b1).getByText("100%")).toBeInTheDocument();
    expect(within(b1).getByText("Completed 28 Nov 2026")).toBeInTheDocument();
    expect(summary().getByText("57%")).toBeInTheDocument();

    await userEvent.click(within(ceiling).getByRole("radio", { name: "Not started" }));
    expect(within(b1).getByText("50%")).toBeInTheDocument();
    expect(summary().getByText("43%")).toBeInTheDocument();
  });

  it("the status control works with arrow keys", async () => {
    renderStage();
    const group = within(room("Bedroom 1")).getByRole("radiogroup", { name: "Status of Ceiling plaster" });
    within(group).getByRole("radio", { name: "In progress" }).focus();
    await userEvent.keyboard("{ArrowRight}");
    expect(within(group).getByRole("radio", { name: "Completed" })).toHaveAttribute("aria-checked", "true");
  });

  it("task panel: edits remarks, date and optional flag, and rejects a future date", async () => {
    renderStage();
    await userEvent.click(within(room("Bedroom 1")).getByRole("button", { name: /Wall plaster/ }));
    const panel = screen.getByRole("dialog", { name: "Wall plaster" });

    expect(within(panel).getByText("Bedroom 1")).toBeInTheDocument();
    expect(within(panel).getByLabelText("Completion date")).toHaveValue("2026-11-17");
    expect(within(panel).getAllByRole("img")).toHaveLength(2);

    const date = within(panel).getByLabelText("Completion date");
    await userEvent.clear(date);
    await userEvent.type(date, "2026-12-05");
    await userEvent.click(within(panel).getByRole("button", { name: "Save changes" }));
    expect(within(panel).getByText("The completion date can't be in the future")).toBeInTheDocument();

    await userEvent.clear(date);
    await userEvent.type(date, "2026-11-16");
    const remarks = within(panel).getByLabelText(/Remarks/);
    await userEvent.clear(remarks);
    await userEvent.type(remarks, "Second coat done");
    await userEvent.click(within(panel).getByRole("button", { name: "Remove wall-plaster-1.jpg" }));
    await userEvent.click(within(panel).getByText("Edit task"));
    await userEvent.click(within(panel).getByRole("checkbox", { name: /Optional task/ }));
    await userEvent.click(within(panel).getByRole("button", { name: "Save changes" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const b1 = room("Bedroom 1");
    expect(within(b1).getByText("Completed 16 Nov 2026")).toBeInTheDocument();
    expect(within(b1).getByText("Second coat done")).toBeInTheDocument();
    expect(within(b1).getByText("1 photo")).toBeInTheDocument();
    // Wall plaster is now optional, so only Ceiling plaster (in progress) counts.
    expect(within(b1).getByText("50%")).toBeInTheDocument();
  });

  it("task panel: a duplicate name in the same room opens Edit task with the message", async () => {
    renderStage();
    await userEvent.click(within(room("Bedroom 1")).getByRole("button", { name: /Wall plaster/ }));
    const panel = screen.getByRole("dialog", { name: "Wall plaster" });
    await userEvent.click(within(panel).getByText("Edit task"));
    const name = within(panel).getByLabelText("Task name");
    await userEvent.clear(name);
    await userEvent.type(name, "ceiling plaster");
    await userEvent.click(within(panel).getByRole("button", { name: "Save changes" }));
    expect(within(panel).getByText("This task already exists")).toBeVisible();
  });

  it("adds a task to a room, opening that room", async () => {
    renderStage();
    await userEvent.click(screen.getByRole("button", { name: "Add task" }));
    const dialog = screen.getByRole("dialog", { name: "Add task" });
    expect(within(dialog).getByLabelText(/Task name/)).toHaveFocus();

    await userEvent.selectOptions(within(dialog).getByLabelText(/Room/), "Kitchen");
    await userEvent.type(within(dialog).getByLabelText(/Task name/), "wall plaster");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add task" }));
    expect(within(dialog).getByText("This task already exists")).toBeInTheDocument();

    await userEvent.clear(within(dialog).getByLabelText(/Task name/));
    await userEvent.type(within(dialog).getByLabelText(/Task name/), "Floor tiles");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add task" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const kitchen = room("Kitchen");
    expect(within(kitchen).getByText("Floor tiles")).toBeInTheDocument();
    expect(within(kitchen).getByText("33%")).toBeInTheDocument();
  });

  it("shows an empty state for a stage without tasks", () => {
    renderStage(sampleStages.find((s) => s.name === "Interior Work")!);
    expect(screen.getByText("No tasks in this stage yet")).toBeInTheDocument();
  });
});

describe("task rules", () => {
  it("fills today's date on Completed, keeps an earlier date, and clears it when moved back", () => {
    const t = { status: "in_progress" as const, completionDate: null };
    expect(withStatus(t, "completed", "2026-11-28").completionDate).toBe("2026-11-28");
    expect(withStatus({ status: "completed" as const, completionDate: "2026-11-01" }, "completed", "2026-11-28").completionDate).toBe("2026-11-01");
    expect(withStatus({ status: "completed" as const, completionDate: "2026-11-01" }, "in_progress", "2026-11-28").completionDate).toBeNull();
  });

  it("checks the completion date", () => {
    expect(completionDateError("2026-11-28", "2026-11-28")).toBeNull();
    expect(completionDateError("2026-11-29", "2026-11-28")).toMatch(/future/);
    expect(completionDateError("", "2026-11-28")).toMatch(/Choose/);
  });

  it("accepts photos only", () => {
    expect(checkPhotoFile({ type: "image/jpeg", size: 1000, name: "a.jpg" })).toBeNull();
    expect(checkPhotoFile({ type: "application/pdf", size: 1000, name: "a.pdf" })).toMatch(/photo/);
    expect(checkPhotoFile({ type: "text/plain", size: 10, name: "a.txt" })).toBe("Use a photo (JPG, PNG, WEBP, HEIC).");
  });
});
