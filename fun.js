// The fashion show on the red carpet, and the party with his friends (round 15). Both happen in the house, and both stop at once when you walk away.
const Fun = window.Fun = (() => {
  const K = Home.kit, { X, c, d, st } = K, ACT = Home.ACT, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), see = () => c.yaw + 3.55, to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), Q = s => SHELF.find(q => q[0] === s)[2], done = k => { S.adv ||= { done: {}, seen: {}, parks: [], met: 0, open: 0, no: 0, with: 0, form: null }; S.adv.done[k] = 1; save(); };
  const home = () => S.setup && K.place === 'home' && !carer() && !(S.away && parent()) && !K.X.map && !window.Walk?.on && !window.Walk?.room && !window.Edit?.on;
  let show = null, party = null, want = null; const Fun_ = {};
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
  // only his friends come, and all of them (visits.js knows who they are, and how they walk and look). They eat round the table, look round the whole house, dance, rest, and go home one after the other
  const DOOR = { x: 30, z: 17 }, at = (k, q) => ({ ...K.from_(k, q) }), calm = () => K.calm.matches || S.calm === true, some = L => L[Math.random() * L.length | 0];
  const names = L => { const n = L.length, a = L.slice(0, n > 5 ? 4 : n).map((w, i) => i ? w.replace(/^The /, 'the ') : w); return n > 5 ? `${a.join(', ')} and ${n - 4} more` : a.join(', ').replace(/, ([^,]*)$/, ' and $1'); };
  function start() {
    if (!inside('party')) return; if (party) return; const L = [...(X.fest?.L || Visits.friends())].sort((a, b) => Visits.KIND[b].v - Visits.KIND[a].v); while (L.length > 14) L.splice(Math.random() * L.length | 0, 1); if (!L.length) { K.say(`${N()} has no friends to ask yet. Give an animal a snack it likes`, 4600); return; }
    const was = Visits.hand(), F = L.map((k, i) => was?.k === k && was.in ? Object.assign(was, { i, way: null, then: null, lie: 0, y: was.o.fly ? was.y : 0, dive: 0, spray: 0, act: 0, slide: 0, leaps: null }) : Visits.born(k, i)), gap = Math.min(.8, 7 / F.length); let e = 4.5 + F.length * gap;
    done('party'); S.adv.party = (S.adv.party || 0) + 1; K.stop(); K.rest(); K.busy = 'party'; party = { F, gap, t0: K.t, ph: '', n: -1, slim: 0, PH: X.fest ? X.fest.plan(e) : [['in', e], ['eat', e += 9], ['roam', e += 17], ['dance', e += 16], ['rest', e += 12], ['dance', e += 11]] }; K.doorTo = 1; Visits.bell(); K.say(X.fest ? 'Surprise! His friends are here' : `The doorbell! ${F.length > 1 ? 'His friends are' : F[0].name + ' ' + Visits.are(F[0].k)} here`, 2600);
  }
  // where a friend stands: round the table, or round the middle of the room. Max has the place at the back
  const mid = () => { if (STAND.cake) { const [x, z] = K.put_('cake'); return { x, z, a: 12 + GEAR.cake[0], b: 11 + GEAR.cake[1] }; } const [x, z] = K.home0(); return { x, z: z + 4, a: 36, b: 27 }; }, mine = () => { const m = mid(); return { ...K.near_(m.x + Math.cos(-2.4) * m.a, m.z + Math.sin(-2.4) * m.b), c: m }; };
  const spots = () => party.S ||= Visits.places(party.F, mid(), false, [mine()]), spot = i => spots()[i], send = (f, p, then, v = 0) => { if (f.lie) { const q = K.near_(f.x, f.z + 20); f.x = q.x; f.z = q.z; } Visits.send(f, p, then, Math.max(f.o.v, v)); }, look = (f, h) => { f.h = f.o.tub ? c.yaw - Math.PI / 2 : h; };
  function change(p) {
    const F = party.F.filter(f => f.in); party.ph = p; if (p === 'bye') { party.off = 1; K.doorTo = 1; F.sort((a, b) => a.z - b.z).forEach((f, i) => K.later(i * party.gap * 600, () => { if (party) send(f, DOOR, () => { f.way = [{ x: 30, z: -34 }]; f.then = () => { f.in = 0; }; }, 72); })); K.say('Bye! See you soon', 2400); return; }
    if (p === 'roam') { const S_ = Visits.places(party.F, mid(), true); party.next = 0; for (const f of F) send(f, S_[f.i], () => look(f, Math.random() * 6.28), 50); return; }
    if (p === 'rest') { const bed = !K.asleep() && Math.hypot(d.x - K.bed_().x, d.z - K.bed_().z) > 30, small = F.filter(f => f.o.small), a = bed && small[0], b = STAND.couch && small.find(f => f !== a); for (const f of F) {
      if (f === a) { const b = K.bed_(), n = K.near_(b.x + 30, b.z + 22); send(f, n, () => { Object.assign(f, { x: b.x, z: b.z, y: K.bedTop, p: 'sleep', h: 1.9, lie: 1 }); }); } else if (f === b) { const n = at('couch', [0, 24]), q = K.near_(n.x, n.z), s = at('couch', [0, 4]); send(f, q, () => { Object.assign(f, { ...s, y: 12, p: 'sleep', h: 1.9, lie: 1 }); }); } else { f.p = f.o.herd && f.i % 2 ? 'sleep' : 'sit'; look(f, see()); } } return; }
    for (const f of F) { const s = spot(f.i); send(f, s, () => { look(f, to(f, s.c)); f.p = 'stand'; }, p === 'dance' ? 58 : 0); } if (K.busy === 'party' && !show) { const s = mine(); K.go_([s], () => { d.h = to(d, s.c); d.p = 'stand'; }, 86); K.busy = 'party'; }
  }
  const DANCE = [['stand', 0], ['jump', -.8], ['stand', 0], ['jump', .8], ['bow', .4], ['jump', 0], ['bow', -.4], ['jump', .8]], TUNE = [392, 0, 392, 440, 523, 0, 440, 392, 349, 0, 349, 392, 440, 0, 392, 330];
  function gone() { for (const f of party.F) Emo.hush(f); party = null; }
  function tick(dt) {
    if (want) { if (K.t > want.till || !home()) want = null; else if (!K.out && K.mode === 'room' && !K.busy && !K.way) { const k = want.k; want = null; k === 'party' ? start() : fashion(); } }
    if (show && (K.busy !== 'show' || K.out || S.tab !== 'dog')) end(); if (!party) return !!show; if (K.out || !home()) { gone(); K.doorTo = K.out ? K.doorTo : 0; K.draw(); return true; }
    const e = K.t - party.t0, F = party.F, PH = party.PH, n = Math.floor(e * 4), beat = n !== party.n; party.n = n;
    F.forEach((f, i) => { if (!f.in && !party.off && !f.was && e > .7 + i * party.gap) { f.in = f.was = 1; f.way = [DOOR, ...K.roomWay(DOOR, spot(i))]; f.sp = Math.max(48, f.o.v); f.then = () => { look(f, to(f, d)); f.p = 'bow'; K.bit('heartp', f.x, 24, f.z + 2, 12, 1.4); if (F.length < 6 || i % 3 === 0) Visits.voice(f); }; } if (!f.in) return; if (f.way && calm()) { const p = f.way.at(-1); f.x = p.x; f.z = p.z; f.way = [p]; } if (f.way) Visits.walk(f, dt); else if (!f.lie) Visits.settle(f, dt); });
    if (!party.slim && e > (party.till || 14)) { party.slim = 1; K.draw(); }   // the card goes by itself. A tap on a friend brings it back
    if (!party.off && e > .7 + F.length * party.gap + 2 && K.doorTo) K.doorTo = 0; if (party.off) { if (F.every(f => !f.in)) { K.doorTo = 0; gone(); if (K.busy === 'party') { K.stop(); K.rest(); } K.draw(); } return true; }
    if (!party.off && !party.watch && Visits.share.crowd?.(party, dt)) return true;
    if (!party.watch) { let a = 0; for (const [p, till] of PH) { if (e < till) { const k = p + a; if (party.key !== k) { party.key = k; if (p !== 'in') change(p); } break; } a = till; } if (e > PH.at(-1)[1]) { change('bye'); return true; } }
    else if (party.key !== 'watch') { party.key = 'watch'; party.ph = 'watch'; let i = 0; for (const f of F) if (f.in && !f.o.tub) { const q = at('runway', [(i % 2 ? 1 : -1) * (40 + (i / 8 | 0) * 24), (i >> 1) % 4 * 26 - 34]), p = K.near_(q.x, q.z); i++; send(f, p, () => { f.h = to(f, at('runway', [0, 10])); f.p = 'sit'; }); } }
    const still = F.filter(f => f.in && !f.way && !f.lie), max = K.busy === 'party' && !K.way && !show, jump = f => f.o.dog ? 'jump' : 'bow';
    if (party.ph === 'eat') { for (const f of still) f.p = (n + f.i * 3) % 5 > 2 ? STAND.cake ? jump(f) : 'bow' : f.o.herd && STAND.cake ? n + f.i & 1 ? 'eat' : 'eat2' : 'stand'; if (max) d.p = STAND.cake ? n % 5 > 2 ? 'jump' : 'stand' : n % 8 > 5 ? 'bow' : 'stand'; if (beat && n % 3 === 0 && still.length) { const m = mid(); K.bit(STAND.cake ? 'spark' : 'heartp', m.x + r(-16, 16), STAND.cake ? 26 : 22, m.z + 10, 10, 1); } }
    // through the whole house: they look round, and he goes to see one after the other
    if (party.ph === 'roam') { if (beat && n % 3 === 0 && still.length) { const f = some(still); Emo.say(f, some([['house'], ['eyes'], ['star'], ['heart'], ['laugh'], ['note']]), { high: f.o.high }); if (F.length < 6) Visits.voice(f); } if (max && still.length && K.t > (party.next || 0)) { const f = some(still.filter(f => f !== party.last)) || still[0], g = f.o.wide / 2 + 18, L = [[g, 6], [-g, 6], [0, g]].map(([a, b]) => ({ x: f.x + a, z: f.z + b })).filter(q => K.roomFree(q.x, q.z)), p = L[0] || K.near_(f.x + g, f.z + 8); party.last = f; party.next = K.t + 60; K.go_([p], () => { d.p = 'bow'; d.h = to(d, f); if (party) { party.next = K.t + 1.6; look(f, to(f, d)); Emo.say(f, 'heart', { high: f.o.high }); } }, 104); K.busy = 'party'; } }
    if (party.ph === 'dance') { const m = Math.floor(e * 3.2); for (const f of still) { const q = DANCE[(m + f.i * 2) % 8]; f.p = q[0]; if (!f.o.tub) f.h = see() + q[1]; f.y = q[0] === 'jump' && !calm() ? f.o.tub ? 5 : 3 : 0; } if (max) { const q = DANCE[m % 8]; d.p = q[0]; d.h = see() + q[1]; d.y = q[0] === 'jump' ? 3 : 0; } if (beat) { K.tune(TUNE, n); const p = STAND.disco ? K.from_('disco', [0, 0]) : mid(); if (n % 2) K.bit(n % 4 === 1 ? 'note1' : 'note2', p.x + r(-14, 14), 30, p.z + 4, 15, 1.7); } }
    if (party.ph === 'rest') { for (const f of still) f.y = 0; if (max) { d.p = 'sit'; d.h = see(); } if (beat && n % 5 === 0) for (const f of F) if (f.lie || f.p === 'sleep') K.bit('z1', f.x - 6, f.y + 20, f.z + 2, 12, 1.4); } if (party.ph === 'watch' && beat && n % 7 === 0) for (const f of still.slice(0, 8)) K.bit('heartp', f.x, 24, f.z + 2, 12, 1.2); return true;
  }
  ACT.party = () => start(); ACT.fashion = () => fashion(); ACT.bye = () => { if (party && !party.off) { if (show) { K.stop(); end(); } change('bye'); } }; { const q_ = () => { if (show) { K.stop(); end(); } party = want = null; }; Fun_.quit = q_; } ACT.partyoff = () => { if (party) party.slim = 1; K.draw(); };
  Home.USES.couch = { at: [0, 26], in: [0, 4], s: 14, w: 'is on the couch' };
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }
  { const was = X.things; X.things = T => { was?.(T); if (party && !K.out) for (const f of party.F) if (f.in) Visits.push(T, f, 1001 + f.i); }; }
  // the camera stands in front of the carpet, or of the party
  { const was = X.cam; X.cam = w => { const q = was?.(w); if (q || K.out || S.tab !== 'dog' || K.zoom < .5) return q; if (show) { const p = K.from_('runway', [0, 6]); return { x: p.x, z: p.z, m: Math.max(.95, w.m ?? 1), row: w.row - 6 }; } if (party && !party.off && ['eat', 'dance'].includes(party.ph) && K.busy === 'party') { const m = mid(); return { x: m.x, z: m.z + 8 }; } return q; }; }
  { const was = X.talk; X.talk = b => { const w = was?.(b); if (w !== undefined || !party || party.off || party.slim || X.fest || show || K.out || b || st.words || st.open) return w; return { w: `${N()} has friends over`, small: names(party.F.map(f => f.name)), L: [...(STAND.runway && looks().length > 1 ? [['Fashion show', 'fashion', 1]] : []), ['Say goodbye', 'bye']], x: 'partyoff' }; }; }
  { const was = X.tap; X.tap = i => { if (show) return K.stop(), end(), true; if (party && i > 1000 && i <= 1000 + party.F.length) { const f = party.F[i - 1001]; K.bit('heartp', f.x, 26, f.z + 3, 12, 1.4); Visits.voice(f); party.slim = 0; party.till = K.t - party.t0 + 9; K.say(`This is ${f.name.replace(/^The /, 'the ')}`, 1500); return true; } return was?.(i); }; }
  { const was = X.use; X.use = k => { if (k === 'runway') return fashion(), true; if (k === 'cake') return start(), true; return was?.(k); }; }
  return { fashion, start, looks, quit: () => Fun_.quit(), get show() { return show; }, get party() { return party; }, get on() { return !!(show || party || want); } };
})();
