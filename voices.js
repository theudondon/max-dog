// round 37. How the animals sound. Everything is made here, nothing is recorded. v: how loud (1 = right beside him)
// Voice.dolphin(), Voice.whale(.5) ... and Voice.splash('m')
const Voice = window.Voice = (() => {
  const r = (a, b) => a + Math.random() * (b - a), on = () => (S.tab === 'map' || S.tab === 'dog') && S.sound !== false, beep = (f, l, t, v, to) => on() && MiniGames.api.beep(f, l, t, Math.max(.0011, v), to), rush = (...q) => on() && MiniGames.api.rush(...q), at = (ms, f) => setTimeout(f, ms), last = {};
  // the same voice not twice in a moment: many animals at once stay soft
  const own = (k, gap, f) => (v = 1) => { const t = performance.now(); if (v < .06 || t - (last[k] || -1e9) < gap) return; last[k] = t; f(v); };
  const V = {
    // a row of clicks, then a whistle that goes up and comes back
    dolphin: own('dolphin', 380, v => { const n = 5 + Math.random() * 6 | 0, p = r(.85, 1.2); for (let i = 0; i < n; i++) at(i * r(24, 34), () => beep(3100 * p + i * 60, .012, 'square', .012 * v)); if (Math.random() < .75) at(n * 30 + 40, () => { beep(1500 * p, .15, 'sine', .035 * v, 2700 * p); at(130, () => beep(2700 * p, .17, 'sine', .032 * v, 1900 * p)); if (Math.random() < .5) at(300, () => beep(2000 * p, .12, 'sine', .03 * v, 3100 * p)); }); }),
    laugh: own('laugh', 500, v => { for (let i = 0; i < 7; i++) at(i * 74, () => beep(2100 + (i & 1) * 420 - i * 60, .055, 'triangle', .035 * v, 1500)); }),
    orca: own('orca', 700, v => { const p = r(.9, 1.15); beep(620 * p, .3, 'triangle', .04 * v, 1150 * p); at(270, () => { beep(1150 * p, .42, 'triangle', .04 * v, 700 * p); beep(2300 * p, .4, 'sine', .012 * v, 1400 * p); }); }),
    // a long song: two voices far down
    whale: own('whale', 2600, v => { const p = r(.9, 1.15); beep(98 * p, 1.7, 'sine', .1 * v, 62 * p); beep(196 * p, 1.6, 'triangle', .03 * v, 124 * p); at(1500, () => { beep(66 * p, 1.5, 'sine', .1 * v, 176 * p); beep(132 * p, 1.4, 'triangle', .03 * v, 352 * p); }); }),
    blow: own('blow', 500, v => { rush(1.1, .07 * v, 900, 2600, .7); }), puff: own('puff', 300, v => rush(.28, .03 * v, 1800, 900, .8)),
    seal: own('seal', 500, v => { for (let i = 0; i < 3; i++) at(i * 230, () => { beep(250, .13, 'sawtooth', .03 * v, 175); beep(125, .13, 'square', .012 * v, 90); }); }), clap: own('clap', 90, v => rush(.06, .06 * v, 1900, 700, 1)),
    penguin: own('penguin', 420, v => { const p = r(.9, 1.2); for (let i = 0; i < 4; i++) at(i * 105, () => beep((i & 1 ? 420 : 560) * p, .085, 'sawtooth', .02 * v, 380 * p)); }), chick: own('chick', 300, v => { for (let i = 0; i < 3; i++) at(i * 110, () => beep(1700, .06, 'sine', .03 * v, 2200)); }),
    gull: own('gull', 900, v => { for (let i = 0; i < 3; i++) at(i * 210, () => beep(1500 - i * 90, .17, 'sawtooth', .014 * v, 940)); }), crab: own('crab', 200, v => { for (let i = 0; i < 4; i++) at(i * 55, () => beep(1900 + (i & 1) * 500, .014, 'square', .014 * v)); }),
    turtle: own('turtle', 900, v => { rush(.5, .025 * v, 700, 300, .8); }), fish: own('fish', 120, v => { beep(420, .07, 'sine', .03 * v, 900); }), nessie: own('nessie', 1500, v => { beep(150, .9, 'triangle', .06 * v, 230); at(700, () => beep(230, .7, 'triangle', .05 * v, 130)); }),
    cow: own('cow', 900, v => { beep(150, .55, 'sawtooth', .022 * v, 108); beep(75, .55, 'triangle', .03 * v, 54); }), sheep: own('sheep', 500, v => { for (let i = 0; i < 5; i++) at(i * 80, () => beep(430 - i * 8, .07, 'sawtooth', .015 * v, 400)); }), goat: own('goat', 500, v => { for (let i = 0; i < 6; i++) at(i * 60, () => beep(560 - i * 14, .05, 'sawtooth', .014 * v, 500)); }),
    fox: own('fox', 400, v => { for (let i = 0; i < 2; i++) at(i * 170, () => beep(780, .1, 'triangle', .035 * v, 1150)); }), deer: own('deer', 500, v => beep(330, .22, 'triangle', .035 * v, 210)), otter: own('otter', 350, v => { for (let i = 0; i < 4; i++) at(i * 80, () => beep(1200 + i * 90, .055, 'sine', .03 * v, 1600)); }), duck: own('duck', 300, v => { for (let i = 0; i < 3; i++) at(i * 150, () => beep(330, .1, 'sawtooth', .022 * v, 235)); }), woof: own('woof', 300, v => { for (let i = 0; i < 2; i++) at(i * 170, () => beep(r(230, 300), .09, 'square', .03 * v, 150)); }),
    ...Object.fromEntries(Object.entries(SMALL.VOICE(beep, at)).map(([k, f]) => [k, own(k, 500, f)])),
    boing: own('boing', 80, v => beep(240, .16, 'sine', .05 * v, 620)), munch: own('munch', 200, v => { for (let i = 0; i < 4; i++) at(i * 150, () => rush(.07, .045 * v, 1500, 600, 1)); }), tada: own('tada', 900, v => [523, 659, 784, 1047].forEach((f, i) => at(i * 90, () => beep(f, .13, 'square', .035 * v)))),
  };
  // s: a fish. m: a dolphin. l: an orca. x: a whale, first the blow, then the water that comes down again
  const SP = { s: v => { beep(520, .07, 'sine', .025 * v, 210); rush(.16, .02 * v, 3000, 1200); }, m: v => { beep(210, .13, 'sine', .06 * v, 80); rush(.42, .055 * v, 2400, 500); at(90, () => rush(.35, .025 * v, 3600, 1500)); }, l: v => { beep(120, .26, 'sine', .11 * v, 45); rush(.75, .09 * v, 1900, 300); at(150, () => rush(.7, .04 * v, 3200, 900)); }, x: v => { beep(74, .7, 'sine', .2 * v, 30); beep(140, .22, 'triangle', .1 * v, 40); rush(1.7, .15 * v, 1500, 170); at(260, () => rush(1.5, .07 * v, 2800, 600)); at(900, () => rush(1.3, .035 * v, 4200, 1300)); } };
  const heard = {}; V.splash = (k = 'm', v = 1) => { const t = performance.now(); if (v < .05 || t - (heard[k] || -1e9) < 90) return; heard[k] = t; SP[k](v); };
  return V;
})();
