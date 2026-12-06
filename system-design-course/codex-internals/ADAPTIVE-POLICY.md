# Adaptive study policy

This is an offline, transparent, rules-based tutor. It selects and expands authored material. It does not send answers to an AI service or silently generate new prose.

## Evidence and decisions

- Each rewritten daily check has three concept questions and one generated numerical application. Target: at least 80% (with four equally weighted items this requires all four correct).
- Wrong-answer records retain the lesson, item index, concept and worked explanation, alongside the attempt score.
- Below target: the lesson inserts a misconception explanation, counterexample, prerequisite links, derivation scaffold and source revisit.
- Two recent below-target daily attempts expand a dedicated repair section with slower teach-back and experiment guidance. There is no imposed study duration.
- Numerical transfer is checked with a rounding tolerance. This establishes performance on that model instance, not every conceptual skill.
- A written counterfactual/teach-back and a prediction are saved per lesson. Editing the teach-back invalidates its prior review and comfort confirmation. The review checkbox is self-reported, not independent grading.
- Missed comprehensive items assign their lessons to the repair queue. Missed module numerical applications assign the relevant lesson and a calculation-repair reason.
- Assigned review takes priority on the course map. Clearing it requires a new daily score at target, a new passed transfer instance, and a new written self-review after the assignment.
- The Next button requires a completed practice/self-review record; the course map keeps all lessons browsable. Recommendations prioritize assigned repairs over new lessons.

## Assessments

1. Fifty daily quizzes: 200 objective items per full pass, plus fifty fresh transfer instances and fifty written counterfactuals.
2. Ten module quizzes: five new numerical applications each (50 total), plus five written synthesis questions each (50 total). All numerical items and written self-review are required for module readiness.
3. Comprehensive review: 100 questions, one sampled daily concept item and one generated numerical application per day. Concept items are reused; this is not an unseen certification test.
4. Final exam: ten integrated written/applied tasks, 200 marks, suggested 300 total minutes. Rubrics appear after submission. Entered marks are provisional self-assessments; independent review remains pending.

The rewritten route is sequential: learn/day-01 through learn/day-50. The old folders and records remain a separate archive. Current progress uses codex-window-to-internals-v2; old scores are not promoted into the new course. Passing the comprehensive review leads to the written exam, whose submission still requires independent review for any verified grade.

## Honest interpretation

The integrated MCP, A2A and comparison lectures store detailed records beneath `specials` in the same version-2 course record. Their 19 sections have 57 objective items in total, each with a targeted repair and written teach-back. Three-item section quizzes require all three correct; their cumulative reviews contain 38 deliberately revisited items in total and require all correct after section repairs. Each lecture also has a fresh two-answer numerical transfer and an explicit comfort choice. Nine additional written defense tasks have provisional self-assessment rubrics, separate from the main 200-mark exam. The recommended route inserts MCP after Lesson 21 and A2A followed by comparison after Lesson 47. Assigned lesson repairs and pending main-module integration checks retain priority.

Repeated questions can reward familiarity. Numerical checks do not grade oral explanations; checkboxes do not verify proofs. Local solutions are inspectable, so this is not a secure examination system. No score guarantees complete mastery.

Export the learning record or final answers for independent review. Codex can use that evidence in a subsequent chat to diagnose subtler misconceptions and revise actual lesson text. No automatic upload occurs.

## Storage

Progress, notes, answers and marks use browser localStorage. The localhost launcher gives a stable origin; file-URL storage behavior differs between browsers. Another profile or port has a separate record. Export periodically; clearing browser data can remove progress. There is no automatic cross-device synchronization.
