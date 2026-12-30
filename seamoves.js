// round 37. How the animals of the sea move, picture by picture: a body along a bent line, drawn anew for every angle, so the squares stay whole and nothing jumps. And the water they throw up.
// SEAMOVES.all() -> the same kind of pictures as SEAPICS.all(). sea.js puts them on the planet. They are drawn once, late (the planet is loaded when the game stands still).
// Names: dolphin-a-5 ... dolphin-a5 (nose down ... nose up), dolphin-s0..3 (swims at the top of the water), dolphin-u0..1 (upright), dolphin-r0..3 (rolls over). The same for orca and whale. burst-s|m|l|x-0..: a splash from small to very big
const SEAMOVES = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), cl = (v, a, b) => Math.max(a, Math.min(b, v)), RAD = Math.PI / 180;
  const bump = (t, a, m, b) => t < m ? a + (1 - a) * Math.sin(t / m * Math.PI / 2) : b + (1 - b) * Math.cos((t - m) / (1 - m) * Math.PI / 2);
  // o: the animal. a: which way its nose points (degrees, up is more). arch: how much the whole back is bent. kick: the tail, up (+) or down (-). wave: [how much, where] while it swims. roll 0..1: how far it has turned over (1 = belly up). gape: the mouth
  function body(o, { a = 0, arch = 0, kick = 0, wave = null, roll = 0, gape = 0, fin = 0 } = {}) {
    const S = 72, L = o.L, P = [], T = []; let x = 0, y = 0; const st = L / S;
    for (let i = 0; i <= S; i++) { const t = i / S; let g = a + arch * (t - .42); if (t > .6) g += -kick * (t - .6) / .4; if (wave) g += Math.sin((t * 1.15 - wave[1]) * Math.PI * 2) * wave[0] * (.25 + t); P.push([x, y]); T.push([Math.cos(g * RAD), -Math.sin(g * RAD) * -1]); x += Math.cos(g * RAD) * st; y += Math.sin(g * RAD) * st; }
    const C = o.c.map(rgb), px = new Map(), put = (x, y, c) => px.set(Math.floor(x) + ',' + Math.floor(y), c), c0 = [...P[Math.round(S * .42)]]; for (const p of P) { p[0] -= c0[0]; p[1] -= c0[1]; }
    const up = i => { const [tx, ty] = T[i]; return [ty, -tx]; };   // the way to its back
    const side = 1 - 2 * roll;
    const finn = ([t, s, len, back, wd, col = 0]) => { const i = Math.round(t * S), [ux, uy] = up(i), [tx, ty] = T[i], q = s * (Math.abs(side) < .3 ? .35 * Math.sign(side || 1) : side), w = o.wide(t)[q > 0 ? 0 : 1] * .7, l = len * Math.min(1, Math.abs(q) + .12), k = Math.sign(q), bk = back + (s < 0 ? fin : 0); for (let u = 0; u <= 1; u += .03) for (let v = -.5; v <= .5; v += .04) { const f = wd * (1 - u) * v + bk * u * u; put(P[i][0] + ux * k * (w + l * u) + tx * f, P[i][1] + uy * k * (w + l * u) + ty * f, C[v < -.1 && s > 0 ? 1 : col]); } };
    // the tail: two halves, flat in the water, so from the side you see a thin wedge that opens when it is bent
    const tail = () => { const [n, l] = o.tail, i = S, [tx, ty] = T[i], [ux, uy] = up(i), open = .42 + Math.min(.5, Math.abs(kick) / 90) + (o.flat || 0); for (const s of [1, -1]) for (let u = 0; u <= 1; u += .03) for (let v = -.5; v <= .5; v += .05) { const f = n * (1 - u * .8) * v + l * u * u * .8 + l * .3 * u; put(P[i][0] + ux * s * l * u * open + tx * f, P[i][1] + uy * s * l * u * open + ty * f, C[s > 0 ? 0 : 1]); } };
    (o.fins || []).filter(f => f[6]).forEach(finn); tail();
    const R = Math.ceil(L), W0 = o.big; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9; for (const p of P) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    for (let y = Math.floor(y0 - W0); y <= y1 + W0; y++) for (let x = Math.floor(x0 - W0); x <= x1 + W0; x++) {
      let m = 1e9, k = 0; for (let i = 0; i <= S; i += 2) { const e = (P[i][0] - x - .5) ** 2 + (P[i][1] - y - .5) ** 2; if (e < m) { m = e; k = i; } } for (const i of [k - 1, k + 1]) if (P[i]) { const e = (P[i][0] - x - .5) ** 2 + (P[i][1] - y - .5) ** 2; if (e < m) { m = e; k = i; } }
      const t = k / S, [ux, uy] = up(k), s = (x + .5 - P[k][0]) * ux + (y + .5 - P[k][1]) * uy, [wa, wb] = o.wide(t); if (s > wa || s < -wb || Math.sqrt(m) > Math.max(wa, wb)) continue;
      let u = s > 0 ? s / wa : s / wb; const lit = u; u = roll ? u * side + (Math.abs(side) < .99 ? (1 - Math.abs(side)) * -.55 : 0) : u; const line = o.line(t); let c = u < line - .55 ? C[4] : u < line ? C[3] : lit > .72 ? C[1] : lit > .3 ? C[2] : u > line + .12 ? C[1] : C[0]; if (roll > .5 && c === C[4] && lit > .2) c = C[3]; const q = o.mark?.(t, u, x, y); if (q) c = rgb(q); put(x, y, c);
    }
    (o.fins || []).filter(f => !f[6]).forEach(finn);
    if (gape) { const i = Math.round(.03 * S), [ux, uy] = up(i), [tx, ty] = T[i]; for (let q = -1; q < o.mouth; q++) { put(P[i][0] + tx * q - ux * 1.6, P[i][1] + ty * q - uy * 1.6, rgb('#d9707c')); put(P[i][0] + tx * q - ux * 2.6, P[i][1] + ty * q - uy * 2.6, C[3]); } }
    if (o.eye && roll < .6) { const i = Math.round(o.eye[0] * S), [ux, uy] = up(i), h = o.eye[1] * side - roll * 3, X = P[i][0] + ux * h, Y = P[i][1] + uy * h; put(X, Y, rgb('#11161a')); put(X, Y - 1, rgb('#ffffff')); }
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const k of px.keys()) { const [x, y] = k.split(',').map(Number); a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, y); b1 = Math.max(b1, y); }
    const w = a1 - a0 + 1, h = b1 - b0 + 1, d = new Uint8Array(w * h * 4); for (const [k, c] of px) { const [x, y] = k.split(',').map(Number); d.set([...c, 255], ((y - b0) * w + x - a0) * 4); } return { w, h, d, mid: -a0, low: b1 + 1 };   // mid: the middle of its body, low: how far below that the picture goes
  }
  const DOL = { L: 45, big: 9, c: ['#3d5a78', '#5b7f9f', '#83a9c4', '#eef5f7', '#c4d6de'], line: t => t < .12 ? .1 : -.05 - t * .4, wide: t => { const k = t < .1 ? .24 + t * 1.2 : bump((t - .1) / .9, .52, .3, .1); return [6.2 * k, 5.6 * k]; }, fins: [[.45, 1, 6.5, 5, 11], [.33, -1, 7, 5, 7, 0]], tail: [8, 9], eye: [.17, 1.2], mouth: 6 };
  const ORC = { L: 64, big: 12, c: ['#1c232c', '#2b3540', '#465463', '#fbfdfb', '#cfdade'], line: t => -.12 - t * .35, wide: t => { const k = bump(t, .35, .34, .1); return [9 * k, 8 * k]; }, fins: [[.46, 1, 15, 5, 11], [.32, -1, 9, 6, 9]], tail: [9, 12], mark: (t, u) => t > .13 && t < .23 && u > .12 && u < .52 ? '#fbfdfb' : 0, eye: [.1, 1.6], mouth: 7 };
  const WHA = { L: 132, big: 20, c: ['#2e4866', '#41658a', '#5f88ab', '#dfe9ee', '#b4c6d2'], line: t => -.02 - t * .66, wide: t => { const k = bump(t, .5, .3, .09); return [16 * k, 17 * k]; }, fins: [[.66, 1, 7, 8, 13], [.3, -1, 22, 20, 13]], tail: [15, 21], mark: (t, u, x) => t < .42 && u < -.18 && x % 4 === 0 ? '#9db2c0' : 0, eye: [.16, 1], mouth: 0 };

  // small fish: the same way, so they bend and beat their tail
  const FISH = Object.fromEntries(Object.entries({ blue: ['#2a66a8', '#3f8bd6', '#6fb0ec', '#e8f6ff', '#bcdcf4'], gold: ['#d1841f', '#f6b73c', '#ffd56e', '#fff3c4', '#f3dc92'], coral: ['#c04a48', '#f2705f', '#ff9a86', '#ffe0cc', '#f3bfa6'] }).map(([k, c]) => [k, { L: 13, big: 4, c, line: () => -.2, wide: t => { const k = bump(t, .45, .4, .16); return [3.3 * k, 3 * k]; }, fins: [[.42, 1, 2, 1.5, 5], [.5, -1, 1.6, 1.5, 3]], tail: [3, 3.3], flat: .3, eye: [.18, .6], mouth: 0 }]));

  /* ---------- the water ---------- */
  const hash = (x, y) => { const q = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return q - Math.floor(q); }, noise = (x, y) => { const a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, f = q => q * q * (3 - 2 * q), m = (p, q, k) => p + (q - p) * f(k); return m(m(hash(a, b), hash(a + 1, b), u), m(hash(a, b + 1), hash(a + 1, b + 1), u), v); };
  // a sheet of foam stands up in a crown, leans outwards, tears into holes and falls as drops. Always the same one. r: how coarse, n: drops
  function burst(w, h, n, frames, r, seed) {
    let s = seed; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647, W = rgb('#ffffff'), LI = rgb('#d6eef8'), M = rgb('#93cbe8'), G = h * 5.2, out = [], base = w * .17;
    const D = Array.from({ length: n }, () => { const a = (rnd() * 2 - 1), e = Math.abs(a), q = (.45 + rnd() * .6) * (1 - e * .45); return { x: a * base, vx: a * w * (.3 + rnd() * .28), vy: Math.sqrt(2 * G * h * .92 * Math.min(1, q)), t: rnd() * .12, r: Math.max(1, Math.round(r * (.25 + rnd() * .5))), m: rnd() < .4 }; });
    for (let f = 0; f < frames; f++) {
      const t = (f + .8) / frames * 1.18, d = new Uint8Array(w * h * 4), put = (x, y, c) => { x = Math.floor(x + w / 2); y = Math.floor(h - 1 - y); if (x < 0 || y < 0 || x >= w || y >= h) return; d.set([...c, 255], (y * w + x) * 4); };
      const u = Math.min(1, t / .95), rise = Math.min(1, 4 * u * (1 - u) * 1.02) * (u < .5 ? 1 : .92), open_ = .35 + 1.15 * Math.min(1, t / .7), gone = cl((t - .2) / .62, 0, 1);
      for (let y = 0; y < h; y++) { const lean = 1 + open_ * Math.pow(y / h, .8) * .95, half = base * (1 + .35 * Math.min(1, t)) * lean; for (let x = Math.floor(-half); x <= half; x++) {
        const q = x / half, e = Math.abs(q), lobe = noise(q * 4.6 + 9 + seed, seed * .7) * .62 + noise(q * 11 + 3, seed) * .38, top = h * .94 * rise * (.34 + .5 * Math.sin(Math.min(1, e * 1.16 + .16) * Math.PI)) * (.42 + lobe * 1.05); if (y > top) continue; const v = y / Math.max(1, top);
        const n1 = noise(x / (r * 1.7) + 40, y / (r * 2.6) - t * 5) * .7 + noise(x / (r * .8), y / (r * 1.2) - t * 8) * .3; if (n1 < gone * (.42 + v * .62) + (v > .8 ? (v - .8) * 1.2 : 0) - .06 || e > .9 && n1 < .5) continue; put(x, y, n1 > .5 + v * -.12 ? W : n1 > .33 || v > .5 ? LI : M); } }
      for (const q of D) { const e = t - q.t; if (e < 0) continue; const y = q.vy * e - G * e * e / 2, x = q.x + q.vx * e; if (y < 0) continue; const k = Math.max(1, q.r - (t > .85 ? 1 : 0)); for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) if (k < 3 || (i % (k - 1) || j % (k - 1))) put(x + i, y + j, j === 0 && k > 1 ? M : q.m ? LI : W); }
      // the ring in the water: wider and wider, then it comes apart
      const R = w * (.18 + .3 * Math.min(1, t * 1.05)), deep = Math.max(2, Math.round(r * .9)); for (let j = 0; j < deep; j++) for (let x = Math.floor(-R); x <= R; x++) { const e = Math.abs(x / R), lim = cl((t - .5) * 1.3, 0, 1); if (e > 1 - j / deep * .16 || noise(x / (r * 1.5) + f * .2, j * .7 + 60) < lim) continue; put(x, j, j === 0 ? M : j === deep - 1 && e < .9 ? W : LI); }
      out.push({ w, h, d, mid: w / 2 }); }
    return out;
  }
  // white water that stays for a while where something big went under
  function froth(w, h, f) { const d = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const u = (x + .5 - w / 2) / (w / 2), v = (y + .5 - h / 2) / (h / 2), l = u * u + v * v; if (l > 1) continue; const n = noise(x / 6 + 5, y / 2 + f * .16) * .6 + noise(x / 2.4, y / 1.2 + f * .22) * .4, lim = .36 + l * .3 + f * .042; if (n < lim) continue; d.set([...rgb(n > lim + .22 ? '#ffffff' : n > lim + .08 ? '#d6eef8' : '#93cbe8'), 255], (y * w + x) * 4); } return { w, h, d, mid: w / 2 }; }

  // a whale's breath: a thin fountain that shoots up, opens like a tree, and drifts away as mist
  function spout(w, h, f) {
    const d = new Uint8Array(w * h * 4), t = (f + 1) / 10, W = rgb('#ffffff'), LI = rgb('#d6eef8'), M = rgb('#b4dcef'), top = h * Math.min(.97, 1.9 * t * (1.55 - t)), fade = cl((t - .42) / .58, 0, 1);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const up = h - 1 - y, v = up / Math.max(1, top); if (v > 1) continue; const u = (x + .5 - w / 2), stem = 1.3 + v * 1.6, crown = v > .42 ? Math.sqrt(cl((v - .42) / .3, 0, 1)) * w * .43 * Math.min(1, t * 2.1) * Math.sqrt(Math.max(0, 1 - ((v - .72) / .3) ** 2 * (v > .72 ? 1 : 0))) : 0, half = Math.max(stem * (1 - fade * 1.3), crown); if (Math.abs(u) > half) continue; const n = noise(x / 3.4 + 7, y / 3.8 + f * .8) * .65 + noise(x / 1.6, y / 1.7 + f * 1.3 + 30) * .35, e = Math.abs(u) / Math.max(1, half); if (n < .16 + fade * .62 + (crown > stem ? e * e * .34 : 0) + (v < .4 ? fade * .5 : 0)) continue; d.set([...(n > .56 + fade * .14 ? W : n > .4 ? LI : M), 255], (y * w + x) * 4); }
    return { w, h, d, mid: w / 2 };
  }

  let A = null; const STEP = { dolphin: 13, orca: 13, whale: 14 };
  function all() {
    if (A) return A; if (A = window.BAKED?.all('m:')) return A; A = {}; const add = (n, q) => { A[n] = q; };
    for (const [n, o] of [['dolphin', DOL], ['orca', ORC], ['whale', WHA]]) {
      for (let i = -5; i <= 5; i++) add(`${n}-a${i}`, body(o, { a: i * STEP[n], arch: n === 'whale' ? 26 : 46 - Math.abs(i) * 3, kick: i > 2 ? -30 : i < -2 ? 34 : 6, fin: i * .5 }));
      for (let i = 0; i < 6; i++) add(`${n}-s${i}`, body(o, { a: 0, arch: 16, wave: [n === 'whale' ? 9 : 17, i / 6] }));
      if (n !== 'whale') for (let i = 0; i < 4; i++) add(`${n}-u${i}`, body(o, { a: 78 + [0, 5, 0, -5][i], arch: 10, kick: [-20, 18, -20, 18][i], gape: i & 1, fin: [0, -6, 0, 4][i] }));
      for (let i = 0; i < 6; i++) add(`${n}-r${i}`, body(o, { a: 0, arch: n === 'whale' ? 14 : 30, roll: [0, .35, .8, 1, .8, .35][i] }));
      if (n === 'whale') for (let i = 0; i < 5; i++) add(`whale-b${i}`, body(o, { a: 74 - i * 17, arch: 20, roll: i * .16, kick: -16, fin: -i * 2 }));   // out of the water, and over on its side
    }
    for (const k in FISH) for (let i = -3; i <= 3; i++) for (const f of [0, 1]) add(`fish-${k}-a${i}-${f}`, body(FISH[k], { a: i * 22, arch: 26, kick: f ? 34 : -34 }));
    for (const [k, w, h, n, f, r] of [['s', 24, 15, 9, 7, 1.3], ['m', 50, 34, 20, 9, 2.1], ['l', 88, 62, 40, 12, 3.2], ['x', 176, 122, 80, 15, 5.6]]) burst(w, h, n, f, r, 7 + w).forEach((q, i) => add(`burst-${k}-${i}`, q));
    for (let i = 0; i < 10; i++) add('spout-' + i, spout(40, 52, i));
    for (let i = 0; i < 8; i++) { add('froth-m-' + i, froth(52, 13, i)); add('froth-x-' + i, froth(156, 36, i)); }
    return A;
  }
  return { all, body, burst, DOL, ORC, WHA, FRAMES: { s: 7, m: 9, l: 12, x: 15 }, step: STEP };
})();
if (typeof module !== 'undefined') module.exports = SEAMOVES;
