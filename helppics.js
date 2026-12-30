// round 47. The small things of the missions (help.js), drawn here in code. They go into the same sheet as the other small pictures (emo.js): em-q-ring, em-q-hoop ...
(() => {
  const C = { ...Emo.C, d: '#b98556', D: '#8a5c38', S: '#9aa7b0', h: '#cfa873', i: '#e6f5fc', I: '#9cc6dd', q: '#4f8a3a', Q: '#386628', m: '#5b4a66' };
  // a round shape: a and b go from -1 to 1, l is 1 at the edge
  const ell = (w, h, f) => Array.from({ length: h }, (_, y) => Array.from({ length: w }, (_, x) => { const a = (x + .5 - w / 2) / (w / 2), b = (y + .5 - h / 2) / (h / 2), l = a * a + b * b; return l <= 1 ? f(a, b, l, x, y) || '.' : '.'; }).join(''));
  const top = (L, n) => L.slice(0, n), dash = (a, b, n) => ((Math.atan2(b, a) / Math.PI + 1) * n / 2 % 1 + 1) % 1;
  const ring = (w, h, x, y) => ell(w, h, (a, b, l) => l > .84 && dash(a, b, 14) < .68 ? b > 0 ? y : x : '');
  const lump = (x, y, z, w = 20, h = 16) => top(ell(w, h, (a, b, l) => l > .8 ? z : b < -.42 && a < .3 ? x : y), h / 2 + 1 | 0);
  const flat = (x, y, z) => { const L = ell(28, 13, (a, b, l) => b < -.35 ? x : y); return [...L.slice(0, 8), ...ell(28, 13, () => z).slice(6, 12)]; };
  const bush = (x, y, z) => { const w = 34, h = 24, B = [[9, 14, 8], [17, 9, 9], [25, 14, 8], [17, 16, 10]]; return Array.from({ length: h }, (_, j) => Array.from({ length: w }, (_, i) => { let k = 9; for (const [a, b, r] of B) k = Math.min(k, Math.hypot(i - a, j - b) / r); if (k > 1) return '.'; return (i * 7 + j * 5) % 11 === 0 ? x : j > 17 ? z : (i * 3 + j * 7) % 13 === 0 ? z : j < 7 && i < 20 ? x : y; }).join('')); };
  const tree = Array.from({ length: 50 }, (_, j) => Array.from({ length: 48 }, (_, i) => { const l = Math.hypot((i - 24) / 23, (j - 14) / 12); if (l < 1 && j < 22) return (i * 5 + j * 3) % 9 === 0 ? 'g' : j > 15 ? 'Q' : (i + j * 2) % 7 === 0 ? 'Q' : 'q'; return i > 21 && i < 27 && j < 47 ? i < 24 ? 'n' : 'N' : '.'; }).join(''));
  const P = {
    'q-ring': ring(96, 46, 'u', 'y'), 'q-ringg': ring(96, 46, 'w', 'g'), 'q-small': ring(48, 24, 'u', 'y'),
    'q-hoop': ell(46, 52, (a, b, l) => l > .7 ? l > .92 ? 'b' : a + b < -.5 ? 'w' : 'c' : ''), 'q-hoopy': ell(46, 52, (a, b, l) => l > .7 ? l > .92 ? 'o' : a + b < -.5 ? 'w' : 'y' : ''),
    'q-mound': lump('h', 'd', 'D'), 'q-snow': lump('w', 'i', 'I', 24, 18), 'q-hole': ell(24, 11, (a, b, l) => l > .66 ? 'D' : 'm'), 'q-ice': ell(34, 15, (a, b, l, x, y) => l > .78 ? 'I' : (x + y * 2) % 9 < 2 ? 'w' : 'i'), 'q-open': ell(34, 15, (a, b, l, x) => l > .78 ? 'w' : b < -.2 ? 'B' : (x % 9) < 3 ? 'c' : 'b'),
    'q-stone': flat('s', 'S', 'e'), 'q-stoney': flat('u', 'y', 'o'), 'q-pad1': flat('p', 'r', 'R'), 'q-pad2': flat('c', 'b', 'B'), 'q-pad3': flat('u', 'y', 'o'), 'q-pad4': flat('w', 'v', 'V'), 'q-padw': flat('w', 'u', 'y'),
    'q-bush': bush('g', 'q', 'Q'), 'q-tree': tree, 'q-under': ell(74, 30, (a, b, l, x, y) => (x + y) % 2 ? 'Q' : ''),
    'q-print': ['.kk..kk.', '.kk..kk.', '........', '..k..k..', '..k..k..'].map(s => s.replace(/k/g, 'I')), 'q-dark': ell(16, 7, () => 'k'), 'q-dark2': ell(26, 11, () => 'k'),
    'q-bump': ['.....w..w......w....', '..w..cc....w..cc..w.', '....cwwc..cc..cwc...', '..cccccccccccccccc..', '.ccwwcccccccccwwccc.', '..bbccccccccccccbb..', '.....bbbbbbbbbb.....'],
    'q-hawk': ['m............................m', 'mmm........................mmm', '.mmmmm........mm........mmmmm.', '..mmmmmmmm...mmmm...mmmmmmmm..', '....mmmmmmmmmmmmmmmmmmmmmm....', '.......mmmmmmmmmmmmmmmm.......', '............mmmmmm............', '.............mmmm.............', '............mmmmmm............', '...........mm.mm.mm...........'],
    'q-bag': ['.w......w..', '.ww....ww..', '..wwwwww...', '.wwwwwwwws.', 'wwwrrrrwwss', 'wwwrwwrwwss', 'wwwrrrrwsss', 'wwwwwwwwsss', '.wwwwwsssS.'], 'q-jelly': ['...pppp...', '..pwwppp..', '.pwpppppp.', '.pppppppR.', 'ppppppppRR', 'pRpRpRpRpR', '.p..p..p..', '.p.p..p...', '..p.p..p..', '..p..p.p..'],
    'q-fly': ['ww...ww', 'cww.wwc', '.ckkkc.', '..kkk..', '...k...'], 'q-nest': ['h.hh.h..hh.hh.hh..hh.h', 'hhdhhhhdhhhhdhhhhdhhhh', 'dhhhhdhhhhdhhhhdhhhhdh', '.DdhhhhdhhhhdhhhhdhhD.', '..DDddhhhhdhhhhddDD...', '....DDDDDDDDDDDDD.....'],
    'q-basket': ['tttttttttttttttttttt', 'tNtNtNtNtNtNtNtNtNtn', '.ntntntntntntntntnt.', '.tntntntntntntntntn.', '.ntntntntntntntntnt.', '..tntntntntntntntn..', '...NNNNNNNNNNNNNN...'], 'q-well': ['..ssssssssssssss..', '.sBBBBBBBBBBBBBBs.', 'sBbbccbbbbbccbbbBs', 'sSBbbbbbccbbbbbBSs', 'SsSSBBBBBBBBBBSSsS', 'SSsSSsSSsSSsSSsSSS', 'eSSsSSsSSsSSsSSsSe', '.eSSSsSSsSSsSSSSe.', '...eeeeeeeeeeee...'],
    'q-here': ['..yyyyy..', '..yyyyy..', '..yyyyy..', 'yyyyyyyyy', '.yyyyyyo.', '..yyyyo..', '...yyo...', '....o....'], 'q-dot': ['ww', 'ww'], 'q-dust': ['.uu.', 'uuuu', 'uuuh', '.hh.'], 'q-drop': ['.c.', 'ccb', 'cbb', '.b.'], 'q-bub': ['.cc.', 'cw.c', 'c..c', '.cc.'],
  };
  const was = Emo.pics; let mine = null; Emo.pics = () => [...was(), ...(mine ||= Object.entries(P).map(([n, rows]) => [`em-${n}-front`, Make.grid(rows, C)]))];
})();
