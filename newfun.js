// What he does with the 20 new things of the shop (round 46). The pictures and the places are in newpics.js.
// In the house: he uses them by himself like the couch and the piano (home.js, USES and useTick). In the garden: tap it, or he goes by himself (live.js).
// Your finger always wins: push the joystick and he stops at once and stands on the ground again.
const NewFun = window.NewFun = (() => {
  const K = Home.kit, { X, d, c, st } = K, U = Home.USES, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], { sin, cos, floor, min, max, abs, PI } = Math, hyp = Math.hypot, N = () => esc(S.name), calm = () => K.calm.matches || S.calm === true, see = () => c.yaw + 3.55, dist = (a, b) => hyp(a.x - b.x, a.z - b.z);
  const beep = (f, l = .1, w = 'triangle', v = .035, to) => { if (S.sound !== false && S.tab === 'dog') MiniGames.api.beep(f, l, w, v, to); }, ease = f => f * f * (3 - 2 * f), arc = (f, h) => calm() ? 0 : sin(f * PI) * h, mix = (a, b, f) => a + (b - a) * f, soft = (dt, k = 4) => min(1, dt * k), dark = () => !!K.tone[1] || S.t >= 1080 || S.t < 360;
  // what flies about and falls: popcorn, little balls
  let bits = []; const fling = (n, x, y, z, vx, vy, vz, floor_ = 0) => { if (bits.length < 60) bits.push({ n, x, y, z, vx, vy, vz, f: floor_, t0: K.t }); };
  const hop = (a, b, f, h, y0 = 0, y1 = 0) => { f = min(1, f); d.x = mix(a.x, b.x, f); d.z = mix(a.z, b.z, f); d.y = mix(y0, y1, f) + sin(f * PI) * h; d.p = f < 1 ? 'jump' : 'stand'; if (f < 1) d.h = K.dirH(a, b); return f === 1; };

  /* ---------- in the house ---------- */
  const spin = { v: 0, a: 0 }, trains = {}, LEN = 56 + 2 * PI * 20;
  Object.assign(U, {
    globe: { at: [0, 27], s: 11, w: 'is spinning the globe', look: () => floor(spin.a) % 6 }, clock: { at: [0, 26], s: 10, w: 'is watching the clock' }, popcorn: { at: [0, 34], s: 12, w: 'is catching popcorn', look: () => calm() ? 0 : floor(K.t * 8) % 3 },
    fireplace: { at: [0, 30], s: 17, w: 'is warm by the fire' }, aquarium: { at: [0, 28], s: 14, w: 'is watching the fish' }, arcade: { at: [0, 30], s: 14, w: 'is playing a game', look: () => floor(K.t * 4) % 3 },
    drums: { at: [42, 6], in: [0, -19], s: 13, w: 'is playing the drums', look: () => K.t - (beat || -9) < .12 ? 1 : 0 }, horse: { at: [0, 24], in: [0, 0], s: 12, w: 'is riding his horse', look: () => { const v = rock(); return v > .4 ? 1 : v < -.4 ? 2 : 0; } },
    telescope: { at: [-30, 0], s: 11, w: 'is looking at the sky' }, train: { at: [0, 42], in: [0, -3], s: 16, w: 'is playing with his train' }, rocket: { at: [0, 34], in: [0, 0], s: 12.5, w: 'is in his rocket', look: () => { const e = K.t - K.using.t0; return e > 4 && e < 10 ? 1 + floor(K.t * 9) % 2 : 0; } },
    pit: { at: [-60, 0], in: [25, 0], s: 16, w: 'is in the ball pool' },
  });
  let beat = 0; const rock = () => calm() ? 0 : sin(K.t * 3.1), rise = e => e < 4.2 ? 0 : e < 6 ? ease((e - 4.2) / 1.8) * 30 : e < 8.6 ? 30 + sin(e * 5) * 1.5 : e < 10 ? 30 * (1 - ease((e - 8.6) / 1.4)) : 0;
  const DO = {
    globe({ q, e, to, tick, n, dt }) { d.h = to; if (!q.on) { q.on = 1; spin.v = 0; } const push = e % 3.4; if (push < .35) { d.p = 'jump'; if (!q.push) { q.push = 1; spin.v = 11; beep(420, .16, 'sine', .05, 760); } } else { q.push = 0; d.p = e % 3.4 > 2.2 ? 'bow' : 'sit'; } },
    clock({ q, e, to, tick, n }) { q.on = 1; d.p = e > 8.4 ? 'bow' : 'sit'; d.h = to + (calm() ? 0 : sin(K.t * PI) * .34); if (tick && n % 4 === 0) beep(1150, .03, 'square', .012); if (tick && n % 4 === 2) beep(860, .03, 'square', .012); },
    popcorn({ q, kk, e, to, tick, n }) { q.on = 1; const m = e % 1.5; d.h = to + sin(floor(e / 1.5) * 2.3) * .35; if (tick && e < 10 && n % 2 === 0) { const a = K.from_(kk, [r(-6, 6), 8]), k = d.x - a.x, l = d.z - a.z; for (let i = 0; i < (calm() ? 1 : 3); i++) fling('n-pop', a.x, 44, a.z, k * r(.7, 1.5) + r(-14, 14), r(40, 72), l * r(.8, 1.3)); beep(r(600, 900), .03, 'square', .02); } if (e > 1 && e < 10.5 && m > .8 && m < 1.15) { d.p = 'jump'; d.y = arc((m - .8) / .35, 11); } else { d.y = 0; d.p = m < .3 && e > 2 ? 'eat' : 'sit'; } },
    fireplace({ q, kk, e, to, tick, n, dt }) { q.on = 1; if (e < 2) { d.h = to; d.p = e < 1 ? 'stand' : 'bow'; return; } const w = K.from_(kk, [2, 25]); d.x += (w.x - d.x) * soft(dt); d.z += (w.z - d.z) * soft(dt); K.gait = ['sleep']; d.p = 'sleep'; d.h = 1.9 + c.yaw; if (tick && n % 7 === 0) K.bit(n % 3 ? 'z1' : 'heartp', d.x + r(-6, 6), 20, d.z + 2, 11, 1.6); if (tick && Math.random() < .3) beep(r(90, 160), .03, 'square', .012); },
    aquarium({ q, kk, e, to, n, dt }) { q.on = 1; const s = calm() ? 0 : sin(e * .9), w = K.from_(kk, [s * 15, 27]), f = K.from_(kk, [s * 18 + cos(e * .9) * 8, 0]); d.x += (w.x - d.x) * soft(dt, 5); d.z += (w.z - d.z) * soft(dt, 5); d.h = K.dirH(d, f); const go = abs(cos(e * .9)) > .45 && !calm(); d.p = go ? n & 1 ? 'walk1' : 'walk2' : e % 5 > 3 ? 'jump' : 'sit'; if (go && n !== q.b) { q.b = n; if (n % 6 === 0) beep(r(500, 760), .06, 'sine', .02, 900); } },
    arcade({ q, kk, e, to, tick, n }) { q.on = 1; d.h = to; if (e < 11.6) { d.p = 'jump'; d.y = calm() ? 0 : n % 3 === 1 ? 2 : 0; d.h = to + (n % 4 === 1 ? .12 : n % 4 === 3 ? -.12 : 0); if (tick) beep([392, 523, 0, 659, 494, 0, 784, 587][n % 8] || 330, .05, 'square', .015); } else { d.p = 'sit'; d.h = see(); if (!q.win) { q.win = 1; [660, 880, 1320].forEach((f, i) => K.later(i * 110, () => beep(f, .12, 'square', .02))); const w = K.from_(kk, [0, 4]); for (let i = 0; i < 6; i++) K.bit('spark', w.x + r(-14, 14), r(40, 62), w.z + 3, 10, 1); } } },
    drums({ q, kk, e, to, tick, n }) {
      const w = K.from_(kk, U.drums.in), f0 = K.from_(kk, [0, 40]); if (!q.on) { if (hop(q.back, w, e / .8, 26, 0, 20)) { q.on = 1; K.draw(); } return; } const h = K.dirH(d, f0), tail = e > 7 && e < 10; Object.assign(d, w); d.h = h + (tail ? PI + (n & 1 ? .4 : -.4) : 0); d.y = 20; d.p = tail ? 'stand' : n & 1 ? 'jump' : 'sit';
      if (tick) { const P = ['b', 0, 's', 'b', 'b', 0, 's', 't'][n % 8]; if (P) { beat = K.t; const [a, z] = P === 'b' ? [0, 6] : P === 's' ? [18, 5] : [-20, -8]; if (P === 'b') beep(110, .16, 'sine', .08, 45); else if (P === 's') beep(240, .06, 'sawtooth', .025, 120); else beep(2400, .2, 'triangle', .02, 1700); const o = K.from_(kk, [a, z]); if (!calm()) K.bit(n % 3 ? 'note1' : 'note2', o.x, 40, o.z, 15, 1.2); } }
    },
    horse({ q, kk, e, tick, n }) { const w = K.from_(kk, [-3, 0]), f = K.from_(kk, [40, 0]); if (!q.on) { if (hop(q.back, w, e / .6, 16, 0, 22)) { q.on = 1; K.draw(); } return; } const v = rock(), p = K.from_(kk, [-3 + v * 3.2, .5]); d.x = p.x; d.z = p.z; d.y = 22 - abs(v) * 1.4; d.h = K.dirH(w, f); d.p = v > .5 ? 'bow' : v < -.5 ? 'jump' : 'sit'; if (tick && n % 4 === 0) beep(320, .05, 'square', .015); if (tick && n % 4 === 2) beep(250, .05, 'square', .015); if (tick && n % 14 === 5) K.bit('heartp', d.x, 48, d.z + 3, 12, 1.4); },
    telescope({ q, kk, e, to, tick, n }) { q.on = 1; d.h = to; const night = dark(); d.p = e < 7 ? e % 4 > 3 ? 'stand' : 'jump' : 'sit'; if (e > 7) d.h = see(); if (night && tick && e > 2.5 && n % 5 === 0) { const s = K.from_(kk, [r(4, 30), r(-6, 2)]); K.bit('n-star', s.x, r(50, 66), s.z, 3, 1.7); beep(one([1047, 1319, 1568]), .2, 'sine', .02); } if (e > 7 && !q.said) { q.said = 1; K.say(night ? `${N()} found the dog star` : 'There are no stars out yet. Try again tonight', 2600); if (night) K.bit('heartp', d.x, 40, d.z + 3, 14, 1.6); } },
    train({ q, kk, e, tick, n, dt }) {
      const a = run_(kk), E = K.from_(kk, a.p); if (!q.on) { q.on = 1; K.draw(); } if (tick && n % 3 === 0) { beep(180, .04, 'square', .012); const s = K.from_(kk, a.p); K.bit('n-puff', s.x, 16, s.z, 14, .9); } if (e > .4 && !q.t1) { q.t1 = 1; beep(740, .3, 'triangle', .04, 700); }
      if (e < 9) { const w = K.from_(kk, [max(-40, min(40, a.p[0] * 1.15)), 41]), l = dist(w, d), s = min(l, (calm() ? 40 : 92) * dt); if (l > 3) { d.h = K.dirH(d, w); d.x += (w.x - d.x) / l * s; d.z += (w.z - d.z) / l * s; d.p = floor(K.t * 9) & 1 ? 'walk1' : 'walk2'; } else { d.h = K.dirH(d, E); d.p = 'bow'; } q.from = { x: d.x, z: d.z }; return; }
      const w = K.from_(kk, U.train.in); if (e < 9.6) return void hop(q.from, w, (e - 9) / .6, 24, 0, 3); Object.assign(d, w); d.y = 3; d.p = e % 4 > 3.2 ? 'thirsty' : 'sit'; const g = K.dirH(d, E) - d.h; d.h += Math.atan2(sin(g), cos(g)) * soft(dt, 6);
    },
    rocket({ q, kk, e, tick, n }) {
      const w = K.from_(kk, [0, 9]); if (e < .8) { hop(q.back, w, e / .8, 8, 0, 8); return; } if (!q.on) { q.on = 1; K.hid = true; K.draw(); } const o = K.from_(kk, [0, 0]), up = rise(e); [1, 2, 3].forEach(i => { if (e > i && !q['c' + i]) { q['c' + i] = 1; K.bit('n-c' + (4 - i), o.x + 26 * cos(c.yaw), 54, o.z + 26 * sin(c.yaw), 7, .95); beep(440, .12, 'square', .025); } });
      if (e > 4 && !q.go) { q.go = 1; beep(90, 1.6, 'sawtooth', .04, 330); } if (tick && e > 4 && e < 10) { for (let i = 0; i < (calm() ? 1 : 4); i++) K.bit(i & 1 ? 'n-fire' : 'n-fire2', o.x + r(-6, 6), up + r(-2, 5), o.z + r(-3, 7), r(-34, -18), .5); for (let i = 0; i < (calm() ? 1 : 2); i++) K.bit('n-puff', o.x + r(-22, 22), r(2, 6), o.z + r(4, 18), r(3, 9), 1.1); }
      if (e > 10.3) { K.hid = false; hop(w, q.back, (e - 10.3) / .6, 10, 8, 0); if (e > 10.9) { d.p = 'jump'; d.h = see(); d.y = arc((e % .5) / .5, 5); if (!q.end) { q.end = 1; beep(880, .2, 'triangle', .04, 1320); for (let i = 0; i < 6; i++) K.bit('spark', d.x + r(-16, 16), r(16, 40), d.z + 3, 10, 1); } } }
    },
    pit({ q, kk, e, tick, n, dt }) {
      const at = (a, b = 0) => K.from_(kk, [a, b]), go = (a, y) => { const w = at(a); d.h = K.dirH(d, at(a + 30)); d.x = w.x; d.z = w.z; d.y = y; }; q.on = 1; if (e < 1.8) { const f = e / 1.8; go(mix(-52, -32, f), max(0, ceil5((f * 20 - 4) / 2.4))); d.p = floor(e * 7) & 1 ? 'walk1' : 'walk2'; if (tick) beep(300 + e * 160, .05, 'square', .014); return; }
      if (e < 2.7) { go(-30, 32); d.p = e < 2.3 ? 'sit' : 'bow'; return; } if (e < 3.6) { const f = (e - 2.7) / .9, a = mix(-24, 10, f * f), u = a + 24; go(a, 32 * Math.max(0, 1 - max(0, u) / 34) ** .92 + 2); d.p = 'sit'; if (!q.sl) { q.sl = 1; beep(900, .8, 'sine', .04, 260); } return; }
      if (!q.sp) { q.sp = 1; beep(150, .25, 'sine', .07, 60); balls(at(24), 12); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(14); }
      const s = e - 3.6, w = at(24 + (calm() ? 0 : sin(s * 1.1) * 9), calm() ? 0 : sin(s * 1.7) * 6), m = s % 2.2; d.x += (w.x - d.x) * soft(dt, 5); d.z += (w.z - d.z) * soft(dt, 5); if (e > 15.2) { q.back = at(24, 38); q.f ||= { x: d.x, z: d.z }; hop(q.f, q.back, (e - 15.2) / .7, 20, 6, 0); return; } if (m < .5 && !calm()) { d.p = 'jump'; d.y = 4 + arc(m / .5, 12); q.hit = 0; } else { d.y = 4; d.p = m < 1.2 ? 'bow' : 'sit'; d.h = see() + sin(s) * .5; if (!q.hit && m >= .5) { q.hit = 1; balls(d, 5); beep(r(180, 260), .1, 'sine', .04, 90); } }
    },
  };
  const ceil5 = n => n < 0 ? 0 : 5 + Math.floor(n) * 5.4 - 3 > 31 ? 31 : 2 + Math.floor(n) * 5.4, balls = (p, n) => { for (let i = 0; i < (calm() ? 2 : n); i++) fling('n-ball' + (Math.random() * 6 | 0), p.x + r(-8, 8), 10, p.z + r(-6, 6), r(-34, 34), r(46, 96), r(-20, 20), 8); };
  X.useTick = (k, o) => { DO[k]?.(o); }; { const was = X.up; X.up = k => (kin(k) === 'rocket' && K.using?.k === k && K.using.on ? rise(K.t - K.using.t0) : 0) || was?.(k); }

  /* ---------- the train on its track ---------- */
  // s: how far along the track, a.p: where that is on the board, a.a: which way it looks. It goes round against the way of s, so its nose is in front
  function place(s) { s = (s % LEN + LEN) % LEN; const A = 28, B = PI * 20; if (s < A) return { p: [s - 14, 20], a: 0 }; if (s < A + B) { const q = PI / 2 - (s - A) / 20; return { p: [14 + 20 * cos(q), 20 * sin(q)], a: Math.atan2(-cos(q), sin(q)) }; } if (s < 2 * A + B) return { p: [14 - (s - A - B), -20], a: PI }; const q = -PI / 2 - (s - 2 * A - B) / 20; return { p: [-14 + 20 * cos(q), 20 * sin(q)], a: Math.atan2(-cos(q), sin(q)) }; }
  const run_ = kk => { const q = trains[kk] ||= { s: 6, v: 0 }; return place(q.s); };
  function cars(T) {
    if (K.out > 1 || K.place !== 'home') return; for (const kk in STAND) { if (kin(kk) !== 'train') continue; const q = trains[kk] ||= { s: 6, v: 0 }, n = (S.turn?.[kk] || 0) * PI / 2; [0, 12.5, 23.5].forEach((o, i) => { if (!New.need('k-car' + i)) return; const { p, a } = place(q.s + o), w = K.from_(kk, p); T.push({ n: 'n-ink', k: 'k-car' + i, x: w.x, z: w.z, y: 3 + (K.up_(kk) || 0), a: a + n, id: STAND[kk][4], solid: 1, shade: 0 }); }); }
  }
  // the hands of the clock, at the real time
  function hands(F) {
    if (K.out > 1 || K.place !== 'home' || K.above) return; for (const kk in STAND) { if (kin(kk) !== 'clock') continue; const n = (S.turn?.[kk] || 0) * PI / 2, o = K.from_(kk, [0, 5.8]), t = new Date(), m = t.getMinutes(), h = t.getHours() % 12 + m / 60, C = cos(n), Z = sin(n), y = 53 + (K.up_(kk) || 0);
      for (const [a, len, w, e] of [[h / 12 * 2 * PI, 4.2, 1.5, 0], [m / 60 * 2 * PI, 6.4, 1.1, .2]]) { const X_ = sin(a), Y = cos(a), P = (u, v) => [o.x + (u * C - e * Z) , y + v, o.z + (u * Z + e * C)], A = P(-Y * w / 2 - X_, X_ * w / 2 - Y); F.push({ n: 'n-ink', o: A, u: [Y * w * C, -X_ * w, Y * w * Z], v: [X_ * (len + 1) * C, Y * (len + 1), X_ * (len + 1) * Z], two: 1, thing: 1, peek: 0, bias: -.6, id: STAND[kk][4] }); } }
  }

  /* ---------- in the garden ---------- */
  let p = null, pal = null; const at = (q, [a, b]) => { const n = q.a || 0; return { x: q.x + a * cos(n) - b * sin(n), z: q.z + a * sin(n) + b * cos(n) }; }, may = () => K.out === 2 && K.mode === 'garden' && !X.map && !Walk.on && !Quest.chase && !K.held && !Edit.on, ok = o => World3.dry(o.x, o.z);
  // a little play: it says how long (a number), how long and what (a pair), or where he goes ({ to, v })
  const T_ = (s, f) => [s, f], face = o => K.dirH(d, o);
  const ring = (q, m = max(...q.hard) + 13) => Array.from({ length: 16 }, (_, i) => ({ x: q.x + sin(i * PI / 8) * m, z: q.z + cos(i * PI / 8) * m })), spots = { campfire: q => { const [a, b] = [cos(c.yaw), sin(c.yaw)], m = max(...q.hard) + 13; return [...[[-a, -b], [a, b], [b, -a], [-b, a]].map(([x, z]) => ({ x: q.x + x * m, z: q.z + z * m })), ...ring(q)]; }, hammock: q => [at(q, [0, 28]), at(q, [0, -28])], trampoline: q => [[0, 44], [46, 0], [-46, 0], [0, -44]].map(o => at(q, o)).sort((a, b) => dist(a, d) - dist(b, d)), icecream: q => [at(q, [0, 32]), at(q, [0, -32])], fountain: q => [[0, 44], [44, 0], [-44, 0], [0, -44]].map(o => at(q, o)).sort((a, b) => dist(a, d) - dist(b, d)), treehouse: q => [at(q, [66, 11])], statue: q => [at(q, [31, 6]), at(q, [-31, 6]), at(q, [0, 34])] };
  const ACTS = {
    *campfire(q, back) {
      come(q, back); let hot = 0; yield T_(13, (f, e, dt) => { d.h = face(q); const m = e % 3.2; d.p = m > 1.7 && m < 2.7 ? 'jump' : 'sit'; if (e > hot) { hot = e + r(.25, .7); K.bit('spark', q.x + r(-6, 6), 22, q.z, r(18, 34), .9); beep(r(90, 170), .03, 'square', .01); } }); K.bit('heartp', d.x, 34, d.z + 3, 13, 1.6); d.p = 'bow'; yield 1;
    },
    *hammock(q, back) {
      const m = at(q, [0, 1]); X.air = 1; yield T_(.55, f => hop(back, m, f, 14, 0, 13)); let z = 1; yield T_(11, (f, e) => { const s = sway(), o = at(q, [0, 1 + s * 3]); d.x = o.x; d.z = o.z; d.y = 12.5; K.gait = ['sleep']; d.p = e < 1 ? 'sit' : 'sleep'; d.h = e < 1 ? see() : 1.9 + c.yaw; if (e > z) { z = e + 1.3; K.bit('z1', d.x - 6, 34, d.z + 2, 12, 1.4); } }); K.gait = null; yield T_(.5, f => hop(m, back, f, 12, 13, 0)); d.h = see(); d.p = 'bow'; yield .8;
    },
    *trampoline(q, back) {
      const m = { x: q.x, z: q.z }; X.air = 1; yield T_(.6, f => hop(back, m, f, 26, 0, 16)); for (let i = 0; i < 7; i++) { const h = calm() ? 5 : 12 + i * 8, t = calm() ? .5 : .5 + i * .07, h0 = see(); beep(170 + i * 35, .16, 'sine', .05, 380 + i * 60); yield T_(t, f => { d.y = 16 + 4 * h * f * (1 - f); d.p = f < .15 || f > .88 ? 'bow' : 'jump'; d.h = h0 + (i > 2 && !calm() ? f * 2 * PI * (i & 1 ? -1 : 1) : 0); }); if (i === 6) for (let j = 0; j < 6; j++) K.bit('spark', d.x + r(-20, 20), r(20, 40), d.z + 3, 12, .9); } yield T_(.55, f => hop(m, back, f, 22, 16, 0)); d.h = see(); d.p = 'thirsty'; yield 1.2;
    },
    *icecream(q, back) {
      d.h = face(q); d.p = 'sit'; yield .7; d.p = 'jump'; beep(784, .1, 'triangle', .04); yield .5; beep(1047, .12, 'triangle', .04); K.carry = 'n-cone'; d.p = 'stand'; yield .4; for (let i = 0; i < 5; i++) { yield T_(1.2, (f, e) => { d.h = see(); d.p = e % .6 < .3 ? 'thirsty' : 'sit'; }); if (i % 2) K.bit('heartp', d.x + r(-8, 8), 36, d.z + 3, 13, 1.4); } K.carry = null; d.p = 'bow'; if (!p.self) K.say('Dog ice cream. No sugar, no chocolate', 2600); yield 1;
    },
    *fountain(q, back) {
      d.h = face(q); let n = 0; yield T_(4.2, (f, e) => { d.h = face(q); d.p = 'thirsty'; if (e > n) { n = e + .36; const o = { x: d.x + sin(d.h) * 14, z: d.z - cos(d.h) * 14 }; K.bit('pour-w', o.x + r(-3, 3), 12, o.z, r(14, 26), .4); beep(r(520, 700), .04, 'sine', .02, 380); } }); beep(210, .2, 'sine', .05, 90); d.p = 'jump'; for (let i = 0; i < 9; i++) K.bit('pour-w', d.x + sin(d.h) * 12 + r(-6, 6), r(14, 24), d.z - cos(d.h) * 12, r(18, 46), .6); yield .4; let k = 0; yield T_(2.2, (f, e) => { d.p = 'sit'; d.h = see() + (e < .7 && !calm() ? sin(e * 40) * .2 : 0); if (e > k) { k = e + .5; K.bit('drip3', d.x + sin(d.h) * 9, 18, d.z - cos(d.h) * 9 + 1, 3, .5); } }); if (!p.self) K.say('A wet nose!', 1800); yield .6;
    },
    *treehouse(q, back) {
      const foot = at(q, [51, 11]), top = at(q, [17, 11]), sit = at(q, [6, 21]); X.air = 1; const legs = () => { d.p = floor(K.t * 8) & 1 ? 'walk1' : 'walk2'; }, walk = (a, b, t, y0, y1) => T_(t, f => { d.x = mix(a.x, b.x, f); d.z = mix(a.z, b.z, f); d.y = mix(y0, y1, f); d.h = K.dirH(a, b); legs(); }); yield walk(back, foot, .3, 0, 3); yield walk(foot, top, 1.5, 3, 41); yield walk(top, sit, .4, 41, 41);
      yield T_(7, (f, e) => { d.y = 41; d.p = e > 5.6 && e < 6.6 ? 'bow' : 'sit'; d.h = see() + (calm() ? 0 : sin(e * .9) * 1.1); if (e > 5.6 && !p.woof) { p.woof = 1; Voice?.woof?.(.8); } }); if (!p.self) K.say(`${N()} can see everything from here`, 2400); yield walk(sit, top, .4, 41, 41); yield walk(top, foot, 1, 41, 3); yield walk(foot, back, .3, 3, 0);
    },
    *statue(q, back) { const f0 = at(q, [0, 60]), o = at(q, [0, 0]); d.h = face(q); d.p = 'stand'; yield 1.2; let n = 0; yield T_(5, (f, e) => { d.h = K.dirH(o, f0); d.p = 'sit'; if (e > n) { n = e + .5; K.bit('spark', q.x + r(-15, 15), r(26, 66), q.z + 4, 5, .9); } }); if (!p.self) K.say('Two of him!', 1800); d.p = 'bow'; d.h = see(); yield 1; },
  };
  const sway = () => calm() ? 0 : sin(K.t * 1.7);
  function play(q, self) {
    if (p || !may() || !ACTS[q.n]) return false; if (K.asleep()) { if (!self) K.say(`${N()} is asleep`, 1800); return true; } const o = spots[q.n](q).find(o => ok(o)); if (!o) { if (!self) K.say(`Something’s in the way. Move it so ${N()} can get there`, 2400); return false; }
    K.stop(); st.spot = null; st.open = false; p = { q, self, x: q.x, z: q.z, back: o, ph: 'go' }; K.go_(World3.route(d, o), () => { if (p) { Object.assign(p, { ph: 'do', g: ACTS[q.n](q, o) }); d.p = 'stand'; next(); } K.busy = 'newfun'; }, self ? 78 : 118); K.busy = 'newfun'; K.draw(); return true;
  }
  function next() { const v = p.g.next(); p.t0 = K.t; if (v.done) return done(); p.s = typeof v.value === 'number' ? [v.value] : v.value; }
  function done(cut) { const q = p; p = null; X.air = 0; K.gait = null; K.carry = null; if (cut && q.ph === 'do' && (d.y > 1 || !ok(d))) Object.assign(d, World3.near(d.x, d.z)); d.y = 0; if (K.busy === 'newfun') { K.busy = null; d.p = 'sit'; d.h = see(); K.idleAt = K.t + 8; } K.draw(); }
  function tick(dt) {
    if (!p) return false; if (K.busy !== 'newfun' || K.stick || !may() || p.q.gone || dist(p, p.q) > 1 || !World3.movers.includes(p.q)) { done(1); return true; } if (p.ph !== 'do') return true;
    const e = K.t - p.t0, [s, f] = p.s; f?.(min(1, e / s), e, dt); if (p && e >= s) next(); return true;
  }
  // a friend comes to the fire too, sits down on the other side, and goes home again after it
  function come(q, mine) {
    if (pal || !window.Visits || !S.adv) return; const L = Visits.friends().filter(k => { const o = Visits.KIND[k]; return !o.tub && !o.fly && k !== 'duck'; }); if (!L.length) return; const m = { x: 2 * q.x - mine.x, z: 2 * q.z - mine.z }, seat = ok(m) ? m : ring(q).filter(o => ok(o) && dist(o, mine) > 26).sort((a, b) => dist(b, mine) - dist(a, mine))[0]; if (!seat) return;
    let from = null; for (let i = 0; i < 72 && !from; i++) { const a = c.yaw + (i & 1 ? 1 : -1) * (.5 + i % 24 * .12), m = [170, 230, 120][i / 24 | 0], o = { x: q.x + sin(a) * m, z: q.z - cos(a) * m }; if (ok(o)) from = o; } if (!from) return; const f = Visits.born(one(L)); Object.assign(f, from, { in: 1 }); pal = { f, q, from, ph: 'in' }; const go = World3.route(from, seat); f.way = go.length ? go : [seat]; f.sp = f.o.v * 1.15; f.then = () => { if (pal) { pal.ph = 'sit'; pal.t0 = K.t; Voice?.[f.o.voice || f.k]?.(.7); } };
  }
  function friend(dt) {
    if (!pal) return false; const { f, q } = pal; if (K.out !== 2 || Edit.on || X.map || q.gone) { pal = null; return true; } if (pal.ph === 'sit') { f.h = K.dirH(f, q); f.p = 'sit'; if (!pal.love && K.t - pal.t0 > 3) { pal.love = 1; K.bit('heartp', f.x, 34, f.z + 3, 13, 1.5); } if (!p || p.q !== q) { pal.ph = 'out'; const w = World3.route(f, pal.from); f.way = w.length ? w : [pal.from]; f.then = () => { pal = null; }; } } else if (pal.ph === 'in' && (!p || p.q !== q)) { pal.ph = 'out'; f.way = [pal.from]; f.then = () => { pal = null; }; }
    if (pal?.ph !== 'sit') Visits.walk(f, dt); return true;
  }
  // which picture a thing outside has now
  New.frame = (n, t) => calm() ? 0 : n === 'campfire' ? floor(K.t * 7) % 4 : n === 'fountain' ? floor(K.t * 6) % 4 : n === 'hammock' && p?.q.id === t.id && p.ph === 'do' ? [0, 1, 2][sway() > .4 ? 1 : sway() < -.4 ? 2 : 0] : 0;

  /* ---------- small life: the fire, the fish and the clock move by themselves ---------- */
  let shown = 0; function alive(dt) {
    let live = false; for (const kk in trains) { const q = trains[kk], on = K.using?.k === kk && K.using.on; q.v += ((on ? 46 : 0) - q.v) * min(1, dt * 1.6); if (q.v > .5) { q.s -= q.v * dt; live = true; } } spin.v *= 1 - min(1, dt * .55); spin.a += spin.v * dt; if (bits.length) { live = true; bits = bits.filter(b => { b.vy -= 150 * dt; b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt; if (b.y < b.f) { b.y = b.f; b.vy *= -.35; b.vx *= .5; b.vz *= .5; } return K.t - b.t0 < 1.8; }); }
    if (S.tab !== 'dog' || calm()) return live; if (!K.out) for (const kk in STAND) { const k = kin(kk), [x, z] = STAND[kk], v = k === 'fireplace' ? floor(K.t * 6) % 4 : k === 'aquarium' ? floor(K.t * 2.5) % 4 : k === 'clock' ? [0, 1, 2, 1][floor(K.t * 2) & 3] : -1; if (v >= 0 && last[kk] !== v && hyp(x - c.x, z - c.z) < 260) { last[kk] = v; K.show(kk, v); } }
    else if (K.out === 2) { const n = floor(K.t * 7); if (n !== shown && World3.movers.some(q => !q.gone && (q.n === 'campfire' || q.n === 'fountain') && hyp(q.x - c.x, q.z - c.z) < 420)) { shown = n; live = true; } } return live;
  } const last = {};
  // in the car bed he dreams that he drives
  let dream = 0; const sleepy = () => { if (S.use.sleep !== 'car' || K.out || d.p !== 'sleep' || K.gait || K.t < dream || calm()) return; dream = K.t + 3.6; const b = K.bed_(); if (hyp(d.x - b.x, d.z - b.z) < 14) { K.bit('n-dream', d.x + 12, 34, d.z + 2, 4, 2.2); beep(95, .5, 'sawtooth', .012, 150); } };

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { let b = was?.(dt); if (tick(dt)) b = true; if (friend(dt)) b = true; if (alive(dt)) b = true; sleepy(); return b; }; }
  { const was = X.things; X.things = T => { was?.(T); cars(T); if (pal) Visits.push(T, pal.f, 0); for (const b of bits) T.push({ n: b.n, x: b.x, z: b.z, y: b.y, front: 3, shade: 0, solid: 1, star: 1 }); }; }
  { const was = X.faces; X.faces = F => { was?.(F); hands(F); }; }
  { const was = X.tap; X.tap = (i, o) => { if (K.out === 2 && S.tab === 'dog' && S.setup && !Edit.on && !Tour_() && ['free', 'toys', 'care'].includes(st.step) && i >= 60) { const m = World3.movers.find(q => q.id === i && ACTS[q.n] && !q.gone); if (m && (p?.q === m || play(m))) { X.did?.('use'); return true; } if (m) return true; } if (p) { if (i === 1) return true; } return was?.(i, o); }; }
  { const was = X.quiet; X.quiet = () => !!was?.() || !!p; }
  // by himself (live.js): the nearest of them, but not the same one twice
  let old = null; const self = () => { const L = World3.movers.filter(q => ACTS[q.n] && !q.gone && dist(q, d) < 330).sort((a, b) => (a === old) - (b === old) || dist(a, d) - dist(b, d)); if (!L.length) return false; const go = L.find(q => play(q, 1)); if (go) old = go; return !!go; };
  return { play, self, trains, place, get on() { return p; }, get pal() { return pal; }, get bits() { return bits; } };
})();
