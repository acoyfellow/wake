# Wake vs Deja

Read time: under 7 minutes.

## Short version

Wake is a work handoff.

Deja is durable memory.

Use Wake when the question is:

> What was I just doing, and what should happen next?

Use Deja when the question is:

> What should future agents remember as a lasting fact?

## The rule

If the note dies with the task, put it in Wake.

If the note should help future unrelated tasks, put it in Deja.

## Wake owns current work

Wake is for one thread of work.

Good Wake notes:

- objective for this task
- decisions made during this task
- failed attempts
- commands worth remembering
- files changed
- artifacts produced
- next step

Examples:

```text
Next step: add a lexer fixture for numeric separators.
```

```text
Failure: npm test fails in numeric-separator.test.js.
```

```text
Changed file: src/parser/lexer.js
```

Wake produces `HANDOFF.md` so the next agent can pick up the task without the old chat.

## Deja owns durable facts

Deja is for facts that should survive beyond one task.

Good Deja memories:

- user preferences
- project conventions
- stable architecture facts
- recurring gotchas
- durable decisions
- lessons future agents should reuse

Examples:

```text
This repo keeps parser fixtures under test/fixtures/parser.
```

```text
The team prefers compatibility patches over parser rewrites.
```

```text
Do not use snapshots for parser behavior tests in this repo.
```

Deja helps future agents recall durable knowledge across tasks.

## Same fact, different layer

Wake:

```text
Tried global token normalization; it broke three tests.
```

Deja:

```text
Avoid global token normalization in this parser; compatibility tests depend on original token spelling.
```

Wake records what happened in the task.

Deja records the reusable lesson.

## Good flow

1. Start work with Wake.
2. Record task state in Wake as you go.
3. End with `wake handoff`.
4. Promote only durable lessons to Deja.

Do not put every Wake note into Deja.

Deja should stay small and useful.

## Quick decision table

| Question | Use |
|---|---|
| What is the current objective? | Wake |
| What is the next step? | Wake |
| What command failed? | Wake |
| What files changed? | Wake |
| What artifact did this task produce? | Wake |
| What does this user prefer? | Deja |
| What convention does this repo follow? | Deja |
| What mistake should future agents avoid? | Deja |
| What architecture fact is stable? | Deja |

## Anti-patterns

Do not use Wake as a permanent knowledge base.

Do not use Deja as a task scratchpad.

Do not store secrets in either.

Do not trust either without checking reality: run `git status`, inspect files, and run relevant tests.

## One sentence

Wake says: pick up here.

Deja says: remember this later.
