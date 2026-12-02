# boot - civic-bestiary (public mount)

Carry space for the civic-bestiary mount, not content. The tree this mount derives from is the adopted site tree (`civic-bestiary/`); `mounts/` holds the boot bytes only. No `civic-bestiary-staging/` tree exists because the site was adopted from the coreforge template rather than stamped.

    boot/tars/      # civic-bestiary-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # civic-bestiary's stones (svg)

Pending: no payload has landed yet. civic-bestiary is registered as a public mount in `mounts/state.json`; its boot bytes arrive when the ferry runs.
