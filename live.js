// The garden and the lake live by themselves (round 17): he swims, he goes on the swing, he plays with his toys outside.
// Round 41: no person in the game, only the dog. Home.X.person = 1 brings the person back (walking along, on the swing, throwing).
// Leave them alone for a moment and they find something to do. The first move of your thumb stops it all at once (K.stop).
const Live = window.Live = (() => {
  const K = Home.kit, { X, c, d, st } = K, ACT = Home.ACT, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), beep = (...q) => MiniGames.api.beep(...q);
  const right = () => [Math.cos(c.yaw), Math.sin(c.yaw)], calm = () => K.calm.matches, here = () => K.out === 2 && K.mode === 'garden' && !X.map && S.tab === 'dog', hearts_ = q => K.bit('heartp', q.x + r(-5, 5), 30, q.z + 3, 12, 1.4);
  let sw = null, toss = null, act = null, at = 0, last = '', wet = false, fly = null, own = null, watch = false;   // own: where you are going by yourself, { x, z, h, to }

  /* ---------- the swing on the old oak ---------- */
  // the oak stands there for real, so the swing hangs from its branch and not beside it. ang: which way the branch points. When there is water or a wall under it, the tree is turned until there is room. (Flat pictures, on an old phone: to the right of the trunk as you see it)
  const room_ = (t, a) => World3.dry(t.x + Math.cos(a) * 70, t.z + Math.sin(a) * 70), ang = t => { const a0 = VOX.turn('oak', t), k = [t.x, t.z, a0, World3.map.v].join(); if (t.swK !== k) { t.swK = k; t.swA = [0, Math.PI, Math.PI / 2, -Math.PI / 2].map(q => a0 + q).find(a => room_(t, a)) ?? a0; } return t.swA; };
  const ROPE = 46, TOP = 54, OFF = 44, oaks = () => World3.things.filter(q => q.n === 'oak' && !q.gone && World3.isOpen(q.part)), hang = t => { const real = !!VOX.at.oak, s = !real && t.flip ? -1 : 1, [a, b] = real ? [Math.cos(ang(t)), Math.sin(ang(t))] : right(); return { s, x: t.x + a * OFF * s - b * 2.5, z: t.z + b * OFF * s + a * 2.5, a, b, see: Math.cos(c.yaw) * a + Math.sin(c.yaw) * b < 0 ? -1 : 1 }; };
  const canSwing = t => { const p = hang(t), e = { x: p.x + p.a * p.s * 30, z: p.z + p.b * p.s * 30 }; return World3.dry(e.x, e.z) ? e : null; };
  function swing(t, secs = 0) {
    const e = canSwing(t); if (!e || X.person && !K.u || K.asleep()) { if (!secs) K.say(VOX.at.oak ? 'No room to swing here' : 'No room to swing here. Turn the view', 2200); return false; } if (!secs) K.knows('swing'); K.stop(); st.spot = null; own = null; sw = { t, a: 0, v: 0, on: 0, you: 0, dog: 0, until: secs, n: 0 }; K.busy = 'swing';
    const p = hang(t), L = World3.route(d, X.person ? e : World3.near(p.x - p.b * 13, p.z + p.a * 13)); K.go_(L, () => { if (sw) { sw.dog = 1; d.p = 'stand'; } }, dist(d, e) > 200 ? 170 : 110); K.busy = 'swing'; if (!secs && VOX.at.oak) { const a = ang(t); sw.look = Math.cos(c.yaw - a) < 0 ? a + Math.PI : a; } K.draw(); return true;
  }
  function off() { if (!sw) return; const u = K.u, was = sw; sw = null; if (u) { u.sit = null; u.y = 0; const p = hang(was.t), q = World3.near(p.x - p.b * 14, p.z + p.a * 14); u.x = q.x; u.z = q.z; } d.y = 0; at = K.t + r(4, 7); if (K.busy === 'swing') { K.busy = null; if (!X.person && was.you) { const p = hang(was.t); Object.assign(d, World3.near(p.x - p.b * 15, p.z + p.a * 15)); } if (!K.stick) { d.p = 'sit'; Object.assign(d, World3.near(d.x, d.z, World3.swim)); } } K.draw(); }
  // he sits on it by himself: one hop, and he swings higher and higher with his ears in the wind
  function swingAlone(dt) {
    if (!here() || K.stick || K.busy !== 'swing') { off(); return; } if (sw.look !== undefined) { K.face_(sw.look); if (Math.abs(Math.sin((c.yaw - sw.look) / 2)) < .02 && sw.you) sw.look = undefined; }
    if (!sw.dog) return; const p = hang(sw.t), face = c.yaw - p.s * p.see * Math.PI / 2, seat_ = a => { const o = ROPE * Math.sin(a) * p.s; return [p.x + p.a * o, TOP - ROPE * Math.cos(a) + 1, p.z + p.b * o]; };
    if (!sw.you) { sw.hop ??= { t: K.t, x: d.x, z: d.z }; const f = Math.min(1, (K.t - sw.hop.t) / .45), [x, y, z] = seat_(0); d.x = sw.hop.x + (x - sw.hop.x) * f; d.z = sw.hop.z + (z - sw.hop.z) * f; d.y = y * f + Math.sin(f * Math.PI) * 13; d.p = 'jump'; d.h = face; if (f < 1) return; sw.you = 1; sw.on = 1; sw.t0 = K.t; sw.v = -1; push(); }
    const v0 = sw.v; sw.v -= 8.6 * Math.sin(sw.a) * dt; sw.a += sw.v * dt; if (v0 > 0 && sw.v <= 0 || v0 < 0 && sw.v >= 0) { sw.n++; if (Math.abs(sw.a) < .62) sw.v += Math.sign(sw.v - v0) * .26; push(); if (sw.n % 7 === 0) hearts_(d); }
    [d.x, d.y, d.z] = seat_(sw.a); d.h = face; d.p = Math.abs(sw.v) > 1.3 && sw.v > 0 ? 'jump' : 'sit'; if (sw.until && K.t - sw.t0 > sw.until && Math.abs(sw.a) < .2) off();
  }
  function swingTick(dt, u) {
    if (!here() || K.stick || K.busy !== 'swing') { off(); return false; } if (sw.look !== undefined) { K.face_(sw.look); if (Math.abs(Math.sin((c.yaw - sw.look) / 2)) < .02 && sw.on) sw.look = undefined; }   // you look at the swing from the side. After that the camera is yours
    const p = hang(sw.t), face = c.yaw - p.s * p.see * Math.PI / 2;
    if (!sw.you) { if (walk(dt, u, { x: p.x - p.b * 8, z: p.z + p.a * 8 }, 95)) sw.you = 1; u.h = sw.you ? face : u.h; return true; }
    if (!sw.on) { if (!sw.dog) { u.sit = 1; seat(u, p, face); return true; } sw.on = 1; sw.t0 = K.t; sw.v = -.62; push(); }
    // a pendulum. At the top of the way back he gives it a push, so it goes higher and higher, up to a point
    const w2 = 8.6, v0 = sw.v; sw.v -= w2 * Math.sin(sw.a) * dt; sw.a += sw.v * dt; if (v0 > 0 && sw.v <= 0) { sw.n++; if (sw.a < .4) sw.v -= .24; push(); if (sw.n % 4 === 0) hearts_(u); }
    u.sit = 1; seat(u, p, face); const x = ROPE * Math.sin(sw.a), near = Math.max(26, x + 19), k = Math.min(1, dt * 14), f = sw.hit && K.t - sw.hit < .34; const o = p.s * near; d.x += (p.x + p.a * o - d.x) * k; d.z += (p.z + p.b * o - d.z) * k; d.h = face; d.y = 0; d.p = f ? 'jump' : sw.v > 0 ? 'stand' : Math.floor(K.t * 5) % 2 && near > 26.5 ? 'walk1' : 'stand';
    if (sw.until && K.t - sw.t0 > sw.until && Math.abs(sw.a) < .3) { off(); return false; } return true;
  }
  const push = () => { sw.hit = K.t; if (S.sound !== false && S.tab === 'dog' && !sw.until) beep(150 + r(0, 25), .07, 'triangle', .03); }, seat = (u, p, face) => { const o = ROPE * Math.sin(sw.a) * p.s, q = ATLAS.r[`p-${Home.person().who}-seat-side`]; u.x = p.x + p.a * o; u.z = p.z + p.b * o; u.h = face; u.y = TOP - ROPE * Math.cos(sw.a) + 3 - (q ? q[3] - Math.round((q[3] - 5) * .77) : 9); u.walk = 0; };
  // ropes and seat, as flat pieces that hang from the branch
  function ropes(F) {
    for (const t of oaks()) { if (Math.hypot(t.x - c.x, t.z - c.z) > 900 / Math.min(1, c.m)) continue; const p = hang(t), ride = sw && sw.t === t && sw.you, a = ride ? sw.a : calm() ? 0 : Math.sin(K.t * .9 + t.x) * .06, o = ROPE * Math.sin(a) * (ride ? p.s : 1), y = TOP - ROPE * Math.cos(a), id = t.id, e = { rep: 1, two: 1, thing: 1, peek: ride ? 0 : 1, id, part: t.part }, w = ride ? 2.4 : 6.4, lean = Math.hypot(o, TOP - y), piece = (n, x, y_, w_, v, z = 0, h = 1, k = 0) => F.push({ n, o: [p.x + p.a * x - p.b * z, y_, p.z + p.b * x + p.a * z], u: [p.a * w_ * h, k * w_, p.b * w_ * h], v, ...e }), yy = (t.y || 0);
      for (const k of [-w, w]) piece('swrope', o + (ride ? k * .6 + (X.person ? -5 : 1) * p.s : k) - 1, y + yy, 2, [-p.a * o, TOP - y, -p.b * o], ride ? k < 0 ? -2 : 2 : .5, (TOP - y) / lean, o / lean); piece(ride ? 'swseat2' : 'swseat', o - (ride ? 4.5 : 10), y + yy - 1, ride ? 9 : 20, [0, 4, 0], 1); }
  }

  /* ---------- you, on your own feet ---------- */
  function walk(dt, u, p, sp = 80) { const l = dist(u, p); if (l < 3) { u.walk = 0; return true; } let g = p; if (!World3.sight(u, p)) { if (!u.r2 || K.t > u.rt2) { u.r2 = World3.route(u, p, false); u.rt2 = K.t + .6; } while (u.r2.length > 1 && dist(u.r2[0], u) < 5) u.r2.shift(); g = u.r2[0]; if (u.r2.length === 1 && dist(g, u) < 3) { u.walk = 0; return true; } } const gx = g.x - u.x, gz = g.z - u.z, m = Math.hypot(gx, gz) || 1, s = Math.min(m, sp * dt); u.x += gx / m * s; u.z += gz / m * s; u.walk = 1; const a = Math.atan2(gx, -gz) - u.h; u.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); return false; }
  X.you = (dt, u) => {
    if (sw) return swingTick(dt, u); u.sit = null; u.y = 0; if (!here() || K.stick) { own = null; watch = false; return false; }
    // round 32: he goes to look at a tree. You stay where you are and watch, unless you would stand in front of him
    if (window.Acts?.on && Acts.act.a.name.startsWith('near')) watch = true; if (watch) { const [a, b] = right(), x = (u.x - d.x) * a + (u.z - d.z) * b, z = (u.z - d.z) * a - (u.x - d.x) * b; if (Math.hypot(x, z) < 110 && (z < 0 || Math.abs(x) > 24) && (Acts.on || !K.way)) { u.walk = 0; const q = to(u, d) - u.h; u.h += Math.atan2(Math.sin(q), Math.cos(q)) * Math.min(1, dt * 7); return true; } if (!Acts.on) watch = false; }
    if (toss) { u.walk = 0; const q = toss.ph === 'fly' ? toss.b : d, a = to(u, q) - u.h; u.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 8); return true; }
    if (own) { if (K.t > own.till || !act) { own = null; return false; } if (walk(dt, u, own, 62) && own.h !== undefined) { const a = own.h - u.h; u.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 7); } return true; } return false;
  };

  /* ---------- toys outside ---------- */
  // you throw, he runs (or swims) after it and brings it back
  X.toss = (n, self) => {
    const u = K.u || d, own_ = !K.u; if (!here() || K.asleep()) return; K.knows('basket'); K.stop(); off(); own = null; const far = r(130, 200); let p = null; for (let i = 0; i < 14 && !p; i++) { const a = c.yaw + r(-.8, .8) + (i > 6 ? r(-2, 2) : 0), q = { x: d.x + Math.sin(a) * far, z: d.z - Math.cos(a) * far }; if (World3.swim(q.x, q.z) && World3.sight(d, q, World3.swim)) p = q; } p ||= World3.near(d.x + r(-90, 90), d.z + r(-90, 90), World3.swim);
    toss = { n, self, ph: 'fly', t0: K.t, a: { x: u.x, z: u.z }, p, b: { x: u.x, z: u.z, y: own_ ? 13 : 24 }, own: own_ }; if (own_) { d.h = to(d, p); d.p = 'jump'; } act = null; K.busy = 'fetch'; if (!self) st.words = `Go on, ${N()}!`; K.draw(); if (!self) beep(330, .12, 'sine', .05, 520); if (calm()) { Object.assign(toss, { ph: 'back' }); K.later(700, got); }
  };
  function tossTick() {
    const q = toss; if (!here() || K.stick || K.busy !== 'fetch') { toss = null; K.carry = null; if (st.words?.startsWith('Go on')) { st.words = null; K.draw(); } return; } const e = K.t - q.t0;
    if (q.ph === 'fly') { const f = Math.min(1, e / 1.05); q.b.x = q.a.x + (q.p.x - q.a.x) * f; q.b.z = q.a.z + (q.p.z - q.a.z) * f; q.b.y = f < .78 ? 24 * (1 - f / .78) + Math.sin(f / .78 * Math.PI) * 62 : World3.water(q.p.x, q.p.z) ? 0 : Math.sin((f - .78) / .22 * Math.PI) * 11;
      if (e > .3 && !q.run) { q.run = 1; K.go_(World3.route(d, q.p, true), () => { q.ph = 'back'; K.carry = q.n; if (st.words) { st.words = null; K.draw(); } const u = K.u || q.a, l = dist(u, d) || 1, g = World3.near(u.x + (d.x - u.x) / l * 20, u.z + (d.z - u.z) / l * 20); K.go_(World3.route(d, g, true), got, 130); K.busy = 'fetch'; }, 185); K.busy = 'fetch'; } }
  }
  function got() { if (!toss) return; const self = toss.self; toss = null; K.carry = null; K.busy = null; d.p = 'sit'; if (K.u) d.h = to(d, K.u); else d.h = c.yaw + 3.5; hearts_(d); at = K.t + r(6, 9); if (self) return; K.say(K.u ? `${N()} brought it back` : `${N()} caught it`, 2200); K.change({ play: 2 }, 'play'); }   // only a throw of yours counts as play

  /* ---------- in the water ---------- */
  const splash = (n = 9) => { for (let i = 0; i < n; i++) K.bit('pour-w', d.x + r(-11, 11), r(4, 9), d.z + r(-2, 6), r(22, 46), .6); if (S.sound !== false && S.tab === 'dog') beep(190, .18, 'sine', .05, 80); };
  function water(dt) {
    const now = !X.air && (K.out === 2 && K.mode === 'garden' && World3.water(d.x, d.z) || !K.out && K.mode === 'room' && !!World3.tubIn(d.x, d.z)); if (now !== wet) { wet = now; X.swim = now; if (now) { K.knows('swim'); splash(); } else if (!X.air) { splash(5); window.Bath?.soak(); K.later(500, shake); } else { window.Bath?.soak(); K.later(900, shake); } }
    if (!wet) return false; if (!K.way && !K.stick) d.p = Math.floor(K.t * 3) % 2 ? 'walk1' : 'walk2'; if ((K.way || K.stick) && Math.random() < dt * 5) K.bit('pour-w', d.x - Math.sin(d.h) * 10, 3, d.z + Math.cos(d.h) * 10, r(10, 22), .4); return true;
  }
  // out of the water he shakes himself dry
  function shake() { if (wet || !here() || K.stick || K.way || K.busy && K.busy !== 'life' || window.Acts?.on) return; window.Acts?.dry(); const mine = K.busy; K.busy = 'pose'; const h = d.h; for (let i = 0; i < 18; i++) K.later(i * 42, () => { if (K.busy !== 'pose') return; d.p = 'stand'; d.h = h + (i & 1 ? .34 : -.34); if (i % 2) K.bit('pour-w', d.x + r(-13, 13), r(12, 24), d.z + 2, r(8, 26), .5); K.dirty(); }); K.later(800, () => { if (K.busy === 'pose') { K.busy = act && mine || null; d.h = h; } }); }

  /* ---------- left alone ---------- */
  const alone = () => here() && !window.Race?.asks && !calm() && S.setup && st.step === 'free' && !K.stick && !K.held && !st.spot && !st.open && !st.words && !sw && !toss && !window.Pool?.on && !window.NewFun?.on && !Walk.on && !Walk.room && !Edit.on && !Quest.P && !Quest.chase && !Quest.menu && !window.Wild?.hush && !Tour_() && !K.asleep() && $('mini').hidden;
  const end = (s = r(4, 8)) => { act = null; own = null; K.gait = null; d.y = 0; if (K.busy === 'life') K.busy = null; at = K.t + s; if (!wet) d.p = 'sit'; }, go = (p, f, sp = 74, swim) => { K.go_(World3.route(d, p, swim), () => { if (act) f(); }, sp); K.busy = 'life'; }, wait = (s, f) => { const me = act; K.later(s * 1000, () => { if (act === me && me && K.busy === 'life' && here()) f(); }); }, pose = (p, h = d.h) => { d.p = p; d.h = h; };
  const about = (m, n = 14, ok = World3.dry) => { for (let i = 0; i < n; i++) { const a = r(0, 6.28), l = r(m * .5, m), p = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l }; if (ok(p.x, p.z) && World3.sight(d, p, ok)) return p; } return null; };
  let seen_ = null; const LIFE = {
    sniff: () => { let n = 0; const on_ = () => { const p = about(72); if (!p || n++ > 2) return end(); go(p, () => { pose('bow'); let i = 0; const s = () => { if (++i > 4) return on_(); d.h += i % 2 ? .3 : -.3; K.dirty(); wait(.32, s); }; s(); }, 52); }; on_(); return true; },
    pat: () => { const u = K.u; if (!u) return false; const p = World3.near(d.x + right()[0] * 17, d.z + right()[1] * 17); own = { ...p, h: to(p, d), till: K.t + 7 }; pose('sit', to(d, p)); wait(1.6, () => { hearts_(d); pose('bow'); wait(1, () => { hearts_(d); pose('jump'); wait(.8, () => { hearts_(d); pose('sit'); wait(1.4, () => end()); }); }); }); return true; },
    run: () => { const P_ = []; for (let i = 0; i < 9; i++) { const a = i / 8 * 6.283 + d.h; P_.push({ x: d.x + (Math.sin(a) - Math.sin(d.h)) * 46, z: d.z - (Math.cos(a) - Math.cos(d.h)) * 46 }); } if (!P_.every(p => World3.dry(p.x, p.z))) return false; K.go_([...P_, ...P_.slice(1)], () => { if (!act) return; pose('thirsty', c.yaw + 3.5); wait(1.8, () => end()); }, 150); K.busy = 'life'; return true; },
    butterfly: () => { const p = about(60); if (!p) return false; fly = { ...p, t0: K.t, x0: d.x, z0: d.z }; let n = 0; const on_ = () => { if (!fly || n++ > 3) { fly = null; pose('sit', c.yaw + 3.5); return wait(1.2, () => end()); } go(World3.near(fly.x, fly.z), () => { d.y = 5; pose('jump'); const q = about(64) || p; fly.x = q.x; fly.z = q.z; wait(.35, () => { d.y = 0; pose('stand'); wait(.4, on_); }); }, 96); }; on_(); return true; },
    // he goes to something in the garden: a flower, a bush, a pot, his house. A sniff, a sneeze, and on
    look: () => { const L = World3.movers.filter(q => !q.gone && q.n !== seen_ && ['flowers', 'bush', 'fern', 'pot', 'can', 'shroom', 'rock', 'bench', 'house', 'bin', 'bucket'].includes(q.n) && dist(q, d) < 230 && dist(q, d) > 14).sort(() => Math.random() - .5); for (const q of L.slice(0, 4)) {
      const p = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => ({ x: q.x + a * (q.hard[0] + 13), z: q.z + b * (q.hard[1] + 13) })).filter(p => World3.dry(p.x, p.z)).sort((a, b) => dist(a, d) - dist(b, d))[0]; if (!p) continue; seen_ = q.n; const den = q.n === 'house', green = ['flowers', 'bush', 'fern'].includes(q.n); if (den) p.den = 1;
      go(p, () => { if (den && Math.random() < .6) return LIFE.nap(); let i = 0; const s = () => { if (++i > 6) { if (green && Math.random() < .5) { pose('bow', c.yaw + 3.5); d.y = 2; for (let j = 0; j < 6; j++) K.bit('leafbit', q.x + r(-10, 10), r(10, 22), q.z + 3, r(8, 26), 1); return wait(.35, () => { d.y = 0; pose('sit'); wait(1.2, () => end()); }); } pose('sit', c.yaw + 3.5); return wait(1.6, () => end()); } pose(i % 2 ? 'bow' : 'stand', to(d, q) + (i % 2 ? .16 : -.1)); if (green && i % 2) K.bit('leafbit', q.x + r(-8, 8), r(8, 16), q.z + 3, r(4, 14), .8); K.dirty(); wait(.4, s); }; s(); }, 78); return true; } return false; },
    nap: () => { pose('sleep', 1.9 + c.yaw); K.gait = ['sleep']; K.busy = 'life'; let n = 0; const z = () => { if (n++ > 13) { K.gait = null; pose('bow'); return wait(1, () => end()); } K.bit('z1', d.x - 6, 20, d.z + 2, 12, 1.4); wait(.9, z); }; z(); return true; },
    swim: () => { let p = null; for (let i = 0; i < 40 && !p; i++) { const a = i * .3927, l = 40 + i * 5, q = { x: d.x + Math.sin(a) * l, z: d.z - Math.cos(a) * l }; if (World3.water(q.x, q.z) && World3.swim(q.x, q.z)) p = q; } if (!p) return false; const back = { x: d.x, z: d.z }; let n = 0; const on_ = () => { const q = about(90, 20, (x, z) => World3.water(x, z) && World3.swim(x, z)); if (!q || n++ > 1) { const b = World3.dry(back.x, back.z) ? back : World3.near(d.x, d.z); return go(b, () => wait(1.6, () => end()), 62, true); } go(q, on_, 52, true); }; go(p, on_, 70, true); return true; },
    // a pool in the garden: he takes a run and jumps in. The paddling pool: he hops in (pool.js)
    leap: () => { if (!Course.self(() => end())) return false; return true; },
    pool: () => { const q = World3.pools.filter(q => World3.homeOf(q) < 0).map(q => [Math.hypot(q[1] + q[3] / 2 - d.x, q[2] + q[4] / 2 - d.z), q]).sort((a, b) => a[0] - b[0])[0]; if (!q || q[0] > 420) return false; act = null; at = K.t + 8; return Pool.dive(q[1], 1); },
    paddle: () => { const q = World3.movers.find(q => q.n === 'pool' && !q.gone && dist(q, d) < 330); if (!q) return false; act = null; at = K.t + 8; return Pool.paddle(q, 1); },
    swing: () => { const t = oaks().filter(q => Math.hypot(q.x - d.x, q.z - d.z) < 330).sort((a, b) => dist(a, d) - dist(b, d))[0]; if (!t || !canSwing(t)) return false; act = null; return swing(t, 13); },
    fun_: () => { act = null; at = K.t + 9; return NewFun.self(); },   // a new thing of round 46: the camp fire, the hammock ...
    throw_: () => { const b = World3.movers.find(q => q.n === 'bucket' && !q.gone && dist(q, d) < 330), L = S.own.filter(q => q.startsWith('toy-')); if (!b || !L.length) return false; if (!X.person) { go(World3.near(b.x + 6, b.z + 22), () => { pose('bow', to(d, b)); wait(.7, () => X.toss('t-' + one(L).slice(4), 1)); }); return true; } const p = World3.near(b.x + 6, b.z + 22), me = act; own = { ...p, h: to(p, b), till: K.t + 12 }; pose('sit'); const w = () => { if (act !== me || K.busy !== 'life') return; if (K.u && dist(K.u, p) < 8) return X.toss('t-' + one(L).slice(4), 1); K.later(200, w); }; w(); return true; },
  };
  function life() {
    if (act) { if (!['life', ...(act.k === 'leap' ? ['leap'] : [])].includes(K.busy) || !alone()) { const was = act; act = null; own = null; fly = null; if (K.busy === 'life') K.stop(); K.gait = null; d.y = 0; if (was && !K.stick) at = K.t + 3; } return; }
    if (!alone() || K.busy || K.way) { at = Math.max(at, K.t + 3.5); return; } if (K.t < at) return;
    const L = wet ? ['swim'] : ['leap', 'fun_', 'pool', 'swing', 'paddle', 'throw_', 'swim', ...['look', 'look', 'sniff', 'pat', 'run', 'butterfly', 'nap', ...World3.movers.some(q => !q.gone && dist(q, d) < 230 && q.n !== 'tree') ? [] : ['nap', 'nap']].sort(() => Math.random() - .5)].filter(k => k !== last && (!['leap', 'fun_', 'pool', 'paddle', 'swing', 'throw_', 'swim'].includes(k) || Math.random() < .6)); for (const k of [...L, 'sniff']) { act = { k }; K.busy = 'life'; if (LIFE[k]()) { last = k; return; } act = null; own = null; if (K.busy === 'life') K.busy = null; } at = K.t + 8;
  }

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { let b = was?.(dt); if (water(dt)) b = true; if (toss) { tossTick(); b = true; } if (sw && !X.person) swingAlone(dt); else if (sw && !K.u) sw = null; life(); if (sw || act || fly || !calm() && here() && oaks().some(t => Math.hypot(t.x - c.x, t.z - c.z) < 420)) b = true; return b; }; }
  { const was = X.faces; X.faces = F => { was?.(F); ropes(F); }; }
  { const was = X.things; X.things = T => {
    was?.(T); for (let i = 0; i < T.length; i++) { const q = T[i]; if (q.n === 'oak') T[i] = { ...q, n: 'oak-bare', ...(VOX.at.oak ? { a: ang(q) } : {}) }; }
    if (K.out === 2) for (const q of World3.movers) if (q.n === 'bucket' && !q.gone && Math.hypot(q.x - c.x, q.z - c.z) < 420) S.own.filter(o => o.startsWith('toy-') && !(toss && 't-' + o.slice(4) === toss.n)).slice(0, 5).forEach((o, i) => { const [x, z, y] = [[-5, -3, 12], [5, -4, 12], [6, 3, 10], [-4, 4, 10], [0, 0, 13]][i]; T.push({ n: 't-' + o.slice(4), x: q.x + x, z: q.z + z, y: (K.deep ? y : y + 7) + (q.y || 0), id: q.id, shade: 0, solid: 1, tiny: 1 }); });
    if (wet) { const n = Math.floor(K.t * 2.2) % 2; T.push({ n: n ? 'ripple2' : 'ripple', x: d.x, z: d.z + 1, low: 7, front: 1, shade: 0, solid: 1, star: 1 }); }
    if (toss && toss.ph === 'fly') T.push({ n: toss.n, x: toss.b.x, z: toss.b.z, y: toss.b.y, shade: 4, solid: 1, star: 1 });
    if (fly) { const e = K.t * 2.1; T.push({ n: Math.floor(K.t * 9) % 2 ? 'fly1' : 'fly2', x: fly.x + Math.sin(e) * 9, z: fly.z + Math.cos(e * 1.3) * 7, y: 24 + Math.sin(e * 1.7) * 6, shade: 3, solid: 1, star: 1 }); }
  }; }
  { const was = X.tap; X.tap = i => { if (sw && i !== sw.t.id) { K.stop(); off(); return i === 1 ? true : was?.(i); } if (K.out === 2 && S.tab === 'dog' && S.setup && !Edit.on) { const t = oaks().find(q => q.id === i); if (t) { if (sw) { K.stop(); off(); } else swing(t); return true; } } return was?.(i); }; }
  { const was = X.quiet; X.quiet = () => !!was?.() || !!sw || !!toss; }
  return { swing, off, shake, LIFE, start: k => { act = { k }; K.busy = 'life'; return LIFE[k](); }, get sw() { return sw; }, get toss() { return toss; }, get act() { return act; }, get wet() { return wet; }, soon: () => { at = 0; }, oaks, alone };
})();
