import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CreateProjectForm } from "@/features/project/components/create-project-form";
import { createProjectSchema } from "@/features/project/schemas/create-project.schema";

describe("CreateProjectForm", () => {
  it("requires a home name", async () => {
    render(<CreateProjectForm />);

    await userEvent.click(screen.getByRole("button", { name: /create project/i }));

    expect(await screen.findByText("Enter a name for your home")).toBeInTheDocument();
    expect(screen.getByLabelText("Home Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("does not require an address", async () => {
    render(<CreateProjectForm />);

    await userEvent.type(screen.getByLabelText("Home Name"), "Our Home");
    await userEvent.click(screen.getByRole("button", { name: /create project/i }));

    expect(screen.queryByText("Enter a name for your home")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Address (optional)")).not.toHaveAttribute("aria-invalid");
  });
});

describe("createProjectSchema", () => {
  it("trims spaces and rejects a name of only spaces", () => {
    expect(createProjectSchema.parse({ name: "  Our Home ", address: " Limbodi, Indore " })).toEqual({
      name: "Our Home",
      address: "Limbodi, Indore",
    });
    expect(createProjectSchema.safeParse({ name: "   ", address: "" }).success).toBe(false);
  });
});
