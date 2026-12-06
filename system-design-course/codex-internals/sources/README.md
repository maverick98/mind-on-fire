# Immutable teaching sources

Repository: https://github.com/openai/codex

Revision: `99f47d6e9a3546c14c43af99c7a58fa6bd130548`

This historical public revision was selected from a source link in OpenAI's agent-loop article. It is a stable teaching baseline, not a claim about the latest release or this installed desktop application.

Thirty files, including the Apache-2.0 license, are stored locally. `manifest.json` records upstream paths, SHA-256 digests, line counts and symbols. `view/` contains generated browser-readable copies with line anchors. The full Codex workspace and Rust dependency graph are not included.

`node build/check.mjs` verifies snapshot hashes. The builder checks every walkthrough symbol against the downloaded index and extracts real source lines. This validates references, not a compiled production binary's behavior.

Original upstream license: [LICENSE](LICENSE). Source snapshots and excerpts retain that license. The original educational harness under `examples/` is a separate teaching implementation.
