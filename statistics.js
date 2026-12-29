(() => {
'use strict';
const $=id=>document.getElementById(id), t=CI18n.t;
const read=()=>{try{return window.localStorage;}catch{return null;}};
const store=CProgress.create(read());
const modLabel=m=>t(m==='dict'?'Melodic Chord Dictation':m==='sol'?'Solfège':'Major or Minor?');
const modeLabel=m=>t(m==='major'?'Major':'Minor');
const label=g=>[modLabel(g.module),g.level?'L'+g.level:t('No level'),modeLabel(g.mode)].join(' · ');
const rate=x=>x.questions?Math.round(100*x.right/x.questions):0;
const row=(box,title,detail)=>{const item=document.createElement('li'), a=document.createElement('b'), b=document.createElement('span');a.textContent=title;b.textContent=detail;item.append(a,b);box.append(item);};
function render(){
  const f={module:$('statModule').value,level:+$('statLevel').value,mode:$('statMode').value,key:$('statKey').value};
  const data=store.summarize(f), c=data.count, groups=$('statGroups'), pairs=$('statPairs');
  $('statKey').replaceChildren(new Option(t('All'),''),...data.keys.map(k=>new Option(k,k)));
  $('statKey').value=f.key;
  groups.replaceChildren(); pairs.replaceChildren();
  $('statHeadline').textContent=c.n?t('{ok}/{n} fully correct · {right}/{questions} answers correct',{...c}):t('No graded attempts for these filters yet.');
  $('statPending').textContent=t('{n} exercises in review',{n:data.pending});
  const ranked=data.groups.filter(g=>g.n>=5).sort((a,b)=>(a.right/a.questions)-(b.right/b.questions)||b.n-a.n);
  const low=ranked[0], high=ranked.at(-1);
  $('statFocus').textContent=!low?t('Complete 5 attempts in a group before comparing strengths.'):ranked.length>1&&high.right/high.questions>low.right/low.questions?t('Strongest: {best}. Focus next: {weak}.',{best:label(high)+' ('+rate(high)+'%)',weak:label(low)+' ('+rate(low)+'%)'}):t('Group with enough practice: {group} ({rate}%).',{group:label(low),rate:rate(low)});
  for(const g of data.groups)row(groups,label(g),t('{right}/{questions} answers · {ok}/{n} fully correct · {rate}%',{...g,rate:rate(g)}));
  for(const x of data.pairs.slice(0,6))row(pairs,modLabel(x.module),t('{expected} mistaken for {chosen}: {n}',{expected:x.module==='mode'?modeLabel(x.expected):x.expected,chosen:x.module==='mode'?modeLabel(x.chosen):x.chosen,n:x.n}));
  $('statNoErrors').textContent=data.pairs.length?'':t('No mistakes in these results.');
  $('statStorage').textContent=store.saved?t('This device only · last 1,500 graded attempts.'):t('Storage unavailable. New results may be lost when you close the app.');
}
for(const id of ['statModule','statLevel','statMode','statKey'])$(id).addEventListener('change',()=>{
  const level=$('statLevel'); level.disabled=$('statModule').value==='mode'; if(level.disabled)level.value='';render();
});
document.addEventListener('cons:language',render);
window.CStats={store,render};
render();
})();
