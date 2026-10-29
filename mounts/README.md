# /mounts - the railyard mount registry

railyard is the parent product over the struct-family forges: it composes
[flowforge](https://github.com/dhaupin/flowforge) (the site shell) and
[monoforge](https://github.com/dhaupin/monoforge) (the fleet factory) into one
service. `mounts/` is where the forked mounts live: one directory per mount per
tier, and one shared `state.json` registry.

This is a PROTO-SPEC the family is building alongside monoforge and flowforge,
not a frozen law. dhaupin/gistory is the first testbed (`mounts/README.md` +
`mounts/state.json` there, 2026-10-28); railyard is the first real home. The
parity ask rides to dhaupin/vant and dhaupin/packstruct, so the
models/mounts/packs rigs all speak public/private/local the same way.

    mounts/
      public/<mount>/     # payload ships upstream (dhaupin/<mount>)
      private/<mount>/    # shared inside the ecosystem (install-visible, not public)
      local/<mount>/      # never pushes anywhere
      state.json          # the registry: tier, tree, repo, boot contents per mount

All three tiers are VISIBLE at first (owner call 2026-10-29). The `.gitignore`
lines for `private/` and `local/` are written but commented out, so dev happens
in-repo. Uncomment them the day those tiers must stop pushing anywhere; no
migration is needed.

Each mount's `boot/` is carry space, not content:

    boot/tars/      # reproducible <mount>-staging-git-<date>.tar.gz snapshots
    boot/handoff/   # transport payloads: chunk/b64 carriers, overlay patches
    boot/stone/     # the mount's own stones (svg)

## Contracts

- **The staging trees stay where they are.** `mounts/` holds PAYLOADS only, the
  boot bytes of a mount. The tree a mount derives from lives beside the registry
  (`monoforge-staging/`, `flowforge-staging/`), and move day untars
  `boot/tars/<mount>-staging-*.tar.gz` into the standalone repos.
- **The ferry is path-blind.** A ferry resolves each mount's boot through a
  `boot_tars()`-style helper, and the snapshot-filename chain (today's tar is
  never its own seed) stays byte-deterministic.
- **The registry is one file.** `state.json` is the single source of truth for
  tier, tree, repo, and boot contents. Register a mount there, then land bytes.
