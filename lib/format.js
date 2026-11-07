'use strict'

// lib/format.js - shared CLI printing for a door record.
//
// A face prints the door's record the same way, so the CLI, a script, and a
// human all see one shape. A refusal prints its code and message and exits
// non-zero; a success prints JSON (or a compact line when a table helps).

// Print a door record. Returns the process exit code (0 ok, 1 refused).
function print(result, options = {}) {
  if (!result || result.ok === false) {
    const err = (result && result.error) || { code: 'railyard_error', message: 'unknown failure' }
    process.stderr.write(`${err.code}: ${err.message}\n`)
    if (err.details && Object.keys(err.details).length) {
      process.stderr.write(`  ${JSON.stringify(err.details)}\n`)
    }
    return 1
  }
  process.stdout.write(JSON.stringify(result, null, 2) + '\n')
  return 0
}

module.exports = { print }
