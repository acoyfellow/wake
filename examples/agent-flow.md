# Agent flow

At session start:

```text
call wake_resume
```

If useful handoff exists, continue from it.

During work:

```text
wake_note decision / command / failure / file / next
```

At session end:

```text
wake_handoff
```

The next agent starts from the handoff, not the raw transcript.
