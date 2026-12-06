# Day 4: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## Submission

[codex-rs/protocol/src/protocol.rs:57](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/protocol/src/protocol.rs#L57)

Inspect the operation wrapper and its identity. Compare a submission with the event type rather than treating them as the same object.

Read the full local snapshot at ../sources/codex-rs/protocol/src/protocol.rs.

## NewThread

[codex-rs/core/src/thread_manager.rs:41](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/thread_manager.rs#L41)

Read the returned thread identity, handle and configured-session information. Then follow start_thread.

Read the full local snapshot at ../sources/codex-rs/core/src/thread_manager.rs.
