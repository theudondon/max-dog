// Round 45, 29 Dec 2026: nine more lessons, so every stage has its own things to learn. DRAFTS, like the first twelve: a vet needs to check them before anyone relies on them.
// Same form as in data.js: the first answer is the right one, the app mixes them. They hang on at the end, so what somebody has done already keeps its number.
// Checked on 29 Dec against RSPCA, Dogs Trust, PDSA, Blue Cross, Wood Green, Battersea and the Highway Code (rule 57). What they don't agree on isn't asked.
if (LESSONS.length === 12) {
  const add = (t, l) => { TOPICS[t][3].push(LESSONS.length); LESSONS.push(l); };
  add(2, { name: 'Brushing him', about: 'How to brush, and how often.', pose: 'sit', bg: '#a6bd98',
    teach: 'Brushing takes out loose hair, and your hands find things your eyes miss: a lump, a tick or a sore place. Keep it short and calm.',
    q: [
      { pose: 'stand', q: 'Which dog needs the most brushing?', a: ['One with a long or curly coat', 'One with a short coat', 'They all need the same'], why: 'Long and curly hair gets knots easily and often needs a brush every day. A short coat needs it less often.' },
      { pose: 'sit', q: 'He has never seen a brush. How do you start?', a: ['Let him sniff it, then a few strokes and a treat', 'Hold him still and do all of him', 'Brush him while he eats'], why: 'A few good seconds today, a few more tomorrow. Then he learns that the brush is nice.' },
      { pose: 'hungry', q: 'You find a tight knot. What do you do?', a: ['Ask a grown-up or a groomer', 'Pull it out quickly', 'Cut it off with scissors'], why: 'Pulling hurts, and his skin can be caught up in the knot, so scissors can cut him.' },
      { pose: 'sleep', q: 'You feel a new lump while you brush him. What now?', a: ['Tell a grown-up, and ask the vet', 'Press it hard', 'Wait a year'], why: 'Most lumps are harmless, but only a vet can tell. Remember where it was.' },
      { pose: 'walk2', q: 'He walks away in the middle of it. What does that tell you?', a: ['He needs a break', 'He’s being rude', 'He wants you to hold him'], why: 'Let him go and try again later. If he can leave, he comes back more easily.' } ] });
  add(2, { name: 'Home alone', about: 'How long he can be on his own.', pose: 'sleep', bg: '#a6bd98',
    teach: 'Dogs like company. Being alone is something he has to learn, a few minutes at a time.',
    q: [
      { pose: 'sleep', q: 'What is the longest a grown-up dog should be left alone?', a: ['About 4 hours', 'About 8 hours', 'All day, if he has food'], why: 'UK dog charities say about 4 hours at most, and some dogs need less.' },
      { pose: 'sit', q: 'And a puppy?', a: ['Much shorter', 'Just as long', 'Longer, because he sleeps a lot'], why: 'A puppy needs the toilet often and hasn’t learned to be alone yet. Start with a minute or two.' },
      { pose: 'thirsty', q: 'What does he need when you go out?', a: ['Water, his bed and something safe to chew', 'All the doors open to the street', 'The TV as loud as it goes'], why: 'Take him to the toilet first. Then he can settle down.' },
      { pose: 'hungry', q: 'You come home and he has chewed a shoe. What do you do?', a: ['Stay calm and clear it away', 'Shout at him', 'Show him the shoe and tell him off'], why: 'He can’t link your anger to something he did hours ago. He may have been bored or worried.' },
      { pose: 'stand', q: 'He howls every time you leave. What does it mean?', a: ['He’s unhappy on his own', 'He’s singing', 'He’s cross with you'], why: 'He isn’t naughty. Leave him for a shorter time, and ask a vet or a trainer for help.' } ] });
  add(2, { name: 'A good night’s sleep', about: 'Where he sleeps, and how much.', pose: 'sleep', bg: '#a6bd98',
    teach: 'Dogs sleep much more than we do. A dog who doesn’t get enough rest can be grumpy or wild.',
    q: [
      { pose: 'sleep', q: 'How much do most grown-up dogs sleep in a day and a night?', a: ['About half of it', 'Two hours', 'Exactly 8 hours, like you'], why: 'Often 12 hours or more, in many short naps. Puppies and old dogs need even more.' },
      { pose: 'sit', q: 'Where should his bed be?', a: ['In a quiet corner without a draught', 'In front of the door', 'Next to the hot oven'], why: 'He should be able to rest while everybody else is walking about.' },
      { pose: 'stand', q: 'He’s asleep and you want to play. What do you do?', a: ['Let him sleep', 'Jump on his bed', 'Tickle his ear'], why: 'A dog who gets a fright in his sleep can snap, even a kind one. If you must wake him, call him softly from a distance.' },
      { pose: 'walk1', q: 'What helps him to sleep through the night?', a: ['A last toilet break before bed', 'A wild game before bed', 'A large meal at midnight'], why: 'Then his bladder is empty and he’s calm. The same time every night helps, too.' },
      { pose: 'hungry', q: 'He suddenly sleeps much more than before, and doesn’t want to play. What now?', a: ['Ask the vet', 'Wake him all the time', 'Give him more food'], why: 'A change like that can mean he’s ill or in pain.' } ] });
  add(3, { name: 'Clean teeth', about: 'How to brush his teeth.', pose: 'sit', bg: '#b7a9cf',
    teach: 'Sore gums hurt, but dogs hardly ever show it. Brushing is the best way to keep his teeth healthy.',
    q: [
      { pose: 'sit', q: 'How often should you brush his teeth?', a: ['Every day', 'Once a month', 'On his birthday'], why: 'New dirt sticks to his teeth every day. If you miss one, just go on the next day.' },
      { pose: 'eat', q: 'Which toothpaste may you use?', a: ['Toothpaste made for dogs', 'Yours', 'Any, if it’s mint'], why: 'He swallows it. Some toothpaste for people has xylitol in it, and that is poison for dogs.' },
      { pose: 'hungry', q: 'How do you start?', a: ['Slowly: touch his lips first, then a tooth', 'Open his mouth wide and brush it all', 'Do it while he’s asleep'], why: 'Take a few weeks. A little every day, and stop while he still likes it.' },
      { pose: 'stand', q: 'Which part matters most?', a: ['Where the teeth meet the gums', 'Only the tips', 'The tongue'], why: 'That’s where dirt collects and gums get sore.' },
      { pose: 'thirsty', q: 'His breath smells very bad. What can that mean?', a: ['His teeth or gums are ill', 'He’s thirsty', 'Nothing, all dogs smell like that'], why: 'Ask the vet to have a look before you brush. It may hurt him.' } ] });
  add(3, { name: 'Fleas and ticks', about: 'How to look, and who to tell.', pose: 'sit', bg: '#b7a9cf',
    teach: 'Fleas and ticks are tiny and live on blood. Every dog can get them, clean ones too.',
    q: [
      { pose: 'sit', q: 'He scratches a lot, and you see black dots in his coat. How do you find out if it’s from fleas?', a: ['Put them on wet white paper and see if they turn red', 'Smell them', 'Count them'], why: 'Flea dirt has blood in it, so it goes red-brown when it’s wet. Mud stays brown.' },
      { pose: 'walk1', q: 'When do you look for ticks?', a: ['After walks in long grass or woods', 'Only at Christmas', 'Never, they fall off'], why: 'Feel with your fingers: his head, his ears, his legs and his belly. A tick feels like a small bump.' },
      { pose: 'stand', q: 'You find a tick. What do you do?', a: ['Get a grown-up with a tick remover', 'Squeeze it', 'Burn it off'], why: 'The tool twists it out in one piece. Squeezing or burning can make it worse.' },
      { pose: 'sleep', q: 'He has fleas. What else needs cleaning?', a: ['His bed and the whole house', 'Only his bowl', 'Nothing'], why: 'Most of the eggs aren’t on him. They’re in his bed, the carpet and the sofa.' },
      { pose: 'hungry', q: 'Which flea medicine may he have?', a: ['One the vet chose for him', 'One for cats', 'Any one from the shelf'], why: 'It has to fit his weight and his age. Some dog medicine is very dangerous for cats, so tell the vet if you have one.' } ] });
  add(3, { name: 'At the vet', about: 'What happens there, and how you help.', pose: 'stand', bg: '#b7a9cf',
    teach: 'The vet isn’t only for when he’s ill. A check-up once a year finds things early.',
    q: [
      { pose: 'stand', q: 'How often should a healthy dog see the vet?', a: ['At least once a year', 'Only when he’s ill', 'Every day'], why: 'The vet looks at his teeth, heart and weight, and says which jabs he needs.' },
      { pose: 'sit', q: 'What are jabs for?', a: ['They protect him from bad illnesses', 'They make him grow', 'They make him brave'], why: 'Some of these illnesses can kill a dog. Puppies need their first jabs before they go everywhere.' },
      { pose: 'hungry', q: 'He’s scared of the vet. What helps?', a: ['Short visits just for a treat', 'Pulling him in quickly', 'Telling him off'], why: 'Ask if you may pop in when it’s quiet. Then not every visit has a needle in it.' },
      { pose: 'eat', q: 'What does the vet want to know?', a: ['What has changed, and since when', 'His favourite game', 'Who his friends are'], why: 'Food, water, toilet, sleep: you see him every day, so you know best. Write it down.' },
      { pose: 'thirsty', q: 'What is the microchip for?', a: ['Finding his family if he gets lost', 'Seeing on a map where he is', 'Counting his steps'], why: 'It only holds a number. If you move house or change your phone number, a grown-up has to tell the database.' } ] });
  add(4, { name: 'Meeting other dogs', about: 'When to say hello, and when not to.', pose: 'bow', bg: '#9cc3a0', hard: 1,
    teach: 'He doesn’t have to be friends with every dog. Passing by calmly is good manners, too.',
    q: [
      { pose: 'walk1', q: 'Yours is off the lead. A dog on a lead comes towards you. What do you do?', a: ['Call yours back and put his lead on', 'Let him run over', 'Shout that yours is friendly'], why: 'The other dog may be old, ill or scared. He can’t get away on his lead.' },
      { pose: 'stand', q: 'A dog has a yellow lead or ribbon. What does it often mean?', a: ['He needs space', 'He’s a puppy', 'He won a prize'], why: 'Keep away and give him room. But not every dog who needs space wears one.' },
      { pose: 'bow', q: 'Two dogs sniff and move in a loose curve. How is it going?', a: ['Well', 'Badly', 'You can’t tell'], why: 'Loose bodies and curves are friendly. Stiff, still and staring isn’t: then walk on.' },
      { pose: 'jump', q: 'They play, and one keeps trying to get away. What now?', a: ['Call yours and give them a break', 'Let them sort it out', 'Hold the other dog'], why: 'Good play goes both ways. If only one of them has fun, it’s time to stop.' },
      { pose: 'hungry', q: 'Two dogs start to fight. What must you never do?', a: ['Put your hands in between', 'Get a grown-up', 'Stay back'], why: 'Even your own dog can bite you by mistake. Keep away and shout for a grown-up.' } ] });
  add(4, { name: 'In the car', about: 'How he travels safely.', pose: 'sit', bg: '#9cc3a0', hard: 1,
    teach: 'A loose dog in a car is a danger to himself and everybody else. And a parked car gets hot very quickly.',
    q: [
      { pose: 'sit', q: 'Where does he sit in the car?', a: ['In a harness, a crate or behind a guard', 'On your lap', 'With his head out of the window'], why: 'The Highway Code says dogs should be held safely, so they can’t disturb the driver or get hurt.' },
      { pose: 'thirsty', q: 'It’s 22 degrees and sunny. May he wait in the car for 10 minutes?', a: ['No', 'Yes, with a window open', 'Yes, if it’s in the shade'], why: 'A car gets much hotter than the air outside, very fast. An open window doesn’t help enough. Dogs die like this.' },
      { pose: 'hungry', q: 'You see a dog in a hot car. He’s panting hard and can’t stand up. What now?', a: ['Get a grown-up to call 999', 'Come back in an hour', 'Knock and walk on'], why: 'This is an emergency. The police can tell you what to do, and they can open the car.' },
      { pose: 'walk1', q: 'It’s a long drive. What does he need?', a: ['A stop to drink, walk and go to the toilet', 'A large meal just before', 'Nothing, he sleeps'], why: 'Plan a break every couple of hours. A full stomach can make him sick on the way.' },
      { pose: 'stand', q: 'You arrive and open the door. What first?', a: ['His lead, before he jumps out', 'Let him run', 'Call his name from far away'], why: 'Many dogs are so excited that they jump straight into the road. Teach him to wait.' } ] });
  add(4, { name: 'Busy places', about: 'Roads, shops and crowds.', pose: 'walk1', bg: '#9cc3a0', hard: 1,
    teach: 'A town is loud and full of legs and wheels. Short trips to quiet places first, and busy ones later.',
    q: [
      { pose: 'walk1', q: 'You walk beside a road. How do you hold him?', a: ['On a short lead, away from the traffic', 'On a long lead, so he can sniff', 'Off the lead, if he’s good'], why: 'Even a well trained dog can jump at a bang or a cat.' },
      { pose: 'sit', q: 'You want to go into a shop. May he wait outside alone?', a: ['No, dogs get stolen and scared', 'Yes, tied to a post', 'Yes, if you’re quick'], why: 'Go when somebody can stay with him, or leave him at home.' },
      { pose: 'hungry', q: 'He yawns, licks his lips and tucks his tail in at the market. What do you do?', a: ['Take him somewhere quiet', 'Go into the middle', 'Pick him up to show him'], why: 'He’s telling you that it’s too much. Distance helps more than words.' },
      { pose: 'bow', q: 'A small child runs up to stroke him. What do you say?', a: ['“Please ask first, and wait for him to come”', '“Hug him, he likes it”', 'Nothing'], why: 'You speak for him. He should choose if he wants to be stroked.' },
      { pose: 'thirsty', q: 'It’s a hot day in town. How do you test the pavement?', a: ['Hold the back of your hand on it for 5 seconds', 'Look at it', 'Ask him to walk faster'], why: 'If it’s too hot for your hand, it’s too hot for his paws. Walk on grass, or go early in the morning.' } ] });
}
// Cups that were won before the new lessons came: the points stay in the level, so nobody falls back. Once for each person (stat().l21)
const Lessons9 = window.Lessons9 = { OLD: [[0, 3], [1, 4], [2, 5], [6, 7], [8, 9, 10, 11]], keep(k, M, lv) { const s = stat(k); if (s.l21) return 0; s.l21 = 1; const lost = Lessons9.OLD.filter((L, t) => L.length < TOPICS[t][3].length && wonSubject(M || {}, L) && !wonSubject(M || {}, TOPICS[t][3])).length; if (lost && lv) lv.b += lost * 10; return lost; } };
