// Everything that stands outside is built out of real blocks (round 28): trees, bushes, the mill, the boat, the decorations. Only who lives is flat: the dogs, the people, the animals.
// blocks.js holds the squares you can see of every thing (made by design/round28/bake.js). Here they go into one big block of 256 x 192 squares and some hundred high, which fine.js gives to the graphics chip.
// A number in the big block: 1 to 200 a colour of that thing, 200 + n: empty, and n squares to the nearest one, so a line of sight can jump. Without blocks (an old browser, no WebGL2) the flat pictures are used, as before.
const VOX = (() => {
  const [TW, TD, TL] = BLOCKS.size, H2 = (a, b) => { let h = Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
  const ANY = new Set(['tree', 'beech', 'birch', 'pine', 'bush', 'fern', 'rock', 'lk-reeds', 'lk-iris', 'mound', 'dug', 'dirt', 'mole-hole', 'x-corn']);   // these look the same from all sides, so each one stands a little differently
  const V = { at: {}, ver: 0, size: [TW, TD, TL], vol: null, load: null, faces: new Set(['arch', 'gate', 'gate-l', 'gate-r', 'gg-l', 'gg-r', 'gg-shut']) }; let where, what, base = {}, pals = {};
  // which way it stands. a: turned by you (edit.js) or put down that way
  V.turn = (n, t) => (ANY.has(n) ? (t.id >= 60 ? H2(t.id, 7) : H2(Math.round(t.x), Math.round(t.z))) * 6.2832 : 0) + (t.a ?? (t.flip ? Math.PI : 0));
  V.name = t => t.k ? t.k === 'k-house' ? 'house' : null : t.n === 'oak-bare' ? 'oak' : t.n;
  // the colours go behind those of the sheet (engine.js). Gives back where the colours of each thing start
  V.pal = n => pals[n];
  V.colours = (RGB, SLOT, GLOW) => { const from = {}; for (const n in V.at) { from[n] = RGB.length; for (const c of pals[n]) { RGB.push([c[0], c[1], c[2]]); SLOT.push(0); GLOW.push(c[3] ? 1 : 0); } } return from; };
  // other colours: snow, leaves in autumn, fairy lights. f(name, colours) gives { pal, f(colour, depth under the sky, u, v, l) } or nothing (seasons.js, block)
  V.paint = f => {
    for (const n in V.at) { const q = V.at[n], s = f && f(n, base[n]); if (!s && pals[n] === base[n]) continue; pals[n] = s ? s.pal : base[n]; for (let i = q.i, e = q.i + q.count; i < e; i++) { const p = where[i], c = what[i]; V.vol[p] = 1 + (s ? s.f(c & 63, c >> 6, p % TW - q.x, (p / TW | 0) % TD - q.y, (p / TW / TD | 0) - q.z) : c & 63); } }
    V.ver++;
  };
  // for the planet (planet.js, round 30): every thing with its colours of now, so snow and autumn come along. { name: { w, d, h, dx, dz, pal, i: places, c: colours } }, 64 colours at most. A fourth number of 1 in pal: shines at night
  V.give = () => {
    const out = {}; for (const n in V.at) {
      const q = V.at[n], N = q.count, I = new Uint32Array(N), C = new Uint8Array(N), use = new Map(); for (let e = 0; e < N; e++) { const p = where[q.i + e]; I[e] = (((p / TW / TD | 0) - q.z) * q.d + ((p / TW | 0) % TD - q.y)) * q.w + p % TW - q.x; C[e] = V.vol[p] - 1; use.set(C[e], (use.get(C[e]) || 0) + 1); }
      const P = pals[n], lamp = k => P[k][3] ? 1 : 0, top = [...use].sort((a, b) => lamp(b[0]) - lamp(a[0]) || b[1] - a[1]).map(a => a[0]), L = top.slice(0, 64), to = {}; L.forEach((k, j) => { to[k] = j; }); for (const k of top.slice(64)) { let m = 1e9; L.forEach((o, j) => { const e = (P[o][0] - P[k][0]) ** 2 + (P[o][1] - P[k][1]) ** 2 + (P[o][2] - P[k][2]) ** 2 + (lamp(o) !== lamp(k) ? 1e6 : 0); if (e < m) { m = e; to[k] = j; } }); }
      for (let e = 0; e < N; e++) C[e] = to[C[e]]; out[n] = { w: q.w, d: q.d, h: q.h, dx: q.dx, dz: q.dz, pal: L.map(k => [P[k][0], P[k][1], P[k][2], P[k][3] ? 1 : 0]), i: I, c: C };
    } return out;
  };
  V.load = (async () => {
    if (typeof DecompressionStream === 'undefined' || /[?&](flat|squares)/.test(location.search)) return; const s = atob(BLOCKS.data), z = new Uint8Array(s.length); for (let i = 0; i < z.length; i++) z[i] = s.charCodeAt(i); const D = new Uint8Array(await new Response(new Blob([z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()); BLOCKS.data = '';
    const L = Object.entries(BLOCKS.at), all = L.reduce((a, [, q]) => a + q[9], 0), nc = L.reduce((a, [, q]) => a + q[8], 0); let c = 0, g = nc * 4, o = g + BLOCKS.gaps, i = 0; where = new Uint32Array(all); what = D.slice(o, o + all); const vol = new Uint8Array(TW * TD * TL).fill(201);
    for (const [n, [w, d, h, dx, dz, x, y, z0, k, count]] of L) {
      base[n] = pals[n] = Array.from({ length: k }, (_, j) => [...D.subarray((c + j) * 4, (c + j) * 4 + 4)]); c += k; const q = { w, d, h, dx, dz, x, y, z: z0, i, count }, bw = (w >> 2) + 1, bd = (d >> 2) + 1, bh = (h >> 2) + 1, N = new Uint8Array(bw * bd * bh).fill(12); let at = -1;
      for (const e = i + count; i < e; i++) { let a = D[g++]; while (a === 255) { at += 254; a = D[g++]; } at += a; const u = at % w, v = (at / w | 0) % d, l = at / w / d | 0; where[i] = ((z0 + l) * TD + y + v) * TW + x + u; N[((l >> 2) * bd + (v >> 2)) * bw + (u >> 2)] = 0; }
      // how far to the nearest square: first in steps of four, then within each four
      for (let l = 0; l < bh; l++) for (let v = 0; v < bd; v++) for (let u = 0; u < bw; u++) { const j = (l * bd + v) * bw + u; let m = N[j]; for (let b = -1; m && b < 1; b++) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) { if (!b && (e > 0 || !e && f >= 0)) continue; const L_ = l + b, V_ = v + e, U = u + f; if (L_ < 0 || V_ < 0 || U < 0 || V_ >= bd || U >= bw) continue; m = Math.min(m, N[(L_ * bd + V_) * bw + U] + 1); } N[j] = m; }
      for (let l = bh - 1; l >= 0; l--) for (let v = bd - 1; v >= 0; v--) for (let u = bw - 1; u >= 0; u--) { const j = (l * bd + v) * bw + u; let m = N[j]; for (let b = 1; m && b >= 0; b--) for (let e = -1; e < 2; e++) for (let f = -1; f < 2; f++) { if (!b && (e < 0 || !e && f <= 0)) continue; const L_ = l + b, V_ = v + e, U = u + f; if (V_ < 0 || U < 0 || L_ >= bh || V_ >= bd || U >= bw) continue; m = Math.min(m, N[(L_ * bd + V_) * bw + U] + 1); } N[j] = m; }
      for (let l = 0; l < h; l++) for (let v = 0; v < d; v++) { const p = ((z0 + l) * TD + y + v) * TW + x, j = ((l >> 2) * bd + (v >> 2)) * bw, a = Math.min(l & 3, 3 - (l & 3), v & 3, 3 - (v & 3)); for (let u = 0; u < w; u++) { const m = N[j + (u >> 2)]; if (m > 1) vol[p + u] = 201 + (m - 1) * 4 + (a && (u + 1 & 2) ? 1 : 0); } }
      // round 34: the boat goes over the water now, so the leaves and flowers it lay in stay behind
      if (n === 'boat') { const P = base[n], leaf = P.map(c => c[1] > c[0] * .98 && c[1] > c[2] * 1.12), pale = P.map(c => c[1] > c[0] * .72 && c[1] > 120), near = new Set(); for (let e = q.i; e < i; e++) if (leaf[what[e] & 63]) for (let a = -2; a < 3; a++) for (let b = -2; b < 3; b++) for (let f = -2; f < 3; f++) near.add(where[e] + a + b * TW + f * TW * TD); let k = q.i; for (let e = q.i; e < i; e++) { const c = what[e] & 63; if (leaf[c] || (where[e] / TW / TD | 0) - z0 < 12 && pale[c] && near.has(where[e])) continue; where[k] = where[e]; what[k++] = what[e]; } q.count = k - q.i; }
      V.at[n] = q; for (let e = q.i, z_ = q.i + q.count; e < z_; e++) vol[where[e]] = 1 + (what[e] & 63);
    }
    V.vol = vol; V.ver = 1;
  })().catch(e => { console.warn('Vox: ' + e.message); V.at = {}; });
  return V;
})();
