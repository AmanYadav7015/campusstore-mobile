import type { AuthMode } from './auth-validation';

// The shape both signUp and signInWithPassword resolve with, reduced to what we
// look at. A `user` and a `session` are NOT the same thing: signUp can return a
// user with `session: null` (e.g. email confirmation is on), and that person
// must not be treated as signed in.
export type AuthResponse = {
  data: { user?: unknown; session?: unknown } | null;
  error: { message: string } | null;
};

export type AuthOutcome =
  | { kind: 'signed-in' }
  | { kind: 'no-session'; message: string }
  | { kind: 'error'; message: string };

export const NETWORK_ERROR_MESSAGE = 'Network request failed. Check your connection and try again.';

export function interpretAuthResponse(mode: AuthMode, response: AuthResponse): AuthOutcome {
  if (response.error) return { kind: 'error', message: response.error.message };

  // Only a real session counts as signed in.
  if (response.data?.session) return { kind: 'signed-in' };

  return {
    kind: 'no-session',
    message:
      mode === 'signup'
        ? 'Account created, but no session was started. If email confirmation is on, confirm your email and then sign in.'
        : 'Sign-in did not return a session. Please try again.',
  };
}
