from pathlib import Path
from collections import Counter
import os,json,hashlib

ROOT=Path(__file__).resolve().parents[1]/'my_resources'
OUT=Path(__file__).resolve().parents[1]/'materials'
SKIP={'.git','node_modules','__pycache__','.venv','venv','.ipynb_checkpoints','bits'}
ALLOWED={'.pdf','.epub','.docx','.pptx','.xlsx','.ipynb','.py','.md','.txt','.html','.htm','.json','.csv','.mp4','.mkv','.webm','.mp3','.zip','.7z','.gif','.png','.jpg','.jpeg'}
files=[];errors=[]
for directory,folders,names in os.walk(ROOT,followlinks=False):
    folders[:]=sorted(x for x in folders if x.casefold() not in SKIP and not x.startswith('.'))
    for name in sorted(names):
        p=Path(directory)/name
        if p.suffix.lower() not in ALLOWED or name.startswith('.') or any(x in name.lower() for x in ['credential','password','access_token','secret_key']):continue
        try:
            info=p.stat();rel=p.relative_to(ROOT).as_posix()
            files.append({'id':hashlib.sha256(rel.encode()).hexdigest()[:16],'name':name,'relativePath':rel,'absolutePath':str(p.resolve()),'extension':p.suffix.lower(),'bytes':info.st_size,'modified':info.st_mtime,'reviewLevel':'filename only'})
        except OSError as e:errors.append({'path':str(p),'error':str(e)})
OUT.mkdir(parents=True,exist_ok=True)
data={'root':str(ROOT),'files':files,'errors':errors,'excludedDirectories':sorted(SKIP)}
(OUT/'inventory.json').write_text(json.dumps(data,indent=2,ensure_ascii=False),encoding='utf-8')
print(json.dumps({'files':len(files),'totalGB':round(sum(x['bytes'] for x in files)/1e9,2),'extensions':Counter(x['extension'] for x in files),'topFolders':Counter(x['relativePath'].split('/')[0] if '/' in x['relativePath'] else '(root)' for x in files),'sample':[x['relativePath'] for x in files[:65]],'errors':errors},indent=2,ensure_ascii=False))
