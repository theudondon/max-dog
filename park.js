// The things in the dog park (round 23): over the bar, through the hoop, through the tunnel. Bella does them while she runs away from you, and he does them when you steer him at one.
// The bar and the hoop always look at you, so the way over them always goes away from you or towards you. The way through the tunnel goes from left to right.
const Course = window.Course = (() => {
  const K = Home.kit, { X, c, d } = K, beep = (...q) => S.tab === 'dog' && MiniGames.api.beep(...q);
  // x z: the middle. up: how high the jump is. w: how far from the middle it starts. t: a tunnel
  const L = { hurdle: { x: 1420, z: 102, up: 25, w: 31 }, tunnel: { x: 1370, z: 180, t: 1, w: 25, up: 0 }, ring: { x: 1510, z: 10, up: 15, w: 29 } }, FAR = 42;
  const axis = q => q.t ? [Math.cos(c.yaw), Math.sin(c.yaw)] : [Math.sin(c.yaw), -Math.cos(c.yaw)];
  // both ways through a thing: from a to b
  const ways = k => { const q = L[k], [ax, az] = axis(q); return [1, -1].map(s => ({ k, ax: ax * s, az: az * s, a: { x: q.x - ax * s * FAR, z: q.z - az * s * FAR }, b: { x: q.x + ax * s * FAR, z: q.z + az * s * FAR } })).filter(w => World3.free(w.a.x, w.a.z) && World3.free(w.b.x, w.b.z)); };
  // where somebody is on the way through: how high, and if the tunnel hides him
  const at = (w, p) => { if (!w) return { y: 0, in: 0 }; const q = L[w.k], s = ((p.x - q.x) * w.ax + (p.z - q.z) * w.az) / q.w; return Math.abs(s) >= 1 ? { y: 0, in: 0 } : { y: q.up * (1 - s * s), in: q.t ? 1 : 0 }; };
  let my = null;
  // you steer him at it: he takes it by himself, and you go on steering behind it
  function look() {
    const s = K.stick; if (!s || my || K.way || K.out !== 2 || K.mode !== 'garden' || Math.hypot(s.x, s.y) < .4 || Math.hypot(d.x - 1430, d.z - 95) > 260) return; const hx = Math.sin(d.h), hz = -Math.cos(d.h);
    for (const k in L) for (const w of ways(k)) { const q = L[k], ex = d.x - q.x, ez = d.z - q.z, l = -(ex * w.ax + ez * w.az), side = Math.abs(ex * w.az - ez * w.ax); if (l < 10 || l > (q.t ? 52 : 46) || side > (q.t ? 17 : 19) || hx * w.ax + hz * w.az < .72) continue; X.did?.('leap'); return take(w); }
  }
  function take(w, f) { my = w; my.done = f; K.go_([...(((w.a.x - d.x) * w.ax + (w.a.z - d.z) * w.az) > 4 ? [w.a] : []), { x: L[w.k].x - w.ax * L[w.k].w, z: L[w.k].z - w.az * L[w.k].w }, w.b], () => { const q = my; my = null; X.leap = X.under = 0; if (K.busy === 'leap') K.busy = null; q?.done?.(); }, 205); K.busy = 'leap'; beep(L[w.k].t ? 190 : 300, .18, 'sine', .05, L[w.k].t ? 120 : 620); }
  { const was = X.tick; X.tick = dt => { let v = was?.(dt); if (my && (K.busy !== 'leap' || !K.way)) { my = null; X.leap = X.under = 0; } look(); if (my) { const q = at(my, d), in_ = X.under; X.leap = q.y; X.under = q.in; if (q.in && !in_) beep(140, .2, 'triangle', .04, 90); v = true; } return v; }; }
  // by himself in the park: one of them, or false when he is not near
  const self = f => { if (my || Math.hypot(d.x - 1430, d.z - 95) > 230) return false; const W = Object.keys(L).flatMap(ways).sort(() => Math.random() - .5)[0]; if (!W) return false; const r = World3.route(d, W.a); K.go_(r, () => take(W, f), 120); K.busy = 'life'; return true; };
  return { L, ways, at, self, take, get my() { return my; } };
})();
