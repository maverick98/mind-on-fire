"""Bounded local extraction and topic mapping; never executes study code."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor,as_completed
from collections import Counter
import json,re,hashlib,math,zipfile,xml.etree.ElementTree as ET
import fitz

ROOT=Path(__file__).resolve().parents[1]
inventory=json.loads((ROOT/'materials/inventory.json').read_text(encoding='utf-8'))
RULES={
 'Transformer / language models':(r'transformer|attention|language model|\bllm\b|\bgpt\b|\bbert\b|tokeniz|word2vec|embedding|\bt5\b',[31,32,33,34,35,42,45]),
 'Retrieval / RAG':(r'\brag\b|retrieval|colbert|bm25|rerank|vector.?database|vector.?store|hybrid search|information retrieval',[35,45,46]),
 'Agents / MCP':(r'agentic|\bagents?\b|\bmcp\b|toolformer|tool.call|react agent',[5,11,16,19,25,26,46]),
 'Reasoning / alignment':(r'reasoning|chain.of.thought|self.consistency|deepseek|instruction.tun|\brlhf\b|\bdpo\b|\bgrpo\b|distill',[38,39,40,49,50]),
 'Adaptation / compression':(r'\blora\b|qlora|quantiz|prun|distill|low.rank|fine.tun|peft|small language',[36,37,38,39,44]),
 'Serving / systems':(r'serving|inference|\bcuda\b|kubernetes|\bvllm\b|roofline|gpu|distributed systems|computer.system|performance engineering|computer.architect',[3,12,23,41,42,43,44]),
 'Evaluation / observability':(r'evaluation|benchmark|observability|telemetry|llm.as.a.judge|metrics|monitoring|reliability',[17,21,22,23,29,49]),
 'Deep learning / optimization':(r'deep learning|neural network|backprop|gradient|optimization|optimisation|pytorch|tensorflow',[2,31,32,33,34,36,37]),
 'Probability / statistics':(r'probability|statistics|statistical|stochastic|bayes|regression|pattern classification|elements of statistical',[5,22,29,36,37,49]),
 'Reinforcement learning':(r'reinforcement|\bmdp\b|\bppo\b|\bgrpo\b|bellman|q.learning|policy gradient',[5,39,40,50]),
 'Vision / multimodal':(r'vision|multimodal|image.classification|convolution|\bcnn\b|\bclip\b|object detection',[33,45,50]),
 'NLP / classical retrieval':(r'natural language|\bnlp\b|speech|linguist|tf.idf|n.gram|parsing|glove|word2vec|spacy|tokeniz',[31,32,34,35,45]),
 'ML engineering / design':(r'machine learning|\bmlops\b|system design|ai engineering|feature engineering|deployment',[21,22,23,28,29,41,43,49]),
 'Oracle / EPM domain':(r'oracle|\bepm\b|essbase|hyperion|\bpbcs\b|\bepbcs\b',[19,46,47,48]),
 'Mathematical foundations':(r'linear algebra|matrix|calculus|measure.theor|curved spacetime|geometry|mathematics|math for deep|theory.of.computation',[22,31,32,33,34,36,37])
}
TEXT_EXT={'.md','.txt','.py','.ipynb'}
BOOK_DIR=ROOT/'materials/previews';BOOK_DIR.mkdir(parents=True,exist_ok=True)
def clean(s):return re.sub(r'\s+',' ',s).strip()
def review(entry):
    item=dict(entry);p=Path(item['absolutePath']);text='';outline=[]
    try:
        if item['extension']=='.pdf':
            with fitz.open(p) as doc:
                item['pages']=len(doc)
                if doc.needs_pass:
                    item['reviewLevel']='encrypted; filename only';return item
                meta=doc.metadata or {};title=clean(meta.get('title','') or '')
                if len(title)>5 and not re.search(r'untitled|microsoft|powerpoint|word document|^presentation$',title,re.I):item['title']=title[:240]
                item['author']=clean(meta.get('author','') or '')[:180]
                outline=[{'level':int(level),'heading':clean(title)[:180],'pdfPage':int(page)} for level,title,page in doc.get_toc()[:160]]
                selected=list(range(min(len(doc),36 if len(doc)<=36 else 14)))
                chunks=[doc[i].get_text(sort=True) for i in selected]
                text='\n'.join(chunks)
                item['extractedPdfPages']=[i+1 for i in selected]
                item['reviewLevel']='text extracted; automated topic mapping' if text.strip() else 'no extractable text; filename only'
                if item['relativePath'].startswith(('Books/','aipapers/')) and len(doc):
                    preview=BOOK_DIR/(item['id']+'.png')
                    if not preview.exists():
                        doc[0].get_pixmap(matrix=fitz.Matrix(.55,.55),alpha=False).save(preview)
                    item['preview']='materials/previews/'+preview.name
        elif item['extension'] in {'.docx','.pptx'}:
            with zipfile.ZipFile(p) as archive:
                if item['extension']=='.docx':
                    parts=['word/document.xml'];item['reviewLevel']='document text sampled; layout not reviewed'
                else:
                    slides=sorted((n for n in archive.namelist() if re.fullmatch(r'ppt/slides/slide\d+\.xml',n)),key=lambda n:int(re.search(r'(\d+)\.xml',n).group(1)))
                    item['slides']=len(slides);parts=slides[:20];item['reviewLevel']='first 20 slide texts sampled; layout not reviewed'
                chunks=[]
                for n,part in enumerate(parts,1):
                    if archive.getinfo(part).file_size>15_000_000:continue
                    tree=ET.fromstring(archive.read(part));values=[el.text for el in tree.iter() if el.tag.endswith('}t') and el.text]
                    chunks.append(' '.join(values))
                    if item['extension']=='.pptx' and values:outline.append({'level':1,'heading':clean(values[0])[:180],'slide':n})
                text='\n'.join(chunks)[:60000]
        elif item['extension'] in TEXT_EXT and item['bytes']<8_000_000:
            raw=p.read_text(encoding='utf-8',errors='replace')
            if item['extension']=='.ipynb':
                notebook=json.loads(raw);cells=notebook.get('cells',[])
                text='\n'.join(''.join(c.get('source',[])) for c in cells[:40])
                item['notebookCells']=len(cells)
                item['reviewLevel']='first 40 source/markdown cells parsed; not executed'
            else:
                text=raw[:45000];item['reviewLevel']='bounded text parsed; not executed'
        else:item['reviewLevel']='filename only'
        item['outline']=outline
        item['title']=item.get('title',p.stem.replace('_',' '))
        item['excerpt']=clean(text[:10000])[:1200]
        # Automated candidates; the UI explicitly labels these as topic matches.
        name=' '.join([item['relativePath'],item['title']])
        headings=' '.join(x['heading'] for x in outline)
        topics=[];lesson_scores=Counter()
        for topic,(pattern,lessons) in RULES.items():
            score=5*len(re.findall(pattern,name,re.I))+2*len(re.findall(pattern,headings,re.I))+min(6,len(re.findall(pattern,text[:45000],re.I)))
            if score>=3:
                topics.append({'topic':topic,'score':score})
                for lesson in lessons:lesson_scores[lesson]+=score
        item['topics']=[x['topic'] for x in sorted(topics,key=lambda x:-x['score'])[:4]]
        item['candidateLessons']=[n for n,_ in lesson_scores.most_common(8)]
        item['matchBasis']='automated filename/title/outline/text signals; not an equivalence or quality rating'
    except Exception as exc:
        item['reviewLevel']='extraction error; filename only';item['error']=str(exc)[:300]
    return item

def main():
    selected=[x for x in inventory['files'] if x['extension'] not in {'.png','.jpg','.jpeg','.gif','.csv','.json'}]
    reviewed=[]
    with ThreadPoolExecutor(max_workers=4) as pool:
        futures={pool.submit(review,x):x['id'] for x in selected}
        for i,future in enumerate(as_completed(futures),1):
            reviewed.append(future.result())
            if i%50==0:
                print('Extracted/indexed',i,'of',len(selected),flush=True)
                (ROOT/'materials/review-progress.json').write_text(json.dumps({'completed':i,'total':len(selected)},indent=2),encoding='utf-8')
    # Duplicate checks on equal-size PDF groups only, avoiding dataset/image rereads.
    sizes={}
    for item in reviewed:
        if item['extension']=='.pdf':sizes.setdefault(item['bytes'],[]).append(item)
    duplicates=0
    for group in sizes.values():
        if len(group)<2:continue
        hashes={}
        for item in group:
            try:
                hasher=hashlib.sha256()
                with Path(item['absolutePath']).open('rb') as stream:
                    for chunk in iter(lambda:stream.read(1024*1024),b''):hasher.update(chunk)
                digest=hasher.hexdigest();item['sha256']=digest
            except OSError as exc:
                item['duplicateCheckError']=str(exc);continue
            if digest in hashes:item['duplicateOf']=hashes[digest];duplicates+=1
            else:hashes[digest]=item['id']
    reviewed.sort(key=lambda x:x['relativePath'].casefold())
    data={'root':inventory['root'],'indexedFiles':len(inventory['files']),'studyResources':len(reviewed),'supportingAssets':len(inventory['files'])-len(reviewed),'exactPdfDuplicates':duplicates,'files':reviewed,'extractionErrors':sum('error'in x for x in reviewed),'scope':'Bounded extraction and automated topic mapping. No notebooks/scripts executed; extraction is not a full expert review.'}
    (ROOT/'materials/catalog.json').write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'studyResources':len(reviewed),'reviewLevels':Counter(x['reviewLevel'] for x in reviewed),'exactPdfDuplicates':duplicates,'extractionErrors':data['extractionErrors'],'featured':[{'id':x['id'],'file':x['relativePath'],'title':x.get('title'),'pages':x.get('pages'),'topics':x.get('topics'),'outline':[h['heading'] for h in x.get('outline',[])[:7]]} for x in reviewed if x['relativePath'].startswith(('Books/','aipapers/'))]},ensure_ascii=False,indent=2),flush=True)

if __name__=='__main__':main()
