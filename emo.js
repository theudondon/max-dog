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
