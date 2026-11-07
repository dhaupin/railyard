#!/usr/bin/env node
'use strict'

// bin/mcp.js - the MCP face. `railyard mcp`.
//
// Stdio JSON-RPC (lib/mcp.js). The host owns the transport; the yard owns
// the verbs. A host that speaks MCP lists the tools and calls them, and
// every call lands on the same door the CLI uses.
const api = require('../lib/api')
const mcp = require('../lib/mcp')

api.shared().setMode('mcp')
mcp.serveStdio(api.shared(), process)
