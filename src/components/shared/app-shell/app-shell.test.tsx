import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AppBottomNav } from "@/components/shared/app-shell/app-bottom-nav";
import { AppSidebar } from "@/components/shared/app-shell/app-sidebar";
import { NAV_ITEMS, isActivePath } from "@/components/shared/nav-items";

let mockPathname = "/dashboard";
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname }));

describe("navigation", () => {
  it("has the 10 V1 sections from PRD §15", () => {
    expect(NAV_ITEMS.map((i) => i.label)).toEqual([
      "Dashboard",
      "Expenses",
      "Materials",
      "People & Professionals",
      "Construction Progress",
      "Daily Updates",
      "Timeline",
      "Design Gallery",
      "Photos & Documents",
      "Project Settings",
    ]);
  });

  it("treats sub-pages as part of their section", () => {
    expect(isActivePath("/expenses/123", "/expenses")).toBe(true);
    expect(isActivePath("/expenses-old", "/expenses")).toBe(false);
  });
});

describe("AppSidebar", () => {
  it("marks the current page", () => {
    mockPathname = "/materials";
    render(<AppSidebar project={{ name: "Our Home" }} user={{ name: "Rahul Sharma", role: "owner" }} />);
    expect(screen.getByRole("link", { name: "Materials" })).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("link", { name: "Dashboard" })).not.toHaveAttribute("aria-current");
    expect(screen.getByText("Owner")).toBeInTheDocument();
  });
});

describe("AppBottomNav", () => {
  it("shows four main sections and opens the rest under More", async () => {
    mockPathname = "/dashboard";
    render(<AppBottomNav />);

    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("aria-current", "page");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "More" }));
    const sheet = screen.getByRole("dialog", { name: "More sections" });
    expect(sheet).toHaveTextContent("Project Settings");
    expect(screen.getByRole("button", { name: "More" })).toHaveAttribute("aria-expanded", "true");

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("highlights More when the current page lives under it", () => {
    mockPathname = "/timeline";
    render(<AppBottomNav />);
    expect(screen.getByRole("button", { name: "More" })).toHaveClass("text-primary");
  });
});
