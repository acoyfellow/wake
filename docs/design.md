# Wake design

Wake is deliberately small.

## Storage

Default root: `~/.wake`.

Override per invocation:

```sh
wake --home /tmp/wake-demo start --objective "demo"
```

Override per environment:

```sh
WAKE_HOME=/tmp/wake-demo wake resume
```

## Run resolution

Wake resolves a run in this order:

1. `--id`
2. `WAKE_RUN_ID`
3. `active` pointer
4. `last` pointer
5. newest run directory

That is the sessionless continuity primitive.

## Journal

Events are appended to `journal.ndjson`.

A malformed trailing line is skipped so a partial write does not wedge resume.

## Handoff

`wake handoff` closes the work thread and writes `HANDOFF.md`.

`wake resume` reads `HANDOFF.md` if present, otherwise renders current state.
