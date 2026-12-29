/* Conservatoire audio: sampled Classical Nylon Guitar / Grand Piano (FluidR3_GM via Tone.Sampler).
 * Melody and accompaniment are scheduled on the same Transport timeline, so they sound together. */
(function () {
'use strict';
const E = window.CEngine;
const {instruments, notes: URLS, directory} = CInstrument;
const tr = (key, args) => CI18n.t(key, args);
class ConservatoireAudio {
  constructor() { this.inst = {}; this.loading = {}; this.generation = 0; this.active = null; this.onSlot = () => {}; this.onStatus = () => {}; this.onEnd = () => {}; }
  ready() { return !!window.Tone; }
  async unlock() {
    if (!window.Tone) throw Error(tr('Audio library not loaded — check connection'));
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}   // iOS 17+: play even with silent switch
    await Tone.start();
  }
  load(name) {
    if (this.inst[name]) return Promise.resolve(this.inst[name]);
    if (this.loading[name]) return this.loading[name];
    this.onStatus(tr('Loading {instrument}…', {instrument:tr(instruments[name][0])}));
    this.loading[name] = new Promise((resolve,reject) => {
      let done = false, sampler;
      const fail = () => {
        if(done) return; done=true; clearTimeout(timer);
        sampler?.dispose(); reject(Error(tr('Samples unavailable. Reconnect or download for offline.')));
      };
      const timer = setTimeout(fail, 25000);
      try {
        sampler = new Tone.Sampler({ urls: URLS, baseUrl: directory(name), release: instruments[name][2],
          onload: () => { if(done) return; done=true; clearTimeout(timer); this.inst[name]=sampler; resolve(sampler); },
          onerror: fail }).toDestination();
      } catch { fail(); }
    }).finally(() => { delete this.loading[name]; });
    return this.loading[name];
  }
  stop() {
    this.generation++;
    if (!window.Tone) return;
    Tone.Transport.stop(); Tone.Transport.cancel(0);
    if (this.active?.releaseAll) this.active.releaseAll();
    this.active = null;
    this.onSlot(-1);
  }
  async play(ex, opts) {
    this.stop(); const generation = this.generation;
    await this.unlock();
    const name = Object.hasOwn(instruments, opts.instrument) ? opts.instrument : 'nylon', ins = await this.load(name);
    if (generation !== this.generation) return;
    this.active = ins;
    const spb = 60 / Math.max(45, Math.min(160, +opts.tempo || 84)), mode = opts.mode || 'both', style = opts.style || 'arp';
    const note = m => Tone.Frequency(m, 'midi').toNote(), T = Tone.Transport, ev = [];
    const at = (t, fn) => ev.push([t, fn]);
    const hit = (m, t, d, v) => at(t, time => ins.triggerAttackRelease(note(m), Math.max(.08, d), time, v));
    const chord = (ch, t, beats) => {
      const { bass, upper } = E.voicing(ch, ex.key, ex.mode), dur = beats * spb, hv = .42;
      if (style === 'block') { hit(bass, t, dur, hv + .08); upper.forEach(m => hit(m, t, dur, hv)); return; }
      if (style === 'strum') {
        for (let b = 0; b < beats - 1e-6; b += 1) {
          const tt = t + b * spb;
          if (b % 2 === 0) hit(bass, tt, spb * 1.8, hv + .1);
          else upper.forEach((m, k) => hit(m, tt + k * .028, spb * 1.4, hv - .05));
        }
        if (beats < 2) upper.forEach((m, k) => hit(m, t + .05 + k * .028, beats * spb, hv - .05));
        return;
      }
      // P-I-M-A arpeggio in eighth notes: p (bass) then i-m-a-m-i over the upper voices
      const seq = [bass, upper[0], upper[1], upper[2] || upper[1], upper[1], upper[0]], step = spb / 2;
      for (let k = 0, tt = 0; tt < beats * spb - 1e-6; k++, tt += step) hit(seq[k % seq.length], t + tt, k % 6 === 0 ? beats * spb - tt : step * 2.2, k % 6 === 0 ? hv + .1 : hv - .06);
    };
    let t = 0;
    if (((mode === 'both' || mode === 'solfege') && opts.cadence !== false) || mode === 'cadence') {
      const c = ex.mode === 'minor' ? ['i', 'iv', 'V', 'i'] : ['I', 'IV', 'V', 'I'];
      c.forEach((ch, k) => { const { bass, upper } = E.voicing(ch, ex.key, ex.mode), d = (k === 3 ? 2 : 1.2) * spb; hit(bass, t, d, .5); upper.forEach((m, j) => hit(m, t + j * .02, d, .42)); t += d; });
      t += spb;
    }
    if (mode !== 'cadence') {
      ex.melody.forEach((bar, i) => {
        const notes = E.normBar(bar), beats = notes.reduce((s, n) => s + n[1], 0), start = t;
        at(start, time => Tone.Draw.schedule(() => { if (generation === this.generation) this.onSlot(i); }, time));
        if (mode !== 'melody' && mode !== 'solfege') chord(ex.chords[i], start, beats);
        if (mode !== 'harmony') { let nt = start; notes.forEach(([m, d]) => { if (m !== null) hit(m, nt, d * spb * .95, .95); nt += d * spb; }); }
        t += beats * spb;
      });
    }
    at(t + .3, time => Tone.Draw.schedule(() => { if (generation === this.generation) { this.onSlot(-1); this.onEnd(); } }, time));
    ev.forEach(([tt, fn]) => T.schedule(fn, tt));
    T.position = 0; T.start('+0.08');
    this.onStatus(tr(mode === 'solfege' ? 'Cadence, then one note' : mode === 'both' ? (opts.cadence === false ? 'Melody + chords' : 'Cadence → melody + chords together') : mode === 'melody' ? 'Melody only' : mode === 'harmony' ? 'Chords only' : 'Cadence'));
  }
}
window.ConservatoireAudio = ConservatoireAudio;
})();
