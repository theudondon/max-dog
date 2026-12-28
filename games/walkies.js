// Squirrel: Max saw a squirrel and runs after him along a path cut through a dense forest. Low camera, trees rushing past on both sides,
// fallen trees, low branches, stumps, rocks and puddles in the way, biscuits that fill a sprint, a dive to catch him.
// Started from brand/games/walkies.js, written by hand since 27 Dec (round 7): patch.py leaves it alone. Round 7 also made it easier: slower, more room, softer bumps
G.add({
  id: 'walkies-2', name: 'Squirrel', get line() { return `${S.name} saw a squirrel. Catch him!`; },
  steps: [[['@left', '@right'], '', 'Swipe left or right', 'To dodge, and to turn at a corner.'], [['@up'], '', 'Swipe up', 'To jump over a fallen tree. Close to the squirrel it catches him.'], [['@down'], '', 'Swipe down', 'To slide under a branch.'], [['t-treat'], '', 'Take the biscuits', '18 make him sprint.'], [['t-squirrel'], '', 'Don’t let him get away', 'Bump into something and he is further ahead.']],
  coach: [{ w: 'Take the biscuits: they make him sprint', i: ['t-treat'], from: 7, ok: s => s.t > 10 }],
  make(a) {
    const { W, H, g, rnd, pick, text, snd, calm } = a, LANE = 2.2, HALF = 3.5, DEG = Math.PI / 2, SEE = 150, FULL = 18;
    let t = 0, level = 1, caught = 0, points = 0, mode = 'walk', mt = 0, hits = 0, msg = '', msgT = 0, power = 0, sprint = 0, kick = 0, ph = 0, dodgeT = 9, wet = 0, back = 0, bits = [];
    // ---- the path: straight pieces joined by corners. It only goes ahead, left or right, so it never crosses itself.
    let segs = [];
    const dirX = h => Math.sin(h * DEG), dirZ = h => Math.cos(h * DEG);
    const vBase = () => Math.min(33, 17 + 1.6 * (level - 1)), tGap = () => Math.max(.72, 1.5 - .1 * (level - 1));
    const startGap = () => Math.min(46, 27 + 2.5 * (level - 1)), lose = () => startGap() + 30, close = () => 1.65 + (sprint > 0 ? 4.4 : 0);
    function addSeg() {
      const p = segs[segs.length - 1]; let h = 0, x = 0, z = 0, s0 = 0;
      if (p) { x = p.x + dirX(p.h) * p.L; z = p.z + dirZ(p.h) * p.L; s0 = p.s0 + p.L; h = p.h ? 0 : pick([-1, 1]); p.turn = h > p.h ? 'right' : 'left'; p.both = level >= 4 && Math.random() < .4; }
      const s = { h, x, z, s0, L: Math.round((p ? rnd(5.6, 8) * vBase() : 230) / 12) * 12, rows: [], treats: [], filled: 0 }; segs.push(s); return s;
    }
    const segAt = s => { let i = segs.length - 1; while (i > 0 && segs[i].s0 > s) i--; return i; };
    const last = () => { const q = segs[segs.length - 1]; return q.s0 + q.L; };
    let me = { i: 0, d: 0, x: 0, lane: 0, y: 0, vy: 0, slide: 0, ang: 0, f: 1, down: 0, q: null, dive: 0 }, gap = 2.6, minGap = 0;
    let pup = { x: 1.3, lane: 0, y: 0, vy: 0, slide: 0, ang: 0 }, safe = 0;
    const S = () => segs[me.i].s0 + me.d;

    // ---- what's in the way. safe = the lane Max takes, act = what he does there
    // big: only go round it (stump, rock, brambles). low: go round it or jump (branch, pool). Over the whole path: log (jump), bar (a low branch, slide)
    const BIG = ['stump', 'rock', 'brambles'], big = l => ({ lane: l, type: pick(BIG), flip: Math.random() < .5 }), low = l => ({ lane: l, type: pick(['branch', 'pool']), flip: Math.random() < .5 });
    function row(s) {
      const kinds = ['big', 'big', 'low', 'low', 'log', 'bar']; if (level >= 2) kinds.push('big', 'low', 'log', 'bar'); if (level >= 3) kinds.push('two', 'pools'); if (level >= 5) kinds.push('two', 'mix'); if (level >= 7) kinds.push('two', 'mix');
      const k = pick(kinds), others = [-1, 0, 1].filter(l => l !== safe), r = { s, k, items: [], act: null, done: false };
      if (k === 'log' || k === 'bar') { r.items.push({ lane: 0, type: k, full: 1, flip: Math.random() < .5 }); r.act = k === 'log' ? 'jump' : 'slide'; }
      else if (k === 'mix') { r.act = 'jump'; r.items.push(low(safe)); others.forEach(l => r.items.push(big(l))); }
      else {
        const go = safe === 0 ? pick([-1, 1]) : 0, third = [-1, 0, 1].find(l => l !== safe && l !== go);       // the lane you are probably in is blocked, the one beside it is free
        r.items.push(k === 'low' || k === 'pools' ? low(safe) : big(safe)); if (k === 'two') r.items.push(big(third)); if (k === 'pools') r.items.push(low(third)); safe = go;
      }
      r.safe = safe; return r;
    }
    function fill(from) {
      const v = vBase();
      for (const q of segs) {
        const clear = q.h === segs[0].h && q === segs[0] ? .6 : 1.65;     // after a corner the path is free for more than a second and a half, and just before one there is room to swipe
        let s = Math.max(from, q.filled || 0, q.s0 + v * clear); const stop = q.s0 + q.L - v * 1.05;
        if (q.s0 + v * clear >= s) safe = 0;                              // corners put everybody back in the middle
        while (s < stop) {
          const r = row(s); q.rows.push(r);
          // biscuits show the way: along the free lane, or in an arc over a log
          if (r.act !== 'slide' && Math.random() < .9) for (let i = -2; i <= 2; i++) q.treats.push({ s: s + i * v * .075, lane: r.safe, y: r.act === 'jump' ? 1.5 - i * i * .22 : .55 });
          s += v * tGap() * rnd(.95, 1.2);
        }
        q.filled = q.s0 + q.L;
      }
    }
    function more() { while (last() < S() + SEE + 90) addSeg(); if (mode === 'chase') fill(0); while (me.i > 1) { segs.shift(); me.i--; } }
    const say = (m, d = 1.1) => { msg = m; msgT = d; a.tell(m, d + .2); };
    addSeg(); more();
    function bolt() {
      mode = 'bolt'; mt = 0; say('Squirrel!', 1); a.beep(1200, .2, 'square', .05, 1900); hits = 0;
      segs.forEach(q => { q.rows = []; q.treats = []; q.filled = 0; });
      safe = 0; fill(S() + vBase() * 2.3); minGap = startGap();
    }
    // ---- falling over. How long it takes, how fast you still go at the start, and where that goes to
    const FALLS = { pool: [1.45, .2, .01], stump: [1.3, .1, .01], rock: [1.3, .1, .01], bar: [1.3, .12, .01], branch: [1.15, .5, .06], log: [1.25, .12, .03], brambles: [1.1, .3, .16], turn: [1.35, .1, .01], wrong: [1.35, .1, .01] };
    const LEAF = ['#5a9142', '#86bd58', '#3d6c30', '#d9a441'], DUST = ['#e6c795', '#d9b586', '#c0945f'], WATER = ['#7fbdea', '#e6f6ff', '#4f9ad0', '#b9e2fa'];
    // little squares that fly about: r to the right, f forward, y up
    function burst(n, C, wide, high, o = {}) { if (calm) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) { const e = i * 2.399 + t; bits.push({ r: (o.r || 0) + Math.cos(e) * .3, f: Math.sin(e) * .3, y: o.y || .1, vr: Math.cos(e) * wide * rnd(.3, 1), vf: Math.sin(e) * wide * .5 * rnd(.3, 1), vy: high * rnd(.45, 1), c: pick(C), w: rnd(.07, .15) * (o.w || 1), t: rnd(.45, .9), g: o.g || 15 }); } }
    const over = (n, f) => { const F_ = me.fall; if (F_.t >= n && F_.n < n) { F_.n = n; f(); } };
    function falling(dt) {
      const F_ = me.fall; F_.t += dt; const T = F_.t, k = F_.k;
      if (k === 'pool') { over(.42, () => { wet = 3; a.shake(.35); burst(34, WATER, 6, 9.5, { w: 1.4 }); a.beep(900, .3, 'triangle', .1, 160); a.beep(240, .35, 'sawtooth', .04, 60); }); over(.8, () => { a.beep(620, .09, 'sawtooth', .05, 420); setTimeout(() => a.beep(620, .12, 'sawtooth', .05, 400), 130); }); over(1.12, () => { burst(14, WATER, 4, 5, { y: 1 }); snd.up(); }); }
      else if (k === 'stump' || k === 'rock' || k === 'bar') { over(.34, () => { a.shake(.3); burst(12, DUST, 4, 3); a.beep(90, .16, 'square', .08, 45); }); for (const [i, n] of [.5, .68, .86].entries()) over(n, () => a.beep(1300 + i * 220, .07, 'sine', .035)); }
      else if (k === 'branch') { over(.24, () => { a.shake(.3); burst(14, DUST, 4, 4); a.beep(90, .16, 'square', .08, 45); }); if (T > .24 && T < .7 && Math.random() < dt * 40) burst(2, DUST, 2.5, 2); }
      else if (k === 'log') { over(.2, () => a.beep(200, .1, 'square', .06, 110)); over(1.0, () => { burst(10, DUST, 3, 3); a.beep(90, .12, 'square', .07, 45); }); }
      else if (k === 'brambles') { for (const n of [.01, .34, .67]) over(n, () => { burst(6, LEAF, 3, 5); a.beep(880, .14, 'triangle', .06, 1300); }); }
      else { over(.22, () => { a.shake(.3); burst(20, LEAF, 5, 8, { y: .6 }); a.beep(500, .2, 'sawtooth', .04, 120); }); if (T > .3 && T < .95 && Math.random() < dt * 16) burst(1, LEAF, 3, 6, { y: 1 }); over(.98, () => { burst(12, LEAF, 4, 6, { y: .6 }); snd.up(); }); }
      if (me.down <= .02) { me.fall = null; if (k !== 'pool' && k !== 'branch' && me.y <= 0) { me.vy = 7.4; me.y = .02; } }      // up again, with a hop over what lay there
    }
    function hit(o) {
      const pool = o === 'pool', [long, f, keep] = FALLS[o]; hits++; a.shake(pool ? .1 : .4); if (pool) a.beep(700, .4, 'sine', .07, 1500); else if (o === 'bar') { a.beep(140, .1, 'square', .08, 90); a.beep(260, .5, 'triangle', .08, 90); } else snd.bad();
      me.down = long; me.f = f; me.ft = keep; me.fall = { k: o, t: 0, n: 0 }; me.y = me.vy = me.slide = 0; me.loss = ((pool ? 6 : 8.5) + hits * 1) * Math.min(1, .5 + level * .16); me.lossT = me.down;
      if (o === 'brambles' || o === 'turn' || o === 'wrong') burst(16, LEAF, 4, 6); else if (!pool) burst(9, DUST, 3, 3);
      say({ pool: 'Splash!', stump: 'Mind the stump!', rock: 'A rock!', brambles: 'Ouch! Brambles', branch: 'Tripped!', log: 'Jump over the tree!', bar: 'Slide under it!', turn: 'Missed the turn!', wrong: 'Wrong way!' }[o], .9);
    }
    // turn the corner; the leftover distance becomes a sideways offset, so nothing jumps
    function turn() { const q = segs[me.i], r = q.L - me.d, right = q.turn === 'right'; me.i++; me.d = right ? me.x : -me.x; me.x = right ? r : -r; me.lane = 0; me.q = null; }
    function catchHim(dive) {
      caught++; const n = 100 + (hits ? 0 : 50) + (dive ? 25 : 0); points += n; mode = 'caught'; mt = 0; me.dive = dive ? .55 : 0; me.down = 0; me.slide = 0; me.lane = 0; sprint = 0;
      for (const s of segs) { s.rows = []; s.treats = []; } say((dive ? 'What a dive! +' : 'Got him! +') + n, 1.4); snd.win();
    }
    function jump() { if (me.y <= .01 && me.down < .25) { me.fall = null; me.vy = 9.6; me.y = .02; me.slide = 0; snd.up(); } else if (me.y > 0) me.buf = .16; }
    function pupMove(dt) {
      const s = S() + gap, i = segAt(s), q = segs[i]; let want = 0, act = null;
      if (mode === 'walk' || mode === 'caught') { pup.x += (me.x + 1.3 - pup.x) * dt * 8; pup.y = Math.max(0, pup.y - dt * 4); pup.slide = 0; }
      else {
        const n = q.rows.find(r => r.s > s - 1), v = vBase();
        if (n && n.s - s < v * .5) { want = n.safe; if (n.act && n.s - s < v * .2) act = n.act; } else want = pup.lane;
        if (q.s0 + q.L - s < v * .4) want = 0; pup.lane = want; pup.x += (want * LANE - pup.x) * Math.min(1, dt * 12);
        if (act === 'jump' && pup.y <= 0) { pup.vy = 9.6; pup.y = .01; } if (act === 'slide') pup.slide = .35;
        if (pup.y > 0) { pup.y += pup.vy * dt; pup.vy -= 31 * dt; if (pup.y < 0) pup.y = 0; } pup.slide -= dt;
      }
      pup.ang += (q.h * DEG - pup.ang) * Math.min(1, dt * 14);
    }
    // surprises (round 18): something crosses the path far ahead, or stands at the edge and looks. Nothing to avoid, it is gone before you are there
    let vis_ = null, visT = rnd(6, 10), visL = '';
    function visit(dt) {
      if (vis_) { vis_.t += dt; if (S() > vis_.s + 3 || vis_.t > 6) { if (!MiniGames.guests.seen(vis_.k)) MiniGames.guests.found(vis_.k); vis_ = null; visT = rnd(9, 15); } return; }
      if (mode !== 'chase' || !MiniGames.guests.on || (visT -= dt) > 0) return; const k = pick(['rabbit', 'owl', 'owl', 'cat', 'mole', 'hog'].filter(q => q !== visL)), at = S() + (k === 'mole' || k === 'hog' ? 60 : 21 + vBase() * .45), q = segs[segAt(at)], d = at - q.s0; if (d < 6 || q.L - d < 7 || at > q.s0 + q.L) { visT = .3; return; }
      vis_ = { k, s: at, side: pick([-1, 1]), t: 0 }; visL = k; if (k === 'owl') a.beep(420, .22, 'sine', .05, 360);
    }
    const spot = (w, o) => [w.s, o.full ? 0 : o.lane * LANE];
    return {
      get state() { return { t, level, mode, gap, points, hits, power, sprint, v: vBase() * me.f, me, segs, S: S(), vBase: vBase(), close: close() }; },
      update(dt) {
        t += dt; mt += dt; msgT -= dt; sprint -= dt; dodgeT += dt; wet -= dt; me.dive -= dt; const walk = mode === 'walk' || mode === 'caught'; let v;
        kick += ((sprint > 0 ? 1 : 0) - kick) * Math.min(1, dt * 6);
        if (mode === 'walk') { v = 4; if (mt > (caught ? .55 : a.replay ? .7 : 1.5)) bolt(); }
        else if (mode === 'caught') { v = Math.max(4, vBase() * (1 - mt * 1.5)); if (mt > 1.4) { mode = 'walk'; mt = 0; level++; say('Level ' + level, 1); } }
        else { me.f += me.down > .2 ? (me.ft - me.f) * Math.min(1, dt * 4) : (1 - me.f) * Math.min(1, dt * 5); v = vBase() * me.f * (1 + kick * .4); }
        me.down -= dt; if (me.fall) falling(dt); { const to = me.fall ? { stump: 1.7, rock: 1.7, bar: 1.1, log: .35 }[me.fall.k] || 0 : 0; back += (to - back) * Math.min(1, dt * (to ? 8 : 6)); } if (walk && me.fall) me.fall = null;
        for (const b of bits) { b.t -= dt; b.vy -= b.g * dt; b.y += b.vy * dt; b.r += b.vr * dt; b.f += (b.vf - v * .9 * (b.y > .02 ? .35 : 1)) * dt; if (b.y < .02) { b.y = .02; b.vy = b.vr = b.vf = 0; } } bits = bits.filter(b => b.t > 0); if (wet > 0 && !me.fall && Math.random() < dt * 14) bits.push({ r: rnd(-.5, .5), f: 0, y: rnd(.4, 1.6), vr: 0, vf: 0, vy: 0, c: pick(WATER), w: .08, t: .5, g: 14 });
        if (mode === 'bolt') { const k = Math.min(1, mt / 1.3); v = 4 + (vBase() - 4) * k; gap = 2.6 + (startGap() - 2.6) * k * k * (3 - 2 * k); if (k >= 1) { mode = 'chase'; mt = 0; me.f = 1; } }
        const before = S(); me.d += v * dt;
        if (mode === 'chase') { gap += (me.down > 0 ? me.loss / me.lossT : -close()) * dt; minGap = Math.min(minGap, gap); }
        if (walk) gap += (2.6 - gap) * dt * 7;
        // corners
        const q = segs[me.i], r = q.L - me.d;
        if (q.turn) {
          if (walk || mode === 'bolt') { if (r <= 0) turn(); }
          else if (me.q && r < 2.4) { if (me.q === q.turn) { turn(); snd.good(); } else { turn(); hit('wrong'); } }
          else if (r < -2.8) { turn(); if (sprint <= 0) hit('turn'); }
        }
        // me
        me.x += (me.lane * LANE - me.x) * Math.min(1, dt * 15); if (me.buf > 0) me.buf -= dt;
        if (me.y > 0) { me.y += me.vy * dt; me.vy -= 31 * dt; if (me.y <= 0) { me.y = 0; if (me.buf > 0) { me.buf = 0; jump(); } } } me.slide -= dt;
        me.ang += (segs[me.i].h * DEG - me.ang) * Math.min(1, dt * 13);
        { const old = ph; ph += dt * (walk ? 1.45 : 1.5 + v * .058); if (!walk && me.y <= 0 && me.slide <= 0 && me.down <= 0 && Math.floor(ph * 2 + .9) !== Math.floor(old * 2 + .9)) { a.beep(95, .045, 'triangle', .07, 55); burst(sprint > 0 ? 4 : 2, DUST, 1.2, 2.2); } if (me.slide > 0 && me.y <= 0 && Math.random() < dt * 40) burst(2, DUST, 2.4, 2.4); }
        const now = S();
        // biscuits
        if (mode === 'chase') for (const b of segs[me.i].treats) if (!b.got && b.s <= now + .8 && b.s >= before - .8 && Math.abs(me.x - b.lane * LANE) < 1.2 && Math.abs(me.y + .6 - b.y) < 1.25) {
          b.got = 1; points++; if (sprint <= 0) { power++; a.beep(500 + power * 32, .05, 'square', .035); if (power >= FULL) { power = 0; sprint = 3.2; say('SPRINT!', 1.2); a.beep(300, .5, 'sawtooth', .06, 1300); } }
        }
        // bumps
        if (mode === 'chase') for (const w of segs[me.i].rows) {
          if (w.done || now < w.s - .5) continue;
          for (const o of w.items) {
            if (o.fly || (!o.full && Math.abs(me.x - o.lane * LANE) > 1)) continue;
            const need = { log: .42, branch: .35, pool: .1 }[o.type] || 9;
            if (!(o.type === 'bar' ? me.slide <= 0 : me.y < need)) continue;
            if (sprint > 0) { o.fly = t; o.fs = now; o.fx = o.lane * LANE; o.fv = [rnd(-9, 9), rnd(9, 14)]; a.shake(.12); a.beep(160, .12, 'square', .07, 60); points += 2; }
            else if (me.down <= 0) { hit(o.type); w.done = true; break; }
          }
          if (!w.done && now > w.s + .5) { w.done = true; if (dodgeT < .28 && me.down <= 0 && w.items.some(o => !o.full)) { say('Close one!', .6); points += 2; if (sprint <= 0) power = Math.min(FULL - 1, power + 2); } }
        }
        pupMove(dt); more(); visit(dt);
        if (mode === 'chase' && gap <= 2.6) catchHim(false);
        if (mode === 'chase' && gap >= lose()) a.end(points + Math.max(0, Math.round(60 * (1 - minGap / startGap()))), `Level ${level}. He's out of sight.`);
      },
      swipe(d) {
        if (mode !== 'chase' && mode !== 'bolt') return; const q = segs[me.i], r = q.L - me.d;
        if (d === 'up') return mode === 'chase' && gap < 7 && me.down <= 0 ? catchHim(true) : jump();
        if (d === 'down') { if (me.down < .25) { me.fall = null; me.slide = .62; if (me.y > 0) me.vy = -18; a.beep(240, .2, 'sawtooth', .025, 120); } return; }
        if (mode === 'chase' && q.turn && r < vBase() * .8) { me.q = d; return; }
        const to = Math.max(-1, Math.min(1, me.lane + (d === 'right' ? 1 : -1))); if (to !== me.lane) dodgeT = 0; me.lane = to; snd.tap();
      },
      draw() {
        // ---- a very small 3D camera. Round 10: higher, so you look over your own head and see what is coming
        const F = 350 - kick * 62, P = .26, cp = Math.cos(P), sp = Math.sin(P), HZ = H * .31, HY = HZ + F * sp / cp, ca = Math.cos(me.ang), sa = Math.sin(me.ang), quick = mode === 'chase' || mode === 'bolt' ? me.f : 0;
        const bob = calm || me.y > 0 ? 0 : Math.abs(Math.sin(t * 18)) * .09 * quick;
        const pos = (i, d, x, ang) => { const s = segs[i]; return [s.x + dirX(s.h) * d + Math.cos(ang) * x, s.z + dirZ(s.h) * d - Math.sin(ang) * x]; };
        const [mx, mz] = pos(me.i, me.d, me.x, me.ang), [cx0, cz0] = pos(me.i, me.d, me.x * .8, me.ang), BACK = 4.9, cx = cx0 - sa * BACK, cz = cz0 - ca * BACK, cy = 5.5 + me.y * .3 + bob;
        const cam = (x, y, z) => { const dx = x - cx, dz = z - cz, dy = y - cy, r = dx * ca - dz * sa, f = dx * sa + dz * ca; return [r, f * sp + dy * cp, f * cp - dy * sp]; }, NEAR = .5;
        g.save(); if (!calm) { g.translate(W / 2, H * .7); g.rotate((me.x - me.lane * LANE) * .022); g.translate(-W / 2, -H * .7); }
        function poly(pts, c) {
          let q = pts.map(p => cam(p[0], p[1], p[2]));
          if (q.some(p => p[2] < NEAR)) { const o = []; q.forEach((p, i) => { const n = q[(i + 1) % q.length]; if (p[2] >= NEAR) o.push(p); if ((p[2] >= NEAR) !== (n[2] >= NEAR)) { const k = (NEAR - p[2]) / (n[2] - p[2]); o.push([p[0] + (n[0] - p[0]) * k, p[1] + (n[1] - p[1]) * k, NEAR]); } }); q = o; }
          if (q.length < 3) return; g.fillStyle = c; g.beginPath(); q.forEach((p, i) => { const X = W / 2 + F * p[0] / p[2], Y = HY - F * p[1] / p[2]; i ? g.lineTo(X, Y) : g.moveTo(X, Y); }); g.fill();
        }
        // box: middle x,z, turned by ang, half width, half depth, bottom, top, three shades
        function box(x, z, an, hw, hd, y0, y1, c) {
          const rx = Math.cos(an), rz = -Math.sin(an), fx = Math.sin(an), fz = Math.cos(an), pt = (i, j, y) => [x + rx * hw * i + fx * hd * j, y, z + rz * hw * i + fz * hd * j];
          const vx = cx - x, vz = cz - z, r = vx * rx + vz * rz, f = vx * fx + vz * fz;
          if (Math.abs(r) > hw) { const i = Math.sign(r); poly([pt(i, -1, y0), pt(i, 1, y0), pt(i, 1, y1), pt(i, -1, y1)], c[2]); }
          if (Math.abs(f) > hd) { const j = Math.sign(f); poly([pt(-1, j, y0), pt(1, j, y0), pt(1, j, y1), pt(-1, j, y1)], c[1]); }
          if (cy > y1) poly([pt(-1, -1, y1), pt(1, -1, y1), pt(1, 1, y1), pt(-1, 1, y1)], c[0]); else if (cy < y0) poly([pt(-1, -1, y0), pt(1, -1, y0), pt(1, 1, y0), pt(-1, 1, y0)], c[2]);
        }
        const one = c => [c, c, c], C = { board: ['#d58a4c', '#c07a40', '#9a5a2e'], post: ['#8a5c38', '#7a4a2a', '#5e3820'] };
        // deep forest all round, then the ground: dark undergrowth, and a path of trodden earth
        a.deep(HZ + 10, me.ang * 190); g.fillStyle = '#2f5f34'; g.fillRect(-60, HZ + 6, W + 120, H + 60);
        const s = S(), flat = (q, d0, d1, x0, x1, c, y = 0) => { const f = (d, x) => [q.x + dirX(q.h) * d + dirZ(q.h) * x, y, q.z + dirZ(q.h) * d - dirX(q.h) * x]; poly([f(d0, x0), f(d0, x1), f(d1, x1), f(d1, x0)], c); };
        const vis = segs.filter((q, i) => i >= me.i - 1 && q.s0 < s + SEE), inView = D => D > s - 8 && D < s + SEE;
        // everything beside and under you slides past 5% quicker than you really run
        const slip = s * .05;
        for (const q of vis) flat(q, q === segs[0] ? -40 : -HALF - 1.2, q.L + HALF + 1.2, -HALF - 1.6, HALF + 1.6, '#4c8038');
        for (const q of vis) {
          if (q.both) flat({ x: q.x + dirX(q.h) * q.L, z: q.z + dirZ(q.h) * q.L, h: q.turn === 'right' ? q.h - 1 : q.h + 1 }, 0, 60, -HALF, HALF, '#d0a878');
          flat(q, q === segs[0] ? -40 : -HALF, q.L + HALF, -HALF, HALF, '#d0a878');
          for (let n = Math.floor((q.s0 + slip) / 6); n * 6 - slip < q.s0 + q.L; n++) {
            const d = n * 6 - slip - q.s0; if (!inView(q.s0 + d)) continue; if (n % 2 === 0) flat(q, Math.max(0, d), Math.min(q.L, d + 6), -HALF, HALF, '#c99f6e');
            if (d > 3 && d < q.L - 6 && q.s0 + d < s + 80) { for (const x of [-1.1, 1.1]) flat(q, d, d + 2, x - .06, x + .06, '#e6c795');          // light strokes between the three lanes
            }
          }
          // sun spots and shade under the trees, fallen leaves and little stones, and grass over the edge: all of it rushes by
          const no = (n, k) => { const v = Math.sin(n * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
          for (let n = Math.floor((Math.max(q.s0, s - 6) + slip) / 1.5); n * 1.5 - slip < Math.min(q.s0 + q.L, s + 46); n++) {
            const d = n * 1.5 - slip - q.s0, at = q.s0 + d - s; if (d < 1 || d > q.L - 2) continue;
            if (n % 4 === 0) { const x = (no(n, 1) - .5) * 5.8, w = .5 + no(n, 2) * .8, l = .7 + no(n, 3) * 1.2, c = no(n, 4) < .6 ? '#d9b586' : '#c0945f'; flat(q, d, d + l, x - w * .6, x + w * .6, c); flat(q, d + l * .25, d + l * .75, x - w, x + w, c); }
            if (at < 26 && at > -3.4) for (let k = 0; k < 1; k++) { const x = (no(n, 5 + k) - .5) * 6.6, z = d + no(n, 8 + k) * 1.4, m = (at < 0 ? .03 : .05) + no(n, 11 + k) * .04; flat(q, z, z + m * 1.5, x - m, x + m, ['#8fb544', '#d9a441', '#7d5a38', '#c9bfa6', '#b5562f'][no(n, 14 + k) * 5 | 0]); }
            for (const sd of [-1, 1]) { const w = .1 + no(n, 20 + sd) * .5; flat(q, d, d + 1.1, sd * (HALF - w), sd * (HALF + .1), n & 1 ? '#4c8038' : '#5a9142'); }
          }
        }
        // where something is in the way the path is bright: arrows forward for a jump, arrows back for a slide, a plain patch where you go round
        for (const q of vis) for (const w of q.rows) {
          const D = w.s - s, d = w.s - q.s0; if (D < 1 || D > 100) continue; const full = w.items[0]?.full;
          if (!full) { for (const o of w.items) if (!o.fly) flat(q, d - 3.4, d + .8, o.lane * LANE - 1.02, o.lane * LANE + 1.02, o.type === 'pool' || o.type === 'branch' ? '#f0cf7e' : '#eda868'); continue; }
          if (w.items[0].fly) continue; const jump_ = w.items[0].type === 'log'; flat(q, d - 7.5, d + .8, -HALF, HALF, jump_ ? '#f0cf7e' : '#a9d3e4');
          for (const x of [-LANE, 0, LANE]) for (const e of [0, 1]) { const y = d - 6.6 + e * 2.9, tip = jump_ ? y + 1.9 : y, foot = jump_ ? y : y + 1.9, P_ = (l, u) => [q.x + dirX(q.h) * l + dirZ(q.h) * u, .01, q.z + dirZ(q.h) * l - dirX(q.h) * u]; poly([P_(foot, x - .8), P_(tip, x), P_(foot, x + .8)], '#fffdf2'); }
        }
        // things standing up, far ones first
        const things = [], put = (x, z, fn) => { const d = (x - cx) * sa + (z - cz) * ca; if (d > -2 && d < SEE + 10) things.push([d, fn]); };
        const world = (q, d, x) => [q.x + dirX(q.h) * d + dirZ(q.h) * x, q.z + dirZ(q.h) * d - dirX(q.h) * x];
        const U = .0577;
        function bb(n, x, y, z, o = {}) {
          const p = cam(x, y, z); if (p[2] < (o.back ? 2.4 : 1.2)) return; const c = a.img(n, o.who, o.tint), k = F / p[2] * (o.u || U), w = c.width * k * (o.kx || 1), h = c.height * k * (o.ky || 1), X = W / 2 + F * p[0] / p[2], Y = HY - F * p[1] / p[2]; if (X + w < -40 || X - w > W + 40) return;
          if (o.shade !== 0) { const q = cam(x, 0, z), Q = HY - F * q[1] / q[2]; g.fillStyle = 'rgba(18,48,30,.28)'; g.fillRect(X - w * .42, Q - h * .03, w * .84, h * .06); }
          if (o.rim) { const e = Math.max(1.2, Math.min(4, F / p[2] * .07)), l = a.img(n, 0, '#fff6cf'); for (const [i, j] of [[-e, 0], [e, 0], [0, -e]]) { g.save(); g.translate(X + i, Y + j - h * (o.pivot || 0)); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); g.drawImage(l, -w / 2, -h * (1 - (o.pivot || 0)), w, h); g.restore(); } }
          a.both(n, g => { g.save(); g.translate(X, Y - h * (o.pivot || 0)); if (o.rot) g.rotate(o.rot); if (o.flip) g.scale(-1, 1); g.drawImage(c, -w / 2, -h * (1 - (o.pivot || 0)), w, h); g.restore(); }, o.back);
        }
        // trees of the forest: far ones sink into the blue green shade. Big trunks beside the path, more behind, ferns and bushes at the edge (these give the speed)
        const mist = d => d > 95 ? 'rgba(30,92,72,.62)' : d > 60 ? 'rgba(28,86,64,.42)' : d > 32 ? 'rgba(24,78,54,.2)' : 0, TREES = ['beech', 'pine', 'beech', 'beech', 'pine', 'beech', 'pine'], EDGE = ['ferns', 'bush', 'ferns', 'boulder', 'fern', 'ferns', 'bramble', 'shroom', 'ferns', 'bush', 'oldstump'], ES = { ferns: .05, bush: .048, boulder: .03, fern: .045, bramble: .042, shroom: .05, oldstump: .032 };
        const tree = (x, z, h, k = 1) => put(x, z, () => { const n = TREES[h % 7], D = (x - cx) * sa + (z - cz) * ca; bb(n, x, -.1, z, { u: (n === 'pine' ? .078 : .088) * k * (1 + (h * 5 % 7) * .03), flip: h & 1, shade: 0, tint: mist(D), back: 1 }); });
        for (const q of vis) {
          const an = q.h * DEG, clear = 4.5;
          for (let n = Math.ceil((q.s0 + clear + slip) / 3); n * 3 - slip < q.s0 + q.L - clear; n++) {
            const D = n * 3 - slip, d = D - q.s0; if (!inView(D)) continue;
            for (const sd of [-1, 1]) {
              const h = Math.abs(n * 7 + sd * 13 + 99);
              if (D < s + 80) { const [x, z] = world(q, d, sd * (4.35 + h % 3 * .3)), e = EDGE[h % 11]; put(x, z, () => bb(e, x, 0, z, { u: ES[e], flip: h & 2, shade: 0, tint: mist(D - s), back: 1 })); }
              if (D < s + 50) { const [x, z] = world(q, d + 1.5, sd * (6.6 + h % 4 * .8)), e = ['ferns', 'bush', 'ferns', 'fern', 'bramble'][h % 5]; put(x, z, () => bb(e, x, 0, z, { u: ES[e] * 1.15, flip: h & 1, shade: 0, tint: mist(D - s + 28), back: 1 })); }
              if ((n + (sd > 0)) % 2 === 0) { const [x, z] = world(q, d, sd * (7.7 + h % 4 * .4)); tree(x, z, h); }
              else { const [x, z] = world(q, d + 1, sd * (11.4 + h % 3)); tree(x, z, h + 3, 1.1); if (D < s + 70) { const [X, Z] = world(q, d, sd * 16.5); tree(X, Z, h + 1, 1.15); } }
            }
          }
          // the end of a straight piece: trees close it off, a board points the way (not when the path goes both ways)
          if (q.turn) {
            for (let k = -3; k <= 3; k++) { const [x, z] = world(q, q.L + 6.4 + (k & 1), k * 3.1); tree(x, z, k + 20); if (Math.abs(k) < 3) { const [X, Z] = world(q, q.L + 4.5, k * 1.7); put(X, Z, () => bb(k & 1 ? 'bramble' : 'ferns', X, 0, Z, { u: .055, shade: 0, tint: mist(q.s0 + q.L - s), back: 1 })); } }
            if (!q.both) { const [x, z] = world(q, q.L + 3.6, 0); put(x, z, () => { for (const o of [-1.5, 1.5]) { const [X, Z] = world(q, q.L + 3.7, o); box(X, Z, an, .13, .13, 0, 2.5, C.post); } box(x, z, an, 2.3, .12, 1, 2.45, C.board); for (const o of [-1.25, 0, 1.25]) { const k = q.turn === 'right' ? 1 : -1, p = (u, y) => { const [X, Z] = world(q, q.L + 3.4, o + u * k); return [X, y, Z]; }; poly([p(-.42, 1.25), p(.42, 1.72), p(-.42, 2.2)], '#fffdf2'); } }); }
          }
          for (const b of q.treats) if (!b.got && b.s > s - 3 && b.s < s + 75) { const [x, z] = world(q, b.s - q.s0, b.lane * LANE); put(x, z, () => { bb('t-treat', x, b.y - .3 + Math.sin(t * 5 + b.s) * .08, z, { u: .055, shade: 0 }); }); }
          for (const w of q.rows) for (const o of w.items) {
            if (w.s > s + SEE || w.s < s - 12) continue; let [sd, lx] = spot(w, o), up = 0;
            if (o.fly) { const k = t - o.fly; if (k > 1.6) continue; sd = o.fs + k * 34; lx = o.fx + o.fv[0] * k; up = o.fv[1] * k - 13 * k * k; if (up < -3) continue; }
            const [x, z] = world(q, sd - q.s0, lx), v = { flip: o.flip, rot: o.fly ? (t - o.fly) * 9 : 0, pivot: o.fly ? .5 : 0, rim: 1 };
            put(x, z, {
              stump: () => bb('oldstump', x, up, z, { u: .05, ...v }), rock: () => bb('boulder', x, up, z, { u: .053, ...v }), brambles: () => bb('bramble', x, up, z, { u: .053, ...v }),
              branch: () => bb('branch', x, up, z, { u: .058, ky: .9, ...v }), pool: () => bb('pool', x, up - .05, z, { u: .053, ky: .75, ...v, shade: 0 }),
              log: () => bb('trunk', x, up - .05, z, { u: .136, ky: .6, ...v }),
              bar: () => { if (!o.fly) for (const e of [-1, 1]) { const [X, Z] = world(q, w.s - q.s0 + .1, e * (HALF + 1.5)); bb('pine', X, 0, Z, { u: .06, shade: 0, back: 1 }); } bb('limb', x, up + 1.12, z, { u: .172, ky: .55, ...v }); }
            }[o.type]);
          }
        }
        if (vis_) {
          const V = vis_, q = segs[segAt(V.s)], stay = V.k === 'mole' || V.k === 'hog', k = V.t / (V.k === 'cat' ? 1.5 : 1.3), lx = stay ? V.side * 3.05 : V.side * (6.5 - 13 * k), hop = Math.abs(Math.sin(V.t * 11)), [x, z] = world(q, V.s - q.s0, lx), n = { rabbit: 'run', owl: 'owlfly', cat: 'catrun', mole: 'mole', hog: 'hog' }[V.k];
          if (k < 1 || stay) put(x, z, () => bb('v-' + n, x, V.k === 'owl' ? 3.3 + Math.sin(k * 3.1) * -1 : stay ? 0 : hop * .5, z, { u: V.k === 'owl' ? .125 : V.k === 'mole' || V.k === 'hog' ? .066 : .085, flip: V.side > 0 ? !stay || V.k === 'hog' : 0, ky: V.k === 'mole' ? Math.min(1, V.t * 2) : 1, shade: V.k === 'owl' ? 0 : 1, rim: 1 }));
        }
        const run = Math.sin(t * (mode === 'walk' ? 8 : 21));
        { // Max
          const S2 = s + gap, i = segAt(S2), q = segs[i], [x, z] = pos(i, S2 - q.s0, pup.x, pup.ang), an = pup.ang, Y = pup.y, lo = pup.slide > 0 ? .25 : 0, fx = Math.sin(an), fz = Math.cos(an), rx = fz, rz = -fx, walk_ = mode === 'walk' || mode === 'caught';
          put(x, z, () => { bb(a.dogName((walk_ ? (Math.floor(t * 6) % 2 ? 'walk1' : 'walk2') : Math.floor(t * 14) % 2 ? 'walk1' : 'walk2') + '-back'), x, Y + (walk_ || calm ? 0 : Math.abs(Math.sin(t * 22)) * .16), z, { u: .066, ky: pup.slide > 0 ? .7 : 1 }); if (mode === 'chase' || mode === 'bolt') box(x - fx * 1.6 + rx * run * .1, z - fz * 1.6 + rz * run * .1, an, .05, 1.2, Y + .06, Y + .12, one('#c94a48')); });
          if (mode !== 'walk' && mode !== 'caught') { const S3 = S2 + 5, k = segAt(S3), q3 = segs[k], [sx, sz] = world(q3, S3 - q3.s0, pup.x * .8), hop = Math.abs(run) * .4; put(sx, sz, () => bb('t-squirrel', sx, hop, sz, { u: .066 })); }
          else put(mx, mz + .01, () => { const A = cam(mx + ca * .35, .95, mz - sa * .35), B = cam(x, 1, z); g.strokeStyle = '#c94a48'; g.lineWidth = 3; g.beginPath(); g.moveTo(W / 2 + F * A[0] / A[2], HY - F * A[1] / A[2]); g.lineTo(W / 2 + F * B[0] / B[2], HY - F * B[1] / B[2]); g.stroke(); });
        }
        const bx = mx - sa * back, bz = mz - ca * back;       // after a bump you bounce back, so you lie in front of the thing and not behind it
        put(bx, bz, () => { // you
          const who_ = a.person().who, F_ = me.fall, T = F_ ? F_.t : 0, N = Make.STEPS, two = Math.floor(t * 11) % 2, arc = (from, long, high) => { const k = (T - from) / long; return k > 0 && k < 1 ? Math.sin(k * Math.PI) * high : 0; };
          const you = (n, y = 0, o = {}) => bb('q-' + n, bx + ca * (o.r || 0), me.y + y - U, bz - sa * (o.r || 0), { u: U, shade: 0, ...o }), laid = (y, o = {}) => bb(`p-${who_}-front`, bx, y, bz, { u: U, shade: 0, rot: Math.PI, pivot: .5, ky: .7, ...o });
          { const q = cam(bx, 0, bz), k = F / q[2], w = (F_ && T > .3 && F_.k !== 'brambles' ? 1.9 : 1.15) * k; g.fillStyle = 'rgba(18,48,30,.28)'; g.fillRect(W / 2 + k * q[0] - w / 2, HY - k * q[1] - w * .16, w, w * .2); }
          const stars = y => { for (let i = 0; i < 5; i++) { const e = t * 5 + i * 1.2566, p = cam(bx + ca * Math.cos(e) * .75, y + Math.sin(e) * .16 + .1, bz - sa * Math.cos(e) * .75), k = F / p[2] * .055, X = W / 2 + F * p[0] / p[2], Y = HY - F * p[1] / p[2]; g.fillStyle = i & 1 ? '#ffe08a' : '#fffdf2'; g.fillRect(X - k * 2.5, Y - k / 2, k * 5, k); g.fillRect(X - k / 2, Y - k * 2.5, k, k * 5); g.fillRect(X - k * 1.2, Y - k * 1.2, k * 2.4, k * 2.4); } };
          if (me.dive > 0) return you('splat-' + two, .35, { ky: .62 });
          if (!F_) return me.y > .05 ? you('run-' + (me.vy > 0 ? 0 : 5)) : me.slide > 0 ? you('sit-' + two) : you('run-' + Math.floor(ph * N) % N);
          if (F_.k === 'pool') {          // the feet go one way, the arms the other. Then a big splash, and a duck that was not amused
            if (T < .42) return you('slip-' + Math.floor(T / .11) % 2, arc(0, .42, .55), { rot: calm ? 0 : Math.sin(T * 22) * .22, pivot: .3, r: Math.sin(T * 16) * .35 });
            if (T < 1.12) { you(T < .62 ? 'sit-' + two : 'wet-' + Math.floor(T * 5) % 2, arc(.42, .2, .18)); const y = 1.12 + Math.max(0, .75 - T) * 7 + (two && T > .78 && T < 1 ? .05 : 0); if (T > .6) bb('t-duck', bx, y, bz - .01, { u: .055, shade: 0 }); return; }
            return you('run-' + Math.floor(ph * N) % N, arc(1.12, .33, .7), { kx: calm ? 1 : 1 + Math.sin(T * 70) * .07 });
          }
          if (['stump', 'rock', 'bar'].includes(F_.k)) {      // bounces back and lands on the back, sees stars, sits up
            if (T < .12) return you('slip-1', .1); if (T < .34) return laid(.1 + arc(.1, .26, 1.1), { rot: Math.PI * Math.min(1, (T - .12) / .2), ky: 1 - .3 * Math.min(1, (T - .12) / .2) });
            if (T < .95) { laid(.02 + arc(.34, .16, .16)); return stars(.55); } you('sit-' + (T < 1.1 ? two : 0)); return stars(1.35);
          }
          if (F_.k === 'branch') { if (T < .24) return you('splat-0', arc(0, .28, .8), { ky: 1 - T * 1.6 }); if (T < .8) return you('splat-' + two, .02 + arc(.24, .14, .14), { ky: .58 }); return you('sit-0', arc(.8, .2, .2)); }
          if (F_.k === 'log') {           // hangs over the tree with kicking legs, then rolls over it
            if (T < .75) return you('splat-' + two, 1.05 + arc(0, .22, .5), { ky: .6, rot: calm ? 0 : Math.sin(T * 14) * .1, pivot: .5 }); const k = Math.min(1, (T - .75) / .28); return you(k < 1 ? 'splat-0' : 'sit-0', 1.05 * (1 - k * k) + arc(.75, .28, .5), k < 1 ? { rot: k * 6.28, pivot: .5, ky: .7 } : {});
          }
          if (F_.k === 'brambles') return you('ouch-' + two, Math.abs(Math.sin(T * Math.PI / .335)) * .85, { rot: calm ? 0 : Math.sin(T * 19) * .12, pivot: .4 });
          // head first into a bush: only the legs stick out
          if (T < .22) return you('splat-0', arc(0, .3, 1.2), { ky: 1 - T }); if (T < .98) { you('run-' + Math.floor(t * 16) % N, -.2, { rot: Math.PI + (calm ? 0 : Math.sin(t * 17) * .12), pivot: .5, ky: .92 }); return bb('bush', bx, -.05, bz - .02, { u: .062, shade: 0, kx: 1 + Math.sin(t * 30) * .03 }); }
          you('sit-0', arc(.98, .37, 1.3)); bb('bush', bx, -.05, bz - .02, { u: .062, shade: 0 });
        });
        for (const b of bits) { const x = bx + ca * b.r + sa * b.f, z = bz - sa * b.r + ca * b.f, p = cam(x, b.y, z); if (p[2] < 1) continue; const k = F / p[2], w = Math.max(3, b.w * k); put(x - sa * .05, z - ca * .05, () => { g.fillStyle = b.c; g.fillRect(W / 2 + k * p[0] - w / 2, HY - k * p[1] - w, w, w); }); }
        things.sort((p, q) => q[0] - p[0]); for (const th of things) th[1](); g.restore();
        // ---- streaks of air from the middle outwards
        if (!calm && quick > .5) { const n = sprint > 0 ? 26 : 13, oy = HZ + 20; g.strokeStyle = sprint > 0 ? 'rgba(255,253,242,.6)' : 'rgba(255,253,242,.16)'; for (let i = 0; i < n; i++) { const an = i * 2.399 + .4, k = (t * (1.7 + (i % 4) * .3) + i * .37) % 1, r0 = 150 + k * k * 420, r1 = r0 + 30 + k * 95; if (Math.sin(an) > .55 && Math.abs(Math.cos(an)) < .5) continue; g.lineWidth = 1 + k * 3; g.beginPath(); g.moveTo(W / 2 + Math.cos(an) * r0, oy + Math.sin(an) * r0); g.lineTo(W / 2 + Math.cos(an) * r1, oy + Math.sin(an) * r1); g.stroke(); } }
        // ---- words on top
        const f = Math.max(0, Math.min(1, 1 - (gap - 2.6) / (lose() - 2.6))), pw = sprint > 0 ? sprint / 3.2 : power / FULL; a.score(points);
        if (mode === 'chase' || mode === 'bolt') { a.bar(f, f < .25); if (pw > 0) a.bar(pw, false, 66, '#f3bf4c', 3); text(Math.round(gap) + ' m', W - 12, 28, 20, '#111', 'right'); }
        if (mode === 'chase' && gap < 7 && me.down <= 0) { a.tell('Grab him! Swipe up', .25); }
        else if (msgT > 0) ;
        else if (level === 1 && mode === 'chase') {
          const cq = segs[me.i], n = cq.rows.find(w => w.s > s + 1), far = cq.L - me.d, inLane = n && n.items.some(o => o.full || Math.abs(me.lane - o.lane) < .5); let tip = '';
          if (cq.turn && far < vBase() * .95 && far > -2) tip = me.q ? '' : 'Swipe ' + cq.turn;
          else if (n && inLane && n.s - s < vBase() * .9) tip = n.k === 'log' ? 'Swipe up' : n.k === 'bar' ? 'Swipe down' : 'Swipe ' + (n.safe > me.lane ? 'right' : 'left');
          if (tip) a.tell(tip, .25);
        }
      }
    };
  }
});
