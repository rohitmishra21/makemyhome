import { render, screen } from "@testing-library/react";
import { InvitationCard } from "@/features/members/components/invitation-card";
import type { InvitationPreview } from "@/features/members/types";

const base: InvitationPreview = {
  status: "pending",
  projectName: "Our Home",
  inviterName: "Rahul Sharma",
  email: "amit@example.com",
  expiresAt: "2026-11-24T10:30:00.000Z",
};

describe("InvitationCard", () => {
  it("shows who invited you, to which home, and until when", () => {
    render(<InvitationCard invitation={base} />);

    expect(screen.getByRole("heading", { name: /you're invited to collaborate/i })).toBeInTheDocument();
    expect(screen.getByText(/Rahul Sharma invited you to join/)).toHaveTextContent("Our Home");
    expect(screen.getByText("amit@example.com")).toBeInTheDocument();
    expect(screen.getByText("Valid until 24 Nov 2026")).toBeInTheDocument();
    expect(
      screen.getByText("Sign in with the same email address the invitation was sent to."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /accept & join/i })).toBeInTheDocument();
  });

  it("explains an expired invitation and offers no way to accept it", () => {
    render(<InvitationCard invitation={{ ...base, status: "expired" }} />);

    expect(screen.getByRole("heading", { name: /invitation no longer valid/i })).toBeInTheDocument();
    expect(screen.getByText("Invitation expired")).toBeInTheDocument();
    expect(screen.getByText("Invitations are valid for 7 days.")).toBeInTheDocument();
    expect(screen.getByText(/Ask Rahul Sharma to send you a new invitation/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /accept & join/i })).not.toBeInTheDocument();
  });

  it.each([
    ["revoked", "Invitation cancelled"],
    ["accepted", "Invitation already accepted"],
  ] as const)("shows the %s state", (status, title) => {
    render(<InvitationCard invitation={{ ...base, status }} />);
    expect(screen.getByText(title)).toBeInTheDocument();
  });
});
