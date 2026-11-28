import "server-only";
import { isValidObjectId } from "mongoose";
import { connectDB } from "@/lib/db";
import { errors } from "@/lib/api/errors";
import { Project } from "@/models";

/**
 * The signed-in user's one project (API Design §1: no projectId in URLs —
 * the server finds the project from the session). Throws NO_PROJECT when the
 * user has not created or joined one yet, so the frontend shows "Create Project".
 *
 * The session lookup (`userId` from Auth.js) is added in the authentication phase.
 */
export async function getProjectForUser(userId: string) {
  if (!isValidObjectId(userId)) throw errors.unauthorized();
  await connectDB();
  const project = await Project.findOne({ "members.userId": userId });
  if (!project) throw errors.noProject();
  return project;
}

/** Owner-only actions: inviting, listing/revoking invitations, removing members. */
export function assertOwner(project: { ownerId: unknown }, userId: string): void {
  if (String(project.ownerId) !== userId) {
    throw errors.forbidden("Only the project owner can do this");
  }
}
