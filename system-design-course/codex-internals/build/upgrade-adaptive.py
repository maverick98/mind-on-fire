"""Narrowly scoped upgrades to the authored runtime, not generated output."""
from pathlib import Path
p=Path(__file__).resolve().parents[1]/'shared/course.js'
s=p.read_text(encoding='utf-8')
if 'function reviewPending' not in s:
    changes=[
      ("function ready(id){const d=dayState(id);return latest(id)?.score>=80&&d.transfer?.passed&&d.writtenReviewed;}",
       "function reviewPending(entry){const ds=dayState(entry.dayId);return !(latest(entry.dayId)?.score>=80&&latest(entry.dayId).at>entry.at&&ds.transfer?.passed&&ds.transfer.at>entry.at&&ds.writtenReviewed&&ds.writtenReviewedAt>entry.at);}\nfunction assignRepair(dayId,reason,evidence){state.reviewQueue??=[];state.reviewQueue=state.reviewQueue.filter(x=>x.dayId!==dayId);state.reviewQueue.push({dayId,reason,evidence,at:new Date().toISOString()});}\nfunction ready(id){const d=dayState(id);return latest(id)?.score>=80&&d.transfer?.passed&&d.writtenReviewed&&!(state.reviewQueue||[]).some(e=>e.dayId===id&&reviewPending(e));}"),
      ("function recommendation(){for(const d of C.lessons)",
       "function recommendation(){const pending=(state.reviewQueue||[]).filter(reviewPending).sort((a,b)=>a.dayId-b.dayId)[0];if(pending)return {url:`day-${String(pending.dayId).padStart(2,'0')}/lesson.html#adaptive`,label:`Repair Day ${pending.dayId}: ${pending.reason}`};for(const d of C.lessons)"),
      ("ds.writtenReviewed=e.target.checked;save();renderRepair(d);",
       "ds.writtenReviewed=e.target.checked;ds.writtenReviewedAt=e.target.checked?new Date().toISOString():null;save();renderRepair(d);"),
      ("return{question:q.question,concept:q.concept,correct,answer:raw,expected:",
       "return{question:q.question,concept:q.concept,dayId:q.dayId,correct,answer:q.type==='numeric'?raw:q.options[value],expected:"),
      ("const ds=dayState(d.id),r=latest(d.id),host=document.getElementById('repair-content')",
       "const ds=dayState(d.id),assigned=(state.reviewQueue||[]).find(x=>x.dayId===d.id&&reviewPending(x)),r=assigned?.evidence||latest(d.id),host=document.getElementById('repair-content')"),
      ("<h4>Modified study sequence</h4>",
       "${assigned?`<p><b>Assigned by ${esc(assigned.reason)}.</b> Complete a fresh daily quiz, a fresh transfer instance, and re-review your written answers to clear this repair assignment.</p>`:''}<h4>Modified study sequence</h4>"),
      ("[shuffle(d.quiz,seed+d.id)[0],S.numeric(d,seed+d.id*41)]",
       "[{...shuffle(d.quiz,seed+d.id)[0],dayId:d.id},{...S.numeric(d,seed+d.id*41),dayId:d.id}]"),
      ("(state.comprehensive??=[]).push(result);save();",
       "(state.comprehensive??=[]).push(result);for(const day of C.lessons){const missed=result.results.filter(x=>x.dayId===day.id&&!x.correct);if(missed.length)assignRepair(day.id,'comprehensive quiz',{score:0,results:missed,at:result.at});}save();"),
      ("(state.modules[moduleId]??=[]).push(result);save();",
       "(state.modules[moduleId]??=[]).push(result);if(result.score<80){for(const id of m.days){const concepts=new Set(C.lessons[id-1].quiz.map(q=>q.concept));const missed=result.results.filter(x=>!x.correct&&concepts.has(x.concept));if(missed.length)assignRepair(id,`module ${moduleId} quiz`,{score:0,results:missed,at:result.at});}}save();"),
    ]
    for old,new in changes:
        if s.count(old)!=1:
            raise RuntimeError(f'Expected exactly one match, found {s.count(old)}: {old[:70]}')
        s=s.replace(old,new)
    p.write_text(s,encoding='utf-8')
    print('Upgraded adaptive reassignment and answer feedback.')
else:
    print('Adaptive reassignment already installed.')
