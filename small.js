// round 43. The small wild animals and those of the far lands: how they behave, where they live, what they like. herd.js is their brain, smallpics.js draws them, mates.js plays with them.
// APP: close to home [kind, how many, x, z, how far they stray, place]. FAR: on the planet [kind, how many together, where (a land, or * for everywhere it fits), how many groups]
const SMALL = (() => {
  const M = (friend, curious, shy, flip, play = 0) => ({ friend, curious, shy, flip, play });
  // on: the ground it likes on the planet. soil: the same close up (0 grass, 4 forest, 6 stones, 8 dry). fly: it takes off when it is in a hurry. ball: it rolls up when it is scared
  const KINDS = {
    squirrel: { see: 130, walk: 26, trot: 74, run: 190, step: 2.4, half: 9, high: 20, area: 130, leash: 420, calm: .1, mood: M(24, 34, 16, 20, 6), on: /^(wood|grass|flower)$/, soil: [0, 4], shade: 13 },
    hedgehog: { see: 105, walk: 11, trot: 24, run: 46, step: 1.8, half: 9, high: 14, area: 120, leash: 300, calm: .2, mood: M(30, 36, 26, 8), on: /^(wood|grass|flower|lawn)$/, soil: [0, 4], shade: 13, ball: 1 },
    frog: { see: 110, walk: 22, trot: 50, run: 120, step: 2.6, half: 8, high: 14, area: 80, leash: 260, calm: .15, mood: M(28, 30, 10, 14, 18), on: /^(grass|flower|wood|sand|hill)$/, soil: [0, 1, 2], shade: 12, by: 'lakew' },
    robin: { see: 110, walk: 18, trot: 70, run: 150, step: 2, half: 7, high: 14, area: 90, leash: 380, calm: .05, mood: M(30, 34, 14, 22), on: /^(grass|flower|wood|lawn)$/, soil: [0, 4, 1], shade: 10, fly: 34 },
    hen: { see: 120, walk: 15, trot: 44, run: 96, step: 2.6, half: 10, high: 20, area: 100, leash: 300, calm: .15, mood: M(34, 36, 14, 16), on: /^(grass|crop|furrow|path)$/, soil: [0, 8, 1], shade: 14 },
    cat: { see: 135, walk: 22, trot: 52, run: 165, step: 3, half: 12, high: 22, area: 120, leash: 420, calm: .5, mood: M(26, 26, 24, 24), on: /^(cobble|lawn|grass|path)$/, soil: [0, 1, 6], shade: 15 },
    marmot: { see: 150, walk: 17, trot: 46, run: 125, step: 2.4, half: 11, high: 24, area: 120, leash: 380, calm: .15, mood: M(30, 30, 16, 16, 8), on: /^(hill|rock|grass|wood|cliff)$/, shade: 16 },
    hare: { see: 165, walk: 30, trot: 86, run: 220, step: 3.4, half: 10, high: 24, area: 150, leash: 560, calm: .05, mood: M(22, 24, 20, 22, 12), on: /^(snow)$/, shade: 14 },
    reindeer: { see: 175, walk: 21, trot: 60, run: 180, step: 4.4, half: 20, high: 48, area: 170, leash: 560, calm: .5, mood: M(36, 34, 14, 10), on: /^(snow)$/, shade: 28 },
    parrot: { see: 140, walk: 17, trot: 80, run: 160, step: 2.2, half: 9, high: 20, area: 110, leash: 420, calm: .3, mood: M(36, 34, 6, 14, 10), on: /^(grass|flower|wood|sand)$/, shade: 12, fly: 42 },
    camel: { see: 180, walk: 18, trot: 42, run: 110, step: 5, half: 24, high: 52, area: 170, leash: 500, calm: .85, mood: M(38, 44, 6, 12), on: /^(red|dry|band)$/, shade: 38 },
    meerkat: { see: 170, walk: 24, trot: 64, run: 150, step: 2.6, half: 8, high: 24, area: 110, leash: 420, calm: .05, mood: M(26, 36, 16, 14, 8), on: /^(red|dry|band)$/, shade: 13 },
    tortoise: { see: 105, walk: 6, trot: 13, run: 20, step: 2.2, half: 14, high: 20, area: 90, leash: 220, calm: .9, mood: M(44, 48, 8, 0), on: /^(red|dry|band)$/, shade: 22 },
    // it flies in its own way: bees.js
    bee: { see: 90, walk: 30, trot: 40, run: 74, step: 2, half: 5, high: 10, area: 90, leash: 420, calm: 1, mood: M(1, 0, 0, 0), soil: [0], shade: 8, brain: 1 },
  };
  const LIFE = {
    squirrel: { eat: 30, look: 18, walk: 34, lie: 2, tail: 8, hop: 10 }, hedgehog: { eat: 36, look: 10, walk: 40, lie: 8, shake: 4 }, frog: { eat: 14, look: 26, walk: 26, lie: 5, tail: 22, hop: 12 }, robin: { eat: 36, look: 20, walk: 30, tail: 10, hop: 8, perch: 40 },
    hen: { eat: 44, look: 14, walk: 30, lie: 6, shake: 6, tail: 3 }, cat: { eat: 4, look: 24, walk: 26, lie: 26, tail: 16, shake: 5 }, marmot: { eat: 28, look: 28, walk: 26, lie: 10, tail: 4 }, hare: { eat: 24, look: 26, walk: 32, lie: 6, hop: 12 },
    reindeer: { eat: 34, look: 16, walk: 28, lie: 9, tail: 8, shake: 6 }, parrot: { eat: 22, look: 22, walk: 22, tail: 12, hop: 18, shake: 8 }, camel: { eat: 26, look: 16, walk: 24, lie: 18, tail: 10, shake: 4 }, meerkat: { eat: 16, look: 46, walk: 26, lie: 5, tail: 14 }, tortoise: { eat: 38, look: 14, walk: 38, lie: 10 }, bee: { eat: 1 },
  };
  const APP = [['squirrel', 2, -1500, 60, 150, 'forest'], ['squirrel', 1, 1435, 330, 80, 'park'], ['hedgehog', 1, -1360, 1400, 130, 'meadow'], ['hedgehog', 1, -430, 520, 130, 'garden'], ['frog', 2, -1320, -1170, 80, 'pond'], ['frog', 2, 90, 1470, 70, 'lake'], ['hen', 3, 1330, 1430, 80, 'farm'], ['cat', 1, 1390, -1196, 110, 'town'], ['robin', 0, 0, 0, 80, 'garden'], ['bee', 0, 0, 0, 90, 'garden']];
  const FAR = [['camel', 3, 'rocks', 2], ['meerkat', 4, 'rocks', 2], ['tortoise', 1, 'rocks', 2], ['reindeer', 4, 'snow', 2], ['hare', 2, 'snow', 3], ['marmot', 3, 'mountains', 3], ['parrot', 3, 'islands', 3], ['parrot', 2, 'beach', 1], ['squirrel', 2, '*', 5], ['hedgehog', 1, '*', 6], ['frog', 2, '*', 5], ['robin', 2, '*', 5]];
  // the snacks they like, the best first, how near he has to be, how far apart they play
  const WHO = {
    squirrel: ['the squirrel', ['berries', 'oats', 'apple'], 96, 22], hedgehog: ['the hedgehog', ['berries', 'apple', 'shrimp'], 92, 22], frog: ['the frog', ['shrimp', 'berries'], 92, 22], robin: ['the robin', ['oats', 'berries'], 96, 20], hen: ['the hen', ['oats', 'berries', 'carrot'], 92, 24], cat: ['the cat', ['fish', 'shrimp'], 96, 26],
    marmot: ['the marmot', ['carrot', 'apple', 'hay'], 96, 26], hare: ['the hare', ['carrot', 'hay', 'apple'], 104, 26], reindeer: ['the reindeer', ['hay', 'carrot', 'apple'], 112, 38], parrot: ['the parrot', ['berries', 'apple', 'oats'], 100, 22], camel: ['the camel', ['hay', 'carrot', 'oats'], 116, 44], meerkat: ['the meerkats', ['shrimp', 'berries', 'apple'], 100, 24], tortoise: ['the tortoise', ['berries', 'carrot', 'weed'], 100, 28], bee: ['the bee', [], 110, 24],
  };
  const GIFTS = {
    squirrel: ['cone', 'Fir cone', 'It had two.'], hedgehog: ['leaf2', 'Red leaf', 'It was stuck on its back.'], frog: ['bubble', 'Shiny marble', 'From under the water.'], robin: ['worm', 'A worm', 'It means well.'], hen: ['egg', 'Speckled egg', 'Laid today.'], cat: ['mouse', 'Toy mouse', 'Only a little chewed.'], marmot: ['crystal', 'Mountain crystal', 'From deep in its hole.'],
    hare: ['snowball', 'Snowball', 'It does not melt. Strange.'], reindeer: ['jingle', 'Jingle bell', 'It rings by itself.'], parrot: ['feather', 'Bright feather', 'Every colour at once.'], camel: ['date', 'Sweet dates', 'For a long way.'], meerkat: ['lens', 'Tiny spyglass', 'To keep watch.'], tortoise: ['clock', 'Slow clock', 'There is time.'], bee: ['honey', 'Pot of honey', 'Made from your flowers.'],
  };
  const PIX = {
    'g-cone': ['....n....', '...ntn...', '..ntntn..', '.ntntntn.', '.tntntnt.', 'ntntntntn', 'NtNtNtNtN', '.NtNtNtN.', '.NNtNtNN.', '..NNNNN..', '....N....'], 'g-leaf2': ['.....r.....', '..r.rrr.r..', '..rrrorrr..', 'r.rrrorrr.r', 'rrrrrorrrrr', '.rorrorror.', '..rrorooR..', '.rrrrorrRR.', '...RrorR...', '.....o.....', '.....n.....'],
    'g-bubble': ['...bbbb...', '..bwwcbb..', '.bwwccgbb.', 'bbwccggbbB', 'bcccggybbB', 'bccggyybBB', 'bbgggybbBB', '.bbggbbBB.', '..bbbBBB..', '...BBBB...'], 'g-worm': ['.......pp..', '......pRRp.', '..pp..p..p.', '.pRRp.p.kp.', 'pp..ppp.pp.', 'pR...Rp....', 'pp.........', '.pp........'],
    'g-egg': ['....uu....', '...uuuu...', '..uuuutu..', '..utuuuu..', '.uuuuuuut.', '.uuuutuuu.', '.utuuuuut.', '.uuuuuutt.', '..uutuut..', '...tttt...'], 'g-mouse': ['.vv....vv...', 'vppv..vppv..', 'vppvvvvppv..', '.vvvvvvvv...', '.vkvvvkvv...', '.vvvvvvvvv.p', '..vpvvvvvv.p', '...vvvvvvvpp', '....VV.VV...'],
    'g-crystal': ['.....w....', '....wvc...', '....wvc.w.', '.w..wvcwvc', 'wvc.wvcwvc', 'wvc.wvVwvV', 'wvVwwvVwvV', 'wvVwvvVvvV', 'eeeeeeeeee', '.eeeeeeee.'], 'g-snowball': ['...wwww...', '..wwwwww..', '.wwwwwwws.', 'wwwwwwwwss', 'wwwwswwwss', 'wwwwwwwsss', 'wwswwwwsss', '.wwwwwsss.', '..ssssss..'],
    'g-jingle': ['....rr....', '..rr..rr..', '...yyyy...', '..yuyyyo..', '.yuyyyyyo.', '.yyyyyyyo.', '.oooooooo.', '.yyykkyyo.', '.yyykkyyo.', '..yykkyo..', '...oooo...'], 'g-feather': ['........rr.', '......rrry.', '....rrrowy.', '...rroowyy.', '..rrowwyg..', '..rowwgg...', '.rowwgbb...', '.owbbbb....', '.wbbb......', '.w.........', 'w..........'],
    'g-date': ['....gg.....', '..gggGg....', '.n..G..n...', 'nNn.G.nNn..', 'nNnnGnnNn..', 'nNnNnNNNn..', '.nnNnNnn...', '..nNnNn....', '...nnn.....'], 'g-lens': ['.......yyy.', '......ykkky', '.....nykcky', '....nnykkky', '...ynn.yyy.', '..ynn......', '.nnn.......', 'nnn........', 'yn.........'],
    'g-clock': ['...ttttt...', '..tuuuuut..', '.tuuukuuut.', 'tuuuukuuuut', 'tuuuukuuuut', 'tuuuukkkuut', 'tuuuuuuuuut', '.tuuuuuuut.', '..tuuuuut..', '...ttttt...', '..nn...nn..'],
    'g-honey': ['..nnnnnnn..', '.nNNNNNNNn.', '..yyyyyyy..', '.yoyyyyyoy.', 'yyoyyyyoyyo', 'yyyyuuuyyyo', 'yyyuyyyuyyo', 'yyyyuuuyyoo', 'yyyyyyyyyoo', '.yyyyyyooo.', '..ooooooo..'],
  };
  const TALL = { squirrel: 18, hedgehog: 12, frog: 12, robin: 13, hen: 19, cat: 20, marmot: 20, hare: 22, reindeer: 46, parrot: 18, camel: 50, meerkat: 22, tortoise: 18, bee: 12 };
  // the book: name, the picture, where, something true
  const BOOK = {
    squirrel: ['Squirrel', 'squirrel-stand-side', 'Lives where there are trees.', 'It forgets many of its nuts. New trees grow from them.'], hedgehog: ['Hedgehog', 'hedgehog-stand-front3', 'Lives in the garden and the meadow.', 'It has about five thousand spikes.'], frog: ['Frog', 'frog-stand-front3', 'Lives by the pond and the lake.', 'A frog drinks through its skin.'], robin: ['Robin', 'robin-stand-side', 'Comes to a bird feeder in the garden.', 'It sings in winter too.'],
    hen: ['Hen', 'hen-stand-side', 'Lives at the farm.', 'A hen talks to her chicks before they hatch.'], cat: ['Cat', 'cat-stand-side', 'Lives in the town.', 'A cat sleeps more than half the day.'], marmot: ['Marmot', 'marmot-look-front3', 'Lives in the mountains.', 'It sleeps all winter long.'], hare: ['Snow hare', 'hare-stand-front3', 'Lives in the snow.', 'In summer its fur turns brown.'],
    reindeer: ['Reindeer', 'reindeer-stand-side', 'Lives in the snow.', 'Its feet click when it walks.'], parrot: ['Parrot', 'parrot-stand-front3', 'Lives on the islands.', 'Most parrots use their left foot.'], camel: ['Camel', 'camel-stand-side', 'Lives at the red rocks.', 'The humps are full of fat, not water.'], meerkat: ['Meerkat', 'meerkat-stand-front3', 'Lives at the red rocks.', 'One keeps watch while the others eat.'], tortoise: ['Tortoise', 'tortoise-stand-side', 'Lives at the red rocks.', 'It can live for more than a hundred years.'], bee: ['Bee', 'bee-run1-side', 'Comes to flowers you plant in the garden.', 'It dances to show the others where the flowers are.'],
  };
  // how they sound. b(pitch, seconds, kind, loud, to), at(ms, f)
  const VOICE = (b, at) => { const row = (n, gap, f) => { for (let i = 0; i < n; i++) at(i * gap, () => f(i)); }; return {
    squirrel: v => row(5, 70, i => b(1500 + (i & 1) * 300, .035, 'square', .014 * v, 1200)), hedgehog: v => row(4, 110, i => b(230 + (i & 1) * 40, .06, 'sawtooth', .012 * v, 190)), frog: v => row(2, 170, () => { b(190, .05, 'square', .024 * v, 230); at(58, () => b(250, .07, 'square', .024 * v, 330)); }), robin: v => row(6, 85, i => b([2400, 2900, 2600, 3300, 2700, 3000][i], .07, 'sine', .026 * v, [2900, 2500, 3200, 2800, 3300, 2400][i])),
    hen: v => row(4, 130, i => b(i === 3 ? 620 : 420, i === 3 ? .2 : .06, 'sawtooth', .014 * v, i === 3 ? 480 : 380)), cat: v => { b(560, .18, 'triangle', .035 * v, 860); at(170, () => b(860, .26, 'triangle', .03 * v, 470)); }, marmot: v => b(2300, .24, 'sine', .035 * v, 1900), hare: v => row(3, 90, () => b(150, .05, 'triangle', .05 * v, 90)),
    reindeer: v => row(2, 230, i => b(230 - i * 25, .2, 'sawtooth', .015 * v, 170)), parrot: v => { b(1300, .13, 'sawtooth', .017 * v, 1900); at(170, () => b(1700, .2, 'sawtooth', .015 * v, 900)); }, camel: v => { b(170, .5, 'sawtooth', .018 * v, 105); at(420, () => b(125, .4, 'sawtooth', .014 * v, 90)); }, meerkat: v => row(4, 80, i => b(900 + i * 60, .05, 'triangle', .03 * v, 1200)), tortoise: v => b(140, .3, 'triangle', .03 * v, 110), bee: v => { b(215, .32, 'sawtooth', .011 * v, 265); at(300, () => b(265, .28, 'sawtooth', .009 * v, 205)); },
  }; };
  return { KINDS, LIFE, APP, FAR, WHO, GIFTS, PIX, TALL, BOOK, VOICE, is: k => k in KINDS };
})();
