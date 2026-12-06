# Day 1 lab — System boundaries and architectural map

## Prediction

For “read a file and summarize it,” identify which components must run and which persistent state can change.

## Procedure

1. Open the three source snapshots below; locate the named symbols and annotate each field.
2. Draw distinct process, module and trust boundaries using different line styles.
3. Trace a hypothetical failed read with valid syntax but insufficient OS permission.
4. Compare a final assistant claim with the kind of tool evidence needed to support it.

## Expected reasoning

A read may change conversation history without changing file content. Permission denial is an execution observation; it need not mean the model request failed.

## Extension

Repeat the diagram for a remote EPM read-only tool. Separate Planning authorization, local launcher permissions and the assistant’s interpretation; make no live EPM calls for this exercise.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
