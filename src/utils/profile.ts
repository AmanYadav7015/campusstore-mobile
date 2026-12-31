// Display helpers for the profile screen. user_metadata is editable by the user,
// so everything here is for DISPLAY only, never for deciding what someone may do.

export type ProfileView = {
  name: string;
  email: string;
  initials: string;
  memberSince: string;
};

export const FALLBACK_NAME = 'CampusStore student';

export function getDisplayName(metadata: unknown): string {
  const raw = (metadata as { full_name?: unknown } | null | undefined)?.full_name;
  return typeof raw === 'string' && raw.trim().length > 0 ? raw.trim() : FALLBACK_NAME;
}

// "Aman Yadav" → "AY", "aman" → "A", nothing usable → first letter of the email, else "?".
export function getInitials(name: string, email: string): string {
  const words = name === FALLBACK_NAME ? [] : name.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return (words[0][0] + words[words.length - 1][0]).toUpperCase();
  if (words.length === 1) return words[0][0].toUpperCase();
  return email.trim().charAt(0).toUpperCase() || '?';
}

export function formatMemberSince(createdAt: unknown): string {
  if (typeof createdAt !== 'string') return 'Unknown';
  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return 'Unknown';
  return date.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' });
}

type MinimalUser = {
  email?: string | null;
  created_at?: string | null;
  user_metadata?: unknown;
};

export function toProfileView(user: MinimalUser): ProfileView {
  const email = user.email ?? '';
  const name = getDisplayName(user.user_metadata);
  return {
    name,
    email: email || 'No email on file',
    initials: getInitials(name, email),
    memberSince: formatMemberSince(user.created_at),
  };
}

// Two very different failures need two different screens:
//   'network'          → couldn't reach the server → offer Retry (session may be fine)
//   'invalid-session'  → server says the session is missing/expired/rejected → Sign In
export type AuthFailure = 'network' | 'invalid-session';

export function classifyAuthError(error: { name?: string } | null | undefined): AuthFailure {
  return error?.name === 'AuthRetryableFetchError' ? 'network' : 'invalid-session';
}
