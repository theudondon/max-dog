// Round 2 of the wild friends (design/wild, 28 Dec 2026). It stands in for app/wild.js of round 33 and keeps its names, so it can go into the app.
// New: several dogs in one place. Dogs talk in short sentences, with Max and with each other (quests.js has every word). Several quests in one place, also for two or three dogs.
// Wild animals and people do not talk: they show small pictures over their heads (emo.js). They like it calm. Run at them and they go. Stand still and they stay.
// Saved: S.adv.pals = { sunny: 1 ... }, S.adv.wild = { fox: 1 ... }, S.adv.wq = { duck4: 1 ... }
const Wild = window.Wild = (() => {
  // ---- pictures, for the sheet (home.js asks)
  const LOGBOX = [60, 24, 24];
  const things_ = () => {
    const g = (n, rows, C) => [n + '-front', Make.grid(rows, C)], D = { r: '#e0433f', R: '#a82c32', p: '#ff8a80', w: '#ffffff', s: '#cfd9e0', S: '#9fb0bc', b: '#7fc4e0', B: '#4b94b8', g: '#6fae3c', G: '#3f7a30', n: '#8d5a34', N: '#5e3a22', t: '#c98f56', y: '#ffd35a', o: '#f08a3c', k: '#26313a', l: '#ffd9e4', L: '#f49ab8' };
    const L = [
      g('wd-feather', ['......ww', '.....wsw', '....wssw', '...wssw.', '..wssS..', '..wsS...', '.wsS....', '.wS.....', '.y......', 'y.......'], D),
      g('wd-bottle', ['..........bb.', '.bbbbbbbbbbbr', 'bwwwwwbbbbbrr', 'bbbbyyybbbbrr', 'BBBByyyBBBBr.', '.BBBBBBBBB...'], D),
      g('wd-can', ['.ssssss.', 'sSSSSSSs', 'rwwrrrrR', 'rwrrrrrR', 'rrwwwwrR', 'rrrrrrrR', 'rrrrrrRR', '.SSSSSS.'], D),
      g('wd-bag', ['.w......w..', '.ww....ww..', '..wwwwww...', '.wwwwwwwws.', 'wwwggggwwss', 'wwwgwwgwwss', 'wwwggggwsss', 'wwwwwwwwsss', '.wwwwwsssS.'], D),
      g('wd-shoe', ['...nnn......', '...ntn......', '...nnnn.....', '..nnntnn....', '..nnnntnnnn.', '.nnnnnnnnnnn', '.nnnnnnnnnnN', 'kkkkkkkkkkkk'], D),
      g('wd-stick', ['...........gg', '....n....ntg.', '.....n..nn...', '....nnnnn....', '..nnnNN......', 'ttNN.........'], D),
      g('wd-mitten', ['..rrrr..', '.rprrrr.', '.rprrrr.', '.rrrrrrr', 'rrrrrrRr', 'rrrrrrR.', '.rrrrRR.', '.wwwwww.', '.sswwss.', '.wwwwww.'], D),
      g('wd-leaf', ['....r....', '.r.rrr.r.', '.rrrrrrr.', 'rrrrprrrr', '.rrrprrR.', '..rrprR..', '.rrrprRR.', '...rpR...', '....n....', '....n....'], D),
      g('wd-lily', ['.....l.....', '..l.lLl.l..', '..lLlLlLl..', '.lLLlylLLl.', '..LLyyyLL..', 'gggLLyLLggg', '.gggggggGG.', '...GGGGG...'], D),
      ['wd-hole', Make.grid(['....nnnnnnnnnnn....', '..nnNNNNNNNNNNNnn..', '.nNkkkkkkkkkkkkkNn.', 'nNkkkkkkkkkkkkkkkNn', 'nNkkkkkkkkkkkkkkkNn', 'gnNkkkkkkkkkkkkkNng', '.gnnnkkkkkkkkknnng.', '..ggGnnnnnnnnnGgg..'], D)],
    ];
    // the hollow log: slices from the floor up, open at its left end. The bark, the rings at the open end, and moss on top
    const [w, dd, h] = LOGBOX, bark = ['#4d2f1f', '#63402a', '#7a5135', '#8f6242'].map(q => Make.C(q)), wood = ['#c98f56', '#e2b57c', '#f0cf9a'].map(q => Make.C(q)), dark = ['#2a1b14', '#3a261a'].map(q => Make.C(q)), moss = ['#4f8a34', '#6fae3c', '#93c653'].map(q => Make.C(q)), hash = (a, b) => { const q = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return q - Math.floor(q); };
    const at = (u, v, l) => { const y = v - (dd - 1) / 2, z = l - (h - 1) / 2, r = Math.hypot(y, z), a = Math.round(Math.atan2(z, y) * 8), end = hash(a, 3) * 2.2, m = z > 5 && hash(u >> 2, a >> 1) > .38 + Math.abs(u - 34) * .008; if (u < end || r > (m ? 12.2 : 11.5)) return null; if (u < 40 && r < 9) return null; if (u < end + 2 && r > 8.4) return wood[r > 10.4 ? 0 : r > 9.4 ? 2 : 1]; if (u > w - 3 && r < 10.4) return wood[Math.floor(r) % 3]; if (r < 9.9) return dark[u > 12 ? 0 : 1]; return m && u > 5 ? moss[Math.min(2, Math.floor(hash(u, a) * 1.4 + (z > 9 ? 1.4 : .4)))] : bark[Math.max(0, Math.min(3, Math.floor(hash(u >> 1, a) * 2 + (z + 11) / 11)))]; };
    const cols = Math.floor(512 / w); L.push(['wd-log', Make.pic(w * cols, dd * Math.ceil(h / cols), (x, y) => { const l = Math.floor(y / dd) * cols + Math.floor(x / w); return l < h ? at(x % w, y % dd, l) : null; }), [w, dd, h, cols]]); return L;
  };
  const pics = () => [...LANDS7.pics(), ...pics0_()], pics0_ = () => Object.entries(WILDPICS).map(([n, [w, m, s]]) => { ATLAS.mid[n] = m; const L = [...s]; return [n, { w, h: L.length / w, d: L.map(q => { const i = q === ' ' ? -1 : WILDA.indexOf(q), k = WILDC[i]; return k ? [parseInt(k.slice(0, 2), 16), parseInt(k.slice(2, 4), 16), parseInt(k.slice(4), 16), 255] : null; }) }]; }).concat(things_(), typeof MOODPICS === 'undefined' ? [] : MOODPICS.app());

  const K = Home.kit, { X, d, c, st } = K, { say } = Emo, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z), to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), A = () => S.adv || {}, winter = () => Season.now().startsWith('winter');
  const beep = (f, l, type = 'triangle', v = .04, end) => S.tab === 'dog' && S.sound !== false && MiniGames.api.beep(f, l, type, v, end), many = (n, gap, f) => { for (let i = 0; i < n; i++) K.later(i * gap, f); };
  const peep = () => many(3, 130, () => beep(1500, .07, 'sine', .035, 1900)), quack = () => many(2, 170, () => beep(330, .1, 'sawtooth', .025, 240)), woof = a => many(2, 180, () => beep(a.o.woof, .09, 'square', .03, a.o.woof * .6));
  const hearts = (a, n = 5) => { for (let i = 0; i < n; i++) K.later(i * 110, () => { K.bit('heartp', a.x + r(-12, 12), r(18, 30), a.z + 4, r(11, 19), 1.7); K.dirty(); }); }, drops = (a, n = 6) => { for (let i = 0; i < n; i++) K.bit('pour-w', a.x + r(-9, 9), r(2, 5), a.z + r(-2, 5), r(16, 32), .5); };

  /* ---------- who lives where ---------- */
  const PLACE = { pond: { x: -1240, z: -1210, pals: ['sunny', 'poppy', 'biscuit'] }, forest: { x: -1500, z: 60, pals: ['scout', 'noodle', 'hazel'], wild: 'fox' }, lake: { x: 0, z: 1600, pals: ['captain'], wild: 'otter' }, market: { x: 30, z: -1400, pals: ['frost'] }, meadow: { x: -1340, z: 1240, pals: [], wild: 'deer' } }, IN = 500, OUT = 660; for (const k in LANDS7.PLACE) PLACE[k] = { ...PLACE[k], ...LANDS7.PLACE[k] };
  // at: where the dog waits for you. high: how high over the feet the pictures come. woof: how deep the voice is
  const LOG = World3.LOG, BIN = World3.BIN;
  const PALS = {
    sunny: { n: 'Sunny', b: 'Golden Retriever', pre: 'gold-', at: [-1182, -1160], high: 40, woof: 260, swims: 1, likes: [['duckling', 'heart'], ['happy'], ['ball']] },
    poppy: { n: 'Poppy', b: 'Poodle', pre: 'po-', at: [-1250, -1150], high: 42, woof: 310, swims: 1, likes: [['drop', 'heart'], ['happy'], ['star']] },
    biscuit: { n: 'Biscuit', b: 'Cocker Spaniel', pre: 'cs-', at: [-1284, -1152], high: 32, woof: 350, swims: 1, likes: [['ball'], ['laugh'], ['bone', 'heart']] },
    scout: { n: 'Scout', b: 'Beagle', pre: 'bg-', at: [-1600, 46], high: 33, woof: 330, likes: [['nose'], ['shroom'], ['happy']] },
    noodle: { n: 'Noodle', b: 'Dachshund', pre: 'ds-', at: [LOG.x - 60, LOG.z + 16], high: 27, woof: 400, likes: [['nose', 'heart'], ['bone'], ['laugh']] },
    hazel: { n: 'Hazel', b: 'Bloodhound', pre: 'bh-', at: [LOG.x - 52, LOG.z + 14], high: 42, woof: 170, likes: [['nose'], ['zz'], ['happy']] },
    captain: { n: 'Captain', b: 'Newfoundland', pre: 'nf-', at: [-34, 1566], high: 40, woof: 150, swims: 1, likes: [['drop', 'heart'], ['ball'], ['happy']] },
    frost: { n: 'Frost', b: 'Husky', pre: 'hk-', at: [66, -1386], high: 38, woof: 290, likes: [['flake'], ['laugh'], ['letter']] },
  }; Object.defineProperties(PALS, Object.getOwnPropertyDescriptors(LANDS7.PALS)); Object.assign(WILDQ.CHAT, LANDS7.CHAT);
  const WILDS = {
    fox: { pre: 'fox-', see: 200, go: 118, v: 190, keep: 74, high: 30, spots: [[-1436, -58], [-1560, -70], [-1420, 150], [-1590, 130]] },
    deer: { pre: 'deer-', see: 250, go: 135, v: 230, keep: 96, high: 48, spots: [[-1296, 1128], [-1400, 1090], [-1220, 1240], [-1450, 1260]] },
    otter: { pre: 'otter-', see: 190, go: 105, v: 78, keep: 60, high: 20, wet: 1, spots: [[-6, 1668], [84, 1690], [-120, 1660], [150, 1610]] },
  };

  // dogs: everybody of this place (and a visitor). Q: the quest that runs. box: what is said now
  let place = null, dogs = [], wild = null, byes = [], Q = null, D = null, F = null, C = null, box = null, fast = 0, still = 0, lx = d.x, lz = d.z, hello = 0, edge = 0, calmTill = 0, chatAt = 0, chatN = 0, frog_ = null, came = false;
  const dog = k => dogs.find(a => a.k === k) || null, done = k => !!A().wq?.[k];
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
  const stand = a => { a.p = 'stand'; a.y = 0; }, has = (a, p) => !!ATLAS.r[a.o.pre + p + '-front'], sits = a => has(a, 'sit'), rest = a => { a.y = 0; a.p = sits(a) && !wet(a) ? 'sit' : 'stand'; }, wet = a => World3.water(a.x, a.z), hop = (a, n) => { a.hop = K.t; a.hops = n; };

  /* ---------- who they look at ---------- */
  // Everybody looks at the one who speaks, and the one who speaks looks at the one it talks to. In between they look at each other and at Max, now here, now there.
  // Max does the same as soon as he stands still. So a step back never leaves somebody looking at nothing
  const me = { k: 'max' }, on_ = q => q === d || dogs.includes(q);
  function eyes(a) {
    const s = a === me ? d : a, b = box && !box.card ? box : null; if (b && dist(b.who, s) < 340) { if (b.who !== s) return b.who; if (b.to && b.to !== s) return b.to; }
    if (F && dist(F, s) < 170) return F; if (Q?.calm && wild) return wild; if (P_ && !P_.L.includes(s) && dist(P_.L[0], s) < 260) return P_.L[(K.t / 1.6 | 0) % 2];
    if (Q && a !== me) return d; const near_ = q => q !== s && q.ph !== 'log' && q.p !== 'sleep' && dist(q, s) < 170;
    if (!a.gz || K.t > a.gt || !on_(a.gz) || !near_(a.gz)) { const L = [d, ...dogs].filter(near_); a.gt = K.t + r(2.4, 5.2); a.gz = one(L.length > 1 ? L.filter(q => q !== a.gz) : L) || null; } return a.gz || (a === me ? null : d);
  }
  /* ---------- two friends play ---------- */
  // P_: { L: the two, gen, wait }. They bow, run after each other, hop. It goes on while Max walks about near them. A word, a quest or a long way off ends it
  let P_ = null, playAt = 0; const face2 = (a, b, dt) => { look(a, b, dt); look(b, a, dt); }, put = (a, p, y = 0) => { if (a === d) { if (idle() && !X.swim && still > .3) { d.p = p === 'stand' ? 'sit' : p; K.dirty(); } } else { a.p = has(a, p) ? p : 'stand'; a.y = y; } };
  const for_ = (n, f) => { let t = 0; return dt => { t += dt; f?.(Math.min(1, t / n), dt); return t >= n; }; };
  function* frolic(a, b) {
    const M = b === d, C_ = () => M ? d : P_.c; if (!M) { const c0 = P_.c, x = a.x < b.x ? 1 : -1; yield for_(1.1, (u, dt) => { const p = walk(a, { x: c0.x - 16 * x, z: c0.z }, 110, dt), q = walk(b, { x: c0.x + 16 * x, z: c0.z }, 110, dt); if (p) look(a, b, dt); if (q) look(b, a, dt); }); }
    else yield for_(.9, (u, dt) => { if (dist(a, d) > 36 || dist(a, d) < 24) { const w = Math.atan2(a.x - d.x, a.z - d.z); walk(a, World3.near(d.x + Math.sin(w) * 30, d.z + Math.cos(w) * 30), 110, dt); } else { stand(a); look(a, d, dt); } });
    put(a, 'bow'); woof(a); yield for_(.8, (u, dt) => M ? look(a, d, dt) : face2(a, b, dt)); if (M) put(d, 'bow'); else { put(a, 'stand'); put(b, 'bow'); woof(b); } yield for_(.7, (u, dt) => M ? look(a, d, dt) : face2(a, b, dt)); put(b, 'stand'); put(a, 'stand');
    const w0 = Math.atan2(a.x - C_().x, a.z - C_().z), way = Math.random() < .5 ? 1 : -1, R_ = M ? 46 : 40; yield for_(M ? 2.6 : 3.4, (u, dt) => { const c = C_(), g = w0 + way * u * (M ? 7 : 9), at = w => ({ x: c.x + Math.sin(w) * R_, z: c.z + Math.cos(w) * R_ * .8 }); walk(a, at(g + way * .7), 175, dt); if (!M) walk(b, at(g - way * .8), 172, dt); if (Math.random() < dt * 3) K.bit('puff2', a.x, 2, a.z, 10, .5); });
    stand(a); if (!M) stand(b); yield for_(.3, (u, dt) => M ? look(a, d, dt) : face2(a, b, dt)); for (let i = 0; i < 2; i++) yield for_(.34, (u, dt) => { const y = Math.sin(u * Math.PI) * 7; if (!M) { b.y = i ? y : 0; face2(a, b, dt); } else look(a, d, dt); a.y = i && !M ? 0 : y; }); a.y = 0; if (!M) b.y = 0;
    hearts({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }, 3); put(a, 'bow'); yield for_(.6); put(a, 'sit'); if (!M) put(b, 'sit'); yield for_(.8, (u, dt) => M ? look(a, d, dt) : face2(a, b, dt));
  }
  function frolicEnd(wait) { if (!P_) return; for (const a of P_.L) if (a !== d) { a.fun = 0; a.y = 0; if (a.ph === 'home') a.back = 1; rest(a); a.go = 0; } if (P_.L[1] === d && d.p === 'bow') d.p = 'sit'; P_ = null; playAt = K.t + (wait || r(4, 9)); K.dirty(); }
  function frolicTick(dt) {
    if (window.Mates?.on) playAt = Math.max(playAt, K.t + 9);
    if (P_) { const [a, b] = P_.L; if (Q || box || !place || !on_(a) || !on_(b) || window.Mates?.on || X.swim || dist(a, d) > 230 || b === d && dist(a, d) > 110) { frolicEnd(); return true; } if (P_.L.every(q => q === d || q.ph === 'with')) { const l = dist(P_.c, d); if (l > 78) { P_.c.x += (d.x - P_.c.x) * Math.min(1, dt * 1.2); P_.c.z += (d.z - P_.c.z) * Math.min(1, dt * 1.2); } }
      for (let i = 0; i < 4 && P_; i++) { if (P_.wait && !P_.wait(dt)) return true; const n = P_.gen.next(); if (n.done) { frolicEnd(); return true; } P_.wait = n.value; } return true; }
    if (!place || Q || box || C || X.swim || K.t < playAt || K.t < calmTill || K.calm.matches || S.calm || window.Mates?.on || dogs.some(a => a.ph === 'come' || a.drive)) return false;
    const L = dogs.filter(a => (a.ph === 'with' || a.ph === 'home') && !wet(a) && !a.aside && dist(a, d) < 200).sort(() => Math.random() - .5), two = L.length > 1 && L.find((a, i) => i && dist(a, L[0]) < 130 && a.ph === L[0].ph); let a = L[0], b = two || null; if (!b) { a = L.find(q => q.ph === 'with'); b = a && still > 1.5 && idle() && dist(a, d) < 90 ? d : null; } if (!a || !b) { playAt = K.t + 1.5; return false; }
    const c0 = b === d ? { x: d.x, z: d.z } : { x: (a.x + b.x) / 2, z: (a.z + b.z) / 2 }; if (b !== d && a.ph === 'with' && dist(c0, d) < 44) { const q = by(58, -26); Object.assign(c0, World3.near(q.x, q.z)); } P_ = { L: [a, b], c: c0, wait: null }; for (const q of P_.L) if (q !== d) { q.fun = 1; q.hop = undefined; q.y = 0; } P_.gen = frolic(a, b); return true;
  }

  /* ---------- a dog ---------- */
  // ph: home (at its own spot), come (runs up to you), with (walks with you), act (busy in a quest: runs to a.to, sits there), log (Noodle in the log), bye (stays behind)
  const born = (k, ph) => { const o = PALS[k], q = World3.near(...o.at); return { k, o, ...q, h: to(q, d), p: 'stand', y: 0, ph, t: K.t, em: K.t + .6, idle: K.t + r(3, 8), slot: PLACE[place].pals.indexOf(k) }; };
  const SLOT = [[30, -3], [52, 12], [47, -25], [74, 2]], slot = a => { const L = dogs.filter(q => q.ph === 'with'); return Math.max(0, L.indexOf(a)); };
  function palTick(a, dt) {
    if (a.drive) { a.drive(a, dt); return true; } if (window.Mood?.dog(a, dt, is(a.k) || a.ph !== 'home', walk)) return true; if (a.fun) return true; if (window.Mates?.on) { if (a.ph === 'with' || a.ph === 'home') { const e = window.Stage?.seat(a); if (e && dist(a, e) > 7) { if (a.ph === 'home') a.back = 1; a.y = 0; walk(a, e, 130, dt); return true; } if (a.p !== 'sleep') { rest(a); look(a, dogs.find(q => q.drive) || d, dt); } } return true; } const l = dist(a, d), t = K.t;
    if (a.hop !== undefined) { if (t - a.hop < a.hops * .3) { a.y = Math.abs(Math.sin((t - a.hop) / .3 * Math.PI)) * (a.low || 7); if (!a.low) a.p = has(a, 'jump') ? 'jump' : 'stand'; return true; } a.hop = undefined; a.low = 0; a.y = 0; if (a.ph !== 'log') rest(a); }
    if (a.ph === 'log') { const x = LOG.x - LOG.w / 2 + 22 - a.out, g = x - a.x; a.x += g * Math.min(1, dt * 5); a.z = LOG.z - .5; a.h = -Math.PI / 2; a.y = 3; a.p = 'stand'; return Math.abs(g) > .2; }
    if (a.ph === 'home' && !Q && !box && is(a.k) && !asks(a) && l < 75) follow(a.k);
    if (a.ph === 'home') {
      if (a.back) { if (walk(a, { x: a.o.at[0], z: a.o.at[1] }, 90, dt)) { a.back = 0; rest(a); } return true; }
      if (box || l < 260) { look(a, eyes(a), dt); if (a.p !== 'sit' || a.y) rest(a); a.idle = t + r(4, 9); return l < 340; }
      if (t > a.idle) { a.idle = t + r(5, 11); const q = Math.random(); a.p = q < .3 && has(a, 'bow') ? 'bow' : q < .55 && has(a, 'sleep') ? 'sleep' : q < .75 ? 'stand' : has(a, 'sit') ? 'sit' : 'stand'; a.h += r(-.8, .8); return true; } return false;
    }
    if (a.ph === 'come') { const x0 = a.x, z0 = a.z, there = walk(a, by(30, -2), l > 120 ? 235 : 150, dt); a.held = Math.hypot(a.x - x0, a.z - z0) < 20 * dt ? (a.held || 0) + dt : 0; if (there || l < 34 + 20 * slot(a) || a.held > .5 && l < 110) { a.held = 0; greet(a); } return true; }
    if (a.ph === 'act') { if (a.to) { if (walk(a, a.to, a.v || 150, dt)) { a.to = null; rest(a); } return true; } rest(a); return look(a, eyes(a), dt) || l < 260; }
    if (a.ph === 'bye') { if (t - a.t < 2.6) { look(a, d, dt); rest(a); return true; } if (l > 520 || walk(a, { x: a.o.at[0], z: a.o.at[1] }, 92, dt)) a.gone = 1; return true; }
    // with you: comes along when you are ahead, one behind the other. When he stands they sit down round him
    const i = slot(a), [sx, sz] = SLOT[i % 4]; if (l > 560) Object.assign(a, World3.near(...Object.values(by(60 + i * 20, 30)), ground(a))); const far = l > (a.go ? 34 : 52) + i * 24;
    if (far) { a.go = 1; const lead = i ? dogs.filter(q => q.ph === 'with')[i - 1] : d; walk(a, l > 96 + i * 26 ? lead : by(sx, sz), Math.max(70, Math.min(300, (l - i * 14) * 2.3)), dt); a.id = t + r(5, 9); return true; } if (a.go) { a.go = 0; rest(a); }
    const crowd = dogs.some(q => q !== a && dogs.indexOf(q) < dogs.indexOf(a) && q.ph !== 'come' && dist(q, a) < 17);
    if (a.aside || !K.stick && (l < 17 || crowd || K.u && dist(K.u, a) < 24)) { a.aside ||= t; if (walk(a, by(sx, sz - 3), 84, dt) || K.stick || t - a.aside > 2.5) a.aside = 0; return true; }   // not on top of him, not behind the person
    rest(a); const m = look(a, eyes(a), dt); if (!Q && !box && idle() && t > (a.id || 0)) { a.id = t + r(12, 24); if (Math.random() < .6) say(a, one(a.o.likes), { high: a.o.high }); else hop(a, 2); } return m || wet(a);
  }
  function greet(a) { a.ph = 'with'; a.id = K.t + r(8, 13); hop(a, 3); woof(a); hearts({ x: (a.x + d.x) / 2, z: (a.z + d.z) / 2 }, 3); if (idle() || K.busy === 'life') { K.stop(); d.p = 'bow'; d.h = to(d, a); hello = K.t + 1.7; K.idleAt = K.t + 4; } if (!Q && !box) tell(a.k, one(['Hello, MAX!', 'You’re back!', 'There you are!'])); K.draw(); }

  /* ---------- a wild animal ---------- */
  const wildBorn = k => { const o = WILDS[k], q = [...o.spots].sort((p, q) => Math.abs(Math.hypot(p[0] - d.x, p[1] - d.z) - 210) - Math.abs(Math.hypot(q[0] - d.x, q[1] - d.z) - 210))[0], s = World3.near(q[0], q[1], o.wet ? World3.water : World3.dry); return { k, o, ...s, h: 1.6, p: 'stand', y: 0, wet: o.wet, rest: 4, em: 0, calm: 0 }; };
  function wildTick(a, dt) { if (window.Stage?.far && !a.wet && !a.drive) { const e = Stage.seat(a); if (e) { if (dist(a, e) > 8) { a.to = null; walk(a, e, 120, dt); } else stand(a); return true; } }
    if (a.drive) { a.drive(a, dt); return true; } if (window.Mood?.deer(a, dt, PLACE[place] || a, walk)) return true; const o = a.o, l = dist(a, d), t = K.t, known_ = trusts(a.k); if (a.under > 0) { if ((a.under -= dt) <= 0) { drops(a, 7); beep(420, .12, 'sine', .035, 700); } return true; }
    if (a.to) { if (walk(a, a.to, a.v || o.v, dt) || t > a.till) { a.to = null; stand(a); a.rest = r(5, 9); } return true; }
    // too fast, too near: away to the spot that is furthest from him. The otter goes under water
    if (l < (known_ ? 50 : o.go) * (fast > 105 ? 1 : known_ ? 0 : fast > 12 ? .55 : .3)) {
      const L = [...o.spots].sort((p, q) => Math.hypot(q[0] - d.x, q[1] - d.z) - Math.hypot(p[0] - d.x, p[1] - d.z)), q = L[known_ ? 1 : 0]; a.calm = 0; say(a, 'scared', { high: o.high, stay: .9 }); if (Q?.calm) { const m = dogs[0]; if (m) tell(m.k, 'Oh! Too fast. Stand still.'); }
      if (o.wet) { Emo.hush(a); drops(a, 8); beep(500, .16, 'sine', .035, 200); a.under = 1.5; Object.assign(a, World3.near(q[0], q[1], World3.water)); } else { a.to = World3.near(...q); a.v = o.v; a.till = t + 7; beep(180, .08, 'triangle', .03, 120); } return true;
    }
    // it knows you: it comes along, a little way off
    if (known_) { if (l > o.keep * 1.7 && l < 640) { const m = (o.keep + 6) / l, p = { x: d.x + (a.x - d.x) * m, z: d.z + (a.z - d.z) * m }; if (o.wet ? World3.water(p.x, p.z) : true) { a.to = o.wet ? p : World3.near(p.x, p.z); a.v = Math.max(60, Math.min(210, l * .9)); a.till = t + 1.2; return true; } } if (!a.hi && l < o.keep * 2) { a.hi = 1; say(a, 'heart', { high: o.high }); } stand(a); return look(a, d, dt); }
    if (l < o.see) { const m = look(a, d, dt); stand(a); if (t > a.em && fast < 40) { a.em = t + 6; say(a, 'eyes', { high: o.high, stay: 1.2 }); } a.calm = still > .4 ? a.calm + dt : 0; if (a.calm > 3.2) { { const new_ = !A().wild?.[a.k]; S.adv.wild = { ...A().wild, [a.k]: 1 }; if (new_) window.Rank?.news(a.k); } a.hi = 1; save(); say(a, 'heart', { high: o.high, stay: 2.4 }); hearts(a, 4); MiniGames.api.snd.good(); K.draw(); } return m || a.calm > 0; }
    if ((a.rest -= dt) < 0) { a.rest = r(5, 10); const q = one(o.spots); a.to = o.wet ? World3.near(q[0], q[1], World3.water) : World3.near(a.x + (q[0] - a.x) * .4, a.z + (q[1] - a.z) * .4); a.v = o.wet ? 60 : 58; a.till = t + 6; } return false;
  }

  /* ---------- talking ---------- */
  // box: { who, w, L: buttons, till: goes by itself, chat }. The box is at the top as all messages are, it has a cross, and its tip points at the dog who speaks
  const words = w => w.replace(/MAX/g, S.name || 'Max'), who = k => k === 'max' ? d : dog(k);
  // to: the one the words are for. Max's name in it, or nobody else in the talk: Max. Otherwise the one who speaks next, or spoke before
  const for2 = (L, i) => { const [k, w] = L[i]; return /MAX/.test(w) ? 'max' : (L.slice(i + 1).find(q => q[0] !== k) || L.slice(0, i).reverse().find(q => q[0] !== k) || ['max'])[0]; };
  function open(k, w, o) { const a = who(k); box = { k, who: a || d, w: words(w), ...o, to: who(o.to || 'max') || d }; if (a && a !== d) { if (a.ph !== 'log') { a.hop = K.t; a.hops = 1; a.low = 3; } if (!o.quiet) woof(a); } K.draw(); K.dirty(); return box; }
  const free_ = () => !!Q || $('note').hidden, tell = (k, w, chat, to) => free_() && open(k, w, { till: K.t + 1.8 + w.length * .075, chat, to }), secs = n => { let q = n; return dt => (q -= dt) <= 0; }, until = f => () => f();
  function* line(k, w, L, all, to) { const b = open(k, w, { L, all, to }); yield () => b.ans !== undefined || box !== b; return b.ans; }
  function* talk(L) { for (const [i, [k, w]] of L.entries()) yield* line(k, w, [['Next', 1]], 0, for2(L, i)); }
  // an answer has to come. Closed with the cross, it asks again when you are near and stand still for a moment
  function* pick(k, w, L) { for (;;) { const a = yield* line(k, w, L, 1); if (a !== undefined && a !== 'x') return a; let t = 0; const q = who(k); yield dt => { t += dt; return t > 5 && still > .6 && (q === d || dist(q, d) < 90); }; } }
  // one after the other, by itself. Walk away or close it, and it is over
  function chat(L) { C = { L: L.map((q, i) => [...q, for2(L, i)]), t: 0 }; }
  function chatTick(dt) { if (!C) return false; if (Q || window.Help?.on || !here() || dogs.length && Math.min(...dogs.map(a => dist(a, d))) > 190 || box && !box.chat) { C = null; if (box?.chat) { box = null; K.draw(); } return false; } if (box || P_ || !free_()) return true; const q = C.L.shift(); if (!q || !who(q[0])) { C = null; return false; } tell(q[0], q[1], 1, q[2]); return true; }
  const face_ = k => { const n = k === 'max' ? 'w-stand-front3' : PALS[k].pre + 'stand-front3'; return `<i class="wdf">${K.tag(ATLAS.r[n] ? n : 'w-stand-front', {}, 2)}</i>`; };
  // the goal of a quest you said yes to always shows, also with Hints off. Its cross hides that one line
  let hid = null; { const was = X.goal; X.goal = () => { if (!Q?.words || !here()) return was?.(); return box || hid === Q.words + Q.steps ? null : goal(); }; }
  { const was = Home.ACT.shutmsg; Home.ACT.shutmsg = k => { if (Q?.words && String(k).startsWith('g-wild-')) { hid = Q.words + Q.steps; K.draw(); K.dirty(); return; } return was?.(k); }; }
  { const was = X.talk; X.talk = moving => { if (!box || !here()) return was?.(moving); return { w: `<span class="wd">${face_(box.k)}<b>${esc(box.k === 'max' ? S.name || 'Max' : PALS[box.k].n)}</b><span>${esc(box.w)}</span></span>`, L: (box.L || []).map(([l], i) => [l, 'wild:' + i, !i || !!box.all]), x: 'wild:x' }; }; }
  X.speaker = () => box && here() ? box.who : null;
  Home.ACT.wild = v => { if (!box) return; const b = box; b.ans = v === 'x' ? b.L?.length === 1 && b.L[0][0] === 'Next' ? 1 : 'x' : b.L?.[+v]?.[1]; if (b.chat) C = null; box = null; beep(v === 'x' ? 420 : 560, .07, 'sine', .04, v === 'x' ? 360 : 660); K.draw(); };
  { const s = document.createElement('style'); s.textContent = '#bubble .paper:has(.wd){text-transform:none;padding-top:12px}.wd{display:block;position:relative;min-height:54px;padding-left:63px;font:400 21px/23px var(--f);color:var(--ink)}.wd b{display:block;font:400 12px/20px var(--p);text-transform:uppercase}.wd .wdf{position:absolute;left:-3px;top:0;width:57px;height:54px;overflow:hidden;display:flex;justify-content:center;align-items:flex-start}.wd .wdf>*{flex:none}#bubble .paper:has(.wd) .acts{margin-top:9px}.wprize{display:block;min-height:48px;padding-left:63px;position:relative;font:400 21px/23px var(--f);text-transform:none}.wprize b{display:block;font:400 12px/20px var(--p);text-transform:uppercase}.wprize i{position:absolute;left:0;top:3px;width:51px;display:flex;justify-content:center}'; document.head.append(s); }

  /* ---------- the quests ---------- */
  const POND = { x: -1252, z: -1288, a: 58, b: 34 }, REEDS = [{ x: -1160, z: -1190 }, { x: -1306, z: -1182 }, { x: -1424, z: -1292 }], SHORE = { x: -1236, z: -1196 }, SMELLS = [{ x: -1636, z: 92 }, { x: -1560, z: 6 }, { x: -1532, z: 106 }].map(q => ({ ...q, ...World3.near(q.x, q.z) }));
  const open_ = k => { const q = QUESTS[k]; return q.place === place && !done(k) && (q.needs || []).every(done); }, asks = a => window.Mood?.is(a) ? undefined : Object.keys(QUESTS).find(k => QUESTS[k].who === a.k && open_(k));
  const spots = L => L.map(([x, z]) => World3.near(x, z)), send = (k, x, z, v) => { const a = dog(k); if (a) Object.assign(a, { ph: 'act', to: World3.near(x, z), v: v || 170, aside: 0, go: 0 }); }, follow = k => { const a = dog(k); if (a && a.ph !== 'with') Object.assign(a, { ph: 'with', to: null, id: K.t + r(6, 10) }); };
  // a small thing in the picture. o: y how high, front, hide
  const prop = (n, q, o = {}) => { const p = { n, x: q.x, z: q.z, y: 0, ...o }; Q?.props.push(p); K.dirty(); return p; }, unprop = p => { if (Q) Q.props = Q.props.filter(q => q !== p); if (Q?.held === p) Q.held = null; K.dirty(); };
  const fly = (p, target, s, high = 24, end = 14) => { let t = 0; const x = p.x, z = p.z, y = p.y || 0; return dt => { t += dt; const k = Math.min(1, t / s), q = target(); p.x = x + (q.x - x) * k; p.z = z + (q.z - z) * k; p.y = y + (end - y) * k + 4 * k * (1 - k) * high; K.dirty(); return k >= 1; }; };
  const goal_ = (w, at) => { Q.words = w; Q.at = at; Q.steps++; K.draw(); };
  function* reach(L, w, hit, mark, mode, before, near = 38) {
    const left = [...L]; let i = 0; while (left.length) { const seq = mode === 's'; before?.(i); goal_(w(i), () => (seq ? [left[0]] : left).slice().sort((a, b) => dist(a, d) - dist(b, d))[0]); Q.marks = (seq ? [left[0]] : left).map(q => ({ ...q, y: mark === 'reeds' ? ATLAS.r['lk-reeds'][3] + 3 : mark === 'smell' ? 14 : 18, q })); let q; yield () => !X.swim && (q = (seq ? [left[0]] : left).find(q => dist(q, d) < near));
      left.splice(left.indexOf(q), 1); Q.marks = Q.marks.filter(m => m.q !== q); Q.words = null; beep(520 + i * 120, .1, 'sine', .05, 760 + i * 120); K.draw(); yield* hit(q, i++); } Q.marks = []; Q.words = null; K.draw();
  }
  function* go_(at, w, near = 40, y = 18) { goal_(w, at); Q.markAt = [at, y]; yield () => at() && dist(at(), d) < near; Q.markAt = null; Q.words = null; beep(660, .1, 'sine', .05, 900); K.draw(); }
  // the camera turns, so you see what they talk about. He turns it back with a finger, as always
  const face = (q, off = .22) => { if (!q || K.stick || K.held) return; const w = Math.atan2(q.x - d.x, d.z - q.z) - off, g = Math.atan2(Math.sin(w - c.yaw), Math.cos(w - c.yaw)); Home.view(undefined, undefined, c.yaw + g); };
  const E = { talk, face, quiet: () => { Q.words = Q.markAt = null; K.draw(); }, pick, tell, secs, until, goal: (w, at) => { goal_(w, at); Q.markAt = [at, 14]; }, spots, reach, send, follow, dog, fly, prop, unprop, hearts, by, d, K, X, LOG, BIN, REEDS, SHORE, SMELLS, PALS, beep, peep, go_,
    later: (ms, f) => { const q = Q; K.later(ms, () => { if (Q === q) f(); }); }, woof: () => many(2, 180, () => beep(230, .09, 'square', .03, 140)), sniff: () => many(4, 130, () => beep(900, .04, 'sine', .02, 500)), spotWet: (x, z) => World3.near(x, z, World3.water),
    rustle: q => { for (let i = 0; i < 3; i++) K.bit('leafbit', q.x + i * 5 - 5, 10 + i * 3, q.z, 14 + i * 3, 1); beep(240, .08, 'triangle', .02, 180); },
    frog: q => { const p = by(29, -8); frog_ = { x: q.x, z: q.z, dx: p.x - q.x, dz: p.z - q.z, t: 0 }; many(2, 60, () => beep(190, .045, 'square', .025, 230)); },
    lost: q => { const p = by(17, 4); F = { x: q.x + p.x - d.x, z: q.z + p.z - d.z, h: 3.1, p: 'stand', y: 0, home: q }; peep(); say(F, 'scared', { high: 17, stay: 2.4 }); K.stop(); face(F, .1); d.p = 'stand'; const s = by(52, -20); send('sunny', s.x, s.z); },
    // the duckling is afraid of somebody so big. He sits, it waits, and then it dares
    *trust(help) {
      for (;;) { goal_('Stand still', () => F); let t = 0, sat = 0; yield dt => { t += dt; look(F, d, dt); if (t > 3 && !sat) { sat = 1; help(); } if (fast > 30) t = Math.min(t, 1); if (t > 1.4 && !Emo.on(F) && still < 1) say(F, 'scared', { high: 17, stay: 1.4 }); if (still > 1.2 && sat && d.p === 'stand' && idle()) { d.p = 'sit'; K.dirty(); } return still > 3.4 && sat; };
        say(F, 'happy', { high: 17, stay: 1.2 }); let ran = 0; t = 0; yield dt => { t += dt; if (fast > 30 && t < 2.4) return ran = 1; return walk(F, by(20, 9), 32, dt) || t > 5; }; if (!ran) break; peep(); }
      stand(F); hearts(F, 4); say(F, 'heart', { high: 17 }); peep(); follow('sunny');
    },
    *lead(at, w) { goal_(w, () => at); Q.markAt = [() => at, 12]; yield dt => { const e = dist(F, d), q = by(17, 15); if (dist(F, q) > (F.p === 'stand' ? 9 : 3)) walk(F, q, Math.min(190, 26 + e * 2.2), dt); else { stand(F); look(F, d, dt); } return dist(d, at) < 40 && e < 70; }; Q.markAt = null; Q.words = null; F.in = 1; F.wet = 1; peep(); K.later(500, quack); K.draw(); },
    ball1: () => { const a = dog('poppy'), b = dog('biscuit'); return prop('em-ball', { x: (a.x + b.x) / 2, z: Math.max(a.z, b.z) + 10 }); },
    carry: p => { Q.held = p; beep(700, .1, 'sine', .05, 980); }, drop: (p, q) => { if (Q.held === p) Q.held = null; const f = { x: q.x + 13, z: q.z + 8 }; Object.assign(p, f, { y: 0 }); K.dirty(); },
    // two dogs run about, each with a ball
    *romp(W, B, n) { const L = W.map(dog); let t = 0; L.forEach((a, i) => { a.ph = 'act'; a.v = 170; }); yield dt => { t += dt; L.forEach((a, i) => { if (!a.to) a.to = World3.near(d.x + r(-86, 86), d.z + r(-70, -6)); const m = a.o.pre === 'cs-' ? 11 : 15; Object.assign(B[i], { x: a.x + Math.sin(a.h) * m, z: a.z - Math.cos(a.h) * m, y: 9 + (a.y || 0) }); }); return t > n; }; W.forEach(follow); },
    thanks: () => { if (!D) return; face(D.m, .3); hearts(D.m, 6); say(D.m, 'heart', { high: 30, stay: 2.6 }); quack(); D.L.forEach((a, i) => K.later(300 + i * 160, () => say(a, 'heart', { high: 14, stay: 1.8 }))); },
    // the fox: only if everybody stands still
    *calmFox(f) { if (!wild || wild.k !== 'fox') wild = wildBorn('fox'); Object.assign(wild, World3.near(f.x, f.z), { to: null, calm: 0 }); Q.calm = 1; goal_('Stand still near the fox', () => wild); let t = 0; const old = trusts('fox'); yield dt => { t += dt; if (!wild.to && still > .8 && dist(wild, d) > 125) { const m = 80 / dist(wild, d); wild.to = World3.near(d.x + (wild.x - d.x) * m, d.z + (wild.z - d.z) * m); wild.v = 105; wild.till = K.t + 8; } return wild.calm > 3.1 || old && still > 3; }; Q.calm = 0; Q.words = null; yield secs(1.2); },
    peek: n => { const a = dog('noodle'); if (a) { a.out = n; K.dirty(); } }, *outOfLog() { const a = dog('noodle'); a.ph = 'act'; a.y = 0; a.x = LOG.x - LOG.w / 2 - 14; a.z = LOG.z; a.to = null; woof(a); let t = 0; yield dt => { t += dt; a.drive = null; const q = by(27, 4); if (dist(a, q) < 6) return true; a.to = q; a.v = 230; return t > 5; }; a.ph = 'with'; hop(a, 3); },
    boy: (x, z) => { const q = { ...World3.near(x, z), n: 'p-boy', h: Math.PI, boy: 1 }; Q.boy = q; say(q, ['sad'], { high: 50, stay: 4 }); return q; }, happy: q => { say(q, ['laugh', 'heart'], { high: 52, stay: 3 }); hearts(q, 5); MiniGames.api.snd.good(); } };
  Object.defineProperties(E, { Q: { get: () => Q }, fast: { get: () => fast }, still: { get: () => still } }); Object.assign(E, { walk, look, dist, say, hop }); const QUESTS = { ...WILDQ(E), ...LANDS7.quests(E) };
  // the whole quest: they ask, you say yes or no, the script runs, and then the thanks
  function* whole(k) {
    const q = QUESTS[k], last = q.ask.length - 1; for (let i = 0; i <= last; i++) { const [w, s] = q.ask[i], a = yield* line(w, s, i < last ? [['Next', 1]] : [[q.yes, 1], ['Not now', 'x']], 0, for2(q.ask, i)); if (a !== 1) { const m = dog(q.who); if (m) m.no = K.t + 25; calmTill = K.t + 5; return; } }
    Q.on = 1; const W = q.friends.map(dog).filter(Boolean); for (const a of W) if (a.ph === 'home' && !['ball2'].includes(k)) follow(a.k); beep(620, .12, 'sine', .05, 880); yield* q.run();
    const new_ = q.friends.filter(p => !is(p)); S.adv.wq = { ...A().wq, [k]: 1 }; S.adv.pals = { ...A().pals, ...Object.fromEntries(q.friends.map(p => [p, 1])) }; save(); q.friends.forEach(p => { follow(p); const a = dog(p); if (a) { hop(a, 4); hearts(a, 4); } }); hearts(d, 6); MiniGames.api.snd.win(); if (!X.swim) { K.stop(); d.p = 'jump'; hello = K.t + 2.2; K.later(700, () => { if (d.p === 'jump') { d.p = 'sit'; K.dirty(); } }); } X.did?.('friend'); yield secs(1.5);
    const N = new_.map(p => PALS[p].n); if (q.suit) { const id = 'body-z-' + q.suit; if (!S.own.includes(id)) S.own = [...S.own, id]; save(); yield* card(id, `${q.thanks}!`, `You won the ${DISGUISE.D[q.suit].n.toLowerCase()}!${N.length ? ` And ${N.length > 1 ? N.join(' and ') + ' are your friends' : N[0] + ' is your friend'} now.` : ''}`, 'Next'); calmTill = K.t + 7; came = false; chatAt = K.t + 9; if (E.end) yield* E.end(k); return; } yield* card(q.prize[0], N.length ? `${N.length > 1 ? N.slice(0, -1).join(', ') + ' and ' + N[N.length - 1] + ' are your friends' : N[0] + ' is your friend'}` : q.n, q.prize[1] + (N.length ? ` ${N.length > 1 ? 'They' : N[0]} might come and visit you now!` : ''), 'Next'); yield* card(null, 'With your real dog', q.tip, 'OK'); calmTill = K.t + 7; came = false; chatAt = K.t + 9; if (E.end) yield* E.end(k);
  }
  // a message from the game itself, not from a dog
  function* card(img, head, w, l) { const b = { card: `<span class="wprize">${img ? `<i>${K.tag(img.startsWith('body-') ? img : img + '-front', {}, img.startsWith('body-') ? 3 : 4)}</i>` : `<i>${K.tag('em-paw-front', {}, 4)}</i>`}<b>${esc(head)}</b>${esc(words(w))}</span>`, who: d, w, L: [[l, 1]] }; box = b; K.draw(); yield () => b.ans !== undefined || box !== b; }
  { const was = X.talk; X.talk = moving => box?.card && here() ? { w: box.card, L: box.L.map(([l], i) => [l, 'wild:' + i, !i]), x: 'wild:x' } : was?.(moving); }
  function aside() { if (Q?.on) return; if (Q) { const m = dog(QUESTS[Q.k].who); if (m) m.no = K.t + 25; calmTill = K.t + 5; Q = null; } else if (!box) return; box = C = null; K.draw(); }
  function begin(k) { box = C = null; K.stop(); Q = { k, props: [], marks: [], words: null, steps: 0, t: 0, gen: whole(k), wait: null }; const a = dog(QUESTS[k].who); const s = QUESTS[k].stand; if (s && !X.swim && Math.hypot(s[0] - d.x, s[1] - d.z) > 12 && Math.hypot(s[0] - d.x, s[1] - d.z) < 60) K.walkTo(World3.near(...s), () => { if (Q?.k === k && !Q.on) { d.p = 'sit'; d.h = to(d, a || d); K.dirty(); } }); else if (a && idle()) { d.p = 'sit'; d.h = to(d, a); } st.spot = null; if (QUESTS[k].see) K.later(450, () => { if (Q?.k === k && !Q.on) face(QUESTS[k].see, .3); }); else if (a && Math.abs(Math.atan2(Math.sin(Math.atan2(a.x - d.x, d.z - a.z) - c.yaw), Math.cos(Math.atan2(a.x - d.x, d.z - a.z) - c.yaw))) > .7) face(a, .3); K.draw(); }
  function quest(dt) {
    if (!Q) return false; Q.t += dt; if (Q.held) { const p = Q.held; p.x = d.x + Math.sin(d.h) * 12; p.z = d.z - Math.cos(d.h) * 12; p.y = X.swim ? 5 : d.p === 'sit' ? 14 : 11; }
    // you walk away before you said yes: then it is no
    if (!Q.on && box?.L && dist(box.who, d) > 175) { box = null; const m = dog(QUESTS[Q.k].who); if (m) m.no = K.t + 6; Q = null; K.draw(); return true; }
    for (let i = 0; i < 12 && Q; i++) { if (Q.wait && !Q.wait(dt)) return true; Q.wait = null; const q = Q, n = q.gen.next(); if (Q !== q) return true; if (n.done) { Q = null; K.draw(); return true; } q.wait = n.value; } return true;
  }
  // for the line at the top and the arrow at the edge of the screen (quest.js)
  function goal() {
    if (!here()) return null; if (Q) { if (!Q.words) return null; const q = Q.at?.(); return { k: 'wild-' + Q.k + Q.steps, w: Q.words, quest: 1, h: Home.tag(QUESTS[Q.k].icon + '-front', {}, 2), ...(q && !/^Stand/.test(Q.words) ? { x: q.x, z: q.z } : {}), go: () => { if (q && !Q?.calm && !/^Stand/.test(Q?.words || '')) K.walkTo(World3.near(q.x, q.z)); } }; }
    const a = dogs.filter(a => asks(a) && a.ph === 'home').sort((p, q) => dist(p, d) - dist(q, d))[0]; if (a && dist(a, d) < 360 && dist(a, d) > 60) return { k: 'wild-' + a.k, w: `${a.o.n} wants to tell you something`, h: Home.tag('em-paw-front', {}, 2), x: a.x, z: a.z, go: () => K.walkTo(World3.near(a.x - 30, a.z + 8)) }; return null;
  }

  /* ---------- the ducks on the pond ---------- */
  const ring = u => ({ x: POND.x + Math.cos(u) * POND.a, z: POND.z + Math.sin(u) * POND.b });
  // they swim their round. When he is near and calm they come along behind him, in and out of the water, but never far from their pond
  const HOME_ = 250, wetAt = (x, z) => World3.water(x, z), step_ = (a, x, z, v, dt) => { const dx = x - a.x, dz = z - a.z, m = Math.hypot(dx, dz), s = Math.min(m, v * dt); if (m > .4) { a.x += dx / m * s; a.z += dz / m * s; const h = Math.atan2(dx, -dz); a.h += (((h - a.h) % 6.283 + 9.425) % 6.283 - 3.1416) * Math.min(1, dt * 8); } a.leg = (a.leg || 0) + s; a.wet = wetAt(a.x, a.z) ? 1 : 0; a.p = !a.wet && m > 1.5 && (a.leg / 5 & 1) ? 'walk' + (1 + (a.leg / 10 & 1)) : 'stand'; a.y = 0; return m; };
  function ducks(dt) {
    const l = dist(D.m, d), wild_ = fast > 190, home = Math.hypot(d.x - POND.x, d.z - POND.z) < HOME_; D.v += (.2 - D.v) * Math.min(1, dt * 3); D.u += D.v * dt;
    if (!D.set) { D.set = 1; const put = (a, u) => { const q = ring(u), n = ring(u + .06); a.x = q.x; a.z = q.z; a.h = to(q, n); a.p = 'stand'; a.y = 0; }; put(D.m, D.u); D.L.forEach((a, i) => put(a, D.u - .42 - i * .3)); D.w = Array.from({ length: 60 }, (_, i) => ring(D.u - .05 * i)); }
    if (!D.fol && home && l < 120 && !wild_) { D.fol = 1; quack(); say(D.m, 'heart', { high: 30, stay: 1.6 }); } if (D.fol && (!home || l > 330)) { D.fol = 0; if (!home) { quack(); say(D.m, 'drop', { high: 30, stay: 1.6 }); } let best = 9e9; for (let u = 0; u < 6.28; u += .2) { const q = ring(u), n = Math.hypot(q.x - D.m.x, q.z - D.m.z); if (n < best) { best = n; D.u = u; } } }
    const T = D.fol ? { x: d.x, z: d.z } : ring(D.u), v = D.fol ? Math.max(38, Math.min(150, (l - 42) * 2.6)) : 62; if (!D.fol || l > 48) step_(D.m, T.x, T.z, v, dt); else { D.m.p = 'stand'; D.m.wet = wetAt(D.m.x, D.m.z) ? 1 : 0; }
    // the little ones go exactly where their mother went
    const W = D.w ||= [], w0 = W[0]; if (!w0 || Math.hypot(w0.x - D.m.x, w0.z - D.m.z) > 3) { W.unshift({ x: D.m.x, z: D.m.z }); W.length = Math.min(W.length, 60); }
    D.L.forEach((a, i) => { const q = W[Math.min(W.length - 1, 8 + i * 6)], far_ = q ? dist(a, q) : 0; if (q && far_ > 1) step_(a, q.x, q.z, Math.max(30, Math.min(170, far_ * 5)), dt); else a.p = 'stand'; });
    if (D.fol && K.t > D.q) { D.q = K.t + r(4, 8); quack(); }
    if (F?.in) { const q = D.L.at(-1) || D.m, m = dist(F, q); if (m > 16) { step_(F, q.x, q.z, 84, dt); if (F.wet && Math.random() < dt * 4) drops(F, 1); } else { D.L.push(F); F = null; say(D.m, 'heart', { high: 30 }); quack(); } }
  }

  /* ---------- coming and going ---------- */
  function enter(k) {
    place = k; const P = PLACE[k]; Q = F = C = box = P_ = null; playAt = K.t + 5; wild = P.wild ? wildBorn(P.wild) : null; frog_ = null; came = false; chatAt = K.t + 8; calmTill = 0;
    dogs = P.pals.map(p => { const b = byes.find(q => q.k === p); if (b) { byes = byes.filter(q => q !== b); b.ph = 'come'; return b; } const a = born(p, is(p) && !P.stay ? 'come' : p === 'noodle' ? 'log' : 'home'); if (a.ph === 'log') Object.assign(a, { x: LOG.x - LOG.w / 2 + 22, z: LOG.z, out: 0 }); if (a.ph === 'come') { const u = c.yaw + r(-.9, .9); Object.assign(a, World3.near(d.x + Math.sin(u) * 250, d.z - Math.cos(u) * 250, ground(a))); } return a; });
    D = k === 'pond' ? { u: 1, v: .2, q: 0, m: { wet: 1 }, L: Array.from({ length: done('duck4') ? 4 : 3 }, () => ({ wet: 1 })) } : null; if (D) ducks(0);
  }
  function leave(now) { if (!place) return; place = null; if (!now) { byes = dogs.filter(a => a.ph !== 'home' && a.ph !== 'log'); byes.forEach(a => { Object.assign(a, { ph: 'bye', t: K.t, go: 0, to: null, drive: null }); say(a, ['paw', is(a.k) ? 'heart' : 'sad'], { high: a.o.high }); }); } else byes = []; dogs = []; wild = Q = D = F = C = box = P_ = null; K.draw(); }
  const hush = () => hello > K.t || !!P_ || dogs.some(a => a.ph === 'with' && dist(a, d) < 170) || !!Q || !!box || !!place && !!wild && !trusts(wild.k) && !(wild.under > 0) && !wild.to && dist(wild, d) < wild.o.see && still < 5;

  function tick(dt) {
    const v = dist(d, { x: lx, z: lz }) / Math.max(dt, .001); lx = d.x; lz = d.z; if (v < 900) fast += (Math.min(500, v) - fast) * Math.min(1, dt * 6); still = v < 4 && !K.stick ? still + dt : 0;
    if (!S.adv || !S.setup || !World3.partOf) return false; if (K.out !== 2 || K.mode !== 'garden') { if (place) leave(1); byes = []; return false; } if (!here()) return false;
    if (place) { const P = PLACE[place]; if (dist(d, P) > (P.r ? P.r + 170 : OUT)) leave(v > 900); } if (!place && K.t > edge) { edge = K.t + .3; for (const k in PLACE) if (dist(d, PLACE[k]) < (PLACE[k].r || IN) && Quest.open(k)) { enter(k); break; } }
    let b = false; for (const a of dogs) b = palTick(a, dt) || b; for (const a of byes) { b = palTick(a, dt) || b; if (a.gone) Emo.hush(a); } if (byes.some(a => a.gone)) { byes = byes.filter(a => !a.gone); b = true; }
    if (wild) b = wildTick(wild, dt) || b; if (D) { if (!D.play) ducks(dt); b = b || dist(D.m, d) < 620; } if (frog_ && (frog_.t += dt) > 6) frog_ = null; if (box?.till && K.t > box.till) { box = null; K.draw(); } b = quest(dt) || b;
    if (place && !Q && !box && !window.Help?.on && !st.spot && !(X.game1 > K.t) && !window.Mates?.on && !window.Mates?.waits) {   // somebody has a question; or they talk with each other; or a friend from far away comes by
      const w = dogs.map(a => [a, asks(a), dist(a, d)]).filter(([a, k, l]) => k && (a.ph === 'home' ? l < 60 : a.ph === 'with' && still > 1.6) && K.t > (a.no || 0) && K.t > calmTill && a.p !== 'jump').sort((p, q) => p[2] - q[2])[0]; if (w) { w[0].near = (w[0].near || 0) + dt; if (w[0].near > .5 && !K.stick) { w[0].near = 0; begin(w[1]); } } else dogs.forEach(a => { a.near = 0; });
      const V = WILDQ.VISIT[place]; if (!Q && V && !came && K.t > calmTill && K.t > chatAt - 5 && is(V[0]) && !dog(V[0]) && Object.keys(QUESTS).every(k => QUESTS[k].place !== place || done(k)) && still > 2) { came = true; const a = born(V[0], 'come'), u = c.yaw + r(-.7, .7); Object.assign(a, World3.near(d.x + Math.sin(u) * 240, d.z - Math.cos(u) * 240, ground(a))); dogs.push(a); K.later(4200, () => { if (dog(V[0]) && !Q) { box = null; chat(V[1]); } }); chatAt = K.t + 30; }
      if (!Q && !C && still > 2.2 && K.t > chatAt && idle() && !window.Mates?.on) { const L = WILDQ.CHAT[place] || [], near_ = new Set(dogs.filter(a => dist(a, d) < 130 && a.ph !== 'come').map(a => a.k).concat('max')), G = L.filter(q => q.every(([k]) => near_.has(k))); chatAt = K.t + r(26, 42); if (G.length) chat(G[chatN++ % G.length]); }
    }
    b = chatTick(dt) || b; b = frolicTick(dt) || b;
    // Max himself: standing still, he turns to them. With friends round him he does not wander off by himself
    if (dogs.some(a => a.ph === 'with' && dist(a, d) < 170)) K.idleAt = Math.max(K.idleAt || 0, K.t + 3);
    if (place && idle() && !K.held && still > .1 && !X.swim && !window.Mates?.on && ['stand', 'sit'].includes(d.p)) { const q = eyes(me); if (q && !window.Mood?.is(q) && dist(q, d) < 340 && turn(d, to(d, q), dt, 7)) b = true; }
    if (hush()) { K.idleAt = Math.max(K.t + 2, 0); if (hello < K.t && still > .5 && idle() && (d.p === 'stand' || d.p === 'bow') && !X.swim) { d.p = 'sit'; b = true; } } return b || !!box;
  }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }

  /* ---------- in the picture ---------- */
  { const was = X.things; X.things = T => {
    was?.(T); if (K.out !== 2 || X.map || !place && !byes.length) return; const one_ = (pre, a, id) => { const w = a.wet || a.o && !a.o.wet && a.ph !== 'log' && wet(a); T.push({ n: pre + a.p, h: a.h, x: a.x, z: a.z, y: w ? 0 : a.y || 0, id, solid: 1, star: a.ph === 'log' ? undefined : 1, hot: 1, shade: w || a.ph === 'log' ? 0 : 9, grow: w ? a.o && !a.o.wet ? .62 : .72 : undefined }); }, up = K.beat % 2 * 2, mark = (q, y) => T.push({ n: 'here', x: q.x, z: q.z + 1, y: y + up, front: 4, shade: 0, solid: 1, hot: 1 });
    dogs.forEach((a, i) => { if (!a.hid) one_(a.o.pre, a, 930 + i); }); byes.forEach((a, i) => one_(a.o.pre, a, 940 + i)); if (wild && !(wild.under > 0) && !wild.hid) one_(wild.o.pre, wild, 952); if (D) { one_('duck-', D.m, 953); for (const a of D.L) one_('dl-', a, 954); } if (F) one_('dl-', F, 955);
    if (!Q && !box) for (const a of dogs) if (asks(a) && (a.ph === 'home' || a.ph === 'with' && K.t > calmTill) && dist(a, d) < 420) mark(a, a.o.high + 2);
    if (place === 'pond') REEDS.forEach((q, i) => T.push({ n: 'lk-reeds', x: q.x, z: q.z - 4, y: 0, id: 960 + i, hot: 1, shade: 6 }));
    if (frog_) { const f = frog_, k = Math.min(1, f.t / .9); T.push({ n: k < 1 ? 'lk-leap' : 'lk-frog', x: f.x + f.dx * k, z: f.z + f.dz * k, y: 4 * k * (1 - k) * 24, solid: 1, shade: 7 }); }
    if (!Q) return; for (const q of Q.marks) mark(q, q.y); if (Q.markAt) { const q = Q.markAt[0](); if (q) mark(q, Q.markAt[1] + (q.boy ? 40 : q.o ? q.o.high - 12 : 0)); } if (Q.boy) { const q = Q.boy; T.push({ n: q.n, h: dist(q, d) < 200 ? to(q, d) : q.h, x: q.x, z: q.z, y: 0, solid: 1, star: 1, shade: 10 }); }
    for (const p of Q.props) if (!p.hide) T.push(p.n === 'wd-hole' ? { n: p.n, x: p.x, z: p.z, y: 0, shade: 0, solid: 1, front: -6 } : { n: p.n, h: c.yaw + Math.PI, x: p.x, z: p.z, y: p.y || 0, front: Q.held === p ? 4 : p.front || 1, shade: p.y ? 0 : 5, solid: 1, star: 1, id: 963, hot: 1 });
  }; }
  { const was = X.tap; X.tap = (i, o) => {
    if (!(i >= 930 && i < 946 || i >= 950 && i < 963) || !here()) return was?.(i, o); const a = i < 940 ? dogs[i - 930] : null;
    if (a) { if (Q || box?.L) { if (!box) K.walkTo(World3.near(a.x - 28, a.z + 10)); return true; } const f = () => { if (!dogs.includes(a) || Q) return; const k = asks(a); if (k) { a.no = 0; return begin(k); } if (!is(a.k)) return tell(a.k, 'Hello, MAX!'); hop(a, 2); tell(a.k, one(TAP[a.k])); K.dirty(); }; dist(a, d) < 90 ? f() : K.walkTo(World3.near(a.x - 30, a.z + 10), f); return true; }
    if (i === 952 && wild) { say(wild, trusts(wild.k) ? 'heart' : 'eyes', { high: wild.o.high }); return true; } if (i === 953 || i === 954) quack(); if (i === 955) peep(); if (i >= 960 && i < 963) { const q = REEDS[i - 960]; K.walkTo(World3.near(q.x, q.z + 14)); } return true;
  }; }
  // what a friend says when you tap it: who it is
  const TAP = { ...LANDS7.TAP, sunny: ['I’m a Golden Retriever.', 'I can carry an egg in my mouth without breaking it!'], poppy: ['I’m a Poodle. Poodles were bred to fetch things from water!', 'The word “poodle” comes from splashing.'], biscuit: ['I’m a Cocker Spaniel.', 'Look at my long ears!'], scout: ['I’m a Beagle. I go wherever my nose goes.', 'The white tip on my tail helps you spot me in long grass.'], noodle: ['I’m a Dachshund. Short legs, big heart!', 'I’m long and wiggly, so they call me Noodle.'], hazel: ['I’m a Bloodhound.', 'I can follow a smell that’s days old.'], captain: ['I’m a Newfoundland. I love water.', 'I’ve got webbed feet, like a duck!'], frost: ['I’m a Husky. I love snow!', 'I need a very long walk every day.'] };
  // the friends, on his page: who you have, and an empty shape for who is still out there
  const card_ = () => `<div class="lh"><h2>Friends</h2><span class="mut">${Object.keys(PALS).filter(is).length} of ${Object.keys(PALS).length}</span></div><div class="pals">${Object.entries(PALS).map(([k, o]) => `<div class="${is(k) ? '' : 'q'}">${Home.tag(o.pre + 'stand-side', {}, 1.5)}<b>${is(k) ? o.n : '?'}</b><small>${is(k) ? Quest.places[Object.keys(PLACE).find(q => PLACE[q].pals.includes(k))].n : 'Not met yet'}</small></div>`).join('')}</div>`;
  const pal_ = () => dogs.filter(a => a.ph === 'with').sort((a, b) => dist(a, d) - dist(b, d))[0] || null;
  queueMicrotask(() => LANDS7.join(Wild));
  return { pics, goal, card: card_, PALS, WILDS, PLACE, QUESTS, E, enter, leave, begin, aside, get hush() { return hush(); }, get place() { return place; }, get pal() { return pal_(); }, get dogs() { return dogs; }, get wild() { return wild; }, get bye() { return byes[0] || null; }, get Q() { return Q; }, get F() { return F; }, get D() { return D; }, get box() { return box; }, get playing() { return P_; }, eyes: k => eyes(k === 'max' ? me : dog(k)), get still() { return still; }, get fast() { return fast; } };
})();
