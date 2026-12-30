// from draft 3: what the app knows about the example dog, the tasks and the lessons. Added here: square icons and the shop
// everything the draft knows about the example dog, the tasks and the lessons
// the name of the app, and what the example dog is called. Change it here, then run python3 link.py: it puts the name in index.html and app.webmanifest too
const APP = { name: 'Pexel', dog: 'Pexel' };
// every amount of coins in the app (round 24). Every round of a game pays, as often as you like (round 25): play for taking part, beat for a better score than last time or than somebody else, record for the best score of everyone here. A real job pays the most. The medals stand right below, in ACHIEVE; what things cost is in SHELF
// job: a real job on time. late: done late, or a toilet break that was too short. lesson: once for each lesson. subject: all lessons of a subject done. game: a good round, games: the most in one day
// goal: the goals in the games, from easy to hard. steps: a set of first steps. challenge: a small one. paws: wiped before the message. dig, guest: found in the garden. present: when all presents are used up
// for now every game is open, without a lesson, and so is the part of the map it stands in (28 Dec 2026, round 31). To go back: false. Nothing is written into the saved dog
const GAMES_OPEN = true;
// the six things to find out open parts of the game (round 45). For testing everything is open. Before the final version: true, together with GAMES_OPEN = false
// the boat race and the sea race. false: they show nowhere and cannot start (29 Dec 2026). To bring them back: true
const RACES = false;
const LOCKS = false;
const COINS = { job: 100, late: 40, lesson: 30, subject: 8, play: 1, beat: 2, record: 3, goal: [1, 2, 3, 5], steps: 3, challenge: 1, paws: 2, dig: 2, guest: 1, present: 10 };
// a toilet break: this many minutes outside (outside.js)
const BREAK = 5;
const KINDS = {
  water: { ask: 'Does NAME have fresh water?', icon: 'drop', did: 'changed the water', act: 'Water changed', mood: 'is thirsty', pose: 'thirsty', play: 'drink' },
  food:  { ask: 'Has NAME had TASK?', icon: 'bowl', did: 'fed',               act: 'I’ve fed NAME', mood: 'is hungry',  pose: 'hungry',  play: 'eat' },
  walk:  { ask: 'Has NAME been out for the TASK?', icon: 'paw',  did: 'walked',            act: 'Walk done',     mood: 'needs a walk', pose: 'bow',   play: 'walk' },
  med:   { ask: 'Has NAME had the tablet?', icon: 'pill', did: 'gave the tablet to', act: 'Tablet given', mood: 'missed a tablet?', pose: 'sit', play: 'jump' },
  teeth: { ask: 'Have NAME’s teeth been brushed?', icon: 'brush', did: 'brushed the teeth of', act: 'Teeth brushed', mood: 'needs clean teeth', pose: 'sit', play: 'jump' },
  toilet: { ask: 'Has NAME been out to the toilet?', icon: 'tree', did: 'took out', act: 'NAME has been', mood: 'had an accident', pose: 'sit', play: 'out' },
  other: { ask: 'Is this done: TASK?', icon: 'list', did: 'did a job for', act: 'Done', mood: 'is waiting', pose: 'sit', play: 'jump' },
};
// what a job is called when it's made, and what the child's game says
const JOBS = { food: ['Food', 'is hungry', 'Feed NAME'], water: ['Fresh water', 'is thirsty', 'Fill the bowl'], walk: ['Walk', 'wants a walk', 'Go for a walk'], toilet: ['Toilet break', 'needs the toilet', 'Take NAME out'], teeth: ['Brush teeth', 'needs clean teeth', 'Brush the teeth'], med: ['Tablet', 'needs a tablet', 'Give the tablet'], other: ['Something else', '', 'Done'] };
const EVERY = { day: 'Every day', week: 'Monday to Friday', end: 'Weekends', once: 'Just once' };
const activeOn = (t, wd) => t.days ? t.days.includes(wd) : !t.every || t.every === 'day' || t.every === 'once' || (t.every === 'end') === (wd === 0 || wd === 6);
const HOW = { tap: 'One tap', type: 'Type in the time', photo: 'Send a photo' };
// medals, only for real jobs: what is counted, then each level as [how many, coins]. old: no longer given, but whoever has it keeps it (lessons win trophies now, learn.js)
const ACHIEVE = [
  { id: 'first', icon: 'star', name: 'First job', what: 'Do your first job.', of: s => s.all, tiers: [[1, 10]] },
  { id: 'streak', icon: 'flame', name: 'Never missed', what: 'Days in a row without missing a job.', of: s => s.best, tiers: [[7, 30], [30, 100], [60, 150], [90, 200]] },
  { id: 'alarm', icon: 'bell', name: 'Up early', what: 'Got up for a toilet alarm.', of: s => s.up || 0, tiers: [[1, 15], [2, 30]] },
  { id: 'time', icon: 'clock', name: 'On time', what: 'Jobs done on time.', of: s => s.on, tiers: [[10, 15], [50, 40], [200, 120]] },
  { id: 'walk', icon: 'paw', name: 'Walker', what: 'Walks done.', of: s => s.n.walk || 0, tiers: [[5, 15], [25, 50], [100, 150]] },
  { id: 'food', icon: 'bowl', name: 'Full bowl', what: 'Meals given.', of: s => s.n.food || 0, tiers: [[10, 15], [50, 50], [200, 150]] },
  { id: 'water', icon: 'drop', name: 'Fresh water', what: 'Water bowls filled.', of: s => s.n.water || 0, tiers: [[10, 15], [50, 50], [200, 150]] },
  { id: 'dry', icon: 'tree', name: 'Dry floor', what: 'Days in a row without an accident.', of: () => S.dryBest, tiers: [[3, 15], [14, 60], [60, 200]] },
  { id: 'teeth', icon: 'brush', name: 'Bright smile', what: 'Teeth brushed.', of: s => s.n.teeth || 0, tiers: [[5, 15], [30, 60]] },
  { id: 'learn', old: 1, icon: 'book', name: 'Dog expert', what: 'Lessons finished.', of: (s, k) => Object.keys(k === 'kid' ? S.kidLearn : S.learn).length, tiers: [[1, 10], [3, 40], [8, 60], [12, 80]] },
];
const WAIT = { 15: '15 minutes', 30: '30 minutes', 40: '40 minutes', 45: '45 minutes', 60: '1 hour', 120: '2 hours' };
const hm = (h, m = 0) => h * 60 + m;
const freshTasks = () => [
  { id: 'toilet1', kind: 'toilet', name: 'First toilet break', at: hm(7), who: 'You', how: 'tap', wait: 45, rep: true, done: { by: 'You', t: hm(7, 5) } },
  { id: 'breakfast', kind: 'food',  name: 'Breakfast',    at: hm(7, 30), who: 'You',    how: 'tap',  wait: 60, rep: true, done: { by: 'You', t: hm(7, 34) } },
  { id: 'walk1',     kind: 'walk',  name: 'Morning walk', at: hm(8),     who: 'You',    how: 'type', wait: 60, rep: true, plan: 45, done: { by: 'You', t: hm(8, 50), note: '45 minutes' } },
  { id: 'water1',    kind: 'water', name: 'Fresh water',  at: hm(12),    who: 'Anyone', how: 'tap',  wait: 60, rep: true, done: { by: 'You', t: hm(12, 5) } },
  { id: 'toilet2', kind: 'toilet', name: 'Toilet break', at: hm(13), who: 'Anyone', how: 'tap', wait: 60, rep: true, done: { by: 'You', t: hm(13, 10) } },
  { id: 'toilet3', kind: 'toilet', name: 'Toilet break', at: hm(16, 30), who: 'Anyone', how: 'tap', wait: 60, rep: true },
  { id: 'water2',    kind: 'water', name: 'Fresh water',  at: hm(17),    who: 'Anyone', how: 'tap',  wait: 60, rep: true },
  { id: 'dinner',    kind: 'food',  name: 'Dinner',       at: hm(18),    who: 'Anyone', how: 'tap',  wait: 60, rep: true },
  { id: 'tablet',    kind: 'med',   name: 'Tablet',       at: hm(18, 15), who: 'You',   how: 'tap',  wait: 30, rep: true },
  { id: 'walk2',     kind: 'walk',  name: 'Evening walk', at: hm(19),    who: 'You',    how: 'type', wait: 60, rep: true, plan: 45 },
  { id: 'teeth',     kind: 'teeth', name: 'Brush teeth',  at: hm(21),    who: 'Anyone', how: 'tap',  wait: 120, rep: false },
  { id: 'toilet4', kind: 'toilet', name: 'Last toilet break', at: hm(21, 30), who: 'You', how: 'tap', wait: 60, rep: true },
];
// a child's test with a virtual dog: no tablets, and walks that are really walked
const kidTasks = kid => [
  { id: 'toilet1', kind: 'toilet', name: 'First toilet break', at: hm(7, 20), who: kid, how: 'tap', wait: 15, rep: true },
  { id: 'breakfast', kind: 'food',  name: 'Breakfast',    at: hm(7, 30), who: kid, how: 'tap',   wait: 15, rep: true },
  { id: 'water1',    kind: 'water', name: 'Morning water',  at: hm(7, 45), who: kid, how: 'tap',   wait: 15, rep: true },
  { id: 'walk1',     kind: 'walk',  name: 'Afternoon walk', at: hm(16),  who: kid, how: 'type', wait: 15, rep: true, plan: 30 },
  { id: 'dinner',    kind: 'food',  name: 'Dinner',       at: hm(18),    who: kid, how: 'tap',   wait: 15, rep: true },
  { id: 'walk2',     kind: 'walk',  name: 'Evening walk', at: hm(19),    who: kid, how: 'photo', wait: 15, rep: true, plan: 30 },
  { id: 'water2',    kind: 'water', name: 'Evening water',  at: hm(20),    who: kid, how: 'tap',   wait: 15, rep: true },
  { id: 'toilet2', kind: 'toilet', name: 'Last toilet break', at: hm(20, 30), who: kid, how: 'tap', wait: 15, rep: true },
];
const freshLists = kid => kid ? [{ id: 'l1', name: 'Get ready for a dog', who: kid, items: [{ n: 'Pick a place for the bed' }, { n: 'Find a safe spot for shoes' }] }] : [{ id: 'l1', name: 'Shopping', who: 'Anyone', items: [{ n: 'Dog food' }, { n: 'Poo bags' }, { n: 'Toothpaste for dogs' }] }];
// the screen colours. Darkest first
const TONES = {
  full:  { name: 'Full colour' },
  green: { name: 'Green screen', c: ['#0f380f', '#306230', '#8bac0f', '#b4cf2f'] },
  grey:  { name: 'Black and white', c: ['#0d0d0d', '#3a3a3a', '#8a8a8a', '#f2f2ee'] },
  ink:   { name: 'Ink', c: ['#17171a', '#f4f1e6'] },
  mint:  { name: 'Mint', c: ['#0a2229', '#2f6f66', '#8fcbab', '#dff5d3'] },
  amber: { name: 'Amber', c: ['#1c0b00', '#7a3600', '#df7a00', '#ffc65a'] },
};
const RECORDS = [
  ['About', [['weight', 'Weight', '45 kg'], ['born', 'Born', '4 March 2023'], ['chip', 'Microchip number', '']]],
  ['Habits', [['feed', 'Food', 'Dry food, 300 g a meal'], ['cmds', 'Words he knows', 'Sit, stay, leave it'], ['likes', 'Likes', 'Tennis balls'], ['fears', 'Scared of', 'Fireworks'], ['lead', 'On walks', 'Keep him on the lead'], ['sleeps', 'Sleeps', 'In his bed, lights off']]],
  ['Vaccines', [['booster', 'Yearly booster', 'Due 14 May 2027'], ['kennel', 'Kennel cough', 'Due 2 June 2027']]],
  ['Medication', [['meds', 'Tablet', 'One a day with dinner'], ['allergy', 'Allergies', 'Chicken']]],
  ['Vet and insurance', [['vet', 'Vet', 'Harbour Vets'], ['vettel', 'Vet phone', '020 7946 0112'], ['night', 'Night vet phone', '020 7946 0187'], ['policy', 'Insurance number', ''], ['limit', 'Treat without asking, up to', '£500']]],
];
const EXAMPLE = Object.fromEntries(RECORDS.flatMap(g => g[1].filter(r => r[2]).map(r => [r[0], r[2]])));   // only to know them again in an old save
RECORDS.forEach(g => g[1].forEach(r => { r[2] = ''; }));
const LESSONS = [
  { name: 'What your dog is saying', about: 'Read the tail, the ears and the face.', pose: 'bow', bg: '#98bbd0',
    teach: 'Look at the whole dog, not only the tail. A loose, wiggly body is relaxed. A stiff or very still body is a warning.',
    q: [
      { pose: 'bow', q: 'Chest down, bottom up, tail up. What does this dog want?', a: ['To play', 'To sleep', 'To be left alone'], why: 'This is a play bow. It’s how a dog asks you or another dog to play.' },
      { pose: 'stand', q: 'A wagging tail always means a happy dog.', a: ['False', 'True'], why: 'A high, stiff, fast wag can mean the dog is tense. Look at the rest of the body too.' },
      { pose: 'hungry', q: 'A child hugs a dog. It yawns, licks its lips and turns its head away. What is it saying?', a: ['I’m worried, give me space', 'I’m tired', 'I’m enjoying this'], why: 'These are early signs of worry. Stop the hug and let the dog move away.' },
      { pose: 'eat', q: 'A dog growls when you come near its bowl. What should you do?', a: ['Stop and move away', 'Take the bowl away', 'Tell it off'], why: 'A growl is a warning, and a useful one. Give it space, then ask your vet or a trainer for help.' },
      { pose: 'sit', q: 'A dog goes very still and stares from the side of its eyes. What now?', a: ['Leave it alone', 'Stroke it gently', 'Look into its eyes'], why: 'Going still and showing the whites of the eyes can come just before a snap.' } ] },
  { name: 'Food that is dangerous', about: 'What to keep away, and what to do.', pose: 'eat', bg: '#eab496',
    teach: 'Some everyday food can make a dog very ill, even in small amounts. If your dog eats any of it, call a vet straight away.',
    q: [
      { pose: 'sock', q: 'Which of these is dangerous for dogs?', a: ['Grapes and raisins', 'Plain carrot', 'Plain cooked rice'], why: 'Grapes and raisins can damage a dog’s kidneys. Nobody can say how few are safe.' },
      { pose: 'sit', q: 'Where might you find xylitol, a sweetener that poisons dogs?', a: ['Sugar-free chewing gum', 'Plain bread', 'Tap water'], why: 'It’s in many sugar-free sweets and gum, and in some peanut butter. It’s also called birch sugar.' },
      { pose: 'sleep', q: 'Which chocolate is the most dangerous?', a: ['Dark chocolate', 'Milk chocolate', 'They’re all the same'], why: 'The darker it is, the more of the harmful part it holds. All chocolate should be kept away.' },
      { pose: 'stand', q: 'Onion is safe once it’s cooked.', a: ['False', 'True'], why: 'Onion, garlic, leeks and chives are harmful raw, cooked or dried.' },
      { pose: 'jump', q: 'Your dog ate raisins but seems fine. What do you do?', a: ['Call the vet now', 'Wait until tomorrow', 'Make it sick at home'], why: 'Signs can take a day or more to show. Call at once, and only make a dog sick if a vet tells you to.' } ] },
  { name: 'What a day with a dog takes', about: 'Food, water, walks and company.', pose: 'walk1', bg: '#a6bd98',
    teach: 'Dogs do best when each day looks much the same: meals, walks, play and sleep at about the same times.',
    q: [
      { pose: 'drink', q: 'How often does a dog need fresh water?', a: ['It should always have some', 'Only with meals', 'Once a day after a walk'], why: 'Clean water should be there all the time. Wash and refill the bowl at least once a day.' },
      { pose: 'eat', q: 'How do you know how much to feed?', a: ['Weight, age, activity and the food’s label', 'The breed alone', 'Until it stops eating'], why: 'Two dogs of the same breed can need different amounts. Your vet can check yours.' },
      { pose: 'sleep', q: 'About how long can most adult dogs be left alone?', a: ['Up to 4 hours', 'Up to 8 hours', 'All day'], why: 'Many dog charities say about four hours at most. Puppies need much less.' },
      { pose: 'sock', q: 'A young, active dog keeps chewing shoes. What is the most likely reason?', a: ['It’s bored or needs more exercise', 'It’s being naughty on purpose', 'It’s hungry'], why: 'Chewing is often a sign of spare energy. Try longer walks, games and things it’s allowed to chew.' },
      { pose: 'sit', q: 'What should you brush a dog’s teeth with?', a: ['Dog toothpaste', 'Your own toothpaste', 'Salt water'], why: 'Human toothpaste can harm dogs. Brushing every day is best.' } ] },
  { name: 'Dogs and children', about: 'How to be safe together.', pose: 'sit', bg: '#e2c878',
    teach: 'Most bites happen at home, with a dog the child knows. A grown-up stays in the room, and the dog always has a place where nobody follows.',
    q: [
      { pose: 'sleep', q: 'Your dog is asleep in his bed. You want to play. What do you do?', a: ['Wait until he wakes up', 'Stroke him awake', 'Climb in with him'], why: 'A dog that is woken by touch can snap before he knows who it is. Call his name from further away if you must wake him.' },
      { pose: 'walk1', q: 'He walks away while you stroke him. What is he saying?', a: ['I’ve had enough', 'Follow me', 'Stroke me harder'], why: 'Stop now and then and wait. If he leans in, he wants more. If he moves off, let him go.' },
      { pose: 'stand', q: 'You meet a dog you don’t know. What comes first?', a: ['Ask the owner', 'Hold out your hand', 'Pat him on the head'], why: 'Ask first, every time. Then let the dog come to you, and stroke his chest or shoulder, not over his head.' },
      { pose: 'jump', q: 'An excited dog jumps up at you. What helps most?', a: ['Stand still and look away', 'Run', 'Shout and push him'], why: 'Running and shouting look like a game to him. Standing still with your arms in is dull, so he stops.' },
      { pose: 'eat', q: 'Is it fine to leave a small child alone with a kind dog for a minute?', a: ['No, never', 'Yes, if he’s kind', 'Yes, if he’s asleep'], why: 'Any dog can bite when he is hurt, scared or surprised. A grown-up stays, or the dog goes in another room.' } ] },
  { name: 'Feeding him well', about: 'How much, how often and which treats.', pose: 'hungry', bg: '#cdb58f',
    teach: 'Too much food is one of the most common problems. Weigh each meal, count the treats, and look at his shape, not only at the scales.',
    q: [
      { pose: 'sit', q: 'How do you check that he isn’t too heavy?', a: ['Feel for his ribs', 'Count his meals', 'See if he begs'], why: 'You should feel the ribs easily under a thin layer, and see a waist from above. Your vet can show you.' },
      { pose: 'hungry', q: 'About how much of his food in a day can be treats?', a: ['One tenth', 'One third', 'Half'], why: 'Most vets say 10% at most. Take the same amount out of his meals.' },
      { pose: 'eat', q: 'You want to change his food. How?', a: ['Mix it in over a week or so', 'Swap it in one day', 'Skip a day in between'], why: 'A sudden change often upsets the stomach. Add a little more of the new food each day.' },
      { pose: 'drink', q: 'He eats dry food. What does he need more of?', a: ['Water', 'Salt', 'Milk'], why: 'Dry food holds very little water. Many dogs can’t digest milk well, so stick to water.' },
      { pose: 'stand', q: 'He wants a cooked bone from your plate. Is that fine?', a: ['No, it can splinter', 'Yes, dogs eat bones', 'Only on Sundays'], why: 'Cooked bones break into sharp pieces that can block or cut his gut. Put them where he can’t reach.' } ] },
  { name: 'Out on a walk', about: 'The lead, other dogs and the poo bag.', pose: 'walk2', bg: '#86b49a',
    teach: 'A walk is more than exercise. Sniffing is how he reads the world, so give him time for it.',
    q: [
      { pose: 'walk1', q: 'He stops to sniff every tree. What do you do?', a: ['Give him time', 'Pull him on', 'Carry him'], why: 'Sniffing tires his mind in a good way. A slow walk with lots of sniffing can be as good as a fast one.' },
      { pose: 'walk2', q: 'He pulls hard on the lead. What teaches him not to?', a: ['Stop until the lead is loose', 'Pull back harder', 'Walk faster'], why: 'If pulling never gets him anywhere, it stops paying. Move on as soon as the lead hangs loose.' },
      { pose: 'stand', q: 'You see sheep or cows ahead. What now?', a: ['Put him on a short lead', 'Let him look around', 'Throw a ball the other way'], why: 'Even a friendly dog can chase, and farm animals get hurt when they run. If cows come at you, let go of the lead and get out.' },
      { pose: 'sit', q: 'Why pick up every poo, even in long grass?', a: ['It can make people and animals ill', 'It scares birds', 'It’s only for looks'], why: 'Dog poo can carry worms that harm people, other dogs and farm animals. Bag it and bin it.' },
      { pose: 'jump', q: 'What should be on his collar in public in the UK?', a: ['The owner’s name and address', 'His birthday', 'His favourite food'], why: 'It’s the law there. A phone number helps too. He also needs a microchip with details that are up to date.' } ] },
  { name: 'When he feels ill', about: 'The signs, and when to call the vet.', pose: 'sleep', bg: '#b7a9cf',
    teach: 'Dogs hide pain well. You know what he is like on a normal day, so a change is the best sign you have.',
    q: [
      { pose: 'eat', q: 'He leaves his dinner and doesn’t want to play. What do you do?', a: ['Watch him, and call the vet if it lasts', 'Give him human painkillers', 'Give him double dinner'], why: 'One missed meal can be nothing. If it lasts more than a day, or he is also sick or very tired, call the vet.' },
      { pose: 'sleep', q: 'Can you give him a tablet for people when he is in pain?', a: ['No, some are poison to dogs', 'Yes, half a tablet', 'Yes, with food'], why: 'Ibuprofen and paracetamol can make a dog very ill. Only give what the vet gave you for him.' },
      { pose: 'stand', q: 'His belly is swollen and hard, and he tries to be sick but nothing comes. What now?', a: ['Go to the vet at once', 'Wait for the morning', 'Give him water and a walk'], why: 'This can be a twisted stomach. It can kill within hours, and big dogs with deep chests get it most.' },
      { pose: 'jump', q: 'He scratches a lot and you see small black dots in his fur. What is it, most likely?', a: ['Fleas', 'Dry mud', 'Sunburn'], why: 'The dots are flea dirt. Treat him and wash his bed too. Ask your vet which treatment is right for his size.' },
      { pose: 'sit', q: 'Which number should be on your phone before you need it?', a: ['The night vet', 'The pet shop', 'The groomer'], why: 'Your vet can tell you who answers at night. Save the number, and the way there.' } ] },
  { name: 'Hot and cold days', about: 'Cars, pavements and coats.', pose: 'drink', bg: '#f0b37e',
    teach: 'Dogs can hardly sweat. They cool down by panting, so heat is far more dangerous for them than for you.',
    q: [
      { pose: 'sleep', q: 'It’s 22 degrees outside. Can he wait in the car with a window open?', a: ['No, never', 'Yes, for ten minutes', 'Yes, in the shade'], why: 'A car heats up very fast, even on a mild day, and an open window hardly helps. Dogs die in hot cars.' },
      { pose: 'walk1', q: 'How do you test if the pavement is too hot?', a: ['Hold your hand on it', 'Look at the colour', 'Ask him to sit on it'], why: 'If you can’t keep the back of your hand on it for seven seconds, it burns his paws. Walk early or late.' },
      { pose: 'drink', q: 'He pants hard, drools and wobbles in the heat. What do you do first?', a: ['Cool him with water and call the vet', 'Wrap him in a blanket', 'Walk him home fast'], why: 'This is heatstroke. Move him to the shade, pour cool water over him, let air move over him, and call the vet while you do it.' },
      { pose: 'stand', q: 'Which dogs feel the cold most?', a: ['Small, thin, old and short-haired ones', 'Big ones with thick coats', 'All dogs the same'], why: 'They may need a coat and shorter walks. If he shivers, or lifts his paws, go home.' },
      { pose: 'walk2', q: 'You walk on salted roads in winter. What do you do at home?', a: ['Wash and dry his paws', 'Nothing', 'Let him lick them clean'], why: 'Road salt stings his paws and can make him ill if he licks it off.' } ] },
  { name: 'Coming when called', about: 'Before the lead comes off.', pose: 'walk1', bg: '#9cc3a0', hard: 1,
    teach: 'A dog is ready to run free when he comes the first time you call, even when something exciting is near. Practise at home, then where there is a fence.',
    q: [
      { pose: 'sit', q: 'Where do you practise calling him first?', a: ['At home, where it’s quiet', 'In a busy park', 'Beside a road'], why: 'Start where nothing else is interesting. Then the garden, then a quiet field on a long lead.' },
      { pose: 'walk2', q: 'You call. He comes, but he takes his time. What do you do?', a: ['Praise him anyway', 'Tell him off', 'Put him straight on the lead and go home'], why: 'If coming back ends badly, he comes even slower next time. Make it the best thing he did today.' },
      { pose: 'stand', q: 'It’s May. You cross open access land and see no sheep. Lead on or off?', a: ['On', 'Off', 'Off, if he’s small'], why: 'In England and Wales he must be on a lead there from 1 March to 31 July, because birds nest on the ground. Near farm animals it’s all year.' },
      { pose: 'jump', q: 'He runs free. What must always be true?', a: ['You see him, and he comes when called', 'He has had a long walk', 'Nobody else is there'], why: 'If you can’t see him, you don’t know what he is doing. Read the signs too: some places want him on the lead.' },
      { pose: 'bow', q: 'His lead is off. A dog on a lead comes towards you. What now?', a: ['Call him back and put his lead on', 'Let him say hello', 'Shout that he’s friendly'], why: 'The other dog may be ill, old or scared. Ask first, then let them meet.' } ] },
  { name: 'Teaching him something new', about: 'Rewards, timing and short lessons.', pose: 'sit', bg: '#e2c878', hard: 1,
    teach: 'Dogs repeat what works for them. Give the treat in the very second he gets it right, and stop while he still enjoys it.',
    q: [
      { pose: 'sleep', q: 'How long should one training lesson be?', a: ['A few minutes, a few times a day', 'One hour, once a week', 'Until he gives up'], why: 'Short and often works best. He gets tired of thinking faster than of running.' },
      { pose: 'sit', q: 'When do you give him the treat?', a: ['The moment he does it', 'When you get home', 'Before he starts'], why: 'A few seconds late, and he thinks the treat was for something else.' },
      { pose: 'hungry', q: 'He gets it wrong three times. What do you do?', a: ['Make it easier', 'Say it louder', 'Push him into place'], why: 'Go back one step to something he can do, praise him, then try again.' },
      { pose: 'stand', q: 'At home everybody uses a different word for the same trick. What happens?', a: ['He gets mixed up', 'He learns faster', 'Nothing'], why: 'Pick one word for each thing, write it down, and let everybody use it.' },
      { pose: 'thirsty', q: 'Does shouting help him to learn?', a: ['No, he only gets scared', 'Yes, if he’s big', 'Yes, but only once'], why: 'A scared dog can’t think. He may also stop showing you that he’s worried, and that is dangerous.' } ] },
  { name: 'When he’s scared', about: 'Fireworks, storms and strange places.', pose: 'hungry', bg: '#a9b7d6', hard: 1,
    teach: 'A scared dog isn’t being naughty. He needs a safe place, time, and you staying calm.',
    q: [
      { pose: 'walk1', q: 'There will be fireworks tonight. When do you walk him?', a: ['While it’s still light', 'In the middle of it', 'Not at all this week'], why: 'Then he has done his business and can stay in when the bangs start. Shut doors and windows too.' },
      { pose: 'sleep', q: 'He hides under the bed. What do you do?', a: ['Let him stay there', 'Pull him out', 'Block it off'], why: 'Hiding is how he copes. Give him a dark corner with blankets, and let him go in and out as he likes.' },
      { pose: 'sit', q: 'What helps on a loud night?', a: ['Curtains shut and the TV on', 'All windows open', 'Going out to watch'], why: 'Fewer flashes, and a normal noise on top of the bangs.' },
      { pose: 'bow', q: 'He comes to you, shaking. May you stroke him?', a: ['Yes, if he wants it', 'No, that makes it worse', 'Only with a treat'], why: 'Comfort doesn’t make fear grow. Stay calm, and let him choose to come or go.' },
      { pose: 'stand', q: 'He panics every year. What is the best plan?', a: ['Talk to the vet weeks before', 'Get him used to it on the night', 'Wait until he grows out of it'], why: 'It often gets worse with time. A vet can help with training, and with medicine if he needs it.' } ] },
  { name: 'First aid', about: 'What to do before the vet sees him.', pose: 'thirsty', bg: '#e3a79a', hard: 1,
    teach: 'First aid keeps him safe until a vet can see him. Call the vet, say what you see, and do what they tell you.',
    q: [
      { pose: 'walk2', q: 'His paw is cut and bleeds a lot. What first?', a: ['Press a clean cloth on it', 'Hold it in a bath', 'Let him lick it'], why: 'Press firmly and don’t keep looking. If the cloth gets wet, put another on top and go to the vet.' },
      { pose: 'stand', q: 'He’s hurt and you want to help. What could even a kind dog do?', a: ['Bite', 'Nothing, he knows you', 'Go to sleep'], why: 'Pain changes every dog. Move slowly, talk softly, and keep your face away from his.' },
      { pose: 'sock', q: 'He stepped on something very hot. What do you put on his paw?', a: ['Cool running water', 'Butter', 'Ice'], why: 'Cool it for several minutes, then call the vet. Ice and butter do more harm.' },
      { pose: 'eat', q: 'He ate something he shouldn’t have. What does the vet need to know?', a: ['What, how much and when', 'His birthday', 'What he likes to eat'], why: 'Take the packet with you, or a photo of it. Don’t make him sick unless the vet says so.' },
      { pose: 'sleep', q: 'A car hit him and he can’t get up. How do you move him?', a: ['On a blanket or a board, kept flat', 'Make him walk', 'By his front legs'], why: 'Something may be broken. Keep him still and warm, watch the traffic, and get a grown-up to help.' } ] },
];
// Learn: the subjects, each with its lessons
const TOPICS = [['Reading him', 'stand', '#98bbd0', [0, 3]], ['Food', 'eat', '#eab496', [1, 4]], ['Every day', 'walk1', '#a6bd98', [2, 5]], ['Health', 'sleep', '#b7a9cf', [6, 7]], ['Harder lessons', 'jump', '#9cc3a0', [8, 9, 10, 11]]];
// what he learns from each lesson: the first ones are easy, the last ones are hard. [name, short name, pose, words when it is new]
const TRICKS = { bow: ['Take a bow', 'Bow', 'bow'], treat: ['Catch a treat', 'Catch', 'jump'], spin: ['Spin', 'Spin', 'stand'], speak: ['Speak', 'Speak', 'thirsty'], beg: ['Sit up and beg', 'Beg', 'jump'], stay: ['Stay', 'Stay', 'sit'], crawl: ['Crawl', 'Crawl', 'sleep'], shake: ['Shake it off', 'Shake', 'walk2'], free: ['Run free', 'Run free', 'walk1'], slippers: ['Fetch your slippers', 'Slippers', 'sock'], dead: ['Play dead', 'Play dead', 'sleep'], dance: ['Dance on two legs', 'Dance', 'jump'],
  tail: ['Chase his tail', 'Tail', 'walk1'], howl: ['Howl at the moon', 'Howl', 'thirsty'], moon: ['Moonwalk', 'Moonwalk', 'walk2'], roll: ['Roll over', 'Roll', 'sleep'], sneeze: ['A big sneeze', 'Sneeze', 'hungry'], paw: ['Give a paw', 'Paw', 'jump'] };
// round 18: these come out of the presents for good days (aim.js), not out of a lesson
const MOVES = ['tail', 'howl', 'moon', 'roll', 'sneeze', 'paw'];
const TEACHES = ['bow', 'treat', 'spin', 'speak', 'beg', 'stay', 'crawl', 'shake', 'free', 'slippers', 'dead', 'dance'];
// clean line icons for everything outside the game
const ICONS = {
  bowl: '<path d="M3.5 11.5h17l-1.6 6.2a1.8 1.8 0 0 1-1.7 1.3H6.800a1.8 1.8 0 0 1-1.7-1.300z"/><path d="M6.500 8.200c1-1.600 2.300-1.600 3.200-.8.900-1.900 3.500-1.900 4.500 0 1-.7 2.400-.6 3.200.8"/>',
  drop: '<path d="M12 3.500c3.400 4 5.800 7 5.800 10.300a5.800 5.800 0 0 1-11.600 0C6.200 10.500 8.600 7.500 12 3.500z"/><path d="M9.200 14.300a2.900 2.900 0 0 0 2.300 2.600"/>',
  paw: '<path d="M12 12.200c2.700 0 5 2.600 5 5 0 1.700-1.300 2.400-2.600 2.300-.9-.1-1.500-.5-2.400-.5s-1.500.4-2.400.5C8.300 19.600 7 18.900 7 17.200c0-2.400 2.300-5 5-5z"/><circle cx="5.300" cy="11.300" r="1.600"/><circle cx="9.200" cy="6.700" r="1.700"/><circle cx="14.800" cy="6.700" r="1.700"/><circle cx="18.700" cy="11.300" r="1.600"/>',
  pill: '<rect x="2.900" y="8.400" width="18.200" height="7.200" rx="3.600" transform="rotate(-45 12 12)"/><path d="m9.500 9.500 5 5"/>',
  brush: '<path d="M3.500 20.500 14 10"/><path d="m13 7.500 3.500 3.500 4-4L17 3.500z"/><path d="m10.500 6 1.800 1.800M13.700 2.900l1.700 1.700"/>',
  dog: '<path d="M7.500 5.500C5 4 3 6 3.300 9.500c.2 2.300 1.400 3.700 2.700 3.700"/><path d="M16.500 5.500C19 4 21 6 20.700 9.500c-.2 2.300-1.400 3.700-2.700 3.700"/><path d="M7.500 5.500c2.800-1 6.200-1 9 0 1.200 2 1.700 5 1.500 7.700-.3 4-2.700 6.800-6 6.800s-5.700-2.800-6-6.800c-.2-2.700.3-5.700 1.500-7.700z"/><path d="M9.500 10.800v.2M14.500 10.800v.2M10.700 14.500h2.600L12 16z"/>',
  list: '<path d="m3.500 6.500 1.400 1.400L7.500 5M3.500 16.500l1.400 1.400 2.600-2.900M11.500 6.700h9M11.500 16.700h9"/>',
  book: '<path d="M12 6.500C10 5 7 4.500 3.500 4.700v13C7 17.500 10 18 12 19.500c2-1.500 5-2 8.500-1.800v-13C17 4.500 14 5 12 6.500zM12 6.500v13"/>',
  card: '<rect x="4" y="3.500" width="16" height="17" rx="3"/><path d="M12 8v5M9.500 10.500h5M8.500 16.500h7"/>',
  tick: '<path d="m5 12.500 4.500 4.500L19 7.500"/>',
  cross: '<path d="M9.500 3.500h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>',
  back: '<path d="m14.500 5-7 7 7 7"/>',
  go: '<path d="m9 5 7 7-7 7"/>',
  gear: '<path d="M4 7.500h9M17.500 7.500H20M4 16.500h2.500M11 16.500h9"/><circle cx="15.300" cy="7.500" r="2.200"/><circle cx="8.700" cy="16.500" r="2.200"/>',
  camera: '<path d="M4.500 7.500h3l1.300-2h6.400l1.300 2h3A1.500 1.500 0 0 1 21 9v8.500a1.500 1.500 0 0 1-1.500 1.500h-15A1.500 1.500 0 0 1 3 17.500V9a1.500 1.500 0 0 1 1.500-1.500z"/><circle cx="12" cy="13" r="3.400"/>',
  bell: '<path d="M6.500 10a5.500 5.500 0 0 1 11 0c0 4.500 2 5.500 2 6.500h-15c0-1 2-2 2-6.500zM10 19.500a2.200 2.200 0 0 0 4 0"/>',
  tone: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500v17M12 7.500h4.800M12 12h8.500M12 16.500h4.800"/>',
  phone: '<rect x="6.500" y="2.800" width="11" height="18.400" rx="2.800"/><path d="M10.800 18.200h2.400"/>',
  people: '<circle cx="9" cy="8" r="3.300"/><path d="M2.800 19.500c0-3.500 2.800-5.700 6.200-5.700s6.200 2.200 6.200 5.700"/><circle cx="17.300" cy="11" r="2.300"/><path d="M17.500 15.500c2.200 0 3.900 1.500 3.900 4"/>',
  key: '<rect x="3.500" y="6" width="17" height="12" rx="3"/><path d="M8 12h.01M12 12h.01M16 12h.01"/>',
  chart: '<path d="M4.500 19.500v-6M9.500 19.500v-10M14.500 19.500v-7.500M19.500 19.500v-15"/>',
  tree: '<path d="M12 20.500v-7M12 16.500l3-2.500"/><path d="M8 14.500a4 4 0 0 1-1.800-7.200 5.900 5.900 0 0 1 11.600 0A4 4 0 0 1 16 14.500z"/>',
  star: '<path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
  flame: '<path d="M12 3c.5 3.500 5.500 5.500 5.500 11a5.500 5.500 0 0 1-11 0c0-2 1-3.500 2-4.500.3 1.500 1 2.300 2 2.500C10 9 10.500 5.500 12 3z"/>',
  clock: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  me: '<circle cx="12" cy="8" r="3.800"/><path d="M4.500 20c0-4 3.300-6.500 7.500-6.500s7.500 2.500 7.500 6.500"/>',
  shop: '<path d="M4.500 10v9.500h15V10M3.500 9l1.700-5h13.600l1.700 5a2.800 2.800 0 0 1-5.600.300 2.900 2.900 0 0 1-5.800 0A2.800 2.800 0 0 1 3.500 9zM9.500 19.500V14h5v5.500"/>',
  console: '<rect x="5.500" y="2.800" width="13" height="18.400" rx="3"/><rect x="8.500" y="5.800" width="7" height="5.600" rx="1"/><path d="M8.700 15.800h3M10.200 14.300v3M15 14.900v.01M15 17.200v.01"/>',
  hand: '<path d="M4.500 5.500h15a1.500 1.500 0 0 1 1.500 1.500v8a1.500 1.500 0 0 1-1.500 1.500H13L8.500 20v-3.500h-4A1.500 1.500 0 0 1 3 15V7a1.500 1.500 0 0 1 1.500-1.500z"/><path d="M12 8.300v3M12 13.700v.1"/>',
};

/* ---------- line icons, turned into squares so they match the game. Things with a drawing of their own use that ---------- */
const icOf = {}, ART_ICON = { bowl: ['bone', 10, 10], drop: ['drop', 10, 10], paw: ['paw', 10, 10], tree: ['poo', 10, 10] };
const icUrl = n => icOf[n] ||= (() => {
  const N = 16, c = document.createElement('canvas'); c.width = c.height = N * 4; const x = c.getContext('2d', { willReadFrequently: true }); x.scale(N * 4 / 24, N * 4 / 24); x.lineWidth = 2.3; x.lineCap = x.lineJoin = 'round';
  const d = new DOMParser().parseFromString(`<svg xmlns="http://www.w3.org/2000/svg">${ICONS[n]}</svg>`, 'image/svg+xml').documentElement, num = (e, k) => Number(e.getAttribute(k) || 0);
  for (const e of d.children) { const p = new Path2D(); if (e.tagName === 'path') p.addPath(new Path2D(e.getAttribute('d'))); else if (e.tagName === 'circle') p.arc(num(e, 'cx'), num(e, 'cy'), num(e, 'r'), 0, 7); else { const r = num(e, 'rx'), X = num(e, 'x'), Y = num(e, 'y'), W = num(e, 'width'), H = num(e, 'height'); p.moveTo(X + r, Y); p.arcTo(X + W, Y, X + W, Y + H, r); p.arcTo(X + W, Y + H, X, Y + H, r); p.arcTo(X, Y + H, X, Y, r); p.arcTo(X, Y, X + W, Y, r); p.closePath(); } x.save(); const t = /rotate\((-?\d+)/.exec(e.getAttribute('transform') || ''); if (t) { x.translate(12, 12); x.rotate(t[1] * Math.PI / 180); x.translate(-12, -12); } x.stroke(p); x.restore(); }
  const a = x.getImageData(0, 0, N * 4, N * 4).data, o = document.createElement('canvas'); o.width = o.height = N * 4; const y = o.getContext('2d'); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { let s = 0; for (let v = 0; v < 4; v++) for (let u = 0; u < 4; u++) s += a[((j * 4 + v) * N * 4 + i * 4 + u) * 4 + 3]; if (s / 16 > 105) y.fillRect(i * 4, j * 4, 4, 4); }
  return o.toDataURL();
})();
// with the clean text style the same icons stay smooth lines
const icLine = {}, icSvg = n => icLine[n] ||= `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`).replace(/[()']/g, q => '%' + q.charCodeAt(0).toString(16))}`;
const ic = (n, c = '') => `<i class="i ${c}" aria-hidden="true" style="--i:url(${document.documentElement.classList.contains('plain') ? icSvg(n) : icUrl(n)})"></i>`;
const icA = (n, k = 3) => ART_ICON[n] && !(ICONS[n] && document.documentElement.classList.contains('plain')) ? `<img class="sq" src="${Skin.art(ART_ICON[n][0])}" alt="" style="width:${ART_ICON[n][1] * k}px;height:${ART_ICON[n][2] * k}px">` : ic(n);
const pic = (dog, pose) => Home.max(pose), art = n => Skin.art(n);

/* ---------- what coins buy ---------- */
// the shop. A price of null: it can't be bought, it is won in a game (goals.js). Beds: each one only after the one before it
const SHELF = [
  ['fun', 'He uses these himself', [['couch', 'Couch', 60], ['kettle', 'Tea table', 70], ['runway', 'Red carpet', 80], ['easel', 'Painting set', 90], ['cake', 'Party table', 100], ['bear', 'Giant teddy', 120], ['disco', 'Record player', 140], ['tv', 'TV', 180], ['mill', 'Running machine', 220], ['piano', 'Piano', 260], ['tub', 'Hot tub', 400]]],['sleep', 'His bed', [['blanket', 'Blanket', 0], ['cushion', 'Cushion', 30], ['round', 'Round bed', 70], ['sofa', 'Dog sofa', 140], ['royal', 'Royal bed', 300]]],
  ['bed', 'Bed colours', [['blue', 'Blue', 0], ['red', 'Red', 10], ['green', 'Green', 10], ['purple', 'Purple', 10]]],
  ['neck', 'Round his neck', [['red', 'Red collar', 0], ['blue', 'Blue collar', 10], ['green', 'Green collar', 10], ['pink', 'Pink collar', 10], ['spots', 'Red scarf', 25], ['stars', 'Star scarf', 25], ['purple', 'Purple collar', 10], ['orange', 'Orange collar', 10], ['pumpkin', 'Pumpkin scarf', 25], ['snow', 'Snow scarf', 25], ['bow', 'Bow tie', 30], ['redbow', 'Red bow tie', 30], ['rainbow', 'Rainbow collar', 60], ['pearl', 'Pearls', 120], ['gold', 'Gold collar', 80], ['silver', 'Silver chain', 90], ['goldchain', 'Gold chain', 150], ['bling', 'Big gold chain', 280], ['bugs', 'Bug scarf', null]]],
  ['hat', 'Hats', [['beanie', 'Woolly hat', 25], ['party', 'Party hat', 25], ['straw', 'Sun hat', 35], ['cap', 'Red cap', 30], ['rain', 'Rain hat', 35], ['santa', 'Santa hat', 40], ['flowers', 'Flower crown', 40], ['bunny', 'Bunny ears', 45], ['antlers', 'Antlers', 50], ['pilgrim', 'Pilgrim hat', 60], ['witch', 'Witch’s hat', 60], ['cowboy', 'Cowboy hat', 70], ['tophat', 'Top hat', 80], ['pirate', 'Pirate hat', 90], ['wizard', 'Wizard’s hat', 120], ['crown', 'Crown', 200], ['helmet', 'Mole helmet', null], ['chef', 'Chef’s hat', null], ['forest', 'Forest hat', null], ['lotus', 'Water lily', null], ['dolphin', 'Dolphin hat', null]]],
  ['body', 'Clothes', [['red', 'Red jumper', 40], ['stripe', 'Stripy jumper', 45], ['rain', 'Raincoat', 60], ['stars', 'Star pyjamas', 60], ['pumpkin', 'Pumpkin suit', 70], ['xmas', 'Christmas jumper', 70], ...Object.entries(DISGUISE.D).map(([k, o]) => ['z-' + k, o.n, null])]],
  ['face', 'Glasses', [['round', 'Blue glasses', 30], ['sun', 'Sunglasses', 45], ['heart', 'Heart glasses', 60], ['green', 'Green glasses', 30], ['cinema', 'Cinema glasses', 40], ['mask', 'Hero mask', 60], ['ski', 'Ski goggles', 70], ['star', 'Star glasses', 90]]],
  ['extra', 'For his room', [['bone', 'Bone pillow', 20], ['teddy', 'Small teddy', 30], ['lamp', 'Lamp', 45], ['portrait', 'His portrait', 60]]],
  ['bowl', 'Bowls', [['red', 'Red', 15], ['blue', 'Blue', 15], ['yellow', 'Yellow', 15], ['silver', 'Silver', 25]]], ['rug', 'Rugs', [['cream', 'Cream', 30], ['red', 'Red', 30], ['blue', 'Blue', 30], ['green', 'Green', 30], ['sun', 'Yellow', 30], ['rose', 'Pink', 30], ['stripe', 'Stripes', 40], ['round', 'Round rug', 40], ['paw', 'Paw rug', 50]]], ['wall', 'Wall paint', [['sage', 'Green', 20], ['sky', 'Blue', 20], ['peach', 'Peach', 20], ['cream', 'Cream', 20], ['plum', 'Purple', 20], ['rose', 'Pink', 20], ['butter', 'Yellow', 20], ['navy', 'Dark blue', 20]]], ['season', 'Weather', [['summer', 'Summer', 0], ['fall', 'Fall', 200], ['winter', 'Winter', 250]]], ['deco', 'Holidays', [['halloween', 'Halloween', 300], ['thanks', 'Thanksgiving', 300], ['xmas', 'Christmas', 400]]], ['toy', 'Toys', [['ball', 'Tennis ball', 0], ['blue', 'Blue ball', 10], ['rope', 'Rope', 10], ['duck', 'Duck', 15], ['bone', 'Bone', 15], ['disc', 'Frisbee', 20], ['squirrel', 'Squirrel', 25], ['donut', 'Doughnut', 15], ['star', 'Star', 15], ['burger', 'Burger', 20], ['dino', 'Dinosaur', 25], ['plane', 'Plane', 30], ['mole', 'Toy mole', null], ['tick', 'Toy tick', null], ['carrot', 'Carrot', null], ['acorn', 'Acorn', null], ['frog', 'Toy frog', null], ['dolphin', 'Toy dolphin', null], ['pink', 'Pink tennis ball', null]]]];
window.New?.shelf(SHELF);   // the new things of round 46, by price
const OWNED = ['sleep-blanket', 'neck-red', 'bed-blue', 'bowl-red', 'rug-cream', 'wall-sage', 'toy-ball', 'season-summer'], USED = { season: 'summer', deco: '', sleep: 'blanket', neck: 'red', hat: '', face: '', body: '', fun: [], extra: [], bed: 'blue', bowl: 'red', rug: 'cream', wall: 'sage' };
