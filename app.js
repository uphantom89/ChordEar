(() => {
'use strict';
const E = window.CEngine, $ = id => document.getElementById(id);
const GLOBAL = window.CONSERVATOIRE_REPERTOIRE || { version: 4, VN: [], EN: [] };
const K = { settings: 'cons.v4.settings', local: 'cons.v4.local', stats: 'cons.v4.stats', mistakes: 'cons.v4.mistakes', seq: 'cons.v4.seq' };
const DEFAULTS = { lang: 'BOTH', era: 'ALL', source: 'songs', kind: 'ALL', instrument: 'nylon', style: 'arp', tempo: 84, autoReview: 'on', order: 'hard', level: 1, mode: 'ALL' };
const load = (k, f) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch { return f; } };
const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
let cfg = { ...DEFAULTS, ...load(K.settings, {}) };
let local = load(K.local, { VN: [], EN: [] });
let stats = load(K.stats, { wins: 0, tries: 0, streak: 0 });
let mistakes = load(K.mistakes, []);
let seq = load(K.seq, {});
let ex = null, answer = [], graded = false, lastMode = 'both';
const audio = new ConservatoireAudio();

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
  const direction = cfg.order === 'easy' ? 1 : -1;
  return list.sort((a,b) => direction * (a.score - b.score) || a.id.localeCompare(b.id));
}
const seqKey = () => ['v4.2', cfg.lang, cfg.level, cfg.mode, cfg.era, cfg.kind, cfg.order].join('|');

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
    b.setAttribute('aria-label', `Bar ${i + 1}: ${answer[i] || 'empty'}`);
    b.addEventListener('click', () => { if (graded) return; answer = answer.slice(0, i); renderSlots(); });
    return b;
  }));
}
function renderTop() {
  $('score').textContent = `${stats.wins}/${stats.tries} · streak ${stats.streak}`;
  $('mq').textContent = mistakes.length;
}
function renderPiece(pos, total) {
  if (!ex) return;
  $('title').textContent = ex.title; $('title').title = ex.title;
  const badge = $('badge'); badge.textContent = ex.source === 'song' ? 'Real melody' : ex.id.startsWith('RND') ? 'Random' : 'Original';
  badge.className = 'badge' + (ex.source === 'song' ? ' song' : '');
  const dots = ex.difficulty ? ' · ' + '●'.repeat(ex.difficulty) + '○'.repeat(5 - ex.difficulty) : '';
  const who = ex.source === 'song' ? `${ex.artist}${ex.excerpt ? ' (' + ex.excerpt + ')' : ''} · ` : '';
  $('meta').textContent = `${who}L${ex.level} · ${ex.mode.toUpperCase()} · ${ex.key}${pos ? ` · #${pos}/${total}` : ''}${dots}`;
  $('meta').title = $('meta').textContent;
}
function renderStats() {
  const c = l => (GLOBAL[l] || []).length, lc = l => (local[l] || []).length;
  const per = []; for (let L = 1; L <= 8; L++) per.push(`L${L}:${['VN', 'EN'].reduce((s, l) => s + library(l).filter(x => x.level === L).length, 0)}`);
  $('libStats').textContent = `Global ${c('VN')} VN + ${c('EN')} EN · Local ${lc('VN')} VN + ${lc('EN')} EN\n` + per.join('  ');
  $('libStats').style.whiteSpace = 'pre-line';
}

/* ---------- practice flow ---------- */
function setExercise(item, pos, total) {
  audio.stop(); ex = JSON.parse(JSON.stringify(item)); answer = []; graded = false; lastMode = 'both';
  $('feedback').textContent = ''; $('feedback').className = 'fb'; $('repeat').disabled = false;
  renderPiece(pos, total); renderPad(); renderSlots();
}
function newPhrase() {
  if (cfg.source === 'random') {
    const mode = cfg.mode !== 'ALL' ? cfg.mode : (!E.pool('major', cfg.level) ? 'minor' : Math.random() < .5 ? 'minor' : 'major');
    setExercise(E.randomStudy(cfg.level, mode)); return play('both');
  }
  const list = candidates();
  if (!list.length) { $('audioStatus').textContent = 'No exercise matches these filters (e.g. L5 is minor-only). Change Mode/Decade.'; return; }
  const k = seqKey(), i = (seq[k] || 0) % list.length;
  seq[k] = i + 1; save(K.seq, seq);
  setExercise(list[i], i + 1, list.length); play('both');
}
async function play(mode) {
  if (!ex) { $('audioStatus').textContent = 'Tap New phrase first.'; return; }
  if (mode !== 'cadence') lastMode = mode;
  try { await audio.play(ex, { mode, tempo: cfg.tempo, style: cfg.style, instrument: cfg.instrument }); }
  catch (e) { $('audioStatus').textContent = 'Audio error: ' + e.message; }
}
function check() {
  if (!ex) return;
  if (answer.length !== 4) { $('feedback').className = 'fb'; $('feedback').textContent = 'Fill all 4 bars first.'; return; }
  if (graded) return;
  graded = true; stats.tries++;
  const res = answer.map((c, i) => c === ex.chords[i]), ok = res.every(Boolean);
  if (ok) { stats.wins++; stats.streak++; mistakes = mistakes.filter(m => m.id !== ex.id); $('feedback').className = 'fb good'; $('feedback').textContent = 'Correct — well heard!'; }
  else { stats.streak = 0; $('feedback').className = 'fb bad'; $('feedback').textContent = 'Answer: ' + ex.chords.join(' – ');
    if (cfg.autoReview === 'on' && !mistakes.some(m => m.id === ex.id)) mistakes.push(ex); mistakes = mistakes.slice(-50); }
  save(K.stats, stats); save(K.mistakes, mistakes); renderTop(); renderSlots(res);
}

/* ---------- navigation ---------- */
function openMenu(open) {
  $('app').parentElement.classList.toggle('open', open); document.body.classList.toggle('open', open);
  $('menuBtn').setAttribute('aria-expanded', open); $('drawer').setAttribute('aria-hidden', !open);
  if (open) $('drawer').querySelector('.nav-item').focus();
}
function go(view, pane) {
  $('practice').classList.toggle('hidden', view !== 'practice'); $('configure').classList.toggle('hidden', view !== 'configure');
  if (pane) showPane(pane);
  const cur = view === 'practice' ? 'practice' : (pane || 'settings');
  document.querySelectorAll('.nav-item').forEach(n => n.setAttribute('aria-current', String((n.dataset.go === 'practice' ? 'practice' : n.dataset.pane) === cur)));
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
function applyCfg() { SETTING_IDS.forEach(id => $(id).value = cfg[id]); $('level').value = cfg.level; $('mode').value = cfg.mode; }
function readCfg() {
  SETTING_IDS.forEach(id => cfg[id] = $(id).value);
  cfg.tempo = Math.max(45, Math.min(160, parseInt(cfg.tempo, 10) || DEFAULTS.tempo)); $('tempo').value = cfg.tempo;
  save(K.settings, cfg); renderStats();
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
async function copyText(s, msgEl) { try { await navigator.clipboard.writeText(s); msgEl.textContent = 'Copied ✓'; } catch { msgEl.textContent = 'Clipboard blocked — select the text and copy manually.'; } }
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
    st.textContent = `Added ${added} · skipped ${skipped} duplicate(s)${invalid.length ? ` · invalid: ${invalid.slice(0, 8).join(', ')}` : ''}. Saved on this device only.`;
  } catch (e) { st.textContent = 'Import error: ' + e.message; }
}

/* ---------- init ---------- */
for (let L = 1; L <= 8; L++) { $('level').add(new Option(`L${L} · ${E.LEVEL_NAMES[L - 1]}`, L)); $('aiLevel').add(new Option(`L${L} · ${E.LEVEL_NAMES[L - 1]}`, L)); }
applyCfg(); renderTop(); renderPad(); renderSlots();
audio.onSlot = i => document.querySelectorAll('.slot').forEach((s, j) => s.classList.toggle('playing', j === i));
audio.onStatus = s => $('audioStatus').textContent = s;
audio.onEnd = () => $('audioStatus').textContent = 'Done · ↻ Repeat to hear it again';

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
$('pStop').addEventListener('click', () => { audio.stop(); $('audioStatus').textContent = 'Stopped'; });
$('check').addEventListener('click', check);
$('undo').addEventListener('click', () => { if (!graded) { answer.pop(); renderSlots(); } });
$('clear').addEventListener('click', () => { if (!graded) { answer = []; renderSlots(); } });
$('review').addEventListener('click', () => {
  if (!mistakes.length) { $('feedback').className = 'fb'; $('feedback').textContent = 'Mistake queue is empty.'; return; }
  const m = mistakes.shift(); save(K.mistakes, mistakes); renderTop(); setExercise(m); play('both');
});
$('level').addEventListener('change', () => { cfg.level = +$('level').value; save(K.settings, cfg); ex = null; renderPad(); answer = []; renderSlots(); $('repeat').disabled = true; $('title').textContent = 'Ready when you are'; $('badge').textContent = '—'; $('meta').textContent = `L${cfg.level} · ${E.LEVEL_NAMES[cfg.level - 1]} · ${candidates().length} exercises`; });
$('mode').addEventListener('change', () => { cfg.mode = $('mode').value; save(K.settings, cfg); if (!ex) renderPad(); $('meta').textContent = `L${cfg.level} · ${candidates().length} exercises match`; });
SETTING_IDS.forEach(id => $(id).addEventListener('change', readCfg));
$('resetSeq').addEventListener('click', () => { seq = {}; save(K.seq, seq); $('libStats').textContent += '\nOrder restarted from the easiest exercise.'; });
$('resetSettings').addEventListener('click', () => { cfg = { ...DEFAULTS }; save(K.settings, cfg); applyCfg(); renderStats(); });
$('resetStats').addEventListener('click', () => { stats = { wins: 0, tries: 0, streak: 0 }; save(K.stats, stats); renderTop(); });
$('build').addEventListener('click', buildPrompt);
['format', 'target', 'aiLevel', 'aiMode'].forEach(id => $(id).addEventListener('change', buildPrompt));
$('copyPrompt').addEventListener('click', () => { if (!$('prompt').value) buildPrompt(); copyText($('prompt').value, $('mergeStatus')); $('copyPrompt').textContent = 'Copied ✓'; setTimeout(() => $('copyPrompt').textContent = 'Copy prompt', 1500); });
$('merge').addEventListener('click', merge);
$('dedupe').addEventListener('click', () => { const g = { VN: library('VN').filter(x => !x.local), EN: library('EN').filter(x => !x.local) }; let removed = 0;
  for (const l of ['VN', 'EN']) { const before = (local[l] || []).length; local[l] = E.dedupe([...g[l], ...(local[l] || [])]).slice(g[l].length); removed += before - local[l].length; }
  save(K.local, local); renderStats(); $('mergeStatus').textContent = `Removed ${removed} duplicate(s) from local data.`; });
$('copyLocal').addEventListener('click', () => copyText(JSON.stringify({ add_VN: local.VN || [], add_EN: local.EN || [] }, null, 1), $('mergeStatus')));
$('clearLocal').addEventListener('click', () => { if (!confirm('Remove all locally imported exercises on this device?')) return; local = { VN: [], EN: [] }; save(K.local, local); renderStats(); $('mergeStatus').textContent = 'Local additions cleared. Global repertoire unchanged.'; });
$('meta').textContent = `L${cfg.level} · ${E.LEVEL_NAMES[cfg.level - 1]} · ${candidates().length} exercises`;
go('practice');
if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('./sw.js').catch(() => {});
})();
