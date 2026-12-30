// A boat that runs into an iceberg breaks in two and sinks (note, 30 Dec 2026). Max is left in the water and swims on. The boat lies at its own place again a while later.
const Wreck = window.Wreck = (() => {
  const r = (a, b) => a + Math.random() * (b - a), FAST = 24, BACK = 25;   // FAST: slower than this it only bumps. BACK: seconds until there is a boat again
  let G = null, B = [], P = [];
  // the two halves out of the boats the globe has: cut across the middle with a torn edge, the broken end low
  function kinds(all) {
    const O = {}; for (const k of ['boat2', 'sail']) { const q = all?.[k]; if (!q) continue; for (const part of ['a', 'b']) { const up = 14, H = q.h + up, I = [], C = []; const long = q.w >= q.d; q.i.forEach((i, n) => { const x = i % q.w, y = (i / q.w | 0) % q.d, z = i / q.w / q.d | 0, u = long ? x : y, o = long ? y : x, mid = (long ? q.w : q.d) / 2 + [0, 2, -1, 3, 1, -2, 2][(o + (z >> 1)) % 7]; if (part === 'a' ? u < mid : u >= mid) return; const e = Math.abs(u - (long ? q.w : q.d) / 2), z1 = z + Math.min(up - 1, Math.round(e * .42)); I.push([x + (y + z1 * q.d) * q.w, q.c[n]]); }); I.sort((a, b) => a[0] - b[0]); O[`wreck-${k}-${part}`] = { w: q.w, d: q.d, h: H, dx: q.dx || 0, dz: q.dz || 0, pal: q.pal, i: Uint32Array.from(I, v => v[0]), c: Uint8Array.from(I, v => v[1]) }; } }
    const i = [], c = []; for (let z = 0; z < 2; z++) for (let y = 0; y < 4; y++) for (let x = 0; x < 15; x++) { if ((x === 0 || x === 14) && y % 2) continue; i.push(x + (y + z * 4) * 15); c.push(z ? 0 : 1); } O['wreck-plank'] = { w: 15, d: 4, h: 2, dx: 0, dz: 0, pal: [[185, 138, 85], [107, 74, 48]], i: Uint32Array.from(i), c: Uint8Array.from(c) }; return O;
  }
  const join = g => { G = g; B = []; P = []; };
  // is there ice right in front of the boat, and does it go fast enough? v: how it moves now, [right, up] in steps
  function hits(b, v, s) {
    if (!G?.bergs) return null; const l = Math.hypot(...v); if (l / s < FAST) return null; const F = G.st.F; for (const q of G.bergs) { if (q[1] * F.x + q[2] * F.y + q[3] * F.z < .9997) continue; const d = new G.V(q[1], q[2], q[3]), e = d.clone().sub(F).multiplyScalar(G.R), x = e.dot(G.dog.rt), y = e.dot(G.st.T), m = Math.hypot(x, y); if (m < 25.8 * q[5] + 7 + 15 * s && (x * v[0] + y * v[1]) / m / l > .3) return d; } return null;
  }
  // it breaks. b: the boat, s: how big he is now
  function crash(b, ice, s) {
    const away = b.d.clone().sub(ice).normalize(); B.push({ k: b.k, d: b.d.clone(), a: b.a, size: b.size * s, t: 0, away }); const n = G.dog.rt; for (let i = 0; i < 6; i++) P.push({ d: b.d.clone(), v: [r(-34, 34) * s, r(-34, 34) * s], a: r(0, 6), w: r(-1.6, 1.6), size: s * r(.8, 1.25), t: -r(0, .25), l: r(5, 8), ph: r(0, 6) });
    Sea.burst(b.d, 'l', 1.3 * 1); const beep = (f, l, y, v, e) => S.sound !== false && MiniGames.api.beep(f, l, y, v, e); beep(130, .3, 'sawtooth', .07, 45); setTimeout(() => beep(900, .07, 'square', .03, 220), 60); setTimeout(() => beep(620, .09, 'square', .03, 140), 150); setTimeout(() => beep(300, .9, 'triangle', .03, 70), 700); for (let i = 0; i < 8; i++) G.bit(i & 1 ? 'dot' : 'drop', r(-10, 10), r(8, 20), r(-60, 60), r(20, 50), .7, 90);
  }
  function step(dt) { for (const q of B) { const w = q.t; q.t += dt; if (w < 1.7 && q.t >= 1.7) Sea.burst(q.d, 's', 1); } B = B.filter(q => q.t < 4.6); for (const q of P) { q.t += dt; if (q.t < 0) continue; const f = Math.exp(-dt * 1.1); q.v[0] *= f; q.v[1] *= f; q.w *= f; q.d.addScaledVector(G.dog.rt, q.v[0] * dt / G.R).addScaledVector(G.st.T, q.v[1] * dt / G.R).normalize(); q.a += q.w * dt; } P = P.filter(q => q.t < q.l); }
  function things() {
    const O = []; for (const q of B) { const e = new G.V(q.d.z, 0, -q.d.x).normalize(), n = q.d.clone().cross(e), to = e.multiplyScalar(Math.cos(q.a)).addScaledVector(n, Math.sin(q.a)), open = 1 - Math.exp(-q.t * 1.5), h = G.heightAt(q.d) + 1 - Math.max(0, q.t - .7) ** 1.5 * 9 * q.size; for (const [p, m] of [['a', 1], ['b', -1]]) { const d = q.d.clone().addScaledVector(to, m * open * 13 * q.size / G.R).normalize(); O.push([`wreck-${q.k}-${p}`, d.x, d.y, d.z, h - (m < 0 ? open * 3 * q.size : 0), q.size, -9, 0, q.a + m * open * .5, 1]); } }
    for (const q of P) if (q.t > 0) O.push(['wreck-plank', q.d.x, q.d.y, q.d.z, G.heightAt(q.d) + .6 + Math.sin(q.t * 2.4 + q.ph) * .8 - Math.max(0, q.t - q.l + 1.2) * 4, q.size, -9, 0, q.a, 1]); return O;
  }
  return { kinds, join, hits, crash, step, things, BACK, get now() { return B.length + P.length; } };
})();
