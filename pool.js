// The swimming pool (round 23). You buy it in Edit (Garden) and pull it bigger like a room. Tap it: he takes a run, jumps in with a big splash, swims a few lengths, climbs out and shakes.
// The small paddling pool works too: he hops in and splashes about. Whatever water he was in, he drips and leaves wet prints for a while (bath.js, soak).
// The first push of your thumb stops it. In the water he then swims where you want.
const Pool = window.Pool = (() => {
  const K = Home.kit, { X, d, c, st } = K, r = (a, b) => a + Math.random() * (b - a), N = () => esc(S.name), beep = (...q) => S.sound !== false && S.tab === 'dog' && MiniGames.api.beep(...q), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), calm = () => K.calm.matches || S.calm;
  const in_ = () => !K.out, free = (x, z) => in_() ? K.roomFree(x, z) : World3.dry(x, z), line = L => L.map(q => ({ ...q, straight: 1 }));   // inside the house he walks by other rules
  let p = null, wetAt = 0; const rings = {};   // p: what he is doing now. rings: the swim ring of each pool drifts about, and he pushes it along
  const drops = (n, x, z, up = 50, wide = 12) => { for (let i = 0; i < n; i++) K.bit(i % 3 ? 'pour-w' : 'drip3', x + r(-wide, wide), r(3, 9), z + r(-wide * .6, wide * .6), r(up * .4, up), .75); };
  // the four sides: where his run starts, the edge, and where he lands
  function sides(q_) {
    const [, x, z, w, h] = q_;
    const R = World3.RIM, mx = x + w / 2, mz = z + h / 2, k = Math.max(x + 22, Math.min(x + w - 22, d.x)), l = Math.max(z + 18, Math.min(z + h - 18, d.z)), L = [];
    for (const [ex, ez, nx, nz, deep] of [[k, z + h, 0, 1, h], [k, z, 0, -1, h], [x, l, -1, 0, w], [x + w, l, 1, 0, w], [mx, z + h, 0, 1, h], [mx, z, 0, -1, h], [x, mz, -1, 0, w], [x + w, mz, 1, 0, w]]) for (const far of in_() ? [46, 24, 6, 3] : [84, 56, 34]) { const run = { x: ex + nx * (R + far), z: ez + nz * (R + far) }, lip = { x: ex + nx * 7, z: ez + nz * 7 }, land = { x: ex - nx * Math.min(deep / 2, 52), z: ez - nz * Math.min(deep / 2, 52) }; if (free(run.x, run.z) && (in_() ? World3.inside(run.x, run.z) === World3.homeOf(q_) + 1 : World3.sight(run, lip))) { L.push({ run, lip, land, h: Math.atan2(-nx, nz), l: dist(run, d) }); break; } }
    return L.sort((a, b) => a.l - b.l);
  }
  const round = ([, x, z, w, h]) => { const a = Math.min(24, w / 4), b = Math.min(18, h / 4), Q = [[x + a, z + b], [x + w - a, z + b], [x + w - a, z + h - b], [x + a, z + h - b]].map(([x, z]) => ({ x, z })), i = Q.map((q, i) => [dist(q, d), i]).sort((m, n) => m[0] - n[0])[0][1], s = Math.random() < .5 ? 1 : 3; return [0, 1, 2, 3].map(n => Q[(i + n * s) % 4]); };
  const may = () => (K.out === 2 && K.mode === 'garden' || in_() && K.mode === 'room' && K.place === 'home') && !X.map && !Walk.on && !Quest.chase && !K.held;
  function dive(q, self) {
    if (p || !may() || !q) return false; if (K.asleep()) { K.say(`${N()} is asleep`, 1800); return true; } K.stop(); st.spot = null; st.open = false; if (!self) K.knows('pool');
    if (World3.poolAt(d.x, d.z)) { p = { q, self, ph: 'swim' }; return lengths(), true; }   // he is in it already: a round of swimming
    const s = sides(q)[0]; if (!s) { if (!self) K.say('He needs more space to run and jump in', 2200); return false; }
    p = { q, self, s, ph: 'go' }; K.go_(in_() ? [s.run] : World3.route(d, s.run), () => { if (!p) return; Object.assign(p, { ph: 'aim', t0: K.t }); d.h = s.h; K.busy = 'dive'; }, s.l > 220 ? 190 : 120); K.busy = 'dive'; K.draw(); return true;
  }
  function lengths() { p.ph = 'swim'; K.go_(line(round(p.q)), () => p && climb(), 62); K.busy = 'dive'; }
  // out again, on the side where you stand
  function climb() {
    const u = K.u || d, was = [d.x, d.z], [, x, z, w, h] = p.q, L = [[u.x, z + h, 0, 1], [u.x, z, 0, -1], [x, u.z, -1, 0], [x + w, u.z, 1, 0]].map(([a, b, nx, nz]) => { const e = { x: Math.max(x + 14, Math.min(x + w - 14, a)), z: Math.max(z + 12, Math.min(z + h - 12, b)) }, far = in_() ? 14 : 26, o = { x: (nx ? a : e.x) + nx * far, z: (nz ? b : e.z) + nz * far }; return { e: { x: nx ? a - nx * 9 : e.x, z: nz ? b - nz * 9 : e.z }, o, l: dist(o, u) }; }).filter(q => free(q.o.x, q.o.z)).sort((a, b) => a.l - b.l)[0];
    if (!L) { p = null; K.busy = null; return; } K.go_(line([L.e]), () => { if (p) Object.assign(p, { ph: 'out', t0: K.t, a: { ...L.e }, b: L.o }); K.busy = 'dive'; }, 62); K.busy = 'dive';
  }
  const over = () => { X.air = 0; d.y = 0; p = null; };
  function tick(dt) {
    let live = false; for (const q of World3.pools) { const [id, x, z, w, h] = q, o = rings[id] ||= { x: x + w * .72, z: z + h * .4, a: 0, b: 0 }; if (Math.abs(x - c.x) > 700 || Math.abs(z - c.z) > 700 || !K.out !== World3.homeOf(q) >= 0) continue; const l = dist(o, d); if (l < 26 && World3.poolAt(d.x, d.z)) { o.a += (o.x - d.x) / (l || 1) * 160 * dt; o.b += (o.z - d.z) / (l || 1) * 160 * dt; } o.a *= 1 - dt * .9; o.b *= 1 - dt * .9; o.x += (o.a + (calm() ? 0 : Math.sin(K.t * .4 + id) * 1.6)) * dt; o.z += (o.b + (calm() ? 0 : Math.cos(K.t * .33 + id) * 1.2)) * dt; if (o.x < x + 14 || o.x > x + w - 14) { o.a *= -.6; o.x = Math.max(x + 14, Math.min(x + w - 14, o.x)); } if (o.z < z + 9 || o.z > z + h - 6) { o.b *= -.6; o.z = Math.max(z + 9, Math.min(z + h - 6, o.z)); } live ||= Math.hypot(o.a, o.b) > 2; }
    // left in the pool of the house: after a while he climbs out by himself
    if (!p && in_() && X.swim && !K.stick && (!K.busy && !K.way || K.busy === 'life') && may()) { if ((wetAt += dt) > 3.5) { const q = World3.tubIn(d.x, d.z); wetAt = 0; if (q) { K.stop(); p = { q, self: 1 }; climb(); } } } else wetAt = 0;
    if (!p) return live; if (K.busy !== 'dive' || K.stick || !may()) { const was = p; over(); if (was.ph === 'tub') Object.assign(d, World3.near(d.x, d.z)); return true; } const e = K.t - (p.t0 || 0);
    if (p.ph === 'aim') { d.p = 'bow'; d.h = p.s.h + Math.sin(e * 22) * .1; if (e > .55) { p.ph = 'run'; K.go_(line([p.s.lip]), () => { if (!p) return; Object.assign(p, { ph: 'fly', t0: K.t }); X.air = 1; beep(260, .3, 'sine', .05, 620); K.busy = 'dive'; }, 215); K.busy = 'dive'; } }
    else if (p.ph === 'fly') {
      const f = Math.min(1, e / .66), { lip: a, land: b } = p.s; d.x = a.x + (b.x - a.x) * f; d.z = a.z + (b.z - a.z) * f; d.y = Math.sin(f * Math.PI) * 36 + 4 * (1 - f); d.p = 'jump'; d.h = p.s.h + (p.self || calm() ? 0 : f * 2 * Math.PI);
      if (f === 1) { X.air = 0; d.y = 0; d.h = p.s.h; drops(26, d.x, d.z, 92, 20); beep(150, .34, 'sine', .08, 55); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(18); const o = rings[p.q[0]]; if (o) { const l = dist(o, d) || 1; o.a += (o.x - d.x) / l * 1500 / Math.max(20, l); o.b += (o.z - d.z) / l * 1100 / Math.max(20, l); } if (!p.self) K.say('Splash!', 1500); lengths(); }
    } else if (p.ph === 'out') { const f = Math.min(1, e / .42); if (!p.w) { p.w = 1; X.air = 1; drops(8, d.x, d.z, 40); } d.x = p.a.x + (p.b.x - p.a.x) * f; d.z = p.a.z + (p.b.z - p.a.z) * f; d.y = Math.sin(f * Math.PI) * 15; d.p = 'jump'; d.h = K.dirH(p.a, p.b); if (f === 1) { const self = p.self; over(); K.busy = null; d.p = 'stand'; K.idleAt = K.t + 8; if (!self) K.later(1500, () => K.busy || K.say(`${N()} loves the pool`, 2200)); K.draw(); } }
    else if (p.ph === 'tub') {
      const q = p.tub, T = 5.2, hop = (a, b, f, y0, y1) => { d.x = a.x + (b.x - a.x) * f; d.z = a.z + (b.z - a.z) * f; d.y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * 18; d.p = 'jump'; d.h = K.dirH(a, b); }, n = Math.floor(e * 7), m = { x: q.x, z: q.z + 1 };
      if (e < .45) hop(p.back, m, e / .45, 0, 4); else if (e < T) { if (!p.w) { p.w = 1; drops(12, q.x, q.z, 50); beep(190, .2, 'sine', .05, 80); } const k = Math.floor(e * 2.6) % 4; Object.assign(d, m); d.h = c.yaw + 3.55 + [0, .5, 0, -.5][k]; d.p = k % 2 ? 'jump' : k ? 'bow' : 'thirsty'; d.y = 4 + (k % 2 ? Math.abs(Math.sin(e * 8.2)) * 6 : 0); if (n !== p.n) { p.n = n; if (k % 2) { drops(3, q.x, q.z, 48); beep(r(200, 320), .06, 'sine', .025, 120); } } }
      else if (e < T + .42) hop(m, p.back, (e - T) / .42, 4, 0); else { Object.assign(d, p.back); const self = p.self; over(); K.busy = null; d.p = 'stand'; Bath.soak(); Live.shake(); if (!self) K.say('That was fun!', 1800); K.draw(); }
    } return true;
  }
  // the paddling pool
  function paddle(q, self) {
    if (p || !may()) return false; if (K.asleep()) { K.say(`${N()} is asleep`, 1800); return true; } const [a, b] = q.hard, L = [[0, b + 15], [a + 15, 0], [-a - 15, 0], [0, -b - 15]].map(([x, z]) => ({ x: q.x + x, z: q.z + z })).filter(o => World3.dry(o.x, o.z)).sort((m, n) => dist(m, d) - dist(n, d)); if (!L.length) { if (!self) K.say('Something’s in the way of the pool. Move it first', 2200); return false; }
    K.stop(); st.spot = null; p = { tub: q, self, ph: 'go' }; K.go_(World3.route(d, L[0]), () => { if (p) Object.assign(p, { ph: 'tub', t0: K.t, back: { ...L[0] } }); K.busy = 'dive'; }, 118); K.busy = 'dive'; K.draw(); return true;
  }

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }
  { const was = X.things; X.things = T => { was?.(T); for (const [id, x, z, w, h] of K.out < 1 ? World3.tubs : World3.pools.filter(q => World3.homeOf(q) < 0)) { const o = rings[id]; if (o && w >= 100 && h >= 60 && Math.hypot(o.x - c.x, o.z - c.z) < 900) T.push({ n: 'sp-ring', x: Math.max(x + 14, Math.min(x + w - 14, o.x)), z: Math.max(z + 9, Math.min(z + h - 6, o.z)), y: calm() ? 0 : Math.sin(K.t * 1.7 + id) * .8, low: 4, shade: 0, solid: 1 }); } }; }
  { const was = X.tap; X.tap = (i, o) => {
    if (in_() && K.place === 'home' && !i && o && S.tab === 'dog' && S.setup && !Edit.on && !Tour_() && ['free', 'toys', 'care'].includes(st.step)) { const g = K.E.ground(o.x, o.y), q = g && World3.tubIn(g.x, g.z, World3.RIM); if (q && dive(q)) { X.did?.('dive'); return true; } }
    if (K.out === 2 && S.tab === 'dog' && S.setup && !Edit.on && !Tour_() && ['free', 'toys', 'care'].includes(st.step)) { const m = i >= 60 && World3.movers.find(q => q.id === i && q.n === 'pool' && !q.gone); if (m && paddle(m)) return true; if ((!i || i === 45 || i === 39) && o) { const g = K.E.ground(o.x, o.y), q = g && World3.poolAt(g.x, g.z, World3.RIM); if (q && dive(q)) { X.did?.('dive'); return true; } } }
    if (p) return i !== 1 ? was?.(i, o) : true; return was?.(i, o);
  }; }
  { const was = X.quiet; X.quiet = () => !!was?.() || !!p; }
  return { dive, paddle, rings, get on() { return p; } };
})();
