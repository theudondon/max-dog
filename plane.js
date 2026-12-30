// Airports and planes (note, 30 Dec 2026). By the town a small airport with two passenger planes; by the farm, on the savanna and in the snow one runway with a propeller plane.
// Tap a plane: he gets in, it takes off by itself, and then you steer as always. It never stands still: left alone it goes slowly on. Tap it again: he jumps out with a parachute, and that goes when he touches the ground.
// Round 2 (his notes, same day): the planes lean, loop and roll freely (rank below -20 carries the lean, see code()), fly much higher, take off to the open side (f: -1), stay with you out to the whole globe, and he falls faster.
// Everything is made of small blocks, as the ships (ships.js). A model: x to the nose, y to its right, z up. Saved: S.adv.plane = 1 (has flown once).
const Plane = window.Plane = (() => {
  const R = 8000, RAD = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v)), ease = t => t * t * (3 - 2 * t), r = (a, b) => a + Math.random() * (b - a), arc = a => Math.atan2(Math.sin(a), Math.cos(a));
  const nrm = v => { const l = Math.hypot(...v); return v.map(q => q / l); };

  /* ---------- the airports ---------- */
  // at: latitude, longitude. g: which way the runway goes, from east to north. h: the ground there. All of it is flat, free land (looked up in the data of the globe)
  const SITES = {
    airport: { n: 'Airport', at: [28.5, 25.86], g: -15, h: 34.2, big: 1, look: 'town', f: -1 },
    field1: { n: 'Farm airfield', at: [-25.5, 33], g: 0, h: 10.9, look: 'farm', p: 'red' },
    field2: { n: 'Savanna airfield', at: [-25.94, 108.72], g: -30, h: 14, look: 'dry', p: 'yellow' },
    field3: { n: 'Snow airfield', at: [81.42, 16.81], g: 0, h: 57.5, look: 'snow', p: 'blue' },
  };
  for (const s of Object.values(SITES)) { const [a, o] = s.at.map(q => q * RAD), d = s.d = [Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)], e = nrm([d[2], 0, -d[0]]), n = [d[1] * e[2] - d[2] * e[1], d[2] * e[0] - d[0] * e[2], d[0] * e[1] - d[1] * e[0]], c = Math.cos(s.g * RAD), q = Math.sin(s.g * RAD); s.X = e.map((v, i) => v * c + n[i] * q); s.Y = e.map((v, i) => -v * q + n[i] * c); }
  // u steps along the runway, v steps across it
  const spot = (s, u, v) => nrm(s.d.map((q, i) => q + (s.X[i] * u + s.Y[i] * v) / R)), local = (s, d) => { const q = d.map((v, i) => (v - s.d[i]) * R); return [0, 1].map(j => q.reduce((a, v, i) => a + v * (j ? s.Y : s.X)[i], 0)); };
  // what stands there, for the globe: [model, x, y, z, height, size, rank, 0, turn, 1]
  const STILL = []; for (const s of Object.values(SITES)) { const add = (k, u, v, size = 1, dh = 0, rank = 1) => STILL.push([k, ...spot(s, u * (s.f || 1), v), s.h + dh, size, rank, 0, s.g * RAD, 1]);
    if (s.big) { for (const u of [-225, -75, 75, 225]) add('air-run-town', u, -75, 2, -6.4); add('air-apron', -85, 22, 2, -6.5); add('air-apron', 115, 22, 2, -6.5); add('air-term', -20, 112, 1.6); for (const u of [-75, -20, 35]) add('air-wall', u, 112, 60 / 32); add('air-tower', 108, 108, 1.6); add('air-hangar', 190, 100, 1.7); add('air-sock', 250, -20, 1.2); add('air-sock', -285, -20, 1.2); }
    else { for (const u of [-150, 0, 150]) add('air-run-' + s.look, u, 0, 2, -6.4); add('air-hut-' + s.look, -120, 82, 1.6); add('air-sock', -40, 58, 1.2); }
  }
  // trees and bushes that grow where the airport is now
  const free = q => Object.values(SITES).some(s => { if (q[1] * s.d[0] + q[2] * s.d[1] + q[3] * s.d[2] < .9965) return false; const [u, v] = local(s, [q[1], q[2], q[3]]); return s.big ? Math.abs(u) < 325 && v > -540 && v < 175 : Math.abs(u) < 245 && v > -250 && v < 125; });

  /* ---------- the models ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  function model(W, D, H, make, bend, up = 0) {
    const pal = [], no = new Map(), M = new Map(), HH = H + up, col = h => { if (!no.has(h)) { no.set(h, pal.length); pal.push(hex(h)); } return no.get(h); };
    const put = (x, y, z, h) => { x = Math.round(x); y = Math.round(y); z = Math.round(z + (bend ? bend(x, y) : 0)); if (x >= 0 && y >= 0 && z >= 0 && x < W && y < D && z < HH) M.set(x + (y + z * D) * W, col(h)); }, box = (x0, y0, z0, x1, y1, z1, h) => { for (let x = x0; x <= x1; x++) for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) put(x, y, z, typeof h === 'function' ? h(x, y, z) : h); };
    make(put, box); const i = Uint32Array.from([...M.keys()].sort((a, b) => a - b)), c = Uint8Array.from(i, k => M.get(k)); return { w: W, d: D, h: HH, dx: 0, dz: 0, pal, i, c };
  }
  const PROP = { red: ['#d8433f', '#b52f33', '#fff3d8', '#ffd23c'], yellow: ['#f0b02e', '#d29120', '#fff3d8', '#3a2415'], blue: ['#4f8fd0', '#3a70ad', '#ffffff', '#e8543f'] };
  function prop(k, turn) {
    const [a, b, w, s] = PROP[k], W = 52, D = 58, cx = 25, cy = 28.5, dark = '#2b2a30', wood = '#8a5a34', skis = k === 'blue';
    return model(W, D, 26, (put, box) => {
      const wide = x => x > 40 ? 6.2 - (x - 40) * .12 : x > 24 ? 6.4 : 6.4 - (24 - x) * .21;
      for (let x = 2; x <= 47; x++) { const q = wide(x), z0 = 10 + (x < 24 ? (24 - x) * .1 : 0); for (let y = 0; y < D; y++) for (let z = 0; z < 24; z++) { const u = Math.abs(y - cy) / q, v = Math.abs(z - z0) / (q * .92), l = u ** 2.6 + v ** 2.6; if (l > 1) continue; const hole = x > 17 && x < 31 && Math.abs(y - cy) < 4.8 && z > z0 - 1; if (hole) continue; put(x, y, z, x > 44 ? dark : x > 41 ? s : z < z0 - 3 ? b : Math.abs(z - z0) < 1.2 ? w : a); } }
      box(17, 24, 15, 17, 33, 17, b); box(31, 24, 15, 31, 33, 19, '#bfe6f2');   // behind him, and the small window in front of him
      box(26, 1, 7, 38, 56, 8, (x, y) => y < 6 || y > 51 ? s : (y + 1) % 9 < 1 ? b : a); box(28, 0, 7, 36, 57, 8, (x, y) => y < 6 || y > 51 ? s : a);
      box(2, 16, 12, 9, 41, 13, (x, y) => y < 19 || y > 38 ? s : a); for (let z = 13; z < 24; z++) box(1 + Math.round((z - 13) * .2), 28, z, 9 - Math.round((z - 13) * .35), 29, z, z > 19 ? s : a);
      for (const y of skis ? [20, 36] : [19, 37]) { box(33, y, 3, 34, y + 1, 7, dark); if (skis) { box(24, y - 1, 1, 42, y + 2, 2, wood); box(43, y - 1, 2, 44, y + 2, 3, wood); } else box(31, y, 0, 36, y + 1, 4, (x, y_, z) => (x === 31 || x === 36) && (z === 0 || z === 4) ? '#5b5a63' : dark); }
      box(48, 27, 9, 50, 30, 12, s); if (turn) for (let q = -11; q <= 11; q++) { put(49, cy + q, 10.5 + (turn > 1 ? q * .5 : -q * .9), wood); put(49, cy + q * .5, 10.5 + (turn > 1 ? -q : q), wood); put(49, cy + q, 11.5 + (turn > 1 ? q * .5 : -q * .9), wood); } else { box(49, 28, 0, 49, 29, 21, wood); }
    });
  }
  const JET = { sun: ['#f09a1c', '#ffd23c'], sea: ['#2f7fae', '#74c0d0'] };
  function jet(k) {
    const [a, b] = JET[k], W = 72, D = 66, cx = 36, cy = 32.5, w = '#f7f4ea', w2 = '#dcdccf', dark = '#2b2a30', glass = '#5a86a8', grey = '#9a9ca6';
    return model(W, D, 32, (put, box) => {
      const wide = x => x > 60 ? 6.6 * Math.sqrt(Math.max(0, 1 - ((x - 60) / 11.5) ** 2)) : x > 18 ? 6.6 : 2 + 4.6 * (x / 18), mid = x => 11 + (x < 18 ? (18 - x) * .16 : 0);
      for (let x = 1; x < 72; x++) { const q = wide(x), z0 = mid(x); for (let y = 0; y < D; y++) for (let z = 0; z < 26; z++) { const l = Math.hypot(y - cy, z - z0); if (l > q || q < .5) continue; const door = x > 51 && x < 58 && Math.abs(y - cy) > 3 && z > z0 - 4 && z < z0 + 4; const side = Math.abs(y - cy) > q - 2.4; put(x, y, z, x > 62 && x < 67 && z > z0 + 1.4 ? glass : door ? (x === 52 || x === 57 || z > z0 + 3 ? grey : x > 53 && x < 56 && z > z0 + .5 ? glass : a) : side && z === Math.round(z0) + 1 && x > 16 && x < 60 && x % 4 < 2 ? glass : z < z0 - 2.6 ? w2 : Math.abs(z - (z0 - 1.5)) < 1 ? a : w); } }
      for (const s of [-1, 1]) for (let q = 5; q < 33; q++) { const x0 = 44 - q * .62, l = 15 - q * .3; for (let x = 0; x < l; x++) for (const z of [8, 9]) put(x0 - x, cy + s * q, z + q * .06, q > 28 ? a : x > l - 3 ? grey : w2); }
      for (const s of [-1, 1]) for (let x = 0; x < 11; x++) for (let y = -3; y < 4; y++) for (let z = -3; z < 4; z++) if (Math.hypot(y, z) < 3.2) put(33 + x, cy + s * 16 + y, 5.5 + z, x > 9 ? Math.hypot(y, z) < 2 ? dark : grey : x > 7 ? w : a);
      for (const s of [-1, 1]) for (let q = 2; q < 14; q++) for (let x = 0; x < 9 - q * .3; x++) put(11 - q * .5 - x + 2, cy + s * q, 14, q > 11 ? a : w2);
      for (let z = 14; z < 31; z++) for (let x = 0; x < 13 - (z - 14) * .35; x++) for (const y of [32, 33]) put(14 - (z - 14) * .55 - x, y, z, z > 21 && z < 26 ? b : a);
      { box(58, 32, 1, 59, 33, 6, grey); box(57, 32, 0, 60, 33, 2, dark); for (const y of [25, 39]) { box(34, y, 1, 35, y + 1, 6, grey); box(33, y, 0, 36, y + 1, 2, dark); } }
    });
  }
  const GROUND = { town: ['#6d727c', '#666b75', '#f4f1e4'], farm: ['#b98a55', '#a87a48', '#fff3d8'], dry: ['#c98f55', '#b97f48', '#fff3d8'], snow: ['#c9dbe6', '#bdd1de', '#d8433f'] };
  const run = k => { const [a, b, w] = GROUND[k], q = k === 'town'; return model(76, 36, 4, (put, box) => { box(0, 0, 0, 75, 35, 3, (x, y) => (x * 7 + y * 13 + (x * y >> 3)) % 11 < 2 ? b : a); if (q) { box(0, 1, 3, 75, 1, 3, w); box(0, 34, 3, 75, 34, 3, w); } else for (let x = 4; x < 76; x += 17) for (const y of [1, 33]) box(x, y, 3, x + 2, y + 1, 3, w); for (let x = 5; x < 72; x += 19) box(x, 17, 3, x + 10, 18, 3, w); }); };
  const apron = () => model(102, 46, 4, (put, box) => { box(0, 0, 0, 101, 45, 3, (x, y) => x % 17 === 0 || y % 15 === 0 ? '#8b9099' : '#989da6'); for (let y = 6; y < 46; y++) for (const x of [2, 50]) put(x + 10, y, 3, '#ffd23c'); });
  const term = () => model(100, 34, 30, (put, box) => { const w = '#f3e7cf', w2 = '#e2d2b4', g = '#6fb2cc', g2 = '#a5dbe8', red = '#d8433f';
    box(0, 2, 0, 99, 28, 15, (x, y, z) => y === 28 && z > 2 && z < 12 && x % 10 > 1 ? (x + z) % 9 < 2 ? g2 : g : z < 2 ? w2 : w); box(0, 2, 16, 99, 31, 17, red); box(34, 4, 18, 65, 27, 25, (x, y, z) => y === 27 && z > 18 && z < 24 && x % 8 > 0 ? g : w); box(32, 3, 26, 67, 29, 27, red);
    box(44, 29, 0, 55, 30, 11, (x, y, z) => z > 9 || x === 44 || x === 55 || x === 49 ? '#fff' : g2);   // the doors
    const P = ['.....wwwwwwwww', 'w..........w..', 'ww........ww..', '.wwwwwwwwwwwww', '.....www......', '....www.......', '...www........']; P.forEach((l, j) => [...l].forEach((q, i) => q === 'w' && put(43 + i, 28, 24 - j, '#d8433f')));
  });
  const tower = () => model(26, 26, 58, (put, box) => { box(7, 7, 0, 18, 18, 38, (x, y, z) => z % 12 > 9 ? '#d8433f' : '#f3e7cf'); box(10, 18, 0, 15, 18, 8, '#6b4a30'); box(3, 3, 39, 22, 22, 40, '#e2d2b4'); for (let z = 41; z < 49; z++) { const q = z > 46 ? 1 : 2; box(q + 1, q + 1, z, 24 - q, 24 - q, z, (x, y) => (x + y) % 7 === 0 ? '#dfeef2' : '#6fb2cc'); } box(1, 1, 49, 24, 24, 51, '#d8433f'); box(12, 12, 52, 13, 13, 57, '#5b5a63'); box(12, 12, 57, 13, 13, 57, '#ffd23c'); });
  const shed = (a, b, door) => model(46, 40, 28, (put, box) => { for (let y = 0; y < 40; y++) for (let x = 0; x < 46; x++) { const top = 11 + 14 * Math.sqrt(Math.max(0, 1 - ((x - 22.5) / 23) ** 2)); for (let z = 0; z <= top; z++) { const roof = z > top - 1.6, side = x < 2 || x > 43; if (y === 38 && !roof && x > 6 && x < 39 && z < 17) { put(x, y, z, z % 5 === 0 ? '#3a3640' : door); continue; } if (y > 38) { if (roof) put(x, y, z, b); continue; } if (roof || side || y < 2 || y > 36) put(x, y, z, roof ? (x >> 1) % 4 ? a : b : (x % 6 ? '#e8dcc2' : '#d6c7a6')); } } });
  const sock = () => model(22, 8, 34, (put, box) => { box(3, 3, 0, 4, 4, 32, '#f4f1e4'); for (let x = 5; x < 20; x++) { const q = 3 - (x - 5) * .09; for (let y = 0; y < 8; y++) for (let z = -4; z < 5; z++) if (Math.hypot(y - 3.5, z) <= q) put(x, y, 28 - (x - 5) * .28 + z, (x - 5) % 6 < 3 ? '#f0695a' : '#fff'); } });
  // the shape of a plane on the ground: every other block, so the grass shows through
  const shade = () => model(52, 52, 1, (put, box) => { const p = (x, y) => (x + y) % 2 === 0 && put(x, y, 0, '#2c3a2c'); for (let x = 2; x < 50; x++) for (let y = 23; y < 29; y++) p(x, y); for (let q = 0; q < 25; q++) for (let x = 0; x < 10; x++) for (const s of [-1, 1]) p(33 - q * .3 - x, 25.5 + s * q); for (let q = 0; q < 10; q++) for (let x = 0; x < 6; x++) for (const s of [-1, 1]) p(8 - x, 25.5 + s * q); });
  const dot = () => model(18, 18, 1, put => { for (let x = 0; x < 18; x++) for (let y = 0; y < 18; y++) if ((x + y) % 2 === 0 && Math.hypot(x - 8.5, y - 8.5) < 8.6) put(x, y, 0, '#2c3a2c'); });
  const chute = () => model(48, 48, 42, put => { const c = 23.5; for (let x = 0; x < 48; x++) for (let y = 0; y < 48; y++) for (let z = 22; z < 42; z++) { const u = Math.hypot(x - c, y - c), l = Math.hypot(u, (z - 22) * 1.24); if (l > 23.8 || l < 21.8) continue; const a = Math.floor((Math.atan2(y - c, x - c) / Math.PI + 1) * 5 + .5) % 2; put(x, y, z, a ? '#fff6e0' : '#e8433f'); } for (let i = 0; i < 8; i++) { const a = (i + .5) * Math.PI / 4; for (let q = 0; q <= 23; q += .5) put(c + Math.cos(a) * 22.5 * q / 23, c + Math.sin(a) * 22.5 * q / 23, q, '#fff6e0'); } });
  let made = null; function kinds() {
    if (made) return made; made = {}; for (const k in PROP) for (const n of [0, 1, 2]) made[`prop-${k}-${n}`] = prop(k, n); for (const k in JET) made[`jet-${k}-0`] = jet(k);
    for (const k in GROUND) made['air-run-' + k] = run(k); return Object.assign(made, { 'air-apron': apron(), 'air-term': term(), 'air-tower': tower(), 'air-hangar': shed('#8fa3b5', '#75899c', '#5f7284'), 'air-hut-farm': shed('#d8433f', '#b52f33', '#8a5a34'), 'air-hut-dry': shed('#c9a13b', '#a8842c', '#8a5a34'), 'air-hut-snow': shed('#4f8fd0', '#3a70ad', '#8a5a34'), 'air-sock': sock(), 'air-shade': shade(), 'air-dot': dot(), chute: chute() });
  }
  // how wide things are that he can't walk through. The rest is flat or open
  const WALL = { 'air-wall': 48, 'air-tower': 30, 'air-hangar': 50, 'air-hut-farm': 50, 'air-hut-dry': 50, 'air-hut-snow': 50, 'air-sock': 3 };

  /* ---------- flying ---------- */
  const SIZE = { prop: 1.15, jet: 1.6 }, SEAT = { prop: 1, jet: -20 }, RIM = { prop: 12.5, jet: 7 }, SLOW = 46, HIGH = 250, MID = { prop: 13, jet: 16 }, FALL = 2.3, HEAD = .5;   // SEAT: from the middle of the plane to where he sits. SLOW: steps a second when you leave it alone. HIGH: how high above the ground. MID: the middle of the plane, it turns over round that. FALL: seconds with the parachute
  let G = null, planes = [], going = null, on = null, fall = null, gone = null, t = 0, hum = 0;
  const K = () => Home.kit, calm = () => K().calm.matches || S.calm, beep = (f, l, type = 'sine', v = .04, end) => S.sound !== false && MiniGames.api.beep(f, l, type, v, end), vec = a => new G.V(...a), sz = () => G.dog.sz;
  const angle = (d, to) => { const e = new G.V(d.z, 0, -d.x).normalize(), n = d.clone().cross(e); return Math.atan2(to.dot(n), to.dot(e)); }, dirOf = (d, a) => { const e = new G.V(d.z, 0, -d.x).normalize(), n = d.clone().cross(e); return e.multiplyScalar(Math.cos(a)).addScaledVector(n, Math.sin(a)); };
  const step1 = (d, dir, l) => d.clone().addScaledVector(dir, l / G.R).normalize(), square = () => G.st.T.addScaledVector(G.st.F, -G.st.T.dot(G.st.F)).normalize();
  // how a thing leans, for the globe: nose up (p) and right wing down (r), both all the way round. Below -20 the drawing reads it as that
  const code = (p, r) => { const q = a => Math.round((((a / Math.PI / 2) % 1) + 1) % 1 * 999); return -(20 + q(p) * 1000 + q(r)); };
  function park(p) { p.d = vec(spot(p.s, p.u * (p.s.f || 1), p.v)); p.a = p.s.g * RAD + (p.s.f === -1 ? Math.PI - p.turn * RAD : p.turn * RAD); p.h = p.s.h + .4; p.pi = p.ro = 0; p.spin = 0; }
  function join(g) {
    G = g; going = on = fall = gone = null; planes = []; for (const [k, s] of Object.entries(SITES)) { G.places[k] = { n: s.n, a: s.at[0], o: s.at[1], d: s.d, h: s.h }; if (s.big) planes.push({ k: 'jet', c: 'sun', s, u: -165, v: 22, turn: -90 }, { k: 'jet', c: 'sea', s, u: -40, v: 22, turn: -90 }); else planes.push({ k: 'prop', c: s.p, s, u: -165, v: 0, turn: 0 }); } planes.forEach(park);
  }
  // the globe draws everything bigger far out: a plane in the air stays small there
  const thin = () => { const v = cl((G.st.z - .4) / .6, 0, 1), f = v * v * (3 - 2 * v); return 1 / (1 + 1.4 * f) / (1 + .5 * f); };
  // everything that moves, for the globe
  function things() {
    if (!G) return []; const th = thin(), O = [], put = (k, d, h, size, a, rank = 1) => O.push([k, d.x, d.y, d.z, h, size, rank, 0, a, 1]), s = sz();
    for (const p of planes) { const me = p === on?.p, away = p === gone?.p; put(`${p.k}-${p.c}-${p.k === 'prop' && p.spin ? 1 + (t * 14 & 1) : 0}`, p.d, p.h, SIZE[p.k] * (p.grow || 1) * (me || away ? th : 1), p.a, G.st.z > .7 && !me && !away ? 1 : code(p.pi || 0, p.ro || 0)); if ((me || away) && p.air) put('air-shade', p.d, Math.max(0, G.heightAt(p.d)) + 2, SIZE[p.k] * (p.grow || 1) * th * (p.k === 'jet' ? 1.25 : 1), p.a, -9); }
    if (fall) { if (fall.open) put('chute', fall.at, fall.h + 19 * s, s * .9 * fall.open, t * .25, -12); put('air-dot', G.dog.d, G.heightAt(G.dog.d) + 2, s * .8, 0, -9); } return O;
  }
  // a finger on the glass. In the air every tap belongs to the plane
  function tap(x, y) {
    if (!G) return false; if (on || fall) { if (on?.free && on.t > .8) { const q = G.screen(G.dog.d, (on.p.h - G.heightAt(G.dog.d)) + 8), px = G.px(); if (Math.hypot(q.x - x, q.y - y) < Math.max(58, 52 * SIZE[on.p.k] * sz() * px)) jump(); } return true; }
    if (G.st.z > .6 || G.st.fly) return false; let best = null, m = 1e9; for (const p of planes) { if (p === gone?.p || G.st.F.dot(p.d) < .97) continue; const q = G.screen(p.d, 12); if (!q.on) continue; const l = Math.hypot(q.x - x, q.y - y); if (l < Math.max(30, 40 * SIZE[p.k] * G.px()) && l < m) { m = l; best = p; } } if (!best) return false; board(best); return true;
  }
  function board(p) { if (Sea.ride) Sea.out(true); window.Mates?.stop(); going = { p, t: 0, l: p.d.distanceTo(G.st.F) * G.R }; if (G.st.z > .36) G.st.zt = .32; beep(620, .09, 'sine', .05, 880); for (let i = 0; i < 2; i++) G.bit('star', r(-10, 10), 28, r(-8, 8), 12, .7); }
  function enter(p) { going = null; on = { p, t: 0, hop: 0, v: 0, free: false, side: dirOf(p.d, p.a).cross(p.d).dot(G.st.F) < 0 ? -1 : 1 }; p.spin = 1; p.air = 0; p.grow = 1; G.st.air = 1; G.acts = false; G.dog.ride = 1.5; G.st.vx = G.st.vy = 0; beep(240, .1, 'triangle', .05, 150); Home.kit.X.did?.('plane'); }
  const seat = p => SEAT[p.k] * SIZE[p.k] * (p.grow || 1);
  // the plane so that his seat is where he is
  const under = (p, dir) => { p.d = step1(G.st.F, dir, seat(p)); };
  // on the ground: out of its place onto the runway, faster and faster, and up
  function roll(dt) {
    const o = on, p = o.p, s = p.s, T0 = .55, T1 = p.k === 'jet' ? 1.9 : 0, q = o.t - T0; let u, v, a; if (q < 0) { u = p.u; v = p.v; a = p.turn * RAD; } else if (q < T1) { const f = (q / T1) ** 1.8, k = 1 - f; u = p.u + 100 * f * f; v = k * k * p.v + (1 - k * k) * -75; a = Math.atan2(-2 * k * (75 + p.v), 200 * f); o.v = 200; } else { o.v = Math.min(430, o.v + (p.k === 'jet' ? 190 : 230) * dt); o.u = (o.u ?? (p.k === 'jet' ? p.u + 100 : p.u)) + o.v * dt; u = o.u; v = p.k === 'jet' ? -75 : 0; a = 0; }
    const at = vec(spot(s, u * (s.f || 1), v)); p.a = (s.f === -1 ? Math.PI - a : a) + s.g * RAD; p.pi = o.u === undefined ? 0 : cl((o.v - 300) / 130, 0, 1) * .16; const dir = dirOf(at, p.a); p.d = at; G.st.F.copy(step1(at, dir, -seat(p))); square(); G.st.vx = G.st.vy = 0; p.h = s.h + .4; o.H = p.h; o.F = G.st.F.clone(); o.dir = dir;
    if (q > 0 && !calm() && Math.random() < dt * 14) G.bit(s.look === 'snow' ? 'dot' : 'grain', r(-14, 14), 1, r(-14, 14), r(8, 20), .5);
    if (o.u !== undefined && o.u > (p.k === 'jet' ? p.u + 330 : 95)) { o.free = true; o.up = 0; o.t = 0; p.air = 1; o.z = Math.max(.2, Math.min(.3, G.st.zt + .1)); G.st.zt = o.z; o.F = G.st.F.clone(); const D = G.dog; o.way = Math.atan2(dir.dot(G.st.T), dir.dot(D.rt)); for (const [i, f] of [[0, 520], [90, 660], [180, 880]]) setTimeout(() => beep(f, .12, 'triangle', .04), i);
      if (S.adv && !S.adv.plane) { S.adv.plane = 1; save(); window.Rank?.news('plane', 'Slide your finger to steer. Tap the plane to jump out.', 1); } }
  }
  // the flips, only on a very sharp turn: [seconds]. half: up and over, and back the way it came. roll: once round itself
  const TURNS = { half: 1.15, roll: .85 };
  function trick(o, k, side) { o.tr = { k, t: 0, side }; o.rest = TURNS[k] + .7; const s = MiniGames.api && [[0, 300], [.12, 420], [.24, 560]]; s?.forEach(([w, f]) => setTimeout(() => on && beep(f, .16, 'triangle', .035, f * 1.5), w * 1e3)); }
  function flight(dt) {
    const o = on, p = o.p, F = G.st.F, D = G.dog, s = sz(), sm = Math.min(s, 6); o.up = Math.min(1, o.up + dt / 2.8); o.rest = Math.max(0, (o.rest || 0) - dt);
    // what your finger did since the last picture turns it. Left alone it goes on the way it looks
    const e = F.clone().sub(o.F).multiplyScalar(G.R), x = e.dot(D.rt), y = e.dot(G.st.T), l = Math.hypot(x, y), fast = l * G.px() / Math.max(dt, .004); let turn = 0;
    if (!o.tr && l > SLOW * s * dt * .35 && l < 60000) { const q = arc(Math.atan2(y, x) - o.way), hand = G.hand.n === 1; 
      // a flip only for a very sharp turn: a finger that goes nearly back the way he came, for a moment and not just a twitch. w0: the way he had before it. Everything else he only leans into
      const w0 = o.sharp ? o.w0 : o.way, big = arc(Math.atan2(y, x) - w0); if (hand && fast > 170 && Math.abs(big) > 2.2) { if (!o.sharp) { o.w0 = o.way; o.gone = 0; } o.sharp = (o.sharp || 0) + dt; o.gone += l * G.px(); } else o.sharp = 0;
      if (hand && o.up > .8 && !o.rest && !calm() && o.sharp > .045 && o.gone > 22) { o.sharp = 0; if (Math.abs(big) > 2.6) { o.way = o.w0; trick(o, 'half', big < 0 ? -1 : 1); } else { trick(o, 'roll', big > 0 ? -1 : 1); o.tr.to = arc(o.w0 + big); } }
      if (o.tr?.k !== 'half') { turn = q * Math.min(1, dt * 5.5); o.way = arc(o.way + turn); } }
    // how it leans: into every turn, nose up while it climbs, and the big turns on top of that
    o.bank = (o.bank || 0) + (turn / Math.max(dt, .004) - (o.bank || 0)) * Math.min(1, dt * 7); let pi = .34 * Math.sin(Math.PI * cl(o.up * 1.05, 0, 1)) + (calm() ? 0 : Math.sin(t * 1.1) * .03), ro = -cl(o.bank * .2, -.8, .8), lift = 0;
    if (o.tr) { const q = o.tr, T = TURNS[q.k]; q.t += dt; if (q.to !== undefined) o.way = arc(o.way + arc(q.to - o.way) * Math.min(1, dt * 5)); const u = Math.min(1, q.t / T); if (q.k === 'half') { if (u < .55) { const v = ease(u / .55); pi = v * Math.PI; ro = 0; lift = (1 - Math.cos(pi)) * 26; } else { if (!q.over) { q.over = 1; o.way = arc(o.way + Math.PI); o.bank = 0; } pi = 0; ro = Math.PI * (1 - ease((u - .55) / .45)) * q.side; lift = 52 * (1 - ease((u - .55) / .45)); } } else { ro += q.side * ease(u) * Math.PI * 2; lift = Math.sin(Math.PI * u) * 14; } if (u >= 1) o.tr = null; }
    p.pi = pi; p.ro = ro;
    o.v += (SLOW * s - o.v) * (1 - Math.exp(-dt * 1.1)); const v = o.v * (o.tr && o.tr.k !== 'roll' ? Math.max(.1, Math.cos(pi)) : 1), dir = D.rt.clone().multiplyScalar(Math.cos(o.way)).addScaledVector(G.st.T, Math.sin(o.way)); dir.addScaledVector(F, -dir.dot(F)).normalize(); F.copy(step1(F, dir, v * dt)); square(); o.F = F.clone(); dir.addScaledVector(F, -dir.dot(F)).normalize(); o.dir = dir;
    const g = G.heightAt(F), far = g + HIGH * sm * ease(o.up); o.H += (far - o.H) * (1 - Math.exp(-dt * (o.up < 1 ? 6 : 2))); o.H = Math.max(o.H, g + 90 * sm * ease(o.up)); o.lift = (o.lift || 0) + (lift * sm - (o.lift || 0)) * Math.min(1, dt * 14); p.h = o.H + o.lift + (calm() ? 0 : Math.sin(t * 1.6) * 1.6 * sm); G.st.alt = o.H - g;
    p.grow = 1 + (s - 1) * ease(o.up); p.a = angle(F, dir); under(p, dir);
  }
  function jump() {
    if (!on?.free) return; const o = on, p = o.p; on = null; if (G.st.z > .32) G.st.zt = .28; gone = { p, t: 0, dir: o.dir.clone(), v: o.v }; fall = { t: 0, h: p.h + RIM[p.k] * sz(), h0: p.h + RIM[p.k] * sz(), open: 0, at: G.dog.d.clone(), way: o.way }; G.st.vx = G.st.vy = 0; beep(420, .2, 'triangle', .05, 820);
  }
  // down he comes: a small jump, the parachute opens, and he sails to the ground. You can still steer a little
  function sail(dt) {
    const f = fall, s = sz(), F = G.st.F; f.s0 ||= s; if (s !== f.s0) { const g = G.heightAt(F); f.h0 = g + (f.h0 - g) * Math.min(s, 6) / Math.min(f.s0, 6); f.s0 = s; } const was = f.t; f.t += dt; const g = G.heightAt(F), top = f.h0 - g; f.open = cl((f.t - .25) / .22, 0, 1); if (was < .25 && f.t >= .25) beep(180, .22, 'sawtooth', .03, 90);
    const T = FALL, u = f.t / T, up = f.t < .36 ? Math.sin(f.t / .36 * Math.PI) * 14 * s : 0, down = cl((f.t - .2) / (T - .2), 0, 1); f.h = g + Math.max(0, top) * (1 - down) + up; G.st.alt = f.h - g; const sway = f.open && !calm() ? Math.sin(f.t * 2.6) * 5 * (1 - down * .5) : 0; G.dog.d.copy(F); f.at = F.clone().addScaledVector(G.dog.rt, sway * s / G.R).normalize();
    G.dog.how = { p: f.open ? 'sit' : 'jump', v: f.open ? 'front3' : undefined, x: sway, y: (f.h - G.heightAt(G.dog.d)) / s, cut: 1, dry: 1 }; if (u >= 1) land();
  }
  function land() {
    const wet = G.wetAt(G.dog.d); stop(); if (wet) Sea.burst(G.dog.d, 'm', 1.2); else { beep(150, .1, 'triangle', .06, 90); if (!calm()) for (let i = 0; i < 6; i++) G.bit('grain', r(-9, 9), 2, r(-28, 28), r(10, 26), .5); } if (!calm()) for (let i = 0; i < 3; i++) G.bit('star', r(-12, 12), 24, r(-10, 10), 14, .8);
  }
  function stop() { on = fall = going = null; if (!G) return; G.st.air = 0; G.st.alt = 0; G.dog.how = null; G.dog.add = null; G.dog.ride = 0; G.acts = !calm(); G.st.vx = G.st.vy = 0; }
  // the empty plane flies on, out of sight, and stands at its airport again after that
  function away(dt) { const q = gone, p = q.p; q.t += dt; q.v = Math.min(q.v + 170 * sz() * dt, 460 * sz()); p.d = step1(p.d, q.dir, q.v * dt); q.dir.addScaledVector(p.d, -q.dir.dot(p.d)).normalize(); p.a = angle(p.d, q.dir); p.h += 46 * Math.min(sz(), 6) * dt; p.pi = .25; p.ro = 0; p.grow = Math.min(p.grow, sz()); if (q.t > 6) { gone = null; p.air = 0; p.grow = 1; park(p); } }
  // every picture, called by sea.js. true: he is in the air or in the plane, so nothing else may move him
  let flying = false;
  // how the plane lies, for the picture of the dog: what was forward, to the side and up is now X2, Y2 and Z2
  function lie(X, Y, Z, cp, sp, cr, sr) { const X2 = X.clone().multiplyScalar(cp).addScaledVector(Z, sp), Z2 = X.clone().multiplyScalar(-cr * sp).addScaledVector(Y, sr).addScaledVector(Z, cr * cp), Y2 = X2.clone().cross(Z2), m = []; for (const c of ['x', 'y', 'z']) for (const w of ['x', 'y', 'z']) m.push(X2[w] * X[c] + Y2[w] * Y[c] + Z2[w] * Z[c]); return m; }
  function step(dt) {
    if (!G) return false; t += dt; if (gone) away(dt); if (!!on !== flying) { flying = !!on; document.getElementById('app').classList.toggle('flying', flying); } const D = G.dog;
    if (going) { const g = going, e = g.p.d.clone().sub(G.st.F).multiplyScalar(G.R), x = e.dot(D.rt), y = e.dot(G.st.T), l = Math.hypot(x, y); g.t += dt; if (G.hand.n || G.st.fly) going = null; else if (l < 30 * sz() || g.t > 3.6) enter(g.p); else { const q = Math.max(150 * sz(), g.l / 1.7) / G.R, w = D.wet ? 1.8 : 1; G.st.vx = x / l * q * w; G.st.vy = y / l * q * w; } if (!on) return false; }
    if (!on && !fall) return false;
    if (G.st.fly) { const p = on?.p; stop(); if (p) { p.air = 0; p.grow = 1; park(p); } return false; }
    if (fall) { sail(dt); return true; } const o = on, p = o.p; o.t += dt; if (o.free) flight(dt); else roll(dt); if (!on) return true;
    if ((hum -= dt) < 0 && (!o.free || o.up < 1)) { hum = .11; const f = o.free ? 1 : cl(o.t / 3, 0, 1); beep(p.k === 'prop' ? 58 + 46 * f : 90 + 170 * f, .12, 'sawtooth', o.free ? .012 * (1 - o.up * .7) : .013); }
    // his place in the plane, however it leans. Upside down you see the belly, not him. In a big plane he is inside, in a small one his head looks out
    const s = sz(), k = SIZE[p.k] * p.grow, hc = MID[p.k] * k, x = -seat(p), z = RIM[p.k] * k - hc, cp = Math.cos(p.pi), sp = Math.sin(p.pi), cr = Math.cos(p.ro), sr = Math.sin(p.ro), X = dirOf(p.d, p.a), Y = X.clone().cross(p.d), fwd = x * cp - z * cr * sp, side = z * sr, h = p.h + hc + x * sp + z * cr * cp;
    D.d.copy(p.d).addScaledVector(X, fwd / G.R).addScaledVector(Y, side / G.R).normalize(); const jet = p.k === 'jet', u = cl(o.hop += dt / (jet ? .52 : .42), 0, 1); if (jet && u < 1 && !o.free) D.d.addScaledVector(Y, o.side * (26 - 17 * u) * k / G.R).normalize(); const i = o.free ? 1 : u, y = (h - G.heightAt(D.d)) / s;
    D.how = jet && (u >= 1 || o.free) || G.st.z > .5 ? { hide: 1, cut: .1, dry: 1 } : u < 1 && !o.free ? { p: 'jump', y: Math.sin(Math.PI * u) * (jet ? 9 : 24) + y * i, cut: jet ? 1 - .75 * ease(cl((u - .55) / .45, 0, 1)) : 1, dry: 1 } : { p: 'sit', y, cut: HEAD, dry: 1, lm: lie(X, Y, p.d, cp, sp, cr, sr), over: cp < 0 }; return true;
  }
  // he goes back into the game close up, or somewhere else at once
  function leave() { const p = on?.p; const had = on || fall; if (p) { p.air = 0; p.grow = 1; park(p); } if (gone) { park(gone.p); gone.p.air = 0; gone.p.grow = 1; gone = null; } going = null; if (had) stop(); }
  // where a place on the map of names takes you: [latitude, longitude, how near]
  const to = k => SITES[k] && [...SITES[k].at, SITES[k].big ? .3 : .26];
  return { kinds, model, code, still: STILL, wall: WALL, free, join, step, tap, things, leave, to, board, jump, names: Object.fromEntries(Object.entries(SITES).map(([k, s]) => [k, s.n])), SITES, get planes() { return planes; }, get on() { return on || fall ? (on?.p || fall) : null; }, get state() { return fall ? 'fall' : on ? on.free ? 'fly' : 'roll' : going ? 'go' : ''; }, get info() { return on || fall; } };
})();
