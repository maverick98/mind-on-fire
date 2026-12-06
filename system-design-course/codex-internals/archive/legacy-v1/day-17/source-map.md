# Day 17: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## Event

[codex-rs/protocol/src/protocol.rs:616](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/protocol/src/protocol.rs#L616)

Inspect the event wrapper and identity representation. Compare it with EventMsg variants.

Read the full local snapshot at ../sources/codex-rs/protocol/src/protocol.rs.

## process_response

[codex-rs/app-server/src/message_processor.rs:232](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/app-server/src/message_processor.rs#L232)

Follow a received response into outgoing-message correlation rather than assuming it is a turn update.

Read the full local snapshot at ../sources/codex-rs/app-server/src/message_processor.rs.
