'use strict';

const { test } = require('node:test');
const assert = require('node:assert/strict');
const { run, cmdGreet, cmdVersion, cmdHelp } = require('./cli.js');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Capture console.log output produced by fn(). */
function captureLog(fn) {
  const messages = [];
  const original = console.log; // eslint-disable-line no-console
  console.log = (...args) => messages.push(args.join(' ')); // eslint-disable-line no-console
  try {
    fn();
  } finally {
    console.log = original; // eslint-disable-line no-console
  }
  return messages;
}

/** Capture console.error output produced by fn(). */
function captureError(fn) {
  const messages = [];
  const original = console.error; // eslint-disable-line no-console
  console.error = (...args) => messages.push(args.join(' ')); // eslint-disable-line no-console
  try {
    fn();
  } finally {
    console.error = original; // eslint-disable-line no-console
  }
  return messages;
}

// ---------------------------------------------------------------------------
// cmdGreet
// ---------------------------------------------------------------------------

test('cmdGreet — no name defaults to "World"', () => {
  const msgs = captureLog(() => cmdGreet());
  assert.equal(msgs.length, 1);
  assert.equal(msgs[0], 'Hello, World!');
});

test('cmdGreet — returns the greeting string', () => {
  const result = captureLog(() => {
    const r = cmdGreet('Alice');
    assert.equal(r, 'Hello, Alice!');
  });
  assert.equal(result[0], 'Hello, Alice!');
});

test('cmdGreet — name argument is included in output', () => {
  const msgs = captureLog(() => cmdGreet('Bob'));
  assert.equal(msgs[0], 'Hello, Bob!');
});

// ---------------------------------------------------------------------------
// cmdVersion
// ---------------------------------------------------------------------------

test('cmdVersion — prints a version string starting with "v"', () => {
  const msgs = captureLog(() => cmdVersion());
  assert.equal(msgs.length, 1);
  assert.match(msgs[0], /^v\d+\.\d+\.\d+/);
});

test('cmdVersion — version matches package.json', () => {
  const pkg = require('./package.json');
  const msgs = captureLog(() => cmdVersion());
  assert.equal(msgs[0], `v${pkg.version}`);
});

// ---------------------------------------------------------------------------
// cmdHelp
// ---------------------------------------------------------------------------

test('cmdHelp — output contains all command names', () => {
  const msgs = captureLog(() => cmdHelp());
  const output = msgs.join('\n');
  assert.ok(output.includes('greet'), 'missing greet');
  assert.ok(output.includes('version'), 'missing version');
  assert.ok(output.includes('help'), 'missing help');
});

test('cmdHelp — output contains usage line', () => {
  const msgs = captureLog(() => cmdHelp());
  assert.ok(msgs.join('\n').includes('Usage:'));
});

// ---------------------------------------------------------------------------
// run() — command dispatch
// ---------------------------------------------------------------------------

test('run greet — no name', () => {
  const msgs = captureLog(() => run(['greet']));
  assert.equal(msgs[0], 'Hello, World!');
});

test('run greet — with name', () => {
  const msgs = captureLog(() => run(['greet', 'Charlie']));
  assert.equal(msgs[0], 'Hello, Charlie!');
});

test('run version — dispatches to cmdVersion', () => {
  const msgs = captureLog(() => run(['version']));
  assert.match(msgs[0], /^v\d+/);
});

test('run help — dispatches to cmdHelp', () => {
  const msgs = captureLog(() => run(['help']));
  assert.ok(msgs.join('\n').includes('Commands:'));
});

test('run --help — treated as help', () => {
  const msgs = captureLog(() => run(['--help']));
  assert.ok(msgs.join('\n').includes('Commands:'));
});

test('run with no args — shows help', () => {
  const msgs = captureLog(() => run([]));
  assert.ok(msgs.join('\n').includes('Commands:'));
});

// ---------------------------------------------------------------------------
// Unknown command handling
// ---------------------------------------------------------------------------

test('run unknown command — prints error to stderr', () => {
  const prev = process.exitCode;
  const errs = captureError(() => {
    // suppress stdout for the error case
    captureLog(() => run(['notacommand']));
  });
  process.exitCode = prev; // restore so other tests are not affected
  assert.ok(errs.some((m) => m.includes('Unknown command')));
});

test('run unknown command — suggests running help', () => {
  const prev = process.exitCode;
  const errs = captureError(() => {
    captureLog(() => run(['notacommand']));
  });
  process.exitCode = prev; // restore so other tests are not affected
  assert.ok(errs.some((m) => m.includes('help')));
});

test('run unknown command — sets non-zero exit code', () => {
  const prev = process.exitCode;
  process.exitCode = 0;
  captureError(() => captureLog(() => run(['bogus'])));
  const result = process.exitCode;
  process.exitCode = prev; // restore so test runner exits cleanly
  assert.equal(result, 1);
});
