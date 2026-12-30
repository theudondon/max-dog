// Every dog of the far lands (and the pug, Shih Tzu, Doberman and Jindo) can be your own dog: they join BREED (dogs.js), which stays as it is. Lands, 29 Dec 2026.
// Load after dogs.js and landdogs.js. Names, colours and walk minutes come from lands/dogs/coats.py
(() => {
  const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)), L = s => s.split(' '), key = c => c[0] << 16 | c[1] << 8 | c[2], RED = '7e2430 b72d37 e0443f f56a58';
  // the brindle of dogs.js: counted from the middle and the floor, so it stays still while he walks
  const brindle = (x, y) => { const u = x + Math.round(y * .4 + 1.4 * Math.sin(y * .7)), n = (u % 3 + 3) % 3, r = Math.sin(Math.floor(u / 3) * 12.9 + Math.floor(y / 3) * 7.3); return n === 0 && r > -.45 || n === 1 && r > .8; };
  const last = BREED.tan; delete BREED.tan;
  // only a dog with every pose: the others live in their homes till their last pictures are drawn, then they join by themselves
  const has = new Set(LandDogs.names), whole = pre => ['eat-side', 'lift-side', 'wee1-side', 'hungry-front', 'thirsty-side', 'sock-side'].every(n => has.has(pre + n)) && has.has('a-' + pre + 'stand');
  for (const [id, o] of Object.entries(LandDogs.KIND)) {
    if (!whole(o.pre)) continue;
    const b = BREED[id] = { id, name: o.name, pre: o.pre, min: o.min, base: o.base, coats: {} };
    for (const [k, [name, n]] of Object.entries(o.coats)) {
      const q = b.coats[k] = [name, n]; q.id = k; if (!n) continue; const from = [], to = [], part = [], hit = new Map();
      for (const p in o.base) L(o.base[p]).forEach((h, i) => { from.push(rgb(h)); to.push(rgb(n[p] ? L(n[p])[i] : h)); part.push([p, i]); }); for (const h of L(RED)) { from.push(rgb(h)); to.push(null); part.push(0); }
      from.forEach((c, i) => hit.has(key(c)) || hit.set(key(c), i)); const m = n.m && L(n.m).map(rgb), near = new Map();
      // top: seen from above, its colours are mixed, so the nearest one counts
      const find = (c, top) => { const w = key(c); let j = hit.get(w); if (j !== undefined || !top) return j; if (near.has(w)) return near.get(w); let e = 6000; from.forEach((f, u) => { const s = (f[0] - c[0]) ** 2 + (f[1] - c[1]) ** 2 + (f[2] - c[2]) ** 2; if (s < e) { e = s; j = u; } }); near.set(w, j); return j; };
      q.paint = (pic, mid, top) => ({ ...pic, d: pic.d.map((c, i) => { const j = c && find(c, top), t = c && j !== undefined && to[j]; if (!t) return c; return m && part[j][0] === 'd' && brindle(i % pic.w - Math.round(mid), (i / pic.w | 0) - pic.h) ? [...m[part[j][1]], c[3]] : [...t, c[3]]; }) });
    }
  }
  BREED.tan = last;   // the mixed breed stays the last one in the list
})();
