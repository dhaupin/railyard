---
title: Overview
description: "The composer over the struct family: mounts, gates, one door, three faces."
layout: default
permalink: /
---

# railyard

The composer over the struct family. Twenty trees, one roster, one door: the forges do the work, railyard routes it. These pages are the yard's engineering notes, written for whoever maintains the door next.

## The notes

- [Publishing the package]({{ site.baseurl }}/publishing/) - the railyard-core lane: the manual 0.x publish, the trusted publisher, and the 1.0.0 flip.
- [CI runners]({{ site.baseurl }}/ci-runners/) - why private-repo minutes are the constraint, and what to do about them.
- [The landing copy]({{ site.baseurl }}/landing-copy/) - the copy and the family census behind it.
- [The OSS file set]({{ site.baseurl }}/oss-files/) - the files every tree needs, and how to put them there.
- [The fresh-history flip]({{ site.baseurl }}/oss-publish/) - taking a tree public without shipping its private history.

## The shape

The verb catalog is declared once (`lib/verbs.js`) and projected onto three faces - CLI, MCP, headless HTTP - through one door (`lib/api.js`). Every write gates before it writes, the gates run in a pipeline where the first refusal wins, and every refusal is a registered `railyard_*` code. The registry (`mounts/state.json`) is the truth surface: a read verb answers from it and never invents.

The source is [dhaupin/railyard](https://github.com/dhaupin/railyard), and the site it drives is [railyard.creadev.org](https://railyard.creadev.org).
