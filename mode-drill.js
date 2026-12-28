(function(root){
  const patterns = [
    [[0,4,7,4],[5,9,12,9],[7,11,14,11],[12,7,4,0]],
    [[7,4,2,0],[5,7,9,12],[11,14,12,11],[12,7,4,0]],
    [[0,2,4,7],[9,12,9,5],[7,9,11,14],[12,11,7,4]],
    [[4,7,4,0],[5,9,7,5],[7,14,11,7],[4,2,0,0]]
  ];
  const keys=['C','D','Eb','E','F','G','A','Bb'];
  function phrase(index){
    const mode=index%2?'minor':'major', minor=mode==='minor', key=keys[Math.floor(index/2)%keys.length];
    const base=60+root.CEngine.tonicPc(key);
    const melody=patterns[Math.floor(index/(2*keys.length))].map((bar,i)=>bar.map(n=>base+n-(minor&&(n%12===4||n%12===9)?1:0))).map((bar,i)=>i===3?[bar[0],bar[1],[bar[3],2]]:bar);
    return {index, mode,key:key+(minor?'m':''),chords:minor?['i','iv','V','i']:['I','IV','V','I'],melody};
  }
  const size=keys.length*patterns.length*2;
  root.CModeDrill={phrase,size};
})(globalThis);
