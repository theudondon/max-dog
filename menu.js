// Round 45. The menu: a sheet at the bottom with round upper corners. It has three places: gone, only the icons, or the whole screen with a page in it (Today, Learn, Profile, Routine).
// One swipe is one step. Up: the icons come, up again: the last page fills the screen. Down: the page goes, down again: the icons go too.
// render() in app.js calls Menu.before() before a page is written and Menu.after() when it stands. Nothing else in the app has to know where the sheet is: go('today') opens it, go('dog') closes it.
const Menu = window.Menu = (() => {
  const q = id => document.getElementById(id), app = q('app'), el = q('menu'), inn = q('minn'), bar = q('mbar'), body = q('mbody'), low = q('mlow'), tip = q('mtip'), page = q('page'), buy = q('buybar'), main_ = q('main');
  const SOLID = ['things', 'today', 'learn', 'guide', 'you'], ICON = { dog: 'g-dog', today: 'g-today', learn: 'g-learn', guide: 'g-learn', you: 'g-you' }, NAME = { dog: 'dog', things: 'dog', today: 'Today', learn: 'Learn', guide: 'Routine', you: 'Profile', sos: 'Vet' };
  const slow = matchMedia('(prefers-reduced-motion: reduce)'), quiet = () => slow.matches || S.calm, solid = () => SOLID.includes(S.tab), T = '.46s cubic-bezier(.32,.72,0,1)';
  let at = 'off', y = null, last = '', ghost = null, gone_ = 0, told = false, peek = '', d = null, moved = 0;
  // everything is measured, so it fits Safari with its bars, the app on the home screen and a computer
  const Y = k => k === 'full' ? 0 : k === 'icons' ? -el.parentNode.offsetTop + app.clientHeight - bar.offsetHeight : el.offsetHeight + 36, pad = () => parseFloat(getComputedStyle(inn).paddingTop) || 0;
  function put(to, move) {
    y = to; const on = move && !quiet(), r = Math.min(24, Math.max(0, to)), f = Math.min(1, Math.max(0, to / Math.max(1, Y('icons'))));
    el.style.transition = on ? `transform ${T},border-radius ${T}` : 'none'; inn.style.transition = on ? `transform ${T}` : 'none';
    el.style.transform = `translateY(${to}px)`; el.style.borderRadius = `${r}px ${r}px 0 0`; inn.style.transform = `translateY(${-f * pad()}px)`;   // the icons hang under the clock when the page is open, and at the edge of the sheet when it is not
  }
  function set(k, move) {
    at = k; app.dataset.menu = k; bar.inert = k === 'gone' || k === 'off'; body.inert = k !== 'full'; low.hidden = k !== 'gone'; grip.setAttribute('aria-label', k === 'full' ? 'Back to the game' : 'Open the page');
    if (k === 'gone' && !told) { told = true; tip.classList.add('on'); setTimeout(() => tip.classList.remove('on'), 2600); } else if (k !== 'gone') tip.classList.remove('on');
    put(Y(k === 'off' ? 'gone' : k), move);
  }
  // what stood on the page goes down with the sheet, as a picture you can't touch, while main is back in the card over the game
  const home = () => page.append(main_); body.append(buy);   // the bar of the shop hangs in the sheet
  function drop() { clearTimeout(gone_); if (!ghost) return; ghost.remove(); ghost = null; Type.set(); }
  function leave() {
    drop(); const top = main_.scrollTop; ghost = document.createElement('div'); ghost.className = 'gmain'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true'); ghost.append(...main_.childNodes);
    home(); body.append(ghost); ghost.scrollTop = top; gone_ = setTimeout(drop, quiet() ? 0 : 520);
  }
  function before() { stop5(); if (S.tab !== 'things') window.House?.leave(); if (solid()) { if (main_.parentNode !== body) { drop(); body.append(main_); } } else if (main_.parentNode === body) leave(); }
  function after() {
    const map = S.tab === 'map' && !Home.X.low, first = y === null; el.hidden = false; app.classList.toggle('far_', map); peek = ''; if (solid()) last = S.tab;
    const to = solid() ? 'full' : map ? 'off' : at === 'full' || at === 'off' ? 'icons' : at; if (first) { set('off', false); void el.offsetWidth; } if (to !== at || first) { d = null; set(to, !first); } window.House?.land();
  }
  // the first start has no menu
  function off() { drop(); if (main_.parentNode === body) home(); el.hidden = low.hidden = true; app.classList.remove('far_'); at = 'off'; y = null; app.dataset.menu = 'off'; }

  // the page comes up with the finger already: it is written into the sheet, and only when you let go high enough it is the open page
  // in the game a swipe up always brings the page of the dog house (note). A sitter has no dog house: Today
  const pages = () => [...document.querySelectorAll('#tabs [data-tab]')].map(b => b.dataset.tab).map(k => k === 'dog' && !carer() ? 'things' : k).filter(k => SOLID.includes(k)), next = () => pages()[0], open_ = k => { if (k === 'things') Home.X.house?.(); return go(k); };
  function look() { peek = next(); if (!peek) return; drop(); body.append(main_); page.hidden = true; const was = S.tab; S.tab = peek; try { TABS[peek][4](); main_.scrollTop = 0; } finally { S.tab = was; } }
  function back() { if (peek) { peek = ''; render(); } if (at === 'full') app.classList.add('big'); put(Y(at), true); }
  function step(n) {
    if (at === 'gone') return n > 0 ? set('icons', true) : back(); if (at === 'icons') { if (n < 0) { if (peek) back(); return set('gone', true); } const k = peek || next(); peek = ''; return open_(k); }
    if (at === 'full') { if (n > 0) return back(); go('dog'); }
  }
  function follow(dy) {
    if (at === 'icons' && dy < 0 && !peek) look(); if (at === 'full') app.classList.remove('big');   // the game goes on behind it
    put(Math.min(Y('gone'), Math.max(at === 'gone' ? Y('icons') - 24 : 0, Y(at) + dy)), false);
  }
  const settle = (dy, v) => dy < -28 || v < -.35 && dy < -10 ? step(1) : dy > 28 || v > .35 && dy > 10 ? step(-1) : back(), locked = () => busy && at === 'full' || Tour_();
  // a finger or the mouse on the icons, or on the lowest edge when the menu is gone
  for (const z of [bar, low]) {
    z.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || locked()) return; d = { id: e.pointerId, z, y0: e.clientY, y: e.clientY, t: e.timeStamp, v: 0, on: false }; moved = 0; });
    z.addEventListener('dragstart', e => e.preventDefault()); z.addEventListener('contextmenu', e => { if (d?.on) e.preventDefault(); });
  }
  addEventListener('pointermove', e => {
    if (!d || e.pointerId !== d.id) return; const dy = e.clientY - d.y0; if (!d.on) { if (Math.abs(dy) < 6) return; d.on = true; try { d.z.setPointerCapture(d.id); } catch {} }
    const dt = e.timeStamp - d.t; if (dt > 0) { d.v = .6 * (e.clientY - d.y) / dt + .4 * d.v; d.y = e.clientY; d.t = e.timeStamp; } follow(dy);
  });
  addEventListener('pointerup', e => { if (!d || e.pointerId !== d.id) return; const o = d; d = null; if (o.on) { moved = performance.now() + 60; settle(e.clientY - o.y0, e.timeStamp - o.t > 90 ? 0 : o.v); } });
  addEventListener('pointercancel', e => { if (!d || e.pointerId !== d.id) return; const o = d; d = null; if (o.on) back(); });
  for (const z of [bar, low]) z.addEventListener('click', e => { if (performance.now() < moved) { e.preventDefault(); e.stopPropagation(); moved = 0; } }, true);
  low.addEventListener('click', () => step(1));
  // the little line on top of the sheet is a button too, for a mouse and for VoiceOver: from a page to the game, and from the game to the page
  const grip = document.createElement('button'); grip.id = 'mgrip'; grip.addEventListener('click', () => { if (!locked()) at === 'full' ? go('dog') : step(1); }); bar.prepend(grip);
  // the dog house in an open menu: his page, and on his page its top. Never the game: that is a swipe down
  const toHome = () => { if (S.tab !== 'things') return open_('things'); main_.scrollTo({ top: 0, behavior: quiet() ? 'auto' : 'smooth' }); };
  // sideways: the page beside this one comes with the finger, and past a quarter of the screen (or with a quick push) it is the open page
  let sd = null; const W = () => body.clientWidth, wide = e => { for (; e && e !== body; e = e.parentElement) if (e.scrollWidth > e.clientWidth + 2 && /auto|scroll/.test(getComputedStyle(e).overflowX)) return true; return false; };
  function side(dir) {
    const L = pages(), k = L[L.indexOf(S.tab) + dir]; drop(); if (!k) { sd = { dir, k: '' }; return; } const top = main_.scrollTop, was = S.tab, sh = S.shelf; ghost = document.createElement('div'); ghost.className = 'gmain'; ghost.inert = true; ghost.setAttribute('aria-hidden', 'true'); ghost.append(...main_.childNodes); body.append(ghost); ghost.scrollTop = top; buy.hidden = true; if (k === 'things') S.shelf = 'max';
    peek = k; S.tab = k; try { TABS[k][4](); main_.scrollTop = 0; } finally { S.tab = was; S.shelf = sh; } body.classList.add('side5'); sd = { dir, k, top }; drag(0);
  }
  function drag(dx) { if (!sd) return; if (!sd.k) { main_.style.transform = `translateX(${dx * .22}px)`; return; } const x = sd.dir > 0 ? Math.min(0, dx) : Math.max(0, dx); ghost.style.transform = `translateX(${x}px)`; main_.style.transform = `translateX(${x + sd.dir * W()}px)`; }
  function stop5() { if (!sd) return; const o = sd; sd = null; clearTimeout(o.t); main_.style.transition = main_.style.transform = ''; body.classList.remove('side5'); if (o.k) { peek = ''; drop(); } if (o.k && !o.go) { render(); main_.scrollTop = o.top; } }
  function end5(yes) {
    const o = sd; if (!o) return; const T5 = quiet() ? 'none' : 'transform .28s cubic-bezier(.22,.8,.3,1)', on = yes && o.k; main_.style.transition = T5; void main_.offsetWidth; if (!o.k) { main_.style.transform = 'translateX(0)'; o.t = setTimeout(stop5, 300); return; }
    ghost.style.transition = T5; ghost.style.transform = `translateX(${on ? -o.dir * W() : 0}px)`; main_.style.transform = `translateX(${on ? 0 : o.dir * W()}px)`; o.go = on;
    if (on) { sd = null; peek = ''; const g = ghost; ghost = null; open_(o.k); sd = o; ghost = g; o.t = setTimeout(stop5, quiet() ? 0 : 300); } else o.t = setTimeout(stop5, quiet() ? 0 : 300);
  }
  const turn = n => { if (sd || at !== 'full' || locked()) return; side(n); if (!sd.k) return stop5(); void main_.offsetWidth; end5(true); };
  { let g = null;
    body.addEventListener('touchstart', e => { const f = e.touches[0], b = body.getBoundingClientRect(), x = f.clientX - b.left; if (sd && e.touches.length > 1) { g = null; return end5(false); } g = e.touches.length === 1 && at === 'full' && !locked() && x > 24 && x < b.width - 24 && !e.target.closest('input,select,textarea') && !wide(e.target) ? { x0: f.clientX, y0: f.clientY, x: f.clientX, t: e.timeStamp, v: 0, on: false } : null; }, { passive: true });
    body.addEventListener('touchmove', e => {
      if (!g) return; const f = e.touches[0], dx = f.clientX - g.x0, dy = f.clientY - g.y0; if (!g.on) { if (Math.abs(dy) > 9 && Math.abs(dy) >= Math.abs(dx)) { g = null; return; } if (Math.abs(dx) < 9 || Math.abs(dx) < Math.abs(dy) * 1.3) return; stop5(); g.on = true; side(dx < 0 ? 1 : -1); }
      if (e.cancelable) e.preventDefault(); const dt = e.timeStamp - g.t; if (dt > 0) { g.v = .6 * (f.clientX - g.x) / dt + .4 * g.v; g.x = f.clientX; g.t = e.timeStamp; } drag(dx);
    }, { passive: false });
    const end = e => { const o = g; g = null; if (!o?.on || !sd) return; if (e.type === 'touchcancel') return end5(false); const dx = (e.changedTouches[0].clientX - o.x0) * -sd.dir, v = (e.timeStamp - o.t > 90 ? 0 : o.v) * -sd.dir; end5(dx > W() * .25 && v > -.2 || dx > 24 && v > .3); };
    body.addEventListener('touchend', end); body.addEventListener('touchcancel', end);
    let w = { t: 0, sum: 0, used: false }; body.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || e.ctrlKey || at !== 'full' || wide(e.target)) return; e.preventDefault(); e.stopPropagation(); if (e.timeStamp - w.t > 200) w = { t: 0, sum: 0, used: false }; w.t = e.timeStamp; w.sum += e.deltaX; if (!w.used && Math.abs(w.sum) > 40) { w.used = true; turn(w.sum > 0 ? 1 : -1); } }, { passive: false });
    addEventListener('keydown', e => { if (!['ArrowLeft', 'ArrowRight'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey || at !== 'full' || window.Full?.on || q('sheet').open || !q('mini').hidden || e.target.closest?.('input,select,textarea,[role=radiogroup]')) return; e.preventDefault(); turn(e.key === 'ArrowRight' ? 1 : -1); }); }
  // a finger on a page that stands at its top, pulling down. Not in a lesson, and not on a bar you slide sideways
  { let g = null;
    body.addEventListener('touchstart', e => { const f = e.touches[0]; g = e.touches.length === 1 && at === 'full' && main_.scrollTop <= 0 && !locked() && !e.target.closest('input,select,textarea') ? { x: f.clientX, y0: f.clientY, y: f.clientY, t: e.timeStamp, v: 0, on: false } : null; }, { passive: true });
    body.addEventListener('touchmove', e => {
      if (!g) return; const f = e.touches[0], dy = f.clientY - g.y0; if (!g.on) { if (dy < 0 || sd || Math.abs(f.clientX - g.x) > Math.abs(dy)) { g = null; return; } if (dy === 0) return; g.on = true; } if (e.cancelable) e.preventDefault();
      const dt = e.timeStamp - g.t; if (dt > 0) { g.v = .6 * (f.clientY - g.y) / dt + .4 * g.v; g.y = f.clientY; g.t = e.timeStamp; } follow(Math.max(0, dy));
    }, { passive: false });
    const end = e => { const o = g; g = null; if (!o?.on) return; e.type === 'touchcancel' ? back() : settle(e.changedTouches[0].clientY - o.y0, e.timeStamp - o.t > 90 ? 0 : o.v); };
    body.addEventListener('touchend', end); body.addEventListener('touchcancel', end); }
  // two fingers on a trackpad, or a wheel: one push is one step
  { let w = { t: 0, sum: 0, used: false, top: true }; const roll = e => {
      if (e.ctrlKey || locked()) return; const n = e.timeStamp, in_ = at === 'full' && body.contains(e.target); if (n - w.t > 200) w = { t: n, sum: 0, used: false, top: !in_ || main_.scrollTop <= 0 }; w.t = n;
      if (in_ && (!w.top || !w.used && (e.deltaY > 0 || main_.scrollTop > 0))) { if (e.deltaY > 0) w.top = false; return; } e.preventDefault(); w.sum += e.deltaY; if (!w.used && Math.abs(w.sum) > 24) { w.used = true; step(w.sum > 0 ? 1 : -1); } };
    el.addEventListener('wheel', roll, { passive: false }); low.addEventListener('wheel', roll, { passive: false }); }
  addEventListener('keydown', e => { if (e.key !== 'Escape' || at !== 'full' || locked() || q('sheet').open || !q('mini').hidden) return; e.preventDefault(); go('dog'); bar.querySelector('[data-tab=dog]')?.focus(); });
  // the iPhone app says a moment too late how high the clock and the home bar are: then #app stays the same, but the icons get higher. So the row of icons is watched too, and the window
  const again = () => { if (y !== null && !d?.on && !el.hidden) put(Y(at === 'off' ? 'gone' : at), false); }, ro = new ResizeObserver(again); ro.observe(app); ro.observe(bar); addEventListener('resize', again);

  const svg = '<svg viewBox="0 0 13 13" width="26" height="26" shape-rendering="crispEdges" aria-hidden="true"><path fill="#8d9290" d="M4 0h5v4h4v5H9v4H4V9H0V4h4z"/><path fill="#5f6664" d="M4 12h5v1H4zM0 8h4v1H0zM9 8h4v1H9z"/></svg>';
  return {
    before, after, off, step, home: toHome, drop, SOLID, name: k => k === 'dog' ? S.name : NAME[k], get at() { return at; }, get ghost() { return !!ghost || !!peek; },
    // the four pictures, all in the same light grey. A shade darker and a green line: here you are
    icon: k => `<span class="g_">${ICON[k] ? `<img class="sq" src="${Skin.art(ICON[k])}" alt="" style="width:26px;height:${ICON[k] === 'g-learn' ? 22 : 26}px">` : svg}</span>`,
    // the line where the game ends and the menu begins, for the camera and for the places of the names on the map
    top: () => app.clientHeight - (at === 'gone' || at === 'off' ? 12 : bar.offsetHeight || 84),
  };
})();

// A laptop (note, 30 Dec 2026, edits/wide.py): pinch on the trackpad and you zoom, wherever the pointer is; turn two fingers (Safari) and the view turns. With a page open, a click on the world beside it brings you back to him
(() => {
  const app = document.getElementById('app'), id = q => document.getElementById(q); let g = null, touch = 0, rest = 0, last = 0;
  const seen = q => { const e = id(q); return e && !e.hidden; }, playing = () => ['dog', 'map'].includes(S.tab) && app.dataset.menu !== 'full' && S.setup && !app.classList.contains('fulled') && !seen('mini') && !document.querySelector('dialog[open]') && !window.Tour?.on, free = () => playing() && !window.Sub?.on && !window.Dip?.on;
  const send = (dx, dy) => { const on = Home.kit.gl.on; (on && id('planet') || id('room')).dispatchEvent(new WheelEvent('wheel', { deltaX: dx, deltaY: dy, ctrlKey: true, bubbles: false, cancelable: true })); };
  // k: how much bigger, like the distance between two fingers on the glass. Each world counts in its own way
  // At the normal size he snaps to 1 when you are close to it (home.js), so there the small steps of a slow pinch are saved up until they count
  const zoom = k => { const now = performance.now(); if (now - last > 400) rest = 0; last = now; const n = Math.max(-.5, Math.min(.5, Math.log(k) + rest)); rest = 0; if (!Home.kit.gl.on && Home.kit.zoom === 1 && Math.abs(n) < .045) { rest = n; return; } if (n) send(0, -n * (Home.kit.gl.on ? 43 : 111)); };
  const turn = a => { if (!a) return; if (Home.kit.gl.on) { const s = window.Planet?.G?.st; if (s?.T && !s.fly) { s.T.applyAxisAngle(s.F, a).normalize(); s.keepUp = false; } } else send(-a / .006, 0); };
  addEventListener('wheel', e => { if (!e.ctrlKey || !e.isTrusted) return; const pages = app.dataset.menu === 'full' || app.classList.contains('fulled') || !S.setup; if (pages) return; e.preventDefault(); e.stopPropagation(); if (free()) zoom(Math.exp(-e.deltaY / 100)); }, { capture: true, passive: false });
  for (const k of ['touchstart', 'touchend', 'touchcancel']) addEventListener(k, e => { touch = e.touches.length; }, { capture: true, passive: true });
  addEventListener('gesturestart', e => { g = touch ? null : [e.scale || 1, e.rotation || 0]; }, true);
  addEventListener('gesturechange', e => { if (!g || touch || !free()) return; zoom(e.scale / g[0]); const a = e.rotation - g[1]; if (Math.abs(a) > .4) { turn(a * Math.PI / 180); g[1] = e.rotation; } g[0] = e.scale; }, true);
  addEventListener('gestureend', () => { g = null; }, true);
  const st = id('stage'); for (const k of ['pointerdown', 'pointermove', 'pointerup', 'click', 'wheel']) st.addEventListener(k, e => { if (app.dataset.menu !== 'full') return; e.stopPropagation(); if (k === 'wheel') e.preventDefault(); if (k === 'click' && !busy && !window.Tour?.on && !app.classList.contains('fulled')) go('dog'); }, { capture: true, passive: false });
})();
