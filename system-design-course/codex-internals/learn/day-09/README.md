# Lesson 9: Permissions: knowledge is different from authority

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

A request to read or change a file may proceed, be denied or require review depending on its actual operation and policy.

## Why this layer follows

The ability to suggest a command does not grant permission to execute it. Access is an enforced systems property.

## Under the hood

A tool exposes an interface. Policy decides which operations are authorized and when review is required. The operating system and sandbox constrain execution. These boundaries may differ for file access, network calls, browser actions and connected services. Changing the model or theme does not enlarge those boundaries.

## Theory

Effective capability is the intersection of permitted operations across applicable layers, not the maximum advertised by any one layer. A denial is evidence of a failed access attempt; it does not establish that a file is absent. Least privilege reduces the operations available to a mistaken or adversarial request.

## Mathematical model

A_{effective}=A_{tool}\cap A_{policy}\cap A_{OS}

- Membership must hold in every applicable permission set.
- Cardinalities alone do not determine an arbitrary intersection.
- The numeric example uses nested prefixes so its intersection size is well-defined.

Tool allows {1,…,10}, policy {1,…,8}, and OS {1,…,x}. Effective operation count is min(8,x), including zero at x=0.

## Experiment

Classify reading an allowed file, writing a protected file and uploading a document as different operations. State what evidence would confirm each completed.

## Explain it back

A file read returns permission denied. What can you conclude?

Worked reasoning: This operation did not obtain readable contents under the current access conditions. File existence and contents remain unresolved by that error alone.

## Sources

- [Sandbox and approvals](https://learn.chatgpt.com/docs/sandboxing)
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [How your data is used to improve model performance](https://help.openai.com/en/articles/5722486-how-your-data-is-used-to-improve-model-performance)
- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
