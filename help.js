// round 47. Every animal needs help once. Give it a snack and you are friends; then it has a small problem, and when you have solved it, it gives you its costume.
// One mission per animal (DEF, at the end). They are made of kinds of play (KIND): find it by its sound, lead a small one home, do what it does, stay in the ring ...
// The same mission works close up in the app and on the planet. Places are counted like in mates.js: x to the right, y away from you, z up, from where he stood when it began. He walks by himself the whole time: nothing here holds the finger.
// The missing duckling and the fox's home were there already (quests.js): they give the costume of the duck and the fox. The bee has its own (mates.js).
// Nothing can be lost: what goes wrong is only done again. The cross at the top ends it.
// Saved: S.adv.helped = { cow: 1 ... }
const Help = window.Help = (() => {
  const K = Home.kit, { X, c, d } = K, TAU = Math.PI * 2, { sin, cos, hypot: hyp, abs, min, max, random } = Math, r = (a, b) => a + random() * (b - a), one = L => L[random() * L.length | 0], cl = (v, a, b) => max(a, min(b, v)), mix = (a, b, u) => a + (b - a) * u, ez = u => u * u * (3 - 2 * u);
  const A = () => S.adv || {}, OLD = { duck: 'duck4', fox: 'foxhome' }, WATER = ['dolphin', 'orca', 'whale', 'turtle', 'fish', 'nessie', 'otter'], SEA = ['dolphin', 'orca', 'whale', 'turtle', 'fish', 'nessie', 'penguin', 'seal', 'crab', 'gull'];
  const TALL = { cow: 40, sheep: 30, goat: 36, deer: 42, whale: 36, orca: 34, dolphin: 28, turtle: 12, crab: 12, gull: 14, seal: 18, penguin: 24, nessie: 30, fish: 10, otter: 16, ...SMALL.TALL };
  const beep = (f, l = .1, type = 'sine', v = .05, to) => S.sound !== false && MiniGames.api.beep(f, l, type, v, to), snd = k => S.sound !== false && MiniGames.api.snd[k](), voice = (v = 1) => window.Voice?.[Q.k]?.(v);
  let Q = null, t = 0;
  const me = { x: 0, y: 0, v: 0, w: 0, h: 0 }, dist = (a, b) => hyp(a.x - b.x, a.y - b.y), planet = () => K.gl.on ? Planet.G : null;

  /* ---------- where things are ---------- */
  const here = () => { if (Q.P) { const m = Q.P.dog.d.dot(Q.st.C); return Q.st.loc(Q.P.dog.d).map(q => q / m); } const x = d.x - Q.st.C.x, z = d.z - Q.st.C.z; return [x * Q.st.cu + z * Q.st.sv, x * Q.st.sv - z * Q.st.cu]; };
  const ok = (x, y, w = Q.wet) => { if (Q.P) { const e = Q.st.dir(x, y); return !!Q.P.wetAt(e) === !!w && !Q.P.clear(e, 1); } const e = Q.st.at(x, y); return w ? World3.water(e.x, e.z) : World3.dry(e.x, e.z); };
  const free = (a, b, w) => { const n = Math.ceil(dist(a, b) / 16); for (let i = 1; i <= n; i++) if (!ok(mix(a.x, b.x, i / n), mix(a.y, b.y, i / n), w)) return false; return true; };
  // a good place, l steps from here, that way (0 is up on the screen). gap: how far from the other things
  function spot(l, a = r(0, TAU), o = {}) {
    const f = o.from || Q.base, w = o.wet ?? Q.wet; for (const g of [1, .55, 0]) for (const m of [1, .84, .68, .52, .36, .22]) for (const q of [0, .4, -.4, .8, -.8, 1.3, -1.3, 1.9, -1.9, 2.5, -2.5, 3.1]) {
      const p = { x: f.x + sin(a + q) * l * m, y: f.y + cos(a + q) * l * m }; if (Q.used.some(u => dist(u, p) < (o.gap ?? 44) * g) || !free(f, p, w)) continue; if (!o.loose) Q.used.push(p); return p; }
    return { x: f.x, y: f.y };
  }
  // the next place of a way: never the same one twice. null: there is no way on from here
  function next_(p, l, a) { for (const w of [0, .7, -.7, 1.4, -1.4, 2.1, -2.1]) { const q = spot(l, a + w, { from: p, gap: 60, loose: 1 }); if (dist(q, p) > l * .5 && !Q.used.some(u => dist(u, q) < 56)) { Q.used.push(q); return [q, a + w]; } } return null; }
  // room for a whole row: pts are [right, up] as you see them. Gives the middle
  function room(l, pts) { const a = up_(), at = (m, [x, y]) => ({ x: m.x + cos(a) * x + sin(a) * y, y: m.y - sin(a) * x + cos(a) * y }); for (const g of [1, .5, 0, 1.6, 2.3, 3]) for (let i = 0; i < 12; i++) { const w = a + (i + 1 >> 1) * (i & 1 ? .52 : -.52), m = { x: Q.base.x + sin(w) * l * g, y: Q.base.y + cos(w) * l * g }; if (pts.every(p => { const e = at(m, p); return ok(e.x, e.y); })) return pts.map(p => at(m, p)); } return pts.map(p => at(Q.base, p)); }
  const spots = (n, l, o) => { const a = r(0, TAU); return Array.from({ length: n }, (_, i) => spot(Array.isArray(l) ? r(...l) : l, a + i / n * TAU + r(-.2, .2), o)); };

  /* ---------- things and animals ---------- */
  const put = (n, p, o = {}) => { const q = { n, x: p.x, y: p.y, z: 0, k: 1, ...o }; Q.things.push(q); return q; }, drop = q => { Q.things = Q.things.filter(e => e !== q); }, flatOn = (n, p, o) => put(n, p, { flat: 1, ...o });
  // a: one more animal. It walks round what is in its way, and is never stuck
  const animal = (kind, p, o = {}) => { const a = { kind, x: p.x, y: p.y, z: 0, h: r(0, 360), leg: 0, k: 1, mv: -9, c: null, an: 1, ...o }; Q.things.push(a); return a; };
  function step(a, p, v, dt, any) {
    const dx = p.x - a.x, dy = p.y - a.y, l = hyp(dx, dy); if (l < 2.5) return true; const s = min(l, v * dt), g = Math.atan2(dx, dy); let w = g; if (!any && a.kind !== 'gull') for (const q of [0, .5, -.5, 1, -1, 1.5, -1.5]) if (ok(a.x + sin(g + q) * (s + 5), a.y + cos(g + q) * (s + 5))) { w = g + q; break; }
    a.x += sin(w) * s; a.y += cos(w) * s; a.h = w * 180 / Math.PI; a.leg = (a.leg || 0) + s; a.mv = t; a.fast = v > 78; return l - s < 2.5;
  }
  const face = (a, q) => { a.h = Math.atan2(q.x - a.x, q.y - a.y) * 180 / Math.PI; };
  // how an animal of the sea looks right now
  const seaLook = (a, k, go) => { const q = t + (a.ph ??= r(0, 6)); a.c = null; if (k === 'dolphin' || k === 'orca') { a.p = `${k}-s${(q * (go ? 9 : 4) | 0) % 6}`; a.c = (k === 'orca' ? -8 : -5) + sin(q * 3) * 2; } else if (k === 'whale') { a.p = `whale-s${(q * 1.7 | 0) % 6}`; a.c = -5 + sin(q * 1.5) * 3; } else if (k === 'turtle') { a.p = q * 1.4 % 1 < .4 ? 'turtle2' : 'turtle'; a.z = -1.4 + sin(q * 1.6) * 1.2; } else if (k === 'nessie') { a.p = 'nessie'; a.z = sin(q * 1.5) * 1.6; } else if (k === 'penguin') a.p = go ? ['penguin-w1', 'penguin-side', 'penguin-w2', 'penguin-side'][q * 8 & 3] : q % 4 < .4 ? 'penguin-front2' : 'penguin-front'; else if (k === 'seal') a.p = go ? q * 5 & 1 ? 'seal' : 'seal2' : q % 5 < .8 ? 'seal-up' : 'seal'; else if (k === 'crab') a.p = q * (go ? 13 : 1.5) & 1 ? 'crab2' : 'crab'; else if (k === 'gull') a.p = a.z > 5 ? ['gull-up', 'gull-mid', 'gull-down', 'gull-mid'][q * 11 & 3] : 'gull'; else if (k === 'fish') a.p = 'shoal' + (1 + (q * 4 & 1)); };
  // what it does when the mission leaves it alone: it stands and looks at him
  function look(a) { const go = t - (a.mv ?? -9) < .12, k = a === Q.B ? Q.k : a.kind; if (SEA.includes(k)) { if (!go) face(a, me); if (!a.own) seaLook(a, k, go); } else if (!a.own) { if (go) a.p = 'go'; else { a.p = 'stand'; if (!a.away) face(a, me); } } }
  const fx = (n, q, z = 20, m = 1, o = {}) => { for (let i = 0; i < m; i++) Q.fx.push({ n, x: q.x + (m > 1 ? r(-13, 13) : 0), y: q.y, z: (q.z || 0) + z + (m > 1 ? r(-4, 6) : 0), vx: m > 1 ? r(-12, 12) : 0, vz: 14, g: 0, t: -i * .07, l: 1.2, ...o }); };
  const say = (a, n) => fx(n, a, (TALL[a === Q.B ? Q.k : a.kind] || 24) * (a.k0 ? 1 : a.k || 1) + 6, 1, { l: 1.5, vz: 9 }), splash = (q, m = 6) => { fx('q-drop', q, 3, m, { vz: 60, g: 170, l: .7 }); window.Voice?.splash?.('s'); }, dust = (q, m = 5) => fx(Q.wet ? 'q-drop' : 'q-dust', q, 2, m, { vz: 36, g: 120, l: .55 }), yes = (q, f = 620) => { beep(f, .1, 'sine', .06, f * 1.5); fx('star', q, 14, 4, { vz: 26, l: .8 }); }, nope = () => beep(260, .16, 'triangle', .06, 170);

  /* ---------- the strip at the top ---------- */
  // goal('Find the bell', the place or a function, 3): the arrow shows where when it is not in the picture
  const goal = (w, at = null, of = 0) => { Q.w = w; Q.at = at; Q.of = of; Q.n = 0; Q.bar = null; }, got = (n = 1) => { Q.n += n; };
  const CSS_ = `#help{position:absolute;left:0;right:0;top:calc(var(--top,0px) + 60px);z-index:8;display:flex;justify-content:center;padding:0 12px;pointer-events:none}#help[hidden]{display:none}
#help .h-box{pointer-events:auto;display:flex;align-items:center;gap:9px;max-width:100%;min-height:54px;padding:3px 3px 9px 12px;background:var(--bg);color:var(--ink);box-shadow:inset 0 -6px 0 var(--lo);clip-path:var(--r2);font:400 20px/21px var(--f)}
#help .h-w{min-width:0}#help .h-w small{display:block;font:400 18px/18px var(--f);color:var(--mut)}#help .h-n{flex:none;font:400 12px/18px var(--p);white-space:nowrap}
#help .h-bar{display:block;width:150px;height:9px;margin-top:5px;background:var(--lo)}#help .h-bar i{display:block;height:9px;background:var(--yes)}
#help .h-ar{flex:none;width:21px;height:21px;background:currentColor;clip-path:polygon(9px 0,12px 0,12px 3px,15px 3px,15px 6px,18px 6px,18px 9px,21px 9px,21px 12px,15px 12px,15px 21px,6px 21px,6px 12px,0 12px,0 9px,3px 9px,3px 6px,6px 6px,6px 3px,9px 3px)}#help .h-ar[hidden]{display:none}
#help .x{flex:none;margin:0 0 -6px 0}
#app:has(#help:not([hidden])) :is(#hint,#mates,#race-pill){visibility:hidden}`;
  let box = null, was_ = ''; function draw() {
    if (!box) { const s = document.createElement('style'); s.textContent = CSS_; document.head.append(s); box = document.createElement('div'); box.id = 'help'; box.hidden = true; box.innerHTML = '<div class="h-box"><i class="h-ar" hidden></i><span class="h-w" role="status"></span><b class="h-n"></b><button class="x" aria-label="Stop helping"></button></div>'; document.getElementById('app').append(box); box.querySelector('.x').addEventListener('click', () => { snd('tap'); stop(); }); for (const k of ['pointerdown', 'touchstart']) box.addEventListener(k, e => e.stopPropagation(), { passive: true }); }
    box.hidden = !Q; if (!Q) { was_ = ''; return; } const bar = Q.bar === null ? '' : `<span class="h-bar"><i style="width:${Math.round(cl(Q.bar, 0, 1) * 25) * 4}%"></i></span>`, w = Q.w + '|' + bar, n = Q.of ? `${min(Q.n, Q.of)}/${Q.of}` : ''; if (w + n === was_) return; was_ = w + n; box.querySelector('.h-w').innerHTML = Q.w + bar; box.querySelector('.h-n').textContent = n;
  }
  // the arrow: only when the place is outside the picture
  function arrow() { const e = box?.querySelector('.h-ar'); if (!e) return; const p = Q && (typeof Q.at === 'function' ? Q.at() : Q.at); let on = false; if (p) { const a = document.getElementById('app'), w = a.clientWidth, h = a.clientHeight; let q; if (Q.P) { const s = Q.P.screen(Q.st.dir(p.x, p.y), 10); q = s.on ? s : { x: -1, y: 0 }; } if (!q || q.x < 12 || q.x > w - 12 || q.y < 90 || q.y > h - 110) { const [rx, ry] = turn(p.x - me.x, p.y - me.y); if (Q.P || abs(rx) > 128 || ry > 210 || ry < -90) { on = true; e.style.transform = `rotate(${Math.round(Math.atan2(rx, ry) / (TAU / 8)) * 45}deg)`; } } } e.hidden = !on; }
  // a way in the mission's own squares -> the way on the screen now (he may have turned since)
  const turn = (x, y) => { let a; if (Q.P) { const T = Q.P.st.T; a = Math.atan2(T.dot(Q.st.rt), T.dot(Q.st.T)); } else a = c.yaw - Math.atan2(Q.st.sv, Q.st.cu); return [x * cos(a) - y * sin(a), x * sin(a) + y * cos(a)]; }, up_ = () => { const [x, y] = turn(0, 1); return -Math.atan2(x, y); };

  /* ---------- the kinds of play ---------- */
  // a script gives back: a number (wait so long) or a function (every moment, until it says true)
  const until = f => dt => f(dt), B = () => Q.B;
  // the animal itself goes there
  function* goes(p, v = 90, any) { const b = B(); if (!b) return; let q = 0; yield dt => (q += dt) > 9 || step(b, p, v, dt, any); }
  // it hops from here to there
  function* hops(b, p, l = .45, high = 18) { const x = b.x, y = b.y; let u = 0; face(b, p); b.own = 1; yield dt => { u = min(1, u + dt / l); b.x = mix(x, p.x, u); b.y = mix(y, p.y, u); b.z = 4 * u * (1 - u) * high; if (!SEA.includes(Q.k)) b.p = u < 1 ? 'hop' : 'stand'; return u >= 1; }; b.z = 0; b.own = 0; }
  // he has it: it floats over his back until there
  const carry = q => { q.held = 1; yes(me); return q; }, bring = (w, q, near = 46) => { goal(w, B() || q); return until(() => dist(me, B() || q) < near); };
  // a small one that follows him. Too fast, and it waits. It is home when it is there
  function* lead(a, w, o = {}) {
    const b = o.to || B(); let sad = 0; goal(w, b); yield dt => {
      const l = dist(a, me), quick = me.v > (o.fast || 190); if (quick && l > 50 && t > sad) { sad = t + 2.4; say(a, 'sad'); } if (l > 26 && !(quick && l > 50)) { const u = 1 - 20 / l; step(a, { x: mix(a.x, me.x, u), y: mix(a.y, me.y, u) }, cl(l * 2.2, 26, o.v || 150), dt, l > 160); }
      Q.at = l > 170 ? a : b; return dist(a, b) < (o.near || 62) && dist(me, b) < 90; };
    a.done = 1; say(a, 'heart');
  }
  const KINDS = {
    // hot and cold, by ear: it sounds more and more often, the nearer he is
    *listen({ far = [150, 190], w, tone, pic, dig = 1 }) {
      const p = spot(r(...far)); let next = 0, seen = null; goal(w); Q.bar = 0; yield dt => { const l = dist(me, p); Q.bar = 1 - (l - 16) / 200; if (l < 74 && !seen && pic) seen = put(pic, p); if (seen) seen.x = p.x + (sin(t * 26) > .3 && t % 1 < .4 ? 1 : 0); if ((next -= dt) < 0) { next = cl(l / 130, .22, 1.7); const v = cl(1.25 - l / 230, .16, 1); tone(v); fx('note', me, 34, 1, { l: .5 + v * .4, vz: 10 + v * 16 }); if (l < 74) fx('note', p, 12); } return l < 22; };
      if (dig) for (let i = 0; i < 4; i++) { dust(p, 5); beep(190, .06, 'triangle', .05, 120); yield .2; } if (seen) drop(seen); return p;
    },
    // they walk away from him. So he has to be behind them
    *drive({ n = 3, kind, k = 1, w, wet }) {
      const R = spot(70, up_() + r(-.5, .5)), ring = flatOn('q-ring', R, { k: 1.05 }), L = spots(n, [115, 150], { gap: 40, from: R }).map(p => animal(kind, p, { k, wait: r(0, 2) })); goal(w, () => L.find(a => !a.in), n);
      yield dt => { for (const a of L) { if (a.in) { if ((a.wait -= dt) < 0) { a.wait = r(1, 3); a.to = { x: R.x + r(-24, 24), y: R.y + r(-9, 9) }; } if (a.to && step(a, a.to, 24, dt, 1)) a.to = null; continue; }
          const l = dist(a, me), q = dist(a, R); if (l < 72) { const u = { x: (a.x - me.x) / (l || 1), y: (a.y - me.y) / (l || 1) }, g = { x: (R.x - a.x) / q, y: (R.y - a.y) / q }, m = u.x * g.x + u.y * g.y > .2 ? .6 : .12; step(a, { x: a.x + (u.x + g.x * m) * 60, y: a.y + (u.y + g.y * m) * 60 }, me.v > 170 ? 150 : 96, dt); if (!a.saw) { a.saw = 1; say(a, 'bang'); } } else { a.saw = 0; if (q > 230) step(a, R, 40, dt); }
          if (q < 40) { a.in = 1; got(); yes(a, 560 + Q.n * 90); a.wait = 0; } } return L.every(a => a.in); };
      ring.n = 'q-ringg'; Q.party = L;
    },
    // it shows, he does the same. pads: 3 to 5 places, tones: what they sound like
    *same({ pads = 4, pics = ['q-stone'], lit = 'q-stoney', rounds = [2, 3, 4], jump = 1, w = 'Watch', w2 = 'Your turn!' }) {
      const T = [392, 494, 587, 740, 880], up = up_(), L = Array.from({ length: pads }, (_, i) => { const p = spot(62, up + (i - (pads - 1) / 2) * 1.05, { gap: 46 }); return flatOn(pics[i % pics.length], p, { n0: pics[i % pics.length], k: 1.25 }); }), b = B(), home = { x: b.x, y: b.y }, on = (q, f) => { q.n = lit; q.till = t + .45; beep(T[f], .26, 'triangle', .09); fx('note', q, 16); };
      Q.each.push(() => { for (const q of L) if (q.till && t > q.till) { q.n = q.n0; q.till = 0; } }); let all = 0; goal(w, null, rounds.length);
      for (const n of rounds) { const row = []; while (row.length < n) { const i = random() * pads | 0; if (row[row.length - 1] !== i) row.push(i); } for (;;) {
          const k = Q.n; goal(w, null, rounds.length); Q.n = k; yield .7; for (const i of row) { if (jump) { yield* hops(b, L[i], .42); on(L[i], i); voice(.5); yield .34; } else { voice(.4); on(L[i], i); yield .62; } } if (jump) yield* hops(b, home, .5); Q.w = w2; beep(880, .08, 'sine', .04);
          let i = 0, last = L.find(q => dist(q, me) < 20 * Q.far) || null, stay = 0, bad = 0; yield dt => { const q = L.find(q => dist(q, me) < 20 * Q.far); if (!q) { last = null; stay = 0; return false; } if (q === last) return false; if ((stay += dt) < .34) return false; last = q; stay = 0; const j = L.indexOf(q); on(q, j); if (j !== row[i]) { bad = 1; return true; } return ++i === row.length; };
          if (!bad) break; yield .3; nope(); say(b, 'ask'); Q.w = 'Look once more'; yield .9; } got(); all++; yes(b, 600 + all * 90); yield .7; }
    },
    // footprints, one after the other. The snow covers the old ones
    *trail({ n = 7, w, gap = 58, print = 'q-print' }) {
      const b = B(); b.gone = 1; dust(b, 8); let p = { x: b.x, y: b.y }, a = r(0, TAU); goal(w); for (let i = 0; i < n; i++) { a += r(-.8, .8); p = spot(gap, a, { from: p, gap: 30 }); const L = [flatOn(print, { x: p.x - 6, y: p.y - 5 }), flatOn(print, { x: p.x + 5, y: p.y + 5 })]; Q.at = p; beep(700, .05, 'triangle', .04, 900); yield () => dist(me, p) < 26 * Q.far; beep(420, .06, 'triangle', .04, 300); fx('nose', me, 30); const o = L; Q.each.push(() => { o.forEach(q => q.k = max(0, q.k - .012)); }); }
      const H = [spot(56, a - 1, { from: p }), spot(64, a, { from: p }), spot(56, a + 1, { from: p })].map(q => put('q-snow', q)); let h = random() * 3 | 0; goal('Where is it? One of them moves', () => H[0]); let next = 1; yield dt => { if ((next -= dt) < 0) next = 1.9; H[h].x += next < .3 ? sin(t * 60) * .7 : 0; const q = H.find(q => dist(q, me) < 22 * Q.far); if (!q) return false; if (H.indexOf(q) === h) return true; if (!q.no) { q.no = 1; q.k = .5; dust(q); nope(); } return false; }; dust(H[h], 10); b.x = H[h].x; b.y = H[h].y; b.gone = 0; drop(H[h]); yield* hops(b, { x: b.x, y: b.y }, .5, 26);
    },
    // walk when it eats, stop when it looks
    *creep({ w }) {
      const b = B(), far = spot(170, up_()); b.own = 1; b.p = 'go'; yield* (function* () { b.own = 0; yield* goes(far, 130); b.own = 1; })(); goal(w, b); let up = 0, till = t + 2.4, warned = 0; b.p = 'eat1'; yield dt => {
        if (t > till) { up = !up; if (up) { till = t + r(2, 2.9); say(b, 'eyes'); beep(980, .06, 'triangle', .05); warned = t + 1.1; } else till = t + r(2, 3.6); } b.p = up ? 'look' : t * 3 & 1 ? 'eat1' : 'eat2'; if (up) face(b, me); Q.w = up ? 'Stop!' : w;
        if (up && t > warned && me.v > 46) { nope(); say(b, 'bang'); up = 0; till = t + 1.8; const l = dist(b, me) || 1, p = { x: b.x + (b.x - me.x) / l * 46, y: b.y + (b.y - me.y) / l * 46 }; if (dist(p, Q.base) < 330 && ok(p.x, p.y)) b.run_ = p; } if (b.run_) { b.p = 'go'; if (step(b, b.run_, 150, dt)) b.run_ = null; } return dist(b, me) < 48 && !b.run_; }; b.own = 0;
    },
    // something comes up here, now there. Be quick
    *quick({ n = 4, w, pic, up, l = 4.2, far = [80, 135], sound = 300 }) {
      const b = B(); goal(w, null, n); while (Q.n < n) { Q.used = []; const p = spot(r(...far)), q = put(up, p); Q.at = p; let u = 0, hit = 0, next = 0; yield dt => { u += dt; if ((next -= dt) < 0) { next = .34; Q.wet ? fx('q-bub', p, 4, 2) : dust(p, 2); beep(sound, .04, 'triangle', .03, sound * 1.5); } q.x = p.x + (sin(t * 34) > 0 ? 1 : -1); hit = dist(me, p) < 25 * Q.far; return hit || u > l; };
        drop(q); if (!hit) { nope(); Q.w = 'Too late. One more!'; yield .8; Q.w = w; continue; } Q.wet ? splash(p, 8) : dust(p, 8); const g = put(pic, p); yes(p, 560 + Q.n * 80); let v = 0; const x = b.x, y = b.y; yield dt => { v = min(1, v + dt / .6); g.x = mix(p.x, b.x, ez(v)); g.y = mix(p.y, b.y, ez(v)); g.z = 4 * v * (1 - v) * 34; return v >= 1; }; drop(g); say(b, one(['happy', 'heart'])); got(); yield .25; }
    },
    // through the rings, one after the other. It jumps ahead and shows the way
    *rings({ n = 8, w }) {
      const b = B(); let a = up_(), p = { x: me.x, y: me.y }; goal(w, null, n); let next = null; const make = () => { const e = next_(p, 105, a + r(-.75, .75)); if (e) [p, a] = e; else p = spot(105, a, { from: p, loose: 1, gap: 0 }); return put('q-hoop', p, { x0: p.x, ph: r(0, 6) }); }; let q = make(); next = make(); while (Q.n < n) { q.n = 'q-hoopy'; Q.at = q; const to = { x: next.x, y: next.y }; b.own = 0; Q.each.push(dt => { if (dist(b, to) > 6 && Q.go === to) step(b, to, 230, dt, 1); }); Q.go = to; if (Q.n % 2) voice(.6);
        yield () => { q.z = 2 + sin(t * 2 + q.ph) * 3; if (Q.n > 2) q.x = q.x0 + sin(t * 1.3 + q.ph) * 16; return dist(me, q) < 25 * Q.far; }; got(); splash(q, 8); yes(q, 460 + Q.n * 60); drop(q); q = next; next = Q.n < n - 1 ? make() : q; } Q.go = null; drop(q);
    },
    // stay in the ring while it goes its way
    *beside({ w, w2, v = 60, secs = 11, wide = 1.15, slow }) {
      const b = B(), ring = flatOn('q-ring', b, { k: wide }); let to = null, s = 0, a = r(0, TAU), n = 0; goal(w, b); Q.bar = 0; yield dt => {
        if (!to || dist(b, to) < 8 || (n += dt) > 7) { n = 0; Q.used = []; a += r(-.9, .9); to = spot(slow ? 70 : 150, a, { from: b, loose: 1 }); if (dist(to, b) < 24) { a += 2; to = spot(90, a, { loose: 1 }); } } const k = slow ? 1 : .75 + .5 * sin(t * .8); step(b, to, v * k, dt); ring.x = b.x; ring.y = b.y; const e = { x: me.x - b.x, y: (me.y - b.y) * 1.5 }, inside = hyp(e.x, e.y) < 52 * wide; ring.n = inside ? 'q-ringg' : 'q-ring'; Q.w = inside ? w2 : w; s = cl(s + (inside ? dt : -dt * .25), 0, secs); Q.bar = s / secs; if (inside && t > (Q.tick || 0)) { Q.tick = t + 1; beep(420 + s * 40, .06, 'triangle', .04); } return s >= secs; };
    },
    // pick these up, not those. Water and wind move them. bag: bring some at a time
    *pick({ n = 5, pic, bad, nb = 0, w, w2, bag = 0, soft }) {
      const b = B(), L = spots(n, [75, 150], { gap: 46 }).map((p, i) => put(pic, p, { x0: p.x, y0: p.y, ph: i * 1.7 })), W = spots(nb, [70, 140], { gap: 40 }).map((p, i) => put(bad, p, { x0: p.x, y0: p.y, ph: i * 2.3, bad: 1 })), hand = []; let sore = 0; goal(w, null, n); const near_ = () => L.filter(q => !q.held && !q.gone).sort((a, c) => dist(a, me) - dist(c, me))[0];
      if (bag) flatOn('q-nest', b, { y: b.y - 6, k: 1.2 }); yield dt => {
        for (const q of [...L, ...W]) if (!q.held) { q.x = q.x0 + sin(t * .7 + q.ph) * 13; q.y = q.y0 + cos(t * .5 + q.ph) * 8; if (Q.wet) q.z = sin(t * 2 + q.ph) * 1.4; } if (t > sore) for (const q of W) if (dist(q, me) < 19) { sore = t + 1.3; nope(); fx('bang', me, 34); Q.w = 'Ouch! Not that one'; Q.each.push(() => { if (Q.w[0] === 'O' && t > sore) Q.w = w; }); }
        if (soft && dist(me, b) < 88 * Q.far && me.v > 128 && t > (Q.ball || 0)) { Q.ball = t + 2.6; b.own = 1; b.p = 'lie'; nope(); say(b, 'scared'); Q.w = 'Gently! Go slowly here'; } if (soft && Q.ball && t > Q.ball && b.own) { b.own = 0; Q.w = hand.length ? w2 : w; }
        const q = near_(); if (q && t > sore && dist(q, me) < 22 * Q.far && (!bag || hand.length < bag)) { if (bag) { hand.push(q); q.held = hand.length; yes(me, 520 + hand.length * 80); if (hand.length === bag || !near_()) Q.w = w2; } else { q.gone = 1; drop(q); yes(q, 520 + Q.n * 70); got(); say(b, 'happy'); } }
        Q.at = hand.length && (hand.length === bag || !near_()) ? b : near_(); if (hand.length && dist(me, b) < 40 * Q.far && !(soft && t < (Q.ball || 0))) { got(hand.length); for (const q of hand) { q.held = 0; q.gone = 1; q.done = 1; drop(q); put(pic, { x: b.x + r(-13, 13), y: b.y - 6 + r(-3, 3) }, { still: 1 }); } yes(b, 700); say(b, 'heart'); hand.length = 0; Q.w = w; } return Q.n >= n; };
    },
    // he brings, and somebody takes away again
    *thief({ n = 5, pic, w, kind }) {
      const b = B(), nest = { x: b.x, y: b.y - 14 }; flatOn('q-ring', nest, { k: .62 }); const L = spots(n + 1, [85, 150], { gap: 44 }).map(p => put(pic, p)), T = animal(kind, spot(170), { k: .95 }), home = { x: T.x, y: T.y }; let hand = null, nap = t + 7, loot = null; const inNest = [], loose = () => L.filter(q => !q.held && !inNest.includes(q) && q !== loot); goal(w, null, n);
      yield dt => { if (!hand) { const q = loose().sort((a, c) => dist(a, me) - dist(c, me))[0]; Q.at = loot ? T : q; if (q && dist(q, me) < 21 * Q.far) { hand = q; q.held = 1; yes(me, 560); } } else { Q.at = nest; if (dist(me, nest) < 34 * Q.far) { hand.held = 0; hand.x = nest.x + r(-15, 15); hand.y = nest.y + r(-5, 5); hand.z = 0; inNest.push(hand); hand = null; got(); yes(nest, 560 + Q.n * 80); say(b, 'happy'); } }
        if (loot) { step(T, home, 70, dt); loot.x = T.x; loot.y = T.y - 1; loot.z = 15; if (dist(T, me) < 30 * Q.far) { say(T, 'bang'); loot.z = 0; loot.x = T.x + 10; loot = null; nap = t + 9; T.run = 1; yes(T, 480); Q.w = w; } else if (dist(T, home) < 5) { loot.z = 0; loot = null; nap = t + 6; Q.w = w; } } else if (T.run) { if (step(T, home, 130, dt)) T.run = 0; } else if (t > nap && inNest.length && Q.n < n) { if (step(T, nest, 62, dt)) { loot = inNest.pop(); got(-1); nope(); say(b, 'bang'); Q.w = 'It stole one! Chase it!'; } else if (dist(T, me) < 26 * Q.far) { say(T, 'ask'); T.run = 1; nap = t + 5; beep(230, .09, 'square', .04, 140); } }
        return Q.n >= n; }; Q.party = [T];
    },
    // three holes. Each one closes again after a while
    *open({ w, n = 3, l = 15 }) {
      const L = spots(n, [80, 105], { gap: 80 }).map(p => flatOn('q-ice', p, { k: 1.3, u: 0 })); goal(w, null, n); let beat = 0; yield dt => { for (const q of L) { if (q.on) { q.on -= dt; q.n = q.on < 4 && t * 5 & 1 ? 'q-ice' : 'q-open'; if (q.on <= 0) { q.on = 0; q.n = 'q-ice'; got(-1); beep(900, .1, 'triangle', .04, 1300); } } const l_ = dist(me, q); if (l_ < 27 && (!q.on || q.on < l - 2)) { q.u += dt; if (t > beat) { beat = t + .16; fx('q-drop', q, 3, 3, { vz: 46, g: 150, l: .5 }); beep(240, .05, 'square', .03, 150); } if (q.u > .8) { q.u = 0; if (!q.on) got(); q.on = l; q.n = 'q-open'; splash(q, 9); yes(q, 540 + Q.n * 90); } } else if (l_ > 34) q.u = 0; } Q.at = L.filter(q => !q.on).sort((a, c) => dist(a, me) - dist(c, me))[0]; return L.every(q => q.on > 0); };
      const b = B(); for (const q of L) { b.gone = 1; splash(b, 5); yield .3; b.x = q.x; b.y = q.y; b.gone = 0; splash(b, 7); voice(.7); yield .45; }
    },
    // it steps to one side. He does the same
    *mirror({ w, n = 8 }) {
      const b = B(), [m, s0, s1, g0, g1] = room(76, [[0, 0], [-52, 0], [52, 0], [-52, -58], [52, -58]]), S_ = [s0, s1], G = [g0, g1].map(p => flatOn('q-small', p, { k: 1.25 })); yield* goes(m, 90, 1); goal(w, null, n); let side = 0; while (Q.n < n) {
        side = random() < .3 ? side : 1 - side; if (dist(me, G[side]) < 27 * Q.far) side = 1 - side; beep(side ? 620 : 440, .12, 'square', .035); let u = 0; yield dt => step(b, S_[side], 190, dt, 1) || (u += dt) > 1; G[side].n = 'q-ringg'; G[side].k = .62; u = 0; const l = max(1.5, 2.9 - Q.n * .15); let hit = 0; yield dt => { u += dt; hit = dist(me, G[side]) < 27 * Q.far; return hit || u > l; }; G[side].n = 'q-small'; G[side].k = 1.25; if (hit) { got(); yes(me, 500 + Q.n * 60); say(b, 'note'); } else { nope(); say(b, 'ask'); } yield .3; }
    },
    // it drops them from the air. Be where the shadow is
    *under({ w, n = 5, pic }) {
      const b = B(); goal(w, null, n); b.own = 0; let u = 0; yield dt => { u = min(1, u + dt); b.z = u * 74; return u >= 1; }; while (Q.n < n) { Q.used = []; const p = spot(r(50, 120), r(0, TAU), { from: dist(me, Q.base) < 200 ? me : Q.base, gap: 0 }); yield* goes(p, 210, 1); voice(.5); const sh = flatOn('q-dark', p, { k: .7 }), q = put(pic, p, { z: 70 }); Q.at = p; const l = max(1.3, 2.3 - Q.n * .15); let v = 0; b.away = spot(80, r(0, TAU), { loose: 1 }); yield dt => { v = min(1, v + dt / l); q.z = 70 * (1 - v * v); sh.k = .7 + v * .8; step(b, b.away, 60, dt, 1); return v >= 1 || q.z < 20 && dist(me, p) < 24 * Q.far; }; drop(sh); if (dist(me, p) < 28 * Q.far) { drop(q); got(); yes(me, 520 + Q.n * 80); } else { dust(p, 6); nope(); q.z = 0; const o = q; Q.each.push(() => { o.k = max(0, o.k - .02); }); } yield .3; } const p = spot(40, r(0, TAU), { from: me, loose: 1 }); b.away = 0; yield* goes(p, 150, 1); yield dt => (b.z = max(0, b.z - dt * 90)) <= 0;
    },
    // which one is it under? They change places
    *which({ w, rounds = [3, 5, 7], pic }) {
      const b = B(), L = room(80, [[-58, 0], [0, 0], [58, 0]]).map(p => put(pic, p, { k: 1.4 })); goal(w, null, rounds.length); for (let i = 0; i < rounds.length;) {
        let in_ = L[random() * 3 | 0]; Q.w = 'Look where it goes'; b.gone = 0; yield* goes(in_, 110, 1); voice(.6); yield .4; splash(b, 9); b.gone = 1; yield .5; for (let j = 0; j < rounds[i]; j++) { const [p, q] = [...L].sort(() => random() - .5), a = { x: p.x, y: p.y }, e = { x: q.x, y: q.y }, l = max(.34, .72 - i * .13); let u = 0; beep(330 + j * 30, .05, 'sine', .04); yield dt => { u = min(1, u + dt / l); const s = sin(u * Math.PI) * 24; p.x = mix(a.x, e.x, ez(u)); p.y = mix(a.y, e.y, ez(u)) + s; q.x = mix(e.x, a.x, ez(u)); q.y = mix(e.y, a.y, ez(u)) - s; return u >= 1; }; }
        Q.w = 'Where is it?'; const from = L.find(q => dist(q, me) < 27 * Q.far); let left = !from, hit; let stay = 0; yield dt => { hit = L.find(q => dist(q, me) < 25 * Q.far); if (!hit) left = true; else if (hit === from && !left && (stay += dt) < 1.6) hit = null; for (const q of L) q.z = sin(t * 4 + q.x) * 1.5; return hit; }; b.x = in_.x; b.y = in_.y; b.gone = 0; splash(in_, 9); voice(.8); if (hit === in_) { got(); yes(hit, 540 + i * 110); say(b, 'laugh'); i++; } else { nope(); say(b, 'ask'); Q.w = 'It was here!'; } yield 1.3; } L.forEach(drop);
    },
    // look where it hides them, and remember
    *remember({ w, w2, n = [2, 3], of = 6, pic, up = 'q-mound' }) {
      const b = B(), L = spots(of, [70, 118], { gap: 50 }).map(p => put(up, p)); for (const m of n) { for (const q of L) { q.has = q.no = 0; q.k = 1; } const T = [...L].sort(() => random() - .5).slice(0, m); T.forEach(q => q.has = 1); for (let miss = 0, again = 1; again;) { again = 0; const k = T.filter(q => !q.has).length; goal(w, null, m); Q.n = k; for (const q of T) if (q.has) { yield* goes(q, 170, 1); const g = put(pic, q, { z: 22 }); let u = 0; yield dt => { u += dt; g.z = max(0, 22 - u * 40); return u > .55; }; drop(g); dust(q, 5); beep(300, .07, 'triangle', .05, 200); } yield* goes(Q.base, 150, 1); Q.w = w2; let from = L.find(q => dist(q, me) < 24 * Q.far); miss = 0;
          yield dt => { const q = L.find(q => dist(q, me) < 22 * Q.far); if (!q) { from = null; q_u = 0; return false; } if (q === from || q.no) return false; if ((q_u += dt) < .22) return false; from = q; dust(q, 8); if (q.has) { q.has = 0; q.no = 1; q.k = .6; got(); yes(q, 540 + Q.n * 90); fx(pic, q, 8, 1, { vz: 34, l: 1 }); } else { q.no = 1; q.k = .6; nope(); fx('ask', q, 16); if (++miss >= 2) { again = 1; return true; } } return T.every(q => !q.has); }; if (again) { for (const q of L) if (!T.includes(q) || q.has) { q.no = 0; q.k = 1; } Q.w = 'Watch, it’s showing you again'; yield .8; } } say(b, 'happy'); yield .7; }
    },
    // small quick flies
    *flies({ w, n = 6, pic }) {
      const b = B(), L = spots(3, [60, 110]).map(p => put(pic, p, { z: 14 })); goal(w, null, n); const new_ = q => { Q.used = []; Object.assign(q, spot(r(70, 125), r(0, TAU)), { to: null, wait: .4 }); }; let buzz = 0; yield dt => { for (const q of L) { const l = dist(q, me); if ((q.wait = (q.wait ?? 0) - dt) < 0 || l < 44 && !q.to) { q.wait = r(.7, 1.7); const a = l < 60 ? Math.atan2(q.x - me.x, q.y - me.y) + r(-.9, .9) : r(0, TAU); q.to = spot(r(24, 46), a, { from: q, loose: 1, gap: 0 }); if (dist(q.to, Q.base) > 190) q.to = Q.base; q.v = r(56, 92); } if (q.to) { const x = q.to.x - q.x, y = q.to.y - q.y, m = hyp(x, y); if (m < 3) q.to = null; else { q.x += x / m * q.v * dt; q.y += y / m * q.v * dt; } } q.z = 14 + sin(t * 9 + q.x * .1) * 5; if (l < 20) { got(); yes(q, 560 + Q.n * 60); const f = put(pic, q, { z: q.z }); const x = q.x, y = q.y; let u = 0; Q.each.push(dt => { u += dt * 3; f.x = mix(x, b.x, min(1, u)); f.y = mix(y, b.y, min(1, u)); if (u > 1 && !f.out) { f.out = 1; drop(f); say(b, 'happy'); } }); new_(q); } } if ((buzz -= dt) < 0) { buzz = .5; beep(210, .1, 'sawtooth', .008, 240); } Q.at = [...L].sort((a, c) => dist(a, me) - dist(c, me))[0]; return Q.n >= n; }; L.forEach(drop); yield .5;
    },
    // carry it slowly. Run, and it rolls off his back
    *slowly({ w, w2, n = 4, pic }) {
      const b = B(), nest = { x: b.x, y: b.y - 13 }; flatOn('q-nest', nest, { k: 1.3 }); const L = spots(n, [105, 150], { gap: 60 }).map(p => put(pic, p)); goal(w, null, n); let hand = null; yield dt => { if (!hand) { const q = L.filter(q => !q.in).sort((a, c) => dist(a, me) - dist(c, me))[0]; Q.at = q; if (q && t > (q.lock || 0) && dist(q, me) < 21 * Q.far) { hand = q; q.held = 1; q.shake = 0; yes(me, 600); Q.w = w2; } } else { Q.at = nest; hand.shake = cl(hand.shake + (me.v > 128 ? dt : -dt * 2), 0, .6); hand.tilt = hand.shake; if (hand.shake >= .6) { hand.held = 0; hand.x = me.x + r(-14, 14); hand.y = me.y - 6; hand.z = 0; hand.lock = t + .9; hand = null; nope(); fx('bang', me, 34); Q.w = 'You dropped it! Walk more slowly'; } else if (dist(me, nest) < 36 * Q.far) { hand.held = 0; hand.in = 1; hand.x = nest.x + (Q.n - 1.5) * 8; hand.y = nest.y - 1; hand.z = 3; hand = null; got(); yes(nest, 560 + Q.n * 80); say(b, 'heart'); voice(.6); Q.w = w; } } return Q.n >= n; };
    },
    // push it with his nose
    *push({ w, n = 2, pic, to = 'q-basket' }) {
      const b = B(), R = { x: b.x, y: b.y - 20 }; flatOn('q-ring', R, { k: .8 }); goal(w, null, n); while (Q.n < n) { Q.used = []; const p = spot(r(110, 140)), q = put(pic, p, { vx: 0, vy: 0, k: 1.5 }); let tap = 0; yield dt => { const l = dist(q, me); if (l < 27 && !q.hop) { let x = (q.x - me.x) / (l || 1), y = (q.y - me.y) / (l || 1); const v = max(80, min(210, me.w * 1.15)), g = dist(q, R) || 1, gx = (R.x - q.x) / g, gy = (R.y - q.y) / g;
          if (x * gx + y * gy > -.2) { x = x * .5 + gx * .5; y = y * .5 + gy * .5; const m = hyp(x, y) || 1; x /= m; y /= m; } /* roughly the right way is enough */ q.vx = x * v; q.vy = y * v; if (t > tap) { tap = t + .25; beep(260, .05, 'triangle', .05, 340); } } const f = Math.exp(-dt * 2.1); q.vx *= f; q.vy *= f; const nx = q.x + q.vx * dt, ny = q.y + q.vy * dt; if (ok(nx, q.y)) q.x = nx; else q.vx *= -.6; if (ok(q.x, ny)) q.y = ny; else q.vy *= -.6; q.roll = (q.roll || 0) + hyp(q.vx, q.vy) * dt; q.z = abs(sin(q.roll * .12)) * min(4, hyp(q.vx, q.vy) / 40); if (l > 260 || dist(q, Q.base) > 300) { Object.assign(q, spot(100), { vx: 0, vy: 0 }); } // stuck against something: it hops free, towards the cat if it can
        if (!q.was || dist(q, q.was) > 14 || l > 34) { q.was = { x: q.x, y: q.y }; q.still = 0; } else if ((q.still += dt) > 1.6) { let to = null; for (const m of [52, 40, 70, 90]) if (!to) { const e = spot(m, Math.atan2(R.x - q.x, R.y - q.y), { from: q, loose: 1, gap: 0 }); if (dist(e, q) > 24) to = e; } q.hop = { a: { x: q.x, y: q.y }, b: to || spot(80, r(0, TAU), { loose: 1, gap: 0 }), u: 0 }; q.still = 0; beep(420, .12, 'triangle', .05, 760); }
        if (q.hop) { const h = q.hop; h.u = min(1, h.u + dt / .5); q.x = mix(h.a.x, h.b.x, h.u); q.y = mix(h.a.y, h.b.y, h.u); q.z = 4 * h.u * (1 - h.u) * 26; q.vx = q.vy = 0; q.was = null; if (h.u >= 1) q.hop = null; }
        Q.at = l < 60 ? R : q; return !q.hop && dist(q, R) < 40; }; got(); yes(R, 620 + Q.n * 90); q.vx = q.vy = 0; q.x = R.x + (Q.n - 1.5) * 18; q.y = R.y; q.z = 0; say(b, 'heart'); yield .8; }
    },
    // when it whistles, everybody runs to a hole
    *whistle({ w, n = 5, pic }) {
      const b = B(), H = spots(3, [62, 88], { gap: 70 }).map(p => flatOn('q-hole', p, { k: 1.7 })), L = spots(n + 1, [70, 140], { gap: 34 }).map(p => put(pic, p)); goal(w, null, n); let next = t + r(5, 7), hawk = null, u = 0; yield dt => {
        const q = L.filter(q => !q.gone).sort((a, c) => dist(a, me) - dist(c, me))[0]; if (!hawk) { Q.at = q; if (q && dist(q, me) < 21 * Q.far) { q.gone = 1; drop(q); got(); yes(me, 540 + Q.n * 70); } if (Q.n >= n) return true; if (t > next) { voice(1); beep(2300, .3, 'sine', .06, 1900); say(b, 'bang'); b.gone = 0; Q.w = 'That’s the whistle! Get to a hole!'; u = 0; const a = r(0, TAU); hawk = { s: flatOn('q-hawk', me, { k: 1.3 }), a, x: me.x + sin(a) * 330, y: me.y + cos(a) * 330 }; } }
        else { u += dt; const h = [...H].sort((a, c) => dist(a, me) - dist(c, me))[0], safe = dist(h, me) < 27 * Q.far; Q.at = h; const g = cl(u / 3, 0, 1); if (u > .5) b.gone = 1; hawk.s.x = mix(hawk.x, me.x, g); hawk.s.y = mix(hawk.y, me.y, g); if (u >= 3 && !hawk.done) { hawk.done = 1; if (safe) { yes(me, 760); got(); Q.w = 'Safe!'; } else { nope(); fx('scared', me, 36); if (Q.n > 0) { got(-1); const o = L.find(q => q.gone); if (o) { o.gone = 0; Object.assign(o, spot(r(80, 130))); Q.things.push(o); } } Q.w = 'Too late! It got one of your flowers'; } hawk.x2 = me.x; hawk.y2 = me.y; } if (hawk.done) { const e = u - 3; hawk.s.x = hawk.x2 - sin(hawk.a) * e * 260; hawk.s.y = hawk.y2 - cos(hawk.a) * e * 260; if (e > 1.4) { drop(hawk.s); hawk = null; b.gone = 0; next = t + r(4.5, 7); Q.w = w; } } } return false; }; if (hawk) drop(hawk.s); b.gone = 0;
    },
    // from shade to shade. In the sun it gets hotter and hotter
    *shade({ w, n = 5 }) {
      const b = B(); let a = up_() + r(-.6, .6), p = { x: b.x, y: b.y }; const L = []; for (let i = 0; i < n; i++) { const e = next_(p, 118, a + r(-.45, .45)); if (!e) { n = i; break; } [p, a] = e; flatOn('q-under', p, { k: 1.05 }); L.push(put('q-tree', { x: p.x, y: p.y + 7 })); L[i].p = p; } p = next_(p, 100, a)?.[0] || spot(100, a, { from: p, gap: 60 }); const well = put('q-well', p, { k: 1.6 }); goal(w, null, n); let i = 0, hot = 0, was = null; Q.bar = 0; b.own = 0; yield dt => { const at = L.find(q => hyp(q.p.x - me.x, (q.p.y - me.y) * 1.4) < 40); hot = cl(hot + (at ? -dt * .9 : dt / (3.4)), 0, 1); Q.bar = hot; Q.at = i < n ? L[i].p : well; if (at) { if (at !== was) { was = at; const j = L.indexOf(at) + 1; if (j > i) { got(j - i); i = j; yes(at.p, 520 + i * 70); Q.w = i < n ? w : 'There’s the water!'; } } } else if (hot >= 1 && t > (Q.sun || 0)) { Q.sun = t + 2.5; nope(); fx('sun', me, 36); Q.w = 'Too hot! Get back in the shade'; Q.over = 1; } if (Q.over && at) { Q.over = 0; Q.w = w; } const l = dist(b, me); if (l > 60) step(b, me, min(120, 20 + l * .8), dt); return i >= n && dist(me, well) < 38 * Q.far && !Q.over; }; Q.bar = null; Q.w = 'Everyone gets a drink!'; splash(well, 9); let u = 0; yield dt => (u += dt) > 5 || dist(b, well) < 52 || step(b, { x: well.x + 30, y: well.y - 10 }, 90, dt); face(b, well); b.own = 1; b.p = 'eat1'; yield 1.4; b.own = 0;
    },
    // he keeps watch: something comes, and he goes and barks at it
    *watch({ w, n = 6, pic = 'q-hawk' }) {
      const b = B(), pals = spots(2, 26, { gap: 20 }).map(p => animal(Q.k, p, { k: .9, own: 1, p: 'eat1' })); flatOn('q-ring', b, { k: 1.1 }); goal(w, null, n); let last = 0; while (Q.n < n) { yield r(.5, 1.1); const a = last = last + r(1.6, 4.2), s = { x: b.x + sin(a) * 210, y: b.y + cos(a) * 210 }, q = flatOn(pic, s, { k: 1.25 }), l = max(3.1, 5 - Q.n * .32); Q.at = q; voice(1); say(b, 'bang'); let u = 0, hit = 0; yield dt => { u += dt / l; q.x = mix(s.x, b.x, u); q.y = mix(s.y, b.y, u); pals.forEach((p, i) => { p.p = u > .7 ? 'look' : (t * 3 + i) & 1 ? 'eat1' : 'eat2'; }); hit = dist(me, q) < 40 * Q.far; return hit || u > .92; }; if (hit) { beep(230, .09, 'square', .06, 140); setTimeout(() => beep(230, .09, 'square', .06, 140), 130); fx('bang', me, 34); got(); yes(q, 500 + Q.n * 70); let v = 0; yield dt => { v += dt; q.x += sin(a) * 330 * dt; q.y += cos(a) * 330 * dt; return v > .8; }; drop(q); } else { nope(); b.gone = 1; pals.forEach(p => p.gone = 1); dust(b, 8); Q.w = 'They’re hiding. Watch again!'; yield 1.3; drop(q); b.gone = 0; pals.forEach(p => p.gone = 0); Q.w = w; } }
    },
  };
  let q_u = 0;

  /* ---------- one for every animal ---------- */
  // n: what it is called in the book. s: what is wrong, said once at the start. run: the play. end: what it says when it is done
  const DEF = {
    cow: { n: 'The lost bell', s: 'The cow has lost her bell. Listen for it!', *run() { const p = yield* KINDS.listen({ w: 'Listen for the bell', pic: 'q-bush', tone: v => { beep(760, .16, 'triangle', .1 * v, 740); beep(1140, .1, 'sine', .05 * v); } }), q = carry(put('g-cowbell', p)); yield bring('Take it back to the cow', q); q.held = 0; drop(q); beep(760, .2, 'triangle', .1); voice(); } },
    sheep: { n: 'Three lost lambs', s: 'Sheep move away from dogs, so walk behind the lambs to steer them.', *run() { yield* KINDS.drive({ kind: 'sheep', k: .72, w: 'Get the lambs into the ring' }); } },
    goat: { n: 'Up on the stones', s: 'Watch where the goat jumps, then follow the same stones!', *run() { yield* KINDS.same({ pads: 4, rounds: [2, 3, 4], w: 'Watch the goat', w2: 'Your turn! Jump on the same stones' }); } },
    deer: { n: 'Tiptoe', s: 'Creep up while the deer eats. Freeze when it looks up!', *run() { yield* KINDS.creep({ w: 'Move when it eats, stop when it looks' }); } },
    otter: { n: 'Shells in the lake', s: 'The otter dropped its shells. Swim to the bubbles to find them!', *run() { yield* KINDS.quick({ n: 4, pic: 'g-shell', up: 'q-bump', w: 'Swim to the bubbles' }); } },
    dolphin: { n: 'Follow the dolphin', s: 'The dolphin wants to race! Follow it through the rings.', *run() { yield* KINDS.rings({ w: 'Swim through the rings' }); } },
    orca: { n: 'Side by side', s: 'Orca families swim side by side. Can you keep up?', *run() { yield* KINDS.beside({ w: 'Swim into the ring next to the orca', w2: 'Stay beside it', v: 58, wide: 1.4, secs: 10 }); } },
    whale: { n: 'The lost baby whale', s: 'A baby whale is lost! Listen for its call and bring it home.', *run() { const p = yield* KINDS.listen({ w: 'Swim to the call', far: [190, 230], dig: 0, tone: v => { beep(230, .5, 'sine', .11 * v, 330); beep(460, .4, 'triangle', .03 * v, 600); } }); const a = animal('whale', p, { k: .5 }); splash(a, 9); say(a, 'happy'); yield .8; yield* lead(a, 'Take it to its mum', { near: 96, v: 170, fast: 260 }); voice(); Q.party = [a]; } },
    turtle: { n: 'Bags in the sea', s: 'Turtles eat jellyfish, and a plastic bag looks just like one! Clear the bags.', *run() { yield* KINDS.pick({ n: 5, pic: 'q-bag', bad: 'q-jelly', nb: 4, w: 'Pick up the bags, not the jellyfish' }); } },
    fish: { n: 'All together', s: 'Little fish are safer in a group. Swim behind them to push them together.', *run() { yield* KINDS.drive({ kind: 'fish', w: 'Get the fish into the ring' }); } },
    penguin: { n: 'Stones for the nest', s: 'Penguins build nests out of stones. Watch out, one of them is a thief!', *run() { yield* KINDS.thief({ kind: 'penguin', pic: 'g-pebble', w: 'Take the stones to the nest' }); } },
    seal: { n: 'Air holes', s: 'The seal needs holes in the ice so it can breathe. Keep them open!', *run() { yield* KINDS.open({ w: 'Stand on the ice to dig' }); } },
    crab: { n: 'Sideways', s: 'Crabs walk sideways. Copy the crab!', *run() { yield* KINDS.mirror({ w: 'Go the same way as the crab' }); } },
    gull: { n: 'Falling shells', s: 'Gulls drop shells to crack them open. Catch one before it lands!', *run() { yield* KINDS.under({ pic: 'g-shell', w: 'Stand on the shadow' }); } },
    nessie: { n: 'Did you see that?', s: 'The monster is hiding under one of these. Which one?', *run() { yield* KINDS.which({ pic: 'q-bump', w: 'Look where it goes' }); } },
    squirrel: { n: 'Where are the nuts?', s: 'The squirrel always forgets where it hid its nuts. Watch closely and remember for it!', *run() { yield* KINDS.remember({ pic: 'g-nut', w: 'Look where it digs', w2: 'Find the nuts' }); } },
    frog: { n: 'Catch lunch!', s: 'The frog is hungry! Catch some flies for it.', *run() { yield* KINDS.flies({ pic: 'q-fly', w: 'Catch the flies' }); } },
    hedgehog: { n: 'A bed of leaves', s: 'The hedgehog is making its bed for winter. Bring it some leaves, but walk gently!', *run() { yield* KINDS.pick({ n: 6, bag: 3, soft: 1, pic: 'g-leaf2', w: 'Pick up three leaves', w2: 'Carry them gently' }); } },
    robin: { n: 'Worms for lunch', s: 'Robins love it when you dig, because worms come up. Start digging!', *run() { yield* KINDS.quick({ n: 4, pic: 'g-worm', up: 'q-mound', l: 4, w: 'Dig where it moves', sound: 180 }); } },
    hen: { n: 'Eggs everywhere', s: 'The hen’s eggs have rolled everywhere! Carry them back without dropping any.', *run() { yield* KINDS.slowly({ pic: 'g-egg', w: 'Find an egg', w2: 'Carry it slowly to the nest' }); } },
    cat: { n: 'The runaway wool', s: 'The cat’s ball of wool rolled away. Push it back with your nose!', *run() { yield* KINDS.push({ pic: 'g-yarn', w: 'Push the wool to the cat' }); } },
    marmot: { n: 'The whistle', s: 'When a marmot whistles, there’s danger. Run to a hole!', *run() { yield* KINDS.whistle({ pic: 'g-daisy', w: 'Pick flowers, but listen for the whistle!' }); } },
    hare: { n: 'Lost in the snow', s: 'The hare is hiding in the snow. Follow its footprints!', *run() { yield* KINDS.trail({ w: 'Follow the footprints' }); } },
    reindeer: { n: 'The lost reindeer', s: 'A baby reindeer is lost in the snow. Help it find its mum.', *run() { const p = spot(200), a = animal('reindeer', p, { k: .66 }); goal('Find the little one', p); Q.each.push(() => { if (random() < .3) Q.fx.push({ n: 'q-dot', x: me.x + r(-170, 170), y: me.y + r(-60, 200), z: 110, vx: -24, vz: -52, g: 0, t: 0, l: 2.1 }); }); let c_ = 0; yield dt => { if ((c_ -= dt) < 0) { c_ = 1.6; beep(1500, .025, 'square', .03); setTimeout(() => beep(1300, .025, 'square', .03), 130); say(a, 'ask'); } return dist(me, a) < 44; }; say(a, 'happy'); yes(a); yield .5; yield* lead(a, 'Bring it home. Not too fast', { fast: 135, v: 120 }); Q.party = [a]; } },
    parrot: { n: 'Say it again', s: 'Parrots copy everything. Now it’s your turn to copy the parrot!', *run() { yield* KINDS.same({ pads: 4, pics: ['q-pad1', 'q-pad2', 'q-pad3', 'q-pad4'], lit: 'q-padw', rounds: [2, 3, 4], jump: 0, w: 'Listen and look', w2: 'Your turn! Same colours' }); } },
    camel: { n: 'From shade to shade', s: 'It’s too hot! Get the camel to the water, and stay in the shade.', *run() { yield* KINDS.shade({ w: 'Go to the next shade' }); } },
    meerkat: { n: 'On the lookout', s: 'One meerkat always keeps watch. Today that’s your job!', *run() { yield* KINDS.watch({ w: 'See a shadow? Tap to bark!' }); } },
    tortoise: { n: 'No rush', s: 'The tortoise is in no hurry. Walk next to it, nice and slow.', *run() { yield* KINDS.beside({ w: 'Walk into the ring', w2: 'Stay next to it, slowly', v: 15, secs: 12, wide: .8, slow: 1 }); } },
  };

  /* ---------- begin, go on, end ---------- */
  const who = k => Mates.WHO[k]?.[0] || 'the ' + k, Up = s => s[0].toUpperCase() + s.slice(1), has = k => k in DEF || k in OLD, owns = k => S.own.includes('body-z-' + k), were = k => !!OLD[k] && !!A().wq?.[OLD[k]];
  // is there still something to do for it?
  const wants = k => has(k) && !owns(k) && !Q, story = k => DEF[k]?.s || { duck: 'One of the ducklings is missing! Ask Sunny about it.', fox: 'Someone lives in the forest. Ask Scout to sniff them out.' }[k] || '';
  function go(k, q) {
    if (Q || !has(k)) return false; if (OLD[k]) return old(k); const near = q && q.gl === K.gl.on && (q.k === 'fish' || (q.gl ? q.land || Sea.L.includes(q.a) : !WATER.includes(k) || Wild.wild === q.a)) ? q : Mates.near?.k === k ? Mates.near : Mates.find(1, k); if (!near) { note('paw', `Where is ${who(k)}?`, `Go to ${who(k)} and tap Help.`, () => {}, null, { img: 'body-z-' + k }); return false; }
    return begin(near);
  }
  function old(k) { const q = Wild.QUESTS[OLD[k]], a = Wild.dogs.find(a => a.k === q.who); if (!planet() && Wild.place === q.place && a && !Wild.Q) { Wild.begin(OLD[k]); return true; } note('paw', q.n, `Go to the ${q.place} and talk to ${Wild.PALS[q.who].n}.`, () => {}, null, {}); return false; }
  function begin(near) {
    const k = near.k, a = near.a, P = planet(); if (noteNow?.img === 'body-z-' + k) showNote(); Mates.stop(); const st = Mates.stage(near); Q = { k, st, P, things: [], fx: [], each: [], used: [], w: '', at: null, of: 0, n: 0, bar: null, wait: DEF[k].s ? 2.6 : 0, look: 0, px: 0, far: 1, f: null, t: 0, wet: WATER.includes(k), B: null, last: null }; Q.gen = DEF[k].run();
    if (a && (a.d || a.g || a.x !== undefined)) { Q.B = {}; Mates.cast(st, a, !!a.d, Q.B); Q.B.k0 ??= undefined; Q.drive = a.drive; a.drive = () => { const b = Q?.B; if (!b) return true; const h = b.hide; b.hide = b.gone ? 1 : h; if (b.gone && b.c === null) { const z = b.z; b.z = -200; const v = Q.drive(); b.z = z; b.hide = h; return v; } const v = Q.drive(); b.hide = h; return v; }; Q.a = a; }
    [me.x, me.y] = here(); me.v = 0; Q.base = Q.B ? { x: Q.B.x, y: Q.B.y } : { x: near.x || 0, y: near.y || 34 }; if (!ok(Q.base.x, Q.base.y)) for (let i = 0; i < 40; i++) { const q = { x: Q.base.x + r(-1, 1) * (20 + i * 4), y: Q.base.y + r(-1, 1) * (20 + i * 4) }; if (ok(q.x, q.y)) { Q.base = q; break; } } Q.used.push(Q.base); Q.w = DEF[k].s; beep(520, .1, 'sine', .05, 780); draw(); Mates.loose(); K.draw(); return true;
  }
  function free_() { if (Q?.a) { const b = Q.B; b.gone = 0; b.hide = 0; b.z = 0; b.free?.(); Q.a.drive = null; } }
  function stop() { if (!Q) return; free_(); Q = null; draw(); K.dirty(); K.draw(); }
  function win() {
    const k = Q.k; free_(); Q = null; draw(); K.dirty(); if (!S.adv) return; S.adv.helped = { ...A().helped, [k]: 1 }; thanks(k); X.did?.('mate');
  }
  // the costume: a present, never for sale
  function thanks(k) { const new_ = Mates.costume(k); save(); if (!new_) return; snd('win'); const o = DISGUISE.D[k], later = queue.splice(0); note('paw', `${Up(who(k))} gave you a costume!`, `You won the ${o.n.toLowerCase()}! ${window.Moves?.SAY[k] ? `Put it on. ${Moves.SAY[k]}.` : ''}`, () => { S.shelf = 'shop'; Shop.at('mine'); window.go('things'); }, [['Put it on', () => { S.use = { ...S.use, body: 'z-' + k, hat: '' }; save(); K.dirty(); K.draw(); }]], { img: 'body-z-' + k }); queue.push(...later); K.draw(); }
  const MANY = ['duck', 'penguin', 'fish', 'meerkat'];

  // once it said thank you, the present comes, whatever happens next
  let why = 0; function quit(n) { why = n; return Q?.over_ ? win() : stop(); }
  let slow = 0, check = 8; function frame(dt) {
    t += dt; if ((check -= dt) < 0) { check = 1; if (S.setup && S.adv && !Wild.Q && !Wild.box) for (const k in OLD) if (were(k) && !owns(k) && !A().helped?.[k]) { S.adv.helped = { ...A().helped, [k]: 1 }; thanks(k); } } if (!Q) return;
    const P = planet(); if (P?.st.fly?.a * P?.R > 260) P.st.fly = null;   // a finger on the name of a far place does not take him away from it. The cross does
    if (P !== Q.P || (P ? false : K.out !== 2 || K.mode !== 'garden' || Edit.on || Walk.on) || window.Race?.on) return quit(1); if (document.querySelector('dialog[open]') || !document.getElementById('page').hidden) { if (box) box.hidden = true; return; } if (!P && ['deer', 'otter'].includes(Q.k) && Wild.wild !== Q.a) return quit(2); dt = min(dt, .05);
    const [x, y] = here(), v = hyp(x - me.x, y - me.y) / max(dt, .004); if (v > 3 && v < 2400) me.h = Math.atan2(x - me.x, y - me.y) * 180 / Math.PI; if ((Q.look -= dt) < 0 || !Q.px) { Q.look = .3; if (P) { const a = P.screen(Q.st.dir(x, y), 0), e = P.screen(Q.st.dir(x + 60, y), 0), u = P.screen(Q.st.dir(x, y + 60), 0); Q.px = max(hyp(a.x - e.x, a.y - e.y), hyp(a.x - u.x, a.y - u.y)) / 60 || .4; } else Q.px = 1.1; Q.far = cl(.8 / Q.px, 1, 1.45); }
    // me.w: how fast he goes in the world. me.v: how fast that looks. "Slowly" means the finger, and one stroke goes much further from high up
    if (v < 2400) { me.w += (v - me.w) * min(1, dt * 9); me.v = me.w * min(1, Q.px / 1.1); } me.x = x; me.y = y; if (dist(me, Q.base) > (P ? 3400 : 1500)) return quit(3); if (hyp(me.x, me.y) > 0) Q.t += dt;
    for (let i = 0; i < 6 && Q; i++) { if (Q.f) { let done; try { done = Q.f(dt); } catch (e) { console.error(e); return quit(4); } if (!done) break; Q.f = null; } else if (Q.wait > 0) { if ((Q.wait -= dt) > 0) break; } let n; try { n = Q.gen.next(); } catch (e) { console.error(e); return quit(5); } if (n.done) { Q.gen = { next: () => ({ done: true }) }; return Q.over_ ? win() : party(); } if (typeof n.value === 'function') { Q.f = n.value; dt = 1e-4; } else Q.wait = n.value || 0; } if (!Q) return;
    const s = P ? dt || .016 : dt; for (const f of Q.each) f(min(.05, max(dt, .016))); if (Q.B) look(Q.B); for (const a of Q.things) { if (a.an) look(a); if (a.held) { a.x = me.x; a.y = me.y - 1; a.z = 25 + (a.held > 1 ? (a.held - 1) * 8 : 0) + (a.tilt ? sin(t * 40) * a.tilt * 5 : 0); } } for (const p of Q.fx) { p.t += max(s, .012); if (p.t > 0) { p.x += p.vx * s; p.z += p.vz * s; p.vz -= p.g * s; } } Q.fx = Q.fx.filter(p => p.t < p.l); draw(); if ((slow -= dt) < 0) { slow = .12; arrow(); }
  }
  // everybody is happy, then the present
  function party() { Q.over_ = 1; goal('Thank you!'); snd('good'); const L = [Q.B, ...(Q.party || [])].filter(Boolean), b = Q.B; if (!b) Q.things.filter(a => a.an).forEach(a => L.push(a)); L.forEach(a => fx('heart', a, (TALL[a.kind || Q.k] || 24) * .8, 5)); fx('heart', me, 26, 5); let u = 0; Q.gen = (function* () { yield dt => { u += dt; for (const a of L) if (!SEA.includes(a.kind || Q.k) || ['penguin', 'seal', 'crab', 'gull'].includes(a.kind || Q.k)) { a.z = abs(sin(u * 8)) * 9; } return u > 1.7; }; })(); }

  /* ---------- in the picture ---------- */
  const flying = q => q.z > .1;
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); if (K.gl.on) return b; frame(dt); if (Q) { Q.a?.drive?.(); K.dirty(); } return b || !!Q; }; }
  { const was = Herd.step; Herd.step = (dt, v) => { if (K.gl.on) frame(dt); return was(dt, v); }; }
  { const was = X.things; X.things = T => { was?.(T); if (!Q || Q.P || K.out !== 2 || X.map) return; const h0 = c.yaw + Math.PI, st = Q.st; for (const a of Q.things) { if (a.gone && !a.done || a.k <= .05) continue; const e = st.at(a.x, a.y); if (a.an) { const w = a.h * Math.PI / 180, lx = sin(w), ly = cos(w), n = Math.floor(a.leg / (a.fast ? 13 : 4) / a.k), p = a.p === 'go' ? a.fast ? 'run' + (1 + (n & 1)) : 'walk' + (1 + (n & 3)) : a.p || 'stand'; T.push({ n: `${a.kind}-${p}`, h: Math.atan2(st.cu * lx + st.sv * ly, -(st.sv * lx - st.cu * ly)), x: e.x, z: e.z, y: a.z, big: a.k, solid: 1, star: 1, shade: 10 }); } else T.push({ n: 'em-' + a.n, h: h0, x: e.x, z: e.z, y: max(0, a.z), big: a.k, front: a.held ? 6 : a.flat ? -8 : 1, shade: a.flat || a.held || flying(a) ? 0 : 5, solid: 1, star: 1 }); }
      for (const p of Q.fx) if (p.t > 0) { const e = st.at(p.x, p.y); T.push({ n: 'em-' + p.n, h: h0, x: e.x, z: e.z, y: max(0, p.z), front: 9, shade: 0, solid: 1, star: 1 }); } }; }
  const WIDE = /^q-(tree|well|hoop|hoopy|snow|bush|stone|stoney)$/, up1 = a => a.flat || WIDE.test(a.n) ? 1 : 1.75, VIEWS = ['back', 'back3', 'side', 'front3', 'front', 'front3', 'side', 'back3']; let SP = null;
  { const was = Herd.list; Herd.list = () => { const O = was(); if (!Q?.P || Q.P.st.z > .72) return O; const G = Q.P, st = Q.st, s = st.s, up = Math.atan2(G.st.T.dot(st.rt), G.st.T.dot(st.T)), F = [], L = [], E = []; for (const a of Q.things) { if (a.gone && !a.done || a.k <= .05) continue; const e = st.dir(a.x, a.y), h = G.heightAt(e), k = s * a.k; if (a.an) { if (SEA.includes(a.kind)) { SP ||= { ...SEAPICS.all(), ...SEAMOVES.all() }; const q = SP[a.p]; if (!q) continue; const y0 = q.low !== undefined && a.c !== null ? a.c - q.low : a.z, sunk = max(0, -y0); if (sunk < q.h - 1) L.push({ n: a.p, d: e, h: h + max(0, y0) * k, size: k, flip: ((a.h % 360) + 360) % 360 < 180 ? 1 : 0, cut: (q.h - sunk) / q.h, shade: Q.wet ? 0 : 12 }); continue; } const n = ((Math.round((a.h * Math.PI / 180 - up) / (TAU / 8)) % 8) + 8) % 8, m = Math.floor(a.leg / (a.fast ? 13 : 4) / a.k), p = a.p === 'go' ? a.fast ? 'run' + (1 + (m & 1)) : 'walk' + (1 + (m & 3)) : a.p || 'stand'; L.push({ n: `${a.kind}-${p}-${VIEWS[n]}`, d: e, h: h + a.z * s, size: k, flip: n > 0 && n < 4 ? 1 : 0, shade: 18 * a.k }); } else (a.flat ? F : L).push({ n: 'em-' + a.n, d: e, h: h + max(0, a.z) * s, size: k * up1(a), flip: 0, shade: 0 }); }
      for (const p of Q.fx) if (p.t > 0) { const e = st.dir(p.x, p.y); E.push({ n: 'em-' + p.n, d: e, h: G.heightAt(e) + max(0, p.z) * s, size: s * 1.4, flip: 0, shade: 0 }); } return [...F, ...O, ...L, ...E]; }; }
  return { DEF, KINDS, OLD, go, begin, stop, wants, has, story, win, thanks, owns, frame, get on() { return !!Q; }, get why() { return why; }, get Q() { return Q; }, me };
})();
