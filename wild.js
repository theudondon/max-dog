// Round 33. Friends to win and wild animals, in five places. Nobody here talks in words: they show small pictures over their heads (emo.js).
// Every place with a dog has one small adventure. The dog asks, you help, and then you have a friend for good: whenever you come to that place, the friend runs up to say hello and walks with you until you leave.
// The wild ones like it calm. Run at them and they go. Stand still near them and they stay, and from then on they come and walk behind you, a little way off.
// Saved: S.adv.pals = { sunny: 1 ... }, S.adv.wild = { fox: 1 ... }
const Wild = window.Wild = (() => {
  // ---- pictures, for the sheet (home.js asks)
  const pics = () => Object.entries(WILDPICS).map(([n, [w, m, s]]) => { ATLAS.mid[n] = m; const L = [...s]; return [n, { w, h: L.length / w, d: L.map(q => { const i = q === ' ' ? -1 : WILDA.indexOf(q), k = WILDC[i]; return k ? [parseInt(k.slice(0, 2), 16), parseInt(k.slice(2, 4), 16), parseInt(k.slice(4), 16), 255] : null; }) }]; });

  const K = Home.kit, { X, d, c, st } = K, { say } = Emo, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), A = () => S.adv || {}, winter = () => Season.now().startsWith('winter');
  const beep = (f, l, type = 'triangle', v = .04, end) => S.tab === 'dog' && S.sound !== false && MiniGames.api.beep(f, l, type, v, end), many = (n, gap, f) => { for (let i = 0; i < n; i++) K.later(i * gap, f); };
  const peep = () => many(3, 130, () => beep(1500, .07, 'sine', .035, 1900)), quack = () => many(2, 170, () => beep(330, .1, 'sawtooth', .025, 240)), woof = a => many(2, 180, () => beep(a.o.woof, .09, 'square', .03, a.o.woof * .6));
  const hearts = (a, n = 5) => { for (let i = 0; i < n; i++) K.later(i * 110, () => { K.bit('heartp', a.x + r(-12, 12), r(18, 30), a.z + 4, r(11, 19), 1.7); K.dirty(); }); }, drops = (a, n = 6) => { for (let i = 0; i < n; i++) K.bit('pour-w', a.x + r(-9, 9), r(2, 5), a.z + r(-2, 5), r(16, 32), .5); };

  /* ---------- who lives where ---------- */
  const PLACE = { pond: { x: -1240, z: -1210, pal: 'sunny' }, forest: { x: -1500, z: 60, pal: 'scout', wild: 'fox' }, lake: { x: 0, z: 1600, pal: 'captain', wild: 'otter' }, market: { x: 30, z: -1400, pal: 'frost' }, meadow: { x: -1340, z: 1240, wild: 'deer' } }, IN = 500, OUT = 660;
  // at: where the dog waits for you. high: how high over the feet the pictures come. tip: one sentence for your real dog, said by the game when you have won
  const PALS = {
    sunny: { n: 'Sunny', pre: 'gold-', at: [-1188, -1160], high: 40, woof: 260, swims: 1, ask: ['duckling', 'ask'], likes: [['duckling', 'heart'], ['happy'], ['ball']], tip: 'Your real dog: keep the lead on near ducks.' },
    scout: { n: 'Scout', pre: 'bg-', at: [-1446, 40], high: 33, woof: 330, ask: ['nose', 'ask'], likes: [['nose'], ['shroom'], ['happy']], tip: 'Your real dog: keep the lead on in the forest.' },
    captain: { n: 'Captain', pre: 'nf-', at: [-34, 1566], high: 40, woof: 150, swims: 1, ask: ['ball', 'drop', 'ask'], likes: [['drop', 'heart'], ['ball'], ['happy']], tip: 'Your real dog: green water is poison. Keep him out.' },
    frost: { n: 'Frost', pre: 'hk-', at: [66, -1386], high: 38, woof: 290, ask: ['letter', 'house', 'ask'], likes: [['flake'], ['laugh'], ['letter']], tip: 'Your real dog: wash salt off his paws in winter.' },
  };
  // see: it looks up. go: it leaves when he comes nearer than this at a run (less when he is slow). keep: how far behind it walks when it trusts you
  const WILDS = {
    fox: { pre: 'fox-', see: 200, go: 118, v: 190, keep: 74, high: 30, spots: [[-1436, -58], [-1560, -70], [-1420, 150], [-1590, 130]] },
    deer: { pre: 'deer-', see: 250, go: 135, v: 230, keep: 96, high: 48, spots: [[-1296, 1128], [-1400, 1090], [-1220, 1240], [-1450, 1260]] },
    otter: { pre: 'otter-', see: 190, go: 105, v: 78, keep: 60, high: 20, wet: 1, spots: [[-6, 1668], [84, 1690], [-120, 1660], [150, 1610]] },
  };

  let place = null, pal = null, wild = null, bye = null, Q = null, D = null, F = null, fast = 0, still = 0, lx = d.x, lz = d.z, hello = 0, edge = 0;
  const is = k => !!A().pals?.[k], trusts = k => !!A().wild?.[k], here = () => K.out === 2 && K.mode === 'garden' && !X.map && S.tab === 'dog' && S.setup && !!S.adv && !Edit.on && !Walk.on && !Walk.room && !Tour_() && !document.getElementById('app').classList.contains('first'), idle = () => !K.stick && !K.way && !K.busy;
  // a spot beside him that you can see: s to the side where you are not, f towards you
  const by = (s, f) => { const a = Math.cos(c.yaw), b = Math.sin(c.yaw), u = K.u, m = u && (u.x - d.x) * a + (u.z - d.z) * b > 0 ? -1 : 1; return { x: d.x + a * s * m - b * f, z: d.z + b * s * m + a * f }; };

  /* ---------- how they move ---------- */
  const turn = (a, h, dt, q = 8) => { const g = Math.atan2(Math.sin(h - a.h), Math.cos(h - a.h)); a.h += g * Math.min(1, dt * q); return Math.abs(g) > .03; }, look = (a, b, dt) => turn(a, to(a, b), dt);
  const ground = a => (x, z) => a.o?.swims || a.wet ? World3.swim(x, z) : World3.dry(x, z);
  // one step of the way to p, round trees and houses. Steps follow the ground like Max's own. true: there
  function walk(a, p, v, dt) {
    const ok = ground(a); let g = p; if (!World3.sight(a, p, ok)) { if (!a.L || K.t > a.Lt || a.Lt - K.t > 2) { a.L = World3.route(a, p, !!(a.o?.swims || a.wet)); a.Lt = K.t + .7; } while (a.L.length > 1 && dist(a.L[0], a) < 5) a.L.shift(); g = a.L[0] || p; } else a.L = null;
    const x = g.x - a.x, z = g.z - a.z, l = Math.hypot(x, z), s = Math.min(l, v * dt); if (l < 1) { stand(a); return dist(a, p) < 3; } a.x += x / l * s; a.z += z / l * s; turn(a, Math.atan2(x, -z), dt, 9); a.w = (a.w || 0) + s;
    const i = Math.floor(a.w / (v > 215 ? 14 : v > 78 ? 10 : 6.5)) % 4; a.p = i === 0 ? 'walk1' : i === 2 ? 'walk2' : v > 160 ? i === 1 ? 'walk1' : 'walk2' : 'stand'; a.y = wet(a) ? 0 : v > 160 ? i & 1 ? 3 : 0 : i & 1 ? 1 : 0; return dist(a, p) < 3;
  }
  const stand = a => { a.p = 'stand'; a.y = 0; }, sits = a => !!ATLAS.r[a.o.pre + 'sit-front'], rest = a => { a.y = 0; a.p = sits(a) && !wet(a) ? 'sit' : 'stand'; }, wet = a => World3.water(a.x, a.z), hop = (a, n) => { a.hop = K.t; a.hops = n; };

  /* ---------- a dog ---------- */
  // ph: ask (waits for help), come (runs up to you), with (walks with you), bye (stays behind)
  const born = (k, ph) => { const o = PALS[k], q = World3.near(...o.at); return { k, o, ...q, h: to(q, d), p: 'stand', y: 0, ph, t: K.t, em: K.t + .6 }; };
  function palTick(a, dt) {
    const l = dist(a, d), t = K.t; if (a.hop !== undefined && t - a.hop < a.hops * .3) { a.y = Math.abs(Math.sin((t - a.hop) / .3 * Math.PI)) * 7; a.p = sits(a) ? 'jump' : 'stand'; look(a, d, dt); return true; } if (a.hop !== undefined) { a.hop = undefined; rest(a); }
    if (a.ph === 'ask') {
      if (l < 260) look(a, d, dt); rest(a); if (l < 230 && t > a.em && !(hello > t)) { a.em = t + 4.6; say(a, a.o.ask, { high: a.o.high }); if (l < 120) woof(a); }
      // you came close: a last look at the question, and off you go together
      if (l < 58 && !Q && t > (a.no || 0)) { a.near = (a.near || 0) + dt; if (a.near > .5) begin(a); } else a.near = 0; return l < 320;
    }
    if (a.ph === 'come') { if (walk(a, by(30, -2), l > 120 ? 235 : 150, dt) || l < 34) greet(a); return true; }
    if (a.ph === 'bye') { if (t - a.t < 2.6) { look(a, d, dt); rest(a); return true; } if (l > 520 || walk(a, { x: a.o.at[0], z: a.o.at[1] }, 92, dt)) a.gone = 1; return true; }
    // with you: comes along when you are ahead, stays beside him when he stands
    if (l > 560) { Object.assign(a, World3.near(...Object.values(by(60, 30)), ground(a))); } const far = l > (a.go ? 34 : 52);
    if (far) { a.go = 1; walk(a, l > 90 ? d : by(28, -3), Math.max(70, Math.min(300, l * 2.3)), dt); a.id = t + r(5, 9); return true; } if (a.go) { a.go = 0; rest(a); }
    if (a.aside || !K.stick && (l < 17 || K.u && dist(K.u, a) < 24)) { a.aside = 1; if (walk(a, by(32, -6), 84, dt) || K.stick) a.aside = 0; return true; }   // not on top of him, not behind the person rest(a); const m = look(a, F && dist(F, a) < 120 ? F : l < 24 ? { x: a.x, z: a.z + 9 } : d, dt); if (!Q && idle() && t > (a.id || 0)) { a.id = t + r(11, 20); say(a, one(a.o.likes), { high: a.o.high }); if (Math.random() < .5) hop(a, 2); } return m || wet(a);
  }
  function greet(a) { a.ph = 'with'; a.id = K.t + r(8, 13); hop(a, 3); woof(a); say(a, ['happy', 'heart'], { high: a.o.high + 5 }); hearts({ x: (a.x + d.x) / 2, z: (a.z + d.z) / 2 }, 4); if (idle() || K.busy === 'life') { K.stop(); d.p = 'bow'; d.h = to(d, a); hello = K.t + 1.7; K.idleAt = K.t + 4; } K.draw(); }

  /* ---------- a wild animal ---------- */
  const wildBorn = k => { const o = WILDS[k], q = [...o.spots].sort((p, q) => Math.abs(Math.hypot(p[0] - d.x, p[1] - d.z) - 210) - Math.abs(Math.hypot(q[0] - d.x, q[1] - d.z) - 210))[0], s = World3.near(q[0], q[1], o.wet ? World3.water : World3.dry); return { k, o, ...s, h: 1.6, p: 'stand', y: 0, wet: o.wet, rest: 4, em: 0, calm: 0 }; };
  function wildTick(a, dt) {
    const o = a.o, l = dist(a, d), t = K.t, known_ = trusts(a.k); if (a.under > 0) { if ((a.under -= dt) <= 0) { drops(a, 7); beep(420, .12, 'sine', .035, 700); } return true; }
    if (a.to) { if (walk(a, a.to, a.v || o.v, dt) || t > a.till) { a.to = null; stand(a); a.rest = r(5, 9); } return true; }
    // too fast, too near: away to the spot that is furthest from him. The otter goes under water
    if (l < (known_ ? 50 : o.go) * (fast > 105 ? 1 : known_ ? 0 : fast > 12 ? .55 : .3)) {
      const L = [...o.spots].sort((p, q) => Math.hypot(q[0] - d.x, q[1] - d.z) - Math.hypot(p[0] - d.x, p[1] - d.z)), q = L[known_ ? 1 : 0]; a.calm = 0; say(a, 'scared', { high: o.high, stay: .9 }); if (Q?.s === 'calm') { say(pal, 'shh', { high: pal.o.high }); }
      if (o.wet) { Emo.hush(a); drops(a, 8); beep(500, .16, 'sine', .035, 200); a.under = 1.5; Object.assign(a, World3.near(q[0], q[1], World3.water)); } else { a.to = World3.near(...q); a.v = o.v; a.till = t + 7; beep(180, .08, 'triangle', .03, 120); } return true;
    }
    // it knows you: it comes along, a little way off
    if (known_) { if (l > o.keep * 1.7 && l < 640) { const m = (o.keep + 6) / l, p = { x: d.x + (a.x - d.x) * m, z: d.z + (a.z - d.z) * m }; if (o.wet ? World3.water(p.x, p.z) : true) { a.to = o.wet ? p : World3.near(p.x, p.z); a.v = Math.max(60, Math.min(210, l * .9)); a.till = t + 1.2; return true; } } if (!a.hi && l < o.keep * 2) { a.hi = 1; say(a, 'heart', { high: o.high }); } stand(a); return look(a, d, dt); }
    if (l < o.see) { const m = look(a, d, dt); stand(a); if (t > a.em && fast < 40) { a.em = t + 6; say(a, 'eyes', { high: o.high, stay: 1.2 }); } a.calm = still > .4 ? a.calm + dt : 0; if (a.calm > 3.2) { { const new_ = !A().wild?.[a.k]; S.adv.wild = { ...A().wild, [a.k]: 1 }; if (new_) window.Rank?.news(a.k); } a.hi = 1; save(); say(a, 'heart', { high: o.high, stay: 2.4 }); hearts(a, 4); MiniGames.api.snd.good(); K.draw(); } return m || a.calm > 0; }
    if ((a.rest -= dt) < 0) { a.rest = r(5, 10); const q = one(o.spots); a.to = o.wet ? World3.near(q[0], q[1], World3.water) : World3.near(a.x + (q[0] - a.x) * .4, a.z + (q[1] - a.z) * .4); a.v = o.wet ? 60 : 58; a.till = t + 6; } return false;
  }

  /* ---------- the four adventures ---------- */
  // s: which step. Every one ends in win()
  const POND = { x: -1252, z: -1288, a: 58, b: 34 }, REEDS = [{ x: -1160, z: -1190 }, { x: -1306, z: -1182 }, { x: -1424, z: -1292 }], SHORE = { x: -1236, z: -1196 }, SMELLS = [{ x: -1476, z: 128, e: 'shroom' }, { x: -1560, z: 92, e: 'cone' }, { x: -1540, z: -20, e: 'fox' }], DOORS = [{ x: -62, z: -1428 }, { x: 128, z: -1428 }, { x: 40, z: -1340 }], BALL = { x: 62, z: 1706 };
  function begin(a) {
    const k = a.k; a.near = 0; woof(a); say(a, ['happy', 'paw'], { high: a.o.high }); a.ph = 'with'; hop(a, 2); beep(620, .12, 'sine', .05, 880); if (idle() || K.busy === 'life') { K.stop(); d.p = 'sit'; }
    Q = { k, s: { sunny: 'reeds', scout: 'smell', captain: 'ball', frost: 'post' }[k], n: 0, t: 0, L: (k === 'sunny' ? REEDS : k === 'scout' ? SMELLS : k === 'frost' ? DOORS : []).map(q => ({ ...q, ...World3.near(q.x, q.z) })) }; if (k === 'captain') Q.ball = { ...World3.near(BALL.x, BALL.z, World3.water) }; st.spot = null; K.draw();
  }
  function win() {
    const a = pal, k = a.k; Q = null; S.adv.pals = { ...A().pals, [k]: 1 }; save(); hearts(d, 6); hearts(a, 5); hop(a, 4); say(a, ['laugh', 'heart'], { high: a.o.high + 5, stay: 2.6 }); MiniGames.api.snd.win(); if (!X.swim) { K.stop(); d.p = 'jump'; hello = K.t + 2.2; K.later(700, () => { if (d.p === 'jump') { d.p = 'sit'; K.dirty(); } }); }
    X.did?.('friend'); K.later(1500, () => note('paw', `${a.o.n} is your friend!`, `${a.o.n} comes to say hello when you are here. ${a.o.tip}`, () => {}, null, { img: a.o.pre + 'stand-side' })); K.draw();
  }
  const next = () => Q.L.find(q => !q.ok), ring = u => ({ x: POND.x + Math.cos(u) * POND.a, z: POND.z + Math.sin(u) * POND.b });
  function quest(dt) {
    if (!Q) return false; Q.t += dt; const s = Q.s, a = pal;
    if (['reeds', 'smell', 'post'].includes(s)) {
      const q = Q.L.find(q => !q.ok && dist(q, d) < 38); if (!q || X.swim) return true; q.ok = 1; Q.n++; beep(520 + Q.n * 120, .1, 'sine', .05, 760 + Q.n * 120); K.draw();
      if (s === 'post') { hearts(q, 3); say({ x: q.x, z: q.z - 8 }, ['letter', 'heart'], { high: 34 }); if (Q.n === 3) K.later(900, () => Q?.s === 'post' && win()); return true; }
      for (let i = 0; i < 3; i++) K.bit('leafbit', q.x + i * 5 - 5, 10 + i * 3, q.z, 14 + i * 3, 1);
      if (s === 'smell') { say(a, ['nose', q.e, ...(Q.n === 3 ? ['bang'] : [])], { high: a.o.high }); if (Q.n === 3) { Q.s = 'calm'; Q.t = 0; const f = { x: q.x + 74, z: q.z - 40 }; if (!wild || wild.k !== 'fox') wild = wildBorn('fox'); Object.assign(wild, World3.near(f.x, f.z), { to: null, calm: 0 }); } return true; }
      if (Q.n === 1) { const p = by(29, -8); Q.frog = { x: q.x, z: q.z, dx: p.x - q.x, dz: p.z - q.z, t: 0 }; many(2, 60, () => beep(190, .045, 'square', .025, 230)); say(a, 'laugh', { high: a.o.high }); }
      else if (Q.n === 2) { say(a, 'ask', { high: a.o.high }); K.later(500, peep); } else { const p = by(17, 4); F = { x: q.x + p.x - d.x, z: q.z + p.z - d.z, h: 3.1, p: 'stand', y: 0 }; Q.s = 'scared'; Q.t = 0; peep(); say(F, 'scared', { high: 17, stay: 2.4 }); K.stop(); d.p = 'stand'; } return true;
    }
    // the duckling is afraid of somebody so big. He sits, it waits, and then it dares
    if (s === 'scared') { look(F, d, dt); if (still < .3) { if (Q.t > 1.4 && !Emo.on(F)) say(F, 'scared', { high: 17, stay: 1.4 }); if (fast > 30) Q.t = 0; if (dist(F, d) > 130) { F = null; Q.L[2].ok = 0; Q.n = 2; Q.s = 'reeds'; K.draw(); } return true; } if (still > 1 && !Q.shh) { Q.shh = 1; say(a, 'shh', { high: a.o.high }); } if (still > 2.6) { Q.s = 'dare'; Q.t = 0; say(F, 'happy', { high: 17, stay: 1.2 }); } return true; }
    if (s === 'dare') { if (fast > 30 && Q.t < 2.4) { Q.s = 'scared'; Q.t = 0; Q.shh = 0; say(F, 'scared', { high: 17 }); peep(); return true; } const q = by(20, 9); if (walk(F, q, 32, dt) || Q.t > 5) { stand(F); Q.s = 'home'; hearts(F, 4); say(F, 'heart', { high: 17 }); peep(); K.draw(); } return true; }
    if (s === 'home') { const e = dist(F, d), q = by(17, 15); if (dist(F, q) > (F.p === 'stand' ? 9 : 3)) walk(F, q, Math.min(190, 26 + e * 2.2), dt); else { stand(F); look(F, d, dt); } if (dist(d, SHORE) < 40 && e < 70) { F.in = 1; F.wet = 1; peep(); K.later(500, quack); win(); } return true; }
    // the fox: only if everybody stands still
    if (s === 'calm') { if (still > .6 && !Q.shh) { Q.shh = 1; say(a, 'shh', { high: a.o.high }); } if (still < .1) Q.shh = 0; if (wild && !wild.to && still > .8 && dist(wild, d) > 125) { const m = 92 / dist(wild, d); wild.to = World3.near(d.x + (wild.x - d.x) * m, d.z + (wild.z - d.z) * m); wild.v = 105; wild.till = K.t + 8; }   // it comes back by itself when everybody is quiet
      if (wild?.calm > 3.1 || trusts('fox') && still > 3) win(); return true; }
    if (s === 'ball') { if (dist(Q.ball, d) < 24) { Q.s = 'back'; beep(700, .1, 'sine', .05, 980); say(a, ['laugh', 'house'], { high: a.o.high }); K.draw(); } return true; }
    if (s === 'back') { Q.ball.x = d.x + Math.sin(d.h) * 11; Q.ball.z = d.z - Math.cos(d.h) * 11; if (!X.swim) win(); return true; } return false;
  }
  const gives = () => ({ reeds: `Look in the reeds, ${Q.n + 1} of 3`, scared: 'Stand still', dare: 'Stand still', home: 'Walk back to the pond', smell: `Follow the smell, ${Q.n + 1} of 3`, calm: 'Stand still near the fox', ball: 'Swim to the red ball', back: 'Bring the ball back', post: `Bring the post, ${Math.min(3, Q.n + 1)} of 3` })[Q.s];
  // for the line at the top and the arrow at the edge of the screen (quest.js)
  function goal() {
    if (!here()) return null; if (Q) { const s = Q.s, q = next() || (s === 'home' ? SHORE : s === 'ball' ? Q.ball : s === 'back' ? pal && World3.near(...pal.o.at) : s === 'calm' ? wild : null), near_ = Q.L.filter(q => !q.ok).sort((a, b) => dist(a, d) - dist(b, d))[0] || q; return { k: 'wild-' + s + Q.n, w: gives(), quest: 1, h: Home.tag('em-' + { sunny: 'duckling', scout: s === 'calm' ? 'fox' : 'nose', captain: 'ball', frost: 'letter' }[Q.k] + '-front', {}, 2), ...(near_ && !['scared', 'dare', 'calm'].includes(s) ? { x: near_.x, z: near_.z } : {}), go: () => {} }; }
    if (pal?.ph === 'ask' && dist(pal, d) < 330 && dist(pal, d) > 60) return { k: 'wild-' + pal.k, w: 'A dog wants to ask you something', h: Home.tag('em-paw-front', {}, 2), x: pal.x, z: pal.z, go: () => K.walkTo(World3.near(pal.x - 30, pal.z + 8)) }; return null;
  }

  /* ---------- the ducks on the pond ---------- */
  function ducks(dt) {
    const l = dist(D.m, d), scare = l < 95 && fast > 60 || X.swim && l < 160; D.v += ((scare ? .62 : .2) - D.v) * Math.min(1, dt * 3); D.u += D.v * dt; if (scare && K.t > D.q) { D.q = K.t + 3; quack(); say(D.m, 'scared', { high: 21, stay: .9 }); } const put = (a, u) => { const q = ring(u), n = ring(u + .06); a.x = q.x; a.z = q.z; a.h = to(q, n); a.p = 'stand'; a.y = 0; }; put(D.m, D.u); D.L.forEach((a, i) => put(a, D.u - .42 - i * .3));
    if (F?.in) { const q = ring(D.u - .42 - D.L.length * .3), x = q.x - F.x, z = q.z - F.z, m = Math.hypot(x, z), s = Math.min(m, 84 * dt); if (m > 4) { F.x += x / m * s; F.z += z / m * s; F.h = Math.atan2(x, -z); F.p = 'stand'; if (Math.random() < dt * 4) drops(F, 1); } else { D.L.push(F); F = null; say(D.m, 'heart', { high: 21 }); quack(); } }
  }

  /* ---------- coming and going ---------- */
  function enter(k) {
    place = k; const P = PLACE[k]; Q = F = null; wild = P.wild ? wildBorn(P.wild) : null; pal = null; if (P.pal) { if (bye?.k === P.pal) { pal = bye; bye = null; pal.ph = 'come'; } else { pal = born(P.pal, is(P.pal) ? 'come' : 'ask'); if (pal.ph === 'come') { const a = c.yaw + r(-.9, .9), q = World3.near(d.x + Math.sin(a) * 250, d.z - Math.cos(a) * 250, ground(pal)); Object.assign(pal, q); } } }
    D = k === 'pond' ? { u: 1, v: .2, q: 0, m: { wet: 1 }, L: Array.from({ length: is('sunny') ? 4 : 3 }, () => ({ wet: 1 })) } : null; if (D) ducks(0);
  }
  function leave(now) { if (!place) return; place = null; if (!now && pal && pal.ph !== 'ask') { bye = pal; Object.assign(bye, { ph: 'bye', t: K.t, go: 0 }); say(bye, ['paw', is(bye.k) ? 'heart' : 'sad'], { high: bye.o.high }); } else if (now) bye = null; pal = wild = Q = D = F = null; K.draw(); }
  const hush = () => hello > K.t || !!Q || !!place && !!wild && !trusts(wild.k) && !(wild.under > 0) && !wild.to && dist(wild, d) < wild.o.see && still < 5;

  function tick(dt) {
    const v = dist(d, { x: lx, z: lz }) / Math.max(dt, .001); lx = d.x; lz = d.z; if (v < 900) fast += (Math.min(500, v) - fast) * Math.min(1, dt * 6); still = v < 4 && !K.stick ? still + dt : 0;
    if (!S.adv || !S.setup || !World3.partOf) return false; if (K.out !== 2 || K.mode !== 'garden') { if (place) leave(1); bye = null; return false; } if (!here()) return false;
    if (place) { const P = PLACE[place]; if (dist(d, P) > OUT) leave(v > 900); } if (!place && K.t > edge) { edge = K.t + .3; for (const k in PLACE) if (dist(d, PLACE[k]) < IN && Quest.open(k)) { enter(k); break; } }
    let b = false; if (pal) b = palTick(pal, dt) || b; if (bye) { b = palTick(bye, dt) || b; if (bye.gone) { Emo.hush(bye); bye = null; b = true; } } if (wild) b = wildTick(wild, dt) || b; if (D) { ducks(dt); b = b || dist(D.m, d) < 620; } if (Q?.frog) Q.frog.t += dt; b = quest(dt) || b;
    if (hush()) { K.idleAt = Math.max(K.t + 2, 0); if (hello < K.t && still > .5 && idle() && d.p === 'stand' && !X.swim) { d.p = 'sit'; b = true; } } return b;
  }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }

  /* ---------- in the picture ---------- */
  { const was = X.things; X.things = T => {
    was?.(T); if (K.out !== 2 || X.map || !place && !bye) return; const one_ = (pre, a, id) => { const w = a.wet || a.o && !a.o.wet && wet(a); T.push({ n: pre + a.p, h: a.h, x: a.x, z: a.z, y: w ? 0 : a.y || 0, id, solid: 1, star: 1, hot: 1, shade: w ? 0 : 9, grow: w ? a.o && !a.o.wet ? .62 : .72 : undefined }); }, up = K.beat % 2 * 2, mark = (q, y) => T.push({ n: 'here', x: q.x, z: q.z + 1, y: y + up, front: 4, shade: 0, solid: 1, hot: 1 });
    if (pal) one_(pal.o.pre, pal, 950); if (bye) one_(bye.o.pre, bye, 951); if (wild && !(wild.under > 0)) one_(wild.o.pre, wild, 952); if (D) { one_('duck-', D.m, 953); for (const a of D.L) one_('dl-', a, 954); } if (F) one_('dl-', F, 955);
    if (place === 'pond') REEDS.forEach((q, i) => T.push({ n: 'lk-reeds', x: q.x, z: q.z - 4, y: 0, id: 960 + i, hot: 1, shade: 6, grow: Q?.L[i]?.ok ? .42 : undefined })); if (!Q) return;
    for (const q of Q.L) if (!q.ok) mark(q, Q.s === 'reeds' ? ATLAS.r['lk-reeds'][3] + 3 : Q.s === 'smell' ? 12 : 16); if (Q.s === 'home') mark(SHORE, 12); if (Q.ball) { T.push({ n: 'em-ball', h: c.yaw + Math.PI, x: Q.ball.x, z: Q.ball.z, y: Q.s === 'back' ? 7 : up / 2, front: Q.s === 'back' ? 4 : 1, shade: 0, solid: 1, star: 1, id: 963, hot: 1 }); if (Q.s === 'ball') mark(Q.ball, 14); }
    if (Q.s === 'post' && pal) T.push({ n: 'em-letter', h: c.yaw + Math.PI, x: pal.x + Math.sin(pal.h) * 13, z: pal.z - Math.cos(pal.h) * 13, y: 13 + (pal.y || 0), front: 4, shade: 0, solid: 1, star: 1 });
    if (Q.frog && Q.frog.t < 6) { const f = Q.frog, k = Math.min(1, f.t / .9); T.push({ n: k < 1 ? 'lk-leap' : 'lk-frog', x: f.x + f.dx * k, z: f.z + f.dz * k, y: 4 * k * (1 - k) * 24, solid: 1, shade: 7 }); }
  }; }
  { const was = X.tap; X.tap = (i, o) => {
    if (i < 950 || i > 963 || !here()) return was?.(i, o); if (i === 950 && pal) { const f = () => { if (!pal || pal.ph === 'ask') return; hop(pal, 2); woof(pal); say(pal, is(pal.k) ? one([['heart'], ['laugh'], ...pal.o.likes]) : pal.o.ask.slice(0, -1), { high: pal.o.high }); K.dirty(); }; dist(pal, d) < 90 ? f() : K.walkTo(World3.near(pal.x - 30, pal.z + 8), f); return true; }
    if (i === 952 && wild) { say(wild, trusts(wild.k) ? 'heart' : 'eyes', { high: wild.o.high }); return true; } if (i === 953 || i === 954) quack(); if (i === 955) peep(); if (i >= 960 && i < 963 && Q?.s === 'reeds') { const q = Q.L[i - 960]; K.walkTo({ x: q.x, z: q.z }); } if (i === 963 && Q?.ball) K.walkTo(Q.ball); return true;
  }; }
  // the friends on the page You: who you have, and an empty shape for who is still out there
  const card = () => `<div class="lh"><h2>Friends</h2><span class="mut">${Object.keys(PALS).filter(is).length} of ${Object.keys(PALS).length}</span></div><div class="pals">${Object.entries(PALS).map(([k, o]) => `<div class="${is(k) ? '' : 'q'}">${Home.tag(o.pre + 'stand-side', {}, 1.5)}<b>${is(k) ? o.n : '?'}</b><small>${is(k) ? Quest.places[Object.keys(PLACE).find(q => PLACE[q].pal === k)].n : 'Not met yet'}</small></div>`).join('')}</div>`;
  return { pics, goal, card, PALS, WILDS, PLACE, enter, leave, get hush() { return hush(); }, get place() { return place; }, get pal() { return pal; }, get wild() { return wild; }, get bye() { return bye; }, get Q() { return Q; }, get F() { return F; }, get D() { return D; }, get still() { return still; }, get fast() { return fast; } };
})();
