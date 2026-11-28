import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ProgressView } from "@/features/progress/components/progress-view";
import { buildProgress, roomsInUse, stageStatus, taskSummary } from "@/features/progress/lib/build-progress";
import { roomLockReason } from "@/features/progress/components/rooms-dialog";
import { sampleRooms, sampleStages } from "@/features/progress/data/sample-progress";
import { sampleDashboard } from "@/features/dashboard/data/sample-dashboard";
import type { ProgressTask, StageInput } from "@/features/progress/types";

function renderView() {
  render(<ProgressView initialStages={sampleStages} initialRooms={sampleRooms} />);
}
const overall = () => within(screen.getByRole("region", { name: "Overall progress" }));

describe("ProgressView", () => {
  it("shows overall progress, current stage and all 12 stages in order", () => {
    renderView();

    expect(overall().getByText("57%")).toBeInTheDocument();
    expect(overall().getByText("6 / 12")).toBeInTheDocument();
    expect(overall().getByText("Roof Slab")).toBeInTheDocument();

    const rows = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(rows).toHaveLength(12);
    expect(rows[0]).toBe("Plot Purchased");
    expect(rows[6]).toBe("Roof Slab");
  });

  it("matches the Dashboard's overall progress", () => {
    renderView();
    expect(overall().getByText(`${sampleDashboard.progress.overallPercent}%`)).toBeInTheDocument();
  });

  it("shows the current stage's rooms and its task count", () => {
    renderView();
    const current = screen.getByRole("listitem", { current: "step" });
    expect(within(current).getByText(/2 of 5 tasks completed · 1 optional/)).toBeInTheDocument();
    const rooms = within(current).getByRole("list", { name: "Rooms in Roof Slab" });
    expect(within(rooms).getByText("Whole House")).toBeInTheDocument();
    expect(within(rooms).getByText("60%")).toBeInTheDocument();
  });

  it("'Mark completed' on a stage without tasks updates overall progress at once", async () => {
    renderView();
    const toggle = screen.getByRole("switch", { name: "Mark Electrical & Plumbing completed" });
    expect(toggle).toHaveAttribute("aria-checked", "false");

    await userEvent.click(toggle);
    expect(toggle).toHaveAttribute("aria-checked", "true");
    expect(overall().getByText("67%")).toBeInTheDocument();
    expect(overall().getByText("7 / 12")).toBeInTheDocument();

    await userEvent.click(toggle);
    expect(overall().getByText("57%")).toBeInTheDocument();
    // Stages with tasks have no switch — their status comes from the tasks.
    expect(screen.queryByRole("switch", { name: /Roof Slab/ })).not.toBeInTheDocument();
  });

  it("adds a stage at the end, and rejects a duplicate name or a bad weight", async () => {
    renderView();
    await userEvent.click(screen.getByRole("button", { name: "Add stage" }));
    const dialog = screen.getByRole("dialog", { name: "Add stage" });
    const name = within(dialog).getByLabelText(/Stage name/);
    const weight = within(dialog).getByLabelText(/Weight/);
    expect(name).toHaveFocus();

    await userEvent.type(name, "roof slab");
    await userEvent.clear(weight);
    await userEvent.type(weight, "150");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add stage" }));
    expect(await within(dialog).findByText("This stage already exists")).toBeInTheDocument();
    expect(within(dialog).getByText("Enter a whole number from 0 to 100")).toBeInTheDocument();

    await userEvent.clear(name);
    await userEvent.type(name, "Boundary Wall");
    await userEvent.clear(weight);
    await userEvent.type(weight, "5");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add stage" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    const rows = screen.getAllByRole("heading", { level: 3 }).map((h) => h.textContent);
    expect(rows.at(-1)).toBe("Boundary Wall");
    expect(overall().getByText("6 / 13")).toBeInTheDocument();
  });

  it("manages rooms: add, rename, and protects Whole House and rooms with tasks", async () => {
    renderView();
    await userEvent.click(screen.getByRole("button", { name: /Rooms/ }));
    const dialog = screen.getByRole("dialog", { name: "Rooms" });
    expect(within(dialog).getByLabelText("Add a room")).not.toHaveFocus();

    expect(within(dialog).getByRole("button", { name: "Remove Whole House" })).toBeDisabled();
    expect(within(dialog).queryByRole("button", { name: "Rename Whole House" })).not.toBeInTheDocument();
    expect(within(dialog).getByRole("button", { name: "Remove Kitchen" })).toBeDisabled();

    await userEvent.type(within(dialog).getByLabelText("Add a room"), "kitchen");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add" }));
    expect(within(dialog).getByText("This room already exists")).toBeInTheDocument();

    await userEvent.clear(within(dialog).getByLabelText("Add a room"));
    await userEvent.type(within(dialog).getByLabelText("Add a room"), "Pooja Room");
    await userEvent.click(within(dialog).getByRole("button", { name: "Add" }));
    expect(within(dialog).getByText("Pooja Room")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "Rename Pooja Room" }));
    const input = within(dialog).getByLabelText("New name for Pooja Room");
    await userEvent.clear(input);
    await userEvent.type(input, "Mandir{Enter}");
    expect(within(dialog).getByText("Mandir")).toBeInTheDocument();

    await userEvent.click(within(dialog).getByRole("button", { name: "Remove Mandir" }));
    expect(within(dialog).queryByText("Mandir")).not.toBeInTheDocument();

    await userEvent.click(within(dialog).getAllByRole("button", { name: "Close" }).at(-1)!);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});

describe("progress rules", () => {
  const t = (status: ProgressTask["status"], isRequired = true, roomId = "room-0"): StageInput["tasks"][number] => ({
    id: Math.random().toString(36),
    name: "Task",
    status,
    isRequired,
    completionDate: null,
    remarks: null,
    fileCount: 0,
    roomId,
  });
  const stage = (tasks: StageInput["tasks"], status: StageInput["status"] = "not_started"): StageInput => ({
    id: "s",
    name: "S",
    order: 1,
    weight: 10,
    status,
    startDate: null,
    completionDate: null,
    tasks,
  });

  it("works out stage status from the tasks (API Design §9)", () => {
    expect(stageStatus(stage([t("completed"), t("completed"), t("not_started", false)]))).toBe("completed");
    expect(stageStatus(stage([t("completed"), t("not_started")]))).toBe("in_progress");
    expect(stageStatus(stage([t("not_started"), t("in_progress", false)]))).toBe("in_progress");
    expect(stageStatus(stage([t("not_started")]))).toBe("not_started");
    expect(stageStatus(stage([], "completed"))).toBe("completed");
  });

  it("averages only required tasks and ignores optional ones", () => {
    const built = buildProgress([stage([t("completed"), t("in_progress"), t("not_started", false)])], sampleRooms);
    expect(built.stages[0]!.percent).toBe(75);
    expect(built.stages[0]!.rooms[0]!.percent).toBe(75);
    expect(taskSummary(built.stages[0]!)).toEqual({ done: 1, required: 2, optional: 1 });
  });

  it("gives a room with only optional tasks no percentage", () => {
    const built = buildProgress([stage([t("completed"), t("not_started", false, "room-3")])], sampleRooms);
    const kitchen = built.stages[0]!.rooms.find((r) => r.roomId === "room-3")!;
    expect(kitchen.percent).toBeNull();
  });

  it("has no current stage when everything is completed", () => {
    expect(buildProgress([stage([], "completed")], sampleRooms).currentStageId).toBeNull();
  });

  it("knows which rooms are in use and why a room is locked", () => {
    const inUse = roomsInUse(sampleStages);
    expect(inUse.has("room-3")).toBe(true);
    expect(roomLockReason(sampleRooms[0]!, inUse)).toBe("Whole House is always kept");
    expect(roomLockReason({ id: "x", name: "Store", order: 9 }, inUse)).toBeNull();
  });
});
