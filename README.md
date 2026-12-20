# Mind on Fire

A learning lab for computing, mathematics, and science.

## Project layout

- [`app/`](app/) contains the local server, account and tutor code, browser interface, launchers, and regression checks.
- [`content/`](content/) contains the curriculum, lessons, question banks, reading references, and worked labs.
- `StudyMaterials/` or your configured library folder holds the local subject folders. The default and local `Library/` locations are ignored by Git along with accounts, progress, and model downloads.

[Technical design and interactive architecture](content/mindfire-technical-design.html)

## Learning paths

1. [Read Mindfire online](https://maverick98.github.io/mind-on-fire/) covers systems architecture, mathematics, physics, practice labs, interviews, and Codex Internals.

## Run locally

Install Node.js 24 LTS or later. The app uses Node’s built-in SQLite and has no npm install step. From a clone of this repository, run one of the following commands.

**Windows PowerShell**

```powershell
.\app\Start-Course.ps1
```

**Manual launch**

```sh
node app/serve.mjs
```

Open the [local sign-in page](http://127.0.0.1:8792/), create an account, and follow the links to a learning path. The study library and tutor model are optional setup steps. See the [course guide](content/README.md) for labs and browser verification.

## Connect your study library

Git tracks the course and its PDF page index. Keep the actual `Library/` folder in your private Google Drive or another private file store. With [Drive for desktop](https://support.google.com/drive/answer/13401938), point Mindfire at the Drive-backed folder that contains the subject folders so it can open PDFs with their exact page links.

1. Put new material in a subject folder such as `Mathematics`, `Physics`, `Computer Science`, `Software Engineering`, `Statistics`, or `Artificial Intelligence/Deep Learning`. Keep multi-file projects together. An organized library’s `.mind-on-fire-library.json` maps original filenames to their current locations so established PDF links still open. A legacy library without that file can still use its original folder layout.
2. Copy [mind-on-fire.local.example.json](mind-on-fire.local.example.json) to `mind-on-fire.local.json` beside this README. Set `materialsRoot` to the folder containing those subfolders. In JSON, double Windows backslashes or use forward slashes.
3. Open a PDF deep dive through the course server. Mind on Fire applies the original `#page=` fragment to the local PDF route. For offline access to streamed books, mark the folder or files **Available offline** in Drive for desktop.

You can also set the `MIND_ON_FIRE_MATERIALS` environment variable before starting the server. On Windows, the server falls back to `C:\personal\StudyMaterials` when a workspace `StudyMaterials` folder and explicit settings are absent.

The [Study Materials catalog](http://127.0.0.1:8792/material-library.html) organizes the folders by subject when you sign in. It shows the active folder and separates study resources from supporting files. Use **Add materials** to upload files or create a subject subfolder. You can also add files or folders in Explorer. Choose **Rescan library** to refresh immediately, or reopen the app to scan the library at startup. Uploads preserve any existing file with the same name and accept files up to 512 MB each.

After **Rescan library**, Mind on Fire extracts searchable text by PDF viewer page in the background. Startup and uploads also queue PDFs for indexing. New or changed PDFs get priority. The catalog shows indexing progress. The local tutor retrieves matching pages to answer doubts, and the Career plan refreshes its recommended readings when the index changes. Image-only pages need OCR before their text can be searched. PDF extraction uses the same local Python and PyMuPDF or pypdf setup as résumé import.

## Study with the local tutor

Install the Windows x64 model with [Setup-Tutor.ps1](app/Setup-Tutor.ps1), then start the course. The default is Qwen3.5-4B, a 4-billion-parameter model in a 3.03 GB quantized GGUF file. Run the installer with `-Small` for Qwen2.5-1.5B, and set `COURSE_TUTOR_TIER=small` before starting the server if both models are installed. The model runs in llama.cpp on your computer. With the installed Qwen3.5-4B model, check **Deeper reasoning (slower)** in the tutor when you want it to spend extra time on a difficult question or a review. A custom loopback OpenAI-compatible provider can also be selected with `COURSE_TUTOR_URL` and `COURSE_TUTOR_MODEL`.

In the Focus Plan, choose **Start today’s session** on a scheduled task. The local tutor uses that lesson, any readable PDF text from its exact viewer page, and a relevant saved correction. It teaches in three steps before showing the written quiz. The provisional review is saved in the local journal; the scheduled mastery check remains separate. This session does not require a Codex connection.

The launcher opens [Study account](http://127.0.0.1:8792/study-account.html?start=1) first. Register and save the recovery code, or continue with an existing session. Sign in with your username and password. **Forgot password?** accepts the saved code and rotates it on reset. A reset ends existing sign-ins. Registration and recovery work offline.

Open [Study journal](http://127.0.0.1:8792/study-journal.html) to see course sessions, sign-in and sign-out times, daily active study time, discussion recaps, mistakes, and reviews due. Open a topic and use **Recap this topic**, then **Test me on this topic**. A missed answer is due immediately. Successful checks schedule reviews after 1, 3, 7, 14, and 30 days. Tutor grading is provisional. The journal lives in `.study-data/progress.sqlite` and can be exported as JSON. Existing standalone assessment drafts have their own export.

To connect a Codex chat, add a `codexTranscript` property to your ignored `mind-on-fire.local.json`. Set it to the absolute path of that chat’s local `rollout-*.jsonl` file. Use forward slashes or escape Windows backslashes in JSON. Add a `codexTranscripts` array of absolute rollout paths to connect additional chats. The course reads the selected files as they change. By default it is available to the first registered account. Set `codexAccount` to a local username to select a different owner. It keeps short questions with recognizable study topics and rejects work markers, including Oracle terms, internal links, and credentials. Assistant replies are not kept by the feed. Set `codexPrimaryOnly` to `true` to restrict the feed to the primary transcript and disable other imports for that learner. Remove a path from the settings to disconnect that chat. The Study journal syncs recognized technical doubts on open and offers **Sync chat study topics** and **Quiz me**. Imported doubts are due for a first quiz. Graded practice drives review spacing and progress. Every local account has its own journal. A new clone starts without accounts, study history, models, or private PDFs.

The Learning report card separates Mindfire’s focused study estimate from Codex chat engagement. The Codex numbers use only timestamps in connected local transcripts. They sum gaps of up to five minutes that end in a recognized learning question, deduplicate overlapping intervals, and exclude gaps ending in an assistant reply and gaps longer than five minutes. Unconnected chats and time spent silently reading are outside this estimate.

## Bring in other conversations

Open [Chat feed](http://127.0.0.1:8792/chat-feed.html) to read your connected Codex chats or import a ChatGPT shared link, a chat export, or a pasted transcript. A shared link imports the visible text the sharing page exposes. If it only shows a preview or requires sign-in, paste the conversation or upload its export. Imports stay in the signed-in learner’s local SQLite data. The journal picks up recognized study questions and schedules quizzes.

## Study Quantum Physics

Open [Quantum Physics](http://127.0.0.1:8792/quantum-physics.html) for 21 lectures following R. Shankar’s *Principles of Quantum Mechanics*, second edition. Each lecture has a worked example, a Python lab, a written defense with tutor review, adaptive practice, and targeted reading. Put the local scan at `Library/Physics/Quantum Mechanics/qm_shankar.pdf` if it is not already in the library. The scan in this setup ends its main text at chapter 15. Chapters 16–21 include Shankar’s printed page references through the publisher and exact pages in open supplementary PDFs.

A separate [Griffiths path](http://127.0.0.1:8792/quantum-griffiths.html) starts with the wave function, an interactive probability lab, and a tutor exercise. Its chapter map follows the 1995 first edition and links to the exact chapter openings in the configured local PDF.

## Choose what to study next

After sign-in, **Study next** promotes links to the relevant lesson, tutor review, or lab. Missed practice and due reviews rise to the top. One spot is reserved for curriculum coverage when there is a unit to revisit or practice. The home page flags a visited unit as neglected after 14 days without recorded activity. **Quick recall** chooses a question from the review queue or your recent lessons and adds the result to the same spaced-review schedule. The **Learning report card** distinguishes signed-in time from estimated active study and shows practice outcomes and unresolved gaps. **Recently updated study materials** highlights recent local files, with relevant subjects first when available. Opening a page records a visit. Results from practice drive review spacing and provide evidence of understanding. **Study workspace** groups the journal, assessment, career plan, chat feed, library, and account and shows relevant activity where available.

## Build a career study plan

After signing in, open [Career plan](http://127.0.0.1:8792/career-plan.html). Add a LinkedIn PDF export or paste résumé text, verify the extraction, and enter a career goal. The first local account can import an optional `profile.pdf` from the checkout. PDF import uses Python with PyMuPDF or pypdf. Set `COURSE_PDF_PYTHON` to another Python executable if needed.

The plan distinguishes résumé signals and goals from practice evidence. Take a diagnostic, inspect the cited lessons and PDF pages, and let the local tutor prioritize the next checkpoint. Your saved résumé text, goal, and coaching notes stay with your account in the ignored SQLite database. The source PDF and local database are excluded from Git.

## Lesson design

Mindfire uses colorful, replayable visuals to walk through proofs and system behavior. See [project instructions](AGENTS.md#lesson-visuals) for the default style.

Study the application’s own data layer in [SQLite Internals](http://127.0.0.1:8792/sqlite-internals.html), including three walkthroughs and a disposable Match 80 lab.

## Use Mindfire on another computer

Clone the project, install Node.js, then follow **Run locally** and point the new clone at your private Google Drive library. The repository includes the [SQLite schema](app/study-schema.sql). The app creates a local study database on first use.

### Restore from the encrypted GitHub snapshot

Use a fresh clone before starting Mindfire. The snapshot includes your account, progress, and Daily Journal up to the time it was created.

1. Copy `study-backup.key` to `~/.mindfire-backup/` on the new computer through a private transfer. On Windows, this folder is under your user profile. You can set `MIND_ON_FIRE_BACKUP_KEY` to use a different path.
2. In the new checkout, run `node app/study-vault.mjs restore`. The command authenticates the snapshot and creates `.study-data/progress.sqlite`. It refuses to replace an existing database.
3. Start Mindfire and sign in with your existing account. A restored copy requires a fresh sign-in.

To refresh the GitHub snapshot on your study computer, run `node app/study-vault.mjs backup` and commit `backups/study-progress.sqlite.enc`. The first backup creates a random key in the private profile folder. Keep a separate copy of that key. Anyone who obtains both the key and the snapshot can open it. Each snapshot is a point-in-time copy. Changes made on two computers do not merge automatically.

For a private one-time transfer without GitHub, create a consistent backup on the original computer:

```sh
node app/backup-study.mjs "/path/to/private/mindfire-backup.sqlite"
```

Transfer the backup privately. With Mindfire stopped on the new computer, place the backup at `.study-data/progress.sqlite` in the fresh clone before starting it. Use a fresh clone for this restore so an existing learner database stays intact. The backup contains credentials in hashed form and personal study history. Keep the unencrypted backup out of Git and use one working database per computer. Changes do not sync automatically.

## Add learning material

Place a private PDF in your study library. Add a stable ID and its relative path to [study-pdfs.json](content/study-pdfs.json). Link to the checked viewer page from a lesson with `study-pdf/<id>.pdf#page=<number>`. Ask Codex to author the lesson, lab, rubric, and corrective links together. Existing tutor guides discover references from their sections. When adding a new standalone guide, register it in [tutor-contexts.mjs](app/tutor-contexts.mjs) and add its page to the course server allowlist.

## GitHub

Commit the course, labs, tutor code, and reading references. Git ignores `Library/`, `StudyMaterials/`, local settings, learner data, PDFs, and downloaded models. Each clone can point to a different library location.

[GitHub Actions](.github/workflows/check.yml) checks JavaScript syntax and starts the app with an empty library and an in-memory study database. The fuller browser suite described in the course guide uses Playwright and your configured library.
