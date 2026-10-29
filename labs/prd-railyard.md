# PRD: railyard (the forge yard)

**Status:** stub (2026-10-29) - to be expanded
**Owner:** dhaupin
**Siblings:** [dhaupin/flowforge](https://github.com/dhaupin/flowforge) (the site shell), [dhaupin/monoforge](https://github.com/dhaupin/monoforge) (the fleet factory)

## 1. One-line pitch
railyard is the factory that drives the struct-family forges. It composes
flowforge and monoforge into one service, and it is the first real home of the
`mounts/{public,private,local}` registry.

## 2. Relationship to the forges
flowforge and monoforge are forges; neither owns the other. railyard is the
container they live in: a railyard is where forges sit and where staged work is
switched and dispatched. The naming decision and the mounts proto-spec are
recorded in dhaupin/flowforge `labs/prd-flowforge.md` sections 11.1 and 11.2.

## 3. Scope (draft)
- mint, cut, create, update, push, track, download
- hold the mounts registry
- a web interface later

## 4. Open questions
- What is the first end-to-end flow (a site minted by flowforge, stamped by
  monoforge, tracked here)?
- Deploy target for railyard's own site?
