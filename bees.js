// Bees (round 43c, 29 Dec 2026). They come to the flowers he planted in the garden (S.land, 'flowers'), like the robins to the feeder. They fly from flower to flower and drink.
// A friend of a bee you become by lying still: mates.js, STILL. No snack, and never snapping at it. Not on the planet: there a bee would be too small to see.
// herd.js holds them like every other animal (kind 'bee'), but how they fly is here, not in its moods.
const Bees = window.Bees = (() => {
  const K = Home.kit, { d } = K, TAU = Math.PI * 2, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], hyp = Math.hypot, TOP = 33, HANG = 27;
  let t = 0, next = 0; const calm = () => K.calm.matches || S.calm, flowers = () => (S.land || []).filter(l => l[1] === 'flowers').map(l => ({ x: l[2], z: l[3] })), flap = () => 'run' + (1 + (t * 15 & 1));
  // herd.js, every moment he is outside: who comes, who goes
  function come(g, born, dt) {
    t += dt; const F = flowers().sort((a, b) => hyp(a.x - d.x, a.z - d.z) - hyp(b.x - d.x, b.z - d.z)), was = g.L.length; g.L = g.L.filter(a => !a.gone); if (g.L.length !== was) K.dirty();
    const home = F.length && !K.night(); for (const a of g.L) a.off = !home; if (!home) return; g.x = F[0].x; g.z = F[0].z; g.fx = g.fz = 0; g.F = F.filter(f => hyp(f.x - g.x, f.z - g.z) < 420);
    if (g.L.length >= Math.min(3, 1 + (g.F.length >> 1)) || t < next || hyp(d.x - g.x, d.z - g.z) > 700) return; next = t + r(4, 9); const f = F[0], s = Math.random() < .5 ? -1 : 1, a = born(g, 'bee', f.x + s * 150, f.z - 50); a.first = 0; a.p = 'run1'; a.y = 95; aim(a, f);
  }
  const aim = (a, f) => { f ||= one(a.g.F || flowers()); if (!f) return; a.f = f; a.to_ = { x: f.x + r(-13, 13), z: f.z + r(-3, 5), y: TOP - r(0, 3) }; a.sip = 0; };
  const turn = (a, h, q) => { const g = Math.atan2(Math.sin(h - a.h), Math.cos(h - a.h)); a.h += g * Math.min(1, q); };
  // one bee for one moment. max: where he is and how fast (herd.js)
  function think(a, dt, max) {
    if (K.gl.on) return; if (!a.y && a.y_) { a.y = a.y_; a.sip = 0; } a.y_ = 0; a.mood = a.mood || 'bee'; a.run = null; a.go = null;
    if (a.off) { a.y += dt * 46; a.x += dt * 52; turn(a, Math.PI / 2, dt * 5); a.p = flap(); if (a.y > 150 || calm()) a.gone = 1; return; }
    if (a.act === 'greeted') { a.act = ''; a.wait_ = 12; } a.wait_ = Math.max(0, (a.wait_ || 0) - dt); if (!a.to_ || !(a.g.F || []).some(f => f.x === a.f.x && f.z === a.f.z)) aim(a); if (!a.to_) return;
    if (calm()) { Object.assign(a, { x: a.to_.x, z: a.to_.z, y: a.to_.y, p: 'stand' }); return; }
    // somebody tapped it: it hangs in the air and looks at him
    if (window.Mates?.near?.a === a || a.wait_ > 0 && !window.Mates?.on) { a.y += (HANG + Math.sin(t * 4) * 2 - a.y) * Math.min(1, dt * 4); a.x += Math.cos(t * 2.6) * dt * 7; turn(a, Math.atan2(d.x - a.x, a.z - d.z), dt * 6); a.p = flap(); a.sip = 0; return; }
    if (a.sip > 0) { a.sip -= dt; a.p = a.sip % 1.1 < .7 ? 'eat1' : 'eat2'; if (max.v > 200 && hyp(max.x - a.x, max.z - a.z) < 60) a.sip = 0; if (a.sip <= 0) { Math.random() < .5 ? aim(a, a.f) : aim(a); a.up = r(6, 16); } return; }
    // on its way: a bit to the left, a bit to the right, up over the leaves and down onto the flower
    const g = a.to_, dx = g.x - a.x, dz = g.z - a.z, l = hyp(dx, dz), v = Math.min(l > 60 ? 74 : 38, 12 + l * 2.2), w = Math.min(1, l / 30) * Math.sin(t * 5 + a.w) * 26, high = g.y + Math.min(20, l * .5) + Math.sin(t * 7 + a.w) * Math.min(2, l * .1);
    if (l < 1.6 && Math.abs(a.y - g.y) < 1.6) { Object.assign(a, { x: g.x, z: g.z, y: g.y, sip: r(2.5, 6), p: 'eat1' }); return; } const m = Math.max(l, .01); a.x += (dx / m * v - dz / m * w) * dt; a.z += (dz / m * v + dx / m * w) * dt; a.y += (high - a.y) * Math.min(1, dt * 3.2); if (l > 3) turn(a, Math.atan2(dx * v - dz * w, -(dz * v + dx * w)), dt * 7); a.p = flap();
  }
  // a bee is small and your finger is not: a tap close to one is a tap on it. i: what lies under the finger, p: where
  function near(i, p) {
    if (i >= 9700 && i < 9790 || K.gl.on || K.out !== 2 || !p) return i; const L = Herd.herds.filter(g => g.app).flatMap(g => g.L), I = L.map((a, n) => a.k === 'bee' ? 9700 + n : 0).filter(Boolean); if (!I.length) return i; const E = K.E, W = E.W, H = E.H, R = 15; let b = i, m = R * R + 1;
    for (let y = Math.max(0, p.y - R); y <= Math.min(H - 1, p.y + R); y++) for (let x = Math.max(0, p.x - R); x <= Math.min(W - 1, p.x + R); x++) { const q = (x - p.x) ** 2 + (y - p.y) ** 2; if (q < m && I.includes(E.id[y * W + x])) { m = q; b = E.id[y * W + x]; } } return b;
  }
  return { come, think, near, flowers };
})();
