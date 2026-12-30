// Moods (29 Dec 2026, design/wild/moods). Animals show with their body if they want company. Two of three meetings are friendly. Go towards one that is not, and it warns, then it runs after Max till he is out of its ground. Shy ones run away and go on running.
// One brain for everybody: herd.js (cow, sheep: close up and on the planet), wild.js (the husky, the deer: close up) and sea.js (the seal: planet) ask it first, once a picture. Nothing explains it in words.
// Stop or turn away while it warns and nothing happens, as the dog charities teach children (SOURCES.md). Max is never touched and loses nothing.
// Saved: S.adv.md = { n: { cow: 2 } (how often met), b: '001010' (the next moods, 1 = wants to be alone), r: '01' (the last two), l: { 'cow:farm': 1 } (the last mood of that one was bad) }
const Mood = window.Mood = (() => {
  const K = Home.kit, { X, d, c } = K, TAU = Math.PI * 2, r = (a, b) => a + Math.random() * (b - a), cl = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, dist = (a, b) => hyp(a.x - b.x, a.z - b.z), way = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), arc = a => Math.atan2(Math.sin(a), Math.cos(a)), A = () => S.adv || {}, calm = () => K.calm.matches || S.calm, now = () => performance.now() / 1000;
  const beep = (f, l, type, v, to) => (S.tab === 'map' || S.tab === 'dog') && S.sound !== false && MiniGames.api.beep(f, l, type, v, to), rush = (...q) => (S.tab === 'map' || S.tab === 'dog') && S.sound !== false && MiniGames.api.rush?.(...q);
  // how: what it does. near: from here it minds when he comes towards it. area: how far it drives him. half: from the middle to the nose. v: how fast he is driven. still, busy: its warning body; run: the pictures of its run, step: the ground for one of them
  const WHO = {
    cow: { how: 'chase', near: 112, area: 350, half: 25, v: 140, still: 'warn1', busy: 'warn2', run: ['charge1', 'charge2'], step: 15, high: 38, snd: () => { rush(.24, .05, 700, 260, .8); beep(118, .5, 'sawtooth', .02, 84); }, go: () => { beep(140, .6, 'sawtooth', .026, 92); } },
    frost: { how: 'chase', near: 118, area: 370, half: 18, v: 155, still: 'warn', busy: 'warn', run: ['chase1', 'chase2'], step: 14, high: 40, snd: () => { for (let i = 0; i < 9; i++) setTimeout(() => beep(92 + (i & 1) * 16, .06, 'sawtooth', .022, 78), i * 55); }, go: () => { for (let i = 0; i < 3; i++) setTimeout(() => beep(300, .09, 'square', .032, 170), i * 190); } },
    seal: { how: 'chase', near: 100, area: 290, half: 16, v: 125, still: 'seal-warn1', busy: 'seal-warn2', run: ['seal-go1', 'seal-go2'], step: 13, high: 28, snd: () => { for (let i = 0; i < 6; i++) setTimeout(() => beep(150 + (i & 1) * 26, .09, 'sawtooth', .024, 110), i * 75); }, go: () => window.Voice?.seal?.(1) },
    sheep: { how: 'flee', near: 112, half: 18, v: 175, still: 'alert1', busy: 'alert2', run: ['run1', 'run2'], step: 9, high: 36, leash: 520, snd: () => { rush(.12, .03, 1500, 900, .8); beep(120, .05, 'triangle', .04, 70); } },
    deer: { how: 'flee', near: 112, half: 20, v: 235, still: 'alert', busy: 'alert', run: ['leap1', 'leap2'], step: 17, high: 46, leash: 430, snd: () => { rush(.16, .05, 2100, 1100, .9); setTimeout(() => beep(130, .05, 'triangle', .05, 70), 230); } },
  };
  const SEE = 330, HOLD = 60, TIRED = 200, WARN = 1.5;

  /* ---------- the draw ---------- */
  // six meetings: two of them bad, mixed. Never three bad ones one after the other, never the first time he meets a kind, never twice in a row for the same one, never while a quest runs
  const md = () => { if (!S.adv) return { n: {}, b: '', r: '', l: {} }; return S.adv.md ||= { n: {}, b: '', r: '', l: {} }; }, log = [], EN = new Map(); let force = null;
  const bag = () => { const L = [1, 1, 0, 0, 0, 0]; for (let i = 5; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L.join(''); };
  const quest = () => !!(window.Quest?.P || window.Quest?.chase || window.Wild?.Q || Tour_());
  function draw(kind, key) {
    const m = md(); if (force) { const f = force[kind]; if (f !== undefined) { m.l = { ...m.l, [key]: f }; if (!f) delete m.l[key]; return f; } } if (!m.b) m.b = bag();
    const must = !m.n[kind] || m.l[key] || m.r === '11' || quest(); let i = must ? m.b.indexOf('0') : 0, bad = 0; if (i < 0) { m.b += bag(); i = m.b.indexOf('0'); } bad = +m.b[i]; m.b = m.b.slice(0, i) + m.b.slice(i + 1);
    m.r = (m.r + bad).slice(-2); m.l = { ...m.l, [key]: bad }; if (!bad) delete m.l[key]; save(); log.push({ kind, key, bad, must: must ? 1 : 0 }); return bad;
  }
  // a meeting. It begins when he is near enough to see it, and is over when he has been away for a minute. Until then the mood stays. Whoever waits beside it for minutes sees it calm down
  function meet(kind, key, l, who = key) { if (EN.size > 30) for (const [k, q] of EN) if (now() - q.t > HOLD) EN.delete(k);
    let e = EN.get(key); const t = now(); if (e && (t - e.t > HOLD || l > SEE * 6)) { if (e.met) { const m = md(); m.n = { ...m.n, [kind]: (m.n[kind] || 0) + 1 }; save(); } EN.delete(key); e = null; }
    if (l < SEE) { if (!e) { e = { kind, key, bad: draw(kind, who), t0: t, st: 'stiff', hot: 0, warn: 0, next: 0 }; EN.set(key, e); } e.t = t; if (l < 130) { if (!e.met) { const m = md(); if (!m.n[kind]) { m.n = { ...m.n, [kind]: 1 }; save(); } } e.met = 1; } if (e.bad && t - e.t0 > TIRED && l > 90 && !C) { e.bad = 0; e.eased = 1; } }
    return e || null;
  }
  // he goes towards it: he moves, and his line leads to it, not past it. l in its own steps
  const towards = (a, M, half, s) => { if (!(M.v > 16)) return false; const l = dist(a, M) / s, g = Math.abs(arc(way(M, a) - M.h)); return g < 1.15 && l * Math.sin(Math.min(g, TAU / 4)) < half + 15 || l < half + 8 && g < 1.4; };

  /* ---------- the chase: Max is driven ---------- */
  // C: { e, a, o, P: the way he takes, i, v, t, max, app, ...}. Whatever goes wrong, it is over after `hard` seconds by the clock, and touch works again
  let C = null; const fingers = new Map(), dead = new Set(), keys = new Set();
  let touched = -99;   // when you last put a finger on the world
  const blocked = () => C && performance.now() < C.hard, world = e => e.target?.closest?.('canvas,#names,#room') || e.target?.tagName === 'CANVAS';
  for (const k of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) addEventListener(k, e => {
    if (e.mood_) return; const id = e.pointerId; if (k === 'pointerdown') { dead.delete(id); if (!world(e)) return; if (!blocked()) touched = now(); if (blocked()) { dead.add(id); e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); return; } fingers.set(id, e.target); return; }
    if (dead.has(id)) { e.stopImmediatePropagation(); if (k !== 'pointermove') dead.delete(id); return; } if (k !== 'pointermove') fingers.delete(id);
  }, { capture: true, passive: false });
  addEventListener('wheel', e => { if (blocked() && world(e)) { e.stopImmediatePropagation(); e.preventDefault(); } }, { capture: true, passive: false });
  addEventListener('keydown', e => { if (!/^Arrow/.test(e.key)) return; if (blocked()) { e.stopImmediatePropagation(); e.preventDefault(); } else keys.add(e.key); }, true); addEventListener('keyup', e => keys.delete(e.key), true);
  // the finger that is still down lets go of the world. It works again when it comes down anew
  function letGo() { for (const [id, el] of fingers) { const e = new PointerEvent('pointercancel', { pointerId: id, bubbles: true }); e.mood_ = 1; el.dispatchEvent(e); dead.add(id); } fingers.clear(); for (const k of keys) document.body.dispatchEvent(new KeyboardEvent('keyup', { key: k, bubbles: true })); keys.clear(); }
  const G_ = () => window.Planet?.G;

  // where to: a place at the edge of its ground, away from it, that he can reach on dry land
  function exitApp(a, o) {
    const h0 = dist(a, d) > 6 ? way(a, d) : d.h + Math.PI, clean = P => { let p = d, n = 0; for (const q of P) { n += hyp(q.x - p.x, q.z - p.z); p = q; } return n; }; let best = null, tries = 0;
    for (const R of [o.area, o.area * .75, o.area * .52]) { const L = [];
      for (const w of [0, .3, -.3, .65, -.65, 1, -1, 1.4, -1.4, 1.9, -1.9, 2.5, -2.5]) { const p = { x: a.x + Math.sin(h0 + w) * R, z: a.z - Math.cos(h0 + w) * R }; if (!World3.dry(p.x, p.z) || World3.inside(p.x, p.z) || !World3.dry(p.x + 14, p.z) || !World3.dry(p.x - 14, p.z)) continue; L.push([p, Math.abs(w)]); }
      for (const [p, w] of L) if (World3.sight(d, p) && (w < 1.2 || pass(d, p, a) > o.half + 8)) { const v = w * 60; if (!best || v < best.v) best = { v, P: [p] }; } if (best) break;
      for (const [p, w] of L) { if (tries++ > 6) break; const P = World3.route(d, p, false), e = P[P.length - 1], n = clean(P); if (hyp(e.x - p.x, e.z - p.z) > 12 || n > R * 1.9 || P.some((q, i) => !World3.sight(i ? P[i - 1] : d, q)) || P.some((q, i) => pass(i ? P[i - 1] : d, q, a) < (i ? o.half + 8 : 0) && i)) continue; const v = w * 60 + n * .5; if (!best || v < best.v) best = { v, P }; } if (best) break;
    } return best && { P: best.P, len: clean(best.P) };
  }
  const pass = (p, q, a) => { const x = q.x - p.x, z = q.z - p.z, l = x * x + z * z || 1, u = cl(((a.x - p.x) * x + (a.z - p.z) * z) / l, 0, 1); return hyp(p.x + x * u - a.x, p.z + z * u - a.z); };
  function exitPlanet(a, M, o, s) {
    const G = G_(), g = a.g, H = Herd.kit, h0 = dist(a, M) > 4 ? way(a, M) : (M.h || 0) + Math.PI, wet0 = G.wetAt(G.dog.d); let best = null;
    for (const w of [0, .3, -.3, .65, -.65, 1, -1, 1.4, -1.4, 1.9, -1.9]) { const p = { x: a.x + Math.sin(h0 + w) * o.area * s, z: a.z - Math.cos(h0 + w) * o.area * s }; let bad = 0; for (let i = 1; i <= 8; i++) { const v = H.dirOf(g, M.x + (p.x - M.x) * i / 8, M.z + (p.z - M.z) * i / 8); if (G.wetAt(v) && !wet0) bad += 1; if (G.clear(v, 1)) bad += .5; } const v = Math.abs(w) * 1.1 + bad; if (!best || v < best.v) best = { v, p }; }
    return { P: [best.p], len: dist(M, best.p) / s };
  }
  function chase(e, a, o, M, s, app) {
    const q = app ? exitApp(a, o) : exitPlanet(a, M, o, s); if (!q) { e.st = 'stiff'; e.hot = 0; e.no = now() + 1.6; o.go(); return false; }
    letGo(); window.Mates?.stop?.(); window.Mates?.loose?.(); const slow = calm(), v = slow ? 100 : cl(q.len / 2.6, o.v, o.v * 1.5), secs = Math.min(slow ? 5 : 4, q.len / v + .9);
    C = { e, a, o, app, s, P: q.P, i: 0, v, t: 0, max: secs, hard: performance.now() + (secs + 1.5) * 1e3, trail: [{ x: a.x, z: a.z }, { x: M.x, z: M.z }], vx: 0, vz: 0, home: { x: a.x, z: a.z, h: a.h }, w: 0, best: 1e9, stall: 0, puff: 0 }; e.st = 'chase'; e.runs = (e.runs || 0) + 1; o.go();
    if (app) { K.stop(); K.busy = 'leap'; X.leap = 0; Emo.say(d, ['bang'], { high: 34, stay: .8 }); } else { const G = G_(); G.st.fly = null; G.st.spin = false; G.act?.stop?.(); G.hand.p.clear(); G.hand.n = 0; G.bit('star', 0, 30, 0, 12, .6); } K.draw(); return true;
  }
  // over: control is back at once. The animal stands, says one more word and goes home
  function over(why) {
    if (!C) return; const q = C; C = null; q.e.st = 'after'; q.e.at = 0; q.e.hot = 0; q.e.why = why; q.e.no = now() + .5; if (q.app) { if (K.busy === 'leap') K.busy = null; d.y = 0; if (!K.stick) d.p = 'stand'; Acts.land?.(); K.idleAt = K.t + 5; if (why === 'out') { Emo.say(d, ['drop'], { high: 34, stay: 1.1 }); d.look_ = { a: q.a, t: K.t + 1.6 }; } if (!World3.dry(d.x, d.z)) Object.assign(d, World3.near(d.x, d.z)); } else { const G = G_(); if (G) { G.st.vx = G.st.vy = 0; if (why === 'out') G.bit('drop', 7, 26, 0, 12, .9); } } K.dirty(); K.draw();
  }
  // behind him on the same way he took, so it never runs through a house. gap: how far behind
  function follow(q, M, dt) {
    const T = q.trail, l0 = T[T.length - 1]; if (hyp(M.x - l0.x, M.z - l0.z) > 4 * q.s) T.push({ x: M.x, z: M.z }); let left = 0, p = q.a; for (const w of T.slice(1).concat({ x: M.x, z: M.z })) { left += hyp(w.x - p.x, w.z - p.z); p = w; } left /= q.s;
    const gap = q.o.half + 29 + 4 * Math.sin(q.t * 5), end = q.i >= q.P.length ? 1 : 0; const mv = q.lm ? hyp(M.x - q.lm.x, M.z - q.lm.z) / q.s / Math.max(dt, .004) : q.v; q.lm = { x: M.x, z: M.z }; q.mv = (q.mv ?? mv) + (Math.min(mv, 400) - (q.mv ?? mv)) * .3; let go = (end ? cl((left - gap) * 2, 0, q.v * .3) : left < gap - 4 ? 0 : cl((left - gap) * 6 + q.mv, 0, q.v * 1.6)) * dt * q.s, was = { x: q.a.x, z: q.a.z };
    while (go > 0 && T.length > 1) { const w = T[1], l = dist(q.a, w); if (l <= go) { q.a.x = w.x; q.a.z = w.z; go -= l; T.shift(); } else { q.a.x += (w.x - q.a.x) / l * go; q.a.z += (w.z - q.a.z) / l * go; go = 0; } }
    const m = dist(q.a, was); if (m > .01) { const g = arc(way(was, q.a) - q.a.h); q.a.h += g * Math.min(1, dt * 12); } q.w += m / q.s; q.a.p = q.o.run[(q.w / q.o.step | 0) & 1]; q.a.y = calm() ? 0 : (q.w / q.o.step | 0) & 1 ? 0 : 2.5;
  }
  function driveApp(dt) {
    const q = C; q.t += dt; if (K.out !== 2 || K.mode !== 'garden' || X.map || S.tab !== 'dog' || K.gl.on || Edit.on || X.swim) return over('gone'); K.busy = 'leap'; K.idleAt = K.t + 4;
    let go = q.v * Math.min(1, .45 + q.t * 2) * dt; const x0 = d.x, z0 = d.z; while (go > 0 && q.i < q.P.length) { const p = q.P[q.i], l = dist(d, p); if (l <= go) { d.x = p.x; d.z = p.z; go -= l; q.i++; } else { d.x += (p.x - d.x) / l * go; d.z += (p.z - d.z) / l * go; go = 0; } }
    const vx = (d.x - x0) / Math.max(dt, .001), vz = (d.z - z0) / Math.max(dt, .001), m = hyp(vx, vz); q.vx = vx; q.vz = vz; if (m > 5) { d.h += arc(Math.atan2(vx, -vz) - d.h) * Math.min(1, dt * 12); Acts.stride(m, dt); }
    follow(q, d, dt); if (!calm() && (q.puff -= dt) < 0) { q.puff = .16; K.bit('puff2', d.x + r(-4, 4), 2, d.z + 2, 9, .45); K.bit('puff2', q.a.x + r(-5, 5), 2, q.a.z + 2, 9, .45); } K.dirty();
    if (q.i >= q.P.length) over('out'); else if (q.t > q.max) over('late');
  }
  function drivePlanet(M, dt) {
    const q = C, G = G_(); q.t += dt; if (!K.gl.on || !G || G.st.z > .5 || window.Race?.on || G.dog.ride) return over('gone'); G.hand.p.clear(); G.hand.n = 0; G.hand.tap = null; G.st.fly = null; if (G.act?.now?.()) G.act.stop?.(); const s = q.s, p = q.P[0], l = dist(M, p) / s, e = Herd.kit.dirOf(q.a.g, p.x, p.z).sub(G.dog.d), x = e.dot(G.dog.rt), y = e.dot(G.st.T), m = hyp(x, y) || 1, v = q.v * s / G.R * Math.min(1, .45 + q.t * 2) * (G.dog.wet ? 1 / .55 : 1);
    G.st.vx = x / m * v; G.st.vy = y / m * v; q.vx = M.v || 0; q.vz = 0; if (l < q.best - 5) { q.best = l; q.stall = 0; } else q.stall += dt; follow(q, M, dt); if (!calm() && (q.puff -= dt) < 0) { q.puff = .16; G.bit('puff2', r(-6, 6), 2, 0, 8, .4); }
    if (l < 12 || dist(M, q.home) / s > q.o.area * .97) { q.i = 1; over('out'); } else if (q.t > q.max || q.stall > .6) over(q.stall > .6 ? 'stuck' : 'late');
  }

  /* ---------- one that wants to be left alone ---------- */
  // e: the meeting, L: everybody of the group, M: Max { x, z, v, h }, s: how big it all is, T: how this kind says and moves things. Called once a picture
  function body(a, o, e, t) { a.y = 0; a.p = e.st === 'warn' || (t + (a.ph_ ||= r(0, 6))) % 5.4 < 1.5 ? ((t * 3.4 | 0) & 1 ? o.busy : o.still) : o.still; }
  const turn = (a, h, dt, q = 6) => { a.h += arc(h - a.h) * Math.min(1, dt * q); };
  // the finger is off the screen and he only slides on: that is stopping. While somebody warns he stops at once
  // and when he strolls about by himself nobody is angry with him: only where you send him counts
  const slides = app => app ? !!K.stick?.go || !K.stick && (K.busy === 'life' || !K.way || now() - touched > 15) : !!(G_() && !G_().hand.n && !G_().st.fly);
  const brake = (app, dt) => { const f = Math.exp(-dt * 7); if (app) { const g = K.stick?.go; if (g) { g.x *= f; g.z *= f; } } else { const v = G_().st; v.vx *= f; v.vy *= f; } };
  function mean(e, o, L, M, s, dt, T) {
    const t = now(), stops = slides(T.app); if (stops && e.st === 'warn') brake(T.app, dt); if (C && C.e === e) { for (const a of L) if (a !== C.a) { turn(a, way(a, M), dt); body(a, o, e, t); } return; }
    if (e.st === 'after') { const a = e.lead; e.at += dt; if (!a || !L.includes(a)) { e.st = 'stiff'; return; } if (e.at < 1.1) { turn(a, way(a, M), dt); a.p = o.still; a.y = 0; if (!e.word) { e.word = 1; o.snd(); } } else { const h = e.home, l = dist(a, h) / s; if (l < 5 || e.at > 14 || T.back(a, h, dt)) { e.st = 'stiff'; e.word = 0; } } for (const b of L) if (b !== a) { turn(b, way(b, M), dt); body(b, o, e, t); } if (e.at > 1.1 && L.some(b => dist(b, M) / s < o.near && (towards(b, M, o.half, s) || e.tap?.a === b))) { e.st = 'stiff'; e.word = 0; } return; }
    // the one he goes to
    let a = null, best = 1e9; for (const b of L) { const l = dist(b, M) / s; if (l < best && (towards(b, M, o.half, s) || e.tap?.a === b)) { best = l; a = b; } } if (!a) { for (const b of L) { const l = dist(b, M) / s; if (l < best) { best = l; } } }
    const reach = o.near + cl((M.v || 0) * .32, 0, 120), tap = e.tap && t - e.tap.t < 6, moving = M.v > 16, on = a && best < reach && (towards(a, M, o.half, s) && !stops || tap && !moving); if (on) { e.hot += dt; e.lead = a; } else e.hot = Math.max(0, e.hot - dt * 3); if (e.tap && (t - e.tap.t > 6 || moving && !on && !stops && t - e.tap.t > 1)) e.tap = null;
    if (e.st === 'stiff' && on && e.hot > .1 && !(e.no > t)) { e.st = 'warn'; e.warn = 0; e.cool = 0; o.snd(); T.say(a, 'bang'); T.dust(a); }
    else if (e.st === 'warn') { const w = e.lead; if (on) { e.cool = 0; e.warn += dt; const l = dist(w, M) / s; if (e.warn > WARN || l < o.half + 24 && e.warn > .5 || l < o.half + 9) { e.home = { x: w.x, z: w.z }; e.tap = null; if (o.how === 'chase') chase(e, w, o, M, s, T.app); } } else if ((e.cool += dt) > .45) { e.st = 'stiff'; e.warn = 0; } }
    for (const b of L) { turn(b, way(b, M), dt); body(b, o, e, t); if (e.st === 'warn' && b === e.lead && Math.random() < dt * 5) T.dust(b); } if (t > e.next) { if (e.next && best < 200 && e.st === 'stiff') o.snd(); e.next = t + r(5, 9); }
  }
  // shy ones: they stand and stare. When he comes towards them they are off, and they go on as long as he follows
  function shy(e, o, L, M, s, dt, T) {
    const t = now(); const stroll = T.app && !K.stick && K.busy === 'life'; let near = 1e9, on = false; for (const b of L) { const l = dist(b, M) / s; if (l < near) near = l; if (l < o.near + cl((M.v || 0) * .16, 0, 50) && towards(b, M, o.half + 8, s) && !stroll) on = true; } const tap = e.tap && t - e.tap.t < .3; e.hot = on ? e.hot + dt : Math.max(0, e.hot - dt * 3);
    if (e.st !== 'flee' && (e.hot > .12 || tap && near < o.near || near < o.half + 16)) { e.st = 'flee'; e.runs = (e.runs || 0) + 1; o.snd(); let i = 0; for (const b of L) { b.to_ = null; b.go_ = i++ * .05; } const b = L.reduce((p, q) => dist(p, M) < dist(q, M) ? p : q); T.say(b, 'scared'); }
    if (e.st === 'flee') { let run = 0; for (const b of L) { if ((b.go_ -= dt) > 0) { run++; continue; } const l = dist(b, M) / s; if (!b.to_ || b.late < t) { if (b.to_ && l > o.near * 1.15 || b.to_ === undefined) { b.to_ = undefined; continue; } b.to_ = away(b, L, o, M, s, T); b.late = t + 4; if (!b.to_) { b.to_ = undefined; continue; } } run++; const v = cl((M.v || 0) * 1.12, o.v, 470) * (l > 260 ? .8 : l < 85 ? 1.5 : 1), k = (turn(b, way(b, b.to_), dt, 16), T.run(b, b.to_, v, dt)); if (k) b.to_ = dist(b, M) / s < o.near * 1.1 && M.v > 16 ? null : undefined; }
      if (!run) { e.st = 'stiff'; e.hot = 0; } for (const b of L) if (b.to_ === undefined) { turn(b, way(b, M), dt); body(b, o, e, t); if (dist(b, M) / s < o.near * .9 && M.v > 16 && towards(b, M, o.half + 8, s)) b.to_ = null; } return; }
    for (const b of L) { turn(b, way(b, M), dt); body(b, o, e, t); } if (t > e.next) { if (e.next && near < 210) T.say(L[0], 'eyes'); e.next = t + r(6, 10); }
  }
  // a good place to run to: far from him, not past him, on its own ground. Sharp turns are better than a corner
  function away(b, L, o, M, s, T) { let best = null; const c0 = T.mid(b); for (let i = 0; i < 30; i++) { const h = way(M, b) + (i ? r(-1, 1) * Math.min(3.1, .3 + i * .1) : 0), l = r(150, 290) * s, p = { x: b.x + Math.sin(h) * l, z: b.z - Math.cos(h) * l }; if (dist(p, c0) > o.leash * s || !T.ok(b, p)) continue; const v = dist(p, M) / s - (pass(b, p, M) / s < Math.min(66, dist(b, M) / s - 4) ? 320 : 0) - L.reduce((n, q) => n + (q !== b && q.to_ && dist(q.to_, p) < 44 * s ? 60 : 0), 0) - Math.abs(arc(h - way(M, b))) * 22; if (!best || v > best.v) best = { v, p }; } return best?.p || null; }

  /* ---------- the kinds ---------- */
  const hold = a => { if (a.md_) return; a.md_ = 1; a.run = null; a.go = a.to = a.hop = null; a.mood = null; a.with = 0; a.slot = undefined; a.wait = 0; a.perch = 0; a.act = 'mood'; a.dodge = null; }, free = a => { if (!a.md_) return; a.md_ = 0; a.act = ''; a.p = 'stand'; a.y = 0; a.wait = .3; a.run = null; a.to_ = undefined; };
  // cow and sheep. Called by herd.js for every animal; the first one of a group thinks for all of them
  function herd(a, dt, max, E) {
    const o = WHO[a.k], g = a.g; if (!o) return false; const s = E.s(), key = a.k + ':' + (g.app ? g.place : (g.mdk ||= g.o ? g.o.toArray().map(v => v.toFixed(2)).join() : '')); if (C && C.a.g === g && max.x > 1e6) { over('gone'); }
    if (g.L[0] === a) { let l = 1e9; for (const b of g.L) l = Math.min(l, dist(b, max) / s); const gone = max.x > 1e6 || max.ride || max.wet && !(C && C.a.g === g); g.md = window.Bees && a.o.brain ? null : gone ? EN.has(key) ? EN.get(key) : null : meet(a.k, key, l); g.mdOn = !!g.md?.bad && !gone && l < SEE * 1.1; if (gone && g.md && now() - g.md.t > HOLD) { meet(a.k, key, 1e9); g.md = null; }
      if (g.mdOn) { for (const b of g.L) hold(b); const H = Herd.kit, app = !!g.app && !K.gl.on, T = { app, say: (b, n) => E.say(b, [n], 1), dust: b => { if (calm()) return; const x = b.x + Math.sin(b.h) * 12, z = b.z - Math.cos(b.h) * 12; if (app) { K.bit('puff2', x, 2, z, 9, .5); K.dirty(); } }, back: (b, h, dt) => H.stride(b, h, b.o.trot * 1.3, dt, 1) !== 0, mid: b => ({ x: g.x, z: g.z }), ok: (b, p) => H.clearWay(b, p, 1), run: (b, p, v, dt) => { const q = H.stride(b, p, v, dt, 1); b.w_ = (b.w_ || 0) + v * dt; b.p = o.run[(b.w_ / o.step | 0) & 1]; b.y = calm() ? 0 : (b.w_ / o.step | 0) & 1 ? 0 : 3; return q; } }; (o.how === 'chase' ? mean : shy)(g.md, o, g.L, max, s, dt, T); if (app) K.dirty(); }
      else for (const b of g.L) free(b); }
    return !!a.md_;
  }
  // the dogs and the deer of the app (wild.js). A dog that is your friend is always friendly
  const MA = { x: 0, z: 0, v: 0, h: 0 }; let lx = d.x, lz = d.z; function feel(dt) { const x = d.x - lx, z = d.z - lz, v = hyp(x, z) / Math.max(dt, .001); lx = d.x; lz = d.z; if (v > 6 && v < 900) MA.h = Math.atan2(x, -z); if (v < 900) MA.v += (v - MA.v) * Math.min(1, dt * 9); else MA.v = 0; MA.x = d.x; MA.z = d.z; }
  function wild(a, dt, kind, off, mid, move) {
    const o = WHO[kind]; if (!o || off) { if (a.mdOn) { a.mdOn = 0; a.p = 'stand'; a.y = 0; } return false; } const l = dist(a, d), e = meet(kind, kind, l); a.mdOn = !!e?.bad && l < SEE * 1.3 && !X.swim; if (C && C.a === a && X.swim) over('gone'); if (!a.mdOn) { if (a.mdWas) { a.mdWas = 0; a.p = 'stand'; a.y = 0; a.to = null; a.to_ = undefined; } return false; } if (!a.mdWas) { a.mdWas = 1; a.to = null; a.hop = undefined; a.fun = 0; a.y = 0; }
    const run = (b, p, v, dt, R) => { const k = move(b, p, v, dt); b.w_ = (b.w_ || 0) + v * dt; if (R) { b.p = R[(b.w_ / o.step | 0) & 1]; b.y = calm() ? 0 : (b.w_ / o.step | 0) & 1 ? 0 : 4; } return k; };
    (o.how === 'chase' ? mean : shy)(e, o, [a], MA, 1, dt, { app: true, say: (b, n) => Emo.say(b, [n], { high: o.high, stay: 1 }), dust: b => { if (!calm()) K.bit('puff2', b.x + Math.sin(b.h) * 9, 2, b.z - Math.cos(b.h) * 9, 9, .5); }, back: (b, h, dt) => run(b, h, 95, dt), mid: () => mid, ok: (b, p) => World3.dry(p.x, p.z) && !World3.inside(p.x, p.z) && World3.sight(b, p), run: (b, p, v, dt) => run(b, p, v, dt, o.run) }); K.dirty(); return true;
  }
  let ids = 0, signs_ = null; const signs = s => { const a = signs_, q = a?.sign, u = q ? now() - q.t : 9, G = G_(); if (!G || u > 1.4) return []; return [{ n: 'em-' + q.n, d: a.d, h: G.heightAt(a.d) + (30 + (a.y || 0) + (calm() ? 0 : u < .1 ? -3 : u < .18 ? 2 : 0) + Math.max(0, u - .95) * 26) * s, size: s * Math.max(1, Math.min(2.6, 1.3 / (s * G.px()))), flip: 0, shade: 0 }]; };
  // the seal, on the ice of the planet. It gets a flat piece of ground of its own, like a herd has
  function seal(a, dt, near) {
    const G = G_(), H = Herd.kit, o = WHO.seal; if (!G || !H) return false; a.id_ ||= 'seal' + ++ids; if (!a.g) { a.g = { x: 0, z: 0 }; H.frame(a.g, a.d.clone()); a.x = a.z = 0; a.h = 0; } if (a.md_ !== 1) { const p = H.flatOf(a.g, a.d); a.x = p.x; a.z = p.z; } const M = H.max(a.g), s = H.size(); if (C && C.a === a && !M) { over('gone'); return true; } const l = M ? dist(a, M) / s : 1e9, gone = !M || M.ride, e = gone ? EN.get(a.id_) || null : meet('seal', a.id_, l, 'seal');
    if (!e?.bad || gone || l > SEE * 1.1) { if (a.md_) { a.md_ = 0; a.y = 0; } return false; } a.md_ = 1; a.k_ = 'seal'; a.life = Math.max(a.life, a.t + 3); mean(e, o, [a], M, s, dt, { app: false, say: (b, n) => { b.sign = { n, t: now() }; signs_ = b; }, dust: () => {}, back: (b, h, dt) => { const q = dist(b, h), v = Math.min(q, 62 * s * dt); if (q < 3 * s) return true; b.x += (h.x - b.x) / q * v; b.z += (h.z - b.z) / q * v; b.w_ = (b.w_ || 0) + v / s; b.h = way(b, h); b.p = 'seal-go' + (1 + ((b.w_ / 9 | 0) & 1)); b.y = (b.w_ / 9 | 0) & 1 ? 0 : 2; return false; } });
    a.d.copy(H.dirOf(a.g, a.x, a.z)); const east = Math.sin(a.h), north = Math.cos(a.h), rt = G.dog.rt; if (Math.abs(rt.dot(a.g.e) * east + rt.dot(a.g.n) * north) > .12) a.flip = rt.dot(a.g.e) * east + rt.dot(a.g.n) * north > 0; a.pic = a.p; return true;
  }
  // the seal that warns: mouth wide open towards him, up on its flippers. go: it hops along on its belly
  { const C_ = { g: '#8a97a6', G: '#aebac6', d: '#647284', w: '#e6ecef', s: '#bcc8cf', b: '#1c2329', r: '#c9414e', p: '#f08a92', t: '#ffffff' }, g = SEAPICS.grid;
    g('seal-warn1', ['.....ggggg..................', '...ggGGGggg.................', '..ggbbgggggg................', 'bwwwgbgggggg................', 'wwwwwggggggg................', 't.t.trrgggggg...............', '.rrrrrrgggggg...............', 't.tpprwwggggggg.............', 'wwwwwwwwggGGGGgggg..........', '..wwwwwwggGGGGGGGggggg......', '...wwwwwwgggggggggggggggg...', '...wwwwwwwggggggggggggggggg.', '..ddwwwwwwwgggggggggggg..ggg', '.dddsswwwwwwwwwsssggg.....g.', 'dddd.dddssssssss............'], C_);
    g('seal-warn2', ['....ggggg...................', '..ggGGGggg..................', '.ggbbgggggg.................', 'bwwwgbggggg.................', 'wwwwwgggggg.................', 't.t.trggggg.................', '.rrrrrgggggg................', '.rpprrwgggggg...............', 't.tpwwwwgggGGgggg...........', 'wwwwwwwwggGGGGGGGggggg......', 'dd.wwwwwwgggggggggggggggg...', 'dddwwwwwwwggggggggggggggggg.', '.dddwwwwwwwgggggggggggg..ggg', '...sssswwwwwwwwsssggg.....g.', '.......dddssssss............'], C_);
    g('seal-go1', ['...ggggg....................', '.ggGGGggg...................', 'bwwbbggggg..................', 'wwwwgbgggggg................', 't.t.wgggGGGGGggg............', '.rrrwwggGGGGGGGGgggg........', 't.twwwwggggggggggggggggg....', 'wwwwwwwgggggggggggggggggg.gg', '..wwwwwwwwggggggggggggggggg.', '.dd.swwwwwwwwwggggggggg..gg.', 'ddd...sssswwwwwwssgg........'], C_);
    g('seal-go2', ['....ggggg...................', '..ggGGGggg......gggg........', '.bwwbbggggg..ggggGGggg......', '.wwwwgbgggggggGGGGGGggg.....', '.t.t.wggggGGGGGGGGggggggg.g.', '..rrrwwgggggggggggggggggggg.', '.t.twwwwggggggggggggg...ggg.', '.wwwwwwwwwggggggggg.........', '...wwwwwwwwwwwwsss..........', '..dddsswwwwwss..............', '.dddd.......................'], C_); }

  /* ---------- in the app ---------- */
  const is = a => !!(a && (a.md_ && a.k_ !== 'none' || a.mdOn)), of = a => a.id_ ? EN.get(a.id_) : a.g?.md || EN.get(a.k);
  // a tap on one that wants to be alone: he goes there, as on every tap. No Play, no Snack, no hello
  function tapped(a, planet) {
    if (!is(a)) return false; if (C) return true; window.Mates?.loose?.(); const e = of(a), o = WHO[a.k_ || a.k]; if (e) { e.tap = { a, t: now() }; } if (!planet) { const l = dist(a, d); if (l > o.half + 34) { const m = (o.half + 14) / l, p = World3.near(a.x + (d.x - a.x) * m, a.z + (d.z - a.z) * m); K.walkTo(p); } return true; }
    const G = G_(), v = a.d || a.v, s = G.dog.sz, l = v.distanceTo(G.dog.d) * G.R / s; const to = o.half + (o.how === 'chase' ? 58 : 14); if (l > to + 20 && G.st.z < .42) { const q = G.dog.d.clone().lerp(v, 1 - to / l).normalize(); G.fly([Math.asin(cl(q.y, -1, 1)) * 180 / Math.PI, Math.atan2(q.x, q.z) * 180 / Math.PI, G.st.z]); } return true;
  }
  { const was = X.tap; X.tap = (i, q) => { if (C) return true; let a = null; if (i >= 9700 && i < 9790) a = Herd.herds.filter(g => g.app).flatMap(g => g.L)[i - 9700]; else if (i === 952) a = Wild.wild; else if (i >= 930 && i < 940) a = Wild.dogs[i - 930]; return a && tapped(a) ? true : was?.(i, q); }; }
  let near_ = null;   // the nearest one that wants to be alone. He does not stroll about beside it
  // he looks away from one that warns, when he stands still: that is what calms a dog
  { const was = X.tick; X.tick = dt => { feel(dt); const b = was?.(dt); if (C && (C.app ? K.gl.on || K.out !== 2 : !K.gl.on)) over('gone'); if (C && performance.now() > C.hard) over('clock'); if (C?.app) driveApp(dt); const L = d.look_; if (L) { if (K.t > L.t || K.stick || K.way || K.busy) d.look_ = null; else { turn(d, way(d, L.a), dt, 9); K.dirty(); } } else if (!K.stick && !K.way && !K.busy && MA.v < 5) { if (near_ && dist(near_, d) < 260) K.idleAt = Math.max(K.idleAt, K.t + 1.5); const f = window.Wild?.dogs?.find(a => a.mdOn && dist(a, d) < 190); if (f) { turn(d, way(d, f) + 1.9, dt, 4); K.idleAt = K.t + 3; } } return b || !!C; }; }
  // the camera. Near one that wants to be alone it goes a little further off and a little to its side, slowly, so you see its body before he is there. In a chase he is in the middle of the screen
  { const was = X.cam; let far = 0, side = 0, last = 0, seen = null; X.cam = w => { const q = was?.(w), t = now(), dt = cl(t - last, 0, .05); last = t; if (q || K.mode !== 'garden' || X.map || S.tab !== 'dog') { far = side = 0; return q; }
    let a = null, l = 300; for (const b of [...(window.Wild?.dogs || []), window.Wild?.wild, ...(window.Herd?.herds || []).filter(g => g.app).flatMap(g => g.L)]) if (b && is(b)) { const v = dist(b, d); if (v < l) { l = v; a = b; } } if (C?.app) a = C.a; near_ = a;
    const yes = a && (C?.app || l < 250), k = Math.min(1, dt * (calm() ? 1.1 : 2.4)); far += ((yes ? 1 : 0) - far) * k; const rx = Math.cos(K.c.yaw), rz = Math.sin(K.c.yaw), to = yes && !C ? cl(((a.x - d.x) * rx + (a.z - d.z) * rz) * .45, -40, 40) : 0; side += (to - side) * (C ? Math.min(1, dt * 7) : k);
    if (far < .004 && Math.abs(side) < .2) { far = side = 0; return q; } w.m *= 1 - .27 * far * cl(w.m, 0, 1); w.x = (w.x ?? d.x) + rx * side; w.z = (w.z ?? d.z) + rz * side; if (C?.app && !calm()) { w.x += C.vx * .2; w.z += C.vz * .2; } K.dirty(); return q; }; }
  setInterval(() => { if (C && performance.now() > C.hard) over('clock'); }, 400);
  // on the planet: sea.js calls this once a picture
  const drive = dt => { if (!C || C.app) return; const M = Herd.kit.max(C.a.g); if (!M) return over('gone'); drivePlanet({ ...M, v: C.mv || C.v }, dt); };
  return { MA, drive, signs, herd, dog: (a, dt, friend, move) => wild(a, dt, a.k, friend || !WHO[a.k], { x: a.o.at[0], z: a.o.at[1] }, move), deer: (a, dt, mid, move) => wild(a, dt, a.k, !WHO[a.k] || !!window.Wild?.Q, mid, move), seal, is, tapped, WHO, log, draw, get force() { return force; }, set force(v) { force = v; }, chase, clear: () => { over('gone'); EN.clear(); }, get on() { return !!C; }, get C() { return C; }, EN, get bag() { return md(); } };
})();
