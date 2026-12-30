// What lives in the water stays in the water, and nobody walks through things (design/wild/solid, 29 Dec 2026).
// Everybody moves as before. After every moment this looks where they were and where they are now: is something solid, the wrong ground, another animal or Max in between, they slide along it and go round, or stop there.
// Solid.sea(a, dt): one of sea.js, after its tick. Solid.land(dt): the herds of the planet. Solid.near(dt): everybody close up. Solid.way: is there open water for a jump? Solid.stage: the games of mates.js.
const Solid = window.Solid = (() => {
  const hyp = Math.hypot, cl = (v, a, b) => Math.max(a, Math.min(b, v)), G_ = () => window.Planet?.G, K = Home.kit, d = K.d, X = K.X;
  // from the middle to the nose (they lie to the left and right on the screen), and how thick they are
  const LONG = { dolphin: 19, orca: 25, whale: 64, turtle: 20, nessie: 22, calf: 26, fish: 7, baby_: 7, shoal: 16, flyer: 7 }, WIDE = { cow: 15, sheep: 10, goat: 10, deer: 11, max: 9, duckling: 4, duck: 7, frog: 3, crab: 7, gull: 5, seal: 12, penguin: 6, dolphin: 13, orca: 17, whale: 34, turtle: 14, nessie: 18, fish: 4, calf: 14, baby_: 4 };
  const wide = k => WIDE[k] ?? 8, gap = (a, b) => (wide(a) + wide(b)) * .58, name = a => a.who === 'pod' ? 'dolphin' : a.kind || a.kind_ || a.who;

  /* ---------- the sea ---------- */
  // the whole body over water, and not in a boat
  function wet(k, v, size = 1, boats = 1) {
    const G = G_(), s = G.dog.sz, l = (LONG[k] || 6) * size * s / G.R, n = Math.ceil((LONG[k] || 6) * size / 2.7); if (!G.wetAt(v)) return false; for (let i = 1; i <= n; i++) for (const q of [1, -1]) if (!G.wetAt(v.clone().addScaledVector(G.dog.rt, l * q * i / n).normalize())) return false;
    if (boats) for (const b of Sea.boats) if (b.d.distanceTo(v) * G.R / s < 15 * b.size + wide(k) * .5 + 2) return false; return true;
  }
  // the nearest good place, looked for in rings
  function nearest(v, ok, far, step = 8) { const G = G_(); for (let l = step; l <= far; l += step) for (let i = 0; i < 12; i++) { const q = Sea.off(v, Math.cos(i * .5236) * l * G.dog.sz, Math.sin(i * .5236) * l * G.dog.sz); if (ok(q)) return q; } return null; }
  // a jump: x, y how far it goes on the screen (squares). Open water from the first to the last moment, also for nose and tail
  function way(k, v, x, y, size = 1) { const s = G_().dog.sz, n = Math.max(2, Math.ceil(hyp(x, y) / 12)); for (let i = 0; i <= n; i++) if (!wet(k, Sea.off(v, x * s * i / n, y * s * i / n), size)) return false; return true; }
  // from p to v, as far as it goes: all of it, or only to the side, or only up and down
  function glide(p, v, ok, most) {
    const G = G_(), rt = G.dog.rt, T = G.st.T, D = v.clone().sub(p), x = D.dot(rt) * G.R, y = D.dot(T) * G.R, m = hyp(x, y), k = m > most ? most / m : 1, n = Math.max(1, Math.ceil(m * k / 6)); let at = p, was = p.clone();
    const go = (x, y) => { for (let i = 0; i < n; i++) { const q = Sea.off(was, x / n, y / n); if (!ok(q)) return i; was = q; } return n; }, i = go(x * k, y * k); if (i < n) { const u = 1 - i / n; if (Math.abs(x) > Math.abs(y)) go(x * k * u, 0) || go(0, y * k * u); else go(0, y * k * u) || go(x * k * u, 0); } return was;
  }
  // stays: it only lives in the water. The others may come out (gull, crab, seal, penguin)
  const STAYS = /^(dolphin|orca|whale|turtle|nessie|calf|baby_|fish|shoal|flyer)$/, SHORE = /^(crab|gull|seal|penguin)$/;
  function sea(a, dt) {
    const k = name(a), G = G_(); if (STAYS.test(k)) {
      const ok = v => wet(k, v, a.k || 1); let p = a.in_; if (!p) { if (!ok(a.d)) { if (k === 'fish' || k === 'flyer' || k === 'shoal') return false; const q = nearest(a.d, ok, 160); if (!q) { if (a.drive || a.kind) { a.in_ = a.d.clone(); return true; } return false; } a.d.copy(q); } a.in_ = a.d.clone(); return true; }
      const s = G.dog.sz, m = p.distanceTo(a.d) * G.R; if (m > 220 * s && ok(a.d)) { p.copy(a.d); return true; }
      if (!ok(p)) { if (m < 120 * s && ok(a.d)) { p.copy(a.d); return true; } let q = a.to_; if (!q || !ok(q)) q = a.to_ = nearest(p, ok, 200); if (!q && !a.drive && !a.kind) return false; if (q) { const l = p.distanceTo(q) * G.R; p.lerp(q, Math.min(1, 90 * s * dt / Math.max(l, .01))).normalize(); if (l < 1 * s) a.to_ = null; } if (!ok(a.d) || m > 14 * s) a.d.copy(p); else p.copy(a.d); return true; }
      if (m > .001 && !(m < 9 * s && ok(a.d))) { const q = glide(p, a.d, ok, Math.max(10 * s, 420 * s * dt)), l = q.distanceTo(a.d) * G.R; if (l > .3) { a.d.copy(q); if (!a.drive && a.vx === undefined && a.t > (a.back_ || 0)) { a.back_ = a.t + 1.5; a.s = -(a.s || 1); a.flip = !a.flip; } } }
      if (!a.drive && !a.low && k !== 'fish' && k !== 'flyer') apart(a, k, p, ok); p.copy(a.d); return true;
    }
    if (SHORE.test(k)) { const p = a.in_; if (a.y > 6 && k === 'gull') { a.in_ = null; return true; } if (!p || p.distanceTo(a.d) * G.R > 90 * G.dog.sz) { if (G.clear(a.d, .9) && G.clear(a.d.clone(), .8)) { const q = nearest(a.d, v => !G.clear(v.clone(), .9), 160, 6); if (q) a.d.copy(q); } a.in_ = a.d.clone(); return true; } if (p.distanceTo(a.d) * G.R < .001) return true; const w = G.wetAt(p), v = a.d.clone(); if (G.clear(v, .9)) a.d.copy(k !== 'crab' || !G.wetAt(v) || w ? v : p); if (G.clear(v.copy(a.d), .8)) a.d.copy(p); if (!a.drive) apart(a, k, p, v => !G.clear(v.clone(), .8)); p.copy(a.d); }
    return true;
  }
  // two at the same place: the one that comes nearer goes round
  function apart(a, k, p, ok) {
    const G = G_(), s = G.dog.sz, turn = (q, kb) => { const r = gap(k, kb) * (kb === 'max' ? 1 : a.k || 1) * s / G.R, l = a.d.distanceTo(q); if (l >= r || l >= p.distanceTo(q)) return; const n = p.clone().sub(q).normalize(), e = a.d.clone().sub(p), side = n.clone().cross(p), m = e.length(); e.addScaledVector(n, -Math.min(0, e.dot(n))); if (e.length() < m * .7) e.addScaledVector(side, m * .8); const v = p.clone().add(e).normalize(); a.d.copy(ok(v) ? v : p); };
    if (!G.dog.ride) turn(G.dog.d, 'max'); for (const b of Sea.L) if (b !== a && b.at && !b.low && (STAYS.test(name(b)) || SHORE.test(name(b)) && !(b.y > 6))) turn(b.d, name(b));
  }

  /* ---------- on flat ground: close up, and the herds of the planet in their own field ---------- */
  // o: { ok(x, z), s, L: [[x, z, name], ...] everybody else }. From (x0, z0) to where a is now
  function step(a, k, x0, z0, dt, o) {
    let x = x0, z = z0, X = a.x - x0, Z = a.z - z0; const m = hyp(X, Z), n = Math.max(1, Math.ceil(m / (4 * o.s)));
    for (const [bx, bz, kb] of o.L) { const r = gap(k, kb) * o.s, l0 = hyp(x0 - bx, z0 - bz), l1 = hyp(x0 + X - bx, z0 + Z - bz); if (l1 >= r || l1 >= l0) continue; const nx = (x0 - bx) / (l0 || 1), nz = (z0 - bz) / (l0 || 1), e = X * nx + Z * nz; if (e < 0) { X -= e * nx; Z -= e * nz; } if (hyp(X, Z) < m * .7) { X -= nz * m * .8; Z += nx * m * .8; } }
    // two at once: it waits
    for (const [bx, bz, kb] of o.L) { const l1 = hyp(x0 + X - bx, z0 + Z - bz); if (l1 < gap(k, kb) * o.s * .96 && l1 < hyp(x0 - bx, z0 - bz) - .01) { X = Z = 0; break; } }
    const go = (X, Z) => { for (let i = 0; i < n; i++) { if (!o.ok(x + X / n, z + Z / n)) return i; x += X / n; z += Z / n; } return n; }, i = go(X, Z); if (i < n) { const u = 1 - i / n, f = [[X * u, 0], [0, Z * u]]; if (Math.abs(Z) > Math.abs(X)) f.reverse(); if (!go(...f[0]) && !go(...f[1])) { const q = a.side_ ||= 1, h = hyp(X, Z) * u; if (!go(Z / (hyp(X, Z) || 1) * h * q, -X / (hyp(X, Z) || 1) * h * q)) a.side_ = -q; } }
    a.x = x; a.z = z;
  }
  // it stands in something: out of it, the shortest way
  function out(a, dt, o) { let q = a.out_; if (!q || !o.ok(q.x, q.z)) { q = null; for (let l = 6; l <= 220 && !q; l += 6) for (let i = 0; i < 12 && !q; i++) { const x = a.x + Math.cos(i * .5236) * l * o.s, z = a.z + Math.sin(i * .5236) * l * o.s; if (o.ok(x, z)) q = { x, z }; } if (!q) return; a.out_ = q; } const l = hyp(q.x - a.x, q.z - a.z), m = Math.min(l, 70 * o.s * dt); if (l) { a.x += (q.x - a.x) / l * m; a.z += (q.z - a.z) / l * m; } if (l - m < .5) a.out_ = null; }
  // it wants to go somewhere and does not get on: first a way round over a free place, and if that does not help it thinks of something else
  function stall(a, dt, o, p) {
    const g = a.go; if (p.go !== g) { p.go = g; p.n = 0; p.w = 0; } if (!p.w || hyp(a.x - p.sx, a.z - p.sz) > 6 * o.s) { p.sx = a.x; p.sz = a.z; p.w = .001; return; } if ((p.w += dt) < .9) return; p.w = 0; const e = g.to(); if (!e || hyp(e.x - a.x, e.z - a.z) < 8 * o.s) return; if (p.n++ > 2) { g.till = 0; return; }
    const line = (x0, z0, x, z) => { const n = Math.ceil(hyp(x - x0, z - z0) / (8 * o.s)); for (let i = 1; i <= n; i++) if (!o.ok(x0 + (x - x0) * i / n, z0 + (z - z0) * i / n)) return i / n; return 1; }; let b = null, best = 1e9; for (const r of [35, 75, 130]) for (let i = 0; i < 12; i++) { const x = a.x + Math.cos(i * .5236) * r * o.s, z = a.z + Math.sin(i * .5236) * r * o.s; if (line(a.x, a.z, x, z) < 1) continue; const l = hyp(e.x - x, e.z - z), m = r * o.s + l + (1 - line(x, z, e.x, e.z)) * 160 * o.s; if (m < best) { best = m; b = { x, z }; } }
    if (!b) return; const f = g.to_ ||= g.to; let left = 3.5 * 60; g.to = () => { if (b && (hyp(a.x - b.x, a.z - b.z) < 9 * o.s || --left < 0)) b = null; return b || f(); };
  }
  const seen = new WeakMap(); function guard(a, k, dt, o) {
    let p = seen.get(a); if (!p) seen.set(a, p = { x: a.x, z: a.z, t: 0 }); const m = hyp(a.x - p.x, a.z - p.z), good = m < .01 && p.good && (p.t -= dt) > 0; if (good) return;
    if (m > 60 * o.s) { p.x = a.x; p.z = a.z; } if (!o.ok(p.x, p.z)) { a.x = p.x; a.z = p.z; out(a, dt, o); p.good = 0; } else { if (m >= .01) { if (o.L === 0) o.L = o.all(); step(a, k, p.x, p.z, dt, o); } p.good = 1; p.t = .5; } p.x = a.x; p.z = a.z; if (a.go?.to) stall(a, dt, o, p); else p.w = 0;
  }
  // somebody who plays, or Max, comes right at it: it makes a step to the side
  function room(a, k, dt, o, P) { if (a.drive || /^(lie|lie2|sleep|log)$/.test(a.p)) return; for (const [x, z, kb, w] of P) { const l = hyp(a.x - x, a.z - z), g = gap(k, kb) * w * o.s; if (l >= g) continue; const m = Math.min(g - l, 130 * o.s * dt), u = l > .1 ? [(a.x - x) / l, (a.z - z) / l] : [1, 0]; for (const t of [0, .8, -.8, 1.5, -1.5]) { const c = Math.cos(t), e = Math.sin(t), X = a.x + (u[0] * c - u[1] * e) * m, Z = a.z + (u[0] * e + u[1] * c) * m; if (o.ok(X, Z)) { a.x = X; a.z = Z; break; } } } }
  const air = a => a.o?.fly && a.y > 3 || a.perch > 0 || a.ph === 'log' || a.o?.brain;
  function near(dt) {
    if (K.gl.on || K.out !== 2 || K.mode !== 'garden') return; const W = window.Wild, D = W?.D, L = [], add = (a, k, w) => { if (a && a.x !== undefined && !a.hid && !air(a)) L.push([a, k, w]); };
    for (const g of Herd.herds) if (g.app && hyp(g.x - d.x, g.z - d.z) < 900) for (const a of g.L) add(a, a.k, a.k === 'frog' ? 1 : 0); if (W) { for (const a of new Set([...W.dogs, W.pal, W.bye])) add(a, a?.k, 1); if (!(W.wild?.under > 0)) add(W.wild, W.wild?.k, W.wild?.wet ? 2 : 0); if (D) { add(D.m, 'duck', 1); for (const a of D.L) add(a, 'duckling', 1); add(W.F, 'duckling', 1); } }
    const free = (x, z) => World3.swim(x, z) && !World3.inside(x, z), OK = [(x, z) => World3.dry(x, z) && !World3.inside(x, z), free, (x, z) => free(x, z) && World3.water(x, z)], play = window.Mates?.now, P = [];
    if (!X.leap) P.push([d.x, d.z, 'max', 1.12]); if (play && !play.P) { const e = play.at(Mates.M.x, Mates.M.y); P.push([e.x, e.z, 'max', 1.7]); } for (const [a, k] of L) if (a.drive) P.push([a.x, a.z, k, 1.7]);
    for (const [a, k, w] of L) { const o = { s: 1, ok: OK[w], L: 0, all: () => { const O = a.drive || X.leap ? [] : [[d.x, d.z, 'max']]; if (!a.drive) for (const [b, kb] of L) if (b !== a && Math.abs(b.x - a.x) < 60 && Math.abs(b.z - a.z) < 60) O.push([b.x, b.z, kb]); return O; } }; if (k !== 'duckling' && !(k === 'duck' && D?.play)) room(a, k, dt, o, P); guard(a, k, dt, o); }
  }
  function land(dt) {
    const G = G_(), H = Herd.kit; if (!G || G.st.z > .5) return; const s = G.dog.sz, C = Herd.herds.filter(g => g.close && g.o.dot(G.dog.d) > .9), play = window.Mates?.now, V = [];
    if (!G.dog.ride) V.push([G.dog.d, 'max', 1.12]); if (play?.P && !play.boat) V.push([play.dir(Mates.M.x, Mates.M.y), 'max', 1.7]); for (const g of C) for (const a of g.L) if (a.drive && a.v) V.push([a.v, a.k, 1.7]);
    for (const g of C) { const P = V.filter(q => q[0].distanceTo(g.o) * G.R < 900).map(([v, k, w]) => { const q = H.flatOf(g, v); return [q.x, q.z, k, w]; }); for (const a of g.L) { if (air(a) || a.hid) continue; const ok = (x, z) => { const v = H.dirOf(g, x, z); return !G.wetAt(v) && !G.clear(v, .95); };
      const o = { s, ok, L: 0, all: () => { if (a.drive) return []; const v = H.dirOf(g, a.x, a.z), O = [], far = 60 * s / G.R, m = H.flatOf(g, G.dog.d); if (!G.dog.ride && v.distanceTo(G.dog.d) < far) O.push([m.x, m.z, 'max']); for (const h of C) if (h.o.distanceTo(g.o) * G.R < 900) for (const b of h.L) { if (b === a || air(b)) continue; if (h === g) { if (Math.abs(b.x - a.x) < 60 * s && Math.abs(b.z - a.z) < 60 * s) O.push([b.x, b.z, b.k]); } else if (b.v && b.v.distanceTo(v) < far) { const q = H.flatOf(g, b.v); O.push([q.x, q.z, b.k]); } } return O; } }; room(a, a.k, dt, o, P); guard(a, a.k, dt, o); } }
  }

  /* ---------- the games of mates.js ---------- */
  // an animal or Max goes from where it was to where the game wants it: never through something, and never in one jump to the other side of it
  function stage(L, old, dt) { L.forEach((o, i) => { if (!o.ok) return; let [x, y] = old[i]; const X = o.x - x, Y = o.y - y, m = hyp(X, Y); if (m < .05) return; const bad = !o.ok(x, y); if (bad && m < 8) return; const n = Math.max(1, Math.ceil(m / 5)), most = Math.max(1, Math.ceil(Math.max(9, 520 * dt) / 5)); let ok = 1; for (let j = 1; j <= n && ok; j++) ok = o.ok(x + X * j / n, y + Y * j / n); if (ok || bad) return; const go = (X, Y) => { let j = 0; for (; j < Math.min(n, most); j++) { if (!o.ok(x + X / n, y + Y / n)) break; x += X / n; y += Y / n; } return j; }; if (!go(X, Y)) Math.abs(X) > Math.abs(Y) ? go(X, 0) || go(0, Y) : go(0, Y) || go(X, 0); o.x = x; o.y = y; }); }
  /* ---------- a friend in the house ---------- */
  // on its way through the rooms it goes round Max. He stands where it wants to go? Then it is there. And when he walks at it, it makes room
  let held = 0, tried = 0, gx = 0, gz = 0; function house(dt) {
    const g = window.Visits?.guest; if (!g || K.out || g.y > 5 || g.lie || g.gone_ || !g.in || g.z < 24) { held = 0; seen.delete(g || X); return; } const o = { s: 1, ok: (x, z) => K.roomFree(x, z), L: [[d.x, d.z, 'max']] }, k = g.o.tub ? 'dolphin' : g.k; if (!g.way) { if (!g.with && K.way) room(g, k, dt, o, [[d.x, d.z, 'max', 1]]); held = tried = 0; seen.delete(g); return; }
    let p = seen.get(g); if (!p) seen.set(g, p = { x: gx, z: gz }); if (hyp(g.x - p.x, g.z - p.z) < 40 && o.ok(p.x, p.z)) { const x = g.x, z = g.z, m = hyp(x - p.x, z - p.z); step(g, k, p.x, p.z, dt, o); const w = g.way[0], q = hyp(w.x - g.x, w.z - g.z); held = m > .05 && q > hyp(w.x - p.x, w.z - p.z) - m * .3 ? held + dt : Math.max(0, held - dt); if (held > .5) { held = 0; tried++; if (g.way.length < 2 && q < 40 && g.off !== 2) g.way[0] = { ...w, x: g.x, z: g.z }; else { const e = g.way.at(-1), r = gap(k, 'max') + 5, A = []; for (let i = 0; i < 16; i++) { const h = i * .3927, c = { x: d.x + Math.cos(h) * r, z: d.z + Math.sin(h) * r }; if (o.ok(c.x, c.z) && K.line(g, c)) A.push([hyp(c.x - g.x, c.z - g.z) + hyp(c.x - e.x, c.z - e.z) * 1.5, c]); } A.sort((a, b) => a[0] - b[0]); const c = A[0]?.[1]; if (c && tried < 4) g.way = [c, ...K.roomWay(c, e)]; else if (!K.stick && !K.way) room(d, 'max', 12 / 130, { s: 1, ok: o.ok }, [[g.x, g.z, k, 1.5]]); } } } else held = 0; p.x = g.x; p.z = g.z;
  }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); dt = Math.min(.1, dt); near(dt); house(dt); const g = window.Visits?.guest; if (g) { gx = g.x; gz = g.z; } return b; }; }
  return { sea, land, near, way, wet, stage, nearest, LONG };
})();
