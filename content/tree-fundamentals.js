(() => {
  const left = ["103", 165, 147, "10.3"];
  const mid = ["104", 310, 57, "10.4"];
  const right = ["105", 455, 147, "10.5"];
  const split = [mid, left, right];
  const splitEdges = [["104", "103"], ["104", "105"]];

  function sumTree(corrected) {
    return [
      ["root",310,47, corrected ? "[0,4) = 4" : "[0,4) = 6"],
      ["a",170,107, corrected ? "[0,2) = 3" : "[0,2) = 5"],
      ["b",450,107,"[2,4) = 1"],
      ["103",95,175,"10.3 → 1"], ["104",243,175,corrected ? "10.4 → 2" : "10.4 → 4"],
      ["105",382,175,"10.5 → 0"], ["106",530,175,"10.6 → 1"]
    ];
  }
  const sumEdges = [["root","a"],["root","b"],["a","103"],["a","104"],["b","105"],["b","106"]];

  const traces = {
    "two-three": [
      ["Start with a 3-node", "Two ordered keys share one leaf. The middle search interval lies between 10.3 and 10.5.", [["packed",310,80,"10.3  |  10.5"]], []],
      ["Insert the middle key", "Ball 10.4 enters between its neighbors. The three-key overflow is temporary.", [["packed",310,80,"10.3 | 10.4 | 10.5","focus"]], []],
      ["Promote the median", "Ball 10.4 becomes the root. Ball 10.3 goes left and 10.5 goes right. Both leaves gain one level.", split, splitEdges]
    ],
    "avl": [
      ["Find the insertion point", "10.4 is smaller than 10.5 and larger than 10.3, so it becomes the right child of 10.3.", [["105",340,47,"10.5"],["103",185,107,"10.3"],["104",260,171,"10.4","focus"]], [["105","103"],["103","104"]]],
      ["Rotate left at 10.3", "The left child of 10.5 now has 10.4 as its root. Ball 10.3 moves down and left.", [["105",430,47,"10.5"],["104",275,107,"10.4","focus"],["103",145,171,"10.3"]], [["105","104"],["104","103"]]],
      ["Rotate right at 10.5", "Ball 10.4 becomes the root. The inorder sequence remains 10.3, 10.4, 10.5.", split, splitEdges]
    ],
    "red-black": [
      ["Insert a red leaf on the right", "The red link connects 10.3 to 10.4, representing two keys in one conceptual node. The link must lean left in this variant.", [["103",260,57,"10.3"],["104",410,147,"10.4","red"]], [["103","104","red"]]],
      ["Rotate left to lean correctly", "10.4 becomes the black parent. Its red left link joins 10.3 into the same conceptual 3-node.", [mid, [...left,"red"]], [["104","103","red"]]],
      ["Insert the third key", "The new red 10.5 gives 10.4 two red children. Together they represent a temporary three-key node.", [mid,[...left,"red"],[...right,"red"]], [["104","103","red"],["104","105","red"]]],
      ["Flip colors and finish the root split", "Make both child links black. Recolor the root black after the flip. The resulting shape is the same split you saw in the 2–3 tree.", split, splitEdges]
    ],
    "segment-tree": [
      ["Build summaries from the leaves", "Each parent adds its two children. The four balls sum to 6.", sumTree(false), sumEdges],
      ["Query the middle two balls", "Interval [1,3) covers the leaves 10.4 and 10.5. Their sums are 4 and 0, giving 4.", sumTree(false).map(n=>["104","105"].includes(n[0]) ? [...n,"focus"] : n), sumEdges],
      ["Correct four runs to two", "Change ball 10.4 to two runs, then recompute its parent [0,2) and the root [0,4). The right half stays at 1.", sumTree(true).map(n=>["root","a","104"].includes(n[0]) ? [...n,"focus"] : n), sumEdges]
    ]
  };

  const svgRoot = "http://www.w3.org/2000/svg";
  function svgElement(type, attributes) {
    const node = document.createElementNS(svgRoot, type);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    return node;
  }

  for (const demo of document.querySelectorAll(".tree-demo")) {
    const trace = traces[demo.dataset.tree];
    demo.innerHTML = `<svg class="tree-diagram" viewBox="0 0 620 230" aria-hidden="true" focusable="false"></svg>
      <div role="status" aria-live="polite"><p class="tree-count"></p><h3></h3><p class="tree-detail"></p></div>
      <div class="stage-controls"><button type="button" class="tree-prev">Previous</button>
      <button type="button" class="tree-next">Next step</button><button type="button" class="tree-play">Play animation</button></div>`;
    const svg = demo.querySelector("svg");
    const edgeLayer = svgElement("g", {});
    const nodeLayer = svgElement("g", {});
    svg.append(edgeLayer,nodeLayer);
    const cachedNodes = new Map();
    const previous = demo.querySelector(".tree-prev"), next = demo.querySelector(".tree-next"), play = demo.querySelector(".tree-play");
    let index = 0;
    let timer;

    function render() {
      const [title, detail, nodes, edges] = trace[index];
      const positions = new Map(nodes.map(node => [node[0],node]));
      edgeLayer.replaceChildren(...edges.map(([from,to,color]) => {
        const [,x1,y1]=positions.get(from), [,x2,y2]=positions.get(to);
        return svgElement("line",{x1,y1:y1+17,x2,y2:y2-17,class:color === "red" ? "tree-red-edge" : "tree-edge"});
      }));
      for (const [id, group] of cachedNodes) if (!positions.has(id)) group.style.display = "none";
      for (const [id,x,y,label,tone] of nodes) {
        let group=cachedNodes.get(id);
        if (!group) {
          group=svgElement("g",{class:"tree-node"});
          group.append(svgElement("path",{d:"M-88-18h176l8 8v37H-80l-8-8z",class:"tree-extrusion"}),
            svgElement("rect",{x:-88,y:-18,width:176,height:36,rx:7}),
            svgElement("text",{x:0,y:6,"text-anchor":"middle"}));
          nodeLayer.append(group);
          cachedNodes.set(id,group);
        }
        const wide=id==="packed" ? 1 : .72;
        group.querySelector("rect").setAttribute("x",-88*wide);
        group.querySelector("rect").setAttribute("width",176*wide);
        group.querySelector("path").setAttribute("d",`M${-88*wide}-18h${176*wide}l8 8v37h${-176*wide}l-8-8z`);
        group.style.display="";
        group.style.transform=`translate(${x}px,${y}px)`;
        group.dataset.tone=tone || "plain";
        group.querySelector("text").textContent=label;
      }
      demo.querySelector(".tree-count").textContent=`Step ${index+1} of ${trace.length}`;
      demo.querySelector("h3").textContent=title;
      demo.querySelector(".tree-detail").textContent=detail;
      previous.disabled=index===0;
      next.textContent=index===trace.length-1 ? "Replay" : "Next step";
    }

    function pause() { clearInterval(timer); timer=undefined; play.textContent="Play animation"; }
    previous.onclick=()=>{pause();index--;render();};
    next.onclick=()=>{pause();index=(index+1)%trace.length;render();};
    play.onclick=()=>{
      if(timer) return pause();
      if(index===trace.length-1){index=0;render();}
      play.textContent="Pause animation";
      timer=setInterval(()=>{index++;render();if(index===trace.length-1)pause();},4200);
    };
    render();
  }
})();
