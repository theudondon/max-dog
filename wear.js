// Hats, bow ties, scarves and bells for the friends (round 42). Every friend has a few of its own and comes with another one every time. At the wardrobe it tries on something new (share.js).
// AT says where a hat sits on the standing picture, seen from five sides: [squares from the left, squares from the top of the hat's lower edge]. For the other poses the head is looked up in the picture itself.
(() => {
  const V = Visits, K = Home.kit, { c } = K, G = Make.grid, views = ['front', 'front3', 'side', 'back3', 'back'];
  // small ones, for small heads
  const W = '#fffdf4', SMALL = {
    cone: G(['..y..', '..p..', '.pbb.', '.bbP.', 'ppbbB'], { y: '#ffe08a', p: '#ee6a9a', P: '#c24676', b: '#7fd0e8', B: '#4c9fc0' }), top: G(['.kkkK.', '.kkkK.', '.rrrR.', 'kkkkKK'], { k: '#3b3b46', K: '#24242e', r: '#e0564c', R: '#a83a38' }), tiara: G(['y.y.y', 'yrybo', 'yyyoo'], { y: '#f3c24a', o: '#c98a2a', r: '#e0443f', b: '#4d9fe0' }),
    boater: G(['..sss..', '..rrr..', 'Sssssdd'], { s: '#f0cd7c', S: '#ffe8ac', d: '#c99a48', r: '#d8433d' }), knit: G(['..w..', '.rrR.', 'rrrRR', 'wwwww'], { w: W, r: '#4d86c4', R: '#35649c' }), sailor: G(['.wwwg.', 'wwwwwg', '.bbbB.'], { w: W, g: '#d6d6cc', b: '#3f6fb0', B: '#2c4f85' }), tam: G(['....rr...', '.gggggG..', 'gyggyggGG', '.rwrwrwR.'], { r: '#d8433d', R: '#a82f34', w: W, g: '#3f8a4a', G: '#2c6a3a', y: '#ffe08a' }), daisy: G(['.w.w.', 'wwyww', '.w.w.'], { w: W, y: '#f5bd3c' }),
  };
  const bow = (a, b) => G(['ll...dd', 'lldddld', 'll...dd'], { l: a, d: b }), scarf = (a, b, s) => G(['aaaaaaaab', '.asasasb.', '..aaaab..', '...asb...', '....b....'], { a, b, s });
  const NECK = { bow: bow('#e0443f', '#a82f34'), bowtie: bow('#8f63cc', '#5f3f94'), pink: bow('#f29ab8', '#c9628a'), bell: G(['rrrrr', '.yYo.', '.yyo.', 'yyyoo', '..k..'], { r: '#b0323a', y: '#f3c24a', Y: '#ffe89a', o: '#c98a2a', k: '#6b4a1c' }), red: scarf('#e0443f', '#a82f34', W), blue: scarf('#3f6fb8', '#2c4f85', '#ffe08a'), green: scarf('#5fa03c', '#3f7428', '#33293a'), orange: scarf('#f08a2c', '#bd5b1a', W) };
  // hats: first what it likes best. neck: what it wears round the neck
  const OF = {
    cow: { hats: ['straw', 'cowboy', 'flowers'], neck: 'bell' }, sheep: { hats: ['flowers', 'beanie', 'crown'] }, goat: { hats: ['party', 'cowboy', 'chef'], neck: 'bell' }, fox: { hats: ['forest', 'cap', 'wizard'], neck: 'green' }, deer: { hats: ['flowers', 'straw', 'witch'], neck: 'bow' }, otter: { hats: ['rain', 'straw', 'beanie'] }, duck: { hats: ['mini-daisy', 'mini-boater', 'mini-knit'] },
    sunny: { hats: ['cap', 'straw', 'crown'], neck: 'blue' }, scout: { hats: ['forest', 'helmet', 'cap'], neck: 'green' }, captain: { hats: ['pirate', 'rain', 'tophat'], neck: 'red' }, frost: { hats: ['beanie', 'crown', 'party'], neck: 'blue' }, poppy: { hats: ['flowers', 'tophat', 'party'], neck: 'pink' }, biscuit: { hats: ['chef', 'party', 'lotus'], neck: 'orange' }, noodle: { hats: ['cowboy', 'party', 'chef'], neck: 'red' }, hazel: { hats: ['wizard', 'pilgrim', 'straw'], neck: 'bowtie' },
    penguin: { hats: ['tophat', 'beanie', 'party'], neck: 'bow' }, seal: { hats: ['mini-cone', 'mini-sailor', 'mini-tiara'] }, crab: { hats: ['mini-top', 'mini-tiara', 'mini-cone'] }, gull: { hats: ['mini-sailor', 'mini-cone', 'mini-boater'] }, turtle: { hats: ['mini-boater', 'mini-knit', 'mini-daisy'] }, dolphin: { hats: ['party', 'mini-sailor', 'mini-tiara'] }, orca: { hats: ['mini-top', 'party', 'mini-tiara'] }, whale: { hats: ['tophat', 'pirate', 'crown'] }, nessie: { hats: ['mini-tam', 'mini-top', 'mini-daisy'] },
  };
  const five = (x, y) => views.map(() => [x, y]), AT = {
    cow: [[8, 3], [6.5, 5], [8.5, 6], [6.5, 6], [8, 6]], sheep: [[8.5, 2], [6, 5], [6, 2], [4.5, 2], [10.5, 3]], goat: [[6.5, 8], [5.5, 8], [7, 8], [5, 8], [7, 8]], fox: [[6.5, 5], [6, 5], [7, 6], [5.5, 5], [6.5, 5]], deer: [[11, 6], [8.5, 6], [8.5, 7], [6.5, 6], [10, 6]], otter: [[6.5, 2], [7.5, 2], [8, 2], [6, 2], [6.5, 2]], duck: [[10, 1], [8.5, 1], [9, 1], [7.5, 1], [9.5, 1]],
    penguin: [[7, 2], [7, 2], [6.5, 2], [6.5, 2], [6.5, 2]], seal: five(6, 1), crab: five(12, 1), gull: five(13, 1), turtle: five(6, 7), dolphin: five(7, 2), orca: five(6.5, 1), whale: five(14, 2), nessie: five(8, 1),
  }, UP = { seal: [2.5, 1] }, NK = { cow: [[8, 18], [9, 17], [13, 16]], goat: [[7, 17], [6.5, 17], [8, 17]], deer: [[11, 14], [9.5, 14], [11, 14]], fox: [[6.5, 10], [6, 10], [8, 10]], penguin: [[7, 7], [7, 7], [4, 7]] };
  const RED = new Set(['245,106,88', '224,68,63', '183,45,55', '126,36,48']), HEAD = /-(stand|walk1|walk2|sit|jump|beg)-/, memo = {};
  // the same head in another pose: the squares round the hat, looked for in that picture
  function find(A, B, p, mA, mB) {
    const L = []; for (let y = Math.max(0, Math.floor(p[1]) - 2); y < Math.min(A.h, p[1] + 11); y++) for (let x = Math.max(0, Math.floor(p[0]) - 7); x < Math.min(A.w, p[0] + 7); x++) { const v = A.d[y * A.w + x]; if (v) L.push([x, y, v]); } let best = null;
    for (let dy = -16; dy <= 22; dy++) for (let dx = -16; dx <= 16; dx++) { const X = Math.round(mB - mA + dx), Y = B.h - A.h + dy; let n = 0; for (const [x, y, v] of L) { const i = x + X, j = y + Y; if (i < 0 || j < 0 || i >= B.w || j >= B.h) continue; const q = B.d[j * B.w + i]; if (q && Math.abs(q[0] - v[0]) + Math.abs(q[1] - v[1]) + Math.abs(q[2] - v[2]) < 60) n++; } const s = n / L.length - (Math.abs(dx) + Math.abs(dy)) * .003; if (!best || s > best[0]) best = [s, X, Y]; }
    return best;
  }
  // where on picture n of friend k: { hat: [x, y], neck: [x, y] } from its middle and from the ground up
  function spot(k, n) {
    if (memo[n] !== undefined) return memo[n]; const R = ATLAS.r[n], o = V.KIND[k], view = n.split('-').at(-1), i = views.indexOf(view), q = Make.read(n), m = ATLAS.mid[n] ?? q.w / 2, give = (a, b) => ({ hat: a && [a[0] - m, q.h - a[1]], neck: b && [b[0] - m, q.h - b[1]] }); if (!R || i < 0) return memo[n] = null;
    if (o.dog) {
      if (!HEAD.test(n)) return memo[n] = null; let row = 0, a = 0, b = 0; const w = view === 'side' ? Math.min(q.w, 20) : q.w; for (; row < 7; row++) { const L = []; for (let x = 0; x < w; x++) if (q.d[row * q.w + x]) L.push(x); a = L[0]; b = L.at(-1); if (L.length > 6) break; } const hat = row > 6 || b - a > 18 ? null : [(a + b + 1) / 2, row + 2];
      const rows = {}, xs = []; q.d.forEach((v, j) => { if (v && RED.has(v[0] + ',' + v[1] + ',' + v[2])) { const y = j / q.w | 0; rows[y] = (rows[y] || 0) + 1; xs.push(j % q.w); } }); let neck = null; if (xs.length > 3 && i < 3) { const low = Math.max(...Object.keys(rows).filter(y => rows[y] > 1).map(Number)), a = Math.min(...xs), b = Math.max(...xs); if (Number.isFinite(low)) neck = [view === 'side' ? a + 3 : view === 'front3' ? (a + b) / 2 - .5 : (a + b + 1) / 2, low]; } return memo[n] = give(hat, neck);
    }
    const P = AT[k]?.[i]; if (!P) return memo[n] = null; if (UP[k] && /-(up|clap)-/.test(n)) return memo[n] = give(UP[k]); const base = (o.pre || (o.tub ? `vs-${k}-` : k + '-')) + (o.tub ? '0-' : 'stand-') + view, N = NK[k]?.[i]; if (n === base) return memo[n] = give(P, N); if (/-(sleep|lie|eat|eat1|eat2|sniff|bow|slide)-/.test(n)) return memo[n] = null;
    const A = Make.read(base), f = find(A, q, P, ATLAS.mid[base] ?? A.w / 2, m); return memo[n] = f && f[0] > .5 ? give([P[0] + f[1], P[1] + f[2]], N && [N[0] + f[1], N[1] + f[2]]) : null;
  }
  { const was = V.pics; V.pics = () => [...was(), ...Object.entries(SMALL).map(([k, q]) => ['hat-mini-' + k, q]), ...Object.entries(NECK).map(([k, q]) => ['vn-' + k, q])]; }
  // the same picture from every side: it only turns round with the head
  const side = n => { const R = ATLAS.r; if (!R[n]) return null; const to = 'v' + n; if (!R[to + '-front']) for (const v of views) R[to + '-' + v] = [...R[n]]; return to; };
  const hat = f => f.hat ??= (L => L ? L[((S.adv.calls?.n?.[f.k] || 1) - 1) % L.length] : '')(OF[f.k]?.hats);
  // t: the friend's own picture in the scene. top: how high the picture ends when only a part of it looks out of the water
  function put(T, f, t, top) {
    if (K.above || t.h === undefined) return; const [n, flip] = K.E.pick(t, c), p = spot(f.k, n); if (!p) return; const H = ATLAS.r[n][3], y0 = top === undefined ? t.y : top - H, add = (n, a, h) => { const m = side(n); if (!m) return; const x = flip ? -a[0] : a[0]; T.push({ n: m, h: t.h, x: t.x + Math.cos(c.yaw) * x, z: t.z + Math.sin(c.yaw) * x, y: y0 + a[1] - h, front: (t.front || 0) + 2, id: t.id, shade: 0, solid: 1, star: 1, hot: t.hot }); };
    const h = hat(f); if (h && p.hat) add('hat-' + h, p.hat, h === 'flowers' ? 3 : 0); const nk = OF[f.k]?.neck; if (nk && p.neck) add('vn-' + nk, p.neck, NECK[nk].h);
  }
  // something else from the wardrobe
  function dressed(f) { const small = OF[f.k]?.hats[1].startsWith('mini-'), L = small ? Object.keys(SMALL).map(k => 'mini-' + k) : Object.keys(Make.HATS).filter(k => !['santa', 'antlers', 'pilgrim', 'witch'].includes(k)), was = hat(f); do f.hat = L[Math.random() * L.length | 0]; while (f.hat === was); K.dirty(); }
  V.wear = put; V.dressed = dressed; V.hats = { OF, spot, SMALL, NECK };
})();
