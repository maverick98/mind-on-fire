# Validation record

## Duplicate day folders archived — 5 December 2026

Only learn/day-01 through learn/day-50 are active. All fifty former root folders were moved to archive/legacy-v1 after a verified exact ZIP backup. The manifest fingerprints 300 earlier files, fifty current notes files and all 212 resource files. SHA-256 comparisons confirmed all resource contents, current notes and 250 earlier Markdown files unchanged. Archived lesson viewers now use rebased shared assets; their original bytes are in original-files.zip. The builder no longer generates root day folders, including on a second build.

`node build/check-archive.mjs` passed for all fifty archived viewers and their local links, old HTTP bookmark redirects with query and fragment, old home/assessment compatibility addresses, separate old/current browser notes, and exact export of all three course storage records without mutation. These browser checks use an isolated test profile; they do not access or export the user's actual browser records. The preserved-work page provides that export in the user's original browser and origin. Cross-origin/file-URL storage is not automatically migrated. See validation/archive-report.json. Course structure, original source checks, special lectures and single-home navigation checks also passed.

## Single course home — 5 December 2026

The root index.html is the only rendered course home. learn/index.html and start-here.html are lightweight compatibility redirects; neither loads the course application. The current builder emits those redirects, and the retired orientation builder can no longer overwrite the root home. The existing launcher already opens the root URL.

`node build/check-navigation.mjs` passed: HTTP aliases (including learn/), file-URL redirects, JavaScript query/hash preservation, a no-JavaScript redirect fallback, preserved same-origin progress, root-directed lesson navigation and launcher configuration. See validation/navigation-report.json. The fifty-lesson static check also passes. No lesson content or learning-record format changed.

## Current addition: MCP, A2A, comparison and local A2A sources — 5 December 2026

Three special lectures are integrated into the same learning record and course path: MCP after Lesson 21; A2A and then MCP vs A2A after Lesson 47. Their baselines are MCP 2026-07-28 (with a separately labeled 2025-11-25 historical handshake) and A2A specification release 1.0.1 / interface version 1.0. Official versioned documents were checked; no claim is made that this installed Codex session uses A2A or a particular live MCP revision.

- `node --test examples/protocol-lab.test.mjs`: 12 tests pass for the declared original teaching subsets, including message validation, principal scoping, deduplication, terminal task behavior, duplicate artifact delivery, current MCP metadata, results/errors, numerical models and a coherent two-stream A2A clarification trace. These are not full SDK/server conformance tests.
- `node build/check-protocols.mjs`: three lectures, 19 sections, 57 section objective items, 38 cumulative items and nine written defense tasks. Checks mathematics rendering, modern/legacy MCP exchanges, A2A state transitions and terminal restart rejection, architecture switching, numerical models, repeated-error repair, cumulative repair, fresh transfer, shared main-course progress, persistence/export, provisional written marking, source readings, printed-order gallery, 209-record runtime library and selected 320/390 px layouts. No page errors, failed HTTP responses or external runtime requests. See validation/protocols-report.json.
- `node build/check-protocol-resources.mjs`: 29 originals retain their captured SHA-256 hashes; 20 note pages are mapped by printed number; 26 visuals, two saved articles and one link list are indexed; 39 focused lecture reading placements resolve. See validation/protocol-resources-report.json.
- `node build/preview-protocols.mjs`: confirms that a main-lesson save preserves a newer protocol record, and captures fresh lecture/resource previews. See validation/protocols-final-readiness.json. The existing preview-spiral.mjs also passes with the new protocol prerequisites included in its completed-course fixture.
- `node --test examples/harness.test.mjs examples/model-lab.test.mjs examples/protocol-lab.test.mjs`: all 32 tests pass across the existing harness/model examples and new protocol teaching subsets.
- The existing fifty-lesson static check still passes. Its full browser report below is the earlier run; the new protocol insertion/routing is checked separately.

The new source folder is exclusively my_resources/A2A. All 20 note images and the other visuals were reviewed; animated GIFs were sampled at first/middle/final frames. The collaboration article body was recovered from saved JSON and read; the longer banking article was sampled. No original page scripts or example code were executed. Custom schemas/framework diagrams and unverified forecasts are labeled, not promoted to normative protocol facts. The supplied Google historical blog URL was not retrievable; official specification/repository sources supplied the protocol baseline. Source previews, extracted text and annotations are derived artifacts; original resources are unchanged.

Screenshots under validation/*-protocol-lab.png were visually inspected. Light backgrounds are retained. Source images can retain their original colors. The lab uses no network transport, OAuth implementation or live agent delegation; production interoperability/security requires separate real implementations and tests.

## Current: full fifty-lesson rewrite — 4 December 2026

The home page and learn/day-01 through learn/day-50 form the current course, in sequential learning order. Every lesson has a newly authored visible starting point, transition rationale, mechanism, theory, mathematical derivation, worked example, stage trace, experiment and misconception/counterfactual. Relevant prior deep theory and code evidence are integrated into later lessons. Existing day folders, notes, resource originals and legacy progress keys remain intact.

Observed checks:

- `node build/check-spiral.mjs`: 50 sequential lessons, 10 modules, 200 daily objective items, 50 module numerical items, 50 module written prompts, 100 comprehensive items and a ten-task / 200-mark exam. All 50 previous deep source units remain covered. It checks source links, resource paths, parameter domains and selected independent arithmetic cases. The integrated prose count is approximately 27,000 words, including reused deeper treatments; it is not a count of wholly new prose. Equation/source placements can repeat across lessons.
- `node build/browser-spiral.mjs`: all 50 lessons render mathematics without MathJax errors; every 3D stepper, flat mode and computed SVG works. Checked actual attention-mask and training widgets, wrong/repeated-failure repairs, fresh transfer, written/comfort readiness, module repair assignment, all ten module checks, comprehensive grading, final exam draft/rubric/marks/export flow, preservation of the old record, remapped library filters/links and selected 320/390 px layouts. No page errors, failed HTTP responses or external runtime requests. Report: validation/spiral-browser-report.json.
- `node build/preview-spiral.mjs`: a fresh browser starts at Lesson 1; editing written work invalidates self-review; a passed comprehensive review recommends the final exam. Fresh home and non-flat 3D screenshots were visually inspected. Report: validation/spiral-readiness-report.json.
- `node --test examples/harness.test.mjs examples/model-lab.test.mjs`: all 20 executable harness/model mechanism tests passed.
- Existing `check.mjs` and `check-materials.mjs` pass for the preserved source baseline and 180 original in-scope resources.

Limits: tests establish the listed functionality, not educational effectiveness or learner mastery. Adaptation selects authored repairs and does not use an AI service. Written grading and comfort are self-reported. Current official product documentation and the user's earlier model screenshot inform the UI explanations; the installed Settings panel has not been visually inventoried. Published architecture/serving techniques do not disclose private GPT internals. No real app setting, external service or source resource was changed by the teaching simulations.

## Historical, superseded: window-first introduction only — 4 December 2026

The home page now starts with nine small interface lessons, including New Chat, Projects, the composer, model/effort and a 13-group Settings explorer. The prior fifty lessons remain in advanced.html as later references; they have not been completely rewritten into the new gradual sequence.

`node build/check-orientation.mjs` verifies the window map, every Settings group, wrong-answer repair, explicit comfort gates, 18 lesson questions and five concluding questions, the SVG/CSS 3D request stepper, flat view, notes/progress persistence, preservation of the older course record, and 320/390 px layouts. Screenshots were visually inspected. See validation/orientation-report.json. No real app settings were modified; the guide is based on current official documentation, not an installed-panel screenshot inventory.

The existing static course/source checks still pass. Earlier full-browser regression results below predate this introduction; they are not represented as a fresh full run of all fifty technical lessons.

## Historical: original expansion and resource-integration checks - 4 December 2026

The current course has 50 sessions, ten modules, 250 daily objective items per complete pass, 80 module items, 100 comprehensive-review items and a two-paper, 24-task / 200-mark final written exam. There are also three resource labs with 15 objective practice items.

Passed after the resource integration:

- `node build/check.mjs`: all 50 lesson structures, prerequisite order, reference keys, numerical cases, exam totals and immutable source hashes.
- `node build/check-materials.mjs`: all 180 indexed originals remain inside `my_resources`, sizes/links exist, 58 assignments across 33 lessons have valid resource IDs/page anchors, and the duplicate/misnamed LoRA copy is classified correctly.
- `node build/materials-browser-check.mjs`: search, filters, reading-state persistence, original PDF byte ranges, adaptive reading repair, three mathematical labs, lab grading/recommendations, the complete coverage audit and 320-pixel layouts.
- `node build/browser-check.mjs`: regression coverage across all 50 lessons and the existing assessment/adaptive flows, with no observed page errors or failed page requests.
- `node build/model-visual-check.mjs`: model demonstration SVG sizing and selected mobile layout checks from the model expansion.
- `node --test examples/model-lab.test.mjs`: all 12 tests passed for stable softmax, causal masking, cached-attention equivalence, finite-difference gradients, toy optimization, rotations, preference loss, KV accounting, quantization, acceptance, retrieval and placement.

Machine-readable results: [browser report](validation/browser-report.json), [materials report](validation/materials-report.json), [model visual report](validation/model-visual-report.json).

The local-materials library and representative first-page previews were rendered and visually inspected. This does not establish that every page of every user resource has been reviewed. No source material was edited. Core browser checks use an isolated synthetic learner record, not the user's actual progress.

The remaining sections document the original baseline checks and their scope.

Original baseline date: 3 December 2026 (client date, Asia/Kolkata).

## Course structure, mathematical models and source references

`node build/check.mjs` passed:

- All 30 lessons have the required sections, at least two formal models and verified source symbols.
- Each day has five objective items per attempt (four authored concept questions and one generated numerical application) and two written exercises.
- Six module quizzes have eight valid objective questions each; the final exam totals 100 marks across 12 tasks.
- Generated numerical answers are finite across sampled parameters; selected Bayes, Wilson, zero-failure, factorial and Amdahl results match independently specified expected values.
- All 30 local upstream files match their recorded SHA-256 digests.
- Every day has its lesson, source map, lab, exercises and notes file.

These checks verify content structure, reference integrity and selected mathematics. They are not a formal proof of every prose statement or of production Codex correctness.

## Educational implementation

`node --test examples/harness.test.mjs` passed all eight tests:

1. Denied in-memory mutation leaves state unchanged and returns an observation.
2. Call/result identity is preserved across recoverable tool errors.
3. Nonterminating proposals stop with a distinct budget outcome.
4. A pre-cancelled run performs no in-memory write.
5. Loading saved events does not repeat append effects.
6. A suffix projection obeys its cap, can lose early facts and returns independent data.
7. Unsafe object keys are rejected before mutation.
8. Unsupported record shapes are rejected.

`node examples/harness.mjs` also ran: it read 41, set 42, read 42 and returned an explicit final outcome. This is an in-memory teaching system, not an OS sandbox or a live-model evaluation.

## Browser behavior

Headless Microsoft Edge via Playwright checked all 30 lessons at 1365×960, with selected pages also checked at 320×850.

Verified behavior includes rendered mathematics, daily quiz fields, simulation controls, 3D stage and flat-view controls, responsive layout, incorrect-answer explanations, repeated-low-score repair insertion, local progress/notes persistence, transfer grading, explicit written self-review, module grading, all 60 comprehensive items, targeted comprehensive repair assignments, final-exam rubric reveal, provisional self-marking, record downloads and source line anchors.

The latest machine-readable result is [validation/browser-report.json](validation/browser-report.json). It records the exact checks from the most recent completed run. No page errors, failed HTTP responses or external runtime requests were observed in the passing runs. Browser tests use an isolated synthetic learner record, not the user's real progress.

## Visual inspection

The Day 1 desktop interactive section and colorful CSS 3D scene were rendered and visually inspected. Screenshots are under `validation/`:

- [Desktop introduction](validation/day-01-desktop.png)
- [Interactive models](validation/day-01-interactive.png)
- [3D scene](validation/day-01-3d.png)
- [Adaptive repair](validation/adaptive-repair.png)
- [Mobile introduction](validation/day-01-mobile.png)

Shared components and all-day browser smoke tests provide coverage beyond these screenshots. Every individual lesson was not manually inspected at every viewport or animation state.

## Deliberate limits

- Public Codex snapshots were read and indexed; the complete upstream Rust workspace was not built and its suite was not executed.
- The source baseline is historical and does not establish identity with the installed desktop binary.
- Simulations use declared analytical assumptions and synthetic parameters, not measured Codex performance.
- Written work and final-exam answers require review; provisional self-marks do not certify mastery.
- Adaptive behavior selects and expands authored content. It does not autonomously call a model to generate personalized prose.
