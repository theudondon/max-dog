// Round 2 of the wild friends: every word the dogs say, and every quest, in one place. wild.js plays them.
// Only dogs talk, in short sentences, with Max and with each other. Wild animals and people show small pictures (emo.js).
// A line: [who, words]. who: a dog of PALS, or 'max'.
// A quest is a little script. yield* talk([...]) waits for Next. yield* pick(who, words, [[button, answer], ...]) gives back the answer. tell(who, words) stays a moment by itself.
const WILDQ = E => {
  const { talk, pick, tell, secs, until, goal, spots, reach, send, follow, dog, fly, prop, unprop, hearts, by, d, K, X } = E, LOG = E.LOG;
  return {
    /* ---------- the pond ---------- */
    duck4: {
      place: 'pond', who: 'sunny', friends: ['sunny'], n: 'The fourth duckling', icon: 'em-duckling', prize: ['wd-feather', 'You get a feather.'], tip: 'Keep the lead on near ducks, and stay far from ducklings.',
      ask: [['sunny', 'Hello, MAX! Mother Duck has four babies.'], ['sunny', 'But I can only count three!']], yes: 'Let’s help!',
      *run() {
        tell('sunny', 'Look in the reeds. Walk slowly.'); const L = E.REEDS;
        yield* reach(L, i => `Look in the reeds, ${i + 1} of 3`, function* (q, i) {
          E.rustle(q); if (i === 0) { E.frog(q); tell('sunny', 'Only a frog!'); } if (i === 1) { tell('sunny', 'Not in here. But listen!'); E.later(700, E.peep); }
        }, 'reeds');
        E.lost(L[2]); tell('sunny', 'There it is! But it’s scared.'); yield* E.trust(() => tell('sunny', 'Let’s sit down. We look huge to a duckling.'));
        tell('sunny', 'It trusts you now! Lead it back to the pond.'); yield* E.lead(E.SHORE, 'Walk back to the pond'); yield secs(1.2); yield* talk([['sunny', 'One, two, three, four!']]);
      },
    },
    ball2: {
      place: 'pond', who: 'poppy', stand: [-1267, -1132], friends: ['poppy', 'biscuit'], n: 'Two dogs, one ball', icon: 'em-ball', prize: ['em-ball', 'You get a ball too.'], tip: 'Give two dogs two toys and there’s nothing to fight over.',
      ask: [['poppy', 'My ball!'], ['biscuit', 'No! My ball!'], ['poppy', 'I saw it first!']], yes: 'Let’s help!',
      *run() {
        const b = E.ball1(); for (;;) { const a = yield* pick('max', 'What can we do?', [['Find another ball', 'find'], ['Take it away', 'take']]); if (a === 'find') break; yield* talk([['biscuit', 'Hey! That’s not fair!'], ['poppy', 'Me too.']]); }
        tell('poppy', 'Good idea! Look behind the pond.'); const L = spots([[-1376, -1204], [-1376, -1250], [-1376, -1312]]), T = [['wd-shoe', 'An old shoe. I’ll leave that.'], ['wd-stick', 'Only a stick.'], ['em-ball', 'A ball!']]; let new_;
        yield* reach(L, i => `Look for a ball, ${i + 1} of 3`, function* (q, i) { E.rustle(q); new_ = prop(T[i][0], { x: q.x - 16, z: q.z + 6 }); E.K.dirty(); tell('max', T[i][1]); yield secs(1); }, 'here');
        E.carry(new_); yield* E.go_(() => dog('poppy'), 'Bring the ball back', 62); E.drop(new_, dog('biscuit')); hearts(dog('biscuit'), 4);
        yield* talk([['biscuit', 'Two balls! One each!'], ['poppy', 'Now we can play!']]); yield* E.romp(['poppy', 'biscuit'], [b, new_], 5); unprop(b); unprop(new_);
      },
    },
    clean: {
      place: 'pond', who: 'sunny', friends: ['sunny', 'poppy', 'biscuit'], needs: ['duck4', 'ball2'], n: 'The clean pond', icon: 'wd-bag', prize: ['wd-lily', 'You get a water lily.'], tip: 'Rubbish can hurt dogs. Keep him away from it, and always bin yours.',
      ask: [['sunny', 'Look! Someone left all their rubbish here!'], ['biscuit', 'I stepped on a can. Ouch!'], ['poppy', 'And the ducks could eat it!']], yes: 'Let’s help!',
      *run() {
        const L = spots([[-1136, -1238], [-1392, -1172], [-1216, -1074]]), W = ['sunny', 'poppy', 'biscuit'], N = ['wd-bottle', 'wd-bag', 'wd-can'], T = ['A bottle! Don’t chew that.', 'A bag! A duck can get stuck in it.', 'There’s the can that got me!'], P = L.map((q, i) => prop(N[i], q)), got = [];
        W.forEach((k, i) => send(k, L[i].x + 24, L[i].z - 4)); tell('sunny', 'Everyone grab one!');
        yield* reach(L, i => `Pick up the rubbish, ${i + 1} of 3`, function* (q, i) { const j = L.indexOf(q); tell(W[j], T[j]); yield secs(.7); yield fly(P[j], () => K.u || d, .5, 26); P[j].hide = 1; got.push(P[j]); follow(W[j]); }, 'here', 1);
        tell('sunny', 'Now follow me in a line, like ducklings!'); yield* E.go_(() => E.BIN, 'Walk to the bin', 46); for (const p of got) { p.hide = 0; Object.assign(p, { x: (K.u || d).x, z: (K.u || d).z, y: 20 }); yield fly(p, () => E.BIN, .55, 24, 20); unprop(p); E.beep(300, .07, 'square', .03, 180); }
        E.thanks(); yield secs(.6); yield* talk([['biscuit', 'All clean!'], ['poppy', 'Look! Mother Duck is happy.']]);
      },
    },
    /* ---------- the forest ---------- */
    foxhome: {
      place: 'forest', who: 'scout', friends: ['scout'], n: 'Who walked here?', icon: 'em-nose', prize: ['wd-leaf', 'You get a red leaf.'], tip: 'Keep him on the lead in the forest, or he may follow a smell and get lost.',
      ask: [['scout', 'Sniff, sniff! Hello, MAX.'], ['scout', 'Someone came past here last night.']], yes: 'Let’s have a look',
      *run() {
        const L = E.SMELLS, T = ['A mushroom. We don’t eat those!', 'Just a pine cone. The smell keeps going!', 'A hole! Someone lives here.']; tell('scout', 'Come on! Follow my nose!'); const P = [prop('em-shroom', L[0]), prop('em-cone', L[1]), prop('wd-hole', { x: L[2].x + 14, z: L[2].z - 42 }, { shade: 0 })];
        yield* reach(L, i => `Follow Scout, ${i + 1} of 3`, function* (q, i) { E.sniff(); if (i < 2) tell('scout', T[i]); yield secs(.9); }, 'smell', 's', i => send('scout', L[i].x + (i < 2 ? 22 : -28), L[i].z - 6, 190));
        E.face(P[2], .38); yield* talk([['scout', T[2]]]); for (;;) { const a = yield* pick('max', 'What can we do?', [['Go in', 'in'], ['Stand still', 'still']]); if (a === 'still') break; yield* talk([['scout', 'No, that’s someone’s home!']]); }
        tell('scout', 'Shh! Don’t move.'); yield* E.calmFox({ x: L[2].x + 26, z: L[2].z - 128 }); yield* talk([['scout', 'It looked at us!'], ['scout', 'Let’s let it sleep.']]); follow('scout');
      },
    },
    log: {
      place: 'forest', who: 'hazel', stand: [LOG.x - 74, LOG.z + 26], see: { x: LOG.x - 24, z: LOG.z }, friends: ['noodle', 'hazel'], n: 'Noodle in the log', icon: 'em-cone', prize: ['em-cone', 'You get a pine cone.'], tip: 'Practise “come” every day. When he comes, give him a treat.',
      ask: [['hazel', 'Noodle is in that log.'], ['noodle', 'It smells so good in here!'], ['hazel', 'Noodle won’t come out!']], yes: 'Let’s help!',
      *run() {
        for (;;) { const a = yield* pick('hazel', 'What can we do?', [['Pull', 'pull'], ['Call', 'call']]); if (a === 'call') break; yield* talk([['noodle', 'Ow! Don’t pull me!']]); }
        send('hazel', LOG.x - 56, LOG.z + 54); tell('hazel', 'Let’s give Noodle some space. Step back.'); E.goal('Step back from the log', () => World3.near(LOG.x - 104, LOG.z + 22)); yield until(() => Math.hypot(E.d.x - LOG.x + 30, E.d.z - LOG.z) > 66); E.quiet(); E.face({ x: LOG.x - 26, z: LOG.z }, .34);
        yield* pick('hazel', 'Good. Now call!', [['Call Noodle', 1]]); E.woof('max'); E.peek(6); yield secs(.7); yield* talk([['noodle', 'One more sniff!']]);
        yield* pick('hazel', 'Call one more time.', [['Call Noodle', 1]]); E.woof('max'); E.peek(14); yield secs(.7); yield* pick('noodle', 'Do you have a treat?', [['Give a treat', 1]]);
        follow('hazel'); yield* E.outOfLog(); hearts(dog('noodle'), 5); yield* talk([['noodle', 'Yum! I’ll come every time now.'], ['hazel', 'Good dog, Noodle.']]);
      },
    },
    mitten: {
      place: 'forest', who: 'hazel', friends: ['scout', 'noodle', 'hazel'], needs: ['foxhome', 'log'], n: 'Three noses', icon: 'wd-mitten', prize: ['em-star', 'You get a star.'], tip: 'Don’t let him eat mushrooms or acorns. If he eats one, call the vet.',
      ask: [['hazel', 'A boy has lost his red mitten.'], ['scout', 'I can smell it!'], ['noodle', 'Me too! My nose is near the ground.'], ['hazel', 'Let’s all look!']], yes: 'Yes!',
      *run() {
        const L = spots([[-1606, 96], [-1556, 10], [-1420, -36]]), W = ['scout', 'noodle', 'hazel'], P = ['em-shroom', 'wd-leaf', 'wd-mitten'].map((n, i) => prop(n, L[i])), boy = E.boy(-1530, 134); W.forEach((k, i) => send(k, L[i].x + 26, L[i].z - 4, 200));
        yield* reach(L, i => `Go to ${['Scout', 'Noodle', 'Hazel'][i]}, ${i + 1} of 3`, function* (q, i) {
          if (i === 0) { for (;;) { const a = yield* pick('scout', 'I found a mushroom!', [['Eat it', 'eat'], ['Leave it', 'leave']]); if (a === 'leave') break; yield* talk([['scout', 'No! It could make us really ill.']]); } tell('scout', 'Good idea. Leave it alone.'); }
          if (i === 1) { yield* talk([['noodle', 'It’s red!'], ['noodle', 'Oh. It’s a leaf.']]); }
          if (i === 2) { yield* talk([['hazel', 'Here’s the mitten!'], ['hazel', 'My nose is the best.']]); E.carry(P[2]); } follow(W[i]);
        }, 'here', 's');
        yield* E.go_(() => boy, 'Bring the mitten to the boy', 44); E.drop(P[2], boy); E.happy(boy); yield secs(1.6); unprop(P[2]); yield* talk([['scout', 'Well done, noses!']]);
      },
    },
    /* ---------- the lake and the market: as in the app, now with words ---------- */
    lakeball: {
      place: 'lake', who: 'captain', friends: ['captain'], n: 'The lost ball', icon: 'em-ball', prize: ['em-drop', 'You swam very well.'], tip: 'Green, scummy water can poison dogs. Keep him out of it.',
      ask: [['captain', 'Hello, MAX! My ball is way out in the lake.']], yes: 'Let’s help!',
      *run() { tell('captain', 'Swim with me!'); follow('captain'); const p = prop('em-ball', E.spotWet(62, 1706), { front: 1 }); yield* E.go_(() => p, 'Swim to the red ball', 24, 14); E.carry(p); tell('captain', 'You’ve got it! Now swim back.'); goal('Bring the ball back', () => World3.near(...E.PALS.captain.at)); yield until(() => !X.swim); E.quiet(); unprop(p); yield* talk([['captain', 'Thank you! I love to swim.']]); },
    },
    post: {
      place: 'market', who: 'frost', friends: ['frost'], n: 'Three letters', icon: 'em-letter', prize: ['em-letter', 'You get a letter too.'], tip: 'If there’s salt on the road in winter, wash his paws when you get home.',
      ask: [['frost', 'I’ve got three letters to deliver.'], ['frost', 'In winter I pull a sled. Today we’re walking!']], yes: 'Let’s help!',
      *run() { follow('frost'); tell('frost', 'Three houses to visit. Come on!'); yield* reach(spots([[-62, -1428], [128, -1428], [40, -1340]]), i => `Bring the post, ${i + 1} of 3`, function* (q, i) { E.beep(520 + i * 120, .1, 'sine', .05, 760 + i * 120); hearts(q, 3); tell('frost', ['One!', 'Two!', 'Three! All done.'][i]); yield secs(.6); }, 'here'); },
    },
  };
};
// what they say to each other when you stand still with them. Each one plays by itself, line after line
WILDQ.CHAT = {
  pond: [[['poppy', 'My fancy hair isn’t just for looks.'], ['biscuit', 'What’s it for?'], ['poppy', 'It kept poodles warm in cold water!']], [['biscuit', 'My ears are wet again.'], ['sunny', 'Did you swim?'], ['biscuit', 'Yes! Please rub them dry.']], [['sunny', 'I like to carry things.'], ['poppy', 'Sticks?'], ['sunny', 'Sticks. Shoes. Anything!']], [['biscuit', 'Do you like water, MAX?'], ['max', 'I like the towel afterwards!']]],
  forest: [[['noodle', 'I’m long and low.'], ['hazel', 'What is that for?'], ['noodle', 'For going down holes!']], [['scout', 'I smell rain.'], ['hazel', 'I can smell yesterday.']], [['hazel', 'My ears touch the ground.'], ['noodle', 'My tummy touches the ground!']], [['scout', 'Who is faster, MAX?'], ['max', 'Me! No, wait. You.']]],
};
// a friend from another place comes to see you when all is done here
WILDQ.VISIT = { forest: ['sunny', [['sunny', 'Hello! I came to see the forest.'], ['scout', 'Welcome! Do you like smells?'], ['sunny', 'I like ducks more.']]], pond: ['scout', [['scout', 'So much water!'], ['poppy', 'Come in! It’s lovely.'], ['scout', 'No, thank you.']]] };
