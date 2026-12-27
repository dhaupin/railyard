/**
 * site.config.js - THE docs identity, authored once.
 *
 * The family's rule (coreforge's own header): identity is named for the
 * concern, never the tool, and the non-JS surfaces are DERIVED from it rather
 * than hand-edited. `npm run sync` fans this file into docs/_config.yml and
 * docs/freestruct.config.yml; `npm run sync:check` refuses drift.
 *
 * railyard carries both halves: `web/` is the stamped landing rig and `docs/`
 * is the docs lane, so `docsOnly` is false and the web targets are live.
 *
 * ESM on purpose: the web lane (vite + prestruct SSR) evaluates this file, and
 * a CommonJS module cannot be inlined there. The service stays CJS through the
 * per-directory `{"type":"commonjs"}` markers in bin/, lib/, tests/, and packs/.
 */
export default {
  // --- identity -----------------------------------------------------------
  name: 'railyard',
  wordmark: { accent: 'rail', rest: 'yard' },
  badge: 'beta',
  tagline: 'The forges do the work; railyard routes it.',
  description:
    'The composer over the struct family: mounts, gates, one door, three faces.',
  url: 'https://railyard.creadev.org',
  docsOnly: false,
  // Which registries this tree publishes to; the publish lane is rendered from
  // this set by `coreforge publish declare`. npm is the only one. refuseZero is
  // off on purpose: a 0.x tag cut is a real cut, and the trees that live below
  // 1.0 (railyard, mycelium, synmergia, vant) ship that way until they don't.
  release: { publishers: ['npm'], refuseZero: false, tagTrigger: true },

  // AI-crawler policy: prestruct writes dist/robots.txt from this block.
  robots: { aeo: { aiBots: 'allow' } },
  repo: 'https://github.com/dhaupin/railyard',
  npm: 'https://www.npmjs.com/package/railyard-core',
  author: 'dhaupin',
  license: 'MIT',
  keywords: 'railyard, orchestrator, mounts, packs, struct-family, agent, cli, mcp',

  // The maker line + org (the docs layout's provenance row).
  maker: { label: 'Creadev.org', url: 'https://creadev.org' },
  org: { name: 'Creadev.org', url: 'https://creadev.org' },

  // --- docs ---------------------------------------------------------------
  // host is the Jekyll `url` (origin only); url is the full public docs URL.
  profile: 'landing',
  docs: {
    enabled: true,
    title: 'railyard docs',
    url: 'https://docs.creadev.org/railyard',
    host: 'https://docs.creadev.org',
    baseurl: '/railyard',
  },

  // --- theme --------------------------------------------------------------
  // Protocol constants, not brand: they stay stable across rebrands.
  layout: { kit: 'default' },
  theme: {
    pack: 'default',
    themeKey: 'site-theme',
    schemeKey: 'site-paint-scheme',
    defaultMode: 'light',
    defaultScheme: 'petrol',
  },

  // --- the web half -------------------------------------------------------
  // 'shell': the landing rig this file stamps, and `update` keeps it current.
  // An app with its own entry/layout/routes names 'external' plus a web.root;
  // railyard is the shell's own shape, so it stays 'shell'.
  web: { mode: 'shell' },

  // --- build lifecycle ----------------------------------------------------
  // The site's engine runs inside the shell. railyard declares no hooks: the
  // build, the prerender, and the two output audits are the shell's own.
  build: { prebuild: [], postbuild: [], check: [], verify: [] },

  // --- performance budget (gzip KB) ---------------------------------------
  // The landing shipped 93 KB of JS and 7 KB of CSS gzip at coreforge 1.11.0
  // (the shell's own PERF reading, 2026-12-27), so these ceilings are that
  // plus roughly 15%: enough for an engine patch, not enough for a new
  // dependency to slip in unnoticed. Raise deliberately, with the number.
  performance: { jsKb: 105, cssKb: 9 },

  // --- suite launcher -----------------------------------------------------
  // One list feeds the docs header; an empty list renders nothing.
  apps: [
    { order: 10, id: "vant", name: "Vant", url: "https://vant.creadev.org", blurb: "The agent OS that remembers its own work: a git-backed brain served over MCP, governed like any member." },
    { order: 20, id: "coreforge", name: "Coreforge", url: "https://coreforge.creadev.org", blurb: "The site rig: one config file, four verbs, two surfaces, zero hand-editing of brand data." },
    { order: 30, id: "monoforge", name: "Monoforge", url: "https://monoforge.creadev.org", blurb: "The stamp: new, cut, doctor, and lock, so a repo is born from proven blocks with its truth slots filled." },
    { order: 40, id: "crashtest", name: "Crashtest", url: "https://crashtest.creadev.org", blurb: "Adversarial in-process QA: seeded campaigns whose verdicts refuse new exploits by name." },
    { order: 50, id: "eyestruct", name: "Eyestruct", url: "https://eyestruct.creadev.org", blurb: "Deterministic look and diff over the rendered surface, with committed visual memory in labs/.eyes/." },
    { order: 60, id: "poststruct", name: "Poststruct", url: "https://poststruct.creadev.org", blurb: "Audit what shipped: baked HTML, links, i18n, and feeds, plus the family voice module." },
    { order: 70, id: "govstruct", name: "Govstruct", url: "https://govstruct.creadev.org", blurb: "The controller layer: one manifest of members, one render surface per shape, one doctor that verifies suite truth." },
    { order: 80, id: "memstruct", name: "Memstruct", url: "https://memstruct.creadev.org", blurb: "The memory interchange: one record format and one merge contract, so any two memory systems exchange memory without a rewrite." },
    { order: 90, id: "gamestruct", name: "Gamestruct", url: "https://gamestruct.creadev.org", blurb: "One semantic tree, two lanes: the same named, role-tagged nodes serve a human on a screen reader and a machine agent, with one event stream." },
    { order: 100, id: "prestruct", name: "Prestruct", url: "https://prestruct.creadev.org", blurb: "Build-time prerendering and structured-data injection: one baked page per route, one sitemap." },
    { order: 110, id: "freestruct", name: "Freestruct", url: "https://freestruct.creadev.org", blurb: "The after-build SEO layer: runs and injects over the baked output, basePath aware." },
    { order: 120, id: "gistory", name: "Gistory", url: "https://gistory.creadev.org", blurb: "The prompt keeper and the prototype factory: staging trees plus the ferry that lands proven blocks." },
    { order: 130, id: "stegoframe", name: "Stegoframe", url: "https://stegoframe.creadev.org", blurb: "A steganography frame for carrying payloads inside images." },
    { order: 140, id: "audithole", name: "Audithole", url: "https://audithole.creadev.org", blurb: "A hole to drop an audit through: inspect what a build shipped." },
    { order: 150, id: "migrare", name: "Migrare", url: "https://migrare.creadev.org", blurb: "A migration tool, parked: the work is on hold and the rebrand is deferred, so it stays a status, not a removal." },
    { order: 160, id: "packstruct", name: "Packstruct", url: "https://packstruct.creadev.org", blurb: "The shared /packs spec and its zero-dependency lint CLI; one manifest, entry, and lifecycle contract." },
    { order: 170, id: "creadev", name: "Creadev.org", url: "https://creadev.org", blurb: "The shop and the home site: the reference deployment every other member is proven against." },
    { order: 180, id: "synmergia", name: "Synmergia", url: "https://synmergia.com", blurb: "The reference deployment: 55 families, 344 edges; the runtime loader, the authoring baseline and the public Codex all read the declaration." },
    { order: 190, id: "tresridge", name: "Tresridge", url: "https://tresridge.creadev.org", blurb: "The .tres relation standard: one edge grammar, one resolution contract, many hosts. Speaks packstruct v1 as both host and producer." },
    { order: 200, id: "railyard", name: "Railyard", url: "https://railyard.creadev.org", blurb: "The composer and the real factory: declares the suite, holds the mount registry, dispatches work across it." },
    { order: 210, id: "mycelium", name: "Mycelium", url: "https://mycelium.creadev.org", blurb: "Compact, portable vector storage on D4/E8 lattices: fixed-width codes, local-first KV, portable snapshots, Python/Node/browser parity." },
  ],

  // --- mount -------------------------------------------------------------
  // Where the landing is served. Root: Cloudflare Pages owns the domain, so
  // every root-absolute asset reference is correct. The docs carry their own
  // baseurl (/railyard) on their own host.
  mount: {
    path: '/',
    mode: 'root',
  },

  // --- nav ---------------------------------------------------------------
  // The header's link list. `to` is a client route, `href` leaves the site;
  // `group: 'out'` renders in the outward cluster. The docs live on their own
  // host, so the header links out to them rather than pretending they are here.
  nav: [
    { label: 'Home', to: '/', end: true, group: 'site' },
    { label: 'Why', to: '/why', group: 'site' },
    { label: 'What', to: '/what', group: 'site' },
    { label: 'How', to: '/how', group: 'site' },
    { label: 'Kit', to: '/kit', group: 'site' },
    { label: 'Docs', href: 'https://docs.creadev.org/railyard/', group: 'out' },
    { label: 'npm', href: 'https://www.npmjs.com/package/railyard-core', group: 'out' },
    { label: 'GitHub', href: 'https://github.com/dhaupin/railyard', group: 'out' },
  ],
  // Footer-only extras (legal + provenance). Keep legal labels smaller than
  // the nav; provenance links belong in the footer, not the header.
  footerExtras: [
    { label: 'Terms', href: '/terms' },
    { label: 'Privacy', href: '/privacy' },
  ],

  // --- routes -------------------------------------------------------------
  // One entry per Route in web/src/AppLayout.jsx; drives the sitemap, the
  // prerender list, and the per-page meta. `title`/`description` are the
  // canonical per-route meta; the page component may override via usePageMeta.
  routes: [
    {
      path: '/',
      priority: '1.0',
      changefreq: 'monthly',
      meta: {
        title: 'railyard - the forge yard',
        description:
          'railyard composes coreforge (the site shell) and monoforge (the fleet factory) into one service: mint, cut, create, update, push, track, download.',
      },
    },
    {
      path: '/why',
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'Why a yard - the layer a single tree cannot see',
        description:
          'The forges each ship one tree well. Nothing yet answers which tree is on the current shell, what it published, and who was allowed to change it.',
      },
    },
    {
      path: '/what',
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'What the yard is - registry, roster, catalog, door, gates',
        description:
          'One registry, one roster, one verb catalog, one door on three faces, and the gates that stand between a request and a write.',
      },
    },
    {
      path: '/how',
      priority: '0.8',
      changefreq: 'monthly',
      meta: {
        title: 'How the yard is driven - read free, write with a grant',
        description:
          'One command to read the fleet, one grant to change it, and the battery that proves every refusal still refuses.',
      },
    },
    {
      path: '/kit',
      priority: '0.6',
      changefreq: 'monthly',
      meta: {
        title: 'Style guide - every primitive the shell ships',
        description:
          'Color, type, forms, feedback, overlays, media, tooltips, and icons on one page: the theme as a contract you can look at.',
      },
    },
    {
      path: '/terms',
      priority: '0.3',
      changefreq: 'yearly',
      meta: {
        title: 'Terms | railyard',
        description: 'Terms of use for the railyard shell and this site: what you may build with it, and the warranty it does not carry.',
      },
    },
    {
      path: '/privacy',
      priority: '0.3',
      changefreq: 'yearly',
      meta: {
        title: 'Privacy | railyard',
        description: 'What this site collects: nothing hidden, no tracking states to find, and no third-party script reading your page.',
      },
    },
  ],

  // The static 404 the host serves every miss; the shape + copy match
  // pages/NotFound.jsx so the host-not-found and the hydrate-not-found read
  // as one page, not two.
  notFound: {
    heading: '404',
    body: 'That page does not exist here.',
    primaryCta: { label: 'Back home', href: '/' },
  },
}
