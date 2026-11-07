'use strict'

// lib/version.js - the version truth reader.
//
// railyard carries no package.json; factory.json is the identity and the
// version lives there (AGENTS.md, "Release"). This reads it once, so the
// MCP serverInfo and any door report the same number the battery checks.

const fs = require('fs')
const path = require('path')

const FACTORY = path.resolve(__dirname, '..', 'factory.json')

function read(file = FACTORY) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8')).version || '0.0.0'
  } catch (err) {
    return '0.0.0'
  }
}

function identity(file = FACTORY) {
  return JSON.parse(fs.readFileSync(file, 'utf8'))
}

module.exports = { FACTORY, read, identity }
