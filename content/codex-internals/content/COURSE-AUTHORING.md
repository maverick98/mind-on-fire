# Maintaining the rewritten learning sequence

The current authoring sources are `spiral-01.js` through `spiral-05.js`, ten lessons each. `SPIRAL_ADD` assigns IDs in actual learning order. Each lesson explicitly authors its visible starting point, why the next layer matters, mechanism, theory, equation, derivation, worked model, misconception, counterfactual, animation stages and experiment.

`refs` identifies historical deep-source units from the original collection, not the learner's next lesson. `build/spiral.mjs` integrates those expositions, derivations and local source excerpts into the new lesson; it does not send the learner back through the old order. The first ten lessons introduce concrete state and controls before exposing deeper source reading as an optional preview.

`shared/spiral-models.js` contains explicit numerical functions. Do not use untrusted eval to compute exercises. Keep the worked description, formula, units and executable calculation aligned. Parameter sampling must produce a different transfer instance from the current daily calculation.

`shared/spiral.js` renders the new path and rules-based adaptation. Its version-2 browser key is separate from older records. A low score expands authored repair; repeated failure adds slower teach-back; module/comprehensive errors assign prerequisite repair. A written edit invalidates review. Written marks remain provisional.

`shared/materials-spiral.js` remaps the library to the new lesson IDs at runtime without modifying original source files or resource metadata on disk. Reading record IDs remain stable. The original catalog retains its audit history.

Build with `node build/build.mjs`. Check with `node build/check-spiral.mjs` and `node build/browser-spiral.mjs`. The latter needs the local server and installed Playwright runtime. `preview-spiral.mjs` captures a clean starting view and checks final readiness transitions.

Always distinguish observed behavior, current official documentation, pinned public source, published research techniques, teaching abstractions and undisclosed implementation details. Retain primary references and concrete assumption statements when expanding the course.
