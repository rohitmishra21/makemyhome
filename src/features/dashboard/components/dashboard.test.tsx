import { render, screen, within } from "@testing-library/react";
import { sampleDashboard } from "@/features/dashboard/data/sample-dashboard";
import { BudgetCard } from "@/features/dashboard/components/budget-card";
import { ContributionsCard } from "@/features/dashboard/components/contributions-card";
import { InvestmentCard } from "@/features/dashboard/components/investment-card";
import { LatestUpdateCard } from "@/features/dashboard/components/latest-update-card";
import { RecentActivityCard } from "@/features/dashboard/components/recent-activity-card";
import { StageProgressCard, stageWindow } from "@/features/dashboard/components/stage-progress-card";
import type { DashboardData } from "@/features/dashboard/types";

const finance = sampleDashboard.finance;

describe("sample dashboard data", () => {
  it("adds up: groups, categories and contributions all equal the total invested", () => {
    const total = finance.totalInvestedPaise;
    const g = finance.groups;
    expect(g.plotPaise + g.constructionPaise + g.finishingPaise).toBe(total);
    expect(finance.categories.reduce((s, c) => s + c.spentPaise, 0)).toBe(total);
    expect(finance.contributions.reduce((s, c) => s + c.amountPaise, 0)).toBe(total);
  });
});

describe("InvestmentCard", () => {
  it("shows the total invested, the budget and the three spending groups", () => {
    render(<InvestmentCard finance={finance} coverPhotoUrl={null} projectName="Our Home" />);
    expect(screen.getByText("₹42,50,000")).toBeInTheDocument();
    expect(screen.getByText("of ₹45,50,000 total budget")).toBeInTheDocument();
    expect(screen.getByText("₹16,00,000")).toBeInTheDocument();
    expect(screen.getByText("₹23,00,000")).toBeInTheDocument();
    expect(screen.getByText("₹3,50,000")).toBeInTheDocument();
    expect(screen.getByText("312 expense records")).toBeInTheDocument();
  });

  it("hides budget figures when no budget is set", () => {
    render(
      <InvestmentCard
        finance={{ ...finance, totalBudgetPaise: null, totalRemainingPaise: null }}
        coverPhotoUrl={null}
        projectName="Our Home"
      />,
    );
    expect(screen.queryByText(/total budget/)).not.toBeInTheDocument();
  });
});

describe("BudgetCard", () => {
  it("shows spent, budget and remaining for budgeted categories, spent only for the rest", () => {
    render(<BudgetCard finance={finance} />);
    const construction = screen.getByText("Construction").closest("li")!;
    expect(within(construction).getByText("Budget: ₹25,00,000")).toBeInTheDocument();
    expect(within(construction).getByText("Remaining: ₹7,00,000")).toBeInTheDocument();
    expect(within(construction).getByText("72%")).toBeInTheDocument();
    expect(screen.getByText("Spent without a budget")).toBeInTheDocument();
    expect(screen.getByText("Electrical").closest("li")).toHaveTextContent("₹2,50,000");
  });

  it("flags a category that is over budget", () => {
    render(
      <BudgetCard
        finance={{
          ...finance,
          categories: [{ category: "Interior", spentPaise: 500000, budgetPaise: 400000, remainingPaise: -100000 }],
        }}
      />,
    );
    expect(screen.getByText("Over by ₹1,000")).toBeInTheDocument();
  });

  it("explains that budgets are optional when none are set", () => {
    render(
      <BudgetCard
        finance={{ ...finance, categories: [], totalBudgetPaise: null, totalRemainingPaise: null }}
      />,
    );
    expect(screen.getByText(/No budget set yet/)).toBeInTheDocument();
  });
});

describe("ContributionsCard", () => {
  it("lists each family member with amount and share", () => {
    render(<ContributionsCard finance={finance} />);
    const ramesh = screen.getByText("Ramesh Sharma").closest("li")!;
    expect(ramesh).toHaveTextContent("₹30,00,000");
    expect(ramesh).toHaveTextContent("71%");
  });
});

describe("StageProgressCard", () => {
  const stages = sampleDashboard.progress.stages;

  it("shows a window of 6 stages around the current one", () => {
    expect(stageWindow(stages, 6)).toEqual([4, 5, 6, 7, 8, 9]);
    expect(stageWindow(stages, 0)).toEqual([0, 1, 2, 3, 4, 5]);
    expect(stageWindow(stages, 11)).toEqual([6, 7, 8, 9, 10, 11]);
    expect(stageWindow(stages, -1)).toEqual([6, 7, 8, 9, 10, 11]);
  });

  it("names the current stage and marks it as the current step", () => {
    render(<StageProgressCard progress={sampleDashboard.progress} />);
    expect(screen.getByRole("heading", { name: "Stage 7: Roof Slab" })).toBeInTheDocument();
    expect(screen.getByText("In progress · 60%")).toBeInTheDocument();
    expect(screen.getByText("Roof Slab").closest("li")).toHaveAttribute("aria-current", "step");
    expect(screen.getByRole("link", { name: /view all 12 stages/i })).toHaveAttribute("href", "/progress");
  });
});

describe("empty states", () => {
  it("handles a new project with no updates and no activity", () => {
    const empty: DashboardData["recentActivity"] = [];
    render(
      <>
        <LatestUpdateCard update={null} />
        <RecentActivityCard activity={empty} />
      </>,
    );
    expect(screen.getByText(/No daily updates yet/)).toBeInTheDocument();
    expect(screen.getByText(/Nothing yet/)).toBeInTheDocument();
  });
});
