import { render, screen } from "@testing-library/react";
import { PagePlaceholder } from "@/components/shared/page-placeholder";

// Smoke test: proves Jest + React Testing Library + path aliases are wired up.
describe("PagePlaceholder", () => {
  it("renders the module title and description", () => {
    render(<PagePlaceholder title="Expenses" description="Quick expense records" />);

    expect(screen.getByRole("heading", { name: "Expenses" })).toBeInTheDocument();
    expect(screen.getByText("Quick expense records")).toBeInTheDocument();
  });
});
