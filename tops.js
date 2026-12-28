// round 34. People from straight above: the head with its hair, the shoulders, arms that swing and legs that step out. Like the dogs, the head points up in the picture.
// The colours are the paint slots of make.js (5 skin, 6 hair, 7 top, 8 trousers, 9 shoes), so everybody keeps their own.
const TOPS = (() => {
  // hw: half the shoulders, hd: how deep they are, r: the head, leg / arm: how thick, st: how far a step goes. bare: short sleeves (2: a skirt)
  const B = { man: { hw: 9, hd: 4.6, r: 5.4, leg: 5.4, arm: 4.2, st: 10 }, woman: { hw: 8, hd: 4, r: 5.4, leg: 4.8, arm: 3.8, st: 9.5 }, teenboy: { hw: 8.6, hd: 4.2, r: 5.4, leg: 5.4, arm: 4, st: 10 }, teengirl: { hw: 7.6, hd: 3.8, r: 5.4, leg: 4.8, arm: 3.6, st: 9.5 }, boy: { hw: 5.8, hd: 3.4, r: 5, leg: 3.8, arm: 3, st: 7, bare: 1 }, girl: { hw: 5.4, hd: 3.4, r: 5, leg: 3.6, arm: 3, st: 7, bare: 2 }, old: { hw: 7, hd: 4.2, r: 5.2, leg: 4.6, arm: 3.8, st: 6 } };
  const W = 31, H = 35, X = 15, Y = 17;
  function person(who, style, step = '', extra) {
    const b = B[who] || B.man, d = Array(W * H).fill(null), set = (x, y, s, v) => { x = Math.floor(x + X + .5); y = Math.floor(y + Y + .5); if (x >= 0 && y >= 0 && x < W && y < H) d[y * W + x] = [s, 254, Math.max(0, Math.min(3, Math.round(v))), 255]; };
    // a round stroke, light on its upper left, dark at its edge on the right
    const limb = (x0, y0, x1, y1, w0, w1, s, dark = 0) => { const L = Math.hypot(x1 - x0, y1 - y0) || .01, m = Math.max(w0, w1) / 2 + 1; for (let y = Math.floor(Math.min(y0, y1) - m); y <= Math.max(y0, y1) + m; y++) for (let x = Math.floor(Math.min(x0, x1) - m); x <= Math.max(x0, x1) + m; x++) { const k = Math.max(0, Math.min(1, ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / (L * L))), r = (w0 + (w1 - w0) * k) / 2, a = x - x0 - (x1 - x0) * k, e = Math.hypot(a, y - y0 - (y1 - y0) * k); if (e <= r) set(x, y, s, (a < -r * .3 ? 3 : a > r * .45 ? 1 : 2) - dark); } };
    const blob = (cx, cy, rx, ry, s, f = 0) => { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) { const u = (x - cx) / rx, v = (y - cy) / ry, a = Math.atan2(v, u), e = Math.hypot(u, v) - (f ? f * Math.max(0, Math.sin(a * 7 + 1)) : 0); if (e <= 1) { const q = u * .75 + v * .65; set(x, y, s, q < -.52 ? 3 : q < .22 ? 2 : q < .72 ? 1 : 0); } } };
    const seat = step === 'seat', w = step === 'w1' ? 1 : step === 'w2' ? -1 : 0, hx = b.hw * .46;
    // legs and shoes: one in front, one behind. Standing: only the tips of the shoes
    for (const s of [-1, 1]) { const f = seat ? -1.05 : w ? -s * w : -.74, back = f > 0, y = f * b.st, sl = b.bare ? 5 : 8; limb(s * hx, 0, s * hx, y, b.leg, b.leg * .86, 8, back ? 1 : 0); if (b.bare) limb(s * hx, y * .5, s * hx, y, b.leg * .8, b.leg * .74, sl, back ? 1 : 0); const y1 = y + (back ? .6 : -1.4); for (let j = 0; j < 4; j++) for (let i = -1; i < (b.leg > 4.2 ? 3 : 2); i++) if (!(j === 0 && (i === -1 || i === 2) && b.leg > 4.2)) set(s * hx + i - (b.leg > 4.2 ? .5 : 0), y1 + j - 1.5, 9, back ? 1 : j < 2 ? 3 : i > 0 ? 1 : 2); }
    if (b.bare === 2) { blob(0, 0, b.hw * .95, b.hd + 1.6, 8); }
    // arms: the one opposite the front leg goes forward
    for (const s of [-1, 1]) { const f = seat ? -.75 : extra === 'point' && s > 0 ? 0 : w ? s * w * 1.0 : -.34, x0 = s * (b.hw - .9), hx1 = extra === 'point' && s > 0 ? s * (b.hw + 6) : s * (b.hw + (f < 0 ? .1 : 1)), y1 = f * b.st * .86, mx = s * (b.hw + 1.1), my = y1 * .5; limb(x0, 0, mx, my, b.arm, b.arm * .95, 7); limb(mx, my, hx1, y1, b.arm * .95, b.arm * .8, b.bare ? 5 : 7); limb(hx1, y1 + (y1 < 0 ? -.9 : .9) * (extra === 'point' && s > 0 ? 0 : 1), hx1, y1 + (y1 < 0 ? -1.5 : 1.2), b.arm * .8, b.arm * .72, 5); }
    blob(0, .4, b.hw, b.hd, 7);
    if (extra) { limb(-b.hw, -4, -b.hw + .5, -9, 1.2, 1.2, 9); }
    // the head: a bit of the face in front, the ears, then the hair the way it is cut
    const r = b.r, hy = -.8; blob(0, hy - .9, r * .78, r, 5); for (const s of [-1, 1]) { set(s * r - (s > 0 ? 0 : 0), hy - .5, 5, 2); set(s * r, hy + .5, 5, 1); } set(0, hy - r - 1.2, 5, 3);
    const hair = (rx, ry, cy = hy, f) => blob(0, cy, rx, ry, 6, f);
    if (style === 'long') { limb(0, hy + 1, 0, hy + r + 4, r * 1.9, r * 1.5, 6, 1); hair(r, r * .96, hy + .5); for (let y = 2; y < 9; y++) for (const x of [-2, 1]) set(x, hy + y, 6, y % 3 ? 1 : 3); }
    else if (style === 'tail') { hair(r, r * .96, hy + .4); limb(w * 1.2, hy + r + .5, w * 2.2, hy + r + 6, 3.6, 2.4, 6, 0); set(-1, hy + r, 7, 3); set(0, hy + r, 7, 2); set(1, hy + r, 7, 1); }
    else if (style === 'bun') { hair(r, r * .96, hy + .4); blob(0, hy + r + .4, 3.1, 2.9, 6); for (let i = -2; i <= 2; i++) set(i, hy + r - 2 + (Math.abs(i) === 2 ? -.6 : 0), 6, 0); }
    else if (style === 'bunches') { for (const s of [-1, 1]) { blob(s * (r + 2.1), hy + 1.6 + s * w * .6, 2.7, 3.1, 6); set(s * (r + .1), hy + 1, 7, 2); set(s * (r + .1), hy + 2, 7, 1); } hair(r, r * .96, hy + .4); for (let y = -3; y <= 5; y++) set(0, hy + y, 6, 0); }
    else if (style === 'curly') { hair(r + 1.3, r + 1, hy + .5, .14); for (let y = -5; y <= 6; y++) for (let x = -6; x <= 6; x++) if (Math.hypot(x, y) < r && (x * 5 + y * 3 + 60) % 7 < 2) set(x, hy + y + .5, 6, x + y < -1 ? 3 : 0); }
    else if (style === 'buzz') { hair(r - .5, r - .7, hy + .6); for (let i = 0; i < d.length; i++) if (d[i] && d[i][0] === 6) d[i][2] = Math.min(2, d[i][2]); }
    else if (style === 'messy') { hair(r + .3, r, hy + .3, .16); for (const [x, y] of [[-3, -3], [-2, -2], [1, -4], [2, -3], [-1, 1], [0, 2], [3, 1], [-4, 1]]) set(x, hy + y, 6, (x + y) & 1 ? 0 : 3); }
    else { hair(r, r * .94, hy + .5); for (const [x, y] of [[-1, -3], [-1, -2], [0, -1], [0, 0], [1, 1]]) set(x, hy + y, 6, 1); }   // short: the whirl on top
    // how it is cut off
    let x0 = W, x1 = 0, y0 = H, y1 = 0; d.forEach((c, i) => { if (!c) return; const x = i % W, y = i / W | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }); const a = Math.max(X - x0, x1 - X), e = Math.max(Y - y0, y1 - Y), w_ = a * 2 + 1, h_ = e * 2 + 1, o = Array(w_ * h_).fill(null);
    for (let y = 0; y < h_; y++) for (let x = 0; x < w_; x++) o[y * w_ + x] = d[(y + Y - e) * W + x + X - a] || null; return { w: w_, h: h_, d: o };
  }
  // the same in fixed colours, for the old woman in the park. c: { slot: [dark ... light] }
  const fixed = (q, c) => ({ ...q, d: q.d.map(v => { if (!v) return v; const h = c[v[0]][v[2]]; return [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).concat(255); }) });
  const OLD = { 5: ['#c98a68', '#e6aa86', '#f6c6a2', '#ffdcc0'], 6: ['#6f7072', '#93918e', '#bdb6ae', '#e6dccf'], 7: ['#3f1838', '#5c2450', '#7a3466', '#96487e'], 8: ['#3c403c', '#565a55', '#6d716a', '#868a82'], 9: ['#3a1c22', '#55262c', '#6e343a', '#8a4a4c'] };
  const STEPS = ['', '-w1', '-w2', '-seat'];
  // every step of one person: [['a-p-man', picture], ...]. name: how the person is called on the sheet
  const all = (who, style, name = who) => STEPS.map(s => ['a-p-' + name + s, person(who, style, s.slice(1))]);
  return { person, all, old: () => [['a-old1', fixed(person('old', 'bun', '', 'cane'), OLD)], ['a-old2', fixed(person('old', 'bun', '', 'point'), OLD)]] };
})();
