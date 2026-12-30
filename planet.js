// The planet (round 30): the same world from further away, as a real ball. globe.js draws it (built in ~/dog-app/globe, copied here, never edited here). This file joins it to the game.
// Close to home the app draws everything itself. Two fingers together, until a step is .6 points of the screen (c.m .2): then the planet stands in front, at the same spot, size and angle, and the fingers go on without lifting.
// Two fingers apart over one of the app's nine places (.75 points a step): the app is back, and Max stands where he walked to. Everywhere else the planet goes on by itself, all the way down, and Max walks on it.
// While it is in front S.tab is 'map'. X.low: you are near the ground, so no card with the places. It is loaded late (5.9 MB), when the game stands still. Until then, and without WebGL2, the old map of quest.js is there.
const Planet = window.Planet = (() => {
  const K = Home.kit, { X, st, el, gl } = K, ACT = Home.ACT, OUT = .2, IN = .75, V_ = (document.currentScript?.src.match(/\?v=\d+/) || [''])[0], DEG = 180 / Math.PI, PL = Quest.places, clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  // what only the planet has. They have a name, but they do not count as places to find
  const MORE = { mountains: 'Mountains', snow: 'Snow', beach: 'Beach', islands: 'Islands', rocks: 'Red rocks', desert: 'Desert', jungle: 'Rainforest', rapa: 'Rapa Nui', savanna: 'Savanna', hills: 'Snow village', ...window.Plane?.names };
  let G = null, cv = null, state = '', fed = '', fedAt = 0, seas = '', suitNow = '', toneNow = '', mistNow = '', from = null, aim = null, tilted = false, blocked = null, quiet = null, idle = 0, spun = 0, names = null, slope = null, count = 0;
  const can = () => !!Home.fine && !!VOX.at.oak && state !== 'no';
  const app = () => el('app'), top_ = () => Math.max(0, -el('stage').offsetTop);

  /* ---------- loading, late ---------- */
  const script = () => window.PexelGlobe ? Promise.resolve() : new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'globe.js' + V_; s.onload = ok; s.onerror = () => { s.remove(); no(new Error('globe.js did not come')); }; document.head.append(s); });
  async function load() {
    if (G || state || !can()) return; state = 'load';
    try {
      await script(); const q = document.createElement('canvas'); q.id = 'planet'; q.setAttribute('role', 'img'); q.setAttribute('aria-label', 'The whole world. Slide a finger to walk or to turn it, two fingers to come nearer'); el('stage').append(q); cv = q; seas = Season.now();
      q.addEventListener('webglcontextlost', () => { if (cv === q) { drop(); state = ''; idle = 0; } });
      const g = await PexelGlobe.start(q, { ...window.Lands?.opt, asleep: true, shift: 0, glide: 2.1, blocks: () => ({ ...VOX.give(), ...New.give() }), tricks: () => known(), pal: colours(), drop: /^(boat|sail|cow|sheep|goat)$/, near: () => Herd.things(), onNear: a => Herd.visited(a), onStep: (dt, going, v, free) => Sea.step(dt, going, v, free), extra: () => ({ ...window.Ships?.kinds(), ...window.Plane?.kinds(), ...window.Sub?.kinds() }), late: all => window.Wreck?.kinds(all), stand: window.Plane?.still, free: window.Plane?.free, wall: window.Plane?.wall, seen: () => ({ top: top_() + (window.Race?.low ? Math.round(app().clientHeight * .13) : 0), h: app().clientHeight }), onFrame, onTap, onMove, onTouch: () => { aim = null; } });
      if (cv !== q) return g.stop(); G = g; Sea.join(g); G.sleep(true); feed(); listen(q); state = 'on'; gl.ready = true; K.dirty();
    } catch (e) { console.warn('Planet: ' + e.message); drop(); state = ++count > 2 ? 'no' : ''; idle = -20; }
  }
  function drop() { if (gl.on) shut(); gl.ready = false; try { G?.stop(); } catch {} G = null; cv?.remove(); cv = null; fed = suitNow = toneNow = mistNow = ''; slope = null; }

  /* ---------- what it needs from the app ---------- */
  // the ground, the houses, the fences, the things. Again when something outside is different
  const sig = () => JSON.stringify([S.house, S.fence, S.paths, S.pools, S.land, S.yard, S.yardT, S.gone, S.paint, S.look && [S.look.roof, S.look.out], window.HomeLook?.now(), HUES.slice(8).join(), S.use?.deco, Season.now(), S.adv?.open, Object.keys(S.adv?.done || {}).filter(k => k.startsWith('dig-'))]);
  function feed() {
    const k = sig(); if (k === fed || !G) return; fed = k; World3.LOOK.out = Craft.out(); World3.LOOK.style = window.HomeLook?.now() || ''; World3.LOOK.roof = S.paint?.roof || 'red'; const [px, sw] = K.sheet, g = scenery({ out: 2, all: 1, wide: 1, solid: 1, holed: 0, yaw: 0, gate: S.adv?.open ? 1 : 0 });
    G.app({ px, sw, R: ATLAS.r, paint: paintOf(S.use), walls: HUES.map(q => PAINT.wall[q]), map: window.Craft ? Craft.plainMap(g.map) : g.map, things: g.things.map(t => { const n = VOX.name(t) || New.name(t); return { n, pic: t.n, x: t.x, z: t.z, y: t.y || 0, low: t.low || 0, grow: t.grow || 1, a: n && VOX.at[n] ? VOX.turn(n, t) : n && New.name(t) ? t.a || 0 : 0 }; }), faces: g.faces.map(f => ({ n: f.n, o: f.o, u: f.u, v: f.v, rep: f.rep, su: f.su, sv: f.sv, dim: f.dim, thing: f.thing, tri: f.tri, two: f.two, hue: f.hue, top: f.top })) });
  }
  // the grass of now: four colours out of the app's own picture of it, dark to light. In summer the planet has its own
  function colours() {
    if (Season.now().split('|')[0] === 'summer') return undefined; const [px, sw] = K.sheet, hex = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');
    const four = n => { const r = ATLAS.r[n]; if (!r) return null; const L = []; for (let y = 0; y < r[3]; y++) for (let x = 0; x < r[2]; x++) { const i = ((r[1] + y) * sw + r[0] + x) * 4; if (px[i + 3] && px[i + 1] !== 254) L.push([px[i], px[i + 1], px[i + 2]]); } L.sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]); const at = (a, b) => { const q = L.slice(L.length * a | 0, Math.max(1, L.length * b | 0)); return hex([0, 1, 2].map(i => q.reduce((s, c) => s + c[i], 0) / q.length)); }; return L.length ? [at(.3, .7), at(.6, .9), at(.05, .35), at(.9, 1)] : null; };
    const g = four('g-grass') || four('lawn'), l = four('lawn') || g, w = four('g-forest') || g; if (!g) return undefined;
    // the meadow and the fields of the farm: there is no picture of those in the app. Their own summer colours, so far on the way to the grass of now that the rows still show
    const to = (L, f) => L.map((c, i) => hex([1, 3, 5].map(j => parseInt(c.slice(j, j + 2), 16) * (1 - f) + parseInt(g[i].slice(j, j + 2), 16) * f))), snow = Season.now().startsWith('winter'), crop = ['#5f9a45', '#74ad51', '#4f873a', '#93c462'], corn = ['#e6bf52', '#f0cf6c', '#d3a840', '#c2953a'], earth = ['#a87248', '#b98256', '#915f3b', '#7e5033'], dry = ['#c5b35c', '#d2c16b', '#b3a24f', '#e0d284'];
    return { grass: g, hill: g, lawn: l, wood: w, flower: snow ? g : [g[0], g[1], g[2], '#c98a3c'], crop: to(crop, snow ? .82 : .6), corn: to(corn, snow ? .72 : 0), furrow: to(earth, snow ? .6 : 0), dry: to(dry, snow ? .9 : .3) };
  }
  // Max as he is now: his breed, his coat, his clothes
  function suit() {
    const k = K.E?.pics || ''; if (!G || !G.dogs || k === suitNow) return; suitNow = k; const o = {};
    for (const p of ['stand', 'walk1', 'walk2', 'sit', 'jump', 'bow', 'thirsty', 'hungry', 'eat', 'sleep', 'lift', 'sock', 'sock1', 'sock2', 'snork', ...(window.Moves?.POSES || [])]) for (const v of ['front', 'front3', 'side', 'back3', 'back']) { const n = `w-${p}-${v}`; if (!ATLAS.r[n]) continue; const q = K.sprite(n), i = q.getContext('2d').getImageData(0, 0, q.width, q.height); o[`${p}-${v}`] = { w: q.width, h: q.height, d: new Uint8Array(i.data.buffer), mid: ATLAS.mid[n] }; } G.dogs(o);
  }
  // night, and the looks with few colours: the same sums as in engine.js (colours), for every colour there is
  function tones() {
    const [to_, night_] = K.tone, k = JSON.stringify([to_, night_]); if (!G || !G.tone || k === toneNow) return; toneNow = k; if (!to_ && !(night_ === true)) return G.tone(null, null);
    const to = to_ && to_.map(h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))), m = to ? to.length - 1 : 0, few = m === 1, dusk = night_ === 'dusk', night = night_ === true, low = dusk && to && to.map((q, i) => q.map(v => Math.round(v * [1, .8, .72, .8][i])));
    const one = star => { const o = new Uint8Array(131072); for (let i = 0; i < 32768; i++) {
      let v = [i & 31, i >> 5 & 31, i >> 10].map(q => q * 255 / 31); const lum = c => (c[0] * .3 + c[1] * .59 + c[2] * .11) / 255;
      if (night) { const l = lum(v) * 255, a = star ? [214, 204, 214] : [106, 124, 180], z = star ? [16, 18, 34] : [17, 21, 43], f = star ? .72 : .45; v = v.map((q, j) => clamp(Math.pow((q * f + l * (1 - f)) / 255, star ? 1.05 : 1.12) * a[j] + z[j], 0, 255)); }
      if (to) { const l0 = clamp(lum(v), 0, 1), q = clamp((l0 - .16) * 1.5, 0, 1), h = few ? .22 : .36, l = dusk ? star ? clamp(l0 * 1.25 + .06, 0, 1) : clamp((l0 - .1) * 1.06 + .1, 0, 1) : star ? few ? clamp((l0 - .47) * 3 + .5, 0, 1) : clamp((l0 - .4) * 1.5 + .42, 0, 1) : night ? clamp(l0 * (few ? .9 : .62), 0, 1) : h + q * (1.16 - h); v = (low && !star ? low : to)[Math.min(m, Math.round(Math.pow(Math.min(1, l), .92) * m))]; }
      o[i * 4] = v[0]; o[i * 4 + 1] = v[1]; o[i * 4 + 2] = v[2]; o[i * 4 + 3] = 255; } return o; };
    G.tone(one(0), one(1), few ? .55 : to ? .2 : 0, night, to ? to[m] : null);   // night: windows and lanterns shine, as in engine.js (GLOW), in a look with few colours in its lightest one. Not at dusk
  }
  // places nobody has been to yet lie under mist
  function mist(now) { const o = {}; for (const k in PL) if (!Quest.seen(k)) o[k] = 1; const n = JSON.stringify(o); if (n === mistNow && !now) return; mistNow = n; G.mist(o, !!now); }

  /* ---------- the planet takes over ---------- */
  // called by X.openMap (quest.js), which has already asked if it may
  X.far = () => {
    if (!G || gl.on || !can()) return; const old = S.tab === 'map', v = gl.view(), L = gl.fingers(); feed(); suit(); tones(); mist(1); measure();
    from = { in_: K.out !== 2, x: v.x, z: v.z }; aim = null; tilted = false; blocked = null; spun = 0; idle = 0; gl.go(); X.low = !old; clearTimeout(quiet); G.sleep(true);
    G.look({ x: v.x, z: v.z, yaw: v.yaw, scale: v.m * 3, k: v.k }); Herd.leave(); Sea.come(); if (old) { G.fly('planet', true); G.st.keepUp = true; } G.sleep(false); if (L.length) G.take(L); cv.classList.add('on'); layer(1);
  };
  // the game stands in front again. p: where Max is now, or nothing: where he was
  function near(p, v, L) { window.Plane?.leave(); window.Sub?.leave(); const sat = Sea.leave(); layer(0); X.low = false; aim = null; blocked = null; gl.back(p, v); if (sat && p && !p.room && World3.water(p.x, p.z)) Boat.take(p.x, p.z); if (G) { for (const q of G.held()) G.finger('cancel', ...q); G.sleep(true); } cv?.classList.remove('on'); el('names').hidden = true; names = null; if (S.tab === 'map') go('dog'); else K.draw(); window.Walk?.sync(); if (L?.length) gl.seize(L); }
  // something else began (a page, a walk, Edit): straight back to where he was
  const shut = () => near(null, { m: 1 });
  X.leave = () => { if (gl.on && S.tab !== 'map') shut(); };   // app.js go(): a full page stops the clock of the game, so tick would not see it
  const layer = on => { const n = el('names'); n.hidden = true; n.innerHTML = ''; names = null; app().classList.toggle('far', !!on); };

  /* ---------- and gives it back ---------- */
  const bearing = v => { const f = G.st.F, n = [-f.x * f.y, 1 - f.y * f.y, -f.z * f.y], l = Math.hypot(...n) || 1, [a, b, c] = n.map(q => q / l), e = [b * f.z - c * f.y, c * f.x - a * f.z, a * f.y - b * f.x]; return Math.atan2(v.x * e[0] + v.y * e[1] + v.z * e[2], v.x * a + v.y * b + v.z * c); };
  // may he stand there? Only in a place that is open, and on a free spot close by. home: he never left the house
  function stand({ k, x, z }) {
    if (!Quest.open(k)) return null; if (from.in_ && (World3.inside(x, z) || Math.hypot(x - from.x, z - from.z) < 70)) return { home: 1 }; if (World3.inside(x, z)) return { x, z, room: 1 };
    if (World3.swim(x, z)) return { x, z }; const q = World3.near(x, z, World3.swim); return q && Math.hypot(q.x - x, q.z - z) < 110 ? { x: q.x, z: q.z } : null;
  }
  function down(a, p, zoom) {
    const L = G.held(), T = Math.tan((90 - a.tilt) / DEG), k = T <= .6 ? T : 2.35 * T / (1 + 2.25 * T), sat = G.dog.t > 2.2, v = { x: p.home ? undefined : p.x, z: p.home ? undefined : p.z, yaw: a.yaw, m: a.scale / 3, k, tilted }, then = aim?.then;
    near(p.home ? null : { x: p.x, z: p.z, room: p.room, h: sat ? a.yaw + Math.PI : bearing(G.dog.to), p: sat ? 'sit' : 'stand' }, v, zoom ? [] : L); if (zoom) K.zoom = zoom; else if (!L.length && a.scale / 3 > .27) K.zoom = Math.min(1.9, a.scale / 3); then?.();
  }
  // how far away a size is. The planet counts in z: taken from two looks, so nothing of its sums stands here
  function measure() { const at = s => { G.look({ x: 0, z: 100, yaw: 0, scale: s }); return G.st.z; }, a = at(1), b = at(.1); slope = [a, (b - a) / Math.log(.1)]; }
  const zOf = scale => slope[0] + slope[1] * Math.log(scale);
  // over the world to a spot of the app, and down into the game there
  function flyTo(x, z, o = {}) {
    if (!gl.on || !G) return false; const [a, b, c] = G.appDir(x, z), z1 = zOf(o.scale || 1.1); G.fly([Math.asin(b) * DEG, Math.atan2(a, c) * DEG, z1], K.calm.matches); aim = { x, z, ...o }; tilted = false; block(null); return true;
  }
  X.goHome = () => gl.on && flyTo(30, -124, { then: () => K.later(260, () => { if (S.tab === 'dog' && K.mode === 'garden') ACT.in(); }) });
  const spotOf = to => DIGS[to] ? [DIGS[to][0], DIGS[to][1] + 26] : SPOTS[to] ? SPOTS[to].stand : to === 'inpark' ? [1330, 84] : to === 'bella' && S.adv?.open ? [Quest.B.x - 26, Quest.B.z] : to === 'park' || to === 'bella' ? PARK.stand : to === 'home' ? [30, -124] : null;
  X.flyTo = to => { const p = gl.on && spotOf(to); return p ? flyTo(p[0], p[1], { then: () => K.later(260, () => { if (S.tab === 'dog' && K.mode === 'garden') Quest.run(to); }) }) : false; };
  // Max, please: from the menu, or a tap on his face. Near the ground over an open place: right there. Otherwise back to where he was
  X.land = () => {
    if (!gl.on) return false; window.Sub?.leave(); const a = G.at(), p = a.app && X.low && stand(a.app); if (p && !p.home) { aim = { here: 1 }; G.zoom(zOf(1.1)); return true; } return flyTo(K.d.x, K.d.z, { home: 1 });
  };

  /* ---------- every picture ---------- */
  function onFrame(o, z, at) {
    if (!gl.on || !G) return; const far = X.low ? z > .66 : z > .6, a = G.at(), k = a.app?.k;
    if (far === !!X.low) { X.low = !far; if (far) { K.knows('map'); X.card = 1; } Page.close(); if (S.tab === 'map') render(); }
    // coming down: the game looks from a certain height at every size. The planet comes to the same one by itself, so nothing swings when they change over. Not when you have chosen how to look
    if (!tilted && !G.st.fly && a.scale > .3 && a.scale < 1.4 && k && Quest.open(k)) { const h = clamp(Math.log(.4 / Math.max(.1, a.scale / 3)) / Math.log(4), 0, 1), n = [.29, .4, .54, 1][look().tilt ?? 1], b = Math.min(.66, n + .2 * clamp((1 - a.scale / 3) / .62, 0, 1)), q = n === 1 ? 1 : b + (.96 - b) * h, want = 90 - Math.atan(q / (q <= .6 ? 1 : Math.max(.1, 1 - (q - .6) * 2.25))) * DEG; G.st.tilt += clamp(want - a.tilt, -1, 1); }
    // a new place: the mist goes while you come down
    if (k && a.scale > .5 && Quest.open(k) && !Quest.seen(k) && !G.st.fly && !window.Plane?.on) { X.come(k); mist(); }
    block(k && X.low && a.scale > .5 && !G.st.fly && !window.Plane?.on && !Quest.open(k) ? k : null);
    if (aim && !aim.here) { const f = G.st.fly; if (!f || f.t > .9) { const q = aim; if (q.home) { gone(); return down(a, { home: 1 }, 1); } const p = stand({ k: a.app?.k || 'garden', x: q.x, z: q.z }) || World3.near(q.x, q.z, World3.swim); return down(a, p.home ? { x: q.x, z: q.z } : p, 1); } }
    else if (k && a.scale > IN && !G.st.fly && !window.Race?.going && !window.Plane?.on) { const p = stand(a.app); if (p) return down(a, p, aim ? 1 : 0); }
    if (at && MORE[at] && X.low && z < .34 && !G.st.fly && !window.Plane?.on) { if (window.Locks?.stop('vet')) G.zoom(.5); else window.Rank?.land(at); }
    draw(o, z, at);
  }
  const gone = () => { mist(); };
  // over a place that no walk has opened yet
  function block(k) { if (k === blocked || k && quiet === k) return; if (!k) quiet = null; blocked = k; K.draw(); }
  X.farTalk = () => blocked ? { w: 'You have not been here yet', small: 'Go for a real walk that way and it opens', L: [['Go for a walk', 'walk', 1], ['Not now', 'farno']] } : null; ACT.farno = () => { quiet = blocked; blocked = null; K.draw(); };

  /* ---------- the names, and Max when he is small ---------- */
  // the same row as on the old map (#names). They let your fingers through; a tap finds them (onTap)
  function build() {
    const e = el('names'), L = [...Object.keys(PL).filter(Quest.seen).map(k => [k, PL[k].n]), ...Object.entries(MORE)]; const key = L.map(q => q[0]).join() + S.adv?.open; if (names?.key === key) return; names = { key, L: [], tab: Menu.top() };
    e.innerHTML = L.map(([k, n]) => `<button data-do="${PL[k] ? 'run' : 'farto'}:${k}">${PL[k] ? k === 'park' && !S.adv?.open ? K.tag('m-lock', {}, 1) : Quest.tagOf(k) : ''}<span>${n}</span></button>`).join('') + `<button class="me" data-do="leavemap" aria-label="Back to ${esc(S.name)}"><canvas class="sq" width="84" height="46" style="width:84px;height:46px;margin:-12px -24px 0"></canvas></button>`; little.k = '';
    e.hidden = false; names.L = [...e.children].map((q, i) => ({ q, k: L[i]?.[0], w: q.offsetWidth, h: q.offsetHeight, on: null }));
  }
  // far out he is too small to see on the planet itself. Then this stands on the same spot: the same Max, walking when you move, swimming in the water (round 31; it was his face)
  const little = { k: '', L: new Map() };
  function step_(z) {
    // round 32: the planet says which picture it is, which way round, and how far he is moved (his scenes when you stop)
    const D = G.dog, wet = !!D.wet, [q, v] = (D.pic || 'sit-front').split('-'), n = [`w-${q}-${v}`, `w-${{ run1: 'walk1', run2: 'walk2' }[q] || 'sit'}-${v}`].find(n => ATLAS.r[n]) || 'w-sit-front3', flip = !!D.flip, src = K.url(n), mx = Math.round(clamp(D.x || 0, -14, 14)), my = Math.round(clamp(D.y || 0, 0, 12)), k = [src.length, n, flip, wet, mx, my].join(); if (k === little.k) return;
    let i = little.L.get(src); if (!i) { i = new Image(); i.src = src; little.L.set(src, i); if (little.L.size > 90) little.L.delete(little.L.keys().next().value); } if (!i.complete || !i.naturalWidth) return; little.k = k;
    const cv_ = names.L.at(-1).q.querySelector('canvas'), c = cv_.getContext('2d'), w = i.naturalWidth, h = i.naturalHeight, mid = Math.round(ATLAS.mid[n] ?? w / 2), up = wet ? Math.round(h * .62) : h, fy = (wet ? 42 : 45) - my; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, 84, 46); c.translate(42 + mx, 0); if (flip) c.scale(-1, 1);
    c.drawImage(i, 0, 0, w, up, -mid, fy - up, w, up); c.setTransform(1, 0, 0, 1, 24, 12); if (wet) { c.fillStyle = '#d8eef6'; for (const [x, y, l] of [[4, 29, 5], [2, 30, 4], [27, 29, 5], [30, 30, 4], [7, 31, 8], [18, 31, 10], [12, 32, 9]]) c.fillRect(x, y, l, 1); }
  }
  function draw(o, z, at) {
    build(); const W = app().clientWidth, taken = [[0, 0, W, 66]], p = el('page'); if (!p.hidden) taken.push([0, p.offsetTop, W, p.offsetTop + p.offsetHeight]); taken.push([0, names.tab, W, 1e4]);
    for (const n of [names.L.at(-1), ...names.L.slice(0, -1)]) {
      const s = n.k ? o[n.k] : o.dog, u = n.k ? 1 : clamp(1 - (s.px - 24) * .02, .9, 1), x = s.x, y = n.k ? s.y - n.h / 2 : s.y + s.px + 1 - n.h * u / 2, b = [x - n.w / 2, y - n.h / 2, x + n.w / 2, y + n.h / 2], on = s.on && (n.k ? !(X.low && n.k === at) : s.px < 27) && b[0] > 0 && b[2] < W && taken.every(t => b[2] < t[0] || b[0] > t[2] || b[3] < t[1] || b[1] > t[3]);
      if (on) { taken.push(b); n.box = b; n.q.style.transform = `translate(${Math.round(x)}px,${Math.round(y)}px) translate(-50%,-50%)${n.k ? '' : ` scale(${u.toFixed(2)})`}`; if (!n.k) step_(z); } if (on !== n.on) { n.on = on; n.q.dataset.hid = on ? '' : '1'; }
    }
  }
  ACT.farto = k => { if (window.Locks?.stop('vet')) return; if (gl.on && MORE[k]) { window.Sub?.leave(); aim = null; tilted = false; G.fly(window.Plane?.to(k) || k, K.calm.matches); } };
  function onTap(x, y) { const h = names?.L.find(n => n.on && x > n.box[0] - 4 && x < n.box[2] + 4 && y > n.box[1] - 4 && y < n.box[3] + 4); if (h && !(h.q.matches('.me') && Sea.tap(x, y, 1))) return h.q.click(); if (h || window.Enter?.tap(x, y) || Sea.tap(x, y) || Herd.tap(x, y) || window.WalkTo?.tap(x, y)) return; if (!X.low && S.tab === 'map') X.mapCard(X.card ? 0 : 1); }
  function onMove(k) { if (k === 'two') { K.knows('look'); if (G.hand.two?.how === 'tilt' || G.hand.right) tilted = true; } else if (!X.low && ++spun === 4) X.did?.('world'); }

  /* ---------- a finger held still, looking down on the house ---------- */
  // what lies under it, measured on the screen: a tree or thing first, then the house, a pool, the fence, a path
  function holds(x, y) {
    const at = (X_, Z_, h = 0) => G.screen(new G.V(...G.appDir(X_, Z_)), h), far_ = (a, b, h) => { const s = at(a, b, h); return s.on ? Math.hypot(s.x - x, s.y - y) : 1e9; }, best = L => L.sort((a, b) => a[0] - b[0])[0], one_ = Math.max(.02, G.at().scale);
    const T = best(World3.movers.filter(q => !q.gone && World3.yard(q.x, q.z)).map(q => { const r = ATLAS.r[q.k || q.n], h = r ? r[3] * .45 : 9; return [Math.min(far_(q.x, q.z), far_(q.x, q.z, h)), { t: 'thing', id: q.id, q }, Math.max(9, Math.min(34, (r ? r[2] * .4 : 9) * one_))]; }));
    const R = World3.rooms, H = []; R.forEach((r, i) => { for (let u = 0; u <= 6; u++) for (let v = 0; v <= 6; v++) { const a = r.x1 + (r.x2 - r.x1) * u / 6, b = r.z1 + (r.z2 - r.z1) * v / 6; H.push([Math.min(far_(a, b, 0), far_(a, b, 70)), { t: 'room', i }]); } }); const h = best(H), cell = Math.max(12, 30 * one_);
    if (h && h[0] < cell && !(T && T[0] < 7)) return h[1]; if (T && T[0] < T[2]) return T[1];
    const line = (P, t) => best(Object.keys(P).map(k => { const [a, b, e, f] = World3.ends(k); return [Math.min(...[0, .25, .5, .75, 1].map(u => far_(a + (e - a) * u, b + (f - b) * u))), { t, keys: [k], kind: P[k] }]; })), F = line(World3.pieces, 'fence'), W = line(World3.ways, 'path');
    if (F && F[0] < 14 && !(W && W[0] < F[0] - 4)) return F[1]; if (W && W[0] < 14) return W[1]; return null;
  }
  const TOP_ = () => Math.max(0, app().getBoundingClientRect().top - cv.getBoundingClientRect().top);
  let hold_ = 0; const calm_ = () => { clearTimeout(hold_); hold_ = 0; };
  function press(e) {
    calm_(); if (!gl.on || !G || e.button || G.hand.n > 1 || G.st.fly || window.Race?.on || !window.Edit) return; const f = cv.getBoundingClientRect(), k = (cv.clientWidth || 1) / (f.width || 1), x = (e.clientX - f.left) * k, y = (e.clientY - f.top) * k - TOP_();
    hold_ = setTimeout(() => { hold_ = 0; if (gl.on && G.hand.tap && G.hand.n === 1 && window.Sub?.dive(e)) return; if (!gl.on || !G.hand.tap || G.hand.n !== 1 || G.at().scale < .09) return; const q = holds(x, y); if (!q) return; navigator.vibrate?.(12); K.knows(q.t === 'room' ? 'rooms' : 'hold'); shut(); K.later(80, () => { Edit.open(q); if (!Edit.on) { const w = Edit.why?.(); if (w) K.say(w, 2200); } }); }, 520);
  }
  /* ---------- fingers and keys ---------- */
  // a finger that came down on one picture may still belong to it after the change over: then its moves are sent on
  function listen(q) {
    q.addEventListener('pointerdown', press); q.addEventListener('pointerup', calm_); q.addEventListener('pointercancel', calm_);
    const R = el('room'), on = { pointermove: 'move', pointerup: 'up', pointercancel: 'cancel' };
    for (const k in on) { if (!R.planet) R.addEventListener(k, e => { if (gl.on && G) G.finger(on[k], e.pointerId, e.clientX, e.clientY); }); q.addEventListener(k, e => { if (!gl.on) R.dispatchEvent(new PointerEvent(k, { pointerId: e.pointerId, isPrimary: e.isPrimary, pointerType: e.pointerType, clientX: e.clientX, clientY: e.clientY, button: e.button, buttons: e.buttons, bubbles: true, cancelable: true })); }); } R.planet = 1;
  }
  addEventListener('keydown', e => { if (!gl.on || !cv || e.target === cv || document.querySelector('dialog[open]') || e.target.matches?.('input,textarea,select') || e.metaKey || e.ctrlKey) return; if (/^Arrow|^[+=-]$/.test(e.key)) { aim = null; e.preventDefault(); cv.dispatchEvent(new KeyboardEvent('keydown', { key: e.key, shiftKey: e.shiftKey, cancelable: true })); } });

  /* ---------- every moment ---------- */
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); tick(dt); return b; }; }
  function tick(dt) {
    if (G) G.hand.push = S.steer === 'push';
    if (gl.on) { if (!S.setup || S.tab !== 'map' || Walk.on || Walk.room || X.edit || st.step === 'game' || K.place !== 'home') shut(); else { tones(); suit(); } return; }
    if (G) {
      if (X.map && S.tab === 'map' && !Walk.on && X.away !== 0) return X.far();   // the old map was open and the planet is here now
      if (S.tab === 'dog' && !X.map && K.c.m <= OUT * 1.04 && K.zoom <= OUT * 1.02 && K.over === 1 || K.over < 1 && S.tab === 'dog' && !X.map && K.c.m <= OUT) { if (!sheet.open && !K.held && !X.edit) X.openMap(); return; }
    }
    // when nothing moves: load it, or tell it what is new outside
    idle = X.edit || K.stick || K.way || K.busy || S.tab !== 'dog' || !S.setup || gl.fingers?.().length || st.step === 'game' || K.mode === 'follow' ? Math.min(idle, 0) : idle + dt; if (!G) { if (idle > 3 || K.zoom < .5 && S.setup && S.adv) load(); return; }
    if (idle > 1 && K.t > fedAt) { fedAt = K.t + 1.5; if (seas !== Season.now()) { drop(); state = ''; return; } feed(); suit(); tones(); }
  }
  return { get G() { return G; }, get state() { return state; }, get aim() { return aim; }, load, drop, feed, flyTo, down, zOf, get names() { return names; } };
})();
