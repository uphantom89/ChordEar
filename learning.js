(function(root){
'use strict';
const KEY='cons.v46.learning', DEG=['1','2','3','4','5','6','7'];
const doMajor=['Do','Re','Mi','Fa','Sol','La','Ti'];
const doMinor=['Do','Re','Me','Fa','Sol','Le','Te'];
const laMinor=['La','Ti','Do','Re','Mi','Fa','Sol'];
const scales={major:[0,2,4,5,7,9,11],minor:[0,2,3,5,7,8,10]};
const keys={major:[['C',60],['D',62],['F',65],['G',67],['A',69],['Eb',63],['Bb',70]],minor:[['Am',57],['Dm',62],['Em',64],['Gm',67],['Cm',60],['Bm',59],['F#m',66]]};
const specs={1:['major',[1,3,5]],2:['major',[1,2,3,4,5,6,7]],3:['minor',[1,2,3,4,5,6,7]],4:['mixed',[1,2,3,4,5,6,7]]};
function label(degree,style,mode){return (style==='number'?DEG:mode==='major'?doMajor:style==='la'?laMinor:doMinor)[degree-1];}
function makeSol(level){
 const [mode,degrees]=specs[level];
 return Array.from({length:20},(_,i)=>{
  const m=mode==='mixed'?(i%2?'minor':'major'):mode, j=mode==='mixed'?i>>1:i;
  const d=degrees[j%degrees.length], bank=level===1?[keys.major[0],keys.major[1],keys.major[3],keys.major[2],keys.major[4],keys.major[5],keys.major[6]]:keys[m];
  const [key,tonic]=bank[(Math.floor(j/degrees.length)+(level===1?0:j%degrees.length))%bank.length];
  const octave=level===4&&j>=5?-12:0;
  return {id:`SOL-${level}-${i+1}`,level,mode:m,key,tonic,degree:String(d),degrees, target:tonic+octave+scales[m][d-1]};
 });
}
function resolution(q){
 const d=+q.degree, scale=scales[q.mode], low=q.target-scale[d-1];
 if(d<=4)return Array.from({length:d},(_,i)=>low+scale[d-1-i]);
 return [...scale.slice(d-1).map(n=>low+n), low+12];
}
function create(storage,official,legacy=[]){
 const dict=Array.from({length:8},(_,i)=>official.filter(x=>x.level===i+1));
 const lists={dict,sol:[1,2,3,4].map(makeSol)};
 const allowed=new Map(official.map(x=>['dict:'+x.id,x]));
 for(const l of lists.sol)for(const x of l)allowed.set('sol:'+x.id,x);
 let old=null;try{old=JSON.parse(storage.getItem(KEY));}catch{}
 const done=new Set(Array.isArray(old?.done)?old.done.filter(k=>allowed.has(k)):[]);
 let bypass=old?.bypass===true, saved=Boolean(storage);
 function save(){try{storage.setItem(KEY,JSON.stringify({done:[...done],bypass}));saved=true;}catch{saved=false;}}
 if(!old){
  for(const e of legacy){const a=allowed.get(e.exerciseId);if(a&&e.module==='dict'&&e.ok===true&&e.level===a.level&&e.mode===a.mode&&e.key===a.key&&JSON.stringify(e.correct)===JSON.stringify(a.chords))done.add(e.exerciseId);}
  save();
 }
 function status(m,l){const list=lists[m]?.[l-1]||[], total=list.length, correct=list.filter(x=>done.has(m+':'+x.id)).length, need=Math.ceil(total*4/5);return {correct,total,need,passed:total>0&&correct>=need};}
 function open(m,l){return Number.isInteger(l)&&l>=1&&l<=lists[m]?.length&&(bypass||lists[m].slice(0,l-1).every((_,i)=>status(m,i+1).passed));}
 function record(m,x,ok){const id=m+':'+x.id,a=allowed.get(id);if(ok!==true||!a||a.level!==x.level||x.local||done.has(id)||!open(m,x.level))return false;done.add(id);save();return true;}
 function unlock(text){if(text!=='OK')return false;bypass=true;save();return true;}
 return {status,open,record,unlock,completed:(m,id)=>done.has(m+':'+id),get bypass(){return bypass;},get saved(){return saved;}};
}
root.CLearning={create,makeSol,label,resolution};if(typeof module!=='undefined'&&module.exports)module.exports=root.CLearning;
})(globalThis);
