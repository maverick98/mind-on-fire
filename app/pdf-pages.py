import json
import sys

page_number = int(sys.argv[2]) if len(sys.argv) > 2 else None
if page_number is not None and page_number <= 0:
    sys.exit(2)

try:
    import fitz
    doc = fitz.open(sys.argv[1])
    if doc.needs_pass:
        sys.exit(2)
    if page_number is None:
        pages = enumerate((page.get_text() for page in doc), 1)
    else:
        if page_number > len(doc):
            sys.exit(2)
        pages = [(page_number, doc[page_number - 1].get_text())]
except ImportError:
    try:
        from pypdf import PdfReader
    except ImportError:
        sys.exit(3)
    doc = PdfReader(sys.argv[1])
    if doc.is_encrypted:
        sys.exit(2)
    if page_number is None:
        pages = enumerate((page.extract_text() or "" for page in doc.pages), 1)
    else:
        if page_number > len(doc.pages):
            sys.exit(2)
        pages = [(page_number, doc.pages[page_number - 1].extract_text() or "")]

for number, text in pages:
    clean = " ".join(text.split())[:24000]
    if page_number is not None or any(char.isalnum() for char in clean):
        sys.stdout.buffer.write((json.dumps([number, clean], ensure_ascii=False) + "\n").encode("utf-8", "replace"))
