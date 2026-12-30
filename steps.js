// Small challenges (round 18). First the first steps: five short sets that show how everything works, one at a time at the top of the screen. After that three small ones a day.
// Also here: which lesson opens which game, and the line that says a game is near.
// Saved: S.steps = { did: {challenge}, got: {set}, told: {game}, day: { d, L: [three of today], n: {how often}, got: {} } }
const Steps = window.Steps = (() => {
  const K = Home.kit, { X, d, st } = K, ACT = Home.ACT, D = () => S.adv?.done || {}, can = () => !kidView() || S.kid.rules.play !== false, GAME = { poo: 'poo-2', food: 'food-2', walk: 'walkies-2', itchy: 'itchy-2', lily: 'lily' }, NAME = { poo: 'Poo patrol', food: 'Drop it!', walk: 'Squirrel', itchy: 'Itchy!', lily: 'Lily pads' };
  // the lesson that opens each game (the first one Poo patrol, the food lesson the market game). Once open it stays open
  const OPENS = { poo: 0, food: 1, walk: 5, itchy: 6, lily: 7 }, AT = { poo: 'It is in the garden, by the molehills', food: 'It is at the market', walk: 'It is in the forest', itchy: 'It is in the town', lily: 'It is at the lake, on the jetty' };
  const played = k => !!(D()[k] || stat().games?.[GAME[k]]), open = k => GAMES_OPEN || !can() || !!S.openAll || played(k) || !!S.steps?.open?.[k] || OPENS[k] in marks();
  const mouse = matchMedia('(pointer: fine)').matches, chased = () => stat().games?.dolphin ? 1 : 0;   // the dolphin game has no fixed place: it begins at the dolphins in the sea (mates.js)
  // k, its name, the line at the top, how, is it done, and for whom
  const did = k => !!S.hint?.[k], SETS = [
    { n: 'Get to know him', L: [
      ['water', 'Give him fresh water', '', 'Tap his bowl, then hold the button', () => D().water], Object.defineProperties(['walk', 'Walk around', '', '', () => did('walk')], { 2: { get: () => S.steer === 'push' ? 'Push the way he should go' : mouse ? 'Drag the floor and he walks' : 'Slide one finger and he walks' }, 3: { get: () => S.steer === 'push' ? 'Push the way he should go' : mouse ? 'Drag the floor' : 'Slide one finger' } }),
      ['look', 'Look around', mouse ? 'Drag with the right button to look round' : 'Turn two fingers to look round', mouse ? 'Drag with the right button' : 'Turn two fingers', () => did('turn')], ['stroke', 'Stroke him', 'Double tap him to stroke him', 'Double tap him', () => did('stroke')]] },
    { n: 'Go outside', L: [
      ['out', 'Go out of the door', '', 'Walk into the door', () => D().out], ['far', 'See the whole garden', mouse ? 'Scroll to see more' : 'Pinch two fingers to see more', mouse ? 'Scroll out' : 'Pinch with two fingers', () => did('far')],
      ['map', 'Open the map', mouse ? 'Scroll out all the way: the map' : 'Zoom out all the way: the map', 'Zoom out as far as you can', () => did('map')], ['game', 'Find a game outside', 'Find a game outside', 'A line at the top says when one is near', () => did('game')]] },
    { n: 'Learn and play', on: can, L: [
      ['lesson', 'Do your first lesson', '', GAMES_OPEN ? 'It wins a trophy' : 'It wins a trophy and opens a game', () => Object.keys(marks()).length], ['trick', 'Ask him to do a trick', 'Hold a finger on him: he does a trick', 'Hold a finger on him', () => did('trick')],
      ['play', 'Play your first game', 'Play Poo patrol', GAMES_OPEN ? 'It is in the garden, by the molehills' : 'Your first lesson opens it', () => Object.keys(GAME).some(played) || chased()], ['toy', 'Throw him a toy', 'Tap the basket, throw a toy', 'Tap the toy basket', () => did('toy')]] },
    { n: 'Make it your home', on: () => canShop(), L: [
      ['hold', 'Move a thing', 'Hold a thing to move it', 'Hold it until you see it from above', () => did('hold')], ['wheel', 'Change a colour', 'Hold a thing, then tap the colour wheel', 'Hold a thing, then tap the wheel', () => did('wheel')], ['edit', 'Build something', '', 'Hold a thing in the house or the garden', () => D().edit],
      ['shop', 'Look in the shop', '', 'Tap your coins at the top', () => D().shop]] },
    { n: 'See the world', L: [
      ['swing', 'Go on the swing', 'Go on the swing on the old oak', 'Tap the swing in the garden', () => did('swing')], ['swim', 'Take him for a swim', 'Take him to the lake for a swim', 'Walk into the water', () => did('swim')],
      ['boat', 'Take a boat', 'Tap a boat on the water', 'There is one on the lake', () => S.adv?.boat],
      ['herd', 'Meet a farm animal', 'Take him to the cows and the sheep', 'They live on the farm. Walk up slowly', () => Object.keys(S.adv?.herd || {}).length],
      ['dig', 'Dig something up', 'Find the place to dig', 'Look for a mound of earth', () => Object.keys(D()).some(k => k.startsWith('dig-'))], ['two', 'Play two different games', 'Find one more game', 'Every game is in another place', () => Object.keys(GAME).filter(played).length + chased() > 1, can]] },
    // round 23: when the dog park is open
    { n: 'The dog park', on: () => S.adv?.open, L: [
      ['world', 'Spin the world', 'Zoom all the way out, spin the world', 'Zoom out, then slide a finger', () => did('world')], ['leap', 'Jump in the dog park', 'Run at the bar in the dog park', 'Run at the bar, the hoop or the tunnel', () => did('leap')],
      ['gift', 'Get a present from Bella', 'Catch Bella 3 times', 'Tap her in the dog park', () => S.own.includes('toy-pink'), can]] },
    // round 37: play and snacks
    { n: 'Animal friends', L: [
      ['help', 'Help a dog', 'Help the dogs at the pond', 'Go up to a dog at the pond or in the forest', () => Object.keys(S.adv?.wq || {}).length],
      ['mate', 'Play with an animal', 'Tap an animal, then tap Play', 'Tap one, then tap Play', () => Object.keys(S.adv?.played || {}).length],
      ['snack', 'Make an animal friend', 'Give an animal a snack it likes', canShop() ? 'Snacks are in the shop, under Dog' : 'Tap one, then tap Snack', () => Object.keys(S.adv?.mates || {}).length],
      ['chase', 'Swim with the dolphins', 'Find dolphins in the sea, tap Chase', 'Swim up to one in the sea, then tap Chase', () => chased(), can],
      ['hang', 'Hang up a photo', 'Hang a photo of an animal on your wall', 'Tap this to see his album', () => (S.house || []).some(q => Object.values(q.pc || {}).some(L => L.some(e => /^[apd]-/.test(e[2])))), canShop],
      ['call', 'Have a friend over', 'Make an animal friend, then wait at home', 'Stay at home till the doorbell rings', () => Object.keys(S.adv?.calls?.n || {}).length > 0]] } ];
  // somebody who already knows his way keeps what is done, without a gift for it
  function T() { if (S.steps) return S.steps; const T_ = S.steps = { did: {}, got: {}, told: {}, open: {}, day: null }; for (const s of SETS) for (const q of s.L) if (q[4]()) T_.did[q[0]] = 1; SETS.forEach((s, i) => { if (s.L.every(q => T_.did[q[0]])) T_.got[i] = 1; }); if (!GAMES_OPEN) for (const k in OPENS) if (open(k)) T_.told[k] = 1; return T_; }
  const sets = () => SETS.map((s, i) => ({ ...s, i, L: s.L.filter(q => !q[5] || q[5]()) })).filter(s => !s.on || s.on()), full = s => s.L.every(q => T().did[q[0]]), set_ = () => sets().find(s => !full(s)), all = () => sets().flatMap(s => s.L);
  const GO = { hang: () => Hang.album(Hang.all().find(p => Hang.mine(p))),   toy: () => ACT.basket(), play: () => X.travel('poo'), two: () => X.travel(Object.keys(GAME).find(k => !played(k)) || 'poo'), dig: () => go('dog'), leap: () => X.travel('inpark'), gift: () => X.travel('bella') };
  const goOf = k => GO[k] || (() => { if (S.tab !== 'dog') go('dog'); });
  // the next one, for the line at the top. One you closed is left out till tomorrow
  function next() { if (!S.setup || carer()) return null; const s = set_(), q = s && s.L.find(q => !T().did[q[0]] && !S.shut?.['g-' + q[0]]); return q ? { k: q[0], w: q[2] || q[1], go: goOf(q[0]), step: 1, h: `<i class="st_">${s.L.filter(o => T().did[o[0]]).length + 1}/${s.L.length}</i>` } : null; }

  /* ---------- well done ---------- */
  let fl = null, at = 0, lookAt = 0;
  const flash = () => fl && performance.now() < at ? fl : null;
  ACT.flashoff = () => { fl = null; K.draw(); };
  function cheer(w, k) { fl = { k: 'done', w, h: `<i class="st_ ok">${ic('tick')}</i>`, go: () => {} }; at = performance.now() + 2600; MiniGames.api.snd.good(); if (S.tab === 'dog') { K.draw(); if (!K.asleep()) for (let i = 0; i < 4; i++) K.later(i * 90, () => K.bit('spark', d.x + (i * 9 - 14), 30 + (i & 1) * 6, d.z + 2, 14, .8)); } K.later(2700, () => K.draw()); }
  // looked at a few times a second while the game is on the screen
  function look(t) {
    if (t < lookAt && lookAt - t < 1 || !S.setup || carer() || !S.adv) return; lookAt = t + .4; const a = T(); if (K.zoom < .55 && !X.map) note_('far'); if (K.out === 2 && SPOTS[st.spot]) note_('game');
    const s = set_(); let new_ = null; for (const q of all()) if (!a.did[q[0]] && q[4]()) { a.did[q[0]] = 1; new_ = q; } if (new_) { save(); if (!s || s.L.some(q => q[0] === new_[0])) cheer(new_[1]); }
    for (const q of sets()) if (!a.got[q.i] && full(q)) { a.got[q.i] = 1; stat().coins += COINS.steps; save(); const n = set_(); note('star', `${q.n}: all done!`, `You won ${COINS.steps} coins.${n ? ` Next: ${n.n.toLowerCase()}.` : ' From now on there are three small challenges a day.'}`, () => go('today'), null, { coin: 1 }); K.draw(); }
    if (S.tab === 'dog' && st.step === 'free' && !st.words && $('note').hidden && !Tour_() && S.toured?.[kidView() ? 'kid' : 'you'] && tellTrick()) return;
    // a lesson opened a game: said when you are back with him
    if (S.tab === 'dog' && st.step === 'free' && $('note').hidden && !Tour_()) if (!GAMES_OPEN) for (const k in OPENS) if (!a.told[k] && open(k)) { a.told[k] = a.open[k] = 1; save(); note('star', `New game: ${NAME[k]}`, `${AT[k]}.`, () => X.travel(k), [['Go there', () => X.travel(k)], ['Later', () => {}]], { img: SPOTS[k].mark }); break; }
    day();
  }
  const note_ = k => { if (!S.hint?.[k]) { S.hint = { ...S.hint, [k]: 1 }; save(); } };

  /* ---------- three small challenges a day, after the first steps ---------- */
  const POOL = [['stroke', 3, 'Stroke him 3 times', 'Double tap him'], ['toy', 3, 'Throw 3 toys', 'Tap the toy basket'], ['trick', 3, 'Ask for 3 tricks', 'Hold a finger on him'], ['lesson', 1, 'Do a lesson or Quick five', 'On Learn', can], ['swing', 1, 'Go on the swing', 'Tap the swing on the old oak'], ['swim', 1, 'Take him for a swim', 'Walk into the water', () => did('swim')], ['mate', 1, 'Play with an animal', 'Tap one, then tap Play'], ['snack', 1, 'Give an animal a snack', 'Tap one, then tap Snack', () => Object.values(S.bag || {}).some(n => n > 0) || canShop()], ['bath', 1, 'Give him a bath', 'Tap the bath in the bathroom', () => World3.kit.some(q => q.n === 'f-tub')], ['wear', 1, 'Dress him up', 'Tap your coins, then Dog', () => canShop()], ['season', 1, 'Try another season', 'Tap your coins, then Seasons', () => canShop()], ['friend', 1, 'Make a new friend', 'Look for a dog at the pond, lake, forest or market', () => window.Wild && Object.keys(Wild.PALS).some(k => !S.adv?.pals?.[k])], ['leap', 3, 'Jump 3 times in the park', 'Run at the bar, the hoop or the tunnel', () => S.adv?.open], ['dive', 1, 'Let him jump in the pool', 'Tap the pool in the garden', () => S.pools?.length], ['use', 1, 'Tap something in the house for him to use', 'Tap the bed, the closet or the fridge'], ...Object.entries(GAME).map(([k, id]) => [id, 1, `Play ${NAME[k]}`.replace(/!$/, ''), AT[k], () => can() && open(k)])];
  const daily = () => !set_(), PAY = COINS.challenge;
  function day() { if (!daily()) return null; const a = T(), h = todayKey(); if (a.day?.d === h) return a.day; let s = [...h].reduce((q, c) => (q * 31 + c.charCodeAt(0)) >>> 0, 11); const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, was = a.day?.L || [], L = POOL.filter(q => !q[4] || q[4]()).map(q => [rnd() + (was.includes(q[0]) ? 1 : 0), q[0]]).sort((p, q) => p[0] - q[0]).map(q => q[1]); a.day = { d: h, L: L.slice(0, 3), n: {}, got: {} }; save(); return a.day; }
  function count(k) {
    if (['toy', 'trick', 'me', 'swing', 'swim', 'stroke', 'leap', 'world', 'wheel'].includes(k)) note_(k); const q = S.setup && !carer() && day(); if (!q || !q.L.includes(k) || q.got[k]) return; q.n[k] = (q.n[k] || 0) + 1; const p = POOL.find(o => o[0] === k); if (q.n[k] >= p[1]) { q.got[k] = 1; stat().coins += PAY; const l = q.L.filter(o => !q.got[o]).length; cheer(l ? `${p[2]}: ${PAY} coin` : 'All three done today!'); } save();
  }
  // what the other files do counts by itself
  X.did = count; { const was = ACT.trick; ACT.trick = (...q) => { count('trick'); was(...q); }; } { const was = ACT.kick; ACT.kick = (...q) => { count('toy'); was(...q); }; } { const was = ACT.mine; ACT.mine = (...q) => { was(...q); if (q[0] !== 'who') count('me'); }; } { const was = Home.played; Home.played = (id, ...q) => { count(id); return was(id, ...q); }; }

  /* ---------- the card on the page Today ---------- */
  function card() {
    if (carer() || parent() && test()) return ''; const s = set_(), row = (n, how, ok, more = '') => `<div class="row chal${ok ? ' ok' : ''}"><i class="bx">${ok ? ic('tick') : ''}</i><div class="t"><b>${n}</b><span class="s">${how}</span></div>${more}</div>`;
    if (s) { const L = all(), n = L.filter(q => T().did[q[0]]).length; return `<div class="lh"><h2>First steps</h2><span class="mut">${n} of ${L.length}</span></div><div class="group chals"><div class="row n"><b>${s.n}</b><span class="v">${COINS.steps}${Home.coin()}</span></div>${s.L.map(q => row(q[1], q[3], T().did[q[0]])).join('')}</div>`; }
    const q = day(); return q ? `<div class="lh"><h2>Small challenges</h2><span class="mut">New ones every day</span></div><div class="group chals">${q.L.map(k => { const p = POOL.find(o => o[0] === k); return p ? row(p[2], q.got[k] ? 'Done' : p[1] > 1 && q.n[k] ? `${q.n[k]} of ${p[1]}` : p[3], q.got[k], `<span class="v">${PAY}${Home.coin()}</span>`) : ''; }).join('')}</div>` : '';
  }

  /* ---------- a game is near ---------- */
  // it comes when you walk up to one, for ten seconds, and again after you were away from it
  const FAR = { poo: 190, walk: 430, food: 430, itchy: 430, lily: 430 }; let nk = null, nTill = 0; const seen = {};
  function near() {
    if (K.out !== 2 || K.mode !== 'garden' || K.way || X.map || SPOTS[st.spot]) return null; let best = null; for (const k in SPOTS) { const l = Math.hypot(d.x - SPOTS[k].stand[0], d.z - SPOTS[k].stand[1]); if (l > FAR[k] * 1.3) delete seen[k]; else if (l < FAR[k] && l > 46 && (!best || l < best[1])) best = [k, l]; }
    if (!best) { nk = null; return null; } const k = best[0], n = performance.now(); if (nk !== k) { nk = k; if (seen[k]) return null; seen[k] = 1; nTill = n + 10000; MiniGames.api.beep(700, .06, 'sine', .04, 900); } if (n > nTill) return null;
    return { k: 'near-' + k, s: k, w: open(k) ? `A game is near: ${NAME[k]}` : `${NAME[k]} is near. Lesson ${OPENS[k] + 1} opens it`, i: SPOTS[k].mark, x: SPOTS[k].stand[0], z: SPOTS[k].stand[1], go: () => X.travel(k) };
  }
  // at a game that is still shut
  const shutTalk = k => open(k) ? null : { w: `${NAME[k]} is still shut`, small: `Lesson ${OPENS[k] + 1} opens it: ${LESSONS[OPENS[k]].name}`, L: [['Do the lesson', 'tolesson:' + k, 1], ['Look around', 'roam']] };
  ACT.tolesson = k => { st.spot = null; go('learn'); lesson(OPENS[k]); };
  // what stands on the page Today under "When you have time": the step you are at, or the three small ones of today
  function list() {
    if (carer() || parent() && test()) return null; const s = set_(); if (s) return { say: `Do all ${s.L.length} and get ${COINS.steps} coins.`, L: s.L.map(q => ({ k: q[0], w: q[1], how: q[3], ok: !!T().did[q[0]] })) };
    const q = day(); return q ? { say: `Each one gives ${PAY} ${PAY === 1 ? 'coin' : 'coins'}. New ones every day.`, L: q.L.map(k => { const p = POOL.find(o => o[0] === k); return p && { k, w: p[2], how: p[1] > 1 && q.n[k] ? `${q.n[k]} of ${p[1]}` : p[3], ok: !!q.got[k] }; }).filter(Boolean) } : null;
  }
  return { list, do: k => k === 'lesson' ? go('learn') : goOf(k)(), next, look, flash, near, card, count, open, shutTalk, OPENS, NAME, day, sets, reset() { S.steps = null; S.hint = {}; }, get daily() { return daily(); } };
})();
