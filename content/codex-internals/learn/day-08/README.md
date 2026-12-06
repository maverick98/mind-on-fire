# Lesson 8: Memory, saved chats and learned weights

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Memory controls, saved conversations and files can all preserve information, but they do so in different ways.

## Why this layer follows

“It remembers” is ambiguous. You must identify which state changed before explaining learning or persistence.

## Under the hood

A transcript records conversation. A file stores explicit content. A memory feature can select useful context from eligible past work; local Codex memory has controls separate from ChatGPT web. In ordinary inference, supplying these materials conditions a response without requiring an immediate update to the model’s learned weights. Memory may be delayed, selective or unavailable.

## Theory

Distinguish parameter state θ from request input x and external persistent state m. A response distribution can change because x or selected m changed while θ is fixed. A training step instead computes a new θ using optimization. This state decomposition will later connect few-shot learning, retrieval and fine-tuning.

## Mathematical model

p_\theta(y\mid x,\operatorname{Retrieve}(m,x))\quad\text{versus}\quad\theta'=\theta-\eta\nabla_\theta L

- Conditioning changes the arguments used by an existing model.
- Retrieval chooses external information.
- Optimization changes the model parameters themselves. These operations have different persistence and cost.

Our toy memory selector returns exactly two records for each of x independent questions, giving 2x record uses. This counts uses, not unique records or trained parameters.

## Experiment

Trace one course preference through message history, a saved notes file and optional memory. State what was actually observed versus assumed.

## Explain it back

A fact disappears from an answer in a new conversation. Give two explanations besides catastrophic weight loss.

Worked reasoning: The fact may not have been supplied in the new context, or a retrieval/memory selection may have omitted it. Inspect the input pathway before attributing it to training.

## Sources

- [Memories](https://learn.chatgpt.com/docs/customization/memories)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
