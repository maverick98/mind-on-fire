# Codex: from the window to the mathematics

This is the complete rewritten fifty-lesson course. Start at [index.html](index.html), or run Start-Course.ps1 for a stable local browser origin and saved progress.

## One course home

Use the root index.html as the single course home. Start-Course.ps1 opens that home through the local server. learn/index.html and start-here.html are compatibility redirects only; they do not contain separate course maps. Lessons and assessments live under learn/.

## Learning order

The current sequence is learn/day-01 through learn/day-50. Each lesson begins with a visible action or behavior, explains why the next layer matters, traces the mechanism, derives a mathematical model, supplies a computed SVG and colorful CSS 3D stage animation, connects source evidence, and checks understanding.

### Module 1: The window and everyday controls

- [Lesson 1: Your Codex window: places, actions and results](learn/day-01/lesson.html)
- [Lesson 2: New Chat, Recents and a conversation’s identity](learn/day-02/lesson.html)
- [Lesson 3: Projects, folders and shared work](learn/day-03/lesson.html)
- [Lesson 4: The composer, attachments and clear requests](learn/day-04/lesson.html)
- [Lesson 5: Settings: app behavior before agent internals](learn/day-05/lesson.html)

### Module 2: Models, instructions, memory and access

- [Lesson 6: Model names and reasoning effort](learn/day-06/lesson.html)
- [Lesson 7: Instructions, personalization and configuration scope](learn/day-07/lesson.html)
- [Lesson 8: Memory, saved chats and learned weights](learn/day-08/lesson.html)
- [Lesson 9: Permissions: knowledge is different from authority](learn/day-09/lesson.html)
- [Lesson 10: Plugins, skills and MCP: what connects to what?](learn/day-10/lesson.html)

### Module 3: One request becomes numerical input

- [Lesson 11: Press Send: trace one complete request](learn/day-11/lesson.html)
- [Lesson 12: Chats, turns, items and streamed events](learn/day-12/lesson.html)
- [Lesson 13: Context: what reaches the next model request?](learn/day-13/lesson.html)
- [Lesson 14: Tokens and BPE: text becomes discrete symbols](learn/day-14/lesson.html)
- [Lesson 15: Embeddings: from IDs to trainable representations](learn/day-15/lesson.html)

### Module 4: The transformer and generation

- [Lesson 16: Next-token probability, logits and likelihood](learn/day-16/lesson.html)
- [Lesson 17: Causal self-attention: routing information between tokens](learn/day-17/lesson.html)
- [Lesson 18: Decoder blocks, residual streams and gradients](learn/day-18/lesson.html)
- [Lesson 19: Positions, rotary embeddings and grouped-query heads](learn/day-19/lesson.html)
- [Lesson 20: Decoding: temperature, sampling and uncertainty](learn/day-20/lesson.html)

### Module 5: Tools, changes and verification

- [Lesson 21: Tool calls: structured intent becomes an operation](learn/day-21/lesson.html)
- [Lesson 22: Routing and parallel tool use](learn/day-22/lesson.html)
- [Lesson 23: Shells, processes, PTYs and execution sessions](learn/day-23/lesson.html)
- [Lesson 24: Patches, Git and state-changing operations](learn/day-24/lesson.html)
- [Lesson 25: Tests as evidence: Bayesian diagnosis and contracts](learn/day-25/lesson.html)

### Module 6: Training and reasoning

- [Lesson 26: Training data: where model capabilities come from](learn/day-26/lesson.html)
- [Lesson 27: Pretraining loss, backpropagation and optimizer state](learn/day-27/lesson.html)
- [Lesson 28: Scaling, compute allocation and training systems](learn/day-28/lesson.html)
- [Lesson 29: Instruction tuning, preferences and DPO](learn/day-29/lesson.html)
- [Lesson 30: Reasoning training, RL and inference-time verification](learn/day-30/lesson.html)

### Module 7: Inference and serving

- [Lesson 31: Where inference happens: device, provider and cloud](learn/day-31/lesson.html)
- [Lesson 32: Prefill, decoding and the KV cache](learn/day-32/lesson.html)
- [Lesson 33: GPU serving: rooflines, FlashAttention and paging](learn/day-33/lesson.html)
- [Lesson 34: Speculative decoding: faster generation with correction](learn/day-34/lesson.html)
- [Lesson 35: Compression: quantization, pruning and factorization](learn/day-35/lesson.html)

### Module 8: Retrieval, multimodality and specialization

- [Lesson 36: Repository search and retrieval as evidence selection](learn/day-36/lesson.html)
- [Lesson 37: RAG end to end: ingestion, chunking and grounded answers](learn/day-37/lesson.html)
- [Lesson 38: Long context and compaction as lossy compression](learn/day-38/lesson.html)
- [Lesson 39: Images, screenshots and multimodal representations](learn/day-39/lesson.html)
- [Lesson 40: Specialization: LoRA, distillation and small models](learn/day-40/lesson.html)

### Module 9: Runtime reliability and evaluation

- [Lesson 41: Client-server protocols, streaming and backpressure](learn/day-41/lesson.html)
- [Lesson 42: Async execution, ownership and cancellation](learn/day-42/lesson.html)
- [Lesson 43: Persistence, flush, replay and resume](learn/day-43/lesson.html)
- [Lesson 44: Observability: traces, latency and critical paths](learn/day-44/lesson.html)
- [Lesson 45: Evaluation statistics, calibration and controlled comparisons](learn/day-45/lesson.html)

### Module 10: Agent systems and technical defense

- [Lesson 46: Agent planning as feedback under partial observation](learn/day-46/lesson.html)
- [Lesson 47: Multiple agents and shared-state coordination](learn/day-47/lesson.html)
- [Lesson 48: Prompt injection, provenance and secure evidence flow](learn/day-48/lesson.html)
- [Lesson 49: Deployment, SLOs and operational reliability](learn/day-49/lesson.html)
- [Lesson 50: Capstone: defend the full window-to-model system](learn/day-50/lesson.html)

## Adaptive learning and assessments

- 200 daily objective items per full pass: three concept checks and one parameterized calculation per lesson.
- A separate fresh numerical transfer instance and written counterfactual in every lesson.
- Ten module checks, each with five new numerical instances and five written synthesis questions.
- A 100-item comprehensive review: fifty revisited concepts plus fifty fresh calculations. Reuse is explicitly labeled.
- A ten-task, 200-mark final written exam with integrated prompts, rubrics, draft persistence, optional timer and export.

Wrong concept answers select authored misconceptions, alternate cases and prerequisite/source revisits. Numerical failures expand the derivation and substitution repair. Two recent low daily scores request a slower dedicated repair session. Module/comprehensive failures assign specific lesson repairs. Fresh transfer, written self-review and your own comfort confirmation are required for the learning record to mark a lesson ready. All lessons remain browsable.

This is transparent, offline, rules-based adaptation. It does not call an AI service or automatically grade written reasoning. Written review and comfort are self-reported. Repeated practice scores are not certified mastery. Export your answers for independent review when needed.

## Sources and evidence

All fifty prior deep source units are integrated into the new lessons where appropriate; the rewrite does not merely link from a new introduction to the former order. The later lessons contain expandable deeper expositions, derivations and local code excerpts. The public source baseline is 99f47d6e9a3546c14c43af99c7a58fa6bd130548; it is historical evidence, not the installed desktop source. Exact private GPT architecture, training mixtures and serving hardware are not invented.

Your 180 originals remain in my_resources. Previously curated readings are placed into the relevant new lessons with original PDF page anchors and quality warnings. Reading placements can repeat when a source supports more than one layer. The searchable [materials library](materials.html), its lesson filters, its reading links and the reading paths within lessons all use the rewritten learning order. No source file was renamed or edited.

The Settings explorer covers documented groups and related controls. It has not been matched to an actual screenshot of your installed Settings panel. It does not change real app settings.

## Existing notes and progress

The sole active day-01 through day-50 folders are under learn/. Earlier folders and notes are preserved under archive/legacy-v1/. [Find preserved notes, topic mappings and browser progress backup](archive/legacy-v1/preserved-work.html). The archive includes an exact original-files.zip and a SHA-256 preservation manifest. Root advanced.html and assessments.html forward to the earlier archive; old /day-NN/ HTTP bookmarks are redirected by the course server. Rebuilds never recreate root day folders. Earlier browser records use codex-internals-course-v1 and codex-window-orientation-v1; neither is overwritten. The rewritten course uses codex-window-to-internals-v2 so old quiz scores do not falsely certify new lesson completion.

## Building and checking

Run node build/build.mjs, node build/check-spiral.mjs, and node build/browser-spiral.mjs. Browser checks need the installed Playwright runtime and the local course server. See [VALIDATION.md](VALIDATION.md) for observed results and limitations.


## Integrated protocol lectures

- [MCP](learn/protocols/mcp.html): after Lesson 21; current 2026-07-28 requests and separately labeled legacy handshake.
- [A2A](learn/protocols/a2a.html): after Lesson 47; pinned 1.0.1 schema, task lifecycle, delivery, security and reliability.
- [MCP vs A2A](learn/protocols/comparison.html): after both; architecture choice, current MCP Tasks nuance and composition.

These are part of the same course and learning record. Each section has adaptive checks and written self-review. Each lecture adds cumulative review, fresh numerical transfer, a written defense, interactive wire/3D views and executable original source. The models are offline teaching subsets, not live services or conformance-certified implementations.

[Your reviewed A2A folder](learn/protocols/resources.html) contains 29 indexed originals, with note pages reordered by their printed numbers, focused lecture reading tasks and version/source cautions. This includes 26 visuals, two saved articles and a link list. GIF review samples first/middle/final frames; the longer banking article is sampled, not independently verified end to end.
