// round 35. The animals of the farm, the meadow and the mountains, in every pose and seen from every side. Nothing here is a finished picture: every animal is built out of round parts with joints,
// and is drawn square by square from five sides (side, front3, front, back3, back), in a few flat tones and without an outline. So a grazing cow seen from behind is the same cow.
// HERDPICS.all() -> { 'cow-walk1-side': { w, h, d (r, g, b, a), mid } }. They look to the left; turned round they look to the right. herd.js and rank.js use them.
const HERDPICS = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), R = Math.PI / 180, VIEW = { side: 0, front3: 45, front: 90, back3: -45, back: -90 };
  // colours: from the shadow to the light
  const C = {
    cream: ['#b99f8c', '#dcc4a6', '#f3e3c6', '#fff6e0'], brown: ['#7c3520', '#9c4526', '#b9582f', '#cf6e3d'], pink: ['#b8705f', '#d98f78', '#eeb096', '#f7c8b0'], hoof: ['#4a2627', '#5e3230', '#6f3f3a', '#7d4b44'], horn: ['#a98a68', '#cdb088', '#e8d3aa', '#f6e8c8'],
    wool: ['#b3a793', '#d3c8b0', '#ece3cb', '#fbf5e2'], face: ['#a87862', '#c8967a', '#e0b193', '#edc6a9'], goat: ['#a8a096', '#cdc3b4', '#ece4d4', '#fdf8ec'], ghorn: ['#5a3029', '#74423a', '#8e5647', '#a66d58'], leg: ['#8d6153', '#ab7b68', '#c69680', '#d8ad95'],
  }; for (const k in C) C[k] = C[k].map(rgb);
  const INK = rgb('#2a1a1c'), hash = (x, y) => { let h = Math.imul(x * 374761393 + y * 668265263 ^ 0x5bf03635, 1274126177); return ((h ^ h >>> 15) >>> 0) / 4294967296; };

  /* ---------- drawing ---------- */
  // parts: balls [x, y, z, r, colour, darker] and bodies { c: [x, y, z], r: [a, b, c], tilt, col, spot }. x: to the head, y: up, z: to its side. dots: [x, y, z, size, colour, closed]
  function paint(parts, dots, view, soft) {
    const f = VIEW[view] * R, tip = (view === 'side' ? 7 : 15) * R, cf = Math.cos(f), sf = Math.sin(f), ct = Math.cos(tip), st = Math.sin(tip), W = 76, H = 66, X0 = 38, Y0 = 58;
    // to the picture: right, up, and nearer to you
    const see = ([x, y, z]) => { const a = -x * cf + z * sf, b = x * sf + z * cf; return [a, y * ct - b * st, b * ct + y * st]; }, box = [W, H, 0, 0], D = new Float32Array(W * H).fill(-1e9), P = new Array(W * H), L = [-.42, .78, .46];
    const put = (i, j, dep, n, col, dark, at) => { const o = j * W + i; if (dep <= D[o]) return; D[o] = dep; P[o] = [n, col, dark, at]; if (i < box[0]) box[0] = i; if (j < box[1]) box[1] = j; if (i > box[2]) box[2] = i; if (j > box[3]) box[3] = j; };
    for (const p of parts) {
      if (Array.isArray(p)) { const [x, y, z, r, col, dark = 0] = p, [u, v, w] = see([x, y, z]), far = view === 'side' && z < 0 ? 1 : 0; for (let j = Math.floor(Y0 - v - r - 1); j <= Y0 - v + r + 1; j++) for (let i = Math.floor(X0 + u - r - 1); i <= X0 + u + r + 1; i++) { if (i < 0 || j < 0 || i >= W || j >= H) continue; const a = i + .5 - X0 - u, b = Y0 - j - .5 - v, q = r * r - a * a - b * b; if (q < 0) continue; const c = Math.sqrt(q); put(i, j, w + c, [a / r, b / r, c / r], col, dark < 0 ? far : dark, null); } continue; }
      // a body: turned by tilt round z (and yaw round y), then cut by the line of sight
      const { c, r, tilt = 0, yaw = 0, col, dark = 0, spot } = p, ca = Math.cos(tilt), sa = Math.sin(tilt), cy = Math.cos(yaw), sy = Math.sin(yaw), ax = [[ca * cy, sa, ca * sy], [-sa * cy, ca, -sa * sy], [-sy, 0, cy]].map(see), [u, v, w] = see(c), big = Math.max(...r) + 1;
      for (let j = Math.max(0, Math.floor(Y0 - v - big)); j <= Math.min(H - 1, Y0 - v + big); j++) for (let i = Math.max(0, Math.floor(X0 + u - big)); i <= Math.min(W - 1, X0 + u + big); i++) {
        const a = i + .5 - X0 - u, b = Y0 - j - .5 - v; let A = 0, B = 0, G = -1; const e = ax.map((q, k) => { const o = (q[0] * a + q[1] * b) / r[k], s = q[2] / r[k]; A += s * s; B += o * s; G += o * o; return [o, s]; }), dd = B * B - A * G; if (dd < 0) continue; const t = (-B + Math.sqrt(dd)) / A, l = e.map(([o, s]) => o + s * t), n = [0, 1, 2].map(m => ax.reduce((s, q, k) => s + q[m] * l[k] / r[k], 0)), m = Math.hypot(...n);
        put(i, j, w + t, n.map(q => q / m), spot ? spot(l, col) : col, dark, l);
      }
    }
    const d = new Uint8Array(W * H * 4), T = new Int8Array(W * H).fill(-1);
    for (let j = box[1]; j <= box[3]; j++) for (let i = box[0]; i <= box[2]; i++) { const o = j * W + i, p = P[o]; if (!p) continue; const [n, col, dark] = p; let q = n[0] * L[0] + n[1] * L[1] + n[2] * L[2]; if (soft[col]) q += (hash(i >> 1, j >> 1) - .5) * soft[col]; T[o] = Math.max(0, (q > .74 ? 3 : q > .28 ? 2 : q > -.18 ? 1 : 0) - dark); }
    // one lost square in the middle of another tone looks like dirt
    for (let j = box[1] || 1; j <= Math.min(H - 2, box[3]); j++) for (let i = box[0] || 1; i <= Math.min(W - 2, box[2]); i++) { const o = j * W + i; if (T[o] < 0) continue; const N = [o - 1, o + 1, o - W, o + W].map(q => P[q]?.[1] === P[o][1] ? T[q] : -1); if (N.every(t => t >= 0 && t !== T[o]) && N[0] === N[1]) T[o] = N[0]; }
    for (let j = box[1]; j <= box[3]; j++) for (let i = box[0]; i <= box[2]; i++) { const o = j * W + i; if (T[o] >= 0) { const c = C[P[o][1]][T[o]], e = o * 4; d[e] = c[0]; d[e + 1] = c[1]; d[e + 2] = c[2]; d[e + 3] = 255; } }
    for (const [x, y, z, s, col, shut] of dots) { const [u, v, w] = see([x, y, z]), i = Math.round(X0 + u - s / 2), j = Math.round(Y0 - v - s / 2); let on = 0; for (let b = 0; b < s; b++) for (let a = 0; a < s; a++) { const o = (j + b) * W + i + a; if (P[o] && D[o] < w + 1.5) on++; } if (on < s * s * .6) continue; const c = Array.isArray(col) ? col : C[col][1]; for (let b = shut ? s - 1 : 0; b < s; b++) for (let a = 0; a < s; a++) { const o = (j + b) * W + i + a; if (P[o]) d.set([...c, 255], o * 4); } }
    const [a, t, b, l] = box;
    const w = b - a + 1, h = l - t + 1, out = new Uint8Array(w * h * 4); for (let j = 0; j < h; j++) out.set(d.subarray(((t + j) * W + a) * 4, ((t + j) * W + a + w) * 4), j * w * 4); return { w, h, d: out, mid: X0 - a };
  }

  /* ---------- an animal on four legs ---------- */
  const line = (a, b, r1, r2, col, dark, n = 7) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, r1 + (r2 - r1) * t, col, dark]; });
  // o: the kind. q: the pose: { dy, tilt, neck, nod, turn, roll, legs: [[forward, up] x4: front near, front far, back near, back far], lie, tail, ear, jaw, shut }
  function beast(o, q) {
    const P = [], E = [], dy = (q.dy || 0) - (q.lie ? o.leg - o.by * .1 : 0), tilt = (q.tilt || 0) * R, ct = Math.cos(tilt), s = Math.sin(tilt), at = (x, y, z) => [x * ct - y * s, o.leg + o.by * .72 + dy + x * s + y * ct, z];
    // the trunk
    P.push({ c: at(0, 0, 0), r: [o.bx, o.by, o.bz], tilt, col: o.coat, spot: o.spot }, { c: at(-o.bx * .52, o.by * .1, 0), r: [o.bx * .5, o.by * .96, o.bz * .98], tilt, col: o.coat, spot: o.spot && ((l, c) => o.spot([l[0] * .5 - .52, l[1], l[2]], c)) }, { c: at(o.bx * .5, o.by * .12, 0), r: [o.bx * .5, o.by * 1.02, o.bz * .96], tilt, col: o.coat, spot: o.spot && ((l, c) => o.spot([l[0] * .5 + .5, l[1], l[2]], c)) });
    if (o.tufts) for (const [x, y, z, r] of o.tufts) P.push([...at(x * o.bx, y * o.by, z * o.bz), r, o.coat, 0]);
    if (o.udder && !q.lie) P.push([...at(-o.bx * .45, -o.by * .95, 0), 3.4, 'pink', 0]);
    // the legs. z over 0 is the side you see
    const L = (q.legs || o.st || [[.5, 0], [-3.6, 0], [-.5, 0], [3.4, 0]]).map(([x, u]) => [x, u]), k_ = o.sm || 1, lc = o.legc || o.coat;
    [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([f, z], i) => {
      const hip = at(f * o.lx, -o.by * .3, z * o.lz), dark = -1;
      if (q.lie && !(q.half && f < 0)) { const y = 1.7, a = f > 0 ? [hip[0] + 1 * k_, y + 1.2, z * o.lz * 1.02] : [hip[0] + 5 * k_, y + 1.6, z * o.lz * 1.15], b = f > 0 ? [hip[0] + 6.5 * k_, y, z * o.lz * .9] : [hip[0] - 1, y, z * o.lz * 1.2]; P.push(...line(a, b, o.lr + .3, o.lr, lc, dark, 6), [b[0] + (f > 0 ? 1.4 : -1), y - .1, b[2], o.lr, 'hoof', 0]); return; }
      const [dx, up] = L[i], foot = [f * o.lx + dx * (q.lie ? 0 : 1), up * (q.legs && o.sm && !q.tilt ? Math.max(.4, o.leg / 11) : 1) + 1.4 * Math.min(1, .5 + k_ * .5), z * o.lz], m = .5, knee = [hip[0] + (foot[0] - hip[0]) * m + (f > 0 ? 1 : -1) * (up * .55 * k_ + .3), hip[1] + (foot[1] - hip[1]) * m, z * o.lz];
      P.push(...line(hip, knee, o.lr + .7, o.lr, lc, dark, 6), ...line(knee, [foot[0], foot[1] + 1.6, foot[2]], o.lr, o.lr - .25, lc, dark, 6), [foot[0] + .3, foot[1] + .1, foot[2], o.lr + .1, 'hoof', 0]);
    });
    // the tail
    { const b = at(-o.bx * .98, o.by * .42, 0), t = q.tail || 0; o.more?.(P, at, q); if (o.tailf) o.tailf(P, at, t, q); else if (o.tail === 'none') ; else if (o.tail === 'long') { const m = [b[0] - 1.6, b[1] - 5, t * 3], e = [b[0] - 1.2 - Math.abs(t) * 2, Math.max(3, b[1] - 12 + Math.abs(t) * 5), t * 7]; P.push(...line(b, m, 1.2, .95, o.tailc || o.coat, 0, 5), ...line(m, e, .95, .9, o.tailc || o.coat, 0, 6), [...e, 1.9, 'cream', 0]); } else if (o.tail === 'up') P.push(...line(b, [b[0] - 2.4, b[1] + 3.2, t * 2], 1.6, 1, o.coat, 0, 4)); else P.push([b[0] - .6, b[1] - 2 + t, t * 1.5, 2.2, o.coat, 0]); }
    // neck and head. neck: how it goes up (degrees), nod: the nose down, turn: the face to its side
    const na = ((q.neck ?? o.neck) + (q.tilt || 0) * .6) * R, n0 = at(o.bx * .72, o.by * .3, 0), tu = (q.turn || 0) * R, n1 = [n0[0] + Math.cos(na) * o.nl * Math.cos(tu * .5), n0[1] + Math.sin(na) * o.nl, Math.sin(tu * .5) * o.nl * .8]; P.push(...line(n0, n1, o.nr, o.nr * .74, o.neckc || o.coat, 0, 8));
    const nod = (q.nod ?? o.nod) * R, ro = (q.roll || 0) * R, fx = [Math.cos(nod) * Math.cos(tu), -Math.sin(nod), Math.cos(nod) * Math.sin(tu)], sd0 = [-Math.sin(tu), 0, Math.cos(tu)], up0 = [fx[1] * sd0[2] * -1 + fx[2] * sd0[1], fx[0] * sd0[2] - fx[2] * sd0[0], -(fx[0] * sd0[1] - fx[1] * sd0[0])], up1 = up0, sd = sd0.map((v, i) => v * Math.cos(ro) + up1[i] * Math.sin(ro)), up = up1.map((v, i) => v * Math.cos(ro) - sd0[i] * Math.sin(ro)), h = (x, y, z) => [0, 1, 2].map(i => n1[i] + fx[i] * x + up[i] * y + sd[i] * z);
    o.head(P, E, h, q, line);
    return [P, E];
  }

  /* ---------- the kinds ---------- */
  const eye = (E, h, q, x, y, z, s = 2) => { for (const k of [1, -1]) E.push([...h(x, y, z * k), s, INK, q.shut]); };
  const KIND = {
    cow: { bx: 16.5, by: 8.6, bz: 7.4, leg: 11.5, lx: 11.5, lz: 4.3, lr: 1.9, coat: 'cream', neck: 34, nl: 8, nr: 5, nod: 24, tail: 'long', tailc: 'brown', udder: 1, neckc: 'brown', step: 4.4,
      spot: ([x, y, z], c) => { const s = z >= 0 ? 1 : -1, at = (a, b, r, k = 1) => Math.hypot((x - a) * 1.5, (y - b) * k) < r; return at(-.12 + s * .05, .72, .5, .8) || at(-.82, .45, .42, .8) || at(.72, .1, .52, .62) || at(.2 - s * .12, -.15, .22) ? 'brown' : c; },
      head(P, E, h, q, line) { P.push(...line(h(0, .6, 0), h(6.2, .2, 0), 4.1, 3.1, 'cream', 0, 7), ...line(h(6.6, -.2, 0), h(8.2, -.5 - (q.jaw || 0) * .8, (q.jaw || 0) * .8), 3.1, 2.7, 'pink', 0, 4)); for (const k of [1, -1]) { P.push([...h(.6, 1.2, 2.7 * k), 2.7, 'brown', 0]); P.push(...line(h(-1.2, 2.6, 3.4 * k), h(-2.2 - (q.ear || 0), 1.6 + (q.ear || 0) * 1.2, 7 * k), 1.6, 1, 'brown', 0, 5)); P.push(...line(h(-.6, 4, 2 * k), h(-.4, 6.2, 4.4 * k), 1.1, .9, 'horn', 0, 4), ...line(h(-.4, 6.2, 4.4 * k), h(.2, 8.2, 4.2 * k), .9, .6, 'horn', 0, 4)); } eye(E, h, q, 2.8, 1.8, 3.5); for (const k of [1, -1]) E.push([...h(10.4, .3, 1.5 * k), 1, 'hoof']); } },
    sheep: { bx: 12, by: 8.4, bz: 7.8, leg: 6.8, lx: 7, lz: 3.6, lr: 1.45, coat: 'wool', legc: 'leg', neck: 34, nl: 5.6, nr: 5.4, nod: 22, tail: 'short', step: 2.8,
      tufts: [[-.8, .5, .3, 4], [-.4, .82, -.3, 4.2], [.1, .9, .25, 4.4], [.55, .8, -.2, 4.2], [-.95, 0, -.3, 3.8], [.2, .1, .82, 4], [-.4, 0, .84, 4], [.2, .1, -.82, 4], [-.4, 0, -.84, 4], [.62, -.1, .7, 3.6], [.62, -.1, -.7, 3.6], [-.1, -.45, .7, 3.6], [-.1, -.45, -.7, 3.6]],
      head(P, E, h, q, line) { P.push(...line(h(.4, 0, 0), h(4.6, -.6, 0), 3.5, 2.5, 'face', 0, 6), ...line(h(5, -.9 - (q.jaw || 0) * .7, (q.jaw || 0) * .7), h(5.6, -1 - (q.jaw || 0) * .7, (q.jaw || 0) * .7), 2.2, 2, 'face', 0, 2)); for (const [x, y, z, r] of [[-1.2, 3, 0, 3.6], [.4, 3.6, 1.6, 2.4], [.4, 3.6, -1.6, 2.4], [-2.4, 1.4, 2.4, 3], [-2.4, 1.4, -2.4, 3]]) P.push([...h(x, y, z), r, 'wool', 0]); for (const k of [1, -1]) P.push(...line(h(-.4, 1.2, 3.4 * k), h(-1.4, -.4 + (q.ear || 0) * 2, 6.2 * k), 1.5, 1.1, 'face', 0, 4)); eye(E, h, q, 2.2, 1.1, 2.9); E.push([...h(7.2, -.2, 0), 1, 'hoof']); } },
    goat: { bx: 12.4, by: 7.2, bz: 5.8, leg: 10.4, lx: 8.4, lz: 3.4, lr: 1.65, coat: 'goat', neck: 52, nl: 8.6, nr: 4, nod: 26, tail: 'up', step: 3.9,
      head(P, E, h, q, line) { P.push(...line(h(0, .3, 0), h(6, -.4, 0), 3.3, 2.1, 'goat', 0, 7), ...line(h(6.3, -.9 - (q.jaw || 0) * .8, (q.jaw || 0) * .7), h(6.8, -1 - (q.jaw || 0) * .8, (q.jaw || 0) * .7), 1.9, 1.7, 'pink', 0, 2), ...line(h(4.4, -2, 0), h(3.6, -5.6, 0), 1.3, .7, 'goat', 1, 4)); for (const k of [1, -1]) { P.push(...line(h(-.8, 1.2, 2.8 * k), h(-1.8, .2 + (q.ear || 0) * 2.4, 6 * k), 1.4, .9, 'goat', 1, 4)); P.push(...line(h(0, 3, 1.3 * k), h(-1.6, 6.4, 2.2 * k), 1.25, 1.05, 'ghorn', 0, 5), ...line(h(-1.6, 6.4, 2.2 * k), h(-5, 8.2, 3.2 * k), 1.05, .7, 'ghorn', 0, 5)); } eye(E, h, q, 2.4, 1, 2.6); E.push([...h(8.4, -.4, 0), 1, 'hoof']); } },
  };
  // one step of all four: across, as they really walk. a: how far a foot goes, in squares
  const walk = (a, k, u) => { const w = p => { const t = ((p % 4) + 4) % 4; return t === 0 ? [a, 0] : t === 1 ? [0, 0] : t === 2 ? [-a, 0] : [0, u]; }; return [w(k), w(k + 2), w(k + 2), w(k)]; };
  const POSES = o => { const a = o.step, low = o.graze, u = o.leg * .22; return {
    stand: {}, walk1: { legs: walk(a, 0, u), dy: -.4 }, walk2: { legs: walk(a, 1, u) }, walk3: { legs: walk(a, 2, u), dy: -.4 }, walk4: { legs: walk(a, 3, u) },
    run1: { legs: [[a * 1.7, 2], [a * 1.3, 3], [-a * 1.7, 2], [-a * 1.3, 3]], dy: 2, neck: o.neck - 10, tail: .5, ear: .6 }, run2: { legs: [[-a * .9, .5], [-a * .5, 0], [a * 1.1, 0], [a * .7, .5]], dy: .4, tilt: 4, neck: o.neck - 4, tail: -.3 },
    eat1: { neck: low[0], nod: low[1], tilt: low[2] }, eat2: { neck: low[0] + 5, nod: low[1] - 8, tilt: low[2], jaw: 1 }, look: { turn: 62, nod: 10, neck: o.neck + 8, ear: .5 }, tail1: { tail: 1 }, tail2: { tail: -1, ear: .8 },
    shake1: { roll: 28, ear: 1.4, nod: 30 }, shake2: { roll: -28, ear: 1.4, nod: 30 }, sniff: { neck: low[0] + 34, nod: low[1] - 34, tilt: -2 }, bow: { tilt: -17, dy: -1.6, legs: [[a * 1.5, 0], [a * 1.5, 0], [0, 0], [0, 0]], neck: o.neck + 8, nod: 0, tail: 1, ear: .8 }, hop: { dy: 5, tilt: 8, legs: [[1, 6.5], [2.4, 6], [-1, 5.5], [-2.4, 5]], ear: 1.2, tail: 1 },
faint: {},
    lie: { lie: 1, neck: o.neck + 6 }, lie2: { lie: 1, neck: o.neck + 6, jaw: 1, ear: .7 }, sleep: { lie: 1, neck: -4, nod: 34, shut: 1 }, up: { lie: 1, half: 1, tilt: -15, dy: o.leg * .52, neck: o.neck + 10 },
  }; };
  KIND.cow.graze = [-48, 62, -3]; KIND.sheep.graze = [-34, 60, -5]; KIND.goat.graze = [-52, 58, -9];
  const soft = { wool: .62, goat: .3 };
  let A = null; const all = () => { if (A) return A; A = {}; for (const k in KIND) { const o = KIND[k], S = o.poseOf || { ...POSES(o), ...o.poses }; const late = (n, f) => { let q = null; Object.defineProperty(A, n, { enumerable: true, configurable: true, get: () => q ||= window.BAKED?.one('h:' + n) || f() }); }; for (const p in S) for (const v in VIEW) if (p !== 'faint') late(`${k}-${p}-${v}`, () => { const B = o.build?.(o, S[p]) || beast(o, S[p]); return paint(B[0], B[1], v, soft); });
    // round 37: so happy that it falls over: on its back, all four legs in the air
    for (const v in VIEW) late(`${k}-faint-${v}`, () => { const q = A[`${k}-stand-${v}`], e = new Uint8Array(q.d.length), n = q.w * 4; for (let j = 0; j < q.h; j++) e.set(q.d.subarray((q.h - 1 - j) * n, (q.h - j) * n), j * n); return { ...q, d: e }; }); } return A; };
  return { C, rgb, line, eye, INK, all, KIND, POSES, VIEW, paint, get poses() { return Object.keys(POSES(KIND.cow)); } };
})();
if (typeof module !== 'undefined') module.exports = HERDPICS;
