# Wake boundary

Wake survives sessions.

It records work state so a future agent can resume without knowing an old terminal, session id, or transcript.

Wake owns:

- objective
- decisions
- attempts
- failures
- commands worth remembering
- changed files
- artifacts
- next step
- `HANDOFF.md`
- `wake_resume`

Wake does not own:

- spawning agents
- child process lifecycle
- depth guards
- stdout/stderr streaming
- background loops
- long-term memory

Use Terrarium for execution isolation.
Use Deja for durable memory.
Use The Machine for background loops.
