// made by patch.py from ../../draft-3/app.js: the jobs, the family, the lessons and the records. The room itself is home.js
const $ = id => document.getElementById(id), main = $('main'), sheet = $('sheet');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => '&#' + c.charCodeAt(0) + ';');
const time = t => { t = ((t % 1440) + 1440) % 1440; return String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'); };
// inside the iPhone app the clock is the real one and messages are real
const PHONE = window.webkit?.messageHandlers?.dog, LIVE = !!PHONE;
const clock = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); }, dayKey = () => { const d = new Date(); return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`; };
const ME = { who: 'woman', hair: 'brown', top: 'coral', low: 'blue', skin: 'warm' };
const newLook = () => ({ deep: true, tone: 'full' });
const start = () => ({ v: 4, own: [...OWNED], use: { ...USED }, need: { toilet: 6, food: 8, water: 8, walk: 9, play: 6 }, me: { you: { ...ME }, kid: { ...ME, who: 'boy', top: 'yellow', low: 'green' } }, shelf: 'shop', setup: false, step: 'who', mode: 'own', view: 'you', r24: 1, dog: 'rottweiler', name: APP.dog, t: LIVE ? clock() : hm(16, 50), date: dayKey(), tab: 'dog', tasks: [], snooze: {}, away: null, planned: null, stays: [], owner: {}, skip: 0, emg: [], alarms: {}, by: 'parent', paws: null, kid: null, looks: { you: newLook(), kid: newLook(), carer: newLook() }, learn: {}, kidLearn: {}, rest: [], lists: [], wd: new Date().getDay(), stat: {}, dry: 0, dryBest: 0, accidents: true, rec: Object.fromEntries(RECORDS.flatMap(g => g[1].map(r => [r[0], r[2]]))) });
const KEY = 'pixel-dog-app-1'; let S = start();
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o?.v === 4) S = { ...S, ...o, rec: { ...S.rec, ...o.rec }, use: { ...S.use, ...o.use }, own: [...new Set([...S.own, ...(o.own || [])])] }; if (o?.v === 4 && !o.r24) { S.r24 = 1; [...S.tasks, ...S.rest].forEach(t => { if (t.done) t.free = 1; }); } } catch {}   // a save from before round 24: what was done today has had its coins the old way
document.title = APP.name;
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { try { localStorage.setItem(KEY, JSON.stringify({ ...S, tasks: S.tasks.map(t => t.done ? { ...t, done: { ...t.done, img: null } } : t) })); } catch {} } plan(); };

/* ---------- who is holding this phone ---------- */
const kidView = () => S.view === 'kid' && !!S.kid, carer = () => S.view === 'carer' && !!S.away, parent = () => !kidView() && !carer(), test = () => S.mode === 'kid';
const me = () => carer() ? S.away.who : kidView() ? S.kid.name : 'You';
const nm = (w, low) => w === me() ? (low ? 'you' : 'You') : w === 'You' ? (kidView() ? (low ? 'a grown-up' : 'A grown-up') : (low ? 'the owner' : 'The owner')) : w === 'Anyone' ? (low ? 'everyone at home' : 'Anyone') : w;
const look = () => S.looks[kidView() ? 'kid' : carer() ? 'carer' : 'you'];
const RANK = ['med', 'food', 'water', 'walk', 'teeth'];
const isLateAt = (t, at) => at >= t.at + t.wait, isLate = t => !t.done && isLateAt(t, S.t), isDue = t => !t.done && S.t >= t.at;
function troubles() { return S.tasks.filter(isLate).sort((a, b) => RANK.indexOf(a.kind) - RANK.indexOf(b.kind)); }
const turn = t => S.away ? S.away.who : t.claim || t.who;
const how = t => S.away ? (S.away.photos.includes(t.kind) ? 'photo' : t.kind === 'walk' ? 'type' : 'tap') : t.how;
// a child never records a tablet, and in a test only the child records anything
const mine = t => kidView() ? t.kind !== 'med' && [me(), 'Anyone'].includes(turn(t)) : carer() ? true : !S.away && (!test() || turn(t) === 'You');
const upNext = () => { const L = S.tasks.filter(t => !t.done && (parent() || mine(t))); return L.filter(isLate).sort((a, b) => RANK.indexOf(a.kind) - RANK.indexOf(b.kind))[0] || L.sort((a, b) => a.at - b.at)[0]; };
const everyone = () => [parent() ? 'you' : 'the owner', S.mode === 'own' && 'Jo', S.kid?.joined && S.kid.name, S.away?.who].filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1');
const job = id => S.tasks.find(t => t.id === id) || S.rest.find(t => t.id === id), forMe = t => mine(t) && [me(), 'Anyone'].includes(turn(t)), visible = () => kidView() ? S.tasks.filter(mine) : S.tasks;
const nameOf = t => t.mess ? 'Clean up' : t.name;
const question = t => t.mess ? `${S.name} had an accident` : KINDS[t.kind].ask.replace('NAME', S.name).replace('TASK', t.kind === 'other' ? t.name : t.name.toLowerCase());

/* ---------- messages ---------- */
let noteT, noteNow = null, held = false; const queue = [];
// x: { act: a kind of job, he acts it out. img: a picture of the thing it is about. coin: the coin }
// bowl: the job whose bowl it asks for. The message goes when that bowl is full
function note(icon, head, text, go, acts, x) { queue.push({ icon, head, text, go, acts, ...x }); if ($('note').hidden && !Tour_()) showNote(); }
// while he fills a bowl nothing covers it: an open message goes back in the row, and all of them come afterwards
const pouring = () => !!Quest.P && S.tab === 'dog', stale = n => !!n.bowl && job(n.bowl)?.bowl !== 1;
function noteTick() { const busy_ = pouring(); if (noteNow && !$('note').hidden && (busy_ || stale(noteNow))) { if (busy_ && !stale(noteNow)) queue.unshift(noteNow); showNote(); } else if (held && !busy_ && $('note').hidden && !Tour_()) showNote(); }
setInterval(() => noteTick(), 250);
// while the dog shows you round, messages wait
const Tour_ = () => typeof Tour !== 'undefined' && Tour.on;
function showNote() {
  const el = $('note'); clearTimeout(noteT); noteNow = null; if (pouring()) { held = queue.length > 0; el.hidden = true; return; } held = false;
  let n = queue.shift(); while (n && stale(n)) n = queue.shift(); if (!n) { el.hidden = true; return; } noteNow = n;
  el.hidden = true; void el.offsetWidth;
  el.innerHTML = `<div class="paper"><div class="top_"><button class="m">${n.act ? acting(n.act, 66) : n.img ? `<span class="ni">${n.img.startsWith('<') ? n.img : Home.tag(n.img, {}, Math.max(1, Math.min(3, Math.floor(48 / Math.max(ATLAS.r[n.img][2], ATLAS.r[n.img][3]) * 2) / 2)))}</span>` : n.coin ? `<span class="ni">${Home.coin(3)}</span>` : `<img class="sq" src="${pic(S.dog, 'sit')}" alt="">`}<div><b>${esc(n.head)}</b>${esc(n.text)}</div></button><button class="x" aria-label="Close"></button></div>${n.acts ? `<div class="acts">${n.acts.map((a, i) => `<button data-a="${i}" class="${i ? 'no' : 'yes'}">${a[0]}</button>`).join('')}</div>` : ''}</div>`; el.hidden = false;
  el.querySelector('.m').onclick = () => { showNote(); n.go?.(); }; el.querySelector('.x').onclick = showNote; on('[data-a]', b => { showNote(); n.acts[b.dataset.a][1](); }, el);
  noteT = setTimeout(showNote, n.acts ? 14000 : 4800);
}
// one question, answered without opening anything
function ask(t) {
  const photo = ['Photo', () => answer(t.id, 'photo')], yes = ['Yes', () => answer(t.id, 'yes')], no = ['Not yet', () => answer(t.id, 'no')];
  const h = how(t), acts = h === 'photo' ? [photo, no] : h === 'steps' ? [['Start the walk', () => { go('dog'); record(t.id); }], no] : test() ? [yes, no] : [yes, no, photo];
  note(KINDS[t.kind].icon, question(t), t.kind === 'walk' && t.plan ? `The plan is ${t.plan} minutes.` : `It was set for ${time(t.at)}.`, () => go('dog'), acts, { act: t.kind });
}
function answer(id, what, more = {}) {
  const t = S.tasks.find(x => x.id === id); if (!t || t.done) return; if (t.mess && what === 'yes') what = 'open';
  if (what === 'open') return go('dog');
  if (what === 'yes') { if (t.kind === 'toilet' && more.t == null && Out.asks()) return Out.asked(t, more); return finish(t, { quick: 1, ...more }); }
  if (what === 'photo') { if (more.img) return finish(t, { img: more.img }); go('dog'); return photoSheet(t); }
  const at = (more.t ?? S.t) + 30; S.snooze[id] = at; save(); note('bell', 'All right', at > S.t ? `You’ll be asked again at ${time(at)}.` : `${t.name} is still on the list.`);
}

/* ---------- time ---------- */
function pass(min) {
  window.Out?.pass(min);   // the clock moves for a toilet break too
  const from = S.t, to = from + min, was = troubles().length, open_ = S.tasks.filter(t => !t.done);
  const late = open_.filter(t => t.at + t.wait > from && t.at + t.wait <= to), due = open_.filter(t => t.at > from && t.at <= to && !isLateAt(t, to)), again = open_.filter(t => S.snooze[t.id] > from && S.snooze[t.id] <= to && !late.includes(t));
  Home.passed(from, to);
  // too late for the toilet: now there is something to clean up
  if (S.accidents) for (const t of (test() ? open_.filter(x => crossed(x, 45, from, to)) : late).filter(x => x.kind === 'toilet' && x.id !== S.brk?.id)) { t.mess = { art: t.id.charCodeAt(t.id.length - 1) % 2 ? 'puddle' : 'poo', x: 56, z: 8 }; Room.accident(t); }
  const inGame = S.tab === 'dog' && !busy && Home.st.step !== 'game';
  S.t = to; if (!LIVE) { queue.length = 0; if (late.length || due.length || again.length) { clearTimeout(noteT); $('note').hidden = true; } }
  if (!LIVE) {
    if (test()) trialNotes(late, due, inGame);
    else if (late.length && !(inGame && late.every(forMe))) {
      const m = late.find(t => t.kind === 'med'), t = late[0], text = `${m ? 'Check before giving a tablet. ' : ''}${test() ? (kidView() ? `${S.name} is waiting for you.` : `${S.kid.name} has been told too.`) : `Sent to ${everyone()}.`}`;
      note(KINDS[t.kind].icon, late.length > 1 ? `${late.length} things not recorded` : t.mess ? `${S.name} had an accident` : `${t.name} not recorded`, text, () => go('today'), late.length === 1 && mine(t) && t.kind !== 'med' && !t.mess ? [['Do it now', () => { go('dog'); record(t.id); }], ['It was done', () => alreadySheet(t.id)]] : null, { act: t.mess ? 'mess' : t.kind });
    }
    if (!test()) for (const t of [...again, ...due]) forMe(t) ? inGame || ask(t) : note(KINDS[t.kind].icon, `${t.name} now`, `${nm(turn(t))} ${turn(t) === 'Anyone' ? 'at home can do it.' : 'has been asked.'}`, () => go('dog'));
    window.Out?.remind(from, to, inGame);
    if (S.away?.report === 'day' && from < hm(21, 30) && to >= hm(21, 30)) note('list', `${S.away.who}’s report is ready`, `See how ${S.name}’s day went.`, reportSheet);
  }
  if (S.t >= 1440) { S.t -= 1440; newDay(); }
  save(); if (!sheet.open && !busy) render(); if (late.some(t => t.mess)) return; if (late.length || due.some(t => t.kind === 'toilet') || troubles().length !== was) Room.mood();
}
function newDay() {
  window.Out?.close(); S.tasks.forEach(t => t.bowl === 1 && filled(t, 1));   // a bowl nobody filled: the job was real, so its coins come anyway
  if (!LIVE) S.skip = (S.skip || 0) + 1; dayReport();
  if (test() && S.kid.joined && S.kid.days.length < S.kid.len) S.kid.days.push(dayScore());
  for (const k of ['you', 'kid', 'jo', 'sib']) closeDay(k); S.dn = dayNo(); S.paws = null; S.shut = {};
  S.dry = S.tasks.some(t => t.mess) ? 0 : S.dry + 1; S.dryBest = Math.max(S.dryBest, S.dry); S.wd = LIVE ? new Date().getDay() : (S.wd + 1) % 7;
  const all = [...S.tasks.filter(t => t.every !== 'once'), ...S.rest].map(t => ({ ...t, done: null, claim: null, mess: null, paid: 0, free: 0, bowl: 0 })); S.tasks = all.filter(t => activeOn(t, S.wd)); S.rest = all.filter(t => !activeOn(t, S.wd)); S.snooze = {}; Home.st.sel = null; morning();
  award('you'); award('kid'); newTrick();
  if (test() && S.kid.days.length >= S.kid.len) note('chart', 'The test is finished', `See how ${kidView() ? 'you' : S.kid.name} did.`, () => { S.view = 'you'; go('you'); if (S.kid) progressSheet(); }); else if (!stayNote()) note('dog', 'A new day', 'The list has started again.');
}

/* ---------- the child's score: on time counts whole, late counts half ---------- */
const mark = t => t.done ? ({ own: 1, late: .5 })[sortOf(t)] || 0 : 0;
const kidJobs = () => S.tasks.filter(t => t.kind !== 'med' && [S.kid.name, 'Anyone'].includes(t.who) && (!t.done || t.done.by === S.kid.name)), dayScore = () => { const L = kidJobs(); return !L.length ? 100 : Math.round(L.reduce((a, t) => a + mark(t), 0) / L.length * 100); };
const score = () => { const L = kidJobs().filter(t => sortOf(t)), now = L.length ? L.reduce((a, t) => a + mark(t), 0) / L.length * 100 : null, all = [...S.kid.days, ...(now === null || S.kid.days.length >= S.kid.len ? [] : [now])]; return all.length ? Math.round(all.reduce((a, b) => a + b, 0) / all.length) : null; };

/* ---------- what each person has done, and what it earns ---------- */
const newStat = () => ({ coins: 50, n: {}, all: 0, on: 0, min: 0, clean: 0, streak: 0, best: 0, hist: [], got: {} }), who = () => kidView() ? 'kid' : 'you', stat = (k = who()) => S.stat[k] ||= newStat();
// everybody whose numbers are kept: you, the child, Jo, and a brother or sister (S.sib, only in the made-up days so far)
const nameBy = k => k === 'you' ? 'You' : k === 'kid' ? S.kid?.name : k === 'jo' ? (test() ? null : 'Jo') : S.sib || null, keyOf = by => ['you', 'kid', 'jo', 'sib'].find(k => by && nameBy(k) === by) || null;
function credit(t, by = 1) {
  const d = t.done, k = d && keyOf(d.by); if (!k) return; const s = stat(k);
  s.all += by; if (d.t < t.at + t.wait && !d.left) s.on += by; if (t.mess) s.clean += by; else s.n[t.kind] = (s.n[t.kind] || 0) + by; s.min += by * (d.min || 0); if (t.emg && d.t < t.at + t.wait) s.up = (s.up || 0) + by;
}
// what a job pays (round 24): once a day and never twice. t.paid: what it has paid so far. t.free: it pays nothing today
const worth = t => { const d = t.done; return !d || t.free || t.mess || d.on || test() && t.who === S.kid?.name && d.by !== S.kid.name ? 0 : sortOf(t) === 'own' ? COINS.job : COINS.late; };
function pay(t, quiet) { const k = t.done && keyOf(t.done.by), n = k && t.bowl !== 1 ? worth(t) - (t.paid || 0) : 0; if (n <= 0) return 0; stat(k).coins += n; t.paid = (t.paid || 0) + n; if (k === who() && !quiet) Home.paid(n); return n; }
// food and water: first the real job, then he fills the bowl in the game, and then the coins come. t.bowl: 1 waits to be filled, 2 filled
const bowls = t => ['food', 'water'].includes(t.kind) && !t.mess && !carer() && !S.away && t.done?.by === me() && worth(t) > 0, owed = k => S.tasks.find(t => t.bowl === 1 && t.done && (!k || t.kind === k));
function filled(t, quiet) { t.bowl = 2; pay(t, quiet); if (quiet) { S.need[t.kind] = Math.min(10, S.need[t.kind] + 4); return; } save(); Room.did(t.kind, !isLateAt(t, t.done.t) && !t.done.already); award(who()); }
// a tick taken back gives its coins back. What is already spent stays spent, and the job pays that much less the next time
const undo = t => { const k = keyOf(t.done.by); credit(t, -1); if (k && t.paid) { const n = Math.min(stat(k).coins, t.paid); stat(k).coins -= n; t.paid -= n; } if (t.kind === 'walk') for (const x of S.tasks) if (x.done?.on === t.id) { credit(x, -1); x.done = null; } t.bowl = 0; t.done = null; Out.settle(); };
const dayNo = (d = D.today()) => Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5);
function closeDay(k) {
  const p = nameBy(k); if (!p) return; const L = S.tasks.filter(t => t.who === p || t.claim === p || t.done?.by === p); const s = stat(k), day = { ...dayLog(k, true), at: Math.min(S.dn ?? 1e9, dayNo() - 1) }; delete s.free; s.log = [...(s.log || []), day]; if (s.log.length > 370) { s.base = (s.base || 0) + s.log.slice(0, -370).reduce((a, d) => a + (d.steps ?? d.min * 100), 0); s.log = s.log.slice(-370); } if (s.log.length > 28) s.log = s.log.map((d, i, A) => i < A.length - 28 && Object.keys(d.by).length ? { ...d, by: {} } : d); if (!L.length) return;
  const miss = test() ? day.gone : L.filter(t => !t.done && (t.claim || t.who) === p).length; if (!miss) s.good = (s.good || 0) + 1; s.streak = miss ? 0 : s.streak + 1; s.best = Math.max(s.best, s.streak); s.hist = [...s.hist, miss ? (L.some(t => t.done) ? 1 : 0) : 2].slice(-28);
}
function award(k, quiet) {
  if (k === 'kid' && !S.kid) return; const s = stat(k), won = []; for (const a of ACHIEVE.filter(a => !a.old)) for (let i = s.got[a.id] || 0; i < a.tiers.length && a.of(s, k) >= a.tiers[i][0]; i++) { s.got[a.id] = i + 1; s.coins += a.tiers[i][1]; won.push([a, a.tiers[i][1]]); }
  if (!won.length) return; save(); if (k === who() && $('coins')) $('coins').lastChild.textContent = s.coins; if (quiet || k !== who() || carer()) return; const sum = won.reduce((n, w) => n + w[1], 0), head = won.length > 1 ? `${won.length} new medals` : `New medal: ${won[0][0].name}`;
  if (S.tab === 'dog' && !busy) Room.news(`${head}! ${sum} coins`); else note('star', head, `You won ${sum} coins.`, () => Home.ACT.prizes(), null, { img: `<img class="sq" src="${Skin.art('medal')}" alt="" style="width:44px;height:44px">` });
}

/* ---------- recording a task ---------- */
// o.still: stay on the page you are on. o.pour: the bowl is being filled right now
function finish(t, more = {}, o = {}) {
  const wait = kidView() && more.img && S.kid.rules.photo, here = S.tab === 'today' ? 'today' : 'dog', inTime = !isLateAt(t, more.t ?? S.t); t.done = { by: me(), t: S.t, ...(t.kind === 'walk' ? { min: t.plan || 30 } : {}), ...more, ...(wait ? { check: 1 } : {}) }; if (t.mess) t.done.note = 'cleaned up'; else if (t.kind === 'toilet') t.done.out ??= BREAK;
  credit(t); t.bowl = bowls(t) ? 1 : 0; let got = pay(t, 1); if (keyOf(t.done.by) !== who()) got = 0; t.claim = null; delete S.snooze[t.id]; Home.st.sel = null; 
  // a walk is a toilet break too
  if (t.kind === 'walk') for (const x of S.tasks) if (x.kind === 'toilet' && !x.done && !x.mess && Math.abs(x.at - t.at) <= 120) { x.done = { by: t.done.by, t: t.done.t, note: 'on the walk', on: t.id }; credit(x); if (S.brk?.id === x.id) S.brk = null; }
  if (['walk', 'toilet'].includes(t.kind)) got += Out.settle().coins; if (got > 0) Home.paid(got);
  save(); if (!o.still) { if (sheet.open) sheet.close(); go(here); }
  if (t.bowl === 1) { if (!o.pour && !(here === 'dog' && Quest.pour(t.kind, t))) note(KINDS[t.kind].icon, 'Now fill his bowl', `Then your ${worth(t)} coins come.`, () => Home.ACT.fill(t.kind), [['Fill it', () => Home.ACT.fill(t.kind)], ['Later', () => {}]], { act: t.kind, bowl: t.id }); }
  else if (o.still) Home.kit.change({ [t.kind]: 6 }, t.kind); else Room.did(t.mess ? 'mess' : t.kind, inTime && !more.already);
  if (test() && parent() && t.who === S.kid.name) note('tick', 'Done by you', `It doesn’t count for ${S.kid.name}.`);
  if (t.bowl !== 1) award(who());
  if (carer() && S.away.report === 'task') note(KINDS[t.kind].icon, `On your phone: ${S.away.who} ${KINDS[t.kind].did} ${t.kind === 'water' ? '' : S.name}`.trim(), more.img ? 'There’s a new photo.' : `At ${time(S.t)}.`, () => see('you'));
  if (kidView() && wait) note('camera', `On the parent’s phone: a photo from ${S.kid.name}`, 'Tap to see what the parent sees.', () => see('you'));
}
function record(id) { const t = job(id), h = how(t); if (t.mess) return finish(t); if (t.kind === 'toilet' && h !== 'photo' && Out.asks()) return Out.sheet(t); if (h === 'tap' && ['food', 'water'].includes(t.kind) && !carer()) return Quest.pour(t.kind, t) || realSheet(t); if (h === 'photo') return photoSheet(t); if (h === 'type') return walkSheet(t); if (h === 'steps') return S.away || carer() ? stepsSheet(t) : Home.ACT.walk(t.id); finish(t); }
// a bowl job when you are not beside the bowl
function realSheet(t) { open(`<h2 id="sheet-h">Do it for real first</h2><p class="mut">${t.kind === 'food' ? `Did you give ${esc(S.name)} his food?` : `Did you give ${esc(S.name)} fresh water?`} Then you can fill his bowl here.</p><button class="go" id="ok">Yes, done</button>${closeB('Not yet')}`); on('#ok', () => finish(t)); return true; }
function open(html) { sheet.innerHTML = html; if (!sheet.open) sheet.showModal(); sheet.scrollTop = 0; const c = sheet.querySelector('[data-close]'); if (c) c.onclick = () => sheet.close(); }
const closeB = (w = 'Cancel') => `<button class="two plain" data-close>${w}</button>`;
const on = (sel, fn, root = sheet) => root.querySelectorAll(sel).forEach(b => b.addEventListener('click', () => fn(b)));
const bind = (id, fn) => { const e = $(id); if (e) e.onclick = fn; };
const chips = (name, title, list, val, type = 'radio') => `<fieldset><legend>${title}</legend><div class="chips">${list.map(([v, l]) => `<label><input type="${type}" name="${name}" value="${esc(v)}"${[].concat(val).map(String).includes(String(v)) ? ' checked' : ''}><span>${esc(l)}</span></label>`).join('')}</div></fieldset>`;
const val = n => document.querySelector(`[name="${n}"]:checked`)?.value;
const dot = (icon, c = '') => `<span class="dot ${c}">${icA(icon)}</span>`;

function alreadySheet(id) {
  const t = S.tasks.find(x => x.id === id), med = t.kind === 'med', ago = [0, 30, 60, 120].filter(m => S.t - m >= t.at - 60), L = S.away ? [S.away.who, 'You'] : test() ? [S.kid.name] : ['You', 'Jo', ...(S.kid?.joined ? [S.kid.name] : [])];
  open(`<h2 id="sheet-h">${esc(t.name)} was already done</h2><p class="mut">Say who and when, so nobody does it twice.</p>
    ${L.length > 1 ? chips('who', 'Who did it?', L.map(w => [w, nm(w)]), me()) : ''}
    ${chips('ago', 'When?', ago.map(m => [m, m ? `About ${time(S.t - m)}` : 'Just now']), ago.length > 1 ? ago[1] : ago[0])}
    ${med ? `<p class="warn" style="margin-top:18px"><b>Not sure it was given?</b> Don’t give another one. Ask everyone at home, then call your vet.</p>` : ''}
    <button class="go" id="ok">Save</button>${closeB()}`);
  on('#ok', () => finish(t, { by: val('who') || L[0], t: S.t - Number(val('ago')), already: 1 }));
}
function walkSheet(t) {
  let n = t.plan || 30; open(`<h2 id="sheet-h">How long was the walk?</h2><p class="mut">The plan is ${n} minutes.</p><div class="count"><button data-n="-5" aria-label="5 minutes less">−</button><b aria-live="polite"></b><button data-n="5" aria-label="5 minutes more">+</button></div><button class="go" id="ok">Save the walk</button>${closeB()}`); on('#now', () => Home.ACT.walk(t.id));
  const b = sheet.querySelector('.count b'), show = () => { b.textContent = n + ' min'; }; show(); on('[data-n]', e => { n = Math.max(5, Math.min(240, n + Number(e.dataset.n))); show(); }); on('#ok', () => finish(t, { note: n + ' minutes', min: n }));
}
function stepsSheet(t) {
  open(`<h2 id="sheet-h">Walk ${esc(S.name)} for ${t.plan} minutes</h2><p class="mut">The finished app counts your steps. This draft acts it out.</p><div class="count" style="justify-content:center;padding:22px"><b>0 min</b></div><button class="go" id="ok">Start walking</button>${closeB()}`);
  on('#ok', b => { b.disabled = true; let n = 0; const i = setInterval(() => { if (!sheet.open) return clearInterval(i); n = Math.min(t.plan, n + 3); sheet.querySelector('.count b').textContent = n + ' min'; if (n >= t.plan) { clearInterval(i); setTimeout(() => sheet.open && finish(t, { note: `${n} minutes, really walked`, min: n }), 500); } }, 110); });
}
let photoFor;
function photoSheet(t) {
  photoFor = t || null; const what = !t ? `${S.name} right now` : { food: `${S.name}’s bowl`, water: 'the full water bowl', med: 'the tablet', walk: 'the walk', teeth: 'the toothbrush in use', toilet: 'the toilet break' }[t.kind] || 'the finished job', to = kidView() ? 'your grown-up' : carer() ? 'the owner' : 'everyone at home';
  open(`<h2 id="sheet-h">Take a photo of ${esc(what)}</h2><p class="mut">${t ? 'Do it for real first. ' : ''}The photo goes to ${to}.</p><button class="go" id="cam">${ic('camera')}Open the camera</button><button class="two" id="ex">Use an example picture</button>${closeB()}`);
  on('#cam', () => PHONE ? PHONE.postMessage({ type: 'camera', id: t?.id || '' }) : $('pick').click()); on('#ex', () => gotPhoto(pic(S.dog, t ? { food: 'eat', water: 'drink', walk: 'walk1' }[t.kind] || 'sit' : 'thirsty', ''), true));
}
function gotPhoto(img, px) {
  if (photoFor?.kind === 'toilet' && Out.asks()) return Out.sheet(photoFor, { img, px }); if (photoFor) return finish(photoFor, { img, px });
  if (!S.away) return; S.away.hello = { img, px, t: S.t }; S.away.asked = false; save(); sheet.close(); render(); note('dog', `On your phone: a photo of ${S.name}`, `${S.away.who} sent it at ${time(S.t)}.`, () => see('you'));
}
$('pick').onchange = e => { const f = e.target.files[0]; e.target.value = ''; if (!f) return; const i = new Image(), u = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); gotPhoto(c.toDataURL('image/jpeg', .75)); }; i.onerror = () => note('camera', 'That picture didn’t open', 'Try another one.'); i.src = u; };
const shot = o => o?.img ? `<img class="shot${o.px ? ' px' : ''}" src="${o.img}" alt="Photo sent at ${time(o.t)}">` : '';
function checkSheet(id) {
  const t = S.tasks.find(x => x.id === id);
  open(`<h2 id="sheet-h">${esc(t.name)}</h2><p class="mut">${esc(S.kid.name)} sent this at ${time(t.done.t)}.</p><img src="${t.done.img}" alt="Photo from ${esc(S.kid.name)}" class="${t.done.px ? 'shot px' : 'shot'}" style="width:100%;height:min(40vh,300px);margin-top:15px"><button class="go" id="ok">Looks good</button><button class="two" id="re">Ask for another one</button>`);
  on('#ok', () => { delete t.done.check; save(); sheet.close(); render(); note('tick', `${S.kid.name} has been told`, `${t.name} is done.`); });
  on('#re', () => { undo(t); save(); sheet.close(); render(); Room.mood(); note('camera', `${S.kid.name} has been asked again`, `${t.name} is back on the list.`); });
}

/* ---------- leaving the dog with someone ---------- */
const newCode = () => { const L = 'ACDEFHJKMNPRTUVWXY', N = '34679', r = s => s[crypto.getRandomValues(new Uint32Array(1))[0] % s.length]; return r(L) + r(L) + r(N) + r(L) + r(L) + r(N); }, showCode = c => c.slice(0, 3) + ' ' + c.slice(3);
function reportSheet() {
  const L = S.tasks.filter(t => t.rep), off = S.tasks.filter(t => !t.rep), miss = L.filter(isLate).length, D = L.filter(t => t.done || isLate(t));
  open(`<h2 id="sheet-h">${esc(S.name)}’s day so far</h2><p class="mut">${L.filter(t => t.done).length} of ${L.length} done${miss ? `, ${miss} not recorded` : ''}</p>${D.length ? `<div class="group">${D.map(t => `<div class="row">${t.done?.img ? shot(t.done) : dot(KINDS[t.kind].icon, t.done ? 'd' : 'l')}<div class="t"><b>${esc(t.name)}</b><span class="s ${t.done ? '' : 'late'}">${t.done ? doneLine(t) : 'Not recorded'}</span></div></div>`).join('')}</div>` : ''}${off.length ? `<p class="mut" style="margin-top:14px">Not in reports: ${off.map(t => esc(t.name)).join(', ')}. Change it in Today.</p>` : ''}${closeB('Close')}`);
}
const doneLine = t => `${esc(nm(t.done.by))} at ${time(t.done.t)}${t.done.note ? ', ' + esc(t.done.note) : ''}${t.done.out ? `, ${t.done.out} min outside${t.done.left ? `, ${t.done.left} still to make up` : t.done.made ? `, made up at ${time(t.done.made)}` : ''}` : ''}${trial(t) && t.done.by === S.kid.name && !t.emg ? ', ' + HOWDONE[went(t)] : ''}`;

/* ---------- a child's phone ---------- */
const RULES = { photo: ['Photos need my OK', 'You see each photo before it counts'], look: ['Can change the game screen', 'Colours, 2D and 2.5D'], play: ['Can do lessons', 'Short questions about dogs'], shop: ['Can use the pet shop', 'With the coins they won'], alerts: ['Gets messages on their phone', '15 minutes after the time'] };
const newKid = (name, len) => ({ name, len, code: newCode(), joined: false, days: [], rules: { photo: true, look: true, play: true, shop: true, alerts: true } });
function codeSheet() {
  const k = S.kid; open(`<h2 id="sheet-h">Connect ${esc(k.name)}’s phone</h2><div class="card code" style="margin-top:16px" aria-label="Code ${showCode(k.code)}">${showCode(k.code)}</div><ol class="steps"><li>Get the app on ${esc(k.name)}’s phone.</li><li>Choose “I have a code”.</li><li>Type in this code. It works once.</li></ol><button class="go" id="ok">Try it on ${esc(k.name)}’s phone</button>${closeB('Later')}`);
  on('#ok', () => { sheet.close(); see('kid'); });
}
function addKid() { open(`<h2 id="sheet-h">Add a child’s phone</h2><p class="mut">They see the dog, their own jobs and the lessons. No tablets, records or settings.</p><label class="f"><span>Child’s first name or nickname</span><input id="k-name" value="Ava" maxlength="16" autocomplete="off"></label><button class="go" id="ok">Make a code</button>${closeB()}`); on('#ok', () => { S.kid = newKid($('k-name').value.trim() || 'Ava', 0); save(); render(); codeSheet(); }); }
const askHelp = () => note('hand', `On the parent’s phone: ${S.kid.name} needs help`, 'Tap to see what the parent sees.', () => see('you'));
function see(v) { S.view = v; if (!['dog', 'today'].includes(S.tab)) S.tab = 'dog'; busy = false; Home.st.sel = null; if (sheet.open) sheet.close(); save(); main.scrollTop = 0; render(); }

/* ---------- home ---------- */
const turnLine = t => { const w = turn(t); return w === me() ? 'Your turn.' : w === 'Anyone' ? 'Anyone.' : w === 'You' ? `${nm(w)}’s turn.` : `${esc(w)}’s turn.`; };
const dueLine = t => test() && !isLate(t) ? `At ${time(t.at)}` : isLate(t) ? (test() ? `At ${time(t.at)}. ${sortOf(t) === 'gone' ? 'Forgotten, but do it now' : 'Still to do'}.` : `Was due at ${time(t.at)}. Not recorded.`) : isDue(t) ? `Due now. ${turnLine(t)}` : `At ${time(t.at)}. ${turnLine(t)}`;
const progress = () => { const L = visible(), n = L.filter(t => t.done).length; return `<div class="prog"><div class="bar" role="img" aria-label="${n} of ${L.length} done"><i style="width:${n / Math.max(1, L.length) * 100}%"></i></div>${n} of ${L.length} today</div>`; };
const ring = n => `<div class="score">${n === null ? '–' : n + '%'}</div>`;

/* ---------- the to-do list inside the game ---------- */
const canShop = () => !kidView() || S.kid.rules.shop !== false;
const gameJobs = () => S.tasks.filter(t => !t.done && asks(t) && mine(t) && (forMe(t) || isLate(t)) && !(S.snooze[t.id] > S.t)).sort((a, b) => !!b.mess - !!a.mess || isLate(b) - isLate(a) || a.at - b.at);
const askWords = t => t.mess ? `${S.name} had an accident` : t.kind === 'med' && isLate(t) ? 'Was the tablet given? If you’re not sure, call the vet' : kidView() && JOBS[t.kind][1] ? `${S.name} ${JOBS[t.kind][1]}` : question(t);
/* ---------- he acts out what he is waiting for (round 18): on the page Today, and in every message about a late job ---------- */
// each kind: his poses one after the other (< turns him round), and what stands or floats beside him
const ACTS = {
  toilet: [['walk1', 'walk2', 'walk1', 'walk2', 'squat', 'squat', 'walk1<', 'walk2<', 'walk1<', 'walk2<', 'squat<', 'squat<'], 'pour-w'], water: [['thirsty', 'sit', 'thirsty', 'sit', 'hungry', 'hungry'], 'bowl'], food: [['hungry', 'hungry', 'sit', 'hungry', 'thirsty', 'thirsty'], 'bowl'],
  walk: [['bow', 'bow', 'jump', 'bow', 'jump', 'jump', 'stand<', 'stand'], 'lead'], teeth: [['thirsty', 'thirsty', 'hungry', 'thirsty', 'sit', 'sit']], med: [['sit', 'hungry', 'hungry', 'sit', 'sleep', 'sleep']], other: [['sit', 'sit', 'bow', 'sit', 'jump', 'jump']], mess: [['sock', 'sock', 'sit', 'hungry', 'hungry', 'sit'], 'puddle'],
};
const acting = (kind, h = 60, bg = '') => { const [L, prop] = ACTS[kind] || ACTS.other, z = h / 40, img = (n, c) => { const q = ATLAS.r[n]; return q ? `<img class="sq ${c}" src="${Home.url(n)}" alt="" style="width:${Math.round(q[2] * z)}px;height:${Math.round(q[3] * z)}px">` : ''; }; return `<span class="act${prop ? ' a-' + prop : ''}" style="height:${h}px;width:${Math.round(h * 1.15)}px${bg ? ';background:' + bg : ''}">${L.map((p, i) => img(`w-${p.replace('<', '')}-side`, (i ? '' : 'on ') + (p.endsWith('<') ? 'fl' : ''))).join('')}${prop ? img(prop, 'pr') : ''}</span>`; };
setInterval(() => { if (document.hidden || S.calm || matchMedia('(prefers-reduced-motion: reduce)').matches) return; document.querySelectorAll('.act').forEach(e => { const L = e.querySelectorAll('img:not(.pr)'), i = [...L].findIndex(q => q.classList.contains('on')); if (L.length < 2) return; L[i]?.classList.remove('on'); L[(i + 1) % L.length].classList.add('on'); }); }, 260);
// what a message about a late job looks like, one for each kind
Home.ACT.lates = () => { open(`<h2 id="sheet-h">When a job is late</h2><p class="mut">The message shows ${esc(S.name)} waiting. One tap opens the job.</p>${['toilet', 'food', 'water', 'walk', 'teeth', 'mess'].map(k => `<div class="pmsg">${acting(k, 60)}<div><b>${esc(S.name)} ${k === 'mess' ? 'had an accident' : JOBS[k][1]}</b><span>${k === 'mess' ? 'It is still there.' : `${JOBS[k][0]} was at ${time(hm({ toilet: 12, food: 18, water: 8, walk: 16, teeth: 20 }[k]))}.`}</span></div></div>`).join('')}${closeB('Close')}`); };

/* ---------- today ---------- */
// a child or a sitter can tick a job from half an hour before its time
const canTick = t => parent() || !!t.done && t.done.by === me() || S.t >= t.at - 30 && (forMe(t) || mine(t) && isLate(t));
function tick(t) { if (t.done) { if (t.done.check && parent()) return checkSheet(t.id); undo(t); save(); render(); return Room.mood(); } const h = how(t); if (t.kind === 'toilet' && !t.mess && h !== 'photo' && Out.asks()) return Out.sheet(t); if (parent() || t.mess) return finish(t); if (h === 'photo') return photoSheet(t); if (h === 'steps') return stepsSheet(t); finish(t); }
// the picture and the colour of each kind of job
const TASK_ = { water: ['drink', '#98bbd0'], food: ['eat', '#eab496'], walk: ['walk1', '#a6bd98'], toilet: ['wee1', '#9cc3a0'], teeth: ['stand', '#b7a9cf'], med: ['sit', '#e2c878'], other: ['bow', '#e2c878'], mess: ['sock', '#d9a08c'] };
function today() {
  const V = visible(), late = V.filter(isLate), rest = V.filter(t => !t.done && !isLate(t)).sort((a, b) => a.at - b.at), done = V.filter(t => t.done), edit = parent(), lists = S.lists.filter(l => !carer() && (edit || [me(), 'Anyone'].includes(l.who)));
  const box = (on_, attr, name, off) => `<button class="tick" role="checkbox" aria-checked="${on_}" aria-label="${esc(name)}" ${attr}${off ? ' disabled' : ''}>${ic('tick')}</button>`;
  const btn = t => t.done?.check && edit ? `<button class="pill hot" data-check="${t.id}">Check</button>` : t.done ? '' : edit && !test() && !S.away && !isDue(t) && turn(t) !== 'You' ? `<button class="pill" data-claim="${t.id}">I’ll do it</button>` : !edit && canTick(t) && ['photo', 'steps'].includes(how(t)) && !t.mess ? `<span class="hint">${ic(how(t) === 'photo' ? 'camera' : 'paw')}</span>` : kidView() && test() && !t.mess && !t.emg && S.t < t.at ? `<button class="bell" data-do="bell:${t.id}" aria-pressed="${!!S.alarms[t.id]}" aria-label="My own alarm for ${esc(t.name)}">${ic('bell')}</button>` : '';
  const line = t => t.done?.check ? 'Waiting for a grown-up to look' : t.done ? doneLine(t).replace(', cleaned up', '') : t.mess ? `${esc(S.name)} had an accident.` : dueLine(t), [pose, bg] = [t => TASK_[t.mess ? 'mess' : t.kind]?.[0] || 'sit', t => TASK_[t.mess ? 'mess' : t.kind]?.[1] || '#a6bd98'];
  // every job is a bubble of its own, like the subjects on Learn: his picture, the job, the tick
  const row = t => { const x = `<b>${esc(nameOf(t))}</b><small class="${isLate(t) ? 'late' : ''}">${line(t)}</small>`, more = btn(t), side = /class="(hint|bell)"/.test(more); return `<div class="task${t.done ? ' done' : ''}"><span class="p" style="background:${Skin.css(bg(t))}">${!t.done && (isLate(t) || t.mess) ? acting(t.mess ? 'mess' : t.kind, 51) : `<img class="sq" src="${pic(S.dog, pose(t))}" alt="">`}</span><div class="who">${edit ? `<button class="t" data-edit="${t.id}">${x}</button>` : `<div class="t">${x}</div>`}${side ? '' : more}</div>${side ? more : ''}${t.done && t.paid > 0 && keyOf(t.done.by) === who() ? `<span class="got_">+${t.paid}${Home.coin()}</span>` : ''}${box(!!t.done, `data-tick="${t.id}"`, nameOf(t), !canTick(t))}</div>`; };
  // still open, though the job is ticked: a bowl to fill, minutes to make up
  const more_ = carer() || test() && parent() ? [] : [...done.filter(t => t.bowl === 1).map(t => [t, 'Fill his bowl', `${esc(t.name)} is done. ${worth(t)} coins wait.`, 'Fill it', `fill:${t.kind}`]), ...done.filter(t => t.done.left).map(t => [t, `${t.done.left} more ${t.done.left === 1 ? 'minute' : 'minutes'} outside`, S.brk?.id === t.id ? 'You are outside now' : `The break at ${time(t.done.t)} was too short. Today, from ${time(t.done.again)}`, 'Go out', `rest:${t.id}`])], extra_ = more_.map(([t, b, s, l, a]) => `<div class="task"><span class="p" style="background:${Skin.css(bg(t))}"><img class="sq" src="${pic(S.dog, pose(t))}" alt=""></span><div class="who"><b>${b}</b><small>${s}</small></div><button class="pill hot" data-do="${a}">${l}</button></div>`).join('');
  const part = (h, L, c = '', x = '') => L.length || x ? `<h2 class="${c}">${h}</h2>${x}${L.map(row).join('')}` : '';
  const list = (l, i) => `<div class="lh"><h2>${esc(l.name)}</h2>${edit ? `<button class="link" data-list="${i}">Change</button>` : ''}</div>${l.items.map((x, j) => `<div class="task slim${x.done ? ' done' : ''}"><div class="who"><b>${esc(x.n)}</b></div>${box(!!x.done, `data-item="${i}.${j}"`, x.n)}</div>`).join('')}`;
  const nx = [...late, ...rest][0], all = V.length, n = done.length, day = `<button class="card run" data-do="mystats:jobs" aria-label="${n} of ${all} jobs done today. See the statistics"><div class="rtop"><img class="sq" src="${Skin.art('today')}" alt="" style="width:48px;height:52px"><div><b>${n} of ${all}</b><p>${all === 1 ? 'job' : 'jobs'} done today</p></div>${carer() ? '' : ic('go', 'chev')}</div><div class="segs" role="img" aria-label="${n} of ${all} done">${[...done, ...late, ...rest].map(t => `<i class="${t.done ? 'g' : isLate(t) ? 'l' : ''}"></i>`).join('')}</div><p class="mut">${nx ? `Next: ${esc(nameOf(nx))}, ${isLate(nx) ? 'late' : isDue(nx) ? 'now' : time(nx.at)}.` : more_.length ? `${more_[0][1]}.` : `All done. ${esc(S.name)} says thank you.`}</p></button>`;
  main.innerHTML = `<div class="pad"><div class="title"><h1>${kidView() ? 'My jobs' : 'Today'}</h1>${edit ? `<button class="icon add" id="add" aria-label="New job or list">${ic('plus')}</button>` : ''}</div>${window.Aim?.card() || ''}${all ? day : ''}${kidView() && test() ? '<p class="mut small tip_">Nobody reminds you at the time. Tap a bell to set your own alarm.</p>' : ''}${part(kidView() && test() ? 'Late' : 'Not recorded', late, 'late')}${part('To do', rest, '', extra_)}${V.length ? '' : '<p class="mut" style="margin-top:20px">No jobs today.</p>'}${lists.map(l => list(l, S.lists.indexOf(l))).join('')}${window.Steps?.card() || ''}${part('Done', done)}${carer() && !LIVE ? '<h2>Try the draft</h2><button class="two" data-do="see:you">Back to your phone</button>' : ''}${edit && S.rest.length ? `<h2>Other days</h2>${S.rest.map(t => `<button class="task" data-edit="${t.id}"><span class="p" style="background:${Skin.css(bg(t))}"><img class="sq" src="${pic(S.dog, pose(t))}" alt=""></span><span class="who"><b>${esc(t.name)}</b><small>${EVERY[t.every] || EVERY.day}, ${time(t.at)}</small></span>${ic('go', 'chev')}</button>`).join('')}` : ''}${edit ? '<p class="mut small" style="margin-top:18px">Tap the name of a job to change it.</p>' : ''}</div>`;
  bind('add', addSheet); on('[data-tick]', b => tick(job(b.dataset.tick)), main); on('[data-edit]', b => jobSheet(b.dataset.edit), main); on('[data-check]', b => checkSheet(b.dataset.check), main); on('[data-list]', b => listSheet(Number(b.dataset.list)), main);
  on('[data-item]', b => { const [i, j] = b.dataset.item.split('.'), x = S.lists[i].items[j]; x.done = !x.done; save(); render(); }, main);
  on('[data-claim]', b => { const t = job(b.dataset.claim); t.claim = 'You'; save(); render(); note(KINDS[t.kind].icon, 'You’ve got it', `Everyone can see that you’re doing ${t.name.toLowerCase()}.`); }, main);
}
const people = () => ({ You: 'You', ...(test() ? {} : { Jo: 'Jo', Anyone: 'Anyone' }), ...(S.kid ? { [S.kid.name]: S.kid.name } : {}) });
const sel = (n, title, o, v) => `<label class="f"><span>${title}</span><select id="${n}">${Object.entries(o).map(([k, l]) => `<option value="${esc(k)}"${String(v) === k ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select></label>`;
function addSheet() {
  open(`<h2 id="sheet-h">What do you want to add?</h2><div class="group">${[['a-job', 'clock', 'A job', 'Something with a time, like dinner or a walk'], ['a-list', 'list', 'A to-do list', 'Things to tick off, with no time']].map(([id, i, a, b]) => `<button class="row" id="${id}">${dot(i)}<div class="t"><b>${a}</b><span class="s">${b}</span></div>${ic('go', 'chev')}</button>`).join('')}</div>${closeB()}`);
  on('#a-job', () => jobSheet()); on('#a-list', () => listSheet());
}
// make a job, or change one
function jobSheet(id) {
  const old = id && job(id), t = old || { kind: 'food', name: '', at: Math.min(1425, Math.ceil((S.t + 30) / 15) * 15), who: test() ? S.kid.name : 'Anyone', how: 'tap', wait: 60, rep: true, every: 'day', plan: 30 }; let kind = t.kind;
  const ways = () => kind === 'walk' ? HOW : { tap: HOW.tap, photo: HOW.photo };
  open(`<h2 id="sheet-h">${old ? esc(t.name) : 'New job'}</h2>${old ? '' : chips('kind', 'What is it?', Object.entries(JOBS).map(([k, v]) => [k, v[0]]), kind)}<label class="f"><span>Name</span><input id="e-name" value="${esc(t.name)}" placeholder="${JOBS[kind][0]}" maxlength="32" autocomplete="off"></label><label class="f"><span>Time</span><input type="time" id="e-at" value="${time(t.at)}" required></label>${sel('e-who', 'Who does it?', people(), t.who)}${sel('e-every', 'How often?', EVERY, t.every || 'day')}<div id="e-walk"${kind === 'walk' ? '' : ' hidden'}>${sel('e-plan', 'How long is the walk?', { 10: '10 minutes', 20: '20 minutes', 30: '30 minutes', 45: '45 minutes', 60: '1 hour', 90: '1 hour 30' }, t.plan || 30)}</div><div id="e-ways">${sel('e-how', 'How is it recorded?', ways(), t.how)}</div>${test() ? '' : sel('e-wait', 'If it’s missed, tell everyone after', WAIT, t.wait)}${chips('rep', 'In the report?', [[1, 'Yes'], [0, 'No']], t.rep ? 1 : 0)}<p class="err" id="err" role="alert"></p><button class="go" id="ok">${old ? 'Save' : 'Add the job'}</button>${old && S.tasks.includes(old) && !t.done && isDue(t) && mine(t) && !t.mess ? '<button class="two" id="was">It was already done</button>' : ''}${old ? '<button class="two late" id="del">Delete this job</button>' : ''}${closeB()}`);
  sheet.querySelectorAll('[name=kind]').forEach(i => i.onchange = () => { kind = val('kind'); $('e-name').placeholder = JOBS[kind][0]; $('e-walk').hidden = kind !== 'walk'; $('e-ways').innerHTML = sel('e-how', 'How is it recorded?', ways(), 'tap'); });
  on('#was', () => alreadySheet(id)); on('#del', () => { S.tasks = S.tasks.filter(x => x !== old); S.rest = S.rest.filter(x => x !== old); save(); sheet.close(); render(); note('tick', `${old.name} is deleted`, 'It won’t come back tomorrow.'); });
  on('#ok', () => {
    const [h, m] = ($('e-at').value || time(t.at)).split(':').map(Number), who_ = $('e-who').value, name = $('e-name').value.trim() || (old ? old.name : JOBS[kind][0]);
    if (kind === 'med' && S.kid && who_ === S.kid.name) { $('err').textContent = 'A grown-up has to give tablets. Pick someone else.'; return $('err').scrollIntoView({ block: 'center' }); }
    if (kind === 'other' && name === JOBS.other[0]) { $('err').textContent = 'Give the job a name.'; return $('e-name').focus(); }
    const v = { kind, name, at: hm(h, m), who: who_, every: $('e-every').value, how: $('e-how').value, wait: test() ? 15 : Number($('e-wait').value), rep: val('rep') === '1', claim: null, ...(kind === 'walk' ? { plan: Number($('e-plan').value) } : {}) };
    const n = old ? Object.assign(old, v) : { id: 'j' + Date.now().toString(36), done: null, ...v }; if (!n.done && n.at + n.wait > S.t) n.mess = null; S.tasks = S.tasks.filter(x => x !== n); S.rest = S.rest.filter(x => x !== n);
    // a new job whose time has gone today starts tomorrow
    const later = !old && n.at < S.t, now = activeOn(n, S.wd) && !later; (now ? S.tasks : S.rest).push(n); save(); sheet.close(); render(); Room.mood(); if (!old) note(KINDS[kind].icon, `${name} is on the list`, now ? `${nm(who_)}${who_ === 'You' ? ' get' : ' gets'} a message ${test() ? '15 minutes after ' : 'at '}${time(n.at)}.` : later ? 'That time has gone today, so it starts tomorrow.' : `${EVERY[n.every]}, at ${time(n.at)}.`);
  });
}
function listSheet(i) {
  const l = S.lists[i]; open(`<h2 id="sheet-h">${l ? 'Change the list' : 'New to-do list'}</h2><label class="f"><span>Name</span><input id="l-name" value="${esc(l?.name)}" placeholder="Vet visit" maxlength="32" autocomplete="off"></label>${sel('l-who', 'Who is it for?', people(), l?.who || (test() ? S.kid.name : 'Anyone'))}<label class="f"><span>Things to do, one on each line</span><textarea id="l-items" rows="5" placeholder="Bring the vaccine book">${esc(l?.items.map(x => x.n).join('\n'))}</textarea></label><p class="err" id="err" role="alert"></p><button class="go" id="ok">${l ? 'Save' : 'Make the list'}</button>${l ? '<button class="two late" id="del">Delete this list</button>' : ''}${closeB()}`);
  on('#del', () => { S.lists.splice(i, 1); save(); sheet.close(); render(); });
  on('#ok', () => { const items = $('l-items').value.split('\n').map(x => x.trim()).filter(Boolean).slice(0, 30); if (!items.length) { $('err').textContent = 'Write at least one thing to do.'; return $('l-items').focus(); } const n = { id: l?.id || 'l' + Date.now().toString(36), name: $('l-name').value.trim() || 'To do', who: $('l-who').value, items: items.map(n => ({ n, done: !!l?.items.find(x => x.n === n)?.done })) }; if (l) S.lists[i] = n; else S.lists.push(n); save(); sheet.close(); render(); });
}

/* ---------- learn ---------- */
let busy = false; const marks = () => kidView() ? S.kidLearn : S.learn;
function learn() {
  const M = marks(), got = Object.values(M), right = got.reduce((a, l) => a + l, 0), all = LESSONS.reduce((a, l) => a + l.q.length, 0);
  main.innerHTML = `<div class="pad"><h1>Learn</h1><p class="mut small" style="margin-bottom:18px">${got.length ? `${got.length} of ${LESSONS.length} lessons done. ${right} of ${all} right first time.` : 'Two minutes each. Questions you miss come back.'}</p>${LESSONS.map((l, i) => `<button class="les card" data-l="${i}"><span class="p" style="background:${Skin.css(l.bg)}"><img class="sq" src="${pic(S.dog, l.pose)}" alt="" style="height:63px"></span><div class="t"><h3>${l.name}</h3><p>${i in M ? `${M[i]} of ${l.q.length} right first time` : l.about}</p></div>${i in M ? `<span class="ok">${ic('tick')}</span>` : ic('go', 'chev')}</button>`).join('')}<p class="mut small" style="margin-top:18px">Draft lessons. A vet needs to check them before anyone relies on them.</p></div>`;
  on('[data-l]', b => lesson(Number(b.dataset.l)), main);
}
// a clear moment for right and for wrong (round 18): his picture, a stamp, a sound. Wrong is soft: he puts his head down, and there is no buzzer
const one_ = (L, i) => L[i % L.length], stamp = (ok, z = 3) => `<svg class="stamp ${ok ? 'y' : 'n'}" viewBox="0 0 13 13" width="${13 * z}" height="${13 * z}" shape-rendering="crispEdges" aria-hidden="true"><path class="b" d="M4 0h5v1h2v1h1v2h1v5h-1v2h-1v1H9v1H4v-1H2v-1H1V9H0V4h1V2h1V1h2z"/><path class="f" d="${ok ? 'M9 3h2v2h-1v1H9v1H8v1H7v1H6v1H5V9H4V8H3V7H2V5h2v1h1v1h1V6h1V5h1V4h1z' : 'M3 3h2v1h1v1h1V4h1V3h2v2H9v1H8v1h1v1h1v2H8V9H7V8H6v1H5v1H3V8h1V7h1V6H4V5H3z'}"/></svg>`;
function moment(ok) {
  const p = main.querySelector('.quiz .p'), i = p?.querySelector('img'), A = MiniGames.api; if (!p) return; i.src = pic(S.dog, ok ? 'jump' : 'hungry'); p.classList.add(ok ? 'yes_' : 'no_'); p.insertAdjacentHTML('beforeend', stamp(ok, 5) + (ok ? Array.from({ length: 14 }, (_, n) => `<b class="cf" style="--x:${(n * 47) % 100}%;--d:${(n % 5) * 60}ms;--c:${['#e2654f', '#f0c33c', '#5f9fd0', '#7fb648'][n % 4]}"></b>`).join('') : ''));
  if (ok) [[523, 0], [659, 90], [988, 190]].forEach(([f, w]) => setTimeout(() => A.beep(f, .14, 'triangle', .09), w)); else [[330, 0], [262, 170]].forEach(([f, w]) => setTimeout(() => A.beep(f, .2, 'sine', .08), w)); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(ok ? 14 : [20, 50, 20]);
}
function lesson(n) {
  const l = n === 'mix' ? mixed() : LESSONS[n], left = l.q.map((_, i) => i), missed = new Set(), M = marks(); let done = 0;
  busy = true; shape('full'); $('tabs').hidden = true; main.scrollTop = 0;
  const view = (pose, html) => { main.innerHTML = `<div class="quiz"><div class="top"><button id="out" aria-label="Leave the lesson">${ic('back')}</button><div class="bar" role="img" aria-label="${done} of ${l.q.length} done"><i style="width:${Math.max(4, done / l.q.length * 100)}%"></i></div></div><div class="p" style="background:${Skin.css(l.bg)}"><img class="sq" src="${pic(S.dog, pose)}" alt="" style="height:min(20vh,150px)"></div>${html}</div>`; $('out').onclick = () => { busy = false; go('learn'); }; };
  view(l.pose, `<h2>${l.name}</h2><p style="margin-top:8px">${l.teach}</p>${n === 'mix' || n in M ? '' : winsLine(n)}<div class="say"><button class="go" id="nx">Start</button></div>`); $('nx').onclick = askQ;
  function askQ() {
    if (!left.length) return end();
    const i = left[0], q = l.q[i], order = q.a.map((a, k) => [a, k]).sort((a, b) => ((a[0].length * 7 + i * 5 + a[1] * 11) % 13) - ((b[0].length * 7 + i * 5 + b[1] * 11) % 13));
    view(q.pose, `<h2>${q.q}</h2><div class="ans">${order.map(([a, k]) => `<button data-k="${k}"><span>${a}</span></button>`).join('')}</div><div class="say" aria-live="polite"></div>`);
    on('[data-k]', b => {
      const ok = b.dataset.k === '0'; main.querySelectorAll('[data-k]').forEach(e => { e.disabled = true; if (e.dataset.k === '0') e.classList.add('r'); }); if (!ok) b.classList.add('w'); moment(ok);
      left.shift(); if (ok) done++; else { missed.add(i); left.push(i); }
      const s = main.querySelector('.say'); s.className = 'say ' + (ok ? 'yes_' : 'no_'); s.innerHTML = `<h3>${stamp(ok, 2)}${ok ? one_(['That’s right!', 'Yes!', 'Well done!'], done) : 'Not quite'}</h3>${ok ? '' : `<p class="bk">The right answer: ${q.a[0]}. This one comes back.</p>`}<p>${q.why}</p><button class="go" id="nx">Carry on</button>`; $('nx').onclick = askQ; $('nx').scrollIntoView({ block: 'end' }); $('nx').focus({ preventScroll: true });
    }, main);
  }
  function end() {
    const r = l.q.length - missed.size; const won = n !== 'mix' && !(n in M); if (n !== 'mix') M[n] = Math.max(r, M[n] ?? 0); const grew = studied(), prize = won ? trophyWon(n) : ''; window.Steps?.count('lesson'); save(); setTimeout(() => award(who()), 600); const nx = n === 'mix' ? -1 : LESSONS.findIndex((_, i) => !(i in M));
    view('jump', `<h1>${r === l.q.length ? 'All right first time' : 'Lesson done'}</h1><p style="margin-top:8px">${r} of ${l.q.length} right first time${missed.size ? ', and you got the rest in the end' : ''}.</p>${prize}${runCard(grew)}<div class="say"><button class="go" id="nx">${nx < 0 ? 'Back to lessons' : 'Next lesson'}</button>${nx < 0 ? '' : '<button class="two plain" id="stop">That’s enough for now</button>'}</div>`);
    const out = () => { busy = false; go('learn'); }; $('nx').onclick = () => nx < 0 ? out() : lesson(nx); bind('stop', out);
  }
}

/* ---------- records, or the child's progress ---------- */
const nrow = (n, v, attr, none) => `<button class="row n" ${attr}><span>${n}</span><span class="v ${none ? 'none' : ''}">${esc(v)}</span>${ic('go', 'chev')}</button>`;
const records = () => `<section class="rec"><h3 class="sh">His papers</h3><button class="group row" id="sos">${dot('cross', 'l')}<div class="t"><b>Emergency</b><span class="s">Vet numbers and medical details</span></div>${ic('go', 'chev')}</button>${RECORDS.map(([g, L]) => `<h3 class="sh">${g}</h3><div class="group">${L.map(([k, n]) => nrow(n, S.rec[k] || 'Add', `data-r="${k}"`, !S.rec[k])).join('')}</div>`).join('')}<p class="foot">These are example details.</p></section>`;
function bindRecords() {
  $('sos').onclick = emergency;
  on('[data-r]', b => { const k = b.dataset.r, n = RECORDS.flatMap(g => g[1]).find(r => r[0] === k)[1]; open(`<h2 id="sheet-h">${n}</h2><label class="f"><span class="mut">Example detail</span><input id="r-in" aria-label="${n}" value="${esc(S.rec[k])}" maxlength="80" autocomplete="off"></label><button class="go" id="ok">Save</button>${closeB()}`); on('#ok', () => { S.rec[k] = $('r-in').value.trim(); save(); sheet.close(); render(); }); }, main);
}
const scoreCard = () => { const k = S.kid, sc = score(), over = k.days.length >= k.len; return `<div class="big">${ring(sc)}<div><h3>${sc === null ? 'Nothing to score yet' : over ? 'The test is finished' : sc >= 80 ? 'Going well' : sc >= 50 ? 'Some jobs were late or missed' : 'Many jobs were missed'}</h3><p class="mut small">Late counts half. Forgotten counts nothing.</p></div></div>
    <div class="days">${Array.from({ length: k.len }, (_, i) => `<i class="${i < k.days.length ? (k.days[i] >= 80 ? 'g' : 'm') : i === k.days.length ? 'now' : ''}" aria-label="Day ${i + 1}${i < k.days.length ? `, ${k.days[i]}%` : ''}">${i + 1}</i>`).join('')}</div>`; };
function progressSheet() {
  const k = S.kid, ks = stat('kid'); open(`<h2 id="sheet-h">${esc(k.name)}</h2>${test() ? `<div class="card" style="margin-top:14px">${scoreCard()}</div>` : ''}<div class="group">${line_('Jobs done', ks.all)}${line_('Days in a row', ks.streak)}${line_('Lessons done', `${Object.keys(S.kidLearn).length} of ${LESSONS.length}`)}${line_('Coins', ks.coins)}</div><div style="margin-top:9px">${statTiles('kid')}</div><h3 class="sh">What ${esc(k.name)}’s phone can do</h3>${ruleList()}${test() ? '<p class="foot">The score is something to talk about together. It doesn’t decide if you should get a dog.</p>' : ''}<button class="two late" id="cut" style="margin-top:18px">Disconnect this phone</button>${closeB('Done')}`);
  bindRules(sheet); on('#cut', () => { k.joined = false; k.code = newCode(); if (S.view === 'kid') S.view = 'you'; save(); sheet.close(); render(); note('phone', `${k.name}’s phone is disconnected`, 'It needs a new code to join again.'); });
}
const line_ = (n, v) => `<div class="row n"><span>${n}</span><span class="v">${v}</span></div>`;
const ruleList = () => `<div class="group">${Object.entries(RULES).map(([r, [a, b]]) => `<button class="row n" role="switch" aria-checked="${S.kid.rules[r] !== false}" data-rule="${r}"><div class="t"><b>${a}</b><span class="s">${b}</span></div><span class="sw"></span></button>`).join('')}</div>`;
const bindRules = root => on('[data-rule]', b => { const r = b.dataset.rule; S.kid.rules[r] = S.kid.rules[r] === false; b.setAttribute('aria-checked', String(S.kid.rules[r])); save(); }, root);
function emergency() {
  const r = S.rec, call = (n, name) => n ? `<a href="tel:${esc(n.replace(/[^\d+]/g, ''))}">Call ${esc(name)}<span>${esc(n)}</span></a>` : '', line = (n, v) => `<div class="row n"><span>${n}</span><span class="v">${esc(v || 'Not added')}</span></div>`, tab = S.tasks.find(t => t.kind === 'med' && t.done);
  open(`<div class="emg"><h2 id="sheet-h">Emergency</h2><p class="mut">Call the vet first. Say what happened and when.</p>${call(r.vettel, r.vet || 'the vet')}${call(r.night, 'the night vet')}<div class="group">${line('Dog', `${S.name}, ${dogKind()}`)}${line('Weight', r.weight)}${line('Allergies', r.allergy)}${line('Medication', r.meds)}${line('Last tablet', tab ? time(tab.done.t) + ' today' : 'None today')}${line('Microchip', r.chip)}${line('Insurance', r.policy)}${line('Treat without asking, up to', r.limit)}</div><p class="foot">Example numbers. They don’t reach a real vet.</p>${closeB('Close')}</div>`);
}

/* ---------- the person: what they did, what they won, who else helps ---------- */
const HABIT = { food: 'Meals', water: 'Water', walk: 'Walks', toilet: 'Toilet breaks', teeth: 'Teeth', med: 'Tablets', other: 'Other jobs' };
const often = (n, d) => { if (d < 3) return ''; const r = n / d; return r >= .95 ? `About ${Math.round(r)} a day` : `About ${Math.max(1, Math.round(r * 7))} a week`; };
const hours = m => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}`;
function badge(a, k) {
  const s = stat(k), l = s.got[a.id] || 0, nx = a.tiers[l], v = a.of(s, k); return `<button class="badge${l ? ' won' : ''}" data-a="${a.id}"><img class="sq" src="${Skin.art(l ? a.old ? 'trophy' : 'medal' : 'medal-off')}" alt="" style="width:33px;height:${a.old ? 36 : 33}px"><b>${a.name}</b><small>${a.old ? 'Won before' : nx ? `${Math.min(v, nx[0])} of ${nx[0]}` : 'Finished'}</small></button>`;
}
// every level of a medal counts as one
const medalList = k => ACHIEVE.filter(a => !a.old || stat(k).got[a.id]), medals = k => ACHIEVE.reduce((n, a) => n + (a.old ? 0 : stat(k).got[a.id] || 0), 0);
// your own part of the You page, laid out like the dog's: a few numbers first, then your look, what you did and your steps
// how you look: the last thing on the You page
const lookFold = () => { const row = (key, n) => `<div class="row pickc"><b>${n}</b>${Home.swatches(key, n).replace(/^<h3>.*?<\/h3>/, '')}</div>`; return fold('look', `${dot('me')}<span class="who">Edit character<small>Hair and clothes</small></span>`, `<div class="look_"><div class="fig">${Home.figure()}</div>${Home.cuts('Hairstyle').replace(/^<h3>.*?<\/h3>/, '')}<div class="group">${row('hair', 'Hair')}${row('top', 'Top')}${row('low', 'Bottoms')}${row('skin', 'Skin')}</div></div>`); };
function profile(k, all) {
  const s = stat(k);
  return `<div class="prof">${all ? `<dl>${[['Days in a row', s.streak], ['Longest run', `${s.best} ${s.best === 1 ? 'day' : 'days'}`], ['Jobs done', s.all], ['Coins', s.coins], ['Medals', medals(k)], ['Trophies', trophies(k)]].map(([n, v]) => `<div><dt>${n}</dt><dd>${v}</dd></div>`).join('')}</dl><button class="two" data-do="prizes" style="margin-top:15px">See medals and trophies</button>` : ''}
    ${all ? `<div class="sw_"><h2 class="abt">Statistics</h2>${Stats.part()}</div>` : ''}</div>`;
}
function you() {
  const k = who(), s = stat(), kid = kidView(), K = S.kid, top = Math.max(1, ...Object.values(s.n)), H = Object.keys(HABIT).filter(x => s.n[x]), person = (icon, n, t, id) => `<${id ? `button id="${id}"` : 'div'} class="row">${dot(icon)}<div class="t"><b>${esc(n)}</b><span class="s">${t}</span></div>${id ? ic('go', 'chev') : ''}</${id ? 'button' : 'div'}>`, bad = troubles();
  const l = look(), seg = (k, L, v) => `<div class="seg">${L.map(([x, t]) => `<button data-do="${k}:${x}" aria-pressed="${x === v}">${t}</button>`).join('')}</div>`, phones = [['you', test() || K ? 'Parent' : 'You'], ...(K ? [['kid', K.name]] : []), ...(S.away ? [['carer', S.away.who]] : [])];
  main.innerHTML = `<div class="pad you"><h1>${kid ? esc(K.name) : 'You'}</h1>${dogFold()}
    ${kid || !test() ? fold('me', `${Home.face()}<span class="who">Profile<small>${s.streak} ${s.streak === 1 ? 'day' : 'days'} in a row</small></span>`, profile(k, 1)) : ''}
    ${!kid && test() && K.joined ? fold('kid', `${dot('people')}<span class="who">${esc(K.name)}<small>Walks, jobs and lessons</small></span>`, `<div class="prof"><div class="sw_">${Stats.part()}</div></div>`) : ''}
    ${kid ? '' : `<h2>${S.away ? `${esc(S.name)} is at ${esc(S.away.who)}’s` : 'People'}</h2>${S.away ? awayCard(bad) : ''}<div class="group">${test() ? '' : person('me', 'Jo', 'Can do jobs and see records')}${K ? person('phone', K.name, K.joined ? 'Child’s phone, connected' : 'Waiting for the code', K.joined ? 'k-rules' : 'k-code') : person('key', 'Add a child’s phone', 'Only the dog, their jobs and lessons', 'k-add')}${test() ? '' : stayRows()}</div>`}
    ${!kid && test() && K.joined ? `<button class="card kidcard" id="kidp" style="margin-top:9px">${ring(score())}<div class="t"><h3>${esc(K.name)}’s test</h3><p class="mut small">Day ${Math.min(K.len, K.days.length + 1)} of ${K.len}. See the score and what ${esc(K.name)}’s phone can do.</p></div>${ic('go', 'chev')}</button>` : ''}
    ${window.Wild && S.adv ? Wild.card() : ''}
    ${settings(kid, phones)}
    ${kid ? `<button class="two" id="help" style="margin-top:20px">${ic('hand')}Ask a grown-up for help</button>` : ''}
    ${lookFold()}</div>`;
  bind('help', askHelp); bind('kidp', progressSheet); bind('k-add', addKid); bind('k-code', codeSheet); bind('k-rules', progressSheet); bindYou(); Stats.bind(); bindSet(); bind('s-try', tryAlert); bind('back', bringHome); bind('rep', reportSheet);
  bind('ask', () => { S.away.asked = true; S.away.asks++; save(); render(); note('dog', `${S.away.who} has been asked`, `Open You, go to the end and choose ${S.away.who} to answer.`); });
  bind('s-acc', () => { S.accidents = !S.accidents; if (!S.accidents) S.tasks.forEach(t => { if (!t.done) t.mess = null; }); save(); render(); });
  bind('s-ex', () => { fillLog(k); S.test_ = true; if (k === 'you' && test() && K?.joined) fillLog('kid'); if (test() && K?.joined) { S.sib = K.name === 'Leo' ? 'Mia' : 'Leo'; fillLog('sib'); } if (!test()) fillLog('jo'); const n = { food: 28, water: 27, walk: 26, toilet: 52, teeth: 8 }; for (const x in n) s.n[x] = (s.n[x] || 0) + n[x]; s.all += 141; s.on += 132; s.min += 740; s.streak += 9; s.best = Math.max(s.best, s.streak); s.hist = [...s.hist, 2, 2, 1, 2, 2, 2, 2, 2, 2, 2, 2, 2].slice(-28); S.dryBest = Math.max(S.dryBest, 9); S.dry = Math.max(S.dry, 9); save(); award(k); render(); });
  for (const i of ['s-dog', 's-breed']) bind(i, () => { open(`<h2 id="sheet-h">Your dog</h2><label class="f"><span>Name</span><input id="d-name" ${nameBox()} maxlength="12" autocomplete="off"></label>${dogChips(1)}<button class="go" id="ok">Save</button>${closeB()}`); document.activeElement?.blur(); on('#ok', () => { S.name = $('d-name').value.trim() || APP.dog; S.dog = val('dog'); S.coat = val('coat'); PUP = null; save(); sheet.close(); render(); Room.mood(); }); });
  bind('s-re', b => { const e = $('s-re'); if (!e.dataset.sure) { e.dataset.sure = 1; e.textContent = 'Really start again?'; return; } S = start(); busy = false; save(); Room.at('home'); render(); });
}
function things() {
  const T = [...(canShop() ? [['shop', 'Shop']] : []), ['stats', 'Stats'], ['prizes', 'Prizes'], ['max', S.name]]; if (S.shelf === 'mine') { S.shelf = 'shop'; Shop.at('mine'); } if (!T.some(q => q[0] === S.shelf)) S.shelf = 'max'; const k = S.shelf;
  $('shelfbar').innerHTML = T.map(([q, t]) => `<button data-do="shelf:${q}" aria-pressed="${q === k}">${esc(t)}</button>`).join('');
  if (k === 'shop') Shop.draw();
  else if (k === 'stats') main.innerHTML = `<div class="pad gstats">${Stats.game()}</div>`;
  else if (k === 'prizes') { main.innerHTML = `<div class="pad"><h3 class="gh">Medals<span>${medals(who())} won</span></h3><p class="mut">Only for real jobs.</p><div class="badges" style="margin-top:12px">${medalList(who()).map(a => badge(a, who())).join('')}</div>${trophyShelf(who())}<h3 class="gh" style="margin-top:27px">Goals in the games</h3><p class="mut">Each one is won once. Some give ${esc(S.name)} a thing you can’t buy.</p>${Goals.all()}</div>`; on('[data-a]', b => badgeSheet(b.dataset.a), main); }
  else {
    const own = parent(), born = S.rec.born; main.innerHTML = `<div class="pad"><div class="max-h"><img class="sq" src="${pic(S.dog, 'sit')}" alt="" style="height:84px"><div><h1>${esc(S.name)}</h1><p class="mut">${dogKind()}${own && born ? `<br>Born ${esc(born)}` : ''}</p></div></div>
      ${window.Rank && S.adv && !carer() ? Rank.page() : ''}${carer() ? '' : tricks()}<h3 class="sh">Done today</h3><div class="group">${S.tasks.filter(t => t.done).sort((a, b) => b.done.t - a.done.t).slice(0, 3).map(t => `<div class="row">${dot(KINDS[t.kind].icon, 'd')}<div class="t"><b>${esc(nameOf(t))}</b><span class="s">${doneLine(t)}</span></div></div>`).join('') || '<div class="row"><div class="t">Nothing is done yet today.</div></div>'}</div>${own && !test() ? records() : ''}</div>`; if (own && !test()) bindRecords();
  }
  const b = k === 'shop' ? Shop.bar() : ''; $('buybar').innerHTML = b; $('buybar').hidden = !b;
}
function awayCard(bad) {
  const last = [...S.tasks.filter(x => x.done?.img).map(x => ({ ...x.done, name: x.name })), ...(S.away.hello ? [{ ...S.away.hello, name: 'Hello from ' + S.name, by: S.away.who }] : [])].sort((a, b) => b.t - a.t)[0];
  return `<div class="card" style="margin-bottom:12px"><div class="next">${last ? shot(last) : dot('people')}<div><h3>${last ? esc(last.name) : `${esc(S.away.who)} has the list`}</h3><p class="${bad.length ? 'late' : 'mut'}">${bad.length ? `${esc(nameOf(bad[0]))} hasn’t been recorded.` : S.away.to && !last ? `Comes home ${dateLine(S.away.to, S.away.tt)}` : last ? `${esc(last.by)} at ${time(last.t)}` : 'Photos will show up here.'}</p></div></div><button class="go" id="ask"${S.away.asks >= 2 || S.away.asked ? ' disabled' : ''}>${S.away.asked ? `${esc(S.away.who)} has been asked` : `How’s ${esc(S.name)}?`}</button><div class="pair" style="margin-top:8px"><button class="two" id="rep">Report</button><button class="two" id="rec-on">Receipt</button></div><button class="two" id="back" style="margin-top:9px">${esc(S.name)} is home</button></div>`;
}
function badgeSheet(id) {
  const a = ACHIEVE.find(x => x.id === id), k = who(), s = stat(), l = s.got[id] || 0, v = a.of(s, k), nx = a.tiers[l];
  open(`<div class="bigbadge"><img class="sq" src="${Skin.art(l ? a.old ? 'trophy' : 'medal' : 'medal-off')}" alt="" style="width:66px;height:${a.old ? 72 : 66}px"></div><h2 id="sheet-h" style="text-align:center">${a.name}</h2><p class="mut" style="text-align:center">${a.what}</p>${nx ? `<div class="prog" style="margin-top:18px"><div class="bar"><i style="width:${Math.min(100, v / nx[0] * 100)}%"></i></div>${Math.min(v, nx[0])} of ${nx[0]}</div>` : ''}<div class="group">${a.tiers.map(([n, c], i) => `<div class="row n"><span>${id === 'streak' ? { 7: '1 week', 30: '1 month', 60: '2 months', 90: '3 months' }[n] : n === 1 ? 'Once' : n + (id === 'dry' ? ' days' : ' times')}</span><span class="v coins">${i < l ? 'Won ' : ''}<img src="${art('coin')}" alt="coins">${c}</span></div>`).join('')}</div>${closeB('Close')}`);
}
const coatChips = (dog, c) => chips('coat', `Which colour? <span id="c-name">${coat(breed(dog), c)[0]}</span>`, Object.entries(breed(dog).coats).map(([k, q]) => [k, q[0]]), coat(breed(dog), c).id);
// pic: with his picture above it, for the places where the room is covered. It stays in view while you go down the list
const dogChips = pic => `<div class="pupw">${pic ? `<div class="pup" id="pup">${Home.pup()}</div>` : ''}${chips('dog', 'Which dog?', Object.entries(BREED).map(([k, b]) => [k, b.name]), breed().id)}<div id="coats">${coatChips(breed().id, coat().id)}</div></div>`;
// the heads come from the big picture, so they wait until it is there
function heads() { const d = val('dog'), f = $('pup'); if (f && !f.firstChild) { const h = Home.pup(); if (h) f.innerHTML = h; } if (d) document.querySelectorAll('[name="dog"],[name="coat"]').forEach(i => { const s = i.nextElementSibling, q = !s.querySelector('img') && (i.name === 'dog' ? Home.head(i.value, i.value === S.dog ? S.coat : '') : Home.head(d, i.value)); if (q) s.insertAdjacentHTML('afterbegin', q); }); }
document.addEventListener('change', e => { if (e.target.name === 'dog' && $('coats')) { $('coats').innerHTML = coatChips(e.target.value, e.target.value === S.dog ? S.coat : ''); heads(); } if (e.target.name === 'coat' && $('c-name')) $('c-name').textContent = coat(breed(val('dog')), e.target.value)[0]; if (['dog', 'coat'].includes(e.target.name) && $('coats')) tryDog(); });
// the dog in the room, and in the sheet, changes with every tap
function tryDog() { PUP = { dog: val('dog'), coat: val('coat') }; Home.suit(); Home.draw(); const f = $('pup'); if (f) f.innerHTML = Home.pup(); }
sheet.addEventListener('close', () => { if (PUP && S.setup) { PUP = null; Home.suit(); Home.draw(); } });
new MutationObserver(heads).observe(document.body, { childList: true, subtree: true });
function tryAlert() {
  const t = upNext() || S.tasks[0]; if (!t) return;
  if (PHONE) { PHONE.postMessage({ type: 'try', item: alertFor(t) }); note('bell', 'A message is on its way', 'Lock the phone now. It arrives in 8 seconds. Hold it to see the buttons.'); }
  else if (mine(t)) ask(t); else note('bell', question(t), `${nm(turn(t))} would get this one.`);
}

/* ---------- first start: whose phone is this? ---------- */
const AGE = { kid: ['boy', 'girl'], teen: ['teenboy', 'teengirl'], adult: ['man', 'woman'] }; let mine_ = { age: 'adult', sex: 'x' };
// the app gives you a person from what you say about yourself. The same shape for everyone of that age; you change the colours
const fits = () => AGE[mine_.age][mine_.sex === 'm' ? 0 : mine_.sex === 'f' ? 1 : S.any ??= Math.random() * 2 | 0], meNow = () => { Home.st.who = { ...(Home.st.who || ME), who: fits() }; Home.draw(); };
const afterMe = () => { S.me[S.view === 'kid' ? 'kid' : 'you'] = Home.st.who || { ...ME }; Home.st.who = null; };
const STEPS = {
  who: () => [null, `<h1>Who’s this phone for?</h1><div class="pickl">${[['own', 'dog', 'I have a dog', 'Keep track of real care, alone or as a family'], ['parent', 'people', 'I’m a parent', 'My child wants a dog. Let’s try a virtual one first'], ['join', 'key', 'I have a code', 'From a parent, or a friend whose dog I’m looking after']].map(([k, i, a, b]) => `<button class="card" data-p="${k}">${dot(i)}<div class="t"><h3>${a}</h3><p>${b}</p></div>${ic('go', 'chev')}</button>`).join('')}</div>`, () => on('[data-p]', b => step(b.dataset.p === 'join' ? 'join' : 'me-' + b.dataset.p), main)],
  'me-own': () => about('own'), 'me-parent': () => about('parent'), 'me-kid': () => about('kid'),
  own: () => ['me-own', `<h1>Meet your dog</h1><p class="mut">Later, a photo of your own dog makes the drawing.</p><label class="f"><span>Dog’s name</span><input id="n" ${nameBox()} maxlength="12" autocomplete="off"></label>${dogChips()}<button class="go" id="ok">Start</button>`, () => $('ok').onclick = () => { S.name = $('n').value.trim() || APP.dog; S.dog = val('dog'); S.coat = val('coat'); PUP = null; S.mode = 'own'; S.view = 'you'; S.kid = null; S.tasks = freshTasks(); S.lists = freshLists(); if (LIVE) { S.t = clock(); S.tasks = S.tasks.map(t => ({ ...t, done: S.t >= t.at + 30 ? { by: 'You', t: t.at } : null })); } else S.t = hm(16, 50); begin(); }],
  parent: () => ['me-parent', `<h1>Your child’s trial</h1><p class="mut">You’re in charge from this phone. Your child gets a simpler one.</p><label class="f"><span>Child’s first name or nickname</span><input id="k" value="Ava" maxlength="16" autocomplete="off"></label><label class="f"><span>The dog’s name</span><input id="n" ${nameBox()} maxlength="12" autocomplete="off"></label>${dogChips(1)}${chips('len', 'How long?', [[7, '1 week'], [14, '2 weeks'], [28, '4 weeks']], 14)}<button class="go" id="ok" style="margin-top:20px">Make a code</button>`, () => $('ok').onclick = () => { S.name = $('n').value.trim() || APP.dog; S.dog = val('dog'); S.coat = val('coat'); PUP = null; S.mode = 'kid'; S.kid = newKid($('k').value.trim() || 'Ava', Number(val('len'))); S.view = 'you'; S.tasks = kidTasks(S.kid.name); S.lists = freshLists(S.kid.name); S.t = LIVE ? clock() : hm(7); S.alarms = {}; step('talk'); }],
  join: () => [S.setup ? null : 'who', `<h1>Type in your code</h1><p class="mut">It’s on the other person’s phone. Six letters and numbers.</p><input class="big-in f" id="c" aria-label="Code" aria-describedby="err" maxlength="7" autocomplete="one-time-code" autocapitalize="characters" spellcheck="false" placeholder="ABC DEF"><p class="err" id="err" role="alert"></p>${S.setup && S.kid && !S.kid.joined ? `<p class="mut small">Trying the draft? The code is ${showCode(S.kid.code)}.</p>` : ''}<button class="go" id="ok">Connect</button>`, () => $('ok').onclick = () => {
    const c = $('c').value.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (S.kid && !S.kid.joined && c === S.kid.code) { S.view = 'kid'; mine_ = { age: 'kid', sex: 'x' }; return step('me-kid'); }
    if (S.away && c === S.away.code) { S.view = 'carer'; S.tab = 'dog'; save(); return render(); }
    $('err').textContent = c.length < 6 ? 'The code has six letters and numbers.' : S.setup ? 'That code doesn’t match. Check the other phone.' : 'No phone is using that code. In this draft, set up the parent’s phone first.'; $('c').focus();
  }],
};
function about(next) {
  const kid = next === 'kid'; return [kid ? 'join' : 'who', `<h1>${kid ? `Hi ${esc(S.kid.name)}` : 'About you'}</h1><p class="mut">This is you in the app. You walk with ${esc(S.name)} and play in the games.</p>${chips('age', 'How old are you?', [['kid', 'Kid'], ['teen', 'Teens to 20s'], ['adult', 'Grown up']], mine_.age)}${chips('sex', 'Who should it look like?', [['f', mine_.age === 'kid' ? 'Girl' : 'Woman'], ['m', mine_.age === 'kid' ? 'Boy' : 'Man'], ['x', 'Either is fine']], mine_.sex)}<div id="mycol">${Home.cuts('Hairstyle')}${Home.swatches('hair', 'Hair')}${Home.swatches('top', 'Top')}${Home.swatches('low', 'Bottoms')}${Home.swatches('skin', 'Skin')}</div><div class="dock"><button class="go" id="ok">Next</button></div>`, () => {
    if (!Home.st.who) meNow(); main.querySelectorAll('input').forEach(i => i.onchange = () => { mine_ = { age: val('age'), sex: val('sex') }; main.querySelectorAll('[name=sex]+span').forEach((e, i) => { e.textContent = [mine_.age === 'kid' ? 'Girl' : 'Woman', mine_.age === 'kid' ? 'Boy' : 'Man', 'Either is fine'][i]; }); meNow(); });
    $('ok').onclick = () => { if (!kid) { S.view = 'you'; afterMe(); return step(next); } afterMe(); return test() ? step('kidplan') : joined(); };
  }];
}
function step(k) { if (!['who', 'me-own', 'me-parent', 'own', 'parent'].includes(k)) PUP = null; S.step = k; save(); main.scrollTop = 0; render(); }
function begin() { S.adv = null; S.tricks = []; S.trk = null; S.brk = null; S.house = null; S.fence = null; S.paths = null; S.pools = null; S.land = []; S.yard = {}; S.yardT = {}; S.gone = {}; S.stock = {}; S.put = {}; S.turn = {}; S.paint = null; S.paints = []; S.hide = {}; S.aim = null; S.trip = null; S.steps = null; S.hint = {}; S.moves = []; S.aheadOut = undefined; S.petAt = 0; S.openAll = 0; S.dn = dayNo(); S.test_ = false; Quest.reset(); Walk.reset(); S.setup = true; S.tab = 'dog'; S.away = null; S.planned = null; S.stays = []; S.skip = 0; S.learn = {}; S.kidLearn = {}; S.toured = {}; S.snooze = {}; S.shut = {}; S.sib = null; S.rest = []; S.stat = {}; S.own = [...OWNED]; S.use = { ...USED }; S.need = test() ? { toilet: 8, food: 8, water: 8, walk: 8, play: 8 } : { toilet: 6, food: 8, water: 8, walk: 9, play: 6 }; S.dry = S.dryBest = 0; S.wd = new Date().getDay(); S.date = dayKey(); Room.at('home'); if (!test()) { S.tasks.forEach(t => { if (!t.done) return; t.free = 1; if (t.done.by === 'You') credit(t); }); award('you', true); } newTrick(); save(); PHONE?.postMessage({ type: 'allow' }); render(); Room.mood(); }

/* ---------- moving around ---------- */
// round 18: calm icons for the menu, one colour, on 14 by 14 squares
const MENU = { dog: '.|6-2 10-2|5-4 10-2|4-8|3-8|2-10|1-12|0-14|2-10|2-10|2-4 8-4|2-4 8-4|2-4 8-4', today: '.|3-2 9-2|1-12|1-12|.|1-12|1-9 12-1|1-8 11-2|1-2 5-3 10-3|1-3 6-1 9-4|1-4 8-5|1-12|1-12', learn: '.|.|1-5 8-5|0-6 8-6|0-6 8-6|0-6 8-6|0-6 8-6|0-6 8-6|0-6 8-6|0-6 8-6|0-6 8-6|3-3 8-3|6-2', you: '.|5-4|4-6|4-6|4-6|4-6|5-4|.|3-8|2-10|1-12|1-12|1-12' };
MENU.guide = MENU.learn; const menuIcon = k => `<svg class="mi" viewBox="0 0 14 14" width="28" height="28" fill="currentColor" shape-rendering="crispEdges" aria-hidden="true">${MENU[k].split('|').map((r, y) => r === '.' ? '' : r.split(' ').map(q => { const [x, w] = q.split('-'); return `<path d="M${x} ${y}h${w}v1H${x}z"/>`; }).join('')).join('')}</svg>`;
// until somebody writes a name he is called APP.dog: the box is empty and shows that name in grey
const nameBox = () => `value="${S.name === APP.dog ? '' : esc(S.name)}" placeholder="${esc(APP.dog)}"`;
const TABS = { dog: ['max', 30, 30, '', () => { main.innerHTML = ''; }], today: ['today', 24, 26, 'Today', today], learn: ['learn', 28, 24, 'Learn', learn], you: ['you', 24, 26, 'You', you], guide: ['learn', 28, 24, 'Routine', () => guidePage()], sos: [null, 0, 0, 'Vet', null] };
// how much of the room a page covers: half (you still see Max: his things, the map, the house), or solid: all of it (Today, Learn, You: round 12)
const shape = c => { const a = $('app'), was = a.classList.contains('solid'); a.classList.remove('first', 'long', 'tall', 'full', 'nav', 'low', 'solid'); if (was) a.classList.remove('big'); if (c) a.classList.add(...c.split(' ')); if (!c || c.startsWith('first')) a.classList.remove('big'); };
let shown = '';
function render() {
  Skin.set(); Type.set();
  const joinV = S.view === 'kid' && S.kid && !S.kid.joined, page = $('page');
  if (!S.setup || joinV) {
    const k = joinV ? (['me-kid', 'kidplan'].includes(S.step) ? S.step : 'join') : S.step; $('tabs').hidden = $('shelfbar').hidden = $('buybar').hidden = true; page.hidden = false; shape(['parent', 'talk', 'times', 'kidplan'].includes(k) ? 'first long' : 'first'); const [back, html, go_] = STEPS[k](); if (!k.startsWith('me-')) Home.st.who = k === 'who' ? null : S.setup ? null : S.me.you;
    main.innerHTML = `<div class="hi">${back ? `<div class="top"><button id="bk" aria-label="Back">${ic('back')}</button></div>` : ''}${html}</div>`; bind('bk', () => { if (back === 'join') { S.step = 'join'; return render(); } step(back); }); Home.draw(); return go_();
  }
  if (Home.st.who) Home.st.who = null;
  const L = carer() ? ['dog', 'today', 'guide', 'sos'] : kidView() ? ['dog', 'today', ...(S.kid.rules.play ? ['learn'] : []), 'you'] : ['dog', 'today', 'learn', 'you']; if (!L.includes(S.tab) && !(['things', 'map', 'house'].includes(S.tab) && !carer())) S.tab = 'dog';
  $('tabs').hidden = false; $('tabs').style.gridTemplateColumns = `repeat(${L.length},1fr)`; const cur = ['things', 'map', 'house'].includes(S.tab) ? 'dog' : S.tab;
  Home.suit(); TABS.dog.splice(1, 2, ...Skin.size('max'));
  $('tabs').innerHTML = L.map(k => { const [i, w, h, t] = TABS[k]; return `<button data-tab="${k}"${cur === k ? ' aria-current="page"' : ''}>${MENU[k] ? menuIcon(k) : ic('cross')}${k === 'dog' ? esc(S.name) : k === 'today' && kidView() ? 'My jobs' : k === 'you' && kidView() ? esc(S.kid.name) : t}<i class="n" hidden></i></button>`; }).join(''); if (S.tab === 'learn' && S.saw?.learn !== todayKey()) { S.saw = { ...S.saw, learn: todayKey() }; save(); }
  on('[data-tab]', b => b.dataset.tab === 'sos' ? emergency() : b.dataset.tab === 'dog' && S.tab === 'dog' && !carer() ? Home.page() : b.dataset.tab === 'dog' && Home.X.land?.() || go(b.dataset.tab), $('tabs'));
  if (shown !== S.tab) { shown = S.tab; page.hidden = true; void page.offsetWidth; } page.hidden = S.tab === 'dog' || S.tab === 'map' && (!Home.X.card || Home.X.low); $('shelfbar').hidden = S.tab !== 'things'; $('buybar').hidden = true; shape(S.tab === 'dog' ? '' : ['today', 'learn', 'guide', 'you'].includes(S.tab) ? 'big solid nav' : S.tab === 'map' ? 'low nav' : 'nav');
  const y = main.scrollTop; (S.tab === 'things' ? things : TABS[S.tab][4])(); main.scrollTop = y; Home.draw(); if (typeof Tour !== 'undefined') Tour.check();
}
// the small numbers on the menu: what still waits for you there. Today: jobs whose time has come (in the test only the late ones, nobody reminds a child on time) and photos to look at.
// Learn: a lesson, until you have been there today. You: a code nobody has typed in yet
const todayKey = () => `${S.dn || 0}-${S.wd}-${S.skip || 0}`;
function waits(k) {
  if (!S.setup || S.away && parent() && k !== 'today') return 0;
  if (k === 'today') return visible().filter(t => t.done ? t.done.check && parent() : parent() && test() ? false : kidView() && test() ? isLate(t) || t.mess || t.emg : isDue(t) && !(S.snooze[t.id] > S.t)).length + (carer() || test() && parent() ? 0 : S.tasks.filter(t => t.bowl === 1 || Out.due(t)).length);
  if (k === 'learn') return nextLesson() >= 0 && S.saw?.learn !== todayKey() ? 1 : 0;
  if (k === 'you') return parent() && test() && !S.kid.joined ? 1 : 0;
  if (k === 'dog') return kidView() && S.paws && S.t >= S.paws.at + 15 || carer() && S.away.asked ? 1 : 0; return 0;
}
function badges() { document.querySelectorAll('#tabs [data-tab]').forEach(b => { const e = b.querySelector('.n'), n = String(waits(b.dataset.tab) || ''); if (e && e.textContent !== n) { e.textContent = n; e.hidden = !n; n ? b.setAttribute('aria-description', n + ' to do') : b.removeAttribute('aria-description'); } }); }
function go(tab) { const same = S.tab === tab; S.tab = tab; Home.X.leave?.(); busy = false; save(); if (!same) main.scrollTop = 0; render(); }
sheet.addEventListener('click', e => { if (e.target === sheet) sheet.close(); });

/* ---------- the real phone: hand it the next three days of messages, take its answers ---------- */
const alertFor = t => ({ id: t.id, title: question(t), body: how(t) === 'photo' ? 'Send a photo to record it.' : t.kind === 'walk' && t.plan ? `The plan is ${t.plan} minutes.` : `It was set for ${time(t.at)}.`, kind: how(t) === 'photo' ? 'photo' : how(t) === 'steps' ? 'walk' : test() ? 'quick' : 'ask' });
function plan() {
  if (!PHONE || !S.setup) return; if (test() && parent()) return PHONE.postMessage({ type: 'plan', items: [] }); const L = [], quiet = kidView() && !S.kid.rules.alerts, base = new Date(); base.setHours(0, 0, 0, 0);
  if (!quiet) for (let d = 0; d < 3; d++) for (const t of d ? [...S.tasks.filter(x => x.every !== 'once'), ...S.rest].filter(x => activeOn(x, (S.wd + d) % 7)) : S.tasks) {
    if (d === 0 && t.done || !(mine(t) || parent())) continue; const at = m => base.getTime() + d * 864e5 + m * 6e4, own = mine(t) && [me(), 'Anyone'].includes(turn(t));
    if (own && test()) { if (S.alarms[t.id]) L.push({ id: t.id, title: 'Your alarm', body: `${t.name}, ${time(t.at)}`, kind: 'tell', when: at(t.at) }); L.push({ id: t.id, title: `${S.name} ${JOBS[t.kind][1] || 'is waiting'}`, body: `${t.name} was at ${time(t.at)}.`, kind: 'quick', when: at(t.at + GRACE), late: 1 }); continue; }
    if (own) { L.push({ ...alertFor(t), when: at(t.at) }); if (d === 0 && S.snooze[t.id] && S.snooze[t.id] !== t.at) L.push({ ...alertFor(t), when: at(S.snooze[t.id]) }); }
    L.push({ id: t.id, title: t.kind === 'toilet' && S.accidents ? `${S.name} had an accident` : `${t.name} not recorded`, body: t.kind === 'toilet' && S.accidents ? 'Open the app to clean up.' : t.kind === 'med' ? 'Check before giving a tablet.' : `${S.name} ${KINDS[t.kind].mood}.`, kind: mine(t) && t.kind !== 'med' && t.kind !== 'toilet' ? 'late' : 'tell', when: at(t.at + t.wait), late: 1 });
  }
  PHONE.postMessage({ type: 'plan', items: L.filter(i => i.when > Date.now()).sort((a, b) => a.when - b.when).slice(0, 60) });
}
window.fromPhone = L => { for (const a of L) { if (a.day && a.day !== dayKey()) continue; if (a.action === 'open') go('dog'); else if (a.action === 'photo' && !a.id) gotPhoto(a.img); else answer(a.id, a.action, { ...(a.img ? { img: a.img } : {}), ...(a.t != null ? { t: a.t } : {}) }); } };
function tickLive() { if (!S.setup) return; const n = clock(); if (S.date !== dayKey()) { S.date = dayKey(); S.t = n; newDay(); save(); render(); Room.mood(); } else if (n > S.t) pass(n - S.t); }
if (LIVE) { document.documentElement.classList.add('live'); setInterval(tickLive, 15000); document.addEventListener('visibilitychange', () => document.hidden || tickLive()); }
window.__app = { get S() { return S; }, go, pass };
if (S.away) Room.at('friend');
if (LIVE) tickLive();
Home.ready.then(() => { $('app').classList.remove('wait'); render(); if (S.setup) { plan(); Room.mood(); } }); PHONE?.postMessage({ type: 'ready' });
