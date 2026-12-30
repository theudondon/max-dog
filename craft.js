// Round 37. Any colour for everything you buy, and furniture you can pull bigger like a room.
// A colour is [hue 0 to 359, or -1 for grey, light 0 to 100]. A size is [steps wider, steps deeper], one step is 8.5. Nothing saved = the thing as it always was.
// Saved: S.look { 'couch': { c, s } } for his own things (his beds: 'sleep-royal', rugs: 'rug-stripe', bowls, gear, clothes: 'neck-red', roof, out, fences: 'fence-wood'), in a room as fifth part of its things (g: [name, x, z, turned, { c, s }]), its floor fc, in S.land as sixth part.
// How: a picture is copied square by square to a free part of the sheet (names with ~), the squares of its main colour point to 32 colours of its own (a dye), from dark to light. Moving the slider only changes those 32 colours. A bigger size copies the edges as they are and repeats what is between them, so nothing is ever scaled.
const Craft = window.Craft = (() => {
  const STEP = 8.5, DYES = 72, LV = 32, RUNS = 3000, MORE = 6000, R = ATLAS.r, clamp = (v, a, b) => v < a ? a : v > b ? b : v, rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexOf = c => '#' + c.map(v => Math.round(v).toString(16).padStart(2, '0')).join('');

  /* ---------- colours as the eye sees them (OKLCH) ---------- */
  const lin = v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4, gam = v => 255 * (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
  function lch([r, g, b]) { r = lin(r); g = lin(g); b = lin(b); const l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.428592205 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .808675766 * s; return [.2104542553 * l + .793617785 * m - .0040720468 * s, Math.hypot(A, B), (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]; }
  function raw(L, C, h) { const a = C * Math.cos(h * Math.PI / 180), b = C * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }
  const ok_ = c => c.every(v => v > -.0005 && v < 1.0005);
  function rgb(L, C, h) { let c = raw(L, C, h); if (!ok_(c)) { let a = 0, b = C; for (let i = 0; i < 12; i++) { const m = (a + b) / 2; if (ok_(raw(L, m, h))) a = m; else b = m; } c = raw(L, a, h); } return c.map(v => Math.round(clamp(gam(clamp(v, 0, 1)), 0, 255))); }
  // the middle shade of a colour you chose, and any darker or lighter shade of it. sl: how light the square was, ml: how light the main shade of the thing was
  const mid = ([h, l]) => [.27 + .67 * l / 100, h < 0 ? .012 : .145, h < 0 ? 80 : h], back = ([L, C, h]) => [C < .028 ? -1 : Math.round(h) % 360, Math.round(clamp((L - .27) / .67 * 100, 0, 100))];
  function shade(c, sl, ml) { const [L0, C0, h0] = mid(c), d = sl - ml, k = d > 0 ? Math.min(1, (.985 - L0) / Math.max(.02, .97 - ml)) : Math.min(1.1, (L0 - .1) / Math.max(.02, ml - .1)), L = clamp(L0 + d * k, .06, .995), warm = d > 0 ? 95 : 285, g = ((warm - h0 + 540) % 360) - 180; return rgb(L, C0 * (d > 0 ? 1 - Math.min(.55, d * 1.6) : 1), c[0] < 0 ? h0 : h0 + clamp(g, -1, 1) * Math.min(Math.abs(g), Math.abs(d) * 45)); }
  const css = c => hexOf(shade(c, .6, .6));

  /* ---------- which squares are the main colour of a thing ---------- */
  // slot: the paint number of the old way (3 bed, 2 rug, 4 bowl). set: these colours. h: between these hues, c: at least so strong, l: not darker or lighter. all: everything
  const set = s => new Set(s.split(' ').map(q => parseInt(q, 16))), WOOD = '6d4327 8a5a35 a87242 c4905a dbb07a', RED = '7e2430 b72d37 d8433d f0685a ff9a86', STEEL = '6f7a80 97a3a8 bcc6c8 dfe6e4 fbfdfa';
  const MAIN = {
    'k-couch': { set: set('23565f 2f717b 43909a 6bb2b8 a3d5d4') }, 'k-bear': { set: set('7d5232 a26e43 bf8a57 d9aa75') }, 'k-teddy': { set: set('7d5232 a26e43 bf8a57 d9aa75') }, 'k-kettle': { set: set(RED) }, 'k-disco': { set: set(RED) }, 'k-runway': { set: set(RED) }, 'k-piano': { set: set('17191f 23262e 333843 4a5160 6b7486') }, 'k-mill': { set: set(STEEL) }, 'k-tv': { set: set(WOOD) }, 'k-easel': { set: set(WOOD) }, 'k-tub': { set: set(WOOD) }, 'k-bone': { set: set('cfc6b2 e8e0cc f8f3e4 fffdf4') }, 'k-lamp': { set: set('f3dba0 fff0c4'), glow: 1 }, 'k-cake': { set: set('cfc6b2 e8e0cc f8f3e4 fffdf4'), low: 17 }, 'k-pool': { set: set('2f7fb8 4aa3dc 8fd6fc a9e2ff') },
    'k-bath': { set: set('b9b7ad d5d4ca eae9e1 f8f7f1 ffffff') }, 'k-loo': { set: set('b9b7ad d5d4ca eae9e1 f8f7f1 ffffff') }, 'k-sink': { set: set(WOOD) }, 'k-towels': { set: set('b9505a dc7a7c f2a19c fcc7bd') }, 'k-bench': { all: 1 }, 'k-bucket': { h: [25, 100], c: .03 }, 'k-plant': { h: [20, 75], c: .06 },
    'f-kitchen': { h: [100, 140], c: .03 }, 'f-wardrobe': { h: [25, 90], c: .03 }, 'f-ward-l': { h: [25, 90], c: .03 }, 'f-ward-r': { h: [25, 90], c: .03 }, 'f-wardrobe-o': { h: [25, 90], c: .03 }, 'f-books': { h: [40, 68], c: .05, l: [.3, .76] }, 'f-desk': { h: [35, 72], c: .05, l: [.3, .84] }, 'f-fridge': { h: [60, 110], l: [.8, 1] }, 'f-fridge-o': { h: [60, 110], l: [.8, 1] }, 'f-frid-d': { h: [60, 110], l: [.8, 1] }, 's-wood': { all: 1 }, 's-cream': { all: 1 }, 'b-top': { h: [225, 275], c: .03 }, 'b-foot': { h: [225, 275], c: .03 }, 'b-side': { h: [225, 275], c: .03 }, 'b-side2': { h: [225, 275], c: .03 },
    ...Furni.main, ...window.New?.main,
    'fl-check': { l: [0, .6] }, rug: { slot: 2 }, bed: { slot: 3 }, bowl: { slot: 4 },
    // the things of the garden (vox.js)
    flowers: { l: [.66, 1], x: .06 }, shroom: { h: [0, 45], c: .1 }, pot: { not: [100, 160], c: .06 }, bucket: { all: 1 }, house: { h: [10, 45], c: .09 }, bush: { h: [100, 165], c: .03 }, fern: { h: [90, 165], c: .03 }, tree: { h: [95, 165], c: .03 }, beech: { h: [95, 165], c: .03 }, birch: { h: [95, 165], c: .03 }, oak: { h: [95, 165], c: .03 }, pine: { h: [95, 185], c: .02 }, rock: { all: 1 }, lamp: { bright: 1 }, hay: { all: 1 }, can: { all: 1 },
  };
  const kindOf = n => MAIN[n] ? n : n.replace(/-\d$/, '') in MAIN ? n.replace(/-\d$/, '') : /^rug/.test(n) ? 'rug' : /^k-(blanket|cushion|bed|sofa|royal)$/.test(n) ? 'bed' : /^k-(bowl|water)/.test(n) ? 'bowl' : 's-wood';
  const TONES3 = { 2: [.42, .66, .9, .6], 3: [.4, .47, .56, .66, .75], 4: [.5, .62, .78, .9] };
  let cur = null;      // the picture we are drawing now
  const seen = new Map();
  // how light a square is if it is of the main colour, or -1
  function part(kind, rgb_, slot, glow) {
    const key = kind + rgb_ + slot, was = seen.get(key); if (was !== undefined) return was; const m = MAIN[kind]; let v = -1;
    if (slot) { if (m.slot === slot >> 4 && !(m.slot === 2 && (slot & 15) === 2)) v = TONES3[m.slot][slot & 15] ?? .6; }
    else if (!m.slot) { const [L, C, h] = lch(rgb_); if (m.all || (m.set ? m.set.has(rgb_[0] << 16 | rgb_[1] << 8 | rgb_[2]) : m.bright ? glow : (!m.h || h >= m.h[0] && h <= m.h[1]) && (!m.not || h < m.not[0] || h > m.not[1]) && C >= (m.c || 0) && C <= (m.x || 9) && (!m.l || L >= m.l[0] && L <= m.l[1]))) v = L; }
    seen.set(key, v); return v;
  }
  const partN = (kind, n) => part(kind, cur.RGB[n], cur.SLOT[n], cur.GLOW[n]);
  // the main shade of a thing: what most of its main squares are like
  const mids = {}; function main(n) {
    const k = kindOf(n); if (mids[n]) return mids[n]; if (!cur) return [.6, .1, 60]; const c = new Map(), add = (i, q = 1) => { const L = partN(k, i); if (L >= 0) c.set(i, (c.get(i) || 0) + q); }; if (R[n]) { const r = R[n], w = r[4] ? r[2] * (r[5] || 1) : r[2], h = r[4] ? r[3] * Math.ceil(r[4] / (r[5] || r[4])) : r[3]; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = cur.T[(r[1] + y) * cur.SW + r[0] + x]; if (i && !(MAIN[k].low && Math.floor(y / r[3]) * (r[5] || 1) + Math.floor(x / r[2]) > MAIN[k].low)) add(i); } }
    let s = 0, L = 0, a = 0, b = 0; for (const [i, q] of c) { const v = partN(k, i), o = cur.SLOT[i] ? null : lch(cur.RGB[i]); s += q; L += v * q; if (o) { a += o[1] * Math.cos(o[2] * Math.PI / 180) * q; b += o[1] * Math.sin(o[2] * Math.PI / 180) * q; } } if (!s) return [.6, .1, 60]; return mids[n] = [L / s, Math.hypot(a, b) / s, (Math.atan2(b, a) * 180 / Math.PI + 360) % 360];
  }

  /* ---------- the free part of the sheet ---------- */
  // engine.js calls this once for every picture machine it makes. Gives back what the machine keeps for us
  function start(E) { E.d0 = E.RGB.length; for (let i = 0; i < DYES * LV + RUNS; i++) { E.RGB.push([128, 128, 128]); E.SLOT.push(0); E.GLOW.push(0); } E.r0 = E.d0 + DYES * LV; E.n0 = E.RGB.length; for (let i = 0; i < 256; i++) { E.RGB.push([128, 128, 128]); E.SLOT.push(0); E.GLOW.push(0); } E.dirty = []; E.log = []; E.wet = []; return E; }
  const rows = base => Math.min(MORE, base);
  let X = 0, Y = 0, high = 0, dyes = new Map(), runs = new Map(), runAt = 0, full = 0, tick = 0;
  function wipe() { window.New?.wipe(); for (const n in R) if (n.includes('~')) delete R[n]; X = Y = high = runAt = full = 0; dyes = new Map(); runs = new Map(); }
  // he wears something else: coloured copies of those pictures are made again
  function rewear(from) { for (const n in R) if (n.includes('~')) { const r = R[n.split('~')[0]]; if (!r || r[1] >= from && r[1] < (cur?.rows || 1e9)) delete R[n]; } }
  // before every picture: is it still the same machine?
  function use(E) { const o = E?.own || null; tick++; if (o === cur && !full) return; cur = o; wipe(); }
  function room(w, h) { if (w > cur.SW) return null; if (X + w > cur.SW) { Y += high; X = high = 0; } if (Y + h > cur.T.length / cur.SW - cur.rows) { full = 1; return null; } const at = [X, cur.rows + Y]; X += w; high = Math.max(high, h); return at; }
  // the 32 colours of one thing
  function dye(key, c, ml, glow) {
    let q = dyes.get(key); if (!q) { let no = dyes.size; if (no >= DYES) { full = 1; return null; } dyes.set(key, q = { no, c: '' }); } q.used = tick; const id = c + '/' + ml; if (q.c !== id) { q.c = id; for (let j = 0; j < LV; j++) { const n = cur.d0 + q.no * LV + j; cur.RGB[n] = shade(c, j / (LV - 1), ml); cur.GLOW[n] = glow ? 1 : 0; cur.dirty.push(n); } } return q.no;
  }
  // a copy of a picture. key: whose it is, c: its colour, or nothing. w, h: the new size. U and V say for every new square which old one it is: U(u, v, l), V(v, l). What there already is comes back at once
  function pic(n, key, c, w, h, U, V, W) {
    const r = R[n]; if (!cur || !r || full) return n; const solid = r[4], W0 = r[2], D0 = r[3]; w ??= W0; h ??= D0; const big = w !== W0 || h !== D0; if (!c && !big) return n; const kind = kindOf(n), m = MAIN[kind], no = c ? dye(key, c, main(n.replace(/-(o|l|r|d|\d)$/, '') in R ? n.replace(/-(o|l|r|d|\d)$/, '') : n)[0], m.glow) : null; if (c && no === null) return n;
    const name = `${n}~${big ? w + 'x' + h : ''}~${c ? no : ''}`; if (R[name]) return name; const L = solid || 1, c0 = solid ? r[5] || L : 1, cols = Math.min(L, Math.floor(cur.SW / w)), rows_ = Math.ceil(L / cols), at = room(cols * w, rows_ * h); if (!at) return n; const { T, SW } = cur, d = c ? cur.d0 + no * LV : 0;
    for (let l = 0; l < L; l++) for (let y = 0; y < h; y++) { const v = big && V ? V(y, l) : y; for (let x = 0; x < w; x++) { const u = big && U ? U(x, v, l, y, h) : x, v_ = big && W ? W(v, x, w, y, h) : v; let i = u < 0 || v < 0 || u === undefined ? 0 : T[(r[1] + (l / c0 | 0) * D0 + v_) * SW + r[0] + l % c0 * W0 + u]; if (i && c && !(m.low && l > m.low)) { const p = partN(kind, i); if (p >= 0) i = d + Math.round(p * (LV - 1)); } T[(at[1] + (l / cols | 0) * h + y) * SW + at[0] + l % cols * w + x] = i; } }
    cur.wet.push([at[1], rows_ * h]); R[name] = solid ? [...at, w, h, L, cols] : [...at, w, h]; return name;
  }
  // the furniture out of blocks (furni.js) in another size: worked out again, square by square, in the colours it has on the sheet
  let inks = null, inkOf = null; function ink(c) {
    if (inkOf !== cur) { inkOf = cur; inks = new Map(); for (const n of Furni.names) { const r = R[n]; if (r) for (let y = 0, h = r[3] * Math.ceil(r[4] / r[5]); y < h; y++) for (let x = 0, w = r[2] * r[5]; x < w; x++) { const i = cur.T[(r[1] + y) * cur.SW + r[0] + x]; if (i) inks.set(cur.RGB[i].slice(0, 3).join() + (cur.GLOW[i] ? 'g' : ''), i); } } }
    const k = c.slice(0, 3).join() + (c[3] === 254 ? 'g' : ''); let i = inks.get(k); if (i === undefined) { let m = 1e9; for (const j of new Set(inks.values())) { const q = cur.RGB[j], e = (q[0] - c[0]) ** 2 + (q[1] - c[1]) ** 2 + (q[2] - c[2]) ** 2; if (e < m) { m = e; i = j; } } inks.set(k, i); } return i;
  }
  function built(n, key, c, ex, ez) {
    if (!cur || !R[n] || full) return n; const no = c ? dye(key, c, main(n)[0]) : null; if (c && no === null) return n; const name = `${n}~${ex}x${ez}~${c ? no : ''}`; if (R[name]) return name;
    const { w, d, L, at } = Furni.make(n, ex, ez), cols = Math.min(L, Math.floor(cur.SW / w)), rows_ = Math.ceil(L / cols), o = room(cols * w, rows_ * d); if (!o) return n; const { T, SW } = cur, d0 = c ? cur.d0 + no * LV : 0;
    for (let l = 0; l < L; l++) for (let v = 0; v < d; v++) for (let u = 0; u < w; u++) { const q = at(u, v, l); let i = q ? ink(q) : 0; if (i && c) { const p = partN(n, i); if (p >= 0) i = d0 + Math.round(p * (LV - 1)); } T[(o[1] + (l / cols | 0) * d + v) * SW + o[0] + l % cols * w + u] = i; }
    cur.wet.push([o[1], rows_ * d]); R[name] = [...o, w, d, L, cols]; return name;
  }
  // the blocks of the garden: a copy of its list of colours. Gives back where that list starts
  function run(n, key, c) {
    const P = VOX.at[n] ? VOX.pal(n) : null; if (!cur || !P || !c || full) return undefined; const kind = MAIN[n] ? n : 's-wood', id = c.join() + '/' + VOX.ver; let q = runs.get(key); if (!q || q.n !== n) { if (runAt + P.length > RUNS) { full = 1; return undefined; } q = { n, at: cur.r0 + runAt, id: '' }; runAt += P.length; runs.set(key, q); }
    if (q.id !== id) { q.id = id; const L = P.map(a => part(kind, a.slice(0, 3), 0, a[3] ? 1 : 0)), ml = midV(n, P, L); P.forEach((a, i) => { cur.RGB[q.at + i] = L[i] >= 0 ? shade(c, L[i], ml) : [a[0], a[1], a[2]]; cur.GLOW[q.at + i] = a[3] ? 1 : 0; cur.dirty.push(q.at + i); }); } return q.at;
  }
  const midV = (n, P, L) => { const q = L.filter(v => v >= 0).sort((a, b) => a - b); return q[q.length >> 1] ?? .6; };
  // the colour a thing has now, for the sliders
  function now(n) { if (VOX.at[n] && (!R['k-' + n] || n === 'house')) { const P = VOX.pal(n), kind = MAIN[n] ? n : 's-wood', L = P.map(a => part(kind, a.slice(0, 3), 0, a[3] ? 1 : 0)), m = midV(n, P, L), i = L.indexOf(m); return i < 0 ? [60, 50] : back(lch(P[i].slice(0, 3))); } return back(main(n)); }

  /* ---------- bigger and smaller ---------- */
  // lists of old places for the new ones. keep: as it is. fill: a part of another length, its two ends stay, a bit of its middle (p wide) is said again. units: as many whole parts (cushions, pillows, doors) as go in, n of them
  const keep = (a, b) => Array.from({ length: b - a }, (_, i) => a + i), fill = (a, b, t, p = 6) => { const L = b - a; if (t <= L) return [...keep(a, a + Math.ceil(t / 2)), ...keep(b - Math.floor(t / 2), b)]; const m = a + (L >> 1), h = Math.min(p, L) >> 1; return [...keep(a, m), ...Array.from({ length: t - L }, (_, i) => m - h + (i + h) % Math.max(1, 2 * h)), ...keep(m, b)]; };
  const doors = (a, b, total, n) => { const o = []; for (let i = 0; i < n; i++) { const q = i % 2 ? b : a; o.push(...fill(q[0], q[1], Math.round(total * (i + 1) / n) - Math.round(total * i / n), 2)); } return o; }, units = (S_, total, n, p) => { const o = []; for (let i = 0; i < n; i++) { const t = Math.round(total * (i + 1) / n) - Math.round(total * i / n), q = !i ? S_[0] : i === n - 1 ? S_.at(-1) : S_[1 + (i - 1) % Math.max(1, S_.length - 2)] || S_[0]; o.push(...fill(q[0], q[1], t, p)); } return o; }, inner = (L, d) => (x, v) => L[x] ?? d;
  function cross(x, y, w, h) { if (y < 31 || y > h - 12) return null; const j = Math.floor((y - 31) / 9), v = (y - 31) % 9, n = Math.max(2, Math.round((w - 4) / 20)), P = (w - 4) / n, a = 2 + P * (j % 2 ? .75 : .25), i = Math.round((x - a) / P), u = Math.round(x - a - i * P) + 3; if (31 + j * 9 + 6 > h - 12 || i < 0 || i >= n || u < 0 || u > 5 || v > 5) return null; return (v === 2 || v === 3 || u === 2 || u === 3) ? [20 + u, 41 + v] : null; }
  const pillows = w => w < 1.36 ? 1 : w < 1.92 ? 2 : 3;
  // for each picture: u(new width, old width), v(new depth, old depth): the old place of every new one. Where rows differ u gets the row (and the layer)
  const MAP = {
    'k-couch': { u: w => { const t = w - 14, L = [...keep(0, 7), ...units([[7, 33], [33, 59]], t, Math.max(1, Math.round(t / 26))), ...keep(59, 66)]; return (x, v, l, y) => y > 13 && L[x] > 7 && L[x] < 59 ? l > 11 ? -1 : L[x] < 22 ? L[x] + 26 : L[x] : L[x]; }, v: d => { const t = d - 8, L = [...keep(0, 8), ...units([[8, 28]], t, Math.max(1, Math.floor(t / 20 + .3)))]; return y => L[y]; } },
    'k-blanket': { p: 11 }, 'k-cushion': {}, 'k-bed': {}, 'k-tub': { p: 8 }, 'k-pool': { p: 8 }, 'k-bath': { p: 2 }, 'k-runway': { p: 20 },
    'k-sofa': { p: 12 }, 'k-cake': { u: w => { const a = (w - 42) >> 1, L = fill(0, 42, w, 12); return (x, v, l) => { const c = x - a; if (l > 17) return c >= 0 && c < 42 ? c : -1; if (l < 17 && v > 13 && v < 22) { if (c > 17 && c < 24) return c; return L[x] > 17 && L[x] < 24 ? -1 : L[x]; } return L[x]; }; }, v: d => { const a = (d - 32) >> 1, L = fill(0, 32, d, 4); return (y, l) => { const c = y - a; return l > 17 ? c >= 0 && c < 32 ? c : -1 : L[y]; }; } },   // the table grows, the cake and the balloons stay in its middle
    'k-royal': { u: w => { const A = fill(0, 60, w, 10), B = [...keep(0, 11), ...units([[11, 49]], w - 22, pillows(w / 60), 8), ...keep(49, 60)]; return (x, v, l) => v > 4 && v < 17 && l > 11 ? B[x] : A[x]; }, v: d => { const L = [...keep(0, 19), ...fill(19, 46, d - 19, 8)]; return y => L[y]; } },
    // the cover keeps its crosses whole: they are put down again, one by one (the one round 22,43 is the stamp), on plain blue (rows 47 to 58)
    'b-top': { u: w => { const A = [...keep(0, 6), ...fill(6, 36, w - 12, 20), ...keep(36, 42)], B = [...keep(0, 6), ...units([[6, 36]], w - 12, pillows(w / 42), 4), ...keep(36, 42)]; return (x, v, l, y, h) => { if (v > 4 && v < 27) return B[x]; const q = v > 30 && cross(x, y, w, h); return q ? q[0] : A[x]; }; }, v: h => { const L = [...keep(0, 34), ...fill(34, 72, h - 48, 26), ...keep(72, 86)]; return y => L[y]; }, row: (v, x, w, y, h) => { if (y < 31 || y > h - 12) return v; const q = cross(x, y, w, h); return q ? q[1] : [47, 57, 48, 56, 58][(y * 7 + (x >> 3)) % 5]; } },
    'b-foot': { u: w => { const L = [...keep(0, 5), ...fill(5, 26, w - 10, 14), ...keep(26, 31)]; return x => L[x]; } }, 'b-side': { u: w => { const L = [...keep(0, 20), ...fill(20, 50, w - 29, 22), ...keep(50, 59)]; return x => L[x]; } }, 'b-side2': { u: w => { const L = [...keep(0, 9), ...fill(9, 39, w - 29, 22), ...keep(39, 59)]; return x => L[x]; } },
    // cupboards: whole doors come beside it. Books: one more part of shelves, with the books on other shelves
    'f-kitchen': { u: w => { const e = w - 89, L = e > 0 ? [...keep(0, 57), ...doors([58, 72], [72, 87], e, Math.max(1, Math.round(e / 14.5))), ...keep(57, 89)] : keep(0, 89); return x => L[x]; } }, 'f-worktop': { u: w => { const e = w - 91, L = [...keep(0, 58), ...Array.from({ length: Math.max(0, e) }, (_, i) => 34 + i % 24), ...keep(58, 91)]; return x => L[x]; } },
    'f-wardrobe': { u: w => { const e = w - 59, n = Math.round(e / 22.5), D = n ? units([[7, 30], [30, 52]], e, n, 4) : keep(1, 1 + e).map(v => 1 + v % 5), L = [...keep(0, 52), ...D, ...keep(52, 59)], F = [...keep(0, 11), ...fill(11, 48, w - 22, 8), ...keep(48, 59)]; return (x, v) => v > 60 || v < 7 ? F[x] : L[x]; } },
    'f-books': { u: w => { const t = w - 10, n = Math.max(1, Math.round(t / 40)), F = fill(0, 50, w, 8); return (x, v) => { if (v < 4 || v > 57) return F[x]; if (x < 5) return x; if (x >= w - 5) return x - w + 50; const q = Math.min(n - 1, Math.floor((x - 5) * n / t)), a = Math.round(t * q / n), b = Math.round(t * (q + 1) / n), i = x - 5 - a; if (q && i < 3) return 1 + i; const L = b - a; return 5 + (i < 20 ? i : i >= L - 20 ? i - L + 40 : 10 + (i - 20) % 20); }; }, row: (v, x, w) => { const t = w - 10, n = Math.max(1, Math.round(t / 40)), q = Math.max(0, Math.min(n - 1, Math.floor((x - 5) * n / t))); return v < 4 || v > 59 || x < 5 || x >= w - 5 ? v : 4 + (v - 4 + 14 * q) % 56; } },
    'f-desk': { u: w => { const L = [...keep(0, 25), ...Array.from({ length: Math.max(0, w - 53) }, () => 24), ...keep(25, 53)]; return x => L[x]; } },
    'rug-stripe': { p: 12, q: 2 }, 'rug-round': { p: 2, q: 2 }, 'rug-paw': { p: 34, q: 6 }, rug: { p: 20, q: 2 },
  };
  function maps(n, w, h) { const r = R[n], k = kindOf(n) === 's-wood' || MAP[n] ? n : n.replace(/-\d$/, ''), m = MAP[MAP[n] ? n : MAP[k] ? k : n.replace(/-\d$/, '')] || {}, A = m.u ? null : fill(0, r[2], w, m.p), B = m.v ? null : fill(0, r[3], h, m.q ?? m.p), u = m.u?.(w, r[2]), v = m.v?.(h, r[3]); return [u || (x => A[x]), v ? (y, l) => v(y, l) : y => B[y], m.row]; }
  // how many steps a thing may go: [least and most wider, least and most deeper]. Not in here: it has one size
  const SIZES = { couch: [-3, 9, 0, 5], tub: [0, 5, 0, 5], runway: [0, 3, -5, 5], cake: [0, 6, 0, 3], 'sleep-blanket': [0, 6, 0, 5], 'sleep-cushion': [0, 6, 0, 5], 'sleep-round': [0, 6, 0, 5], 'sleep-sofa': [0, 6, 0, 3], 'sleep-royal': [0, 7, 0, 3], rug: [-3, 12, -3, 12],
    bed: [0, 6, 0, 2], 'f-kitchen': [0, 11, 0, 0], 'f-wardrobe': [0, 8, 0, 0], 'f-books': [0, 10, 0, 0], 'f-desk': [0, 7, 0, 0], 'f-tub': [0, 4, 0, 1] };
  const sizeOf = k => SIZES[/^rug/.test(k) ? 'rug' : kin(k)] || null, fits = (k, s) => { const q = sizeOf(k); return !!q && s[0] >= q[0] && s[0] <= q[1] && s[1] >= q[2] && s[1] <= q[3]; }, more = s => s ? [s[0] * STEP, s[1] * STEP] : [0, 0];

  /* ---------- his own things ---------- */
  let on = 0;   // only while Home draws his own house
  const look = k => (typeof S !== 'undefined' && S.look?.[k]) || {}, own = () => typeof Home !== 'undefined' && Home.kit.place !== 'friend';
  // the picture of a thing in its own colour and size. key: its place in S.look
  function sized(n, key, c, ex, ez) { const r = R[n]; if (!r) return n; if (Furni.has(n)) { const a = Math.round(ex), b = n === 'k-hbed' || n === 'k-hbed-m' ? Math.round(ez) : 0, c_ = n === 'k-hbed' ? null : c; return a || b ? built(n, key, c_, a, b) : c_ ? pic(n, key, c_) : n; } const w = r[2] + Math.round(ex), h = r[3] + Math.round(ez); if (w === r[2] && h === r[3]) return c ? pic(n, key, c) : n; const [U, V, row] = maps(n, w, h); return pic(n, key, c, w, h, U, V, row); }
  function of(key, n) { if (!on || !n) return n; const q = look(key); if (!q.c && !q.s) return n; if (window.New?.has(n) && !New.need(n)) return n; const [ex, ez] = more(q.s); return sized(n, key, q.c, ex, /^rug/.test(n) ? ez * .4 : ez); }
  // the big things of the rooms. dens: how many squares of the picture go in one of the world
  const ALONG = { 'b-side': 1, 'b-side2': 1 }, DENS = { 'b-top': 42 / 46, 'b-foot': 31 / 46, 'b-side': 59 / 84, 'b-side2': 59 / 84 };
  function kit(q, n) { if (!on || !q.c && !q.s) return n; const [ex, ez] = more(q.s), d = DENS[n] || 1, solid = R[n]?.[4], key = 'r' + q.r + '.' + q.j, tops = { 's-wood': 1, 's-cream': 1 }; if (tops[n]) return q.c && (n !== 's-wood' || ['f-wardrobe', 'f-books', 'f-desk'].includes(q.n)) && (n !== 's-cream' || q.n === 'f-fridge') ? pic(n, key + n, q.c) : n; if (solid) return n === 'k-shower' ? n : sized(n, key, q.c, ex, ez); return sized(n, key, n === 'f-worktop' ? null : q.c, (ALONG[n] ? ez : /-(l|r|d|o|in)$/.test(n) ? 0 : ex) * d, n === 'b-top' ? ez * 86 / 84 : 0); }
  // half as wide and deep as it is now
  const half = (k, s) => { const [ex, ez] = more(s); return [ex / 2, ez / 2]; }, G0 = Object.fromEntries(Object.entries(GEAR).map(([k, q]) => [k, q.slice(0, 2)])), B0 = Object.fromEntries(Object.entries(BEDS).map(([k, q]) => [k, [q.a, q.b]]));
  // the second and third of a thing. L: all that stand in the house now. Each has a number of its own for the finger, 47 to 59
  function twins(L) {
    for (const k in GEAR) if (k !== kin(k) && !L.includes(k)) { delete STAND[k]; delete GEAR[k]; delete G0[k]; }
    for (const k of L) if (!GEAR[k] && GEAR[kin(k)]) { let id = 47; while (id < 60 && Object.values(GEAR).some(q => q[2] === id)) id++; if (id === 60) { id = 920; while (id < 950 && Object.values(GEAR).some(q => q[2] === id)) id++; } if (id !== 950) { G0[k] = [...G0[kin(k)]]; GEAR[k] = [...G0[k], id, GEAR[kin(k)][3]]; } }
  }
  // before his things look for their place: how big they are
  function fit(no) { for (const k in G0) { const [a, b] = half(k, no ? 0 : look(k).s); GEAR[k][0] = G0[k][0] + a; GEAR[k][1] = G0[k][1] + b; } for (const k in B0) { const [a, b] = half(k, no ? 0 : look('sleep-' + k).s); BEDS[k].a = B0[k][0] + a; BEDS[k].b = B0[k][1] + b; } }
  const under = (q, q0) => Math.min(q[0], Math.max(q0[0], q[1])) - 2, shadeOf = k => under(GEAR[k], G0[k]), shadeBed = k => under([BEDS[k].a, BEDS[k].b], B0[k]);   // the round shadow under it
  const sig = () => { const o = {}; for (const k in S.look || {}) if (S.look[k].s) o[k] = S.look[k].s; return JSON.stringify(o); };
  const rugKey = (u = S.use.rug) => RUGS[u] ? 'rug-' + u : 'rug-plain', rug = () => { const [a, b] = own() ? half('rug', look(rugKey()).s) : [0, 0]; return [50.5 + a, 36.5 + b]; };

  /* ---------- walls, floors, the roof and the fence ---------- */
  // walls keep their six shades: the engine has 24 free paints for them (HUES). A colour is then a name: x hue . light
  const isX = q => typeof q === 'string' && /^x-?\d+\.\d+$/.test(q), wall = c => `x${c[0]}.${c[1]}`, ofWall = q => isX(q) ? q.slice(1).split('.').map(Number) : back(lch(rgbOf((PAINT.wall[q] || PAINT.wall.cream)[2]))), W6 = PAINT.wall.sage.map(q => lch(rgbOf(q))[0]), ramps = {};
  PAINT.wall = new Proxy(PAINT.wall, { get: (o, q) => isX(q) ? ramps[q] ||= W6.map(L => hexOf(shade(ofWall(q), L, W6[2]))) : o[q] ?? (q === '~' ? o.sage : undefined) });
  const FREE = HUES.length, at_ = []; for (let i = 0; i < 24; i++) { HUES.push('~'); at_.push(0); }
  HUES.indexOf = q => { const i = Array.prototype.indexOf.call(HUES, q); if (!isX(q)) return i; if (i >= 0) { at_[i - FREE] = tick; return i; } let k = 0; for (let n = 1; n < 24; n++) if (at_[n] < at_[k]) k = n; at_[k] = tick; HUES[FREE + k] = q; if (cur) for (let s = 0; s < 6; s++) cur.dirty.push(1 + 6 * (FREE + k + 1) + s); return FREE + k; };
  // floors: each room with a colour of its own has a number from 24 on
  const FLOOR0 = 24, floor = (r, was) => r.fc && r.i < 14 ? FLOOR0 + r.i : was, floors = () => { const T = World3.map.tex; for (const r of World3.rooms) if (r.i < 14) { const n = T[World3.floorOf({ ...r, fc: 0 })]; T[FLOOR0 + r.i] = r.fc ? pic(n, 'floor' + r.i, r.fc) : n; } for (let i = World3.rooms.length; i < 14; i++) T[FLOOR0 + i] = 'floor'; };
  const ROOFC = {}, roof = n => { const c = look('roof').c; if (!c) return n; if (on) return pic('r-red', 'roof', c); const [L, , h] = mid(c); let best = n, d = 1e9; for (const k in ROOFS) { ROOFC[k] ||= lch(rgbOf({ red: '#c94f38', blue: '#4d759d', green: '#4a8a42', brown: '#8a5a35', grey: '#68727c', plum: '#7759a0', gold: '#e0a63a', pink: '#e08a9c' }[k])); const [l, C, H] = ROOFC[k], e = Math.abs(l - L) * 1.4 + (c[0] < 0 ? C * 4 : C < .04 ? .8 : Math.abs(((h - H + 540) % 360) - 180) / 90); if (e < d) { d = e; best = ROOFS[k]; } } return best; };
  // the fence and the hedge: one colour for each kind
  const FN = { 'ft-wood': 'wood', 'po-wood': 'wood', 'pt-wood': 'wood', fence: 'wood', 'fn-plank': 'plank', 'ft-plank': 'plank', 'po-plank': 'plank', 'pt-plank': 'plank', 'fn-hedge': 'hedge', 'ft-hedge': 'hedge', 'fn-stone': 'stone', 'ft-stone': 'stone' }; for (const n in FN) MAIN[n] = FN[n] === 'hedge' ? { h: [100, 165], c: .03 } : { all: 1 }; for (const n of ['fl-dark', 'fl-pale', 'fl-grey', 'fl-blue', 'fl-rose', 'fl-stone', 'fl-moss', 'fl-wine', 'floor', 'g-tile', 'r-red']) MAIN[n] ||= { all: 1 }; MAIN['r-red'] = { h: [10, 60], c: .07 };
  // everything in the picture that has a colour of its own, just before it is drawn
  function dress(faces, things) {
    window.New?.into(things, on); if (!on) return; const L = S.look || {}, F = ['wood', 'plank', 'hedge', 'stone'].some(k => L['fence-' + k]?.c); if (F) for (let i = 0; i < faces.length; i++) { const f = faces[i], k = f.id === 39 && FN[f.n], c = k && L['fence-' + k]?.c; if (c) faces[i] = { ...f, n: pic(f.n, 'fence-' + k, c) }; }
    const G = {}; for (const l of S.land || []) if (l[5]?.c) G[l[0]] = l[5].c; for (const k in L) if (k.startsWith('yard-') && L[k].c) G[k.slice(5)] = L[k].c; if (Object.keys(G).length) for (let i = 0; i < things.length; i++) { const t = things[i], c = t.hard && G[t.id]; if (!c) continue; const n = VOX.name(t); if (n && VOX.at[n]) things[i] = { ...t, pal: run(n, 'g' + t.id, c) }; else for (const q of ['k', 'n']) if (t[q] && R[t[q]]) things[i] = { ...things[i], [q]: sized(t[q], 'g' + t.id, c, 0, 0) }; }
  }
  // the colour of the walls outside
  const out = () => look('out').c ? wall(look('out').c) : S.paint?.out || '';
  // where he stands by a thing that has grown: what was in front of it stays in front of it
  const spot = (k, [a, b]) => { if (!G0[k]) return [a, b]; const q = G0[k], x = GEAR[k][0] - q[0], z = GEAR[k][1] - q[1]; return [Math.abs(a) > q[0] * .7 ? a + Math.sign(a) * x : a, Math.abs(b) > q[1] * .7 ? b + Math.sign(b) * z : b]; };

  /* ---------- what he wears ---------- */
  // L: [[colour, how many squares]]. Gives back its main colour, and who belongs to it
  function family(L) { const Q = L.map(([c, n]) => [...lch(c), n]), bins = {}; let grey = 0, best = null; for (const [, C, h, n] of Q) if (C > .045) { const b = Math.floor(h / 24); bins[b] = (bins[b] || 0) + n * (C + .04); } else grey += n * .06; for (const b in bins) if (!best || bins[b] > bins[best]) best = b; const H = best === null || bins[best] < grey ? null : best * 24 + 12, is = ([, C, h]) => H === null ? C <= .045 : C > .045 && Math.abs(((h - H + 540) % 360) - 180) < 36; let s = 0, l = 0, a = 0; for (const q of Q) if (is(q)) { s += q[3]; l += q[0] * q[3]; a += q[1] * q[3]; } return { is, ml: s ? l / s : .6, now: back([s ? l / s : .6, s ? a / s : 0, H ?? 80]) }; }
  const wlist = (kind, o) => kind === 'hat' ? o.d.filter(Boolean).map(c => [c.slice(0, 3), 1]) : kind === 'face' ? Object.entries(o.c).map(([k, v]) => [rgbOf(v), o.f.join('').split(k).length - 1]) : [...o.c, ...(o.cloth ? [o.cloth] : [])].map(v => [rgbOf(v), 1]), WORN = { neck: 'NECK', hat: 'HATS', face: 'FACE', body: 'BODY' }, worn = {};
  function wear(kind, k, o) { const c = o && look(kind + '-' + k).c; if (!c) return o; const id = kind + k; if (worn[id]?.[0] === c.join()) return worn[id][1]; const { is, ml } = family(wlist(kind, o)), t = v => { const q = lch(v); return is(q) ? shade(c, q[0], ml) : v.slice(0, 3); }, h = v => hexOf(t(rgbOf(v))), n = kind === 'hat' ? { ...o, d: o.d.map(v => v && [...t(v), v[3] ?? 255]) } : kind === 'face' ? { ...o, c: Object.fromEntries(Object.entries(o.c).map(([k, v]) => [k, h(v)])) } : { ...o, c: o.c.map(h), ...(o.cloth ? { cloth: h(o.cloth) } : {}) }; worn[id] = [c.join(), n]; return n; }
  const wearNow = (kind, k) => { const o = Make[WORN[kind]][k]; return o ? family(wlist(kind, o)).now : [10, 50]; }, wearKey = q => ['neck', 'hat', 'face', 'body'].map(k => look(k + '-' + q[k]).c || '').join('/');

  /* ---------- the shop: one thing, any colour ---------- */
  // what was only another colour of the same thing. Who has one of these keeps it and sees it, nobody has to buy one again
  const FAM = { neck: { blue: 'red', green: 'red', pink: 'red', purple: 'red', orange: 'red', redbow: 'bow' }, face: { green: 'round' }, bowl: { blue: 'red', yellow: 'red' }, rug: { red: 'cream', blue: 'cream', green: 'cream', sun: 'cream', rose: 'cream' }, floor: { dark: 'wood', pale: 'wood', grey: 'wood', blue: 'tiles', rose: 'tiles', wine: 'moss' } }, PLAIN = { neck: { red: 'Collar', bow: 'Bow tie' }, face: { round: 'Glasses' }, bowl: { red: 'Bowl' }, rug: { cream: 'Plain rug' }, floor: { moss: 'Carpet' } };
  const baseOf = (kind, k) => FAM[kind]?.[k] || k, mine = (kind, q) => kind === 'floor' ? !q[2] || !!S.paints?.includes('floor-' + q[0]) : S.own.includes(kind + '-' + q[0]);
  const shown = (kind, L) => !FAM[kind] ? L : L.filter(q => { const b = baseOf(kind, q[0]), F = L.filter(o => baseOf(kind, o[0]) === b); return F.length < 2 || (F.some(o => mine(kind, o)) ? mine(kind, q) : q[0] === b); });
  const nameOf = (kind, q) => { const b = baseOf(kind, q[0]), n = PLAIN[kind]?.[b]; return n && shown(kind, kind === 'floor' ? [q] : SHELF.find(s => s[0] === kind)[2]).filter(o => baseOf(kind, o[0]) === b).length < 2 ? n : q[1]; };
  // home.js, around every picture
  function begin(E, yes) { use(E); on = yes ? 1 : 0; if (on) floors(); } function end() { on = 0; }
  // for the planet: names it knows
  const plain = n => typeof n === 'string' ? n.split('~')[0] : n, plainMap = m => World3.rooms.some(r => r.fc) || m.tex.length > FLOOR0 ? { ...m, tex: m.tex.slice(0, FLOOR0), d: m.d.map(v => (v & 127) >= FLOOR0 ? 7 | v & 128 : v) } : m;

  return { STEP, room, left: () => cur ? cur.T.length / cur.SW - cur.rows - Y - high : 0, rewear, start, rows, use, pic, run, now, css, shade, lch, back, main, part, look, of, kit, sized, fit, twins, sig, shadeOf, shadeBed, rug, rugKey, half, more, sizeOf, fits, wall, isX, ofWall, floor, roof, out, dress, spot, wear, wearNow, wearKey, shown, nameOf, baseOf, begin, end, plain, plainMap, get on() { return on; }, get cur() { return cur; }, get full() { return full; }, stats: () => ({ y: Y + high, dyes: dyes.size, runs: runAt }) };
})();
