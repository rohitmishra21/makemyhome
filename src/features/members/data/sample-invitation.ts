import type { InvitationPreview, InvitationStatus } from "@/features/members/types";

/**
 * UI-phase placeholder for GET /api/invitations/accept/:token.
 * Replace with the real API call in the backend phase.
 *
 * To review the other states, open /invite/expired, /invite/revoked or /invite/accepted;
 * any other token shows a valid (pending) invitation.
 */
export async function getSampleInvitation(token: string): Promise<InvitationPreview> {
  const status: InvitationStatus = (["expired", "revoked", "accepted"] as const).find(
    (s) => s === token,
  ) ?? "pending";

  return {
    status,
    projectName: "Our Home",
    inviterName: "Rahul Sharma",
    email: "amit@example.com",
    expiresAt: "2026-11-24T10:30:00.000Z",
  };
}
