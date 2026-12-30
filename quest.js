// What to do and where to go: the bowls you really fill, one goal at a time with an arrow at the edge of the screen, the dog park with Bella, and the map.
// home.js calls the functions hung in Home.X (X.tick, X.talk, X.things ...). Home.kit is what this file may use of home.js.
// Saved: S.adv = { done: {water, out, poo ...}, seen: {places}, parks: [{name, fence, lead, hours, where, img}], met, open, no, with, form }
const Quest = (() => {
  const K = Home.kit, { X, d, c, st, el, put } = K, ACT = Home.ACT, N = () => esc(S.name), r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0];
  const A = () => S.adv ||= { done: {}, seen: {}, parks: [], met: 1, open: 1, no: 0, with: 0, form: null }, beep = (...q) => MiniGames.api.beep(...q), dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const home = () => S.setup && K.place === 'home' && !el('app').classList.contains('first') && !(S.away && parent());
  let P = null, M = null, menu = null, after = null, chase = null, G = null, gAt = 0, path = null, pathAt = 0, left = 1e9, swing = null, region = null, placeT = 0, barkAt = 3, woof = 0, no_ = false, bits = [], went = null, fresh = null;

  /* ---------- little flying drops ---------- */
  const fling = (n, x, y, z, k, sp = 40) => { for (let i = 0; i < k; i++) { const a = r(0, 6.28); bits.push({ n, x, y, z, vx: Math.cos(a) * r(sp * .3, sp), vz: Math.sin(a) * r(sp * .2, sp * .6), vy: r(50, 105), life: r(.35, .7) }); } };

  /* ---------- the bowls ---------- */
  // 0 empty to 4 full. Nothing gives a job away before its time: the water only sinks once the job is late, and a food bowl has a few bits left after a meal
  const THING = { food: 'bowl', water: 'water' }, LINE = .68;
  function level(k) {
    if (P && P.k === k) return P.show; if (M && M.k === k) return M.show; if (K.place !== 'home') return 4; const late = S.tasks.some(q => q.kind === k && isLate(q) && !q.mess);
    if (late || owed(k) || !test() && S.tasks.some(q => q.kind === k && isDue(q) && !q.mess)) return 0; if (k === 'food') return 1; if (!A().done.water) return 0; if (S.need.water <= 2) return 0; const was = Math.max(fresh ?? -1e4, ...S.tasks.filter(q => q.kind === k && q.done).map(q => q.done.t)); return S.t - was < 180 ? 4 : 3;
  }
  const jobFor = k => S.tasks.filter(q => q.kind === k && !q.done && mine(q) && S.t >= q.at - 30).sort((a, b) => a.at - b.at)[0];
  // a tap on a bowl. First the real job, then the one in the game (round 24): an empty bowl asks, and it is only filled when the job is written down
  function bowl(k) {
    if (K.place !== 'home' || K.out) return; const o = owed(k); if (o) return pour(k, o); const q = jobFor(k); if (K.asleep() && !q) return K.say(`${N()} is asleep`, 1800);   // no hearts left: his food and water wake him
    if (q && how(q) !== 'tap') return record(q.id); if (!q && (k === 'food' || A().done.water)) { const nx = S.tasks.some(t => t.kind === 'food' && t.done); return K.say(k === 'water' ? 'His water is still fresh' : nx ? `${N()} has had his food` : `${N()} is full!`, 2400); } pour(k, q);
  }
  function pour(k, job_) {
    if (P || M || !(k in THING) || !home() || K.out || K.mode !== 'room' || K.fly || K.asleep() && !job_ || document.hidden) return false; if (S.tab !== 'dog') go('dog'); if (sheet.open) sheet.close();
    K.stop(); Object.assign(st, { open: false, step: 'pour', words: null, sel: null }); menu = null; const was = level(k), [x, z] = K.put_(THING[k]), q = K.side_(THING[k]);
    P = { k, job: job_, x, z, q, a: 0, on: false, ph: !job_?.done ? 'ask' : k === 'water' ? 'old' : 'bag', t: 0, was, show: was, up: 0 };
    noteTick(); K.go_([q], () => { K.busy = 'pour'; Object.assign(d, { p: k === 'food' ? 'thirsty' : 'sit', h: q.h }); }, K.calm.matches ? 1e4 : 118); K.busy = 'pour'; K.draw(); return true;
  }
  const hold = on => { if (!P || P.ph !== 'pour' || P.on === on) return; P.on = on; if (!on) check(); else P.said = null; };
  function check() {
    if (!P || P.ph !== 'pour') return; const f = P.a - LINE, food = P.k === 'food';
    if (f < -.05) P.said = P.a > .03 ? 'A bit more, up to the line' : null; else if (food && f > .1) { P.said = 'That’s too much! Too much food makes him ill. Tip some back'; P.over = 1; } else { P.ph = food ? 'wait' : 'ok'; P.t = 0; P.said = null; MiniGames.api.snd.good(); }
    K.draw();
  }
  function poured() {
    const { k, job: q, x, z } = P; P = null; st.step = 'free'; if (k === 'water') fresh = S.t; const first = k === 'water' && !A().done.water; if (k === 'water') A().done.water = 1; save();
    if (q?.bowl === 1) filled(q); else serve(k);
    if (first) K.later(K.calm.matches ? 900 : 8200, wantsOut);
  }
  // he eats or drinks, without a job being ticked
  function serve(k) { K.stop(); const q = K.side_(THING[k]); if (K.calm.matches) return K.say(`${N()} had a good drink`); K.busy = 'walk'; K.go_([q], () => { Object.assign(d, { p: 'eat', h: q.h }); const h_ = K.hand; K.later(meal(k, q), () => { if (h_ !== K.hand) return; K.stop(); K.go_([{ x: K.HM[0], z: K.HM[1] }], () => { K.stop(); K.rest(); }, 90); K.busy = 'wait'; K.say(`${N()} had a good drink`, 2400); }); K.busy = 'eat'; }, 110); K.busy = 'walk'; }
  // the meal itself: 3.4 seconds. The food goes down, the water moves, he shakes the drops off
  function meal(k, q) { const [x, z] = K.put_(THING[k]); M = { k, x, z, q, dip: K.dip_(THING[k], q), t: 0, show: 4, sip: 0 }; st.words = null; K.draw(); return 3500; }
  function mealTick(dt) {
    M.t += dt; const k = M.k, t = M.t; if (S.tab !== 'dog' || K.out || K.stick) { M = null; return; }
    { const g = t < 2.35 ? M.dip : M.q, f = Math.min(1, dt * 11); d.x += (g.x - d.x) * f; d.z += (g.z - d.z) * f; if (t < 2.35) d.h = g.h; }
    if (t < 2.35) { d.p = 'eat'; M.show = k === 'food' ? Math.max(1, 4 - Math.floor(t / .6)) : 4 + Math.floor(t * 5) % 3; if (t > M.sip) { M.sip = t + (k === 'food' ? .3 : .24); beep(k === 'food' ? r(150, 210) : r(300, 380), .05, k === 'food' ? 'square' : 'sine', .04, k === 'food' ? 90 : 620); fling(k === 'food' ? 'pour-f' : 'pour-w', M.x, 6, M.z, 2, 26); } }
    else { M.show = k === 'food' ? t < 2.9 ? 1 : 1 : 4; d.p = 'stand'; if (k === 'water') { d.h = M.q.h + Math.sin(t * 34) * .5; if (Math.random() < .5) fling('pour-w', d.x + Math.sin(M.q.h) * 9, 18, d.z, 1, 60); } if (!M.end) { M.end = 1; if (k === 'food') { d.p = 'thirsty'; beep(130, .3, 'sawtooth', .05, 70); } K.draw(); } else if (k === 'food') d.p = 'thirsty'; }
    if (t > 3.4) { d.h = M.q.h; M = null; K.draw(); }
  }
  function pourTick(dt) {
    if (S.tab !== 'dog' || K.out || st.step !== 'pour') { P = null; if (st.step === 'pour') st.step = 'free'; if (!K.stick) { K.stop(); if (!K.out) K.rest(); } return; }
    P.t += dt; const t = P.t, tip = K.calm.matches ? 0 : 1; P.up += ((P.ph === 'old' && t < .95 ? 11 : 0) - P.up) * Math.min(1, dt * 12);
    if (P.ph === 'old') { const s = Math.max(0, Math.min(P.was, Math.ceil(P.was * (1 - (t - .35) / .5)))); if (t > .35 && s < P.show) { fling('pour-w', P.x - 6, P.up + 5, P.z + 3, 5, 54); beep(420, .08, 'sine', .05, 200); } P.show = s; if (t > (P.was && tip ? 1.25 : .25)) next('pour'); }
    else if (P.ph === 'bag') { if (t > .75 * tip) next('pour'); }
    else if (P.ph === 'pour') {
      if (P.on && P.over) { P.a = Math.max(LINE, P.a - dt * .5); if (P.a <= LINE) { P.over = 0; P.on = false; check(); return; } } else if (P.on) { P.a = Math.min(1, P.a + dt * (P.k === 'food' ? .4 : .46)); if (t > (P.snd || 0)) { P.snd = t + .11; beep(P.k === 'food' ? r(500, 900) : 300 + P.a * 420, .05, P.k === 'food' ? 'square' : 'sine', .035); if (Math.random() < .6) fling(P.k === 'food' ? 'pour-f' : 'pour-w', P.x, 6 + P.a * 4, P.z, 1, 18); } if (P.a >= 1) { P.on = false; if (P.k === 'water') { fling('pour-w', P.x, 9, P.z, 14, 70); P.splash = 1; } check(); return; } }
      P.show = P.a < .04 ? 0 : Math.max(1, Math.min(4, Math.round(P.a / LINE * 3 + .5))); const i = el('bubble').querySelector('.meter i'); if (i) i.style.width = Math.round(P.a * 100) + '%';
    } else if (P.ph === 'ok') { P.show = 4; if (t > .9) poured(); } else if (P.ph === 'wait') P.show = 4;
  }
  const next = ph => { P.ph = ph; P.t = 0; P.snd = 0; K.draw(); };
  function pourTalk() {
    const f = P.k === 'food', p = P.ph; if (p === 'ask') return { w: 'Do it for real first', small: f ? `Did you give ${N()} his food?` : `Did you give ${N()} fresh water?`, L: [['Yes, done', 'pour:go', 1], ['Not yet', 'pour:stop']] };
    if (p === 'old') return P.was ? { w: 'Old water out' } : null; if (p === 'bag') return { w: 'Time to eat!' }; if (p === 'ok') return { w: P.splash ? 'Splash! Full to the top' : 'Fresh water!' };
    if (p === 'wait') return { w: `${N()} waits. Good dog!`, L: [['Go on, drink up!', 'pour:eat', 1]] };
    return { w: P.said || (f ? 'Fill the bowl up to the line' : 'Fill the bowl up to the line'), form: '<div class="meter"><i></i><u></u></div>', L: [[P.over ? 'Hold to tip back' : 'Hold to pour', 'hold', 1]] };
  }
  document.addEventListener('pointerdown', e => { if (P && e.target.closest?.('[data-do=hold]')) { e.preventDefault(); hold(true); } }); for (const k of ['pointerup', 'pointercancel', 'blur']) addEventListener(k, () => hold(false));
  document.addEventListener('keydown', e => { if (P && [' ', 'Enter'].includes(e.key) && e.target.closest?.('[data-do=hold]')) { e.preventDefault(); if (!e.repeat) hold(true); } }); document.addEventListener('keyup', e => { if ([' ', 'Enter'].includes(e.key)) hold(false); });
  Object.assign(ACT, { hold: () => {}, fill: k => { if (S.tab !== 'dog') go('dog'); if (K.out) { K.say('His bowl is inside', 1800); return ACT.in(); } bowl(k); }, pour: k => { if (!P) return; if (k === 'go') { if (P.job && !P.job.done) finish(P.job, {}, { pour: 1 }); if (P) next(P.k === 'water' ? 'old' : 'bag'); } else if (k === 'eat') poured(); else { P = null; st.step = 'free'; K.stop(); K.rest(); K.draw(); } } });
  // the first bowl is filled: now he wants to go out
  function wantsOut() { if (A().done.out || S.tab !== 'dog' || K.out || P || M || K.stick || st.step === 'game' || !home()) return; K.stop(); st.step = 'free'; K.busy = 'walk'; K.go_([{ x: 30, z: 27 }], () => { K.busy = 'pose'; Object.assign(d, { p: 'stand', h: .15 }); beep(210, .12, 'sawtooth', .05, 120); woof = K.t + .9; K.draw(); }, 100); K.busy = 'walk'; }

  /* ---------- places ---------- */
  // p: which of the eight parts of the map it is in (world.js). dig: nothing to play there, but something is buried
  const PLACES = { garden: { n: 'Garden', x: 0, z: 620, i: 'm-home', k: 'poo' }, forest: { n: 'Forest', x: -1500, z: 60, i: 'm-squirrel', k: 'walk', p: 6 }, market: { n: 'Market', x: 30, z: -1400, i: 'm-candy', k: 'food', p: 0 }, town: { n: 'Town', x: 1390, z: -1196, i: 'm-tick', k: 'itchy', p: 1 }, park: { n: 'Dog park', x: 1435, z: 90, i: 'm-dogs', p: 2 },
    farm: { n: 'Farm', x: 1400, z: 1340, i: 'hay', dig: 1, p: 3 }, lake: { n: 'Lake', x: 0, z: 1620, i: 'm-lily', k: 'lily', dig: 1, p: 4 }, meadow: { n: 'Meadow', x: -1360, z: 1400, i: 'shroom', dig: 1, p: 5, w: 1 }, pond: { n: 'Pond', x: -1320, z: -1260, i: 'fern', dig: 1, p: 7, w: 1 } };
  // open: you walked that way for real. seen: he has been there in the game too. Only then it is on the map
  const openAt = k => (PLACES[k]?.p === undefined ? true : window.Walk?.opened(PLACES[k].p)), seenAt = k => k === 'garden' || openAt(k) && !!A().seen[k], PART_OF = { walk: 6, food: 0, itchy: 1, lily: 4 }, anyOpen = () => World3.open.some(Boolean);
  const inPark = (x, z) => x > PARK.x1 && x < PARK.x2 && z > PARK.z1 && z < PARK.z2;
  function where(x, z) { if (inPark(x, z)) return 'park'; if (World3.yard(x, z)) return 'garden'; const p = World3.partOf(x, z), k = Object.keys(PLACES).find(q => PLACES[q].p === p); return k === 'park' || !World3.isOpen(p) || Math.hypot(x, z - 90) < 960 && p % 2 === 0 ? null : k; }
  const found = () => Object.keys(PLACES).filter(k => A().seen[k]).length;
  // the name of a place stands on the picture for two seconds when you come in
  function arrive() {
    if (K.gl.on) return;   // on the planet planet.js says where he is
    const k = where(d.x, d.z); if (!k || k === region) { if (!k && region && region !== 'garden') region = null; return; } come(k);
  }
  // he is there now: with the feet, or coming down from the planet
  function come(k) {
    region = k; const new_ = !A().seen[k]; if (new_) { A().seen[k] = 1; save(); }
    const e = el('place'); e.innerHTML = `<b>${PLACES[k].n}</b>${new_ ? `<span>New place, ${found()} of ${Object.keys(PLACES).length}</span>` : ''}`; e.hidden = false; e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; placeT = K.t + 2.6; if (new_) MiniGames.api.snd.good();
  }

  X.come = k => { if (k !== region) come(k); };

  /* ---------- one goal at a time ---------- */
  const NAMES = { poo: ['poo-2', 'Poo patrol'], food: ['food-2', 'Drop it!'], walk: ['walkies-2', 'Squirrel'], itchy: ['itchy-2', 'Itchy!'], lily: ['lily', 'Lily pads'] }, played = k => A().done[k] || stat().games?.[NAMES[k][0]];
  const spotGoal = (k, w) => ({ k, w, i: SPOTS[k].mark, x: SPOTS[k].stand[0], z: SPOTS[k].stand[1], go: () => travel(k) });
  function goal() {
    const a = A(), D = a.done, gate = { x: PARK.stand[0], z: PARK.stand[1], go: () => travel('park') }, wp = K.put_('water'), late = K.out && troubles().find(q => mine(q) && !q.mess);
    if (late) return { k: 'late', w: `${S.name} ${JOBS[late.kind][1] || 'is waiting'}`, i: 'm-home', x: 30, z: -40, go: () => ACT.in() };
    if (chase) return { k: 'chase', w: `Catch Bella! ${chase.n} of 3`, i: 'm-dogs' };
    { const w = window.Wild?.goal(); if (w) return w; }   // an adventure with one of the friends (wild.js)
    // round 18: a game is near, or the next of the first steps (steps.js). These have a place to go to
    const nr = window.Steps?.near(); if (nr) return nr; const step = window.Steps?.next(), b_ = K.put_('bucket');
    const BASIC = {
      water: () => ({ k: 'water', w: 'Give him fresh water', h: icA('drop', 2), room: 1, x: wp[0], z: wp[1], y: 22, go: () => K.out ? ACT.in() : bowl('water') }),
      out: () => ({ k: 'out', w: `${S.name} wants to go out`, h: `<img class="sq" src="${Skin.art('j-door')}" alt="" style="width:21px;height:27px;object-fit:contain">`, room: 1, x: 30, z: 5, y: 50, go: () => ACT.out() }),
      lesson: () => ({ k: 'lesson', w: 'Do your first lesson', h: icA('book', 2), go: () => go('learn') }),
      shop: () => ({ k: 'shop', w: 'Buy him something nice for the house', i: 'm-bonecoin', room: 1, x: b_[0], z: b_[1], y: 34, go: () => { if (K.out) ACT.in(); menu = 'shoptip'; K.draw(); } }),
      edit: () => ({ k: 'edit', w: 'Build his house and garden', i: 'm-home', go: () => ACT.edit() }),
      play: () => ({ ...spotGoal('poo', 'Play Poo patrol'), k: 'play', s: 'poo', at: null }), toy: () => ({ ...step, room: 1, x: b_[0], z: b_[1], y: 34 }),
    };
    if (step) return BASIC[step.k]?.() || step;
    const walk_ = { k: 'stroll', w: anyOpen() ? 'Walk to open a new place' : 'Go for a walk to open the map', i: 'm-paw', go: () => ACT.walk() }, dig = Object.keys(DIGS).find(k => openAt(k) && seenAt(k) && !D['dig-' + k]), P_ = World3.isOpen(2); if (!anyOpen()) return walk_;
    if (dig) return { k: 'dig', w: `Dig at the ${PLACES[dig].n.toLowerCase()}`, i: 'mound', at: DIGS[dig], x: DIGS[dig][0], z: DIGS[dig][1] + 26, go: () => travel(dig) };
    if (P_ && !a.met) return { k: 'bark', w: 'Who is barking?', i: 'm-dogs', ...gate };
    if (P_ && !a.open && !a.no) return { k: 'park', w: 'Add a real dog park', i: 'm-lock', ...gate };
    if (P_ && a.open && !D.bella) return { k: 'bella', w: 'Play with Bella', i: 'm-dogs', x: B.x, z: B.z, go: () => travel('bella') };
    if (a.with && !D.friend) return { k: 'friend', w: 'Take Bella home', i: 'm-home', x: 30, z: -40, go: () => ACT.in() };
    if (!D.party && window.Fun && Visits.friends().length) return { k: 'party', w: `Give ${S.name} a party`, i: 'i-cake', go: () => ACT.party() };
    if (S.own.includes('fun-runway') && !D.show) return { k: 'show', w: 'Hold a fashion show', i: 'i-runway', go: () => ACT.fashion() };
    // somewhere that is open, but he has not been there yet
    { const k = Object.keys(PLACES).find(q => openAt(q) && !seenAt(q) && q !== 'park'); if (k) return { k: 'find', w: 'Find a new place outside', i: 'm-paw', x: PLACES[k].x, z: PLACES[k].z, go: () => K.out ? null : ACT.out() }; }
    if (P_ && !a.open) return { k: 'park', w: 'Add a real dog park', i: 'm-lock', ...gate };
    if (!World3.open.every(Boolean) && !(P_ && a.open && !D.friend)) return walk_;
    if (P_ && !D.friend) return a.with ? { k: 'friend', w: 'Take Bella home', i: 'm-home', x: 30, z: -40, go: () => ACT.in() } : { k: 'friend', w: 'Ask Bella to your house', i: 'm-dogs', x: B.x, z: B.z, go: () => travel('bella') };
    // nothing left to find: then the next thing to save up for
    if (!canShop()) return null; const c_ = stat().coins, w_ = SHELF.find(q => q[0] === 'fun')[2].filter(q => !S.own.includes('fun-' + q[0])).sort((p, q) => p[2] - q[2])[0]; return w_ ? { k: 'save-' + w_[0], w: c_ >= w_[2] ? `You can buy the ${w_[1].toLowerCase()}` : `${w_[2] - c_} more coins for the ${w_[1].toLowerCase()}`, i: 'm-bonecoin', go: () => Home.things('shop') } : null;
  }
  // when the line at the top is there
  const shown = () => home() && !Tour_() && !carer() && On_('walk') && S.tab === 'dog' && !st.chip && !P && !M && K.mode !== 'follow' && !['game', 'toys', 'care', 'trip', 'room'].includes(st.step) && !K.asleep() && !K.fly && (K.out || st.open || !K.jobs().some(q => !K.closed(q))) && !(parent() && test() && !S.kid.joined);
  // it comes when there is something new, when you go out or in, and it goes after a while. The hearts show it again. Closed: gone for today
  let gKey = '', gTill = 0; const wanted = () => G && shown() && !S.shut?.['g-' + G.k];
  X.goal = () => { const f = shown() && window.Steps?.flash(); if (f) return f; const g = goal_(); if (!g) return null; if (st.open || g.k === 'chase' || g.quest) return g; const k = g.k + g.w + !!K.out; if (k !== gKey) { gKey = k; gTill = performance.now() + 16000; } else if (g.step && performance.now() > gTill + 30000) gTill = performance.now() + 12000; return performance.now() < gTill ? g : null; };
  const goal_ = () => wanted() && !(!K.out && ['water', 'out'].includes(G.k)) && !(['park', 'edge'].includes(st.spot) && G.k !== 'chase') ? G : null; X.goalTap = () => { menu = null; if (G && !chase) G.go?.(); };
  X.travel = to => travel(to); X.chasing = () => !!chase; X.quiet = () => !!(window.Steps?.next() || Tour_() || P || M || chase || menu || !A().done.water && !K.out || st.spot === 'park');
  // Max runs there by himself. From the room he goes out first
  function travel(to) { menu = null; if (['bella', 'inpark'].includes(to) && window.Locks?.stop('jabs')) return; const part_ = PLACES[to]?.p ?? PART_OF[to] ?? (['bella', 'inpark'].includes(to) ? 2 : 9); if (part_ < 9 && !window.Walk.opened(part_)) return ACT.walk(); if (X.flyTo?.(to)) return; if (S.tab !== 'dog') go('dog'); X.map = false; window.Walk.sync(); if (P || M) return; if (!K.out) { after = to; went = K.t; ACT.out(); } else if (K.mode === 'garden') run(to); }
  function run(to) {
    if (DIGS[to]) return K.walkTo({ x: DIGS[to][0], z: DIGS[to][1] + 26 }, () => dig_(to)); if (SPOTS[to]) return K.goTo(to); if (to === 'park' || to === 'bella' && !A().open) return K.walkTo({ x: PARK.stand[0], z: PARK.stand[1] }, () => { d.h = PARK.yaw; d.p = 'sit'; no_ = false; if (!A().open) atGate(); });
    if (to === 'bella') after_ = 0; if (to === 'bella') return dist(d, B) < 60 ? hello() : K.walkTo({ x: B.x - 26, z: B.z }, hello); if (to === 'home') return ACT.in(); if (to === 'inpark') K.walkTo({ x: 1330, z: 84 }, null);
  }
  let after_ = 0;
  function hello() { if (dist(d, B) >= 90 && after_++ < 6) { B.way = B.ride = null; B.p = 'sit'; B.stay = K.t + 6; return K.walkTo(World3.near(B.x - 26, B.z), hello); } d.h = Math.atan2(B.x - d.x, d.z - B.z); d.p = 'sit'; if (dist(d, B) < 90) { B.way = null; B.stay = K.t + 3; menu = 'bella'; } K.draw(); }

  /* ---------- the way from him to the goal, round fences and houses (round 26: no trail on the ground any more, only the one arrow at the edge of the screen: aim) ---------- */
  function trail() {
    if (!G || G.room || !Number.isFinite(G.x) || !K.out || K.mode !== 'garden' || !shown() || chase || K.way || st.spot || menu || dist(d, G) < 46) { path = null; return; }
    if (!path || path.k !== G.k || K.t > pathAt && Math.hypot(d.x - path.x, d.z - path.z) > 8) { pathAt = K.t + .35; path = { k: G.k, L: World3.route(d, G), x: d.x, z: d.z }; }
  }

  /* ---------- the dog park. The gate opens when you add a real one ---------- */
  const Q = { name: ['What is the park called?', 'A real one near you'], fence: ['Is there a fence round it?'], lead: ['Can dogs run free there?'], hours: ['When is it open?'], where: ['Where is it?', 'An address or a link. It stays on this phone'] }, ORDER = Object.keys(Q);
  const FENCED = { all: 'Fence all round', some: 'Some fence', none: 'No fence' }, FREE = { yes: 'dogs run free', part: 'free in some parts', no: 'on the lead' }, OPEN = { always: 'always open', day: 'open in the daytime', ask: 'hours not known' };
  function atGate() { if (A().open || no_) return; if (test() && window.Locks) { no_ = true; return Locks.shut('park') ? Locks.show('park') : openGate(); } st.spot = 'park'; if (K.deep) K.face_(PARK.yaw); if (!A().met) beep(210, .12, 'sawtooth', .05, 120); K.draw(); }
  // at a shut gate, or in front of the mist: a walk opens it
  let edgeNo = null;
  function atEdge() {
    const g = YARD.gates.find(([x, z, v, L]) => Math.hypot(d.x - x, d.z - z) < 36 && !L.some(World3.isOpen)); let near = !!g; if (!near && !World3.yard(d.x, d.z)) for (let i = 0; i < 8 && !near; i++) { const p = World3.partOf(d.x + Math.cos(i * .785) * 30, d.z + Math.sin(i * .785) * 30); if (!World3.isOpen(p)) near = true; }
    if (!near) { edgeNo = null; if (st.spot === 'edge') { st.spot = null; K.draw(); } return false; } if (edgeNo) return false; if (st.spot !== 'edge') { st.spot = 'edge'; K.draw(); } return true;
  }
  ACT.edge = () => { edgeNo = 1; st.spot = null; K.draw(); };
  X.here = () => { if (atEdge()) return true; if (!A().open && World3.isOpen(2)) { const l = Math.hypot(d.x - PARK.stand[0], d.z - PARK.stand[1]); if (l > 90) no_ = false; if (st.spot === 'park' ? l < 78 : l < 44 && !no_) { if (st.spot !== 'park') atGate(); return true; } } return false; };
  function parkTalk() {
    const a = A(), f = a.form; if (!a.met) return { w: 'Hello! That’s Bella barking in there', small: 'She’s got no one to play with', L: [['Can she come out?', 'pk:met', 1]] };
    if (!f) return { w: 'Find a real dog park near you, and I will open the gate', small: 'Look on a map, or ask someone with a dog', L: [['Add a park', 'pk:start', 1], ['Not now', 'pk:no']] };
    const k = ORDER[f.s], [w, small] = Q[k], n = `${f.s + 1} of ${ORDER.length}`, pick = o => o.map(([v, t]) => [t, `pk:${k}:${v}`, v === f[k] ? 1 : 0]);
    if (k === 'name') return { w, small: f.err || small, form: `<input id="pk-in" class="line" aria-label="${w}" maxlength="40" autocomplete="off" autocapitalize="words" enterkeyhint="next" value="${esc(f.v0 || '')}">`, L: [['Next', 'pk:name', 1], ['Not now', 'pk:no']] };
    if (k === 'where') return { w, small, form: `<input id="pk-in" class="line" aria-label="${w}" maxlength="160" autocomplete="off" enterkeyhint="done" value="${esc(f.v0 || '')}"><label class="snap">${f.img ? `<img src="${f.img}" alt="">` : ic('camera')}<span>${f.img ? 'Change the photo' : 'Add a photo, if you like'}</span><input type="file" accept="image/*" id="pk-pic"></label>`, L: [['Open the gate', 'pk:where', 1]] };
    return { w, small: n, L: pick(Object.entries(k === 'fence' ? { all: 'All round', some: 'Some', none: 'No' } : k === 'lead' ? { yes: 'Yes', part: 'In parts', no: 'No' } : { always: 'Always', day: 'Daytime', ask: 'Not sure' })) };
  }
  ACT.pk = (k, v) => {
    const a = A(), f = a.form, inp = el('pk-in'), on_ = () => { f.s++; f.err = null; f.v0 = f[ORDER[f.s]] || ''; };
    if (k === 'met') { a.met = 1; MiniGames.api.snd.tap(); } else if (k === 'start') { a.no = 0; a.form = { s: 0 }; } else if (k === 'no') { a.no = 1; no_ = true; st.spot = null; if (f) { f.v0 = inp ? inp.value : f.v0; f.err = null; } K.say('Come back any time', 1800); }
    else if (k === 'name') { const w = inp.value.trim(); if (w.length < 2) { f.v0 = inp.value; f.err = 'Type the name first'; } else { f.name = w; on_(); } }
    else if (k === 'where') { f.where = inp.value.trim(); const { s, v0, err, ...p } = f; a.parks.push(p); a.form = null; inp.blur(); save(); if (a.open) { menu = 'parks'; } else return openGate(); }
    else if (f) { f[k] = v; on_(); }
    save(); K.draw();
  };
  document.addEventListener('focusin', e => { if (e.target.id === 'pk-in') el('bubble').classList.add('typing'); }); document.addEventListener('focusout', e => { if (e.target.id === 'pk-in') setTimeout(() => { if (document.activeElement?.id !== 'pk-in') el('bubble').classList.remove('typing'); }, 60); });
  document.addEventListener('keydown', e => { if (e.target.id === 'pk-in' && e.key === 'Enter') { e.preventDefault(); ACT.pk(ORDER[A().form.s]); } }); document.addEventListener('input', e => { if (e.target.id === 'pk-in' && A().form) A().form.typed = e.target.value; });
  document.addEventListener('change', e => { if (e.target.id !== 'pk-pic' || !e.target.files[0]) return; const i = new Image(), u = URL.createObjectURL(e.target.files[0]), f = A().form; f.v0 = el('pk-in').value; i.onload = () => { const m = Math.min(1, 300 / Math.max(i.width, i.height)), q = document.createElement('canvas'); q.width = i.width * m; q.height = i.height * m; q.getContext('2d').drawImage(i, 0, 0, q.width, q.height); URL.revokeObjectURL(u); f.img = q.toDataURL('image/jpeg', .8); save(); K.draw(); }; i.onerror = () => URL.revokeObjectURL(u); i.src = u; });
  function openGate() {
    const a = A(); a.open = 1; a.no = 0; save(); World3.gate(true); swing = 0; st.spot = null; st.step = 'free'; menu = null; K.busy = 'pose'; K.say('The gate is open!', 2600); [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .12), i * 90)); region = 'garden';
    Object.assign(B, { x: PARK.gate[0] + 26, z: PARK.gate[1], h: -PARK.yaw, p: 'stand' }); B.way = null; B.stay = K.t + .9; B.greet = 1; K.later(4400, () => { if (K.busy === 'pose') K.busy = null; menu = 'won'; K.draw(); }); K.draw();
  }

  /* ---------- Bella ---------- */
  const B = { x: PARK.gate[0] + 22, z: PARK.gate[1] - 6, h: -PARK.yaw, p: 'sit', y: 0, way: null, stay: 0, sp: 60 };
  const bWalk = (L, sp, f) => { B.way = L.slice(); B.sp = sp; B.then = f || null; }, spotIn = () => { for (let i = 0; i < 30; i++) { const x = r(PARK.x1 + 40, PARK.x2 - 40), z = r(PARK.z1 + 36, PARK.z2 - 36); if (World3.free(x, z)) return { x, z }; } return { x: 1330, z: 84 }; };
  const here_ = () => A().open && (A().with ? !K.night() || K.out : K.out === 2 || X.map);
  function bellaTick(dt) {
    const a = A(), t = K.t; if (!a.open) { Object.assign(B, { x: PARK.gate[0] + 22, z: PARK.gate[1] - 6, h: -PARK.yaw }); const up = woof > t && woof - t < .9; B.p = up ? 'jump' : 'sit'; B.y = up ? 8 + Math.abs(Math.sin((woof - t) * 6.98)) * 12 : 0; return false; } B.y = 0;
    if (B.way && a.with && !chase && K.out === 2 && dist(B, d) < 34 && !B.off) { B.way = null; B.p = 'sit'; B.h = Math.atan2(d.x - B.x, B.z - d.z); }
    if (B.way) {
      const p = B.way[0], dx = p.x - B.x, dz = p.z - B.z, l = Math.hypot(dx, dz), s = Math.min(l, B.sp * dt); if (l > .5) { B.x += dx / l * s; B.z += dz / l * s; const g = Math.atan2(dx, -dz) - B.h; B.h += Math.atan2(Math.sin(g), Math.cos(g)) * Math.min(1, dt * 10); } B.p = Math.floor(t * (B.sp > 100 ? 11 : 7)) % 2 ? 'walk1' : 'walk2'; if (l - s < .7) { B.way.shift(); if (!B.way.length) { B.way = null; const f = B.then; B.then = null; B.p = 'stand'; B.stay = t + .4; f && f(); } } if (!chase || t < chase.rest) { if (!chase) { if (!(a.with && K.out === 2 && dist(B, d) > 90)) return true; } else return true; }
    }
    if (gift) return giftTick(); if (chase) return run_(dt); if (t < B.stay) return true; const far = dist(B, d);
    if (!K.out) { if (!a.with) return false; const q = B.at ||= K.near_(-28, 112); if (Math.hypot(B.x - q.x, B.z - q.z) > 5) bWalk(K.roomWay(B, q), 80); else if (B.p !== 'sleep' && t > (B.fun || 0)) { B.p = one(['sit', 'sit', 'bow', 'thirsty', 'sleep']); B.h = B.p === 'sleep' ? 1.9 : Math.atan2(d.x - B.x, B.z - d.z); B.fun = t + r(4, 9); } else if (t > (B.fun || 0) + 14) B.fun = 0, B.p = 'sit'; return false; }
    if (B.greet) { B.greet = 0; const m = { x: d.x + 24, z: d.z + 4 }; bWalk([{ x: PARK.gate[0] - 6, z: PARK.gate[1] }, m, { x: d.x, z: d.z + 26 }, { x: d.x - 26, z: d.z }, { x: d.x, z: d.z - 24 }, m], 125, () => { B.p = 'bow'; B.h = Math.atan2(d.x - B.x, B.z - d.z); B.stay = K.t + 2.2; d.p = 'bow'; d.h = Math.atan2(B.x - d.x, d.z - B.z); hearts_(); beep(320, .1, 'sawtooth', .05, 200); }); return true; }
    if (a.with) { if (far > 340) { const q = World3.near(d.x - 30, d.z + 20); B.x = q.x; B.z = q.z; } if (far > 42) { if (t > (B.re || 0)) { B.re = t + .45; const L = World3.route(B, d), e = L[L.length - 1], l = dist(B, d); bWalk(L.length > 1 ? L : [{ x: B.x + (d.x - B.x) * (l - 30) / l, z: B.z + (d.z - B.z) * (l - 30) / l }], Math.max(90, Math.min(210, far * 2.2))); } return true; } if (far < 20 && !K.stick) { const q = World3.near(d.x + 30, d.z + 6); B.off = 1; bWalk([q], 90, () => { B.off = 0; B.p = 'sit'; }); return true; } B.p = 'sit'; return false; }
    if (inPark(d.x, d.z) && far < 170 && far > 40 && !B.met) { B.met = 1; const l = far; bWalk([{ x: B.x + (d.x - B.x) * (l - 28) / l, z: B.z + (d.z - B.z) * (l - 28) / l }], 110, () => { B.p = 'bow'; B.h = Math.atan2(d.x - B.x, B.z - d.z); B.stay = K.t + 2; }); return true; } if (!inPark(d.x, d.z)) B.met = 0;
    if (t > (B.fun || 0)) { B.fun = t + r(5, 9); if (!inPark(B.x, B.z)) bWalk(World3.route(B, { x: 1330, z: 84 }), 90); else if (Math.random() < .5 && course(95)) ; else if (far > 60) bWalk(World3.route(B, spotIn()), 62); else B.p = 'sit'; } else if (!B.way && !['bow', 'sit'].includes(B.p)) B.p = 'sit'; return !!B.way;
  }
  // she goes to the next thing in the park and over or through it. In the chase only when she is there before you
  let nextUp = 0; function course(sp, from) {
    const ks = Object.keys(Course.L); for (let i = 0; i < ks.length; i++) { const k = ks[(nextUp + i) % ks.length], W = Course.ways(k).map(w => ({ w, l: dist(w.a, B), m: from ? dist(w.a, from) : 1e9 })).filter(q => q.l < q.m * .95).sort((a, b) => a.l - b.l)[0]; if (!W) continue; nextUp = (nextUp + i + 1) % ks.length;
      bWalk(World3.route(B, W.w.a), sp, () => { B.ride = W.w; bWalk([W.w.b], Math.max(sp, 165), () => { B.ride = null; B.on = 0; if (chase) chase.re = 0; }); if (S.tab === 'dog' && dist(B, d) < 400) beep(Course.L[k].t ? 190 : 300, .16, 'sine', .035, Course.L[k].t ? 120 : 560); }); B.on = 1; return true; } return false;
  }
  const hearts_ = () => { for (let i = 0; i < 6; i++) bits.push({ n: 'heartp', x: (B.x + d.x) / 2 + r(-10, 10), y: 26, z: (B.z + d.z) / 2, vx: r(-16, 16), vz: 0, vy: r(30, 60), g: 30, life: r(.8, 1.4) }); };
  // catch her three times. She runs away from you inside the park, a little slower than you can
  function startChase() { menu = null; st.words = null; chase = { n: 0, rest: K.t + 1.2, from: K.t }; gift = null; B.way = B.ride = null; B.on = 0; K.busy = null; K.stop(); K.say('Catch her!', 1300); if (!inPark(B.x, B.z)) { bWalk(World3.route(B, { x: 1340, z: 84 }), 190); chase.rest = K.t + 1.6; } K.draw(); }
  function run_(dt) {
    const t = K.t; if (Math.hypot(d.x - 1400, d.z - 80) > 420 || S.tab !== 'dog' && !X.map || t - chase.from > 150) { chase = null; B.ride = null; B.on = 0; K.draw(); return true; }
    if (t < chase.rest) return true; if (!chase.safe) chase.safe = t + 2.1; if (B.ride) return true; if (B.on && B.way && dist(B, d) > 48) { B.sp = t < chase.safe ? 190 : Math.max(112, 152 - (t - chase.from) * .55); return true; } if ((!B.way || t > chase.re) && inPark(B.x, B.z) && Math.random() < .85 && course(t < chase.safe ? 190 : Math.max(112, 152 - (t - chase.from) * .55), d)) { chase.re = t + .5; return true; } B.on = 0; if (!B.way || t > chase.re) { chase.re = t + .5; let best = null, m = -1e9; for (let i = 0; i < 16; i++) { const a = i * .3927, x = B.x + Math.cos(a) * 60, z = B.z + Math.sin(a) * 60; if (!inPark(x + Math.sign(Math.cos(a)) * 14, z + Math.sign(Math.sin(a)) * 14) || !World3.free(x, z) || !World3.sight(B, { x, z })) continue; const s = Math.hypot(x - d.x, z - d.z) - Math.hypot(x - 1435, z - 85) * .22 + r(0, 26); if (s > m) { m = s; best = { x, z }; } } if (best) bWalk([best], dist(B, d) < 110 ? t < chase.safe ? 190 : 128 + chase.n * 9 : 74); }
    if (t > chase.safe && dist(B, d) < 21) { chase.n++; hearts_(); MiniGames.api.snd.good(); chase.rest = t + .7; chase.safe = 0; B.way = null; B.on = 0; B.p = 'jump'; if (chase.n >= 3) { chase = null; B.stay = t + 2.5; B.p = 'bow'; const first = !A().done.bella; A().done.bella = 1; const pay = Home.played('park', 3, true); save(); K.say(`You caught her 3 times!${pay ? ' 1 coin' : ''}`, 2600); giftStart(first); } G = goal(); K.draw(); } return true;
  }
  ACT.bella = k => { menu = null; if (k === 'chase') { if (!K.out) { B.p = 'bow'; B.fun = K.t + 3; K.stop(); K.rest(); Object.assign(d, { p: 'bow', h: Math.atan2(B.x - d.x, d.z - B.z) }); K.busy = 'pose'; hearts_(); K.later(1600, () => { if (K.busy === 'pose') { d.p = 'jump'; B.p = 'jump'; } }); K.later(2300, () => { if (K.busy === 'pose') { K.stop(); K.rest(); B.p = 'sit'; } }); return K.say('Good friends', 2200); } if (!inPark(d.x, d.z)) K.walkTo({ x: 1300, z: 80 }, startChase); else startChase(); return; } if (k === 'come') { A().with = 1; B.way = null; save(); hearts_(); K.say('Bella comes with you', 2000); } if (k === 'stay') { A().with = 0; B.way = null; B.at = null; save(); K.say(K.out ? 'See you soon, Bella' : 'Bella went back to the park', 2200); } K.draw(); };
  function bellaTalk() {
    if (window.Emo && !Emo.on(B)) Emo.say(B, A().done.bella ? ['paw', 'heart', 'ask'] : ['ball', 'ask'], { high: 34, stay: 3 });   // she asks with pictures, the words are only the game's
    const with_ = A().with; if (!K.out) return { w: 'This is Bella', L: [['Play', 'bella:chase', 1], ['Bye, Bella', 'bella:stay']] };
    return { w: 'This is Bella', L: [['Catch her', 'bella:chase', 1], with_ ? ['Stay here', 'bella:stay'] : ['Come with us', 'bella:come']] };
  }
  const about_ = p => `${FENCED[p.fence] || ''}, ${FREE[p.lead] || ''}, ${OPEN[p.hours] || ''}`;

  /* ---------- the present ---------- */
  // you caught her three times: hearts, she runs to the bush, digs out a pink ball and puts it down in front of you. Touch it, or walk to it, and it is yours. It is not in the shop
  let gift = null; const BUSH = { x: 1460, z: -44 };
  function giftStart(first) { gift = { ph: 'love', t0: K.t, first, had: S.own.includes('toy-pink') }; B.way = null; B.p = 'bow'; }
  function giftTick() {
    const g = gift, t = K.t, e = t - g.t0; if (K.out !== 2 || Math.hypot(d.x - 1400, d.z - 80) > 460 || !home() && S.tab === 'dog') { gift = null; B.stay = 0; B.p = 'sit'; return true; }
    if (['love', 'sit'].includes(g.ph) && !B.way && t > (g.h || 0) && (g.ph === 'love' || e < 3)) { g.h = t + .24; bits.push({ n: 'heartp', x: B.x + r(-9, 9), y: 27, z: B.z + 2, vx: r(-7, 7), vz: 0, vy: r(20, 32), g: 4, life: r(1, 1.5) }); }
    if (g.ph === 'love') { B.h = to_(B, d); B.p = Math.floor(e * 4) % 3 === 1 ? 'jump' : e % 1.4 > .7 ? 'bow' : 'sit'; B.y = B.p === 'jump' ? 5 : 0; if (e > 2.6) { B.y = 0; if (g.had) return giftEnd(); g.ph = 'go'; K.say('Where’s Bella going?', 2200); bWalk(World3.route(B, World3.near(BUSH.x, BUSH.z + 22)), 175, () => { g.ph = 'dig'; g.t0 = K.t; }); } }
    else if (g.ph === 'dig') { B.h = to_(B, BUSH); B.p = Math.floor(e * 6) % 2 ? 'bow' : 'stand'; if (t > (g.h || 0)) { g.h = t + .16; bits.push({ n: 'leafbit', x: BUSH.x + r(-20, 20), y: r(8, 22), z: BUSH.z + 9, vx: r(-26, 26), vz: r(4, 18), vy: r(30, 70), g: 150, life: .8 }); beep(r(260, 420), .04, 'triangle', .03); } if (e > 1.7) { g.ph = 'bring'; g.mouth = 1; beep(620, .14, 'sine', .05, 990); const n = World3.near(d.x + (B.x < d.x ? -26 : 26), d.z + 8); bWalk(World3.route(B, n), 150, () => { g.ph = 'drop'; g.t0 = K.t; g.mouth = 0; const h = to_(B, d); B.h = h; const q = World3.near(B.x + Math.sin(h) * 13, B.z - Math.cos(h) * 13); g.ball = { x: q.x, z: q.z + 2 }; }); } }
    else if (g.ph === 'bring') { if (dist(B, d) > 60 && t > (g.re || 0)) { g.re = t + .8; const n = World3.near(d.x + (B.x < d.x ? -26 : 26), d.z + 8), f = B.then; if (B.way) bWalk(World3.route(B, n), 165, f); } }
    else if (g.ph === 'drop') { B.p = e < .5 ? 'bow' : 'sit'; g.ball.y = Math.max(0, 8 - e * 40) + (e > .2 && e < .55 ? Math.sin((e - .2) / .35 * Math.PI) * 5 : 0); if (e > .6) { g.ph = 'sit'; g.t0 = t; K.say('A present for you! Tap the pink ball', 5200); beep(700, .1, 'sine', .05, 900); } }
    else if (g.ph === 'sit') { B.h = to_(B, d); B.p = e % 2.4 > 1.8 ? 'thirsty' : 'sit'; if (Math.hypot(d.x - g.ball.x, d.z - g.ball.z) < 11 && K.stick) takeBall(); }
    else if (g.ph === 'got' && e > 2.4) giftEnd(); return true;
  }
  function takeBall() { const g = gift; if (!g?.ball || g.ph === 'got') return; g.ph = 'got'; g.t0 = K.t; S.own = [...new Set([...S.own, 'toy-pink'])]; save(); bits.push({ n: 't-pink', x: g.ball.x, y: 8, z: g.ball.z, vx: 0, vz: 0, vy: 80, g: 70, life: 2 }); for (let i = 0; i < 8; i++) bits.push({ n: 'spark', x: g.ball.x + r(-10, 10), y: r(6, 20), z: g.ball.z + 2, vx: r(-20, 20), vz: 0, vy: r(20, 50), g: 60, life: r(.6, 1.1) }); g.ball = null; hearts_(); MiniGames.api.snd.win?.(); K.say('The pink ball is yours! It’s in your toy basket', 3600); d.p = 'jump'; K.later(500, () => { if (d.p === 'jump') d.p = 'sit'; K.dirty(); }); K.draw(); }
  function giftEnd() { const g = gift; gift = null; B.stay = K.t + 2; B.p = 'sit'; if (g.first) K.later(700, () => { if (K.out === 2 && dist(B, d) < 160 && !K.stick && !gift) { menu = 'bella'; K.draw(); } }); return true; }
  const to_ = (a, q) => Math.atan2(q.x - a.x, a.z - q.z);

  // the one yellow arrow at the edge of the screen. left, right: turn that way. top: straight on, the goal is still too far to see. Gone when you see it
  function aim() {
    const e = el('aim'), q = K.bow > .3 ? null : chase ? B : G && !G.room && goal_() && !K.way && !menu && !st.spot ? G : null, was = e.dataset.s; let side = '';
    if (q && K.out === 2 && K.mode === 'garden' && !X.map && dist(d, q) > 50) {
      const n = !chase && path?.L.find(p => dist(d, p) > 13) || q, p = K.E.at(q.x, q.z, c), seen = p && p.x > 0 && p.x < K.E.W && p.y > 0 && p.y < K.E.H * .88 && dist(d, q) < 600;
      if (!seen) { const a = Math.atan2(n.x - d.x, d.z - n.z) - c.yaw, w = Math.atan2(Math.sin(a), Math.cos(a)); side = Math.abs(w) < (was === 'u' ? .55 : .42) ? 'u' : w > 0 ? 'r' : 'l'; }
    }
    if (was !== side) { e.dataset.s = side; e.hidden = !side; if (side && !e.firstChild) e.innerHTML = K.tag('here', {}, 3); }
  }

  /* ---------- something is buried ---------- */
  function dig_(k) {
    if (A().done['dig-' + k] || !K.out) return K.draw(); const [x, z] = DIGS[k]; K.busy = 'pose'; Object.assign(d, { p: 'bow', h: Math.atan2(x - d.x, d.z - z) }); K.say('Dig, dig, dig!', 1900);
    for (let i = 0; i < 9; i++) K.later(150 + i * 190, () => { d.p = i & 1 ? 'bow' : 'stand'; fling('dirtp', x, 6, z, 5, 70); beep(r(120, 190), .06, 'square', .04, 80); });
    K.later(1950, () => { if (K.busy === 'pose') K.busy = null; A().done['dig-' + k] = 1; d.p = 'jump'; MiniGames.api.snd.good(); const toy = SHELF.find(q => q[0] === 'toy')[2].find(q => q[2] !== null && !S.own.includes('toy-' + q[0])); if (toy) S.own = [...S.own, 'toy-' + toy[0]]; else stat().coins += COINS.dig; save(); if (toy) bits.push({ n: 't-' + toy[0], x, y: 12, z, vx: 0, vz: 0, vy: 90, g: 90, life: 2 }); K.say(toy ? `A toy! ${toy[1]}. It goes in his basket` : 'Two old coins!', 3200); K.later(900, () => { d.p = 'sit'; K.dirty(); }); K.draw(); });
  }

  /* ---------- on the lead, off the lead ---------- */
  // outside the garden he is on the lead until he has learned to come when he is called. Without it he runs faster
  const lead = () => X.person && K.out === 2 && K.mode === 'garden' && !World3.yard(d.x, d.z) && !(A().open && inPark(d.x, d.z)) && (!canDo('free') || A().lead);
  X.pace = () => World3.yard(d.x, d.z) || lead() ? 1 : canDo('free') ? 1.35 : 1;
  X.loose = () => { if (K.out !== 2) return K.say('That one is for outside', 2000); if (!X.person) { A().lead = 0; beep(620, .1); return K.say(`Off you go, ${N()}!`, 1800); } A().lead = A().lead ? 0 : 1; save(); beep(A().lead ? 300 : 620, .1); K.say(A().lead ? 'Lead on' : `Off you go, ${N()}!`, 1800); };
  function leash(T) { const u = K.u; if (!u || !lead() || X.swim) return; const hx = u.x, hz = u.z, l = Math.hypot(d.x - hx, d.z - hz), n = Math.min(26, Math.ceil(l / 2.2)); if (l > 120) return; for (let i = 1; i < n; i++) { const t = i / n; T.push({ n: 'leash', x: hx + (d.x - hx) * t, z: hz + (d.z - hz) * t, y: 25 + (15 - 25) * t - Math.sin(t * Math.PI) * Math.max(1, 8 - l * .09), shade: 0, solid: 1, star: 1 }); } }

  /* ---------- the bubble ---------- */
  X.talk = moving => {
    { const w = window.Walk?.talk(); if (w) return w; } if (P) return pourTalk(); if (M) return { w: M.end ? M.k === 'food' ? 'Burp!' : 'Brrr!' : M.k === 'food' ? 'Yum!' : 'Slurp!' }; if (chase) return st.words && !moving ? undefined : null; if (st.words || moving || !home()) return undefined;
    // once, after the first game: there is a shop, and he uses what you buy
    if (menu === 'shoptip') return { w: `${N()} likes new things`, small: 'A TV, a tea table, a hot tub: he uses them by himself. Tap the toy basket and then More, or tap your coins.', toys: ['i-tv', 'i-kettle', 'i-tub'].filter(q => ATLAS.r[q]).map(q => `<span class="spot pic_">${tag_(q)}</span>`).join(''), L: [['See the shop', 'shop', 1]], x: 'shutmenu' };
    if (K.out === 2) {
      if (st.spot === 'edge') return { w: 'You haven’t been here yet', small: 'Go for a real walk to open it', L: [['Go for a walk', 'walk', 1], ['Not now', 'edge']] };
      if (menu === 'won') return { w: 'You made a friend', small: 'Real places open new parts of the map', L: [['Play', 'bella:chase', 1], ['Later', 'shutmenu']] };
      if (menu === 'sign') return { w: 'Where to?', toys: Object.entries(PLACES).filter(([k]) => seenAt(k)).map(([k, p]) => `<button class="spot six" data-do="run:${k}"><span>${tag_(k === 'park' && !A().open ? 'm-lock' : k === 'garden' ? 'm-home' : p.i)}</span>${p.n}</button>`).join(''), x: 'shutmenu' };
      if (menu === 'bella') return bellaTalk(); if (menu === 'old') return { w: 'Thank you! Now she has a friend', L: [['Bye', 'shutmenu', 1]] };
      if (menu === 'parks') { const L = A().parks, p = L[L.length - 1]; return { w: esc(p.name), small: about_(p) + (L.length > 1 ? `. ${L.length} parks` : ''), L: [['Add another', 'pk2', 1], ['Close', 'shutmenu']] }; }
      if (st.spot === 'park' || A().form && menu === 'form') return parkTalk();
    } else if (!K.out && menu === 'bella') return bellaTalk();
    // the first two steps are said in the box itself, with one button
    else if (!K.out && G && ['water', 'out'].includes(G.k) && !S.shut?.['g-' + G.k] && shown()) return G.k === 'water' ? { w: `${N()} would like some water`, small: 'His bowl is empty', L: [['Fill the bowl', 'fill:water', 1]], x: 'shutmsg:g-water' } : { w: `${N()} wants to go out`, small: 'There’s a garden, and more behind it', L: [['Open the door', 'out', 1]], x: 'shutmsg:g-out' };
    return undefined;
  };
  const tag_ = n => { const q = ATLAS.r[n], s = Math.max(1, Math.min(3, Math.floor(42 / Math.max(q[2], q[3])))); return K.tag(n, {}, s); };
  Object.assign(ACT, { shutmenu: () => { menu = null; K.draw(); }, pk2: () => { A().form = { s: 0 }; menu = 'form'; K.draw(); }, run: k => { if (S.tab !== 'dog' && !K.gl.on) go('dog'); menu = null; travel(k === 'garden' ? 'poo' : k === 'park' ? (A().open ? 'inpark' : 'park') : PLACES[k].k || k); } });
  // a place counts as visited for the goals once its game was started
  { const was = ACT.play; ACT.play = (...q) => { if (SPOTS[st.spot] && window.Steps && !Steps.open(st.spot)) return; if (SPOTS[st.spot]) { A().done[st.spot] = 1; save(); } was(...q); }; }

  /* ---------- a finger on a thing ---------- */
  X.tap = i => {
    if (Walk.on || Walk.room) return true;
    if (S.tab === 'map') { X.mapCard(X.card ? 0 : 1); return true; } if (P || M) return true; if (S.tab !== 'dog' || !home()) return false; const near = q => Math.hypot(d.x - q.x, d.z - q.z) < 90;
    if (i === 15) return bowl('water'), true; if (i === 6) return bowl('food'), true; if (i === 22) return K.say(matchMedia('(pointer: fine)').matches ? 'Scroll out all the way to see the map' : 'Zoom out all the way with two fingers to see the map', 2800), true;
    if (gift) { if (i === 46 || i === 20 && gift.ph === 'sit') takeBall(); return true; }
    if (menu && ![17, 18, 19, 20, 21, 23].includes(i)) { menu = null; K.draw(); if (!i) return true; } if (chase) return true;
    if (i === 20) { if (!K.out) { menu = 'bella'; K.draw(); } else travel('bella'); return true; }
    if (K.out === 2 && [17, 18, 19, 23].includes(i)) { if (!A().open) travel('park'); else if (i === 17) travel('inpark'); else { const f = () => { menu = i === 23 ? 'parks' : 'old'; K.draw(); }; near({ x: 1210, z: 60 }) ? f() : K.walkTo({ x: PARK.stand[0] + (i === 23 ? 4 : 0), z: i === 23 ? 106 : 40 }, f); } return true; }
    if (K.out === 2 && i >= 24 && i <= 27) { travel(Object.keys(DIGS)[i - 24]); return true; } if (K.out === 2 && (i === 29 || i === 28 && K.zoom > .6)) { ACT.walk(); return true; } if (K.out === 2 && i === 21) { menu = 'sign'; st.spot = null; K.draw(); return true; } return false;
  };

  /* ---------- the map: the real world from high up, with names, and a list under it ---------- */
  X.openMap = () => { if (!K.gl.ready) K.knows('map'); if (S.tab === 'map' || Walk.on || Walk.room) return true; if (!home() || K.mode === 'follow' || P || M || K.asleep()) return false; menu = null; st.open = false; if (K.stick) return false; Page.close(); X.map = true; mapT = K.t; X.card = 1; K.zoom = 1; X.low = false; X.far?.(); Object.assign(ball, { x: c.x, z: c.z, vx: 0, vz: 0, id: null }); go('map'); return true; };
  // the card with the places: the cross closes only the card, a tap on the world brings it back (round 27)
  X.card = 1; X.mapCard = (on, now) => { const f = () => { if (S.tab !== 'map') return; X.card = on; if (on) Page.close(); render(); }; if (on || now) f(); else Page.away(f); };
  // the map is a globe (round 23): a finger spins it, and it runs on for a while when you let go. ball: the spot you look at
  const ball = { x: 0, z: 0, vx: 0, vz: 0, id: null }, onBall = () => X.map && S.tab === 'map' && !window.Walk?.on && K.bow > .5;
  { const R_ = $('room'), end = e => { if (ball.id !== e.pointerId) return; ball.id = null; if (performance.now() - ball.t > 90) ball.vx = ball.vz = 0; };
    R_.addEventListener('pointerdown', e => { if (!onBall()) return; if (!e.isPrimary) { ball.id = null; return; } Object.assign(ball, { id: e.pointerId, px: e.clientX, py: e.clientY, vx: 0, vz: 0, t: performance.now() }); });
    R_.addEventListener('pointermove', e => { if (ball.id !== e.pointerId || !onBall()) return; const f = 1 / 3 / c.m, ex = (e.clientX - ball.px) * f, ey = (e.clientY - ball.py) * f, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), dx = ey * sn - ex * cs, dz = -ex * sn - ey * cs, t = performance.now(), dt = Math.max(.008, (t - ball.t) / 1000), q = Math.min(1, dt * 14); ball.x += dx; ball.z += dz; c.x += dx; c.z += dz; ball.vx += (dx / dt - ball.vx) * q; ball.vz += (dz / dt - ball.vz) * q; Object.assign(ball, { px: e.clientX, py: e.clientY, t }); if (Math.hypot(dx, dz) > 8 && !ball.used) { ball.used = 1; X.did?.('world'); } K.dirty(); });
    R_.addEventListener('pointerup', end); R_.addEventListener('pointercancel', end); }
  function roll(dt) {
    if (!X.map) { if (Math.abs(c.x - d.x) > K.LAP / 2) c.x += K.LAP * Math.round((d.x - c.x) / K.LAP); if (Math.abs(c.z - d.z) > K.LAP / 2) c.z += K.LAP * Math.round((d.z - c.z) / K.LAP); return false; } if (!onBall()) return false;
    for (const k of ['x', 'z']) if (Math.abs(ball[k]) > K.LAP / 2) { const n = -K.LAP * Math.sign(ball[k]); ball[k] += n; c[k] += n; }   // once round: the same place again
    if (ball.id !== null || Math.hypot(ball.vx, ball.vz) < 12) return false; const v = Math.min(1, 3400 / Math.hypot(ball.vx, ball.vz)); ball.vx *= v; ball.vz *= v; ball.x += ball.vx * dt; ball.z += ball.vz * dt; c.x += ball.vx * dt; c.z += ball.vz * dt; const f = Math.exp(-dt * 1.7); ball.vx *= f; ball.vz *= f; return true;
  }
  const subOf = k => { const p = PLACES[k], a = A(); if (p.dig && !p.k) return a.done['dig-' + k] ? 'You’ve already dug this one up' : 'There’s something buried here!'; if (k === 'park') return a.open ? a.parks.length ? `${esc(a.parks[a.parks.length - 1].name)}. ${about_(a.parks[a.parks.length - 1])}` : 'Bella lives here' : 'Locked. Add a real dog park to open it'; if (window.Steps && !Steps.open(p.k)) return `${NAMES[p.k][1]}. Lesson ${Steps.OPENS[p.k] + 1} opens it`; const b = MiniGames.best(NAMES[p.k][0]); return `${NAMES[p.k][1]}${b ? `. Best: ${b[1]}, ${esc(b[0])}` : ''}`; };
  const WAY = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'];
  // every game, in the order of the first steps. [name, picture, how it starts, is it open]
  const GAMES = { poo: ['Poo patrol', 'm-poo'], walk: ['Squirrel', 'm-squirrel'], food: ['Drop it!', 'm-candy'], itchy: ['Itchy!', 'm-tick'], lily: ['Lily pads', 'm-lily'], bella: ['Catch Bella', 'm-dogs', () => { if (GAMES_OPEN && !A().open) { A().open = 1; A().no = 0; save(); World3.gate(true); } travel('bella'); }, () => openAt('park') && (GAMES_OPEN || !!A().open)], dolphin: ['Dolphin chase', 'm-dolphin', () => Mates.chase()], boat: ['Boat race', 'm-pirate', () => Race.start('race')], dive: ['Sea race', 'm-dive', () => Race.start('dive')] };
  if (!RACES) { delete GAMES.boat; delete GAMES.dive; }
  const free_ = k => GAMES[k][3] ? GAMES[k][3]() : GAMES[k][2] ? GAMES_OPEN || !!A().sea?.dolphin : openAt(Object.keys(PLACES).find(q => PLACES[q].k === k)) && (!window.Steps || Steps.open(k));
  const icon_ = n => { const q = ATLAS.r[n]; if (!q) return tag_('m-tick'); const s = Math.max(q[2], q[3]); return s <= 42 ? tag_(n) : `<i class="gi" style="--s:${(42 / s).toFixed(3)}">${K.tag(n, {}, 1)}</i>`; };
  function mapPage() {
    const L = Object.keys(GAMES), n = L.filter(free_).length; main.innerHTML = `<div class="pad"><h2 class="mapt">${n < L.length ? `${n} of ${L.length} games open` : `${n} games`}</h2><div class="spots all">${L.map(k => { const [w, i] = GAMES[k], ok = free_(k); return `<button data-do="game1:${k}"${ok ? '' : ' class="shut"'} aria-label="${w}${ok ? '' : '. Locked'}"><span class="gp">${icon_(i)}${ok ? '' : `<i class="lk">${K.tag('m-lock', {}, 2)}</i>`}</span><b>${w}</b></button>`; }).join('')}</div></div>`; const row = main.querySelector('.spots'); row.onwheel = e => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { row.scrollLeft += e.deltaY; e.preventDefault(); } };
  }
  ACT.game1 = k => { const g = GAMES[k]; if (!g) return; X.game1 = K.t + 14; if (!free_(k)) return K.say(k === 'bella' ? 'Add a real dog park to open it' : 'A lesson opens it', 2600); g[2] ? g[2]() : ACT.run(k === 'poo' ? 'garden' : Object.keys(PLACES).find(q => PLACES[q].k === k)); };
  TABS.map = [null, 0, 0, 'Map', mapPage];
  X.cam = want => {
    { const w = window.Walk?.cam(want); if (w) return w; } if (K.gl.on) return { x: c.x, z: c.z, yaw: c.yaw, k: c.k, q: c.q, m: c.m, row: c.row };   // the planet stands in front: here nothing moves
    if (X.map) { const h = Math.max(60, K.V - 66), round_ = K.bow > 0 || Home.fine, m = (round_ ? Math.min(.072, Math.min(K.W, h) * .47 / K.BALL) : Math.min(K.W / 3560, h / 3440)) * K.over; return { x: round_ ? ball.x : 0, z: round_ ? ball.z : 30, yaw: round_ ? want.yaw : 2 * Math.PI * Math.round(c.yaw / (2 * Math.PI)), k: 1, q: 0, m, row: K.mid }; }   // always in the middle of the screen, the card floats over it (round 27)
    if (P || M) { const q = P || M; return { x: q.x - 9, z: q.z + 2, m: 1.7, k: K.above ? 1 : .5, row: want.row - (P ? 6 : 8) }; } if (st.spot === 'park') return { row: want.row + 4, x: d.x + 8, z: d.z - 15, m: 1 }; if (SPOTS[st.spot] && K.mode === 'garden' && !K.above) return { row: want.row + 14 }; return null;
  };
  // the picture over the name on the map: what you can do there
  const pin_ = k => { const n = PLACES[k].i, q = ATLAS.r[n]; return k === 'garden' ? '' : K.tag(n, {}, Math.max(1, Math.min(2, Math.floor(30 / Math.max(q[2], q[3]))))); };
  let namesFor = '', mapT = 0;
  function names() {
    if (K.gl.on) return;   // planet.js puts them down itself
    const e = el('names'); if (!X.map || c.m > .3 || K.t - mapT < .5 && !window.Walk?.on) { if (!e.hidden) e.hidden = true; return; } const L = [...Object.entries(PLACES).filter(([k]) => window.Walk?.on ? openAt(k) : seenAt(k)).map(([k, p]) => [k, p.x, p.z]), ['me', ...(window.Walk?.on ? Walk.spot() : [d.x, d.z])]], key = World3.open.join() + !!window.Walk?.on + L.length; if (key !== namesFor) { namesFor = key; e.hidden = true; }
    if (e.hidden) { e.hidden = false; e.innerHTML = L.map(([k]) => k === 'me' ? `<button class="me" data-do="leavemap" aria-label="Back to ${N()}"><img class="sq" src="${Skin.art(TABS.dog[0])}" alt="" style="width:${TABS.dog[1]}px;height:${TABS.dog[2]}px"></button>` : `<button data-do="run:${k}">${k === 'park' && !A().open ? K.tag('m-lock', {}, 1) : pin_(k)}<span>${PLACES[k].n}</span></button>`).join(''); }
    L.forEach(([k, x, z], i) => { const p = K.on(x, z), q = e.children[i], hid = !p || p.far > .975; if (q.dataset.hid !== (hid ? '1' : '')) q.dataset.hid = hid ? '1' : ''; if (p) q.style.transform = `translate(${Math.round(p.x * 3)}px,${Math.round((p.y - K.U) * 3 + (k === 'me' ? window.Walk?.on ? -6 : inPark(d.x, d.z) ? -30 : -14 : 0))}px) translate(-50%,-50%)`; });
  }

  /* ---------- every moment ---------- */
  X.fling = fling; X.meal = (kind, q) => meal(kind === 'bowl' ? 'food' : kind, q);
  X.fill = () => ({ bowl: level('food'), water: level('water') }); X.up = k => P && THING[P.k] === k ? P.up : 0; X.gate = () => A().open ? swing ?? 1 : 0;
  let shutWas = null;
  X.tick = dt => {
    if (!S.setup || !K.E) return false; let busy = false; const a = A(), t = K.t; if (shutWas !== a.open) { shutWas = a.open; World3.gate(!!a.open); }
    if (X.map && S.tab !== 'map' && !window.Walk?.on) { X.map = false; busy = true; } if (roll(dt)) busy = true; names();
    if (window.Walk?.tick(dt)) busy = true; for (const k in DIGS) { const m = World3.digs[k], n = a.done['dig-' + k] ? 'dug' : 'mound'; if (m.n !== n) { m.n = n; busy = true; } } if (P) { pourTick(dt); busy = true; } if (M) { mealTick(dt); busy = true; }
    if (swing !== null && swing < 1) { swing = Math.min(1, swing + dt * .9); busy = true; if (swing >= 1) swing = null; }
    if (after && K.out === 2 && K.mode === 'garden' && !K.busy && !K.way) { const q = after; after = null; run(q); } if (after && !K.out && t - went > 9) after = null;
    if (K.out === 2 && !a.done.out) { a.done.out = 1; save(); } if (menu && (K.stick || K.mode === 'follow')) { menu = null; } if (K.stick) after = null;
    if (st.spot === 'park' && (K.stick && !a.met)) st.spot = null;
    if (home() && here_() && !(K.mode === 'follow' && !a.with)) busy = bellaTick(dt) || busy; else if (!a.open) bellaTick(dt); if (a.with && K.out !== went2) { const q = K.out; if (!q) { Object.assign(B, { x: 30, z: 18, at: null, way: null, stay: t + .8 }); if (!a.done.friend && home()) { a.done.friend = 1; save(); K.later(2600, () => { if (!K.out && !st.words) K.say('Bella is at your house!', 2600); }); } } else if (q === 2) { Object.assign(B, { ...World3.near(d.x - 34, d.z + 18), way: null }); } went2 = q; busy = true; } else went2 = K.out;
    if (K.out === 2 && K.mode === 'garden') { arrive(); if (World3.isOpen(2) && !a.open && !st.words && a.done.out && Math.abs(d.x) + Math.abs(d.z) > 500 && t > barkAt) { barkAt = t + (dist(d, B) < 260 ? 3.4 : 6); woof = t + 1; const v = Math.max(0, 1 - dist(d, B) / 900) * .05; if (v > .004 && S.tab === 'dog' && st.step !== 'game') { beep(330, .09, 'sawtooth', v, 210); setTimeout(() => beep(350, .1, 'sawtooth', v, 200), 170); } busy = true; } } else region = K.out ? region : null;
    if (!el('place').hidden && (t > placeT || S.tab !== 'dog' && !K.gl.on || st.step === 'game')) el('place').hidden = true;
    if (bits.length) { busy = true; bits = bits.filter(b => { b.life -= dt; b.x += b.vx * dt; b.z += b.vz * dt; b.y += b.vy * dt; b.vy -= (b.g ?? 330) * dt; return b.life > 0 && b.y > -1; }); }
    if (S.tab === 'things' && S.shelf === 'shop' && !A().done.shop) { A().done.shop = 1; if (menu === 'shoptip') menu = null; save(); }
    if (G?.k === 'shop' && !A().done.told && !K.out && K.mode === 'room' && !menu && !st.words && !st.open && shown() && !K.way) { A().done.told = 1; menu = 'shoptip'; save(); K.draw(); }
    window.Steps?.look(t); if (t > gAt || !G) { gAt = t + .3; const g = goal(), key = q => q && q.k + q.w; if (key(g) !== key(G) || el('bubble').hidden && !!X.goal() !== !el('hint').hidden && !K.hint) { G = g; K.draw(); } else G = g; } trail(); aim(); return busy;
  };
  let went2 = 0;
  X.things = T => {
    const t = K.t, bob = K.beat % 2 * 3, a = A(); if (X.map && c.m < .4) return; const push = (n, x, y, z, o = {}) => T.push({ n, x, y, z, shade: 0, solid: 1, ...o });
    if (P) { const f = P.k === 'food', on = P.on && !P.over; if (P.ph === 'pour' || P.ph === 'old' && P.t > .9) { push(f ? on ? 'scoop2' : 'scoop' : on ? 'jug2' : 'jug', P.x + (on ? 12 : 17), on ? 23 : 20 + bob / 3, P.z, { front: 8 }); if (on) for (let i = 0; i < 4; i++) push(f ? 'pour-f' : 'pour-w', P.x + 1 + (i & 1), 23 - (t * 80 + i * 5) % 19, P.z, { front: 6 }); } if (f) { const q = Math.min(1, P.ph === 'bag' ? P.t / .45 : 1); push('bag', P.x + 33 - (P.x > 40 ? 6 : 0), (1 - q) * 60, P.z + 6, { shade: q > .9 ? 9 : 0, front: 2 }); } }
    for (const b of bits) push(b.n, b.x, b.y, b.z, { front: 9 });
    if (K.place !== 'home') return;
    if (K.out === 2) {
      if (World3.isOpen(2)) { push(st.spot === 'park' || menu === 'old' || menu === 'won' ? 'old2' : 'old1', 1212, 0, 2, { id: 18, shade: 10, hot: 1 }); push(K.beat % 24 < 14 ? 'olddog' : 'olddog2', 1198, 0, -22, { id: 19, shade: 9, hot: 1 }); if (!a.open) push('m-lock', PARK.gate[0] - 2, 40 + bob, PARK.gate[1], { id: 17, front: 6, hot: 1 }); }
      if (G && !G.room && !['late', 'chase', 'bella', 'friend', 'bark', 'park'].includes(G.k) && shown() && G.at) push('here', G.at[0], 34 + bob, G.at[1] + 1, { front: 4, hot: 1 }); if (G && !G.room && shown() && SPOTS[G.s || G.k]) push('here', SPOTS[G.s || G.k].at[0], ((G.s || G.k) === 'food' ? 92 : ['walk', 'lily'].includes(G.s || G.k) ? 58 : 40) + bob, SPOTS[G.s || G.k].at[1] + 1, { front: 4, hot: 1 }); if (woof > t && !a.open && World3.isOpen(2)) push('woof', PARK.gate[0] - 8, 34, PARK.gate[1] - 16, { front: 8 }); leash(T);
    }
    if (!K.out && G && shown()) { const w = G.room ? G : { x: 30, z: 5, y: 50 }; if (G.room || !st.words) push('here', w.x, w.y + bob, w.z, { front: 6, hot: 1 }); if (woof > t) push('woof', d.x + 9, 32, d.z, { front: 8 }); }
    if (World3.isOpen(2) && (!a.open && K.out || here_() && home()) || a.with && here_() && home()) { const q = Course.at(B.ride, B); { T.push({ n: 'b-' + (B.p === 'sleep' ? 'sleep' : q.y > 3 ? 'jump' : B.p), h: B.h, x: B.x, z: B.z, y: (B.y || 0) + q.y, big: q.in ? 1 - q.in * .12 : undefined, id: 20, shade: 9, solid: 1, hot: 1, star: chase || gift || menu === 'bella' ? 1 : undefined }); if (gift?.mouth) push('t-pink', B.x + Math.sin(B.h) * 11, 8, B.z - Math.cos(B.h) * 11, { front: 4, star: 1 }); } }
    if (gift?.ball) { push('t-pink', gift.ball.x, gift.ball.y || 0, gift.ball.z, { id: 46, shade: 4, hot: 1, star: 1, front: 3, grow: 1 }); if (gift.ph === 'sit') push('here', gift.ball.x, 15 + bob, gift.ball.z + 1, { front: 5, id: 46, hot: 1 }); }
    if ((menu === 'bella' || G && ['bella', 'friend'].includes(G.k) && !a.with) && K.out === 2 && a.open && !chase) push('here', B.x, 34 + bob, B.z, { front: 6 });
  };
  return { run, tagOf: k => pin_(k), pour, bowl, get goal() { return G; }, get B() { return B; }, get under() { return Course.at(B.ride, B).in; }, get P() { return P; }, get chase() { return chase; }, get gift() { return gift; }, giftStart, get menu() { return menu; }, travel, level, openGate, places: PLACES, seen: seenAt, open: openAt, way: WAY, set menu(v_) { menu = v_; }, reset: () => { P = M = menu = after = chase = gift = G = path = region = fresh = null; bits = []; swing = null; shutWas = null; } };
})();
