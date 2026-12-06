# Lesson 27: Pretraining loss, backpropagation and optimizer state

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

The model’s weights were adjusted before ordinary chat inference. Training changes parameters; using the trained model usually reads them.

## Why this layer follows

This is the mathematical layer behind learned next-token predictions.

## Under the hood

For supervised next-token targets, forward computation produces logits and cross-entropy loss. Backpropagation uses the chain rule to accumulate parameter gradients. An optimizer updates weights and may maintain momentum or second-moment state. Activation storage, gradients and optimizer state make training memory larger than weight storage alone.

## Theory

For softmax cross-entropy, the logit gradient is p−onehot(target). This local derivative feeds the network’s chain rule. Finite differences can check a tiny implementation. Large-scale training additionally requires numerical precision choices and distributed synchronization, which affect performance and stability.

## Mathematical model

\ell=-z_y+\log\sum_j e^{z_j},\quad\frac{\partial\ell}{\partial z_i}=p_i-\mathbf1[i=y]

- Differentiate the selected target logit.
- Differentiate log-sum-exp to obtain softmax.
- The gradient components sum to zero because a constant logit shift leaves probabilities unchanged.

For scalar θ=2, gradient g=x/10 and learning rate 0.1, one SGD update gives θ′=2−0.01x. This scalar example isolates update arithmetic.

## Experiment

Run the tiny bigram training example, inspect the analytic gradient and compare a finite-difference derivative under a declared step size.

## Explain it back

Derive the two-logit gradient when probabilities are [0.8,0.2] and the second token is the target.

Worked reasoning: Subtract [0,1] to obtain [0.8,−0.8]. A gradient descent update tends to reduce the first logit and increase the second.

## Sources

- [Improving Language Understanding by Generative Pre-Training (Radford et al., 2018)](https://cdn.openai.com/research-covers/language-unsupervised/language_understanding_paper.pdf)
- [Language Models are Few-Shot Learners (Brown et al., 2020)](https://arxiv.org/abs/2005.14165)
- [Training Compute-Optimal Large Language Models (Hoffmann et al., 2022)](https://arxiv.org/abs/2203.15556)
- [Language Models are Unsupervised Multitask Learners (Radford et al., 2019)](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)
- [Attention Is All You Need (Vaswani et al., 2017)](https://arxiv.org/abs/1706.03762)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
