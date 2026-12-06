# Lesson 37: RAG end to end: ingestion, chunking and grounded answers

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Your local materials library supplies original sources. A production RAG system additionally needs reliable ingestion, indexing and answer evaluation.

## Why this layer follows

The RAG pipeline image is a system, not merely “put PDFs into a vector database.”

## Under the hood

Load and parse documents, preserve metadata, choose chunks, embed/index them, retrieve with access filters, rerank, then generate with citations. Bad extraction can destroy tables or reading order. Chunk overlap changes redundancy; stale indexes and incorrect permissions create separate failure modes. Observe every boundary.

## Theory

Retrieval metrics, answer faithfulness and task usefulness measure different properties. Reciprocal rank rewards early relevant results; recall measures coverage; a grounded answer must still entail its claims. The original RAG paper’s latent-document formulation is more specific than every modern search-then-prompt pipeline.

## Mathematical model

RR=1/r_{first},\quad Recall@k=|R\cap Top_k|/|R|

- Define relevance and whether all relevant documents are known.
- Compute ranking metrics independently of fluent answer quality.
- Audit citations for actual support and source freshness.

There are ten known relevant items. Retrieving x of them gives recall 100x/10 percent. Precision cannot be computed without the retrieved-set size.

## Experiment

Design an ingestion audit for one PDF with tables and headings. Compare two chunk sizes using retrieval and answer-support criteria.

## Explain it back

Why can smaller chunks improve matching while harming the final answer?

Worked reasoning: They can isolate useful terms but lose definitions, qualifiers or table context. Evaluate the full retrieval-plus-answer task, not embedding similarity alone.

## Sources

- [Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (Lewis et al., 2020)](https://arxiv.org/abs/2005.11401)
- [Lost in the Middle (Liu et al., 2023)](https://arxiv.org/abs/2307.03172)
- [GPT-4 Technical Report (OpenAI, 2023)](https://arxiv.org/abs/2303.08774)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
