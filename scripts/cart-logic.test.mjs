// Run with: npm test   (Node strips the TypeScript types itself)
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { addItem, decrementItem } from '../src/utils/cart-logic.ts';

const product = (id, name = 'Notebook', price = 50) => ({
  id,
  name,
  image: '',
  category_id: '1',
  quantity: '200 pages',
  price,
});

test('A11: adding the same product twice gives one row with count 2', () => {
  let cart = [];
  cart = addItem(cart, product('1'));
  cart = addItem(cart, product('1'));
  assert.equal(cart.length, 1);
  assert.equal(cart[0].count, 2);
});

test('A11: same display name but different id gives two independent rows', () => {
  let cart = addItem([], product('1', 'Notebook'));
  cart = addItem(cart, product('2', 'Notebook'));
  assert.equal(cart.length, 2);
  assert.deepEqual(cart.map((row) => row.count), [1, 1]);
});

test('A11: addItem never mutates the previous array or its rows', () => {
  const before = addItem([], product('1'));
  const snapshot = JSON.stringify(before);
  const after = addItem(before, product('1'));
  assert.equal(JSON.stringify(before), snapshot);
  assert.notEqual(before, after);
});

test('A12: decrement lowers the count, and removes the row at zero', () => {
  let cart = addItem(addItem([], product('1')), product('1'));
  cart = decrementItem(cart, '1');
  assert.equal(cart[0].count, 1);
  cart = decrementItem(cart, '1');
  assert.deepEqual(cart, []); // filtered out, not kept as a zero-count record
});

test('A12: decrementing an unknown id is a no-op and leaves other rows alone', () => {
  const cart = addItem(addItem([], product('1')), product('2'));
  const result = decrementItem(cart, '999');
  assert.equal(result, cart);
  assert.deepEqual(result.map((row) => row.count), [1, 1]);
});

test('A12: five rapid functional adds after the first ADD end at 6', () => {
  let cart = addItem([], product('1'));
  for (let i = 0; i < 5; i += 1) cart = addItem(cart, product('1'));
  assert.equal(cart[0].count, 6);
});
