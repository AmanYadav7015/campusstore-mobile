import assert from 'node:assert/strict';
import { test } from 'node:test';

import { interpretAuthResponse } from '../src/utils/auth-result.ts';

test('A17: a response with a real session is signed in', () => {
  const out = interpretAuthResponse('signin', { data: { user: {}, session: { x: 1 } }, error: null });
  assert.equal(out.kind, 'signed-in');
});

test('A17: signup that returns a user but NO session never counts as signed in', () => {
  const out = interpretAuthResponse('signup', { data: { user: { id: 'u' }, session: null }, error: null });
  assert.equal(out.kind, 'no-session');
  assert.match(out.message, /confirm/i);
});

test('A17: an SDK error (wrong password) surfaces its message and does not sign in', () => {
  const out = interpretAuthResponse('signin', { data: null, error: { message: 'Invalid login credentials' } });
  assert.deepEqual(out, { kind: 'error', message: 'Invalid login credentials' });
});

test('A17: an error wins even if data happens to contain a session', () => {
  const out = interpretAuthResponse('signin', { data: { session: {} }, error: { message: 'nope' } });
  assert.equal(out.kind, 'error');
});

test('A17: sign-in with a user but no session is not signed in', () => {
  assert.equal(interpretAuthResponse('signin', { data: { user: {}, session: null }, error: null }).kind, 'no-session');
});
