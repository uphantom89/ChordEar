(function(root){
  const instruments = {
    nylon: ['Classical Nylon Guitar','acoustic_guitar_nylon',.9],
    piano: ['Grand Piano','acoustic_grand_piano',1.2],
    bright: ['Piano','bright_acoustic_piano',1.2],
    electric: ['Electric Piano','electric_piano_1',1.1],
    steel: ['Acoustic Guitar','acoustic_guitar_steel',.9]
  };
  const base = 'https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/';
  const tone = 'https://cdnjs.cloudflare.com/ajax/libs/tone/14.8.49/Tone.js';
  const notes = {};
  for(let o=2;o<=6;o++) for(const n of ['C','Eb','Gb','A']) notes[n+o]=n+o+'.mp3';
  const directory = id => base+instruments[id][1]+'-mp3/';
  root.CInstrument = {instruments, notes, directory, tone,
    samples: Object.keys(instruments).flatMap(id=>Object.values(notes).map(n=>directory(id)+n))};
})(globalThis);
