// Round 45, 30 Dec 2026: the days on the page Profile, as drawn in "Pexel: menu pages and your days" (design/day-grid, round 5). One card: the day, three circles (steps, jobs, lessons), and a dot for every day.
// A day is done or not done. The circles always have their colours; the dots are black and grey until a circle is open. A flame: a day of the streak you are on now. Today stays empty until it is over.
// Every number comes from what the app saves: stat().log (steps and jobs of each day), S.kid.log (the trial), runOf() (the days with a lesson). How a late job counts and the pass mark are the app's own, nothing is changed here.
// New in the save, from now on (an old save opens without them): log[i].j = the jobs of that day [name, kind, planned, own|late|gone, done at, minutes, id] and log[i].c = coins for them, both for the last KEEP days; runOf().d = { date: [[lesson or 'mix', right, of]] }; S.day1 = the number of the first day.
const Days = window.Days = (() => {
  // the look of the card: '' = white, 'dark' = the dark one. Colours: .dy_ in pages.css
  const LOOK = '';
  const GOAL = 10000, STAR = 12000, KEEP = 90, DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const num = v => Math.round(v).toLocaleString('en-GB'), days_ = n => `${num(n)} ${n === 1 ? 'day' : 'days'}`, OP = () => Pages.OP, who5 = () => test() ? 'kid' : who();
  const dt = at => new Date(at * 864e5), wd = at => dt(at).getUTCDay(), full = at => `${DAY[wd(at)]} ${dt(at).getUTCDate()} ${MON[dt(at).getUTCMonth()]}`, short = at => `${dt(at).getUTCDate()} ${MON[dt(at).getUTCMonth()].slice(0, 3)}`, key = at => { const d = dt(at); return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, '0')}-${String(d.getUTCDate()).padStart(2, '0')}`; };
  const down = '<svg class="cv dn" viewBox="0 0 16 10" width="11" height="7" aria-hidden="true"><path d="M2 2l6 6 6-6"/></svg>', fire = h => `<img class="sq" src="${Skin.art('fire')}" alt="" style="width:${(h * 15 / 17).toFixed(1)}px;height:${h}px">`;
  const TICK = '<svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle class="a" cx="12" cy="12" r="12"/><path class="b" d="M7 12.4l3.400 3.400L17 9"/></svg>', LATE = '<svg class="lt_" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle class="a" cx="12" cy="12" r="12"/><path class="b" d="M12 6.800V12l3.400 2.200"/></svg>', GONE = '<svg class="mx_" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle cx="12" cy="12" r="12"/></svg>', OPEN = '<svg class="op_" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><circle class="a" cx="12" cy="12" r="12"/></svg>', MARK = { own: TICK, late: LATE, gone: GONE, open: OPEN };
  const STAR_ = '<svg class="sr" viewBox="0 0 12 12" aria-hidden="true"><path d="M6 .600 7.700 4.200l3.900.500-2.900 2.700.800 3.900L6 9.400l-3.500 1.900.800-3.900L.400 4.700l3.900-.500z"/></svg>';

  /* ---------- today, as it stands: the jobs that are this person's ---------- */
  function today(k = who5()) {
    const p = nameBy(k), t5 = test() && k === 'kid', L = S.tasks.filter(t => !(S.help?.id === t.id && !t.done) && (t5 ? !t.mess && Plan.counts(t) && [p, 'Anyone'].includes(t.who) && (!t.done || t.done.by === p) : (t.done ? t.done.by : t.claim || t.who) === p)).sort((a, b) => a.at - b.at);
    const j = L.map(t => [t.name, t.kind, t.at, t.done ? sortOf(t) || 'own' : 'open', t.done ? t.done.t : 0, t.done?.min || 0, t.id]); return { j, did: j.filter(q => ['own', 'late'].includes(q[3])).length, n: j.length, c: L.reduce((a, t) => a + (t.done && t.paid > 0 ? t.paid : 0), 0) };
  }
  // "5 of 8 jobs today". With somebody else in the house the list on Today is longer than yours
  const jobsLine = k => { const { did, n } = today(k); return !n ? 'No jobs today' : k === who() && n !== visible().length ? `${did} of your ${n} jobs` : `${did} of ${n} jobs`; };
  // a day closes (Pages.closed): its jobs are kept with it. The numbers in the log stay as they are
  function closed(k, day) {
    const p = nameBy(k); if (!p) return; const L = S.tasks.filter(t => (t.done ? t.done.by : t.claim || t.who) === p && !(S.help?.id === t.id && !t.done)).sort((a, b) => a.at - b.at);
    if (L.length) { day.j = L.map(t => [t.name, t.kind, t.at, sortOf(t, true) || 'gone', t.done ? t.done.t : 0, t.done?.min || 0, t.id]); day.c = L.reduce((a, t) => a + (t.done && t.paid > 0 ? t.paid : 0), 0); }
    const A = stat(k).log || []; for (const d of A.slice(0, -KEEP)) if (d.j) { delete d.j; delete d.c; }
  }
  // a lesson is finished (app.js): which one, and how it went
  function learned(n, right, of) { const l = runOf(), h = dayN(), D = l.d ||= {}; (D[h] ||= []).push([n, right, of]); const K = Object.keys(D).sort(); for (const q of K.slice(0, -400)) delete D[q]; }

  /* ---------- all days ---------- */
  function all(k) {
    const now = dayNo(), s = stat(k), L = s.log || [], M = {}; let first = now; L.forEach((d, i) => { const at = d.at ?? now - (L.length - i); M[at] = d; first = Math.min(first, at); }); const t5 = test() && k === 'kid', l = runOf(k), LD = new Set(l.days), l0 = l.days.length > 399 ? l.days[0] : '', T = today(k), t0 = dayLog(k);
    // with a sitter: those days say nothing about you
    const away = at => { const q = key(at); return S.away && q >= S.away.from && at <= now && q <= (S.away.to || q) || (S.stays || []).some(x => x.from && q >= x.from && q <= (x.back || x.to)); };
    // one day: st(eps), j(obs), l(essons) are 1 done, 0 not done, null nothing to say
    const day = (at, q) => {
      const e = M[at], o = { at, now: at === now, e, steps: 0, did: 0, n: 0, list: null }; if (o.now) return Object.assign(o, { steps: t0.steps, did: T.did, n: T.n, list: T.j, c: T.c, L: LD.has(key(at)), st: null, j: null, l: null });
      o.steps = e ? e.steps ?? (e.min || 0) * 100 : 0; o.L = LD.has(key(at)); o.c = e?.c;
      if (q) { const J = q.j.filter(x => !x[4]); o.n = J.length; o.did = J.filter(x => x[3] !== 'gone').length; o.list = q.j.map(x => { const y = e?.j?.find(z => z[6] === x[5]) || e?.j?.find(z => z[0] === x[0] && z[2] === x[2]); return [x[0], x[1], x[2], x[4] ? 'free' : x[3], y?.[4] || 0, y?.[5] || 0]; }); }
      else if (e) { o.n = e.own + e.late + e.gone; o.did = e.own + e.late; o.list = e.j || null; if (!o.list && !t5) { const w = (S.olog || []).find(x => x.dn === at); if (w && w.j.length === o.n) o.list = w.j.map(x => [x[0], x[1], x[2], x[3], 0, 0]); } }
      o.off = !q && away(at); o.st = !e || o.off ? null : +(o.steps >= GOAL); o.j = !o.n || o.off ? null : +(o.did === o.n); o.l = o.L ? 1 : !e && !q || o.off || key(at) < l0 ? null : 0; return o;
    };
    let C, len = 0, D1;
    if (t5) {   // the trial: day 1 to the last one. A day off is not a day of the trial
      const J = S.kid.log || [], n = S.kid.days.length, pad = n - J.length, off = at => !!S.off?.[at], A = []; let at = now - 1; for (let i = n - 1; i >= 0; i--) { const q = J[i - pad]; if (q) at = q.dn; else while (off(at)) at--; A.unshift(day(at, q || undefined)); at--; }
      A.forEach((o, i) => { if (!o.n && S.kid.days[i] !== undefined && !J[i - pad] && !o.e) o.j = null; }); len = S.kid.len; if (n < len) { const f = Trial.from(); A.push(Object.assign(day(now), f ? { rest: 1, soon: 1, at: f } : Trial.off() ? { rest: 1 } : {})); } C = A; D1 = A[0].at;
    } else { if (!S.day1 || S.day1 > now) S.day1 = first; D1 = S.day1; C = Array.from({ length: now - D1 + 1 }, (_, i) => day(D1 + i)); }
    // the streaks you are on: back from the last day that is over. Jobs: as many days as the app counts
    const E = {}, over = C.filter(o => !o.now), back = (f, max) => { const F = new Set(); let i = over.length - 1; while (i >= 0 && F.size < max) { const v = over[i][f]; if (v === 0 || v === null && f !== 'j') break; if (v) F.add(over[i].at); i--; } return F; };
    const R = Stats.runs(k), al = k === who() ? alive() : [dayN(), dayN(-1)].includes(l.last) ? l.run : 0; E.st = back('st', 1e9); E.j = back('j', s.streak || 0); E.l = back('l', al || 0);
    return { C, len, D1, now, E, R, s, l, al, k, over };
  }
  // a month runs from the day you began to the same day of the next month, so the first day already shows a whole grid
  function months(A) {
    if (A.len) return [[0, A.len]]; const d = dt(A.D1), out = []; let a = 0; for (let m = 1; a < A.C.length; m++) { const y = d.getUTCFullYear(), n = d.getUTCMonth() + m, last = new Date(Date.UTC(y, n + 1, 0)).getUTCDate(), z = Math.round(Date.UTC(y, n, Math.min(d.getUTCDate(), last)) / 864e5) - A.D1; out.push([a, z]); a = z; } return out;
  }
  // the date of a dot: a day of the trial that is still to come follows the last one
  const atOf = (A, i) => A.C[i] ? A.C[i].at : A.C.at(-1).at + i - A.C.length + 1;

  /* ---------- the card ---------- */
  const SAY = { st: ['10,000 steps', 'under 10,000 steps'], j: ['every job done', 'not every job done'], l: ['a lesson', 'no lesson'] };
  function dot(A, i, sel, f, p, small) {
    const o = A.C[i]; if (!o) return `<button disabled aria-label="Day ${i + 1}, not yet"><i class="dy_o"></i></button>`; const v = o[f], hot = v === 1 && A.E[f].has(o.at), star = v === 1 && p === 0 && o.steps >= STAR, c = `dy_o${v === 1 ? hot ? ' hot' : ' ok' : v === 0 ? ' no' : ''}${o.now ? ' now' : ''}${i === sel ? ' sel' : ''}`;
    const say = o.soon ? `Day 1, ${full(o.at)}, not yet` : `${o.now ? 'Today, ' : ''}Day ${i + 1}, ${full(o.at)}, ${o.now ? 'not over yet' : v === null ? 'nothing saved' : SAY[f][v ? 0 : 1] + (star ? ', a star for 12,000 or more' : '') + (hot ? ', on your streak' : '')}`;
    return `<button data-dy="${i}" aria-pressed="${i === sel}" aria-label="${say}"><i class="${c}">${hot ? `<img class="sq" src="${Skin.art('fire')}" alt="">` : star ? STAR_ : ''}${hot && star ? `<u>${STAR_}</u>` : ''}</i></button>`;
  }
  const row = (m, a, b, r = '', c = '') => `<div class="dy_r ${c}">${m}<span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${r ? `<em>${r}</em>` : ''}</div>`, none = t => `<p class="dy_n">${t}</p>`;
  function panel(A, o, p) {
    const F = (a, b) => `<p class="dy_f"><span>${a}</span><b>${b}</b></p>`, { s, R, l, k } = A; let h, f;
    if (p === 0) {
      const W = (o.list || []).filter(j => j[5]), w = W.reduce((a, j) => a + j[5] * 100, 0), rest = o.steps - w; h = o.steps ? (rest >= 0 ? W.map(j => row('', esc(j[0]), `${j[5]} minutes`, num(j[5] * 100))).join('') + (rest > 0 ? row('', W.length ? 'Other walking' : 'All walking', W.length ? 'Outside the jobs' : '', num(rest)) : '') : row('', 'All walking', '', num(o.steps))) : none(o.now ? 'No steps yet' : o.st === null ? 'Nothing saved for this day' : 'No steps');
      const top = Math.max(0, ...A.C.map(d => d.steps)); f = [['In a row now', days_(R.now)], ['Best run of 10,000', days_(R.best)], ['Star days, 12,000 or more', num(A.over.filter(d => d.steps >= STAR).length)], ['Highest day', num(top)], ['All steps', num(Stats.total(k))], ['Distance, about', Pages.KM(Stats.total(k)) + ' km']];
    } else if (p === 1) {
      const how = j => j[3] === 'free' ? 'Forgiven' : j[3] === 'open' ? 'Still to do' : j[3] === 'own' ? j[4] ? `On time, at ${time(j[4])}` : 'On time' : j[3] === 'late' ? j[4] > j[2] ? `${many(j[4] - j[2], 'minute')} late, at ${time(j[4])}` : 'Late' : j[4] ? `Too late, at ${time(j[4])}` : 'Missed';
      h = o.list?.length ? o.list.map(j => row(MARK[j[3]] || OPEN, esc(j[0]), how(j), time(j[2]), j[3] === 'gone' ? 'gone' : '')).join('') : o.n ? Object.keys(HABIT).filter(x => o.e?.by?.[x]).map(x => { const d = o.e.by[x], n = d.own + d.late + d.gone; return row(MARK[d.gone ? 'gone' : d.late ? 'late' : 'own'], HABIT[x], [d.gone && `${d.gone} missed`, d.late && `${d.late} late`].filter(Boolean).join(', ') || 'On time', `${d.own + d.late} of ${n}`); }).join('') || none(`${o.did} of ${o.n} done${o.e?.late ? `, ${o.e.late} of them late` : ''}`) : none(o.soon ? `It starts on ${Trial.dayOf(o.at)}` : o.rest ? 'A day off' : o.off ? `${esc(S.name)} was with a sitter` : o.now ? 'No jobs today' : o.e ? 'No jobs that day' : 'Nothing saved for this day');
      if (o.c !== undefined && o.n) h += `<p class="dy_c"><span>${o.now ? 'Coins so far' : 'Coins for these jobs'}</span><span>${num(o.c)}</span></p>`;
      f = [['In a row now', days_(s.streak || 0)], ['Best run', days_(s.best || 0)], ['Days with every job done', num(A.over.filter(d => d.j === 1).length)]];
    } else {
      const T = l.d?.[key(o.at)] || [], M = k === 'kid' ? S.kidLearn : S.learn; h = T.length ? T.map(([n, r, of]) => row('', n === 'mix' ? 'Quick five' : LESSONS[n]?.name || 'A lesson', '', `${r} of ${of} right`)).join('') : none(o.L ? 'A lesson done' : o.now ? 'No lesson yet' : o.l === null ? 'Nothing saved for this day' : 'No lesson');
      f = [['In a row now', days_(A.al)], ['Best run', days_(l.best)], ['Lessons done', `${Object.keys(M || {}).length} of ${LESSONS.length}`]];
    }
    return `<div class="dy_p ${'abc'[p]}"><div>${h}</div><h4>Since day 1</h4>${f.map(q => F(...q)).join('')}</div>`;
  }
  const many = (n, a) => `${n} ${n === 1 ? a : a + 's'}`;
  function card(k = who5()) {
    const A = all(k), O = OP(), last = A.C.length - 1, i = O.dAt === null || O.dAt > last ? last : O.dAt, o = A.C[i], p = O.ring, M = months(A), z = M.length > 1 ? O.zoom : 0, f = ['st', 'j', 'l'][p] || 'j', C = 2 * Math.PI * 16.5, tr = l => l.length, LS = A.l.d?.[key(o.at)] || [];
    const ring = ([q, mid, name, sub], n) => `<button data-ring="${n}" class="${'abc'[n]}" aria-expanded="${p === n}"><span class="dy_w"><svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="16.500"/>${q > 0 ? `<circle class="v" cx="20" cy="20" r="16.500" stroke-dasharray="${(Math.min(1, q) * C).toFixed(1)} 200"/>` : ''}</svg><b>${mid}</b></span><strong>${name}</strong><small>${sub}${down}</small></button>`, pc = q => Math.min(100, Math.floor(q * 100 + 1e-6)) + '%', nl = LS.length || +!!o.L, gap = o.st === null && !o.now && !o.steps;
    const rings = [[o.steps / GOAL, gap ? '–' : pc(o.steps / GOAL), 'Steps', gap ? 'Not saved' : num(o.steps)], [o.n ? o.did / o.n : 0, o.n ? pc(o.did / o.n) : '–', 'Jobs', o.n ? `${o.did} of ${o.n}` : o.soon ? 'Not yet' : o.rest ? 'Day off' : 'No jobs'], [nl ? 1 : 0, String(nl), 'Lessons', nl ? 'Done' : o.now ? 'Not yet' : 'None']].map(ring).join('');
    const month = n => { const [a, b] = M[n], W = Array.from({ length: Math.min(7, b - a) }, (_, q) => wd(atOf(A, a + q))), even = !A.len || A.C.every((d, q) => wd(d.at) === W[q % 7]); return `<div class="dy_m" role="group" aria-label="${A.len ? 'All days' : `Month ${n + 1}`}. Tap a day to see it">${A.len ? '' : `<p class="dy_t"><b>Month ${n + 1}</b><span>${short(A.D1 + a)} to ${short(A.D1 + b - 1)}</span></p>`}${even ? `<div class="dy_h" aria-hidden="true">${W.map(q => `<span>${DAY[q][0]}</span>`).join('')}</div>` : ''}<div class="dy_g">${Array.from({ length: b - a }, (_, q) => dot(A, a + q, i, f, p)).join('')}</div></div>`; };
    const cols = A.C.length <= 200 ? 14 : A.C.length <= 420 ? 21 : 28, at_ = M.findIndex(([a, b]) => i >= a && i < b), y0 = dt(A.D1).getUTCFullYear();
    const grid = z === 2 ? `<p class="dy_t"><b>All days</b><span>Since ${short(A.D1)} ${y0}</span></p><div class="dy_g s" style="--n:${cols}" role="group" aria-label="All days. Tap one to see it">${A.C.map((_, q) => dot(A, q, i, f, p, 1)).join('')}</div>` : z === 1 ? M.map((_, n) => month(n)).reverse().join('') : month(at_);
    const Q = (c, t, x = '') => `<span>${c === 'hot' ? fire(17) : `<i class="dy_o ${c}">${x}</i>`}${t}</span>`, keyL = [[Q('ok', '10,000'), Q('no', 'Less'), Q('ok', '12,000', STAR_)], [Q('ok', 'Done'), Q('no', 'Not done')], [Q('ok', 'Done'), Q('no', 'None')]][p] || ['<span class="t">All jobs</span>', Q('ok', 'Done'), Q('no', 'Not done')];
    return `<section class="dy_ ${'abc'[p] || ''}" data-look="${LOOK}"><div aria-live="polite"><p class="dy_d"><b>Day ${num(i + 1)}</b> <span>${A.len ? `of ${A.len}` : 'together'}</span></p><p class="dy_u"><span>${full(o.at)}</span>${i !== last ? `<button data-dy="${last}" class="bk">${A.C[last].now ? 'Today' : 'Last day'}</button>` : ''}</p></div>
      <div class="dy_3" role="group" aria-label="This day">${rings}</div>${p >= 0 ? panel(A, o, p) : ''}
      <div class="dy_z${z === 1 ? ' all' : ''}" data-zoom>${grid}</div><p class="dy_k">${keyL.join('')}${Q('hot', 'Streak')}</p>
      ${M.length > 1 ? z ? `<div class="dy_b"><button data-z="0">Show less<svg class="cv dn up" viewBox="0 0 16 10" width="15" height="9" aria-hidden="true"><path d="M2 2l6 6 6-6"/></svg></button><button data-z="${z === 2 ? 1 : 2}">${z === 2 ? 'Zoom in' : 'Zoom out'}</button></div>` : `<div class="dy_b"><button data-z="1">Show all<svg class="cv dn" viewBox="0 0 16 10" width="15" height="9" aria-hidden="true"><path d="M2 2l6 6 6-6"/></svg></button></div>` : ''}</section>`;
  }
  // only the card is written again, so nothing else on the page moves
  function draw(sel) { const w = main.querySelector('.dyw_'); if (!w) return; const e = w.querySelector('.dy_z'), y = e?.scrollTop || 0, z = e?.classList.contains('all'), top = main.scrollTop; w.innerHTML = card(); main.scrollTop = top; const n = w.querySelector('.dy_z'); if (z && n.classList.contains('all')) n.scrollTop = y; bind_(); if (sel) w.querySelector(sel)?.focus({ preventScroll: true }); }
  function bind_() {
    const w = main.querySelector('.dyw_'); if (!w) return; const O = OP(), many_ = !!w.querySelector('[data-z]');
    on('[data-ring]', b => { const n = Number(b.dataset.ring); O.ring = O.ring === n ? -1 : n; draw(`[data-ring="${n}"]`); }, w); on('[data-dy]', b => { const n = Number(b.dataset.dy); O.dAt = n; draw(`.dy_g [data-dy="${n}"]`); }, w);
    const zoom = (n, s) => { if (O.zoom === n) return; O.zoom = n; draw(s); }; on('[data-z]', b => zoom(Number(b.dataset.z), '.dy_b button'), w);
    // two fingers: closer together shows all days at once, further apart goes back. The buttons do the same
    const g = w.querySelector('[data-zoom]'), far = e => Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); let f0 = 0, roll = 0; const go2 = out => zoom(out ? 2 : O.zoom === 2 ? 1 : 0), inside = () => g.classList.contains('all') && g.scrollHeight > g.clientHeight + 2;
    g.addEventListener('touchstart', e => { f0 = e.touches.length === 2 ? far(e) : 0; if (inside() && g.scrollTop > 0) e.stopPropagation(); }, { passive: true });
    g.addEventListener('touchmove', e => { if (e.touches.length !== 2) return; if (e.cancelable) e.preventDefault(); if (!f0 || !many_) return; const r = far(e) / f0; if (r < .8 || r > 1.25) { f0 = 0; go2(r < 1); } }, { passive: false });
    g.addEventListener('gesturestart', e => e.preventDefault());
    g.addEventListener('wheel', e => { if (e.ctrlKey) { e.preventDefault(); e.stopPropagation(); if (!many_) return; roll += e.deltaY; if (Math.abs(roll) > 40) { const o = roll > 0; roll = 0; go2(o); } return; } if (inside() && (e.deltaY < 0 ? g.scrollTop > 0 : g.scrollTop + g.clientHeight < g.scrollHeight - 1)) e.stopPropagation(); }, { passive: false });
  }
  return { card: () => `<div class="dyw_">${card()}</div>`, bind: bind_, today, jobsLine, closed, learned, all, fresh: () => { S.day1 = dayNo(); } };
})();
