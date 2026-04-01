# sage-test-delegation

A minimal Node.js CLI project used as a test fixture for Sage v3 delegation workflows.

## Project Overview

The project exposes a small command-line tool (`cli`) with three commands: `greet`, `version`, and `help`. It also includes a trivial `index.js` module. The primary purpose is to exercise agent delegation and sub-agent task handling inside Sage v3.

### Structure

```
.
├── cli.js          # CLI entry point — arg parser + command implementations
├── cli.test.js     # Tests for the CLI (node:test)
├── index.js        # Minimal library module
├── index.test.js   # Tests for index.js
└── package.json
```

- **`cli.js`** — contains the `run(argv)` dispatcher and three command functions (`cmdGreet`, `cmdVersion`, `cmdHelp`). All three are exported for unit testing. The file doubles as a standalone executable (`#!/usr/bin/env node`).
- **`index.js`** — exports a constant `x` and a `greet()` function; used to verify basic module loading in tests.
- **No external runtime dependencies** — only a `devDependency` on `eslint`.

## Installation

Requires **Node.js ≥ 18** (uses the built-in `node:test` runner).

```bash
# Clone and enter the project
git clone <repo-url>
cd sage-test-delegation

# Install dev dependencies (eslint only)
npm install
```

To use the `cli` command globally from your shell:

```bash
npm link        # registers the "cli" bin from package.json
```

Or run it directly without installing:

```bash
node cli.js <command> [arguments]
```

## CLI Commands

### `greet [name]`

Prints a greeting. If `name` is omitted, defaults to `"World"`.

```bash
$ node cli.js greet
Hello, World!

$ node cli.js greet Alice
Hello, Alice!
```

### `version`

Prints the current project version read from `package.json`.

```bash
$ node cli.js version
v1.0.0
```

### `help`

Prints usage instructions listing all available commands. Also triggered by `--help`, `-h`, or running the CLI with no arguments.

```bash
$ node cli.js help
Usage: cli <command> [arguments]

Commands:
  greet [name]   Print a greeting. Defaults to "World" if no name given.
  version        Print the current project version.
  help           Print this help message.

$ node cli.js --help   # same output
$ node cli.js          # same output
```

### Unknown commands

Any unrecognised command prints an error to `stderr` and exits with code `1`.

```bash
$ node cli.js foo
Unknown command: "foo"
Run "cli help" to see available commands.
```

## Running Tests

The project uses Node's built-in test runner (`node:test`) — no additional test framework is needed.

```bash
npm test
```

This runs `node --test`, which auto-discovers all `*.test.js` files in the project root.

Expected output (all tests passing):

```
▶ cmdGreet — no name defaults to "World"
▶ cmdGreet — returns the greeting string
▶ cmdGreet — name argument is included in output
▶ cmdVersion — prints a version string starting with "v"
▶ cmdVersion — version matches package.json
▶ cmdHelp — output contains all command names
▶ cmdHelp — output contains usage line
▶ run greet — no name
▶ run greet — with name
▶ run version — dispatches to cmdVersion
▶ run help — dispatches to cmdHelp
▶ run --help — treated as help
▶ run with no args — shows help
▶ run unknown command — prints error to stderr
▶ run unknown command — suggests running help
▶ run unknown command — sets non-zero exit code
▶ x equals 1
▶ greet is a function
▶ greet logs hello to stdout
```

## Arg Parser Notes

The `run(argv)` function in `cli.js` is a plain `switch` statement — no third-party arg-parsing library is used. Key behaviours:

- The first element of `argv` is treated as the command name.
- Remaining elements are forwarded as positional arguments (`args`).
- `help`, `--help`, `-h`, and `undefined` (no command) all map to the help handler.
- Unknown commands write to `stderr` via `console.error` and set `process.exitCode = 1` (does not throw).
