# Day 42: written exercises

## 1. Derive the KV storage equation with units.

Rubric / worked answer:

Count L layers × B sequences × n positions × hKV heads × dh scalars × s bytes, then multiply by 2 for keys and values. State metadata, padding, quantization and eviction exclusions.

## 2. Explain prefill versus decode computation.

Rubric / worked answer:

Prefill processes a known prefix in a causal parallel pass; incremental decode reuses valid past state while generating new positions. Their arithmetic intensity and memory pressure can differ.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
