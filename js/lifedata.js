/* Everything written down for the long game: places to travel to, clothes, neighbours, letters, photo moments and seasons. */
{
  const M = 60, H = 3600;
  /* ---------- adventures: real time, always safe. like = the character that finds more there ---------- */
  G.DEST = [
    { id: 'hedge', n: 'The big hedge', time: 3 * M, lvl: 2, need: 0, like: 'curious', d: 'A short stroll. Nobody has ever gone further than this without a snack.', cards: [
      ['Leaf inspection', 'Every single leaf has been checked. Two were suspicious.', 0, 'sit'], ['A very big snail', '{n} let the snail win the race. Out of politeness.', 0, 'crouch'], ['Evening patrol', 'The hedge is secure. You may sleep now.', 1, 'stand'], ['Nap found', 'Grass: warm. Plans: cancelled.', 0, 'loaf'], ['Fireflies', 'Somebody left the stars down here. {n} guarded all of them.', 2, 'sit']],
      souv: [['leaf', 'Heart-shaped leaf'], ['shell2', 'Snail’s old house'], ['acorn', 'Lucky acorn'], ['button', 'Lost blue button'], ['clover', 'Four-leaf clover']] },
    { id: 'market', n: 'Harbour market', time: 30 * M, lvl: 3, need: 1, like: 'greedy', d: 'Fish, noise and people who drop things. Heaven.', cards: [
      ['The fish stall', 'The fishmonger says hello. The fishmonger also says he is one fish short.', 0, 'beg'], ['Cheese tasting', '{n} has opinions about cheese now.', 0, 'sit'], ['Best seat in town', 'An empty crate. Better than any sofa you ever bought.', 0, 'loaf'], ['Closing time', 'They let {n} ring the bell.', 1, 'sit'], ['Night market', 'Paper lanterns everywhere. {n} only fell in love with nine of them.', 2, 'stand']],
      souv: [['fishb', 'Polite fishbone'], ['coinold', 'Foreign coin'], ['spoon', 'Tasting spoon'], ['ticket', 'Ferry ticket'], ['bellg', 'Market bell']] },
    { id: 'lake', n: 'Lily lake', time: 1 * H, lvl: 4, need: 3, like: 'calm', d: 'Dragonflies, frogs and a wobbly jetty.', cards: [
      ['On the jetty', 'The other cat in the water copies everything {n} does.', 0, 'sit'], ['Frog choir', 'Third frog from the left was flat.', 1, 'sit'], ['Lily landing', 'It holds. It holds. It does not hold.', 0, 'stand'], ['Morning mist', '{n} says the lake was not awake yet either.', 3, 'loaf'], ['Moon in the water', 'Tried to pick it up for you. Slippery.', 2, 'crouch']],
      souv: [['lily', 'Pressed lily'], ['dragon', 'Dragonfly wing'], ['pebble', 'Skipping stone'], ['frog', 'Clay frog'], ['pearl', 'River pearl']] },
    { id: 'mill', n: 'The old windmill', time: 2 * H, lvl: 5, need: 6, like: 'playful', d: 'The miller has mice. Had mice.', cards: [
      ['Chief of mice', 'Hired on the spot. Paid in cream.', 0, 'stand'], ['Sunflower maze', 'Follow the tail tip. That is {n}.', 0, 'sit'], ['Flour day', 'This is {n}. No, really.', 0, 'loaf'], ['Slow sails', 'Watching them turn is a full-time job.', 1, 'sphinx'], ['Harvest night', 'Somebody played the accordion. {n} sang.', 2, 'sit']],
      souv: [['wheat', 'Ear of wheat'], ['sunfl', 'Sunflower seed'], ['mousetoy', 'Retired toy mouse'], ['flour', 'Bag of flour'], ['weather', 'Little weathercock']] },
    { id: 'bay', n: 'Sandy bay', time: 4 * H, lvl: 7, need: 10, like: 'lazy', d: 'The largest litter tray in the world.', cards: [
      ['Beach towel', 'It was somebody else’s towel. It was.', 0, 'lounge'], ['Sandcastle', 'King {n} the First. Ruled until high tide.', 0, 'sit'], ['Crab talks', 'Negotiations failed. Nose is fine.', 0, 'crouch'], ['Golden hour', '{n} waved at a boat. The boat waved back.', 1, 'sit'], ['Bonfire', 'Warm paws, salty whiskers, no regrets.', 2, 'loaf']],
      souv: [['shell', 'Pink shell'], ['star', 'Sea star'], ['bottle', 'Message in a bottle'], ['crab', 'Crab’s business card'], ['anchor', 'Tiny anchor']] },
    { id: 'wood', n: 'Whispering wood', time: 6 * H, lvl: 9, need: 16, like: 'shy', d: 'Mushrooms, owls and paths that move when nobody looks.', cards: [
      ['Mushroom ring', '{n} did not step inside. {n} is not a kitten.', 0, 'sit'], ['A borrowed den', 'The fox comes home at eight. Left by half past seven.', 1, 'loaf'], ['Owl school', 'Lesson one: turn head. Lesson two: turn head more.', 2, 'sit'], ['Autumn slide', 'Leaf pile rating: ten out of ten.', 0, 'lounge'], ['The oldest tree', 'It knew your grandmother.', 3, 'sit']],
      souv: [['mush', 'Dried mushroom'], ['feather', 'Owl feather'], ['cone', 'Pine cone'], ['key', 'Rusty key'], ['amber', 'Amber with a gnat']] },
    { id: 'light', n: 'Storm lighthouse', time: 8 * H, lvl: 12, need: 24, like: 'chatty', d: 'Send someone overnight. The keeper loves company.', cards: [
      ['Keeper’s assistant', 'The light must turn. So must {n}, twice, before lying down.', 1, 'sit'], ['Big waves', '{n} hissed at the sea. The sea went away for a while.', 0, 'stand'], ['Seagull trouble', 'One sandwich, two claims.', 0, 'crouch'], ['Night shift', 'Fourteen ships home safely. You are welcome.', 2, 'sit'], ['First light', 'Coffee for the keeper, cream for {n}.', 3, 'loaf']],
      souv: [['rope', 'Sailor’s knot'], ['gull', 'Gull feather'], ['lens', 'Chip of the great lens'], ['map', 'Sea map'], ['compass', 'Brass compass']] },
    { id: 'peak', n: 'Snowy peak', time: 10 * H, lvl: 15, need: 34, like: 'elegant', d: 'Thick fur recommended. Scarf provided.', cards: [
      ['Paw prints', 'First cat up here. There is proof.', 0, 'stand'], ['Snow cat', '{n} built a friend. It does not talk much.', 0, 'sit'], ['Hot soup hut', 'The hut has one stove and now it has one cat.', 1, 'loaf'], ['Northern lights', 'The sky was doing it on purpose.', 2, 'sit'], ['Above the clouds', 'You can see the house from here. Your light was on.', 3, 'sit']],
      souv: [['snowfl', 'Snowflake in glass'], ['edel', 'Edelweiss'], ['bellcow', 'Cowbell'], ['mitten', 'One red mitten'], ['crystal', 'Mountain crystal']] },
    { id: 'moon', n: 'The moon train', time: 8 * H, lvl: 1, need: 0, story: 8, like: 'cuddly', d: 'Leaves from a platform that is not on any map. Only for the very best of friends.', cards: [
      ['Platform zero', 'The ticket was made of light.', 2, 'sit'], ['Window seat', 'The town got small, then it got beautiful.', 2, 'loaf'], ['Moon meadow', 'Silver grass. It tickles.', 2, 'stand'], ['The silver cat', 'She was waiting. She knew your name.', 2, 'sit'], ['Last stop: home', '{n} asked the driver to stop at Bero Lane.', 3, 'sit']],
      souv: [['mticket', 'Ticket made of light'], ['mdust', 'Jar of moon dust'], ['mlamp', 'Conductor’s lamp'], ['mthread', 'Silver whisker'], ['mstone', 'Moonstone']] },
    /* opens with the late reading room; it stands last, so that the places in the cabinet stay where they are */
    { id: 'isle', n: 'The wandering island', time: 10 * H, lvl: 25, need: 38, of: 'books', like: 'curious', d: 'A loose page from the atlas in the reading room. It says: never in the same place twice.', cards: [
      ['Not on any map', 'It was not where the map said. It had swum on a little.', 0, 'stand'], ['Two coconuts', 'One for {n}, one for the parrot. The parrot took both.', 0, 'sit'], ['The island blinks', 'Nobody moved. Then {n} blinked back, very slowly.', 1, 'sit'], ['Blue footprints', 'Every step at the edge of the water lit a small star.', 2, 'crouch'], ['The way home', 'It brought {n} all the way to the harbour. No ticket needed.', 3, 'loaf']],
      souv: [['atlas', 'Loose page from the atlas'], ['coco', 'Coconut bowl'], ['parrot', 'Parrot feather'], ['glowsh', 'Shell that glows'], ['jturt', 'Little jade turtle']] },
  ];
  G.DE = Object.fromEntries(G.DEST.map(d => [d.id, d]));
  G.LUNCH = [
    { id: 'none', n: 'No lunch', d: 'Finds something on the way.', luck: 0 },
    { id: 'treat', n: 'Salmon rolls', d: 'Two salmon treats. A little more luck.', luck: .18, cost: { treat: 2 } },
    { id: 'herb', n: 'Garden pie', d: 'Three herbs. Brings back two souvenirs.', luck: .3, cost: { herb: 3 }, two: 1 },
    { id: 'feast', n: 'Picnic for heroes', d: 'Six herbs and three treats. Rare finds are likely.', luck: .6, cost: { herb: 6, treat: 3 }, two: 1 },
    { id: 'lemon', n: 'Lemon cake', d: 'Three lemons from the sun room. Two souvenirs, and rare finds are likely.', luck: .6, cost: { lemon: 3 }, two: 1, of: 'sunny' },
  ];

  /* ---------- clothes and treasures from the attic: paid with paw prints ---------- */
  G.FITS = [
    { id: 'bell', s: 'neck', n: 'Bell collar', cost: 8 }, { id: 'bow', s: 'neck', n: 'Red bow tie', cost: 12 }, { id: 'band', s: 'neck', n: 'Traveller’s bandana', cost: 14 }, { id: 'scarf', s: 'neck', n: 'Striped scarf', cost: 20 }, { id: 'pearls', s: 'neck', n: 'Pearl necklace', cost: 34, ch: 3 }, { id: 'ruff', s: 'neck', n: 'Royal ruff', cost: 48, ch: 4 }, { id: 'lei', s: 'neck', n: 'Flower garland', cost: 26, ch: 2 },
    { id: 'party', s: 'head', n: 'Party hat', cost: 10 }, { id: 'sprout', s: 'head', n: 'Tiny sprout', cost: 12 }, { id: 'beanie', s: 'head', n: 'Bobble hat', cost: 18 }, { id: 'straw', s: 'head', n: 'Straw hat', cost: 22, ch: 1 }, { id: 'beret', s: 'head', n: 'Painter’s beret', cost: 24, ch: 2 }, { id: 'flower', s: 'head', n: 'Flower crown', cost: 30, ch: 2 }, { id: 'chef', s: 'head', n: 'Chef’s hat', cost: 32, ch: 3 }, { id: 'captain', s: 'head', n: 'Captain’s cap', cost: 40, ch: 4 }, { id: 'top', s: 'head', n: 'Top hat', cost: 46, ch: 5 }, { id: 'wizard', s: 'head', n: 'Wizard hat', cost: 55, ch: 6 }, { id: 'crown', s: 'head', n: 'Golden crown', cost: 90, ch: 7 },
    { id: 'specs', s: 'face', n: 'Round glasses', cost: 18 }, { id: 'shades', s: 'face', n: 'Sunglasses', cost: 26, ch: 2 }, { id: 'hearts', s: 'face', n: 'Heart glasses', cost: 36, ch: 4 }, { id: 'mono', s: 'face', n: 'Monocle', cost: 44, ch: 5 },
    { id: 'santa', s: 'head', n: 'Winter elf hat', cost: 16, sea: 'winter' }, { id: 'antler', s: 'head', n: 'Little antlers', cost: 20, sea: 'winter' }, { id: 'bunny', s: 'head', n: 'Bunny ears', cost: 18, sea: 'spring' }, { id: 'pump', s: 'head', n: 'Pumpkin cap', cost: 20, sea: 'pumpkin' }, { id: 'witch', s: 'neck', n: 'Bat bow', cost: 16, sea: 'pumpkin' }, { id: 'heartc', s: 'neck', n: 'Heart collar', cost: 18, sea: 'love' }, { id: 'sun', s: 'head', n: 'Sunflower hat', cost: 18, sea: 'summer' }, { id: 'catday', s: 'head', n: 'Cat Day tiara', cost: 28, sea: 'catday' },
    { id: 'locket', s: 'neck', n: 'Golden locket', gift: 'Friendship level 10' }, { id: 'moon', s: 'head', n: 'Moon tiara', gift: 'The end of Grandma’s story' }, { id: 'medal', s: 'neck', n: 'League medal', gift: 'Reach the Gold league' }, { id: 'halo', s: 'head', n: 'Ring of stars', gift: 'Forty-five postcards' }, { id: 'gym', s: 'head', n: 'Gym headband', gift: 'Fill a stamp card at Splash Paws' },
  ];
  G.FIT = Object.fromEntries(G.FITS.map(f => [f.id, f]));
  /* furniture that only the attic has; built in furniture3.js */
  const f = (id, n, w, h, paws, ch, o) => ({ id, n, cat: 'attic', cost: 0, lvl: 1, paws, ch, ...o, desc: o.d, w, d: h });
  G.ATTIC = [
    f('cup', 'Teacup bed', 2, 2, 24, 0, { use: 'sleep', pow: 1.7, spots: 1, com: 8, d: 'One lump or two? One cat.' }),
    f('mbox', 'Music box', 1, 1, 30, 1, { com: 9, d: 'A tiny dancer turns all day. Tap it for a tune.' }),
    f('mlamp', 'Moon lamp', 1, 1, 36, 2, { com: 10, light: 1, d: 'Grandma’s night light. Nobody is afraid of the dark any more.' }),
    f('train', 'Toy railway', 4, 4, 60, 3, { use: 'watch', pow: 2.2, com: 14, flat: 0, d: 'Round and round it goes, and so do the heads.' }),
    f('rocket', 'Cardboard rocket', 3, 3, 52, 3, { use: 'play', pow: 2.2, spots: 1, hide: 1, com: 12, d: 'Destination: under the bed.' }),
    f('wall', 'Postcard wall', 4, 1, 44, 2, { com: 14, d: 'Shows the latest postcards from your travellers.' }),
    f('cabinet', 'Souvenir cabinet', 3, 1, 50, 3, { com: 16, light: 1, d: 'Fills up with the treasures they bring home.' }),
    f('swan', 'Swan bed', 3, 3, 75, 5, { use: 'sleep', pow: 2.3, spots: 2, com: 18, d: 'For cats who dream of lakes.' }),
    f('globe', 'Giant snow globe', 2, 2, 40, 0, { com: 14, light: 1, sea: 'winter', use: 'watch', pow: 1.6, d: 'It is always snowing somewhere.' }),
    f('fir', 'Winter fir', 3, 3, 34, 0, { com: 18, light: 1, sea: 'winter', d: 'With forty lights and one suspicious ornament.' }),
    f('eggs', 'Blossom basket', 2, 2, 28, 0, { com: 11, sea: 'spring', d: 'Tulips, twigs and painted eggs.' }),
    f('jack', 'Glowing pumpkins', 2, 1, 26, 0, { com: 11, light: 1, sea: 'pumpkin', d: 'Three grins in the dark.' }),
    f('parasol', 'Beach corner', 3, 3, 32, 0, { use: 'sleep', pow: 1.7, spots: 1, com: 12, sea: 'summer', d: 'Sand not included. Thank goodness.' }),
    f('hbal', 'Heart balloons', 1, 1, 22, 0, { com: 10, sea: 'love', d: 'They bob whenever somebody walks past.' }),
  ];

  G.ITEMS.push(...G.ATTIC); for (const i of G.ATTIC) G.I[i.id] = i;

  /* ---------- the neighbours: likes = a tag from the order list ---------- */
  G.NB = [
    { id: 'joan', n: 'Granny Joan', c: '#c2557e', like: 'long', job: 'knits next door', say: ['I am Joan, dear, from number four. Your grandmother and I shared a fence and most of our secrets.', 'Your cat sat on my knitting for an hour. I have never been so warm or so late.', 'I found an old photo of Bero. One girl, eleven cats, and flower beds all the way down the lane.', 'She always said the silver one would come back. I thought she meant the teapot.', 'You are family now. That means you have to eat what I cook.'] },
    { id: 'remy', n: 'Baker Remy', c: '#c07a1e', like: 'orange', job: 'runs the bakery', say: ['Orange cats and warm bread. That is all I need from life.', 'My cat has gained a kilo. I blame the brioche. I also baked the brioche.', 'I named a bun after your house. It is mostly crumbs and it sells very well.', 'We did a taste test. Seven cats, one winner. The winner was all of it.', 'First loaf of every morning is yours. No arguments.'] },
    { id: 'isla', n: 'Captain Isla', c: '#2b6cb0', like: 'black', job: 'sails the ferry', say: ['A black cat on board means calm seas. I need all the calm I can get.', 'The crew salutes the cat now. Nobody told them to.', 'If your travellers ever need a lift, my ferry goes to the bay.', 'I saw a light over the hill last night. Not a star. It moved like a cat.', 'You have a place at my table on every sea.'] },
    { id: 'quill', n: 'Professor Quill', c: '#6b52b8', like: 'points', job: 'studies the stars', say: ['Colour points are temperature-sensitive, did you know? The coldest parts turn darkest. Marvellous.', 'My cat has corrected two of my papers by sitting on them.', 'The old observatory above the lane still works. In theory. My favourite place, theory.', 'Your grandmother’s notes mention a cat with fur like moonlight. She was a careful observer.', 'I have named a small comet after your house. It will be back in 212 years.'] },
    { id: 'dell', n: 'Farmer Dell', c: '#3f8a4a', like: 'tabby', job: 'grows everything', say: ['Tabbies are honest cats. You always know where you are with a tabby.', 'The mice have left a letter of resignation.', 'Take some seeds. Things grow well on your side of the lane.', 'Bero’s cherry tree is only sleeping. I have seen trees do that.', 'Harvest is in. Half of it is on your doorstep.'] },
    { id: 'ana', n: 'Violinist Ana', c: '#b2475c', like: 'grey', job: 'plays at the bandstand', say: ['Grey cats have perfect pitch. It is a fact I made up, but listen to them.', 'We practise together. One of us is very critical.', 'There was a bandstand here once. I would play there every Sunday.', 'I wrote a tune about your lane. It starts sad and then a kitten arrives.', 'The Sunday concert is for you. Bring everyone. All forty of them.'] },
    { id: 'leo', n: 'Leo the postman', c: '#1f8a8a', like: 'white', job: 'knows every door', say: ['Dogs chase me, geese hate me. Cats just judge me. I prefer cats.', 'Your cat walks half my round with me. The parcels are late but I am happy.', 'I have a letter here with no sender. Smells like lavender. It is for you.', 'You get more postcards than the whole town together, you know that?', 'I put a cushion in my mailbag. For my colleague.'] },
    { id: 'finch', n: 'Mayor Finch', c: '#8a6a1f', like: 'tortie', job: 'cuts ribbons', say: ['The town needs charm. You seem to be producing it in litters.', 'The council voted to give the cats a holiday. It passed eleven to zero.', 'Bero Lane is on the visitor map again. In the middle, with a little heart.', 'I moved my office next to a sunny window. Purely for the cat. Purely.', 'I hereby hand you the key to the town. It is ceremonial. It also opens the bakery.'] },
  ];
  G.NBN = Object.fromEntries(G.NB.map(n => [n.n, n]));
  G.NBLV = [1, 8, 24, 60, 130]; // points for each friendship step

  /* ---------- Grandma's letters ---------- */
  /* tasks: a = already counts from the whole game, otherwise counted from the start of the chapter */
  G.STORY = [
    { t: 'The house on Bero Lane', b: 'sign', bn: 'A sign for the lane', cost: 150, paws: 10, l: 'My dear, if you are reading this, the house is yours, and so is whoever is asleep on the good chair. Bero Lane was the prettiest lane in town once. It is named after Bero, a girl who loved cats so much that they followed her to school, all in a row. I let the lane go a little. Will you wake it up again? Start small. Start with a sign, so people know somebody lives here.', task: [['Welcome a litter', 'born', 1], ['Sell 2 cats to good homes', 'sold', 2], ['Reach level 3', 'lvl', 3]] },
    { t: 'What the flowers know', b: 'beds', bn: 'Flower beds beside the path', cost: 700, paws: 14, l: 'You found the sign. Good. There were flower beds from my door to the gate, and every evening a cat sat between them that did not belong to anybody. Silver, like a spoon. Bero knew every cat in town by name, and even she could not tell me whose it was. I never told anybody else. They would have said that I had been at the sherry. Get ready first, then we plant them together, you and I. The silver cat liked the flowers.', task: [['Make 3 wishes come true', 'wish', 3], ['Send a cat on an adventure', 'trip', 1], ['Deliver an order', 'orders', 1, 1]] },
    { t: 'The pond that remembers', b: 'pond', bn: 'A pond with lilies and a bridge', cost: 4000, paws: 18, l: 'She came to the pond to drink. I saw her reflection before I saw her, and when I looked up there was only the reflection. I was not frightened. Have you ever been looked at by the moon? It was like that. Clean out the pond, my dear. Let it have something to reflect again.', task: [['Collect 5 different postcards', 'cards', 5, 1], ['Reach friendship level 3 with a cat', 'friend', 3, 1], ['Catch 4 photo moments', 'mom', 4, 1]] },
    { t: 'Lanterns for a visitor', b: 'lamps', bn: 'Lanterns along the lane', cost: 18000, paws: 24, l: 'I hung lanterns so she could find the way. Isn’t that silly? A cat who glows, and I hang up lanterns. But she came closer each night: the gate, the step, the mat. I left the door open a hand’s width. That is the trick with cats and with people. A hand’s width, and then you wait.', task: [['Win a blue ribbon', 'wins', 1, 1], ['Make 12 wishes come true', 'wish', 12], ['Collect 12 different postcards', 'cards', 12, 1]] },
    { t: 'The house in the tree', b: 'tree', bn: 'A treehouse with a view', cost: 60000, paws: 30, l: 'I built the treehouse to watch for her, and your mother used it to hide from the dishes. Up there I understood something: the silver cat did not come every night. She came on the nights when the house was full. Full of noise, full of fur, full of Bero laughing in the kitchen with a kitten in each pocket. So fill it up. And keep a kitten now and then, and later a kitten of that kitten. She always sat longest beside the old families.', task: [['Meet 14 breeds', 'dex', 14, 1], ['Reach friendship level 5 with a cat', 'friend', 5, 1], ['Open 4 weekly gifts', 'wgift', 4]] },
    { t: 'Music on Sundays', b: 'band', bn: 'The old bandstand', cost: 220000, paws: 36, l: 'One Sunday the band played late, and she sat on the roof of the bandstand in front of everybody, and nobody looked up. Only me. I waved. I am quite sure that she blinked, slowly, the way they do when they mean it. Build it again. Play something. Somebody should look up this time.', task: [['Collect 28 different postcards', 'cards', 28, 1], ['Be good friends with 5 neighbours', 'nb3', 5, 1], ['Make 12 more wishes come true', 'wish', 12]] },
    { t: 'The tree that Bero planted', b: 'cherry', bn: 'Bero’s cherry tree', cost: 320000, paws: 44, l: 'Bero planted this tree when she was seven, because her cats needed something to climb. Soon there was a cat on every branch, and people began to say: let us walk down Bero’s lane. That is how we got our name. The tree stopped blooming the spring the silver cat stopped coming, and I grew old, which is a thing that happens while you are busy. I do not think that the cat left. I think that I stopped waiting up. Wake the tree, my dear. You are so much better at mornings than I was.', task: [['Reach friendship level 8 with a cat', 'friend', 8, 1], ['Raise a kitten of the 5th generation', 'gen', 5, 1], ['Open 4 more weekly gifts', 'wgift', 4]] },
    { t: 'Where the moon train stops', b: 'dome', bn: 'The observatory on the hill', cost: 600000, paws: 60, l: 'Last letter. Above the lane there is a dome with a telescope, and behind it a platform that is on no map. I went there once with my ticket in my hand and I did not get on, because who would have fed the cats? Send your best friend, the one who would come back from anywhere. And leave the door open a hand’s width.', task: [['Meet a cat with a mythic coat', 'mythic', 1, 1], ['Have a forever friend (level 10)', 'friend', 10, 1], ['Finish 10 more adventures', 'trip', 10]] },
  ];
  G.STORYEND = 'She did not take the train to leave. She took it to come back. You kept the lights on, the bowls full and the door open, and now she is asleep on the good chair as if she had never been anywhere else. Bero will want to know everything, and all of their names, so start practising. Thank you, my dear. I knew it would be you.';

  /* ---------- small wishes, three every real day. {c} the cat, {d} another cat ---------- */
  G.WISH = [
    { k: 'pet', n: 8, t: '{c} would like a long cuddle', h: 'Stroke {c} until the heart is full.', w: 3 }, { k: 'brush', n: 8, t: '{c} dreams of a good brushing', h: 'Take the brush and work through the fur.', w: 2 },
    { k: 'laser', n: 10, t: '{c} wants to chase something', h: 'Use the laser or the feather near {c}.', w: 2 }, { k: 'train', n: 1, t: '{c} wants to show off a trick', h: 'Open the card of {c} and teach a trick.', w: 1.4, age: 4 },
    { k: 'treat', n: 2, t: '{c} smells salmon', h: 'Drop treats next to {c}.', w: 1.6 }, { k: 'near', n: 1, t: '{c} misses {d}', h: 'Carry {c} over to {d} and set them down side by side.', w: 1.8, two: 1 },
    { k: 'lap', n: 12, t: '{c} wants company', h: 'Open the card of {c} and just watch for a little while.', w: 1.6 }, { k: 'fit', n: 1, t: '{c} would like to dress up', h: 'Put a hat, a collar or glasses on {c}.', w: 1, wear: 1 },
    { k: 'photo', n: 1, t: '{c} is ready for a close-up', h: 'Take a photo with {c} in the picture.', w: 1.6 }, { k: 'bed', n: 1, t: '{c} wants to be carried to bed', h: 'Pick up {c} and set the cat down next to a bed.', w: 1.4 },
    { k: 'room', n: 1, t: '{c} fancies a change of scenery', h: 'Carry {c} into another room.', w: 1.2, rooms: 2 },
  ];

  /* ---------- the week: every nice thing counts, one thing counts double ---------- */
  G.WEEKS = [
    { t: 'The big spring clean', k: 'clean', d: 'Scooping and tidying count double.' }, { t: 'Cuddle week', k: 'pet', d: 'Petting counts double.' }, { t: 'Kitten week', k: 'birth', d: 'New kittens count double.' }, { t: 'Travel week', k: 'trip', d: 'Adventures count double.' },
    { t: 'Happy homes', k: 'sell', d: 'Every cat that finds a home counts double.' }, { t: 'School week', k: 'train', d: 'Tricks count double.' }, { t: 'Neighbour week', k: 'order', d: 'Orders count double.' }, { t: 'Spa week', k: 'brush', d: 'Brushing counts double.' },
  ];
  G.WTIER = [80, 240, 500];
  G.LEAGUE = ['Garden', 'Village', 'Town', 'Silver', 'Gold', 'Crystal', 'Star', 'Moon'];
  G.RIVALS = ['Whisker Manor', 'The Purring Oak', 'Villa Velvetpaw', 'Tailspin House', 'Marmalade & Sons', 'Cloudberry Cats', 'The Yawning Lion', 'Bramble Cottage', 'Pawprint Palace', 'Moss & Mittens', 'Teacup Cattery', 'Seven Sunbeams', 'The Third Nap', 'Old Harbour Cats'];

  /* ---------- the real calendar; months count from 0 ---------- */
  G.THEMES = [
    { id: 'winter', n: 'Winter lights', from: [11, 1], to: [0, 7], d: 'Snow on the roofs and a light in every window.' }, { id: 'love', n: 'Valentine’s week', from: [1, 8], to: [1, 16], d: 'Hearts on the fence, cards in the post.' },
    { id: 'spring', n: 'Blossom days', from: [2, 20], to: [3, 24], d: 'Tulips, painted eggs and very busy bees.' }, { id: 'summer', n: 'Long summer', from: [5, 20], to: [6, 25], d: 'Bunting over the lane and warm evenings.' },
    { id: 'catday', n: 'World Cat Day', from: [7, 5], to: [7, 13], d: 'The most important holiday of the year.' }, { id: 'pumpkin', n: 'Pumpkin nights', from: [9, 12], to: [10, 3], d: 'Lanterns that grin, shadows that purr.' },
  ];

  /* ---------- photo moments ---------- */
  G.MOM = [
    ['nap', 'Fast asleep', 'A sleeping cat'], ['pile', 'The nap pile', 'Two cats asleep close together'], ['loaf', 'Freshly baked', 'A cat sitting like a loaf of bread'], ['box', 'If it fits', 'A cat inside a box, cave or tunnel'], ['belly', 'The trap', 'A cat showing its belly'], ['milk', 'Milk bar', 'A mother with her newborns'], ['tiny', 'Brand new', 'A kitten younger than a day'], ['wash', 'Spotless', 'A cat washing itself'],
    ['leap', 'Lift-off', 'A cat in the middle of a jump'], ['high', 'King of the castle', 'A cat high up on a tree or tower'], ['hunt', 'The great hunter', 'A cat chasing something'], ['dinner', 'Dinner is served', 'A cat with its head in the bowl'], ['queue', 'Dinner queue', 'Three cats at the bowls'], ['stretch', 'Morning stretch', 'A cat having a long stretch'], ['scratch', 'Not the sofa', 'A cat scratching where it should'], ['love', 'Two of a kind', 'Two cats rubbing noses or on a date'],
    ['stare', 'High noon', 'Two cats in a staring contest'], ['penful', 'Kindergarten', 'Four kittens in the pen'], ['hat', 'Dressed for it', 'A cat with a hat'], ['night', 'Night owl', 'A cat awake after midnight'], ['five', 'Family portrait', 'Five cats in one picture'], ['ten', 'The whole gang', 'Ten cats in one picture'], ['trio', 'Generations', 'A cat with its mother and its kitten'], ['myth', 'Seeing stars', 'A cat with a mythic coat'],
    ['odd', 'One of each', 'A cat with two different eyes'], ['moth', 'Uninvited guest', 'A cat and the moth'], ['wheel', 'Going nowhere', 'A cat on the running wheel'], ['garden', 'Out in the green', 'A cat in the garden'], ['held', 'Lap of honour', 'A cat you are carrying'], ['silver', 'The silver cat', 'A photo of the moon cat'],
  ].map(([id, n, d]) => ({ id, n, d }));

  /* ---------- letters from new homes: {c} the cat, {w} the owner ---------- */
  G.HOMES = ['{c} has chosen a chair. It was my chair. We have talked about it and it is not my chair.', '{c} meets me at the door every evening and then pretends it was a coincidence.', 'We bought {c} a bed. {c} sleeps in the box the bed came in.', '{c} has learned to open the fridge. Do you have advice? Do you have a lock?', 'My daughter reads to {c} every night. {c} prefers detective stories.', '{c} fell asleep on my laptop and sent an email to my boss. I got a raise.', 'The neighbours thought that we had a baby. We have {c}, who sings at five in the morning.', '{c} sat with me when I was ill. Did not move for two days. Thank you for this cat.', '{c} has a favourite window. The window has a favourite cat.', 'Took {c} to the vet: perfect health, strong opinions.'];
  /* what may have happened while the player was gone */
  G.TALES = ['{a} and {b} slept on the same cushion.', '{a} taught {b} how to open the cupboard.', '{a} waited at the window until it was dark.', '{a} chased a moth through every room. The moth is fine.', '{b} tried to eat a spoon. {a} watched.', '{a} knocked over exactly one thing.', '{a} and {b} washed each other’s ears.', '{a} sang to the moon for a while.', '{a} guarded the food bowl. From {b}.', '{a} sat in your spot and kept it warm.', '{a} found the sunny patch and followed it all day.', '{b} hid. {a} found {b}. They did it again eleven times.'];
  /* the same places inside a sentence: home from ... */
  for (const [k, f] of Object.entries({ hedge: 'the big hedge', market: 'the harbour market', lake: 'Lily lake', mill: 'the old windmill', bay: 'Sandy bay', wood: 'the Whispering wood', light: 'the storm lighthouse', peak: 'the snowy peak', moon: 'the moon', isle: 'the wandering island' })) G.DEST.find(d => d.id === k).f = f;
}
