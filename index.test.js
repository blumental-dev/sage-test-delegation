'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { x, greet } = require('./index.js');

test('x equals 1', () => {
  assert.equal(x, 1);
});

test('greet is a function', () => {
  assert.equal(typeof greet, 'function');
});

test('greet logs hello to stdout', () => {
  const messages = [];
  const original = console.log; // eslint-disable-line no-console
  console.log = (...args) => messages.push(args.join(' ')); // eslint-disable-line no-console
  try {
    greet();
    assert.equal(messages.length, 1);
    assert.equal(messages[0], 'hello');
  } finally {
    console.log = original; // eslint-disable-line no-console
  }
});
