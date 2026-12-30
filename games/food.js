// Drop it! The seller in front of the market throws food, Max eats whatever comes down. Swipe the bad food away before he gets it.
// Started from brand/games/food.js, written by hand since 27 Dec (round 7): patch.py leaves it alone
G.add({
  id: 'food-2', name: 'Drop it!', get line() { return `The market is giving food away. Swipe the bad food before ${S.name} eats it.`; },
  steps: [[['f-chocolate', 'f-grapes'], 'up', 'Swipe the bad food away', 'It makes dogs very ill. New kinds turn up every round.'], [['f-carrot', 'f-apple'], 'no', 'Leave the good food', 'He eats it himself. If you swipe good food away, more bad food comes.'], [['s-heart'], '', 'Three bad snacks', 'His tummy hurts and it’s game over.']],
  coach: [{ w: 'Swipe this away', i: ['f-chocolate'], ok: s => s.t > 5 }, { w: 'This is good for him. Leave it', i: ['f-carrot', 'f-apple'], ok: s => s.t > 11 }],
  make(a) {
    const { W, H, g, rnd, pick, rect, text, oval, snd } = a, floor = H - 40, GR = 440, SX = 90, feet = floor - 58, HAND = [SX + 48, feet - 101], MAD = 8;       // the seller: where he stands, and where the food leaves his hands
    const good = ['carrot', 'apple', 'steak', 'banana', 'cucumber', 'watermelon', 'broccoli', 'blueberries'], bad = [['chocolate', 'Chocolate'], ['grapes', 'Grapes'], ['onion', 'Onion'], ['sweet', 'Sweets'], ['garlic', 'Garlic'], ['coffee', 'Coffee']];
    // Rounds: two with only chocolate, then every round adds one more bad food
    let t = 0, phase = 'play', pt = 0, round = 1, rt = 0, score = 0, strikes = 0, clean = true, news = 0, full = 0, blow = 0, gust = 5, wind = [0, 0], air = [], items = [], pops = [], trail = [], next = 1.1, queue = [], eaten = [], chew = 0, sick = 0, stroke = 0, piles = [], fx = {}, arm = 0, mad = 0, more = 0, most = 0, hurt = 0;
    const guest = a.guests({ where: 'market', floor }), max = { x: W / 2, dir: 1, fat: 0 }, LONG = 14, GUST = 1.7;
    const known = () => Math.max(1, Math.min(bad.length, round - 1)), fresh = () => round >= 3 && round <= bad.length + 1, foods = () => good.slice(0, Math.min(good.length, 2 + round));
    const hard = () => Math.min(1.4, (round - 1) / 7);
    function fling(e, name, x) {
      // up from his hands, over the top, and down where x says
      const top = rnd(H * .17, H * .44), h = HAND[1] - top, T = Math.sqrt(2 * h / GR) + Math.sqrt(2 * (floor - 170 - top) / GR), to = x === undefined ? rnd(70, W - 40) : x; arm = .4;
      items.push({ e, bad: name, x: HAND[0], y: HAND[1], vx: (to - HAND[0]) / T, vy: -Math.sqrt(2 * GR * h), rot: rnd(-.4, .4), vr: rnd(-3, 3), st: 'fly', z: 1, k: 0 }); a.beep(190, .1, 'triangle', .05, 420);
    }
    const oneBad = () => { const n = known(), b = bad[fresh() && Math.random() < .5 ? n - 1 : Math.random() * n | 0]; return [b[0], b[1]]; };
    function wave() {
      const h = hard(), n = 1 + Math.floor(rnd(0, 1.15 + h * 2.4)), one = Math.random() * n | 0;        // most throws have one thing to swipe
      for (let i = 0; i < n; i++) queue.push(Math.random() < (i === one ? .62 : .2 + h * .12) ? [i * .16, ...oneBad()] : [i * .16, pick(foods()), '']);
      return Math.max(.85, 1.5 - h * .45) * rnd(.9, 1.12);
    }
    const mouth = () => [max.x + max.dir * 40, floor - 54];
    const pop = (s, x, y, c = '#111', z = 26) => pops.push({ s, x, y, c, z, t: 0 });
    function swat(i, dx, dy) {
      const r = Math.hypot(dx, dy) || 1; i.st = 'swat'; i.k = 0; i.vx = dx / r * 760; i.vy = dy / r * 760 - 260; i.vr = 22 * Math.sign(dx || 1); a.beep(700, .12, 'square', .05, 160);
      if (i.bad) { stroke++; most = Math.max(most, stroke); const c = stroke > 1 ? stroke : 1; score += c; pop(stroke > 1 ? ['', '', 'Double!', 'Triple!', 'Four!', 'Five!'][Math.min(5, stroke)] + ' +' + c : '+1', i.x, i.y - 26, '#1c7a30', stroke > 1 ? 34 : 26); if (stroke > 1) snd.good(); }
      else { // good food thrown away: for a while more bad food comes down, on top of what was coming anyway
        mad = MAD; more = .5; a.shake(.2); snd.bad(); pop('That was good food!', Math.max(140, Math.min(W - 140, i.x)), i.y - 26, '#c00', 22); a.tell('Now more bad food comes', 2.2, bad.slice(0, known()).map(q => 'f-' + q[0])); }
    }
    function eat(i) {
      chew = .28; if (!i.bad) { score++; full++; pop('+1', i.x, floor - 110, '#111', 22); a.beep(260, .05, 'square', .04, 180); return; }
      strikes++; hurt++; clean = false; sick = 1; eaten.push(i.bad); a.shake(.35); snd.bad(); pop(i.bad + '!', W / 2, floor - 150, '#c00', 34);
      if (strikes >= 3) { phase = 'outro'; pt = 0; items.forEach(q => { q.st = 'fall'; q.vy = Math.max(0, q.vy); }); queue = []; for (let k = 0; k < 5; k++) items.push({ e: pick(foods()), x: rnd(40, W - 40), y: -40 - k * 90, vx: 0, vy: 0, rot: 0, vr: rnd(-3, 3), st: 'fall', z: 1, k: 0 }); }
    }
    const finish = () => a.end(score, 'Three bad snacks: ' + eaten.join(', ').toLowerCase() + '. If a real dog eats these, tell a grown-up.');
    const show = (m, d) => a.tell(m, d, bad.slice(0, known()).map(q => 'f-' + q[0])); show('Swipe this away', 3);
    return {
      get state() { return { t, score, strikes, items, phase, pt, round, most, hurt, mad, known: known(), max, piles, blow, news }; },
      update(dt) {
        t += dt; pt += dt; news += dt; arm -= dt; chew -= dt; sick = Math.max(0, sick - dt * .7);
        for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .9); for (const p of trail) p.t += dt; trail = trail.filter(p => p.t < .16);
        // every bite of good food makes him a tiny bit rounder
        if (phase === 'play') max.fat += (Math.min(1.35, full / 45) - max.fat) * Math.min(1, dt * 3);
        if (phase === 'play') guest.update(dt);
        if (phase === 'play') {
          rt += dt; if ((next -= dt) <= 0) next = wave(); if (mad > 0) { mad -= dt; if ((more -= dt) <= 0) { more = rnd(.75, 1.15) - hard() * .15; queue.push([0, ...oneBad()]); } }
          for (const q of queue) q[0] -= dt; queue.filter(q => q[0] <= 0).forEach(q => fling(q[1], q[2], q[3])); queue = queue.filter(q => q[0] > 0);
          // the next round starts without stopping: the new food just appears at the top, and comes once on its own
          if (rt > LONG) { rt = 0; if (clean) { score += 5; pop('No bad snacks! +5', W / 2, 212, '#1c7a30', 24); } if (strikes) strikes--; clean = true; round++; show(fresh() ? 'New: ' + bad[known() - 1][1] + '. Swipe these' : 'Round ' + round + '. Swipe these', 3); if (fresh()) { news = 0; const b = bad[known() - 1]; queue = [[.9, b[0], b[1], rnd(120, W - 120)]]; next = 2; a.beep(520, .12, 'square', .05, 1040); } }
          // now and then a gust of wind, from round 3
          if (blow > 0) blow -= dt; else if (round >= 3 && (gust -= dt) <= 0) { gust = rnd(7, 13); blow = GUST; const w = pick([-1, 1]) * rnd(.85, 1), f = 430 + 130 * hard(); wind = [w * f, rnd(-.45, .3) * f]; air = Array.from({ length: 12 }, () => ({ x: rnd(-60, W + 60), y: rnd(130, floor - 40), l: rnd(50, 120), v: rnd(.8, 1.3), leaf: Math.random() < .35 })); a.beep(260, 1.3, 'triangle', .05, 620); }
        } else blow = 0;
        if (blow > 0) for (const l of air) { l.x += wind[0] * 1.5 * l.v * dt; l.y += wind[1] * 1.5 * l.v * dt; if (l.x < -140) l.x = W + 100; if (l.x > W + 140) l.x = -100; }
        // too many bad snacks: he stops eating, his tummy rumbles, and then he needs the toilet. A lot.
        if (phase === 'outro') {
          const once = (k, at, f) => { if (pt >= at && !fx[k]) { fx[k] = 1; f(); } };
          for (const k of [.5, .8, 1.1]) once('r' + k, k, () => a.beep(90, .22, 'sawtooth', .07, 50));
          if (pt > 1.7 && pt < 4.6) { max.fat = Math.max(0, max.fat - dt * .42);
            if (!fx.dir) { fx.dir = max.x > W / 2 ? -1 : 1; fx.drop = 0; } max.dir = fx.dir; max.x += fx.dir * 400 * dt; if (max.x < 50) fx.dir = 1; if (max.x > W - 50) fx.dir = -1;
            if ((fx.drop -= dt) <= 0) { fx.drop = .05; const n = piles.length; piles.push({ x: max.x - max.dir * 46, y: floor - 48, to: floor + 14 - (n % 5) * 5 - Math.min(62, n * 1.1), v: 0 }); a.beep(rnd(150, 250), .08, 'sine', .11, 80); }
          }
          for (const p of piles) if (p.y < p.to) { p.v += 1500 * dt; p.y = Math.min(p.to, p.y + p.v * dt); }
          once('phew', 4.7, () => a.beep(500, .5, 'sine', .07, 260));
        }
        for (const i of items) {
          i.rot += i.vr * dt;
          if (i.st === 'fly') { if (blow > 0) { const k = Math.sin(Math.PI * blow / GUST); i.vx += wind[0] * k * dt; i.vy += wind[1] * k * dt; i.rot += wind[0] * .012 * k * dt; } i.vy += GR * dt; i.x += i.vx * dt; i.y += i.vy * dt; if (i.x < 30 || i.x > W - 30) i.vx *= -.6; i.x = Math.max(30, Math.min(W - 30, i.x)); if (i.vy > 0 && i.y > floor - 170) { i.st = 'eat'; i.x0 = i.x; i.y0 = i.y; i.k = 0; } }
          else if (i.st === 'fall') { const f = floor - 8; if (i.y < f) { i.vy += 900 * dt; i.y = Math.min(f, i.y + i.vy * dt); if (i.y === f && i.vy > 160) { i.y = f - 1; i.vy *= -.35; } } else { i.vr = 0; } }
          else if (i.st === 'eat') { i.k += dt / .2; const [mx, my] = mouth(), k = Math.min(1, i.k); i.x = i.x0 + (mx - i.x0) * k; i.y = i.y0 + (my - i.y0) * k; i.z = 1 - k * .5; if (k >= 1) { i.dead = 1; if (phase === 'play') eat(i); } }
          else { i.k += dt; i.x += i.vx * dt * i.z; i.y += i.vy * dt * i.z; i.vy += 200 * dt; i.z = Math.max(.02, 1 - i.k * 1.35); if (i.k > .72) { i.dead = 1; pops.push({ s: '✦', x: i.x, y: i.y, c: '#fff', z: 22, t: .55 }); } }
        }
        items = items.filter(i => !i.dead);
        const n = items.filter(i => i.st === 'eat' || (i.st === 'fly' && i.vy > 0)).sort((p, q) => (q.st === 'eat') - (p.st === 'eat') || q.y - p.y)[0];
        if (n && phase === 'play') { const d = n.x - max.x; if (Math.abs(d) > 20) max.dir = Math.sign(d); const to = n.x - max.dir * 34, m = to - max.x; max.go = Math.abs(m) > 5; max.x += Math.sign(m) * Math.min(Math.abs(m), 560 * dt); max.x = Math.max(56 + max.fat * 12, Math.min(W - 56 - max.fat * 12, max.x)); } else max.go = false;
        if (phase === 'outro' && pt > 6) finish();
      },
      down(p) { if (phase === 'outro') { if (pt > .6) finish(); return; } guest.tap(p); stroke = 0; trail = [{ x: p.x, y: p.y, t: 0 }]; this.last = p; this.len = 0; },
      move(p) {
        const l = this.last; if (!l || phase !== 'play') return; const dx = p.x - l.x, dy = p.y - l.y, r = Math.hypot(dx, dy); if (r < 3) return; this.len += r; this.last = p; trail.push({ x: p.x, y: p.y, t: 0 }); if (this.len < 14) return;
        for (const i of items) { if (i.st === 'swat' || (i.st === 'eat' && i.k > .6)) continue; const k = Math.max(0, Math.min(1, ((i.x - l.x) * dx + (i.y - l.y) * dy) / (r * r))); if (Math.hypot(l.x + dx * k - i.x, l.y + dy * k - i.y) < (i.bad ? 44 : 30)) swat(i, dx, dy); }
      },
      up() { this.last = null; },
      draw() {
        a.homeward(floor);
        // the market is behind us: the end of a stall, the seller in front of it with his crate, and his arm swings with every throw
        const soon = queue.some(q => q[0] < .2) || (phase === 'play' && next < .2), pose = phase === 'outro' || t < .55 ? 1 : arm > .28 ? 3 : arm > 0 ? 4 : 2;
        a.spr('st-fruit', 18, feet - 18, { back: 1 }); if (pose > 1) a.spr('crate', SX - 40, feet + 12); oval(SX, feet - 1, 32, 6, 'rgba(18,48,30,.28)'); a.spr('seller' + pose, SX + (pose === 2 && soon ? -3 : 0), feet, {});
        if (phase === 'play') guest.draw();
        const em = (e, x, y, z, rot) => e === '🍃' ? rect(x - 4, y - 4, 9, 6, '#a5cb55') : a.spr('f-' + e, x, y, { mid: 1, hot: 1, k: Math.abs(z - 1) < .12 ? 1 : z, rot: Math.round(rot * 5) / 5 });
        for (const i of items) if (i.st === 'swat') em(i.e, i.x, i.y, Math.max(.05, i.z), i.rot);
        if (phase === 'outro') {
          const go = pt > 1.7 && pt < 4.6; for (const p of piles) a.poo(p.x, p.y, 1.15);
          a.dog(max.x + (pt < 1.7 && pt > .4 ? Math.sin(pt * 60) * 2 : 0), floor, 1.45, max.dir, t, { still: !go, fat: max.fat, c: pt > 4.7 ? '#8a6a4a' : '#8d9a5c' });
          rect(0, H * .3 - 40, W, 80, 'rgba(255,255,255,.82)'); text(pt < .5 ? 'No more...' : pt < 1.7 ? 'Grrrumble...' : pt < 4.6 ? 'Uh oh. Toilet!' : 'Phew.', W / 2, H * .3, 40); if (pt > .6) text('Tap to skip', W / 2, H - 14, 15, '#345');
        } else {
          a.dog(max.x, floor, 1.45, max.dir, t, { still: !max.go, fat: max.fat + (chew > 0 ? Math.sin(chew * 22) * .06 : 0), c: sick > 0 ? '#8d9a5c' : '#8a6a4a' });
          const [mx, my] = mouth(), open = items.some(i => i.st === 'eat' || (i.st === 'fly' && i.vy > 0 && i.y > floor - 300)); if (open || chew > 0) { rect(mx - (max.dir > 0 ? 12 : 3), my + 3, 15, open ? 12 : 6 + Math.sin(t * 50) * 3, '#c0443f'); }
        }
        if (blow > 0) { const k = Math.min(1, blow * 2, (GUST - blow) * 3), an = Math.atan2(wind[1], wind[0]); g.globalAlpha = k * .85; g.lineCap = 'round'; for (const l of air) { if (l.leaf) em('🍃', l.x, l.y, .4, l.x * .03); else { g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(l.x, l.y); g.quadraticCurveTo(l.x - Math.cos(an) * l.l * .5, l.y - Math.sin(an) * l.l * .5 - 9, l.x - Math.cos(an) * l.l, l.y - Math.sin(an) * l.l); g.stroke(); } } g.globalAlpha = 1; g.lineCap = 'butt'; }
        for (const i of items) if (i.st !== 'swat') em(i.e, i.x, i.y, i.z, i.rot);
        if (trail.length > 1) { g.strokeStyle = '#fff'; g.lineCap = 'round'; for (let i = 1; i < trail.length; i++) { g.lineWidth = 12 * (1 - trail[i].t / .16) + 1; g.beginPath(); g.moveTo(trail[i - 1].x, trail[i - 1].y); g.lineTo(trail[i].x, trail[i].y); g.stroke(); } g.lineCap = 'butt'; }
        for (const p of pops) text(p.s, p.x, p.y - p.t * 40, p.z, p.c);
        a.score(score); a.lives(3 - strikes); if (mad > 0 && phase === 'play') a.bar(mad / MAD, true);
      }
    };
  }
});
