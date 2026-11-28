/**
 * Public invitation preview — API Design §5, GET /api/invitations/accept/:token.
 * `status` is calculated by the server; "expired" is derived from expiresAt (§16).
 */
export type InvitationStatus = "pending" | "accepted" | "revoked" | "expired";

export type InvitationPreview = {
  status: InvitationStatus;
  projectName: string;
  inviterName: string;
  email: string;
  /** ISO timestamp. */
  expiresAt: string;
};
