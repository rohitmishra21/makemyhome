import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ForgotPasswordForm } from "@/features/auth/components/forgot-password-form";

describe("ForgotPasswordForm", () => {
  it("asks for a valid email", async () => {
    render(<ForgotPasswordForm />);

    await userEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    expect(await screen.findByText("Enter a valid email address")).toBeInTheDocument();
    expect(screen.getByLabelText("Email Address")).toHaveAttribute("aria-invalid", "true");
  });

  it("shows the sent confirmation without saying whether the account exists", async () => {
    render(<ForgotPasswordForm />);

    await userEvent.type(screen.getByLabelText("Email Address"), "rahul@example.com");
    await userEvent.click(screen.getByRole("button", { name: /send reset link/i }));

    const heading = await screen.findByRole("heading", { name: /reset link sent/i });
    expect(heading).toHaveFocus();
    expect(
      screen.getByText(/if an account exists for this email, a reset link is on its way/i),
    ).toBeInTheDocument();
    expect(screen.getByText(/the link works for 1 hour/i)).toBeInTheDocument();
  });

  it("goes back to the form to send the link again, keeping the email", async () => {
    render(<ForgotPasswordForm />);

    await userEvent.type(screen.getByLabelText("Email Address"), "rahul@example.com");
    await userEvent.click(screen.getByRole("button", { name: /send reset link/i }));
    await userEvent.click(await screen.findByRole("button", { name: /send the link again/i }));

    expect(screen.getByLabelText("Email Address")).toHaveValue("rahul@example.com");
  });
});
