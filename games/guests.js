const GUESTPICS = {"sit": [0, 0, 18, 25], "run": [19, 0, 30, 17], "hog": [50, 0, 22, 15], "robin": [73, 0, 16, 15], "up": [90, 0, 19, 18], "down": [110, 0, 22, 16], "fly": [133, 0, 19, 13], "cat": [153, 0, 28, 27], "catrun": [182, 0, 40, 17], "owl": [223, 0, 15, 20], "owlfly": [239, 0, 38, 19], "mole": [278, 0, 30, 30]};   // made by design/art15/cut15.py
// Surprise visitors in the mini games (round 18). One at a time, now and then: a hedgehog walks past, a robin lands, a cat runs through.
// They never change the game: no points, nothing to avoid. Tap one and it runs off; the first time you find each one there is a coin for it.
// A game makes them with a.guests({ where, top, floor }) and calls update(dt, busy), draw() and tap(p). The forest game asks for a() and draws it itself.
MiniGames.guests = (() => {
  const A = MiniGames.api, sheet = new Image(), R = GUESTPICS;
  sheet.onload = () => { for (const k in R) { const [x, y, w, h] = R[k], c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(sheet, x, y, w, h, 0, 0, w, h); A.own('v-' + k, c); } on = true; }; sheet.src = PICS['guests']; let on = false;
  const NAME = { rabbit: 'a rabbit', hog: 'a hedgehog', robin: 'a robin', fly: 'a butterfly', cat: 'a cat', owl: 'an owl', mole: 'a party mole' }, last = { v: '' };
  // he found one: a short word, and the first time ever a coin
  function found(k) { const old = S.seen?.[k]; S.seen = { ...S.seen, [k]: (old || 0) + 1 }; if (!old) stat().coins += COINS.guest; save(); A.beep(620, .1, 'triangle', .06, 990); setTimeout(() => A.beep(880, .12, 'triangle', .06, 1240), 90); A.tell(old ? `Bye, ${NAME[k].split(' ').pop()}!` : `You found ${NAME[k]}! +${COINS.guest} coin`, 1.7, ['v-' + (k === 'rabbit' ? 'sit' : k)]); }
  const next = L => { const M = L.filter(k => k !== last.v), k = A.pick(M.filter(q => !S.seen?.[q]).length && Math.random() < .6 ? M.filter(q => !S.seen?.[q]) : M); return last.v = k; };
  function make({ where = 'lawn', top = 110, floor = A.H - 40, first = [5, 10] } = {}) {
    let v = null, wait = A.rnd(...first), t = 0; const KIND = { lawn: ['rabbit', 'hog', 'robin', 'fly', 'cat'], party: ['rabbit', 'hog', 'robin', 'fly', 'cat', 'mole'], market: ['robin', 'fly', 'cat', 'hog'] }[where];
    const low = () => where === 'market' ? floor - 2 : A.rnd(top + 70, A.H - 90);
    function come(k = next(KIND)) {
      const dir = Math.random() < .5 ? 1 : -1, x = dir > 0 ? -50 : A.W + 50; v = { k, x, dir, y: low(), a: 0, go: 0 };
      if (k === 'mole') { v.x = A.rnd(70, A.W - 70); v.stay = 3.4; } else if (k === 'robin') { v.tx = A.rnd(70, A.W - 70); v.ty = v.y; v.y -= 190; v.stay = A.rnd(2.5, 4); } else if (k === 'fly') v.y = where === 'market' ? A.rnd(190, floor - 130) : A.rnd(top + 60, A.H - 120); else if (k === 'rabbit') { v.tx = A.rnd(80, A.W - 80); v.stay = A.rnd(1.6, 3); }
    }
    const scare = () => { if (!v || v.go) return; v.go = .01; if (v.k !== 'mole') v.dir = v.x > A.W / 2 ? 1 : -1; };
    return {
      get now() { return v; }, come, scare,
      // near: the dogs of the game. Whoever sits on the grass is off when one comes close
      update(dt, near = [], quiet) {
        t += dt; if (!on) return; if (!v) { if (quiet) return; if ((wait -= dt) <= 0) { come(); wait = A.rnd(9, 17); } return; }
        v.a += dt; if (!v.go && v.k !== 'fly' && near.some(d => Math.hypot(d.x - v.x, (d.y - v.y) * 1.3) < 74)) scare(); if (v.go) v.go += dt; const f = v.go > 0;
        if (v.k === 'hog') v.x += v.dir * (f ? 120 : 34) * dt; else if (v.k === 'cat') v.x += v.dir * (f ? 380 : 62) * dt;
        else if (v.k === 'fly') { v.x += v.dir * (f ? 150 : 48) * dt; v.y += Math.sin(v.a * 2.3) * 34 * dt - (f ? 130 * dt : 0); }
        else if (v.k === 'rabbit') { if (f) v.x += v.dir * 400 * dt; else if (!v.sat) { v.x += v.dir * 210 * dt; if ((v.tx - v.x) * v.dir <= 0) v.sat = .01; } else if ((v.sat += dt) > v.stay) scare(); }
        else if (v.k === 'robin') { if (f) { v.x += v.dir * 260 * dt; v.y -= 230 * dt; } else if (!v.sat) { const k = Math.min(1, v.a / 1.1); if (v.a === dt) v.x0 = v.x; v.x0 ??= v.x; v.y0 ??= v.y; v.x = v.x0 + (v.tx - v.x0) * k; v.y = v.y0 + (v.ty - v.y0) * k * k; if (k === 1) v.sat = .01; } else { if ((v.sat += dt) > v.stay) scare(); if (Math.floor(v.sat * 1.6) !== v.hop) { v.hop = Math.floor(v.sat * 1.6); if (v.hop) v.x += v.dir * 9; } } }
        else if (v.k === 'mole') { if (!f && v.a > v.stay) scare(); if (v.go > .35) v = null; }
        if (v && (v.x < -80 || v.x > A.W + 80 || v.y < -60)) v = null;
      },
      draw() {
        if (!v) return; const f = v.go > 0, st = Math.floor(v.a * (f ? 14 : 7)) % 2, x = v.x, y = Math.round(v.y), flip = v.dir < 0, spr = (n, X, Y, o = {}) => A.spr('v-' + n, X, Y, { flip, ...o }), shade = w => A.oval(x, y - 1, w, 5, 'rgba(18,48,30,.26)');
        if (v.k === 'hog') { shade(28); spr('hog', x, y - st * 2); } else if (v.k === 'cat') { shade(34); spr(f ? 'catrun' : 'cat', x, y - (f ? st * 7 : st * 2)); }
        else if (v.k === 'fly') spr('fly', x, y, { mid: 1, kx: [1, .55][Math.floor(v.a * 9) % 2] }); else if (v.k === 'rabbit') { const run = f || !v.sat, u = run ? Math.abs(Math.sin(v.a * 11)) * 13 : 0; shade(24); spr(run ? 'run' : 'sit', x, y - u); }
        else if (v.k === 'robin') { if (f || !v.sat) spr(Math.floor(v.a * 12) % 2 ? 'up' : 'down', x, y); else { shade(16); spr('robin', x, y - (v.sat * 1.6 % 1 < .16 ? 6 : 0)); } }
        else { const k = f ? Math.max(.05, 1 - v.go / .3) : Math.min(1, v.a / .22); spr('mole', x, y, { ky: k }); if (!f && v.a > .2 && v.a < 1.5) for (let i = 0; i < 12; i++) { const q = v.a - .2, X = x + Math.cos(i * 2.4) * (30 + i * 4) * Math.min(1, q * 2.4), Y = y - 66 - Math.sin(i * 1.7 + 1) * 34 * Math.min(1, q * 3) + q * q * 120; A.rect(X - 3, Y - 3, 6, 6, ['#e2654f', '#f0c33c', '#5f9fd0', '#7fb648'][i % 4]); } }
      },
      tap(p) { if (!v || v.go || Math.abs(p.x - v.x) > 44 || p.y > v.y + (v.k === 'fly' ? 36 : 14) || p.y < v.y - (v.k === 'fly' ? 36 : 74)) return false; const k = v.k; found(k); scare(); return true; }
    };
  }
  A.guests = make; return { make, found, NAME, seen: k => S.seen?.[k] || 0, get on() { return on; } };
})();
