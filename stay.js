// leaving Max with someone: a form in three steps with a calendar, a receipt for you, and a routine page for them
const D = {
  key: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`,
  of: k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); },
  today: () => { const d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate() + (S.skip || 0)); },
  say: k => k ? D.of(k).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Not set',
  nights: (a, b) => Math.round((D.of(b) - D.of(a)) / 864e5), // rounding covers the day the clocks change
};
const nightsOf = s => { const n = D.nights(s.from, s.to); return n ? `${n} ${n === 1 ? 'night' : 'nights'}` : 'The same day'; };
const PACK = [['food', 'Food'], ['bowls', 'Bowls'], ['bed', 'Bed'], ['lead', 'Lead'], ['toys', 'Toys'], ['tablets', 'Tablets'], ['bags', 'Poo bags'], ['towel', 'Towel']];
const ASKPIC = [['food', 'Food'], ['med', 'Tablet'], ['walk', 'Walks'], ['water', 'Water'], ['teeth', 'Teeth'], ['toilet', 'Toilet']];
const TELL = { task: ['After each job', 'A message after each job'], day: ['Once a day', 'One report a day'], miss: ['Only if something’s missed', 'Only if something is missed'] };
const names = (L, k) => L.filter(x => (k || []).includes(x[0])).map(x => x[1]).join(', '), dateLine = (k, t) => `${D.say(k)}${t ? ', ' + t : ''}`;
let dr = null, stepN = 1, pickEnd = 'to', month = null;

const field = (id, name, more = '', hint = '') => `<label class="f"><span>${name}${hint ? ` <i>${hint}</i>` : ''}</span><input id="${id}" value="${esc(dr[id] || '')}" autocomplete="off" ${more}></label>`;
function handSheet(again) {
  if (!again) { const h = D.key(D.today()); dr = S.planned ? { ...S.planned } : { from: h, to: null, ft: time(Math.min(23 * 60, Math.ceil(S.t / 30) * 30)), tt: '18:00', pack: ['food', 'lead', 'tablets'], photos: ['food', 'med'], report: 'task', me: S.owner?.name || '', metel: S.owner?.tel || '' }; stepN = 1; pickEnd = 'to'; month = null; }
  const head = (t, p = '') => `<div class="stepbar" role="img" aria-label="Step ${stepN} of 3">${[1, 2, 3].map(i => `<i class="${i <= stepN ? 'on' : ''}"></i>`).join('')}</div><h2 id="sheet-h">${t}</h2>${p ? `<p class="mut">${p}</p>` : ''}`, who = esc(dr.who || 'them');
  const foot = next => `<p class="err" id="err" role="alert"></p><button class="go" id="ok">${next}</button>${stepN > 1 ? '<button class="two plain" id="bk2">Back</button>' : closeB()}`;
  if (stepN === 1) open(`${head(`Who’s looking after ${esc(S.name)}?`, 'Only you see these details. They go on your receipt.')}
    ${field('who', 'Name', 'maxlength="24" autocapitalize="words"')}${field('tel', 'Phone', 'type="tel" maxlength="24"')}${field('mail', 'Email', 'type="email" maxlength="60" autocapitalize="off"')}
    <label class="f"><span>Address where ${esc(S.name)} will stay</span><textarea id="addr" rows="3" maxlength="160" autocomplete="off">${esc(dr.addr || '')}</textarea></label>
    ${field('other', 'Someone else to call', 'maxlength="60"', 'Name and phone')}${foot('Next')}`);
  else if (stepN === 2) { open(`${head('When?')}<div id="cal"></div><div class="pair" style="margin-top:9px!important"><label class="f"><span>Leaves at</span><input id="ft" type="time" value="${dr.ft}"></label><label class="f"><span>Home at</span><input id="tt" type="time" value="${dr.tt}"></label></div>${foot('Next')}`); drawCal(); }
  else open(`${head(`What does ${who} need?`, `${esc(dr.who)} gets the routine, the jobs, the vet and the medical details.`)}
    ${chips('pack', `Packed with ${esc(S.name)}`, PACK, dr.pack, 'checkbox')}${chips('photos', 'Ask for a photo of', ASKPIC, dr.photos, 'checkbox')}${chips('report', 'When do you want to hear?', Object.entries(TELL).map(([k, v]) => [k, v[0]]), dr.report)}
    <label class="f"><span>A note for ${who}</span><textarea id="say" rows="3" maxlength="240" placeholder="Where the key is, what to watch out for">${esc(dr.say || '')}</textarea></label>
    ${field('me', 'Your name', 'maxlength="24" autocapitalize="words"')}${field('metel', `Your phone, so ${who} can call you`, 'type="tel" maxlength="24"')}${foot('See the receipt')}`);
  on('#ok', () => { keep(); const e = wrong(); if (e) { $('err').textContent = e; $('err').scrollIntoView({ block: 'nearest' }); return; } if (stepN < 3) { stepN++; handSheet(1); } else { S.owner = { name: dr.me, tel: dr.metel }; save(); receiptSheet(dr, 'new'); } });
  on('#bk2', () => { keep(); stepN--; handSheet(1); });
}
// what's typed in stays when you go back and forth
function keep() {
  for (const id of ['who', 'tel', 'mail', 'addr', 'other', 'say', 'me', 'metel', 'ft', 'tt']) { const e = $(id); if (e && sheet.contains(e)) dr[id] = e.value.trim(); }
  const many = n => [...sheet.querySelectorAll(`[name=${n}]:checked`)].map(i => i.value); if (stepN === 3) { dr.pack = many('pack'); dr.photos = many('photos'); dr.report = val('report'); }
}
const wrong = () => stepN === 1 && !dr.who ? 'Add their name first.' : stepN === 2 ? (!dr.to ? `Tap the day ${S.name} comes home.` : !dr.ft || !dr.tt ? 'Add both times.' : dr.from === dr.to && dr.tt <= dr.ft ? 'He comes home before he leaves. Change a time.' : '') : '';

/* the calendar: tap Leaves or Comes home, then a day */
function drawCal() {
  const box = $('cal'); if (!box) return; const now = D.key(D.today()); month ||= (dr.to || dr.from).slice(0, 7); const first = D.of(month + '-01'), y = first.getFullYear(), m = first.getMonth(), lead0 = (first.getDay() + 6) % 7, n = new Date(y, m + 1, 0).getDate(), days = [];
  // weeks that are over are left out, so Next stays on the screen
  const gone = now.slice(0, 7) === month ? Math.floor((D.of(now).getDate() - 1 + lead0) / 7) * 7 : 0, i0 = Math.max(1, gone - lead0 + 1), lead = gone ? 0 : lead0;
  for (let i = i0; i <= n; i++) { const k = D.key(new Date(y, m, i)), end = k === dr.from || k === dr.to, mid = dr.to && k > dr.from && k < dr.to; days.push(`<button data-day="${k}" class="${end ? 'end' : mid ? 'mid' : ''}${k === now ? ' now' : ''}"${k < now ? ' disabled' : ''} aria-pressed="${end}" aria-label="${D.of(k).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}${k === dr.from ? ', leaves' : ''}${k === dr.to ? ', comes home' : ''}">${i}</button>`); }
  box.innerHTML = `<div class="ends">${[['from', 'Leaves'], ['to', 'Comes home']].map(([k, t]) => `<button data-end="${k}" aria-pressed="${pickEnd === k}"><small>${t}</small>${dr[k] ? D.say(dr[k]) : 'Tap a day'}</button>`).join('')}</div>
    <div class="cal"><div class="mon"><button id="m-" aria-label="Month before"${month <= now.slice(0, 7) ? ' disabled' : ''}>${ic('back')}</button><b>${first.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</b><button id="m+" aria-label="Next month">${ic('go')}</button></div>
    <div class="grid" >${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => `<span aria-hidden="true">${d}</span>`).join('')}${lead ? `<span style="grid-column:span ${lead}"></span>` : ''}${days.join('')}</div></div><p class="nights" aria-live="polite">${dr.to ? nightsOf(dr) : `Tap the day ${esc(S.name)} comes home`}</p>`;
  const move = by => { month = D.key(new Date(y, m + by, 1)).slice(0, 7); drawCal(); }; $('m-').onclick = () => move(-1); $('m+').onclick = () => move(1);
  on('[data-end]', b => { pickEnd = b.dataset.end; if (dr[pickEnd]) month = dr[pickEnd].slice(0, 7); drawCal(); }, box);
  on('[data-day]', b => { const k = b.dataset.day; $('err').textContent = ''; if (pickEnd === 'from' || k < dr.from) { dr.from = k; if (dr.to && dr.to < k) dr.to = null; pickEnd = 'to'; } else dr.to = k; drawCal(); box.querySelector(`[data-day="${k}"]`)?.focus({ preventScroll: true }); }, box);
}

/* your receipt */
const rl = (n, v, tel) => `<div class="rl"><span>${n}</span><b>${v ? tel ? `<a href="tel:${esc(v.replace(/[^\d+]/g, ''))}">${esc(v)}</a>` : esc(v).replace(/\n/g, '<br>') : '<em>Not added</em>'}</b></div>`;
function receiptSheet(s, kind) {
  const soon = s.from && s.from > D.key(D.today()), plan = kind === 'planned';
  open(`<div class="receipt"><div class="rh"><img class="sq" src="${pic(S.dog, 'sit')}" alt="" style="height:63px"><div><h2 id="sheet-h">${esc(S.name)}’s stay</h2><p>${kind === 'old' ? 'Finished' : kind === 'on' ? 'Away now' : plan ? 'Planned' : 'Your receipt'}</p></div></div>
    <hr>${rl('With', s.who)}${rl('Phone', s.tel, 1)}${rl('Email', s.mail)}${rl('Address', s.addr)}${rl('Also call', s.other)}
    <hr>${rl('Leaves', s.from && dateLine(s.from, s.ft))}${rl('Comes home', s.to && dateLine(s.to, s.tt))}${s.to ? rl('How long', nightsOf(s)) : ''}
    <hr>${rl('Packed', names(PACK, s.pack) || 'Nothing')}${rl('Photos of', names(ASKPIC, s.photos) || 'Nothing')}${rl('You hear', (TELL[s.report] || TELL.task)[1])}${s.say ? rl('Your note', s.say) : ''}${kind === 'on' && s.code ? `<hr><p class="rcode"><span>${esc(s.who)}’s code</span>${s.code}</p>` : ''}</div>
    ${kind === 'new' ? `<button class="go" id="ok">${soon ? 'Save this stay' : `Hand ${esc(S.name)} over`}</button>` : plan ? `<button class="go" id="ok">Hand ${esc(S.name)} over now</button>` : ''}
    ${kind === 'old' ? '' : `<button class="two" id="pre">See what ${esc(s.who)} gets</button>`}
    ${kind === 'new' ? '<button class="two plain" id="bk3">Change something</button>' : plan ? `<div class="pair" style="margin-top:9px!important"><button class="two" id="ch">Change</button><button class="two" id="no">Cancel the stay</button></div>${closeB('Close')}` : closeB('Close')}`);
  on('#bk3', () => { stepN = 3; handSheet(1); }); on('#ch', () => handSheet()); on('#pre', () => { open(`${routine(s)}<button class="two" id="bk4" style="margin-top:18px">Back to the receipt</button>`); on('#bk4', () => receiptSheet(s, kind)); });
  on('#no', b => { if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Really cancel?'; return; } S.planned = null; save(); sheet.close(); render(); });
  on('#ok', () => { if (kind === 'new' && soon) { S.planned = { ...s }; save(); sheet.close(); go('you'); note('dog', 'The stay is saved', `${S.name} goes to ${s.who} on ${D.say(s.from)}.`); } else leave(s); });
}
function leave(s) {
  S.away = { ...s, asks: 0, since: S.t, code: newCode() }; S.planned = null; S.view = 'you'; sheet.close(); go('dog'); save();
  Room.move('friend', () => note('dog', `${S.name} is with ${s.who}`, 'Your receipt is on the You page.', () => { go('you'); receiptSheet(S.away, 'on'); }));
}
function bringHome() {
  const { hello, asked, code, ...s } = S.away; S.stays = [{ ...s, back: D.key(D.today()) }, ...(S.stays || [])].slice(0, 12); S.away = null; S.view = 'you'; save(); go('dog');
  Room.move('home', () => note('dog', `${S.name} is home`, `${s.who} can’t see the list any more.`));
}
function oldStays() { open(`<h2 id="sheet-h">Old receipts</h2><div class="group">${S.stays.map((s, i) => `<button class="row n" data-s="${i}"><div class="t"><b>${esc(s.who)}</b><span class="s">${s.from ? `${D.say(s.from)} to ${D.say(s.to || s.back)}` : ''}</span></div>${ic('go', 'chev')}</button>`).join('')}</div>${closeB('Close')}`); on('[data-s]', b => receiptSheet(S.stays[b.dataset.s], 'old')); }
// "Once a day": the day's jobs in one message, sent before the list starts again
function dayReport() {
  if (S.away?.report !== 'day' || carer()) return; const L = S.tasks.filter(x => !x.mess), n = L.filter(x => x.done).length, miss = L.filter(x => !x.done);
  note('list', `${S.away.who}’s report`, `${n} of ${L.length} jobs done.${miss.length ? ` Not recorded: ${miss.slice(0, 2).map(x => x.name.toLowerCase()).join(', ')}${miss.length > 2 ? ` and ${miss.length - 2} more` : ''}.` : ''}`);
}
// on a new day: is he going, or coming home?
function stayNote() {
  const h = D.key(D.today()); if (S.planned && S.planned.from <= h) { note('dog', `${S.name} goes to ${S.planned.who} today`, `At ${S.planned.ft}. Tap to hand him over.`, () => { S.view = 'you'; go('you'); if (S.planned) receiptSheet(S.planned, 'planned'); }); return true; }
  if (S.away?.to === h) { note('dog', `${S.name} comes home today`, `${S.away.who} has him until ${S.away.tt}.`); return true; }
}

/* what the other person gets: the routine */
const vline = (n, v) => v ? `<div class="row n"><span>${n}</span><span class="v">${esc(v)}</span></div>` : '';
function routine(s) {
  const r = S.rec, L = [...S.tasks, ...S.rest].sort((a, b) => a.at - b.at), hw = t => [t.plan && `${t.plan} minutes`, t.kind === 'food' && r.feed, t.kind === 'med' && r.meds, (s.photos || []).includes(t.kind) && 'Send a photo', t.every && t.every !== 'day' && EVERY[t.every]].filter(Boolean).join('. '), own = S.owner || {};
  const tel = (n, who_) => n ? `<a class="call" href="tel:${esc(n.replace(/[^\d+]/g, ''))}">Call ${esc(who_)}<span>${esc(n)}</span></a>` : '';
  return `<h1 class="rt">${esc(S.name)}’s routine</h1><p class="mut">${s.to ? `Until ${dateLine(s.to, s.tt)}` : `${esc(S.name)} is with you`}</p>${s.say ? `<div class="saybox"><small>${own.name ? `From ${esc(own.name)}` : 'A note for you'}</small>${esc(s.say).replace(/\n/g, '<br>')}</div>` : ''}
    <h2>Each day</h2><div class="group">${L.map(t => `<div class="row"><time>${time(t.at)}</time><div class="t"><b>${esc(t.name)}</b>${hw(t) ? `<span class="s">${esc(hw(t))}</span>` : ''}</div>${icA(KINDS[t.kind].icon)}</div>`).join('')}</div>
    <h2>Good to know</h2><div class="group">${vline('Words he knows', r.cmds)}${vline('Likes', r.likes)}${vline('Scared of', r.fears)}${vline('On walks', r.lead)}${vline('Sleeps', r.sleeps)}${vline('Allergies', r.allergy)}</div>
    ${s.pack?.length ? `<h2>He brought</h2><p class="mut">${names(PACK, s.pack)}</p>` : ''}
    <h2>If you need help</h2>${tel(own.tel, own.name || 'the owner')}${tel(r.vettel, r.vet || 'the vet')}`;
}
function guidePage() { main.innerHTML = `<div class="pad">${routine(S.away)}</div>`; }

/* the dog on the You page */
let folds = {};
const fold = (id, head, body) => `<details class="fold" data-fold="${id}"${folds[id] ? ' open' : ''}><summary>${head}<span class="plus" aria-hidden="true"></span></summary><div class="in">${body}</div></details>`;
const bindFolds = () => main.querySelectorAll('[data-fold]').forEach(d => d.ontoggle = () => { folds[d.dataset.fold] = d.open; });
function dogCard() {
  const r = S.rec, full = parent() && !test(), short = v => v || 'Not added';
  return `<div class="card dogc"><div class="dogh"><img class="sq" src="${pic(S.dog, 'sit')}" alt="" style="height:63px"><div class="t"><h2>${esc(S.name)}</h2><p class="mut">${dogKind()}${full && r.born ? `<br>Born ${esc(r.born)}` : ''}</p></div></div>
    ${full ? `<dl>${[['Weight', r.weight], ['Food', r.feed], ['Tablet', r.meds], ['Allergies', r.allergy], ['Vaccine', r.booster], ['Vet', r.vet]].map(([n, v]) => `<div><dt>${n}</dt><dd>${esc(short(v))}</dd></div>`).join('')}</dl>` : ''}</div>${full ? fold('dog', `<b>All about ${esc(S.name)}</b>`, records()) : ''}`;
}
function stayRows() {
  const p = S.planned, row = (id, icon, n, t) => `<button id="${id}" class="row">${dot(icon)}<div class="t"><b>${esc(n)}</b><span class="s">${esc(t)}</span></div>${ic('go', 'chev')}</button>`;
  return `${S.away ? '' : p ? row('plan', 'people', `${S.name} goes to ${p.who}`, dateLine(p.from, p.ft)) : row('hand2', 'people', `Leave ${S.name} with someone`, 'A friend or a sitter')}${S.stays?.length ? row('olds', 'list', 'Old receipts', `${S.stays.length} ${S.stays.length === 1 ? 'stay' : 'stays'}`) : ''}`;
}
function bindYou() { bindFolds(); if ($('sos')) bindRecords(); bind('hand2', () => handSheet()); bind('plan', () => receiptSheet(S.planned, 'planned')); bind('olds', oldStays); bind('rec-on', () => receiptSheet(S.away, 'on')); }
