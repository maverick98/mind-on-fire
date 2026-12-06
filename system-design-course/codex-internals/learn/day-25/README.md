# Lesson 25: Tests as evidence: Bayesian diagnosis and contracts

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

After an edit, the agent may run tests and report their output. Passing selected tests is bounded evidence.

## Why this layer follows

You need to distinguish test execution, test adequacy and correctness claims.

## Under the hood

A test exercises a behavior under controlled inputs. Regression checks protect known contracts; failure injection explores error paths. The agent should report what ran, whether it finished and what remains untested. Mocked success does not prove an external service works. A test that mirrors implementation details may miss the actual defect.

## Theory

Bayesian diagnosis connects a test outcome with a prior and likelihood model. Sensitivity and false-positive rate determine how diagnostic a failure is. These quantities are usually unknown in ordinary software testing; the equation is a reasoning tool, not a claim of calibrated Codex beliefs.

## Mathematical model

P(B\mid F)=\frac{P(F\mid B)P(B)}{P(F\mid B)P(B)+P(F\mid\neg B)P(\neg B)}

- B denotes a relevant bug and F the observed failure.
- Assume B and ¬B exhaust the hypothesis space.
- Likelihoods must apply to the actual test and failure mode.

With bug prior x%, sensitivity 0.9 and false-positive rate 0.1, compute the posterior percentage. At x=20, it is about 69.23%.

## Experiment

Design one regression case and one failure-injection case for the read→patch→test task. Explain which false conclusion each prevents.

## Explain it back

Give a failure that a schema-only test cannot detect.

Worked reasoning: A well-shaped request might target the wrong account, use a stale value or violate a behavioral requirement. Test semantics separately.

## Sources

- [Pinned public Codex source](https://github.com/openai/codex/tree/99f47d6e9a3546c14c43af99c7a58fa6bd130548)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
