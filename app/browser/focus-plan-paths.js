const task = (id, subject, label, href, pdf, requires, checks) => ({
  id, subject, label, href, pdf, requires, checks, minutes: 20
});

export const paths = [
  { id: "rl", label: "Reinforcement Learning", hint: "Sutton & Barto · all 15 chapters", page: "/reinforcement-learning.html", tasks: [
    task("rl-returns", "rl", "Returns from a finished episode", "/reinforcement-learning.html#monte-carlo-lab",
      "/study-pdf/sutton-barto-rl.pdf#page=127", [], [
        ["When can the first Monte Carlo update for an episode use its full return?",
          ["Immediately after the first action", "Once the episode finishes", "Only when the policy stops changing"], 1,
          "The full return includes rewards after the visit, so the episode must finish."],
        ["With γ = 1, the remaining rewards after a visit are 0, 0, and 1. What is its return?",
          ["0", "1", "3"], 1, "Add the three rewards. Only the final reward contributes."]
      ]),
    task("rl-visits", "rl", "First-visit and every-visit Monte Carlo", "/reinforcement-learning.html#soap-bubble-lab",
      "/study-pdf/sutton-barto-rl.pdf#page=127", ["rl-returns"], [
        ["A is visited twice in one episode. Which returns does first-visit MC for A include?",
          ["The return after the first A", "The return after the last A", "Both returns"], 0,
          "First-visit MC contributes at most one return per state in an episode."],
        ["A has returns 3 and 1 in episode one, then return 0 in episode two. What does every-visit MC average?",
          ["3 and 0", "1 and 0", "3, 1, and 0"], 2,
          "Every visit contributes its own return, including the second A in the first episode."]
      ])
  ] },
  { id: "nt", label: "Number Theory", hint: "Anupam Saikia · all 10 modules", page: "/number-theory.html", tasks: [
    task("nt-phi", "nt", "Euler’s phi and prime powers", "/number-theory.html#module-3-phi-prime-powers",
      "/study-pdf/nptel-number-theory-module3-lec2.pdf#page=2", [], [
        ["Why is the last column crossed out in the p-column grid for pᵏ?",
          ["Each last entry is prime", "Each last entry is a multiple of p", "Each last entry is coprime to p"], 1,
          "Every row ends at a multiple of p, the only prime factor of pᵏ."],
        ["How many candidates do you cross out when computing φ(3³)?",
          ["3", "9", "18"], 1, "There are 27 candidates and three per row. Cross out one in each of the nine rows."]
      ]),
    task("nt-euler", "nt", "Euler’s theorem and coprime residues", "/number-theory.html#quick-euler",
      "/study-pdf/nptel-number-theory-module3-lec2.pdf#page=4", ["nt-phi"], [
        ["Why can the proof cancel the product of the reduced residues modulo n?",
          ["The product is smaller than n", "Every factor is coprime to n", "The modulus must be prime"], 1,
          "A product of factors coprime to n is itself coprime to n and has an inverse modulo n."],
        ["Why can Euler’s theorem not be directly applied to base 6 with modulus 9?",
          ["The modulus is odd", "The base is smaller than the modulus", "The base and modulus share a factor of 3"], 2,
          "Euler’s theorem needs gcd(a,n)=1. Here gcd(6,9)=3."]
      ]),
    task("nt-rsa", "nt", "RSA correctness and the two moduli", "/number-theory.html#module-3-rsa-worked-example",
      "/study-pdf/nptel-number-theory-module3-lec3.pdf#page=2", ["nt-euler"], [
        ["Which congruence is used to choose the decryption exponent f?",
          ["ef ≡ 1 (mod φ(n))", "ef ≡ 0 (mod φ(n))", "ef ≡ 1 (mod n)"], 0,
          "Bézout gives ef ≡ 1 modulo φ(n). Ciphertext and plaintext are reduced modulo n."],
        ["In the lesson, ef = 81 and φ(n) = 40. How does Euler simplify M⁸¹ when gcd(M,n)=1?",
          ["It erases the whole power", "It gives M × (M⁴⁰)² ≡ M modulo n", "It replaces 81 by 40 modulo n"], 1,
          "81 = 1 + 2 × 40, so each block M⁴⁰ contributes 1 modulo n."]
      ])
  ] },
  { id: "qm", label: "Quantum Mechanics · Griffiths", hint: "Introduction to Quantum Mechanics · all 11 chapters", page: "/quantum-griffiths.html", tasks: [
    task("qm-position", "qm", "Position probability and normalization", "/quantum-griffiths.html#griffiths-normalization",
      "/study-pdf/griffiths-quantum.pdf#page=26", [], [
        ["How do you get the probability of finding a particle in an interval?",
          ["Integrate ψ over the interval", "Integrate |ψ|² over the interval", "Use the maximum of |ψ|²"], 1,
          "The integral of |ψ|² gives interval probability. Over the entire domain it must be 1."],
        ["If a nonzero wave function is doubled, what happens to the integral of its squared magnitude?",
          ["It doubles", "It quadruples", "It stays the same"], 1,
          "Squaring the magnitude of 2ψ gives 4|ψ|², so the integral is multiplied by 4."]
      ]),
    task("qm-basis", "qm", "State vectors in a basis", "/study-pdf/griffiths-quantum.pdf#page=90",
      "/study-pdf/griffiths-quantum.pdf#page=90", ["qm-position"], [
        ["In a chosen basis, what do the components of a state vector represent?",
          ["The coefficients of the basis expansion", "A list of all possible positions", "The same probability for every outcome"], 0,
          "The coefficients specify how the basis vectors combine to give the state."],
        ["After a change of basis, what can change even though the physical state stays the same?",
          ["The vector’s coordinates", "Every probability prediction", "The norm of the state under orthonormal coordinates"], 0,
          "Coordinates describe the state relative to a chosen basis. The abstract state can stay the same."]
      ]),
    task("qm-phase", "qm", "Phase, density, and momentum", "/quantum-griffiths.html#griffiths-momentum",
      "/study-pdf/griffiths-quantum.pdf#page=26", ["qm-position"], [
        ["What does multiplication by e^(ikx) preserve?",
          ["Position density", "Momentum distribution for every state", "The whole wave function"], 0,
          "The phase has magnitude 1, so position density stays the same. A spatial phase can change momentum."],
        ["Two normalized states have the same |ψ(x)|². What can you conclude?",
          ["All measurement distributions coincide", "Their position probabilities coincide", "Their momentum probabilities coincide"], 1,
          "The position distribution depends on |ψ|². Comparing momentum generally requires phase information."]
      ])
  ] },
  { id: "shankar", label: "Quantum Mechanics · Shankar", hint: "Principles of Quantum Mechanics · all 21 lectures", page: "/quantum-physics.html", tasks: [] },
  { id: "fa", label: "Functional Analysis", hint: "Akhilesh Prasad · all 60 lectures", page: "/functional-analysis.html", tasks: [
    task("fa-inner", "fa", "Inner products and induced norms", "/functional-analysis.html#lecture-27-inner-product-rules",
      "", [], [
        ["Which expression defines the norm induced by an inner product?",
          ["⟨x,x⟩", "√⟨x,x⟩", "⟨x,0⟩"], 1,
          "The inner product of a vector with itself is its squared norm."],
        ["Why does the complex inner product conjugate one slot?",
          ["So the self-product uses |xᵢ|² and stays nonnegative", "So every inner product is real", "So vectors must have real coordinates"], 0,
          "Conjugation makes z times its conjugate equal to |z|² in the self-product."]
      ]),
    task("fa-l2", "fa", "Completeness of ℓ²", "/functional-analysis.html#lecture-30-l2-completeness",
      "", ["fa-inner"], [
        ["In the finite partial-sum argument, what stays fixed while the comparison row goes to infinity?",
          ["The starting row and the number of columns", "The comparison row", "The limit row’s coordinates vary with the comparison row"], 0,
          "Fix the starting row and a finite number of columns before passing to the coordinate limits."],
        ["Why may we then include more columns?",
          ["Only finitely many coordinates of the limit are nonzero", "The finite sums share one bound independent of the number of columns", "Each new term must be zero"], 1,
          "The partial sums are nondecreasing and share the same bound. Their limit is finite."]
      ]),
    task("fa-polarization", "fa", "Parallelogram law and polarization", "/functional-analysis.html#lecture-31-polarization-proof",
      "", ["fa-l2"], [
        ["For a real inner product, which operation cancels the cross terms?",
          ["Add ‖x+y‖² and ‖x−y‖²", "Subtract ‖x−y‖² from ‖x+y‖²", "Multiply the two norms"], 0,
          "Adding cancels the cross terms. Subtracting retains them and recovers four times the inner product."],
        ["What extra ingredient is needed to call an inner product space a Hilbert space?",
          ["Finite dimension", "Completeness in the induced norm", "Every vector has norm 1"], 1,
          "The inner product supplies the norm and Hilbert spaces are complete in that norm."]
      ]),
    task("fa-midpoint", "fa", "Closest-point proof in a Hilbert space", "/functional-analysis.html#lecture-32-minimum-norm",
      "", ["fa-polarization"], [
        ["Why is the midpoint of two candidates still an eligible candidate?",
          ["The set is closed", "The set is convex", "The space is complete"], 1,
          "Convexity keeps the segment and its midpoint inside the set."],
        ["Once the minimizing sequence converges in H, what keeps its limit inside C?",
          ["Closedness of C", "Convexity alone", "The parallelogram identity alone"], 0,
          "Completeness of H gives a limit in H. Closedness of C keeps that limit in C."]
      ])
  ] }
];
