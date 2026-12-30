// Dolphin chase. Made in ../../design/dolphin (its own page), put together by into-app.py there. Never change this file by hand
function DolphinKit(SAVED) {
// The painter (the same as in design/ocean, under its own name). Everything is painted by hand into one small picture (px), one number per square, and that picture goes on the screen enlarged.
// So every square lies on the same grid, light and mist can be worked out square by square, and it stays fast on a phone.
// A sprite is { w, h, p }: p = its colours, one number per square, 0 = empty. A colour is 0xAABBGGRR.
const DolphinGfx = (() => {
  const MAX = 1024, TALL = 900, cv = document.createElement('canvas'); cv.width = MAX; cv.height = TALL;
  const cx = cv.getContext('2d'), img = cx.createImageData(MAX, TALL), px = new Uint32Array(img.data.buffer), S = MAX, L = new Uint8Array(MAX * TALL);
  let big = null, W = 130, H = 281; const size = (w, h) => { W = Math.min(MAX, w); H = Math.min(TALL, h); };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];

  // ---- colours
  const known = {}, col = s => typeof s === 'number' ? s : known[s] ??= (() => { let h = s.slice(1); if (h.length === 3) h = [...h].map(q => q + q).join(''); const n = parseInt(h.slice(0, 6), 16), a = h.length > 6 ? parseInt(h.slice(6), 16) : 255; return ((a << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16)) >>> 0; })();
  const mix = (a, b, k) => { k |= 0; const i = 256 - k; return (0xff000000 | ((((a & 0xff00ff) * i + (b & 0xff00ff) * k) / 256) & 0xff00ff) | ((((a & 0xff00) * i + (b & 0xff00) * k) / 256) & 0xff00)) >>> 0; };       // k: 0 to 256
  const blend = (a, b, k) => mix(col(a), col(b), Math.round(k * 256));

  // ---- making sprites
  const sprite = (w, h) => ({ w, h, p: new Uint32Array(w * h) });
  function grid(rows, pal) { const w = Math.max(...rows.map(r => r.length)), s = sprite(w, rows.length); rows.forEach((r, y) => [...r].forEach((c, x) => { if (c !== '.' && c !== ' ') s.p[y * w + x] = col(pal[c]); })); return s; }
  const each = (s, f) => { const o = sprite(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = s.p[y * s.w + x]; o.p[y * s.w + x] = c ? f(c, x, y) : 0; } return o; };
  const flipped = s => { const o = sprite(s.w, s.h); for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) o.p[y * s.w + x] = s.p[y * s.w + s.w - 1 - x]; return o; };
  function put(to, s, x, y, over = true) { for (let j = 0; j < s.h; j++) for (let i = 0; i < s.w; i++) { const c = s.p[j * s.w + i], u = x + i, v = y + j; if (!c || u < 0 || v < 0 || u >= to.w || v >= to.h) continue; const k = v * to.w + u, a = c >>> 24; if (!over && to.p[k]) continue; to.p[k] = a === 255 || !to.p[k] ? c : mix(to.p[k], c, a) >>> 0; } return to; }
  // a smooth closed line through some points
  function curve(P, n = 8) { const o = [], m = P.length; for (let i = 0; i < m; i++) { const a = P[(i + m - 1) % m], b = P[i], c = P[(i + 1) % m], d = P[(i + 2) % m]; if (b[2]) { o.push(b); if (c[2]) continue; } for (let k = 0; k < n; k++) { const t = k / n, q = t * t, r = q * t, f = j => .5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * q + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * r); o.push([f(0), f(1)]); } } return o; }
  // fill a shape and light it from above: ramp = five colours, light to dark. o.belly: [from, ramp] another colour for the lower part; o.paint(x, y, t, ramp) may give another ramp; o.soft: less shade
  function shape(s, pts, ramp, o = {}) {
    const P = o.hard ? pts : curve(pts, o.n || 8), m = new Uint8Array(s.w * s.h); ramp = ramp.map(col); const belly = o.belly && o.belly[1].map(col);
    for (let y = 0; y < s.h; y++) { const X = [], Y = y + .5; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((a[1] <= Y) !== (b[1] <= Y)) X.push(a[0] + (Y - a[1]) / (b[1] - a[1]) * (b[0] - a[0])); } X.sort((a, b) => a - b); for (let i = 0; i + 1 < X.length; i += 2) for (let x = Math.max(0, Math.ceil(X[i] - .5)); x <= Math.min(s.w - 1, Math.floor(X[i + 1] - .5)); x++) m[y * s.w + x] = 1; }
    for (let x = 0; x < s.w; x++) for (let y = 0; y < s.h; y++) {
      if (!m[y * s.w + x]) continue; let e = y; while (e < s.h && m[e * s.w + x]) e++; const n = e - y;
      for (let j = 0; j < n; j++) { const t = n < 2 ? .4 : j / (n - 1); let r = ramp, b = o.flat !== undefined ? o.flat : j === 0 && n > 2 ? 0 : t < .3 ? 1 : t < .66 ? 2 : t < .9 || n < 5 ? 3 : 4; if (belly && t > o.belly[0]) { r = belly; b = t < o.belly[0] + .12 ? 0 : t < .9 ? 1 : 2; } const q = o.paint && o.paint(x, y + j, t, r, b); if (q === null) continue; if (typeof q === 'number') { s.p[(y + j) * s.w + x] = q; continue; } if (q) r = q.map ? q.map(col) : r; const k = (y + j) * s.w + x; if (o.under && s.p[k]) continue; if (o.in && !s.p[k]) continue; s.p[k] = r[Math.min(r.length - 1, b)]; } y = e;
    } return s;
  }
  const oval = (s, cx, cy, rx, ry, ramp, o) => { const P = []; for (let i = 0; i < 28; i++) { const a = i / 28 * 6.2832; P.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return shape(s, P, ramp, { ...o, hard: true }); };
  const dot = (s, x, y, w, h, c) => { c = col(c); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (x + i >= 0 && y + j >= 0 && x + i < s.w && y + j < s.h) s.p[(y + j | 0) * s.w + (x + i | 0)] = c; return s; };
  // twice as big with smooth stairs: turned pictures are read from this, so they do not fall apart
  function twice(s) { const o = sprite(s.w * 2, s.h * 2), g = (x, y) => x < 0 || y < 0 || x >= s.w || y >= s.h ? 0 : s.p[y * s.w + x]; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) { const c = g(x, y), a = g(x, y - 1), b = g(x + 1, y), d = g(x - 1, y), e = g(x, y + 1), k = y * 2 * o.w + x * 2; o.p[k] = d === a && d !== e && a !== b ? a : c; o.p[k + 1] = a === b && a !== d && b !== e ? b : c; o.p[k + o.w] = e === d && e !== b && d !== a ? d : c; o.p[k + o.w + 1] = b === e && b !== a && e !== d ? e : c; } return o; }
  // the bent copy of a sprite: every column goes up or down by f(x, how far along 0..1)
  const wave = (s, f, pad = 3) => { const o = sprite(s.w, s.h + pad * 2); for (let x = 0; x < s.w; x++) { const d = Math.round(f(x, x / (s.w - 1))) + pad; for (let y = 0; y < s.h; y++) { const c = s.p[y * s.w + x], v = y + d; if (c && v >= 0 && v < o.h) o.p[v * o.w + x] = c; } } return o; };
  const trim = s => { let a = s.w, b = 0, c = s.h, d = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < s.w; x++) if (s.p[y * s.w + x]) { a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); } const o = sprite(b - a + 1, d - c + 1); for (let y = 0; y < o.h; y++) for (let x = 0; x < o.w; x++) o.p[y * o.w + x] = s.p[(y + c) * s.w + x + a]; return o; };

  // ---- painting
  // o: flip, rot, kx, ky (size), fog + fk (a colour laid over it, 0..256), a (how solid, 0..256), foot (y is the feet, not the middle), glow (light it gives when it is dark)
  function blit(s, x, y, o) {
    const fk = o && o.fk | 0, fog = fk ? o.fog : 0, al = o && o.a !== undefined ? o.a : 256, p = s.p, w = s.w, h = s.h; if (al <= 0) return;
    if (!o || !o.rot && !o.kx && !o.ky) {
      const x0 = Math.round(x - w / 2), y0 = Math.round(o && o.foot ? y - h : y - h / 2), flip = o && o.flip, a = Math.max(0, -x0), b = Math.min(w, W - x0), c = Math.max(0, -y0), d = Math.min(h, H - y0); if (a >= b || c >= d) return;
      for (let j = c; j < d; j++) { let k = (y0 + j) * S + x0 + a, q = flip ? j * w + w - 1 - a : j * w + a; const st = flip ? -1 : 1; for (let i = a; i < b; i++, k++, q += st) { let v = p[q]; if (!v) continue; const e = v >>> 24; if (fk) v = mix(v, fog, fk); px[k] = e === 255 && al === 256 ? v : mix(px[k], v, e === 255 ? al : e * al >> 8); } } return;
    }
    const kx = (o.kx || 1) * (o.flip ? -1 : 1), ky = o.ky || 1, r = o.rot || 0, big = o.rot || Math.abs(kx) > 1 || ky > 1, t = big ? s.big ||= twice(s) : s, m = big ? 2 : 1, tw = t.w, th = t.h, tp = t.p, cs = Math.cos(r), sn = Math.sin(r), hw = w / 2 * Math.abs(kx), hh = h / 2 * ky; if (o.foot) y -= hh;
    const ex = Math.abs(cs) * hw + Math.abs(sn) * hh + 1, ey = Math.abs(sn) * hw + Math.abs(cs) * hh + 1, x0 = Math.max(0, Math.floor(x - ex)), x1 = Math.min(W, Math.ceil(x + ex)), y0 = Math.max(0, Math.floor(y - ey)), y1 = Math.min(H, Math.ceil(y + ey)), ax = cs / kx * m, ay = sn / kx * m, bx = -sn / ky * m, by = cs / ky * m;
    for (let v = y0; v < y1; v++) { const dy = v + .5 - y; let dx = x0 + .5 - x, a = dx * ax + dy * ay + tw / 2, b = dx * bx + dy * by + th / 2, k = v * S + x0; for (let u = x0; u < x1; u++, k++, a += ax, b += bx) { if (a < 0 || b < 0 || a >= tw || b >= th) continue; let c = tp[(b | 0) * tw + (a | 0)]; if (!c) continue; const e = c >>> 24; if (fk) c = mix(c, fog, fk); px[k] = e === 255 && al === 256 ? c : mix(px[k], c, e === 255 ? al : e * al >> 8); } }
  }
  function rect(x, y, w, h, c, a = 256) { x = Math.round(x); y = Math.round(y); const x1 = Math.min(W, x + w), y1 = Math.min(H, y + h); c = col(c); for (let v = Math.max(0, y); v < y1; v++) for (let u = Math.max(0, x), k = v * S + u; u < x1; u++, k++) px[k] = a === 256 ? c : mix(px[k], c, a); }
  function line(x, y, u, v, c, a = 256, fat = 1) { const n = Math.max(1, Math.ceil(Math.max(Math.abs(u - x), Math.abs(v - y)))); c = col(c); for (let i = 0; i <= n; i++) { const X = Math.round(x + (u - x) * i / n), Y = Math.round(y + (v - y) * i / n); for (let j = 0; j < fat; j++) { const q = X + j; if (q < 0 || Y < 0 || q >= W || Y >= H) continue; const k = Y * S + q; px[k] = a === 256 ? c : mix(px[k], c, a); } } }
  function ring(x, y, rx, ry, c, a = 256, from = 0, to = 6.2832, dash = 0, off = 0, rot = 0) { const n = Math.ceil(Math.max(rx, ry) * (to - from) * 1.15); c = col(c); let lx, ly; const cs = Math.cos(rot), sn = Math.sin(rot); for (let i = 0; i <= n; i++) { if (dash && ((i + off | 0) % (dash * 2)) >= dash) continue; const e = from + (to - from) * i / n, p = Math.cos(e) * rx, q = Math.sin(e) * ry, X = Math.round(x + p * cs - q * sn), Y = Math.round(y + p * sn + q * cs); if (X === lx && Y === ly || X < 0 || Y < 0 || X >= W || Y >= H) { lx = X; ly = Y; continue; } lx = X; ly = Y; const k = Y * S + X; px[k] = a === 256 ? c : mix(px[k], c, a); } }
  function disc(x, y, rx, ry, c, a = 256) { c = col(c); for (let v = Math.max(0, Math.ceil(y - ry)); v <= Math.min(H - 1, y + ry); v++) { const w = rx * Math.sqrt(Math.max(0, 1 - ((v - y) / ry) ** 2)); for (let u = Math.max(0, Math.round(x - w)), e = Math.min(W - 1, Math.round(x + w)), k = v * S + u; u <= e; u++, k++) px[k] = a === 256 ? c : mix(px[k], c, a); } }
  // a small bubble
  const bub = (x, y, r, c = 0xfffff4d8, a = 190) => { x = Math.round(x); y = Math.round(y); if (r < 1) return rect(x, y, 1, 1, c, a); if (r < 1.6) return rect(x, y, 2, 2, c, a); if (r < 2.7) { rect(x - 1, y - 2, 2, 1, c, a); rect(x - 1, y + 1, 2, 1, c, a); rect(x - 2, y - 1, 1, 2, c, a); rect(x + 1, y - 1, 1, 2, c, a); return; } ring(x, y, r, r, c, a); rect(x - Math.round(r * .4), y - Math.round(r * .5), r > 4 ? 2 : 1, r > 4 ? 2 : 1, 0xffffffff, a); };

  // ---- light in the dark. dark(k, colour): 0 = day, 1 = black. Call lamp() for every light first, then dark()
  let lamps = 0; const lamp = (x, y, r, k = 1) => { if (!lamps) { for (let v = 0; v < H; v++) L.fill(0, v * S, v * S + W); lamps = 1; } const q = 1 / (r * r), y0 = Math.max(0, Math.ceil(y - r)), y1 = Math.min(H - 1, y + r); for (let v = y0; v <= y1; v++) { const dy = (v - y) * (v - y), w = Math.sqrt(Math.max(0, r * r - dy)); for (let u = Math.max(0, Math.ceil(x - w)), e = Math.min(W - 1, x + w), i = v * S + u; u <= e; u++, i++) { const f = 1 - ((u - x) * (u - x) + dy) * q, n = L[i] + f * f * 255 * k; L[i] = n > 255 ? 255 : n; } } };
  function dark(k, c) { c = col(c); const max = Math.min(256, k * 256), none = !lamps; for (let v = 0; v < H; v++) for (let u = 0, i = v * S; u < W; u++, i++) { const l = none ? 0 : L[i], b = BAYER[(v & 3) * 4 + (u & 3)]; let d = max * (1 - l / 255); d = (d + b | 0) & ~15; if (d > 0) px[i] = mix(px[i], c, d > 250 ? 250 : d); } lamps = 0; }
  // every square a little towards a colour
  function wash(c, k) { c = col(c); k |= 0; if (k > 0) for (let v = 0; v < H; v++) for (let u = 0, i = v * S; u < W; u++, i++) px[i] = mix(px[i], c, k); }

  // ---- letters, five squares wide and seven tall; tiny numbers, three by five
  const F = { A: '01110 10001 10001 11111 10001 10001 10001', B: '11110 10001 11110 10001 10001 10001 11110', C: '01111 10000 10000 10000 10000 10000 01111', D: '11110 10001 10001 10001 10001 10001 11110', E: '11111 10000 11110 10000 10000 10000 11111', F: '11111 10000 11110 10000 10000 10000 10000', G: '01111 10000 10000 10011 10001 10001 01111', H: '10001 10001 11111 10001 10001 10001 10001', I: '111 010 010 010 010 010 111', J: '00111 00001 00001 00001 10001 10001 01110', K: '10001 10010 11100 10010 10001 10001 10001', L: '10000 10000 10000 10000 10000 10000 11111', M: '10001 11011 10101 10101 10001 10001 10001', N: '10001 11001 10101 10011 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', P: '11110 10001 10001 11110 10000 10000 10000', Q: '01110 10001 10001 10001 10101 10010 01101', R: '11110 10001 10001 11110 10010 10001 10001', S: '01111 10000 01110 00001 00001 00001 11110', T: '11111 00100 00100 00100 00100 00100 00100', U: '10001 10001 10001 10001 10001 10001 01110', V: '10001 10001 10001 10001 01010 01010 00100', W: '10001 10001 10001 10101 10101 11011 10001', X: '10001 01010 00100 00100 01010 10001 10001', Y: '10001 01010 00100 00100 00100 00100 00100', Z: '11111 00001 00010 00100 01000 10000 11111',
    0: '01110 10001 10001 10001 10001 10001 01110', 1: '00100 01100 00100 00100 00100 00100 01110', 2: '01110 10001 00001 00110 01000 10000 11111', 3: '11110 00001 00001 01110 00001 00001 11110', 4: '10010 10010 10010 11111 00010 00010 00010', 5: '11111 10000 11110 00001 00001 10001 01110', 6: '01110 10000 11110 10001 10001 10001 01110', 7: '11111 00001 00010 00010 00100 00100 00100', 8: '01110 10001 01110 10001 10001 10001 01110', 9: '01110 10001 10001 01111 00001 00001 01110', '!': '1 1 1 1 1 0 1', '+': '00000 00100 00100 11111 00100 00100 00000', '-': '000 000 000 111 000 000 000', '.': '0 0 0 0 0 0 1', "'": '1 1 0 0 0 0 0', '/': '001 001 010 010 010 100 100', '?': '01110 10001 00001 00110 00100 00000 00100' };
  const f = {}; for (const [k, s] of Object.entries(F)) f[k] = s.split(' ').map(r => [...r].map(Number)); const T3 = { 0: '111101101101111', 1: '010110010010111', 2: '111001111100111', 3: '111001111001111', 4: '101101111001001', 5: '111100111001111', 6: '111100111101111', 7: '111001010010010', 8: '111101111101111', 9: '111101111001111', '+': '000010111010000', x: '000101010101000', m: '000110111111101' };
  const long = (s, k = 1) => [...s].reduce((n, c) => n + (c === ' ' ? 4 : f[c] ? f[c][0].length + 1 : 0) * k, 0) - k;
  // edge: a dark edge so that words are clear on any water (words are not part of the scene, so they may have one)
  function text(s, x, y, c = 0xfff2fdff, o = {}) { s = String(s).toUpperCase(); const k = o.k || 1, all = long(s, k); x = Math.round(o.left ? x : o.right ? x - all : x - all / 2); y = Math.round(y); c = col(c); const e = col(o.edge || '#123240'), a = o.a ?? 256; for (const pass of o.edge === 0 ? [1] : [0, 1]) { let u = x; for (const q of s) { const m = f[q]; if (!m) { u += 4 * k; continue; } m.forEach((r, j) => r.forEach((b, i) => { if (!b) return; if (pass) rect(u + i * k, y + j * k, k, k, c, a); else rect(u + i * k - 1, y + j * k - 1, k + 2, k + 3, e, a); })); u += (m[0].length + 1) * k; } } return all; }
  function tiny(s, x, y, c, a = 256, k = 1) { s = String(s); x = Math.round(x - (s.length * 4 - 1) * k / 2); y = Math.round(y); const e = 0xff403212; for (const pass of [0, 1]) [...s].forEach((q, n) => { const m = T3[q]; if (m) for (let i = 0; i < 15; i++) if (m[i] === '1') pass ? rect(x + (n * 4 + i % 3) * k, y + (i / 3 | 0) * k, k, k, c, a) : rect(x + (n * 4 + i % 3) * k - 1, y + (i / 3 | 0) * k - 1, k + 2, k + 2, e, a * .8 | 0); }); }

  const last = { f: null };   // last.f: something done to the finished small picture before it goes on the screen (in the app: the one-colour looks)
  const show = (g, w, h, ox = 0, oy = 0) => { cx.putImageData(img, 0, 0, 0, 0, W, H); last.f?.(cx, { width: W, height: H }); const k = w / W; if (Math.abs(k - Math.round(k)) < .012) { g.imageSmoothingEnabled = false; g.drawImage(cv, 0, 0, W, H, ox, oy, w, h); return; }
    // while the picture moves nearer or further a square is not a whole number of dots: first enlarge it hard, then fit it softly. So all squares look the same size
    const n = Math.min(3, Math.ceil(k)), a = W * n, b = H * n; big ||= document.createElement('canvas'); if (big.width < a || big.height < b) { big.width = Math.max(big.width, a); big.height = Math.max(big.height, b); } const q = big.getContext('2d', { alpha: false }); q.imageSmoothingEnabled = false; q.drawImage(cv, 0, 0, W, H, 0, 0, a, b); g.imageSmoothingEnabled = true; g.drawImage(big, 0, 0, a, b, ox, oy, w, h); };
  // words and signs that must not grow and shrink with the picture: they are painted first, at their own size, and laid over it at the end
  let top = null; const sheet = (w, h, paint) => { const w0 = W, h0 = H; size(w, h); px.fill(0, 0, H * S); paint(); if (!top || top.width !== W || top.height !== H) { top = document.createElement('canvas'); top.width = W; top.height = H; } top.getContext('2d').putImageData(img, 0, 0, 0, 0, W, H); size(w0, h0); return top; };
  const canvas = s => { const c = document.createElement('canvas'); c.width = s.w; c.height = s.h; const x = c.getContext('2d'), m = x.createImageData(s.w, s.h); new Uint32Array(m.data.buffer).set(s.p); x.putImageData(m, 0, 0); return c; };
  return { px, S, TALL, last, size, get W() { return W; }, get H() { return H; }, BAYER, col, mix, blend, sprite, grid, each, flipped, put, curve, shape, oval, dot, twice, wave, trim, blit, rect, line, ring, disc, bub, lamp, dark, wash, text, tiny, long, show, sheet, canvas };
})();
// Everything you see in the ring game that is not water, drawn here in code. Animals look to the right.
// The plants, the boat, the big whale and the small signs come from design/ocean/art.js. New: the dolphins (a bent back, painted anew for every direction, so nothing is ever turned as a picture), Max with goggles and a toy fin, the rings, the islands.
const DolphinArt = (() => {
  const { sprite, grid, each, flipped, put, shape, oval, dot, wave, trim, col, mix, blend } = DolphinGfx, sin = Math.sin, cos = Math.cos, PI = Math.PI;
  let seed = 7; const rnd = (a = 1, b) => { seed = (seed * 16807) % 2147483647; const v = seed / 2147483647; return b === undefined ? v * a : a + v * (b - a); }, reseed = n => { seed = n * 7919 % 2147483646 + 1; };
  const A = {};
  // ---- the great whale, 200 squares long, and the one that comes up with its mouth open
  const WH = ['#7fa8d8', '#4f7cb8', '#3a639e', '#2c4d83', '#22406f'], WB = ['#f6fbff', '#dbe8f4', '#b7cde2'];
  const whale0 = (() => { const s = sprite(200, 84), body = [[18, 38], [50, 27], [95, 14], [140, 10], [180, 18], [198, 34], [196, 46], [178, 60], [140, 70], [96, 62], [52, 48]]; shape(s, [[24, 37], [8, 30], [0, 16], [16, 22], [30, 34]], WH, { hard: true }); shape(s, [[24, 40], [6, 44], [1, 56], [18, 52], [32, 43]], WH, { hard: true }); shape(s, [[70, 22], [66, 13], [84, 20]], WH, { hard: true });
    shape(s, body, WH, { belly: [.6, WB], paint: (x, y, t, r, b) => t > .66 && x > 96 && (y + Math.round((x - 96) * .06)) % 5 === 0 ? ['#9bb6d2', '#9bb6d2', '#9bb6d2'] : t < .5 && t > .06 && Math.abs(sin(x * 12.99 + y * 78.23) * 43758.5) % 1 < .025 ? ['#a9c8ec', '#a9c8ec', '#a9c8ec', '#a9c8ec', '#a9c8ec'] : undefined });
    shape(s, [[126, 58], [104, 80], [96, 82], [104, 62]], ['#8fb4de', '#5f8cc4', '#dbe8f4', '#b7cde2', '#b7cde2'], { hard: true }); for (let k = 0; k < 44; k++) dot(s, 152 + k, 42 - Math.round(sin(k / 44 * PI * .9) * 4) + (k < 8 ? 3 - (k >> 1) : 0), 1, 1, '#22406f'); dot(s, 150, 40, 5, 4, '#dbe8f4'); dot(s, 151, 40, 3, 3, '#14233f'); dot(s, 151, 40, 1, 1, '#ffffff'); dot(s, 162, 13, 6, 2, '#22406f'); return s; })();
  A.whale = [0, 1, 2, 3, 4, 5].map(i => wave(whale0, (x, k) => sin(i / 6 * 2 * PI + k * 3.6) * 7 * (1 - k) ** 1.6, 8));
  A.sting = [0, 1, 2, 3].map(i => { const s = sprite(27, 17), q = [0, 1, 3, 1][i]; shape(s, [[1 + q, 14], [3 + q, 5], [13, 1 - (q ? 1 : 0)], [24 - q, 5], [26 - q, 14], [20, 13], [13, 16], [7, 13]], ['#ffd9ff', '#e58af0', '#bd5fdc', '#9440bd', '#73309a'], { paint: (x, y, t) => t < .7 && (x + y * 2) % 9 === 0 ? ['#fff', '#ffd9ff', '#ffc2fa', '#f0a0f0', '#e58af0'] : undefined }); return s; });
  // ---- plants and corals. They stand on y = the bottom
  const PINK = ['#ffd0dc', '#ff94ad', '#f0688c', '#c94a72', '#9c375c'], ORA = ['#ffe2a8', '#ffb45c', '#f58a3c', '#d1642f', '#a34a28'], YEL = ['#fff8b8', '#ffe05a', '#f3bb38', '#cf8f2a', '#a36d24'], VIO = ['#ecd4ff', '#bd96f2', '#946ad8', '#7049b0', '#553788'], TEA = ['#d0fff0', '#76e0c4', '#3fb8a6', '#2a8c88', '#20696c'], RED = ['#ffb8a8', '#f2685c', '#d1444a', '#a53042', '#7c2438'], ROK = ['#cfc3b0', '#a39888', '#82786e', '#665d5a', '#4e4749'];
  const PAL = [PINK, ORA, YEL, VIO, TEA, RED];
  const branch = (R, n) => { reseed(n); const s = sprite(46, 44), go = (x, y, a, l, w) => { const u = x + cos(a) * l, v = y + sin(a) * l, m = Math.ceil(l * 1.6); for (let i = 0; i <= m; i++) { const X = x + (u - x) * i / m, Y = y + (v - y) * i / m, q = Math.max(2, Math.round(w)); for (let k = 0; k < q; k++) dot(s, Math.round(X) + k - (q >> 1), Math.round(Y), 1, 2, R[k === 0 ? 1 : k === q - 1 ? 3 : 2]); } if (l < 5.4) { dot(s, Math.round(u) - 1, Math.round(v) - 1, 3, 2, R[0]); return; } const k = w > 3.6 ? 3 : 2; for (let i = 0; i < k; i++) go(u, v, a + (i - (k - 1) / 2) * rnd(.6, .95) + rnd(-.16, .16), l * rnd(.68, .84), w * .72); }; go(23, 43, -PI / 2, 12, 5.4); return trim(s); };
  A.branch = PAL.slice(0, 4).map((R, i) => branch(R, 3 + i));
  A.brain = [TEA, ORA, VIO, PINK].map((R, i) => { const w = 30 + i * 3, s = sprite(w, 20); shape(s, [[0, 20], [1, 10], [w * .3, 1], [w * .7, 1], [w - 1, 10], [w, 20]], R, { paint: (x, y, t, r, b) => sin(x * .9 + sin(y * .8 + i) * 2.2) > .55 && t > .06 ? [R[1], R[3], R[3], R[4], R[4]] : undefined }); return s; });
  A.tubes = [YEL, VIO, RED].map((R, i) => { const s = sprite(32, 36); [[3, 12, 7], [11, 0, 9], [21, 8, 8], [27, 20, 5]].forEach(([x, y, w], j) => { y += (i * 5 + j * 3) % 5; for (let u = 0; u < w; u++) for (let v = y + 1; v < 36; v++) dot(s, x + u, v, 1, 1, R[u === 0 ? 1 : u < w * .45 ? 1 : u < w * .75 ? 2 : 3]); dot(s, x + 1, y, w - 2, 1, R[0]); dot(s, x, y + 1, w, 1, R[0]); dot(s, x + 1, y + 1, w - 2, 2, R[4]); }); return s; });
  A.fan = [PINK, VIO, ORA].map((R, i) => { const s = sprite(40, 34); shape(s, [[20, 34], [17, 26], [2, 18], [4, 6], [16, 0], [28, 1], [38, 9], [36, 20], [23, 26]], R, { paint: (x, y, t, r, b) => { const dx = x - 20, dy = y - 34, a = Math.atan2(dy, dx), d = Math.hypot(dx, dy); if (d > 9 && (Math.round(a * 11) + Math.round(d / 4)) % 2 === 0 && Math.round(d) % 4 !== 0) return null; } }); return s; });
  A.table = [ORA, TEA].map((R, i) => { const s = sprite(44, 22); shape(s, [[18, 22], [20, 8], [26, 8], [28, 22]], R, { hard: true }); shape(s, [[0, 5], [8, 1], [36, 0], [44, 5], [30, 11], [12, 11]], R); for (let x = 3; x < 42; x += 3) dot(s, x, 1 + (x * 7 % 3), 2, 2, R[0]); return s; });
  A.anem = [PINK, TEA, YEL].map((R, i) => [0, 1, 2].map(f => { const s = sprite(28, 20); shape(s, [[8, 20], [6, 13], [22, 13], [20, 20]], VIO, { hard: true }); for (let k = 0; k < 9; k++) { const x = 4 + k * 2.5, b = (k - 4) * .5; for (let y = 0; y < 10; y++) dot(s, Math.round(x + b * y * .3 + sin(y * .5 + f * 2.1 + k) * 1), 14 - y, 2, 1, R[y > 7 ? 0 : k % 2 ? 1 : 2]); } return s; }));
  A.grass = [['#d8f28a', '#9fd45a', '#5fa84a', '#3f7f42', '#2f6238'], TEA, YEL].map(R => [0, 1, 2].map(f => { const s = sprite(24, 24); for (let k = 0; k < 7; k++) { const h = 11 + (k * 5) % 12, x = 3 + k * 3; for (let y = 0; y < h; y++) dot(s, Math.round(x + sin(y * .2 + f * 2.1 + k * .8) * y * .13), 23 - y, y > h - 4 ? 1 : 2, 1, R[y > h - 3 ? 0 : k % 2 ? 2 : 1]); } return s; }));
  A.rock = [0, 1, 2].map(i => { const w = 26 + i * 9, s = sprite(w, 18 + i * 3); shape(s, [[0, s.h], [2, s.h * .5], [w * .3, 2], [w * .6, 0], [w - 3, s.h * .45], [w, s.h]], ROK, { n: 2 }); return s; });
  A.shell = grid(['...aaa...', '.aabbbaa.', 'abcbcbcba', 'abcbcbcbd', '.bcbcbcd.', '..bcbcd..', '...ddd...'], { a: '#fff4e0', b: '#ffcfb0', c: '#f09a88', d: '#c9706c' });
  A.sfish = grid(['....a....', '....a....', '...aab...', 'aaaabbbbb', '.aabcbbb.', '..abbbb..', '..bb.bb..', '.bb...bb.'], { a: '#ffb08a', b: '#f0705a', c: '#ffe0c0' });
  // of the dark: tubes, mushrooms and crystals that shine
  A.glowtube = [0, 1].map(i => { const s = sprite(26, 34), R = i ? ['#fff', '#ff9ee8', '#e052c0', '#8f3aa0', '#4f2670'] : ['#fff', '#9ff8ff', '#38cfe0', '#2283a8', '#1b4a78']; [[2, 10, 4], [8, 0, 5], [15, 6, 4], [21, 16, 4]].forEach(([x, y, w]) => { for (let v = y; v < 34; v++) for (let u = 0; u < w; u++) dot(s, x + u, v, 1, 1, v < y + 4 ? R[u ? 1 : 0] : u ? '#2c2a5c' : '#46447e'); dot(s, x - 1, y, w + 2, 2, R[0]); dot(s, x - 1, y + 2, w + 2, 2, R[1]); }); return s; });
  A.crystal = [0, 1].map(i => { const s = sprite(30, 32), R = i ? ['#fff0ff', '#e6a8ff', '#b36af0', '#7a40c0', '#54299a'] : ['#f0ffff', '#a8f4ff', '#5ac8f0', '#3288c8', '#22609a']; [[4, 14, 6, -3], [12, 0, 8, 0], [21, 10, 6, 3]].forEach(([x, y, w, k]) => { for (let v = 0; v < 32 - y; v++) { const q = Math.min(w, 1 + v * 1.3), c = x + w / 2 + k * (1 - v / (32 - y)); for (let u = 0; u < q; u++) dot(s, Math.round(c - q / 2) + u, y + v, 1, 1, R[u < q * .3 ? 0 : u < q * .6 ? 1 : u < q * .85 ? 2 : 3]); } }); return s; });
  A.mush = [0, 1].map(i => { const s = sprite(24, 24), R = i ? ['#fffbd0', '#ffe27a', '#f0a83a', '#a86a30', '#6b4030'] : ['#e8fff0', '#7af0b0', '#30c088', '#22806c', '#1b5558']; for (let y = 10; y < 24; y++) dot(s, 10 + Math.round(sin(y * .3)), y, 4, 1, '#54528a'); shape(s, [[1, 12], [4, 4], [12, 0], [20, 4], [23, 12], [12, 14]], R, { paint: (x, y, t) => t < .6 && (x * 5 + y * 3) % 13 < 2 ? ['#fff', '#fff', '#fff', '#fff', '#fff'] : undefined }); return s; });
  A.boat = (() => { const s = sprite(96, 66), R = ['#ff9a86', '#e8604f', '#c94a45', '#a5383d', '#7f2c36'], U = ['#fffaf0', '#f3e6cd', '#dccaa8', '#bfa980', '#a08c68']; dot(s, 46, 2, 3, 42, '#a8713c'); dot(s, 46, 2, 1, 42, '#d09a58'); shape(s, [[50, 6], [50, 36], [82, 36]], U, { hard: true }); shape(s, [[44, 12], [44, 36], [20, 36]], ['#a8e4f0', '#6fc6dc', '#4aa8c4', '#3688a8', '#3688a8'], { hard: true }); dot(s, 49, 2, 9, 5, '#ffd24f'); dot(s, 52, 4, 3, 1, '#c98a2c'); shape(s, [[2, 42], [94, 42], [84, 60], [70, 65], [26, 65], [10, 58]], R, { hard: true }); dot(s, 1, 41, 94, 4, U[0]); dot(s, 1, 44, 94, 1, U[2]); dot(s, 14, 52, 70, 2, U[0]); return s; })();
  A.gull = [grid(['w.......w', '.ww...ww.', '..wwoww..', '....w....'], { w: '#ffffff', o: '#f5f9ff' }), grid(['....w....', '.wwwowww.', 'w...w...w'], { w: '#ffffff', o: '#f5f9ff' })];

  // ---- small signs: what Max feels (the same little pictures as in the app), and what a helper gives
  const C = { r: '#ef5a63', p: '#ff9aa2', R: '#c23a48', y: '#ffd35a', u: '#fff3c9', o: '#f08a3c', k: '#26313a', w: '#ffffff', b: '#5ba5ca', c: '#a9d8ee', v: '#9a7be0', V: '#7657c0', g: '#6fae3c' };
  A.em = { heart: ['.rr.rr.', 'rprrrrr', 'rprrrrr', 'rrrrrrR', '.rrrrR.', '..rrR..', '...R...'], happy: ['..yyyyy..', '.yuuyyyy.', 'yuyyyyyyy', 'yykyyykyy', 'yykyyykyo', 'yyyyyyyyo', 'yykyyykyo', '.yykkkyo.', '..yyooo..'], laugh: ['..yyyyy..', '.yuuyyyy.', 'yykyyykyy', 'ykykykyky', 'yyyyyyyyo', 'yykkkkkyo', 'yyrrrrryo', '.yyrrryo.', '..yyooo..'], scared: ['..ccccc..', '.cwwcccc.', 'cwwwcwwwc', 'cwkwcwkwc', 'cwwwcwwwb', 'cccccccbb', 'ccckkkccb', '.cckkkcb.', '..ccbbb..'], bang: ['rrr', 'rrR', 'rrR', 'rrR', '.R.', '...', 'rrR', 'rRR'], star: ['...y...', '...y...', 'yyyuyyy', '.yyuyy.', '..yyy..', '.yyoyy.', '.y...y.'], fish: ['..bbbb..', 'b.bcbbbb', 'bbbbbwkb', 'bbbbbbbb', 'b.bbbbb.'], note: ['..vvvvv', '..v...v', '..v...v', '..v...v', '.vv..vv', 'vvv.vvv', 'vv..vv.'] };
  for (const k in A.em) A.em[k] = grid(A.em[k], C);

  // ---- small fish: three builds in many colours. a light, b body, c shade, d stripe, f fin, g fin shade, w and k the eye
  const BUILD = {
    slim: [['.....ffg.....', 'f...aaaaa....', 'ff.aabbbbba..', '.ffbbdbbbwkb.', '.ffbbdbbbkkbb', 'ff.cbbdbbbbc.', 'f...cccccc...', '.....gg......'], ['.....ffg.....', '....aaaaa....', '.f.aabbbbba..', '.ffbbdbbbwkb.', '.ffbbdbbbkkbb', '.g.cbbdbbbbc.', '....cccccc...', '......gg.....']],
    round: [['.....fff.....', '....faaaa....', 'f..aabbbbaa..', 'ff.abdbbbbba.', '.ffbbddbbwkb.', '.ffbbddbbkkbb', 'gg.bbdbbbbbc.', 'g..cbbbbbbc..', '....ccccc....', '.....gg......'], ['.....fff.....', '....faaaa....', '...aabbbbaa..', '.f.abdbbbbba.', '.ffbbddbbwkb.', '.ffbbddbbkkbb', '.g.bbdbbbbbc.', '...cbbbbbbc..', '....ccccc....', '......gg.....']],
    tall: [['....ff.......', '...fffa......', '...faabaa....', 'f.aabddbba...', 'ffabbddbbda..', '.fbbbddbwkdb.', '.fbbbddbkkdbb', 'ggcbbddbbdc..', 'g.ccbddbbc...', '...gccbcc....', '...gggc......', '....gg.......'], ['....ff.......', '...fffa......', '...faabaa....', '..aabddbba...', '.fabbddbbda..', '.fbbbddbwkdb.', '.fbbbddbkkdbb', '.gcbbddbbdc..', '..ccbddbbc...', '...gccbcc....', '...gggc......', '....gg.......']],
  };
  const E = { w: '#ffffff', k: '#1b2b3f' }, KIND = {
    sprat: ['slim', { a: '#ffffff', b: '#cfeaf2', c: '#8fbfd6', d: '#7fd0e6', f: '#a6d8e6', g: '#7fb4cc' }], coral: ['round', { a: '#ffc39a', b: '#ff8f5e', c: '#dd5f45', d: '#fff0d6', f: '#ffb03e', g: '#e58a2e' }], lemon: ['tall', { a: '#fff6ae', b: '#ffdb4d', c: '#e5a72f', d: '#4b6fa8', f: '#fff0a0', g: '#e0a030' }],
    rose: ['slim', { a: '#ffd3dc', b: '#ff8fa8', c: '#d95f86', d: '#ffe9a8', f: '#ff6f91', g: '#c84d78' }], leaf: ['round', { a: '#dbf29a', b: '#9fd45a', c: '#5fa049', d: '#f6f9c8', f: '#6fbf5a', g: '#478a45' }], plum: ['tall', { a: '#dcc2ff', b: '#a884ea', c: '#7657c0', d: '#ffd86b', f: '#ff9ed0', g: '#c96aa6' }],
    sky: ['round', { a: '#bfeaff', b: '#5fc0f2', c: '#3a88cf', d: '#fff3a8', f: '#ffd24f', g: '#e0a33a' }], steel: ['slim', { a: '#dfeeff', b: '#8fb0dd', c: '#5a78b4', d: '#dff6ff', f: '#6f92cc', g: '#4c68a4' }], glim: ['slim', { a: '#e0fff6', b: '#5ff0d0', c: '#23a8a8', d: '#ffffff', f: '#38c9c0', g: '#1b8a98' }], ember: ['round', { a: '#ffe3f4', b: '#ff7ac8', c: '#b03fa8', d: '#ffd9f0', f: '#ff9ee0', g: '#8f3aa0' }],
    gold: ['round', { a: '#fffbe0', b: '#ffdf57', c: '#e8a020', d: '#ffffff', f: '#ffc22e', g: '#d8871c' }],
  };
  A.fish = {}; for (const [n, [b, c]] of Object.entries(KIND)) A.fish[n] = BUILD[b].map(r => grid(r, { ...E, ...c }));

  A.turtle = [0, 1, 2, 3].map(i => { const s = sprite(50, 34), q = [0, 4, 8, 4][i], G = ['#e3f2a6', '#a9cf62', '#7fae4b', '#5c8a40', '#466e38'], B = ['#ffdf9a', '#e8a95a', '#c98340', '#a4622f', '#824a26']; shape(s, [[10, 19], [2, 24 - q * .3], [8, 26 - q * .3], [16, 22]], G); shape(s, [[36, 14], [44, 9], [49, 13], [47, 18], [38, 19]], G); shape(s, [[7, 20], [12, 9], [24, 4], [36, 10], [41, 20], [24, 23]], B, { paint: (x, y, t) => { const u = (x + 3 + ((y / 6 | 0) % 2) * 5) % 10, v = y % 6; return t < .82 && (u === 0 || v === 4) ? ['#a4622f', '#a4622f', '#93562b', '#824a26', '#6b3c1f'] : undefined; } }); shape(s, [[9, 20], [39, 20], [36, 24], [12, 24]], ['#fff0c4', '#f0d79a', '#d8b878', '#c0a066', '#c0a066'], { hard: true }); shape(s, [[32, 20], [24, 33 - q * 1.4], [18, 32 - q * 1.4], [25, 21]], G); dot(s, 44, 12, 2, 2, '#1b2b3f'); dot(s, 44, 12, 1, 1, '#ffffff'); dot(s, 46, 16, 3, 1, '#466e38'); return s; });
  A.ray = [0, 1, 2, 3].map(i => { const s = sprite(64, 40), q = [0, 5, 0, -5][i]; for (let k = 0; k < 20; k++) dot(s, k, 20 + Math.round(sin(k * .3 + i) * 1.4), 2, 1, '#22406f'); shape(s, [[16, 20], [28, 10 + q], [34, 1 + q], [44, 12], [54, 16], [54, 24], [44, 28], [34, 39 - q], [28, 30 - q]], WH, { n: 5 }); dot(s, 56, 16, 5, 2, WH[1]); dot(s, 56, 23, 5, 2, WH[3]); return s; });

  // ---- the dolphins. A back made of 22 points; every square asks which point is nearest and how far out it lies. a = where the nose points, b = how much the body bends, f = the beat of the tail
  const FAMILY = [
    { len: 48, fat: 1, c: ['#dff1f8', '#8fc3dc', '#5f9cc2', '#3f789f', '#2f5c80', '#ffffff', '#dfeaf0', '#b3c9d6'] },                 // the big one, blue: she shows the way
    { len: 43, fat: 1.04, spots: 1, c: ['#e3ecff', '#a9b4e4', '#7f8bc8', '#5d67a3', '#464e83', '#fff8f0', '#ece2ea', '#c4bcd4'] },         // his friend, violet with spots
    { len: 32, fat: 1.12, c: ['#fff0f0', '#f4bfc6', '#dc98a8', '#b87488', '#95596e', '#fffdf8', '#fbe6e2', '#e2c0c4'] }];              // the little one, pink
  const bump = (t, m, a, z) => t < m ? a + (1 - a) * sin(t / m * PI / 2) : z + (1 - z) * cos((t - m) / (1 - m) * PI / 2) ** 1.15;
  function dolphin(o, a, b, f) {
    const S = 74, s = sprite(S, S), N = 34, L = o.len, C = o.c.map(col), P = [], c0 = Math.round(N * .4); let x = 0, y = 0;
    for (let i = 0; i <= N; i++) { const t = i / N, q = a + PI + b * (t - .4) * 1.5 + f * Math.max(0, t - .45) * 1.6; P.push([x, y, q]); x += cos(q) * L / N; y += sin(q) * L / N; }
    const ox = S / 2 - P[c0][0], oy = S / 2 - P[c0][1]; for (const p of P) { p[0] += ox; p[1] += oy; }
    const k = L / 50, up = t => (t < .08 ? 1.5 + t * 8 : t < .18 ? 2.1 + sin((t - .08) / .1 * PI / 2) * 4.8 : 8.2 * bump(t, .4, .66, .15)) * k * o.fat, lo = t => (t < .12 ? 1.5 + t * 20 : 7.8 * bump(t, .4, .5, .13)) * k * o.fat;
    // a point beside the back: t along it, v outwards (+ = back, - = belly), u further on towards the tail
    const at = (t, v, u = 0) => { const p = P[Math.max(0, Math.min(N, Math.round(t * N)))], dx = cos(p[2]), dy = sin(p[2]); return [p[0] + dx * u - dy * v, p[1] + dy * u + dx * v]; };
    const tri = (pts, c1, c2) => { let x0 = S, x1 = 0, y0 = S, y1 = 0; for (const p of pts) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); } for (let v = Math.max(0, y0 | 0); v <= Math.min(S - 1, y1); v++) for (let u = Math.max(0, x0 | 0); u <= Math.min(S - 1, x1); u++) { let inn = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, yi] = pts[i], [xj, yj] = pts[j]; if ((yi > v + .5) !== (yj > v + .5) && u + .5 < (xj - xi) * (v + .5 - yi) / (yj - yi) + xi) inn = !inn; } if (inn) s.p[v * S + u] = (u + v * 2) % 7 < 0 ? c1 : v < (y0 + y1) / 2 ? c1 : c2; } };
    // flukes and the far flipper go behind
    tri([at(.955, 0, -1.5), at(1, 8.6 * k, 6.5 * k), at(1, 7 * k, 9.4 * k), at(1, 0, 3.4 * k)], C[1], C[2]); tri([at(.955, 0, -1.5), at(1, -8 * k, 6.5 * k), at(1, -6.4 * k, 9.4 * k), at(1, 0, 3.4 * k)], C[2], C[3]);
    tri([at(.36, -4 * k), at(.36, -9.5 * k, 6 * k), at(.42, -3.6 * k)], C[4], C[4]);
    for (let v = 2; v < S - 2; v++) for (let u = 2; u < S - 2; u++) {
      let m = 1e9, j = 0; for (let i = 0; i <= N; i++) { const dx = P[i][0] - u - .5, dy = P[i][1] - v - .5, e = dx * dx + dy * dy; if (e < m) { m = e; j = i; } } if (m > 130) continue;
      const p = P[j], dx = u + .5 - p[0], dy = v + .5 - p[1], cx = cos(p[2]), cy = sin(p[2]), g = dx * cx + dy * cy, q = dy * cx - dx * cy, t = Math.max(0, Math.min(1, (j + g / (L / N)) / N)), w = q > 0 ? up(t) : lo(t); if (Math.abs(q) > w || (j === 0 || j === N) && Math.abs(g) > 1.1) continue;
      const e = q / w, seam = t < .15 ? .1 : t < .3 ? -.12 : -.08 - (t - .3) * 1.1;       // the white of the belly gets thinner towards the tail
      let c = e < seam ? (e < -.72 ? C[7] : e < seam - .34 ? C[6] : C[5]) : e > .76 ? C[0] : e > .4 ? C[1] : e > seam + .2 ? C[2] : C[3];
      if (t > .2 && t < .7 && e > seam && e < seam + .17) c = C[3]; if (o.spots && e > .1 && e < .7 && t > .3 && t < .85 && ((j * 7 + Math.round(e * 5) * 3) % 11) < 2) c = C[0];
      s.p[v * S + u] = c;
    }
    tri([at(.4, 5.6 * k * o.fat), at(.52, 13 * k, 4 * k), at(.56, 5 * k * o.fat, 1)], C[1], C[2]);                                      // the fin on the back
    tri([at(.29, -3.2 * k), at(.36, -11.5 * k, 5.5 * k), at(.38, -10 * k, 6.6 * k), at(.38, -3 * k)], C[2], C[3]);                       // the near flipper
    // a smile and an eye
    for (let i = 0; i < 7; i++) { const [mx, my] = at(.02 + i * .021, (i > 4 ? .1 + (i - 4) * .7 : -.2) * k); if (mx > 0) s.p[(my | 0) * S + (mx | 0)] = C[4]; }
    const [ex, ey] = at(.215, 1.4 * k), X = Math.round(ex - 1), Y = Math.round(ey - 1), z = k > .8 ? 3 : 2; for (let i = 0; i < z; i++) for (let j = 0; j < z; j++) s.p[(Y + i) * S + X + j] = 0xff33241a; s.p[Y * S + X + (cos(a) > 0 ? 1 : 0)] = 0xffffffff;
    return s;
  }
  // kept once painted. 40 directions, 7 bends, 5 beats
  const DIR = 40, kept = FAMILY.map(() => new Map()); A.pose = (who, a, b = 0, f = 0) => { const i = ((Math.round(a / 2 / PI * DIR) % DIR) + DIR) % DIR, j = Math.max(-3, Math.min(3, Math.round(b * 3))), k = Math.max(-2, Math.min(2, Math.round(f * 2))), n = i * 100 + (j + 3) * 10 + k + 2; let s = kept[who].get(n); if (!s) kept[who].set(n, s = dolphin(FAMILY[who], i / DIR * 2 * PI, j / 3 * .95, k / 2 * .6)); return s; };
  A.FAMILY = FAMILY;

  // ---- Max: his own pictures, turned to look right, with swimming goggles and a toy fin on a strap (he wants to be one of them)
  function suit(src) {
    const S = 54, crop = (s, x, y, w, h) => { const o = sprite(w, h); for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) if (y + j < s.h && x + i < s.w) o.p[j * w + i] = s.p[(y + j) * s.w + x + i]; return o; }, nose = (s, y = 8) => { for (let x = 0; x < s.w; x++) if (s.p[y * s.w + x]) return x; return 0; };
    const fin = (s, x, y) => { const R = ['#cdeef8', '#6fc3e0', '#3f98c0', '#2c7399'], f = ['....rrr', '..rrbb.', '.rbbbc.', 'rbbbcc.', 'bbbbccd', 'bbbcccd']; f.forEach((r, j) => [...r].forEach((c, i) => { if (c !== '.') dot(s, x + i, y + j, 1, 1, R['rbcd'.indexOf(c)]); })); dot(s, x + 2, y + 6, 2, 9, '#ffd23f'); dot(s, x + 3, y + 6, 1, 9, '#e09a28'); };
    const goggles = (s, x, y, n) => { dot(s, x + 4, y + 1, n, 1, '#ff7a3c'); dot(s, x + 4, y + 2, n, 1, '#d1542a'); dot(s, x, y, 5, 4, '#ff7a3c'); dot(s, x + 1, y + 1, 3, 2, '#9fe9ff'); dot(s, x + 1, y + 1, 1, 1, '#ffffff'); dot(s, x + 3, y + 2, 1, 1, '#4ea9cc'); };
    const HEAD = src('w-stand-side'), HAPPY = src('w-jump-side'), cut = Math.round(HEAD.h / 2), at = Math.round(HEAD.h * 8 / 28), hn = nose(HEAD, at), top = 14 - cut, eye = top + Math.round(5 * cut / 14), hap = Math.round(HAPPY.h * 14 / 26);   // cut: the row under his head. Small dogs are not as high (Max: 28 squares)
    const X0 = Math.max(4, Math.min(11, S - Math.max(...['w-run1-side', 'w-walk1-side', 'w-run2-side', 'w-walk2-side'].map(n => { const b = src(n); return b.w - nose(b, at); }))));   // a long dog begins further to the left, so his tail fits
    const make = (name, happy, dy = 0) => { const b = src(name), n = nose(b, at), s = sprite(S, S), X = X0, Y = 12; put(s, crop(b, 0, cut, b.w, b.h - cut), X - n, Y + 14); fin(s, X + 17, Y + 8); if (happy) { put(s, crop(HAPPY, 0, 0, 19, hap), X - 1, Y + 15 - hap + dy); dot(s, X + 7, Y + 14, 9, 2, '#e8453c'); goggles(s, X + 2, Y + Math.round((14 - hap) * .8) + 4 + dy, 11); } else { put(s, crop(HEAD, 0, 0, 17, cut + 1), X - hn, Y + top + dy); goggles(s, X + 2, Y + eye + dy, 11); } return s; };
    A.max = { swim: ['w-run1-side', 'w-walk1-side', 'w-run2-side', 'w-walk2-side'].map((n, i) => flipped(make(n, 0, i & 1))), dive: [0, 1].map(i => flipped(make(i ? 'w-walk1-side' : 'w-run1-side', 0))), happy: ['w-run1-side', 'w-walk1-side', 'w-run2-side', 'w-walk2-side'].map(n => flipped(make(n, 1))), tuck: flipped(make('w-run2-side', 1)) };
    const j = src('w-jump-side'), u = sprite(S, S); put(u, j, 11, 13); fin(u, 27, 20); goggles(u, 14, 16, 11); A.max.up = [flipped(u)]; const si = src('w-sit-side'), q = sprite(S, S); put(q, si, 11, 13); goggles(q, 13, 18, 10); A.max.sit = flipped(q);
    for (const k of ['swim', 'dive', 'happy', 'up']) A.max[k].forEach(s => { s.big ||= DolphinGfx.twice(s); });
  }

  // ---- islands, palms, a small house with a light: they stand on the line of the sea, far away
  const SAND = ['#fff3cf', '#f6dfa6', '#e2c17f', '#c9a266', '#a98452'], LEAF = ['#c8ef8a', '#8fd05a', '#5dab48', '#3f8443', '#2d653c'], HILL = ['#a9e08a', '#7cc26a', '#559f5c', '#3e8053', '#2f6447'];
  const palm = (s, x, y, h, lean) => { for (let i = 0; i < h; i++) dot(s, Math.round(x + lean * (i / h) ** 1.6), y - i, i < h * .4 ? 3 : 2, 1, i % 3 ? '#b98a56' : '#8f673f'); const X = Math.round(x + lean), Y = y - h; for (const [dx, dy, c] of [[-1, -.35, 1], [1, -.35, 1], [-.8, .5, 2], [.8, .5, 2], [-.3, -1, 0], [.4, -.9, 0]]) for (let i = 0; i < 11; i++) { const q = i / 10, u = X + dx * i, v = Y + dy * i * .5 + q * q * 5; dot(s, Math.round(u), Math.round(v), 2, i > 7 ? 1 : 2, LEAF[c + (i > 5 ? 1 : 0)]); } dot(s, X - 1, Y + 1, 2, 2, '#a4622f'); };
  A.isle = [
    (() => { const s = sprite(96, 50); shape(s, [[2, 50], [10, 44], [30, 40], [62, 40], [86, 45], [95, 50]], SAND, { hard: true }); shape(s, [[18, 45], [26, 36], [44, 32], [64, 36], [74, 44]], HILL, {}); palm(s, 34, 36, 22, -7); palm(s, 56, 36, 27, 8); palm(s, 47, 35, 16, 3); return s; })(),
    (() => { const s = sprite(130, 56); shape(s, [[0, 56], [16, 40], [34, 18], [48, 6], [60, 12], [76, 28], [98, 36], [116, 46], [130, 56]], HILL, { paint: (x, y, t, r, b) => (x * 7 + y * 13) % 23 < 2 && t < .7 ? [HILL[0], HILL[0], HILL[1], HILL[2], HILL[3]] : undefined }); shape(s, [[6, 56], [20, 51], [104, 51], [126, 56]], SAND, { hard: true }); dot(s, 86, 26, 11, 9, '#fff6e8'); dot(s, 93, 26, 4, 9, '#e6d3b8'); shape(s, [[84, 27], [91, 19], [99, 27]], ['#ff9a86', '#e8604f', '#e8604f', '#c94a45', '#a5383d'], { hard: true }); dot(s, 89, 29, 3, 3, '#ffd95a'); palm(s, 22, 50, 18, -5); palm(s, 108, 49, 16, 5); return s; })(),
    (() => { const s = sprite(40, 74), W = ['#ffffff', '#f7efe2', '#e4d6c4', '#c9b8a6', '#a89a90']; shape(s, [[2, 74], [8, 66], [30, 66], [38, 74]], ROK, { hard: true }); for (let y = 16; y < 67; y++) { const w = Math.round(5 + (y - 16) * .08); for (let x = -w; x <= w; x++) { const r = ((y - 16) / 10 | 0) % 2; dot(s, 20 + x, y, 1, 1, r ? (x < 0 ? '#e8604f' : '#c94a45') : x < -1 ? W[1] : x < 3 ? W[2] : W[3]); } } dot(s, 13, 14, 14, 2, '#4a5560'); dot(s, 15, 7, 10, 7, '#ffe98a'); dot(s, 15, 7, 1, 7, '#4a5560'); dot(s, 24, 7, 1, 7, '#4a5560'); shape(s, [[13, 7], [20, 0], [27, 7]], ['#ff9a86', '#e8604f', '#c94a45', '#a5383d', '#a5383d'], { hard: true }); return s; })(),
    (() => { const s = sprite(60, 40); shape(s, [[0, 40], [6, 22], [16, 8], [27, 2], [38, 10], [48, 24], [60, 40]], ROK, {}); shape(s, [[20, 7], [27, 1], [35, 8], [30, 13], [24, 12]], HILL, {}); return s; })()];
  // the little birds of the sea, a duck that got lost, a crab in a boat
  A.duck = grid(['....yyy...', '...yyyyy..', '...ykyyoo.', '...yyyyo..', 'y..yyyy...', 'yyyyyyyyy.', 'yuyyyyyyy.', '.yyyyyyo..', '..ooooo...'], { y: '#ffd83f', k: '#26313a', o: '#f0912c', u: '#fff3a8' });
  A.crab = [grid(['r.......r', 'rr.w.w.rr', '.r.k.k.r.', '..rrrrr..', '.rrpprrr.', '.rrrrrrr.', 'r.r...r.r'], { r: '#ef5a4a', p: '#ff9a86', w: '#ffffff', k: '#26313a' }), grid(['.........', 'r..w.w..r', 'rr.k.k.rr', '.rrrrrrr.', '.rrpprrr.', '.rrrrrrr.', 'r.r...r.r'], { r: '#ef5a4a', p: '#ff9a86', w: '#ffffff', k: '#26313a' })];
  A.dizzy = grid(['.yy...', 'y..y..', 'y.yy..', '.y....', '...yy.'], { y: '#ffe27a' });
  return Object.assign(A, { suit, flipped });
})();
// The sounds and the tune. All made here, note by note; nothing recorded. Every sea has its own tune. Under water everything sounds soft, in the air it opens up.
const DolphinSound = (() => {
  const on = () => typeof S === 'undefined' || S.sound !== false, hz = m => 440 * 2 ** ((m - 69) / 12);
  let ac, out, low, bus, wet, echo, noise, wind, windV, windF, next = 0, step = 0, mood = 0, want = 0, wild = 0, fast = 0, playing = false, wave = {};
  // one for every sea: root = lowest note, scale, bpm, four chords (as steps of the scale), and a tune of 32 half beats (. = the note before rings on, - = rest)
  const MOOD = [
    { root: 50, sc: [0, 2, 4, 7, 9], bpm: 116, ch: [0, 3, 1, 4], tune: '7 . 9 7 . 5 7 . | 8 . 7 5 . - 5 . | 7 . 9 10 . 9 7 . | 8 . 6 . 5 . - .', lead: 'round', air: .5 },
    { root: 53, sc: [0, 2, 4, 5, 7, 9, 11], bpm: 120, ch: [0, 3, 5, 4], tune: '9 . 7 . 9 11 . 9 | . 7 . 5 7 . - . | 9 . 11 . 12 11 . 9 | . 8 . 7 8 . - .', lead: 'round', air: .6 },
    { root: 48, sc: [0, 2, 4, 5, 7, 9, 10], bpm: 108, ch: [0, 6, 3, 0], tune: '7 . . 9 . 11 . . | 10 . 9 . 8 . - . | 7 . . 9 . 10 . 9 | 8 . 7 . 7 . - .', lead: 'soft', air: .8 },
    { root: 45, sc: [0, 2, 3, 5, 7, 8, 10], bpm: 104, ch: [0, 5, 2, 6], tune: '7 . . 9 . . 11 . | 12 . . 11 . 9 . . | 9 . . 8 . . 7 . | 8 . . . 6 . - .', lead: 'soft', air: 1 },
    { root: 50, sc: [0, 2, 4, 6, 7, 9, 11], bpm: 96, ch: [0, 1, 4, 0], tune: '14 . 11 . 9 . 11 . | 13 . . . 8 . - . | 11 . 13 . 15 . 14 . | 11 . . . - . 9 .', lead: 'bell', air: 1.1 },
    { root: 55, sc: [0, 2, 4, 5, 7, 9, 11], bpm: 112, ch: [0, 4, 5, 3], tune: '7 . 8 9 . 11 . 9 | 8 . . 6 . - 6 . | 9 . 10 11 . 14 . 12 | 11 . 10 . 9 . - .', lead: 'round', air: .7 }].map(q => ({ ...q, tune: q.tune.split(/[| ]+/) }));
  const deg = (q, n) => q.root + 12 * Math.floor(n / q.sc.length) + q.sc[((n % q.sc.length) + q.sc.length) % q.sc.length];
  function pulse(d) { const n = 20, re = new Float32Array(n), im = new Float32Array(n); for (let i = 1; i < n; i++) im[i] = 2 / (i * Math.PI) * Math.sin(Math.PI * i * d); return ac.createPeriodicWave(im, re); }
  // call it from a tap: Safari lets sound start only there
  function unlock() {
    try {
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)({ latencyHint: 'interactive' }); out = ac.createGain(); const c = ac.createDynamicsCompressor(); c.threshold.value = -16; c.ratio.value = 5; low = ac.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5200; bus = ac.createGain(); bus.gain.value = .8; bus.connect(low); low.connect(c); wet = ac.createGain(); wet.gain.value = 1; wet.connect(c); c.connect(out); out.connect(ac.destination);
        echo = ac.createDelay(1); echo.delayTime.value = .29; const f = ac.createGain(), w = ac.createGain(); f.gain.value = .34; w.gain.value = .3; echo.connect(f).connect(echo); echo.connect(w).connect(low);
        noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; wave = { half: pulse(.5), quarter: pulse(.25), thin: pulse(.125) };
        wind = ac.createBufferSource(); wind.buffer = noise; wind.loop = true; windF = ac.createBiquadFilter(); windF.type = 'bandpass'; windF.Q.value = .8; windF.frequency.value = 300; windV = ac.createGain(); windV.gain.value = 0; wind.connect(windF).connect(windV).connect(c); wind.start();
      }
      if (ac.state !== 'running') ac.resume(); volume();
    } catch { ac = null; }
  }
  const volume = () => { if (ac) out.gain.setTargetAtTime(on() ? .85 : 0, ac.currentTime, .03); }, now = f => { try { if (ac && ac.state === 'running' && on()) f(ac.currentTime); } catch (e) { if (window.DolphinDebug) console.error('sound', e.message); } };
  function tone(f, t, d, w = 'sine', vol = .1, o = {}) { const q = ac.createOscillator(), v = ac.createGain(); if (wave[w]) q.setPeriodicWave(wave[w]); else q.type = w; q.frequency.setValueAtTime(f, t); if (o.to) q.frequency.exponentialRampToValueAtTime(o.to, t + d); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(vol, t + (o.slow || .008)); v.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(v); v.connect(o.wet ? wet : bus); if (o.echo) v.connect(echo); q.start(t); q.stop(t + d + .02); }
  function hiss(t, d, f, vol, to, type = 'bandpass', dry = 0, slow = 0) { const q = ac.createBufferSource(), b = ac.createBiquadFilter(), v = ac.createGain(); q.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + d); v.gain.setValueAtTime(slow ? .0001 : vol, t); if (slow) v.gain.exponentialRampToValueAtTime(vol, t + slow); v.gain.exponentialRampToValueAtTime(.0001, t + d); q.connect(b).connect(v).connect(dry ? wet : bus); q.start(t, Math.random() * .5); q.stop(t + d); }
  // the tune: called every picture, plans a little ahead
  function tick() {
    if (!ac || ac.state !== 'running' || !playing) return; if (next < ac.currentTime - .5) next = ac.currentTime + .05;
    while (next < ac.currentTime + .14) {
      if (step % 8 === 0) mood = want; const q = MOOD[mood], half = 30 / (q.bpm * (1 + fast * .16 + (wild ? .3 : 0))), n = step % 32, bar = n >> 3, c = q.ch[bar], t = next;
      const m = q.tune[n]; if (m !== '.' && m !== '-') { let k = 1; while (k < 8 && q.tune[(n + k) % 32] === '.') k++; const f = hz(deg(q, +m) + 12), d = Math.min(half * k, half * 5) * .95; if (q.lead === 'bell') { tone(f, t, d + .5, 'sine', .07, { echo: 1 }); tone(f * 2.76, t, .3, 'sine', .02, { echo: 1 }); } else if (q.lead === 'soft') tone(f, t, d + .2, 'triangle', .08, { echo: 1, slow: .03 }); else { tone(f, t, Math.min(d, .38), 'sine', .1, { echo: 1 }); tone(f * 4, t, .06, 'sine', .025); } }
      if (n % 8 === 0) for (const k of [0, 2, 4]) tone(hz(deg(q, c + k) + 12), t, half * 8.2, 'triangle', .022 * q.air, { slow: half * 2 });
      if (n % 4 === 0 || (fast > .3 || wild) && n % 2 === 0) tone(hz(deg(q, c) - (q.root > 47 ? 12 : 0)), t, half * 1.7, 'triangle', .16);
      if (mood < 2 || mood === 5 || fast > .2 || wild) tone(hz(deg(q, c + [0, 2, 4, 2][n % 4]) + 24), t, .12, wild ? 'thin' : 'sine', wild ? .03 : .025, { echo: 1 });
      if (wild || fast > .45) { if (n % 4 === 0) tone(140, t, .13, 'sine', .3, { to: 44 }); if (n % 4 === 2) hiss(t, .1, 1800, .12); hiss(t, .03, 7000, .03, 0, 'highpass'); }
      next += half; step++;
    }
  }
  const PEN = [0, 2, 4, 7, 9];
  const fx = {
    // rings climb: the more in a row, the higher
    ring(n, gold) { now(t => { const f = hz(69 + PEN[n % 5] + 12 * Math.min(2, Math.floor(n / 5))); tone(f, t, .32, 'sine', .15, { echo: 1 }); tone(f * 2, t + .015, .2, 'sine', .07, { echo: 1 }); tone(f * 3, t, .05, 'sine', .03); if (gold) [0, 4, 7, 12].forEach((m, i) => tone(f * 2 ** (m / 12), t + .05 + i * .05, .3, 'quarter', .05, { echo: 1 })); }); },
    clean(m) { now(t => [0, 4, 7, 12].forEach((k, i) => tone(hz(69 + Math.min(6, m) + k), t + .08 + i * .06, .26, 'quarter', .055, { echo: 1 }))); }, miss() { now(t => tone(300, t, .16, 'triangle', .06, { to: 200 })); },
    // Into the water and out of it. These go past the filter that makes everything soft under water, or nobody would hear them.
    // k: 0 small to 1 very big. In: a slap, a deep plunge, foam, then bubbles that rise
    splash(k, his = 0) { const a = his ? 1 : .5; now(t => { hiss(t, .09, 2600, (.3 + k * .3) * a, 1200, 'bandpass', 1); hiss(t, .3 + k * .75, 1500 + k * 500, (.34 + k * .5) * a, 320, 'lowpass', 1); hiss(t + .04, .3 + k * .55, 5200, (.08 + k * .16) * a, 2400, 'highpass', 1, .03); tone(210 + k * 60, t, .2 + k * .2, 'sine', (.16 + k * .34) * a, { to: 48, wet: 1 }); if (!his) return; const n = 4 + Math.round(k * 7); for (let i = 0; i < n; i++) { const f = 260 + Math.random() * 520; tone(f, t + .16 + i * (.055 + Math.random() * .03), .07 + Math.random() * .05, 'sine', .11 * (1 - i / n * .6), { to: f * 1.9, wet: 1 }); } }); },
    // Out: the water lets go with a rush upwards, then drops fall back
    out(k) { now(t => { hiss(t, .3 + k * .3, 500, .3 + k * .34, 4200, 'bandpass', 1, .05); hiss(t + .02, .22 + k * .2, 3800, .1 + k * .12, 7000, 'highpass', 1, .04); tone(170, t, .2 + k * .12, 'sine', .14 + k * .14, { to: 520 + k * 480, wet: 1 }); const n = 4 + Math.round(k * 9); for (let i = 0; i < n; i++) { const f = 1300 + Math.random() * 1900; tone(f, t + .16 + Math.random() * (.25 + k * .4), .035, 'sine', .05, { to: f * 1.4, wet: 1 }); } }); },
    // he pulls down
    dive() { now(t => { hiss(t, .26, 620, .22, 240, 'lowpass', 1); tone(300, t, .18, 'sine', .09, { to: 130, wet: 1 }); for (let i = 0; i < 3; i++) tone(320 + i * 90, t + .05 + i * .06, .07, 'sine', .06, { to: 620 + i * 160, wet: 1 }); }); },
    // through a hoop: each one of a row higher. A pelican: it calls, its wings beat, it lets go. One more life
    hoop(n) { now(t => { const f = hz(74 + [0, 4, 7, 12][Math.min(3, n)]); tone(f, t, .4, 'sine', .16, { echo: 1, wet: 1 }); tone(f * 2, t + .02, .26, 'sine', .07, { echo: 1 }); hiss(t, .4, 900, .22, 5200, 'bandpass', 1, .04); }); },
    bird() { now(t => { for (const [d, a, b] of [[0, 620, 400], [.15, 700, 420]]) tone(a, t + d, .13, 'quarter', .1, { to: b, wet: 1 }); hiss(t, .5, 500, .2, 3600, 'bandpass', 1, .06); }); }, flap() { now(t => hiss(t, .17, 420, .24, 900, 'bandpass', 1, .05)); }, drop() { now(t => { tone(880, t, .34, 'sine', .1, { to: 300, wet: 1 }); }); },
    life() { now(t => [72, 76, 79, 84, 88].forEach((m, i) => tone(hz(m), t + i * .075, .42, 'sine', .13, { echo: 1, wet: 1 }))); },
    spin(n) { now(t => { tone(420 + n * 90, t, .2, 'triangle', .09, { to: 960 + n * 160 }); hiss(t, .2, 1800, .1, 4200); }); }, trick(n) { now(t => [0, 7].forEach((k, i) => tone(hz(81 + n * 2 + k), t + i * .06, .18, 'quarter', .05, { echo: 1 }))); }, flop() { now(t => { hiss(t, .3, 1500, .5, 500); tone(120, t, .2, 'half', .14, { to: 60 }); }); },
    // dolphins: quick clicks, and a whistle that goes up and down
    click(p = 1, v = 1) { now(t => { for (let i = 0; i < 7; i++) tone((1900 + i * 130) * p, t + i * (.045 - i * .003), .022, 'sine', .035 * v); }); }, whistle(p = 1, v = 1) { now(t => { tone(1050 * p, t, .16, 'sine', .05 * v, { to: 2300 * p, echo: 1 }); tone(2300 * p, t + .16, .2, 'sine', .045 * v, { to: 1500 * p, echo: 1 }); }); },
    jelly() { now(t => { [0, .09, .17].forEach((q, i) => tone(220 - i * 24, t + q, .16, 'sine', .15, { to: 420 - i * 50 })); hiss(t, .18, 900, .1); }); }, tick(k) { now(t => tone(k ? 990 : 740, t, .05, 'half', .035)); }, quack() { now(t => [0, .13].forEach(q => tone(520, t + q, .1, 'thin', .09, { to: 360 }))); }, bell() { now(t => { tone(1320, t, .7, 'sine', .08, { echo: 1 }); tone(1990, t, .4, 'sine', .035, { echo: 1 }); }); },
    whale() { now(t => { for (const [d, a, b, l] of [[0, 130, 210, 1], [.95, 210, 105, 1.3]]) { tone(a, t + d, l, 'sine', .2, { to: b, slow: .3, echo: 1 }); tone(a * 2.01, t + d, l, 'triangle', .05, { to: b * 2.01, slow: .3, echo: 1 }); } }); }, spout() { now(t => { hiss(t, 1.1, 700, .5, 4600); tone(160, t, .7, 'triangle', .17, { to: 1000 }); [60, 67, 72, 76, 79, 84].forEach((m, i) => tone(hz(m), t + .1 + i * .07, .24, 'half', .05, { echo: 1 })); }); },
    // a bump, a rock that breaks, a boost, a ride, a bubble that opens and one that bursts; the friends wait, the friends go
    bump() { now(t => { tone(190, t, .22, 'sine', .4, { to: 60 }); hiss(t, .16, 700, .34, 260); tone(520, t + .02, .12, 'triangle', .1, { to: 240 }); [0, .16, .3].forEach((q, i) => tone(880 - i * 130, t + .2 + q, .12, 'sine', .05, { to: 700 - i * 130 })); }); }, smash(k = 1) { now(t => { hiss(t, .2, 1200, .3 * k, 300); hiss(t, .06, 3600, .16 * k); tone(130, t, .13, 'sine', .26 * k, { to: 50 }); }); },
    boost() { now(t => { hiss(t, .6, 500, .26, 5200); tone(220, t, .4, 'quarter', .06, { to: 1320 }); [69, 76, 81].forEach((m, i) => tone(hz(m), t + .06 + i * .06, .24, 'quarter', .05, { echo: 1 })); }); }, ride() { now(t => { hiss(t, .8, 500, .26, 6000); [62, 69, 74, 78, 81, 86].forEach((m, i) => tone(hz(m), t + i * .07, .32, 'half', .05, { echo: 1 })); }); },
    bubble() { now(t => { tone(300, t, .3, 'sine', .14, { to: 900 }); tone(600, t + .1, .3, 'sine', .07, { to: 1500, echo: 1 }); }); }, burst() { now(t => { tone(900, t, .09, 'sine', .2, { to: 240 }); hiss(t, .12, 3000, .2); }); }, heart() { now(t => [72, 76, 79, 84].forEach((m, i) => tone(hz(m), t + i * .09, .4, 'sine', .1, { echo: 1 }))); },
    close() { now(t => tone(700, t, .12, 'sine', .035, { to: 1300 })); }, away() { now(t => [81, 78, 74, 69, 66, 62].forEach((m, i) => tone(hz(m), t + i * .16, .5, 'sine', .1, { echo: 1, slow: .02 }))); },
    sea() { now(t => [62, 69, 74, 81].forEach((m, i) => tone(hz(m), t + i * .1, .8, 'sine', .08, { echo: 1, slow: .03 }))); }, goal() { now(t => [76, 81, 85, 88].forEach((m, i) => tone(hz(m), t + i * .08, .25, 'quarter', .06, { echo: 1 }))); }, end() { now(t => [81, 78, 74, 76, 74].forEach((m, i) => tone(hz(m), t + i * .15, .4, 'sine', .1, { echo: 1 }))); },
  };
  return { unlock, tick, volume, fx, start(n = 0) { playing = true; step = 0; next = 0; mood = want = n; }, stop() { playing = false; }, mood(n) { want = n; }, hurry(v) { wild = v; }, pace(v) { fast = v; }, under(v) { if (ac) low.frequency.setTargetAtTime(v ? 1300 : 9000, ac.currentTime, v ? .05 : .09); }, get on() { return !!ac && ac.state === 'running'; } };
})();
// The rules of moving, and the course. No pictures here.
// x = how far, y = down, in squares. y 0 is the water line, ten squares are one metre.
// The course is not drawn by hand. Three ghosts swim ahead with exactly the same rules as Max: the first one leads, the other two look for a way of their own, as far from the others as they can. Rocks are cut open wherever a ghost swims, and nets, ships and beasts are only put where none of them is. So there is always a way through, mostly two or three, and each dolphin shows one.
const DolphinCourse = (() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, k) => a + (b - a) * k, ease = k => k * k * (3 - 2 * k), STEP = 1 / 120, NONE = 9999, WAYS = 3, SLOTS = 6;
  // how far he is, counted in seas (N.LEG squares each). In every new sea he gets clearly faster within the first quarter, and a little faster all the time
  const leg = (N, x) => { const L = Math.max(0, x - (N.FROM ?? 1e9)) / N.LEG, i = Math.floor(L); return .3 * L + .7 * (i ? i - 1 + ease(clamp((L - i) * 4)) : 0); };
  const hard = (N, x) => clamp(Math.max(0, x - (N.FROM ?? 1e9)) / N.LEG / N.HARD), pace = (N, x) => { const v = leg(N, x); return lerp(N.PACE[0], N.PACE[1], clamp(v / N.HARD) ** .85) + clamp(v - N.HARD, 0, 6) * N.MORE; };     // the speed forward hangs only on the place (and on a boost), so the same press always gives the same leap there

  // one small step. s: { x, y, v, k (a boost), sp (a whale throws him up) }. whales: their places, in order
  function step(N, s, hold, whales, on) {
    const dt = STEP, dx = pace(N, s.x) * (s.k || 1) * dt; s.x += dx;
    if (s.sp > 0) { s.sp -= dt; const k = 1 - Math.max(0, s.sp) / N.SPOUT_T; s.y = lerp(s.y0, -N.SPOUT_Y, k * k); s.v = -N.SPOUT * k; if (s.sp <= 0) { s.v = -N.SPOUT; on && on('thrown'); } return s; }
    if (whales) for (const w of whales) if (s.x >= w.x - 6 && s.x - dx < w.x - 6 && s.y > -80 && s.y < 40) { s.sp = N.SPOUT_T; s.y0 = s.y; on && on('spout', w); return s; }
    const was = s.y; let a;
    if (s.y > 0 || s.y === 0 && s.v >= 0) {
      if (hold) { const q = s.y / N.DEEP; a = N.DIVE * (1 - q * q * q * q); } else a = s.y === 0 && s.v === 0 ? 0 : -N.LIFT;
      s.v += a * dt; s.v *= 1 - N.DRAG * dt; if (s.y > N.DEEP + 8 && s.v > 0) s.v *= .86;
    } else s.v += (hold ? N.GRAV * N.HEAVY : N.GRAV) * dt;
    s.y += s.v * dt;
    if (was < 0 && s.y >= 0) { on && on('in', s.v); s.v = Math.min(s.v * N.ENTER, N.FAST); if (s.v < 34 && !hold) { s.v = 0; s.y = 0; } } else if (was >= 0 && s.y < 0) { if (s.v > -26 && !hold) { s.y = 0; s.v = 0; } else on && on('out', -s.v); }
    return s;
  }
  // the ghost: from one touch of the water to the next. wait: seconds before it dives, h: how long it holds, more: further presses under water. Gives the way it took
  function cycle(N, s, wait, h, whales, more) { const o = { ...s }, way = []; let t = 0, up = 0, deep = 0, out = -1, over = false, inn = false; while (t < 14) { const hold = !over && (t >= wait && t < wait + h || more && more.some(([a, b]) => t >= wait + h + a && t < wait + h + a + b)); step(N, o, hold, whales, e => { if (e === 'out') out = way.length; if (e === 'in') inn = true; if (e === 'spout') { over = true; if (out < 0) out = way.length; } }); way.push([o.x, o.y, hold ? 1 : 0]); up = Math.max(up, -o.y); deep = Math.max(deep, o.y); t += STEP; if (inn) break; if (t > wait + h + .3 && o.y === 0 && o.v === 0) break; } return { end: o, way, up, deep, out: out < 0 ? way.length : out }; }
  // hold so long that the leap gets this high
  function leap(N, s, top, wait = 0) { let a = 0, b = 1.35; for (let i = 0; i < 15; i++) { const m = (a + b) / 2; if (cycle(N, s, wait, m).up < top) a = m; else b = m; } return cycle(N, s, wait, b); }

  // the things that swim, float and fly in the way: parts = [dx, dy, radius], sway = how far they go up and down
  const KIND = { jelly: { parts: [[0, 0, 9]], sway: 7 }, puff: { parts: [[0, 0, 11]], sway: 5 }, bird: { parts: [[-8, 0, 13], [10, -3, 13], [0, 14, 8]], sway: 6 }, crate: { parts: [[0, -2, 8]], sway: 0 }, buoy: { parts: [[0, 2, 6], [0, -9, 5]], sway: 0 }, boat: { parts: [[-34, -9, 9], [-17, -8, 12], [0, -8, 13], [17, -8, 12], [34, -9, 9], [0, -30, 9], [0, -44, 6]], sway: 0 } };

  // the same without the long list: only a point every eight steps. For ghosts that try many ways
  function probe(N, s, wait, h, whales, more) { const o = { ...s }, pts = []; let t = 0, n = 0, inn = false, sp = false; while (t < 9) { const hold = !sp && (t >= wait && t < wait + h || more && more.some(([a, b]) => t >= wait + h + a && t < wait + h + a + b)); step(N, o, hold, whales, e => { if (e === 'in') inn = true; if (e === 'spout') sp = true; }); if (!(n++ & 7)) pts.push(o.x, o.y); t += STEP; if (inn) break; if (t > wait + h + .3 && o.y === 0 && o.v === 0) break; } return { end: o, pts }; }

  function make(N, start = 0, seed = Math.random() * 1e6) {
    N.FROM = start;
    let q = seed | 0 || 1; const rnd = (a = 1, b) => { q = (q * 1103515245 + 12345) & 0x7fffffff; const v = (q >> 8) / 0x7fffff; return b === undefined ? v * a : a + v * (b - a); }, some = k => rnd() < k, pick = l => l[Math.min(l.length - 1, rnd() * l.length | 0)];
    // ways: for every square Y = how deep that ghost is, hold = it presses there. Rock: SLOTS pieces for every square, from s0 to s1, st = what it is made of (0 rock, 1 net, 2 ship), num = how many. c0 to c1 = there is rock behind too (a cave). b0 to b1 = bitten out by a boost
    const ways = Array.from({ length: WAYS }, () => ({ Y: [], hold: [], g: { x: start, y: 0, v: 0 } }));
    const C = { start, ways, Y: ways[0].Y, num: [], s0: [], s1: [], st: [], c0: [], c1: [], b0: [], b1: [], masses: [], objs: [], picks: [], whales: [], hoops: [], free: [start], end: start, built: start, cut: 1e9 };
    let ghost = ways[0].g, n = 0, nextWhale = start + N.WHALE[0], nextPick = start + N.BOOST[0] * .8, special = 0, last = '', pack = [], busy = 0, jobs = [], aims = [];
    const lay = (W, w) => { for (const [x, y, h] of w) { const i = Math.floor(x - start); while (W.Y.length <= i) { W.Y.push(y); W.hold.push(h); } } while (C.num.length < W.Y.length) { C.num.push(0); C.c0.push(NONE); C.c1.push(-NONE); C.b0.push(NONE); C.b1.push(-NONE); for (let j = 0; j < SLOTS; j++) { C.s0.push(NONE); C.s1.push(-NONE); C.st.push(0); } } };
    const go = c => { lay(ways[0], c.way); ghost = ways[0].g = c.end; C.end = ghost.x; C.free.push(ghost.x); return c; }, under = c => c.way.slice(0, c.out), above = c => c.way.slice(c.out), one = (top, wait = 0) => go(leap(N, ghost, Math.min(top, 176), wait)), h_ = x => hard(N, x);
    const gap = x => lerp(N.GAP[0], N.GAP[1], h_(x) ** .7), apex = w => w.reduce((a, p) => p[1] < a[1] ? p : a), deepest = w => w.reduce((a, p) => p[1] > a[1] ? p : a);
    // the free room around a way: a ball of radius g rolls along it
    const room = (x, g, w) => { const Y = ways[w].Y; let a = NONE, b = -NONE; for (let u = -g; u <= g; u += 2) { const y = Y[Math.floor(x + u - start)]; if (y === undefined) continue; const k = Math.sqrt(g * g - u * u); a = Math.min(a, y - k); b = Math.max(b, y + k); } return [a, b]; };
    // the other ghosts: they try some presses, two swims deep, and take what keeps them far from the others, most of all where something will stand (aims)
    const TRY = [[0, .3], [0, .5], [0, .7], [0, .9], [0, 1.15], [.35, .5], [.35, .85], [.7, .6], [.7, 1], [1.1, .8], [0, .75, [[.42, .42]]], [0, .95, [[.5, .5], [1.45, .5]]], [0, .6, [[.4, .42], [1.2, .42], [2, .42]]], [0, 1.2, [[.5, .5]]]];
    const follow = function* (w) {
      const W = ways[w], sep = (x, y) => { let d = NONE; for (let v = 0; v < w; v++) { const q = ways[v].Y[Math.floor(x - start)]; if (q !== undefined) d = Math.min(d, Math.abs(q - y)); } return d; }, wh = C.whales.slice(-2);
      while (W.g.x < ghost.x) {
        const G2 = 2 * gap(W.g.x) + 18, A = aims.filter(a => a[0] > W.g.x - 4), worth = c => { let v = 0, m = 0, j = 0; for (let i = 0; i < c.pts.length; i += 8) { const d = sep(c.pts[i], c.pts[i + 1]); if (d < NONE) { v += Math.min(1, d / G2); m++; } } let q = m ? v / m * (c.end.x - c.x0) / 260 : 0; for (const [a, y0, y1] of A) { if (a < c.x0 || a >= c.end.x) continue; while (j < c.pts.length - 2 && c.pts[j] < a) j += 2; const y = c.pts[j + 1]; if (y0 !== undefined) { if (y > y0 && y < y1) q -= 1.6; continue; } const d = sep(a, y); if (d < NONE) q += 2.2 * Math.min(1, d / G2) ** 2; } return q; };
        let best = -1, take = TRY[2]; const len = c => (c.end.x - W.g.x) / 260;
        for (const a of TRY) { yield; const p = [a[0], a[1] * rnd(.92, 1.08), a[2]], c = probe(N, W.g, p[0], p[1], wh, p[2]); c.x0 = W.g.x; let v = worth(c), l = len(c); if (c.end.x < ghost.x - 60) { let b2 = -1, l2 = 0; for (let i = 0; i < 5; i++) { const b = TRY[(i * 3 + (rnd(3) | 0)) % TRY.length], e = probe(N, c.end, b[0], b[1], wh, b[2]); e.x0 = c.end.x; const u = worth(e) / Math.max(1, (e.end.x - e.x0) / 260); if (u > b2) { b2 = u; l2 = worth(e); l = l; e2 = e; } } v += l2; l += (e2.end.x - c.end.x) / 260; } v = v / Math.max(.6, l) + rnd(.25); if (v > best) { best = v; take = p; } }
        const c = cycle(N, W.g, take[0], take[1], wh, take[2]); lay(W, c.way); W.g = c.end; yield;
      }
    };
    let e2 = null; const aim = (x, a, b) => { aims.push([x, a, b]); return x; }, whole = (x, w, a, b) => { for (const d of [-w, -w / 2, 0, w / 2, w]) aim(x + d, a, b); };       // a, b: from where to where a way may not go there, for what cannot be cut open
    // write rock into the squares. body(x) gives [top, bottom] or nothing. Every way cuts its free room out of it, and what is left stays: so one rock can have two or three holes
    const mass = (o, x0, x1, body) => {
      x0 = Math.max(start + 2, Math.floor(x0 / 2) * 2); const m = { x0, x1, ...o }, cols = [], lumps = []; let holes = 0;
      for (let x = x0; x < x1; x++) { const i = x - start, X = x >> 1 << 1; if (ways.some(w => w.Y[i] === undefined)) break; const q = body(X); if (!q) { cols.push(null); continue; } let L = [[Math.round(q[0]), Math.round(q[1])]]; const [t, e] = L[0];
        for (let w = 0; w < WAYS; w++) { const [a, b] = room(X, o.g, w).map(Math.round), M = []; for (const [p, r] of L) { if (b <= p || a >= r) { M.push([p, r]); continue; } if (a > p) M.push([p, a]); if (b < r) M.push([b, r]); } L = M; }
        L = L.filter(([p, r]) => r - p > 5 && p < 330 && (e >= 400 || r > 5)); const old = cols[cols.length - 1]; for (const a of L) { const b = old && old.L.find(b => a[0] < b[1] && a[1] > b[0]); if (b) a.u = b.u; else lumps.push(a.u = { w: 0, a: 0 }); } for (const a of L) { a.u.a += Math.min(a[1], 330) - a[0]; if (a.u.x !== x) { a.u.x = x; a.u.w++; } } cols.push({ L, t, e }); }
      // small leftovers go: no needles and no crumbs
      const lean = Math.min(11, (x1 - x0) * .6);
      cols.forEach((c, n) => { if (!c) return; const i = x0 + n - start, { t, e } = c, L = c.L.filter(a => a.u.w >= lean && a.u.a > a.u.w * 9); if (!L.length) return; holes = Math.max(holes, L.length - 1);
        if (e >= 400 && L[0][0] === t && (L.length > 1 || L[0][1] < e)) { C.c0[i] = Math.min(C.c0[i], t); C.c1[i] = Math.max(C.c1[i], L[L.length - 1][1] < e ? 340 : L[L.length - 1][0]); } else if (L.length > 1) { C.c0[i] = Math.min(C.c0[i], L[0][1]); C.c1[i] = Math.max(C.c1[i], L[L.length - 1][0]); }
        for (const [p, r] of L) { const k = C.num[i]; if (k >= SLOTS) break; C.s0[i * SLOTS + k] = p; C.s1[i * SLOTS + k] = r; C.st[i * SLOTS + k] = o.st || 0; C.num[i]++; } });
      m.none = !cols.some((c, n) => c && C.num[x0 + n - start]);
      m.holes = holes; if (!m.none) C.masses.push(m); return m; };
    // a beast or a box, only if the way stays free of it
    const near = (x, y, r = 80) => { let d = 999; for (const { Y } of ways) for (let u = -r; u <= r; u += 2) { const v = Y[Math.floor(x + u - start)]; if (v !== undefined) d = Math.min(d, Math.hypot(u, v - y)); } return d; }, rocky = (x, y, r) => { for (let u = -r; u <= r; u += 3) { const i = Math.floor(x + u - start); for (let j = i * SLOTS, e = j + C.num[i]; j < e; j++) if (y + r > C.s0[j] && y - r < C.s1[j]) return true; } return false; };
    const thing = (k, x, y, g = 0) => { const K = KIND[k], sway = K.sway * (1 + h_(x) * 1.3); for (const [dx, dy, r] of K.parts) if (near(x + dx, y + dy) < r + sway + Math.max(g, gap(x) * (k === 'boat' ? .5 : .78))) return false; if (k !== 'boat' && rocky(x, y, 13 + sway)) return false; if (C.objs.some(o => Math.abs(o.x - x) < (o.k === 'boat' || k === 'boat' ? 74 : 34) && (Math.abs(o.y - y) < 40 || o.k === 'boat'))) return false; C.objs.push({ k, x, y, n: C.objs.length, parts: K.parts, sway, ph: rnd(6.28) }); return true; };
    const rough = (x, k, s = 9) => { const v = x / s, i = Math.floor(v), f = v - i, r = j => { const z = Math.sin(j * 91.7 + k * 13.3) * 4375.85; return z - Math.floor(z); }; return lerp(r(i), r(i + 1), ease(f)); };
    const job = f => jobs.push(f);

    // ---- what can be in the way. Each one first swims, then builds around the way it took
    const wallAt = (cx, top, w, g) => { // a stump, a mountain or a stack with steps
      const r = rnd(99), z = rnd(), steep = z < .4 ? 13 : z < .7 ? 32 : 21, lean = rnd(.75, 1.3); mass({ k: 'wall', g }, cx - 130, cx + 130, x => { const d = x - cx, u = Math.max(0, Math.abs(d) * (d < 0 ? lean : 1 / lean) - w * .7) / steep; return u > 2.3 ? null : [top + u ** 1.6 * 84 + rough(x, r) * 6 + (z > .7 ? Math.floor(u * 3) * 8 : rough(x, r + 9, 13) > .5 ? Math.min(9, u * 27) : 0), 400]; }); };
    // something that hangs in the water. A net or a ship must not be cut in two: if a way goes through it, it is a rock
    const barAt = (cx, bottom, w, g, st) => { const r = rnd(99); if (st) { let low = bottom; for (let x = cx - w - 2; x < cx + w + 2 && st; x += 3) for (let v = 0; v < WAYS; v++) { const [a, b] = room(x, g, v); if (b < (st === 2 ? -36 : -8)) continue; if (a > 26) low = Math.min(low, a); else { st = 0; break; } } if (st) bottom = low; } mass({ k: 'bar', st, g }, cx - w, cx + w, x => { const u = Math.abs(x - cx) / w; if (st === 1) return [-5, bottom]; if (st === 2) { const e = Math.min(bottom, 64); return [-30 - (u > .7 ? (u - .7) * 26 : 0), u > .96 ? 7 : 7 + (e - 7) * (1 - u ** 3.2) ** .7]; } return [-(14 + 22 * (1 - u * u) + rough(x, r) * 9), bottom - u * u * 26 - rough(x, r + 5) * 7]; }); };
    const holds = (a, b) => rnd(a, b);
    const gateAt = (p, g, top = rnd(16, 40)) => { const w = rnd(9, 17), r = rnd(99); mass({ k: 'gate', g }, p[0] - w, p[0] + w, x => { const e = Math.abs(x - p[0]) / w; return [-top + e * 12 - rough(x, r) * 6, 400]; }); }, archAt = (p, w, g) => { const r = rnd(99); mass({ k: 'arch', g }, p[0] - w, p[0] + w, x => { const e = Math.abs(x - p[0]) / w; return [p[1] - g - 30 + e * e * 16 - rough(x, r) * 8, 400]; }); };
    // a swim has two halves, under the water and over it. The half that is still empty gets something small: more often the harder it is
    const fill = (c, h, U = 1, A = 1, sure = 0) => {
      const g = gap(c.end.x), k = lerp(N.FULL[0], N.FULL[1], h), u = under(c), a = above(c), d = u.length ? deepest(u) : null, p = a.length ? apex(a) : null; let did = 0; if (U && d) aim(d[0]); if (A && p) aim(p[0]);
      if (U && d && (some(k) || sure)) { did = 1; const z = rnd(); if (d[1] > g + 26 && z < .5) { const st = h > .12 && some(.4) ? 1 : 0; if (st) whole(d[0], 20, -8 - g, 90 + g); job(() => barAt(d[0], d[1] - g, rnd(9, lerp(16, 26, h)), g, st)); } else if (z < .75 && h > .08) { const v = u[Math.floor((u.length - 1) * rnd(.4, .66))]; aim(v[0]); job(() => gateAt(v, g)); } else { const x = u[Math.floor((u.length - 1) * rnd(.3, .7))]; job(() => scatter(x[0] - 20, x[0] + 24, .9, 22, h)); } }
      if (A && p && some(k) && !(did && h < .1 && some(.7))) { if (-p[1] > g + 12) { const z = rnd(); if (z < .72 || h < .1) job(() => wallAt(p[0], p[1] + g, rnd(7, lerp(12, 24, h)), g)); else job(() => archAt(p, rnd(10, lerp(14, 26, h)), g)); } else if (-p[1] > g * .6 + 12) job(() => thing(pick(['crate', 'buoy']), p[0], 0, g * .6)); }
    };
    const FIG = {
      // over a rock
      wall(h) { const g = gap(ghost.x), c = one(rnd(g + 20, lerp(g + 44, g + 120, h))), p = apex(above(c)), w = rnd(8, lerp(14, 34, h)); aim(p[0]); job(() => wallAt(p[0], p[1] + g, w, g)); fill(c, h, 1, 0); },
      // under a net or a ship
      bar(h, st = pick([1, 2])) { const g = gap(ghost.x), c = go(cycle(N, ghost, 0, holds(.85, 1.3))), p = deepest(under(c)), w = st === 1 ? rnd(10, 26) : st === 2 ? rnd(44, 62) : rnd(16, 34); aim(p[0]); if (st) whole(p[0], w, -(st === 2 ? 36 : 8) - g, (st === 2 ? 64 : 90) + g); job(() => barAt(p[0], p[1] - g, w, g, st)); fill(c, h, 0, 1); },
      net(h) { FIG.bar(h, 1); }, ship(h) { FIG.bar(h, 2); },
      // between two rocks, one from above and one from below
      gate(h) { const g = gap(ghost.x), c = one(rnd(54, lerp(90, 160, h))), u = under(c), m = h > .4 && some(.6) ? [.28, .74] : [rnd(.34, .72)]; for (const f of m) aim(u[Math.floor((u.length - 1) * f)][0]); job(() => { for (const f of m) gateAt(u[Math.floor((u.length - 1) * f)], g); }); fill(c, h, 0, 1); },
      // a tunnel in a big rock. Harder ones go up and down
      tunnel(h) { const g = gap(ghost.x) + lerp(3, 1, h), a = rnd(.62, .95), b = rnd(.42, .52), d = rnd(.44, .56), k = h < .16 ? 1 : h < .45 ? 2 : 3, m = []; let at = b; for (let i = 1; i < k; i++) { m.push([at, d]); at += b + d; } const c = go(k === 1 ? cycle(N, ghost, 0, rnd(1.5, 2.2)) : cycle(N, ghost, 0, a, null, m)), u = under(c), y0 = Math.min(80, c.deep * .6), i0 = u.findIndex(p => p[1] > y0); if (i0 < 0) return; let i1 = u.length - 1; while (i1 > i0 && u[i1][1] < y0) i1--; const x0 = u[i0][0], x1 = u[i1][0], r = rnd(99), top = rnd(16, 34); aim((x0 + x1) / 2); aim(x0 + 20); aim(x1 - 20); job(() => mass({ k: 'tunnel', g }, x0, x1, x => { const e = Math.min(x - x0, x1 - x) / 26; return [-(top * ease(clamp(e)) + 5 + rough(x, r, 17) * 16 * clamp(e)), 400]; })); fill(c, h, 0, 1); },
      // boxes and buoys on the water: small hops
      hops(h) { const m = 3 + (h > .5 ? 1 : 0), L = [], g = gap(ghost.x), k = pick(['crate', 'buoy']); for (let i = 0; i < m; i++) L.push(apex(above(one(rnd(g + 8, g + 16))))); job(() => { for (const p of L) thing(k, p[0], 0, g * .6); }); },
      // through a hole in a rock, high over the water
arch(h) { const g = gap(ghost.x) + 1, c = one(rnd(72, lerp(110, 170, h))), p = apex(above(c)); aim(p[0]); job(() => archAt(p, rnd(12, lerp(18, 40, h)), g)); fill(c, h, 1, 0); },
      // over a boat, or below it
      boat(h) { const c = one(rnd(116, 150)), p = apex(above(c)); whole(p[0], 44, -66 - gap(p[0]) * .6, 14 + gap(p[0]) * .6); job(() => { if (!thing('boat', Math.round(p[0]), 0) && !thing('boat', Math.round(p[0]) + 8, 0) && !thing('boat', Math.round(p[0]) - 8, 0)) wallAt(p[0], p[1] + gap(p[0]), 18, gap(p[0])); }); fill(c, h, 1, 0); },
      // beasts everywhere
      beasts(h) { const a = ghost.x + 40, l = [rnd(46, 90), rnd(70, 150)]; for (const t of l) fill(one(t), h); const b = ghost.x - 20; job(() => scatter(a, b, lerp(.75, 1, h), 26, h)); },
    };
    // jellyfish and puffer fish near the way, birds over the leaps
    const scatter = (a, b, k, by, h) => { for (let x = a; x < b; x += by) { if (!some(k)) continue; const y0 = ways[Math.min(WAYS - 1, rnd(WAYS) | 0)].Y[Math.floor(x - start)]; if (y0 === undefined) continue; if (y0 < -22 && h > .12 && some(.3)) { thing('bird', x, y0 - rnd(34, 50)) || thing('bird', x, y0 - 60); continue; } for (let i = 0; i < 4; i++) { const y = clamp(y0 + pick([-1, 1]) * rnd(32, 110), 18, 236); if (thing(h > .22 && some(.5) ? 'puff' : 'jelly', x, y)) break; } } };
    const rest = (h, k = 1) => { for (let i = 0; i < k; i++) { const a = ghost.x + 20, c = one(rnd(26, lerp(38, 54, h))), b = ghost.x - 10; if (h > .3 && some(h * .8)) job(() => scatter(a, b, .5, 44, h)); if (n >= FIRST.length) fill(c, h * .8, ghost.x > nextPick ? 0 : 1, 1, 1); if (ghost.x > nextPick) { const u = under(c), p = u[u.length >> 1]; put(p[0], h); } } };
    // a boost lies on one of the ways. Sometimes another way has one too
    const put = (x, h) => { const k = ++special, w = k < 2 ? 0 : k % WAYS, kind = j => j % 2 ? 'speed' : ['ride', 'bubble'][(j / 2 - 1) % 2]; job(() => { C.picks.push({ x, y: C.at(x, w), k: kind(k), n: k }); const v = (w + 1) % WAYS; if (k > 1 && some(.5) && Math.abs(C.at(x, v) - C.at(x, w)) > 60) C.picks.push({ x, y: C.at(x, v), k: k % 2 ? 'bubble' : 'speed', n: k }); }); nextPick = x + rnd(N.BOOST[0], N.BOOST[1]); };
    function whale(h) { // an easy leap, then his back comes up exactly where the ghost touches the water
      fill(one(50), h); while (ways.some(w => w.g.x > ghost.x)) fill(one(rnd(40, 70)), h); const w = { x: ghost.x + 8, n: C.whales.length }; C.whales.push(w); const f = cycle(N, ghost, 0, 0, [w]); go(f); const a = above(f), p = a[Math.floor(a.length * .55)]; C.picks.push({ x: p[0], y: p[1], k: C.whales.length & 1 ? 'ride' : 'bubble', n: 0 }); nextWhale = ghost.x + rnd(N.WHALE[1], N.WHALE[2]); fill(one(66), h, 1, 1);
    }
    // where nothing is for too long something more is put, there where the ways lie furthest apart, and best where the water line itself is shut too: only paddling on is no way
    let full = start + 420; const crowd = to => {
      const free = lerp(N.EMPTY[0], N.EMPTY[1], h_(to)); let guard = 0;
      while (full < to && guard++ < 12) {
        const things = [...C.masses.map(m => [m.x0 + (m.k === 'wall' ? 60 : 0), m.x1 - (m.k === 'wall' ? 60 : 0)]), ...C.whales.map(w => [w.x - 90, w.x + 80])].filter(a => a[1] > full).sort((a, b) => a[0] - b[0]); let e = full, a = null;
        for (const [p, q] of things) { if (p - e > free) { a = [e, p]; break; } e = Math.max(e, q); } if (!a) { if (to - e > free) a = [e, to]; else { full = Math.max(full, Math.min(to, e)); return; } }
        const x0 = a[0] + free * .4, x1 = Math.min(a[1] - free * .3, a[0] + free * .95), h = h_(x0), g = gap(x0); let bx = x0, bd = -1; for (let x = x0; x <= x1; x += 8) { const y = ways.map((w, i) => C.at(x, i)).sort((p, q) => p - q), d = Math.min(y[1] - y[0], 2 * g + 20) + Math.min(y[2] - y[1], 2 * g + 20) + rnd(30) + (y.every(v => Math.abs(v) > g + 8) ? 90 : 0); if (d > bd) { bd = d; bx = x; } }
        const z = rnd(); if (z < .5) gateAt([bx], g, rnd(16, lerp(40, 110, h))); else if (z < .72) wallAt(bx, rnd(lerp(-10, -80, h), 50), rnd(8, lerp(14, 34, h)), g); else if (z < .86) barAt(bx, rnd(70, 170), rnd(12, 30), g, pick([0, 1, 2])); else scatter(bx - 40, bx + 46, 1, 24, Math.max(.15, h));
        full = bx + 30;
      }
    };
    // what he is glad to meet: hoops to jump through, birds that carry him, hearts. They hang on the leaps of the three ways
    let nextHoop = start + N.HOOPS[0] * .45, nextBird = start + N.BIRDS[0] * .55, nextHeart = start + N.HEARTS[0] * .6; const busyAt = (x, y, d) => C.hoops.some(o => Math.hypot(o.x - x, o.y - y) < d) || C.picks.some(o => Math.hypot(o.x - x, o.y - y) < d) || C.objs.some(o => Math.hypot(o.x - x, o.y - y) < d + 6) || C.whales.some(w => x > w.x - 60 && x < w.x + 330);
    const top = (w, x0, x1) => { const Y = ways[w].Y; for (let x = Math.max(2, x0 - start | 0); x < x1 - start; x++) if (Y[x] < -44 && Y[x] <= Y[x - 1] && Y[x] < Y[x + 1]) return x + start; return 0; };
    const treats = to => {
      let guard = 0; while (guard++ < 30) {
        const a = Math.min(nextHoop, nextBird, nextHeart); if (a + 420 > to) return; const w0 = rnd(WAYS) | 0; let ok = 0;
        if (a === nextHeart) { for (let i = 0; i < 24 && !ok; i++) { const w = (w0 + i) % WAYS, x = a + i * 16 | 0, y = C.at(x, w); if (Math.abs(y) > 46 && !busyAt(x, y, 44)) { C.picks.push({ x, y, k: 'heart', n: 0 }); ok = x; } } nextHeart = (ok || a) + (ok ? rnd(N.HEARTS[0], N.HEARTS[1]) : 200); continue; }
        for (let i = 0; i < WAYS && !ok; i++) {
          const w = (w0 + i) % WAYS, x = top(w, a, a + 410); if (!x) continue; const y = C.at(x, w);
          if (a === nextBird) { if (!busyAt(x, y, 60)) { C.objs.push({ k: 'bird', x, y, n: C.objs.length, parts: KIND.bird.parts, sway: 5, ph: rnd(6.28) }); ok = x; } continue; }
          // the first hoop hangs where he rises, the others where a jump goes on with the speed the hoops give. A rock never stands in one
          let u = x - 2; while (C.at(u, w) < y * .62 && u > x - 200) u--; const L = [], r = 18, s = { x: u, y: C.at(u, w), v: (C.at(u + 1, w) - C.at(u, w)) * pace(N, u), k: 1 }; let last = -99; const n = 1 + (some(.75) ? 1 : 0) + (some(.5) ? 1 : 0);
          for (let q = 0; q < 300 && L.length < n && s.y < -20 + (L.length ? 0 : 9); q++) { if (s.x - last > 40) { if (rocky(s.x, s.y, 20) || busyAt(s.x, s.y, 34)) break; L.push({ x: s.x, y: s.y, r, dir: Math.atan2(s.v, pace(N, s.x) * s.k) * .8, i: L.length }); last = s.x; } s.k += (N.HOOP[0] - s.k) * STEP * 9; step(N, s, false); }
          if (L.length) { L.forEach(o => { o.of = L.length; C.hoops.push(o); }); ok = x; }
        }
        if (a === nextBird) nextBird = (ok || a) + (ok ? rnd(N.BIRDS[0], N.BIRDS[1]) : 150); else nextHoop = (ok || a) + (ok ? rnd(N.HOOPS[0], N.HOOPS[1]) : 120);
      }
    };
    const FIRST = ['wall', 'net', 'pick', 'gate', 'tunnel', 'beasts', 'ship'];
    function* more() {
      const todo = jobs; jobs = []; const upto = C.end, x = ghost.x - start, h = h_(ghost.x); let done = false;
      if (n < FIRST.length) { const k = FIRST[n]; if (n === 0) { one(46); one(52); } if (k === 'rest' || k === 'pick') { if (k === 'pick') nextPick = 0; rest(0); } else FIG[k](0); }
      else if (ghost.x > nextWhale && !done) { whale(h); }
      else { // like a pack of cards: every kind comes once before the first one comes again
        if (!pack.length) { pack = ['wall', 'net', 'ship', 'gate', 'tunnel', 'tunnel', ...(h > .05 ? ['hops', 'beasts', 'boat'] : ['wall']), ...(h > .1 ? ['arch', 'tunnel'] : []), ...(h > .4 ? ['gate', 'beasts', 'wall'] : [])]; for (let i = pack.length - 1; i > 0; i--) { const j = Math.min(i, rnd() * (i + 1) | 0); [pack[i], pack[j]] = [pack[j], pack[i]]; } if (pack[pack.length - 1] === last) pack.unshift(pack.pop()); }
        const k = pack.pop(); last = k; FIG[k](h); if (ghost.x > nextPick || some(lerp(.4, .08, h)) || ++busy > 4) { rest(h); busy = 0; } }
      n++; for (let w = 1; w < WAYS; w++) yield* follow(w); aims = aims.filter(a => a[0] > Math.min(...ways.map(w => w.g.x)) - 10); for (const f of todo) { f(); yield; } crowd(Math.min(upto, ...ways.map(w => w.g.x)) - 110); treats(Math.min(upto, ...ways.map(w => w.g.x)) - 130); C.objs.sort((a, b) => a.x - b.x); C.masses.sort((a, b) => a.x1 - b.x1); C.built = Math.min(upto, ...ways.map(w => w.g.x)) - 130;
    }
    // soon: while he plays the course grows a little in every picture (2 ms), so nothing ever stops for it
    let job_ = null; C.upTo = (x, soon) => { if (x >= C.cut) return; const t0 = soon ? performance.now() : 0; while (C.built < x) { job_ ||= more(); if (job_.next().done) job_ = null; if (soon && C.built > x - 800 && performance.now() - t0 > 2) return; } };
    // the end of the course: nothing more in the way from here on
    C.stop = x => { C.cut = x; const i = Math.max(0, Math.floor(x - start)); for (let j = i; j < C.num.length; j++) { C.num[j] = 0; C.c0[j] = NONE; C.c1[j] = -NONE; } C.objs = C.objs.filter(o => o.x < x - 20); C.picks = C.picks.filter(o => o.x < x); C.whales = C.whales.filter(o => o.x < x); C.hoops = C.hoops.filter(o => o.x < x); };
    C.at = (x, w = 0) => x > C.cut ? 0 : ways[w].Y[Math.floor(x - start)] ?? 0; C.press = (x, w = 0) => ways[w].hold[Math.floor(x - start)] || 0;
    // which way is the nearest one here
    C.nearest = (x, y) => { let b = 0, d = NONE; for (let w = 0; w < WAYS; w++) { const v = Math.abs(C.at(x, w) - y); if (v < d) { d = v; b = w; } } return b; };
    // is there rock at this square?
    C.solid = (i, y) => { const n = C.num[i]; if (!n || y > C.b0[i] && y < C.b1[i]) return false; for (let j = i * SLOTS, e = j + n; j < e; j++) if (y > C.s0[j] && y < C.s1[j]) return true; return false; };
    // does a ball touch rock? gives the square, or -1
    C.hit = (x, y, r) => { for (let u = -r; u <= r; u++) { const i = Math.floor(x + u - start); if (i < 0 || !C.num[i]) continue; const k = Math.sqrt(r * r - u * u); for (const v of [y - k, y, y + k]) if (C.solid(i, v)) return i; } return -1; };
    // bite a round hole into it. Gives how many squares were new
    C.bite = (x, y, r) => { let m = 0; for (let u = -r; u <= r; u++) { const i = Math.floor(x + u - start); if (i < 0 || !C.num[i]) continue; const k = Math.sqrt(r * r - u * u); for (const v of [y - k + 1, y, y + k - 1]) if (C.solid(i, v)) m++; if (C.b0[i] === NONE || C.b1[i] < y - k || C.b0[i] > y + k) { C.b0[i] = y - k; C.b1[i] = y + k; } else { C.b0[i] = Math.min(C.b0[i], y - k); C.b1[i] = Math.max(C.b1[i], y + k); } } return m; };
    C.objY = (o, t) => o.y + (o.sway ? Math.sin(t * 1.5 + o.ph) * o.sway : 0);
    return C;
  }
  return { step, make, pace, hard, leg, SLOTS, WAYS, STEP, NONE, KIND, clamp, lerp, ease, cycle, leap };
})();
if (typeof module !== 'undefined') module.exports = DolphinCourse;
// The sea seen from the side: sky, sun and stars, islands on the line of the sea, the water with its light, the ground and what grows on it. And the skin of the water, which really moves: it is a row of small springs.
const DolphinSea = (() => {
  const G = DolphinGfx, { col, mix, blend, blit } = G, { clamp, lerp, ease } = DolphinCourse, sin = Math.sin, cos = Math.cos;
  const hash = (n, k = 0) => { const v = Math.sin(n * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); }, noise = (v, k) => { const i = Math.floor(v); return lerp(hash(i, k), hash(i + 1, k), ease(v - i)) * 2 - 1; };
  // ---- the seas, one after the other. sky: high to low, sea: top to bottom, ground: light to dark, sun: [x 0..1, height, colour, glow], ray: how strong the light is under water, star: 0..1, night: how much everything takes the colour of the air
  const SEAS = [
    { n: 'Sunny bay', len: 2400, sky: ['#2f8fe0', '#6fbdf0', '#dff5f7'], sea: ['#7ce6df', '#38bcd6', '#1c86bd'], ground: ['#fff3cf', '#f0d79c', '#d9b87c', '#b99663'], sun: [.74, 118, '#fffbe0', '#fff0ae'], ray: 1, star: 0, air: '#ffffff', night: 0, floor: 268, deco: ['grass', 'shell', 'rock', 'sfish', 'grass', 'brain', 'grass'], fish: ['sprat', 'lemon', 'coral'], cloud: ['#ffffff', '#d3eef6'] },
    { n: 'Coral reef', len: 2400, sky: ['#3f7fd6', '#8cc4f0', '#fff0cc'], sea: ['#5fd6d2', '#2799c8', '#19649f'], ground: ['#ffdcc4', '#e2a894', '#b97c80', '#855a70'], sun: [.68, 88, '#fff6c8', '#ffe08a'], ray: .9, star: 0, air: '#ffe6b8', night: .04, floor: 264, deco: ['branch', 'brain', 'tubes', 'fan', 'table', 'anem', 'branch', 'fan'], fish: ['coral', 'rose', 'lemon', 'plum'], cloud: ['#fffaf0', '#f4d9c0'] },
    { n: 'Kelp forest', len: 2400, sky: ['#5b4d9e', '#ee7f80', '#ffd486'], sea: ['#e0b27c', '#3a9c96', '#17586a'], ground: ['#d6dc9a', '#93a070', '#63725a', '#44544a'], sun: [.7, 40, '#fff2b8', '#ffc46a'], ray: .8, star: .1, air: '#ff9c6a', night: .13, floor: 270, deco: ['grass', 'grass', 'anem', 'rock', 'fan', 'grass'], fish: ['leaf', 'lemon', 'sprat'], kelp: 1, cloud: ['#ffc9a0', '#d87a8c'] },
    { n: 'Blue deep', len: 2400, sky: ['#262a66', '#74509e', '#ef8b98'], sea: ['#6a7cc0', '#2653a2', '#112a62'], ground: ['#93a6d8', '#6478b4', '#465a92', '#2f3f6e'], sun: [.62, 6, '#ffe0c0', '#ff9a8a'], ray: .35, star: .55, air: '#7a68c0', night: .2, floor: 306, deco: ['rock', 'tubes', 'fan', 'anem'], fish: ['steel', 'sky', 'plum'], cloud: ['#b283b8', '#6a4c94'] },
    { n: 'Star bay', len: 2400, sky: ['#080f30', '#14225a', '#36589a'], sea: ['#3f78b8', '#16357c', '#091640'], ground: ['#7f86c8', '#575a9c', '#3d3d78', '#272853'], sun: [.72, 124, '#fdfbe8', '#c8d8f4'], moon: 1, ray: .28, star: 1, air: '#2c4a9c', night: .26, floor: 266, deco: ['glowtube', 'crystal', 'mush', 'glowtube', 'crystal', 'rock'], fish: ['glim', 'ember', 'glim'], glow: 1, cloud: ['#3f5a9c', '#22366e'] },
    { n: 'First light', len: 2400, sky: ['#5f82d6', '#f2b2c4', '#fff0bc'], sea: ['#c4dcd0', '#4fb6cc', '#2476a8'], ground: ['#fff0dc', '#ecc8b0', '#c49a94', '#96747c'], sun: [.75, 26, '#fffbe6', '#ffd49a'], ray: .85, star: .12, air: '#ffc4c0', night: .07, floor: 270, deco: ['grass', 'brain', 'shell', 'branch', 'sfish', 'table'], fish: ['rose', 'sprat', 'sky'], cloud: ['#fff0ee', '#e8a8bc'] }];
  for (const s of SEAS) { for (const k of ['sky', 'sea', 'ground', 'cloud']) s[k] = s[k].map(col); s.air = col(s.air); s.sunC = [col(s.sun[2]), col(s.sun[3])]; }
  const ROUND = SEAS.reduce((n, s) => n + s.len, 0);
  // which sea at x: { i, next, k (how far into the next), n (how many before) }
  let zero = 0; function where(x) { x = Math.max(0, x - zero); const lap = Math.floor(x / ROUND); let v = x - lap * ROUND, i = 0; while (v >= SEAS[i].len) v -= SEAS[i++].len; return { i, lap, n: lap * SEAS.length + i, k: ease(clamp((v - SEAS[i].len + 520) / 520)), next: (i + 1) % SEAS.length, x0: x - v + zero }; }

  // ---- the skin of the water
  const RN = 2048, U = new Float32Array(RN), Q = new Float32Array(RN);
  const calmDown = () => { U.fill(0); Q.fill(0); }, push = (x, r, v) => { for (let i = -r; i <= r; i++) Q[(Math.round(x) + i) & (RN - 1)] += v * (cos(i / r * Math.PI) * .5 + .5 - .28); };
  function move(dt, a, b) { const n = Math.max(1, Math.round(dt * 120)); a = Math.floor(a); b = Math.floor(b); for (let q = 0; q < n; q++) { for (let x = a; x < b; x++) { const i = x & (RN - 1), l = U[(x - 1) & (RN - 1)], r = U[(x + 1) & (RN - 1)]; Q[i] += ((l + r - 2 * U[i]) * 2600 - U[i] * 60 - Q[i] * 2.6) / 120; } for (let x = a; x < b; x++) { const i = x & (RN - 1); U[i] = clamp(U[i] + Q[i] / 120, -15, 13); } } for (let x = b; x < b + 40; x++) U[x & (RN - 1)] = Q[x & (RN - 1)] = 0; }
  const wave = (x, t) => sin(x * .055 + t * 1.5) * 1.5 + sin(x * .021 - t * .9) * 1.7 + U[Math.round(x) & (RN - 1)];

  // ---- painting
  let P = null, FL = [], topW = new Int16Array(1100);
  // the colours at x, mixed from two seas
  function mood(x) { const w = where(x), a = SEAS[w.i], b = SEAS[w.next], k = w.k, m = (p, q) => blend(p, q, k), l = (p, q) => lerp(p, q, k); return { w, a, b, k, sky: a.sky.map((c, i) => m(c, b.sky[i])), sea: a.sea.map((c, i) => m(c, b.sea[i])), ground: a.ground.map((c, i) => m(c, b.ground[i])), cloud: a.cloud.map((c, i) => m(c, b.cloud[i])), sunX: l(a.sun[0], b.sun[0]), sunY: l(a.sun[1], b.sun[1]), sun: m(a.sunC[0], b.sunC[0]), halo: m(a.sunC[1], b.sunC[1]), ray: l(a.ray, b.ray), star: l(a.star, b.star), air: m(a.air, b.air), night: l(a.night, b.night), glow: l(a.glow || 0, b.glow || 0), moon: l(a.moon || 0, b.moon || 0) }; }
  const floorAt = x => { const w = where(x), base = lerp(SEAS[w.i].floor, SEAS[w.next].floor, w.k); return base + noise(x / 90, 5) * 9 + noise(x / 31, 6) * 3; };
  const ridge = (x, id) => (id ? 214 : 172) + noise(x / 70, 11 + id) * 38 + noise(x / 23, 17 + id) * 7;
  const beam = new Uint8Array(512);
  const waterAt = (M, y) => { const q = clamp(y / 285) * 2; return q < 1 ? mix(M.sea[0], M.sea[1], q * 256) : mix(M.sea[1], M.sea[2], (q - 1) * 256); };

  // c: { x, y } = the world at the left edge and at the middle row; t = time
  function back(c, t, calm) {
    const { px, S, W, H, BAYER } = G, left = Math.floor(c.x), top = Math.round(c.y - H / 2), M = P = mood(c.x + W * .4), HOR = -17, h0 = clamp(-top, 0, H);          // h0: the row of the water line
    // the sky, three colours with a fine pattern between them
    const sky = v => { const y = top + v; return clamp(1 - (HOR - y) / 330) * 11.99; }, SK = []; for (let i = 0; i <= 12; i++) { const q = i / 12 * 2; SK.push(q < 1 ? mix(M.sky[0], M.sky[1], q * 256) : mix(M.sky[1], M.sky[2], (q - 1) * 256)); }
    const hv = clamp(HOR - top, 0, H); for (let v = 0; v < hv; v++) { const q = sky(v), i = q | 0, a = SK[i], b = SK[i + 1], f = (q - i) * 16, k = v * S; for (let u = 0; u < 4; u++) { const z = f > BAYER[(v & 3) * 4 + u] + .5 ? b : a; for (let x = u; x < W; x += 4) px[k + x] = z; } }
    if (hv > 0) {
      if (M.star > .05) for (let i = 0; i < 130; i++) { const x = ((hash(i, 1) * 900 - c.x * .012) % (W + 10) + W + 10) % (W + 10) - 5, y = HOR - 24 - hash(i, 2) * 460 - top, tw = sin(t * (1 + hash(i, 4) * 2) + i * 7); if (y < 0 || y >= hv || hash(i, 3) > M.star * 1.2) continue; const a = clamp(M.star * (.55 + tw * .4)) * 256 | 0; G.rect(x, y, 1, 1, 0xffffffff, a); if (i % 9 === 0 && tw > .2) { G.rect(x - 1, y, 3, 1, 0xffffffff, a >> 1); G.rect(x, y - 1, 1, 3, 0xffffffff, a >> 1); } }
      // northern light over the star bay
      if (M.glow > .05) for (let x = 0; x < W; x++) { const u = x + c.x * .03, m = sin(u * .021 + t * .16) * 26 + sin(u * .053 - t * .23) * 10, l = 34 + sin(u * .09 + t * .5) * 12, y0 = Math.round(HOR - 122 + m - top); for (let j = 0; j < l; j++) { const v = y0 + j; if (v < 0 || v >= hv || (j * 1.4 / l) * 16 + 2 > BAYER[(v & 3) * 4 + (x & 3)] + 10) continue; px[v * S + x] = mix(px[v * S + x], j < l * .45 ? 0xffd08ae8 : 0xffa0f07a, M.glow * (56 + sin(u * .2 + t) * 20)); } }
      const sx = M.sunX * W, sy = HOR - M.sunY - top; G.disc(sx, sy, 26, 26, M.halo, 50); G.disc(sx, sy, 20, 20, M.halo, 90); if (sy < hv + 20) { G.disc(sx, sy, 14, 14, M.sun); if (M.moon > .5) { G.disc(sx - 4, sy - 3, 3, 3, M.halo, 200); G.disc(sx + 5, sy + 4, 2, 2, M.halo, 200); G.disc(sx + 2, sy - 7, 1.6, 1.6, M.halo, 200); } }
      for (let i = 0; i < 15; i++) { const f = .03 + (i % 3) * .022, X = W + 120, x = ((hash(i, 21) * 800 - c.x * f - t * (1 + i % 3)) % X + X) % X - 60, y = HOR - 44 - hash(i, 22) * 330 - top, r = 8 + (i % 3) * 4; if (y > hv + 10 || y < -20) continue; const l = M.cloud[0], d = M.cloud[1]; G.disc(x, y + 2, r * 1.9, r * .4, d); G.disc(x, y, r * 1.8, r * .4, l); G.disc(x - r * .5, y - r * .36, r * .85, r * .5, l); G.disc(x + r * .55, y - r * .2, r * .65, r * .4, l); }
      // islands: far ones pale, nearer ones clearer
      for (const [f, gap, id, fog] of [[.05, 118, 0, 150], [.11, 205, 1, 70]]) { const o = c.x * f, n0 = Math.floor((o - 80) / gap), n1 = Math.ceil((o + W + 80) / gap); for (let n = n0; n <= n1; n++) { const r = hash(n, 31 + id); if (r < (id ? .3 : .2)) continue; const L = DolphinArt.isle, s = id ? L[n % 7 === 3 ? 2 : Math.floor(r * 97) % 2] : L[Math.floor(r * 53) % 2 ? 3 : 1], x = n * gap + hash(n, 33) * 60 - o, y = HOR - top + 2 + (id ? 2 : 0); blit(s, x, y, { foot: 1, flip: r > .65, fog: M.sky[2], fk: fog + M.night * 220 | 0 }); if (id && M.night > .12 && s === L[2]) { const b = sin(t * 1.4 + n); G.disc(x, y - 64, 9, 9, '#fff0a0', 60 + b * 50 | 0); } } }
      // the far sea between the sky and the water line, with the light of the sun lying on it
      const y0 = HOR - top; for (let v = Math.max(0, y0); v < Math.min(H, h0 + 12); v++) { const q = clamp((v - y0) / 17), a = mix(M.sky[2], M.sea[0], 90 + q * 130), b = mix(M.sea[1], M.sea[0], 120), k = v * S, wide = 5 + (v - y0) * 1.5; for (let x = 0; x < W; x++) { const g = hash(Math.floor((x + left * .3) / (3 + q * 5)) + Math.floor(t * 2.5 + hash(v) * 9) * 13, v); px[k + x] = Math.abs(x - sx) < wide * (1 + g) && g > .35 ? mix(a, M.sun, 170) : g > .86 ? b : a; } }
    }
    // the water
    const wt = []; for (let i = 0; i <= 24; i++) wt.push(waterAt(M, i * 13)); const hb = Math.max(0, h0 - 17); for (let x = 0; x < W; x++) topW[x] = Math.round(wave(left + x, t)) - top;
    for (let v = hb; v < H; v++) { const y = top + v, q = clamp(y / 13, 0, 23.9), i = q | 0, a = wt[i], b = wt[i + 1], f = (q - i) * 16, k = v * S; for (let x = 0; x < W; x++) { if (v < topW[x]) continue; px[k + x] = f > BAYER[(v & 3) * 4 + ((x + left) & 3)] + .5 ? b : a; } }
    // hills under water, two rows, slower than the ground: this makes it deep
    for (const [f, id, fog] of [[.32, 0, 178], [.6, 1, 118]]) {
      const o = c.x * f, dark = mix(M.ground[3], M.sea[2], 60), y1 = c.y * (1 - f) * .5; const open = lerp(M.a.floor, M.b.floor, M.k) > 287 ? 26 : 0;
      for (let x = 0; x < W; x++) { const q = (x + o) >> 1 << 1, g = Math.round(ridge(q, id) + open - y1 + (id ? 14 : 6)) - top; for (let v = Math.max(0, g), k = v * S + x; v < H; v++, k += S) { px[k] = mix(v < g + 2 ? M.ground[1] : v < g + 9 + ((q * 7) % 5) ? M.ground[2] : dark, wt[clamp((top + v) / 13, 0, 24) | 0], fog); } }
      const gap = 27; for (let n = Math.floor(o / gap) - 1; n < (o + W) / gap + 1; n++) { const r = hash(n, 41 + id); if (r < .34) continue; const L = where(c.x + W * .5 + (n * gap - o - W / 2) / f * .2), Z = SEAS[L.k > .5 ? L.next : L.i], s = one(Z.deco[Math.floor(hash(n, 43) * Z.deco.length)], n, t), wx = n * gap + r * 14, g = ridge(wx, id) + open - y1 + (id ? 14 : 6) - top; blit(s, wx - o, g + 4, { foot: 1, flip: r > .7, fog: wt[clamp((g + top) / 13, 0, 24) | 0], fk: fog - 22 }); }
      const kp = (M.a.kelp ? 1 - M.k : 0) + (M.b.kelp ? M.k : 0); if (kp > .15) for (let n = Math.floor(o / 21) - 1; n < (o + W) / 21 + 1; n++) { if (hash(n, 51 + id) < .3) continue; const kx = n * 21 + hash(n, 52) * 9 - o, y0 = 20 + hash(n, 53) * 110 + (1 - kp) * 150; stalk(kx, y0 - top, H, t + n, n, mix(col(id ? '#2f7a4c' : '#2c7a68'), M.sea[1], id ? 60 : 150), mix(col(id ? '#7fb84e' : '#4a9a74'), M.sea[1], id ? 40 : 140), id ? 2 : 1); }
    }
    // the light falls in slanting beams
    const s0 = M.ray * 40; if (s0 > 4) { for (let i = 0; i < 512; i++) { const a = i / 512 * 6.2832, q = sin(a * 5 + t * .21) + sin(a * 9 - t * .33) * .8 + sin(a * 14 + t * .17) * .6; beam[i] = q > 1.1 ? 2 : q > .5 ? 1 : 0; } for (let v = Math.max(0, h0 - 4); v < H; v++) { const y = top + v, s = s0 * clamp(1.12 - y / 300), k = v * S, sh = Math.round(y * .5 + c.x * .75 + 8192); if (s < 2) continue; for (let x = 0; x < W; x++) { const b = beam[(x + sh) & 511]; if (b && v > topW[x]) px[k + x] = mix(px[k + x], M.sun, b === 1 ? s : s * 1.8); } } }
  }
  const one = (name, n, t) => { let q = DolphinArt[name]; if (Array.isArray(q)) q = q[Math.floor(hash(n, 61) * q.length)]; return Array.isArray(q) ? q[((Math.floor(t * 2.4 + n) % q.length) + q.length) % q.length] : q; };
  function stalk(sx, y0, y1, t, n, dark, light, fat) { const { px, S, W, H } = G; for (let v = Math.max(0, Math.round(y0)); v < Math.min(H, y1); v++) { const yy = v - y0, x = Math.round(sx + sin(yy * .035 + t * .8) * 4 * clamp(1.4 - yy / 160, .2)), k = v * S; for (let i = 0; i < fat; i++) if (x + i >= 0 && x + i < W) px[k + x + i] = i ? light : dark; const m = Math.floor(yy) % 13; if (m >= 0 && m < 5) { const side = Math.floor(yy / 13) & 1 ? 1 : -1, l = (fat + 1) * [3, 4.5, 4, 2.6, 1.4][m] * .8, o = m * 1.1; for (let i = 0; i < l; i++) { const u = Math.round(x + side * (i + o) + (side > 0 ? fat - 1 : 0)); if (u >= 0 && u < W) px[k + u] = i > l * .6 || m === 0 ? light : dark; } } } }

  // the ground he can touch, with its plants. Painted before the swimmers
  function ground(c, t, glows) {
    const { px, S, W, H } = G, left = Math.floor(c.x), top = Math.round(c.y - H / 2), M = P;
    for (let n = Math.floor((left - 30) / 19); n < (left + W + 30) / 19; n++) { const r = hash(n, 71); if (r < .3) continue; const x = n * 19 + r * 12, L = where(x), Z = SEAS[hash(n, 72) < L.k ? L.next : L.i], name = Z.deco[Math.floor(hash(n, 73) * Z.deco.length)], s = one(name, n, t), g = floorAt(x) - top; if (g - s.h > H) continue; blit(s, x - left, g + 3, { foot: 1, flip: r > .65, fog: waterAt(M, 245), fk: 46 + M.night * 120 | 0 }); if (Z.glow && glows) glows.push([x - left, g - s.h * .6]); }
    for (let x = 0; x < W; x++) { const X = left + x, g = Math.round(floorAt(X >> 1 << 1)) - top; for (let v = Math.max(0, g), k = v * S + x; v < H; v++, k += S) { const d = v - g, r = hash(X * 3 + 1, (v + top) * 7); px[k] = mix(d < 2 ? M.ground[0] : d < 7 + ((X >> 2) * 5) % 4 ? r > .93 ? M.ground[2] : M.ground[1] : r > .94 ? M.ground[1] : r < .06 ? M.ground[3] : M.ground[2], M.sea[2], d < 2 ? 50 : 60 + d * 5 > 200 ? 200 : 60 + d * 5); } }
  }
  // the skin of the water, over everything that swims: a bright line and a thin veil below it
  function skin(c, t) { const { px, S, W, H } = G, M = P, foam = mix(0xffffffff, M.air, M.night * 300), light = mix(M.sea[0], 0xffffffff, 120); for (let x = 0; x < W; x++) { const v0 = topW[x], fast = Math.min(3, Math.abs(Q[(Math.floor(c.x) + x) & (RN - 1)]) / 40) | 0; for (let q = -(fast > 1 ? 1 : 0); q < 9 + fast; q++) { const v = v0 + q; if (v < 0 || v >= H) continue; const k = v * S + x; px[k] = q < 1 + fast * .6 ? foam : q < 3 + fast ? mix(px[k], light, 190) : mix(px[k], light, q < 5 + fast ? 90 : 40); } } }
  // very close to the eye, dark and quick: only a few, at the bottom
  function front(c, t) { const { W, H } = G, f = 1.5, o = c.x * f, top = c.y - H / 2, M = P; for (let n = Math.floor(o / 210) - 1; n < (o + W) / 210 + 1; n++) { const r = hash(n, 81); if (r < .5) continue; const Z = SEAS[M.k > .5 ? M.w.next : M.w.i], s = one(['grass', 'branch', 'grass', 'tubes', 'crystal', 'grass'][SEAS.indexOf(Z)], n, t), y = Math.max(H + 3, 296 - top + r * 8 + c.y * .4); blit(s, n * 210 + r * 90 - o, y, { foot: 1, kx: 2, ky: 2, fog: mix(M.sea[2], 0xff1c0a08, 120), fk: 214 }); } }
  return { SEAS, ROUND, where, set zero(v) { zero = v; }, back, ground, skin, front, push, move, wave, calmDown, floorAt, waterAt: y => waterAt(P, y), get mood() { return P; }, moodAt: mood, hash, noise };
})();
// What is in the way, painted: the rocks with their tunnels, nets, ships; boxes, buoys and beasts; the bubbles with a boost in them.
const DolphinReef = (() => {
  const G = DolphinGfx, { sprite, shape, dot, grid, col, mix, blit, rect, disc, ring, bub } = G, sin = Math.sin, cos = Math.cos, NONE = DolphinCourse.NONE, A = {};
  // rock of every sea: light to dark, the green on top, what shines in it
  const ROCK = [
    { r: ['#fff0bc', '#f0c27c', '#d2975a', '#a9704a', '#7d4d40'], top: ['#c8ef8a', '#6fbf52'] },
    { r: ['#ffe0d4', '#ff9d94', '#e0687c', '#b0486c', '#7c335c'], top: ['#ffe2a8', '#ffb45c'] },
    { r: ['#eef2a4', '#a9bf62', '#78964c', '#527446', '#38543e'], top: ['#d8f28a', '#7fb84e'] },
    { r: ['#dbe6ff', '#9fb4ea', '#7186c6', '#4f60a2', '#36437c'], top: ['#b8f0e0', '#5fb8b0'] },
    { r: ['#d4f4ff', '#8fa6f6', '#6a70d6', '#4d4aa8', '#343078'], top: ['#a8f4ff', '#5ac8f0'], shine: 1 },
    { r: ['#fff6ec', '#ffd2b4', '#eda498', '#c47c86', '#90597a'], top: ['#ffd3dc', '#ff94ad'] }].map(q => ({ r: q.r.map(col), top: q.top.map(col), shine: q.shine }));
  const TX = new Uint8Array(4096); for (let i = 0; i < 4096; i++) { const v = Math.sin(i * 127.1 + (i >> 6) * 311.7) * 43758.5453; TX[i] = (v - Math.floor(v)) * 255; }
  const tex = (x, y) => TX[(y & 63) << 6 | x & 63], SHIP = ['#fffaf0', '#e8604f', '#c94a45', '#8f3340', '#64283a'].map(col), WHITE = 0xffffffff, ROPE = ['#ffe6b0', '#e8b468', '#b97c42'].map(col);

  // X0 = the world at the left edge, top = the world at the upper edge
  function rocks(C, X0, top, t, tone) {
    const { px, S, W, H } = G, { num, s0, s1, st, c0, c1, b0, b1 } = C, SL = DolphinCourse.SLOTS, off = Math.floor(X0) - C.start, M = DolphinSea.mood, R0 = ROCK[M.w.i], R1 = ROCK[M.w.next], k = M.k;
    const ramp = R0.r.map((c, i) => mix(c, R1.r[i], k * 256)), cap = R0.top.map((c, i) => mix(c, R1.top[i], k * 256)), shine = k < .5 ? R0.shine : R1.shine, night = M.night * 150 | 0, veil = [], back = mix(mix(ramp[4], M.sea[2], 110), 0xff2a1408, 60); for (let i = 0; i < 26; i++) veil.push(DolphinSea.waterAt(i * 13));
    for (let x = 0; x < W; x++) {
      const i = off + x; if (i < 0 || !num[i]) continue; const wx = i + C.start, B0 = b0[i], B1 = b1[i], J = i * SL, N = num[i];
      // the back wall of a cave: dark rock far behind him, with a soft edge
      if (c1[i] > c0[i]) for (let v = Math.max(0, c0[i] - top), e = Math.min(H, c1[i] - top); v < e; v++) { const y = v + top; if (y > B0 && y < B1) continue; let e0 = 99; for (let j = J; j < J + N; j++) e0 = Math.min(e0, y < s0[j] ? s0[j] - y : y > s1[j] ? y - s1[j] : 0); if (!e0) continue; const q = ((wx >> 3) * 5 + (y >> 3) * 3) % 7 < 2 ? 12 : 0; px[v * S + x] = mix(px[v * S + x], back, (e0 < 5 ? 226 : e0 < 20 ? 200 : Math.max(34, 200 - (e0 - 20) * 5)) + q); }
      for (let j = J; j < J + N; j++) {
        const y0 = s0[j], y1 = Math.min(360, s1[j]), part = s1[j] >= 400, s = st[j];
        for (let v = Math.max(0, y0 - top), e = Math.min(H, y1 - top); v < e; v++) {
          const y = v + top; if (y > B0 && y < B1) continue; const d = y - y0, u = y1 - y; let c;
          if (s === 1) { // a net between two buoys
            const m = wx + y, n = wx - y + 4096, edge = !C.solid(i - 2, y) || !C.solid(i + 2, y); c = d < 2 ? ROPE[0] : u < 4 ? (wx >> 1) % 4 < 2 ? 0xff5a5048 : ROPE[2] : edge ? ROPE[1] : m % 9 < 2 || n % 9 < 2 ? m % 9 === 0 || n % 9 === 0 ? ROPE[0] : ROPE[1] : 0; if (!c) { px[v * S + x] = mix(px[v * S + x], ROPE[2], 60); continue; }
          } else if (s === 2) { // the belly of a ship
            const r = !C.solid(i + 1, y), le = !C.solid(i - 1, y); c = d < 3 ? SHIP[0] : d < 5 ? SHIP[4] : y < -14 ? (y === -22 || y === -21 || y === -20) && wx % 13 < 3 ? 0xffb8e8ff : SHIP[0] : y < -11 ? SHIP[1] : (y + 40) % 8 === 0 ? SHIP[3] : u < 4 ? SHIP[4] : u < 11 ? SHIP[3] : (wx + (y >> 3) * 17) % 31 === 0 ? SHIP[3] : y < 8 ? SHIP[1] : SHIP[2]; if (le && c !== SHIP[0]) c = SHIP[1]; if (r) c = SHIP[4];
          } else {
            // big stones lying on each other: a light upper edge, a dark crack below and beside
            const wob = tex(wx >> 2, 7) >> 6, Yy = y + 520 + Math.round(sin(wx * .045) * 4), row = Yy / 21 | 0, ry = Yy % 21, wide = 26 + (tex(row, 5) >> 4), ux = wx + tex(row, 9), rx = ux % wide, big = tex(ux / wide | 0, row); let q = 2; if (ry === 0 || rx === 0 && ry < 19) q = 3; else if (ry === 1 && big > 90 && rx > 2 && rx < wide - 3) q = 1; else if (big > 216 && ry > 2) q = (rx + ry) & 1 ? 2 : 1; else if (big < 48 && ry > 8) q = (rx + ry) & 1 ? 2 : 3; else if (tex(wx >> 1, y >> 1) > 250) q = 3;
            if (u < 3 && !part) q = 4; else if (u < 8 + wob && !part) q = 3; if (d < 2) q = 0; else if (d < 6 + wob) q = 1; if (!C.solid(i - 2, y)) q = Math.max(0, q - 1); if (!C.solid(i + 3, y)) q = Math.min(4, q + 1);
            c = ramp[q]; if (y < -3 && y0 < -7 && d < 4 + wob) c = cap[d < 2 ? 0 : 1]; if (shine && tex(wx >> 1, (y >> 1) + 7) > 249) c = 0xfffff0b0;
          }
          if (y > 1) c = mix(c, veil[Math.min(25, y / 13 | 0)], Math.min(104, 20 + y * .3 | 0)); if (night) c = mix(c, M.air, night); px[v * S + x] = c;
        } }
    }
  }
  // what stands on top of the upper ones: a cabin on a ship, buoys on a net, plants on a rock
  function tops(C, X, Y, t, tone, x0, x1) {
    for (const m of C.masses) { if (m.x1 < x0 - 40 || m.x0 > x1 + 40) continue; const cx = (m.x0 + m.x1) / 2, w = (m.x1 - m.x0) / 2; const i = Math.floor(cx) - C.start, o = tone(-20); if (C.b0[i] < 0 || !C.num[i]) continue; const at = C.s0[i * DolphinCourse.SLOTS];
      if (m.st === 1) for (const s of [m.x0 + 1, m.x1 - 1]) blit(A.buoy, X(s), Y(DolphinSea.wave(s, t) * .5 - 5), o); else if (m.st === 2) { blit(A.cabin, X(cx - w * .3), Y(at + 1), { ...o, foot: 1 }); }
      else if (m.k !== 'wall' && at < -14) { const p = m.palm ??= Math.floor(cx) % 3; if (p < 2) blit(A.palm[p], X(cx + p * 6 - 3), Y(at + 2), { ...o, foot: 1 }); }
      else if (m.k === 'wall' && at < -20 && Math.floor(cx) % 2) blit(A.nest, X(cx), Y(at + 2), { ...o, foot: 1 }); }
  }

  // ---- drawings
  const WOOD = ['#ffe0a8', '#e0a860', '#c08044', '#985f38', '#6e4230'], REDS = ['#ffb8a8', '#f4604c', '#d94442', '#a53038', '#7a2632'], CREAM = ['#ffffff', '#fff6e8', '#f0e0cc', '#d4bfa8', '#b09a88'];
  A.crate = (() => { const s = sprite(20, 20); for (let y = 0; y < 20; y++) for (let x = 0; x < 20; x++) dot(s, x, y, 1, 1, x < 3 || x > 16 || y < 3 || y > 16 ? WOOD[y < 1 || x < 1 ? 0 : x > 18 || y > 18 ? 4 : 1] : Math.abs(x - y) < 2 ? WOOD[1] : y % 5 === 0 ? WOOD[4] : WOOD[3]); for (const [x, y] of [[1, 1], [18, 1], [1, 18], [18, 18]]) dot(s, x, y, 1, 1, WOOD[4]); return s; })();
  A.buoy = (() => { const s = sprite(17, 27); dot(s, 7, 0, 3, 3, '#ffe27a'); dot(s, 8, 3, 1, 4, '#4a5560'); shape(s, [[6, 6], [11, 6], [13, 17], [4, 17]], REDS, { hard: true, paint: (x, y) => y > 9 && y < 13 ? CREAM : undefined }); shape(s, [[0, 18], [3, 16], [14, 16], [17, 18], [14, 25], [3, 25]], REDS, { hard: true }); dot(s, 1, 19, 15, 2, '#fff6e8'); return s; })();
  A.cabin = (() => { const s = sprite(40, 32); dot(s, 23, 0, 9, 20, '#ffd24f'); dot(s, 23, 0, 3, 20, '#fff0a0'); dot(s, 30, 0, 2, 20, '#c98a2c'); dot(s, 23, 4, 9, 4, '#e8604f'); dot(s, 0, 16, 40, 16, '#fff6e8'); dot(s, 0, 14, 40, 3, '#5ba5ca'); dot(s, 0, 14, 40, 1, '#a9d8ee'); dot(s, 37, 17, 3, 15, '#d4bfa8'); for (let i = 0; i < 4; i++) { dot(s, 4 + i * 9, 20, 5, 5, '#3f7f9f'); dot(s, 4 + i * 9, 20, 2, 2, '#c4f2ff'); } return s; })();
  A.palm = [-4, 5].map(l => { const s = sprite(34, 34), L = ['#c8ef8a', '#8fd05a', '#5dab48', '#3f8443']; for (let i = 0; i < 24; i++) dot(s, Math.round(16 + l * (i / 24) ** 1.6), 33 - i, i < 10 ? 3 : 2, 1, i % 3 ? '#b98a56' : '#8f673f'); const X = 17 + l, Y = 9; for (const [dx, dy, c] of [[-1, -.35, 1], [1, -.35, 1], [-.8, .5, 2], [.8, .5, 2], [-.3, -1, 0], [.4, -.9, 0]]) for (let i = 0; i < 12; i++) { const q = i / 11; dot(s, Math.round(X + dx * i), Math.round(Y + dy * i * .5 + q * q * 5), 2, i > 8 ? 1 : 2, L[c + (i > 5 ? 1 : 0)]); } return s; });
  A.nest = (() => { const s = sprite(22, 15); shape(s, [[1, 8], [21, 8], [17, 15], [5, 15]], WOOD, { hard: true }); for (const [x, c] of [[4, '#fffdf2'], [11, '#e8f4ff']]) { dot(s, x, 3, 6, 6, c); dot(s, x + 1, 2, 4, 1, c); dot(s, x + 4, 4, 1, 1, '#26313a'); dot(s, x + 6, 5, 2, 1, '#f0912c'); } return s; })();
  const puff = r => { const s = sprite(36, 32), Y = ['#fff6ae', '#ffd84d', '#f0b030', '#cf8428', '#a36020'], c = 17, d = 16; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.283 + .2; for (let k = r - 1; k < r + 4; k++) dot(s, Math.round(c + cos(a) * k), Math.round(d + sin(a) * k * .94), k > r + 1 ? 1 : 2, k > r + 1 ? 1 : 2, k > r + 1 ? '#fff6d0' : Y[3]); } shape(s, [[c - r + 1, d - 3], [c - r - 6, d - 6], [c - r - 5, d + 5], [c - r + 1, d + 3]], ['#ffc46a', '#ff9d4a', '#e07a34', '#b85a2a', '#b85a2a'], { hard: true }); const P = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283; P.push([c + cos(a) * r, d + sin(a) * r * .94]); } shape(s, P, Y, { belly: [.56, ['#ffffff', '#fff6e0', '#ecd8b4']], paint: (x, y, t) => t < .5 && (x * 3 + y * 5) % 13 < 2 ? [Y[3], Y[3], Y[3], Y[3], Y[3]] : undefined }); const e = c - Math.round(r * .5); dot(s, e - 2, d - 5, 5, 5, '#ffffff'); dot(s, e - 2, d - 4, 3, 3, '#26313a'); dot(s, e - 2, d - 4, 1, 1, '#ffffff'); dot(s, c - r, d + 2, 3, 2, '#d1444a'); return s; };
  A.puff = [8, 9, 11, 12].map(puff);
  // a pelican with a big beak: it flies to the left, towards him
  A.bird = [0, 1, 2, 3].map(i => { const s = sprite(40, 30), q = [-9, -3, 6, -1][i]; shape(s, [[17, 14], [23, 14 + q * .4], [31, 13 + q], [36, 12 + q * 1.1], [27, 17 + q * .3], [21, 18]], ['#ffffff', '#dfe8f0', '#b4c4d4', '#6a7888', '#4a5560'], { hard: true }); shape(s, [[13, 15], [17, 12], [27, 13], [35, 17], [27, 20], [17, 20]], CREAM, {}); shape(s, [[9, 10], [12, 8], [16, 10], [18, 16], [14, 17], [12, 13]], CREAM, { hard: true }); shape(s, [[0, 13], [10, 11], [12, 14], [8, 18], [3, 16]], ['#ffe08a', '#ffb83f', '#f0912c', '#c96f24', '#c96f24'], { hard: true }); dot(s, 11, 10, 2, 2, '#26313a'); shape(s, [[15, 15], [22, 14 + q * .4], [30, 14 + q], [34, 15 + q * 1.15], [25, 18 + q * .3], [18, 19]], ['#ffffff', '#f4f8fb', '#cfdbe6', '#8896a6', '#5a6674'], { hard: true }); return s; });
  // the pelican while it carries him: nearer, so bigger. Its feet hold the strap on his back
  const WING = ['#ffffff', '#f4f8fb', '#cfdbe6', '#8896a6', '#5a6674'], FAR = ['#e8eef4', '#c4d2de', '#9aabbc', '#5e6c7c', '#4a5560'], BEAK = ['#ffe08a', '#ffb83f', '#f0912c', '#c96f24', '#c96f24'];
  A.carry = [-20, -11, 5, 12, 2, -12].map(q => { const s = sprite(64, 62), c = 30;
    shape(s, [[27, c - 3], [36, c - 4 + q * .5], [31, c - 5 + q * .95], [22, c - 6 + q * 1.15], [19, c - 3 + q * .8], [20, c - 1 + q * .3]], FAR, { hard: true });
    for (const x of [22, 28]) { dot(s, x, c + 5, 2, 13, '#f0912c'); dot(s, x + 1, c + 5, 1, 13, '#c96f24'); dot(s, x - 1, c + 17, 4, 2, '#f0912c'); dot(s, x - 1, c + 18, 4, 1, '#c96f24'); }
    shape(s, [[4, c + 1], [11, c - 2], [16, c - 1], [15, c + 5], [7, c + 5]], CREAM, { hard: true }); shape(s, [[10, c + 1], [17, c - 4], [30, c - 5], [39, c - 2], [39, c + 3], [30, c + 7], [18, c + 7]], CREAM, {});
    shape(s, [[35, c - 1], [39, c - 9], [43, c - 13], [48, c - 12], [49, c - 7], [45, c - 5], [42, c + 1], [38, c + 4]], CREAM, { hard: true });
    shape(s, [[47, c - 11], [62, c - 7], [63, c - 5], [58, c - 1], [52, c], [47, c - 4]], BEAK, { hard: true }); dot(s, 48, c - 8, 13, 1, '#ffe08a'); dot(s, 45, c - 10, 2, 2, '#26313a'); dot(s, 45, c - 10, 1, 1, '#ffffff');
    shape(s, [[33, c - 3], [32, c + 2], [24, c + 2 + q * .4], [15, c - 1 + q * .95], [7, c - 2 + q * 1.3], [11, c - 5 + q * 1.05], [21, c - 5 + q * .45]], WING, { hard: true }); shape(s, [[14, c - 1 + q * .95], [7, c - 2 + q * 1.3], [10, c - 4 + q * 1.12], [17, c - 3 + q * .75]], ['#8896a6', '#6a7888', '#5a6674', '#4a5560', '#4a5560'], { hard: true });
    return s; });
  // what is in the bubbles
  A.icon = {
    speed: grid(['bb...bb....', '.bb...bb...', '..yy...yy..', '...yy...yy.', '....yy...yy', '...yy...yy.', '..yy...yy..', '.oo...oo...', 'oo...oo....'], { b: '#fffbd0', y: '#ffd23f', o: '#f0912c' }),
    ride: (() => { const s = sprite(17, 17); for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 1.2566; for (let k = 0; k < 9; k += .5) { const w = (9 - k) * .5; for (let j = -w; j <= w; j += .5) dot(s, Math.round(8 + cos(a) * k - sin(a) * j), Math.round(8 + sin(a) * k + cos(a) * j), 1, 1, j < -.5 ? '#fff6ae' : j < 1.5 ? '#ffd83f' : '#f0a02c'); } } return s; })(),
    bubble: (() => { const s = sprite(15, 15); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; dot(s, Math.round(7 + cos(a) * 6.4), Math.round(7 + sin(a) * 6.4), 1, 1, '#ffffff'); dot(s, Math.round(7 + cos(a) * 5.4), Math.round(7 + sin(a) * 5.4), 1, 1, '#9fe9ff'); } dot(s, 4, 4, 3, 2, '#ffffff'); dot(s, 3, 6, 1, 2, '#ffffff'); return s; })(),
    heart: grid(['..rr...rr..', '.rwrr.rrrr.', 'rwwrrrrrrrd', 'rwrrrrrrrrd', 'rrrrrrrrrrd', '.rrrrrrrrd.', '..rrrrrrd..', '...rrrrd...', '....rrd....', '.....d.....'], { r: '#ef5a63', w: '#ffc2c4', d: '#c23a48' }) };
  A.heart = [grid(['.kkk.kkk.', 'krrrkrrrk', 'krwrrrrrk', 'krwrrrrrk', 'krrrrrrrk', '.krrrrrk.', '..krrrk..', '...krk...', '....k....'], { k: '#123240', r: '#ef5a63', w: '#ffc2c4' }), grid(['.kkk.kkk.', 'kgggkgggk', 'kgggggggk', 'kgggggggk', 'kgggggggk', '.kgggggk.', '..kgggk..', '...kgk...', '....k....'], { k: '#123240', g: '#3c6476' })];
  A.flag = [0, 1, 2].map(i => { const s = sprite(26, 46); dot(s, 5, 4, 2, 40, '#fff6e8'); dot(s, 6, 4, 1, 40, '#d4bfa8'); dot(s, 4, 1, 4, 3, '#ffd23f'); for (let x = 0; x < 18; x++) { const y = 5 + Math.round(sin(x * .5 + i * 2.1) * 1.6 * (x / 17)); dot(s, 7 + x, y, 1, 13, '#ef5a63'); dot(s, 7 + x, y, 1, 2, '#ff9a86'); dot(s, 7 + x, y + 11, 1, 2, '#c23a48'); } dot(s, 13, 9, 5, 5, '#ffe27a'); dot(s, 14, 8, 3, 7, '#ffe27a'); shape(s, [[0, 38], [12, 38], [10, 46], [2, 46]], REDS, { hard: true }); return s; });

  // a big clear bubble with a light on it
  function ball(x, y, r, a = 256, c = 0xffffe9b0) { disc(x, y, r, r, 0xfffff4d8, 40 * a >> 8); ring(x, y, r, r, WHITE, a); ring(x, y, r - 1, r - 1, c, a * .6 | 0); ring(x, y, r - 3, r - 3, WHITE, a, 3.5, 4.5); ring(x, y, r - 4, r - 4, WHITE, a * .8 | 0, 3.6, 4.3); ring(x, y, r - 3, r - 3, WHITE, a * .6 | 0, .5, 1); }
  return { A, rocks, tops, ball, ROCK };
})();
// Dolphin chase: Max swims after three dolphins. Hold: he dives. Let go: he shoots up and leaps. Rocks, tunnels, nets, ships and beasts are in the way. Two bumps: they wait for him. The third: they swim away.
// Same shape as the games in app/games: { id, name, line, steps, unit, coach, picture(i), make(api) } and make gives { update(dt), draw(g), down, move, up, swipe, state }.
// It draws on a canvas of its own that lies over the shell's (stage), like the ocean game. close() takes it away.
const DolphinGame = (() => {
  // ---- numbers to play with
  const N = {
    PACE: [104, 215], LEG: 2400, HARD: 6, MORE: 7,  // speed forward in squares a second: at the start, and after HARD seas. A sea is LEG squares long. He gets faster with every new sea, and after the last one still by MORE
    DIVE: 380, LIFT: 520, DEEP: 225,              // how hard he pulls down while you hold, how hard the water pushes him up when you let go, and how deep he can get
    GRAV: 390, HEAVY: 1.7,                        // how fast he falls, and how much faster while you hold in the air
    DRAG: .8, ENTER: .8, FAST: 300,               // how thick the water is, what is left of his speed after the splash, and the most of it
    GAP: [54, 27], FULL: [.55, 1],                // the free room around each way (at the start, at the hardest), and how often the empty parts get something too
    EMPTY: [270, 150],                            // the longest way with nothing in it
    BUMPS: 3, LIVES: 5, SIZE: 8,                  // the hearts he starts with, the most he can have, and how big he is when he bumps. A bump costs a heart; with none left they are gone
    HEARTS: [2000, 3200],                         // the way between two hearts
    HOOPS: [650, 1200], HOOP: [1.4, 1],           // the way between two rows of hoops; how much faster one makes him, and for how many seconds
    BIRDS: [2200, 3400], BIRD: [1.5, 2.6],        // the way between two pelicans on the ways; how much faster one flies with him, and for how many seconds
    DAZE: .75, SAFE: 1.3,                         // how long he sees stars, and how long nothing can bump him after they brought him back
    BOOST: [1000, 1700],                          // the way between two boosts
    SPEED: [1.5, 1.7], RIDE: [1.65, 4.2], KICK: [1.28, .5],  // how much faster and for how many seconds: the arrows, the ride on her back, a good spin
    SPOUT: 440, SPOUT_T: .22, SPOUT_Y: 46, WHALE: [4200, 4200, 5600],  // the whale throws him up: speed, how long it lifts him, and to where; where the first one is, and the way between two
    TAP: .22, SPIN: .4,                           // a press in the air shorter than this is a spin, and how long one turn takes
    ZOOM: .25, HIGH: [60, 130], LOW: [90, 140] };  // how much further away the picture goes on a high leap or a deep dive: from where on, and over how many squares
  // three short goals for each game; what is done stays done and the next one comes
  const TASKS = [['m150', 'Swim 150 metres', s => s.far, 150], ['boost1', 'Get a boost', s => s.boosts, 1], ['up12', 'Leap 12 metres high', s => s.up, 12], ['tunnel2', 'Swim through 2 tunnels', s => s.tunnels, 2], ['spin1', 'Spin in the air', s => s.spins, 1], ['clean200', '200 metres with no bump', s => s.clean, 200], ['reef', 'Reach the coral reef', s => s.sea, 1], ['ride1', 'Ride on her back', s => s.rides, 1], ['m500', 'Swim 500 metres', s => s.far, 500], ['whale', 'Let the whale throw you', s => s.whales, 1], ['hoop3', 'Jump through 3 hoops', s => s.hoops, 3], ['bird', 'Fly with a pelican', s => s.birds, 1], ['life', 'Have 4 hearts', s => s.lives, 4], ['arch', 'Leap through a rock', s => s.arches, 1], ['smash5', 'Break 5 things', s => s.broken, 5], ['kelp', 'Reach the kelp forest', s => s.sea, 2], ['spin2', 'Spin twice in one leap', s => s.topSpin, 2], ['boat', 'Leap over a boat', s => s.boats, 1], ['clean500', '500 metres with no bump', s => s.clean, 500], ['m1000', 'Swim 1000 metres', s => s.far, 1000], ['deep', 'Reach the blue deep', s => s.sea, 3], ['tunnel10', 'Swim through 10 tunnels', s => s.tunnels, 10], ['star', 'Reach the star bay', s => s.sea, 4], ['deep20', 'Dive 20 metres deep', s => s.deep, 20], ['up25', 'Leap 25 metres high', s => s.up, 25], ['duck', 'Find the lost duck', s => s.ducks, 1], ['light', 'Reach the first light', s => s.sea, 5], ['m2000', 'Swim 2000 metres', s => s.far, 2000]];
  const G = DolphinGfx, { blit, rect, ring, disc, bub, text } = G, A = DolphinArt, Reef = DolphinReef, B = Reef.A, F = DolphinSound.fx, R = DolphinCourse, Sea = DolphinSea, { clamp, lerp, ease } = R, hash = Sea.hash, sin = Math.sin, cos = Math.cos, PI = Math.PI, hyp = Math.hypot, WHITE = 0xffffffff;
  const KEY = 'dog-app-dolphin-chase', load = () => ({ ...SAVED(), done: TASKS.map(q => q[0]) }), keep = () => { };   // in the app: scores and goals are the shell's
  const tasksNow = (d = load()) => TASKS.filter(q => !(d.done || []).includes(q[0])).slice(0, 3);
  const BAND = ['#ff7a6a', '#ffb45c', '#ffe27a', '#a8e67a', '#7fd4ff', '#c79cff'].map(G.col), BLUE = ['#ffffff', '#c4f2ff', '#7fd4ff'].map(G.col);
  const SAY = { speed: 'Speed!', ride: 'Ride!', bubble: 'Bubble!', heart: 'Extra life!' }, SUB = { ride: 'Nothing can stop you!', bubble: 'One bump is free' };
  let own = null;

  function make(a) {
    const stage = document.getElementById('g-stage'), calm = a.calm, rnd = (x, y) => x + Math.random() * (y - x), some = k => Math.random() < k, pick = l => l[Math.random() * l.length | 0];
    if (!own) { own = document.createElement('canvas'); own.id = 'g-dolphin'; own.style.cssText = 'position:absolute;left:0;top:0;width:100%;height:100%;pointer-events:none;display:block'; } const base = a.g.canvas; if (stage && own.parentNode !== stage) stage.insertBefore(own, base.nextSibling); own.hidden = false; const ctx = own.getContext('2d', { alpha: false });

    // ---- what goes on. mode: float (before) → meet (he swims around with them) → play → lost. act: swim, bump (stars), help (she carries him). me: where he is by the rules; was: one step ago (the picture lies between the two)
    let W = 195, H = 422, t = 0, mode = 'float', act = 'swim', at = 0, mt = 0, over = false, told = false, C = null, hold = false, pressT = -9, pressAir = false, left = 0, zoom = 0, shake = 0, freeze = 0, acc = 0, lines = 0;
    const me = { x: 200, y: 0, v: 0, k: 1 }, was = { x: 200, y: 0 }, cam = { x: 0, y: 0 }, m = { x: 200, y: 0, a: 0, spins: 0, turn: 0, more: 0, safe: 0, wet: 0, happy: 0, dizzy: 0, legs: 0 };
    let hearts = N.BUMPS, pel = null, fast = N.KICK[0], hoopI = 0, hoopT = -9, heartT = 0, boost = 0, boostAll = 1, riding = false, shield = false, shieldT = 0, kick = 0, near = 0, rel = 0, dy = 0, back = 0, gone = 0, smashT = 0, banner = null, cleanX = 0, nextObj = 0, nextMass = 0; const saved = load(), tasks = tasksNow(saved), fresh = !(saved.plays > 0), best = saved.best || 0; let beat = false;
    const st = { t: 0, score: 0, far: 0, clean: 0, up: 0, spins: 0, topSpin: 0, whales: 0, boats: 0, ducks: 0, sea: 0, bumps: 0, boosts: 0, rides: 0, tunnels: 0, arches: 0, broken: 0, hoops: 0, birds: 0, lives: N.BUMPS, leapt: 0, dived: 0, deep: 0, done: [], phase: 'play', mode: 'meet' };
    let bits = [], pops = [], says = [], shoals = [], gulls = [], spouts = [], ripples = [], duck = null, birdX = 500, shoalX = 380, duckX = rnd(2600, 5200), later = [];
    const TR = 2048, track = new Float32Array(TR);           // how deep he was at every square: the colours behind him follow it
    // the three. off: how far in front of him, near: where they are while he is as fast as they are
    const pod = [{ who: 0, off: 100, near: 52, p: 1 }, { who: 1, off: 70, near: -34, p: .86 }, { who: 2, off: 38, near: 10, p: 1.35 }].map(q => ({ ...q, x: me.x, y: 20, a: 0, b: 0, f: 0, ex: 0, ey: 0, st: '', spin: 0, joy: 0, flip: false }));

    // ---- small helpers
    const bit = o => { if (bits.length < (calm ? 120 : 340)) bits.push({ vx: 0, vy: 0, t: 0, life: 1, r: 1, k: 'dot', c: WHITE, ...o }); }, after = (s, f) => later.push([t + s, f]), jolt = v => { if (!calm) shake = Math.max(shake, v); };
    const pop = (s, x, y, c = '#ffffff', big = 0) => { if (pops.length > 7) pops.shift(); pops.push({ s, x, y, t: 0, c, big }); }, emo = (who, n, l = 1.3) => { says = says.filter(q => q.who !== who); says.push({ who, n, t: 0, l }); }, sign = (s, sub, c = '#ffffff') => { banner = { s, sub, t: 0, c }; };
    const sparks = (x, y, n, c, f = 80) => { for (let i = 0; i < n; i++) { const q = rnd(0, 6.28), v = rnd(.3, 1) * f; bit({ x, y, k: 'spark', c, vx: cos(q) * v + 50, vy: sin(q) * v, r: some(.35) ? 2 : 1, life: rnd(.25, .6) }); } }, chips = (x, y, n, R) => { for (let i = 0; i < n * (calm ? .4 : 1); i++) bit({ x: x + rnd(-6, 8), y: y + rnd(-10, 10), k: 'chip', c: pick(R), vx: rnd(-20, 190), vy: rnd(-150, 90), r: some(.3) ? 4 : some(.5) ? 3 : 2, life: rnd(.5, 1) }); };
    // k: 0 to 1, how big. down: into the water (then a cloud of bubbles too)
    function splash(x, k, down, sound = 1) {
      const M = Sea.moodAt(x), foam = G.mix(WHITE, M.air, M.night * 260), tint = G.mix(M.sea[0], WHITE, 90), n = (calm ? .4 : 1) * (6 + k * 54); Sea.push(x, 5 + k * 11, (down ? 1 : -1) * (40 + k * 210) * (calm ? .4 : 1));
      for (let i = 0; i < n; i++) { const s = some(.5) ? 1 : -1, f = Math.random(); bit({ x: x + s * rnd(0, 4 + k * 9), y: -1, vx: s * rnd(6, 26 + k * 62) + (down ? 22 : 46), vy: -rnd(24, 60 + k * 215) * (.5 + f * .5), r: some(.25 + k * .3) ? some(k * .4) ? 3 : 2 : 1, c: some(.75) ? foam : tint, k: 'drop', life: 3 }); }
      if (k > .45) for (const s of [-1, 1]) for (let i = 0; i < 9 * k * (calm ? .5 : 1); i++) bit({ x: x + s * (3 + i * .7), y: -2, vx: s * (18 + i * 5) + 22, vy: -(210 * k - i * 9), r: 2, c: i & 1 ? foam : tint, k: 'drop', life: 3 });   // the crown
      if (down) for (let i = 0; i < 6 + k * 26; i++) bit({ x: x + rnd(-7, 7), y: rnd(2, 12), vx: rnd(10, 60), vy: rnd(10, 40 + k * 150), r: rnd(.7, 2.2 + k), k: 'bub', life: rnd(.5, 1.5) }); ripples.push({ x, t: 0, k, down }); if (sound) F.splash(k * sound);
    }


    // ---- what happens on the way
    function begin() { mode = 'meet'; mt = 0; F.whistle(1); pod.forEach((p, i) => after(.15 + i * .3, () => { F.whistle(p.p, .6); emo(p, pick(['happy', 'note']), 1.2); })); DolphinSound.start(0); }
    // they have played enough: off they go
    function chase() { mode = 'play'; st.mode = 'play'; mt = 0; C = R.make(N, Math.floor(me.x) + 190, a.seed); left = C.start; cleanX = left; C.upTo(left + 1400); Sea.zero = left; sign('Keep up!', '', '#cdee7d'); pod.forEach((p, i) => { after(i * .12, () => F.whistle(p.p, .9)); emo(p, 'bang', 1); p.joy = 2; }); }
    function on(what, v) {
      if (what === 'out') { m.top = 0; m.spins = 0; m.wet = .5; const k = clamp((v - 60) / 260); splash(me.x, k * .55, false, 0); F.out(Math.max(.12, k)); DolphinSound.under(false); if (v > 90) st.leapt++; }
      if (what === 'in') { const flop = m.turn > .12, k = clamp((v - 50) / 280); if (flop) { m.dizzy = .9; m.turn = 0; m.more = 0; splash(me.x, Math.max(.6, k), true, 0); F.flop(); me.v *= .6; emo('max', 'dizzy', 1); } else { splash(me.x, k, true, 0); F.splash(Math.max(.12, k), 1); if (m.spins) { fast = N.KICK[0]; kick = N.KICK[1] * Math.min(3, m.spins); F.trick(Math.min(6, m.spins)); lines = kick; sparks(me.x, 4, 14, G.col('#ff9ee8'), 110); } } m.spins = 0; DolphinSound.under(true); if (k > .8) jolt(2.2); }
      if (what === 'spout') { st.whales++; F.spout(); spouts.push({ x: v.x, t: 0 }); m.spins = 0; m.top = 0; Sea.push(v.x, 14, -260); }
      if (what === 'thrown') { DolphinSound.under(false); st.leapt++; m.happy = 2; emo('max', 'happy', 1.4); jolt(2); pod.forEach((p, i) => after(.5 + i * .2, () => F.whistle(p.p, .7))); }
    }
    function spin() { if (m.turn > 0) { m.more = Math.min(1, m.more + 1); return; } m.turn = 1; F.spin(m.spins); }
    function turned() { m.spins++; st.spins++; st.topSpin = Math.max(st.topSpin, m.spins); pop(m.spins > 1 ? 'Spin x' + m.spins : 'Spin', m.x, m.y - 16, '#ff9ee8'); sparks(m.x, m.y, 8, G.col('#ff9ee8'), 60); for (const p of pod) if (p.y < -16) p.joy = Math.max(p.joy, .6); }
    const strong = () => boost > 0 || kick > 0 || m.safe > 0 || me.k > 1.1;
    function take(p) {
      let k = p.k; if (k === 'heart' && hearts >= N.LIVES) k = 'bubble'; if (k === 'bubble' && shield) k = 'speed'; const more = k === 'speed' && riding; p.got = t; st.boosts++; sparks(p.x, p.y, 20, G.col(k === 'heart' ? '#ff9aa2' : k === 'ride' ? '#ffe27a' : '#c4f2ff'), 130); if (!more) sign(SAY[k], SUB[k], k === 'ride' ? '#ffe27a' : k === 'heart' ? '#ff9aa2' : '#c4f2ff'); m.happy = 1.4;
      if (k === 'speed' && !(riding && boost > N.SPEED[1])) { boost = boostAll = N.SPEED[1]; F.boost(); jolt(1.5); } if (k === 'ride') { boost = boostAll = N.RIDE[1]; if (!riding) st.rides++; riding = true; F.ride(); DolphinSound.hurry(true); emo('max', 'happy', 1.4); jolt(2); } if (k === 'bubble') { shield = true; shieldT = t; F.bubble(); } if (k === 'heart') { hearts++; heartT = t; st.lives = Math.max(st.lives, hearts); banner.sub = hearts + ' hearts'; F.life(); emo('max', 'heart', 1.2); pod.forEach((q, i) => after(.2 + i * .15, () => emo(q, 'heart', 1))); }
    }
    const rubble = i => { const J = i * R.SLOTS; const M = Sea.moodAt(me.x), r = Reef.ROCK[M.k < .5 ? M.w.i : M.w.next].r, s = C.st[J]; return s === 1 ? ['#ffe6b0', '#e8b468'].map(G.col) : s === 2 ? ['#fffaf0', '#e8604f', '#c94a45'].map(G.col) : [r[0], r[1], r[2], r[3]]; };
    function breaks(i) { const n = C.bite(me.x + 7, me.y, 19); if (n > 5 && t - smashT > .07) { if (t - smashT > .7) st.broken++; smashT = t; F.smash(.8); jolt(1.4); chips(me.x + 12, me.y, 9, rubble(i)); } }
    // things fly off when he is strong
    function flies(o) { o.off = { x: o.x, y: C.objY(o, t), vx: rnd(130, 220), vy: -rnd(140, 230), t: 0 }; st.broken++; smashT = t; F.smash(.6); jolt(1); chips(o.x, o.off.y, o.k === 'crate' ? 16 : 5, (o.k === 'crate' ? ['#ffe0a8', '#e0a860', '#985f38'] : ['#ffffff', '#ffe27a']).map(G.col)); }
    function bump(o) {
      if (shield) { shield = false; m.safe = 1; F.burst(); pop('Pop!', me.x, me.y - 22, '#c4f2ff', 1); jolt(2); for (let i = 0; i < 16; i++) { const q = i / 16 * 6.28; bit({ x: me.x + cos(q) * 20, y: me.y + sin(q) * 20, k: 'spark', vx: cos(q) * 90 + 40, vy: sin(q) * 90, r: 2, c: BLUE[1], life: .4 }); } if (o) flies(o); return; }
      st.bumps++; hearts--; heartT = t; act = 'bump'; at = 0; freeze = calm ? 0 : .07; back = 62; m.turn = 0; m.more = 0; m.spins = 0; me.k = 1; kick = 0; hold = false; m.dizzy = N.DAZE + .5; cleanX = me.x; F.bump(); jolt(5); emo('max', 'dizzy', 1.2); sparks(me.x + 10, me.y, 16, G.col('#ffe27a'), 120); if (o && o.k !== 'boat') { o.off = { x: o.x, y: C.objY(o, t), vx: 60, vy: -90, t: 0 }; }
      const last = hearts <= 0; rel = C.free.find(x => x > me.x + 44) ?? me.x + 120; if (last) { mode = 'lost'; mt = 0; C.stop(rel = C.free.find(x => x > me.x + W) ?? me.x + W + 60); after(.35, () => pod.forEach(p => emo(p, 'scared', 1.1))); after(1.05, () => { F.away(); pod.forEach((p, i) => { p.joy = 3; after(i * .2, () => F.whistle(p.p, .5)); }); gone = 1; }); after(1.25, () => { shieldT = t; F.bubble(); }); after(.5, finish); DolphinSound.stop(); }
      else after(.3, () => { sign(hearts > 1 ? 'They’re waiting for you' : 'Last chance', hearts > 1 ? hearts + ' bumps left' : '1 bump left', hearts > 1 ? '#ffffff' : '#ffb45c'); pod.forEach((p, i) => { emo(p, i ? 'scared' : 'bang', 1.2); after(i * .15, () => F.click(p.p, .9)); }); });
    }
    // a pelican takes him by his straps and flies on with him. A press, or a little time, and it lets go
    function grab(o) { o.got = 1; o.off = { x: -999, y: 0, vx: 0, vy: 0, t: 9 }; pel = { x: o.x, y: C.objY(o, t), dx: o.x - me.x, dy: C.objY(o, t) - me.y, t: 0, on: 1, flap: 0 }; act = 'bird'; at = 0; hold = false; st.birds++; boost = 0; if (riding) { riding = false; DolphinSound.hurry(false); } kick = 0; m.turn = 0; m.more = 0; m.spins = 0; m.happy = 2; F.bird(); jolt(1.5); sign('Up you go!', 'Press to drop', '#ffe27a'); sparks(me.x, me.y - 10, 14, G.col('#ffffff'), 90); }
    function drop() { act = 'swim'; me.v = -70; m.safe = 1.7; m.calm = 1; hold = false; F.drop(); pel.on = 0; pel.t = 0; pel.vx = R.pace(N, me.x) * 1.5; if (me.y < 0) m.wet = 0; DolphinSound.under(false); }
    function flown(dt, pace) {
      at += dt; pel.t += dt; me.k += (N.BIRD[0] - me.k) * Math.min(1, dt * 5); me.x += pace * me.k * dt; let y = -100; const i = Math.floor(me.x) - C.start; for (let j = 0; j < 210; j += 6) if (C.num[i + j]) y = Math.min(y, C.s0[(i + j) * R.SLOTS] - 44);      // over everything that stands in the way
      const y0 = me.y; me.y += (Math.max(-275, y) - me.y) * (1 - Math.exp(-dt * 3.4)); me.v = (me.y - y0) / Math.max(dt, .004); if ((pel.flap -= dt) < 0) { pel.flap = .3; F.flap(); } note(); was.x = me.x; was.y = me.y; m.x = me.x; m.y = me.y + sin(t * 7) * 2; st.up = Math.max(st.up, -me.y / 10); if (y0 >= 0 && me.y < 0) on('out', 200); if (at > N.BIRD[1]) drop();
    }
    function through(h) { h.got = t; st.hoops++; hoopI = t - hoopT < 1.2 ? hoopI + 1 : 0; hoopT = t; fast = N.HOOP[0]; kick = N.HOOP[1]; lines = N.HOOP[1]; m.calm = 1; m.happy = 1; F.hoop(hoopI); sparks(h.x, h.y, 14, G.col('#ffe27a'), 120); pops = pops.filter(p => !p.hoop); pop(hoopI ? 'Hoop x' + (hoopI + 1) : 'Hoop!', h.x, h.y - h.r - 10, '#ffe27a', hoopI > 0); pops[pops.length - 1].hoop = 1; for (const p of pod) if (p.y < -16) p.joy = Math.max(p.joy, .6); }
    function sayGoals() { for (const q of tasks) if (!st.done.includes(q[0]) && q[2](st) >= q[3]) { st.done.push(q[0]); if (!banner || banner.t > .8) sign('Goal!', q[1], '#cdee7d'); F.goal(); } }
    function finish() { if (over) return; over = true; st.score = st.far; st.phase = 'end'; DolphinSound.under(false); const s = load(); s.plays = (s.plays || 0) + 1; s.done = [...new Set([...(s.done || []), ...st.done])]; s.up = Math.max(s.up || 0, Math.round(st.up)); keep(s); after(.9, () => a.end(st.far, 'They got away')); }

    // ---- one picture further
    function update(dt) {
      if (mode === 'float') begin(); if (freeze > 0) { freeze -= dt; dt *= .12; } t += dt; mt += dt; st.t += dt; DolphinSound.tick(); let l = later; later = []; for (const q of l) if (t >= q[0]) q[1](); else later.push(q);
      const pace = R.pace(N, me.x); if (C) { C.upTo(me.x + 1700, true); DolphinSound.pace(R.hard(N, me.x)); }
      if (act === 'swim') {
        // a boost makes him quicker, and nothing can stop him
        if (boost > 0 && (boost -= dt) <= 0) { boost = 0; m.safe = Math.max(m.safe, .9); if (riding) { riding = false; DolphinSound.hurry(false); F.click(1, 1); emo(pod[0], 'heart', 1); } } if (kick > 0 && (kick -= dt) <= 0) m.safe = Math.max(m.safe, .4);
        const want = boost > 0 ? riding ? N.RIDE[0] : N.SPEED[0] : kick > 0 ? fast : 1; me.k += (want - me.k) * Math.min(1, dt * (want > me.k ? 9 : 4)); if (Math.abs(me.k - 1) < .01) me.k = 1;
        acc += dt; while (acc >= R.STEP) { acc -= R.STEP; was.x = me.x; was.y = me.y; R.step(N, me, hold, C && C.whales, on); note(); m.top = Math.max(m.top || 0, -me.y); check(); if (act !== 'swim') { acc = 0; was.x = me.x; was.y = me.y; break; } }
        const k = acc / R.STEP; m.x = lerp(was.x, me.x, k); m.y = lerp(was.y, me.y, k); st.up = Math.max(st.up, -me.y / 10); st.deep = Math.max(st.deep, me.y / 10);
      } else if (act === 'bird') flown(dt, pace); else carried(dt, pace);
      if (mode === 'meet') { if (me.y > 26) st.dived = 1; if (mt > (fresh ? 3.6 : 1.5) && st.dived && st.leapt && me.y >= 0 || mt > (fresh ? 11 : 4)) chase(); }
      if (mode === 'play') {
        const f = Math.max(0, Math.floor((me.x - left) / 10)); st.far = Math.max(st.far, f); st.clean = Math.max(st.clean, Math.floor((me.x - cleanX) / 10)); st.score = st.far;
        if (best > 60 && !beat && f > best) { beat = true; sign('New record!', '', '#ffe27a'); F.goal(); pod.forEach(p => { p.joy = 2.5; emo(p, pick(['star', 'heart']), 1.4); }); }
        const w = Sea.where(me.x); if (w.n > st.sea) { st.sea = w.n; if (!banner || banner.t > .8) sign(Sea.SEAS[w.i].n, 'Faster!'); lines = 1.6; jolt(1.6); pod.forEach((p, i) => { p.joy = 2; after(i * .1, () => F.whistle(p.p, .7)); }); F.sea(); DolphinSound.mood(w.i); } sayGoals();
      }
      tail(dt, pace);
    }
    let noted = 0; const note = () => { const x = Math.floor(me.x); for (let i = Math.max(noted + 1, x - 6); i <= x; i++) track[i & (TR - 1)] = me.y; noted = x; };
    // after a bump: first the stars, then she comes and carries him along the good way to the next free place
    function carried(dt, pace) {
      at += dt; const last = mode === 'lost'; if (at < N.DAZE) { back *= 1 - dt * 5; me.x -= back * dt; me.y += (clamp(C.at(me.x), -60, 210) - me.y) * dt * 1.5; dy = me.y - C.at(me.x); me.v = 0; }
      else { const q = ease(clamp((at - N.DAZE) / .45)); me.x += (last ? 46 : pace * .95) * q * dt; dy *= Math.exp(-dt * 5); const y = C.at(me.x) + dy; me.v = (y - me.y) / Math.max(dt, .004); me.y = last ? lerp(me.y, y, .5) : y; }
      if (!last && me.x >= rel && at > N.DAZE + .4) { act = 'swim'; const i = Math.floor(me.x) - C.start; me.y = C.at(me.x); me.v = clamp((C.Y[i + 1] - C.Y[i]) * pace || 0, -200, 200); m.safe = N.SAFE; m.calm = 0; F.whistle(1, .8); emo('max', 'happy', .9); if (me.y < 0) m.wet = .3; hold = false; }
      note(); was.x = me.x; was.y = me.y; m.x = me.x; m.y = me.y;
    }
    function check() {
      if (!C) return; const s = strong(); const i = C.hit(me.x, me.y, s ? 12 : N.SIZE); if (i >= 0) { if (s) breaks(i); else if (shield) { bump(); breaks(i); } else return bump(); }
      while (nextObj < C.objs.length && C.objs[nextObj].x < me.x - 60) nextObj++;
      for (let j = nextObj; j < C.objs.length && C.objs[j].x < me.x + 60; j++) { const o = C.objs[j]; if (o.off) continue; const y = C.objY(o, t); for (const [dx, dy_, r] of o.parts) if (hyp(o.x + dx - me.x, y + dy_ - me.y) < r + (s ? 12 : N.SIZE - 1)) { if (o.k === 'bird') { if (riding) break; return grab(o); } if (s) flies(o); else return bump(o); break; } if (!o.done && !o.off && me.x > o.x + 4) { o.done = 1; if (o.k === 'boat' && me.y < -40) { st.boats++; o.joy = t; F.bell(); pop('Over!', me.x, me.y - 16, '#ffe27a', 1); } else if (Math.abs(me.y - y) < 40) F.close(); } }
      for (const h of C.hoops) if (!h.got && h.x > was.x && h.x <= me.x && Math.abs(me.y - h.y) < h.r + 6) through(h);
      for (const p of C.picks) if (!p.got && Math.abs(p.x - me.x) < 24 && hyp(p.x - me.x, p.y - me.y) < 24) take(p);
      for (let j = nextMass; j < nextMass + 4 && j < C.masses.length; j++) { const q = C.masses[j]; if (q.in === undefined && me.x > (q.x0 + q.x1) / 2) { q.in = 0; const J = (Math.floor(me.x) - C.start) * R.SLOTS; for (let k = J; k < J + C.num[J / R.SLOTS]; k++) if (C.s1[k] < me.y) q.in = 1; } }
      while (nextMass < C.masses.length && C.masses[nextMass].x1 < me.x - 8) { const q = C.masses[nextMass++]; if (q.in && me.y > 0 && q.k !== 'bar') { st.tunnels++; if (boost <= 0) { for (const p of pod) if (some(.6)) emo(p, pick(['happy', 'note', 'star']), 1); m.happy = .8; F.click(1, .8); } } if (q.in && me.y < 0) { st.arches++; F.bell(); m.happy = .8; } }
      if (duck && !duck.got && Math.abs(duck.x - me.x) < 14 && Math.abs(me.y) < 15) { duck.got = t; st.ducks++; F.quack(); duck.vy = -190; emo('max', 'heart', 1); }
    }
    // before the game: he paddles, and they swim circles around him
    function idle(dt) { t += dt; mt += dt; me.x += 40 * dt; me.y = 0; m.x = was.x = me.x; m.y = was.y = 0; note(); tail(dt, 40); if (baked < 330) { const n = baked++, w = n % 3, q = n / 3 | 0; A.pose(w, (q % 22 - 11) / 40 * 2 * PI, (Math.floor(q / 22) - 2) / 3, 0); } }
    // where dolphin i wants to be
    function place(p, i) {
      const wide = W > 260 ? (i ? 0 : 26) : 0;
      if (mode === 'float' || mode === 'meet') { const q = t * (1.75 - i * .12) + i * 2.1, cy = mode === 'float' ? 16 : Math.max(18, m.y * .5 + 14); return ['play', m.x + 10 + cos(q) * (50 - i * 4), cy + sin(q) * (40 - i * 5), true]; }
      if (gone) { gone += .0; const x = p.x; return ['gone', p.gx = (p.gx ?? x) + 0, 0]; }
      if (act === 'bump') { if (!i && at > N.DAZE * .45 && mode !== 'lost') return ['help', m.x - 2, m.y + 13]; // the others wait where the way is under water
        if (p.wx === undefined) { let x = m.x + 50 + (2 - i) * 34, d = 0; const ok = v => { const y = C.at(v, i); return y > 5 && y < 150; }; while (!ok(x + d) && Math.abs(d) < 160) d = d > 0 ? -d : -d + 6; p.wx = Math.max(m.x + 34 + (2 - i) * 22, x + d); p.wy = Math.max(6, C.at(p.wx, i)); } if (at < N.DAZE + .5 || mode === 'lost') return ['wait', p.wx + sin(t * 1.6 + i) * 3, p.wy + sin(t * 2.3 + i * 2) * 3]; }
      else p.wx = undefined; if (riding && !i) return ['ride', m.x + 1, m.y + 11];
      const o = lerp(p.off, p.near, near) + sin(t * (.5 + i * .13) + i * 2) * 4 + wide, x = m.x + o; let y = C.at(x, i); if (x < C.start) y = lerp(m.y, 0, .5); if (near > .3 && i) y += (i === 1 ? 14 : -12) * near * (y > 20 ? 1 : .3); return ['way', x, y];
    }
    // everything that is not the rules
    function tail(dt, pace) {
      const v0 = pace * me.k; m.safe -= dt; m.wet -= dt; m.happy -= dt; m.dizzy -= dt; lines = Math.max(0, lines - dt); near += ((boost > 0 ? 1 : 0) - near) * Math.min(1, dt * (boost > 0 ? 3 : 1.2));
      if (act === 'swim') { const deep = m.y > 1 || Math.abs(me.v) > 30, q = deep ? clamp(Math.atan2(me.v, v0 * 1.2), -1.2, 1.2) : sin(t * 3) * .08; m.a += (q - m.a) * Math.min(1, dt * (m.y > 0 ? 11 : 15)); m.legs += dt * (hold && m.y > 0 ? 13 : m.y > 0 || Math.abs(m.y) < 4 ? 8 : 0); if (m.turn > 0) { m.turn -= dt / N.SPIN; if (m.turn <= 0) { turned(); m.turn = m.more ? 1 : 0; if (m.more) F.spin(m.spins); m.more = 0; } } }
      else if (act === 'bird') { m.a += (sin(t * 5) * .16 - .12 - m.a) * Math.min(1, dt * 8); m.legs += dt * 9; } else { const q = at < N.DAZE ? sin(at * 9) * .5 * (1 - at / N.DAZE) - .3 : clamp(Math.atan2(me.v, pace), -.9, .9) * .8; m.a += (q - m.a) * Math.min(1, dt * 9); }
      if (m.y > 6 && some(dt * (10 + Math.abs(me.v) * .1))) bit({ x: m.x - cos(m.a) * 14 + rnd(-3, 3), y: m.y - sin(m.a) * 14 + rnd(-4, 4), k: 'bub', vx: v0 * .3, vy: rnd(-26, -8), r: rnd(.6, 2), life: rnd(.4, 1.1) }); if (m.y < -4 && m.wet > 0 && some(dt * 60)) bit({ x: m.x + rnd(-12, 10), y: m.y + rnd(-5, 8), k: 'drop', vx: v0 * .55, vy: me.v * .3, r: 1, life: 2 });
      if ((boost > 0 || kick > 0 || lines > 0) && act !== 'bump' || act === 'bird') for (let i = 0; i < (calm ? 0 : 2); i++) if (some(dt * 40)) bit({ x: cam.x + W + 10, y: m.y + rnd(-80, 80), k: 'line', vx: -rnd(80, 220), r: 1, c: BLUE[i], life: .7 });
      // his friends
      pod.forEach((p, i) => {
        let [s, x, y, loop] = place(p, i); if (gone) { p.gv = Math.min(330, (p.gv || 40) + dt * 420); p.gx += p.gv * dt; x = p.gx; const u = (x + i * 40) / 150 % 1; y = u < .5 ? -52 * 4 * (u * 2) * (1 - u * 2) : 30 * 4 * (u * 2 - 1) * (2 - u * 2); }
        if (p.st !== s) { if (p.st) { p.ex = p.x - x; p.ey = p.y - y; } p.st = s; } const e = Math.exp(-dt * (s === 'help' ? 6 : 4.2)); p.ex *= e; p.ey *= e; const px = p.x, py = p.y; p.x = x + p.ex; p.y = y + p.ey;
        const vy = (p.y - py) / Math.max(dt, .004), wv = (p.x - px) / Math.max(dt, .004), wait = s === 'wait' && Math.abs(p.ex) < 14; p.flip = wait; const q = s === 'ride' || s === 'help' ? m.a * .9 : wait ? sin(t * 2 + i) * .12 : loop ? Math.atan2(vy, wv - pace * .55) : clamp(Math.atan2(vy, Math.max(40, wv) * 1.1), -1.3, 1.3); let d = q - p.a; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; p.a += d * Math.min(1, dt * 12); p.b += (clamp(-d * 3.4, -1, 1) - p.b) * Math.min(1, dt * 9); p.f = sin(t * (p.y > 0 ? 10 : 3) * (boost > 0 ? 1.6 : 1) + i * 2) * (p.y > 0 ? .9 : .3);
        if ((py < 0) !== (p.y < 0) && s !== 'ride' && s !== 'help') splash(p.x, clamp(Math.abs(vy) / 330) * (i === 2 ? .6 : .8), p.y >= 0, mode === 'float' ? 0 : .28);
        p.joy -= dt; if (p.joy > 0 && p.spin <= 0 && p.y < -16 && vy < 60) { p.spin = 1; p.joy = 0; } if (p.spin > 0) p.spin = Math.max(0, p.spin - dt / .55); if (p.y > 8 && some(dt * 5)) bit({ x: p.x - 16, y: p.y + rnd(-3, 3), k: 'bub', vx: v0 * .3, vy: rnd(-22, -8), r: rnd(.6, 1.6), life: rnd(.4, .9) });
        if (mode === 'meet' && !p.met && hyp(p.x - m.x, p.y - m.y) < 27 && mt > 1) { p.met = 1; emo(p, 'heart', 1.1); F.click(p.p, .8); } if (mode !== 'float' && some(dt * .16)) F.click(p.p, .5); });
      if (pel) { if (pel.on) { const e = Math.exp(-pel.t * 9); pel.x = m.x + 2 + pel.dx * e; pel.y = m.y - 24 + (pel.dy + 24) * e; } else { pel.t += dt; pel.x += pel.vx * dt; pel.y -= 70 * dt; if (pel.t > 2.5) pel = null; } }
      world(dt);
      for (const b of bits) { b.t += dt; if (b.k === 'drop') { b.vy += 430 * dt; if (b.y > 1 && b.vy > 0) b.t = 99; } else if (b.k === 'chip') { b.vy += (b.y > 0 ? 130 : 400) * dt; b.vx *= 1 - dt * (b.y > 0 ? 2.4 : .4); } else if (b.k === 'bub') { b.vy += (-46 - b.vy) * Math.min(1, dt * 2.6); b.vx *= 1 - dt * 2.4; if (b.y < 2) b.t = 99; } else if (b.k !== 'line') { b.vx *= 1 - dt * 3; b.vy *= 1 - dt * 3; } b.x += b.vx * dt; b.y += b.vy * dt; } bits = bits.filter(b => b.t < b.life && b.x > cam.x - 20); for (const l of [pops, says, ripples, spouts]) for (const q of l) q.t += dt; pops = pops.filter(q => q.t < (q.big ? .9 : .6)); says = says.filter(q => q.t < q.l); ripples = ripples.filter(q => q.t < 1.4); spouts = spouts.filter(q => q.t < 1.5); if (banner && (banner.t += dt) > 1.9) banner = null;
      if (C) for (const o of C.objs) if (o.off) { const q = o.off; q.t += dt; q.vy += 420 * dt; q.x += q.vx * dt; q.y += q.vy * dt; } if (C && C.objs.length && C.objs[0].x < me.x - 400) { const n = C.objs.findIndex(o => o.x > me.x - 300); if (n > 0) { C.objs.splice(0, n); nextObj = Math.max(0, nextObj - n); } }
      view(dt);
    }
    // fish, birds, the duck, the whale: they come in at the right edge
    function world(dt) {
      const edge = cam.x + W + 50, O = C ? left : 0;
      if (edge > shoalX) { const w = Sea.where(edge), Z = Sea.SEAS[w.i], n = 4 + rnd(0, 6) | 0, k = pick(Z.fish), y = rnd(34, 225), way = some(.7) ? -1 : 1; shoals.push({ x: edge, y, k, way, v: way * rnd(8, 22), f: Array.from({ length: n }, (_, i) => ({ dx: rnd(-24, 24), dy: rnd(-15, 15), x: 0, y: 0, ph: rnd(0, 6) })) }); shoalX = edge + rnd(150, 340); }
      for (const s of shoals) { s.x += s.v * dt; for (const f of s.f) for (const q of [m, ...pod]) { const dx = s.x + f.dx + f.x - q.x, d_ = s.y + f.dy + f.y - q.y, d = hyp(dx, d_) || 1; if (d < 26) { f.x += dx / d * 130 * dt; f.y += d_ / d * 130 * dt; } else { f.x *= 1 - dt * .5; f.y *= 1 - dt * .5; } } } shoals = shoals.filter(s => s.x > cam.x - 60);
      if (edge > birdX) { const n = 2 + rnd(0, 4) | 0; const y = -rnd(96, 250); for (let i = 0; i < n; i++) gulls.push({ x: edge + i * 13 + rnd(0, 5), y: y + (i & 1 ? 9 : 0) + rnd(-3, 3), vx: rnd(30, 44), vy: 0, ph: rnd(0, 3) }); birdX = edge + rnd(700, 1400); }
      for (const g of gulls) g.x += g.vx * dt; gulls = gulls.filter(g => g.x > cam.x - 20 && g.x < cam.x + W + 220);
      if (C) { for (const w of C.whales) { const d = w.x - me.x; if (d < 380 && !w.sung) { w.sung = 1; F.whale(); } if (d < 260 && d > 10 && some(dt * 9)) for (let i = 0; i < 4; i++) bit({ x: w.x + rnd(-3, 3), y: -3, k: 'drop', vx: rnd(-14, 14), vy: -rnd(60, 130), r: some(.4) ? 2 : 1, life: 2 }); }
        for (const s of spouts) if (s.t < .9) for (let i = 0; i < (calm ? 3 : 9); i++) bit({ x: s.x + rnd(-6, 6), y: -4, k: 'drop', vx: rnd(-34, 34), vy: -rnd(190, 380) * (1 - s.t * .5), r: some(.6) ? 2 : 1, life: 3, c: some(.7) ? WHITE : Sea.mood?.sea[0] ?? WHITE });
        if (!duck && edge > O + duckX && mode === 'play') duck = { x: edge, y: 0, vy: 0 }; if (duck) { if (duck.got) { duck.vy += 390 * dt; duck.y += duck.vy * dt; duck.x += 60 * dt; if (duck.y > 0 && duck.vy > 0) { duck.y = 0; duck.vy = duck.vy > 60 ? -duck.vy * .4 : 0; } } if (duck.x < cam.x - 30) { duck = null; duckX = me.x - O + rnd(4000, 8000); } } }
    }
    const from = () => Math.min(W * .245, 150), lead = { x: 0 };
    function view(dt) {
      // the higher he leaps and the deeper he dives, the further away the picture goes
      const far = mode === 'float' ? 0 : m.y < 0 ? clamp((-m.y - N.HIGH[0]) / N.HIGH[1], 0, 1.6) : clamp((m.y - N.LOW[0]) / N.LOW[1]) * .8; zoom = calm ? .6 : zoom + (far - zoom) * Math.min(1, dt * 2.6); if (far === 0 && zoom < .012) zoom = 0; size();
      const s = W / (own.clientWidth || 390), h = H - ((a.high || 0) + (a.low || 0)) * s;   // h: what you see of the picture. In the app it runs on above (a.high) and below (a.low), under the bars of the browser
      const f = m.y < 0 ? .2 : h > 400 ? .3 : .42, y = m.y < 0 ? Math.min(m.y * f, m.y + h / 2 - 104) : Math.max(m.y * f, m.y - h / 2 + 92), r = (mode === 'float' ? h * .19 : mode === 'lost' && mt > 1.4 ? -h * .2 : 0) + ((a.low || 0) - (a.high || 0)) / 2 * s; cam.y += (y + r - cam.y) * (dt ? 1 - Math.exp(-dt * (mode === 'lost' ? 2.5 : 5.5)) : 1);
      // in a boost he runs a little ahead of the picture, after a bump he falls back
      const want = act === 'swim' ? near * W * .05 : 0; lead.x += (want - lead.x) * Math.min(1, dt * 3); cam.x = m.x - from() - lead.x + (mode === 'float' || mode === 'meet' ? -W * .13 : 0) * 1; if (mode === 'play' && mt < 1.2) cam.x -= W * .13 * (1 - ease(mt / 1.2)); shake = Math.max(0, shake - dt * 11); Sea.move(Math.min(dt, .034), cam.x - 30, cam.x + W + 40);
    }
    // one square is a whole number of dots on the screen (W0 by H0 squares). When the picture moves away there are more of them (W by H)
    let cw = 0, ch = 0, W0 = 195, H0 = 422; function size() { const w = own.clientWidth || 390, h = own.clientHeight || 844, dpr = Math.min(devicePixelRatio || 1, 3); if (cw !== Math.round(w * dpr) || ch !== Math.round(h * dpr)) { cw = own.width = Math.round(w * dpr); ch = own.height = Math.round(h * dpr); } const unit = Math.max(1, Math.round((ch - ((a.high || 0) + (a.low || 0)) * dpr) / 500), Math.ceil(cw / 730)); W0 = Math.round(cw / unit); H0 = Math.round(ch / unit); W = Math.min(1024, Math.round(W0 * (1 + zoom * N.ZOOM))); H = Math.round(ch * W / cw); if (H > G.TALL) { W = Math.round(W * G.TALL / H); H = G.TALL; } G.size(W, H); }

    // ---- the picture
    let jx = 0, jy = 0; const X = x => x - cam.x + jx, Y = y => y - Math.round(cam.y - H / 2) + jy;
    // under water things take a little of its colour, in the evening a little of the air's
    const tone = y => { const M = Sea.mood; return y > 2 ? { fog: Sea.waterAt(y), fk: Math.round(16 + y * .42 + M.night * 90) } : { fog: M.air, fk: Math.round(M.night * 190) }; };
    function drawPod(p) { const a0 = p.a - (p.spin > 0 ? ease(1 - p.spin) * PI * 2 : 0), s = A.pose(p.who, a0, p.spin > 0 ? -1 : p.b, p.f); blit(s, X(p.x), Y(p.y), { ...tone(p.y), flip: p.flip }); }
    function drawMax() {
      const x = X(m.x), y = Y(m.y), o = tone(m.y); o.fk = o.fk * .6 | 0; const sits = riding || act === 'help' || act === 'bump' && at > N.DAZE; if (sits) { blit(A.max.sit, x - 1, y - 5, { ...o, rot: Math.round(m.a * 14) / 14 || 0 }); return; }
      if (m.safe > 0 && !m.calm && boost <= 0 && kick <= 0 && act === 'swim' && Math.floor(t * 14) & 1) return; const air = m.y < -3, r = m.turn > 0 ? -ease(clamp(1 - m.turn)) * PI * 2 : 0; let s;
      if (m.turn > 0 || act === 'bump') s = A.max.tuck; else if (air) s = me.v < 40 ? A.max.up[0] : hold ? A.max.dive[0] : A.max.happy[0]; else if (m.y < 5 && Math.abs(me.v) < 40) s = A.max.happy[Math.floor(t * 7) & 3]; else s = (hold ? A.max.swim : A.max.happy)[Math.floor(m.legs) & 3];
      const bob = !air && m.y < 6 && Math.abs(me.v) < 40 && act === 'swim' ? Sea.wave(m.x, t) - 1 : 0; blit(s, x, y + bob, { ...o, rot: Math.round((m.a + r) * 20) / 20 || 0 });
    }
    // a hoop stands across his way: half of it lies behind him, half in front
    const GOLD = ['#fff6ae', '#ffd83f', '#f0a02c', '#b8691c'].map(G.col), CREAM = ['#ffffff', '#fff6e8', '#ffe0d0', '#d89a84'].map(G.col);
    function hoop(h, front) {
      const x = X(h.x), y = Y(h.y); if (x < -30 || x > W + 30) return; let k = h.r, al = 256; if (h.got) { const q = (t - h.got) / .34; if (q > 1) return; k += q * 13; al = 256 * (1 - q); } const s = h.got ? 0 : sin(t * 6 + h.i) * .7, rx = k * .4, e0 = front ? PI / 2 : -PI / 2, w = PI / 6;
      for (let i = 0; i < 4; i++) { const o = 1.5 - i; ring(x, y, rx + o * .8, k + o + s, GOLD[i], al, e0, e0 + PI, 0, 0, h.dir); for (const v of [e0 + PI * .16, e0 + PI * .5 - w / 2, e0 + PI * .84 - w]) ring(x, y, rx + o * .8, k + o + s, CREAM[i], al, v, v + w, 0, 0, h.dir); }
    }
    // the pelican with him: its feet hold the strap on his back, so it is drawn over him
    function bird() { blit(B.carry[Math.floor(t * 14) % 6], X(pel.x), Y(pel.y), tone(-20)); }
    // the colours he pulls behind him while he is quick
    function ribbon() { if (boost <= 0 && kick <= 0 || act !== 'swim') return; const L = riding ? BAND : BLUE, n = L.length, l = riding ? 74 : 52, f = Math.min(1, (boost > 0 ? boost : kick) * 3); for (let i = 6; i < l; i++) { const u = m.x - 8 - i, y = track[Math.floor(u) & (TR - 1)], q = track[Math.floor(u - 1) & (TR - 1)], al = (1 - i / l) * 210 * f | 0, h = Math.max(1, Math.min(14, Math.abs(q - y))); for (let j = 0; j < n; j++) rect(X(u), Y(Math.min(y, q) + (j - n / 2) * 2 + 3), 1, Math.max(2, h), L[j], al); } }
    function things(front) {
      for (const o of C.objs) { const q = o.off, x = X(q ? q.x : o.x); if (x < -60) continue; if (x > W + 60) { if (q) continue; break; } if (q && q.t > 1.6) continue; const y0 = q ? q.y : C.objY(o, t), T = tone(y0), k = o.k; T.fk = T.fk * .55 | 0; const rot = q ? Math.round(q.t * 9 * 8) / 8 : 0; if (rot) T.rot = rot;
        if (k === 'jelly') { const f = [0, 1, 2, 1][Math.floor(t * 4 + o.n) & 3]; if (Sea.mood.glow > .1) disc(x, Y(y0), 17, 15, '#f0a0ff', 26); if (!q) for (let i = 0; i < 5; i++) for (let v = 0; v < 11; v++) rect(x - 8 + i * 4 + sin(t * 3 + v * .5 + i) * 1.6, Y(y0 + 6 + v), 1, 1, i & 1 ? '#ffc2fa' : '#c880e8', 230 - v * 14); blit(A.sting[f], x, Y(y0), T); }
        else if (k === 'puff') { const d = o.x - m.x, big = clamp((150 - Math.abs(d)) / 80); blit(B.puff[Math.min(3, Math.floor(big * 3.2 + (sin(t * 3 + o.n) > .6 ? .5 : 0)))], x, Y(y0), T); } else if (k === 'bird') blit(B.carry[Math.floor(t * 11 + o.n) % 6], x, Y(y0), T);
        else if (k === 'crate' || k === 'buoy') { const w = q ? 0 : Sea.wave(o.x, t) * .7; blit(B[k], x, Y(y0 + w - (k === 'buoy' ? 5 : 3)), q ? T : { ...T, rot: k === 'buoy' ? Math.round(sin(t * 2 + o.n) * 3) / 24 || 0 : 0 }); }
        else if (k === 'boat') { const w = q ? q.y : Sea.wave(o.x, t) * .7; blit(A.boat, x, Y(w - 18), T); blit(A.crab[o.joy && Math.floor(t * 8) & 1 ? 0 : 1], x - 30, Y(w - 34 - (o.joy ? Math.abs(sin((t - o.joy) * 9)) * 5 : 0)), T); } }
      for (const p of C.picks) { const x = X(p.x); if (x < -30) continue; if (x > W + 30) continue; const g = p.got ? (t - p.got) / .3 : 0; if (g >= 1) continue; const y = Y(p.y + sin(t * 2.2 + p.x) * 2.5), k = p.k === 'heart' && hearts >= N.LIVES ? 'bubble' : p.k, r = 15 + g * 14 + sin(t * 5) * .6; disc(x, y, r + 5, r + 5, k === 'ride' ? '#ffe27a' : k === 'heart' ? '#ff9aa2' : '#c4f2ff', 50 * (1 - g) | 0); Reef.ball(x, y, r, 256 * (1 - g) | 0); if (!g) blit(B.icon[k], x + (k === 'speed' ? Math.round(sin(t * 8)) : 0), y); }
    }
    function draw() {
      size(); jx = shake > .2 ? Math.round(rnd(-1, 1) * shake) : 0; jy = shake > .2 ? Math.round(rnd(-1, 1) * shake) : 0; const c = { x: cam.x - jx, y: cam.y - jy }, glows = []; Sea.back(c, t, calm); const M = Sea.mood;
      for (const g of gulls) blit(A.gull[Math.floor(t * 4 + g.ph) & 1], X(g.x), Y(g.y), tone(-20));
      if (C) for (const w of C.whales) { const d = w.x - m.x; if (d > 380 || d < -300) continue; const up = ease(clamp((330 - d) / 170)) * ease(clamp((d + 300) / 170)), y = 36 + (1 - up) * 96 + sin(t * 1.2) * 1.5; blit(A.whale[Math.floor(t * 4) % 6], X(w.x - 66), Y(y), { fog: Sea.waterAt(y + 20), fk: 40 + (1 - up) * 110 + M.night * 100 | 0 }); }
      if (C && best > 60 && !beat) { const x = X(left + best * 10); if (x > -30 && x < W + 30) blit(B.flag[Math.floor(t * 5) % 3], x + 8, Y(Sea.wave(left + best * 10, t) * .6 + 6), { ...tone(-9), foot: 1 }); }
      for (const s of shoals) for (const f of s.f) { const x = X(s.x + f.dx + f.x), y = Math.max(10, s.y + f.dy + f.y + sin(t * 2 + f.ph) * 1.5); if (x > -12 && x < W + 12) blit(A.fish[s.k][Math.floor(t * 6 + f.ph) & 1], x, Y(y), { flip: s.way < 0, fog: Sea.waterAt(y), fk: 60 + M.night * 60 | 0 }); }
      if (C) { Reef.tops(C, X, Y, t, tone, cam.x, cam.x + W); Reef.rocks(C, cam.x - jx, Math.round(cam.y - H / 2) - jy, t); }
      Sea.ground(c, t, glows); for (const [x, y] of glows) disc(x, y, 9, 9, '#8ff0ff', 24);
      if (M.glow > .1) for (let i = 0; i < 46; i++) { const x = ((hash(i, 91) * 400 - cam.x * .85) % (W + 20) + W + 20) % (W + 20) - 10, y = 12 + hash(i, 92) * 150 + sin(t + i) * 4; rect(x, Y(y), 1, 1, i % 3 ? '#8ff0ff' : '#c8ffd8', (120 + sin(t * 2 + i) * 90) * M.glow | 0); }
      rush(); if (C) { if (mode === 'play') trail(); things(); } if (duck) blit(A.duck, X(duck.x), Y((duck.got ? duck.y : 0) + Sea.wave(duck.x, t) - 4), { ...tone(-9), flip: true });
      if (C) for (const h of C.hoops) hoop(h, false); ribbon(); for (const i of [2, 1, 0]) drawPod(pod[i]); drawMax(); if (pel) bird(); if (C) for (const h of C.hoops) hoop(h, true); if (shield || mode === 'lost' && gone) { const q = clamp((t - shieldT) / .25), r = 21 * q + sin(t * 4) * .7; if (r > 3) Reef.ball(X(m.x), Y(m.y - (mode === 'lost' ? 3 : 0)), r); }
      for (const b of bits) { const x = X(b.x), y = Y(b.y); if (b.k === 'bub') bub(x, y, b.r, 0xfffff4d8, 170 * (1 - b.t / b.life) + 40 | 0); else if (b.k === 'line') rect(x, y, 16, 1, b.c, 130 * (1 - b.t / b.life) | 0); else rect(x, y, b.r, b.r, b.c, b.k === 'drop' ? 240 : b.k === 'chip' ? 256 * Math.min(1, (1 - b.t / b.life) * 3) | 0 : 256 * (1 - b.t / b.life) | 0); }
      for (const r of ripples) { const q = r.t / 1.4, w = 8 + q * (24 + r.k * 40), x = X(r.x), y = Y(Sea.wave(r.x, t)); for (const s of [-1, 1]) rect(x + s * w - 3, y, 6, 1, WHITE, 200 * (1 - q) | 0); }
      for (const r of ripples) crown(r); Sea.skin(c, t); Sea.front(c, t);
      if (act === 'bump' || m.dizzy > 0 && mode !== 'float') for (let i = 0; i < 4; i++) { const e = t * 6 + i * 1.57; blit(A.em.star, X(m.x + cos(e) * 15), Y(m.y - 13 + sin(e) * 5)); }
      for (const s of says) { const q = s.who === 'max' ? m : s.who, up = Math.min(1, s.t / .12), e = s.t > s.l - .3 ? (s.l - s.t) / .3 : 1, w = A.em[s.n]; if (q.x === undefined || !w) continue; let ex = q.x + (q === m ? 9 : 12), ey = q.y - 20 - up * 4 - s.t * 3; if (q !== m && Math.abs(ex - m.x - 6) < 24 && ey > m.y - 27 && ey < m.y + 16) { ey = m.y - 27; ex -= q.who * 9; } blit(w, X(ex), Y(ey), { a: 256 * e | 0 }); }
      for (const p of pops) { const q = p.t / (p.big ? .9 : .6); text(p.s, clamp(X(p.x) + 4, 20, W - 20), Y(p.y) - ease(clamp(q * 1.6)) * 14, p.c, { k: p.big ? 2 : 1, a: q > .6 ? 256 * (1 - (q - .6) / .4) | 0 : 256 }); }
      G.show(ctx, cw, ch); if (a.words !== false && mode !== 'float' && !(mode === 'lost' && mt > 1.4)) { const words = G.sheet(W0, H0, hud); ctx.imageSmoothingEnabled = false; ctx.drawImage(words, 0, 0, cw, ch); }
    }
    // the splash itself: a crown of foam that opens like a flower, and after a big leap a jet shoots up in the middle
    function crown(r) {
      const k = r.k * (calm ? .6 : 1), life = .34 + k * .34, q = r.t / life, M = Sea.mood; if (k < .16) return; const foam = G.mix(WHITE, M.air, M.night * 260), tint = G.mix(M.sea[0], foam, 130), drift = r.t * 26;
      if (q < 1) { const R = 4 + (7 + k * 21) * Math.sqrt(q), tall = (r.down ? 58 : 34) * k * 4 * q * (1 - q) * (1.25 - q * .4); for (let d = -Math.ceil(R); d <= R; d++) { const u = Math.abs(d) / R, n = hash(Math.round(r.x) + (d >> 1), 7), h = tall * (.22 + .78 * Math.max(0, 1 - Math.abs(u - .74) / .34)) * (.62 + n * .55); if (h < 1.5) continue; const x = X(r.x + d + drift * .5 + Math.sign(d) * h * .16), y = Y(Sea.wave(r.x + d, t)); for (let v = 0; v < h; v++) { const e = v / h; if (e > .55 && hash(d + v * 3, Math.round(r.x)) < (e - .45) * 1.1 + q * .25) continue; rect(x + (d < 0 ? -1 : 1) * e * e * h * .3, y - v, 1, 1, e > .7 || n > .72 ? foam : tint, 245 - q * 90 | 0); } } }
      const z = (r.t - life * .55) / (.42 + k * .2); if (r.down && k > .5 && z > 0 && z < 1) { const h = 62 * k * 4 * z * (1 - z); for (let v = 0; v < h; v++) { const e = v / h, w = 1 + (1 - e) * 3.2 * k + (e > .86 ? 1 : 0); if (hash(v >> 1, 3) < e * .3) continue; rect(X(r.x + drift) - w / 2, Y(Sea.wave(r.x + drift, t)) - v, Math.round(w), 1, e > .5 ? foam : tint, 235 - z * 80 | 0); } }
    }
    // the rush: small lights in the water and the wind, nearer than he is. The faster he goes, the longer the lines they draw
    function rush() { if (calm || !C || mode !== 'play') return; const v = act !== 'bump' ? R.pace(N, me.x) * me.k : 40, q = clamp((v - 96) / 140, 0, 1.5), n = Math.round(12 + q * 34), top = cam.y - H / 2, span = W + 90; for (let i = 0; i < n; i++) { const f = 1.2 + hash(i, 101) * .9, x = ((hash(i, 102) * 1700 - cam.x * f) % span + span) % span - 45, y = ((hash(i, 103) * 900 - cam.y * f * .5) % H + H) % H, wy = y + top, l = 1 + q * 18 * (f - .8); if (Math.abs(wy) < 8) continue; rect(x, y, Math.round(l), f > 1.8 && q > .5 ? 2 : 1, wy > 0 ? Sea.mood.sea[0] : WHITE, (wy > 0 ? 70 : 50) + q * 66 | 0); } }
    // the ways as small bubbles: only for the first games. The first one tells when to press: yellow = hold, white = let go. The others are blue
    function trail() { if ((saved.plays || 0) >= 3) return; const end = left + (fresh ? 3000 : 1500); for (let w = R.WAYS - 1; w >= 0; w--) for (let x = Math.ceil((m.x + 14) / 9) * 9; x < cam.x + W + 6; x += 9) { if (x < C.start) continue; const f = clamp((end - x) / 500); if (f <= 0) break; const y = C.at(x, w), c = w ? '#a8e4ff' : C.press(x) ? '#ffe27a' : WHITE; if (w && Math.abs(y - C.at(x)) < 9) continue; rect(X(x) - 1, Y(y), 3, 1, c, (w ? 120 : 220) * f | 0); rect(X(x), Y(y) - 1, 1, 3, c, (w ? 120 : 220) * f | 0); } }

    // ---- the few words and signs on top
    const HAND = G.grid(['...##......', '...##......', '...##......', '...####....', '...######..', '##.#######.', '###########', '.##########', '..#########', '..########.', '...#######.', '...######..'], { '#': '#fff6e8' });
    function hud() {
      const W = W0, H = H0, k = own.clientWidth ? W / own.clientWidth : 1, top = Math.round(((a.top || 0) + 14) * k), cx = Math.round(W / 2); let y = top + 1;
      if (mode !== 'meet') { text(st.far + ' m', cx, y, beat ? '#ffe27a' : WHITE, { k: 3 }); y += 27; for (let i = 0; i < Math.max(N.BUMPS, hearts); i++) { const f = t - heartT < .8 && (i === hearts || i === hearts - 1), j = f ? Math.round(sin((t - heartT) * 24) * 2) : 0; blit(B.heart[i < hearts ? 0 : 1], cx - 11 * (Math.max(N.BUMPS, hearts) - 1) / 2 + i * 11, y + 4 + (f ? j : 0)); } y += 14;
        // how much of the boost is left
        if (boost > 0) { rect(cx - 21, y - 1, 42, 5, '#123240'); rect(cx - 20, y, Math.round(40 * clamp(boost / boostAll)), 3, riding ? '#ffe27a' : '#7fd4ff'); } } y += 10;
      if (a.strip) y = Math.max(y, Math.round((a.strip + 9) * k));                    // a message lies there: the big words go below it
      if (banner) { const b = banner, i = Math.min(1, b.t / .16), o = b.t > 1.5 ? clamp((b.t - 1.5) / .4) : 0, x = cx + (calm ? 0 : (1 - ease(i)) * -W + o * o * W), z = G.long(b.s.toUpperCase(), 3) < W - 16 && b.s.length < 9 ? 3 : G.long(b.s.toUpperCase(), 2) < W - 10 ? 2 : 1; text(b.s, x, y, b.c, { k: z }); if (b.sub) text(b.sub, x, y + 8 * z + 5, WHITE); }
      // the first game: a hand shows when to press
      if (fresh && (mode === 'meet' || C && act === 'swim' && m.x < C.start + 760)) { if (mode === 'meet') { if (m.y > 62) hint = false; else if (m.y < 4 && me.v >= -20) hint = true; } const press = mode === 'meet' ? hint : m.x < C.start - 10 ? m.y < 30 && m.y > -1 && hint : !!C.press(m.x + 12), u = cx, v = H - Math.round((118 + (a.low || 0)) * k); blit(HAND, u + 3, v + (press ? 5 : 0)); if (press) { const q = (t * 1.6) % 1; if (q < .8) ring(u - 1, v, 7 + q * 9, 7 + q * 9, WHITE); ring(u - 1, v, 6, 6, '#ffe27a'); } text(press ? 'Hold' : 'Let go', cx, v + 17, press ? '#ffe27a' : WHITE, { k: 3 }); }
    }
    let hint = true;

    // ---- the finger
    const down = () => { if (over || hold) return; if (act === 'bird' && at > .4) drop(); if (act !== 'swim') return; hold = true; pressT = t; pressAir = mode !== 'float' && me.y < -6; if (me.y >= 0) F.dive(); }, up = () => { if (!hold) return; hold = false; if (pressAir && t - pressT < N.TAP && me.y < -8 && !over && !riding && (me.v < 0 ? -me.v / N.GRAV : 0) + Math.sqrt(2 * (-me.y + (me.v < 0 ? me.v * me.v / 2 / N.GRAV : 0)) / N.GRAV + (me.v > 0 ? (me.v / N.GRAV) ** 2 : 0)) - (me.v > 0 ? me.v / N.GRAV : 0) > N.SPIN * (1.1 + (m.turn > 0 ? m.turn : 0))) spin(); };
    N.FROM = 1e9; Sea.zero = 0; Sea.calmDown(); size(); view(0);
    return { update, draw, down, move() { }, up, swipe() { }, idle, get state() { return st; }, get score() { return st.far; }, test: { me, m, cam, pod, N, get C() { return C; }, get mode() { return mode; }, get act() { return act; }, get t() { return t; }, get hearts() { return hearts; }, set hearts(v) { hearts = v; }, get boost() { return boost; }, get hold() { return hold; }, get W() { return W; }, get H() { return H; }, get over() { return over; }, strong, give(k) { take({ k, x: me.x, y: me.y }); }, bump: () => bump(), skip() { if (mode === 'float') begin(); if (mode === 'meet') chase(); }, go(x) { x = C.free.find(v => v >= x) ?? (C.upTo(x + 1500), C.free.find(v => v >= x)); C.upTo(x + 1500); me.x = was.x = m.x = noted = x; me.y = 0; me.v = 20; m.safe = 0; st.sea = Sea.where(x).n; shoals = []; gulls = []; shoalX = x + 60; birdX = x + 200; nextObj = 0; while (nextMass < C.masses.length && C.masses[nextMass].x1 < x) nextMass++; } } };
  }
  let baked = 0;
  return {
    id: 'dolphin', name: 'Dolphin chase', line: 'Swim with the dolphins. Keep up as long as you can.', unit: 'm', N, TASKS, tasksNow, load, KEY,
    steps: [[['@bar'], '', 'Hold', 'Hold to dive. Hold longer to go deeper.'], [['@up'], '', 'Let go', 'Let go to leap. The deeper you are, the higher he goes.'], [['heart'], '', 'Keep up', 'Every bump costs a heart. Lose them all and the dolphins swim off.']],
    // shown one after the other at the top the first time. Each goes when it is done
    coach: [{ from: .6, w: 'Swim around with the dolphins.', ok: s => s.mode === 'play' }, { from: 5, w: 'Follow any dolphin. Each one takes its own route.', ok: s => s.far > 60 }, { from: 14, w: 'Jump through hoops. They make you fast.', ok: s => s.hoops > 0 || s.t > 26 }, { from: 27, w: 'Leap up to a bird and it’ll carry you.', ok: s => s.birds > 0 || s.t > 40 }, { from: 41, w: 'Tap in the air: he spins.', ok: s => s.spins > 0 || s.t > 55 }],
    picture(i) { const s = G.sprite(64, 40), P = (q, x, y) => G.put(s, q, x, y); for (let y = 0; y < 40; y++) for (let x = 0; x < 64; x++) s.p[y * 64 + x] = G.col(y < (i === 1 ? 26 : i ? 0 : 9) ? '#bfe6f8' : y < (i === 1 ? 28 : i ? 0 : 11) ? '#ffffff' : '#36b0cf'); const turn = (q, r) => { const o = G.sprite(54, 54), b = q.big ||= G.twice(q); for (let y = 0; y < 54; y++) for (let x = 0; x < 54; x++) { const u = x - 27, v = y - 27, X = (u * cos(r) + v * sin(r) + 27) * 2 | 0, Y = (-u * sin(r) + v * cos(r) + 27) * 2 | 0; if (X >= 0 && Y >= 0 && X < b.w && Y < b.h) o.p[y * 54 + x] = b.p[Y * b.w + X]; } return o; };
      if (i === 0) P(turn(A.max.swim[0], .6), 5, -4); if (i === 1) { P(A.pose(0, -.5, -.6), -14, -4); P(turn(A.max.up[0], -.35), 15, -12); }
      if (i === 2) { const R_ = Reef.ROCK[0].r; for (let x = 0; x < 64; x++) for (let y = 0; y < 40; y++) { const a = 5 + sin(x * .22) * 2.4, b = 33 + sin(x * .17 + 1) * 2.2; if (y < a) G.dot(s, x, y, 1, 1, R_[y > a - 2 ? 4 : y > a - 4 ? 3 : 2]); if (y > b) G.dot(s, x, y, 1, 1, R_[y < b + 2 ? 0 : y < b + 4 ? 1 : 2]); } P(A.pose(2, .05, 0), 6, -16); P(turn(A.max.happy[0], 0), -14, -5); } return G.canvas(s); },
    close() { DolphinSound.stop(); DolphinSound.hurry(false); if (own) own.remove(); }, make,
  };
})();
return { Gfx: DolphinGfx, Art: DolphinArt, Sound: DolphinSound, Sea: DolphinSea, Game: DolphinGame };
}
// Dolphin chase inside the app: what the page of the preview (stage.js) does, done with the app's own shell (app/games/shell.js), goals, scores and dog.
// The game itself (DolphinKit) is only built the first time somebody plays it. That takes a moment, so nothing of it runs when the app starts.
(() => {
  const el = id => document.getElementById(id), ID = 'dolphin';
  let D = null, run = null, ticked = false, last = 0, ci = 0, first = false, quiet = false, say = null, mute = null;
  // the shell keeps the scores and the goals, for each person. The game only asks how often he played and what the best is
  const kit = () => D ||= DolphinKit(() => ({ plays: Goals.sums(ID).games, best: MiniGames.mine(ID) }));
  // your own dog, in his coat, with his scarf and his hat
  const dress = () => kit().Art.suit(n => { const c = Home.kit.sprite(n); return { w: c.width, h: c.height, p: new Uint32Array(c.getContext('2d').getImageData(0, 0, c.width, c.height).data.buffer.slice(0)) }; });
  const X_ = '<svg viewBox="0 0 9 9" width="21" height="21" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M1 1h2v1h1v1h1V2h1V1h2v2H7v1H6v1h1v1h1v2H6V7H5V6H4v1H3v1H1V6h1V5h1V4H2V3H1z"/></svg>',
    SOUND = '<svg viewBox="0 0 11 9" width="33" height="27" shape-rendering="crispEdges" aria-hidden="true"><path fill="currentColor" d="M0 3h2v3H0zM2 2h1v5H2zM3 1h1v7H3zM4 0h1v9H4z"/><path class="on" fill="currentColor" d="M6 3h1v3H6zM8 1h1v1H8zM9 2h1v5H9zM8 7h1v1H8z"/><path class="no" fill="currentColor" d="M6 2h1v1H6zM7 3h1v1H7zM8 4h1v1H8zM9 5h1v1H9zM10 6h1v1h-1zM10 2h1v1h-1zM9 3h1v1H9zM7 5h1v1H7zM6 6h1v1H6z"/></svg>',
    CSS = `#g-stage>#g-dolphin{pointer-events:none}#g-say{position:absolute;z-index:5;left:12px;right:12px;top:99px;max-width:366px;margin:auto;display:flex;align-items:center;min-height:48px;padding:3px 0 6px 15px;background:var(--bg);color:var(--ink);box-shadow:inset 0 -3px 0 var(--lo);clip-path:var(--r1);font:400 21px/21px var(--f);animation:g-say .24s cubic-bezier(.2,.8,.3,1) 1}#g-say[hidden],#g-mute[hidden]{display:none}#g-say span{flex:1}#g-say button{width:48px;height:45px;flex:none;color:inherit;display:grid;place-items:center}@keyframes g-say{from{transform:translateY(-18px);opacity:0}}
#g-mute{position:absolute;z-index:9;left:57px;top:3px;width:48px;height:48px;color:var(--lt);display:grid;place-items:center;filter:drop-shadow(3px 0 0 var(--out)) drop-shadow(-3px 0 0 var(--out)) drop-shadow(0 3px 0 var(--out)) drop-shadow(0 -3px 0 var(--out))}#g-mute.off .on,#g-mute:not(.off) .no{display:none}@media (prefers-reduced-motion:reduce){#g-say{animation:none}}`;
  function build() {
    if (say) return; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s);
    say = document.createElement('div'); say.id = 'g-say'; say.hidden = true; say.setAttribute('role', 'status'); say.innerHTML = `<span></span><button aria-label="Close">${X_}</button>`; say.lastChild.onclick = () => { ci++; tell(); };
    mute = document.createElement('button'); mute.id = 'g-mute'; mute.hidden = true; mute.innerHTML = SOUND; mute.onclick = () => { S.sound = S.sound === false; save(); D.Sound.volume(); ear(); mute.blur(); }; el('g-stage').append(say, mute);
    // away for a moment: the music stops too. The first tap brings both back
    document.addEventListener('visibilitychange', () => { if (document.hidden && run) { D.Sound.stop(); run.up(); quiet = true; } }); addEventListener('blur', () => run?.up());
    el('g-stage').addEventListener('pointerdown', () => { if (run && playing()) D.Sound.unlock(); }, true);
  }
  const ear = () => { mute.className = S.sound === false ? 'off' : ''; mute.setAttribute('aria-label', S.sound === false ? 'Sound on' : 'Sound off'); };
  const card = () => !el('g-start').hidden, playing = () => !card() && el('g-end').hidden && !MiniGames.test.over;
  function tell(w) { say.hidden = !w; if (w && say.firstChild.textContent !== w) say.firstChild.textContent = w; }
  // the first game: one line at the top at a time. It goes when it is done, or with its cross. A goal that is won goes first
  function coach() { const c = first && D.Game.coach[ci]; if (!c) return; if (c.ok(run.state)) { ci++; tell(); } else if (run.state.t > c.from && say.hidden) tell(c.w); say.style.visibility = el('g-got').hidden ? '' : 'hidden'; }
  const low = e => e.hidden || e.style.visibility === 'hidden' ? 0 : e.offsetTop + e.offsetHeight;
  function make(api) {
    kit(); build(); const cv = api.g.canvas, up = () => -cv.offsetTop, under = () => Math.max(0, cv.clientHeight - up() - el('g-stage').clientHeight);
    const a = { g: api.g, W: 390, calm: api.calm || S.calm === true, get words() { return api.words; }, get high() { return up(); }, get low() { return under(); }, get top() { return up(); }, get strip() { const y = Math.max(low(say), low(el('g-got'))); return y ? y + up() : 0; }, end(n, why) { tell(); api.end(n, why); } };
    if (!card()) D.Sound.unlock(); run = D.Game.make(a); const own = el('g-dolphin'); own.style.top = own.style.height = ''; first = !card() && !Goals.sums(ID).games; ci = 0; tell(); ear(); const mine = run;
    return {
      update(dt) { ticked = true; if (quiet) { quiet = false; D.Sound.start(D.Sea.where(mine.test.me.x).i); } mine.update(dt); if (!MiniGames.test.over) coach(); },
      draw() {
        const n = performance.now(), dt = Math.min(.034, (n - last) / 1000 || 0); last = n; mute.hidden = !playing(); if (!ticked) { if (card()) mine.idle?.(dt); else if (mine.test.mode === 'lost') mine.update(dt); } ticked = false; D.Gfx.last.f = Skin.on() ? (g, c) => Skin.paint(g, c, null) : null; mine.draw();
      },
      down: p => mine.down(p), up: p => mine.up(p), move() { }, swipe() { }, get state() { return mine.state; }, get test() { return mine.test; },
    };
  }
  MiniGames.add({
    id: ID, name: 'Dolphin chase', line: 'Swim with the dolphins. Keep up as long as you can.', unit: 'm', back: 'Back to the sea', make, picture: i => kit().Game.picture(i), get steps() { dress(); return kit().Game.steps; },
    close() { if (!D) return; D.Game.close(); run = null; quiet = false; tell(); mute.hidden = true; if (Home.kit.gl.on) Planet.G?.sleep(false); Mates.chased(); },
  });
})();
