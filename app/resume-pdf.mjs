import { spawn } from "node:child_process";

export const resumePdfLimit = 10 * 1024 * 1024;
const invalid = () => new Error("Choose a text-based LinkedIn résumé PDF, or paste its text.");
const script = [
  "import io, sys",
  "data = sys.stdin.buffer.read()",
  "try:",
  " import fitz",
  "except ImportError:",
  " from pypdf import PdfReader",
  " document = PdfReader(io.BytesIO(data))",
  " if len(document.pages) > 30: raise ValueError('too many pages')",
  " parts = (page.extract_text() or '' for page in document.pages)",
  "else:",
  " document = fitz.open(stream=data, filetype='pdf')",
  " if len(document) > 30 or document.needs_pass: raise ValueError('unsupported PDF')",
  " parts = (page.get_text() for page in document)",
  "text = '\\n'.join(parts)",
  "sys.stdout.buffer.write(text[:50000].encode('utf-8', 'replace'))"
].join("\n");

export function extractResumePdf(bytes) {
  if (!Buffer.isBuffer(bytes) || bytes.length > resumePdfLimit || !bytes.subarray(0, 1024).includes("%PDF-")) {
    return Promise.reject(invalid());
  }
  return new Promise((resolve, reject) => {
    const extractor = spawn(process.env.COURSE_PDF_PYTHON || (process.platform === "win32" ? "python" : "python3"),
      ["-I", "-c", script], { stdio: ["pipe", "pipe", "ignore"], windowsHide: true });
    const chunks = [];
    let size = 0;
    const timeout = setTimeout(() => { extractor.kill(); reject(invalid()); }, 20_000);
    extractor.stdout.on("data", chunk => {
      size += chunk.length;
      if (size > 210000) { extractor.kill(); return; }
      chunks.push(chunk);
    });
    extractor.once("error", () => {
      clearTimeout(timeout);
      reject(new Error("The local PDF reader is unavailable. Paste the résumé text or install PyMuPDF."));
    });
    extractor.stdin.on("error", () => {});
    extractor.once("close", code => {
      clearTimeout(timeout);
      const extracted = Buffer.concat(chunks).toString("utf8").trim();
      if (code !== 0 || size > 210000 || extracted.length < 30) reject(invalid());
      else resolve(extracted);
    });
    extractor.stdin.end(bytes);
  });
}
