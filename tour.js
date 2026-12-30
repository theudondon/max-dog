// The walkthrough (29 Dec 2026, words: WALKTHROUGH.md). Every section explains itself the first time it is opened, and never again by itself. The screen goes dark but for the thing it is about.
// LIST is everything there is. n: its name under "Show me round". for: who gets it. when: is it on the screen now. L: its cards. to: the way there, when somebody asks for it by hand.
// A card: { at: what stays light, w, t, L: [button, second button], h: the small lines (home.js) that it makes unnecessary }.
// Saved for each person: S.toured (the start, as before) and S.tours = { you: { today: 1 } }. Off in the settings (On_('walk')): nothing comes by itself.
const Tour = (() => {
  const app = $('app'), K = Home.kit, { X, st } = K, N = () => esc(S.name), C = () => esc(S.kid?.name || ''), who_ = () => carer() ? 'carer' : kidView() ? 'kid' : 'you', calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || S.calm, mouse = matchMedia('(pointer: fine)').matches;
  let id = '', L = null, i = 0, box = null, now = [], timer = 0, by = false, after = null, acted = true, opened = '', openAt = 0, chased = false, manual = '', till = 0, back = null;
  const nameTab = k => `#tabs [data-tab="${k}"]`, full = () => window.Full?.on ? $('full').dataset.p : '', editing = () => !!window.Edit?.on, own = () => !test() && !carer(), fun = () => !carer() && !(test() && parent()), page = (t, q) => () => S.tab === t && !full() && !Menu.ghost && (!q || !!main.querySelector(q));
  const inGame = () => S.tab === 'dog' && !full() && K.E && !editing() && !K.fly && !K.stick && !K.held && !st.open && ['free', 'toys', 'care', 'good'].includes(st.step), home = () => inGame() && !K.out && (K.place === 'home' || carer()), costume = () => S.use.body?.startsWith('z-') ? DISGUISE.D[S.use.body.slice(2)]?.n.toLowerCase().replace(/ costume$/, '') : '', A = () => S.adv || {}, some = o => Object.keys(o || {}).length > 0;
  const mateBox = q => !!document.querySelector('#mates .m-box' + (q || '')), dueNow = k => S.tasks.some(t => t.kind === k && !t.mess && !t.emg && isDue(t)), late_ = () => S.tasks.some(t => !t.mess && isLate(t) && (!test() || Plan.counts(t))), urgent = () => S.tasks.some(t => t.emg && !t.done);
  const may = k => !kidView() || S.kid.rules[k] !== false;

  const LIST = {
    start: { n: 'Start', when: home, to: () => go('dog'), L: () => [
      { at: ['dog'], w: `This is ${N()}`, t: 'This is where he lives.', L: ['Show me', 'Skip'], big: 1 },
      ...(carer() ? [] : [
        { at: ['dog'], w: 'Walk', t: S.steer === 'push' ? `Push the way ${N()} should go. Let go and he stops.` : mouse ? `Drag the floor and ${N()} walks.` : `Slide one finger and ${N()} walks.`, h: ['slide'] },
        S.looks[kidView() ? 'kid' : carer() ? 'carer' : 'you'].deep ? { at: ['dog'], w: 'Look round', t: mouse ? 'Drag with the right button to turn the view. Scroll to zoom out.' : 'Turn two fingers to turn the view. Pinch to zoom out.', h: ['turn', 'look'] } : { at: ['dog'], w: 'Look round', t: mouse ? 'Scroll to zoom out.' : 'Pinch to zoom out.', h: ['look'] }]),
      { at: ['@bowl', '.hearts'], w: 'Do it for real first', t: carer() ? 'Feed him for real. Then tick it on the page Today.' : `${own() ? 'Feed your real dog first. Then fill his bowl here, and ' + N() + ' eats too.' : 'Feed him for real. Then fill his bowl here, and he feels better.'} Real jobs pay the most coins.` },
      { at: ['#mbar'], w: 'The menu', t: mouse ? 'Click a picture to open a page. Drag the menu down to come back here.' : 'Tap a picture to open a page. Swipe down to come back here.', L: ['Start'] }] },
    house: { n: 'Dog house', for: fun, when: page('things', '.cd5'), to: () => go('things'), L: () => [
      { at: ['.cd5'], w: 'How strong he is', t: 'Walk, learn and do his jobs, and his bars fill up. A full bar unlocks a prize. Tap the card for all his stats.' },
      ...(main.querySelector('.ge_5') ? [{ at: ['.ge_5'], w: 'Settings', t: may('look') ? 'Change the colours, the picture and the sound.' : 'Change the sound here.' }] : []),
      ...(main.querySelector('.ac5') ? [{ at: ['.ac5'], w: 'Achievements', t: 'Grey ones are still to find. Tap one to see how.' }] : []),
      ...(canShop() ? [{ at: ['#shopin .parts'], w: 'Shop', t: `Spend your coins here. Tap ${N()} in the card to see what he is wearing.` }] : [])] },
    today: { n: 'Today', when: page('today', 'h1'), to: () => go('today'), L: () => [
      { at: ['.line5 li.late,.line5 li.now,.line5 li.next', '.line5 li'], one: 1, w: carer() ? 'Today' : 'His day', t: 'His jobs from morning to night. Do it for real and on time, then tick it.' },
      ...(main.querySelector('.line5 [data-hold]') ? [{ at: ['.line5 li.next', '.line5 [data-hold]'], one: 1, w: 'Change a job', t: 'Hold a job to change it, or to move it up or down.' }] : []),
      ...(main.querySelector('.cd5') ? [{ at: ['.cd5'], w: 'How it’s going', t: 'The same card as at home. Your steps and jobs of today light up here.' }] : []),
      ...(main.querySelector('.wt5') ? [{ at: ['.wt5'], w: 'When you have time', t: `Small things to find out about ${N()}. A finished one goes away.` }] : [])] },
    learn: { n: 'Learn', for: () => !carer(), when: page('learn', '.cd5'), to: () => go('learn'), L: () => [
      { at: ['.cd5'], w: 'Smarts', t: `Every lesson makes ${N()} smarter. Here Smarts lights up.` },
      ...(main.querySelector('.ls5.now') ? [{ at: ['.ls5.now'], w: 'Your next lesson', t: 'It takes about 2 minutes.' }] : []),
      { at: ['.pg5'], w: 'Your progress', t: 'Each lesson wins a trophy. Swipe to see the days you learned.' }] },
    profile: { n: 'Profile', for: () => !carer(), when: page('you', '.dy_'), to: () => go('you'), L: () => [
      { at: ['.dy_3'], w: 'Your day', t: 'Steps, jobs and lessons. Tap a circle to see more.' },
      { at: ['.dy_z'], w: 'Every day', t: 'A dot for each day. A flame is a day of your streak. Tap a dot to see that day.' },
      { at: ['#f-set'], w: 'Settings', t: 'You can see every walkthrough again here.' },
      ...(main.querySelector('.em5') ? [{ at: ['.em5'], w: 'Emergency', t: 'Who to call, what to do first, and his medical history.' }] : [])] },
    week: { n: 'Your last week', for: () => own() && !kidView(), when: () => page('today', '.cd5')() && S.wd === 0 && (stat().log || []).length > 5, to: () => go('today'), L: () => [{ at: ['.cd5'], w: 'Your last week', t: 'Tap the card, then Your last week: what went well and what slipped.' }] },
    shop: { must: 1, n: 'Shop', for: () => fun() && canShop(), when: page('things', '#shopin .tiles'), to: () => { S.shelf = 'shop'; Shop.at('dog', 'hat'); go('things'); }, L: () => [
      { at: ['#shopin .tiles .tile'], off: 108, w: 'Try it on', t: `Tap a thing and ${N()} shows it. Then you can buy it.` },
      { at: ['[data-do="shop_:mine"]'], w: 'Your things', t: 'Owned shows what you have.' }] },
    routine: { n: 'Routine and vet', for: carer, when: page('guide', 'h1'), to: () => go('guide'), L: () => [
      { at: ['#main h1'], w: 'Routine', t: 'What he eats, when he goes out, and what he is used to.' },
      { at: [nameTab('sos')], w: 'Vet', t: 'If something is wrong: who to call, and what to say.' }] },
    touch: { n: `Touch him`, for: fun, when: () => home() && st.step === 'free' && S.tasks.some(t => t.done && t.paid) && !K.asleep(), to: () => go('dog'), L: () => [{ at: ['dog'], w: `Touch ${N()}`, t: `${mouse ? 'Double click' : 'Double tap'} to stroke him. Hold ${mouse ? 'the button' : 'a finger'} on him and he does a trick, a new one every day.`, h: ['pat', 'ask'] }] },
    toys: { must: 1, n: 'Toys', for: fun, when: () => inGame() && st.step === 'toys', to: () => { go('dog'); if (st.step !== 'toys') Home.ACT.basket(); }, L: () => [{ at: ['#bubble .toys button'], w: 'Throw it', t: `${mouse ? 'Drag' : 'Slide your finger'} to throw. ${N()} brings it back.`, h: ['toys', 'basket'] }] },
    out: { n: 'Outside', slow: 3600, for: fun, when: () => inGame() && K.out === 2 && K.mode === 'garden' && st.step === 'free', to: () => go('dog'), L: () => [{ at: ['dog'], w: 'Outside', t: `${S.steer === 'push' ? 'Push' : mouse ? 'Drag' : 'Slide'} to walk, as in the house. Walk back into the door to go home.`, h: ['out', 'home'] }] },
    animal: { n: 'Animals', for: fun, when: () => S.tab === 'dog' && !full() && !K.stick && mateBox(' [data-mate=snack]') && !window.Mates.now, to: () => go('dog'), L: () => [
      { at: [['#mates [data-mate=play]', '#mates [data-mate=snack]']], w: 'Meeting an animal', t: 'Play with it, or give it a snack.' },
      { at: ['#mates [data-mate=snack]'], w: 'Friends', t: `The right snack makes you friends.${window.Help ? ' Then it may need your help.' : ''}` }] },
    help: { n: 'Helping an animal', for: () => fun() && !!window.Help, when: () => S.tab === 'dog' && !full() && !K.stick && mateBox(' [data-mate=help]'), to: () => go('dog'), L: () => [{ at: ['#mates [data-mate=help]'], w: 'It needs you', t: 'Help it, and it gives you its costume.' }] },
    costume: { n: 'Costumes', for: () => fun() && !!window.Moves, when: () => inGame() && !!costume(), to: () => go('dog'), L: () => [{ at: ['dog'], w: costume() ? `Now you’re ${/^[aeiou]/.test(costume()) ? 'an' : 'a'} ${costume()}` : 'Costumes', t: `Every costume changes how ${N()} moves. Try walking.` }] },
    mood: { n: 'Animals in a bad mood', for: () => fun() && !!window.Mood, when: () => inGame() && chased && !window.Mood.on, to: () => go('dog'), L: () => [{ at: ['dog'], w: 'Give it space', t: 'Animals don’t always want company. Walk away and it calms down.' }] },
    globe: { must: 1, n: 'The whole world', for: fun, when: () => S.tab === 'map' && K.gl.on && !X.low && !window.Planet?.G?.st.fly, to: () => { go('dog'); window.Planet?.load?.(); let n = 0; const T = setInterval(() => { if (n++ > 50 || L || !['dog', 'map'].includes(S.tab)) return clearInterval(T); const G = window.Planet?.G; if (K.gl.on && G) { if (X.low) G.zoom(.9); else clearInterval(T); } else if (G && S.tab === 'dog' && !K.fly) K.zoom = .02; }, 250); }, L: () => [{ at: [], w: 'The whole world', t: `${mouse ? 'Drag to spin it. Scroll in' : 'Spin it with a finger. Zoom in'} to come down where you like.`, h: ['map', 'look'] }] },
    land: { n: 'A new land', for: () => fun() && !!window.LANDS7, when: () => K.gl.on && X.low && some(A().lands) && !K.stick && !window.Planet.G.st.fly && !window.Planet.G.at().app, L: () => [{ at: [], w: 'A new land', t: 'The dogs from here live here. Go up to one.' }] },
    flag: { n: 'The big goal', for: () => fun() && !!window.Aim?.flag(), when: () => false, to: () => go('dog'), L: () => [{ at: ['.aimb'], w: `${Aim.get().len} days`, t: `The big goal: look after ${N()} for ${Aim.get().len} days. Every good day unlocks a present.` }] },
    late: { n: 'A late job', when: () => home() && late_(), to: () => go('dog'), L: () => [{ at: ['dog'], w: `${N()} is waiting`, t: 'When a job is late, do it now and he feels better.' }] },
    toilet: { n: 'A toilet break', for: () => !carer(), when: () => home() && dueNow('toilet') && !S.brk, to: () => go('dog'), L: () => [{ at: ['dog'], w: 'A toilet break', t: `${BREAK} minutes outside. Then tick it.` }] },
    editor: { must: 1, n: 'Editor', for: () => fun() && canShop() && !!window.Edit, when: () => editing() && !X.wall && !!document.querySelector('#etray .parts'), to: () => { go('dog'); if (Edit.may()) Edit.open(); }, L: () => [
      { at: [], w: 'From above', t: mouse ? 'Click a thing to change it, then drag it. Scroll to zoom.' : 'Tap a thing to change it, then drag it. Two fingers move, turn and zoom.', h: ['edit', 'hold'] },
      { at: ['#etray .parts'], w: 'Add something', t: `Rooms, garden, paths, fence and things for inside. ${mouse ? 'Click' : 'Tap'} the tick to keep it. Under Stored is what you put away.`, h: ['rooms'] },
      { at: ['#etray .ef'], w: 'Undo and Done', t: `Undo takes back the last thing. Done takes you back to ${N()}.` }] },
    walls: { n: 'Walls', for: () => fun() && canShop() && !!window.Hang, when: () => editing() && !!X.wall, L: () => [{ at: ['[data-do="ed:wtab:photo"]', '#etray'], one: 1, w: 'Walls', t: 'Put in windows, and hang up photos of animals you met.' }] },
    move: { n: 'Moving things', for: () => fun() && canShop() && !!window.Edit, when: () => home() && S.own.some(q => /^(extra|fun|sleep|rug|bowl)-/.test(q) && !OWNED.includes(q)), to: () => go('dog'), L: () => [{ at: ['bed'], w: 'Move things', t: 'Hold a thing to move it or to build.', h: ['hold', 'edit'] }] },
    parent: { n: 'After the set-up', for: () => test() && (parent() || S.hello === 'tour'), when: () => S.hello === 'tour' && home(), L: () => [
      { at: ['dog'], w: `The dog asks, ${C()} does it`, t: `When a job is due, the dog asks for it. ${C()} does it for real, then ${Plan.get().food === 'photo' ? 'takes a photo of the food or water' : 'ticks it here'}.` },
      { at: [nameTab('you')], w: 'You can always look', t: `With your PIN, as often as you like, on ${C()}’s Profile page. You see the real jobs, and you can change anything.`, L: [`${C()}’s turn`] }] },
    area: { n: 'Parent settings', by: 'parent', for: () => test() && full() === 'parent', when: () => full() === 'parent' && test(), L: () => [
      { at: [['.fmn .br5:nth-of-type(1)', '.fmn .br5:nth-of-type(3)']], w: `How ${C()} is doing`, t: `The real jobs decide if ${C()} passes.${Plan.need().length ? ' The getting-ready tasks must be done too.' : ''}` },
      { at: ['[data-go=sched]'], w: 'Change the plan', t: 'Times, jobs and rules. Tap one to change it.' }] },
  };
  // a save from before the walkthrough was in parts: what somebody has clearly used needs no card. The new pages show theirs once
  function kept() {
    if (S.tours) return S.tours; const h = S.hint || {}, a = A(), s = stat(), old = !!(S.toured?.you || S.toured?.kid), q = !old ? {} : { ...(h.pat || h.ask || s.all > 5 ? { touch: 1 } : {}), ...(h.toys || h.basket ? { toys: 1 } : {}), ...(h.out || h.home ? { out: 1 } : {}), ...(some(a.mates) || some(a.met) ? { animal: 1 } : {}), ...(S.own.some(k => k.startsWith('body-z-')) ? { costume: 1 } : {}), ...(h.map ? { globe: 1 } : {}), ...(S.aim?.got || S.aim?.days?.length ? { flag: 1 } : {}), ...(s.all > 5 ? { late: 1 } : {}), ...(s.n?.toilet ? { toilet: 1 } : {}), ...(h.edit || h.rooms ? { editor: 1, move: 1 } : {}) };
    return S.tours = { [who_()]: q };
  }
  const mine = q => LIST[q]?.by || who_(), seen = q => q === 'start' ? !!S.toured?.[who_()] : !!kept()[mine(q)]?.[q], tell = q => { if (q === 'start') S.toured = { ...S.toured, [who_()]: 1 }; else S.tours = { ...kept(), [mine(q)]: { ...kept()[mine(q)], [q]: 1 } }; };
  const has = q => !LIST[q].for || LIST[q].for();

  // where a thing is, on squares of three pixels
  function hole(sel) {
    if (sel[0] === '@') { const k = sel.slice(1), [x, z, w_, h_] = k === 'door' ? [30, 6, 46, 62] : [...K.put_(k).slice(0, 2), 40, 34], p = K.E.at(x, z + 4, K.c), o = box.getBoundingClientRect(), q = $('room').getBoundingClientRect(); if (!p) return null; const s = v => Math.round(v / 3) * 3, X = q.left - o.left + p.x * 3, Y = q.top - o.top + p.y * 3, a = w_ * p.s * 1.5, b = h_ * p.s * 3; return { x: s(Math.max(3, X - a)), y: s(Y - b), r: s(Math.min(o.width - 3, X + a)), b: s(Y + 15) }; }
    if (Array.isArray(sel)) { const H = sel.map(hole).filter(Boolean); return H.length ? { x: Math.min(...H.map(h => h.x)), y: Math.min(...H.map(h => h.y)), r: Math.max(...H.map(h => h.r)), b: Math.max(...H.map(h => h.b)) } : null; }
    if (sel === 'dog' || sel === 'bed') { const b_ = K.put_('bed'), p = sel === 'bed' ? K.E.at(b_[0], b_[1] + 8, K.c) : K.E.at(K.d.x, K.d.z, K.c), o = box.getBoundingClientRect(), q = $('room').getBoundingClientRect(), k = 3; if (!p) return null; const s = v => Math.round(v / 3) * 3, X = q.left - o.left + p.x * k, Y = q.top - o.top + p.y * k, w = (sel === 'bed' ? 42 : 36) * p.s * k; if (sel === 'bed') return { x: s(X - w * .75), y: s(Y - w * .8), r: s(X + w * .75), b: s(Y + w * .45) }; return { x: s(X - w * .75), y: s(Y - w * 1.25), r: s(X + w * .75), b: s(Y + w * .3) }; }
    const e = [...app.querySelectorAll(sel)].find(q => !q.closest('.gmain') && q.offsetWidth); if (!e || e.closest('[hidden]') || !e.offsetWidth) return null; const q = e.getBoundingClientRect(), o = box.getBoundingClientRect(), z = q.width / e.offsetWidth || 1, m = /^#(tabs|mbar)/.test(sel) ? 0 : 6, s = v => Math.round(v / 3) * 3;
    const nav = edge(o) - 12, y1 = Math.min(q.bottom - o.top + m, /^#(tabs|mbar)/.test(sel) ? 1e5 : nav); return { x: s(Math.max(3, q.left - o.left - m)), y: s(q.top - o.top - m), r: s(Math.min(o.width - 3, q.right - o.left + m)), b: s(Math.min(y1, q.top - o.top + 330)) };
  }
  const path = h => { const { x, y, r, b } = h, a = 3; return `M${x + 3 * a} ${y}H${r - 3 * a}v${a}h${a}v${a}h${a}v${a}h${a}V${b - 3 * a}h${-a}v${a}h${-a}v${a}h${-a}v${a}H${x + 3 * a}v${-a}h${-a}v${-a}h${-a}v${-a}h${-a}V${y + 3 * a}h${a}v${-a}h${a}v${-a}h${a}Z`; };
  function paint(H) { const w = box.offsetWidth, h = box.offsetHeight, p = H.map(path).join(''); box.querySelector('.dk').setAttribute('d', `M0 0H${w}V${h}H0Z${p}`); box.querySelector('.ed').setAttribute('d', p); }
  // the light goes from the last thing to the next one
  function light(H) {
    clearInterval(timer); const from = H.map((h, n) => now[n] || { x: (h.x + h.r) / 2 - 12, r: (h.x + h.r) / 2 + 12, y: (h.y + h.b) / 2 - 12, b: (h.y + h.b) / 2 + 12 }), t0 = performance.now(); now = H; if (calm() || !H.length) return paint(H);
    const step = () => { const k = Math.min(1, (performance.now() - t0) / 260), e = 1 - (1 - k) ** 3; paint(H.map((h, n) => Object.fromEntries(['x', 'y', 'r', 'b'].map(q => [q, Math.round((from[n][q] + (h[q] - from[n][q]) * e) / 3) * 3])))); if (k === 1) clearInterval(timer); }; step(); timer = setInterval(step, 16);
  }
  // the lowest line a card may reach: the menu when it lies at the bottom, the edge of the screen when a page is open
  const edge = o => full() || editing() ? app.getBoundingClientRect().bottom - o.top - 9 : S.tab === 'dog' ? app.getBoundingClientRect().top + Menu.top() - o.top : app.getBoundingClientRect().bottom - o.top - 9;
  function place(H) {
    const c = box.querySelector('.tc'), css = getComputedStyle(box), up = parseFloat(css.getPropertyValue('--u')) || 0, h = c.offsetHeight, o = box.getBoundingClientRect(), nav = edge(o) - 18, top = full() ? (parseFloat(css.getPropertyValue('--u')) || 0) + 60 : S.tab === 'dog' || S.tab === 'map' ? $('hud').getBoundingClientRect().top - o.top || up + 60 : $('mbar').getBoundingClientRect().bottom - o.top + 6, m = H[0], tip = c.querySelector('.tip'); tip.className = 'tip'; let y;
    if (!m) y = nav - h; else if (m.b + 30 + h <= nav || m.b > nav) y = m.b > nav ? Math.max(top, m.y - h - 30) : m.b + 30; else if (m.y - h - 30 >= top) y = m.y - h - 30;
    else {   // a small phone: the card goes to the very bottom, over the menu, and the light stops where the card begins
      const low = app.getBoundingClientRect().bottom - o.top - 15 - h, all = low >= m.b + 18; y = all ? m.b + 24 : low; if (!all && low - 24 - m.y >= 54) m.b = Math.round((low - 24) / 3) * 3; else if (!all) y = Math.max(top, m.y - h - 30); if (y + h > low + h) y = low;
    }
    if (m) { tip.classList.add(y > m.y ? 'up' : 'dn'); tip.style.left = Math.max(15, Math.min(c.offsetWidth - 42, (m.x + m.r) / 2 - 12 - 13)) + 'px'; } const floor = app.getBoundingClientRect().bottom - o.top - 12 - h, roof = Math.max(6, app.getBoundingClientRect().top - o.top + 6); if (!(y <= floor)) y = floor; if (y < roof) y = roof; if (m && (m.b < roof || m.y > floor + h)) tip.className = 'tip'; c.style.top = Math.round(y) + 'px';
  }
  const lights = s => { const H = (s.at || []).map(hole).filter(Boolean); return s.one ? H.slice(0, 1) : H; };
  // a thing further down on a page comes up first, so there is room for the card
  function bring(s) {
    const r = full() ? Full.root : main; if (!full() && ['dog', 'map'].includes(S.tab)) return; const q = (s.at || []).flat().find(k => /[.#[]/.test(k) && r.querySelector(k)); if (!q) return; const e = r.querySelector(q), a = e.getBoundingClientRect(), b = r.getBoundingClientRect(); if (s.off || e.closest('.f5') && !e.classList.contains('f5') || a.top < b.top + 6 || a.bottom > b.bottom - (b.height < 480 ? 270 : 230)) r.scrollTop += a.top - b.top - (b.height < 480 ? 12 : Math.max(48, Math.min(120, (b.height - a.height) / 4))) - (s.off || 0);
  }
  function show() {
    const s = L[i]; st.open = false; bring(s); if (held) { held.y = held.R.scrollTop; held.k = ''; } for (const k of s.h || []) if (!S.hint?.[k]) S.hint = { ...S.hint, [k]: 1 };
    app.classList.toggle('tq', (s.at || []).some(k => k === 'dog' || k === 'bed')); const last = i === L.length - 1, [yes, no] = s.L || (last ? ['OK'] : ['Next', 'Skip']), c = box.querySelector('.tc'); c.classList.toggle('big_', !!s.big);
    c.innerHTML = `<div class="tip"></div><div class="paper"><div class="tw"><span class="hd_">${Home.head(S.dog, S.coat).replace(/width:(\d+)px/, (_, n) => `width:${n * 1.5}px`)}</span><div><h2 id="tour-h">${s.w}</h2><p id="tour-t">${s.t}</p></div></div>${L.length > 1 ? `<div class="segs" role="img" aria-label="${i + 1} of ${L.length}">${L.map((_, n) => `<i class="${n <= i ? 'g' : ''}"></i>`).join('')}</div>` : ''}<div class="acts">${[[yes, 'next', 1], ...(no ? [[no, 'skip', 0]] : [])].map(([l, a, y]) => `<button data-tour="${a}" class="${y ? 'yes' : 'no'}">${l}</button>`).join('')}</div></div>`;
    c.style.animation = 'none'; void c.offsetWidth; c.style.animation = ''; const H = lights(s), was = JSON.stringify(H); place(H); light(H); c.focus({ preventScroll: true });
    const at_ = i, k_ = id; setTimeout(() => { if (!L || i !== at_ || id !== k_) return; const G = lights(s); if (JSON.stringify(G) !== was) { place(G); light(G); } }, 420);   // look again when everything is still
  }
  { const q = document.createElement('style'); q.textContent = '#app.touring #note{z-index:17!important}'; document.head.append(q); }
  let held = null, watch = 0;
  const still = () => { if (!back) return; const R = back[0], s = R.style; held = { R, css: [s.overflow, s.touchAction], y: R.scrollTop }; s.setProperty('overflow', 'hidden', 'important'); s.touchAction = 'none'; void R.offsetHeight; };
  const loose = () => { clearInterval(watch); if (held) { const s = held.R.style; s.removeProperty('overflow'); s.overflow = held.css[0]; s.touchAction = held.css[1]; } held = null; };
  // ten times a second: did the page or the section move after all? Then back to it, card and light too
  function stay_() { if (!L || !held) return; const R = held.R; if (R.isConnected && Math.abs(R.scrollTop - held.y) > 1) { R.scrollTop = held.y; if (Math.abs(R.scrollTop - held.y) > 1) held.y = R.scrollTop; } const H = lights(L[i]), k = JSON.stringify(H) + box.offsetHeight; if (k === held.k) return; if (held.k) { place(H); light(H); } held.k = k; }
  function start(q = 'start', then = null, hand = false) {
    if (L || !LIST[q]) return false; const l = LIST[q].L(); if (!l.length) return false; id = q; after = then; by = hand; L = l; i = 0; now = []; const R = full() ? Full.root : main; back = !full() && ['dog', 'map'].includes(S.tab) ? null : [R, R.scrollTop]; box = document.createElement('div'); box.id = 'tour'; if (full()) box.style.zIndex = 31; else if (editing()) box.style.zIndex = 19;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'tour-h'); box.setAttribute('aria-describedby', 'tour-t'); box.innerHTML = '<svg aria-hidden="true"><path class="dk" fill-rule="evenodd"/><path class="ed"/></svg><div class="tc" tabindex="-1"></div>'; app.append(box); app.classList.add('touring'); still(); for (const e of ['touchmove', 'wheel']) box.addEventListener(e, v => { v.preventDefault(); v.stopPropagation(); }, { passive: false });
    box.addEventListener('click', e => { const b = e.target.closest('[data-tour]'); if (b) return b.dataset.tour === 'next' ? next() : end(); const o = box.getBoundingClientRect(), x = e.clientX - o.left, y = e.clientY - o.top; if (now.some(h => x > h.x && x < h.r && y > h.y && y < h.b)) next(); });
    show(); clearInterval(watch); watch = setInterval(stay_, 100); return true;
  }
  const next = () => { if (i >= L.length - 1) return end(); i++; show(); };
  function end() {
    if (!L) return; const q = id, f = after; L = null; id = ''; after = null; clearInterval(timer); loose(); box.remove(); box = null; app.classList.remove('touring', 'tq'); acted = false; if (back && back[0].isConnected) back[0].scrollTop = back[1]; back = null; if (q === 'mood') chased = false; tell(q);
    if (q === 'parent') { if (S.hello === 'tour') S.hello = S.pick ? 'pick' : 'hello'; save(); S.tab = 'dog'; return render(); } save(); if (f) return f(); if (['dog', 'map'].includes(S.tab)) Home.draw(); if (q === 'start') Room.mood();
  }
  // nothing else may be going on: no message, no pop-up, no game, no chase, nobody who has to go out at once
  const free = () => K.E && S.setup && !L && !sheet.open && !document.querySelector('dialog[open]') && $('mini').hidden && $('note').hidden && !urgent() && !(S.away && parent()) && !app.classList.contains('first') && !app.classList.contains('wait') && !Quest.P && !Quest.chase && !window.Wild?.Q && !window.Race?.asks && !window.Mood?.on && !['racing', 'dipping', 'playing'].some(c => app.classList.contains(c));
  // looked at often. acted: somebody did something since the last card, so two never follow each other. A page only explains itself while it is new on the screen: later it waits for the next time
  function check() {
    if (L || !S.setup || typeof Quest === 'undefined') return; if (window.Mood?.on) chased = true; const p = full() || (editing() ? X.wall ? 'walls' : 'edit' : S.tab === 'dog' && K.out === 2 ? 'out' : S.tab), t = performance.now(); if (p !== opened) { opened = p; openAt = t; } if (manual) { const q = manual; if (t > till) manual = ''; else if (free() && (LIST[q].when() || t - openAt > 1500 && !full() && !LIST[q].must)) { manual = ''; start(q, null, true); } return; }
    if (S.hello === 'tour') { if (free() && t - openAt > 500 && LIST.parent.when()) start('parent'); return; } if (S.hello || !On_('walk') || !acted || !free()) return;
    const isPage = !['dog', 'map', 'out'].includes(p), stay = t - openAt; if (stay < (isPage ? 550 : 900)) return; if (isPage && stay > 5000 && !(S.tab === 'things')) return;
    for (const q in LIST) if (q !== 'parent' && (q === 'start' || S.toured?.[who_()]) && !seen(q) && stay > (LIST[q].slow || 0) && has(q) && LIST[q].when()) return void start(q);
  }
  setInterval(() => { try { check(); } catch (e) { console.error(e); } }, 300);
  for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, () => { if (!L) acted = true; }, { capture: true, passive: true });
  // the first tap on the days at the top left: what they are, and then the page with them
  { const was = Home.ACT.aim; Home.ACT.aim = (...a) => { if (!L && !seen('flag') && On_('walk') && has('flag') && S.tab === 'dog' && S.toured?.[who_()] && free() && start('flag', () => was(...a))) return; was(...a); }; }

  // "Show me round": all of them by name
  Full.P.round = () => ({ html: `${Full.h1('Show me round', 'Tap one to see it again.')}${Full.rows(Object.entries(LIST).filter(([q, o]) => o.to && has(q)).map(([q, o]) => `<button class="r5" data-round="${q}"><span><b>${o.n}</b></span>${Full.GO}</button>`))}`, go: () => on('[data-round]', b => { const q = b.dataset.round; Full.close(); if (!carer() && LIST[q].when === home) Room.at('home'); LIST[q].to(); opened = ''; manual = q; till = performance.now() + 14000; }, Full.root) });
  Home.ACT.tour = () => { if (!L) Full.open('round'); };
  document.addEventListener('keydown', e => { if (!L) return; if (e.key === 'Escape') { e.preventDefault(); end(); } else if (e.key === 'Enter' && !document.activeElement?.dataset.tour) { e.preventDefault(); next(); } else if (e.key === 'Tab') { const B = [...box.querySelectorAll('button')], n = B.indexOf(document.activeElement); e.preventDefault(); B[(n < 0 ? 0 : n + (e.shiftKey ? B.length - 1 : 1)) % B.length].focus(); } e.stopPropagation(); }, true);
  addEventListener('resize', () => { if (L) { const H = lights(L[i]); place(H); now = H; paint(H); } });
  return { parent: () => { S.hello = 'tour'; if (S.tab !== 'dog') go('dog'); else render(); }, LIST, seen, start, end, next, check, get on() { return !!L; }, get id() { return id; }, get step() { return L ? i : -1; } };
})();
