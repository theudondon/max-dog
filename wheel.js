// Round 37. The colour wheel button, the handles that pull furniture bigger, and the picture that goes along with what you drag. The colours and sizes themselves are in craft.js.
const Wheel = window.Wheel = (() => {
  const K = Home.kit, { X, c } = K, C = Craft, ACT = Home.ACT, clamp = (v, a, b) => v < a ? a : v > b ? b : v, beep = (...q) => MiniGames.api.beep(...q), rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  let on = false, part = 0, wearing = null, dressAt = 0;

  /* ---------- the picture goes along ---------- */
  // p: where the thing is on the screen, x, y: the middle of what you see, w, h: half of it (all in squares of the picture). Near the middle nothing happens, the nearer the edge the faster it goes. Gives back how far the picture goes now, or nothing
  let vx = 0, vy = 0; const rest = () => { vx = vy = 0; }, how = n => { const v = Math.abs(n) - .22; return v <= 0 ? 0 : Math.sign(n) * Math.min(1.25, (v / .78) ** 1.35); };
  function follow(p, [x, y, w, h], dt) { const f = 1 - Math.exp(-Math.min(.05, dt) * 7), s = K.W * 1.15; vx += (how((p.x - x) / w) * s - vx) * f; vy += (how((p.y - y) / h) * s - vy) * f; if (Math.abs(vx) + Math.abs(vy) < 1.2) return null; const q = Math.min(.05, dt); return [vx * q, vy * q]; }
  // the same as steps on the ground
  const ground = ([a, b]) => { const x = a / c.m, z = b / c.m / c.k, cs = Math.cos(c.yaw), sn = Math.sin(c.yaw); return [x * cs - z * sn, x * sn + z * cs]; };
  // home.js: he stands somewhere, you carry a thing. Until it lies down again the picture stays with it. Gives back where to look
  let look = null; function home(g, finger, dt, out, again) {
    if (!g) { if (look) { look = null; rest(); } return null; } look ||= [c.x, c.z]; if (finger) { const p = K.E.at(g.tx, g.tz, c), V = K.V, d = p && follow(p, [K.W / 2, K.U + V * .47, K.W / 2 - 8, V * .29], dt); if (d) { const [a, b] = ground(d), L = World3.rooms, lim = out ? [-YARD.x, YARD.z1, YARD.x, YARD.z2] : [Math.min(...L.map(o => o.x1)), 20, Math.max(...L.map(o => o.x2)), Math.max(...L.map(o => o.z2))]; look = [clamp(c.x + a, lim[0], lim[2]), clamp(c.z + b, lim[1], lim[3])]; [c.x, c.z] = look; again(); } } else rest(); return look;
  }

  /* ---------- what has a colour ---------- */
  // for each thing: a list of parts { name, now, set }. now: [hue, light], own: it has a colour of its own already
  const slot = (kind, k) => C.back(C.lch(rgb((PAINT[kind][k] || Object.values(PAINT[kind])[0])[kind === 'rug' ? 1 : 2]))), kit = q => World3.kit.find(f => f.r === q.r && f.j === q.j);
  const own = (key, first, name = 'Colour') => ({ name, own: !!C.look(key).c, get now() { return C.look(key).c || first(); }, set(v) { const L = { ...S.look }, q = { ...L[key] }; if (v) q.c = v; else delete q.c; if (Object.keys(q).length) L[key] = q; else delete L[key]; S.look = L; K.dirty(); } });
  const house = f => { const L = World3.list(); f(L); S.house = L; Walk.sync(); K.dirty(); };
  const PICS = { bucket: 'bucket', bowl: 0, water: 0 };
  function parts(q) {
    if (!q) return []; if (q.t === 'rug') return [own(C.rugKey(), () => slot('rug', S.use.rug))];
    if (q.t === 'gear') { if (q.k === 'bed') return [own('sleep-' + S.use.sleep, () => slot('bed', S.use.bed))]; if (q.k === 'bowl' || q.k === 'water') return [own(q.k, () => slot('bowl', S.use.bowl))]; return [own(q.k, () => C.now(ATLAS.r['k-' + q.k] ? 'k-' + q.k : q.k))]; }
    if (q.t === 'furn') { const f = kit(q); if (!f) return []; const n = { bed: 'k-hbed-m', 'f-wardrobe': 'k-ward', 'f-kitchen': 'k-kitchen', 'f-fridge': 'k-fridge', 'f-books': 'k-books', 'f-desk': 'k-desk', 'f-tub': 'k-bath', 'f-loo': 'k-loo', 'f-sink': 'k-sink', 'f-towels': 'k-towels' }[f.n] || f.n; return [{ name: 'Colour', own: !!f.c, get now() { return kit(q)?.c || C.now(n); }, set(v) { const f = kit(q); if (!f) return; if (v) f.c = v; else delete f.c; S.house = World3.list(1); K.dirty(); } }]; }
    if (q.t === 'thing') { const id = q.id, k = 'yard-' + id, first = () => C.now(VOX.name(q.q) || q.q.k || q.q.n); if (!q.q?.own) return [own(k, first)]; const l = () => S.land.find(l => l[0] === id); return [{ name: 'Colour', own: !!l()?.[5]?.c, get now() { return l()?.[5]?.c || first(); }, set(v) { S.land = S.land.map(l => l[0] === id ? v ? [...l.slice(0, 4), l[4] || 0, { ...l[5], c: v }] : l.slice(0, 5) : l); K.dirty(); } }]; }
    if (q.t === 'fence') { const n = World3.pieces[q.keys[0]]; return n ? [own('fence-' + n, () => C.now({ wood: 'ft-wood', plank: 'fn-plank', hedge: 'fn-hedge', stone: 'fn-stone' }[n]))] : []; }
    if (q.t === 'room') { const i = q.i, r = () => World3.rooms[i] || {}; return [{ name: 'Walls', own: C.isX(r().c), get now() { return C.ofWall(r().c || S.use.wall); }, set(v) { const n = v ? C.wall(v) : ''; if (r().c && n) { r().c = n; K.dirty(); lazy = 1; } else house(L => { if (n) L[i].c = n; else delete L[i].c; }); } },
      { name: 'Floor', own: !!r().fc, get now() { return r().fc || C.now(World3.map.tex[World3.floorOf({ ...r(), fc: 0 })]); }, set(v) { if (r().fc && v) { r().fc = v; K.dirty(); lazy = 1; } else house(L => { if (v) L[i].fc = v; else delete L[i].fc; }); } }]; }
    if (q.t === 'out') return [own('out', () => S.paint?.out ? C.ofWall(S.paint.out) : [95, 90], 'Walls'), own('roof', () => C.back(C.lch(rgb({ red: '#c94f38', blue: '#4d759d', green: '#4a8a42', brown: '#8a5a35', grey: '#68727c', plum: '#7759a0', gold: '#e0a63a', pink: '#e08a9c' }[S.paint?.roof || 'red']))), 'Roof')];
    return [];
  }
  let lazy = 0; const has = q => q && q.t !== 'post' && (q.t !== 'swim' && q.t !== 'path') && parts(q).length > 0;
  // what the sliders work on: what you picked in Edit, or what he wears
  const list = () => wearing ? [own(wearing[0] + '-' + wearing[1], () => C.wearNow(...wearing))] : parts(Edit.sel), it = () => { const L = list(); return L[Math.min(part, L.length - 1)]; };

  /* ---------- the two sliders ---------- */
  const GREY = 24, toH = v => v < GREY ? -1 : Math.min(359, Math.round(v - GREY)), ofH = h => h < 0 ? GREY / 2 : h + GREY, steps = (n, f) => { const L = []; for (let i = 0; i < n; i++) L.push(`${f(i)} ${(i / n * 100).toFixed(2)}% ${((i + 1) / n * 100).toFixed(2)}%`); return `linear-gradient(90deg,${L.join()})`; };
  const bandH = () => steps(32, i => C.css(i < 2 ? [-1, 60] : [toH((i + .5) * 12), 60])), bandL = h => steps(16, i => C.css([h, (i + .5) * 100 / 16]));
  const bar = (k, v, max, bg, label) => `<label class="whs"><span>${label}</span><input type="range" min="0" max="${max}" step="1" value="${v}" data-wh="${k}" aria-label="${label}" style="background-image:${bg}"></label>`;
  function sliders() { const q = it(); if (!q) return ''; const [h, l] = q.now, L = list(); return `${L.length > 1 ? `<div class="seg">${L.map((p, i) => `<button data-do="wheel:part:${i}" aria-pressed="${i === Math.min(part, L.length - 1)}">${p.name}</button>`).join('')}</div>` : ''}${bar('h', ofH(h), 359 + GREY, bandH(), 'Colour')}${bar('l', l, 100, bandL(h), 'Light')}`; }
  const head = (name, back) => { const q = it(); return `<div class="eh"><div><b>${name}</b><p role="status">${!wearing && Edit.sel?.t === 'fence' ? 'All of this kind change with it' : q?.own ? 'Slide to change it' : 'Slide to change it. It is free'}</p></div>${q?.own ? '<button class="two" data-do="wheel:first" aria-label="Back to the first colour">Reset</button>' : ''}${back ? `<button class="two" data-do="${back}">Back</button>` : ''}</div>`; };
  const panel = (name, back = 'ed:wheel') => head(name, back) + sliders();
  // a finger anywhere on a slider takes it there at once
  let cur = null; const read = e => { const r = cur.getBoundingClientRect(), m = Number(cur.max); cur.value = clamp(Math.round((e.clientX - r.left - 15) / (r.width - 30) * m), 0, m); slid(cur); };
  function slid(e) { const q = it(); if (!q) return; const was = q.now, v = Number(e.value), n = e.dataset.wh === 'h' ? [toH(v), was[1]] : [was[0], v]; if (n.join() === was.join()) return; const first = !q.own; q.set(n); X.did?.('wheel'); if (e.dataset.wh === 'h') { const l = document.querySelector('[data-wh=l]'); if (l) l.style.backgroundImage = bandL(n[0]); } if (wearing) dressAt ||= performance.now() + 160; if (first) { const b = document.querySelector('.eh p'); b && b.closest('.eh').querySelector('[data-do="wheel:first"]') || later(); } }
  let need = 0; const later = () => { need = 1; }, done = () => { if (lazy) { lazy = 0; S.house = World3.list(1); } save(); if (wearing) { dressAt = 0; Home.suit(); draw(); } else if (need) Edit.show(); need = 0; };
  addEventListener('pointerdown', e => { const q = e.target.closest?.('[data-wh]'); if (!q || cur) return; e.preventDefault(); cur = q; cur.focus({ preventScroll: true }); try { q.setPointerCapture(e.pointerId); } catch {} read(e); }, true);
  addEventListener('pointermove', e => { if (cur) { e.preventDefault(); read(e); } }, { capture: true, passive: false }); for (const k of ['pointerup', 'pointercancel']) addEventListener(k, () => { if (cur) { cur = null; done(); } }, true);
  addEventListener('input', e => { if (!cur && e.target.dataset?.wh) slid(e.target); }, true); addEventListener('change', e => { if (!cur && e.target.dataset?.wh) done(); }, true);
  ACT.wheel = (k, a) => { if (k === 'part') { part = +a; beep(520, .04); } else if (k === 'first') { it()?.set(null); beep(420, .05); lazy = 0; save(); if (wearing) Home.suit(); } else if (k === 'wear') { wearing = [a, S.use[a]]; part = 0; beep(520, .05); } else if (k === 'shut') { wearing = null; beep(420, .05); } if (wearing || k === 'shut') return draw(); Edit.show(); };
  const toggle = v => { on = v ?? !on; part = 0; }, name_ = () => { const [k, n] = wearing, q = SHELF.find(s => s[0] === k)[2].find(s => s[0] === n); return q ? C.nameOf(k, q) : ''; };

  /* ---------- the colour of what he wears: under the shop ---------- */
  let box = null; function draw() { if (!box) { box = document.createElement('div'); box.id = 'wearw'; $('app').append(box); } const ok = wearing && S.tab === 'things' && S.use[wearing[0]] === wearing[1]; if (!ok) wearing = null; box.hidden = !ok; if (ok) { const a = $('app').getBoundingClientRect(), p = $('page').getBoundingClientRect(); box.style.bottom = $('app').classList.contains('solid') ? '' : Math.max(0, a.bottom - p.bottom) + 'px'; } if (ok) box.innerHTML = `<div class="paper">${panel(name_(), 'wheel:shut')}</div>`; }
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); if (wearing) { if (S.tab !== 'things' || S.use[wearing[0]] !== wearing[1]) draw(); else if (dressAt && performance.now() > dressAt) { dressAt = 0; Home.suit(); } } return b; }; }

  /* ---------- pulling a thing bigger ---------- */
  const keyOf = q => q.t === 'gear' ? q.k === 'bed' ? 'sleep-' + S.use.sleep : q.k : q.t === 'rug' ? C.rugKey() : q.t === 'furn' ? kit(q)?.n : null, turned = q => (q.t === 'gear' ? S.turn?.[q.k] || 0 : q.t === 'rug' ? K.rugAt()[2] : kit(q)?.t || 0) % 2, sizeNow = q => (q.t === 'furn' ? kit(q)?.s : C.look(keyOf(q)).s) || [0, 0];
  // the handles: left and right, and the one in front, so they never lie over each other. at: a place on the screen
  function hands(q, r, at) {
    if (!q || q.cost !== undefined) return []; const z = C.sizeOf(keyOf(q)); if (!z) return []; const t = turned(q), x = (r[0] + r[2]) / 2, y = (r[1] + r[3]) / 2, L = [], out = 15 / 3 / c.m;
    for (const i of [0, 1]) { if (z[i * 2] === z[i * 2 + 1]) continue; const v = i ^ t, P = [-1, 1].map(s => { const p = v ? [x, s < 0 ? r[1] - out : r[3] + out] : [s < 0 ? r[0] - out : r[2] + out, y]; return ['c', v ? `0,${s}` : `${s},0`, ...p, i ? 'Pull to make it deeper' : 'Pull to make it longer', at(...p)]; }), a = P[0][5], b = P[1][5]; if (Math.abs(a[1] - b[1]) > Math.abs(a[0] - b[0]) * 1.2) L.push(a[1] > b[1] ? P[0] : P[1]); else L.push(...P); }
    return L.map(p => p.slice(0, 5));
  }
  const pullable = q => !!q && ['gear', 'rug', 'furn'].includes(q.t) && !!C.sizeOf(keyOf(q));
  // one side goes with your finger, the other one stays. As far as there is room
  function pull(q, g, o, around) {
    const v = g.s[0] ? 0 : 1, sg = g.s[v], t = turned(q), i = v ^ t, key = keyOf(q), z = C.sizeOf(key), now = sizeNow(q), ST = C.STEP, at = v ? o.z : o.x; if (!g.pull) { const r = around(); g.pull = { off: at - (sg > 0 ? r[2 + v] : r[v]), fix: sg > 0 ? r[v] : r[2 + v], base: r[2 + v] - r[v] - now[i] * ST, side: (r[1 - v] + r[3 - v]) / 2 }; }
    const { off, fix, base, side } = g.pull, to = clamp(Math.round((sg * (at - off - fix) - base) / ST), z[i * 2], z[i * 2 + 1]), dir = Math.sign(now[i] - to); for (let n = to; n !== now[i]; n += dir) { const s = now.slice(); s[i] = n; const m = fix + sg * (base + n * ST) / 2, x = v ? side : m, y = v ? m : side; if (take(q, key, s, x, y)) return true; } return false;
  }
  const keep = (key, s) => { const L = { ...S.look }, q = { ...L[key] }; if (s && (s[0] || s[1])) q.s = s; else delete q.s; if (Object.keys(q).length) L[key] = q; else delete L[key]; S.look = L; };
  function take(q, key, s, x, z) {
    if (q.t === 'furn') { const f = kit(q), was = f.s, p = (f.s = s, World3.piece(f.n, 0, 0, f.t, { s })); if (!K.kitFits(f, x, z, p.a, p.b)) { f.s = was; if (!was) delete f.s; return false; } if (!s[0] && !s[1]) delete f.s; Object.assign(f, { x, z, a: p.a, b: p.b }); K.keepKit(f); const n = World3.kit.filter(o => o.n === f.n).sort((a, b) => Math.hypot(a.x - x, a.z - z) - Math.hypot(b.x - x, b.z - z))[0]; if (n) Object.assign(q, { r: n.r, j: n.j }); return true; }
    const was = S.look; keep(key, s); if (q.t === 'rug') { const n = K.rugAt()[2], p = K.rugPlace(x, z, n); if (!p || Math.hypot(p[0] - x, p[1] - z) > .6) { S.look = was; return false; } S.put = { ...S.put, rug: [x, z] }; K.dirty(); return true; }
    C.fit(0); const k = q.k, D = k === 'bed' ? [BEDS[S.use.sleep].a, BEDS[S.use.sleep].b] : GEAR[k], t = turned(q), Q = STAND[k], old = [Q[2], Q[3]]; Q[2] = D[t]; Q[3] = D[1 - t]; if (!K.fitsAt(k, x, z)) { [Q[2], Q[3]] = old; S.look = was; C.fit(0); return false; } S.put = { ...S.put, [k]: [x, z] }; if (GEAR[k]) [Q[0], Q[1]] = [x, z]; K.suit(); K.dirty(); return true;
  }

  // the picture on the button: a ring of colours
  const icon = (() => { const G = ['...rrro...', '..rrrooo..', '.pprrooyy.', 'pppp..yyyy', 'ppp....yyy', 'vvv....ggg', 'vvvv..gggg', '.vvbbttgg.', '..bbbttt..', '...bbtt...'], P = { r: '#e2574c', o: '#f0964a', y: '#ffd35c', g: '#7fc05a', t: '#4fb8a8', b: '#4d86c4', v: '#7f68c0', p: '#d876a8' }; let s = ''; G.forEach((l, y) => [...l].forEach((q, x) => { if (P[q]) s += `<path fill="${P[q]}" d="M${x} ${y}h1v1h-1z"/>`; })); return `<svg viewBox="0 0 10 10" width="33" height="33" shape-rendering="crispEdges">${s}</svg>`; })();
  { const b = document.querySelector('#held [data-do="put:ok"]'); if (b) b.insertAdjacentHTML('beforebegin', `<button data-do="put:wheel" class="b-wheel" aria-label="Change its colour">${icon}</button>`); }
  return { follow, rest, home, parts, has, panel, pullable, hands, pull, icon, toggle, wear: () => { wearing = null; draw(); }, get wearing() { return wearing; }, get on() { return on; }, set on(v) { on = v; } };
})();
