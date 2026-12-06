# Day 8 lab — History projections and context budgets

## Prediction

Can raw history and prompt-ready history differ without losing an ordinary user message?

## Procedure

1. Compare raw_items with for_prompt.
2. Construct a toy history containing a call, output and non-prompt metadata.
3. Apply the stated budget with a 128k window and 20k fixed input overhead.
4. Delete the oldest call and identify the required pairing repair.

## Expected reasoning

Different projections can preserve useful conversation while omitting runtime-only records; budget arithmetic alone says nothing about semantic sufficiency.

## Extension

Construct two equally short histories where only one retains the information needed to debug a failure.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
