# Lesson 36: Repository search and retrieval as evidence selection

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

To answer a question about your repository, the agent may search filenames, symbols and text before reading selected regions.

## Why this layer follows

Retrieval determines which evidence the model gets. A generation failure can originate in search rather than reasoning.

## Under the hood

Lexical search matches terms; dense retrieval compares learned vectors; hybrid methods combine signals; rerankers reassess candidates. Permission filters and source freshness are part of correctness. The selected excerpt should retain path, revision and surrounding context so a claim can be checked.

## Theory

Cosine similarity is one ranking score, not truth or authority. Candidate recall bounds downstream success: a reranker cannot select a relevant document missing from its candidate set. Diagnose retrieval and answer generation separately by supplying known-good evidence directly.

## Mathematical model

score(q,d)=\frac{q^Td}{\|q\|\|d\|},\quad Recall@k=\frac{|R\cap Top_k|}{|R|}

- Define the relevant set R before evaluating.
- Check whether top-k candidates contain the needed evidence.
- Only then evaluate ranking order and faithful answer use.

For two unit vectors separated by x degrees, the score is cos(xπ/180). A score of 1 is still not a truth certificate.

## Experiment

Create five tiny code documents and two questions. Label relevance, compare lexical and vector ranking, and explain a false-positive match.

## Explain it back

How do you isolate generation failure from retrieval failure?

Worked reasoning: Inspect retrieval against labeled relevance, then provide the correct evidence directly and evaluate the answer with the same rubric.

## Sources

- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
