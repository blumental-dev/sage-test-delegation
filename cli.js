#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------------------------
// Command implementations
// ---------------------------------------------------------------------------

/**
 * Print a greeting message.
 * @param {string|undefined} name - Optional name to greet.
 * @returns {string} The greeting message that was printed.
 */
function cmdGreet(name) {
  const message = name ? `Hello, ${name}!` : 'Hello, World!';
  console.log(message); // eslint-disable-line no-console
  return message;
}

/**
 * Print the current project version from package.json.
 * @returns {string} The version string that was printed.
 */
function cmdVersion() {
  const pkg = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8')
  );
  const message = `v${pkg.version}`;
  console.log(message); // eslint-disable-line no-console
  return message;
}

/**
 * Print usage instructions listing all available commands.
 * @returns {string} The help text that was printed.
 */
function cmdHelp() {
  const message = [
    'Usage: cli <command> [arguments]',
    '',
    'Commands:',
    '  greet [name]   Print a greeting. Defaults to "World" if no name given.',
    '  version        Print the current project version.',
    '  help           Print this help message.',
  ].join('\n');
  console.log(message); // eslint-disable-line no-console
  return message;
}

// ---------------------------------------------------------------------------
// Arg parser
// ---------------------------------------------------------------------------

/**
 * Parse argv and dispatch to the appropriate command handler.
 * @param {string[]} argv - Argument list (typically process.argv.slice(2)).
 */
function run(argv) {
  const [command, ...args] = argv;

  switch (command) {
    case 'greet':
      cmdGreet(args[0]);
      break;

    case 'version':
      cmdVersion();
      break;

    case 'help':
    case '--help':
    case '-h':
    case undefined:
      cmdHelp();
      break;

    default:
      console.error(`Unknown command: "${command}"`); // eslint-disable-line no-console
      console.error('Run "cli help" to see available commands.'); // eslint-disable-line no-console
      process.exitCode = 1;
  }
}

// ---------------------------------------------------------------------------
// Exports (for testing)
// ---------------------------------------------------------------------------

module.exports = { run, cmdGreet, cmdVersion, cmdHelp };

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

if (require.main === module) {
  run(process.argv.slice(2));
}
