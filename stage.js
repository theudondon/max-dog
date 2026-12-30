// Before anybody plays (design/wild/next, 29 Dec 2026): which side is open? The view stands still while they play, so everything is measured on the screen itself:
// trees, bushes, rocks and other animals that stand nearer to you than the two and would cover them. The animal goes to the side where you see it best. If both sides are bad, the two walk to an open place first.
// Stage.pick(q, who, playing) -> { x, y, s }: how far to go first, and which side. mates.js asks. Stage.seat(a) -> where a friend of the pond or forest sits meanwhile (wild.js asks).
const Stage = window.Stage = (() => {
  const hyp = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v));
  // half as wide, how high, and from what height on the crown begins
  const TALL = { tree: [46, 150], beech: [40, 118], birch: [28, 112], pine: [36, 128], oak: [62, 118] }, LOW = { bush: [18, 24], flowers: [26, 22], rock: [18, 22], bench: [22, 26], pot: [10, 26], can: [9, 24], bin: [10, 26], lamp: [8, 60], stump: [16, 16], hay: [18, 26], fern: [12, 16] };
  // the true size of a solid thing, flat ones by the list
  const size = t => { const k = t.k && ATLAS.r[t.k]; if (k?.[4]) return [k[2] / 2, k[4]]; const b = typeof BLOCKS !== 'undefined' && BLOCKS.at[t.n]; return b && b[2] > 9 && b[0] < 90 ? [Math.max(b[0], b[1]) / 2, b[2]] : LOW[t.n]; };
  // from squares round him to the screen: [x, y, how big one square is there]
  function eye(q, far) {
    if (q.P) { const G = q.P, u = Math.abs(G.screen(q.dir(12, 0)).x - G.screen(q.C).x) / 12 || 1, o = { u, W: innerWidth, H: innerHeight }; o.at = (x, y) => { const p = G.screen(q.dir(x, y)); return [p.x, p.y, u]; }; return o; }
    const E = Home.eng, k = Home.kit.c, c = E.aim(far ? { ...k, x: far.x, z: far.z } : k), o = { W: E.W, H: E.H, hs: c.hs }; o.w = (x, z) => { const p = E.at(x, z, c); return p && [p.x, p.y, p.s]; }; o.at = (x, y) => { const e = q.at(x, y); return o.w(e.x, e.z) || [-999, -999, 1]; }; return o;
  }
  // everything that could cover them, on the screen: { x, y (its foot), w (half), h, tall }
  function around(q, who, V = eye(q)) {
    const O = []; if (q.P) {
      const G = q.P, s = q.s, L = G.things?.(), far = 300 / s, step = 15 / s, add = (d, w, h, tall) => { const p = G.screen(d), t = G.screen(d, h); if (p.on) O.push({ x: p.x, y: p.y, w: w / s * V.u, h: p.y - t.y, tall }); };
      if (L) for (const t of L) { const d = new G.V(t[1], t[2], t[3]); if (d.distanceTo(q.C) * G.R < 320 && t.w) add(d, t.w / 2, t.h, t.w > 60); }
      else { const seen = []; for (let y = -far; y <= 60; y += step) for (let x = -far * .7; x <= far * .7; x += step) if (G.clear(q.dir(x, y), 1)) { if (seen.some(e => hyp(e[0] - x, e[1] - y) < 34 / s)) continue; seen.push([x, y]); add(q.dir(x, y), 68, 180, 1); } }
      for (const e of Herd.things()) { const a = e[10]; if (a === who.a) continue; if (a.v.distanceTo(q.C) * G.R < 320) add(a.v, 18, 30 * s, 0); }
    } else {
      const add = (x, z, w, h, tall) => { if (hyp(x - q.C.x, z - q.C.z) > 300) return; const p = V.w(x, z); if (p) O.push({ x: p[0], y: p[1], w: w * p[2], h: h * p[2] * V.hs, tall }); };
      for (const t of World3.things) { const a = t.top ? [30, 62] : TALL[t.n] || size(t); if (a) add(t.x, t.z, ...a, TALL[t.n] ? 1 : 0); } for (const p of window.Wild?.E.REEDS || []) add(p.x, p.z - 4, 24, 46); for (const e of Herd.around()) if (e.who !== who.a) add(e.who.x, e.who.z, 16, 26);
    } return O;
  }
  // how much of somebody with the feet at p is behind something (0 nothing, 1 and more: gone)
  const hidden = (O, [x, y, u]) => { let n = 0; for (const o of O) { if (o.y <= y + 1.5 * u) continue; const top = o.y - o.h, w = o.tall && y > o.y - o.h * .26 ? o.w * .22 : o.w, side = cl((w + 9 * u - Math.abs(x - o.x)) / (18 * u), 0, 1), up = cl((y - top) / (24 * u), 0, 1); n += side * up; } return Math.min(1.6, n); };
  let S_ = null; const NEAR = [[-34, 0], [34, 0], [64, 0], [-64, 0], [0, 26], [44, 26], [-44, 26], [20, -26], [-20, -26]], WIDE = [[-78, 34], [-40, 36], [0, 60], [40, 36], [78, 34], [-60, 0], [60, 0], [-40, -30], [40, -30], [0, -34]];
  // some games of the dog friends need room on both sides (pals.js). They may look for it a bit further away, and the view goes along: so every place is looked at as if you were already there
  function open(q, who, room) {
    const ROOM = room ? WIDE : NEAR;
    const free = (x, y) => { const e = q.at(x, y); return World3.dry(e.x, e.z); }, L = [], near = q.cu * (who.a.x - q.C.x) + q.sv * (who.a.z - q.C.z) < 0 ? -1 : 1;
    for (const [R, n] of [[0, 1], [40, 8], [76, 12], [112, 16], [150, 20], [190, 24], [230, 26]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.round(Math.sin(a) * R), y = Math.round(Math.cos(a) * R); if (R && ![.2, .4, .6, .8, 1].every(u => q.myOk(x * u, y * u) && free(x * u, y * u))) continue; L.push([R * .005 + ROOM.reduce((m, [a, b]) => m + (free(x + a, y + b) ? 0 : .5), 0), x, y]); }
    const B_ = L.sort((a, b) => a[0] - b[0]).slice(0, 26).map(([v, x, y]) => { const V = eye(q, q.at(x, y)), O = around({ ...q, C: q.at(x, y) }, who, V); return [v + ROOM.reduce((m, [a, b]) => m + hidden(O, V.at(x + a, y + b)) * (b < 0 || !a && !b ? 1 : .7), 0) + hidden(O, V.at(x, y)) * 2 + hidden(O, V.at(x + near * 40, y)) * 1.4, x, y]; }).sort((a, b) => a[0] - b[0]);
    if (room && who.k === 'sunny') for (const e of B_) { let m = 0; for (const u of [-70, -30, 0, 30, 70]) for (const v of [70, 100, 130]) { const p = q.at(e[1] + u, e[2] + v); if (World3.water(p.x, p.z) && World3.sight(q.at(e[1], e[2]), p, World3.swim)) m = 1; } e[0] += m ? 0 : 6; } B_.sort((a, b) => a[0] - b[0]); const w = B_[0]; if (!w) return null; S_ = { q, s: near, n: 0, far: 1, m: new Map() }; return { x: w[1], y: w[2], s: near, v: w[0], was: B_.find(e => !e[1] && !e[2])?.[0] };
  }
  function pick(q, who, room) {
    if (!q.P && !q.boat && !q.swim && window.Pals?.ROOM.includes(who.k)) return open(q, who, room);
    S_ = null; if (q.swim || q.boat || who.k === 'bee' || who.a?.fam) return null; const V = eye(q), O = around(q, who, V), b = who.a?.d ? q.loc(who.a.d) : who.land && q.P ? q.loc(who.a.v) : who.land ? [q.cu * (who.a.x - q.C.x) + q.sv * (who.a.z - q.C.z)] : [who.x || 0], near = b[0] < 0 ? -1 : 1, wet = !!who.a?.wet, L = [];
    const free = (x, y) => { if (q.P) { const e = q.dir(x, y); return !q.P.wetAt(e) && !q.P.clear(e, 1); } const e = q.at(x, y); return World3.dry(e.x, e.z); }, edge = p => (p[0] < V.W * .1 || p[0] > V.W * .9 ? 1.4 : 0) + (p[1] < V.H * .24 || p[1] > V.H * .74 ? 1.6 : 0);
    for (const [R, n] of wet ? [[0, 1]] : [[0, 1], [26, 8], [48, 12], [76, 14], [104, 16]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283, x = Math.round(Math.sin(a) * R), y = Math.round(Math.cos(a) * R); if (R && !(R > 60 ? [.2, .4, .6, .8, 1] : [.34, .67, 1]).every(u => q.myOk(x * u, y * u) && free(x * u, y * u))) continue; const p0 = V.at(x, y), v0 = R * .012 + (hidden(O, p0) * 1.6 + (R ? edge(p0) : 0));
      for (const s of [1, -1]) { let v = v0 + (s === near ? 0 : .3); for (const g of [22, 42, 62]) { const p = V.at(x + s * g, y); v += (hidden(O, p) + (g === 62 ? 0 : edge(p))) * (g === 62 ? .6 : 1); if (!free(x + s * g, y)) v += .8; } v += hidden(O, V.at(x - s * 30, y)) * .3; L.push([v, x, y, s]); } }
    L.sort((p, o) => p[0] - o[0]); let w = L[0]; const here = L.filter(e => !e[1] && !e[2])[0]; if (here && here[0] - w[0] < .6) w = here; S_ = { q, s: w[3], n: 0, m: new Map() }; return { x: w[1], y: w[2], s: w[3], was: here?.[0], v: w[0] };
  }
  // mates.js: the best of some places in the water (the otter)
  const sort = (q, L) => { const V = eye(q), O = around(q, q.who, V), m = new Map(L.map(p => [p, hidden(O, V.at(...p))])); return L.sort((a, b) => m.get(a) - m.get(b)); };
  const SEATS = [[-54, 44], [16, 56], [-20, 58], [54, 52], [-92, 20], [-96, -8], [96, 24]];
  const BACK = [[-62, 108], [60, 108], [0, 118], [-116, 84], [116, 84], [-124, 40], [124, 40]];
  function seat(a) { const M = window.Mates?.now; if (!S_ || !M || M.P || S_.q !== M || M.who.a === a) return null; let e = S_.m.get(a); if (e !== undefined) return e; const q = M, X = a.x - q.C.x, Z = a.z - q.C.z, x = q.cu * X + q.sv * Z, y = q.sv * X - q.cu * Z; e = null; const Z_ = S_.far ? BACK : SEATS; if (S_.far ? hyp(x, y) < 340 : Math.abs(x) < 104 && y > -96 && y < 40) while (S_.n < Z_.length) { const [u, v] = Z_[S_.n++], p = q.at(u * S_.s, v); if (World3.dry(p.x, p.z) && (S_.far || World3.sight(a, p, World3.swim))) { e = p; break; } } S_.m.set(a, e); return e; }
  return { pick, seat, sort, around, hidden, eye, get far() { return !!S_?.far && window.Mates?.now === S_.q; } };
})();
