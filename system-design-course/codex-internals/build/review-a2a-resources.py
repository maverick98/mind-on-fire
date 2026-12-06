"""Read-only review of the explicitly supplied A2A folder; derived previews/text only."""
from pathlib import Path
from html.parser import HTMLParser
import hashlib, json
from PIL import Image, ImageOps, ImageDraw
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'my_resources'/'A2A'
OUT=ROOT/'materials'/'a2a-review'
OUT.mkdir(parents=True,exist_ok=True)
class TextReader(HTMLParser):
    def __init__(self): super().__init__(); self.skip=0; self.text=[]; self.meta={}
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','style','svg','code'): self.skip+=1
        if tag=='meta':
            key=a.get('property',a.get('name',''))
            if key in ('og:title','og:url','description','og:description'): self.meta[key]=a.get('content','')
    def handle_endtag(self,tag):
        if tag in ('script','style','svg','code') and self.skip: self.skip-=1
    def handle_data(self,data):
        clean=' '.join(data.split())
        if not self.skip and clean and len(clean)<6000 and not clean.startswith(('{','[')) and '$type' not in clean: self.text.append(clean)
records=[]; images=[]
for p in sorted(SOURCE.iterdir()):
    if not p.is_file(): continue
    raw=p.read_bytes(); rec={'name':p.name,'size':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'extension':p.suffix.lower(),'href':p.relative_to(ROOT).as_posix()}
    if p.suffix.lower() in ('.jpg','.jpeg','.png','.gif'):
        with Image.open(p) as im:
            rec.update(width=im.width,height=im.height,frames=getattr(im,'n_frames',1))
            frame_indices=sorted(set([0,rec['frames']//2,rec['frames']-1])) if rec['frames']>1 else [0]
            rec['sampledFrames']=frame_indices
            for frame in frame_indices:
                im.seek(frame); copy=im.convert('RGB'); preview=OUT/(p.stem+('-frame-'+str(frame) if rec['frames']>1 else '')+'.png');
                ImageOps.contain(copy,(800,1200)).save(preview)
                images.append((p.name+(' frame '+str(frame) if rec['frames']>1 else ''),preview))
        rec['reviewLevel']='Visual review; animated GIF review limited to first/middle/final frame samples.' if rec['frames']>1 else 'Visual review of the supplied image.'
    elif p.suffix.lower() in ('.htm','.html'):
        parser=TextReader();parser.feed(raw.decode('utf-8',errors='replace'));text='\n'.join(parser.text)
        output=OUT/(p.stem+'.txt');output.write_text(text,encoding='utf-8');rec['textSnapshot']=output.relative_to(ROOT).as_posix();rec['metadata']=parser.meta;rec['reviewLevel']='Static visible-text extraction; scripts not executed. Saved-page boilerplate and comments may remain.'
    else: rec['reviewLevel']='Text link list reviewed.'
    records.append(rec)
for offset in range(0,len(images),6):
    sheet=Image.new('RGB',(1080,2440),'#edf3fa');draw=ImageDraw.Draw(sheet)
    for j,(label,p) in enumerate(images[offset:offset+6]):
        x=(j%2)*540;y=(j//2)*810
        draw.text((x+10,y+8),label,fill='#152d4c')
        with Image.open(p) as im: sheet.paste(ImageOps.contain(im,(520,775)),(x+10,y+30))
    sheet.save(OUT/('contact-'+str(offset//6+1)+'.jpg'),quality=90)
(OUT/'inventory.json').write_text(json.dumps(records,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'files':len(records),'images':len([r for r in records if 'width'in r]),'savedHTML':len([r for r in records if 'textSnapshot'in r]),'reviewDirectory':str(OUT),'contactSheets':(len(images)+5)//6},indent=2))
