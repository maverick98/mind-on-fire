# Day 32: written exercises

## 1. Prove softmax shift invariance and derive its Jacobian.

Rubric / worked answer:

Factor exp(c) from numerator/denominator for the shift. Differentiate each normalized exponential to get ai(δij−aj). State row-wise normalization.

## 2. Specify a test that detects future leakage.

Rubric / worked answer:

Keep Q/K and past values fixed, alter only values at positions later than i, and verify output i is unchanged under the causal mask. Also test the unmasked counterexample.

The five objective items and adaptive transfer questions run in lesson.html. Written work needs review; an objective quiz score does not grade these answers.
