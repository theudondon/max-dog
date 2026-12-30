// Pictures made by rule when the app starts (round 10). Nothing here touches art/sheet.png or atlas.js: the new squares go under the sheet in memory.
// - people: every person is a bit shorter and a bit wider (SHORT). The head stays, the body and legs lose rows
// - beds from a blanket to a royal bed, things that belong to the bed, a picture for the wall
// - new toys, hats and collars. Max himself is drawn again with what he wears (dress): his pictures are then called w-..., like d-... and e-...
const BEDS = {   // what he sleeps on: the solid picture, half as wide and deep as it is, how high he lies
  blanket: { k: 'k-blanket', a: 23, b: 18, top: 3 }, cushion: { k: 'k-cushion', a: 22, b: 18, top: 6 }, round: { k: 'k-bed', a: 23, b: 19, top: 7 }, sofa: { k: 'k-sofa', a: 28, b: 21, top: 10 }, royal: { k: 'k-royal', a: 30, b: 23, top: 13 },
};
const Make = (() => {
  const SHORT = .83, WEAR = 330, R = ATLAS.r, MID = ATLAS.mid; let W = 512, px = null, H = 0, free = 0;
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), C = h => [...rgb(h), 255], cloth = i => [3, 254, Math.max(0, Math.min(4, i)), 255], ramp = L => { const q = L.map(C); return i => q[Math.max(0, Math.min(q.length - 1, i))]; };
  // a picture: { w, h, d: [w*h colours or null] }
  const pic = (w, h, f) => { const d = []; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) d.push(f(x, y) || null); return { w, h, d }; }, grid = (rows, pal) => { const P = Object.fromEntries(Object.entries(pal).map(([k, v]) => [k, C(v)])), w = Math.max(...rows.map(r => r.length)); return pic(w, rows.length, (x, y) => P[rows[y][x]]); };
  const PUPS = {}, read = n => { if (PUPS[n]) return { ...PUPS[n], d: [...PUPS[n].d] }; const [x0, y0, w, h] = R[n]; return pic(w, h, (x, y) => { const i = ((y0 + y) * W + x0 + x) * 4; return px[i + 3] ? [px[i], px[i + 1], px[i + 2], px[i + 3]] : null; }); };
  const stamp = (q, x0, y0) => q.d.forEach((c, i) => { const o = ((y0 + (i / q.w | 0)) * W + x0 + i % q.w) * 4; if (c) { px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = c[3]; } else px[o] = px[o + 1] = px[o + 2] = px[o + 3] = 0; });
  // tight, highest first: every picture goes where it lies lowest (round 35; it was row by row, and the sheet has to stay under 8192 rows for older phones). Gives back how many rows it took
  function pack(L, y0) {
    const sky = new Int32Array(W); let end = 0;
    for (const [n, q, more] of [...L].sort((a, b) => b[1].h - a[1].h || b[1].w - a[1].w)) {
      const w = Math.min(W, q.w + 1); let bx = 0, by = 1e9; for (let x = 0; x + q.w <= W;) { let y = 0, k = x; for (let i = x; i < Math.min(W, x + w); i++) if (sky[i] >= y) { y = sky[i]; k = i; } if (y < by) { by = y; bx = x; } if (y < by + 1 && x === bx) { x++; while (x < W && sky[x] === sky[x - 1]) x++; } else x = Math.max(x + 1, k + 1); }
      sky.fill(by + q.h + 1, bx, Math.min(W, bx + w)); end = Math.max(end, by + q.h + 1); q.at = [bx, y0 + by]; R[n] = more ? [bx, y0 + by, ...more] : [bx, y0 + by, q.w, q.h];
    } return end;
  }

  /* ---------- people ---------- */
  function shorter(n) {
    const q = read(n), keep = /^seller/.test(n) ? 17 : q.h > 40 ? 16 : 13, h = Math.round(q.h * SHORT), body = h - keep, cut = [Math.round(q.w * .25), Math.round(q.w * .75)], xs = []; for (let x = 0; x < q.w; x++) { xs.push(x); if (cut.includes(x)) xs.push(x); }
    if (MID[n] !== undefined) MID[n] += xs.indexOf(Math.min(q.w - 1, Math.round(MID[n]))) - Math.round(MID[n]); return pic(xs.length, h, (x, y) => q.d[(y < keep ? y : keep + Math.floor((y - keep + .5) * (q.h - keep) / body)) * q.w + xs[x]]);
  }

  /* ---------- solid things: slices from the floor up ---------- */
  const vox = (n, w, d, L, f) => { const cols = Math.min(L, Math.floor(W / w)), rows = Math.ceil(L / cols), q = pic(w * cols, d * rows, (x, y) => { const l = Math.floor(y / d) * cols + Math.floor(x / w); return l < L ? f(x % w, y % d, l) : null; }); return [n, q, [w, d, L, cols]]; };
  const sq = (x, y, a, b, n) => a > 0 && b > 0 ? Math.abs(x / a) ** n + Math.abs(y / b) ** n : 9;
  const CREAM = ramp(['#d9c69a', '#eadcb6', '#f6ecd0', '#fdf6e2']), WOOD = ramp(['#6d4327', '#8a5a35', '#a87242', '#c4905a', '#dbb07a']), GOLD = ramp(['#a8701f', '#d39a2e', '#f3c24a', '#ffe08a']), BEAR = ramp(['#7d5232', '#a26e43', '#bf8a57', '#d9aa75']), WHITE = ramp(['#cfc6b2', '#e8e0cc', '#f8f3e4', '#fffdf4']);
  function blanket() {      // a folded woollen blanket on the floor, one corner turned over, fringes at the sides
    const w = 46, d = 36; return vox('k-blanket', w, d, 4, (u, v, l) => {
      const edge = v < 1 || v > d - 2, side = u < 2 || u > w - 3; if (edge && (u < 3 || u > w - 4)) return null; if (side) return l || v % 2 ? null : CREAM(2);
      const fold = u + (d - v) > 63 - 0 && v < 14 && u > 32, wave = Math.sin(u * .19 + v * .09) > .72 && v > 5 && v < d - 4, top = fold ? 3 : wave ? 2 : 1; if (l > top) return null;
      const stripe = u % 11 === 5 || v % 11 === 5, dark = u % 11 > 6 && u % 11 < 10, dark2 = v % 11 > 6 && v % 11 < 10; if (fold && l >= 2) return CREAM(l === top ? (u + v) % 7 ? 2 : 1 : 1); if (l < top) return cloth(1); return stripe ? CREAM(2) : cloth(3 - dark - dark2 + (wave ? 1 : 0));
    });
  }
  function cushion() {      // a big square cushion with a seam and a button
    const w = 44, d = 36, L = 8; return vox('k-cushion', w, d, L, (u, v, l) => {
      const x = u - 21.5, y = v - 17.5, e = sq(x, y, 22 - Math.abs(l - 3) * .7, 18 - Math.abs(l - 3) * .7, 5); if (e > 1) return null; const r = sq(x, y, 22, 18, 2.6), dip = Math.hypot(x, y) < 5 ? 1.6 : 0, top = 3 + 4 * (1 - r) ** .55 - dip; if (r > 1 ? l > 3 : l > top) return null;
      const last = l + 1 > (r > 1 ? 3 : top); if (Math.hypot(x, y) < 1.8 && last) return CREAM(3); if (l === 3 && !last || l === 3 && r > .97) return CREAM(1); return cloth(last ? 3 + (x + y < -9) - (x + y > 12) : l < 3 ? 1 : 2);
    });
  }
  function sofa() {         // a real little sofa: wooden feet, arms, a back, a soft cream seat
    const w = 56, d = 42, L = 23; return vox('k-sofa', w, d, L, (u, v, l) => {
      const x = Math.min(u, w - 1 - u), foot = (x > 2 && x < 7) && (v > 3 && v < 8 || v > d - 9 && v < d - 4); if (l < 3) return foot ? WOOD(1 + (l > 0)) : null; if (x < 1 && (v < 2 || v > d - 3)) return null;
      const back = v < 9, arm = x < 8, h = back ? 21 - (x < 4 ? 4 - x : 0) - (v < 1 || v > 7 ? 1 : 0) : arm ? 15 - (x < 1 || x > 6 ? 1 : 0) - (v > d - 3 ? 1 : 0) : 9; if (l > h) return null;
      const top = l + 1 > h; if (!back && !arm) { if (l > 6) return l > 8 || v > d - 3 ? CREAM(v > d - 3 ? 1 + (l > 8) : (u * 5 + v * 3) % 13 ? 2 : 1) : CREAM(1); return cloth(l === 6 ? 1 : v > d - 3 ? 2 : 1); }
      if (back && v === 8 && l > 11 && (u % 12 === 3) && l === 15) return cloth(0); if (top) return cloth(4); if (arm && v > d - 3 && l === 13) return cloth(4); return cloth(back ? (v === 8 ? 2 + (l > 16) : 1) : u > w / 2 ? 1 + (x > 6) : 2);
    });
  }
  function royal() {        // a four legged golden bed with a high padded head end, a white pillow and a cover with a gold hem
    const w = 60, d = 46, L = 36, head = u => { const x = Math.abs(u - 29.5) / 29.5; return 25 + 9 * Math.cos(Math.min(1, x * 1.35) * Math.PI / 2) ** .8 - (x > .93 ? 3 : 0); }; return vox('k-royal', w, d, L, (u, v, l) => {
      const x = Math.min(u, w - 1 - u), leg = x < 5 && (v < 5 || v > d - 6), h = head(u); if (v < 5) { if (l > h) { const c = Math.abs(u - 29.5); return l < h + 1 && v > 0 && v < 4 && (c < 1 || x === 3) ? GOLD(3) : null; } const rim = l > h - 2.4 || x < 3; if (l < 3 && !leg) return null; if (rim) return GOLD(l > h - 1 ? 3 : v === 4 ? 2 : 1); if (v === 0) return GOLD(1); const b = (u % 10 === 4 && l % 8 === 5) || (u % 10 === 9 && l % 8 === 1); return v === 4 ? b ? GOLD(3) : cloth(2 + ((u + l) % 10 === 0 || (u - l + 60) % 10 === 0 ? -1 : l > 22 ? 1 : 0)) : cloth(1); }
      if (l < 4) return leg ? GOLD(1 + (l > 1) + (v > d - 3 && u < w / 2 ? 1 : 0)) : null; if (x < 1 && v > d - 3) return null; if (l < 8) { const out = x < 2 || v > d - 3; return out ? GOLD(l === 7 ? 3 : l === 4 ? 1 : (u + v) % 6 < 2 ? 3 : 2) : WOOD(1); }
      if (leg && l < 16 && v > d - 6) return l === 15 ? GOLD(3) : x < 4 && v > d - 5 ? GOLD(l % 4 === 0 ? 1 : 2) : l < 13 ? cloth(2) : null; if (x < 1 || v > d - 2) return null;
      const pillow = v > 5 && v < 15 && x > 12, ph = 15 - (v < 7 || v > 13 ? 1 : 0) - (x < 14 ? 1 : 0); if (l > (pillow ? ph : 12)) return null; if (pillow && l > 12) return WHITE(l >= ph ? 3 : 1); if (l < 12) return v > d - 4 || x < 2 ? (l === 8 ? GOLD(2) : cloth(l === 11 ? 3 : 2)) : cloth(1); return v < 17 ? WHITE((u * 3 + v) % 11 ? 2 : 1) : v < 19 ? GOLD(2 + (v & 1)) : cloth((u % 10 === 4 && v % 8 === 3) ? 4 : u > w * .72 ? 2 : 3);
    });
  }
  const ball = (x, y, z, r) => x * x + y * y + z * z <= r * r;
  const teddy = () => vox('k-teddy', 13, 11, 16, (u, v, l) => { const x = u - 6, y = v - 4.5, eye = v > 7 && l === 11 && Math.abs(x) === 2; const body = ball(x, y, (l - 4) * .9, 4.4), head = ball(x, y, l - 10.5, 4.2), ear = ball(Math.abs(x) - 3.6, y, l - 14, 1.7), leg = ball(Math.abs(x) - 3.4, y - 3.6, l - 1.6, 2.1), arm = ball(Math.abs(x) - 4.7, y - 1, l - 6, 1.7), nose = ball(x, y - 3.6, l - 9.5, 1.9); if (nose) return v > 9 && l === 10 && !x ? C('#3b2416') : BEAR(3); if (eye && head) return C('#3b2416'); if (!(body || head || ear || leg || arm)) return null; if (l === 7 && head && v > 5) return C('#d8433d'); return body && !head && v > 7 ? BEAR(3) : BEAR((l > 8 || l > 4 && y < 0 ? 2 : 1) - (x > 3 ? 1 : 0)); });
  const bone = () => vox('k-bone', 19, 9, 5, (u, v, l) => { const x = Math.abs(u - 9), y = Math.abs(v - 4), z = Math.abs(l - 2) * .8; const in_ = x < 6 ? y + z < 2.6 : Math.hypot(x - 7, y - 2.4) + z * .7 < 2.7; return in_ ? (l > 2 ? WHITE(3) : WHITE(l)) : null; });
  // a bird feeder on a post: a tray with seeds under a small roof
  const feeder = () => vox('k-feeder', 17, 17, 50, (u, v, l) => { const x = Math.abs(u - 8), y = Math.abs(v - 8), m = Math.max(x, y); if (l < 27) return x + y < 2 || l < 2 && x + y < 5 ? WOOD(u > 8 ? 1 : 2 + (l % 7 === 3 ? 1 : 0)) : null; if (l < 29) return m < 7 ? WOOD(l === 28 ? 3 : 2) : null; if (l === 29) return m === 6 ? WOOD(4) : m < 6 ? ((u * 7 + v * 5) % 4 ? C('#e8c878') : C('#8a6a34')) : null; if (l < 40) return x > 4 && x < 6 && y > 4 && y < 6 ? WOOD(u > 8 ? 2 : 3) : null; const h = 8 - (l - 40) * .9; if (y > 8 || x > h || x < h - 2 && l < 47 && y < 8) return null; return C(l > 46 ? '#8c3428' : (l + (v >> 2)) & 1 ? '#c8503c' : u > 8 ? '#a83e30' : '#dc6a50'); });
  const lamp = () => vox('k-lamp', 17, 17, 46, (u, v, l) => { const r = Math.hypot(u - 8, v - 8); if (l < 2) return r < 5.6 - l ? WOOD(1 + l) : null; if (l < 30) return r < 1.3 ? WOOD(u > 8 ? 2 : 3) : null; const R_ = 8.2 - (l - 30) * .23; if (r > R_ || r < R_ - 1.7 && l > 31 && l < 45) return null; const c = l === 30 || l === 45 ? C('#e0b062') : u > 10 ? C('#f3dba0') : C('#fff0c4'); return [c[0], c[1], c[2], l === 30 || l === 45 ? 255 : 254]; });

  /* ---------- round 13: things the dog uses by himself (home.js, USES) ---------- */
  // sh: a solid thing where only the outside is coloured by hand. f gives [ramp, step] or a colour. What looks up gets a step lighter, the right side a step darker, like the light in the room
  const INK = ramp(['#17191f', '#23262e', '#333843', '#4a5160', '#6b7486']), STEEL = ramp(['#6f7a80', '#97a3a8', '#bcc6c8', '#dfe6e4', '#fbfdfa']), RED_ = ramp(['#7e2430', '#b72d37', '#d8433d', '#f0685a', '#ff9a86']), PLUM = ramp(['#4d347a', '#6a4aa0', '#8a6ac0', '#b195dc']), LEAF = ramp(['#3d6c30', '#5a9142', '#86bd58', '#aeda7c']);
  const sh = (n, w, d, L, f) => { const at = (u, v, l) => u < 0 || v < 0 || l < 0 || u >= w || v >= d || l >= L ? null : f(u, v, l); return vox(n, w, d, L, (u, v, l) => { const c = at(u, v, l); if (!c) return null; if (typeof c[0] !== 'function') return c; const top = !at(u, v, l + 1), side = !at(u + 1, v, l), left = !at(u - 1, v, l); return c[0](c[1] + (top ? 1 : side ? -1 : left && !at(u, v + 1, l) ? 0 : 0)); }); };
  const lit = h => { const c = rgb(h); return [c[0], c[1], c[2], 254]; };
  function tv(i) {          // a flat screen on a low wooden chest. 0 off, 1 and 2: a squirrel runs over the screen
    const sq_ = i ? read('t-squirrel') : null, X = i === 1 ? 4 : 17; return sh('k-tv' + (i ? '-' + i : ''), 40, 15, 33, (u, v, l) => {
      if (l < 2) return (u > 2 && u < 6 || u > 33 && u < 37) && (v > 2 && v < 5 || v > 9 && v < 12) ? [WOOD, 0] : null;
      if (l < 10) { if (u < 1 || u > 38 || v < 1 || v > 13) return null; if (v === 13 && l > 2 && l < 9) { if (u === 19 || u === 20) return [WOOD, 0]; if (l === 6 && (u === 16 || u === 23)) return GOLD(3); return [WOOD, 3]; } return [WOOD, l === 9 ? 3 : 2]; }
      if (l < 12) return u > 14 && u < 25 && v > 4 && v < 10 ? [INK, 1] : null; if (v < 6 || v > 8 || u < 1 || u > 38) return null; if (v < 8 || u < 3 || u > 36 || l < 14 || l > 30) return [INK, u === 34 && l === 12 && i ? 1 : 1];
      const x = u - 3, y = 30 - l; if (!i) return (x + y) % 40 > 14 && (x + y) % 40 < 19 ? C('#4d5a68') : C(y < 8 ? '#3a4552' : '#2f3843');
      const q = sq_ && x >= X && x < X + sq_.w && y >= 3 && y < 3 + sq_.h ? sq_.d[(y - 3) * sq_.w + (i === 1 ? x - X : sq_.w - 1 - x + X)] : null; if (q) return [q[0], q[1], q[2], 254]; if (y > 13 - Math.round(Math.sin((x + 3) * .22) * 1.4)) return lit((x * 3 + y) % 7 ? '#8fcf5c' : '#6fb344'); if ((x - 25) ** 2 + (y - 4) ** 2 < 6) return lit('#fff2a0'); return lit(y < 6 ? '#8fd6fc' : '#b0e8fd');
    });
  }
  function mill(i) {        // a running machine. The belt runs along it, the screen is at the right end
    return sh('k-mill' + (i ? '-' + i : ''), 54, 24, 27, (u, v, l) => {
      if (l < 5) { if (u > 50 || (u < 1 || u > 49) && (v < 2 || v > 21)) return null; if (v > 3 && v < 20 && u < 46) return l < 4 ? [INK, 0] : (u + i * 3) % 6 === 0 ? INK(3) : INK((u + i * 3) % 6 === 1 ? 0 : 1); return l > 3 && u > 46 ? null : [STEEL, l === 4 ? 2 : l < 1 ? 0 : 1]; }
      const rail = v < 3 && v > 0 || v < 23 && v > 20; if (rail && u >= 46 && u < 49) return l < 23 ? [STEEL, 2] : null; if (rail && l > 14 && l < 17 && u > 34 && u < 49) return [INK, 2];
      if (l > 20 && u > 43 && u < 51) { if (v < 1 || v > 22 || l > 21 + (u - 43) * .9) return null; if (v > 4 && v < 19 && l + 1 > 21 + (u - 44) * .9 - .9 && u < 49) return (v + u) % 5 === 0 ? lit('#f0fff0') : lit('#7fe08a'); return [INK, 2]; } return null;
    });
  }
  function hottub(i) {      // round, of wooden slats, with warm water that bubbles
    const w = 52, d = 46; return sh('k-tub' + (i ? '-' + i : ''), w, d, 16, (u, v, l) => {
      const x = (u - w / 2 + .5) / (w / 2), y = (v - d / 2 + .5) / (d / 2), e = Math.hypot(x, y); if (e > 1) return null; if (e > .8) { if (l > 14) return null; if (l === 14) return WOOD(e > .97 ? 3 : 4); const a = Math.floor((Math.atan2(y, x) + Math.PI) * 6.4); if (l === 4 || l === 10) return [STEEL, 1]; return WOOD((a % 3 ? 2 : 1) + (x < -.5 ? 1 : x > .55 ? -1 : 0)); }
      if (l > 11) return null; if (l < 11) return C('#4aa3c8'); const n = (u * 37 + v * 59 + i * 71) % 100, near = Math.hypot(x, y) < .5; if (n < (near ? 20 : 9)) return C('#ffffff'); if (n < (near ? 40 : 24)) return C('#cdeefa'); return e > .72 ? C('#58aed0') : C((u + v * 2 + i * 5) % 11 < 3 ? '#9fdcf0' : '#7cc8e4');
    });
  }
  function kettle() {       // a small round table with a red kettle and a cup
    return sh('k-kettle', 26, 20, 28, (u, v, l) => {
      const x = u - 12.5, y = v - 9.5; if (l < 11) { const leg = Math.hypot(x, y) < 1.8, foot = l < 2 && (Math.abs(x) < 7 && Math.abs(y) < 1.2 || Math.abs(y) < 5.5 && Math.abs(x) < 1.2); return leg || foot ? [WOOD, 1] : null; } if (l < 13) return Math.hypot(x / 12.9, y / 9.9) < 1 ? [WOOD, l === 12 ? 3 : 2] : null;
      const kx = u - 8, ky = v - 9, h = l - 13, r_ = h < 7 ? 5 - Math.max(0, h - 4) * .6 : 0; if (Math.hypot(kx, ky) < r_ && h < 7) return h === 0 ? [STEEL, 1] : [RED_, kx < -2 ? 3 : 2]; if (h === 7 && Math.hypot(kx, ky) < 2.6) return [RED_, 3]; if (h === 8 && Math.hypot(kx, ky) < 1.2) return [INK, 2];
      if (Math.abs(ky) < 1 && h > 2 && h < 7 && kx >= 4 && kx < 4 + (h - 1)) return h > kx - 2 && h < kx + 1 ? [RED_, 2] : null; if (Math.abs(ky) < 1 && h > 6 && h < 13) { const a = Math.hypot(kx, h - 7); if (a > 4 && a < 5.6) return [INK, 2]; }
      const c = Math.hypot(u - 20, v - 11); if (h < 4 && c < 2.7) return h === 3 && c < 1.6 ? C('#9a5a30') : WHITE(c > 1.8 && u > 20 ? 1 : 3); return null;
    });
  }
  function bigbear() {      // as big as a person. He sits on the floor with his legs in front of him
    const s = 2.75; return sh('k-bear', 38, 32, 46, (u, v, l) => {
      const x = (u - 18.5) / s, y = (v - 12) / s, z = l / s, A = Math.abs(x), body = ball(x, y, (z - 4.2) * .9, 4.5), head = ball(x, y - .4, z - 10.7, 4.1), ear = ball(A - 3.5, y, z - 14, 1.75), inner = ball(A - 3.5, y - 1, z - 14, 1.1), leg = ball(A - 3.5, y - 3.7, z - 1.7, 2.1), sole = leg && y > 5.1, arm = ball(A - 4.7, y - 1.6, z - 6, 1.75), nose = ball(x, y - 3.9, z - 9.6, 1.85); if (z < 0) return null;
      if (head && y > 3 && Math.abs(z - 11.4) < .5 && Math.abs(A - 1.9) < .5) return C('#2b1a12'); if (nose) return y > 5 && Math.abs(z - 10.2) < .55 && A < .75 ? C('#2b1a12') : BEAR(3); const bow = y > 2.6 && y < 4.4 && Math.abs(z - 7.2) < 1.1 && A < 2.6 && Math.abs(z - 7.2) < .4 + A * .5; if (bow) return RED_(x > .8 ? 1 : 3);
      if (sole) return BEAR(3); if (inner && y > .6) return BEAR(3); if (body && y > 2.6 && Math.hypot(x, z - 4.2) < 2.6) return BEAR(3 - ((u + l) % 5 === 0 ? 1 : 0)); if (!(body || head || ear || leg || arm)) return null; return [BEAR, (u * 7 + v * 5 + l * 3) % 13 === 0 ? 0 : 1];
    });
  }
  function disco(i) {       // a record player on a little cupboard, with its lid open
    return sh('k-disco' + (i ? '-' + i : ''), 28, 21, 26, (u, v, l) => {
      if (l < 3) return (u > 1 && u < 4 || u > 23 && u < 26) && (v > 1 && v < 4 || v > 16 && v < 19) ? [WOOD, 0] : null; if (l < 14) { if (v === 20) { if (l > 4 && l < 12 && Math.hypot(u - 7, l - 8) < 3.4) return INK(Math.hypot(u - 7, l - 8) < 1.4 ? 3 : 1); if (l > 4 && l < 12 && Math.hypot(u - 20, l - 8) < 3.4) return INK(Math.hypot(u - 20, l - 8) < 1.4 ? 3 : 1); } return [WOOD, 2]; }
      if (l < 16) return [RED_, 2]; const r_ = Math.hypot(u - 11, v - 11); if (l === 16 && r_ < 8.6) { if (r_ < 1) return STEEL(4); if (r_ < 3) return GOLD(2); const a = Math.atan2(v - 11, u - 11) + i * Math.PI / 4; return INK(Math.abs(Math.sin(a)) < .28 ? 3 : Math.floor(r_) % 2 ? 1 : 0); }
      if (l === 17 && u > 14 && u < 23 && Math.abs(v - 4 - (23 - u) * .8) < 1) return STEEL(3); if (l === 16 && u > 21 && u < 25 && v > 14 && v < 18) return GOLD(3); if (v < 2) return l === 25 || u < 1 || u > 26 ? [RED_, 2] : [RED_, 1]; return null;
    });
  }
  function piano() {        // black, with a row of keys, a sheet of music and a candle
    return sh('k-piano', 48, 21, 36, (u, v, l) => {
      if (v < 10) { if (l > 33) return u > 38 && u < 42 && v > 3 && v < 7 && l < 35 ? GOLD(2) : null; if (v === 9 && l > 19 && l < 31 && u > 4 && u < 43) return u > 17 && u < 31 && l > 20 && l < 30 ? (l % 3 === 0 && u > 18 && u < 29 && (u * 5 + l) % 4 ? INK(3) : WHITE(3)) : INK(u % 19 === 4 ? 3 : 2); if (v === 9 && l > 1 && l < 4 && (u === 21 || u === 26)) return GOLD(3); return [INK, 1]; }
      if (l < 14) return (u < 4 || u > 43) && v > 15 && v < 20 ? [INK, 1] : null; if (l < 17) { if (u < 1 || u > 46) return null; if (l === 16 && u > 3 && u < 44) { const k = (u - 4) % 3, o = Math.floor((u - 4) / 3) % 7; if (v < 15 && k === 2 && o !== 2 && o !== 6) return INK(0); return WHITE(k === 2 ? 1 : 3); } return [INK, 1]; } if (l < 19 && (u < 4 || u > 43) && u > 0 && u < 47) return [INK, 1]; return null;
    });
  }
  function easel(i) {       // paper on a wooden stand. 0 empty, then the picture he paints: a big bone under the sun. 3: only the sky and the grass, for the portrait of a friend (share.js)
    return sh('k-easel' + (i ? '-' + i : ''), 28, 15, 42, (u, v, l) => {
      const x = u - 13.5, A = Math.abs(x), leg = Math.abs(A - (11 - l * .16)) < 1.3 && Math.abs(v - (10 - l * .1)) < 1.3, back = Math.abs(x) < 1.2 && Math.abs(v - (1 + l * .13)) < 1.2; if (l > 14 && l < 36 && v > 7 && v < 10 && A < 12) { if (v < 9 || A > 11 || l < 16 || l > 34) return WHITE(v === 9 ? 1 : 0); const X = u - 13.5, Y = l - 25; if (i) { const bone = Math.abs(Y + 1) < 1.6 && Math.abs(X) < 5 || Math.hypot(Math.abs(X) - 5.5, Math.abs(Y + 1) - 1.8) < 2.1; if (i > 1 && Math.hypot(X - 7, Y - 6) < 2.8) return GOLD(3); if (bone && i < 3) return i > 1 || X < 1 ? C('#e0443f') : WHITE(3); if (i > 1 && Y < -5) return LEAF(1 + (u + l) % 2); if (i > 1) return C('#8fd0ee'); } return WHITE(3); }
      if (l > 12 && l < 15 && v > 6 && v < 13 && A < 12) return v === 11 && l === 14 && A > 5 && A < 9 ? [u % 3 ? RED_ : LEAF, 2] : [WOOD, 2]; if (leg && l < 40) return [WOOD, 2]; if (back && l < 38) return [WOOD, 1]; return null;
    });
  }
  /* ---------- round 15: a red carpet, a couch, a party table, and things for the garden ---------- */
  const TEAL = ramp(['#23565f', '#2f717b', '#43909a', '#6bb2b8', '#a3d5d4']), LEAF2 = ramp(['#24502c', '#2f6a35', '#46863c', '#6aa64a', '#93c65f']), STONE_ = ramp(['#6d6a66', '#8b8780', '#a8a398', '#c4beb0', '#ded8c8']), mess_ = (x, y, z = 0) => (x * 73 + y * 151 + z * 37 + (x * y) % 17 * 11) % 97;
  function runway() {       // a red carpet with a gold edge. At the back a curtain to change clothes behind
    return sh('k-runway', 44, 120, 50, (u, v, l) => {
      const x = Math.abs(u - 21.5); if (v < 14) { if (x > 18.6 && v > 6) return l < 45 ? [GOLD, l % 11 === 0 ? 1 : 2] : l < 49 && Math.hypot(x - 20, v - 10) < 2.4 ? GOLD(3) : null; if (l > 38 && l < 43 && v > 9 && v < 13) return [GOLD, l === 42 ? 3 : 2]; if (l > 0 && l < 40 && Math.abs(v - 11 - Math.sin(u * 1.05) * 1.1) < 1) return u === 21 || u === 22 ? RED_(0) : RED_(1 + Math.round(1 + Math.sin(u * 1.05)) - (l > 35 ? 1 : 0)); if (l > 33 && l < 40 && v > 12 && l > 34 + Math.abs(Math.sin(u * .3)) * 4) return GOLD(2); }
      if (l > 1 || x > 16) return null; if (x > 14.6) return GOLD(v % 2 ? 2 : 3); if (v > 117) return GOLD(u % 2 ? 1 : 3); if (l < 1) return RED_(0); return RED_(mess_(u, v) % 13 === 0 ? 1 : 2);
    });
  }
  function couch() {        // for two people, or one dog. Two cushions and a yellow pillow
    return sh('k-couch', 66, 28, 27, (u, v, l) => {
      const x = Math.abs(u - 32.5), arm = x > 26; if (l < 3) return x > 26 && x < 30 && (v < 5 || v > 22) ? [WOOD, 1] : null; const round = arm && l > 15 && Math.hypot(x - 29.5, l - 16) > 3.6; if (arm) return l < 20 && !round && v > 1 ? [TEAL, 1] : l < 23 && v < 7 && x < 31 ? [TEAL, 1] : null;
      if (u > 7 && u < 20 && v > 7 && v < 13 && l > 11 && l < 23 && Math.abs(u - 13.5) + Math.abs(l - 17) * .4 < 7.5) return [GOLD, 2]; if (v < 8) return l < (Math.abs(x - 13) < 12 ? 26 : 25) ? [TEAL, x < 1 ? 0 : l > 12 && l < 14 ? 0 : 1] : null; if (l < 8) return [TEAL, 0]; if (l < 12) return x < 1 || v > 26 && l === 11 ? TEAL(0) : [TEAL, 2]; return null;
    });
  }
  function cake() {         // a party table: a white cloth, a cake with a bone on it, and three balloons
    const B_ = [[8, 7, 47, RED_], [20, 4, 52, GOLD], [32, 7, 46, TEAL]]; return sh('k-cake', 42, 32, 60, (u, v, l) => {
      const x = u - 20.5, y = v - 17.5, e = Math.hypot(x / 20, y / 14); if (l < 17) { if (e < .97 && e > .84 && l > 5 + Math.sin(Math.atan2(y, x) * 8) * 1.6) { const a = Math.floor((Math.atan2(y, x) + Math.PI) * 4.2); return l > 12 ? WHITE(3) : [RED_, GOLD, TEAL, LEAF][a % 4](2); } return Math.hypot(x, y) < 2.4 ? [WOOD, 1] : null; } if (l === 17) return e < 1 ? WHITE(e > .9 ? 1 : 3) : null;
      const c = Math.hypot(x, y); if (l < 25 && c < 9) return l < 24 ? l === 21 ? RED_(2) : l > 21 && (Math.floor((Math.atan2(y, x) + 4) * 5) % 3) ? C('#ffd9e2') : C('#e8b98a') : C('#ffd9e2'); if (l < 31 && c < 5.6) return l < 30 ? l === 27 ? C('#e8b98a') : C('#fff3f5') : Math.abs(y) < 1.2 && Math.abs(x) < 3 || Math.hypot(Math.abs(x) - 3, Math.abs(y) - 1) < 1.3 ? C('#c98a4a') : C('#fff3f5'); if (l < 35 && c < 1) return l < 34 ? TEAL(3) : lit('#ffd24a');
      for (const [a, b, h, q] of B_) { const D = Math.hypot((u - a) / 6, (v - b) / 5.4, (l - h) / 7.2); if (D < 1) return u - a < -2 && l - h > 2 && l - h < 5 ? WHITE(3) : [q, D > .9 && l < h ? 1 : 2]; if (u === a && v === b && l < h - 6 && l > 17) return STEEL(2); if (Math.abs(u - a) < 1.5 && v === b && l === h - 7) return q(1); } return null;
    });
  }
  function pool_() {        // a round paddling pool for the garden, blue with fish on it
    return sh('k-pool', 62, 38, 9, (u, v, l) => { const x = (u - 30.5) / 31, y = (v - 18.5) / 19, e = Math.hypot(x, y); if (e > 1) return null; if (e > .86) { const a = Math.floor((Math.atan2(y, x) + Math.PI) * 5); if (l > 7) return e > .97 ? null : C('#8fd6fc'); return l === 7 ? C('#a9e2ff') : l > 2 && l < 6 && a % 4 === 1 ? C('#ffd35c') : C(l % 4 === 0 ? '#2f7fb8' : '#4aa3dc'); } if (l > 5) return null; const n = mess_(u, v); return C(l < 5 ? '#4aa3c8' : n < 5 ? '#ffffff' : n < 14 ? '#cdeefa' : (u + v * 2) % 11 < 3 ? '#9fdcf0' : '#7cc8e4'); });
  }
  function cup_() {         // the golden cup on a stone: you get it when you keep the promise to the end
    return sh('k-cup', 30, 24, 46, (u, v, l) => {
      const x = u - 14.5, y = v - 11.5, c = Math.hypot(x, y); if (l < 12) { const a = l < 3 || l > 9 ? 0 : 1.5; if (Math.abs(x) > 12 - a || Math.abs(y) > 9.5 - a) return null; if (v > 18 && l > 4 && l < 9 && Math.abs(x) < 6) return GOLD(l === 8 ? 3 : 2); return [STONE_, mess_(u >> 1, l) % 5 === 0 ? 1 : 2]; }
      if (l < 15) return c < 6 ? [GOLD, 1] : null; if (l < 21) return c < 2 ? [GOLD, 2] : null; const R_ = l < 26 ? 2 + (l - 20) * 1.25 : l < 40 ? 8.6 : l < 42 ? 9.6 : 0; if (R_ && c < R_ && !(l > 38 && c < R_ - 2)) { if (y > 5.5 && l > 29 && l < 37 && (Math.abs(l - 33) < 1.2 && Math.abs(x) < 3 || Math.hypot(Math.abs(x) - 3, Math.abs(l - 33) - 1) < 1.4)) return WHITE(3); return [GOLD, l > 39 ? 3 : 2]; }
      const h = Math.hypot(Math.abs(x) - 9, (l - 33) * .9); return Math.abs(y) < 1.3 && Math.abs(x) > 8 && h < 5 && h > 3 ? [GOLD, 1] : null;
    });
  }
  function kennel_() {      // a dog house of wood with a red roof. The door looks at you
    return sh('k-house', 38, 34, 40, (u, v, l) => {
      const x = Math.abs(u - 18.5), roof = 39 - x * 1.02, wall = x < 15.5 && v > 3 && v < 30; if (l > roof || l < 0) return null; if (l > roof - 3.2 && l > 18) return [RED_, (l + (v >> 2)) % 4 === 0 ? 1 : 2]; if (!wall) return null;
      if (v > 27 && l > 0 && l < 20 && Math.abs(u - 18.5) < 8 - Math.max(0, l - 12) * .7) return v > 28 ? null : C('#2b1a12'); if (v === 29 && l > 22 && l < 26 && (Math.abs(l - 24) < 1 && x < 4 || Math.hypot(x - 4, Math.abs(l - 23.5) - 1) < 1.3)) return WHITE(3); return [WOOD, l % 6 === 0 ? 1 : 3];
    });
  }
  // new fences for the garden, one piece of 34 long: from the side, and the top of the thick ones
  const FENCES_ = () => [
    ['fn-plank', pic(34, 26, (x, y) => { const p = Math.floor(x / 6.8), u = x - p * 6.8, top = Math.abs(u - 3) * .8; if (y < top + (p % 2)) return null; if (u > 5.8) return (y > 7 && y < 10 || y > 18 && y < 21) ? C('#6d4327') : null; return u < 1 ? C('#dbb07a') : y > 7 && y < 10 || y > 18 && y < 21 ? C(u < 2 ? '#a87242' : '#8a5a35') : C(mess_(p, y >> 1) % 7 === 0 ? '#a87242' : u > 4.6 ? '#a87242' : '#c4905a'); })],
    ['fn-hedge', pic(34, 26, (x, y) => { const n = mess_(x >> 1, y >> 1, 3), m = mess_(x, y); return n % 11 < 2 && y > 3 ? LEAF2(0) : n % 11 < 5 ? LEAF2(1 + (m % 3 === 0 ? 1 : 0)) : m % 29 === 0 && y > 3 ? C('#f6d9e4') : LEAF2(y < 4 ? 3 + (m % 5 === 0 ? 1 : 0) : n % 11 > 8 ? 3 : 2); })], ['ft-hedge', pic(34, 10, (x, y) => { const n = mess_(x >> 1, y >> 1, 5); return LEAF2(n % 7 < 2 ? 2 : n % 7 > 5 ? 4 : 3); })],
    ['fn-stone', pic(34, 20, (x, y) => { const row = Math.floor(y / 5), off = row % 2 * 6, i = Math.floor((x + off) / 11.34), u = (x + off) - i * 11.34, v = y % 5; if (y < 3) return STONE_(y === 0 ? 4 : 3); if (u < 1 || v === 0) return STONE_(0); return STONE_((mess_(i % 3, row) % 3) + 1 - (v === 4 ? 1 : 0) + (v === 1 ? 1 : 0)); })], ['ft-stone', pic(34, 8, (x, y) => STONE_(x % 17 === 0 ? 2 : y === 0 || y === 7 ? 3 : 4))],
  ];

  /* ---------- round 17: floors, rugs, paint for the outside, rails on the fence, the swing, and people who sit ---------- */
  const NEW_ = () => {
    const L = [], h2 = (a, b, s = 0) => mess_(a, b, s), P5 = (...q) => ramp(q), slot = (g, s) => [g, 254, s, 255];
    // floors: 64 by 64, one square is one square
    const boards = (c, w_) => pic(64, 64, (x, y) => { const p = y / w_ | 0, v = y % w_, off = (p * 23) % 64, u = (x + off) % 64; if (v === w_ - 1) return c(0); if (u % 32 === 0) return c(1); const g = h2(((x + off) >> 3) + p * 5, p, 2); return c(v === 0 ? 4 : g % 9 === 0 && v % 3 === 1 ? 2 : 3); });
    L.push(['fl-dark', boards(P5('#4a2c1e', '#5a3726', '#6b4430', '#774d36', '#875a40'), 8)], ['fl-pale', boards(P5('#b8a077', '#c9b28a', '#d8c39c', '#e2cfaa', '#ecdcbb'), 8)], ['fl-grey', boards(P5('#7b807c', '#8c918c', '#9ba09a', '#a8ada6', '#b7bbb3'), 8)]);
    const tiles = (a, b) => pic(64, 64, (x, y) => { const i = x >> 4, j = y >> 4, u = x % 16, v = y % 16, c = (i + j) % 2 ? a : b; return u === 15 || v === 15 ? c(0) : u === 0 || v === 0 ? c(3) : (u + v) % 13 === 5 && u < 8 ? c(3) : c(2); });
    L.push(['fl-check', tiles(P5('#2c323c', '#343b47', '#3d4553', '#4b5565'), P5('#c4bdaa', '#e0d9c6', '#f0eada', '#fbf7ea'))], ['fl-blue', tiles(P5('#5f8bb0', '#6d9bc0', '#7fadd0', '#98c1de'), P5('#a9c0cf', '#d3e2ea', '#e6f0f4', '#f7fbfc'))], ['fl-rose', tiles(P5('#c07f84', '#cf9195', '#dba3a5', '#e9babb'), P5('#cdb9a6', '#ecdccb', '#f6eadc', '#fdf6ec'))]);
    { const c = P5('#8d8576', '#a69d8b', '#b8af9b', '#c6beaa', '#d3ccb9'), S_ = [[0, 0, 24, 20], [24, 0, 40, 12], [24, 12, 18, 24], [42, 12, 22, 16], [0, 20, 24, 16], [42, 28, 22, 20], [0, 36, 18, 28], [18, 36, 24, 14], [18, 50, 24, 14], [42, 48, 22, 16]]; L.push(['fl-stone', pic(64, 64, (x, y) => { const n = S_.findIndex(([a, b, w, h]) => x >= a && x < a + w && y >= b && y < b + h), [a, b, w, h] = S_[n], u = x - a, v = y - b; if (u === w - 1 || v === h - 1) return c(0); if (!u || !v) return c(4); return c(2 + n % 2 + (h2(x >> 1, y >> 1, 4) % 11 === 0 ? -1 : 0)); })]); }
    { const c = (a, b_, d_) => pic(64, 64, (x, y) => { const n = h2(x, y, 1); return n % 7 === 0 ? a : n % 5 === 0 ? d_ : b_; }); L.push(['fl-moss', c(C('#5f7f58'), C('#6d8f63'), C('#7a9c6e'))], ['fl-wine', c(C('#7f3c46'), C('#8f4650'), C('#9c525b'))]); }
    // rugs in the four colours of paint: a striped one, a round one, one with a paw
    const rug = f => pic(101, 29, (x, y) => { const X = (x - 50) / 50.5, Y = (y - 14) / 14.5, s = f(x, y, X, Y); return s === null ? null : slot(2, s); });
    L.push(['rug-stripe', rug((x, y) => x < 3 || x > 97 ? (y % 2 ? null : 1) : y === 0 || y === 28 || x === 3 || x === 97 ? 0 : [1, 1, 2, 2, 1, 3, 3, 3][(x >> 2) % 8])], ['rug-round', rug((x, y, X, Y) => { const e = Math.hypot((x - 50) / 36, Y); return e > 1 ? null : e > .93 ? 0 : e > .8 ? 1 : e > .7 ? 2 : e > .42 ? 1 : e > .34 ? 2 : 3; })],
      ['rug-paw', rug((x, y, X, Y) => { const e = Math.abs(X) ** 4 + Math.abs(Y) ** 4, x_ = x - 50, y_ = (y - 14) * 2.5; if (e > 1) return null; if (e > .86) return 0; if (Math.hypot(x_ / 12, (y_ - 9) / 9) < 1 || [[-15, -4], [-6, -14], [6, -14], [15, -4]].some(([a, b]) => Math.hypot((x_ - a) / 4.6, (y_ - b) / 6.4) < 1)) return 2; return e > .74 ? 3 : 1; })]);
    // the outside of the house in any colour of wall paint: the boards become paint (slot 1), the frames and the stone stay
    const sidingOf = n => { const q = read(n), S_ = { 'e8dcb9': 2, 'eae0c0': 3 }; return pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; if (!c) return null; const [r, g, b] = c, l = r * .3 + g * .59 + b * .11, tan = r - b > 26 && r >= g && g > b && r < 246; if (!tan) return c; if (n === 'h-home') { if (x >= 43 && x <= 83 && y >= 16 || x >= 83 && x <= 157 && y >= 5 && y <= 77) return c; } return slot(1, l < 172 ? 5 : l < 196 ? 0 : l < 210 ? 1 : l < 226 ? 3 : 4); }); };
    L.push(['s-paint', sidingOf('s-cream')], ['h-paint', sidingOf('h-home')]); if (window.HomeLook) L.push(...HomeLook.pics(read, pic));
    // the edge of the front door: it is a real board now (round 26), in the red of its own rim
    { const q = read('leaf'), c = q.d[(q.h >> 1) * q.w + 1]; L.push(['leaf-e', pic(8, 8, () => c)]); }
    // roofs: the red one again in other colours
    { const q = read('r-red'), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, V = [...new Set(q.d.filter(Boolean).map(lum))], a = Math.min(...V), z = Math.max(...V); for (const [n, R_] of [['r-grey', ['#3d444d', '#515a64', '#68727c', '#7f8a93']], ['r-plum', ['#43304f', '#5c4369', '#775985', '#92739f']], ['r-gold', ['#8a6126', '#b1832f', '#d1a344', '#e6c068']], ['r-pink', ['#96545f', '#b56d77', '#d18a91', '#e5a9ac']]]) { const c = R_.map(C); L.push([n, pic(q.w, q.h, (x, y) => { const v = q.d[y * q.w + x]; return v && c[Math.min(3, Math.floor((lum(v) - a) / (z - a + .01) * 4))]; })]); } }
    // the fence from above: a rail with a post on every point of the grid, so a piece that runs away from you is never a hair line
    const rail = (c, wide) => pic(34, 8, (x, y) => { const e = Math.min(x, 33 - x), m = Math.min(y, 7 - y); return e < 4 ? c(m === 0 || e === 3 ? 1 : 3) : m >= 4 - wide ? c(m === 4 - wide ? 1 : 2) : null; });
    const cr = P5('#b9ab86', '#d9ceac', '#f0e8cf', '#fdf9ea'), br = P5('#6d4327', '#8a5a35', '#b37f4b', '#dbb07a'); L.push(['ft-wood', rail(cr, 2)], ['ft-plank', rail(br, 2)], ['po-wood', pic(8, 26, (x, y) => cr(x === 0 || x === 7 ? 1 : y < 2 ? 3 : y === 2 ? 0 : 2))], ['po-plank', pic(8, 28, (x, y) => br(x === 0 || x === 7 ? 1 : y < 2 ? 3 : y === 2 ? 0 : 2))], ['pt-wood', pic(8, 8, (x, y) => cr(Math.min(x, y, 7 - x, 7 - y) ? 3 : 1))], ['pt-plank', pic(8, 8, (x, y) => br(Math.min(x, y, 7 - x, 7 - y) ? 3 : 1))]);
    // the old oak without its swing (that one moves now, live.js), and the parts of the swing
    { const q = read('oak'), rope = c => c && c[0] > 150 && c[1] > 95 && c[2] < 150 && c[0] - c[2] > 50; L.push(['oak-bare', pic(q.w, q.h, (x, y) => { const c = q.d[y * q.w + x]; if (y >= 92 && y <= 98 && x >= 88) return null; const on = y >= 65 && y < 98 && (x >= 89 && x <= 96 || x >= 102 && x <= 108); if (!on) return c; if (y >= 75) return null; if (!rope(c) && y > 72) return c; const s = x < 99 ? [-9, 7] : [-6, 6]; for (const e of s) { const v = q.d[y * q.w + x + e]; if (v && !rope(v)) return v; } return c; })]); }
    L.push(['swrope', pic(2, 8, (x, y) => C(x ? '#a8702c' : y % 4 < 2 ? '#f0cd72' : '#d9a744'))], ['swseat', pic(20, 4, (x, y) => C(y === 0 ? '#f0c06a' : y === 3 ? '#6d4327' : x % 7 === 3 ? '#a8702c' : '#c98a3c'))], ['swseat2', pic(9, 4, (x, y) => C(y === 0 ? '#f0c06a' : y === 3 ? '#6d4327' : '#c98a3c'))]);
    // round 23: the rails and the ring of the swimming pool, its picture in the shop, and the pink ball only Bella has
    L.push(['sp-rail', pic(18, 17, (x, y) => { const e = Math.hypot(x - 8.5, (y - 8) * 1.05), on = y < 8 ? e <= 8.6 && e > 5.9 : x < 3 || x > 14; if (!on) return null; const q = y < 8 ? (x + y < 9 ? 0 : x < 13 ? 1 : 2) : x % 15; return C(['#ffffff', '#cfdbe0', '#8da0ab'][Math.min(2, q)]); })]);
    L.push(['sp-ring', pic(26, 13, (x, y) => { const e = Math.hypot((x - 12.5) / 13, (y - 6) / 6.4), i = Math.hypot((x - 12.5) / 6.2, (y - 5) / 2.4); if (e > 1 || i < 1) return null; const red = Math.floor((Math.atan2((y - 6) * 2, x - 12.5) / Math.PI + 1) * 3 + .5) % 2; return C(red ? (y > 8 ? '#c43d3d' : y < 3 ? '#ff8a7c' : '#ec5b52') : y > 8 ? '#d3dce0' : '#ffffff'); })]);
    { const q = read('g-water'), lum = c => c[0] * .3 + c[1] * .59 + c[2] * .11, D = q.d.filter(Boolean).map(lum).sort((a, b) => a - b), lo = D[0], hi = D[Math.floor(D.length * .97)], P = ['#2f9fc0', '#3fb0cf', '#55c2dc', '#8fdcec', '#d6f5fb'].map(C); L.push(['g-pool', pic(q.w, q.h, (x, y) => P[Math.max(0, Math.min(4, Math.floor((lum(q.d[y * q.w + x]) - lo) / (hi - lo) * 4.2)))])]); }
    { const wt = { d: L.at(-1)[1].d, w: 64 }; L.push(['i-swim', pic(48, 32, (x, y) => { const X = x - 1, Y = y - 5; if (Y < 0) return x >= 33 && x < 44 && (y > 1 && (x < 35 || x > 41) || y <= 1 && x > 33 && x < 43) ? C('#ffffff') : null; if (X < 0 || X > 45 || Y > 26 || (X < 2 || X > 43) && (Y < 2 || Y > 22)) return null; if (Y > 22) return C('#9aa3a6'); if ((x === 33 || x === 34 || x === 42 || x === 43) && Y < 9) return C(x % 2 ? '#ffffff' : '#cfdbe0'); if (X < 4 || X > 41 || Y < 3 || Y > 19) return C((X + Y) % 11 === 0 ? '#c9cdc8' : '#e9ebe4'); return Y < 6 ? C('#2f86a5') : wt.d[(Y + 6) * wt.w + X + 4]; })]); }
    { const b = read('t-ball'), D = b.d.filter(Boolean).map(c => c[0] * .3 + c[1] * .59 + c[2] * .11), lo = Math.min(...D), hi = Math.max(...D), P = ['#b03a72', '#e0609a', '#f78fbe', '#ffc4de'].map(C); L.push(['t-pink', pic(b.w, b.h, (x, y) => { const c = b.d[y * b.w + x]; if (!c) return null; if (Math.min(...c.slice(0, 3)) > 205) return C('#fff6fa'); return P[Math.min(3, Math.floor((c[0] * .3 + c[1] * .59 + c[2] * .11 - lo) / (hi - lo + .01) * 4))]; })]); }
    // the bath (round 19): heaps of foam, soap bubbles, the shower on its brass arch, drops, and wet paw prints that dry in three steps
    const heap = (w, h, L_) => pic(w, h, (x, y) => { let b = null; for (const [a, c, r_] of L_) { const e = Math.hypot(x + .5 - a, y + .5 - c) / r_; if (e <= 1 && (!b || e < b[0])) b = [e, (x + .5 - a) / r_, (y + .5 - c) / r_]; } return b ? C(b[1] + b[2] < -.62 ? '#ffffff' : b[1] + b[2] > .78 ? '#b4d2e2' : b[1] + b[2] > .3 ? '#dcebf3' : '#f7fbfd') : null; });
    L.push(['suds1', heap(7, 6, [[3.5, 3, 3]])], ['suds2', heap(12, 9, [[3.6, 5.4, 3.5], [8.2, 5.2, 3.8], [6, 3, 3]])], ['suds3', heap(17, 12, [[4, 8, 4], [12.6, 7.6, 4.3], [8.5, 4.6, 4.5], [8, 9, 3.4]])]);
    const soap = n => pic(n, n, (x, y) => { const a = x - (n - 1) / 2, b = y - (n - 1) / 2, e = Math.hypot(a, b), R_ = n / 2; return e > R_ ? null : e > R_ - .95 ? C(a + b < 0 ? '#eaf7fd' : a > b ? '#c9b9ea' : '#8cc8e8') : a + b < -R_ * .55 && a + b > -R_ * 1.05 && Math.abs(a - b) < R_ * .7 ? C('#ffffff') : null; });
    L.push(['soap1', soap(5)], ['soap2', soap(7)], ['soap3', soap(10)], ['drip1', pic(1, 4, () => C('#bfe4f6'))], ['drip2', pic(2, 5, (x, y) => C(x || y > 3 ? '#8ecbea' : '#e2f5fd'))], ['drip3', grid(['a.b.a', '.aba.'], { a: '#cfeaf7', b: '#ffffff' })]);
    L.push(['brass', pic(3, 8, x => C(['#f2cf7a', '#d9a744', '#a8752c'][x]))], ['brassh', pic(8, 3, (x, y) => C(['#f2cf7a', '#d9a744', '#a8752c'][y]))], ['rose', grid(['......bcd......', '......bcd......', '.....bbcdd.....', '...bbacccddd...', '.bbaacccccdddd.', 'bbaaccccccccddd', 'eeeeeeeeeeeeeee', '.f.f.f.f.f.f.f.'], { a: '#fff0c4', b: '#f2cf7a', c: '#d9a744', d: '#a8752c', e: '#7d5520', f: '#4d3516' })]);
    const wet_ = (a, b) => ({ a, b }); L.push(['wetpaw1', grid(['.ab..ab.', '.aa..aa.', 'b......b', 'aa.ab.aa', '..aaaa..', '.aaaaaa.', '.aaaaaa.', '..aa.a..'], wet_('#7fb6d2', '#e3f4fb'))], ['wetpaw2', grid(['.a...a..', '.a...a..', 'a......a', '...aa...', '..aaaa..', '..aaaa..', '...a....', '........'], wet_('#93bfd2', '#dff1f8'))], ['wetpaw3', grid(['........', '.a...a..', '........', '...a....', '....a...', '..a.a...', '........', '........'], wet_('#a5c6d2', '#dff1f8'))]);
    // rings on the water, a butterfly, a splash
    L.push(['ripple', pic(38, 12, (x, y) => { const e = Math.hypot((x - 18.5) / 18.5, (y - 5.5) / 5.6); return e > .82 && e <= 1 && (x + y * 3) % 7 < 5 ? C('#d8eef6') : e > .52 && e < .64 && (x * 3 + y) % 9 < 4 ? C('#a9cfe0') : null; })], ['ripple2', pic(46, 14, (x, y) => { const e = Math.hypot((x - 22.5) / 22.5, (y - 6.5) / 6.6); return e > .87 && e <= 1 && (x + y * 2) % 8 < 4 ? C('#b9dbe8') : e > .6 && e < .7 && (x * 3 + y) % 7 < 4 ? C('#d8eef6') : null; })]);
    L.push(['fly1', grid(['oo...oo', 'oyo.oyo', '.oykyo.', '..oko..', '.oo.oo.'], { o: '#e8862e', y: '#ffd768', k: '#2b2420' })], ['fly2', grid(['.o.o.', '.oko.', '.yky.', '..k..'], { o: '#e8862e', y: '#ffd768', k: '#2b2420' })]);
    // people sitting on something, seen from the side: the head and the body stay, the legs are bent
    for (const who of ['man', 'woman', 'teenboy', 'teengirl', 'boy', 'girl']) { const n = 'p-' + who + '-side'; if (!R[n]) continue; const q = shorter(n), H_ = q.h, hip = Math.round(H_ * .7), big = H_ > 36, m = Math.round(MID[n] ?? q.w / 2), leg = big ? 5 : 4, low = Math.round((H_ - hip) * .85), out_ = big ? 9 : 7; delete MID['p-' + who + '-seat'];
      const w = q.w + 6, x0 = 6; L.push(['p-' + who + '-seat-side', pic(w, hip + leg + low, (x, y) => { const X = x - x0; if (y < hip) return X >= 0 && X < q.w ? q.d[y * q.w + X] : null; const v = y - hip, a = m - out_, b = m + 4; if (v < leg) return X >= a && X <= b ? slot(8, v === 0 ? 3 : v === leg - 1 ? 1 : 2) : null; if (X < a || X > a + 4) return X < a && X > a - 3 && v >= leg + low - 3 ? slot(9, 2) : null; return v >= leg + low - 3 ? slot(9, v === leg + low - 1 ? 1 : 2) : slot(8, X === a ? 3 : X === a + 4 ? 1 : 2); })]); MID['p-' + who + '-seat-side'] = m + x0; }
    return L;
  };
  // small pictures that go with them
  const PROPS = {
    't-apple': grid(['....gg.', '..rgr..', '.rRrrr.', '.rRrrrd', '.rrrrrd', '..rrrd.', '..rrd..'], { r: '#e0443f', R: '#ff9a86', d: '#a82f34', g: '#5fae62' }),
    't-cuke': grid(['..gggg..', '.gllllg.', 'glwllwlg', 'gllwwllg', 'glwllwlg', '.gllllg.', '..gggg..'], { g: '#3f7f48', l: '#cbe8a0', w: '#f0f8d8' }),
    't-berry': grid(['..bb....', '.bBbbbb.', '.bbbBbbb', 'bBbbbbbd', 'bbbdbBbd', '.dd.bbd.'], { b: '#4a62b4', B: '#8aa0ea', d: '#32447f' }),
    't-book': grid(['.ww....www..', 'wwwww.wwwwww', 'wlllwwwllllw', 'wwwwwwwwwwww', 'wlllwwwlllww', 'wwwwwwwwwwww', 'rrrrrrrrrrrr'], { w: '#fffdf4', l: '#a9a08c', r: '#d8433d' }),
    't-letter': grid(['wwwwwwwwww', 'wllllllwww', 'wwwwwwwwww', 'wllllwkwkw', 'wwwwwkwkww', 'wwwwwwkkww', 'wwwwwwwwww'], { w: '#fffdf4', l: '#a9b6c4', k: '#7d5232' }),
    leafbit: grid(['.gg', 'gGg', 'gg.'], { g: '#6aa84a', G: '#9ad070' }), wrap: grid(['....rrrrrrrrrrrr....', '..rrrRrrrrrrrRrrrr..', '.rrrrrrrrRrrrrrrrrr.', 'rrwwwwwwwwwwwwwwwwrr', 'rrrrrrrrrrrrrrrrrrrr', 'rwwwwwwwwwwwwwwwwwwr', 'rrRrrrrrrrRrrrrrrRrr', 'rrrrrrrrrrrrrrrrrrrr', '.dddrrrrrddrrrrddd..', '..d.d.d....d.d.d.d..'], { r: '#f2a19c', R: '#fcc7bd', d: '#dc7a7c', w: '#fffdf4' }),
    feather: grid(['..ww.', '.wwwg', 'wwwg.', 'ww...'], { w: '#ffffff', g: '#dcd6c6' }),
    't-remote': grid(['kkkkkkkk', 'krkwwwgk', 'kkkwwwkk', '.kkkkkk.'], { k: '#2b303a', r: '#f0685a', w: '#c8d0d2', g: '#86bd58' }),
    't-cup': grid(['bbbbbb..', 'wwwwwwww', 'wwwwwg.w', 'wwwwwgww', '.wwwgg..', '..www...'], { b: '#9a5a30', w: '#fffdf4', g: '#d5cbb6' }),
    't-brush': grid(['.......bb', '......bb.', '.....bb..', '....gg...', '..rrg....', '.rrr.....', 'rr.......'], { b: '#a87242', g: '#bcc6c8', r: '#e0443f' }),
    steam: grid(['.ww..', 'ww...', '.ww..', '..ww.', '.ww..'], { w: '#ffffff' }), bub: grid(['.ww.', 'w..w', 'w..w', '.ww.'], { w: '#ffffff' }),
    note1: grid(['..kkk', '..k.k', '..k..', 'kkk..', 'kkk..', 'kkk..'], { k: '#4d347a' }), note2: grid(['.kkkkk', '.k...k', '.k...k', 'kk..kk', 'kk..kk'], { k: '#c4527e' }),
  };
  // what he wears on his nose: seen from the front, and from the side (one glass and the bit to his ear)
  const FACE = {
    snork: { f: ['.oooooooooooo.', 'oocLLcoocLLcoo', '.ocllcoocllco.', '.oooooooooooo.'], c: { o: '#c6ee3a', c: '#2f9fc4', l: '#8fe3f2', L: '#e4fbff' } }, // not in the shop: he wears it when he swims slowly along the beach
    sun: { f: ['kkkkkkkkkkkkk', '.kwkkk.kwkkk.', '.kkkkk.kkkkk.', '..kkk...kkk..'], c: { k: '#1c1f28', w: '#7f93b5' } },
    heart: { f: ['.rr.rr.rr.rr.', '.rwrrrrrwrrr.', '..rrr...rrr..', '...r.....r...'], c: { r: '#e03a6a', w: '#ffc0d4' } },
    star: { f: ['..g.......g..', '.ggggggggggg.', '..gwg...gwg..', '.gg.gg.gg.gg.'], c: { g: '#f0b52e', w: '#fff6c0' } },
    round: { f: ['.gggg...gggg.', '.gbbgggggbbg.', '.gwbg...gwbg.', '.gggg...gggg.'], c: { g: '#c98a2a', b: '#4d9fe0', w: '#cdeefa' } },
  };
  Object.assign(FACE, {
    green: { f: ['.gggg...gggg.', '.glLgggggLlg.', '.gLlg...glLg.', '.gggg...gggg.'], c: { g: '#3f7a42', l: '#a5d890', L: '#e2f8cc' } },
    cinema: { f: ['wwwwwwwwwwwww', '.wrrrwwwbbbw.', '.wrrrw.wbbbw.', '.wwwww.wwwww.'], c: { w: '#f8f3e4', r: '#e0443f', b: '#3f8bd6' } },
    mask: { f: ['rrrrrrrrrrrrr', '.rrwkrrrwkrr.', '.rrwkrrrwkrr.', '..rrr...rrr..'], c: { r: '#d8332f', w: '#fffdf4', k: '#1c1f28' } },
    ski: { f: ['.yyyyyyyyyyy.', 'kyoOOppppPvyk', 'kyoOpppppPvyk', '.yyyyy.yyyyy.'], c: { y: '#f8f3e4', k: '#2f5fae', o: '#ffd86a', O: '#f6a040', p: '#ee6a9a', P: '#b45fc0', v: '#6a4aa0' } },
  });
  // the moles of the police: the same moles with a cap
  const CAP = grid(['..nnnnnnnnn..', '.nNnnnggnnnd.', '.nnnnnggnnnd.', '..wwwwwwwww..', '.kkkkkkkkkkk.', '...kkkkkkk...'], { n: '#2f5fae', N: '#5f92dc', d: '#234a8c', g: '#ffd24a', w: '#f4f1e2', k: '#1b2233' });
  function cop(n) { const q = read(n), G = CAP; let row = 0, a = 0, b = 0; for (; row < 6; row++) { const L = []; for (let x = 0; x < q.w; x++) if (q.d[row * q.w + x]) L.push(x); a = L[0]; b = L.at(-1); if (L.length > 5) break; } const left = Math.round((a + b) / 2 - G.w / 2 + .5), pad = Math.max(0, -left, left + G.w - q.w), over = Math.max(0, G.h - 2 - row); return pic(q.w + pad * 2, q.h + over, (x, y) => { const g = y - (row + over + 2 - G.h), i = x - pad - left; return g >= 0 && g < G.h && i >= 0 && i < G.w && G.d[g * G.w + i] || (y >= over && x >= pad && x < pad + q.w ? q.d[(y - over) * q.w + x - pad] : null); }); }
  const GEAR = () => [tv(0), tv(1), tv(2), mill(0), mill(1), hottub(0), hottub(1), kettle(), bigbear(), disco(0), disco(1), disco(2), disco(3), piano(), easel(0), easel(1), easel(2), easel(3), runway(), couch(), cake(), pool_(), kennel_(), cup_(), ...FENCES_(), ...NEW_()];

  /* ---------- round 22: a real bathroom, and doors that open ---------- */
  const ENAM = ramp(['#b9b7ad', '#d5d4ca', '#eae9e1', '#f8f7f1', '#ffffff']), TWL = ramp(['#4c86ac', '#6fa8cb', '#9cc9e2', '#c6e4f2']), SOFT = ramp(['#b9505a', '#dc7a7c', '#f2a19c', '#fcc7bd']);
  const wet = (u, v) => C((u * 3 + v * 5) % 23 < 2 ? '#e6f7fc' : (u + v * 2) % 13 < 3 ? '#a6dcef' : '#86cbe6');
  // an old bath on four golden claws, round at both ends, with a thick rim, and a duck
  const bath_ = () => sh('k-bath', 54, 32, 28, (u, v, l) => {
    const x = u - 26.5, y = v - 15.5, claw = [3.3, 3.3, 2.5, 1.8, 1.8, 2.4, 3, 3][l]; if (l < 8 && Math.hypot(Math.abs(x) - 18.5, Math.abs(y) - 9.6) < claw) return [GOLD, l < 2 ? 2 : 1];
    { const b = ball((x + 16) * .85, y, (l - 22) * 1.1, 2.7), h = ball(x + 14, y, l - 25, 1.9); if (l > 20 && (b || h)) return l === 25 && Math.abs(y) > 1.2 && x > -14 ? C('#2b2420') : C(l > 25 || l === 23 ? '#ffe27a' : '#f7c945'); if (l === 24 && x > -12.5 && x < -10.4 && Math.abs(y) < 1.1) return C('#ee8434'); }
    if (l < 5 || l > 25) return null; const rim = l > 23, s = rim ? 1 : .7 + .25 * ((l - 5) / 18) ** .6, a = 27 * s, b = 16 * s; if (sq(x, y, a, b, 2.5) > 1) return null; if (sq(x, y, rim ? 23.4 : a - 2.6, rim ? 12.4 : b - 2.6, 2.5) > 1) return [ENAM, rim ? 3 : l < 8 ? 1 : l < 13 ? 2 : 3];
    return l < 7 ? ENAM(2) : l < 20 ? C('#6fb9d8') : l === 20 ? wet(u, v) : null;
  });
  // the shower: a brass pole at one end of the bath, bent over like a walking stick, with the head looking down
  const shower_ = () => sh('k-shower', 40, 13, 71, (u, v, l) => {
    const y = v - 6, p = Math.hypot(u - 36, y); if (l < 2) return p < 3.6 - l * .8 ? [GOLD, 1] : null; if (l < 54 && p < 1.5) return [GOLD, l === 40 ? 3 : 2]; if (l >= 54 && Math.abs(y) < 1.4 && Math.abs(Math.hypot(u - 21, l - 54) - 15) < 1.4) return [GOLD, 2];
    const h = Math.hypot(u - 6, y); if (l > 49 && l < 54) return h < 1.5 ? [GOLD, 2] : null; if (l > 45 && l < 50) return h < [6.2, 6, 4.6, 2.8][l - 46] ? l === 46 ? (u + v) % 2 && h < 5.2 ? C('#6b4a1c') : GOLD(1) : [GOLD, 2] : null;
    if (l > 27 && l < 31 && Math.abs(u - 36) < 1.6 && Math.abs(y) < 4.6) return [GOLD, 1]; if (l > 25 && l < 33 && Math.abs(Math.abs(y) - 5) < 1.1 && (Math.abs(l - 29) < 1.1 || Math.abs(u - 36) < 1.1) && Math.hypot(u - 36, l - 29) < 3.4) return Math.hypot(u - 36, l - 29) < .8 ? C(y > 0 ? '#d8433d' : '#4d9fe0') : [ENAM, 3];
    return l > 25 && l < 28 && u > 29 && u < 36 && Math.abs(y) < 1.2 ? [GOLD, 2] : null;
  });
  // a washstand: a cupboard, a white basin with a tap, and an oval mirror on two posts
  const MIR = [15.5, 44, 12.6, 17], sink_ = () => sh('k-sink', 32, 18, 63, (u, v, l) => {
    const x = Math.abs(u - 15.5); if (l < 3) return x > 10.5 && x < 13.6 && (v < 6 && v > 2 || v > 12 && v < 16) ? [WOOD, 0] : null;
    if (l < 21) { if (x > 14 || v < 2 || v > 16) return null; if (v === 16 && l > 4 && l < 19) { if (x < .6) return WOOD(0); if (l > 11 && l < 14 && x > 1.4 && x < 3.6) return GOLD(3); if (x > 3.5 && x < 12.5 && (l === 6 || l === 17 || x > 11.5 || x < 4.6)) return WOOD(1); } return [WOOD, l > 18 ? 1 : 2]; }
    const e = sq(u - 15.5, v - 10.5, 10.4, 5.4, 2.3); if (l < 25) { if (e < 1 && l > 22) return null; if (e < 1 && l === 22) return Math.hypot(u - 15.5, v - 10.5) < 1.3 ? STEEL(1) : C('#cfe6ec'); return x < 1 && l > 24 ? null : [ENAM, l === 24 ? 3 : 2]; }
    if (v > 2 && v < 5 && l < 32 && x < 1.1) return [GOLD, 2]; if (v > 3 && v < 10 && l > 29 && l < 32 && x < 1.1) return [GOLD, 2]; if (v > 7 && v < 10 && l > 27 && l < 31 && x < 1.1) return [GOLD, 1]; if (v > 2 && v < 5 && l < 28 && x > 3.4 && x < 6.6) return l === 27 ? C(u > 15 ? '#d8433d' : '#4d9fe0') : [GOLD, 2];
    { const c = Math.hypot(u - 28, v - 5); if (l < 30 && c < 2.4) return [TWL, 2]; if (l < 36 && v === 5 && (u === 27 || u === 29)) return l > 33 ? WHITE(3) : C(u === 27 ? '#ee6a9a' : '#5fae62'); if (l < 27 && u > 1 && u < 6 && v > 9 && v < 13) return [SOFT, 2]; }
    if (v > 1) return null; const m = Math.sqrt(sq(u - MIR[0], l - MIR[1], MIR[2] + 2.4, MIR[3] + 2.4, 2)), g = sq(u - MIR[0], l - MIR[1], MIR[2], MIR[3], 2); if (g < 1) { const s = u - (l - 26) * .55; return v ? C(s > 2 && s < 5 || s > 7 && s < 8.4 ? '#f3fbfd' : l > 50 ? '#cfe8f0' : '#bcdce7') : WOOD(1); } if (m < 1) return [GOLD, v ? 2 : 1]; return l < 33 && x > 7 && x < 9.6 ? [GOLD, 1] : null;
  });
  // a toilet with a wooden seat and a golden button
  const loo_ = () => sh('k-loo', 18, 27, 36, (u, v, l) => {
    const x = u - 8.5, y = v - 17; if (v < 8) { if (l < 15) return Math.abs(x) < 4 && v > 2 ? [ENAM, 2] : null; if (l < 32) return Math.abs(x) < 8 && v < 7 ? [ENAM, 3] : null; if (l < 34) return [ENAM, 3]; return Math.hypot(x, v - 3.5) < 2 ? [GOLD, 3] : null; }
    if (v < 10 && l > 15) return l < 31 && sq(x, l - 16, 7.6, 15, 2.6) < 1 && v === 8 ? [WOOD, 2] : null; const r_ = l < 2 ? .68 : l < 8 ? .56 : l < 14 ? .56 + (l - 7) * .062 : 1; if (l > 15) return null; const e = sq(x, y, 8.8 * r_, 9.8 * r_, 2.2); if (e > 1) return null; const i = sq(x, y, 5.2, 6.2, 2.1); if (i < 1 && l > 9) return l === 10 ? C('#a6dcef') : null; return l === 15 ? [WOOD, 2] : [ENAM, l < 2 ? 1 : 3];
  });
  // two towels on a wooden rack
  const towels_ = () => sh('k-towels', 26, 10, 46, (u, v, l) => {
    const post = u < 2 || u > 23; if (l < 2) return post ? [WOOD, 1] : null; const t1 = u > 3 && u < 22 && l > 26 && l < 45, t2 = u > 4 && u < 21 && l > 7 && l < 25;
    if (t1 && v > 2 && v < 7) return l === 30 || l === 31 || l === 34 ? WHITE(3) : [SOFT, 2 - (u % 6 === 5 ? 1 : 0)]; if (t2 && v > 2 && v < 7) return l === 11 || l === 12 || l === 15 ? WHITE(3) : [TWL, 2 - (u % 6 === 2 ? 1 : 0)];
    if (post) return v > 3 && v < 6 ? [WOOD, l > 43 ? 3 : 2] : null; return (l === 43 || l === 23) && v > 3 && v < 6 ? [WOOD, 2] : null;
  });
  const stool_ = () => sh('k-stool', 20, 14, 9, (u, v, l) => { const x = Math.abs(u - 9.5), y = Math.abs(v - 6.5); return l > 6 ? sq(x, y, 10, 7, 4) < 1 ? [SOFT, 2] : null : x > 5.5 && x < 8.6 && y > 3 && y < 6 ? [WOOD, 1] : null; });
  const HOUSE_ = () => {
    const L = [bath_(), shower_(), sink_(), loo_(), towels_(), stool_()];
    // white tiles along the wall of a bathroom, with a coloured row on top, and the mat
    L.push(['bt-tile', pic(16, 46, (x, y) => { if (y < 5) return C(['#fdfcf6', '#8fbdb4', x % 8 === 7 ? '#7aa79f' : '#a9d0c6', x % 8 === 7 ? '#7aa79f' : '#9cc6bc', '#e2e6dc'][y]); const i = x % 8, j = (y - 5) % 8; return C(i === 7 || j === 7 ? '#cfd6cd' : i === 0 && j === 0 ? '#ffffff' : ((x >> 3) + ((y - 5) >> 3)) % 5 === 3 ? '#ebefe8' : '#f5f6f0'); })], ['bt-mat', pic(40, 15, (x, y) => { const a = Math.min(x, 39 - x), b = Math.min(y, 14 - y); if (a < 1 && y % 2) return null; if (a + b < 2) return null; return C(b === 0 || a < 2 ? '#d7ebe6' : a > 4 && a < 7 || b === 2 ? '#8fbdb4' : (x * 3 + y * 7) % 11 < 2 ? '#e4f2ee' : '#f6faf6'); })]);
    return L;
  };
  // the bath with its shower as one small picture, for the list of things
  const bathIcon = () => { const a = flat('k-bath', '')[1], b = flat('k-shower', '')[1], w = 61, h = Math.max(a.h, b.h + 5); return ['i-bath', pic(w, h, (x, y) => { const X = x - 21, Y = y - (h - 5 - b.h), s = X >= 0 && X < b.w && Y >= 0 && Y < b.h && b.d[Y * b.w + X], q = y - (h - a.h), t = x < a.w && q >= 0 && a.d[q * a.w + x]; return s || t || null; })]; };

  // a solid thing as a flat picture, seen a little from above: for the shop
  function flat(n, name) { const [w, d, L, cols = L] = R[n].slice(2), [x0, y0] = R[n], hh = L + Math.ceil(d * .5), q = pic(w, hh, () => null), at = (u, v, l) => { const i = ((y0 + Math.floor(l / cols) * d + v) * W + x0 + l % cols * w + u) * 4; return px[i + 3] ? [px[i], px[i + 1], px[i + 2], 255] : null; }; for (let v = 0; v < d; v++) for (let l = 0; l < L; l++) for (let u = 0; u < w; u++) { const c = at(u, v, l), y = hh - 1 - l - Math.floor((d - 1 - v) * .5); if (c) q.d[y * w + u] = c; } let t = 0; while (t < hh && !q.d.slice(t * w, t * w + w).some(Boolean)) t++; return [name, { w, h: hh - t, d: q.d.slice(t * w) }]; }

  /* ---------- small things ---------- */
  const TOYS = {
    't-mole': grid(['...bbbb...', '..bbbbbb..', '.bbebbebb.', '.bbbppbbb.', 'pbbbppbbbp', 'pbbllllbbp', '.bbllllbb.', '.dbllllbd.', '..ddbbdd..'], { b: '#8a6552', e: '#2a1a16', p: '#f29a8c', l: '#c39a7e', d: '#66463a' }),
    't-tick': grid(['k..pppp..k', '.kppppppk.', '.ppwppwpp.', 'kppkppkppk', '.pppppppp.', 'kpPPPPPPpk', '.kPPPPPPk.', 'k..PPPP..k'], { p: '#b08be0', P: '#8661b8', w: '#ffffff', k: '#5b437d' }),
    't-carrot': grid(['.........g.g.', '..ooooo..ggg.', 'yoyooooo.gg..', '.oooOoooggggg', '.doooOooogg..', '..ddooo..gG..', '..........G..'], { o: '#f0883a', y: '#ffb060', O: '#d66c26', d: '#c45c20', g: '#76ab46', G: '#4f8436' }),
    't-frog': grid(['.gg.....gg.', 'gwkg...gwkg', 'gkkgggggkkg', '.glllggggg.', '.grrrrrrrg.', '.ggbbbbbgG.', 'ggGbbbbbGgg', 'gG.bbbbb.gG', 'gg.GGGGG.gg'], { g: '#6cc04a', l: '#a4e06a', G: '#3f8a3a', w: '#ffffff', k: '#22301c', r: '#3a5a2a', b: '#dff0a8' }),
    't-dolphin': grid(['......BB......','....bbbB......','..llbbbbbbb...','.lbbbbbbbbbb..','.bkbbbbbbbbbb.','bbbbwwwbbbbbb.','.wwwwwwww.bbbb','...BBww....bbb','...BB.....BB.B'], { b: '#4fa3dc', l: '#a5dcf7', B: '#2f78b4', w: '#f4fbff', k: '#1f2f45' }),
    't-acorn': grid(['....s....', '...bbb...', '.bBbbBbb.', 'bbBbBbBbd', 'bbbbbbbdd', '.ooooooO.', '.oyoooOO.', '.ooooOOO.', '..ooOOO..', '....O....'], { s: '#5f8a3a', b: '#9a6a3c', B: '#c08c54', d: '#6f4a28', o: '#e0a24c', y: '#ffd58a', O: '#b8762c' }),
  };
  Object.assign(TOYS, {
    't-donut': grid(['..pppppp..', '.pPyppppp.', 'ppppddppbp', 'pbpd..dppp', 'ppppddpypp', '.ppyppppo.', '.oppppooo.', '..oooooo..'], { p: '#f59ac0', P: '#ffd0e2', y: '#ffe08a', b: '#7fd0e8', o: '#d89a56', d: '#c4527e' }),
    't-star': grid(['....yy....', '....yy....', '...yYyo...', 'yyyYYyyyyo', '.yyYyyyyo.', '..yyyyyo..', '..yyyyoo..', '.yyyo.yoo.', '.yy....oo.'], { y: '#f7c945', Y: '#ffefa8', o: '#d6952e' }),
    't-burger': grid(['..bbbbbb..', '.bsbbsbbb.', 'bbbbbbbbbB', 'lLlllLlllL', 'rrrrrrrrrr', 'mmmmmmmmmM', 'mmmmmmmmMM', '.bbbbbbbB.'], { b: '#e0a24c', s: '#fff0c4', B: '#b8762c', l: '#7cba4a', L: '#558f34', r: '#e0564a', m: '#8a5236', M: '#653820' }),
    't-dino': grid(['......ggg.', '.....gkggg', '.....ggggg', 'g....ggg..', 'gg..lgggo.', '.ggggllg..', '..ggglllg.', '...gGlll..', '...gG.gG..', '...gG.gG..'], { g: '#5fae62', G: '#3f7f48', l: '#bfe8a0', k: '#1f2a24', o: '#f0a03a' }),
    't-plane': grid(['....rr....', '....rr....', '.w..rr..w.', 'bbbbrrbbbB', 'bbbbrrbbBB', '....rR....', '....rR....', '..bbrRbB..', '....rR....'], { r: '#e8564a', R: '#b5383a', b: '#5fa8e0', B: '#3f78b0', w: '#fff3c4' }),
  });
  const HATS = {
    beanie: grid(['.....ww.....', '....wwwW....', '...rrrrrR...', '.rrrrrrrrRR.', '.rcrrcrrcrR.', '.ccccccccCC.', '.cCcCcCcCCC.'], { w: '#fffdf4', W: '#dcd3bd', r: '#4d86c4', R: '#35649c', c: '#f6ecd0', C: '#d9c69a' }),
    party: grid(['....y....', '...yYy...', '....p....', '...pb....', '...bbP...', '..ppbbB..', '..bbppP..', '.ppbbbpB.', '.bbbpppP.', '.ppppbbbB'], { y: '#ffe08a', Y: '#fffdf4', p: '#ee6a9a', P: '#c24676', b: '#7fd0e8', B: '#4c9fc0' }),
    straw: grid(['......ssssss......', '.....sSsssssd.....', '.....ssssssdd.....', '.....rrrrrrrR.....', 'sSSsssssssssssssdd', '..dddddddddddddd..'], { s: '#f0cd7c', S: '#ffe8ac', d: '#c99a48', r: '#d8433d', R: '#a82f34' }),
    crown: grid(['.y....y....y.', 'yYy..yYy..yYo', '.yYy.yYy.yyo.', '.yyyyyyyyyoo.', '.yrYybYyryoo.', '.yyyyyyyyooo.'], { y: '#f3c24a', Y: '#ffe89a', o: '#c98a2a', r: '#e0443f', b: '#4d9fe0' }),
    helmet: grid(['....yyyyyy....', '..yyYYyyyyoo..', '.yyYyccccyyoo.', '.yyycwwwwcyoo.', '.yyycwwwwcyoo.', '.yyyyccccyooo.', 'yYYyyyyyyyyooo'], { y: '#f5bd3c', Y: '#ffe28c', o: '#c98a26', c: '#8a8f96', w: '#fffbd8' }),
    chef: grid(['...www..www...', '.wwwwwwwwwwgg.', 'wwwwwwwwwwwwgg', 'wwwwwwwwwwwwgg', '.wwgwwwgwwwgg.', '..wwgwwwgwgg..', '..wwwwwwwwgg..', '..wwwwwwwwgg..', '..gggggggggG..'], { w: '#fffdf8', g: '#d6d6cc', G: '#b9b9ae' }),
    dolphin: grid(['......BB......','....bbbB......','..llbbbbbbb...','.lbbbbbbbbbbb.','.bkbbbbbbbbbbb','bbbbwwwbbb.bbb','.wwwwwwww...BB','..yyyyyyyyyy..','.yyYYyyyyyyoo.','oooooooooooooo'], { b: '#4fa3dc', l: '#a5dcf7', B: '#2f78b4', w: '#f4fbff', k: '#1f2f45', y: '#f5c945', Y: '#ffeaa0', o: '#d6952e' }),
    lotus: grid(['......w......', '.....wpw.....', '..w..ppp..w..', '.wpwwppPwwpw.', '.ppPpppPpppP.', 'wwpPppyypPpww', 'pppPpyyyyPpPP', '.dPPppppPPPd.', '..ggggggggg..'], { w: '#ffe3ee', p: '#ffa9c8', P: '#ee7fa8', d: '#c9527f', y: '#ffd24a', g: '#5fa83c' }),
    forest: grid(['..........rr..', '.........rrR..', '....gggg.rR...', '...lggggrRG...', '..lgggggggGG..', '..bbbbbbbbbB..', 'llgggggggggGGG', '.GGGGGGGGGGGG.'], { g: '#5a9142', l: '#86bd58', G: '#3d6c30', b: '#8a5a35', B: '#6d4327', r: '#e0564a', R: '#b03a3c' }),
  };
  for (const n in HATPICS) HATS[n] = grid(HATPICS[n].g, HATPICS[n].c);
  // what he wears round his neck: four steps from light to dark, and what hangs from it
  const NECK = {
    red: { c: ['#f56a58', '#e0443f', '#b72d37', '#7e2430'] }, blue: { c: ['#7fbdf0', '#3f8bd6', '#2a66a8', '#1d4678'] }, green: { c: ['#a5d860', '#67a83c', '#457c2c', '#2d551f'] }, pink: { c: ['#ffb0cc', '#f07aa6', '#c4527e', '#8c3558'] }, gold: { c: ['#ffeaa0', '#f3c24a', '#c98a2a', '#8f5c1a'], tag: 1 }, silver: { c: ['#ffffff', '#c9d2d8', '#8b979f', '#59636b'], chain: 1 }, goldchain: { c: ['#fff0a8', '#f3c24a', '#c98a2a', '#8f5c1a'], chain: 1 }, bling: { c: ['#fff0a8', '#f3c24a', '#c98a2a', '#8f5c1a'], chain: 2 },
    spots: { c: ['#f56a58', '#e0443f', '#b72d37', '#7e2430'], cloth: '#fffdf2' }, stars: { c: ['#6fa4e0', '#3a6fb8', '#28508a', '#1a3660'], cloth: '#ffe08a' }, bugs: { c: ['#a5d860', '#67a83c', '#457c2c', '#2d551f'], cloth: '#3a2a4a' }, bow: { c: ['#8a6ac0', '#6a4aa0', '#4d347a', '#352456'], bow: 1 },
    purple: { c: ['#c4a5ea', '#8f6ac8', '#6a4aa0', '#452f70'] }, orange: { c: ['#ffc07a', '#f08a34', '#c4621e', '#863f12'] }, redbow: { c: ['#f56a58', '#e0443f', '#b72d37', '#7e2430'], bow: 1 }, pearl: { c: ['#ffffff', '#f2ece0', '#d3c8ba', '#a4978a'], chain: 1 }, rainbow: { c: ['#ef5a4c', '#f6c443', '#4fae5a', '#3f7fd0'], many: ['#ef5a4c', '#f6a03c', '#f6d443', '#4fae5a', '#3f8fd8', '#8f6ac8'] },
    pumpkin: { c: ['#ffb060', '#ee8428', '#c0601a', '#843c10'], cloth: '#33293a' }, snow: { c: ['#cfeaf8', '#7fc0e4', '#4f90bd', '#2f6188'], cloth: '#ffffff' },
  };
  const neckIcon = k => { const q = NECK[k], c = q.c, P = { l: c[0], c: c[1], d: c[2], w: q.cloth || c[1], g: '#ffe08a', G: '#c98a2a' }; return grid(q.cloth ? ['lccccccccccccd', 'cccccccccccccd', '.ccwcccwcccwd.', '..cccccccccd..', '...cwcccwcd...', '....cccccd....', '.....cwcd.....', '......cd......'] : q.bow ? ['ll........dd.', 'lccl....cccd.', 'lcccclccccdd.', 'cccccdccccdd.', 'lccccdcccddd.', 'lcc.....ccdd.', 'cc........dd.'] : q.chain ? ['..lc.lc.lc...', '.c........d..', 'lc........dd.', 'c..........d.', 'lc........dd.', '.d........d..', '..lc.lc.dd...', ...(q.chain > 1 ? ['....lccd.....', '...lcccdd....', '...ccccdd....', '....cddd.....'] : [])] : ['..lllccccdd..', '.lc.......dd.', 'lc.........dd', 'lcc.......cdd', '.lcccccccddd.', '..lcccccddd..', '.....gg......', '.....gG......'], P); };

  /* ---------- Max with what he wears ---------- */
  const RED = { '245,106,88': 0, '224,68,63': 1, '183,45,55': 2, '126,36,48': 3 }, HEAD = /^(stand|walk1|walk2|sit|wee1|wee2|squat|lift|jump|thirsty|hungry|sock|sock1|sock2|beg)-/;
  // clothes (round 20): the squares of his body behind the collar, down to where the legs begin, in cloth. Four steps from light to dark, a hem, and a pattern
  const COAT_ = {
    red: { c: ['#f2705f', '#d9443f', '#b0323a', '#7e2430'], hem: '#f6ecd0' }, stripe: { c: ['#7fb2e6', '#4a82c4', '#345f98', '#243f6b'], hem: '#f6ecd0', p: (x, y) => y % 4 < 2 ? '#f6ecd0' : 0 },
    rain: { c: ['#ffe27a', '#f7c838', '#d69c24', '#9c6c18'], hem: '#fff3c4' }, bee: { c: ['#ffd85c', '#f2b92e', '#cc9020', '#8f6114'], hem: '#33293a', p: (x, y, u) => u % 6 < 2 ? '#3c3044' : 0 },
    pumpkin: { c: ['#ffa94e', '#ec7f26', '#bd5b1a', '#843c10'], hem: '#5f8a3a', p: (x, y, u) => u % 5 === 0 ? '#c4621e' : 0 }, xmas: { c: ['#6fb066', '#3f8a4a', '#2c6a3a', '#1f4a2c'], hem: '#d8433d', p: (x, y) => y % 5 === 1 && x % 3 === 0 ? '#fffdf4' : y % 5 === 3 && x % 3 === 1 ? '#e8564a' : 0 },
    stars: { c: ['#6a7fd0', '#4557a8', '#33407f', '#232c58'], hem: '#ffd86a', p: (x, y) => (x * 3 + y * 5) % 11 === 0 ? '#ffe28a' : 0 },
  };
  for (const k in DISGUISE.D) { const o = DISGUISE.D[k]; COAT_['z-' + k] = { ...o, z: k, top: o.top && grid(...o.top), topB: o.top && grid(o.top[0].map(r => o.face ? r.replace(new RegExp('[' + o.face[1] + ']', 'g'), o.face[0]) : r), o.top[1]), back: o.back && grid(...o.back) }; }
  // how high his eyes are in this drawing, and where: the only near-black squares high up. The mixed breed has the Rottweiler's drawing in lighter colours, so his are looked up there
  const eyes_ = {}; function eyesOf(pre, p) {
    const key = pre + p; if (key in eyes_) return eyes_[key]; const raw = read((pre === 'e-' ? 'd-' : pre) + p), view = p.split('-')[1], deep_ = /^(bow|eat|sleep)/.test(p) ? 34 : 16, dark = y => { const L = []; for (let x = 0; x < raw.w; x++) { const v = raw.d[y * raw.w + x]; if (v && v[0] + v[1] + v[2] < 75) L.push(x); } return L; }, few = view === 'side' ? 1 : 2;
    let y = 0; while (y < deep_ && y < raw.h - 1 && dark(y).length < few) y++; if (y >= deep_ || y >= raw.h - 1) return eyes_[key] = null; const L = view === 'side' ? dark(y) : [...dark(y), ...dark(y + 1)]; return eyes_[key] = { y, a: Math.min(...L), b: Math.max(...L) };
  }
  // where his skull begins: the first row that is wide without a hole in it, so not the tips of two ears
  function crown(q, lim = 99) { for (let y = 0; y < 9; y++) { let best = null, a = -1; for (let x = 0; x <= q.w; x++) { const on = x < q.w && x < lim && q.d[y * q.w + x]; if (on && a < 0) a = x; if (!on && a >= 0) { if (x - a > 5 && (!best || x - a > best[1] - best[0])) best = [a, x]; a = -1; } } if (best && best[1] - best[0] < 24) return { y, a: best[0], b: best[1] - 1 }; } return null; }
  // the hood: his whole head in the colours of the costume, only his face looks out
  function hood(q, view, pre, p, low, x0, x1, B) {
    const c = B.c.map(C), E = eyesOf(pre, p), side = view === 'side', T = crown(q, side || view === 'back3' || view === 'front3' ? x1 + 7 : 99); if (!T) return; const back = /^back/.test(view), mid = E ? (E.a + E.b) / 2 : (T.a + T.b) / 2, half = E ? Math.max(4, (E.b - E.a) / 2 + 2.6) : 5, ey = E ? E.y : T.y + 6;
    for (let y = 0; y <= low; y++) for (let x = 0; x < q.w; x++) { const v = q.d[y * q.w + x]; if (!v || !back && (side || view === 'front3') && x > x1 + 5) continue; if (view === 'back3' && x > x1 + 5) continue;
      if (!back && y >= ey - 1 && (side ? x < E?.a + 4 : Math.abs(x - mid) <= half + (y > ey + 3 ? 1 : 0))) continue; const l = v[0] * .3 + v[1] * .59 + v[2] * .11, k = y <= T.y + 1 ? 0 : y > low - 2 ? 2 : 1, z = l < 40 ? 2 : k; q.d[y * q.w + x] = c[Math.min(3, z)]; }
  }
  // when he bows, eats or sleeps his head is low: all of him in the costume except his face and his paws. Gives back where a hat goes
  function cover(q, view, pre, p, use, B) {
    const c = B && B.c.map(C), E = /^back/.test(view) ? null : eyesOf(pre, p), xs = use.map(a => a[0]), x1 = xs.length ? Math.max(...xs) : -1, fb = view === 'front' || view === 'back', floor = Math.round(q.h * (/^sleep/.test(p) ? 1 : .74)), top = {};
    if (B) for (let y = 0; y < floor; y++) for (let x = 0; x < q.w; x++) { const v = q.d[y * q.w + x]; if (!v) continue; const l = v[0] * .3 + v[1] * .59 + v[2] * .11; if (top[x] === undefined) top[x] = y; const up = y - top[x];
      if (E && (fb ? y >= E.y - 1 : y >= E.y - 1 && x < (view === 'side' ? E.a + 4 : E.b + 4)) || !E && !/^back/.test(view) && !(x > x1 && x1 >= 0) && !(B.z && view === 'front' && y < q.h * .6) || /^sleep/.test(p) && !B.z && !(x > x1 && x1 >= 0)) continue; if (use.some(a => a[0] === x && a[1] === y)) continue;
      const P = x > x1 || fb ? B.p?.(x, y, x + 30) : 0; q.d[y * q.w + x] = P ? C(P) : c[l < 40 || up > 14 ? 2 : up < 1 ? 0 : 1]; }
    return E && (B?.z || !/^sleep/.test(p)) ? { x: fb ? (E.a + E.b) / 2 : view === 'side' ? E.a + 4 : (E.a + E.b) / 2 + 2, y: E.y - 1 } : null;
  }
  // what sticks out: wool or spikes on the edge, and the thing on his back. The picture grows to make room
  function onBack(q, view, low, x0, x1, B, P_) {
    const far = (() => { let m = 0; for (let y = low; y < Math.min(q.h, low + 12); y++) for (let x = 0; x < q.w; x++) if (q.d[y * q.w + x]) m = Math.max(m, x); return m; })(), up = 12, pad = 8, w = q.w + pad * 2, o = pic(w, q.h + up, (x, y) => { const i = x - pad, j = y - up; return i >= 0 && i < q.w && j >= 0 ? q.d[j * q.w + i] : null; }), at = (x, y) => x >= 0 && x < w && y >= 0 && y < o.h ? o.d[y * w + x] : null, set = (x, y, v, over) => { if (x >= 0 && x < w && y >= 0 && y < o.h && v && (over || !o.d[y * w + x])) o.d[y * w + x] = v; };
    const c = B.c.map(C), fb = view === 'front' || view === 'back', X0 = x0 + pad, X1 = x1 + pad, F = far + pad, L = low + up, coat = new Set(P_.map(([x, y]) => (y + up) * w + x + pad)), is = (x, y) => coat.has(y * w + x);
    if (B.puff || B.spike) for (const n of coat) { const x = n % w, y = n / w | 0; for (const [i, j] of [[0, -1], [-1, 0], [1, 0], [0, 1]]) if (!at(x + i, y + j)) { const s = (x * 3 + y * 5) % 4, len = B.spike ? j < 0 || i > 0 ? s % 2 ? 0 : 2 : 0 : j > 0 ? s ? 1 : 0 : s === 0 ? 0 : s === 2 ? B.puff : 1; for (let k = 1; k <= len; k++) set(x + i * k + (B.spike && j < 0 ? k - 1 : 0), y + j * k, B.spike ? C(k > 1 ? '#f0dcb4' : '#5a402a') : j > 0 ? c[2] : k > 1 ? c[0] : c[1]); } }
    if (B.belly && !/^back/.test(view)) { const b = C(B.belly), m = view === 'side' ? X0 + 1 : view === 'front3' ? (X0 + X1) / 2 - 1 : (X0 + X1) / 2, r = view === 'side' ? 2.5 : 4.5; for (const n of coat) { const x = n % w, y = n / w | 0; if (Math.abs(x - m) < r - Math.max(0, L + 2 - y) && y > L) o.d[n] = b; } }
    const G = B.back; if (G) { const bk = B.bk ?? .5, tail = bk > .9; if (view === 'front') { const x = Math.round((X0 + X1) / 2 + (tail ? 6 : -G.w / 2 + .5)), y = tail ? L - 1 : L - G.h - (G.h < 8 ? 9 : 4); for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) set(x + i, y + j, G.d[j * G.w + i], 0); }
      else { const x = view === 'back' ? Math.round((X0 + X1) / 2 - G.w / 2 + .5) : tail ? F - Math.round(G.w * .45) - (view === 'side' ? 2 : 4) : Math.round(X1 + (F - X1) * bk - G.w * (view === 'side' ? .42 : .55)); let y = L + 1; if (view !== 'back') { const m = tail ? F - 4 : Math.round(x + G.w / 2); y = 0; while (y < o.h && !is(m, y) && !(tail && at(m, y))) y++; if (y >= o.h) y = L; y += tail ? -G.h + 4 : -G.h + (G.h > 8 ? 5 : 2); } for (let j = 0; j < G.h; j++) for (let i = 0; i < G.w; i++) set(x + i, y + j, G.d[j * G.w + i], 1); } }
    let top = 0; while (top < up && !o.d.slice(top * w, (top + 1) * w).some(Boolean)) top++; let side_ = pad; for (; side_ > 0; side_--) { let hit = false; for (let y = 0; y < o.h && !hit; y++) if (o.d[y * w + pad - side_] || o.d[y * w + w - 1 - (pad - side_)]) hit = true; if (hit) break; }
    const cut = pad - side_, n = pic(w - cut * 2, o.h - top, (x, y) => o.d[(y + top) * w + x + cut]); n.pad = side_; n.up = up - top; return n;
  }
  function clothe(q, view, use, low, B) {
    const c = B.c.map(C), xs = use.map(a => a[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), on = (x, y) => x >= 0 && x < q.w && y >= 0 && y < q.h && q.d[y * q.w + x], runs = y => { let n = 0; for (let x = 0; x < q.w; x++) if (on(x, y) && !on(x - 1, y)) n++; return n; }; let bot = low + Math.max(2, Math.round((q.h - low) * .42)); while (bot < q.h - 1 && runs(bot) < 2) bot++; bot = Math.min(bot, low + Math.round((q.h - low) * .62)); let far = x1; for (let y = low; y < bot; y++) for (let x = 0; x < q.w; x++) if (on(x, y)) far = Math.max(far, x);
    const end = view === 'front' || view === 'back' ? far : x1 + Math.round((far - x1) * .68), at = [], lowAt = x => Math.max(...use.filter(a => Math.abs(a[0] - x) < 2).map(a => a[1]), 0); let a = 255, b = 0;
    const end0 = end; for (let x = x0 - 3; x <= (B.z ? far : end0); x++) { const from = x > x1 + 1 && view !== 'front' && view !== 'back' ? Math.max(0, Math.min(...use.map(a => a[1])) - 1) : Math.max(lowAt(x) || low, x < x0 ? low : 0) + 1; for (let y = from; y < bot; y++) if (on(x, y)) { const v = q.d[y * q.w + x], l = v[0] * .3 + v[1] * .59 + v[2] * .11; a = Math.min(a, l); b = Math.max(b, l); at.push([x, y, l]); } }
    const top = {}, end_ = {}; for (const [x, y] of at) { top[x] = Math.min(top[x] ?? 99, y); end_[x] = Math.max(end_[x] ?? 0, y); } for (const [x, y, l] of at) { const t = (l - a) / Math.max(24, b - a), up = y - top[x], h = end_[x] - top[x], s = up < 1 ? 0 : up > h * .72 ? 2 : 1, hem = y === end_[x] || !B.z && view !== 'front' && view !== 'back' && x === end, P_ = B.p?.(x, y, x - x0 + 30), k = hem ? C(B.hem) : P_ ? C(P_) : c[Math.min(3, s + (t < .12 && !up ? 1 : 0))]; q.d[y * q.w + x] = s === 2 && (hem || P_) ? [Math.round(k[0] * .84), Math.round(k[1] * .84), Math.round(k[2] * .86), 255] : k; } return at;
  }
  // how deep a hat goes. Bands with ears on them go deepest: the band lies on his head
  const DEEP = { party: 3, beanie: 4, crown: 3, bunny: 5, antlers: 4, flowers: 6, straw: 3, dolphin: 3, lotus: 3 };
  const bodyIcon = k => { const B = COAT_[k]; if (B.top && k.startsWith('z-')) { const q = B.top, w = q.w + 2, h = q.h + 2, has = (x, y) => x >= 0 && y >= 0 && x < q.w && y < q.h && q.d[y * q.w + x]; return pic(w, h, (x, y) => has(x - 1, y - 1) || (has(x - 2, y - 1) || has(x, y - 1) || has(x - 1, y - 2) || has(x - 1, y) ? C(B.c[2]) : null)); } if (B.top) return B.top; const c = B.c.map(C), S_ = ['...hhhhh....', '..cccccccc..', '.ccccccccccc', 'cccccccccccc', 'cccccccccccd', 'cccccccccccd', '.cccccccccdd', '.ccddddddcdd', '.cc......cc.', '.hh......hh.']; return pic(12, 10, (x, y) => { const s = S_[y][x]; if (!s || s === '.') return null; if (s === 'h') return C(B.hem); const p = B.p?.(x, y, x); return p ? C(p) : c[s === 'd' ? 2 : y < 3 ? 0 : 1]; }); };
  // long ears hide the collar: there a coat begins behind the ear, at this square
  const EAR = { 'bg-side': [14, 11], 'po-side': [14, 15], 'cs-side': [14, 10], 'ds-side': [15, 8], 'bh-front3': [15, 17], 'ds-back3': [13, 8] }, LEGS = { 'ds-': 4, 'nf-': 5, 'cs-': 5, 'cn-': 4, 'pu-': 5, 'sz-': 4, 'mp-': 4 };
  const hid_ = {}; function hidden(pre, p) { const view = p.split('-')[1], key = pre + view, E = eyesOf(pre, p); if (!E) return null; if (!(key in hid_)) { const q = read(pre + 'stand-' + view), L = [], e = eyesOf(pre, 'stand-' + view); q.d.forEach((v, i) => { if (v && RED[v[0] + ',' + v[1] + ',' + v[2]] !== undefined) L.push([i % q.w, i / q.w | 0]); }); hid_[key] = L.length > 5 && e ? L.map(([x, y]) => [x - e.a, y - e.y]) : null; } return hid_[key]?.map(([x, y]) => [x + E.a, y + E.y, 1]) || null; }
  function worn(pre, p, neck, hat, c_, face, body) {
    let q = in_(pre + p, c_), Z = null; const N = Craft.wear('neck', NECK[neck] ? neck : 'red', NECK[neck] || NECK.red), c = N.c.map(C), at = []; q.d.forEach((v, i) => { const s = v && RED[v[0] + ',' + v[1] + ',' + v[2]]; if (s !== undefined && s !== null) at.push([i % q.w, i / q.w | 0, s, i]); });
    let use = at; const rows = {}; at.forEach(a => { rows[a[1]] = (rows[a[1]] || 0) + 1; }); const cy = Number(Object.keys(rows).sort((a, b) => rows[b] - rows[a])[0]); if (/^sock/.test(p)) use = at.filter(a => Math.abs(a[1] - cy) < 2); use.forEach(a => { q.d[a[3]] = c[a[2]]; });
    const view = p.split('-')[1], up = HEAD.test(p), set = (x, y, v) => { x = Math.round(x); if (x >= 0 && x < q.w && y >= 0 && y < q.h && q.d[y * q.w + x]) q.d[y * q.w + x] = v; };
    const ear = use.length < 6 && use.length && EAR[pre + view], enough = use.length > 5 || !!ear; if (up && enough) {
      const xs = use.map(a => a[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), low = Math.max(...use.filter(a => rows[a[1]] > 3).map(a => a[1])), back = /^back/.test(view), mid = view === 'side' ? x0 + 3 : view === 'front3' ? (x0 + x1) / 2 - 1 : (x0 + x1) / 2;
      if (COAT_[body]) { const B_ = Craft.wear('body', body, COAT_[body]), low_ = Number.isFinite(low) ? low : Math.max(...use.map(a => a[1])), P_ = clothe(q, view, ear ? [...use, ear] : use, low_, B_); if (B_.z) { hood(q, view, pre, p, low_, x0, x1, B_); Z = [B_, low_, x0, x1, P_]; } }
      if (N.many) use.forEach(a => { q.d[a[3]] = C(N.many[(a[0] >> 1) % N.many.length]); });
      if (N.cloth && !back) { const n = view === 'side' ? 6 : Math.min(7, Math.floor((x1 - x0) / 2)); for (let j = 0; j < n; j++) for (let i = -(n - j); i <= n - j; i++) { const dot = (Math.round(i) + 40 + j * 2) % 4 === 0 && j % 2 === 1; set(mid + i, low + 1 + j, dot ? C(N.cloth) : c[i > (n - j) * .5 ? 2 : j ? 1 : 0]); } }
      if (N.cloth && back) { for (const i of [-2, -1, 0, 1, 2]) set(mid + i, low + 1, c[i > 0 ? 2 : 1]); for (const i of [-2, 2]) set(mid + i, low + 2, c[2]); }
      if (N.bow && !back) for (const [j, s] of ['ll...dd', 'lccldcd', 'lccldcd', 'll...dd'].entries()) [...s].forEach((e, i) => e !== '.' && set(mid - 3 + i, low + j - 0, c[{ l: 0, c: 1, d: 2 }[e]]));
      if (N.chain) { use.forEach(a => { const o = (a[0] + a[1]) % 3; q.d[a[3]] = o === 0 ? c[0] : o === 1 ? c[1] : c[2]; }); const n = view === 'side' ? 4 : Math.min(6, Math.floor((x1 - x0) / 2)), deep_ = N.chain > 1 ? 5 : 4; if (!back) for (let i = -n; i <= n; i++) { const y = low + Math.round(deep_ * (1 - (i / n) ** 2) ** .5); set(mid + i, y, c[(i + 20) % 2 ? 0 : 1]); if (N.chain > 1) set(mid + i, y - 1, c[(i + 20) % 2 ? 2 : 1]); } if (N.chain > 1 && !back) for (const [j, s] of ['.lcc.', 'lcccd', 'lcCcd', 'cccdd', '.cdd.'].entries()) [...s].forEach((e, i) => e !== '.' && set(mid - 2 + i, low + 5 + j, e === 'C' ? C('#e0443f') : c[{ l: 0, c: 1, d: 2 }[e]])); }
      if (N.tag && !back) { set(mid, low + 1, C('#fffbd8')); set(mid + 1, low + 1, c[1]); set(mid, low + 2, c[1]); set(mid + 1, low + 2, c[2]); }
    }
    if (up && !enough && COAT_[body]?.z && !/^back/.test(view)) { const H = hidden(pre, p); if (H) { const B_ = Craft.wear('body', body, COAT_[body]), xs = H.map(a => a[0]), x0 = Math.min(...xs), x1 = Math.max(...xs), low = Math.min(q.h - 6, Math.max(...H.map(a => a[1]))), P_ = clothe(q, view, H, low, B_); hood(q, view, pre, p, low, x0, x1, B_); Z = [B_, low, x0, x1, P_]; } }
    // glasses: from the front both glasses, from the side one glass and the bit that goes to his ear. Not from behind
    if (up && FACE[face] && (enough || EAR[pre + 'side'] && use.length || EAR[pre + 'front3'] && use.length) && !/^back/.test(view)) {
      // his eyes are the only near-black squares high up in the plain drawing. The mixed breed has the Rottweiler's drawing in lighter colours, so his eyes are looked up there
      const F = Craft.wear('face', face, FACE[face]), g = grid(F.f, F.c), raw = read((pre === 'e-' ? 'd-' : pre) + p), dark = y => { const L = []; for (let x = 0; x < raw.w; x++) { const v = raw.d[y * raw.w + x]; if (v && v[0] + v[1] + v[2] < 75) L.push(x); } return L; };
      let y0 = 0; const few = pre === 'cs-' && view === 'side' ? 1 : 2; while (y0 < 13 && dark(y0).length < few) y0++; const E = y0 < 13 ? view === 'side' ? dark(y0) : [...dark(y0), ...dark(y0 + 1)] : [], a = Math.min(...E), mid = (a + Math.max(...E) + 1) / 2;
      if (E.length && pre === 'mp-') for (const x of dark(y0)) { const v = q.d[(y0 - 1) * q.w + x]; if (v) for (const y of [y0, y0 + 1]) if (dark(y).includes(x)) set(x, y, v); }   // a puppy: his eyes go first, or a black square looks out beside the glass
      if (E.length && view === 'side') { for (let j = 0; j < g.h; j++) for (let i = 0; i < 6; i++) { const v = g.d[j * g.w + i]; if (v) set(a + i, y0 + j, v); } for (let i = 0; i < 5; i++) set(a + 5 + i, y0 + (F.f[0][0] === '.' ? 1 : 0), C(Object.values(F.c)[0])); }
      else if (E.length) for (let j = 0; j < g.h; j++) for (let i = 0; i < g.w; i++) { const v = g.d[j * g.w + i]; if (v) set(Math.round(mid - g.w / 2) + i, y0 + j, v); }
    }
    const T = up ? crown(q, !/^(front|back)$/.test(view) && use.length ? Math.max(...use.map(u => u[0])) + 7 : 99) : null, E_ = up && !/^back/.test(view) ? eyesOf(pre, p) : null, G = up && (HATS[hat] ? Craft.wear('hat', hat, HATS[hat]) : Z?.[0][/^back/.test(view) ? 'topB' : 'top']); let more = 0; if (T && /^front/.test(view) && E_) { const m = (E_.a + E_.b) / 2 + (view === 'front3' ? 1.5 : 0); T.a = T.b = m; } if (Z) { const h0 = q.h, pad0 = q.pad || 0; q = onBack(q, view, Z[1], Z[2], Z[3], Z[0], Z[4]); more = q.up; if (T) { T.a += q.pad; T.b += q.pad; } q.pad += pad0; }
    if (!up && /^(bow|eat|sleep)/.test(p) && !q.pad) { const B_ = COAT_[body]?.z ? Craft.wear('body', body, COAT_[body]) : null, H_ = HATS[hat] ? Craft.wear('hat', hat, HATS[hat]) : B_?.top; if (B_ || H_) { const at_ = cover(q, view, pre, p, use, B_); if (at_ && H_) { const y0 = at_.y - H_.h + 1, over = Math.max(0, -y0), i0 = Math.round(at_.x - H_.w / 2 + .5), pad = Math.max(0, -i0, i0 + H_.w - q.w), w = q.w + pad * 2, f_ = view !== 'front', o = pic(w, q.h + over, (x, y) => { const i = x - pad - i0, j = y - over - y0, v = i >= 0 && i < H_.w && j >= 0 && j < H_.h && H_.d[j * H_.w + (f_ ? H_.w - 1 - i : i)]; return v || (x >= pad && x < pad + q.w && y >= over ? q.d[(y - over) * q.w + x - pad] : null); }); return Object.assign(o, { pad }); } } }
    if (!G || !T) return q; const a = T.a, b = T.b, deep = Math.max(2, Math.min(HATS[hat] ? DEEP[hat] || 4 : 5, E_ ? E_.y - T.y : 9)), row = T.y + more;
    // the hat sits over the top of his head, down to just above his eyes. The picture grows upwards, and sideways when the hat is wider
    const flip = /^(front3|side|back3)$/.test(view), left = Math.round((a + b) / 2 - G.w / 2), pad = Math.max(0, -left, left + G.w - q.w), over = Math.max(0, G.h - deep - row), w = q.w + pad * 2, o = pic(w, q.h + over, (x, y) => { const g = y - (row + over + deep - G.h), i = x - pad - left; const v = g >= 0 && g < G.h && i >= 0 && i < G.w && G.d[g * G.w + (flip ? G.w - 1 - i : i)]; return v || (y >= over && x >= pad && x < pad + q.w ? q.d[(y - over) * q.w + x - pad] : null); }); o.pad = pad + (q.pad || 0); return o;
  }
  // draws every picture of him again, into the rows kept free for it. Gives back the colours of the whole sheet
  // a picture of a dog in one of his colours (dogs.js)
  const in_ = (n, c_, top) => { const q = read(n); return c_?.paint ? c_.paint(q, MID[n] ?? q.w / 2, top) : q; }, faces = {};
  // his head down to the collar
  function head(b, c_) { if (!px) return null; return faces[b.id + c_.id] ||= (() => { const q = in_(b.pre + 'stand-front', c_), red = y => { let n = 0; for (let x = 0; x < q.w; x++) if (q.d[y * q.w + x] && RED[q.d[y * q.w + x].slice(0, 3)] !== undefined) n++; return n > 4; }; let h = 0; while (h < q.h && !red(h)) h++; h = Math.min(h + 1, 15); const at = []; for (let i = 0; i < h * q.w; i++) if (q.d[i]) at.push(i % q.w); const a = Math.min(...at), w = Math.max(...at) - a + 1, o = document.createElement('canvas'); o.width = w; o.height = h; const g = o.getContext('2d'), m = g.createImageData(w, h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = q.d[y * q.w + x + a]; if (c) m.data.set(c, (y * w + x) * 4); } g.putImageData(m, 0, 0); return o; })(); }
  const lean = (p, k, low, split, LEG = 7) => { const off = Math.ceil(Math.max(0, k) * LEG), w = p.w + off * 2, cut = p.h - LEG, d = Array(w * p.h).fill(null), set = (x, y, v) => { if (v && x >= 0 && x < w) d[y * w + x] = v; }; for (let j = LEG - 1; j >= 0; j--) for (let i = 0; i < p.w; i++) set(i + off + (i < split ? -1 : 1) * Math.round(j * k), cut + Math.round(j * low), p.d[(cut + j) * p.w + i]); for (let j = 0; j < cut; j++) for (let i = 0; i < p.w; i++) set(i + off, j, p.d[j * p.w + i]); return { w, h: p.h, d, off }; };
  const worn_ = new Set(); // names dress() made itself. The house walls are called w-red, w-green, w-gold: never take those
  function dress(pre, neck, hat, c_, face, m, body) {
    px.fill(0, free * W * 4); stamp(portrait(pre, c_)[1], ...R.portrait); const L = [], tops = []; for (const n of worn_) { delete R[n]; delete MID[n]; } worn_.clear();
    for (const n of Object.keys(R)) if (n.startsWith(pre)) { const p = n.slice(pre.length), q = worn(pre, p, neck, hat, c_, face, body); L.push(['w-' + p, q]); worn_.add('w-' + p); if (MID[n] !== undefined || q.pad) MID['w-' + p] = (MID[n] ?? R[n][2] / 2) + (q.pad || 0); } else if (n.startsWith('a-' + pre)) { const to = 'a-w-' + n.slice(2 + pre.length); worn_.add(to); if (c_?.paint || PUPS[n]) tops.push([to, String(R[n]), n]); else R[to] = R[n]; }
    // round 32. run1: legs stretched out, run2: legs drawn in under him
    for (const [v, k, at] of [['side', 1.45, 3], ['front3', .55, 3], ['back3', .6, 0]]) { const s = L.find(q => q[0] === 'w-stand-' + v); if (!s || s[1].glow) continue; const mid = MID[s[0]] ?? s[1].w / 2, split = Math.round(mid + at); for (const [n, a, low] of [['run1', k, .72], ['run2', -k * .7, .78]]) { const q = lean(s[1], a * 7 / (LEGS[pre] || 7), low, split, LEGS[pre] || 7), to = `w-${n}-${v}`; L.push([to, q]); worn_.add(to); MID[to] = mid + q.off; } }
    // round 41. his head with goggles and a snorkel: the tube goes up behind his ear
    for (const v of ['front', 'front3', 'side', 'back3', 'back']) { const n = pre + 'stand-' + v; if (!R[n]) continue; const q = worn(pre, 'stand-' + v, neck, '', c_, 'snork', body); if (q.glow) continue; const up_ = 7, O_ = C('#c6ee3a').join(), X_ = []; for (let i = 0; i < q.d.length; i++) if (q.d[i] && String(q.d[i]) === O_) X_.push([i % q.w, i / q.w | 0]); let a, y; if (X_.length) { a = Math.max(...X_.map(p => p[0])) + (v === 'side' ? 0 : 1); y = Math.max(...X_.map(p => p[1])) + 3; } else { const H_ = []; for (let i = 0; i < q.w * 9; i++) if (q.d[i]) H_.push(i % q.w); a = Math.max(...H_) - 1; y = 9; } const w = Math.max(q.w, a + 3), o = pic(w, q.h + up_, (x, j) => { const k = j - up_; if (x === a || x === a + 1) { if (k >= -up_ + 1 && k <= y) return C(k < -up_ + 4 ? '#ff5a3c' : x === a ? '#fffdf4' : '#c9d6d8'); } if (k === y && x < a && x > a - 5 && v !== 'back' && v !== 'back3') return C('#fffdf4'); return k >= 0 && x < q.w ? q.d[k * q.w + x] : null; }), to = 'w-snork-' + v; o.pad = 0; L.push([to, o]); worn_.add(to); MID[to] = (MID[n] ?? R[n][2] / 2) + (q.pad || 0); }
    const same = []; window.Moves?.pics(body, { L: [...L], MID, C, pic, lean, leg: LEGS[pre] || 7, add: (n, q, mid) => { const to = 'w-' + n; L.push([to, q]); worn_.add(to); MID[to] = mid; }, same: (n, m) => same.push(['w-' + n, 'w-' + m]) });
    const one = {}; for (const [to, at, n] of tops) if (!one[at]) { one[at] = to; L.push([to, in_(n, c_, 1)]); }
    if (m) wearHair(m, L);
    window.Hang?.into(L, worn_, { pack, free, WEAR, in_ });   // the pictures on the walls
    window.Pup?.cut(L, MID, pre);
    { const had = new Set(); for (const e of L) { if (had.has(e[1])) e[1] = { ...e[1] }; had.add(e[1]); } }   // each name its own copy, or the first place stays empty
    if (pack(L, free) > WEAR) console.warn('no room for his clothes'); for (const [, q] of L) stamp(q, ...q.at); for (const [to, at] of tops) R[to] = R[one[at]]; for (const [to, n] of same) if (R[n]) { R[to] = [...R[n]]; MID[to] = MID[n]; worn_.add(to); } return px;
  }
  // his picture in a golden frame, for the wall
  function portrait(pre = 'd-', c_) { const w = 33, h = 37, m = in_(pre + 'sit-front3', c_); return ['portrait', pic(w, h, (x, y) => { const e = Math.min(x, y, w - 1 - x, h - 1 - y); if (e < 3) return GOLD(e === 0 ? (x < 2 || y < 2 ? 3 : 1) : e === 1 ? 2 : x > w / 2 ? 3 : 1); const i = x - 7, j = y - 6, c = i >= 0 && i < m.w && j >= 0 && j < m.h ? m.d[j * m.w + i] : null; return c || C(y > h - 11 ? '#6fa08a' : x + y < 26 ? '#bfe0d2' : '#a9d0c2'); })]; }

  /* ---------- hairstyles (round 18) ---------- */
  // A head with another cut: the heads that are drawn already are put on every body, and three cuts are made from the short one (buzz, curly, bun).
  // 'p-woman~short-side' and so on. Only the ones you wear go on the sheet (dress), so it stays small. Heads are lined up at the neck
  const STYLES = { short: 'Short', messy: 'Messy', buzz: 'Buzz cut', curly: 'Curly', long: 'Long', tail: 'Ponytail', bun: 'Bun', bunches: 'Bunches' }, OWN = { man: 'short', woman: 'long', teenboy: 'messy', teengirl: 'tail', boy: 'messy', girl: 'bunches' }, FROM = { short: 'man', messy: 'teenboy', long: 'woman', tail: 'teengirl', bunches: 'girl', buzz: 'man', curly: 'man', bun: 'man' };
  const styleOf = m => STYLES[m.style] ? m.style : OWN[m.who], bodyOf = m => { const s = styleOf(m); return s === OWN[m.who] ? m.who : m.who + '~' + s; };
  const NECK_ = { man: 16, woman: 17, teenboy: 15, teengirl: 17, boy: 12, girl: 12 }, styled_ = {};
  function styled(who, style, view) {     // view: front, side, back, w1-side ... seat-side
    const key = who + style + view; if (styled_[key]) return styled_[key]; const B_ = read(`p-${who}-${view}`), bm = Math.round(MID[`p-${who}-${view}`] ?? B_.w / 2), face = view.split('-').at(-1), kid = who === 'boy' || who === 'girl', from = kid && style === 'messy' ? 'boy' : FROM[style], h_ = from === 'boy' ? 'boy' : from, H_ = read(`p-${h_}-${face}`), hm = Math.round(MID[`p-${h_}-${face}`] ?? H_.w / 2);
    // a child's neck is shorter: a grown-up head loses the neck
    const nb = NECK_[who], small = h_ === 'girl' || h_ === 'boy', nh = kid && !small ? NECK_[h_] - 2 : NECK_[h_], up = Math.max(0, nh - nb) + 5, side = 6, w = B_.w + side * 2, h = B_.h + up, d = Array(w * h).fill(null), at = (q, x, y) => x >= 0 && x < q.w && y >= 0 && y < q.h ? q.d[y * q.w + x] : null, is = (c, s) => c && c[1] === 254 && c[0] === s, cx = bm + side;
    // the body, without its own head. Where its hair hung over the clothes, the other side of the body says what is under it
    for (let y = nb - 2; y < B_.h; y++) for (let x = 0; x < B_.w; x++) { let c = at(B_, x, y); if (who === 'teengirl' && face !== 'side' && y >= nb && y < nb + 12 && x > bm) { const m = at(B_, 2 * bm - x, y); c = is(m, 6) ? c : m; } if (is(c, 6)) { const m = face === 'side' ? null : at(B_, Math.round(2 * bm) - x - (B_.w % 2 ? 0 : 1), y); let n = m && !is(m, 6) ? m : null; if (!n && y >= nb) { const L = at(B_, x - 1, y), a = d[(y + up) * w + x + side - 1]; n = a && x < bm + (y - nb) * 1.4 + 4 ? a : L && !is(L, 6) ? L : null; } c = n; } if (y < nb && face !== 'side' && Math.abs(x - bm) < 3 && !is(c, 5)) c = [5, 254, x > bm ? 0 : 1, 255]; if (c && y < nb && !is(c, 5)) c = null; if (c && y < nb && Math.abs(x - bm) > 3) c = null; d[(y + up) * w + x + side] = c; }
    // the head: skin down to the neck, and all its hair, also what hangs down
    const put = (x, y, c) => { x += cx; y += nb + up; if (x >= 0 && x < w && y >= 0 && y < h) d[y * w + x] = c; }, slot = (s, v) => [s, 254, Math.max(0, Math.min(3, v)), 255], hair = (x, y) => is(at(H_, x + hm, y + nh), 6), drawn = style === 'curly' || style === 'buzz' || style === 'bun';
    if (style === 'bun') { const bx = face === 'side' ? 4 : 0, by = -nh - 1; for (let y = -4; y <= 3; y++) for (let x = -4; x <= 4; x++) if (x * x * .85 + y * y < 14) put(x + bx, by + y, slot(6, x + y < -2 ? 3 : x + y > 3 ? 0 : x + y > 1 ? 1 : 2)); }
    if (style === 'curly') { const ox = face === 'side' ? 2 : 0, oy = -nh + 5.5; for (let y = -10; y <= 9; y++) for (let x = -12; x <= 12; x++) { const a = Math.atan2(y, x), r = Math.hypot(x * .96, y * 1.12), R_ = 9.6 + Math.sin(a * 9) * .8; if (r > R_ || y > 7) continue; const b = Math.sin((x + ox) * 1.5 + Math.sin(y * 1.1)) + Math.sin(y * 1.7 + Math.sin(x)); put(x + ox, Math.round(oy + y), slot(6, (x + y < -6 ? 2.6 : x + y > 7 ? .6 : 1.7) + b * .55 + .3 | 0)); } }
    for (let y = -nh; y < H_.h - nh; y++) for (let x = -hm; x < H_.w - hm; x++) { const c = at(H_, x + hm, y + nh); if (!c) continue; const hr = is(c, 6); if (!hr && (y >= 0 || !(is(c, 5) || c[1] !== 254))) continue;
      if (style === 'buzz' && hr) { if (!hair(x, y - 1) && !at(H_, x + hm, y + nh - 1) || !at(H_, x + hm - 1, y + nh) || !at(H_, x + hm + 1, y + nh)) continue; put(x, y, slot(6, c[2] > 2 ? 2 : c[2] > 0 ? 1 : 0)); continue; }
      if (style === 'curly' && hr) { if (face === 'back') continue; if (y > -nh + 7) put(x, y, slot(6, c[2])); continue; } put(x, y, c); }
    // cut off what is empty at the sides and on top
    let x0 = w, x1 = 0, y0 = h; d.forEach((c, i) => { if (c) { const x = i % w; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, i / w | 0); } }); const q = pic(x1 - x0 + 1, h - y0, (x, y) => d[(y + y0) * w + x + x0]); q.mid = (MID[`p-${who}-${view}`] ?? B_.w / 2) + side - x0; q.up = up - y0; return styled_[key] = q;
  }
  const VIEWS = ['front', 'side', 'back', 'w1-side', 'w2-side', 'w1-front', 'w2-front', 'w1-back', 'w2-back', 'seat-side'];
  // the one who walks with him, with this cut: ten pictures
  function wearHair(m, L) { const b = bodyOf(m); if (b === m.who || !BODY[m.who]) return; for (const v of VIEWS) if (R[`p-${m.who}-${v}`]) { const q = styled(m.who, styleOf(m), v), n = `p-${b}-${v}`; L.push([n, q]); MID[n] = q.mid; worn_.add(n); } for (const q of TOPS.all(m.who, styleOf(m), b)) { L.push(q); worn_.add(q[0]); } }
  // a person as a small canvas, in their own colours. rows: only the head
  function portrait_(m, view = 'front', rows = 0) {
    const b = bodyOf(m), q = b === m.who ? read(`p-${b}-${view}`) : styled(m.who, styleOf(m), view), P = colours(m), h = rows ? Math.min(q.h, rows + (q.up || 0)) : q.h, o = document.createElement('canvas'); o.width = q.w; o.height = h; const g = o.getContext('2d'), im = g.createImageData(q.w, h);
    for (let j = 0; j < q.w * h; j++) { const c = q.d[j]; if (!c) continue; const L = c[1] === 254 && P[c[0]]; im.data.set([...(L ? rgb(L[Math.min(L.length - 1, c[2])]) : c.slice(0, 3)), 255], j * 4); } g.putImageData(im, 0, 0); return o;
  }
  const colours = m => ({ 5: PEOPLE.c.skin[m.skin], 6: PEOPLE.c.hair[m.hair], 7: PEOPLE.c.top[m.top], 8: PEOPLE.c.low[m.low], 9: PEOPLE.c.shoe.grey });

  /* ---------- running and falling, seen from behind (round 12) ---------- */
  // A person built from parts: the head and the body come from the standing picture, arms and legs are drawn for every step. So all six people run the same way, in their own colours.
  // top, hip: rows of the standing picture where the body and the legs begin. cx: the middle, sw: half the shoulders, hx: hip to leg, lw, aw: how thick legs and arms are. bare: shorts and short sleeves
  const BODY = { man: { top: 16, hip: 26, cx: 11, sw: 7, hx: 3.4, lw: 5.6, aw: 4 }, woman: { top: 17, hip: 26, cx: 10.5, sw: 6.4, hx: 3, lw: 5.2, aw: 3.8 }, teenboy: { top: 15, hip: 27, cx: 11, sw: 7, hx: 3.8, lw: 7, aw: 4 }, teengirl: { top: 17, hip: 27, cx: 10, sw: 6.2, hx: 3.4, lw: 6.4, aw: 3.6 }, boy: { top: 11, hip: 19, cx: 8, sw: 5, hx: 2.5, lw: 3.8, aw: 3, bare: 1 }, girl: { top: 13, hip: 19, cx: 11.5, sw: 4.4, hx: 2.3, lw: 4.2, aw: 2.8, bare: 2 } }, FW = 44;
  function puppet(who, f, style = OWN[who]) {
    const own = style === OWN[who], q0 = own ? read(`p-${who}-back`) : styled(who, style, 'back'), B0 = BODY[who], du = q0.up || 0, dl = own ? 0 : q0.mid - (MID[`p-${who}-back`] ?? 0), B = own ? B0 : { ...B0, top: B0.top + du, hip: B0.hip + du, cx: B0.cx + dl }, q = q0, up = f.up || 0, H_ = q.h + 14, gy = H_ - 2, cx = FW / 2, LEG = q.h - B.hip - 1, BOD = B.hip - B.top, hipY = f.sit ? gy - 4 : gy - LEG - up, topY = hipY - BOD, d = Array(FW * H_).fill(null), lean = f.lean || 0;
    const set = (x, y, s, v) => { x = Math.floor(x); y = Math.floor(y); if (x >= 0 && y >= 0 && x < FW && y < H_) d[y * FW + x] = [s, Math.max(0, Math.min(3, v))]; };
    // a round stroke with the light on its left. seam: a dark edge where it lies over the body, so an arm can be told from the back
    function limb(x0, y0, x1, y1, w0, w1, s, dark = 0, seam = 0) { const L = Math.hypot(x1 - x0, y1 - y0) || .01, m = Math.max(w0, w1) / 2 + 1; for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) { const X = x + .5, Y = y + .5, k = Math.max(0, Math.min(1, ((X - x0) * (x1 - x0) + (Y - y0) * (y1 - y0)) / (L * L))), r = (w0 + (w1 - w0) * k) / 2, a = X - x0 - (x1 - x0) * k, e = Math.hypot(a, Y - y0 - (y1 - y0) * k); if (e <= r) set(x, y, s, (a < -r * .45 ? 3 : a > r * .4 ? 1 : 2) - dark); else if (seam && e <= r + .9 && d[y * FW + x]) d[y * FW + x][1] = Math.max(0, d[y * FW + x][1] - 2); } }
    const shoe = (x, y, how, side) => { const w = B.lw > 4.5 ? 3 : 2; if (how === 'sole') { for (let j = -w; j <= (w > 2 ? w : 1); j++) for (let i = -w + 1; i < w; i++) if (w < 3 || !(Math.abs(j) === w && Math.abs(i) === w - 1)) set(x + i, y + j, 9, j < -w + 2 ? 3 : Math.abs(i) === w - 1 ? 1 : 2); } else for (let j = 0; j < 3; j++) for (let i = -w; i < w + (j ? 1 : 0); i++) set(x + i + (side < 0 && j ? -1 : 0), y - 2 + j, 9, j === 2 ? 1 : i > 0 ? 2 : 3); };
    const leg = l => { const s = l.side, x0 = cx + s * B.hx, y0 = hipY + 1, kx = x0 + l.k[0], ky = f.sit ? gy + l.k[1] : hipY + LEG * l.k[1], fx = x0 + l.f[0], fy = f.sit ? gy + l.f[1] : gy - LEG * l.f[1] - (l.air ? up : 0); limb(kx, ky, fx, fy - (l.how ? 0 : 2), B.lw * .92, B.lw * .8, B.bare === 1 ? 5 : 8, l.dark || 0); limb(x0, y0, kx, ky, B.lw * 1.08, B.lw, 8, l.dark || 0); shoe(fx, fy, l.how, s); };
    const arm = a => { const s = a.side, x0 = cx + lean + s * (B.sw - 1.4) + (f.twist || 0), y0 = topY + 2.4, u = BOD * .62, ex = x0 + a.e[0], ey = y0 + a.e[1] * u, x1 = x0 + a.h[0], y1 = y0 + a.h[1] * u, sm = !a.back; limb(ex, ey, x1, y1, B.aw * .9, B.aw * .75, B.bare ? 5 : 7, a.back ? 1 : 0, sm); limb(x0, y0, ex, ey, B.aw, B.aw, 7, a.back ? 1 : 0, sm); limb(x1, y1, x1 + (x1 - ex) * .08, y1 + (y1 - ey) * .16, B.aw * .85, B.aw * .7, 5, a.back ? 1 : 0); };
    f.arms.filter(a => a.back).forEach(arm); f.legs.filter(l => l.dark).forEach(leg); f.legs.filter(l => !l.dark && l.how !== 'sole').forEach(leg); limb(cx - B.hx, hipY + .5, cx + B.hx, hipY + .5, B.lw * .95, B.lw * .95, 8, 1); f.legs.filter(l => !l.dark && l.how === 'sole').forEach(leg);
    // the body, a bit sideways at the top when it leans or turns. Then the head: hair that hangs swings behind the step
    const SL = c => c && c[1] === 254 ? c : null, part = (y0, y1, ok, oy, dx, dy = () => [0, 0]) => { for (let y = y0; y < y1; y++) for (let x = -3; x < q.w + 3; x++) { const [a, b] = dy(x, y), X = Math.round(x - a), Y = Math.round(y - b), c = X >= 0 && X < q.w && Y >= 0 && Y < q.h && SL(q.d[Y * q.w + X]); if (c && ok(c, X, Y)) set(cx - B.cx + x + dx(y), oy + y, c[0], c[2]); } };
    part(B.top, B.hip + 1, (c, x) => (c[0] === 7 || c[0] === 8) && Math.abs(x + .5 - B.cx) < B.sw - 1.2, topY - B.top, y => Math.round((lean + (f.twist || 0)) * (1 - (y - B.top) / BOD)));
    const sw = f.sway || 0, hair = (x, y) => { y -= du; return style === 'tail' && x > B.cx + 1 ? [y > 5 ? sw * (y / 9) : 0, sw * .7] : style === 'bunches' && Math.abs(x + .5 - B.cx) > 5.6 ? [0, x < B.cx ? sw : -sw] : style === 'long' && y > 9 ? [sw * (y - 8) / 8, 0] : [0, 0]; };
    part(-2, B.top + 4, (c, x, y) => c[0] === 6 || c[0] === 5 && y < B.top + 1 && Math.abs(x + .5 - B.cx) < 6, topY - B.top + (f.nod || 0), () => Math.round(lean * 1.25 + (f.twist || 0) * .5), hair);
    f.arms.filter(a => !a.back).forEach(arm); return { w: FW, h: H_, d };
  }
  // one step of the run, p from 0 to 1. Each leg: on the ground, heel up behind, knee forward
  function stride(p) {
    const TAU = Math.PI * 2, legs = [], arms = []; for (const side of [-1, 1]) { const q = (p + (side > 0 ? .5 : 0)) % 1, a = Math.cos(TAU * (q - .85));
      if (q < .36) legs.push({ side, k: [side * .3, .5], f: [0, q > .27 ? .06 : 0] }); else if (q < .7) { const b = Math.sin(Math.PI * (q - .36) / .34); legs.push({ side, k: [side * .9 * b, .54 - .03 * b], f: [side * .7 * b, .02 + .53 * b], how: b > .3 ? 'sole' : 0, air: 1 }); } else { const f = Math.sin(Math.PI * (q - .7) / .3); legs.push({ side, k: [side * .4, .5 - .2 * f], f: [side * .2, .04 + .3 * f], dark: 1, air: 1 }); }
      arms.push(a > 0 ? { side, e: [side * (2.6 + a), 1 - .5 * a], h: [side * (1.8 + .6 * a), 1.75 - .35 * a] } : { side, back: 1, e: [side * 2.8, .95], h: [side * 2.4, .95 + a * .8] }); }
    return { up: 1.4 + 1.4 * Math.cos(TAU * 2 * (p - .43)), twist: Math.round(Math.sin(TAU * p) * 1.1), sway: Math.round(Math.sin(TAU * 2 * (p - .2)) * 1.2), nod: Math.cos(TAU * 2 * (p - .15)) > .4 ? 1 : 0, legs, arms };
  }
  // falling over: slip (one foot shoots away, arms turn like a mill), sit (on the bottom, legs apart), ouch (both hands on the bottom, hopping), splat (flat on the belly)
  const both_ = f => [-1, 1].map(f), FALL = {
    slip: k => ({ lean: k ? -3 : 3, sway: k ? 1 : -1, legs: [{ side: k ? 1 : -1, k: [k ? 5 : -5, .3], f: [k ? 12 : -12, .5], how: 'sole' }, { side: k ? -1 : 1, k: [k ? -2 : 2, .42], f: [0, 0] }], arms: [{ side: -1, e: [-4, k ? -.5 : .1], h: [k ? -7 : -9, k ? -1.6 : -.5] }, { side: 1, e: [4, k ? .1 : -.5], h: [k ? 9 : 7, k ? -.5 : -1.6] }] }),
    sit: k => ({ sit: 1, nod: k, sway: k ? 1 : -1, legs: both_(side => ({ side, k: [side * 5, -3.5], f: [side * 11, -4 - (k ? side : -side)], how: 'sole' })), arms: both_(side => ({ side, e: [side * 4, -.1], h: [side * (6 + (k ? side : -side)), -1.3 + (k ? side : -side) * .35] })) }),
    wet: k => ({ sit: 1, nod: 1, legs: both_(side => ({ side, k: [side * 5, -3.5], f: [side * 11, -4], how: 'sole' })), arms: both_(side => ({ side, e: [side * 3.4, .9], h: [side * (k ? 6.5 : 5.5), 1.75] })) }),
    ouch: k => ({ up: 2, sway: k ? 1 : -1, legs: both_(side => ({ side, k: [side * 2.4, .46], f: [side * (k ? 2.6 : 1), k ? .42 : .3], how: 'sole', air: 1 })), arms: both_(side => ({ side, e: [side * 4.4, 1], h: [-side * .6, 1.95] })) }),
    splat: k => ({ sway: k ? 1 : -1, legs: both_(side => ({ side, k: [side * 2, .5], f: [side * 4, (k ? side : -side) > 0 ? .12 : 0] })), arms: both_(side => ({ side, e: [side * 3, -.8], h: [side * 4, -2 - (k ? side : -side) * .12] })) }),
  };
  const STEPS_ = 10, figs = {};
  // 'q-run-3', 'q-sit-1' as a small canvas, in the colours of this person
  function figure(n, m) {
    const key = n + JSON.stringify(m); if (figs[key]) return figs[key]; const [, k, i] = n.split('-'), q = puppet(BODY[m.who] ? m.who : 'man', k === 'run' ? stride(Number(i) / STEPS_) : FALL[k](Number(i)), styleOf(m)), P = { 5: PEOPLE.c.skin[m.skin], 6: PEOPLE.c.hair[m.hair], 7: PEOPLE.c.top[m.top], 8: PEOPLE.c.low[m.low], 9: PEOPLE.c.shoe.grey }, o = document.createElement('canvas'); o.width = q.w; o.height = q.h; const g = o.getContext('2d'), im = g.createImageData(q.w, q.h);
    q.d.forEach((c, j) => { if (c) { const L = P[c[0]], v = rgb(L[Math.min(L.length - 1, c[1])]); im.data.set([...v, 255], j * 4); } }); g.putImageData(im, 0, 0); return figs[key] = o;
  }

  /* ---------- the sky in layers (round 12) ---------- */
  // The painted sky is taken apart: the bands of blue stay, the hills stay with the ground, and the clouds lie on three layers of their own that drift at their own speed.
  // near: the big clouds. far: small ones low over the hills. high: thin ones far up. Every layer goes round without a seam. air: how far its lowest row is above the horizon
  const AIR = { near: 17, far: 6, high: 62 };
  function air() {
    const q = read('sky'), hex = c => c ? c.slice(0, 3).map(v => v.toString(16).padStart(2, '0')).join('') : '', BLUE = ['0c4ec9', '1864d4', '086eed', '1c7cee', '2f91f7', '44a5fb', '61b6f5', '78c9fc', '8fd6fc', 'a0e6fd', 'b0e8fd'], CLOUD = ['fcfcf9', 'dcf3fc', 'cde5fa', 'bddcf7', 'c0dcf8', '8abce9', 'a3ccd8'], N = q.w, M_ = q.h, k = q.d.map(hex);
    const band = Array.from({ length: 125 }, (_, y) => { const n = {}; for (let x = 0; x < N; x++) { const c = k[y * N + x]; if (BLUE.includes(c)) n[c] = (n[c] || 0) + 1; } const b = Object.entries(n).sort((a, b_) => b_[1] - a[1])[0]; return b ? C('#' + b[0]) : null; }); for (let y = 1; y < 125; y++) band[y] ||= band[y - 1];
    // which squares of cloud hang together
    const on = k.map((c, i) => i < 108 * N && CLOUD.includes(c)), of = new Int16Array(N * M_), size = [0]; let n = 0; for (let i = 0; i < on.length; i++) if (on[i] && !of[i]) { n++; let s = 0; const Q = [i]; of[i] = n; while (Q.length) { const j = Q.pop(), x = j % N; s++; for (const [e, ok] of [[j - 1, x > 0], [j + 1, x < N - 1], [j - N, j >= N], [j + N, j + N < on.length]]) if (ok && on[e] && !of[e]) { of[e] = n; Q.push(e); } } size[n] = s; }
    const main_ = size.indexOf(Math.max(...size.slice(1)));
    const layer = (w, h, f) => { const d = Array(w * h).fill(null), put = (x, y, c) => { if (c && y >= 0 && y < h) d[y * w + ((x % w) + w) % w] = c; }; f(put); return { w, h, d }; };
    // a heap of round clouds with the light from the upper left, in the colours of the painted ones. L: [x, y, r]
    const LIT = ['#fcfcf9', '#cde5fa', '#bddcf7', '#8abce9'].map(C), heap = (put, L, base) => { const x0 = Math.min(...L.map(o => o[0] - o[2])), x1 = Math.max(...L.map(o => o[0] + o[2])), y0 = Math.min(...L.map(o => o[1] - o[2])); for (let y = Math.floor(y0); y <= base; y++) for (let x = Math.floor(x0); x <= x1; x++) { let hit = null; for (const o of L) if (Math.hypot(x - o[0], (y - o[1]) * 1.12) < o[2] + ((x * 7 + y * 13) % 5 === 0 ? .5 : 0)) hit = o; if (!hit) continue; const v = ((x - hit[0]) * -.5 + (y - hit[1]) * -.86) / hit[2] - Math.max(0, (y - base + 7) / 9); put(x, y, LIT[v > .42 ? 0 : v > .22 ? 1 : v > -.35 ? 2 : 3]); } };
    const H_ = 84, near = layer(272, H_, put => { for (const [x0, flip] of [[8, 0], [108, 1]]) for (let y = 14; y < 98; y++) for (let x = 0; x < N; x++) { const i = y * N + (flip ? N - 1 - x : x); if (of[i] === main_) put(x0 + x, y - 14, q.d[i]); }
      heap(put, [[150, 74, 9], [205, 73, 10], [164, 67, 12], [192, 66, 13], [178, 60, 13], [171, 71, 9], [187, 72, 9]], 81); heap(put, [[232, 74, 6], [262, 75, 6], [241, 69, 8], [254, 70, 8], [247, 75, 6]], 79); });
    // the underside of the big clouds: soft bumps in the shade, never one straight line
    for (let x = 0; x < near.w; x++) { const e = x / near.w * Math.PI * 2, end = Math.round(H_ - 9 - 5 * Math.sin(e * 5 + .6) - 3 * Math.sin(e * 13 + 1) - 1.6 * Math.sin(e * 29)); for (let y = end - 7; y < H_; y++) { const i = y * near.w + x; if (!near.d[i]) continue; if (y > end) near.d[i] = null; else if (y > end - 3) near.d[i] = LIT[3]; else if (y > end - 5 - x % 2) near.d[i] = LIT[2]; } }
    const far = layer(230, 24, put => { heap(put, [[14, 17, 5], [36, 17, 5], [21, 13, 6], [29, 14, 6]], 20); heap(put, [[70, 19, 3], [82, 19, 3], [76, 17, 4]], 21); heap(put, [[112, 16, 6], [140, 17, 6], [121, 11, 7], [132, 12, 7], [127, 16, 6]], 21); heap(put, [[176, 19, 3], [184, 17, 4], [191, 19, 3]], 21); for (const [x, y, l] of [[46, 21, 13], [90, 20, 9], [150, 22, 16], [199, 20, 12], [205, 22, 14], [58, 14, 7], [160, 13, 9]]) for (let i = 0; i < l; i++) put(x + i, y, LIT[i < 2 || i > l - 3 ? 1 : 0]); });
    const high = layer(190, 36, put => { const y0 = 26; for (let y = y0; y < y0 + 36; y++) for (let x = 0; x < 62; x++) { const i = y * N + x; if (on[i] && of[i] !== main_) { put(x, y - y0, q.d[i]); put(x + 97, y - y0 + 9, q.d[i]); } } });
    const hill = layer(N * 2, 21, put => { for (let y = 104; y < 125; y++) for (let x = 0; x < N; x++) { const i = y * N + x; if (BLUE.includes(k[i]) || CLOUD.includes(k[i])) continue; put(x, y - 104, q.d[i]); put(2 * N - 1 - x, y - 104, q.d[i]); } });
    return [['air-blue', { w: 1, h: 125, d: band }], ['air-near', near], ['air-far', far], ['air-high', high], ['air-hill', hill]];
  }
  // real windows: from the inside the glass is open and you see the garden. From the garden you look into the room: soft curtains, and warm light at night
  const PANES = { wall: [[39, 57, 25, 27], [68, 57, 26, 27], [39, 87, 25, 30], [68, 87, 26, 30]], plainwin: [[66, 57, 25, 27], [95, 57, 26, 27], [66, 87, 25, 30], [95, 87, 26, 30]] };
  function glass() {
    const set = (x, y, c) => { const o = (y * W + x) * 4; for (let i = 0; i < 4; i++) px[o + i] = c ? c[i] : 0; }, blue = (x, y) => { const o = (y * W + x) * 4; return px[o + 3] && px[o + 1] !== 254 && px[o + 2] > px[o] - 4; };
    for (const n in PANES) { const [x0, y0] = R[n]; for (const [a, b, w, h] of PANES[n]) for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) set(x0 + a + x, y0 + b + y, null); }     // clear glass: what you see is really there
    const warm = c => [...rgb(c), 254];   // these squares shine at night
    for (const [n, x0, y0, x1, y1] of [['h-home', 93, 12, 148, 72], ['win9', 6, 4, 35, 39]]) { const [X, Y] = R[n], w = x1 - x0, h = y1 - y0, big = w > 40; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { if (!blue(X + x0 + x, Y + y0 + y)) continue; const e = Math.min(x, w - 1 - x), drape = (big ? 11 : 6) - Math.min(big ? 5 : 3, y / h * (big ? 7 : 4)), s = x + y, k = big ? 1 : .55; let c;
      if (e < drape) c = warm((e + (x > w / 2 ? 1 : 0)) % 4 === 3 ? '#d9b98f' : e < 1 ? '#c9a67c' : '#f0d9b4'); else if (y < 2) c = warm('#8f7a5c'); else c = y > h * .78 ? warm('#6f6a56') : warm(y < h * .2 ? '#84947a' : '#93a487'); if (e >= drape && (s > 20 * k && s < 26 * k || s > 29 * k && s < 31 * k || s > 62 * k && s < 69 * k)) c = warm('#c3d9cf'); set(X + x0 + x, Y + y0 + y, c); } }
  }

  // round 20. A season or a holiday gives the pictures of the world other colours (seasons.js says which, and how). The clean ones are kept, so it can always go back
  let clean = null, tinted = []; const whole = n => { const [x, y, w, h, L, cols] = R[n]; return L ? [x, y, (cols || L) * w, Math.ceil(L / (cols || L)) * h] : [x, y, w, h]; };
  function tint(names, f) {
    clean ||= px.slice(0, free * W * 4); for (const n of tinted) { const [x, y, w, h] = whole(n); for (let j = y; j < y + h; j++) px.set(clean.subarray((j * W + x) * 4, (j * W + x + w) * 4), (j * W + x) * 4); } tinted = [];
    for (const n of names) { if (!R[n]) continue; const [x0, y0, w, h] = whole(n), q = pic(w, h, (x, y) => { const i = ((y0 + y) * W + x0 + x) * 4; return clean[i + 3] ? [clean[i], clean[i + 1], clean[i + 2], clean[i + 3]] : null; }), t = f(n, q, R[n]); if (t) { stamp(t, x0, y0); tinted.push(n); } }
  }
  function sheet(data, w, h, more_ = []) {
    W = w; px = data; H = h; glass(); const L = air(); for (const n of Object.keys(R)) if (/^p-/.test(n) || /^seller/.test(n)) L.push([n, shorter(n)]); for (const w in OWN) L.push(...TOPS.all(w, OWN[w])); L.push(...TOPS.old()); L.push(blanket(), cushion(), sofa(), royal(), teddy(), bone(), lamp(), feeder(), portrait(), ...GEAR(), ...HOUSE_(), ...Furni.all(vox, read)); for (const n in PROPS) L.push([n, PROPS[n]]); for (const n in FACE) L.push(['face-' + n, grid(FACE[n].f, FACE[n].c)]); for (const n of ['mole', 'mole-up', 'mole-mad', 'mole-run1', 'mole-run2']) L.push([n.replace('mole', 'cop'), cop(n)]); for (const n in TOYS) L.push([n, TOYS[n]]); for (const n in HATS) L.push(['hat-' + n, HATS[n]]); for (const n in NECK) L.push(['neck-' + n, neckIcon(n)]); for (const n in COAT_) L.push(['body-' + n, bodyIcon(n)]); L.push(...more_);
    const rows = pack(L, h + 1), more = 900; px = new Uint8ClampedArray(W * (h + 1 + rows + more + WEAR) * 4); px.set(data); for (const [, q] of L) stamp(q, ...q.at);
    // from above many poses look alike: they share a picture, as for the other dogs (design/breeds/add.py)
    for (const b of Object.values(BREED)) if (!R[`a-${b.pre}eat`] && R[`a-${b.pre}stand`]) for (const [k, v] of Object.entries({ thirsty: 'sit', hungry: 'sit', jump: 'sit', wee1: 'stand', wee2: 'stand', squat: 'sit', lift: 'stand', bow: 'stand', eat: 'stand', sock: 'stand', sock1: 'walk1', sock2: 'walk2' })) R[`a-${b.pre}${k}`] = R[`a-${b.pre}${v}`];
    const F = [['k-blanket', 'i-blanket'], ['k-cushion', 'i-cushion'], ['k-sofa', 'i-sofa'], ['k-royal', 'i-royal'], ['k-teddy', 'i-teddy'], ['k-bone', 'i-bone'], ['k-lamp', 'i-lamp'], ...['tv-1', 'mill', 'tub', 'kettle', 'bear', 'disco', 'piano', 'easel-2', 'runway', 'couch', 'cake', 'pool', 'house', 'cup'].map(k => ['k-' + k, 'i-' + k.split('-')[0]]), ['k-sink', 'f-sink'], ['k-loo', 'f-loo'], ['k-towels', 'f-towels']].map(q => flat(...q)).map(q => { if (q[0] !== 'i-house' || typeof BLOCKS === 'undefined') return q; const [w, h, s] = BLOCKS.house, d = atob(s), c = i => d.charCodeAt(i); return [q[0], pic(w, h, (x, y) => { const i = (y * w + x) * 3; return c(i) ? [c(i), c(i + 1), c(i + 2), 255] : null; })]; }).concat([bathIcon()], Furni.icons(pic)), y = h + 1 + rows; free = y + pack(F, y); for (const [, q] of F) stamp(q, ...q.at); R['i-round'] = R.bed; if (free > y + more) console.warn('no room for the shop pictures');
    px = px.slice(0, W * (free + WEAR) * 4); return px;
  }
  return { pups: PUPS, forget: pre => { for (const M of [eyes_, hid_]) for (const k in M) if (k.startsWith(pre)) delete M[k]; }, worn, sh, ramp, wood: WOOD, gold: GOLD, sheet, tint, pic, grid, C, read, dress, head, figure, styles: STYLES, styleOf, bodyOf, person: portrait_, STEPS: STEPS_, NECK, HATS, FACE, BODY: COAT_, AIR, get height() { return free + WEAR; }, get wear() { return free; } };
})();
