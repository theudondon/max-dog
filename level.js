// Round 45, note 29 Dec 2026: one level for everything. Real life counts most, one lesson counts as much as one job, and the game counts a little: every new thing, and more when a whole set is found.
// Everything is counted from what is saved anyway. Saved here is only stat().lv = { b: points an old save keeps so his rank never goes down, n: the last level that was told }.
// The dog tags of rank.js are the names of the levels. rank.js asks here: Rank.level(), Rank.card(), and the news of a new level.
const Level = window.Level = (() => {
  const JOB = 10, LATE = 5, LESSON = 10, THING = 1, SET = 10, COIN = 10;
  const at = n => 30 * (n - 1) + 10 * (n - 1) * (n - 2), TAG = [1, 2, 4, 6, 8, 10, 13, 16, 20, 25];   // points to be on level n. From which level each tag is his
  const A = () => S.adv || {}, N = () => esc(S.name), me_ = () => test() ? 'kid' : who(), cap = s => s[0].toUpperCase() + s.slice(1);
  // a picture, made to fit a square of z points
  const fit = (html, z = 44) => { const w = +(/width:([\d.]+)px/.exec(html) || [])[1], h = +(/height:([\d.]+)px/.exec(html) || [])[1]; if (!w || !h) return html; const f = Math.min(z / w, z / h, 1); return html.replace(/width:[\d.]+px/, `width:${(w * f).toFixed(1)}px`).replace(/height:[\d.]+px/, `height:${(h * f).toFixed(1)}px`); };
  const tag = n => { const q = ATLAS.r[n]; return q ? fit(Home.tag(n, {}, Math.max(1, Math.min(3, Math.floor(88 / Math.max(q[2], q[3])) / 2)))) : ''; }, sea = n => { const q = SEAPICS.all()[n]; return q ? tag('sea-' + n) || fit(Rank.animal(n.split('-')[0], 1)) : ''; };
  const card_ = p => { try { return fit(Hang.thumb(p, 2), 63); } catch { return ''; } };   // a place is its postcard
  const FARS = { mountains: 'Mountains', snow: 'Snow', beach: 'Beach', islands: 'Islands', rocks: 'Red rocks' };
  // the animals by where they live. One that is not named here (a new one) goes to the last group
  const LIVE = [['On the farm', ['cow', 'sheep', 'hen']], ['Forest, meadow and lake', ['fox', 'deer', 'otter', 'squirrel', 'hedgehog', 'frog', 'fish', 'nessie']], ['In the garden and the town', ['robin', 'bee', 'cat']], ['In the sea', ['turtle', 'crab', 'gull', 'dolphin', 'flyer', 'whale']], ['In the snow', ['seal', 'penguin', 'orca', 'hare', 'reindeer']], ['Mountains, red rocks and islands', ['goat', 'marmot', 'camel', 'meerkat', 'tortoise', 'parrot']]];
  // all dog friends there are (wild.js), so a new one shows by itself
  const DOG8 = { sunny: 'gold', scout: 'bg', poppy: 'po', biscuit: 'cs', noodle: 'ds', hazel: 'bh', captain: 'nf', frost: 'hk' };
  const PLAY = [['poo-2', 'm-poo', 'Poo patrol'], ['walkies-2', 'm-squirrel', 'Squirrel'], ['food-2', 'm-candy', 'Drop it!'], ['itchy-2', 'm-tick', 'Itchy!'], ['lily', 'm-lily', 'Lily pads'], ['dolphin', 'm-dolphin', 'Dolphin chase'], ...(RACES ? [['race', 'm-pirate', 'Boat race']] : []), ['park', 'm-dogs', 'Catch Bella']];
  const DID = { 'Boat dog': 'm-pirate', 'Deep diver': 'face-snork', 'Like a dolphin': 'm-dolphin', 'Ice skater': 'snowpaw', 'Ice dancer': 'hat-crown', 'Snow roll': 'hat-beanie', Zoomies: 't-disc', Treasure: 't-bone', 'Best friends': 'm-dogs', 'All games': 't-star', 'Round the world': 'wallmap', 'Bottle post': 't-letter', 'Penguin parade': 'body-z-penguin', 'Dolphin escort': 'hat-dolphin', 'Beach gold': 'm-coin' };
  // all the sets: [id, the heading it stands under, name, things: { k, n: name, on, say, pic() }]
  function sets(k = who()) {
    const s = stat(k), L = [], a_ = Rank.ANIMALS, met = Rank.met(), rest = Object.keys(a_).filter(q => !LIVE.some(l => l[1].includes(q)));
    L.push(['p', 'Places', '', Object.entries(Quest.places).map(([q, p]) => ({ k: q, n: p.n, on: q === 'garden' || !!Quest.seen(q), say: 'Walk there to unlock it.', pic: () => card_('p-' + q) }))]);
    L.push(['l', 'Far lands', '', Object.entries(FARS).map(([q, n]) => ({ k: q, n, on: !!A().lands?.[q], say: 'Zoom out until you see the whole world. Then come down there.', pic: () => card_('p-' + q) }))]);
    LIVE.forEach(([n, l], i) => { const all = [...l, ...(i === LIVE.length - 1 ? rest : [])].filter(q => a_[q]); if (all.length) L.push(['a' + i, 'Animals', n, all.map(q => ({ k: q, n: a_[q][0], on: met.includes(q), say: a_[q][2], yes: a_[q][3], pic: () => fit(Rank.animal(q, 1)) }))]); });
    const P = window.Wild?.PALS || {}, pre = q => P[q]?.pre || DOG8[q] + '-'; L.push(['d', 'Dog friends', '', Object.keys({ ...DOG8, ...P }).map(q => ({ k: q, n: P[q]?.n || cap(q), on: !!A().pals?.[q], say: 'Find this dog outside and play together.', pic: () => tag(pre(q) + 'sit-front3') || tag(pre(q) + 'sit-side') }))]);
    L.push(['m', 'Games', '', PLAY.map(([q, i, n]) => ({ k: q, n, on: !!(s.games?.[q] || (q === 'race' ? A().race?.n : q === 'park' ? A().done?.bella : 0)), say: 'Play it once.', pic: () => tag(i), of: Goals.L[q] ? Goals.L[q].map((_, j) => !!s.goals?.[q + ':' + j]) : null }))]);
    for (const id in Goals.L) L.push(['g' + id, '', '', Goals.L[id].map((g, i) => ({ k: String(i), n: g.w, on: !!s.goals?.[id + ':' + i] }))]);
    L.push(['c', 'Costumes', '', Object.keys(DISGUISE.D).map(q => ({ k: q, n: DISGUISE.D[q].n, on: S.own.includes('body-z-' + q), say: Goals.where('body-z-' + q) + '.', pic: () => tag('body-z-' + q) }))]);
    L.push(['t', 'Tricks', '', ALLTRICKS.map(q => ({ k: q, n: TRICKS[q][0], on: !!S.trk?.L?.includes(q), say: 'Come back every day for a new one.', pic: () => `<img class="sq" src="${pic(S.dog, TRICKS[q][2])}" alt="" style="height:44px;width:52px;object-fit:contain">` }))]);
    L.push(['x', 'Adventures', '', Rank.FEATS.map((f, i) => ({ k: String(i), n: f[1] || f[2]() ? f[0] : 'A secret', on: !!f[2](), say: f[1] || 'It’s a secret! Go exploring to find it.', hid: !f[1] && !f[2](), pic: () => tag(DID[f[0]] || 't-star') }))]);
    return L;
  }
  function parts(k = who()) {
    const s = stat(k), M = k === 'kid' ? S.kidLearn : S.learn, L = sets(k), cups = TOPICS.filter(q => wonSubject(M, q[3])).length, real = Math.max(0, s.on * JOB + (s.all - s.on) * LATE), learn = Object.keys(M || {}).length * LESSON + cups * SET;
    return { real, learn, game: L.reduce((a, q) => a + q[3].filter(v => v.on).length * THING + (q[3].every(v => v.on) ? SET : 0), 0), L };
  }
  function now(k = who()) {
    const P = parts(k), raw = P.real + P.learn + P.game, s = stat(k), had = !!s.lv; if (!s.lv && S.setup) { const r = k === me_() ? S.adv?.rank || 0 : 0; s.lv = { b: Math.max(0, at(TAG[r]) - raw), n: 0 }; s.lv.n = num(raw + s.lv.b); }
    if (window.Lessons9 && S.setup) Lessons9.keep(k, k === 'kid' ? S.kidLearn : S.learn, had ? s.lv : null); const p = raw + (s.lv?.b || 0), n = num(p), i = TAG.filter(t => t <= n).length - 1; return { i, n, name: Rank.RANKS[i][0], p, from: at(n), to: at(n + 1), next: `level ${n + 1}`, part: (p - at(n)) / (at(n + 1) - at(n)), P };
  }
  function num(p) { let n = 1; while (p >= at(n + 1)) n++; return n; }
  const big = v => v.toLocaleString('en-GB'), bar = f => `<span class="b5" aria-hidden="true"><i style="width:${Math.max(2, f * 100).toFixed(1)}%"></i></span>`;
  // on Profile: the level, and where the points come from
  function top(k) {
    const l = now(k), nx = TAG[l.i + 1]; return `<section class="lv5"><div class="lt5">${Rank.tagPic(l.i, 3)}<span><h2>Level ${l.n}</h2><p>${l.name}</p></span></div>${bar(l.part)}<p class="sm">${big(l.to - l.p)} points to level ${l.n + 1}.${nx ? ` ${N()} is a ${Rank.RANKS[l.i + 1][0]} from level ${nx}.` : ''}</p>
      <div class="lp5">${[['Real life', l.P.real, `${JOB} for a job on time`], ['Learning', l.P.learn, `${LESSON} for a lesson`], ['The game', l.P.game, `${THING} for a new thing`]].map(q => `<div><b>${big(q[1])}</b><span>${q[0]}</span><small>${q[2]}</small></div>`).join('')}</div></section>`;
  }
  // on Learn
  const card = learn => { const l = now(); return `<${learn ? 'button data-do="rank"' : 'div'} class="card rankc"><span class="tagp">${Rank.tagPic(l.i, 3)}</span><span class="rk"><small>${l.name}</small><b>Level ${l.n}</b><span class="bar" aria-hidden="true"><i style="width:${Math.max(3, Math.round(l.part * 100))}%"></i></span><span class="mut">${big(l.to - l.p)} points to level ${l.n + 1}</span>${learn ? `<span class="mut">Every lesson gives ${LESSON} points</span>` : ''}</span></${learn ? 'button' : 'div'}>`; };
  // the icons: in colour when he has it, grey until then. A tap says what it is, and how to find it
  let open_ = '';
  function icons(k = who()) {
    const L = sets(k).filter(q => q[1]), heads = [...new Set(L.map(q => q[1]))];
    return heads.map(h => { const G = L.filter(q => q[1] === h), all = G.flatMap(q => q[3]), hit = G.flatMap(q => q[3].map(v => [q[0] + '-' + v.k, v])).find(v => v[0] === open_);
      const cell = (q, v) => { const id = q[0] + '-' + v.k; return `<button class="${v.on ? 'on' : ''}" data-do="icon:${id}" aria-pressed="${open_ === id}" aria-label="${v.n}, ${v.on ? 'found' : 'not yet'}"><span>${v.hid ? '<b>?</b>' : v.pic()}</span>${v.of ? `<u aria-hidden="true">${v.of.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}</u>` : ''}</button>`; };
      return `<section class="ic5"><h3>${h}<em>${all.filter(v => v.on).length} of ${all.length}</em></h3>${hit ? `<p class="is5" role="status"><b>${hit[1].n}.</b> ${hit[1].on ? hit[1].yes || 'Found.' : hit[1].say}${hit[1].of ? ` ${hit[1].of.filter(Boolean).length} of ${hit[1].of.length} goals.` : ''}</p>` : ''}${G.map(q => `${q[2] ? `<h4>${q[2]}<em>${q[3].every(v => v.on) ? 'All found' : `${q[3].filter(v => v.on).length} of ${q[3].length}`}</em></h4>` : ''}<div class="ig5${'pl'.includes(q[0]) ? ' w' : ''}">${q[3].map(v => cell(q, v)).join('')}</div>`).join('')}</section>`; }).join('');
  }
  // on the page of the dog house: all of it, one kind at a time. What he has comes first
  let kind_ = 'Medals', more_ = false;
  // the medals for real jobs. Every step is a medal of its own: 10, 50 and 200 jobs on time are three
  const medals = (k = who()) => ACHIEVE.filter(a => !a.old).flatMap(a => a.tiers.map((q, i) => { const n = `${Math.min(a.of(stat(k), k), q[0])} of ${q[0]}`, say = `${a.what.replace(/\.$/, '')}, ${n}.`; return { k: a.id + i, n: a.name, on: (stat(k).got[a.id] || 0) > i, say, yes: say, pic: () => Pages.medal }; }));
  function wall(k = who()) {
    const L = sets(k).filter(q => q[1]), nm = h => h === 'Far lands' ? 'Places' : h, heads = ['Medals', 'Animals', ...new Set(L.map(q => nm(q[1])).filter(h => h !== 'Animals'))], of = h => h === 'Medals' ? medals(k).map(v => ['w', v]) : L.filter(q => nm(q[1]) === h).flatMap(q => q[3].map(v => [q[0], v])), G = of(kind_ = heads.includes(kind_) ? kind_ : 'Medals'), hit = G.find(([q, v]) => q + '-' + v.k === open_), [a, b] = have(k), wide = kind_ === 'Places', max = wide ? 20 : 24;
    const new_ = new Set((k === who() ? now_ : []).map(id => newId(id))), isNew = v => new_.has(v[0] + '-' + v[1].k), L_ = [...G].sort((p, q) => isNew(q) - isNew(p) || !!q[1].on - !!p[1].on), num = h => { const n = k !== who() ? 0 : h === kind_ ? tapped ? 0 : now_.length : window.Found?.news(h).length || 0; return n ? `<i class="nb5" role="img" aria-label="${n} new">${n > 99 ? '99+' : n}</i>` : ''; }, show = more_ ? L_ : L_.slice(0, max), n = G.filter(q => q[1].on).length;
    const cell = ([q, v]) => { const id = q + '-' + v.k; return `<button class="${v.on ? 'on' : ''}${isNew([q, v]) ? ' nw5' : ''}" data-do="icon:${id}" aria-pressed="${open_ === id}" aria-label="${v.n}, ${isNew([q, v]) ? 'new' : v.on ? 'found' : 'not yet'}"><span>${v.hid ? '<b>?</b>' : v.pic()}</span>${v.of ? `<u aria-hidden="true">${v.of.map(o => `<i class="${o ? 'on' : ''}"></i>`).join('')}</u>` : ''}</button>`; };
    return `<section class="wl5"><div class="chips_" role="group" aria-label="Kinds">${heads.map(h => `<button data-do="kind5:${h}" aria-pressed="${h === kind_}">${h}${num(h)}</button>`).join('')}</div><p class="wn5">${hit ? `<b>${hit[1].n}.</b> ${hit[1].on ? hit[1].yes || 'Found.' : hit[1].say}` : `${n} of ${G.length}`}</p>${hit && hit[1].on && k === who() ? window.Visits?.card?.(kind_, hit[1].k) || '' : ''}<div class="ig5${wide ? ' w' : ''}">${show.map(cell).join('')}</div>${L_.length > max ? `<button class="mo5" data-do="more5">${more_ ? 'Show fewer' : `Show all ${L_.length}`}</button>` : ''}</section>`;
  }
  // what is new in the kind you look at: marked with a dot, first in the row, until you look at another kind or leave
  let now_ = [], tapped = false;
  const newId = id => { const i = id.indexOf('-'), t = id[0], k = id.slice(i + 1); return t === 'h' ? 'w-' + k.replace(':', '') : t === 'a' ? 'a' + LIVE_(k) + '-' + k : t === 'g' ? 'm-' + k.slice(0, k.lastIndexOf(':')) : t === 'x' ? 'x-' + Rank.FEATS.findIndex(f => f[0] === k) : id; }, LIVE_ = k => { const i = LIVE.findIndex(l => l[1].includes(k)); return i < 0 ? LIVE.length - 1 : i; };
  const take = () => { now_ = window.Found?.news(kind_) || []; window.Found?.saw(kind_); };
  const fresh = () => { tapped = false; kind_ = 'Medals'; take(); }, left = () => { now_ = []; tapped = false; open_ = ''; };
  const again = f => { f(); const y = main.scrollTop, x = main.querySelector('.wl5 .chips_')?.scrollLeft || 0; render(); main.scrollTop = y; const e = main.querySelector('.wl5 .chips_'); if (e) e.scrollLeft = x; };
  Home.ACT.kind5 = h => again(() => { kind_ = h; more_ = false; open_ = ''; tapped = true; take(); }); Home.ACT.more5 = () => again(() => { more_ = !more_; });
  Home.ACT.icon = id => { open_ = open_ === id ? '' : id; const y = main.scrollTop; render(); main.scrollTop = y; };
  const have = k => { const L = sets(k).filter(q => q[1]).flatMap(q => q[3]); return [L.filter(v => v.on).length + medals(k).filter(v => v.on).length, L.length + medals(k).length]; };
  // a new level is told once
  function look() {
    const s = stat(), l = now(); S.adv.rank = l.i; if (l.n <= s.lv.n) return; const old = TAG.filter(t => t <= s.lv.n).length - 1; s.lv.n = l.n; s.coins += COIN; save();
    note('dog', `Level ${l.n}!`, `${l.i > old ? `${S.name} is now a ${l.name}! ` : ''}You got ${COIN} coins.`, () => Home.kit.gl.on ? 0 : Home.ACT.rank(), null, { img: Rank.tagPic(l.i, 2) }); if (S.sound !== false) MiniGames.api.snd.win();
  }
  return { wall, fresh, left, kind: h => { kind_ = h; more_ = false; open_ = ''; }, now, top, card, icons, have, sets, look, at, TAG };
})();
