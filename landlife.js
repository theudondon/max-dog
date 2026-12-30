// More animals of the far lands (lands, 29 Dec 2026): the ibex, the bighorn, the roadrunner, the ring-tailed lemur, the giraffe and the snow monkey. This file: how they behave, where they live, what they like. landpics.js draws them.
// It only adds to small.js (loaded right after it), and puts three animals where they belong: the camels to the desert, the meerkats to the savanna, the parrots also to the islands; the tortoise stays at the red rocks. Sources: README.md
(() => {
  const S = SMALL, add = (T, o) => Object.assign(S[T], o), M = (friend, curious, shy, flip, play = 0) => ({ friend, curious, shy, flip, play });
  add('KINDS', {
    ibex: { see: 170, walk: 20, trot: 58, run: 170, step: 4, half: 16, high: 40, area: 130, leash: 460, calm: .4, mood: M(30, 38, 16, 14, 4), on: /^(hill|rock|peak|cliff|snow)$/, shade: 24 },
    bighorn: { see: 170, walk: 20, trot: 58, run: 175, step: 4, half: 17, high: 38, area: 150, leash: 500, calm: .45, mood: M(30, 38, 16, 14, 4), on: /^(red|dry|band)$/, shade: 25 },
    roadrunner: { see: 150, walk: 34, trot: 110, run: 250, step: 3, half: 9, high: 20, area: 170, leash: 620, calm: .05, mood: M(24, 38, 14, 22, 14), on: /^(red|dry|band|path)$/, shade: 13 },
    lemur: { see: 145, walk: 24, trot: 66, run: 170, step: 2.8, half: 11, high: 26, area: 120, leash: 420, calm: .3, mood: M(34, 38, 8, 16, 12), on: /^(isle|grass|wood|laterite)$/, shade: 15 },
    giraffe: { see: 175, walk: 24, trot: 66, run: 170, step: 5.4, half: 16, high: 60, area: 170, leash: 560, calm: .6, mood: M(28, 44, 18, 10), on: /^(veld|laterite)$/, shade: 28 },
    macaque: { see: 145, walk: 20, trot: 58, run: 150, step: 2.6, half: 11, high: 26, area: 110, leash: 400, calm: .4, mood: M(32, 38, 10, 14, 10), on: /^(powder|path)$/, shade: 15 },
  });
  add('LIFE', { giraffe: { eat: 26, look: 26, walk: 30, tail: 12, shake: 4 }, macaque: { eat: 24, look: 22, walk: 24, lie: 6, shake: 10, hop: 6 }, ibex: { eat: 26, look: 26, walk: 28, lie: 10, tail: 4, shake: 5, hop: 8 }, bighorn: { eat: 28, look: 22, walk: 28, lie: 12, tail: 4, shake: 6 }, roadrunner: { eat: 24, look: 24, walk: 36, tail: 22, shake: 4 }, lemur: { eat: 20, look: 18, walk: 26, lie: 6, tail: 14, hop: 14 } });
  add('WHO', { giraffe: ['the giraffe', ['apple', 'carrot', 'hay'], 125, 40], macaque: ['the snow monkey', ['berries', 'apple', 'carrot'], 100, 26], ibex: ['the ibex', ['hay', 'carrot', 'apple'], 110, 34], bighorn: ['the bighorn', ['hay', 'carrot', 'berries'], 110, 36], roadrunner: ['the roadrunner', ['shrimp', 'berries'], 100, 24], lemur: ['the lemur', ['berries', 'apple', 'carrot'], 100, 26] });
  add('GIFTS', { giraffe: ['pod', 'Seed pod', 'From the top of the tree.'], macaque: ['snowball', 'Snowball', 'Rolled by a monkey.'], ibex: ['pebble', 'Smooth pebble', 'From the very top.'], bighorn: ['flowerc', 'Cactus flower', 'Picked very carefully.'], roadrunner: ['footp', 'Tiny footprint', 'A roadrunner has two toes at the front and two at the back.'], lemur: ['sun', 'A bit of sun', 'Still warm.'] });
  add('PIX', {
    'g-pod': ['.......nn.', '......nN..', '..nnnnn...', '.nooonnn..', 'nnooonnnN.', 'noonnooN..', '.nnnnooN..', '..NNNNN...'], 'g-snowball': ['...wwww...', '.wwwwwwvv.', '.wwwwwwvv.', 'wwwwwwwvvv', 'wwwwwwvvvv', 'wwwwwvvvvV', '.vwvvvvvV.', '.vvvvvvVV.', '...VVVV...'],
    'g-pebble': ['...vvvv...', '..vwwvvv..', '.vwwvvvvV.', 'vwvvvvvvVV', 'uuuuuuuuuu', 'vvvvvvvVVV', '.vvvvvVVV.', '..VVVVVV..'], 'g-flowerc': ['....pp....', '.pp.pp.pp.', '.pppRRppp.', '..pRyyRp..', 'pppyyyyppp', 'pppyyyyppp', '..pRyyRp..', '.pppRRppp.', '...gggg...', '..ggGGgg..', '...gGGg...'],
    'g-footp': ['.n......n.', '.nn....nn.', '..nn..nn..', '...nnnn...', '....nn....', '....nn....', '...nnnn...', '..nn..nn..', '.nn....nn.', '.n......n.'], 'g-sun': ['.....y.....', '.y..yy..y..', '..y.....y..', '...yyyyy...', '.y.yuuyy.y.', 'yy.yuyyy.yy', '.y.yyyyo.y.', '...yyyoo...', '..y.....y..', '.y..yy..y..', '.....y.....'],
  });
  add('TALL', { giraffe: 58, macaque: 24, ibex: 40, bighorn: 38, roadrunner: 20, lemur: 24 });
  add('BOOK', {
    giraffe: ['Giraffe', 'giraffe-stand-side', 'Lives on the savanna.', 'The tallest animal on land.'], macaque: ['Snow monkey', 'macaque-stand-side', 'Lives in the snowy hills.', 'No other monkey lives this far north. They warm up in hot springs.'],
    ibex: ['Ibex', 'ibex-stand-side', 'Lives in the mountains.', 'An ibex can climb cliffs that look impossible.'], bighorn: ['Bighorn sheep', 'bighorn-stand-side', 'Lives at the red rocks.', 'The horns of a ram can weigh as much as a small child.'],
    roadrunner: ['Roadrunner', 'roadrunner-stand-side', 'Lives at the red rocks.', 'It would rather run than fly, and it’s as fast as a bike.'], lemur: ['Ring-tailed lemur', 'lemur-stand-side', 'Lives on the islands.', 'Wild lemurs only live on one island: Madagascar.'],
  });
  // where the others belong
  for (const f of S.FAR) { if (f[2] === 'rocks' && f[0] === 'camel') f[2] = 'desert'; if (f[0] === 'meerkat') f[2] = 'savanna'; }
  S.KINDS.camel.on = /^(dune|oasis)$/; S.KINDS.meerkat.on = /^(veld|laterite)$/; S.KINDS.parrot.on = /^(grass|flower|wood|sand|isle)$/; S.BOOK.camel[2] = 'Lives in the desert.'; S.BOOK.meerkat[2] = 'Lives on the savanna.';
  S.FAR.push(['ibex', 3, 'mountains', 2], ['bighorn', 3, 'rocks', 2], ['roadrunner', 1, 'rocks', 3], ['lemur', 4, 'islands', 2], ['giraffe', 3, 'savanna', 2], ['macaque', 4, 'hills', 2]);
  const V = S.VOICE; S.VOICE = (b, at) => { const row = (n, gap, f) => { for (let i = 0; i < n; i++) at(i * gap, () => f(i)); }; return { ...V(b, at),
    giraffe: v => b(190, .3, 'sine', .04 * v, 150), macaque: v => row(3, 130, i => b(760 + (i & 1) * 160, .1, 'triangle', .032 * v, 560)),
    ibex: v => b(1500, .16, 'sine', .03 * v, 1100), bighorn: v => row(2, 210, i => b(250 - i * 20, .18, 'sawtooth', .015 * v, 190)), roadrunner: v => row(5, 150, i => b(620 - i * 60, .12, 'triangle', .035 * v, 540 - i * 60)), lemur: v => { b(520, .22, 'triangle', .035 * v, 900); at(230, () => b(900, .3, 'triangle', .028 * v, 620)); } }; };
})();
