# Day 31 lab — From the Transformer to GPT: tokens and representations

## Prediction

Does a new prompt change the embedding matrix weights?

## Procedure

1. Read the historical sequence using the paper study prompts.
2. Run node examples/model-lab.mjs from the course root.
3. Trace embed and distinguish IDs, embedding rows and contextual values.
4. Compute table size for two vocabulary/width choices and record assumptions.

## Expected reasoning

Ordinary inference uses fixed weights; request-specific activations can change without parameter updates.

## Extension

Compare a fixed-width embedding table with tied input/output weights and quantify the parameter saving.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
