from pathlib import Path
import json,re

ROOT=Path(__file__).resolve().parents[1]
catalog=json.loads((ROOT/'materials/catalog.json').read_text(encoding='utf-8'))
files=catalog['files'];by_path={x['relativePath']:x for x in files}
canonical=by_path.get('aipapers/7.LoRA.pdf');misnamed=by_path.get('aipapers/8.Chain-of-Thought Prompting (2022).pdf')
if canonical and misnamed and canonical.get('sha256') and canonical.get('sha256')==misnamed.get('sha256'):
    canonical.pop('duplicateOf',None);misnamed['duplicateOf']=canonical['id']
KNOWN={
 'aipapers/1Attention.pdf':'Attention Is All You Need',
 'aipapers/2BERT.pdf':'BERT: Pre-training of Deep Bidirectional Transformers for Language Understanding',
 'aipapers/3.GPT-3.pdf':'Language Models are Few-Shot Learners (GPT-3)',
 'aipapers/4.T5.pdf':'Exploring the Limits of Transfer Learning with a Unified Text-to-Text Transformer (T5)',
 'aipapers/5.Scaling Laws.pdf':'Scaling Laws for Neural Language Models',
 'aipapers/6.RAG.pdf':'Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks',
 'aipapers/7.LoRA.pdf':'LoRA: Low-Rank Adaptation of Large Language Models',
 'aipapers/8.Chain-of-Thought Prompting (2022).pdf':'LoRA (duplicate stored under a Chain-of-Thought filename)',
 'aipapers/9.Self-Consistency (2022).pdf':'Self-Consistency Improves Chain of Thought Reasoning in Language Models',
 'aipapers/10.In-Context Learning & Induction Heads (2022).pdf':'Language Models (Mostly) Know What They Know',
 'aipapers/11.Instruction Tuning (2022.pdf':'Training language models to follow instructions with human feedback (InstructGPT)',
 'aipapers/12.Toolformer (2023).pdf':'Toolformer: Language Models Can Teach Themselves to Use Tools',
 'aipapers/13.ColBERTv2 (2022).pdf':'ColBERTv2: Effective and Efficient Retrieval via Lightweight Late Interaction',
 'aipapers/14.LLMs as a Judge (2023).pdf':'Judging LLM-as-a-Judge with MT-Bench and Chatbot Arena',
 'aipapers/2023_transformers2.pdf':'A Mathematical Perspective on Transformers',
}
for item in files:
    item.setdefault('outline',[]);item.setdefault('topics',[])
    item['displayTitle']=KNOWN.get(item['relativePath'],item.get('title',Path(item['name']).stem))
    if item['displayTitle'].endswith('.tex'):item['displayTitle']=Path(item['name']).stem
    item['role']='optional background'
    item['warnings']=[]
    if item['relativePath'] in KNOWN:item['identityCheck']='opening title/outline checked against filename'
    if item.get('duplicateOf'):item['warnings'].append('Exact duplicate of another indexed PDF; not counted as an independent reading.')
    if '8.Chain-of-Thought' in item['name']:
        item['warnings'].append('Filename/content mismatch: the opening page and outline identify LoRA, not the named Chain-of-Thought paper.')
    if '10.In-Context Learning' in item['name']:
        item['warnings'].append('Filename/content mismatch: this is a calibration/self-knowledge paper, not the Induction Heads paper.')
    if 'MEAP' in item['name']:
        item['warnings'].append('Early-access draft. Its available chapters differ from the published book; do not assume complete coverage.')
    if 'MEAP_2' in item['name']:
        item['displayTitle']='Build a Reasoning Model (From Scratch) — local early-access draft, chapters 1–3 and selected appendices'
        item['draftScope']='Opening contents list chapters 1–3 plus appendices; this copy is not the complete published book.'
    if 'MEAP-V01' in item['name']:
        item['displayTitle']='Build a Reasoning Model (From Scratch) — local early-access version 1'
    if 'Curved Spacetime' in item['name'] or 'MEASURE-THEORETIC' in item['name'] or '2023_transformers2' in item['name']:
        item['warnings'].append('Optional theoretical reading: examine assumptions and proofs; do not equate an analytical analogy with a disclosed GPT implementation.')
    if item['reviewLevel'].startswith(('no extractable','extraction error')):item['warnings'].append('Text could not be reviewed reliably; retained in the library with its limitation.')

def find(pattern):
    matches=[x for x in files if re.search(pattern,x['relativePath'],re.I) and not x.get('duplicateOf')]
    return matches[0] if matches else None

KEYS={
 'attention':r'^aipapers/1Attention\.pdf$', 'gpt3':r'^aipapers/3\.GPT-3',
 'scaling':r'^aipapers/5\.Scaling', 'rag':r'^aipapers/6\.RAG', 'lora':r'^aipapers/7\.LoRA',
 'self':r'^aipapers/9\.Self', 'calibration':r'^aipapers/10\.In-Context',
 'instruct':r'^aipapers/11\.Instruction', 'toolformer':r'^aipapers/12\.Toolformer',
 'colbert':r'^aipapers/13\.ColBERT', 'judge':r'^aipapers/14\.LLMs',
 'deepseek':r'^aipapers/15\.DeepSeek', 'zero':r'^aipapers/LLMs are zero',
 'geometry':r'^aipapers/2023_transformers2', 'measure':r'^aipapers/TRANSFORMERS AS',
 'ai':r'^Books/AI Engineering_', 'hands':r'^Books/Hands-On Large',
 'systems':r'^Books/Designing Machine Learning Systems', 'udl':r'^Books/UnderstandingDeep',
 'math':r'^Books/Ronald_T_Kneusel', 'stats':r'^Books/The Elements of Statistical',
 'reasoning':r'^Books/.*Reasoning_Model_MEAP_2', 'rl':r'^Books/Miguel Morales',
}
resolved={k:find(p) for k,p in KEYS.items()}
missing=[k for k,v in resolved.items() if v is None]
if missing:raise RuntimeError('Missing curated inputs: '+str(missing))

# (resource key, focus, optional bookmark expression, role)
ASSIGN={
1:[('ai','Identify the difference between a model and an AI application; compare the course boundary diagram.',r'AI Engineering','core reading')],
5:[('toolformer','Read the abstract/method and trace a learned tool call versus executable runtime authority.',None,'core reading'),('rl','Refresh partial observability and feedback only if the control model is weak.',r'Introduction to deep reinforcement','optional background')],
7:[('hands','Trace token IDs, embeddings, logits and incremental generation.',r'The Inputs and Outputs','core reading')],
11:[('toolformer','Separate learning when/how to request a tool from validating and executing the request.',None,'core reading')],
19:[('ai','Use the agents discussion as application context; MCP wire semantics still come from official protocol/source material.',r'Agents','supplementary reading')],
21:[('systems','Contrast offline model evaluation with the course’s runtime contract tests.',r'Model Offline Evaluation','supplementary reading')],
22:[('judge','Identify judge biases and why preference scores need an independent evaluation design.',r'LLM as a Judge','core reading'),('stats','Use statistical learning material as optional support for generalization and uncertainty.',None,'optional background')],
23:[('systems','Relate deployment and monitoring costs to the workflow critical path.',r'Model Deployment','supplementary reading')],
24:[('ai','Read prompt-attack and defense discussions; keep model interpretation separate from mandatory execution controls.',r'Attack','supplementary reading')],
25:[('ai','Compare application agent patterns with explicit lifecycle and shared-state costs in this course.',r'Agents','supplementary reading')],
26:[('toolformer','Contrast the paper’s learned API-use pipeline with the deterministic educational harness.',None,'supplementary reading')],
27:[('systems','Compare saved interaction state with training/serving state and data freshness.',r'Model Deployment','supplementary reading')],
29:[('judge','Design an evaluation with independent task checks and document judgment limitations.',r'Limitations','core reading')],
30:[('ai','Use system-level evaluation as an independent perspective on the final runtime defense.',r'Evaluate AI Systems','supplementary reading')],
31:[('attention','Read architecture and attention definitions, distinguishing encoder–decoder from decoder-only examples.',r'Model Architecture','core reading'),('gpt3','Separate few-shot input conditioning from parameter updates.',r'Approach','core reading'),('hands','Use token/embedding diagrams as a visual complement.',r'Tokens','supplementary reading')],
32:[('attention','Derive scaled dot-product attention with tensor dimensions and a causal mask.',r'Scaled Dot-Product','core reading'),('udl','Check the self-attention derivation and compare notation.',r'Dot-product self-attention','supplementary reading')],
33:[('attention','Trace multi-head attention, residual connections and position representations.',r'Multi-Head','core reading'),('udl','Compare the book’s attention extensions with the course’s illustrative block.',r'Extensions to dot-product','supplementary reading'),('geometry','Optional: inspect interacting-particle assumptions; keep conclusions within the analyzed model.',r'Interacting particle','optional background')],
34:[('hands','Follow the input/output representation of a transformer and contrast likelihood with correctness.',r'The Inputs and Outputs','core reading'),('math','Refresh derivatives and linear algebra only where needed.',None,'optional background')],
35:[('rag','Read the actual retriever/generator coupling and distinguish it from a generic tool-search loop.',r'2 Methods','core reading'),('colbert','Learn token-level late interaction and compare it with single-vector cosine retrieval.',None,'core reading'),('hands','Study search evaluation and retrieval-augmented generation.',r'Semantic Search and Retrieval','supplementary reading')],
36:[('scaling','Derive loss/compute tradeoffs and identify the empirical regime.',r'Optimal Allocation','core reading'),('gpt3','Read the disclosed dataset/training setup without treating it as a modern private recipe.',r'Training Dataset','supplementary reading')],
37:[('udl','Compare backpropagation, optimization and parameter updates with the toy gradient tests.',r'Training algorithm','core reading'),('math','Optional derivative/optimization refresh; no need to repeat familiar foundations.',None,'optional background')],
38:[('instruct','Trace supervised demonstrations, rankings and policy training; distinguish the stages.',r'Method','core reading'),('lora','Supplement: derive low-rank trainable updates and explain why they are not automatically base-weight compression.',r'Our Method','supplementary reading')],
39:[('instruct','Understand reward modeling and policy optimization before comparing DPO.',r'Method','core reading'),('deepseek','Compare the report’s RL design with reference-regularized preference objectives.',r'Group Relative','supplementary reading')],
40:[('reasoning','Read available chapters on text generation and evaluation. This early draft does not supply all later reasoning-training chapters.',None,'core reading'),('self','Separate sampling multiple paths from selecting answers and test the independence assumptions.',r'Self-Consistency','core reading'),('deepseek','Read GRPO/reward and distillation sections as a published method, not a GPT-6.1 disclosure.',r'Group Relative','core reading'),('calibration','Compare reported self-knowledge with an independently graded confidence claim.',r'Calibration','supplementary reading')],
41:[('ai','Read the inference overview and map client, serving host and tool execution separately.',r'Inference Overview','core reading')],
42:[('hands','Use the efficiency discussion to contrast prompt processing and generation; retain the explicit KV formula in the lesson.',r'More Efficient Attention','supplementary reading')],
43:[('ai','Compare model-level and service-level inference optimization.',r'Inference Service Optimization','core reading'),('systems','Use distributed-training/deployment discussions as supporting systems context, not a replacement for serving-specific evidence.',r'Distributed Training','supplementary reading')],
44:[('ai','Read quantization and model-distillation sections; distinguish approximation, calibration and task impact.',r'Quantization','core reading'),('lora','Use the added low-rank lab to distinguish adaptation from compression.',r'Low-Rank-Parametrized','supplementary reading'),('systems','Compare distillation with quantization as different interventions.',r'Knowledge Distillation','supplementary reading')],
45:[('rag','Track evidence selection and generator conditioning.',r'2 Methods','core reading'),('colbert','Explain late-interaction relevance and retrieval efficiency.',None,'core reading'),('hands','Use retrieval evaluation metrics to diagnose missing versus unused evidence.',r'Retrieval Evaluation Metrics','supplementary reading')],
46:[('toolformer','Explain learned tool-request behavior versus runtime authority.',None,'core reading'),('ai','Study agent failure modes and system-level evaluation.',r'Agent Failure Modes','supplementary reading')],
48:[('ai','Relate application defenses to provenance and least-capability boundaries; current account policies remain sourced from official documentation.',r'Attack','supplementary reading')],
49:[('judge','Design a controlled model/effort comparison and document grader bias.',r'LLM as a Judge','core reading'),('systems','Review offline evaluation and distribution shifts.',r'Model Offline Evaluation','supplementary reading')],
50:[('deepseek','Contrast a published reasoning pipeline with unknown private GPT details.',r'Introduction','core reading'),('ai','Use component-by-component evaluation to defend the complete system.',r'Evaluate All Components','supplementary reading')]
}
assignments={}
for lesson,readings in ASSIGN.items():
    assignments[str(lesson)]=[]
    for key,focus,bookmark,role in readings:
        item=resolved[key];entry={'id':item['id'],'focus':focus,'role':role}
        if bookmark:
            candidates=[x for x in item.get('outline',[]) if re.search(bookmark,x['heading'],re.I) and 1<=x.get('pdfPage',0)<=item.get('pages',0)]
            if candidates:entry['pdfPage']=candidates[0]['pdfPage'];entry['section']=candidates[0]['heading']
        if item['role']=='optional background' or role=='core reading':item['role']=role
        assignments[str(lesson)].append(entry)
for item in files:
    item['assignedLessons']=[int(day) for day,entries in assignments.items() if any(e['id']==item['id'] for e in entries)]
    item['href']='my_resources/'+'/'.join(__import__('urllib.parse',fromlist=['quote']).quote(p,safe='') for p in item['relativePath'].split('/'))

catalog['curatedAssignments']=assignments
catalog['resourceKeys']={k:v['id'] for k,v in resolved.items()}
catalog['scope']='Only course/my_resources; no BITS directory included. Titles/outlines/sample text reviewed at the recorded levels; no originals modified.'
catalog['coverageNotes']=['Availability of a reading does not mean the corresponding technique has been implemented or fully assessed.','The original Chain-of-Thought paper is not present under its labeled filename: that file is a LoRA duplicate.','The local reasoning-model books are early-access drafts, not the complete current published edition.']
(ROOT/'materials/catalog.json').write_text(json.dumps(catalog,indent=2,ensure_ascii=False),encoding='utf-8')
(ROOT/'shared/materials-data.js').write_text('globalThis.MATERIALS='+json.dumps(catalog,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print(json.dumps({'resources':len(files),'assignedDays':len(assignments),'readingAssignments':sum(map(len,assignments.values())),'curatedResources':len({e['id'] for a in assignments.values() for e in a}),'warnings':sum(bool(x['warnings']) for x in files),'root':catalog['root']},indent=2))
