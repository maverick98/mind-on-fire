# Day 16: written exercises

## 1. Write a minimal valid interaction sequence and label message roles.

Rubric / worked answer:

Initialization request/response and required handshake completion, thread creation or resume, turn start acknowledgement, item notifications and terminal turn notification. Add correlation IDs only where appropriate; verify concrete fields against the pinned schema.

## 2. Explain why a tool-extension protocol is not automatically a good agent-client protocol.

Rubric / worked answer:

An agent client needs thread and turn lifecycle, progress, artifacts and interaction semantics. A tool contract exposes capabilities to an agent; superficially similar envelopes do not establish equivalent abstractions.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
