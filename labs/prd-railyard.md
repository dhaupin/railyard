# PRD: railyard (the forge yard)

**Status:** v0.6 - current (2026-10-29) · Owner: dhaupin **Role:** composer - the container the forges live in. It declares the suite and dispatches work across it. **Package:** a **service, not an npm package** (the components are the packages). `factory.json` carries the identity; version 0.13.0. **Core law:** the forges do the work; railyard routes it. **Family:** the six arms are **govstruct** (govern), **packstruct** (spec), **crashtest** (attack), **eyestruct** (watch), **poststruct** (audit) and **tresridge** (relate). The count is derived, not remembered: an arm is a member whose `role` is `arm` in `packs/public/family/members/`, and tresridge has carried that role since 1.6.0. The forges are **monoforge** (the repo stamp) and **coreforge** (the site rig); railyard composes them. Its siblings are monoforge and coreforge (formerly flowforge); its companion is vant (the Agent OS).

## 1. One-line pitch
railyard is the factory that drives the struct-family forges. It composes coreforge and monoforge into one service, and it is the first real home of the `mounts/{public,private,local}` registry.

## 2. Relationship to the forges
coreforge and monoforge are forges; neither owns the other. railyard is the container they live in: a railyard is where forges sit and where staged work is switched and dispatched. The naming decision and the mounts proto-spec are recorded in dhaupin/flowforge `labs/prd-flowforge.md` sections 11.1 and 11.2.

### 2.1 Two forges, and only one moved

The family has **two distinct forges**, and only one of them is railyard's:

- **dhaupin/creadev** - the **pub marketing forge**. It mints a basic site whose first commit is a birth certificate (backlinks in the README and commits). This forge **stays where it is**; railyard does not absorb it.
- **the gistory factory role** - the staging-mount and ferry machinery. This one is **retired** (dhaupin/gistory#37, 2026-11-02) and moves here to railyard's mount registry.

Do not conflate them: gistory's factory is gone and lands here; creadev's forge is alive and stays there.

## 2.5 The suite this composer declares

railyard's `mounts/state.json` and govstruct's `apps.json` are the same roster seen from two sides. The family the yard holds:

| member | role | what it is |
|---|---|---|
| govstruct | arm | the governor: the manifest, the render surfaces, the doctor over suite truth |
| packstruct | arm | the `/packs` spec every host cites |
| crashtest | arm | adversarial in-process QA; the verdict vocabulary |
| eyestruct | arm | deterministic capture, diff, committed visual memory |
| poststruct | arm | audit over what shipped; the family voice |
| monoforge | forge | stamps fleet repos from proven blocks |
| coreforge | forge | the landing plus docs site shell (formerly flowforge) |
| railyard | composer | this: the container the forges live in |
| gistory | factory | holds staging trees, ferries proven blocks (superseded by railyard's mount registry) |

The roster is **data**, not code. railyard owns the governance record (the `family` pack under `packs/public/`) and the operational record; govstruct is the whitebox frame that validates and renders the data, and it ships no family facts. The two records meet at `repo` plus `role`/`tier`.

## 3. Scope (draft)
- mint, cut, create, update, push, track, download
- hold the mounts registry
- a web interface later

## 4. Open questions
- What is the first end-to-end flow (a site minted by coreforge, stamped by monoforge, tracked here)?
- Deploy target for railyard's own site?

---

## 5. The meeting with govstruct (the same roster, two sides)

railyard's `mounts/state.json` and govstruct's `apps.json` are the **same roster seen from two sides** (govstruct PRD section 3.3):

    govstruct's apps.json          railyard's mounts/state.json
      who the member IS      <->     where the member's bytes COME FROM
      role, url, repo, status        tier, tree, repo, boot
                        meet at:  repo  +  role/tier

**The division of labour is clean and must stay clean:**

| question | who answers it |
|---|---|
| who is a member, what is its role, is it live | railyard (the canonical roster, `packs/public/family/`) |
| what rules must a member hold (floors, compliance) | railyard (`packs/public/family/compliance/`) |
| where does its staged payload live, which tier, what boot bytes | railyard (the operational record, `mounts/`) |
| does the data pass the frame's grammar, and what do the surfaces render | govstruct (the whitebox frame, delegated) |

The governance record and the operational record are both railyard's. govstruct is a frame: it takes a workspace (`govstruct.config.json` plus `members/` and `compliance/`) and doctors, checks, and renders it. railyard materializes that workspace from the `family` pack and delegates, so the frame never learns railyard's internals and railyard never reimplements the grammar. The two records still meet at `repo` + `tier`/`role`, and a **disagreement is drift** the frame's doctor refuses (the home-drift rule, govstruct PRD section 16.6).

### The home field

govstruct's manifest gains a `home` field naming the member's **ferry authority** (which factory owns its staging tree and bytes). railyard is the `home` for the mounts it holds. When a member's factory moves (gistory -> railyard, govstruct PRD section 16.6), the `home` flips and the doctor refuses the double-claim until the old registry retires its entry.

## 6. The stamp loop (agent-minted repos)

The owner wants a **vant agent to stamp** - mint a repo from the forges and register it - the way a human does at the railyard. Today the composer is human-driven; this section designs the agent face (govstruct PRD section 16.9).

    vant agent --door verb--> railyard --> monoforge new --> coreforge rig
         ^                        |              |
         |                        v              v
       reads roster          mounts/state.json   govstruct manifest
       (connector)           (the registry)      (the governance record)

The flow, each step riding a gate that already exists:

1. **Mint** - railyard runs `monoforge new`; the tree is born with `FORGE-TODO` slots, which are **failures, not warnings** (monoforge's law).
2. **Doctor** - `monoforge doctor` refuses while any slot is unfilled. An agent cannot stamp a placeholder.
3. **Register** - on green, railyard writes the mount entry and the family roster (`family/members/`) gains the member row; `family.sync` hands it to the frame.
4. **Verify** - `railyard family doctor` re-checks the new member through the frame like any other. **A stamp the suite refuses is not a member**, however green monoforge called it - two independent gates.

### The door (the agent-facing verb family)

railyard exposes its verbs over the same door pattern vant uses (typed refusals, honest absence, no sockets - the family's in-process law). The first verbs:

| verb | class | does |
|---|---|---|
| `railyard_mount_list` | read | the roster a UI or agent renders verbatim (never invents) |
| `railyard_mount_status` | read | one mount's tier, tree, repo, boot contents, landed/registered state |
| `railyard_stamp` | write | mint -> doctor -> lock -> register, refused typed at every gate |
| `railyard_ferry` | write | cut a payload in the old home, land it in the new (the delegation) |

A `railyard_stamp` that reaches step 2 with an unfilled slot refuses **typed**, naming the slot - it never writes a half-born mount silently.

## 7. The rename lands here first

The member `flowforge` is renamed **coreforge** (govstruct PRD section 16.5). The rename's blast radius includes this repo: `mounts/state.json` (`"flowforge"`, `"tree": "flowforge-staging/"`, `"repo": "dhaupin/flowforge"`), `factory.json`, and every prose mention. **railyard's registry is where the operational half of the rename lands** - the tree and repo move, and the mount id changes.

This is the first real test of the door: a rename is a `railyard_ferry` (the payload moves to the new tree) plus a mount-id change, and govstruct's doctor refuses the window where both names exist.

## 8. The battery gains the new laws

`scripts/check-railyard.cjs` already validates `factory.json` and `mounts/state.json` (shape, tiers, public boot READMEs, dash law, version truth). The new sections add checks, each with a fixture that breaks it (house rule 5):

- a mount id that collides with a govstruct member id under a different repo = drift;
- a `flowforge`/`coreforge` split (both present) = a rename in progress, refused;
- a registered mount with no landed payload is a **state**, reported, not a fail.

## 8.5 The ecosystem gaps that land here

govstruct's gap list (govstruct PRD section 18) names twelve; four of them are railyard's to answer, because railyard is the **write side** of the roster.

| gap | what railyard owes | section |
|---|---|---|
| **G1** write-path concurrency | `railyard_stamp` **opens a PR**, never commits to `main`; CI is the serializer (govstruct PRD 6.5) | 6 |
| **G5** credential delegation | a stamp runs under a **scoped, single-use grant** (vant's escrow pattern); the grant is logged to the same ledger as the mint | 6 |
| **G10** shared refusal vocabulary | every railyard refusal is a **registered code** (namespaced `railyard_*`), so govstruct's doctor can report it portably | 6 |
| **G12** roll-up address + cache | railyard reads govstruct's versioned roll-up (ETag + checksum), never a re-derived copy | 5 |
| **G13** fleet drift meter | the yard is where the meter runs at fleet scale: `railyard doctor --fleet` reads every mounted repo and reports drift on one page | 8.6 |
| **G14** audit ledger | every railyard action (stamp, mount, cut) appends one chained ledger entry; the grant spend is a row | 8.6 |
| **G15** source consistency | the stamp gate runs the S7 source packs, so a repo minted here is **born consistent** (tests, hygiene, naming, style, comment presence) | 8.7 |

The pair that matters most is **G1 + G5**: they are what make an agent-minted repo safe. A stamp that opens a PR (G1) and spends only a scoped grant (G5) is a write that a human reviews and a ledger records - the machine is governed exactly like a person.

### The stamp receipt (G1 + G5 together)

A stamp is slow and multi-gate, so it returns a **receipt id** and the agent polls (the traveler shape, section 6). The receipt carries:

- the mount id, the tier, the tree, and the repo it will register;
- the gate verdicts (`monoforge doctor`, then `govstruct doctor --suite`);
- the **grant** it spent (kind + scope + the ledger row), so the credential is auditable after the fact;
- the refusal code if any gate refused (G10), typed and nameable.

A receipt with an unspent grant and a green suite is a landed member. A receipt with a refused gate is a typed refusal, and **nothing was written** - the PR was never opened.

## 8.6 The fleet meter and the ledger (G13, G14)

govstruct's case study 16.10 measured the fleet and found drift everywhere: 23 of 35 repos with no engines floor, four floors where they exist, `poststruct` declared by no repo, CI ranging from 0 to 22 workflows. Railyard is where that meter runs at fleet scale - it already knows every mount, so it is the natural place to point the meter.

- **The fleet meter (G13).** `railyard doctor --fleet` walks every mount, reads each repo's live surfaces (engines, pins, workflows, lockfile, published version), and prints one page of drift. The per-repo `govstruct doctor` stays the authority; railyard is the fleet-scale reader.
- **The publish ledger lands first (G13, the `published version` surface).** The meter's published-version read is the first piece to land, because it is the one surface railyard can hold without touching a forge: `mounts/npm.json` records each package's tree version beside its registry latest, and `scripts/check-npm-tracking.cjs` keeps it honest offline (`--live` checks the registry). A row's status is DERIVED from its versions, never asserted - `latest == tree` is `published`, a dated-but-unshipped cut is `pending`, an unclaimed name is `held` - and a `pending`/`held` row must carry a note saying why. The forges own their cuts; the ledger is the fleet's read-only view of them.
- **The audit ledger (G14).** Every railyard action appends one entry to the chain (govstruct PRD 19): a stamp, a mount, a cut. The entry points at the receipt the action already produced - the stamp receipt, the grant spend - and chains to the prior hash. `railyard audit verify` and `govstruct audit verify` read the same shape, so a stranger verifies the yard's history offline.

The loop railyard already runs - **meter, refuse, migrate, record** - is the golden case (govstruct PRD 16.10) with the yard as the operator's console.

## 8.7 Source consistency at stamp time (G15)

govstruct ruled that source-level consistency is a **pack, not a fifth app** (govstruct PRD 16.11): five `check` packs under surface S7 - tests, hygiene, naming, style, comment presence. Railyard is where they run at **stamp time**, and that is the whole point of the two-tier model:

- a repo minted through the yard is **born consistent** - the S7 packs are part of the stamp gate, alongside `monoforge doctor` and `govstruct doctor`;
- a repo that later drifts is caught at **meter time** (`railyard doctor --fleet`, section 8.6) - the same packs, the same verdicts;
- **tone is not here.** The comment pack checks presence only; voice is poststruct's leg (govstruct PRD 16.11). The yard enforces structure, never style opinion - the packs are data (govstruct PRD 11).

So the yard's promise grows from "mints a correct repo" to "mints a correct, **consistent** repo" - the pattern enforced at birth, not hoped for after.

## 9. Open questions
- Does the door live in railyard (a verb family) or in vant (a connector that calls railyard's CLI)? Lean: **both** - railyard owns the verbs, vant owns the connector that speaks them (govstruct PRD section 16.8).
- Is the stamp loop synchronous (an agent waits) or a job (an agent polls a receipt)? Lean: **a job** - a stamp is slow and multi-gate, so it returns a receipt id and the agent polls, the same shape as a traveler.
- What is the first end-to-end flow (a site minted by coreforge, stamped by monoforge, tracked here)?
- Deploy target for railyard's own site?
