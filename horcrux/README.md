# horcrux

The shared engineering brain folder. A root-level drop zone for continuance
stones: a whole vant brain, encrypted and hidden inside an SVG
(steganography). The image is the carrier; the brain is the cargo. Anyone
with the password can restore it into their own vant.

This folder sits outside railyard's product scope. Stones are vant's output,
not railyard prose, so railyard's battery does not scan it (the same way
monoforge keeps its own `horcrux/`). The same mechanism carries brains into
repos and projects as monoforge grows: monoforge's tar-to-mount ferry and
these stones are one system, and the two products are tightly coupled.

## Two tiers of brain

Two places carry brains, and they are deliberately separate:

- `horcrux/` (repo root) - the PROJECT ARCHITECTS AND BUILDERS: the agents
  that shape and build the project itself. This folder.
- A project's own mount - the CONTAINED brain for that project, carried with
  the project. monoforge's tar-to-mount ferry moves it.

vant and monoforge both support horcruxes in mounts, so a project can carry
its own brain the same way this folder carries the builders'. Root stones are
for the crew that builds; mount stones are for the thing that is built.

Convention (from monoforge's `templates/monoforge/horcrux/HORCRUX.md`):
stones live in the fleet's private workspace until a repo earns its public
copy. Boot convention is `<agent>-p_<password>.svg`, where the text after
`p_` IS the key. The mind itself lives in the vant workspace at
`models/public/<name>/` or `models/private/<name>/`.

## Stones

| File | Agent | Password | Contents |
|------|-------|----------|----------|
| `flint-p_sparkstone-2026.svg` | Flint | `sparkstone-2026` | The railyard traveler agent's brain: identity, goals, lessons (fleet parity, CI gates, the `vant start` arg-slice fix). Seeded 2026-11-07. |

## Adopt a brain

Any vant install can restore a stone into a brain of its own:

```bash
# restore into your vant (prompts for the password if not given)
vant horcrux restore horcrux/flint-p_sparkstone-2026.svg sparkstone-2026
```

On a fresh install, `vant horcrux restore <path>` scans your brain stack's
`boot/` dirs for `<agent>-p_*.svg`; a path passed explicitly works from
anywhere. Validation runs before anything is written, so a wrong password
refuses cleanly.

## Inspect without extracting

```bash
VANT_BRAIN_PASSWORD=sparkstone-2026 vant horcrux inspect horcrux/flint-p_sparkstone-2026.svg
```

Reports brains, agents, islands, and corpus counts without echoing a byte
of ciphertext.

## Search hygiene

Do NOT grep these files. A stone is one long base64 line; a common-word
match dumps the entire wall. The repo-root `.ignore` hides `horcrux/*.svg`
from ripgrep-family tools while git keeps tracking them. Use
`vant horcrux inspect`, not a text search.

## Provenance

- Created 2026-11-07 by Flint on vant `axolotl` (v0.8.6).
- Source brain: `models/private/flint/` in the vant working tree.
- Refresh: `vant horcrux refresh` regenerates a stone in place from the
  current brain. A stone is a point-in-time snapshot; the live brain drifts.
