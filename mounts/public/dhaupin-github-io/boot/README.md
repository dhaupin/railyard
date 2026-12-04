# boot - dhaupin-github-io (public mount)

Carry space for the docs hub mount, not content. The tree this mount derives from lives beside the registry (`dhaupin.github.io/`); `mounts/` holds the boot bytes only.

    boot/tars/      # dhaupin.github.io-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # the hub's stones (svg)

Pending: no payload has landed yet. The hub is registered as a public mount in `mounts/state.json`; its boot bytes arrive when the ferry runs.
