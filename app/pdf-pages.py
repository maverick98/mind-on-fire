import json
import sys

try:
    import fitz
    doc = fitz.open(sys.argv[1])
    if doc.needs_pass:
        sys.exit(2)
    pages = (page.get_text(sort=True) for page in doc)
except ImportError:
    try:
        from pypdf import PdfReader
    except ImportError:
        sys.exit(3)
    doc = PdfReader(sys.argv[1])
    if doc.is_encrypted:
        sys.exit(2)
    pages = (page.extract_text() or "" for page in doc.pages)

for number, text in enumerate(pages, 1):
    clean = " ".join(text.split())[:24000]
    if any(char.isalnum() for char in clean):
        sys.stdout.buffer.write((json.dumps([number, clean], ensure_ascii=False) + "\n").encode("utf-8", "replace"))
