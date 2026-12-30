// Costumes that move like their animal (round 43b, 29 Dec 2026). The first seven: penguin, frog, crab, hedgehog, dolphin, parrot, bee. The other 24 are in moves2.js.
// Only his picture changes, never where he is or how fast: walking, doors, jobs and games stay as they were. Not in water, not in a race, a game or a play, not seen from straight above, and not with calm pictures on.
// One more animal = one entry in GO (how it goes) and, if it needs pictures of its own, one in PICS.
const Moves = window.Moves = (() => {
  const V = ['front', 'front3', 'side', 'back3', 'back'], TAU = Math.PI * 2, cl = (v, a, b) => Math.max(a, Math.min(b, v)), r = (a, b) => a + Math.random() * (b - a);
  const s = { k: '', ph: 0, t: 0, fast: false, q: 0, y: 0, turn: 0, side: 1, n: -1 };
  const kind = () => { const b = S.use?.body || '', k = b.startsWith('z-') ? b.slice(2) : ''; return GO[k] && !S.calm && !matchMedia('(prefers-reduced-motion: reduce)').matches ? k : ''; };
  // fast from a on, slow again under b: so he does not change his mind at every step
  const quick = (q, a, b) => { const was = s.fast; s.fast = q > (was ? b : a); if (s.fast !== was) s.t = 0; return s.fast; };
  // q: how fast, in squares of his own picture a second. h: which way he goes, 0 away from you, half a turn to you. bit: a small picture (acts.js). Each gives back [pose, how high, turned by]
  const GO = {
    // slow: he waddles. Fast: he throws himself on his tummy and slides
    penguin(q, dt, h, bit) {
      if (!quick(q, 100, 62)) { s.ph += dt * cl(q / 15, 2.4, 5.5); return [['wad1', 'stand', 'wad2', 'stand'][(s.ph * 2 | 0) % 4], (s.ph * 2 | 0) & 1]; }
      if (s.t < .16) return ['jump', 5]; s.ph += dt * 9; const n = s.ph | 0; if (n !== s.n && n % 2 === 0) bit('puff2', r(-8, 8), 1, r(-14, 14), r(6, 16), .4); s.n = n; return ['slide', s.t < .3 ? 1 : 0];
    },
    // down on his knees, a big jump, down again
    frog(q, dt, h, bit) { s.ph += dt * cl(q / 62, 1.25, 2.9); const u = s.ph % 1, n = s.ph | 0; if (n !== s.n) { if (s.n >= 0) for (const x of [-7, 7]) bit('puff2', x, 1, x * 1.6, 6, .3); s.n = n; } return u < .27 ? ['frog1', 0] : ['frog2', Math.sin((u - .27) / .73 * Math.PI) * cl(9 + q / 22, 11, 22)]; },
    // sideways, with his face to you when he can
    crab(q, dt, h) { s.ph += dt * cl(q / 11, 5, 15); const to = Math.cos(h + s.side * Math.PI / 2), other = Math.cos(h - s.side * Math.PI / 2); if (other < to - .5) s.side = -s.side; return [(s.ph | 0) & 1 ? 'walk1' : 'walk2', (s.ph / 2 | 0) & 1, s.side * Math.PI / 2]; },
    // small quick steps. Fast: he rolls up and rolls
    hedgehog(q, dt, h, bit) {
      if (!quick(q, 92, 55)) { s.ph += dt * cl(q / 7, 4, 11); return [(s.ph | 0) & 1 ? 'walk1' : 'walk2', 0]; }
      s.ph += q * dt / 8.2; const n = s.ph | 0; if (n !== s.n && n % 8 === 0) bit('puff2', r(-5, 5), 1, r(-10, 10), r(8, 18), .4); s.n = n; return ['ball' + n % 8, Math.abs(Math.sin(s.ph / 8 * Math.PI)) * 3 + (s.t < .2 ? 4 : 0)];
    },
    // out of the ground and in again, nose up, nose down, as if it were the sea
    dolphin(q, dt, h, bit) { s.ph += dt * cl(q / 105, 1, 2.1); const u = s.ph % 1, n = s.ph | 0; if (n !== s.n) { for (let i = 0; i < 5; i++) bit(i & 1 ? 'tear' : 'drop', r(-8, 8), 2, r(-20, 20), r(22, 44), .5, 110); s.n = n; } return [u < .36 ? 'dol1' : u < .62 ? 'slide' : 'dol2', Math.sin(u * Math.PI) * cl(12 + q / 20, 14, 26)]; },
    // three steps, and he is in the air
    parrot(q, dt) { s.ph += dt * cl(q / 24, 5, 8.5); if (!quick(q, 70, 38)) return [['walk1', 'stand', 'walk2', 'stand'][(s.ph | 0) % 4], 0]; const n = s.ph | 0; s.n = n; return [n & 1 ? 'fly1' : 'fly2', cl(s.t * 46, 0, 15) + (n & 1 ? 0 : 2)]; },
    // up at the first step, low over the grass, his bottom to the left and to the right. Fast: higher, and in bends
    bee(q, dt, h, bit) { const f = quick(q, 105, 66); s.ph += dt * (f ? 17 : 13); const n = s.ph | 0, w = Math.min(1, s.t2 = (s.t2 || 0) + dt * 3.5); if (n !== s.n && n % 26 === 0) bit('petal', r(-6, 6), 12, r(-10, 10), r(2, 8), .8, 30); s.n = n; return [n & 1 ? 'bee1' : 'bee2', w * ((f ? 15 : 9) + Math.sin(s.ph * .42) * 2.6), Math.sin(s.ph * .3) * (f ? .5 : .32) * w]; },
  };
  // he goes. null: he walks as always
  function go(q, dt, h, bit) { const k = kind(); if (!k) return rest(); if (k !== s.k) Object.assign(s, { k, ph: 0, t: 0, t2: 0, fast: false, q, n: -1 }); s.t += dt; s.q += (q - s.q) * Math.min(1, dt * 7); const [p, y, turn = 0] = GO[k](s.q, dt, h, bit || (() => {})); s.y = Math.round(y); s.turn = turn; return { p, y: s.y, turn }; }
  function rest() { s.k = ''; s.turn = 0; s.y = 0; s.fast = false; return null; }
  // he stands still in the air: down in a few moments
  const fall = dt => { s.k = ''; s.turn = 0; s.fast = false; return s.y = Math.max(0, s.y - Math.max(1, Math.round(dt * 110))); };

  /* ---------- on the planet (sea.js asks, when nothing else is going on) ---------- */
  function planet(dt, G) {
    const D = G.dog; if (D.how || D.wet || G.st.z > .5 || G.st.fly || !kind()) return void rest();
    if (!D.go) { if (s.y > 0) { const y = fall(dt); D.how = { y }; } else rest(); return; }
    const m = go(D.v / D.sz, dt, Math.atan2(D.to.dot(D.rt), D.to.dot(G.st.T)), G.bit); if (m) D.how = { p: m.p, y: m.y, turn: m.turn * 180 / Math.PI };
  }

  /* ---------- the pictures: made from the one where he stands, in his costume ---------- */
  // o: { L, R, MID, C, pic, lean, leg, add(name, picture, mid) }
  const at = (p, x, y) => x >= 0 && y >= 0 && x < p.w && y < p.h ? p.d[y * p.w + x] : null;
  const PICS = {
    penguin(o) { each(o, (v, p, m, c) => { for (const [n, k] of [['wad1', .2], ['wad2', -.2]]) { const f = Math.ceil(.2 * p.h); o.add(`${n}-${v}`, o.pic(p.w + f * 2, p.h, (x, y) => at(p, x - f - Math.round(k * (p.h - 1 - y)), y)), m + f); } flat(o, v, p, m, c, '#f5a32c'); }); },
    dolphin(o) {
      each(o, (v, p, m, c) => { const q = flat(o, v, p, m, c), slope = { side: .5, front3: .34, back3: -.34 }[v] || 0, f = Math.ceil(Math.abs(slope) * q.w / 2) + 1;
        for (const [n, k] of [['dol1', slope], ['dol2', -slope]]) o.add(`${n}-${v}`, o.pic(q.w, q.h + f, (x, y) => at(q, x, y - Math.round(f / 2 + k * (x - q.w / 2)))), q.mid); });
    },
    frog(o) {
      each(o, (v, p, m) => { const n = o.leg + 1, low = Math.ceil(n * .45), off = n - low, sp = Math.round(m) + (v === 'side' || v === 'front3' ? 3 : 0), f = 3, side = x => x < sp ? -1 : 1;
        // knees out: the lowest rows of his legs lie closer together and wider apart
        o.add('frog1-' + v, o.pic(p.w + f * 2, p.h - off, (x, y) => { const X = x - f; if (y < p.h - n) return at(p, X, y); const j = y - (p.h - n), g = Math.min(f, j + 1), Y = p.h - n + Math.round(j * (n - 1) / Math.max(1, low - 1)); return at(p, X + g, Y) && X + g < sp ? at(p, X + g, Y) : X - g >= sp ? at(p, X - g, Y) : null; }), m + f);
        const q = o.lean(p, v === 'side' ? 1.6 : .8, .8, sp, o.leg); o.add('frog2-' + v, q, m + q.off); });
    },
    parrot(o) {
      const K = { r: '#e83a40', R: '#b82430', y: '#fcc840', b: '#3a8ce0', B: '#2a68b0' }, G = L => { const w = Math.max(...L.map(l => l.length)); return o.pic(w, L.length, (x, y) => { const e = L[y][x]; return e && e !== '.' ? o.C(K[e]) : null; }); };
      // the left wing, its shoulder at the right end. Up and down
      const UP = G(['bb.........', 'bbbb.......', 'Bbbbyy.....', '.Bbbbyyr...', '.Bbbbyyrrr.', '..Bbbyyyrrr', '...Bbbyyrrr', '....Bbyyrrr', '......yyrrR']), DN = G(['......rrrrr', '....yrrrrrr', '...yyyrrrrR', '..byyyrrrR.', '.bbbyyyrR..', '.bbbbyyR...', 'bbbbB......', 'bbbB.......', 'bb.........']);
      const WS = G(['..bb.......', '..bbbb.....', '..Bbbbby...', '...Bbbbyyr.', '...Bbbbyyrr', '....Bbbyyrr', '....Bbbyyrr', '.....bbyrrr', '......yrrrR']), WD = G(['..rrrrr....', '.rrrrrrr...', '.rrrrrryy..', '.Rrrryyyyb.', '..Rryyybbbb', '...yyybbbbb', '....ybbbbbB', '.....bbbbB.', '......bbB..']);
      each(o, (v, p, m, c) => { const cut = o.leg - 2, h = p.h - cut, f = 9, up = 6, fb = v === 'front' || v === 'back';
        for (const [n, a, b] of [['fly1', UP, WS], ['fly2', DN, WD]]) {
          const q = o.pic(p.w + f * 2, h + up, (x, y) => at(p, x - f, y - up)), M = m + f, y0 = up + Math.round(p.h * .52), put = (w, x0, y1, flip, over) => { for (let j = 0; j < w.h; j++) for (let i = 0; i < w.w; i++) { const e = w.d[j * w.w + (flip ? w.w - 1 - i : i)], X = Math.round(x0 + i), Y = Math.round(y1 + j); if (e && X >= 0 && Y >= 0 && X < q.w && Y < q.h && (over || !q.d[Y * q.w + X])) q.d[Y * q.w + X] = e; } }, rise = n === 'fly1' ? -7 : 0;
          if (fb) { put(a, M - 5 - a.w, y0 + rise, 0, 1); put(a, M + 5, y0 + rise, 1, 1); } else if (v === 'side') put(b, M - 1, y0 + rise + (n === 'fly1' ? -1 : 0), 1, 1); else { put(a, M - 5 - a.w, y0 + rise, 0, 0); put(b, M + 0, y0 + rise, 1, 1); }
          o.add(`${n}-${v}`, q, M); } });
    },
    // two pairs of clear wings that beat, his feet hang down
    bee(o) {
      const K = { w: '#eef8ff', b: '#b8d4e6', B: '#8fb4cc' }, G = L => { const w = Math.max(...L.map(l => l.length)); return o.pic(w, L.length, (x, y) => { const e = L[y][x]; return e && e !== '.' ? o.C(K[e]) : null; }); };
      // the wing to the left, its root at the lower right end. Up and down; and the same from the side
      const UP = G(['..bbb......', '.bwwwb.....', 'bwwwwwb....', 'bwwwwwwb...', '.bwwwwwwb..', '..bbwwwwwb.', '....bbwwwwb', '......bbwwb', '........bbb']), DN = G(['.......bbbb', '...bbbbwwwb', '.bbwwwwwwwb', 'bwwwwwwwbb.', 'bwwwwwbb...', '.bbbbb.....']), SU = G(['...bbb....', '..bwwwb...', '.bwwwwwb..', '.bwwwwwb..', '.bwwwwwb..', '..bwwwb...', '..bwwwb...', '...bwb....']), SD = G(['..bbbbbb..', '.bwwwwwwb.', '..bbwwwwwb', '....bbbbb.']);
      each(o, (v, p, m) => { const cut = Math.max(1, Math.round(o.leg * .4)), h = p.h - cut, f = 10, up = 7, fb = v === 'front' || v === 'back';
        for (const [n, a, b] of [['bee1', UP, SU], ['bee2', DN, SD]]) {
          const q = o.pic(p.w + f * 2, h + up, (x, y) => { const Y = y - up; return at(p, x - f, Y > h - 4 ? Y + cut : Y); }), M = m + f, y0 = up + Math.round(p.h * .42), put = (w, x0, y1, flip, over) => { for (let j = 0; j < w.h; j++) for (let i = 0; i < w.w; i++) { const e = w.d[j * w.w + (flip ? w.w - 1 - i : i)], X = Math.round(x0 + i), Y = Math.round(y1 + j); if (e && X >= 0 && Y >= 0 && X < q.w && Y < q.h && (over || !q.d[Y * q.w + X])) q.d[Y * q.w + X] = e; } }, hi = n === 'bee1' ? -a.h + 3 : 0;
          if (fb) { put(a, M - 4 - a.w, y0 + hi, 0, v === 'back'); put(a, M + 4, y0 + hi, 1, v === 'back'); } else if (v === 'side') { let k = 0; while (k < p.h - 3 && !at(p, Math.round(m) + 6, k)) k++; put(b, M + 1, up + k + (n === 'bee1' ? -b.h + 3 : -1), 0, 1); } else { put(a, M - 4 - a.w, y0 + hi, 0, 0); put(b, M + 1, y0 - 2 + (n === 'bee1' ? -b.h + 3 : 0), 0, 1); }
          o.add(`${n}-${v}`, q, M); } });
    },
    // rolled up: a ball with his nose, his paws and his spikes on it, turned a bit more each time. Seen from the side it turns like a wheel, from the front it comes over the top
    hedgehog(o) {
      const D = DISGUISE.D.hedgehog, C = D.c.map(o.C), tip = o.C('#d8b88c'), skin = o.C(D.hem), pink = o.C('#e0a890'), ink = o.C('#2a1c16'), R0 = 10.5, W = 27;
      const ball = (i, side) => { const w = -i / 8 * TAU, cs = Math.cos(w), sn = Math.sin(w);
        // back into the ball as it lies at the start: x to his nose, y up, z to his left
        const own = (x, y, z) => side ? [-x * cs + y * sn, y * cs + x * sn, z] : [z * cs + y * sn, y * cs - z * sn, x];
        return o.pic(W, W - 3, (X, Y) => { const x = X - 13, y = 12 - Y, l = Math.hypot(x, y), a = Math.atan2(y, x) + (side ? w : 0), sp = (Math.round((a + 9 * TAU) / TAU * 18) & 1) ? 1.9 : 0; if (l > R0 + sp) return null; const e = Math.min(1, l / R0), z = Math.sqrt(1 - e * e), [f, u, t] = own(x / R0 / Math.max(1, l / R0), y / R0 / Math.max(1, l / R0), z);
          if (f > .93) return ink; if (f > .5 && u < .62 && l <= R0) { if (u > .24 && u < .5 && Math.abs(Math.abs(t) - .44) < .11) return ink; return skin; }
          if (u < -.62 && l <= R0) return Math.abs(Math.abs(t) - .4) < .24 && Math.abs(Math.abs(f) - .42) < .2 ? pink : skin;
          if (l > R0) return tip; const la = Math.round(Math.asin(cl(f, -1, 1)) * 5), lo = Math.round(Math.atan2(t, u) * 4), k = (la + lo * 2 + 40) % 3; return k === 0 ? tip : y - x * .5 > 5 ? C[0] : y + x < -7 ? C[2] : C[1]; }); };
      for (let i = 0; i < 8; i++) { const a = ball(i, 1), b = ball(i, 0); o.add(`ball${i}-side`, a, 13.5); o.add(`ball${i}-front`, b, 13.5); o.same(`ball${i}-front3`, `ball${i}-side`); o.same(`ball${i}-back3`, `ball${i}-side`); o.same(`ball${i}-back`, `ball${(12 - i) % 8}-front`); }
    },
  };
  const each = (o, f) => { for (const v of V) { const q = o.L.find(e => e[0] === 'w-stand-' + v); if (q) f(v, q[1], o.MID[q[0]] ?? q[1].w / 2, DISGUISE.D[o.k].c); } };
  // on his tummy: the legs are gone, his paws lie in front of him and behind him
  function flat(o, v, p, m, c, feet) {
    const cut = o.leg + 2, h = p.h - cut, f = 6, w = p.w + f * 2, A = o.C(c[1]), B = o.C(c[2]), F = feet ? o.C(feet) : B, F2 = feet ? o.C('#cc7c18') : B, q = o.pic(w, h, (x, y) => at(p, x - f, y)); let a = w, b = 0; for (let x = 0; x < w; x++) if (at(q, x, h - 1) || at(q, x, h - 2)) { a = Math.min(a, x); b = Math.max(b, x); }
    const paw = (x0, n, c1, c2) => { for (let i = 0; i < n; i++) for (let j = 1; j <= 3; j++) { const x = x0 + i; if (x < 0 || x >= w || (i === 0 || i === n - 1) && j === 3) continue; q.d[(h - j) * w + x] = j === 1 ? c2 : c1; } };
    if (v === 'side') { paw(a - 5, 7, A, B); paw(b - 1, 7, F, F2); } else if (v === 'front3') { paw(a - 4, 6, A, B); paw(b - 1, 6, F, F2); } else if (v === 'front') { paw(a - 4, 6, A, B); paw(b - 1, 6, A, B); } else { paw(a - 3, 6, F, F2); paw(b - 2, 6, F, F2); }
    q.mid = m + f; o.add('slide-' + v, q, m + f); return q;
  }
  // make.js asks when he gets dressed: only the pictures of the costume he wears
  const pics = (body, o) => { const k = String(body || '').replace(/^z-/, ''); if (k !== body && PICS[k]) PICS[k]({ ...o, k }); };
  const POSES = ['slide', 'wad1', 'wad2', 'dol1', 'dol2', 'frog1', 'frog2', 'fly1', 'fly2', 'bee1', 'bee2', ...[0, 1, 2, 3, 4, 5, 6, 7].map(i => 'ball' + i)];
  // what the friend tells you with its present
  const SAY = { penguin: 'Run and he slides on his tummy', frog: 'Walk and he hops', crab: 'Walk and he scuttles sideways like a crab', hedgehog: 'Run and he rolls like a ball', dolphin: 'Walk and he leaps like a dolphin', parrot: 'Run and he takes off!', bee: 'Walk and he buzzes over the grass' };
  // moves2.js brings the other animals
  const more = (a, b, c, d) => { Object.assign(GO, a); Object.assign(PICS, b); Object.assign(SAY, c); POSES.push(...d); }, flatten = (...a) => { const q = flat(...a); return { p: q, m: q.mid }; };
  return { more, flatten, at, quick, go, rest, fall, planet, pics, POSES, SAY, kind, get on() { return !!kind(); }, get turn() { return s.turn; }, get s() { return s; } };
})();
// the little things he does by himself while he runs (sea.js, MOVES) would cut into his walk. Only those that still give an adventure (rank.js) may
Moves.lets = (k, m) => !Moves.on || m.on === 'water' || /^(skate|pirouette|roll|zoomies)$/.test(k) && !S.adv?.moves?.[k];
