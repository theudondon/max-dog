// The ships of the boat race, made of small blocks: seven pirate ships and your own. The globe draws them (planet.js gives Ships.kinds to it).
// x: to the bow, y: across, z: up. A ship is 60 long, 28 wide and 68 high.
const Ships = window.Ships = (() => {
  const W = 60, D = 28, H = 68, hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), cy = 13.5;
  const SKULL = ['..wwwwwww..', '.wwwwwwwww.', 'wwwwwwwwwww', 'wkkkwwwkkkw', 'wkkkwwwkkkw', '.wwwwkwwww.', '..wwwwwww..', '..wkwkwkw..', 'ww..www..ww', '.wwwwwwwww.', 'ww..www..ww'], PAW = ['..ww...ww..', '..ww...ww..', 'ww.......ww', 'ww..www..ww', '...wwwww...', '..wwwwwww..', '.wwwwwwwww.', '.wwwwwwwww.', '..ww...ww..'];
  // sail: [light, dark], hull: three browns, band: the stripe round it, pic: what is on the sail and its colour
  const LOOK = {
    black: { sail: ['#33373f', '#23262d'], hull: ['#2c2320', '#43342c', '#5a463a'], band: '#c9a13b', ink: '#f4efe0' }, red: { sail: ['#c9333a', '#a3252e'], hull: ['#4a2a1e', '#6b3d28', '#8a5234'], band: '#2b2422', ink: '#fff4e2' }, gold: { sail: ['#f0b02e', '#d29120'], hull: ['#51351f', '#74502c', '#94693a'], band: '#7a2a26', ink: '#3a2415' },
    white: { sail: ['#e8f1f6', '#c4d6e2'], hull: ['#39424e', '#536070', '#6f7f91'], band: '#4fa3cf', ink: '#26394d' }, green: { sail: ['#3f8f4c', '#2f713c'], hull: ['#453221', '#64492f', '#82603d'], band: '#e2c65a', ink: '#f6f2dc' }, violet: { sail: ['#7e4bb5', '#633796'], hull: ['#33283f', '#4b3a5b', '#655077'], band: '#e08ad0', ink: '#f7edff' }, blue: { sail: ['#e9e4d4', '#3f6fb5'], hull: ['#473324', '#674a33', '#866244'], band: '#3f6fb5', ink: '#1f2b45', lines: 1 },
    mine: { sail: ['#fff3d8', '#f1ddb4'], hull: ['#8e2230', '#d8433f', '#f0695a'], band: '#ffd23c', ink: '#d8433f', me: 1 },
  };
  function ship(o) {
    const pal = [], at = new Map(), G = new Map(), col = h => { if (!at.has(h)) { at.set(h, pal.length); pal.push(hex(h)); } return at.get(h); }, put = (x, y, z, h) => { x = Math.round(x); y = Math.round(y); z = Math.round(z); if (x >= 0 && y >= 0 && z >= 0 && x < W && y < D && z < H) G.set(x + (y + z * D) * W, col(h)); };
    const [h0, h1, h2] = o.hull, deck = ['#b98a55', '#a87a48'], rope = '#5b4634', wood = '#6b4a30', gold = '#f2c14a', dark = '#1d1a1c', me = o.me, X0 = 4, X1 = 53;
    // how wide the ship is at x, and how high its side
    const half = (x, z) => { const u = (x - 27) / 26.5, b = u > 0 ? 1 - u ** 2.4 : 1 - .34 * (-u) ** 3; return Math.max(0, 11.6 * b * (.62 + .38 * Math.min(1, z / 8))); }, rim = x => x < 17 ? (me ? 14 : 20) : x > 44 ? 16 + (x - 44) * .25 : 13, floor = x => x < 17 ? (me ? 11 : 17) : x > 44 ? 13 : 10;
    for (let x = X0; x <= X1; x++) for (let z = 0; z <= rim(x); z++) { const w = half(x, z), lift = x > 46 ? (x - 46) * .9 : 0; if (w < .6 || z < lift) continue; for (let y = 0; y < D; y++) { const e = Math.abs(y - cy); if (e > w) continue; const side = e > w - 1.6 || x === X0 || half(x + 1, z) < e, f = floor(x); if (!side && z > f) continue; if (!side && z === f) { put(x, y, z, deck[y >> 1 & 1]); continue; } if (!side && z > 1) continue; put(x, y, z, z === Math.round(rim(x)) ? h2 : z === 9 || z === 8 ? o.band : z < 2 ? h0 : (z + (x >> 3)) % 3 ? h1 : h0); } }
    // the back: windows with light in them, a lantern
    for (const y of me ? [10, 17] : [8, 13, 14, 19]) for (let z = me ? 4 : 12; z < (me ? 7 : 16); z++) for (const q of [0, 1]) put(X0, y + q - (y > 13 ? 1 : 0), z, '#ffd876'); for (let z = 14; z < 24; z++) put(X0 + 1, 13, z, rope); for (let y = 12; y < 15; y++) for (let z = 23; z < 26; z++) for (let x = 4; x < 7; x++) put(x, y, z, z === 25 ? gold : '#ffe9a0');
    // guns out of the side
    if (!me) for (const x of [21, 28, 35, 42]) for (const s of [-1, 1]) { const y = cy + s * half(x, 6); for (let a = 0; a < 3; a++) for (let z = 5; z < 8; z++) put(x + a, y - s * .5, z, dark); for (let q = 0; q < 3; q++) for (const z of [6, 7]) put(x + 1, y + s * q, z, '#4a4d55'); }
    // the spar in front
    for (let q = 0; q < 9; q++) for (const y of [13, 14]) put(50 + q, y, 16 + q * .45, wood);
    // masts and sails: they swell to the front
    const sail = (x, z0, z1, wide, pic, k) => { for (let z = 11; z < z1 + 5; z++) for (const y of [13, 14]) put(x, y, z, wood); for (let y = cy - wide - 1; y <= cy + wide + 1; y++) for (const z of [z0 - 1, z1 + 1]) put(x - 1, y, z, wood);
      for (let z = z0; z <= z1; z++) for (let y = Math.ceil(cy - wide); y <= cy + wide; y++) { const v = (z - z0) / (z1 - z0), u = Math.abs(y - cy) / wide, b = -5 + 3.4 * Math.sin(Math.PI * Math.min(1, v * .9 + .08)) * (1 - u * u * .7); let c = o.lines ? o.sail[y >> 2 & 1] : u > .86 || v < .06 || v > .94 ? o.sail[1] : me && (y >> 2) % 3 === 0 ? o.sail[1] : o.sail[0]; if (pic) { const h = pic.length * k, w = pic[0].length * k, i = Math.floor((y - (cy + .5 - w / 2)) / k), j = Math.floor(((z0 + z1) / 2 + h / 2 - z) / k), q = pic[j]?.[i]; if (q === 'w') c = o.ink; else if (q === 'k') c = o.ink === '#f4efe0' || o.ink > '#e' ? o.sail[1] : '#fff4d8'; else if (o.lines && i > -2 && i <= pic[0].length && j > -2 && j <= pic.length) c = o.sail[0]; } put(x + b, y, z, c); put(x + b + 1, y, z, c); } };
    if (me) sail(36, 19, 41, 11, PAW, 2); else { sail(28, 21, 47, 13, SKULL, 2); sail(44, 20, 36, 9, null, 1); }
    // the flag on top
    const top = me ? 50 : 66, fx = me ? 36 : 28; for (let z = me ? 45 : 50; z <= top; z++) put(fx, 13, z, wood); for (let q = 1; q < 11; q++) for (let z = 0; z < 6; z++) put(fx - q, 13 + (q > 4 && q < 8 ? 1 : 0), top - z, me ? (z < 3 ? '#ffd23c' : '#f09a1c') : q > 3 && q < 7 && z > 1 && z < 4 ? '#f4efe0' : '#1b1b20');
    const i = Uint32Array.from([...G.keys()].sort((a, b) => a - b)), c = Uint8Array.from(i, k => G.get(k)); return { w: W, d: D, h: H, dx: 0, dz: 0, pal, i, c };
  }
  let made = null; const kinds = () => made ||= Object.fromEntries(Object.entries(LOOK).map(([k, o]) => ['ship-' + k, ship(o)]));

  /* ---------- the crew: a hat or a scarf on the head, and a patch ---------- */
  const HAT = { hat: ['......kkkk......', '....kkkkkkkk....', '...kkkkwwkkkk...', '.k.kkkwwwwkkk.k.', 'kkkkkkkwwkkkkkkk', 'gkkkkkkkkkkkkkkg', '.gggggggggggggg.'], scarf: ['....rrrrrr....', '..rrwrrrrwrr..', '.rrrrrrwrrrrr.', '.rwrrrrrrrrwr.', 'RRRRRRRRRRRRRR', '.RRRRRRRRRRRR.'] };
  // q: a picture { w, h, d: its colours, mid }. kind: hat or scarf
  function dress(q, kind, c = '#d23b3b', back) {
    const R = HAT[kind], hw = R[0].length, up = R.length - 2, w = q.w + 8, h = q.h + up, d = new Uint8Array(w * h * 4); for (let y = 0; y < q.h; y++) d.set(q.d.subarray(y * q.w * 4, (y + 1) * q.w * 4), ((y + up) * w + 4) * 4);
    let top = 0; const row = y => { let a = 1e9, b = -1; for (let x = 0; x < q.w; x++) if (q.d[(y * q.w + x) * 4 + 3] > 127) { a = Math.min(a, x); b = Math.max(b, x); } return [a, b]; }; while (top < q.h && row(top)[1] < 0) top++; const [a, b] = [0, 1, 2, 3, 4].map(i => row(Math.min(q.h - 1, top + i))).reduce((s, e) => [Math.min(s[0], e[0]), Math.max(s[1], e[1])]), x0 = Math.round((a + b + 1) / 2 - hw / 2) + 4, C = { k: [33, 32, 40], w: [245, 240, 225], g: [242, 193, 74], r: hex(c), R: hex(c).map(v => v * .72) };
    R.forEach((l, y) => [...l].forEach((k, x) => { if (C[k] && x0 + x >= 0 && x0 + x < w) d.set([...(back && k === 'w' && kind === 'hat' ? C.k : C[k]), 255], ((top + y) * w + x0 + x) * 4); })); return { w, h, d, mid: (q.mid ?? q.w / 2) + 4 };
  }
  return { kinds, dress, LOOK };
})();
