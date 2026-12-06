# Lesson 15: Embeddings: from IDs to trainable representations

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The model can relate different words and code fragments even though their token IDs are arbitrary integers.

## Why this layer follows

An integer identifier alone has no useful geometry. Learned vectors provide coordinates that the network can transform.

## Under the hood

An embedding matrix has one vector per vocabulary entry. Selecting a token performs a row lookup; equivalent one-hot multiplication is a mathematical description, not the most efficient implementation. Contextual layers subsequently change representations, so a static token embedding and a final contextual state are different objects.

## Theory

Similarity compares vectors under a chosen metric. Cosine removes vector magnitude, but it does not establish truth or synonymy in every context. Representation geometry is shaped by the training objective and surrounding computation. Inspect dimensions and normalization before interpreting a plot.

## Mathematical model

X=E[T],\quad E\in\mathbb R^{V\times d},\qquad \cos(u,v)=\frac{u^Tv}{\|u\|\|v\|}

- For n token IDs, lookup produces X of shape n×d.
- The embedding table contains Vd scalar parameters.
- Cosine is defined for nonzero vectors and measures direction rather than factual support.

Two unit vectors differing by x degrees have cosine cos(xπ/180). At 60° the value is 0.5.

## Experiment

Use a three-token, two-dimensional embedding table. Compute one-hot selection and row lookup and verify identical results.

## Explain it back

For V=1000 and d=64, how many embedding scalars are there? What shape results from 12 IDs?

Worked reasoning: 64,000 scalars in E; output shape 12×64. The token count and vocabulary size play different roles.

## Sources

- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)
- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
