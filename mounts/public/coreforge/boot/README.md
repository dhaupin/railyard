# boot - coreforge (staging mount)

Carry space for the coreforge mount, not content. The tree this mount derives from lives beside the registry (`coreforge-staging/`); `mounts/` holds the boot bytes only.

    boot/tars/      # coreforge-staging-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # coreforge's stones (svg)

Pending: no payload has landed yet. coreforge is registered as a public mount in `mounts/state.json`; its boot bytes arrive when the ferry runs.
