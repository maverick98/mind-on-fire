# Lesson authoring and acceptance standard

Status: specification; no lesson is certified complete by this file.

## Required depth

Every mechanism needs its purpose, owning component, state representation, transition rules, invariants, concurrency assumptions, failure behavior and source evidence. Explain relevant Rust constructs in context. Include at least one counterexample to an attractive but incorrect mental model.

## Mathematics

Define every variable, unit and assumption. Derive rather than merely display equations. Connect a derivation to a measurable behavior. Separate mathematical abstractions from implementation claims. Use graduate-level material when it clarifies the mechanism; do not force a mathematical analogy into every subsystem.

Potential tools: conditional probability and partial observability; finite-state and labeled transition systems; causal/partial-order reasoning; amortized complexity; constrained optimization; information theory; queueing and critical paths; experimental design and uncertainty estimation.

## Animation and interaction

Show mechanism state, not decorative activity. Provide step, replay and pause where applicable. Match visual events to explanatory text. Clearly label synthetic data and toy models. Label axes and units. Support keyboard operation, small screens and reduced motion. Include a static explanation equivalent to any 3D scene. Avoid suggesting that a 3D depiction is a literal neural or process layout.

## Source work

Record repository URL, commit SHA, platform and toolchain. Verify paths and symbols at that commit. Trace both successful and failing operations. Read relevant tests; explain what they do and do not establish. Do not claim a public implementation exactly matches the current desktop host.

## Lab acceptance

State the prediction before running. Keep measurements and observations separate from interpretation. Record controls and possible confounders. Run suitable checks and inspect rendered lesson pages before calling them complete. Never claim a simulation or animation has been tested if it has only been written.

## Knowledge check

Include a derivation when relevant, a source navigation task, a debugging scenario, a design tradeoff and an oral explanation prompt. Completion requires an explanation of the underlying mechanism, not recall of file names.
