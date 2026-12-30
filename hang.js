// Round 37: windows you place yourself, and paintings, photos and postcards on the walls.
// Saved with every room in S.house: wn { side: [[c, w, y, h]] } the windows, pc { side: [[c, y, picture, frame, size]] } the pictures. c: the middle, measured from the left (x1) or the back (z1) of the room.
// A side that is not in there looks as it always did. S.own has 'art-<name>' for a painting you bought, S.stock.win the windows you put away, S.album { t: told, x: won in another way }.
// The photos are never bought: they come from what he met and found (S.adv), so an old save has them at once.
const Hang = window.Hang = (() => {
  const K = Home.kit, { X, c } = K, ACT = Home.ACT, R = ATLAS.r, TH = World3.TH, SN = 'nesw', el_ = id => document.getElementById(id), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- the walls: what is on them and where there is room ---------- */
  // everything here is measured along the wall from its left end, as you see it from inside (t), and up from the floor (y)
  const WIN = { w: [24, 120], h: [20, 72], y: [12, 84] }, PICY = [24, 112], DX = [14.5, 45.5], AROUND = 8, COST = 10, side_ = (r, s) => World3.SIDES(r).find(q => q[0] === s), turn_ = (s, len, v) => s === 'n' || s === 'e' ? v : len - v;
  let seen = new WeakMap(), faceWas = false; const face_ = () => !!S.use.extra?.includes('portrait');   // his portrait from the shop has a place of its own beside the front door
  function info(r, s) {
    if (faceWas !== face_()) { faceWas = !faceWas; seen = new WeakMap(); } let q = seen.get(r); if (!q) seen.set(r, q = {}); if (q[s]) return q[s]; const [, nx, nz, sx, sz, dx, dz, len] = side_(r, s), pos = v => dx ? (v - sx) * dx : (v - sz) * dz, front = s === 'n' && !r.i, G = World3.holes(r, s).map(v => [pos(v) - World3.GAP, pos(v) + World3.GAP]), back = World3.behind(r, s).map(([a, b]) => [pos(a), pos(b)].sort((m, n) => m - n));
    const o = { r, s, nx, nz, dx, dz, len, front, G, back, no: [...G, ...(front ? [DX.map(v => v - r.x1)] : [])], fix: front && face_() ? [[50 - r.x1, 83 - r.x1, 54, 91]] : [], P: t => [sx + dx * t, sz + dz * t], old: old_(r, s, len, front, G, back), win: [], pic: [] };
    const W = r.wn?.[s], Q = r.pc?.[s]; o.own = !!W; o.hung = !!Q;
    (W ? W.map(([v, w, y, h]) => ({ t: turn_(s, len, v), w, y, h })) : o.old.win).forEach((v, i) => { const e = { ...v, i, k: 'win' }; if (!W || fits(o, e)) o.win.push(e); });
    (Q ? Q.map(([v, y, p, f, z]) => { const [w, h] = sizeOf(p, z); return { t: turn_(s, len, v), y, w, h, p, f, z }; }) : o.old.pic).forEach((v, i) => { const e = { ...v, i, k: 'pic' }; if (!Q || fits(o, e)) o.pic.push(e); }); return q[s] = o;
  }
  // what the house itself draws on a side nobody changed (world.js, house)
  function old_(r, s, len, front, G, back) {
    if (front) return { win: [{ t: len - 187 - (r.e || 0) + 66.5, w: 55, y: 21, h: 60 }], pic: [] }; const n = !r.i ? { w: 'win', e: 'sea' }[s] : s === 'n' && !World3.kit.some(q => q.z < r.z1 + 20 && q.x > r.x1 && q.x < r.x2) || s === 'w' ? 'win' : s === 'e' ? 'sea' : null; if (!n || back.length && n === 'win') return { win: [], pic: [] };
    const q = World3.less([[0, len]], G).find(([a, b]) => b - a >= 186.5); if (!q) return { win: [], pic: [] }; const m = (q[0] + q[1]) / 2; return n === 'win' ? { win: [{ t: m, w: 55, y: 21, h: 60 }], pic: [] } : { win: [], pic: [{ t: m - 1.5, y: 34, w: 64, h: 44, p: 'sea', f: 'wood', z: 'L' }] };
  }
  const box = (e, m = e.k === 'win' ? AROUND : 0) => [e.t - e.w / 2 - m, e.t + e.w / 2 + m, e.y - m, e.y + e.h + m], hit = (a, b, m = 2) => a[0] < b[1] + m && a[1] > b[0] - m && a[2] < b[3] + m && a[3] > b[2] - m;
  // may it be here? Not in a corner, a door, a way through, another window or picture. Behind a window there is no other room
  function fits(o, e, L = [...o.win, ...o.pic]) {
    const b = box(e), win = e.k === 'win'; if (win ? e.y < WIN.y[0] || e.y + e.h > WIN.y[1] : e.y < PICY[0] || e.y + e.h > PICY[1]) return false; if (b[0] < (win ? 1 : 4) || b[1] > o.len - (win ? 1 : 4)) return false;
    if (o.no.some(q => b[0] < q[1] + (win ? 2 : 7) && b[1] > q[0] - (win ? 2 : 7)) || win && o.back.some(q => b[0] < q[1] && b[1] > q[0]) || o.fix.some(q => hit(b, q))) return false; return !L.some(q => !(q.k === e.k && q.i === e.i) && hit(b, box(q)));
  }
  // the nearest place on this wall
  function nearest(o, e, t = e.t, y = e.y) {
    const [a, b] = e.k === 'win' ? [WIN.y[0], WIN.y[1] - e.h] : [PICY[0], PICY[1] - e.h], h = e.w / 2, L = [...o.win, ...o.pic]; let best = null; y = clamp(y, a, b);
    for (let u = Math.ceil(h); u <= o.len - h; u += 2) { const dt = Math.abs(u - t); if (best && dt >= best[0]) continue; for (let v = a; v <= b; v += 2) { const l = Math.hypot(dt, v - y); if ((!best || l < best[0]) && fits(o, { ...e, t: u, y: v }, L)) best = [l, u, v]; } } return best && { t: best[1], y: best[2], l: best[0] };
  }
  const raw = (o, e) => { const v = Math.round(turn_(o.s, o.len, e.t) * 2) / 2; return e.k === 'win' ? [v, e.w, e.y, e.h] : [v, e.y, e.p, e.f, e.z]; };
  // take a new list for one side. The room in the picture changes at once, the house is built again when you are done with it
  function keep(i, s, f, L) { const h = S.house[i], n = { ...h, [f]: { ...h[f], [s]: L } }; S.house = S.house.map((q, j) => j === i ? n : q); const r = World3.rooms[i]; r[f] = n[f]; seen.delete(r); K.dirty(); }
  const lists = o => ({ wn: (o.r.wn?.[o.s] || o.old.win.map(e => raw(o, { ...e, k: 'win' }))).slice(), pc: (o.r.pc?.[o.s] || o.old.pic.map(e => raw(o, { ...e, k: 'pic' }))).slice() });
  function write(o, e) { const f = e.k === 'win' ? 'wn' : 'pc', L = lists(o)[f]; L[e.i] = raw(o, e); keep(o.r.i, o.s, f, L); }
  function cut(o, e) { const f = e.k === 'win' ? 'wn' : 'pc', L = lists(o)[f]; L.splice(e.i, 1); keep(o.r.i, o.s, f, L); }
  // every picture that hangs: [room, side, place in the list, picture]. Each one is there once, so hanging it somewhere else moves it
  const hanging = () => World3.rooms.flatMap(r => [...SN].flatMap(s => info(r, s).pic.map(e => [r.i, s, e.i, e.p]))), whereIs = p => hanging().find(q => q[3] === p);
  // a room grew to the left or to the back: everything on its walls stays where it is
  function slide(o, a, b) { for (const f of ['wn', 'pc']) if (o[f]) o[f] = Object.fromEntries(Object.entries(o[f]).map(([s, L]) => [s, L.map(q => [q[0] + (s === 'n' || s === 's' ? a : b), ...q.slice(1)])])); return o; }
  // after a wall moved: what does not fit any more goes to the nearest place on that wall. No room at all: the window is yours to use again, the picture is taken down
  function tidy() {
    if (!S.house) return; let ch = 0; for (const r of World3.rooms) for (const f of ['wn', 'pc']) for (const s in r[f] || {}) {
      const L = lists(info(r, s))[f], good = info(r, s)[f === 'wn' ? 'win' : 'pic']; if (good.length === L.length) continue; const lost = L.filter((q, i) => !good.some(e => e.i === i)); keep(r.i, s, f, good.map(e => L[e.i])); ch = 1;
      for (const q of lost) { const o = info(r, s), t = turn_(s, o.len, q[0]), e = f === 'wn' ? { k: 'win', i: 99, t, w: q[1], y: q[2], h: q[3] } : { k: 'pic', i: 99, t, y: q[1], p: q[2], f: q[3], z: q[4], w: sizeOf(q[2], q[4])[0], h: sizeOf(q[2], q[4])[1] }, p = nearest(o, e); if (p) keep(r.i, s, f, [...lists(o)[f], raw(o, { ...e, t: p.t, y: p.y })]); else if (f === 'wn') S.stock = { ...S.stock, win: (S.stock?.win || 0) + 1 }; }
    } if (ch) Walk.sync();
  }
  { const was = Walk.tidy; Walk.tidy = () => { was(); tidy(); }; }

  /* ---------- drawing them in the house (world.js, house) ---------- */
  const strip = (n, [x1, z1], [x2, z2], y, h, e) => ({ n, o: [x1, y, z1], u: [x2 - x1, 0, z2 - z1], v: [0, h, 0], ...e }), off = ([x, z], nx, nz, e) => [x + nx * e, z + nz * e];
  // a piece of a picture that is there already, under its own name
  function part(n, k, x, y, w, h) { const m = n + '@' + k, r = R[n], q = R[m]; if (!r) return 'rim'; if (!q || q[0] !== r[0] + x || q[1] !== r[1] + y) R[m] = [r[0] + x, r[1] + y, w, h]; return m; }
  const WOOD = { l: () => part('plainwin', 'l', 60, 60, 6, 8), r: () => part('plainwin', 'r', 121, 60, 4, 8), t: () => part('plainwin', 't', 70, 51, 8, 6), s: () => part('plainwin', 's', 64, 117, 8, 5), v: () => part('plainwin', 'v', 91, 62, 4, 8), h: () => part('plainwin', 'h', 70, 84, 8, 3) }, panes = (w, h) => [Math.max(1, Math.round(w / 28)), Math.max(1, Math.round(h / 32))];
  // true: this side is drawn here, false: as always (the pictures are hung on it then)
  function inside(F, r, s, { S_, o, ao, T_, flat, room, wallH, pk }) {
    if (!r.wn?.[s] && !r.pc?.[s]) return false; const q = info(r, s), { nx, nz, P } = q, up = T_ && !flat; if (up) pictures(F, q, pk); if (!q.own && !q.old.pic.length) return false;
    const top = o.top, door = q.front ? q.no.at(-1) : null, piece = (n, a, b, y, h, last) => { if (b - a < .3 || h < .3 || top !== undefined && top <= y) return; F.push(strip(n, P(a), P(b), y, h, { ...o, rep: 1, ao: ao(a, b), tall: last ? o.tall : 0, top: top === undefined ? undefined : last ? top - y : Math.min(top - y, h) })); };
    const holes = [...(q.own ? q.win : []).map(e => [e.t - e.w / 2, e.t + e.w / 2, e.y, e.y + e.h]), ...(door ? [[...door, 0, 77]] : [])];
    for (const [a0, b0] of S_) {
      const xs = [...new Set([a0, b0, ...holes.flatMap(e => e.slice(0, 2)).filter(v => v > a0 && v < b0)])].sort((a, b) => a - b);
      for (let i = 1; i < xs.length; i++) {
        const a = xs[i - 1], b = xs[i], L = holes.filter(e => e[0] < b - .01 && e[1] > a + .01).sort((m, n) => m[2] - n[2]); let y = 0; for (const e of L) { piece(y ? 'plain-up' : 'plain', a, b, y, e[2] - y); y = e[3]; } piece(y ? 'plain-up' : 'plain', a, b, y, 138 - y, 1);
        if (r.k === 'bath' && up) { let v = 0; for (const e of [...L, [0, 0, 46, 0]]) { const h = Math.min(46, e[2]) - v; if (h > .3) F.push(strip('bt-tile', off(P(a), nx, nz, .25), off(P(b), nx, nz, .25), v, h, { rep: 1, peek: pk, bias: -.2, thing: 1, ao: ao(a, b) })); v = e[3]; if (v >= 46) break; } }
      }
    }
    const lim = top === undefined ? 1e9 : top, bit = (n, a, b, y, h, e = .35, m = {}) => { if (y < lim) F.push(strip(n, off(P(a), nx, nz, e), off(P(b), nx, nz, e), y, h, { rep: 1, peek: pk, bias: -.3, thing: 1, top: lim < 1e9 ? Math.min(h, lim - y) : undefined, ...m })); };
    if (door && T_) { const [a, b] = door; bit('rim', a - 4, a, 0, 77); bit('rim', b, b + 4, 0, 77); bit('rim', a, b, 72, 5); }
    if (q.own && T_) for (const e of q.win) {
      const a = e.t - e.w / 2, b = e.t + e.w / 2, y2 = e.y + e.h, [n, m] = panes(e.w, e.h); bit(WOOD.l(), a - 6, a, e.y, e.h + 6); bit(WOOD.r(), b, b + 4, e.y, e.h + 6); bit(WOOD.t(), a, b, y2, 6);
      for (let i = 1; i < n; i++) { const t = Math.round(a + e.w * i / n) - 2; bit(WOOD.v(), t, t + 4, e.y, e.h, -.6, { bias: 0, two: 1 }); } for (let i = 1; i < m; i++) bit(WOOD.h(), a, b, Math.round(e.y + e.h * i / m) - 1, 3, -.5, { bias: 0, two: 1 });
      // the sill comes out of the wall
      bit(WOOD.s(), a - 9, b + 7, e.y - 5, 5, 3.4); if (up) { const A0 = P(a - 9), [x1, z1] = off(A0, nx, nz, 3.4), [x2, z2] = P(b + 7); F.push({ n: 'rim', o: [x1, e.y, z1], u: [x2 - A0[0], 0, z2 - A0[1]], v: [-nx * 3.4, 0, -nz * 3.4], rep: 1, two: 1, peek: pk, thing: 1, bias: -.3 }); }
      if (room && up && wallH >= 90) { const ox = -nx * TH, oz = -nz * TH, u = { rep: 1, two: 1, peek: pk, thing: 1 }, [x1, z1] = P(a), [x2, z2] = P(b); for (const [x, z, dim] of [[x1, z1, 1], [x2, z2, 0]]) F.push({ n: 'rim', o: [x, e.y, z], u: [ox, 0, oz], v: [0, e.h, 0], ...u, dim }); for (const [y, dim] of [[e.y, 0], [y2, 1]]) F.push({ n: 'rim', o: [x1, y, z1], u: [x2 - x1, 0, z2 - z1], v: [ox, 0, oz], ...u, dim }); }
    } return true;
  }
  // so near the wall you look over the top of it: it goes on with plain wall there
  { const was = World3.house; World3.house = o => { const F = was(o); if (X.wall) for (const f of F.slice()) if (f.tall && f.v[1] && /^plain|^wall$/.test(f.n)) { f.tall = 0; const y = f.o[1] + f.v[1]; if (y > 100) F.push({ ...f, n: 'plain-up', o: [f.o[0], y, f.o[2]], v: [0, 198, 0], rep: 1 }); } return F; }; }
  const idOf = (r, s, i) => 3000 + r.i * 160 + SN.indexOf(s) * 40 + Math.min(39, i);
  function pictures(F, q, pk) {
    for (const e of q.pic) {
      const n = nameOf(e.p, e.f, e.z); if (!n) continue; const { nx, nz, P } = q, D = 1.8, o = { peek: pk, thing: 1, id: idOf(q.r, q.s, e.i) }, A = P(e.t - e.w / 2), B = P(e.t + e.w / 2), A1 = off(A, nx, nz, D), B1 = off(B, nx, nz, D), edge = n.includes('@') ? part('plainpic', 'e', 61, 64, 1, 8) : part(n, 'e', 1, 4, 1, 8);
      F.push(strip(n, A1, B1, e.y, e.h, { ...o, bias: -.4 }), strip(edge, A, A1, e.y, e.h, { ...o, two: 1, rep: 1, dim: 1 }), strip(edge, B, B1, e.y, e.h, { ...o, two: 1, rep: 1, dim: 1 }), { n: edge, o: [A1[0], e.y + e.h, A1[1]], u: [B[0] - A[0], 0, B[1] - A[1]], v: [-nx * D, 0, -nz * D], ...o, two: 1, rep: 1 });
    }
  }
  // the same windows from the garden. p to q: the piece of this side that has no room behind it
  function outside(F, r, s, { p, q, pt, o, wall, room, flat, pk }) {
    if (!r.wn?.[s]) return false; const g = info(r, s), { nx, nz } = g, A = (t, e = 0) => { const [x, z] = pt(t); return [x - nx * e, z - nz * e]; }, put = (n, a, b, y, h, e = 0, m = {}) => { const top = o.top - y; if (b - a > .3 && top > 0) F.push(strip(n, A(b, e), A(a, e), y, h, { ...o, rep: 1, top: Math.min(top, h), ...m })); }, f = { peek: pk, dim: o.dim, hue: 0, bias: -.4 };
    const door = g.front && g.no.at(-1); if (door && door[0] > p && door[1] < q) { const [a, b] = door; put(wall, p, a, 0, 93); put(wall, b, q, 0, 93); put(wall, a, b, 77, 16); put('rim', a - 4, a, 0, 77, .4, f); put('rim', b, b + 4, 0, 77, .4, f); put('rim', a, b, 72, 5, .4, f); } else put(wall, p, q, 0, 93);
    if (!room && !flat) for (const e of g.win) {
      if (e.t < p || e.t > q) continue; const n = winName(e.w, e.h); if (!n) continue; const a = e.t - e.w / 2, b = e.t + e.w / 2, y = e.y - 5; const [, , pw, ph] = R[n]; F.push(strip(part(n, 'top', 0, 0, pw, ph - BOXH), A(b + 9, .4), A(a - 9, .4), y, e.h + 11, { ...f }));
      // the box with flowers hangs on the front of the sill
      F.push(strip(part(n, 'box', 7, ph - BOXH, pw - 14, BOXH), A(b + 2, 4.2), A(a - 2, 4.2), y - 1, BOXH, { ...f, bias: -.8 }));
      const [x1, z1] = A(b + 9, 3.2), [x2, z2] = A(a - 9, 3.2); F.push(strip('rim', [x1, z1], [x2, z2], y, 4, { ...f, rep: 1, bias: -.6 }), { n: 'rim', o: [x1, y + 4, z1], u: [x2 - x1, 0, z2 - z1], v: [nx * 3.2, 0, nz * 3.2], ...f, rep: 1, two: 1, dim: 0, bias: -.6 });
    } return true;
  }

  /* ---------- the pictures themselves ---------- */
  // eight paintings of our own, and the sea that always hung there. name, price
  const ART = { sea: ['The sea', 0], tulips: ['Tulips', 20], paws: ['Paws', 20], ball: ['The ball', 25], bone: ['Golden bone', 30], sunrise: ['Sunrise', 30], balloon: ['Balloon', 35], moon: ['Moon hill', 40], long: ['Long dog', 45] };
  const FRAMES = { wood: ['Wood', '#8a5c33', '#c98f52', '#dba869'], white: ['White', '#cfc6b2', '#fffdf4', '#efe7d4'], gold: ['Gold', '#a8701f', '#f3c24a', '#ffe08a'], red: ['Red', '#9c3430', '#d8574a', '#ee8472'], blue: ['Blue', '#2f5a8e', '#4d86c4', '#7fb0e2'], tape: ['No frame', '#ddd5c2', '#fffdf4', '#fffdf4'] }, SIZES = { S: 'Small', M: 'Medium', L: 'Large' };
  const SW = 64, SH = 42, OUTER = { S: [36, 25], M: [52, 44], L: [76, 54] }, WIDE = { long: [70, 36], paws: [70, 46] }, sizeOf = (p, z) => p === 'sea' && z === 'L' ? [64, 44] : z === 'M' && WIDE[p] || OUTER[z] || OUTER.M;
  const C = Make.C, pic = Make.pic, mix = (a, b, f) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * f)).concat(255), hash = (a, b, e = 0) => { let h = (a * 374761393 + b * 668265263 + e * 69069) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }, solid = v => v ? [v[0], v[1] === 254 ? 253 : v[1], v[2], 255] : null;
  let tool = null, made = {}, madeFor = '', thumbs = {}, live = new Set(), short = 0;
  const SEA_ = () => typeof SEAPICS === 'undefined' ? {} : SEAPICS.all(), HERD_ = () => typeof HERDPICS === 'undefined' ? {} : HERDPICS.all();
  const list_ = q => Array.isArray(q.d) ? q : pic(q.w, q.h, (x, y) => { const i = (y * q.w + x) * 4; return q.d[i + 3] ? [q.d[i], q.d[i + 1], q.d[i + 2], 255] : null; }), sheet_ = n => R[n] ? Make.read(n) : null, some = n => { const q = SEA_()[n] || HERD_()[n]; return q ? list_(q) : sheet_(n); };
  // n times smaller: every square takes the colour that is there most
  const small = (q, n) => pic(Math.round(q.w / n), Math.round(q.h / n), (x, y) => { const m = new Map(); let no = 0, k = 0; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const u = x * n + i, v = y * n + j, e = u < q.w && v < q.h ? q.d[v * q.w + u] : null; k++; if (!e) no++; else { const s = e.join(); m.set(s, [(m.get(s)?.[0] || 0) + 1, e]); } } return no > k / 2 ? null : [...m.values()].sort((a, b) => b[0] - a[0])[0]?.[1]; });
  function board(w = SW, h = SH) {
    const d = Array(w * h).fill(null), b = { w, h, d, set(x, y, v) { x = Math.round(x); y = Math.round(y); if (v && x >= 0 && y >= 0 && x < w && y < h) d[y * w + x] = typeof v === 'string' ? C(v) : v; },
      rect(x, y, a, e, v) { for (let j = 0; j < e; j++) for (let i = 0; i < a; i++) b.set(x + i, y + j, v); return b; }, disc(x, y, r, v, k = 1) { for (let j = -Math.ceil(r * k); j <= r * k; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + (j / k) ** 2 <= r * r + .4) b.set(x + i, y + j, v); return b; },
      // bands from top to bottom, with a loose edge between them
      sky(L, y0 = 0, y1 = h) { const n = L.length, s = (y1 - y0) / n; for (let y = y0; y < y1; y++) for (let x = 0; x < w; x++) { const v = (y - y0) / s, i = Math.min(n - 1, v | 0), f = v - i; b.set(x, y, L[i < n - 1 && f > .72 && (x + y * 2) % 4 === 0 ? i + 1 : i]); } return b; },
      hill(f, v, lite) { for (let x = 0; x < w; x++) { const t = Math.round(f(x)); for (let y = Math.max(0, t); y < h; y++) b.set(x, y, lite && y < t + 2 ? lite : v); } return b; },
      cloud(x, y, a = 12, v = '#ffffff', u = '#d9ecf7') { return b.rect(x, y, a, 2, v).rect(x + 2, y - 1, a - 5, 1, v).rect(x + 4, y - 2, a - 9, 1, v).rect(x + 1, y + 2, a - 2, 1, u); },
      // a picture of the app, standing with its feet on y
      put(q, x, y, o = {}) { if (typeof q === 'string') q = some(q); if (!q) return b; if (o.n > 1) q = small(q, o.n); for (let j = 0; j < q.h; j++) for (let i = 0; i < q.w; i++) { let v = q.d[j * q.w + (o.flip ? q.w - 1 - i : i)]; if (v) { v = solid(v); b.set(x + i, y - q.h + j, o.f ? o.f(v) : v); } } return b; },
      dots(y0, y1, n, L, e = 1) { for (let i = 0; i < n; i++) { const q = hash(i, e, 7); b.set(q % w, y0 + (q >>> 9) % Math.max(1, y1 - y0), L[i % L.length]); } return b; } }; return b;
  }
  const SKY = ['#7cc4ee', '#97d3f3', '#b5e2f6', '#d3eff8'], GRASS = ['#6fae45', '#84c052', '#5d9a3c'], COLD = ['#8fc3e4', '#aad5ee', '#c9e6f5', '#e4f4fa'];
  const tufts = (b, y, L = GRASS) => { for (let i = 0; i < 46; i++) { const q = hash(i, y, 3), x = q % SW, v = y + 1 + (q >>> 8) % (SH - y); b.set(x, v, L[i % 2 ? 1 : 2]); if (i % 3 === 0) b.set(x + 1, v, L[i % 2 ? 1 : 2]); } return b; }, grass = (b, y, L = GRASS) => tufts(b.hill(x => y + Math.sin(x / 11), L[0], L[1]), y, L);
  const water = (b, y, L = ['#3f97c9', '#59aeda', '#8fd0ea'], y1 = SH) => { b.rect(0, y, SW, y1 - y, L[0]); for (let i = 0; i < 26; i++) { const q = hash(i, y, 5), v = y + 1 + (q >>> 8) % Math.max(1, y1 - y - 1), x = q % SW; b.rect(x, v, 2 + (v - y) / 4 + i % 3, 1, L[1 + (i % 4 === 0)]); } return b.rect(0, y, SW, 1, L[2]); };
  const palm = (b, x, y, h = 15) => { for (let j = 0; j < h; j++) b.rect(x + Math.round(Math.sin(j / h * 1.3) * 3), y - j, 2, 1, j % 3 ? '#a8794a' : '#8a5f38'); const X_ = x + 3, Y = y - h; for (const [a, k] of [[-8, 3], [-6, -1], [7, 3], [6, -1], [1, -3]]) for (let i = 0; i <= 8; i++) { const f = i / 8, u = X_ + a * f, v = Y + k * f * f * 1.4 - Math.sin(f * 3) * 1.6; b.set(u, v, '#5aa648'); b.set(u, v + 1, i % 2 ? '#3f8a3d' : '#5aa648'); } return b.rect(X_ - 1, Y + 1, 2, 2, '#8a5f38'); };
  const house = (b, x, y, w, h, wall, dark, roof) => { b.rect(x, y - h, w, h, wall).rect(x + w - 2, y - h, 2, h, dark); for (let j = 0; j < 6; j++) b.rect(x - 1 + j, y - h - 1 - j, w + 2 - 2 * j, 1, j % 2 ? roof[1] : roof[0]); return b.rect(x + 2, y - h + 3, 4, 4, '#fff4c9').rect(x + 2, y - h + 5, 4, 1, dark).rect(x + w - 7, y - 7, 4, 7, '#8a5a35'); };
  const peak = (b, x, y, h, v, d_) => { for (let j = 0; j < h; j++) { const w = Math.round(j * .95); for (let i = -w; i <= w; i++) { const sn = j < h * .36 + hash(x + i, 3) % 3 - 1; b.set(x + i, y - h + j, sn ? i > w * .15 ? '#cfe2ef' : '#ffffff' : i > w * .15 ? d_ : v); } } return b; };
  const LAND = {
    garden: b => { b.sky(SKY, 0, 26).cloud(44, 6); grass(b, 24); house(b, 8, 27, 26, 13, '#f1e4c0', '#d9c69a', ['#c9483c', '#b03a32']); b.put('beech', 38, 28, { n: 4 }); for (let x = 0; x < SW; x += 4) b.rect(x, 28, 2, 6, '#fffdf4').rect(x, 27, 1, 1, '#fffdf4'); return b.rect(0, 30, SW, 1, '#fffdf4').rect(0, 32, SW, 1, '#dfe6dc').dots(36, 41, 14, ['#ffffff', '#f3c24a', '#ee8fa8']); },
    forest: b => { b.sky(['#a8dcc0', '#bfe6c4', '#d6efc9'], 0, 28).hill(() => 25, '#4f8f48', '#62a552'); for (const [x, n, y] of [[-6, 4, 30], [12, 5, 28], [27, 4, 30], [44, 5, 28], [50, 3, 34], [-12, 3, 36]]) b.put('pine', x, y, { n }); grass(b, 33, ['#4f9440', '#62a94c', '#3f7e38']); return b.put('shroom', 38, 41, { n: 2 }); },
    market: b => { b.sky(SKY, 0, 24).cloud(26, 5); house(b, -4, 25, 20, 15, '#e9a08c', '#cf8371', ['#6f86a8', '#5c7294']); house(b, 46, 25, 22, 14, '#a9cfe0', '#8bb5c9', ['#c9483c', '#b03a32']); b.rect(0, 24, SW, 18, '#b9b2a6'); for (let i = 0; i < 60; i++) { const q = hash(i, 2, 9); b.rect(q % SW, 25 + (q >>> 8) % 17, 2, 1, i % 2 ? '#a39c90' : '#cbc5ba'); } for (const [x, v] of [[8, '#d8574a'], [36, '#4d86c4']]) { b.rect(x, 22, 20, 12, '#a87242').rect(x, 25, 20, 2, '#c4905a'); for (let i = 0; i < 24; i++) b.rect(x - 2 + i, 13, 1, 7 + (i % 6 < 3 ? 1 : 0), (i / 3 | 0) % 2 ? '#fffdf4' : v); b.rect(x - 1, 20, 1, 14, '#8a5a35').rect(x + 20, 20, 1, 14, '#8a5a35'); for (let i = 0; i < 6; i++) b.disc(x + 2 + i * 3, 23, 1, ['#e8902f', '#d0403a', '#7db84a'][i % 3]); } return b; },
    town: b => { b.sky(SKY, 0, 30).cloud(4, 5).cloud(42, 8, 10); [[-3, 17, '#f0b9c0', '#d99aa4', ['#8a5a48', '#774b3c']], [15, 22, '#f2dc9c', '#dcc17a', ['#c9483c', '#b03a32']], [33, 18, '#a9cfe0', '#8bb5c9', ['#5c7294', '#4c6080']], [50, 23, '#b9d8a8', '#9cc088', ['#a8623c', '#93532f']]].forEach(q => house(b, q[0], 33, 17, q[1], q[2], q[3], q[4])); b.rect(0, 33, SW, 9, '#a9a49c').rect(0, 33, SW, 2, '#cfcac0'); for (let x = 3; x < SW; x += 12) b.rect(x, 38, 6, 1, '#f7f1dd'); return b.put('lamp', 30, 36, { n: 3 }); },
    park: b => { b.sky(SKY, 0, 26).cloud(8, 6).hill(x => 22 + Math.sin(x / 9) * 2, '#6aa75a', '#7dba66'); grass(b, 25); b.put('oak', -10, 34, { n: 2 }); for (let y = 26; y < SH; y++) b.rect(44 - (y - 26) * .7, y, 6 + (y - 26) * .7, 1, (y + 1) % 3 ? '#e2c48e' : '#d4b37a'); return b.rect(47, 27, 15, 2, '#c98f52').rect(47, 31, 15, 2, '#c98f52').rect(48, 27, 1, 9, '#8a5a35').rect(60, 27, 1, 9, '#8a5a35'); },
    farm: b => { b.sky(SKY, 0, 26).cloud(40, 6); grass(b, 23, ['#a8bd4e', '#bccc5f', '#93a840']); for (let i = 0; i < 9; i++) for (let y = 27; y < SH; y++) b.set(30 + i * 4 + (i - 2) * (y - 27) * .35, y, y % 2 ? '#e6bf52' : '#d3a840'); return b.put('mill', 3, 33, { n: 3 }).put('hay', 24, 40, { n: 2 }); },
    lake: (b, no) => { b.sky(SKY, 0, 18).cloud(38, 5).hill(x => 14 + Math.sin(x / 8 + 1) * 3, '#6fa98a', '#83bb98').hill(x => 17 + Math.sin(x / 13) * 1.5, '#5d9a4c', '#72b05a'); water(b, 20); return (no ? b : b.put('boat', 27, 32, { n: 2 })).put('lk-reeds', -3, 42, { n: 2 }).put('lk-reeds', 6, 43, { n: 2 }); },
    meadow: b => { b.sky(SKY, 0, 24).cloud(6, 6).cloud(40, 9, 10).hill(x => 20 + Math.sin(x / 10) * 3, '#8fc05c', '#a3cf6b'); grass(b, 25, ['#7ab64c', '#93c95c', '#69a341']); return b.put('beech', 40, 28, { n: 4 }).dots(28, 41, 40, ['#ffffff', '#f3c24a', '#ee6f8d', '#a77fd6']); },
    pond: b => { b.sky(SKY, 0, 20).cloud(8, 5).hill(() => 17, '#5d9a4c', '#72b05a'); grass(b, 20); b.disc(34, 32, 20, '#59aeda', .4).disc(34, 32, 18, '#3f97c9', .36); for (const [x, y] of [[24, 31], [44, 34], [36, 28]]) b.disc(x, y, 3, '#5aa648', .45); return b.put('m-lily', 26, 33, { n: 2 }).put('lk-iris', 1, 36, { n: 2 }).put('lk-reeds', 50, 32, { n: 2 }).put('birch', 40, 23, { n: 5 }); },
    mountains: b => { b.sky(SKY, 0, 34).cloud(2, 7, 11); peak(b, 48, 34, 24, '#8d9cb4', '#76859f'); peak(b, 20, 34, 30, '#9aa8bd', '#808fa8'); b.hill(x => 32 + Math.sin(x / 8) * 1.5, '#6da35a', '#82b768'); return tufts(b, 33, ['#6da35a', '#82b768', '#5b8f4b']).put('pine', 48, 38, { n: 5 }).put('pine', 57, 41, { n: 4 }); },
    snow: b => { const ice = v => v[1] > v[0] + 12 ? mix(v, C('#ffffff'), v[1] > 120 ? .72 : .34) : v; b.sky(COLD, 0, 28).hill(x => 22 + Math.sin(x / 9) * 3, '#d5e7f2', '#ffffff'); return b.put('pine', 0, 32, { n: 4, f: ice }).put('pine', 44, 34, { n: 3, f: ice }).put('pine', 20, 28, { n: 5, f: ice }).hill(x => 32 + Math.sin(x / 12 + 2) * 1.5, '#eaf4fa', '#ffffff').dots(34, 41, 16, ['#c9dfee']).dots(1, 30, 24, ['#ffffff'], 5); },
    beach: b => { b.sky(SKY, 0, 18).disc(12, 7, 4, '#ffe58a').cloud(32, 6); water(b, 18, ['#36a3c4', '#5bbfd8', '#a6e2ea'], 30); b.hill(x => 28 + Math.sin(x / 7) * 1.4, '#efd9a0', '#fffdf4').dots(32, 41, 26, ['#dcc182', '#f9eac0']); return palm(b, 48, 35, 20); },
    islands: b => { b.sky(SKY, 0, 20).cloud(4, 5).cloud(42, 4, 14); water(b, 20, ['#2f9cc0', '#55bcd6', '#a6e2ea']); for (const [x, y, r, k] of [[15, 26, 10, .42], [46, 34, 15, .38]]) for (let i = -r; i <= r; i++) { const h = Math.sqrt(r * r - i * i) * k; for (let j = 0; j <= h; j++) b.set(x + i, y - j, j > h - 1.2 ? '#fbeec2' : '#efd9a0'); b.set(x + i, y + 1, '#a6e2ea'); } palm(b, 13, 23, 12); palm(b, 42, 30, 19); return palm(b, 52, 30, 13); },
    rocks: b => { b.sky(['#f0b87a', '#f5c98c', '#f9dca6', '#fbe9c4'], 0, 30).disc(46, 8, 5, '#fff2c4'); for (const [x, w, y] of [[3, 15, 9], [26, 9, 16], [42, 18, 13]]) for (let j = y; j < 34; j++) { const e = (j - y) / 9 | 0; for (let i = -e; i < w + e; i++) b.set(x + i, j, (j / 3 | 0) % 3 === 0 ? '#b9532f' : i > w * .6 ? '#a8482a' : '#cf6a3c'); } b.hill(x => 32 + Math.sin(x / 9) * 1.2, '#d98a52', '#e8a066').dots(35, 41, 20, ['#c0713c', '#ecb27c']); return b.rect(12, 28, 2, 9, '#5d8f4a').rect(9, 30, 2, 3, '#5d8f4a').rect(10, 32, 3, 1, '#5d8f4a').rect(15, 29, 2, 3, '#5d8f4a').rect(13, 31, 3, 1, '#5d8f4a'); },
    sea: b => water(b.sky(SKY, 0, 20).cloud(4, 5, 11).cloud(46, 8, 12), 20),
    ice: b => { b.sky(COLD, 0, 20).hill(x => 15 + Math.abs(x % 26 - 13) * .5, '#c4ddec', '#ffffff'); water(b, 21, ['#5b9fc4', '#7db8d6', '#c5e4f0'], 32); return b.hill(x => 30 + Math.sin(x / 6) * .9, '#eaf4fa', '#ffffff').dots(33, 41, 14, ['#c9dfee']); },
  };
  // the photos: [picture, land, left, feet, times smaller, turned round]. An animal that is not here gets the meadow, or the sea
  const SHOT = {
    fox: ['fox-stand-side', 'forest', 28, 40], deer: ['deer-stand-side', 'meadow', 26, 41], otter: ['otter-stand-side', 'lake', 28, 40], cow: ['cow-look-side', 'farm', 24, 40], sheep: ['sheep-look-side', 'meadow', 29, 40], goat: ['goat-look-side', 'mountains', 28, 40],
    fish: ['fish-gold', 'lake', 37, 27], turtle: ['turtle', 'beach', 25, 39, 1.8], crab: ['crab', 'beach', 32, 40, 1.4], gull: ['gull', 'beach', 34, 40, 1.4], dolphin: ['dolphin', 'sea', -1, 27, 1, 1], flyer: ['flyer', 'sea', 32, 18], whale: ['whale', 'sea', 14, 29, 4, 1], orca: ['orca', 'ice', 26, 28, 2], seal: ['seal', 'ice', 28, 39], penguin: ['penguin-front', 'ice', 34, 39], nessie: ['nessie', 'lake', 20, 29],
  }, PALS = { sunny: ['gold-', 'pond'], scout: ['bg-', 'forest'], poppy: ['po-', 'pond'], biscuit: ['cs-', 'pond'], noodle: ['ds-', 'forest'], hazel: ['bh-', 'forest'], captain: ['nf-', 'lake'], frost: ['hk-', 'snow'] }, WET = { sea: 1, lake: 1 };
  const maxPic = () => { const n = breed().pre + 'sit-front3'; return R[n] ? tool ? tool.in_(n, coat()) : sheet_(n) : null; };
  function photo(k, near) {
    const t = k[0], n = k.slice(2), b = board(); if (t === 'p') { // a postcard: a white edge and a stamp. near: for the medium size, that shows the middle
      const u = near ? -9 : 0, v = near ? 1 : 0; (LAND[n] || LAND.meadow)(b); if (!near) b.rect(0, 0, SW, 2, '#fffdf4').rect(0, SH - 2, SW, 2, '#fffdf4').rect(0, 0, 2, SH, '#fffdf4').rect(SW - 2, 0, 2, SH, '#fffdf4'); b.rect(52 + u, 3 + v, 9, 10, '#fffdf4').rect(53 + u, 4 + v, 7, 8, '#d8574a'); for (const [x, y] of [[54, 6], [56, 5], [58, 6], [55, 8], [56, 8], [57, 8], [55, 9], [56, 9], [57, 9]]) b.set(x + u, y + v, '#ffe9c9'); return b; }
    const pal = t === 'd' && PALS[n], a_ = Rank.ANIMALS[n]?.[1], [p, land, x, y, sm, flip] = pal ? R[pal[0] + 'sit-front3'] ? [pal[0] + 'sit-front3', pal[1], 30, 40, 1, 1] : [pal[0] + 'stand-side', pal[1], 25, 40] : SHOT[n] || [a_ || n + '-stand-side', a_ && SEA_()[a_] ? 'sea' : 'meadow', 28, 39], wet = WET[land]; LAND[land](b, 1);
    if (wet) { b.rect(0, 36, 34, 6, '#c4905a').rect(0, 36, 34, 1, '#dbb07a').rect(0, 39, 34, 1, '#8a5a35'); for (const i of [10, 21, 32]) b.rect(i, 37, 1, 5, '#8a5a35'); }
    const a = some(p), wide = a ? Math.round(a.w / (sm || 1)) : 0, left = Math.min(x, SW - 1 - Math.min(wide, SW - 2)), behind = wet || y < 32, beast = () => { if (a) b.put(a, left, y, { n: sm, flip }); };
    if (behind) { beast(); if (land === 'sea' && n !== 'flyer') for (let i = 0; i < wide * .7; i++) if (hash(i, 4) % 3) b.set(left + wide * .15 + i, y - hash(i, 9) % 2, i % 2 ? '#ffffff' : '#c9ecf6'); } b.put(maxPic(), pal ? 6 : 7, wet ? 38 : 40); if (!behind) beast(); return b;
  }
  const PAINT_ = {
    sea: b => { LAND.sea(b); b.put('boat', 28, 31, { n: 3 }); for (let j = 0; j < 14; j++) b.rect(39, 25 - j, Math.max(1, (14 - j) * .7), 1, j % 5 === 4 ? '#e8e0cc' : '#fffdf4'); return b.rect(38, 11, 1, 16, '#8a5a35'); },
    tulips: b => { b.sky(['#f3e3c2', '#f6ead0', '#f3dfba']).rect(0, 33, SW, 9, '#b9794a').rect(0, 33, SW, 1, '#d79a66').disc(32, 31, 7, '#4d86c4').rect(28, 22, 9, 4, '#4d86c4').rect(27, 21, 11, 1, '#7fb0e2').rect(28, 27, 2, 7, '#7fb0e2').rect(36, 28, 2, 7, '#35649c'); for (const [x, y, a] of [[22, 17, -1], [44, 16, 1]]) for (let i = 0; i < 6; i++) b.rect(x + a * i * .6, y - i, 2, 2, '#6fb055'); [[17, 11, '#d8574a', '#ee8472'], [25, 6, '#f3c24a', '#ffe08a'], [33, 9, '#ee8fa8', '#f9c0cf'], [41, 5, '#d8574a', '#ee8472'], [48, 12, '#a77fd6', '#cdb2ec']].forEach(([x, y, v, l]) => { for (let i = 0; i <= 20; i++) b.set(x + (32 - x) * (i / 20) ** 2, y + 4 + (18 - y) * i / 20, '#5a9a45'); b.disc(x, y + 1, 3, v).rect(x - 3, y - 2, 1, 2, v).rect(x, y - 3, 1, 2, v).rect(x + 3, y - 2, 1, 2, v).rect(x - 2, y, 1, 3, l); }); return b; },
    paws: b => { const V = [['#d8574a', '#ffe0a8'], ['#4d86c4', '#fffdf4'], ['#f3c24a', '#9c3430'], ['#67a83c', '#ffe08a'], ['#ee8fa8', '#7a3b6a'], ['#5b5a98', '#f6bd8c']]; for (let j = 0; j < 2; j++) for (let i = 0; i < 3; i++) { const [v, p] = V[j * 3 + i], x = Math.round(i * 21.4), y = j * 21, cx = x + 11, cy = y + 13; b.rect(x, y, 22, 21, v).disc(cx, cy, 4, p, .85).disc(cx - 6, cy - 4, 1.7, p).disc(cx - 2, cy - 8, 1.8, p).disc(cx + 3, cy - 8, 1.8, p).disc(cx + 7, cy - 4, 1.7, p); } return b; },
    ball: b => { b.sky(['#2f6f9c', '#3a82b0']).disc(32, 37, 15, '#28608a', .28); for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const u = x - 32, v = y - 20; if (Math.hypot(u, v) > 15.3) continue; const s = Math.abs(Math.hypot(u + 17, v - 5) - 14) < 1 || Math.abs(Math.hypot(u - 17, v + 5) - 14) < 1; b.set(x, y, s ? '#fffdf4' : u + v < -11 ? '#eef58a' : u + v > 12 ? '#a9bf34' : u + v > 5 ? '#c3d842' : '#d8ea55'); } return b; },
    bone: b => { for (let y = 0; y < SH; y++) for (let x = 0; x < SW; x++) { const k = Math.floor((Math.atan2(y - 21, x - 32) / Math.PI + 1) * 9) % 2; b.set(x, y, Math.hypot(x - 32, (y - 21) * 1.1) < 17 ? k ? '#c9483c' : '#d8574a' : k ? '#a83a34' : '#b9443b'); } const L = [[20, 17], [20, 25], [44, 17], [44, 25]]; for (const [e, v] of [[1, '#8a4a1c'], [0, '#f3c24a']]) { b.rect(20 + e, 18 + e, 25, 7, v); for (const [x, y] of L) b.disc(x + e, y + e, 4.4, v); } b.rect(22, 19, 21, 2, '#ffe08a'); for (const [x, y] of L) b.disc(x - 1, y - 2, 1.4, '#ffe08a'); return b.rect(22, 23, 21, 1, '#d39a2e'); },
    sunrise: b => { b.sky(['#6d6fae', '#a878ae', '#e08f94', '#f7b987', '#fcdc9c'], 0, 30).disc(32, 24, 9, '#fff0b8').disc(32, 24, 7, '#ffe07a').hill(x => 22 + Math.abs((x + 6) % 30 - 15) * .55, '#8d6b9c', '#a582ac').hill(x => 28 + Math.sin(x / 7) * 2.4, '#5f5488', '#75689c').hill(x => 34 + Math.sin(x / 10 + 2) * 2, '#3d3b68', '#4d4a7c'); for (const x of [9, 13, 52]) b.put('pine', x - 4, 38, { n: 6, f: () => C('#2c2b52') }); return b; },
    balloon: b => { b.sky(SKY, 0, 34).cloud(3, 9, 14).cloud(48, 22, 13).cloud(44, 5, 9).hill(x => 33 + Math.sin(x / 9) * 2, '#7ab64c', '#93c95c').hill(x => 38 + Math.sin(x / 12 + 2) * 1.5, '#5d9a3c', '#6fae45'); const V = ['#d8574a', '#fffdf4', '#f3c24a', '#fffdf4', '#d8574a']; for (let y = -11; y <= 13; y++) { const w = y < 0 ? Math.sqrt(121 - y * y) : 11 * (1 - (y / 15) ** 2); for (let x = -Math.round(w); x <= w; x++) { const v = C(V[clamp(Math.floor((x / Math.max(1, w) + 1) * 2.5), 0, 4)]); b.set(29 + x, 13 + y, x > w * .55 ? mix(v, C('#5a2f4a'), .22) : v); } } return b.rect(26, 27, 1, 3, '#8a5a35').rect(32, 27, 1, 3, '#8a5a35').rect(26, 30, 7, 4, '#a87242').rect(26, 30, 7, 1, '#c4905a'); },
    moon: b => { b.sky(['#1f2a56', '#28376a', '#34487f', '#4a6296']).dots(1, 24, 30, ['#fff4c9', '#a9bfe6', '#ffffff'], 3).disc(45, 11, 7, '#fff0b8').disc(43, 9, 1.6, '#e8d48e').disc(47, 13, 1.2, '#e8d48e').hill(x => 30 - 9 * Math.exp(-(((x - 20) / 13) ** 2)) + Math.sin(x / 9), '#1b3350', '#2a4a6c').hill(x => 37 + Math.sin(x / 11) * 1.5, '#14263e', '#1d3552'); return b.put('d-sit-side', 15, 23, { n: 2, f: () => C('#0e1a2e') }); },
    long: b => { b.sky(['#f6d9a8', '#f8e2ba', '#f6d9a8']).rect(0, 32, SW, 10, '#78a8a0').rect(0, 32, SW, 1, '#93c0b6'); const v = '#a8603a', e = '#8a4a2c', l = '#c47c50'; b.rect(9, 20, 46, 9, v).rect(9, 20, 46, 2, l).rect(9, 27, 46, 2, e); for (const [x, f] of [[11, v], [16, e], [46, v], [51, e]]) b.rect(x, 28, 3, 7, f).rect(x, 34, 4, 1, l); b.rect(49, 11, 9, 11, v).rect(49, 11, 9, 2, l).rect(56, 15, 7, 5, v).rect(62, 15, 2, 2, '#3a241c').rect(56, 13, 1, 2, '#3a241c').rect(48, 12, 4, 10, e); for (let i = 0; i < 8; i++) b.rect(8 - i * .7, 19 - i, 2, 2, v); return b.rect(49, 21, 8, 2, '#d8574a').rect(55, 23, 2, 2, '#f3c24a'); },
  };
  const fresh = () => { const k = [breed().id, coat().id, Season.now()].join(); if (k !== madeFor) { madeFor = k; made = {}; thumbs = {}; } }, isWon = p => p[1] === '-' && 'apd'.includes(p[0]);
  function scene(p, near) { fresh(); const k = p + (near && p[0] === 'p' && isWon(p) ? '~' : ''); if (made[k]) return made[k]; let b; try { b = isWon(p) ? photo(p, k !== p) : PAINT_[p](board()); } catch (e) { console.warn('Hang: ' + p + ' ' + e.message); b = board().sky(SKY); } for (let i = 0; i < b.d.length; i++) b.d[i] = solid(b.d[i]) || C('#d3eff8'); return made[k] = b; }
  // the whole thing with its frame. L: with a card edge round the picture, M: nearer, S: half as big
  function framed(p, f = 'wood', z = 'M') {
    const k = p + '|' + f + z; fresh(); if (made[k]) return made[k]; const [W, H] = sizeOf(p, z), F = FRAMES[f] || FRAMES.wood, [d_, v, l] = F.slice(1).map(q => C(q)), old = p === 'sea' && z === 'L', wall = old && Make.read('plainpic'), q = old ? pic(48, 30, (x, y) => solid(wall.d[(67 + y) * 187 + 68 + x])) : scene(p, z === 'M'), e = z === 'L' ? old ? 7 : 6 : z === 'M' ? 3 : 2, ex = old ? 8 : e, m = z === 'S' ? small(q, 2) : q, ox = z === 'M' ? WIDE[p] ? 0 : isWon(p) && p[0] !== 'p' ? 6 : 9 : 0, oy = z === 'M' ? p === 'long' ? 8 : p === 'paws' ? 1 : 2 : 0, paper = C('#fbf7e6'), tape = C('#e9d58c');
    return made[k] = pic(W, H, (x, y) => { const i = Math.min(x, y, W - 1 - x, H - 1 - y); if (f === 'tape') { if ((x < 9 || x > W - 10) && y < 3) return tape; if (i === 0) return d_; if (i < e) return v; } else if (i < Math.min(3, e)) return i === 0 ? d_ : x <= 2 || y <= 1 ? l : v; const u = x - ex, w = y - e; return u >= 0 && w >= 0 && u < W - 2 * ex && w < H - 2 * e ? m.d[(w + oy) * m.w + u + ox] || paper : paper; });
  }
  const nameOf = (p, f, z) => { if (p === 'sea' && f === 'wood' && z === 'L') return part('plainpic', 'pic', 60, 60, 64, 44); const n = `hp-${p}-${f}-${z}`; return R[n] ? n : null; };
  // a window seen from the garden: curtains, a light that falls over the glass (it glows in the evening), a box with flowers under it
  const BOXH = 7, winName = (w, h) => { const n = `hw-${w}x${h}`; if (R[n]) return n; let best = null; for (const k of live) if (k.startsWith('hw-') && R[k]) { const [a, b] = k.slice(3).split('x').map(Number), l = Math.abs(a - w) + Math.abs(b - h); if (!best || l < best[0]) best = [l, k]; } return best?.[1] || null; };
  function winPic(w, h) {
    const cold = Season.now().startsWith('winter'), key = `win${w}x${h}${cold}`; if (made[key]) return made[key]; const [n, m] = panes(w, h), G_ = v => { const q = C(v); return [q[0], q[1], q[2], 254]; }, cur = Math.round(clamp(w * .15, 4, 11));
    return made[key] = pic(w + 18, h + 11 + BOXH, (X_, y) => { const x = X_ - 9, v = y - 6; // the hole: 0..w, 0..h
      if (v >= 0 && v < h && x >= 0 && x < w) {
        for (let i = 1; i < n; i++) { const t = Math.round(w * i / n) - 2; if (x >= t && x < t + 4) return C(x < t + 3 ? '#f1ecd8' : '#cfc8b0'); } for (let i = 1; i < m; i++) { const t = Math.round(h * i / m) - 1; if (v >= t && v < t + 3) return C(v < t + 2 ? '#f1ecd8' : '#cfc8b0'); }
        const e = Math.min(x, w - 1 - x); if (e < cur - Math.floor(v / h * 3)) return G_(['#c9a67c', '#f0d9b4', '#f0d9b4', '#d9b98f'][e % 4]); const g = (x + v * .9) % (w + 14); if (g > w * .5 && g < w * .5 + 5 || g > w * .5 + 8 && g < w * .5 + 9) return G_('#c3d9cf'); return G_(v < h * .2 ? '#839679' : v < h * .78 ? '#93a487' : '#706954');
      }
      if (v < 0) return x >= -6 && x < w + 4 ? C(y === 0 ? cold ? '#ffffff' : '#fffdf2' : y < 5 ? '#f1ecd8' : '#cfc8b0') : null; if (v < h) return x >= -6 && x < 0 ? C(x < -1 ? '#fbf8ea' : '#d6d0b7') : x >= w && x < w + 4 ? C(x < w + 3 ? '#e4decb' : '#c9c3ae') : null;
      if (v < h + 5) return C(cold && v < h + 2 ? '#ffffff' : v < h + 3 ? '#faf6e4' : '#d9d2bc');
      const j = v - h - 5; if (x < -2 || x > w + 1) return null; const q = hash(x >> 1, 3) % 5; if (j < 3) return cold ? j || hash(x, 1) % 3 ? C('#ffffff') : null : j < 1 && hash(x, 8) % 3 === 0 ? null : C(j < 2 && q < 2 ? '#d8574a' : j < 2 && q < 3 ? '#ffffff' : '#5a9a45'); return C(j < 4 ? '#b9794a' : j < 6 ? '#9a6038' : '#7d4a2a'); });
  }
  // the ones on the walls now. They are painted into the rows that are kept for his clothes (make.js, dress), so the sheet does not grow
  const whole = n => { const q = n.slice(3).split('-'), z = q.pop(), f = q.pop(); return [q.join('-'), f, z]; }, wh = n => n.slice(3).split('x').map(Number);
  const wanted = (H = S.house || []) => { const P = [], W = []; for (const r of H) { for (const s in r.pc || {}) for (const [, , p, f, z] of r.pc[s]) { const n = `hp-${p}-${f}-${z}`; if (!(p === 'sea' && f === 'wood' && z === 'L') && !P.includes(n)) P.push(n); } for (const s in r.wn || {}) for (const [, w, , h] of r.wn[s]) { const n = `hw-${w}x${h}`; if (!W.includes(n)) W.push(n); } } return [...P, ...W]; };
  const area = n => { if (n.startsWith('hw-')) { const [a, b] = wh(n); return (a + 19) * (b + 12 + BOXH); } const [p, , z] = whole(n), [w, h] = sizeOf(p, z); return (w + 1) * (h + 1); }, CAP = 44000, full = () => wanted().reduce((a, n) => a + area(n), 0) > CAP, key = () => wanted().join();
  function into(L, worn, t) {
    tool = t; const H = wanted().map(n => [n, n.startsWith('hw-') ? winPic(...wh(n)) : framed(...whole(n))]); live = new Set(); short = 0; while (H.length && t.pack([...L, ...H], t.free) > t.WEAR) { delete R[H.pop()[0]]; short++; }
    for (const q of H) { worn.add(q[0]); live.add(q[0]); L.push(q); }
  }

  /* ---------- photos and postcards: which there are, which are yours ---------- */
  // a- an animal he met, d- a dog friend, p- a place or a far land
  const FAR = { mountains: 'Mountains', snow: 'Snow', beach: 'Beach', islands: 'Islands', rocks: 'Red rocks' }, A = () => S.adv || {}, all = () => [...Object.keys(Quest.places).map(k => 'p-' + k), ...Object.keys(FAR).map(k => 'p-' + k), ...Object.keys(Rank.ANIMALS).map(k => 'a-' + k), ...Object.keys(PALS).map(k => 'd-' + k)];
  const mine = p => { const t = p[0], k = p.slice(2); return !!(S.album?.x?.[p] || (t === 'a' ? A().sea?.[k] || A().wild?.[k] || A().herd?.[k] : t === 'd' ? A().pals?.[k] : Quest.places[k] ? S.adv && Quest.seen(k) : A().lands?.[k])); }, title = p => ART[p] ? ART[p][0] : p[0] === 'a' ? Rank.ANIMALS[p.slice(2)]?.[0] || 'Photo' : p[0] === 'd' ? p[2].toUpperCase() + p.slice(3) : Quest.places[p.slice(2)]?.n || FAR[p.slice(2)] || 'Postcard';
  const has = p => ART[p] ? !ART[p][1] || S.own.includes('art-' + p) : mine(p), won_ = () => all().filter(mine);
  const url = q => { const cv = document.createElement('canvas'); cv.width = q.w; cv.height = q.h; const g_ = cv.getContext('2d'), m = g_.createImageData(q.w, q.h); q.d.forEach((v, i) => { if (v) m.data.set([v[0], v[1], v[2], 255], i * 4); }); g_.putImageData(m, 0, 0); return cv.toDataURL(); }, thumb = (p, z = 2, f = 'tape', s = 'S') => { fresh(); const k = p + f + s; if (!thumbs[k]) { const q = framed(p, f, s); thumbs[k] = [url(q), q.w, q.h]; } const [u, w, h] = thumbs[k]; return `<img class="sq" src="${u}" alt="" style="width:${w * z}px;height:${h * z}px">`; };
  // told once, small. Best on the card that says whom he met or what he found
  let at = 2, wait = {}; const told = p => { S.album.t[p] = 1; delete wait[p]; }, start = () => { if (S.album?.t) return true; S.album = { t: Object.fromEntries(won_().map(p => [p, 1])), x: { ...S.album?.x } }; save(); return false; }, new_ = () => won_().filter(p => !S.album.t[p]), quiet = () => !S.adv || !S.setup || carer() || Tour_();
  { const was = window.note; window.note = (icon, head, text, go_, acts, x) => {
      if (!quiet() && S.album?.t && typeof head === 'string') for (const p of new_()) if (new RegExp('\\b' + title(p) + '\\b', 'i').test(head.replace(/<[^>]*>/g, ''))) { text = `${text || ''} There is a new ${p[0] === 'p' ? 'postcard' : 'photo'} in your album.`.trim(); told(p); save(); break; } return was(icon, head, text, go_, acts, x); }; }
  const say_ = L => { for (const p of L) told(p); save(); const p = L[0], n = L.length; note('dog', n > 1 ? `${n} new pictures` : `New ${p[0] === 'p' ? 'postcard' : 'photo'}: ${title(p)}`, 'Look in your album. You can hang it on a wall.', () => K.gl.on ? 0 : album(p), null, { img: thumb(p, 1.5) }); };
  let faceOn; function look(dt) { if (faceOn !== face_()) { if (faceOn === false && !window.Edit?.on) tidy(); faceOn = face_(); } if ((at -= dt) > 0) return; at = 1.5; if (quiet() || !start()) return; const L = new_().filter(p => (wait[p] = (wait[p] || 0) + 1) > 3); if (L.length && el_('mini').hidden && !window.Edit?.on) say_(L); }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); look(dt); return b; }; }
  // for everything else that gives a photo: Hang.won('dolphin'), Hang.won('p-beach'). quiet_: no card, you say it on a card of your own
  function won(p, quiet_) { if (!/^[apd]-/.test(p)) p = PALS[p] ? 'd-' + p : Quest.places[p] || FAR[p] ? 'p-' + p : 'a-' + p; if (!all().includes(p)) return false; start(); const first = !S.album.t[p]; S.album.x[p] = 1; if (first && quiet_) told(p); save(); return first; }

  /* ---------- the album, on his page ---------- */
  let open_ = ''; const roomName = i => (Walk.kinds[World3.rooms[i]?.k] || 'house').toLowerCase();
  function card() {
    const part_ = (t, L) => `<h3 class="gh rh">${t}<span>${L.filter(mine).length} of ${L.length}</span></h3>${L.includes(open_) ? big() : ''}<div class="pals zoo album">${L.map(p => `<button class="${mine(p) ? '' : 'q'}" data-do="album:${p}" aria-pressed="${open_ === p}" aria-label="${mine(p) ? title(p) : 'Not found yet'}"><span>${mine(p) ? thumb(p) : '<i class="no_"></i>'}</span><b>${mine(p) ? title(p) : '?'}</b></button>`).join('')}</div>`, L = all();
    return `<div id="album">${part_('Postcards', L.filter(p => p[0] === 'p'))}${part_('Photos', L.filter(p => p[0] !== 'p'))}</div>`;
  }
  function big() { const p = open_; if (!mine(p)) return `<p class="fact shot_" role="status">${p[0] === 'p' ? 'Find a new place. It gives you a postcard.' : p[0] === 'd' ? 'Make a dog friend. Then you get a photo of them both.' : 'Meet a new animal. Then you get a photo of them both.'}</p>`; const w = whereIs(p); return `<div class="fact shot_" role="status">${thumb(p, 3, 'tape', 'L')}<b>${title(p)}</b>${w ? `<span>It hangs in the ${roomName(w[0])}</span>` : ''}${canShop() && !carer() ? `<button class="go" data-do="hangup:${p}">${w ? 'Move it' : 'Hang it up'}</button>` : ''}</div>`; }
  function album(p) { open_ = p || ''; K.stop?.(); go('dog'); Home.things('max'); requestAnimationFrame(() => (document.querySelector('.shot_') || el_('album'))?.scrollIntoView({ block: 'center' })); }
  ACT.album = p => { open_ = open_ === p ? '' : p; const m = el_('main') || main, y = m.scrollTop; render(); m.scrollTop = y; if (open_) document.querySelector('.shot_')?.scrollIntoView({ block: 'nearest' }); };
  ACT.hangup = p => { go('dog'); Edit.open(); if (!Edit.on) return K.say('You can do that when he is at home', 2600); hang(p); };

  /* ---------- looking at one wall (edit.js gives everything over while X.wall is there) ---------- */
  let sel = null, tab = 'win', msg = '', cam = { t: 0, m: .6 }, g = null, cor = null, swap = 0, sawKey = ''; const E = () => Edit.kit, now = () => X.wall && World3.rooms[X.wall.i] ? info(World3.rooms[X.wall.i], X.wall.s) : null, item = () => { const o = now(); return sel && o ? o[sel.k].find(e => e.i === sel.i) : null; }, app = () => el_('app'), LOW = 392;
  const lens = o => { const h = app().clientHeight - LOW - 96, m = clamp(Math.min(K.W / (o.len + 22), h / 3 / 100), .5, .95); return { m, half: Math.max(0, (o.len + 22) / 2 - K.W / m / 2) }; }, aim = (t, o = now()) => { const { m, half } = lens(o); cam = { m, t: clamp(t ?? o.len / 2, o.len / 2 - half, o.len / 2 + half) }; };
  const YAW = { n: 0, e: Math.PI / 2, s: Math.PI, w: -Math.PI / 2 }, KK = .3, HS = Math.sqrt(1 - KK * KK);
  function view() { const o = now(); if (!o) return null; const [x, z] = o.P(cam.t), y = YAW[o.s]; return { x, z, yaw: y + 2 * Math.PI * Math.round((c.yaw - y) / (2 * Math.PI)), k: KK, q: 0, m: cam.m, row: K.U + Math.round((96 + app().clientHeight - LOW) / 6 + 60 * HS * cam.m) }; }
  const on_ = (t, y, o = now()) => { const [x, z] = o.P(t), p = K.E.at(x, z, c, y); return p ? [p.x * 3, (p.y - K.U) * 3] : [0, 0]; }, wall_ = (p, o = now()) => { const a = K.E.at(...o.P(0), c, 0), b = K.E.at(...o.P(o.len), c, 0); if (!a || !b) return null; const s = (b.x - a.x) / o.len; return s > .01 ? { t: (p[0] - a.x) / s, y: (a.y - p[1]) / (s * HS) } : null; };
  // into a wall. The first one with the garden behind it, unless you name one
  function enter(i, s) { if (!Edit.on) return; E().settle(); settle(); const r = World3.rooms[i]; if (!r) return; s ||= r.i ? ['n', 'e', 'w', 's'].find(q => !info(r, q).back.length) || 'n' : 'n'; X.wall = { i, s }; msg = ''; if (!S.hint?.walls) { S.hint = { ...S.hint, walls: 1 }; msg = 'Tap one to change it'; } aim(); E().clear(); K.dirty(); show(); }
  function leave() { if (!X.wall) return; settle(); X.wall = null; E().clear(); msg = ''; K.dirty(); }
  const after = () => { Walk.sync(); K.suit(); K.draw(); K.dirty(); };
  // done with this one: it can be taken back with Undo. Not paid for: it goes again
  function settle() { if (!sel) return; const q = sel; sel = null; swap = 0; if (q.cost !== undefined) return void E().restore(q.was); if (E().shot() !== q.was) { E().push(q.was); after(); save(); } }
  function pick(e) { settle(); sel = { k: e.k, i: e.i, was: E().shot() }; msg = ''; swap = 0; E().beep(520, .05); E().buzz(8); show(); }
  // new on this wall: as near as it goes to what you look at, and not behind a big thing if that is possible
  function place_(e) {
    const tryOn = (r, s) => { const o = info(r, s), here = X.wall?.i === r.i && X.wall.s === s, t = here ? cam.t : o.len / 2, y = e.k === 'win' ? 81 - e.h : 74 - e.h / 2, [x0, z0] = o.P(0), L = World3.kit.filter(q => q.r === r.i && q.h > 40 && (o.nz ? Math.abs(q.z - z0) < q.b + 12 : Math.abs(q.x - x0) < q.a + 12)).map(q => { const v = o.dx ? (q.x - x0) * o.dx : (q.z - z0) * o.dz, w = o.dx ? q.a : q.b; return [v - w, v + w]; }), p = nearest({ ...o, no: [...o.no, ...L] }, { ...e, t, y }) || nearest(o, { ...e, t, y }); return p && { o, p }; };
    if (X.wall) return tryOn(World3.rooms[X.wall.i], X.wall.s); const r0 = World3.rooms[Math.max(0, K.out ? 0 : K.now)] || World3.rooms[0]; for (const r of [r0, ...World3.rooms.filter(q => q !== r0)]) for (const s of 'news') { const q = tryOn(r, s); if (q) return q; } return null;
  }
  function add(e, cost, own) {
    E().settle(); settle(); const was = E().shot(), w = e.k === 'pic' && whereIs(e.p); if (w) { const o = info(World3.rooms[w[0]], w[1]), q = o.pic.find(v => v.p === e.p); e = { ...e, f: q.f, z: q.z, w: q.w, h: q.h }; cut(o, q); }
    let q = place_(e); if (!q && e.k === 'pic' && e.z !== 'S') { const [w_, h_] = sizeOf(e.p, 'S'); q = place_(e = { ...e, z: 'S', w: w_, h: h_ }); } if (!q) { if (w) E().restore(was); msg = 'There is no room on this wall'; return X.wall ? show() : E().say(msg); } const { o, p } = q; if (!X.wall) { X.wall = { i: o.r.i, s: o.s }; E().clear(); } const f = e.k === 'win' ? 'wn' : 'pc', L = lists(o)[f]; keep(o.r.i, o.s, f, [...L, raw(o, { ...e, t: p.t, y: p.y })]);
    if (full()) { E().restore(was); msg = 'That is all the walls can hold'; return show(); } sel = { k: e.k, i: L.length, was, ...(cost ? { cost } : {}), own }; if (own?.stock && !cost) E().take('win', -1); aim(p.t); msg = ''; swap = 0; E().beep(520, .05); after(); show();
  }
  const newWin = () => { const n = E().stock('win'); add({ k: 'win', w: 40, h: 46, i: 99 }, n ? 0 : COST, { stock: n }); }, hang = p => { if (!has(p) && !ART[p]) return; tab = ART[p] ? 'art' : 'photo'; const [w, h] = sizeOf(p, 'M'); add({ k: 'pic', p, f: ART[p] ? 'wood' : 'white', z: 'M', w, h, i: 99 }, has(p) ? 0 : ART[p][1], { art: p }); };
  function ok() { if (!sel) return; if (sel.cost === undefined) { settle(); E().beep(620, .06); return show(); } const q = sel, n = q.cost - E().coins(); if (n > 0) { msg = `${n} more ${n === 1 ? 'coin' : 'coins'} and it is yours`; return show(); } E().pay(q.cost); if (q.own.art) S.own = [...S.own, 'art-' + q.own.art]; delete q.cost; sel = null; E().push(q.was); MiniGames.api.snd.good(); after(); save(); msg = ''; show(); }
  function away() { const o = now(), e = item(); if (!e || sel.cost !== undefined) return; const v = E().shot(); if (v !== sel.was) { E().push(sel.was); sel.was = v; } cut(o, e); if (e.k === 'win') E().take('win', 1); MiniGames.api.snd.tap(); const q = sel; sel = null; swap = 0; E().push(q.was); after(); save(); show(); }
  // another size or another frame. When there is no room for it here it moves a little
  function change(v) { const o = now(), e = item(); if (!e) return; const n = { ...e, ...v }; [n.w, n.h] = sizeOf(n.p, n.z); const p = nearest(o, n, e.t, Math.round(e.y + (e.h - n.h) / 2)); if (!p || p.l > 60) { msg = 'There is no room for it here'; return show(); } const was = lists(o).pc, q = E().shot(); write(o, { ...n, t: p.t, y: p.y }); if (full() && E().shot() !== q) { keep(o.r.i, o.s, 'pc', was); msg = 'That is all the walls can hold'; return show(); } msg = ''; E().beep(560, .04); after(); show(); }
  function swapTo(p) {
    const o = now(), e = item(); if (!e || p === e.p) return; const w = whereIs(p); if (!has(p)) { const n = ART[p][1]; if (E().coins() < n) { msg = `${title(p)} is ${n} coins. You have ${E().coins()}`; return show(); } E().pay(n); S.own = [...S.own, 'art-' + p]; MiniGames.api.snd.good(); }
    swap = 0; if (w) { const q = info(World3.rooms[w[0]], w[1]), v = q.pic.find(a => a.p === p); if (q === o) { const L = lists(o).pc.map(a => a.slice()); [L[e.i][2], L[v.i][2]] = [p, e.p]; keep(o.r.i, o.s, 'pc', L); after(); return show(); } write(q, { ...v, p: e.p }); } change({ p });
  }

  /* ---------- fingers ---------- */
  function under(p) { const o = now(), q = wall_(p); if (!q) return null; const in_ = b => q.t > b[0] && q.t < b[1] && q.y > b[2] && q.y < b[3], L = [...o.pic, ...o.win].filter(e => in_(box(e, e.k === 'win' ? 6 : 3))).sort((a, b) => Math.hypot(q.t - a.t, q.y - a.y - a.h / 2) - Math.hypot(q.t - b.t, q.y - b.y - b.h / 2)); return L[0] || (o.fix.some(in_) ? { fix: 1 } : null); }
  const isSel = e => sel && e && e.k === sel.k && e.i === sel.i;
  function moveTo(t, y) { const o = now(), e = item(); if (!e) return; const p = nearest(o, e, t, y); if (!p || p.l > 70 || p.t === e.t && p.y === e.y) return; write(o, { ...e, t: p.t, y: p.y }); E().beep(700, .02, 'sine', .02); E().buzz(4); place(); }
  // a corner goes with your finger, the one across stays. As far as there is room
  function pull(sx, sy, t, y, e0) {
    const o = now(), e = item(); if (!e) return; const ft = e0.t - sx * e0.w / 2, fy = sy > 0 ? e0.y : e0.y + e0.h, even = v => Math.round(v / 2) * 2, w = clamp(even(sx * (t - ft)), ...WIN.w), h = clamp(even(sy * (y - fy)), ...WIN.h), T = []; for (let a = WIN.w[0]; a <= Math.max(w, e.w); a += 2) for (let b = WIN.h[0]; b <= Math.max(h, e.h); b += 2) T.push([Math.abs(a - w) + Math.abs(b - h), a, b]); T.sort((a, b) => a[0] - b[0]);
    for (const [, a, b] of T) { const n = { ...e, w: a, h: b, t: ft + sx * a / 2, y: sy > 0 ? fy : fy - b }; if (!fits(o, n)) continue; if (a === e.w && b === e.h) return; write(o, n); E().beep(700, .02, 'sine', .02); return place(); }
  }
  // the picture goes along the wall with what you drag (wheel.js)
  function along(dt) { const o = X.wall && g?.move && g.e && now(), v = o && item(); if (!v) return; const p = K.E.at(...o.P(v.t), c), q = p && window.Wheel?.follow({ x: p.x, y: 0 }, [K.W / 2, 0, K.W / 2 - 6, 1], dt); if (!q) return; const was = cam.t; aim(cam.t + q[0] / cam.m); if (cam.t === was) return; [c.x, c.z] = o.P(cam.t); K.dirty(); const w = wall_(E().px(g.e)); if (w) moveTo(g.move[0] + w.t - g.q.t, g.move[1] + w.y - g.q.y); }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); along(dt); return b; }; }
  function finger(k, e) {
    if (k === 'contextmenu' || k === 'wheel') return e.preventDefault(); const p = E().px(e);
    if (k === 'pointerdown') { if (!e.isPrimary) { g = null; return; } try { el_('room').setPointerCapture(e.pointerId); } catch {} g = { id: e.pointerId, x: e.clientX, y: e.clientY, q: wall_(p), u: under(p), t0: cam.t }; return; } if (!g || g.id !== e.pointerId) return;
    if (k === 'pointermove') { const dx = e.clientX - g.x; if (!g.on) { if (Math.hypot(dx, e.clientY - g.y) < 7) return; g.on = 1; if (g.q && g.u && !g.u.fix && (isSel(g.u) || !(sel && sel.cost !== undefined))) { if (!isSel(g.u)) pick(g.u); const v = item(); g.move = v && [v.t, v.y]; } } const q = wall_(p); if (g.move) { g.e = { clientX: e.clientX, clientY: e.clientY }; return q && moveTo(g.move[0] + q.t - g.q.t, g.move[1] + q.y - g.q.y); } g.dx = dx; aim(g.t0 - dx / 3 / cam.m); K.dirty(); return; }
    const q = g; g = null; if (k === 'pointercancel') return show(); if (q.on) { if (q.move) { save(); return show(); } const o = now(), v = q.dx || 0, { half } = lens(o); if (Math.abs(v) > 70 && (half < 4 || Math.abs(q.t0 - o.len / 2) > half - 3 && Math.sign(q.t0 - o.len / 2) === -Math.sign(v))) turn(v < 0 ? 1 : -1); return; }
    if (sel && sel.cost !== undefined) { if (!isSel(q.u) && q.q) { const v = item(); moveTo(q.q.t, q.q.y - v.h / 2); show(); } return; } if (q.u?.fix) { settle(); msg = 'You can take this one down in the shop'; return show(); } if (q.u) return isSel(q.u) ? 0 : pick(q.u); settle(); msg = ''; show();
  }
  // to the wall beside it, as if you turn round in the room
  function turn(v) { to(SN[(SN.indexOf(X.wall.s) + v + 4) % 4]); }
  function to(s) { settle(); X.wall = { i: X.wall.i, s }; msg = ''; aim(); K.dirty(); E().beep(480, .04); show(); }
  function corner(e) {
    if (!X.wall) return; if (e.type === 'pointerdown') { const b = e.target.closest('[data-h]'); if (!b || !item()) return; e.preventDefault(); e.stopPropagation(); E().els().hand.setPointerCapture(e.pointerId); cor = { id: e.pointerId, s: b.dataset.h.split(',').map(Number), from: item() }; return; }
    if (!cor || cor.id !== e.pointerId) return; if (e.type === 'pointermove') { const q = wall_(E().px(e)); if (q) pull(...cor.s, q.t, q.y, cor.from); return; } cor = null; save(); show();
  }

  /* ---------- what stands over the picture ---------- */
  const SIDEN = { n: 'Top', e: 'Right', s: 'Bottom', w: 'Left' }, seg = (L, on, do_, label) => `<div class="seg" role="group" aria-label="${label}">${L.map(([k, n]) => `<button data-do="ed:${do_}:${k}" aria-pressed="${k === on}">${n}</button>`).join('')}</div>`;
  const cardOf = (p, do_) => { const w = whereIs(p), n = has(p) ? 0 : ART[p][1], cur = item()?.p === p; return `<button class="ec${cur ? ' on' : n > E().coins() ? ' low' : ''}" data-do="ed:${do_}:${p}" aria-label="${title(p)}, ${n ? n + ' coins' : w ? 'on a wall' : 'yours'}"><span>${thumb(p)}</span><b>${title(p)}</b><em>${n ? n + Home.coin() : w ? 'On a wall' : 'Yours'}</em></button>`; };
  const cards = do_ => tab === 'art' ? Object.keys(ART).sort((a, b) => has(b) - has(a)).map(p => cardOf(p, do_)).join('') : won_().reverse().map(p => cardOf(p, do_)).join('');
  let winU = ''; const winUrl = () => winU ||= url(winPic(40, 40));
  function show() {
    if (!X.wall || !Edit.on) return; const o = now(); if (!o) { sel = null; X.wall = null; E().clear(); return Edit.show(); } if (sel && !item()) sel = null; const e = item(), { tray, bar, box: bx } = E().els(), q = [...tray.querySelectorAll('.ecs,.edots')].map(v => v.scrollLeft), k = tab + (e ? e.k + swap : ''); let h;
    if (e) {
      const nw = sel.cost !== undefined, win = e.k === 'win'; h = `<div class="eh"><div><b>${win ? 'Window' : title(e.p)}</b><p role="status">${msg || (swap ? 'Tap the one you want here' : (nw ? `${sel.cost} coins. ` : '') + (win ? 'Drag it, or pull a corner' : 'Drag it to move it') + (nw ? '. Then tap the tick' : ''))}</p></div>${nw || win ? '' : `<button class="two" data-do="ed:wswap">${swap ? 'Back' : 'Swap'}</button>`}${nw || swap ? '' : `<button class="two" data-do="ed:waway">${win ? 'Store' : 'Take down'}</button>`}</div>`;
      if (!win) h += swap ? seg([['photo', 'Photos'], ['art', 'Paintings']], tab, 'wtab', 'Pictures') + `<div class="ecs">${cards('wto')}</div>` : seg(Object.entries(SIZES), e.z, 'wsize', 'Size') + `<div class="erow" role="group" aria-label="Frame"><b>Frame</b><div class="edots">${Object.entries(FRAMES).map(([f, [n, d_, v]]) => `<button data-do="ed:wframe:${f}" aria-pressed="${f === e.f}" aria-label="${n}"><i style="box-shadow:inset 0 0 0 3px ${d_},inset 0 0 0 ${f === 'tape' ? 6 : 9}px ${v};background:#a9d0c2"></i></button>`).join('')}</div></div>`;
    } else {
      const n = E().stock('win'), shut = !World3.less([[0, o.len]], o.back).some(([a, b]) => b - a > 44); h = `<div class="eh"><div><b>${Walk.kinds[o.r.k] || 'Room'}</b><p role="status">${msg || 'Tap one, or swipe to the next wall'}</p></div><button class="two" data-do="ed:wback">Back</button></div>${seg([...SN].map(s => [s, SIDEN[s]]), o.s, 'wside', 'Walls')}${seg([['win', 'Windows'], ['photo', 'Photos'], ['art', 'Paintings']], tab, 'wtab', 'What')}<div class="ecs">${tab !== 'win' ? cards('whang') : shut ? '<p class="em">There is a room behind this wall. A window needs the garden.</p>' : `<button class="ec${!n && COST > E().coins() ? ' low' : ''}" data-do="ed:wadd"><span><img class="sq" src="${winUrl()}" alt="" style="width:58px;height:58px"></span><b>New window</b><em>${n ? n + ' stored' : COST + Home.coin()}</em></button>`}</div>`;
    }
    tray.innerHTML = `<div class="paper wl">${h}<div class="ef"><button class="two" data-do="ed:undo"${E().past() || sel ? '' : ' disabled'}>Undo</button><button class="go" data-do="ed:done">Done</button></div></div>`; if (k === sawKey) [...tray.querySelectorAll('.ecs,.edots')].forEach((v, i) => { v.scrollLeft = q[i] || 0; }); sawKey = k;
    const nw = sel?.cost !== undefined; bar.innerHTML = e ? E().but('no', nw ? 'Don’t buy it' : 'Put it back') + E().but('ok', nw ? `Buy it for ${sel.cost} coins` : 'It is good here') : ''; bx.className = nw ? 'new' : ''; place();
  }
  function place() {
    if (!X.wall || !Edit.on) return; const { hand, bar, box: bx, cells } = E().els(), e = item(); cells.hidden = true; bx.hidden = bar.hidden = !e; const H = e && e.k === 'win' ? [[-1, 1], [1, 1], [-1, -1], [1, -1]] : [], k = 'w' + H.length; if (hand.dataset.k !== k) { hand.dataset.k = k; hand.innerHTML = H.map(q => `<button data-h="${q}" aria-label="Pull to make it bigger or smaller"></button>`).join(''); } if (!e) return;
    const b = box(e, 0), [x1, y1] = on_(b[0], b[3]), [x2, y2] = on_(b[1], b[2]); Object.assign(bx.style, { width: Math.max(1, x2 - x1) + 'px', height: Math.max(1, y2 - y1) + 'px', transform: `translate(${x1}px,${y1}px)` }); H.forEach(([a, v], i) => { hand.children[i].style.transform = `translate(${a < 0 ? x1 : x2}px,${v > 0 ? y1 : y2}px)`; });
    const w = bar.offsetWidth / 2 + 9, by = y1 - 24 < 150 ? y2 + 84 : y1 - 24; bar.style.transform = `translate(${Math.round(clamp((x1 + x2) / 2, w, app().clientWidth - w))}px,${Math.round(by)}px) translate(-50%,-100%)`;
  }
  // the buttons. true: it was for a wall
  function act(k, a) {
    if (k === 'wall') { enter(a === undefined ? Math.max(0, K.out ? 0 : K.now) : +a); return true; } if (!X.wall) return false; msg = '';
    if (k === 'wback') { leave(); Edit.show(); } else if (k === 'wside') to(a); else if (k === 'wtab') { tab = a; show(); } else if (k === 'wadd') newWin(); else if (k === 'whang') hang(a); else if (k === 'wto') swapTo(a); else if (k === 'wswap') { swap = swap ? 0 : 1; if (swap) tab = ART[item()?.p] ? 'art' : 'photo'; show(); } else if (k === 'waway') away(); else if (k === 'wsize') change({ z: a }); else if (k === 'wframe') change({ f: a });
    else if (k === 'ok') ok(); else if (k === 'no') { if (sel) { const q = sel.was; sel = null; swap = 0; E().restore(q); } show(); } else if (k === 'undo') { if (sel) { const q = sel.was, ch = E().shot() !== q; sel = null; swap = 0; if (ch) { E().restore(q); return true; } } E().undo(); show(); }
    else if (k === 'done') { if (sel && sel.cost !== undefined) { ok(); if (sel) return true; } return false; } return true;
  }
  // hold a picture on the wall and you look at that wall
  function hold(id) { if (!(id >= 3000 && id < 3000 + 160 * 14) || !Edit.may()) return false; const n = id - 3000, i = n / 160 | 0, s = SN[(n % 160) / 40 | 0]; Edit.open(); if (!Edit.on) return false; enter(i, s); const e = now()?.pic.find(v => v.i === n % 40); if (e) pick(e); return true; }

  /* ---------- in the shop ---------- */
  const stuff = () => Object.entries(ART).filter(([, q]) => q[1]).map(([p, [n, cost]]) => ['art', p, n, thumb(p, 2, 'wood'), has(p) ? 0 : cost, 0, 0]), shopMine = () => { const L = stuff().filter(q => !q[4]); return L.length ? `<h3>Paintings</h3><div class="tiles">${L.map(([, k, n, i]) => `<button class="tile" data-do="shopedit:art:${k}" aria-label="${n}"><span class="p">${i}</span><span>${n}</span><em>${whereIs(k) ? 'On a wall' : 'Yours'}</em></button>`).join('')}</div>` : ''; };
  // a room goes away: its windows are yours to use again
  const gone = i => { const n = Object.values(S.house?.[i]?.wn || {}).reduce((a, L) => a + L.length, 0); if (n) S.stock = { ...S.stock, win: (S.stock?.win || 0) + n }; };
  return { winImg: () => winUrl(), inside, outside, slide, tidy, into, key, won, has, mine, all, title, thumb, scene, framed, winPic, card, album, hang, enter, leave, show, place, finger, corner, view, act, hold, stuff, shopMine, gone, info, fits, nearest, whereIs, hanging, wanted, area, ART, FRAMES, get sel() { return sel; }, get short() { return short; }, at: (t, y) => on_(t, y), check: () => { at = 0; } };
})();
