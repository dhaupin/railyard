# boot - monoforge (staging mount)

Carry space for the monoforge mount, not content. The tree this mount derives from lives beside the registry (`monoforge-staging/`); `mounts/` holds the boot bytes only.

    boot/tars/      # monoforge-staging-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # monoforge's stones (svg)

Pending: no payload has landed yet. monoforge is registered as a public mount in `mounts/state.json`. Its move out of dhaupin/gistory is the next step: an agent cuts the staging tar, and railyard receives it here.
