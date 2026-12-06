# Lesson 11: Press Send: trace one complete request

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Use one running example: “Read study-notes.txt, explain its open questions, then propose one improvement.” Watch the request trace advance one event at a time.

## Why this layer follows

You now know the controls. The next layer explains the work between Send and the final response.

## Under the hood

The agent runtime assembles model input, requests inference, interprets returned items and dispatches supported tool calls. Tool observations can become input to another inference request. A final answer ends the user-visible work for that run; a tool proposal is not a completed action. Failures or approvals can change the path.

## Theory

This is a feedback system: later decisions depend on observations from earlier actions. Open-loop text generation lacks this new environmental evidence. Feedback can improve decisions while still propagating misleading tool results, truncation or incorrect assumptions. Record each boundary rather than treating “the AI did it” as an explanation.

## Mathematical model

h_{t+1}=h_t\oplus a_t\oplus o_{t+1}

- h is the constructed interaction history; ⊕ appends an item.
- a is an action proposal and o the resulting observation.
- A later request conditions on selected history, not necessarily the entire unbounded log.

The fixture uses three inference requests per user turn. x turns therefore use 3x requests. The trace itself explains why the multiplier is only an assumption.

## Experiment

Draw the example trace and mark which stages read files, which generate tokens and which only display progress.

## Explain it back

Give a one-turn trace with two model calls and one read.

Worked reasoning: User request → inference proposing read → read observation → inference producing answer. The turn contains both calls.

## Sources

- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)
- [GPT-6.1 Sol official model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-sol)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
