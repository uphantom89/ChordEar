/* Conservatoire engine: harmony theory, levels, validation, melody helpers. Shared by app and build tools. */
(function (root) {
'use strict';
const CHORD_WHITELIST = ['I','I6','Imaj7','ii','ii7','iii','III','IV','IV6','V','V6','V7','V/V','bVI','bVII','vi','vi7','i','iv','v','VI','VII'];
const Q = { maj:[0,4,7], min:[0,3,7], dim:[0,3,6], maj7:[0,4,7,11], min7:[0,3,7,10], dom7:[0,4,7,10] };
// [root offset from tonic, quality, inversion]
const MAJOR = { I:[0,'maj',0], I6:[0,'maj',1], Imaj7:[0,'maj7',0], ii:[2,'min',0], ii7:[2,'min7',0], iii:[4,'min',0], III:[4,'maj',0],
  IV:[5,'maj',0], IV6:[5,'maj',1], V:[7,'maj',0], V6:[7,'maj',1], V7:[7,'dom7',0], 'V/V':[2,'maj',0], bVI:[8,'maj',0], bVII:[10,'maj',0],
  vi:[9,'min',0], vi7:[9,'min7',0], i:[0,'min',0], iv:[5,'min',0], v:[7,'min',0], VI:[9,'maj',0], VII:[11,'dim',0] };
const MINOR = Object.assign({}, MAJOR, { i:[0,'min',0], iv:[5,'min',0], v:[7,'min',0], VI:[8,'maj',0], VII:[10,'maj',0], III:[3,'maj',0],
  ii:[2,'dim',0], I:[0,'maj',0], IV:[5,'maj',0] });
const POOLS = {
  major: { 1:['I','V'], 2:['I','IV','V'], 3:['I','IV','V','vi'], 4:['I','ii','iii','IV','V','vi'], 5:null,
    6:['I','I6','ii','iii','IV','IV6','V','V6','vi'], 7:['I','Imaj7','ii','ii7','iii','IV','V','V7','vi','vi7'],
    8:['I','I6','Imaj7','ii','ii7','iii','III','IV','IV6','iv','V','V6','V7','V/V','bVI','bVII','vi','vi7'] },
  minor: { 1:['i','V'], 2:['i','iv','V'], 3:['i','iv','V','VI'], 4:['i','iv','V','VI','VII'], 5:['i','iv','v','VI','VII'],
    6:['i','III','iv','v','V','VI','VII'], 7:['i','III','iv','v','V','V7','VI','VII'], 8:['i','ii','III','iv','IV','v','V','V7','V/V','VI','VII'] }
};
const LEVEL_NAMES = ['I · V','I · IV · V','+ vi','Diatonic major','Natural minor','Inversions','Diatonic 7ths','Borrowed & secondary'];
function pool(mode, level) { return (POOLS[mode] && POOLS[mode][level]) || null; }
function levelOf(mode, chords) {
  for (let l = 1; l <= 8; l++) { const p = pool(mode, l); if (p && chords.every(c => p.includes(c))) return l; }
  return null;
}
const PC = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
function tonicPc(key) { const m = /^([A-G])([#b]?)/.exec(key || 'C'); if (!m) return 0; return (PC[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12) % 12; }
function spec(ch, mode) { return (mode === 'minor' ? MINOR : MAJOR)[ch] || MAJOR.I; }
function chordPcs(ch, key, mode) { const [r, q] = spec(ch, mode), t = tonicPc(key); return Q[q].map(x => (t + r + x) % 12); }
// Guitar-like voicing: bass (with inversion) + close upper voices, all MIDI numbers.
function voicing(ch, key, mode) {
  const [r, q, inv] = spec(ch, mode), ivs = Q[q], t = tonicPc(key);
  const rootPc = (t + r) % 12, bassPc = (rootPc + ivs[inv]) % 12;
  let bass = 40 + ((bassPc - 4 + 12) % 12);            // E2..D#3
  let upper = ivs.map(x => 52 + ((rootPc + x - 4 + 12) % 12)).sort((a, b) => a - b); // E3..D#4 region
  if (upper[0] <= bass) upper = upper.map(n => n + 12);
  return { bass, upper };
}
function scalePcs(key, mode, ch) {
  const t = tonicPc(key), base = mode === 'minor' ? [0,2,3,5,7,8,10] : [0,2,4,5,7,9,11];
  const s = base.slice(); if (mode === 'minor' && ['V','V7','V/V'].includes(ch)) s[6] = 11;
  return s.map(x => (t + x) % 12);
}
// Melody bar = array of numbers (equal quarter notes) or [midi|null, beats] pairs.
function normBar(bar) { return (bar || []).map(n => Array.isArray(n) ? [n[0], Number(n[1])] : [n, 1]); }
function barBeats(bar) { return normBar(bar).reduce((s, n) => s + n[1], 0); }
function valid(x) {
  if (!x || typeof x !== 'object') return false;
  if (typeof x.id !== 'string' || !x.id || typeof x.title !== 'string' || typeof x.artist !== 'string') return false;
  if (!['major','minor'].includes(x.mode) || !/^[A-G][#b]?m?$/.test(x.key || '')) return false;
  if (!Number.isInteger(x.level) || x.level < 1 || x.level > 8) return false;
  if (!Array.isArray(x.chords) || x.chords.length !== 4 || !x.chords.every(c => CHORD_WHITELIST.includes(c))) return false;
  if (!Array.isArray(x.melody) || x.melody.length !== 4) return false;
  return x.melody.every(bar => Array.isArray(bar) && bar.length >= 1 && bar.length <= 16 &&
    bar.every(n => { const [m, d] = Array.isArray(n) ? n : [n, 1]; return (m === null || (Number.isInteger(m) && m >= 36 && m <= 96)) && typeof d === 'number' && d > 0 && d <= 8; }) &&
    barBeats(bar) >= 1 && barBeats(bar) <= 8);
}
function normalize(s) { return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]/gi, '').toLowerCase(); }
function melodySignature(x) {
  const bars = x.melody.map(normBar), first = bars.flat().find(([n]) => n !== null);
  return JSON.stringify(bars.map(bar => bar.map(([n,d]) => [n === null ? null : n - first[0], d])));
}
function signature(x) { return x.mode + '|' + x.key + '|' + x.chords.join(',') + '|' + JSON.stringify(x.melody.map(normBar)); }
function dedupe(items) {
  const ids = new Set(), names = new Set(), sigs = new Set();
  return items.filter(x => { const id = String(x.id).toLowerCase(), nm = normalize(x.title) + '|' + normalize(x.artist) + '|' + (x.excerpt || ''), sg = signature(x);
    if (ids.has(id) || names.has(nm) || sigs.has(sg)) return false; ids.add(id); names.add(nm); sigs.add(sg); return true; });
}
function parseImport(text) { return JSON.parse(String(text).trim().replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '')); }
// Seeded generator for original studies (also used by "Random 4-bar").
function rng(seed) { let s = seed >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
const RHYTHMS = [ [[2,2],[4],[2,1,1]], [[1,1,1,1],[1,1,2],[2,1,1]], [[1.5,.5,1,1],[1,.5,.5,2],[1,1,.5,.5,1]], [[.5,.5,.5,.5,1,1],[.75,.25,1,.5,.5,1],[1,.5,.5,.5,.5,1]] ];
function makeMelody(chords, key, mode, tier, rand) {
  rand = rand || Math.random; tier = Math.max(0, Math.min(3, tier | 0));
  let prev = 60 + tonicPc(key) + (tonicPc(key) < 5 ? 12 : 0);
  return chords.map((ch, bi) => {
    const pattern = RHYTHMS[tier][Math.floor(rand() * RHYTHMS[tier].length)], ct = chordPcs(ch, key, mode), sc = scalePcs(key, mode, ch);
    let beat = 0;
    return pattern.map((d, ni) => {
      const strong = Math.abs(beat - Math.round(beat)) < 1e-9 && (Math.round(beat) % 2 === 0), last = bi === 3 && ni === pattern.length - 1;
      let cands = [];
      for (let m = 60; m <= 81; m++) { const pc = m % 12; if (strong || last ? ct.includes(pc) : (tier >= 2 && rand() < .55 ? sc.includes(pc) : ct.includes(pc))) cands.push(m); }
      if (last && (ch === 'I' || ch === 'i')) cands = cands.filter(m => m % 12 === tonicPc(key));
      cands.sort((a, b) => Math.abs(a - prev) - Math.abs(b - prev));
      let pick = cands[Math.min(cands.length - 1, Math.floor(rand() * Math.min(3, cands.length)))];
      if (pick === prev && cands.length > 1 && rand() < .6) pick = cands[1];
      prev = pick; beat += d;
      return d === 1 ? pick : [pick, d];
    });
  });
}
function difficulty(x) {
  const bars = x.melody.map(normBar), notes = bars.flat().filter(n => n[0] !== null);
  let nct = 0, leaps = 0;
  bars.forEach((bar, i) => { const ct = chordPcs(x.chords[i], x.key, x.mode); bar.forEach(n => { if (n[0] !== null && !ct.includes(n[0] % 12)) nct++; }); });
  for (let i = 1; i < notes.length; i++) leaps += Math.abs(notes[i][0] - notes[i - 1][0]);
  const distinct = new Set(x.chords).size, changes = x.chords.slice(1).filter((c, i) => c !== x.chords[i]).length;
  const tonic = x.mode === 'minor' ? 'i' : 'I', prevPool = pool(x.mode, x.level - 1) || [];
  const fresh = x.chords.filter(c => !prevPool.includes(c)).length;
  const durs = notes.map(n => n[1]), syncop = durs.filter(d => d % 1 !== 0).length;
  return +(distinct * .9 + changes * .5 + (x.chords[0] !== tonic ? .8 : 0) + (x.chords[3] !== tonic ? .5 : 0) + fresh * .35 +
    (nct / Math.max(1, notes.length)) * 3 + (leaps / Math.max(1, notes.length - 1)) * .25 + notes.length * .06 + syncop * .08 + (x.mode === 'minor' ? .3 : 0)).toFixed(3);
}
function randomStudy(level, mode, rand) {
  rand = rand || Math.random; const p = pool(mode, level) || pool('minor', level);
  if (!pool(mode, level)) mode = 'minor';
  const tonic = mode === 'minor' ? 'i' : 'I', prevP = pool(mode, level - 1) || [], fresh = p.filter(c => !prevP.includes(c));
  let chords;
  for (let t = 0; t < 50; t++) {
    chords = [tonic, p[Math.floor(rand() * p.length)], p[Math.floor(rand() * p.length)], rand() < .6 ? tonic : p[Math.floor(rand() * p.length)]];
    if (level === 1 || !fresh.length || chords.some(c => fresh.includes(c))) break;
  }
  const keys = mode === 'minor' ? ['Am','Em','Dm','Bm','Gm'] : ['C','G','D','F','A'], key = keys[Math.floor(rand() * keys.length)];
  return { id: 'RND-' + Date.now(), title: 'Random four-bar study', artist: 'Conservatoire', source: 'original', era: '20s', lang: 'EN', mode, level, key, chords, melody: makeMelody(chords, key, mode, 1 + Math.floor(rand() * 2), rand) };
}
const api = { CHORD_WHITELIST, POOLS, LEVEL_NAMES, pool, levelOf, tonicPc, chordPcs, voicing, scalePcs, normBar, barBeats, valid, normalize, signature, melodySignature, dedupe, parseImport, rng, makeMelody, difficulty, randomStudy };
if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.CEngine = api;
})(typeof window !== 'undefined' ? window : globalThis);
