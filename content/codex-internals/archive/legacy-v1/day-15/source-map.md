# Day 15: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## transform

[codex-rs/core/src/sandboxing/mod.rs:96](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/sandboxing/mod.rs#L96)

Compare the platform branches and what changes in the command/environment representation.

Read the full local snapshot at ../sources/codex-rs/core/src/sandboxing/mod.rs.

## exec_windows_sandbox

[codex-rs/core/src/exec.rs:221](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/exec.rs#L221)

Inspect Windows execution dispatch, policy serialization and elevated versus non-elevated capture choices.

Read the full local snapshot at ../sources/codex-rs/core/src/exec.rs.

## run_elevated_setup

[codex-rs/core/src/windows_sandbox.rs:22](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/windows_sandbox.rs#L22)

Identify the delegation boundary to codex_windows_sandbox. This wrapper is not the full Windows implementation.

Read the full local snapshot at ../sources/codex-rs/core/src/windows_sandbox.rs.
