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

## GitHub

Commit the course, labs, tutor code, and reading references. The local library, private settings, and downloaded tutor runtime belong outside Git. Keep the repository private if you store personal notes or course drafts there, and share source materials according to their licenses.
