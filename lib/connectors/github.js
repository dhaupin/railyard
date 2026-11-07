'use strict'

// lib/connectors/github.js - the GitHub connector, over the `gh` CLI.
//
// railyard routes; it does not reimplement a forge. The same is true of a
// remote: the `gh` CLI is the transport, and this connector speaks a small
// verb set the orchestrator needs. Shelling to gh (rather than a bespoke
// HTTP client) keeps the credential in one place (the gh login / GH_TOKEN)
// and the surface auditable.
//
// Shape receipt: vant's lib/connectors/github.js (a connector class with a
// verb surface), reduced to what the yard needs.

const { BaseConnector } = require('./base')
const { CODES, refuse } = require('../error')

class GithubConnector extends BaseConnector {
  constructor(options = {}) {
    super({ name: 'github', bin: options.bin || 'gh', ...options })
    this.version = '0.1.0'
  }

  exec(verb, input = {}) {
    switch (verb) {
      case 'repo.view': {
        const repo = this._need(input.repo)
        const r = this.spawn(['repo', 'view', repo, '--json', 'nameWithOwner,defaultBranchRef,isPrivate,url'])
        if (r.code !== 0) throw refuse(CODES.TRANSPORT_FAILED, { connector: 'github', verb, repo, stderr: r.stderr.trim().slice(0, 300) })
        return { verb, ok: true, repo: JSON.parse(r.stdout) }
      }
      case 'pr.list': {
        const repo = this._need(input.repo)
        const args = ['pr', 'list', '--repo', repo, '--json', 'number,title,state,headRefName,baseRefName', '--state', input.state || 'open']
        if (input.head) args.push('--head', input.head)
        const r = this.spawn(args)
        if (r.code !== 0) throw refuse(CODES.TRANSPORT_FAILED, { connector: 'github', verb, repo, stderr: r.stderr.trim().slice(0, 300) })
        return { verb, ok: true, prs: JSON.parse(r.stdout) }
      }
      case 'pr.create': {
        const repo = this._need(input.repo)
        const args = ['pr', 'create', '--repo', repo, '--base', this._need(input.base, 'base'), '--head', this._need(input.head, 'head'), '--title', this._need(input.title, 'title'), '--body', input.body || '']
        const r = this.spawn(args)
        if (r.code !== 0) throw refuse(CODES.TRANSPORT_FAILED, { connector: 'github', verb, repo, stderr: r.stderr.trim().slice(0, 300) })
        return { verb, ok: true, url: r.stdout.trim().split('\n').filter(Boolean).pop() }
      }
      case 'pr.merge': {
        const repo = this._need(input.repo)
        const args = ['pr', 'merge', String(this._need(input.number, 'number')), '--repo', repo, '--' + (input.method || 'merge')]
        const r = this.spawn(args)
        if (r.code !== 0) throw refuse(CODES.TRANSPORT_FAILED, { connector: 'github', verb, repo, stderr: r.stderr.trim().slice(0, 300) })
        return { verb, ok: true }
      }
      default:
        throw refuse(CODES.NOT_IMPLEMENTED, { connector: 'github', verb })
    }
  }

  _need(value, field = 'repo') {
    if (typeof value !== 'string' || !value.trim()) throw refuse(CODES.INPUT_INVALID, { connector: 'github', field })
    return value.trim()
  }
}

module.exports = { GithubConnector }
