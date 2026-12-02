# boot - civicbestiary (public mount)

Carry space for the civicbestiary mount, not content. The tree this mount derives from is the adopted site tree (`civicbestiary/`); `mounts/` holds the boot bytes only. No `civicbestiary-staging/` tree exists because the site was adopted from the coreforge template rather than stamped.

    boot/tars/      # civicbestiary-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # civicbestiary's stones (svg)

Pending: no payload has landed yet. civicbestiary is registered as a public mount in `mounts/state.json`; its boot bytes arrive when the ferry runs.
