// Lily pads: Max sees a frog on a lily pad and chases him up a winding stream, from pad to pad. The frog is always a few jumps ahead. How long you keep up is your score.
// Same shape as the games in app/games: {id, name, line, steps, make(api)}. Everything is drawn on Max's squares: a small picture (buf) that goes on the screen 1 to 1.
// World: z = how far up the stream, X = how far from its middle (squares, at the front). The camera moves along z; s = how big a thing looks there (1 at the front line).
(() => {
  const T = LilyTune, C = 5, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), hash = (n, k = 0) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
  const wavy = (v, k) => { const i = Math.floor(v), f = ease(v - i); return mix(hash(i, k), hash(i + 1, k), f) * 2 - 1; }, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const make_ = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d', { willReadFrequently: true }); return c; };

  // ---- numbers to play with
  const REACH = 3.1,              // how far Max can jump. One step up the stream is 1; 34 squares to the side is also 1
    START = 2.2, FASTER = .062, LATER = .04, TURN = 40,       // how fast the stream comes: at the start, more every second, and more every second after TURN seconds. It never stops getting faster
    PLACE = 62,                    // how long each place is
    WIDE = 43,                     // pads lie this far left and right of the middle
    AHEAD = 4.8,                   // how far up the screen he may get. The stream sets the pace, not the tapping: so you feel it getting faster
    LUCK = [10, 15],               // so many seconds from one hidden helper to the next (a lotus flower or a turtle)
    FLY = 6.6, HIGH = 74,          // the lotus: how far it throws him, and how high
    RIDE = 2.7, RUSH = 1.9,        // the turtle: how many seconds, and how many times as fast as the stream
    HEARTS = 3;                    // so often he may fall in the water
  // the places, one after the other. back: far picture. trees: tall things. edge: what grows at the water. water: near the far end to close by. mist: over things far away. m, a: the light (times, plus)
  const PLACES = [
    { back: 'deep', top: '#123f2b', trees: ['beech', 'pine', 'beech', 'beech', 'pine', 'oldwillow'], full: 1, edge: ['ferns', 'reeds', 'ferns', 'bush', 'boulder', 'ferns', 'shroom', 'iris', 'oldstump', 'fern'], grass: [.62, .8, .62], water: [[58, 118, 104], [38, 104, 108], [28, 88, 104], [20, 70, 92]], mist: [24, 78, 58], m: [246, 250, 238], a: [0, 0, 0] },
    { back: 'b-meadow', top: '#2f7fd6', trees: ['birch', 'bush', 'beech', 'birch', 'bush', 'oldwillow'], full: .6, edge: ['daisies', 'foxglove', 'iris', 'daisies', 'reeds', 'foxglove', 'bush', 'daisies'], grass: [1.04, 1.06, .9], water: [[150, 206, 214], [92, 172, 204], [58, 136, 184], [36, 106, 160]], mist: [150, 200, 190], m: [255, 255, 255], a: [0, 0, 0] },
    { back: 'b-marsh', top: '#6f9a94', trees: ['cypress', 'oldwillow', 'cypress', 'cypress', 'oldwillow'], full: .9, edge: ['reeds', 'shroom', 'reeds', 'oldstump', 'ferns', 'reeds', 'iris', 'stone_'], grass: [.74, .78, .6], water: [[158, 186, 160], [100, 148, 134], [62, 118, 116], [42, 92, 100]], mist: [138, 172, 162], m: [255, 222, 200], a: [22, 8, 14] },
    { back: 'b-gorge', top: '#5f9fd8', trees: ['crag', 'pine', 'crag', 'fall', 'crag', 'pine'], full: 1, edge: ['boulder', 'ferns', 'boulder', 'fern', 'ferns', 'boulder', 'bush'], grass: [.84, .86, .72], water: [[164, 214, 208], [92, 180, 190], [48, 144, 168], [28, 110, 142]], mist: [142, 170, 172], m: [255, 244, 226], a: [6, 2, 0] },
    { back: 'deep', top: '#123f2b', trees: ['beech', 'pine', 'cypress', 'beech', 'oldwillow'], full: 1, edge: ['glow', 'ferns', 'reeds', 'glow', 'ferns', 'boulder', 'glow', 'ferns'], grass: [.62, .8, .7], water: [[64, 118, 128], [42, 100, 122], [30, 84, 112], [22, 66, 98]], mist: [20, 60, 62], m: [104, 126, 204], a: [4, 10, 30], night: 1 },
  ];
  const BIG = { beech: 176, pine: 150, birch: 96, oldwillow: 176, cypress: 120, crag: 118, fall: 104, bush: 62 }, LOW = { ferns: 38, fern: 36, reeds: 36, bush: 34, boulder: 38, shroom: 26, iris: 32, oldstump: 42, daisies: 38, foxglove: 34, glow: 32, stone_: 38 }, REAL = { stone_: 'boulder' };
  const placeAt = z => PLACES[Math.max(0, Math.floor(z / PLACE)) % PLACES.length];

  // ---- pictures: cut from lily.png, made smaller by averaging, coloured by the light
  const cut = new Map();
  function pic(n) { let c = cut.get(n); if (c) return c; const r = LILYPICS[REAL[n] || n]; c = make_(r[2], r[3]); c.getContext('2d').drawImage(LilySheet, ...r, 0, 0, r[2], r[3]); cut.set(n, c); return c; }
  const read = new Map();
  function small(b, w, h, eyes) {      // eyes: dark squares win, or a small frog has none
    let p = read.get(b); if (!p) { p = b.getContext('2d').getImageData(0, 0, b.width, b.height).data; read.set(b, p); } const o = make_(w, h), m = o.getContext('2d').createImageData(w, h), q = m.data;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const y0 = Math.floor(y * b.height / h), y1 = Math.max(y0 + 1, Math.floor((y + 1) * b.height / h)), x0 = Math.floor(x * b.width / w), x1 = Math.max(x0 + 1, Math.floor((x + 1) * b.width / w)); let r = 0, g = 0, l = 0, n = 0, all = 0, D = 0, dr = 0, dg = 0, dl = 0;
      for (let v = y0; v < y1; v++) for (let u = x0; u < x1; u++) { const j = (v * b.width + u) * 4; all++; if (p[j + 3] > 127) { r += p[j]; g += p[j + 1]; l += p[j + 2]; n++; if (eyes && p[j] + p[j + 1] + p[j + 2] < 190) { D++; dr += p[j]; dg += p[j + 1]; dl += p[j + 2]; } } } if (D * 2.6 >= n && D) { r = dr / D * n; g = dg / D * n; l = dl / D * n; } if (n * 2.1 >= all) { const j = (y * w + x) * 4; q[j] = r / n; q[j + 1] = g / n; q[j + 2] = l / n; q[j + 3] = 255; }
    }
    o.getContext('2d').putImageData(m, 0, 0); return o;
  }
  const rgb = c => `rgb(${c.map(Math.round).join()})`;
  let made = new Map();
  // a picture w squares wide. P: in the light of that place (half of it, so pads and Max stay clear). tint: a colour laid over it
  function get(n, w, P, tint, src) {
    if (P && P.m[2] > 210) P = 0; const key = n + '|' + w + '|' + (P ? PLACES.indexOf(P) : '') + '|' + (tint || ''); let c = made.get(key); if (c) return c; const b = src || pic(n); c = w === b.width ? b : small(b, w, Math.max(1, Math.round(b.height * w / b.width)), n[0] === 'f' && n[1] === '-');
    if (P || tint) { const o = make_(c.width, c.height), x = o.getContext('2d'); x.drawImage(c, 0, 0); if (P) { x.globalCompositeOperation = 'multiply'; x.fillStyle = rgb(P.m.map(v => mix(255, v, .5))); x.fillRect(0, 0, o.width, o.height); x.globalCompositeOperation = 'lighter'; x.fillStyle = rgb(P.a.map(v => v * .5)); x.fillRect(0, 0, o.width, o.height); } if (tint) { x.globalCompositeOperation = 'source-over'; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height); } x.globalCompositeOperation = 'destination-in'; x.drawImage(c, 0, 0); c = o; }
    made.set(key, c); return c;
  }
  const HAND = ['...##......', '...##......', '...##......', '...####....', '...######..', '##.#######.', '###########', '.##########', '..#########', '..########.', '...#######.', '...######..'];
  function hand(x, u, v, down) { u = Math.round(u); v = Math.round(v) + (down ? 0 : 3); HAND.forEach((r, j) => [...r].forEach((q, i) => { if (q === '#') { x.fillStyle = r[i + 1] !== '#' || j > 9 ? '#d08c58' : i && r[i - 1] !== '#' || j < 1 ? '#ffe3c0' : '#f7c79a'; x.fillRect(u - 4 + i, v + j, 1, 1); } })); }
  const CROSS = ['##...##', '###.###', '.#####.', '..###..', '.#####.', '###.###', '##...##'];
  function dots(x, cx, cy, rx, ry, c, gap = 2, off = 0, fat = 1) { const n = Math.round(rx * 5.2); x.fillStyle = c; let px, py; for (let i = 0; i < n; i++) { if (gap && (i + off) % (gap * 2) >= gap) continue; const e = i / n * 6.2832, u = Math.round(cx + Math.cos(e) * rx), v = Math.round(cy + Math.sin(e) * ry); if (u === px && v === py) continue; px = u; py = v; x.fillRect(u, v, fat, 1); } }
  function oval(x, cx, cy, rx, ry, c) { x.fillStyle = c; for (let v = -Math.floor(ry); v <= ry; v++) { const w = Math.round(rx * Math.sqrt(1 - (v / (ry + .01)) ** 2)); x.fillRect(Math.round(cx) - w, Math.round(cy) + v, w * 2, 1); } }

  // sizes go in steps of 7 percent: so there are not too many pictures to make
  let KX = 1; const step = q => Math.max(3, Math.round(Math.exp(Math.round(Math.log(Math.max(1, q)) / .07) * .07))), size = (w, s) => step(w * s * KX);
  const FAR = [[17, .56], [11, .36], [6.5, .16], [-2.4, 0]], mistOf = (P, r) => { const f = FAR.find(q => r > q[0]) || FAR[3]; return f[1] ? `rgba(${P.mist.join()},${f[1]})` : 0; };
  // every picture the stream needs, made bit by bit while the start screen is open (and in quiet moments after it), so nothing has to be made in the middle of a chase
  const HELP = { bud: 24, half: 36, lotus: 48, shell: 44, 'turtle-a': 68, 'turtle-b': 49 }, ASLEEP = 'rgba(18,62,84,.3)';      // how wide the helpers are
  let todoW = null; const DIM = 'rgba(18,62,84,.4)', FACES = ['back', 'leap', 'land', 'grin', 'tongue', 'oh', 'look', 'laugh'];
  function warm(ms) {
    if (!todoW) {
      const seen = new Set(), add = (n, w, P, tint) => { const k = [n, w, P ? PLACES.indexOf(P) : '', tint || ''].join('|'); if (!seen.has(k)) { seen.add(k); todoW.push([n, w, P, tint]); } }; todoW = [];
      const run_ = (from, to, f) => { for (let r = from; r < to; r += .04 + Math.max(0, r) * .03) f(r, C / Math.max(.8, r + C)); };
      for (const p of ['pad1', 'pad2', 'pad3', 'broken1', 'broken2']) for (const P of [0, PLACES[2], PLACES[4]]) run_(-2, 15, (r, s) => { add(p, size(36, s), P, DIM); if (r < 7) add(p, size(36, s), P, 0); });
      for (const [f, w] of Object.entries(HELP)) for (const P of [0, PLACES[2], PLACES[4]]) run_(-2, 12.6, (r, s) => { add(f, size(w, s), P, 0); if (f === 'bud' || f === 'shell') add(f, size(w, s), P, ASLEEP); });
      for (const f of FACES) for (const P of [0, PLACES[2], PLACES[4]]) run_(1, 9, (r, s) => add('f-' + f, size(35, s), P, 0));
      for (const P of PLACES) { for (const n of new Set(P.trees)) run_(-1.8, 25, (r, s) => { add(n, size(BIG[n], s), 0, mistOf(P, r)); add(n, size(BIG[n] * 1.1, s), 0, mistOf(P, r)); }); for (const n of new Set(P.edge)) run_(-2.2, 25, (r, s) => { add(n, size(LOW[n], s), 0, mistOf(P, r)); add(n, size(LOW[n] * 1.15, s), 0, mistOf(P, r)); }); }
    }
    const t0 = performance.now(); while (todoW.length && performance.now() - t0 < ms) get(...todoW.shift());
  }
  const LAND = new Map(), wideB = new Map();
  G.add({
    id: 'lily', name: 'Lily pads', line: 'Chase the frog up the stream.',
    steps: [[['pad'], '', 'Jump', 'Tap a lily pad. The bright ones are close enough.'], [['frog'], '', 'Chase', 'Keep up with the frog. If it leaves the screen, you lose.'], [['broken'], '', 'Broken', 'Three splashes and it’s game over.']],
    // the little pictures of the rules, 30 squares wide
    picture(i) {
      const c = make_(30, i === 1 ? 30 : 21), x = c.getContext('2d'), p = get(i === 2 ? 'broken1' : 'pad1', 26); x.drawImage(p, 2, c.height - 10 - (p.height >> 1));
      if (i === 0) hand(x, 17, 8, true); if (i === 1) { const f = pic('f-grin'); x.drawImage(f, 15 - (f.width >> 1), 24 - f.height); } if (i === 2) CROSS.forEach((r, j) => [...r].forEach((q, k) => { if (q === '#') { x.fillStyle = '#c94a48'; x.fillRect(22 + k, 13 + j, 1, 1); } })); return c;
    },
    unit: 's', close() { T.under(false); },
    make(a) {
      const { g, rnd, pick, calm } = a;
      T.unlock(); T.under(false); for (const k of made.keys()) if (k.startsWith('dog-')) made.delete(k);
      // ---- what goes on
      let t = 0, mode = 'intro', begun = false, chase = 0, cz = -.35, v = 0, camX = 0, jumps = 0, falls = 0, row = 0, best = 0, over = 0, shake = 0, clockNow = 0, hurry = 0, told = 0, queue = [], fingers = 0, hearts = HEARTS, rest = false, lost = '', soon = null, nextUp = 15, ups = [], boost = 0, big = null, used = 0;
      let pads = [], route = [], bits = [], rings = [], pops = [], leaps = [], swim = [], rare = null, nextRare = 9, bag = [], nextLeap = 3, PW = 0, PH = 0, OY = 0, VH = 0, HZ = 0, HB = 0, YH = 0, k_ = 1 / 3, buf, x, img, px32, looks = new Map();
      const dist = (p, q) => Math.hypot(p.z - q.z, (p.X - q.X) / 34), free = (z, X) => !pads.some(p => Math.abs(p.z - z) < .95 && Math.abs(p.X - X) < 39);
      // ---- the pads. A way through is laid first (every step within reach), then others beside it; some of those are broken
      function more() {
        while (route[route.length - 1].z < cz + 30) {
          const p = route[route.length - 1], n = route.length; let z, X, i = 0; do { z = p.z + rnd(1.25, 2.4); X = clamp(p.X + pick([-1, 1]) * rnd(14, 74), -WIDE, WIDE); i++; } while ((dist(p, { z, X }) > REACH * .92 || !free(z, X)) && i < 40); if (i >= 40) { z = p.z + 1.7; X = p.X * .4; }
          const q = { z, X, look: 1 + n % 3, i: n, seed: Math.random() * 6 }; route.push(q); pads.push(q);
          // beside the pad before this one. A whole pad always leads on to the next one; what would be a dead end is a broken pad, or nothing
          if (n > 3 && Math.random() < .75) { const Z = p.z + rnd(-.85, .85), Y = p.X > 0 ? rnd(-WIDE, p.X - 39) : rnd(p.X + 39, WIDE), on = dist({ z: Z, X: Y }, q) <= REACH * .95 && z > Z + .3; if (Math.abs(Y) <= WIDE && free(Z, Y)) { const broken = z > 13 && Math.random() < Math.min(.65, .38 + z * .001); if (on || broken) pads.push({ z: Z, X: Y, look: 1 + (Math.random() * (broken ? 2 : 3) | 0), broken, seed: Math.random() * 6 }); } }
        }
        // now and then a helper, beside the way: a closed lotus flower or a sleeping turtle. Both can always be reached
        while (nextUp < route[route.length - 1].z - 3) {
          const near = route.filter(p => Math.abs(p.z - nextUp) < 2.2); let put = null;
          for (let i = 0; i < 60 && !put; i++) { const p = pick(near), z = p.z + rnd(.1, 1.1), X = pick([-1, 1]) * rnd(8, WIDE); if (free(z, X) && dist(p, { z, X }) < REACH * .85) put = { z, X }; }
          if (put) { if (!ups.length) ups = Math.random() < .5 ? ['lotus', 'turtle'] : ['turtle', 'lotus']; pads.push({ ...put, look: 1, up: ups.shift(), seed: Math.random() * 6 }); nextUp += rnd(...LUCK) * Math.max(2.6, START + FASTER * Math.min(TURN, nextUp / 3.6)); } else nextUp += .8;
        }
        while (route.length && pads.length && pads[0].z < cz - 2.5) pads.shift(); pads.sort((p, q) => p.z - q.z);
      }
      const STAGE = { z: .1, X: 0, stage: 1, look: 1, seed: 0 };
      { const z0 = 2.05, first = { z: z0, X: -4, look: 1, i: 0, seed: 1 }, second = { z: z0 + 1.75, X: 27, look: 2, i: 1, seed: 2 }, third = { z: z0 + 3.35, X: -24, look: 3, i: 2, seed: 3 }, fourth = { z: z0 + 5.3, X: 12, look: 1, i: 3, seed: 4 }; route = [first, second, third, fourth]; pads = route.slice(); more(); }
      const me = { st: 'sit', on: STAGE, to: null, from: null, t0: -9, d: .2, sq: 9, side: 0, wet: 0, z: STAGE.z, X: 0 };
      const frog = { i: 0, st: 'sit', t0: -9, d: .2, from: null, since: 0, face: 'f-grin', near: 9 };
      const aim = () => queue.length ? queue[queue.length - 1] : me.st === 'jump' ? me.to : me.on, inReach = p => dist(aim(), p) <= REACH;

      // ---- the places on the screen. The stream bends, and we always look along it: so near things stay put and far things swing
      const A1 = calm ? 30 : 74, A2 = calm ? 8 : 20, way = z => A1 * Math.sin(z / 9.5) + A2 * Math.sin(z / 5.2 + 1), slope = z => A1 / 9.5 * Math.cos(z / 9.5) + A2 / 5.2 * Math.cos(z / 5.2 + 1);
      let W_ = 0, S_ = 0; const bend = z => way(z) - W_ - S_ * (z - cz);
      const at = (X, z) => { const s = C / Math.max(.8, z - cz + C); return [PW / 2 + (bend(z) + X - camX) * s * KX, HZ + (YH - HZ) * s, s]; };
      const edge = (z, d) => 61 + 8 * wavy(z * .42, d + 2) + 3 * wavy(z * 1.3, d + 7);
      function where(q = me) {       // where the feet are, how high, how big
        if (q.st === 'jump') { const k = clamp((t - q.t0) / q.d), e = q === frog ? k : ease(k) * .5 + k * .5, z = mix(q.from.z, q.to.z, e), [u, w, s] = at(mix(q.from.X, q.to.X, e), z); return [u, w, 4 * k * (1 - k) * (q === frog ? (frog.big ? 30 : 17) : q.high || 21) * (.5 + s * .5), s, z]; }
        if (q.st === 'ride') { const [u, w, s] = at(q.X, q.z); return [u, w, 11 * s + (Math.sin(t * 11) > 0 ? 1 : 0), s, q.z]; }
        if (q.st === 'fall') { const k = clamp((t - q.t0) / q.d), [u, w, s] = at(q.X, q.z); return [u, w + k * 3, 0, s, q.z]; }
        if (q === me && q.st === 'swim') { const [u, w, s] = at(q.X, q.z); return [u, w, 0, s, q.z]; }
        const p = q === frog ? route[frog.i] : me.on, [u, w, s] = at(p.X, p.z); return [u, w + (p.stage ? 0 : 1), q === frog && mode === 'chase' && !frog.wait ? Math.abs(Math.sin(frog.since * 11)) * 6 * s : 0, s, p.z];
      }

      // ---- the tune plays along and gets quicker; every landing rings a note of it
      let bars = [], todo = [], zero = null; const S_on = () => typeof S === 'undefined' || S.sound !== false; let heard = S_on();
      function song() {
        while (!bars.length || bars[bars.length - 1].end < t + 2.5) { const p = bars[bars.length - 1], n = bars.length ? p.n + 1 : 0, t0 = p ? p.end : .05, spb = 60 / (116 + Math.min(60, chase * .7)), s = spb / 2, part = (n >> 3) % 2, up = [0, 2, -1, 3][(n >> 4) % 4], mel = T.melody(part, n % 8), b = { n, t0, s, end: t0 + 4 * spb, mel, up }; bars.push(b); if (bars.length > 6) bars.shift(); for (const [k, f] of T.bar({ mel, ch: T.chord(part, n % 8), up, s, big: n < 1 ? 0 : Math.min(4, 1 + Math.floor(chase / 16)), fill: false })) todo.push([t0 + k * s, f]); todo.sort((q, r) => q[0] - r[0]); }
      }
      function noteNow() { const b = bars.find(q => t < q.end) || bars[0]; if (!b) return 72; for (let k = clamp(Math.floor((t - b.t0) / b.s), 0, 7); k >= 0; k--) if (b.mel[k]) return b.mel[k] + b.up; return 72 + b.up; }
      function tick(dt) {
        const c = T.clock(), wall = performance.now(), gap = begun && wall - clockNow > 600; clockNow = wall; t += dt;
        if (c !== null) { if (zero === null || gap) zero = c - t; let e = c - zero - t; if (Math.abs(e) > .25) { zero = c - t; e = 0; } zero += e * .02; const L = t + .16; if (S_on()) while (todo.length && todo[0][0] < L) { const [q, f] = todo.shift(); if (q > t - .05) try { f(q + zero); } catch {} } }
        while (todo.length && todo[0][0] < t - .05) todo.shift(); song();
      }

      // ---- little squares, rings on the water, words
      const DROP = ['#eaf8ff', '#bfe6f7', '#8fcbe8', '#ffffff'], LEAF = ['#8a5a30', '#c9953c', '#6e4424', '#e0b85a'], GREEN = ['#cdee7d', '#8fcf3c', '#eaf8ff'];
      function burst(n, u, w, wide, high, col, o = {}) { if (calm) n = n >> 1; for (let i = 0; i < n; i++) { const e = i / n * 6.28 + rnd(0, .5); bits.push({ x: u + Math.cos(e) * 3, y: w, h: o.h || 1, vx: Math.cos(e) * wide * rnd(.4, 1), vy: Math.sin(e) * wide * .45 * rnd(.4, 1), vh: high * rnd(.5, 1), g: 190, t: rnd(.4, .8), c: pick(col), w: Math.random() < (o.big || .3) ? 2 : 1 }); } }
      const ripple = (X, z, r = 6, speed = 30, life = .7) => rings.push({ X, z, r, s: speed, t: 0, d: life });
      const pop = (q, w, c = '#fff', up = 0) => { const [u, y, , s] = where(q); pops = pops.filter(p => p.t > .3); pops.push({ w, c, x: clamp(u / k_, 50, 340), y: (y - OY) / k_ - 100 * s - 20 - up, t: 0, d: .8 }); };
      const say = (w, d) => a.tell(w, d);

      // ---- jumping
      function jumpTo(p) {
        const from = { z: me.on.z, X: me.on.X }; me.side = Math.sign(p.X - from.X) * (Math.abs(p.X - from.X) > 12 ? 1 : 0); me.from = from; me.to = p; me.st = 'jump'; me.t0 = t; me.d = .13 + .036 * dist(from, p); me.high = 0; me.on.left = t; soon = null; T.hop();
        if (route[frog.i].z < p.z + CLEAR) { flee(p.z); if (mode !== 'intro' && (told < 2 || Math.random() < .3)) { pop(frog, 'So close!', '#1c7a30'); told++; } }
      }
      function land() {
        const p = me.to; me.on = p; me.z = p.z; me.X = p.X; if (p.broken) return splash(p); if (p.up === 'lotus') return fling(p); if (p.up === 'turtle') return ride(p); const flew = me.high; me.high = 0;
        me.st = 'sit'; me.sq = 0; p.sq = t; const [u, w, , s] = where(); burst(flew ? 34 : 6, u, w + 5 * s, (flew ? 80 : 30) * s, flew ? 90 : 26, DROP, flew ? { big: .6 } : {}); if (flew) { shake = .22; ripple(p.X, p.z, 8, 60, .8); ripple(p.X, p.z, 4, 36, .8); T.plip(0); } if (mode === 'intro') { mode = 'chase'; T.pluck(noteNow(), true); say('Tap the pads! Catch that frog!', 2.6); const n = queue.shift(); if (n) jumpTo(n); return; }
        jumps++; row++; best = Math.max(best, row); T.pluck(noteNow(), row % 8 === 0); if (row % 25 === 0) pop(me, `${row} jumps!`, '#1c7a30');
        const n = queue.shift(); if (n) jumpTo(n);
      }
      // ---- the helpers
      const ROSE = ['#ffd3e2', '#ff9fc2', '#fff3b8', '#ffd24a'], shout = w => { big = { w, t: 0 }; };
      // the lotus springs open and throws him far up the stream, onto a good pad
      function fling(p) {
        used++; p.sq = t; p.open = t; jumps++; row++; best = Math.max(best, row); queue = []; soon = null; const to = route.filter(q => q.z > p.z + 3).sort((q, r) => Math.abs(q.z - p.z - FLY) - Math.abs(r.z - p.z - FLY))[0]; if (!to) { me.st = 'sit'; return; }
        me.st = 'sit'; jumpTo(to); me.d = .95; me.high = HIGH; pops = []; const [u, w, , s] = where(); burst(26, u, w, 60 * s, 150 * s, ROSE, { big: .7 }); ripple(p.X, p.z, 8, 40, .7); shake = .14; T.fling(); shout('Big jump!');
      }
      // the turtle wakes up and swims off with him. Pads in the way get a push, broken ones fall apart
      function ride(p) {
        used++; pads = pads.filter(q => q !== p); me.on = { z: p.z, X: p.X, turtle: 1 }; me.st = 'ride'; me.t0 = t; me.sq = 0; me.z = p.z; me.X = p.X; me.rush = 0; jumps++; row++; best = Math.max(best, row); queue = []; soon = null; const [u, w, , s] = where(); burst(30, u, w, 70 * s, 110 * s, DROP, { big: .6 }); T.ride(RIDE); shout('Zoom!');
      }
      function riding(dt) {
        const q = t - me.t0, end = q > RIDE, want = Math.max(7.4, pace() * RUSH); me.rush += (want - me.rush) * Math.min(1, dt * 7); me.z += me.rush * dt; me.X += (Math.sin(q * 2.6 + 1) * 17 - me.X) * Math.min(1, dt * 2.4); me.on.z = me.z; me.on.X = me.X;
        if (route[frog.i].z < me.z + 2.2) { flee(me.z + 1.6); if (told < 9 && q > .4) { told = 9; pop(frog, 'Eek!', '#1c7a30'); } }
        for (const p of pads) if (!p.hit && Math.abs(p.z - me.z - .5) < .5 && Math.abs(p.X - me.X) < 36) { p.hit = t; p.side = Math.sign(p.X - me.X) || 1; const [u, w, s] = at(p.X, p.z); burst(10, u, w, 50 * s, 90 * s, p.broken ? LEAF : DROP, { big: .5 }); if (p.broken) { p.broke = t; T.crack(); } else T.plip(1); }
        for (const p of pads) if (p.hit && t - p.hit < .5) p.X += p.side * 90 * dt * (1 - (t - p.hit) * 2);
        if (!calm && Math.random() < dt * 50) { const [u, w, s] = at(me.X, me.z - .25); burst(2, u + rnd(-14, 14) * s, w, 40 * s, 50 * s, DROP); }
        if (!end) return; const to = pads.filter(p => !p.broken && !p.up && !p.hit && p.z > me.z + .8 && dist(me.on, p) <= REACH).sort((a, b) => a.z - b.z)[0]; if (!to) return; const old = me.on; me.st = 'sit'; jumpTo(to); dive = { z: old.z, X: old.X, t }; ripple(old.X, old.z, 8, 40, .8); T.bubble();
      }
      let dive = null;
      function splash(p) {
        queue = []; soon = null; row = 0; falls++; hearts--; rest = true; me.st = 'fall'; me.t0 = t; me.d = .1; me.z = p.z; me.X = p.X; p.broke = t; T.crack(); const [u, w, , s] = where(); burst(10, u, w, 34 * s, 60, LEAF); if (hearts) say(hearts === 1 ? 'Splash! One heart left' : 'Splash! That one was broken', 1.6);
      }
      function wet() { me.st = 'swim'; me.t0 = t; me.up = false; T.splash(); T.under(true); shake = .3; const [u, w, , s] = where(); burst(46, u, w, 66 * s, 130 * s, DROP, { big: .6 }); burst(16, u, w, 24 * s, 165 * s, DROP, { big: .6 }); for (const [r, q] of [[5, 46], [3, 30], [1, 18]]) ripple(me.X, me.z, r, q, .9); if (hearts <= 0 && !over) stop('Three splashes!', 'Three splashes! The frog got away', 1.9); }
      function stop(why, words, secs) { lost = why; over = secs; T.end(); say(words, secs + .4); }
      function climb() {       // out of the water, onto the pad that is nearest and not behind him
        const F = pads.filter(p => !p.broken && p.z > me.z - .3 && !p.up && p !== route[frog.i]).sort((p, q) => dist(me, p) - dist(me, q)), p = F.find(p => p.z < route[frog.i].z - .6) || F[0]; if (!p) return; const from = { z: me.z, X: me.X }; me.from = from; me.to = p; me.on = from; me.side = 0; me.st = 'jump'; me.t0 = t; me.d = .24; me.wet = 1; T.under(false); T.bubble(); const [u, w] = where(); burst(12, u, w, 26, 70, DROP);
      }
      function tap(q) {
        if (over || !begun) return; if (mode === 'intro' && me.st !== 'jump') { t0_ = Math.min(t0_, t - .85); return; } if (me.st === 'fall' || me.st === 'swim' || me.st === 'ride') return;
        const U = q.x * k_, V = OY + q.y * k_; let hit = null, far = null, d0 = 1.4, d1 = 1.1; const from = aim();
        for (const p of pads) { if (p === from || p.broke || p.z < cz - 1.4 || p.z > cz + 10) continue; const [u, w, s] = at(p.X, p.z), d = Math.hypot((U - u) / Math.max(10, 18 * s * KX + 5), (V - w) / Math.max(8, 11 * s + 5)); if (dist(from, p) <= REACH) { if (d < d0) { d0 = d; hit = p; } } else if (d < d1) { d1 = d; far = p; } }
        if (hit && hit.z > cz + AHEAD) { soon = hit; moved = true; return; }
        if (hit && !(far && d1 < d0 * .55)) { if (me.st === 'jump') { if (queue.length < 2) queue.push(hit); } else { jumpTo(hit); rest = false; } moved = true; return; }
        if (far) { far.no = t; if (me.st === 'sit') { me.sq = .08; } if (t - (far.said || -9) > .8) { far.said = t; const [u, w, s] = at(far.X, far.z); pops.push({ w: 'Too far', c: '#fff', x: clamp(u / k_, 50, 340), y: (w - OY) / k_ - 40 * s - 10, t: 0, d: .6 }); } a.beep(200, .07, 'triangle', .04, 150); }
      }
      let t0_ = a.replay ? -.75 : 0, moved = false;

      // ---- the frog. He never stops hopping, always more than one jump ahead. Only when Max is in the water he stops, turns round and laughs, and waits for him
      const CLEAR = 1.25;      // he always lands at least this far past the pad Max is jumping to
      function flee(z) {       // z: where Max is going. One pad on, or one big leap over a few of them if Max is that close
        const p = route[frog.i], [u, w, h, s] = where(frog); let from = p; if (frog.st === 'jump') { const k = clamp((t - frog.t0) / frog.d); from = { z: mix(frog.from.z, frog.to.z, k), X: mix(frog.from.X, frog.to.X, k) }; }
        let i = frog.i + 1; while (route[i + 1] && z !== undefined && route[i].z < z + CLEAR) i++;
        { const h = me.st === 'jump' ? me.to : me.on, U = at(h.X, h.z)[0], off = p => Math.abs(at(p.X, p.z)[0] - U), n = route[i + 1]; if (n && off(route[i]) < 13 && off(n) > off(route[i]) + 4) i++; }      // not straight behind Max: you want to see him
        const q = route[i]; if (!q) return; frog.big = z !== undefined && q.z - from.z > 2.6; frog.st = 'jump'; frog.from = from; frog.to = q; frog.t0 = t; frog.d = z === undefined ? clamp((q.z - from.z) / Math.max(2.4, v) * .72, .2, .44) : frog.big ? .25 : .2; frog.since = 0; frog.i = i; T.boing(); burst(4, u, w, 20 * s, 30 * s, DROP);
      }
      function frogs(dt) {
        if (frog.st === 'jump') { if (t - frog.t0 >= frog.d) { frog.st = 'sit'; frog.since = 0; route[frog.i].sq = t; frog.face = 'f-land'; } return; }
        frog.since += dt; const p = route[frog.i], h = me.st === 'jump' ? me.to : me.on, lead = p.z - h.z; if (mode === 'intro') return;
        frog.wait = over || rest; if (frog.wait) { if (frog.since > .5 && frog.face !== 'f-laugh' && frog.face !== 'f-tongue') { frog.face = pick(['f-laugh', 'f-tongue']); T.croak(); } return; }
        // on he goes: well ahead of Max, and never low on the screen. If he is too far ahead he hops on the spot for a moment
        const goal = Math.max(Math.min(h.z + REACH + .8, cz + AHEAD + 1.9), cz + 5.4); if (moved && p.z < goal && frog.since > (lead < REACH + .6 ? .03 : .07)) return flee(lead < REACH + .3 ? h.z : undefined);
        frog.face = frog.since < .1 ? 'f-land' : !moved && Math.sin(t * 1.9) > 0 ? 'f-grin' : 'f-back';
      }

      // ---- what lives here. It only looks
      const RARE = { ducks: 7, otter: 7, heron: 5.5, star: 1.1 };
      function show(k) { rare = { k, t: 0, d: RARE[k], q: pick([-1, 1]), z: cz + 9 + v * 2.4 }; if (k === 'ducks') T.quack(); if (k === 'star') T.star(); }
      function leap(f) { const p = clamp((t - f.t0) / f.d), [u, w, s] = at(mix(f.X, f.X + f.q * 20, p), f.z); return [u, w, s, 4 * p * (1 - p) * f.high * s, p]; }
      function life(dt) {
        while (swim.length < (calm ? 3 : 6)) swim.push({ p: pick(['koi-top', 'koi-top', 'gold-top', 'gold-top', 'dark-top']), X: rnd(-46, 46), z: cz + (t < 1 ? rnd(0, 9) : 10), v: rnd(.3, .75), i: rnd(0, 99) });
        for (const f of swim) f.z += v * f.v * dt; swim = swim.filter(f => f.z > cz - 1.6);
        if (!calm && mode === 'chase' && (nextLeap -= dt) < 0) { nextLeap = rnd(4, 8); for (let i = 0; i < 9; i++) { const q = pick([-1, 1]), X = rnd(-46, 26) * q, z = cz + rnd(4, 6) + v; if (pads.some(p => Math.abs(p.z - z) < .6 && (Math.abs(p.X - X) < 26 || Math.abs(p.X - X - q * 20) < 26))) continue; leaps.push({ p: pick(['koi', 'silver']), X, z, q, t0: t + .1, d: .95, high: 46, st: 0 }); break; } }
        for (const f of leaps) { if (f.st === 0 && t >= f.t0) { f.st = 1; const [u, w, s] = leap(f); burst(7, u, w, 22 * s, 60 * s, DROP); T.plip(1); } if (f.st === 1 && t >= f.t0 + f.d) { f.st = 2; const [u, w, s] = leap(f); burst(14, u, w, 40 * s, 90 * s, DROP); ripple(f.X + f.q * 20, f.z, 4, 22); T.plip(0); } } leaps = leaps.filter(f => f.st < 2);
        if (rare) { if ((rare.t += dt) > rare.d) rare = null; } else if (mode === 'chase' && !over && (nextRare -= dt) < 0) { nextRare = rnd(11, 20); if (!bag.length) bag = ['ducks', 'otter', 'heron'].sort(() => Math.random() - .5); let k = bag.pop(); if (k === 'heron' && placeAt(cz + 6).night) k = 'star'; if (!calm || k === 'ducks' || k === 'otter') show(k); }
      }

      // ---- a step of time
      const pace = () => START + FASTER * Math.min(chase, TURN) + LATER * Math.max(0, chase - TURN);
      function update(dt) {
        if (!PW) layout(); begun = true; W_ = way(cz); S_ = slope(cz); if (heard !== S_on()) { heard = S_on(); T.volume(); } tick(dt); me.sq += dt; me.wet -= dt; shake = Math.max(0, shake - dt);
        if (mode === 'intro') {       // the frog sits there. Max sees him, jumps, and off they go
          const q = t - t0_; if (q > .3 && !me.saw) { me.saw = 1; T.croak(); pop(frog, 'Ribbit', '#1c7a30'); } if (q > .95 && me.saw === 1) { me.saw = 2; pop(me, '!', '#fff', 6); a.beep(880, .08, 'square', .04, 1320); }
          if (q > 1.4 && me.st === 'sit') { frog.face = 'f-oh'; jumpTo(route[0]); }
        }
        const r = (me.st === 'jump' ? me.to.z : me.st === 'sit' ? me.on.z : me.z) - cz, going = mode === 'chase' && !rest && (moved || t - me.t0 > 4); if (rest && me.st === 'sit' && t - me.t0 > 3) rest = false; if (going && !over) chase += dt;
        // the camera: as fast as the stream, quicker when he is far ahead, a touch slower when he is almost off the screen
        let to = going ? pace() : 0; to += clamp((r - 2.6) * 1.2, 0, 1.3); to *= mix(.88, 1, clamp((r + .9) / 1.2)); if (me.st === 'swim' || me.st === 'fall') to *= .38; boost += ((me.st === 'ride' ? 1 : me.st === 'jump' && me.high ? .8 : 0) - boost) * Math.min(1, dt * 7); if (me.st === 'ride') to = Math.max(to, me.rush + (me.z - cz - 2.7) * 2.2); if (me.st === 'jump' && me.high) to = Math.max(to, (me.to.z - 3.1 - cz) / Math.max(.14, me.d - (t - me.t0))); if (over) to *= .35; v += (to - v) * Math.min(1, dt * 5); cz += v * dt; more();
        if (soon && me.st === 'sit' && !over && soon.z <= cz + AHEAD) { const p = soon; soon = null; if (p !== me.on && !p.broke && dist(me.on, p) <= REACH) { jumpTo(p); rest = false; } }
        if (me.st === 'ride') riding(dt); if (me.st === 'jump' && me.high && !calm && Math.random() < dt * 60) { const [u, w, h, s] = where(); bits.push({ x: u + rnd(-5, 5), y: w, h: h + rnd(0, 12) * s, vx: rnd(-14, 14), vy: 0, vh: rnd(-10, 30), g: 60, t: rnd(.4, .8), c: pick(ROSE), w: 2 }); } if (big && (big.t += dt) > 1.1) big = null;
        if (me.st === 'jump' && t - me.t0 >= me.d) land(); else if (me.st === 'fall' && t - me.t0 >= me.d) wet(); else if (me.st === 'swim') { if (!me.up && t - me.t0 > .35) { me.up = true; ripple(me.X, me.z, 4, 26, .6); } if (!over && t - me.t0 > .8) climb(); }
        W_ = way(cz); S_ = slope(cz); camX += ((me.st === 'ride' ? me.X : me.st === 'jump' ? me.to.X : me.on.X ?? 0) * .22 - camX) * Math.min(1, dt * 4); frogs(dt); life(dt);
        if (me.wet > 0 && me.st === 'sit' && Math.random() < dt * 40) { const [u, w] = where(); burst(1, u, w, 40, 60, DROP, { h: rnd(6, 24) }); }
        // off the bottom of the screen: the frog is gone
        const low = (me.st === 'sit' ? me.on.z : me.z) - cz; hurry = mode === 'chase' && me.st === 'sit' && low < -.25 && !over ? hurry + dt : 0;
        if (over) { over -= dt; if (over <= 0) { a.end(Math.floor(chase), lost); return; } } else if (mode === 'chase' && me.st !== 'jump' && low < -1.02) { stop('Too slow! The frog got away.', 'Too slow! The frog got away', 1.5); if (me.st === 'sit') { me.z = me.on.z; me.X = me.on.X; wet(); } T.under(false); }
        for (const p of bits) { p.t -= dt; p.vh -= p.g * dt; p.h += p.vh * dt; p.x += p.vx * dt; p.y += p.vy * dt + v * dt * 9; if (p.h < 0) p.t = 0; } bits = bits.filter(p => p.t > 0); for (const q of rings) { q.t += dt; q.r += q.s * dt; q.s *= 1 - dt * 1.5; } rings = rings.filter(q => q.t < q.d); for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < p.d);
      }

      // ---- drawing: the ground
      const TILE = new Uint8Array(4096); { let r = 7; const R = n => (r = (r * 1103515245 + 12345) & 0x7fffffff, (r >> 8) % n); for (let i = 0; i < 78; i++) { const y = R(64), x0 = R(64), n = 3 + R(9); for (let k = 0; k < n; k++) TILE[y * 64 + (x0 + k & 63)] = 2; if (n > 7) for (let k = 2; k < n - 3; k++) TILE[(y + 1 & 63) * 64 + (x0 + k & 63)] = 2; } for (let i = 0; i < 62; i++) { const y = R(64), x0 = R(64), n = 2 + R(8); for (let k = 0; k < n; k++) TILE[y * 64 + (x0 + k & 63)] = 1; if (n > 6) TILE[(y + 63 & 63) * 64 + (x0 + n & 63)] = TILE[(y + 63 & 63) * 64 + (x0 + n + 1 & 63)] = 1; } }
      const pack = (r, g, b) => (0xff000000 | clamp(Math.round(b), 0, 255) << 16 | clamp(Math.round(g), 0, 255) << 8 | clamp(Math.round(r), 0, 255)) >>> 0;
      function land_(P) { let o = LAND.get(P); if (o) return o; const d = pic('g-grass').getContext('2d').getImageData(0, 0, 64, 64).data; o = { g: new Uint32Array(4096), d: new Uint32Array(4096) }; for (let i = 0; i < 4096; i++) for (const [q, k] of [['g', 1], ['d', .74]]) o[q][i] = pack(d[i * 4] * P.grass[0] * k, d[i * 4 + 1] * P.grass[1] * k, d[i * 4 + 2] * P.grass[2] * k); o.sand = pack(202 * P.grass[0] + 20, 172 * P.grass[0] + 18, 118 * P.grass[0] + 16); o.sand2 = pack(178 * P.grass[0] + 18, 148 * P.grass[0] + 16, 100 * P.grass[0] + 14); o.wet = pack(104 * P.grass[0] + 16, 84 * P.grass[0] + 14, 58 * P.grass[0] + 16); LAND.set(P, o); return o; }
      function layout() {
        const m = g.getTransform(); k_ = m.a; const w = g.canvas.width, h = g.canvas.height, oy = Math.round(m.f), vh = Math.round(a.H * m.a); if (w === PW && h === PH && oy === OY && vh === VH) return; PW = w; PH = h; OY = oy; VH = vh; { const K = PW / 130; if (K !== KX) { KX = K; todoW = null; } } HZ = OY + Math.round(VH * .17); YH = OY + Math.round(VH * .75); HB = HZ + Math.round((YH - HZ) * .168);
        buf = make_(PW, PH); x = buf.getContext('2d'); x.imageSmoothingEnabled = false; looks = new Map(); const n = PH - HB; img = x.createImageData(PW, n); px32 = new Uint32Array(img.data.buffer);
        // the colours of the water, row by row, for each place: plain, light mark, dark mark, and in the shade of the bank
        for (const P of PLACES) { const q = [0, 1, 2, 3].map(() => new Uint32Array(n * 4)), D = P.water; for (let y = 0; y < n; y++) { const e = clamp((y + HB - HZ) / (YH - HZ) * 1.25 - .15, 0, 1.6) / 1.6 * 3, i = Math.min(2, Math.floor(e)), c = [0, 1, 2].map(j => mix(D[i][j], D[i + 1][j], e - i)); for (let u = 0; u < 4; u++) { const d = (BAYER[(y & 3) * 4 + u] / 16 - .5) * 10, z = (k, add = 0) => pack(...c.map(o => Math.round((o * k + add + d) / 9) * 9)); q[0][y * 4 + u] = z(1); q[1][y * 4 + u] = z(1, 30); q[2][y * 4 + u] = z(.86); q[3][y * 4 + u] = z(.68); } } looks.set(P, q); land_(P); backOf(P); } mask = make_(PW, HB + 3); for (let i = 0; i <= 16; i++) net(i);
      }
      const MIXED = [0, 1, 2, 3].map(() => new Uint32Array(4)), melt = (a, b, k) => { const q = Math.round(k * 32), p = 32 - q; return (0xff000000 | ((a >> 16 & 255) * p + (b >> 16 & 255) * q >> 5) << 16 | ((a >> 8 & 255) * p + (b >> 8 & 255) * q >> 5) << 8 | ((a & 255) * p + (b & 255) * q >> 5)) >>> 0; };
      function ground(now) {
        const n = PH - HB;
        for (let y = 0; y < n; y++) {
          const s = (y + HB - HZ) / (YH - HZ), z = cz + C / s - C, i0 = y * PW, lod = Math.max(0, Math.round(-2 * Math.log2(Math.min(1, s)))), tg = Math.floor(z * 34 / 2 ** lod) + lod * 23 & 63, tw = Math.floor((z + now * .45) * 34 / 2 ** lod) + lod * 23 & 63;
          // from one place to the next: the water melts over, the grass changes square by square
          const P = placeAt(z), near_ = Math.round(z / PLACE) * PLACE, kz = near_ > 0 ? clamp((z - near_) / 12 + .5) : 1, mixing = kz > 0 && kz < 1, A = mixing ? placeAt(near_ - 1) : P, B = mixing ? placeAt(near_ + 1) : P, k16 = mixing ? kz * 16 : 0, LA = land_(A), LB = land_(B), b4 = y * 4; let W = looks.get(P);
          if (mixing) { const q = looks.get(A), o = looks.get(B); for (let j = 0; j < 4; j++) for (let u = 0; u < 4; u++) MIXED[j][u] = melt(q[j][b4 + u], o[j][b4 + u], kz); W = MIXED; }
          const wb = mixing ? 0 : b4, mid = PW / 2 + (bend(z) - camX) * s * KX, L = mid - edge(z, -1) * s * KX, R = mid + edge(z, 1) * s * KX, wob = Math.round(Math.sin(y * .5 + now * 2.1) * 1.2 * s), du = 1 / clamp(s, .4, 1.4) / 1, wetw = Math.max(1, Math.round(2.6 * s)), sand = Math.max(1, Math.round(5 * s)), lip = Math.max(1, Math.round(3 * s)), shade = 15 * s, foam = Math.max(1, Math.round(1.3 * s)), row_ = tw * 64, gr = tg * 64, Lr = Math.round(L), Rr = Math.round(R);
          for (let u = 0; u < PW; u++) {
            const k = u < Lr ? Lr - u : u > Rr ? u - Rr : 0;
            if (k) { const Ld = mixing && BAYER[(y & 3) * 4 + (u & 3)] < k16 ? LB : LA; px32[i0 + u] = k <= wetw ? Ld.wet : k <= wetw + sand ? (u + tg) % 5 ? Ld.sand : Ld.sand2 : k <= wetw + sand + lip ? Ld.d[gr + ((u - mid) * du + 640 & 63)] : Ld.g[gr + ((u - mid) * du + 640 & 63)]; continue; }
            const e = Math.min(u - Lr, Rr - u), b = wb + (u & 3); if (e < foam && (tw * 3 + Math.floor(now * 3)) % 7 < 4) { px32[i0 + u] = W[1][b]; continue; }
            const p = TILE[row_ + ((u - mid) * du + now * (tw & 1 ? 1.4 : -1) + wob + 640 & 63)]; px32[i0 + u] = e < shade && e / shade < .55 + BAYER[(y & 3) * 4 + (u & 3)] / 32 ? p === 1 ? W[2][b] : W[3][b] : W[p][b];
          }
          if (y > 6) for (let j = 0; j < 2; j++) { const h = hash(tw + lod * 64 + j * 91, 3), u = Math.round(mix(L, R, h)); if (hash(tw + j * 17, Math.floor(now * 5 + h * 9)) > .96 && u >= 0 && u < PW) px32[i0 + u] = 0xfff4fff6; }
        }
        x.putImageData(img, 0, HB);
      }
      // far away: a wide picture that turns with the stream
      function backOf(P) { let c = wideB.get(P); if (c) return c; const b = pic(P.back); c = make_(b.width * 2, b.height); const q = c.getContext('2d'); q.drawImage(b, 0, 0); q.translate(b.width * 2, 0); q.scale(-1, 1); q.drawImage(b, 0, 0); wideB.set(P, c); return c; }
      let mask = null, nets = []; const net = n => { let c = nets[n]; if (c && c.width === PW && c.height === HB + 3) return c; c = nets[n] = make_(PW, HB + 3); const e = c.getContext('2d'); for (let y = 0; y < c.height; y++) for (let u = 0; u < PW; u++) if (BAYER[(y & 3) * 4 + (u & 3)] >= n) e.fillRect(u, y, 1, 1); return c; };
      function sky() {
        const one = (P, q) => { const c = backOf(P), y = HB - c.height + 3; q.fillStyle = P.top; q.fillRect(0, 0, PW, HB + 3); let u = Math.round(-S_ * 5 + camX * -.1 - c.width / 4) % c.width; if (u > 0) u -= c.width; for (; u < PW; u += c.width) q.drawImage(c, u, y); }, zz = cz + 13, P = placeAt(zz), k = (zz % PLACE) / 7; one(P, x);
        if (zz > PLACE && k < 1) { const O = placeAt(zz - PLACE); if (O.back !== P.back) { mask ||= make_(PW, HB + 3); if (mask.width !== PW || mask.height !== HB + 3) mask = make_(PW, HB + 3); const q = mask.getContext('2d'); q.globalCompositeOperation = 'source-over'; one(O, q); q.globalCompositeOperation = 'destination-in'; q.drawImage(net(Math.ceil(k * 16)), 0, 0); x.drawImage(mask, 0, 0); } }
      }
      // ---- what stands on the banks. Its number decides what it is, so it never changes
      function stand(n, w, u, y, s, P, flip, tint) { const q = size(w, s); if (u + q / 2 < 0 || u - q / 2 > PW) return; const c = get(n, q, P, tint); x.save(); x.translate(Math.round(u), Math.round(y)); if (flip) x.scale(-1, 1); x.drawImage(c, -(q >> 1), -c.height); x.restore(); }
      function banks() {
        const STEP = .62, i1 = Math.ceil((cz + 25) / STEP), i0 = Math.floor((cz - 2.2) / STEP);
        for (let i = i1; i >= i0; i--) for (const d of [-1, 1]) {
          const z = i * STEP + hash(i, d) * .3, r = z - cz; if (r < -2.4 || r > 25) continue; const P = placeAt(z + (hash(i, d + 30) - .5) * 4), E = edge(z, d), tint = mistOf(P, r), h = hash(i, d + 4), put = (n, w, X, dz = 0) => { const [u, y, s] = at(d * X, z + dz); stand(n, w, u, y + 1, s, 0, hash(i, d + X | 0) < .5, tint); };
          if ((i + (d > 0)) % 2 === 0) { if (hash(i, d + 9) < P.full) { const n = P.trees[Math.floor(h * P.trees.length)], w = BIG[n]; put(n, w, E + 10 + w * .4 + hash(i, d + 5) * 14); } }
          else if (hash(i, d + 11) < P.full) { const n = P.trees[Math.floor(hash(i, d + 12) * P.trees.length)], w = BIG[n]; put(n, w * 1.1, E + 62 + w * .4 + hash(i, d + 13) * 20); }
          const n = P.edge[Math.floor(hash(i, d + 14) * P.edge.length)], m = P.edge[Math.floor(hash(i, d + 15) * P.edge.length)]; put(m, LOW[m] * 1.15, E + 26 + hash(i, d + 16) * 14, .1); if (hash(i, d + 17) < .86) put(n, LOW[n], E + 4 + hash(i, d + 18) * 7, -.1);
        }
      }
      // short lines on the water: they show how fast it goes
      function streaks() { if (calm) return; const i0 = Math.floor(cz / .55), many = boost > .4 ? 5 : 2; x.fillStyle = 'rgba(232,248,255,.42)'; for (let i = i0 + 18; i >= i0 - 1; i--) for (let j = 0; j < many; j++) { if (hash(i, j + 40) < .4) continue; const z = i * .55 + hash(i, j + 41) * .5, X = (hash(i, j + 42) - .5) * 108, [u0, y0, s] = at(X, z), [u1, y1] = at(X, z + .22 + v * .05), n = Math.max(1, Math.round(y0 - y1)), w = s > .75 ? 2 : 1; for (let k = 0; k < n; k++) x.fillRect(Math.round(mix(u0, u1, k / n)), Math.round(y0) - k, w, 1); } }
      const TOPS = { 'koi-top': 18, 'gold-top': 15, 'dark-top': 11 };
      function fishes(now) {
        for (const f of swim) { const [u, y, s] = at(f.X + Math.sin(now * .7 + f.i) * 7, f.z), w = step(TOPS[f.p] * s), c = get(f.p, w, 0, 'rgba(38,112,140,.34)'), h = Math.max(4, Math.round(c.height * .66)), lean = Math.cos(now * .7 + f.i) * .2; for (let j = 0; j < h; j++) { const k = j / h; x.drawImage(c, 0, Math.floor(k * c.height), c.width, 1, Math.round(u - w / 2 - (j - h / 2) * lean + Math.sin(now * 8 + f.i - k * 3.4) * k * w * .24), Math.round(y - h / 2) + j, c.width, 1); } }
      }
      function rarely(now) {
        if (!rare) return; const { k, t: q, d, q: side } = rare, e = q / d; const cross = (n, w, p, flip, bob) => { const [u, y, s] = at(side * mix(-76, 76, p), rare.z + Math.sin(p * 5) * .25); dots(x, u, y, w * .5 * s, 3 * s, 'rgba(232,248,255,.65)', 3, Math.floor(now * 5)); stand(n, w, u, y + 1 + bob, s, 0, flip); };
        if (k === 'ducks') { for (let i = 4; i > 0; i--) { const p = e * 1.5 - .07 - i * .1; if (p > 0 && p < 1) cross('duckling', 19, p, side < 0, Math.sin(now * 9 + i * 2) > .4 ? -1 : 0); } if (e * 1.5 < 1) cross('duck', 38, e * 1.5, side > 0, 0); }
        if (k === 'otter') cross('otter', 46, e, side > 0, Math.sin(now * 2) > .3 ? 1 : 0);
        if (k === 'heron') { const u = side > 0 ? mix(-24, PW + 24, e) : mix(PW + 24, -24, e), y = HB - 14 + Math.sin(now * 1.3) * 3 - e * 14, c = get(Math.floor(now * 3.2) % 2 ? 'heron-up' : 'heron-down', 34); x.save(); x.translate(Math.round(u), Math.round(y)); if (side < 0) x.scale(-1, 1); x.drawImage(c, -17, -c.height >> 1); x.restore(); }
      }
      function light(now) {       // the light of the place lies over everything that is not a pad, the frog or Max
        const zz = cz + 5, P = placeAt(zz), O = zz > PLACE ? placeAt(zz - PLACE) : P, k = clamp((zz % PLACE) / 8), m = P.m.map((q, i) => mix(O.m[i], q, k)), c = P.a.map((q, i) => mix(O.a[i], q, k)); if (Math.min(...m) < 254) { x.globalCompositeOperation = 'multiply'; x.fillStyle = rgb(m); x.fillRect(0, 0, PW, PH); } if (Math.max(...c) > .5) { x.globalCompositeOperation = 'lighter'; x.fillStyle = rgb(c); x.fillRect(0, 0, PW, PH); } x.globalCompositeOperation = 'source-over';
        const night = (P.night ? k : 0) + (O.night && !P.night ? 1 - k : 0); if (night > .5) for (let i = 0; i < 18; i++) { const q = Math.sin(now * (1 + hash(i) * .8) + i * 2); if (q < 0) continue; const u = PW * hash(i, 1) + Math.sin(now * .4 + i) * 9, y = mix(HB - 20, YH, hash(i, 2)) + Math.cos(now * .5 + i * 3) * 6; x.fillStyle = q > .5 ? '#f4ff9a' : '#a9c95a'; x.fillRect(Math.round(u), Math.round(y), q > .8 ? 2 : 1, q > .8 ? 2 : 1); }
        else for (let i = 0; i < 2; i++) { const q = now * (.34 + i * .1) + i * 9, u = PW / 2 + Math.sin(q) * PW * .56 + Math.sin(q * 3.1) * 7, y = mix(HB + 8, YH - 34, .4 + .4 * Math.sin(q * .7 + i * 2)), c = get('fly', i ? 11 : 14), h = Math.floor(now * 22) % 2 ? c.height : Math.round(c.height * .72); x.drawImage(c, Math.round(u - c.width / 2), Math.round(y - h / 2 + Math.sin(now * 5 + i) * 1.5), c.width, h); }
        if (rare?.k === 'star') { const e = rare.t / rare.d, side = rare.q, u = PW * (side > 0 ? .12 + e * .5 : .88 - e * .5), y = OY + (HB - OY) * (.42 + e * .3); for (let i = 0; i < 16; i++) { if (i > 8 && (i & 1)) continue; x.fillStyle = i < 3 ? '#ffffff' : i < 8 ? '#fff3b8' : '#a9b8ea'; x.fillRect(Math.round(u - side * i * 1.6), Math.round(y - i * .75), i < 3 ? 2 : 1, i < 3 ? 2 : 1); } }
        return k > .5 ? P : O;
      }
      // ---- pads, frog, Max
      function pad(p, P, now) {
        if (p.up) return helper(p, P, now); const [u, y0, s0] = at(p.X, p.z); if (y0 > PH + 20) return; let s = s0, dy = 0; const r = p.z - cz; if (r > 15) return; if (r > 12.5 && (Math.floor(now * 24) + p.look & 1)) return; if (p.broke) { const k = (t - p.broke) / .45; if (k >= 1) return; s *= 1 - k * .4; dy = k * 4; }
        const q = p.sq === undefined ? 9 : t - p.sq; if (q < .1) dy += 2; else if (q < .2) dy += 1; else if (Math.sin(now * 2 + p.seed) > .5) dy += 1; const no = p.no ? t - p.no : 9, near = !begun || mode === 'intro' || p === me.on || p === soon || dist(aim(), p) <= REACH && p.z <= cz + AHEAD + .5, w = size(36, s), c = get((p.broken ? 'broken' : 'pad') + p.look, w, P, near ? 0 : DIM), X = Math.round(u - w / 2 + (no < .3 ? Math.sin(no * 60) * 2 : 0)), Y = Math.round(y0 - c.height / 2 + dy);
        oval(x, u, y0 + 3 * s + dy, w * .5, c.height * .46, 'rgba(8,36,50,.36)'); x.drawImage(c, X, Y);
        if (p.broken && r < 6) for (let i = 0; i < 2; i++) { const k = (now * .9 + i * .5 + p.seed) % 1; x.fillStyle = 'rgba(232,248,255,.8)'; x.fillRect(Math.round(u + (i ? 5 : -1) * s), Math.round(y0 - k * 7), k > .8 ? 2 : 1, 1); }
      }
      const near_ = p => p === soon || dist(aim(), p) <= REACH && p.z <= cz + AHEAD + .5;
      function put(n, w, u, y, P, tint, flat = .5, kx = 1, ky = 1) { const c = get(n, w, P, tint), W2 = Math.round(c.width * kx), H2 = Math.round(c.height * ky); x.drawImage(c, Math.round(u - W2 / 2), Math.round(y - H2 * flat), W2, H2); return c; }
      function helper(p, P, now) {       // a closed bud on a pad, or the back of a sleeping turtle. When he can reach it, it wakes a little and glints
        const [u, y0, s] = at(p.X, p.z), r = p.z - cz; if (y0 > PH + 20 || r > 15 || r > 12.5 && (Math.floor(now * 24) & 1)) return; const on = near_(p) && begun, dy = Math.sin(now * 2 + p.seed) > .5 ? 1 : 0, y = y0 + dy, tint = on ? 0 : ASLEEP;
        if (p.up === 'lotus') {
          const q = p.open === undefined ? -1 : t - p.open, c = put('pad1', size(36, s), u, y, P, on ? 0 : DIM); oval(x, u, y, 10 * s, 3 * s, 'rgba(8,40,30,.35)');
          if (q < 0) put(on ? 'half' : 'bud', size(on ? HELP.half : HELP.bud, s), u, y + 4 * s, P, tint, 1, 1, on && Math.sin(now * 7) > 0 ? 1.06 : 1); else { const k = Math.min(1, q / .12); put('lotus', size(HELP.lotus, s), u, y + 6 * s, P, 0, .72, .7 + .3 * k, q < .06 ? .6 : q < .16 ? 1.25 : q < .26 ? .9 : 1); }
        } else { oval(x, u, y + 4 * s, 23 * s, 7 * s, 'rgba(8,36,50,.36)'); if (on && Math.sin(now * 2.4 + p.seed) > -.2) put('turtle-b', size(HELP['turtle-b'], s), u, y + 8 * s, P, 0, .86); else put('shell', size(HELP.shell, s), u, y + 8 * s, P, tint, .9); dots(x, u, y + 5 * s, 25 * s, 8 * s, 'rgba(232,248,255,.6)', 3, Math.floor(now * 4)); }
        if (p.open !== undefined || r > 9) return; for (let i = 0; i < 3; i++) { const k = (now * .8 + i / 3 + p.seed) % 1, e = i * 2.1 + p.seed, a_ = Math.round(u + Math.cos(e) * 17 * s), b_ = Math.round(y - (8 + k * 20) * s), w = k > .25 && k < .7 && s > .5 ? 1 : 0; x.fillStyle = '#fff6b8'; x.fillRect(a_, b_, 1, 1); if (w) { x.fillRect(a_ - 1, b_, 3, 1); x.fillRect(a_, b_ - 1, 1, 3); } }
      }
      function turtle(u, y, s, P, now) { const f = Math.floor(now * 9) % 2 ? 'turtle-a' : 'turtle-b'; oval(x, u, y + 3 * s, 27 * s, 8 * s, 'rgba(232,248,255,.42)'); oval(x, u, y + 2 * s, 24 * s, 7 * s, 'rgba(8,36,50,.4)'); put(f, size(HELP[f], s), u, y + 8 * s, P, 0, .86); for (const d of [-1, 1]) for (let i = 0; i < 34; i++) { const k = i / 34, f = Math.floor(now * 30); if (hash(i + f, d + 3) < k * .8) continue; x.fillStyle = (i + f) % 3 ? '#d8f2fb' : '#ffffff'; x.fillRect(Math.round(u + d * (21 + i * 1.5 + hash(i + f, 8) * 5) * s), Math.round(y + (3 + i * 3.6) * s), k < .5 ? 2 : 1, k < .7 ? 2 : 1); if (i < 20 && hash(i + f, d + 6) < .5) x.fillRect(Math.round(u + d * hash(i + f, 9) * 15 * s), Math.round(y + (10 + i * 4) * s), 2, 1); } }
      // speed lines, as in the forest run, out of the far end of the stream
      function rush(now) { if (calm || boost < .15) return; const cx = PW / 2, cy = HB + 4, n = Math.round(34 * boost); x.fillStyle = `rgba(255,253,242,${(.72 * boost).toFixed(2)})`; for (let i = 0; i < n; i++) { const an = i * 2.399 + .4, k = (now * (1.7 + i % 4 * .3) + i * .37) % 1, r0 = 46 + k * k * 130, m = Math.round(8 + k * 26), w = k > .5 ? 2 : 1, c = Math.cos(an), q = Math.sin(an); if (Math.abs(c) < .42) continue; for (let j = 0; j < m; j++) x.fillRect(Math.round(cx + c * (r0 + j)), Math.round(cy + q * (r0 + j) * 1.5), w, w); } }
      function frog_(P) {
        const [u, y, h, s, z] = where(frog); if (z - cz > 15) return; let n = frog.face, flip = false; if (frog.st === 'jump') { n = 'f-leap'; flip = frog.to.X < frog.from.X; } const w = size(35, s), c = get(n, w, P); oval(x, u, y, w * .36, 2.4 * s, 'rgba(10,40,40,.35)'); const bob = frog.st === 'sit' && (frog.face === 'f-laugh' || frog.face === 'f-tongue') ? Math.floor(t * 9) % 2 : 0; x.save(); x.translate(Math.round(u), Math.round(y - h + 2 * s - bob)); if (flip) x.scale(-1, 1); x.drawImage(c, -(w >> 1), -c.height); x.restore();
      }
      function dog(pose, u, y, s, P, o = {}) {
        const n = a.dogName(pose), c0 = a.img(n, 0, 'hot'), big = clamp(.42 + .62 * s, .68, me.high ? 1.3 : 1), c = get('dog-' + n, Math.max(4, Math.round(c0.width * big)), P, 0, c0), w = Math.round(c.width * (o.kx || 1)), h = Math.round(c.height * (o.ky || 1)), show = o.show ? Math.round(o.show * big) : h;
        a.both(n, q => { if (q !== g) return; x.save(); x.translate(Math.round(u), Math.round(y)); if (o.flip) x.scale(-1, 1); x.drawImage(c, 0, 0, c.width, c.height * show / h, -(w >> 1), -show, w, show); x.restore(); });
      }
      function max(P, now) {
        const [u, y, h, s] = where();
        if (dive) { const q = (t - dive.t) / .5; if (q >= 1) dive = null; else { const [a_, b_, z_] = at(dive.X, dive.z), c = get('shell', size(44, z_), P), m = Math.round(c.height * (1 - q)); if (m > 0) x.drawImage(c, 0, 0, c.width, m, Math.round(a_ - c.width / 2), Math.round(b_ + 6 * z_ - m), c.width, m); } }
        if (me.st === 'ride') { turtle(u, y, s, P, now); return dog('sit-back', u, y - h, s, P, { kx: me.sq < .06 ? 1.2 : 1, ky: me.sq < .06 ? .82 : 1 }); }
        if (me.st === 'jump' || me.st === 'fall') { oval(x, u, y, (8 - h * .12) * s, 3 * s, 'rgba(10,40,50,.35)'); return dog(me.side ? 'jump-back3' : 'jump-back', u, y - h, me.high ? s * (1 + h / (me.high * s) * .7) : s, P, { flip: me.side > 0, ky: h > 9 ? 1.06 : 1 }); }
        if (me.st === 'swim') { if (!me.up) { oval(x, u, y, 9 * s, 4 * s, 'rgba(232,248,255,.5)'); return; } const p = Math.floor(now * 6) % 2, d = Math.round(Math.sin(now * 5)); oval(x, u, y, 12 * s, 4 * s, 'rgba(10,44,70,.4)'); dog(p ? 'walk1-back' : 'walk2-back', u, y + d, s, P, { show: 16 }); x.fillStyle = '#f2fbff'; for (let i = -9; i <= 9; i++) if ((i + p + 20) % 3) x.fillRect(Math.round(u) + i, Math.round(y + d + (Math.abs(i) > 6 ? -1 : 0)), 1, 1); return; }
        oval(x, u, y, 9 * s, 3 * s, 'rgba(14,50,30,.36)'); const wob = me.wet > 0, sq = me.sq < .05 ? [1.2, .82] : me.sq < .1 ? [.94, 1.06] : [1, 1], pose = me.on.stage ? me.saw === 2 || begun && t - t0_ > .95 ? 'stand-back' : 'sit-back' : t - (me.on.sq ?? -9) > .9 ? 'sit-back' : 'stand-back'; dog(pose, u + (wob ? Math.round(Math.sin(now * 46) * 1.4) : 0), y + 1, s, P, { kx: sq[0], ky: sq[1] });
      }
      function draw() {
        layout(); warm(begun ? 1.5 : 6); const now = performance.now() / 1000; W_ = way(cz); S_ = slope(cz); x.setTransform(1, 0, 0, 1, 0, 0); sky(); ground(now); fishes(now); streaks(); banks(); rarely(now); const P = light(now);
        for (const f of leaps) { if (t < f.t0) continue; const [u, y, s, h, p] = leap(f), c = get(f.p, size(28, s), P); oval(x, u, y, 7 * s, 2 * s, 'rgba(8,40,66,.3)'); x.save(); x.translate(Math.round(u), Math.round(y - h)); if (f.q < 0) x.scale(-1, 1); if (p > .5) x.rotate(Math.PI / 2); x.drawImage(c, -(c.width >> 1), -(c.height >> 1)); x.restore(); }
        for (const q of rings) { const [u, y, s] = at(q.X, q.z); dots(x, u, y, q.r * s, q.r * .5 * s, '#d8f2fb', q.t / q.d < .5 ? 3 : 2); }
        if (cz < 3) { const [u, y, s] = at(0, STAGE.z), c = get('stage', size(78, s), P); x.drawImage(c, Math.round(u - c.width / 2), Math.round(y - 7 * s)); }
        const V = pads.filter(p => p.z > cz - 2), fz = where(frog)[4]; let done = false; for (let i = V.length - 1; i >= 0; i--) { if (!done && V[i].z < fz - .7) { frog_(P); done = true; } pad(V[i], P, now); } if (!done) frog_(P);
        rush(now); max(P, now); for (const p of bits) { x.fillStyle = p.c; x.fillRect(Math.round(p.x), Math.round(p.y - p.h), p.w, p.w); }
        if (begun && mode === 'chase' && !over && (jumps < 3 || !used) && me.st === 'sit') { const n = pads.find(p => p.up && near_(p)) || jumps < 3 && pads.filter(p => p.i !== undefined && p.z > me.on.z + .3 && dist(me.on, p) <= REACH)[0]; if (n) { const [u, y, s] = at(n.X, n.z); hand(x, u + 5, y - 2 + Math.round(Math.abs(Math.sin(now * 6)) * 3), Math.sin(now * 6) > 0); } }
        const sx = shake && !calm ? Math.round(Math.sin(shake * 90) * shake * 9) : 0, sy = shake && !calm ? Math.round(Math.cos(shake * 70) * shake * 8) : 0; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(buf, 0, 0); if (sx || sy) g.drawImage(buf, sx, sy); g.restore();
        if (!begun) return; for (const p of pops) a.text(p.w, p.x, p.y - p.t * 26, p.t < .08 ? 30 : 25, p.c); if (big) { const q = big.t, z = q < .08 ? 30 + q * 400 : q < .16 ? 62 - (q - .08) * 150 : 50; if (q < .85 || Math.floor(q * 24) % 2) a.text(big.w, a.W / 2, a.H * .66, Math.round(z), '#ffe27a'); } if (mode === 'chase') { a.lives(hearts, HEARTS); a.score(Math.floor(chase)); a.text('seconds', a.W / 2, 58, 17); if (hurry && Math.floor(now * 7) % 2) a.text('Hurry!', a.W / 2, a.H * .62, 34, '#c00'); }
      }
      return {
        get state() { return { t, boost, used, hearts, rest, phase: 'play', mode, score: Math.floor(chase), time: Math.floor(chase), jumps, falls, row: best, me, frog, pads, route, cz, v, over, reach: REACH, screen: p => { const [u, y] = at(p.X, p.z); return { x: u / k_, y: (y - OY) / k_ }; } }; },
        show,      // one of the rare things, now: ducks, otter, heron, star
        update, draw, down(p) { fingers++; tap(p); }, up() { fingers = Math.max(0, fingers - 1); }, move() {},
        // arrow keys: to the left, straight on, to the right
        swipe(d) { if (fingers || mode !== 'chase' || d === 'down') return; const from = aim(), F = pads.filter(p => p.z > from.z + .25 && !p.broken && dist(from, p) <= REACH); if (!F.length) return; F.sort((p, q) => d === 'left' ? p.X - q.X : d === 'right' ? q.X - p.X : q.z - p.z); const [u, y] = at(F[0].X, F[0].z); tap({ x: u / k_, y: (y - OY) / k_ }); },
      };
    },
  });
})();
