// The things in the dog park (round 23): over the bar, through the hoop, through the tunnel. Bella does them while she runs away from you, and he does them when you steer him at one.
// The ways lie still in the world, like the things themselves, so from every side he goes over, or really through (round 42).
const Course = window.Course = (() => {
  const K = Home.kit, { X, c, d } = K, beep = (...q) => S.tab === 'dog' && MiniGames.api.beep(...q);
  // x z: the middle. up: how high the jump is. w: how far from the middle it starts. t: a tunnel
  const L = { hurdle: { x: 1420, z: 102, up: 25, w: 31 }, tunnel: { x: 1370, z: 180, t: 1, w: 33, up: 0, far: 56 }, ring: { x: 1510, z: 10, up: 15, w: 29 } };
  const axis = q => q.t ? [1, 0] : [0, -1];
  // both ways through a thing: from a to b
  const ways = k => { const q = L[k], [ax, az] = axis(q), FAR = q.far || 42; return [1, -1].map(s => ({ k, ax: ax * s, az: az * s, a: { x: q.x - ax * s * FAR, z: q.z - az * s * FAR }, b: { x: q.x + ax * s * FAR, z: q.z + az * s * FAR } })).filter(w => World3.free(w.a.x, w.a.z) && World3.free(w.b.x, w.b.z)); };
  // where somebody is on the way through: how high, and how far into the tunnel (0 to 1). In there he ducks a little, and the tunnel is in front of him by itself
  const at = (w, p) => { if (!w) return { y: 0, in: 0 }; const q = L[w.k], s = ((p.x - q.x) * w.ax + (p.z - q.z) * w.az) / q.w; if (q.t) return { y: 0, in: Math.max(0, Math.min(1, (1.3 - Math.abs(s)) / .35)) }; return Math.abs(s) >= 1 ? { y: 0, in: 0 } : { y: q.up * (1 - s * s), in: 0 }; };
  // how big he is drawn in there, so his head and his hat stay under the roof
  const low = (q, n) => { if (!q || !K.E) return undefined; const r = K.E.R[K.E.pick({ n, h: d.h, x: d.x, z: d.z }, c)[0]]; return r && r[3] > 29 ? 1 - q * (1 - 29 / r[3]) : undefined; };
  let my = null;
  // you steer him at it: he takes it by himself, and you go on steering behind it
  function look() {
    const s = K.stick; if (!s || my || K.way || K.out !== 2 || K.mode !== 'garden' || Math.hypot(s.x, s.y) < .4 || Math.hypot(d.x - 1430, d.z - 95) > 260) return; const hx = Math.sin(d.h), hz = -Math.cos(d.h);
    for (const k in L) for (const w of ways(k)) { const q = L[k], ex = d.x - q.x, ez = d.z - q.z, l = -(ex * w.ax + ez * w.az), side = Math.abs(ex * w.az - ez * w.ax); if (l < (q.t ? 30 : 10) || l > (q.t ? 80 : 46) || side > (q.t ? 24 : 19) || hx * w.ax + hz * w.az < .72) continue; X.did?.('leap'); return take(w); }
  }
  function take(w, f) { my = w; my.done = f; const q = L[w.k], gap = (q.x - d.x) * w.ax + (q.z - d.z) * w.az, side = Math.abs((d.x - q.x) * w.az - (d.z - q.z) * w.ax), on = m => ({ x: q.x - w.ax * m, z: q.z - w.az * m }); K.go_([...(q.t ? side > 3 || gap > 60 ? [on(Math.max(q.w + 13, Math.min(q.far, gap - side)))] : [] : gap > 46 ? [w.a] : []), on(q.w), w.b], () => { const q = my; my = null; X.leap = X.under = 0; if (K.busy === 'leap') K.busy = null; q?.done?.(); }, L[w.k].t ? 165 : 205); K.busy = 'leap'; beep(L[w.k].t ? 190 : 300, .18, 'sine', .05, L[w.k].t ? 120 : 620); }
  { const was = X.tick; X.tick = dt => { let v = was?.(dt); if (my && (K.busy !== 'leap' || !K.way)) { my = null; X.leap = X.under = 0; } look(); if (my) { const q = at(my, d), in_ = X.under; X.leap = q.y; X.under = q.in; if (q.in && !in_) beep(140, .2, 'triangle', .04, 90); v = true; } return v; }; }
  // by himself in the park: one of them, or false when he is not near
  const self = f => { if (my || Math.hypot(d.x - 1430, d.z - 95) > 230) return false; const W = Object.keys(L).flatMap(ways).sort(() => Math.random() - .5)[0]; if (!W) return false; const r = World3.route(d, W.a); K.go_(r, () => take(W, f), 120); K.busy = 'life'; return true; };
  return { L, ways, at, low, self, take, get my() { return my; } };
})();
