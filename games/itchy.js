// Started from brand/games/itchy.js, written by hand since 27 Dec (round 13): patch.py leaves it alone
// Round 13: no paths any more. Every dog walks a line of his own over the grass, in any direction.
// Itchy! Lots of dogs walk by. Some have a tick. Tap those before the time is up.
G.add({
  id: 'itchy-2', name: 'Itchy!', line: 'Which dogs have a tick? Find them in time.',
  steps: [[['i-tick'], '', 'Look for a tick', 'A small dark bug on the fur of a dog.'], [['e-stand-side'], 'yes', 'Tap that dog', 'You take the tick off and the dog feels better.'], [['i-daisy', 'i-mud'], 'no', 'Not every spot is a tick', 'A wrong tap costs 2 seconds.'], [['@bar'], '', 'Find them all before time runs out', 'Then the next round starts, with more dogs.']],
  coach: [{ w: 'Find a dog with this on the fur, and tap', i: ['i-tick'], ok: s => s.score >= 1 }],
  make(a) {
    const { W, H, g, rnd, pick, rect, text, oval, snd } = a, TOP = 106, DW = 96, DH = 84;       // one dog is drawn 96 wide, 84 high, feet at the bottom
    // every dog is solid and as strong in colour as the others. tint: his coat, see FUR in shell.js. d, l: the loose hairs at the end
    const COATS = [{ d: '#8a5c33', l: '#dba76c' }, { d: '#c4a477', l: '#f6e8ca', tint: 'cream' }, { d: '#b86a26', l: '#f2b45e', tint: 'gold' }, { d: '#65707b', l: '#b7c0c8', tint: 'grey' }, { d: '#6a3a1f', l: '#b97e52', tint: 'brown' }];
    const line = (q, pts, w, c) => { q.strokeStyle = c; q.lineWidth = w; q.lineCap = 'round'; q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); q.stroke(); };
    const egg = (q, x, y, rx, ry, c, r = 0) => { q.fillStyle = c; q.beginPath(); q.ellipse(x, y, rx, ry, r, 0, 7); q.fill(); };
    const tick = (x, y, k = 1) => a.spr('i-tick', x, y, { mid: 1, k });
    const LIKE = [['Just mud', 'i-mud'], ['Hello, ladybird!', 'i-lady'], ['Only a leaf', 'i-leaf'], ['A daisy', 'i-daisy']];
    // where a tick (or a daisy) can sit: a spot on his body, from -1 to 1 across and down. BODY says where that is for each way he can stand: middle and half size, from between his feet
    const seat = () => { const w = rnd(0, 6.3), r = Math.sqrt(Math.random()) * .95; return [Math.cos(w) * r, Math.sin(w) * r]; }, BODY = { side: [-8, -37, 25, 8], front3: [0, -31, 14, 9], front: [0, -30, 13, 10], back3: [2, -32, 19, 8], back: [0, -32, 13, 11] };

    // his line: in at one edge, out at another, with one or two bends in it. No two are the same
    const edge = e => e === 0 ? [-60, rnd(TOP + 96, H + 20)] : e === 1 ? [W + 60, rnd(TOP + 96, H + 20)] : [rnd(20, W - 20), H + 104];
    // of twelve lines he takes the one that keeps furthest from where the others walk
    function way(d) {
      let best = -1; for (let k = 0; k < 12; k++) { const e = Math.random() * 3 | 0, o = (e + 1 + (Math.random() * 2 | 0)) % 3, m = () => [rnd(-W * .15, W * 1.15), rnd(TOP + 30, H + 60)], P = [edge(e), m(), m(), edge(o)], mid = [.2, .4, .6, .8].map(u => on(P, u)); let s = 1e9; for (const q of dogs) if (q !== d && q.mid) for (const [i, a] of mid.entries()) s = Math.min(s, Math.hypot(a[0] - q.mid[i][0], (a[1] - q.mid[i][1]) * 1.2), Math.hypot(a[0] - q.x, a[1] - q.y)); if (s > best) { best = s; d.P = P; d.mid = mid; } }
      let l = 0, x = d.P[0]; for (let i = 1; i < 13; i++) { const z = on(d.P, i / 12); l += Math.hypot(z[0] - x[0], z[1] - x[1]); x = z; } d.len = l; d.u = 0;
    }
    const on = (P, u) => { const w = 1 - u; return [0, 1].map(i => w * w * w * P[0][i] + 3 * w * w * u * P[1][i] + 3 * w * u * u * P[2][i] + u * u * u * P[3][i]); };
    // one step along it. Which way he goes says which side of him you see
    function walk(d, dt) { const [x, y] = on(d.P, d.u), q = on(d.P, d.u + .02), dx = q[0] - x, dy = q[1] - y, l = Math.hypot(dx, dy) || 1; d.x = x; d.y = Math.max(TOP + 78, y); if (dt) d.u += dt * d.v / Math.max(l / .02, d.len * .45); if (d.u >= 1) way(d); const ax = Math.abs(dx), ay = Math.abs(dy); if (ax > 3 || ax > ay * .3) d.dir = dx > 0 ? 1 : -1; const v = ay < ax * .55 ? 'side' : ay * .34 > ax ? dy > 0 ? 'front' : 'back' : dy > 0 ? 'front3' : 'back3'; if (v !== d.view && (d.turn = (d.turn || 0) + dt) > .12 || !dt) { d.view = v; d.turn = 0; } else if (v === d.view) d.turn = 0; }

    let t = 0, phase = 'play', pt = 0, round = 0, score = 0, clock = 20, full = 20, dogs = [], idle = 0, news = 0, pops = [], fluff = [], got = [], missed = [], fx = {};
    const left = () => dogs.filter(d => d.tick).length;
    function fill() {
      round++; news = 0; a.tell(round === 1 ? 'Find the ticks' : 'Round ' + round + (round === 2 ? '. Not all spots are ticks' : round === 4 ? '. One has the zoomies' : ''), 2.2, ['i-tick']); idle = 0; full = clock = round < 3 ? 25 : Math.max(9, 20 - Math.max(0, round - 7) * 1.4); dogs = [];
      const n = Math.min(27, 10 + round * 2), coats = Math.min(COATS.length, round); for (let i = 0; i < n; i++) { const d = { v: Math.min(120, 34 + round * 7) * rnd(.75, 1.3), coat: round < 3 ? (Math.random() < .3 ? coats - 1 : 0) : Math.random() * coats | 0, step: rnd(0, 6), stop: 0, happy: 0, sulk: 0, bits: [], view: 'side', dir: 1 }; let far = -1, P, mid, len, u; for (let k = 0; k < 14; k++) { way(d); d.u = rnd(.12, .8); const [x, y] = on(d.P, d.u); let s = x < 30 || x > W - 30 || y > H - 10 ? 0 : 400; for (const q of dogs) s = Math.min(s, Math.hypot(x - q.x, (y - q.y) * 1.15)); if (s > far) { far = s; ({ P, mid, len, u } = d); } } Object.assign(d, { P, mid, len, u }); walk(d, 0); dogs.push(d); }
      // some have a tick. From round 3 most of the others carry something that only looks a bit like one
      const mix = dogs.slice().sort(() => Math.random() - .5), T = Math.min(10, 2 + round, dogs.length >> 1); mix.forEach((d, i) => { if (i < T) d.tick = { p: seat(), r: rnd(-3, 3), s: 1 }; if (round > 1 && Math.random() < Math.min(.85, .12 + round * .14)) for (let q = 0, m = round > 4 ? 1 + (Math.random() * 2 | 0) : 1; q < m; q++) { const p = seat(); if (!d.tick || Math.hypot(p[0] - d.tick.p[0], p[1] - d.tick.p[1]) > .85) { const L = pick(LIKE); d.bits.push({ p, r: rnd(-3, 3), s: rnd(.7, 1), d: L[1], n: L[0] }); } } });
      // from round 4 one of them has the zoomies
      if (round > 3) { const z = pick(dogs); z.v *= 2.2; z.zoom = 1; if (!z.tick) z.tick = { p: seat(), r: 0, s: 1 }; }
    }
    // a spot on his body, on the screen
    const see = d => d.stop > 0 ? 'side' : d.view, at = (d, p) => { const B = BODY[see(d)]; return [d.x - d.dir * (B[0] + p[0] * B[2]), d.y - lift(d) + B[1] + p[1] * B[3]]; }, lift = d => d.happy > 0 ? Math.abs(Math.sin(d.happy * 9)) * 16 : 0;
    const pop = (s, x, y, c = '#111', z = 22) => pops.push({ s, x, y, c, z, t: 0 });
    const guest = a.guests({ where: 'party', top: TOP }); fill();
    const finish = () => a.end(score, 'You missed ' + (missed.length === 1 ? 'one tick' : missed.length + ' ticks') + '. Found a tick on a real dog? Don\'t pull it, tell a grown-up.');
    function drawDog(d) {
      const c = COATS[d.coat], x = d.x; if (x < -DW || x > W + DW || d.y > H + DH + 20) return; const stop = d.stop > 0, wild = phase === 'outro' && pt > 1.9 && pt < 4.8 && d.tick, y = d.y - lift(d), still = phase === 'outro' || d.sulk > 0;
      oval(x, d.y - 1, see(d) === 'side' ? 40 : 27, 6, 'rgba(18,48,30,.26)'); a.spr('e-' + (stop || wild ? Math.floor(t * 14) % 2 ? 'lift' : 'stand' : still ? 'stand' : Math.floor(d.step * .55) % 2 ? 'walk1' : 'walk2') + '-' + (wild ? 'side' : see(d)), x, y, { flip: d.dir > 0, tint: c.tint, hot: 1 });
      for (const b of d.bits) { const [X, Y] = at(d, b.p); a.spr(b.d, X, Y, { mid: 1 }); } if (d.tick) { const [X, Y] = at(d, d.tick.p); tick(X, Y); }
      if (stop) { const [X, Y] = at(d, d.tick ? d.tick.p : [0, 0]); g.fillStyle = '#e8503f'; for (const s of [-1, 1]) for (const R of [21, 30]) g.fillRect(X + s * (R + Math.round(Math.sin(t * 26)) * 3) - 1.5, Y - 9, 3, 18); }
    }
    return {
      get state() { return { t, phase, pt, round, score, clock, dogs, at, left: left() }; },
      update(dt) {
        t += dt; pt += dt; news += dt; for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < 1); for (const k of got) k.k += dt / .5; got = got.filter(k => k.k < 1);
        if (phase !== 'outro') for (const d of dogs) { d.happy -= dt; d.sulk -= dt; if (d.stop > 0) { d.stop -= dt; continue; } walk(d, dt); d.step += dt * d.v * .16; }
        if (phase === 'play') {
          clock -= dt; idle += dt; guest.update(dt);
          // now and then one that itches stops to scratch: that is the clue
          if (idle > 5.5 + round * .5) { idle = 2; const o = dogs.filter(d => { return d.tick && d.x > 50 && d.x < W - 50 && d.y < H - 6; }); if (o.length) { pick(o).stop = 1.1; a.beep(330, .1, 'triangle', .05, 250); } }
          if (clock < 5 && Math.floor(clock * 2) !== fx.b) { fx.b = Math.floor(clock * 2); snd.tick(); }
          if (!left()) { const b = Math.ceil(clock / 4); score += b; pop('All found! +' + b, W / 2, H * .45, '#1c7a30', 34); snd.win(); phase = 'clear'; pt = 0; }
          else if (clock <= 0) { clock = 0; phase = 'outro'; pt = 0; missed = dogs.filter(d => d.tick); snd.bad(); // bring the ones you missed on to the screen
            for (const d of missed) { d.x = Math.max(52, Math.min(W - 52, d.x)); d.y = Math.min(H - 8, d.y); d.view = 'side'; } }
        }
        if (phase === 'clear' && pt > 1) { phase = 'play'; pt = 0; fill(); }
        if (phase === 'outro') {
          if (pt > 1.9 && pt < 4.8) { if ((fx.f = (fx.f || 0) - dt) <= 0) { fx.f = .03; const d = pick(missed), [x, y] = at(d, seat()); fluff.push({ x, y, vx: rnd(-200, 200), vy: rnd(-360, -60), r: rnd(0, 6), s: rnd(.6, 1.3), c: COATS[d.coat], to: H - rnd(4, 44) }); } if ((fx.s = (fx.s || 0) - dt) <= 0) { fx.s = .09; a.beep(rnd(120, 190), .05, 'sawtooth', .05, 80); } }
          for (const f of fluff) if (f.y < f.to) { f.vy += 420 * dt; f.vx *= 1 - dt; f.x = Math.max(6, Math.min(W - 6, f.x + f.vx * dt)); f.y = Math.min(f.to, f.y + f.vy * dt); f.r += dt * 4; }
          if (pt > 5.8) finish();
        }
      },
      down(p) {
        if (phase === 'outro') { if (pt > .8) finish(); return; } if (phase !== 'play') return;
        // a finger on the tick always counts, then any dog under the finger, the front one first
        let d = null, best = 30; for (const o of dogs) if (o.tick) { const [x, y] = at(o, o.tick.p), q = Math.hypot(x - p.x, y - p.y); if (q < best) { best = q; d = o; } }
        if (!d) d = dogs.filter(o => Math.abs(p.x - o.x) < (see(o) === 'side' ? 48 : 30) && p.y > o.y - DH && p.y < o.y + 6).sort((m, n) => n.y - m.y)[0]; if (!d) return void guest.tap(p);
        if (d.tick) { const [x, y] = at(d, d.tick.p); got.push({ x, y, k: 0 }); d.tick = null; d.stop = 0; d.happy = 1; score++; idle = 0; pop('Got it! +1', x, y - 34, '#1c7a30', 24); snd.good(); }
        else if (d.happy <= 0) { clock = Math.max(.01, clock - 2); d.sulk = .8; a.shake(.15); a.beep(200, .12, 'square', .05, 130); pop((d.bits.length ? d.bits[0].n : 'No tick on me') + '. 2 seconds gone', p.x, p.y - 40, '#b3261e', 18); }
      },
      draw() {
        a.sky(TOP - 6); a.lawn(TOP - 6); if (phase === 'play') guest.draw(); dogs.sort((m, n) => m.y - n.y);
        for (const d of dogs) if (phase !== 'outro' || !d.tick) drawDog(d); if (phase === 'outro') missed.forEach(drawDog);
        if (phase === 'outro' && pt < 1.9) for (const d of missed) { const [x, y] = at(d, d.tick.p); g.strokeStyle = '#c81e14'; g.lineWidth = 4; g.beginPath(); g.arc(x, y, 20 + Math.sin(t * 9) * 2, 0, 7); g.stroke(); }
        for (const f of fluff) { g.save(); g.translate(f.x, f.y); g.rotate(f.r); g.fillStyle = f.r % 2 > 1 ? f.c.d : f.c.l; g.fillRect(-6 * f.s, -2, 12 * f.s, 4); g.restore(); }
        const n = phase === 'outro' ? missed.length : left(); a.score(score); a.bar(clock / full, clock < 5); if (a.words) { oval(W - 60, 28, 18, 18, '#1d3b3a'); oval(W - 60, 28, 15, 15, '#fffaf0'); a.icon('i-tick', W - 60, 28); } text(n, W - 12, 28, 34, '#111', 'right');
        for (const k of got) { const q = k.k * k.k, z = 1 + Math.sin(k.k * 3.14) * 1.6; tick(k.x + (W - 60 - k.x) * q, k.y + (28 - k.y) * q, z); }
        for (const p of pops) text(p.s, Math.max(70, Math.min(W - 70, p.x)), Math.max(TOP + 24, p.y - p.t * 24), p.z, p.c);
        if (phase === 'outro') { a.tell(pt < 1.9 ? (missed.length === 1 ? 'You missed this one' : 'You missed these') : pt < 4.8 ? 'Itchy, itchy, itchy!' : 'Fur everywhere.', .3); if (pt > .8) text('Tap to skip', W / 2, H - 16, 15, '#123'); }
      }
    };
  }
});
