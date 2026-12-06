# Lesson 3: Projects, folders and shared work

Open [lesson.html](lesson.html). This is the rewritten course in sequential learning order.

## Start with an observation

Use Projects to organize a continuing body of work. Our files are in C:\codex\codex-internals-course; the current conversation discusses those files.

## Why this layer follows

A project is an organizational/context boundary. A folder is a storage location. Confusing them leads to mistaken assumptions about sharing, copying and access.

## Under the hood

A project can group related chats. A local project can attach computer folders; other project types use different sources. Actual tools and permissions govern file access. Making a source available does not mean every file has been read. Separate the source’s availability, the contents actually inspected and the evidence cited in a response.

## Theory

Represent chats C, projects P and folders F as different sets with relations belongsTo ⊆ C×P and attachedTo ⊆ F×P. This relational model permits several chats to discuss one folder without identifying their transcripts with its files. An access decision additionally depends on the operation and effective policy.

## Mathematical model

R\subseteq C\times P,\quad A\subseteq F\times P

- An edge (c,p) says chat c belongs to project p.
- An edge (f,p) says folder f is attached to project p.
- Neither edge proves a particular read completed or that all operations on f are allowed.

In the toy project graph each of x projects has two distinct chats. There are 2x chat-to-project edges. Folder counts are deliberately unspecified.

## Experiment

Sketch this course project, the current chat and the course folder as three separate boxes. Add my_resources as a stored source collection.

## Explain it back

Two chats use the same notes file. Can their messages differ while both encounter the latest saved file?

Worked reasoning: Yes. Transcripts are separate; subsequent file reads can observe shared current filesystem state. State exactly which version each read observed.

## Sources

- [Local projects](https://learn.chatgpt.com/docs/projects#use-local-projects-for-folders-and-codebases)

The HTML lesson includes integrated deeper derivations, local source excerpts, interactive SVG/CSS 3D models and adaptive assessments.
