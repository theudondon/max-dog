// House styles (note, 30 Dec 2026): the outside of your house in the style of the places you find. Only the look of the outside walls and the roof, nothing works differently and inside all stays as it is.
// Never for sale: you get a style when he goes inside that place for the first time. In the shop: Home, House styles. Saved: S.own 'home-<style>', S.use.home, and S.homeSig (the colours of that moment: choose another colour for the house and it has its own look again).
// Pictures, on the sheet by make.js: hw- a piece of wall 56 x 28, hr- a piece of roof 36 x 24, hf- the front with the door and the window, hi- the small house in the shop.
const HomeLook = window.HomeLook = (() => {
  const C = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).concat(255), P = s => s.split(' ').map(q => C('#' + q)), hash = (x, y, s = 0) => { let h = (x * 374761393 + y * 668265263 + s * 1274126177) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return (h ^ h >>> 16) >>> 0; }, mod = (a, b) => ((a % b) + b) % b;
  const W = 56, H = 28, RW = 36, RH = 24;
  // stones or bricks. rh: how high a row is, L: how wide the stones are (together the width of the picture), step: how far the next row moves. c: line, dark edge, three shades, light edge. moss: green on one in so many
  const stones = (w, rh, L, step, c, s = 0, moss) => (x, y) => { const j = Math.floor(y / rh), v = mod(y, rh); let u = mod(x + j * step, w), i = 0; while (u >= L[i]) u -= L[i++]; if (v === rh - 1 || u === L[i] - 1) return c[0]; const k = hash(i, j, s); if (moss && hash(x >> 1, y >> 1, s + 9) % moss.n < (v < 3 ? 2 : 1)) return moss.c[hash(x, y, 3) % moss.c.length]; if (v === rh - 2 && rh > 4) return c[1]; if (v === 0) return c[5]; return c[2 + k % 3]; };
  // straw or leaves: short stalks that hang down, a dark line under every layer
  const thatch = (rh, c, s = 0) => (x, y) => { const j = Math.floor(y / rh), v = mod(y, rh), e = hash(x, j, s) % 3; if (v >= rh - 1 - (e === 0 ? 1 : 0)) return c[0]; const k = hash(x, (y + hash(x, 0, s) % 5) / 4 | 0, s + 2) % 7; return v === 0 ? c[4] : k === 0 ? c[1] : k < 3 ? c[2] : k < 6 ? c[3] : c[4]; };
  const shingle = (rh, w, c, s = 0) => (x, y) => { const j = Math.floor(y / rh), v = mod(y, rh), x_ = x + (j % 2) * (w >> 1), i = Math.floor(x_ / w), u = mod(x_, w); if (v === rh - 1 || u === w - 1) return c[0]; const k = hash(mod(i, Math.round(36 / w)), j, s) % 3; return v === 0 ? c[4] : v === rh - 2 ? c[1] : c[1 + k + (k < 1 ? 1 : 0)]; };
  const planks = (w, c, s = 0) => (x, y) => { const i = Math.floor(x / w), u = mod(x, w); if (u === w - 1) return c[0]; if (hash(i, 3, s) % 28 === y) return c[0]; return u === 0 ? c[4] : hash(x, y >> 3, s) % 6 === 0 ? c[1] : c[2 + hash(i, 0, s) % 2]; };
  const moss = P('5f7d3a 789448 4c6a33');
  const D = {
    pyramid: { n: 'Pyramid', how: 'the pyramid', w: stones(56, 14, [22, 18, 16], 11, P('a87a48 c0935c dcb27a e4bd86 d3a76e f0d09c'), 1), r: stones(36, 8, [13, 12, 11], 6, P('bda478 d2bb8e ead8b0 f3e4c2 e2cea2 fdf3d8'), 2) },
    temple: { n: 'Jungle temple', how: 'the jungle temple', w: stones(56, 7, [13, 9, 18, 16], 7, P('6f6a55 928b71 b8b094 c5bda1 a89f83 d9d2b8'), 3, { n: 26, c: moss }), r: stones(36, 8, [18, 18], 9, P('5f3a30 7d4a3c a25e4b b06a55 935241 c98570'), 4, { n: 18, c: moss }) },
    cabin: { n: 'Log cabin', how: 'the log cabin', w: (x, y) => { const j = y / 7 | 0, v = y % 7, c = P('5a3219 7d4826 a5632f bd7a3e cf9150 e0a866'); if (v === 6) return c[0]; if (hash(x >> 3, j, 5) % 9 === 0 && v > 1 && v < 5 && x % 8 > 1) return c[1]; return [c[4], c[5], c[4], c[3], c[2], c[1]][v]; }, r: shingle(6, 9, P('3f2a22 573a2d 6b4937 7a5642 8e6851'), 6) },
    igloo: { n: 'Snow house', how: 'the snow house', w: stones(56, 14, [20, 17, 19], 10, P('a9c4da c6d9e8 eaf2f8 f4f9fc e1ecf4 ffffff'), 7), r: stones(36, 8, [18, 18], 9, P('b4cde0 cfe0ec f0f6fa f9fcfe e6eff6 ffffff'), 8) },
    tent: { n: 'Desert tent', how: 'the desert tent', w: (x, y) => { const c = P('8f2f2b b8433a d9a441 2f4a6d f0e0bd 5e2320'), v = y % 28; if (v < 2 || v === 14 || v === 15) return c[4]; if (v === 2 || v === 13 || v === 16 || v === 27) return c[5]; const m = Math.abs(x % 14 - 7); if (v < 13) { const q = Math.abs(v - 7.5) + m; return q < 2.6 ? c[2] : q < 5 ? c[3] : q < 6.5 ? c[4] : (x + y) % 5 === 0 ? c[0] : c[1]; } const z = Math.abs(v - 21.5) + Math.abs((x + 7) % 14 - 7); return z < 3 ? c[4] : z < 5 ? c[0] : (x + y) % 5 === 0 ? c[5] : c[3]; }, r: (x, y) => { const c = P('241c1a 332826 41332f 4f3f39 8b7560'), v = y % 24; return v === 5 || v === 6 ? c[4] : v === 4 || v === 7 ? c[0] : (x + y * 2) % 6 === 0 ? c[0] : x % 12 === 0 ? c[3] : c[1 + hash(x >> 1, y, 1) % 2]; } },
    cave: { n: 'Cave', how: 'a cave in the mountains', w: stones(56, 7, [11, 16, 9, 20], 9, P('4d5058 676b74 8a8f98 989da5 7a7f89 aeb3ba'), 11, { n: 30, c: moss }), r: stones(36, 6, [14, 10, 12], 5, P('3f424a 565a63 717680 7e838d 646974 959aa3'), 12, { n: 8, c: moss }) },
    hare: { n: 'Hare paenga', how: 'the hare paenga', w: stones(56, 14, [24, 17, 15], 13, P('33363b 484c52 5f646b 6b7078 545960 858a91'), 13), r: thatch(8, P('7a5a26 a07a35 c39a48 d4ad58 e6c674'), 14) },
    cliff: { n: 'Cliff village', how: 'the cliff village', w: stones(56, 4, [9, 12, 8, 14, 13], 5, P('8a5a34 a56f42 c98f58 d49c65 bd824d e6b57f'), 15), r: stones(36, 12, [20, 16], 11, P('8f3f22 ab4f2c cc6638 d87545 bd5a31 ea9161'), 16) },
    pass: { n: 'Pass house', how: 'the house on the mountain pass', w: (x, y) => { const c = P('c9c2b2 ddd6c7 ece6d9 f4efe4 b04038 8a2f2b'), v = y % 28; if (v < 2) return c[4]; if (v === 2) return c[5]; const k = hash(x >> 2, y >> 1, 17) % 19; return k === 0 ? c[1] : k === 1 ? c[0] : k < 8 ? c[3] : c[2]; }, r: shingle(6, 9, P('363c46 4a515d 5b6370 69717f 858d9a'), 18) },
    stilt: { n: 'House over the sea', how: 'the house over the sea', w: planks(7, P('5a3a24 7a5234 96683f a8774a c08d5b'), 19), r: thatch(8, P('6a6143 877c55 a2966a b1a578 c6bb8e'), 20) },
    leafhouse: { n: 'Leaf house', how: 'the leaf house', w: (x, y) => { const c = P('8a6a34 b08a45 cfa85a dfbd70 efd48f'), i = x / 7 | 0, j = y / 7 | 0, q = (i + j) % 2, u = x % 7, v = y % 7; return q ? u === 6 ? c[0] : v % 2 ? c[2] : v === 0 ? c[4] : c[3] : v === 6 ? c[0] : u % 2 ? c[1] : u === 0 ? c[3] : c[2]; }, r: thatch(6, P('4d5b2b 66753a 81904a 92a058 aab66f'), 22) },
    mill: { n: 'Windmill', how: 'the windmill', w: shingle(7, 7, P('3c2d26 51403a 645149 725e54 8a7468'), 23), r: (x, y) => { const c = P('174a45 1f625a 2a7a6f 348c80 f2ebdc'), v = y % 12; return v === 11 ? c[0] : v === 0 ? c[3] : x % 12 === 11 ? c[0] : hash(x, y >> 2, 4) % 7 === 0 ? c[1] : c[2]; } },
    // the wall of flat stones, with the pattern of the old city: one row of slanting stones
    hut: { n: 'Stone ring', how: 'the hut in the stone ring', w: (x, y) => { const c = P('56524b 77726a 98938a a59f95 88837a bdb7ac'); if (y > 11 && y < 17) { if (y === 16 || y === 12) return c[0]; const z = Math.abs(x % 8 - 4) - (y - 13); return z === 0 || z === 1 ? c[5] : c[0]; } return stones(56, 4, [12, 9, 14, 10, 11], 7, c, 25)(x, y); }, r: thatch(8, P('8a6c2c ad8a3b cbaa52 dbbc64 eed384'), 26) },
    straw: { n: 'Straw roof house', how: 'the house with the straw roof', w: (x, y) => { const c = P('3a2a20 4f3a2b 5f4735 e6dfcf f4eee0 d3cab6'), u = x % 28, v = y % 28; if (u < 4 || v < 4) return u === 0 || v === 0 ? c[2] : u === 3 && v > 3 || v === 3 && u > 3 ? c[0] : c[1]; return u === 4 || v === 4 ? c[5] : hash(x >> 1, y >> 1, 27) % 8 === 0 ? c[3] : c[4]; }, r: thatch(6, P('4a3b28 665238 816a48 927a55 aa926a'), 28) },
  }, K = Object.keys(D), FROM = { bats: 'cave' };

  // the pictures. read: one that is on the sheet already
  function pics(read, pic) {
    const f = read('h-home'), out = [], own = { w: (x, y) => S_.d[y * S_.w + x], r: (x, y) => R_.d[y * R_.w + x] }, S_ = read('s-cream'), R_ = read('r-red');
    // the boards of the front, not the frames, the glass and the stone under it (as sidingOf in make.js)
    const board = (x, y) => { const c = f.d[y * f.w + x]; if (!c) return false; const [r, g, b] = c; if (!(r - b > 26 && r >= g && g > b && r < 246)) return false; return !(x >= 43 && x <= 83 && y >= 16 || x >= 83 && x <= 157 && y >= 5 && y <= 77); };
    const small = q => pic(46, 40, (x, y) => { const X = Math.abs(x - 22.5); if (y < 19) { const e = 4 + y * 1.06; if (X > e + 1.5) return null; return X > e - .5 || y === 18 ? C('#fdf6e4') : q.r((x + 36) % RW, y % RH); } if (X > 19.5) return null; if (X > 18.5 || y === 39) return C('#5b4a3c'); if (x >= 11 && x <= 20 && y >= 24) return x === 11 || x === 20 || y === 24 ? C('#fdf6e4') : x === 18 && y === 32 ? C('#f3c24a') : C('#b8483c'); if (x >= 27 && x <= 36 && y >= 25 && y <= 33) return x === 27 || x === 36 || y === 25 || y === 33 || x === 31 || y === 29 ? C('#fdf6e4') : C('#8fb9c9'); return q.w(x, y - 19); });
    for (const k of K) { const q = D[k]; out.push(['hw-' + k, pic(W, H, q.w)], ['hr-' + k, pic(RW, RH, q.r)], ['hf-' + k, pic(f.w, f.h, (x, y) => board(x, y) ? q.w(x % W, (y + 19) % H) : f.d[y * f.w + x])], ['hi-' + k, small(q)]); }
    out.push(['hi-own', small(own)]); return out;
  }

  /* ---------- which one he has ---------- */
  const sig = () => JSON.stringify([S.paint?.out || '', S.paint?.roof || '', S.look?.out?.c || 0, S.look?.roof?.c || 0]), got = k => S.own.includes('home-' + k);
  // the style that is on, or nothing. at: only for his own house
  const now = (at = 1) => { const k = S.use?.home; return at && D[k] && got(k) && S.homeSig === sig() && ATLAS.r['hw-' + k] ? k : ''; };
  function put(k) { S.use = { ...S.use, home: D[k] ? k : '' }; S.homeSig = sig(); save(); Home.kit.dirty(); }
  function unlock(room) {
    const k = FROM[room] || room; if (!D[k] || got(k) || !S.setup) return false; S.own = [...S.own, 'home-' + k]; save();
    // the card waits until he is out again: inside, a dog has something to say
    wait.push(k); return true;
  }
  const wait = []; function tell() { if (!wait.length || window.Lands?.at) return; const k = wait.shift(); note('dog', `New style: ${D[k].n}`, 'For the outside of your house. It is in the shop.', () => { Shop.at('home', 'look'); Home.things('shop'); }, null, { img: Home.tag('hi-' + k, {}, 1.2) }); }
  if (window.Lands) { Lands.on(k => { if (k) unlock(k); else setTimeout(tell, 900); }); setInterval(() => { try { tell(); } catch (e) { console.error(e); } }, 3000); }

  /* ---------- the shop ---------- */
  const tile = k => { const have = k === 'own' || got(k), on = (now() || 'own') === k, n = k === 'own' ? 'My own colours' : D[k].n; return `<button class="tile${on ? ' on' : ''}${have ? '' : ' shut'}" data-do="homelook:${k}" aria-label="${n}, ${on ? 'in use' : have ? 'yours' : `not yours yet. Go inside ${D[k].how}`}"><span class="p">${Home.tag('hi-' + k, {}, 1.4)}</span><span>${n}</span><em>${on ? 'In use' : have ? 'Yours' : 'Find it'}</em></button>`; };
  const shelf = () => { const have = K.filter(got); return `<p class="mut">Go inside a place on the map and you can style the outside of your house like it. You have ${have.length} of ${K.length}.</p><div class="tiles">${['own', ...have, ...K.filter(k => !got(k))].map(tile).join('')}</div>`; };
  const mine = () => { const have = K.filter(got); return have.length ? `<h3>House styles</h3><div class="tiles">${['own', ...have].map(tile).join('')}</div>` : ''; };
  Home.ACT.homelook = k => { const st = Home.kit.st; st.tr = st.said = null; if (k !== 'own' && !got(k)) st.said = `Go inside ${D[k].how} to get it`; else { put(k); st.said = k === 'own' ? 'Your house has its own colours again' : `Your house looks like ${D[k].how} now`; } render(); Home.kit.draw(); };
  return { D, K, pics, now, put, got, unlock, shelf, mine, sig };
})();
