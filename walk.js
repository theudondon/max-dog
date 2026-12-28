// Walking for real: it opens the map part by part, and it measures your rooms.
// The phone feels steps (motion) and which way it points (compass). From those two we know how far you went and which way from home. No location is asked for or kept.
// Saved: S.trip = { part: [steps walked in each of the eight directions], all }, S.house = [{ k: kind of room, w, d in metres }]
const Walk = window.Walk = (() => {
  const K = Home.kit, { X, st, el } = K, ACT = Home.ACT, NEED = 120, STEP = .7, MAX = 12, first = () => [{ k: 'living', w: 3, d: 3 }, { k: 'bath', w: 2, d: 2, x: -255, z: 0 }, { k: 'kitchen', w: 2.5, d: 3, x: 102, z: 0 }, { k: 'bed', w: 3, d: 2.5, x: -93.5, z: 195.5 }], N = () => esc(S.name);
  const KINDS_ = { living: 'Living room', kitchen: 'Kitchen', bed: 'Bedroom', bath: 'Bathroom', study: 'Office', hall: 'Hall' }, trip = () => S.trip ||= { part: Array(8).fill(0), all: 0 }, home = () => S.house || first();
  const nameAt = p => Object.values(Quest.places).find(q => q.p === p).n, left = p => Math.max(0, NEED - trip().part[p]), num = v => String(v), m_ = v => `${Math.round(v * 2) / 2} m`;
  let T = null, R = null, key = '', msg = null;

  /* ---------- feeling steps ---------- */
  const F = { on: false, ok: false, sure: 4, head: null, rel: null, f: null }; let g = 9.8, s = 0, hi = false, last = 0, run = 0;
  const step = (n = 1) => { for (let i = 0; i < n; i++) F.f && F.f(); };
  function motion(e) {
    const a = e.accelerationIncludingGravity; if (!a || a.x === null || a.x === undefined) return; F.ok = true; const v = Math.hypot(a.x, a.y, a.z), now = performance.now(); g += (v - g) * .05; s += (v - g - s) * .4;
    if (!hi && s > 1 && now - last > 290) { hi = true; run = now - last < 1500 ? run + 1 : 1; last = now; if (run === F.sure) step(F.sure); else if (run > F.sure) step(); } else if (hi && s < .15) hi = false;
  }
  function turned(e) { if (typeof e.webkitCompassHeading === 'number' && e.webkitCompassHeading >= 0) F.head = e.webkitCompassHeading; else if (e.type === 'deviceorientationabsolute' && e.alpha !== null) F.head = 360 - e.alpha; if (e.alpha !== null && e.alpha !== undefined) F.rel = 360 - e.alpha; }
  // on a private claude.ai link the page itself must ask first, and a yes loads it again. So we remember what you were doing (AGAIN)
  const AGAIN = 'dog-walk-again', link = !!window.claude?.use; let perm, may; const asked = link ? claude.use('permissions').then(async p => { perm = p; may = p ? await p.state('motion') : 'unavailable'; }).catch(() => { may = 'unavailable'; }) : null;
  async function allow() {
    const late = !may; if (late) await Promise.race([asked, new Promise(ok => setTimeout(ok, 3000))]); if (may === 'granted') return late ? 'again' : null; if (!perm || may === 'unavailable') return 'app'; if (may === 'denied') return 'denied';
    save(); try { localStorage.setItem(AGAIN, JSON.stringify({ job: T?.job, room: R ? R.i : null, t: Date.now() })); } catch {} try { await perm.request(['motion']); may = await perm.state('motion'); } catch { may = 'denied'; }
    await new Promise(ok => setTimeout(ok, may === 'granted' ? 1500 : 0)); try { localStorage.removeItem(AGAIN); } catch {} return may === 'granted' ? 'again' : may === 'unavailable' ? 'app' : 'denied';
  }
  // must be called from a tap: an iPhone asks first. Gives back 'yes', 'no' (this screen cannot feel steps) or 'denied'
  async function feel(f, sure) {
    F.f = f; F.sure = sure; run = 0; if (!isSecureContext || typeof DeviceMotionEvent === 'undefined') return 'no'; if (link && may !== 'granted') { const a = await allow(); if (a) return a; }
    try { const L = [DeviceMotionEvent, window.DeviceOrientationEvent].filter(q => q && q.requestPermission).map(q => q.requestPermission()); if ((await Promise.all(L)).some(q => q !== 'granted')) return 'denied'; } catch { return 'denied'; }
    if (!F.on) { F.on = true; addEventListener('devicemotion', motion); addEventListener('deviceorientation', turned); addEventListener('deviceorientationabsolute', turned); }
    for (let i = 0; i < 12 && !F.ok; i++) await new Promise(ok => setTimeout(ok, 100)); try { awake = await navigator.wakeLock?.request('screen'); } catch {} return F.ok ? 'yes' : 'no';
  }
  let awake = null; const rest_ = () => { F.f = null; if (F.on) { F.on = false; removeEventListener('devicemotion', motion); removeEventListener('deviceorientation', turned); removeEventListener('deviceorientationabsolute', turned); } try { awake?.release(); } catch {} awake = null; };
  document.addEventListener('visibilitychange', async () => { if (!document.hidden && F.on) try { awake = await navigator.wakeLock?.request('screen'); } catch {} });

  /* ---------- a walk ---------- */
  const job = () => S.tasks.filter(q => q.kind === 'walk' && !q.done && mine(q) && S.t >= q.at - 30).sort((a, b) => a.at - b.at)[0];
  ACT.walk = id => { if (T || R || !S.setup || K.busy === 'pour' || K.mode === 'follow' || S.away && parent()) return; if (K.asleep()) { go('dog'); return K.say(`${N()} is asleep`, 1800); } if (sheet.open) sheet.close(); Quest.menu = null; K.stop(); T = { ph: 'ask', n: 0, x: 0, z: 0, new: [], job: id || job()?.id, dir: 0, more: 0 }; Object.assign(st, { step: 'trip', open: false, words: null, spot: null }); X.map = true; if (S.tab !== 'dog') go('dog'); K.draw(); };
  function walked() {
    if (!T || T.ph !== 'go') return; const h = (T.real ? F.head ?? F.rel ?? 0 : T.dir * 45) * Math.PI / 180, t = trip(); T.n++; T.x += Math.sin(h) * STEP; T.z -= Math.cos(h) * STEP;
    // the first steps count for the way you look, later on it is where you are, seen from home
    const p = Math.round((Math.hypot(T.x, T.z) < 12 ? h : Math.atan2(T.x, -T.z)) / (Math.PI / 4) + 8) % 8; T.p = p; t.part[p]++; t.all++;
    if (t.part[p] === NEED) { T.new.push(p); T.shout = K.t + 5; [523, 659, 784, 1047].forEach((q, i) => setTimeout(() => MiniGames.api.beep(q, .12), i * 90)); if (navigator.vibrate) navigator.vibrate([60, 60, 60]); } if (T.n % 20 === 0) save(); if (T.n % 5 === 0 || t.part[p] === NEED) K.draw(); K.dirty();
  }
  // Max on the map: on the way from home you walk
  const spot = () => { const l = Math.hypot(T.x, T.z), a = l < .1 ? T.dir * Math.PI / 4 : Math.atan2(T.x, -T.z), far = l < .1 ? 0 : Math.min(1650, 800 + l * 4.2); return [Math.max(-1780, Math.min(1780, Math.sin(a) * far)), Math.max(-1740, Math.min(1740, 90 - Math.cos(a) * far))]; };
  const plan = () => { const q = T.job && S.tasks.find(k => k.id === T.job); return q && !q.done ? q : null; }, goalN = () => (plan()?.plan || 0) * 100;
  ACT.trip = async (k, v) => {
    if (!T) return;
    if (k === 'start') { const a = await feel(walked, 4); if (!T) return rest_(); if (a === 'again') { T.again = 1; return K.draw(); } T.real = a === 'yes'; T.no = a; T.ph = 'go'; T.t0 = Date.now(); if (!T.real) rest_(); }
    else if (k === 'dir') { T.dir = Number(v); T.more += 20; } else if (k === 'skip') { T.more = 0; const n = Math.max(0, goalN() - T.n); for (let i = 0; i < n; i++) walked(); }
    else if (k === 'end') { T.more = 0; T.ph = 'done'; rest_(); save(); } else if (k === 'on') { T.ph = 'go'; if (T.real) await feel(walked, 4); }
    else if (k === 'close') return close_(); K.draw();
  };
  function close_() {
    const w = T, q = plan(), all = goalN(), min = Math.round(w.n / 100); T = null; X.map = false; rest_(); st.step = 'free'; save(); K.draw(); if (!w.n) return;
    if (q && w.n >= all * .8) return finish(q, { note: `${w.n} steps`, min: Math.max(1, min), steps: w.n }); const s = stat(); s.min += min; s.free = { min: (s.free?.min || 0) + min, steps: (s.free?.steps || 0) + w.n }; save(); K.change({ walk: Math.min(4, 1 + Math.floor(w.n / 400)) }, 'walk');
  }
  const WAYS = ['Up', 'Up right', 'Right', 'Down right', 'Down', 'Down left', 'Left', 'Up left'];
  function tripTalk() {
    const q = plan(), all = goalN(); if (T.ph === 'ask') return { w: T.again ? 'Ready. Tap Start' : q ? `Walk ${N()} for ${q.plan} minutes` : 'Go for a walk', small: `Stay on the pavement and look up, not at the phone.${kidView() ? ' Take a grown-up with you' : ''}`, L: [['Start', 'trip:start', 1], ['Not now', 'trip:close']] };
    if (T.ph === 'done') { const enough = !q || T.n >= all * .8, nw = T.new.map(nameAt); return { w: !enough ? `${T.n} of ${all} steps` : T.n ? `${T.n} steps. Well done!` : 'No steps yet', small: nw.length ? `New on the map: ${nw.join(', ').toLowerCase()}` : T.p !== undefined && left(T.p) ? `${left(T.p)} more that way and the ${nameAt(T.p).toLowerCase()} opens` : '', L: enough ? [['Done', 'trip:close', 1]] : [['Keep walking', 'trip:on', 1], ['Stop here', 'trip:close']] }; }
    const line = T.shout > K.t ? `The ${nameAt(T.new.at(-1)).toLowerCase()} is open!` : T.p === undefined ? T.real ? 'Hold the phone the way you walk. Touch the screen now and then so it stays on' : '' : left(T.p) ? `${left(T.p)} more steps open the ${nameAt(T.p).toLowerCase()}` : `You are at the ${nameAt(T.p).toLowerCase()}`, w = q ? `${T.n} of ${all} steps` : `${T.n} steps`;
    if (T.real) return { w, small: line, L: [['End the walk', 'trip:end', 1]] };
    return { w, small: line || (T.no === 'app' ? 'Open the link in Safari to count your steps. Or tap the way you want to go' : T.no === 'denied' ? 'The phone may not feel your steps. Tap the way you want to go' : 'This screen can’t feel steps. Tap the way you want to go'), toys: `<span class="dirs">${[7, 0, 1, 6, -1, 2, 5, 4, 3].map(i => i < 0 ? `<i class="me">${K.tag('m-home', {}, 2)}</i>` : `<button data-do="trip:dir:${i}" aria-label="${WAYS[i]}, 20 steps"><i style="transform:rotate(${i * 45 + 180}deg)">${K.tag('here', {}, 2)}</i></button>`).join('')}</span>`, L: [['End the walk', 'trip:end', 1], ...(q && T.n < all ? [['Skip', 'trip:skip']] : [])] };
  }

  /* ---------- a room: from corner to corner ---------- */
  ACT.house = () => { if (T || R) return; if (K.asleep() || K.mode === 'follow') return; Quest.menu = null; if (S.tab !== 'house') go('house'); };
  ACT.measure = i => { R = { i: Number(i), ph: 'ask', n: 0, L: [] }; Object.assign(st, { step: 'room', open: false, words: null, spot: null }); go('dog'); K.draw(); };
  const wall = () => { if (R && R.ph === 'go') { R.n++; const h = (R.real ? F.head ?? F.rel ?? 0 : R.L.length * 90) * Math.PI / 180; R.x += Math.sin(h); R.y += Math.cos(h); MiniGames.api.beep(420, .03, 'sine', .03); K.draw(); } };
  const newWall = () => Object.assign(R, { n: 0, x: 0, y: 0 });
  // how wide and how long: every wall is turned so that the first one runs across, then we take the furthest points
  function size_() { const L = R.L.filter(q => q.n), a = Math.atan2(L[0].y, L[0].x), P = [[0, 0]]; for (const q of L) { const l = Math.hypot(q.x, q.y) || 1, t = Math.atan2(q.y, q.x) - a, [x, y] = P.at(-1), r = Math.round(t / (Math.PI / 2)) * Math.PI / 2; P.push([x + Math.cos(r) * q.n * .6, y + Math.sin(r) * q.n * .6]); } const ext = k => Math.max(...P.map(p => p[k])) - Math.min(...P.map(p => p[k])), fit = v => Math.max(2, Math.min(9, Math.round((v + .4) * 2) / 2)); R.w = fit(ext(0)); R.d = ext(1) > .5 ? fit(ext(1)) : home()[R.i].d; }
  ACT.room = async k => {
    if (!R) return;
    if (k === 'start') { R.L = []; newWall(); const a = await feel(wall, 1); if (!R) return rest_(); if (a === 'again') { R.again = 1; return K.draw(); } R.no = a; R.real = a === 'yes'; R.ph = 'go'; if (!R.real) rest_(); } else if (k === 'step') wall();
    else if (k === 'corner' || k === 'end') { if (R.n) { R.L.push({ n: R.n, x: R.x, y: R.y }); MiniGames.api.snd.tap(); } newWall(); if (R.L.length && (k === 'end' || R.L.length === 4)) { size_(); R.ph = 'done'; rest_(); MiniGames.api.snd.good(); } else if (k === 'end') { R.ph = 'ask'; rest_(); } }
    else if (k === 'save') { const L = home().map(q => ({ ...q })); Object.assign(L[R.i], { w: R.w, d: R.d }); fit_(L, R.i); return leave(); } else if (k === 'stop') return leave(); K.draw();
  };
  const leave = () => { R = null; rest_(); st.step = 'free'; go('house'); };
  function roomTalk() {
    const n = R.L.length + 1; if (R.ph === 'ask') return { w: R.again ? 'Ready. Tap Start' : `Measure the ${KINDS_[home()[R.i].k].toLowerCase()}`, small: 'Stand in a corner. Walk along each wall and tap in every corner', L: [['Start', 'room:start', 1], ['Not now', 'room:stop']] };
    if (R.ph === 'done') return { w: `${num(R.w)} by ${num(R.d)} metres`, small: 'You can change it any time', L: [['Save it', 'room:save', 1], ['Again', 'room:start']] };
    return { w: `Wall ${n}: ${R.n} ${R.n === 1 ? 'step' : 'steps'}`, small: R.real ? 'Point the phone along the wall while you walk' : R.no === 'app' ? 'Open the link in Safari to count your steps. Or tap Step for each one' : 'This screen can’t feel steps. Tap Step for each one', L: [...(R.real ? [] : [['Step', 'room:step', 1]]), ['Corner', 'room:corner', R.real ? 1 : 0], ...(R.L.length ? [['End', 'room:end']] : [])] };
  }
  // take the new house. Is it too big for the garden, then the room gets smaller until it fits
  function fit_(L, i) { msg = null; while (!World3.build(L)) { const q = L[i]; msg = 'That is as big as the garden allows'; if (q.w <= 2 && q.d <= 2) { World3.build(home()); return false; } if (q.w >= q.d) q.w -= .5; else q.d -= .5; } S.house = L; key = ''; tidy(); save(); return true; }
  // things that would stand in a wall now go back to their own place
  function tidy() { if (S.put) for (const k of Object.keys(S.put)) { const [x, z] = S.put[k], q = STAND[k]; if (k === 'rug') { if (!World3.inside(x, z)) delete S.put[k]; continue; } if (!q || !World3.rooms.some(o => x > o.x1 + q[2] && x < o.x2 - q[2] && z > o.z1 + q[3] && z < o.z2 - q[3])) delete S.put[k]; } if (!K.out && !K.roomFree(K.d.x, K.d.z)) { K.now = 0; K.stop(); K.rest(); } }
  ACT.rm = (k, i, v) => { const L = home().map(q => ({ ...q })); i = Number(i); if (k === 'add') { if (L.length >= MAX) return; L.push({ k: v, w: 3, d: 3 }); if (!fit_(L, L.length - 1)) msg = 'There is no space left in the garden'; } else if (k === 'cut') { L.splice(i, 1); fit_(L, 0); } else { L[i][k] = Math.max(2, Math.min(9, L[i][k] + Number(v))); fit_(L, i); } render(); K.dirty(); };
  function housePage() {
    const L = home(), count = (i, k, t) => `<div class="count sm"><span>${t}</span><button data-do="rm:${k}:${i}:-.5" aria-label="${t}, smaller"${L[i][k] <= 2 ? ' disabled' : ''}>−</button><b>${m_(L[i][k])}</b><button data-do="rm:${k}:${i}:.5" aria-label="${t}, bigger"${L[i][k] >= 9 ? ' disabled' : ''}>+</button></div>`;
    main.innerHTML = `<div class="pad"><h2>Your house</h2><p class="mut">${msg ? msg : 'Make it like your real one. The garden has room for more.'}</p>${L.map((q, i) => `<div class="card rm"><h3>${KINDS_[q.k]}</h3>${count(i, 'w', 'Wide')}${count(i, 'd', 'Long')}<div class="pair">${i ? `<button class="two" data-do="rm:cut:${i}">Take away</button>` : ''}</div></div>`).join('')}${L.length < MAX ? `<h3>Add a room</h3><div class="adds">${Object.entries(KINDS_).map(([k, n]) => `<button class="two" data-do="rm:add:0:${k}">${n}</button>`).join('')}</div>` : ''}</div>`;
  }
  ACT.openall = () => { S.openAll = S.openAll ? 0 : 1; save(); render(); };
  TABS.house = [null, 0, 0, 'House', housePage];

  /* ---------- what quest.js asks every moment ---------- */
  function cam(want) {
    const yaw = 2 * Math.PI * Math.round(K.c.yaw / (2 * Math.PI)), u = K.U; if (T) { const [top, low] = Page.area(), h = (low - top) / 3; return { x: 0, z: 10, yaw, k: 1, q: 0, m: Math.min(K.W / 3560, h / 3500), row: u + Math.round((top + low) / 6) }; }
    if (R || S.tab === 'house') { const L = World3.rooms, one = R && L[R.i] ? [L[R.i]] : L, x1 = Math.min(...one.map(q => q.x1)), x2 = Math.max(...one.map(q => q.x2)), z2 = Math.max(...one.map(q => q.z2)), [top, low] = Page.area(), z1 = Math.min(...one.map(q => q.z1)); return { x: (x1 + x2) / 2, z: (z1 + z2) / 2, yaw, k: 1, q: 0, m: Math.min(1, K.W / (x2 - x1 + 50), (low - top) / 3 / (z2 - z1 + 40)), row: u + Math.round((top + low) / 6) }; }
    return null;
  }
  // the map hides the parts he has not been to yet, also when they are open
  const opened = p => true, seen_ = p => { const k = Object.keys(Quest.places).find(q => Quest.places[q].p === p); return !!S.adv?.seen?.[k]; };
  // round 17: the house starts with four rooms. Who had only the one first room, never changed, gets them too, once. A house that was already changed stays, and the rooms that are missing are free
  const sync = () => { if (!S.four && S.setup) { S.four = 1; const L = S.house; if (L && L.length === 1 && L[0].w === 3 && L[0].d === 3 && !L[0].g) S.house = L[0].c ? first().map((q, i) => i ? q : { ...q, c: L[0].c }) : null; else if (L) { const n = ['bath', 'kitchen', 'bed'].filter(k => !L.some(q => q.k === k)).length; if (n) S.stock = { ...S.stock, room: (S.stock?.room || 0) + n }; } } const hide = X.map && !T && !K.gl.on, n = JSON.stringify([S.house || 0, trip().part.map((q, p) => opened(p) && (!hide || seen_(p)) ? 1 : 0), S.fence || 0, S.paths || 0, S.pools || 0, hide ? 1 : 0]); if (n === key) return false; key = n; World3.show(trip().part.map((q, p) => opened(p) && (!hide || seen_(p))), hide ? 1 : 0); World3.fence(S.fence); World3.yardLand(S.paths, S.pools); if (!World3.build(home())) { S.house = null; World3.build(first()); } return true; };
  function tick(dt) {
    let busy = sync(); const p = !!R || S.tab === 'house'; if (p !== !!X.plan) { X.plan = p; busy = true; if (!p) msg = null; }
    if (T) { if (st.step !== 'trip') st.step = 'trip'; if (T.more > 0 && T.ph === 'go') { T.wait = (T.wait || 0) + dt * 26; while (T.wait >= 1 && T.more > 0) { T.wait--; T.more--; walked(); } busy = true; } if (T.shout && K.t > T.shout) { T.shout = 0; K.draw(); } } if (R && st.step !== 'room') st.step = 'room'; return busy;
  }
  // the page was loaded again after the yes: back to where you were
  try { const a = JSON.parse(localStorage.getItem(AGAIN)); localStorage.removeItem(AGAIN); if (a && Date.now() - a.t < 12e4) Home.ready.then(() => Promise.race([asked, new Promise(ok => setTimeout(ok, 4000))])).then(() => setTimeout(() => { if (a.room !== null && home()[a.room]) { ACT.measure(a.room); R.again = 1; } else { ACT.walk(a.job); if (T) T.again = 1; } K.draw(); }, 400)); } catch {}
  return { NEED, left, cam, tick, sync, opened, kinds: KINDS_, home, tidy, MAX, spot, talk: () => S.tab !== 'dog' ? null : T ? tripTalk() : R ? roomTalk() : null, get on() { return !!T; }, get room() { return !!R; }, get T() { return T; }, get R() { return R; }, feel: F, motion, reset: () => { T = R = null; X.map = X.plan = false; rest_(); key = ''; } };
})();

// the wifi version: no real walks
Home.ACT.walk = () => { Home.say('Zoom out with two fingers, all the way. Then the map opens.'); };
