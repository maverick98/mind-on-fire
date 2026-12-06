# Lesson 2: New Chat, Recents and a conversation’s identity

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Find New Chat and the list of previous conversations. Continue this course conversation when asking for clarification of the same lesson.

## Why this layer follows

A chat gives work an identity and history. Understanding that identity prepares you for the later distinction between a chat, one user request and several model calls.

## Under the hood

New Chat starts a separate conversation. Recents and search help retrieve earlier work. A chat can contain many requests. A single request can later involve several internal model/tool exchanges. Starting another conversation does not create a new copy of the files or a newly trained model. Shared project context and memory are separate from the new chat’s own transcript.

## Theory

An event log is an ordered record of changes. A simplified conversation state can be reconstructed by folding an update function over its recorded events. A missing event or partial observation window limits what a client can reconstruct. We use this model now for intuition and return to actual event types in Lesson 12.

## Mathematical model

s_n=\operatorname{fold}(\delta,s_0,[e_1,\ldots,e_n])

- Start with an empty teaching state s₀.
- Apply each event’s state transition in order.
- A chat identifier chooses which event sequence is being interpreted; it is not a proof that external operations succeeded.

Our synthetic conversation has exactly three model requests per user request. With x user requests, it has 3x model requests. Real request counts vary with tool feedback.

## Experiment

Write two follow-ups for this course and one unrelated task. Decide which belongs in the current chat and explain why.

## Explain it back

An acknowledgement returns a new chat ID. Has a later test already passed?

Worked reasoning: No. An identity or admission acknowledgement identifies work; a later terminal result and test output provide completion evidence.

## Sources

- [Chats and projects](https://learn.chatgpt.com/docs/projects)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
