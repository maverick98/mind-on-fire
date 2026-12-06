# Lesson 31: Where inference happens: device, provider and cloud

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Codex can read local files while obtaining model responses from a hosted provider. “Working locally” does not necessarily mean model weights run on your laptop.

## Why this layer follows

A deployment boundary explains latency, available tools and data movement more accurately than the application’s name.

## Under the hood

Separate the desktop client, agent runtime, inference endpoint, tool executor and storage. A cloud task may execute tools remotely; a local runtime may invoke a hosted model; a separately configured local model provider has different placement. Only documented configuration and observations establish which arrangement is active. The course does not inspect private serving infrastructure.

## Theory

End-to-end latency combines preparation, network transfer, queueing, prefill, decoding and tool work. Some stages overlap. Draw a component-and-dataflow map before summing times or making data-residency claims.

## Mathematical model

T\approx T_{prep}+T_{network}+T_{queue}+T_{prefill}+T_{decode}+T_{tools}

- Choose a sequential teaching trace before adding durations.
- Use a dependency graph when stages overlap.
- Model inference and tool execution can cross different network boundaries.

The toy trace has 0.2 s preparation, 0.3 s network and x/10 s provider computation. Its total is 0.5+x/10 seconds, excluding tools and queueing.

## Experiment

Draw hosted-model/local-tools and cloud-tools deployments. Annotate what data crosses each boundary and which details remain unverified.

## Explain it back

Can changing tool placement alter latency without changing the model?

Worked reasoning: Yes. Executor location changes network paths, data access and process startup while the inference endpoint can remain the same.

## Sources

- [Unrolling the Codex agent loop (OpenAI)](https://openai.com/index/unrolling-the-codex-agent-loop/)
- [GPT-6.1 Sol official model documentation](https://developers.openai.com/api/docs/models/gpt-6.1-sol)
- [Data controls in the OpenAI platform](https://developers.openai.com/api/docs/guides/your-data)
- [Reasoning models: official API guide](https://developers.openai.com/api/docs/guides/reasoning)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
