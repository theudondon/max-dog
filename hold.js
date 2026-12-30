// Round 45, 30 Dec 2026: hold a thing to change it, everywhere the same. A part of a page that can be changed has data-hold="kind:id".
// Hold.K[kind] = { hold(el, id), move(el, id, dy), up(el, id, moved) }: held for .45 s; the finger moves while it holds; the finger is gone. A short tap stays a tap: it shows the word Edit, for who does not know about holding
const Hold = window.Hold = (() => {
  const K = {}, WAIT = 450, FAR = 9; let p = null, quiet = 0;
  const end = () => { if (!p) return; clearTimeout(p.w); p.el.classList.remove('press5'); p = null; };
  function start(el, x, y, touch) { end(); const [k, id] = el.dataset.hold.split(/:(.*)/); if (!K[k]) return; p = { el, k, id, x, y, touch, on: false, moved: false }; p.w = setTimeout(fire, WAIT); el.classList.add('press5'); }
  function fire() { if (!p) return; clearTimeout(p.w); p.on = true; p.el.classList.remove('press5'); if (navigator.vibrate && navigator.userActivation?.hasBeenActive) navigator.vibrate(12); K[p.k].hold?.(p.el, p.id); }
  function move(x, y, e) {
    if (!p) return; const dx = x - p.x, dy = y - p.y; if (!p.on) { if (Math.hypot(dx, dy) > FAR) end(); return; }
    if (e.cancelable) e.preventDefault(); e.stopPropagation(); if (!p.moved && Math.abs(dy) < FAR) return; p.moved = true; K[p.k].move?.(p.el, p.id, dy);
  }
  // the click that follows a hold is not a tap
  function up(e, lost) { if (!p) return; const q = p; end(); if (!q.on) return; if (e.cancelable) e.preventDefault(); quiet = Date.now() + 400; K[q.k].up?.(q.el, q.id, q.moved, !!lost); }
  const of = e => e.target.closest?.('[data-hold]'), skip = e => e.target.closest('input,textarea,select,[data-nohold]');
  addEventListener('touchstart', e => {
    if (e.touches.length > 1) return end(); const el = of(e); if (!el || skip(e)) return; const t = e.target, f = e.touches[0]; start(el, f.clientX, f.clientY, 1);
    // on the thing itself: it goes on hearing the finger, also when the page is written again
    const mv = q => move(q.touches[0].clientX, q.touches[0].clientY, q), done = (q, lost) => { t.removeEventListener('touchmove', mv); t.removeEventListener('touchend', a); t.removeEventListener('touchcancel', b); up(q, lost); }, a = q => done(q), b = q => done(q, 1);
    t.addEventListener('touchmove', mv, { passive: false }); t.addEventListener('touchend', a); t.addEventListener('touchcancel', b);
  }, { passive: true });
  addEventListener('mousedown', e => { if (e.button || Date.now() < quiet) return; const el = of(e); if (!el || skip(e)) return; start(el, e.clientX, e.clientY); const mv = q => move(q.clientX, q.clientY, q), u = q => { removeEventListener('mousemove', mv); removeEventListener('mouseup', u); up(q); }; addEventListener('mousemove', mv); addEventListener('mouseup', u); });
  addEventListener('click', e => { if (Date.now() < quiet && e.detail) { quiet = 0; e.preventDefault(); e.stopImmediatePropagation(); } }, true);
  // the right mouse button does the same. A long press on a phone may send this too: never the menu of the browser
  addEventListener('contextmenu', e => { const el = of(e); if (!el || skip(e)) return; e.preventDefault(); if (p) return; const [k, id] = el.dataset.hold.split(/:(.*)/); if (K[k]) { K[k].hold?.(el, id); K[k].up?.(el, id, false, false); } });
  // a row of words that runs off the screen: the chosen one comes into view
  addEventListener('click', e => { if (e.target.closest?.('.chips_')) requestAnimationFrame(() => document.querySelectorAll('.chips_ [aria-pressed=true]').forEach(b => { const w = b.parentNode, a = b.getBoundingClientRect(), c = w.getBoundingClientRect(); if (a.right > c.right - 24 || a.left < c.left) w.scrollLeft += a.left - c.left - (c.width - a.width) / 2; })); });
  return { K };
})();

// A line of information that can be changed where it stands: Fact.row(name, value, key in S.rec). No key: it follows from the jobs, so Edit goes to his day
const Fact = window.Fact = (() => {
  let at = '', ed = 0; const R = () => S.rec, none = 'Not filled in', may = () => parent() && !test(), TEL = /^(vettel|night|gup)$/;
  function row(n, v, k) {
    if (!may()) return Full.line(n, v ? esc(v) : none); const id = k || '-' + n, o = at === id;
    if (o && ed && k) return `<form class="r5 fe_5" data-ff="${k}"><label><b>${n}</b><input id="fx-${k}" value="${esc(R()[k] || '')}" maxlength="80" autocomplete="off" enterkeyhint="done"${TEL.test(k) ? ' type="tel"' : ''}></label><button class="ok_5">Done</button></form>`;
    return `<div class="r5 fx_5${o ? ' open' : ''}" data-hold="fact:${id}"><button data-fx="${id}" aria-expanded="${o}"><b>${n}</b><small>${v ? esc(v) : none}</small></button>${o ? `<button class="ed_5" data-fe="${id}">${v ? 'Edit' : 'Add'}</button>` : ''}</div>`;
  }
  const field = () => Full.root.querySelector('.fe_5 input'), see = () => { const f = field(); if (f) { f.focus({ preventScroll: true }); f.setSelectionRange?.(f.value.length, f.value.length); const y = f.getBoundingClientRect(), b = Full.root.getBoundingClientRect(); if (y.top < b.top || y.bottom > b.bottom - 60) Full.root.scrollTop += y.top - b.top - b.height / 3; } };
  function edit(id) { if (id[0] === '-') { at = ''; return Full.open('day'); } at = id; ed = 1; Full.draw(1); see(); }
  // a line that is a job of today, on a page for the parent: Edit and holding both open the sheet of the schedule
  const job_ = (t, sub) => { const id = 'j:' + t.id, o = at === id; return `<div class="r5 fx_5${o ? ' open' : ''}" data-hold="fjob:${t.id}"><button data-fx="${id}" aria-expanded="${o}"><b>${esc(t.name)}</b><small>${sub}</small></button>${o ? `<button class="ed_5" data-fj="${t.id}">Edit</button>` : `<em>${time(t.at)}</em>`}</div>`; }, sheet_ = id => Full.jobEd({ ...Full.live, week: 1 }, job(id));
  // after every drawing of a page with such lines
  function bind(root) {
    Hold.K.fact = { hold: (el, id) => { if (id[0] !== '-') edit(id); else el.classList.add('lift5'); }, up: (el, id) => id[0] === '-' ? edit(id) : see() };
    Hold.K.fjob = { up: (el, id) => sheet_(id) }; on('[data-fj]', b => sheet_(b.dataset.fj), root);
    on('[data-fx]', b => { at = at === b.dataset.fx ? '' : b.dataset.fx; ed = 0; Full.draw(1); }, root); on('[data-fe]', b => edit(b.dataset.fe), root);
    root.querySelectorAll('[data-ff]').forEach(f => { f.querySelector('input').oninput = e => { R()[f.dataset.ff] = e.target.value.trim(); save(); }; f.onsubmit = e => { e.preventDefault(); at = ''; ed = 0; Full.draw(1); }; });
  }
  return { row, job: job_, bind, edit, shut: () => { at = ''; ed = 0; }, go: k => { at = k; ed = 1; }, see };
})();
