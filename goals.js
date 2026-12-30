// Goals in the games (round 10): a level, a time, a distance, a score, or beating your own best. Each one is won once, by each person.
// It pays a few coins, or a thing for Max that the shop doesn't sell (price null in data.js).
// Goals.watch(id, state) looks while you play, Goals.end(id, score, old) when a game is over. What is won is in stat().goals, the totals of each game in stat().play
const Goals = (() => {
  // f: which number, n: how much, c: coins, win: a thing. all: added up over every game
  const C = COINS.goal, L = {
    'poo-2': [
      { w: 'Bag 10 poos', f: 'score', n: 10, c: C[0] }, { w: 'Keep going for 45 seconds', f: 'time', n: 45, c: C[1] }, { w: 'Bag 25 without poking a mole', f: 'clean', n: 25, win: 'toy-mole' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Bag 50 in one game', f: 'score', n: 50, win: 'hat-helmet' }, { w: 'Bag 300 in total', f: 'sum', n: 300, c: C[3], all: 1 }],
    'itchy-2': [
      { w: 'Get to round 3', f: 'level', n: 3, c: C[0] }, { w: 'Score 25', f: 'score', n: 25, c: C[1] }, { w: 'Get to round 5', f: 'level', n: 5, win: 'toy-tick' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Get to round 7', f: 'level', n: 7, win: 'neck-bugs' }, { w: 'Score 300 in total', f: 'sum', n: 300, c: C[3], all: 1 }],
    'food-2': [
      { w: 'Get to round 3', f: 'level', n: 3, c: C[0] }, { w: 'Hit 3 with one swipe', f: 'most', n: 3, c: C[1] }, { w: 'Reach round 4 with no bad snacks', f: 'clean', n: 4, win: 'toy-carrot' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Get to round 7', f: 'level', n: 7, win: 'hat-chef' }, { w: 'Score 500 in total', f: 'sum', n: 500, c: C[3], all: 1 }],
    'walkies-2': [
      { w: 'Catch the squirrel once', f: 'caught', n: 1, c: C[0] }, { w: 'Run 1,000 m in one go', f: 'dist', n: 1000, c: C[1], u: ' m' }, { w: 'Catch the squirrel 3 times', f: 'caught', n: 3, win: 'toy-acorn' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Get to level 6', f: 'level', n: 6, win: 'hat-forest' }, { w: 'Run 10,000 m in total', f: 'run', n: 10000, c: C[3], all: 1, u: ' m' }],
    lily: [
      { w: 'Chase the frog for 20 seconds', f: 'time', n: 20, c: C[0], u: ' s' }, { w: 'Jump 50 pads in a row', f: 'row', n: 50, c: C[1] }, { w: 'Chase the frog for 60 seconds', f: 'time', n: 60, win: 'toy-frog', u: ' s' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Chase the frog for 90 seconds', f: 'time', n: 90, win: 'hat-lotus', u: ' s' }, { w: 'Chase the frog for 10 minutes in total', f: 'sum', n: 600, c: C[3], all: 1, u: ' s' }],
    dolphin: [
      { w: 'Swim 200 m', f: 'score', n: 200, c: C[0], u: ' m' }, { w: 'Jump through 5 hoops', f: 'hoops', n: 5, c: C[1] }, { w: 'Swim 800 m', f: 'score', n: 800, win: 'toy-dolphin', u: ' m' },
      { w: 'Beat your best 3 times', f: 'ups', n: 3, c: C[2], all: 1 }, { w: 'Swim 1,500 m', f: 'score', n: 1500, win: 'hat-dolphin', u: ' m' }, { w: 'Swim 10,000 m in total', f: 'sum', n: 10000, c: C[3], all: 1, u: ' m' }],
  };
  // the numbers of one game, out of its state
  const FACTS = {
    'poo-2': s => s.phase === 'play' ? { score: s.score, time: s.t, clean: s.pokes ? 0 : s.score } : {}, 'itchy-2': s => ({ level: s.round, score: s.score, time: s.phase === 'play' ? s.t : 0 }),
    'food-2': s => ({ level: s.round, score: s.score, time: s.phase === 'play' ? s.t : 0, clean: s.hurt ? 0 : s.round, most: s.most }), 'walkies-2': s => ({ level: s.level, caught: s.level - 1, score: s.points, time: s.t, dist: Math.floor(s.S) }), lily: s => ({ score: s.score, time: s.time, row: s.row }), dolphin: s => ({ score: s.far, time: s.t, hoops: s.hoops, birds: s.birds }),
  };
  const mine = () => stat().goals ||= {}, sums = id => (stat().play ||= {})[id] ||= { games: 0, sum: 0, run: 0, time: 0, level: 0, ups: 0 }, pics = { toy: 't-', hat: 'hat-', neck: 'neck-' };
  const thing = id => { const [k, n] = id.split('-'), q = SHELF.find(s => s[0] === k)[2].find(s => s[0] === n); return { name: q[1], pic: z => { const p = pics[k] + n, r = ATLAS.r[p]; return Home.tag(p, {}, Math.min(z, 48 / r[2])); } }; };
  const prize = (g, z = 2) => g.win ? thing(g.win).pic(z) : `${g.c}${Home.coin()}`, done = (id, i) => !!mine()[id + ':' + i], num = v => Math.floor(v).toLocaleString('en-GB');
  let best = {}, won = [], wait = 0, hide = 0;
  // how far you are: the totals, or the best you ever did in one game
  const far = (id, g) => { const q = sums(id); return Math.min(g.n, g.all ? q[g.f] || 0 : q['b_' + g.f] || 0); };
  function give(id, i) {
    const g = L[id][i], s = stat(); mine()[id + ':' + i] = 1; won.push(g); if (g.win && !S.own.includes(g.win)) S.own = [...S.own, g.win]; else s.coins += g.c || C[2]; save();
    const e = $('g-got'); e.innerHTML = `<span>${g.win ? thing(g.win).pic(2) : `<img class="sq" src="${Skin.art('star')}" alt="" style="width:33px;height:33px">`}</span><b>${g.w}<small>${g.win ? `You won: ${thing(g.win).name}` : `+${g.c} ${g.c === 1 ? 'coin' : 'coins'}`}</small></b>`;
    e.hidden = true; void e.offsetWidth; e.hidden = false; clearTimeout(hide); hide = setTimeout(() => { e.hidden = true; }, 2600); MiniGames.api.snd.win();
  }
  // only the best number of each kind counts. The totals are added when the game is over
  function look_(id, more) { const q = sums(id); for (const [i, g] of L[id].entries()) { if (done(id, i)) continue; const v = g.all ? (q[g.f] || 0) + (more?.[g.f] || 0) : best[g.f] || 0; if (v >= g.n) give(id, i); } }
  function watch(id, state, dt) { if (!L[id] || (wait -= dt) > 0) return; wait = .25; const f = FACTS[id](state); for (const k in f) best[k] = Math.max(best[k] || 0, f[k] || 0); if (won.length < 9) look_(id, { sum: best.score || 0, run: best.dist || 0 }); }
  function begin() { best = {}; won = []; wait = 0; $('g-got').hidden = true; }
  function end(id, score, old) {
    if (!L[id]) return ''; const q = sums(id); best.score = Math.max(best.score || 0, score); q.games++; q.sum += score; q.run += best.dist || 0; q.time += best.time || 0; q.level = Math.max(q.level, best.level || 0); if (old && score > old) q.ups++; for (const k in best) q['b_' + k] = Math.max(q['b_' + k] || 0, best[k]); look_(id); save();
    return (won.length ? `<ul class="goals got">${won.map(g => `<li class="won"><img class="sq" src="${Skin.art('star')}" alt="" style="width:33px;height:33px"><b>${g.w}</b><em>${prize(g)}</em></li>`).join('')}</ul>` : '') + list(id, won.length ? 1 : 2);
  }
  const row = (id, g, i) => { const v = far(id, g), ok = done(id, i); return `<li${ok ? ' class="won"' : ''}><img class="sq" src="${Skin.art(ok ? 'star' : 'star-off')}" alt="${ok ? 'Won' : ''}" style="width:33px;height:33px"><b>${g.w}${ok || g.n < 4 && !v ? '' : `<span class="bar"><i style="width:${(v / g.n * 100).toFixed(1)}%"></i></span><small>${num(v)} of ${num(g.n)}${g.u || ''}</small>`}</b><em>${prize(g)}</em></li>`; };
  // the next goals of a game, for its first and its last screen
  function list(id, n = 3) { const A = (L[id] || []).map((g, i) => [g, i]).filter(q => !done(id, q[1])).slice(0, n); return A.length ? `<h3>${n > 2 ? 'Goals' : 'Next goal' + (A.length > 1 ? 's' : '')}</h3><ul class="goals">${A.map(([g, i]) => row(id, g, i)).join('')}</ul>` : L[id] ? '<h3>All goals done!</h3>' : ''; }
  const name = id => MiniGames.games.find(q => q.id === id)?.name || '';
  const count = id => L[id].filter((g, i) => done(id, i)).length, all = () => Object.keys(L).map(id => `<h3 class="gh">${name(id)}<span>${count(id)} of ${L[id].length}</span></h3><ul class="goals">${L[id].map((g, i) => row(id, g, i)).join('')}</ul>`).join('');
  // where a thing that isn't for sale comes from
  const where = item => { if (item.startsWith('body-z-')) { const k = item.slice(7), w = window.Mates?.WHO[k]?.[0]; if (k === 'bee') return 'Plant flowers, then lie still when a bee comes'; return `Give ${w || 'this animal'} a snack, then help it`; } { const w = window.House?.where?.(item); if (w) return w; } if (item === 'toy-pink') return 'A present from Bella. Catch her 3 times in the dog park'; for (const id in L) for (const g of L[id]) if (g.win === item) return `Win it in ${name(id).replace(/!$/, '')}! ${g.w}`; return 'Win it in a game'; };
  return { L, begin, watch, end, list, all, where, count, name, sums, get won() { return won; } };
})();
