# Lesson 12: Chats, turns, items and streamed events

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The conversation can show progress and several intermediate actions before one final answer.

## Why this layer follows

Different units of work explain why “one message” is not “one network request” and why a started item may still fail.

## Under the hood

A thread identifies the conversation. A turn groups work initiated by an input. Typed items represent messages or operations; streaming deltas update them. Correlation IDs associate events with requests. A reconnecting client can observe a suffix of events and therefore needs a snapshot or replay to interpret it.

## Theory

Use a partial order rather than assuming every event is globally ordered. Start precedes completion for one operation, but independent operations may interleave. A missing start in a partial capture does not prove a server violated its contract. State observer coverage before checking an invariant.

## Mathematical model

start(x)\prec finish(x),\qquad \prec\text{ need not totally order all items}

- Define ≺ as “happens before” in a complete valid trace.
- Transitivity relates dependent events.
- Two independent events can remain incomparable without violating causality.

A synthetic turn emits two complete item records. x turns emit 2x records, excluding streamed deltas.

## Experiment

Create an interleaved two-tool trace with IDs. Explain which orderings are required and which are incidental.

## Explain it back

Why is “every observed completion has an observed start” unsafe for a late subscriber?

Worked reasoning: The start may precede subscription. Check a complete replay or weaken the property to account for initial state.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
