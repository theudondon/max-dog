// Round 45, part 2. Full pages over the whole app: the set-up, the child's welcome, the parent settings, Max's six things and the owner's pages. One frame: a way back, the page, one button at the bottom.
// A page is a function in Full.P that gives { back, left, right, bars, html, foot: [[words, what, look, off]], go, walk, pup }. walk: the small dog walks above the button. pup: 1 a puppy, 0 grown up, left out: as he is.
// Every title begins at the same height, and the main button stands in the same place. A second, quiet button ('q') stands above it; 'Skip' stands in the top corner. Full.open('name', arg) shows it, Full.back() goes one back, Full.close() is the app again.
// Plan is what the parent chose (S.plan). Everything that asks "what did we agree?" asks there.
const Plan = window.Plan = (() => {
  const LIST = { park: ['A dog park', 'Dog park', 'the dog park in the game'], vet: ['A vet', 'Vet', 'the far lands'], night: ['A 24-hour vet', '24-hour vet', 'going out at night'], ins: ['Insurance', 'Insurance', 'the boat on the lake'], food: ['What the dog eats', 'Food', 'the snacks in the shop'], jabs: ['Jabs', 'Jabs', 'meeting other dogs'] };
  const base = () => ({ mark: 90, dog: 1, inst: 'look', wake: { on: 1, n: 2, at: hm(5, 45) }, list: { park: 1, vet: 1, night: 1, ins: 1, food: 1, jabs: 1 }, upd: { week: 1, end: 1, warn: 5 }, food: 'photo', walk: 'steps', phone: 'own', out: 'adult', lessons: 3 });
  const get = () => S.plan || (S.plan = { ...base(), mark: 80 }), COUNT = ['food', 'water', 'walk', 'toilet'];   // a trial from before this keeps the mark it had
  // the jobs that decide: food, water, walks and toilet breaks. Everything else is extra
  const counts = t => COUNT.includes(t.kind) && !t.emg && t.id !== S.help?.id && !t.skip;
  const need = () => Object.keys(LIST).filter(k => get().list[k]), found = k => !!S.find?.[k], left = () => need().filter(k => !found(k)), len = () => S.kid?.len || 28;
  const all = () => [...S.tasks, ...S.rest].filter(t => !t.emg && t.every !== 'once'), daily = () => all().filter(t => COUNT.includes(t.kind) && !t.skip), inDays = (t, d) => t.days ? t.days.includes(d) : t.every === 'week' ? d % 6 !== 0 : t.every === 'end' ? d % 6 === 0 : t.every !== 'once';
  const passed = () => Aim.over() && score() >= get().mark && !left().length;
  const perWeek = L => L.reduce((a, t) => a + [0, 1, 2, 3, 4, 5, 6].filter(d => inDays(t, d)).length, 0), total = (L, n) => Math.round(perWeek(L.filter(t => COUNT.includes(t.kind))) * n / 7);
  const aDay = L => Math.round(perWeek(L.filter(t => COUNT.includes(t.kind))) / 7), goodOf = n => Math.ceil(n * .8 - .001);
  // the word for so many days
  const span = n => ({ 7: '1 week', 14: '2 weeks', 28: '4 weeks', 90: '3 months' })[n] || n + ' days';
  return { LIST, base, get, counts, COUNT, need, found, left, len, all, daily, inDays, passed, total, aDay, goodOf, span };
})();

const Full = window.Full = (() => {
  const app = $('app'), P = {}, el = document.createElement('section'); el.id = 'full'; el.className = 'clean'; el.hidden = true; el.setAttribute('aria-label', 'Page'); el.innerHTML = '<div class="fhd"></div><div class="fmn p5" tabindex="-1"></div><div class="fwk"></div><div class="fft"></div>'; app.append(el);
  const [hd, mn, wk, ft] = el.children, BACK = '<svg class="cv" viewBox="0 0 10 16" width="11" height="18" aria-hidden="true"><path d="M8 2L2 8l6 6"/></svg>', GO = '<svg class="cv" viewBox="0 0 10 16" width="9" height="15" aria-hidden="true"><path d="M2 2l6 6-6 6"/></svg>', TICK = '<svg class="ck" viewBox="0 0 20 20" width="20" height="20" aria-hidden="true"><path d="M4.500 10.500 8.300 14.300 15.500 6.300"/></svg>';
  let now = null, trail = [];
  // keep: the same page again, after a choice. It stays where it is
  function draw(keep) {
    const [k, arg] = now, q = P[k](arg), y = mn.scrollTop, at_ = document.activeElement, id = keep && el.contains(at_) ? at_.dataset.k : ''; el.hidden = false; el.dataset.p = k; app.classList.add('fulled'); Type.set();
    const back_ = q.back === undefined ? trail.length || S.setup && !S.hello ? back : null : q.back;
    const F_ = (q.foot || []).map((f, i) => ({ w: f[0], c: f[2], off: f[3], i })), skip = F_.find(f => f.w === 'Skip');
    hd.innerHTML = `<div class="ftp">${back_ ? `<button class="fbk" aria-label="Back">${BACK}</button>` : `<span>${q.left || ''}</span>`}${skip ? `<button class="fsk" data-f="${skip.i}">Skip</button>` : `<span>${q.right || ''}</span>`}</div>${q.bars ? `<div class="fbr" role="img" aria-label="${q.right || ''}">${q.bars.map(f => `<i><b style="width:${f * 100}%"></b></i>`).join('')}</div>` : ''}`; hd.hidden = k === 'start';
    mn.innerHTML = q.html; ft.innerHTML = (q.note ? `<p class="mut sm">${q.note}</p>` : '') + F_.filter(f => f !== skip).sort((a, b) => q.side ? 0 : (b.c === 'q') - (a.c === 'q')).map(({ w, c, off, i }) => `<button data-f="${i}" class="${c === 'q' ? 'q5' : 'go5'} ${c === 'x' ? 'q' : ''}"${off ? ' disabled' : ''}>${w}</button>`).join(''); ft.hidden = !q.foot && !q.note; ft.classList.toggle('two5', (q.foot || []).length > 1 && !!q.side);
    if (back_) hd.querySelector('.fbk').onclick = () => typeof back_ === 'string' ? to(back_) : back_(); on('[data-f]', b => q.foot[b.dataset.f][1](), el); on('[data-go]', b => { const [n, a] = b.dataset.go.split(':'); open_(n, a); }, mn);
    if (!q.walk) wk.innerHTML = ''; else if (!keep || !wk.firstChild) wk.innerHTML = Walker.html(); wk.hidden = !q.walk; if (window.Pup) { const was = Pup.on; Pup.show = q.pup ?? null; if (Pup.on !== was) Home.suit(); }
    q.go?.(mn); Walker.go(el, keep); mn.scrollTop = keep ? y : 0; if (id) mn.querySelector(`[data-k="${id}"]`)?.focus({ preventScroll: true }); else if (!keep) mn.focus({ preventScroll: true });
    if (!keep) { mn.style.animation = 'none'; void mn.offsetWidth; mn.style.animation = ''; }
  }
  // open_: a page further, the way back is kept. to: another page in its place
  function open_(k, arg) { if (!P[k]) return; window.Fact?.shut(); if (sheet.open) sheet.close(); if (now) trail.push([now, mn.scrollTop]); now = [k, arg]; draw(); }
  function to(k, arg) { if (sheet.open) sheet.close(); now = [k, arg]; draw(); }
  function back() { window.Fact?.shut(); const q = trail.pop(); if (!q) return close(); now = q[0]; draw(); mn.scrollTop = q[1]; }
  function close(quiet) { if (!now) return; if (sheet.open) sheet.close(); now = null; trail = []; el.hidden = true; mn.innerHTML = wk.innerHTML = ''; if (window.Pup && Pup.show !== null) { Pup.show = null; Home.suit(); } app.classList.remove('fulled'); Type.set(); if (!quiet) render(); }
  // called by render(): what has to come before the app itself
  function first() {
    if (!S.setup) { Menu.off(); for (const i of ['tabs', 'shelfbar', 'buybar', 'page']) $(i).hidden = true; shape('first'); Home.st.who = null; Home.draw(); const k = P[S.step] && window.Start ? S.step : 'start'; if (!now || now[0] !== k) { trail = []; now = [k]; draw(); } return true; }
    if (S.hello && S.hello !== 'tour' && P[S.hello] && now?.[0] !== S.hello) { trail = []; now = [S.hello]; setTimeout(() => draw()); } return false;
  }
  addEventListener('keydown', e => { if (e.key === 'Escape' && now && !sheet.open && trail.length) back(); });

  /* ---------- the pieces the pages are made of ---------- */
  const h1 = (t, sub) => `<h1>${t}</h1>${sub ? `<p class="mut fsb">${sub}</p>` : ''}`, h2 = (t, sub) => `<h3 class="fh2">${t}</h3>${sub ? `<p class="mut sm fs2">${sub}</p>` : ''}`, p = (t, c = '') => `<p class="${c}">${t}</p>`;
  const line = (a, b, v = '') => `<div class="r5"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${v !== '' ? `<em>${v}</em>` : ''}</div>`, link = (a, b, go, v = '') => `<button class="r5" data-go="${go}"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span>${v ? `<em>${v}</em>` : ''}${GO}</button>`, rows = L => `<div class="rows5">${L.filter(Boolean).join('')}</div>`;
  // big choices, one under the other. L: [value, words, small words]. small choices beside each other: segs
  const opts = (n, L, v, c = '') => `<div class="op5 ${c}" role="radiogroup">${L.map(([k, a, b]) => `<button role="radio" aria-checked="${String(k) === String(v)}" data-k="${n}-${k}" data-pick="${n}:${k}"><b>${a}</b>${b ? `<small>${b}</small>` : ''}</button>`).join('')}</div>`;
  const segs = (n, L, v) => opts(n, L, v, 'se5'), sw = (k, a, b, on_) => `<button class="r5 sw5" role="switch" aria-checked="${!!on_}" data-k="${k}" data-flip="${k}"><span><b>${a}</b>${b ? `<small>${b}</small>` : ''}</span><i></i></button>`;
  const field = (id, title, v = '', more = '', hint = '') => `<label class="fi5"><span>${title}</span><input id="${id}" value="${esc(v)}" autocomplete="off" ${more}>${hint ? `<small>${hint}</small>` : ''}</label>`, area = (id, title, v = '', ph = '') => `<label class="fi5"><span>${title}</span><textarea id="${id}" rows="3" placeholder="${esc(ph)}">${esc(v)}</textarea></label>`;
  const nums = L => `<ol class="nu5">${L.map(([a, b], i) => `<li><i>${i + 1}</i><span><b>${a}</b><small>${b}</small></span></li>`).join('')}</ol>`, bar = (a, v, f, t, at) => `<div class="br5"><b>${a}<em>${v}</em></b><span class="b5" role="img" aria-label="${v}"><i style="width:${Math.min(100, Math.max(0, f * 100)).toFixed(1)}%"></i>${at ? `<u style="left:${at}%"></u>` : ''}</span>${t ? `<small>${t}</small>` : ''}</div>`;
  const dog = (pose = 'sit', z = 4) => Pages.max(pose, z), picks = (f, root = mn) => on('[data-pick]', b => { const [n, v] = b.dataset.pick.split(/:(.*)/); f(n, v); }, root), flips = (f, root = mn) => on('[data-flip]', b => f(b.dataset.flip), root);
  const say = (sel, f) => mn.querySelectorAll(sel).forEach(i => { i.oninput = () => f(i.id, i.value); });

  /* ---------- the schedule: one list for each day of the week ---------- */
  const WEEK = [1, 2, 3, 4, 5, 6, 0], LET = 'SMTWTFS', DAYN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], outMin = t => t.kind === 'walk' ? t.plan || 30 : t.kind === 'toilet' ? BREAK : 0, mins = n => n >= 60 ? `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ''}` : `${n} min`;
  let day = null; const daysOf = t => WEEK.filter(d => Plan.inDays(t, d)), dayWord = t => { const L = daysOf(t); return L.length === 7 ? 'Every day' : L.length === 5 && !L.includes(0) && !L.includes(6) ? 'Weekdays' : L.length === 2 && L.includes(0) && L.includes(6) ? 'Weekends' : L.map(d => DAYN[d].slice(0, 3)).join(', '); };
  // o: { list: () => jobs, add(job), drop(job), change(job), kid: a trial, wake: the choice or null, open: only now or for good }
  function sched(o) {
    day ??= (S.setup ? S.wd : 1); const L = o.list().filter(t => Plan.inDays(t, day)).sort((a, b) => a.at - b.at), sum = L.reduce((a, t) => a + outMin(t), 0);
    return { html: `<p class="mut fsb">${DAYN[day]}, ${L.length} ${L.length === 1 ? 'job' : 'jobs'}, ${sum} minutes outside</p><div class="dy5" role="group" aria-label="Day">${WEEK.map(d => `<button data-day="${d}" aria-pressed="${d === day}" aria-label="${DAYN[d]}">${LET[d]}</button>`).join('')}</div><div class="sc5">${L.map(t => `<button class="r5" data-job="${t.id}" data-hold="sched:${t.id}"><time>${time(t.at)}</time><span><b>${esc(t.name)}</b></span>${outMin(t) ? `<em>${mins(outMin(t))}</em>` : ''}${GO}</button>`).join('') || '<p class="mut" style="padding:12px 0">No jobs on this day.</p>'}<button class="r5 ad5" data-add><span><b>Add a job</b></span><svg class="pm5" viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><path d="M2 8h12M8 2v12"/></svg></button>${o.wake ? `<button class="r5" data-wake><span><b>Early wake-ups</b></span><em>${o.wake().on ? `${o.wake().n} ${o.wake().n === 1 ? 'morning' : 'mornings'}` : 'None'}</em>${GO}</button>` : ''}</div>`,
      go: () => { Hold.K.sched = { up: (el, id) => jobEd(o, o.list().find(t => t.id === id)) }; on('[data-day]', b => { day = Number(b.dataset.day); draw(1); }, mn); on('[data-job]', b => jobEd(o, o.list().find(t => t.id === b.dataset.job)), mn); on('[data-add]', () => addEd(o), mn); on('[data-wake]', () => wakeEd(o), mn); } };
  }
  const chip = (n, L, v) => `<div class="cp5" role="group">${L.map(([k, t]) => `<button data-c="${n}:${k}" aria-pressed="${String(k) === String(v)}">${t}</button>`).join('')}</div>`, step_ = (v, id) => `<div class="tm5"><button data-t="-5" aria-label="5 minutes earlier"><svg class="pm5" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 8h12"/></svg></button><input type="time" id="${id}" value="${time(v)}" aria-label="Time"><button data-t="5" aria-label="5 minutes later"><svg class="pm5" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M2 8h12M8 2v12"/></svg></button></div>`;
  const pop = html => { open(html); sheet.classList.add('clean', 'sh5'); }; sheet.addEventListener('close', () => sheet.classList.remove('sh5'));
  function jobEd(o, t) {
    const v = { at: t.at, plan: t.plan || 30, days: daysOf(t), wk: 0 };
    const show = () => { pop(`<h2 id="sheet-h">${esc(t.name)}</h2>${step_(v.at, 'e-at')}${t.kind === 'walk' ? `<h3>How long?</h3>${chip('plan', [[10, '10 min'], [15, '15 min'], [30, '30 min'], [45, '45 min'], [60, '1 hour']], v.plan)}` : ''}<h3>On which days?</h3>${chip('set', [['all', 'Every day'], ['wd', 'Weekdays'], ['we', 'Weekends']], v.days.length === 7 ? 'all' : v.days.length === 5 && !v.days.some(d => d % 6 === 0) ? 'wd' : v.days.length === 2 && v.days.every(d => d % 6 === 0) ? 'we' : '')}<div class="dy5">${WEEK.map(d => `<button data-d="${d}" aria-pressed="${v.days.includes(d)}" aria-label="${DAYN[d]}">${LET[d]}</button>`).join('')}</div>${o.week ? `<h3>For how long?</h3>${chip('wk', [[0, 'From now on'], [1, 'Only this week']], v.wk)}` : ''}<button class="go" id="ok">Done</button><button class="two plain late" id="del">Take it off the schedule</button>`);
      const at_ = () => { const [h, m] = $('e-at').value.split(':').map(Number); if ($('e-at').value) v.at = hm(h, m); }; $('e-at').onchange = at_;
      on('[data-t]', b => { v.at = (v.at + Number(b.dataset.t) + 1440) % 1440; $('e-at').value = time(v.at); }); on('[data-d]', b => { const d = Number(b.dataset.d); v.days = v.days.includes(d) ? v.days.filter(x => x !== d) : [...v.days, d]; show(); });
      on('[data-c]', b => { const [n, k] = b.dataset.c.split(':'); if (n === 'plan') v.plan = Number(k); if (n === 'wk') v.wk = Number(k); if (n === 'set') v.days = k === 'all' ? [...WEEK] : k === 'wd' ? [1, 2, 3, 4, 5] : [6, 0]; show(); });
      on('#ok', () => { at_(); if (!v.days.length) { o.drop(t); } else { if (v.wk && !t.back) t.back = { at: t.at, plan: t.plan, days: daysOf(t), dn: (S.dn || 0) + 7 }; else if (!v.wk) delete t.back; t.at = v.at; if (t.kind === 'walk') t.plan = v.plan; if (v.days.length === 7) { delete t.days; t.every = 'day'; } else { t.days = [...v.days]; t.every = 'day'; } o.change(t); } sheet.close(); draw(1); }); on('#del', () => { o.drop(t); sheet.close(); draw(1); }); };
    show();
  }
  const NEW = { toilet: ['Toilet break', hm(12)], walk: ['Walk', hm(17)], food: ['Meal', hm(12)], water: ['Fresh water', hm(13)], coat: ['Brush his coat', hm(17)], train: ['Training', hm(17, 30)], teeth: ['Brush his teeth', hm(20)], med: ['Tablet', hm(8)] };
  function addEd(o) {
    pop(`<h2 id="sheet-h">Add a job</h2>${o.kid ? '<p class="mut">Food, water, walks and toilet breaks count for the result. The others are extra.</p>' : ''}<div class="op5">${Object.entries(NEW).filter(([k]) => k !== 'med' || !o.kid).map(([k, [n]]) => `<button data-n="${k}"><b>${n}</b></button>`).join('')}<button data-n="own"><b>Something else</b></button></div>${closeB()}`);
    on('[data-n]', b => { const k = b.dataset.n, make = name => { const t = { id: 'j' + Date.now().toString(36), kind: ['coat', 'train', 'own'].includes(k) ? 'other' : k, name, at: NEW[k]?.[1] ?? hm(17), who: o.kid ? o.kid() : 'You', how: 'tap', wait: o.kid || o.late ? GRACE : 60, rep: true, every: 'day', done: null, ...(k === 'walk' ? { plan: 30 } : {}) }; if (day !== null && !daysOf(t).includes(day)) t.days = [day]; o.add(t); sheet.close(); draw(1); jobEd(o, t); };
      if (k !== 'own') return make(NEW[k][0]); pop(`<h2 id="sheet-h">What is the job?</h2><label class="f"><span>Name</span><input id="e-n" maxlength="32" autocomplete="off" placeholder="Clean his bed"></label><button class="go" id="ok">Next</button>${closeB()}`); on('#ok', () => { const n = $('e-n').value.trim(); if (n) make(n); else $('e-n').focus(); }); });
  }
  function wakeEd(o) {
    const w = o.wake(), N = esc(o.dog()), C = esc(o.kid()), show = () => { pop(`<h2 id="sheet-h">Early wake-ups</h2><p>Some mornings ${N} has to go out before the day begins, like a real dog. The days are a surprise for ${C}.</p><button class="row n" role="switch" aria-checked="${!!w.on}" id="w-on"><div class="t"><b class="nb">Wake ${C} up early</b></div><span class="sw"></span></button>${w.on ? `<h3>How many mornings in the trial?</h3>${chip('n', [1, 2, 3, 4].map(n => [n, n]), w.n)}<h3>Not before</h3>${step_(w.at, 'e-at')}<p class="mut" id="w-s"></p><p class="mut">When it’s dark, a grown-up goes along. The app tells ${C} to wake you first.</p>` : ''}<button class="go" id="ok">Done</button>`);
      const s = () => { if ($('w-s')) $('w-s').textContent = `The message comes between ${time(w.at)} and ${time(w.at + 40)}, and the phone makes a sound. Keep it close at night.`; }; s();
      on('#w-on', () => { w.on = w.on ? 0 : 1; o.woke(w); show(); }); on('[data-c]', b => { w.n = Number(b.dataset.c.split(':')[1]); o.woke(w); show(); }); const put = v => { w.at = Math.max(hm(5, 45), Math.min(hm(7), v)); $('e-at').value = time(w.at); o.woke(w); s(); };
      if ($('e-at')) $('e-at').onchange = () => { const [h, m] = $('e-at').value.split(':').map(Number); put(hm(h || 0, m || 0)); }; on('[data-t]', b => put(w.at + Number(b.dataset.t))); on('#ok', () => { sheet.close(); draw(1); }); }; show();
  }
  // the jobs of the app itself: a change counts at once, on the days it is for
  const live = { list: () => Plan.all(), change: () => { settle(); }, add: t => { S.rest.push(t); settle(); }, drop: t => { S.tasks = S.tasks.filter(x => x !== t); S.rest = S.rest.filter(x => x !== t); settle(); } };
  function settle() { const A = [...S.tasks, ...S.rest], off = Trial.off(), here = t => t.done || t.emg || t.every === 'once' && S.tasks.includes(t) || !off && Plan.inDays(t, S.wd) && (S.tasks.includes(t) || t.at >= S.t); S.tasks = A.filter(here).sort((a, b) => a.at - b.at); S.rest = A.filter(t => !here(t)); save(); Room.mood(); }

  /* ---------- four numbers ---------- */
  // o: { title, sub, ok(code) gives an error text or nothing, word }
  let code = '', bad = '', tries = 0, wait_ = 0;
  function pad(o) {
    const lock = wait_ > Date.now(); return { html: `${h1(o.title, o.sub)}<div class="pd5" role="img" aria-label="${code.length} of 4 numbers">${[0, 1, 2, 3].map(i => `<i class="${i < code.length ? 'on' : ''}"></i>`).join('')}</div><p class="err5" role="alert">${lock ? 'Too many tries. Wait a minute.' : bad}</p><div class="kp5">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, '<'].map(n => n === '' ? '<span></span>' : `<button data-n="${n}"${n === '<' ? ' aria-label="Delete"' : ''}>${n === '<' ? BACK : n}</button>`).join('')}</div>`,
      foot: [[o.word, () => { const c = code; code = ''; const e = o.ok(c); if (e) { bad = e; if (++tries >= 5) { tries = 0; wait_ = Date.now() + 6e4; setTimeout(() => now?.[0].startsWith('pin') && draw(1), 60500); } draw(1); } else { bad = ''; tries = 0; } }, '', code.length < 4 || lock]],
      go: () => on('[data-n]', b => { if (wait_ > Date.now()) return; bad = ''; code = b.dataset.n === '<' ? code.slice(0, -1) : (code + b.dataset.n).slice(0, 4); // only the dots change. A new page after every number would lose the next quick tap
        mn.querySelectorAll('.pd5 i').forEach((e, i) => e.classList.toggle('on', i < code.length)); mn.querySelector('.pd5').setAttribute('aria-label', `${code.length} of 4 numbers`); mn.querySelector('.err5').textContent = ''; const f = ft.querySelector('button'); if (f) f.disabled = code.length < 4; }, mn) };
  }
  // a job in the middle of a sentence: "the first toilet break", "dinner"
  const the = n => (/^(first|last|morning|afternoon|evening|early) /i.test(n) ? 'the ' : '') + esc(n[0].toLowerCase() + n.slice(1));
  const fresh = () => { code = bad = ''; };
  return { P, the, open: open_, to, back, close, first, draw, h1, h2, p, line, link, rows, opts, segs, sw, field, area, nums, bar, dog, picks, flips, say, sched, jobEd, live, settle, pad, fresh, pop, dayWord, daysOf, outMin, mins, DAYN, LET, WEEK, TICK, GO, get on() { return !!now; }, get page() { return now?.[0]; }, get trail() { return trail.length; }, root: mn, set day(v) { day = v; } };
})();
