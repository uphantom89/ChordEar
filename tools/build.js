const E = require('../engine.js'), fs = require('fs');
const songs = require('./songs.js'), seed = JSON.parse(fs.readFileSync(__dirname + '/user_seed.json', 'utf8'));
const NOTE = { C:0, D:2, E:4, F:5, G:7, A:9, B:11 };
function midi(tok) { const m = /^([A-G])(#|b)?(\d)$/.exec(tok); if (!m) throw Error('bad note ' + tok); return 12 * (+m[3] + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0); }
function parseMel(s) {
  if (s.startsWith('@')) return s.slice(1).split('|').map(b => { const n = b.trim().split(/\s+/).map(midi), f = [n[0], n[1], n[2], n[3], n[4], n[2], n[3], n[4]]; return [...f, ...f].map(x => [x, .25]); });
  return s.split('|').map(b => b.trim().split(/\s+/).map(t => { const [p, d] = t.split(':'), dur = d ? +d : 1, m = p === 'R' ? null : midi(p); return dur === 1 && m !== null ? m : [m, dur]; }));
}
const all = [];
songs.forEach(([title, artist, excerpt, mode, key, chords, mel], i) => {
  const ch = chords.split(' '), lvl = E.levelOf(mode, ch);
  if (!lvl) throw Error('No level for ' + title);
  all.push({ id: 'PD' + String(i + 1).padStart(3, '0'), title, artist, excerpt, source: 'song', lang: 'EN', era: 'Classic', mode, level: lvl, key, chords: ch, melody: parseMel(mel) });
});
const melodies = new Set(all.map(E.melodySignature));
for (const lang of ['VN', 'EN']) for (const x of seed[lang]) {
  const lvl = E.levelOf(x.mode, x.chords); if (!lvl) throw Error('No level for ' + x.id);
  const item = { ...x, artist: 'Conservatoire Study', source: 'original', lang, level: lvl };
  // Preserve metadata and harmony; replace only original melodies duplicated in another key.
  const variant = E.rng(Number(x.id.slice(2)) + (lang === 'VN' ? 401 : 701));
  while (melodies.has(E.melodySignature(item))) item.melody = E.makeMelody(item.chords, item.key, item.mode, 2, variant);
  melodies.add(E.melodySignature(item)); all.push(item);
}
const VN_A = ['Dạ khúc','Tình khúc','Khúc hát','Giai điệu','Bài ca','Khúc ru','Điệu valse','Khúc dạo','Tình ca','Khúc nhạc','Ca dao mới','Bản nhạc'];
const VN_B = ['sông Hương','phố cổ','mùa thu','biển xanh','đồng lúa','trăng rằm','Hồ Gươm','Sài Gòn mưa','cao nguyên','hoa phượng','bến cảng','gió heo may','mái trường','Đà Lạt sương','tàu đêm','chiều tím','ngõ nhỏ','hoàng hôn','dòng Mê Kông','mùa xuân','sân ga','hàng me','đêm Hà Nội','phố Hội','đèn lồng','cánh diều'];
const EN_A = ['Study','Sketch','Etude','Serenade','Ballad','Nocturne','Waltz','Air','Song','Prelude','Romance','Reverie'];
const EN_B = ['Harbor Lights','Autumn Road','Silver Rain','Morning Window','Paper Boats','Northern Train','Quiet Avenue','City Rooftop','Golden Hour','Winter Letter','Open Highway','Ocean Glass','Lantern Street','Late Bus','Cinema Night','Coastal Wind','Blue Porch','Velvet Sky','Small Café','River Bend','Neon Rain','Old Piano','Summer Static','Starlit Field','Far Station','Kite Hill'];
const titles = { VN: VN_B.flatMap(b => VN_A.map(a => `${a} ${b}`)), EN: EN_B.flatMap(b => EN_A.map(a => `${b} ${a}`)) };
const used = new Set(all.map(x => E.normalize(x.title)));
const KEYS = { major: ['C','G','D','F','A','Bb','E','Eb'], minor: ['Am','Em','Dm','Bm','Gm','Cm','F#m','C#m'] }, ERAS = ['80s','90s','00s','10s','20s'];
const rand = E.rng(20261228), sigs = new Set(all.map(E.signature));
const nextId = { VN: 26, EN: 26 }, titleIdx = { VN: 0, EN: 0 };
function prevPool(mode, L) { for (let l = L - 1; l >= 1; l--) { const p = E.pool(mode, l); if (p) return p; } return []; }
function progressions(mode, L) {
  const p = E.pool(mode, L), fresh = p.filter(c => !prevPool(mode, L).includes(c)), out = [], seen = new Set(), tonic = mode === 'minor' ? 'i' : 'I';
  for (let t = 0; t < 20000 && out.length < 400; t++) {
    const c = [rand() < .85 ? tonic : p[Math.floor(rand() * p.length)], ...[0, 1, 2].map(() => p[Math.floor(rand() * p.length)])];
    if (rand() < .5) c[3] = rand() < .6 ? tonic : (p.includes('V') ? 'V' : p[0]);
    const k = c.join(' ');
    if (seen.has(k) || E.levelOf(mode, c) !== L || new Set(c).size < 2) continue;
    if (L > 1 && !c.some(x => fresh.includes(x))) continue;
    seen.add(k); out.push(c);
  }
  return out;
}
const TARGET = 32;
for (let L = 1; L <= 8; L++) for (const lang of ['VN', 'EN']) {
  const modes = E.pool('major', L) ? (E.pool('minor', L) ? ['major', 'major', 'minor'] : ['major']) : ['minor'];
  const progs = Object.fromEntries(['major', 'minor'].filter(m => E.pool(m, L)).map(m => [m, progressions(m, L)]));
  const usedProg = new Set(all.filter(x => x.level === L && x.lang === lang).map(x => x.mode + x.chords.join(' ')));
  let i = 0;
  while (all.filter(x => x.level === L && x.lang === lang).length < TARGET) {
    let mode = modes[i % modes.length];
    const fresh = m => progs[m] && progs[m].find(c => !usedProg.has(m + c.join(' ')));
    if (!fresh(mode)) mode = Object.keys(progs).find(m => fresh(m)) || mode;   // prefer an unused progression
    const list = progs[mode];
    let ch = fresh(mode) || list[Math.floor(rand() * list.length)];
    usedProg.add(mode + ch.join(' '));
    const key = KEYS[mode][Math.floor(rand() * KEYS[mode].length)], tier = i % 4;
    const melody = E.makeMelody(ch, key, mode, tier, rand);
    let title; do { title = titles[lang][titleIdx[lang]++]; } while (used.has(E.normalize(title)));
    const x = { id: lang + String(nextId[lang]).padStart(3, '0'), title, artist: 'Conservatoire Study', source: 'original', lang, era: ERAS[i % 5], mode, level: L, key, chords: ch, melody };
    i++;
    if (sigs.has(E.signature(x)) || melodies.has(E.melodySignature(x))) { titleIdx[lang]--; continue; }
    sigs.add(E.signature(x)); melodies.add(E.melodySignature(x)); used.add(E.normalize(title)); nextId[lang]++; all.push(x);
  }
}
// grade difficulty within each level+language: HARD -> EASY (order 1 = hardest)
const out = { VN: [], EN: [] };
for (let L = 1; L <= 8; L++) for (const lang of ['VN', 'EN']) {
  const g = all.filter(x => x.level === L && x.lang === lang).map(x => ({ x, s: E.difficulty(x) })).sort((a, b) => b.s - a.s);
  g.forEach(({ x }, i) => { x.score = E.difficulty(x); x.order = i + 1; x.difficulty = 5 - Math.floor(i * 5 / g.length); out[lang].push(x); });
}
const fields = ['id','title','artist','excerpt','source','era','mode','level','order','score','difficulty','key','chords','melody'];
const line = x => '  ' + JSON.stringify(Object.fromEntries(fields.filter(f => x[f] !== undefined).map(f => [f, x[f]])));
const js = `/* Conservatoire global repertoire (v4) — shipped to every user.\n * source:"song" = excerpt of a real public-domain melody (title shown in app); source:"original" = Conservatoire study.\n * Ordered by level, then HARD -> EASY (order 1 = hardest; difficulty 5..1). Generated ${new Date().toISOString().slice(0,10)}. */\nwindow.CONSERVATOIRE_REPERTOIRE = {\n version: 4,\n VN: [\n${out.VN.map(line).join(',\n')}\n ],\n EN: [\n${out.EN.map(line).join(',\n')}\n ]\n};\n`;
fs.writeFileSync(__dirname + '/../repertoire.js', js);
const stat = {}; for (const lang of ['VN','EN']) for (const x of out[lang]) { const k = 'L' + x.level; stat[k] = stat[k] || { VN: 0, EN: 0, song: 0 }; stat[k][lang]++; if (x.source === 'song') stat[k].song++; }
console.table(stat); console.log('total', out.VN.length + out.EN.length, 'bytes', js.length);
