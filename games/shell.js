// The mini games. Four from ../../../brand/games, inside the app: same rules, drawn with the app's own pictures on Max-sized squares.
// A game is {id,name,line,how,make(api)}, and if it likes: picture(i) draws the little picture of rule i, unit stands after the score; make returns {update(dt),draw(g),down,move,up,swipe}. Words are drawn sharp on a second canvas.
const MiniGames = (() => {
  const $ = id => document.getElementById(id), stage = $('g-stage'); let W = 390;
  const games = [], cv = $('g-c'), g = cv.getContext('2d'), tv = $('g-t'), tx = tv.getContext('2d');
  let H = 700, scale = 1, ts = 1, cur = null, run = null, over = true, paused = false, last = 0, shake = 0, OY = 0, TY = 0, plays = 0, session = 0, ox = 0, oy = 0, since = 0;
  // ---- the family's scores, on this phone
  let B = {}; try { B = JSON.parse(localStorage.getItem('dog-app-games')) || {}; } catch {}
  const save = () => { try { localStorage.setItem('dog-app-games', JSON.stringify(B)); } catch {} }, player = () => me(), table = id => Object.entries(B[id] || {}).filter(r => r[1] > 0).sort((a, b) => b[1] - a[1]);
  // ---- sound
  let ac;
  function beep(f, d = .08, type = 'square', vol = .05, to) {
    if (S.sound === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume();
      const o = ac.createOscillator(), v = ac.createGain(), t = ac.currentTime; o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d);
      v.gain.setValueAtTime(vol, t); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(v).connect(ac.destination); o.start(t); o.stop(t + d);
    } catch {}
  }
  // water: soft hiss, d seconds long
  let hiss_ = null;
  function hiss(d = 1, vol = .03, f = 2600) {
    if (S.sound === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!hiss_) { hiss_ = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const q = hiss_.getChannelData(0); for (let i = 0; i < q.length; i++) q[i] = Math.random() * 2 - 1; }
      const o = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; o.buffer = hiss_; o.loop = true; b.type = 'bandpass'; b.frequency.value = f; b.Q.value = .6; v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + Math.min(.3, d / 3)); v.gain.setValueAtTime(vol, t + d * .75); v.gain.linearRampToValueAtTime(.0001, t + d); o.connect(b).connect(v).connect(ac.destination); o.start(t); o.stop(t + d); return () => { try { v.gain.cancelScheduledValues(ac.currentTime); v.gain.setTargetAtTime(.0001, ac.currentTime, .05); o.stop(ac.currentTime + .3); } catch {} };
    } catch {}
  }
  // water that breaks: loud at once, then it runs out. f: how bright it begins, to: how dark it ends
  function rush(d = .5, vol = .05, f = 2400, to = 400, q = .5) {
    if (S.sound === false) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === 'suspended') ac.resume(); if (!hiss_) { hiss_ = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const n = hiss_.getChannelData(0); for (let i = 0; i < n.length; i++) n[i] = Math.random() * 2 - 1; }
      const o = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(), t = ac.currentTime; o.buffer = hiss_; o.loop = true; b.type = 'bandpass'; b.Q.value = q; b.frequency.setValueAtTime(f, t); b.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(.0001, t); v.gain.linearRampToValueAtTime(vol, t + Math.min(.03, d / 8)); v.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(b).connect(v).connect(ac.destination); o.start(t, Math.random()); o.stop(t + d);
    } catch {}
  }
  const snd = { good: () => beep(660, .09, 'square', .05, 990), bad: () => beep(180, .25, 'sawtooth', .07, 70), tap: () => beep(420, .05, 'square', .03), up: () => beep(300, .1, 'sine', .08, 520), win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, .12), i * 80)), tick: () => beep(900, .03, 'square', .03) };

  // ---- open, play, end
  function size(start) {
    // on a phone the picture runs on above and below the screen (under Safari's bars). H is what you see; OY squares lie above it
    const w = stage.clientWidth, h = stage.clientHeight, up = -cv.offsetTop, all = cv.clientHeight, dpr = Math.min(devicePixelRatio || 1, 3); if (!w) return;
    // W: how many squares wide. A phone: always 390. A wide screen: as many as it takes to see 520 to 700 squares from top to bottom. A little more or less room while you play changes nothing
    { const n = w <= 480 ? 390 : Math.max(390, Math.round(w * Math.max(520, Math.min(700, h)) / h)); if (start || !run || Math.abs(n / W - 1) > .15) W = api.W = n; }
    cv.width = Math.round(w / 3); cv.height = Math.round(all / 3); scale = cv.width / W; H = h / 3 / scale; OY = Math.round(up / 3); api.H = H; tv.width = w * dpr; tv.height = all * dpr; ts = tv.width / W; TY = up * dpr; g.imageSmoothingEnabled = false;
  }
  function open(id) {
    cur = games.find(q => q.id === id); if (!cur) return; since = Date.now(); imgs.clear(); $('mini').hidden = false; $('g-end').hidden = true; $('g-start').hidden = !!cur.open; cv.hidden = tv.hidden = !!cur.open; $('mini').classList.toggle('free', !!cur.open); size(1); run = null; over = true; paused = false;
    if (cur.open) return cur.open(stage);
    $('g-name').textContent = cur.name; $('g-all').textContent = cur.back || 'Back to the garden'; $('quit').setAttribute('aria-label', cur.back || 'Back to the garden'); howto(); Goals.begin(); $('g-goals').innerHTML = Goals.list(id); plays = 0; note = seen = null; run = cur.make(api);
  }
  // the card before a game: every rule with its picture. The first time they are all there. Later they are behind one button, and the goals come first
  const ARROW = d => `<svg viewBox="0 0 9 9" width="36" height="36" shape-rendering="crispEdges" style="transform:rotate(${{ up: 0, right: 90, down: 180, left: 270 }[d]}deg)" aria-hidden="true"><path fill="currentColor" d="M4 0h1v1h1v1h1v1h1v1h1v1H6v4H3V5H0V4h1V3h1V2h1V1h1z"/></svg>`, BAR = '<span class="tb"><i></i></span>', fresh = id => !Goals.sums(id).games;
  const see = n => n === '@bar' ? BAR : n[0] === '@' ? ARROW(n.slice(1)) : n === 's-heart' ? ['', '', ''].map(() => `<img class="sq" src="${Skin.art(n)}" alt="" style="width:16px;height:14px">`).join('') : Home.tag(n, {}, Math.max(1, Math.min(3, Math.floor(45 / Math.max(ATLAS.r[n]?.[2] || 15, ATLAS.r[n]?.[3] || 15)))));
  function howto(all = fresh(cur.id)) {
    const L = cur.steps || []; $('g-how').innerHTML = all ? `<ol class="how">${L.map(([p, s, a, b], i) => `<li><span class="hp">${cur.picture ? `<img class="sq" src="${cur.picture(i, api).toDataURL()}" alt="" style="width:75px">` : p.map(see).join('')}${s === 'yes' || s === 'no' ? `<i class="${s}"></i>` : s ? `<em>${ARROW(s)}</em>` : ''}</span><div><b>${a}</b><small>${b}</small></div></li>`).join('')}</ol>` : '<button class="two" id="g-help">How to play</button>';
    $('g-goals').hidden = all; if (!all) $('g-help').onclick = () => { snd.tap(); howto(true); $('g-start').scrollTop = 0; };
  }
  // the first time, a line at the top says what to do while you play. It goes when you have done it. What the game itself says goes first
  let ci = 0, coached = null;
  function coach() { const c = cur.coach?.[ci]; if (!c || !coached) return; const s = run.state; if (c.ok(s)) { ci++; return; } if (s.t < (c.from || 0) || s.phase && s.phase !== 'play') return; if (!note || note.t >= note.d || note.s === c.w) tell(c.w, .3, c.i); }
  function shut() { session++; const c = cur; if (c && c.close) c.close(); if (c && c.open && Date.now() - since > 15000) Home.played(c.id, 0, 0); cur = run = null; over = true; $('mini').hidden = true; Home.gameOver(); }
  function play() { $('g-start').hidden = $('g-end').hidden = true; size(); session++; over = false; paused = false; shake = 0; api.replay = plays++ > 0; coached = !api.replay && fresh(cur.id); ci = 0; note = seen = null; run = cur.make(api); Goals.begin(); snd.tap(); }
  function end(score, why) {
    if (over) return; over = true; const mine = session, id = cur.id, w = player(), T = B[id] ||= {}, old = T[w] || 0, rest = table(id).filter(r => r[0] !== w), others = rest.filter(r => r[1] > score).pop(), last = Home.lastScore(id), passed = rest.find(r => r[1] < score && r[1] >= old), rec = score > old && !others && !!(old || rest.length), beat = !rec && score > 0 && !!(old && score > old || passed || last && score > last); T[w] = Math.max(old, score); save(); $('g-won').innerHTML = Goals.end(id, score, old); const pay = Home.played(id, score, rec ? COINS.record : beat ? COINS.beat : COINS.play), nm_ = n => n === 'You' && w !== 'You' ? 'the grown-up' : n;
    $('g-why').textContent = why; $('g-score').textContent = score + (cur.unit ? ' ' + cur.unit : ''); $('g-next').textContent = (rec ? 'A new record! ' : !beat ? '' : passed ? `You beat ${nm_(passed[0])}! ` : score > old ? 'Your best yet! ' : 'Better than last time! ') + (others ? `${others[1] - score + 1} more and you beat ${nm_(others[0])}.` : rec ? '' : old ? `The record is ${old}.` : score ? 'That’s your first score. Can you beat it?' : 'Have another go!');
    $('g-pay').innerHTML = pay ? `+${pay} ${Home.coin(2)}` : ''; $('g-pay').hidden = !pay; const L = table(id); $('g-list').hidden = L.length < 2; $('g-list').replaceChildren(...L.map((r, i) => { const li = document.createElement('li'), a = document.createElement('span'), b = document.createElement('span'); a.textContent = `${i + 1}. ${nm_(r[0])}`; b.textContent = r[1]; li.append(a, b); if (r[0] === w) li.className = 'me'; return li; }));
    setTimeout(() => { if (mine === session && cur) { $('g-end').hidden = false; $('g-end').scrollTop = 0; if (score > old && score) snd.win(); } }, 550);
  }
  $('g-play').onclick = play; $('g-again').onclick = play; $('g-all').onclick = $('quit').onclick = shut;

  // ---- touch and keys
  const at = e => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * W, y: (e.clientY - r.top + cv.offsetTop) / r.width * W, id: e.pointerId }; }, touch = {}, send = (k, a) => { if (!over && !paused && run && run[k]) run[k](a); };
  cv.addEventListener('pointerdown', e => { e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} if (paused) { paused = false; return; } const p = at(e); touch[e.pointerId] = { x: p.x, y: p.y, done: false }; send('down', p); });
  cv.addEventListener('pointermove', e => { const t = touch[e.pointerId]; if (!t) return; const p = at(e); send('move', p); if (!t.done) { const dx = p.x - t.x, dy = p.y - t.y; if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) { t.done = true; send('swipe', Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up')); } } });
  for (const k of ['pointerup', 'pointercancel']) cv.addEventListener(k, e => { if (touch[e.pointerId]) { delete touch[e.pointerId]; send('up', at(e)); } });
  for (const k of ['touchstart', 'touchmove']) cv.addEventListener(k, e => e.preventDefault(), { passive: false });
  addEventListener('keydown', e => { if (!cur || e.repeat) return; const k = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down' }[e.key]; if (k && !over) { e.preventDefault(); send('swipe', k); } if (e.key === ' ' && !over) { e.preventDefault(); send('down', { x: W / 2, y: H / 2, id: -1 }); } });
  addEventListener('keyup', e => { if (e.key === ' ') send('up', { x: W / 2, y: H / 2, id: -1 }); });
  document.addEventListener('visibilitychange', () => { if (document.hidden && !over) paused = true; }); addEventListener('resize', () => { if (!cur || cur.open) return; const was = W; size(); if (W !== was) open(cur.id); });   // turned the tablet: the game begins again, in its new shape

  // hearts and small icons go on last, in the colours of the look. mk: where the dogs, people and things are, so a look with few colours can keep them clear of the grass
  let post = []; const mk = document.createElement('canvas').getContext('2d', { willReadFrequently: true }), pics = {}, pic = s => { let q = pics[s]; if (!q) { q = pics[s] = new Image(); q.onload = () => { if (paused || over || !api.words) paint(); }; q.src = s; } return q; };
  function icon(n, x, y, k = 1) { const c = img(n), w = Math.max(1, Math.round(c.width * k)), h = Math.max(1, Math.round(c.height * k)); post.push([pic(Skin.url(c)), Math.round(x * scale - w / 2), Math.round(y * scale - h / 2) + OY, w, h]); }
  // ---- loop
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function step(dt) { if (run && !over && !paused) { run.update(dt); if (run && !over) { Goals.watch(cur.id, run.state, dt); coach(); } } if (!paused && note) note.t += dt; bump -= dt; shake = Math.max(0, shake - dt); }
  function paint() {
    if (!run || !cur || cur.open) return; tx.setTransform(ts, 0, 0, ts, 0, TY); tx.clearRect(0, -300, W, H + 700);
    ox = 0; oy = OY; if (shake && !calm) { ox = Math.round(Math.sin(shake * 90) * shake * 18 * scale); oy += Math.round(Math.cos(shake * 70) * shake * 14 * scale); } g.setTransform(scale, 0, 0, scale, ox, oy); g.imageSmoothingEnabled = false; api.words = $('g-start').hidden;
    post = []; const on = Skin.on(); if (on) { mk.canvas.width = cv.width; mk.canvas.height = cv.height; } run.draw(g); const words = pop(); Skin.paint(g, cv, on ? mk : null); g.setTransform(1, 0, 0, 1, 0, 0); g.imageSmoothingEnabled = false; for (const [q, u, v, w, h] of post) if (typeof q === 'string') { g.fillStyle = q; g.fillRect(u, v, w, h); } else if (q.naturalWidth) g.drawImage(q, u, v, w || q.naturalWidth, h || q.naturalHeight); words && words(); if (paused) { g.setTransform(scale, 0, 0, scale, 0, OY); g.fillStyle = 'rgba(23,51,58,.6)'; g.fillRect(0, -300, W, H + 700); text('Tap to go on', W / 2, H / 2, 30); }
  }
  function frame(t) { requestAnimationFrame(frame); if (!cur) return; const dt = Math.min(.034, (t - last) / 1000 || 0); last = t; step(dt); paint(); }
  requestAnimationFrame(frame);

  // ---- drawing: the app's pictures, one picture square = one square on screen
  const mine_ = {}, imgs = new Map(), CROWD = [{ who: 'man', hair: 'black', top: 'blue', low: 'dark', skin: 'brown' }, { who: 'woman', hair: 'ginger', top: 'green', low: 'blue', skin: 'light', style: 'bun' }, { who: 'teenboy', hair: 'brown', top: 'yellow', low: 'green', skin: 'warm', style: 'curly' }, { who: 'teengirl', hair: 'blonde', top: 'purple', low: 'wine', skin: 'light' }, { who: 'woman', hair: 'grey', top: 'white', low: 'wine', skin: 'dark' }, { who: 'teengirl', hair: 'black', top: 'coral', low: 'sand', skin: 'warm' }];
  const crowd = i => CROWD[((i % 6) + 6) % 6];
  function img(n, who, tint) {
    const key = n + '|' + (who ? CROWD.indexOf(who) : '') + (tint || ''); let c = imgs.get(key); if (c) return c; c = mine_[n] ? mine_[n] : n.startsWith('q-') ? Make.figure(n, who || person()) : /^p-/.test(n) ? Make.person(who || person(), n.split('-').slice(2).join('-')) : Home.sprite(n, null, who || undefined);
    const lit = String(tint || '').startsWith('hot'); if (lit) tint = tint.slice(3); if (FUR[tint]) { c = fur(c, FUR[tint]); tint = 0; } if (tint) { const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; const x = o.getContext('2d'); x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = tint; x.fillRect(0, 0, o.width, o.height); c = o; } if (lit) c = hot(c); imgs.set(key, c); return c;
  }
  // other coats for the tan dog (round 18): every colour of his fur gets a new solid one, light for light. No see-through colour over him, so all dogs are equally strong
  const fur_ = BREED.tan.base, FUR = { cream: { d: '7c5c3c c4a477 dcc296 ecd8b2 f6e8ca', o: 'c2a273 dcc296 eedcb8 f8ecd2 fdf6e6' }, gold: { d: '95511e b86a26 d68734 e69c46 f2b45e', o: 'c68a48 e4b068 f4cc88 fcdea4 ffeec4' }, brown: { d: '4a2613 6a3a1f 8a5230 a3683f b97e52', o: '8a5432 a86e44 c48a5c d6a074 e6b88e' }, grey: { d: '363e47 65707b 84909b 9ea9b3 b7c0c8', o: 'a8a49c c4c0b6 dcd8ce ece8de f8f5ec' } };
  function fur(c, to) { const o = document.createElement('canvas'), w = o.width = c.width, h = o.height = c.height, x = o.getContext('2d'); x.drawImage(c, 0, 0); const m = x.getImageData(0, 0, w, h), p = m.data, map = new Map(); for (const k of 'do') fur_[k].split(' ').forEach((q, i) => map.set(parseInt(q, 16), parseInt(to[k].split(' ')[i], 16))); for (let i = 0; i < p.length; i += 4) { const n = p[i + 3] && map.get(p[i] << 16 | p[i + 1] << 8 | p[i + 2]); if (n) { p[i] = n >> 16; p[i + 1] = n >> 8 & 255; p[i + 2] = n & 255; } } x.putImageData(m, 0, 0); return o; }
  // what you can tap or swipe has the look of the dog and of you: clear colours, and light along its top and left edge
  function hot(c) {
    const o = document.createElement('canvas'), w = o.width = c.width, h = o.height = c.height, x = o.getContext('2d'); x.drawImage(c, 0, 0); const m = x.getImageData(0, 0, w, h), p = m.data, a = i => p[i * 4 + 3] > 127, on = Array.from({ length: w * h }, (_, i) => a(i));
    for (let i = 0; i < w * h; i++) { if (!on[i]) continue; const j = i * 4, edge = i < w || !on[i - w] || i % w === 0 || !on[i - 1], l = p[j] * .3 + p[j + 1] * .59 + p[j + 2] * .11; for (let k = 0; k < 3; k++) { const v = l + (p[j + k] - l) * 1.12; p[j + k] = edge ? v + ([255, 240, 200][k] - v) * .52 : v; } }
    x.putImageData(m, 0, 0); return o;
  }
  // a picture with its feet (or its middle, o.mid) at x, y. k: size, kx: wider, rot: turned
  // a picture goes on the screen, and (in a look with few colours) its shape on mk: trees and houses wipe out what they cover
  function both(n, draw, back) { draw(g); if (!Skin.on()) return; mk.save(); mk.setTransform(g.getTransform()); mk.imageSmoothingEnabled = false; if (back || /^[ahg]-/.test(n)) mk.globalCompositeOperation = 'destination-out'; draw(mk); mk.restore(); }
  function spr(n, x, y, o = {}) {
    const c = img(n, o.who, o.hot ? 'hot' + (o.tint || '') : o.tint), k = o.k || 1, w = Math.max(1, Math.round(c.width * k * (o.kx || 1))), h = Math.max(1, Math.round(c.height * k * (o.ky || 1))), u = o.mid ? .5 : o.pivot || 0; both(n, g => { g.save(); g.setTransform(1, 0, 0, 1, Math.round(x * scale) + ox, Math.round(y * scale) + oy - Math.round(o.mid ? 0 : h * u)); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); g.imageSmoothingEnabled = false; g.drawImage(c, -Math.round(w / 2), -Math.round(h * (1 - u)), w, h); g.restore(); }, o.back);
  }
  // lawn from y down; the sky with the hedge under it, standing on y
  function lawn(y = 0) { const c = img('lawn'), y0 = Math.round(y * scale); g.save(); g.setTransform(1, 0, 0, 1, ox, oy); for (let v = y0, i = 0; v < cv.height + 8; v += c.height, i++) for (let u = -8 - (i * 53) % c.width, j = i; u < cv.width + 8; u += c.width, j++) { if (j & 1) { g.save(); g.translate(u + c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, v); g.restore(); } else g.drawImage(c, u, v); } g.restore(); }
  function sky(y, hedge = true, move = 0) {
    const c = img('sky'), b = Math.round(y * scale), top = b - c.height + (hedge ? -66 : 14); g.save(); g.setTransform(1, 0, 0, 1, ox, oy); g.fillStyle = '#1c74cf'; g.fillRect(-9, -oy - 9, cv.width + 18, b + oy + 9); const m = ((move % (c.width * 2)) + c.width * 2) % (c.width * 2);
    for (let i = -1; i < 4 || (i - 1) * c.width - m < cv.width; i++) { const u = Math.round(i * c.width - m); g.save(); if (i & 1) { g.translate(u + c.width, 0); g.scale(-1, 1); g.drawImage(c, 0, top); if (top > -oy) g.drawImage(c, 0, 0, c.width, 1, 0, -oy - 9, c.width, top + oy + 9); } else { g.drawImage(c, u, top); if (top > -oy) g.drawImage(c, 0, 0, c.width, 1, u, -oy - 9, c.width, top + oy + 9); } g.restore(); }
    if (hedge) { const q = img('bank'), w = 128; for (let i = 0; i * w < cv.width; i++) g.drawImage(q, 0, 0, w, q.height, i * w, b - q.height, w, q.height); } g.restore();
  }
  // the view from the market towards home: the real world outside (Home.photo), drawn once for this screen. y: where the stones in front should stand
  let far = null;
  function homeward(y) {
    const w = cv.width + 8, h = cv.height + 8, k = [w, h, y, look().tone, JSON.stringify(S.yard || 0)].join(); if (!far || far.k !== k) { far = Home.photo(w, h, { x: 34, z: -1382, yaw: Math.PI, k: .6, q: .004, row: Math.round(y * scale) + OY + 4 }); far.k = k; }
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(far, ox - 4, oy - OY - 4); g.restore();
  }
  // the inside of a dense forest, standing on y. move: how far you have turned
  function deep(y, move = 0) {
    const c = img('deep'), b = Math.round(y * scale), top = b - c.height, w = c.width * 2, m = ((Math.round(move) % w) + w) % w; g.save(); g.setTransform(1, 0, 0, 1, ox, oy); g.fillStyle = '#123f2b'; g.fillRect(-60, -oy - 9, cv.width + 120, top + oy + 10);
    for (let i = 0; i < 4 || (i - 1) * c.width - m < cv.width; i++) { const u = i * c.width - m; if (u > cv.width + 20 || u + c.width < -20) continue; g.save(); if (i & 1) { g.translate(u + c.width, 0); g.scale(-1, 1); g.translate(-u, 0); } g.drawImage(c, u, top); for (let v = top - 40; v > -oy - 49; v -= 40) g.drawImage(c, 0, 0, c.width, 40, u, v, c.width, 40); g.restore(); } g.restore();
  }
  function rect(x, y, w, h, c) { if (c === 'rgba(255,255,255,.82)') return; if (w >= W) { if (y + h >= H) h += 300; if (y <= 0) { y -= 300; h += 300; } } g.fillStyle = { '#ddd': '#cbbf9f', '#111': '#6ea83c', '#c00': '#c94a48' }[c] || c; g.fillRect(x, y, w, h); }
  const oval = (x, y, rx, ry, c) => { g.fillStyle = c; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); };
  // words over the picture: light with a dark edge
  function text(s, x, y, size = 20, c = '#111', align = 'center') {
    if (!api.words && !paused) return; s = String(s).toUpperCase(); const room = align === 'center' ? 2 * Math.min(x, W - x) - 14 : align === 'left' ? W - x - 10 : x - 62; let z = Math.max(8, Math.min(30, Math.round(size * .6))), L = [s];
    if (s.length * z > room && size >= 22 && s.includes(' ')) { const w = s.split(' '); let best = 1e9; for (let i = 1; i < w.length; i++) { const a = w.slice(0, i).join(' '), b = w.slice(i).join(' '), m = Math.max(a.length, b.length); if (m < best) { best = m; L = [a, b]; } } } z = Math.min(z, Math.floor(room / Math.max(...L.map(q => q.length))));
    tx.font = `${z}px "Press Start 2P",monospace`; tx.textAlign = align; tx.textBaseline = 'middle'; const px = 3; L.forEach((q, i) => { const Y = y + (i - (L.length - 1) / 2) * z * 1.5; tx.fillStyle = Skin.v('--out'); for (const [a, b] of [[px, 0], [-px, 0], [0, px], [0, -px], [px, px], [-px, px], [px, -px], [-px, -px]]) tx.fillText(q, x + a, Y + b); tx.fillStyle = Skin.on() ? Skin.v('--lt') : { '#c00': '#ffb0a0', '#1c7a30': '#cdee7d', '#fff': '#fffdf2' }[c] || '#fffdf2'; tx.fillText(q, x, Y); });
  }
  // the picture fills the whole screen, so there is no bar. Score, time and hearts float over it (score, bar, lives); everything else comes in a pop-up (tell) and leaves again
  const HUD = 28; let note = null, seen = null, bump = 0;
  function score(n) { if (n !== seen) { bump = seen === null ? 0 : .16; seen = n; } text(n, W / 2, HUD, bump > 0 ? 50 : 40); }
  function bar(f, low, y = 51, c = '#8fcf3c', h = 9) { if (!api.words) return; const w = 132, x = W / 2 - w / 2, r = (c, x, y, w, h) => post.push([Skin.css(c), Math.round(x * scale), Math.round(y * scale) + OY, Math.round(w * scale), Math.max(1, Math.round(h * scale))]); r('#1d3b3a', x - 3, y - 3, w + 6, h + 6); r(Skin.on() ? '#1d3b3a' : '#fffaf0', x, y, w, h); f = Math.max(0, Math.min(1, f)); if (f > 0) r(Skin.on() ? '#fffaf0' : low ? '#e0493c' : c, x, y, w * f, h); }
  function lives(n, of = 3) { if (api.words) for (let i = 0; i < of; i++) post.push([pic(Skin.art(i < n ? 's-heart' : 's-empty')), cv.width - 4 - (of - i) * 9, Math.round(HUD * scale) + OY - 4]); }
  function tell(s, secs = 1.8, icons = []) { if (note && note.s === s) note.d = Math.max(note.d, note.t + secs); else note = { s, icons, t: 0, d: secs }; }
  function pop() {
    if (!note || note.t >= note.d || !api.words) return; const L = []; for (const w of note.s.toUpperCase().split(' ')) { const l = L[L.length - 1]; if (l && (l + ' ' + w).length < 26) L[L.length - 1] = l + ' ' + w; else L.push(w); }
    const three = v => Math.round(v / 3) * 3, n = note.icons.length, w = three(Math.max(Math.max(...L.map(q => q.length)) * 12, n * 45) + 36), h = three(L.length * 18 + (n ? 51 : 0) + 24), k = calm ? 1 : Math.min(1, note.t / .1, (note.d - note.t) / .1), x = three((W - w) / 2), y = three(81 - 15 * (1 - k));
    const box = (u, v, c) => { g.fillStyle = c; g.fillRect(u + 6, v, w - 12, h); g.fillRect(u + 3, v + 3, w - 6, h - 6); g.fillRect(u, v + 6, w, h - 12); }; g.setTransform(scale, 0, 0, scale, 0, OY); box(x, y + 6, 'rgba(18,48,30,.3)'); box(x, y, '#e3d8bd'); g.fillStyle = '#fffaf0'; g.fillRect(x + 6, y, w - 12, h - 6); g.fillRect(x + 3, y + 3, w - 6, h - 12); g.fillRect(x, y + 6, w, h - 18);
    note.icons.forEach((q, i) => icon(q, W / 2 + (i - (n - 1) / 2) * 45, y + L.length * 18 + 36, img(q).height < 12 ? 2 : img(q).height < 16 ? 1 : .8));
    return () => { tx.font = '12px "Press Start 2P",monospace'; tx.textAlign = 'center'; tx.textBaseline = 'middle'; tx.fillStyle = Skin.v('--ink'); L.forEach((q, i) => tx.fillText(q, W / 2, y + 19 + i * 18)); };
  }
  const poo = (x, y, s = 1) => spr('dirt', x, y + 15 * s, { k: s > 1.3 ? 2 : 1, hot: 1 }), ball = (x, y, s = 1, mud = 0) => spr('t-ball', x, y, { mid: 1, tint: mud ? `rgba(122,80,48,${(Math.round(mud * 5) / 5 * .9).toFixed(2)})` : 0 });
  const dogName = (p, other) => (!other ? 'w-' : S.dog === 'tan' ? 'd-' : 'e-') + p;
  function dog(x, y, s = 1, dir = 1, t = 0, o = {}) {
    const p = o.lie ? 'sleep' : o.sit ? 'sit' : o.still ? 'stand' : Math.floor(t * 9) % 2 ? 'walk1' : 'walk2', f = o.fat || 0; oval(x, y - 1, 40 + 9 * f, 7, 'rgba(18,48,30,.28)');
    spr(dogName(p + '-side', o.c && !['#8a6a4a', '#8d9a5c'].includes(o.c) && o.c !== '#555'), x, y, { flip: dir > 0, k: o.k || 1, kx: 1 + .24 * f, ky: 1 + .08 * f, tint: o.c === '#8d9a5c' ? 'rgba(150,190,70,.42)' : 0 });
  }
  const person = () => Home.person();
  function man(x, y, s, walk, o = {}) { const w = 'p-' + person().who, a = Math.sin(walk) > 0 ? '-w1' : '-w2'; if (!o.rot) oval(x, y - 1, 30, 7, 'rgba(18,48,30,.28)'); spr(w + (o.flail ? '-w1' : walk ? a : '') + '-side', x, y - (o.up || 0), { flip: 1, rot: o.rot, pivot: o.rot ? .45 : 0 }); }

  const api = { own: (n, c) => { mine_[n] = c; }, W, H, g, end, snd, rect, oval, text, score, bar, lives, tell, icon, both, poo, ball, dog, man, beep, spr, img, lawn, sky, homeward, deep, crowd, person, dogName, hiss, rush, words: true, calm, replay: false, shake: v => { shake = v; }, rnd: (a, b) => a + Math.random() * (b - a), pick: a => a[Math.random() * a.length | 0] };
  return { add: q => games.push(q), api, open, play, games, mine: id => B[id]?.[player()] || 0, of: (id, name) => B[id]?.[name] || 0, best: id => { const t = table(id)[0]; return t ? [t[0], t[1]] : null; }, test: { step, paint, get run() { return run; }, get over() { return over; } } };
})();
const G = MiniGames;
