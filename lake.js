// The lake (round 21): the frog who sits on the lily pads in front of the jetty. Tap him and the game Lily pads starts (games/lily.js).
// Here: the pictures for the lake, cut from the picture of the game (games/lilypics.js), and what the frog does. Where the jetty and the pads are: JETTY and LILIES in world.js.
const Lake = (() => {
  // ---- pictures, for the sheet (home.js asks)
  const load = new Promise(ok => { if (LilySheet.complete) return ok(); LilySheet.addEventListener('load', ok); LilySheet.addEventListener('error', ok); });
  function pics() {
    const { grid, pic, C } = Make, cv = document.createElement('canvas'); cv.width = LilySheet.naturalWidth || 1; cv.height = LilySheet.naturalHeight || 1; const g = cv.getContext('2d', { willReadFrequently: true }); if (LilySheet.naturalWidth) g.drawImage(LilySheet, 0, 0); const m = g.getImageData(0, 0, cv.width, cv.height).data;
    // n: its name in the picture of the game, w and h: how big it gets here. Every new square is the middle of the old squares under it. 254 in the last number means light at night, so that is never used
    const cut = (n, w, h) => { const [x0, y0, W, H] = LILYPICS[n]; w ||= W; h ||= H; return pic(w, h, (x, y) => { let r = 0, v = 0, b = 0, k = 0, all = 0; for (let j = Math.floor(y * H / h), je = Math.max(j + 1, Math.floor((y + 1) * H / h)); j < je; j++) for (let i = Math.floor(x * W / w), ie = Math.max(i + 1, Math.floor((x + 1) * W / w)); i < ie; i++) { const o = ((y0 + j) * cv.width + x0 + i) * 4; all++; if (m[o + 3] > 127) { r += m[o]; v += m[o + 1]; b += m[o + 2]; k++; } } return k * 2 >= all && k ? [r / k | 0, Math.min(253, v / k | 0), b / k | 0, 255] : null; }); };
    const WOOD = ['#c39764', '#b78a57', '#ad804e', '#bd9160'].map(C), GRAIN = C('#99703f'), LIGHT = C('#d6ad79'), GAP = C('#5d4229'), h = (a, b) => ((a * 73856093 ^ b * 19349663) >>> 0) % 97;
    return [
      ...[1, 2, 3].map(i => ['lk-pad' + i, cut('pad' + i, 44, 44)]), ['lk-reeds', cut('reeds')], ['lk-iris', cut('iris')], ['lk-lotus', cut('lotus', 34, 17)],
      ...['grin', 'back', 'laugh', 'leap', 'land', 'oh'].map(k => ['lk-' + (k === 'grin' ? 'frog' : k), cut('f-' + k)]),
      // the wood of the jetty: planks 8 squares wide, lying across
      ['g-deck', pic(64, 64, (x, y) => { const p = y >> 3, q = y & 7, end = (p * 23 + 11) & 63; if (q === 7 || x === end && p % 3 === 0) return GAP; if (q === 0) return LIGHT; return h(x >> 2, y) < 9 ? GRAIN : WOOD[(p * 5 + (p >> 1)) & 3]; })],
      ['lk-post', pic(5, 5, (x, y) => x && y && x < 4 && y < 4 ? LIGHT : WOOD[2])],
      ...Object.entries(Games43.L), ['m-lily', grid(['.........w.........', '........wpw........', '....w...ppp...w....', '...wpw.wppPw.wpw...', '...ppPwpppPpwppP...', '.wwwpPpppPPpPpPwww.', '.pppPpppyyyppPpppP.', '..pPPpppyyypppPPP..', '...dPPPpppppPPPd...', '.ggggdPPPPPPPdgggg.', 'gggggggggggggggggGG', '.GggggggggggggggGG.', '...GGGGGGGGGGGGG...'], { w: '#ffe3ee', p: '#ffa9c8', P: '#ee7fa8', d: '#c9527f', y: '#ffd24a', g: '#6cb544', G: '#43862f' })],
    ];
  }

  // ---- the frog. He sits on the first pad, now and then he hops to another one and back. When Max sits on the jetty he waits there and grins. When Max swims up to him he is gone
  const K = Home.kit, { X, d, st } = K, r = (a, b) => a + Math.random() * (b - a), beep = MiniGames.api.beep, calm = () => K.calm.matches;
  let i = 0, hop = null, at = 5, was = null, face = 'lk-frog', said = 0;
  const here = () => K.out === 2 && World3.isOpen(4) && Math.hypot(K.c.x - LILIES[i][0], K.c.z - LILIES[i][1]) < 700, croak = () => { if (S.tab === 'dog' && $('mini').hidden) [0, 55, 150, 205].forEach((q, n) => setTimeout(() => beep(n < 2 ? 190 : 250, .045, 'square', .025, n < 2 ? 230 : 330), q)); };
  function go(to) { if (hop || to === i) return; hop = { from: i, to, t: 0, d: .28 + Math.hypot(LILIES[to][0] - LILIES[i][0], LILIES[to][1] - LILIES[i][1]) / 300 }; }
  const drops = p => { for (let n = 0; n < 5; n++) K.bit('pour-w', p[0] + r(-9, 9), r(2, 5), p[1] + r(-2, 5), r(16, 32), .5); };
  function tick(dt) {
    if (!here()) { was = null; return false; } at -= dt; const wait = st.spot === 'lily', wet = (X.swim || window.Boat?.on) && Math.hypot(d.x - LILIES[i][0], d.z - LILIES[i][1]) < 46;
    if (hop) { hop.t += dt; if (hop.t >= hop.d) { i = hop.to; hop = null; at = wait ? 2 : r(3, 7); said = .18; drops(LILIES[i]); } return true; }
    if (said > 0 && (said -= dt) <= 0) return true; if (wait && was !== 'lily') { croak(); at = 3; } was = st.spot;
    if (wet) { const L = LILIES.map((q, n) => [Math.hypot(q[0] - d.x, q[1] - d.z) + r(0, 30), n]).filter(q => q[0] > 90 && q[1] !== i).sort((a, b) => a[0] - b[0]); if (L[0]) { beep(240, .1, 'triangle', .04, 620); go(L[0][1]); } return true; }
    if (wait && i) { go(0); return true; } if (at > 0 || calm()) return false; at = r(4, 9); if (wait) { face = face === 'lk-frog' ? 'lk-laugh' : 'lk-frog'; if (face === 'lk-laugh') croak(); return true; }
    face = Math.random() < .3 ? 'lk-back' : 'lk-frog'; go(i ? 0 : 1 + Math.floor(Math.random() * 4)); return true;
  }
  { const w = X.tick; X.tick = dt => { const b = w?.(dt); return tick(dt) || b; }; }
  { const w = X.things; X.things = T => {
    w?.(T); if (!here() || X.map && K.c.m < .4) return; const o = { id: 14, solid: 1, hot: 1, shade: 9 };
    if (hop) { const a = LILIES[hop.from], b = LILIES[hop.to], k = Math.min(1, hop.t / hop.d); T.push({ ...o, n: 'lk-leap', x: a[0] + (b[0] - a[0]) * k, z: a[1] + (b[1] - a[1]) * k, y: 2 + 4 * k * (1 - k) * 26, flip: (b[0] - a[0]) * Math.cos(K.c.yaw) + (b[1] - a[1]) * Math.sin(K.c.yaw) < 0 }); }
    else T.push({ ...o, n: said > 0 ? 'lk-land' : face, x: LILIES[i][0], z: LILIES[i][1], y: 2 });
  }; }
  return { load, pics, go, get at() { return i; }, get hop() { return hop; } };
})();
