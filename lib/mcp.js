'use strict'

// lib/mcp.js - the MCP face: railyard's verbs as Model Context Protocol
// tools over JSON-RPC on stdio.
//
// Shape receipt: vant's lib/mcp.js (JSON-RPC methods with a vant_ prefix)
// and bin/mcp.js. Every verb in the catalog (lib/verbs.js) becomes a tool
// named `railyard_<verb with dots as underscores>`, so the tool surface and
// the door can never drift. The server is stdio-only: the transport is the
// host's, the yard owns the verbs.

const verbs = require('./verbs')
const api = require('./api')

const PROTOCOL = '2024-11-05'

function toolName(verb) {
  return 'railyard_' + verb.replace(/\./g, '_')
}

// The tool descriptors a host lists. Input schema is permissive: the verb
// validates its own input and refuses typed, so the schema stays honest
// rather than pretending to enforce.
function tools() {
  return verbs.describe().map((v) => ({
    name: toolName(v.name),
    description: `[${v.class}] ${v.summary}`,
    inputSchema: { type: 'object', properties: {}, additionalProperties: true },
    _verb: v.name,
  }))
}

function callTool(name, args, door) {
  const verb = name.startsWith('railyard_') ? name.slice('railyard_'.length).replace(/_/g, '.') : name
  const result = (door || api.shared()).execute(verb, args || {})
  return {
    content: [{ type: 'text', text: JSON.stringify(result, null, 2) }],
    isError: result.ok === false,
  }
}

// Handle one JSON-RPC message. Returns a response object, or null for a
// notification (no id).
function handle(msg, door) {
  const { id, method, params } = msg || {}
  const reply = (result) => ({ jsonrpc: '2.0', id, result })
  const fail = (code, message) => ({ jsonrpc: '2.0', id, error: { code, message } })

  switch (method) {
    case 'initialize':
      return reply({
        protocolVersion: PROTOCOL,
        capabilities: { tools: { listChanged: false } },
        serverInfo: { name: 'railyard', version: require('./version').read() },
      })
    case 'notifications/initialized':
      return null
    case 'ping':
      return reply({})
    case 'tools/list':
      return reply({ tools: tools().map(({ _verb, ...t }) => t) })
    case 'tools/call': {
      const name = params && params.name
      if (!name) return fail(-32602, 'missing tool name')
      const known = tools().some((t) => t.name === name)
      if (!known) return fail(-32601, `unknown tool ${name}`)
      return reply(callTool(name, params.arguments, door))
    }
    default:
      if (id === undefined || id === null) return null
      return fail(-32601, `unknown method ${method}`)
  }
}

// Serve stdio: newline-delimited JSON-RPC. Used by bin/mcp.js.
function serveStdio(door, io = process) {
  let buffer = ''
  io.stdin.setEncoding('utf8')
  io.stdin.on('data', (chunk) => {
    buffer += chunk
    let nl
    while ((nl = buffer.indexOf('\n')) !== -1) {
      const line = buffer.slice(0, nl).trim()
      buffer = buffer.slice(nl + 1)
      if (!line) continue
      let msg
      try { msg = JSON.parse(line) } catch (err) { continue }
      const res = handle(msg, door)
      if (res) io.stdout.write(JSON.stringify(res) + '\n')
    }
  })
}

module.exports = { PROTOCOL, toolName, tools, callTool, handle, serveStdio }
