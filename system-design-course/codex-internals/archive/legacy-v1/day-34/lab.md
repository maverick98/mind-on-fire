# Day 34 lab — Vocabulary logits, decoding and likelihood gradients

## Prediction

Does greedy next-token selection always maximize sequence probability?

## Procedure

1. Construct a two-step probability tree where a locally best first token leads to a worse full sequence.
2. Derive the cross-entropy gradient.
3. Run its finite-difference test.
4. Compute perplexity at losses ln2, ln4 and ln8.

## Expected reasoning

Local choice, sequence likelihood and task correctness are distinct objectives.

## Extension

Implement a small top-p selector and explicitly define tie handling and boundary inclusion.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
