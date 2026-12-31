import assert from 'node:assert/strict';
import { test } from 'node:test';

import { classifyAuthError, formatMemberSince, getDisplayName, getInitials, toProfileView } from '../src/utils/profile.ts';

test('A18: full name comes from user_metadata.full_name, trimmed', () => {
  assert.equal(getDisplayName({ full_name: '  Aman Yadav ' }), 'Aman Yadav');
});

test('A18: missing, blank or non-string metadata falls back safely', () => {
  for (const meta of [undefined, null, {}, { full_name: '' }, { full_name: '   ' }, { full_name: 42 }]) {
    assert.equal(getDisplayName(meta), 'CampusStore student');
  }
});

test('A18: initials', () => {
  assert.equal(getInitials('Aman Yadav', 'a@b.co'), 'AY');
  assert.equal(getInitials('aman', 'a@b.co'), 'A');
  assert.equal(getInitials('Mary Jane Watson', 'a@b.co'), 'MW');
  assert.equal(getInitials('CampusStore student', 'zed@b.co'), 'Z');
  assert.equal(getInitials('CampusStore student', ''), '?');
});

test('A18: missing or garbage creation date is handled', () => {
  assert.equal(formatMemberSince(undefined), 'Unknown');
  assert.equal(formatMemberSince('not a date'), 'Unknown');
  assert.match(formatMemberSince('2026-12-30T10:00:00Z'), /2026/);
});

test('A18: a user with no metadata still produces a safe view', () => {
  const view = toProfileView({ email: 'x@y.com', created_at: null });
  assert.equal(view.name, 'CampusStore student');
  assert.equal(view.initials, 'X');
  assert.equal(view.memberSince, 'Unknown');
});

test('A18: network errors offer retry; anything else is an invalid session', () => {
  assert.equal(classifyAuthError({ name: 'AuthRetryableFetchError' }), 'network');
  assert.equal(classifyAuthError({ name: 'AuthSessionMissingError' }), 'invalid-session');
  assert.equal(classifyAuthError({ name: 'AuthApiError' }), 'invalid-session');
  assert.equal(classifyAuthError(null), 'invalid-session');
});
