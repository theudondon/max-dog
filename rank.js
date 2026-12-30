// round 34. His rank: it grows with everything you explore. Places, far lands, animals you met, dog friends, games, lessons, tricks, and things you have to find out by yourself.
// Everything is counted from what is saved anyway, so nothing can get lost and old saves have their points at once. Only the last rank you saw is kept (S.adv.rank), so a new one can be told once.
const Rank = window.Rank = (() => {
  const K = Home.kit, { X, st } = K, A = () => S.adv || {}, n_ = o => Object.keys(o || {}).length, N = () => esc(S.name);
  // name, from how many points, the colour of his tag
  const RANKS = [['Puppy', 0, '#c9a06a'], ['Sniffer', 40, '#b9793f'], ['Digger', 100, '#8d9aa0'], ['Runner', 175, '#6fae3c'], ['Swimmer', 260, '#3f9fd0'], ['Tracker', 350, '#e08a35'], ['Explorer', 450, '#d9524f'], ['Adventurer', 560, '#9a6fd0'], ['Hero', 680, '#c4ced6'], ['Legend', 800, '#f2c53a']];
  const FAR = { mountains: 'Mountains', snow: 'Snow', beach: 'Beach', islands: 'Islands', rocks: 'Red rocks' };
  // the animals: name, the picture, where it lives (before you met it), something true about it (after)
  const ANIMALS = {
    fox: ['Fox', 0, 'Lives in the forest. Stand still and one may come to you.', 'A fox can hear a mouse under the snow.'], deer: ['Deer', 0, 'Lives in the meadow. Stand still and one may come to you.', 'A male deer grows new antlers every year.'], otter: ['Otter', 0, 'Lives in the lake. Stand still by the water and one may come up.', 'An otter can close its ears and nose when it dives.'],
    cow: ['Cow', 'cow-look-side', 'Lives at the farm.', 'A cow swallows her grass, then brings it back up to chew it again.'], sheep: ['Sheep', 'sheep-look-side', 'Lives at the farm and in the meadow.', 'A sheep can remember faces for years.'], goat: ['Goat', 'goat-look-side', 'Lives in the mountains.', 'A goat’s pupils are flat rectangles, so it can see almost all the way round.'],
    fish: ['Fish', 'fish-gold', 'Jumps out of the lake and the sea.', 'Fish swim in big groups because it’s safer.'], turtle: ['Sea turtle', 'turtle', 'Lives in shallow water, near the beach.', 'A mother turtle goes back to lay her eggs near where she hatched.'], crab: ['Crab', 'crab', 'Runs over the beach.', 'Most crabs walk sideways.'], gull: ['Seagull', 'gull', 'Flies over the sea.', 'A gull can drink salt water.'],
    dolphin: ['Dolphin', 'dolphin', 'Swim far out and they’ll come to you.', 'When a dolphin sleeps, half its brain stays awake.'], flyer: ['Flying fish', 'flyer', 'Lives far out at sea. Swim fast to see one.', 'It doesn’t really fly. It leaps out and glides.'], whale: ['Blue whale', 'whale', 'Very rare. Go far out to sea and wait.', 'The biggest animal that has ever lived.'], orca: ['Orca', 'orca', 'Hunts where the sea is cold.', 'An orca is really a dolphin, the biggest one there is.'],
    seal: ['Seal', 'seal', 'Rests on the ice.', 'A thick layer of fat keeps a seal warm in icy water.'], penguin: ['Penguin', 'penguin-front', 'Lives on the ice, with the family.', 'Penguins can’t fly, but they’re brilliant swimmers.'], nessie: ['Lake monster', 'nessie', 'It’s just an old story. Or is it?', 'People in Scotland have told stories about it for years. And you saw it!'], ...SMALL.BOOK,
  };
  const has = k => !!(A().sea?.[k] || A().wild?.[k] || A().herd?.[k]), met = () => Object.keys(ANIMALS).filter(has), moved = k => !!A().moves?.[k], egg = k => !!A().egg?.[k], places = () => Object.keys(Quest.places).filter(Quest.seen), lands = () => Object.keys(FAR).filter(k => A().lands?.[k]), friends = () => n_(A().pals), games = () => ['poo', 'food', 'walk', 'itchy', 'lily'].filter(k => A().done?.[k] || stat().games?.[{ poo: 'poo-2', food: 'food-2', walk: 'walkies-2', itchy: 'itchy-2', lily: 'lily' }[k]]).length, digs = () => Object.keys(A().done || {}).filter(k => k.startsWith('dig-')).length;
  // what you can do. name, a hint, done?, and a secret one shows no hint
  const FEATS = [
    ['Boat dog', 'Tap a boat', () => A().boat], ['Deep diver', 'Swim for a long time', () => moved('dive')], ['Like a dolphin', 'Swim very fast', () => moved('porpoise')], ['Ice skater', 'Run on ice', () => moved('skate')], ['Ice dancer', 'Keep running on ice', () => moved('pirouette')], ['Snow roll', 'Run through snow', () => moved('roll')], ['Zoomies', 'Run fast over grass', () => moved('zoomies')],
    ['Treasure', 'Dig in four places', () => digs() >= 4, digs, 4], ['Best friends', 'Make four dog friends', () => friends() >= 4, friends, 4], ['All games', 'Play every game', () => games() >= 5, games, 5], ['Round the world', 'Visit the five far lands', () => lands().length >= 5, () => lands().length, 5],
    ['Bottle post', '', () => egg('bottle')], ['Penguin parade', '', () => egg('parade')], ['Dolphin escort', '', () => egg('escort')], ['Beach gold', '', () => egg('gold')],
  ];
  const feats = () => FEATS.filter(f => f[2]()).length;
  const PARTS = [['Places', 10, () => places().length, () => n_(Quest.places)], ['Far lands', 20, () => lands().length, () => 5], ['Animals', 15, () => met().length, () => n_(ANIMALS)], ['Dog friends', 20, friends, () => 4], ['Adventures', 15, feats, () => FEATS.length], ['Games', 10, games, () => 5], ['Lessons', 5, () => n_(marks()), () => LESSONS.length], ['Tricks', 3, () => known().length, () => ALLTRICKS.length]];
  const points = () => PARTS.reduce((a, p) => a + p[1] * Math.min(p[2](), p[3]()), 0), most = () => PARTS.reduce((a, p) => a + p[1] * p[3](), 0);
  // the three of round 35 give points, but no rank costs more because of them
  const NEW = 45 + Object.keys(SMALL.BOOK).length * 15, level = p => { if (window.Level) return Level.now(); p ??= points(); let i = 0; const f = Math.min(1, (most() - NEW) * .92 / RANKS.at(-1)[1]); RANKS.forEach((r, j) => { if (p >= Math.round(r[1] * f / 5) * 5) i = j; }); const from = j => Math.round(RANKS[j][1] * f / 5) * 5, to = i + 1 < RANKS.length ? from(i + 1) : 0; return { i, n: i + 1, name: RANKS[i][0], p, from: from(i), to, next: RANKS[i + 1]?.[0], part: to ? (p - from(i)) / (to - from(i)) : 1 }; };

  /* ---------- the pictures ---------- */
  const urls = {}, url_ = (k, w, h, f) => { if (urls[k]) return urls[k]; const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), m = g.createImageData(w, h); f(m.data); g.putImageData(m, 0, 0); return urls[k] = cv.toDataURL(); }, hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  // his tag: a round piece of metal on a ring, with a paw. From the seventh rank on it has a crown of dots
  const PAW = ['...1.1...', '.1.1.1.1.', '.1.....1.', '...111...', '..11111..', '..11111..', '...1.1...'];
  function tagPic(i, z = 3) {
    const c = hex(RANKS[i][2]), mix = (a, b, f) => a.map((v, j) => Math.round(v + (b[j] - v) * f)), dark = mix(c, [40, 26, 30], .5), lite = mix(c, [255, 255, 255], .55), low = mix(c, [40, 26, 30], .22); const W = 23, H = 27;
    const u = url_('tag' + i, W, H, d => { const put = (x, y, q) => { const o = (y * W + x) * 4; d[o] = q[0]; d[o + 1] = q[1]; d[o + 2] = q[2]; d[o + 3] = 255; }; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const a = x - 11, b = y - 15.5, l = Math.hypot(a, b), k = Math.hypot(a, y - 3); if (k < 3.6 && k > 1.7) put(x, y, dark); if (l < 11.2) put(x, y, l > 10 ? dark : l > 8.6 ? (a + b < -3 ? lite : low) : a + b < -7 ? mix(c, [255, 255, 255], .22) : c); } PAW.forEach((r, y) => [...r].forEach((v, x) => { if (v === '1') { put(x + 7, y + 12, dark); } })); if (i > 5) for (let j = 0; j <= i - 6; j++) { const x = 11 + Math.round((j - (i - 6) / 2) * 4); put(x, 22, lite); put(x, 21, lite); } });
    return `<img class="sq" src="${u}" alt="" style="width:${W * z}px;height:${H * z}px">`;
  }
  function animal(k, small) {
    const a = ANIMALS[k]; if (!a[1]) return Home.tag(`${k}-stand-side`, {}, 1.5); const q = SEAPICS.all()[a[1]] || HERDPICS.all()[a[1]]; if (!q) return ''; const z = q.w > 70 ? .5 : q.w > 40 ? small ? 1 : 1.5 : small && q.w > 27 ? 1.5 : q.w > 22 || q.h > 16 ? 2 : small ? 2 : 3; return `<img class="sq" src="${url_('a-' + k, q.w, q.h, d => d.set(q.d))}" alt="" style="width:${q.w * z}px;height:${q.h * z}px">`;
  }

  /* ---------- the page ---------- */
  const bar = f => `<span class="bar" aria-hidden="true"><i style="width:${Math.max(3, Math.round(f * 100))}%"></i></span>`;
  // the card with the rank: on his page and on Learn
  const card = learn => { if (window.Level) return Level.card(learn); const l = level(); return `<${learn ? 'button data-do="rank"' : 'div'} class="card rankc"><span class="tagp">${tagPic(l.i, 3)}</span><span class="rk"><small>Rank ${l.n} of ${RANKS.length}</small><b>${l.name}</b>${bar(l.part)}<span class="mut">${l.to ? `${l.to - l.p} points to ${l.next}` : 'The highest rank of all'}</span>${learn ? '<span class="mut">Every lesson gives 5 points</span>' : ''}</span></${learn ? 'button' : 'div'}>`; };
  const head_ = (t, a, b) => `<h3 class="gh rh">${t}<span>${a} of ${b}</span></h3>`;
  let open_ = '';
  function page() {
    const secret = FEATS.filter(f => !f[1] && !f[2]()).length, cos_ = Object.keys(DISGUISE.D), got_ = cos_.filter(k => S.own.includes('body-z-' + k)), gift_ = k => !DISGUISE.D[k] || !has(k) ? '' : S.own.includes('body-z-' + k) ? ` ${N()} has the ${DISGUISE.D[k].n.toLowerCase()}.` : k === 'bee' ? ' Lie still near it to win its costume.' : ' Help it to win its costume.', say_ = k => { const a = ANIMALS[k]; return `<p class="fact" role="status">${has(k) && DISGUISE.D[k] ? Home.tag('body-z-' + k, {}, 3).replace('<img', `<img class="cos_${S.own.includes('body-z-' + k) ? '' : ' no_'}"`) : ''}${has(k) ? `<b>${a[0]}.</b> ${a[3]}${window.Mates?.likes(k) ? ` ${Mates.friend(k) ? 'You’re friends! ' : ''}Likes ${Mates.likes(k)}.` : ''}${gift_(k)}` : a[2]}</p>`; };
    return `${card()}<div class="ptsl">${PARTS.map(([n, , a, b]) => `<div><b>${Math.min(a(), b())}<small> of ${b()}</small></b><span>${n}</span></div>`).join('')}</div>
      ${window.Wild ? Wild.card() : ''}
      ${head_('Animals you met', met().length, n_(ANIMALS))}${open_ ? say_(open_) : `<p class="fact no">Tap an animal. Costumes: ${got_.length} of ${cos_.length}</p>`}${zoo()}
      ${window.Hang ? Hang.card() : ''}
      ${head_('Adventures', feats(), FEATS.length)}<div class="feats">${FEATS.filter(f => f[1] || f[2]()).map(([n, how, ok, cnt, of]) => `<div class="ft${ok() ? ' ok' : ''}"><span class="bx">${ok() ? ic('tick') : ''}</span><div><b>${n}</b><small>${ok() ? 'Done' : how}</small></div>${cnt && !ok() ? `<span class="v">${cnt()} of ${of}</span>` : ''}</div>`).join('')}${secret ? `<div class="ft sec"><span class="bx">?</span><div><b>${secret} ${secret === 1 ? 'secret' : 'secrets'}</b><small>It’s a secret! Go exploring to find it.</small></div></div>` : ''}</div>
      ${head_('Far lands', lands().length, 5)}<p class="mut">${lands().length ? lands().map(k => FAR[k]).join(', ') : 'Zoom out to see the whole world, then land somewhere new.'}</p>`;
    function zoo() { return `<div class="pals zoo">${Object.keys(ANIMALS).map(k => `<button class="${has(k) ? '' : 'q'}" data-do="animal:${k}" aria-pressed="${open_ === k}"><span>${animal(k)}</span><b>${has(k) ? ANIMALS[k][0] : '?'}</b>${window.Mates?.friend(k) ? Home.tag('em-heart-front', {}, 2).replace('<img', '<img class="fr_"') : ''}</button>`).join('')}</div>`; }
  }
  Home.ACT.animal = k => { open_ = open_ === k ? '' : k; const m = document.getElementById('main') || main, y = m.scrollTop; render(); m.scrollTop = y; };
  Home.ACT.rank = () => { open_ = ''; K.stop?.(); go('dog'); Home.things('max'); };

  /* ---------- news ---------- */
  // k: an animal, or something you did (own = 1)
  const see = () => K.gl.on ? 0 : Home.ACT.rank();   // on the planet the card only goes: he would lose his way
  function news(k, text, own) {
    const a = ANIMALS[k]; if (a && !own) note('dog', `New animal: ${a[0].toLowerCase()}`, `${a[3]} ${met().length} of ${n_(ANIMALS)} met.`, see, null, { img: animal(k, 1) }); else note('dog', { boat: 'All aboard!', plane: 'Up you go!', bottle: 'Bottle post!', parade: 'Penguin parade!', escort: 'Dolphin escort!', gold: 'Beach gold!' }[k] || k, text, see);
  }
  function secret(k, text) { if (!S.adv || egg(k)) return false; S.adv.egg = { ...A().egg, [k]: 1 }; save(); news(k, text, 1); return true; }
  function land(k) { if (!S.adv || !FAR[k] || A().lands?.[k]) return; S.adv.lands = { ...A().lands, [k]: 1 }; save(); note('dog', `New land: ${FAR[k]}`, `${lands().length} of 5 far lands.`, see); }
  let at = 3; { const was = X.tick; X.tick = dt => { const b = was?.(dt); if ((at -= dt) < 0) { at = 2.5; look_(); } return b; }; }
  function look_() {
    if (!S.adv || !S.setup || carer() || Tour_() || !document.getElementById('mini').hidden) return; if (window.Level) return Level.look(); const l = level(); if (S.adv.rank === undefined) { S.adv.rank = l.i; save(); return; } if (l.i <= S.adv.rank) return;
    S.adv.rank = l.i; stat().coins += 10; save(); note('dog', `New rank: ${l.name}`, `${N()} is rank ${l.n} now. 10 coins for you.`, see, null, { img: tagPic(l.i, 2) }); if (S.sound !== false) MiniGames.api.snd.win(); for (let i = 0; i < 10; i++) K.later(i * 90, () => K.gl.on ? Planet.G?.bit('star', (Math.random() - .5) * 40, 20, (Math.random() - .5) * 40, 30, 1) : K.bit('heartp', K.d.x + (Math.random() - .5) * 40, 20, K.d.z + 3, 18, 1.4));
  }
  return { RANKS, ANIMALS, FEATS, PARTS, points, most, level, card, page, news, secret, land, tagPic, animal, met, check: () => { at = 0; } };
})();
