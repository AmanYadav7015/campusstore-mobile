import assert from 'node:assert/strict';
import { test } from 'node:test';

import { validateAuthForm } from '../src/utils/auth-validation.ts';

const base = { fullName: 'Aman Yadav', email: 'aman@college.edu', password: 'longenough1', confirmPassword: 'longenough1' };

test('A16: blank and malformed emails are blocked in both modes', () => {
  for (const mode of ['signin', 'signup']) {
    assert.ok(validateAuthForm(mode, { ...base, email: '' }).email);
    assert.ok(validateAuthForm(mode, { ...base, email: '   ' }).email);
    for (const bad of ['plain', 'a@b', '@b.com', 'a b@c.com', 'a@@b.com', 'a@b.c']) {
      assert.ok(validateAuthForm(mode, { ...base, email: bad }).email, bad);
    }
  }
});

test('A16: the email is trimmed before validation', () => {
  assert.equal(validateAuthForm('signin', { ...base, email: '  aman@college.edu  ' }).email, undefined);
});

test('A16: signup blocks short passwords at the 7/8 boundary', () => {
  assert.ok(validateAuthForm('signup', { ...base, password: '1234567', confirmPassword: '1234567' }).password);
  assert.equal(validateAuthForm('signup', { ...base, password: '12345678', confirmPassword: '12345678' }).password, undefined);
});

test('A16: signup blocks a mismatched or empty confirmation', () => {
  assert.ok(validateAuthForm('signup', { ...base, confirmPassword: 'different11' }).confirmPassword);
  assert.ok(validateAuthForm('signup', { ...base, confirmPassword: '' }).confirmPassword);
});

test('A16: password is never trimmed (spaces count, space-only counts as filled)', () => {
  const padded = '  pad word  ';
  assert.equal(validateAuthForm('signup', { ...base, password: padded, confirmPassword: padded }).password, undefined);
  assert.ok(validateAuthForm('signup', { ...base, password: padded, confirmPassword: padded.trim() }).confirmPassword);
});

test('A16: sign-in needs only email + password and has no confirmation or name rule', () => {
  const errors = validateAuthForm('signin', { fullName: '', email: 'aman@college.edu', password: 'x', confirmPassword: '' });
  assert.deepEqual(errors, {});
  assert.ok(validateAuthForm('signin', { ...base, password: '' }).password);
});

test('A16: signup requires a non-blank name', () => {
  assert.ok(validateAuthForm('signup', { ...base, fullName: '   ' }).fullName);
  assert.deepEqual(validateAuthForm('signup', base), {});
});
