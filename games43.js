// pictures for the games row on the map: the three games at sea (round 43)
const Games43 = (() => {
  const { grid } = Make;
  const L = {
    'm-dolphin': grid(['.........nn.......', '........nnb.......', '....bbbbbbbbb.....', '..bbbbbbbbbbbbb...', '.bbbkbbbbbbbbbbb..', 'bbbbbbbbbbbbbbbbb.', 'wwwwwwwbbbbbbbbbb.', '..wwwwwwwwbb.bbbb.', '....nnwwwww...bbbn', '....nn..ww....bbnn', '.....n.......nnnn.', '............nnn...', '..s....s....s.....', '.sSs..sSs..sSs.ss.', 'SSSSSSSSSSSSSSSSSS'], { b: '#6aa7d8', n: '#3f78ad', w: '#e6f3fb', k: '#1b2a3c', s: '#ffffff', S: '#58c1dd' }),
    'm-pirate': grid(['........k.........', '........krrr......', '........krr.......', '....wwwwkwwww.....', '....wwwwkwwwww....', '...wwwkwkwkwww....', '...wwwwwkwwwww....', '...WWWwkkkwWWW....', '....WWWWkWWWW.....', '........k.........', 'oo......k......oo.', 'oooooooooooooooo..', '.obbybbbybbbybo...', '..obbbbbbbbbbo....', '.s.oooooooooo.s...', 'sSssSsSSsSsSSsSss.', 'SSSSSSSSSSSSSSSSSS'], { k: '#3a2a22', r: '#d8433c', w: '#fff6df', W: '#e0d0a8', o: '#7a4a2a', b: '#a9683a', y: '#ffd24a', s: '#ffffff', S: '#58c1dd' }),
    'm-dive': grid(['..............oo..', '..............oo..', '.kkkkkkkkkkk..yy..', 'kkaaaaakaaaakk.yy.'.slice(0, 18), 'kaawwaaaawwaak.yy.', 'kaawaaaaawaaak.yy.', 'kaaaaaaaaaaaakkyy.', 'kaaaaaakaaaaak.yy.', '.kaaaakkkaaaak.yy.', '..kkkkk.kkkkk..yy.', '..............yyy.', '......yyyyyyyyyy..', '.......yyyyyyyy...', '...o..............', '.o....o...........', '...o..............'], { k: '#2d5fa8', a: '#8fdcf0', w: '#ffffff', y: '#ffb02e', o: '#e0632a' }),
  };
  return { L };
})();
