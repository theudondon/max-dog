// Everything in the house does something (round 22). Tap a big thing and he walks up to it and uses it:
// the bed (he jumps on it), the wardrobe (in, and out again with something on), the fridge (a snack), the kitchen, the bookcase, the desk, the washstand, the toilet, the towels,
// and the small things too: his own bed, the plant, the lamp and the rug. The bath has its own file (bath.js), and what you buy for him is in home.js (USES).
// The first push of your thumb stops it. Every part of an act goes by the time e, so it can stop anywhere.
const Play = window.Play = (() => {
  // by himself (self): the same acts, but quiet, and the camera stays where you had it
  const K = Object.create(Home.kit, { say: { value: (...a) => p?.self || me ? 0 : Home.kit.say(...a) } }), { X, c, d } = K, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), beep = (...q) => S.tab === 'dog' && p?.self !== 1 && MiniGames.api.beep(...q), calm = () => K.calm.matches || S.calm, one = L => L[Math.floor(Math.random() * L.length)];
  const see = () => c.yaw + 3.55, clamp = v => Math.max(0, Math.min(1, v)), ease = f => { f = clamp(f); return f * f * (3 - 2 * f); }, wear_ = s => SHELF.find(q => q[0] === s)[2].filter(q => S.own.includes(s + '-' + q[0])), today = () => S.dn || 0;
  let p = null, loan = null, me = 0, aim = null;
  const at = (a, b) => p.q.n ? World3.from_(p.q, a, b) : { x: p.q.x + a, z: p.q.z + b }, to = o => K.dirH(d, o), once = (k, f) => { if (!p.did[k]) { p.did[k] = 1; f(); } };
  const puff = (n, k, x, y, z, a = 14, s = 1) => { for (let i = 0; i < k; i++) K.bit(Array.isArray(n) ? one(n) : n, x + r(-a, a), y + r(-3, 5), z + r(-3, 6), r(10, 34), s * r(.8, 1.2)); };
  // he jumps from one place to another: f goes from 0 to 1
  const hop = (a, b, f, up, y0 = 0, y1 = 0) => { f = clamp(f); d.x = a.x + (b.x - a.x) * f; d.z = a.z + (b.z - a.z) * f; d.y = y0 + (y1 - y0) * f + Math.sin(f * Math.PI) * up; d.p = 'jump'; d.h = K.dirH(a, b); };
  const joy = (n = 3) => { for (let i = 0; i < n; i++) K.bit('heartp', d.x + r(-8, 8), d.y + r(24, 32), d.z + 3, r(10, 16), 1.5); }, chime = () => [784, 988, 1318].forEach((f, i) => setTimeout(() => beep(f, .14, 'sine', .04), i * 90));

  /* ---------- the big things ---------- */
  // at: where he can stand (right, front of the thing), s: how long, f(e, beat): what he does. beat is true nine times a second
  const FACTS = ['Every dog’s nose print is different, like your fingerprint', 'Puppies are born with their eyes closed', 'Dogs only sweat a little, through their paws. They pant to cool down', 'A dog hears sounds that are too high for you', 'Some dogs learn more than 100 words', 'Chocolate, grapes and onions are not safe for dogs', 'Most grown dogs sleep about half the day'];
  const BIG = {
    bed: { at: q => [[-q.la - 15, 6], [q.la + 15, 6], [0, q.lb + 16]], s: 6.4, f(e) {
      const top = p.q.h, m = at(X.share || 0, 6), T = .58, n = 6, b = e - .5; if (e < .5) return hop(p.back, m, e / .5, 20, 0, top);
      if (b < n * T) {
        const i = Math.floor(b / T), f = b / T - i, up = (calm() ? 5 : [11, 15, 19, 22, 19, 12][i]); once('l' + i, () => { p.dip = K.t; beep(170 + i * 18, .16, 'sine', .06, 360 + i * 40); puff('feather', i > 1 ? 5 : 2, d.x, top + 4, d.z, 16, 1.5); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(8); });
        d.x = m.x + Math.sin(i * 2.1) * 5 * f; d.z = m.z + Math.cos(i * 1.7) * 6 * f; d.y = top + Math.sin(f * Math.PI) * up; d.p = f > .12 && f < .86 ? 'jump' : 'bow'; d.h = see() + (i === 3 ? f * 2 * Math.PI : Math.sin(i * 2.6) * .7);
      } else if (e < 5.85) { once('sit', () => { p.dip = K.t; joy(4); K.say(`${N()} loves your bed`, 2200); }); d.y = top; d.p = b % .7 > .35 ? 'thirsty' : 'sit'; d.h = see(); } else hop(m, p.back, (e - 5.85) / .5, 14, top, 0);
      p.q.dip = Math.max(0, 3.4 - (K.t - (p.dip || 0)) * 15);
    } },
    'f-wardrobe': { at: q => [[0, q.lb + 29]], s: 8, f(e, beat) {
      const m = at(0, 1), IN = 1.05, Q = p.q; Q.open = e < 3.9 ? ease((e - .35) / .45) * (1 - ease((e - 1.55) / .3)) : ease((e - 3.9) / .18) * (1 - ease((e - 5.1) / .5));
      if (e > .35) once('o', () => beep(210, .3, 'triangle', .03, 330)); if (e < .35) { d.p = 'stand'; d.h = to(Q); return; } if (e < IN) { d.p = e % .4 > .2 ? 'bow' : 'stand'; d.h = to(Q); return; }
      if (e < 1.5) return hop(p.back, m, (e - IN) / .42, 13, 0, 11);
      if (e < 4) {
        d.x = m.x; d.z = m.z; d.y = 11; d.p = 'stand'; d.h = to(at(0, -20)); if (e > 1.85) { K.hid = true; once('in', () => beep(120, .1, 'square', .03)); }
        if (e > 2 && e < 3.8) { Q.y = calm() ? 0 : Math.abs(Math.sin(e * 15)) * 1.7; if (beat && p.n % 3 === 0) { const o = at(r(-16, 16), Q.b_ || 12); K.bit(one(['hat-party', 'hat-straw', 'hat-beanie', 'feather', 'spark']), o.x, r(50, 70), o.z, r(20, 44), .8); beep(r(140, 260), .05, 'square', .02); } } else Q.y = 0; if (e > 3.4) once('dress', dress); return;
      }
      Q.y = 0; K.hid = false; once('out', () => { beep(240, .2, 'triangle', .05, 700); const o = at(0, 14); puff(['spark', 'feather'], 8, o.x, 36, o.z, 18, .9); });
      if (e < 4.55) return hop(m, p.back, (e - 4.05) / .5, 16, 11, 0); d.y = 0; Object.assign(d, { x: p.back.x, z: p.back.z });
      if (e < 5.4) { d.p = 'stand'; d.h = see() + (e - 4.55) / .85 * 2 * Math.PI; } else { once('show', () => { chime(); joy(3); puff('spark', 5, d.x, 30, d.z + 3, 18); K.say(p.words, 3200); }); d.p = e < 6.2 ? 'bow' : 'sit'; d.h = see(); }
    } },
    'f-fridge': { at: q => [[0, q.lb + 27]], s: 7.6, f(e, beat) {
      const m = at(0, 2), Q = p.q, none = p.none; Q.open = e < 1.6 ? ease((e - .3) / .45) : e < 3.4 ? .86 + Math.sin(e * 9) * .06 : 1 - ease((e - 3.7) / .4);
      if (e > .3) once('o', () => { beep(330, .12, 'sine', .04, 520); }); if (e < .95) { d.p = e % .4 > .2 ? 'bow' : 'stand'; d.h = to(Q); return; } if (e < 1.4) return hop(p.back, m, (e - .95) / .42, 9, 0, 4);
      if (e < 3) { d.x = m.x; d.z = m.z; d.y = 4 + (calm() ? 0 : Math.abs(Math.sin(e * 11)) * 1.6); d.h = to(at(0, -30)) + Math.sin(e * 8) * .2; d.p = e % .7 > .4 ? 'hungry' : 'stand'; if (beat && p.n % 3 === 0) { const o = at(r(-9, 9), 13); K.bit(one(['t-berry', 't-cuke', 'spark']), o.x, r(16, 32), o.z, r(24, 46), .6); beep(r(260, 420), .04, 'triangle', .025); } return; }
      if (!none) K.carry = e < 6.1 ? p.snack[0] : null; if (e < 3.5) { once('got', () => none || beep(500, .16, 'sine', .05, 900)); return hop(m, p.back, (e - 3) / .45, 10, 4, 0); } d.y = 0; Object.assign(d, { x: p.back.x, z: p.back.z, h: see() });
      if (e > 4.05) once('shut', () => beep(110, .09, 'square', .035)); if (none) { once('no', () => K.say('No more snacks today. Too many are bad for him', 3400)); d.p = e % 1.4 > .9 ? 'thirsty' : 'sit'; return; }
      once('say', () => K.say(`${N()} found ${p.snack[1]}`, 2800)); if (e < 6.1) { d.p = e < 4.4 ? 'sit' : e % .36 > .18 ? 'hungry' : 'sit'; if (e > 4.4 && beat && p.n % 3 === 0) { K.bit('spark', d.x + r(-6, 6), 8, d.z + 5, r(4, 16), .4); beep(r(150, 210), .05, 'square', .025); } } else { once('yum', () => { joy(4); chime(); }); d.p = e % .7 > .35 ? 'thirsty' : 'sit'; }
    } },
    'f-kitchen': { at: q => [[14, q.lb + 14], [-14, q.lb + 14], [0, q.lb + 16]], s: 5.4, f(e, beat) {
      const o = at(p.q.la - 17, 0); if (e < 3.4) { d.h = to(at(p.back.a || 0, -30)) + (e > 1 ? Math.sin(e * 3) * .35 : 0); d.p = e > .3 ? 'jump' : 'stand'; d.y = e > .3 ? 4 : 0; if (e > .4 && beat && p.n % 3 === 0) { K.bit('steam', o.x + r(-7, 7), 32, o.z, 14, 1.2); if (p.n % 6 === 0) beep(r(900, 1300), .04, 'sine', .015); } }
      else { d.y = 0; d.p = e % .7 > .35 ? 'thirsty' : 'sit'; d.h = see(); once('say', () => { beep(620, .1, 'sine', .04, 820); K.say('That smells good, but it’s people food', 2800); }); }
    } },
    'f-books': { at: q => [[0, q.lb + 18]], s: 8.6, f(e, beat) {
      if (e < 1.2) { d.h = to(p.q); d.p = e > .3 && e < 1 ? 'jump' : 'stand'; d.y = e > .3 && e < 1 ? Math.abs(Math.sin(e * 9)) * 8 : 0; if (e > .8) once('b', () => { beep(200, .1, 'triangle', .05, 120); const o = at(0, 10); puff('feather', 3, o.x, 34, o.z, 8, .8); }); return; }
      d.y = 0; K.carry = e < 8 ? 't-book' : null; d.h = see(); d.p = e % 2.6 > 2 ? 'thirsty' : 'sit'; once('say', () => K.say(FACTS[(S.fact = ((S.fact ?? -1) + 1) % FACTS.length)], 6200)); if (beat && p.n % 20 === 0) beep(520, .04, 'triangle', .02, 380); if (e > 8) once('end', () => joy(2));
    } },
    'f-desk': { at: q => [[0, q.lb + 14], [-12, q.lb + 14], [12, q.lb + 14]], s: 6.4, f(e, beat) {
      if (e < 3) { d.h = to(p.q); d.p = e > .3 ? 'jump' : 'stand'; d.y = e > .3 ? 5 + (p.n % 4 > 1 ? 1.5 : 0) : 0; if (e > .5 && beat && p.n % 2 === 0) { const o = at(r(-8, 8), 4); beep(r(700, 1100), .025, 'square', .015); if (p.n % 6 === 0) K.bit('spark', o.x, 34, o.z, 12, .6); } }
      else { d.y = 0; d.h = see(); d.p = 'sit'; K.carry = 't-letter'; once('say', () => { chime(); K.say(`${N()} wrote you a letter`, 3200), window.Emo?.say(d, ['letter', 'heart'], { high: 44, stay: 2.6 }); joy(2); }); }
    } },
    'f-sink': { at: q => [[0, q.lb + 11]], s: 7, f(e, beat) {
      const m = at(0, p.q.lb + 7); p.stool = m; if (e < .35) return hop(p.back, m, e / .35, 9, 0, 9); if (e < 6.6) {
        const t = e - .35; Object.assign(d, { x: m.x, z: m.z, y: 9, h: to(at(0, -20)) }); d.p = 'stand'; if (t < 2.4) { if (t < 2) { const o = at(0, 1); if (beat) K.bit(p.n % 2 ? 'drip1' : 'drip2', o.x + r(-.6, .6), 27, o.z, -20, .22); if (beat && p.n % 2 === 0) { beep(r(500, 900), .03, 'sine', .015); if (t > .7) K.bit('drip3', o.x + r(-8, 8), 27, o.z + 3, r(14, 26), .35); } } if (t > .7) d.p = e % .4 > .2 ? 'bow' : 'stand'; }
        else { once('say', () => { K.say('Who’s that handsome dog?', 2800); beep(440, .16, 'sine', .05, 660); }); d.h += t % 1.6 > .8 ? .22 : -.22; if (t > 4.4) once('hi', () => { const o = at(0, -6); puff('heartp', 3, o.x, 46, o.z + 2, 8, 1.4); }); }
      } else hop(m, p.back, (e - 6.6) / .38, 7, 9, 0);
    } },
    'f-loo': { at: q => [[0, q.lb + 13]], s: 6, f(e, beat) {
      const o = at(0, 3), a = p.back, b = p.off ||= K.near_(at(0, p.q.lb + 34).x, at(0, p.q.lb + 34).z); if (e < 1.5) { d.h = to(p.q); d.p = e % .8 > .3 ? 'hungry' : 'stand'; return; } if (e < 2) { d.p = 'jump'; d.y = 6; d.h = to(p.q); return; }
      once('flush', () => { p.hiss = MiniGames.api.hiss?.(1.7, .05); beep(420, .5, 'sine', .04, 130); }); if (e < 3.4 && beat) K.bit(one(['drip3', 'soap1', 'drip2']), o.x + r(-5, 5), 14, o.z + r(-3, 5), r(18, 40), .5);
      if (e < 2.35) { hop(a, b, (e - 2) / .35, 12, 6, 0); d.h = to(p.q); return; } d.y = 0; Object.assign(d, b); if (e < 3.2) { d.p = 'stand'; d.h = to(p.q) + (p.n % 2 ? .3 : -.3); } else { once('say', () => K.say('That’s not your water bowl!', 2600)); d.h = see(); d.p = e % .7 > .35 ? 'thirsty' : 'sit'; }
    } },
    'f-towels': { at: q => [[0, q.lb + 14]], s: 5, f(e, beat) {
      if (e < .7) { d.h = to(p.q); d.p = 'jump'; d.y = Math.sin(clamp(e / .7) * Math.PI) * 7; return; } d.y = 0; if (e < 3.6) { p.wrap = 1; d.p = Math.floor(e * 3) % 3 === 2 ? 'bow' : 'stand'; d.h = see() + (calm() ? 0 : Math.sin(e * 21) * .42); if (beat) { K.bit(one(['drip2', 'feather', 'drip1']), d.x + r(-14, 14), r(14, 30), d.z + 2, r(14, 34), .5); if (p.n % 2) beep(r(200, 300), .03, 'triangle', .018); } }
      else { p.wrap = 0; once('dry', () => { const w = window.Bath?.dry(); joy(3); K.say(w ? `${N()} is dry again` : 'So soft', 2200); }); d.h = see(); d.p = 'sit'; }
    } },
  };
  // something to wear: what you bought comes round one after the other, and now and then a second thing with it. With nothing bought he borrows a hat
  function dress() {
    const L = ['hat', 'body', 'face', 'neck'].flatMap(s => { const q = wear_(s); return s === 'neck' && q.length < 2 ? [] : q.map(o => [s, o]); }), on = q => S.use[q[0]] === q[1][0] ? 1 : 0; loan = null; X.wear = null;
    if (!L.some(q => q[0] !== 'neck')) { const [k, w] = one([['party', 'a party hat'], ['straw', 'a sun hat'], ['beanie', 'a woolly hat']].filter(q => ATLAS.r['hat-' + q[0]])); loan = { till: K.t + 90 }; X.wear = { hat: k }; Home.suit(); p.words = `${N()} found ${w}. He’s just borrowing it`; return; }
    let i = S.ward ?? -1, q; do { i = (i + 1) % L.length; q = L[i]; } while (on(q) && L.length > 1 && i !== (S.ward ?? -1)); S.ward = i; const u = { ...S.use, hat: '', face: '', body: '' }; u[q[0]] = q[1][0]; const more = L.filter(o => o[0] !== q[0] && o[0] !== 'neck'), m = more.length && Math.random() < .45 ? one(more) : null; if (m) u[m[0]] = m[1][0]; S.use = u; K.suit(); save(); X.did?.('wear');
    p.words = `${N()} picked: ${[q, m].filter(Boolean).map((o, j) => j ? o[1][1].toLowerCase() : o[1][1]).join(' and ')}`;
  }
  const SNACKS = [['t-carrot', 'a carrot'], ['t-apple', 'a bit of apple'], ['t-cuke', 'a slice of cucumber'], ['t-berry', 'some blueberries']], DAY = 3;

  /* ---------- the small things ---------- */
  const SMALL = {
    bed: { s: 6.6, spot: () => { const b = K.bed_(); return K.near_(b.x + 26, b.z + 18); }, q: () => K.bed_(), f(e, beat) {
      const m = p.q, top = K.bedTop; if (e < .4) return hop(p.back, m, e / .4, 10, 0, top); Object.assign(d, { x: m.x, z: m.z, y: top }); if (e < 2) { d.p = p.n % 2 ? 'walk1' : 'walk2'; d.h = see() + (e - .4) * 5.9; if (beat && p.n % 3 === 0) beep(180, .03, 'triangle', .02); return; }
      if (e < 5) { K.gait = ['sleep']; d.p = 'sleep'; d.h = 1.9 + c.yaw; if (beat && p.n % 8 === 0) K.bit('z1', d.x - 6, top + 20, d.z + 2, 12, 1.4); once('say', () => K.say('Round and round, then flop!', 2000)); return; } K.gait = null; if (e < 6.1) { d.p = 'bow'; d.h = see(); once('up', () => beep(300, .3, 'sine', .04, 480)); return; } hop(m, p.back, (e - 6.1) / .4, 8, top, 0);
    } },
    plant: { s: 4.6, spot: () => K.side_('plant'), q: () => { const [x, z] = K.put_('plant'); return { x, z }; }, f(e, beat) {
      if (e < 1.8) { d.h = to(p.q); d.p = e % .5 > .25 ? 'hungry' : 'stand'; if (beat && p.n % 3 === 0) beep(r(500, 700), .03, 'sine', .015); return; } if (e < 2.4) { d.p = 'thirsty'; d.h = see() + .4; d.y = 0; return; }
      once('a', () => { beep(700, .22, 'sawtooth', .04, 160); K.say('Achoo!', 1800); for (let i = 0; i < 9; i++) K.bit(i % 3 ? 'leafbit' : 'feather', p.q.x + r(-10, 10), r(26, 44), p.q.z + 3, r(4, 26), r(.8, 1.4)); }); if (e < 2.8) { d.p = 'bow'; d.y = 2; d.h = see(); } else { d.y = 0; d.p = 'sit'; d.h = see() + (e < 3.4 ? p.n % 2 ? .3 : -.3 : 0); }
    } },
    lamp: { s: 4.4, spot: () => K.side_('lamp'), q: () => { const [x, z] = K.put_('lamp'); return { x, z }; }, f(e, beat) {
      if (e < 1.6) { d.h = to(p.q); d.p = 'jump'; d.y = Math.abs(Math.sin(e * 6)) * 9; if (beat && p.n % 4 === 0) { beep(p.n % 8 ? 900 : 700, .03, 'square', .02); puff('spark', 2, p.q.x, 36, p.q.z + 4, 7, .6); } return; } d.y = 0; d.p = e % .8 > .4 ? 'thirsty' : 'sit'; d.h = see(); once('say', () => { joy(2); K.say('He likes sitting in the light', 2400); });
    } },
    rug: { s: 5, spot: () => { const [x, z] = K.rugAt(); return K.near_(x, z); }, q: () => ({ x: d.x, z: d.z }), f(e, beat) {
      if (e < .5) { d.p = 'bow'; d.h = see(); return; } if (e < 3.7) { K.gait = ['sleep']; d.p = 'sleep'; d.y = calm() ? 0 : Math.abs(Math.sin(e * 5)) * 2.5; d.h = see() + Math.floor((e - .5) / .27) * Math.PI / 4; d.x = p.back.x + Math.sin(e * 2.4) * 9; if (beat && p.n % 4 === 0) { K.bit('feather', d.x + r(-12, 12), 8, d.z + 3, r(8, 20), .7); beep(r(240, 340), .05, 'triangle', .025); } once('say', () => K.say('Roll, roll, roll', 2000)); return; } K.gait = null; once('end', () => joy(3)); d.y = 0; d.p = 'sit'; d.h = see();
    } },
  };

  // only by himself: a real nap on his bed, a nap on the spot, and a round with his toy
  const nap_ = (e, beat, y) => { K.gait = ['sleep']; d.p = 'sleep'; d.h = 1.9 + c.yaw; d.y = y; if (beat && p.n % 9 === 0) K.bit('z1', d.x - 6, y + 20, d.z + 2, 12, 1.4); }, turn_ = (e, beat) => { d.p = p.n % 2 ? 'walk1' : 'walk2'; d.h = see() + e * 5.9; };
  const ALONE = {
    doze: { s: 24, spot: () => SMALL.bed.spot(), q: () => K.bed_(), f(e, beat) { const m = p.q, top = K.bedTop; if (e < .4) return hop(p.back, m, e / .4, 10, 0, top); Object.assign(d, { x: m.x, z: m.z, y: top }); if (e < 2) return turn_(e, beat); if (e < 22.4) return nap_(e, beat, top); K.gait = null; if (e < 23.5) { d.p = 'bow'; d.h = see(); return; } hop(m, p.back, (e - 23.5) / .4, 8, top, 0); } },
    lie: { s: 18, spot: () => K.near_(d.x + r(-30, 30), d.z + r(-24, 24)), q: () => ({ x: d.x, z: d.z }), f(e, beat) { if (e < 1.4) return turn_(e, beat); if (e < 16.6) return nap_(e, beat, 0); K.gait = null; d.p = 'bow'; d.h = see(); } },
    toy: { s: 9, spot: () => { const b = K.ball; return K.near_(b.x + (d.x < b.x ? -12 : 12), b.z); }, q: () => ({ x: K.ball.x, z: K.ball.z }), f(e, beat) {
      const b = K.ball, L = p.L ||= (() => { const o = p.back, s = Math.random() < .5 ? 1 : -1, L = [{ x: o.x, z: o.z }]; for (let i = 1; i <= 10; i++) { const a = i / 10 * 6.283 * s, q = K.near_(o.x + Math.sin(a) * 26, o.z + (1 - Math.cos(a)) * 20), w = L.at(-1); if (Math.hypot(q.x - w.x, q.z - w.z) > 3 && K.roomWay(w, q, 1)) L.push(q); } return L; })();
      if (e < 1) { d.p = e % .4 > .2 ? 'bow' : 'stand'; d.h = to(p.q); d.y = 0; return; } b.y = 7; if (e < 2.2) { d.p = 'stand'; d.h = to(p.q) + Math.sin(e * 24) * .4; }
      else if (e < 7 && L.length > 2) { const g = (e - 2.2) / 4.8 * (L.length - 1), i = Math.min(L.length - 2, Math.floor(g)), f = g - i, a = L[i], q = L[i + 1]; d.x = a.x + (q.x - a.x) * f; d.z = a.z + (q.z - a.z) * f; d.h += Math.atan2(Math.sin(K.dirH(a, q) - d.h), Math.cos(K.dirH(a, q) - d.h)) * .2; d.p = p.n % 2 ? 'walk1' : 'walk2'; d.y = calm() ? 0 : Math.abs(Math.sin(e * 8)) * 2; }
      else { d.y = 0; d.p = e % .8 > .4 ? 'bow' : 'sit'; d.h = see(); if (e > 7.6) { b.y = Math.max(0, 7 - (e - 7.6) * 40); once('d', () => joy(2)); } } b.x = d.x + Math.sin(d.h) * 11; b.z = d.z - Math.cos(d.h) * 11;
    }, off() { const b = K.ball, q = K.near_(b.x, b.z); b.x = q.x; b.z = q.z; b.y = 0; } },
  };

  /* ---------- start, stop, every moment ---------- */
  const ok = () => S.tab === 'dog' && S.setup && !K.out && K.mode === 'room' && K.place === 'home' && !K.held && !K.fly && !carer() && !(S.away && parent()) && !Edit.on && !Walk.on && !Walk.room && !Tour_() && (!window.Fun?.on || Fun.party && !Fun.show && !Fun.party.off && !X.fest) && !window.Bath?.on && !X.map;
  function go_to(way, start, k, q) { K.stop(); aim = { k, q }; if (!me) { K.st.open = false; K.st.step = 'free'; K.st.words = null; K.knows('things'); } K.idleAt = K.t + 60; K.go_([way], () => { if (K.busy !== 'playgo') return; start(); }, me ? 62 : 112); K.busy = 'playgo'; K.draw(); }
  function begin(A, q, back) {
    p = { A, q, aim, self: me, back: { ...back }, t0: K.t, n: -1, did: {}, z: K.zoom }; K.busy = 'play'; if (me) { if (q.n === 'f-fridge') { if (me === 2) p.snack = one(SNACKS); else p.none = 1; } return K.draw(); } if (K.zoom < 1.12 && K.deep) p.zoomed = 1;
    // you see the front of the thing: the camera turns when it looks away from you
    if (q.n && K.deep && !K.above) { const o = World3.from_({ x: 0, z: 0, t: q.t }, 0, 1), yaw = Math.atan2(-o.x, o.z), g = Math.atan2(Math.sin(c.yaw - yaw), Math.cos(c.yaw - yaw)); if (Math.abs(g) > 1) K.face_(yaw + Math.sign(g) * .45); }
    if (q.n === 'f-fridge') { const s = S.snack?.d === today() ? S.snack : { d: today(), n: 0 }; p.none = s.n >= DAY; if (!p.none) { p.snack = SNACKS[((S.snk = (S.snk ?? -1) + 1)) % SNACKS.length]; S.snack = { d: s.d, n: s.n + 1 }; save(); } } X.did?.('use'); K.draw();
  }
  const cant = () => me ? 0 : K.say(`Something’s in the way. Move it so ${N()} can get there`, 2400);
  function big(q) {
    const A = BIG[q.n]; if (!A) return false; mineNow(); if (p || K.busy === 'playgo') return true; if (K.asleep()) return K.say(`${N()} is asleep`, 1800), true; if (!ok()) return true;
    for (const [a, b] of A.at(q)) { const o = World3.from_(q, a, b), n = K.near_(o.x, o.z); if (Math.hypot(n.x - o.x, n.z - o.z) < 14 && (Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) return go_to(n, () => begin(A, q, { ...n, a }), q.n, q), true; } cant(); return true;
  }
  function small(k) { const A = SMALL[k]; mineNow(); if (p || K.busy === 'playgo') return true; if (K.asleep()) return K.say(`${N()} is asleep`, 1800), true; if (!ok()) return true; const n = A.spot(); if (!(Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) return cant(), true; go_to(n, () => begin(A, A.q(), n), 's-' + k, A.q()); return true; }
  // you want something else: what he did by himself is over at once
  function mineNow() { if (!me) return; if (p) end(true); else if (K.busy === 'playgo') K.stop(); me = 0; }
  // a thing in the house, chosen by himself. Not the wardrobe: he does not change what you gave him to wear
  let lately = [];
  function self(nap) {
    if (p || K.busy === 'playgo' || !ok() || window.Fun?.on) return false; me = 1; const L = [...World3.kit.filter(q => BIG[q.n] && !['f-wardrobe', 'f-loo'].includes(q.n)).map(q => [q.n, q]), ...['plant', 'lamp', 'rug'].filter(k => !S.hide?.[k] && (k === 'rug' || STAND[k])).map(k => [k]), ...(K.ball.n && !K.held ? [['toy'], ['toy']] : [])].filter(a => !lately.includes(a[0])).sort(() => Math.random() - .5);
    for (const [k, q] of nap ? [['doze'], ['lie']] : [...L.slice(0, 6), ['doze'], ['lie']]) {
      const A = q ? BIG[k] : ALONE[k] || SMALL[k]; let to = null; if (q) { for (const [a, b] of A.at(q)) { const o = World3.from_(q, a, b), n = K.near_(o.x, o.z); if (Math.hypot(n.x - o.x, n.z - o.z) < 14 && (Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) { to = { ...n, a }; break; } } } else { const n = A.spot(); if (n && (Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) to = n; }
      if (!to) continue; lately = [...lately, k].slice(-4); go_to(to, () => begin(A, q || A.q(), to), q ? q.n : ALONE[k] ? k : 's-' + k, q || A.q()); return true;
    } me = 0; return false;
  }
  // with a friend who is on a visit (share.js): like by himself, but you hear it
  function along(k) { if (p || K.busy === 'playgo' || !ok()) return false; const q = k[1] === '-' && k[0] === 's' ? null : World3.kit.filter(o => o.n === k).sort((a, b) => Math.hypot(a.x - d.x, a.z - d.z) - Math.hypot(b.x - d.x, b.z - d.z))[0]; if (k[0] === 's' && k[1] === '-') { const n = k.slice(2), A = SMALL[n], w = A?.spot(); if (!w || !(Math.hypot(w.x - d.x, w.z - d.z) < 6 || K.roomWay(d, w, 1))) return false; me = 2; go_to(w, () => begin(A, A.q(), w), k, A.q()); return true; }
    const A = q && BIG[k]; if (!A) return false; for (const [a, b] of A.at(q)) { const o = World3.from_(q, a, b), n = K.near_(o.x, o.z); if (Math.hypot(n.x - o.x, n.z - o.z) < 14 && (Math.hypot(n.x - d.x, n.z - d.z) < 6 || K.roomWay(d, n, 1))) { me = 2; go_to(n, () => begin(A, q, { ...n, a }), k, q); return true; } } return false; }
  function end(stopped) {
    const q = p; q.A.off?.(); p = null; me = 0; q.hiss?.(); if (q.q.n) { q.q.open = q.q.dip = 0; if (!K.held) q.q.y = 0; } if (q.zoomed) K.zoom = q.z; if (!stopped || K.busy === 'play') { K.stop(); K.idleAt = K.t + (q.self ? r(2.5, 6) : r(6, 10)); } K.hid = false; K.gait = K.carry = null; d.y = 0;
    const o = q.off || q.back; if (!K.out && !K.asleep() && !K.roomFree(d.x, d.z)) Object.assign(d, K.near_(o.x, o.z)); if (!stopped) { d.p = 'sit'; d.h = see(); } K.dirty(); K.draw();
  }
  function tick() {
    if (loan && (K.t > loan.till || S.tab !== 'dog' || window.Fun?.on || !X.wear)) { if (!window.Fun?.on) { X.wear = null; Home.suit(); } loan = null; } bathroom(); if (me && !p && K.busy !== 'playgo') me = 0; if (!p) return false;
    if (K.busy !== 'play' || K.stick || K.out || K.held || S.tab !== 'dog' || p.q.n && !World3.kit.includes(p.q)) return end(true), true;
    const e = K.t - p.t0, n = Math.floor(e * 9), beat = n !== p.n; p.n = n; if (e >= p.A.s) return end(), true; if (p.zoomed && K.zoom < 1.12) K.zoom = Math.min(1.12, K.zoom + .012); p.A.f(e, beat); return true;
  }

  /* ---------- the new bathroom in a house that was already built ---------- */
  // once: the washstand, the toilet and the towels come along a free wall. Is there no room, then they are yours for nothing in Edit
  function bathroom() {
    if (S.bath2 || !S.setup || S.tab !== 'dog' || K.mode !== 'room' || Edit.on || K.held || K.busy || K.way || p) return; S.bath2 = 1; const L = S.house; if (!L || !L.some(q => q.g)) return save();
    World3.rooms.forEach((o, i) => { if (o.k !== 'bath' || !L[i]?.g) return; for (const n of ['f-sink', 'f-loo', 'f-towels']) {
      if (World3.kit.some(q => q.r === i && q.n === n)) continue; let put = null; for (const t of [0, 3, 1]) { const q = World3.piece(n, 0, 0, t), P = []; if (t) for (let z = o.z1 + q.b + 4; z < o.z2 - q.b - 4; z += 6) P.push([t === 3 ? o.x1 + q.a + 1.5 : o.x2 - q.a - 1.5, z]); else for (let x = o.x1 + q.a + 5; x < o.x2 - q.a - 5; x += 6) P.push([x, o.z1 + q.b + 1.5]); const g = P.find(a => K.kitFits(q, ...a)); if (g) { put = { ...q, x: g[0], z: g[1], r: i }; break; } }
      if (put) { World3.kit.push(put); K.keepKit(put); } else S.stock = { ...S.stock, ['fu-' + n]: (S.stock?.['fu-' + n] || 0) + 1 };
    } }); save(); K.dirty();
  }

  /* ---------- into the picture ---------- */
  { const was = X.tick; X.tick = dt => { const v = was?.(dt); return tick(dt) || v; }; }
  { const was = X.things; X.things = T => { was?.(T); if (!p || K.out) return; if (p.stool) T.push({ n: 'k-stool', k: 'k-stool', x: p.stool.x, z: p.stool.z, a: (p.q.t & 3) * Math.PI / 2, y: 0, id: 0, solid: 1, shade: 8 }); if (p.wrap) T.push({ n: 'wrap', x: d.x, z: d.z, y: 7 + (p.n % 2), front: 6, flip: p.n & 1, shade: 0, solid: 1, star: 1 }); }; }
  // the mirror: who stands in front of it sees himself
  { const was = X.faces; X.faces = F => { was?.(F); if (K.out || K.above) return; for (const q of World3.kit) { if (q.n !== 'f-sink' || q.y) continue; const c_ = Math.cos(q.t * Math.PI / 2), s_ = Math.sin(q.t * Math.PI / 2), dx = d.x - q.x, dz = d.z - q.z, a = dx * c_ + dz * s_, b = -dx * s_ + dz * c_; if (b < 0 || b > 70) continue; const f = .86 / (1 + b * .008), x = a * f * .5, k = Math.sin(d.h - q.t * Math.PI / 2), P = ['stand', 'sit', 'jump', 'bow', 'thirsty', 'walk1', 'walk2'].includes(d.p) ? d.p : 'sit', n = ['w-' + P + (Math.abs(k) > .5 ? '-front3' : '-front'), 'w-sit-front'].find(o => ATLAS.r[o]), R = ATLAS.r[n], w = R[2] * f, h = R[3] * f; if (Math.abs(x) > 11 - w / 2 + 2) continue; const y = Math.max(29, 27 + d.y * .6), o = World3.from_(q, x - w / 2, -6.8); F.push({ n, o: [o.x, y, o.z], u: [c_ * w, 0, s_ * w], v: [0, h, 0], peek: 0, thing: 1, bias: -.6, id: 400 + q.no }); } }; }
  { const was = X.tap; X.tap = (i, o) => { if (S.tab === 'dog') mineNow(); if (p && S.tab === 'dog') return true; if (S.tab === 'dog' && ok()) { if (i >= 400 && i < 900) { const q = World3.kit[i - 400]; if (q && BIG[q.n]) return big(q); } const k = { 5: 'bed', 16: 'plant', 38: 'lamp' }[i]; if (k) return small(k); if (!i && o && !['toys', 'care'].includes(K.st.step) && !K.st.open && K.onRug(K.E.ground(o.x, o.y))) return was?.(i) || small('rug'); } return was?.(i); }; }
  const mine = () => !me && (p || K.busy === 'playgo'); { const was = X.talk; X.talk = v => mine() ? null : was?.(v); } { const was = X.goal; X.goal = () => mine() ? null : was?.(); } { const was = X.quiet; X.quiet = () => !!was?.() || !!mine(); }
  return { big: n => { const q = World3.kit.find(o => o.n === n); return q && big(q); }, small, self, along, get aim() { return aim; }, get slept() { return ['doze', 'lie'].includes(lately.at(-1)); }, get self_() { return me; }, get on() { return p; }, get loan() { return loan; }, BIG, SMALL };
})();
