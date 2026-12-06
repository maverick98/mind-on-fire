# Mind on Fire

A learning lab for computing, mathematics, and science.

## Learning paths

1. [Software System Design](system-design-course/index.html) covers systems architecture, mathematics, physics, practice labs, interviews, and Codex Internals.

On Windows, run [Start-Course.ps1](system-design-course/Start-Course.ps1). The local course opens at [http://127.0.0.1:8792](http://127.0.0.1:8792). See the [Software System Design guide](system-design-course/README.md) for labs, the local tutor, and course verification.

## Connect your study library

Keep the course and its PDF page index in Git. Store your personal library in Google Drive or another private file store. For Google Drive, use [Drive for desktop](https://support.google.com/drive/answer/13401938) so the course server can read the actual PDFs from a folder on your computer.

1. Keep the existing subfolders inside your library, including `system design books`, `safari`, and `Compilers`. You can place original Codex reading files in `Codex Originals` inside the library, preserving their relative paths.
2. Copy [mind-on-fire.local.example.json](mind-on-fire.local.example.json) to `mind-on-fire.local.json` beside this README. Set `materialsRoot` to the folder containing those subfolders. In JSON, double Windows backslashes or use forward slashes.
3. Open a PDF deep dive through the course server. Mind on Fire applies the original `#page=` fragment to the local PDF route. For offline access to streamed books, mark the folder or files **Available offline** in Drive for desktop.

You can also set the `MIND_ON_FIRE_MATERIALS` environment variable before starting the server. On Windows, the server falls back to `C:\personal\StudyMaterials` when a workspace `StudyMaterials` folder and explicit settings are absent.

The [Study Materials catalog](http://127.0.0.1:8792/material-library.html) organizes the folders by subject when you sign in. It shows original relative paths, separates study resources from supporting files, and can rescan after you add material. Add future materials to subject-named folders such as `Mathematics`, `Physics`, or `Artificial Intelligence/Deep Learning` to make classification easier.

## Study with the local tutor

Install the Windows x64 model with [Setup-Tutor.ps1](system-design-course/Setup-Tutor.ps1), then start the course. The default is Qwen3.5-4B, a 4-billion-parameter model in a 3.03 GB quantized GGUF file. Run the installer with `-Small` for Qwen2.5-1.5B, and set `COURSE_TUTOR_TIER=small` before starting the server if both models are installed. The model runs in llama.cpp on your computer. A custom loopback OpenAI-compatible provider can also be selected with `COURSE_TUTOR_URL` and `COURSE_TUTOR_MODEL`.

Register through [Study account](http://127.0.0.1:8792/study-account.html) and save the recovery code. Sign in with your username and password. **Forgot password?** accepts the saved code and rotates it on reset. A reset ends existing sign-ins. Registration and recovery work offline.

Open [Study journal](http://127.0.0.1:8792/study-journal.html) to see course sessions, sign-in and sign-out times, daily active study time, discussion recaps, mistakes, and reviews due. Open a topic and use **Recap this topic**, then **Test me on this topic**. A missed answer is due immediately. Successful checks schedule reviews after 1, 3, 7, 14, and 30 days. Tutor grading is provisional. The journal lives in `.study-data/progress.sqlite` and can be exported as JSON. Existing standalone assessment drafts have their own export.

To let the tutor use one Codex chat, add a `codexTranscript` property to your ignored `mind-on-fire.local.json`. Set it to the absolute path of that chat’s local `rollout-*.jsonl` file. Use forward slashes or escape Windows backslashes in JSON. The course reads the selected file as it changes. By default it is available to the first registered account. Set `codexAccount` to a local username to select a different owner. It selects relevant learner messages and available final replies for local inference. Delete the setting to disconnect the chat. Every local account has its own journal. A new clone starts without accounts, study history, models, or private PDFs.

## Build a career study plan

After signing in, open [Career plan](http://127.0.0.1:8792/career-plan.html). Add a LinkedIn PDF export or paste résumé text, verify the extraction, and enter a career goal. The first local account can import an optional `profile.pdf` from the checkout. PDF import uses Python with PyMuPDF or pypdf. Set `COURSE_PDF_PYTHON` to another Python executable if needed.

The plan distinguishes résumé signals and goals from practice evidence. Take a diagnostic, inspect the cited lessons and PDF pages, and let the local tutor prioritize the next checkpoint. Your saved résumé text, goal, and coaching notes stay with your account in the ignored SQLite database. The source PDF and local database are excluded from Git.

## Add learning material

Place a private PDF in your study library. Add a stable ID and its relative path to [study-pdfs.json](system-design-course/study-pdfs.json). Link to the checked viewer page from a lesson with `study-pdf/<id>.pdf#page=<number>`. Ask Codex to author the lesson, lab, rubric, and corrective links together. Existing tutor guides discover references from their sections. When adding a new standalone guide, register it in [tutor-contexts.mjs](system-design-course/tutor-contexts.mjs) and add its page to the course server allowlist.

## GitHub

Commit the course, labs, tutor code, and reading references. The local library, private settings, study database, and downloaded tutor runtime belong outside Git. Keep the repository private if you store personal notes or course drafts there, and share source materials according to their licenses.
