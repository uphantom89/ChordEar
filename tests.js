// Run: node tests.js   (data + engine checks; no browser needed)
const assert = require('assert'), fs = require('fs'), vm = require('vm'), E = require('./engine.js');
const ctx = { window: {} }; vm.runInNewContext(fs.readFileSync(__dirname + '/repertoire.js', 'utf8'), ctx);
const R = ctx.window.CONSERVATOIRE_REPERTOIRE; let n = 0; const t = (c, m) => { assert(c, m); n++; };
const all = [...R.VN.map(x => ({ ...x, lang: 'VN' })), ...R.EN.map(x => ({ ...x, lang: 'EN' }))];
t(new Set(all.map(x => x.id)).size === all.length, 'duplicate id');
t(new Set(all.map(x => E.normalize(x.title) + (x.excerpt || ''))).size === all.length, 'duplicate title');
t(new Set(all.map(E.signature)).size === all.length, 'duplicate exercise');
t(new Set(all.map(E.melodySignature)).size === all.length, 'duplicate melody even transposed');
for (const x of all) {
  t(E.valid(x), 'invalid ' + x.id);
  t(E.levelOf(x.mode, x.chords) === x.level, 'level mismatch ' + x.id);
  t(x.chords.every(c => E.pool(x.mode, x.level).includes(c)), 'chord outside pool ' + x.id);
  if (x.source === 'song') t(x.title && x.artist && x.excerpt, 'song needs title/artist/excerpt ' + x.id);
}
const levelCounts = {};
for (let L = 1; L <= 8; L++) {
  const lv = all.filter(x => x.level === L); levelCounts['L' + L] = lv.length;
  t(lv.length >= 30, `L${L} has ${lv.length} < 30`);
  for (const lang of ['VN', 'EN']) {
    const g = lv.filter(x => x.lang === lang).sort((a, b) => a.order - b.order);
    t(g.length >= 30, `L${L} ${lang} < 30`);
    g.forEach((x, i) => t(x.order === i + 1, 'order gap'));
    for (let i = 1; i < g.length; i++) t(E.difficulty(g[i]) <= E.difficulty(g[i - 1]), `L${L} ${lang} not hard->easy at ${g[i].id}`);
    t(g[0].difficulty === 5 && g[g.length - 1].difficulty === 1, 'difficulty bands');
  }
}
t(all.filter(x => x.level === 5).every(x => x.mode === 'minor'), 'L5 must be natural minor');
t(E.pool('minor', 2).includes('i') && !E.pool('minor', 2).includes('I'), 'minor pad');
t(JSON.stringify(E.parseImport('```json\n{"add_VN":[]}\n```')) === '{"add_VN":[]}', 'fence parse');
t(E.dedupe([{ id: 'a', title: 'Ánh (live)', artist: 'X', mode: 'major', key: 'C', chords: ['I'], melody: [[60]] }, { id: 'b', title: 'Anh', artist: 'X', mode: 'major', key: 'C', chords: ['I'], melody: [[62]] }]).length === 1, 'dedupe name');
for (let L = 1; L <= 8; L++) for (const m of ['major', 'minor']) if (E.pool(m, L)) { const r = E.randomStudy(L, m, E.rng(L)); t(E.valid(r) && r.chords.every(c => E.pool(r.mode, L).includes(c)), 'random ' + L + m); }
// audio contract: melody + chord of a slot share the same start time
const a = fs.readFileSync(__dirname + '/audio.js', 'utf8');
t(/chord\(ex\.chords\[i\], start, beats\)/.test(a) && /let nt = start;/.test(a), 'melody/chord sync');
t(!/synth"|Soft synth|inspired/i.test(fs.readFileSync(__dirname + '/index.html', 'utf8')), 'only nylon + piano options');
console.log('PASS', n, 'checks ·', all.length, 'exercises ·', JSON.stringify(levelCounts), '· real-melody excerpts:', all.filter(x => x.source === 'song').length);

// Mode drill pairs and shared offline audio catalogue.
globalThis.CEngine = E;
require('./mode-drill.js'); require('./instruments.js');
const modeCases = Array.from({length:CModeDrill.size}, (_,i)=>CModeDrill.phrase(i));
assert.equal(modeCases.length,64);
assert.equal(modeCases.filter(x=>x.mode==='major').length,32);
assert.equal(new Set(modeCases.map(x=>JSON.stringify([x.mode,x.melody]))).size,64);
for (const x of modeCases) {
  assert(x.melody.every(bar=>E.barBeats(bar)===4));
  assert(x.key.endsWith('m')===(x.mode==='minor'));
  assert.equal(x.chords[3],x.mode==='minor'?'i':'I');
}
assert.equal(Object.keys(CInstrument.instruments).length,5);
assert.equal(new Set(CInstrument.samples).size,100);
console.log('PASS 64 mode cases and 100 distinct sample paths');
