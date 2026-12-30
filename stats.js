// Steps, day by day (round 10). The same numbers twice: as game stats in Things, Stats, and as statistics with a graph on You.
// Every closed day is one entry in stat().log (app.js, closeDay): at = the number of the day, steps, min, and how the jobs went. A day without an entry counts as no steps.
const Stats = (() => {
  const STEP_M = .7, NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const num = v => Math.round(v).toLocaleString('en-GB'), stepsOf = d => d ? d.steps ?? (d.min || 0) * 100 : 0, goal = () => 10000, km = n => { const v = n * STEP_M / 1000; return v < 10 ? v.toFixed(1) : num(v); };
  const dateOf = at => new Date(at * 864e5), wd = at => dateOf(at).getUTCDay(), day = at => { const q = dateOf(at); return `${q.getUTCDate()} ${MON[q.getUTCMonth()]}`; };
  // the last n days, oldest first, with the days nobody opened the app in between. Days before the first entry are null
  function days(k, n) {
    const now = dayNo(), L = stat(k).log || [], M = {}; let first = now; L.forEach((d, i) => { const at = d.at ?? now - (L.length - i); M[at] = d; first = Math.min(first, at); }); M[now] = dayLog(k);
    return Array.from({ length: n }, (_, i) => { const at = now - n + 1 + i, d = M[at]; return { at, on: at >= first, steps: stepsOf(d), min: d?.min || 0, now: at === now }; });
  }
  const known = L => L.filter(d => d.on), sum = L => L.reduce((a, d) => a + d.steps, 0), avg = L => { const A = L.length > 1 ? L.filter(d => !d.now || d.steps >= goal()) : L; return A.length ? sum(A) / A.length : 0; }, over = L => L.filter(d => !d.now || hit(d)),   // today isn't over: it only counts once the goal is reached
     hit = d => d.on && d.steps >= goal();
  // every step ever: what is in the log, today, and what was walked before days were kept
  function total(k) { const s = stat(k), L = s.log || [], t = dayLog(k), l = L.reduce((a, d) => a + stepsOf(d), 0) + stepsOf(t); if (s.base === undefined) s.base = Math.max(0, (s.min || 0) * 100 - l); return s.base + l; }
  function runs(k) { let now = 0, best = 0, n = 0; const L = known(days(k, 370)); for (const d of L) { n = hit(d) ? n + 1 : d.now ? n : 0; best = Math.max(best, n); } now = n; return { now, best }; }

  /* ---------- the graph ---------- */
  let range = 'week', pick = null; const SPAN = { week: 7, month: 30, half: 182 };
  // a bar for each day, or for each week in the long view (then the average of its days)
  function bars(k) {
    if (range !== 'half') return days(k, SPAN[range]).map(d => ({ ...d, v: d.steps, name: d.now ? 'Today' : `${NAMES[wd(d.at)]} ${day(d.at)}`, x: range === 'week' ? NAMES[wd(d.at)].slice(0, 1) : wd(d.at) === 1 ? day(d.at) : '' }));
    const L = days(k, 182); return Array.from({ length: 26 }, (_, i) => { const A = L.slice(i * 7, i * 7 + 7), K = known(A), m = dateOf(A[0].at); return { on: K.length > 0, v: avg(K), name: `Week of ${day(A[0].at)}, each day`, now: i === 25, x: m.getUTCDate() <= 7 && i ? MON[m.getUTCMonth()] : '' }; });
  }
  const nice = v => { const p = 10 ** Math.floor(Math.log10(v)); return [1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find(q => q * p >= v) * p; }, short = v => v >= 1000 ? `${+(v / 1000).toFixed(1)}k` : String(v);
  function graph(k) {
    const B = bars(k), n = SPAN[range], G = goal(), top = nice(Math.max(G * 1.1, ...B.map(b => b.v))), K = known(days(k, n)), was = days(k, n * 2).slice(0, n), W = known(was), a = avg(K), b = avg(W), sel = pick !== null && B[pick]?.on ? pick : null, q = sel === null ? null : B[sel], diff = Math.round((a - b) / 100) * 100;
    const what = { week: 'the week before', month: 'the month before', half: 'the 6 months before' }[range];
    return `<div class="seg">${[['week', 'Week'], ['month', 'Month'], ['half', '6 months']].map(([x, t]) => `<button data-do="srange:${x}" aria-pressed="${x === range}">${t}</button>`).join('')}</div>
      <div class="sthead" aria-live="polite"><p class="huge"><b>${num(q ? q.v : a)}</b> steps${q ? '' : ' a day'}</p><p class="mut">${q ? `${q.name}. ${km(q.v)} km${q.v >= G ? ', goal reached' : ''}` : W.length < Math.min(4, n / 2) ? `The average of ${over(K).length || 1} ${over(K).length > 1 ? 'days' : 'day'}` : diff ? `${num(Math.abs(diff))} ${diff > 0 ? 'more' : 'fewer'} than ${what}` : `The same as ${what}`}</p></div>
      <div class="graph ${range}" role="group" aria-label="Steps, ${range === 'half' ? 'each week' : 'each day'}. The goal is ${num(G)}"><u style="bottom:100%"><s>${short(top)}</s></u><u style="bottom:50%"><s>${short(top / 2)}</s></u><u class="goal" style="bottom:${(G / top * 100).toFixed(1)}%"></u>${B.map((b, i) => `<button data-do="sbar:${i}" data-bar="${i}"${sel === i ? ' class="sel"' : ''}${b.on ? '' : ' disabled'} aria-label="${b.name}: ${num(b.v)} steps"><i class="${b.v >= G ? 'hit' : ''}" style="height:${b.v ? Math.max(2, b.v / top * 100).toFixed(1) : 0}%"></i><em>${b.x}</em></button>`).join('')}</div>
      <p class="mut small linekey"><i></i>The line is the goal: ${num(G)} steps</p>`;
  }
  /* ---------- whose numbers: one person, or everybody side by side ---------- */
  // every person has a colour of their own, and keeps it. The names always stand beside it
  const COL = { you: 'c1', kid: 'c2', jo: 'c3', sib: 'c4' }; let sub = null;
  const did = k => stat(k).log?.length || stat(k).all || sum3(dayLog(k)) || stat(k).min, crew = () => carer() ? [] : (kidView() ? ['kid', 'sib'] : test() ? ['kid', 'sib', 'you'] : ['you', 'kid', 'jo']).filter(k => nameBy(k) && (k === who() && !(test() && parent()) || k === 'kid' && test() || did(k)));
  const first_ = () => test() && S.kid ? 'kid' : who(), whose = () => { const C = crew(); return sub === 'all' && C.length > 1 || C.includes(sub) ? sub : first_(); }, called = k => k === who() ? 'You' : esc(nameBy(k) || ''), sw = k => `<i class="${COL[k]}"></i>`;
  // everybody in one graph: the bars of a day, a week or a month stand together
  function groups() {
    const [n, size] = { week: [7, 1], month: [5, 7], half: [6, 30] }[range], D = Object.fromEntries(crew().map(k => [k, days(k, n * size)]));
    return Array.from({ length: n }, (_, i) => { const A = Object.values(D)[0].slice(i * size, i * size + size), m = dateOf(A[size >> 1].at), v = {}; for (const k in D) v[k] = avg(known(D[k].slice(i * size, i * size + size))); return { v, name: size === 1 ? (i === n - 1 ? 'Today' : `${NAMES[wd(A[0].at)]} ${day(A[0].at)}`) : size === 7 ? `Week of ${day(A[0].at)}, each day` : `${MON[m.getUTCMonth()]}, each day`, x: size === 1 ? NAMES[wd(A[0].at)].slice(0, 1) : size === 7 ? day(A[0].at) : MON[m.getUTCMonth()] }; });
  }
  function graphAll() {
    const C = crew(), B = groups(), G = goal(), n = SPAN[range], top = nice(Math.max(G * 1.1, ...B.flatMap(b => Object.values(b.v)))), sel = pick !== null && B[pick] ? pick : null, q = sel === null ? null : B[sel];
    return `<div class="seg">${[['week', 'Week'], ['month', 'Month'], ['half', '6 months']].map(([x, t]) => `<button data-do="srange:${x}" aria-pressed="${x === range}">${t}</button>`).join('')}</div>
      <p class="mut cap" aria-live="polite">${q ? q.name : 'Steps a day, on average'}</p><ul class="cmp">${C.map(k => `<li>${sw(k)}<span>${called(k)}</span><b>${num(q ? q.v[k] : avg(known(days(k, n))))}</b></li>`).join('')}</ul>
      <div class="graph all" role="group" aria-label="Steps of everybody. The goal is ${num(G)}"><u style="bottom:100%"><s>${short(top)}</s></u><u style="bottom:50%"><s>${short(top / 2)}</s></u><u class="goal" style="bottom:${(G / top * 100).toFixed(1)}%"></u>${B.map((b, i) => `<button data-do="sbar:${i}" data-bar="${i}"${sel === i ? ' class="sel"' : ''} aria-label="${b.name}: ${C.map(k => `${called(k)} ${num(b.v[k])}`).join(', ')}">${C.map(k => `<i class="${COL[k]}" style="height:${b.v[k] ? Math.max(2, b.v[k] / top * 100).toFixed(1) : 0}%"></i>`).join('')}<em>${b.x}</em></button>`).join('')}</div>
      <p class="mut small linekey"><i></i>The line is the goal: ${num(G)} steps</p>`;
  }
  const draw_ = () => whose() === 'all' ? graphAll() : graph(whose()), again = () => document.querySelectorAll('[data-graph]').forEach(e => { e.innerHTML = draw_(); });
  // round 14: a page for every kind of thing, not for every number: walks, jobs, learning and games. The names above are the pages, you swipe or tap. Above them: whose numbers
  const DECK = ['walks', 'jobs', 'learn'], NAME = { walks: 'Walks', jobs: 'Jobs', learn: 'Learning' }; let at_ = 0;
  const rows = L => `<div class="lines">${L.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('')}</div>`, one = n => `${n} ${n === 1 ? 'day' : 'days'}`;
  const table = (C, L) => `<div class="tscroll"><table class="ctab"><thead><tr><td></td>${C.map(k => `<th scope="col">${sw(k)}${called(k)}</th>`).join('')}</tr></thead><tbody>${L.map(([n, f]) => `<tr><th scope="row">${n}</th>${C.map(k => `<td>${f(k)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const month_ = k => { const A = over(known(days(k, 31))).slice(-30); return [A.filter(hit).length, A.length]; }, longest = k => known(days(k, 370)).reduce((a, d) => d.steps > a.steps ? d : a, { steps: 0 });
  const LEARN = k => k === 'you' ? S.learn : k === 'kid' ? S.kidLearn : null, GAMES_ = ['poo-2', 'itchy-2', 'food-2', 'walkies-2', 'lily', 'dolphin'], lessons = k => { const M = LEARN(k); return M ? Object.keys(M).length : 0; };
  function walks(k) {
    if (k === 'all') { const C = crew(); return `<div data-graph>${graphAll()}</div><h3 class="sub">All together</h3>${table(C, [['Distance', q => km(total(q)) + ' km'], ['Days at the goal', q => month_(q).join(' of ')], ['In a row', q => one(runs(q).now)], ['Best run', q => one(runs(q).best)], ['Longest day', q => km(longest(q).steps) + ' km']])}`; }
    const Y = days(k, 370), A = known(Y), C = Y.slice(-35), [h, m] = month_(k), R = runs(k), lead = (wd(C[0].at) + 6) % 7, level = d => !d.on ? '' : hit(d) ? 'l3' : d.steps >= goal() / 2 ? 'l2' : d.steps ? 'l1' : 'l0', box = (n, v, u) => `<div class="gs"><span>${n}</span><b>${v}</b><small>${u}</small></div>`;
    const each = [1, 2, 3, 4, 5, 6, 0].map(w => [NAMES[w], avg(A.slice(-56).filter(d => wd(d.at) === w)), A.slice(-56).some(d => wd(d.at) === w)]), big = Math.max(1, ...each.map(e => e[1]));
    return `<div data-graph>${graph(k)}</div>
      <div class="gss">${box('Distance', km(total(k)), 'km in all')}${box('At the goal', h, `of ${one(m)}`)}${box('In a row', R.now, `best ${R.best}`)}${box('Longest day', km(longest(k).steps), 'km')}</div>
      <h3 class="sub">The last 5 weeks</h3><div class="heat" role="img" aria-label="The last 5 weeks. ${C.filter(hit).length} days reached the goal">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(x => `<em>${x}</em>`).join('')}${'<span></span>'.repeat(lead)}${C.map(d => `<i class="${level(d)}${d.now ? ' now' : ''}">${dateOf(d.at).getUTCDate()}</i>`).join('')}</div>
      <ul class="heatkey"><li><i class="l0"></i>None</li><li><i class="l1"></i>Some</li><li><i class="l2"></i>Half</li><li><i class="l3"></i>Goal</li></ul>
      ${A.length > 6 ? `<h3 class="sub">Which days go well?</h3><div class="wds">${each.map(([n, v, on_]) => `<div><span>${n}</span><u><i style="width:${(v / big * 100).toFixed(1)}%"></i></u><b>${on_ ? num(v) : 'None'}</b></div>`).join('')}</div>` : ''}
      <h3 class="sub">Enough for ${esc(S.name)}?</h3>${walkPart(k)}
      ${A.length > 1 ? `<details class="alln"><summary>All the numbers</summary><div class="tscroll" tabindex="0"><table><thead><tr><th scope="col">Day</th><th scope="col">Steps</th><th scope="col">km</th><th scope="col">Goal</th></tr></thead><tbody>${A.slice(-60).reverse().map(d => `<tr><td>${d.now ? 'Today' : `${NAMES[wd(d.at)].slice(0, 3)} ${day(d.at)}`}</td><td>${num(d.steps)}</td><td>${km(d.steps)}</td><td>${hit(d) ? 'Yes' : 'No'}</td></tr>`).join('')}</tbody></table></div></details>` : ''}`;
  }
  function jobs(k) {
    if (k !== 'all') { const J = jobsParts(k); return `${J.jobs}<h3 class="sub">Job by job</h3>${J.kinds}`; }
    const C = crew(), W = Object.fromEntries(C.map(q => [q, plus(lastDays(q, 7))])), K = Object.keys(HABIT).filter(x => C.some(q => W[q].by[x])), line = (q, d) => `<div class="vs">${sw(q)}<span>${called(q)}</span>${d ? split(d) : '<span class="split"></span>'}<b>${d ? `${d.own}/${sum3(d)}` : 'None'}</b></div>`;
    return `<p class="mut cap">On time in the last 7 days</p>${C.map(q => line(q, sum3(W[q]) ? W[q] : null)).join('')}<ul class="keys row_">${['own', 'late', 'gone'].map(s => `<li><i class="${s}"></i>${s === 'own' ? 'On their own' : WENT[s]}</li>`).join('')}</ul>
      ${K.length ? '<h3 class="sub">Job by job</h3>' : ''}${K.map(x => `<div class="job_"><h4>${icA(KINDS[x].icon)}${HABIT[x]}</h4>${C.map(q => line(q, W[q].by[x])).join('')}</div>`).join('')}
      <h3 class="sub">All together</h3>${table(C, [['Late', q => W[q].late], ['Forgotten', q => W[q].gone], ['In a row', q => one(stat(q).streak)], ['Best run', q => one(stat(q).best)], ['Jobs done', q => num(stat(q).all)]])}`;
  }
  function learnt(k) {
    const g = (id, q) => MiniGames.of(id, nameBy(q)); if (k === 'all') { const C = crew(); return `${table(C, [['Lessons', q => LEARN(q) ? `${lessons(q)} of ${LESSONS.length}` : 'None'], ...GAMES_.map(id => [Goals.name(id), q => g(id, q) || 'None'])])}<p class="mut small" style="margin-top:12px">For the games: the best score.</p>`; }
    const n = lessons(k), P = stat(k).play || {};
    return `<p class="huge"><b>${n}</b> of ${LESSONS.length}</p><p>lessons done</p><div class="segs" role="img" aria-label="${n} of ${LESSONS.length} lessons">${LESSONS.map((_, i) => `<i class="${LEARN(k) && i in LEARN(k) ? 'g' : ''}"></i>`).join('')}</div>${n ? `<p style="margin-top:12px">${trophies(k)} ${trophies(k) === 1 ? 'trophy' : 'trophies'} won.</p>` : ''}
      <h3 class="sub">Games</h3><ul class="gg">${[['poo-2', 'mole'], ['itchy-2', 'i-tick'], ['food-2', 'f-carrot'], ['walkies-2', 't-squirrel'], ['lily', 'lk-frog'], ['dolphin', 't-dolphin']].map(([id, p]) => { const b = g(id, k), r = P[id]?.games || 0; return `<li><span>${Home.tag(p, {}, p === 'i-tick' ? 3 : 1.5)}</span><div><b>${Goals.name(id)}</b><small>${b ? `Best ${num(b)}${r ? `, played ${r} ${r === 1 ? 'time' : 'times'}` : ''}` : 'Not played yet'}</small></div>${k === who() ? `<em>${Goals.count(id)}/${Goals.L[id].length}<img class="sq" src="${Skin.art(Goals.count(id) ? 'star' : 'star-off')}" alt="goals" style="width:22px;height:22px"></em>` : ''}</li>`; }).join('')}</ul>`;
  }
  const BODY = { walks, jobs, learn: learnt };
  function part() { return `<div class="stats_" data-stats>${inner()}</div>`; }
  function inner() {
    const C = crew(), k = whose(), note_ = [S.test_ ? 'Some of these days are made up, to try the app.' : '', S.sib && C.includes('sib') ? `${esc(S.sib)} is made up too, to show two children.` : ''].filter(Boolean).join(' ');
    return `${C.length > 1 ? `<div class="whos" role="group" aria-label="Whose numbers">${[...C, 'all'].map(q => `<button data-do="swho:${q}" aria-pressed="${q === k}">${q === 'all' ? `<span class="dots_">${C.map(sw).join('')}</span>Everyone` : sw(q) + called(q)}</button>`).join('')}</div>` : ''}
      <div class="seg pages_" role="group" aria-label="Statistics">${DECK.map((x, i) => `<button data-do="slide:${x}" aria-pressed="${i === at_}">${NAME[x]}</button>`).join('')}</div>
      <div class="deck" data-deck><div class="slides" tabindex="0" role="group" aria-label="Statistics. Swipe sideways for more">${DECK.map(x => `<section class="card" data-s="${x}" aria-label="${NAME[x]}">${BODY[x](k)}</section>`).join('')}</div></div>
      <p class="foot">${note_ ? note_ + ' ' : ''}A walk you write down counts as 100 steps a minute.</p>`;
  }
  // the page that is in view: its name is lit, the card is as high as what is on it, and it is the same page when all is drawn again
  const fit = e => { const c = e.children[at_]; if (c && c.offsetHeight) e.style.height = c.offsetHeight + 'px'; };
  const mark = e => { const i = Math.max(0, Math.min(DECK.length - 1, Math.round(e.scrollLeft / Math.max(1, e.scrollWidth / DECK.length)))); if (i === at_) return; at_ = i; fit(e); document.querySelectorAll('.pages_ button').forEach((b, n) => b.setAttribute('aria-pressed', n === i)); };
  function bind() { const q = document.querySelector('[data-deck]'), e = q?.firstElementChild; if (!e || !e.offsetWidth) return; e.scrollLeft = at_ * e.scrollWidth / DECK.length; fit(e); if (!e.dataset.on) { e.dataset.on = 1; e.addEventListener('scroll', () => mark(e), { passive: true }); new ResizeObserver(() => fit(e)).observe(e.children[0]); for (const c of [...e.children].slice(1)) new ResizeObserver(() => fit(e)).observe(c); } }
  document.addEventListener('toggle', bind, true);
  const redraw = () => { const e = document.querySelector('[data-stats]'); if (e) { e.innerHTML = inner(); bind(); } };
  function slide(x) { const e = document.querySelector('[data-deck]')?.firstElementChild; if (!e) return; const c = e.querySelector(`[data-s="${x}"]`), v = main.getBoundingClientRect(), w = document.querySelector('[data-stats]').getBoundingClientRect(), calm = S.calm || matchMedia('(prefers-reduced-motion: reduce)').matches, how = calm ? 'auto' : 'smooth'; e.scrollTo({ left: c.offsetLeft - e.firstElementChild.offsetLeft, behavior: how }); if (w.top < v.top) main.scrollTop += w.top - v.top - 12; }
  // straight to a page from anywhere else: You opens, with your profile open
  function show(x = 'walks', k = first_()) { pick = null; sub = k; at_ = Math.max(0, DECK.indexOf(x)); if (sheet.open) sheet.close(); Pages.show('days'); const to = () => { bind(); let q = document.querySelector('[data-stats]'); q = q?.previousElementSibling || q; if (q) main.scrollTop += q.getBoundingClientRect().top - main.getBoundingClientRect().top - 15; }; to(); requestAnimationFrame(to); }
  Object.assign(Home.ACT, {
    srange: r => { range = r; pick = null; again(); }, sbar: i => { pick = pick === Number(i) && !hover ? null : Number(i); again(); }, sall: k => show('walks', k), slide, swho: k => { sub = k; pick = null; redraw(); },
    sched: k => show('jobs', k), moves: k => show('walks', k),
  });
  // with a mouse: the bar under it. The next touch or click still works as on a phone
  let hover = false; document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') { hover = false; return; } const b = e.target.closest?.('[data-bar]'); if (!b || b.disabled) return; hover = true; const i = Number(b.dataset.bar); if (pick !== i) { pick = i; again(); } });

  /* ---------- the same as in a video game ---------- */
  // a level for every so many km, and real places at their real distance
  const LEVEL = [0, 1, 3, 6, 10, 15, 22, 30, 40, 55, 75, 100, 130, 170, 220, 280, 350, 450, 600, 800, 1000], ROAD = [[1, 'To the shops and back'], [5, 'A 5K run'], [14, 'Up Snowdon and back down'], [33, 'Across the sea to France'], [42, 'A marathon'], [135, 'All along Hadrian’s Wall'], [294, 'Down the River Thames'], [1407, 'From one end of Britain to the other']];
  function game(k = who()) {
    const T = total(k), d = T * STEP_M / 1000, s = stat(k), l = LEVEL.filter(q => q <= d).length, a = LEVEL[l - 1], b = LEVEL[l] ?? a * 2, i = ROAD.findIndex(q => q[0] > d), to = ROAD[i < 0 ? ROAD.length - 1 : i], from = i > 0 ? ROAD[i - 1] : [0, 'Home'], w = Math.min(1, (d - from[0]) / (to[0] - from[0] || 1)), Y = days(k, 7), A = known(days(k, 370)), R = runs(k), top = Math.max(0, ...A.map(q => q.steps)), max = Math.max(goal(), ...Y.map(q => q.steps)), f = v => v < 10 ? v.toFixed(1) : num(v);
    const box = (n, v, u = '') => `<div class="gs"><span>${n}</span><b>${v}</b>${u ? `<small>${u}</small>` : ''}</div>`;
    return `<div class="lv"><span class="lvn"><small>Stage</small>${l}</span><div><b>Walker</b><span class="bar"><i style="width:${Math.min(100, (d - a) / (b - a) * 100).toFixed(1)}%"></i></span><small>${f(Math.max(0, b - d))} km to stage ${l + 1}</small></div></div>
      <h3>Distance</h3><div class="road"><p><b>${f(d)}</b> km</p><div class="way"><u style="width:${(w * 100).toFixed(1)}%"></u><img class="sq" src="${pic(S.dog, 'stand')}" alt="" style="left:${(w * 100).toFixed(1)}%"></div><p class="ends_"><span>${from[1]}<small>${from[0]} km</small></span><span>${to[1]}<small>${num(to[0])} km</small></span></p></div>
      <h3>Last 7 days</h3><div class="blocks" role="img" aria-label="Steps on the last 7 days: ${Y.map(q => num(q.steps)).join(', ')}">${Y.map(q => { const n = Math.round(q.steps / max * 10); return `<span class="${hit(q) ? 'hit' : ''}">${Array.from({ length: 10 }, (_, j) => `<i class="${j < n ? 'on' : ''}"></i>`).join('')}<em>${q.now ? 'Now' : NAMES[wd(q.at)].slice(0, 2)}</em></span>`; }).join('')}</div>
      <div class="gss">${box('Steps', num(T))}${box('Best day', num(top), 'steps')}${box('In a row', R.now, `best ${R.best}`)}${box('Walks', s.n.walk || 0)}</div>
      <h3>Games</h3><ul class="gg">${[['poo-2', 'mole', 'Longest', q => `${Math.round(q.b_time || 0)} s`], ['itchy-2', 'i-tick', 'Round', q => q.level], ['food-2', 'f-carrot', 'Round', q => q.level], ['walkies-2', 't-squirrel', 'Level', q => `${q.level}`], ['lily', 'lk-frog', 'Longest', q => `${Math.round(q.b_time || 0)} s`], ['dolphin', 't-dolphin', 'Longest', q => `${Math.round(q.b_time || 0)} s`]].map(([id, p, n, v]) => { const q = Goals.sums(id); return `<li><span>${Home.tag(p, {}, p === 'i-tick' ? 3 : 1.5)}</span><div><b>${Goals.name(id)}</b><small>${q.games ? `Best ${num(MiniGames.mine(id))} &nbsp;${n} ${v(q)}` : 'Not played yet'}</small></div><em>${Goals.count(id)}/${Goals.L[id].length}<img class="sq" src="${Skin.art(Goals.count(id) ? 'star' : 'star-off')}" alt="goals" style="width:22px;height:22px"></em></li>`; }).join('')}</ul>
      <button class="two" data-do="mystats">See the graph</button>`;
  }
  Home.ACT.mystats = x => carer() ? 0 : show(x || 'walks');
  return { days, total, runs, part, game, show, bind, bars, STEP_M };
})();
