// Round 32. How his legs go, and what Max does when you stop: tricks he has learned, and small scenes that fit where he is.
// The scenes are the ones of the planet (globe/src/acts.js), so he is the same dog close up and far out. Everything is counted in squares of his own picture (he is 28 high): x right on the screen, y up from his feet.
// While a scene plays he is drawn from X.acting (home.js, paint) and stays where he is. The first move of your thumb stops it all at once.
const Acts = window.Acts = (() => {
  const K = Home.kit, { X, c, d, st } = K;
  const r = (a, b) => a + Math.random() * (b - a), one = L => L[Math.floor(Math.random() * L.length)], cl = (v, a, b) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t;

  // ---- small pictures. Every letter is a colour
  const C = { w: '#ffffff', s: '#dff1fb', c: '#a9d8ee', b: '#5ba5ca', r: '#ef5a63', p: '#ff9aa2', y: '#ffd35a', o: '#f08a3c', k: '#26313a', n: '#8d5a34', t: '#d9a566', l: '#e8cf9a', g: '#6fae3c', d: '#3f7a30', v: '#9a7be0', e: '#6d757c', u: '#fff3c9' };
  const P = {
    heart: ['.r.r.', 'rprrr', 'rrrrr', '.rrr.', '..r..'], note: ['.vvv', '.v.v', 'vv.v', 'vvvv', '..vv'], z: ['vvvv', '..v.', '.v..', 'vvvv'], z2: ['vvv', '.v.', 'vvv'], drop: ['.c.', 'ccc', 'cbc', '.b.'], tear: ['c', 'b'],
    flake: ['.w.', 'www', '.w.'], dot: ['ws', 'sc'], puff: ['.ss.', 'ssss', '.ss.'], puff2: ['ss', 'ss'], leaf: ['.gg', 'ggd', 'gd.'], leaf2: ['.oo', 'ooy', 'oy.'], petal: ['pp', '.p'], star: ['..y..', '.yyy.', 'yyyyy', '.yyy.', '.y.y.'], spark: ['y'], bang: ['rr', 'rr', 'rr', '..', 'rr'], ask: ['.vv.', 'v..v', '..v.', '....', '..v.'],
    fly1: ['oo.oo', 'oyoyo', '.oko.', 'oo.oo'], fly2: ['.o.o.', '.oyo.', '..k..', '.o.o.'], bee1: ['ss..', 'ykyk', 'ykyk'], bee2: ['.ss.', 'ykyk', 'ykyk'], treat: ['.nnnn.', 'nttttn', 'ntnttn', '.nnnn.'], bone: ['ww...ww', 'wwwwwww', 'ww...ww'], nut: ['.nn.', 'nttn', 'nnnn', '.nn.'], acorn: ['nnn', 'ttt', '.t.'], crab1: ['r.....r', 'rr...rr', '.rkrkr.', '.rrrrr.', 'r.r.r.r'], crab2: ['.r...r.', 'rr...rr', '.rkrkr.', '.rrrrr.', '.r.r.r.'], shell: ['.ppp.', 'pwpwp', 'pwpwp', '.ppp.'], glow: ['.y.', 'yuy', '.y.'], bub: ['.cc.', 'c..c', 'c..c', '.cc.'], bub2: ['cc', 'cc'], hill1: ['..tt..', '.tttt.', 'tttttt'], sock: ['rrr', 'www', 'rrr', 'wwww', 'rrrr'], grain: ['l'], blade: ['g'], clod: ['nn', 'nn'], wind: ['wwwwww']
  };

  // ---- his legs. q: how fast he goes, in squares a second. Steps follow the ground he covers: slow = small steps, fast = longer and quicker ones, then he runs
  const STEP = 13;
  function gait(dog, q, dt, wet) {
    const was = dog.gait; dog.gait = wet ? 'swim' : q > (was === 'run' ? 170 : 215) ? 'run' : q > (was === 'trot' ? 62 : 78) ? 'trot' : 'walk';
    const pace = wet ? cl(q / 16, 3, 6) : dog.gait === 'run' ? cl(9 + (q - 170) / 160, 9, 13) : dog.gait === 'trot' ? mix(5.4, 8.6, cl((q - 62) / 150, 0, 1)) : cl(q / STEP, 1.7, 6);   // steps a second
    dog.leg += dt * pace; dog.ran = dog.gait === 'run' ? (dog.ran || 0) + dt : Math.max(0, (dog.ran || 0) - dt * .3); }
  // which picture, and how high he is off the ground
  const RUN = [['run1', 4], ['walk1', 1], ['run2', 3], ['walk2', 0]], HOP = [['walk1', 0], ['walk1', 3], ['walk2', 0], ['walk2', 3]], GO = [['walk1', 0], ['stand', 1], ['walk2', 0], ['stand', 1]];
  const legs = (dog, view, has) => dog.gait === 'swim' ? ['walk' + (1 + (dog.leg | 0) % 2), 0] : dog.gait === 'run' ? (view === 'front' || view === 'back' || !has('run1') ? HOP : RUN)[(dog.leg | 0) % 4] : GO[(dog.leg * 2 | 0) % 4];

  // ---- the eight ways he can look: 0 to you, 2 left, 4 away from you, 6 right
  const VIEW = ['front', 'front3', 'side', 'back3', 'back', 'back3', 'side', 'front3'];

  function actor(env) {
    // a: what is drawn. pose + h (which way) + x, y (moved) + hide. env: has(pose), tops(key), tricks(), where(), near(), go(), calm
    const a = { on: false, name: '', pose: 'sit', h: 0, x: 0, y: 0, hide: false, snow: 0, sunk: 0 }, bits = [], fixed = new Map(); let run = null, wait = 0, next = 1.4, idle = 0, last = [], seen = '';
    const S = (pose, h = a.h, y = 0, x = a.x) => { a.pose = pose; a.h = (h % 8 + 8) % 8; a.y = y; a.x = x; }, bit = (n, x, y, vx = 0, vy = 0, life = 1, g = 0, o = {}) => { if (bits.length < 90) bits.push({ n, x, y, vx, vy, life, g, t: 0, ...o }); }, hold = (n, x, y, id = n) => fixed.set(id, { n, x, y }), drop = id => fixed.delete(id);
    const nose = () => ({ 0: [0, 17], 1: [-6, 17], 2: [-14, 19], 6: [14, 19], 7: [6, 17] }[a.h] || [0, 20]), throw_ = (n, k, x, y, up = 30, o = {}) => { for (let i = 0; i < k; i++) bit(n, x + r(-2, 2), y, (o.dir || 0) * r(10, 34) + r(-9, 9), r(up * .5, up), r(.5, .9), 90, { floor: o.floor ?? 0 }); };
    const both = () => one([1, 7]), sideOf = h => h === 2 || h === 1 ? -1 : 1, name = (k, t) => { a.name = k; a.t = 0; return t; };

    // ---- tricks, with the same names as in the app
    const T = {
      *spin() { S('stand', 0); yield .2; for (let i = 1; i <= 16; i++) { S(i & 1 ? 'walk1' : 'walk2', i, i & 1); yield .075; } S('jump', 0, 3); bit('star', -14, 24, -6, 10, .8); bit('star', 12, 26, 6, 10, .8); yield .18; S('sit', 0); yield .7; },
      *speak() { S('sit', 1); yield .4; for (let i = 0; i < 3; i++) { S('thirsty', 1, 1); bit('spark', -12, 20, -30, 6, .3); bit('spark', -12, 17, -34, 0, .3); bit('spark', -12, 14, -30, -6, .3); yield .16; S('sit', 1); yield i === 1 ? .55 : .3; } yield .5; },
      *stay() { S('sit', 2); hold('treat', -22, 0); yield 1; bit('tear', -13, 15, 0, 0, .7, 40); yield .8; S('hungry', 2); yield .8; bit('tear', -13, 13, 0, 0, .7, 40); yield .6; S('bow', 2); yield .3; S('jump', 2, 3, -6); drop('treat'); yield .22; S('eat', 2, 0, -6); throw_('grain', 6, -20, 3, 26); yield .8; S('sit', 1, 0, 0); bit('heart', -8, 27, 0, 11, 1.2); yield .8; },
      *shake() { S('stand', 1); yield .3; for (let i = 0; i < 26; i++) { S('stand', i & 1 ? 1 : 7, 0, i & 1 ? 1 : -1); yield .045; } S('stand', 0, 0, 0); yield .4; },
      *dead() { S('stand', 2); yield .3; S('jump', 2, 2); yield .15; S('sleep', 2); throw_('puff2', 5, 0, 1, 14); yield 1.7; hold('ask', 10, 16); yield .9; drop('ask'); S('jump', 1, 5); bit('star', -10, 26, 0, 9, .9); yield .2; S('sit', 0); yield .7; },
      *bow() { S('stand', 1); yield .3; S('bow', 1); yield 1.5; S('sit', 0); bit('heart', 0, 30, 0, 10, 1); yield .5; },
      *beg() { S('sit', 0); yield .3; for (let i = 0; i < 8; i++) { S('jump', 0, i & 1); yield .2; } S('sit', 0); yield .5; },
      *treat() { S('sit', 0); yield .4; let y = 62; while (y > 30) { hold('treat', 0, y); if (y < 46) S('jump', 0, 5); y -= 3; yield .035; } drop('treat'); S('jump', 0, 7); yield .12; S('sit', 0); throw_('grain', 5, 0, 15, 18); bit('heart', 6, 28, 3, 10, 1); yield .9; },
      *tail() { for (let i = 1; i <= 26; i++) { S(i & 1 ? 'walk1' : 'walk2', i, 0, Math.round(Math.sin(i * .8) * 3)); yield .06; } S('sit', 0, 0, 0); for (let i = 0; i < 9; i++) { const w = i * .8; for (const k of [0, 1, 2]) bit('spark', Math.cos(w + k * 2.1) * 9, 30 + Math.sin(w + k * 2.1) * 3, 0, 0, .13); S('sit', i % 4 < 2 ? 1 : 7); yield .13; } S('sleep', 2); yield .8; S('sit', 0); yield .4; },
      *howl() { for (let j = 0; j < 2; j++) { S('sit', 2); yield .3; S('thirsty', 2, 1); for (let i = 0; i < 4; i++) { bit('note', -16 - i * 2, 22 + i * 2, -9, 11, 1.3); yield .24; } S('sit', 2); yield .3; } },
      *moon() { for (const s of [-1, 1]) for (let i = 0; i < 18; i++) { S(i % 4 < 2 ? 'walk1' : 'walk2', s < 0 ? 6 : 2, 0, a.x + s * (i < 9 || s > 0 ? 1.1 : 1.1)); if (i % 6 === 0) bit('note', a.x, 30, s * 4, 10, .9); yield .055; } a.x = 0; S('bow', 1, 0, 0); yield .8; },
      *roll() { S('sleep', 2); yield .35; for (let i = 0; i < 10; i++) { S(i % 5 > 2 ? 'sleep' : 'jump', 2 + i, i % 5 > 2 ? 0 : 1, Math.round(Math.sin(i / 10 * 6.28) * 5)); if (i % 3 === 0) throw_('puff2', 1, a.x, 1, 12); yield .1; } S('jump', 0, 4, 0); yield .2; S('sit', 0); yield .6; },
      *sneeze() { S('hungry', 1); yield .5; S('thirsty', 1, 1); yield .35; S('thirsty', 1, 2); yield .25; S('bow', 1, 0, -2); for (let i = 0; i < 12; i++) bit('tear', -12, 8, r(-60, -20), r(-6, 26), .5, 60); yield .3; S('sit', 0, 0, 0); yield .3; for (let i = 0; i < 4; i++) { S('sit', i & 1 ? 1 : 7); yield .12; } S('sit', 0); yield .4; },
      *paw() { S('sit', 0); yield .4; for (let i = 0; i < 6; i++) { S(i & 1 ? 'sit' : 'lift', 1); if (!env.has('lift')) S(i & 1 ? 'sit' : 'jump', 1); yield .22; } bit('heart', -9, 28, -3, 11, 1.2); S('sit', 0); yield .7; },
      *crawl() { for (const h of [2, 6]) { const d = h === 2 ? -1 : 1; for (let i = 0; i < 9; i++) { S('sleep', h, i & 1, a.x + d * 1.6); yield .1; } } S('jump', 0, 3, 0); yield .18; S('sit', 0); yield .5; },
      *slippers() { const p = env.has('sock1') ? ['sock1', 'sock2', 'sock'] : ['walk1', 'walk2', 'stand']; for (let i = 0; i < 14; i++) { S(p[i & 1], i < 7 ? 2 : 6, 0, (i < 7 ? -i : i - 13) * 2); yield .11; } S(p[2], 1, 0, 0); yield 1; bit('ask', 8, 28, 0, 4, 1); yield .8; },
      *dance() { for (let i = 0; i < 12; i++) { S('jump', [0, 1, 0, 7][i % 4], i & 1 ? 3 : 0, [0, -3, 0, 3][i % 4]); if (i % 3 === 0) bit('note', r(-14, 14), 28, r(-4, 4), 12, 1); yield .19; } S('bow', 1, 0, 0); yield .7; }
    };
    // ---- things every dog does
    const D = {
      *scratch() { S('sit', 2); yield .3; for (let i = 0; i < 18; i++) { S('sit', 2, 0, i & 1 ? 1 : 0); if (i % 3 === 0) bit('puff2', 6, 10, r(4, 14), r(2, 10), .4); yield .06; } S('thirsty', 0, 0, 0); yield .9; },
      *sniff() { for (const h of [2, 6]) for (let i = 0; i < 5; i++) { S('eat', h, 0, (h === 2 ? -1 : 1) * i); yield .14; if (i === 2) { bit('puff2', (h === 2 ? -18 : 18), 2, 0, 4, .35); yield .25; } } S('stand', 0, 0, 0); yield .4; },
      *look() { S('stand', 0); yield .4; S('sit', 1); yield .7; S('sit', 7); yield .7; S('sit', 0); yield .4; },
      *nap() { S('bow', 2); yield .7; S('sleep', 2); for (let i = 0; i < 40; i++) { bit(i % 2 ? 'z' : 'z2', -10, 14, -3, 8, 1.7); yield 1; } },
      *fly() { let t = 0; const way = u => [Math.cos(u * 2.2) * 17, 24 + Math.sin(u * 3.7) * 7]; while (t < 3.2) { const [x, y] = way(t); hold(Math.floor(t * 9) & 1 ? 'fly1' : 'fly2', x, y, 'f'); S(t % 1 > .75 ? 'jump' : 'sit', x < -5 ? 1 : x > 5 ? 7 : 0, t % 1 > .75 ? 4 : 0); t += .05; yield .05; } S('sit', 0); for (let i = 0; i < 12; i++) { hold(i & 1 && i < 4 ? 'fly1' : 'fly2', 0, 19, 'f'); yield .1; } drop('f'); bit('fly1', 0, 20, 10, 26, 1.1); yield* T.sneeze(); },
      *pant() { S('thirsty', 0); for (let i = 0; i < 7; i++) { a.y = i & 1; if (i % 2) bit('tear', 3, 13, 0, 0, .5, 40); yield .22; } a.y = 0; S('sit', 0); yield .3; }
    };
    // ---- where he is
    const snowOff = function* () { for (let i = 0; i < 20; i++) { S('stand', i & 1 ? 1 : 7, 0, i & 1 ? 1 : -1); if (a.snow) throw_('dot', 2, 0, 20, 34); a.snow = Math.max(0, a.snow - .2); yield .045; } a.snow = 0; S('sit', 0, 0, 0); };
    const Z = {
      cold: {
        *shiver() { S('stand', 1); for (let i = 0; i < 44; i++) { S('hungry', 1, 0, i & 1); a.snow = Math.min(3, i / 12); if (i % 4 === 0) bit('flake', r(-24, 24), 46, r(-4, 4), -22, 1.8); if (i % 11 === 5) for (let j = 0; j < 3; j++) bit('puff', -10 - j * 2, 15, r(-14, -8), r(1, 5), .9); yield .055; } yield* snowOff(); yield .5; },
        *dive() { S('stand', 2); yield .3; S('bow', 2); yield .3; S('jump', 2, 6, -4); yield .2; S('eat', 2, 0, -7); a.sunk = 5; throw_('dot', 14, -18, 3, 44); for (let i = 0; i < 9; i++) { S('eat', 2, 0, -7 + (i & 1)); throw_('dot', 1, -18, 3, 30); yield .11; } a.sunk = 0; S('sit', 0, 0, 0); a.snow = 2.5; hold('dot', 0, 16, 'n'); yield 1; drop('n'); yield* snowOff(); },
        *flake() { S('sit', 0); let y = 50; while (y > 17) { hold('flake', Math.sin(y / 5) * 7 * (y - 17) / 33, y, 'f'); if (y < 40) S('thirsty', 0); y -= .9; yield .045; } drop('f'); S('sit', 0); yield .4; for (let i = 0; i < 8; i++) { S('sit', 0, 0, i & 1); yield .05; } bit('heart', 6, 28, 3, 10, 1); yield .6; },
        *roll() { S('sleep', 2); yield .3; for (let i = 0; i < 16; i++) { S(i % 4 > 1 ? 'sleep' : 'jump', 2 + i, i % 4 > 1 ? 0 : 1, Math.round(Math.sin(i * .7) * 6)); throw_('dot', 1, a.x, 2, 26); a.snow = Math.min(3, i / 5); yield .1; } S('stand', 0, 0, 0); yield .5; yield* snowOff(); }
      },
      hot: {
        *pant() { for (let i = 0; i < 12; i++) { S('thirsty', 0, i & 1); if (i % 2) bit('drop', one([-9, 8]), 24, one([-7, 7]), 6, .7, 60); yield .2; } S('sleep', 0); yield 1.2; for (let i = 0; i < 4; i++) { bit('puff2', r(-8, 8), 12, 0, 8, .8); yield .3; } S('sit', 0); yield .3; },
        *paws() { hold('bang', 0, 32); for (let i = 0; i < 16; i++) { S(i & 1 ? 'walk1' : 'walk2', 2 + (i >> 2) * 4, i & 1 ? 4 : 0, Math.round(Math.sin(i * .8) * 6)); if (!(i & 1)) bit('puff2', a.x + r(-8, 8), 1, 0, 10, .5); if (i === 6) drop('bang'); yield .1; } S('sit', 0, 0, 0); yield .3; yield* D.pant(); },
        *hole() { for (let i = 0; i < 16; i++) { S('eat', 2, 0, i & 1); throw_('grain', 3, -14, 2, 40, { dir: 1 }); a.sunk = Math.min(4, i / 4); yield .09; } S('sleep', 2, 0, 0); yield 1.6; bit('heart', 0, 16, 0, 9, 1.2); yield 1; a.sunk = 0; S('jump', 0, 3); throw_('grain', 8, 0, 3, 26); yield .2; S('sit', 0); yield .4; }
      },
      beach: {
        *crab() { S('stand', 2); let x = -44; while (x < -23) { hold(Math.floor(x) & 1 ? 'crab1' : 'crab2', x, 0, 'c'); if (x > -32) S('eat', 2); x += .9; yield .055; } yield .5; hold('crab1', -20, 0, 'c'); S('jump', 2, 7, 5); hold('bang', -6, 32); bit('star', -16, 16, -4, 12, .6); yield .28; S('stand', 2, 0, 9); yield .5; drop('bang'); while (x > -48) { hold(Math.floor(x) & 1 ? 'crab1' : 'crab2', x, 0, 'c'); if (x > -34) S(Math.floor(x) & 1 ? 'thirsty' : 'sit', 2, 0, 9); x -= 1.6; yield .05; } drop('c'); S('sit', 0, 0, 0); yield .6; },
        *shell() { for (let i = 0; i < 18; i++) { S('eat', 2, 0, i & 1); throw_('grain', 3, -14, 2, 40, { dir: 1 }); yield .08; } const g = one(['shell', 'bone']); S('stand', 2, 0, 0); hold(g, -17, 14); yield .8; S('sit', 0); hold(g, 0, 13); bit('star', 9, 26, 5, 10, .9); yield 1.2; drop(g); }
      },
      wood: {
        *acorn() { S('sit', 0); yield .4; let y = 58; while (y > 28) { hold('acorn', 0, y); y -= 3.4; yield .03; } drop('acorn'); bit('acorn', 0, 28, 14, 26, .9, 90, { floor: 0 }); S('hungry', 0); bit('star', -8, 27, -8, 12, .7); bit('star', 8, 27, 8, 12, .7); yield .5; S('thirsty', 1); yield .3; S('sit', 7); yield .6; S('sit', 0); yield .4; },
        *leaf() { S('sit', 0); let y = 48; while (y > 18) { hold(env.leaf(), Math.sin(y / 5) * 9 * (y - 18) / 30, y, 'f'); S('sit', Math.sin(y / 5) > 0 ? 7 : 1); y -= .8; yield .045; } S('sit', 0); hold(env.leaf(), 0, 18, 'f'); yield .9; drop('f'); bit(env.leaf(), 0, 18, -16, 20, 1, 30); yield* T.sneeze(); }
      },
      flower: { fly: D.fly, *bee() { let t = 0; S('sit', 0); while (t < 3) { hold(Math.floor(t * 14) & 1 ? 'bee1' : 'bee2', Math.cos(t * 3) * 15, 24 + Math.sin(t * 5) * 5, 'b'); if (t < 1.6) S('sit', Math.cos(t * 3) < 0 ? 1 : 7); else S(Math.floor(t * 12) & 1 ? 'walk1' : 'walk2', Math.floor((t - 1.6) * 11), 0); t += .05; yield .05; } drop('b'); bit('bee1', 15, 24, 34, 12, .9); S('sit', 0); yield .5; } },
      farm: { *dig() { for (let i = 0; i < 18; i++) { S('eat', 2, 0, i & 1); throw_('clod', 2, -14, 2, 40, { dir: 1 }); yield .08; } S('stand', 2, 0, 0); hold('bone', -17, 14); yield .7; S('sit', 0); hold('bone', 0, 13); bit('heart', 9, 26, 4, 10, 1); yield 1.1; drop('bone'); } },
      town: { *beg() { yield* T.beg(); hold('bone', 0, 40); for (let y = 40; y > 24; y -= 3) { hold('bone', 0, y); yield .04; } S('jump', 0, 4); drop('bone'); yield .15; S('eat', 1); yield .8; S('sit', 0); bit('heart', 8, 27, 3, 10, 1.1); yield .6; } },
      high: {
        *echo() { S('sit', 2); yield .3; S('thirsty', 2, 1); for (let i = 0; i < 3; i++) { bit('note', -16, 22, -20, 9, 1.1); yield .2; } S('sit', 2); yield .9; for (let i = 0; i < 3; i++) { bit('note', -44, 32, 20, -5, 1); yield .22; } S('stand', 2); hold('ask', 2, 31); yield .9; drop('ask'); S('thirsty', 2, 2); yield .4; S('sit', 0); yield .4; },
        *wind() { for (let i = 0; i < 34; i++) { S(i % 8 < 4 ? 'walk1' : 'stand', 2, 0, Math.round(Math.min(6, i / 4) + (i & 1))); if (i % 2 === 0) bit('wind', -44, r(4, 32), 110, 0, .7); yield .07; } S('jump', 2, 2, 12); yield .15; S('sit', 0, 0, 0); yield .6; }
      },
      night: { howl: T.howl, *glow() { let t = 0; while (t < 4) { const x = Math.sin(t * 1.4) * 16, y = 22 + Math.sin(t * 2.9) * 8; if (t % .8 < .55) hold('glow', x, y, 'g'); else drop('g'); S('sit', x < -6 ? 1 : x > 6 ? 7 : 0); t += .06; yield .06; } drop('g'); S('jump', 0, 5); yield .2; S('sit', 0); yield .5; } },
      water: {
        *dive() { S('walk1', 2); yield .4; a.hide = true; throw_('drop', 10, 0, 2, 40); yield .2; for (let i = 0; i < 9; i++) { bit(i % 2 ? 'bub' : 'bub2', r(-7, 7), 0, 0, 7, .7); yield .2; } a.hide = false; S('walk1', 0, 5); throw_('drop', 12, 0, 4, 48); yield .14; S('walk1', 0, 0); for (let i = 0; i < 12; i++) { S('walk1', i & 1 ? 1 : 7); if (i % 2) throw_('tear', 2, 0, 12, 34); yield .05; } S('walk1', 0); yield .5; },
        *circle() { for (let i = 0; i < 16; i++) { S(i & 1 ? 'walk1' : 'walk2', i / 2 | 0); throw_('tear', 1, r(-10, 10), 1, 22); yield .12; } S('walk1', 0); yield .4; },
        *spout() { S('walk1', 0); yield .4; for (let i = 0; i < 16; i++) { bit('tear', 0, 9, r(-10, 10), r(36, 48), .8, 90); yield .06; } S('walk1', 1); bit('heart', 0, 20, 0, 8, 1); yield .7; }
      }
    };
    // ---- things that stand near him: he walks up to them
    const N = {
      *tree() { S('eat', a.h); yield .7; bit('puff2', sideOf(a.h) * 18, 4, 0, 5, .4); S('sit', a.h); yield .5; for (let i = 0; i < 7; i++) bit(env.leaf(), r(-18, 18), r(38, 52), r(-6, 6), -r(12, 20), 2.4, 0, { sway: r(0, 6) }); S('sit', 0); yield 1.4; S('sit', 7); yield .5; },
      *palm() { S('eat', a.h); yield .6; S('sit', 0); let y = 60; const x = one([-15, 15]); while (y > 0) { hold('nut', x, y); y -= 5; yield .03; } S('jump', 0, 9); hold('bang', 0, 36); hold('nut', x, 0); throw_('grain', 8, x, 1, 24); yield .25; S('stand', x < 0 ? 1 : 7); yield .6; drop('bang'); S('eat', x < 0 ? 2 : 6); yield .7; drop('nut'); S('sit', 0); yield .4; },
      *snowtree() { S('eat', a.h); yield .7; S('sit', 0); yield .4; for (let y = 58; y > 24; y -= 7) { for (const x of [-6, -2, 2, 6]) hold('puff', x, y + (x & 3), 's' + x); yield .03; } for (const x of [-6, -2, 2, 6]) drop('s' + x); a.snow = 4; throw_('dot', 12, 0, 26, 24); yield 1.1; yield* snowOff(); yield .4; },
      *flowers() { S('eat', a.h); yield .8; for (let i = 0; i < 5; i++) bit('petal', sideOf(a.h) * 16, 8, r(-10, 10), r(8, 20), .9, 20); yield* one([T.sneeze, D.fly])(); },
      *bush() { S('bow', a.h); for (let i = 0; i < 9; i++) { S('bow', a.h, 0, i & 1); bit(env.leaf(), sideOf(a.h) * 16, r(8, 18), r(-16, 16), r(8, 26), .9, 50); yield .11; } S('stand', 0, 0, 0); hold(env.leaf(), 0, 27, 'f'); yield 1; drop('f'); yield* T.shake(); },
      *rock() { S('eat', a.h); yield .7; S('sit', a.h); yield .4; S('thirsty', a.h, 1); bit('spark', sideOf(a.h) * 14, 19, sideOf(a.h) * 26, 0, .3); yield .2; S('sit', a.h); yield .5; S('sit', 0); hold('ask', 8, 26); yield .7; drop('ask'); },
      *cactus() { S('eat', a.h); yield .7; S('jump', a.h, 9, -sideOf(a.h) * 6); hold('bang', 0, 36); bit('star', sideOf(a.h) * 12, 16, 0, 12, .7); yield .3; S('sit', a.h, 0, -sideOf(a.h) * 8); yield .6; drop('bang'); for (let i = 0; i < 6; i++) { S('hungry', 0, 0, a.x + (i & 1 ? 1 : -1)); yield .12; } S('sit', 0, 0, 0); yield .6; },
      *friend() { S('stand', a.h); yield .5; S('bow', a.h); yield .5; S('stand', a.h); yield .3; for (let i = 0; i < 3; i++) { S('thirsty', a.h, 1); yield .14; S('sit', a.h); yield .22; } bit('heart', sideOf(a.h) * 12, 26, 0, 10, 1.3); yield 1; },
      *hay() { S('bow', a.h); yield .3; S('jump', a.h, 6); yield .2; for (let i = 0; i < 10; i++) { S('eat', a.h, 0, i & 1); bit('grain', sideOf(a.h) * 16, 8, r(-24, 24), r(14, 36), .8, 70); yield .1; } S('sit', 0, 0, 0); hold('grain', -3, 28, 'h1'); hold('grain', 2, 29, 'h2'); yield .9; drop('h1'); drop('h2'); yield* T.shake(); },
      *read() { S('sit', a.h > 4 ? 5 : 3); yield 1; S('sit', a.h > 4 ? 6 : 2); hold('ask', 0, 30); yield .9; drop('ask'); S('sit', 0); yield .5; },
      *castle() { S('stand', a.h); yield .5; S('bow', a.h); yield .4; S('jump', a.h, 5, sideOf(a.h) * 5); throw_('grain', 14, sideOf(a.h) * 16, 4, 36); yield .25; S('stand', a.h, 0, 0); yield .5; S('hungry', 0); yield .9; S('sit', 0); yield .3; }
    };
    const NEAR = [[/^(snowpine2?)$/, 'snowtree'], [/^(palm)$/, 'palm'], [/^(cactus2?)$/, 'cactus'], [/^(oak|birch|beech|pine|tree|x-tree|x-fir|trunk|stump|oldstump)/, 'tree'], [/^(flowers|shroom)/, 'flowers'], [/^(bush|fern|ferns|bramble|reeds)$/, 'bush'], [/^(cow|sheep|goat|crow|b-|gold-|col-|lab-)/, 'friend'], [/^(hay)/, 'hay'], [/^(sign|notice|board)/, 'read'], [/^(castle)$/, 'castle'], [/^(rock|boulder|snowrock)$/, 'rock']], playOf = k => { const q = NEAR.find(q => q[0].test(k)); return q && q[1]; };

    function* visit(q) { if (!(yield* env.go(q, S))) return; yield* N[q.play](); }
    function pick() {
      const w = env.where(); if (w.water) return ['water', one(Object.keys(Z.water))]; if (w.fresh) return ['', 'dry'];
      // first a kind of thing, then one of that kind: what fits the place most often, and always first when he has just come there
      const zones = ['cold', 'hot', 'beach', 'flower', 'wood', 'farm', 'town', 'high', 'night'].filter(k => w[k]), here = zones.join(), came = here && here !== seen; seen = here;
      const fresh = (L, n) => { const F = L.filter(q => !last.slice(0, n).includes(q[0] + q[1])); return F.length ? one(F) : null; }, q = env.near(playOf), G = [];
      const Z_ = fresh(zones.flatMap(k => Object.keys(Z[k]).filter(n => n !== 'hole' || !w.hard).map(n => [k, n])), 3), T_ = fresh(env.tricks().filter(k => T[k]).map(k => ['trick', k]), 7), N_ = q && fresh([['near', q.play, 0, q]], 4), D_ = fresh([...['scratch', 'sniff', 'look'], ...(w.grass && !w.cold && !w.night ? ['fly'] : [])].map(k => ['dog', k]), 5);
      if (w.ran) return ['dog', 'pant']; if (came && Z_) return Z_; if (Z_) G.push([Z_, 46]); if (N_) G.push([N_, 22]); if (T_) G.push([T_, 34]); if (D_) G.push([D_, 12]); if (!G.length) return ['dog', 'look'];
      let t = G.reduce((s, g) => s + g[1], 0) * Math.random(); for (const g of G) if ((t -= g[1]) <= 0) return g[0]; return G[0][0]; }
    const DRY = function* () { S('stand', 1); yield .3; for (let i = 0; i < 26; i++) { S('stand', i & 1 ? 1 : 7, 0, i & 1 ? 1 : -1); throw_('tear', 2, 0, 16, 36); yield .045; } S('sit', 0, 0, 0); yield .4; };
    const find = q => (function* () { if (q[0] !== 'near') yield* env.home(); yield* find_(q); })(), find_ = ([g, n, , q]) => g === 'near' ? visit(q) : n === 'dry' ? DRY() : g === 'trick' ? T[n]() : g === 'dog' ? D[n]() : Z[g][n]();
    const stop = () => { run = null; a.on = a.hide = false; a.snow = a.sunk = a.x = a.y = 0; a.name = ''; fixed.clear(); next = r(1.1, 1.7); idle = 0; };

    return {
      a, stop, bit, running: () => !!run, any: () => bits.length + fixed.size + a.snow > 0, names: { trick: Object.keys(T), dog: Object.keys(D), near: Object.keys(N), ...Object.fromEntries(Object.entries(Z).map(([k, v]) => [k, Object.keys(v)])) },
      // play one now: play('cold', 'shiver'), play('trick', 'spin'), play('near', 'tree')
      play: (g, n) => { stop(); const q = [g, n, 0, g === 'near' ? env.near(playOf, n) : null]; if (g === 'near' && !q[3]) return false; run = g === 'near' ? visit(q[3]) : find(q); a.on = true; a.name = g + ' ' + n; S('stand', 0); wait = 0; return true; },
      // still: seconds since he stopped. free: nothing holds him back
      tick(dt, still, free, move) {
        for (let i = bits.length; i--;) { const b = bits[i]; b.t += dt; if (b.t > b.life) { bits.splice(i, 1); continue; } b.vy -= b.g * dt; b.x += b.vx * dt - move[0] + (b.sway !== undefined ? Math.sin(b.t * 4 + b.sway) * 9 * dt : 0); b.y += b.vy * dt - move[1]; if (b.floor !== undefined && b.y < b.floor && b.vy < 0) { b.y = b.floor; b.vy = 0; b.vx *= .8; } }
        if (!free) { if (a.on || idle) stop(); return; } idle += dt;
        if (run) { wait -= dt; for (let i = 0; wait <= 0 && i < 8; i++) { const q = run.next(); if (q.done) { const deep = idle > 50; stop(); idle = deep ? 51 : idle; next = still + r(2.2, 4.6); break; } wait += q.value; } return; }
        if (still < next) return; if (env.calm()) return; const w = env.where(); const q = idle > 48 && !w.water ? ['dog', 'nap'] : pick(), keep = idle; run = find(q); a.on = true; a.name = (q[0] + ' ' + q[1]).trim(); a.x = a.y = 0; S('stand', 0); wait = 0; idle = keep; last.unshift(q[0] + q[1]); last.length = Math.min(last.length, 7); env.tell(a.name); },
      key: () => [a.pose, VIEW[a.h | 0], a.h > 4 ? 1 : 0], view: h => VIEW[h],
      // the small pictures of now, and the snow on his back: x right, y up from his feet
      show: () => ({ pics: [...fixed.values(), ...bits], snow: a.snow })
    };
  }

  /* ---------- in the app ---------- */
  const has = p => !!ATLAS.r[`w-${p}-front`], season = () => Season.now().split('|')[0], mod = (a, n) => (a % n + n) % n, viewOf = h => ['back', 'back3', 'side', 'front3', 'front', 'front3', 'side', 'back3'][mod(Math.round((h - c.yaw) / Math.PI * 4), 8)], dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  // ---- his legs. q: squares of ground a second. own: other pictures for his feet (with a slipper in his mouth)
  const F = { leg: 0, ran: 0, gait: 'walk' }; let step = -1, up = 0, soaked = false;
  function stride(q, dt, own) {
    gait(F, q, dt, X.swim); if (own || X.swim || K.above) window.Moves?.rest(); if (own) { d.p = own[(F.leg | 0) % own.length]; d.y = up = 0; return; }
    const mv = !X.swim && !K.above && window.Moves?.go(q, dt, d.h - c.yaw, act.bit); if (mv) { d.p = mv.p; d.y = up = mv.y; return; }
    const v = viewOf(d.h), [p, y] = legs(F, v, p => !K.above && !!ATLAS.r[`w-${p}-side`]); d.p = p; d.y = up = X.swim ? 0 : y;
    const n = (F.leg | 0) % 4; if (F.gait === 'run' && !X.swim && n !== step && !n && !K.calm.matches) { const k = K.out ? World3.kind(d.x, d.z) : -1, w = soaked ? 'tear' : k < 0 ? '' : season() === 'winter' ? 'dot' : [0, 4, 8].includes(k) ? 'blade' : 'grain'; if (w) for (let i = 0; i < 2; i++) act.bit(w, r(-6, 6), 1, 0, r(8, 26), .45, 60); } step = n;
  }
  // he stands still: no foot in the air
  const land = () => { if (up && d.y === up && !K.gl.on) { const y = window.Moves?.on ? Moves.fall(1 / 60) : 0; d.y = y; up = y; if (y) K.dirty?.(); return; } if (up && d.y === up) d.y = 0; up = 0; if (!K.gl.on) window.Moves?.rest(); };

  // ---- where he is
  const DRY = [1, 2, 3, 6, 9, 10], kind = () => K.out ? World3.kind(d.x, d.z) : -1;
  function where() {
    const ran = F.ran > 1.2; if (!K.out) return { ran, room: 1 }; const s = season(), k = kind(), q = World3.yard(d.x, d.z) ? -1 : World3.partOf(d.x, d.z), cold = s === 'winter', night = K.night(), grass = [0, 4, 8].includes(k), warm = s === 'summer' && !night && S.t > 600 && S.t < 1140;
    return { water: !!X.swim, fresh: soaked && !X.swim, cold, night, ran, grass, hard: [3, 6, 10].includes(k), hot: warm && DRY.includes(k), wood: !cold && q === 6, flower: !cold && !night && s !== 'autumn' && q === 5, farm: !cold && q === 3, town: (q === 0 || q === 1) && [3, 6, 10].includes(k) };
  }
  // something close by that he can walk up to: beside it, on the side where he is
  // a tree that would stand between him and you there. A fir has its branches on the ground
  const hides = g => { const [a, b] = right(); return World3.things.some(t => { if (t.gone || !/^(pine|beech|birch|tree|oak|bush|mill)$/.test(t.n)) return false; const x = t.x - g.x, z = t.z - g.z, s = Math.abs(x * a + z * b), f = z * a - x * b; return f > 5 && f < 90 && s < (t.n === 'pine' ? 44 : 24); }); };
  let was_ = null; const right = () => [Math.cos(c.yaw), Math.sin(c.yaw)];
  let who_ = null; function near(playOf, only) {
    if (!K.out || X.swim || st.spot) return null; const lim = Math.min(230, K.W * .85 / c.m), [a, b] = right(), L = [];
    for (const t of [...World3.things, ...(window.Herd?.around() || [])]) { if (t.gone || t.n === 'pine' || (t.who || t) === was_ && !only || who_ && t.who !== who_ || Math.abs(t.x - d.x) > lim || Math.abs(t.z - d.z) > lim || !World3.isOpen(t.part)) continue; const p_ = playOf(t.n), play = p_ === 'tree' && season() === 'winter' ? 'snowtree' : p_; if (play && (!only || play === only) && dist(t, d) < lim) L.push([dist(t, d), t, play]); }
    L.sort((q, w) => q[0] - w[0]); const G = []; for (const [, t, play] of L.slice(0, 9)) { const rad = play === 'tree' || play === 'snowtree' ? t.hard?.[0] || 8 : t.hard?.[0] || 9, on = (t.x - d.x) * a + (t.z - d.z) * b > 0 ? -1 : 1; for (const sd of [on, -on]) { const o = sd * (rad + 17), g = { x: t.x + a * o - b * 3, z: t.z + b * o + a * 3 }; if (World3.dry(g.x, g.z) && World3.sight(d, g) && !hides(g)) { G.push({ play, name: t.n, g, h: sd < 0 ? 6 : 2, t }); break; } } if (G.length > 3) break; }
    return G.length ? one(G) : null;
  }
  function* goTo(q, S_) { was_ = q.t.who || q.t; if (q.t.who) Herd.visited(q.t.who); act.a.on = false; let there = false; K.go_(World3.route(d, q.g), () => { there = true; }, 70); K.busy = 'life'; for (let i = 0; i < 90 && !there && K.way; i++) yield .05; act.a.on = true; d.p = 'sit'; d.h = c.yaw + Math.PI; S_('stand', q.h); return there; }
  const act = actor({ has, where, near, calm: () => K.calm.matches, tricks: () => known(), leaf: () => season() === 'winter' ? 'dot' : season() === 'autumn' ? one(['leaf2', 'leaf2', 'leaf']) : Math.random() < .2 ? 'leaf2' : 'leaf', tell: n => { if (n === 'dry') soaked = false; if (/pant/.test(n)) F.ran = 0; now_ = n; }, go: (q, S_) => goTo(q, S_), *home() {}, tops: () => null });
  let now_ = '', still = 0, mine = false, px = d.x, pz = d.z;
  const ok = () => S.setup && !window.Race?.asks && S.tab === 'dog' && !document.getElementById('app').classList.contains('first') && st.step === 'free' && !K.stick && !K.held && !K.fly && !st.open && !st.words && !st.chip && !st.tr && !K.asleep() && !X.map && !X.gone && !K.calm.matches && !Edit.on && !Walk.on && !Walk.room && !Tour_() && $('mini').hidden && !Quest.P && !Quest.menu && !Quest.chase && !Live.sw && !Live.toss && !window.Pool?.on && !window.Wild?.hush && (K.out === 2 ? K.mode === 'garden' : !K.out && K.mode === 'room' && K.place === 'home' && !K.using);
  const over = () => { if (!mine) return; mine = false; now_ = ''; if (K.busy === 'life') { if (K.way) K.stop(); else K.busy = null; } K.idleAt = K.t + r(2, 6); };
  function tick(dt) {
    const free = ok() && (mine ? K.busy === 'life' : !K.busy && !K.way); still = free ? still + dt : 0; if (X.swim) soaked = true; if (!K.stick && !K.way) land();
    const [a, b] = right(), x = d.x - px, z = d.z - pz; px = d.x; pz = d.z; const on = act.running();
    act.tick(dt, still, free, [x * a + z * b, (x * b - z * a) * c.k]);
    if (act.running() && !mine) { mine = true; K.busy = 'life'; d.p = 'sit'; d.h = c.yaw + Math.PI; d.y = 0; } else if (!act.running() && mine) over();
    if (!K.stick && !K.way) F.ran = Math.max(0, F.ran - dt * .1); return on || mine || act.any();
  }
  { const was = X.tick; X.tick = dt => { const q = was?.(dt); return tick(dt) || q; }; }
  X.acting = () => { const a = act.a; if (!mine || !a.on) return null; const [p, q] = right(); return { p: a.pose, h: c.yaw + Math.PI + a.h * Math.PI / 4, x: d.x + p * a.x, z: d.z + q * a.x, y: a.y, hide: a.hide, sunk: a.sunk }; };
  // the upper edge of his picture, column by column: snow lies on it
  const tops = new Map(), topOf = n => { const key = n + K.E?.pics; if (tops.has(key)) return tops.get(key); const q = ATLAS.r[n]; if (!q) return []; const [px, W] = K.sheet, L = []; for (let i = 0; i < q[2]; i++) { let j = 0; while (j < q[3] && !px[((q[1] + j) * W + q[0] + i) * 4 + 3]) j++; L.push(q[3] - j); } if (tops.size > 60) tops.clear(); tops.set(key, L); return L; };
  { const was = X.things; X.things = T => {
    was?.(T); if (K.hidden || !act.any()) return; const [a, b] = right(), h = c.yaw + Math.PI, put = (n, x, y, front) => T.push({ n: 'fx-' + n, h, x: d.x + a * x, z: d.z + b * x, y, front, shade: 0, solid: 1, star: 1 }), { pics, snow } = act.show(), A_ = act.a;
    if (snow && A_.on && !A_.hide && !K.above) { const [p, v, flip] = act.key(), n = `w-${p}-${v}`, L = topOf(n), m = ATLAS.mid[n] ?? L.length / 2; L.forEach((y, i) => { if (y < 9) return; const k = Math.round(Math.min(snow, Math.min(i, L.length - 1 - i) + 1)); if (k > 0) put('sn' + Math.min(4, k), (flip ? m - i : i - m) + .5 * (flip ? -1 : 1) + A_.x, y + A_.y - A_.sunk, 4); }); }
    for (const q of pics) if (q.y > -4) put(q.n, q.x, Math.round(q.y), 6);
  }; }
  // the small pictures, for the sheet (home.js asks). -front: so they stand as high as he does when you look from above
  const pics = () => [...Object.entries(P).map(([n, rows]) => { const q = Make.grid(rows, C); if (n === 'glow') q.d = q.d.map(v => v && [v[0], v[1], v[2], 254]); return [`fx-${n}-front`, q]; }), ...[1, 2, 3, 4].map(k => [`fx-sn${k}-front`, Make.pic(1, k, (x, y) => Make.C(y === k - 1 && k > 1 ? C.s : C.w))])];
  return { stride, land, pics, act, where, get name() { return now_ || act.a.name; }, get gait() { return F.gait; }, get legs() { return F; }, get still() { return still; }, get on() { return mine; }, free: () => ok() && !K.busy && !K.way, play: (g, n, w) => { who_ = w || null; K.stop(); st.words = null; const q = act.play(g, n); who_ = null; if (q) { mine = true; K.busy = 'life'; d.p = 'sit'; d.h = c.yaw + Math.PI; now_ = g + ' ' + n; } return q; }, soak: () => { soaked = true; }, dry: () => { soaked = false; } };
})();
