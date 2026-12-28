// The walkthrough: the dog shows a new person round, one thing at a time. The screen goes dark but for the thing it is about. Next, Skip, and once more from the settings.
// It comes once for every kind of phone (S.toured), when the room is in view for the first time.
const Tour = (() => {
  const app = $('app'), K = Home.kit, { X, st } = K, N = () => esc(S.name), kind = () => carer() ? 'carer' : kidView() ? 'kid' : 'you', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || S.calm;
  let L = null, i = 0, box = null, now = [], want = null, timer = 0;
  const nameTab = k => `#tabs [data-tab="${k}"]`;
  // tab: the page it is about. at: what stays light. A second thing (the button of the page below) stays light too
  function steps() {
    const kid = kidView(), test_ = test(), room = [
      { tab: 'dog', w: `This is ${N()}`, t: carer() ? 'You’re looking after him. Here is what is where.' : 'This is where he lives. Here is what is where.', at: ['dog'], big: 1, L: ['Show me', 'Skip'] },
      { tab: 'dog', at: ['.hearts'], w: 'How he feels', t: carer() ? 'Five hearts. A job done fills them up. Tap them to see what he needs.' : test() ? 'Five hearts. Every job done on time fills them up. Tap them to see what he needs.' : 'Five hearts. Every real job you do fills them up. Tap them to see what he needs.' } ];
    if (carer()) return [...room, { tab: 'today', at: ['.task', nameTab('today')], w: 'Today', t: 'His jobs, one by one. Do it for real, then tick it here.' }, { tab: 'guide', at: ['#main h1', nameTab('guide')], w: 'Routine', t: 'What he eats, when he goes out, and what he is used to.' }, { tab: 'dog', at: [nameTab('sos')], w: 'Vet', t: 'If something is wrong: who to call, and what to say.', L: ['Start'] }];
    return [...room,
      ...(window.Aim && Aim.flag() ? [{ tab: 'dog', at: ['.aimb'], w: 'The promise', t: kid ? `You look after ${N()} for ${Aim.get().len} days. That is the big goal. Every good day unlocks a mystery present.` : test_ ? `${esc(S.kid.name)} looks after ${N()} for ${Aim.get().len} days. That is the big goal. Tap it to see the days and the jobs.` : `Look after ${N()} for ${Aim.get().len} days. That is the big goal. Every good day unlocks a mystery present. Tap it to change it.` }] : []),
      { tab: 'dog', at: ['.money'], w: 'Coins', t: test_ ? 'Real jobs bring the most, on time more than late. Tap here for the shop: hats and clothes for him, things for the house, even snow. His toy basket takes you there too.' : 'Real jobs bring the most, on time more than late. Tap here for the shop: hats and clothes for him, things for the house, even snow. His toy basket takes you there too.' },
      { tab: 'dog', at: ['dog'], w: `Walk with ${N()}`, t: `${fine_ ? 'Drag the ground' : 'Slide one finger'} and the ground moves. He walks, and he always stays in the middle.` },
      { tab: 'dog', at: ['dog'], w: 'Look round', t: fine_ ? 'Hold the right button and drag. Left or right turns the view. Down looks from higher up.' : 'Turn two fingers and the view turns. Slide both down to look from higher up.' },
      { tab: 'dog', at: ['dog'], w: 'See more', t: `${fine_ ? 'Scroll' : 'Pinch with two fingers'} to zoom out. Go on until you are all the way out: there is the whole world. That is the map. Spin it with a finger.` },
      { tab: 'dog', at: ['dog'], w: `Touch ${N()}`, t: 'Double tap him to stroke him. He loves that. Hold a finger on him and he does a trick, a new one every day. Tap him once to see his page.' },
      { tab: 'dog', at: ['@bowl'], w: 'His bowls', t: 'First you feed him for real. Then you fill his bowl here, and your coins come. The water works the same way.' },
      { tab: 'dog', at: ['@bucket'], w: 'His toys', t: 'Tap the basket and throw him something.' },
      ...(canShop() ? [{ tab: 'dog', at: ['bed'], w: 'Build his house', t: 'Hold a thing until it comes up, then drag it. To change a room, a fence or a path, zoom out and hold it. The shop has a pool, too.' }] : []),
      { tab: 'dog', at: ['@door'], w: 'Outside', t: `Walk into the door and it swings open. Home is the same way back.${!kid || S.kid.rules.play ? ' There are games out there. When one is near, a line at the top of the screen says so.' : ' There is a big garden, and more behind it.'}` },
      { tab: 'today', at: [S.tasks.length ? '.task' : '#main h1', nameTab('today')], w: kid ? 'My jobs' : 'Today', t: kid ? `What you do for him today. Do it for real${test_ ? ' and on time' : ''}, then tick it here. A toilet break is ${BREAK} minutes outside.` : test_ ? `What ${esc(S.kid.name)} does for him, and when. You see at once what is done.` : `All his jobs, one by one. Do it for real, then tick it here. A toilet break is ${BREAK} minutes outside.` },
      ...(S.tasks.length ? [{ tab: 'today', at: [], w: 'If a job is late', t: `Then a message comes, and he shows you in it what he needs. Tap it and you are with him at once.`, act: 'toilet' }] : []),
      ...(window.Steps?.card() ? [{ tab: 'today', at: ['.chals'], w: 'Small challenges', t: 'They show you how everything works, one by one. The next one stands at the top of the screen when you are with him.' }] : []),
      ...(!kid || S.kid.rules.play ? [{ tab: 'learn', at: ['#main .go', nameTab('learn')], w: 'Learn', t: `Short lessons about dogs. Each one wins you a trophy${GAMES_OPEN ? '' : ', and some open a game outside'}. Finish a subject and you win a large one.` }] : []),
      { tab: 'you', at: [['#main .fold', '#main .fold:nth-of-type(2)', '#main .fold + .fold'], nameTab('you')], w: kid ? esc(S.kid.name) : 'You', t: 'All about him, all about you, and what you did. To change how you look, tap Edit character at the bottom.' },
      { tab: 'dog', w: 'That’s it!', t: !kid && test_ && !S.kid.joined ? `Now give ${esc(S.kid.name)} the code, and we can begin.` : S.adv?.done?.water ? 'Now go and play.' : 'Now go and play. He is a bit thirsty.', at: ['dog'], big: 1, L: ['Start'] }];
  }
  // where a thing is, on squares of three pixels, a little wider than the thing itself
  const fine_ = matchMedia('(pointer: fine)').matches;
  function hole(sel) {
    if (sel[0] === '@') { const k = sel.slice(1), [x, z, w_, h_] = k === 'door' ? [30, 6, 46, 62] : [...K.put_(k).slice(0, 2), 40, 34], p = K.E.at(x, z + 4, K.c), o = box.getBoundingClientRect(), q = $('room').getBoundingClientRect(); if (!p) return null; const s = v => Math.round(v / 3) * 3, X = q.left - o.left + p.x * 3, Y = q.top - o.top + p.y * 3, a = w_ * p.s * 1.5, b = h_ * p.s * 3; return { x: s(Math.max(3, X - a)), y: s(Y - b), r: s(Math.min(o.width - 3, X + a)), b: s(Y + 15) }; }
    if (Array.isArray(sel)) { const H = sel.map(hole).filter(Boolean); return H.length ? { x: Math.min(...H.map(h => h.x)), y: Math.min(...H.map(h => h.y)), r: Math.max(...H.map(h => h.r)), b: Math.max(...H.map(h => h.b)) } : null; }
    if (sel === 'dog' || sel === 'bed') { const b_ = K.put_('bed'), p = sel === 'bed' ? K.E.at(b_[0], b_[1] + 8, K.c) : K.E.at(K.d.x, K.d.z, K.c), o = box.getBoundingClientRect(), q = $('room').getBoundingClientRect(), k = 3; if (!p) return null; const s = v => Math.round(v / 3) * 3, X = q.left - o.left + p.x * k, Y = q.top - o.top + p.y * k, w = (sel === 'bed' ? 42 : 36) * p.s * k; if (sel === 'bed') return { x: s(X - w * .75), y: s(Y - w * .8), r: s(X + w * .75), b: s(Y + w * .45) }; return { x: s(X - w * .75), y: s(Y - w * 1.25), r: s(X + w * .75), b: s(Y + w * .3) }; }
    const e = app.querySelector(sel); if (!e || e.closest('[hidden]') || !e.offsetWidth) return null; const q = e.getBoundingClientRect(), o = box.getBoundingClientRect(), z = q.width / e.offsetWidth || 1, m = sel.startsWith('#tabs') ? 0 : 6, s = v => Math.round(v / 3) * 3;
    const nav = $('tabs').getBoundingClientRect().top - o.top - 12, y1 = Math.min(q.bottom - o.top + m, sel.startsWith('#tabs') ? 1e5 : nav); return { x: s(Math.max(3, q.left - o.left - m)), y: s(q.top - o.top - m), r: s(Math.min(o.width - 3, q.right - o.left + m)), b: s(Math.min(y1, q.top - o.top + 330)) };
  }
  const path = h => { const { x, y, r, b } = h, a = 3; return `M${x + 3 * a} ${y}H${r - 3 * a}v${a}h${a}v${a}h${a}v${a}h${a}V${b - 3 * a}h${-a}v${a}h${-a}v${a}h${-a}v${a}H${x + 3 * a}v${-a}h${-a}v${-a}h${-a}v${-a}h${-a}V${y + 3 * a}h${a}v${-a}h${a}v${-a}h${a}Z`; };
  function paint(H) { const w = box.offsetWidth, h = box.offsetHeight, p = H.map(path).join(''); box.querySelector('.dk').setAttribute('d', `M0 0H${w}V${h}H0Z${p}`); box.querySelector('.ed').setAttribute('d', p); }
  // the light goes from the last thing to the next one
  function light(H) {
    clearInterval(timer); const from = H.map((h, n) => now[n] || { x: (h.x + h.r) / 2 - 12, r: (h.x + h.r) / 2 + 12, y: (h.y + h.b) / 2 - 12, b: (h.y + h.b) / 2 + 12 }), t0 = performance.now(); now = H; if (calm() || !H.length) return paint(H);
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 260), e = 1 - (1 - k) ** 3; paint(H.map((h, n) => Object.fromEntries(['x', 'y', 'r', 'b'].map(q => [q, Math.round((from[n][q] + (h[q] - from[n][q]) * e) / 3) * 3])))); if (k === 1) clearInterval(timer); }; step(); timer = setInterval(step, 16);
  }
  function place(H) {
    const c = box.querySelector('.tc'), css = getComputedStyle(box), up = parseFloat(css.getPropertyValue('--u')) || 0, h = c.offsetHeight, o = box.getBoundingClientRect(), nav = $('tabs').getBoundingClientRect().top - o.top - 18, top = $('hud').getBoundingClientRect().top - o.top || up + 60, m = H[0], tip = c.querySelector('.tip'); tip.className = 'tip'; let y;
    if (!m) y = nav - h; else if (m.b + 30 + h <= nav || m.b > nav) y = m.b > nav ? Math.max(top, m.y - h - 30) : m.b + 30; else y = Math.max(top, m.y - h - 30);
    if (m) { tip.classList.add(y > m.y ? 'up' : 'dn'); tip.style.left = Math.max(15, Math.min(c.offsetWidth - 42, (m.x + m.r) / 2 - 12 - 13)) + 'px'; } c.style.top = Math.round(y) + 'px';
  }
  function show() {
    const s = L[i]; st.open = false; st.words = null; if (S.tab !== s.tab) go(s.tab); else render(); if (s.tab !== 'dog') main.scrollTop = 0; if (s.at?.[0] === '.chals') { const c = main.querySelector('.chals'); if (c) main.scrollTop += c.getBoundingClientRect().bottom - $('tabs').getBoundingClientRect().top + 24; }
    const [yes, no] = s.L || ['Next', 'Skip'], c = box.querySelector('.tc'), pose = s.big ? (i ? 'bow' : 'sit') : ''; c.classList.toggle('big_', !!s.big);
    c.innerHTML = `<div class="tip"></div><div class="paper"><div class="tw"><span class="hd_">${Home.head(S.dog, S.coat).replace(/width:(\d+)px/, (_, n) => `width:${n * 1.5}px`)}</span><div><h2 id="tour-h">${s.w}</h2><p id="tour-t">${s.t}</p></div></div>${s.act ? `<div class="pmsg">${acting(s.act, 60)}<div><b>${N()} ${JOBS[s.act][1]}</b><span>Toilet break was at 12:00.</span></div></div>` : ''}<div class="segs" role="img" aria-label="${i + 1} of ${L.length}">${L.map((_, n) => `<i class="${n <= i ? 'g' : ''}"></i>`).join('')}</div><div class="acts">${[[yes, 'next', 1], ...(no ? [[no, 'skip', 0]] : [])].map(([l, a, y]) => `<button data-tour="${a}" class="${y ? 'yes' : 'no'}">${l}</button>`).join('')}</div></div>`;
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; const H = (s.at || []).map(hole).filter(Boolean); place(H); light(H); c.focus({ preventScroll: true });
    const at_ = i; setTimeout(() => { if (!L || i !== at_) return; const G = (s.at || []).map(hole).filter(Boolean); if (JSON.stringify(G) !== JSON.stringify(H)) { place(G); light(G); } }, 380);   // look again when everything is still
  }
  function start() {
    if (L) return; L = steps(); i = 0; now = []; box = document.createElement('div'); box.id = 'tour'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'tour-h'); box.setAttribute('aria-describedby', 'tour-t'); box.innerHTML = '<svg aria-hidden="true"><path class="dk" fill-rule="evenodd"/><path class="ed"/></svg><div class="tc" tabindex="-1"></div>'; app.append(box); app.classList.add('touring');
    box.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (b) return b.dataset.tour === 'next' ? next() : end(); const o = box.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top; if (now.some(h => x > h.x && x < h.r && y > h.y && y < h.b)) next(); });
    show();
  }
  const next = () => { if (i >= L.length - 1) return end(); i++; show(); };
  function end() { if (!L) return; L = null; clearInterval(timer); box.remove(); box = null; app.classList.remove('touring'); S.toured = { ...S.toured, [kind()]: 1 }; save(); if (S.tab !== 'dog') go('dog'); else render(); Room.mood(); }
  // the first time in the room. Not while something else is on the screen, and not for a parent who has the code to give first
  function check() { clearTimeout(want); if (L || !S.setup || S.toured?.[kind()]) return; want = setTimeout(() => { if (L || S.toured?.[kind()] || !S.setup) return; if (ready()) start(); else check(); }, 900); }
  const ready = () => K.E && S.tab === 'dog' && !app.classList.contains('first') && !app.classList.contains('wait') && !K.out && !K.fly && !sheet.open && $('mini').hidden && $('note').hidden && (K.place === 'home' || carer()) && !(S.away && parent()) && ['free', 'toys', 'care', 'good'].includes(st.step);
  Home.ACT.tour = () => { if (L) return; S.toured = { ...S.toured, [kind()]: 0 }; save(); if (S.away && parent()) return; if (!carer()) Room.at('home'); go('dog'); check(); };
  document.addEventListener('keydown', e => { if (!L) return; if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'Enter' && !document.activeElement?.dataset.tour) { e.preventDefault(); next(); } else if (e.key === 'Tab') { const B = [...box.querySelectorAll('button')], n = B.indexOf(document.activeElement); e.preventDefault(); B[(n < 0 ? 0 : n + (e.shiftKey ? B.length - 1 : 1)) % B.length].focus(); } e.stopPropagation(); }, true);
  addEventListener('resize', () => { if (L) { const H = (L[i].at || []).map(hole).filter(Boolean); place(H); now = H; paint(H); } });
  check(); return { start, end, next, check, get on() { return !!L; }, get step() { return L ? i : -1; } };
})();
