# Lesson 43: Persistence, flush, replay and resume

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A chat can resume later. Its saved history and the current filesystem may reflect different timelines.

## Why this layer follows

Durability requires explicit boundaries; a visible event is not necessarily flushed to durable storage.

## Under the hood

A recorder buffers and persists selected items. Flush and crash recovery affect how much survives. Replay reconstructs a conversation view, but external side effects should not be blindly re-executed. Resumed work must inspect current files or service state because they may have changed since the recorded observation.

## Theory

A durable prefix model distinguishes appended-but-unflushed records from persisted records. Exactly-once effects are difficult across independent systems without transactional coordination. Idempotency keys and reconciliation can reduce duplicate mutations, but must match the target service’s semantics.

## Mathematical model

0\le n_{durable}\le n_{recorded},\quad state_{view}=fold(events_{durable})

- Count records known to have crossed the durability boundary.
- Replay only recorded state transitions appropriate to the view.
- Do not equate replaying a display event with reissuing its external operation.

Flush occurs after every four complete records with no crash-safe intermediate writes. After x records, the durable prefix length is 4 floor(x/4).

## Experiment

Create a ten-event log with a crash before the third flush. Determine the durable prefix and unresolved external effects.

## Explain it back

Why should replay not blindly repeat every recorded tool call?

Worked reasoning: Some calls mutate external state and may already have succeeded. Replaying them can duplicate effects; reconstruct the view and reconcile state instead.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
