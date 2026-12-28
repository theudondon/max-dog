// The dogs to choose from and their colours. Only the first colour of each dog is on art/sheet.png; the others are made from it here, square by square.
// pre: how his pictures are called on the sheet (his own + the same from above). min: walking a day.
// A colour: name, and new colours from dark to light: d coat (5), s ears, folds and far legs (3), o light parts (5), k nose and eyes. Left out = stays. mark: a pattern on the coat, m its colours (5)
const BREED = (() => {
  const L = s => s.split(' '), RED = '7e2430 b72d37 e0443f f56a58';
  const lab = { d: 'b07a3c cc9950 e4b768 f0ca80 f8dc9c', s: '8a5a2c a06c36 b67f44', o: 'cda468 e8cb92 f6e2b4 fdf0cc fff8e0', k: '111618' };
  const gold = { d: '95511e b86a26 d68734 e69c46 f2b45e', s: '6e3818 8a481e a25a28', o: 'c68a48 e4b068 f4cc88 fcdea4 ffeec4', k: '111618' };
  const pit = { d: '4c5868 5f6e80 76879a 8a9bac 9eaebc', s: '333d4c 414d5e 506072', o: 'a9b0ba cfd4d8 ebece8 f8f6f0 fffdf9', k: '111618' };
  const bull = { d: '8c4a28 ab6034 c87a48 d98f58 e8a670', s: '5a3020 70402a 885036', o: 'b8a48c dccbb0 f2e6d0 fcf4e4 fffcf4', k: '111618' };
  const col = { d: '2a2e38 383e4a 4a515f 5b6373 6e7788', s: '191c24 22262f 2d323d', o: 'b4b6b8 d6d6d2 eeece6 faf8f2 fffdf9', k: '0d1013' };
  const rot = { d: '232d2c 303835 42453f 514f45 625e4f', s: '', o: 'a5622e cf863a f0a946 ffc060 ffd07c', k: '111618' }, tan = { d: '6b4526 8a5c33 a9743f c48d52 dba76c', s: '', o: 'a5622e cf863a f0a946 ffc060 ffd07c', k: '' };
  const B = {
    rottweiler: { name: 'Rottweiler', pre: 'd-', min: 120, base: rot, coats: { tan: ['Black and tan'], mahogany: ['Black and mahogany', { d: '1b2024 262b2f 353a3d 444849 555857', o: '5e2a18 7e3a20 a04e2a b86238 cc7a4c' }], brown: ['Brown and tan', { d: '3e2218 52301f 6c412a 80513a 94654a', o: 'a5622e cf863a f0a946 ffc060 ffd07c' }], blue: ['Blue and tan', { d: '3a4450 4a5664 5e6b7a 707e8d 8492a0', o: 'a87040 cc9258 e6b076 f4c68e fcd8a8' }] } },
    labrador: { name: 'Labrador', pre: 'lab-', min: 120, base: lab, coats: { yellow: ['Yellow'], black: ['Black', { d: '25282c 33373b 45494e 575c61 6b7075', s: '181a1d 212427 2c2f33', o: '3a3e43 4c5156 60656a 74797e 8a8f93', k: '050607' }], chocolate: ['Chocolate', { d: '3f2416 54321f 6e442b 835539 976849', s: '2c180f 3a2115 4a2b1c', o: '5a3622 744a30 8c5e40 a07252 b48866', k: '160c08' }], fox: ['Fox red', { d: '853f1a a05222 bd682e d07e40 e09656', s: '622c12 7a3a18 904a22', o: 'b87440 d49458 e8b078 f4c692 fcdaae' }] } },
    golden: { name: 'Golden retriever', pre: 'gold-', min: 120, base: gold, coats: { golden: ['Golden'], cream: ['Cream', { d: 'bc9a6a d4b584 e8cfa2 f2deb8 f9eace', s: 'a07c4e b48f5e c6a272', o: 'd6c09a eadab8 f6ecd2 fdf6e4 fffcf2' }], red: ['Dark gold', { d: '6e2e12 88401a a65424 ba682f cc7e40', s: '4e1e0c 622a12 78381a', o: 'a4602c c07c3e d69a56 e6b270 f2c88c' }] } },
    pitbull: { name: 'Pit bull', pre: 'pit-', min: 60, base: pit, coats: { blue: ['Blue and white'], red: ['Red and white', { d: '7c3a20 984a28 b66036 c87648 d88e60', s: '582616 6c321c 824026' }], black: ['Black and white', { d: '1f242a 2b3138 3b424a 4c545d 5f6871', s: '14181c 1c2126 262c32', k: '07090b' }], brindle: ['Brindle and white', { d: '5a3a26 6e4a30 84593a 966a48 a87c58', s: '38261a 463020 543a28', mark: 'brindle', m: '3a281e 4a3426 5a4030 6a4c3a 785a46' }], fawn: ['Fawn and white', { d: 'a87c54 c09468 d6ac80 e4be94 f0d0aa', s: '7e5a3c 946c48 a87e56' }] } },
    bulldog: { name: 'British bulldog', pre: 'bull-', min: 60, base: bull, coats: { fawn: ['Fawn and white'], red: ['Red and white', { d: '702a16 8a381e a84a2a bc5e3a cc7650', s: '4a1c10 5c2616 72321e' }], brindle: ['Brindle and white', { d: '5a3a26 6e4a30 84593a 966a48 a87c58', s: '38261a 463020 543a28', mark: 'brindle', m: '3a281e 4a3426 5a4030 6a4c3a 785a46' }], white: ['White', { d: 'bcae98 d8ccb6 ece2ce f6eedc fcf6e8', s: '9c8670 b09a82 c2ae94' }] } },
    collie: { name: 'Border collie', pre: 'col-', min: 120, base: col, coats: { black: ['Black and white'], brown: ['Brown and white', { d: '4a2a1a 603824 7a4a30 8e5c40 a27054', s: '321a10 422416 543020' }], merle: ['Blue merle', { d: '6c7888 8290a0 9caab8 b0bcc8 c4ced6', s: '3c4450 4a5462 5c6876', mark: 'merle', m: '262b34 323843 414854 505866 616a78' }], blue: ['Blue and white', { d: '46546a 58687e 6e8096 8294a8 98a8b8', s: '2e3a4c 3a485c 485870' }], red: ['Gold and white', { d: '9a5c2a b47236 cc8a48 dc9e5c eab276', s: '6e3e1c 844e24 9a5e30' }] } },
    tan: { name: 'Mixed breed', pre: 'e-', min: 60, base: tan, coats: { tan: ['Tan'], black: ['Black', { d: '14181c 23282e 343a41 454c54 575f68', o: '4a4e54 62666c 7c8086 92969a a8acb0' }], brown: ['Brown', { d: '2a160e 47291a 623c28 784e36 8e6248', o: '8a5432 a86e44 c48a5c d6a074 e6b88e' }], grey: ['Grey', { d: '30363e 626a74 7e8690 969ea6 aeb5bc', o: 'a8a49c c4c0b6 dcd8ce ece8de f8f5ec' }] } },
  };
  const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), key = (a, b, c) => a << 16 | b << 8 | c;
  // where a pattern shows. The picture's own squares decide, counted from the middle and the floor, so it stays still while he walks
  const wave = (x, y) => Math.sin(x * .62 + 1.3 * Math.sin(y * .41)) + Math.sin(y * .55 + 1.1 * Math.sin(x * .37 + 2)) + .6 * Math.sin((x + y) * .9);
  const MARK = { brindle: (x, y) => { const u = x + Math.round(y * .4 + 1.4 * Math.sin(y * .7)), n = (u % 3 + 3) % 3, r = Math.sin(Math.floor(u / 3) * 12.9 + Math.floor(y / 3) * 7.3); return n === 0 && r > -.45 || n === 1 && r > .8; }, merle: (x, y) => wave(x, y) > .55 };
  for (const [k, b] of Object.entries(B)) b.id = k;
  for (const b of Object.values(B)) for (const [k, q] of Object.entries(b.coats)) {
    const n = q[1]; q.id = k; if (!n) continue; const from = [], to = [], part = []; for (const p of 'dsok') if (b.base[p]) L(b.base[p]).forEach((h, i) => { from.push(rgb(h)); to.push(rgb(n[p] ? L(n[p])[i] : h)); part.push([p, i]); }); for (const h of L(RED)) { from.push(rgb(h)); to.push(null); part.push(0); }
    const m = n.m && L(n.m).map(rgb), hit = new Map(from.map((c, i) => [key(...c), i]));
    // a picture { w, h, d } in this colour. top: seen from above, its colours are mixed, so the nearest one counts
    q.paint = (pic, mid, top) => {
      const d = pic.d.map((c, i) => {
        if (!c) return c; let j = hit.get(key(c[0], c[1], c[2])); if (j === undefined) { if (!top) return c; let e = 9e9; from.forEach((f, u) => { const s = (f[0] - c[0]) ** 2 + (f[1] - c[1]) ** 2 + (f[2] - c[2]) ** 2; if (s < e) { e = s; j = u; } }); if (e > 6000) return c; }
        const t = to[j]; if (!t) return c; const x = i % pic.w - Math.round(mid), y = (i / pic.w | 0) - pic.h; return m && part[j][0] === 'd' && MARK[n.mark](x, y) ? [...m[part[j][1]], c[3]] : [...t, c[3]];
      }); return { ...pic, d };
    };
  }
  return B;
})();
// PUP: the dog and colour you are looking at while you choose. Nothing is saved until you say so
let PUP = null;
const breed = (k = PUP ? PUP.dog : S.dog) => BREED[k] || BREED.rottweiler, coat = (b = breed(), k = PUP ? PUP.coat : S.coat) => b.coats[k] || Object.values(b.coats)[0];
// 'Labrador, chocolate'
const dogKind = () => `${breed().name}, ${coat()[0].toLowerCase()}`;
