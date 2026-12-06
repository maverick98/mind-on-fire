# Lesson 38: Long context and compaction as lossy compression

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A long conversation may be summarized so later work can continue within a finite input budget.

## Why this layer follows

Compaction can preserve task continuity while losing exact details. The important question is what information future decisions require.

## Under the hood

A history projection or compactor selects and rewrites recorded material. Durable source files can remain unchanged while the active input becomes shorter. Summaries should retain goals, constraints, decisions and unresolved evidence. Exact values or commitments may require direct source rereads rather than trusting a compressed paraphrase.

## Theory

Rate-distortion theory formalizes a tradeoff between representation size and task-dependent information loss. The distortion function matters: losing a stylistic aside and losing a required security constraint should not have equal cost. No small summary can preserve every distinction for every possible future question.

## Mathematical model

R(D)=\min_{p(\hat x|x):\mathbb E[d(X,\hat X)]\le D}I(X;\hat X)

- Choose a source distribution and a distortion measure.
- Constrain expected decision-relevant loss.
- The result is an analytical limit, not a literal implementation of Codex compaction.

A detail has x equally likely possibilities with no side information. Its entropy is log₂x bits. At x=8, three bits are needed on average for lossless identification.

## Experiment

Write a 100-word summary of an invented trace, then devise a future question it cannot answer. Revise the summary’s stated scope.

## Explain it back

Give two histories with the same summary but different answers to a future question.

Worked reasoning: Both summaries say “budget approved,” while one history approved 10 and the other 12. A later exact-budget question needs the lost distinction.

## Sources

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
