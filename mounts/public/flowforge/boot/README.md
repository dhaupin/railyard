# boot - flowforge (staging mount)

Carry space for the flowforge mount, not content. The tree this mount derives
from lives beside the registry (`flowforge-staging/`); `mounts/` holds the boot
bytes only.

    boot/tars/      # flowforge-staging-git-<date>.tar.gz snapshots + the lock archive
    boot/handoff/   # transport payloads (chunk/b64 carriers, overlay patches)
    boot/stone/     # flowforge's stones (svg)

Pending: no payload has landed yet. flowforge is registered as a public mount in
`mounts/state.json`; its boot bytes arrive when the ferry runs.
