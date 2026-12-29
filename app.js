(() => {
'use strict';
const t = CI18n.t;
const E = window.CEngine, $ = id => document.getElementById(id);
const GLOBAL = window.CONSERVATOIRE_REPERTOIRE || { version: 4, VN: [], EN: [] };
const K = { settings: 'cons.v4.settings', local: 'cons.v4.local', stats: 'cons.v4.stats', mistakes: 'cons.v4.mistakes', seq: 'cons.v4.seq' };
const DEFAULTS = { lang: 'BOTH', era: 'ALL', source: 'songs', kind: 'ALL', instrument: 'nylon', style: 'arp', tempo: 84, autoReview: 'on', order: 'easy', level: 1, mode: 'ALL' };
const load = (k, f) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch { return f; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let cfg = { ...DEFAULTS, ...load(K.settings, {}) };
let local = load(K.local, { VN: [], EN: [] });
let stats = load(K.stats, { wins: 0, tries: 0, streak: 0 });
let mistakes = load(K.mistakes, []);
let seq = load(K.seq, {});
let ex = null, answer = [], graded = false, lastMode = 'both';
const audio = new ConservatoireAudio();
const progress=CStats.store;
const learning=CLearning.create((()=>{try{return localStorage;}catch{return null;}})(),[...GLOBAL.VN,...GLOBAL.EN],progress.history());
let solLevel=+load('cons.v46.solLevel',1), solStyle=load('cons.v46.solStyle','number');
if(!learning.open('dict',cfg.level))cfg.level=Array.from({length:8},(_,i)=>i+1).filter(l=>learning.open('dict',l)).at(-1)||1;
if(!learning.open('sol',solLevel))solLevel=1;
if(!['number','do','la'].includes(solStyle))solStyle='number';
const solNames=['Tonic, third and fifth','All major degrees','All minor degrees','Mixed modes and octaves'];
const solDeck=new Map(); let sol=null, solResult=null, solReady=false, solTicket=0, solReview=false, solMessage='Tap New phrase first.';
function renderLevelOptions(id,module,names,value){
  $(id).replaceChildren(...names.map((name,i)=>{const l=i+1,locked=!learning.open(module,l),o=new Option(`L${l} · ${t(name)}${locked?' · '+t('Locked'):''}`,l);o.disabled=locked;return o;}));
  $(id).value=value;
}
function renderLearning(){
  for(const [module,level,el] of [['dict',cfg.level,'dictLearning'],['sol',solLevel,'solLearning']]){
    const x=learning.status(module,level);
    $(el).textContent=t(x.passed?'{correct}/{total} unique correct · level passed':module==='dict'&&cfg.source==='random'?'{correct}/{total} unique correct · use shared studies to advance':'{correct}/{total} unique correct · need {need} to pass',x);
    if(!learning.saved)$(el).textContent+=' · '+t('Learning progress could not be saved on this device.');
  }
  $('order').disabled=!learning.bypass;
  if(!learning.bypass)$('order').value='easy';
  $('unlockLevels').disabled=learning.bypass;
  if(learning.bypass)$('unlockStatus').textContent=t(learning.saved?'All levels are unlocked on this device.':'Learning progress could not be saved on this device.');
}
function updateLevels(){renderLevelOptions('level','dict',E.LEVEL_NAMES,cfg.level);renderLevelOptions('solLevel','sol',solNames,solLevel);renderLearning();}
function setSolMessage(message){solMessage=message;$('solAudio').textContent=t(message);}
function renderSol(){
  const pad=$('solPad');
  pad.replaceChildren(...(sol?.degrees??[]).map(d=>{const b=document.createElement('button');b.type='button';b.textContent=CLearning.label(d,solStyle,sol.mode);b.disabled=!solReady||solResult!==null;b.addEventListener('click',()=>guessSol(String(d)));return b;}));
  $('solRepeat').disabled=!sol; $('solResolve').disabled=!sol||solResult===null;
  $('solResult').className='fb'+(solResult===null?'':solResult?' good':' bad');
  $('solResult').textContent=solResult===null?'':t(solResult?'Correct: {note} ({key}).':'Not quite. The note was {note} ({key}).',{note:CLearning.label(sol.degree,solStyle,sol.mode), key:sol.key});
}
function interruptSol(){solTicket++;solReady=false;renderSol();}
function newSol(){
  if(!learning.open('sol',solLevel))return;
  const prior=sol?.id;
  const q=cfg.autoReview==='on'&&!solReview?progress.pending('sol',x=>x.level===solLevel,sol?progress.id('sol',sol):null,true)[0]:null;
  if(q){sol=q.x;solReview=true;}
  else{
    let deck=solDeck.get(solLevel)||[];
    if(deck.length===1&&deck[0].id===prior)deck=[];
    if(!deck.length){deck=CLearning.makeSol(solLevel);for(let i=deck.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[deck[i],deck[j]]=[deck[j],deck[i]];}}
    if(deck.length>1&&deck.at(-1).id===prior)[deck[0],deck[deck.length-1]]=[deck.at(-1),deck[0]];
    sol=deck.pop();solDeck.set(solLevel,deck);solReview=false;
  }
  solResult=null;return hearSol(false);
}
async function hearSol(resolve){
  if(!sol||!learning.open('sol',sol.level)||(resolve&&solResult===null))return;
  const ticket=++solTicket;solReady=false;renderSol();
  const notes=resolve?CLearning.resolution(sol).map(n=>[n,.65]):[[sol.target,1.2]];
  try{await audio.play({...sol,melody:[notes]}, {mode:resolve?'melody':'solfege',tempo:cfg.tempo,instrument:cfg.instrument});}
  catch(e){if(ticket===solTicket)$('solAudio').textContent=t('Audio error: {error}',{error:e.message});}
}
function guessSol(d){
  if(!sol||!solReady||solResult!==null||!learning.open('sol',sol.level))return;
  const next=sol.level+1, was=learning.open('sol',next);
  solResult=progress.record('sol',sol,[d],solReview);
  learning.record('sol',sol,solResult);renderSol();updateLevels();
  setSolMessage(!was&&learning.open('sol',next)?'A new level is open.':'Review the answer or try a new phrase.');
}

let isDictReview=false, isModeReview=false;
function matchesDict(x){
  if(!E.valid(x)||!learning.open('dict',x.level)||x.level!==cfg.level||(cfg.mode!=='ALL'&&x.mode!==cfg.mode))return false;
  if(cfg.source==='random')return x.id.startsWith('RND');
  return !x.id.startsWith('RND')&&(cfg.lang==='BOTH'||cfg.lang===x.lang)&&(cfg.era==='ALL'||cfg.era===x.era)&&(cfg.kind==='ALL'||cfg.kind===x.source);
}
function reviewPick(module,manual){
  const current=module==='dict'?ex:drill;
  return progress.pending(module,module==='dict'?matchesDict:undefined,current?progress.id(module,current):null,!manual)[0];
}
function reviewDict(q){setExercise(q.x);isDictReview=true;return play('both');}
function reviewMode(q){
  lastDrill=q.x.index;drill=q.x;isModeReview=true;drillResult=null;
  $('modeRepeat').disabled=false;renderDrill();return hearDrill();
}

let practiceModule='dict', drill=null, drillResult=null, drillPlayable=false, drillTicket=0, pending=[];
let drillStats=load('cons.v44.modeStats',{wins:0,tries:0});
let lastDrill=-1, drillMessage='Tap New phrase first.';
const allowGuess=on=>{ $('guessMajor').disabled=!on; $('guessMinor').disabled=!on; };
function renderDrill(){
  $('modeScore').textContent=t('Mode score: {wins}/{tries}',drillStats);
  $('modeFeedback').className='fb'+(drillResult===null?'':drillResult?' good':' bad');
  $('modeFeedback').textContent=drillResult===null?'':t(drillResult?'Correct: {mode} ({key}).':'Not quite. The key was {mode} ({key}).',{mode:t(drill.mode==='major'?'Major':'Minor'),key:drill.key});
}
function changeModule(name){
  if(practiceModule===name)return;
  audio.stop(); drillTicket++; practiceModule=name;
  for(const [id,show] of [['dictView',name==='dict'],['modeView',name==='mode'],['solView',name==='sol']]) $(id).classList.toggle('hidden',!show);
  $('dictTab').setAttribute('aria-pressed',String(name==='dict'));
  $('modeTab').setAttribute('aria-pressed',String(name==='mode'));
  $('solTab').setAttribute('aria-pressed',String(name==='sol'));
  interruptSol();
  if(name==='sol')setSolMessage(sol?'Tap Repeat to hear the note.':'Tap New phrase first.');
  if(name==='mode') { $('modeAudio').textContent=t(drillMessage); renderDrill(); }
}
async function hearDrill(){
  if(!drill)return;
  const ticket=++drillTicket; drillPlayable=false; allowGuess(false);
  try {
    await audio.play(drill,{mode:'both',cadence:false,tempo:cfg.tempo,style:cfg.style,instrument:cfg.instrument});
    if(ticket!==drillTicket)return;
    drillPlayable=true; allowGuess(drillResult===null);
  } catch(e){ if(ticket===drillTicket) $('modeAudio').textContent=t('Audio error: {error}',{error:e.message}); }
}
function newDrill(){
  const q=cfg.autoReview==='on'&&!isModeReview?reviewPick('mode',false):null;
  if(q)return reviewMode(q);
  isModeReview=false;
  if(pending.length===1&&pending[0]===lastDrill)pending=[];
  if(pending.length>1&&pending.at(-1)===lastDrill)[pending[0],pending[pending.length-1]]=[pending.at(-1),pending[0]];
  if(!pending.length){
    pending=Array.from({length:CModeDrill.size},(_,i)=>i);
    for(let i=pending.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1)); [pending[i],pending[j]]=[pending[j],pending[i]];}
    if(pending.at(-1)===lastDrill) [pending[0],pending[pending.length-1]]=[pending.at(-1),pending[0]];
  }
  lastDrill=pending.pop(); drill=CModeDrill.phrase(lastDrill); drillResult=null;
  $('modeRepeat').disabled=false; renderDrill(); hearDrill();
}
function guessMode(mode){
  if(!drill||!drillPlayable||drillResult!==null)return;
  drillResult=drill.mode===mode; progress.record('mode',drill,[mode],isModeReview); drillStats.tries++; if(drillResult)drillStats.wins++;
  save('cons.v44.modeStats',drillStats); allowGuess(false); renderDrill();
}


/* ---------- library = global (shared) + local (this device) ---------- */
function prepLocal(x, lang) { const lvl = E.levelOf(x.mode, x.chords) || x.level; return { ...x, lang, level: lvl, source: x.source || 'original', order: 1000 + (x.order || 0), local: true }; }
function library(lang) {
  const g = (GLOBAL[lang] || []).map(x => ({ ...x, lang })), l = (local[lang] || []).map(x => prepLocal(x, lang));
  return E.dedupe([...g, ...l]);
}
function candidates() {
  const langs = cfg.lang === 'BOTH' ? ['VN', 'EN'] : [cfg.lang];
  let list = langs.flatMap(library).filter(x => E.valid(x) && x.level === cfg.level &&
    (cfg.mode === 'ALL' || x.mode === cfg.mode) && (cfg.era === 'ALL' || x.era === cfg.era) && (cfg.kind === 'ALL' || x.source === cfg.kind));
  list = list.map(x => ({...x, score: E.difficulty(x)}));
  const direction = !learning.bypass || cfg.order === 'easy' ? 1 : -1;
  return list.sort((a,b) => direction * (a.score - b.score) || a.id.localeCompare(b.id));
}
const seqKey = () => ['v4.6', cfg.lang, cfg.level, cfg.mode, cfg.era, cfg.kind, learning.bypass?cfg.order:'guided'].join('|');

/* ---------- rendering ---------- */
function currentPool() {
  const mode = ex ? ex.mode : (cfg.mode === 'minor' || !E.pool('major', cfg.level) ? 'minor' : 'major');
  const lvl = ex ? ex.level : cfg.level, p = E.pool(mode, lvl) || [];
  return [...new Set([...p, ...(ex ? ex.chords : [])])];
}
function renderPad() {
  const p = currentPool(), pad = $('pad');
  pad.className = 'pad' + (p.length > 8 ? ' dense' : '');
  pad.replaceChildren(...p.map(ch => { const b = document.createElement('button'); b.type = 'button'; b.textContent = ch;
    b.addEventListener('click', () => { if (graded || answer.length >= 4) return; answer.push(ch); renderSlots(); }); return b; }));
}
function renderSlots(result) {
  $('slots').replaceChildren(...[0, 1, 2, 3].map(i => {
    const b = document.createElement('button'); b.type = 'button';
    b.className = 'slot' + (answer[i] ? ' filled' : '') + (!graded && i === answer.length ? ' next' : '') + (result ? (result[i] ? ' right' : ' wrong') : '');
    b.innerHTML = `<small>${i + 1}</small>`; b.append(answer[i] || '·');
    b.setAttribute('aria-label', t('Bar {n}: {answer}',{n:i+1,answer:answer[i]||t('empty')}));
    b.addEventListener('click', () => { if (graded) return; answer = answer.slice(0, i); renderSlots(); });
    return b;
  }));
}
function renderTop() {
  $('score').textContent = `${t('{wins}/{tries} · streak {streak}',stats)}`;
  $('mq').textContent = new Set([...mistakes.map(m=>m.id),...progress.pending('dict').map(q=>q.x.id)]).size;
}
let piecePos, pieceTotal;
function renderPiece(pos, total) {
  piecePos=pos; pieceTotal=total;
  if (!ex) return;
  $('title').textContent = (ex.id.startsWith('RND')?t(ex.title):ex.title); $('title').title = $('title').textContent;
  const badge = $('badge'); badge.textContent = t(ex.source === 'song' ? 'Real melody' : ex.id.startsWith('RND') ? 'Random' : 'Original');
  badge.className = 'badge' + (ex.source === 'song' ? ' song' : '');
  const dots = ex.difficulty ? ' · ' + '●'.repeat(ex.difficulty) + '○'.repeat(5 - ex.difficulty) : '';
  const who = ex.source === 'song' ? `${ex.artist}${ex.excerpt ? ' (' + ex.excerpt + ')' : ''} · ` : '';
  $('meta').textContent = `${who}L${ex.level} · ${t(ex.mode==='major'?'Major':'Minor')} · ${ex.key}${pos ? ` · #${pos}/${total}` : ''}${dots}`;
  $('meta').title = $('meta').textContent;
}
function renderStats() {
  const c = l => (GLOBAL[l] || []).length, lc = l => (local[l] || []).length;
  const per = []; for (let L = 1; L <= 8; L++) per.push(`L${L}:${['VN', 'EN'].reduce((s, l) => s + library(l).filter(x => x.level === L).length, 0)}`);
  $('libStats').textContent = t('Global {vn} VN + {en} EN · Local {lvn} VN + {len} EN',{vn:c('VN'),en:c('EN'),lvn:lc('VN'),len:lc('EN')})+'\n' + per.join('  ');
  $('libStats').style.whiteSpace = 'pre-line';
}

/* ---------- practice flow ---------- */
function setExercise(item, pos, total) {
  isDictReview=false;
  audio.stop(); ex = JSON.parse(JSON.stringify(item)); answer = []; graded = false; lastMode = 'both';
  $('feedback').textContent = ''; $('feedback').className = 'fb'; $('repeat').disabled = false;
  renderPiece(pos, total); renderPad(); renderSlots();
}
function newPhrase() {
  if(!learning.open('dict',cfg.level))return;
  const q=cfg.autoReview==='on'&&!isDictReview?reviewPick('dict',false):null;
  if(q)return reviewDict(q);
  const previous=isDictReview?ex?.id:null;
  if (cfg.source === 'random') {
    const mode = cfg.mode !== 'ALL' ? cfg.mode : (!E.pool('major', cfg.level) ? 'minor' : Math.random() < .5 ? 'minor' : 'major');
    setExercise(E.randomStudy(cfg.level, mode)); return play('both');
  }
  const list = candidates();
  if (!list.length) { $('audioStatus').textContent = t('No exercise matches these filters (e.g. L5 is minor-only). Change Mode/Decade.'); return; }
  const k=seqKey();let i=(seq[k]||0)%list.length;
  if(list.length>1&&list[i].id===previous)i=(i+1)%list.length;
  seq[k] = i + 1; save(K.seq, seq);
  setExercise(list[i], i + 1, list.length); play('both');
}
async function play(mode) {
  if (!ex) { $('audioStatus').textContent = t('Tap New phrase first.'); return; }
  if (mode !== 'cadence') lastMode = mode;
  try { await audio.play(ex, { mode, tempo: cfg.tempo, style: cfg.style, instrument: cfg.instrument }); }
  catch (e) { $('audioStatus').textContent = t('Audio error: {error}',{error:e.message}); }
}
function check() {
  if (!ex) return;
  if (answer.length !== 4) { $('feedback').className = 'fb'; $('feedback').textContent = t('Fill all 4 bars first.'); return; }
  if (graded) return;
  graded = true; stats.tries++;
  const next=ex.level+1, was=learning.open('dict',next);
  learning.record('dict',ex,progress.record('dict',ex,answer,isDictReview));
  updateLevels();
  const res = answer.map((c, i) => c === ex.chords[i]), ok = res.every(Boolean);
  if (ok) { stats.wins++; stats.streak++; mistakes = mistakes.filter(m => m.id !== ex.id); $('feedback').className = 'fb good'; $('feedback').textContent = t('Correct — well heard!'); }
  else { stats.streak = 0; $('feedback').className = 'fb bad'; $('feedback').textContent = t('Answer: {value}',{value:ex.chords.join(' – ')});
     }
  if(!was&&learning.open('dict',next))$('feedback').textContent+=' · '+t('A new level is open.');
  save(K.stats, stats); save(K.mistakes, mistakes); renderTop(); renderSlots(res);
}

/* ---------- navigation ---------- */
function openMenu(open) {
  $('app').parentElement.classList.toggle('open', open); document.body.classList.toggle('open', open);
  $('menuBtn').setAttribute('aria-expanded', open); $('drawer').setAttribute('aria-hidden', !open);
  if (open) $('drawer').querySelector('.nav-item').focus();
}
function go(view, pane) {
  $('statistic').classList.toggle('hidden',view!=='statistic');
  if(view==='statistic'){audio.stop();drillTicket++;CStats.render();}
  if(view==='configure') { audio.stop(); drillTicket++; }
  if(view!=='practice')interruptSol();
  $('practice').classList.toggle('hidden', view !== 'practice'); $('configure').classList.toggle('hidden', view !== 'configure');
  if (pane) showPane(pane);
  const cur = view === 'configure' ? (pane || 'settings') : view;
  document.querySelectorAll('.nav-item').forEach(n => n.setAttribute('aria-current', String((n.dataset.go==='configure'?n.dataset.pane:n.dataset.go) === cur)));
  if (view === 'configure') renderStats();
  openMenu(false);
}
function showPane(p) {
  ['settings', 'ai', 'import'].forEach(x => $('pane-' + x).classList.toggle('hidden', x !== p));
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-selected', b.dataset.pane === p));
  if (p === 'ai' && !$('prompt').value) buildPrompt();
}

/* ---------- configure ---------- */
const SETTING_IDS = ['lang', 'era', 'source', 'kind', 'instrument', 'style', 'tempo', 'order', 'autoReview'];
function applyCfg() { SETTING_IDS.forEach(id => $(id).value = cfg[id]); $('level').value = cfg.level; $('mode').value = cfg.mode; renderLearning(); }
function readCfg() {
  SETTING_IDS.forEach(id => { if(id !== 'order' || learning.bypass) cfg[id] = $(id).value; });
  cfg.tempo = Math.max(45, Math.min(160, parseInt(cfg.tempo, 10) || DEFAULTS.tempo)); $('tempo').value = cfg.tempo;
  save(K.settings, cfg); renderStats(); renderLearning();
}
function nextId(lang) { const n = library(lang).map(x => +(/^(?:VN|EN)(\d+)$/.exec(x.id) || [0, 0])[1]); return lang + String(Math.max(0, ...n) + 1).padStart(3, '0'); }
function buildPrompt() {
  const n = Math.max(1, Math.min(100, parseInt($('target').value, 10) || 10)), L = +$('aiLevel').value, m = $('aiMode').value;
  const pools = ['major', 'minor'].map(md => E.pool(md, L) ? `${md}: ${E.pool(md, L).join(', ')}` : `${md}: (not used at this level)`).join(' | ');
  const existing = ['VN', 'EN'].flatMap(l => library(l).map(x => `${x.id}|${x.title}|${x.artist}|${x.era}`)).join('\n');
  const shape = $('format').value === 'delta' ? '{"add_VN":[...],"add_EN":[...]}' : '{"version":4,"VN":[...all existing + new...],"EN":[...]}';
  $('prompt').value =
`You are writing ear-training data for "Conservatoire" (hear a melody over 4 chords, name each chord as a Roman numeral).
Create ${n} NEW exercises for LEVEL ${L} (${E.LEVEL_NAMES[L - 1]}), mode: ${m}. Split between VN and EN.
CHORD_WHITELIST: ${E.CHORD_WHITELIST.join(', ')}
Allowed chords at this level -> ${pools}. Every exercise must use only these, and at least one chord new to this level.
Melody: 4 bars (one chord per bar). Each bar = array of notes; a note is a MIDI number (one beat) or [midi, beats] (null = rest). 2–8 beats per bar, 4–10 notes per bar, range 55–84, mostly chord tones on strong beats.
Real melodies: only use PUBLIC-DOMAIN melodies (traditional/folk/classical). Then set "source":"song", "title": real song name, "artist": composer or "Traditional", "excerpt": bar range, "era":"Classic". Never copy copyrighted modern songs; for those styles write an original melody with "source":"original", "artist":"Conservatoire Study", era 80s|90s|00s|10s|20s.
Fields: id, title, artist, source, era, mode ("major"|"minor"), level, key (e.g. "C","Bb","F#m"), chords (4), melody (4 bars). Next ids: ${nextId('VN')}, ${nextId('EN')} (increment, no collisions).
No duplicates of the list below (same title+artist, or same chords+melody).
Return ONLY JSON: ${shape}
Example: {"id":"${nextId('EN')}","title":"Harbor Study","artist":"Conservatoire Study","source":"original","era":"90s","mode":"major","level":3,"key":"C","chords":["I","vi","IV","V"],"melody":[[64,67,72,67],[[69,1.5],[72,0.5],76,72],[65,69,72,69],[[67,2],[71,2]]]}
Existing (id|title|artist|era):
${existing}`;
}
async function copyText(s, msgEl) { try { await navigator.clipboard.writeText(s); msgEl.textContent = t('Copied ✓'); } catch { msgEl.textContent = t('Clipboard blocked — select the text and copy manually.'); } }
function merge() {
  const st = $('mergeStatus');
  try {
    const x = E.parseImport($('json').value);
    const full = Array.isArray(x.VN) && Array.isArray(x.EN), delta = Array.isArray(x.add_VN) || Array.isArray(x.add_EN);
    if (!full && !delta) throw Error('expected {"add_VN","add_EN"} or {"version","VN","EN"}');
    const inc = { VN: (full ? x.VN : x.add_VN) || [], EN: (full ? x.EN : x.add_EN) || [] };
    let added = 0, skipped = 0, invalid = [];
    for (const lang of ['VN', 'EN']) {
      const known = library(lang), next = [...(local[lang] || [])];
      for (const it of inc[lang]) {
        const fix = { ...it, level: E.levelOf(it.mode, it.chords || []) || it.level };
        if (!E.valid(fix)) { invalid.push(it && it.id || '?'); continue; }
        if (E.dedupe([...known, ...next, fix]).length === known.length + next.length) { skipped++; continue; }
        next.push(fix); added++;
      }
      local[lang] = E.dedupe(next);
    }
    save(K.local, local); renderStats();
    st.textContent = t('Added {added} · skipped {skipped} duplicate(s). Saved on this device only.',{added,skipped})+(invalid.length?' '+t('Invalid: {ids}',{ids:invalid.slice(0,8).join(', ')}):'');
  } catch (e) { st.textContent = t('Import error: {error}',{error:e.message}); }
}

/* ---------- init ---------- */
for(const [id,locale] of Object.entries(CI18n.locales)) $('uiLanguage').add(new Option(locale.name,id));
$('uiLanguage').value=CI18n.language;
function localizedOptions(){
  for(const id of ['aiLevel']) {
    const el=$(id), v=el.value||'1';
    el.replaceChildren(...E.LEVEL_NAMES.map((name,i)=>new Option(`L${i+1} · ${t(name)}`,i+1))); el.value=v;
  }
  const v=$('instrument').value||cfg.instrument;
  $('instrument').replaceChildren(...Object.entries(CInstrument.instruments).map(([id,spec])=>new Option(t(spec[0]),id)));
  $('instrument').value=Object.hasOwn(CInstrument.instruments,v)?v:'nylon';
}
function renderLanguage(){
  localizedOptions(); updateLevels(); renderTop(); renderStats(); renderDrill(); renderSol(); setSolMessage(solMessage);
  if(ex)renderPiece(piecePos,pieceTotal);
  else { $('title').textContent=t('Ready when you are'); $('meta').textContent=`L${cfg.level} · ${t(E.LEVEL_NAMES[cfg.level-1])} · ${t('{n} exercises',{n:candidates().length})}`; }
  if(!ex)$('audioStatus').textContent=t('Tap New phrase to start (enables sound on iPhone).');
  $('modeAudio').textContent=t(drillMessage);
}
$('uiLanguage').addEventListener('change',()=>CI18n.set($('uiLanguage').value));
document.addEventListener('cons:language',renderLanguage);
localizedOptions(); updateLevels(); applyCfg(); renderLanguage(); renderPad(); renderSlots();
$('dictTab').addEventListener('click',()=>changeModule('dict'));
$('modeTab').addEventListener('click',()=>changeModule('mode'));
$('solTab').addEventListener('click',()=>changeModule('sol'));
$('solStyle').value=solStyle;
$('solStyle').addEventListener('change',()=>{solStyle=$('solStyle').value;save('cons.v46.solStyle',solStyle);renderSol();});
$('solLevel').addEventListener('change',()=>{
  const next=+$('solLevel').value;
  if(!learning.open('sol',next)){$('solLevel').value=solLevel;return;}
  audio.stop();sol=null;solResult=null;solReview=false;solLevel=next;save('cons.v46.solLevel',solLevel);interruptSol();renderLearning();setSolMessage('Tap New phrase first.');
});
$('solNew').addEventListener('click',newSol);
$('solRepeat').addEventListener('click',()=>hearSol(false));
$('solResolve').addEventListener('click',()=>hearSol(true));
$('unlockLevels').addEventListener('click',()=>{
  const response=window.prompt(t('Unlock all levels? Type OK to confirm.'),'');
  if(response===null)return;
  if(!learning.unlock(response)){$('unlockStatus').textContent=t('Not unlocked. Type OK exactly to confirm.');return;}
  $('order').value=cfg.order;updateLevels();
});
$('modeNew').addEventListener('click',newDrill);
$('modeRepeat').addEventListener('click',hearDrill);
$('modeReview').addEventListener('click',()=>{
  const q=reviewPick('mode',true);
  if(q)return reviewMode(q);
  $('modeAudio').textContent=t('No review exercises match the current filters.');
});
$('modeStop').addEventListener('click',()=>{audio.stop();drillTicket++;drillMessage='Stopped';$('modeAudio').textContent=t(drillMessage);});
$('guessMajor').addEventListener('click',()=>guessMode('major'));
$('guessMinor').addEventListener('click',()=>guessMode('minor'));
audio.onSlot = i => document.querySelectorAll('.slot').forEach((s, j) => s.classList.toggle('playing', practiceModule==='dict'&&j === i));
audio.onStatus = s => $(practiceModule==='sol'?'solAudio':practiceModule==='mode'?'modeAudio':'audioStatus').textContent = s;
audio.onEnd = () => {
  if(practiceModule==='sol'){solReady=Boolean(sol)&&solResult===null;renderSol();setSolMessage(solReady?'Choose the scale degree.':'Review the answer or try a new phrase.');return;}
  if(practiceModule==='mode'){drillMessage=drillResult===null?'Listen, then choose Major or Minor.':'Done · ↻ Repeat to hear it again';$('modeAudio').textContent=t(drillMessage);}
  else $('audioStatus').textContent=t('Done · ↻ Repeat to hear it again');
};
$('menuBtn').addEventListener('click', () => openMenu(!document.body.classList.contains('open')));
$('scrim').addEventListener('click', () => openMenu(false));
document.addEventListener('keydown', e => { if (e.key === 'Escape') openMenu(false); });
document.querySelectorAll('.nav-item').forEach(n => n.addEventListener('click', () => go(n.dataset.go, n.dataset.pane)));
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => showPane(b.dataset.pane)));

$('newPhrase').addEventListener('click', newPhrase);
$('repeat').addEventListener('click', () => play(lastMode));
$('pBoth').addEventListener('click', () => play('both'));
$('pMel').addEventListener('click', () => play('melody'));
$('pHar').addEventListener('click', () => play('harmony'));
$('pCad').addEventListener('click', () => play('cadence'));
$('pStop').addEventListener('click', () => { audio.stop(); $('audioStatus').textContent = t('Stopped'); });
$('check').addEventListener('click', check);
$('undo').addEventListener('click', () => { if (!graded) { answer.pop(); renderSlots(); } });
$('clear').addEventListener('click', () => { if (!graded) { answer = []; renderSlots(); } });
$('review').addEventListener('click', () => {
  const q=reviewPick('dict',true);
  if(q)return reviewDict(q);
  const legacyIndex=mistakes.findIndex(x=>matchesDict(x)&&x.id!==ex?.id);
  if (legacyIndex<0) { $('feedback').className = 'fb'; $('feedback').textContent = t('Mistake queue is empty.'); return; }
  const [m] = mistakes.splice(legacyIndex,1); save(K.mistakes, mistakes); renderTop(); setExercise(m); play('both');
});
$('level').addEventListener('change', () => { const next=+$('level').value; if(!learning.open('dict',next)){$('level').value=cfg.level;return;} audio.stop(); cfg.level=next; renderLearning(); save(K.settings,cfg); ex=null; renderPad(); answer = []; renderSlots(); $('repeat').disabled = true; $('title').textContent = t('Ready when you are'); $('badge').textContent = '—'; $('meta').textContent = `L${cfg.level} · ${t(E.LEVEL_NAMES[cfg.level - 1])} · ${t('{n} exercises',{n:candidates().length})}`; });
$('mode').addEventListener('change', () => { cfg.mode = $('mode').value; save(K.settings, cfg); if (!ex) renderPad(); $('meta').textContent = `L${cfg.level} · ${t('{n} exercises match',{n:candidates().length})}`; });
SETTING_IDS.forEach(id => $(id).addEventListener('change', readCfg));
$('resetSeq').addEventListener('click', () => { seq = {}; save(K.seq, seq); $('libStats').textContent += '\n'+t('Order restarted.'); });
$('resetSettings').addEventListener('click', () => { cfg = { ...DEFAULTS }; save(K.settings, cfg); applyCfg(); renderStats(); });
$('resetStats').addEventListener('click', () => { stats = { wins: 0, tries: 0, streak: 0 }; save(K.stats, stats); renderTop(); });
$('build').addEventListener('click', buildPrompt);
['format', 'target', 'aiLevel', 'aiMode'].forEach(id => $(id).addEventListener('change', buildPrompt));
$('copyPrompt').addEventListener('click', () => { if (!$('prompt').value) buildPrompt(); copyText($('prompt').value, $('mergeStatus'));  });
$('merge').addEventListener('click', merge);
$('dedupe').addEventListener('click', () => { const g = { VN: library('VN').filter(x => !x.local), EN: library('EN').filter(x => !x.local) }; let removed = 0;
  for (const l of ['VN', 'EN']) { const before = (local[l] || []).length; local[l] = E.dedupe([...g[l], ...(local[l] || [])]).slice(g[l].length); removed += before - local[l].length; }
  save(K.local, local); renderStats(); $('mergeStatus').textContent = t('Removed {removed} duplicate(s) from local data.',{removed}); });
$('copyLocal').addEventListener('click', () => copyText(JSON.stringify({ add_VN: local.VN || [], add_EN: local.EN || [] }, null, 1), $('mergeStatus')));
$('clearLocal').addEventListener('click', () => { if (!confirm(t('Remove all locally imported exercises on this device?'))) return; local = { VN: [], EN: [] }; save(K.local, local); renderStats(); $('mergeStatus').textContent = t('Local additions cleared. Global repertoire unchanged.'); });
$('meta').textContent = `L${cfg.level} · ${t(E.LEVEL_NAMES[cfg.level - 1])} · ${t('{n} exercises',{n:candidates().length})}`;
go('practice');
})();
