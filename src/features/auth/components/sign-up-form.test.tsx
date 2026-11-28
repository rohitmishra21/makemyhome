import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SignUpForm } from "@/features/auth/components/sign-up-form";
import { signUpSchema } from "@/features/auth/schemas/sign-up.schema";

describe("SignUpForm", () => {
  it("shows validation errors when submitted empty", async () => {
    render(<SignUpForm />);

    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Enter your full name")).toBeInTheDocument();
    expect(screen.getByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(screen.getByLabelText("Full Name")).toHaveAttribute("aria-invalid", "true");
  });

  it("rejects a password shorter than 8 characters", async () => {
    render(<SignUpForm />);

    await userEvent.type(screen.getByLabelText("Full Name"), "Rahul Sharma");
    await userEvent.type(screen.getByLabelText("Email Address"), "rahul@example.com");
    await userEvent.type(screen.getByLabelText("Password"), "short");
    await userEvent.click(screen.getByRole("button", { name: "Create Account" }));

    expect(await screen.findByText("Password must be at least 8 characters")).toBeInTheDocument();
    expect(screen.queryByText("Enter your full name")).not.toBeInTheDocument();
  });

  it("toggles password visibility", async () => {
    render(<SignUpForm />);
    const password = screen.getByLabelText("Password");

    await userEvent.click(screen.getByRole("button", { name: "Show password" }));
    expect(password).toHaveAttribute("type", "text");
  });
});

describe("signUpSchema", () => {
  it("trims the name and lower-cases the email", () => {
    const result = signUpSchema.parse({
      name: "  Rahul Sharma ",
      email: " Rahul@Example.COM ",
      password: "password1",
    });
    expect(result).toEqual({ name: "Rahul Sharma", email: "rahul@example.com", password: "password1" });
  });
});
