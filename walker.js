// Round 45, 30 Dec. The small dog who walks about: on the first page, and over the button on some pages of the two ways in. Every few seconds he does something else; a tap makes him jump.
// He is the dog the app shows now (kind, colour, puppy or grown), out of the app's own drawings. Walker.html() is his place on a page, Walker.go(root, keep) lets him live there (full.js calls it). With less movement he sits still.
const Walker = window.Walker = (() => {
  const W = 96, H = 48, Z = 2, calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || S.calm, rnd = (a, b) => a + Math.random() * (b - a);
  let stage = null, dog, shade, g, x = 0, y = 0, face = 1, hop = 0, list = [], last = '', at = 0, w = 0, h = 0, raf = 0, t0 = 0, shown = '';
  const html = (c = '') => `<div class="wk_${c}"><i class="wks_" aria-hidden="true"></i><button type="button" class="wkd_" aria-label="The dog. Tap and he jumps"><canvas width="${W}" height="${H}" aria-hidden="true"></canvas></button></div>`;
  const tall = () => h > 150;
  function draw(n) {
    const k = ATLAS.r['w-' + n] ? 'w-' + n : 'w-sit-front3', s = Home.sprite(k); if (!s) return; const mid = ATLAS.mid[k] ?? s.width / 2;
    if (shown !== s) { shown = s; g.clearRect(0, 0, W, H); g.imageSmoothingEnabled = false; g.drawImage(s, Math.round(W / 2 - mid), H - s.height); }
    const X = Math.round(x), Y = Math.round(y); dog.style.transform = `translate(${X - W * Z / 2}px,${Y - H * Z - Math.round(hop)}px) scaleX(${face})`; shade.style.transform = `translate(${X - 24}px,${Y - 4}px) scaleX(${(1 - hop / 70).toFixed(2)})`;
  }
  // one step: f = drawings, ms = time of each, for = how long, to = where, v = how fast, up = how high he jumps, look = to the middle of the page
  function live(dt) {
    if (!list.length) think(); const s = list[0];
    if (!s.on) { s.on = 1; at = 0; if (s.look) face = x < w / 2 ? -1 : 1; if (typeof s.to === 'function') s.to = s.to(); if (s.to) { const dx = s.to[0] - x, dy = s.to[1] - y; if (Math.abs(dx) > 2) face = dx > 0 ? -1 : 1; if (s.turns) s.f = s.f.map(n => n.replace('side', Math.abs(dy) > Math.abs(dx) * 1.3 ? dy > 0 ? 'front3' : 'back3' : 'side')); } }
    at += dt; let done = s.for ? at >= s.for : false;
    if (s.to) { const dx = s.to[0] - x, dy = s.to[1] - y, d = Math.hypot(dx, dy), m = s.v * dt / 1000; if (d <= m) { [x, y] = s.to; done = true; } else { x += dx / d * m; y += dy / d * m; } }
    if (s.up) hop = Math.max(0, Math.sin(Math.PI * Math.min(1, at / s.for)) * s.up); const [n, back] = s.f[Math.floor(at / (s.ms || 1e9)) % s.f.length].split('!'); if (back) face = back === 'l' ? 1 : -1; draw(n); if (done) { hop = 0; list.shift(); }
  }
  const spot = far => { let q; for (let i = 0; i < 9; i++) { q = [rnd(48, w - 48), tall() ? rnd(96, h - 12) : h - 9]; if (Math.hypot(q[0] - x, q[1] - y) > far) break; } return q; };
  const walk = (far = 80) => ({ f: ['walk1-side', 'stand-side', 'walk2-side', 'stand-side'], ms: 130, to: () => spot(far), v: 54, turns: 1 }), run = (far = 150) => ({ f: ['run1-side', 'run2-side'], ms: 110, to: () => spot(far), v: 190 }), rest = (n, ms) => ({ f: [n], for: ms, look: 1 }), hop1 = (up = 20) => ({ f: ['jump-side'], for: 380, up }), pant = (ms, n = 200) => ({ f: ['thirsty-front3', 'sit-front3'], ms: n, for: ms, look: 1 });
  const M = {
    sit: () => [walk(), rest('sit-front3', 1300), rest('sit-front', 1500), rest('sit-front3', 700)],
    pant: () => [walk(), { ...pant(2600, 220), f: ['thirsty-front3', 'thirsty-front3', 'sit-front3'] }],
    bow: () => [walk(), rest('bow-side', 900), hop1(14), rest('bow-side', 600), hop1(22), run()],
    zoom: () => [rest('stand-side', 300), run(), run(), run(), pant(1500)],
    tail: () => [walk(), { f: ['stand-side!l', 'stand-front3!l', 'stand-front!l', 'stand-front3!r', 'stand-side!r', 'stand-back3!r', 'stand-back!r', 'stand-back3!l'], ms: 75, for: 1800 }, rest('sit-front', 1300)],
    sniff: () => [walk(), { f: ['eat-side', 'eat-side', 'stand-side'], ms: 420, for: 2100 }, walk(40), { f: ['eat-side'], for: 900 }],
    nap: () => [walk(), rest('sit-front3', 900), rest('sleep-side', 4200), rest('sit-front3', 700), rest('bow-side', 700)],
    sock: () => { const l = Math.random() < .5, out = l ? -60 : w + 60, f = ['sock1-side', 'sock-side', 'sock2-side', 'sock-side']; return [{ f: ['run1-side', 'run2-side'], ms: 110, to: () => [out, y], v: 190 }, { f: ['stand-side'], for: 900 }, { f, ms: 120, to: () => [w / 2 + rnd(-60, 60), y], v: 70 }, { f: ['sock-side'], for: 1100 }, { f, ms: 90, to: () => [l ? w + 60 : -60, y], v: 110 }, { f: ['stand-side'], for: 700 }]; }
  };
  function think() { let k; const K = Object.keys(M); do { k = K[Math.random() * K.length | 0]; } while (k === last || !last && k !== 'sit'); last = k; list = M[k](); }
  function jump() { if (!stage || calm() || hop) return; x = Math.max(40, Math.min(w - 40, x)); list = [hop1(26), hop1(18), pant(1400)]; }
  function tick(t) {
    if (!stage?.isConnected) { stage = null; raf = 0; return; } raf = requestAnimationFrame(tick); const dt = Math.min(50, t - (t0 || t)); t0 = t; w = stage.offsetWidth; const h0 = h; h = stage.offsetHeight; if (!w) return; if (!y || h !== h0) y = tall() ? h * .6 : h - 9;
    if (calm()) { list = []; hop = 0; x = w * .38; face = -1; draw('sit-front3'); } else live(dt);
  }
  // keep: the same page is drawn again after a choice. He goes on where he was
  function go(root, keep) {
    const s = root.querySelector('.wk_'); if (!s) { stage = null; return; } if (s === stage) return; stage = s; shade = s.children[0]; dog = s.children[1]; g = dog.firstElementChild.getContext('2d'); shown = ''; dog.onclick = jump; if (!keep) { x = (s.offsetWidth || 390) * .38; y = 0; h = 0; hop = 0; list = []; last = ''; }
    Home.ready.then(() => { if (!raf && stage) { t0 = 0; raf = requestAnimationFrame(tick); } });
  }
  return { html, go, jump, get at() { return { x, y, pose: list[0]?.f[0], on: !!stage }; } };
})();
