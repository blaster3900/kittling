/* Product lines: furniture that is bought once and then grows through five stages. Every stage looks different and does something new. */
{
  const S = () => G.S(), { clamp } = G.util, I = G.I;
  /* stage: id, name, level, coins, parts, what it does, one short line for the list of stages, extra fields */
  const L = (id, n, i, cat, w, d, base, st) => ({ id, n, i, cat, w, d, base, st: st.map(([id, n, lvl, cost, parts, desc, does, o]) => ({ id, n, lvl, cost, parts, desc, does, o: o || {} })) });
  G.LINES = [
    L('pod', 'Litter robot', 'broom', 'care', 2, 2, { use: 'litter', auto: 1 }, [
      ['pod1', 'Rake tray', 4, 260, 0, 'A comb pulls through the litter every morning, all by itself.', 'Cleans itself once a day', { cap: 16, com: 1 }],
      ['litter3', 'Self-cleaning litter pod', 8, 900, 2, 'Turns once after every visit. Nobody has to scoop.', 'Cleans itself after every visit', { cap: 99, com: 2, turn: 1 }],
      ['pod3', 'Fresh air pod', 13, 2100, 4, 'A carbon drawer swallows the smell, for every tray in the house.', 'Swallows smells in the whole house', { cap: 99, com: 5, turn: 1, smell: 4 }],
      ['pod4', 'Health pod', 20, 4200, 8, 'Weighs every visitor and notices a cold before it starts.', 'Fewer illnesses, and the vet costs a third less', { cap: 99, com: 9, turn: 1, smell: 5, check: .55, vet: .67 }],
      ['pod5', 'Moon pod', 29, 8500, 14, 'Packs everything away and turns it into garden soil. Glows softly at night.', 'A fresh herb every morning', { cap: 99, com: 16, turn: 1, smell: 8, check: .5, vet: .6, herb: 1 }]]),
    L('feed', 'Smart feeder', 'bowl', 'care', 2, 2, { use: 'eat', auto: 1 }, [
      ['feeder', 'Auto feeder', 6, 520, 0, 'Refills itself every morning. Holds 45 meals.', 'Refills itself every morning', { cap: 45, com: 1 }],
      ['feed2', 'Portion feeder', 10, 1100, 2, 'Reads every chip: round cats get smaller portions and slim down. Holds 60 meals.', 'Round cats slim down while eating', { cap: 60, com: 3, diet: 1 }],
      ['feed3', 'Fresh feeder', 16, 2600, 4, 'Cooled and airtight, with two bowls. Cats leave the table in a better mood. Holds 80 meals.', 'Every meal makes cats happier', { cap: 80, com: 6, diet: 1, fresh: 1 }],
      ['feed4', 'Party feeder', 23, 4800, 8, 'Has a camera and a dinner bell. Ring it and everybody comes running. Holds 110 meals.', 'A dinner bell that calls all cats', { cap: 110, com: 10, diet: 1, fresh: 1.4, bell: 1 }],
      ['feed5', 'Chef robot', 32, 9800, 14, 'Two little arms and one tall hat. Cooks something special every morning. Holds 160 meals.', 'A special dish a day: everybody cheers up', { cap: 160, com: 18, diet: 1, fresh: 2, bell: 1, chef: 1 }]]),
    L('pantry', 'Food cupboard', 'jar', 'care', 2, 1, { one: 1 }, [
      ['pantry1', 'Food shelf', 1, 60, 0, 'Dry food and tins live here. Room for 30 meals.', 'Room for 30 meals', { hold: 30, com: 1 }],
      ['pantry2', 'Kitchen cupboard', 5, 320, 2, 'Now the big sacks fit in, and those are the cheap ones. Room for 60 meals.', 'Room for 60 meals, big sacks fit in', { hold: 60, com: 3 }],
      ['pantry3', 'Glass larder', 10, 980, 4, 'Leo the postman can bring refills in the morning, if you like. Room for 120 meals.', 'Room for 120 meals, delivery in the morning', { hold: 120, com: 6, bring: 1 }],
      ['pantry4', 'Larder with a ladder', 17, 2900, 8, 'Whoever buys this much gets a friendly price. Room for 220 meals.', 'Room for 220 meals, dry food 5% cheaper', { hold: 220, com: 11, bring: 1, off: .05 }],
      ['pantry5', 'Star larder', 26, 7000, 14, 'The nicest cupboard on Bero Lane, lit from inside. Room for 400 meals.', 'Room for 400 meals, dry food 10% cheaper', { hold: 400, com: 20, bring: 1, off: .1 }]]),
    L('fridge', 'Fridge', 'cold9', 'care', 2, 1, { one: 1 }, [
      ['fridge1', 'Cool box', 4, 120, 0, 'For fresh food: pâté, turkey, fish. Room for 20 meals.', 'Room for 20 fresh meals', { hold: 20, com: 1 }],
      ['fridge2', 'Little fridge', 8, 540, 2, 'Hums a quiet song at night. Room for 40 meals.', 'Room for 40 fresh meals', { hold: 40, com: 3 }],
      ['fridge3', 'Family fridge', 13, 1500, 4, 'Leo rings, and the fresh food goes straight in. Room for 80 meals.', 'Room for 80 fresh meals, delivery in the morning', { hold: 80, com: 6, bring: 1 }],
      ['fridge4', 'Glass door fridge', 20, 3700, 8, 'You can look inside without letting the cold out. The cats do. For hours. Room for 150 meals.', 'Room for 150 fresh meals, fresh food 5% cheaper', { hold: 150, com: 12, bring: 1, off: .05 }],
      ['fridge5', 'Polar fridge', 29, 8200, 14, 'Snow falls inside, and nobody knows why. Room for 280 meals.', 'Room for 280 fresh meals, fresh food 10% cheaper', { hold: 280, com: 22, bring: 1, off: .1 }]]),
    L('dish', 'Water bowl', 'drop', 'care', 1, 1, { use: 'drink' }, [
      ['dish1', 'Water bowl', 1, 12, 0, 'Simple, shiny and always full. Cats drink best a few steps away from their food.', 'Fresh water for everybody', { pow: 4, com: 1, wk: 'still' }],
      ['dish2', 'Enamel bowl on a stand', 3, 70, 0, 'A little higher, so nobody has to bend down so far.', 'Easier to drink from', { pow: 5, com: 2, wk: 'still' }],
      ['dish3', 'Copper spring', 9, 420, 2, 'Tiny bubbles rise from between the pebbles.', 'For cats who like bubbling water', { pow: 8, com: 4, wk: 'bubble still' }],
      ['dish4', 'Drop by drop', 16, 1400, 5, 'One drop, then a long pause, then another one. Some cats can watch it for an hour.', 'For cats who like single drops', { pow: 11, com: 8, wk: 'drop still' }],
      ['dish5', 'Moon bowl', 24, 3600, 9, 'A ball of water hovers over the bowl. Nobody knows who taught it that.', 'Every drop is a small event', { pow: 15, com: 15, wk: 'drop still bubble', check: .85 }]]),
    L('wbar', 'Water bar', 'drop', 'care', 5, 2, { use: 'drink' }, [
      ['wbar1', 'Water bar', 8, 520, 0, 'Four bowls in a row. Nobody has to wait, nobody has to share.', 'Four cats drink at the same time', { pow: 8, com: 4, wk: 'still' }],
      ['wbar2', 'Bottle bar', 13, 1300, 3, 'Four big bottles, and every one of them says blub.', 'Bubbles for those who like them', { pow: 10, com: 7, wk: 'still bubble' }],
      ['wbar3', 'Bamboo brook', 20, 3200, 6, 'The water runs down through bamboo, bowl after bowl.', 'Running water at every place', { pow: 13, com: 12, wk: 'stream still' }],
      ['wbar4', 'The four springs', 28, 7200, 11, 'Still, running, bubbling and drop by drop. Everybody finds their own.', 'Every cat finds its favourite water', { pow: 17, com: 20, wk: 'still stream bubble drop', check: .75 }],
      ['wbar5', 'Water organ', 36, 14500, 16, 'Tap it, and the water plays a little tune.', 'The favourite of every cat, with music', { pow: 21, com: 32, wk: 'still stream bubble drop', check: .65 }]]),
    L('fount', 'Water fountain', 'drop', 'care', 2, 2, { use: 'drink' }, [
      ['fountain', 'Water fountain', 4, 240, 0, 'Fresh running water keeps every cat healthier.', 'Running water: healthier cats', { pow: 8, com: 3 }],
      ['fount2', 'Filter fountain', 7, 620, 2, 'You can watch the water run through three filters.', 'Cleaner water, stronger effect', { pow: 10, com: 5 }],
      ['fount3', 'Waterfall fountain', 12, 1500, 4, 'A small cliff with a small waterfall and real moss.', 'Cats come to listen and calm down', { pow: 13, com: 9 }],
      ['fount4', 'Crystal fountain', 18, 3300, 8, 'Blue light keeps the water spotless.', 'Fewer tummy aches', { pow: 16, com: 14, check: .8 }],
      ['fount5', 'Koi spring', 27, 7200, 14, 'Glass, light, lotus flowers and three small koi going round.', 'The strongest water of all', { pow: 20, com: 24, check: .7 }]]),
    L('vac', 'Cleaning robot', 'broom', 'care', 1, 1, { roam: 1 }, [
      ['vac', 'Robot vacuum', 8, 750, 0, 'Cleans its own room first, then one room after the other. Robots leave each other’s rooms alone.', 'Cleans up every mess, room by room', { com: 1, sp: 1 }],
      ['vac2', 'Map robot', 11, 1500, 2, 'Knows in which room the dirt is and drives straight there. You can give it rooms of its own.', 'Half as fast again. Knows which room is dirty, and you can choose its rooms', { com: 2, sp: 1.5 }],
      ['vac3', 'Mop robot', 17, 3000, 4, 'Goes for paw prints as well and wipes them away. Fur stays clean for longer.', 'Wipes paw prints away, and cats stay clean for longer', { com: 5, sp: 1.6, mop: .75 }],
      ['vac4', 'Treasure robot', 24, 5600, 8, 'Finds coins under the furniture and brings them out. Charges twice as fast.', 'Finds coins every few minutes and rests only half as long', { com: 8, sp: 1.7, mop: .7, find: 1 }],
      ['vac5', 'Dusty', 33, 10500, 14, 'Has ears, a tail and opinions. Finds coins, now and then a part, and empties its own dust box.', 'Finds coins and spare parts, and empties itself', { com: 15, sp: 1.9, mop: .6, find: 2 }]]),
    L('groom', 'Grooming arch', 'brush', 'care', 2, 2, { use: 'rub' }, [
      ['groom1', 'Brush arch', 5, 320, 0, 'Cats walk through and brush themselves. Purring included.', 'Cats brush themselves', { pow: 1, com: 2 }],
      ['groom2', 'Massage arch', 9, 780, 2, 'Two soft rollers turn by themselves.', 'Cleaner, and more affectionate', { pow: 1.5, com: 4 }],
      ['groom3', 'Cat salon', 14, 1900, 4, 'Coat oil mist and a mirror to admire the result.', 'Fur shines: a bonus at cat shows', { pow: 2, com: 8, gloss: 1 }],
      ['groom4', 'Shine tunnel', 21, 4300, 8, 'Brushes, mist and warm light, one after the other.', 'A bigger show bonus', { pow: 2.7, com: 13, gloss: 2 }],
      ['groom5', 'Beauty parlour', 31, 9000, 14, 'A golden shell, light bulbs all around and one very important customer at a time.', 'The biggest show bonus', { pow: 3.6, com: 22, gloss: 3 }]]),
    L('warm', 'Warm bed', 'moon', 'rest', 2, 2, { use: 'sleep', spots: 1 }, [
      ['warm1', 'Heating pad', 4, 140, 0, 'A flat pad that is always as warm as a lap.', 'Warm: cats rest faster', { pow: 1.4, com: 2 }],
      ['warm2', 'Warm donut', 6, 420, 2, 'Deep, round and heated from below.', 'Deeper sleep', { pow: 1.8, com: 5 }],
      ['warm3', 'Purr bed', 11, 1300, 4, 'Purrs along very quietly. Cats wake up fonder of everybody.', 'Cats wake up more affectionate', { pow: 2.2, com: 8, purr: 1 }],
      ['warm4', 'Massage capsule', 17, 3400, 8, 'A soft egg with a warm massage. Good for old bones.', 'Heals while they sleep', { pow: 2.7, com: 13, purr: 1.3, heal: 1, hide: 1 }],
      ['warm5', 'Star capsule', 25, 7600, 14, 'A dome full of stars. The best sleep on Bero Lane.', 'The deepest sleep in the house', { pow: 3.3, com: 23, purr: 1.8, heal: 1.8, hide: 1 }]]),
    L('sbed', 'Sick bed', 'health', 'rest', 3, 2, { use: 'sleep', spots: 1 }, [
      ['sbed1', 'Sick bed', 5, 180, 0, 'A low edge, so nobody has to jump, and a wool blanket. Sick cats come here by themselves. The vet still has to see them first.', 'Sick cats rest here and get well sooner', { pow: 1.2, com: 2, med: .3 }],
      ['sbed2', 'Bed with a warm bottle', 10, 640, 2, 'The bottle wears a knitted cover and never gets cold. We did not ask how.', 'Warmth helps: well again even sooner', { pow: 1.3, com: 5, med: .45 }],
      ['sbed3', 'Quiet bed', 16, 1700, 4, 'With a roof like a pram. Under it the world is small, dark and friendly.', 'A place to hide: more rest, fewer worries', { pow: 1.5, com: 9, med: .65 }],
      ['sbed4', 'Care bed', 23, 4100, 8, 'Brass, wheels, a warm lamp and a chart that only goes up.', 'Half the time until the next dose', { pow: 1.7, com: 14, med: .9 }],
      ['sbed5', 'Moonlight bed', 32, 8800, 14, 'Whoever falls asleep under this sky wakes up with an appetite.', 'The fastest way to get well', { pow: 2, com: 24, med: 1.2 }]]),
    L('nest', 'Kitten nest', 'baby', 'rest', 3, 3, { use: 'sleep', nest: 1, spots: 3 }, [
      ['nest', 'Kitten nest', 1, 120, 0, 'A cosy box for mothers and newborns. Kittens born here are healthier.', 'Healthier newborn kittens', { pow: 1.4, com: 2, care: 0 }],
      ['nest2', 'Warm nest', 4, 300, 2, 'A warm quilt and high walls. Nobody gets cold.', 'Keeps kittens warm and strong', { pow: 1.6, com: 4, care: 1 }],
      ['nest3', 'Night light nest', 8, 900, 4, 'A small moon lamp for the first dark nights.', 'Kittens trust people sooner', { pow: 1.8, com: 7, care: 2 }],
      ['nest4', 'Lullaby nest', 14, 2400, 8, 'Felt stars turn above it to a very quiet tune.', 'Happier mothers, livelier kittens', { pow: 2, com: 12, care: 3 }],
      ['nest5', 'Moon cradle', 21, 5800, 14, 'A crescent moon, a few clouds, and the smallest cats in the world.', 'The best start a kitten can have', { pow: 2.3, com: 22, care: 4 }]]),
    L('tower', 'Growing tower', 'room', 'toy', 3, 3, { use: 'climb' }, [
      ['tower1', 'Little lookout', 3, 130, 0, 'Two platforms and a scratching post. It grows with your cats.', 'Two places to sit', { pow: 1.4, spots: 2, com: 3 }],
      ['tower2', 'Tower with a cave', 5, 420, 2, 'One floor more, and a cave at the bottom.', 'Three places to sit', { pow: 1.7, spots: 3, com: 6 }],
      ['tower3', 'Tower with a hammock', 9, 1100, 4, 'A hammock with a view, and leaves all the way up.', 'Four places to sit', { pow: 2, spots: 4, com: 10 }],
      ['tower4', 'Tower with a glass nest', 15, 2800, 8, 'A glass bowl at the very top. Paws from below included.', 'Five places, one of them glass', { pow: 2.4, spots: 5, com: 16 }],
      ['tower5', 'Cloud tower', 22, 6500, 14, 'Clouds, lanterns, a rainbow. Nobody on Bero Lane has a taller one.', 'The favourite place of every cat', { pow: 3, spots: 5, com: 28 }]]),
    L('bot', 'Play robot', 'laser', 'toy', 2, 2, { use: 'watch', pawy: 1 }, [
      ['bot1', 'Feather robot', 6, 210, 0, 'Waves a feather and never gets tired.', 'Plays with your cats', { pow: 2, com: 2 }],
      ['bot2', 'Laser robot', 10, 900, 2, 'Lets a red dot dance over the floor.', 'A dancing dot: more fun', { pow: 2.5, com: 4 }],
      ['bot3', 'Treat robot', 15, 2200, 4, 'Good catch? Then something tasty drops out.', 'Two treats for your bag every morning', { pow: 2.9, com: 8, treat: 2 }],
      ['bot4', 'Bubble robot', 22, 4600, 8, 'Blows catnip bubbles for the whole room.', 'Bubbles cheer up everyone nearby', { pow: 3.3, com: 13, treat: 3, bubble: 1 }],
      ['bot5', 'Dream projector', 30, 9400, 14, 'Fish made of light swim across the floor.', 'The best toy in the house', { pow: 4, com: 24, treat: 4, bubble: 1 }]]),
    L('wheel', 'Cat wheel', 'rot', 'toy', 4, 2, { use: 'run' }, [
      ['wheel1', 'Bamboo wheel', 9, 640, 0, 'Quiet, light, and good for the waistline.', 'Keeps cats slim', { pow: 2, com: 3 }],
      ['wheel', 'Running wheel', 12, 1300, 2, 'The best way to slim down a round cat.', 'More fun, more exercise', { pow: 2.4, com: 5 }],
      ['wheel3', 'Light wheel', 19, 3200, 4, 'The faster the cat, the brighter the lights.', 'Lights up with every step', { pow: 2.9, com: 9 }],
      ['wheel4', 'Power wheel', 28, 6400, 8, 'Runs on cat power and feeds the lamps of the lane.', 'Every run earns coins', { pow: 3.2, com: 14, watt: 1 }],
      ['wheel5', 'Rainbow wheel', 36, 12000, 14, 'Leaves a rainbow in the air. Scientists are puzzled.', 'Earns twice as much', { pow: 4, com: 26, watt: 2 }]]),
    L('reef', 'Aquarium', 'fish', 'decor', 3, 1, { use: 'watch' }, [
      ['fish', 'Aquarium', 8, 680, 0, 'Cat television. Always on.', 'Cat television', { pow: 1.2, com: 12 }],
      ['reef2', 'Coral reef', 12, 1500, 2, 'Room for the fish you catch in the pond.', 'Fish from your pond move in', { pow: 1.7, com: 16, pond: 1 }],
      ['reef3', 'Sunken castle', 18, 3400, 4, 'Something is living in the left tower.', 'More to look at, longer visits', { pow: 2.2, com: 22, pond: 1 }],
      ['reef4', 'Jellyfish lagoon', 26, 6800, 8, 'Glows in the dark. Three lamps can stay off.', 'Calms the whole room at night', { pow: 2.7, com: 30, pond: 1 }],
      ['reef5', 'Whale dream', 35, 13000, 14, 'The whale is very small. Do not tell the whale.', 'The most beautiful thing in the shop', { pow: 3.4, com: 44, pond: 1 }]]),
    L('air', 'Fresh air tower', 'leaf', 'care', 1, 1, {}, [
      ['air1', 'Fresh air tower', 11, 800, 0, 'Hums quietly and eats bad smells.', 'Fewer smells', { com: 3, smell: 2 }],
      ['air2', 'Green filter', 16, 1700, 2, 'Real moss does half of the work.', 'Smells disappear twice as fast', { com: 6, smell: 4 }],
      ['air3', 'Sneeze stopper', 23, 3900, 4, 'Visitors with itchy noses can finally come in.', 'More buyers visit you', { com: 10, smell: 5, buyers: 1 }],
      ['air4', 'Forest breeze', 30, 7400, 8, 'Smells of birch wood after rain. Everybody gets calmer.', 'Cats quarrel less', { com: 17, smell: 7, buyers: 1, calm: .6 }],
      ['air5', 'Little cloud', 38, 14000, 14, 'It is a real cloud. We asked. It likes it here.', 'More buyers, no smells, no quarrels', { com: 30, smell: 12, buyers: 2, calm: .4 }]]),
    /* the bathroom (from level 16). What these pieces do stands in wash.js: tap9 running water from a tap, bn how many cats fit into the bath, wct more tips in the cafe in percent, load beds the machine washes in one go */
    L('basin', 'Wash basin', 'tap9', 'care', 3, 1, { use: 'drink', tap9: 1 }, [
      ['basin1', 'Wash basin', 16, 380, 0, 'The tap drips. We left it that way, because the cats asked.', 'Running water from the tap, and a saucer for the smallest', { pow: 9, com: 3, wk: 'stream still' }],
      ['basin2', 'Washstand', 19, 1300, 3, 'A round bowl on warm wood. The door below opens with one paw.', 'Fresher water, and a bowl to curl up in', { pow: 12, com: 7, wk: 'stream still' }],
      ['basin3', 'Shell basin', 24, 3400, 6, 'Hold your ear to it and you can hear a cat.', 'Washing up here puts cats in a better mood', { pow: 15, com: 12, wk: 'stream still', fresh9: 1 }],
      ['basin4', 'Waterfall basin', 31, 7400, 11, 'The water comes down like a curtain. Paws go straight through it.', 'Fewer tummy aches, and something to catch', { pow: 18, com: 20, wk: 'stream still drop', check: .75, fresh9: 1 }],
      ['basin5', 'Moon spring', 39, 14000, 16, 'Filled with moonlight every night. It has never run over yet.', 'The best water in the house', { pow: 22, com: 32, wk: 'stream still drop bubble', check: .65, fresh9: 1 }]]),
    L('btub', 'Bathtub', 'tub9', 'care', 4, 2, {}, [
      ['btub1', 'Bathtub', 16, 620, 0, 'Run a bath and see who comes. Most only want to look.', 'Cats who like water wash themselves in it', { bn: 1, com: 4 }],
      ['btub2', 'Tub with a board', 20, 1900, 4, 'A board across the foam, for everybody who wants to be there without getting wet.', 'A dry seat above the foam', { bn: 1, com: 8 }],
      ['btub3', 'Wooden tub', 26, 4600, 8, 'Built by a barrel maker. He asked twice what it was for.', 'Two cats bathe at the same time', { bn: 2, com: 14 }],
      ['btub4', 'Copper tub', 33, 9800, 12, 'Keeps the water warm all afternoon. There are cats in it even when it is empty.', 'The bath stays warm twice as long', { bn: 2, com: 23, warmb: 1 }],
      ['btub5', 'Moon pool', 42, 19000, 18, 'Water lilies, stars on the bottom and room for three.', 'Three cats bathe, and nobody is afraid of water for long', { bn: 3, com: 36, warmb: 1, brave: 1 }]]),
    L('wc', 'Toilet', 'wc9', 'care', 1, 2, {}, [
      ['wc1', 'Toilet', 16, 300, 0, 'Flush it, and every head goes round with the water.', 'Guests in the cafe feel at home: 4% more tips', { wct: 4, com: 1 }],
      ['wc2', 'Toilet with a wooden seat', 18, 900, 2, 'Warm in the morning. Somebody has been sitting on it already.', 'Guests in the cafe leave 7% more tips', { wct: 7, com: 3 }],
      ['wc3', 'Toilet with a chain', 22, 2100, 4, 'The chain is exactly as long as a cat on two legs.', 'Guests leave 10% more tips, and cats pull the chain', { wct: 10, com: 6, chain9: 1 }],
      ['wc4', 'Musical toilet', 28, 4800, 8, 'Plays a little tune with every flush. The cats know it by heart.', 'Guests leave 14% more tips, with music', { wct: 14, com: 11, tune9: 1 }],
      ['wc5', 'The throne', 36, 9600, 12, 'Nobody may sit here longer than the queen. The queen is a cat.', 'Guests leave 20% more tips and tell everybody', { wct: 20, com: 20, tune9: 1 }]]),
    L('washer', 'Washing machine', 'wash9', 'care', 2, 2, {}, [
      ['washer1', 'Washing machine', 17, 540, 0, 'Washes blankets and covers. The cats think it is a programme.', 'Washes the fur out of 3 beds and sofas', { load: 3, com: 2 }],
      ['washer2', 'Machine with a big window', 21, 1700, 4, 'Better than television, and it even has a spin cycle.', 'Washes the fur out of 6 beds and sofas', { load: 6, com: 5 }],
      ['washer3', 'Machine with a warm top', 27, 4200, 8, 'There was a cushion on top for one afternoon. It belongs to the cats now.', 'Washes 10 at once, with a warm place on top', { load: 10, com: 10, use: 'sleep', pow: 1.7, spots: 1, warm9: 1 }],
      ['washer4', 'Laundry corner', 34, 9000, 12, 'Two machines and a basket of warm towels. It starts by itself every morning.', 'Washes 16 at once, every morning by itself', { load: 16, com: 17, auto9: 1, use: 'sleep', pow: 2.1, spots: 2, warm9: 1 }],
      ['washer5', 'Cloud laundry', 43, 17500, 18, 'Washes with a small cloud. The blankets come out lighter than they went in.', 'Washes every bed in the house, every morning', { load: 99, com: 30, auto9: 1, use: 'sleep', pow: 2.7, spots: 2, warm9: 1 }]]),
    L('rail', 'Towel rail', 'rail9', 'rest', 2, 1, { use: 'sleep', spots: 1, warm9: 1 }, [
      ['rail1', 'Towel rail', 18, 360, 0, 'Warm towels for people. One of them is always a hammock.', 'A warm hammock: wet cats dry in no time', { pow: 1.6, com: 2 }],
      ['rail2', 'Towel rail with a fleece', 22, 1200, 3, 'Deeper, softer, and warm from behind.', 'Cats rest faster and dry faster', { pow: 2, com: 5 }],
      ['rail3', 'Double towel rail', 28, 3000, 6, 'Two hammocks next to each other. They still both want the left one.', 'Two warm hammocks', { pow: 2.4, spots: 2, com: 10 }],
      ['rail4', 'Brass towel rail', 35, 6600, 10, 'It gurgles very quietly. That is the warm water going round.', 'Two deep hammocks, warm all night', { pow: 2.9, spots: 2, com: 18 }],
      ['rail5', 'Cloud rail', 44, 13000, 15, 'Three clouds, dried in the sun and hung up again.', 'Three clouds to sleep in', { pow: 3.5, spots: 3, com: 30 }]]),
  ];
  G.LINE = Object.fromEntries(G.LINES.map(l => [l.id, l]));
  for (const l of G.LINES) l.st.forEach((q, k) => {
    const it = { ...(I[q.id] || {}), id: q.id, n: q.n, cat: l.cat, cost: q.cost, lvl: q.lvl, w: l.w, d: l.d, ...l.base, ...q.o, desc: q.desc, line: l.id, st: k + 1, parts: q.parts }; if (k) it.hid = 1; if (I[q.id]) Object.assign(I[q.id], it); else { I[q.id] = it; G.ITEMS.push(it); }
  });
  G.shopItems = t => G.ITEMS.filter(i => i.cat === t && !i.hid);
  const next = id => { const d = I[id]; if (!d || !d.line) return null; const q = G.LINE[d.line].st[d.st]; return q ? I[q.id] : null; }; G.nextStage = next;
  /* somebody who upgraded paid for every stage before: selling gives back a fair share */
  G.paid = id => { const d = I[id]; if (!d.line) return d.cost; let s = 0; for (const q of G.LINE[d.line].st.slice(0, d.st)) s += q.cost; return s; };

  /* ---------- what the machines do for the whole house: the best one placed counts ---------- */
  G.perk = (k, z = 0) => { let b = z; for (const i of S().items) { const v = I[i.id][k]; if (v !== undefined && (k === 'smell' ? v > b : v > b)) b = v; } return b; };
  G.perkLow = (k, z = 1) => { let b = z; for (const i of S().items) { const v = I[i.id][k]; if (v !== undefined && v < b) b = v; } return b; };

  /* ---------- state of the games, parts and errands ---------- */
  const fresh = () => ({ v: 1, parts: 0, g: {}, day: 0, n: 0, feat: [], done: [], q: { on: [], ok: {}, wk: 0, sp: null }, fish: {}, seen: {}, tot: 0, up: 0 });
  G.ar = () => { const s = S(); if (!s.ar) s.ar = fresh(); return s.ar; };
  G.arInit = () => { const s = S(), f = fresh(); s.ar = s.ar ? { ...f, ...s.ar, q: { ...f.q, ...(s.ar.q || {}) } } : f; };
  G.addParts = (n, why) => { const a = G.ar(); a.parts = Math.max(0, a.parts + n); G.emit('parts', { n, why }); };

  /* ---------- upgrading ---------- */
  G.upErr = it => { const n = next(it.id), s = S(); if (!n) return 'Fully upgraded'; if (s.lvl < n.lvl) return `Level ${n.lvl}`; if (s.coins < n.cost) return `${G.money(n.cost)} coins needed`; if (G.ar().parts < n.parts) return `${n.parts} parts needed`; return ''; };
  G.upItem = it => {
    const e = G.upErr(it), n = next(it.id); if (e) { G.toast(!n ? 'This one is already perfect.' : `Not yet: ${G.low(e)}.`, 'bad'); G.emit('sound', 'no'); return false; }
    if (!G.pay(n.cost, 'Furniture')) return false; if (n.parts) G.addParts(-n.parts, 'up'); const old = it.id; it.id = n.id; if (n.use === 'eat') it.st = n.cap; else if (n.use === 'litter') it.st = 0; it.new9 = 1; const a = G.ar(); a.up++; S().stats.ups = (S().stats.ups || 0) + 1;
    G.addXp(8 + Math.sqrt(n.cost) * .7, 'Home', it); G.ev('up', n.id); G.ev('upst' + n.st, n.id); G.emit('upgraded', { it, old, n }); G.emit('items'); return true;
  };

  /* ---------- machines at work: called with the cats, many times a second ---------- */
  let ft = 60, gt = 0, bt = 14; const near = (i, r) => { let b = null, bd = r; for (const a of G.agents.values()) { const d = Math.hypot(a.x - i.x, a.z - i.z); if (d < bd && a.st !== 'held') { bd = d; b = a; } } return b; };
  G.nearCat = near;
  G.stepLines = dt => {
    const s = S(); gt -= dt;
    for (const i of s.items) { const d = I[i.id]; if (!d.line) continue;
      if (d.turn) { if (i.turn > 0) { const b = i.turn; i.turn = Math.max(0, i.turn - dt); if (b > 1.6 && i.turn <= 1.6) { i.st = 0; } } else if (i.st >= 1) { const by = near(i, .9); i.wt = by ? 0 : (i.wt || 0) + dt; if (i.wt > 2.2) { i.wt = 0; i.turn = 3.4; G.emit('podturn', i); } } }
    }
    ft -= dt; if (ft < 0) { ft = 150 + G.rnd() * 110; const v = s.items.find(i => I[i.id].find); if (v && s.gifts.length < 4) { const two = I[v.id].find > 1, part = two && G.rnd() < .16 && (s.ar.fd || 0) < 3; if (part) { s.ar.fd = (s.ar.fd || 0) + 1; G.addParts(1, 'dusty'); G.emit('found9', { it: v, part: 1 }); } else { const n = Math.round((5 + s.lvl * 1.6) * (two ? 1.5 : 1) * (.7 + G.rnd() * .6)); G.earn(n, 'Found by the robot'); G.emit('found9', { it: v, n }); } } }
    bt -= dt; if (bt < 0) { bt = 16 + G.rnd() * 14; for (const i of s.items) if (I[i.id].bubble) { G.emit('botbub', i); for (const c of s.cats) { const a = !c.away && G.agents.get(c.id); if (a && Math.hypot(a.x - i.x, a.z - i.z) < 3.4) c.n.fun = Math.min(100, c.n.fun + 5); } } }
  };
  /* every morning in the game */
  G.on('newday', () => { const s = S(), h = G.perk('herb'), t = G.perk('treat'), n = []; if (h && s.lf) { s.lf.herb = (s.lf.herb || 0) + h; n.push('a fresh herb'); } if (t) { s.bag.treat = (s.bag.treat || 0) + t; n.push(`${t} treats`); } if (G.perk('chef')) { for (const c of s.cats) if (!c.away && G.age(c) > 2) { c.n.fun = Math.min(100, c.n.fun + 14); c.n.love = Math.min(100, c.n.love + 8); } n.push('a special breakfast for everybody'); } if (s.ar) s.ar.fd = 0; if (n.length) G.emit('morning', n); });
  /* the dinner bell: everybody who is awake and allowed comes running */
  G.ringBell = it => { let k = 0; for (const c of S().cats) { const a = !c.away && !c.pen && G.age(c) > 3 && G.agents.get(c.id); if (!a || a.st === 'held' || a.lab || a.load || a.row || ['petted', 'labour', 'nurse', 'treat', 'eat', 'litter'].includes(a.k) || G.house.zone(a.x, a.z) !== G.house.zone(it.x, it.z)) continue; if (G.callTo(c, it, k)) k++; } G.emit('bell', { it, k }); return k; };

  /* numbers other parts of the game ask for */
  G.ON_LINES = () => {
    const rs = G.resale; G.resale = it => I[it.id].line ? Math.round(G.paid(it.id) * .6) : rs(it);
    const sh = G.showScore; G.showScore = c => { const o = sh(c); if (c.glow > S().day) o.Grooming = Math.min(20, o.Grooming + (c.glo || 1) * 1.4); return o; };
  };
}
