# Lesson 41: Client-server protocols, streaming and backpressure

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The window receives incremental progress while the agent is still working. A responsive view does not imply all underlying work has completed.

## Why this layer follows

The client and runtime need contracts for requests, replies and asynchronous notifications.

## Under the hood

A bidirectional protocol carries work requests, acknowledgements and later events. IDs correlate responses; snapshots or replay support reconnects. Producer/consumer speeds differ, so queues and backpressure matter. Dropping or coalescing display updates may be acceptable for one event class and invalid for another. Read the actual versioned contract.

## Theory

A bounded queue limits resident work but does not define what happens to excess arrivals. Blocking, rejection and loss are different policies. A stable average arrival rate alone does not prevent transient bursts. Protocol correctness includes error and disconnect behavior, not only a happy-path schema.

## Mathematical model

q_{t+1}=\min(K,\max(0,q_t+a_t-d_t))

- Choose discrete intervals and a service convention.
- Bound occupancy by K.
- Specify a separate policy for excess work; the clipped recurrence alone hides it.

With q₀=0, capacity 20, ten ticks and service four/tick, x arrivals/tick produce min(20,max(0,10(x−4))) queued items.

## Experiment

Design a reconnect scenario with missing progress events but a recoverable terminal outcome. State the server/client responsibilities.

## Explain it back

Which events might be safe to coalesce, and which should remain durable?

Worked reasoning: A transient progress percentage may be coalesced; a state-changing operation’s terminal outcome generally needs durable/correlatable treatment. Follow the actual contract.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
