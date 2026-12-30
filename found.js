// Round 45: what he has reached in the game. A gold number on the dog house in the menu counts what is new (an animal, a friend, a land, a costume, a trick, a goal, a best score, a medal, an adventure, a rank). One page, The game so far, shows what is new, what is nearly there and how many of each he has.
// Nothing is counted twice: the list is made from what the game saves anyway. Saved here is only the order, and how many you have not looked at yet: stat().found = { L: [ids], n, K: the kinds it knows, B: the best scores }. An old save starts with everything on the page and no number.
const Found = window.Found = (() => {
  const A = () => S.adv || {}, N = () => esc(S.name), cap = s => s[0].toUpperCase() + s.slice(1), ok = () => S.setup && S.adv && !carer() && !(test() && !kidView()) && window.Rank;
  // every kind: which ones he has, and how one is shown: [picture, name, what it is]
  const from = o => Object.keys(o || {}).filter(k => o[k]), pic_ = (k, z) => { try { return Hang.thumb(k, z); } catch { return ''; } }, gold = k => Home.tag(k, {}, 3), star = () => `<img class="sq" src="${Skin.art('star')}" alt="" style="width:44px;height:44px">`;
  // a thing that is won with a goal: t- toys, hat- hats, neck- collars
  const won = id => { const [k, n] = id.split('-'); return Home.tag(({ toy: 't-', hat: 'hat-', neck: 'neck-' }[k] || k + '-') + n, {}, 3); };
  const goal = id => { const i = id.lastIndexOf(':'), g = Goals.L[id.slice(0, i)]?.[id.slice(i + 1)]; return g && [g, id.slice(0, i)]; };
  const KIND = {
    p: [() => Object.keys(Quest.places).filter(k => k !== 'garden' && Quest.seen(k)), k => [pic_('p-' + k, 2), Quest.places[k]?.n, 'Place']],
    l: [() => from(A().lands), k => [pic_('p-' + k, 2), Hang.title('p-' + k), 'Far land']],
    a: [() => Rank.met(), k => [Rank.animal(k, 1), Rank.ANIMALS[k]?.[0], 'Animal']],
    m: [() => from(A().mates), k => [Rank.ANIMALS[k] ? Rank.animal(k, 1) : '', Rank.ANIMALS[k]?.[0], 'New friend']],
    d: [() => from(A().pals), k => [pic_('d-' + k, 2), cap(k), 'Dog friend']],
    c: [() => S.own.filter(k => k.startsWith('body-z-')).map(k => k.slice(7)), k => [gold('body-z-' + k), DISGUISE.D[k]?.n.replace(/ costume$/i, ''), 'Costume']],
    g: [() => from(stat().goals), k => { const g = goal(k); return g && [g[0].win ? won(g[0].win) : star(), g[0].w, Goals.name(g[1]) || 'Goal']; }],
    x: [() => Rank.FEATS.filter(f => f[2]()).map(f => f[0]), k => [star(), k, 'Adventure']],
    t: [() => S.trk?.L || [], k => TRICKS[k] && [`<img class="sq" src="${pic(S.dog, TRICKS[k][2])}" alt="" style="height:51px">`, TRICKS[k][0], 'Trick']],
    b: [() => [...MiniGames.games.map(g => g.id).filter(id => MiniGames.mine(id) > 0), ...(RACES && A().race?.best ? ['race'] : [])], k => [`<img class="sq" src="${Skin.art('star')}" alt="" style="width:44px;height:44px">`, best(k), `Best, ${k === 'race' ? 'boat race' : Goals.name(k)}`]],
    h: [() => ACHIEVE.filter(a => !a.old).flatMap(a => Array.from({ length: stat().got[a.id] || 0 }, (_, i) => a.id + ':' + i)), k => { const a = ACHIEVE.find(a => a.id === k.split(':')[0]); return a && [`<img class="sq" src="${Skin.art('medal')}" alt="" style="width:44px;height:44px">`, a.name, 'Medal']; }],
    // a photo he won in another way than by meeting somebody
    f: [() => from(S.album?.x).filter(p => p[0] === 'p' ? !Quest.seen(p.slice(2)) && !A().lands?.[p.slice(2)] : p[0] === 'd' ? !A().pals?.[p.slice(2)] : !Rank.met().includes(p.slice(2))), k => [pic_(k, 2), Hang.title(k), 'Photo']],
    v: [() => Array.from({ length: Rank.level().i }, (_, i) => i + 1), k => [Rank.tagPic(Number(k), 2), Rank.RANKS[k]?.[0], 'Rank']],
  };
  const score = k => k === 'race' ? A().race?.best || 0 : MiniGames.mine(k), best = k => { const v = score(k); return k === 'race' ? `${Math.floor(v / 60)}:${String(Math.floor(v % 60)).padStart(2, '0')}` : v.toLocaleString('en-GB'); };
  const all = () => Object.keys(KIND).flatMap(t => KIND[t][0]().map(k => t + '-' + k)).filter(one), one = id => { try { if (!RACES && id === 'b-race') return null; const v = KIND[id[0]]?.[1](id.slice(2)); return v && v[1] ? v : null; } catch { return null; } };
  function look() {
    if (!ok()) return; const now = all(), s = stat(), f = s.found, B = Object.fromEntries(KIND.b[0]().map(k => [k, score(k)])), K = Object.keys(KIND).join(''); if (!f) { s.found = { L: now, n: 0, K, B }; return save(); }
    if (f.K !== K) { const k_ = f.K || 'plamdcgxr'; f.L.unshift(...now.filter(id => !k_.includes(id[0]) && !f.L.includes(id))); f.K = K; f.B = f.B || B; save(); }   // a kind that a new version adds: what he has of it is not news
    let up = 0; for (const k in B) if (f.B[k] !== B[k]) { const id = 'b-' + k, i = f.L.indexOf(id), old = i >= 0 && i < f.L.length - (f.n || 0); if (i >= 0) { f.L.splice(i, 1); f.L.push(id); } if (old) f.n = (f.n || 0) + 1; f.B[k] = B[k]; up = 1; }   // a better score is news again
    const more = now.filter(id => !f.L.includes(id)); if (!more.length) { if (up) { save(); badges(); } return; } f.L.push(...more); f.n = (f.n || 0) + more.length; save(); badges();
  }
  setInterval(() => { try { look(); } catch (e) { console.error(e); } }, 2000);
  const count = () => ok() ? stat().found?.n || 0 : 0, total = () => ok() ? (stat().found?.L || []).filter(one).length : 0;
  let fresh = 0;   // the new ones stay marked as long as you are on the page
  function open() { look(); fresh = count(); if (fresh) { stat().found.n = 0; save(); } if (sheet.open) sheet.close(); Home.kit.stop?.(); Pages.show('found'); badges(); }
  let every = false;   // all of them, or the newest six
  // what he has nearly reached: goals of the games, adventures you can count, the next rank
  function near() {
    const Q = []; for (const id in Goals.L) Goals.L[id].forEach((g, i) => { if (stat().goals?.[id + ':' + i]) return; const s = Goals.sums(id), v = Math.min(g.n, (g.all ? s[g.f] : s['b_' + g.f]) || 0); if (v > 0 && v < g.n) Q.push([v / g.n, g.w, Goals.name(id), v, g.n]); });
    for (const f of Rank.FEATS) if (f[1] && f[3] && !f[2]() && f[3]() > 0) Q.push([f[3]() / f[4], f[0], f[1], f[3](), f[4]]);
    const l = Rank.level(); if (l.to && l.part > 0) Q.push([l.part, cap(l.next), `${l.to - l.p} points to go`, l.p, l.to]);
    return Q.sort((a, b) => b[0] - a[0]).slice(0, 3);
  }
  function page() {
    const L = [...(stat().found?.L || [])], neu = fresh ? L.splice(-fresh).reverse() : [], a = neu.filter(one), b = L.reverse().filter(one), tile = id => { const v = one(id); return `<li><span aria-hidden="true">${v[0]}</span><b>${v[1]}</b><small>${v[2]}</small></li>`; }, list = (q, c = '') => `<ul class="fo5 ${c}">${q.map(tile).join('')}</ul>`, Q = near(), num = v => Math.floor(v).toLocaleString('en-GB');
    return `${a.length ? `<h2>New</h2>${list(a, 'new')}` : ''}${Q.length ? `<h2>Nearly there</h2><ul class="ne5">${Q.map(q => `<li><b>${q[1]}</b><small><span>${q[2]}</span><span>${num(q[3])} of ${num(q[4])}</span></small><span class="bar"><i style="width:${(q[0] * 100).toFixed(1)}%"></i></span></li>`).join('')}</ul>` : ''}
      ${b.length ? `<h2>${a.length ? 'Before that' : 'The newest'}</h2>${list(every ? b : b.slice(0, 6))}${b.length > 6 ? `<button class="mo5" data-do="foundall">${every ? 'Show fewer' : `Show all ${b.length}`}</button>` : ''}` : a.length ? '' : `<p class="mut">Nothing yet. Go out with ${N()} and look around.</p>`}`;
  }
  Home.ACT.foundall = () => { every = !every; const y = main.scrollTop; render(); main.scrollTop = y; };
  Home.ACT.found = open;
  // the line on his own page over the game
  const line = () => { if (!ok()) return ''; const n = count(), t = total(); return `<button class="fl5${n ? ' new' : ''}" data-do="found"><i>${n || ''}</i><span><b>${n ? `${n} new ${n === 1 ? 'thing' : 'things'}` : 'The game so far'}</b><small>${n ? `See what ${N()} has reached` : `${t} ${t === 1 ? 'thing' : 'things'} so far`}</small></span></button>`; };
  // the page of the dog house shows them first, under "New". Seen there, the gold number goes
  function seen() { look(); const n = count(); if (n) { fresh = n; stat().found.n = 0; save(); badges(); } return fresh; }
  const news = () => fresh ? (stat().found?.L || []).slice(-fresh).reverse().filter(one).map(id => { const v = one(id); return { k: id, n: v[1], on: true, say: '', yes: `${v[2]}.`, html: v[0] }; }) : [];
  return { seen, news, count, total, page, open, line, look, near, done: () => { fresh = 0; every = false; } };
})();
