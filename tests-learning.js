'use strict';
const assert=require('node:assert/strict'), fs=require('node:fs'), vm=require('node:vm');
const L=require('./learning');
const store=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
const official=Array.from({length:128},(_,i)=>({id:`E${i}`,level:i<64?1:2,mode:'major',key:'C',chords:['I','V','I','IV']}));
const db=store(), l=L.create(db,official);
assert(l.open('dict',1));assert(!l.open('dict',2));assert(!l.open('sol',2));
assert(!l.record('dict',official[64],true));
assert(!l.record('dict',{...official[0],local:true},true));
assert(!l.record('dict',{...official[0],id:'RANDOM'},true));
assert(!l.record('dict',official[0],false));
for(const e of official.slice(0,51))assert(l.record('dict',e,true));
assert(!l.record('dict',official[0],true));assert(!l.open('dict',2));
assert.deepEqual(l.status('dict',1),{correct:51,total:64,need:52,passed:false});
assert(l.record('dict',official[51],true));assert(l.open('dict',2));assert(!l.open('sol',2));
for(let k=1;k<=4;k++){
 const a=L.makeSol(k);assert.equal(a.length,20);assert.equal(new Set(a.map(q=>[q.key,q.target].join('/'))).size,20);
 for(const q of a){const r=L.resolution(q);assert.equal(r[0],q.target);assert.equal(Math.abs(r.at(-1)-q.tonic)%12,0);assert(q.degrees.includes(+q.degree));}
}
const sol=L.makeSol(1); for(const q of sol.slice(0,15)) assert(l.record('sol',q,true));
assert(!l.open('sol',2)); assert(!l.record('sol',sol[0],true));assert(l.record('sol',sol[15],true));assert(l.open('sol',2));
assert(L.create(db,official).open('sol',2));
for(const wrong of [null,'','ok',' OK','OK '])assert(!l.unlock(wrong));
assert(!l.open('dict',8));assert(l.unlock('OK'));assert(L.create(db,official).open('dict',8));assert(L.create(db,official).open('sol',4));
assert.equal(L.label(1,'do','minor'),'Do');assert.equal(L.label(1,'la','minor'),'La');assert.equal(L.label(3,'do','minor'),'Me');assert.equal(L.label(3,'la','minor'),'Do');assert.equal(L.label(3,'number','minor'),'3');
const old=official.slice(0,52).map(x=>({exerciseId:'dict:'+x.id,ok:true,module:'dict',level:1,mode:'major',key:'C',correct:x.chords}));
assert(L.create(store(),official,old).open('dict',2));assert(!L.create(store(),official,[...old.slice(0,51),{...old[51],key:'D'}]).open('dict',2));
const locale=(choice)=>{const ctx={window:{CLocales:{vi:{messages:{}},en:{messages:{}}}},localStorage:{getItem:()=>choice},NodeFilter:{SHOW_TEXT:4},document:{body:{},documentElement:{},createTreeWalker:()=>({nextNode:()=>null}),querySelectorAll:()=>[]}};vm.runInNewContext(fs.readFileSync('i18n.js','utf8'),ctx);return ctx.document.documentElement.lang;};
assert.equal(locale(null),'vi');assert.equal(locale('en'),'en');assert.equal(locale('bad'),'vi');
assert(fs.readFileSync('sw.js','utf8').includes('learning.js'));const html=fs.readFileSync('index.html','utf8');assert(html.indexOf('learning.js')>=0&&html.indexOf('learning.js')<html.indexOf('app.js'));
console.log('PASS: Vietnamese default, saved language, 80 Solfege exercises, 52/64 and 16/20 gates, migration, persistence, exact OK, and shell integration.');
