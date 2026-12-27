---
title: Overview
description: "The composer over the struct family: mounts, gates, one door, three faces."
layout: default
permalink: /
---

# railyard

The composer over the struct family. One roster, one door: the forges do the work, railyard routes it. These pages are the yard's engineering notes, written for whoever maintains the door next.

## The notes

- [Publishing the package]({{ '/publishing/' | relative_url }}) - the railyard-core lane: OIDC publishing on a tag, 0.x included, and the verify leg that judges what the registry serves.
- [CI runners]({{ '/ci-runners/' | relative_url }}) - why private-repo minutes are the constraint, and what to do about them.
- [The landing copy]({{ '/landing-copy/' | relative_url }}) - the copy and the family census behind it.
- [The OSS file set]({{ '/oss-files/' | relative_url }}) - the files every tree needs, and how to put them there.
- [The fresh-history flip]({{ '/oss-publish/' | relative_url }}) - taking a tree public without shipping its private history.

## The shape

The verb catalog is declared once (`lib/verbs.js`) and projected onto three faces - CLI, MCP, headless HTTP - through one door (`lib/api.js`). Every write gates before it writes, the gates run in a pipeline where the first refusal wins, and every refusal is a registered `railyard_*` code. The registry (`mounts/state.json`) is the truth surface: a read verb answers from it and never invents.

The source is [dhaupin/railyard](https://github.com/dhaupin/railyard), and the site it drives is [railyard.creadev.org](https://railyard.creadev.org).
