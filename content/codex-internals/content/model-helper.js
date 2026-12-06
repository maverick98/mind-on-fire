// A compact authoring adapter; every lesson supplies its own mechanism, math and assessments.
globalThis.ML=d=>{
 d.track='model';
 d.sections=d.sections.map(([title,body])=>({title,body}));
 d.walk=[{local:'examples/model-lab.mjs',src:'modelLab',symbol:d.code,explain:d.codeExplanation},{src:d.bridge[0],symbol:d.bridge[1],explain:d.bridge[2]}];
 d.repair={misconception:d.misconception,example:d.counterexample,transfer:d.written[0].prompt,answer:d.written[0].answer};
 delete d.code;delete d.codeExplanation;delete d.bridge;delete d.misconception;delete d.counterexample;
 LESSONS.push(d);
};
