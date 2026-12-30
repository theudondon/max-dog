// The 2.5D picture, square by square. x to the right, z towards you, h up. The back wall of the room is at z = 0, the garden and the world lie behind it (z < 0).
// Cam: x z (who it follows), yaw, k (how much floor you see, 1 = straight from above), q (0 = flat, more = things far away get smaller), row (where the feet stand), m (zoom: 1 = one square is one square)
// Every square of the screen is a straight line through the world: P(d) = A + B d. So floors, walls, roofs and solid things all come from the same sum and always fit together.
const tall_ = k => k <= .6 ? 1 : Math.max(.1, 1 - (k - .6) / .4 * .9);   // how tall things look: seen from above they lie flat
function Scene(px, SW, atlas, W = 130, H = 282) {
  const R = atlas.r, MID = atlas.mid, BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
  // colours as numbers. Slots you can repaint: wall 1, rug 2, bed 3, bowl 4, and people 5.. (skin hair top low shoe)
  const ids = new Map(), RGB = [[0, 0, 0]], SLOT = [0], GLOW = [0], base = px.length / 4, T = new Uint16Array(base + (window.Craft ? Craft.rows(base / SW) * SW : 0));
  // 1 to 6: the wall colours of the house. After them the same six for every other paint: a room with its own colour (hue) counts on from there
  const HU = typeof HUES === 'undefined' ? 0 : HUES.length; for (let h = 0; h <= HU; h++) for (let s = 0; s < 6; s++) { const g = h ? 9 + h : 1; if (!h) ids.set(65536 + 254 * 256 + s, RGB.length); GLOW.push(0); RGB.push([g, 254, s]); SLOT.push(g * 16 + s); }
  for (let i = 0; i < base; i++) { const a = px[i * 4 + 3]; if (!a) continue; const c = px[i * 4] << 16 | px[i * 4 + 1] << 8 | px[i * 4 + 2], glow = a === 254 ? 1 : 0, key = c + glow * 16777216; let n = ids.get(key); if (!n) { n = RGB.length; ids.set(key, n); GLOW.push(glow); RGB.push([c >> 16, c >> 8 & 255, c & 255]); SLOT.push((c >> 8 & 255) === 254 ? (c >> 16) * 16 + (c & 255) : 0); } T[i] = n; }
  const vox = typeof VOX === 'undefined' ? {} : VOX.colours(RGB, SLOT, GLOW);   // the colours of the blocks (vox.js)
  const own = window.Craft ? Craft.start({ RGB, SLOT, GLOW, T, SW, rows: base / SW }) : null;   // any colour, any size (craft.js)
  const hex = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  // round 42: free colours for what he puts on. So other clothes, or a photo on the wall, only paint their own rows again (rewear) and not the whole sheet: that was 70 MB each time, too much for a phone
  const SPARE = own ? 2400 : 0, sp0 = RGB.length; let sp = sp0; const extra = []; for (let i = 0; i < SPARE; i++) { RGB.push([0, 0, 0]); SLOT.push(0); GLOW.push(0); }
  const N = RGB.length; let buf, sh, zb, id, gr, out, who; const room_ = () => { buf = new Uint16Array(W * H); sh = new Uint8Array(W * H); zb = new Float32Array(W * H); id = new Uint16Array(W * H); gr = new Uint8Array(W * H); out = new Uint32Array(W * H); who = new Uint8Array(W * H); }; room_();
  // the rows from `from` on are new in px. Gives back false when there are more new colours than fit
  function rewear(px, from) {
    if (!own) return false; for (const k of extra) ids.delete(k); extra.length = 0; sp = sp0;
    for (let i = from * SW; i < base; i++) { const a = px[i * 4 + 3]; if (!a) { T[i] = 0; continue; } const c = px[i * 4] << 16 | px[i * 4 + 1] << 8 | px[i * 4 + 2], glow = a === 254 ? 1 : 0, key = c + glow * 16777216; let n = ids.get(key); if (!n) { if (sp >= N) return false; n = sp++; ids.set(key, n); extra.push(key); GLOW[n] = glow; RGB[n] = [c >> 16, c >> 8 & 255, c & 255]; SLOT[n] = (c >> 8 & 255) === 254 ? (c >> 16) * 16 + (c & 255) : 0; own.dirty.push(n); } T[i] = n; }
    own.wet.push([from, base / SW - from]); for (const k of MIPS.keys()) { const r = R[k.slice(0, -2)]; if (!r || r[1] >= from && r[1] < base / SW) MIPS.delete(k); } return true;
  }
  let LUT = [], lutKey = '', redo = null;
  // the light. pop 0 = everything the same. More = the dog and the people keep full colour and what is behind them goes soft, step by step.
  // Kinds: 0 lit, 1 shade, 2 things, then the same three in haze (3-5, 6-8, 9-11), 12 dog and people, 13 ground in the sun, 14 their light edge, 15 the clear gap round them (few-colour looks)
  const lum = v => (v[0] * .3 + v[1] * .59 + v[2] * .11) / 255, mix = (a, b, t) => a.map((q, i) => q + (b[i] - q) * t);
  // only: just these colours, for one small picture (icon). The big list for the scene stays as it is
  function colours(paint, tone, night, pop = 0, soft = .5, only) {
    const key = JSON.stringify([paint, tone, night, pop, soft]); if (!only && key === lutKey) { if (own?.dirty.length) { for (const n of new Set(own.dirty)) redo(n); own.log.push(...own.dirty); own.dirty.length = 0; } return; } if (only) LUT = [{}, {}, {}]; else { lutKey = key; if (own) { own.log.push(...own.dirty); own.dirty.length = 0; } LUT = Array.from({ length: pop ? 16 : 3 }, () => new Uint32Array(N * 16)); } const to = tone && tone.map(hex), m = to ? to.length - 1 : 0, few = m === 1, dusk = night === 'dusk', low = dusk && to.map((q, i) => q.map(v => Math.round(v * [1, .8, .72, .8][i]))); if (dusk) night = false; // dusk: a dark look, the room in darker shades than the dog and people
    const mist = night ? [44, 58, 104] : [196, 226, 206];
    redo = n => {
      let c = RGB[n]; if (SLOT[n]) c = hex(((SLOT[n] >> 4 > 9 ? PAINT.wall[HUES[(SLOT[n] >> 4) - 10]] : paint[SLOT[n] >> 4]) || [])[SLOT[n] & 15] || '#ff00ff');
      for (let K = 0; K < LUT.length; K++) {
        const star = K === 12 || K === 14, d = star ? 2 : K >= 13 ? 0 : K % 3, far = K < 12 ? (K / 3 | 0) / 3 : 0;
        let v = d === 1 ? c.map((q, i) => q * [.7, .74, .8][i]) : c;
        if (K === 13) v = c.map((q, i) => Math.min(255, q + (q * [.04, .035, .015][i] + [2, 2, 0][i]) * (1 - .75 * Math.max(0, lum(v) * 2 - 1)))); else if (pop && K === 0) v = c.map((q, i) => q * (1 - pop * [.05, .04, .02][i]));
        if (K === 12 && !night) { const l = lum(c) * 255; v = c.map(q => clamp(l + (q - l) * 1.12, 0, 255)); }
        if (K === 14) v = mix(c, night ? [186, 204, 255] : [255, 240, 200], night ? .5 : .52);
        if (night) { const l = lum(v) * 255, up = d === 2, a = star ? [214, 204, 214] : up ? (pop ? [118, 132, 184] : [150, 160, 200]) : [96, 116, 176], z = star ? [16, 18, 34] : up ? (pop ? [20, 24, 46] : [30, 34, 54]) : [14, 18, 40], k = star ? .72 : .45; v = v.map((q, i) => clamp(Math.pow((q * k + l * (1 - k)) / 255, star ? 1.05 : 1.12) * a[i] + z[i], 0, 255)); }
        if (night && GLOW[n]) { const l = lum(c); v = [255, 176 + l * 60, 70 + l * 90]; } else if (far && !to) { const l = lum(v) * 255; v = mix(v.map(q => q + (l - q) * .1 * far * pop), mist, far * soft * pop); }
        for (let b = 0; b < 16; b++) {
          let o = v;
          if (to) {
            const l0 = clamp(lum(v), 0, 1); let l, hard = m === 1 ? 1.5 : 3.2;
            if (!pop) l = night ? (d === 2 ? l0 : l0 * .8) : d === 2 ? clamp(l0 * 1.25 - .08, 0, 1) : d ? .3 + l0 * .5 : Math.min(1, .46 + l0 * .58);
            else if (dusk) { l = K === 14 ? 1 : K === 12 ? clamp(l0 * 1.25 + .06, 0, 1) : K === 15 ? 0 : clamp((l0 - .1) * (d === 1 ? .8 : 1.06) + (K === 13 ? .1 : 0), 0, 1) * (1 - far * .3); hard = star ? 5 : 3.6; }
            else if (star) { l = K === 14 ? (few ? (night ? 1 : 0) : night ? 1 : lum(c) > .56 ? .36 : clamp(l0 * 1.2, 0, 1)) : few ? clamp((l0 - .47) * 3 + .5, 0, 1) : clamp((l0 - .4) * 1.5 + .42, 0, 1); hard = few ? 4 : 5; }
            else if (K === 15) l = night ? 0 : 1;
            else if (night && GLOW[n]) l = 1; else if (night) l = clamp(l0 * (few ? .5 : .62), 0, 1) * (1 - far * .35);
            else { const q = clamp((l0 - .16) * 1.5, 0, 1), h = (few ? [.56, .36, .1] : [.5, .36, .34])[d] + (few ? .14 : .1) * far; l = K === 13 ? (few ? 1 : .74 + q * .4) : Math.min(1, h + q * (1.06 - h)); if (few) hard = 1.25; }
            const f = Math.pow(l, .92) * m, t = m === 1 ? clamp((f - .5) * hard + .5, 0, 1) : clamp((f % 1 - .5) * hard + .5, 0, 1); o = (low && !star ? low : to)[Math.min(m, Math.floor(f) + (t > BAY[b] ? 1 : 0))];
          }
          LUT[K][n * 16 + b] = 255 << 24 | o[2] << 16 | o[1] << 8 | o[0];
        }
      }
    }; if (only) for (const n of only) redo(n); else for (let n = 1; n < N; n++) redo(n);
  }
  const mod = (a, n) => ((a % n) + n) % n, mir = (a, n) => { a = mod(a, 2 * n); return a < n ? a : 2 * n - 1 - a; };
  const tex = (r, u, v) => T[(r[1] + v) * SW + r[0] + u];
  // smaller copies of a picture for when you zoom out: each square is the one it has most of, so nothing flickers
  const MIPS = new Map();
  function mip(n, lev) {
    const key = n + '/' + lev; let q = MIPS.get(key); if (q) return q; const r = R[n];
    if (!lev) { q = { w: r[2], h: r[3], t: new Uint16Array(r[2] * r[3]) }; for (let y = 0; y < r[3]; y++) for (let x = 0; x < r[2]; x++) q.t[y * r[2] + x] = tex(r, x, y); }
    else { const p = mip(n, lev - 1), w = Math.max(1, Math.ceil(p.w / 2)), h = Math.max(1, Math.ceil(p.h / 2)); q = { w, h, t: new Uint16Array(w * h) }; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const L = [[0, 0], [1, 0], [0, 1], [1, 1]].map(([a, b]) => { const X = Math.min(p.w - 1, x * 2 + a), Y = Math.min(p.h - 1, y * 2 + b); return p.t[Y * p.w + X]; }), on = L.filter(Boolean); if (on.length < 2) continue; let best = on[0], c = 0; for (const v of on) { const k = on.filter(o => o === v).length; if (k > c) { c = k; best = v; } } q.t[y * w + x] = best; } }
    MIPS.set(key, q); return q;
  }
  const lev = s => s > .62 ? 0 : s > .31 ? 1 : 2;
  const ang = (h, yaw) => { let a = mod(h - yaw, 2 * Math.PI) / Math.PI * 4; const s = Math.round(a) % 8; return [['back', 0], ['back3', 1], ['side', 1], ['front3', 1], ['front', 0], ['front3', 0], ['side', 0], ['back3', 0]][s]; };
  // where the clouds stand when nobody says so (the pictures behind the games)
  const airs = c => { const y = c.yaw; return [y * 150 + 45, y * 130 + 90, y * 100 + 20, c.q > 1e-5 ? c.Yd - c.Z * c.k / c.q : -1e6]; };
  let C = {};   // the camera of this frame, worked out once
  function setCam(c) { const cs = Math.cos(c.yaw), sn = Math.sin(c.yaw), Z = c.m || 1, k = c.k; return { x: c.x, z: c.z, k, q: Math.max(0, c.q), cs, sn, fx: sn, fz: -cs, rx: cs, rz: sn, Yd: Math.round(c.row), X0: W / 2, Z, hs: tall_(k), yaw: c.yaw }; }
  function at(x, z, c, h = 0) { const o = c.fx === undefined ? setCam(c) : c, ax = x - o.x, az = z - o.z, dx = ax * o.cs + az * o.sn, dz = ax * o.sn - az * o.cs, g = 1 + o.q * dz; if (g < .08) return null; const s = o.Z / g; return { x: W / 2 + dx * s, y: o.Yd - (o.k * dz + h * o.hs) * s, s, d: dz }; }
  // s: { cam, map (what the ground is), faces (walls, roofs), things, paint, tone, night, rug, sun ... }
  function draw(s) {
    const c = C = setCam(s.cam), { k, q, fx, fz, rx, rz, Yd, X0, Z, hs } = c, M = s.map, G = M.tex.map(n => n && { r: R[n], m: [0, 1, 2].map(l => mip(n, l)) }), above = clamp((k - .74) / .12, 0, 1); c.rooms = s.rooms;
    colours(s.paint, s.tone, s.night, s.pop || 0, s.soft); who.fill(0); sh.fill(0); id.fill(0); gr.fill(0);
    const hor = q > 1e-5 ? Yd - Z * k / q : -1e6, air = s.air || airs(c), LAY = ['near', 'far', 'high'].map((n, i) => [R['air-' + n], air[i], Make.AIR[n]]), HILL = R['air-hill'], BLUE = R['air-blue'], fl = mip('floor', 0), ru = mip(s.rug?.n || 'rug', 0), RU = s.rug || null, swap = c.cs * c.cs, x1 = M.x, z1 = M.z, mw = M.w, mh = M.h, cell = M.cell, map = M.d;
    // the ground
    for (let y = 0; y < H; y++) {
      const v = (Yd - y - .5) / Z, den = k - q * v, sky = den <= k * .06;
      if (sky) { const ty = clamp(Math.round(y - hor) + 118, 0, 124), up = Math.round(y - air[3]); for (let x = 0; x < W; x++) { const i = y * W + x; let n = ty > 103 ? tex(HILL, mod(Math.floor(x - X0 + c.yaw / Math.max(q, .0045) + 45), 200), ty - 104) : 0; for (const [r, u, low] of LAY) { if (n) break; const v = up + low + r[3]; if (v >= 0 && v < r[3]) n = tex(r, mod(Math.floor(x - X0 + u), r[2]), v); } buf[i] = n || tex(BLUE, 0, ty); zb[i] = 1e8; } continue; }
      const dz = v / den, g = (1 + q * dz) / Z, L = g > 3.2 ? 2 : g > 1.6 ? 1 : 0, sq = L ? 1 << L : 1;
      for (let x = 0; x < W; x++) {
        const i = y * W + x, dx = (x + .5 - X0) * g, wx = c.x + rx * dx + fx * dz, wz = c.z + rz * dx + fz * dz, b = BAY[(y & 3) * 4 + (x & 3)]; zb[i] = dz; gr[i] = 1;
        const mx = Math.floor((wx - x1) / cell), mz = Math.floor((wz - z1) / cell), e = map[clamp(mz, 0, mh - 1) * mw + clamp(mx, 0, mw - 1)], t0 = e & 127, t = s.nofloor && (t0 === 7 || t0 === 10 || t0 > 11 && t0 < 22) ? 0 : t0; let n;
        if (e & 128) sh[i] = 1;
        if (t === 7 || t > 11 && t !== 23) {        // the floor of the room, with the rug
          n = t > 11 && G[t].r[2] === 64 ? G[t].m[0].t[mod(Math.floor(wz), 64) * 64 + mod(Math.floor(wx), 64)] : (t > 11 ? G[t].m[0] : fl).t[mir(Math.floor(wz * .4), 162) * fl.w + mir(Math.floor(wx + 93.5), 187)]; if (RU) { const a = Math.floor((RU.t ? wz - RU.z : wx - RU.x) + ru.w / 2), b_ = Math.floor((RU.t ? RU.x - wx : wz - RU.z) * .4 + ru.h / 2); if (a >= 0 && a < ru.w && b_ >= 0 && b_ < ru.h) n = ru.t[b_ * ru.w + a] || n; }
          if (s.corner) { const o = s.rooms.find(o => wx > o.x1 - 1 && wx < o.x2 + 1 && wz > o.z1 - 1 && wz < o.z2 + 1), near = o ? Math.min(wz - o.z1, wx - o.x1, o.x2 - wx) : 99; if (near > -1 && near < 7 && (1 - near / 7) * .95 > b) sh[i] = 1; } else if (wz < 2 && wz > 0) sh[i] = 1;
        } else if (t === 11 && L) n = G[11].m[0].t[mod(Math.floor(wz / 5), 64) * 64 + mod(Math.floor(wx / 5), 64)]; else {
          let o = G[t]; const flat = o.r[3] === 64 && o.r[2] === 64; if (t === 0 && above > b) o = G[8]; const p = o.m[L], z_ = o === G[8] || flat ? 1 : .4;
          const flip = z_ < 1 && ((x * 7 + y * 3) % 16 + .5) / 16 > swap, A = flip ? wz : wx, B = flip ? wx : wz, S = sq;
          n = p.t[mod(Math.floor(B * z_ / S + (t === 5 || t === 23 ? s.beat || 0 : 0)), p.h) * p.w + mod(Math.floor(A / S), p.w)];
        }
        buf[i] = n;
      }
    }
    // shadows of things. With s.sun every thing throws its own outline on the floor, all one way. Under it a small round patch, so it stands
    const things = []; for (const t of s.things) { const p = at(t.x, t.z, c); if (!p) continue; const r = R[t.k] || R[t.n], big = (r ? Math.max(r[2], r[3]) : 40) * p.s; if (p.x + big < 0 || p.x - big > W || p.y - big > H || p.y + big * .6 < 0 || p.s > 6 * Z || p.d > (s.far || 900)) continue; things.push([p, t]); }
    if (s.sun && above < .5) for (const [p, t] of things) if (t.shade !== 0 && p.d < 230 / Math.min(1, Z)) cast(t, s.sun, c, M);
    for (const [p, t] of things) { if (t.shade === 0) continue; const w = (t.shade || (R[t.n] ? R[t.n][2] * .46 : 12)) * (s.sun ? .8 : 1), r = Math.ceil(w * p.s) + 2; for (let y = Math.max(0, Math.floor(p.y - r)); y <= Math.min(H - 1, p.y + r); y++) for (let x = Math.max(0, Math.floor(p.x - r)); x <= Math.min(W - 1, p.x + r); x++) { const i = y * W + x; if (!gr[i]) continue; const ax = (x + .5 - p.x - 1.5) / p.s, az = (p.y + 1 - y - .5) / p.s / k; if ((ax / w) ** 2 + (az / (w * .62)) ** 2 < 1) sh[i] = 1; } }
    // who must stay in sight: a wall, a roof or a tree in front of him opens up round him
    const star = things.find(q => q[1].star && q[1].id === 1), sx = star ? star[0].x : X0, sy = star ? star[0].y - 13 * (above < .5 ? 1 : hs) * Z : Yd - 13, hole = s.whole ? .001 : 27 * Math.max(.75, Math.sqrt(Z)), cut = s.whole ? 1e9 : s.cut || 70 / Math.max(.01, 1 - clamp((1 - Z) / .62, 0, 1));   // from far away nothing is cut off, only the hole round him stays
    c.sx = sx; c.sy = sy;
    c.hide = (x, y, d) => { const b = BAY[(y & 3) * 4 + (x & 3)]; if (d < -cut * (.75 + b * .4)) return true; if (d > -7) return false; const e = Math.hypot((x - sx) * 1.05, y - sy) / hole; return e < .72 + b * .4; };
    for (const f of s.faces) face(f, c, s);
    for (const [p, t] of things) if (t.k && R[t.k]) solid(t, c, p);
    // things that always turn to you. Near ones first: what they hide is never worked out
    things.sort((a, b) => a[0].d - b[0].d);
    for (const [p, t] of things) if (!(t.k && R[t.k])) { const n = 'a-' + t.n, q_ = R[t.n], up = t.top || (R[n] ? n : q_ && q_[3] <= 36 && q_[2] <= 40 ? t.n : null); const ab = t.h === undefined ? above : above < .5 ? 0 : 1;   // the dog and people change over in one step
      if (ab < 1 || !(up && R[up])) stand(t, p, c, s, up && R[up] ? ab : 0); if (ab > 0 && up && R[up]) lie(t, up, p, c, ab); }
    if (s.pop) light(s, c, above);
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) out[i] = LUT[sh[i]][buf[i] * 16 + (y & 3) * 4 + (x & 3)];
    return out;
  }
  // a flat piece: o one corner, u and v its two sides (the picture's bottom left, right and up). rep: the picture repeats, len squares of it per square of world. two: seen from both sides
  function face(f, c, s) {
    const { k, q, fx, fz, rx, rz, Yd, X0, Z, hs } = c, [ox, oh, oz] = f.o, [ux, uh, uz] = f.u, [vx, vh, vz] = f.v, nx = uh * vz - uz * vh, nh = uz * vx - ux * vz, nz = ux * vh - uh * vx, uu = ux * ux + uh * uh + uz * uz, vv = vx * vx + vh * vh + vz * vz, ul = Math.sqrt(uu), vl = Math.sqrt(vv);
    // where on the screen. A corner behind the eye: take the whole screen
    let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, dmin = 1e9; for (const [e, g_] of [[0, 0], [1, 0], [0, 1], [1, 1]]) { const p = at(ox + ux * e + vx * g_, oz + uz * e + vz * g_, c, oh + uh * e + vh * g_); if (!p) { a0 = 0; a1 = W; b0 = 0; b1 = H; continue; } dmin = Math.min(dmin, p.d); a0 = Math.min(a0, p.x); a1 = Math.max(a1, p.x); b0 = Math.min(b0, p.y); b1 = Math.max(b1, p.y); }
    if (f.tall) b0 = 0; if (a1 < 0 || a0 > W || b1 < 0 || b0 > H || dmin > (s.far || 900) || dmin === 1e9) return;
    const X1 = Math.max(0, Math.floor(a0)), X2 = Math.min(W, Math.ceil(a1) + 1), Y1 = Math.max(0, Math.floor(b0)), Y2 = Math.min(H, Math.ceil(b1) + 1), mid = at(ox + (ux + vx) / 2, oz + (uz + vz) / 2, c), pic = mip(f.n, f.rep || mid && mid.s < .62 ? lev(mid ? mid.s : 1) : 0), full = R[f.n], sw = pic.w / full[2], shh = pic.h / full[3], su = f.rep ? ul * (f.su || 1) : full[2], sv = f.rep ? vl * (f.sv || 1) : full[3], peek = f.peek !== 0;
    for (let y = Y1; y < Y2; y++) {
      const v = (Yd - y - .5) / Z, Ah = v / hs, Bh = (v * q - k) / hs;
      for (let x = X1; x < X2; x++) {
        const u = (x + .5 - X0) / Z, Bx = fx + rx * u * q, Bz = fz + rz * u * q, bn = Bx * nx + Bh * nh + Bz * nz; if (f.two ? Math.abs(bn) < 1e-9 : bn >= -1e-9) continue;
        const Ax = c.x + rx * u - ox, Az = c.z + rz * u - oz, ah = Ah - oh, d = -(Ax * nx + ah * nh + Az * nz) / bn; if (1 + q * d < .06) continue; const i = y * W + x; if (zb[i] <= d + (f.bias || 0)) continue;
        const px_ = Ax + Bx * d, ph = ah + Bh * d, pz = Az + Bz * d, a = (px_ * ux + ph * uh + pz * uz) / uu, b = (px_ * vx + ph * vh + pz * vz) / vv; if (a < 0 || a >= 1 || b < 0 || (b >= 1 && !f.tall)) continue; if (f.tri && Math.abs(a - .5) * 2 > 1 - b) continue; if (f.top !== undefined && b * vl > f.top) continue;
        if (peek && d < -7 && c.hide(x, y, d)) continue;
        let tu = Math.floor(a * su * sw), tv = Math.floor(b * sv * shh); if (f.rep) { tu = mod(tu, pic.w); tv = mod(tv, pic.h); } else if (f.map) { const i_ = mod(Math.floor(a * ul), 256); tu = Math.floor((i_ < 128 ? i_ : 255 - i_) * sw); } const n = pic.t[(pic.h - 1 - Math.min(pic.h - 1, tv)) * pic.w + Math.min(pic.w - 1, tu)]; if (!n) continue;
        buf[i] = f.hue && n < 7 ? n + f.hue * 6 : n; zb[i] = d; id[i] = f.id || 0; gr[i] = 0; who[i] = 0; sh[i] = f.dim ? 1 : f.thing ? 2 : f.ao & 1 && a * ul < 1.1 || f.ao & 2 && (1 - a) * ul < 1.1 ? 1 : 0;
      }
    }
  }
  const pick = (t, c) => { let n = t.n, flip = t.flip; if (t.h !== undefined) { const [a, f] = ang(t.h, c.yaw); n = `${t.n}-${a}`; if (!R[n]) n = `${t.n}-${a.replace('3', '')}`; flip = a === 'back' || a === 'front' ? 0 : f; if (R[n] === R[`${t.n}-front`] || R[n] === R[`${t.n}-back`]) flip = 0; } return [n, flip]; };
  function stand(t, p, c, s, gone) {
    const [n, flip] = pick(t, c), r = R[n]; if (!r) return; const hs = t.h === undefined ? c.hs : 1, L = lev(p.s), pic = mip(n, L), ps = p.s * (t.big || 1), sc = Math.abs(ps - 1) < .045 ? 1 : ps, m = MID[n] === undefined ? r[2] / 2 : MID[n], w = Math.max(1, Math.round(r[2] * sc)), h = Math.max(1, Math.round(r[3] * sc * hs)), gh = t.grow === undefined ? h : Math.round(h * t.grow), l = Math.round(p.x - (flip ? r[2] - m : m) * sc), b = Math.round(p.y + ((t.low || 0) - (t.y || 0)) * (sc / (t.big || 1)) * hs), dep = p.d - (t.front || 0) - (t.low || 0) / c.k - .5, tall = !t.star && !t.solid && r[3] > 58, off = Math.max(tall ? clamp((-p.d - 12) / 3, 0, 1) : 0, thin(t, p, l, b - gh, w, c)); if (off >= 1) return;
    for (let y = Math.max(0, b - gh); y < Math.min(H, b); y++) for (let x = Math.max(0, l); x < Math.min(W, l + w); x++) { const i = y * W + x; if (zb[i] < dep) continue; let u = Math.floor((x - l + .5) * pic.w / w); if (flip) u = pic.w - 1 - u; const n2 = pic.t[Math.floor((y - b + gh) * pic.h / h) * pic.w + u]; if (!n2) continue; if (gone && gone > BAY[(y & 3) * 4 + (x & 3)]) continue; if (off && off > BAY[(y & 3) * 4 + (x & 3)]) continue; buf[i] = n2; zb[i] = dep; id[i] = t.id || 0; gr[i] = 0; sh[i] = 2; who[i] = t.star || t.hot ? 1 : 0; }
  }
  // seen from above: its own picture from above, turned the way it looks. Its head points up in the picture
  function lie(t, n, p, c, on) {
    const r = R[n], L = lev(p.s), pic = mip(n, L), a = t.h === undefined ? 0 : t.h - c.yaw, ca = Math.cos(a), sa = Math.sin(a), rad = Math.hypot(r[2], r[3]) / 2 * p.s + 1, dep = p.d - (t.front || 0) - (t.star ? 14 : r[2] > 60 ? 34 : 2), cy = p.y - (t.y || 0) * p.s * c.hs, mayhide = !t.star && p.d < -7 && false;
    for (let y = Math.max(0, Math.floor(cy - rad)); y < Math.min(H, cy + rad); y++) for (let x = Math.max(0, Math.floor(p.x - rad)); x < Math.min(W, p.x + rad); x++) { const i = y * W + x; if (zb[i] < dep || on <= BAY[(y & 3) * 4 + (x & 3)] && on < 1) continue; const X = (x + .5 - p.x) / p.s, Y = (y + .5 - cy) / p.s / c.k, u = Math.floor((X * ca + Y * sa + r[2] / 2) * pic.w / r[2]), v = Math.floor((-X * sa + Y * ca + r[3] / 2) * pic.h / r[3]); if (u < 0 || v < 0 || u >= pic.w || v >= pic.h) continue; const n2 = pic.t[v * pic.w + u]; if (!n2 || mayhide && c.hide(x, y, p.d)) continue; if (!t.star && star2(x, y, t)) continue; buf[i] = n2; zb[i] = dep; id[i] = t.id || 0; gr[i] = 0; sh[i] = 2; who[i] = t.star || t.hot ? 1 : 0; }
    function star2(x, y) { return !t.solid && r[2] > 36 && c.hide(x, y, -8); }
  }
  // low things (a bush, a fern, a mushroom) turn thin while he is behind them. l, t, w: left, top and width on the screen
  const thin = (t, p, l, top, w, c) => window.Edit?.on || t.star || t.solid && !(t.id >= 60) ? 0 : .72 * clamp((-p.d - 5) / 7, 0, 1) * clamp((w / 2 + 11 * p.s - Math.abs(l + w / 2 - c.sx)) / (7 * p.s), 0, 1) * clamp((c.sy + 9 * p.s - top) / (5 * p.s), 0, 1);
  // solid things are blocks of squares, layer on layer. Each line of sight walks through the block until it meets something, so there are never gaps
  function solid(t, c, p) {
    const r = R[t.k], w = r[2], d = r[3], L = r[4], cols = r[5] || L, { k, q, cs, sn, Yd, X0, Z, hs, fx, fz, rx, rz } = c, rad = Math.hypot(w, d) / 2 * p.s * (1 + q * w), y0 = Math.max(0, Math.floor(p.y - rad * k - (L + 2) * p.s * hs * 1.15)), y1 = Math.min(H, Math.ceil(p.y + rad * k + 2)), x0 = Math.max(0, Math.floor(p.x - rad - 1)), x1 = Math.min(W, Math.ceil(p.x + rad + 1)), mayhide = !t.solid && p.d < -7, low = t.y || 0, ca = Math.cos(t.a || 0), sa = Math.sin(t.a || 0);   // t.a: how far the thing is turned
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const u = (x + .5 - X0) / Z, v = (Yd - y - .5) / Z, ax_ = c.x + rx * u - t.x, az_ = c.z + rz * u - t.z, bx_ = fx + rx * u * q, bz_ = fz + rz * u * q, Ax = ax_ * ca + az_ * sa + w / 2, Az = az_ * ca - ax_ * sa + d / 2, Ah = v / hs - low, Bx = bx_ * ca + bz_ * sa, Bz = bz_ * ca - bx_ * sa, Bh = (v * q - k) / hs;
      // where the line goes into the block and out of it
      let a = -1e9, b = 1e9; { const e = (A, B, m) => { if (Math.abs(B) < 1e-9) { if (A < 0 || A >= m) b = -1e9; return; } let t0 = -A / B, t1 = (m - A) / B; if (t0 > t1) { const s_ = t0; t0 = t1; t1 = s_; } if (t0 > a) a = t0; if (t1 < b) b = t1; }; e(Ax, Bx, w); e(Az, Bz, d); e(Ah, Bh, L); } if (a >= b || 1 + q * a < .08) continue;
      const i = y * W + x; if (zb[i] < a) continue; a += 1e-4; let X = Math.floor(Ax + Bx * a), Y = Math.floor(Az + Bz * a), l = Math.floor(Ah + Bh * a); const dX = Bx > 0 ? 1 : -1, dY = Bz > 0 ? 1 : -1, dL = Bh > 0 ? 1 : -1, iX = Math.abs(1 / Bx), iY = Math.abs(1 / Bz), iL = Math.abs(1 / Bh); let nX = ((Bx > 0 ? X + 1 : X) - Ax) / Bx, nY = ((Bz > 0 ? Y + 1 : Y) - Az) / Bz, nL = ((Bh > 0 ? l + 1 : l) - Ah) / Bh, at_ = a;
      for (let g = 0; g < 220; g++) {
        if (X < 0 || Y < 0 || l < 0 || X >= w || Y >= d || l >= L) break; const col = T[(r[1] + Math.floor(l / cols) * d + Y) * SW + r[0] + l % cols * w + X];
        if (col) { if (zb[i] < at_ - .5 || mayhide && c.hide(x, y, at_)) break; buf[i] = col; zb[i] = at_ - .4; id[i] = t.id || 0; gr[i] = 0; sh[i] = 2; who[i] = 0; break; }
        if (nX < nY && nX < nL) { X += dX; at_ = nX; nX += iX; } else if (nY < nL) { Y += dY; at_ = nY; nY += iY; } else { l += dL; at_ = nL; nL += iL; }
      }
    }
  }
  // the outline of a thing on the floor. sun: [x, z] how far the shadow goes for each step of height
  function cast(t, sun, c, M) {
    const { rx, rz, fx, fz } = c, r3 = t.k && R[t.k], [n, flip] = pick(t, c), r = r3 || R[n]; if (!r) return; const inside = (x, z) => c.rooms.findIndex(o => x > o.x1 && x < o.x2 && z > o.z1 && z < o.z2), home = inside(t.x, t.z);
    const hgt = r3 ? r3[4] : r[3] * (t.grow ?? 1), m = MID[n] === undefined ? r[2] / 2 : MID[n], hw = r3 ? Math.hypot(r3[2], r3[3]) / 2 : r[2], len = Math.hypot(sun[0], sun[1]); let px_ = -sun[1] / len, pz = sun[0] / len; if (px_ * rx + pz * rz < 0) { px_ = -px_; pz = -pz; }
    let a0 = W, a1 = 0, b0 = H, b1 = 0; for (const e of [0, 1]) for (const f of [-1, 1]) { const p = at(t.x + sun[0] * hgt * e + px_ * hw * f, t.z + sun[1] * hgt * e + pz * hw * f, c); if (!p || p.s > 6 * c.Z) return; a0 = Math.min(a0, p.x); a1 = Math.max(a1, p.x); b0 = Math.min(b0, p.y); b1 = Math.max(b1, p.y); }
    const ca = Math.cos(t.a || 0), sa = Math.sin(t.a || 0), lift = (t.y || 0) - (r3 ? 0 : t.low || 0), cols = r3 && (r3[5] || r3[4]); if (r3) { a0 -= hw * c.Z; a1 += hw * c.Z; b0 -= hw * c.k * c.Z; b1 += hw * c.k * c.Z; }
    for (let y = Math.max(0, Math.floor(b0) - 1); y < Math.min(H, b1 + 2); y++) for (let x = Math.max(0, Math.floor(a0) - 1); x < Math.min(W, a1 + 2); x++) {
      const i = y * W + x; if (!gr[i] || sh[i] || zb[i] >= 1e7) continue; const dz = zb[i], g = (1 + c.q * dz) / c.Z, dx = (x + .5 - W / 2) * g, wx = c.x + rx * dx + fx * dz, wz = c.z + rz * dx + fz * dz, a = wx - t.x, b = wz - t.z; if (inside(wx, wz) !== home) continue;
      if (r3) { for (let l = 0; l < r3[4]; l += 2) { const a_ = a - sun[0] * l, b_ = b - sun[1] * l, u = Math.floor(a_ * ca + b_ * sa + r3[2] / 2), v = Math.floor(b_ * ca - a_ * sa + r3[3] / 2); if (u >= 0 && v >= 0 && u < r3[2] && v < r3[3] && T[(r3[1] + Math.floor(l / cols) * r3[3] + v) * SW + r3[0] + l % cols * r3[2] + u]) { sh[i] = 1; break; } } continue; }
      const h = (a * sun[0] + b * sun[1]) / (len * len) - lift, u0 = Math.floor(a * px_ + b * pz + (flip ? r[2] - m : m)), u = flip ? r[2] - 1 - u0 : u0, v = r[3] - 1 - Math.floor(h / (t.grow || 1)); if (h >= 0 && u >= 0 && u < r[2] && v >= 0 && v < r[3] && T[(r[1] + v) * SW + r[0] + u]) sh[i] = 1;
    }
  }
  // sorts every square into its kind of light
  function light(s, c, above) {
    const S = s.things.filter(t => t.star).map(t => at(t.x, t.z, c)).filter(Boolean), n = S.length || 1, sx = S.reduce((a, p) => a + p.x, 0) / n, sy = S.reduce((a, p) => a + p.y, 0) / n, spread = S.length > 1 ? Math.min(60, Math.abs(S[0].x - S[1].x)) / 2 : 0, rx = (34 + spread) * c.Z, ry = (34 + spread * .4) * c.k * 1.25 * c.Z, near = (s.near ?? 14) / Math.min(1, c.Z) + above * 1e4, deep = (s.deep ?? 90) / Math.min(1, c.Z), few = !!s.tone, yz = 1 / Math.min(1, c.Z);
    // seen from a room, what is outside keeps the light it has when you are out there
    const away = (x, y, d) => { const g = (1 + c.q * d) / c.Z, dx = (x + .5 - c.X0) * g, wx = c.x + c.rx * dx + c.fx * d, wz = c.z + c.rz * dx + c.fz * d; return !s.rooms.some(o => wx > o.x1 - 9 && wx < o.x2 + 9 && wz > o.z1 - 9 && wz < o.z2 + 9); };
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i++) {
      const b = BAY[(y & 3) * 4 + (x & 3)];
      if (who[i]) { const up = !y || who[i - W], le = !x || who[i - 1], all = !s.two || ((x > W - 2 || who[i + 1]) && (y > H - 2 || who[i + W])); sh[i] = !up || !le || !all ? 14 : 12; continue; }
      if (few && ((x && who[i - 1]) || (x < W - 1 && who[i + 1]) || (y && who[i - W]) || (y < H - 1 && who[i + W]))) { sh[i] = 15; continue; }
      if (gr[i] && !sh[i] && S.length) { const e = ((x - sx) / rx) ** 2 + ((y - sy) / ry) ** 2; if (e < .35 + b * 1.05) { sh[i] = 13; continue; } }
      const sky = zb[i] >= 1e7, f = sky ? (few ? 1 : 0) : s.yard && away(x, y, zb[i]) ? clamp((zb[i] - 60 * yz) / (380 * yz), 0, 1) : s.level !== undefined && !gr[i] ? s.level : clamp((zb[i] - near) / deep, 0, 1); if (sky && !few) sh[i] = 2; else sh[i] += 3 * Math.min(3, Math.floor(f * 3 + (gr[i] ? b : .5)));
    }
  }
  // the spot on the ground under a square of the screen
  function ground(x, y) { const c = C, v = (c.Yd - y - .5) / c.Z, den = c.k - c.q * v; if (den <= c.k * .1) return null; const dz = v / den, dx = (x + .5 - c.X0) / c.Z * (1 + c.q * dz); return { x: c.x + c.rx * dx + c.fx * dz, z: c.z + c.rz * dx + c.fz * dz }; }
  function icon(n, paint, tone) { const r = R[n], o = new Uint32Array(r[2] * r[3]), keep = [LUT, redo], only = new Set(); for (let y = 0; y < r[3]; y++) for (let x = 0; x < r[2]; x++) { const v = tex(r, x, y); if (v) only.add(v); } colours(paint, tone, false, 0, .5, only); for (let y = 0; y < r[3]; y++) for (let x = 0; x < r[2]; x++) { const v = tex(r, x, y); if (v) o[y * r[2] + x] = LUT[2][v * 16 + (y & 3) * 4 + (x & 3)]; } [LUT, redo] = keep; return { w: r[2], h: r[3], px: o }; }
  // what fine.js (the same picture on the graphics chip) needs from here
  const aim = cam => C = setCam(cam), lut = s => { colours(s.paint, s.tone, s.night, s.pop || 0, s.soft); return { L: LUT, key: lutKey, N }; };
  return { get W() { return W; }, get H() { return H; }, get id() { return id; }, resize: (w, h) => { W = w; H = h; room_(); }, rewear, draw, at, icon, ground, R, MID, T, SW, mip, pick, aim, lut, thin, airs, vox, own };
}
