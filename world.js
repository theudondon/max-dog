// where everything is. Same places as in the picture: x from the middle, z = steps from the back wall
const PAINT = {
  wall: { sage: ['#98b08b', '#9fb792', '#a6bd98', '#adc39e', '#b4c9a4', '#8fa283'], sky: ['#86a9c0', '#8fb2c8', '#98bbd0', '#a2c4d8', '#adcddf', '#7b9cb2'], peach: ['#dba184', '#e3aa8c', '#eab496', '#f0bea1', '#f5c9ae', '#cc9377'], cream: ['#dccfa8', '#e4d8b3', '#ebe0be', '#f1e8ca', '#f7f0d8', '#cdc09a'], plum: ['#7d6a8e', '#867397', '#907da1', '#9b89ab', '#a796b6', '#725f82'],
    rose: ['#c98f93', '#d39a9d', '#dca6a8', '#e5b4b4', '#eec4c2', '#b98186'], butter: ['#d9b765', '#e2c274', '#eacd84', '#f1d897', '#f7e4ad', '#c9a757'], navy: ['#3f5473', '#475e7f', '#50698b', '#5c7698', '#6b86a7', '#384b68'] },
  rug: { cream: ['#d9cfae', '#f0e8cc', '#8fb0a4', '#e6dcbc'], red: ['#8f2733', '#c94a48', '#f6e9c9', '#b83f42'], blue: ['#2f4a6b', '#4d759d', '#e4f1fb', '#446a90'], green: ['#2f6a3e', '#76ab46', '#f0e8cc', '#699c40'], sun: ['#b9832a', '#f0c65a', '#fff3cf', '#e6b346'], rose: ['#96545f', '#e3a3a8', '#fdf0e6', '#d48f96'],
    stripe: ['#2f4a6b', '#f0e8cc', '#c94a48', '#4d759d'], round: ['#8a5a35', '#e2c89a', '#b5633f', '#f3e6c4'], paw: ['#43306b', '#9678cf', '#fdf6e2', '#8568c2'] },
  bed: { blue: ['#2f4a6b', '#3d5f86', '#4d759d', '#648db3', '#86a9c6'], red: ['#6f1f2b', '#97303a', '#c0443f', '#dc6455', '#f08c74'], green: ['#1f4a35', '#2f6a3e', '#4a8a42', '#76ab46', '#a5cb55'], purple: ['#43306b', '#5b4390', '#7759b4', '#9678cf', '#b89de4'] },
  bowl: { red: ['#8f2733', '#c03a38', '#ee6a5a', '#f79a88'], blue: ['#2a5a94', '#3d7fc4', '#6fb0ea', '#a9d4f7'], yellow: ['#b07a24', '#e0a63a', '#ffd35c', '#ffeaa0'], silver: ['#6f7f8a', '#9fb0ba', '#cfdbe0', '#f2f7f8'] },
};
const paintOf = o => ({ 1: PAINT.wall[o.wall], 2: PAINT.rug[o.rug], 3: PAINT.bed[o.bed], 4: PAINT.bowl[o.bowl], ...(o.people || {}) });

// a room can have its own wall colour. The engine paints it over the colour of the house
const HUES = Object.keys(PAINT.wall);
// round 17: rugs that have their own picture, floors (their number on the ground), and roofs. The outside of the house takes any colour of wall paint; '' is the cream it always had
const RUGS = { stripe: 'rug-stripe', round: 'rug-round', paw: 'rug-paw' }, RUG0 = [-5, 63.75], FLOORS = { wood: 7, tiles: 12, dark: 13, pale: 14, grey: 15, check: 16, blue: 17, rose: 18, stone: 19, moss: 20, wine: 21 }, ROOFS = { red: 'r-red', blue: 'r-blue', green: 'r-green', brown: 'r-brown', grey: 'r-grey', plum: 'r-plum', gold: 'r-gold', pink: 'r-pink' };
const HOME = [-5, 60], BED_ = typeof BEDS === 'undefined' ? { round: { k: 'k-bed', a: 23, b: 19, top: 7 } } : BEDS;
// the things in the room you can pick up: where they stand until you move them, half as wide and half as deep as they are, and their number under a finger
// where the mole police look out of the ground, between all the poo (home.js draws the mole)
const HOLES = [[-134, -152], [-94, -120], [-50, -146], [-128, -106], [-40, -108]];
const STAND = { plant: [-73, 27, 12, 10, 16], bed: [-42.5, 40, 23, 19, 5], bowl: [50, 30, 9, 9, 6], water: [57, 55, 9, 9, 15], bucket: [-49, 96, 15, 15, 7] };
// things you can buy that he uses by himself (home.js, USES): half as wide and deep as they are, their number under a finger, and 1 if it matters which way they look
const GEAR = { tv: [20, 8, 30, 1], kettle: [13, 10, 31, 1], mill: [27, 12, 32, 1], tub: [26, 23, 33, 0], bear: [19, 16, 34, 1], disco: [14, 11, 35, 1], piano: [24, 11, 36, 1], easel: [14, 8, 37, 1], lamp: [8, 8, 38, 0], runway: [22, 60, 40, 1], couch: [33, 14, 41, 1], cake: [21, 16, 42, 0] };
// round 42: you can have more than one. The second couch is called couch.2, and so on: it has a place and a colour of its own, everything else it has from the first (kin)
const kin = k => typeof k === 'string' ? k.split('.')[0] : k;
// the five games, each in its own part of the world. at: the thing you tap, stand: where Max sits, yaw: where the camera looks then (away from the house if there is none)
const SPOTS = {
  poo: { at: [-86, -96], stand: [-60, -84], mark: 'm-poo' }, walk: { at: [-1560, 60], stand: [-1532, 84], mark: 'm-squirrel' },
  food: { at: [40, -1524], stand: [40, -1482], mark: 'm-candy' }, itchy: { at: [1614, -1212], stand: [1584, -1198], mark: 'm-tick' },
  lily: { at: [-27, 1626], stand: [0, 1576], mark: 'm-lily', yaw: Math.PI },
};
// the dog park. gate: where the way in is, stand: where Max sits in front of it, the rest: its corners. The camera looks at it from the west (yaw)
const PARK = { x1: 1230, z1: -70, x2: 1640, z2: 240, gate: [1230, 60], stand: [1190, 60], yaw: Math.PI / 2 };
// round 15: everything outside the garden stands this much further away, because the garden is four times as big
const AWAY = 760;
// the garden: a big one on every side, so the house can grow. Its sides lie on the grid of the fence (GRID). gates: x, z, 1 if you go through it to the east or west, and the parts of the map behind it
const GRID = 34, YARD = { x: 680, z1: -680, z2: 918, gates: [[0, -680, 0, [7, 0, 1]], [680, -34, 1, [1, 2, 3]], [0, 918, 0, [3, 4, 5]], [-680, -34, 1, [5, 6, 7]]] };
// the eight parts of the map, round the house like the hours of a clock: 0 is straight ahead of the front door, then to the right. They open when you walk (walk.js)
const PARTS = ['market', 'town', 'park', 'farm', 'lake', 'meadow', 'forest', 'pond'];
// round 21: the jetty in the lake (two pieces: x1, z1, x2, z2, on the squares of 8 you walk on), and the lily pads in front of it: x, z, how wide, which picture. The frog sits on the first one (lake.js)
const JETTY = [[-16, 1488, 16, 1560], [-40, 1560, 40, 1592]], LILIES = [[-27, 1626, 25, 1], [50, 1628, 21, 2], [-78, 1640, 22, 3], [-6, 1672, 20, 2], [36, 1682, 23, 1], [-92, 1598, 18, 1], [98, 1652, 20, 3], [-82, 1690, 21, 1], [78, 1602, 17, 1], [84, 1702, 19, 2], [-36, 1712, 18, 3], [-140, 1656, 20, 2]];
// things to dig up in the parts that have no game
const DIGS = { farm: [1356, 1466], lake: [-168, 1476], meadow: [-1410, 1370], pond: [-1360, -1190] };
// things in the garden: how much ground they take (half as wide, half as deep), how wide their shadow is, and which are taller than you
const SIZE = { tree: [15, 11], beech: [12, 9], birch: [10, 8], pine: [12, 9], oak: [30, 14], flowers: [26, 7], bush: [16, 7], rock: [17, 7], pot: [9, 6], can: [8, 5], shroom: [9, 5], fern: [10, 5], bench: [21, 9], bin: [9, 8], lamp: [6, 5], pool: [30, 18], house: [21, 20], cup: [14, 11], hay: [18, 8], stump: [15, 8], bucket: [15, 13], feeder: [7, 6] },
  SHADE = { tree: 34, beech: 22, birch: 22, pine: 22, oak: 50, flowers: 24, bush: 16, rock: 16, pot: 8, can: 8, shroom: 10, fern: 12, bench: 0, bin: 0, lamp: 5, pool: 0, house: 0, cup: 0, hay: 17, stump: 15, bucket: 11, feeder: 6 }, TALL = { tree: 1, beech: 1, birch: 1, pine: 1, oak: 1 };
// the fence of the garden: pieces of GRID long. 'h,0,-20' runs across from (0, -20) in steps of GRID, 'v,..' away from you. What they are made of, how high
const POSTS = { wood: ['po-wood', 'pt-wood', 3, 26], plank: ['po-plank', 'pt-plank', 3, 28], hedge: ['fn-hedge', 'ft-hedge', 6.5, 28], stone: ['fn-stone', 'ft-stone', 5.5, 24] }, FENCED_ = { wood: ['fence', 24], plank: ['fn-plank', 26], hedge: ['fn-hedge', 26, 'ft-hedge', 5], stone: ['fn-stone', 20, 'ft-stone', 4] };
const World3 = (() => {
  const CELL = 2, X0 = -1880, Z0 = -1840, X1 = 1880, Z1 = 1840, w = (X1 - X0) / CELL, h = (Z1 - Z0) / CELL, base = new Uint8Array(w * h), d = new Uint8Array(w * h), full = new Uint8Array(w * h), part = new Uint8Array(w * h);
  // what the ground is: 0 grass, 1 path, 2 edge of a path, 3 cobbles, 4 forest floor, 5 water, 6 stone slabs, 7 the floor of the room, 8 grass from above, 9 a field, 10 under the walls, 11 mist, 12 tiles in the kitchen and the bathroom, 13 to 21 floors, 22 the wood of the jetty, 23 the water of a swimming pool
  const tex = ['lawn', 'path', 'path', 'g-cobble', 'g-forest', 'g-water', 'g-pave', 'floor', 'g-grass', 'g-earth', 'g-pave', 'g-mist', 'g-tile', 'fl-dark', 'fl-pale', 'fl-grey', 'fl-check', 'fl-blue', 'fl-rose', 'fl-stone', 'fl-moss', 'fl-wine', 'g-deck', 'g-pool'];
  const PATHS = [[30, 0, 28, -60, 9], [28, -60, 4, -130, 9], [4, -130, -10, -400, 9], [-10, -400, 0, -680, 9], [0, -680, 0, -800, 10], [12, -98, -62, -86, 6], [4, -130, 170, -74, 7], [170, -74, 440, -60, 7], [440, -60, 680, -34, 7], [680, -34, 772, -34, 8], [4, -130, -170, -74, 7], [-170, -74, -440, -60, 7], [-440, -60, -680, -34, 7], [-680, -34, -772, -34, 8], [0, 918, 0, 1010, 8],
    // the round way outside the fence
    [0, -800, 420, -784, 10], [420, -784, 730, -650, 10], [730, -650, 772, -34, 9], [772, -34, 776, 540, 9], [776, 540, 700, 960, 9], [700, 960, 330, 1022, 9], [330, 1022, 0, 1010, 9], [0, 1010, -340, 1016, 9], [-340, 1016, -720, 960, 9], [-720, 960, -776, 500, 9], [-776, 500, -772, -34, 9], [-772, -34, -740, -600, 9], [-740, -600, -430, -790, 10], [-430, -790, 0, -800, 10],
    // and out to every part
    [0, -800, 70, -1060, 11], [70, -1060, 26, -1320, 11], [420, -784, 800, -1040, 11], [800, -1040, 1190, -1196, 12], [1580, -1196, 1670, -1190, 10], [774, 60, 1000, 30, 10], [1000, 30, 1230, 60, 10], [1230, 60, 1330, 84, 8], [700, 960, 1000, 1130, 9], [1000, 1130, 1260, 1400, 9], [1260, 1400, 1280, 1520, 9], [0, 1010, -40, 1240, 9], [-40, 1240, 0, 1476, 9], [-720, 960, -1040, 1150, 8], [-1040, 1150, -1300, 1420, 8], [-774, 60, -1060, 130, 9], [-1060, 130, -1360, 96, 9], [-1360, 96, -1520, 80, 9], [-740, -600, -980, -820, 8], [-980, -820, -1230, -1156, 8]];
  // round 23: the paths in the garden are pieces too (ways). These old ones are not painted any more; they still keep the trees where they are
  const GARDEN = new Set([0, 1, 2, 3, 5, 6, 7, 8, 10, 11, 12]);
  // the places outside were drawn for a smaller garden: O moves a spot outwards with the part it belongs to. What stands in the garden stays
  const O = (x, z) => { if (Math.abs(x) < 334 && z > -304 && z < 484) return [x, z]; const q = (Math.round(Math.atan2(x, 90 - z) / (Math.PI / 4)) + 8) % 8; return [x + [0, 1, 1, 1, 0, -1, -1, -1][q] * AWAY, z + [-1, -1, 0, 1, 1, 1, 0, -1][q] * AWAY]; };
  const wob = (x, z) => Math.sin(x * .061 + z * .023) * 9 + Math.sin(z * .083 - x * .031) * 7 + Math.sin(x * .27 + z * .19) * 2.2;
  const seg = (x, z, [a, b, c, e]) => { const l = (c - a) ** 2 + (e - b) ** 2, t = Math.max(0, Math.min(1, ((x - a) * (c - a) + (z - b) * (e - b)) / l)); return Math.hypot(x - a - t * (c - a), z - b - t * (e - b)); };
  const yard = (x, z) => Math.abs(x) < YARD.x + 4 && z > YARD.z1 - 4 && z < YARD.z2 + 4, partOf = (x, z) => yard(x, z) ? -1 : (Math.floor((Math.atan2(x, 90 - z) + wob(x, z) * .0022) / (Math.PI / 4) + .5) + 8) % 8;
  // houses: corners, height of the wall, height of the roof, and which way the front looks (n away from the room, s towards it)
  const TOWN = [
    [448, -620, 589, -504, 146, 52, 's', 'h-pink', 's-pink', 'r-blue'], [624, -628, 766, -508, 150, 54, 's', 'h-brick', 's-brick', 'r-brown'], [470, -362, 610, -250, 146, 50, 'n', 'h-blue2', 's-blue', 'r-red'], [630, -362, 771, -246, 146, 52, 'n', 'h-bakery', 's-cream', 'r-green'],
    [-120, -940, 20, -832, 146, 54, 's', 'h-blue2', 's-blue', 'r-blue'], [36, -948, 178, -836, 150, 56, 's', 'h-bakery', 's-cream', 'r-red'], [194, -940, 334, -832, 146, 52, 's', 'h-brick', 's-brick', 'r-brown'],
  ].map(([a, b, c, e, ...q]) => { const [x, z] = O((a + c) / 2, (b + e) / 2), m = x - (a + c) / 2, n = z - (b + e) / 2; return [a + m, b + n, c + m, e + n, ...q]; });
  const STALLS = [[-104, -766, 'st-bread', 'w-gold'], [-32, -766, 'st-veg', 'w-green'], [40, -770, 'st-cheese', 'w-red'], [112, -766, 'st-fruit', 'w-gold'], [180, -750, 'st-veg', 'w-green'], [-150, -660, 'st-fruit', 'w-red']].map(([x, z, ...q]) => [x, z - AWAY, ...q]);
  const FENCES = [[1230, -70, 1230, 26], [1230, 94, 1230, 240], [1230, -70, 1640, -70], [1640, -70, 1640, 240], [1640, 240, 1230, 240]];   // the dog park. The fence of the garden is made of pieces: see fence()
  { // every path only looks at the ground close to it
    const way = new Float32Array(w * h).fill(9); for (const [n_, p] of PATHS.entries()) { if (GARDEN.has(n_)) continue; const m = p[4] + 4, i1 = Math.floor((Math.min(p[0], p[2]) - m - X0) / CELL), i2 = Math.ceil((Math.max(p[0], p[2]) + m - X0) / CELL), j1 = Math.floor((Math.min(p[1], p[3]) - m - Z0) / CELL), j2 = Math.ceil((Math.max(p[1], p[3]) + m - Z0) / CELL); for (let j = j1; j <= j2; j++) for (let i = i1; i <= i2; i++) { const x = X0 + i * CELL + 1, z = Z0 + j * CELL + 1, e = seg(x, z, p) - p[4] - Math.sin(x * .31 + z * .17) * 1.2; if (e < way[j * w + i]) way[j * w + i] = e; } }
    const pool = (x, z, n, a, b, c, e) => ((x - a) / c) ** 2 + ((z - b) / e) ** 2 + n * .006;
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const x = X0 + i * CELL + 1, z = Z0 + j * CELL + 1, n = wob(x, z), q = partOf(x, z), k = j * w + i; let t = 0; part[k] = q < 0 ? 255 : q;
      if (q === 6 && x + n < -930 && pool(x, z, n, -1560, 72, 74, 50) > 1) t = 4;
      const a = q === 4 ? pool(x, z, n, 0, 1640, 280, 128) : q === 7 ? Math.min(pool(x, z, n, -1260, -1280, 104, 72), pool(x, z, n, -1010, -560, 96, 62)) : q === 3 ? pool(x, z, n, 1010, 700, 112, 74) : 9; if (a < 1) t = 5; else if (a < 1.1) t = 2;
      if (x > -176 + n * .3 && x < 222 + n * .3 && z > -1592 && z < -1320 + n * .3) t = 3;
      if (x > 1182 && x < 1590 + n * .2 && z > -1264 && z < -1122) t = 6;
      if (q === 3 && x > 1370 + n * .4 && x < 1610 + n * .4 && z > 1260 + n * .4 && z < 1400 + n * .4 || q === 3 && x > 1180 + n * .4 && x < 1330 + n * .4 && z > 1000 + n * .4 && z < 1120 + n * .4) t = 9;
      if (t !== 5 && t !== 3 && t !== 6) { const m = way[k]; if (m < 0) t = 1; else if (m < 1.6) t = 2; }
      if (q === 4) { const on = (x, z) => JETTY.some(([a, b, c, e]) => x > a && x < c && z > b && z < e); if (on(x, z)) t = 22; else if (t === 5 && on(x - 5, z - 5)) t = 133; }
      base[k] = t === 2 ? 129 : t;
    } }
  // buildings throw a shadow on the ground, the same way as everything else
  const box = (D, x1, z1, x2, z2, H) => { for (let z = z1; z < z2 + H * .6; z += CELL) for (let x = x1; x < x2 + H * .72; x += CELL) { const i = (x - X0) / CELL | 0, j = (z - Z0) / CELL | 0; if (i < 0 || j < 0 || i >= w || j >= h) continue; const t0 = Math.max((x - x2) / .72, (z - z2) / .6, 0), t1 = Math.min((x - x1) / .72, (z - z1) / .6, H), k = D[j * w + i] & 127; if (t0 <= t1 && k !== 7 && k < 12) D[j * w + i] |= 128; } };
  TOWN.forEach(b => box(base, b[0], b[1], b[2], b[3], 112)); STALLS.forEach(([x, z]) => box(base, x - 28, z - 24, x + 28, z, 40)); FENCES.forEach(([a, b, c, e]) => box(base, Math.min(a, c), Math.min(b, e) - 1, Math.max(a, c), Math.max(b, e) + 1, 16));

  let rooms = [], seen_ = null, soil = base;   // soil: the ground with the garden paths and the swimming pools on it
  /* ---------- where you can walk: squares of 8 ---------- */
  const S = 8, sw = (X1 - X0) / S, shh = (Z1 - Z0) / S, stop = new Uint8Array(sw * shh), wet = new Uint8Array(sw * shh), walls = new Uint8Array(sw * shh), zone = new Uint8Array(sw * shh), rows = (x1, z1, x2, z2, f) => { for (let j = Math.max(0, Math.floor((z1 - Z0) / S)); j <= Math.min(shh - 1, Math.floor((z2 - Z0) / S)); j++) for (let i = Math.max(0, Math.floor((x1 - X0) / S)); i <= Math.min(sw - 1, Math.floor((x2 - X0) / S)); i++) f(j * sw + i); }, block = (x1, z1, x2, z2, v = 1) => rows(x1, z1, x2, z2, i => { stop[i] = v; });
  for (let j = 0; j < shh; j++) for (let i = 0; i < sw; i++) { const k = (j * 4 + 2) * w + i * 4 + 2; zone[j * sw + i] = part[k] === 255 ? 8 : part[k]; if (i < 5 || j < 5 || i > sw - 6 || j > shh - 6) stop[j * sw + i] = 1; if ((base[k] & 127) === 5) wet[j * sw + i] = 1; }
  TOWN.forEach(b => block(b[0] - 8, b[1] - 8, b[2] + 8, b[3] + 6)); STALLS.forEach(([x, z]) => block(x - 34, z - 28, x + 34, z + 4)); FENCES.forEach(([a, b, c, e]) => block(Math.min(a, c) - 3, Math.min(b, e) - 3, Math.max(a, c) + 3, Math.max(b, e) + 3));

  /* ---------- things that stand about ---------- */
  let seed = 11; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, things = [], add = (n, x, z, o = {}) => { const q = partOf(x, z), t = { n, x, z, part: q, ...o }; things.push(t); if (o.mv) { t.hard ||= SIZE[n] || [9, 7]; t.shade ??= SHADE[n] ?? 12; t.id = 60 + movers.length; if (!TALL[n]) t.solid = 1; movers.push(t); mark(t, 2); } else if (o.hard) { const [a, b] = o.hard === 1 ? [9, 7] : o.hard; block(x - a, z - b, x + a, z + b); } return t; }, movers = [];
  // things outside that can be picked up keep their own mark on the squares, so it goes with them
  function mark(t, v) { const [a, b] = t.hard; for (let j = Math.floor((t.z - b - Z0) / S); j <= Math.floor((t.z + b - Z0) / S); j++) for (let i = Math.floor((t.x - a - X0) / S); i <= Math.floor((t.x + a - X0) / S); i++) if (i >= 0 && j >= 0 && i < sw && j < shh) stop[j * sw + i] += v; }
  function shift(t, x, z) { if (t.gone) return; mark(t, -2); t.x = x; t.z = z; t.part = partOf(x, z); mark(t, 2); }
  // the garden fence, piece by piece. null: all round, in white wood, as it was
  let pieces = {}, fenced = [], fkey = null; const fen = new Uint8Array(sw * shh), gateAt = k => { const [v, a, b] = k.split(','), x = a * GRID, z = b * GRID; return YARD.gates.some(([p, q, e]) => e === (v === 'v' ? 1 : 0) && (e ? x === p && z >= q - GRID && z < q + GRID : z === q && x >= p - GRID && x < p + GRID)); };
  const round_ = () => { const o = {}, X = YARD.x / GRID, A = YARD.z1 / GRID, B = YARD.z2 / GRID; for (let i = -X; i < X; i++) for (const j of [A, B]) o[`h,${i},${j}`] = 'wood'; for (let j = A; j < B; j++) for (const i of [-X, X]) o[`v,${i},${j}`] = 'wood'; for (const k in o) if (gateAt(k)) delete o[k]; return o; };
  const ends = k => { const [v, a, b] = k.split(','), x = a * GRID, z = b * GRID; return v === 'h' ? [x, z, x + GRID, z] : [x, z, x, z + GRID]; };
  function fence(list) {
    const key = JSON.stringify(list || 0); if (key === fkey) return false; fkey = key; pieces = { ...(list || round_()) }; fen.fill(0); fenced = []; const done = {};
    for (const k in pieces) { const [a, b, c, e] = ends(k); rows(a - 3, b - 3, c + 3, e + 3, i => { fen[i] = 1; }); }
    // pieces in one line are drawn as one long side
    for (const k of Object.keys(pieces)) { if (done[k]) continue; const [v, a, b] = k.split(','), w_ = pieces[k], at_ = n => v === 'h' ? `h,${+a + n},${b}` : `v,${a},${+b + n}`; let p = 0, q = 0; while (pieces[at_(p - 1)] === w_) p--; while (pieces[at_(q + 1)] === w_) q++; for (let i = p; i <= q; i++) done[at_(i)] = 1; const [x1, z1] = ends(at_(p)), [, , x2, z2] = ends(at_(q)); fenced.push(...sidesOf(x1, z1, x2, z2, w_)); }
    // a post where a line begins, ends or turns
    { const at_ = {}; for (const k in pieces) { const [v, a, b] = k.split(','), n = pieces[k]; for (const q of [`${a},${b}`, v === 'h' ? `${+a + 1},${b}` : `${a},${+b + 1}`]) (at_[q] ||= []).push(v + n); } for (const q in at_) { const L = at_[q]; if (L.length === 2 && L[0] === L[1]) continue; const [a, b] = q.split(',').map(Number); fenced.push(...post(a, b, L[0].slice(1))); } }
    if (rooms.length) paintLand(); seen_ = null; return true;
  }
  /* ---------- round 23: the paths of the garden, piece by piece like the fence, and the swimming pools ---------- */
  // WAYK: what is painted, half as wide, how wild the edge is
  const WAYK = { earth: [1, 8, 1.2], cobble: [3, 9, .3], slab: [6, 9, 0] }, BEND = 15; let ways = {}, pools = [], pooled = [], wkey = null; const tub = new Uint8Array(sw * shh), RIM = 10;
  // null: the cross in front of the house, on to the gates, and a bit to the poo patch
  const wayRound = () => { const o = {}; for (let a = -20; a < 20; a++) o[`h,${a},-1`] = 'earth'; for (let b = -4; b < 0; b++) o[`v,1,${b}`] = 'earth'; o['h,0,-4'] = 'earth'; for (let b = -20; b < -4; b++) o[`v,0,${b}`] = 'earth'; for (const a of [-2, -1, 0]) o[`h,${a},-3`] = 'earth'; return o; };
  // every square of the ground in a box: f(square, x, z)
  const cells = (x1, z1, x2, z2, f) => { for (let j = Math.max(0, Math.floor((z1 - Z0) / CELL)); j <= Math.min(h - 1, Math.ceil((z2 - Z0) / CELL)); j++) for (let i = Math.max(0, Math.floor((x1 - X0) / CELL)); i <= Math.min(w - 1, Math.ceil((x2 - X0) / CELL)); i++) f(j * w + i, X0 + i * CELL + 1, Z0 + j * CELL + 1); };
  function wayPaint(D) {
    const N = {}, L = []; for (const k in ways) { const [v, a, b] = k.split(','), A = `${a},${b}`, B = v === 'h' ? `${+a + 1},${b}` : `${a},${+b + 1}`, u = v === 'h' ? [1, 0] : [0, 1]; (N[A] ||= []).push([u, ways[k]]); (N[B] ||= []).push([[-u[0], -u[1]], ways[k]]); }
    // where two pieces meet at a corner the path goes round in a bow
    const bend = n => N[n].length === 2 && N[n][0][0][0] * N[n][1][0][0] + N[n][0][0][1] * N[n][1][0][1] === 0;
    for (const k in ways) { const [v, a, b] = k.split(','), p = ends(k), B = v === 'h' ? `${+a + 1},${b}` : `${a},${+b + 1}`, u = v === 'h' ? [BEND, 0] : [0, BEND]; if (bend(`${a},${b}`)) { p[0] += u[0]; p[1] += u[1]; } if (bend(B)) { p[2] -= u[0]; p[3] -= u[1]; } L.push([ways[k], [p[0] - 14, p[1] - 14, p[2] + 14, p[3] + 14], (x, z) => seg(x, z, p)]); }
    for (const n in N) if (bend(n)) { const [a, b] = n.split(',').map(Number), [p, q] = N[n], cx = a * GRID + (p[0][0] + q[0][0]) * BEND, cz = b * GRID + (p[0][1] + q[0][1]) * BEND, X = a * GRID, Z = b * GRID; L.push([p[1], [Math.min(X, cx) - 14, Math.min(Z, cz) - 14, Math.max(X, cx) + 14, Math.max(Z, cz) + 14], (x, z) => (x - cx) * (X - cx) >= 0 && (z - cz) * (Z - cz) >= 0 ? Math.abs(Math.hypot(x - cx, z - cz) - BEND) : 99]); }
    for (const core of [0, 1]) for (const [kind, b, f] of L) { const [v, m, wild] = WAYK[kind] || WAYK.earth; cells(...b, (i, x, z) => { if ((base[i] & 127) === 5) return; const e = f(x, z) - m - Math.sin(x * .31 + z * .17) * wild; if (core ? e < 0 : e < 1.6) D[i] = core ? v : v | 128; }); }
    // a pool: a stone rim, then the water, darker along the two sides that throw a shadow on it
    poolPaint(D, pools);
  }
  function poolPaint(D, list) {
    for (const [, x, z, W, H] of list) cells(x - RIM - 2, z - RIM - 2, x + W + RIM + 2, z + H + RIM + 2, (i, X, Z) => { const out = Math.max(x - X, X - x - W, z - Z, Z - z - H); D[i] = out < 0 ? Math.min(X - x, (Z - z) * .8) < 5 ? 151 : 23 : out < RIM ? out < 1.6 ? 134 : 6 : 134; });
  }
  // list: the paths (null: as it was), tubs: the pools [[number, x, z, wide, long]], x and z the corner at the back left of the water
  function yardLand(list, tubs) {
    const key = JSON.stringify([list || 0, tubs || 0]); if (key === wkey) return false; wkey = key; ways = { ...(list || wayRound()) }; pools = tubs || []; tub.fill(0); if (soil === base) soil = new Uint8Array(base.length); soil.set(base); wayPaint(soil);
    for (const [, x, z, W, H] of pools) rows(x, z, x + W, z + H, i => { const X = X0 + (i % sw + .5) * S, Z = Z0 + (Math.floor(i / sw) + .5) * S; if (X > x && X < x + W && Z > z && Z < z + H) tub[i] = 1; });
    pooled = pools.flatMap(([, x, z, W, H]) => { const F = [], o = { thing: 1, two: 1, part: -1, id: 45 }; // the steps on the right: two bright rails
      const zz = z + Math.min(H * .5, 40), r = x + W; for (const e of [0, 15]) F.push({ ...o, n: 'sp-rail', o: [r - 7, -3, zz + e], u: [18, 0, 0], v: [0, 17, 0] }); return F; });
    if (rooms.length) paintLand(); seen_ = null; return true;
  }
  // the pools inside: in which room (-1: in the garden), and is this spot in one (m: that much round the water too)
  let tubs = []; const homeOf = ([, x, z, W, H], L = rooms) => L.findIndex(r => x - RIM >= r.x1 && x + W + RIM <= r.x2 && z - RIM >= r.z1 && z + H + RIM <= r.z2), tubIn = (x, z, m = 0) => tubs.find(([, a, b, W, H]) => x > a - m && x < a + W + m && z > b - m && z < b + H + m);
  // may it lie here: 18 to every wall, so he can walk round it, and not before a door. L, G: the rooms and the ways through as they would be
  const poolIn = (q, L = rooms, G = gaps) => { const [, x, z, W, H] = q, m = RIM, a = x - m, b = z - m, e = x + W + m, f = z + H + m; return L.some(r => a >= r.x1 + 18 && e <= r.x2 - 18 && b >= r.z1 + 18 && f <= r.z2 - 18) && !G.some(g => g.v ? g.c > a - 18 && g.c < e + 18 && b < g.q + 26 && f > g.p - 26 : g.c > b - 18 && g.c < f + 18 && a < g.q + 26 && e > g.p - 26) && !(30 > a - 18 && 30 < e + 18 && b < 40); };
  const poolAt = (x, z, m = 0) => pools.find(([, a, b, W, H]) => x > a - m && x < a + W + m && z > b - m && z < b + H + m);
  // one stretch of fence. A hedge and a stone wall are thick: two sides, two ends and a top
  function sidesOf(x1, z1, x2, z2, w_, o = {}) {
    const [n, H, top, t] = FENCED_[w_] || FENCED_.wood, e = { rep: 1, thing: 1, id: 39, part: -1, ...o }; if (!top) { const h_ = z1 === z2, l = Math.abs(x2 - x1) + Math.abs(z2 - z1), y = H - 6 + (o.y || 0); return [side(n, x1, z1, x2, z2, H, { two: 1, ...e }), { ...e, n: 'ft-' + (w_ === 'plank' ? w_ : 'wood'), o: h_ ? [x1, y, z1 + 4] : [x1 - 4, y, z1], u: h_ ? [l, 0, 0] : [0, 0, l], v: h_ ? [0, 0, -8] : [8, 0, 0], two: 1 }]; }
    const h_ = z1 === z2, a = h_ ? [x1 - t, z1 - t, x2 + t, z2 + t] : [x1 - t, z1 - t, x1 + t, z2 + t], [X, Z, X2, Z2] = a; return [side(n, X, Z2, X2, Z2, H, e), side(n, X2, Z, X, Z, H, e), side(n, X, Z, X, Z2, H, e), side(n, X2, Z2, X2, Z, H, { ...e, dim: 1 }), { ...e, n: top, o: [X, H + (o.y || 0), Z2], u: [X2 - X, 0, 0], v: [0, 0, Z - Z2] }];
  }
  // one post, with a flat top: a and b count squares of the grid
  function post(a, b, kind, o = {}) { const [n, t, r, H] = POSTS[kind] || POSTS.wood, x = a * GRID, z = b * GRID, e = { rep: 1, thing: 1, id: 39, part: -1, ...o }; return [side(n, x - r, z + r, x + r, z + r, H, e), side(n, x + r, z - r, x - r, z - r, H, e), side(n, x - r, z - r, x - r, z + r, H, e), side(n, x + r, z + r, x + r, z - r, H, { ...e, dim: 1 }), { ...e, n: t, o: [x - r, H + (o.y || 0), z + r], u: [2 * r, 0, 0], v: [0, 0, -2 * r] }]; }
  // garden things that are put away do not count, and new ones can come at any time (edit.js)
  function away(t) { if (t.gone) return; mark(t, -2); t.gone = 1; seen_ = null; } function back(t, x, z) { if (!t.gone) return; t.gone = 0; t.x = x; t.z = z; t.part = partOf(x, z); mark(t, 2); seen_ = null; }
  function plant(id, n, x, z, a = 0) { const t = add(n, x, z, { mv: 1, hard: window.New?.hard(n, a), ...(n !== 'lamp' && ATLAS.r['k-' + n] ? { k: 'k-' + n } : {}) }); t.id = id; t.own = 1; seen_ = null; return t; }
  function dig(t) { if (!t.gone) mark(t, -2); movers.splice(movers.indexOf(t), 1); things.splice(things.indexOf(t), 1); seen_ = null; }
  const kind = (x, z) => { const i = (x - X0) / CELL | 0, j = (z - Z0) / CELL | 0; return i < 0 || j < 0 || i >= w || j >= h ? 0 : soil[j * w + i] & 127; }, clear = (x, z, m) => PATHS.every(p => seg(x, z, p) > p[4] + m) && Object.values(SPOTS).every(q => q.yaw || Math.hypot(x - q.stand[0], z - q.stand[1]) > 62) && Object.values(DIGS).every(q => Math.hypot(x - q[0], z - q[1]) > 50), far = (x, z, m, L) => L.every(t => Math.hypot(t.x - x, t.z - z) > m);
  const trees = []; for (let i = 0; i < 4200 && trees.length < 150; i++) { const x = -1830 + rnd() * 920, z = -640 + rnd() * 1460; if (kind(x, z) !== 4 || !clear(x, z, 26) || !far(x, z, 58, trees)) continue; const n = ['pine', 'pine', 'beech', 'birch', 'pine', 'beech'][rnd() * 6 | 0]; trees.push({ x, z }); const flip = rnd() < .5 ? 1 : 0; if (Math.hypot(x + 1507, z - 164) < 9) continue; /* the glade of the hollow log stays open */ add(n, x, z, { hard: 1, flip, shade: 22 }); }
  for (let i = 0, k = 0; i < 2400 && k < 120; i++) { const x = -1830 + rnd() * 920, z = -640 + rnd() * 1460; if (kind(x, z) !== 4 || !clear(x, z, 10) || !far(x, z, 26, trees)) continue; k++; const n = ['fern', 'fern', 'shroom', 'rock', 'bush', 'fern'][rnd() * 6 | 0]; add(n, x, z, { flip: rnd() < .5 ? 1 : 0, shade: 12, hard: n === 'bush' || n === 'rock' ? [15, 7] : [9, 5] }); }
  // round the edge of the world, and single trees on the grass of every part
  for (let x = X0 + 20; x < X1 - 10; x += 78) { add(['beech', 'pine', 'birch', 'tree'][rnd() * 4 | 0], x + rnd() * 24, Z0 + 24 + rnd() * 12, { shade: 22 }); add(['pine', 'beech', 'birch'][rnd() * 3 | 0], x + rnd() * 24, Z1 - 34 + rnd() * 14, { shade: 22 }); }
  for (let z = Z0 + 80; z < Z1 - 70; z += 82) { add(['pine', 'beech', 'tree'][rnd() * 3 | 0], X1 - 32 + rnd() * 16, z + rnd() * 20, { shade: 22 }); add(['pine', 'beech', 'tree'][rnd() * 3 | 0], X0 + 16 + rnd() * 16, z + rnd() * 20, { shade: 22 }); }
  const lone = []; for (let i = 0; i < 7000 && lone.length < 230; i++) { const x = X0 + 60 + rnd() * (X1 - X0 - 120), z = Z0 + 70 + rnd() * (Z1 - Z0 - 140); if (yard(x, z) || partOf(x, z) === 6 || kind(x, z) !== 0 || Math.abs(x) < YARD.x + 44 && z > YARD.z1 - 44 && z < YARD.z2 + 44 || !clear(x, z, 24) || !far(x, z, 88, lone) || x > 1200 && x < 1670 && z > -100 && z < 270 || x > 1170 && x < 1610 && z > -1410 && z < -990 || x > -200 && x < 360 && z > -1720 && z < -1300 || Math.hypot(x + 1350, z - 1480) < 130 || Math.hypot(x - 1230, z - 1540) < 110) continue; const q = partOf(x, z), open = q === 5 || q === 3; if (open && rnd() < .55) continue; lone.push({ x, z }); const n = ['beech', 'birch', 'tree', 'pine', 'beech'][rnd() * 5 | 0]; add(n, x, z, { hard: 1, flip: rnd() < .5 ? 1 : 0, shade: n === 'tree' ? 34 : 22 }); }
  // the garden: trees along the fence, flowers, nothing where the house may grow
  // all of it can be moved, put away and planted again (edit.js). SIZE: how much ground each thing takes, SHADE: how wide its shadow is
  for (const [n, x, z] of [['tree', 204, -221], ['tree', -272, -238], ['beech', 408, -374], ['birch', -425, -408], ['pine', 612, -612], ['pine', 544, -578], ['beech', -612, -612], ['tree', -527, -544], ['birch', 612, -255], ['tree', 595, 170], ['beech', 612, 442], ['birch', 442, 612], ['tree', 595, 816], ['pine', 476, 850], ['beech', 170, 850], ['birch', -170, 850], ['tree', -408, 816], ['pine', -612, 850], ['beech', -612, 595], ['tree', -595, 306], ['birch', -612, 68], ['oak', -442, 510]]) add(n, x, z, { mv: 1 });
  for (const [n, x, z] of [['bush', -153, -663], ['bush', 153, -663], ['bush', 306, -663], ['bush', -306, -663], ['flowers', 85, -646], ['flowers', -85, -646], ['bush', 663, 306], ['bush', -663, 408], ['flowers', 646, 612], ['flowers', -646, -272], ['flowers', 510, 34], ['rock', -510, 170], ['bush', 408, 340], ['flowers', 306, 748], ['rock', 340, -544], ['shroom', -527, 442], ['fern', -357, 578]]) add(n, x, z, { mv: 1 });
  for (const [n, x0, z0, s] of [['flowers', -150, -19, 24], ['flowers', 150, -19, 24], ['pot', 60, -19, 8], ['can', 84, -18, 8],
    ['bush', 80, -530, 16], ['bush', 250, -580, 16], ['flowers', -60, -530, 24], ['bush', 790, -514, 16], ['bush', 430, -520, 16], ['rock', 720, 0, 16], ['flowers', 700, -44, 24],
    ['fern', -600, -560, 12], ['rock', -392, -560, 16], ['bush', -590, -500, 16], ['bush', -420, -440, 14], ['rock', -560, -434, 16], ['flowers', -380, -500, 24], ['shroom', -860, 110, 10], ['fern', -876, 60, 12], ['rock', -740, 26, 16],
    ['flowers', -470, 600, 24], ['flowers', -640, 540, 24], ['flowers', -720, 700, 24], ['flowers', -520, 800, 24], ['flowers', -680, 830, 24], ['bush', -820, 640, 16], ['rock', -470, 760, 16], ['bush', -260, 700, 16], ['fern', -246, 830, 12], ['fern', 236, 760, 12], ['rock', 150, 724, 16], ['bush', 256, 850, 16], ['fern', 120, 740, 12]]) { const [x, z] = O(x0, z0); add(n, x, z, { shade: s, hard: SIZE[n] || [10, 5], mv: yard(x, z) }); }
  for (const [x, z] of [[-70, -568], [150, -568], [436, -496], [436, -370], [606, -496], [606, -372], [798, -496]].map(q => O(...q))) add('lamp', x, z, { hard: [5, 4], shade: 5 });
  for (const [x, z] of [[-24, -776], [1196, -1222]]) add('sign', x, z, { hard: 1, shade: 7, id: 21 });
  for (const [x, z, f] of [[800, -64, 0], [-800, -62, 1], [34, 1040, 0]]) add('post9', x, z, { hard: 1, shade: 7, id: 21, flip: f });
  for (const [k, n, x0, z0, a, b] of [['bench', 'k-bench', 730, -492, 21, 9], ['bench', 'k-bench', 60, -588, 21, 9], ['bin', 'k-bin', -112, -78, 9, 8], ['bin', 'k-bin', 784, -484, 9, 8], ['bin', 'k-bin', -150, -588, 9, 8], ['bench', 'k-bench', -90, 704, 21, 9], ['bench', 'k-bench', -470, -424, 21, 9]]) { const [x, z] = O(x0, z0); add(k, x, z, { k: n, shade: 0, hard: [a, b], mv: 1 }); } add('house', 158, -150, { k: 'k-house', shade: 0, mv: 1 });
  for (const [x, z] of HOLES) add('mole-hole', x, z, { shade: 0, id: 8 }); { const L = [[SPOTS.poo.stand[0], SPOTS.poo.stand[1]], [-112, -78], ...HOLES]; for (let i = 0; i < 900 && L.length < 31 + HOLES.length; i++) { const x = -158 + rnd() * 134, z = -176 + rnd() * 100; if (L.some(q => Math.hypot(q[0] - x, (q[1] - z) * 1.3) < 14)) continue; L.push([x, z]); add('dirt', x, z, { shade: 0, id: 8, hot: 1 }); } } add('stump', SPOTS.walk.at[0], SPOTS.walk.at[1], { id: 10, shade: 15, hard: [18, 9], top: 'a-squirrel', hot: 1 }); block(SPOTS.itchy.at[0] - 9, SPOTS.itchy.at[1] - 6, SPOTS.itchy.at[0] + 9, SPOTS.itchy.at[1] + 6);
  // the dog park: things to play on, the board beside the gate. The gate itself opens and shuts (home.js, quest.js)
  add('notice', 1222, 124, { id: 23, shade: 12, hard: [10, 16] }); add('hurdle', 1420, 102, { shade: 14, hard: [20, 5] }); add('ring', 1510, 10, { shade: 12, hard: [18, 5] }); add('tunnel', 1370, 180, { shade: 24, hard: [31, 15] }); add('bench', 1590, 190, { k: 'k-bench', shade: 0, hard: [21, 9], mv: 1 });
  block(1198, -10, 1226, 14); block(1188, -30, 1206, -16);   // the old neighbour and her dog
  // the farm, the lake, the meadow: what stands there, and where something is buried
  add('mill', 1230, 1540, { shade: 40, hard: [36, 16] }); for (const [x, z] of [[1400, 1460], [1450, 1490], [1320, 1424], [1160, 1150]]) add('hay', x, z, { shade: 17, hard: [18, 8] }); add('crow', 1494, 1326, { shade: 10, hard: [9, 6] }); /* the boat: boat.js (round 34) */ add('oak', -1350, 1480, { shade: 50, hard: [38, 14], id: 43 });
  add('bucket', 104, -62, { k: 'k-bucket', shade: 0, mv: 1 });   // round 17: a toy basket outside. Last in the list, so everything else keeps its number
  // plants at the edge of the lake, beside the jetty
  for (const [n, x, z] of [['lk-reeds', -72, 1520], ['lk-reeds', -100, 1514], ['lk-iris', -50, 1510], ['lk-reeds', 74, 1522], ['lk-iris', 52, 1508], ['lk-iris', 98, 1516], ['lk-reeds', -150, 1536], ['lk-iris', 126, 1520]]) add(n, x, z, { shade: 12 });
  // round 2 of the wild friends: the hollow log in the forest (Noodle is in it) and a bin at the pond. The picture of the log is made in wild.js
  const LOG = { x: -1452, z: 96, w: 60 }, BIN = { x: -1150, z: -1168 }; add('log', LOG.x, LOG.z, { k: 'wd-log', shade: 0, hard: [30, 11] }); add('bin', BIN.x, BIN.z, { k: 'k-bin', shade: 0, hard: [9, 8] });
  const digs = Object.fromEntries(Object.entries(DIGS).map(([k, [x, z]], i) => [k, add('mound', x, z, { id: 24 + i, shade: 10, hot: 1 })]));
  const gate = open => block(PARK.gate[0] - 3, PARK.gate[1] - 30, PARK.gate[0] + 3, PARK.gate[1] + 30, open ? 0 : 1);

  /* ---------- buildings ---------- */
  // a house: four walls, two roof sides, two pointed ends. off: the roof is lifted away
  const side = (n, x1, z1, x2, z2, H, o = {}) => ({ n, o: [x1, o.y || 0, z1], u: [x2 - x1, 0, z2 - z1], v: [0, H, 0], ...o });
  // e1, e2: how far it hangs over at the front and at the back. Against another room it does not: it would stick through the wall there
  function roof(x1, z1, x2, z2, H, R, n, end, o = {}, e1 = 7, e2 = 7) { const zm = (z1 + z2) / 2, e = 7, dz = zm - z1, d1 = R * e1 / dz, d2 = R * e2 / dz, F = [{ n, o: [x2 + e, H - d1, z1 - e1], u: [x1 - x2 - 2 * e, 0, 0], v: [0, R + d1, dz + e1], rep: 1, ...o }, { n, o: [x1 - e, H - d2, z2 + e2], u: [x2 - x1 + 2 * e, 0, 0], v: [0, R + d2, -dz - e2], rep: 1, dim: 1, ...o }]; F.push({ n: end, o: [x1, H, z1], u: [0, 0, z2 - z1], v: [0, R, 0], rep: 1, tri: 1, ...o }, { n: end, o: [x2, H, z2], u: [0, 0, z1 - z2], v: [0, R, 0], rep: 1, tri: 1, dim: 1, ...o }); return F; }
  const fixed = [];
  for (const [x1, z1, x2, z2, H, Rf, look, front, s, r] of TOWN) { const f = look === 's'; fixed.push(side(f ? front : s, x1, z2, x2, z2, H, f ? {} : { rep: 1, dim: 1 }), side(f ? s : front, x2, z1, x1, z1, H, f ? { rep: 1 } : {}), side(s, x1, z1, x1, z2, H, { rep: 1 }), side(s, x2, z2, x2, z1, H, { rep: 1, dim: 1 }), ...roof(x1, z1, x2, z2, H, Rf, r, s)); }
  for (const [x, z, front, cloth] of STALLS) { const id = x === 40 ? 11 : 0; fixed.push(side(front, x - 28, z, x + 28, z, 49, { id }), side('s-wood', x - 28, z - 24, x - 28, z, 49, { rep: 1, id }), side('s-wood', x + 28, z, x + 28, z - 24, 49, { rep: 1, dim: 1, id }), side('s-wood', x + 28, z - 24, x - 28, z - 24, 49, { rep: 1, id }), { n: cloth, o: [x - 31, 41, z + 12], u: [62, 0, 0], v: [0, 24, -24], rep: 1, sv: 24 / 34, id, su: 1 }, { n: cloth, o: [x + 31, 41, z - 30], u: [-62, 0, 0], v: [0, 24, 18], rep: 1, sv: .8, id }); }
  FENCES.forEach(([a, b, c, e]) => fixed.push(side('fence', a, b, c, e, 24, { rep: 1, two: 1, thing: 1 })));
  for (const [a, b, c, e] of [[-70, -568, 150, -568], [436, -496, 436, -370], [606, -496, 606, -372]].map(([a, b, c, e]) => [...O(a, b), ...O(c, e)])) fixed.push(side('bunting', a, b, c, e, 18, { y: 44, rep: 1, two: 1, thing: 1 }));
  { const [x, z] = PARK.gate; fixed.push({ ...side('arch', x - 1, z - 37, x - 1, z + 37, 60, { two: 1, thing: 1, id: 17 }) }); for (const e of [-1, 1]) block(x - 4, z + e * 34 - 4, x + 4, z + e * 34 + 4); gate(false); }
  // the two halves of the gate. a: 0 shut, 1 open (they swing into the park)
  const leaves = a => { const [x, z] = PARK.gate, t = a * 1.75, s = Math.sin(t) * 27, c = Math.cos(t) * 27; return a < .01 ? [side('gate', x, z - 27, x, z + 27, 32, { two: 1, thing: 1, id: 17 })] : [side('gate-l', x, z - 27, x + s, z - 27 + c, 32, { two: 1, thing: 1, id: 17 }), side('gate-r', x + s, z + 27 - c, x, z + 27, 32, { two: 1, thing: 1, id: 17 })]; };
  for (const [a, b, c, e] of [[X0 + 8, Z0 + 8, X1 - 8, Z0 + 8], [X1 - 8, Z0 + 8, X1 - 8, Z1 - 8], [X1 - 8, Z1 - 8, X0 + 8, Z1 - 8], [X0 + 8, Z1 - 8, X0 + 8, Z0 + 8]]) for (let i = 0; i < 14; i++) fixed.push(side('bank', a + (c - a) * i / 14, b + (e - b) * i / 14, a + (c - a) * (i + 1) / 14, b + (e - b) * (i + 1) / 14, 84, { map: 1, peek: 0 }));
  // the lake: lily pads flat on the water, two with a flower, and the posts of the jetty
  for (const [x, z, r, n] of LILIES) fixed.push({ n: 'lk-pad' + n, o: [x - r, .7, z + r], u: [2 * r, 0, 0], v: [0, 0, -2 * r], two: 1, thing: 1, id: 14 });
  for (const [x, z] of [[-40, 1592], [40, 1592], [-40, 1561], [40, 1561]]) { const r = 2.6, H = 11, o = { rep: 1, thing: 1 }; fixed.push(side('s-wood', x - r, z + r, x + r, z + r, H, o), side('s-wood', x + r, z - r, x - r, z - r, H, o), side('s-wood', x - r, z - r, x - r, z + r, H, o), side('s-wood', x + r, z + r, x + r, z - r, H, { ...o, dim: 1 }), { ...o, n: 'lk-post', o: [x - r, H, z + r], u: [2 * r, 0, 0], v: [0, 0, -2 * r] }); }
  for (const f of fixed) f.part ??= partOf(f.o[0] + (f.u[0] + f.v[0]) / 2, f.o[2] + (f.u[2] + f.v[2]) / 2);

  /* ---------- the mist: every part you have not walked to yet ---------- */
  // open: one number for each part. Behind the mist nothing is drawn and nobody can go. The map is the same for everybody
  let open = Array(8).fill(false), clouds = [];
  const cloud = []; for (let q = 0; q < 8; q++) { // along the inner edge, along both sides, and some behind
    const a0 = (q - .5) * Math.PI / 4, ray = (a, far_) => { const s = Math.sin(a), c = -Math.cos(a), l = Math.min(Math.abs(s) > .01 ? YARD.x / Math.abs(s) : 1e9, c < 0 ? (90 - YARD.z1) / -c : (YARD.z2 - 90) / Math.max(.01, c)); return [s * (l + far_), 90 + c * (l + far_)]; };
    for (let i = 0; i < 18; i++) { const [x, z] = ray(a0 + (i + .5) / 18 * Math.PI / 4, 30 + rnd() * 22); cloud.push({ q, n: ['mist1', 'mist2', 'mist1'][i % 3], x, z, flip: i & 1 }); }
    for (let i = 0; i < 20; i++) { const [x, z] = ray(a0 + rnd() * Math.PI / 4, 90 + i * 42); cloud.push({ q, n: ['mist2', 'mist1', 'mist3'][i % 3], x, z, flip: rnd() < .5 ? 1 : 0 }); }
    for (const e of [0, 1]) for (let i = 0; i < 19; i++) { const [x, z] = ray(a0 + e * Math.PI / 4 + (e ? -1 : 1) * 14 / (840 + i * 58), 40 + i * 58); cloud.push({ q, by: (q + (e ? 1 : 7)) % 8, n: ['mist1', 'mist2'][i % 2], x, z, flip: i & 1 }); }
  }
  const isOpen = q => q < 0 || q > 7 || open[q];

  /* ---------- your own house ---------- */
  // rooms: the first one has the front door, in the middle of the garden. Every other one stands against a room that is already there, with a way through between them. sizes in metres
  const U = m => Math.round(85 + 34 * m) + (m === 3 ? 0 : 0), TH = 8.5, GAP = 17, STEP = 8.5, LIM = { x: YARD.x - GRID, z: YARD.z2 - GRID };   // how big a room of m metres is in the picture. A room of 3 by 3 is the room everybody starts with
  let gaps = [], plan = null, kitted = [];
  // f: the floor you chose for a room (a name in FLOORS)
  const TILED = { kitchen: 1, bath: 1 }, floorOf = r => { const n = FLOORS[r.f] || (TILED[r.k] ? 12 : 7); return window.Craft ? Craft.floor(r, n) : n; };
  // x and z: its corner at the back left, on a grid of STEP (saved with the room). A room without them looks for a free place itself, as before round 15
  const box_ = (r, i) => { const W = U(r.w), D = U(r.d); return !i ? { ...r, x1: 93.5 + (r.e || 0) - W, z1: 0, x2: 93.5 + (r.e || 0), z2: D, i } : { ...r, x1: r.x, z1: r.z, x2: r.x + W, z2: r.z + D, i }; }, clash = (q, L) => L.some(o => q.x1 - TH < o.x2 - .1 && q.x2 + TH > o.x1 + .1 && q.z1 - TH < o.z2 - .1 && q.z2 + TH > o.z1 + .1) || q.x1 < -LIM.x || q.x2 > LIM.x || q.z1 < 0 || q.z2 > LIM.z;
  // do two rooms share a wall that is long enough for a way through? Then: where it is
  function touch(o, q) { for (const [a, b] of [[o, q], [q, o]]) { if (Math.abs(b.x1 - a.x2 - TH) < .1) { const p = Math.max(a.z1, b.z1), e = Math.min(a.z2, b.z2); if (e - p >= 60) return { a: a.i, b: b.i, v: 0, c: Math.min(e - 30, p + Math.max(62, (e - p) * .6)), p: a.x2, q: b.x1, l: e - p }; } if (Math.abs(b.z1 - a.z2 - TH) < .1) { const p = Math.max(a.x1, b.x1), e = Math.min(a.x2, b.x2); if (e - p >= 60) return { a: a.i, b: b.i, v: 1, c: (p + e) / 2, p: a.z2, q: b.z1, l: e - p }; } } return null; }
  function lay(list) {
    const L = [], G = []; list.forEach((r, i) => {
      if (!i || r.x !== undefined) { const q = box_(r, i); if (i && clash(q, L)) q.none = 1; return L.push(q); } let put = null;
      for (const s of ['w', 'e', 's']) for (const o of L) { if (put) break; const [x, z] = s === 'w' ? [o.x1 - TH - U(r.w), o.z1] : s === 'e' ? [o.x2 + TH, o.z1] : [o.x1, o.z2 + TH], q = box_({ ...r, x, z }, i); if (!clash(q, L) && touch(o, q)) put = q; }
      L.push(put || { ...r, i, none: 1, x1: 0, x2: 0, z1: -1e5, z2: -1e5 });
    });
    // from the first room to all others, always through the longest shared wall. A room nobody can get to does not count
    const in_ = new Set([0]); while (in_.size < L.length) { let best = null; for (const i of in_) for (const q of L) if (!in_.has(q.i) && !q.none) { const g = touch(L[i], q); if (g && (!best || g.l > best.l)) best = { ...g, to: q.i }; } if (!best) break; in_.add(best.to); G.push(best); } for (const q of L) if (!in_.has(q.i)) q.none = 1;
    return [L, G];
  }
  // list: [{ k: kind, w, d }]. It gives back false when there is no space left in the garden
  function build(list) {
    const [L, G] = lay(list), key = JSON.stringify(list) + open; if (L.some(r => r.none)) return false; if (key === plan) return true; plan = key; rooms = L; gaps = G; walls.fill(0); for (const r of L) rows(r.x1 - 13, r.z1 - 12, r.x2 + 12, r.z2 + 11, i => { walls[i] = 1; });
    kitted = L.flatMap(furnish); kitted.forEach((q, i) => { q.no = i; }); paintLand(); return true;
  }
  function paintLand() {
    full.set(soil); const paint = (x1, z1, x2, z2, v) => { for (let z = Math.floor((z1 - Z0) / CELL); z * CELL + Z0 + 1 < z2; z++) for (let x = Math.floor((x1 - X0) / CELL); x * CELL + X0 + 1 < x2; x++) if (x * CELL + X0 + 1 > x1 && z * CELL + Z0 + 1 > z1) full[z * w + x] = v; };
    for (const r of rooms) paint(r.x1 - TH, r.z1 - TH, r.x2 + TH, r.z2 + TH, 10); for (const r of rooms) paint(r.x1, r.z1, r.x2, r.z2, floorOf(r)); for (const g of gaps) { const n = floorOf(rooms[g.a]); g.v ? paint(g.c - GAP, g.p - 1, g.c + GAP, g.q + 1, n) : paint(g.p - 1, g.c - GAP, g.q + 1, g.c + GAP, n); }
    tubs = pools.filter(q => homeOf(q) >= 0); poolPaint(full, tubs);
    for (const r of rooms) box(full, r.x1 - TH, r.z1 - TH, r.x2 + TH, r.z2 + TH, 92); for (const k in pieces) { const [a, b, c, e] = ends(k); box(full, a, b - 1, c, e + 1, 16); } d.set(full); if (!open.every(Boolean)) for (let i = 0; i < d.length; i++) if (part[i] < 8 && !open[part[i]]) d[i] = 11;
    // on the map the mist goes on past the edge of the world, so no field or mud runs out of the picture
    if (ring && !open.every(Boolean)) { const H = d.length / w; for (let x = 0; x < w; x++) d[x] = d[(H - 1) * w + x] = 11; for (let z = 0; z < H; z++) d[z * w] = d[z * w + w - 1] = 11; } map.v++; seen_ = null;
  }
  // which parts are open now
  let ring = 0; function show(list, onMap = 0) { const n = Array.from({ length: 8 }, (_, i) => !!list[i]); if (n.join() === open.join() && ring === onMap) return; open = n; ring = onMap; plan = null; puff(); }   // walk.js builds the house right after this, and that paints the land
  const puff = () => { seen_ = null; clouds = cloud.filter(c => !open[c.q] && (c.by === undefined || open[c.by])).map(c => ({ n: c.n, x: c.x, z: c.z, flip: c.flip, shade: 0, mist: c.q, id: 29 })); }
  const inside = (x, z) => { for (const r of rooms) if (x > r.x1 && x < r.x2 && z > r.z1 && z < r.z2) return r.i + 1; return 0; }, indoors = (x, z) => inside(x, z) || gaps.some(g => g.v ? Math.abs(x - g.c) < GAP && z >= g.p && z <= g.q : Math.abs(z - g.c) < GAP && x >= g.p && x <= g.q);
  // things you cannot walk through in the other rooms: x, z, half as wide, half as deep, high, and the pictures of their sides
  const KIT = { kitchen: [['f-kitchen', 'f-worktop', 30, 11], ['f-fridge', 's-cream', 62, 11]], bed: [['bed'], ['f-wardrobe', 's-wood', 72, 10]], bath: [['f-tub', 'f-tub2', 40, 16, 23], ['f-sink', 's-wood', 62, 9], ['f-loo', 's-cream', 36, 14], ['f-towels', 's-wood', 46, 5]], living: [['f-books', 's-wood', 62, 8]], study: [['f-desk', 's-wood', 46, 12, 28], ['f-books', 's-wood', 62, 8]], hall: [['f-wardrobe', 's-wood', 72, 10]] };
  // PIECE: every big thing, half as wide and deep, how high, its front, top and sides. A room with a list of its own (r.g: [[name, x, z, turned]], seen from its corner) has what you chose; without one it is furnished by itself
  const PIECE = { 'f-kitchen': [31, 11, 30, 30, 'f-worktop', 's-wood', 'Kitchen'], 'f-fridge': [16, 11, 62, 62, 's-cream', 's-cream', 'Fridge'], bed: [23, 42, 17, 17, 'b-top', 's-wood', 'Your bed'], 'f-wardrobe': [22, 10, 72, 72, 's-wood', 's-wood', 'Wardrobe'], 'f-tub': [30.5, 16, 40, 23, 'f-tub2', 's-cream', 'Bath'], 'f-sink': [16, 9, 62, 24, 's-cream', 's-wood', 'Sink'], 'f-loo': [9, 13.5, 36, 16, 's-cream', 's-cream', 'Toilet'], 'f-towels': [13, 5, 46, 46, 's-wood', 's-wood', 'Towels'], 'f-books': [22, 8, 62, 62, 's-wood', 's-wood', 'Bookcase'], 'f-desk': [22, 12, 46, 28, 's-wood', 's-wood', 'Desk'] };
  for (const n in PIECE) if (ATLAS.r[n]) PIECE[n][0] = ATLAS.r[n][2] / 2;
  // round 22: these are not boxes but solid things (make.js): [picture, how far to its right, how far to its front, shadow]
  const SOLID = { 'f-tub': [['k-bath', -3.5, 0, 25], ['k-shower', 11, 0, 0]], 'f-sink': [['k-sink', 0, 0, 14]], 'f-loo': [['k-loo', 0, 0, 9]], 'f-towels': [['k-towels', 0, 0, 10]] }; for (const n in Furni.FOR) SOLID[n] = [[Furni.FOR[n], 0, 0, 0]];   // round 43: how those stand and open is in furni.js
  // a place seen from a big thing: a to its right, b to its front, as it is turned
  const from = (q, a, b) => { const c = [1, 0, -1, 0][q.t & 3], s = [0, 1, 0, -1][q.t & 3]; return { x: q.x + a * c - b * s, z: q.z + a * s + b * c }; };
  const piece = (n, x, z, t = 0, own) => { const s = own?.s, e = s ? Craft.half(n, s) : [0, 0], p0 = PIECE[n], p = [p0[0] + e[0], p0[1] + e[1], ...p0.slice(2)], o = t % 2; return { n, bed: n === 'bed' ? 1 : 0, x, z, t, a: o ? p[1] : p[0], b: o ? p[0] : p[1], la: p[0], lb: p[1], h: p[2], th: p[3], top: p[4], e: p[5], ...(own?.c ? { c: own.c } : {}), ...(s ? { s } : {}) }; };
  const doorIn = f => gaps.some(g => g.v ? Math.abs(g.c - f.x) < f.a + 18 && f.z - f.b < g.q + 26 && f.z + f.b > g.p - 26 : Math.abs(g.c - f.z) < f.b + 18 && f.x - f.a < g.q + 26 && f.x + f.a > g.p - 26);
  // the house as it is saved. all: with every big thing where it stands now
  const list = all => rooms.map((r, i) => ({ k: r.k, w: r.w, d: r.d, ...(r.c ? { c: r.c } : {}), ...(r.f ? { f: r.f } : {}), ...(r.fc ? { fc: r.fc } : {}), ...(r.wn ? { wn: r.wn } : {}), ...(r.pc ? { pc: r.pc } : {}), ...(i ? { x: r.x1, z: r.z1 } : r.e ? { e: r.e } : {}), ...(all ? { g: kitted.filter(q => q.r === i).map(q => [q.n, Math.round((q.x - r.x1) * 4) / 4, Math.round((q.z - r.z1) * 4) / 4, q.t & 3, ...(q.c || q.s ? [{ ...(q.c ? { c: q.c } : {}), ...(q.s ? { s: q.s } : {}) }] : [])]) } : r.g ? { g: r.g } : {}) }));
  function furnish(r) {
    if (r.g) { const ri = rooms.indexOf(r); return r.g.filter(q => PIECE[q[0]]).map(([n, x, z, t, o_], j) => { const f = piece(n, r.x1 + x, r.z1 + z, t || 0, o_), in_ = () => { f.x = Math.max(r.x1 + f.a + 1.5, Math.min(r.x2 - f.a - 1.5, f.x)); f.z = Math.max(r.z1 + f.b + 1.5, Math.min(r.z2 - f.b - 1.5, f.z)); }; in_();
      // a new way through goes before the things that stood there: they step aside
      if (doorIn(f)) { const [x0, z0] = [f.x, f.z]; let best = null; for (let a = r.x1 + f.a + 1.5; a <= r.x2 - f.a - 1.5; a += 8.5) for (let b = r.z1 + f.b + 1.5; b <= r.z2 - f.b - 1.5; b += 8.5) { const l = Math.hypot(a - x0, b - z0); if ((!best || l < best[0]) && !doorIn({ ...f, x: a, z: b })) best = [l, a, b]; } if (best) [, f.x, f.z] = best; } return { ...f, r: ri, j }; }); }
    return auto(r).map((f, j) => ({ ...piece(f.bed ? 'bed' : f.n, f.x, f.z, f.t || 0), r: f.r, j }));
  }
  function auto(r) {
    if (!r.i) return []; const L = [], ri = rooms.indexOf(r), door_ = f => gaps.some(g => g.v ? Math.abs(g.c - f.x) < f.a + 24 && (Math.abs(g.p - f.z) < f.b + 34 || Math.abs(g.q - f.z) < f.b + 34) : Math.abs(g.c - f.z) < f.b + 24 && (Math.abs(g.p - f.x) < f.a + 34 || Math.abs(g.q - f.x) < f.a + 34)), hit = f => L.some(o => Math.abs(o.x - f.x) < o.a + f.a + 5 && Math.abs(o.z - f.z) < o.b + f.b + 5);
    // each thing takes the first free place along the wall at the back. Never in a way through
    for (const q of KIT[r.k] || []) {
      const bed = q[0] === 'bed', a = PIECE[q[0]][0], b = bed ? 42 : q[3], f0 = bed ? { bed: 1, a, b, h: 17 } : { n: q[0], top: q[1], a, b, h: q[2], th: q[4] || q[2] }; let put = null;
      const xs = []; for (let x = r.x1 + 8 + a; x <= r.x2 - 7 - a; x += 6) xs.push(x); if (bed) xs.reverse(); for (const z of [r.z1 + b + (bed ? 5 : 1.5)]) for (const x of xs) { const f = { ...f0, x, z, r: ri }; if (!put && !door_(f) && !hit(f)) put = f; } if (!put && r.k === 'bath' && !bed) for (const t of [3, 1]) for (let z = r.z1 + 62; z < r.z2 - a - 8 && !put; z += 6) { const f = { ...f0, a: b, b: a, t, x: t === 3 ? r.x1 + b + 1.5 : r.x2 - b - 1.5, z, r: ri }; if (!door_(f) && !hit(f)) put = f; } if (put) L.push(put);
    } return L;
  }
  function boxes(q) {
    const F = [], y = q.y || 0, c = [1, 0, -1, 0][q.t & 3], s = [0, 1, 0, -1][q.t & 3], turn = (x, z) => [x * c - z * s, x * s + z * c], x1 = -q.la, x2 = q.la, z1 = -q.lb, z2 = q.lb, o = { peek: 0, thing: 1, bias: -.4, id: 400 + (q.no || 0) };
    if (SOLID[q.n]) { if (q.n === 'f-tub') { const r = rooms[q.r], L = [[-23.5, 18], [16.5, 18], [-23.5, 33], [16.5, 33]].map(p => from(q, ...p)); if (r && !y && L.every(p => p.x > r.x1 && p.x < r.x2 && p.z > r.z1 && p.z < r.z2)) F.push({ n: 'bt-mat', o: [-23.5, .3, 33], u: [40, 0, 0], v: [0, 0, -15], ...o, bias: -.3 }); } }
    if (window.Craft?.on && (q.c || q.s)) for (const f of F) f.n = Craft.kit(q, f.n);
    for (const f of F) { const [a, b] = turn(f.o[0], f.o[2]), [ux, uz] = turn(f.u[0], f.u[2]), [vx, vz] = turn(f.v[0], f.v[2]); f.o = [a + q.x, f.o[1] + y, b + q.z]; f.u = [ux, f.u[1], uz]; f.v = [vx, f.v[1], vz]; } return F;
  }
  // the sides of a room: [name, the way it looks into the room, where it starts, which way it runs, how long]
  const SIDES = r => [['n', 0, 1, r.x1, r.z1, 1, 0, r.x2 - r.x1], ['w', 1, 0, r.x1, r.z2, 0, -1, r.z2 - r.z1], ['e', -1, 0, r.x2, r.z1, 0, 1, r.z2 - r.z1], ['s', 0, -1, r.x2, r.z2, -1, 0, r.x2 - r.x1]];
  const holes = (r, s) => gaps.filter(g => g.v ? s === 's' && g.a === r.i || s === 'n' && g.b === r.i : s === 'e' && Math.abs(g.p - r.x2) < .1 && (g.a === r.i || g.b === r.i) || s === 'w' && Math.abs(g.q - r.x1) < .1 && (g.a === r.i || g.b === r.i)).map(g => g.c);
  // how much of a side has another room behind it
  const behind = (r, s) => rooms.filter(o => o !== r && (s === 'w' ? Math.abs(o.x2 + TH - r.x1) < .1 : s === 'e' ? Math.abs(o.x1 - TH - r.x2) < .1 : s === 's' ? Math.abs(o.z1 - TH - r.z2) < .1 : Math.abs(o.z2 + TH - r.z1) < .1) && (s === 'w' || s === 'e' ? o.z1 < r.z2 && o.z2 > r.z1 : o.x1 < r.x2 && o.x2 > r.x1)).map(o => s === 'w' || s === 'e' ? [o.z1 - TH, o.z2 + TH] : [o.x1 - TH, o.x2 + TH]);
  const less = (L, cut) => cut.reduce((A, [a, b]) => A.flatMap(([p, q]) => b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]].filter(e => e[1] - e[0] > .5)), L);
  const LOOK = { out: '', roof: 'red', style: '' };   // the colours of the outside: set by edit.js from S.paint
  // dip (with low): the walls are on their way down or up, 1 = all the way down. He goes through the front door then, or you look over the walls at him (round 31). door: 0 shut, 1 all the way open into the room, under 0 it swings out into the garden
  // lift: 0 the roof is on, 1 it is gone. room: we are inside, so the sides near us are cut low, and the walls of the other rooms too, unless they stand behind this one. now: the room we are in
  function house({ room, lift, door, yaw, pic, out, now = 0, low: flat, high, holed = 1, dip }) {
    const F = [], sty = LOOK.style, hueO = sty ? 0 : HUES.indexOf(LOOK.out) + 1, WALL_ = sty ? 'hw-' + sty : hueO ? 's-paint' : 's-cream', FRONT = sty ? 'hf-' + sty : hueO ? 'h-paint' : 'h-home', low = 9, wallH = room ? lift > .02 ? Math.max(96, 138 + 170 * (1 - lift)) : 138 : 93, tall = room && lift <= .02 ? 1 : 0, eye = [Math.sin(yaw), -Math.cos(yaw)], a = door * 2.95, ajar = Math.abs(door) > .007, move = !!flat && dip !== undefined, seen = room || lift > .02 || ajar || out < 2, me = rooms[now] || rooms[0], pk = room || !holed ? 0 : 1, DX = [14.5, 45.5];   // DX: the front door, from left to right. holed: a hole in the walls round the dog (only on the map: near by the house is cut low instead, or it stays whole)
    // eye points where we look. A side that looks at us stands behind the room
    const away = (nx, nz) => nx * eye[0] + nz * eye[1] < .04, back = r => r === me || SIDES(me).some(([s, nx, nz]) => away(nx, nz) && (s === 'n' ? r.z2 < me.z1 : s === 's' ? r.z1 > me.z2 : s === 'w' ? r.x2 < me.x1 : r.x1 > me.x2)), up = r => (!flat || move && room) && (!room || back(r)), sunk = move ? low + ((room ? Math.min(138, wallH) : 93) - low) * (1 - dip) : low;
    for (const r of rooms) {
      const high = up(r), hut = !room ? 0 : high ? 1 : 0;
      for (const [s, nx, nz, sx, sz, dx, dz, len] of SIDES(r)) {
        const H_ = holes(r, s), pos = c => dx ? (c - sx) * dx : (c - sz) * dz, G = H_.map(c => [pos(c) - GAP, pos(c) + GAP]), S_ = less([[0, len]], G), P = t => [sx + dx * t, sz + dz * t], far_ = away(nx, nz), front = s === 'n' && !r.i, T_ = !room || hut && far_;
        // inside
        if (seen && (!room || far_)) {
          const ao = (p, q) => (p < 1 ? 1 : 0) + (q > len - 1 ? 2 : 0), hue = HUES.indexOf(r.c) + 1, o = T_ && !flat ? { tall, top: tall ? undefined : wallH, hue, peek: pk } : { top: T_ ? sunk : low, hue, peek: 0 }, put = (n, p, q, e = {}) => { const [x1, z1] = P(p), [x2, z2] = P(q); F.push(side(n, x1, z1, x2, z2, 138, { ...o, ao: ao(p, q), ...e })); };
          // the hole of a window has sides, a sill and a top, as deep as the wall
          const reveal = p => { if (!room || !T_ || flat || wallH < 90) return; const [x1, z1] = P(p), [x2, z2] = P(p + 55), ox = -nx * TH, oz = -nz * TH, e = { rep: 1, two: 1, peek: pk, thing: 1 }; for (const [x, z, dim] of [[x1, z1, 1], [x2, z2, 0]]) F.push({ n: 'rim', o: [x, 21, z], u: [ox, 0, oz], v: [0, 60, 0], ...e, dim }); for (const [y, dim] of [[21, 0], [81, 1]]) F.push({ n: 'rim', o: [x1, y, z1], u: [x2 - x1, 0, z2 - z1], v: [ox, 0, oz], ...e, dim }); };
          const hung = window.Hang?.inside(F, r, s, { S_, o, ao, T_, flat, room, wallH, pk });   // windows and pictures of your own (hang.js)
          if (hung) ; else if (front) { const m = len - 187 - (r.e || 0); if (m > .5) put('plain', 0, m, { rep: 1 }); put('wall', m, m + 187); reveal(m + 39); if (r.e > .5) put('plain', m + 187, len, { rep: 1 }); }
          else { const pic = !r.i ? { w: 'plainwin', e: 'plainpic' }[s] : s === 'n' && !kitted.some(q => q.z < r.z1 + 20 && q.x > r.x1 && q.x < r.x2) || s === 'w' ? 'plainwin' : s === 'e' ? 'plainpic' : null, lone_ = !behind(r, s).length; let used = 0; for (const [p, q] of S_) { if (pic && !used && q - p >= 186.5 && (lone_ || pic === 'plainpic')) { used = 1; const m = (q - p - 187) / 2; if (m > .5) { put('plain', p, p + m, { rep: 1 }); put('plain', q - m, q, { rep: 1 }); } put(pic, p + m, q - m); if (pic === 'plainwin') reveal(p + m + 66 * (q - p - 2 * m) / 187); } else put('plain', p, q, { rep: 1 }); } }
          // where a high wall stops beside a low one you see how thick it is
          if (room && T_ && !flat) for (const [t_, k] of [[0, 1], [len, -1]]) if (!away(dx * k, dz * k)) { const [x, z] = P(t_); F.push({ n: 'rim', o: [x, 0, z], u: [-nx * TH, 0, -nz * TH], v: [0, wallH, 0], rep: 1, two: 1, peek: pk, thing: 1, dim: dx * k > 0 || dz * k > 0 ? 1 : 0 }); }
          if (r.k === 'bath' && T_ && !flat && !hung) for (const [p, q] of S_) { const [a1, c1] = P(p), [a2, c2] = P(q); F.push(side('bt-tile', a1 + nx * .25, c1 + nz * .25, a2 + nx * .25, c2 + nz * .25, 46, { rep: 1, peek: pk, bias: -.2, thing: 1, ao: ao(p, q) })); }
          if (room && T_ && !flat && wallH > 90) window.Season?.wall(F, P, len, Math.min(112, wallH - 20), { hue: 0, peek: pk });
          for (const [p, q] of G) if (T_ && (!flat || sunk > 76)) { const [x1, z1] = P(p), [x2, z2] = P(q), e = .35, b = 3; F.push(side('plain-up', x1, z1, x2, z2, 66, { ...o, y: 72, rep: 1, top: o.top === undefined ? undefined : Math.max(0, o.top - 72) })); for (const [f, g, y, hh] of [[p - b, p, 0, 75], [q, q + b, 0, 75], [p, q, 72, 3]]) { const [a1, c1] = P(f), [a2, c2] = P(g); F.push(side('rim', a1 + nx * e, c1 + nz * e, a2 + nx * e, c2 + nz * e, hh, { y, rep: 1, peek: pk, bias: -.3, thing: 1 })); } }
        }
        // the edge of the wall, from above. Two rooms share one
        const B_ = behind(r, s), mineToo = nx > 0 || nz > 0, outX = -nx * TH, outZ = -nz * TH, lowNow = room && !(hut && far_), y = flat ? T_ ? sunk : low : room ? lowNow ? low : wallH : 93;
        if (room || lift > .02) {
          const shared = B_.length && rooms.some(o => o !== r && up(o) && room && back(o) && o === me && away(-nx, -nz)), dup = B_.length && mineToo && room;
          for (const [p, q] of less([[-TH, len + TH]], y < 72 ? front ? [...G, DX.map(x => x - r.x1)] : G : [])) { const [x1, z1] = P(p), [x2, z2] = P(q); if ((!tall || lowNow) && !shared) F.push({ n: 'rim', o: [Math.min(x1, x2, x1 + outX, x2 + outX), dup ? y - .1 : y, Math.min(z1, z2, z1 + outZ, z2 + outZ)], u: [Math.abs(x2 - x1) + Math.abs(outX), 0, 0], v: [0, 0, Math.abs(z2 - z1) + Math.abs(outZ)], rep: 1, two: 1, peek: pk, bias: -.6, thing: 1 }); if (room && !far_) F.push(side('rim', Math.max(r.x1, Math.min(r.x2, x1)), Math.max(r.z1, Math.min(r.z2, z1)), Math.max(r.x1, Math.min(r.x2, x2)), Math.max(r.z1, Math.min(r.z2, z2)), low, { rep: 1, peek: 0 })); }
        }
        if (seen && !flat && (!room || hut && far_)) for (const [p, q] of G) { const [x1, z1] = P(p), [x2, z2] = P(q); F.push({ n: 'rim', o: [Math.min(x1, x2, x1 + outX, x2 + outX), 72, Math.min(z1, z2, z1 + outZ, z2 + outZ)], u: [Math.abs(x2 - x1) + Math.abs(outX), 0, 0], v: [0, 0, Math.abs(z2 - z1) + Math.abs(outZ)], rep: 1, two: 1, dim: 1, peek: pk }); }
        if (seen) for (const t of G.flat()) { const [x, z] = P(t), jh = flat ? Math.min(72, T_ ? sunk : low) : room ? hut && far_ ? 72 : low : 72; F.push({ n: 'rim', o: [x, 0, z], u: [outX, 0, outZ], v: [0, jh, 0], rep: 1, two: 1, dim: 1, peek: pk }); }
        // outside. When we are in the room only a low edge is left
        const cut = room ? low : flat ? sunk : 93, ax = sx - nx * TH, az = sz - nz * TH, world = less([[-TH, len + TH]], B_.map(([p, q]) => [pos(p), pos(q)].sort((m, n) => m - n)).map(([p, q]) => [p, q]));
        if (!room || !far_ || lowNow) for (const [p, q] of world) { const pt = t => [ax + dx * t, az + dz * t], [x1, z1] = pt(q), [x2, z2] = pt(p), o = { top: cut, dim: nx < 0 || nz < 0 ? 1 : 0, peek: pk, hue: hueO };
          if (!room && !flat) window.Season?.eave(F, x1 - nx * .5, z1 - nz * .5, x2 - nx * .5, z2 - nz * .5, { dim: o.dim, peek: pk });
          if (window.Hang?.outside(F, r, s, { p, q, pt, o, wall: WALL_, room, flat, pk })) ; else if (front) { const m = len - 187 - (r.e || 0), [mx, mz] = pt(m), [kx, kz] = pt(m + 187); F.push(side(FRONT, kx, kz, mx, mz, 93, o)); F.push(side(WALL_, x1, z1, kx, kz, 93, { ...o, rep: 1 })); if (!room && !flat && r.e > 60) { const [a1, c1] = pt(m + 187 + r.e / 2 + 20), [a2, c2] = pt(m + 187 + r.e / 2 - 20); F.push(side('win9', a1, c1 - .4, a2, c2 - .4, 46, { y: 30, peek: pk, bias: -.4, dim: 0 })); } if (m - p > .5) { F.push(side(WALL_, mx, mz, x2, z2, 93, { ...o, rep: 1 })); if (!room && !flat && m - p > 60) F.push(side('win9', mx - (m - p) / 2 + 20, mz - .4, mx - (m - p) / 2 - 20, mz - .4, 46, { y: 30, peek: pk, bias: -.4, dim: 0 })); } }
          else { F.push(side(WALL_, x1, z1, x2, z2, 93, { ...o, rep: 1 })); if (!room && !flat && q - p > 90) { const n = Math.max(1, Math.round((q - p) / 130)); for (let i = 0; i < n; i++) { const [m1, k1] = pt(q - (q - p) * (i + .5) / n + 20), [m2, k2] = pt(q - (q - p) * (i + .5) / n - 20), e = .4; F.push(side('win9', m1 - nx * e, k1 - nz * e, m2 - nx * e, k2 - nz * e, 46, { y: 30, peek: pk, bias: -.4, dim: o.dim })); } } } }
      }
      if (!room && out === 2 && lift < .98) F.push(...roof(r.x1 - TH, r.z1 - TH, r.x2 + TH, r.z2 + TH, 93 + lift * 190, Math.max(44, Math.min(86, (r.z2 - r.z1 + 10) * .315)), sty ? 'hr-' + sty : window.Craft ? Craft.roof(ROOFS[LOOK.roof] || 'r-red') : ROOFS[LOOK.roof] || 'r-red', WALL_, { su: 1, hue: hueO, peek: pk }, behind(r, 'n').length ? 0 : 7, behind(r, 's').length ? 0 : 7));
    }
    if (!room && out === 2 && !window.Edit?.on) for (const f of F) f.id ||= 3;   // a tap on the house is a tap on its door (plane/edits/enter.py)
    // zoomed out you look down into every room, so its things are all there (round 22). Only one that would stand between you and the dog is left out
    const HIGH = { 'f-wardrobe': 74, 'f-books': 64, 'f-sink': 63, 'f-fridge': 64, 'f-towels': 46, 'f-loo': 36 }, hides = q => { const x = q.x - high[0], z = q.z - high[1], f = -(x * eye[0] + z * eye[1]); return HIGH[q.n] && high[2] > .5 || f > 0 && f < (HIGH[q.n] || 32) * 1.6 && Math.abs(x * eye[1] - z * eye[0]) < Math.max(q.a, q.b) + 12; };
    // outside, looking through the open house at him: what would stand before him is left out
    const before = q => { const x = q.x - high[0], z = q.z - high[1], f = -(x * eye[0] + z * eye[1]), H = q.n === 'f-tub' ? 84 : HIGH[q.n] || 32; return f > 0 && f < H * 3 && Math.abs(x * eye[1] - z * eye[0]) < Math.max(q.a, q.b) + 14; };
    if (seen) for (const q of kitted) if (high && !room ? !before(q) : flat && !(move && room) || !room || up(rooms[q.r]) || high && !hides(q)) { F.push(...boxes(q)); if (SOLID[q.n]) { F.solid ||= []; for (const [k, a, b, sh, turn_ = 0, up_ = 0] of Furni.parts(q) || SOLID[q.n]) F.solid.push({ n: k, k: window.Craft ? Craft.kit(q, k) : k, ...from(q, k === 'k-shower' && q.s ? a + Craft.half(q.n, q.s)[0] : a, b), y: (q.y || 0) + up_, a: (q.t & 3) * Math.PI / 2 + turn_, id: 400 + (q.no || 0), solid: 1, shade: q.y ? 0 : sh }); } }   // things in a room in front of us would stand in the way
    const jamb = flat && !move ? low : 72; { const e = { n: 'rim', rep: 1, two: 1, peek: pk, id: 3 }; F.push({ ...e, o: [DX[0], 0, 0], u: [0, 0, -TH], v: [0, jamb, 0], dim: 1 }, { ...e, o: [DX[1], 0, -TH], u: [0, 0, TH], v: [0, jamb, 0], thing: 1 }); if (jamb === 72) F.push({ ...e, o: [DX[0], 72, 0], u: [31, 0, 0], v: [0, 0, -TH], dim: 1 }); }
    // the front door is a board: two sides, two edges and a top. It turns on its left edge, both ways. It always stands there, also when the walls are down
    const doors = !flat && (!room || up(rooms[0])); if (!flat || move) {
      const T = 3, ux = 31 * Math.cos(a), uz = 31 * Math.sin(a), nx = Math.sin(a) * T, nz = -Math.cos(a) * T, x = DX[0], z = .4, e = { two: 1, id: 3, peek: 1 }, lit = Math.abs(door) > .5 ? 1 : 0;
      F.push(side('leaf', x, z, x + ux, z + uz, 72, { ...e, thing: 1, dim: lit }), side('leaf', x + nx, z + nz, x + nx + ux, z + nz + uz, 72, { ...e, thing: 1 }));
      if (ajar) F.push(side('leaf-e', x + ux, z + uz, x + ux + nx, z + uz + nz, 72, { ...e, rep: 1, thing: 1 }), side('leaf-e', x, z, x + nx, z + nz, 72, { ...e, rep: 1, dim: 1 }), { ...e, n: 'leaf-e', o: [x, 72, z], u: [ux, 0, uz], v: [nx, 0, nz], rep: 1, dim: 1 });
      window.Season?.door(F, x, z, ux, uz, { dim: lit, peek: pk, id: 3 });
    }
    if (doors && seen && pic) F.push(side('portrait', 50, .5, 83, .5, 37, { y: 54, thing: 1, peek: room ? 0 : 1 }));
    if (room && lift < .98 && (move ? dip < .9 : !flat)) F.push({ n: 'ceil', o: [eye[0] < 0 ? me.x1 : me.x2 - 573.5, 138 + 150 * Math.max(lift, move ? dip : 0), eye[1] < 0 ? me.z1 : me.z2 - 571], u: [573.5, 0, 0], v: [0, 0, 571], rep: 1, peek: 0, dim: 0 });
    if (!room && ajar && lift < .02) for (const r of rooms) F.push({ n: 'ceil', o: [r.x1, 92.5, r.z1], u: [r.x2 - r.x1, 0, 0], v: [0, 0, r.z2 - r.z1], rep: 1, peek: 0, dim: 1 });   // every room: you look right through the house
    F.up = up; return F;
  }
  // the gates of the garden: open when a part behind them is
  const yardGates = all => YARD.gates.flatMap(([x, z, v, P]) => { const o = all || P.some(q => open[q]), e = v ? (n, a, b) => side(n, x, z + a, x, z + b, 32, { two: 1, thing: 1, id: 28, part: -1 }) : (n, a, b) => side(n, x + a, z, x + b, z, 32, { two: 1, thing: 1, id: 28, part: -1 }); return o ? [e('gg-l', -33, -11), e('gg-r', 11, 33)] : [e('gg-shut', -33, 33)]; });
  const gateOpen = i => YARD.gates[i][3].some(q => open[q]);
  /* ---------- finding the way: over the squares, in straight stretches ---------- */
  const shutGate = (x, z) => { for (let i = 0; i < 4; i++) { const [a, b, v] = YARD.gates[i]; if ((v ? Math.abs(x - a) < 6 && Math.abs(z - b) < 36 : Math.abs(z - b) < 6 && Math.abs(x - a) < 36) && !gateOpen(i)) return true; } return false; }
  const at = (x, z) => Math.max(0, Math.min(shh - 1, Math.floor((z - Z0) / S))) * sw + Math.max(0, Math.min(sw - 1, Math.floor((x - X0) / S))), free = (x, z) => { const i = at(x, z); return !stop[i] && !walls[i] && !fen[i] && (zone[i] === 8 || open[zone[i]]) && !shutGate(x, z); }, dry = (x, z) => { const i = at(x, z); return !wet[i] && !tub[i] && free(x, z); }, water = (x, z) => { const i = at(x, z); return !!(wet[i] || tub[i]); }, mid = i => ({ x: X0 + (i % sw + .5) * S, z: Z0 + (Math.floor(i / sw) + .5) * S });
  const sight = (a, b, free = dry) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 4); for (let i = 1; i < n; i++) if (!free(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  function near(x, z, free = dry) { if (free(x, z)) return { x, z }; for (let r = 8; r < 420; r += 8) for (let a = 0; a < 16; a++) { const X = x + Math.cos(a * .3927) * r, Z = z + Math.sin(a * .3927) * r; if (X > X0 && X < X1 && Z > Z0 && Z < Z1 && free(X, Z)) return { x: X, z: Z }; } return { x, z }; }
  // over land, unless he starts or ends in the water (swim)
  function route(from, to, swim = water(from.x, from.z) || water(to.x, to.z)) {
    const dry_ = swim ? free : dry, no = new Uint8Array(sw * shh); for (let i = 0; i < no.length; i++) no[i] = !swim && (wet[i] || tub[i]) || stop[i] || walls[i] || fen[i] || zone[i] !== 8 && !open[zone[i]] ? 1 : 0; YARD.gates.forEach(([x, z, v], i) => { if (!gateOpen(i)) rows(x - (v ? 3 : 34), z - (v ? 34 : 3), x + (v ? 3 : 34), z + (v ? 34 : 3), k => { no[k] = 1; }); });
    const a = near(from.x, from.z, dry_), b = near(to.x, to.z, dry_); if (sight(a, b, dry_)) return [b]; const s = at(a.x, a.z), g = at(b.x, b.z), cost = new Float32Array(sw * shh).fill(1e9), prev = new Int32Array(sw * shh).fill(-1), B = [[s]]; cost[s] = 0;   // cheap on paths and stone, dearer over grass
    for (let c = 0; c < B.length && c < 12000; c++) for (const i of B[c] || []) { if (cost[i] < c - .5) continue; if (i === g) { c = 1e9; break; } const x = i % sw, y = i / sw | 0; for (let q = 0; q < 8; q++) { const dx = [1, -1, 0, 0, 1, 1, -1, -1][q], dy = [0, 0, 1, -1, 1, -1, 1, -1][q], j = (y + dy) * sw + x + dx; if (x + dx < 0 || x + dx >= sw || y + dy < 0 || y + dy >= shh || no[j] || (q > 3 && (no[y * sw + x + dx] || no[(y + dy) * sw + x]))) continue; const m = mid(j), k = kind(m.x, m.z), n = c + Math.round((q > 3 ? 7 : 5) * (k === 1 || k === 3 || k === 6 ? 1 : k === 5 ? 3 : 1.5)); if (n < cost[j]) { cost[j] = n; prev[j] = i; (B[n] ||= []).push(j); } } }
    if (prev[g] < 0) return [b]; const L = [b]; for (let i = prev[g]; i >= 0 && i !== s; i = prev[i]) L.push(mid(i)); L.push(a); L.reverse(); const o = []; let i = 0; while (i < L.length - 1) { let j = Math.min(L.length - 1, i + 14); while (j > i + 1 && !sight(L[i], L[j], dry_)) j--; o.push(L[j]); i = j; } return o;
  }
  const map = { d, w, h, x: X0, z: Z0, cell: CELL, tex, v: 1 }, whole = { ...map, d: full };
  // what can be seen now: only the open parts. all: everything (the pictures behind the games)
  function sights(all) {
    if (all) return { fixed: [...fixed, ...fenced, ...pooled, ...yardGates(1)], things: things.filter(q => !q.gone) }; if (seen_) return seen_; const ok = q => isOpen(q.part), F = [...fixed.filter(ok), ...fenced, ...pooled, ...yardGates()], T = [...things.filter(q => !q.gone && ok(q) && !rooms.some(o => q.x > o.x1 - 22 && q.x < o.x2 + 22 && q.z > o.z1 - 10 && q.z < o.z2 + 18)), ...clouds], by = (x, z) => Math.abs(x) < 860 && z > -900 && z < 1000;
    return seen_ = { fixed: F, things: T, near: { fixed: F.filter(q => by(q.o[0], q.o[2])), things: T.filter(t => by(t.x, t.z)) } };
  }
  fence(null); yardLand(null, null); build([{ k: 'living', w: 3, d: 3 }]); puff();
  return { LOG, BIN, movers, shift: (t, x, z) => { shift(t, x, z); seen_ = null; }, sights, gate, leaves, map, whole, things, fixed, house, free: dry, route, near, kind, sight, X0, X1, Z0, Z1, build, lay, show, partOf, inside, indoors, swim: free, digs, U, TH, GAP, STEP, LIM, isOpen, yard, fence, ends, gateAt, sidesOf, side, away, back, plant, drop: dig, touch, clash, stood: (x, z) => { const i = at(x, z); return !!(stop[i] || wet[i] || tub[i] || fen[i]); }, dry, water, post, piece, PIECE, from_: from, SOLID, floorOf, LOOK, list, SIDES, holes, behind, less, get pieces() { return pieces; }, get rooms() { return rooms; }, get gaps() { return gaps; }, get kit() { return kitted; }, get open() { return open; }, mark: t => mark(t, 2), unmark: t => mark(t, -2), onPath: (x, z, m) => PATHS.some((p, i) => !GARDEN.has(i) && seg(x, z, p) < p[4] + m) || Object.keys(ways).some(k => seg(x, z, ends(k)) < 9 + m) || !!poolAt(x, z, RIM + m), yardLand, poolAt, RIM, get ways() { return ways; }, get pools() { return pools; }, get tubs() { return tubs; }, homeOf, tubIn, poolIn, spotsNear: (x, z, m) => Object.values(SPOTS).some(q => Math.hypot(x - q.stand[0], z - q.stand[1]) < m) || Object.values(DIGS).some(q => Math.hypot(x - q[0], z - q[1]) < m), get fences() { return fenced; } };
})();
const inRoom = (x, z) => World3.inside(x, z) > 0;
// everything that stands in the picture now. room: 1 inside, 0 outside. solid: real sides (2.5D)
// put: where a thing in the room stands (home.js knows), grip: the thing in your hand
function scenery({ out = 0, door = 0, lift = 0, yaw = 0, solid = 0, toys = [], bed = 'round', extra = [], wide = 0, high = 0, put = k => STAND[k], up = () => 0, turned = () => 0, look = () => 0, fill = {}, gate = 0, now = 0, all = 0, low = 0, holed = 1, dip }) {
  const room = out < 2, things = [], faces = World3.house({ room, lift: out === 1 ? 0 : lift, door, yaw, pic: extra.includes('portrait'), out, now, low, high, holed, dip }), inside = room || lift > .02 || Math.abs(door) > .007; if (faces.solid) things.push(...faces.solid);
  if (inside) {
    const at = k => { const [x, z] = put(k); return { n: k, k: solid && 'k-' + k + (fill[k] === undefined || fill[k] === 4 ? '' : '-' + fill[k]), x, z, y: up(k), id: STAND[k][4], solid: 1 }; }, bk = at('bucket'), own_ = (key, n) => window.Craft && n ? Craft.of(key, n) : n;
    if (STAND.plant) things.push({ ...at('plant'), k: own_('plant', at('plant').k), low: 4, shade: solid && !up('plant') ? 0 : 10 }); things.push({ ...at('bed'), a: turned('bed'), k: own_('sleep-' + bed, solid && BED_[bed].k), n: ATLAS.r['i-' + bed] ? 'i-' + bed : 'bed', low: 10, shade: solid ? Craft.shadeBed(bed) : 24 }, ...['bowl', 'water'].map(k => { const q = at(k); return { ...q, k: own_(k, q.k), low: 3, shade: 9 }; }), { ...bk, k: own_('bucket', bk.k), low: solid ? 0 : 9, shade: solid ? 11 : 0 });
    { const q = at('bed'), B = BED_[bed], small = (k, x, z) => things.push({ n: 'i-' + k, k: own_(k, solid && 'k-' + k), x: q.x + x * Math.cos(turned('bed')) - z * Math.sin(turned('bed')), z: q.z + x * Math.sin(turned('bed')) + z * Math.cos(turned('bed')), y: q.y + B.top - 1, id: 5, solid: 1, shade: 0, front: 12 }); if (extra.includes('teddy')) small('teddy', -B.a + 9, -B.b + 9); if (extra.includes('bone')) small('bone', B.a - 13, B.b - 7); for (const k in GEAR) if (STAND[k]) { const f = look(k); things.push({ ...at(k), k: own_(k, solid && 'k-' + kin(k) + (f ? '-' + f : '')), n: 'i-' + kin(k), a: turned(k), shade: kin(k) === 'lamp' ? 7 : Craft.shadeOf(k), low: solid ? 0 : 6 }); } }
    if (solid) toys.slice(0, 5).forEach((n, i) => { const [x, z, y] = [[-5, -3, 12], [5, -4, 12], [6, 3, 10], [-4, 4, 10], [0, 0, 13]][i]; things.push({ n, x: bk.x + x, z: bk.z + z, y: y + bk.y, id: 7, shade: 0, solid: 1, tiny: 1 }); });
  }
  // outside, looking through the open house at him: the plant and the like do not stand before him either
  if (inside && !room && high) { const s = Math.sin(yaw), c = -Math.cos(yaw); for (let i = things.length; i--;) { const q = things[i], x = q.x - high[0], z = q.z - high[1], f = -(x * s + z * c), r = ATLAS.r[q.n] || [0, 0, 30, 30]; if (f > 0 && f < r[3] * 2.6 && Math.abs(x * c - z * s) < r[2] / 2 + 12) things.splice(i, 1); } }
  // the world outside: always there. From the room you see it through the window
  if (out || wide) { const q = World3.sights(all); faces.push(...q.fixed); if (all || World3.isOpen(2)) faces.push(...World3.leaves(gate)); things.push(...q.things); } else { const q = World3.sights(); faces.push(...q.fixed); things.push(...q.things); }
  window.Season?.into(faces, things, { all, out, room, inside, yaw }); window.Craft?.dress(faces, things); return { faces, things, map: all ? World3.whole : World3.map };
}
