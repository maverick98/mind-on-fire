# Day 2: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## ThreadManagerState

[codex-rs/core/src/thread_manager.rs:58](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/thread_manager.rs#L58)

Read the Arc/RwLock/HashMap nesting as lifetime, access synchronization and lookup structure, respectively.

Read the full local snapshot at ../sources/codex-rs/core/src/thread_manager.rs.

## ToolHandler

[codex-rs/core/src/tools/registry.rs:22](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/tools/registry.rs#L22)

Inspect the trait methods and Send + Sync requirement. Trace how a concrete handler can be used through a shared trait object.

Read the full local snapshot at ../sources/codex-rs/core/src/tools/registry.rs.
