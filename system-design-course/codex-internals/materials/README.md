# Local materials integration

Source root: `C:/codex/codex-internals-course/my_resources` only.

## Inventory and review scope

180 files: 109 PDF, 59 PPTX, 10 DOCX and 2 TXT. The original files remain in place. No source notebook, script, macro or embedded code was executed.

- PDF: available bookmarks plus the first 14 pages for longer documents; up to 36 pages for short papers were extracted. This is bounded extraction, not a claim of complete reading.
- PPTX: text from up to the first 20 slides was sampled. Layout was not reviewed.
- DOCX: text was extracted for topic identification. Layout was not reviewed.
- Curated paper identities and selected book chapter bookmarks were checked separately. Representative first-page previews were rendered and inspected.
- Automated topic suggestions are distinguished from 58 manually selected reading tasks across 33 lessons.

The source folder includes 3 exact PDF duplicates. Three PDFs have no extractable text, and one PDF is empty. They remain indexed with limitations rather than silently being counted as reviewed content.

## Material-quality findings

The file labeled `8.Chain-of-Thought Prompting (2022).pdf` is an exact duplicate of the correctly labeled LoRA PDF. The file labeled `10.In-Context Learning & Induction Heads (2022).pdf` opens with *Language Models (Mostly) Know What They Know*, a calibration/self-knowledge paper. The library corrects display titles and flags the original names; the source files were not changed.

The local reasoning-model books include early-access drafts. The newer local draft's contents list chapters 1–3 and selected appendices; it must not be treated as the complete published book. The DeepSeek-R1 report and self-consistency paper provide separate additional readings.

Advanced theoretical transformer papers are optional. Their assumptions and conclusions should be studied without equating an analytical framework with a disclosed current GPT implementation. General background texts remain optional unless a specific lesson assigns them.

## Files and refresh

- `inventory.json`: file-level inventory of the selected root.
- `catalog.json`: review depth, warnings, topic candidates, curated assignments and original links.
- `previews/`: rendered first-page previews of the books/papers.

From the course root:

```powershell
python build/inventory_materials.py
python build/review_materials.py
python build/curate_resources.py
node build/build.mjs
node build/check-materials.mjs
```

The curation rules name the currently verified resources. If files are renamed or replaced, update those rules and recheck their identities/page anchors. Merely adding a file does not establish that its claims are correct or that the course now fully teaches it.

Use Start-Course.ps1 for a stable localhost origin and native PDF viewing. Readings open the original files through the localhost-only course server. PDF byte ranges are supported for large documents. The browser's reading checkboxes are self-reports and do not certify mastery. Local lab scores/notes are included in the normal exported learning record.
