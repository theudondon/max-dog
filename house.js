// Round 45, 29 Dec (note): the dog house has a page like the others. The dog and the shop stand on it together, there is no card over the game any more. Swipe up in the game and it comes; swipe sideways and the next page comes (menu.js).
// The app still calls this page 'things'. S.shelf says where it opens: 'max' at the top, 'shop' at the shop.

/* ---------- which kind of dog: one list for every page that asks. A to Z out of BREED, with a search ---------- */
const Kinds = window.Kinds = (() => {
  const LENS = '<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M10.500 4a6.500 6.500 0 1 0 0 13 6.500 6.500 0 0 0 0-13zM15.500 15.500 20.500 20.500"/></svg>', out = b => b.min >= 120 ? 'More than 2 hours outside a day' : b.min <= 30 ? 'About 30 minutes outside a day' : 'Up to 1 hour outside a day';
  const list = () => Object.entries(BREED).sort((a, b) => (a[0] === 'tan') - (b[0] === 'tan') || a[1].name.localeCompare(b[1].name)); let jump = 0;
  // o: { dog, coat, walk: say how much he walks, grow: the same for a puppy, other: the button "Another kind" and if it is chosen, more: html under the choice }
  const big = b => `When he’s big: ${b.min >= 120 ? '2 hours or more' : b.min <= 30 ? 'about 30 minutes' : 'up to 1 hour'} outside a day`, html = o => { const b = breed(o.dog), c = coat(b, o.coat).id, L = list(), head = (k, q) => Home.head(k, q) || '';
    return `<div class="kt5"><span>${head(o.dog, o.coat)}</span><div><b>${o.other ? 'Another kind' : b.name}</b><small>${o.other ? 'In the game he looks like this' : o.grow ? big(b) : o.walk ? out(b) : coat(b, o.coat)[0]}</small></div></div>${o.more || ''}${Object.keys(b.coats).length < 2 ? '' : `<h2>His colour</h2><div class="co5" role="radiogroup" aria-label="His colour">${Object.entries(b.coats).map(([k, q]) => `<button role="radio" aria-checked="${k === c}" data-coat="${k}">${head(o.dog, k)}${q[0]}</button>`).join('')}</div>`}
      <h2>All dogs, A to Z</h2><label class="sr5">${LENS}<input id="k-find" type="search" placeholder="Search ${L.length} dogs" aria-label="Search for a kind of dog" autocomplete="off" autocorrect="off" spellcheck="false" enterkeyhint="done"></label><div class="dg5 all5" role="radiogroup" aria-label="Kind of dog">${L.map(([k, q]) => `<button role="radio" aria-checked="${!o.other && k === b.id}" data-kind="${k}" data-n="${esc(q.name.toLowerCase())}">${head(k, k === o.dog ? o.coat : '')}<span>${q.name}</span></button>`).join('')}</div><p class="mut sm" id="k-none" hidden>No dog with that name. Pick the one that looks most like ${o.other !== undefined ? 'yours, or “Another kind”' : 'him'}.</p>${o.other !== undefined ? `<div class="dg5"><button role="radio" aria-checked="${!!o.other}" data-kind="other" style="grid-column:1/-1;min-height:54px;justify-content:center"><span>Another kind</span></button></div>` : ''}`; };
  // after the page is written. You picked one lower down: up to him, so you see him and his colours
  const plain = s => s.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '');
  const bind = () => { const e = $('k-find'); if (!e) return; const B = [...Full.root.querySelectorAll('[data-n][data-kind]')]; e.oninput = () => { const q = plain(e.value).split(' ').filter(Boolean); let n = 0; for (const b of B) { const ok = q.every(w => plain(b.dataset.n).split(' ').some(x => x.startsWith(w)) || w.length > 2 && plain(b.dataset.n).includes(w)); b.hidden = !ok; n += ok; } $('k-none').hidden = n > 0; }; e.onfocus = () => setTimeout(() => { const m = Full.root; if (e.isConnected) m.scrollTop += e.getBoundingClientRect().top - m.getBoundingClientRect().top - 12; }, 60); e.onkeydown = k => { if (k.key === 'Enter') e.blur(); };
    if (jump) { jump = 0; const t = Full.root.querySelector('.kt5'); setTimeout(() => { const m = Full.root; if (t.isConnected) m.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top - m.getBoundingClientRect().top + m.scrollTop - 12), behavior: Home.kit.calm.matches || S.calm ? 'auto' : 'smooth' }); }, 0); } };
  document.addEventListener('click', e => { if (e.target.closest?.('#full [data-kind]')) jump = 1; }, true);
  return { html, bind, list };
})();

const House = window.House = (() => {
  const K = Home.kit, { st } = K, ACT = Home.ACT, N = () => esc(S.name), WEAR = ['hat', 'body', 'face', 'neck'], ROOM = ['rug', 'bowl', 'sleep', 'extra', 'bed', 'wall', 'season', 'deco']; let landed = false, last = '';
  const dog = z => { const q = ATLAS.r['w-sit-front3']; return `<img class="sq" data-dog5 src="${Home.max('sit')}" alt="" style="width:${q[2] * z}px;height:${q[3] * z}px">`; };
  const row = (a, b, attr, right = '') => `<button class="r5" ${attr}><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${right ? `<em>${right}</em>` : ''}${Full.GO}</button>`;
  // three strengths, each with its own level. A full bar unlocks the next thing: [name, one level is this much, what counts, what to do, the things]
  const POW = [
    ['Strength', 50000, 'steps', 'Walk to get stronger.', 'r', [['t-rope', 'Rope'], ['t-disc', 'Flying disc'], ['hat-cap', 'Cap'], ['hat-cowboy', 'Cowboy hat'], ['face-ski', 'Ski goggles']]],
    ['Smarts', 4, 'lessons', 'Do lessons to get smarter.', 'b', [['face-round', 'Glasses'], ['t-book', 'Book'], ['face-star', 'Star glasses'], ['hat-tophat', 'Top hat'], ['hat-wizard', 'Wizard hat']]],
    ['Trust', 40, 'jobs on time', 'Do every job and he trusts you.', 'y', [['neck-silver', 'Silver chain'], ['neck-gold', 'Gold collar'], ['neck-rainbow', 'Rainbow collar'], ['neck-goldchain', 'Gold chain'], ['hat-crown', 'Crown']]]
  ];
  // they are won here and nowhere else: not for sale, and never out of a present
  { const toys = SHELF.find(q => q[0] === 'toy')[2]; if (!toys.some(q => q[0] === 'book')) toys.push(['book', 'Book', null]); }
  const id_ = q => q.replace(/^t-/, 'toy-'), VAL = [q => q.all, q => q.les, q => q.cons]; for (const P of POW) for (const [q] of P[5]) { const [k, n] = id_(q).split('-'); SHELF.find(s => s[0] === k)[2].find(s => s[0] === n)[2] = null; }
  const where = id => { for (const P of POW) { const i = P[5].findIndex(q => id_(q[0]) === id); if (i >= 0) return `Get ${P[0]} to level ${i + 2}`; } return ''; };
  // a full bar gives its thing. The first time in an old save all of them come at once, with one message
  function prizes() {
    if (!S.setup || !S.adv || carer() || test() && !kidView()) return; const v = Pages.nums(who()), N_ = POW.flatMap((P, i) => P[5].slice(0, pow(P, VAL[i](v)).won)).filter(q => !S.own.includes(id_(q[0]))); if (!N_.length) return;
    S.own = [...S.own, ...N_.map(q => id_(q[0]))]; save(); note('star', N_.length > 1 ? `${N_.length} new prizes for ${S.name}` : `New prize: ${N_[0][1].toLowerCase()}`, N_.length > 1 ? 'He walked, learned and was cared for. They are in the shop, under Owned.' : `${where(id_(N_[0][0])).replace(/^Get (\w+) to/, '$1 is now')}. It is in the shop, under Owned.`, () => { S.shelf = 'shop'; Shop.at('mine'); go('things'); }, null, { img: Home.tag(N_[0][0], {}, Math.min(3, 48 / ATLAS.r[N_[0][0]][2])) });
  }
  setInterval(() => { try { prizes(); } catch (e) { console.error(e); } }, 2500);
  const pow = (P, v) => { const won = Math.min(P[5].length, Math.floor(v / P[1])), full = won === P[5].length; return { n: won + 1, won, part: full ? 1 : v / P[1] - won, left: full ? 0 : P[1] * (won + 1) - v, next: P[5][won] }; };
  const hp = (f, c, n = 10) => `<span class="hp5 ${c}" aria-hidden="true">${Array.from({ length: n }, (_, i) => { const w = Math.round(Math.max(0, Math.min(1, f * 10 - i)) * 100); return `<u class="${i > 9 ? 'xt' : ''}">${w ? `<i style="width:${w}%"></i>` : ''}</u>`; }).join('')}</span>`;
  const slot = (q, on) => { const a = ATLAS.r[q[0]], z = Math.min(30 / a[2], 30 / a[3], 2); return `<span class="sl_5${on ? ' on' : ''}">${Home.tag(q[0], {}, z)}</span>`; };
  /* ---------- the one card on top of Home, Today and Learn: him, on the screen of an old handheld game ----------
     The same card, the same place and the same words on all three pages. Only what is lit changes: Home all three strengths, Today Strength and Trust, Learn Smarts. Open, everything is lit.
     The grey frame is the edge of the card; the button, the open part and the settings are on the screen too. Colours: .cd5 in pages.css. Which page has it open: Pages.OP.card */
  const big = x => Math.round(x).toLocaleString('en-GB'), days_ = x => `${big(x)} ${x === 1 ? 'day' : 'days'}`, LIT = { things: [0, 2, 1], today: [0, 2], learn: [1] }, flame = h => `<img class="sq" src="${Skin.art('fire')}" alt="" style="width:${(h * 15 / 17).toFixed(1)}px;height:${h}px">`;
  // one strength, shut: its level, how far it is to the next one, what there is today, and the streak you are on
  function power(i, q, k, lit) {
    const P = POW[i], w = pow(P, VAL[i](q)), run = [q.R.now, q.learn, q.jobs][i], say = [`${big(q.today)}/${big(Pages.PROM)} steps`, `${q.les} of ${LESSONS.length} lessons`, Days.jobsLine(k)][i];
    return `<div class="pw_5${lit ? '' : ' dim'}" data-power="${P[0]}"><p class="pt_5"><span>${P[0]}</span><span>Lv ${w.n}</span></p>${hp(w.part, 'm')}<p class="pn_5"><span>${say}</span>${run ? `<b role="img" aria-label="${days_(run)} in a row">${flame(17)}${big(run)}</b>` : ''}</p></div>`;
  }
  // one strength, open: what to do, what it unlocks, and the numbers that belong to it
  function powerMore(i, q) {
    const P = POW[i], w = pow(P, VAL[i](q)), own = [[['All steps', big(q.all)], ['Distance', q.km + ' km'], ['Highest day', big(q.top)], ['In a row', days_(q.R.now)], ['Best run', days_(q.R.best)]], [['Lessons', `${q.les}/${LESSONS.length}`], ['Cups', `${q.cups}/${TOPICS.length}`], ['In a row', days_(q.learn)], ['Best run', days_(q.lbest)]], [['Jobs on time', big(q.cons)], ['Full days', big(q.full)], ['In a row', days_(q.jobs)], ['Best run', days_(q.jbest)]]][i];
    return `<h3>${P[0]}<em>Lv ${w.n}</em></h3><p>${P[3]}</p><div class="prz5">${P[5].map((x, j) => slot(x, j < w.won)).join('')}</div>${w.next ? `<p class="nx5"><b>Next: ${w.next[1].toLowerCase()}</b> ${big(w.left)} more ${w.left === 1 ? P[2].replace(/s( |$)/, '$1') : P[2]}</p>` : '<p class="nx5"><b>All unlocked</b></p>'}${own.map(x => Pages.gs(...x)).join('')}`;
  }
  // the open part: the three strengths, the level, and the ways to more
  function all(k, q, v) {
    const kid = test(), sc = kid ? score() : null, need = kid ? Plan.need().length : 0, own = parent() && !kid;
    return `${[0, 2, 1].map(i => powerMore(i, q)).join('')}${v ? `<h3>Level<em>${v.n}</em></h3>${Pages.gs('Next level', big(v.to - v.p) + ' points')}${Pages.gs('Streak points', big(q.streak))}<p>Streak points are your longest runs of walking, jobs and lessons, added up.</p>` : ''}
      ${kid ? `<h3>Trial<em>${sc === null ? '–' : sc + '%'}</em></h3><p>To pass you need ${Plan.get().mark}%${need ? `, and ${need === 1 ? 'the thing' : `all ${need} things`} found out` : ''}.</p>${kidView() ? `<div class="fd_5">${Find.part()}</div>` : ''}` : ''}
      <div class="ln_5"><button data-do="aim">Your promise${Full.GO}</button>${own ? `<button data-go="oweek">Your last week${Full.GO}</button>` : ''}${window.Find ? `<button data-full="${kid ? 'max6' : 'details'}">Everything about ${N()}${Full.GO}</button>` : ''}</div>`;
  }
  // tab: the page it stands on
  function card(tab) {
    const k = test() ? 'kid' : who(), q = Pages.nums(k), v = window.Level && S.adv ? Level.now() : null, on_ = Pages.OP.card === tab, gear = on_ && Pages.OP.gear, open_ = on_ && !gear, lit = on_ ? LIT.things : LIT[tab], him = `<span class="hm_5">${dog(4)}</span>`;
    return `<div class="cd5" data-dog="${tab}"><div class="sc_5"><div class="fc_5" data-face><div class="hd__"><span>${v ? `<b>LEVEL ${v.n}</b><i>${v.name}</i>` : `<b>${N()}</b>`}</span><button class="ge_5" data-gear aria-expanded="${!!gear}" aria-label="Settings">${Pages.GEAR}</button></div>
      <div class="bd_5"><div class="ps_5">${[0, 2, 1].map(i => power(i, q, k, lit.includes(i))).join('')}</div>${canShop() ? `<button class="dg__" data-own5 aria-label="${N()}. See what he is wearing">${him}</button>` : him}</div>
      <button class="mr_5" data-card aria-expanded="${open_}">${open_ ? 'Show less' : 'All stats'}<i aria-hidden="true"></i></button></div>${on_ ? `<div class="gx5">${gear ? Pages.quick() : all(k, q, v)}</div>` : ''}</div></div>`;
  }
  // open, close, or change to the settings. Only the card is written again, so nothing else on the page moves
  function flip(tab, gear = 0) {
    const w = main.querySelector('.cw5'), O = Pages.OP, a = w.offsetHeight, shut = O.card === tab && !!O.gear === !!gear; O.card = shut ? '' : tab; O.gear = shut ? 0 : gear; w.innerHTML = card(tab); bindCard(tab); w.querySelector(gear ? '[data-gear]' : '[data-card]').focus({ preventScroll: true });
    if (!S.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches) w.animate([{ height: a + 'px', overflow: 'hidden' }, { height: w.offsetHeight + 'px', overflow: 'hidden' }], { duration: 240, easing: 'ease-out' });
  }
  // a tap anywhere on the shut part opens it
  function bindCard(tab) {
    const w = main.querySelector('.cw5'); if (!w) return; w.querySelector('[data-face]').addEventListener('click', e => { if (!e.target.closest('button:not([data-card])')) flip(tab); });
    on('[data-gear]', () => flip(tab, 1), w); on('[data-own5]', () => { if (tab === 'things') return wearing(); Shop.at('mine'); S.shelf = 'shop'; go('things'); }, w); on('[data-full]', b => Full.open(b.dataset.full), w); on('[data-allset]', () => Pages.settings(), w); Pages.links([w]); if (Pages.OP.gear) bindSet();
  }
  // a tap on him: down to the shop, to what he is wearing
  function wearing() { Shop.at('mine'); st.tr = st.said = null; last = ''; Shop.draw(); bar(); main.scrollTo({ top: top_(), behavior: S.calm || K.calm.matches ? 'auto' : 'smooth' }); }
  function draw() {
    if (S.shelf === 'mine') { S.shelf = 'shop'; Shop.at('mine'); } if (S.shelf !== 'shop' || !canShop()) S.shelf = 'max';
    main.innerHTML = `<div class="p5 hs5"><div class="nm5"><h1>${N()}</h1><b class="mny5" aria-label="${stat().coins} coins">${stat().coins}${Home.coin(2)}</b></div>
      <div class="cw5">${card('things')}</div>
      ${window.Level && S.adv ? (([a, b]) => `<section class="ac5"><div class="jh5"><h2>Achievements</h2><em>${a} of ${b}</em></div>${Level.wall()}</section>`)(Level.have()) : ''}
      ${canShop() ? `<section class="sh5" id="f-shop"><div class="jh5"><h2>Shop</h2><b class="mny5" aria-hidden="true">${stat().coins}${Home.coin(2)}</b></div><div id="shopin"></div></section>` : ''}</div>`;
    bindCard('things'); if (canShop()) Shop.draw(); bar();
  }
  // the bar at the bottom: what you try on, on him, so you also see it when you are far down in the shop
  function bar() {
    const e = $('buybar'), q = st.tr; let h = canShop() ? Shop.bar() : ''; if (q && WEAR.includes(q[0]) || h && !q && WEAR.includes(last)) h = `<i class="try5">${dog(2)}</i>` + h; else if (h && !q && ROOM.includes(last) && !/<button/.test(h)) h += '<button class="yes" data-do="seeit">See it</button>'; e.innerHTML = h; e.hidden = !h; e.classList.add('buy5');
  }
  // called by the menu when the page stands. The shop comes up when something asked for the shop
  function land() { if (S.tab !== 'things') { if (landed) { window.Found?.done(); Level.left(); } landed = false; $('buybar').hidden = true; return; } if (landed) return; landed = true; const y = S.shelf === 'shop', _ = window.Found?.look(); Level.fresh(); if (y) Pages.OP.things = 'shop'; draw(); if (y) { toShop(); S.shelf = 'max'; } }
  const top_ = () => { const e = $('f-shop'); return e ? e.getBoundingClientRect().top - main.getBoundingClientRect().top + main.scrollTop - 12 : 0; };
  function toShop() { main.scrollTop = top_(); }
  const leave = () => { st.tr = st.said = null; last = ''; Home.suit(); };
  Home.X.house = () => { S.shelf = 'max'; }; if (S.tab !== 'things') S.shelf = 'max';   // a save from before opened this page at the shop
  ACT.seeit = () => { leave(); go('dog'); };
  { const was = ACT.pick; ACT.pick = (kind, k) => { last = kind; was(kind, k); }; }
  // what he wears comes off right there, in Owned
  ACT.undress = k => { st.tr = st.said = null; last = ''; S.use = { ...S.use, [k]: k === 'neck' ? 'red' : '' }; save(); Home.suit(); render(); K.draw(); };
  // something for the house: the page goes down, and there it is
  { const was = ACT.buy; ACT.buy = () => { const q = st.tr; was(); if (q && !st.tr && ROOM.includes(q[0]) && S.tab === 'things') { const w = q[2]; leave(); go('dog'); K.say(`${w} is yours`, 2600); } }; }
  { const was = ACT.shop_; ACT.shop_ = (p, k) => { last = ''; was(p, k); const y = top_(); if (main.scrollTop > y) main.scrollTop = y + 12; }; }
  // the colour of what he wears: the game stands still behind a page, so he is dressed again here
  let hue = ''; setInterval(() => { if (S.tab !== 'things' || $('wearw')?.hidden !== false) return; Home.suit(); const u = Home.max('sit'); if (u !== hue) { hue = u; document.querySelectorAll('[data-dog5]').forEach(e => { e.src = u; }); } }, 160);

  // his kind and his colour
  let d = null; Full.P.looks = () => { d ??= { dog: S.dog, coat: S.coat, name: S.name }; return { html: `${Full.h1('Dog and colour')}${Full.field('l-name', 'His name', d.name, 'maxlength="12"')}<div style="height:21px"></div>${Kinds.html(d)}`, foot: [['Save', () => { S.name = d.name.trim() || APP.dog; S.dog = d.dog; S.coat = d.coat; PUP = null; S.kindname = d.dog === was_ ? S.kindname : ''; d = null; save(); Full.back(); Home.suit(); render(); Room.mood(); }]], back: () => { d = null; Full.back(); }, go: () => { Full.say('#l-name', (_, v) => { d.name = v; }); on('[data-kind]', b => { d.dog = b.dataset.kind; d.coat = Object.keys(breed(d.dog).coats)[0]; Full.draw(1); }, Full.root); on('[data-coat]', b => { d.coat = b.dataset.coat; Full.draw(1); }, Full.root); Kinds.bind(); } }; }; let was_ = S.dog; { const o = Full.P.looks; Full.P.looks = () => { if (!d) was_ = S.dog; return o(); }; }
  return { where, POW, card, bindCard, hp, prizes, draw, land, leave, shelf: () => $('shopin') || main };
})();
TABS.things = ['max', 24, 26, S.name, () => House.draw()];
