# Day 22: source map

Baseline: 99f47d6e9a3546c14c43af99c7a58fa6bd130548. Public historical baseline, not a claim about the installed desktop build.

## Expectation

[codex-rs/core/tests/suite/approvals.rs:222](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/tests/suite/approvals.rs#L222)

Read what counts as a passing scenario in this test harness. Assertions define an operational grading rule.

Read the full local snapshot at ../sources/codex-rs/core/tests/suite/approvals.rs.

## fatal_tool_error_stops_turn_and_reports_error

[codex-rs/core/src/codex.rs:4091](https://github.com/openai/codex/blob/99f47d6e9a3546c14c43af99c7a58fa6bd130548/codex-rs/core/src/codex.rs#L4091)

Inspect a concrete expected failure outcome. Separate testing an error contract from measuring broad task success.

Read the full local snapshot at ../sources/codex-rs/core/src/codex.rs.
