import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { DailyUpdatesView, PAGE_SIZE } from "@/features/daily-updates/components/daily-updates-view";
import { sampleDailyUpdates } from "@/features/daily-updates/data/sample-daily-updates";
import {
  daysInMonth,
  monthLabel,
  monthStats,
  shiftMonth,
  updatesInMonth,
} from "@/features/daily-updates/lib/daily-updates";
import { sampleDashboard } from "@/features/dashboard/data/sample-dashboard";

let mockToday: string | null = "2026-11-18";
jest.mock("@/lib/use-today", () => ({ useToday: () => mockToday }));

function renderView() {
  render(<DailyUpdatesView updates={sampleDailyUpdates} newestMonth="2026-11" />);
}
const cards = () => screen.getAllByRole("article");

beforeEach(() => {
  mockToday = "2026-11-18";
});

describe("DailyUpdatesView", () => {
  it("opens on this month with its summary, newest first", () => {
    renderView();

    expect(screen.getByText("November 2026")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Updates recorded" })).getByText("8")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Updates recorded" })).getByText("/ 18 days")).toBeInTheDocument();
    expect(within(screen.getByRole("region", { name: "Work entries" })).getByText("17")).toBeInTheDocument();
    expect(cards()).toHaveLength(PAGE_SIZE);
    expect(cards()[0]).toHaveAccessibleName("Daily update 17 Nov 2026");
  });

  it("shows a day's workers, entries, linked tasks, photo, plan and remarks", () => {
    renderView();
    const card = within(cards()[0]!);

    expect(card.getByText("Yesterday")).toBeInTheDocument();
    expect(card.getByText("6 workers")).toBeInTheDocument();
    expect(card.getByText("3 work entries")).toBeInTheDocument();
    expect(card.getByText(/Wall plaster completed/)).toBeInTheDocument();
    expect(card.getByText("Completed")).toBeInTheDocument();
    expect(card.getByText("In progress")).toBeInTheDocument();
    expect(card.getByRole("img", { name: "Bedroom 1 wall plaster" })).toBeInTheDocument();
    expect(card.getByText("+2 photos")).toBeInTheDocument();
    expect(card.getByText("Hall ceiling plaster")).toBeInTheDocument();
    expect(card.getByText(/Water supply stopped/)).toBeInTheDocument();
    expect(card.getByRole("link", { name: "Edit the 17 Nov 2026 update" })).toHaveAttribute(
      "href",
      "/daily-updates/du-1/edit",
    );
  });

  it("matches the Dashboard's latest update", () => {
    renderView();
    const latest = sampleDashboard.latestUpdate!;
    expect(sampleDailyUpdates[0]!.date).toBe(latest.date);
    expect(sampleDailyUpdates[0]!.tomorrowPlan).toBe(latest.tomorrowPlan);
  });

  it("loads more updates in the month", async () => {
    renderView();
    await userEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(cards()).toHaveLength(8);
    expect(screen.queryByRole("button", { name: "Load more" })).not.toBeInTheDocument();
    expect(screen.getByText("Showing 8 of 8 updates in November 2026")).toBeInTheDocument();
  });

  it("moves between months, can't go past this month, and shows an empty month", async () => {
    renderView();
    expect(screen.getByRole("button", { name: "Next month" })).toBeDisabled();

    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("October 2026")).toBeInTheDocument();
    expect(cards()).toHaveLength(3);
    expect(within(screen.getByRole("region", { name: "Updates recorded" })).getByText("/ 31 days")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Previous month" }));
    expect(screen.getByText("No daily updates in September 2026")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    await userEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("November 2026")).toBeInTheDocument();
  });
});

describe("daily update helpers", () => {
  it("shifts months across years and labels them", () => {
    expect(shiftMonth("2026-01", -1)).toBe("2025-12");
    expect(shiftMonth("2026-12", 1)).toBe("2027-01");
    expect(monthLabel("2026-11")).toBe("November 2026");
    expect(daysInMonth("2028-02")).toBe(29);
  });

  it("filters a month newest first and averages workers", () => {
    const nov = updatesInMonth(sampleDailyUpdates, "2026-11");
    expect(nov.map((u) => u.date)).toEqual([...nov.map((u) => u.date)].sort().reverse());
    expect(monthStats(nov, "2026-11", "2026-11-18")).toEqual({ recorded: 8, days: 18, averageWorkers: 6.3, entries: 17 });
    expect(monthStats([], "2026-09", "2026-11-18")).toEqual({ recorded: 0, days: 30, averageWorkers: 0, entries: 0 });
  });

  it("has one update per date and an entry count that matches its entries", () => {
    const dates = sampleDailyUpdates.map((u) => u.date);
    expect(new Set(dates).size).toBe(dates.length);
    for (const u of sampleDailyUpdates) {
      expect(u.entryCount).toBe(u.entries.length);
      expect(u.entries.length).toBeGreaterThan(0);
      expect(u.firstPhoto === null).toBe(u.photoCount === 0);
    }
  });
});
