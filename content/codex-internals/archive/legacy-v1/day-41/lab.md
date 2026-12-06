# Day 41 lab — Where inference happens: device, provider and cloud

## Prediction

A shell runs on your laptop. Does that prove GPT inference also runs there?

## Procedure

1. Draw all three deployment variants in the atlas.
2. Annotate model-input, model-output and tool-result arrows.
3. Inspect the public client interface without exposing credentials.
4. List additional evidence needed for region or hardware-specific claims.

## Expected reasoning

Component placement is independent: tool execution, harness execution and model inference can happen on different hosts.

## Extension

Add a remote EPM provider and identify a fourth authorization/data boundary.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
