// Round 43d (29 Dec 2026). The big furniture is made of solid blocks, like the bowl and the basket: bed, wardrobe, kitchen, fridge, bookcase, desk.
// Before, each was a hollow box with a flat picture on its front, and you saw gaps at the corners. Now every piece has a real front, sides, back and top, doors with panels, and things inside.
// Every shape is a sum f(u, v, l): u to the right, v to the front (the last v is the front), l up. It gives [ramp, step], a colour, or nothing. A bigger size is worked out again (not stretched), so a wide wardrobe gets more doors and a wide bookcase more shelves.
// make.js puts the normal sizes on the sheet (all), craft.js asks for other sizes (make), world.js for the parts of a thing and how far its doors are open (parts).
const Furni = window.Furni = (() => {
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), C = h => [...rgb(h), 255], H = (a, b, c = 0) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) + Math.imul(c | 0, 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  // t: how many steps lighter what looks up is, s: how many darker the right side
  const ramp = (L, t = 1, s = 1) => ({ c: L.map(C), t, s });
  const W = ramp(['#5e3219', '#7f4424', '#a05a32', '#b96f3c', '#c67941', '#ce8147', '#d68b4e', '#e69a59', '#f2ae67', '#fac98c'], 2, 2), TOP = ramp(['#b76c42', '#d38447', '#e4a265', '#eeb071', '#f3b878', '#f9c88c'], 1, 2), DARK = ramp(['#2f1a10', '#3a2114', '#4a2c1a', '#5c3822', '#713f21'], 1, 1);
  const G = ramp(['#454d2c', '#5f683c', '#727a49', '#848c55', '#959d61', '#a2a86b', '#afb57a', '#c4c994'], 1, 2), K = ramp(['#a8977a', '#c9b391', '#dfc8a8', '#f1dfc1', '#faebc8', '#fefbec'], 1, 2), B = ramp(['#3f689b', '#4a75aa', '#5a8bbe', '#6594c5', '#7aa9d8', '#98bfe4'], 1, 1), L_ = ramp(['#d8bd94', '#ecd3ab', '#f6e4c7', '#fbecd1', '#fef7e4'], 1, 1), ST = ramp(['#66665f', '#8b8a82', '#b3b0a5', '#cdcabf', '#e6e3d9', '#fbf9f0'], 1, 1), INK = ramp(['#2b2b2b', '#414140', '#565755', '#787976'], 1, 1), GO = ramp(['#a8701f', '#d39a2e', '#f1c04e', '#ffe08a'], 1, 1), OR = ramp(['#b5623a', '#e08a4c', '#f4b26c', '#fbcf98'], 1, 1), RD = ramp(['#7c382c', '#9d4a38', '#be6349', '#d98068'], 1, 1), LF = ramp(['#4f6a30', '#75884a', '#8fa255', '#b3bd6a'], 1, 1);
  // light and dark wood in long thin stripes. a: across the grain, b: along it
  const grain = (a, b, n = 0) => { const h = H(a, Math.floor((b + H(a, n) * 11) / 11), n); return h < .14 ? -1 : h > .88 ? 1 : 0; };

  /* ---------- a door with a sunken panel ---------- */
  // x: place on the door, dw: how wide, l: 0 to h - 1, out: 1 the frame in front, 0 the layer behind. hinge line at x 0 when it is not the first door
  const leaf = (R, m, x, dw, l, h, out, fr, gap) => {
    if (gap && x === 0) return out ? null : [R, 1]; const a = x - (gap ? 1 : 0), w = dw - (gap ? 1 : 0), i = Math.min(a, w - 1 - a), j = Math.min(l, h - 1 - l), panel = i >= fr && j >= fr + 1;
    if (out) return panel ? null : [R, m + (a === 0 ? 1 : i === fr - 1 && a > w / 2 || l === h - fr - 2 || l === fr ? 0 : grain(a, l, 3))];
    if (!panel) return [R, m]; if (l === h - fr - 2 || a === fr) return [R, m - 3]; if (l === fr + 1 || a === w - 1 - fr) return [R, m + 2]; return [R, m + grain(a, l, 5)];
  };
  // a sunken panel in the side of a thing. y: place from the back, l: up. gives 1 where the outside is cut away
  const sunk = (y, l, y0, y1, l0, l1) => y > y0 && y < y1 && l > l0 && l < l1, edge = (y, l, y0, y1, l0, l1) => l === l1 - 1 || y === y1 - 1 ? -2 : l === l0 + 1 ? 1 : 0;

  /* ---------- the bed ---------- */
  const bed = (ex, ez) => {
    const w = 46 + ex, d = 86 + ez; return { w, d, L: 31, f(u, v, l) {
      const x = Math.min(u, w - 1 - u), y = d - 1 - v;
      if (v < 4) { if (x < 4) { if (l < 28) return x === 0 && (v === 0 || v === 3) && l > 25 ? null : [W, 5 + grain(u, l)]; return x > 0 && x < 3 && v > 0 && v < 3 ? [W, 6] : null; } if (l > 23 && l < 27) return [W, l === 24 ? 3 : 6 + grain(l, u)]; if (l < 6 || l > 26 || v < 1 || v > 2) return null; const b = (x - 4) % 7; return [W, b === 0 ? 2 : (b === 1 ? 6 : 5) + grain(x, l)]; }
      if (y < 4) { if (x < 4) return l < 17 ? [W, 5 + grain(u, l)] : l === 17 && x > 0 && x < 3 && y > 0 && y < 3 ? [W, 6] : null; if (l > 12 && l < 16) return [W, l === 13 ? 3 : 6 + grain(l, u)]; if (l < 5 || l > 15 || y < 1 || y > 2) return null; const b = l % 4; return [W, b === 0 ? 2 : 5 + grain(l, u)]; }
      if (l > 3 && l < 10 && x > 0 && x < 4) return x === 1 && l === 4 ? null : [W, (l === 5 ? 3 : 5) + grain(l, v)]; return l === 8 && x > 3 ? [W, 3] : null;
    } };
  };
  // mattress, pillows and the cover with its crosses. He jumps on it, so it is a part of its own (it goes down a bit under him)
  const bedding = (ex, ez) => {
    const w = 46 + ex, d = 86 + ez, n = w < 62 ? 1 : w < 88 ? 2 : 3, pw = (w - 8) / n, F0 = 25, cols = Math.max(2, Math.round((w - 6) / 13)), P = (w - 4) / cols, end = d - 5;
    const plus = (a, b) => { a = Math.abs(a + .5); b = Math.abs(b + .5); return a < 1 && b < 3 || b < 1 && a < 3; };
    const mark = (u, v) => { const r = Math.floor((v - F0 - 6) / 10), y = v - F0 - 6 - r * 10 - 5, s = r & 1 ? .25 : .75; if (r < 0 || v > end - 3) return 0; for (let i = 0; i < cols; i++) if (plus(u - Math.round(2 + P * (i + s)), y)) return 1; return 0; };
    const hem = (v, l) => { const r = Math.floor((v - F0 - 6) / 12); return r >= 0 && v < end - 2 && plus(v - F0 - 6 - r * 12 - 6, l - 12); };
    return { w, d, L: 22, f(u, v, l) {
      const x = Math.min(u, w - 1 - u), y = d - 1 - v; if (v < 4 || y < 4) return null;
      const fold = v >= F0 && v < F0 + 4; if (v >= F0 && v <= end) {
        const top = (fold ? 17 : 16) - (x < 1 ? 2 : x < 2 ? 1 : 0) - (v === F0 || v === end ? 1 : 0); if (l <= top && (x > 1 ? l > 13 : l > 9 - (H(v >> 2, u > 9 ? 1 : 0) < .5 ? 0 : -1))) { if (fold) return [B, v === F0 + 3 ? 2 : 4]; if (l >= top - (x < 2 ? 1 : 0) && x > 1 ? mark(u, v) : x < 2 && hem(v, l)) return C(x < 2 && u > 9 ? '#f1dfc1' : '#fef3d9'); if (x < 2 && l < 11) return [B, 0]; const h = H(u >> 1, v >> 2, 2); return [B, 2 + (l >= top && h < .07 ? -1 : h > .95 ? 1 : 0)]; }
      }
      for (let i = 0; i < n; i++) { const cx = 4 + pw * (i + .5) - .5, a = Math.abs(u - cx) / (pw / 2 - 1), b = Math.abs(v - 13) / 8.5, c = (l - 16) / 5; const q = a ** 4 + b ** 3 + c * c; if (q < 1 && l > 12) return [L_, l < 15 ? 1 : a > .8 || b > .82 ? 2 : (Math.abs(a - .62) < .05 && b < .5) ? 2 : 3]; }
      if (l > 8 && l < 15 && x > 1) return x === 2 && l === 14 ? null : [L_, l === 9 ? 0 : l === 12 ? 1 : 2 + (H(u >> 1, v >> 1) < .06 ? -1 : 0)]; return null;
    } };
  };

  /* ---------- the wardrobe ---------- */
  const WARD = ex => { const w = 59 + ex, n = Math.max(1, Math.round((w - 14) / 58)) * 2, dw = (w - 14) / n, at = i => 7 + Math.round(dw * i); return { w, n, at, l: at(n / 2 - 1), r: at(n / 2 + 1), m: at(n / 2) }; };
  const CLOTH = [['#d8433d', '#a82f34', '#f0685a'], ['#4d86c4', '#35649c', '#7fb0e4'], ['#f3c24a', '#c98a2a', '#ffe08a'], ['#5fae62', '#3f7f48', '#8fd088'], ['#ee6a9a', '#c24676', '#ffa9c8']].map(a => a.map(C)), LONG = [26, 32, 22, 30, 25];
  // what hangs in it. a: from its left, v, l: as in the wardrobe
  const clothes = (a, wide, v, l) => {
    if (v < 3) return a % 8 === 7 ? [DARK, 0] : [DARK, 2]; if (l === 55 && v < 17) return [W, 2]; if (l > 55) { if (v > 5 && v < 14) { if (a > 3 && a < 16 && l < 61) return l === 59 ? C('#d8433d') : C(l === 60 ? '#f0cd7c' : a > 13 ? '#c79a45' : '#e0b862'); const b = wide - 1 - a; if (b > 4 && b < 17 && l < 60) return C(l === 59 ? '#fffdf4' : b < 7 ? '#35649c' : '#4d86c4'); } return null; }
    if (l === 52 && (v === 9 || v === 10)) return [GO, 1]; const n = Math.floor(wide / 9), e = (wide - n * 9) >> 1, i = Math.floor((a - e) / 9), j = a - e - i * 9; if (i >= 0 && i < n) { const c = CLOTH[i % 5], low = 50 - LONG[i % 5], y = Math.abs(v - 9.5); if (l === 51 && j === 4 && y < 1) return C('#cfc6b2'); if (l < 51 && l >= low) { const s = l === 50 ? 1.5 : l === 49 ? 2.5 : 3.4, t = l === 50 ? 2 : l === 49 ? 4 : 5.2 + (l < low + 6 ? 1 : 0); if (Math.abs(j - 4) <= s && y < t) return i % 5 === 1 && l % 5 === 0 ? C('#fffdf4') : l === low || j > 5 ? c[1] : j === 3 && v > 9 || l > 48 ? c[2] : c[0]; } }
    if (l < 16 && a > 3 && a < 15 && v > 5 && v < 14) return l === 15 ? [W, 6] : l === 14 ? [W, 3] : [W, 4]; { const b = wide - 6 - a; if (l < 17 && b >= 0 && b < 9 && b % 5 < 4 && v > 5 && v < 15 && (l < 14 || v < 9)) return l === 12 ? C('#fffdf4') : C(b % 5 === 0 ? '#a82f34' : '#d8433d'); } return null;
  };
  const ward = (ex, ez, open) => {
    const o = WARD(ex), { w } = o, d = 22; return { w, d, L: 72, f(u, v, l) {
      const x = Math.min(u, w - 1 - u); if (v < 1) return null;
      if (l < 4) return x > 3 && x < 10 && (v > 2 && v < 8 || v > d - 10 && v < d - 3) && !(l < 1 && (x === 4 || x === 9)) ? [W, l === 3 ? 2 : 4] : null;
      if (l < 10) return x < 2 || v > d - 2 ? null : l === 9 && (x < 3 || v > d - 3) ? null : [W, l === 4 ? 3 : 5 + grain(l, u)];
      if (l > 63) { const e = l < 65 ? 3 : l < 67 ? 2 : l < 69 ? 1 : 0; return x < e || v > d - 1 - e ? null : [W, l === 64 ? 2 : l === 67 || l === 69 ? 7 : 5 + grain(l, u + v)]; }
      if (x < 3 || v > d - 2) return null; const door = u >= 7 && u < w - 7 && l > 10 && l < 63, mine = open && u >= o.l && u < o.r && l > 11 && l < 62;
      if (v === d - 2) { if (!door || mine) return null; for (let i = 0; i < o.n; i++) if (u >= o.at(i) && u < o.at(i + 1)) { const a = i & 1 ? u - o.at(i) : o.at(i + 1) - 1 - u; if (l > 32 && l < 40 && a > 1 && a < 4) return l === 33 ? [OR, 0] : [OR, 2]; } return null; }
      if (mine && v > 1) return v > d - 4 ? null : clothes(u - o.l, o.r - o.l, v, l);
      if (door && v > d - 5) { for (let i = 0; i < o.n; i++) if (u >= o.at(i) && u < o.at(i + 1)) return leaf(W, 5, u - o.at(i), o.at(i + 1) - o.at(i), l - 11, 52, v === d - 3, 4, i > 0); }
      if (v === d - 3) return [W, 5 + grain(u, l) - (u === 6 || l === 63 ? 2 : 0)];
      if (sunk(v, l, 4, d - 6, 15, 58)) { if (x === 3) return null; if (x === 4) return [W, 5 + edge(v, l, 4, d - 6, 15, 58) + grain(v, l)]; } if (v === 1) return [W, u % 9 === 4 ? 2 : 4 + grain(u, l)]; return [W, 5 + (x === 3 ? grain(v, l) : 0)];
    } };
  };
  // one of its two doors by itself. It turns round its side
  const wardDoor = (ex, right) => { const o = WARD(ex), a0 = right ? o.m : o.l, w = right ? o.r - o.m : o.m - o.l; return { w, d: 3, L: 52, f(u, v, l) { if (v === 2) { const a = right ? u : w - 1 - u; return l > 21 && l < 29 && a > 1 && a < 4 ? [OR, l === 22 ? 0 : 2] : null; } return leaf(W, 5, u, w, l, 52, v === 1, 4, !!right) || (v === 0 ? [W, 3] : null); } }; };

  /* ---------- the fridge ---------- */
  let note = null;   // the drawing on its door comes from the old picture: { w, h, d }
  const cool = (u, v, l, d) => {   // what is in it
    const x = u - 3; if (l === 39) return [255, 246, 200, 254]; if (v < 3 || x < 1 || x > 20) return C(l % 12 === 3 ? '#c9dcdf' : '#e4f0f1'); if ((l === 16 || l === 28) && v < d - 8) return C(v === d - 9 ? '#9fb6bc' : '#c3d6da'); const y = v - 8.5, ball = (cx, cy, cl, r) => (x - cx) ** 2 + (y - cy) ** 2 + (l - cl) ** 2 <= r * r;
    if (l > 28) { if (ball(3.5, 1, 31, 2.3) || ball(6, 3.4, 30.6, 2)) return C(l > 32 ? '#ff9a86' : '#e0443f'); if (x > 8 && x < 13 && Math.abs(y) < 2.5 && l < 36) return C(l === 35 ? '#dfe6e4' : l > 30 && l < 33 ? '#4d9fe0' : '#fffdf4'); if (x > 13 && x < 21 && Math.abs(y - 1) < 3.6 && l < 30 + (x - 13) * .7) return C((x * 5 + l * 3 + v) % 7 === 0 ? '#d9a02c' : '#ffd24a'); return null; }
    if (l > 16) { const i = Math.round((x - 2) / 4); if (i >= 0 && i < 3 && Math.hypot(x - 2 - i * 4, y - 2) < 1.5) { if (l < 22) return C(l === 17 ? '#c45c20' : '#f0883a'); if (l < 24) return C('#76ab46'); } if (ball(15.5, 1, 19.5, 4)) return C((x + v + l) % 3 ? '#5a9142' : '#86bd58'); return null; }
    if (l < 5) return C('#c3d6da'); if (Math.hypot(x - 6, (y - 1) * 1.3) < 6 && l === 5) return C('#dfe6e4'); if (Math.hypot((x - 6) * .8, (y - 1) * 1.7) < 3.6 && l > 5 && l < 9 - Math.abs(y - 1) * .4) return C(l === 8 ? '#7a92de' : '#4a62b4'); if (Math.hypot(x - 16.5, y - 1) < 3.4 && l < 12) return l < 10 ? C(l > 6 && l < 9 ? '#fffdf4' : '#f0685a') : Math.hypot(x - 16.5, y - 1) < 3 ? C(l === 11 ? '#dfe6e4' : '#bcc6c8') : null; return null;
  };
  // its outside. low: only the lower door, no: without the lower door
  const chill = (u, v, l) => {
    const w = 29, d = 24, x = Math.min(u, w - 1 - u), y = d - 3 - v, right = u > w / 2; if (l < 2) return x > 2 && x < 7 && (v > 3 && v < 8 || v > d - 10 && v < d - 5) ? [RD, 0] : null;
    if (v > d - 3) { if (x === u && u > 3 && u < 6 && (l > 45 && l < 54 || l > 27 && l < 38)) { const end = l === 46 || l === 53 || l === 28 || l === 37; return v === d - 2 ? end ? [RD, 1] : null : [RD, l === 53 || l === 37 ? 2 : 2]; } if (v === d - 2 && note) { const r = 61 - l, c = note.d[r * note.w + u]; if (c && u > 9 && u < 23 && r > 30 && r < 45) return u === 22 ? C('#dfc8a8') : c; if (c && u > 14 && u < 24 && r > 21 && r < 31 && c[0] - c[1] > 40) return c; } return null; }
    const top = 61 - l; if (x < 4 && top < 4 && (4 - x) ** 2 + (4 - top) ** 2 > 19) return null; if (y < 4 && top < 4 && (4 - y) ** 2 + (4 - top) ** 2 > 21) return null; if (x < 3 && y < 3 && (3 - x) ** 2 + (3 - y) ** 2 > 10) return null; if (x < 2 && l < 4 && x + l - 2 < 2) return null;
    if (l === 42 && y < 4) return y === 3 ? [K, 0] : x < 1 ? null : [K, 0]; if (y === 4) return x === 0 || top === 0 ? null : [K, 1];
    if (v === 0) { if (l > 14 && l < 56 && x > 3) return l % 4 === 0 || (x === 4 && (l >> 2) % 2 === (right ? 1 : 0)) ? [INK, 1] : [K, 1]; if (l < 13 && l > 3 && x > 3) return [INK, l === 12 ? 2 : 1]; return [K, 2]; }
    if (y === 0) { if (u === 3 && (l > 45 && l < 56 || l > 8 && l < 40)) return [K, 5]; return [K, (l === 43 ? 5 : l === 3 ? 3 : 4) - (u > w - 5 ? 1 : 0)]; } return [K, x === 0 && v > d - 8 ? 3 : 4];
  };
  const fridge = open => ({ w: 29, d: 24, L: 62, f(u, v, l) { if (open && l > 1 && l < 42) { if (v > 16) return null; if (u > 2 && u < 26 && l > 3 && l < 40 && v > 1) return cool(u, v, l, 24); } return chill(u, v, l); } });
  const fridgeDoor = () => ({ w: 29, d: 7, L: 42, f(u, v, l) { if (l < 2) return null; if (v === 0) { const x = Math.min(u, 28 - u); return x < 2 || l < 4 ? null : (l === 14 || l === 27) ? C('#c3d6da') : C(x < 3 || l > 39 ? '#c9dcdf' : '#e4f0f1'); } return chill(u, v + 17, l); } });

  /* ---------- the kitchen ---------- */
  const kitchen = ex => {
    const w = 91 + ex, d = 25, rest = w - 61, n = Math.max(2, Math.round(rest / 15)), at = i => 59 + Math.round(rest * i / n); return { w, d, L: 42, f(u, v, l) {
      const x = Math.min(u, w - 1 - u); if (l < 3) return x > 4 && v > 0 && v < d - 6 ? [G, 1] : null;
      if (l < 25) {
        if (x < 2 || v < 1 || v > d - 2) return null; const oven = u >= 32 && u < 59, h = l - 3, f0 = d - 4;
        if (v >= f0 - 1) {
          if (oven) { const a = u - 32; if (v === d - 2) { if (l > 19 && l < 23) for (const k of [5, 10, 16, 21]) if (Math.hypot(a - k, l - 21) < 1.6) return [OR, a === k && l === 22 ? 3 : 1]; if (l === 17 && a > 3 && a < 23) return [ST, 4]; return null; } if (v === d - 3) return l === 17 && (a === 4 || a === 22) ? [ST, 2] : null; const glass = a > 4 && a < 22 && l > 5 && l < 15; if (v === f0) return a === 0 || a === 26 ? null : glass ? null : [K, l === 18 ? 1 : l === 24 ? 3 : 4]; if (!glass) return [K, 1]; const s = (a + l) % 13; return l === 14 || a === 5 ? C('#34474f') : s === 2 || s === 3 || s === 6 ? C('#8a9a7c') : C('#536c73'); }
          const [i, x0, x1] = u < 32 ? [u < 17 ? 0 : 1, u < 17 ? 2 : 17, u < 17 ? 17 : 32] : (() => { let k = 0; while (k < n - 1 && u >= at(k + 1)) k++; return [k, at(k), k === n - 1 ? w - 2 : at(k + 1)]; })();
          if (v > f0) { const a = i & 1 || n % 2 && u >= 59 && i === n - 1 ? u - x0 : x1 - 1 - u; return l > 14 && l < 19 && a > 1 && a < 4 && v === d - 3 ? [OR, l === 15 ? 0 : 2] : null; } return leaf(G, 5, u - x0, x1 - x0, h, 22, v === f0, 3, u !== 2 && x0 !== 59);
        }
        if (sunk(v, l, 4, d - 8, 6, 22)) { if (x === 2) return null; if (x === 3) return [G, 5 + edge(v, l, 4, d - 8, 6, 22)]; } if (v === 1) return [G, u % 9 === 4 ? 2 : 4]; return [G, 5 + (x === 2 ? grain(v, l) : 0)];
      }
      const su = u > 5 && u < 31 && v > 4 && v < 21, sb = u > 7 && u < 29 && v > 6 && v < 19;
      if (l < 30) { if (v > d - 2) return null; if (l === 25) { if (sb) return Math.hypot(u - 18, v - 12.5) < 2 ? [ST, Math.hypot(u - 18, v - 12.5) < 1 ? 0 : 1] : [ST, 1]; return x < 1 || v > d - 3 ? null : [TOP, 0]; } if (sb) return null; if (su) return [ST, 2]; const p = v % 6 === 5; if (l === 29) return p ? [TOP, 1] : [TOP, 3 + (H(v / 6 | 0, u / 13 | 0) < .3 ? -1 : 0) + (H(u >> 2, v) < .06 ? -1 : 0)]; return [TOP, l === 28 ? 2 : 1]; }
      if (l === 30 && su && !sb) return [ST, u < 7 || v < 6 ? 4 : 3]; { const a = u - (w - 32), b = v - 4; if (a >= 0 && a < 28 && b >= 0 && b < 17) { const r = Math.hypot(a < 14 ? a - 7 : a - 20.5, b < 8.5 ? b - 4 : b - 12.5); if (l === 30) return r < 4.6 && r > 3.5 ? [INK, 2] : [INK, a === 0 || b === 0 ? 2 : 1]; if (l === 31 && r < 3.5) return [INK, r < 1 ? 1 : -1]; } }
      if (u > 16 && u < 20) { if (l < 36 && Math.hypot(u - 18, v - 3) < 1.5) return [ST, u < 18 ? 4 : 3]; if (l > 35 && Math.abs(Math.hypot(v - 7, l - 36) - 4) < 1.1) return [ST, l > 38 ? 4 : 3]; if (l > 33 && l < 37 && Math.hypot(u - 18, v - 11) < 1.5) return [ST, 2]; } if (l < 33 && v > 1 && v < 5 && (Math.abs(u - 13) < 2 || Math.abs(u - 23) < 2)) return l === 32 ? u > 18 ? C('#4d9fe0') : C('#d8433d') : Math.abs(u - 13) < 1 || Math.abs(u - 23) < 1 ? [ST, 2] : null; return null;
    } };
  };

  /* ---------- the bookcase ---------- */
  const BOOK = [['#8f2f2a', '#d04a3d', '#e8705c'], ['#3d6157', '#698772', '#8fb09a'], ['#6c7a45', '#8c9961', '#b3bd86'], ['#b87038', '#eca35f', '#fbc888'], ['#35506b', '#5b7fa3', '#8fb0cd'], ['#6b4a63', '#96708c', '#bd9ab2']].map(a => a.map(C)), PAGE = C('#fbecd1');
  const books = ex => {
    const w = 50 + ex, d = 18, t = w - 10, n = Math.max(1, Math.round(t / 40)), cell = [];
    // every shelf gets its own row of books, and one other thing: a plant, a dog, a gap or a pile
    for (let q = 0; q < n; q++) for (let s = 0; s < 4; s++) { const a = 5 + Math.round(t * q / n) + (q ? 3 : 0), b = 5 + Math.round(t * (q + 1) / n), k = (3 - s + q * 3) % 4, left = k === 0 || k === 3, L = []; let x = left ? a + 18 : a + 1, end = left ? b - 1 : k === 1 ? b - 15 : b - 1, i = 0; while (x < end - 2) { const r = H(q * 9 + s, i, 7), wd = Math.min(end - x, 3 + Math.floor(r * 2.6)); if (k === 2 && i === 4) { x += 3; i++; continue; } L.push({ x, w: wd, h: 7 + Math.floor(H(i, s, q) * 3.9), d: 9 + Math.floor(H(s, i, q + 3) * 3), c: BOOK[Math.floor(H(i * 3 + 1, s * 5 + q, 1) * 6)], m: H(i, q, s) }); x += wd; i++; } cell.push({ a, b, y: [5, 19, 33, 47][s], k, L }); }
    const deco = (c, u, v, l) => {
      const h = l - c.y; if (c.k === 0) { const x = u - c.a - 9, y = v - 9; if (h >= 0 && h < 5 && Math.hypot(x, y) < 2.6 + h * .35) return h === 4 && Math.hypot(x, y) < 3 ? C('#5c3822') : C(h === 3 ? '#e08a5e' : x > 1 ? '#a85c3c' : '#c4744c'); for (let i = 0; i < 9; i++) { const g = i * .74 - 1.2, r = 3 + i % 3 * 1.8, z = 6.5 + i % 4 * 1.1, X = x - Math.cos(g) * r * 1.15, Y = y - Math.sin(g) * r * .8; if (X * X * .7 + Y * Y + (h - z) ** 2 * 1.6 < 4.2) return [LF, 1 + (i % 2)]; } for (const [e, len] of [[-6, 9], [-2, 5], [5, 7]]) if (v > 12 && v < 16 && h < 6 && h > 5 - len && Math.abs(x - e - Math.round(Math.sin(h * .9))) < (h & 1 ? 2 : 1)) return [LF, h & 1 ? 2 : 1]; return null; }
      if (c.k === 1) { const x = u - c.b + 7.5, y = v - 9, b = (a, e, g, r) => (x - a) ** 2 + (y - e) ** 2 + (h - g) ** 2 < r * r; if (h < 0) return null; if (b(-1.5, 3.6, 8, 1) && h === 8) return C('#5a3018'); if (Math.abs(Math.abs(x + 1) - 1.5) < .6 && h === 9 && y > 2) return C('#5a3018'); if (b(-1, .5, 8.6, 2.9) || b(-1.2, 3, 7.7, 1.6)) return h < 7 ? C('#d04a3d') : C('#fbdc98'); if (b(-3.6, 0, 8, 1.8) || b(1.7, 0, 8, 1.8)) return C('#c98a4e'); if (b(0, -.5, 3, 3.5) || h < 5 && Math.abs(Math.abs(x) - 1.8) < 1 && y > 0 && y < 4) return C(h < 1 ? '#e8b565' : '#f6d088'); if (h < 3 && x > 2 && x < 6 && Math.abs(y + 1) < 1.2) return C('#e8b565'); return null; }
      if (c.k === 3) { const x = u - c.a - 1, i = Math.floor(h / 3), r = h % 3; if (h < 0 || i > 2) return null; const [x0, x1, y1, q] = [[0, 15, 14, 0], [2, 14, 13, 3], [1, 12, 14, 1]][i]; return x < x0 || x >= x1 || v < 4 || v >= y1 ? null : r === 1 && (v === y1 - 1 || x === x1 - 1 || x === x0) ? x === x0 ? BOOK[q][1] : PAGE : BOOK[q][r === 2 ? 2 : 1]; } return null;
    };
    return { w, d, L: 62, f(u, v, l) {
      const x = Math.min(u, w - 1 - u); if (v < 1) return null; if (l < 2) return x > 1 && x < 8 && v > 1 && v < d - 2 ? [W, 2] : null; if (l > 57) { const e = l < 59 ? 2 : l < 60 ? 1 : 0; return x < e || v > d - 1 - e ? null : [W, l === 58 ? 3 : l === 60 ? 7 : 5 + grain(l, u)]; } if (l < 5) return x < 1 || v > d - 2 ? null : [W, l === 2 ? 3 : 5 + grain(l, u)];
      if (x < 2 || v > d - 2) return null; if (x < 5) { if (sunk(v, l, 3, d - 4, 8, 54)) { if (x === 2) return null; if (x === 3) return [W, 5 + edge(v, l, 3, d - 4, 8, 54) + grain(v, l)]; } return v > d - 3 && x === 4 ? [W, 3] : [W, 5 + grain(v === d - 2 ? u : v, l)]; }
      for (const c of cell) { if (u < c.a || u >= c.b || l < c.y - (c.k ? 0 : 6) || l > c.y + 10) continue; const q = deco(c, u, v, l); if (q) return q; if (l < c.y) continue; for (const b of c.L) if (u >= b.x && u < b.x + b.w && l < c.y + b.h && v > 2 && v < 3 + b.d) { const h = l - c.y, i = u - b.x; if (h === b.h - 1 && i > 0 && i < b.w - 1 && v < 2 + b.d) return PAGE; if (v === 2 + b.d && (h === b.h - 3 || b.m > .5 && h === 2) && b.w > 2) return b.m > .75 ? b.c[0] : C('#fbdc98'); return b.c[i === b.w - 1 ? 0 : i === 0 && b.w > 3 ? 2 : 1]; } return v < 3 ? v === 1 ? [W, u % 9 === 4 ? 2 : 4] : [DARK, l > c.y + 7 ? 2 : 3 + (u % 10 === 7 ? -1 : 0)] : null; }
      if (v < 3) return v === 1 ? [W, u % 9 === 4 ? 2 : 4] : [DARK, 2]; const board = l > 43 && l < 47 || l > 29 && l < 33 || l > 15 && l < 19; if (!board) return v > d - 3 ? [W, 5 + grain(u, l)] : [W, 4]; return v > d - 3 && !(l % 14 === 2 || l % 14 === 3 || l % 14 === 4) ? null : [W, l === 16 || l === 30 || l === 44 ? 2 : 5 + grain(l, u)];
    } };
  };

  /* ---------- the desk ---------- */
  const desk = ex => {
    const w = 53 + ex, d = 26, c0 = w - 24; return { w, d, L: 48, f(u, v, l) {
      const x = Math.min(u, w - 1 - u), y = Math.min(v, d - 1 - v); if (l > 25 && l < 29) return l === 26 && (x < 1 || y < 1) ? null : [W, l === 26 ? 3 : l === 28 ? 5 + grain(v, u) : 6 + grain(v, u)];
      if (l < 26) {
        if (x > 1 && x < 6 && y > 1 && y < 6) return x === 2 && y === 2 && l < 2 ? null : [W, 5 + grain(u + v, l) - (l < 1 ? 2 : 0)];
        if (u >= c0 && u < w - 3 && v > 2 && v < d - 3) { if (l < 4) return null; if (v > d - 6) { const h = l - 4, i = Math.floor(h / 7), r = h % 7, a = u - c0; if (u > w - 7) return v === d - 4 ? null : [W, 4]; if (a === 0) return [W, 4]; if (i > 2) return [W, 3]; if (r === 6 || a === 1) return v < d - 5 ? [W, 1] : null; if (v === d - 4) return [W, r === 5 ? 7 : r === 0 ? 3 : 5 + grain(l, u)]; return [W, 3]; } return [W, 5 + (v === 3 && u % 9 === 4 ? -2 : grain(v, l))]; }
        if (v === d - 3 && u >= c0) { const h = l - 4, a = u - c0 - 9; return h >= 0 && h < 21 && Math.abs(h % 7 - 2.6) < 1.1 && a >= 0 && a < 3 ? [GO, h % 7 === 3 ? 3 : 2] : null; }
        if (l > 20 && x > 2 && y > 2 && (y === 3 || x === 3)) return [W, l === 21 ? 3 : 4 + grain(l, u)]; if (v === 4 && x > 4 && l > 9) return [W, u % 9 === 4 ? 2 : 4]; return null;
      }
      const a = u - 13, b = v - 9, r = Math.hypot(a, b); if (l < 31 && r < (l === 29 ? 4 : 2.6)) return [GO, 1]; if (l < 42 && r < 1.2) return [GO, a > 0 ? 1 : 2]; if (l > 35 && l < 41 && u === 19 && v === 10) return [GO, l === 36 ? 3 : 2];
      if (l > 39 && l < 47) { const h = l - 40, s = 9 - h * .35 - (h > 5 ? 1.5 : 0), t = [5.4, 5.2, 4.8, 4.2, 3.4, 2.4, 1.2][h]; if (Math.abs(a) < s && Math.abs(b) < t) { if (h === 0) return Math.abs(a) > s - 1 || Math.abs(b) > t - 1 ? [LF, 0] : [255, 240, 190, 254]; return h < 5 && Math.abs(a) < s - 1 && Math.abs(b) < t - 1.4 ? [LF, 0] : [LF, h > 4 ? 2 : h === 1 ? 0 : 1 + (a < -3 ? 1 : 0)]; } }
      for (const [x0, wd, h, c] of [[w - 17, 5, 10, 0], [w - 12, 4, 9, 1], [w - 8, 3, 7, 3]]) { const i = u - x0; if (i >= 0 && i < wd && l < 29 + h && v > 5 && v < 15) return l === 28 + h && i > 0 && i < wd - 1 && v < 14 ? PAGE : v === 14 && l === 26 + h && wd > 3 ? C('#fbdc98') : BOOK[c][i === wd - 1 ? 0 : 1]; }
      if (l === 29) { const p = u - 21, q = v - 13; if (p >= 0 && p < 11 && q >= 0 && q < 9) return q > 1 && q < 7 && q % 2 === 0 && p > 1 && p < (q === 6 ? 6 : 9) ? C('#8fa3b5') : C('#fffdf4'); if (q > 1 && q < 8 && p === 13) return C(q === 2 ? '#e0443f' : q === 7 ? '#5a3018' : '#f3c24a'); } return null;
    } };
  };

  /* ---------- all together ---------- */
  const MADE = { 'k-hbed': bed, 'k-hbed-m': bedding, 'k-ward': (x, z) => ward(x, z, 0), 'k-ward-o': (x, z) => ward(x, z, 1), 'k-ward-l': x => wardDoor(x, 0), 'k-ward-r': x => wardDoor(x, 1), 'k-fridge': () => fridge(0), 'k-fridge-o': () => fridge(1), 'k-fridge-d': fridgeDoor, 'k-kitchen': kitchen, 'k-books': books, 'k-desk': desk };
  // the colours with their light: what looks up is lighter, the right side darker
  function lit(q) { const { w, d, L, f } = q, on = (u, v, l) => u >= 0 && v >= 0 && l >= 0 && u < w && v < d && l < L && !!f(u, v, l); return (u, v, l) => { const c = f(u, v, l); if (!c) return null; if (!c[0].c) return c; const R = c[0], i = c[1] + (!on(u, v, l + 1) ? R.t : !on(u + 1, v, l) ? -R.s : 0); return R.c[Math.max(0, Math.min(R.c.length - 1, i))]; }; }
  const whole = v => Math.max(0, Math.round(v || 0));
  function make(n, ex = 0, ez = 0) { const q = MADE[n](whole(ex), whole(ez)); return { ...q, at: lit(q) }; }
  // what a thing is made of: [picture, how far to its right, how far to its front, its round shadow, how far turned, how far up]
  const FOR = { bed: 'k-hbed', 'f-wardrobe': 'k-ward', 'f-kitchen': 'k-kitchen', 'f-fridge': 'k-fridge', 'f-books': 'k-books', 'f-desk': 'k-desk' };
  function parts(q) {
    const k = FOR[q.n]; if (!k) return null; if (q.n === 'bed') return [[k, 0, 0, 20], ['k-hbed-m', 0, 0, 0, 0, -(q.dip || 0)]]; if (!(q.open > .004)) return [[k, 0, 0, { 'k-ward': 10, 'k-kitchen': 11, 'k-fridge': 11, 'k-books': 8, 'k-desk': 11 }[k]]];
    const t = q.open * 1.95, c = Math.cos(t), s = Math.sin(t); if (k === 'k-fridge') return [[k + '-o', 0, 0, 11], [k + '-d', 14.5 - 14.5 * c, 8.5 + 14.5 * s, 0, -t]];
    const o = WARD(whole(q.s ? q.s[0] * 8.5 : 0)), a = (o.m - o.l) / 2, b = (o.r - o.m) / 2, m = o.w / 2; return [[k + '-o', 0, 0, 10], [k + '-l', o.l - m + a * c, 8.5 + a * s, 0, t, 11], [k + '-r', o.r - m - b * c, 8.5 + b * s, 0, -t, 11]];
  }
  // for make.js. vox: puts a solid thing on the sheet, read: an old picture
  function all(vox, read) { const p = read('f-fridge'); note = { w: p.w, h: p.h, d: p.d }; return Object.keys(MADE).map(n => { const q = make(n); return vox(n, q.w, q.d, q.L, q.at); }); }
  // the small pictures in the editor, seen a little from above
  function icons(pic) { return [['bed', ['k-hbed', 'k-hbed-m'], 'i-hbed'], ...Object.entries(FOR).slice(1).map(([n, k]) => [n, [k], n])].map(([, L, name]) => { const Q = L.map(k => make(k)), { w, d } = Q[0], T = Math.max(...Q.map(q => q.L)), h = T + Math.ceil(d * .5), o = pic(w, h, () => null); for (let v = 0; v < d; v++) for (let l = 0; l < T; l++) for (let u = 0; u < w; u++) for (const q of Q) { const c = l < q.L && q.at(u, v, l); if (c) o.d[(h - 1 - l - Math.floor((d - 1 - v) * .5)) * w + u] = c[3] === 255 ? c : [c[0], c[1], c[2], 255]; } let t = 0; while (t < h && !o.d.slice(t * w, t * w + w).some(Boolean)) t++; return [name, { w, h: h - t, d: o.d.slice(t * w) }]; }); }
  // which colours of it you can change (craft.js)
  const main = Object.fromEntries(Object.keys(MADE).map(n => [n, { set: new Set((n === 'k-hbed-m' ? B : /fridge/.test(n) ? K : n === 'k-kitchen' ? G : W).c.map(c => c[0] << 16 | c[1] << 8 | c[2])) }]));
  return { all, icons, make, parts, main, FOR, names: Object.keys(MADE), has: n => n in MADE };
})();
