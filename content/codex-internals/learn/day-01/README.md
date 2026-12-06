# Lesson 1: Your Codex window: places, actions and results

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Start with the sidebar, the conversation and the message box. Click each labeled area in the teaching map. Nothing in that map operates the real application.

## Why this layer follows

Before explaining how the system works, separate what you can see from what the system has actually done. A visible answer, a saved file and a running command are different objects.

## Under the hood

The application displays a selected conversation and its outputs. A view is a projection: it presents some recorded state, not the entire computer. Switching the selected chat changes what is displayed. It does not by itself revert files written by another chat. When a file preview opens, it is another way to inspect an output, not a new conversation.

## Theory

Model a small interface state as (selected chat, visible panel, draft). A navigation action changes the selected chat; typing changes the draft; opening an output changes the panel. This finite-state model explains observable transitions without claiming the desktop app literally stores this exact tuple.

## Mathematical model

v=\pi(s),\qquad s' = \delta(s,a)

- s denotes a teaching model of application state; a is a user action.
- δ maps a state and action to the next state; π selects the visible part.
- Different hidden states can produce the same visible view. A screenshot is therefore incomplete evidence of execution.

For a toy map with three visible regions per selected chat, x selected-chat snapshots contain 3x region observations. This is interface counting, not a performance model.

## Experiment

Locate the three regions in your actual window. Describe one action that changes the view and one that would change a file. Do not perform file changes for this exercise.

## Explain it back

A preview disappears when you change chats. Does that establish that its file was deleted?

Worked reasoning: No. View selection and file persistence are separate state. Check the file path or a file read before claiming deletion.

## Sources

- [Desktop guide](https://learn.chatgpt.com/docs/app)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
