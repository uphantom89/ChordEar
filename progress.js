(function(root){
'use strict';
const KEY='cons.v45.progress', LIMIT=1500;
const blank=()=>({events:[],queue:[],clock:{dict:0,mode:0}});
function create(storage){
  let d; try{d=JSON.parse(storage.getItem(KEY));}catch{}
  if(!d||!Array.isArray(d.events)||!Array.isArray(d.queue)||!d.clock)d=blank();
  d.clock.sol=Number(d.clock.sol)||0;
  let saved=Boolean(storage);
  const persist=()=>{try{storage.setItem(KEY,JSON.stringify(d));saved=true;}catch{saved=false;}};
  const id=(m,x)=>m+':'+(m==='mode'?x.index:x.id);
  function record(module,x,guess,review=false,track=true){
    const correct=module==='dict'?x.chords.slice():module==='sol'?[x.degree]:[x.mode], answers=guess.slice();
    if(answers.length!==correct.length)return;
    const ok=correct.every((c,i)=>c===answers[i]);
    const level=module==='mode'?null:x.level, mode=x.mode, tick=++d.clock[module], key=id(module,x);
    const wrong=correct.flatMap((expected,i)=>expected===answers[i]?[]:[[expected,answers[i]]]);
    d.events.push({at:Date.now(),module,level,mode,key:x.key,exerciseId:key,review,ok,correct,answers,wrong});
    if(d.events.length>LIMIT)d.events.splice(0,d.events.length-LIMIT);
    const q=d.queue.find(r=>r.id===key);
    if(!ok&&(track||q)){
      if(q)Object.assign(q,{x,misses:q.misses+1,streak:0,due:tick+2});
      else d.queue.push({id:key,module,x,misses:1,streak:0,due:tick+2});
    }else if(ok&&q&&review){
      if(++q.streak>=2)d.queue=d.queue.filter(r=>r!==q);
      else q.due=tick+4;
    }
    // Keep at most 150 review snapshots, evicting the lowest-priority item first.
    if(d.queue.length>150)d.queue.sort((a,b)=>b.misses-a.misses||a.due-b.due).splice(150);
    persist(); return ok;
  }
  const pending=(module,eligible=()=>true,exclude=null,dueOnly=false)=>d.queue.filter(q=>q.module===module&&q.id!==exclude&&eligible(q.x)&&(!dueOnly||q.due<=d.clock[module])).sort((a,b)=>b.misses-a.misses||a.due-b.due||a.id.localeCompare(b.id));
  function summarize(filter={}){
    const rows=d.events.filter(x=>(!filter.module||x.module===filter.module)&&(!filter.level||x.level===filter.level)&&(!filter.mode||x.mode===filter.mode)&&(!filter.key||x.key===filter.key));
    const count={n:rows.length,ok:0,questions:0,right:0,review:0}, pairs=new Map(), groups=new Map();
    const add=(a,x)=>{a.n++;a.ok+=Number(x.ok);a.questions+=x.correct.length;a.right+=x.correct.length-x.wrong.length;a.review+=Number(x.review);};
    for(const x of rows){
      const k=[x.module,x.level??0,x.mode].join('|');
      if(!groups.has(k))groups.set(k,{module:x.module,level:x.level,mode:x.mode,n:0,ok:0,questions:0,right:0,review:0});
      add(groups.get(k),x);
      for(const [a,b] of x.wrong){const k=JSON.stringify([x.module,a,b]);const r=pairs.get(k)||{module:x.module,expected:a,chosen:b,n:0};r.n++;pairs.set(k,r);}
    }
    for(const k of ['n','ok','questions','right','review'])count[k]=[...groups.values()].reduce((s,x)=>s+x[k],0);
    return {count,keys:[...new Set(d.events.map(x=>x.key).filter(Boolean))].sort(),groups:[...groups.values()].sort((a,b)=>a.module.localeCompare(b.module)||(a.level||0)-(b.level||0)||a.mode.localeCompare(b.mode)),pairs:[...pairs.values()].sort((a,b)=>b.n-a.n||a.expected.localeCompare(b.expected)),pending:d.queue.filter(q=>(!filter.module||q.module===filter.module)&&(!filter.level||q.x.level===filter.level)&&(!filter.mode||q.x.mode===filter.mode)&&(!filter.key||q.x.key===filter.key)).length};
  }
  return {record,pending,summarize,id,history:()=>d.events.slice(),get saved(){return saved;}};
}
root.CProgress={create};if(typeof module!=='undefined'&&module.exports)module.exports=root.CProgress;
})(globalThis);
