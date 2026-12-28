// keeping to the schedule by yourself: the talk at the start, the 15 minutes, the toilet alarm, the tricks and the two statistics pages.
// the rules (brand/GAME-PLAN.md): nothing is said before or at the set time. 15 minutes later comes one message. Forgetting is worse than late.
// Not his, only suggested so far: forgotten = 2 hours after the time, 2/1/0 points, half an hour early still counts, no message to the parent.
const GRACE = 15, LOST = 120;
const DOGS = [['French bulldog', 60], ['greyhound', 60], ['cocker spaniel', 60], ['Rottweiler', 120]];
const trial = t => test() && !!S.kid && t.who === S.kid.name;
// how a job went. own: without a reminder. late: after the message. gone: forgotten. '': still open. over: the day has ended
// went: only the time. sortOf: a toilet break that was too short counts as late until the missing minutes are made up
const sortOf = (t, over) => { const s = went(t, over); return s === 'own' && t.done?.left ? 'late' : s; };
const went = (t, over) => t.done ? t.done.t < (trial(t) ? t.at + GRACE : t.at + t.wait) ? 'own' : !trial(t) || t.done.t < t.at + LOST ? 'late' : 'gone' : over || S.t >= t.at + LOST ? 'gone' : '';
const asks = t => kidView() && test() ? isLate(t) || !!t.emg && isDue(t) : isDue(t);
const HOWDONE = { own: 'without a reminder', late: 'after the message', gone: 'very late' }, WENT = { own: 'On your own', late: 'Late', gone: 'Forgotten' };

/* ---------- time in the trial ---------- */
const crossed = (t, m, a, z) => t.at + m > a && t.at + m <= z;
function trialNotes(late, due, inGame) {
  if (!kidView()) return; // the grown-up isn't told: they would start reminding again. They see it in the statistics
  for (const t of due) if (t.emg) toiletAlarm(t); else if (S.alarms[t.id]) note('bell', 'Your alarm', `${t.name}, ${time(t.at)}`, () => go('dog'));
  if (late.length && !inGame) { const t = late[0]; note(KINDS[t.kind].icon, `${S.name} ${JOBS[t.kind][1] || 'is waiting'}`, late.length > 1 ? `${late.length} jobs are late.` : `${t.name} was at ${time(t.at)}.`, () => go('dog'), [['Do it now', () => { go('dog'); record(t.id); }]], { act: t.kind }); }
}
function toiletAlarm(t) { [0, 1, 2, 3, 4, 5].forEach(i => setTimeout(() => G.api.beep(i % 2 ? 660 : 880, .16, 'square', .06), i * 210)); note('tree', `${S.name} needs to go now!`, 'Wake up a grown-up and go out together.', () => go('dog'), null, { act: 'toilet' }); }
const newAlarm = at => ({ id: 'emg' + Date.now().toString(36), kind: 'toilet', name: 'Toilet alarm', at, who: S.kid.name, how: 'tap', wait: GRACE, rep: true, every: 'once', emg: 1, done: null });
// twice in a trial, on days nobody knows, early in the morning
const pickAlarms = () => { const n = S.kid.len; S.emg = [1 + Math.floor(Math.random() * 2), Math.max(4, Math.floor(n / 2) + Math.floor(Math.random() * (n / 2 - 1)))]; };
function morning() { if (test() && S.kid.joined && S.emg.includes(S.kid.days.length)) S.tasks.unshift(newAlarm(345 + Math.floor(Math.random() * 40))); }

/* ---------- each day is kept as numbers ---------- */
function dayLog(k, over) {
  const p = nameBy(k), free = S.stat[k]?.free, o = { own: 0, late: 0, gone: 0, min: free?.min || 0, all: free?.min || 0, steps: free?.steps || 0, by: {}, out: { n: 0, min: 0, late: 0, short: 0, made: 0, walk: 0 } };
  for (const t of S.tasks) { if (t.done?.min) { o.all += t.done.min; if (t.done.by === p) { o.min += t.done.min; o.steps += t.done.steps ?? t.done.min * 100; } } if ((t.done ? t.done.by : t.claim || t.who) !== p) continue; if (t.kind === 'toilet' && t.done && !t.mess) { const d = t.done, q = o.out; if (d.on) q.walk++; else if (d.out) { q.n++; q.min += d.out; q.late += Math.max(0, d.t - t.at); if (d.left) q.short++; if (d.made) q.made++; } } const s = sortOf(t, over); if (!s) continue; o[s]++; (o.by[t.kind] ||= { own: 0, late: 0, gone: 0 })[s]++; }
  return o;
}
const plus = L => L.reduce((a, d) => { for (const k of ['own', 'late', 'gone', 'min', 'all']) a[k] += d[k]; for (const x in d.by) for (const s in d.by[x]) (a.by[x] ||= { own: 0, late: 0, gone: 0 })[s] += d.by[x][s]; for (const k in a.out) a.out[k] += d.out?.[k] || 0; return a; }, { own: 0, late: 0, gone: 0, min: 0, all: 0, by: {}, out: { n: 0, min: 0, late: 0, short: 0, made: 0, walk: 0 } });
// the toilet breaks: how often, how long, how late
const outPart = o => !o.n && !o.walk ? '' : `<h3 class="sub">Toilet breaks</h3><div class="lines">${[['Breaks outside', o.n], ['On a walk', o.walk], ...(o.n ? [['Minutes each time', String(Math.round(o.min / o.n * 10) / 10)], ['Minutes late, on average', Math.round(o.late / o.n)], ['Too short', o.short + o.made], ['Made up later that day', o.made]] : [])].map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('')}</div>`;
const lastDays = (k, n) => [...(stat(k).log || []), dayLog(k)].slice(-n), sum3 = d => d.own + d.late + d.gone;
const split = d => `<span class="split" aria-hidden="true">${['own', 'late', 'gone'].map(s => d[s] ? `<i class="${s}" style="flex:${d[s]}"></i>` : '').join('')}</span>`;
const letter = back => 'SMTWTFS'[(((S.wd - back) % 7) + 7) % 7], needMin = () => breed().min, hrs = m => m % 60 ? hours(m) : `${m / 60} ${m === 60 ? 'hour' : 'hours'}`;
// two doors to the two things that are measured
function statTiles(k) {
  const w = plus(lastDays(k, 7)), t = dayLog(k), n = needMin(), you_ = k === who();
  return `<div class="pair stats"><button class="card" data-do="sched:${k}">${ic('clock')}<h3>Schedule</h3><b>${w.own}<small> of ${sum3(w)}</small></b><span>on ${you_ ? 'your' : 'their'} own</span>${split(sum3(w) ? w : { own: 0, late: 0, gone: 0 })}</button><button class="card" data-do="moves:${k}">${icA('paw')}<h3>Exercise</h3><b>${t.min}<small> min</small></b><span>${esc(S.name)} needs ${hrs(n)}</span><span class="split">${t.min ? `<i class="own" style="flex:${Math.min(n, t.min)}"></i>` : ''}<i style="flex:${Math.max(0, n - t.min)}"></i></span></button></div>`;
}
// how the jobs went, and whether the dog walked enough: cards in the statistics (stats.js)
function jobsParts(k) {
  const L = lastDays(k, 14), w = plus(L.slice(-7)), was = L.length > 7 ? plus(L.slice(0, -7)) : null, K = Object.entries(w.by).sort((a, b) => b[1].gone - a[1].gone || b[1].late - a[1].late), bad = K[0] && (K[0][1].gone || K[0][1].late) ? K[0] : null, you_ = k === who(), off = 14 - L.length, s = stat(k);
  return { jobs: `<p class="huge"><b>${w.own}</b> of ${sum3(w)}</p><p>on ${you_ ? 'your' : 'their'} own in the last 7 days${was && sum3(was) ? `. The week before: ${was.own} of ${sum3(was)}` : ''}</p>${split(w)}<ul class="keys">${['own', 'late', 'gone'].map(s => `<li><i class="${s}"></i>${s === 'own' && !you_ ? 'On their own' : WENT[s]}<b>${w[s]}</b></li>`).join('')}</ul>
      <div class="cols" role="img" aria-label="The last ${L.length} days, one square for each job">${Array.from({ length: 14 }, (_, i) => { const d = L[i - off]; return `<span>${d ? ['own', 'late', 'gone'].map(s => `<i class="${s}"></i>`.repeat(d[s])).join('') : ''}<em>${letter(13 - i)}</em></span>`; }).join('')}</div><p class="mut small" style="margin-top:12px">${test() ? 'On your own is up to 15 minutes after the time. Late is after the message, or a toilet break that was too short. Forgotten is two hours after.' : 'On your own is before the time a missed job is reported.'}</p>`,
    kinds: `${K.length ? K.map(([x, d]) => `<div class="habit">${icA(KINDS[x].icon)}<span>${HABIT[x]}</span>${split(d)}<b>${d.own}/${sum3(d)}</b></div>`).join('') : '<p>No jobs yet this week.</p>'}${bad ? `<p style="margin-top:12px">${HABIT[bad[0]]}: ${bad[1].gone ? 'forgotten most' : 'late most often'}.</p>` : ''}
      <div class="lines"><div><span>In a row, nothing missed</span><b>${s.streak} ${s.streak === 1 ? 'day' : 'days'}</b></div><div><span>Longest run</span><b>${s.best} ${s.best === 1 ? 'day' : 'days'}</b></div><div><span>Jobs done in all</span><b>${s.all}</b></div></div>${outPart(w.out)}` };
}
function walkPart(k) {
  const L = lastDays(k, 7), t = L.at(-1), n = needMin(), avg = Math.round(L.reduce((a, d) => a + d.min, 0) / L.length), ok = DOGS.filter(d => d[1] <= avg).map(d => d[0]), no = DOGS.filter(d => d[1] > avg).map(d => d[0]), you_ = k === who(), list = A => A.join(', ').replace(/, ([^,]*)$/, ' or $1');
  return `<p class="huge"><b>${t.min}</b> min today</p><p>${esc(S.name)} needs ${hrs(n)} a day.${t.all > t.min ? ` With everyone’s walks: ${hours(t.all)}.` : ''}</p><span class="split">${t.min ? `<i class="own" style="flex:${Math.min(n, t.min)}"></i>` : ''}<i style="flex:${Math.max(0, n - t.min)}"></i></span>
    <p>Enough on ${L.filter(d => d.min >= n).length} of the last ${L.length} ${L.length === 1 ? 'day' : 'days'}.</p><h3 style="margin-top:18px">Which dog could that be?</h3><p>${avg} minutes a day is ${ok.length ? `enough for a ${list(ok)}` : 'not enough for any of these dogs yet'}.${no.length ? ` A ${list(no)} needs more.` : ''}</p>`;
}

/* ---------- the talk at the start ---------- */
const walkMins = { 10: '10 min', 20: '20 min', 30: '30 min', 45: '45 min', 60: '1 hour', 90: '1 h 30' };
const timesList = () => `<div class="group times">${S.tasks.filter(t => !t.emg).map(t => `<div class="row"><button class="tick" role="checkbox" aria-checked="${!t.off}" data-off="${t.id}" aria-label="${esc(t.name)}">${ic('tick')}</button><div class="t"><b>${esc(t.name)}</b>${t.kind === 'walk' ? `<select data-plan="${t.id}" aria-label="How long">${Object.entries(walkMins).map(([m, l]) => `<option value="${m}"${t.plan == m ? ' selected' : ''}>${l}</option>`).join('')}</select>` : ''}</div><input type="time" data-at="${t.id}" value="${time(t.at)}" aria-label="Time for ${esc(t.name)}"></div>`).join('')}</div>`;
function bindTimes() {
  on('[data-off]', b => { const t = job(b.dataset.off); t.off = !t.off; b.setAttribute('aria-checked', String(!t.off)); save(); }, main);
  main.querySelectorAll('[data-at]').forEach(i => { i.onchange = () => { const [h, m] = i.value.split(':').map(Number); if (i.value) { job(i.dataset.at).at = hm(h, m); save(); } }; }); main.querySelectorAll('[data-plan]').forEach(i => { i.onchange = () => { job(i.dataset.plan).plan = Number(i.value); save(); }; });
}
const keepTimes = () => { S.tasks = S.tasks.filter(t => !t.off).sort((a, b) => a.at - b.at); };
Object.assign(STEPS, {
  talk: () => ['parent', `<h1>Talk about it first</h1><p class="mut">Sit down with ${esc(S.kid.name)} for ten minutes.</p><ul class="ask">${['Who is home, and when?', 'What happens on school days?', 'Who feeds him when you’re at a friend’s?', 'How much of the walking is yours?'].map(q => `<li>${q}</li>`).join('')}</ul><p>Then one of you writes the schedule.</p><button class="go" id="mine">I’ll write it</button><button class="two" id="theirs" style="margin-top:9px">${esc(S.kid.name)} writes it</button>`, () => { $('mine').onclick = () => { S.by = 'parent'; step('times'); }; $('theirs').onclick = () => { S.by = 'kid'; begin(); pickAlarms(); save(); codeSheet(); }; }],
  times: () => ['talk', `<h1>${esc(S.kid.name)}’s schedule</h1><p class="mut">Untick what you’ll do yourself. The times are what you expect.</p>${timesList()}<div class="dock"><button class="go" id="ok">Send it to ${esc(S.kid.name)}</button></div>`, () => { bindTimes(); $('ok').onclick = () => { keepTimes(); begin(); pickAlarms(); save(); codeSheet(); }; }],
  kidplan: () => S.by === 'kid'
    ? ['me-kid', `<h1>Your schedule</h1><p class="mut">Set the times the way you agreed.</p>${timesList()}<div class="dock"><button class="go" id="ok">This is my schedule</button></div>`, () => { bindTimes(); $('ok').onclick = () => { keepTimes(); joined(); }; }]
    : ['me-kid', `<h1>Your schedule</h1><p class="mut">Read it together. You can always find it in My jobs.</p><div class="group">${S.tasks.map(t => `<div class="row"><time>${time(t.at)}</time><div class="t"><b>${esc(t.name)}</b>${t.plan ? `<span class="s">${hours(t.plan)}</span>` : ''}</div></div>`).join('')}</div><div class="dock"><button class="go" id="ok">We agreed this</button></div>`, () => { $('ok').onclick = joined; }],
});
function joined() {
  S.kid.joined = true; S.step = 'who'; S.tab = 'dog'; if (test() && !LIVE) S.t = hm(7); save(); render(); Room.mood();
  note('phone', `Hi ${S.kid.name}`, test() ? `Nobody will remind you at the set times. ${S.name} counts on you.` : `${S.name} is happy to see you.`);
}

/* ---------- tricks (round 24): a new one for every day you come back. Lessons no longer teach them ---------- */
// S.trk = { L: [what he can do], d: the day of the last one, new: nobody has seen it yet, told: said that he knows them all }. A day you miss takes nothing away
const ALLTRICKS = ['bow', 'spin', 'speak', 'tail', 'treat', 'beg', 'howl', 'shake', 'roll', 'stay', 'moon', 'dead', 'sneeze', 'crawl', 'free', 'paw', 'slippers', 'dance'];
function trk() {
  if (S.trk) return S.trk; const old = S.tricks || ['spin', 'speak', 'bow', 'beg', 'treat', 'crawl', 'slippers', 'dance'].slice(0, Math.floor((stat().good || 0) / 2)), M = { ...S.learn, ...S.kidLearn };   // from before: what lessons, good days and presents taught him
  return S.trk = { L: ALLTRICKS.filter(k => TEACHES.indexOf(k) in M || old.includes(k) || S.moves?.includes(k)), d: '' };
}
const canDo = k => trk().L.includes(k), known = () => ALLTRICKS.filter(canDo), nextLesson = () => { const M = marks(), i = LESSONS.findIndex((_, i) => !(i in M)); return kidView() && !S.kid.rules.play ? -1 : i; };
const tricks = () => { const L = known(), n = ALLTRICKS.length - L.length; return `<h3 class="sh">Tricks</h3><div class="toys">${L.map(k => `<button class="spot trk" data-do="trick:${k}"><span><img class="sq" src="${pic(S.dog, TRICKS[k][2])}" alt=""></span>${TRICKS[k][1]}</button>`).join('')}</div><p class="mut" style="margin-top:9px">${n ? 'Come back tomorrow for a new one.' : 'He knows them all. Hold a finger on him and he does two in a row.'}</p>${window.Fun && !Fun.on && !Home.kit.asleep() ? '<button class="two" data-do="party" style="margin-top:12px">Invite his friends</button>' : ''}`; };
const teachHim = k => { const T = trk(); if (!T.L.includes(k)) T.L = [...T.L, k]; };
// looked at when the app opens, when it comes back to the front, and when a day ends
function newTrick() {
  if (!S.setup || carer()) return; const T = trk(), h = dayKey() + '|' + (S.skip || 0); if (T.d === h) return; T.d = h; const k = ALLTRICKS.find(k => !T.L.includes(k)); if (k) { teachHim(k); T.new = k; } else if (!T.told) { T.told = 1; T.all = 1; } save();
}
// said when you are with him and nothing else is on the screen (steps.js asks)
function tellTrick() {
  const T = trk(); if (!T.new && !T.all || T.said === T.d || test() && parent()) return false; T.said = T.d; T.all = 0; save(); const k = T.new;
  note('star', k ? `New trick: ${TRICKS[k][0].toLowerCase()}` : 'He knows every trick', k === 'free' ? 'Outside, tap him once and choose No lead.' : k ? 'Hold a finger on him to see it.' : 'Hold a finger on him and he does two in a row.', () => { go('dog'); if (k && k !== 'free') Home.ACT.trick(k); }, null, k ? { img: `<img class="sq" src="${pic(S.dog, TRICKS[k][2])}" alt="" style="height:48px">` } : null); return true;
}
document.addEventListener('visibilitychange', () => document.hidden || newTrick()); addEventListener('focus', () => newTrick()); setInterval(() => document.hidden || newTrick(), 60000); setTimeout(newTrick, 0);
Object.assign(Home.ACT, { showtrick: k => { busy = false; go('dog'); setTimeout(() => Home.ACT.trick(k), 420); }, trickday: () => { trk().d = trk().said = ''; newTrick(); save(); go('dog'); }, prizes: () => { if (sheet.open) sheet.close(); Home.things('prizes'); } });

/* ---------- what the child can do at any time. Nothing here says what is due ---------- */
const CARE = [['toilet', 'Toilet', 'tree'], ['food', 'Food', 'bowl'], ['water', 'Water', 'drop'], ['walk', 'Walk', 'paw'], ['teeth', 'Teeth', 'brush'], ['paws', 'Paws', 'wipe']];
const NOTNOW = { food: () => `${S.name} has had enough food`, water: () => `The water is still fresh`, walk: () => `No walk now. Look in My jobs`, toilet: () => `${S.name} doesn’t need to go`, teeth: () => 'His teeth are clean', paws: () => 'His paws are clean' };
Object.assign(Home.ACT, {
  bell: id => { S.alarms[id] = !S.alarms[id]; save(); render(); }, alarm: () => { const t = newAlarm(S.t); S.tasks.unshift(t); save(); go('dog'); toiletAlarm(t); },
  give: k => { Home.st.step = 'free'; if (k === 'paws') return Home.wipe(); if (owed(k)) return Quest.bowl(k); const lf = k === 'toilet' && S.tasks.find(q => q.done?.left); if (lf) return Out.sheet(lf); const t = S.tasks.filter(q => q.kind === k && !q.done && mine(q) && S.t >= q.at - 30).sort((a, b) => a.at - b.at)[0]; if (t) return record(t.id); Home.say(NOTNOW[k](), 2200); },
});
// the test button: two weeks that look like a real child's
function fillLog(k) {
  const s = stat(k), f = { kid: 1, you: 1, jo: .7, sib: .75 }[k], kinds = { food: 2, water: 1, toilet: 2, walk: 2, teeth: 1 }, rnd = n => Math.random() < n; s.log = [...Array.from({ length: 120 }, (_, j) => {
    // four months: slowly better, less at the start of the week, a week of rain, and two weeks of jobs at the end
    const at = dayNo() - 120 + j, w = new Date(at * 864e5).getUTCDay(), i = j - 107, wet = j > 60 && j < 67; const o = { own: 0, late: 0, gone: 0, min: 0, all: 0, by: {} }; if (i >= 0) for (const x in kinds) for (let n = 0; n < kinds[x]; n++) { const g = rnd(x === 'water' ? .28 : .07) && i < 11 / f ? 'gone' : rnd((.34 - i * .02) / f) ? 'late' : 'own'; o[g]++; (o.by[x] ||= { own: 0, late: 0, gone: 0 })[g]++; } o.min = rnd(.06 / f) ? 0 : f * Math.max(5, Math.round((needMin() * (.45 + j / 120 * .55) * (w === 1 || w === 2 ? .75 : w === 0 || w === 6 ? 1.25 : 1) * (wet ? .35 : 1) + (Math.random() - .5) * needMin() * .4) / 5) * 5); o.min = Math.round(o.min); o.steps = o.min * 100 + Math.floor(Math.random() * 90); o.at = at; o.all = o.min + (rnd(.5) ? 30 : 0); const T_ = o.by.toilet; if (T_) { const n = T_.own + T_.late, m = n && rnd(.2) ? 1 : 0; o.out = { n, min: n * BREAK + Math.floor(Math.random() * 3), late: T_.late * 24 + T_.own * 6, short: 0, made: m, walk: 0 }; } return o; })]; delete s.base; s.good = Math.max(s.good || 0, 9);
}
