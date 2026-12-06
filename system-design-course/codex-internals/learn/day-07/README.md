# Lesson 7: Instructions, personalization and configuration scope

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Personalization and project instructions can guide responses. A one-off message can add task-specific direction.

## Why this layer follows

Before inspecting prompt construction, know why instructions from different places need provenance and precedence.

## Under the hood

Instructions can originate from the application, personal guidance, project files and the current request. Data inside a retrieved file can contain imperative text without becoming an authorized instruction. Configuration defaults and enforced requirements are also distinct: a preference cannot override a hard restriction merely by requesting it.

## Theory

Represent an instruction as (origin, scope, priority, content). Resolve applicable instructions by a declared policy; do not merge them as an untyped bag of text. A precedence relation addresses conflicts, whereas token-budget selection decides what fits. These are different problems even when both affect the final request.

## Mathematical model

I_{effective}=\operatorname{Resolve}(\{i:\operatorname{applies}(i,task)\})

- First filter by applicability and scope.
- Then resolve conflicting directives according to their authority.
- Retain provenance so quoted data cannot silently acquire higher authority.

A toy instruction budget has 15 slots. After reserving x for fixed guidance, 15−x remain. This does not model the actual priority policy.

## Experiment

Create a table separating your learning preference, this lesson’s task, a quoted paper passage and an enforced filesystem limit.

## Explain it back

Why can a valid configuration default fail to take effect?

Worked reasoning: A more specific applicable configuration or an enforced requirement may constrain it. Inspect the effective configuration and policy; do not infer it from one file.

## Sources

- [Configuration](https://learn.chatgpt.com/docs/config-file/config-basic)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
