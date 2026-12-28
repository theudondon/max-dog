// The bath (round 19). Tap the bath: he jumps in, bubbles cover him, the shower on its brass pole goes on and rinses them off,
// he jumps out, shakes, and runs round the house. His paws are wet for a while and leave prints, and each print dries.
// The first push of your thumb stops it, wherever he is in it: he stands beside the bath, with wet paws.
const Bath = window.Bath = (() => {
  const K = Home.kit, { X, c, d } = K, ACT = Home.ACT, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), beep = (...q) => S.tab === 'dog' && MiniGames.api.beep(...q), calm = () => K.calm.matches || S.calm;
  // when each part ends, in seconds: in the water, soaped, the shower goes on, rinsed, looking happy
  const IN = .6, SOAP = 4.4, UP = 5, RINSE = 9, DONE = 10.5, WATER = 21, SIT = 10, ROSE = 46;
  const WET = 42, DRY = [9, 17, 24], STEP = 7.5;      // how long his paws stay wet, how long a print lasts in its three pictures, and how far apart they are
  let b = null, wetTo = 0, L = [], last = null, side = 1, dripAt = 0, hum = null;
  // the heaps on him: right or left of his middle, how high, which picture, and when it comes (0 to 1). His eyes and nose stay free
  const FOAM = [[-9, 13, 3], [8, 14, 3], [0, 12, 3], [-12, 17, 2], [12, 18, 2], [-5, 17, 2], [5, 16, 3], [-10, 23, 2], [10, 24, 2], [0, 19, 2], [-11, 29, 1], [11, 30, 1], [-6, 34, 2], [6, 34, 2], [0, 36, 3], [-3, 41, 2], [2, 44, 1], [-15, 13, 2], [15, 13, 2]].map(([a, y, n], i, A) => ({ a, y, n, at: i / A.length * .86 + .04 }));
  const tubs = () => World3.kit.filter(q => q.n === 'f-tub'), axis = q => { const t = q.t & 3; return [[1, 0, -1, 0][t], [0, 1, 0, -1][t]]; }, ease = f => f <= 0 ? 0 : f >= 1 ? 1 : f * f * (3 - 2 * f);
  // where he can stand beside it: in front, at the ends, behind
  function beside(q) {
    const [ax, az] = axis(q), P = [[0, q.lb + 15], [-q.la - 15, 0], [q.la + 15, 0], [0, -q.lb - 15]].map(([a, f]) => ({ x: q.x + a * ax - f * az, z: q.z + a * az + f * ax }));
    for (const p of P) { const n = K.near_(p.x, p.z); if (Math.hypot(n.x - p.x, n.z - p.z) < 14 && (Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) return n; } return null;
  }
  function start(q) {
    if (b || K.busy === 'bathgo' || K.out || K.held) return; if (K.asleep()) return K.say(`${N()} is asleep`, 1800);
    const p = beside(q); if (!p) return K.say(`${N()} can’t get to the bath. Move something`, 2400);
    K.stop(); K.st.open = false; K.st.step = 'free'; K.st.words = null; K.knows('bath'); K.idleAt = K.t + 60; if (b === null && K.fly) return;
    K.go_([p], () => { if (K.busy !== 'bathgo') return; b = { q, back: { ...p }, t0: K.t, n: -1, drops: [], in: 0, z: K.zoom }; b.m = World3.from_(q, -3.5, 0); b.h = World3.from_(q, -2.5, 0); K.busy = 'bath'; beep(300, .1, 'sine', .05, 520); K.draw(); }, 118); K.busy = 'bathgo'; K.draw();
  }
  const splash = (q, n) => { for (let i = 0; i < n; i++) K.bit(i % 3 ? 'drip3' : 'suds1', q.x + r(-22, 22), r(24, 30), q.z + r(-8, 10), r(26, 58), .55); beep(180, .22, 'sine', .05, 80); };
  // out of it, for whatever reason
  function out(stopped) {
    const q = b; b = null; hum?.(); hum = null; if (q.zoomed) K.zoom = q.z; if (q.in) { X.wear = q.wore || null; Home.suit(); wetTo = K.t + WET; last = null; }
    if (stopped) { d.y = 0; if (Math.hypot(d.x - q.q.x, d.z - q.q.z) < 34) Object.assign(d, K.near_(q.back.x, q.back.z)); K.draw(); return; }
    Object.assign(d, K.near_(q.back.x, q.back.z)); d.y = 0; d.p = 'stand'; K.busy = 'bathrun'; K.idleAt = K.t + 30; X.did?.('bath');
    if (S.paws) { const soon = S.t < S.paws.at + 15; S.paws = null; if (soon) { const s = stat(); s.coins += COINS.paws; s.paws = (s.paws || 0) + 1; } save(); }
    const h = c.yaw + 3.9; for (let i = 0; i < 18; i++) K.later(i * 42, () => { if (K.busy !== 'bathrun') return; d.p = 'stand'; d.h = h + (i & 1 ? .34 : -.34); if (!(i % 2)) { K.bit('drip2', d.x + r(-14, 14), r(12, 26), d.z + 2, r(14, 34), .5); beep(r(240, 420), .03, 'triangle', .015); } K.dirty(); });
    K.later(860, () => { if (K.busy === 'bathrun') run(); }); K.draw();
  }
  // round this room, through the next one, and home. All on wet feet
  function run() {
    const R = World3.rooms, here = R.find(o => d.x > o.x1 && d.x < o.x2 && d.z > o.z1 && d.z < o.z2) || R[0], P = [], put = (o, fx, fz) => { const p = K.near_(o.x1 + (o.x2 - o.x1) * fx, o.z1 + (o.z2 - o.z1) * fz), a = P[P.length - 1] || d; if (Math.hypot(p.x - a.x, p.z - a.z) > 14 && K.roomWay(a, p, 1)) P.push(p); };
    put(here, .72, .5); put(here, .3, .8); if (!calm()) { put(here, .75, .78); } if (R[0] !== here) { put(R[0], .3, .55); put(R[0], .75, .8); put(R[0], .45, .5); } else put(here, .45, .55);
    K.go_(P, () => { if (K.busy !== 'bathrun') return; K.stop(); d.p = 'sit'; d.h = c.yaw + 3.55; for (let i = 0; i < 3; i++) K.bit('heartp', d.x + r(-7, 7), 30, d.z + 3, 13, 1.4); K.say(`${N()} is all clean. Only his paws are wet`, 3200); }, 142); K.busy = 'bathrun'; K.draw();
  }

  /* ---------- every moment ---------- */
  function tick(dt) {
    let live = false; if (!b && K.t < wetTo - WET - 5) { wetTo = 0; L = []; }
    if (b) {
      live = true; if (K.busy !== 'bath' || K.stick || K.out || K.held || !World3.kit.includes(b.q)) { out(true); return true; }
      const q = b.m, e = K.t - b.t0, see = c.yaw + 3.55, n = Math.floor(e * 9), tick_ = n !== b.n, [ax, az] = axis(b.q); b.n = n; b.e = e;
      if (e < IN) { const f = e / IN; d.x = b.back.x + (q.x - b.back.x) * f; d.z = b.back.z + (q.z - b.back.z) * f; d.y = Math.sin(f * Math.PI) * 24 + SIT * f; d.p = 'jump'; d.h = K.dirH(b.back, q); }
      else {
        if (!b.in) { b.in = 1; b.wore = X.wear; X.wear = { ...X.wear, hat: '', face: '', body: '' }; Home.suit(); splash(q, 14); if (K.zoom < 1.3 && K.deep) b.zoomed = 1; }
        d.x = q.x; d.z = q.z; d.h = see; d.y = SIT + (calm() ? 0 : Math.sin(e * 2.4) * .7);
        d.p = e < SOAP ? e % 1.9 > 1.25 ? 'thirsty' : 'sit' : e < RINSE ? 'sit' : e % .7 > .35 ? 'thirsty' : 'sit'; if (e > UP && e < RINSE) d.h = see + Math.sin(e * 5) * .16;
        if (b.zoomed && K.zoom < 1.3) K.zoom = Math.min(1.3, K.zoom + dt * .55);
        if (e < SOAP) { if (tick_ && n % 3 === 0) K.bit(['soap1', 'soap2', 'soap1', 'soap3'][n / 3 % 4], q.x + r(-24, 24), r(26, 44), q.z + r(-4, 9), r(9, 17), r(1.4, 2.3)); if (tick_ && n % 2 === 0) beep(r(520, 1050), .05, 'sine', .022, r(1100, 1500)); }
        if (e > UP && e < RINSE) {
          if (!hum && S.tab === 'dog') hum = MiniGames.api.hiss(RINSE - UP, .035); b.acc = (b.acc || 0) + dt * 110; while (b.acc > 1) { b.acc--; const g = r(0, 6.28), m = Math.sqrt(Math.random()), a = Math.cos(g) * m, f = Math.sin(g) * m, k_ = r(5, 11); b.drops.push({ x: b.h.x + (a * ax - f * az) * 5, z: b.h.z + (a * az + f * ax) * 5, vx: (a * ax - f * az) * k_ * 3, vz: (a * az + f * ax) * k_ * 3, y: ROSE, v: r(50, 80), k: Math.random() < .5 ? 'drip1' : 'drip2', to: m < .82 ? r(30, 38) : WATER }); }
          for (const f of foam_(b)) if (!f.off && UP + .5 + (44 - f.y) / 32 * 2.6 + Math.abs(f.a) * .03 < e) { f.off = e; if (f.n > 1) K.bit('soap1', q.x + f.a * ax, f.y + 6, q.z + f.a * az + 4, r(6, 14), 1); } if (e > RINSE - .55) for (const f of foam_(b)) f.off ||= e;
        }
        for (const o of b.drops) { o.v += 210 * dt; o.y -= o.v * dt; o.x += o.vx * dt; o.z += o.vz * dt; if (o.y < o.to && !o.hit) { o.hit = 1; if (Math.random() < .3) K.bit('drip3', o.x, o.to, o.z + 5, r(4, 14), .22); } } b.drops = b.drops.filter(o => !o.hit);
        if (e > RINSE && !b.shine) { b.shine = 1; [784, 988, 1318].forEach((f, i) => setTimeout(() => beep(f, .14, 'sine', .04), i * 90)); for (let i = 0; i < 7; i++) K.bit('spark', q.x + r(-16, 16), r(26, 52), q.z + 6, r(4, 12), 1); }
        if (e > DONE) {
          const f = (e - DONE) / IN; if (f >= 1) { out(); return true; } d.x = q.x + (b.back.x - q.x) * f; d.z = q.z + (b.back.z - q.z) * f; d.y = SIT * (1 - f) + Math.sin(f * Math.PI) * 24; d.p = 'jump'; d.h = K.dirH(q, b.back); if (!b.left) { b.left = 1; splash(q, 8); }
        }
      }
    }
    // wet feet
    if (K.t < wetTo && !b) {
      if (K.out === 1 || K.out && (K.mode !== 'garden' || X.map || X.swim || d.y > 2)) { last = null; } else {   // outside too (round 23): out of the lake, the pond or the pool
        const p = { x: d.x, z: d.z }; if (!last) last = p; let m = Math.hypot(p.x - last.x, p.z - last.z); if (m > 60) { last = p; m = 0; }
        while (m >= STEP) { const f = STEP / m, h = Math.atan2(p.x - last.x, last.z - p.z); last = { x: last.x + (p.x - last.x) * f, z: last.z + (p.z - last.z) * f }; m -= STEP; side = -side; L.push({ x: last.x + Math.cos(h) * 3.4 * side, z: last.z + Math.sin(h) * 3.4 * side, h, t: K.t }); live = true; }
        if (K.t > dripAt && wetTo - K.t > WET - 14 && S.tab === 'dog') { dripAt = K.t + r(.25, .6); K.bit('drip1', d.x + r(-9, 9), 9, d.z + 3, -14, .5); }
      }
    }
    if (L.length) { const n = L.length; while (L.length && (K.t - L[0].t > DRY[2] || L.length > 170)) L.shift(); if (n !== L.length) live = true; } return live;
  }
  const foam_ = q => q.foam ||= FOAM.map(f => ({ ...f, off: 0 }));

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { let v = was?.(dt); if (tick(dt)) v = true; return v; }; }
  { const was = X.faces; X.faces = F => {
    was?.(F); if (K.out === 1 || X.map) return;
    // the prints lie on the floor, each the way he went
    for (const p of L) { const a = K.t - p.t, n = a < DRY[0] ? 1 : a < DRY[1] ? 2 : 3, w = 3.1, l = 3.1, s = Math.sin(p.h), k = Math.cos(p.h); F.push({ n: 'wetpaw' + n, o: [p.x - k * w - s * l, .5, p.z - s * w + k * l], u: [k * 2 * w, 0, s * 2 * w], v: [s * 2 * l, 0, -k * 2 * l], peek: 0, thing: 1, two: 1, bias: -.6 }); }
  }; }
  { const was = X.things; X.things = T => {
    was?.(T); if (!b || !b.in) return; const q = b.m, e = b.e, rx = Math.cos(c.yaw), rz = Math.sin(c.yaw), grow = ease((e - IN) / (SOAP - IN - .5)), up = d.y - SIT;
    for (const [i, f] of foam_(b).entries()) {
      const a = (grow - f.at) / .13; if (a <= 0) continue; const n = Math.max(1, Math.min(f.n, Math.ceil(a * f.n))); let y = f.y + up + Math.sin(e * 2 + i) * .4, k = n;
      if (f.off) { const g = e - f.off; y -= g * g * 90 + g * 16; k = Math.max(1, n - (g > .22)); if (y < WATER - 4) continue; }
      const h = ATLAS.r['suds' + k][3]; T.push({ n: 'suds' + k, x: q.x + rx * f.a, z: q.z + rz * f.a, y: y - 1 - h / 2 + 4, front: 9 + i * .05, flip: i & 1, shade: 0, solid: 1, star: 1 });
    }
    for (const o of b.drops) T.push({ n: o.k, x: o.x, z: o.z, y: o.y, front: 12, shade: 0, solid: 1, star: 1 });
  }; }
  { const was = X.tap; X.tap = (i, o) => {
    if (S.tab === 'dog' && S.setup && !K.out && i >= 400 && i < 900 && !Edit.on && !Walk.on && !Walk.room && !Tour_()) { const q = World3.kit[i - 400]; if (q?.n === 'f-tub') { if (!b) start(q); return true; } } if (b) return true; return was?.(i, o);
  }; }
  { const was = X.talk; X.talk = v => b || K.busy === 'bathgo' ? null : was?.(v); }
  { const was = X.goal; X.goal = () => b || K.busy === 'bathgo' ? null : was?.(); }
  { const was = X.quiet; X.quiet = () => !!was?.() || !!b || ['bathgo', 'bathrun'].includes(K.busy); }
  // he was in water somewhere: dripping, with wet paws. again: he is still in it
  const soak = () => { wetTo = K.t + WET; last = null; };
  return { soak, start: () => { const q = tubs()[0]; if (q) start(q); }, dry: () => { const w = wetTo > K.t; wetTo = 0; last = null; return w; }, get on() { return b; }, get prints() { return L; }, get wet() { return wetTo - K.t; } };
})();
