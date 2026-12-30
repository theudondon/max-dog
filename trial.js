// Round 45, part 2. The days of the trial: what counts, days off, forgiven jobs, early wake-ups, the weeks, and the photos on this phone.
// S.kid.log[i]: day i+1 = { dn, wd, j: [[name, kind, time, own|late|gone, forgiven, id]], n: the note of the parent }. S.kid.days[i] is its percentage.
// S.off: { day number: {n: note} } a day off. S.pause: the trial stands still. S.help: { id, why, at, dn } the child asked for help. S.olog: the same days for somebody with a dog of their own
const Trial = window.Trial = (() => {
  const off = (dn = S.dn) => !!S.pause || !!S.off?.[dn], on_ = () => test() && !!S.kid?.joined, log = () => S.kid.log ||= [], P_ = { own: 1, late: .5, gone: 0 };
  // the first day can be later than today: until then no job counts (S.off with first: 1). from: the day number of day 1, 0 when it has begun
  const from = () => { let n = S.dn; if (!on_() || S.kid.days.length || !S.off?.[n]?.first) return 0; while (S.off[n]?.first) n++; return n; }, dayOf = (n, o = { weekday: 'long', day: 'numeric', month: 'long' }) => new Date(n * 864e5).toLocaleDateString('en-GB', { timeZone: 'UTC', ...o }).replace(',', '');
  // the message of a new day, before and on day 1. True: it was said
  function hello() { const n = from(), of = { of: S.dn }; if (n) { note('dog', n - S.dn === 1 ? 'It starts tomorrow' : `${n - S.dn} days to go`, `Day 1 with ${S.name} is ${dayOf(n)}.`, null, null, of); return true; } if (on_() && !S.kid.days.length && S.off?.[S.dn - 1]?.first && !S.pause) { const t = [...S.tasks].filter(t => !t.emg).sort((a, b) => a.at - b.at)[0]; note('dog', 'It starts today', t ? `The first job is at ${time(t.at)}.` : `Day 1 with ${S.name}.`, null, null, of); return true; } return false; }
  const jobs_ = L => L.filter(t => (test() ? Plan.counts(t) : t.kind !== 'med' && t.rep !== false) && !t.mess).sort((a, b) => a.at - b.at), entry = L => jobs_(L).filter(t => !test() || !t.done || t.done.by === S.kid.name).map(t => [t.name, t.kind, t.at, sortOf(t, true) || 'gone', S.help?.id === t.id && !t.done ? 1 : 0, t.id]);
  const scoreOf = d => { const L = d.j.filter(q => !q[4]); return L.length ? Math.round(L.reduce((a, q) => a + P_[q[3]], 0) / L.length * 100) : 100; };
  const pad_ = () => { const L = log(), n = S.kid.days.length; while (L.length < n) L.unshift(null); if (L.length > n) L.length = n; return L; };
  // what the numbers of a stretch of days are: jobs on time, late, forgotten, good days. now: with today as it stands
  function sum(a = 0, z = 1e9, now) {
    const L = pad_().slice(a, z), o = { own: 0, late: 0, gone: 0, all: 0, good: S.kid.days.slice(a, z).filter(v => v >= Aim.GOOD).length, days: S.kid.days.slice(a, z).length, by: {} }, add = q => { if (q[4]) return; o[q[3]]++; o.all++; const b = o.by[q[5]] ||= { name: q[0], kind: q[1], own: 0, late: 0, gone: 0 }; b[q[3]]++; b.name = q[0]; };
    for (const d of L) if (d) d.j.forEach(add); if (now && !Aim.over()) jobs_(S.tasks).filter(t => (!t.done || t.done.by === S.kid.name) && sortOf(t)).forEach(t => add([t.name, t.kind, t.at, sortOf(t), 0, t.id])); return o;
  }
  const weeks = () => Math.ceil(S.kid.days.length / 7), week = w => sum(w * 7, w * 7 + 7), forgive = (i, L, n) => { const d = pad_()[i]; if (!d) return; d.j.forEach((q, k) => { if (q[3] !== 'own') q[4] = L.includes(k) ? 1 : 0; }); d.n = n; S.kid.days[i] = scoreOf(d); save(); };
  // the day a line of the log was: today minus so many days, days off left out
  const dateOf = d => { const t = D.today(); t.setDate(t.getDate() - (S.dn - d.dn)); return t; };
  // who has done least well lately: the job that needs some help, and the one that went best
  const worst = o => Object.entries(o.by).map(([id, q]) => ({ id, ...q, n: q.own + q.late + q.gone, bad: q.late * .5 + q.gone })).filter(q => q.bad > 0 && !/^emg/.test(q.id) && (!test() || job(q.id) || S.rest.some(t => t.id === q.id))).sort((a, b) => b.bad / b.n - a.bad / a.n || b.bad - a.bad)[0], best = o => Object.entries(o.by).map(([id, q]) => ({ id, ...q, n: q.own + q.late + q.gone })).filter(q => q.own === q.n && q.n > 1);

  // a day for the log. w: an early wake-up, 1 = got up for it, 0 = slept on. It does not change the percentage
  const close_ = () => { const e = S.tasks.find(t => t.emg), day = { dn: S.dn, wd: S.wd, j: [...entry(S.tasks), ...(S.free || [])], w: e ? Number(sortOf(e, true) === 'own') : null }; if (S.help && S.help.dn === S.dn) day.n = S.help.why; return day; };

  /* ---------- the day is over ---------- */
  { const was = newDay; newDay = () => {
    const t = on_() && !Aim.over(), rest = off(), n0 = t ? S.kid.days.length : 0; let day = null; if (t && !rest) { pad_(); day = close_(); }
    if (!test() && !rest) S.olog = [...(S.olog || []), { dn: S.dn, wd: S.wd, j: entry(S.tasks), min: dayLog('you', true).all }].slice(-28); Shots.keep(); S.free = []; if (S.help && S.help.dn === S.dn) S.help = null;
    was(); for (const q of [...S.tasks, ...S.rest]) if (q.back && S.dn >= q.back.dn) { q.at = q.back.at; if (q.back.plan) q.plan = q.back.plan; if (q.back.days.length < 7) q.days = q.back.days; else { delete q.days; q.every = 'day'; } delete q.back; }
    if (day) { log().push(day); S.kid.days[n0] = scoreOf(day); } if (t || !test()) Full.settle(); save(); if (t) after(n0, rest); if (!test() && S.wd === 1) S.said = { ...S.said, sun: 0 };
  }; }
  function after(n0, rest) {
    const n = S.kid.days.length, len = S.kid.len, u = Plan.get().upd, C = S.kid.name; if (rest || n === n0) return; if (n >= len) return; if (n % 7 === 0) { const w = n / 7 - 1, g = week(w).good; if (g < u.warn) note('chart', 'Time to check the challenge', `${g} good ${g === 1 ? 'day' : 'days'} this week. Get a parent and look at it together.`, () => Parent.enter('check')); else if (u.week) note('chart', `Week ${w + 1} results are ready`, 'Go over them with a parent. It takes 5 minutes.', () => Parent.enter('week:' + w)); }
    if (len - n === 7 && Plan.left().length) { const L = Plan.left(); note('dog', `One week left with ${S.name}`, `${L.length === 1 ? 'One place' : `${NUM[L.length] || L.length} places`} in his profile ${L.length === 1 ? 'is' : 'are'} still empty: ${words(L)}. You need ${L.length === 1 ? 'it' : 'them'} to pass.`, () => Full.open('max6')); }
  }
  const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'], SAY = { park: 'the dog park', vet: 'the vet', night: 'the 24-hour vet', ins: 'insurance', food: 'his food', jabs: 'the jabs' }, words = L => { const A = L.map(k => SAY[k]); return A.length < 2 ? A[0] || '' : A.slice(0, -1).join(', ') + ' and ' + A.at(-1); };
  // Sunday evening, for somebody with a dog of their own
  { const was = pass; pass = min => { const a = S.t; was(min); if (S.setup && !test() && !S.away && S.wd === 0 && !S.said?.sun && (a < 1215 && S.t >= 1215 || S.t < a && a < 1215) && (S.olog || []).length > 1) { S.said = { ...S.said, sun: 1 }; save(); const o = Owner.week(); note('chart', `Your week with ${S.name}`, `${o.own} of ${o.all} jobs on time. Take a minute to look back.`, () => Full.open('oweek')); } }; }

  /* ---------- help, a day off, a break ---------- */
  const WHY = ['I feel ill', 'It isn’t safe outside', 'I don’t know how', 'I don’t have time', 'Something else'];
  function askFor(id, why) { S.help = { id, why, at: S.t, dn: S.dn }; S.snooze[id] = 1e4; save(); Room.mood(); }
  function helped() { const h = S.help; if (!h) return; delete S.snooze[h.id]; S.help = null; save(); Room.mood(); }
  function answer_(k) {
    const h = S.help, t = h && job(h.id); if (!h) return; if (k === 'day') { S.off = { ...S.off, [S.dn]: { n: h.why } }; helped(); return Full.settle(); } helped(); if (!t) return;
    if (k === 'do') { finish(t, { by: 'You' }, { still: 1, pour: 1 }); t.bowl = 0; S.free = [...(S.free || []), [t.name, t.kind, t.at, 'gone', 1, t.id]]; save(); } if (k === 'skip') { S.free = [...(S.free || []), [t.name, t.kind, t.at, 'gone', 1, t.id]]; S.tasks = S.tasks.filter(x => x !== t); S.rest.push(t); if (t.mess) t.mess = null; save(); Room.mood(); }
  }
  function again() { const k = S.kid, a = S.aim; k.days = []; k.log = []; S.aim = { len: k.len, days: [], got: 0, had: a?.had, box: a?.box }; S.off = {}; S.pause = 0; S.free = []; S.end = null; S.help = null; pickAlarms(); Full.settle(); save(); }
  const pause = v => { S.pause = v ? 1 : 0; Full.settle(); save(); };
  // the mornings nobody knows: spread over the days, never the first one
  pickAlarms = () => { const w = Plan.get().wake, n = S.kid.len; S.emg = []; if (!w.on) return; for (let i = 0; i < Math.min(w.n, n - 1); i++) { const a = 1 + Math.floor((n - 1) * i / w.n), z = Math.floor((n - 1) * (i + 1) / w.n); S.emg.push(a + Math.floor(Math.random() * Math.max(1, z - a))); } };
  morning = () => { const w = Plan.get().wake; if (on_() && !off() && w.on && (S.emg || []).includes(S.kid.days.length) && S.kid.days.length < S.kid.len) S.tasks.unshift(newAlarm(wakeAt(S.kid.days.length))); };
  return { from, dayOf, hello, close: close_, off, sum, weeks, week, forgive, dateOf, worst, best, log: pad_, scoreOf, WHY, askFor, helped, answer: answer_, again, pause, words, entry };
})();

// the photos of the jobs. On this phone only, in a place of their own, so the save stays small. S.keepShots: week, end or never
const Shots = window.Shots = (() => {
  const K_ = KEY + '-photos'; let L = null; const all = () => { if (!L) try { L = JSON.parse(localStorage.getItem(K_)) || []; } catch { L = []; } return L; };
  const put = () => { for (;;) try { localStorage.setItem(K_, JSON.stringify(L)); return; } catch { if (!L.length) return; L.shift(); } };
  const small = src => new Promise(ok => { const i = new Image(); i.onload = () => { const k = Math.min(1, 300 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .6)); }; i.onerror = () => ok(null); i.src = src; });
  async function keep() { const dn = S.dn, A = S.tasks.filter(t => t.done?.img).map(t => ({ dn, t: t.done.t, name: t.name, img: t.done.img, px: t.done.px })); all(); for (const q of A) { if (!q.px) q.img = await small(q.img); if (q.img) L.push(q); } clean_(); put(); }
  const clean_ = () => { const w = S.keepShots || 'end'; if (w === 'week') L = L.filter(q => S.dn - q.dn < 7); L = L.slice(-120); };
  const list = () => [...S.tasks.filter(t => t.done?.img).map(t => ({ dn: S.dn, t: t.done.t, name: t.name, img: t.done.img, px: t.done.px, id: t.id })), ...all()].sort((a, b) => b.dn - a.dn || b.t - a.t);
  function drop(q) { if (q.id) { const t = job(q.id); if (t?.done) { t.done.img = null; t.done.note = 'photo'; } save(); } else { all(); L = L.filter(x => x !== q); put(); } }
  return { keep, list, drop, clear: () => { L = []; put(); }, tidy: () => { all(); clean_(); put(); } };
})();
