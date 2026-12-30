// Poo patrol: bag the poo, leave the moles. Each poo gives time back. A mole you tap gets angry; after the third they all come out and chase the dog away.
// Started from brand/games/poo.js, written by hand since 27 Dec (round 7): patch.py leaves it alone
// Round 2: harder from the first second, a short intro, and somebody slips in it at the end.
G.add({
  id: 'poo-2', name: 'Poo patrol', line: 'Pick it all up. Leave the moles alone.',
  steps: [[['dirt'], 'yes', 'Tap the poo', 'Every one gives you more time.'], [['mole'], 'no', 'Leave the moles alone', 'They look like poo, but they move. Tap three and they come after you.'], [['@bar'], '', 'Watch the bar', 'That is your time. When it is empty, the game is over.']],
  coach: [{ w: 'Tap the poo', i: ['dirt'], ok: s => s.score >= 2 }, { w: 'Not this one! It is a mole', i: ['mole'], ok: s => s.score >= 7 }, { w: 'Every poo gives you more time', i: ['dirt'], ok: s => s.score >= 14 }],
  make(a) {
    const { W, H, rnd, rect, text, oval, snd } = a, top = 96, mid = (top + H) / 2, full = 18;
    let phase = a.replay ? 'play' : 'intro', pt = 0, t = 0, time = 12, score = 0, pokes = 0, gang = [], items = [], pops = [], why = '', fx = [];
    const mk = c => ({ x: rnd(60, W - 60), y: rnd(top + 80, H - 60), tx: rnd(60, W - 60), ty: rnd(top + 90, H - 60), drop: rnd(.1, .3), dir: 1, c });
    const dogs = [mk('#8a6a4a')], tufts = [], guest = a.guests({ top });
    for (let i = 0; i < 560; i++) tufts.push([rnd(0, W), rnd(top + 26, H + 10), rnd(.6, 1.2), rnd(0, 6)]);
    const hard = () => Math.min(1, .2 + t / 65);
    function put(x, y, kind, near = 50) {
      x = Math.max(26, Math.min(W - 26, x)); y = Math.max(top + 30, Math.min(H - 30, y));
      if (items.some(i => Math.hypot(i.x - x, i.y - y) < near)) return false;
      items.push({ x, y, kind, age: 0, mad: 0, f: rnd(0, 3) }); return true;
    }
    // round 13: the whole lawn is full from the start
    const seed = () => { for (let i = 0; i < 400 && items.length < 24; i++) put(rnd(34, W - 34), rnd(top + 50, H - 40), items.length % 8 === 3 ? 'mole' : 'poo', 46); };
    if (phase === 'play') seed();
    const start = () => { phase = 'play'; items = []; pops = []; seed(); snd.win(); };
    const lose = w => { why = w; phase = 'outro'; pt = 0; pops = []; snd.bad(); dogs.forEach(d => { d.tx = rnd(40, W - 40); d.ty = rnd(top + 70, H - 40); }); fx = {}; };
    const finish = () => a.end(score, why);
    // three moles poked: more and more heads come up, the dogs run to one side and back, and every mole they pass jumps out and goes after them
    const LANE = () => H * .62;
    function anger() {
      why = 'You poked three moles. The mole police chased him all the way home.'; phase = 'moles'; pt = 0; pops = []; fx = {}; items = items.filter(i => i.kind === 'poo' || i.kind === 'mole');
      gang = items.filter(i => i.kind === 'mole').map(i => ({ x: i.x, y: i.y, at: 0 })); items = items.filter(i => i.kind === 'poo');
      for (let k = 0; k < 300 && gang.length < 12; k++) { const x = rnd(30, W - 30), y = rnd(top + 150, H - 50); if (gang.every(q => Math.hypot(q.x - x, q.y - y) > 62)) gang.push({ x, y, at: .25 + gang.length * .09 }); }
      items = items.filter(i => gang.every(q => Math.hypot(q.x - i.x, q.y - i.y) > 44)); dogs.forEach(d => { d.go = 0; }); a.shake(.5); snd.bad();
    }
    const growl = (v = 1) => a.beep(rnd(95, 130), .22, 'sawtooth', .07 * v, 60);
    const once = (k, at, f) => { if (pt >= at && !fx[k]) { fx[k] = 1; f(); } };
    fx = {};
    function run(d, v, dt) { const dx = d.tx - d.x, dy = d.ty - d.y, r = Math.hypot(dx, dy); if (r < 14) { d.tx = rnd(40, W - 40); d.ty = rnd(top + 70, H - 40); } else { d.x += dx / r * v * dt; d.y += dy / r * v * dt; if (Math.abs(dx) > 6) d.dir = Math.sign(dx); } }
    const slipY = H * .74, slipX = W * .52;
    return {
      get state() { return { t, time, score, pokes, gang, items, dogs, phase, pt }; },
      update(dt) {
        pt += dt;
        if (phase === 'intro') {
          const d = dogs[0]; d.dir = 1; d.y = mid + 20; d.x = pt < .8 ? -60 + (W * .5 + 60) * pt / .8 : pt < 1.5 ? W * .5 : Math.min(W + 80, W * .5 + (pt - 1.5) * 330);
          once('plop', 1.3, () => { items.push({ x: W * .5 - 34, y: mid + 16, kind: 'poo', age: 0, mud: 0 }); a.beep(200, .15, 'sine', .12, 90); });
          once('ball', 1.75, () => { items.push({ x: W * .5 + 70, y: mid + 16, kind: 'mole', age: 0, mad: 0, f: 0 }); a.beep(300, .1, 'triangle', .08, 520); });
          once('tap', 2.5, () => { items = items.filter(i => i.kind !== 'poo'); pops.push({ x: W * .5 - 34, y: mid + 16, t: 0, s: '+1', c: '#111' }); snd.good(); });
          for (const i of items) i.age += dt; for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .6);
          if (pt > 4.2) start(); return;
        }
        if (phase === 'outro') {
          t += dt;
          if (pt < 1.3) for (const d of dogs) { run(d, 620, dt); if ((d.drop -= dt) <= 0) { put(d.x, d.y, 'poo', 30); d.drop = .07; if (Math.random() < .5) a.beep(rnd(140, 240), .07, 'sine', .1, 80); } }
          else for (const d of dogs) { d.tx = W - 60 - dogs.indexOf(d) * 74; d.ty = top + 120; const r = Math.hypot(d.tx - d.x, d.ty - d.y); if (r > 8) { d.x += (d.tx - d.x) / r * 300 * dt; d.y += (d.ty - d.y) / r * 300 * dt; } else { d.sit = 1; d.dir = -1; } }
          once('pile', 1.2, () => { items = items.filter(i => Math.abs(i.y - slipY) > 26 || i.x > slipX - 20); for (const [x, y] of [[14, 0], [-12, 9], [36, 12], [48, -9], [70, 6], [22, -18], [-34, -6]]) items.push({ x: slipX + x, y: slipY + y, kind: 'poo', age: 0, mud: 0 }); });
          once('slip', 2.75, () => a.beep(900, .55, 'sine', .1, 220)); once('splat', 3.4, () => { a.shake(.4); a.beep(130, .3, 'sawtooth', .12, 45); });
          if (pt > 5) finish(); return;
        }
        if (phase === 'moles') {
          t += dt; const lead = dogs[0], lane = LANE();
          for (const q of gang) if (!q.up && pt >= q.at) { q.up = pt || .01; if (q.at) growl(.6); }
          dogs.forEach((d, n) => {
            const y = lane + (n - (dogs.length - 1) / 2) * 60;
            if (pt < .7) { d.sit = 0; d.wait = 1; d.dir = d.x > W / 2 ? 1 : -1; return; } d.wait = 0; d.y += (y - d.y) * Math.min(1, dt * 5);
            if (!d.go) { d.dir = -1; d.x -= 420 * dt; if (d.x < 46 + n * 40) d.go = 1; } else { d.dir = 1; d.x += (pt < 1.4 ? 200 : 250 - n * 16) * dt; }
          });
          for (const q of gang) {
            if (!q.out) { if (lead.go && lead.x > q.x + 30) { q.out = .01; q.x0 = q.x; q.y0 = q.y; a.beep(260, .14, 'square', .04, 620); } continue; }
            q.out += dt; q.x += (q.out < .3 ? 70 : 212 + gang.indexOf(q) * 7 % 40) * dt; const y = lane + (gang.indexOf(q) % 5 - 2) * 30; q.y += (y - q.y) * Math.min(1, dt * 1.6);
          }
          once('off', 1.6, () => a.beep(700, .3, 'square', .05, 1200)); if (pt > .9 && Math.floor(pt * 3.4) !== fx.siren) { fx.siren = Math.floor(pt * 3.4); a.beep(fx.siren % 2 ? 880 : 660, .24, 'triangle', .06); } if ((fx.g = (fx.g || 0) - dt) < 0 && pt > 1.6 && pt < 4) { fx.g = .16; growl(.5); }
          if (pt > 3.2 && gang.every(q => q.x > W + 50) || pt > 7) finish(); return;
        }
        t += dt; time -= dt; const h = hard(); guest.update(dt, dogs);
        if (time <= 0) { time = 0; return lose('Too slow! It\'s everywhere.'); }
        if (dogs.length < 2 && score >= 15) dogs.push(mk('#555')), a.tell('Here comes another dog'); if (dogs.length < 3 && score >= 35) dogs.push(mk('#b08d57')), a.tell('Three dogs now!');
        for (const d of dogs) {
          run(d, 180 + 190 * h, dt); d.drop -= dt;
          if (d.drop <= 0) {
            // the dog leaves poo behind him; a mole comes up anywhere in the grass
            const mole = Math.random() < .2 + .14 * h, ok = mole ? put(rnd(40, W - 40), rnd(top + 60, H - 50), 'mole') : put(d.x - d.dir * 34, d.y, 'poo');
            d.drop = ok ? (.8 - .46 * h) * dogs.length * rnd(.75, 1.25) : .1;
          }
        }
        for (const i of items) { i.age += dt; if (i.mad > 0 && (i.mad -= dt) <= 0 && i.hit) i.age = Math.max(i.age, 6.8); } items = items.filter(i => i.kind === 'poo' || i.age < 7);
        for (const p of pops) p.t += dt; pops = pops.filter(p => p.t < .6);
      },
      down(p) {
        if (phase === 'intro') { if (pt > .25) start(); return; }
        if (phase === 'outro' || phase === 'moles') { if (pt > (phase === 'moles' ? 2.2 : .6)) finish(); return; }          // you are still tapping fast when the moles come, so that end can't be skipped at once
        let hit = null, bd = 40;
        for (const i of items) { const d = Math.hypot(i.x - p.x, i.y - p.y); if (d < bd) { bd = d; hit = i; } }
        if (!hit && guest.tap(p)) return; if (!hit || hit.mad > 0 || hit.age > 6.8 && hit.kind === 'mole') { pops.push({ x: p.x, y: p.y, t: .3, s: '' }); return; }
        if (hit.kind === 'poo') { items.splice(items.indexOf(hit), 1); score++; time = Math.min(full, time + Math.max(.22, .78 - t * .0085)); pops.push({ x: hit.x, y: hit.y, t: 0, s: '+1', c: '#111' }); snd.good(); if ([10, 25, 50, 75, 100].includes(score)) { snd.win(); a.tell(score + ' in the bag!'); } }
        else {
          pokes++; hit.mad = 1.5; hit.hit = 1; hit.age = Math.min(hit.age, 5); a.shake(.3); snd.bad(); growl(); for (const i of items) if (i.kind === 'mole' && i !== hit && i.age < 6) i.mad = Math.max(i.mad, 1);
          if (pokes >= 3) return anger(); pops.push({ x: hit.x, y: hit.y - 26, t: 0, s: pokes === 1 ? 'Hey!' : 'Grrr!', c: '#c00' });
          a.tell(pokes === 1 ? 'That was a mole! Leave them alone' : 'Now they are angry! One more and they come out', 2.4, ['mole-mad']);
        }
      },
      draw(g) {
        a.sky(top + 6); a.lawn(top + 6);
        // a mole: it pushes up, peeps, looks round now and then, and goes down again
        const mole = i => { const n = i.mad > 0 ? 'mole-mad' : i.age < .1 || i.age > 6.85 ? 'mole-hole' : (i.age + i.f) % 3.2 > 2.1 ? 'mole-up' : 'mole'; a.spr(n, i.x + (i.mad > 0 ? Math.round(Math.sin(i.mad * 40)) * 3 : 0), i.y + 15, { hot: 1 }); };
        if (phase === 'play') guest.draw(); for (const q of gang) if (q.out) a.spr('mole-hole', q.x0, q.y0 + 15);
        for (const i of items) if (i.kind === 'poo') a.poo(i.x, i.y, .85); else if (!(i.mad > 0)) mole(i);
        const L = 12 + Math.min(18, score * .42), n = phase === 'play' ? Math.min(tufts.length, 170 + score * 6) : 90; g.lineWidth = 3; g.strokeStyle = '#4f8a2e'; g.beginPath();
        for (let k = 0; k < n; k++) { const [x, y, s, f] = tufts[k * 7 % tufts.length], w = Math.sin(t * 2 + f) * 2; g.moveTo(x - 4, y); g.lineTo(x - 6 + w, y - L * s); g.moveTo(x, y); g.lineTo(x + w, y - L * 1.25 * s); g.moveTo(x + 4, y); g.lineTo(x + 6 + w, y - L * s); }
        g.stroke(); for (const i of items) if (i.mad > 0) mole(i);
        for (const q of gang) if (q.up && !q.out) a.spr(pt - q.up < .1 ? 'mole-hole' : pt - q.up < .2 ? 'cop' : 'cop-mad', q.x + Math.round(Math.sin(pt * 30 + q.x)) * 1.5, q.y + 15, { hot: 1 });
        for (const q of gang) if (q.out) { const up = q.out < .3 ? Math.sin(q.out / .3 * Math.PI) * 46 : Math.abs(Math.sin(q.out * 13 + q.y)) * 6; oval(q.x, q.y + 14, 28, 5, 'rgba(18,48,30,.28)'); a.spr(Math.floor(q.out * 10) % 2 ? 'cop-run1' : 'cop-run2', q.x, q.y + 15 - up, { flip: 1 }); }
        for (const d of dogs.slice().sort((p, q) => p.y - q.y)) a.dog(d.x, d.y, phase === 'intro' ? 1.3 : .9, d.dir, phase === 'intro' ? pt : t, { c: d.c, still: phase === 'intro' ? pt > .8 && pt < 1.5 : d.sit || d.wait });
        for (const p of pops) if (p.s) text(p.s, p.x, p.y - 20 - p.t * 50, 24, p.c); else { g.strokeStyle = 'rgba(0,0,0,.3)'; g.lineWidth = 2; g.beginPath(); g.arc(p.x, p.y, 8 + p.t * 30, 0, 7); g.stroke(); }
        if (phase === 'intro') {
          const poo = [W * .5 - 34, mid + 16], no = [W * .5 + 70, mid + 16];
          if (pt > 1.9 && pt < 2.9) { const k = Math.min(1, (pt - 1.9) / .6), x = poo[0] + 70 * (1 - k), y = poo[1] + 120 * (1 - k); g.strokeStyle = '#fffdf2'; g.lineWidth = 6; g.beginPath(); g.arc(x, y, pt > 2.5 ? 30 : 22, 0, 7); g.stroke(); oval(x, y, 12, 12, '#fffdf2'); }
          if (pt > 3) { g.strokeStyle = '#c00'; g.lineWidth = 7; g.beginPath(); g.moveTo(no[0] - 24, no[1] - 24); g.lineTo(no[0] + 24, no[1] + 24); g.moveTo(no[0] + 24, no[1] - 24); g.lineTo(no[0] - 24, no[1] + 24); g.stroke(); }
          text(pt < 1.3 ? 'When you gotta go...' : pt < 1.8 ? 'Plop.' : pt < 3 ? 'Tap the poo' : 'Leave the moles', W / 2, mid - 130, 36); text('Tap to skip', W / 2, H - 40, 17, '#33511f'); return;
        }
        if (phase === 'outro') {
          const stepIn = 1.2, hit = 2.75, land = 3.4, him = (x, y, p, q = {}) => { if (!q.rot) oval(x, y - 1, 58, 9, 'rgba(18,48,30,.28)'); a.spr(a.dogName(p + '-side'), x, y - (q.up || 0), { flip: 1, k: 1.7, rot: q.rot, pivot: q.rot ? .5 : 0 }); }; g.save();
          if (pt > stepIn) {
            if (pt < hit) { const k = (pt - stepIn) / (hit - stepIn); him(-60 + (slipX + 60) * k, slipY + 6, Math.floor(pt * 9) % 2 ? 'walk1' : 'walk2'); }
            else if (pt < land) { const k = (pt - hit) / (land - hit); him(slipX + 40 * k, slipY + 6 - 8 * k, Math.floor(pt * 22) % 2 ? 'jump' : 'walk1', { rot: -Math.PI * k - .001, up: Math.sin(k * Math.PI) * 110 }); }
            else { const b = Math.max(0, .35 - (pt - land)) * 60 * Math.abs(Math.sin((pt - land) * 14)); him(slipX + 40, slipY - 2, Math.floor(pt * 9) % 2 ? 'walk1' : 'walk2', { rot: -Math.PI, up: b }); for (let i = 0; i < 9; i++) { const q = i * .7, r = 30 + Math.min(1, (pt - land) * 5) * (38 + i * 5 % 26); oval(slipX + 10 + Math.cos(q) * r * 1.3, slipY + 6 + Math.sin(q) * r * .45, 9 + i % 3 * 3, 5 + i % 3 * 2, '#6b4423'); } for (let i = 0; i < 3; i++) text('✦', slipX - 62 + Math.cos(pt * 5 + i * 2.1) * 34, slipY - 52 + Math.sin(pt * 5 + i * 2.1) * 10, 20, '#e0a800'); }
          }
          g.restore(); rect(0, top + 166, W, 88, 'rgba(255,255,255,.82)'); text(pt < 1.3 ? 'Uh oh...' : pt < hit ? 'La la la...' : pt < land ? 'Whoa!' : 'SPLAT!', W / 2, top + 210, pt > land ? 62 : 44, '#111'); if (pt > .6) text('Tap to skip', W / 2, H - 34, 17, '#33511f');
        }
        if (phase === 'moles') { text(pt < .9 ? 'Uh oh...' : pt < 1.9 ? 'Mole police!' : 'Run, ' + S.name + '!', W / 2, top + 212, 48); if (pt > 2.2) text('Tap to skip', W / 2, H - 34, 17, '#33511f'); }
        if (phase !== 'intro') { a.score(score); a.bar(time / full, time < 4); a.lives(3 - pokes); }
      }
    };
  }
});
