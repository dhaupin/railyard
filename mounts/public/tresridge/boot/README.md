# boot - tresridge (staging mount)

Carry space for the tresridge mount, not content. The tree this mount derives from lives beside the registry (`tresridge-staging/`); `mounts/` holds the boot bytes only.

    boot/tars/      # tresridge-staging-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # tresridge's stones (svg)

Pending: no payload has landed yet. tresridge is registered as a public mount in `mounts/state.json`; its boot bytes arrive when the ferry runs.
