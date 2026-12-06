# Day 19 lab — MCP, skills and external tool boundaries

## Prediction

Can Planning return a role denial even if the local provider starts correctly?

## Procedure

1. Draw the local-provider-to-service boundary map.
2. Inspect qualify_tools and call_tool.
3. Compare skill parsing with external invocation.
4. Classify fixture errors: local spawn failure, timeout, authentication failure and authorization denial.

## Expected reasoning

Each boundary has independent evidence and remediation. Do not reuse credentials or weaken policy to conceal a boundary failure.

## Extension

Specify a read-only EPM tool contract with explicit environment, application and POV requirements using fictitious data.

Record observations and source evidence separately from interpretation. See lesson.html for the interactive model and quiz.
