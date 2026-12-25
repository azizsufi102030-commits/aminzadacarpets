/**
 * AMINZADA CARPETS — Authorized Admin Email Policy
 *
 * Mirrors the server-side Firestore security rules allowlist.
 * Client-side checks improve UX only; all privileged reads/writes
 * are strictly enforced by Firestore Security Rules.
 */

export const ADMIN_EMAIL_ALLOWLIST: readonly string[] = [
  'abdulazizsufi2002@gmail.com',
  'zabiullah.aminyar22@gmail.com',
];

export function isAuthorizedAdminEmail(
  email: string | null | undefined,
  emailVerified: boolean | null | undefined
): boolean {
  if (!email || emailVerified !== true) return false;
  return ADMIN_EMAIL_ALLOWLIST.includes(email.trim().toLowerCase());
}
