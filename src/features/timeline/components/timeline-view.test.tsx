import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { PAGE_SIZE, TimelineView } from "@/features/timeline/components/timeline-view";
import { sampleTaskStages, sampleTimeline } from "@/features/timeline/data/sample-timeline";
import { filterTimeline, groupByDay, timelineHref } from "@/features/timeline/lib/timeline";
import { sampleExpenses } from "@/features/expenses/data/sample-expenses";
import { sampleDailyUpdates } from "@/features/daily-updates/data/sample-daily-updates";
import { sampleStages } from "@/features/progress/data/sample-progress";
import { isValidBusinessDate } from "@/lib/dates";

jest.mock("@/lib/use-today", () => ({ useToday: () => "2026-11-19" }));

function renderView() {
  render(<TimelineView items={sampleTimeline} newestMonth="2026-11" taskStages={sampleTaskStages} />);
}
const dayHeadings = () => screen.getAllByRole("heading", { level: 2 }).map((h) => h.textContent);
const rows = () => screen.getAllByRole("link").filter((a) => a.closest("ol"));

describe("TimelineView", () => {
  it("opens on this month, grouped by day, newest first, with Today/Yesterday", () => {
    renderView();
    expect(screen.getByText("November 2026")).toBeInTheDocument();
    expect(dayHeadings()[0]).toBe("19 Nov 2026ThursdayToday");
    expect(dayHeadings()[1]).toBe("18 Nov 2026WednesdayYesterday");
    expect(rows()).toHaveLength(PAGE_SIZE);
  });

  it("shows what happened, who did it, and opens the original record", () => {
    renderView();
    const cement = screen.getByRole("link", { name: /Cement purchased — 10 Bags, ₹4,500/ });
    expect(cement).toHaveAttribute("href", "/expenses/e14");
    expect(within(cement).getByText("by Rahul")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: /Daily update — 3 areas, 6 workers/ })).toHaveAttribute(
      "href",
      "/daily-updates/du-1/edit",
    );
  });

  it("filters by type and shows tasks with their stage link", async () => {
    renderView();
    await userEvent.click(screen.getByRole("button", { name: "Completed tasks & stages" }));
    expect(screen.getByRole("button", { name: "Completed tasks & stages" })).toHaveAttribute("aria-pressed", "true");
    for (const row of rows()) expect(row.textContent).toMatch(/^(Task|Stage) completed/);
    expect(screen.getByRole("link", { name: /Task completed — Kitchen: Wall plaster/ })).toHaveAttribute(
      "href",
      "/progress/stage-9",
    );
  });

  it("loads more, moves between months and shows all time", async () => {
    renderView();
    const novTotal = filterTimeline(sampleTimeline, { month: "2026-11", filter: "all" }).length;
    await userEvent.click(screen.getByRole("button", { name: "Load more history" }));
    expect(rows()).toHaveLength(Math.min(PAGE_SIZE * 2, novTotal));

    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("October 2026")).toBeInTheDocument();
    for (const h of dayHeadings()) expect(h).toMatch(/Oct 2026/);

    await userEvent.click(screen.getByRole("button", { name: "All time" }));
    expect(screen.getByRole("button", { name: "All time" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(`Showing ${PAGE_SIZE} of ${sampleTimeline.length} events`)).toBeInTheDocument();
  });

  it("says when a month has nothing of a type", async () => {
    renderView();
    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    await userEvent.click(screen.getByRole("button", { name: "Design decisions" }));
    expect(screen.getByText("Nothing recorded in October 2026")).toBeInTheDocument();
  });
});

describe("timeline data and rules", () => {
  it("has one activity per expense and daily update, newest first", () => {
    expect(sampleTimeline.filter((i) => i.entityType === "expense")).toHaveLength(sampleExpenses.length);
    expect(sampleTimeline.filter((i) => i.entityType === "dailyUpdate")).toHaveLength(sampleDailyUpdates.length);
    const dates = sampleTimeline.map((i) => i.date);
    expect(dates).toEqual([...dates].sort().reverse());
    expect(new Set(sampleTimeline.map((i) => i.id)).size).toBe(sampleTimeline.length);
  });

  it("uses only real calendar dates (sample data feeds Progress, Stage Details and here)", () => {
    for (const item of sampleTimeline) expect(isValidBusinessDate(item.date)).toBe(true);
    for (const stage of sampleStages) {
      for (const d of [stage.startDate, stage.completionDate, ...stage.tasks.map((t) => t.completionDate)]) {
        if (d) expect(isValidBusinessDate(d)).toBe(true);
      }
    }
  });

  it("groups by day without reordering items", () => {
    const days = groupByDay(filterTimeline(sampleTimeline, { month: "2026-11", filter: "all" }));
    expect(days.map((d) => d.date)).toEqual([...new Set(days.map((d) => d.date))]);
    expect(days.every((d) => d.items.every((i) => i.date === d.date))).toBe(true);
  });

  it("links every record type", () => {
    const stageOf = (id: string) => sampleTaskStages[id];
    expect(timelineHref({ entityType: "stage", entityId: "stage-6" }, stageOf)).toBe("/progress/stage-6");
    expect(timelineHref({ entityType: "task", entityId: "unknown" }, stageOf)).toBe("/progress");
    expect(timelineHref({ entityType: "design", entityId: "d" }, stageOf)).toBe("/designs");
    expect(timelineHref({ entityType: "professional", entityId: "p" }, stageOf)).toBe("/professionals");
    expect(timelineHref({ entityType: "file", entityId: "f" }, stageOf)).toBe("/documents");
  });
});
