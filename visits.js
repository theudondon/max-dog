// Friends come to the house. Only animals he is friends with: the ones you gave a snack they like (S.adv.mates), and the dogs whose adventure you did (S.adv.pals).
// Now and then the doorbell rings and ONE of them comes in, says hello, plays in its own way, and goes home again. When you give a party (fun.js) they ALL come.
// Who lives in the water comes in a wooden tub on wheels.
// Your finger always wins: walk away with Max and the friend amuses itself.
// Saved: S.adv.calls = { n: { cow: 2 ... } how often, last: who, at: when }
const Visits = window.Visits = (() => {
  const K = Home.kit, { X, c, d, st } = K, ACT = Home.ACT, TAU = Math.PI * 2, r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.random() * L.length | 0], hyp = Math.hypot, sin = Math.sin, cos = Math.cos, cl = (v, a, b) => Math.max(a, Math.min(b, v)), A = () => S.adv || {}, N = () => esc(S.name), calm = () => K.calm.matches || S.calm === true;
  const to = (a, b) => Math.atan2(b.x - a.x, a.z - b.z), dist = (a, b) => hyp(a.x - b.x, a.z - b.z), see = () => c.yaw + 3.55, turn = (f, h, q) => { const g = h - f.h; f.h += Math.atan2(sin(g), cos(g)) * Math.min(1, q); }, beep = (...q) => S.tab === 'dog' && S.sound !== false && MiniGames.api.beep(...q), voice = f => window.Voice?.[f.o.voice || f.k]?.(.8);
  const DOOR = { x: 30, z: 17 }, YARD = { x: 30, z: -40 }, LEVEL = 13;

  /* ---------- who they are ---------- */
  // pre: their pictures. v: squares a second. step: how far for every picture of the walk. high: where the small pictures come. tub: they sit in the tub. up: how much of them looks out of the water. small: fits on his bed
  const KIND = {
    cow: { v: 44, step: 4.4, high: 44, wide: 32, herd: 1 }, sheep: { v: 48, step: 2.8, high: 33, wide: 26, herd: 1 }, goat: { v: 58, step: 3.9, high: 42, wide: 28, herd: 1, small: 1 },
    fox: { v: 78, step: 7, high: 30, wide: 26, small: 1 }, deer: { v: 64, step: 7, high: 48, wide: 30 }, otter: { v: 58, step: 6, high: 22, wide: 26, small: 1 }, duck: { v: 36, step: 4, high: 28, wide: 25, many: 'The ducks' },
    sunny: { pre: 'gold-', v: 84, step: 7, high: 40, wide: 28, dog: 1, small: 1, voice: 'woof' }, scout: { pre: 'bg-', v: 84, step: 7, high: 33, wide: 26, dog: 1, small: 1, voice: 'woof' }, captain: { pre: 'nf-', v: 76, step: 7, high: 40, wide: 32, dog: 1, voice: 'woof' }, frost: { pre: 'hk-', v: 88, step: 7, high: 38, wide: 28, dog: 1, small: 1, voice: 'woof' },
    poppy: { pre: 'po-', v: 84, step: 7, high: 42, wide: 28, dog: 1, small: 1, voice: 'woof' }, biscuit: { pre: 'cs-', v: 80, step: 6, high: 32, wide: 26, dog: 1, small: 1, voice: 'woof' }, noodle: { pre: 'ds-', v: 72, step: 5, high: 27, wide: 28, dog: 1, small: 1, voice: 'woof' }, hazel: { pre: 'bh-', v: 72, step: 7, high: 42, wide: 32, dog: 1, voice: 'woof' },
    penguin: { pre: 'vs-penguin-', v: 30, step: 5, high: 27, wide: 18, two: 1, one: 'The penguin' }, seal: { pre: 'vs-seal-', v: 34, step: 6, high: 21, wide: 26, two: 1 }, crab: { pre: 'vs-crab-', v: 38, step: 4, high: 19, wide: 30, two: 1 }, gull: { pre: 'vs-gull-', v: 92, step: 5, high: 30, wide: 28, fly: 28 }, turtle: { pre: 'vs-turtle-', v: 24, step: 6, high: 23, wide: 36, two: 1 },
    dolphin: { v: 46, high: 54, wide: 46, tub: 1, up: .62 }, orca: { v: 44, high: 56, wide: 46, tub: 1, up: .66 }, whale: { v: 40, high: 34, wide: 54, tub: 1, up: .76 }, nessie: { v: 44, high: 34, wide: 50, tub: 1, up: 1 }, fish: { v: 46, high: 32, wide: 46, tub: 1, up: 1, many: 'The fish' },
  };
  const name = k => { if (KIND[k]?.dog) return Wild.PALS[k].n; const w = KIND[k]?.one || KIND[k]?.many || Mates.WHO[k]?.[0] || 'the ' + k; return w[0].toUpperCase() + w.slice(1); }, are = k => KIND[k]?.many ? 'are' : 'is';
  const friends = () => Object.keys(KIND).filter(k => A().mates?.[k] || A().pals?.[k]);
  const born = (k, i = 0) => ({ k, o: KIND[k], name: name(k), i, x: YARD.x, z: YARD.z, h: Math.PI, a: Math.PI / 2, p: 'stand', y: 0, leg: 0, up: .3, in: 0, way: null, then: null, lie: 0, hop: 0 });

  /* ---------- their pictures ---------- */
  const views = ['front', 'front3', 'side', 'back3', 'back'], SAME = {};
  function pics() {
    const out = [], P = { ...SEAPICS.all(), ...SEAMOVES.all() }, list = q => { const o = new Array(q.w * q.h); for (let i = 0; i < o.length; i++) { const e = i * 4; o[i] = q.d[e + 3] > 127 ? (window.BAKED ? BAKED.ink(q.d[e], Math.min(253, q.d[e + 1]), q.d[e + 2]) : [q.d[e], Math.min(253, q.d[e + 1]), q.d[e + 2], 255]) : null; } return { w: q.w, h: q.h, d: o }; }, put = (n, q) => out.push([n, q.d.length === q.w * q.h ? q : list(q)]);
    // smaller, square for square: the colour that is most in every little block
    const less = (q0, f) => { const q = list(q0), w = Math.ceil(q.w / f), h = Math.ceil(q.h / f); return { w, h, d: Array.from({ length: w * h }, (_, i) => { const x0 = i % w * f, y0 = (i / w | 0) * f, m = new Map(); let n = 0, all = 0; for (let y = Math.floor(y0); y < y0 + f && y < q.h; y++) for (let x = Math.floor(x0); x < x0 + f && x < q.w; x++) { all++; const e = q.d[y * q.w + x]; if (!e) continue; n++; const k = e.join(); m.set(k, [(m.get(k)?.[0] || 0) + 1, e]); } return n * 2 >= all && n ? [...m.values()].sort((a, b) => b[0] - a[0])[0][1] : null; }) }; };
    const all = (n, q, front) => { put(n + '-side', q); if (front) put(n + '-front', front); else SAME[n] = 1; };
    all('vs-penguin-stand', P['penguin-side'], P['penguin-front']); all('vs-penguin-walk1', P['penguin-w1'], P['penguin-front']); all('vs-penguin-walk2', P['penguin-w2'], P['penguin-front2']); all('vs-penguin-slide', P['penguin-slide']); all('vs-penguin-bow', P['penguin-w2'], P['penguin-front2']);
    all('vs-seal-stand', P.seal); all('vs-seal-walk1', P.seal2); all('vs-seal-walk2', P.seal); all('vs-seal-up', P['seal-up']); all('vs-seal-clap', P['seal-clap']); all('vs-crab-stand', less(P.crab, 1.4)); all('vs-crab-walk1', less(P.crab, 1.4)); all('vs-crab-walk2', less(P.crab2, 1.4));
    all('vs-gull-stand', P.gull); ['up', 'mid', 'down'].forEach((q, i) => all('vs-gull-fly' + i, P['gull-' + q])); all('vs-turtle-stand', less(P.turtle, 1.5)); all('vs-turtle-walk1', less(P.turtle, 1.5)); all('vs-turtle-walk2', less(P.turtle2, 1.5));
    for (let i = 0; i < 4; i++) { all('vs-dolphin-' + i, P['dolphin-u' + i]); all('vs-orca-' + i, less(P['orca-u' + i], 1.36)); } all('vs-whale-0', less(P['whale-a0'], 3.2)); all('vs-nessie-0', P.nessie); for (const [i, q] of ['gold', 'blue', 'coral'].entries()) { all('vs-fish-' + i, P['fish-' + q]); all('vs-fishup-' + i, P[`fish-${q}-up`]); all('vs-fishdown-' + i, P[`fish-${q}-down`]); } for (let i = 1; i < 4; i++) put('vs-blow' + i, P['blow' + i]);
    // the goat is only on the planet, so its pictures come along for the house
    const H = Herd.pics(); for (const p of ['stand', 'walk1', 'walk2', 'walk3', 'walk4', 'eat1', 'eat2', 'sniff', 'hop', 'lie', 'sleep']) for (const v of views) { const n = `goat-${p}-${v}`, q = H[n]; if (q && !ATLAS.r[n]) { ATLAS.mid[n] = q.mid; put(n, list(q)); } }
    if (Make.sh) out.push(tub()); return out;
  }
  // the tub: planks, two golden bands, four wheels, and water in it. It is as wide as the door lets it be
  function tub() {
    const { sh, ramp, wood, gold } = Make, dark = ramp(['#3c2a22', '#5a4032', '#7a5a45', '#8f6d55']), C = s => { const n = parseInt(s.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255, 255]; }, round = (x, y, a, b) => (Math.abs(x) / a) ** 3 + (Math.abs(y) / b) ** 3;
    return sh('k-vtub', 46, 28, 17, (u, v, l) => {
      const x = u - 22.5, y = v - 13.5; if (l < 7) { const w = hyp(Math.abs(x) - 14, l - 3); if (Math.abs(y) > 9.5 && Math.abs(y) < 12.5 && w < 3.4) return w < 1.2 ? [gold, 2] : [dark, w > 2.4 ? 0 : 2]; } if (l < 3) return null;
      const s = .84 + .16 * (l - 3) / 13, a = 22.6 * s, b = 13.6 * s, e = round(x, y, a, b); if (e > 1) return null; if (round(x, y, a - 2.2, b - 2.2) > 1) return l === 6 || l === 13 ? [gold, 2] : [wood, l === 16 ? 3 : (Math.floor((Math.abs(y) > b * .72 ? u : v) / 4) & 1) + 1];
      return l < 4 ? [wood, 1] : l < LEVEL - 1 ? C('#6fb9d8') : l === LEVEL - 1 ? C((u * 3 + v * 5) % 23 < 2 ? '#e6f7fc' : (u + v * 2) % 13 < 3 ? '#a6dcef' : '#86cbe6') : null;
    });
  }
  // one picture for more sides: it still turns round when they look the other way
  let ready = false; function names() { if (ready || !K.E) return; ready = true; const R = ATLAS.r, M = ATLAS.mid; for (const n in R) if (n.startsWith('vs-') && n.endsWith('-side')) { const b = n.slice(0, -4); for (const v of views) if (!R[b + v]) { const q = v === 'back' && R[b + 'front'] ? b + 'front' : n; R[b + v] = [...R[n]]; if (q !== n) R[b + v] = [...R[n]]; if (M[n] !== undefined) M[b + v] = M[n]; } } for (const n of ['vs-penguin-stand', 'vs-penguin-walk1', 'vs-penguin-walk2', 'vs-penguin-bow']) R[n + '-front3'] = R[n + '-front']; }
  const ALT = { jump: ['jump', 'hop'], bow: ['bow', 'sniff'], sit: ['sit', 'lie'], sleep: ['sleep', 'lie', 'sit'], eat: ['eat', 'eat1', 'sniff'], eat2: ['eat2', 'stand'], clap: ['clap', 'up'], fly0: ['fly0', 'run1', 'stand'], fly1: ['fly1', 'stand'], fly2: ['fly2', 'run2', 'stand'] }, known = {};
  function pose(f) { const pre = f.o.pre || f.k + '-', key = pre + f.p; return known[key] ||= pre + ([f.p, ...(ALT[f.p] || [])].find(p => ATLAS.r[`${pre}${p}-side`]) || 'stand'); }
  // one friend in the picture. fun.js asks for it too
  function push(T, f, id) {
    if (f.gone_) return; names(); if (f.tubAt) return Visits.share.inPool(T, f, id); if (f.hold) { const w = f.o.tub ? 0 : 6 + f.o.wide * .24; T.push({ n: f.hold, x: f.x + sin(f.h) * w, z: f.z - cos(f.h) * w, y: (f.y || 0) + (f.o.tub ? 40 : f.o.high * .3), front: 5, id, shade: 0, solid: 1, star: 1 }); } const o = f.o, base = { h: f.h, x: f.x, z: f.z, id, solid: 1, star: 1, hot: 1 }; if (!o.tub) { const t = { ...base, n: pose(f), y: f.y || 0, shade: f.lie || f.y > 14 ? 0 : o.herd ? 12 : 9, front: f.lie ? 30 : 0 }; T.push(t); Visits.wear?.(T, f, t); if (f.k === 'duck') for (const a of f.kids || []) T.push({ ...base, n: 'dl-' + a.p, h: a.h, x: a.x, z: a.z, y: a.y || 0, shade: 6 }); return; }
    T.push({ n: 'k-vtub', k: 'k-vtub', a: f.a, x: f.x, z: f.z, y: 0, id, solid: 1, hot: 1, shade: 20 }); const bob = calm() ? 0 : sin(K.t * 3 + f.i) * .8, y = LEVEL + (f.y || 0), wob = { ...base, shade: 0, front: 1 };
    if (f.k === 'fish' || f.k === 'flyer') { const rx = cos(c.yaw), rz = sin(c.yaw); [0, 1, 2].forEach(i => { const u = f.leaps?.[i], w = (i - 1) * 11 + (u === undefined ? sin(K.t * (1 + i * .3) + i * 2) * 3 : cl(u, 0, 1) * 10 * (i & 1 ? -1 : 1)), h = u === undefined ? 0 : 4 * u * (1 - u) * 2.5; if (f.up < .2) return; T.push({ ...wob, id, n: `vs-${f.k}-${i}`, h: c.yaw + (i & 1 ? -1 : 1) * Math.PI / 2, x: f.x + rx * w, z: f.z + rz * w, y: y + h, grow: (u === undefined ? .55 : .7) + bob * .1 }); }); return; }
    const n = f.k === 'whale' || f.k === 'nessie' ? `vs-${f.k}-0` : `vs-${f.k}-${calm() ? 0 : (K.t * 3 + f.i | 0) % 4}`, H = ATLAS.r[n + '-side']?.[3] || 30, show = f.up * o.up * H + (f.y || 0) + bob; if (show > 2) { const t = { ...wob, n, y: LEVEL + Math.max(0, show - H), grow: Math.min(1, show / H) }; T.push(t); Visits.wear?.(T, f, t, LEVEL + show); }   // out of the water: first more of the body shows, only then it leaves the water
    if (f.spray) { const n = 1 + (K.t * 8 | 0) % 3; T.push({ ...wob, n: 'vs-blow' + n, h: undefined, x: f.x, z: f.z, y: y + (f.k === 'whale' ? 11 : 3) * Math.max(.2, f.up) + bob, front: 3 }); }
  }

  // a small picture of a friend, for the paper on the easel
  function small(T, f, p) { names(); const o = f.o, n = o.tub ? f.k === 'fish' || f.k === 'flyer' ? `vs-${f.k}-0` : `vs-${f.k}-0` : pose(f), H = ATLAS.r[n + '-side']?.[3] || 30; T.push({ n, h: c.yaw + Math.PI / 2 * 1.5, x: p.x, z: p.z, y: 17.5, big: Math.min(.5, 16 / H), front: 7, id: 0, shade: 0, solid: 1 }); }

  /* ---------- how they walk ---------- */
  const water = (f, n = 4, h = 4) => { for (let i = 0; i < n; i++) K.bit(i & 1 ? 'drip3' : 'drip2', f.x + r(-15, 15), LEVEL + h, f.z + r(0, 8), r(18, 42), .55); };
  const send = (f, p, then, sp) => { f.way = p.length ? p : K.roomWay({ x: f.x, z: Math.max(f.z, 16) }, p); f.then = then || null; f.sp = sp || f.o.v; f.lie = 0; if (!f.o.fly) f.y = 0; };
  function walk(f, dt) {
    kids(f, dt); if (!f.way) return;
    const o = f.o, p = f.way[0], dx = p.x - f.x, dz = p.z - f.z, l = hyp(dx, dz), s = Math.min(l, f.sp * dt); if (l > .4) { f.x += dx / l * s; f.z += dz / l * s; turn(f, Math.atan2(dx, -dz), dt * (o.tub ? 7 : 11)); }
    f.leg += s; const n = Math.floor(f.leg / (o.step || 5)); if (o.tub) { turnTub(f, f.h - Math.PI / 2, dt * 6); f.up += (.42 - f.up) * Math.min(1, dt * 4); if (f.k === 'whale' || f.k === 'nessie') f.up = Math.max(0, f.up - dt * 3); if (!calm() && Math.random() < dt * 6) water(f, 1); }
    else if (o.fly && !f.low) { f.y += (o.fly + sin(K.t * 3) * 3 - f.y) * Math.min(1, dt * 4); f.p = 'fly' + [0, 1, 2, 1][Math.floor(K.t * 8) & 3]; } else if (f.slide) f.p = 'slide'; else f.p = o.herd ? 'walk' + (1 + (n & 3)) : o.two || o.fly ? 'walk' + (1 + (n & 1)) : ['walk1', 'stand', 'walk2', 'stand'][n & 3];
    if (l - s < .6) { f.way.shift(); if (!f.way.length) { f.way = null; f.slide = 0; const g = f.then; f.then = null; if (!o.tub) f.p = 'stand'; g?.(); } }
  }
  // two ducklings run after their mother
  function kids(f, dt) { if (f.k !== 'duck' || !f.in) return; f.kids ||= [0, 1].map(i => ({ x: f.x, z: f.z, h: f.h, p: 'stand', leg: i * 3 })); let q = f; f.kids.forEach((a, i) => { const l = dist(a, q), m = i ? 15 : 22; if (l > m) { const s = Math.min(l - m, (30 + l) * dt * 1.6); a.leg += s; a.x += (q.x - a.x) / l * s; a.z += (q.z - a.z) / l * s; turn(a, to(a, q), dt * 9); a.p = Math.floor(a.leg / 3) & 1 ? 'walk1' : 'walk2'; } else a.p = 'stand'; a.y = f.y > 1 && !f.way ? f.y * .6 : 0; q = a; }); }
  const turnTub = (f, a, q) => { let g = a - f.a; g = Math.atan2(sin(g), cos(g)); if (Math.abs(g) > Math.PI / 2) g -= Math.sign(g) * Math.PI; f.a += g * Math.min(1, q); };
  // where they stand still: the tub turns its long side to you and they come up, the gull comes down
  function settle(f, dt) { const o = f.o; if (f.tubAt) return; kids(f, dt); if (o.tub) { turnTub(f, c.yaw, dt * 4); if (!f.dive) f.up += (1 - f.up) * Math.min(1, dt * 5); } else if (o.fly && !f.low && f.y > 0 && !f.act) { f.y = Math.max(0, f.y - dt * 46); f.p = f.y > 1 ? 'fly' + [0, 1, 2, 1][Math.floor(K.t * 9) & 3] : 'stand'; } }

  /* ---------- places in the house ---------- */
  const clear = (x, z, w) => { if (!K.roomFree(x, z) || g && taken(x, z, w)) return false; if (w < 30) return true; for (const a of [-1, 1]) if (!K.roomFree(x + a * (w / 2 - 6) * cos(c.yaw), z + a * (w / 2 - 6) * sin(c.yaw))) return false; return true; }, door_ = (x, z) => Math.abs(x - DOOR.x) < 24 && z < 44;
  // a place for every one of them. m: the middle they stand round, all: through the whole house. The big ones choose first. keep: places that are taken
  function places(F, m, all, keep = []) {
    const L = [], R = World3.rooms, own = R.findIndex(o => m.x > o.x1 && m.x < o.x2 && m.z > o.z1 && m.z < o.z2); R.forEach((o, i) => { for (let x = o.x1 + 12; x < o.x2 - 11; x += 7) for (let z = o.z1 + 16; z < o.z2 - 11; z += 7) if (K.roomFree(x, z) && !door_(x, z)) L.push({ x, z, i }); });
    const out = [], got = keep.map(q => ({ x: q.x, z: q.z, w: 26 })); let turn_ = 0;
    for (const f of [...F].sort((a, b) => b.o.wide - a.o.wide)) {
      const want = all ? (turn_++) % R.length : own; let best = null, cost = 1e9;
      for (const gap of [1, .8, .6, .35]) { for (const p of L) { const l = dist(p, m), e = Math.min(1e3, ...got.map(q => hyp(q.x - p.x, (q.z - p.z) * 1.5) / ((q.w + f.o.wide) / 2 + 3))); if (e < gap || !clear(p.x, p.z, f.o.wide)) continue; const q = (all ? r(0, 90) : Math.abs(l - 38)) + (p.i === want ? 0 : 400) - (f.o.wide > 40 ? 0 : (p.z - m.z) * .12); if (q < cost) { cost = q; best = p; } } if (best && (all || cost < 260 || gap < .9)) { if (K.roomWay(DOOR, best, 1)) break; L.splice(L.indexOf(best), 1); best = null; cost = 1e9; } }
      const q = best || K.near_(m.x + r(-50, 50), m.z + r(-20, 50)); got.push({ x: q.x, z: q.z, w: f.o.wide }); out[F.indexOf(f)] = { x: q.x, z: q.z, c: m };
    } return out;
  }
  // behind the table or the couch you would not see them
  const LOW = ['bowl', 'water', 'bucket', 'runway'], behind = p => Object.keys(STAND).some(k => { if (LOW.includes(k)) return false; const q = K.put_(k); return q && Math.abs(q[0] - p.x) < 30 && q[1] > p.z && q[1] - p.z < 46; });
  // beside Max, on the side where there is room
  function beside(f, gap = 17 + f.o.wide / 2) { const L = [[1, 0], [-1, 0], [.8, .8], [-.8, .8], [0, 1.2], [.8, -.7], [-.8, -.7]].map(([a, b]) => ({ x: d.x + (cos(c.yaw) * a - sin(c.yaw) * b) * gap, z: d.z + (sin(c.yaw) * a + cos(c.yaw) * b) * gap })), ok = L.filter(p => clear(p.x, p.z, f.o.wide) && !door_(p.x, p.z) && K.line(d, p) && !(!K.fly && dist(p, K.ball) < 12 + f.o.wide / 3)); const see_ = ok.filter(p => !behind(p)); if (see_.length) ok.splice(0, ok.length, ...see_); return (ok.length ? ok.slice(0, 2).sort((a, b) => dist(a, f) - dist(b, f))[0] : null) || K.near_(d.x + gap * cos(c.yaw), d.z + gap * sin(c.yaw) + 8); }
  const somewhere = (f, far = 40) => { const R = World3.rooms[K.now] || World3.rooms[0]; for (let i = 0; i < 40; i++) { const x = r(R.x1 + 14, R.x2 - 14), z = r(R.z1 + 18, R.z2 - 14); if (clear(x, z, f.o.wide) && !door_(x, z) && (i > 26 || !behind({ x, z })) && hyp(x - f.x, z - f.z) > far && K.roomWay(f, { x, z }, 1)) return { x, z }; } return K.near_(f.x, f.z); };

  /* ---------- one friend comes by ---------- */
  let g = null, life = null, todo = [], wait = 0, act = null, menu = 0, quiet = 0, next = 0, cam = 0;
  const more = [], asked = []; let side = null;   // more: the other guests, { g, life, todo, wait, act }. side: one of them, while it is its turn
  const turn1 = (o, f) => { const was = [g, life, todo, wait, act, cam, side], door = K.doorTo; ({ g, life, todo, wait, act } = o); side = o; try { return f(); } finally { Object.assign(o, { g, life, todo, wait, act }); [g, life, todo, wait, act, cam, side] = was; if (side !== o && !K.doorTo && door && more.some(q => q.g && (q.g.way && q.g.z < 40))) K.doorTo = 1; } };
  const all = () => [g, ...more.map(o => o.g)].filter(Boolean), taken = (x, z, w) => { const me = g; for (const o of [side ? lead_ : null, ...more.map(q => q.g)]) { if (!o || o === me || !o.in) continue; const p = o.way?.at(-1) || o; if (hyp(p.x - x, (p.z - z) * 1.4) < (w + o.o.wide) * .42) return true; } return false; }; let lead_ = null;
  const say = (L, stay) => Emo.say(g, [].concat(L), { high: g.o.high, stay }), says = (L, stay) => side ? 0 : Emo.say(d, [].concat(L), { high: 34, stay }), hearts = (f = g, n = 3) => { for (let i = 0; i < n; i++) K.later(i * 120, () => { K.bit('heartp', f.x + r(-9, 9), r(20, 32), f.z + 4, r(11, 17), 1.5); K.dirty(); }); };
  // Max joins in, unless you walk him or he is busy with something you asked for
  const max = () => { if (side) return false; if (K.busy === 'guest') return !K.way; if (K.busy || K.stick || K.out || K.way || K.held || K.fly || d.p === 'sleep' || K.t < rest_) return false; K.busy = 'guest'; return true; }, mine = () => !side && K.busy === 'guest'; let rest_ = 0;
  const M = (p, h, y = 0) => { if (!mine() || K.way) return; d.p = p; d.y = y; if (h !== undefined) d.h = h; }, look = () => M(d.p === 'sit' ? 'sit' : 'stand', to(d, g)), go = (p, sp) => { if (!mine()) return; K.go_([p], () => { d.p = 'stand'; }, sp); K.busy = 'guest'; };
  const arc = (u, h) => 4 * u * (1 - u) * h, hops = (n, h = 7, both) => [n * .4, u => { const w = u * n % 1, k = calm() ? 0 : arc(w, h); if (!g.o.tub) { g.y = k; g.p = k > 1.5 ? 'jump' : 'stand'; } else g.y = k * .2; if (both) { const v = calm() ? 0 : arc((w + .5) % 1, 5); M(v > 1.5 ? 'jump' : 'stand', to(d, g), v); } }], still = () => { g.y = 0; if (!g.o.tub) g.p = 'stand'; M('stand'); };

  // things to do together. Everybody has some of their own (OWN), the others are for all
  const DO = {
    *sniff() { if (!max()) return; if (dist(g, d) > 60) yield { to: beside(g) }; g.h = to(g, d); look(); yield .3; g.p = 'bow'; M('bow'); beep(420, .05, 'triangle', .03, 600); yield .7; still(); say('nose', 1); yield .6; M('bow'); yield .5; M('stand'); says('heart', 1); hearts(); yield 1; },
    *look() { const L = Object.keys(STAND).filter(k => !['bowl', 'water', 'bucket'].includes(k)), k = one(L); if (!k) return; const [x, z] = K.put_(k); yield { to: K.near_(x + r(-6, 6), z + 26) }; g.h = to(g, { x, z }); yield .5; say(['eyes'], 1.2); yield 1.2; g.h = see(); say(one([['house', 'heart'], ['happy'], ['star'], ['laugh']]), 1.4); voice(g); yield 1.5; },
    *hop() { if (!max()) return; if (dist(g, d) > 74) yield { to: beside(g) }; g.h = to(g, d); look(); say(one(['laugh', 'happy', 'ball'])); yield hops(5, 8, 1); still(); hearts(d, 2); yield .6; },
    // round the room, one after the other
    *chase() { if (!max() || g.o.tub || g.o.v < 40 || calm()) return yield* DO.hop(); say('laugh', 1); voice(g); yield .4; const R = [0, 1, 2].map(() => somewhere(g, 50)); for (const p of R) { const q = { x: g.x, z: g.z }; if (mine()) go(K.near_(q.x, q.z), 118); yield { to: p, v: 124 }; } still(); g.h = to(g, d); yield .3; if (max()) { look(); M('bow'); says('laugh', 1); } hearts(g, 3); yield 1; },
    *nap() { const p = K.onRug({ x: d.x, z: d.z }) || g.o.tub ? null : somewhere(g, 24); if (p) yield { to: p }; if (!g.o.herd && !['sunny', 'hazel'].includes(g.k)) { g.p = 'stand'; say('happy', 1.4); return yield 1.6; } g.h = see(); g.p = 'sit'; yield .9; g.p = 'sleep'; if (max()) M('sit', see()); for (let i = 0; i < 4; i++) { K.bit('z1', g.x - 5, 20, g.z + 2, 11, 1.3); yield 1.1; } g.p = 'stand'; yield .3; },
  };
  // the plant is good to eat too
  function* nibble() { if (!STAND.plant) return yield* DO.look(); const [x, z] = K.put_('plant'); yield { to: K.near_(x + 20, z + 12) }; g.h = to(g, { x, z }); for (let i = 0; i < 5; i++) { g.p = 'eat'; if (i & 1) K.bit('leafbit', x + r(-5, 9), r(20, 32), z + 6, -14, .9); window.Voice?.munch?.(.4); yield .3; g.p = 'eat2'; yield .26; } g.p = 'stand'; if (max()) { look(); says(['ask'], 1); } yield .7; say('laugh', 1.2); yield 1.2; }
  const wet = () => { if (!max()) return; for (let i = 0; i < 9; i++) K.later(i * 70, () => { if (!mine()) return; d.p = 'stand'; d.h = see() + (i & 1 ? .4 : -.4); K.bit('drip2', d.x + r(-14, 14), r(12, 26), d.z + 2, r(14, 34), .5); K.dirty(); }); }, splash = k => { window.Voice?.splash?.(k, .7); };
  const ball = () => { const b = K.ball; return b && !K.fly && World3.rooms.some(o => b.x > o.x1 && b.x < o.x2 && b.z > o.z1 && b.z < o.z2) ? b : null; };
  const OWN = {
    cow: [nibble, DO.nap], deer: [nibble, DO.look],
    sheep: [function* () { yield { to: somewhere(g, 24) }; g.h = see(); say('laugh', 1); for (let i = 0; i < 5; i++) { yield hops(1, 13); if (!calm()) for (let j = 0; j < 3; j++) K.bit('soap1', g.x + r(-10, 10), r(10, 20), g.z + 3, r(8, 20), .9); beep(300, .07, 'sine', .04, 640); } still(); if (max()) { look(); says('laugh', 1); } yield .9; }, DO.nap],
    // the goat has to stand on something
    goat: [function* () { const k = STAND.couch ? 'couch' : 'bed', q = k === 'couch' ? K.from_('couch', [0, 4]) : K.bed_(), top = k === 'couch' ? 12 : K.bedTop, a = k === 'couch' ? K.from_('couch', [0, 30]) : { x: q.x + 30, z: q.z + 22 }; if (k === 'bed' && dist(d, q) < 24) return yield* DO.hop(); yield { to: K.near_(a.x, a.z) }; const p = { x: g.x, z: g.z }; g.h = to(g, q); yield .35; const leap = (A_, B_, y0, y1) => [.5, u => { g.x = A_.x + (B_.x - A_.x) * u; g.z = A_.z + (B_.z - A_.z) * u; g.y = y0 + (y1 - y0) * u + arc(u, 14); g.p = 'jump'; g.lie = 1; }]; yield leap(p, q, 0, top); g.y = top; g.p = 'stand'; g.h = see(); voice(g); say(['star', 'laugh'], 2.2); if (max()) { look(); says('eyes', 1.4); } yield 3; yield leap(q, p, top, 0); g.lie = 0; still(); yield .4; }, nibble],
    // the fox jumps on the ball, and it rolls away
    fox: [function* () { const b = ball(); if (!b) return yield* DO.chase(); for (let i = 0; i < 2; i++) { yield { to: K.near_(b.x + 26, b.z + 6) }; g.h = to(g, b); g.p = 'bow'; say('ball', .8); yield .7; const x0 = g.x, z0 = g.z, x1 = b.x, z1 = b.z; yield [.42, u => { g.x = x0 + (x1 - x0) * u * .8; g.z = z0 + (z1 - z0) * u * .8; g.y = calm() ? 0 : arc(u, 15); g.p = 'jump'; }]; const n = somewhere({ ...g, o: { wide: 20 } }, 36), bx = b.x, bz = b.z; beep(260, .1, 'sine', .05, 520); g.y = 0; yield [.7, u => { const e = 1 - (1 - u) ** 2; b.x = bx + (n.x - bx) * e; b.z = bz + (n.z - bz) * e; b.y = calm() ? 0 : Math.abs(sin(u * 9)) * 7 * (1 - u); g.p = 'stand'; }]; b.y = 0; } say('laugh', 1); hearts(); yield .9; }, DO.chase],
    otter: [function* () { if (!max()) return yield* DO.look(); yield { to: beside(g, 34) }; say('laugh', .9); if (calm()) return; const a0 = Math.atan2(g.z - d.z, g.x - d.x), R_ = dist(g, d), x = d.x, z = d.z; yield [3.2, u => { const a = a0 + u * TAU * 2, p = { x: x + cos(a) * R_, z: z + sin(a) * R_ }; if (K.roomFree(p.x, p.z)) { g.h = a + Math.PI; g.x = p.x; g.z = p.z; } g.leg += 1; g.p = Math.floor(u * 26) & 1 ? 'walk1' : 'walk2'; look(); }]; still(); g.h = to(g, d); M('bow'); hearts(); yield .8; }, DO.chase],
    duck: [function* () { yield { to: beside(g) }; g.h = to(g, d); for (let i = 0; i < 3; i++) { voice(g); say(i & 1 ? 'note' : 'duckling', .5); yield hops(1, 4); if (max()) M(i & 1 ? 'stand' : 'bow', to(d, g)); yield .5; } still(); hearts(); yield .6; }, DO.look],
    sunny: [DO.chase, DO.nap], scout: [function* () { say(['nose', 'ask'], 1.4); for (let i = 0; i < 3; i++) { yield { to: somewhere(g, 30), v: 60 }; g.p = 'bow'; yield .5; } still(); voice(g); say(one(['bone', 'cone', 'shroom']), 1.2); yield 1.2; }, DO.chase], captain: [DO.chase, DO.hop], frost: [DO.chase, DO.hop],
    poppy: [DO.hop, DO.chase], biscuit: [DO.chase, DO.sniff], noodle: [DO.sniff, DO.look], hazel: [DO.nap, DO.sniff],
    // on his belly over the floor
    penguin: [function* () { for (let i = 0; i < 2; i++) { const p = somewhere(g, 60); g.h = to(g, p); say('laugh', .7); yield hops(1, 5); g.slide = calm() ? 0 : 1; voice(g); yield { to: p, v: 128 }; still(); yield .6; } if (max()) { look(); says('laugh', 1); yield hops(3, 5, 1); still(); } }, DO.look],
    // a ball on the nose
    seal: [function* () { const b = ball(); g.h = c.yaw + Math.PI / 2 * (d.x > g.x ? 1 : -1); if (b && !calm()) { yield { to: K.near_(b.x + 18, b.z) }; const s = 1; g.h = c.yaw + s * Math.PI / 2; const home = { x: b.x, z: b.z }; yield [4, u => { const e = Math.min(1, u * 8, (1 - u) * 8); g.p = 'up'; b.x = home.x + (g.x + cos(c.yaw) * 11 * s - home.x) * e; b.z = home.z + (g.z + sin(c.yaw) * 11 * s + 2 - home.z) * e; b.y = e * (15 + Math.abs(sin(u * 16)) * 7); if (Math.floor(u * 5) > (g.n_ ?? -1)) { g.n_ = Math.floor(u * 5); beep(440 + g.n_ * 60, .06, 'sine', .04, 700); } if (max()) look(); }]; g.n_ = -1; Object.assign(b, home, { y: 0 }); } for (let i = 0; i < 6; i++) { g.p = i & 1 ? 'clap' : 'up'; if (i & 1) window.Voice?.clap?.(.7); yield .16; } voice(g); hearts(); g.p = 'stand'; yield .8; }],
    // sideways, with its claws up. Max does not trust it
    crab: [function* () { yield { to: beside(g, 24) }; for (let i = 0; i < 3; i++) { voice(g); yield hops(1, 4); if (max()) { M('jump', to(d, g), calm() ? 0 : 4); yield .16; M('stand'); } yield .25; } if (max()) says('scared', 1); yield .6; say('laugh', 1); yield .8; if (max()) says('laugh', 1); hearts(); yield .8; }, DO.look],
    // up to the ceiling and round
    gull: [function* () { if (calm()) return yield* DO.look(); const R = World3.rooms[K.now] || World3.rooms[0], x0 = g.x, z0 = g.z, cx = (R.x1 + R.x2) / 2, cz = (R.z1 + R.z2) / 2 - 6, rx = Math.min(56, (R.x2 - R.x1) / 2 - 22), rz = Math.min(42, (R.z2 - R.z1) / 2 - 26); voice(g); const a0 = Math.atan2(z0 - cz, x0 - cx); yield [6, u => { const e = cl(Math.min(u * 5, (1 - u) * 5), 0, 1), a = a0 + u * TAU * 2; g.act = 1; g.h = a + Math.PI; g.x = x0 + (cx + cos(a) * rx - x0) * e; g.z = z0 + (cz + sin(a) * rz - z0) * e; g.y = 40 * e + sin(u * 30) * 2; g.p = g.y > 2 ? 'fly' + [0, 1, 2, 1][Math.floor(K.t * 8) & 3] : 'stand'; if (max()) M('stand', to(d, g)); }]; g.act = 0; g.x = x0; g.z = z0; still(); say('laugh', 1); hearts(); yield 1; }, DO.look],
    turtle: [function* () { say('zz', 1.6); yield 2; say('sun', 1); if (max()) { look(); M('sit'); } yield 1.2; yield { to: beside(g, 24) }; hearts(); yield 1; }],
    dolphin: [function* () { voice(g); yield hops(3, 10); splash('m'); water(g, 12, 10); wet(); yield .9; window.Voice?.laugh?.(.7); say('laugh', 1.2); if (max()) { look(); says('laugh', 1); } yield 1.2; }, peekaboo],
    orca: [peekaboo, function* () { voice(g); yield hops(2, 13); splash('l'); water(g, 18, 14); wet(); yield 1; say('happy', 1.2); hearts(d, 3); yield 1; }],
    // it rains in the house
    whale: [function* () { window.Voice?.blow?.(.7); g.spray = 1; if (max()) M('stand', to(d, g)); for (let i = 0; i < 10; i++) { if (!calm()) for (let j = 0; j < 3; j++) K.bit('pour-w', g.x + r(-46, 46), r(50, 62), g.z + r(-6, 24), -r(8, 20), 1.1); yield .2; } g.spray = 0; wet(); yield .8; voice(g); say('laugh', 1.2); hearts(d, 4); yield 1.6; }, peekaboo],
    nessie: [peekaboo, function* () { say('tam', 2); voice(g); yield 1.4; if (max()) { look(); says('heart', 1.2); } hearts(); yield 1.2; }],
    fish: [function* () { for (let n = 0; n < 2; n++) { const L = [0, 1, 2]; yield [1.9, u => { g.leaps = calm() ? {} : Object.fromEntries(L.map(i => [i, (u * 1.9 - i * .42) / .8]).filter(([, w]) => w > 0 && w < 1)); for (const i of L) { const w = (u * 1.9 - i * .42) / .8; if (w > 0 && g['l' + i] !== n) { g['l' + i] = n; window.Voice?.fish?.(.8); water(g, 3, 5); } } }]; g.leaps = null; if (max()) M(n ? 'jump' : 'bow', to(d, g), n && !calm() ? 4 : 0); yield .4; M('stand'); } hearts(); yield .7; }],
  };
  function* peekaboo() { for (let i = 0; i < 2; i++) { g.dive = 1; const u0 = g.up; splash('s'); water(g, 5); yield [.4, u => { g.up = u0 * (1 - u); }]; if (max()) { M('bow', to(d, g)); says('ask', .9); } yield 1.1; voice(g); water(g, 8, 8); splash('m'); yield [.22, u => { g.up = u; }]; g.dive = 0; if (max()) M('jump', to(d, g), calm() ? 0 : 5); yield .25; M('stand'); say('laugh', .9); yield .7; } if (max()) says('laugh', 1); hearts(); yield .8; }

  // the whole visit
  function* call() {
    if (!calm()) { yield .7; } K.doorTo = 1; g.in = 1; cam = side ? 0 : 1; yield { way: [DOOR] }; K.doorTo = 0; for (let i = 0; i < 50 && mine() && K.way; i++) yield .1; yield { to: beside(g) }; if (!g.o.tub) g.p = 'stand'; g.h = to(g, d); voice(g); max(); look(); cam = 0; yield .35; yield* DO.sniff();
    const own = [...(OWN[g.k] || [])]; todo = [own.shift(), () => Visits.share.ask(0), one([DO.hop, DO.chase]), () => Visits.share.ask(1), own.shift() || DO.look, () => Visits.share.ask(2), one([DO.look, DO.hop, DO.nap])]; Visits.share.first?.(g, todo); yield* rest_of();
  }
  // what is still to come of the visit. With Max busy at something in the house the friend goes and does it with him, and then goes on here (share.js)
  function* rest_of() { if (g.tubAt) yield* Visits.share.swim(); while (todo.length || g.till > K.t && !g.off) { if (!todo.length) todo = Visits.share.again(g, DO, OWN[g.k]); if (g.off) break; const f = todo.shift(); if (f) yield* f(); if (!g.o.tub && !g.o.fly) g.y = 0; if (g.off) break; g.h = to(g, d); yield r(.8, 1.8); } yield* leave_(); }
  function together() {
    const q = Visits.share?.now(); if (!q || !g.in || g.off || q.ref === g.ref || cam) return; g.ref = q.ref; g.with = q; const b = K.ball; if (b && b.y && !K.fly && K.busy !== 'play') { b.y = 0; Object.assign(b, K.near_(b.x, b.z)); } Visits.share.drop(g); g.way = act = null; wait = 0; if (!g.o.tub) g.p = 'stand';
    const slow = side ? .15 + more.indexOf(side) * .35 : .25; life = (function* () { yield slow; yield* Visits.share.join(q); g.with = null; Visits.share.drop(g); if (g.off) return yield* leave_(); if (dist(g, d) < 13 + g.o.wide / 3) yield { to: beside(g) }; g.h = to(g, d); yield r(.6, 1.2); yield* rest_of(); })();
  }
  function* leave_() { g.off = 2; if (g.tubAt) yield* Visits.share.back(); g.y = g.o.fly ? g.y : 0; if (max()) look(); say(['paw', 'heart'], 1.6); voice(g); K.say(more.length ? `Bye, ${g.name.replace(/^The /, 'the ')}!` : `Bye! Come again soon`, 2400); yield 1.3; K.doorTo = 1; if (mine() && dist(d, g) < 130) { M('stand', to(d, DOOR)); } yield { to: DOOR }; yield { way: [YARD] }; K.doorTo = 0; g.in = 0; }
  const bell = () => { beep(660, .16); setTimeout(() => beep(520, .24), 180); };
  function start(k) {
    if (g || !KIND[k]) return false; g = born(k); life = call(); wait = 0; act = null; menu = 0; quiet = back = 0; next = r(100, 170); K.stop(); d.p = 'stand'; K.busy = 'guest'; const q = A().calls || { n: {} }; S.adv.calls = { n: { ...q.n, [k]: (q.n[k] || 0) + 1 }, last: k, at: Date.now() }; save(); bell(); const meet = K.near_(-4, 66); if (dist(d, meet) > 46 || behind(d)) go(meet, 112); K.later(600, () => { if (g && !K.stick && !K.way) { d.h = to(d, DOOR); K.dirty(); } }); K.say(`The doorbell! ${g.name} ${are(k)} here`, 3200); return true;
  }
  // you asked this one to come (level.js). It waits until you are at home and he is awake
  const HERE = 4; function invite(k) {
    if (!KIND[k]) return false; const w = name(k); if (all().some(o => o.k === k)) { goto_(); K.say(`${w} ${are(k)} here already`, 2600); return true; } if (all().length + asked.length >= HERE) { goto_(); K.say('The house is full. Say goodbye to a friend first', 3600); return false; }
    if (!asked.some(q => q.k === k)) asked.push({ k, till: Date.now() + 9e5 }); goto_(); if (K.asleep()) K.say(`${w} will come when ${N()} is awake`, 3600); return true;
  }
  function goto_() { window.Fun?.party && 0; if (S.tab !== 'dog') go_('dog'); Quest.menu = null; st.open = false; st.words = null; if (K.gl.on || X.map) X.goHome?.(); else if (K.out) ACT.in(); K.draw(); } const go_ = t => window.go(t);
  function come() {
    if (!asked.length) return; while (asked.length && asked[0].till < Date.now()) asked.shift(); const q = asked[0]; if (!q || !here() || S.tab !== 'dog' || Tour_() || K.asleep() || window.Fun?.on || K.t < come.at) return; if (!g && (K.busy && K.busy !== 'guest' || K.held)) return; if (g && (cam || !g.in)) return;
    asked.shift(); come.at = K.t + 2.6; const k = q.k; if (!g) { start(k); if (g) { g.till = K.t + 300; } return; }
    const f = born(k, more.length + 1), o = { g: f, life: null, todo: [], wait: 0, act: null }; f.till = K.t + 300; more.push(o); turn1(o, () => { life = call(); }); const c_ = A().calls || { n: {} }; S.adv.calls = { n: { ...c_.n, [k]: (c_.n[k] || 0) + 1 }, last: k, at: Date.now() }; save(); bell(); K.say(`The doorbell! ${f.name} ${are(k)} here`, 3000);
  } come.at = 0;
  // the others: each its own turn. When the first one goes home, the next one is the first
  function others(dt) {
    lead_ = g; for (const o of [...more]) { turn1(o, () => { if (K.asleep()) g.off ||= 1; together(); step(dt); }); if (!o.g) more.splice(more.indexOf(o), 1); } if (!g) next1();
  }
  function next1() { const o = more.find(q => q.g?.in) || more[0]; if (!o) return; more.splice(more.indexOf(o), 1); ({ g, life, todo, wait, act } = o); lead_ = g; }
  // you tap one of them: now that one plays with Max
  function first(o) { if (!g || cam || !o.g.in || o.g.off) return; const was = { g, life, todo, wait, act }; ({ g, life, todo, wait, act } = o); Object.assign(o, was); lead_ = g; }
  function overAll() { for (const o of more.splice(0)) if (o.g) { Emo.hush(o.g); } if (g) Emo.hush(g); over(); }
  function over() { if (!g) return; if (side) { Visits.share?.drop(g); Emo.hush(g); g = life = act = null; return; } Visits.share?.drop(g); Emo.hush(g); const b = ball(); if (b && b.y && !K.fly) { b.y = 0; Object.assign(b, K.near_(b.x, b.z)); } g = life = act = null; cam = 0; if (mine()) { K.stop(); d.p = 'sit'; } if (K.doorTo && !K.busy) K.doorTo = 0; K.draw(); }

  /* ---------- when ---------- */
  const home = () => S.setup && S.adv && K.place === 'home' && !carer() && !(S.away && parent()) && !X.map && !K.gl.on && !window.Walk?.on && !window.Walk?.room && !window.Edit?.on && !X.wall, here = () => home() && !K.out && K.mode === 'room';
  const calmNow = () => here() && S.tab === 'dog' && !Tour_() && !K.busy && !K.way && !K.stick && !K.held && !K.fly && d.p !== 'sleep' && !K.asleep() && !K.night() && !st.open && !st.words && st.step === 'free' && !K.jobs().some(q => q.emg) && !Fun.on && !document.getElementById('app').classList.contains('first') && document.getElementById('note').hidden;
  // who comes: first somebody who has never been here, then the one who was here longest ago
  function who() { const L = friends(), q = A().calls?.n || {}, last = A().calls?.last; if (!L.length) return null; const least = Math.min(...L.map(k => q[k] || 0)), P = L.filter(k => (q[k] || 0) === least && (L.length < 2 || k !== last)); return one(P.length ? P : L.filter(k => k !== last).length ? L.filter(k => k !== last) : L); }
  let feast = 0, left = 0, back = 0;   // feast: after a party nobody comes for a while. left: when he went out, back: he has just come home and somebody was waiting for that
  function due(dt) {
    if (asked.length) return;    if (window.Fun?.party) { quiet = back = 0; feast = Date.now(); return; } if (K.out || K.place !== 'home') { left ||= Date.now(); return; } if (!here() || S.tab !== 'dog') return; if (left) { back = Date.now() - left > 15000 && Math.random() < .75 ? K.t + 4 : 0; left = 0; } quiet += dt; const q = A().calls, L = friends(); if (!L.length) return; const fresh = L.some(k => !q?.n?.[k]), ago = q || feast ? (Date.now() - Math.max(q?.at || 0, feast)) / 1000 : 1e9, need = fresh ? q ? 30 : 12 : next || (next = r(20, 45)); if ((quiet > need || back && K.t > back) && (ago > (fresh ? 60 : 150) || ago < 0) && calmNow()) start(who());
  }
  function tick(dt) {
    if (window.Edit?.on || window.Walk?.on || window.Walk?.room) { if (g) overAll(); return false; } come(); if (!g) { due(dt); return false; } if (!home() && !K.out) { overAll(); return false; } if (K.stick) rest_ = K.t + 2.5;
    if (K.asleep()) g.off ||= 1; if (K.out) { g.gone = (g.gone || 0) + dt; if (g.gone > 25) { overAll(); return false; } if (g.gone > .5) return true; } else g.gone = 0;
    if (menu && K.t > menu) { menu = 0; K.draw(); } K.step = dt * 60; lead_ = g; together(); step(dt); others(dt); if (!g) return true; if (mine() && !K.way && d.p === 'stand' && Math.random() < dt * 1.2 && !act) d.h += r(-.1, .1); return true;
  }
  function step(dt) {
    if (g.way) { if (calm()) { const p = g.way.at(-1); g.x = p.x; g.z = p.z; g.way = [p]; } walk(g, dt); return; } if (!g.off || g.off === 1) settle(g, dt); else if (g.o.tub) settle(g, dt);
    if (act) { act.t += dt; if (act.live) { if (act.live(act.t) !== false && g.off !== 1) return; act = null; } else { const u = Math.min(1, act.t / act.l); act.f(u); if (u < 1) return; act = null; } } if ((wait -= dt) > 0) return; wait = 0; if (g.off === 1) { life = leave_(); g.lie = 0; g.with = null; Visits.share?.drop(g); if (g.y > 4 && !g.o.fly) { const p = K.near_(g.x, g.z + 18); g.x = p.x; g.z = p.z; } g.y = 0; g.spray = 0; g.dive = 0; g.leaps = null; }
    const q = life.next(); if (!g) return; if (q.done) return over(); const v = q.value; if (typeof v === 'number') wait = v; else if (Array.isArray(v)) act = { t: 0, l: v[0], f: v[1] }; else if (v?.live) act = { t: 0, live: v.live }; else if (v?.way) { g.way = v.way.slice(); g.sp = v.v || g.o.v; } else if (v?.to) { g.y = g.o.fly ? g.y : 0; send(g, v.to, null, v.v); if (!g.off && dist(v.to, d) > 78 && max()) { const l = dist(v.to, d), m = 44 / l, L = [[(d.x - v.to.x) * m, (d.z - v.to.z) * m + 4], [-40, 22], [40, 22], [0, 40]].map(([x, z]) => K.near_(v.to.x + x, v.to.z + z)); go(L.find(p => !behind(p) && dist(p, v.to) > 24) || L[0], 88); } }
  }

  /* ---------- in the picture ---------- */
  const ID = 1000, shown = () => g && g.in && S.setup && (!K.out || Home.door[2] > .05 && !K.gl.on);
  { const was = X.tick; X.tick = dt => { const b = was?.(dt); return tick(dt) || b; }; }
  { const was = X.things; X.things = T => { was?.(T); if (shown()) push(T, g, ID); if (S.setup && (!K.out || Home.door[2] > .05 && !K.gl.on)) more.forEach((o, i) => { if (o.g?.in) push(T, o.g, ID + 100 + i); }); }; }
  // while somebody comes in, you see them both
  { const was = X.cam; X.cam = w => { const q = was?.(w); if (q || !g || !(cam || g.in && !g.off) || !mine() && !g.with || K.out || S.tab !== 'dog' || K.zoom < .5) return q; return { x: d.x + cl((g.x - d.x) / 2, -42, 42), z: d.z + cl((Math.max(14, g.z) - d.z) / 2, -50, 50) }; }; }
  { const was = X.quiet; X.quiet = () => !!was?.() || !!g; }
  { const was = X.talk; X.talk = b => { const w = was?.(b); if (w !== undefined || !g || !menu || K.out || b || st.words || st.open || g.off) return w; return { w: `${g.name} ${are(g.k)} visiting`, L: g.in && !g.with ? [['Play together', 'guestplay'], ['Say goodbye', 'guestbye']] : [['Say goodbye', 'guestbye']], x: 'guestoff' }; }; }
  { const was = X.tap; X.tap = (i, p) => { const o_ = more[i - ID - 100]; if (o_?.g) { first(o_); i = ID; } if (i !== ID || !g) return was?.(i, p); if (g.off) return true; voice(g); hearts(); if (!act && !g.way) { act = null; const y0 = g.o.fly ? g.y : 0; act = { t: 0, l: .45, f: u => { if (g) g.y = y0 + (calm() ? 0 : arc(u, 6)); } }; } menu = K.t + 7; K.draw(); return true; }; }
  // the next thing the two of them do, now
  ACT.guestplay = () => { menu = 0; if (g && g.in && !g.off && !g.with) { Visits.share.drop(g); g.way = act = null; wait = 0; if (!g.o.tub) g.p = 'stand'; life = (function* () { if (g.tubAt) yield* Visits.share.back(); yield* Visits.share.ask(1); yield* rest_of(); })(); } K.draw(); };
  ACT.guestbye = () => { menu = 0; if (g && !g.off) { g.off = 1; act = null; wait = 0; if (g.in && g.way && g.z > 16) g.way = null; } K.draw(); }; ACT.guestoff = () => { menu = 0; K.draw(); };
  return { friends, born, pose, push, walk, send, settle, places, voice, water, name, are, pics, start, who, KIND, DOOR, YARD, bell,
    // the party takes over whoever is already here
    hand: () => { for (const o of more.splice(0)) { Visits.share?.drop(o.g); Emo.hush(o.g); } asked.length = 0; const f = g; if (g) { Visits.share?.drop(g); Emo.hush(g); g = life = act = null; cam = 0; } return f; }, stop: overAll, quit: overAll, invite, all, as: (f, h) => turn1({ g: f, life: null, todo: [], wait: 0, act: null }, h), get side() { return side; }, get asked() { return asked.map(q => q.k); }, small, hands: { max, mine, M, look, go, say, says, hearts, beside, somewhere, clear, behind, arc, splash, water, to, dist, calm, voice }, get on() { return !!g; }, get guest() { return g; }, get quiet() { return quiet; }, set quiet(v) { quiet = v; } };
})();
