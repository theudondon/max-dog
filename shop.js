// The shop (round 20): five parts at the top, each with its own shelves. One shelf is open at a time. Things for the garden and the rooms are the same as in Edit, and take you there.
const Shop = window.Shop = (() => {
  const K = Home.kit, { st } = K, ACT = Home.ACT, N = () => S.name;
  // the parts: key, name, picture, and the shelves in it. A shelf is one of data.js (SHELF), or one of Edit with a star
  const PARTS = [
    ['dog', 'Dog', () => `<img class="sq" src="${Home.max('sit')}" alt="" style="height:30px">`, [['hat', 'Hats'], ['body', 'Clothes'], ['face', 'Glasses'], ['neck', 'Collars'], ['toy', 'Toys'], ['sleep', 'Bed'], ['bed', 'Bed colour']]],
    ['home', 'Home', () => pic('i-couch'), [['fun', 'Fun things'], ['extra', 'Small things'], ['*furn', 'Furniture'], ['*room', 'Rooms'], ['rug', 'Rugs'], ['bowl', 'Bowls'], ['wall', 'Wall paint']]],
    ['garden', 'Garden', () => pic('ss-summer'), [['*land', 'Plants and more'], ['*path', 'Paths'], ['*fence', 'Fences'], ['*out', 'House colours']]],
    ['season', 'Seasons', () => pic('ss-fall'), [['season', 'Weather'], ['deco', 'Holidays']]],
    ['mine', 'Mine', () => pic('i-teddy'), []],
  ], pic = (n, z = 32) => { const r = ATLAS.r[n]; return r ? Home.tag(n, {}, Math.min(2, z / r[2], z / r[3])) : ''; };
  const now = () => { const q = S.shop ||= { p: 'dog', s: {} }; if (!PARTS.some(p => p[0] === q.p)) q.p = 'dog'; return q; }, part = () => PARTS.find(p => p[0] === now().p), shelf = () => { const L = part()[3], k = now().s[now().p]; return L.some(q => q[0] === k) ? k : L[0]?.[0]; };
  const at = (p, k) => { const q = now(); q.p = p; if (k) q.s = { ...q.s, [p]: k }; };
  const HOW = { fun: () => `He uses these by himself.`, sleep: () => 'Every bed comes after the one before it.', toy: () => 'They go in the toy basket.', '*furn': () => 'Tap one to put it in a room.', '*room': () => 'Tap one to build it on to your house.', '*land': () => 'Tap one to put it in the garden.', '*path': () => 'Tap one to draw a path.', '*fence': () => 'Tap one to draw a fence.', '*out': () => 'The colours of your house from outside.', season: () => 'It changes everything outside.', deco: () => 'For the house, the garden and the whole map. Free on the day itself.' };
  const stuff = k => Edit.stuff(k.slice(1)).map(([t, n, name, img, p, left, on_]) => `<button class="tile${on_ ? ' on' : ''}" data-do="shopedit:${t}:${n}" aria-label="${name}, ${on_ ? 'in use' : p ? p + ' coins' : 'yours'}"><span class="p">${img}</span><span>${name}</span><em>${on_ ? 'In use' : left ? `${left} left` : p ? p + Home.coin() : 'Yours'}</em></button>`).join('');
  // the big cards: a season, or a holiday with four of its things
  const card = (kind, [k, name, cost]) => {
    const own = S.own.includes(kind + '-' + k), day = kind === 'deco' && Season.today() === k, on_ = kind === 'deco' ? day ? !!Season.free() : S.use.deco === k : (S.use.season || 'summer') === k, sel = st.tr && st.tr[0] === kind && st.tr[1] === k, D_ = kind === 'deco' && Season.DAYS[k];
    return `<button class="tile big_${sel ? ' sel' : on_ ? ' on' : ''} t-${k}" data-do="pick:${kind}:${k}" aria-label="${name}, ${on_ ? 'on now' : own ? 'yours' : cost + ' coins'}"><span class="p">${kind === 'deco' ? D_.show.map(n => Home.tag(n, {}, Math.min(1.5, 54 / ATLAS.r[n][3]))).join('') : Home.tag('ss-' + k, {}, 1)}</span><span class="n_"><b>${name}</b>${D_ ? `<small>${day ? 'Free today' : `Free on ${D_.on}`}</small>` : ''}</span><em>${on_ && !(day && !own) ? 'On' : own ? 'Yours' : cost + Home.coin()}</em></button>`;
  };
  const tiles = k => k[0] === '*' ? `<div class="tiles">${stuff(k)}</div>` : ['season', 'deco'].includes(k) ? `<div class="${k === 'season' ? 'tiles' : 'cards_'}">${SHELF.find(q => q[0] === k)[2].map(q => card(k, q)).join('')}</div>${k === 'deco' && Season.today() ? `<button class="two" data-do="decoff" style="margin-top:12px">${Season.free() ? 'Put today’s decorations away' : 'Put today’s decorations up'}</button>` : ''}` : `<div class="tiles">${SHELF.find(q => q[0] === k)[2].filter(q => !(k === 'toy' && q[0] === 'pink')).map(q => Home.tile(k, q)).join('')}</div>`;   // the pink ball is a present: it is not in the shop
  // presents: things you cannot buy. You see where they come from until you have them
  const gifts = () => S.own.includes('toy-pink') ? '' : `<h3>A present to find</h3><div class="tiles"><div class="tile shut" aria-label="Pink tennis ball. ${Goals.where('toy-pink')}"><span class="p">${Home.tag('t-pink', {}, 4)}</span><span>Pink tennis ball</span><em>From Bella</em></div></div><p class="mut">${Goals.where('toy-pink')}.</p>`;
  const mine = () => gifts() + SHELF.map(([kind, name, L]) => { const M = L.filter(q => S.own.includes(kind + '-' + q[0])); return M.length && !(kind === 'season' && M.length < 2) ? `<h3>${name}</h3><div class="${kind === 'deco' ? 'cards_' : 'tiles'}">${M.map(q => ['season', 'deco'].includes(kind) ? card(kind, q) : Home.tile(kind, q)).join('')}</div>` : ''; }).join('');
  let seen = ''; function draw() {
    const [p, , , L] = part(), k = shelf(), old = main.querySelector('.chips_')?.scrollLeft || 0, was = main.scrollTop, same = seen === p + k; main.innerHTML = `<div class="stick_"><div class="parts" role="group" aria-label="Parts of the shop">${PARTS.map(([q, n, i]) => `<button data-do="shop_:${q}" aria-pressed="${q === p}"><span>${i()}</span>${n}</button>`).join('')}</div>${L.length ? `<div class="chips_" role="group" aria-label="Shelves">${L.map(([q, n]) => `<button data-do="shop_:${p}:${q}" aria-pressed="${q === k}">${n}</button>`).join('')}</div>` : ''}</div><div class="pad shop_" style="padding-bottom:93px">${p === 'mine' ? mine() : `${HOW[k] ? `<p class="mut">${HOW[k]()}</p>` : ''}${tiles(k)}`}</div>`;
    const c = main.querySelector('.chips_'); if (c) { c.scrollLeft = old; const b = c.querySelector('[aria-pressed=true]'); if (!same || !c.scrollLeft && old) { if (b.offsetLeft < c.scrollLeft + 6 || b.offsetLeft + b.offsetWidth > c.scrollLeft + c.clientWidth - 6) c.scrollLeft = b.offsetLeft - (c.clientWidth - b.offsetWidth) / 2; } } main.scrollTop = same ? was : 0; seen = p + k;
  }
  // the bar at the bottom. A season and a holiday can be looked at first
  const bar = () => { const q = st.tr, h = Home.buyBar(); return q && ['season', 'deco'].includes(q[0]) ? h.replace('<button', `<button class="no" data-do="tryout">Look round</button><button`) : h; };
  ACT.shop_ = (p, k) => { at(p, k); st.tr = st.said = null; save(); render(); K.draw(); };
  ACT.shopedit = (t, k, a) => { st.tr = st.said = null; go('dog'); Edit.open(); if (!Edit.on) return K.say('You can build when he is at home', 2600); if (t === 'out') { ACT.ed('out'); if (Edit.stuff('out').some(q => q[1] === k + ':' + (a || '') && !q[4])) ACT.ed('outside', k, a || ''); } else Edit.buy(t, k); };
  { const was = ACT.pick; ACT.pick = (kind, k) => { if (kind === 'deco' && S.own.includes('deco-' + k) && Season.today() === k) return ACT.decoff(); was(kind, k); K.suit(); K.dirty(); }; }
  Season.start();
  return { at, draw, bar, PARTS };
})();
