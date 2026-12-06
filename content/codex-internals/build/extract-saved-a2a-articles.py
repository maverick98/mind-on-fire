from pathlib import Path
from html.parser import HTMLParser
import json
ROOT=Path(__file__).resolve().parents[1]
class Reader(HTMLParser):
    def __init__(self):super().__init__();self.active=False;self.parts=[];self.blocks=[]
    def handle_starttag(self,tag,attrs):
        if tag=='code':self.active=True;self.parts=[]
    def handle_endtag(self,tag):
        if tag=='code' and self.active:self.blocks.append(''.join(self.parts));self.active=False
    def handle_data(self,data):
        if self.active:self.parts.append(data)
def walk(value):
    if isinstance(value,dict):
        yield value
        for v in value.values():yield from walk(v)
    elif isinstance(value,list):
        for v in value:yield from walk(v)
for p in (ROOT/'my_resources/A2A').glob('*.htm'):
    reader=Reader();reader.feed(p.read_text(encoding='utf-8',errors='replace'));objects=[]
    for block in reader.blocks:
        try:objects.extend(walk(json.loads(block)))
        except (ValueError,RecursionError):pass
    candidates=[v for v in objects if 'publishing' in str(v.get('$type','')).lower() and ('article' in str(v.get('$type','')).lower())]
    print(p.name)
    print(json.dumps([{'type':v.get('$type'),'title':v.get('title'),'contentType':type(v.get('contentHtml')).__name__} for v in candidates[:8]],ensure_ascii=False)[:2000])
    extracted=[]
    for v in candidates:
        for item in walk(v):
            for key in ('text','title'):
                text=item.get(key)
                if isinstance(text,str) and len(text)>40 and text not in extracted:extracted.append(text)
    output=ROOT/'materials/a2a-review'/(p.stem+'-article-candidates.txt');output.write_text('\n\n'.join(extracted),encoding='utf-8')
    print('Candidate text characters:',sum(map(len,extracted)))
    for article in candidates:
        if not article.get('title'):continue
        content=article.get('contentHtml')
        if isinstance(content,dict):content=content.get('text','')
        if not isinstance(content,str) or not content:continue
        class Plain(HTMLParser):
            def __init__(self):super().__init__();self.chunks=[]
            def handle_data(self,data):
                if data.strip():self.chunks.append(' '.join(data.split()))
        plain=Plain();plain.feed(content)
        snapshot=ROOT/'materials/a2a-review'/(p.stem+'.txt');snapshot.write_text(article['title']+'\n\n'+'\n\n'.join(plain.chunks),encoding='utf-8')
        meta=snapshot.with_suffix('.json');meta.write_text(json.dumps({'title':article['title'],'permalink':article.get('permalink'),'publishedAt':article.get('publishedAt'),'reviewLevel':'Article body recovered from saved JSON state and read as static text; no scripts executed.'},indent=2),encoding='utf-8')
        print('Recovered article characters:',snapshot.stat().st_size)
