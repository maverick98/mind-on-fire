from pathlib import Path
from urllib.parse import quote
import json
ROOT=Path(__file__).resolve().parents[1]
DIR=ROOT/'materials/a2a-review'
rows=json.loads((DIR/'inventory.json').read_text(encoding='utf-8'))
pages={
'1794672931879':(1,'Cover'), '1794672932919':(2,'Definition and motivation'),
'1794672933152':(3,'Discovery and illustrative message'), '1794672933863':(4,'Terminology and illustrative capability schema'),
'1794672933026':(5,'Frameworks, tools and technologies'), '1794672932543':(6,'Architecture and components'),
'1794672933423':(7,'Conceptual workflow and lifecycle'), '1794672933900':(8,'Setup and custom Python message model'),
'1794672933160':(9,'Planning, memory and state'), '1794672933330':(10,'Two-agent LangGraph illustration'),
'1794672935252':(11,'Testing and debugging'), '1794672934528':(12,'Scalability and performance'),
'1794672934358':(13,'Security and responsible AI'), '1794672934331':(14,'Illustrative use cases'),
'1794672935788':(15,'Design and deployment practices'), '1794672935234':(16,'Failure and recovery challenges'),
'1794672934302':(17,'Observability'), '1794672935520':(18,'Evaluation and tuning'),
'1794672935507':(19,'Trends and forecasts'), '1794672935134':(20,'Summary and interview questions')}
extras={
'1794880557923':('A2A overview and MCP composition diagram','Conceptual diagram; use the pinned specification for exact fields and required behavior.'),
'1795027742177':('MCP, A2A and the identity gap','Useful identity-boundary prompt; the graphic is not an authentication implementation.'),
'1796148829261':('Animated discovery → task → result overview','First, middle and final frames sampled. Diagram labels are conceptual rather than normative wire examples.'),
'1796221853645':('Animated agents, cards, tasks and artifacts','First, middle and final frames sampled. The visual “handshake” label is not a mandatory current MCP initialize sequence.'),
'1796385605004':('Agent stack and standards landscape','Mixed standards/governance infographic. Treat ownership, status and adoption counts as unverified source claims; A2A, AP2, UI and project instructions are separate topics.'),
'1796431523446':('MCP vs A2A: layered insurance-claim example','Good boundary diagram. N×M versus N+M is an interface-implementation cost model, not elimination of all pairwise connections. Card signing/mTLS must be selected and verified, not assumed.')}
files=[]
for r in rows:
    stem=Path(r['name']).stem
    title=r['name'];warnings=[];page=None
    if stem in pages:
        page,heading=pages[stem];title=f'A2A developer notes — page {page:02}: {heading} (Rahul Yadav)'
        warnings=['Unversioned secondary teaching notes: general multi-agent concepts are mixed with custom examples; not the A2A normative specification.']
        if page in (3,4,7,8,10,20):warnings.append('Custom message/state/framework examples are not verified A2A 1.0.1 wire payloads or SDK APIs.')
        if page==6:warnings.append('Registry, gateway and coordinator boxes are architectural choices, not all mandatory protocol components.')
        if page==9:warnings.append('Framework shared memory does not mean remote A2A agents expose model weights or private memory.')
        if page==13:warnings.append('The displayed keyword filter is not a complete prompt-injection or production security defense.')
        if page==19:warnings.append('Forecasts are discussion prompts, not guaranteed future capabilities.')
    elif stem in extras:title,warning=extras[stem];warnings=[warning]
    elif r['extension'] in ('.htm','.html'):
        meta=DIR/(stem+'.json')
        if meta.exists():
            details=json.loads(meta.read_text(encoding='utf-8'));title=details['title'];r['reviewLevel']=details['reviewLevel'];r['permalink']=details.get('permalink')
        warnings=['Saved secondary article; use official versioned specifications for normative protocol claims.']
        if 'Banking' in r['name']:r['reviewLevel']='Article body recovered from saved JSON; opening sections and authority/ontology case material sampled. Business forecasts and legal/security assertions not independently verified.'
    elif r['extension']=='.txt':title='A2A primary-reference links';warnings=['Repository and specification links reviewed; the supplied historical Google blog URL was not retrievable during this session.']
    preview='materials/a2a-review/'+stem+('-frame-0' if r.get('frames',1)>1 else '')+'.png' if r.get('width') else ''
    f={**r,'id':'a2a-'+r['sha256'][:16],'displayTitle':title,'relativePath':'A2A/'+r['name'],'absolutePath':str(ROOT/r['href']),'href':'my_resources/A2A/'+quote(r['name']),'bytes':r['size'],'preview':preview,'warnings':warnings,'topics':['A2A','MCP','protocols','agent collaboration'],'outline':[],'assignedLessons':[21,47],'duplicateOf':None,'matchBasis':'Manually mapped after visual/source review of the user-supplied A2A folder.','notePage':page}
    files.append(f)
byStem={Path(r['name']).stem:r['id'] for r in files}
def ids(*stems):return[byStem[s] for s in stems]
assignments={
'a2a':{
'boundary':ids('1794672932919','1794880557923'),
'discovery':ids('1794672933152','1794672933863'),
'objects':ids('1794672933152','1794672933900'),
'lifecycle':ids('1794672933423','1796221853645'),
'delivery':ids('1796148829261','1794672935234'),
'reliability':ids('1794672934528','1794672935234'),
'security':ids('1794672934358','1795027742177'),
'walkthrough':ids('1794672933330','1794672935252','1794672934302','1794672935520')},
'mcp':{'roles':ids('1794880557923'),'versions':ids('1796431523446'),'primitives':ids('1794672933026'),'transport':ids('1794672933026'),'extensions':ids('1794672933160'),'security':ids('1795027742177','1794672934358')},
'comparison':{'choice':ids('1794880557923','1796431523446'),'matrix':ids('1796431523446','1796385605004'),'composition':ids('1796431523446'),'defense':ids('1795027742177','1794672935788'),'sourcecritique':ids('1794672933152','1794672933900','1796431523446')}
}
for f in files:
    if f['extension'] in ('.htm','.html'):
        for lecture,section in [('a2a','walkthrough'),('comparison','composition')]:assignments[lecture][section].append(f['id'])
    f['specialLectures']=[k for k,v in assignments.items() if any(f['id'] in a for a in v.values())]
bundle={'root':'my_resources/A2A','files':files,'assignments':assignments,'notesPages':{str(p):byStem[stem] for stem,(p,_) in pages.items()},'reviewed':'5 December 2026','limits':'All 20 note images and six other visuals reviewed; animated GIFs sampled at first/middle/final frames. One saved article body read, the longer banking article sampled. No original scripts, code examples or external links were executed.'}
(DIR/'catalog.json').write_text(json.dumps(bundle,ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'shared/protocol-resources.js').write_text('globalThis.LOCAL_PROTOCOL_RESOURCES='+json.dumps(bundle,ensure_ascii=False)+';',encoding='utf-8')
print(json.dumps({'files':len(files),'orderedNotePages':len(pages),'focusedPlacements':sum(len(a) for group in assignments.values() for a in group.values())},indent=2))
