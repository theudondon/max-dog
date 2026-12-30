// round 35. The animals of the farm, the meadow and the mountains live: they graze, look up, walk a few steps, lie down and chew, sleep, get up, wag and shake, everyone at their own time.
// The same animals on the planet (planet.js calls join, step and list) and close up in the app (Home's tick and things). One brain for both: every herd lives on a flat piece of ground, x to the east and z to the south, and E says how that ground is.
// When Max comes, every animal draws a mood, new for every visit. Most are friendly or curious. Some are shy, and some are friendly first and then run off. They come back when he is quiet.
// Nobody talks in words, only with the small pictures of emo.js. Nobody ever stands in his way: they step aside.
// Saved: S.adv.herd = { cow: 1 ... } (who he has met, rank.js)
const Herd = window.Herd = (() => {
  const K = Home.kit, { X, d, c } = K, TAU = Math.PI * 2, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], cl = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, dist = (a, b) => hyp(a.x - b.x, a.z - b.z), way = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), arc = a => Math.atan2(Math.sin(a), Math.cos(a)), A_ = () => S.adv || {};
  const pick = o => { let t = Object.values(o).reduce((a, b) => a + b, 0) * Math.random(); for (const k in o) if ((t -= o[k]) <= 0 && o[k] > 0) return k; return Object.keys(o)[0]; };
  // see: from how far they notice him. walk, trot, run: squares a second. step: how far the ground goes by with every picture of the walk. half: from the middle to the nose. area: how far they stray from the middle of the herd. leash: how far they come along. mood: how often each one
  const KINDS = {
    cow: { see: 165, walk: 19, trot: 46, run: 135, step: 4.4, half: 25, high: 44, area: 200, leash: 520, calm: .7, mood: { curious: 47, friend: 30, shy: 11, flip: 12 } },
    sheep: { see: 150, walk: 16, trot: 44, run: 170, step: 2.8, half: 18, high: 33, area: 170, leash: 460, calm: .25, mood: { friend: 46, curious: 28, shy: 12, flip: 14 } },
    goat: { see: 170, walk: 23, trot: 58, run: 185, step: 3.9, half: 19, high: 42, area: 180, leash: 560, calm: .5, mood: { play: 42, friend: 19, curious: 16, shy: 8, flip: 15 } },
    ...SMALL.KINDS,
  }, RUN = 200;
  const LIFE = { cow: { eat: 34, look: 14, walk: 26, lie: 10, tail: 13, shake: 5 }, sheep: { eat: 36, look: 13, walk: 30, lie: 9, tail: 5, shake: 7 }, goat: { eat: 22, look: 15, walk: 34, lie: 7, tail: 7, shake: 6, hop: 9 }, ...SMALL.LIFE };

  /* ---------- the herds ---------- */
  // of the app: k, how many, where, how far they stray. On the planet they stand on the same spot
  const APP = [['cow', 3, 1490, 1120, 125, 'farm'], ['sheep', 3, 1255, 1215, 80, 'farm'], ['sheep', 4, -1500, 1330, 120, 'meadow'], ...SMALL.APP];
  const NOBODY = { x: 1e7, z: 1e7, v: 0, h: 0 }; let E = null, t = 0, max = NOBODY, herds = [], log = [], off = new Set();
  const born = (g, k, x, z) => { const a = { k, o: KINDS[k], g, x, z, h: r(0, TAU), p: 'stand', y: 0, w: r(0, 9), wait: r(0, 4), up: r(8, 60), em: null, mood: null, first: 1, sec: 0, run: null, go: null }; if (Math.random() < .22) a.p = 'lie'; else if (Math.random() < .5) a.p = 'eat1'; g.L.push(a); return a; };
  const herd = (k, x, z, area, o = {}) => { const g = { k, x, z, fx: 0, fz: 0, ft: r(20, 50), area, L: [], ...o }; herds.push(g); return g; };
  function appHerds() { for (const [k, n, x, z, area, place] of APP) { const g = herd(k, x, z, area, { app: 1, place }); for (let i = 0; i < n; i++) { let q = null; for (let j = 0; j < 40 && !q; j++) { const a = r(0, TAU), m = Math.sqrt(Math.random()) * area, p = { x: x + Math.sin(a) * m, z: z + Math.cos(a) * m }; if (ground(p.x, p.z, 0, k) && g.L.every(b => dist(b, p) > KINDS[k].half * 1.9 + 8)) q = p; } if (q) born(g, k, q.x, q.z); } } }
  // the ground of the app: grass, dry, nothing on it
  const misty = g => g.app && !Quest.seen(g.place);   // on the planet: nobody has been there yet
  const ground = (x, z, wide, k) => World3.dry(x, z) && !World3.inside(x, z) && (wide || (KINDS[k]?.soil || [0, 4, 8]).includes(World3.kind(x, z))) && World3.dry(x + 12, z) && World3.dry(x - 12, z);

  /* ---------- how they move ---------- */
  const size = () => E.s(), free = (a, x, z, wide) => E.ok(a.g, x, z, wide), clearWay = (a, p, wide) => { const l = dist(a, p), n = Math.max(1, Math.ceil(l / 14)); for (let i = 1; i <= n; i++) if (!free(a, a.x + (p.x - a.x) * i / n, a.z + (p.z - a.z) * i / n, wide)) return false; return true; };
  const legs = (a, q, fast) => { a.w += q * (a.o.fly && fast ? 1.6 : 1); a.fast_ = fast; const n = Math.floor(a.w / (fast ? a.o.step * 3.2 : a.o.step)); a.p = fast ? 'run' + (1 + (n & 1)) : 'walk' + (1 + (n & 3)); };
  const turnTo = (a, h, dt, q) => { const g = arc(h - a.h), m = q * dt; a.h += Math.abs(g) < m ? g : Math.sign(g) * m; return Math.abs(g); };
  // one step on the way to p. They walk where they look: first the head comes round, then they go. -> 1 there, -1 it does not go on, 0 on the way
  // Something in the way (a tree, water, another animal): it walks round it, first on one side, then on the other
  function stride(a, p, v, dt, wide) {
    const s = size(), l = dist(a, p); if (l < 3.5 * s) return 1; const D = a.dodge; if (D && (D.t -= dt) < 0) { D.on = 0; if (D.t < -3) a.dodge = null; } const g = turnTo(a, way(a, p) + (D?.on ? D.k * 1.25 : 0), dt, v > 60 ? 6.5 : 2.6), q = v * cl(1.25 - g * 1.15, 0, 1) * cl(l / (v * s * .25), .35, 1), m = q * s * dt, x = a.x + Math.sin(a.h) * m, z = a.z - Math.cos(a.h) * m, look = 7 * s, X = a.x + Math.sin(a.h) * look, Z = a.z - Math.cos(a.h) * look;
    if (q > 0) {
      let no = free(a, a.x, a.z, wide) && (!free(a, x, z, wide) || l > look && !free(a, X, Z, wide)); if (!no) for (const g of herds) if (g === a.g || g.app && a.g.app) for (const b of g.L) if (b !== a) { const e = dist(b, { x, z }); if (e < (a.o.half + b.o.half) * .72 * s && e < dist(b, a)) no = true; }
      if (no) { const n = (D?.n || 0) + (D?.on ? D.t < .35 ? 1 : 0 : 1); if (n > 7) { a.dodge = null; return -1; } if (!D || !D.on || D.t < .35) { const side = k => { const h = way(a, p) + k * 1.25; let r_ = 0; for (let i = 1; i < 5; i++) if (free(a, a.x + Math.sin(h) * 9 * i * s, a.z - Math.cos(h) * 9 * i * s, wide)) r_++; return r_; }, k = D && n % 3 ? D.k : side(1) > side(-1) ? 1 : side(1) < side(-1) ? -1 : D ? -D.k : Math.random() < .5 ? 1 : -1; a.dodge = { on: 1, t: r(.55, 1) * 60 / cl(v, 20, 110) * .8, n, k }; } legs(a, 2.6 * dt * 7, false); return 0; }
      a.x = x; a.z = z;
    }
    legs(a, Math.max(q * dt, g > .05 ? Math.min(g, 2.6 * dt) * 7 : 0), q > 62); return 0;
  }
  // a spot in the herd's own ground
  function spot(a, near = 26, far = 130) { const s = size(), g = a.g, m = g.area; for (let i = 0; i < 16; i++) { const h = r(0, TAU), l = r(near, far) * s, p = { x: a.x + Math.sin(h) * l, z: a.z - Math.cos(h) * l }; if (hyp(p.x - g.x - g.fx, p.z - g.z - g.fz) > m) continue; if (g.L.some(b => b !== a && dist(b.to || b, p) < 52 * s) || !clearWay(a, p)) continue; return p; } return null; }
  const home = a => { const g = a.g; for (let i = 0; i < 20; i++) { const h = r(0, TAU), m = Math.sqrt(Math.random()) * g.area * .8, p = { x: g.x + g.fx + Math.sin(h) * m, z: g.z + g.fz - Math.cos(h) * m }; if (free(a, p.x, p.z) && !g.L.some(b => b !== a && dist(b.to || b, p) < 48)) return p; } return { x: g.x, z: g.z }; };
  // beside him, where you can see both: left or right, then a little behind. Everyone has their own place
  const beside = a => { const s = size(), [u, v] = E.right(), m = 17 + a.o.half, L = [[-m, 0], [m, 0], [-m * .8, -m * .75], [m * .8, -m * .75]], ok = L.map((q, i) => [q, i]).filter(([, i]) => i === a.slot || !herds.some(g => g.L.some(b => b !== a && b.slot === i))).map(([[p, q], i]) => ({ i, x: max.x + (u * p - v * q) * s, z: max.z + (v * p + u * q) * s })).filter(p => free(a, p.x, p.z, 1) && !E.taken?.(a, p)); if (!ok.length) return null; const now = ok.find(p => p.i === a.slot), best = ok.sort((p, q) => dist(p, a) - dist(q, a))[0], p = now && dist(now, a) < dist(best, a) + 40 * s ? now : best; a.slot = p.i; return p; };
  const away = (a, near, far, wide = 1.1) => { const s = size(), h0 = way(max, a); for (let i = 0; i < 18; i++) { const h = h0 + r(-1, 1) * (.35 + i * wide / 9), l = r(near, far) * s, p = { x: a.x + Math.sin(h) * l, z: a.z - Math.cos(h) * l }; if (hyp(p.x - a.g.x, p.z - a.g.z) < a.o.leash * Math.max(1, s * .8) && dist(p, max) > dist(a, max) && clearWay(a, p, 1)) return p; } return null; };

  /* ---------- small things ---------- */
  const say = (a, L, stay = 1.7) => { if (!off.has('say')) E.say(a, [].concat(L), stay); };
  const VOICE = { cow: () => { E.beep(150, .5, 'sawtooth', .016, 112); }, sheep: () => { for (let i = 0; i < 4; i++) E.later(i * 85, () => E.beep(430 - i * 8, .07, 'sawtooth', .012, 400)); }, goat: () => { for (let i = 0; i < 5; i++) E.later(i * 62, () => E.beep(560 - i * 14, .05, 'sawtooth', .011, 500)); } };
  let voiceAt = 0; const voice = a => { if (t < voiceAt) return; voiceAt = t + 2.2; (VOICE[a.k] || window.Voice?.[a.k])?.(); };
  function met(a) { if (!S.adv || A_().herd?.[a.k]) return; S.adv.herd = { ...A_().herd, [a.k]: 1 }; save(); if (S.sound !== false) MiniGames.api.snd.good(); X.did?.('met'); window.Rank?.news(a.k); }

  /* ---------- the life of one animal ---------- */
  // every script gives back: a number (wait so long), { to: () => spot, v, till, wide } (walk there: true when it got there), { face: () => spot } (turn to it)
  const LIE = /^(lie|lie2|sleep)$/, flat = a => LIE.test(a.p);
  function* rise(a) { if (!flat(a)) return; a.p = 'up'; yield .55; a.p = 'stand'; yield .3; a.up = r(35, 80); }
  function* down(a) { if (flat(a)) return; a.p = 'stand'; yield .4; a.p = 'up'; yield .55; a.p = 'lie'; yield .8; }
  function* chew(a, l) { for (let u = 0; u < l;) { a.p = 'eat1'; const q = r(.34, .6); yield q; a.p = 'eat2'; yield .28; u += q + .28; if (Math.random() < .14) { a.p = 'eat1'; yield r(.7, 1.3); u += 1; } } }
  const DO = {
    *eat(a) { for (let i = r(1, 4) | 0; i >= 0; i--) { yield* chew(a, r(2, 6)); if (!i) break; const l = r(10, 30) * size(), h = a.h + r(-.6, .6), p = { x: a.x + Math.sin(h) * l, z: a.z - Math.cos(h) * l }; if (hyp(p.x - a.g.x - a.g.fx, p.z - a.g.z - a.g.fz) > a.g.area || !clearWay(a, p)) break; yield { to: () => p, v: a.o.walk * .62, till: 5 }; } },
    *look(a) { a.p = 'stand'; yield r(.2, .6); a.p = 'look'; yield r(.9, 2.4); a.p = 'stand'; yield r(.3, 1); if (Math.random() < .3) { a.p = 'tail2'; yield .18; a.p = 'stand'; yield .5; } },
    *walk(a) { const p = spot(a); if (!p) return void (yield* DO.look(a)); a.p = 'stand'; yield r(.1, .5); yield { to: () => p, v: a.o.walk * r(.85, 1.2), till: 16 }; a.p = 'stand'; yield r(.3, 1.4); },
    *lie(a) { yield* down(a); const night = E.night(); for (let i = r(4, night ? 14 : 9) | 0; i > 0; i--) { if (Math.random() < (night ? .6 : .16)) { a.p = 'sleep'; if (Math.random() < .3 && E.shown(a)) say(a, 'zz', 2.2); yield r(5, 13); a.p = 'lie'; yield r(.6, 2); } else { for (let j = r(4, 9) | 0; j > 0; j--) { a.p = 'lie2'; yield .3; a.p = 'lie'; yield r(.3, .55); } yield r(.6, 2.6); } } yield* rise(a); },
    *tail(a) { a.p = 'stand'; yield .3; for (let i = r(2, 5) | 0; i > 0; i--) { a.p = 'tail1'; yield .17; a.p = 'stand'; yield .1; a.p = 'tail2'; yield .17; a.p = 'stand'; yield r(.1, .5); } yield r(.3, 1); },
    *shake(a) { a.p = 'stand'; yield .2; for (let i = 0; i < 4; i++) { a.p = 'shake1'; yield .09; a.p = 'shake2'; yield .09; } a.p = 'stand'; yield r(.4, 1); },
    // onto the bird feeder, a few seeds, and down again
    *perch(a) {
      const F = a.g.feed; if (!F || a.g.L.some(b => b !== a && b.perch)) return void (yield* DO.eat(a)); const fly = function* (x, z, y) { const x0 = a.x, z0 = a.z, y0 = a.perch || 0, l = Math.max(.35, hyp(x - x0, z - z0) / 120); a.h = Math.atan2(x - x0, z0 - z); for (let u = 0; u < 1;) { u = Math.min(1, u + .05 / l); a.x = x0 + (x - x0) * u; a.z = z0 + (z - z0) * u; a.perch = y0 + (y - y0) * u + Math.sin(u * Math.PI) * 14; a.y = a.perch; a.p = 'run' + (1 + (t * 14 & 1)); yield .05; } a.p = 'stand'; };
      a.perch = .1; yield* fly(F.x + r(-3, 3), F.z + 1, 31); a.h = r(0, TAU); for (let i = r(2, 5) | 0; i >= 0; i--) { yield* chew(a, r(1, 2.4)); a.p = 'look'; yield r(.4, 1.1); if (Math.random() < .3) { voice(a); say(a, 'note', 1.2); } } const q = home(a); yield* fly(q.x, q.z, 0); a.perch = 0; },
    *hop(a) { a.p = 'stand'; yield .3; for (let i = r(1, 3) | 0; i >= 0; i--) yield* hop(a); yield r(.4, 1.2); },
  };
  function* hop(a, l = .34, high = 7) { a.p = 'hop'; a.hop = { t: 0, l, high }; yield l; a.y = 0; a.p = 'stand'; yield .1; }
  function* life(a) {
    if (a.first) { a.first = 0; if (a.p === 'lie') { yield r(3, 14); yield* DO.lie(a); } }
    for (;;) { a.act = ''; if (!E.calm() && !near(a, a.o.see) && hyp(a.x - a.g.x - a.g.fx, a.z - a.g.z - a.g.fz) > a.g.area * 1.3) { a.act = 'home'; yield* bye(a); yield .3; } if (E.calm()) { yield* quiet(a); continue; } const w = { ...LIFE[a.k] }; if (a.up > 0) w.lie = 0; if (E.night()) { w.lie *= 7; w.eat *= .5; w.hop = 0; } if (a.last && a.last !== 'eat') w[a.last] = 0; else if (a.last) w.eat *= .4; if (dist(a, max) < a.o.see * size()) w.lie *= .3; a.act = a.last = pick(w); yield* DO[a.act](a); }
  }
  // for people who don't want things to move: calm poses, changing slowly, and nobody walks
  function* quiet(a) { a.act = 'quiet'; a.p = one(['stand', 'eat1', 'lie', 'stand', 'eat1']); yield r(8, 18); }

  /* ---------- when he comes ---------- */
  const busy_ = () => E !== EP && !!window.Wild?.Q, near = (a, m) => !busy_() && dist(a, max) < m * size(), stop = () => max.v < 14, him = () => max === NOBODY ? null : max;
  function* face(a, b = him) { if (flat(a)) yield* rise(a); yield { face: b }; }
  // up to him, to a place of its own. true: there
  function* come(a, v, pause) {
    if (flat(a)) yield* rise(a); const s0 = size(); if (pause && dist(a, max) > 95 * s0) { const p0 = { x: a.x, z: a.z }; yield { to: () => { const m = .5; return { x: p0.x + (max.x - p0.x) * m, z: p0.z + (max.z - p0.z) * m }; }, v, till: 9, wide: 1, stop: () => near(a, 60) }; yield* face(a); a.p = 'stand'; yield r(.4, .9); a.p = 'sniff'; yield r(.6, 1.2); }
    for (let i = 0; i < 7; i++) { const p = beside(a); if (!p) { yield* face(a); a.p = 'look'; yield r(.8, 1.6); if (!near(a, a.o.see * 2.2)) return false; continue; } const ok = yield { to: () => beside(a) || p, v: () => v * (i ? 1.3 : 1) + (max.v > 40 ? max.v * .8 : 0), till: 9, wide: 1, stop: () => !near(a, a.o.see * 2.2) }; if (ok && near(a, 34 + a.o.half)) { yield* face(a); return true; } if (!near(a, a.o.see * 2.2)) return false; yield .15; } return false;
  }
  function* hello(a) { a.p = 'sniff'; yield .5; a.p = 'stand'; yield .22; a.p = 'sniff'; yield .6; a.p = 'stand'; met(a); voice(a); E.meet?.(a); }
  function* along(a, l) {   // with him for a while, behind him, and beside him when he stands
    const end = t + l; let still = 0; while (t < end && near(a, 420) && hyp(a.x - a.g.x, a.z - a.g.z) < a.o.leash * Math.max(1, size() * .8)) {
      if (!stop()) { if (flat(a)) yield* rise(a); still = 0; const ok = yield { to: () => { const m = (36 + a.o.half) * size(); return { x: max.x - Math.sin(max.h) * m, z: max.z + Math.cos(max.h) * m }; }, v: () => cl(dist(a, max) / size() * 1.5 - 30, a.o.walk * 1.4, a.o.run), till: 2.5, wide: 1, stop }; a.p = ok === undefined || ok ? 'stand' : a.p; yield ok === false ? .4 : .05; continue; }
      if (!near(a, 40 + a.o.half) && !(yield* come(a, a.o.trot))) { yield .5; still += .5; if (still > 4) return; continue; } if (!flat(a)) yield* face(a); still += .8; if (still > 3 && !flat(a) && Math.random() < .3 && !E.calm()) { yield* down(a); say(a, one(['heart', 'happy']), 2); } if (flat(a)) { a.p = 'lie2'; yield .3; a.p = 'lie'; yield .5; } else { a.p = one(['stand', 'stand', 'look', 'tail1', 'sniff']); yield r(.4, .9); a.p = 'stand'; }
    }
  }
  // rolled up: nobody home, until it is quiet
  function* ball(a) { a.p = 'lie'; say(a, 'scared', .9); for (let i = 0; i < 12; i++) { yield .5; if (i > 3 && (stop() || !near(a, 90))) break; } a.p = 'up'; yield .3; a.p = 'look'; say(a, 'eyes', 1); yield .7; a.p = 'stand'; }
  function* flee(a, L = 'bang') {
    if (a.o.ball) return yield* ball(a);
    if (flat(a)) { a.p = 'up'; yield .25; a.p = 'stand'; } if (L) say(a, L, .9); a.slot = undefined; const p = away(a, 130, 240); if (!p) { yield* face(a); a.p = 'look'; yield 1.2; return; } yield* hop(a, .24, 6); yield { to: () => p, v: a.o.run, till: 5, wide: 1 }; yield* face(a); a.p = 'stand'; yield r(.4, 1);
    // the others of the flock are startled too, a little
    }
  function scare(a) { for (const b of a.g.L) if (b !== a && dist(a, b) < 120 * size() && !b.with && Math.random() > b.o.calm && t > (b.spook || 0)) start(b, (function* () { b.spook = t + 9; yield r(.05, .35); const p = away(b, 45, 90); if (flat(b)) { b.p = 'up'; yield .3; } if (p) yield { to: () => p, v: b.o.run * .8, till: 3, wide: 1 }; yield* face(b); b.p = 'look'; yield r(.8, 1.8); })(), 'startled'); }
  function* bye(a) { if (hyp(a.x - a.g.x - a.g.fx, a.z - a.g.z - a.g.fz) < a.g.area * 1.15) return; if (flat(a)) yield* rise(a); const p = home(a); a.slot = undefined; for (let i = 0; i < 5; i++) { if (yield { to: () => p, v: a.o.walk * 1.5, till: 30, wide: 1 }) return; const m = spot2(a, p); if (m) yield { to: () => m, v: a.o.walk * 1.4, till: 8, wide: 1 }; else yield 1; } }
  // round something: a spot to the side from where it goes on
  const spot2 = (a, p) => { const s = size(), h = way(a, p); for (const m of [50, 90, 140]) for (const k of [.9, -.9, 1.6, -1.6, 2.4, -2.4]) { const q = { x: a.x + Math.sin(h + k) * m * s, z: a.z - Math.cos(h + k) * m * s }; if (clearWay(a, q, 1)) return q; } return null; };
  const MOOD = {
    *curious(a) { yield* face(a); a.p = 'look'; say(a, 'eyes', 1.3); yield r(.8, 1.5); if (!(yield* come(a, a.o.walk * 1.6, 1))) return; a.with = 1; yield* hello(a); say(a, one([['nose', 'ask'], ['nose'], ['ask']])); yield r(1, 1.8); a.p = 'sniff'; yield .7; a.p = 'stand'; say(a, one(['heart', 'happy', ['paw', 'heart']])); E.hearts(a, 2); yield .8; yield* along(a, r(5, 13)); },
    *friend(a) { yield* face(a); say(a, 'happy', 1.2); yield r(.2, .5); if (!(yield* come(a, a.o.trot))) return; a.with = 1; yield* hello(a); say(a, one([['happy', 'heart'], ['heart'], ['laugh', 'heart']])); E.hearts(a, 3); yield 1.1; a.p = 'tail1'; yield .2; a.p = 'tail2'; yield .2; a.p = 'stand'; yield* along(a, r(10, 24)); },
    *play(a) { yield* face(a); a.p = 'bow'; say(a, one([['ball', 'ask'], ['laugh']]), 1.4); yield .9; yield* hop(a); if (!(yield* come(a, a.o.trot))) return; a.with = 1; yield* hello(a); for (let i = 0; i < 2 && near(a, 90); i++) { a.p = 'bow'; yield .8; yield* hop(a); yield* hop(a); if (stop() && !E.calm()) { const h0 = way(max, a), k = Math.random() < .5 ? 1 : -1; for (let j = 1; j < 5; j++) { const h = h0 + k * j * 1.57, m = 62 * size(), p = { x: max.x + Math.sin(h) * m, z: max.z - Math.cos(h) * m }; if (!(yield { to: () => p, v: 96, till: 2.4, wide: 1 })) break; } } yield* come(a, a.o.trot); } say(a, one([['laugh', 'heart'], ['happy']])); E.hearts(a, 2); yield 1; yield* along(a, r(6, 16)); },
    *shy(a) { if (a.o.ball && near(a, 100)) yield* ball(a); else if (near(a, 100)) { say(a, 'scared', 1.1); if (flat(a)) yield* rise(a); const p = away(a, 60, 130); if (p) yield { to: () => p, v: max.v > RUN ? a.o.run : a.o.trot, till: 6, wide: 1 }; } yield* face(a); a.p = 'look'; say(a, 'eyes', 1.4); yield* dare(a); },
    *flip(a) { yield* face(a); say(a, one(['happy', 'eyes']), 1.2); yield .4; if (!(yield* come(a, a.o.trot * .9))) return; a.with = 1; yield* hello(a); say(a, 'heart', 1.3); yield r(1.2, 3.2); a.with = 0; scare(a); yield* flee(a, 'bang'); a.p = 'look'; yield r(1.5, 3); say(a, one(['laugh', 'eyes']), 1.4); yield* dare(a); },
  };
  // from a little way off: when he is quiet for a moment it comes after all
  function* dare(a) { let q = 0; for (let i = 0; i < 40 && near(a, a.o.see * 2.4); i++) { q = max.v < 30 ? q + 1 : 0; if (q > 4) { say(a, 'ask', 1.2); if (yield* come(a, a.o.walk * 1.5, 1)) { a.with = 1; yield* hello(a); say(a, 'heart'); E.hearts(a, 2); yield 1; yield* along(a, r(5, 12)); } return; } if (near(a, 62) && !stop()) { const p = away(a, 60, 110); if (p) yield { to: () => p, v: a.o.trot, till: 4, wide: 1 }; q = 0; } if (!flat(a)) { yield* face(a); a.p = one(['stand', 'look', 'stand', 'eat1']); } yield 1; } }
  const start = (a, g, name) => { a.run = g; a.act = name; a.wait = 0; a.go = null; if (!a.o.fly) a.y = 0; a.perch = 0; a.hop = null; a.to = null; };
  const visit = (a, how) => { const w = { ...a.o.mood }; if (A_().mates?.[a.k]) { w.shy = w.flip = 0; w.friend *= 2; } if (how === 'run') { w.shy *= 1.4; w.flip *= 1.2; } else if (how === 'still') { w.shy *= .6; w.flip *= .85; } a.mood = pick(w); a.seen = t; a.wait_ = r(.1, 1.3); a.n = (a.n || 0) + 1; log.push({ k: a.k, mood: a.mood, how, t }); if (log.length > 2000) log.shift(); };
  function* script(a, m) { a.done = 0; yield a.wait_; yield* MOOD[m](a); a.done = 1; a.with = 0; a.slot = undefined; yield* bye(a); }

  function aside(a, side, v) {
    const s = size(), back = a.with ? a.mood : null, want = !back && !a.done && MOOD[a.mood] ? a.mood : null; let p = null; for (const k of [0, .5, -.5, 1.1, -1.1, 1.8, -1.8, 3.1]) { const q = { x: a.x + Math.sin(side + k) * 34 * s, z: a.z - Math.cos(side + k) * 34 * s }; if (clearWay(a, q, 1)) { p = q; break; } } if (!p) return;
    start(a, (function* () { if (flat(a)) { a.p = 'up'; yield .2; a.p = 'stand'; } yield { to: () => p, v, till: 2, wide: 1 }; yield* face(a); a.p = 'stand'; yield .3; if (back) yield* along(a, r(4, 9)); else if (want && max !== NOBODY && near(a, a.o.see * 2)) { yield* MOOD[want](a); a.done = 1; } a.with = 0; a.slot = undefined; yield* bye(a); })(), 'aside');
  }
  function think(a, dt) {
    if (a.drive) { a.drive(a, dt); a.y_ = a.y; return; } if (window.Mood?.herd(a, dt, max, E)) return; if (a.o.brain) return void window.Bees?.think(a, dt, max); a.up -= dt; if (a.spook === undefined) a.spook = 0; const s = size();
    {
      const l = dist(a, max) / s; if (E.calm()) { if (l < 90 && !a.mood) { a.mood = 'calm'; if (!flat(a)) a.p = 'look'; a.wait = 5; say(a, 'heart', 2.4); met(a); } }
      else if (max !== NOBODY && !busy_() && !a.mood && l < a.o.see && !max.ride && !max.wet) { const how = max.v > RUN ? 'run' : max.v < 14 ? 'still' : 'walk'; if (E.night() && a.p === 'sleep' && l > 70) { /* sleeps on */ } else { visit(a, how); start(a, script(a, a.mood), a.mood); } }
      else if (a.mood && l > a.o.see * 2.3) { if (t - (a.left ||= t) > 4) { a.mood = null; a.left = 0; } } else a.left = 0;
      // he runs right at them: away. Quiet ones only make room
      if (l < 85 && max.v > RUN && !a.with && t > a.spook && a.act !== 'startled' && Math.abs(arc(max.h - way(max, a))) < .7 && !E.calm()) { a.spook = t + 7; if (Math.random() > a.o.calm) { const m = a.mood; scare(a); start(a, (function* () { yield* flee(a, 'scared'); yield* dare(a); a.with = 0; a.slot = undefined; yield* bye(a); })(), 'startled'); a.mood = m; } }
      // never in his way
      if (l < a.o.half * .62 + 9 && a.act !== 'aside' && t > (a.asideAt || 0) && !E.calm()) { a.asideAt = t + 1.2; const h = way(max, a), side = max.v > 14 ? max.h + (arc(h - max.h) > 0 ? 1.35 : -1.35) : h; aside(a, side, cl(max.v, 45, 120)); }
      const u = E.person?.(); if (u && max !== NOBODY && hyp(u.x - a.x, (u.z - a.z) * 1.3) < a.o.half * .5 + 8 && a.act !== 'aside' && t > (a.asideAt || 0) && !E.calm()) { a.asideAt = t + 1.6; aside(a, way(u, a), 60); }
    }
    if (a.hop) { a.hop.t += dt; const u = Math.min(1, a.hop.t / a.hop.l); a.y = Math.sin(Math.PI * u) * a.hop.high; if (u >= 1) { a.hop = null; a.y = 0; } }
    if (a.o.fly && !a.hop && !a.perch) { const e = a.go && a.fast_ && /^run/.test(a.p) ? a.o.fly * (1 + Math.sin(t * 5 + a.up) * .12) : 0; a.y += (e - a.y) * Math.min(1, dt * 5); if (a.y < .3) a.y = 0; }
    if (a.go) {
      const g = a.go, p = g.to ? g.to() : null; let end; if (g.face) { const b = g.face(); if (!b) end = true; else { const q = turnTo(a, way(a, b), dt, 4); if (q < .12) { a.p = 'stand'; end = true; } else legs(a, Math.min(q, 4 * dt) * 7); } }
      else if (E.calm() || g.stop?.()) end = true; else if ((g.till -= dt) < 0) end = false; else { a.to = p; const o = p ? stride(a, p, typeof g.v === 'function' ? g.v() : g.v, dt, g.wide) : -1; if (o) end = o > 0; }
      if (end === undefined) return; a.go = a.to = null; if (!g.face) a.p = 'stand'; return next(a, end);
    }
    if ((a.wait -= dt) <= 0) next(a);
  }
  function next(a, v) { for (let i = 0; i < 6; i++) { if (!a.run) { a.run = life(a); a.act = ''; } const q = a.run.next(v); v = undefined; if (q.done) { a.run = null; a.with = 0; a.slot = undefined; continue; } if (typeof q.value === 'number') { a.wait = q.value; if (a.wait > 0) return; } else { a.go = q.value; a.wait = 0; return; } } a.wait = .3; }
  const live = (g, dt) => { if ((g.ft -= dt) < 0) { g.ft = r(35, 80); const h = r(0, TAU), m = r(0, .45) * g.area; g.fx = Math.sin(h) * m; g.fz = Math.cos(h) * m; } for (const a of g.L) think(a, dt); };

  /* ---------- on the planet ---------- */
  let both = null, G = null, HP = null, EM = null, mine = [], P0 = null, vMax = 0, hMax = 0, tp = null; const D = Math.PI / 180, calm = () => K.calm.matches || S.calm, beep = (f, l, type, v, end) => (S.tab === 'map' || S.tab === 'dog') && S.sound !== false && MiniGames.api.beep(f, l, type, v, end);
  const frame_ = (g, o) => { const n = new G.V(0, 1, 0).addScaledVector(o, -o.y).normalize(); g.o = o; g.n = n; g.e = n.clone().cross(o); }, dirOf = (g, x, z) => g.app ? new G.V(...G.appDir(x, z)) : g.o.clone().addScaledVector(g.e, (x - g.x) / G.R).addScaledVector(g.n, -(z - g.z) / G.R).normalize(), flatOf = (g, v) => { const q = v.dot(g.o); return { x: g.x + v.dot(g.e) / q * G.R, z: g.z - v.dot(g.n) / q * G.R }; };
  const fits = (g, n) => KINDS[g.k]?.on ? KINDS[g.k].on.test(n) : !BAD.test(n), BAD = /^(corn|crop|furrow|cobble|deep|sea|shallow|foam|lakew|sand|ice)$/, EP = {
    s: () => cl(G.dog.sz, 1, 2.1), ok: (g, x, z, wide) => { if (g.app) return ground(x, z, wide, g.k); const v = dirOf(g, x, z); return !G.wetAt(v) && (wide || fits(g, G.kindAt(v))) && !G.clear(v, 1); }, right: () => { const g = E.g; return [G.dog.rt.dot(g.e), -G.dog.rt.dot(g.n)]; }, night: () => K.night(), calm, beep, later: (ms, f) => setTimeout(() => { if (G && K.gl.on) f(); }, ms), shown: a => a.g.close,
    say: (a, L, stay) => { a.em = { L, t0: t, stay }; }, hearts: (a, n) => { const [u, v] = EP.right(), m = cl(((a.x - max.x) * u + (a.z - max.z) * v) / size() * .5, -60, 60); for (let i = 0; i < n; i++) EP.later(i * 130, () => G.bit('heart', m + r(-8, 8), r(22, 34), 0, 11, 1.3)); },
    meet: a => { if (G.dog.t > .8 && !G.dog.act && G.dog.o.length() < 60) G.act.play('near', 'friend'); },
  };
  const pics = () => HP || (HP = HERDPICS.all()), emos = () => { if (EM) return EM; EM = {}; for (const [n, q] of Emo.pics()) { const o = new Uint8Array(q.w * q.h * 4); q.d.forEach((c, i) => { if (c) o.set([c[0], c[1], c[2], 255], i * 4); }); EM[n.replace(/-front$/, '')] = { w: q.w, h: q.h, d: o, mid: q.w / 2 }; } return EM; };
  // the wild ones of the planet (small.js): every group finds a good piece of ground, always the same one
  function wild() {
    const N = 9000, all = i => { const y = 1 - 2 * (i + .5) / N, a = i * 2.39996323, m = Math.sqrt(1 - y * y); return new G.V(Math.cos(a) * m, y, Math.sin(a) * m); }, home_ = new G.V(...G.appDir(0, 0)), mine_ = []; let salt = 0;
    const around_ = (v, l, n) => { const a = new G.V(0, 1, 0).addScaledVector(v, -v.y).normalize(), b = a.clone().cross(v); return Array.from({ length: n }, (_, i) => v.clone().addScaledVector(a, Math.cos(i / n * TAU) * l / G.R).addScaledVector(b, Math.sin(i / n * TAU) * l / G.R).normalize()); };
    for (const [k, n, land, groups] of SMALL.FAR) {
      const o = KINDS[k], P = land !== '*' && new G.V(...G.places[land].d), L = []; salt += 617; for (let j = 0; j < N; j++) { const i = (j * 3571 + salt) % N, v = all(i), l = P ? P.angleTo(v) * G.R : 0; if (P && l > 1500 || home_.angleTo(v) * G.R < 900 || G.wetAt(v) || !o.on.test(G.kindAt(v)) || G.clear(v, 1)) continue; const R_ = around_(v, 55, 6); if (R_.filter(q => !G.wetAt(q) && o.on.test(G.kindAt(q)) && !G.clear(q, 1)).length < 5) continue; const by = o.by && around_(v, 110, 8).some(q => G.kindAt(q) === o.by); if (o.by && !by) continue; L.push([v, l]); }
      if (P) L.sort((a, b) => a[1] - b[1]); let c = 0; for (const wide_ of P ? [420, 260, 160] : [3600, 2200, 1300]) for (const [v] of L) { if (c >= groups) break; if (mine_.some(([q, w]) => q.angleTo(v) * G.R < (w === k ? wide_ : P ? 230 : 300))) continue; mine_.push([v, k]); c++; const h = herd(k, 0, 0, o.area, { many: n }); frame_(h, v); h.B = [v]; }
    }
  }
  // g: the globe. The animals that were pictures on it are the first ones here, each on its old spot
  function join(g) {
    G = g; herds = herds.filter(h => h.app); if (!herds.length) { appHerds(); } const T = G.took.filter(e => KINDS[e[0]]); for (const e of T) { const v = new G.V(e[1], e[2], e[3]); let h = herds.find(h => !h.app && h.k === e[0] && h.o.angleTo(v) * G.R < 420); if (!h) { h = herd(e[0], 0, 0, KINDS[e[0]].area); frame_(h, v); h.B = []; } h.B.push(v); } wild();
    for (const h of herds) { if (h.app) { frame_(h, new G.V(...G.appDir(h.x, h.z))); continue; } if (!h.B) continue; const m = h.B.reduce((a, b) => a.add(b), new G.V(0, 0, 0)).normalize(); frame_(h, m); const was = E; E = EP; for (const v of h.B) { let p = flatOf(h, v); for (let i = 0; i < 80 && !(EP.ok(h, p.x, p.z) && h.L.every(b => dist(b, p) > 40)); i++) { const m = 14 + i * 3, q = r(0, TAU), o = flatOf(h, v); p = { x: o.x + Math.sin(q) * m, z: o.z + Math.cos(q) * m }; } born(h, h.k, p.x, p.z).first = 1; } while (h.L.length < (h.many || 3)) { let q = null; for (let i = 0; i < 60 && !q; i++) { const p = { x: r(-90, 90), z: r(-90, 90) }; if (EP.ok(h, p.x, p.z) && h.L.every(b => dist(b, p) > KINDS[h.k].half * 1.9 + 10)) q = p; } if (!q) break; born(h, h.k, q.x, q.z).first = 1; } h.B = null; E = was; }
  }
  function step(dt, v) {
    if (!G) return; t += dt; const F = G.dog.d; P0 ||= F.clone(); const s = EP.s(); vMax += (cl(P0.distanceTo(F) * G.R / Math.max(dt, .001) / s, 0, 900) - vMax) * Math.min(1, dt * 7); E = EP;
    for (const g of herds) { const near_ = g.o.dot(F); g.close = near_ > .965 && !misty(g); if (near_ < .9 || misty(g)) continue; E.g = g; const p = flatOf(g, F), q = flatOf(g, P0), l = dist(p, q); if (l > .15) g.mh = way(q, p); max = near_ > .985 && G.st.z < .47 ? { ...p, v: vMax, h: g.mh || 0, ride: !!G.dog.ride, wet: G.dog.wet } : NOBODY; live(g, dt); } P0.copy(F); max = NOBODY;
  }
  const leave = () => { P0 = null; vMax = 0; for (const g of herds) for (const a of g.L) { a.em = null; if (a.mood) { a.mood = null; a.with = 0; a.slot = undefined; a.run = null; a.go = a.to = a.hop = null; a.wait = r(0, 1); if (!flat(a)) a.p = 'stand'; a.y = 0; } } };
  const VIEWS = ['back', 'back3', 'side', 'front3', 'front', 'front3', 'side', 'back3'], sector = (a, q) => { const n = arc(q) / (TAU / 8), m = a.sec; let e = n - m; e -= Math.round(e / 8) * 8; if (Math.abs(e) > .64) a.sec = (Math.round(n) % 8 + 8) % 8; return a.sec; };
  // for the picture: everybody you can see, and what they say
  function list() {
    if (!G) return []; const O = [], z = G.st.z; if (z > .72) return O; const s = EP.s() * (1 - cl((z - .6) / .12, 0, 1)), F = G.st.F; if (s < .1) return O;
    for (const g of herds) { if (g.o.dot(F) < .93 || misty(g)) continue; const up = Math.atan2(G.st.T.dot(g.e), G.st.T.dot(g.n)); for (const a of g.L) {
      if (a.hid || a.o.brain) continue; const v = a.v = dirOf(g, a.x, a.z), n = sector(a, a.h - up), h = G.heightAt(v); O.push({ n: `${a.k}-${a.p}-${VIEWS[n]}`, d: v, h: h + a.y * s, size: s, flip: n > 0 && n < 4 ? 1 : 0, shade: a.k === 'cow' ? n % 4 === 2 ? 40 : 26 : a.o.shade ? n % 4 === 2 ? a.o.shade * 1.3 : a.o.shade : n % 4 === 2 ? 28 : 20 });
      const e = a.em; if (!e || z > .42) continue; const u = t - e.t0, full = e.L.length * .24 + e.stay + .5, out = Math.max(0, u - full + .5); if (u > full) { a.em = null; continue; } const W = e.L.map(n => EM['em-' + n].w), all = W.reduce((p, w) => p + w + 2, -2), b = s * Math.max(1, Math.min(2.6, 1.3 / (s * G.px()))), lie = LIE.test(a.p) ? -12 : /^eat|sniff/.test(a.p) ? -6 : 0; let x = -all / 2;
      e.L.forEach((n, i) => { const q = u - i * .24, m = x + W[i] / 2; x += W[i] + 2; if (q < 0 || out > .44) return; const y = calm() ? 0 : q < .09 ? -3 : q < .17 ? 2 : 0; O.push({ n: 'em-' + n, d: v.clone().addScaledVector(G.dog.rt, m * b / G.R).addScaledVector(G.st.T, -2 / G.R).normalize(), h: h + (a.o.high + lie + a.y + y + out * 26) * s, size: b, flip: 0, shade: 0 }); });
    } } return O;
  }
  // a tap on one of them: it looks, says something, and most of them come
  const poke = a => { voice(a); a.p === 'sleep' ? say(a, 'zz') : say(a, a.mood === 'shy' && !a.with ? 'eyes' : one(['heart', 'happy', 'laugh', 'eyes'])); };
  function tap(x, y) { if (!G || G.st.z > .42) return false; let b = null, m = 1e9; for (const g of herds) if (g.close) for (const a of g.L) { if (!a.v) continue; const q = G.screen(a.v, 16), l = hyp(q.x - x, q.y - y); if (q.on && l < Math.max(24, 24 * EP.s() * G.px()) && l < m) { m = l; b = a; } } if (!b) return false; E = EP; E.g = b.g; if (window.Mood?.tapped(b, 1)) return true; poke(b); if (!calm() && !max.ride) { max = { ...flatOf(b.g, G.dog.d), v: 0, h: 0 }; visited(b); max = NOBODY; } window.Mates?.touch(b.k, b); return true; }
  // who he can walk up to (his scenes, acts.js): on the planet the same list as the things on it
  const things = () => { const O = []; for (const g of herds) if (g.close) for (const a of g.L) if (a.v && !a.md_ && a.act !== 'startled' && (!a.go || a.with)) O.push([a.k, a.v.x, a.v.y, a.v.z, 0, EP.s(), 1, 0, 0, 1, a]); return O; };
  // he is on his way to it: it waits for him
  function visited(a) { if (!a || a.act === 'greeted' || a.with) return; if (!a.mood) a.mood = 'friend'; start(a, (function* () { yield* face(a); a.p = 'stand'; for (let i = 0; i < 50 && !near(a, 40 + a.o.half); i++) yield .15; a.with = 1; yield* face(a); a.p = 'sniff'; yield .7; a.p = 'stand'; yield .3; met(a); a.p = 'sniff'; yield .5; a.p = 'stand'; say(a, one(['heart', 'happy', 'nose'])); yield 1.6; yield* along(a, r(4, 10)); a.with = 0; a.slot = undefined; yield* bye(a); })(), 'greeted'); }

  /* ---------- close up, in the app ---------- */
  const here = () => K.out === 2 && K.mode === 'garden' && !X.map && !K.gl.on && S.tab === 'dog' && S.setup && !!S.adv; let lx = d.x, lz = d.z, va = 0, ha = 0;
  const EA = { s: () => 1, ok: (g, x, z, wide) => ground(x, z, wide, g.k) && hyp(x - g.x, z - g.z) < 640, right: () => [Math.cos(c.yaw), Math.sin(c.yaw)], night: () => K.night(), calm, beep, later: (ms, f) => K.later(ms, f), shown: a => dist(a, d) < 420, person: () => K.u && !K.u.off ? K.u : null, taken: (a, p) => { const u = K.u; return !!u && (hyp(p.x - u.x, (p.z - u.z) * 1.4) < a.o.half + 12); }, say: (a, L, stay) => Emo.say(a, L, { high: a.o.high + (LIE.test(a.p) ? -12 : 0), stay }), hearts: (a, n) => { for (let i = 0; i < n; i++) K.later(i * 120, () => { K.bit('heartp', (a.x + d.x) / 2 + r(-10, 10), r(20, 32), (a.z + d.z) / 2 + 4, r(11, 19), 1.6); K.dirty(); }); }, meet: a => { if (window.Acts?.free?.() && !Acts.on) Acts.play('near', 'friend', a); } };
  // the bird feeder you can buy for the garden (edit.js): the robins come to it, one after the other, and they stay as long as it stands there
  let nextBird = 0; function feeder() {
    const g = herds.find(g => g.app && g.k === 'robin'); if (!g) return; const L = (S.land || []).filter(l => l[1] === 'feeder'), F = L.sort((a, b) => hyp(a[2] - d.x, a[3] - d.z) - hyp(b[2] - d.x, b[3] - d.z))[0]; if (!F) { if (g.L.length) { g.L = []; K.dirty(); } g.feed = null; return; }
    if (!g.feed || g.feed.x !== F[2] || g.feed.z !== F[3]) { if (g.feed && hyp(g.x - F[2], g.z - F[3]) > 160) g.L = []; g.feed = { x: F[2], z: F[3] }; g.x = F[2]; g.z = F[3]; g.fx = g.fz = 0; nextBird = t + 1.5; }
    if (g.L.length >= 3 || t < nextBird || K.night() || hyp(d.x - g.x, d.z - g.z) > 760) return; nextBird = t + r(4, 11); const was = E; E = EA; E.g = g; const p = home({ g }), a = born(g, 'robin', p.x, p.z), from = r(0, TAU), x0 = p.x + Math.sin(from) * 150, z0 = p.z - Math.cos(from) * 150; E = was; a.first = 0;
    start(a, (function* () { a.h = from + Math.PI; for (let u = 0; u < 1; u += .03) { a.perch = 110 * (1 - u) ** 1.5 + .1; a.y = a.perch; a.x = x0 + (p.x - x0) * u; a.z = z0 + (p.z - z0) * u; a.p = 'run' + (1 + (t * 14 & 1)); yield .045; } a.perch = 0; a.p = 'stand'; yield .3; yield* DO.perch(a); })(), 'arrive'); a.x = x0; a.z = z0;
  }
  function tick(dt) {
    const v = hyp(d.x - lx, d.z - lz) / Math.max(dt, .001); if (v > 6 && v < 900) ha = way({ x: lx, z: lz }, d); lx = d.x; lz = d.z; if (v < 900) va += (v - va) * Math.min(1, dt * 7); if (!here() || !herds.length && !World3.partOf) return false; if (!herds.length) { E = EA; appHerds(); }
    feeder(); { const g = herds.find(g => g.app && g.k === 'bee'); if (g && window.Bees && !Edit.on) Bees.come(g, born, dt); } let b = false; const paused = Edit.on || Walk.on || Walk.room || Tour_(); for (const g of herds) { if (!g.app) continue; const l = hyp(g.x - d.x, g.z - d.z); if (l > 1100) continue; if (!b) { t += dt; b = true; } E = EA; EA.g = g; max = paused || X.swim ? NOBODY : { x: d.x, z: d.z, v: va, h: ha, wet: false }; const was = l < 760 && g.L.map(a => a.p + (a.x * 2 | 0) + (a.z * 2 | 0) + a.y + (a.h * 8 | 0)).join(); live(g, dt); max = NOBODY; g.seen = l < 760 && was !== g.L.map(a => a.p + (a.x * 2 | 0) + (a.z * 2 | 0) + a.y + (a.h * 8 | 0)).join(); }
    return herds.some(g => g.app && g.seen && hyp(g.x - d.x, g.z - d.z) < 760);
  }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }
  const ID = 9700; { const was = X.things; X.things = T => { was?.(T); if (K.out !== 2 || X.map) return; let i = 0; for (const g of herds) if (g.app) for (const a of g.L) { const id = ID + i++; if (a.hid) continue; if (hyp(a.x - d.x, a.z - d.z) < 800) T.push({ n: `${a.k}-${a.p}`, h: a.h, x: a.x, z: a.z, y: a.y, id, solid: 1, star: 1, hot: 1, shade: a.k === 'cow' ? 17 : a.o.shade ? Math.max(5, Math.round((a.o.shade - 4) * (a.y > 8 ? .6 : 1) * .7)) : 12 }); } }; }
  { const was = X.tap; X.tap = (i, o) => { if (i < ID || i >= ID + 90 || !here()) return was?.(i, o); const a = herds.filter(g => g.app).flatMap(g => g.L)[i - ID]; if (!a) return true; E = EA; E.g = a.g; poke(a); if (!calm()) visited(a); if (dist(a, d) > 80) { const p = World3.near(a.x + (d.x > a.x ? 46 : -46), a.z + 3); K.walkTo(p, () => { if (dist(a, d) < 120 && !a.o.brain) Acts.play('near', 'friend', a); }); } return true; }; }
  const around = () => here() ? herds.filter(g => g.app).flatMap(g => g.L).filter(a => !a.md_ && a.act !== 'startled' && (!a.go || a.with) && dist(a, d) < 240).map(a => ({ n: a.k, x: a.x, z: a.z, part: World3.partOf(a.x, a.z), hard: [a.o.half, 8], who: a })) : [];
  // the pictures for the sheet of the app
  const sheet = () => Object.keys(pics()).filter(n => APP.some(q => n.startsWith(q[0] + '-')) && !/-(bow|faint)-/.test(n)).map(n => { const q = pics()[n]; ATLAS.mid[n] = q.mid; const D = new Array(q.w * q.h); for (let i = 0; i < D.length; i++) D[i] = q.d[i * 4 + 3] ? (window.BAKED ? BAKED.ink(q.d[i * 4], q.d[i * 4 + 1], q.d[i * 4 + 2]) : [q.d[i * 4], q.d[i * 4 + 1], q.d[i * 4 + 2], 255]) : null; return [n, { w: q.w, h: q.h, d: D }]; });
  // for mood.js: how they walk, and flat ground round a point of the planet
  const kit = { stride, clearWay, dirOf, flatOf, frame: frame_, size: () => EP.s(), max: g => { if (!G || G.st.z >= .47) return null; const p = flatOf(g, G.dog.d), q = g.last; if (q && dist(p, q) > .15) g.mh = way(q, p); g.last = p; return { ...p, v: vMax, h: g.mh || 0, ride: !!G.dog.ride, wet: G.dog.wet }; } };
  return { kit, join, step, tick_: tick, leave, list, tap, things, visited, around, sheet, pics: () => both ||= Object.defineProperties({}, { ...Object.getOwnPropertyDescriptors(pics()), ...Object.getOwnPropertyDescriptors(emos()) }), KINDS, MOOD, get herds() { return herds; }, get log() { return log; }, get t() { return t; }, get E() { return E; } };
})();
