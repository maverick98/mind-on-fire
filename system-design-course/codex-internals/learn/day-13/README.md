# Lesson 13: Context: what reaches the next model request?

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The conversation may be long, yet each inference request has a finite input allowance.

## Why this layer follows

A saved history is not identical to the selected model input. This distinction explains omissions without jumping to mysterious model forgetting.

## Under the hood

The runtime projects history into a request, includes applicable instructions and tool definitions, adds selected observations and reserves capacity for output. Some recorded data may be excluded, shortened or compacted. Count in tokens using the relevant tokenizer; raw bytes and characters are different units.

## Theory

Context construction is constrained selection. A simple formulation chooses items with values and token costs under a budget. Real dependencies matter: a tool result may require its call or provenance to remain interpretable. A greedy “most recent text” rule can lose a crucial early constraint.

## Mathematical model

\max_{z_i\in\{0,1\}}\sum_i v_i z_i\quad\text{s.t.}\quad\sum_i c_i z_i\le B

- vᵢ is a task-dependent utility, not a measured internal attention weight.
- cᵢ is the item’s token cost.
- Dependencies and authority constraints require extra conditions beyond this illustrative knapsack model.

The toy has 100 token units after fixed overhead. Reserving x units for output leaves 100−x for selectable history.

## Experiment

Allocate a 100-unit input among instructions, file excerpts, tool schemas and output reserve. Justify one omitted item.

## Explain it back

Why can retaining a tool result without its provenance be harmful?

Worked reasoning: Its scope, freshness and relationship to the question may become ambiguous. Utility depends on linked context, not isolated length.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
