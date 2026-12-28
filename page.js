// The pop-ups over the game: a card that floats above the menu (his things, the map, the house). It never fills the screen: Today, Learn and You are pages of their own.
// Round 14: it hangs under the hearts at the top. Push the little bar up, or push the page up when it stands at its end, and it goes away. A tap on the picture does the same (home.js, tap)
const Page = (() => {
  const app = $('app'), page = $('page'), bar = $('pull'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  let g = null, half = 340, quiet = 0, anim = null; const can = () => !page.hidden && app.classList.contains('nav') && !app.classList.contains('solid');
  // where the card starts. The camera of the game looks at this number
  const tabs = $('tabs'), end = () => { if (can()) half = page.offsetTop + page.offsetHeight; return half; };
  // the part of the picture you can see: from under the card, or under the box at the top, down to the menu
  const area = () => { const m = $('msgs'), b = $('bubble'), z = tabs.offsetTop || app.clientHeight - 96; return [can() ? end() + 6 : app.classList.contains('nav') ? half + 6 : b.hidden ? m.offsetTop : m.offsetTop + b.offsetHeight + 15, z]; }, top = end, clear = () => { page.style.transform = page.style.transition = ''; page.style.animation = page.hidden ? '' : 'none'; };
  const gone = () => S.tab === 'map' ? Home.X.mapCard(0, 1) : go('dog');   // on the map only the card goes, you stay on the map (round 27)
  const start = (x, y, handle) => { if (can() && !anim) g = { x, y, handle, on: false }; };
  function pull(x, y) {
    if (!g || g.off) return false; const dx = x - g.x, dy = y - g.y;
    if (!g.on) { if (Math.hypot(dx, dy) < 8) return false; if (Math.abs(dx) > Math.abs(dy) || dy > 0 && !g.handle || !g.handle && main.scrollTop < main.scrollHeight - main.clientHeight - 1) { g.off = true; return false; } g.on = true; g.y = y; page.style.animation = 'none'; return true; }
    g.at = Math.min(0, dy); page.style.transform = `translateY(${g.at}px)`; const n = performance.now(); g.v = (y - (g.ly ?? y)) / Math.max(1, n - (g.lt ?? 0)); g.ly = y; g.lt = n; return true;
  }
  function drop() {
    if (!g) return; const q = g; g = null; if (!q.on) return; quiet = performance.now() + 350; const shut = q.at < -80 || performance.now() - (q.lt || 0) < 90 && q.v < -.5, ms = calm.matches || S.calm ? 0 : 200;
    page.style.transition = `transform ${ms}ms cubic-bezier(.2,.8,.3,1)`; page.style.transform = shut ? 'translateY(-125%)' : ''; anim = setTimeout(() => { anim = null; if (shut) gone(); clear(); }, ms + 10);
  }
  page.addEventListener('touchstart', e => { if (e.touches.length > 1) { drop(); return; } if (e.target.closest('input,select,textarea,.dots,.seg')) return; start(e.touches[0].clientX, e.touches[0].clientY, !!e.target.closest('#pull')); }, { passive: true });
  page.addEventListener('touchmove', e => { if (pull(e.touches[0].clientX, e.touches[0].clientY) && e.cancelable) e.preventDefault(); }, { passive: false });
  page.addEventListener('touchend', drop); page.addEventListener('touchcancel', drop);
  bar.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') return; start(e.clientX, e.clientY, true); const m = q => pull(q.clientX, q.clientY), u = () => { removeEventListener('pointermove', m); removeEventListener('pointerup', u); drop(); }; addEventListener('pointermove', m); addEventListener('pointerup', u); });
  page.addEventListener('click', e => { if (performance.now() < quiet) { e.stopPropagation(); e.preventDefault(); quiet = 0; } }, true);
  bar.setAttribute('aria-label', 'Close'); bar.addEventListener('click', () => S.tab === 'map' ? Home.X.mapCard(0) : go('dog'));
  return { top, area, get big() { return false; }, close: () => { clearTimeout(anim); anim = g = null; clear(); page.style.animation = ''; },
    // the card goes up and away by itself, then `then`
    away: then => { if (!can() || anim) return; page.style.animation = 'none'; void page.offsetWidth; const ms = calm.matches || S.calm ? 0 : 220; page.style.transition = `transform ${ms}ms cubic-bezier(.5,0,.8,.4)`; page.style.transform = 'translateY(-150%)'; anim = setTimeout(() => { anim = null; then(); clear(); }, ms + 10); } };
})();
