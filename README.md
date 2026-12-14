# Wake

Wake survives sessions.

It is sessionless work continuity for AI coding agents: a tiny local CLI/MCP server that records the context you meant to preserve, so a fresh agent can resume without knowing the old terminal, session id, or transcript.

## The problem

You stop working. Tomorrow you come back.

The useful thread is scattered across terminal scrollback, OpenCode sessions, raw transcripts, git state, and your memory.

Wake gives the work one small durable handoff:

- objective
- decisions
- attempts
- failures
- commands worth remembering
- changed files
- artifacts
- next step

## Install

```sh
npm install -g github:acoyfellow/wake
```

From source:

```sh
git clone https://github.com/acoyfellow/wake
cd wake
npm link
```

## 30-second demo

```sh
wake start --objective "fix parser regression"
wake note --kind decision --text "keep parser behavior backwards-compatible"
wake note --kind command --cmd "npm test" --exit 1
wake note --kind failure --text "lexer rejects numeric separators"
wake note --kind file --file src/parser/lexer.js
wake note --kind next --text "add lexer fixture, then patch numeric token parsing"
wake handoff --summary "parser regression triaged" --print
```

Tomorrow, in a fresh terminal or fresh agent:

```sh
wake resume
```

No session id required.

## CLI

```text
wake start    --objective "<text>"
wake note     --kind <decision|attempt|command|failure|file|artifact|path|next|note> [opts]
wake status   [--id <run>] [--json]
wake handoff  [--id <run>] [--summary "..."] [--next "..."] [--print]
wake resume   [--id <run>]
wake files    [--id <run>] --from-git
wake list     [--json] [--verbose]
wake path     [--id <run>] [--dir]
wake instructions
wake abandon  [--id <run>] [--reason "..."]
wake-mcp
```

Use `--home <path>` or `WAKE_HOME` to override the storage root.

## Storage

State lives under `~/.wake/` by default.

```text
~/.wake/
├── active
├── last
└── runs/
    └── wake_YYYYMMDD_HHMMSS_slug_hex/
        ├── run.json
        ├── journal.ndjson
        └── HANDOFF.md
```

`journal.ndjson` is append-only and tolerant of a malformed trailing line. `HANDOFF.md` is the human/agent-readable resume surface.

## MCP

Wake exposes the same continuity surface over stdio MCP.

Generic config:

```json
{
  "mcpServers": {
    "wake": { "command": "wake-mcp" }
  }
}
```

OpenCode config:

```json
{
  "mcp": {
    "wake": { "type": "local", "command": ["wake-mcp"] }
  }
}
```

Tools:

- `wake_resume`: get the current or most recent handoff. Call this first when resuming work.
- `wake_note`: append a structured note.
- `wake_handoff`: close a work thread and return the handoff.
- `wake_status`: return structured state.
- `wake_list`: list run ids.

## Wake vs Deja

Wake is a work handoff: pick up here.

Deja is durable memory: remember this later.

If the note dies with the task, put it in Wake. If it should help future unrelated tasks, put it in Deja.

Read the short guide: [`docs/wake-vs-deja.md`](docs/wake-vs-deja.md).

## What Wake is not

- Not a process spawner. For execution isolation, use Terrarium.
- Not a long-term memory layer. For durable facts, use Deja.
- Not a background orchestrator.
- Not a transcript store.
- No daemon, no shell hooks, no ambient capture.
- No remote sync, auth, dashboard, or team features.
- No diffs or patch storage. Git owns the actual changes.

Wake records what a future agent needs, not everything that happened.

## Agent ritual

Run `wake instructions` for a copy-pasteable agent ritual. In short: resume first, verify reality with git/tests, record durable decisions/failures/files/next steps as you work, and end with `wake handoff`.

Wake is only as good as what you record. It is a handoff journal, not automatic memory.

Useful dogfood commands:

- `wake instructions` prints the recommended agent ritual.
- `wake files --from-git` records changed files from `git status --porcelain`.
- `wake list --verbose` shows run status, objective, and next step.
- `wake path` prints the resolved `HANDOFF.md` path; `wake path --dir` prints the run directory.

Mutation safety: `wake note` and `wake files --from-git` target only an active run by default. Pass `--id <run>` to intentionally modify a handed-off or abandoned run.

## Safety note

Wake records exactly what you ask it to record. Do not put secrets, tokens, private keys, or sensitive command output into notes or `--output-tail`.

## Tests

```sh
npm test
```

## Status

0.0.1. Minimal on purpose.
