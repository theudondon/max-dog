// The toilet break (round 24): BREAK minutes outside, and the app counts them. It goes on when the app is closed.
// Too short: what is missing is made up later the same day, by going out again or on a walk. Until then the job counts as late.
// S.brk = { id, at: time of the day it began, t0: the real clock, plus: minutes the test buttons added, f: 60 when a minute lasts a second (test), need: how many minutes, more: the photo }
// On a job: done.own minutes of the break itself, done.more = [[minutes, when]] going out again for it, done.out both together,
// done.left still to make up, done.again from when, done.made when it was made up. out, left and made are worked out by settle()
const Out = window.Out = (() => {
  const K = Home.kit, { X, st } = K, ACT = Home.ACT, N = () => esc(S.name), mins = n => `${n} ${n === 1 ? 'minute' : 'minutes'}`;
  // the grown-up of a trial and a sitter only tick it
  let bigTo = 0; const asks = () => S.setup && !carer() && !S.away && !(test() && parent());
  const job_ = () => S.brk && S.tasks.find(t => t.id === S.brk.id), gone = () => S.brk ? Math.max(0, (Date.now() - S.brk.t0) / 6e4 * (S.brk.f || 1)) + (S.brk.plus || 0) : 0;
  const more_ = n => `${n} more ${n === 1 ? 'minute' : 'minutes'}`, later_ = () => S.t + (S.t < hm(19) ? 120 : 30), lack = n => n < BREAK ? { left: BREAK - n, again: later_() } : {};
  function sheet_(t, more) {
    if (S.brk) { if (sheet.open) sheet.close(); go('dog'); st.brk = 0; K.draw(); return true; } const left = t.done?.left, need = left || BREAK, o = owe(t);
    open(`<h2 id="sheet-h">${left ? more_(left) : `Take ${N()} out`}</h2><p class="mut">${left ? 'The last break was too short. Go outside again to make it up. A walk counts too.' : `A toilet break is ${BREAK} minutes outside.`}${o ? ` ${mins(o)} ${o === 1 ? 'is' : 'are'} missing from before. Stay longer to make up for ${o === 1 ? 'it' : 'them'} too.` : ''} Start when you go out of the door.</p><button class="go" id="ok">Start now</button><button class="two" id="been" style="margin-top:9px">We have been out</button>${closeB('Not yet')}`);
    on('#ok', () => start(t, more)); on('#been', () => been(t, more, need)); return true;
  }
  // 'Has he been out?' and the answer was yes: then only how long. A child is told that he needs to go, so that one starts
  const asked = (t, more) => kidView() || t.emg || S.brk ? sheet_(t, more) : been(t, more, t.done?.left || BREAK);
  function been(t, more, need) {
    const o = owe(t); let n = need; open(`<h2 id="sheet-h">How long were you outside?</h2><div class="count"><button data-n="-1" aria-label="1 minute less">−</button><b aria-live="polite"></b><button data-n="1" aria-label="1 minute more">+</button></div><p class="mut" id="b-w" style="margin-top:12px"></p><button class="go" id="ok">Save</button>${closeB()}`);
    const show = () => { sheet.querySelector('.count b').textContent = n + ' min'; $('b-w').textContent = n < need ? `${mins(need - n)} short. You make up the rest later today.` : o && n > need ? `Long enough, and it makes up ${mins(Math.min(o, n - need))} from before.` : 'That is long enough.'; }; show(); on('[data-n]', e => { n = Math.max(1, Math.min(30, n + Number(e.dataset.n))); show(); }); on('#ok', () => { sheet.close(); count(t, n, S.t, more); });
  }
  function start(t, more) {
    S.brk = { id: t.id, at: S.t, t0: Date.now(), plus: 0, f: S.fast ? 60 : 1, need: t.done?.left || BREAK, more: more || null }; delete S.snooze[t.id]; st.brk = 0; st.sel = null; st.words = null; bigTo = performance.now() + 9000; save(); if (sheet.open) sheet.close(); go('dog'); MiniGames.api.snd.good(); if (!K.out && K.mode === 'room' && !K.asleep()) ACT.out(); K.draw();
  }
  // What is missing on the other short breaks of today
  const owe = t => S.tasks.reduce((a, x) => a + (x !== t && x.done?.left || 0), 0), full_ = () => S.brk.need + owe(job_());
  // Every minute outside counts once. First a break has its own minutes. What is over (a longer break, going out again, a walk) pays off
  // what is missing on an earlier break of the same day, the oldest first. It is worked out from the start each time, so a tick that is taken back gives its minutes back.
  function settle(quiet) {
    const T = S.tasks.filter(t => t.kind === 'toilet' && t.done?.out && !t.mess && !t.done.on), R = { coins: 0, gave: 0 };
    for (const { done: d } of T) if (d.own === undefined) { d.own = d.made ? BREAK - 1 : d.out; if (d.made) d.more = [[1, d.made]]; }   // a save from before this
    const need = T.map(t => ({ t, n: Math.max(0, BREAK - t.done.own), at: 0 })), src = [], give = (q, s) => { const k = Math.min(q.n, s.n); if (k > 0) { q.n -= k; s.n -= k; q.at = Math.max(q.at, s.at); } };
    for (const q of need) { const d = q.t.done; if (d.own > BREAK) src.push({ at: d.t, n: d.own - BREAK }); for (const [n, at] of d.more || []) { const s = { at, n }; give(q, s); if (s.n) src.push(s); } }
    for (const w of S.tasks) if (w.kind === 'walk' && w.done) src.push({ at: w.done.t, n: (w.done.min || 0) - BREAK * S.tasks.filter(x => x.done?.on === w.id).length });
    src.sort((a, b) => a.at - b.at); need.sort((a, b) => a.t.done.t - b.t.done.t); for (const s of src) for (const q of need) if (s.n > 0 && s.at >= q.t.done.t) give(q, s);
    for (const { t, n, at } of need) {
      const d = t.done, was = d.left || 0; d.out = d.own + (d.more || []).reduce((a, m) => a + m[0], 0);
      if (n !== was) { credit(t, -1); if (n) { d.left = n; d.again = later_(); } else { delete d.left; delete d.again; } credit(t, 1); R.gave += Math.max(0, was - n); }
      if (!n && d.own < BREAK) d.made = at; else delete d.made;
      const k = keyOf(d.by), over = (t.paid || 0) - worth(t); if (k && !t.free && over > 0) { const c = Math.min(stat(k).coins, over); stat(k).coins -= c; t.paid -= c; } else { const c = pay(t, 1); if (k === who()) R.coins += c; }
    }
    if (R.coins && !quiet) award(who()); return R;
  }
  // so many minutes were outside: the job is done, or the rest of one is
  function count(t, n, at, more, o = {}) {
    if (t.done?.left) return makeUp(t, n, at, o); const was = owe(t); finish(t, { ...more, t: at, out: n, ...lack(n) }, o); const k = was - owe(t); if (S.tab !== 'dog' || o.still) return;
    if (n < BREAK) K.say(`${mins(n)} outside. ${BREAK - n} more later today`, 3600); else if (k > 0) K.say(owe(t) ? `${mins(k)} made up. ${owe(t)} still to go` : 'The short break is made up. Well done!', 3600);
  }
  function makeUp(t, n, at, o = {}) {
    const d = t.done; d.own ??= d.out; (d.more ||= []).push([n, at]); const { coins } = settle(o.quiet); if (coins > 0 && !o.quiet) Home.paid(coins); save();
    if (!o.quiet) { K.change({ toilet: 2 }, 'toilet'); if (S.tab === 'dog' && !o.still) K.say(d.left ? `${mins(d.left)} still to go` : `That makes ${BREAK} minutes. Well done!`, 3200); if (!o.still) render(); } award(who());
  }
  function end(full) {
    const b = S.brk, t = job_(), n = Math.min(full_(), Math.floor(gone())); S.brk = null; st.brk = 0; save(); if (!t || t.done && !t.done.left) return K.draw();
    if (n < 1) { K.say('Not even a minute. Go out again when you can', 3200); return K.draw(); }
    const still = busy || sheet.open || st.step === 'game' || !['dog', 'today'].includes(S.tab); count(t, n, b.at, b.more, { still });
    if (full) { ring(); if (still || S.tab !== 'dog') note('tree', 'The toilet break is done', `${N()} was outside long enough.`, () => go('dog'), null, { act: 'toilet' }); }
  }
  const ring = () => { MiniGames.api.snd.win(); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate([60, 60, 60]); };
  // his own minutes are done, but some are missing from before: the clock goes on for those
  const extra = () => gone() >= S.brk.need, part = () => extra() ? (gone() - S.brk.need) / Math.max(1, full_() - S.brk.need) : gone() / S.brk.need;
  const clock_ = () => { const s = Math.max(0, Math.ceil(((extra() ? full_() : S.brk.need) - gone()) * 60)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
  // the numbers on the screen, without drawing the bubble again
  function show() { if (!S.brk) return; const c = clock_(); document.querySelectorAll('.brk_').forEach(e => { if (e.textContent !== c) e.textContent = c; }); const i = document.querySelector('.brkm i'); if (i) i.style.width = Math.min(100, part() * 100) + '%'; }
  let bigWas = false; const big = () => performance.now() < bigTo;
  function tick() { if (!S.brk) return; if (big() !== bigWas) { bigWas = big(); K.draw(); } const t = job_(); if (!t || t.done && !t.done.left) { S.brk = null; save(); return K.draw(); } if (gone() >= full_()) return end(1); if (extra() && !S.brk.x) { S.brk.x = 1; bigTo = performance.now() + 9000; st.brk = 0; ring(); save(); K.draw(); } show(); }
  setInterval(tick, 250); document.addEventListener('visibilitychange', () => document.hidden || tick());
  { const was = X.talk; X.talk = moving => {
    if (S.brk && !carer() && !X.map && !Quest.P && !Quest.menu && !['toys', 'care', 'game', 'trip', 'room', 'pour'].includes(st.step) && !(test() && parent())) {
      const line = { w: 'Outside', slim: `<button class="brkb" data-do="brkask" aria-label="Come in"><span>${extra() ? 'Extra' : 'Outside'} <b class="brk_">${clock_()}</b></span><u>Come in</u></button>` }; if (moving) return st.words ? was(moving) : line;
      if (st.words) return was(moving); const n = Math.floor(gone()), c = `<div class="meter brkm"><i style="width:${Math.min(100, part() * 100)}%"></i></div>`;
      if (st.brk && !extra()) return { w: n < 1 ? 'Not even a minute yet' : `Only ${mins(n)}`, small: n < 1 ? 'It does not count yet.' : `You make up the other ${S.brk.need - n} later today.`, L: [['Stay outside', 'brkstay', 1], ['Come in', 'brkend']], x: 'brkstay' };
      if (!big()) return line;   // the large box stays a few seconds, then one line, so the garden is free
      if (extra()) return { w: `${mins(S.brk.need)} done!`, small: `Stay out a bit longer to make up for the short break. <b class="brk_">${clock_()}</b> to go`, form: c, L: [['Come in', 'brkask']] };
      return { w: `Outside with ${N()}`, small: `<b class="brk_">${clock_()}</b> to go`, form: c, L: [['Come in', 'brkask']] };
    }
    const w = was(moving); if (w !== undefined || moving || st.words || K.out || carer() || S.tab !== 'dog' || !['free'].includes(st.step)) return w;
    // a bowl whose job is done, then minutes to make up. A job that is late goes first
    if (!S.setup || S.away || test() && parent() || K.jobs().some(q => isLate(q) || q.emg)) return w; const o = owed();
    if (o && o.done.by === me() && !S.shut?.['bowl-' + o.id]) return { key: 'bowl-' + o.id, w: 'Now fill his bowl', small: `${esc(o.name)} is done. Then your ${worth(o)} coins come.`, L: [['Fill it', 'fill:' + o.kind, 1]] };
    const q = S.tasks.find(due); if (q && !S.shut?.['left-' + q.id]) return { key: 'left-' + q.id, w: `${N()} needs ${more_(q.done.left)} outside`, small: `The break at ${time(q.done.t)} was too short.`, L: [['Go out', 'rest:' + q.id, 1]] }; return w;
  }; }
  const due = t => !!t.done?.left && t.done.by === me() && S.brk?.id !== t.id && S.t >= t.done.again + (test() ? GRACE : 0);
  // opened again in the middle of a break: he is still outside
  Home.ready.then(() => K.later(900, () => { if (S.brk && !K.out && S.tab === 'dog' && K.mode === 'room' && !K.asleep() && S.toured?.[kidView() ? 'kid' : 'you']) ACT.out(); }));
  Object.assign(ACT, { brkask: () => { if (S.brk && extra()) return end(); st.brk = 1; K.draw(); }, brkstay: () => { st.brk = 0; K.draw(); }, brkend: () => { if (S.brk) end(); }, rest: id => { const t = job(id); if (t?.done?.left) sheet_(t); }, fast: () => { S.fast = !S.fast; if (S.brk) { S.brk.plus = gone(); S.brk.t0 = Date.now(); S.brk.f = S.fast ? 60 : 1; } save(); render(); } });
  return { asks, asked, sheet: sheet_, tick, due, gone, settle,
    pass(min) { if (S.brk) { S.brk.plus = (S.brk.plus || 0) + min; tick(); } },
    // the message for the missing minutes
    remind(a, z, inGame) { if (inGame || carer() || test() && parent()) return; const t = S.tasks.find(t => due(t) && a < t.done.again + (test() ? GRACE : 0)); if (t) note('tree', `${S.name} needs ${more_(t.done.left)} outside`, `The break at ${time(t.done.t)} was too short.`, () => go('dog'), [['Go out', () => sheet_(t)], ['Later', () => {}]], { act: 'toilet' }); },
    // the day is over: what was outside until now counts
    close() { if (!S.brk) return; const t = job_(), n = Math.min(full_(), Math.floor(gone())), b = S.brk; S.brk = null; if (!t || n < 1) return; if (t.done?.left) return makeUp(t, n, b.at, { quiet: 1 }); if (t.done) return; t.done = { by: me(), t: b.at, out: n, ...lack(n) }; credit(t); pay(t, 1); settle(1); } };
})();
