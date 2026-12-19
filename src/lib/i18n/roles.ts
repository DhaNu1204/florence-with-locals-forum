import type { Messages } from "./messages/en";

/** Translated role badge text ("admin", "moderator", ...). */
export function roleLabel(role: string, t: Messages): string {
  if (
    role === "admin" ||
    role === "moderator" ||
    role === "guide" ||
    role === "member"
  ) {
    return t.roles[role];
  }
  return role;
}
