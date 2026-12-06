# Lesson 6: Model names and reasoning effort

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Read the model label and reasoning-effort label as separate choices. Your earlier screenshot showed GPT-6.1 Sol and Medium.

## Why this layer follows

You can understand a control without pretending it reveals private architecture. Effort, model capability and permission to act are separate axes.

## Under the hood

The selected model generates responses and proposed actions. An effort control can adjust supported inference-time reasoning behavior. The display does not reveal exact token budgets, search algorithms, parameter counts or hardware. More deliberation can cost time and still fail. Compare complete task outcomes, not the apparent length of an explanation.

## Theory

A decision policy can trade quality, latency and cost. Let utility reward successful completion and penalize time and expense. The best setting depends on the task distribution and evaluation criteria. The animation uses independent candidates to illustrate a probability calculation; it is not an implementation of the Medium setting.

## Mathematical model

P(\text{at least one success})=1-(1-p)^k

- Failure of all k independent candidates has probability (1−p)^k.
- Complement that event to obtain at least one success.
- Independence and a reliable success detector are strong assumptions. Having a correct candidate is different from selecting it.

With independent success probability 0.4 per candidate, x candidates give 100(1−0.6ˣ) percent chance of at least one success. No effort label is mapped to x.

## Experiment

Design a paired comparison of two effort settings. State the test cases, success rubric and what information remains private.

## Explain it back

Why might a higher-effort setting have lower practical utility on a trivial task?

Worked reasoning: Its extra latency or cost may outweigh any quality gain. Compare measured task success, duration and cost under a declared utility.

## Sources

- [Reasoning effort](https://developers.openai.com/api/docs/guides/reasoning)
- [Learning to reason with LLMs (OpenAI, 2024)](https://openai.com/index/learning-to-reason-with-llms/)
- [GPT-6.1 Sol official model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-sol)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
