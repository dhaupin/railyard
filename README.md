# railyard

The factory that drives the struct-family forges. railyard composes
[flowforge](https://github.com/dhaupin/flowforge) (the site shell) and
[monoforge](https://github.com/dhaupin/monoforge) (the fleet factory) into one
service: mint, cut, create, update, push, track, download.

Status: skeleton. The `mounts/{public,private,local}` registry exists and the
two forges are registered as public mounts. A web interface comes later.

## Layout

    factory.json        the product identity (name, species, pitch, version)
    mounts/             the mount registry: public/private/local tiers + state.json
    labs/               the rolling work log + the PRD

## The mounts registry

See [mounts/README.md](./mounts/README.md). Three tiers (public ships upstream,
private is ecosystem-internal, local never pushes), one `state.json`. All three
tiers are visible while the spec is young; the `private/` and `local/` gitignore
lines are written and commented.

## Docs

- [labs/prd-railyard.md](./labs/prd-railyard.md) - what railyard is and how it relates to the forges
- [labs/TASKS.md](./labs/TASKS.md) - the work log
- [AGENTS.md](./AGENTS.md) - the agent cheat sheet
