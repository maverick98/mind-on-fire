"""One-time reversible migration. No resource, note or browser record is modified."""
from pathlib import Path
import hashlib, json, zipfile, datetime

root = Path(__file__).resolve().parent.parent
archive = root / 'archive' / 'legacy-v1'
if archive.exists():
    raise SystemExit('Archive already exists; refusing to overwrite it.')
days = [root / f'day-{i:02}' for i in range(1, 51)]
for p in days:
    if p.resolve().parent != root or not p.is_dir() or p.is_symlink():
        raise SystemExit(f'Unexpected migration source: {p}')
def digest(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for block in iter(lambda: f.read(1024*1024), b''): h.update(block)
    return h.hexdigest()
def records(paths):
    return [{'path': p.relative_to(root).as_posix(), 'bytes': p.stat().st_size,
             'sha256': digest(p)} for p in paths if p.is_file()]
legacy = [p for d in days for p in d.rglob('*') if p.is_file()]
if any(p.is_symlink() for d in days for p in d.rglob('*')):
    raise SystemExit('Symlinks require review before migration.')
manifest = {'created': datetime.datetime.now(datetime.timezone.utc).isoformat(),
    'legacy': records(legacy),
    'currentNotes': records((root/'learn').glob('day-*/notes.md')),
    'resources': records((root/'my_resources').rglob('*')),
    'browserKeys': ['codex-internals-course-v1', 'codex-window-orientation-v1', 'codex-window-to-internals-v2'],
    'progressPolicy': 'Keep original keys and localhost origin. Never merge scores by day number.'}
archive.mkdir(parents=True)
with zipfile.ZipFile(archive/'original-files.zip', 'x', zipfile.ZIP_DEFLATED) as z:
    for p in legacy + [root/'advanced.html', root/'assessments.html']:
        z.write(p, p.relative_to(root).as_posix())
with zipfile.ZipFile(archive/'original-files.zip') as z:
    assert z.testzip() is None
    for r in manifest['legacy']:
        assert hashlib.sha256(z.read(r['path'])).hexdigest() == r['sha256']
(archive/'preservation-manifest.json').write_text(json.dumps(manifest, indent=2), encoding='utf8')
for p in days:
    target = archive / p.name
    assert target.resolve().is_relative_to(root)
    p.rename(target)
print(f'Archived {len(days)} folders; ZIP verified; {len(legacy)} files and {len(manifest["resources"])} resources fingerprinted.')
