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

import { formatRupees, getTotalAmount, getTotalItems } from '../src/utils/cart-logic.ts';

const basket = (...entries) =>
  entries.reduce((cart, [id, price, times]) => {
    for (let i = 0; i < times; i += 1) cart = addItem(cart, product(id, `P${id}`, price));
    return cart;
  }, []);

test('A13: two ₹50 notebooks and one ₹30 pen = 3 items, ₹130.00', () => {
  const cart = basket(['1', 50, 2], ['2', 30, 1]);
  assert.equal(cart.length, 2); // two rows, three units
  assert.equal(getTotalItems(cart), 3);
  assert.equal(formatRupees(getTotalAmount(cart)), '₹130.00');
});

test('A13: decreasing a notebook once gives 2 items, ₹80.00', () => {
  const cart = decrementItem(basket(['1', 50, 2], ['2', 30, 1]), '1');
  assert.equal(getTotalItems(cart), 2);
  assert.equal(formatRupees(getTotalAmount(cart)), '₹80.00');
});

test('A13: removing every unit empties the basket (bar hides)', () => {
  let cart = basket(['1', 50, 2]);
  cart = decrementItem(decrementItem(cart, '1'), '1');
  assert.equal(getTotalItems(cart), 0);
  assert.equal(getTotalAmount(cart), 0);
});

test('A13: decimal prices do not pick up float noise', () => {
  const cart = basket(['1', 0.1, 1], ['2', 0.2, 1]);
  assert.equal(getTotalAmount(cart), 0.3);
  assert.equal(formatRupees(getTotalAmount(basket(['1', 19.99, 3]))), '₹59.97');
});

import { getLineTotal, removeItem } from '../src/utils/cart-logic.ts';

test('A14: ₹80 × 2 and ₹25 × 3 = 5 units, 2 rows, ₹235.00', () => {
  const cart = basket(['1', 80, 2], ['2', 25, 3]);
  assert.equal(cart.length, 2);
  assert.equal(getTotalItems(cart), 5);
  assert.equal(formatRupees(getTotalAmount(cart)), '₹235.00');
  assert.deepEqual(cart.map(getLineTotal), [160, 75]);
});

test('A14: removing the ₹80 row leaves ₹75.00 and the other row untouched', () => {
  const cart = removeItem(basket(['1', 80, 2], ['2', 25, 3]), '1');
  assert.deepEqual(cart.map((row) => row.product.id), ['2']);
  assert.equal(formatRupees(getTotalAmount(cart)), '₹75.00');
});

test('A14: removing an unknown id returns the same array', () => {
  const cart = basket(['1', 80, 1]);
  assert.equal(removeItem(cart, 'nope'), cart);
});

test('A15: a product with a NaN or negative price is refused, totals stay numeric', () => {
  let cart = addItem([], product('1', 'Good', 40));
  cart = addItem(cart, product('2', 'Bad', Number.NaN));
  cart = addItem(cart, product('3', 'Negative', -5));
  assert.deepEqual(cart.map((row) => row.product.id), ['1']);
  assert.equal(getTotalAmount(cart), 40);
});

test('A15: clearing then re-adding works (a fresh basket, no stale rows)', () => {
  let cart = basket(['1', 50, 2]);
  cart = []; // what clearCart() sets
  cart = addItem(cart, product('1'));
  assert.equal(getTotalItems(cart), 1);
});

test('A15: one product id traced through add, decrement, total, remove', () => {
  let cart = addItem(addItem([], product('7', 'Pen', 30)), product('7', 'Pen', 30));
  assert.equal(getTotalItems(cart), 2);
  assert.equal(getTotalAmount(cart), 60);
  cart = decrementItem(cart, '7');
  assert.equal(getTotalAmount(cart), 30);
  cart = removeItem(cart, '7');
  assert.equal(getTotalItems(cart), 0);
});
