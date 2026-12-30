// Seasons and holidays (round 20). A season gives the whole world outside other colours, and snow or leaves come down. A holiday puts up decorations everywhere: in every room, on the house, in the garden and on the whole map.
// Both are bought in the shop (data.js, SHELF: season and deco) and are in S.use.season and S.use.deco. On the day itself the decorations are there for free (S.decoOff: put away for this year).
// The pictures come from ChatGPT (art/deco.png, decopics.js, design/art16). Garlands, snow and leaves are made by rule here. make.js (tint) puts the colours on the sheet, world.js (scenery, house) asks for the things.
const Season = window.Season = (() => {
  const { pic, C } = Make, hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }, lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, t) => [0, 1, 2].map(i => Math.round(a[i] + (b[i] - a[i]) * t)), ramp = (...q) => q.map(C);

  /* ---------- the colours of a season ---------- */
  const SNOW = ramp('#b3cadd', '#c8dae8', '#dae7f0', '#e8f0f6', '#f5f9fc', '#ffffff'), COLD = ramp('#24403f', '#325552', '#456c66', '#5f857c');
  const FALL = { orange: ramp('#5e2a16', '#8f3f1c', '#bd5722', '#dd7a2c', '#efa040', '#f8c65e'), red: ramp('#4f1a1c', '#7d2622', '#a83629', '#ca4c30', '#e27243', '#f09c62'), yellow: ramp('#6d4a12', '#99691a', '#c48e24', '#e0ae35', '#f0cd54', '#fae284'), rust: ramp('#46241a', '#6d3520', '#925026', '#b56d30', '#d29042', '#e8b35e'), olive: ramp('#4f4d20', '#6d6829', '#89813a', '#a09546', '#b7a955', '#cdbf6e') };
  const TREE = { tree: 'orange', 'a-tree': 'orange', beech: 'red', 'a-beech': 'red', birch: 'yellow', 'a-birch': 'yellow', oak: 'rust', 'oak-bare': 'rust', bush: 'red', 'a-bush': 'red', 'fn-hedge': 'rust', 'ft-hedge': 'rust', bramble: 'orange', fern: 'olive', 'a-fern': 'olive', ferns: 'olive', 'lk-reeds': 'olive', 'lk-iris': 'olive', flowers: 'olive', 'a-flowers': 'olive', bank: 'orange', 'air-hill': 'orange', deep: 'orange', branch: 'orange', limb: 'red' };
  const GRASS = { lawn: 1, 'g-grass': 1, 'g-forest': 1 }, STONE = { path: .5, 'g-cobble': .46, 'g-pave': .5, 'g-earth': .55, 'g-water': .3, 'g-deck': .5 }, PINE = { pine: 1, 'a-pine': 1 };
  // what snow lies on: how many squares deep
  const CAP = { pine: 4, beech: 3, birch: 3, tree: 4, oak: 3, 'oak-bare': 3, bush: 4, fern: 2, ferns: 2, 'lk-reeds': 3, 'lk-iris': 2, bramble: 3, flowers: 2, rock: 5, boulder: 6, stump: 3, oldstump: 3, trunk: 3, shroom: 3, hay: 5, crow: 2, mill: 3, boat: 2, sign: 3, post9: 3, notice: 3, arch: 3, lamp: 2, hurdle: 3, ring: 2, tunnel: 4, mound: 3, 'gate-l': 2, 'gate-r': 2, gate: 2, 'gg-l': 2, 'gg-r': 2, 'gg-shut': 2, fence: 2, 'fn-plank': 3, 'fn-hedge': 5, 'fn-stone': 3, 'po-wood': 2, 'po-plank': 2, 'w-red': 7, 'w-gold': 7, 'w-green': 7, pot: 2, can: 2, bunting: 1 };
  const TOPS = { 'ft-hedge': 1, 'ft-stone': 1, 'ft-wood': 1, 'ft-plank': 1, 'pt-wood': 1, 'pt-plank': 1 }, SOLID = ['k-bench', 'k-bin', 'k-house', 'k-cup', 'k-pool'], ROOF = ['r-red', 'r-blue', 'r-brown', 'r-green', 'r-grey', 'r-plum', 'r-gold', 'r-pink', 'hr-pyramid', 'hr-temple', 'hr-cabin', 'hr-igloo', 'hr-tent', 'hr-cave', 'hr-hare', 'hr-cliff', 'hr-pass', 'hr-stilt', 'hr-leafhouse', 'hr-mill', 'hr-hut', 'hr-straw'];
  const green = c => c[1] > c[0] * .9 && c[1] > c[2] * 1.12;
  const range = (q, f) => { let a = 255, b = 0; for (const c of q.d) if (c && f(c)) { const l = lum(c); a = Math.min(a, l); b = Math.max(b, l); } return c => clamp((lum(c) - a) / Math.max(20, b - a), 0, 1); }, step = (R, t) => R[Math.round(clamp(t, 0, 1) * (R.length - 1))], keep = (c, v) => [v[0], v[1], v[2], c[3]];
  const LEAVES = ramp('#c94a2c', '#e07f2e', '#eeb13f', '#a83629');
  function fall(n, q) {
    const g = range(q, green), top = /^a-/.test(n);
    if (n === 'air-blue') return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; return c && keep(c, mix(c, [255, 226, 186], .16 + .14 * y / q.h)); });
    if (n === 'air-hill') return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; return c && keep(c, mix(c, step(FALL.rust, .25 + lum(c) / 255 * .8), .34)); });
    if (GRASS[n]) return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; if (!c) return null; const h = hash(x >> 1, y, 3) % (n === 'g-forest' ? 13 : 61); if (h < 1) return keep(c, LEAVES[hash(x >> 1, y, 5) % 4]); return keep(c, green(c) ? mix(step(FALL.olive, .16 + g(c) * .74), c, .3) : mix(c, [190, 140, 70], .18)); });
    if (STONE[n]) return n === 'g-water' ? null : pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; return c && (hash(x >> 1, y, 7) % 71 < 1 ? keep(c, LEAVES[hash(x >> 1, y, 9) % 4]) : c); });
    if (!TREE[n]) return null; const A = FALL[TREE[n]], B = FALL[{ orange: 'yellow', red: 'orange', yellow: 'orange', rust: 'yellow', olive: 'yellow' }[TREE[n]]];
    // every tree has some leaves in a second colour. In a wood in the distance whole trees differ
    const w = ['bank', 'air-hill', 'deep'].includes(n) ? 11 : top ? 6 : 5; return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; if (!c || !green(c)) return c; const o = hash((x + (y >> 1) % 3) / w | 0, y / w | 0, 4) % 7; return keep(c, step(w === 11 ? [A, B, FALL.red, FALL.olive, A, B, FALL.rust][o] : o < 1 ? B : A, g(c))); });
  }
  function winter(n, q, r) {
    const g = range(q, green), at = (x, y) => q.d[y * q.w + x];
    if (n === 'air-blue') return pic(q.w, q.h, (x, y) => { const c = at(x, y); return c && keep(c, mix(c, [222, 233, 243], .42)); });
    if (n === 'air-hill') { const l = range(q, () => true); return pic(q.w, q.h, (x, y) => { const c = at(x, y); return c && keep(c, mix(c, step(SNOW, l(c) * 1.1 - .05), .72)); }); }
    if (GRASS[n]) { const l = range(q, () => true); return pic(q.w, q.h, (x, y) => { const c = at(x, y); return c && keep(c, step(SNOW, .3 + l(c) * .62 + (hash(x, y, 1) % 37 < 1 ? .3 : 0))); }); }
    if (STONE[n]) return pic(q.w, q.h, (x, y) => { const c = at(x, y), k = STONE[n]; return c && keep(c, mix(c, n === 'g-water' ? [150, 196, 222] : [238, 244, 249], n === 'g-water' ? k : k + (hash(x / 5 | 0, y / 3 | 0, 2) % 5 < 1 ? .26 : 0))); });
    if (ROOF.includes(n)) { const l = range(q, () => true); return pic(q.w, q.h, (x, y) => { const c = at(x, y); if (!c) return null; return keep(c, step(SNOW, (hash(x >> 2, y >> 1, 6) % 29 < 1 ? .3 : .5) + l(c) * .5)); }); }
    if (TOPS[n]) return pic(q.w, q.h, (x, y) => { const c = at(x, y); return c && keep(c, SNOW[hash(x, y, 1) % 9 < 2 ? 4 : 5]); });
    // solid things: the highest blocks are snow, two thick
    if (SOLID.includes(n)) { const [, , w, d, L, cols = L] = r, o = q.d.slice(), i = (u, v, l) => ((l / cols | 0) * d + v) * q.w + (l % cols) * w + u; for (let v = 0; v < d; v++) for (let u = 0; u < w; u++) for (let l = L - 1, k = 0; l >= 0 && k < 2; l--) { const c = q.d[i(u, v, l)]; if (!c) { if (k) break; continue; } o[i(u, v, l)] = keep(c, c[2] > c[0] + 24 && n === 'k-pool' ? [206, 230, 243] : SNOW[k ? 3 : 5]); k++; } return { w: q.w, h: q.h, d: o }; }
    const cap = CAP[n] || 0, leafy = TREE[n] || PINE[n], above = /^a-/.test(n), far = ['bank', 'air-hill', 'deep'].includes(n); if (!cap && !leafy) return null;
    return pic(q.w, q.h, (x, y) => {
      const c = at(x, y); if (!c) return null; let k = 0; while (k < cap && y - k >= 0 && at(x, y - k)) k++; const deep = cap && 1 + hash(x >> 1, 1, 8) % cap; if (cap && k <= deep && (k < cap || y < cap)) return keep(c, SNOW[k < 2 ? 5 : k < 4 ? 4 : 3]);
      if (!leafy || !green(c)) return leafy && !far ? keep(c, mix(c, [120, 140, 160], .12)) : c; const t = g(c);
      if (PINE[n]) return keep(c, t > .66 ? SNOW[t > .84 ? 5 : 3] : mix(c, COLD[Math.min(3, t * 5 | 0)], .45)); return keep(c, t > (above ? .34 : .46) ? step(SNOW, .1 + (t - .4) * 1.5) : COLD[Math.min(3, t * 8 | 0)]);
    });
  }
  const NAMES = [...new Set(['air-blue', ...Object.keys(TREE), ...Object.keys(GRASS), ...Object.keys(STONE), ...Object.keys(PINE), ...Object.keys(CAP), ...Object.keys(TOPS), ...SOLID, ...ROOF])];

  /* ---------- the holidays ---------- */
  // out: what stands along the paths and in the garden. in: what stands in a room, the first one is the biggest. hang: what hangs from the garland. fly: what moves
  const DAYS = {
    halloween: { n: 'Halloween', on: '31 October', hi: 'Happy Halloween!', out: ['x-lantern', 'x-pumpkins', 'x-lantern', 'x-grave', 'x-candles', 'x-lantern', 'x-cauldron', 'x-cat'], in: ['x-pumpkins', 'x-cauldron', 'x-cat', 'x-candles', 'x-sweets', 'x-lantern'], hang: 'x-bat2', door: 'x-ghost', gate: 'x-pumpkins', show: ['x-pumpkins', 'x-ghost', 'x-cat', 'x-cauldron'], lights: ['#ffb03a', '#ff8a2a', '#ffd86a'], flags: ['#e8822c', '#2f2a35', '#f6ecd0'] },
    thanks: { n: 'Thanksgiving', on: 'the fourth Thursday of November', hi: 'Happy Thanksgiving!', out: ['x-gourds', 'x-corn', 'x-bale', 'x-apples', 'x-barrow', 'x-gourds', 'x-corn', 'x-horn'], in: ['x-table', 'x-horn', 'x-corn', 'x-gourds', 'x-apples', 'x-bale'], hang: 'x-leafring', door: 'x-leafring', gate: 'x-corn', show: ['x-turkey1', 'x-horn', 'x-table', 'x-corn'], flags: ['#e07f2e', '#b0432a', '#eeb13f'] },
    xmas: { n: 'Christmas', on: '24 and 25 December', hi: 'Merry Christmas!', out: ['x-snowman', 'x-cane', 'x-gifts', 'x-lamp', 'x-cane', 'x-soldier', 'x-snowman', 'x-deer'], in: ['x-fir', 'x-gifts', 'x-soldier', 'x-lamp', 'x-gifts', 'x-cane'], hang: 'x-stocking', door: 'x-wreath', gate: 'x-soldier', show: ['x-tree', 'x-snowman', 'x-gifts', 'x-deer'], lights: ['#ffd65a', '#ff6a55', '#7fd0ff', '#fff3c4'], flags: ['#d23b3b', '#f6ecd0', '#3f8a4a'] },
  };
  const day = d => { const m = d.getMonth(), n = d.getDate(); return m === 9 && n === 31 ? 'halloween' : m === 10 && d.getDay() === 4 && n > 21 && n < 29 ? 'thanks' : m === 11 && (n === 24 || n === 25) ? 'xmas' : ''; }, today = () => day(D.today()), key = k => k + D.today().getFullYear();
  // to look at one before you buy it: { kind, k, till }
  let trial = null; const tries = kind => trial && trial[0] === kind ? trial[1] : Home.st.tr && Home.st.tr[0] === kind ? Home.st.tr[1] : null;
  const free = () => { const t = today(); return t && S.decoOff !== key(t) ? t : ''; }, season = () => tries('season') || S.use.season || 'summer', deco = () => { const t = tries('deco'); return t !== null ? t : free() || S.use.deco || ''; }, now = () => season() + '|' + deco();
  // fairy lights in the trees, and other flags between the lamps
  function dress(n, q, k) {
    const P = DAYS[k]; if (!P) return q; if (n === 'bunting') { const F_ = P.flags.map(C); return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; if (!c || y < 3) return c; const m = F_[(x / 10 | 0) % 3], l = lum(c); return keep(c, l < 90 ? mix(m, [30, 20, 30], .3) : m); }); }
    if (!P.lights || !['pine', 'bush', 'tree', 'beech', 'birch', 'oak', 'oak-bare', 'fn-hedge'].includes(n)) return q; const L = P.lights.map(C), s = ['pine', 'bush', 'fn-hedge'].includes(n) ? 9 : 14, o = q.d.slice(), old = q.was || q;
    for (let j = 0; j * s < q.h; j++) for (let i = 0; i * s < q.w; i++) { const h = hash(i, j, 12), x = i * s + h % (s - 2), y = j * s + (h >> 5) % (s - 2); if (x + 1 >= q.w || y + 1 >= q.h) continue; const w = [0, 1, q.w, q.w + 1].map(e => y * q.w + x + e); if (!w.every(e => old.d[e] && green(old.d[e]))) continue; const c = L[h % L.length]; w.forEach((e, z) => { o[e] = [...(z === 3 ? mix(c, [120, 60, 30], .25) : c).slice(0, 3), 254]; }); }
    return { w: q.w, h: q.h, d: o };
  }
  // a green of 254 means: a square that takes a paint colour. Those stay as they are, and no new square may have it
  const slot = c => c && c[1] === 254, safe = c => slot(c) ? [c[0], 253, c[2], c[3]] : c;
  // the same for the things out of blocks (vox.js). C_: the colours of the thing. Gives other colours, and which one each square gets: c its colour, dep how deep under the open sky (0 to 3)
  function block(n, C_) {
    const s = season(), P = DAYS[deco()], grn = C_.map(green), g = range({ d: C_ }, green), k = C_.length, cap = n === 'house' ? 2 : CAP[n] || 0, leafy = TREE[n] || PINE[n], lit = P && P.lights && ['pine', 'bush', 'tree', 'beech', 'birch', 'oak'].includes(n) ? P.lights.map(C) : null; let pal = null, f = c => c;
    if (s === 'fall' && TREE[n]) { const A = FALL[TREE[n]], B = FALL[{ orange: 'yellow', red: 'orange', yellow: 'orange', rust: 'yellow', olive: 'yellow' }[TREE[n]]]; pal = [A, B].flatMap(R => C_.map((c, i) => grn[i] ? keep(c, step(R, g(c))) : c)); f = (c, dep, u, v, l) => grn[c] && hash(u / 6 | 0, v / 6 | 0, l / 6 | 0) % 7 < 1 ? c + k : c; }
    if (s === 'winter' && (cap || leafy)) {
      const l_ = range({ d: C_ }, () => true), cold = C_.map((c, i) => { if (!leafy) return c; if (!grn[i]) return keep(c, mix(c, [120, 140, 160], .12)); const t = g(c); return keep(c, PINE[n] ? t > .66 ? SNOW[t > .84 ? 5 : 3] : mix(c, COLD[Math.min(3, t * 5 | 0)], .45) : t > .46 ? step(SNOW, .1 + (t - .4) * 1.5) : COLD[Math.min(3, t * 8 | 0)]); });
      pal = [...cold, ...C_.map(c => keep(c, step(SNOW, .55 + .5 * l_(c))))]; f = (c, dep, u, v) => cap && dep < 3 && dep <= hash(u >> 1, v >> 1, 8) % cap ? c + k : c;
    }
    if (lit) { const old = f, from = (pal ||= [...C_]).length; pal = [...pal, ...lit.map(c => [c[0], c[1], c[2], 1])]; f = (c, dep, u, v, l) => grn[c] && hash(u >> 1, v >> 1, (l >> 1) + 50) % (n === 'bush' ? 30 : 42) < 1 ? from + (u + v + l >> 1) % lit.length : old(c, dep, u, v, l); }
    return pal && { pal: pal.map(c => [c[0], Math.min(253, c[1]), c[2], c[3] === 1 ? 1 : 0]), f };
  }
  const put = () => { VOX.at.tree && VOX.paint(block); const s = season(), k = deco(); Make.tint(s === 'summer' && !k ? [] : NAMES, (n, q, r) => { const a = s === 'winter' ? winter(n, q, r) : s === 'fall' ? fall(n, q) : null, z = a ? Object.assign(a, { was: q }) : q, e = dress(n, z, k); return e === q ? null : { w: e.w, h: e.h, d: e.d.map((c, i) => slot(q.d[i]) ? q.d[i] : safe(c)) }; }); };

  /* ---------- pictures made by rule: garlands, snow, leaves, and a tree for each season ---------- */
  const swag = x => 2 + Math.round(4.5 * Math.sin(Math.PI * ((x % 32) + .5) / 32)), dot = (x, y, a, b, r) => Math.hypot(x + .5 - a, y + .5 - b) <= r;
  const GARLAND = {
    'gl-xmas': pic(64, 16, (x, y) => { const s = swag(x), e = x % 32, L = [['#ffd65a', '#c98a26'], ['#ff6a55', '#a82f34'], ['#7fd0ff', '#3f7fae']][(x >> 3) % 3]; if (e > 27 || e < 4) { const u = e > 27 ? e - 32 : e, B = ['rr....rr', 'rRr..rRr', 'rrrRRrrr', '.rrRRrr.', '..rRRr..', '.rr..rr.', '.r....r.'][y]?.[u + 4]; if (B && B !== '.') return C(B === 'R' ? '#a82f34' : '#dc4440'); } if (dot(x, y, (x >> 3) * 8 + 4, swag((x >> 3) * 8 + 4) + 5, 1.6)) return [...C(L[y > swag((x >> 3) * 8 + 4) + 5 ? 1 : 0]).slice(0, 3), 254]; const h = hash(x, y, 2) % 5; return y >= s - (h > 3 ? 1 : 0) && y < s + 4 + (h < 1 ? 1 : 0) ? C(['#2c5a34', '#3f7a42', '#5c9a4e', '#3f7a42', '#2c5a34'][h]) : null; }),
    'gl-halloween': pic(64, 16, (x, y) => { const s = swag(x), i = x >> 3, a = i * 8 + 4, t = swag(a), u = x - i * 8, v = y - t; if (y === s) return C('#4a3a2c'); if (i % 4 === 1) { const P = ['...g....', '.oOoOo..', 'oOoOoOd.', 'oyoOyod.', 'oOyyyod.', '.oOoOd..'][v - 1]?.[u]; return P && P !== '.' ? (P === 'y' ? [255, 226, 110, 254] : C({ g: '#5f8a3a', o: '#e8822c', O: '#f6a040', d: '#b85a20' }[P])) : null; } const f = v > 0 && v < 9 && Math.abs(u - 3.5) <= 3.6 - (v - 1) * .45; return f ? C(i % 4 === 3 ? (v === 1 ? '#fffdf2' : '#ece4d0') : i % 2 ? '#fffdf2' : (i % 4 ? (v === 1 ? '#f6a040' : '#e8822c') : (v === 1 ? '#4c4456' : '#37303f'))) : null; }),
    'gl-thanks': pic(64, 16, (x, y) => { const L = [['#e0532c', '#a8372a'], ['#f0a03a', '#c06f24'], ['#f7cf55', '#cf9a2c'], ['#b8542c', '#7f3520'], ['#8f9a3e', '#646c2a']]; for (let i = -1; i < 13; i++) { const a = ((i * 5.33) % 64) + 3, h = hash((i + 12) % 12, 3, 5), b = swag((a + 64) % 64) + 2 + (h % 3), q = L[h % 5], dx = Math.abs(x + .5 - a), dy = y + .5 - b; if (dx + Math.abs(dy) * .9 < 3.6 && !(dx > 1.6 && Math.abs(dy) > 1.6)) return C(x + .5 > a + .8 || dy > 1.4 ? q[1] : q[0]); } return y === swag(x) + 2 ? C('#6d4a2a') : null; }),
  };
  const bit = (rows, pal) => Make.grid(rows, pal), BITS = { 'fk1': bit(['ww', 'wW'], { w: '#ffffff', W: '#d6e4ee' }), 'fk2': bit(['.w.', 'wwW', '.W.'], { w: '#ffffff', W: '#d6e4ee' }), 'fk3': bit(['.ww.', 'wwwW', 'wwwW', '.WW.'], { w: '#ffffff', W: '#d6e4ee' }), 'snowpaw': bit(['.ab..ab.', '.aa..aa.', 'b......b', 'aa.ab.aa', '..aaaa..', '.aaaaaa.', '.aaaaaa.', '..aa.a..'], { a: '#93b0c8', b: '#b3cadd' }) };
  ['#d0502c,#9c3626', '#e8902f,#b9651f', '#f0c04a,#c08e2a'].forEach((q, i) => { const [a, b] = q.split(','); BITS['lf' + i + 'a'] = bit(['.aa.', 'aaab', '.abb', '..b.'], { a, b }); BITS['lf' + i + 'b'] = bit(['a..', 'aab', '.bb'], { a, b }); });
  // a tree at half its size, for the shop
  const half = q => pic(q.w >> 1, q.h >> 1, (x, y) => { const L = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => q.d[(y * 2 + b) * q.w + x * 2 + a]).filter(Boolean); return L.length > 1 ? L[0] : null; });
  let deck = null; const load = new Promise(ok => { const i = new Image(); i.onload = () => { const q = document.createElement('canvas'); q.width = i.width; q.height = i.height; const g = q.getContext('2d', { willReadFrequently: true }); g.drawImage(i, 0, 0); deck = g.getImageData(0, 0, i.width, i.height); ok(); }; i.onerror = ok; i.src = PICS['deco']; });
  // after the sheet is read: everything that has to go on it (home.js asks)
  function pics(data, w) {
    const L = [...Object.entries(GARLAND), ...Object.entries(BITS)]; if (deck) for (const [n, [x0, y0, W, H]] of Object.entries(DECOPICS)) L.push([n, pic(W, H, (x, y) => { const i = ((y0 + y) * deck.width + x0 + x) * 4, a = deck.data[i + 3]; return a ? safe([...deck.data.subarray(i, i + 3), a < 255 ? 254 : 255]) : null; })]);
    { const t = L.find(q => q[0] === 'x-tree')?.[1]; if (t) L.push(['x-fir', pic(58, 73, (x, y) => t.d[Math.min(99, Math.floor((y + .5) * 100 / 73)) * t.w + Math.floor((x + .5) * t.w / 58)])]); }   // a smaller one for the rooms
    const at = n => { const [x0, y0, W, H] = ATLAS.r[n]; return pic(W, H, (x, y) => { const i = ((y0 + y) * w + x0 + x) * 4; return data[i + 3] ? [data[i], data[i + 1], data[i + 2], 255] : null; }); }, t = at('beech'); L.push(['ss-summer', half(t)], ['ss-fall', half(fall('tree', t))], ['ss-winter', half(winter('beech', t))]); return L;
  }

  /* ---------- where everything stands ---------- */
  const SMALL = { 'x-tree': [22, 15], 'x-fir': [15, 11], 'x-table': [28, 11], 'x-sleigh': [27, 11], 'x-barrow': [18, 8], 'x-gifts': [18, 9], 'x-horn': [18, 8], 'x-gourds': [18, 8], 'x-bale': [17, 9] }, sizeOf = n => SMALL[n] || [Math.max(7, (DECOPICS[n]?.[2] || 20) * .42), 8]; let spots = null, spotKey = '', rooms_ = [], roomKey = '';
  // the first two things on the way to the front door, then something at every bend of every path, on both sides, all over the map
  const WAYS = [[30, -14, 28, -60], [28, -60, 4, -130], [4, -130, -10, -400], [-10, -400, 0, -680], [4, -130, 170, -74], [170, -74, 440, -60], [440, -60, 680, -34], [4, -130, -170, -74], [-170, -74, -440, -60], [-440, -60, -680, -34], [0, -800, 420, -784], [420, -784, 730, -650], [772, -34, 776, 540], [776, 540, 700, 960], [330, 1022, 0, 1010], [0, 1010, -340, 1016], [-720, 960, -776, 500], [-776, 500, -772, -34], [-740, -600, -430, -790], [0, -800, 70, -1060], [70, -1060, 26, -1320], [800, -1040, 1190, -1196], [774, 60, 1000, 30], [1000, 30, 1230, 60], [700, 960, 1000, 1130], [1000, 1130, 1260, 1400], [0, 1010, -40, 1240], [-40, 1240, 0, 1476], [-720, 960, -1040, 1150], [-1040, 1150, -1300, 1420], [-774, 60, -1060, 130], [-1060, 130, -1360, 96], [-740, -600, -980, -820], [-980, -820, -1230, -1156], [-140, -1560, 160, -1560], [1220, -1230, 1560, -1230], [1260, 210, 1610, 210]];
  let marked = 0; const mark = v => { if (!!v === !!marked || !spots) return; marked = v; for (const q of spots) v ? World3.mark(q) : World3.unmark(q); };   // while you build, they are not in the way
  function outside(k) {
    const K = Home.kit, P = DAYS[k], key_ = k + World3.map.v + World3.open + JSON.stringify([S.yard, S.land]); if (spots && (K.held || window.Edit?.on)) { mark(0); return spots; } if (key_ === spotKey) { mark(1); return spots; } spotKey = key_; mark(0); spots = []; marked = 1; let i = 0;
    const stand = (n, x, z, o = {}) => { const [a, b] = sizeOf(n), ok = (x, z) => World3.kind(x, z) !== 5 && [[0, 0], [a, 0], [-a, 0], [0, b], [0, -b]].every(([p, q]) => World3.dry(x + p, z + q) && World3.inside(x + p, z + q) === 0) && !World3.rooms.some(r => x > r.x1 - 24 && x < r.x2 + 24 && z > r.z1 - 12 && z < r.z2 + 22) && !World3.spotsNear(x, z, 52) && Math.hypot(x - K.d.x, z - K.d.z) > a + 14 && spots.every(q => Math.hypot(q.x - x, q.z - z) > a + sizeOf(q.n)[0] + 8); for (const r of [0, 8, 16, 26, 38]) for (let g = 0; g < (r ? 10 : 1); g++) { const X = x + Math.cos(g * .628) * r, Z = z + Math.sin(g * .628) * r; if (!ok(X, Z) || World3.onPath(X, Z, a + 2)) continue; const t = { n, x: X, z: Z, part: World3.partOf(X, Z), hard: [a, b], shade: Math.min(20, a), flip: i & 1, a: 0, id: 0, ...o }; World3.mark(t); spots.push(t); return t; } return null; };
    // beside the front door, and one big thing in the garden you see from the window
    stand(P.gate, -14, -16); stand(P.gate, 78, -16); if (k === 'xmas') { stand('x-tree', -92, -190, { solid: 0 }); stand('x-gifts', -62, -176); stand('x-gifts', -120, -174); stand('x-sleigh', 120, -120); stand('x-deer', 172, -124); } if (k === 'thanks') { stand('x-table', 118, -130); stand('x-barrow', -88, -190); } if (k === 'halloween') { stand('x-cauldron', 108, -132); stand('x-cat', 140, -140); stand('x-grave', -84, -190); stand('x-grave', -120, -196); }
    for (const [a, b, c, e] of WAYS) { const l = Math.hypot(c - a, e - b), n = Math.max(1, Math.round(l / 118)); for (let j = 0; j < n; j++) { const t = (j + .5) / n, s = (i & 1 ? 1 : -1) * 27; stand(P.out[i++ % P.out.length], a + (c - a) * t - (e - b) / l * s, b + (e - b) * t + (c - a) / l * s, { a: Math.atan2((b - e) * s, (a - c) * s) + .6 }); } }   // a: it looks at the path, a little towards who comes from home
    return spots;
  }
  // how many free squares he can not reach
  function lost(K) { const S_ = 5, R_ = World3.rooms, x0 = Math.min(...R_.map(r => r.x1)), z0 = Math.min(...R_.map(r => r.z1)), w = Math.ceil((Math.max(...R_.map(r => r.x2)) - x0) / S_), h = Math.ceil((Math.max(...R_.map(r => r.z2)) - z0) / S_), F = new Uint8Array(w * h); let n = 0; for (let i = 0; i < w * h; i++) if (K.roomFree(x0 + (i % w + .5) * S_, z0 + ((i / w | 0) + .5) * S_)) { F[i] = 1; n++; } const [hx, hz] = K.home0(); let s = -1, best = 1e9; for (let i = 0; i < w * h; i++) if (F[i]) { const e = Math.hypot(x0 + (i % w + .5) * S_ - hx, z0 + ((i / w | 0) + .5) * S_ - hz); if (e < best) { best = e; s = i; } } if (s < 0) return 0; const Q = [s]; F[s] = 0; n--; while (Q.length) { const i = Q.pop(), x = i % w; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, i - w, i + w]) if (j >= 0 && j < w * h && F[j]) { F[j] = 0; n--; Q.push(j); } } return n; }
  // in every room: the big one in the first room, then one or two by the walls. They stay out of the way of everything he can use
  function indoors(k) {
    const K = Home.kit, P = DAYS[k], key_ = k + JSON.stringify([S.put, S.turn, S.house, Object.keys(STAND), S.use.sleep, World3.rooms.map(r => [r.x1, r.z1, r.x2, r.z2]), World3.kit.map(q => [q.x, q.z])]); if (key_ === roomKey || K.held || window.Edit?.on && Edit.sel) return rooms_; roomKey = key_; rooms_ = []; let was = lost(K);   // he must still get everywhere: nothing may cut a way off
    const stand = (r, n, L) => { const [a, b] = sizeOf(n), ok = (x, z) => x - a > r.x1 + 1 && x + a < r.x2 - 1 && z - b > r.z1 + 1 && z + b < r.z2 - 2 && World3.kit.every(o => Math.abs(x - o.x) > a + o.a + 4 || Math.abs(z - o.z) > b + o.b + 12) && World3.gaps.every(e => e.v ? Math.abs(x - e.c) > a + 20 || z - b > e.q + 24 || z + b < e.p - 24 : Math.abs(z - e.c) > b + 20 || x - a > e.q + 24 || x + a < e.p - 24) && !(Math.abs(x - 30) < a + 22 && z - b < 60) && Object.keys(STAND).every(q => { const [X, Z] = K.put_(q), p = STAND[q]; return Math.abs(X - x) > a + p[2] + 5 || Math.abs(Z - z) > b + p[3] + 7; }) && !(!r.i && Math.hypot(x - HOME[0], z - HOME[1]) < 40 + a) && (K.out || Math.hypot(x - K.d.x, z - K.d.z) > 13 + a) && rooms_.every(q => Math.abs(q.x - x) > a + q.a + 3 || Math.abs(q.z - z) > b + q.b + 5);
      for (const [fx, fz] of L) { const X = r.x1 + a + 3 + fx * (r.x2 - r.x1 - 2 * a - 6), Z = r.z1 + b + 3 + fz * (r.z2 - r.z1 - 2 * b - 6), Q = []; for (let u = -48; u <= 48; u += 6) for (let v = -48; v <= 48; v += 6) Q.push([Math.hypot(u, v) + (u && v ? 6 : 0), u, v]); let n_ = 0;
        for (const [, u, v] of Q.sort((p, q) => p[0] - q[0])) if (ok(X + u, Z + v)) { rooms_.push({ n, x: X + u, z: Z + v, a, b, r: r.i, shade: Math.min(18, a), id: 0, a: 0, flip: fx > .5 ? 1 : 0 }); const l = lost(K); if (l <= was) { was = l; return true; } rooms_.pop(); if (++n_ > 2) break; } } return false; };
    World3.rooms.forEach((r, i) => { const big = r.w * r.d; if (!i) { stand(r, P.in[0], [[1, .42], [1, .7], [0, .5], [1, 1], [0, 1]]); stand(r, P.in[1], [[1, .9], [0, .62], [.6, 1], [0, 1]]); } else { stand(r, P.in[(i * 2) % 6 || 3], [[1, 0], [0, 0], [1, 1], [0, 1]]); if (big > 8) stand(r, P.in[(i * 2 + 1) % 6], [[0, 1], [1, 1], [0, 0], [1, .5]]); if (big > 15) stand(r, P.in[(i * 2 + 3) % 6], [[.5, 0], [1, .6], [0, .6]]); } });
    return rooms_;
  }
  // what moves: ghosts and bats, turkeys on their way, all by the clock
  const T_ = () => Home.kit.calm.matches ? 3 : Home.kit.t, GHOSTS = [[70, -230], [-150, -300], [250, -150], [-300, -40], [-60, -900], [980, -1150], [1400, 60], [900, 900], [-1450, 0], [-1100, -900], [0, 1300], [-1100, 1250]], BATS = [[30, -10, 150, 118], [-60, -160, 90, 84], [200, -200, 120, 104], [-260, -230, 80, 128], [-1500, 80, 140, 90], [40, -1480, 120, 120], [1400, -1180, 120, 118], [1300, 1500, 120, 122]], BIRDS = [[-60, -110, 60], [90, -200, 70], [-200, -150, 60], [340, 60, 80], [40, 420, 80], [1290, 1330, 90], [1120, 1080, 70], [-1300, 1300, 90], [30, -1100, 60], [-1000, 60, 60], [1300, 0, 0]];
  function moving(k, things) {
    const t = T_(), ok = (x, z) => World3.isOpen(World3.partOf(x, z)) && !World3.indoors(x, z);
    if (k === 'halloween') { GHOSTS.forEach(([x, z], i) => { const a = t * .35 + i * 2.1, X = x + Math.sin(a) * 34, Z = z + Math.cos(a * .8) * 22; if (ok(X, Z)) things.push({ n: 'x-ghost', x: X, z: Z, y: 7 + Math.sin(t * 1.7 + i) * 3, shade: 8, solid: 1, flip: Math.cos(a) < 0 ? 1 : 0, id: 960 + i }); }); BATS.forEach(([x, z, r, y], i) => { for (let j = 0; j < 2; j++) { const a = t * (.7 + i % 3 * .12) + i * 1.7 + j * .5, X = x + Math.cos(a) * r, Z = z + Math.sin(a) * r * .7; if (World3.isOpen(World3.partOf(X, Z))) things.push({ n: Math.floor(t * 7 + i + j) % 2 ? 'x-bat1' : 'x-bat2', x: X, z: Z, y: y + Math.sin(t * 2.3 + i + j * 2) * 8, shade: 0, solid: 1, tiny: 1 }); } }); }
    if (k === 'thanks') BIRDS.forEach(([x, z, r], i) => { if (!r) return; const a = t * .3 + i * 1.9, s = Math.sin(a), c = Math.cos(a), slow = Math.abs(c) < .3, X = x + s * r, Z = z + Math.sin(a * .5 + i) * 26; if (ok(X, Z) && World3.dry(X, Z)) things.push({ n: slow || Math.floor(t * 5 + i) % 2 ? 'x-turkey1' : 'x-turkey2', x: X, z: Z, y: slow ? 0 : Math.floor(t * 5 + i) % 2, shade: 11, solid: 1, face: c > 0 ? 1 : -1, id: 980 + i }); });
  }
  // everything for the picture (world.js, scenery). room: seen from inside. yaw: which way we look, so a bird looks where it walks
  function into(faces, things, { all, out, room, inside, yaw }) {
    const k = deco(); if (!k) { if (spots) { mark(0); spots = null; spotKey = ''; } rooms_ = []; roomKey = ''; return; } if (inside && Home.kit.place !== 'friend') { const L = indoors(k); things.push(...L.filter(q => !room || !faces.up || faces.up(World3.rooms[q.r])).map(q => ({ ...q, low: 1 }))); }
    things.push(...outside(k).filter(q => all || World3.isOpen(q.part))); const L = []; moving(k, L); for (const q of L) if (q.face) q.flip = q.face * Math.cos(yaw) < 0 ? 1 : 0; things.push(...L);
    for (const f of along(k)) if (all || World3.isOpen(f.part)) faces.push(f);
  }
  // garlands on the fence of the garden, on the houses of the town, the stalls and the gate of the dog park
  let lines = [], lineKey = ''; function along(k) {
    const n = 'gl-' + k, key_ = k + World3.map.v; if (key_ === lineKey) return lines; lineKey = key_; lines = []; const add = (f, y, h, o = {}) => lines.push({ n, o: [f.o[0], y, f.o[2]], u: f.u, v: [0, h, 0], rep: 1, thing: 1, part: f.part, bias: -.7, two: 1, ...o });
    for (const f of World3.fences) if (f.v[1] > 15 && f.v[1] < 32 && Math.hypot(f.u[0], f.u[2]) > 16) add(f, f.v[1] - 15 + (f.o[1] || 0), 16, { peek: f.peek }); for (const f of World3.fixed) { if (f.n === 'fence') add(f, 9, 16); else if (/^(h-|s-(cream|pink|blue|brick))/.test(f.n) && f.v[1] > 100) add(f, f.v[1] - 17, 16, { two: 0, dim: f.dim }); else if (/^st-/.test(f.n)) add(f, 26, 16, { two: 0 }); else if (f.n === 'arch') add(f, 38, 16); }
    return lines;
  }
  // inside, along the top of a wall: the garland, and something hanging from it here and there (world.js, house)
  function wall(F, P, len, y, o) {
    const k = deco(); if (!k || Home.kit.place === 'friend') return; const n_ = DAYS[k].hang, h = DECOPICS[n_], side = (n, p, e, y_, H, x = {}) => { const [a, b] = P(p), [c, d] = P(e); F.push(World3.side(n, a, b, c, d, H, { ...o, y: y_, thing: 1, bias: -.35, ...x })); };
    side('gl-' + k, 0, len, y, 16, { rep: 1 }); const n = Math.max(1, Math.round(len / 96)); for (let i = 0; i < n; i++) { const m = len * (i + .5) / n; side(n_, m - h[2] / 2, m + h[2] / 2, y + 2 - h[3], h[3], { bias: -.4 }); }
  }
  // outside, under the edge of the roof of your own house, and something on the front door
  function eave(F, x1, z1, x2, z2, o) { const k = deco(); if (k) F.push(World3.side('gl-' + k, x1, z1, x2, z2, 16, { ...o, y: 77, rep: 1, thing: 1, bias: -.5 })); }
  function door(F, x, z, ux, uz, o) { const k = deco(); if (!k) return; const n = DAYS[k].door, [, , w, h] = DECOPICS[n], m = (31 - w) / 2, L = 31; for (const e of [-3.5, .5]) { const X = -uz / L * e, Z = ux / L * e; F.push({ ...o, n, o: [x + ux * m / L + X, 36, z + uz * m / L + Z], u: [ux * w / L, 0, uz * w / L], v: [0, h, 0], two: 1, thing: 1, bias: -.3 }); } }

  /* ---------- snow and leaves in the air, and his paws in the snow ---------- */
  const N_ = 260, paws = []; let lastP = null; const md = (a, n) => ((a % n) + n) % n;
  function air(T) {
    const K = Home.kit, s = season(), c = K.c; if (s === 'summer') return; const w = s === 'winter';
    if (K.calm.matches || c.m < .3 || c.k > .85) return; const R = 210 / Math.max(.5, Math.min(1, c.m)), H = 170, t = K.t, wind = w ? 9 : 16, sees = K.out === 2 ? 0 : 1, ox = c.x + Math.sin(c.yaw) * R * .42, oz = c.z - Math.cos(c.yaw) * R * .42;
    for (let i = 0; i < (w ? N_ : 60); i++) { const a = hash(i, 1) / 4294967296, b = hash(i, 2) / 4294967296, e = hash(i, 3) / 4294967296, v = w ? 24 + a * 16 : 15 + a * 9, x = md(a * 2 * R + t * wind * (.6 + b) + Math.sin(t * (1 + b) + i) * (w ? 5 : 11) - ox + R, 2 * R) - R + ox, z = md(b * 2 * R - oz + R, 2 * R) - R + oz, y = H - md(e * H + t * v, H); if (World3.indoors(x, z) || sees && z > -9 && World3.rooms.some(r => x > r.x1 - 12 && x < r.x2 + 12 && z > r.z1 - 12 && z < r.z2 + 12)) continue; if (!World3.isOpen(World3.partOf(x, z))) continue; T.push({ n: w ? (i % 5 < 2 ? 'fk1' : i % 5 < 4 ? 'fk2' : 'fk3') : 'lf' + i % 3 + (Math.floor(t * 2.4 + i) % 2 ? 'a' : 'b'), x, z, y, flip: Math.floor(t * 1.3 + i * .7) % 2, shade: 0, solid: 1, tiny: 1 }); }
  }
  function prints(K) { if (season() !== 'winter' || K.out !== 2) { paws.length = 0; lastP = null; return; } const d = K.d; if (World3.water(d.x, d.z) || d.y > 2 || lastP && Math.hypot(d.x - lastP[0], d.z - lastP[1]) < 11) return; const e = lastP?.[2] ? -4 : 4; lastP = [d.x, d.z, e > 0]; paws.push({ x: d.x + Math.cos(d.h) * e, z: d.z + Math.sin(d.h) * e, h: d.h }); if (paws.length > 46) paws.shift(); }
  function floor(F) { for (const p of paws) { const w = 3.6, s = Math.sin(p.h), k = Math.cos(p.h); F.push({ n: 'snowpaw', o: [p.x - k * w - s * w, .5, p.z - s * w + k * w], u: [k * 2 * w, 0, s * 2 * w], v: [s * 2 * w, 0, -k * 2 * w], peek: 0, thing: 1, two: 1, bias: -.6 }); } }

  /* ---------- on the day itself, and trying one out ---------- */
  function start() {
    const K = Home.kit, { X, st } = K, ACT = Home.ACT; let last = 0, seen = '', told = '';
    const again = () => { lineKey = ''; K.suit(); K.draw(); K.dirty(); };
    if (!S.own.includes('season-summer')) S.own = [...S.own, 'season-summer'];
    { const was = X.goal; X.goal = () => trial ? { k: 'trial', w: `${NAME_(trial)}: tap to go back and buy it`, h: Home.tag(trial[0] === 'deco' ? DAYS[trial[1]].show[0] : 'ss-' + trial[1], {}, trial[0] === 'deco' ? 1 : .6), go: ACT.trialbuy } : was?.(); } { const was = ACT.shutmsg; ACT.shutmsg = k => k === 'g-trial' ? (stop(), K.draw()) : was(k); }
    { const was = X.things; X.things = T => { was?.(T); air(T); }; } { const was = X.faces; X.faces = F => { was?.(F); floor(F); }; }
    { const was = X.tick; X.tick = dt => {
      const b = was?.(dt); prints(K); const k = deco(), s = season(); if (now() !== seen) { const n = seen; seen = now(); if (n) again(); }
      if (trial && (K.t > trial[2] || !S.setup)) stop();
      // on the day: said once, when nothing else is going on
      const t = today(); if (t && S.setup && !carer() && S.tab === 'dog' && st.step === 'free' && !st.words && $('note').hidden && !Tour_() && told !== key(t)) { told = key(t); if (S.decoTold !== told) { S.decoTold = told; save(); const mine = S.own.includes('deco-' + t); note('star', DAYS[t].hi, mine ? 'Everything is decorated, inside and outside.' : 'Everything is decorated today, inside and outside. It is free on the day. To keep it, buy it in the shop.', () => {}, mine || !canShop() ? [['Nice', () => {}]] : [['Nice', () => {}], ['See the shop', () => { shopAt('season'); }]], { img: DAYS[t].show[0] }); } }
      if (K.calm.matches || (!k && s === 'summer') || S.tab !== 'dog' && !(st.tr || trial)) return b; if (K.out === 2) return true; if (K.t - last > .09) { last = K.t; return true; } return b;
    }; }
    // a minute to look round with it before you buy it
    ACT.tryout = () => { const q = st.tr; if (!q || !['season', 'deco'].includes(q[0])) return; const was = q.slice(); trial = [q[0], q[1], K.t + 60, was]; st.tr = null; K.knows('season'); X.did?.('season'); go('dog'); if (q[0] === 'season' && !K.out && K.place === 'home') ACT.out(); K.draw(); };
    ACT.trialbuy = () => { const q = trial; if (!q) return; trial = null; Shop.at('season'); Home.things('shop'); st.tr = q[3]; render(); K.draw(); };
    const stop = () => { trial = null; again(); }; ACT.trialoff = stop; ACT.decoff = () => { const t = today(); if (t) { S.decoOff = S.decoOff === key(t) ? '' : key(t); save(); render(); again(); } };
    const shopAt = s => { Shop.at(s); Home.things('shop'); }; again();
  }
  const NAME_ = ([kind, k]) => kind === 'deco' ? DAYS[k].n : { fall: 'Fall', winter: 'Winter', summer: 'Summer' }[k];
  return { load, pics, put, into, wall, eave, door, now, season, deco, DAYS, day, today, free, key, start, name: NAME_, get trial() { return trial; }, outside, indoors, get extra() { return deco() && Home.kit.place !== 'friend' ? rooms_ : []; }, NAMES, sizeOf };
})();
