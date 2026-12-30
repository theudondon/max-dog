// Fourteen missions, two for each of seven lands: lake, meadow, farm, garden, dog park, town, market (design/wild/next, 29 Dec 2026).
// They run in wild.js like the first ones (quests.js). New here: the dogs who live there, small animals that need help (beast), things that keep moving while you play (each), and the thank-you: a costume of the one you helped.
// No people. Only dogs talk, wild animals show small pictures. Nothing can be lost: what goes wrong is only done again.
const LANDS7 = window.LANDS7 = (() => {
  // lands7pics.js has the drawings of five dogs and seven animals. Without it somebody else stands in: STAND
  const STAND = { 'jr-': 'cs-', 'bn-': 'nf-', 'gh-': 'lab-', 'da-': 'pit-', 'oe-': 'po-' }, pre = p => ATLAS.r[p + 'stand-front'] || !STAND[p] ? p : STAND[p];
  const PALS = {
    dash: { n: 'Dash', b: 'Greyhound', pre: 'gh-', at: [-1290, 1330], high: 40, woof: 280, likes: [['zz'], ['happy'], ['ball']] },
    fly: { n: 'Fly', b: 'Border Collie', pre: 'col-', at: [1360, 1390], high: 38, woof: 300, likes: [['eyes'], ['happy'], ['ball', 'heart']] },
    button: { n: 'Button', b: 'Jack Russell', pre: 'jr-', at: [150, 700], high: 28, woof: 420, likes: [['bone'], ['laugh'], ['nose']] },
    tilly: { n: 'Tilly', b: 'Labrador', pre: 'lab-', at: [1390, 170], high: 40, woof: 240, likes: [['ball', 'heart'], ['happy'], ['laugh']] },
    moss: { n: 'Moss', b: 'Old English Sheepdog', pre: 'oe-', at: [1530, 60], high: 40, woof: 190, likes: [['happy'], ['heart'], ['shh']] },
    ember: { n: 'Ember', b: 'Dalmatian', pre: 'da-', at: [1430, -1190], high: 40, woof: 260, likes: [['bang'], ['happy'], ['drop']] },
    duke: { n: 'Duke', b: 'Bulldog', pre: 'bull-', at: [1340, -1180], high: 34, woof: 150, likes: [['zz'], ['sun'], ['bone']] },
    bruno: { n: 'Bruno', b: 'Bernese Mountain Dog', pre: 'bn-', at: [-50, -1370], high: 42, woof: 150, likes: [['bone'], ['happy'], ['heart']] },
  };
  for (const k in PALS) { const o = PALS[k], p = o.pre; Object.defineProperty(o, 'pre', { get: () => pre(p), enumerable: true }); }
  // r: how near you have to be. stay: this dog lives here and does not run up to you each time
  const PLACE = { meadow: { pals: ['dash'] }, farm: { x: 1400, z: 1400, pals: ['fly'] }, garden: { x: 150, z: 740, pals: ['button'], r: 230, stay: 1 }, park: { x: 1435, z: 90, pals: ['tilly', 'moss'] }, town: { x: 1390, z: -1196, pals: ['ember', 'duke'] }, market: { pals: ['bruno', 'frost'] } };
  const TAP = { dash: ['I’m a Greyhound. I run fast, then I sleep a lot.', 'I’ve never caught a hare. I’ve tried!'], fly: ['I’m a Border Collie. I keep an eye on everyone here.', 'One, two, three. I count all day.'], button: ['I’m a Jack Russell. I live next door.', 'Who dug that hole? Not me!'], tilly: ['I’m a Labrador. Do you want to play?', 'I like everybody!'], moss: ['I’m a sheepdog. I can see you under here, honest!', 'You’re quiet. I like that.'], ember: ['I’m a Dalmatian. We used to run beside horse carriages.', 'I tried counting my spots. I lost count.'], duke: ['I’m a Bulldog. Slowly, please.', 'Puff. Is there shade over there?'], bruno: ['I’m a Bernese. We used to pull milk carts.', 'I deliver the bread. I don’t eat it. Mostly.'] };
  const CHAT = {
    park: [[['tilly', 'Who is faster, Moss?'], ['moss', 'You are. I’d rather watch the clouds.']], [['moss', 'Is someone new here?'], ['tilly', 'Only MAX.'], ['moss', 'Oh. Good.']]],
    town: [[['ember', 'I run ten laps a day!'], ['duke', 'I have ten naps a day.']], [['duke', 'The pavement’s really hot today.'], ['ember', 'Walk on the grass!']]],
    market: [[['bruno', 'It smells of cheese here.'], ['frost', 'It always smells of cheese here.']], [['frost', 'Is your cart heavy?'], ['bruno', 'Not when it’s empty.']]],
  };

  /* ---------- pictures ---------- */
  const C = { k: '#26313a', K: '#3a4650', w: '#fffdf6', W: '#e6e0d2', s: '#c9ced6', S: '#8f98a6', r: '#e0433f', R: '#a82c32', p: '#f6a8a4', P: '#d67074', l: '#ffd6ce', y: '#ffd35a', Y: '#d99a2c', o: '#f28a2e', O: '#b85e1c', n: '#8e5c38', N: '#5e3a28', t: '#cea070', T: '#a87848', g: '#7cbc46', G: '#467e32', b: '#6cc0ea', B: '#3478b4', c: '#d2f0fa', v: '#8a5ab4', V: '#5e3c86', e: '#969092', E: '#4e484c', a: '#54506a', A: '#7e7890', d: '#1c5c6e' };
  // small animals and things, looking to the left
  const G_ = {
    beaver: ['...nnnnn..............', '..nnnnnnnnn...........', '.nknnnnnnnnnn.........', '.nnnnnnnnnnnnnn.......', 'kttnnnnnnnnnnnnn......', 'ttttnnnnnnnnnnnnn.....', '.wottnnnnnnnnnnnnN....', '.wo.tttnnnnnnnnnnNNNNN', '....tttttnnnnnnnNNENEN', '....NNNttttnNNNNNNNNNN', '...NNN....NNNN........'],
    pig: ['..P.PP..............', '..PPppp.............', '.pppppppppppppp.....', '.pkpppppppppppppp..P', 'PPpppppppppppppppPP.', 'PNppppppppppppppp.P.', 'PPppppppppppppppp...', '.lppppppppppppppp...', '...ppplllllllppp....', '...pp.PP...PP.pp....', '...pp.PP...PP.pp....', '...NN.NN...NN.NN....'],
    donkey: ['..E..E................', '.eE.eE................', '.el.el................', '.ee.ee................', '..eeeeEE..............', '.eewweeEE.............', '.eewkeeeEE............', 'eeeeeeeeeEE...........', 'wwweeeeeeeEeeeeeeee...', 'wkw.eeeeeeeeeeeeeeee..', 'www..eeeeeeeeeeeeeeeE.', '......eeeeeeeeeeeeee.E', '......eeeeeeeeeeeeee.E', '......ewwwwwwwwwwwee.E', '......ee.EE..EE..ee...', '......ee.EE..EE..ee...', '......ee.EE..EE..ee...', '......ee.EE..EE..ee...', '......EE.EE..EE..EE...'],
    mole: ['......aaaaaaa....', '....aaaaaaaaaaa..', '..aaaaaaaaaaaaaa.', '.akaaaaaaaaaaaaaa', 'pAaaaaaaaaaaaaaap', 'ppAAaaaaaaaaaaaa.', '..ppppAAAAAAaaa..', '..pppp.....pp....'],
    mouse: ['..PP.PP.........', '.PppPppP........', '.PppPppP........', '..tttttttt......', '.tkttttttttt....', 'ptttttttttttt..p', '.wwttttttttttpp.', '...wwwwwwtttp...', '...pp....pp.....'],
    pheasant: ['...ddd......................', '..ddddd.....................', 'YYrrkdd.....................', '.Yrrrdd.....................', '..ddddd.....................', '..wwwww.....................', '..oOooooooooo...............', '.oooOoooNoooooo.............', '.oooooNooooNooooOOO.........', '.oooooooNoooooooooNOOOOO....', '..ooooooooooNooooOOOONOOOONO', '...ooooooooooOO.............', '....ooooooo.................', '......Y..Y..................', '.....YY.YY..................'],
    pigeon: ['...KKK..........', '..KKoKK.........', 'kwKKkKK.........', '..KKKKK.........', '...ddddd........', '...vvvssss......', '..sssssssssss...', '..ssssSSsssSSss.', '..sssssSSsssSSKK', '...sssssssssss..', '....sssssss.....', '......r.r.......', '.....rr.rr......'],
    snail: ['k..k................', 'T..T....nnnnnn......', '.T.T...nTTTTTTn.....', '.TTT..nTnnnnnTTn....', 'TTTTT.nTnTTTnnTn....', 'TkTTT.nTnTnTTnTn....', 'TTTTTTnTnTnnTnTn....', '.TTTTTTnTTTTTTnTTT..', '..tttttttttttttttttt'],
    lady: ['...rrkrr...', '..rkrkrkr..', '.krrrkrrrr.', 'kwkrkkkrkrr', 'kkkrrkrrrrr', '.k.k..k..k.'],
    dragon: ['...ccccc..ccccc....', '..cccccccccccc.....', '...ccccccccc.......', 'gGgBbBbBbBbBbBbBbBb', 'kGgBbBbBbBbBbBbBbB.', '...ccccccccc.......', '....cccccc.........'],
    pill: ['..k.................', '.gGGgg..ggg..gGg....', 'gkgggGggGggGgggGgg..', 'gggggggggggggggggggg', '.K.K.K..K.K..K.K.K..'],
    pupa: ['..N..', '.ggG.', '.gGg.', 'ggggG', 'gyggG', 'gggGG', '.gGG.', '..G..'],
    fly1: ['.ooo.....ooo.', 'oyoroo.ooroyo', 'obrooo.ooorbo', 'oooroo.oorooo', '.oorookoorooo', '..oorokoroo..', '.ooyookooyoo.', '.oOoo.k.ooOo.', '..OO.....OO..'],
    fly2: ['....oo.oo....', '...oyo.oyo...', '...obo.obo...', '...oro.oro...', '...orokoro...', '....rokor....', '...oyokoyo...', '...oOokoOo...', '....O...O....'],
    egg: ['..WWW..', '.wwwWW.', 'wwwwwWW', 'wwwwwWW', '.wwwWW.'], nest: ['.T..T....T..T.T..', 'TyTTyTyTyTyTyTyTT', 'TYTyTYTyTYTyTYTyT', '.YTYTYTYTYTYTYTY.', '...TYTYTYTYTYT...'],
    nettle: ['......g......', '..G.gggg.G...', '..gGgGGggGg..', '.gg.gGGg.ggg.', '....GggG.....', '.G.ggGGggg.G.', '.gGgg.G.gggg.', '.ggg..G...gg.', '..G.gGGGg....', '...ggG.Gggg..', '......G......', '......G......'], daisyp: ['..w.w....w.w...', '.wwyww..wwyww..', '..wyw.w..wyw...', '.w.gw.w.w.gww..', '...g.wyw..g....', '...g..g...g....', '.g.Gg.g..gG.g..', '..gGggGggGGg...', '...GgGGgGG.....'], cloverp: ['..gg.gg..gg.g..', '.gGgGgg.gGgGgg.', '..gGg.g..gGg...', '.gg.Ggg.gg.Ggg.', '..gGg.gGgg.Gg..', '...G..G..GG....', '...GG.G.GG.....'],
    plank: ['TTTTTTTTTTTTTTTTTTTTTT', 'tNtttttttttttttttttNtt', 'tttttTTTTttttttTTTtttt', 'TTTTTTTTTTTTTTTTTTTTTT'],
    crumb: ['..t..', '.tTt.', 'tttTt', '.TT..'], loaf: ['...tttttttt...', '.ttTttTttTttt.', 'ttTttTttTttttt', 'tTttTttTtttttT', 'ttttttttttttTT', '.TTTTTTTTTTTT.'], slice: ['.TTTTTTT.', 'TtwwwwwtT', 'TwwwwwwwT', '.TwwwwwT.', '.TwwwwwT.', '.TTTTTTT.'],
    grapes: ['....G....', '...GG.g..', '.vvvGvvg.', 'vVvvVvvv.', '.vvVvvVv.', '..vvvVv..', '..vVvvv..', '...vvV...', '....v....'], choc: ['NNNNNNNNN', 'NnnNnnNnn', 'NnnNnnNnn', 'NNNNNNNNN', 'rrrrrrrrr', 'rwwwwwwrr', 'rrrrrrrrr', 'RRRRRRRRR'], onion: ['....G....', '....g....', '...TyT...', '..TyyTy..', '.TyTyyTy.', 'TyyTyyTyy', 'TyyTyyTyy', '.yyTyyTy.', '..YYYYY..', '...w.w...'],
    peas: ['........gG', '..ggggggg.', '.gGgGgGgg.', 'ggGgGgGg..', '.gggggg...'],
    basket: ['...TTTTTTTTTT...', '..T..........T..', '.T............T.', 'tTtTtTtTtTtTtTtT', 'TtTtTtTtTtTtTtTt', '.tTtTtTtTtTtTtT.', '.TtTtTtTtTtTtTt.', '..tTtTtTtTtTtT..'], bad: ['r.....r', 'rr...rr', '.rr.rr.', '..rrr..', '.rr.rr.', 'rr...rr', 'r.....r'],
    smoke: ['...SSS...', '.SSsssSS.', 'SsssssssS', 'SssssSssS', '.SsssssS.', '..SSSSS..'], tin: ['.SSSSSS.', 'SssssssS', 'rwrrrrrR', 'rrrrrrrR', 'rrwwwwrR', 'rrrrrrrR', '.SSSSSS.'], shut: ['GGGGGGGG', 'GggggggG', 'GGGGGGGG', 'GggggggG', 'GGGGGGGG', 'GggggggG', 'GGGGGGGG'], bell: ['...YY...', '..yyyY..', '.ywyyyY.', '.ywyyyY.', '.yyyyyY.', 'yyyyyyyY', '...oo...'],
    mudp: ['....NNNNNNNNNNN......', '..NNnnnNNNNNnnNNNN...', 'NNNnnNNNNNNNNNNNNNNN.', '.NNNNNNNnnnNNNNNNNNNN', '...NNNNNNNNNNNNNN....'], hillm: ['.....NNN.....', '...NNnnNNN...', '..NnnNnnNNN..', '.NnnnnNnnnNN.', 'NNnnNnnnNnNNN'], trail: ['..cc.', 'cc...', '...cc', '.cc..'], dollp: ['...kk....', 'rrrrrr.rr', 'rwrrrrrrr', 'rrrrrr.rr', '.k..k....'],
    dam: ['......n..T.......n......', '...nnTTnnnTTnnNnnnTn....', '.TnnnNNnnTTnnnnTTnnnnnT.', 'nnTTnnnnNNnnTTnnnnNNTTnn', 'NNnnnnTTnnnnNNnnTTnnnnNN', '.NNEEnnNNEEnnnEENNnnEEN.'],
  };
  const hash = (a, b) => { const q = Math.sin(a * 12.9 + b * 78.2) * 43758.5; return q - Math.floor(q); };
  const solid = (n, w, d, h, at) => { const cols = Math.floor(512 / w); return [n, Make.pic(w * cols, d * Math.ceil(h / cols), (x, y) => { const l = Math.floor(y / d) * cols + Math.floor(x / w); return l < h ? at(x % w, y % d, l) : null; }), [w, d, h, cols]]; };
  // a little cart on two wheels, solid. hue: its colour, inside: what lies in it
  const cart = (n, hue, inside) => { const q = L => L.map(e => Make.C(e)), P = q(hue), W = q(['#4d2f1f', '#7a5135', '#a87848']), I = q(inside); return solid(n, 44, 26, 24, (x, y, l) => {
    const wheel = (y < 3 || y > 22) && Math.hypot(x - 26, l - 7), edge = x > 8 && (x < 11 || x > 40 || y < 6 || y > 19); if (wheel !== false && wheel < 7.6) return wheel > 5.8 ? W[0] : wheel < 1.8 || Math.abs(x - 26) < .9 || Math.abs(l - 7) < .9 ? W[2] : null;
    if (l === 7 || l === 8) { if (x < 9 && (y === 6 || y === 19)) return W[1]; } if (y < 4 || y > 21 || x < 9) return null; if (l === 7) return W[1]; if (l > 7 && l < 17 && edge) return P[(l === 16 ? 2 : 0) + ((x >> 2) + (y >> 2) & 1 && l < 16 ? 1 : 0)]; if (l > 7 && l < 14 + hash(x >> 2, y >> 2) * 4 && !edge) return I[hash(x >> 2, (y >> 2) + l) * I.length | 0]; return null; }); };
  const pics = () => { const N = typeof LANDS7PICS === 'undefined' ? [] : LANDS7PICS.app(), M = Object.fromEntries(N), swap = {}; for (const k in DRAWN) { const q = M[DRAWN[k] + 'stand-side']; swap[`l7-${k}-front`] = q; swap[`l7-${k}-turn`] = { ...q, d: q.d.map((_, i) => q.d[i - i % q.w + q.w - 1 - i % q.w]) }; } return [...N, ...pics0().map(([n, q]) => [n, swap[n] || q])]; };
  const pics0 = () => [...Object.entries(G_).map(([n, L]) => { const w = Math.max(...L.map(q => q.length)); return ['l7-' + n + '-front', Make.grid(L.map(q => q.padEnd(w, '.')), C)]; }), ...Object.entries(G_).filter(([n]) => ANIMAL[n]).map(([n, L]) => { const w = Math.max(...L.map(q => q.length)); return ['l7-' + n + '-turn', Make.grid(L.map(q => [...q.padEnd(w, '.')].reverse().join('')), C)]; }),
    cart('l7-cart', ['#b07840', '#c88c50', '#e2b57c'], ['#d9a04c', '#c88a3c', '#e6bd72']), cart('l7-pump', ['#c4343a', '#a82c32', '#ffd35a'], ['#6cc0ea', '#8ad2f2', '#4ea8d8'])];

  /* ---------- the small animals ---------- */
  // how high the pictures come over the head
  const ANIMAL = { beaver: 17, pig: 20, donkey: 35, mole: 12, mouse: 15, pheasant: 21, pigeon: 14, snail: 12, lady: 8, dragon: 10, pill: 8, fly1: 11, fly2: 11 };
  const DRAWN = typeof LANDS7PICS === 'undefined' ? {} : { beaver: 'l7bv-', pig: 'l7pg-', donkey: 'l7dn-', mole: 'l7mo-', mouse: 'l7ms-', pheasant: 'l7ph-', pigeon: 'l7pn-' };

  /* ---------- the missions ---------- */
  function quests(E) {
    const { talk, pick, tell, secs, until, goal, spots, reach, send, follow, dog, fly, prop, unprop, hearts, by, d, K, X, go_, beep, face, walk, look, dist, say, hop } = E, r = (a, b) => a + Math.random() * (b - a), near = World3.near, at = (x, z) => near(x, z), later = E.later, good = () => MiniGames.api.snd.good();
    // the camera turns to what matters, he sits down to watch it, and his friends sit on his other side
    const ME = Object.keys(PALS).concat('captain', 'frost');
    const see = (q, off = dist(q, d) < 70 ? .72 : .36) => { K.stop?.(); d.p = 'sit'; face(q, off); const w = Math.atan2(q.x - d.x, d.z - q.z); let i = 0; for (const k of ME) { const a = dog(k); if (!a || a.at0 || a.drive || a.ph === 'home') continue; const m = 44 + i++ * 36; send(k, d.x - Math.cos(w) * m + Math.sin(w) * 10, d.z - Math.sin(w) * m - Math.cos(w) * 10, 150); } };
    const Q = () => E.Q, fast = () => E.fast, still = () => E.still, each = f => { (Q().each ||= []).push(f); return f; }, off = f => { if (Q()?.each) Q().each = Q().each.filter(q => q !== f); };
    const beast = (k, q, o = {}) => { const a = { k, x: q.x, z: q.z, h: -1.57, p: 'stand', y: 0, o: {}, high: ANIMAL[k] || 14, beast: 1, ...o }; (Q().beasts ||= []).push(a); K.dirty(); return a; }, gone = a => { Q().beasts = Q().beasts.filter(q => q !== a); K.dirty(); };
    const emo = (a, L, stay = 1.8) => say(a, L, { high: a.high || a.o?.high || 16, stay }), puff = (q, n = 5, k = 'puff2') => { for (let i = 0; i < n; i++) K.bit(k, q.x + r(-10, 10), r(2, 8), q.z, r(12, 24), .6); }, mid = (a, b, u) => ({ x: a.x + (b.x - a.x) * u, z: a.z + (b.z - a.z) * u });
    const go = (a, p, v) => dt => walk(a, p, v, dt), all = (...L) => { const D = L.map(() => 0); return dt => { L.forEach((f, i) => { if (!D[i]) D[i] = f(dt) ? 1 : 0; }); return D.every(Boolean); }; };
    // it walks behind Max to a place. stop(a, dt): true when it does not want to go on
    function* bring(a, to, w, o = {}) { goal(w, () => to); yield dt => { const e = dist(a, d), q = by(24, 16); if (o.stop?.(a, dt)) look(a, d, dt); else if (e > (o.gap || 34)) walk(a, q, Math.min(o.v || 150, 30 + e * 1.8), dt); else { a.p = 'stand'; look(a, d, dt); } return dist(d, to) < (o.near || 44) && e < 90; }; E.quiet(); }
    // slowly, with something on his nose. Too fast: it waits, and says so
    function* softly(p, to, w, o) { let hush = 0; E.carry(p); goal(w, () => to); yield dt => { hush -= dt; if (fast() > (o.max || 105) && hush < 0) { hush = 2.6; emo({ x: d.x, z: d.z, high: 34, o: {} }, 'scared', 1.2); beep(260, .14, 'triangle', .05, 170); K.stop?.(); if (o.say) tell(o.who, o.say); } return dist(d, to) < (o.near || 34); }; E.quiet(); }
    // two or three things he can choose, lying on the ground: he goes to one
    const ring = (c0, n, l, a0 = 0) => Array.from({ length: n }, (_, i) => at(c0.x + Math.sin(a0 + i / n * 6.283) * l, c0.z + Math.cos(a0 + i / n * 6.283) * l * .8));

    return {
      /* ---------- the lake ---------- */
      dam: {
        place: 'lake', who: 'captain', friends: ['captain'], needs: ['lakeball'], n: 'Sticks for the dam', icon: 'wd-stick', suit: 'beaver', thanks: 'The beaver gave you this',
        ask: [['captain', 'MAX! The beaver’s building a dam.'], ['captain', 'It uses sticks and mud, but the sticks keep floating away!']], yes: 'Let’s get them!',
        *run() {
          const D = E.spotWet(-52, 1566), dam = prop('l7-dam', D, { front: -2 }), b = beast('beaver', E.spotWet(-34, 1580), { wet: 1 }), S_ = [[-170, 1640], [40, 1690], [170, 1630]].map(([x, z]) => prop('wd-stick', E.spotWet(x, z), { drift: r(0, 6) })), land = { x: b.x, z: b.z };
          each(dt => { for (const p of S_) if (!p.got) { p.drift += dt; p.x += Math.sin(p.drift * .7) * 7 * dt; p.z += Math.cos(p.drift * .5) * 4 * dt; } }); follow('captain'); emo(b, ['wd-stick' in ATLAS.r ? 'sad' : 'sad'], 3); face(b, .3);
          for (let i = 0; i < 3; i++) {
            const left = () => S_.filter(p => !p.got).sort((a, b) => dist(a, d) - dist(b, d))[0]; let p; goal(`Swim to a stick, ${i + 1} of 3`, left); yield () => (p = left()) && dist(p, d) < 26; p.got = 1; E.carry(p); if (!i) tell('captain', 'Good! Now take it to the beaver.');
            yield* go_(() => land, 'Take it to the beaver', 40); E.drop(p, b); yield fly(p, () => ({ x: D.x + (i - 1) * 12, z: D.z }), .5, 20, 9 + i * 3); beep(300 + i * 60, .1, 'square', .03, 200); emo(b, i < 2 ? 'happy' : ['happy', 'heart']); hearts(b, 3); yield secs(.7);
          }
          see(b); yield* talk([['captain', 'Look! The dam is holding the water back.'], ['captain', 'Perfect! A beaver’s front door is under the water.']]);
        },
      },
      wings: {
        place: 'lake', who: 'captain', friends: ['captain'], needs: ['dam'], n: 'Who splashed me?', icon: 'em-drop', suit: 'dragonfly', thanks: 'The dragonfly gave you this',
        ask: [['captain', 'Oops. I think I did when I shook my coat.'], ['captain', 'And there was a brand new dragonfly sitting there!'], ['captain', 'It can’t fly until its wings are dry.']], yes: 'Let me see',
        *run() {
          const P = at(-112, 1486), stone = at(120, 1440), a = beast('dragon', P, { y: 2 }), s = prop('em-g-stone', stone); face(a, .3); emo(a, ['sad', 'drop'], 3); yield* go_(() => a, 'Go to the dragonfly', 36);
          yield* talk([['captain', 'It’s too wet and shady here.'], ['captain', 'Carry it to that warm stone. Gently!']]); send('captain', stone.x + 44, stone.z + 10, 90);
          each(() => { if (a.ride) { a.x = d.x + Math.sin(d.h) * 12; a.z = d.z - Math.cos(d.h) * 12; a.y = d.p === 'sit' ? 26 : 22; } }); a.ride = 1; const ghost = prop('em-g-leaf', d); yield* softly(ghost, stone, 'Walk slowly to the stone', { who: 'captain', say: 'Gently! It’s holding on tight.' });
          unprop(ghost); a.ride = 0; Object.assign(a, { x: s.x, z: s.z + 2, y: 9 }); K.dirty(); tell('captain', 'Now sit still and let the sun dry it off.'); see(a); goal('Stand still', () => a); let t = 0; yield dt => { if (still() > .5) t += dt; if (Math.random() < dt * 2) K.bit('star', a.x + r(-10, 10), 16, a.z, 14, .7); return t > 4; }; E.quiet();
          emo(a, 'happy', 1.4); good(); let u = 0; yield dt => { u += dt; a.x = s.x + Math.sin(u * 2.4) * 34 * Math.min(1, u); a.z = s.z + Math.cos(u * 1.7) * 18 * Math.min(1, u); a.y = 9 + u * 9 + Math.sin(u * 5) * 4; a.h = Math.cos(u * 2.4) > 0 ? 1.57 : -1.57; return u > 3.6; }; hearts(a, 4);
          yield* talk([['captain', 'It flies!'], ['captain', 'Next time I’ll shake over there.']]); follow('captain');
        },
      },
      /* ---------- the meadow ---------- */
      shh: {
        place: 'meadow', who: 'dash', friends: ['dash'], n: 'Shh, in the grass', icon: 'em-shh', suit: 'pheasant', thanks: 'The pheasants gave you this',
        ask: [['dash', 'Hello, MAX! I run here every day.'], ['dash', 'But look. A bird is sitting on the ground.'], ['dash', 'Is that a nest?']], yes: 'Let’s have a look',
        *run() {
          const N = at(-1400, 1250), nest = prop('l7-nest', N), hen = beast('pheasant', { x: N.x, z: N.z - 3 }, { y: 3 }), W = spots([[-1300, 1300], [-1330, 1190], [-1430, 1160], [-1510, 1220]]); face(N, .2); emo(hen, 'eyes', 2); yield secs(1);
          yield* talk([['dash', 'She’s keeping her eggs warm. Let’s go around her.'], ['dash', 'Tiptoe! If we run, she’ll fly off.']]);
          let i = 0, bad = 0; while (i < W.length) { goal(`Walk round her, slowly, ${i + 1} of ${W.length}`, () => W[i]); send('dash', W[i].x + 26, W[i].z + 6, 80); let up = 0; yield dt => { if (fast() > 112 && dist(d, N) < 190 && !up) { up = 1; return true; } return dist(d, W[i]) < 34; };
            if (up) { E.quiet(); bad++; emo(hen, 'scared', 1.4); beep(620, .3, 'sawtooth', .03, 300); hen.y = 12; K.stop?.(); yield secs(.5); hen.y = 3; tell('dash', bad % 2 ? 'Shh! Slowly.' : 'Tiny steps, like a cat.'); yield () => still() > .8; emo(hen, 'eyes', 1); continue; }
            beep(520 + i * 100, .1, 'sine', .05, 700 + i * 100); i++; }
          E.quiet(); see(N); tell('dash', 'Now look. Something moves!'); yield secs(2); beep(1500, .07, 'sine', .04, 1900); nest.hide = 0; const Y = [0, 1, 2].map(i => beast('chick', { x: N.x - 14 + i * 14, z: N.z + 8 }, { dl: 1, high: 14 })); later(300, () => beep(1700, .07, 'sine', .04, 2000)); emo(hen, 'heart', 2.4); hearts(hen, 5); each(dt => Y.forEach((c, i) => { c.w0 = (c.w0 || i) + dt; c.y = Math.abs(Math.sin(c.w0 * 5)) * 2; }));
          yield secs(1.6); yield* talk([['dash', 'Three little ones!'], ['dash', 'I’ll go and run over there. There’s plenty of grass.']]); follow('dash');
        },
      },
      hungry: {
        place: 'meadow', who: 'dash', friends: ['dash'], needs: ['shh'], n: 'Always hungry', icon: 'em-g-leaf', suit: 'butterfly', thanks: 'The butterfly gave you this',
        ask: [['dash', 'Something fell on my nose. It’s green.'], ['dash', 'It’s got lots of legs, and it’s hungry!']], yes: 'Let’s find some food',
        *run() {
          const a = beast('pill', { x: dog('dash').x + 20, z: dog('dash').z + 12 }), L = spots([[-1420, 1310], [-1210, 1330], [-1330, 1220]]), N = ['l7-daisyp', 'l7-cloverp', 'l7-nettle'], P = L.map((q, i) => prop(N[i], q)); each(() => { if (a.ride) { a.x = d.x + Math.sin(d.h) * 9; a.z = d.z - Math.cos(d.h) * 9; a.y = d.p === 'sit' ? 27 : 23; } });
          yield* go_(() => a, 'Go to the caterpillar', 34); a.ride = 1; emo(a, 'happy', 1.4); tell('dash', 'It’s sitting on you! What does it like to eat?'); follow('dash');
          const T = [['Flowers?', 'No. It looks away.'], ['Clover?', 'No. Not one bite.'], ['Nettles? Ouch!', 'Look! It won’t stop eating!']]; let n = 0, last = null; const left = [0, 1, 2]; while (left.length) { const w = left.length === 1 ? 'Try the last plant' : `Try a plant, ${n + 1} of 3`; goal(w, () => L[left.slice().sort((p, q) => dist(L[p], d) - dist(L[q], d))[0]]); let i; yield () => (i = left.find(i => dist(L[i], d) < 36)) !== undefined; E.quiet(); n++; left.splice(left.indexOf(i), 1); K.stop?.(); tell('dash', T[i][0]); yield secs(1.5);
            if (i === 2) { a.ride = 0; Object.assign(a, { x: L[2].x, z: L[2].z + 3, y: 8 }); for (let j = 0; j < 4; j++) { beep(700, .04, 'square', .03, 500); K.bit('leafbit', a.x, 14, a.z, 16, .8); yield secs(.35); } emo(a, ['happy', 'heart'], 2); tell('dash', T[2][1]); yield secs(2); break; } emo(a, 'sad', 1.4); tell('dash', T[i][1]); yield secs(1.6); }
          gone(a); const p = prop('l7-pupa', { x: L[2].x + 5, z: L[2].z + 3 }, { y: 8 }); yield* talk([['dash', 'Now it’s changing inside a little green case.'], ['dash', 'We’ll come back in two weeks.']]);
          E.fade('Two weeks later'); yield secs(2.6); Object.assign(d, at(L[2].x - 40, L[2].z + 26)); K.stop?.(); face(p, .2); yield secs(1); for (let i = 0; i < 3; i++) { p.x += i & 1 ? -2 : 2; beep(400 + i * 90, .05, 'triangle', .04); K.dirty(); yield secs(.4); } unprop(p); const f = beast('fly1', { x: L[2].x, z: L[2].z + 3 }, { y: 14 }); puff(f, 4, 'star'); good(); let u = 0;
          each(dt => { u += dt; f.k = (u * 7 | 0) & 1 ? 'fly2' : 'fly1'; f.x += (d.x + Math.sin(u * 1.3) * 34 - f.x) * dt * 2; f.z += (d.z - 14 + Math.cos(u * 1.9) * 14 - f.z) * dt * 2; f.y = 30 + Math.sin(u * 3.1) * 8; }); tell('dash', 'So that’s what it was turning into!'); yield secs(3.4); hearts(f, 5); yield* talk([['dash', 'I run, it flies. Fair enough!']]);
        },
      },
      /* ---------- the farm ---------- */
      piglet: {
        place: 'farm', who: 'fly', friends: ['fly'], n: 'The missing piglet', icon: 'em-eyes', suit: 'pig', thanks: 'The piglet gave you this',
        ask: [['fly', 'Six, seven, eight, nine. Oh!'], ['fly', 'There should be ten piglets. I only count nine!'], ['fly', 'Hello, MAX. Can you help me look?']], yes: 'Let’s find it!',
        *run() {
          const H = [[1400, 1496], [1312, 1452], [1452, 1520]].map(([x, z]) => at(x, z)), M = at(1300, 1250), a = beast('pig', { x: H[0].x, z: H[0].z }, { hid: 1 }), oink = () => { beep(260, .09, 'sawtooth', .04, 190); later(140, () => beep(300, .12, 'sawtooth', .04, 170)); }; follow('fly'); let c0 = 0; const s = each(dt => { if (a.hid && (c0 -= dt) < 0) { c0 = 1.7; oink(); K.bit('leafbit', a.x + r(-8, 8), 12, a.z, 18, .9); } });
          for (let i = 0; i < 3; i++) { a.x = H[i].x; a.z = H[i].z; goal(['Something says oink! Look there', 'It ran behind the next hay bale!', 'There it is again'][i], () => a); yield () => dist(a, d) < 44; E.quiet(); a.hid = 0; a.y = 0; oink(); emo(a, i < 2 ? 'laugh' : 'bang', 1.2); hop(a, 2); yield secs(.6); if (i < 2) tell('fly', ['It thinks this is a game!', 'It’s so fast on those little legs!'][i]); const to = i < 2 ? H[i + 1] : M; let t = 0; yield dt => (t += dt) > 7 || walk(a, to, 190, dt); if (i < 2) { a.hid = 1; c0 = .4; } }
          off(s); prop('l7-mudp', M, { front: -8, shade: 0 }); a.y = -3; a.mud = 1; tell('fly', 'It’s in the mud! Pigs do that to stay cool.'); yield* go_(() => M, 'Go to the mud', 46); for (let i = 0; i < 9; i++) K.bit('mudbit' in ATLAS.r ? 'mudbit' : 'puff2', M.x + r(-14, 14), r(4, 12), M.z, r(22, 40), .7); emo(a, 'laugh', 1.4); beep(200, .16, 'sine', .05, 90); see(a); yield* talk([['fly', 'Now we’re all brown.'], ['fly', 'Walk home and it’ll follow you.']]);
          a.y = 0; yield* bring(a, at(1420, 1370), 'Walk home, not too fast', { v: 160 }); see(a); emo(a, 'heart', 2); oink(); hearts(a, 5); yield* talk([['fly', 'Eight, nine, ten!'], ['fly', 'Now I can sleep. No, wait, I’d better count again.']]);
        },
      },
      fence: {
        place: 'farm', who: 'fly', friends: ['fly'], needs: ['piglet'], n: 'Two friends', icon: 'em-carrot', suit: 'donkey', thanks: 'The donkeys gave you this',
        ask: [['fly', 'Listen. The donkey keeps calling.'], ['fly', 'Its friend has wandered off.'], ['fly', 'Donkeys hate being alone.']], yes: 'Let’s bring it back',
        *run() {
          const H = at(1490, 1390), F = at(1220, 1230), a = beast('donkey', H), b = beast('donkey', F, { h: 1.57 }), hee = v => { beep(520, .2, 'sawtooth', .035 * v, 640); later(240, () => beep(330, .3, 'sawtooth', .035 * v, 250)); }; let c0 = 0; each(dt => { if (!a.ok && (c0 -= dt) < 0) { c0 = 5; hee(1); emo(a, 'sad', 1.6); } }); face(a, .2); yield secs(1.6); follow('fly');
          yield* go_(() => b, 'Find the other donkey', 52); emo(b, 'ask', 1.4); hee(.8); yield* talk([['fly', 'It likes to think before it walks.'], ['fly', 'If it stops, wait. Don’t pull.']]);
          let run = 0, stops = 0, wait = 0, told = 0; yield* bring(b, { x: H.x - 40, z: H.z + 6 }, 'Take it back to its friend', { v: 110, gap: 40, stop: (q, dt) => { if (wait) { q.p = 'stand'; if (still() > 1.1) { wait = 0; run = 0; hop(q, 1); emo(q, 'happy', 1); beep(520, .1, 'sine', .05, 780); } return 1; } run += dist(q, d) > 40 ? dt : 0; if (stops < 3 && run > 1.5) { stops++; wait = 1; emo(q, 'ask', 2); if (!told++) tell('fly', 'It stops. Stand still and wait.'); return 1; } return 0; } });
          a.ok = 1; see(a); yield all(go(b, { x: H.x - 26, z: H.z + 2 }, 90)); b.h = 1.57; a.h = -1.57; hee(1); later(500, () => hee(.9)); emo(a, ['happy', 'heart'], 2.4); emo(b, 'heart', 2.4); hearts(mid(a, b, .5), 7); yield secs(1.8); yield* talk([['fly', 'Hear that? Now it’s quiet.'], ['fly', 'Two are better than one.']]);
        },
      },
      /* ---------- the garden ---------- */
      notme: {
        place: 'garden', who: 'button', friends: ['button'], n: 'Not me!', icon: 'l7-hillm', suit: 'mole', thanks: 'The mole gave you this',
        ask: [['button', 'Psst! Hello, MAX. I’m Button.'], ['button', 'There are holes in your garden. Not me!'], ['button', 'Honestly! It wasn’t me this time.']], yes: 'Who was it?',
        *run() {
          const L = spots([[90, 640], [190, 610], [250, 690]]), P = L.map(q => prop('l7-hillm', q)); follow('button'); let i = 0; const T = ['That’s not a hole. It’s a little hill!', 'And there are no paw prints. So who made it?', 'It’s fresh! Shh, there’s something down there!'];
          yield* reach(L, i => `Sniff at the little hills, ${i + 1} of 3`, function* () { E.sniff(); tell('button', T[i++]); yield secs(1.6); }, 'here');
          const W = spots([[180, 760], [100, 800], [230, 820], [150, 700]]), hill = prop('l7-hillm', W[0]); let n = 0, t = 0; const rum = each(dt => { t += dt; if (Math.random() < dt * 9) puff(hill, 1); if (Math.random() < dt * 4) beep(120, .05, 'triangle', .05, 80); hill.y = (t * 9 | 0) & 1; K.dirty(); }); tell('button', 'It digs! Follow it!');
          for (const [j, w] of W.entries()) { Object.assign(hill, { x: w.x, z: w.z }); P.push(prop('l7-hillm', { x: w.x, z: w.z })); goal(`Run to where the ground is moving, ${j + 1} of ${W.length}`, () => hill); yield () => dist(d, hill) < 40; beep(420 + j * 90, .1, 'sine', .05, 600 + j * 90); }
          off(rum); unprop(hill); E.quiet(); K.stop?.(); send('button', W[3].x + 48, W[3].z + 6); yield* pick('button', 'It’s right here! What do we do?', [['Sit very still', 1]]); see(W[3]); goal('Stand still', () => W[3]); yield secs(.4); yield () => still() > 2.4; E.quiet(); const a = beast('mole', { x: W[3].x, z: W[3].z + 4 }, { y: -4 }); puff(a, 6); let u = 0; yield dt => { u += dt; a.y = -4 + Math.min(1, u) * 4; return u > 1; }; emo(a, 'ask', 1.4); yield secs(1.4);
          yield* talk([['button', 'A mole! Its paws are like little shovels!'], ['button', 'It’s looking for worms down there.']]); emo(a, ['happy', 'heart'], 2); hearts(a, 5); yield* talk([['button', 'See? It wasn’t me!'], ['button', 'Well, the big hole was me.']]);
        },
      },
      snail: {
        place: 'garden', who: 'button', friends: ['button'], needs: ['notme'], n: 'Good night, garden', icon: 'em-zz', suit: 'snail', thanks: 'The snail gave you this',
        ask: [['button', 'It’s been raining, so the snail is out for a walk.'], ['button', 'But there are toys in the way!']], yes: 'Let’s tidy up',
        *run() {
          const B = at(150, 800), S0 = at(70, 720), S1 = at(290, 720), a = beast('snail', S0, { h: 1.57 }), bas = prop('l7-basket', B), n = ['em-ball', 'em-bone', 'l7-dollp'], P = n.map((k, i) => prop(k, at(120 + i * 55, 722))); let halt = 0, tr = 0, say_ = 0; follow('button'); face(a, .2);
          each(dt => { const p = P.find(p => !p.got && p.x > a.x && p.x - a.x < 20); say_ -= dt; if (p || a.done) { if (p && say_ < 0) { say_ = 4; emo(a, 'ask', 1.6); } return; } if (a.x < S1.x) { a.x += dt * 7; K.dirty(); if (a.x - tr > 9) { tr = a.x; prop('l7-trail', { x: a.x - 14, z: a.z + 2 }, { front: -4 }).y = 0; } } });
          for (let i = 0; i < 3; i++) { let p; const next = () => P.find(p => !p.got); goal(`Take a toy, ${i + 1} of 3`, next); yield () => (p = P.find(p => !p.got && dist(p, d) < 28)); p.got = 1; E.carry(p); yield* go_(() => B, 'Bring it to the basket', 36); E.drop(p, B); yield fly(p, () => B, .45, 22, 6); p.hide = 1; beep(400 + i * 90, .1, 'sine', .05, 600 + i * 90); if (i < 2) tell('button', ['One! Look, it’s coming nearer.', 'Two! I helped. A little.'][i]); }
          tell('button', 'All clear! Now let’s just watch.'); goal('Sit with the snail', () => a); yield () => dist(d, a) < 60 && still() > 1; E.quiet(); see(a); yield secs(2.4); a.done = 1; emo(a, 'heart', 2.2); hearts(a, 4); yield* talk([['button', 'It carries its house on its back.'], ['button', 'I carry my bone. Good night, MAX!']]);
        },
      },
      /* ---------- the dog park ---------- */
      shy: {
        place: 'park', who: 'tilly', friends: ['tilly', 'moss'], n: 'The shy dog', icon: 'em-paw', suit: 'moss', thanks: 'Moss gave you this',
        ask: [['tilly', 'Hello, MAX! This is Moss, over there.'], ['tilly', 'Moss is new here and a bit shy.'], ['tilly', 'Do you want to say hello?']], yes: 'Yes!',
        *run() {
          const m = dog('moss'), H = { x: m.x, z: m.z }; m.ph = 'act'; send('tilly', H.x - 130, H.z + 70, 120); let step = 0, told = 0; const R_ = [120, 84, 48];
          while (step < 3) { goal(['Get closer, slowly', 'A bit closer', 'One more step'][step], () => m); let bad = 0; yield dt => { const l = dist(d, m); if (l < 150 && fast() > 118 || l < R_[step] - 26) { bad = 1; return true; } return l < R_[step] + 6 && still() > .3; };
            if (bad) { E.quiet(); emo(m, 'scared', 1.5); beep(260, .14, 'triangle', .05, 170); K.stop?.(); m.h += 2; tell('tilly', told++ ? 'Too fast! Back up a bit.' : 'Moss is looking away. That means “not now”.'); const m_ = Math.max(1, dist(d, m)), back = at(m.x + (d.x - m.x) / m_ * 165, m.z + (d.z - m.z) / m_ * 165); goal('Go back a little', () => back); const l0 = Math.max(dist(d, m), R_[step]); yield () => dist(d, m) > Math.min(150, l0 + 14); E.quiet(); continue; }
            E.quiet(); goal('Stand still', () => m); let t = 0, ran = 0; yield dt => { t += dt; if (fast() > 60) { ran = 1; return true; } return still() > 1.8; }; if (ran) continue; E.quiet(); emo(m, ['ask', 'eyes', 'happy'][step], 1.6); beep(480 + step * 120, .12, 'sine', .05, 700 + step * 120); if (step === 0) tell('tilly', 'Good. Now Moss is looking at you.'); if (step === 1) tell('moss', 'Hm. You’re quiet.'); yield secs(1.7); step++; }
          E.quiet(); d.p = 'sit'; yield go(m, by(28, 2), 60); m.p = 'stand'; E.sniff(); yield secs(1.2); hearts(mid(m, d, .5), 6); yield* talk([['moss', 'You smell of biscuits.'], ['moss', 'Hello, MAX. I’m Moss.'], ['tilly', 'You did it! Now there are three of us.']]); follow('moss'); follow('tilly');
        },
      },
      wild2: {
        place: 'park', who: 'tilly', friends: ['tilly', 'moss'], needs: ['shy'], n: 'Too wild', icon: 'em-bang', suit: 'ladybird', thanks: 'The ladybird gave you this',
        ask: [['tilly', 'Catch me, Moss! Catch me!'], ['moss', 'Wait! There’s something in the grass.'], ['moss', 'It’s a ladybird. We nearly stepped on it!']], yes: 'I’ll guard it',
        *run() {
          const c0 = at(1470, 132), a = beast('lady', c0), A = ['tilly', 'moss'].map(dog), pole = { y: 0 }; let w = 0, on = 1, calm = 0, up = 0; A.forEach(q => { q.ph = 'act'; q.to = null; }); const stalk = prop('l7-daisyp', { x: c0.x + 14, z: c0.z + 1 });
          each(dt => { if (!on) { A.forEach(q => { q.p = 'sit'; q.y = 0; }); return; } w += dt * 1.9; A.forEach((q, i) => { const u = w + i * 2.6; q.drive = (q, dt) => walk(q, World3.near(c0.x + Math.sin(u + .5) * 74, c0.z + Math.cos(u + .5) * 46), 190, dt); }); });
          for (let i = 0; i < 3; i++) { on = 1; let c1 = 0; goal(`Stand beside the ladybird, ${i + 1} of 3`, () => a); if (i) { later(200, () => tell('tilly', ['', 'Again! Again!', 'One more lap!'][i])); yield secs(3.2); } yield dt => { c1 = dist(d, a) < 34 && still() > .5 ? c1 + dt : 0; return c1 > .5; }; E.quiet(); E.woof('max'); on = 0; A.forEach(q => { q.drive = null; q.to = null; emo(q, i ? 'zz' : 'ask', 1.6); }); K.stop?.(); d.p = 'sit'; if (!i) tell('moss', 'Oh, you’re right. Time for a rest.');
            const from = { x: a.x, z: a.z, y: a.y }, u1 = (i + 1) / 3; let t = 0; yield dt => { t += dt; const u = Math.min(1, t / 2.2); a.x = from.x + (stalk.x - from.x) * Math.min(1, u * 2); a.y = from.y + (18 * u1 - from.y) * u; K.dirty(); return t > 2.6; }; beep(600 + i * 120, .1, 'sine', .05, 900 + i * 120); if (dist(d, a) < 60) K.stop?.(); }
          A.forEach(q => { q.drive = null; }); see(stalk); emo(a, 'happy', 1.2); let t = 0; const s = { x: a.x, z: a.z, y: a.y }; yield dt => { t += dt; a.x = s.x + Math.sin(t * 3) * 22 * Math.min(1, t); a.z = s.z + Math.cos(t * 2.1) * 10 * Math.min(1, t); a.y = s.y + t * 11; return t > 3; }; hearts(a, 4); yield* talk([['moss', 'Look, it’s climbing up. And off it goes!'], ['tilly', 'I need a rest too. Puff!']]); A.forEach(q => follow(q.k));
        },
      },
      /* ---------- the town ---------- */
      makeway: {
        place: 'town', who: 'ember', friends: ['ember'], n: 'Make way!', icon: 'l7-bell', suit: 'dalmatian', thanks: 'Ember gave you this',
        ask: [['ember', 'MAX! The bin over there is smoking!'], ['ember', 'I’ve got the water cart, but the street is too busy!'], ['ember', 'Run ahead and bark so everyone moves!']], yes: 'I’ll run ahead!',
        *run() {
          const e = dog('ember'), bin = { x: 1544, z: -1236 }, c = { x: e.x - 34, z: e.z, n: 'l7-pump' }, sm = prop('l7-smoke', { x: bin.x, z: bin.z + 2 }, { y: 22 }), W = spots([[1330, -1196], [1420, -1160], [1500, -1200]]), B = [beast('pigeon', W[0]), beast('pigeon', { x: W[0].x + 14, z: W[0].z + 8 }, { h: 1.57 }), beast('pigeon', { x: W[0].x - 12, z: W[0].z + 10 })], D = dog('duke'); let t = 0, st = 0; e.ph = 'act'; e.at0 = 1; Q().cart = c;
          each(dt => { t += dt; sm.y = 22 + (t * 14 % 26); sm.x = bin.x + Math.sin(t * 3) * 3; if (!st) K.dirty(); const l = Math.hypot(e.x - c.x, e.z - c.z); if (l > 34) { c.x += (e.x - c.x) * (1 - 34 / l); c.z += (e.z - c.z) * (1 - 34 / l); c.a = Math.atan2(e.x - c.x, e.z - c.z); } }); Object.assign(e, at(1236, -1190)); c.x = e.x - 34; c.z = e.z; c.a = 1.57; if (D) { D.ph = 'act'; Object.assign(D, W[1]); D.to = null; D.drive = q => { q.p = 'sleep'; q.y = 0; }; } const cat = beast('mouse', W[2]);
          const T = [['Pigeons in the road!', 'bang'], ['Duke is asleep in the road!', 'zz'], ['There’s a mouse in the road!', 'ask']], S_ = ['Whoosh! Thank you, MAX!', 'Good! On we go!', 'The street is free!'];
          for (let i = 0; i < 3; i++) { goal(T[i][0], () => W[i]); yield () => dist(d, W[i]) < 54; E.quiet(); K.stop?.(); yield* pick('max', T[i][0] + '.', [['Bark!', 1]]); E.woof('max'); d.p = 'bow'; yield secs(.4);
            if (i === 0) { B.forEach((b, j) => { b.fl = 1; let u = 0; each(dt => { u += dt; b.x += (j - 1) * 40 * dt; b.y = u * 70; b.z -= dt * 30; if (u > 2.4) b.hid = 1; }); }); beep(700, .3, 'triangle', .04, 1200); } if (i === 1 && D) { D.drive = null; D.p = 'stand'; hop(D, 1); tell('duke', 'What? Who? Oh. Puff.'); D.to = at(1400, -1212); D.v = 60; yield secs(1.6); } if (i === 2) { emo(cat, 'scared', .8); yield go(cat, at(1470, -1236), 150); cat.hid = 1; }
            tell('ember', S_[i]); yield go(e, World3.near(W[i].x + (i < 2 ? 0 : -6), W[i].z + 6), 170); }
          yield go(e, at(bin.x - 26, bin.z + 26), 170); yield* go_(() => bin, 'Go to the bin', 56); see(bin); tell('ember', 'Water!'); for (let i = 0; i < 26; i++) { for (let j = 0; j < 2; j++) K.bit('pour-w', bin.x + r(-6, 6), r(24, 34), bin.z + r(-2, 4), r(8, 20), .5); if (i % 4 === 0) beep(900 - i * 14, .08, 'sine', .03, 300); yield secs(.07); } st = 1; sm.hide = 1; puff({ x: bin.x, z: bin.z }, 8); good(); hearts(e, 5);
          yield* talk([['ember', 'The fire’s out!'], ['ember', 'Dogs like me used to run beside the fire engines.'], ['ember', 'Today that was you!']]); follow('ember'); if (D) D.ph = 'home', D.back = 1;
        },
      },
      loud: {
        place: 'town', who: 'duke', friends: ['duke'], needs: ['makeway'], n: 'So loud!', icon: 'em-note', suit: 'pigeon', thanks: 'The pigeon gave you this',
        ask: [['duke', 'Clack! Bang! Ding! I can’t sleep.'], ['duke', 'And the pigeon can’t go to its nest.'], ['duke', 'What is it, MAX?']], yes: 'I’ll find it!',
        *run() {
          const N = at(1366, -1236), nest = prop('l7-nest', N), a = beast('pigeon', at(1420, -1150)), L = spots([[1250, -1200], [1510, -1160], [1440, -1236]]), P = ['l7-tin', 'l7-shut', 'l7-bell'].map((n, i) => prop(n, L[i], { y: i ? 14 : 0 })), S_ = [[240, 'square', 'It’s a tin rolling in the wind.', 'Put a paw on it'], [150, 'sawtooth', 'It’s the shutter banging.', 'Push it shut'], [1150, 'triangle', 'A bell on a string.', 'Hold it']]; let t = 0; const quiet = [0, 0, 0]; follow('duke'); emo(a, 'scared', 3);
          each(dt => { const n = t * 2.2 | 0; t += dt; if ((t * 2.2 | 0) !== n) { const i = (t * 2.2 | 0) % 3; if (!quiet[i]) { const v = Math.max(.15, 1 - dist(d, L[i]) / 420) * .09; beep(S_[i][0], .1, S_[i][1], v * (i === 2 ? 1 : .6), S_[i][0] * .7); emo({ x: P[i].x, z: P[i].z, high: 20 + P[i].y }, 'note', .5); } } P.forEach((p, i) => { if (!quiet[i]) p.x = L[i].x + Math.sin(t * (i ? 14 : 3)) * (i ? 1.5 : 12); }); K.dirty(); }); let n = 0;
          while (n < 3) { const left = [0, 1, 2].filter(i => !quiet[i]); goal(`What makes that noise? ${n + 1} of 3`, () => L[left.slice().sort((p, q) => dist(L[p], d) - dist(L[q], d))[0]]); let i; yield () => (i = left.find(i => dist(L[i], d) < 40)) !== undefined; E.quiet(); K.stop?.(); yield* pick('max', S_[i][2], [[S_[i][3], 1]]); quiet[i] = 1; n++; beep(300, .12, 'sine', .05, 160); hearts(P[i], 2); tell('duke', ['', 'That’s one!', 'That’s two! Just one more.', 'Aah.'][n]); yield secs(1); }
          see(N); emo(a, 'happy', 1); let u = 0; const s = { x: a.x, z: a.z }; yield dt => { u += dt / 1.8; const k = Math.min(1, u); Object.assign(a, mid(s, N, k)); a.y = 4 + Math.sin(k * Math.PI) * 44; a.h = N.x < s.x ? -1.57 : 1.57; return u >= 1; }; a.y = 5; prop('l7-egg', { x: N.x + 9, z: N.z + 4 }, { front: 3 }); emo(a, 'heart', 2); hearts(a, 5); yield secs(.8); yield* talk([['duke', 'Do you hear that?'], ['duke', 'Nothing at all. Lovely. Zzz.']]);
        },
      },
      /* ---------- the market ---------- */
      cart: {
        place: 'market', who: 'bruno', friends: ['bruno'], n: 'Bruno’s cart', icon: 'l7-basket', suit: 'bernese', thanks: 'Bruno gave you this',
        ask: [['bruno', 'Oh no! My cart fell over.'], ['bruno', 'Everything rolled away!'], ['bruno', 'Quick, MAX, before a dog eats something bad!']], yes: 'I’ll help!',
        *run() {
          const A = at(-110, -1310), B = at(-20, -1296); Q().cart = { n: 'l7-cart', x: -66, z: -1352, a: 1.2 }; const F = [['em-carrot', 1, 'A carrot.'], ['l7-grapes', 0, 'Grapes.'], ['em-apple', 1, 'An apple.'], ['l7-choc', 0, 'Chocolate.'], ['l7-peas', 1, 'Peas.'], ['l7-onion', 0, 'An onion.']], L = spots([[-170, -1290], [60, -1300], [-90, -1236], [130, -1360], [10, -1240], [-190, -1380]]), P = F.map((f, i) => prop(f[0], L[i])); prop('l7-basket', A); prop('l7-basket', B); prop('em-heart', { x: A.x, z: A.z + 3 }, { y: 16 }); prop('l7-bad', { x: B.x, z: B.z + 3 }, { y: 16 });
          face(mid(A, B, .5), .1); yield* talk([['bruno', 'Heart basket: safe for dogs.'], ['bruno', 'Cross basket: bad for dogs.']]); for (let n = 0; n < 6; n++) { const left = () => P.filter(p => !p.got).sort((a, b) => dist(a, d) - dist(b, d))[0]; let p; goal(`Pick something up, ${n + 1} of 6`, left); yield () => (p = left()) && dist(p, d) < 28; p.got = 1; const f = F[P.indexOf(p)]; E.carry(p); tell('max', f[2]);
            for (;;) { goal('Heart or cross?', () => null); let to; yield () => (to = dist(d, A) < 30 ? A : dist(d, B) < 30 ? B : null); E.quiet(); if ((to === A) === !!f[1]) { E.drop(p, to); yield fly(p, () => to, .4, 22, 8); p.hide = 1; beep(480 + n * 60, .1, 'sine', .05, 720 + n * 60); hearts(to, 2); break; } beep(260, .16, 'triangle', .06, 170); emo(dog('bruno'), 'bang', 1.2); tell('bruno', f[1] ? 'Wait! We can eat that one.' : 'No! That makes dogs really ill.'); const w = to; yield () => dist(d, w) > 46; } }
          see({ x: -66, z: -1352 }); yield* talk([['bruno', 'All sorted, and no tummy aches!'], ['bruno', 'The market is open!']]); hearts(dog('bruno'), 4);
        },
      },
      bread: {
        place: 'market', who: 'bruno', friends: ['bruno', 'frost'], needs: ['cart', 'post'], n: 'Who ate the bread?', icon: 'l7-loaf', suit: 'mouse', thanks: 'The mice gave you this',
        ask: [['bruno', 'Look at my bread! Someone’s been nibbling it!'], ['frost', 'It wasn’t me.'], ['bruno', 'Look, a trail of crumbs!']], yes: 'Let’s follow them',
        *run() {
          const L = spots([[-20, -1330], [50, -1290], [130, -1310], [200, -1370], [150, -1440]]), H = { x: L[4].x + 10, z: L[4].z - 12 }, C_ = L.flatMap((q, i) => i ? [mid(L[i - 1], q, .33), mid(L[i - 1], q, .66), q] : [q]).map(q => prop('l7-crumb', q)); prop('wd-hole', H, { shade: 0 }); follow('bruno'); follow('frost'); const eat = each(() => { for (const p of C_) if (!p.hide && dist(p, d) < 22) { p.hide = 1; beep(900, .04, 'sine', .03, 1200); K.dirty(); } });
          yield* reach(L, i => `Follow the crumbs, ${i + 1} of 5`, function* () { E.sniff(); yield secs(.3); }, 'smell', 's'); off(eat); const a = beast('mouse', { x: H.x, z: H.z + 10 }); emo(a, 'scared', 1.8); see(a); yield secs(1); yield* talk([['frost', 'A mouse!'], ['bruno', 'And I can hear babies!']]);
          for (;;) { const q = yield* pick('bruno', 'What can we do?', [['Share', 'share'], ['Bark', 'bark']]); if (q === 'share') break; E.woof('max'); a.hid = 1; K.dirty(); yield secs(.8); yield* talk([['bruno', 'Now it’s hungry and scared.']]); a.hid = 0; emo(a, 'sad', 1.6); yield secs(.8); }
          const B = at(-62, -1330), s = prop('l7-loaf', B, { y: 0 }); yield* go_(() => B, 'Get some bread from Bruno’s cart', 36); E.carry(s); yield* go_(() => H, 'Take it to the mouse', 40); E.drop(s, { x: H.x - 26, z: H.z + 8 }); tell('bruno', 'Now go back a little, and stand still.'); a.hid = 1; let ok = 0; const back = at(s.x - 34, s.z + 92); while (!ok) { goal('Go back and stand still', () => back); yield () => dist(d, s) > 62 && still() > .5; E.quiet(); see(s); yield secs(.7); a.hid = 0; Object.assign(a, { x: H.x, z: H.z + 10 }); let t = 0, ran = 0; yield dt => { t += dt; if (fast() > 60 && dist(d, a) < 110) { ran = 1; return true; } return walk(a, { x: s.x + 10, z: s.z + 2 }, 34, dt) || t > 5; }; if (ran) { emo(a, 'scared', .8); yield go(a, { x: H.x, z: H.z + 10 }, 150); a.hid = 1; tell('frost', 'Shh! It ran back.'); } else ok = 1; }
          const Y = [0, 1, 2].map(i => beast('mouse', { x: H.x + i * 3, z: H.z + 10 }, { small: 1 })); yield all(...Y.map((b, i) => go(b, { x: s.x + (i - 1) * 12, z: s.z + 12 }, 60 + i * 9))); emo(a, ['happy', 'heart'], 2.4); hearts(s, 6); for (let i = 0; i < 4; i++) { beep(1300 + i * 90, .04, 'sine', .03, 1700); K.bit('leafbit', s.x + r(-6, 6), 8, s.z, 14, .6); yield secs(.3); } yield* talk([['frost', 'There’s enough for everybody.'], ['bruno', 'Tomorrow I’ll bake a tiny loaf.']]);
        },
      },
    };
  }

  /* ---------- into the picture, and the clock of the moving things ---------- */
  function join(W) {
    const K = Home.kit, { X, d, c } = K;
    // an animal that has stood still for a moment turns so that you see its face, never only its back
    const face = (a, right) => { const wr = r => Math.atan2(Math.sin(r), Math.cos(r)), dt = Math.min(.1, Math.max(0, K.t - (a.ft_ ?? K.t))); a.ft_ = K.t; if (a.p !== 'stand' || a.still_ == null) { a.still_ = K.t; a.see_ = a.h; }
      if (a.p !== 'stand' || K.t - a.still_ < .6) return a.see_ = a.h; const to = Math.cos(a.h - c.yaw) > -.2 ? c.yaw + (right ? 2.3 : -2.3) : a.h, l = wr(to - a.see_); a.see_ += Math.sign(l) * Math.min(Math.abs(l), dt * 5); return a.see_; };
    { const was = X.tick; X.tick = dt => { const q = W.Q; if (q?.each) for (const f of [...q.each]) f(dt); return was?.(dt) || !!q?.each?.length; }; }
    { const was = X.things; X.things = T => { was?.(T); const q = W.Q; if (!q || K.out !== 2 || X.map) return;
      for (const a of q.beasts || []) { if (a.hid) continue; const D = DRAWN[a.k]; if (a.dl) { T.push({ n: 'dl-' + a.p, h: a.h, x: a.x, z: a.z, y: a.y, solid: 1, star: 1, hot: 1, shade: 6, id: 963 }); continue; }
        // which way it looks on the screen: with one picture for the left and one for the right
        const s = Math.sin(a.h - c.yaw), right = s > .05 ? 1 : s < -.05 ? 0 : a.r_ || 0; a.r_ = right; const w = a.wet && World3.water(a.x, a.z); if (D && ATLAS.r[D + 'stand-front']) T.push({ n: D + a.p, h: face(a, right), x: a.x, z: a.z, y: w ? 0 : a.y, solid: 1, star: 1, hot: 1, shade: w ? 0 : 7, grow: w ? .72 : a.small ? .6 : undefined, id: 963 }); else T.push({ n: `l7-${a.k}${right ? '-turn' : '-front'}`, x: a.x, z: a.z, y: (w ? -2 : a.y) + (a.p !== 'stand' ? 1.5 : 0), solid: 1, star: 1, hot: 1, front: 2, shade: a.y > 6 || w ? 3 : 6, grow: a.small ? .55 : undefined, id: 963 }); }
      if (q.cart) T.push({ n: q.cart.n, x: q.cart.x, z: q.cart.z, a: q.cart.a || 0, y: 0, shade: 0, id: 963, hot: 1 }); }; }
    // the wardrobe says where each new costume comes from
    addEventListener('load', () => { if (typeof Goals === 'undefined') return; const was = Goals.where, IN = { lake: 'at the lake', meadow: 'in the meadow', farm: 'on the farm', garden: 'in the garden', park: 'in the dog park', town: 'in town', market: 'at the market' }; Goals.where = item => { const q = item.startsWith('body-z-') && Object.values(W.QUESTS).find(q => q.suit === item.slice(7)); return q ? `Help ${W.PALS[q.who].n} ${IN[q.place]}` : was(item); }; });
    // two weeks later: the screen goes dark for a moment
    W.E.fade = w => { let o = document.getElementById('l7-fade'); if (!o) { o = document.createElement('div'); o.id = 'l7-fade'; o.style.cssText = 'position:absolute;inset:0;z-index:7;background:#1b2740;color:#fffdf6;display:flex;align-items:center;justify-content:center;font:400 18px/27px var(--p);text-transform:uppercase;text-align:center;opacity:0;transition:opacity .5s steps(5);pointer-events:none'; document.getElementById('app').append(o); } o.textContent = w; requestAnimationFrame(() => { o.style.opacity = 1; }); setTimeout(() => { o.style.opacity = 0; }, 2300); };
  }
  return { PALS, PLACE, TAP, CHAT, quests, pics, join, DRAWN, STAND, ANIMAL };
})();
