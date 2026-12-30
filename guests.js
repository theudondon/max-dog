// Round 6. More friends can come (every animal and dog you have met), they swim in the pool in the house, and everybody who is there joins in with what Max does.
// visits.js runs each guest, share.js has what a friend does with each thing. This file adds to both.
(() => {
  const V = Visits, H = V.hands, P = V.share, W = P.W, K = Home.kit, { X, c, d } = K, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], sin = Math.sin, cos = Math.cos, G = () => V.guest, calm = H.calm, see = () => c.yaw + 3.55;

  /* ---------- who else can come ---------- */
  const add = (k, v, step, high, wide, o = {}) => { V.KIND[k] = { v, step, high, wide, herd: 1, ...o }; }, S_ = { small: 1 }, NEW = ['hen', 'squirrel', 'hedgehog', 'frog', 'robin', 'bee', 'cat', 'hare', 'reindeer', 'marmot', 'camel', 'meerkat', 'tortoise', 'parrot', 'giraffe', 'macaque', 'ibex', 'bighorn', 'roadrunner', 'lemur'];
  add('hen', 42, 3, 26, 22, S_); add('squirrel', 64, 3, 22, 22, S_); add('hedgehog', 28, 2.2, 14, 22, S_); add('frog', 42, 3, 14, 16, S_); add('cat', 70, 3.4, 21, 24, S_); add('hare', 84, 4, 24, 20, S_); add('marmot', 42, 3, 18, 27, S_); add('meerkat', 60, 2.6, 22, 14, { ...S_, many: 'The meerkats' }); add('tortoise', 18, 2.4, 22, 30, S_); add('macaque', 54, 2.8, 20, 20, S_); add('lemur', 62, 2.8, 31, 24, S_); add('roadrunner', 96, 3.2, 24, 28, S_);
  add('robin', 70, 2.4, 16, 18, { ...S_, fly: 26 }); add('parrot', 74, 3, 26, 20, { ...S_, fly: 30 }); add('bee', 62, 2, 12, 14, { ...S_, fly: 20 });
  add('camel', 48, 4.6, 41, 42); add('reindeer', 58, 4.4, 44, 34); add('giraffe', 46, 5, 50, 32); add('ibex', 56, 4, 42, 30); add('bighorn', 54, 4, 31, 32);
  V.KIND.meerkat.one = 'The meerkat'; delete V.KIND.meerkat.many;
  V.KIND.flyer = { v: 46, high: 32, wide: 46, tub: 1, up: 1, many: 'The flying fish' };
  for (const k in Wild.PALS) V.KIND[k] ||= { pre: Wild.PALS[k].pre, v: 82, step: 7, high: 38, wide: 28, dog: 1, small: 1, voice: 'woof' };
  // their pictures, for the house. The swimming ones are made smaller, square for square, so they fit in a pool
  { const was = V.pics; V.pics = () => {
    const out = was(), q_ = { ...SEAPICS.all(), ...SEAMOVES.all() }, HP = Herd.pics(), ink = (a, i) => window.BAKED ? BAKED.ink(a[i], Math.min(253, a[i + 1]), a[i + 2]) : [a[i], Math.min(253, a[i + 1]), a[i + 2], 255], list = q => { const o = new Array(q.w * q.h); for (let i = 0; i < o.length; i++) o[i] = q.d[i * 4 + 3] > 127 ? ink(q.d, i * 4) : null; return { w: q.w, h: q.h, d: o }; };
    const less = (q0, f) => { const q = list(q0), w = Math.ceil(q.w / f), h = Math.ceil(q.h / f); return { w, h, d: Array.from({ length: w * h }, (_, i) => { const x0 = i % w * f, y0 = (i / w | 0) * f, m = new Map(); let n = 0, a = 0; for (let y = Math.floor(y0); y < y0 + f && y < q.h; y++) for (let x = Math.floor(x0); x < x0 + f && x < q.w; x++) { a++; const e = q.d[y * q.w + x]; if (!e) continue; n++; const k = e.join(); m.set(k, [(m.get(k)?.[0] || 0) + 1, e]); } return n * 2 >= a && n ? [...m.values()].sort((a, b) => b[0] - a[0])[0][1] : null; }) }; };
    for (const k of NEW) for (const p of ['stand', 'walk1', 'walk2', 'walk3', 'walk4', 'eat1', 'eat2', 'sniff', 'hop', 'sleep', ...(V.KIND[k].fly ? ['run1', 'run2'] : [])]) for (const v of ['front', 'front3', 'side', 'back3', 'back']) { const n = `${k}-${p}-${v}`, q = HP[n]; if (q && !ATLAS.r[n]) { ATLAS.mid[n] = q.mid; out.push([n, list(q)]); } }
    for (let i = 0; i < 3; i++) out.push([`vs-flyer-${i}-side`, list(q_.flyer)]);
    for (const [k, f] of [['dolphin', 1.5], ['orca', 2.1], ['whale', 3.6]]) { for (let i = 0; i < 6; i += 2) out.push([`vs-in${k}-s${i}-side`, less(q_[`${k}-s${i}`], f)]); for (const a of [-3, -1, 1, 3]) out.push([`vs-in${k}-a${a}-side`, less(q_[`${k}-a${a}`], f)]); }
    return out;
  }; }

  /* ---------- the button under Achievements ---------- */
  V.card = (kind, k) => {
    if (!['Animals', 'Dog friends'].includes(kind) || !V.KIND[k] || !S.setup || carer() || S.away && parent()) return ''; const w = V.name(k);
    if (V.all().some(o => o.k === k) || V.asked.includes(k)) return `<p class="inv5">${w} ${V.are(k)} ${V.asked.includes(k) ? 'on the way' : 'at your house now'}</p>`; return `<button class="inv5" data-do="invite:${k}">Invite ${w.replace(/^The /, 'the ')} over</button>`;
  };
  Home.ACT.invite = k => V.invite(k);

  /* ---------- in the pool in the house ---------- */
  const WET = ['penguin', 'seal', 'turtle', 'crab', 'otter', 'duck', 'frog', 'dolphin', 'orca', 'whale', 'nessie', 'fish', 'flyer'], pool = () => World3.tubs[0] ? [...World3.tubs].sort((a, b) => b[3] * b[4] - a[3] * a[4])[0] : null, mates = T => V.all().filter(o => o !== G() && o.tubAt?.T === T).length, room = T => mates(T) < Math.max(2, Math.floor(T[3] * T[4] / 2600));
  const wet = (x, z, n = 6, up = 40, w = 11) => { for (let i = 0; i < n; i++) K.bit(i % 3 ? 'pour-w' : 'drip3', x + r(-w, w), r(3, 8), z + r(-w * .5, w * .5), r(up * .5, up), .7); };
  // the nearest side of the pool where it can stand
  function edge(T) { const g = G(), [, x, z, w, h] = T, L = []; for (const far of [16, 24, 34]) for (const [a, b] of [[x + w / 2, z + h + far], [x + w + far, z + h / 2], [x - far, z + h / 2], [x + w / 2, z - far], [x + w * .2, z + h + far], [x + w * .8, z + h + far]]) if (H.clear(a, b, Math.min(28, g.o.wide)) && K.roomWay(g, { x: a, z: b }, 1)) L.push({ x: a, z: b, l: H.dist(g, { x: a, z: b }) + far * 2 }); return L.sort((a, b) => a.l - b.l)[0] || null; }
  const into = (g, T, p) => { const [, x, z, w, h] = T, a = Math.min(w / 2 - 4, 13 + g.o.wide * .2), b = Math.min(h / 2 - 3, 12); return { x: Math.max(x + a, Math.min(x + w - a, p.x)), z: Math.max(z + b + 3, Math.min(z + h - b + 4, p.z)) }; };
  function* fly_(to, y1, up = 24, s = .6) { const g = G(), a = { x: g.x, z: g.z }; g.h = K.dirH(a, to); g.air = 1; yield [s, u => { g.x = a.x + (to.x - a.x) * u; g.z = a.z + (to.z - a.z) * u; g.y = H.arc(u, calm() ? 6 : up); g.up_ = 1 - 2 * u; g.p = 'jump'; }]; g.air = 0; g.y = y1; }
  // out of the tub on wheels (or off the edge) and in
  function* enter(T) { const g = G(), e = edge(T); if (!e) return false; yield { to: e, v: Math.max(70, g.o.v) }; H.say(one(['star', 'happy']), .8); yield .25; g.tubAt = { x: g.x, z: g.z, a: g.a, T }; g.up = 1; g.y = 0; yield* fly_(into(g, T, { x: T[1] + T[3] / 2, z: T[2] + T[4] / 2 }), 0, 30); wet(g.x, g.z, 16, 70, 16); H.splash('m'); H.voice(g); return true; }
  // round and round, and now and then a leap. go: as long as this is true
  function* laps(T, go) {
    const g = G(), t0 = K.t; let i = Math.random() * 4 | 0, next = K.t + r(1.2, 2.6), sp = Math.min(52, Math.max(24, g.o.v * .75));
    while (go(K.t - t0) && !(g.off === 1)) { const [, x, z, w, h] = T, q = into(g, T, [[x, z], [x + w, z], [x + w, z + h], [x, z + h]].map(([x, z]) => ({ x, z }))[i++ % 4]), a = { x: g.x, z: g.z }, l = Math.hypot(q.x - a.x, q.z - a.z); if (l < 3) { yield .3; continue; }
      if (K.t > next && l > 16 && !['turtle', 'crab', 'nessie'].includes(g.k)) { next = K.t + r(1.8, 3.6); yield* fly_(q, 0, g.o.tub ? 26 : 13, .75); wet(g.x, g.z, 10, 52); H.splash('s'); if (Math.random() < .5) H.say(one(['laugh', 'heart', 'star', 'happy']), 1); if (Math.random() < .4) H.voice(g); if (g.k === 'whale') { g.spray = 1; K.later(900, () => { g.spray = 0; }); } continue; }
      g.h = K.dirH(a, q); yield [l / sp, u => { g.x = a.x + (q.x - a.x) * u; g.z = a.z + (q.z - a.z) * u; g.y = 0; g.p = Math.floor(K.t * 5) & 1 ? 'walk1' : 'walk2'; if (!calm() && Math.random() < .05) K.bit('drip2', g.x + r(-9, 9), 4, g.z, 18, .5); }]; }
  }
  function* back() { const g = G(), q = g.tubAt; if (!q) return; wet(g.x, g.z, 6); yield* fly_(q, 0, 26); g.spray = 0; leave(g); if (!g.o.tub) { for (let i = 0; i < 8; i++) K.later(i * 45, () => { K.bit('pour-w', g.x + r(-9, 9), 16, g.z + 2, 24, .5); }); H.splash('s'); } yield .4; }
  const leave = g => { const q = g.tubAt; if (!q) return; g.x = q.x; g.z = q.z; g.a = q.a; g.y = 0; g.air = 0; g.p = 'stand'; g.up = 1; g.tubAt = null; };
  // a swim of its own
  function* swim(s = r(16, 24)) { const g = G(), T = g.tubAt?.T || pool(); if (!T || !g.tubAt && !room(T)) return; if (!g.tubAt && !(yield* enter(T))) return; yield* laps(T, t => t < s); yield* back(); }
  // Max dives in: who can swim jumps in too, and there is cheering all round it
  W.pool = function* (q) { const g = G(); H.say(['star', 'happy'], 1.1); H.voice(g); if (!g.tubAt) { if (!room(q.T) || ['bee', 'giraffe', 'camel'].includes(g.k)) return yield* any(q); yield* P.during(q, e => e < 1); if (!P.still(q) || !(yield* enter(q.T))) return yield* any(q); } yield* laps(q.T, t => P.still(q) || t < 7); };
  // how one in the pool looks: only what is above the water, and all of it in a leap
  function inPool(T, f, id) {
    const q = f.tubAt, o = f.o, b = { x: f.x, z: f.z, id, solid: 1, star: 1, hot: 1, shade: 0, front: 3, h: f.h }; if (o.tub) T.push({ n: 'k-vtub', k: 'k-vtub', a: q.a, x: q.x, z: q.z, y: 0, id, solid: 1, shade: 20 }); const bob = calm() ? 0 : sin(K.t * 3 + f.i) * .7;
    if (f.k === 'fish' || f.k === 'flyer') { for (let i = 0; i < 3; i++) { const a = K.t * 1.3 + i * 2.1, dx = f.air ? (i - 1) * 9 : cos(a) * 9, dz = f.air ? 0 : sin(a) * 5; T.push({ ...b, n: `vs-${f.k}-${i}`, x: f.x + dx, z: f.z + dz, y: f.air ? Math.max(0, f.y - i * 3) : 0, grow: f.air ? undefined : .55 }); } return; }
    if (f.k === 'nessie') { T.push({ ...b, n: 'vs-nessie-0', y: Math.max(0, f.y + bob * .5) }); return; }
    if (o.tub) { const u = f.up_ ?? 0, n = f.air ? `vs-in${f.k}-a${u > .5 ? 3 : u > 0 ? 1 : u > -.5 ? -1 : -3}` : `vs-in${f.k}-s${(Math.floor(K.t * 4) % 3) * 2}`; T.push({ ...b, n, y: f.air ? f.y : 0, grow: f.air ? Math.min(1, .7 + f.y / 14) : .74 + bob * .05 }); if (f.spray) T.push({ ...b, h: undefined, n: 'vs-blow' + (1 + (K.t * 8 | 0) % 3), y: 9 + f.y, front: 5 }); return; }
    T.push({ ...b, n: V.pose(f), y: f.air ? f.y : 0, grow: f.air ? undefined : .62 }); if (f.k === 'duck') for (const [i, a] of (f.kids || []).entries()) T.push({ ...b, n: 'dl-stand', h: a.h, x: q.x + (i ? 12 : -12), z: q.z + 4, shade: 6, front: 0 });
  }

  /* ---------- everybody joins in ---------- */
  // whatever it is: run to it, be glad, do what he does beside him, and then have a go too
  const LIKE = { sit: 'sit', bow: 'bow', jump: 'jump', sleep: 'sleep', eat: 'eat', walk1: 'walk1', walk2: 'walk2', hungry: 'eat', thirsty: 'bow' }, JOY = ['star', 'happy', 'laugh', 'heart'];
  const like = (g, t) => { const u = t % 4.2; if (g.o.tub || u < 1.7) return P.way(t); const p = LIKE[d.p] || 'stand'; g.y = p === 'jump' && !calm() ? 3 + Math.abs(sin(K.t * 7)) * 5 : 0; g.p = p; g.h = d.h; };
  // a big one stands beside it, never between you and him
  function wide_(q) { const g = G(), m = P.at(q, 0, 8), rx = cos(c.yaw), rz = sin(c.yaw), L = []; for (let R = 30; R < 112; R += 8) for (let i = 0; i < 20; i++) { const p = { x: m.x + cos(i * .314) * R, z: m.z + sin(i * .314) * R }, a = Math.abs((p.x - m.x) * rx + (p.z - m.z) * rz), f = (p.z - m.z) * rx - (p.x - m.x) * rz; if (H.dist(p, d) > 22 && H.clear(p.x, p.z, g.o.wide)) L.push([R + (f > 0 && a < 16 + g.o.wide / 2 ? 120 : 0) + (f < 0 && a < 20 ? 40 : 0) + (H.behind(p) ? 40 : 0), p]); } L.sort((a, b) => a[0] - b[0]); for (const [, p] of L.slice(0, 12)) if (K.roomWay(g, p, 1)) return p; return null; }
  function* any(q) {
    const g = G(); if (g.tubAt) return yield* laps(g.tubAt.T, () => P.still(q)); const w = 15 + g.o.wide / 2, m = P.at(q, 0, 0); yield { to: g.o.wide > 27 && wide_(q) || P.place(q, [[w, 34], [-w, 34], [w + 12, 24], [-w - 12, 24], [0, 48], [w * 2, 36], [-w * 2, 36]]), v: Math.max(80, g.o.v) }; let a = 0; const s = r(1.8, 3); g.h = H.to(g, m);
    yield* P.during(q, (e, b, t) => { like(g, t); if (t > .3 + a * s) { a++; H.say(one(JOY), 1); if (a % 2) H.voice(g); K.bit('heartp', g.x + r(-8, 8), g.o.high + 2, g.z + 3, 13, 1.3); } }); P.rest_(g);
    yield* go_(q);
  }
  // its own go, after him: on the couch, on the bed, or where he stood
  function* go_(q) {
    const g = G(); if (g.o.tub || g.off || q.k === 'watch' || q.k === 'pool' || P.now()) return; const me = V.all().indexOf(g); if (me > 0) yield (me - 1) * 2.4; if (P.now() || g.off) return;
    const bed = q.k === 'bed', top = q.k === 'couch' ? { ...P.at(q, 0, 4), y: 12 } : bed ? { ...P.at(q, 0, 8), y: q.q.h } : null, spot = q.kk && STAND[q.kk] && !top ? K.spot_(q.kk) : null; if (top) { const off = P.place(q, bed ? [[q.q.la + 15, 6], [-q.q.la - 15, 6], [0, q.q.lb + 16]] : [[0, 30], [24, 28], [-24, 28]]); yield { to: off, v: 90 }; if (P.now()) return; yield* P.leap(top, top.y, 18); yield [2.6, u => { P.way(u * 2.6, top.y); }]; H.say(one(JOY)); H.voice(g); yield* P.leap(off, 0); }
    else if (spot && H.dist(spot, d) > 16) { yield { to: spot, v: 90 }; if (P.now()) return; g.h = K.dirH(g, P.at(q, 0, 0)); const kk = q.kk, show = ['tv', 'disco', 'tub', 'piano', 'drums'].includes(q.k); yield [2.8, u => { P.way(u * 2.8); g.h = K.dirH(g, P.at(q, 0, 0)); if (show) K.show(kk, 1 + (Math.floor(K.t * 4) & 1)); }]; if (show) K.show(kk, 0); H.say(one(JOY)); H.voice(g); P.joyful(2); }
    P.rest_(g);
  }
  // the first friend has its place beside Max. For the others there is room round it
  const ONE = ['couch', 'bed', 'tub', 'mill', 'f-wardrobe', 'easel', 'bear', 's-bed'];
  P.pick = function* (q) { const g = G(); if (g.tubAt) { if (q.k === 'pool' && q.T === g.tubAt.T) return yield* W.pool(q); return yield* any(q); } if (q.k !== 'pool') { H.say(one(JOY), .9); if (Math.random() < .6) H.voice(g); } if (q.k === 'watch' ) return yield* W.watch(q); if (!W[q.k] || g.o.tub && q.k !== 'ball' && q.k !== 'toy' || V.side && ONE.includes(q.k)) return yield* any(q); yield* W[q.k](q); };
  { const was = P.drop; P.drop = g => { if (g?.tubAt) { g.spray = 0; g.air = 0; g.y = 0; g.hold = null; if (!V.side) X.share = 0; return; } was(g); }; }
  // who lives in the water goes for a swim first. And who was asked to come stays a good while
  P.first = (g, todo) => { if (pool() && WET.includes(g.k)) todo.unshift(() => swim()); };
  P.again = (g, DO, own) => [...(pool() && WET.includes(g.k) ? [() => swim()] : []), ...(own || []), () => P.ask(1), one([DO.hop, DO.chase]), DO.look, () => P.ask(2), one([DO.look, DO.nap, DO.sniff])];

  /* ---------- at a party ---------- */
  // Max does something while they are all there: they come and stand round it, glad, until he stops. The party waits
  P.crowd = (party, dt) => {
    const q = P.now(); if (!q || q.k === 'watch' || q.k === 'ball' && !K.fly) { if (party.join) { party.join = null; party.key = ''; if (!K.busy && !K.stick && !K.way) K.busy = 'party'; for (const f of party.F) { leave(f); f.y = 0; f.p = f.o.tub ? f.p : 'stand'; } } return false; } if (!party.F.every(f => f.in || f.was)) return false; party.t0 += dt;
    if (party.join !== q.ref) { party.join = q.ref; const L = party.F.filter(f => f.in), m = P.at(q, 0, 10), S_ = V.places(L, m, false, [{ x: d.x, z: d.z }]); L.forEach((f, i) => { if (f.lie) { const n = K.near_(f.x, f.z + 20); f.x = n.x; f.z = n.z; f.lie = 0; } V.send(f, S_[i], () => { f.t0 = K.t + i * .13; Emo.say(f, one(JOY), { high: f.o.high }); if (i % 4 === 0) V.voice(f); }, Math.max(86, f.o.v)); }); }
    // the ones from the water swim with him
    if (q.k === 'pool') { let n = 0; for (const f of party.F) if (f.in && !f.way && WET.includes(f.k) && n++ < 4) { const [, x, z, w, h] = q.T; if (!f.tubAt) { f.tubAt = { x: f.x, z: f.z, a: f.a, T: q.T }; wet(x + w / 2, z + h / 2, 10, 60); } const a = K.t * .8 + n * 1.6, u = (K.t * .45 + n * .27) % 1, up = u < .22 && !calm(); f.air = up ? 1 : 0; f.up_ = 1 - u / .11; f.y = up ? H.arc(u / .22, 24) : 0; f.x = x + w / 2 + cos(a) * w * .27; f.z = z + h / 2 + 3 + sin(a) * h * .2; f.h = K.dirH({ x: 0, z: 0 }, { x: -sin(a), z: cos(a) }); f.p = Math.floor(K.t * 5) & 1 ? 'walk1' : 'walk2'; } }
    for (const f of party.F) if (f.in && !f.way && !f.tubAt) { V.as(f, () => like(f, K.t - (f.t0 || 0))); if (Math.random() < dt * .16) Emo.say(f, one(JOY), { high: f.o.high }); } return true;
  };
  Object.assign(P, { swim, back, inPool, any, laps });
})();
