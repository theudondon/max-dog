// round 34. Close up, in the app's own world: the boat on the lake, the fish in it, and the ways Max moves while your finger pulls (the same ones as on the planet, sea.js).
// The boat: tap it and he comes and jumps in. Your finger moves it. Row on when you reach the shore and he jumps out; the boat stays there. There is no other way in or out.
const Boat = window.Boat = (() => {
  const K = Home.kit, { X, d, c, st } = K, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], ID = 47, calm = () => K.calm.matches || S.calm, dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), beep = (...q) => S.sound !== false && S.tab === 'dog' && MiniGames.api.beep(...q);
  const b = { x: 168, z: 1562, a: .15 }; let on = false, been = 0, last = null, hop = null, coming = false, bump = 0, wake = [], life = [], next = 4, t = 0;
  const here = () => K.out === 2 && K.mode === 'garden' && !X.map && K.place === 'home', water = (x, z) => World3.water(x, z), lake = (x, z) => z > 1500 && water(x, z), nearLake = () => here() && d.z > 1240 && Math.abs(d.x) < 800;
  const drops = (n, x, z, up = 40) => { for (let i = 0; i < n; i++) K.bit('pour-w', x + r(-12, 12), r(2, 7), z + r(-3, 6), r(up * .4, up), .6); }, plop = (f = 220) => beep(f, .14, 'sine', .04, f * .4);

  /* ---------- in and out ---------- */
  function board() {
    if (on || coming || !here()) return false; if (window.Locks?.stop('ins')) return true; if (K.asleep()) { K.say(`${esc(S.name)} is asleep`, 1800); return true; } K.stop(); st.spot = null; st.open = false; const to = { x: b.x, z: b.z }, q = World3.route(d, to, true); coming = true; beep(620, .09, 'sine', .05, 880);
    K.go_(q, () => { if (!coming) return; coming = false; K.busy = null; take(b.x, b.z); hop = { t: 0, l: .42, h: 26, y0: 0, y1: 8 }; }, dist(d, to) > 220 ? 200 : 130); K.busy = 'boat'; K.draw(); return true;
  }
  // he sits in it, here. Also when the planet hands him over in a boat
  function take(x, z, a) { on = true; been = 0; last = { x, z }; if (a !== undefined) b.a = a; b.x = d.x = x; b.z = d.z = z; X.air = 1; X.did?.('boat'); if (S.adv && !S.adv.boat) { S.adv.boat = 1; save(); window.Rank?.news('boat', 'Slide your finger to steer. Reach land to jump out.', 1); } K.dirty(); window.Race?.offer(); }
  function out(quiet) { if (!on) return; on = false; if (!quiet || !X.map) window.Race?.forget(); X.air = 0; if (last) { b.x = last.x; b.z = last.z; } if (!quiet) { hop = { t: 0, l: .46, h: 24, y0: 8, y1: 0 }; plop(300); drops(10, b.x, b.z); } K.dirty(); }
  function row(dt) {
    if (coming && K.busy !== 'boat') coming = false; if (hop && (hop.t += dt) >= hop.l) { if (on) { plop(180); drops(8, b.x, b.z); } hop = null; } if (!on) return !!hop; if (!here()) { if (!X.map) out(true); return false; }
    if (water(d.x, d.z)) { been = 1; const m = dist(d, b); b.x = d.x; b.z = d.z; last = { x: d.x, z: d.z }; if (m > .25) { const to = Math.atan2(Math.cos(d.h), Math.sin(d.h)) * -1, g = Math.atan2(Math.sin(to - b.a), Math.cos(to - b.a)); b.a += g * Math.min(1, dt * 5); if ((bump -= m) < 0) { bump = 13; wake.push({ x: d.x - Math.sin(d.h) * 24, z: d.z + Math.cos(d.h) * 24, t: 0 }); } } } else if (been) out(); else if (dist(d, last) > 60) out();
    return true;
  }
  const bob = () => calm() ? 0 : Math.sin(t * 1.7) * 1.1;

  /* ---------- how he moves while you pull ---------- */
  // Sea.MOVES says how: so far to the right, so far ahead, and his picture. Here it is only turned into the app's own world
  let m = null, at = 4, lastM = '', v = 0, rest = 0;
  const free = () => here() && !on && !hop && !coming && !calm() && S.tab === 'dog' && K.stick && !K.busy && !K.above && c.m > .3 && ['free', 'toys', 'care'].includes(st.step) && !st.open && !X.edit && !Walk.on && !Walk.room && !Quest.P && !Quest.chase && !window.Wild?.Q && !Tour_() && !X.leap && !X.under;
  function ground() { if (X.swim) return ['water']; const k = World3.kind(d.x, d.z), z = World3.partOf(d.x, d.z); if (Season.now().startsWith('winter') && [0, 4, 8, 9].includes(k)) return ['snow', 'land']; if (k === 4) return ['wood', 'land']; if (z === 5 && [0, 8].includes(k)) return ['flower', 'grass', 'land']; return [0, 8].includes(k) ? ['grass', 'land'] : ['land']; }
  function play(n) { const q = Sea.MOVES[n]; if (!q) return false; m = { n, m: q, u: 0, on: ground().join(), at: Object.entries(q.at || {}).map(([k, f]) => [+k, f]).sort((a, b) => a[0] - b[0]) }; lastM = n; if (S.adv && !S.adv.moves?.[n]) { S.adv.moves = { ...S.adv.moves, [n]: 1 }; save(); } return true; }
  function moves(dt) {
    const k = K.stick, w = k ? Math.hypot(k.vx || 0, k.vz || 0) : 0; v += (w - v) * Math.min(1, dt * 6); const ok = free(), go = ok && w > 8;
    rest = go ? 0 : rest + dt; if (!m) { if (rest > .6) at = Math.max(at, t + .8); if (!go) return false; if (t < at) return false; const g = ground(), L = Object.keys(Sea.MOVES).filter(n => { const q = Sea.MOVES[n]; return g.includes(q.on) && (!window.Moves || Moves.lets(n, q)) && v >= q.from && v <= (q.to || 1e9) && n !== lastM; }); if (!L.length) { at = t + 1; return false; } const own = L.filter(n => Sea.MOVES[n].on === g[0]); play(one(own.length && Math.random() < .75 ? own : L)); }
    if (!ok && (K.busy || K.way || !here() || hop || on) || m.on !== ground().join()) { m = null; at = t + r(3, 7); return true; } m.u += dt / m.m.l * (rest < .35 || m.m.on === 'water' ? 1 : 2.2); Sea.close = 1; while (m.at.length && m.u >= m.at[0][0]) m.at.shift()[1](); Sea.close = 0; if (m.u >= 1) { m = null; at = t + (v > 200 ? r(3, 6) : r(5, 10)); } return true;
  }
  { const was = X.acting; X.acting = () => {
    const u = hop ? Math.min(1, hop.t / hop.l) : 0; if (hop) return { p: 'jump', h: d.h, x: d.x, z: d.z, y: hop.y0 + (hop.y1 - hop.y0) * u + Math.sin(Math.PI * u) * hop.h };
    if (on) return { p: v > 25 && K.stick ? 'stand' : 'sit', h: d.h, x: d.x, z: d.z, y: 8 + bob() }; if (!m) return was?.();
    const [a, f, h = {}] = m.m.go(m.u), q = h || {}, s = Math.sin(d.h), k = Math.cos(d.h); let x = d.x + k * a + s * f, z = d.z + s * a - k * f; if (!World3.swim(x, z) || World3.water(x, z) !== !!X.swim || !World3.sight(d, { x, z }, World3.swim)) { x = d.x; z = d.z; } return { p: q.p === 'run1' || q.p === 'run2' ? 'jump' : q.p || d.p, h: d.h + (q.turn || 0) * Math.PI / 180, x, z, y: q.p ? (q.y || 0) : d.y || 0, hide: q.hide };
  }; }

  /* ---------- who lives in the lake ---------- */
  const spot = () => { for (let i = 0; i < 20; i++) { const x = r(-240, 290), z = r(1570, 1730); if (lake(x - 30, z) && lake(x + 30, z) && dist({ x, z }, d) > 40 && dist({ x, z }, b) > 46 && !LILIES.some(q => Math.hypot(q[0] - x, q[1] - z) < 40)) return { x, z }; } return null; };
  const ring = (x, z) => life.push({ t: 0, l: .5, tick(a) { return { n: 'sea-splash' + (1 + Math.min(2, a.t / a.l * 3 | 0)), x, z, y: 0 }; } });
  const WHO = {
    fish() { const p = spot(); if (!p) return; const k = one(['blue', 'gold', 'coral']), s = one([-1, 1]), w = r(26, 38), X_ = u => p.x + Math.cos(c.yaw) * s * w * u, Z_ = u => p.z + Math.sin(c.yaw) * s * w * u; if (![.5, 1, 1.3].every(u => lake(X_(u), Z_(u)))) return; ring(p.x, p.z); life.push({ t: 0, l: 1.1, tick(a) { const u = a.t / a.l; return { n: `sea-fish-${k}`, x: p.x + Math.cos(c.yaw) * s * w * u, z: p.z + Math.sin(c.yaw) * s * w * u, y: 0, grow: .2 + Math.sin(Math.PI * u) * .35, flip: s > 0 }; }, end(a) { ring(p.x + Math.cos(c.yaw) * s * w, p.z + Math.sin(c.yaw) * s * w); if (dist(p, d) < 260) { plop(420); Sea.met('fish'); } } }); },
    turtle() { const p = spot(); if (!p) return; const s = one([-1, 1]); life.push({ t: 0, l: 12, tick(a) { const x = p.x + s * a.t * 5, z = p.z; if (![[14, 0], [-14, 0], [0, 14], [0, -14], [10, 10], [-10, -10], [10, -10], [-10, 10]].every(([u, v]) => lake(x + u, z + v))) a.t = a.l; if (dist({ x, z }, d) < 130) Sea.met('turtle'); return { n: 'sea-turtle' + (t * 2 & 1 ? 2 : ''), x, z, y: 0, flip: s * Math.cos(c.yaw) > 0 }; } }); },
    // only when it is quiet and he sits in the boat for a while
    nessie() { const p = spot(); if (!p) return; const s = one([-1, 1]); beep(90, 1.8, 'sine', .05, 130); life.push({ t: 0, l: 9, tick(a) { if (dist({ x: p.x, z: p.z }, d) < 60 && a.t < 8) a.t = 8; if (a.t > 2) Sea.met('nessie'); return { n: 'sea-nessie', x: p.x + s * a.t * 5, z: p.z, y: 0, flip: s * Math.cos(c.yaw) > 0, grow: Math.max(.1, Math.min(1, a.t * .5, (9 - a.t))) }; } }); },
  };
  let sat = 0;
  function pond(dt) {
    let live = life.length || wake.length; for (const w of wake) w.t += dt; wake = wake.filter(w => w.t < 1.1); for (let i = life.length; i--;) { const a = life[i]; a.t += dt; if (a.t >= a.l) { life.splice(i, 1); a.end?.(a); } }
    if (!nearLake() || calm()) return live; if (on) sat += dt; if (t > next) { next = t + r(1.8, 5); (sat > 26 && Math.random() < .12 ? (sat = -60, WHO.nessie) : Math.random() < .14 && life.length < 4 ? WHO.turtle : WHO.fish)(); } return live;
  }

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { const q = was?.(dt); t += dt; const a = row(dt), e = moves(dt), f = pond(dt); return q || a || e || f; }; }
  { const was = X.things; X.things = T => { was?.(T); if (K.out < 1 || Math.abs(c.z - b.z) > 1100) return; T.push({ n: 'boat', x: b.x, z: b.z, a: b.a, y: bob(), id: ID, hot: 1, shade: 26 }); if (X.map && c.m < .4) return; for (const w of wake) T.push({ n: 'sea-foam' + (1 + (w.t * 5 & 1)), x: w.x, z: w.z, y: 0, shade: 0, solid: 1 }); for (const a of life) T.push({ shade: 0, solid: 1, ...a.tick(a) }); }; }
  { const was = X.tap; X.tap = (i, o) => { if (i === ID && here() && S.tab === 'dog' && S.setup && !Edit.on && !Tour_()) { if (!on) board(); return true; } return was?.(i, o); }; }
  // in the boat your friend waits on the shore, and it goes slower than he runs
  { const was = X.you; X.you = (dt, u) => { if (!on) return was?.(dt, u); if (!World3.dry(u.x, u.z)) Object.assign(u, World3.near(u.x, u.z)); u.h = Math.atan2(d.x - u.x, u.z - d.z); if (u.walk) u.walk = 0; return true; }; }
  { const was = X.pace; X.pace = () => (was?.() ?? 1) * (on ? .5 : 1); }
  { const was = X.quiet; X.quiet = () => !!was?.() || on || !!hop; }
  const pics = () => Object.entries(SEAPICS.all()).filter(([k]) => /^(fish-|turtle|nessie|splash|foam)/.test(k)).map(([k, q]) => { const o = []; for (let i = 0; i < q.w * q.h; i++) { const e = i * 4; o.push(q.d[e + 3] > 127 ? (window.BAKED ? BAKED.ink(q.d[e], Math.min(253, q.d[e + 1]), q.d[e + 2]) : [q.d[e], Math.min(253, q.d[e + 1]), q.d[e + 2], 255]) : null); } return ['sea-' + k, { w: q.w, h: q.h, d: o }]; });
  return { board, take, out, play, pics, WHO, b, get on() { return on; }, get life() { return life; }, get move() { return m; } };
})();
