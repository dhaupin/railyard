'use strict'

// lib/server.js - the headless face: the door over HTTP.
//
// Shape receipt: vant's lib/server.js (an HTTP server with a security
// chain) and the family's health canary (/api/health, coreforge's landing
// pattern). The yard's headless door is deliberately small: a health
// canary, the verb catalog, and one execute endpoint that speaks the same
// door the CLI and MCP speak. No sockets in the core; this is the only
// place a network is touched, and it binds loopback by default.

const http = require('http')
const api = require('./api')
const verbs = require('./verbs')
const version = require('./version')

function routes(door) {
  return {
    'GET /health': () => ({ ok: true, service: 'railyard', version: version.read() }),
    'GET /api/health': () => ({ ok: true, service: 'railyard', version: version.read() }),
    'GET /api/verbs': () => ({ verbs: verbs.describe() }),
    'GET /api/mounts': () => door.execute('mount.list'),
    'GET /api/connectors': () => door.execute('connector.list'),
    'GET /api/ledger': () => door.execute('ledger.list'),
    'GET /api/ledger/verify': () => door.execute('ledger.verify'),
  }
}

function send(res, status, body) {
  const text = JSON.stringify(body, null, 2)
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'content-length': Buffer.byteLength(text) })
  res.end(text)
}

function createServer(options = {}) {
  const door = options.door || api.shared()
  const table = routes(door)

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost')
    const path = url.pathname

    // POST /api/execute - the door over HTTP.
    if (req.method === 'POST' && path === '/api/execute') {
      let body = ''
      req.on('data', (c) => { body += c; if (body.length > 1e6) req.destroy() })
      req.on('end', () => {
        let payload
        try { payload = body ? JSON.parse(body) : {} } catch (err) { return send(res, 400, { ok: false, error: { code: 'railyard_input_invalid', message: 'body is not JSON' } }) }
        const result = door.execute(payload.verb, payload.input || {})
        send(res, result.ok ? 200 : 422, result)
      })
      return
    }

    // GET /api/mounts/<name>
    const m = /^\/api\/mounts\/([^/]+)$/.exec(path)
    if (req.method === 'GET' && m) {
      const result = door.execute('mount.status', { name: decodeURIComponent(m[1]) })
      return send(res, result.ok ? 200 : 404, result)
    }

    const key = `${req.method} ${path}`
    if (table[key]) return send(res, 200, table[key]())
    send(res, 404, { ok: false, error: { code: 'railyard_not_found', message: `no route for ${key}` } })
  })

  return server
}

// Bind loopback by default; an off-loopback bind is an explicit opt-in.
function listen(options = {}) {
  const host = options.host || '127.0.0.1'
  // ?? not || : port 0 means "any free port" and must survive.
  const port = Number(options.port ?? process.env.RAILYARD_PORT ?? 3477)
  const server = createServer(options)
  return new Promise((resolve) => {
    server.listen(port, host, () => {
      // Report the ACTUAL bound port (a request for 0 resolves to a real one).
      const bound = server.address().port
      resolve({ server, host, port: bound, url: `http://${host}:${bound}` })
    })
  })
}

module.exports = { createServer, listen, routes }
