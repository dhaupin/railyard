/**
 * pages/Home.jsx - the railyard landing (the yard pitch).
 *
 * The one-liner: the forges do the work, railyard routes it. This page sells
 * that to four readers at once - the maintainer running many repos, the agent
 * asked to ship a fleet, the team that needs a record of what was cut, and the
 * solo dev who wants the gates without writing them. Every claim names a
 * receipt (the verb catalog, the gates, the ledger).
 *
 * Shell conventions kept: usePageMeta lives in the component BODY (calling it
 * inside another effect was an invalid hook call - keep it here). Identity
 * rides site.* so the template token pass stays clean.
 */
import usePageMeta from '../hooks/usePageMeta.js'
import site, { routeMeta } from '../site.js'

const AUDIENCE = [
  {
    glyph: '◧',
    title: 'A maintainer of many repos',
    body: 'One roster, one set of rules, one door. The registry says what exists and which tier it lives in; the verbs read that registry and never invent. Adding a tree is a mount, not a script.',
  },
  {
    glyph: '◨',
    title: 'An agent asked to ship a fleet',
    body: 'Every verb answers with a record and every refusal is a typed code. An agent can read the answer, see exactly which gate refused, and fix the input - no guessing at exit codes or scraping prose.',
  },
  {
    glyph: '⌘',
    title: 'A team that needs the audit trail',
    body: 'A write needs a confirm and, for the forges, a scoped single-use grant. The spend is durable: a grant spent in one process is spent for every later one, so a replay cannot mint a second repo.',
  },
  {
    glyph: '⇄',
    title: 'A solo dev who wants it right',
    body: 'The correctness is paid for once, here: the gates run in order, the first refusal wins, and nothing after a refusal runs. You inherit the ordering instead of rediscovering it.',
  },
]

const VERBS = [
  { glyph: '1', name: 'mounts', sig: 'railyard mounts', what: 'the roster: every mount, its tier, its tree, and whether its boot landed' },
  { glyph: '2', name: 'doctor', sig: 'railyard doctor', what: 'the yard page: the registry, the mounts, the gates, and every problem named' },
  { glyph: '3', name: 'family', sig: 'railyard family', what: 'the canonical family roster, validated by the govstruct frame - family doctor runs the frame' },
  { glyph: '4', name: 'stamp', sig: 'railyard stamp --dir d --grant id --confirm', what: 'drive monoforge to mint a fleet repo from proven template blocks' },
  { glyph: '5', name: 'create', sig: 'railyard create --dir d --answers f --grant id --confirm', what: 'drive coreforge to stamp the site shell from an answer file' },
  { glyph: '✓', name: 'ledger', sig: 'railyard ledger', what: 'the audit chain: every write, its receipt hash, and the grant it spent' },
]

const STEPS = [
  { n: '01', title: 'Mount', body: 'A tree joins the yard as a registry row: its tier, its tree, its repo. The registry is the truth surface, and a read verb answers from it rather than from memory.' },
  { n: '02', title: 'Dispatch', body: 'A write verb delegates to the forge that owns the work. stamp drives monoforge; create drives coreforge. The yard routes the call and reads the answer.' },
  { n: '03', title: 'Gate', body: 'Confirm, then a scoped single-use grant. The gates are a pipeline: each passes or throws a typed refusal, the flow runs them in order, and the first refusal wins.' },
  { n: '04', title: 'Record', body: 'The spend lands in the ledger with a receipt hash before the work returns. The chain is re-read before every spend, so a grant cannot be replayed by a later process.' },
]

const WHY_ADOPT = [
  { glyph: '◍', title: 'The forges stay the source of truth', body: 'railyard does not fork coreforge or monoforge. A fix belongs in the forge; the yard routes the call and reads the answer. One place to fix, one place to test.' },
  { glyph: '◧◨', title: 'One door, three faces', body: 'Every verb is declared once and projected onto the CLI, MCP, and headless faces. A verb is never re-implemented per face, and a refusal is always a registered code.' },
  { glyph: '⬡', title: 'A write gates, then writes', body: 'Confirm, then a scoped grant, then the forge, then the receipt. The order lives with the verb; the mechanics live in the gates. Nothing after a refusal runs.' },
  { glyph: '⌁', title: 'The ledger is durable', body: 'A grant spend is written at the spend, and the chain is re-read before the next one. The paid gates are real because the record is, not because the caller is trusted.' },
  { glyph: '⊞', title: 'Receipts, not invention', body: 'A shape taken from a sibling repo cites the file it came from. The family roster is the family pack, validated by govstruct, not a table someone retyped.' },
  { glyph: '✓', title: 'Read remote truth from the remote', body: 'A cached ref is not evidence. The yard checks the remote before it asserts that a branch is behind or a version is cut - the same law it asks of every agent that works here.' },
]

export default function Home() {
  const meta = routeMeta('/')
  usePageMeta({ siteUrl: site.url, path: '/', title: meta.title, description: meta.description })
  return (
    <>
      {/* ---- hero ------------------------------------------------------- */}
      <section className="hero">
        <div className="wrap">
          <p className="eyebrow">
            {site.name} {site.badge} <span className="dot">·</span> {site.license} <span className="dot">·</span> the forge yard for the struct family
          </p>
          <h1>
            The forges do the work:{' '}
            <span className="accent">railyard routes it.</span>
          </h1>
          <p className="lede">
            railyard composes coreforge (the site shell) and monoforge (the fleet
            factory) into one service: mint, cut, create, update, push, track,
            download. It holds the mounts and dispatches the work. It does not
            reimplement either forge, and it does not keep a second copy of the
            truth.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary" href={site.docs.url}>Read the docs</a>
            <a className="btn btn-ghost" href={site.repo}>See the repo</a>
          </div>
          <pre className="code"><span className="gp">$</span> railyard doctor{'\n'}<span className="cm"># the yard page: registry, mounts, gates, every problem named</span>{'\n'}<span className="gp">$</span> railyard create --dir my-site --answers site.json --grant g1 --confirm{'\n'}<span className="cm"># confirm plus a scoped single-use grant, or nothing writes</span></pre>
          <div className="chips">
            <span className="chip">one door</span>
            <span className="chip">three faces</span>
            <span className="chip">typed refusals</span>
            <span className="chip">single-use grants</span>
            <span className="chip">a durable ledger</span>
          </div>
        </div>
      </section>

      {/* ---- the thesis band ------------------------------------------- */}
      <section className="band thesis">
        <div className="wrap">
          <p className="band-kicker">The thesis</p>
          <p className="band-line">
            A family of forges is only as good as its <span className="accent">dispatch</span>.
            Each forge can be perfect and the fleet still drifts, because the
            routing, the gates, and the record of what was cut live nowhere.
            railyard is that nowhere, made a <span className="accent">place</span>.
          </p>
        </div>
      </section>

      {/* ---- who it is for --------------------------------------------- */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Who it is for</h2>
          <p className="sub">
            The same door pays off four ways. Pick the one that is your job.
          </p>
          <div className="grid">
            {AUDIENCE.map((a) => (
              <div className="card" key={a.title}>
                <h3><span className="glyph">{a.glyph}</span>{a.title}</h3>
                <p>{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- why it is needed ------------------------------------------ */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Why it is needed</h2>
          <p className="sub">
            Proven forges do not save a fleet on their own. The gaps are in the
            seams between them, and the seams are where nobody keeps a record.
          </p>
          <div className="table-wrap">
            <table className="attacks">
              <thead>
                <tr><th>the seam</th><th>what goes wrong left alone</th><th>what the yard gives you</th></tr>
              </thead>
              <tbody>
                <tr>
                  <td className="mod">the dispatch</td>
                  <td><span className="what">A bespoke script per repo.</span> <span className="why">Flags drift, half the calls skip the forge, and the invocation lives in one maintainer head.</span></td>
                  <td><span className="shipped">One verb catalog</span> projected onto three faces, with the forge as the only implementation.</td>
                </tr>
                <tr>
                  <td className="mod">the gate</td>
                  <td><span className="what">A write that half-happens.</span> <span className="why">No confirm, no scope, and a retry that mints a second repo because nothing marked the first.</span></td>
                  <td><span className="shipped">An ordered gate pipeline</span>: confirm, grant, scope, forge reachable, then the spend. The first refusal wins.</td>
                </tr>
                <tr>
                  <td className="mod">the record</td>
                  <td><span className="what">Memory and a stale ledger.</span> <span className="why">Nobody can say what was cut, by which grant, or whether the tarball on the registry is the one the tree built.</span></td>
                  <td><span className="shipped">A durable audit chain</span> with a receipt hash per write, re-read before every spend.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ---- what you get ---------------------------------------------- */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">What you get</h2>
          <p className="sub">
            One door, a verb catalog, and the three surfaces the door answers from.
          </p>
          <div className="grid">
            {VERBS.map((v) => (
              <div className="card" key={v.name}>
                <h3><span className="glyph">{v.glyph}</span>{v.name}</h3>
                <p><code>{v.sig}</code> - {v.what}.</p>
              </div>
            ))}
          </div>
          <div className="grid" style={{ marginTop: 14 }}>
            <div className="card">
              <h3><span className="glyph">◧</span> the door</h3>
              <p>One entry point (<code>lib/api.js</code>) over one verb catalog. The CLI, the MCP face, and the headless server are projections of it, so a new verb lands once and every face has it.</p>
            </div>
            <div className="card">
              <h3><span className="glyph">◨</span> the registry</h3>
              <p><code>mounts/state.json</code> holds the roster: tier, tree, repo, boot. A read verb answers from it. A write verb gates against it. Neither invents a row.</p>
            </div>
            <div className="card">
              <h3><span className="glyph">⇄</span> the ledger</h3>
              <p><code>mounts/ledger.json</code> is the chain: each write, its receipt, the grant it spent. Runtime state, not a spec - and the reason a grant cannot be replayed.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ---- how it works ---------------------------------------------- */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">How it works</h2>
          <p className="sub">
            Four steps from a request to a receipt.
          </p>
          <div className="pipeline">
            {STEPS.map((s) => (
              <div className="pipe-step" key={s.n}>
                <span className="pipe-n">{s.n}</span>
                <div>
                  <strong>{s.title}</strong>{' '}
                  <span>{s.body}</span>
                </div>
              </div>
            ))}
          </div>
          <pre className="code" style={{ marginTop: 22 }}><span className="cm"># the answer file the shell reads (site.json)</span>{'\n'}{'{'}{'\n'}  <span className="k">"name"</span>: <span className="cm">"my-site"</span>,{'\n'}  <span className="k">"url"</span>: <span className="cm">"https://my-site.example.com"</span>,{'\n'}  <span className="k">"repo"</span>: <span className="cm">"https://github.com/me/my-site"</span>,{'\n'}  <span className="k">"docsHost"</span>: <span className="cm">"https://docs.example.com"</span>{'\n'}{'}'}{'\n\n'}<span className="cm"># the yard routes it, the forge does it, the ledger keeps it</span>{'\n'}<span className="gp">$</span> railyard create --dir my-site --answers site.json --grant g1 --confirm{'\n'}<span className="cm"># a grant is single-use; the spend is durable before the work returns</span></pre>
        </div>
      </section>

      {/* ---- why teams adopt ------------------------------------------- */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">Why teams adopt it</h2>
          <p className="sub">
            Six reasons a family puts its forges behind one door - and keeps them there.
          </p>
          <div className="grid">
            {WHY_ADOPT.map((w) => (
              <div className="card" key={w.title}>
                <h3><span className="glyph">{w.glyph}</span>{w.title}</h3>
                <p>{w.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---- proof / ecosystem ----------------------------------------- */}
      <section className="section">
        <div className="wrap">
          <h2 className="section-title">It is not a one-yard idea</h2>
          <p className="sub">
            The yard holds the whole struct family, and the forges it drives are
            independent packages that ship without it.
          </p>
          <div className="grid">
            <div className="card">
              <h3><span className="glyph">◈</span> the family roster</h3>
              <p>Twenty trees, one pack: the roster, the rules, and the frame config live in the family pack, and govstruct owns the grammar that validates and renders them.</p>
            </div>
            <div className="card">
              <h3><span className="glyph">◆</span> the forges</h3>
              <p>coreforge stamps the site shell; monoforge stamps a fleet repo from proven blocks. Both run without railyard, and railyard adds no logic of its own to either.</p>
            </div>
            <div className="card">
              <h3><span className="glyph">▦</span> the engines</h3>
              <p>prestruct, freestruct, poststruct, eyestruct, crashtest - the batteries that prove what shipped. railyard reads their verdicts; it does not replace them.</p>
            </div>
          </div>
          <div className="cta-row" style={{ marginTop: 22 }}>
            <a className="btn btn-ghost" href={site.docs.url}>The door, documented</a>
            <a className="btn btn-ghost" href={site.repo}>The registry and the ledger</a>
          </div>
        </div>
      </section>

      {/* ---- final CTA ------------------------------------------------- */}
      <section className="band band-cta">
        <div className="wrap">
          <h2>Drive the forges. Keep the receipts.</h2>
          <p className="sub">
            One door for the whole family: a registry that says what exists, gates
            that refuse rather than guess, and a ledger that remembers. {site.license}-licensed;
            the battery runs on every push.
          </p>
          <div className="cta-row">
            <a className="btn btn-primary" href={site.docs.url}>Read the on-ramp</a>
            <a className="btn btn-ghost" href={site.repo}>GitHub</a>
          </div>
        </div>
      </section>
    </>
  )
}
