// The fashion show on the red carpet, and the party with his friends (round 15). Both happen in the house, and both stop at once when you walk away.
const Fun = window.Fun = (() => {
  const K = Home.kit, { X, c, d, st } = K, ACT = Home.ACT, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), see = () => c.yaw + 3.55, to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), Q = s => SHELF.find(q => q[0] === s)[2], done = k => { S.adv ||= { done: {}, seen: {}, parks: [], met: 0, open: 0, no: 0, with: 0, form: null }; S.adv.done[k] = 1; save(); };
  const home = () => S.setup && K.place === 'home' && !carer() && !(S.away && parent()) && !K.X.map && !window.Walk?.on && !window.Walk?.room && !window.Edit?.on;
  let show = null, party = null, want = null;
  // both start in the room. Outside, he walks in first
  const inside = k => { if (!home()) return false; if (S.tab !== 'dog') go('dog'); Quest.menu = null; st.open = false; if (K.asleep()) { K.say(`${N()} is asleep`, 2000); return false; } if (K.out) { want = { k, till: K.t + 14 }; ACT.in(); return false; } return true; };

  /* ---------- the fashion show ---------- */
  // every hat, collar, coat and pair of glasses you bought is worn once
  function looks() { const mine = s => Q(s).filter(q => S.own.includes(s + '-' + q[0])), H = mine('hat'), E = mine('neck'), F = mine('face'), B = mine('body'), n = Math.max(H.length, E.length, F.length, B.length), at = (L, i, over) => i < L.length ? L[i] : over && L.length ? L[i % L.length] : null; return Array.from({ length: n }, (_, i) => ({ hat: at(H, i), neck: at(E, i, 1), face: at(F, i), body: at(B, i) })); }
  const words = q => [q.hat, q.body, q.neck, q.face].filter(Boolean).map((w, i) => i ? w[1].toLowerCase() : w[1]).join(', ').replace(/, ([^,]*)$/, ' and $1');
  function fashion() {
    if (!inside('fashion')) return; if (!STAND.runway) { K.say('He needs the red carpet for that', 2600); return Home.things('shop'); } const L = looks(); if (L.length < 2) { K.say('Buy him a hat or a collar first. He wears it on the carpet', 3600); return; }
    if (party && !party.off) party.watch = 1; K.stop(); show = { L, i: -1, on: 0 }; K.busy = 'show'; done('show'); const f = K.from_('runway', [34, 40]), p = K.near_(f.x, f.z), b = K.from_('runway', [0, 50]); K.go_([p, { ...b, straight: 1 }, { ...K.from_('runway', [0, -44]), straight: 1 }], next, 84); K.busy = 'show'; st.words = 'The show begins!'; K.draw();
  }
  const ok = f => (...q) => { if (show && K.busy === 'show') f(...q); }, dressed = w => { X.wear = w; Home.suit(); K.dirty(); };
  function next() {
    if (!show) return; show.i++; const q = show.L[show.i]; if (!q) return end(true); K.hid = true; K.dirty(); const snd = MiniGames.api.beep; K.later(150, ok(() => { dressed({ hat: q.hat?.[0] || '', neck: q.neck?.[0] || S.use.neck, face: q.face?.[0] || '', body: q.body?.[0] || '' }); const b = K.from_('runway', [0, -40]); Object.assign(d, b, { h: to(b, K.from_('runway', [0, 40])), y: 1, p: 'stand' }); }));
    K.later(620, ok(() => { K.hid = false; st.words = `${words(q)}<small class="cnt">${show.i + 1} of ${show.L.length}</small>`; K.draw(); K.go_([{ ...K.from_('runway', [0, 42]), straight: 1 }], ok(pose), 54); K.busy = 'show'; }));
  }
  function pose() {
    const P = [['sit', 'jump', 'sit'], ['bow', 'stand', 'bow'], ['stand', 'jump', 'bow'], ['sit', 'thirsty', 'sit']][show.i % 4]; d.y = 1; P.forEach((p, i) => K.later(i * 480, ok(() => { Object.assign(d, { p, h: see() + [0, .5, -.5][i], y: p === 'jump' ? 4 : 1 }); for (let n = 0; n < 4; n++) K.bit('spark', d.x + r(-20, 20), r(14, 40), d.z + 3, 8, .7); if (S.sound !== false) MiniGames.api.beep([880, 1175, 1397][i], .06, 'triangle', .04); K.dirty(); })));
    K.later(1560, ok(() => { K.go_([{ ...K.from_('runway', [0, -44]), straight: 1 }], ok(next), 104); K.busy = 'show'; }));
  }
  function end(good) { if (!show) return; show = null; X.wear = null; K.hid = false; Home.suit(); if (party) party.watch = 0; if (!good) { st.words = null; d.y = 0; return K.draw(); } K.busy = 'pose'; Object.assign(d, K.from_('runway', [0, 42]), { p: 'bow', h: see(), y: 1 }); for (let i = 0; i < 12; i++) K.bit(i % 3 ? 'spark' : 'heartp', d.x + r(-34, 34), r(10, 44), d.z + 3, 14, 1.6); MiniGames.api.snd.good(); K.say('What a show!', 2400); K.later(2400, () => { if (K.busy === 'pose') { K.stop(); K.rest(); K.draw(); } }); }

  /* ---------- the party ---------- */
  const PALS = [['col-', 'Dot'], ['gold-', 'Biscuit'], ['bull-', 'Winston'], ['lab-', 'Coco'], ['e-', 'Milo'], ['pit-', 'Blue']], DOOR = { x: 30, z: 17 }, at = (k, q) => ({ ...K.from_(k, q) });
  function start() {
    if (!inside('party')) return; if (party) return; const L = PALS.filter(q => q[0] !== breed().pre), n = (S.adv?.party || 0) % L.length, F = [0, 1, 2].map(i => { const [pre, name] = L[(n + i * 2) % L.length]; return { pre, name, i, x: 30, z: -30, h: Math.PI, p: 'stand', y: 0, in: 0, way: null, sp: 86 }; });
    if (new Set(F.map(f => f.pre)).size < 3) F.forEach((f, i) => { [f.pre, f.name] = L[(n + i) % L.length]; }); done('party'); S.adv.party = (S.adv.party || 0) + 1; K.stop(); K.rest(); K.busy = 'party'; party = { F, t0: K.t, ph: '', n: -1, slim: 0 }; K.doorTo = 1; if (S.sound !== false) { MiniGames.api.beep(660, .16); setTimeout(() => MiniGames.api.beep(520, .24), 180); } K.say('The doorbell! His friends are here', 2600);
  }
  // where a friend stands: round the table, or round the middle of the room
  const mid = () => { if (STAND.cake) { const [x, z] = K.put_('cake'); return { x, z, a: 33, b: 27 }; } const [x, z] = K.home0(); return { x, z: z + 4, a: 36, b: 27 }; }, spot = i => { const m = mid(), a = [2.6, .5, 1.6, -2.4][i]; return { ...K.near_(m.x + Math.cos(a) * m.a, m.z + Math.sin(a) * m.b), c: m }; };
  const send = (f, p, then, sp = 86) => { f.way = K.roomWay({ x: f.x, z: Math.max(f.z, 16) }, p); f.then = then || null; f.sp = sp; f.y = 0; f.lie = 0; };
  const PH = [['in', 5], ['eat', 11], ['dance', 27], ['rest', 40], ['dance', 54], ['rest', 66]];
  function change(p) {
    const F = party.F; party.ph = p; if (p === 'bye') { party.off = 1; K.doorTo = 1; F.forEach((f, i) => K.later(i * 420, () => { if (party) send(f, DOOR, () => { f.way = [{ x: 30, z: -30 }]; f.then = () => { f.in = 0; }; }, 96); })); K.say('Bye! See you soon', 2400); return; }
    if (p === 'rest') { const bed = !K.asleep() && Math.hypot(d.x - K.bed_().x, d.z - K.bed_().z) > 30; F.forEach((f, i) => { if (i === 0 && bed) { const b = K.bed_(), n = K.near_(b.x + 30, b.z + 22); send(f, n, () => { Object.assign(f, { x: b.x, z: b.z, y: K.bedTop, p: 'sleep', h: 1.9, lie: 1 }); }); } else if (i === 1 && STAND.couch) { const n = at('couch', [0, 24]), q = K.near_(n.x, n.z), s = at('couch', [0, 4]); send(f, q, () => { Object.assign(f, { ...s, y: 12, p: 'sleep', h: 1.9, lie: 1 }); }); } else { const q = spot(i); send(f, K.near_(q.x + (i - 1) * 9, q.z + 8), () => { f.p = 'sit'; f.h = see(); }); } }); return; }
    F.forEach((f, i) => { if (f.lie) { const q = K.near_(f.x, f.z + 20); f.x = q.x; f.z = q.z; } const s = spot(i); send(f, s, () => { f.h = to(f, s.c); f.p = 'stand'; }); }); if (K.busy === 'party' && !show) { const s = spot(3); K.go_([s], () => { d.h = to(d, s.c); d.p = 'stand'; }, 86); K.busy = 'party'; }
  }
  function walk(f, dt) { const p = f.way[0], dx = p.x - f.x, dz = p.z - f.z, l = Math.hypot(dx, dz), s = Math.min(l, f.sp * dt); if (l > .4) { f.x += dx / l * s; f.z += dz / l * s; const g = Math.atan2(dx, -dz) - f.h; f.h += Math.atan2(Math.sin(g), Math.cos(g)) * Math.min(1, dt * 11); } f.p = Math.floor(K.t * 8 + f.i) % 2 ? 'walk1' : 'walk2'; if (l - s < .6) { f.way.shift(); if (!f.way.length) { f.way = null; const g = f.then; f.then = null; f.p = 'stand'; g?.(); } } }
  const DANCE = [['stand', 0], ['jump', -.8], ['stand', 0], ['jump', .8], ['bow', .4], ['jump', 0], ['bow', -.4], ['jump', .8]], TUNE = [392, 0, 392, 440, 523, 0, 440, 392, 349, 0, 349, 392, 440, 0, 392, 330];
  function tick(dt) {
    if (want) { if (K.t > want.till || !home()) want = null; else if (!K.out && K.mode === 'room' && !K.busy && !K.way) { const k = want.k; want = null; k === 'party' ? start() : fashion(); } }
    if (show && (K.busy !== 'show' || K.out || S.tab !== 'dog')) end(); if (!party) return !!show; if (K.out || !home()) { party = null; K.doorTo = K.out ? K.doorTo : 0; K.draw(); return true; }
    const e = K.t - party.t0, F = party.F, n = Math.floor(e * 4), beat = n !== party.n; party.n = n; F.forEach((f, i) => { if (!f.in && !party.off && e > .7 + i * .8) { f.in = 1; f.way = [DOOR, ...K.roomWay(DOOR, spot(i))]; f.then = () => { f.h = to(f, d); f.p = 'bow'; K.bit('heartp', f.x, 24, f.z + 2, 12, 1.4); if (S.sound !== false) MiniGames.api.beep(300 + i * 60, .09, 'sawtooth', .04, 200); }; } if (f.in && f.way) walk(f, dt); });
    if (!party.off && e > 3.4 && K.doorTo) K.doorTo = 0; if (party.off) { if (F.every(f => !f.in)) { K.doorTo = 0; party = null; if (K.busy === 'party') { K.stop(); K.rest(); } K.draw(); } return true; }
    if (!party.watch) { let a = 0; for (const [p, till] of PH) { if (e < till) { const k = p + a; if (party.key !== k) { party.key = k; if (p !== 'in') change(p); } break; } a = till; } if (e > PH.at(-1)[1]) { change('bye'); return true; } }
    else if (party.key !== 'watch') { party.key = 'watch'; party.ph = 'watch'; F.forEach((f, i) => { if (f.lie) { const q = K.near_(f.x, f.z + 20); f.x = q.x; f.z = q.z; } const q = at('runway', [i % 2 ? 40 : -40, i * 26 - 8]), p = K.near_(q.x, q.z); send(f, p, () => { f.h = to(f, at('runway', [0, 10])); f.p = 'sit'; }); }); }
    const still = F.filter(f => f.in && !f.way && !f.lie), max = K.busy === 'party' && !K.way && !show;
    if (party.ph === 'eat') { for (const f of still) f.p = STAND.cake ? (n + f.i * 3) % 5 > 2 ? 'jump' : 'stand' : (n + f.i * 3) % 8 > 5 ? 'bow' : 'stand'; if (max) d.p = STAND.cake ? n % 5 > 2 ? 'jump' : 'stand' : n % 8 > 5 ? 'bow' : 'stand'; if (beat && n % 3 === 0 && still.length) { const m = mid(); K.bit(STAND.cake ? 'spark' : 'heartp', m.x + r(-16, 16), STAND.cake ? 26 : 22, m.z + 10, 10, 1); } }
    if (party.ph === 'dance') { const m = Math.floor(e * 3.2); for (const f of still) { const q = DANCE[(m + f.i * 2) % 8]; f.p = q[0]; f.h = see() + q[1]; f.y = q[0] === 'jump' ? 3 : 0; } if (max) { const q = DANCE[m % 8]; d.p = q[0]; d.h = see() + q[1]; d.y = q[0] === 'jump' ? 3 : 0; } if (beat) { K.tune(TUNE, n); const p = STAND.disco ? K.from_('disco', [0, 0]) : mid(); if (n % 2) K.bit(n % 4 === 1 ? 'note1' : 'note2', p.x + r(-14, 14), 30, p.z + 4, 15, 1.7); } }
    if (party.ph === 'rest') { if (max) { d.p = 'sit'; d.h = see(); } if (beat && n % 5 === 0) for (const f of F) if (f.lie) K.bit('z1', f.x - 6, f.y + 20, f.z + 2, 12, 1.4); } if (party.ph === 'watch' && beat && n % 7 === 0) for (const f of still) K.bit('heartp', f.x, 24, f.z + 2, 12, 1.2); return true;
  }
  ACT.party = () => start(); ACT.fashion = () => fashion(); ACT.bye = () => { if (party && !party.off) { if (show) { K.stop(); end(); } change('bye'); } }; ACT.partyoff = () => { if (party) party.slim = 1; K.draw(); };
  Home.USES.couch = { at: [0, 26], in: [0, 4], s: 14, w: 'is on the couch' };
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }
  { const was = X.things; X.things = T => { was?.(T); if (party && !K.out) for (const f of party.F) if (f.in) T.push({ n: f.pre + f.p, h: f.h, x: f.x, z: f.z, y: f.y, id: 50 + f.i, shade: f.lie ? 0 : 9, front: f.lie ? 30 : 0, solid: 1, star: 1, hot: 1 }); }; }
  // the camera stands in front of the carpet, or of the party
  { const was = X.cam; X.cam = w => { const q = was?.(w); if (q || K.out || S.tab !== 'dog' || K.zoom < .5) return q; if (show) { const p = K.from_('runway', [0, 6]); return { x: p.x, z: p.z, m: Math.max(.95, w.m ?? 1), row: w.row - 6 }; } if (party && !party.off && ['eat', 'dance'].includes(party.ph) && K.busy === 'party') { const m = mid(); return { x: m.x, z: m.z + 8 }; } return q; }; }
  { const was = X.talk; X.talk = b => { const w = was?.(b); if (w !== undefined || !party || party.off || party.slim || show || K.out || b || st.words || st.open) return w; return { w: `${N()} has friends over`, small: party.F.map(f => f.name).join(', ').replace(/, ([^,]*)$/, ' and $1'), L: [...(STAND.runway && looks().length > 1 ? [['Fashion show', 'fashion', 1]] : []), ['Say goodbye', 'bye']], x: 'partyoff' }; }; }
  { const was = X.tap; X.tap = i => { if (show) return K.stop(), end(), true; if (party && i >= 50 && i < 53) { const f = party.F[i - 50]; K.bit('heartp', f.x, 26, f.z + 3, 12, 1.4); K.say(`This is ${f.name}`, 1500); return true; } return was?.(i); }; }
  { const was = X.use; X.use = k => { if (k === 'runway') return fashion(), true; if (k === 'cake') return start(), true; return was?.(k); }; }
  return { fashion, start, looks, get show() { return show; }, get party() { return party; }, get on() { return !!(show || party || want); } };
})();
