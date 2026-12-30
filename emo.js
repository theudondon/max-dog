// Round 33. How the animals talk: no words, only small pictures over the head, in the same squares as the hearts. One pops up after the other, they stay a moment, then they float up and are gone.
// Emo.say(who, ['duckling', 'ask']). who: anything with x and z (Max is K.d). high: how high his head is. A new sentence takes the place of the old one.
const Emo = window.Emo = (() => {
  const K = Home.kit, { X, c } = K;
  const C = { r: '#ef5a63', p: '#ff9aa2', R: '#c23a48', y: '#ffd35a', u: '#fff3c9', o: '#f08a3c', O: '#c9642a', k: '#26313a', w: '#ffffff', s: '#cfe3ee', b: '#5ba5ca', B: '#3b7da6', c: '#a9d8ee', n: '#8d5a34', N: '#6a4024', t: '#e2b57c', g: '#6fae3c', G: '#3f7a30', v: '#9a7be0', V: '#7657c0', e: '#8a939b' };
  const P = {
    heart: ['.rr.rr.', 'rprrrrr', 'rprrrrr', 'rrrrrrR', '.rrrrR.', '..rrR..', '...R...'],
    happy: ['..yyyyy..', '.yuuyyyy.', 'yuyyyyyyy', 'yykyyykyy', 'yykyyykyo', 'yyyyyyyyo', 'yykyyykyo', '.yykkkyo.', '..yyooo..'],
    laugh: ['..yyyyy..', '.yuuyyyy.', 'yykyyykyy', 'ykykykyky', 'yyyyyyyyo', 'yykkkkkyo', 'yyrrrrryo', '.yyrrryo.', '..yyooo..'],
    sad: ['..yyyyy..', '.yuuyyyy.', 'yuyyyyyyy', 'yykyyykyy', 'yykyyykyo', 'ybyyyyyyo', 'ybykkkyyo', '.ykyyyko.', '..yyooo..'],
    scared: ['..ccccc..', '.cwwcccc.', 'cwwwcwwwc', 'cwkwcwkwc', 'cwwwcwwwb', 'cccccccbb', 'ccckkkccb', '.cckkkcb.', '..ccbbb..'],
    shh: ['..yyyyy..', '.yuuyyyy.', 'yuyyyyyyy', 'yykyyykyy', 'yykytykyo', 'yyyytyyyo', 'yykktkkyo', '.yyttnyo.', '..yttno..'],
    ask: ['.vvv.', 'vVVvv', '...vv', '..vvV', '..vV.', '.....', '..vv.', '..vV.'], bang: ['rrr', 'rrR', 'rrR', 'rrR', '.R.', '...', 'rrR', 'rRR'],
    duckling: ['...yyy...', '..yyyyy..', 'oooykyy..', '.ooyyyy.y', '..yyyyyyy', '..yyuuyyy', '..yyyyyyo', '...yyyoo.', '....o.o..'],
    fox: ['oo.....oo', 'oNo...oNo', 'ooooooooo', 'ooooooooo', 'okoooooko', 'wwoooooww', '.wwwoww..', '..wwkww..', '...www...'],
    ball: ['..rrrr..', '.rpprrr.', 'rprrrrrr', 'wwwwwwws', 'wwwwwwws', 'rrrrrrRR', '.rrrrRR.', '..RRRR..'],
    drop: ['...b...', '..bbb..', '..bbb..', '.bcbbb.', '.bcbbB.', '.bbbBB.', '..BBB..'],
    letter: ['wwwwwwwwww', 'wswwwwwwsw', 'wwswwwwsww', 'wwwrrwrrww', 'wwwrrrrrww', 'wwwwrrrwww', 'wwwwwrwwws', 'ssssssssss'],
    house: ['....r....', '...rrr...', '..rrrrr..', '.rrrrrrR.', 'rrrrrrRRR', '.uuuuuut.', '.ubunnut.', '.ubunnut.', '.uuunnut.'],
    paw: ['..n...n..', '.nnn.nnn.', '.nnn.nnn.', 'n.......n', 'nn.nnn.nn', '..nnnnn..', '.nnnnnnn.', '.nnnnnnn.', '..nn.nn..'].map(q => q.replace(/n/g, 't')),
    nose: ['..kkkkk..', '.kwwkkkk.', 'kkkkkkkkk', 'keekkkeek', '.kkkkkkk.', '...kkk...', '....k....', '.kkk.kkk.'],
    shroom: ['..rrrr..', '.rwrrrr.', 'rrrrrwrr', 'rwrrrrrR', 'RRuuuuRR', '..uuut..', '..uuut..', '..uuut..'],
    cone: ['..nn...', '.ntnn..', 'nnntnn.', 'ntnnntn', 'nnntnnN', '.ntnnN.', '..nNN..', '...N...'],
    flake: ['...c...', '.w.c.w.', '..wcw..', 'cccwccc', '..wcw..', '.w.c.w.', '...c...'],
    sun: ['....y....', '.y.....y.', '...yyy...', '..yuyyy..', 'y.yyyyy.y', '..yyyyo..', '...yoo...', '.y.....y.', '....y....'],
    star: ['...y...', '...y...', 'yyyuyyy', '.yyuyy.', '..yyy..', '.yyoyy.', '.y...y.'],
    bone: ['ww.....ww', 'wwwwwwwww', '.wwwwwww.', 'wwwwwwwss', 'ws.....ss'], zz: ['vvvv....', '..vv....', '.vv..vvv', 'vvvv..v.', '.....v..', '.....vvv'],
    // round 37: snacks, and a hat for the lake monster
    hay: ['.y.y..y.y.', 'yyuyyuyyuy', '.yuyyuyyy.', '..yyuyyy..', '..RrrrrR..', '..yuyyuy..', '.yyuyyuyy.', 'yuyyuyyuyy', 'y.yy.yy.y.'],
    oats: ['...uu...', '..uttu..', '.nnnnnn.', 'nttutttn', 'ntuttutn', 'nttttttN', 'ntuttutN', '.nttttN.', '..NNNN..'],
    carrot: ['.......g.g', '......ggg.', '.....ooggg', '....oooog.', '...ooOoo..', '..ooooo...', '.oOooo....', '.oooO.....', 'ooO.......', 'O.........'],
    apple: ['....n.gg', '....ngg.', '.rrrnrr.', 'rprrrrrR', 'rprrrrrR', 'rrrrrrrR', 'rrrrrrRR', '.rrrrRR.', '..rR.R..'],
    berries: ['....gG...', '..g.g..G.', '...ggG...', '.vv..rrr.', 'vwvVrwrrR', 'vvvVrrrrR', '.VV.vvRR.', '...vwvV..', '...vvvV..', '....VV...'],
    weed: ['..g....g.', '.gg...gg.', '.g..g..g.', '.gg.gg.gg', '..g..g.g.', '.gg.gg.gG', '.gG.gG.G.', '..gG.gGG.', '...GGG...'],
    fish: ['....bbbb....', 'b..bbbbbbb..', 'bbbcbbbbkbb.', '.bbccccbbbbb', 'bbbcccccccc.', 'b..BcccccB..', '....BBBB....'],
    shrimp: ['..p.....p.', '...p...p..', '..rrrrr...', '.rprrkrr..', 'rrpr..rrr.', 'rprr......', 'rrpr.p.p..', '.rrprrrr..', '..rrRrr...', '...R.R....'],
    tam: ['.....r.....', '..RrrRrrR..', '.rGrrGrrGr.', 'RrRrrRrrRrR', '.kkkkkkkkk.'],
    // round 42: things in the house
    tv: ['..k...k..', '...k.k...', 'nnnnnnnnn', 'nccccccen', 'ncwccccen', 'nccccccyn', 'nggggggen', 'nnnnnnnnn', '.N.....N.'], couch: ['..BBBBBBB..', '.BbbbbbbbB.', '.BbbbbbbbB.', 'bbBbbbbbBbb', 'bbbyybbbbbb', 'bbbyybbbbbb', 'BBBBBBBBBBB', '.N.......N.'], bed: ['n.........', 'n.........', 'nwwbbbbbb.', 'nwwbcbbcbn', 'nbbbbbbbbn', 'nnnnnnnnnn', 'N........N'],
    cup: ['..s...s..', '...s.s...', '.........', 'wwwwwww..', 'wrwrwrwww', 'wwwwwww.w', 'wwwwwwwww', '.wwwwws..', '..sssss..'], brush: ['.......nn', '......nn.', '.....nn..', '....ss...', '...ss....', '.vpp.....', 'vvp......', 'vv.......', 'v........'], book: ['bbbb.bbbb', 'bwwwbwwwb', 'bwkwbwkwb', 'bwwwbwwwb', 'bwkwbwkwb', 'bwwwbwwwb', 'bbbbbbbbb', '....B....'], hat: ['..vvvvv..', '..vvvvv..', '..vVVVv..', '..yyyyy..', '..vvvvv..', 'vvvvvvvvv', '.VVVVVVV.'],
    // round 41: the presents the animals bring (mates.js, GIFTS)
    'g-leaf': ['.......gg.', '.....ggGgg', '...ggGgggg', '..gGgggGg.', '.ggGgGggg.', '.gGgGgggg.', 'ggGGggGg..', 'gGGgGggg..', 'gGggggg...', '.Ggg......', 'nG........', 'n.........'],
    'g-glass': ['...cccc..', '..cwwccc.', '.cwwccccb', 'ccwcccccb', 'ccccccbbb', '.cccbbbb.', '..bbbbB..'],
    'g-pearl': ['..p.p.p.p..', '.pppppppppp', 'pprpprpprpp', 'prpprpprppr', '.rrrwwwrrr.', '..swwwwws..', '.pswwwwwsp.', 'ppswwwwssrp', 'prppssssppr', '.rrpppppRr.', '...rrrrr...'],
    'g-shell': ['....uu.....', '...uttu....', '..uttntu...', '.uttuuntu..', '.utunntntu.', '.utunuttntu', '.uttnnttntu', '..uttttttnu', '...uuttttnu', '.....uuttn.', '.......un..'],
    'g-stone': ['...wwss...', '.wwwsssss.', 'wwsssssse.', 'wsssssssse', 'sssssssese', 'ssssssseee', '.ssseeeee.', '...eeee...'],
    'g-plume': ['.......www', '.....wwsww', '....wwswww', '...wwswws.', '..wwswwss.', '..wswwss..', '.wswwss...', '.swsss....', '.sss......', 'n.........', 'n.........'],
    'g-gem': ['..wwww..', '.wwwwss.', 'wwwwwsss', 'wwwwssss', 'wwwssssc', 'wwssssc.', '.sssscc.', '..sccc..'],
    'g-scarf': ['rGrryrrGrr..', 'GGGGyGGGGG..', 'rGrryrrGrr..', 'yyyyyyyyyy..', 'rGrryrrGrr..', 'GGGGyGGGGG..', '....yrrGrr..', '....yrrGrr..', '....yyyyyy..', '....yrrGrr..', '....r.r.r...'],
    'g-starfish': ['.....o.....', '....oyo....', '....oyo....', 'ooo.oyo.ooo', '.ooyoyoyoo.', '..ooyyyoo..', '...oyoyo...', '..ooyoyoo..', '..oyoooyo..', '.oyo...oyo.', '.oo.....oo.'],
    'g-pebble': ['.ww..ss.', 'wwwsssss', 'wwssssse', 'wsssssse', '.sssssee', '..sssee.', '...see..', '....e...'],
    'g-cap': ['..r.rr.r..', '.rrrrrrrr.', 'rrruuuurrr', '.ruuyyuur.', 'rruyyyyurr', 'rruyyyyurr', '.ruuyyuur.', 'rrruuuurrR', '.rrrrrrRR.', '..R.RR.R..'],
    'g-spoon': ['.......ss.', '.....sswws', '.....swwws', '.....swwss', '.....esss.', '....es....', '...es.....', '..es......', '.es.......', 'ss........', 's.........'],
    'g-cowbell': ['...nnnn...', '...n..n...', '..yyyyyy..', '.yuyyyyyo.', '.yuyyyyyo.', '.yuyyyyyo.', 'yyuyyyyyoo', 'yyyyyyyyoo', 'oooooooooo', '....NN....', '....NN....'],
    'g-yarn': ['..wwpww...', '.wpwwpwwp.', 'wwpwwwpwwp', 'pwwpwwwpww', 'wpwwpwwwpw', 'wwpwwpwwpp', 'pwwpwwpwwp', '.pwwpwwpp.', '..ppppppp.', '........pw', '......www.'],
    'g-can': ['.ssssss.', 'swwsssse', 'esssssse', 'rrrrrrrR', 'ruuuuurR', 'rugggurR', 'ruggGurR', 'ruuuuurR', 'rrrrrrrR', 'esssssse', '.eeeeee.'],
    ...SMALL.PIX,
    'g-button': ['..bbbbbb..', '.bcbbbbbb.', 'bcbbbbbbbB', 'bbbkbbkbbB', 'bbbbbbbbbB', 'bbbbbbbbbB', 'bbbkbbkbbB', 'bbbbbbbbbB', '.bbbbbbBB.', '..BBBBBB..'],
    'g-antler': ['t.....t...t', 't..t..tt..t', 'tt.t...t.tt', '.t.tt..ttt.', '.tttt..tt..', '..ttt.tt...', '...ttttt...', '....ttt....', '....tn.....', '....tn.....', '...ntnn....'],
    'g-stick': ['..........n.', '...n.....nN.', '...nn...nN..', '....nN.nN...', '.....nnN..g.', '.....nNnngG.', '....nN...G..', '...nN.......', '..nN........', '.nN.........', 'nN..........'],
    'g-sock': ['..rrrrr..', '..wwwww..', '..rrrrr..', '..bbbbb..', '..rrrrr..', '..bbbbb..', '.rrrrrr..', 'rrbbbbb..', 'wbrrrr...', 'wwbbb....', '.www.....'],
    'g-daisy': ['...ww.ww...', '...wwwww...', '.wwwyyywww.', '.wwyyyoyww.', '..wyyyyyw..', '.wwyyoyyww.', '.wwwyyywww.', '...wwwww...', '...wwgww...', '.....g.gg..', '.....ggg...', '.....g.....'],
    'g-acorn': ['....n....', '...nNn...', '.nnnnnnn.', 'nNnNnNnNn', 'NnNnNnNnN', '.ttttttn.', '.tuttttn.', '.tuttttn.', '..ttttn..', '...ttn...', '....n....'],
    'g-bow': ['pp.......pp', 'pppp...pppp', 'prppp.ppprp', 'prrpprpprrp', 'prppprppprp', 'pppp.r.pppp', 'pp..ppp..pp', '...pp.pp...', '..pp...pp..', '..p.....p..'],
    'g-nut': ['....g....', '..gGgGg..', '.gGgGgGg.', '.GgGgGgG.', '.tttttnn.', 'ttuttttnn', 'ttuttttnn', 'ttutttttn', '.ttttttn.', '..ttttn..', '....n....'],
    'g-anchor': ['....ee....', '...e..e...', '....ee....', '.eeeeeeee.', '....se....', '....se....', 'e...se...e', 'ee..se..ee', 'e.e.se.e.e', '..eeseee..', '....ee....'],
    'g-globe': ['...cccc...', '..cwcwcc..', '.cwccccwc.', '.cccgcccc.', 'cwcgGgccwc', 'cccgGgcccc', 'ccgGgGgcwc', '.wwwwwwww.', '.nnnnnnnn.', 'nNNNNNNNNn'],
    eyes: ['.www.www.', 'wwwwwwwww', 'wwkkwwkkw', 'wwkkwwkkw', '.www.www.'], note: ['..vvvvv', '..v...v', '..v...v', '..v...v', '.vv..vv', 'vvv.vvv', 'vv..vv.'],
  };
  const pics = () => Object.entries(P).map(([n, rows]) => [`em-${n}-front`, Make.grid(rows, C)]), wide = n => P[n][0].length, tall = n => P[n].length;
  const now = new Map(), POP = .24, END = .5;   // who -> { L, t0, stay }
  const say = (who, L, o = {}) => { now.set(who, { L: [].concat(L), t0: K.t, stay: o.stay || 1.9, high: o.high || 30 }); K.dirty(); }, hush = who => now.delete(who), on = who => now.has(who), full = q => q.L.length * POP + q.stay + END;
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); for (const [w, q] of now) if (K.t - q.t0 > full(q) || K.t < q.t0) now.delete(w); return b || now.size > 0; }; }
  { const was = X.things; X.things = T => {
    was?.(T); if (!K.out && !now.has(K.d) || X.map) return; const a = Math.cos(c.yaw), b = Math.sin(c.yaw), h = c.yaw + Math.PI;
    for (const [w, q] of now) { const s_ = K.E.at(w.x, w.z, c)?.s; if (!s_) continue; const big = Math.max(1, Math.min(2.6, 1.05 / s_)), t = K.t - q.t0, all = q.L.reduce((s, n) => s + wide(n) + 2, -2), out = Math.max(0, t - (full(q) - END)); let x = -all / 2; q.L.forEach((n, i) => {
      const e = t - i * POP, m = x + wide(n) / 2; x += wide(n) + 2; if (e < 0 || out > END - .06 * i) return; const up = K.calm.matches ? 0 : e < .09 ? -3 : e < .17 ? 2 : 0;
      T.push({ n: 'em-' + n, h, x: w.x + a * m * big, z: w.z + b * m * big, y: (w.y || 0) + q.high + up + Math.round(out * 26) - ((tall(n) >> 1) - 4) * big, big, front: 9, shade: 0, solid: 1, star: 1 }); }); }
  }; }
  return { say, hush, on, pics, P, C };
})();
