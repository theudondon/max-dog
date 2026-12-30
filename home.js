// The room and the garden: Max, you, hearts, coins, the speech bubble and the sheet over the room.
// engine.js draws the squares, world.js says where things stand. app.js holds the jobs; this file only shows them.
const Home = (() => {
  const calm_ = matchMedia('(prefers-reduced-motion: reduce)'), calm = { get matches() { return calm_.matches || S.calm === true; } }, el = id => document.getElementById(id), r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0];
  let fine, scene_ = null, rough = 0, slow = 0, HM = [...HOME], grip = null, freeKey = '', free_ = null, pull = null, hint = null, hintAt = 3;
  const st = { step: 'free', words: null, open: false, hit: [], row: {}, chip: null, spot: null, game: null, tr: null, said: null, scrub: 0, sel: null, news: null, who: null };
  const BED_AT = { blanket: [-42.5, 40], cushion: [-42.5, 40], round: [-42.5, 40], sofa: [-32, 30], royal: [-27, 29], car: [-24, 30] };
  const TOYS_IN = ['t-pink', 't-star', 't-plane', 't-donut', 't-burger', 't-dino', 't-acorn', 't-frog', 't-dolphin', 't-carrot', 't-mole', 't-tick', 't-disc', 't-rope', 't-ball', 't-blue', 't-squirrel', 't-bone', 't-duck'];
  const X = {};   // quest.js hangs its parts in here: goals, bowls, the dog park, the map
  const ACT = {}, timers = new Set(), pics = {}, seen = {};
  let W = 130, H = 282, U = 0, V = 282, box = { w: 390, h: 844 }, sheet, sheetW = 512, E, cv, cx, img, dirty = true, t = 0, stamp = 0, beat = 0;
  const d = { x: HOME[0], z: HOME[1], h: 3.55, p: 'sit', y: 0 }, c = { x: d.x, z: d.z, yaw: .35, k: .4, q: 0, row: 142, m: 1 }, b = { x: 28, z: 78, y: 0, n: 't-ball' };
  let mode = 'room', out = 0, door = 0, doorTo = 0, turn = .35, u = null, way = null, then = null, speed = 92, fly = false, hold = false, v = null, since = 0, drag = false, from = null, now = 0, tail = 183, idleAt = 6, busyWith = null, place = 'home', gait = null, carry = null, hid = false, fx = null, zoom = 1, lift = 0, deepOn = null, turning = false, stick = null, lead = 0, still_ = 0;
  // stick: you are walking him. A finger on the ground (round 29): { x, y: which way on the screen, tow: 1, vx, vz: how fast, go: it still runs on after you let go }. The arrow keys: { x, y, key: 1 }. pull: that finger. tow: how far he still has to go to keep up with it. pinch_: reads two fingers, once a picture
  const tow = { x: 0, z: 0 }; let pinch_ = null, glid = 0;
  // walking always wins (round 26). hand: counts every time you take over, so nothing from before pulls him back. owe: what a job still has to give him. roused: you got him out of bed.  again: asks to walk him once more while your finger is still down
  let hand = 0, owe = null, roused = false, again = null;
  const later = (ms, f) => { const i = setTimeout(() => { timers.delete(i); f(); }, ms); timers.add(i); }, put = (id, h) => { if (seen[id] === h) return; seen[id] = h; el(id).innerHTML = h; el(id).hidden = !h; };
  const px = (n, w, h, s = 3, c = '') => `<img src="${Skin.art(n)}" alt="" class="sq ${c}" style="width:${w * s}px;height:${h * s}px">`, coin = (s = 1) => px('coin', 17, 17, s > 1 ? 2 : 1);

  /* ---------- the planet (round 30) ---------- */
  // planet.js draws the world from further away. on: it stands in front, and this picture waits, still. ready: it is loaded, so nothing has to bend here any more (bow stays 0)
  // p.room: that spot is in the house. view: how the camera looks now. go: the planet takes over. back(p, v): here again. p: where he walked to on the planet, or nothing: he is still where he was. v: how the planet looked at it, { x, z, yaw, m, k, tilted }
  // fingers, clean, seize (in touch): the fingers that are down go over and come back without lifting
  const gl = { on: false, ready: false, view: () => ({ x: c.x, z: c.z, yaw: c.yaw, m: c.m, k: c.k }), go() { gl.clean?.(); if (stick) end_(); gl.on = true; vm = 0; },
    back(p, v = {}) {
      gl.on = false; X.map = mapWas = false; mapAt = -9; over = past = 1; vm = bow = 0;
      if (p) { if (out !== 2) knows('out'); if (fly) { fly = hold = false; Object.assign(b, { ...near_(home0()[0] + 33, home0()[1] + 18), y: 0 }); } stop(); end_(); Object.assign(d, { x: p.x, z: p.z, h: p.h ?? d.h, p: p.p || 'stand', y: 0 }); Object.assign(st, { step: 'free', spot: null, words: null, open: false }); out = p.room ? 0 : 2; mode = p.room ? 'room' : 'garden'; if (p.room) { const n = near_(p.x, p.z); d.x = n.x; d.z = n.z; } door = doorTo = lift = now = 0; hinge.a = hinge.v = sink = 0; u = null; still_ = t + 1.1; }
      const o = mode !== 'room'; zoom = v.m || 1; if (v.yaw !== undefined) turn = c.yaw = v.yaw; if (!deep()) turn = 0;
      if (v.tilted && deep()) { const l = look(); let m = 9, n = tilt(); for (let i = 0; i < 4; i++) { l.tilt = i; const e = Math.abs(kOf(o) - v.k); if (e < m) { m = e; n = i; } } l.tilt = n; }
      Object.assign(c, { x: v.x ?? d.x, z: v.z ?? d.z, m: zoom, k: v.k ?? kOf(o), q: o ? qOut() : qRoom() }); const row = row0() + (o ? 8 : above() ? 14 : 0); c.row = row + (mid_() - row) * low_(); dirty = true;
    } };
  // the further away, the more it stands in the middle of the screen: all the way when the planet comes
  const low_ = () => { const f = Math.max(0, Math.min(1, Math.log(.5 / c.m) / Math.log(2.45))); return f * f * (3 - 2 * f); }, plain_ = () => !fine || X.edit || window.Walk?.on || window.Walk?.room || place !== 'home' || mode === 'follow';

  /* ---------- what belongs to this family: things owned, what stands in the room, who you are ---------- */
  // deep: the 2.5D is on (it follows look().deep, but only once we stand in front). tilt: 0 low, 1 middle, 2 high, 3 straight from above. zoom: under 1 = further away, then the roof comes off. high_: under .4 the camera also climbs, until it hangs almost straight above the world
  const deep = () => deepOn ??= look().deep, tilt = () => deep() ? look().tilt ?? 1 : 1, above = () => tilt() === 3, back_ = () => Math.max(0, Math.min(1, (1 - zoom) / .62)), high_ = () => Math.max(0, Math.min(1, Math.log(.4 / zoom) / Math.log(4))), kOf = o => { const k = (o ? [.29, .4, .54, 1] : [.26, .4, .58, 1])[tilt()]; if (above() || !deep()) return k; const n = Math.min(.66, k + .2 * back_()); return n + (.96 - n) * high_(); }, qRoom = () => deep() && !above() ? like_(.0036 * (1 - .55 * back_()) * (1 - high_()), 0) : 0, qOut = () => deep() && !above() ? like_(.0056 * (1 - .68 * back_()) * (1 - high_()), 1) : 0,
    // coming near the size where the planet takes over (.5 to .25), far things get smaller in the same way as there: a lens of 36 degrees. So nothing jumps (round 30)
    like_ = (q, o) => { const w = gl.ready ? Math.max(0, Math.min(1, Math.log(.5 / zoom) / Math.LN2)) : 0; return w ? q + (Math.sqrt(1 - kOf(o) ** 2) * zoom / (V * 1.5388) - q) * w * w * (3 - 2 * w) : q; },
    face_ = v => { turn = v + 2 * Math.PI * Math.round((c.yaw - v) / (2 * Math.PI)); }, open_ = () => zoom < .86 || above() || X.map, own = () => place === 'friend' ? { wall: 'sky', rug: 'green', bed: 'red', bowl: 'yellow' } : S.use, dogN = p => 'w-' + p, bedK = () => place === 'friend' ? 'round' : st.tr && st.tr[0] === 'sleep' ? st.tr[1] : BEDS[S.use.sleep] ? S.use.sleep : 'blanket', bedTop = () => BEDS[bedK()].top;
  // Max is drawn again when his collar or hat changes (make.js), also while you only try one on in the shop. The bed takes as much room as it needs
  let wore = '', seas = 'summer|', bedNow = ''; const tmp = {};
  function suit() {
    if (!sheet) return; const q = X.wear ? { ...S.use, ...X.wear } : st.tr && ['neck', 'hat', 'face', 'body'].includes(st.tr[0]) ? { ...S.use, [st.tr[0]]: st.tr[1] } : S.use, k = [breed().id, coat().id, q.neck, q.hat, q.face, q.body, Make.bodyOf(person()), Season.now(), window.Hang?.key(), Craft.wearKey(q), !!window.Pup?.on].join();
    if (k !== wore) { const all_ = seas !== Season.now(); if (all_) { seas = Season.now(); Season.put(); for (const n in pics) delete pics[n]; } wore = k; Make.dress(breed().pre, q.neck, q.hat, coat(), q.face, person(), q.body); { const b = breed(), c = coat(); Skin.put('max', b.id === 'rottweiler' && !c.paint ? null : Make.head(b, c)); } for (const n in pics) if (/^w-|^a-w-|^portrait$/.test(n)) delete pics[n]; if (E) { if (!all_ && fine && E.rewear(sheet, Make.wear)) { E.pics = wore; Craft.rewear(Make.wear); fine.forget(Make.wear); } else { E = Scene(sheet, sheetW, ATLAS, W, H); E.pics = wore; if (fine) fine.size(E, sharp()); } dirty = true; } }
    Craft.fit(place === 'friend'); if (S.hide?.plant && place !== 'friend') delete STAND.plant; else STAND.plant ||= [-73, 27, 12, 10, 16]; if (place !== 'friend') first_(); const b_ = bedK(), gear = place === 'friend' ? [] : [...(S.use.extra || []).filter(k => kin(k) === 'lamp'), ...(S.use.fun || []), ...(st.tr && st.tr[0] === 'fun' && !S.use.fun?.includes(st.tr[1]) ? [st.tr[1]] : [])]; if (place !== 'friend') { Craft.twins(gear); Craft.fit(0); } for (let i = gear.length; i--;) if (!GEAR[gear[i]]) gear.splice(i, 1); const key_ = b_ + gear + JSON.stringify(S.turn || 0) + (S.hide?.plant || '') + Craft.sig() + place;
    if (key_ !== bedNow) {
      const fresh = !bedNow.startsWith(b_); bedNow = key_; const n_ = S.turn?.bed % 2; Object.assign(STAND.bed, BED_AT[b_], { 2: n_ ? BEDS[b_].b : BEDS[b_].a, 3: n_ ? BEDS[b_].a : BEDS[b_].b }); for (const k in GEAR) if (!gear.includes(k)) delete STAND[k]; freeKey = ''; dirty = true;
      const set = k => { const g = GEAR[k], o = S.turn?.[k] % 2, p = S.put?.[k] || tmp[k]; STAND[k] = [p[0], p[1], o ? g[1] : g[0], o ? g[0] : g[1], g[2]]; };
      // a bigger bed pushes away what stood in its place. New things look for a place of their own
      if (S.put && !st.tr && fresh) { const [x, z] = S.put.bed || STAND.bed; for (const n in STAND) if (n !== 'bed' && S.put[n] && Math.hypot((S.put[n][0] - x) / (STAND.bed[2] + STAND[n][2]), (S.put[n][1] - z) / (STAND.bed[3] + STAND[n][3])) < 1) delete S.put[n]; }
      for (const k of gear) if (S.put?.[k]) set(k); else delete STAND[k]; for (const k of gear) if (!S.put?.[k]) { const try_ = st.tr && st.tr[1] === k, p = spotFor(k); if (!p) { delete STAND[k]; if (!try_) { S.use = { ...S.use, fun: (S.use.fun || []).filter(q => q !== k), extra: (S.use.extra || []).filter(q => q !== k) }; } tmp[k] = null; continue; } tmp[k] = p; if (p[2]) S.turn = { ...S.turn, [k]: p[2] }; if (!try_) S.put = { ...S.put, [k]: [p[0], p[1]] }; set(k); }
      bedNow = b_ + gear + JSON.stringify(S.turn || 0) + (S.hide?.plant || '') + Craft.sig() + place;
    }
  }
  // what you have of a thing: how many are yours, and how many of them are stored. Your first is in S.own, more of the same are in S.more
  const sort_ = k => kin(k) === 'lamp' ? 'extra' : 'fun', placed = b => (S.use[sort_(b)] || []).filter(k => kin(k) === b), have = b => (S.own.includes(sort_(b) + '-' + b) ? 1 : 0) + (S.more?.[b] || 0), stored = b => Math.max(0, have(b) - placed(b).length), nextOf = b => { const L = placed(b); if (!L.includes(b)) return b; let n = 2; while (L.includes(b + '.' + n)) n++; return b + '.' + n; };
  // two of the same change names: place, turn and colour go along, so you see nothing of it
  function swap_(a, b) { for (const q of ['put', 'turn', 'look']) { const o = { ...S[q] }, x = o[a], y = o[b]; delete o[a]; delete o[b]; if (y !== undefined) o[a] = y; if (x !== undefined) o[b] = x; S[q] = o; } const s = sort_(a), L = S.use[s] || []; S.use = { ...S.use, [s]: L.map(k => k === a ? b : k === b ? a : k) }; bedNow = ''; }
  // while one of a kind stands in the house, the one with the plain name is there too
  function first_() { for (const s of ['fun', 'extra']) for (const k of S.use[s] || []) if (k !== kin(k) && !S.use[s].includes(kin(k))) swap_(k, kin(k)); }
  // back in the store: it stays yours
  function store_(k) { const s = sort_(k); if (using?.k === k) stop(); S.use = { ...S.use, [s]: (S.use[s] || []).filter(q => q !== k) }; bedNow = ''; suit(); dirty = true; }
  const person = () => st.who || S.me[kidView() ? 'kid' : 'you'] || DEFAULT, DEFAULT = { who: 'woman', hair: 'brown', top: 'coral', low: 'blue', skin: 'warm' };
  const cols = m => ({ 5: PEOPLE.c.skin[m.skin], 6: PEOPLE.c.hair[m.hair], 7: PEOPLE.c.top[m.top], 8: PEOPLE.c.low[m.low], 9: PEOPLE.c.shoe.grey });
  const night = () => S.setup && (S.t >= hm(22) || S.t < hm(6, 30)), asleep = () => S.setup && !roused && (hearts() === 0 || (night() && !jobs().length && !out));
  const jobs = () => S.away && parent() ? [] : gameJobs();

  /* ---------- needs: five rows of 0 to 10. The hearts are the middle of all five ---------- */
  const NEED = [['toilet', 'Toilet', 'poo'], ['food', 'Food', 'bone'], ['water', 'Water', 'drop'], ['walk', 'Walk', 'paw'], ['play', 'Play', 'ball']], GOOD = { toilet: 'feels better', food: 'is full and happy', water: 'had a good drink', walk: 'is happily tired', med: 'took the tablet', teeth: 'has clean teeth', other: 'says thank you', mess: 'has a clean floor' };
  const hearts = (n = S.need) => Math.round(Object.values(n).reduce((a, q) => a + q, 0) / 5), part = (i, n) => Math.max(0, Math.min(2, n - 2 * i)), diff = (a, q) => [0, 1, 2, 3, 4].filter(i => part(i, a) !== part(i, q));
  function change(by, main) {
    const a = S.need, n = {}, row = {}; for (const k in a) { n[k] = Math.max(0, Math.min(10, a[k] + (by[k] || 0))); row[k] = diff(a[k], n[k]); }
    const hit = diff(hearts(a), hearts(n)); S.need = n; save(); Object.assign(st, { hit, row, chip: main || null, was: a }); draw(); later(620, () => { st.was = null; draw(); }); later(950, () => { st.hit = []; st.row = {}; draw(); }); later(2600, () => { st.chip = null; draw(); });
  }
  // time went by: a job that is late costs hearts at once, and a little more every hour after that
  function passed(a, z) {
    const by = {}, add = (k, n) => { by[k] = (by[k] || 0) + n; }, all = n => NEED.forEach(q => add(q[0], n));
    for (const q of S.tasks) { if (q.done) continue; const soft = trial(q), due = q.at + (soft ? LOST : q.wait), own = q.kind in S.need; if (soft && crossed(q, GRACE, a, z) && own) add(q.kind, -2); if (due > a && due <= z) { own ? add(q.kind, -4) : all(-1); all(-1); } else if (due <= a) { const h = Math.floor((z - due) / 60) - Math.floor((a - due) / 60); if (h) { own ? add(q.kind, -h) : 0; if (h > 1) all(-Math.floor(h / 2)); } } }
    if (Math.floor(z / 360) > Math.floor(a / 360)) add('play', -1); const main = Object.entries(by).sort((p, q) => p[1] - q[1])[0]; if (main && Object.values(by).some(Boolean)) change(by, main[0]);
  }

  /* ---------- drawing the screen round the picture ---------- */
  const icons = k => { const n = (st.was || S.need)[k], f = st.row[k] || [], i = NEED.find(q => q[0] === k)[2]; return `<span class="five">${[0, 1, 2, 3, 4].map(j => `<i class="${f.includes(j) ? 'hit' : ''}">${px('n-' + i + ['-empty', '-half', ''][part(j, n)], 8, 7)}${f.includes(j) ? px('n-' + i + '-white', 8, 7, 3, 'wh') : ''}</i>`).join('')}</span>`; };
  const when = k => { if (k === 'play') return ['Any time', '']; const L = S.tasks.filter(q => q.kind === k), o = L.filter(q => !q.done).sort((a, q) => a.at - q.at)[0]; if (kidView() && test()) return L.some(isLate) ? ['Late', 'late'] : o || !L.length ? ['', ''] : ['All done', '']; return !o ? [L.length ? 'All done' : 'No jobs', ''] : isLate(o) ? ['Late', 'late'] : isDue(o) ? ['Now', 'late'] : [time(o.at), '']; };
  function draw() {
    if (typeof badges === 'function') badges(); dirty = true; suit(); if (!E) return; const on = S.setup && !el('app').classList.contains('first') && st.step !== 'game', n = hearts(st.was || S.need), s = stat(), sheetOn = S.tab !== 'dog';
    put('hud', !on ? '' : `<button class="hearts" data-do="needs" aria-expanded="${st.open}" aria-label="${n / 2} of 5 hearts. What ${esc(S.name)} needs">${[0, 1, 2, 3, 4].map(i => `<i class="${st.hit.includes(i) ? 'hit' : ''}">${px(['s-empty', 's-half', 's-heart'][part(i, n)], 8, 7)}${st.hit.includes(i) ? px('s-white', 8, 7, 3, 'wh') : ''}</i>`).join('')}<b style="transform:${st.open ? 'scaleY(-1)' : 'none'}">${px('more', 7, 5)}</b></button>${window.Aim?.flag() || ''}<button class="money" data-do="shop" aria-label="${s.coins} coins. Shop, your things and prizes"><span id="coins"><i>${st.plus ? '+' + st.plus : ''}</i>${s.coins}</span>${coin(3)}</button>`);
    put('needs', !on || !st.open || sheetOn ? '' : NEED.map(([k, l]) => { const [w, c2] = when(k); return `<button data-do="need:${k}" class="${c2 ? 'due' : ''}" aria-label="${l}, ${S.need[k] / 2} of 5${w ? ', ' + w : ''}">${icons(k)}<span>${l}</span><em>${w}</em></button>`; }).join(''));
    put('chip', !on || !st.chip || st.open || sheetOn ? '' : `${icons(st.chip)}<span>${NEED.find(q => q[0] === st.chip)[1]}</span>`);
    const m = gl.on ? on && X.farTalk?.() || null : on && !sheetOn && !Tour_() && (!st.open || st.words) ? stays(talk()) : null, was = seen.words; if (m && (m.w || 'slim') !== was) { seen.words = m.w || 'slim'; el('bubble').classList.toggle('b'); }
    put('bubble', !m ? '' : m.slim ? `<div class="paper slim hasx">${m.slim}</div><button class="x" data-do="hush" aria-label="Close"></button>` : `<div class="paper${m.x ? ' hasx' : ''}"><p aria-live="polite">${m.w}</p>${m.small ? `<p class="less">${m.small}</p>` : ''}${m.toys ? `<div class="toys">${m.toys}</div>` : ''}${m.form || ''}${m.L?.length ? `<div class="acts">${m.L.map(([l, a, y]) => `<button data-do="${a}" class="${y ? 'yes' : 'no'}">${l}</button>`).join('')}</div>` : ''}</div><div class="tip"></div>${m.x ? `<button class="x" data-do="${m.x}" aria-label="Close"></button>` : ''}`);
    el('bubble').style.setProperty('--tail', tail + 'px');
    const g_ = m ? null : hint || (on && !sheetOn && X.goal?.()), g1 = g_ && `${g_.h || (g_.i ? tag(g_.i, {}, 2) : '')}<span>${esc(g_.w)}</span>`; put('hint', !g_ ? '' : g_ === hint ? `<button class="g" data-do="hint">${g1}</button><button class="x" data-do="hinthush" aria-label="Close this tip"></button>` : `<button class="g" data-do="hint">${g1}</button><button class="x" data-do="${g_.k === 'done' ? 'flashoff' : 'shutmsg:g-' + g_.k}" aria-label="Close this reminder"></button>`); el('hint').classList.toggle('goal', !!g_ && !hint); el('hint').classList.toggle('yay', g_?.k === 'done');
    { const H = el('held'), on_ = held_() && S.tab === 'dog' && !grip.drop; H.hidden = !on_; if (on_) { H.classList.toggle('noturn', !turns(grip)); H.classList.toggle('nowheel', !window.Edit?.may()); } const B = el('heldb'), can = on_ && !!window.Edit?.may(); if (B.hidden === can) B.hidden = !can; }
  }
  // the box at the top is where messages come in, and they go again. A line that only tells you how he is stays a few seconds.
  // A reminder has a cross: closed is closed, for today (S.shut). The number on the menu still counts it, and a job that gets late says so once more
  const shut_ = k => !!S.shut?.[k]; let calmFor = '', calmTo = 0;
  // every other message has a cross too (round 19). Closed, it stays away until there is something new to say. The two that cannot wait come back after a minute
  let hush = '', hushTo = 0; const saysNow = m => (m.w || m.slim || '') + (st.spot || '');
  function stays(m) {
    if (!m) { if (!stick && !grip) hush = ''; return m; } if (hush) { if (hush === saysNow(m) && performance.now() < hushTo) return null; hush = ''; } if (!m.x && !['trip', 'room'].includes(st.step)) m.x = 'hush';
    if (m.key) { if (shut_(m.key)) return null; m.x = 'shutmsg:' + m.key; } if (!m.idle) return m;
    const k = m.w + (m.small || '') + out; const n = performance.now(); if (k !== calmFor) { calmFor = k; calmTo = n + 7000; later(7050, draw); } return n < calmTo ? m : null;
  }

  // what the bubble says now
  function talk() {
    const N = esc(S.name), p = st.spot && GAMES[st.spot], x = X.talk?.(!!(stick || grip)); if (x !== undefined) return x;
    if (st.words) return { w: st.words };
    if (stick || grip) return null;
    if (out && st.step !== 'toys') return p ? window.Steps?.shutTalk(st.spot) || { w: p[1], small: p[2](), L: [['Play', 'play', 1], ['Look around', 'roam']] } : null;
    if (st.step === 'toys') return { w: 'Which toy?', toys: SHELF.find(q => q[0] === 'toy')[2].filter(q => S.own.includes('toy-' + q[0])).map(([k, n]) => `<button data-do="kick:t-${k}" aria-label="${n}">${tag('t-' + k)}</button>`).join(''), L: canShop() ? [['More: the shop', 'shop']] : [], x: 'basket' };
    if (st.step === 'care') return { w: `What does ${N} need?`, toys: CARE.map(([k, l, i]) => `<button class="spot six" data-do="give:${k}"><span>${i === 'wipe' ? tag('prints') : icA(i)}</span>${l}</button>`).join(''), x: 'care' };
    if (st.news) return { w: st.news };
    if (using) return { w: `${N} ${USES[kin(using.k)].w}` };
    if (S.away && parent()) return { key: 'away', w: `${N} is at ${esc(S.away.who)}’s`, L: [[`How is ${N}?`, 'you', 1]] };
    const L = jobs().filter(q => q.emg || q.id === st.sel || !shut_(jobKey(q))), j = L.find(q => q.id === st.sel) || L[0], check = parent() && test() && S.tasks.find(q => q.done?.check);
    if (hearts() === 0) return { w: `${N} fell asleep waiting. Do a job to wake him up`, L: [['Do one now', 'wake', 1]] };
    if (j) {
      if (j.mess) return { key: jobKey(j), w: `${N} had an accident`, L: [[st.scrub ? `Scrub again ${3 - st.scrub}` : 'Clean it up', 'scrub:' + j.id, 1]] };
      if (j.emg) return { w: `${N} needs the toilet now!`, small: 'Wake up a grown-up and go together', L: [['Go outside', 'yes:' + j.id, 1]] };
      const more = L.length > 1 ? `${L.length - 1} more after this` : isLate(j) ? `${test() ? `${esc(j.name)} was at` : 'It was due at'} ${time(j.at)}` : '';
      return { key: jobKey(j), w: esc(askWords(j)), small: more, L: [[how(j) === 'photo' ? 'Take a photo' : kidView() ? JOBS[j.kind][2].replace('NAME', N) : 'Yes', 'yes:' + j.id, 1], ...(kidView() ? [] : [['Done earlier', 'earlier:' + j.id]]), ['Not yet', 'wait:' + j.id]] };
    }
    if (check && !shut_('look-' + check.id)) return { key: 'look-' + check.id, w: `${esc(S.kid.name)} sent a photo`, L: [['Look at it', 'check:' + check.id, 1]] };
    if (carer() && S.away.asked) return { w: `How is ${N}?`, L: [['Send a photo', 'hello', 1]] };
    if (kidView() && S.paws && S.t >= S.paws.at + 15 && !shut_('paws')) return { key: 'paws', w: `${N} has muddy paws`, L: [['Wipe his paws', 'give:paws', 1]] };
    if (kidView() && test()) return asleep() ? { idle: 1, w: `${N} is asleep` } : { idle: 1, w: `${N} is happy`, L: [[`Look after ${N}`, 'care', 1]] };
    const nx = upNext(); return { idle: 1, w: night() ? `${N} is asleep` : `${N} is happy`, small: nx ? `Next: ${esc(nx.name)} at ${time(nx.at)}` : 'All done for today!' };
  }
  const jobKey = q => `${q.id}-${q.mess ? 'mess' : isLate(q) ? 'late' : 'due'}`;
  const say = (w, ms = 2800) => { hush = ''; st.words = w; draw(); const id = say.id = {}; later(ms, () => { if (say.id === id) { st.words = null; draw(); } }); };

  /* ---------- pictures of single things, for buttons, lists, lessons and games ---------- */
  const canvasOf = i => { const q = document.createElement('canvas'); q.width = i.w; q.height = i.h; const x = q.getContext('2d'), m = x.createImageData(i.w, i.h); new Uint32Array(m.data.buffer).set(i.px); x.putImageData(m, 0, 0); return q; };
  function sprite(n, use, m) { const k = n + JSON.stringify([use || 0, m || person()]); return pics[k] ||= canvasOf(E.icon(n, { ...paintOf({ ...S.use, ...use }), ...cols(m || person()) }, null)); }
  const url = (n, use, m) => { const q = sprite(n, use, m); return Skin.url(q); }, tag = (n, use, s = 3, m) => { const q = ATLAS.r[n]; if (!q) return ''; return `<img class="sq" src="${url(n, use, m)}" alt="" style="width:${q[2] * s}px;height:${q[3] * s}px">`; };
  const max = p => { const [n, a] = { drink: ['eat', 'side'], eat: ['eat', 'side'], sleep: ['sleep', 'side'], bow: ['bow', 'side'], walk1: ['walk1', 'side'], sock: ['sock', 'front3'] }[p] || [p, 'front3'], k = dogN(`${n}-${a}`); return url(ATLAS.r[k] ? k : dogN('sit-front3')); };

  /* ---------- Max, the camera, the door, you ---------- */
  // where the things in the room stand: S.put holds what you moved
  const put_ = k => grip && grip.k === k ? [grip.x, grip.z] : place === 'home' && S.put?.[k] || STAND[k], up_ = k => grip && grip.k === k ? grip.y : 0, ang_ = k => grip && grip.k === k ? grip.a : (S.turn?.[k] || 0) * Math.PI / 2, bed_ = () => { const [x, z] = put_('bed'); return { x, z: z + (bedK() === 'royal' ? 5 : bedK() === 'sofa' ? 4 : 1) }; };
  // in the room nothing is walked through: every thing takes up its own space and a bit more for his body. Squares of 4
  // the house can have more rooms (World3.rooms), with ways through between them (World3.gaps) and big things along the walls (World3.kit). now: the room he is in
  let GX = 45, GZ = 42, gx0 = -88; const gx = i => gx0 + i * 4, gz = j => 13 + j * 4, wide_ = 7, home0 = () => { const o = World3.rooms[now]; return !now || !o ? HOME : [(o.x1 + o.x2) / 2, o.z1 + Math.min(100, (o.z2 - o.z1) * .62)]; };
  const through = (x, z, a, b) => World3.gaps.some(g => g.v ? Math.abs(x - g.c) < a && z > g.p - b && z < g.q + b : Math.abs(z - g.c) < a && x > g.p - b && x < g.q + b), within = (x, z, a, b, e) => World3.rooms.some(o => x > o.x1 + a && x < o.x2 - a && z > o.z1 + b && z < o.z2 - e), off_ = (x, z, a, b) => World3.kit.every(q => grip && grip.f === q || Math.abs(x - q.x) > q.a + a || Math.abs(z - q.z) > q.b + b) && !World3.tubIn(x, z, 4 + a);
  // outside the roof stays on. Only when the house stands between him and you, you look through it
  let hidAt = -9; const hidden_ = () => { const a = Math.sin(c.yaw), b_ = Math.cos(c.yaw), far = Math.min(320, (c.m < .5 && c.m > .29 ? 112 : 84) * Math.sqrt(1 - c.k * c.k) / c.k, 1 / c.q); for (let q = 6; q < far; q += 10) { const x = d.x - a * q, z = d.z + b_ * q; if (World3.rooms.some(o => x > o.x1 - 16 && x < o.x2 + 16 && z > o.z1 - 8 && z < o.z2 + 8)) return true; } return false; };
  const roomFree = (x, z) => (within(x, z, 9.5, 12, 11) || through(x, z, 8, 14)) && off_(x, z, 7, 6) && Season.extra.every(q => Math.abs(x - q.x) > q.a + 5 || Math.abs(z - q.z) > q.b + 4) && Object.keys(STAND).every(k => { if (grip && grip.k === k) return true; if (k === 'runway') { const p = from_(k, [0, -53]), o = S.turn?.runway % 2; return Math.abs(x - p.x) > (o ? 7 : 22) + 6 || Math.abs(z - p.z) > (o ? 22 : 7) + 6; } const [a, b] = put_(k), q = STAND[k]; return ((x - a) / (q[2] + wide_)) ** 2 + ((z - b) / (q[3] + wide_ - 1)) ** 2 > 1; });
  // his nose is well in front of his middle: it stays out of things too (but may go through the door)
  const nose_ = (x, z) => out ? World3.swim(x, z) || x > 12 && x < 48 && z > -20 || World3.inside(x, z) > 0 : z < 0 && World3.swim(x, z) || World3.tubIn(x, z, 13) || (x > 12 && x < 48 && z < 20 || within(x, z, 1.5, 4, 3) || through(x, z, 15, 6)) && off_(x, z, 1, 1) && Object.keys(STAND).every(k => { if (k === 'runway') return true; const [a, b] = put_(k), q = STAND[k]; return ((x - a) / (q[2] + 1)) ** 2 + ((z - b) / (q[3] + 1)) ** 2 > 1; });
  const line = (a, b, f = roomFree) => { const n = Math.ceil(Math.hypot(a.x - b.x, a.z - b.z) / 2); for (let i = 1; i <= n; i++) if (!f(a.x + (b.x - a.x) * i / n, a.z + (b.z - a.z) * i / n)) return false; return true; };
  function near_(x, z, f = roomFree) { if (f(x, z)) return { x, z }; for (let q = 3; q < 420; q += 3) for (let a = 0; a < 24; a++) { const X = x + Math.cos(a * .2618) * q, Z = z + Math.sin(a * .2618) * q; if (f(X, Z)) return { x: X, z: Z }; } return { x, z }; }
  function roomWay(a, b, strict) {
    { const L = World3.rooms, x1 = Math.min(...L.map(o => o.x1)), x2 = Math.max(...L.map(o => o.x2)), z2 = Math.max(...L.map(o => o.z2)); gx0 = x1 + 5.5; GX = Math.ceil((x2 - x1 - 11) / 4) + 1; GZ = Math.ceil((z2 - 24) / 4) + 1; }
    b = near_(b.x, b.z); a = near_(a.x, a.z); if (line(a, b)) return [b]; const cell = p => Math.max(0, Math.min(GZ - 1, Math.round((p.z - 13) / 4))) * GX + Math.max(0, Math.min(GX - 1, Math.round((p.x - gx0) / 4))), key = JSON.stringify([S.put, place, grip && grip.k, World3.rooms.map(o => [o.x1, o.x2, o.z1, o.z2, o.k]), World3.kit.map(q => [q.x, q.z, q.t]), S.turn, Object.keys(STAND), Season.extra.map(q => [q.x, q.z]), World3.tubs]);
    if (key !== freeKey) { freeKey = key; free_ = new Uint8Array(GX * GZ); for (let i = 0; i < GX * GZ; i++) free_[i] = roomFree(gx(i % GX), gz(i / GX | 0)) ? 1 : 0; }
    const s = cell(b), g = cell(a), cost = new Float32Array(GX * GZ).fill(1e9), next = new Int32Array(GX * GZ).fill(-1), B = [[s]]; cost[s] = 0;
    for (let c_ = 0; c_ < B.length; c_++) for (const i of B[c_] || []) { if (cost[i] < c_) continue; const x = i % GX, y = i / GX | 0; for (let q = 0; q < 8; q++) { const X = x + [1, -1, 0, 0, 1, 1, -1, -1][q], Y = y + [0, 0, 1, -1, 1, -1, 1, -1][q], j = Y * GX + X; if (X < 0 || Y < 0 || X >= GX || Y >= GZ || !free_[j] && j !== g) continue; const n = c_ + (q > 3 ? 7 : 5); if (n < cost[j]) { cost[j] = n; next[j] = i; (B[n] ||= []).push(j); } } }
    if (next[g] < 0) return strict ? null : [b]; const L = [a]; for (let i = next[g]; i >= 0 && i !== s; i = next[i]) L.push({ x: gx(i % GX), z: gz(i / GX | 0) }); L.push(b); const o = []; let i = 0; while (i < L.length - 1) { let j = L.length - 1; while (j > i + 1 && !line(L[i], L[j])) j--; o.push(L[j]); i = j; } return o;
  }
  // beside a bowl: on the side where there is room, looking at it
  const side_ = k => { const [x, z] = put_(k), L = [[-21, 3], [21, 3], [-19, 9], [19, 9], [-17, -9], [17, -9]].map(q => ({ x: x + q[0], z: z + q[1] })), p = L.find(q => roomFree(q.x, q.z)) || near_(x - 21, z + 3); return { ...p, h: Math.atan2(x - p.x, p.z - z) }; };
  // with his head in the bowl: beside it as you see it now, his nose over the middle, and the near edge of the bowl in front of his mouth
  const dip_ = (k, q) => { const [x, z] = put_(k), s = (q.x - x) * Math.cos(turn) + (q.z - z) * Math.sin(turn) < 0 ? -1 : 1, a = 12 * s, f = -1.5; return { x: x + a * Math.cos(turn) - f * Math.sin(turn), z: z + a * Math.sin(turn) + f * Math.cos(turn), h: turn + (s < 0 ? Math.PI / 2 : -Math.PI / 2) }; };
  const rest = () => { const n = near_(...home0()); HM = [n.x, n.z]; Object.assign(d, asleep() ? { ...bed_(), h: 3.6, p: 'sleep', y: 0 } : { x: HM[0], z: HM[1], h: 3.55, p: 'sit', y: 0 }); dirty = true; };
  // a way through the room goes round the things in it. Outside the ways come from world.js
  const go_ = (points, f, sp = 92) => { const L = []; let a = d; for (const p of points) { if (!out && a.z > 10 && p.z > 12 && place === 'home' && !p.straight) { const w = roomWay(a, p); w[w.length - 1] = { ...w[w.length - 1], do: p.do }; L.push(...w); } else L.push(p); a = p; } way = L; then = f; speed = sp; }, stop = () => { way = then = null; aim = null; lead = 0; still_ = 0; busyWith = gait = carry = fx = null; if (using) { using = null; if (!out && !stick) Object.assign(d, near_(d.x, d.z)); } hid = false; d.y = 0; idleAt = t + (S.use.fun?.length ? r(3, 6) : r(5, 9)); };
  const row0 = () => U + Math.max(74, V - 126);
  function garden() { u = null; Object.assign(d, { x: 8, z: -106, h: 3.5, p: 'sit', y: 0 }); out = 2; mode = 'garden'; door = doorTo = 0; hinge.a = hinge.v = sink = 0; turn = 0; Object.assign(c, { x: 8, z: -106, yaw: turn, k: kOf(1), q: qOut(), row: row0() + 8, m: zoom }); }
  /* ---------- the things he uses by himself ---------- */
  // at: where he stands, seen from the thing (right, forward). in: where he is while he uses it, else the same place. s: how long. w: what the box says. look: which picture the thing has meanwhile
  const USES = {
    tv: { at: [0, 36], s: 15, w: 'is watching TV', look: () => 1 + (Math.floor(t * 1.4) & 1) }, kettle: { at: [4, 25], s: 13, w: 'is having tea' }, mill: { at: [-38, 0], in: [-7, 0], s: 12, w: 'is out for a run', look: () => Math.floor(t * 12) & 1 },
    tub: { at: [0, 36], in: [0, 0], s: 14, w: 'is in the hot tub', look: () => Math.floor(t * 4) & 1 }, bear: { at: [4, 27], s: 11, w: 'is having a cuddle' }, disco: { at: [0, 29], s: 11, w: 'is dancing', look: () => 1 + Math.floor(t * 5) % 3 },
    piano: { at: [0, 27], s: 11, w: 'is playing the piano' }, easel: { at: [25, 13], s: 12, w: 'is painting' },
  };
  let using = null, aim = null, art = {}, lastUse = null, bits = [];
  // a place beside or on a thing, in the room. The thing may be turned
  const from_ = (k, [a, b_]) => { [a, b_] = Craft.spot(k, [a, b_]); const [x, z] = put_(k), n = (S.turn?.[k] || 0) * Math.PI / 2; return { x: x + a * Math.cos(n) - b_ * Math.sin(n), z: z + a * Math.sin(n) + b_ * Math.cos(n) }; }, dirH = (a, q) => Math.atan2(q.x - a.x, a.z - q.z);
  // where he can really stand to use it, or null when something is in the way
  function spot_(k) { if (!STAND[k]) return null; const p = from_(k, USES[kin(k)].at), q = near_(p.x, p.z); return Math.hypot(q.x - p.x, q.z - p.z) < 13 && roomWay({ x: 30, z: 20 }, q, 1) ? q : null; }
  // nothing stands between him and the thing
  const seen_ = k => { const p = spot_(k); if (!p) return false; const [x, z] = put_(k); for (let i = 0; i < 9; i++) { const X = p.x + (x - p.x) * i / 9, Z = p.z + (z - p.z) * i / 9; for (const q in STAND) if (q !== k && q !== 'bed') { const [a, b_] = put_(q); if (((X - a) / (STAND[q][2] + 2)) ** 2 + ((Z - b_) / (STAND[q][3] + 2)) ** 2 < 1) return false; } } return true; };
  // nothing tall stands between him and you while he uses it
  const clear_ = k => { const p = spot_(k); if (!p) return false; const X = -Math.sin(HOME[3] || .35), Z = Math.cos(HOME[3] || .35); for (const q in STAND) if (q !== k && ['bear', 'tv', 'piano', 'easel', 'disco', 'mill', 'plant'].includes(kin(q)) || q !== k && New.tall.has(kin(q))) { const [a, b_] = put_(q); for (let i = 12; i < 62; i += 8) if (Math.abs(p.x + X * i - a) < STAND[q][2] + 5 && Math.abs(p.z + Z * i - b_) < STAND[q][3] + 3) return false; } return true; };
  const gearLook = k => using && using.k === k && using.on && USES[kin(k)].look ? USES[kin(k)].look() || 0 : art[k] || 0, bit = (n, x, y, z, vy = 14, s = 1.6) => { bits.push({ n, x, y, z, vy, s, t0: t }); };
  const tune = (L, i, v_ = .03) => { const f = L[i % L.length]; if (f && S.sound !== false && S.tab === 'dog') MiniGames.api.beep(f, .16, 'triangle', v_); };
  function useIt(k, asked) {
    if (asked) { const b = kin(k); if (['runway', 'cake'].includes(b)) { if (b !== k) { swap_(k, b); suit(); k = b; } if (X.use?.(k)) return true; } else if (X.use?.(k)) return true; }
    const U_ = USES[kin(k)], p = U_ && spot_(k); if (!p) { if (asked) say(`Something’s in the way. Move it so ${esc(S.name)} can get there`, 2400); return false; } stop(); st.open = false; lastUse = k; busyWith = 'walk'; aim = { k }; idleAt = t + 60;
    go_([p], () => { const c_ = from_(k, [0, 0]); Object.assign(d, { p: 'stand', h: dirH(d, c_) }); using = { k, aim, back: p, on: 0, t0: t, n: 0, beat: -1 }; busyWith = 'use'; if (kin(k) === 'easel') { art[k] = 0; X.unpaint?.(k); } if (kin(k) === 'tv') carry = 't-remote'; draw(); }, asked ? 100 : 62); return true;
  }
  // every moment he uses something. First he gets ready (on: 0), then he does it until the time is over, then he leaves it
  function useTick(dt) {
    if (!STAND[using.k] || grip && grip.k === using.k) { stop(); d.p = 'sit'; return; }
    const q = using, kk = q.k, k = kin(kk), U_ = USES[k], e = t - q.t0, c_ = from_(kk, [0, 0]), to = dirH(d, c_), n = Math.floor(e * 4), tick = n !== q.beat, see = c.yaw + 3.55; q.beat = n; if (e > U_.s) return useEnd();
    if (k === 'tv') { d.h = to; if (!q.on) { d.p = 'sit'; if (e > 1.1) { q.on = 1; tune([660], 0, .04); draw(); } } else { if (e > 1.9) carry = null; d.p = e % 5 > 3.9 ? (n & 1 ? 'bow' : 'thirsty') : 'sit'; } }
    if (k === 'kettle') { d.h = to; const s = from_(kk, [-5, 0]); if (e < 4.4) { q.on = 1; d.p = 'sit'; if (tick && e > .8) bit('steam', s.x + Math.sin(n * 2) * 2, 24, s.z, 16, 1.1); if (tick && e > 3 && n % 2 === 0) tune([1180, 1240], n); } else { d.h = see; carry = 't-cup'; d.p = e % 3 > 2 ? 'thirsty' : 'sit'; if (tick && n % 3 === 0) bit('steam', d.x + Math.sin(d.h) * 11, 16, d.z - Math.cos(d.h) * 11 + 1, 10, .9); } }
    if (k === 'mill') { const w = from_(kk, U_.in); if (!q.on) { const f = Math.min(1, e / .6); d.x = q.back.x + (w.x - q.back.x) * f; d.z = q.back.z + (w.z - q.back.z) * f; d.y = f > .15 ? 5 : 0; d.p = n & 1 ? 'walk1' : 'walk2'; d.h = dirH(q.back, w); if (f === 1) { q.on = 1; draw(); } } else { const sp = 7 + Math.min(5, e * .8); d.y = 5; d.p = Math.floor(t * sp) & 1 ? 'walk1' : 'walk2'; if (e > 8 && tick && n % 2) bit('pour-w', d.x + Math.sin(d.h) * 9, 27, d.z, 6, .6); } }
    if (k === 'tub') { const w = from_(kk, [U_.in[0] + (X.share || 0), U_.in[1]]); if (!q.on) { const f = Math.min(1, e / .55); d.x = q.back.x + (w.x - q.back.x) * f; d.z = q.back.z + (w.z - q.back.z) * f; d.y = Math.sin(f * Math.PI) * 20 + 2 * f; d.p = 'jump'; d.h = dirH(q.back, w); if (f === 1) { q.on = 1; for (let i = 0; i < 9; i++) bit('pour-w', w.x + r(-9, 9), 14, w.z + r(-7, 7), r(20, 44), .6); if (S.sound !== false) MiniGames.api.beep(180, .2, 'sine', .05, 90); draw(); } } else { d.y = 1 + Math.sin(t * 2) * .7; d.x += (w.x - d.x) * Math.min(1, dt * 4); d.z += (w.z - d.z) * Math.min(1, dt * 4); d.h = see; d.p = e % 6 > 4.6 ? 'thirsty' : 'sit'; if (tick) bit('bub', w.x + r(-17, 17), 12, w.z + r(-14, 14), 9, 1.3); } }
    if (k === 'couch') { const w = from_(kk, [U_.in[0] + (X.share || 0), U_.in[1]]);   // share: a friend sits there too (share.js)
      if (!q.on) { const f = Math.min(1, e / .5); d.x = q.back.x + (w.x - q.back.x) * f; d.z = q.back.z + (w.z - q.back.z) * f; d.y = Math.sin(f * Math.PI) * 12 + 12 * f; d.p = 'jump'; d.h = dirH(q.back, w); if (f === 1) { q.on = 1; draw(); } } else { d.y = 12; d.x += (w.x - d.x) * Math.min(1, dt * 4); d.z += (w.z - d.z) * Math.min(1, dt * 4); const nap = e > 4 && e < 12; gait = nap ? ['sleep'] : null; d.p = nap ? 'sleep' : 'sit'; d.h = nap ? 1.9 + c.yaw : see; if (nap && tick && n % 6 === 0) bit('z1', d.x - 6, 32, d.z + 2, 12, 1.4); } }
    X.useTick?.(k, { q, kk, e, to, n, tick, dt });   // the new things (newfun.js)
    if (k === 'bear') { d.h = to + .35; q.on = 1; if (e < 2) { d.p = e % 1 > .5 ? 'bow' : 'stand'; } else { const w = from_(kk, [2, 20]); d.x += (w.x - d.x) * Math.min(1, dt * 4); d.z += (w.z - d.z) * Math.min(1, dt * 4); gait = ['sleep']; d.p = 'sleep'; d.h = 1.9 + c.yaw; if (tick && n % 5 === 0) bit('heartp', d.x + r(-8, 8), 18, d.z + 3, 12, 1.8); } }
    if (k === 'disco') { q.on = 1; const L = [['stand', 0], ['jump', -.8], ['stand', 0], ['jump', .8], ['bow', .4], ['jump', 0], ['bow', -.4], ['jump', .8]][Math.floor(e * 3.2) % 8]; d.p = L[0]; d.h = see + L[1]; d.y = L[0] === 'jump' ? 3 : 0; if (tick) tune([262, 0, 330, 392, 0, 392, 330, 294, 262, 0, 349, 440, 0, 392, 330, 294], n); if (tick && n % 2) bit(n % 4 === 1 ? 'note1' : 'note2', c_.x + r(-9, 9), 28, c_.z + 2, 15, 1.7); }
    if (k === 'piano') { q.on = 1; d.h = to; d.p = 'jump'; d.y = Math.floor(e * 4) % 4 === 1 ? 2 : 0; if (tick) tune([523, 523, 784, 784, 880, 880, 784, 0, 698, 698, 659, 659, 587, 587, 523, 0], n, .035); if (tick && n % 3 === 0) bit(n % 2 ? 'note1' : 'note2', c_.x + r(-16, 16), 36, c_.z + 2, 15, 1.7); }
    if (k === 'easel') { if (!q.on) q.on = 1; art[kk] = e > 7.4 ? X.model?.(kk) ? 3 : 2 : e > 3.2 ? 1 : 0; if (e < 9.6) { carry = 't-brush'; d.h = to; d.p = Math.floor(e * 2) % 3 === 2 ? 'jump' : 'stand'; } else { carry = null; d.h = see; d.p = 'bow'; if (tick && n % 2) bit('spark', c_.x + r(-12, 12), 38, c_.z + 2, 6, .8); } }
  }
  function useEnd() {
    const q = using, k = kin(q.k), out_ = () => { using = aim = null; carry = gait = null; d.y = 0; Object.assign(d, near_(q.back.x, q.back.z)); d.p = 'stand'; busyWith = null; idleAt = t + r(3, 6); draw(); };
    if (k === 'tub') { out_(); window.Bath?.soak(); busyWith = 'pose'; for (let i = 0; i < 16; i++) later(i * 40, () => { if (busyWith !== 'pose') return; d.h = c.yaw + 3.9 + (i & 1 ? .34 : -.34); if (i % 2 === 0) bit('pour-w', d.x + r(-12, 12), 20, d.z + 2, 26, .5); dirty = true; }); return later(760, () => { if (busyWith === 'pose') { busyWith = null; d.p = 'sit'; d.h = c.yaw + 3.55; idleAt = t + r(5, 9); dirty = true; } }); }
    out_(); d.p = 'sit'; d.h = c.yaw + 3.55;
  }
  // a look in another room: at the fridge, a nap on your bed, a shake by the bath
  function visit_(hold_, back) {
    const L = World3.kit.filter(q => ['f-kitchen', 'f-fridge', 'bed', 'f-tub', 'f-books', 'f-wardrobe'].includes(q.n)), R_ = World3.rooms.map((o, i) => ({ o, i })).filter(q => q.i !== now); if (!R_.length) return false; const q = L.length && Math.random() < .8 ? one(L) : null, c_ = q ? { x: q.x + (q.t === 1 ? -1 : q.t === 3 ? 1 : 0) * (q.a + 20), z: q.z + (q.t & 1 ? 0 : q.t === 2 ? -1 : 1) * (q.b + 18) } : (o => ({ x: (o.x1 + o.x2) / 2 + r(-20, 20), z: (o.z1 + o.z2) / 2 + r(-14, 20) }))(one(R_).o), p = near_(c_.x, c_.z); if (Math.hypot(p.x - c_.x, p.z - c_.z) > 34 || !roomWay(d, p, 1)) return false; const h = q ? dirH(p, q) : 3.4 + r(-.5, .5), home = () => { busyWith = 'wait'; const n = near_(...home0()); go_([n], () => { stop(); d.p = 'sit'; d.h = c.yaw + 3.55; }, 60); };
    go_([p], () => {
      if (q?.n === 'bed') { Object.assign(d, { x: q.x, z: q.z + 8, y: q.h, h: 1.9 + c.yaw }); gait = ['sleep']; d.p = 'sleep'; busyWith = 'pose'; let n = 0; const z_ = () => { if (busyWith !== 'pose') return; bit('z1', d.x - 6, q.h + 20, d.z + 2, 12, 1.4); if (++n < 7) later(900, z_); else { gait = null; d.y = 0; Object.assign(d, near_(q.x + q.a + 20, q.z + 20)); d.p = 'stand'; home(); } }; return z_(); }
      if (q?.n === 'f-fridge' || q?.n === 'f-kitchen') return hold_('jump', h, 1.2, () => hold_('hungry', h, 2.4, home)); if (q?.n === 'f-tub') return hold_('thirsty', h, 1.6, () => hold_('bow', h, 1.2, home)); hold_('stand', h, 1.4, () => hold_('sit', c.yaw + 3.4, 3, home));
    }, 56); return true;
  }
  // small life of his own while nothing happens: a look round, a bow, a nap, or what he misses most
  const G_n = () => (S.use.fun || []).length * 2;
  function idle() {
    if (calm.matches || S.tab !== 'dog' || out || !['free'].includes(st.step) || asleep() || st.words) return; idleAt = t + r(6, 10); { const n = near_(...home0()); HM = [n.x, n.z]; } const late = troubles()[0]?.kind, need = S.tasks.find(q => q.kind === 'toilet' && !q.done && asks(q)), back = () => { busyWith = 'wait'; go_([{ x: HM[0], z: HM[1] }], () => { rest(); stop(); }, 60); }, hold_ = (p, h, s, f) => { Object.assign(d, { p, h }); busyWith = 'pose'; later(s * 1000, () => busyWith === 'pose' && (f || back)()); };
    busyWith = 'walk';
    if (late === 'food' || late === 'water') { const q = side_(late === 'food' ? 'bowl' : 'water'); return go_([q], () => hold_(late === 'food' ? 'hungry' : 'thirsty', q.h, 3.4), 60); }
    // most of the time: one of his own things, but not the same one twice
    { const G_ = (S.use.fun || []).filter(k => STAND[k] && USES[kin(k)] && !(st.tr && st.tr[1] === k)); if (!late && !need && G_.length && Math.random() < .5) { const L = G_.filter(k => k !== lastUse).sort(() => Math.random() - .5); for (const k of [...L, ...G_.filter(k => k === lastUse)]) if (useIt(k)) return; busyWith = 'walk'; } }
    if (need) return go_([{ x: 26, z: 22 }], () => hold_('wee1', 3.4, 3.2), 70); if (late === 'walk') return go_([{ x: 24, z: 24 }], () => { carry = 'lead'; go_([{ x: 0, z: 74 }], () => hold_('sit', 3.3, 4.5, () => { carry = null; back(); }), 70); }, 80);
    // the things in the house, his toy, and now and then a nap. With little to do he sleeps more
    { const few = World3.kit.length + G_n() < 9; if (!late && window.Play && Math.random() < .88) { busyWith = null; if (Play.self(!Play.slept && Math.random() < (few ? .55 : .26))) return; busyWith = 'walk'; } }
    if (World3.rooms.length > 1 && !late && Math.random() < .5 && visit_(hold_, back)) return;
    one([() => hold_('bow', 3.9, 1.5, () => hold_('jump', 3.6, .5, () => hold_('bow', 3.9, 1.2, () => { rest(); stop(); }))), () => go_([{ x: r(-30, -10), z: r(70, 96) }, { x: r(10, 40), z: r(64, 92) }], () => hold_('sit', 3.3, 2.4), 52), () => go_([{ x: 34, z: r(70, 90) }], () => hold_('sock', 3.4, 2.8), 60), () => go_([{ x: 0, z: 26 }], () => hold_('stand', .1, 2.2), 52)])();
  }
  function move(dt) {
    t += dt; hints(); let busy = !!X.tick?.(dt); const quiet = calm.matches;
    if (!way && !fly && !busyWith && !stick && t > idleAt && E) idle(); if (!out && place === 'home') { const i = World3.inside(d.x, d.z); if (i && i - 1 !== now) { now = i - 1; busy = true; } } else now = 0; pinch_?.(); if (!stick && again && busyWith !== 'in') again(); if (stick && way && busyWith !== 'leap') { if (stick.go) stick = null; else takeOver(); }
    if (roused && (stick || out || way || busyWith || fly || mode !== 'room')) roused = t; else if (roused && t - roused > 7) { roused = false; if (asleep()) { stop(); busyWith = 'wait'; go_([{ x: bed_().x + 12, z: bed_().z + 27 }], () => { stop(); rest(); draw(); }, 60); busyWith = 'wait'; } }
    if (u) { const q = Math.hypot(u.x - (u.x0 ?? u.x), u.z - (u.z0 ?? u.z)) / Math.max(dt, .001); u.leg = (u.leg || 0) + dt * Math.max(2.4, Math.min(11, q / 15)); u.x0 = u.x; u.z0 = u.z; }   // round 32: one step for every 15 squares of ground
    if (stick) { if (stick.push) pushBy(dt); else if (stick.tow) tugBy(dt); else walkBy(dt); busy = true; } else if (still_ && t > still_) { still_ = 0; if (d.p === 'stand') d.p = 'sit'; busy = true; draw(); }
    if (using && busyWith === 'use' && !way) { useTick(dt); busy = true; } if (bits.length) { busy = true; bits = bits.filter(q => { q.y += q.vy * dt; if (q.n === 'pour-w') q.vy -= 90 * dt; return t - q.t0 < q.s && q.y > 0; }); }
    if (way) {
      const p = way[0], dx = p.x - d.x, dz = p.z - d.z, l = Math.hypot(dx, dz), s = quiet ? l : Math.min(l, speed * dt); busy = true;
      if (l > .5) { d.x += dx / l * s; d.z += dz / l * s; const a = Math.atan2(dx, -dz) - d.h; d.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 9); }
      Acts.stride(quiet ? speed : Math.min(speed, s / Math.max(dt, .001)), dt, gait); if (lead && deep() && !above() && mode === 'garden') { const a = Math.atan2(dx, -dz), g = Math.atan2(Math.sin(a - turn), Math.cos(a - turn)); if (Math.abs(g) < 2.7) turn += g * Math.min(1, dt * 1.6); }
      if (l - s < .6) { way.shift(); p.do && p.do(); if (way && !way.length) { way = null; Acts.land(); const f = then; then = null; f && f(); } }
    }
    if (grip) { const g = grip, f_ = 1 - Math.exp(-dt * 16); g.y += ((g.drop ? 0 : 11 + Math.sin(t * 3) * 1.2) - g.y) * f_; if (g.a !== undefined) g.a += (g.n * Math.PI / 2 - g.a) * f_; if (g.wait && !g.drop && S.tab !== 'dog') drop(); g.x += (g.tx - g.x) * f_; g.z += (g.tz - g.z) * f_; if (g.t) World3.shift(g.t, g.x, g.z), g.t.y = g.y; if (g.f) Object.assign(g.f, { x: g.x, z: g.z, y: g.y }); if (g.b) Object.assign(b, { x: g.x, z: g.z, y: g.y }); if (g.nap) Object.assign(d, bed_(), { y: g.y }); busy = true; if (g.drop && g.y < .4 && Math.hypot(g.tx - g.x, g.tz - g.z) < .4 && Math.abs(g.a === undefined ? 0 : g.n * Math.PI / 2 - g.a) < .02) landed_(); }
    if (fly) { busy = true; bounce(dt); }
    if (fx && fx.lie) busy = true; else if (fx) { busy = true; fx.y -= dt * 62; if (fx.y < 46) Object.assign(d, { p: 'jump', y: 6 }); if (fx.y < 27) { fx = null; Object.assign(d, { p: 'sit', y: 0 }); } }
    const sheetOn = S.tab !== 'dog' || !S.setup || el('app').classList.contains('first'), top = !sheetOn ? 0 : el('page').offsetTop;
    if (turning && Math.abs(c.yaw - turn) < .04) { turning = false; deepOn = look().deep; draw(); }
    const want = mode === 'garden' ? { yaw: turn, k: kOf(1), q: qOut(), row: row0() + 8, m: zoom } : { yaw: turn, k: kOf(0), q: qRoom(), row: row0() + (above() ? 14 : 0), m: zoom };
    if (mode !== 'follow') want.m *= over;   // two fingers past the end: the world goes on getting smaller, until the map opens
    if (sheetOn && el('app').classList.contains('nav')) { const [a, b_] = Page.area(); if (b_ - a > 120) want.row = U + Math.round((a + (b_ - a) * .74) / 3); } else if (sheetOn && top > 150) want.row = Math.min(want.row, U + Math.round(top / 3) - 11);
    const up = (!out ? open_() : out === 2 && !X.map && (hidden_() || inDoor() ? (hidAt = t, 1) : t - hidAt < .5)) && mode !== 'follow' ? 1 : 0;   // outside the roof stays on, however far away you look from
    // you stand in the house already (he has just gone out): then it is open at once, or the shut door would swing past your eyes
    if (up && out === 2) { const x = c.x - Math.sin(c.yaw) / c.q, z = c.z + Math.cos(c.yaw) / c.q; if (World3.rooms.some(o => x > o.x1 - 12 && x < o.x2 + 12 && z > o.z1 - 14 && z < o.z2 + 12)) lift = 1; }
    if (lift !== up) { lift = quiet ? up : up > lift ? Math.min(1, lift + dt * 3) : Math.max(0, lift - dt * 3); busy = true; } if (lead > 0 && !way) lead = 0;
    const still = mode === 'room' && !fly, zz = d.p === 'sleep' && !gait, H_ = home0(), near = (a, to, m) => Math.abs(to - a) < m ? a : to - Math.sign(to - a) * m, lim = (a, m, v_) => fly ? a : Math.max(v_ - m, Math.min(v_ + m, a)), // in the house the camera goes with him, so he stays near the middle (round 23). A few steps of room, or it would shake with every turn he makes. While you throw the ball it stays back
      tx = mode === 'follow' ? 30 : mode !== 'room' ? d.x : fly ? lim(H_[0] + (d.x - H_[0]) * .45, 32, d.x) : near(c.x, d.x, stick ? stick.tow || stick.push ? 0 : 2 : 7), tz = mode !== 'room' ? d.z : fly ? lim(H_[1] + (d.z - H_[1]) * .5, 66, d.z) : near(c.z, d.z, stick ? stick.tow || stick.push ? 0 : 2 : 6);
    // the rounder the world, the more it hangs in the middle of the screen. The map is the same picture, only smaller (round 27)
    { const b_ = gl.ready && !X.map ? plain_() ? 0 : low_() : bow; if (b_ && !sheetOn) want.row += (mid_() - want.row) * b_; }
    { const w_ = window.Wheel?.home(held_() && !grip.drop && !stick && S.tab === 'dog' && !X.map ? grip : null, from && from[5] && grip?.p, dt, out, () => carryTo(grip.p)); if (w_) { [want.x, want.z] = w_; busy = true; } }
    const X_ = X.cam?.(want); if (X_) { Object.assign(want, X_); } if (!!X.map !== mapWas) { mapWas = !!X.map; mapAt = t; } if (t - mapAt < .9) busy = true; const soft = quiet ? 1 : Math.min(1, .06 + (t - mapAt) / .45);
    const f = q => quiet ? 1 : 1 - Math.exp(-dt * q * soft), ease = (k, to, q) => { const g = to - c[k]; if (Math.abs(g) < (k === 'q' ? 2e-5 : k === 'k' || k === 'yaw' ? .002 : k === 'm' ? .002 : .05)) { if (g) busy = true; c[k] = to; return; } c[k] += g * f(q); busy = true; };
    { const to = bowTo(), s = quiet ? 9 : dt * 3; if (to !== bow) { bow = Math.abs(to - bow) <= s ? to : bow + Math.sign(to - bow) * s; busy = true; } }
    if (S.tab === 'things' && st.tr && GEAR[st.tr[1]] && STAND[st.tr[1]] && !out) { const [x, z] = put_(st.tr[1]); want.x = x * .8; want.z = z * .9; }
    ease('x', want.x ?? tx, mode === 'follow' ? 9 : still ? stick || way ? 7.5 : 3.5 : 5); ease('z', want.z ?? tz, mode === 'follow' ? 9 : still ? stick || way ? 7.5 : 3.5 : 5); ease('yaw', want.yaw, drag ? 30 : turning ? 6 : 3.2); if (X.map && !window.Walk?.on || t - mapAt < 1.4 || c.m < .16) zoomEase(want.m, dt, quiet) && (busy = true); else { ease('m', want.m, X_ ? 4 : 7); vm = 0; } ease('k', want.k, mode === 'follow' ? 3.4 : 6); ease('q', want.q, 4); ease('row', want.row, 6);
    doorway(dt, quiet) && (busy = true);
    // outside the camera comes round behind him when he goes somewhere by himself, or with the arrow keys. Not when he walks towards you, or it would never stop turning. With your finger you turn it yourself: two fingers (round 29)
    if (out && deep() && !above() && !drag && mode !== 'follow' && (stick?.key && Math.hypot(stick.x, stick.y) > .18 || way && mode === 'garden')) { const g = Math.atan2(Math.sin(d.h - turn), Math.cos(d.h - turn)); if (Math.abs(g) < 2.75) { turn += Math.max(-.7, Math.min(.7, g)) * Math.min(1, dt * 1.9); busy = true; } }
    if (grip && held_() && !grip.drop) { const H = el('held'), p = E && E.at(grip.x, grip.z, c); if (p) { const h_ = grip.r ? 8 : grip.f ? grip.f.h : grip.k ? { bed: 22, plant: 58, lamp: 50, bear: 48, easel: 44, piano: 38, tv: 36, couch: 28, runway: 50, cake: 60 }[grip.k] || New.high(grip.k) || 30 : (ATLAS.r[grip.t.n]?.[3] || 30); H.style.transform = `translate(${Math.round(Math.max(H.offsetWidth / 2 + 9, Math.min(box.w - H.offsetWidth / 2 - 9, p.x * 3)))}px,${Math.round(Math.max(120, (p.y - U - (h_ + grip.y) * p.s) * 3))}px) translate(-50%,-100%)`; } }
    if (out === 2 && u && mode === 'garden' && X.you?.(dt, u)) busy = true;   // on the swing, throwing a toy: live.js
    else if (out === 2 && after_()) {      // you walk along beside him
      u ||= { x: d.x - 30, z: d.z, h: d.h, walk: 0 }; const beside = (a, b) => [d.x + Math.cos(c.yaw) * a + Math.sin(c.yaw) * b, d.z + Math.sin(c.yaw) * a - Math.cos(c.yaw) * b], sp_ = st.spot && SPOTS[st.spot], m_ = sp_ && (sp_.at[0] - d.x) * Math.cos(c.yaw) + (sp_.at[1] - d.z) * Math.sin(c.yaw) < 12 ? -1 : 1, to = [5, -5, -14, -22].flatMap(b_ => [[-28 * m_, b_], [28 * m_, b_]]).map(q => beside(...q)).find(q => World3.free(...q)) || (q => [q.x, q.z])(World3.near(...beside(-28, -14))); if (X.swim) { const q = World3.dry(u.x, u.z) && Math.hypot(u.x - d.x, u.z - d.z) < 170 ? u : World3.near(d.x, d.z); to[0] = q.x; to[1] = q.z; }   /* he swims, you wait on the shore */ u.sit = null; u.y = 0; if (Math.hypot(u.x - d.x, u.z - d.z) > (X.swim || u.wait ? 700 : 260)) Object.assign(u, { x: to[0], z: to[1] }); u.wait = X.swim ? 1 : Math.hypot(u.x - d.x, u.z - d.z) > 120 ? u.wait : 0; if (busyWith === 'in' && Math.cos(c.yaw) < -.2 && d.z > -120) { to[0] = -14; to[1] = -46; } let g_ = { x: to[0], z: to[1] }; if (u.door) { if (u.z < -24) u.door = 0; else { g_ = { x: 30, z: -34 }; u.r = null; } } /* you come out of the house after him */ if (!u.door && out === 2 && !World3.sight(u, g_)) { if (!u.r || t > u.rt) { u.r = World3.route(u, g_); u.rt = t + .5; } while (u.r.length > 1 && Math.hypot(u.r[0].x - u.x, u.r[0].z - u.z) < 5) u.r.shift(); g_ = u.r[0]; } else u.r = null; const near2 = Math.hypot(u.x - d.x, u.z - d.z); if (near2 < 15 && near2 > .1 && !u.door) { const X = d.x + (u.x - d.x) / near2 * 15, Z = d.z + (u.z - d.z) / near2 * 15; if (World3.free(X, Z)) { u.x = X; u.z = Z; } } const ux = g_.x - u.x, uz = g_.z - u.z, l = Math.hypot(ux, uz), s = quiet ? l : Math.min(l, Math.max(84, l * 3.2) * dt);
      if (l > (u.walk ? .8 : 7)) { u.x += ux / l * s; u.z += uz / l * s; u.walk = 1; busy = true; } else if (u.walk) { u.walk = 0; busy = true; }
      // you look where he looks, also when you both stand still. Only on a longer way to him you look where you go
      { const to_ = u.walk && l > 26 ? Math.atan2(ux, -uz) : d.h, g = Math.atan2(Math.sin(to_ - u.h), Math.cos(to_ - u.h)); if (Math.abs(g) > .02) { u.h += quiet ? g : g * Math.min(1, dt * 9); busy = true; } }
    }
    const n = Math.floor(t * 2); if (n !== beat) { beat = n; busy = true; }
    if (!calm.matches && !S.calm) { blow += dt; if (skyOn() && blow - blown > (fine ? .07 : .3)) { blown = blow; busy = true; } }   // the clouds drift
    if (busy) { dirty = true; const sp_ = X.speaker?.() || d, p = E && E.at(sp_.x, sp_.z, c), ml = Math.max(12, (box.w - (box.w > 480 ? 406 : 536)) / 2), q = Math.round(Math.max(36, Math.min(box.w - 2 * ml - 42, Math.round(p ? p.x : W / 2) * 3 - ml))); if (Math.abs(q - tail) > 5) { tail = q; el('bubble').style.setProperty('--tail', tail + 'px'); } }
  }
  const above_ = () => c.k > .8;
  // the clouds: they turn with you, stand almost still when the picture tips up or down, slide a little when you walk, and drift by themselves, the near ones fastest. [near, far, high, their own horizon]
  let blow = 0, blown = 0; const LAPS = [272, 230, 190], clamp_ = (v, a, b) => Math.max(a, Math.min(b, v)), skyOn = () => c.q > 1e-5 && c.row - c.m * c.k / c.q > U - 4;
  function air() { const y = c.yaw, side = c.x * Math.cos(c.yaw) + c.z * Math.sin(c.yaw), o = row0() + 8 - .4 / .0056, hor = c.q > 1e-5 ? c.row - c.m * c.k / c.q : -1e6, a = [y * 150 + 45 + side * .05 + blow * 1.1, y * 130 + 90 + side * .02 + blow * .5, y * 100 + 20 + blow * .25].map((v, i) => ((v % LAPS[i]) + LAPS[i]) % LAPS[i]); return [...a, o + clamp_(hor - o, -90, 90) * .35]; }
  // the rug: its picture, its middle, and if it lies the long way. You can move it, change it and put it away
  const rugAt = () => grip && grip.r ? [grip.x, grip.z, grip.n % 2] : place === 'friend' ? [...RUG0, 0] : [...(S.put?.rug || RUG0), (S.turn?.rug || 0) % 2], rug_ = use => { if (S.hide?.rug && place !== 'friend') return null; const [x, z, t_] = rugAt(); return { n: Craft.of(Craft.rugKey(use.rug), RUGS[use.rug] || 'rug'), x, z, t: t_ }; }, onRug = g => { if (!g || S.hide?.rug || place !== 'home' || !World3.inside(g.x, g.z)) return false; const [x, z, t_] = rugAt(), [a, b_] = Craft.rug(); return Math.abs(g.x - x) < (t_ ? b_ : a) - .5 && Math.abs(g.z - z) < (t_ ? a : b_) - .5; };
  // it lies in one room, whole if it fits
  function rugPlace(x, z, t_ = rugAt()[2]) { const o = World3.rooms.find(q => x > q.x1 - 4 && x < q.x2 + 4 && z > q.z1 - 4 && z < q.z2 + 4); if (!o) return null; const [A_, B_] = Craft.rug(), a = t_ % 2 ? B_ : A_, b_ = t_ % 2 ? A_ : B_, in_ = (v, p, q, m) => q - p < 2 * m ? (p + q) / 2 : Math.max(p + m, Math.min(q - m, v)); return [in_(x, o.x1, o.x2, a), in_(z, o.z1, o.z2, b_)]; }
  /* ---------- the globe ---------- */
  // the further you zoom out, the rounder the world gets, until you look at a globe (round 23). fine.js bends the flat picture; without WebGL the map stays flat.
  // LAP: once round the world. bow: 0 flat, 1 a globe. s: the flat picture is drawn a bit smaller, so there is enough of it to go round the edge
  // BALL: how big the globe is. From the front you see almost the whole world on it, so every place is one short spin away
  const LAP = 4200, BALL = 1080; let bow = 0;
  // far away the camera zooms with a little weight: it starts softly, keeps its speed when the map opens and comes to rest without a jump (round 27)
  let vm = 0, over = 1, mapWas = false, mapAt = -9; const mid_ = () => U + Math.round(V / 2);
  function zoomEase(to, dt, quiet) { const g = Math.log(to / c.m), w = t - mapAt < .9 ? 6.5 : over !== 1 ? 14 : 9; if (quiet || Math.abs(g) < .002 && Math.abs(vm) < .02) { const was = c.m; c.m = to; vm = 0; return was !== to; } vm += (w * w * g - 2 * w * vm) * Math.min(dt, .05); c.m *= Math.exp(vm * dt); return true; }
  const bowTo = () => { if (plain_() || gl.on) return 0; if (X.map) return 1; if (gl.ready) return 0; const f = clamp_(Math.log(.5 / c.m) / Math.log(4.6), 0, 1); return f * f * (3 - 2 * f); };
  const orb = () => { if (bow < .004) return null; const R = BALL * c.m / bow, x = W / 2, y = Math.round(c.row), top = y - U + 12, low = Math.max(40, U + V - y + 24); let s = 1; for (let i = 0; i < 48; i++) { const a = i * Math.PI / 24, cs = Math.abs(Math.cos(a)), sn = Math.sin(a), q = Math.min(R, cs > .01 ? W / 2 / cs : 1e9, sn < -.01 ? top / -sn : sn > .01 ? low / sn : 1e9), f = R * Math.asin(Math.min(1, q / R)); if (cs * f > .5) s = Math.min(s, W / 2 / (cs * f)); if (sn < -.01) s = Math.min(s, y / (-sn * f)); if (sn > .01) s = Math.min(s, (H - y) / (sn * f)); } return { R, x, y, s, b: bow, P: LAP }; };
  // where a spot of the world is on the screen (in the squares of E.at), and if it is round the back
  function on_(x, z) { const o = scene_?.ball; if (!o) return E.at(x, z, c); const p = E.at(x + LAP * Math.round((c.x - x) / LAP), z + LAP * Math.round((c.z - z) / LAP), c); if (!p) return null; const a = p.x - o.x, b_ = p.y - o.y, l = Math.hypot(a, b_), g = l / o.R; if (g > 1.5) return null; const f = l > .01 ? o.R * Math.sin(g) / l : 1; return { ...p, x: o.x + a * f, y: o.y + b_ * f, far: Math.sin(g) }; }
  // and back: a finger on the globe is a spot in the flat picture under it
  function flat_(p) { const o = scene_?.ball; if (!o) return p; const a = p.x - o.x, b_ = p.y - o.y, l = Math.hypot(a, b_); if (l >= o.R) return { x: -9999, y: -9999, sky: 1 }; const f = l > .01 ? o.s * o.R * Math.asin(l / o.R) / l : o.s; return { x: Math.floor(o.x + a * f), y: Math.floor(o.y + b_ * f) }; }
  // looking at one wall from inside (hang.js): for this picture we stand in that room, wherever he is
  function paint() { if (!X.wall && E && !out && held_()) { const n = World3.inside(grip.x, grip.z), was = now; if (n) now = n - 1; try { return paint_(); } finally { now = was; } } const q = X.wall; if (!q || !E) return paint_(); const was = [out, lift, now, sink, door, hid]; if (!out) hid = true; out = lift = sink = door = 0; now = q.i; try { paint_(); } finally { [out, lift, now, sink, door, hid] = was; } }
  function paint_() {
    if (!E) return; Craft.begin(E, place !== 'friend'); World3.LOOK.out = Craft.out(); World3.LOOK.style = window.HomeLook?.now(place !== 'friend') || ''; World3.LOOK.roof = S.paint?.roof || 'red'; const map_ = X.map && (out || window.Walk?.on), far_ = map_ && c.m < .4, plan_ = X.plan && !X.roof && (X.edit || above_()), dip = plan_ || map_ ? undefined : out === 2 ? lift > .02 ? lift : undefined : sink > 0 ? sink : undefined,   // map_: he is outside. At home the house stays open on the map, as you left it (round 27)
      roof_ = !!X.roof, g = scenery({ now, holed: map_ ? 1 : 0, low: plan_ || dip !== undefined ? 1 : 0, dip, put: put_, up: k => X.up?.(k) || up_(k), turned: ang_, look: gearLook, fill: X.fill?.(), gate: X.gate?.(), out: far_ || roof_ ? 2 : out, door: roof_ ? 0 : door, lift: far_ || roof_ ? 0 : X.plan ? 1 : lift, wide: c.m < .97 || c.k > .6 ? 1 : 0, high: (!out && c.m < .66 || out === 2 && lift > .5) && !map_ && !X.edit ? [d.x, d.z, c.m] : 0, yaw: c.yaw, solid: deep() ? 1 : 0, bed: bedK(), extra: place === 'friend' ? [] : [...(S.use.extra || []), ...(st.tr && st.tr[0] === 'extra' ? [st.tr[1]] : [])], toys: S.own.filter(q => q.startsWith('toy-') && q !== 'toy-' + b.n.slice(2)).map(q => 't-' + q.slice(4)).sort((a, q) => TOYS_IN.indexOf(q) - TOYS_IN.indexOf(a)) }), T = g.things, zz = d.p === 'sleep' && !gait, hop = st.step === 'good' ? Math.max(0, Math.sin(t * 9)) * 6 : 0, m = person(), b_o = Make.bodyOf(m), l = look(), first = el('app').classList.contains('first');
    const in_ = roof_ && !out, A_ = X.acting?.(); if (out === 2) for (const q of T) if (q.n === 'tunnel') { const u = X.under || window.Quest?.under, x = q.x - d.x, z = q.z - d.z, m = z * Math.cos(c.yaw) - x * Math.sin(c.yaw), s = Math.abs(x * Math.cos(c.yaw) + z * Math.sin(c.yaw)), f = v => Math.max(0, Math.min(1, v)); q.solid = u ? 1 : 0; q.gone_ = u ? 0 : f((m - 34) / 16) * f((95 - s) / 25); }   // between you and him it is not there, so you see him
    if (hid || in_ || A_?.hide) ; else if (A_) T.push({ n: dogN(A_.p), h: A_.h, x: A_.x, z: A_.z, y: A_.y, grow: X.swim ? .62 : A_.sunk ? 1 - A_.sunk / 28 : undefined, front: 0, id: 1, solid: 1, star: 1, shade: 9 });   // a scene of his own (acts.js)
    else if (place === 'home' || out) T.push({ n: dogN(X.leap > 3 ? 'jump' : d.p), h: d.h + (window.Moves?.turn || 0), x: d.x, z: d.z, grow: X.swim ? .62 : undefined, big: X.under ? Course.low(X.under, dogN(d.p)) : undefined, y: X.swim ? 0 : zz ? bedTop() : (d.y || 0) + hop + (X.leap || 0), front: zz ? 30 : 0, id: 1, solid: 1, star: 1, shade: zz ? 0 : 9 });
    else T.push({ n: dogN(d.p), h: d.h, x: d.x, z: d.z, y: zz ? bedTop() : hop, front: zz ? 30 : 0, id: 1, solid: 1, star: 1, shade: zz ? 0 : 9 });
    if (carry && !hid && !in_) T.push({ n: carry, x: d.x + Math.sin(d.h) * 11, z: d.z - Math.cos(d.h) * 11, y: carry === 't-cup' ? 8 : carry === 't-brush' ? 15 : carry === 't-remote' ? 3 : 8, front: 4, shade: 0, solid: 1, star: 1 }); if (fx) T.push({ n: fx.n, x: fx.x, z: fx.z, y: fx.y, shade: 4, solid: 1, star: 1 });
    if (S.paws && !out && place === 'home') for (const [i, q] of [[31, 20], [26, 34], [32, 47], [19, 60], [8, 72], [-6, 80]].entries()) T.push({ n: 'prints', x: q[0], z: q[1], flip: i & 1, id: 13, shade: 0, solid: 1 });
    if (out < 2 && !in_) T.push({ n: b.n, x: b.x, z: b.z, y: b.y, id: 4, shade: 4, solid: 1, hot: 1 });
    if (!out) for (const [i, q] of S.tasks.filter(q => q.mess && !q.done).entries()) T.push({ n: q.mess.art === 'puddle' ? 'puddle' : 'dirt', x: 14 - i * 30, z: 92 + i * 10, id: 12, shade: 0, solid: 1, grow: 1, hot: 1 });
    if (out === 2) { T.push({ n: pal().replace('-front3', ''), h: 3.6, x: SPOTS.itchy.at[0], z: SPOTS.itchy.at[1], id: 9, shade: 9, solid: 1, hot: 1 }); { const n = Math.floor(beat / 7), b_ = beat % 7, [x, z] = HOLES[n * 3 % 5], near = Math.hypot(d.x - x, d.z - z) < 34; if (b_ && b_ < 6 && !(near && b_ < 3)) T.push({ n: near ? 'cop-mad' : b_ === 1 || b_ === 5 ? 'cop' : 'cop-up', flip: b_ === 3, x, z: z + 1, id: 8, shade: 0, solid: 1, front: 2, hot: 1 }); } for (const [k, id, y] of [['itchy', 9, 34], ['walk', 10, 42], ['food', 11, 76], ['lily', 14, 34]]) T.push({ n: SPOTS[k].mark, x: SPOTS[k].at[0], z: SPOTS[k].at[1] + (k === 'food' ? 2 : 1), y: y + beat % 2 * 2, front: 3, id, shade: 0, solid: 1, hot: 1 }); }
    const you = X.person && st.who && out < 2; if (you) T.push({ n: 'p-' + b_o, h: 3.14, x: d.x + 34, z: d.z - 4, shade: 10, solid: 1, star: 1 });
    if (u) { const f = u.walk ? Math.floor(u.leg || 0) % 2 ? '-w1' : '-w2' : ''; T.push(u.sit ? { n: 'p-' + b_o + '-seat', h: u.h, x: u.x, z: u.z, y: u.y, front: 3, shade: 9, solid: 1, star: 1 } : { n: 'p-' + b_o + (ATLAS.r['p-' + b_o + '-w1-side'] ? f : ''), h: u.h, x: u.x, z: u.z, y: u.walk && Math.floor(u.leg || 0) % 2 ? 1 : 0, shade: 10, solid: 1, star: 1 }); }
    if (zz) T.push({ n: 'z2', x: d.x - 12, z: d.z, y: 26 + beat % 3 * 3, front: 31, shade: 0 }, { n: 'z1', x: d.x - 6, z: d.z, y: 20 + beat % 3 * 2, front: 31, shade: 0 });
    if (!out && S.tab === 'dog' && !first && !st.words) { if (beat % 9 === 3) T.push({ n: 'spark', x: 42, z: 3, y: 33, shade: 0 }); if (beat % 9 === 6) T.push({ n: 'spark', x: put_('bucket')[0] - 6, z: put_('bucket')[1] + 1, y: 24, shade: 0 }); }
    if (!in_) for (const q of bits) T.push({ n: q.n, x: q.x + (q.n === 'pour-w' ? 0 : Math.sin((t - q.t0) * 3 + q.x) * 1.5), z: q.z, y: q.y, front: 3, shade: 0, solid: 1, star: 1 });
    X.things?.(T);
    X.faces?.(g.faces); const h = own(), use = st.tr && st.tr[0] !== 'toy' ? { ...h, [st.tr[0]]: st.tr[1] } : h;
    const ball_ = orb(); scene_ = { now: t, cam: ball_ ? { ...c, m: c.m * ball_.s } : c, ball: ball_, air: air(), cut: mode === 'follow' || X.edit ? 1e6 : 0, map: g.map, rooms: World3.rooms, faces: g.faces, things: T, rug: rug_(use), beat, whole: roof_, nofloor: roof_ || out === 2 && !X.plan && !lift && Math.abs(door) < .007, paint: { ...paintOf(use), ...cols(m) }, tone: TONES[l.tone].c || null, night: l.tone === 'grey' || l.tone === 'amber' ? 'dusk' : night(), corner: deep(), sun: deep() ? [.72, .6] : null, pop: 1, soft: .33, near: out === 2 ? 60 : 30, deep: out === 2 ? 380 : 90, yard: out < 2 && !roof_ ? 1 : 0, far: X.map || c.m < .5 ? 6000 : undefined, level: out === 2 || lift || X.plan ? undefined : .4, two: l.tone === 'ink' || ['green', 'mint'].includes(l.tone) && !['rottweiler', 'tan'].includes(breed().id) };
    if (fine) { fine.draw(scene_); if (cv.style.visibility) cv.style.visibility = ''; } else { new Uint32Array(img.data.buffer).set(E.draw(scene_)); cx.putImageData(img, 0, 0); } Craft.end(); if (Craft.full) dirty = true;
  }
  // the dog waiting outside is never the same colour as yours
  const pal = () => (S.dog === 'tan' ? 'd-' : 'e-') + 'sit-front3', stand = () => 'm-candy';

  /* ---------- touching the picture: slide to walk, tap a thing to use it ---------- */
  // the screen: one finger moves the ground and he walks, always in the middle (round 29). Two fingers go nearer, turn, and look from higher or lower (with a mouse: the wheel and the right button), a tap uses a thing, a finger held still on a thing picks it up
  const held_ = () => !!(grip && (grip.k || grip.t || grip.f || grip.r) && !grip.nap);
  const spot = (e, f) => flat_({ x: Math.floor((e.clientX - f.left) / f.width * W), y: Math.floor((e.clientY - f.top) / f.height * H) });
  function under(x, y) { if (fine && scene_) E.draw(scene_); let hit = 0; for (const [a, q] of [[0, 0], [3, 0], [-3, 0], [0, 3], [0, -3], [5, 0], [-5, 0], [0, 6], [0, -6], [6, 5], [-6, 5]]) { const i = x + a, j = y + q; if (i >= 0 && i < W && j >= 0 && j < H) hit = hit || E.id[j * W + i]; } return hit; }
  // zoomed out: a finger held still on a room opens Edit with that room (round 20). From outside the house itself is the room
  function roomAt(p) {
    if (!open_() || pull || !window.Edit?.may() || out && lift < .5 && !X.map && !(under(p.x, p.y) === 3)) { if (!(out && window.Edit?.may() && zoom < .86)) return false; }
    const g = E.ground(p.x, p.y); if (!g) return false; const m = World3.TH + 3, L = World3.rooms, hit = q => q && L.findIndex(r => q.x > r.x1 - m && q.x < r.x2 + m && q.z > r.z1 - m && q.z < r.z2 + m); let i = hit(g);
    // the roof stands up: a finger on it meets the ground behind the house
    if (i < 0 && out && lift < .5) for (let y = 4; i < 0 && y < 60; y += 4) { const q = E.ground(p.x, p.y + y); if (q) i = hit(q); } if (i < 0) return false; if (navigator.vibrate) navigator.vibrate(12); Edit.open({ t: 'room', i }); if (Edit.on) knows('rooms'); return Edit.on;
  }
  function touch() {
    const P = new Map(); let two = null, held = 0; const clean = () => { P.clear(); two = from = null; over = 1; drag = false; if (pull) off(); };
    // a finger that went up somewhere else (in Edit) is gone here too. Without this it stayed in P, and pinching stopped working after you held a room to change it (round 22)
    for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (!window.Edit?.on) return; clearTimeout(held); clean(); }, true);
    // any finger anywhere stops him when he still runs on
    document.addEventListener('pointerdown', () => { if (!stick?.go) return; if (Math.hypot(stick.go.x, stick.go.z) * c.m > 60) glid = performance.now(); halt(); }, true);
    const pair = () => { const [a, q] = [...P.values()]; return { l: Math.max(20, Math.hypot(a[0] - q[0], a[1] - q[1])), a: Math.atan2(q[1] - a[1], q[0] - a[0]), y: (a[1] + q[1]) / 2 }; };
    cv.addEventListener('pointerdown', e => {
      if (window.Edit?.on) return; if (e.isPrimary && (P.size || two || pull)) clean();   // the first finger on the glass: whatever was there before is old
      P.set(e.pointerId, [e.clientX, e.clientY]); try { cv.setPointerCapture(e.pointerId); } catch {} clearTimeout(held);
      // a second finger: now they are the camera. He stands still till both are up
      if (P.size === 2) { if (grip && held_()) grip.wait = 1; else drop(); if (pull) off(); from = null; drag = true; two = { ...pair(), z: zoom, t: turn }; return; } if (P.size > 2) return;
      from = [e.clientX, e.clientY, turn, cv.getBoundingClientRect(), e.clientY]; from[6] = e.button === 2; from[9] = performance.now() - glid < 60; drag = false; const p = spot(e, from[3]); if (grip && grip.wait && !grip.drop) { const g = E.ground(p.x, p.y); if (g) { grip.ox = grip.tx - g.x; grip.oz = grip.tz - g.z; } from[5] = 1; drag = true; return; } held = setTimeout(() => { if (!from || drag) return; if (zoom > .5 && S.tab === 'dog' && place === 'home' && ['room', 'garden'].includes(mode) && !fly && !hid && hearts() && !el('app').classList.contains('first') && under(p.x, p.y) === 1) { from[5] = from[8] = 1; drag = true; st.open = false; return doTrick(); } if (holdEdit(p)) { from = null; drag = false; } else if (grab(p)) { from[5] = 1; drag = true; } else if (!out && window.Hang?.hold(under(p.x, p.y))) { from = null; drag = false; } else held = setTimeout(() => { if (!from || drag) return; if (holdEdit(p, 1)) { from = null; drag = false; } else if (grab(p, 1)) { from[5] = 1; drag = true; } else if (roomAt(p)) { from = null; drag = false; } else if (out === 2) held = setTimeout(() => { if (from && !drag && holdEdit(p, 2)) { from = null; drag = false; } }, 330); }, 330); }, 330);   // the rug lies where you walk: it takes a little longer
    });
    gl.fingers = () => [...P].map(([i, q]) => [i, ...q]); gl.clean = () => { clearTimeout(held); clean(); };
    gl.seize = L => { gl.clean(); for (const [i, x, y] of L) { P.set(i, [x, y]); try { cv.setPointerCapture(i); } catch {} } if (P.size === 2) { drag = true; two = { ...pair(), z: zoom, t: turn, near: 1 }; } else if (P.size === 1) { const [i, x, y] = L[0]; drag = true; pull = { id: i, ax: x, ay: y, x, y, w: cv.getBoundingClientRect().width, t: performance.now(), vx: 0, vz: 0 }; if (!go()) { pull = null; clean(); } } };
    // both fingers are read together, once a picture: Safari tells them one after the other, and in between it looks like a turn (round 29)
    pinch_ = () => {
      if (!two || P.size !== 2 || window.Edit?.on) return; const w = pair(); if (w.l === two.wl && w.a === two.wa && w.y === two.wy) return; two.wl = w.l; two.wa = w.a; two.wy = w.y;
      { const f = w.l / two.l; if (Math.abs(f - 1) > .04 || two.near) { two.near = 1; if (zoomTo(two.z * f ** .8, two.z, f)) Object.assign(two, w, { z: zoom, t: turn, round: 0 }); knows('look'); } }
      if (deep() && mode !== 'follow') { const g = Math.atan2(Math.sin(w.a - two.a), Math.cos(w.a - two.a)); if (two.round) { turn = two.t - g; knows('turn'); } else if (Math.abs(g) > .1) Object.assign(two, { round: 1, a: w.a, t: turn }); if (S.tab !== 'map' && Math.abs(w.y - two.y) > 70 && Math.abs(w.l / two.l - 1) < .25) { tiltBy(w.y > two.y ? 1 : -1); two.y = w.y; knows('turn'); } } lead = 0; dirty = true;
    };
    cv.addEventListener('pointermove', e => {
      if (!P.has(e.pointerId)) return; P.set(e.pointerId, [e.clientX, e.clientY]); if (two) return;
      if (pull && pull.id === e.pointerId) return pushes() ? pressed_(e) : lean(e);   // also when he has just gone through a door: the finger still leads him
      if (!from) return; if (from[8] && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 14) from[5] = from[8] = 0;   // you held him for a trick, but now you slide: walk
      if (from[5]) return carryTo(spot(e, from[3])); const dx = e.clientX - from[0], dy = e.clientY - from[1]; if (Math.hypot(dx, dy) > 8 && !drag) { drag = true; clearTimeout(held); }
      if (drag && from[6]) { if (deep() && mode !== 'follow') { const up = e.clientY - from[4]; if (Math.abs(up) > 54 && Math.abs(up) > Math.abs(dx) * .8) { tiltBy(up > 0 ? 1 : -1); from[4] = e.clientY; } turn = from[2] - dx * .009 * 390 / from[3].width; lead = 0; dirty = true; knows('turn'); } return; }
      if (drag && !pull && !from[7]) { from[7] = 1; if (grip || S.tab !== 'dog') return; pull = { id: e.pointerId, ax: from[0], ay: from[1], x: e.clientX, y: e.clientY, w: from[3].width, t: performance.now(), vx: 0, vz: 0 }; if (!go() && mode !== 'follow' && busyWith !== 'out') pull = null; }
    });
    const gone = e => { P.delete(e.pointerId); clearTimeout(held); if (pull && pull.id === e.pointerId) off(e.type === 'pointerup'); if (two && P.size < 2) { two = null; over = 1; dirty = true; from = null; drag = false; return true; } return false; };
    cv.addEventListener('pointercancel', e => { if (gone(e)) return; if (grip && held_()) grip.wait = 1; else drop(); from = null; drag = false; });
    cv.addEventListener('wheel', e => { e.preventDefault(); if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.5 && deep() && mode !== 'follow') { turn += e.deltaX * .006; dirty = true; } else knows('look'), wheelTo(Math.exp(-Math.max(-60, Math.min(60, e.deltaY)) * (e.ctrlKey ? .009 : .003))); }, { passive: false }); for (const k of ['gesturestart', 'gesturechange']) document.addEventListener(k, e => e.preventDefault(), { passive: false });
    cv.addEventListener('pointerup', e => { if (gone(e)) return; const f = from, was = drag; from = null; drag = false; if (!f) return; if (f[5]) { if (grip && held_()) { grip.wait = 1; return; } return drop(); } if (was || f[9] || !E) return; const nm = X.map && [...el('names').children].reverse().find(q => { const o = q.getBoundingClientRect(); return !q.dataset.hid && o.width && e.clientX > o.left && e.clientX < o.right && e.clientY > o.top && e.clientY < o.bottom; }); if (nm && !el('names').hidden) return nm.click();   // the names let your fingers through, so a pinch can start on one
      const p = spot(e, f[3]); tap(under(p.x, p.y), p); });
    cv.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('click', e => { const q = e.target.closest('[data-do]'); if (!q) return; const [k, ...a] = q.dataset.do.split(':'); ACT[k]?.(...a); });
    // the finger that walks him. The ground stays under it. Let go while you slide and he runs on a little
    const halt = () => { stick = null; tow.x = tow.z = 0; if (d.p !== 'sit') d.p = 'stand'; still_ = t + 1.1; idleAt = t + r(4, 6); draw(); }, off = run => {
      const p = pull; pull = null; tow.x = tow.z = 0; if (!stick) return draw(); const v_ = Math.hypot(p.vx, p.vz), top = fast_() * .8;
      if (run && stick.tow && !calm.matches && performance.now() - p.t < 90 && v_ * c.m > 45) { const k = Math.min(1, top / v_); stick.go = { x: p.vx * k, z: p.vz * k }; return; } halt();
    };
    const go = () => { if (!takeOver()) return false; stick = { x: 0, y: 0, [pushes() ? 'push' : 'tow']: 1, vx: 0, vz: 0 }; tow.x = tow.z = 0; knows('walk'); draw(); return true; };
    again = () => { if (pull) return go(); if (Object.keys(keys).length) steer(); };
    const lean = e => {
      const n = performance.now(), f = W / pull.w / c.m, ex = (pull.x - e.clientX) * f, ey = (pull.y - e.clientY) * f / Math.max(.42, c.k), cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), x = ex * cs - ey * sn, z = ex * sn + ey * cs, dt = Math.max(.008, (n - pull.t) / 1000), q = Math.min(1, dt * 24);
      Object.assign(pull, { x: e.clientX, y: e.clientY, t: n }); if (!stick) { pull.vx = pull.vz = 0; return; } tow.x += x; tow.z += z; pull.vx += (x / dt - pull.vx) * q; pull.vz += (z / dt - pull.vz) * q; knows('slide');
    };
    const keys = {}; addEventListener('keydown', e => { const k = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[e.key]; if (!k || S.tab !== 'dog' || document.querySelector('dialog[open]') || e.target.matches('input,textarea,select')) return; e.preventDefault(); keys[e.key] = k; steer(); }); addEventListener('keyup', e => { if (keys[e.key]) { delete keys[e.key]; steer(); } });
    function steer() { const L = Object.values(keys); if (!L.length) { if (stick?.key) halt(); return; } if (pull) return; if (stick && !stick.key) stick = null; if (!stick && !takeOver()) return; const x = L.reduce((a, q) => a + q[0], 0), y = L.reduce((a, q) => a + q[1], 0), l = Math.hypot(x, y) || 1, first = !stick; stick = { x: x / l, y: y / l, key: 1 }; knows('walk'); if (first) draw(); }
  }

  /* ---------- hints ---------- */
  // one short line at the top for a few seconds, when nothing else is going on. A how-to stops for good once you have done it (S.hint). In between the goal stands there (quest.js)
  const mouse = matchMedia('(pointer: fine)').matches, TURN_ = [['turn', mouse ? 'Drag with the right button to look round' : 'Twist two fingers to look around', '', () => deep()]], HOW = {
    in: [['slide', mouse ? 'Drag the floor and he walks' : 'Slide one finger to walk', 'm-paw'], ...TURN_, ['hold', 'Hold a thing to move, turn or colour it', 't-duck'], ['look', mouse ? 'Scroll to zoom out and in' : 'Pinch two fingers to zoom out', ''], ['edit', 'Press and hold anything to change it', 'm-home'], ['rooms', 'Zoom out, then hold a room to change it', 'm-home', () => canShop()], ['season', 'Try snow or fall: tap your coins, then Seasons', 'ss-winter', () => canShop()], ['out', 'Walk up to the door to open it', ''], ['toys', 'Tap the basket for his toys', 't-rope'], ['things', 'Tap the bed, the closet or the fridge', 't-carrot'], ['bath', 'Tap the bath to wash him', 'soap3'], ['pat', 'Double tap him to stroke him', ''], ['ask', 'Press and hold him to see a trick', '']],
    out: [['slide', mouse ? 'Drag the ground and he walks' : 'Slide one finger to walk', ''], ...TURN_, ['look', mouse ? 'Scroll to zoom out. Very far out is the map' : 'Pinch to zoom out. Keep going to see the map', ''], ['edit', 'Press and hold anything to change it', 'm-home'], ['rooms', 'Zoom out, then hold a room to change it', 'm-home', () => canShop()], ['season', 'Try snow or fall: tap your coins, then Seasons', 'ss-winter', () => canShop()], ['home', 'Walk up to the door to go home', 'm-home'], ['basket', 'Tap the toy basket to throw a toy', 't-duck'], ['pool', 'Tap the pool and he jumps in', '', () => World3.pools.length], ['swim', 'Walk into the lake to swim', ''], ['swing', 'Tap the swing on the old oak', '']],
  };
  let told = [], laps = 0;      // what was shown lately: everything gets its turn before anything comes back
  function knows(k) { if (['swim', 'swing'].includes(k)) X.did?.(k); if (!S.hint?.[k]) { S.hint = { ...S.hint, [k]: 1 }; save(); } if (hint && hint.k === k) { hint = null; hintAt = t + 5; draw(); } }
  function nextHint() {
    const K = S.hint || {}, how = HOW[out ? 'out' : 'in'].find(a => !K[a[0]] && !told.includes(a[0]) && (!a[3] || a[3]()));
    if (how) return { k: how[0], w: how[0] === 'slide' && pushes() ? 'Push the way he should go' : how[1], i: ATLAS.r[how[2]] ? how[2] : '', to: t + 6 }; told = []; laps++; return null;
  }
  function hints() {
    const on = On_('walk') && !X.quiet?.() && S.setup && S.tab === 'dog' && !el('app').classList.contains('first') && st.step === 'free' && mode !== 'follow' && !grip && !fly && !asleep() && !st.open && !st.chip && !st.words && !st.spot && place === 'home' && !(S.away && parent());
    if (!on) { if (hint) { hint = null; draw(); } hintAt = Math.max(hintAt, t + 2.5); return; }
    if (hint) { if (t > hint.to) { told.push(hint.k); hint = null; hintAt = t + 16 + Math.min(laps, 3) * 12; draw(); } } else if (t > hintAt) { hint = nextHint(); if (!hint) hintAt = t + 10; else draw(); }
  }

  /* ---------- picking things up ---------- */
  // hold a finger on a thing: it comes up, goes with your finger over the floor, and is put down where there is room
  function grab(p, rug) {
    if (!S.setup || S.tab !== 'dog' || mode === 'follow' || place !== 'home' || fly || stick || grip || way && busyWith !== 'walk' && busyWith !== 'wait' && busyWith !== 'go' || !['free', 'toys', 'care'].includes(st.step)) return false;
    const i = under(p.x, p.y), f_ = !out && i >= 400 && i < 900 && World3.kit[i - 400] || null, r_ = !!rug && !out && !i && onRug(E.ground(p.x, p.y)), k = !out && Object.keys(STAND).find(q => STAND[q][4] === i), t_ = out === 2 && World3.movers.find(q => q.id === i), ball = !out && i === 4; if (!k && !t_ && !ball && !f_ && !r_ || (f_ || r_) && !canShop()) return false; const [x, z] = f_ ? [f_.x, f_.z] : r_ ? rugAt() : k ? put_(k) : t_ ? [t_.x, t_.z] : [b.x, b.z], g = E.ground(p.x, p.y) || { x, z };
    const nap = k === 'bed' && d.p === 'sleep'; if (!nap && !out) { stop(); if (!asleep()) d.p = 'stand'; } st.open = false; knows('hold'); grip = { k, t: t_, f: f_, r: r_, b: ball, x, z, y: 0, tx: x, tz: z, ox: x - g.x, oz: z - g.z, from: [x, z], nap, n: f_ ? f_.t : r_ ? rugAt()[2] : k ? S.turn?.[k] || 0 : 0, a: k ? ang_(k) : undefined }; grip.n0 = grip.n; if (t_) grip.n0 = grip.n = S.yardT?.[t_.id] || 0; if (navigator.vibrate) navigator.vibrate(12); draw(); return true;
  }
  // round 41: hold any of your things and you are in Edit, with that thing picked. The fence at once, a pool and a path take longer: you walk there. n: how long you have been holding
  function holdEdit(p, n = 0) {
    if (out === 2 && window.Sub?.dive()) return true;
    if (!window.Edit?.may() || !canShop()) return false; const i = under(p.x, p.y), go_ = q => { knows('hold'); navigator.vibrate?.(12); stop(); Edit.open(q); return Edit.on; };
    if (out === 2) { const g = E.ground(p.x, p.y); if (i === 39 && g) { let best = null; for (const k in World3.pieces) { const [a, b_, e, f] = World3.ends(k); for (const o of [0, 10, 20, 30]) { const x = g.x - Math.sin(c.yaw) * o, z = g.z + Math.cos(c.yaw) * o, l = Math.hypot(x - Math.max(a, Math.min(e, x)), z - Math.max(b_, Math.min(f, z))); if (l < 40 && (!best || l < best[0])) best = [l, k]; } } if (best) return go_({ t: 'fence', keys: [best[1]], kind: World3.pieces[best[1]] }); }
      if (n && !i && g) { const w = World3.poolAt(g.x, g.z, World3.RIM); if (w) return go_({ t: 'swim', id: w[0] }); } if (n > 1 && !i && g) { let way = null; for (const k in World3.ways) { const [a, b_, e, f] = World3.ends(k), l = Math.hypot(g.x - Math.max(a, Math.min(e, g.x)), g.z - Math.max(b_, Math.min(f, g.z))); if (l < 10 && (!way || l < way[0])) way = [l, k]; } if (way) return go_({ t: 'path', keys: [way[1]], kind: World3.ways[way[1]] }); } if (n > 1) return false; }
    if (!grab(p, n)) return false; if (grip.b) return undoGrab(); putDown('edit'); return true;
  }
  const undoGrab = () => { grip = null; draw(); return false; };   // the ball: that one you carry
  function carryTo(p) { if (!grip || grip.drop) return; grip.p = p; const g = E.ground(p.x, p.y); if (!g) return; let x = g.x + grip.ox, z = g.z + grip.oz; if (!out) { const q = grip.f ? [0, 0, grip.f.a, grip.f.b] : grip.k ? STAND[grip.k] : [0, 0, 5, 5]; const L = World3.rooms; x = Math.max(Math.min(...L.map(o => o.x1)) + 2.5 + q[2], Math.min(Math.max(...L.map(o => o.x2)) - 2.5 - q[2], x)); z = Math.max(3 + q[3], Math.min(Math.max(...L.map(o => o.z2)) - 3 - q[3], z)); } else { x = Math.max(12 - YARD.x, Math.min(YARD.x - 12, x)); z = Math.max(YARD.z1 + 12, Math.min(YARD.z2 - 12, z)); } grip.tx = x; grip.tz = z; dirty = true; }
  // is there room? Not in a wall, not in another thing, not on Max, not in front of a door, and he must still be able to get everywhere
  function fits_(x, z) {
    const g = grip; if (out) { World3.shift(g.t, ...g.from); const [a, b_] = g.t.hard; let ok = !inRoom(x, z) && Math.hypot(x - d.x, z - d.z) > Math.max(a, b_) + 10; mark_: for (const i of [-1, 0, 1]) for (const j of [-1, 0, 1]) if (Math.hypot(x + i * a - g.from[0], z + j * b_ - g.from[1]) > a + 9 && !World3.free(x + i * a, z + j * b_)) { ok = false; break mark_; } if (Object.values(SPOTS).some(q => Math.hypot(x - q.stand[0], z - q.stand[1]) < a + 14) || Math.abs(x - 30) < a + 12 && z > -150) ok = false; World3.shift(g.t, g.x, g.z); return ok; }
    if (g.r) return !!rugPlace(x, z, g.n); if (g.f) return kitFits(g.f, x, z); const q = g.k ? STAND[g.k] : [0, 0, 5, 5, 4]; if (!within(x, z, 1.4 + q[2], 1.9 + q[3], 1.9 + q[3]) || !off_(x, z, q[2] + 1, q[3] + 1) || World3.gaps.some(e => e.v ? Math.abs(x - e.c) < q[2] + 12 && z > e.p - 26 - q[3] && z < e.q + 26 + q[3] : Math.abs(z - e.c) < q[3] + 12 && x > e.p - 26 - q[2] && x < e.q + 26 + q[2])) return false; if (g.b) return roomFree(x, z);
    for (const k in STAND) { if (k === g.k) continue; const [a, b_] = put_(k), p = STAND[k]; if (Math.hypot((x - a) / (q[2] + p[2] + 1), (z - b_) / (q[3] + p[3] + 1)) < 1) return false; } if (!g.nap && Math.hypot((x - d.x) / (q[2] + 9), (z - d.z) / (q[3] + 8)) < 1) return false;
    if (Math.abs(x - 30) < q[2] + 9 && z < 34 + q[3]) return false; return true;
  }
  // may a big thing (a fridge, your bed) stand here? Inside one room, not in a way through, not in something else, and he still gets everywhere
  function kitFits(q, x, z, a = q.a, b_ = q.b) {
    if (!World3.rooms.some(o => x - a >= o.x1 + 1 && x + a <= o.x2 - 1 && z - b_ >= o.z1 + 1 && z + b_ <= o.z2 - 1) || World3.gaps.some(e => e.v ? Math.abs(x - e.c) < a + 18 && z - b_ < e.q + 24 && z + b_ > e.p - 24 : Math.abs(z - e.c) < b_ + 18 && x - a < e.q + 24 && x + a > e.p - 24) || Math.abs(x - 30) < a + 14 && z - b_ < 40) return false;
    if (World3.tubs.some(([, X, Z, W, H]) => Math.abs(x - X - W / 2) < a + W / 2 + 22 && Math.abs(z - Z - H / 2) < b_ + H / 2 + 22)) return false;
    if (World3.kit.some(o => o !== q && Math.abs(x - o.x) < a + o.a + 1 && Math.abs(z - o.z) < b_ + o.b + 1) || !out && Math.abs(x - d.x) < a + 8 && Math.abs(z - d.z) < b_ + 7) return false; for (const k in STAND) { if (k === 'runway') continue; const [X, Z] = put_(k), p = STAND[k]; if (Math.abs(x - X) < a + p[2] + 1 && Math.abs(z - Z) < b_ + p[3] + 1) return false; }
    const was = [q.x, q.z, q.a, q.b, grip]; Object.assign(q, { x, z, a, b: b_ }); grip = null; const add = World3.kit.includes(q) ? 0 : World3.kit.push(q), ok = all_(); if (add) World3.kit.pop(); [q.x, q.z, q.a, q.b, grip] = was; return ok;
  }
  function reach_() { const was = grip; if (!was.k) return true; const old = S.put; grip = null; S.put = { ...old, [was.k]: [was.tx, was.tz] }; const ok = all_(); S.put = old; grip = was; return ok; }
  const all_ = () => [[-60, 130], [70, 130], [0, 150], [30, 24], ...World3.rooms.slice(1).map(o => [(o.x1 + o.x2) / 2, (o.z1 + o.z2) / 2])].every(p => { const n = near_(...p); return Math.hypot(n.x - p[0], n.z - p[1]) < (World3.tubIn(...p, 20) ? 400 : 45) && roomWay({ x: 30, z: 20 }, n, 1); });
  function drop() {
    if (!grip || grip.drop) return; const g = grip, x0 = g.tx, z0 = g.tz, ok = (x, z) => { if (!fits_(x, z)) return false; g.tx = x; g.tz = z; return !g.k || reach_(); }; let done = ok(x0, z0); for (let q = 4; q < 150 && !done; q += 4) for (let a = 0; a < 20 && !done; a++) done = ok(x0 + Math.cos(a * .3142) * q, z0 + Math.sin(a * .3142) * q); if (!done) [g.tx, g.tz] = g.from; g.drop = 1; dirty = true;
  }
  // a thing you hold stays up in the air until you say so: the tick puts it down here, the arrow turns it, the cross puts it back where it was
  const turns = g => g.f || g.r ? true : g.k ? g.k === 'bed' || !!GEAR[g.k]?.[3] : !!g.t, face4 = (t_, n) => { New.turned(t_, n); if (t_.k && ATLAS.r[t_.k]?.[4]) t_.a = n * Math.PI / 2; else { t_.flip = n % 2 ? !t_.flip0 : t_.flip0; t_.a = n * Math.PI / 2 + (t_.flip0 ? Math.PI : 0); } };   // out of blocks it really turns, a flat picture only looks the other way
  const turnKit = (q, n) => { const p = World3.piece(q.n, 0, 0, ((n % 4) + 4) % 4, q); Object.assign(q, { t: p.t, a: p.a, b: p.b }); };
  function putDown(how) {
    const g = grip; if (!g || g.drop) return; if (how === 'ok') return drop(), draw(); if (how === 'edit' || how === 'shop' || how === 'wheel') { const s = g.k ? { t: 'gear', k: g.k } : g.t ? { t: 'thing', id: g.t.id, q: g.t } : g.r ? { t: 'rug' } : null, f = g.f; drop(); if (grip) { Object.assign(g, { x: g.tx, z: g.tz, y: 0 }); if (f) Object.assign(f, { x: g.tx, z: g.tz, y: 0 }); landed_(); } if (how === 'shop') return things('shop'); window.Edit?.open(f ? { t: 'furn', at: [g.tx, g.tz] } : s); if (how === 'wheel' && Edit.on && Wheel.has(Edit.sel)) { Wheel.toggle(true); Edit.show(); } return; }
    if (how === 'turn') { g.n++; if (g.f) turnKit(g.f, g.n); else if (g.r) ; else if (g.k) { const q = STAND[g.k]; [q[2], q[3]] = [q[3], q[2]]; } else { g.t.flip0 ??= !!g.t.flip; face4(g.t, g.n); } MiniGames.api.beep(420, .05); dirty = true; return; }
    if (g.f) turnKit(g.f, g.n0); if ((g.n - g.n0) % 2 && g.k) { const q = STAND[g.k]; [q[2], q[3]] = [q[3], q[2]]; } g.n = g.n0; if (g.t) { g.t.flip0 ??= !!g.t.flip; face4(g.t, g.n); } [g.tx, g.tz] = g.from; g.drop = 1; dirty = true; draw();
  }
  // where a new thing would like to stand in a room (across, down the room, which way it looks), and if there is no room there, the nearest place that is free.
  const WISH = { tv: [.95, .5, 1], piano: [.95, .8, 1], tub: [.74, .8, 0], mill: [.3, .86, 0], bear: [.06, .72, 3], disco: [.96, .62, 1], kettle: [.5, .92, 0], easel: [.12, .62, 0], lamp: [.93, .1, 0], couch: [.92, .3, 0], runway: [.78, .6, 0], cake: [.5, .72, 0], ...New.wish };
  // Max must still get everywhere, and be able to use it
  // near: { x, z } what you are looking at now, then it comes in that room if it can
  function spotFor(k, near) {
    // the shop is open outside too: look for the place as if he were in the house
    if (out || place !== 'home') { const q = [out, d.x, d.z, grip]; out = 0; [d.x, d.z] = HOME; try { return spotFor_(k, near); } finally { [out, d.x, d.z, grip] = q; freeKey = ''; } } return spotFor_(k, near);
  }
  function spotFor_(k, near) {
    const b0 = kin(k), g = GEAR[k], was = grip, C_ = [], oldP = S.put, oldT = S.turn;
    // the emptiest room first, and a couch does not go in the bathroom
    const full = World3.rooms.map((o, i) => { let a = 0; for (const q in STAND) if (q !== k) { const [x, z] = put_(q); if (x > o.x1 && x < o.x2 && z > o.z1 && z < o.z2) a += (STAND[q][2] + 9) * (STAND[q][3] + 9) * 4; } return a / ((o.x2 - o.x1) * (o.z2 - o.z1)) * 2600 + i * 60 + (['kitchen', 'bath', 'hall'].includes(o.k) && !['cake', 'kettle'].includes(b0) ? 500 : 0) + (near ? Math.hypot(Math.max(o.x1 - near.x, 0, near.x - o.x2), Math.max(o.z1 - near.z, 0, near.z - o.z2)) * 4 : 0); });
    for (const [ri, o] of World3.rooms.entries()) for (const n of g[3] && !['mill', 'easel'].includes(b0) ? [0, 3, 1] : [0]) { const a = n % 2 ? g[1] : g[0], b_ = n % 2 ? g[0] : g[1]; for (let x = o.x1 + a + 3; x <= o.x2 - a - 3; x += 7) for (let z = o.z1 + b_ + 4; z <= o.z2 - b_ - 6; z += 7) { const f = WISH[b0], [fx, fz, fn] = f; C_.push([Math.hypot(x - o.x1 - (o.x2 - o.x1) * fx, z - o.z1 - (o.z2 - o.z1) * fz) + (n === fn ? 0 : 45) + (['bear', 'tv', 'piano', 'easel', 'lamp'].includes(b0) && Math.abs(x - 14) < 58 && z > 84 ? 120 : 0) + (Math.hypot(x + 5, z - 62) < 60 ? 160 : 0) + full[ri], x, z, n]); } }
    C_.sort((a, q) => a[0] - q[0]); let hit = null; for (const see of [1, 0, -1]) {   // -1: a full house. It stands free and he still gets everywhere, that is enough. You can move it
      if (hit) break; let tries = 0; for (const [, x, z, n] of C_) { STAND[k] = [x, z, n % 2 ? g[1] : g[0], n % 2 ? g[0] : g[1], g[2]]; grip = { k, x, z, tx: x, tz: z, nap: 1, a: 0 }; if (!fits_(x, z)) continue; if (++tries > (see < 0 ? 160 : 90)) break; if (!reach_()) continue; if (see < 0) { hit = [Math.round(x * 2) / 2, Math.round(z * 2) / 2, n]; break; } grip = null; S.put = { ...oldP, [k]: [x, z] }; S.turn = { ...oldT, [k]: n }; const ok = [k, ...Object.keys(STAND)].every(q => !USES[kin(q)] || seen_(q)) && ['bowl', 'water'].every(q => { const p = side_(q), [X, Z] = put_(q); return Math.hypot(p.x - X, p.z - Z) < 23; }) && (!see || [k, ...Object.keys(STAND)].every(q => !USES[kin(q)] || clear_(q))); S.put = oldP; S.turn = oldT; if (ok) { hit = [Math.round(x * 2) / 2, Math.round(z * 2) / 2, n]; break; } } }
    grip = was; freeKey = ''; return hit;
  }
  // a big thing has a new place: it belongs to the room it stands in now, and the house is saved with it
  function keepKit(q) { const i = World3.rooms.findIndex(o => q.x > o.x1 && q.x < o.x2 && q.z > o.z1 && q.z < o.z2); if (i >= 0) q.r = i; S.house = World3.list(1); freeKey = ''; window.Walk?.sync(); dirty = true; }
  function landed_() { const g = grip; grip = null; const p = [Math.round(g.tx * 2) / 2, Math.round(g.tz * 2) / 2]; if (g.f) { Object.assign(g.f, { x: g.tx, z: g.tz, y: 0 }); keepKit(g.f); } else if (g.r) { S.put = { ...S.put, rug: rugPlace(...p, g.n) || p }; S.turn = { ...S.turn, rug: g.n % 2 }; } else if (g.k) { S.put = { ...S.put, [g.k]: p }; S.turn = { ...S.turn, [g.k]: ((g.n % 4) + 4) % 4 }; if (GEAR[g.k]) Object.assign(STAND[g.k], p); freeKey = ''; } else if (g.t) { World3.shift(g.t, ...p); g.t.y = 0; S.yard = { ...S.yard, [g.t.id]: p }; S.yardT = { ...S.yardT, [g.t.id]: g.n % 4 }; } else Object.assign(b, { x: p[0], z: p[1], y: 0 }); save(); if (!out && !g.nap && !roomFree(d.x, d.z)) Object.assign(d, near_(d.x, d.z)); if (g.nap) d.y = 0; if (!out && !asleep()) { still_ = t + .8; idleAt = t + 8; } draw(); }

  /* ---------- nearer, further, higher, and walking with your finger ---------- */
  // FAR: as far out as you can go and still be in the game. Only one more pinch there opens the map, and nearer again on the map brings you back to FAR
  const FAR = .1; let past = 1, pastT = 0;
  function zoomTo(z, start = zoom, ratio = 1) {
    if (S.tab === 'map') { if (!X.map) return; over = Math.max(.92, ratio ** .8); dirty = true; if (over > 1.35) { over = 1; zoom = FAR; go('dog'); return 'back'; } return; } if (mode === 'follow' || S.tab !== 'dog') return;
    over = z < FAR && start < .15 && !grip && S.adv && place === 'home' ? Math.max(.7, z / FAR) : 1; if (over < .72 && X.openMap?.()) { over = 1; return 'map'; }
    const was = open_(); zoom = Math.max(FAR, Math.min(1.9, z)); if (Math.abs(zoom - 1) < .03) zoom = 1; dirty = true; if (was !== open_()) draw();
  }
  // the wheel does the same. Leave it half way and the world comes back to where it was
  function wheelTo(f) { clearTimeout(pastT); pastT = setTimeout(() => { past = over = 1; dirty = true; }, 900); if (S.tab === 'map') { past = Math.max(1, past * f); if (zoomTo(1, 1, past ** .95)) past = 1; return; } if (zoom > FAR * 1.001 || f > 1 && past * f >= 1) past = 1; else { past *= f; if (zoomTo(FAR * Math.sqrt(past), FAR)) past = 1; return; } zoomTo(zoom * f, 1); }
  function tiltBy(n) { const l = look(); l.tilt = Math.max(0, Math.min(3, tilt() + n)); save(); dirty = true; if (S.tab === 'you') render(); }
  // may you walk with him here? Only a page, a game, Edit and the walk of the lesson say no. What he is doing never does
  const mayWalk = () => S.setup && S.tab === 'dog' && (mode === 'garden' || mode === 'room' && !out) && place === 'home' && !(S.away && parent()) && !X.edit && ['free', 'toys', 'care', 'good', 'pour'].includes(st.step);
  // Edit begins, from anywhere: what he was doing ends at once, a ball in the air comes down, friends go home (round 42)
  function quiet_() {
    if (X.edit || place !== 'home') return; window.Fun?.quit(); window.Visits?.quit?.(); window.Play?.quit?.(); if (fly) { fly = hold = false; Object.assign(b, { ...near_(b.x, b.z), y: 0 }); if (out) Object.assign(b, World3.near(d.x + 14, d.z + 10)); }
    const f = owe; owe = null; X.leap = X.under = 0; stop(); f?.(); if (!okOut()(d.x, d.z)) Object.assign(d, out ? World3.near(d.x, d.z, World3.swim) : near_(d.x, d.z)); if (!asleep()) d.p = 'stand'; Object.assign(st, { step: 'free', spot: null, open: false, words: null }); dirty = true;
  }
  function takeOver() {
    if (!mayWalk()) return false; if (busyWith === 'leap') return true;   // over the bar or in the tunnel: he lands first, and goes on where you push
    const did_ = busyWith || fly || st.step !== 'free'; hand++; if (asleep()) { roused = true; say(`${esc(S.name)} is up`, 1500); } else if (did_) st.words = null;
    if (hid || owe) doorTo = 0; if (fly) { fly = hold = false; Object.assign(b, { ...near_(b.x, b.z), y: 0 }); } stop(); const f = owe; owe = null; f?.(); st.step = 'free'; st.spot = null; st.open = false;
    if (!okOut()(d.x, d.z)) Object.assign(d, out ? World3.near(d.x, d.z, World3.swim) : near_(d.x, d.z)); d.p = 'stand'; dirty = true; return true;
  }
  // on the doorstep: between the room and the garden
  const sill_ = (x, z) => place === 'home' && x > 17 && x < 43 && z > -16 && z < 14;
  const okOut = () => out ? (x, z) => World3.swim(x, z) || sill_(x, z) || z > 6 && World3.inside(x, z) > 0 && roomFree(x, z) : (x, z) => roomFree(x, z) || World3.tubIn(x, z, 12) || sill_(x, z) || z < -6 && World3.swim(x, z);
  // one step. Something in the way: he goes round it. Into a doorway between two rooms: he comes to the middle of it. False when he cannot go on at all
  function step_(vx, vz, sp) {
    const ok = okOut(); if (!ok(d.x, d.z)) { d.x += vx * sp; d.z += vz * sp; return true; }
    if (!out) for (const g of World3.gaps) { const [al, ac, go_1, off] = g.v ? [d.z - g.p, d.x - g.c, vz, 1] : [d.x - g.p, d.z - g.c, vx, 0]; if (Math.abs(al) < 40 && Math.abs(ac) < 34 && Math.abs(ac) > 1.5 && Math.abs(go_1) > .5 && (go_1 > 0 ? al < 6 : al > -1)) { const n = -Math.sign(ac) * Math.min(Math.abs(ac), sp * .8), X = off ? d.x + n : d.x, Z = off ? d.z : d.z + n; if (ok(X, Z)) { d.x = X; d.z = Z; } break; } }
    // the front door helps the same way, from both sides
    if (place === 'home') { const ac = d.x - 30; if (Math.abs(ac) < 27 && Math.abs(ac) > 1.5 && (d.z < 0 ? vz > .5 && d.z > -40 : vz < -.5 && d.z < 40)) { const X = d.x - Math.sign(ac) * Math.min(Math.abs(ac), sp * .8); if (ok(X, d.z)) d.x = X; } }
    for (const w of [0, .45, -.45, .9, -.9, 1.35, -1.35]) { const cw = Math.cos(w), sw = Math.sin(w), c1 = vx * cw - vz * sw, c2 = vx * sw + vz * cw, X = d.x + c1 * sp * cw, Z = d.z + c2 * sp * cw; if (ok(X, Z) && nose_(X + c1 * 12, Z + c2 * 12)) { d.x = X; d.z = Z; return true; } } return false;
  }
  /* the front door (round 31): a board on a hinge with a spring. Whoever walks into it pushes it, from the room or from the garden, and it swings shut behind them, a little too far and back.
     hinge.a: how far it is turned (0 shut, over 0 into the room, under 0 into the garden), v: how fast. doorTo 1: something else holds it open (the party, the walk). sink: the walls go down while he is on the doorstep, so you never lose him */
  const hinge = { a: 0, v: 0, hit: false }, SPRING = 30, SOFT = 3.6, WIDE = 1.95, LEAF = 31; let sink = 0, late_ = 0;
  // you go out after him, when he is clear of the door. When we look from inside the house you come from the side instead: you would stand right in front of him
  const after_ = () => { if (!X.person) { late_ = 0; return false; } if (!late_ || u) { late_ = 0; return true; } if (d.z > -58 && d.x > -30 && d.x < 90) return false; if (Math.cos(c.yaw) > .4) { const l = Math.min(230, W / 2 / c.m + 22), q = World3.near(d.x - Math.cos(c.yaw) * l, d.z - Math.sin(c.yaw) * l + 8, World3.free); u = { ...q, h: Math.PI / 2, walk: 1 }; } else u = { x: 30, z: 34, h: 0, walk: 1, door: 1 }; late_ = 0; return true; };
  const inDoor = () => place === 'home' && !hid && busyWith !== 'walk' && (d.x > 6 && d.x < 54 && d.z > -15 && d.z < 12 || out === 2 && World3.inside(d.x, d.z) > 0);
  // somebody at x, z, so wide: the board has to be out of their way, on the side they push it to
  function shove(q, r_) {
    const x = q.x - 14.5, z = q.z, l = Math.hypot(x, z); if (l > LEAF + r_ * .6 || x < 1) { q.side = 0; return null; } const at_ = Math.atan2(z, x), need = Math.asin(Math.min(.95, r_ / Math.max(l, r_ * 1.05))); q.side ||= at_ > hinge.a ? 1 : -1;
    return q.side > 0 ? at_ - need < hinge.a ? at_ - need : null : at_ + need > hinge.a ? at_ + need : null;
  }
  function doorway(dt, quiet) {
    let busy = false; const h_ = hinge, was = h_.a, to = doorTo ? WIDE : 0;
    if (place === 'home') {
      h_.v += ((to - h_.a) * SPRING - h_.v * SOFT) * dt; h_.a += h_.v * dt; if (quiet) { h_.a = to; h_.v = 0; }
      if (!doorTo) { let push = null; for (const [q, r_] of [[d, 10], [u, 7]]) { if (!q || q === d && hid) continue; const a = shove(q, r_); if (a !== null) push = a; } if (push !== null) { const a = Math.max(-WIDE, Math.min(WIDE, push)); h_.v = Math.max(-9, Math.min(9, (a - was) / Math.max(dt, .008))); h_.a = a; if (!h_.hit) { h_.hit = true; knock(150); } } else if (h_.hit && Math.abs(h_.a) < .06) { h_.hit = false; knock(105); } }
      if (Math.abs(h_.a - to) < .006 && Math.abs(h_.v) < .05) { h_.a = to; h_.v = 0; } if (h_.a !== was) busy = true; door = h_.a / 2.95;
    } else if (h_.a) { h_.a = h_.v = door = 0; busy = true; }
    // the walls go down as he steps on the doorstep. Down: the picture of the room and of the garden are the same, so that is when it changes over, both ways
    const on_ = inDoor() || !out && d.z < 0 && !hid && busyWith !== 'walk' && place === 'home', s = on_ && !out ? 1 : 0; if (sink !== s) { sink = quiet ? s : s ? Math.min(1, sink + dt * 4.5) : Math.max(0, sink - dt * 2.6); busy = true; }
    if (!out && mode === 'room' && on_ && sink === 1 && d.z < -4) { out = 2; mode = 'garden'; lift = 1; hidAt = t; sink = now = 0; knows('out'); if (['toys', 'care'].includes(st.step)) st.step = 'free'; st.spot = null; st.open = false; u = null; late_ = 1; draw(); busy = true; }
    else if (out === 2 && mode === 'garden' && lift === 1 && d.z > 4 && World3.inside(d.x, d.z)) { out = late_ = 0; mode = 'room'; sink = 1; now = Math.max(0, World3.inside(d.x, d.z) - 1); knows('home'); st.spot = null; if (busyWith === 'in') { busyWith = 'wait'; st.words = null; } draw(); busy = true; }
    if (u && !out && !h_.hit && Math.abs(h_.a) < .02) { u = null; busy = true; } return busy;
  }
  const knock = f => { if (S.sound !== false && S.tab === 'dog') MiniGames.api.beep(f, .07, 'triangle', .05, f * .6); };
  const face1 = (vx, vz, dt) => { const a = Math.atan2(vx, -vz) - d.h; d.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 11); d.y = 0; idleAt = t + 5; };
  // Settings, Walking: Push (as in Shade Dash). He goes the way you push on the glass, faster the further you push, and stops when you let go.
  // Where the finger came down is the middle of the stick; it comes along when the finger goes further than 1.35 of a full push
  const FULL_ = 44, DEAD_ = 6, pushes = () => S.steer === 'push';
  ACT.steer = k => { S.steer = k === 'push' ? 'push' : undefined; save(); render(); };
  const pressed_ = e => { pull.x = e.clientX; pull.y = e.clientY; const l = Math.hypot(pull.x - pull.ax, pull.y - pull.ay), m = FULL_ * 1.35; if (l > m) { pull.ax += (pull.x - pull.ax) * (1 - m / l); pull.ay += (pull.y - pull.ay) * (1 - m / l); } if (stick) knows('slide'); };
  function pushBy(dt) {
    if (X.leap !== undefined && busyWith === 'leap') return; const p = pull; let ux = 0, uy = 0, f = 0;
    if (p) { const x = p.x - p.ax, y = (p.y - p.ay) / Math.max(.42, c.k), l = Math.hypot(p.x - p.ax, p.y - p.ay), g = Math.hypot(x, y) || 1; if (l > DEAD_) { ux = x / g; uy = y / g; f = Math.min(1, (l - DEAD_) / (FULL_ - DEAD_)); } }
    const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), top = (out ? 165 * (X.pace?.() ?? 1) * (X.swim ? .55 : 1) : 105) / Math.max(.06, Math.min(1, c.m)), sp = f ? top * (.35 + .65 * f) : 0, k = Math.min(1, dt * 11), wx = (ux * cs - uy * sn) * sp, wz = (ux * sn + uy * cs) * sp;
    stick.gx = (stick.gx || 0) + (wx - (stick.gx || 0)) * k; stick.gz = (stick.gz || 0) + (wz - (stick.gz || 0)) * k;
    const v = Math.hypot(stick.gx, stick.gz), x0 = d.x, z0 = d.z; if (v > top * .03) { const l = v * dt, n = Math.ceil(l / 5); for (let i = 0; i < n; i++) if (!step_(stick.gx / v, stick.gz / v, l / n)) { stick.gx = stick.gz = 0; break; } }
    if (!stick) return; const q = Math.min(1, dt * 14); stick.vx += ((d.x - x0) / dt - stick.vx) * q; stick.vz += ((d.z - z0) / dt - stick.vz) * q; c.x += d.x - x0; c.z += d.z - z0;
    const v_ = Math.hypot(stick.vx, stick.vz), see = v_ * Math.min(1, c.m); stick.x = ux * f; stick.y = uy * f;
    if (f || see > 3) { if (f) face1(ux * cs - uy * sn, ux * sn + uy * cs, dt); if (see > 3) Acts.stride(v_, dt); else { d.p = 'stand'; Acts.land(); } } else { d.p = 'stand'; Acts.land(); idleAt = t + 5; }
    if (out) here();
  }
  // with the arrow keys
  function walkBy(dt) {
    if (X.leap !== undefined && busyWith === 'leap') return;   // he is over the bar or in the tunnel (park.js)
    const m = Math.hypot(stick.x, stick.y); if (m < .18) { d.p = 'stand'; Acts.land(); return; } const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), vx = (stick.x * cs - stick.y * sn) / m, vz = (stick.x * sn + stick.y * cs) / m, sp = (out ? (60 + (World3.yard(d.x, d.z) ? 95 : 125) * m) * (X.pace?.() ?? 1) * (X.swim ? .55 : 1) : 45 + 50 * m) * dt;
    const x0 = d.x, z0 = d.z; step_(vx, vz, sp); face1(vx, vz, dt); Acts.stride(Math.hypot(d.x - x0, d.z - z0) / Math.max(dt, .001), dt); if (out) here();
  }
  // with your finger: the ground stays under it, as fast as he can run. From far away the same finger is a longer way, so he runs faster too
  const fast_ = () => (out ? 420 * (X.pace?.() ?? 1) * (X.swim ? .5 : 1) : 230) / Math.max(.06, Math.min(1, c.m));
  function tugBy(dt) {
    if (X.leap !== undefined && busyWith === 'leap') { tow.x = tow.z = 0; stick.go = null; return; }
    const g = stick.go, x0 = d.x, z0 = d.z, top = fast_(); if (g) { tow.x = g.x * dt; tow.z = g.z * dt; const f = Math.exp(-dt * (out ? 1.8 : 3.4)); g.x *= f; g.z *= f; }   // round 31: longer than before (2.6 and 5)
    const l = Math.hypot(tow.x, tow.z), sp = Math.min(l, top * dt), cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); let stuck = false;
    if (l > .01) {
      const vx = tow.x / l, vz = tow.z / l; const rest_ = Math.min(l - sp, top * .12); tow.x = vx * rest_; tow.z = vz * rest_;   // a finger faster than he can run: the rest is forgotten
      const n = Math.ceil(sp / 5); for (let i = 0; i < n; i++) { if (!step_(vx, vz, sp / n)) { stuck = true; tow.x = tow.z = 0; break; } }
    }
    // how fast he really goes, a little smoothed: that is how his legs move and where he looks
    if (!stick) return; const q = Math.min(1, dt * 14); stick.vx += ((d.x - x0) / dt - stick.vx) * q; stick.vz += ((d.z - z0) / dt - stick.vz) * q; const v_ = Math.hypot(stick.vx, stick.vz), see = v_ * Math.min(1, c.m), m = Math.min(1, see / 100), ux = stick.vx / (v_ || 1), uz = stick.vz / (v_ || 1);
    stick.x = (ux * cs + uz * sn) * m; stick.y = (-ux * sn + uz * cs) * m; c.x += d.x - x0; c.z += d.z - z0;   // the camera goes exactly with him, or the ground would slip away under your finger
    if (see > 3) { face1(ux, uz, dt); Acts.stride(v_, dt); } else { d.p = 'stand'; Acts.land(); idleAt = t + 5; }
    if (out) here(); if (g && stick && (stuck || Math.hypot(g.x, g.z) * c.m < 9 || !mayWalk())) { stick = null; still_ = t + 1.1; idleAt = t + r(4, 6); d.p = 'stand'; draw(); }
  }
  const end_ = () => { stick = null; tow.x = tow.z = 0; from = null; drag = false; };
  // near a game: its sign comes up. Away from it: it goes
  function here() { if (X.here?.() || window.Wild?.Q) return; const k = Object.keys(SPOTS).find(q => Math.hypot(d.x - SPOTS[q].stand[0], d.z - SPOTS[q].stand[1]) < (st.spot === q ? 80 : 44)) || null; if (k !== st.spot) { st.spot = k; draw(); } }
  // coins for a job: +10 comes up beside them
  function paid(n) { st.plus = n; [784, 1047].forEach((f, i) => setTimeout(() => MiniGames.api.beep(f, .1, 'square', .04), i * 90)); draw(); const id = paid.id = {}; later(3200, () => { if (paid.id === id) { st.plus = 0; draw(); } }); }
  // round 25. One tap on him: his page. Two quick ones: you stroke him, and every quick tap after that is one more.
  // A finger that stays on him: he does a trick, the new one first. When he knows them all he does two in a row
  let lastTrick = '';
  function doTrick() {
    if (asleep()) return say(`${esc(S.name)} is asleep`, 1800); if (fly || grip || mode === 'follow' || hid) return; const T = trk(), L = known().filter(k => k !== 'free' && !(out && ['crawl', 'slippers'].includes(k))); if (!L.length) return stroke();
    const any = () => { const A = L.filter(k => k !== lastTrick); return A[Math.random() * A.length | 0] || L[0]; }, k = T.new && L.includes(T.new) ? T.new : any(); if (T.new === k) { T.new = ''; save(); } lastTrick = k; knows('ask'); if (window.Quest) Quest.menu = null; ACT.trick(k);
    if (known().length < ALLTRICKS.length) return; const two = any(), me_ = doTrick.id = {}, h_ = hand, wait = n => later(300, () => { if (doTrick.id !== me_ || h_ !== hand || stick || S.tab !== 'dog') return; if (busyWith === 'trick' && n) return wait(n - 1); lastTrick = two; ACT.trick(two); }); later(700, () => wait(40));
  }
  // stroking: he leans over and looks up at you, and after a few times he lies down for more
  let petting = false, tapAt = 0, tapT = 0, strokes = 0, strokeAt = -99;
  function touch_() { const n = performance.now(); clearTimeout(tapT); if (n - tapAt < (petting ? 900 : 370)) { tapAt = n; petting = true; return stroke(); } petting = false; tapAt = n; tapT = setTimeout(page_, 370); }
  // his page: one tap on him, or on his picture in the menu when you are with him already
  function page_() { if (S.tab === 'dog' && !['game', 'edit'].includes(st.step) && !window.Quest?.P && !X.edit && !(typeof Tour !== 'undefined' && Tour.on)) things('max'); }
  function stroke() {
    if (fly || grip || mode === 'follow' || hid) return; const nap = asleep(), first = t - strokeAt > 7, me_ = strokeAt = t; strokes = first ? 1 : strokes + 1; const n = strokes, see = c.yaw + 3.55, still = () => strokeAt === me_ && busyWith === 'love', J = [523, 587, 659, 784, 880];
    MiniGames.api.beep(J[Math.min(4, n - 1)], .16, 'sine', .06, J[Math.min(4, n - 1)] * 1.12); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(9); knows('pat'); X.did?.('stroke');
    for (let i = 0; i < Math.min(8, 3 + n); i++) later(i * 110, () => bit('heartp', d.x + r(-13, 13), r(17, 30), d.z + 4, r(11, 19), 1.7)); dirty = true;
    if (nap) return say(`${esc(S.name)} smiles in his sleep`, 1700);
    stop(); busyWith = 'love'; idleAt = t + 12; const lie = n >= 4, P = lie ? 'sleep' : 'sit'; if (lie) gait = ['sleep']; Object.assign(d, { p: P, h: lie ? 1.9 + c.yaw : see, y: 0 });
    if (!lie) for (let i = 0; i < 12; i++) later(i * 120, () => { if (!still()) return; d.p = i % 4 > 1 ? 'thirsty' : 'sit'; d.h = see + (i & 1 ? .16 : -.16); dirty = true; });
    later(lie ? 2600 : 1700, () => { if (!still()) return; stop(); Object.assign(d, { p: 'sit', h: see }); dirty = true; draw(); }); say(n > 5 ? 'He could lie here all day' : n > 3 ? 'He lies down for more' : n > 1 ? 'More, please' : 'He loves that!', 1700);
    const m = (S.dn || 0) * 1440 + S.t; if (S.need.play < 10 && !(S.petAt > m - 30 && S.petAt <= m)) { S.petAt = m; change({ play: 1 }, 'play'); }
  }
  const basket_ = i => World3.movers.some(q => q.id === i && q.n === 'bucket' && !q.gone);
  function tap(i, p) {
    hush = ''; if (!S.setup || el('app').classList.contains('first') || mode === 'follow') return; if (window.Bees) i = Bees.near(i, p); if (X.tap?.(i, p)) return; if (S.tab !== 'dog') return i === 1 && S.tab !== 'things' ? things('max') : go('dog'); if (['toys', 'care'].includes(st.step) && i !== 7 && !(out === 2 && basket_(i))) { st.step = 'free'; return draw(); }
    if (out === 2 && basket_(i)) return ACT.basket();
    if (i === 1) return hearts() === 0 ? ACT.wake() : touch_(); if (i === 3) return out === 2 ? goIn() : goOut(); if (i === 4) return kick(b.n); if (i === 7) return ACT.basket(); if ((i >= 30 && i < 60 && i !== 38 && i !== 39 || i >= 900 && i < 950) && !out) { const k = Object.keys(GEAR).find(q => GEAR[q][2] === i); if (k && kin(k) === 'lamp') { swap_(k, 'lamp'); suit(); return tap(38, p); } if (k && !asleep()) { X.did?.('use'); return void useIt(k, 1); } } if (i === 13) return ACT.give('paws'); if (i === 5) return things('shop'); if (i === 12) { const q = S.tasks.find(k => k.mess && !k.done); return q && ACT.scrub(q.id); }
    const k = { 8: 'poo', 9: 'itchy', 10: 'walk', 11: 'food', 14: 'lily' }[i]; if (k) goTo(k); else window.WalkTo?.ground(i, p);
  }
  function things(tab) { if (carer()) return emergency(); st.open = false; st.tr = st.said = null; if (st.step === 'toys') st.step = 'free'; S.shelf = tab; go('things'); }

  /* ---------- out of the door and back, and the games ---------- */
  // place: name, what the bubble says, the best so far, where Max stands
  const best = id => () => { const q = MiniGames.best(id); return q ? `Best: ${q[1]}, ${esc(q[0])}` : 'No score yet'; };
  const GAMES = { poo: ['Poo patrol', 'Poo patrol. Bag it all, but leave the moles alone', best('poo-2')], itchy: ['Itchy!', 'Itchy! Tap the dogs with a tick before the time is up', best('itchy-2')], food: ['Drop it!', 'Drop it! Swipe the bad food away before he eats it', best('food-2')], walk: ['Squirrel', 'Squirrel! He saw one. Catch it!', best('walkies-2')], lily: ['Lily pads', 'Lily pads. A cheeky frog! Hop after him from pad to pad', best('lily')] };
  // out by himself (you tapped the door, or a line at the top): the same walk as with your finger, and you can take over at any moment
  function goOut() {
    if (out || mode !== 'room' || S.tab !== 'dog') return; knows('out'); if (fly) { fly = hold = false; d.y = 0; Object.assign(b, { ...near_(home0()[0] + 33, home0()[1] + 18), y: 0 }); } if (asleep()) return say(`${esc(S.name)} is asleep`, 1800); if (S.away && parent()) return; if (night() && window.Locks?.stop('night')) return; stop(); st.step = 'free'; st.open = false; st.words = 'Out we go!'; st.spot = null; busyWith = 'out'; draw();
    const end = () => { busyWith = null; st.words = null; d.p = 'stand'; still_ = t + .6; draw(); }; if (calm.matches) return later(500, () => { garden(); end(); });
    go_([{ x: 30, z: 24 }, { x: 30, z: 8 }, { x: 30, z: -30 }, { x: 30, z: -112 }], end, 98);
  }
  // over the paths to a place. Far away he runs, and the camera looks where he goes
  function walkTo(p, f) { stop(); st.spot = null; const L = World3.route(d, p); let l = 0, q = d; for (const a of L) { l += Math.hypot(a.x - q.x, a.z - q.z); q = a; } lead = f ? 1 : 0; busyWith = 'go'; go_(L, () => { busyWith = null; lead = 0; d.p = 'stand'; still_ = t + .7; here(); f && f(); dirty = true; }, l > 900 ? 330 : l > 500 ? 230 : l > 200 ? 160 : 108); draw(); }
  function goTo(k) { if (mode !== 'garden') return; const p = SPOTS[k]; st.spot = null; st.words = null; walkTo({ x: p.stand[0], z: p.stand[1] }, () => { face_(p.yaw || 0); st.spot = k; Object.assign(d, { p: 'sit', h: Math.atan2(p.at[0] - d.x, d.z - p.at[1]) }); draw(); }); }
  function goIn() {
    if (mode !== 'garden') return; knows('home'); stop(); end_(); drop(); st.spot = null; st.words = 'Home we go'; draw();
    const end = () => { stop(); rest(); st.words = null; draw(); }; if (calm.matches) { out = 0; mode = 'room'; u = null; lift = 0; face_(deep() ? .35 : 0); return end(); }
    const L = World3.route(d, { x: 30, z: -36 }); let l = 0, q = d; for (const a of L) { l += Math.hypot(a.x - q.x, a.z - q.z); q = a; }
    go_(L, () => { go_([{ x: 30, z: -8 }, { x: 30, z: 26 }], () => { if (Math.cos(turn) > .3) face_(deep() ? .35 : 0); const n = near_(...home0()); HM = [n.x, n.z]; go_([{ x: HM[0], z: HM[1] }], end, 92); busyWith = 'wait'; }, 98); busyWith = 'in'; }, Math.max(120, Math.min(340, l / 2.8))); busyWith = 'in';
  }
  // a round shutter closes on Max, or opens from him
  function shut(open, f) { const q = el('iris'); if (calm.matches) { q.hidden = true; return f && f(); } const p = !gl.on && E.at(d.x, d.z, c) || { x: W / 2, y: U + V / 2 }; q.style.left = Math.round(p.x) * 3 + 'px'; q.style.top = Math.round(p.y - U - 14) * 3 + 'px'; q.className = open ? 'open' : 'close'; q.hidden = false; later(open ? 560 : 520, () => { if (open) q.hidden = true; f && f(); }); }
  function play(k = st.spot) { if (!k) return; shut(false, () => { st.step = 'game'; draw(); MiniGames.open({ poo: 'poo-2', itchy: 'itchy-2', walk: 'walkies-2', food: 'food-2', lily: 'lily' }[k]); el('iris').hidden = true; }); }
  // a finished game: play counts as playing with him, and pays a few coins (COINS.play, beat, record; games/shell.js says which). No limit in a day, decided (round 25)
  const lastScore = id => stat().last?.[id] || 0;
  function played(id, score, pay) {
    const s = stat(); s.coins += pay; if (score > 0) s.last = { ...s.last, [id]: score }; s.games = { ...s.games, [id]: (s.games?.[id] || 0) + 1 }; if (S.need.play < 10) S.need = { ...S.need, play: Math.min(10, S.need.play + 2) }; save(); return pay;
  }
  function gameOver() { st.step = 'free'; st.spot = null; if (!out) { stop(); rest(); } draw(); shut(true); award(who()); }

  /* ---------- toys: out of the basket, thrown round the room, Max after them ---------- */
  function kick(n) {
    if (out === 2) { st.step = 'free'; st.open = false; return X.toss?.(n); } if (hold || out || S.tab !== 'dog' || asleep()) return; const side = () => Math.random() < .5 ? -1 : 1, slow = n === 't-disc'; v = { x: side() * r(180, 280), z: side() * r(60, 110), y: r(170, 250) * (slow ? .5 : 1), g: slow ? 130 : 420, up: n === 't-ball' || n === 't-blue' ? .7 : .35 };
    if (fly) return; stop(); if (st.step === 'toys') Object.assign(b, { x: put_('bucket')[0] + 6, z: put_('bucket')[1] - 4, y: 22 }); b.n = n; st.step = 'free'; st.open = false; st.words = `Go on, ${esc(S.name)}!`; since = 0; busyWith = 'play'; draw(); if (calm.matches) return later(900, fetched); fly = true;
  }
  function bounce(dt) {
    since += dt; const run = (x, z, sp) => { const far = Math.hypot(x - d.x, z - d.z), p = place === 'home' && !line(d, { x, z }) ? roomWay(d, { x, z })[0] : { x, z }; x = p.x; z = p.z; const dx = x - d.x, dz = z - d.z, l = Math.hypot(dx, dz), s = Math.min(l, sp * dt); if (l > .4) { d.x += dx / l * s; d.z += dz / l * s; const a = Math.atan2(dx, -dz) - d.h; d.h += Math.atan2(Math.sin(a), Math.cos(a)) * Math.min(1, dt * 12); } d.p = Math.floor(t * 8) % 2 ? 'walk1' : 'walk2'; return far - s; };
    if (hold) { const l = run(HM[0], HM[1], 84); b.x = d.x + Math.sin(d.h) * 13; b.z = d.z - Math.cos(d.h) * 13; b.y = 15; if (l < 1) fetched(); return; }
    b.x += v.x * dt; b.z += v.z * dt; b.y += v.y * dt; v.y -= v.g * dt; if (b.y <= 0) { b.y = 0; v.y = v.y < -36 ? -v.y * v.up : 0; v.x *= .86; v.z *= .86; } if (b.y > 120) { b.y = 120; v.y = -Math.abs(v.y) * .8; }
    const R_ = World3.rooms[now], zm = Math.min(R_.z2 - 20, R_.z1 + 128); if (b.x < R_.x1 + 7.5 || b.x > R_.x2 - 7.5) { b.x = Math.max(R_.x1 + 7.5, Math.min(R_.x2 - 7.5, b.x)); v.x *= -.92; } if (b.z < R_.z1 + 8 || b.z > zm) { b.z = Math.max(R_.z1 + 8, Math.min(zm, b.z)); v.z *= -.92; }
    if (place === 'home' && b.y < 15) for (const k in STAND) { const [x, z] = put_(k), q = STAND[k], e = Math.hypot((b.x - x) / (q[2] + 4), (b.z - z) / (q[3] + 4)); if (e < 1) { const nx = (b.x - x) / (q[2] + 4) ** 2, nz = (b.z - z) / (q[3] + 4) ** 2, l = Math.hypot(nx, nz) || 1, w = (v.x * nx + v.z * nz) / l; b.x = x + (b.x - x) / (e || 1); b.z = z + (b.z - z) / (e || 1); if (w < 0) { v.x -= 1.8 * w * nx / l; v.z -= 1.8 * w * nz / l; } } }
    if (since > .35) { const near = run(b.x, b.z, 98); d.y = 0; if (near < 26 && b.y > 15 && b.y < 56) { d.p = 'jump'; d.y = 5; } if ((near < 11 && b.y < 16 && since > 1.8) || since > 9) { hold = true; d.y = 0; } }
  }
  function fetched() { fly = hold = false; Object.assign(b, { ...near_(home0()[0] + 33, home0()[1] + 18), y: 0 }); stop(); rest(); d.p = 'stand'; st.step = 'good'; say(`${esc(S.name)} brought it back`, 2400); change({ play: 2 }, 'play'); const h_ = hand; later(2400, () => { if (h_ !== hand) return; st.step = 'free'; rest(); draw(); }); }

  /* ---------- tricks he has learned ---------- */
  function trick(k) {
    if (S.tab !== 'dog') go('dog'); if (k === 'free') return X.loose?.(); const far = out; if (fly || hid || asleep() || !['room', 'garden'].includes(mode) || far && ['crawl', 'slippers'].includes(k)) return; const base = () => { if (far) { d.p = 'sit'; d.y = 0; d.h = c.yaw + 3.55; } else rest(); }; stop(); base(); st.step = 'free'; st.open = false; busyWith = 'trick'; idleAt = t + 30; const N = esc(S.name), at_ = (ms, f) => later(ms, () => { if (busyWith === 'trick') { f(); dirty = true; } }), pose = (p, h = 3.55, y = 0) => Object.assign(d, { p, h: h + (far ? c.yaw : 0), y }), done = ms => at_(ms, () => { stop(); base(); say(`Well done, ${N}!`, 1800); }), tell = w => { st.words = w; draw(); }, walk = (P, f, g, sp) => { go_(P, f, sp); gait = g; };
    if (k === 'spin') { tell('Spin!'); for (let i = 0; i <= 16; i++) at_(i * 95, () => pose('stand', 3.55 + i * Math.PI / 4)); done(1900); }
    else if (k === 'speak') { tell(`Speak, ${N}!`); for (let i = 0; i < 3; i++) { at_(700 + i * 620, () => { pose('thirsty'); tell('Woof!'); MiniGames.api.beep(210, .12, 'sawtooth', .06, 120); }); at_(1000 + i * 620, () => pose('sit')); } done(2900); }
    else if (k === 'stay') { ['Stay...', 'Stay...', 'Stay...'].forEach((w, i) => at_(200 + i * 900, () => { tell(w + ' ' + (3 - i)); MiniGames.api.beep(300 + i * 60, .06, 'sine', .04); })); at_(150, () => { fx = { n: 't-treat', x: d.x + Math.sin(d.h) * 17, z: d.z - Math.cos(d.h) * 17, y: 0, lie: 1 }; }); at_(2900, () => { fx = null; pose('jump'); tell('Yes!'); }); done(3700); }
    else if (k === 'shake') { tell('Shake it off!'); for (let i = 0; i < 34; i++) at_(300 + i * 36, () => { pose('stand', 3.9 + (i & 1 ? .34 : -.34)); if (i % 3 === 0) X.fling?.('pour-w', d.x, 18, d.z, 2, 80); }); done(2100); }
    else if (k === 'dead') { tell('Play dead'); at_(500, () => { gait = ['sleep']; pose('sleep', 1.9); }); at_(1500, () => tell('Is he all right?')); at_(2900, () => { gait = null; pose('jump'); tell('He is!'); }); done(3900); }
    else if (k === 'bow') { tell('Take a bow'); at_(300, () => pose('bow', 3.9)); done(2500); }
    else if (k === 'beg') { tell('Sit up and beg'); at_(300, () => pose('jump')); done(2700); }
    else if (k === 'treat') { tell('Catch!'); at_(500, () => { fx = { n: 't-treat', x: d.x - 3, z: d.z + 4, y: 96 }; }); done(2700); }
    else if (k === 'tail') { tell('Round and round!'); window.Emo?.say(d, ['ask', 'ask'], { high: 44 }); for (let i = 0; i <= 34; i++) at_(300 + i * 62, () => pose(i & 1 ? 'walk1' : 'walk2', 3.55 + i * .55)); at_(2500, () => { pose('sleep', 1.9); gait = ['sleep']; tell('Dizzy...'); }); at_(3500, () => { gait = null; }); done(3700); }
    else if (k === 'howl') { tell('Aooooo!'); [0, 1300].forEach(w => at_(300 + w, () => { pose('thirsty', 3.55, 2); MiniGames.api.beep(300, .8, 'sine', .07, 620); for (let i = 0; i < 3; i++) at_(i * 220, () => bit(i & 1 ? 'note1' : 'note2', d.x + r(-8, 8), 34, d.z + 3, 15, 1.6)); })); at_(1250, () => pose('sit')); done(2900); }
    else if (k === 'moon') { tell('Moonwalk!'); const x0 = d.x, z0 = d.z, a = (far ? c.yaw : 0); for (let i = 0; i <= 40; i++) at_(200 + i * 60, () => { const s = Math.sin(i / 40 * Math.PI) * 26, q = i < 20 ? 1 : -1; pose((i >> 2) & 1 ? 'walk1' : 'walk2', q * -Math.PI / 2); d.x = x0 + Math.cos(a) * s; d.z = z0 + Math.sin(a) * s; if (i % 4 === 0) MiniGames.api.beep([262, 311, 349, 392][(i >> 2) % 4], .09, 'triangle', .05); }); at_(2650, () => { pose('bow', 3.9); }); done(3400); }
    else if (k === 'roll') { tell('Roll over!'); at_(300, () => { gait = ['sleep']; pose('sleep', 1.9); }); for (let i = 0; i < 12; i++) at_(800 + i * 90, () => { pose(i % 6 > 2 ? 'sleep' : 'jump', 1.9 + i * .52, i % 6 > 2 ? 0 : 3); }); at_(2000, () => { gait = null; pose('jump'); }); done(2900); }
    else if (k === 'sneeze') { tell('Ah... ah...'); at_(300, () => pose('hungry')); at_(900, () => pose('thirsty', 3.55, 2)); at_(1500, () => { pose('bow', 3.9); tell('ATCHOO!'); MiniGames.api.beep(520, .22, 'sawtooth', .07, 90); for (let i = 0; i < 12; i++) bit('pour-w', d.x + r(-10, 10), 16, d.z + 6, r(8, 34), .7); }); at_(2300, () => pose('sit')); done(2900); }
    else if (k === 'paw') { tell(`Give me a paw, ${N}`); for (let i = 0; i < 6; i++) at_(400 + i * 260, () => pose(i & 1 ? 'sit' : 'jump')); at_(1200, () => { bit('heartp', d.x, 30, d.z + 4, 14, 1.7); tell('Paw!'); window.Emo?.say(d, ['paw', 'happy'], { high: 44 }); }); done(2600); }
    else if (k === 'crawl') { tell('Crawl!'); walk([{ x: 36, z: 74 }, { x: HM[0], z: HM[1] }], () => { busyWith = 'trick'; done(100); }, ['sleep'], 26); }
    else if (k === 'slippers') { tell('Fetch my slippers!'); walk([{ x: 24, z: 26 }], () => { walk([{ x: 4, z: 74 }], () => { gait = null; busyWith = 'trick'; pose('sock', 3.4); tell('Close enough'); done(1800); }, ['sock1', 'sock2'], 84); busyWith = 'trick'; }, null, 100); }
    else { tell('Dance!'); for (let i = 0; i < 12; i++) at_(300 + i * 230, () => pose('jump', i & 1 ? 2.75 : 3.55, i % 4 === 1 ? 5 : 0)); done(3200); }
    busyWith = 'trick'; draw();
  }
  // after a walk his paws are muddy. Wiping them without being told is worth something
  function wipe() { if (!S.paws) return say(NOTNOW.paws(), 2000); if (out || hid) return; const soon = S.t < S.paws.at + 15; stop(); rest(); st.step = 'free'; st.words = 'Wipe, wipe, wipe'; busyWith = 'pose'; draw(); const h_ = hand; later(1300, () => { S.paws = null; const s = stat(); if (soon) { s.coins += COINS.paws; s.paws = (s.paws || 0) + 1; } save(); if (h_ === hand) { stop(); rest(); } say(soon ? `Clean paws! +${COINS.paws} coins for remembering on your own` : 'Clean paws', 3000); }); }

  /* ---------- buttons ---------- */
  Object.assign(ACT, {
    hint: () => { const q = hint; if (!q) return X.goalTap?.(); told.push(q.k); hint = null; hintAt = t + 9; draw(); },
    hush: () => { const m = talk(); if (!m) return; if (st.step === 'pour') return ACT.pour('stop'); if (window.Quest?.menu) return ACT.shutmenu(); if (st.spot && ACT.roam && !m.key) return ACT.roam(); hush = saysNow(m); hushTo = performance.now() + (hearts() === 0 || jobs().some(q => q.emg) ? 60000 : 1e9); draw(); },
    hinthush: () => { const q = hint; if (!q) return; if (q.k) told.push(q.k); hint = null; hintAt = t + 20; draw(); },
    shutmsg: k => { S.shut = { ...S.shut, [k]: 1 }; st.sel = null; save(); draw(); },
    needs: () => { if (S.tab !== 'dog') go('dog'); st.open = !st.open; draw(); }, shop: () => S.tab === 'things' && S.shelf === 'shop' ? go('dog') : things('shop'), you: () => go('you'), check: id => checkSheet(id), hello: () => photoSheet(null),
    care: () => { st.step = st.step === 'care' ? 'free' : 'care'; if (out) goIn(); else { stop(); rest(); } draw(); }, trick,
    need: k => { st.open = false; if (k === 'play') { if (out) return draw(); return ACT.basket(); } if (kidView() && test()) { draw(); return ACT.give(k); } const q = jobs().find(j => j.kind === k); if (q) { st.sel = q.id; if (out) goIn(); return draw(); } const nx = S.tasks.filter(j => j.kind === k && !j.done).sort((a, z) => a.at - z.at)[0]; say(nx ? `${esc(nx.name)} is at ${time(nx.at)}` : 'That’s all done today', 2200); },
    yes: id => { const t = S.tasks.find(q => q.id === id); if (t?.kind === 'toilet' && !t.mess && how(t) !== 'photo' && Out.asks()) return Out.asked(t); record(id); }, earlier: id => alreadySheet(id), wait: id => { st.sel = null; S.snooze[id] = S.t + 30; save(); say(`I’ll ask again at ${time(S.t + 30)}`, 2000); },
    scrub: id => { const q = job(id); if (!q) return; st.scrub++; if (st.scrub >= 3) { st.scrub = 0; finish(q); } else draw(); },
    wake: () => { const by = {}; NEED.forEach(q => { by[q[0]] = 2; }); const q = S.tasks.filter(isLate).filter(mine)[0]; if (q && !q.mess) { S.need = Object.fromEntries(Object.keys(S.need).map(k => [k, 1])); st.sel = q.id; save(); rest(); return record(q.id); } if (q) return finish(q); change(by); rest(); say(`${esc(S.name)} is awake again`); },
    basket: () => { if (asleep()) return; if (out) { if (out !== 2 || mode !== 'garden') return; if (S.tab !== 'dog') go('dog'); const on_ = st.step !== 'toys'; stop(); d.p = 'sit'; st.spot = null; st.open = false; st.words = null; st.step = on_ ? 'toys' : 'free'; return draw(); } knows('toys'); if (S.tab !== 'dog') go('dog'); st.step = st.step === 'toys' ? 'free' : 'toys'; st.open = false; st.words = null; stop(); rest(); draw(); }, kick, play: () => play(), spot: k => goTo(k), roam: () => { st.spot = null; draw(); }, in: goIn, out: goOut, max: () => things('max'),
    shutpage: () => S.tab === 'map' ? X.mapCard(0) : go('dog'), leavemap: () => X.land?.() || go('dog'), shelf: k => { S.shelf = k; st.tr = st.said = null; save(); render(); main.scrollTop = 0; draw(); },
    pick: (kind, k) => {
      const [, , L] = SHELF.find(q => q[0] === kind), i = L.findIndex(q => q[0] === k), [, name, cost] = L[i], id = kind + '-' + k, x = S.use.extra || []; st.said = null; st.tr = null;
      if (S.own.includes(id)) { if (kind === 'toy') st.said = `${name} is in the basket`; else use(kind, k); save(); }
      else if (cost === null) st.said = Goals.where(id); else if (kind === 'fun' && !spotFor(k)) st.said = 'There’s no room. Move something, or make a room bigger in Edit'; else if (kind === 'sleep' && !S.own.includes('sleep-' + L[i - 1][0])) st.said = `You need the ${L[i - 1][1].toLowerCase()} first`; else st.tr = [kind, k, ONE[kind] ? `${name} ${ONE[kind]}` : name, cost]; render(); draw();
    },
    put: how => putDown(how),
    buy: () => { const s = stat(), q = st.tr; if (!q || s.coins < q[3]) return; s.coins -= q[3]; S.own = [...S.own, q[0] + '-' + q[1]]; st.tr = null; X.bought?.(q[0], q[1]); if (q[0] !== 'toy') use(q[0], q[1]); st.said = q[2] + (q[0] === 'toy' ? ' is in the basket' : ' is yours'); save(); render(); draw(); },
    mine: (k, v_) => { const w = st.who ? st : null, m = { ...person(), [k]: v_ }; if (w) st.who = m; else { S.me[kidView() ? 'kid' : 'you'] = m; save(); } render(); draw(); }, look: (k, v_) => { const l = look(); if (k === 'deep') { l.deep = v_ === '1'; face_(0); if (calm.matches) deepOn = l.deep; else if (deepOn !== l.deep) turning = true; } else if (k === 'tilt') l.tilt = Number(v_); else if (k === 'text') l.text = v_; else l.tone = v_; save(); render(); draw(); },
    later: m => { go('dog'); pass(Number(m)); }, nextjob: () => { go('dog'); const n = S.tasks.filter(q => !q.done && q.at > S.t).sort((a, q) => a.at - q.at)[0]; pass(n ? n.at - S.t : 1440 - S.t); }, rich: () => { stat().coins += 100; save(); render(); draw(); }, see: k => see(k), knows: k => knows(k),
  });

  /* ---------- pages on the sheet: shop, my things, prizes, Max ---------- */
  const ONE = { bed: 'bed', bowl: 'bowl', rug: 'rug', wall: 'wall paint' };
  // put it on or in the room. A hat comes off again, and a thing in the room goes away again, with a second tap
  function use(kind, k) { if (['hat', 'neck', 'face', 'body'].includes(kind)) X.did?.('wear'); const x = S.use[kind === 'fun' ? 'fun' : 'extra'] || []; S.use = { ...S.use, [kind]: kind === 'extra' || kind === 'fun' ? x.includes(k) ? x.filter(q => q !== k) : [...x, k] : ['hat', 'face', 'body', 'deco'].includes(kind) && S.use[kind] === k ? '' : k }; if (kind === 'fun') { if (using?.k === k) stop(); suit(); if (STAND[k] && S.use.fun.includes(k) && !S.put?.[k]) S.put = { ...S.put, [k]: STAND[k].slice(0, 2) }; if (!x.includes(k) && !S.use.fun.includes(k)) st.said = 'There’s no room. Move something, or make a room bigger in Edit'; else if (!x.includes(k)) idleAt = Math.min(idleAt, t + 2.5); } if (kind === 'sleep') { if (S.put?.bed) { S.put = { ...S.put }; delete S.put.bed; } if (!out) later(60, () => { if (!asleep() && !roomFree(d.x, d.z)) { stop(); rest(); draw(); } }); } }
  const PIC = { sleep: ['i-', 1.5], neck: ['neck-', 3], hat: ['hat-', 3], extra: ['i-', 2], fun: ['i-', 2], face: ['face-', 4], body: ['body-', 4], toy: ['t-', 3] };
  function tile(kind, [k, name, cost]) {
    const id = kind + '-' + k, own = S.own.includes(id), on_ = kind === 'extra' || kind === 'fun' ? !!S.use[kind]?.includes(k) : kind !== 'toy' && S.use[kind] === k, L_ = SHELF.find(q => q[0] === kind)[2], i_ = L_.findIndex(q => q[0] === k), shut_ = !own && (cost === null || kind === 'sleep' && !S.own.includes('sleep-' + L_[i_ - 1][0])), sel = st.tr && st.tr[0] === kind && st.tr[1] === k, n = PIC[kind] ? k === 'portrait' ? k : PIC[kind][0] + k : kind === 'bed' ? 'i-' + S.use.sleep : kind === 'rug' && RUGS[k] ? RUGS[k] : kind, q = ATLAS.r[n], z = k === 'portrait' ? 1.5 : k === 'lamp' ? 1.1 : k === 'teddy' ? 3 : PIC[kind] ? Math.min(PIC[kind][1], 57 / q[2] * (kind === 'sleep' ? 1.6 : 1.1), (kind === 'sleep' ? 72 : 57) / q[3]) : !q ? 1 : q[2] > 60 ? .66 : kind === 'bed' ? Math.min(1.5, 81 / q[2], 54 / q[3]) : q[2] > 24 ? 2 : 3;
    return `<button class="tile${sel ? ' sel' : on_ ? ' on' : ''}${shut_ ? ' shut' : ''}${kind === 'sleep' ? ' hi_' : ''}" data-do="pick:${kind}:${k}" aria-label="${name = Craft.nameOf(kind, [k, name])} ${ONE[kind] || ''}, ${on_ ? 'in use' : own ? 'yours' : cost === null ? id.startsWith('body-z-') ? Goals.where(id) : 'a prize from a game' : cost + ' coins'}"><span class="p">${kind === 'wall' ? `<i style="width:54px;height:42px;background:${Skin.css(PAINT.wall[k][2])};box-shadow:inset 0 -6px 0 ${Skin.css('#fbf7e6')},inset 9px 0 0 ${Skin.css(PAINT.wall[k][3])}"></i>` : tag(n, ['bed', 'bowl', 'rug'].includes(kind) ? { [kind]: k } : {}, z)}</span><span>${name}</span><em>${on_ ? ['hat', 'neck', 'face', 'body'].includes(kind) ? 'On' : 'In use' : own ? 'Yours' : cost === null ? id.startsWith('body-z-') ? 'From a friend' : 'Win it' : cost + coin()}</em></button>`;
  }
  const shelves = mine_ => SHELF.map(([kind, name, L]) => { const M = mine_ ? L.filter(i => S.own.includes(kind + '-' + i[0])) : L; return M.length ? `<h3>${name}</h3><div class="tiles">${M.map(i => tile(kind, i)).join('')}</div>` : ''; }).join('');
  const buyBar = () => { const q = st.tr, s = stat(); return q ? `<span>${q[2]}</span><button class="${s.coins >= q[3] ? 'yes' : 'no'}" data-do="buy"${s.coins >= q[3] ? '' : ' disabled'}>${s.coins >= q[3] ? 'Buy for ' + q[3] : `Need ${q[3] - s.coins} more`}</button>` : st.said || window.Shop?.dye?.() ? `<span role="status">${st.said || Shop.dye(1)}</span>${window.Shop?.dye?.() || ''}` : ''; };
  // your person's head, for the menu
  const face = () => { const k = Make.person(person(), 'front', 15), z = Math.min(2, 34 / k.height); return `<img class="sq" src="${Skin.url(k)}" alt="" style="width:${Math.round(k.width * z)}px;height:${Math.round(k.height * z)}px">`; };
  // you, from head to foot, for your profile
  // your dog as he looks now, sitting: for the sheet where you change him
  const pup = () => { suit(); const q = sheet && sprite('w-sit-front3'); return q ? `<img class="sq" src="${Skin.url(q)}" alt="${dogKind()}" style="width:${q.width * 3}px;height:${q.height * 3}px">` : ''; };
  const figure = () => { const q = Make.person(person()); return `<img class="sq" src="${Skin.url(q)}" alt="You" style="width:${q.width * 3}px;height:${q.height * 3}px">`; };
  const swatches = (k, t_) => `<h3>${t_}</h3><div class="dots">${Object.entries(PEOPLE.c[k]).map(([n, q]) => `<button data-do="mine:${k}:${n}" aria-pressed="${person()[k] === n}" aria-label="${t_} ${n}" style="background:linear-gradient(90deg,${Skin.css(q[1])} 0 33%,${Skin.css(q[2])} 33% 67%,${Skin.css(q[3])} 67%)"></button>`).join('')}</div>`;

  // the haircuts, each one on your own head
  const cuts = t_ => { const m = person(), now = Make.styleOf(m); return `<h3>${t_}</h3><div class="cuts">${Object.entries(Make.styles).map(([k, n]) => { const q = Make.person({ ...m, style: k }, 'front', 17); return `<button data-do="mine:style:${k}" aria-pressed="${k === now}" aria-label="${n}"><img class="sq" src="${Skin.url(q)}" alt="" style="width:${q.width * 2}px;height:${q.height * 2}px"></button>`; }).join('')}</div>`; };

  /* ---------- start ---------- */
  // the page is longer than the screen on a phone and stands scrolled a little, so the picture shows under Safari's bars too. Put it back if the keyboard moved it
  function frame() { const u = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--up')) || 0, a = document.activeElement; if (u && Math.round(scrollY) !== u && !(a && a.matches('input:not([type=radio]):not([type=checkbox]),textarea,select'))) scrollTo(0, u); }
  const sharp = () => rough ? 3 : 3 * Math.max(1, Math.min(2, Math.ceil(devicePixelRatio || 1)));
  function size() {
    const q = el('stage'); box = { w: q.clientWidth, h: q.clientHeight }; if (!box.w) return; const w = Math.ceil(box.w / 3), h = Math.ceil(box.h / 3), u = Math.round(-q.offsetTop / 3), vis = Math.ceil(el('app').clientHeight / 3); if (E && w === W && h === H && u === U && vis === V) return; W = w; H = h; U = u; V = vis; cv.style.width = W * 3 + 'px'; cv.style.height = H * 3 + 'px'; if (E) E.resize(W, H); else { E = Scene(sheet, sheetW, ATLAS, W, H); E.pics = wore; }
    // the graphics chip draws it (fine.js), so nothing jumps from square to square. Without it: engine.js, square by square
    if (fine === undefined) { fine = /[?&]squares/.test(location.search) || typeof Fine === 'undefined' ? null : Fine(cv, E); if (fine && fine.bad) { const q = cv.cloneNode(); cv.replaceWith(q); cv = q; fine = null; } if (fine) { cv.classList.add('fine'); cv.style.visibility = 'hidden'; fine.back = () => { dirty = true; }; } }
    if (fine) fine.size(E, sharp()); else { cv.width = W; cv.height = H; cx = cv.getContext('2d'); img = cx.createImageData(W, H); }
    c.row = row0(); dirty = true; if (scene_) { dirty = false; paint(); }   // a new size empties the picture: fill it at once, so it never flashes black
  }
  const page = document.readyState === 'complete' ? Promise.resolve() : new Promise(ok => addEventListener('DOMContentLoaded', ok, { once: true }));
  const ready = new Promise(ok => { const i = new Image(); i.onload = async () => { await page; await Season.load; await Lake.load; await VOX.load; await window.BAKED?.load; await New.load; cv = el('room'); const q = document.createElement('canvas'); q.width = sheetW = i.width * 2; /* twice as wide: room for more dogs (wild round 2) */ q.height = i.height; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); const more_ = [...Season.pics(g.getImageData(0, 0, i.width, i.height).data, i.width), ...Lake.pics(), ...Boat.pics(), ...Acts.pics(), ...Emo.pics(), ...Wild.pics(), ...Herd.sheet(), ...Visits.pics(), ...New.pics()]; sheet = Make.sheet(g.getImageData(0, 0, sheetW, i.height).data, sheetW, i.height, more_); suit(); history.scrollRestoration = 'manual'; frame(); for (const k of ['scroll', 'resize', 'pageshow', 'focusout']) addEventListener(k, () => { frame(); setTimeout(frame, 350); }); setInterval(frame, 900); size(); touch(); const see_ = new ResizeObserver(() => { frame(); size(); draw(); }); see_.observe(el('stage')); see_.observe(el('app')); c.yaw = turn = deep() ? .35 : 0; c.q = qRoom(); c.k = kOf(0); if (S.world !== 3) { S.world = 3; S.yard = {}; S.yardT = {}; } plants(); rest(); let last = 0; const loop = now => { requestAnimationFrame(loop); if (now - last < (fine ? 12 : 31) || st.step === 'game' || document.hidden || el('app').classList.contains('big')) return; const gap = now - last, dt = Math.min(.06, gap / 1000 || .03); last = now; move(dt); if (gl.on) { dirty = false; slow = 0; return; } if (!dirty) { slow = 0; return; } dirty = false; paint(); if (fine && !rough && gap < 200) { slow = gap > 27 ? slow + 1 : Math.max(0, slow - 1); if (slow > 50) { rough = 1; fine.size(E, sharp()); dirty = true; } } }; requestAnimationFrame(loop); ok(); }; i.src = PICS['sheet']; });
  // everything in the garden stands where you put it: S.yard (moved), S.gone (put away), S.land (bought and planted: number, kind, place, turned)
  function plants() {
    for (const q of [...World3.movers]) if (q.own) World3.drop(q); else { q.x0 ??= q.x; q.z0 ??= q.z; q.flip0 ??= !!q.flip; const p = S.yard?.[q.id] || [q.x0, q.z0]; if (S.gone?.[q.id]) World3.away(q); else { World3.back(q, ...p); if (q.x !== p[0] || q.z !== p[1]) World3.shift(q, ...p); } face4(q, S.yardT?.[q.id] || 0); }
    for (const [id, n, x, z, a] of S.land || []) { const q = World3.plant(id, n, x, z, a || 0); q.flip0 = false; face4(q, a || 0); } dirty = true;
  }
  // may this thing of the room stand there? (edit.js asks it for every place under your finger)
  function fitsAt(k, x, z) { const was = [grip, out]; grip = { k, x, z, tx: x, tz: z, nap: 1, a: 0 }; out = 0; let ok = false; try { ok = fits_(x, z) && reach_(); } finally { [grip, out] = was; } return ok; }
  // what app.js asks for. The names are the same as in draft 3
  const room = {
    did(kind, on_ = true) {
      const k = kind in S.need ? kind : null, by = k ? { [k]: on_ ? 6 : 4 } : Object.fromEntries(NEED.map(q => [q[0], 1])); if (kind === 'walk') by.toilet = 4; if (kind === 'mess') Object.assign(by, { toilet: 5 }); st.sel = null; st.scrub = 0; if (out || stick || mode === 'follow' || busyWith === 'out') { change(by, k); return say(`${esc(S.name)} ${GOOD[kind] || GOOD.other}`); }
      stop(); const h_ = hand, on = f => () => { if (h_ === hand) f(); }, give = () => { owe = null; change(by, k); }; owe?.(); owe = () => { change(by, k); if (kind === 'walk' && kidView()) S.paws = { at: S.t }; }; const end = () => { give(); rest(); d.p = 'stand'; st.step = 'good'; say(`${esc(S.name)} ${GOOD[kind] || GOOD.other}`); later(2800, on(() => { st.step = 'free'; stop(); rest(); draw(); })); };
      if (!calm.matches && (kind === 'food' || kind === 'water') && S.tab === 'dog') { busyWith = 'walk'; st.words = kind === 'food' ? 'Yum!' : 'Slurp!'; draw(); const q_ = side_(kind === 'food' ? 'bowl' : 'water'); return go_([q_], () => { busyWith = kind === 'food' ? 'eat' : 'drink'; Object.assign(d, { p: 'eat', h: q_.h }); later(X.meal ? X.meal(kind, q_) : 1700, on(() => { busyWith = 'walk'; go_([{ x: HM[0], z: HM[1] }], () => { busyWith = null; end(); }, 90); })); }, 100); }
      // a walk: out of the door together, and back in with muddy paws. Then a nap
      if (!calm.matches && kind === 'walk' && S.tab === 'dog' && place === 'home') {
        busyWith = 'walk'; st.words = 'Off we go!'; doorTo = 1; draw(); return go_([{ x: 27, z: 34 }, { x: 30, z: 14 }, { x: 30, z: -26 }], () => { busyWith = 'walk'; hid = true; doorTo = 0; st.words = 'Sniff, sniff, run!'; draw(); later(2100, on(() => { doorTo = 1; hid = false; if (kidView()) { S.paws = { at: S.t }; save(); } st.words = 'Back home'; draw(); go_([{ x: 30, z: 14 }, { x: 26, z: 36, do: () => { doorTo = 0; } }, { x: HM[0], z: HM[1] }], () => { busyWith = 'pose'; give(); d.p = 'thirsty'; d.h = 3.4; say(`${esc(S.name)} ${GOOD.walk}`); later(2800, () => { if (busyWith !== 'pose' || S.tab !== 'dog') return; go_([{ x: bed_().x + 12, z: bed_().z + 27 }], () => { Object.assign(d, { ...bed_(), h: 3.6, p: 'sleep', y: 0 }); busyWith = 'nap'; later(7000, () => { if (busyWith === 'nap') { stop(); rest(); } }); }, 60); busyWith = 'walk'; }); }, 90); busyWith = 'walk'; })); }, 90);
      }
      if (kind === 'walk' && kidView()) S.paws = { at: S.t }; end();
    },
    mood() { if (!E || !S.setup) return; if (!out && !way && !fly && !stick && mode === 'room' && st.step !== 'good') { const far_ = !asleep() && !calm.matches && S.tab === 'dog' && Math.hypot(d.x - HM[0], d.z - HM[1]) > 8; stop(); if (far_) { busyWith = 'wait'; go_([{ x: HM[0], z: HM[1] }], () => { rest(); stop(); }, 80); } else rest(); } draw(); }, look() { draw(); }, rub() {}, accident() { draw(); }, news(w) { st.news = w; draw(); later(2600, () => { st.news = null; draw(); }); },
    at(p) { place = p; if (E) { out = 0; mode = 'room'; stop(); fly = hold = false; rest(); } draw(); }, move(p, f) { shut(false, () => { room.at(p); shut(true, f); }); }, ask() {},
  };
  // a still picture of the world outside, w x h squares, without the dog: the games use it as their background. cam: x, z (what stands on the square row `row`), yaw, k (how far from above), q (how fast things get smaller), m (size)
  function photo(w, h, cam) {
    const e = Scene(sheet, sheetW, ATLAS, w, h), g = scenery({ all: 1, out: 2, wide: 1, yaw: cam.yaw, solid: 1, put: put_, up: up_ }), q = document.createElement('canvas'); q.width = w; q.height = h; const x = q.getContext('2d'), i = x.createImageData(w, h);
    new Uint32Array(i.data.buffer).set(e.draw({ cam: { m: 1, ...cam }, cut: 0, map: g.map, rooms: World3.rooms, faces: g.faces, things: g.things.slice(), rug: rug_(S.use), beat: 0, nofloor: true, paint: { ...paintOf(S.use), ...cols(person()) }, tone: null, night: false, corner: true, sun: [.72, .6], pop: 1, soft: .38, near: 60, deep: 380 })); x.putImageData(i, 0, 0); return q;
  }
  // what quest.js works with
  const kit = { gl, get aim() { return aim; }, spot_, look_: k => gearLook(k), show: (k, n) => { art[k] = n; dirty = true; }, get E() { return E; }, get sheet() { return [sheet, sheetW]; }, get tone() { const l = look(); return [TONES[l.tone].c || null, l.tone === 'grey' || l.tone === 'amber' ? 'dusk' : night()]; }, plants, face4, fitsAt, quiet: quiet_, have, placed, stored, nextOf, store: store_, sortOf: sort_, use, suit: () => { bedNow = ''; suit(); }, turnGear: (k, n) => { S.turn = { ...S.turn, [k]: ((n % 4) + 4) % 4 }; bedNow = ''; freeKey = ''; suit(); }, get held() { return !!grip; }, get hidden() { return hid; }, rugAt, rugPlace, onRug, kitFits, keepKit, turnKit, bit: (...q) => bit(...q), tune: (...q) => tune(...q), bed_, from_, dirH, get using() { return using; }, set gait(v_) { gait = v_; }, set carry(v_) { carry = v_; }, set hid(v_) { hid = v_; }, get doorTo() { return doorTo; }, set doorTo(v_) { doorTo = v_; }, get bedTop() { return bedTop(); }, set idleAt(v_) { idleAt = v_; }, spotFor, goOut, closed: q => shut_(jobKey(q)), X, d, c, st, el, put, later, say, draw, go_, walkTo, goTo, goIn, goOut, knows, stop, rest, side_, dip_, near_, put_, up_, calm, shut, change, asleep, night, jobs, roomWay, roomFree, face_, best, sprite, tag, url, hearts, line, get mode() { return mode; }, get out() { return out; }, get t() { return t; }, get zoom() { return zoom; }, set zoom(v_) { zoom = v_; }, get busy() { return busyWith; }, set busy(v_) { busyWith = v_; }, get stick() { return stick; }, get hand() { return hand; }, get place() { return place; }, get W() { return W; }, get U() { return U; }, get over() { return over; }, get mid() { return mid_(); }, get V() { return V; }, get E() { return E; }, get way() { return way; }, get u() { return u; }, get turn() { return turn; }, get beat() { return beat; }, get now() { return now; }, set now(v_) { now = v_; }, home0, on: on_, LAP, BALL, get bow() { return bow; }, get HM() { return HM; }, get hint() { return hint; }, dirty() { dirty = true; }, get deep() { return deep(); }, get above() { return above(); }, get fly() { return fly; }, get ball() { return b; } };
  // a dog's head for the choice of dogs
  const head = (d_, c_) => { const b = breed(d_), q = sheet && Make.head(b, coat(b, c_)); return q ? `<img class="sq hd" src="${Skin.url(q)}" alt="" style="width:${q.width * 2}px">` : ''; };
  return { paid, doTrick, page: page_, lastScore, USES, suit, head, kit, X, photo, ready, room, say, wipe, tick: n => { for (let i = 0; i < n * 30; i++) move(1 / 30); if (dirty) paint(); draw(); }, draw, passed, things, sprite, url, tag, max, person, tile, shelves, buyBar, swatches, cuts, face, figure, pup, st, shut, played, gameOver, hearts, stop, rest, size, coin, ACT, GAMES, night, stand, get mode() { return [mode, out, { ...d }, { ...c }, busyWith, st.spot, zoom]; }, get fine() { return fine; }, get eng() { return E; }, get drawn() { return scene_; }, at: (x, z) => { d.x = x; d.z = z; dirty = true; }, get door() { return [hinge.a, sink, lift, out]; }, grab, carryTo, drop, putDown, useIt, spotFor, spot_, roomFree, get using() { return using; }, view: (z, n, y) => { if (z) zoomTo(z); if (n !== undefined) { look().tilt = n; } if (y !== undefined) turn = y; dirty = true; }, hintNow: () => { hintAt = 0; }, get hint() { return hint; }, push: (x, y) => { stick = x === undefined ? null : { x, y, key: 1 }; if (stick) stop(); }, get pull() { return pull; } };
})();
const Room = Home.room;
