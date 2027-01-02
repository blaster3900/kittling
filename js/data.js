/* Static game data: breeds, furniture, rooms, foods, illnesses, names. */
var G = globalThis.G = globalThis.G || {};
/* language: English is written in the scripts themselves; the German copy in de/js replaces these helpers */
G.lang = 'en'; G.loc = 'en-US'; G.low = s => s.toLowerCase().replace(/\bbero\b/g, 'Bero'); /* a name keeps its capital letter */ G.tx = s => s; G.dec = (v, n = 1) => v.toFixed(n); G.coatText = k => k; G.breedText = k => k;
{
  /* ---------- time ---------- */
  G.DAY = 360;            // seconds of play per game day at 1x; the player can change it in the settings
  G.DAYS = { quick: 240, normal: 360, calm: 600 };
  /* ages count in steps a little shorter than a game day: at the normal pace a kitten is ready to move out after about 22 minutes, grown up after about 55. 4 steps are a 12-week kitten, 10 a grown cat, 75 a senior */
  G.LIFE = 1.1; G.CALM = .2;  // grown cats age five times slower, so a favourite stays for weeks
  G.SALE_AGE = 4;         // before a kitten may leave its mother
  G.BREED_AGE = 10;       // before a cat may have kittens
  G.SENIOR_AGE = 75;
  G.PREG_DAYS = 1.3;         // these two are calendar days
  G.SEASON_DAYS = 7;
  G.SOLID = 2.1; G.WEAN = 2.6; // first solid food at six weeks, no more milk after eight
  G.SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];

  /* ---------- rank tiers ---------- */
  G.TIERS = {
    D: { n: 'Common', c: '#8a94a6', i: 0 },
    C: { n: 'Popular', c: '#3fa66b', i: 1 },
    B: { n: 'Fancy', c: '#2f8fd8', i: 2 },
    A: { n: 'Prized', c: '#9a5fe0', i: 3 },
    S: { n: 'Elite', c: '#ee8a1d', i: 4 },
    X: { n: 'Mythic', c: '#e8428f', i: 5 },
  };

  /* ---------- breeds ----------
     g: allele weights per locus (anything omitted falls back to the street-cat mix)
     p: means of the polygenic traits, 0..1
        size cob(by) face(0 flat..1 long) ear earw(set wide) tail fluff eye(0 copper..1 blue) eyes(size) con(trast) warm wh(ite spread) leg
  */
  const wild = {
    B: [['B', 7], ['b', 2], ['bl', .6]], O: [['o', 7], ['O', 3]], D: [['D', 6.5], ['d', 3.5]],
    A: [['A', 6], ['a', 4]], T: [['Mc', 6], ['mc', 4], ['Sp', .8]], C: [['C', 9.3], ['cs', .6]],
    S: [['s', 5.5], ['S', 4.5]], W: [['w', 9.7], ['W', .25]], I: [['i', 9], ['I', .8]],
    L: [['Lh', 8.6], ['l', 1.4]], H: [['H', 1]], F: [['f', 1]], M: [['m', 1]], K: [['k', 1]],
    R: [['R', 1]], U: [['u', 1]], X: [['x', 1]],
  };
  const only = (...a) => a.map(x => Array.isArray(x) ? x : [x, 1]);
  const base = { size: .5, cob: .5, face: .5, ear: .5, earw: .5, tail: .55, fluff: .35, eye: .4, eyes: .5, con: .6, warm: .5, wh: .5, leg: .5 };
  const br = (id, name, tier, price, lvl, litter, tags, desc, g, p, extra) =>
    ({ id, name, tier, price, lvl, litter, tags, desc, g: Object.assign({}, wild, g), p: Object.assign({}, base, p), ...extra });

  const L = [
    br('dsh', 'Street Cat', 'D', 110, 1, [3, 6], ['curious', 'playful'], 'No pedigree, endless surprises. Every coat in the book can turn up in a litter.', {}, {}),
    br('dlh', 'Street Longhair', 'D', 150, 1, [3, 5], ['cuddly', 'lazy'], 'A fluffy charmer of unknown ancestry.', { L: only('l') }, { fluff: .6, cob: .55, tail: .65 }),
    br('ash', 'American Shorthair', 'C', 450, 1, [3, 5], ['calm', 'playful'], 'Sturdy, easy-going and famous for bold classic swirls.', { T: only('mc'), A: only('A'), S: only('s'), I: only(['I', 6], ['i', 4]), O: only(['o', 8], ['O', 2]), C: only('C'), W: only('w'), L: only('Lh') }, { cob: .62, con: .95, face: .42, eye: .3 }),
    br('bsh', 'British Shorthair', 'A', 925, 5, [3, 5], ['calm', 'lazy'], 'A round teddy bear with copper eyes and the classic plush blue coat.', { D: only(['d', 9], ['D', 1]), A: only(['a', 9], ['A', 1]), O: only(['o', 9], ['O', 1]), S: only(['s', 9], ['S', 1]), C: only('C'), W: only('w'), L: only('Lh'), I: only('i') }, { size: .62, cob: .92, face: .22, ear: .28, earw: .78, tail: .42, fluff: .62, eye: .04, eyes: .72, leg: .38 }),
    br('sia', 'Siamese', 'C', 350, 2, [4, 6], ['chatty', 'curious'], 'Sapphire eyes, velvet points and an opinion about everything.', { C: only('cs'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 6], ['b', 4]) }, { size: .42, cob: .06, face: .92, ear: .86, earw: .72, tail: .85, fluff: .1, eye: .97, eyes: .42, leg: .78 }),
    br('bur', 'Burmese', 'C', 525, 4, [3, 5], ['cuddly', 'playful'], 'A satin-brown lap cat built like a brick wrapped in silk.', { C: only('cb'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['b', 3]) }, { cob: .68, face: .34, fluff: .08, eye: .2, eyes: .7, ear: .42 }),
    br('aby', 'Abyssinian', 'B', 725, 5, [2, 4], ['curious', 'playful'], 'A ticked golden coat and the look of a tiny cougar.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['bl', 3]), D: only(['D', 8], ['d', 2]) }, { cob: .24, face: .7, ear: .84, earw: .5, warm: .98, fluff: .14, eye: .3, tail: .7, leg: .72, con: .4 }),
    br('jbt', 'Japanese Bobtail', 'B', 625, 4, [3, 4], ['chatty', 'playful'], 'The lucky-cat statue in real life, pom-pom tail included.', { K: only('K'), S: only(['S', 8], ['s', 2]), O: only(['o', 5], ['O', 5]), D: only(['D', 8], ['d', 2]), W: only('w'), C: only('C'), L: only('Lh') }, { cob: .32, face: .64, ear: .66, wh: .72, leg: .62, fluff: .22 }),
    br('rus', 'Russian Blue', 'C', 500, 4, [2, 4], ['shy', 'elegant'], 'Silver-tipped blue plush and vivid green eyes.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('Lh') }, { cob: .3, face: .62, ear: .7, earw: .7, eye: .64, eyes: .55, fluff: .5, warm: .1, tail: .66 }),
    br('per', 'Persian', 'A', 1050, 7, [2, 4], ['lazy', 'elegant'], 'A living powder puff with a flat face and a royal attitude.', { L: only('l'), C: only('C'), S: only(['s', 7], ['S', 3]), W: only(['w', 8.5], ['W', 1.5]), O: only(['o', 6], ['O', 4]) }, { size: .52, cob: .98, face: .0, ear: .14, earw: .85, tail: .34, fluff: .98, eye: .06, eyes: .95, leg: .16 }),
    br('rex', 'Devon Rex', 'A', 1200, 9, [3, 4], ['playful', 'cuddly'], 'A pixie with bat ears and soft crimped waves.', { R: only('r'), L: only('Lh') }, { size: .3, cob: .16, face: .4, ear: .99, earw: .98, eyes: .9, fluff: .1, tail: .7, leg: .7 }),
    br('van', 'Turkish Van', 'B', 650, 6, [3, 5], ['curious', 'playful'], 'White as snow with a painted cap and tail. Adores water.', { S: only('S'), L: only('l'), O: only(['O', 6], ['o', 4]), C: only('C'), W: only('w') }, { wh: .97, fluff: .55, tail: .84, size: .62, eye: .5, face: .58 }, { est: 1 }),
    br('nfc', 'Norwegian Forest Cat', 'B', 650, 6, [3, 5], ['curious', 'calm'], 'A viking companion with a waterproof cape and lynx-tipped ears.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only('C') }, { size: .84, cob: .54, face: .62, ear: .66, fluff: .9, tail: .94, eye: .5, leg: .6 }),
    br('bir', 'Birman', 'C', 450, 3, [3, 5], ['cuddly', 'calm'], 'A sacred temple cat: blue eyes, golden mist and four white gloves.', { C: only('cs'), L: only('l'), S: only(['S', 1]), A: only(['a', 7], ['A', 3]), O: only('o'), W: only('w'), I: only('i') }, { wh: .02, fluff: .72, eye: .95, cob: .58, tail: .7, size: .6 }),
    br('cur', 'American Curl', 'B', 700, 7, [3, 5], ['playful', 'cuddly'], 'Ears that curl back like petals.', { U: only(['U', 9], ['u', 1]), L: only(['l', 6], ['Lh', 4]) }, { fluff: .5, cob: .36, face: .56, ear: .62, tail: .75 }),
    br('fol', 'Scottish Fold', 'A', 875, 8, [2, 4], ['cuddly', 'calm'], 'Folded ears turn it into a wide-eyed little owl.', { F: only('F', 'f'), D: only(['d', 6], ['D', 4]) }, { cob: .9, face: .12, ear: .24, earw: .9, eyes: .98, eye: .14, fluff: .6, tail: .5, leg: .36 }),
    br('rag', 'Ragdoll', 'A', 950, 9, [3, 5], ['cuddly', 'lazy'], 'Goes limp in your arms, then steals your heart.', { C: only('cs'), L: only('l'), S: only(['s', 5], ['S', 5]), O: only(['o', 8], ['O', 2]), A: only(['a', 7], ['A', 3]), W: only('w'), D: only(['D', 5], ['d', 5]) }, { size: .9, cob: .6, fluff: .84, eye: .99, eyes: .7, tail: .9, wh: .45, face: .42 }),
    br('mun', 'Munchkin', 'A', 1000, 10, [2, 4], ['playful', 'curious'], 'Short legs, zero brakes. Corners like a race car.', { M: only('M', 'm') }, { leg: .5, eyes: .8, fluff: .38, face: .36, size: .4 }),
    br('mau', 'Egyptian Mau', 'B', 575, 5, [3, 5], ['shy', 'playful'], 'Naturally spotted, startlingly fast, straight off a temple wall.', { T: only('Sp'), A: only('A'), I: only(['I', 7], ['i', 3]), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), B: only('B'), D: only('D') }, { con: 1, eye: .58, cob: .26, ear: .66, face: .6, leg: .7, fluff: .12 }),
    br('mco', 'Maine Coon', 'A', 875, 9, [3, 6], ['calm', 'chatty'], 'The gentle giant. Mane, tufts and a tail like a feather boa.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only('C'), T: only(['Mc', 5], ['mc', 5]) }, { size: 1, cob: .5, face: .72, ear: .88, earw: .36, fluff: 1, tail: 1, eye: .38, leg: .58 }),
    br('sph', 'Sphynx', 'A', 1250, 12, [2, 4], ['cuddly', 'greedy'], 'Bald, wrinkly, warm as toast. Needs sweaters and snacks.', { H: only('h'), L: only('Lh') }, { ear: 1, earw: .78, cob: .3, face: .56, eyes: .8, fluff: 0, tail: .6, leg: .66 }),
    br('ben', 'Bengal', 'A', 1000, 11, [3, 5], ['playful', 'curious'], 'Leopard rosettes on a living-room athlete.', { T: only('Ro'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only(['C', 8], ['cs', 2]), I: only(['i', 9], ['I', 1]), L: only('Lh'), B: only('B'), D: only('D') }, { size: .66, con: 1, warm: .95, cob: .34, face: .64, ear: .42, fluff: .08, eye: .52, leg: .7 }),
    br('sav', 'Savannah', 'S', 6500, 17, [2, 4], ['curious', 'elegant'], 'Long legs, huge ears, wild spots. The most coveted import there is.', { T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .98, cob: .02, face: .74, ear: 1, earw: .28, leg: 1, con: 1, warm: .8, tail: .4, fluff: .06, eye: .36 }),

    br('kor', 'Korat', 'C', 325, 2, [3, 4], ['cuddly', 'shy'], 'A silver-blue good-luck cat from Thailand with a heart-shaped face.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only(['i', 8], ['I', 2]), C: only('C'), B: only('B'), L: only('Lh') }, { size: .4, cob: .42, face: .5, ear: .78, earw: .74, eye: .66, eyes: .95, fluff: .06, warm: .1 }),
    br('lap', 'LaPerm', 'C', 400, 3, [3, 5], ['cuddly', 'curious'], 'A barn cat with a perm. Loose curls from ears to tail.', { R: only('Se'), L: only(['l', 7], ['Lh', 3]), C: only('C') }, { size: .44, cob: .34, face: .66, ear: .68, earw: .74, fluff: .62, tail: .76 }),
    br('mnx', 'Manx', 'C', 525, 4, [2, 4], ['playful', 'calm'], 'No tail, a rounded rump and a bunny hop. Straight from the Isle of Man.', { K: only('N'), L: only('Lh') }, { cob: .88, face: .3, ear: .42, eyes: .66, fluff: .5, leg: .46, size: .52 }),
    br('crx', 'Cornish Rex', 'B', 575, 5, [3, 5], ['playful', 'cuddly'], 'A greyhound in a cat suit, wrapped in tight velvet waves.', { R: only('r'), L: only('Lh') }, { size: .3, cob: .0, face: .86, ear: .94, earw: .5, eyes: .5, fluff: .0, tail: .84, leg: .92 }),
    br('ang', 'Turkish Angora', 'B', 650, 6, [3, 5], ['elegant', 'playful'], 'Silk in motion. Usually white, sometimes with one blue eye and one gold.', { L: only('l'), W: only(['W', 7], ['w', 3]), C: only('C') }, { size: .42, cob: .12, face: .74, ear: .84, earw: .42, fluff: .5, tail: .92, eye: .6, leg: .7 }),
    br('chx', 'Chartreux', 'B', 750, 7, [2, 4], ['calm', 'cuddly'], 'The smiling blue cat of France. Woolly coat, copper eyes, few words.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('Lh') }, { size: .68, cob: .82, face: .36, ear: .54, earw: .56, eye: .06, eyes: .6, fluff: .74, leg: .28 }),
    br('sib', 'Siberian', 'B', 800, 8, [3, 6], ['calm', 'curious'], 'A powerful forest cat in a triple coat, built for deep snow.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only(['C', 8], ['cs', 2]) }, { size: .86, cob: .74, face: .4, ear: .46, earw: .72, fluff: 1, tail: .82, eye: .5, leg: .46 }),
    br('sga', 'Singapura', 'A', 925, 8, [1, 3], ['curious', 'cuddly'], 'The smallest breed of all: big eyes, sepia ticking, two kilos of mischief.', { T: only('Ta'), A: only('A'), C: only('cb'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .02, cob: .46, face: .4, ear: .9, earw: .6, eyes: 1, eye: .5, fluff: .04, warm: .7, con: .3 }),
    br('slk', 'Selkirk Rex', 'A', 1000, 10, [3, 4], ['calm', 'cuddly'], 'A sheep that purrs. Thick, tousled curls on a teddy-bear body.', { R: only('Se'), L: only(['Lh', 5], ['l', 5]) }, { size: .64, cob: .92, face: .16, ear: .26, earw: .8, eyes: .78, fluff: .9, leg: .34, tail: .5 }),
    br('pxb', 'Pixie-bob', 'A', 1000, 10, [2, 5], ['calm', 'chatty'], 'Looks like a small bobcat, walks on a lead like a dog.', { K: only('K'), T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), B: only('B'), D: only(['D', 9], ['d', 1]), L: only(['Lh', 6], ['l', 4]) }, { size: .88, cob: .6, face: .66, ear: .56, earw: .48, eyes: .3, eye: .3, con: .5, warm: .75, fluff: .55, leg: .66 }),
    br('cha', 'Chausie', 'S', 2250, 13, [2, 4], ['playful', 'curious'], 'Jungle-cat blood. Tall, athletic and never, ever bored.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .96, cob: .16, face: .76, ear: .92, earw: .3, leg: .94, con: .35, warm: .72, tail: .42, fluff: .08, eye: .34 }),
    br('kmn', 'Khao Manee', 'S', 4500, 15, [2, 4], ['chatty', 'elegant'], 'The white diamond of the Thai kings. Often one eye gold, one eye blue.', { W: only('W'), C: only('C'), L: only('Lh'), S: only('s') }, { size: .46, cob: .28, face: .66, ear: .7, earw: .66, eyes: .74, eye: .3, fluff: .04, tail: .7 }),

    /* natural breeds and young breeds from all over the world. hab: what they like most, tu: lynx tips on the ears */
    br('eur', 'European Shorthair', 'C', 340, 2, [3, 6], ['calm', 'curious'], 'The farm cat of the old continent, polished up a little. Strong, clever and at home everywhere.', { O: only(['o', 8], ['O', 2]), C: only('C'), W: only(['w', 9.5], ['W', .5]), L: only('Lh'), B: only(['B', 9], ['b', 1]) }, { size: .62, cob: .56, face: .54, ear: .48, earw: .54, fluff: .34, eye: .5, eyes: .56, leg: .46, con: .88, tail: .54 }, { hab: { window: .5, ball: .3 } }),
    br('tha', 'Thai', 'C', 400, 3, [3, 5], ['chatty', 'cuddly'], 'The Siamese as it looked a hundred years ago: rounder, softer and just as talkative.', { C: only('cs'), A: only(['a', 8], ['A', 2]), O: only(['o', 9], ['O', 1]), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['b', 3]), D: only(['D', 6], ['d', 4]) }, { size: .5, cob: .46, face: .6, ear: .54, earw: .56, tail: .6, fluff: .16, eye: .97, eyes: .62, leg: .5 }, { hab: { people: .7, company: .3 } }),
    br('bra', 'Brazilian Shorthair', 'C', 380, 5, [3, 5], ['playful', 'curious'], 'It came over the sea with the first ships and took over the streets of Rio.', { C: only('C'), W: only(['w', 9.6], ['W', .4]), L: only('Lh'), O: only(['o', 6.5], ['O', 3.5]), I: only(['i', 8], ['I', 2]) }, { size: .56, cob: .34, face: .58, ear: .64, earw: .5, tail: .64, fluff: .1, eye: .62, leg: .62, con: .85, warm: .6 }, { hab: { run: .4, ball: .4 } }),
    br('aeg', 'Aegean', 'C', 450, 6, [3, 6], ['chatty', 'curious'], 'From the harbours of the Greek islands. Always partly white, and never far from the fish.', { S: only(['S', 9], ['s', 1]), C: only('C'), W: only('w'), L: only(['l', 8], ['Lh', 2]), I: only('i') }, { size: .56, cob: .4, face: .62, ear: .6, earw: .56, tail: .74, fluff: .34, eye: .64, leg: .6, wh: .55 }, { hab: { watch: .8, people: .3 } }),
    br('arm', 'Arabian Mau', 'B', 580, 7, [4, 6], ['playful', 'curious'], 'Raised by the desert. Long legs, big ears against the heat and hardly any undercoat.', { C: only('C'), L: only('Lh'), D: only('D'), I: only('i'), B: only('B'), T: only(['Mc', 8], ['Sp', 1], ['mc', 1]), O: only(['o', 7], ['O', 3]) }, { size: .58, cob: .32, face: .58, ear: .76, earw: .6, tail: .56, fluff: .04, eye: .56, leg: .78, warm: .8, con: .85 }, { hab: { run: .5, perch: .4 } }),
    br('cyp', 'Aphrodite', 'B', 640, 8, [3, 5], ['cuddly', 'playful'], 'The giant of Cyprus. It learned to climb in the mountains and still likes to be asked first.', { C: only('C'), W: only(['w', 9.5], ['W', .5]), L: only(['Lh', 6], ['l', 4]) }, { size: .9, cob: .32, face: .64, ear: .64, earw: .5, tail: .86, fluff: .36, eye: .52, leg: .88 }, { hab: { perch: .7, people: .3 } }),
    br('wir', 'American Wirehair', 'B', 760, 9, [3, 5], ['calm', 'cuddly'], 'Every hair is bent like a tiny spring. It feels like a doormat with a purr.', { R: only(['Wh', 8], ['R', 2]), C: only('C'), W: only('w'), L: only('Lh'), T: only(['mc', 6], ['Mc', 4]), I: only(['i', 6], ['I', 4]) }, { size: .58, cob: .66, face: .36, ear: .44, earw: .6, tail: .5, fluff: .46, eye: .3, eyes: .64, leg: .44, con: .9 }, { hab: { watch: .4, people: .3 } }),
    br('dli', 'Dragon Li', 'B', 690, 10, [3, 5], ['curious', 'shy'], 'Known in China for centuries. A gold-brown mouse hunter that reads the newspaper with you.', { T: only('Mc'), A: only('A'), B: only('B'), D: only('D'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .68, cob: .6, face: .56, ear: .48, earw: .5, tail: .5, fluff: .16, eye: .5, eyes: .6, leg: .52, warm: .9, con: .7 }, { hab: { ball: .6, scratch: .2 } }),
    br('kur', 'Kurilian Bobtail', 'B', 820, 11, [2, 3], ['calm', 'curious'], 'From the islands between Russia and Japan. Fishes in rivers and wears a pompom.', { K: only('K'), L: only(['Lh', 5], ['l', 5]), C: only('C'), W: only('w'), S: only(['s', 8], ['S', 2]), T: only(['Mc', 6], ['mc', 4]), O: only(['o', 6], ['O', 4]) }, { size: .78, cob: .68, face: .46, ear: .48, earw: .56, fluff: .6, eye: .42, eyes: .6, leg: .48, con: .85, warm: .65 }, { tu: .45, hab: { watch: .6, perch: .4, peer: 1 } }),
    br('grx', 'German Rex', 'B', 780, 12, [3, 5], ['calm', 'cuddly'], 'The first curly cat anybody ever noticed. Velvet waves on a sturdy body.', { R: only('r'), L: only('Lh'), C: only(['C', 9], ['cs', 1]) }, { size: .5, cob: .5, face: .48, ear: .56, earw: .6, tail: .56, fluff: .24, eyes: .62, eye: .44, leg: .52 }, { hab: { people: .6, sleep: .3 } }),
    br('abo', 'American Bobtail', 'A', 980, 13, [2, 6], ['calm', 'playful'], 'A small lynx with the soul of a teddy bear. No two tails have the same length.', { K: only(['Kb', 8], ['k', 2]), L: only(['Lh', 5], ['l', 5]) }, { size: .86, cob: .68, face: .48, ear: .52, earw: .56, fluff: .58, eye: .42, eyes: .54, leg: .56, con: .85, warm: .65, tail: .5 }, { tu: .9, hab: { ball: .4, people: .4 } }),
    br('don', 'Donskoy', 'A', 1180, 14, [2, 5], ['cuddly', 'playful'], 'Found in a street in Rostov. One parent is enough to pass on the bare skin.', { H: only(['Hp', 8], ['H', 2]), L: only('Lh') }, { size: .56, cob: .5, face: .66, ear: .9, earw: .5, tail: .74, eyes: .56, eye: .55, leg: .6, fluff: 0 }, { hab: { people: .7, sleep: .4 } }),
    br('mek', 'Mekong Bobtail', 'B', 740, 14, [3, 5], ['curious', 'chatty'], 'A Siamese with a knot in its tail. The princesses hung their rings on it, they say.', { K: only('Kb'), C: only('cs'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), A: only(['a', 7], ['A', 3]), O: only(['o', 8], ['O', 2]) }, { size: .54, cob: .36, face: .68, ear: .62, earw: .6, tail: .3, fluff: .06, eye: .98, eyes: .58, leg: .62 }, { hab: { perch: .4, people: .5 } }),
    br('kar', 'Karelian Bobtail', 'A', 900, 15, [3, 5], ['calm', 'shy'], 'From the lakes in the far north. A thick coat, quiet manners and a powder puff behind.', { K: only('K'), L: only(['l', 6], ['Lh', 4]), C: only('C'), W: only('w'), I: only(['i', 8], ['I', 2]) }, { size: .48, cob: .42, face: .54, ear: .58, earw: .5, fluff: .66, eye: .54, leg: .6 }, { tu: .4, hab: { hide: .3, window: .5 } }),
    br('sok', 'Sokoke', 'A', 1320, 16, [3, 5], ['playful', 'curious'], 'It lived in a forest in Kenya, coloured like the bark of its trees. Walks on tiptoe.', { T: only('mc'), A: only('A'), C: only('C'), B: only('B'), D: only('D'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { size: .46, cob: .16, face: .68, ear: .72, earw: .46, tail: .68, fluff: .03, eye: .52, eyes: .52, leg: .9, warm: .78, con: .62 }, { hab: { perch: .7, run: .5 } }),
    br('raa', 'Raas', 'A', 1150, 16, [2, 4], ['shy', 'elegant'], 'From one small island near Java. Plain blue or brown, with green eyes and a bent tail tip.', { K: only(['Kb', 7], ['k', 3]), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh'), B: only(['b', 6], ['B', 4]), D: only(['d', 6], ['D', 4]) }, { size: .7, cob: .4, face: .54, ear: .58, earw: .56, tail: .6, fluff: .1, eye: .68, leg: .58 }, { hab: { hide: .5, window: .3 } }),
    br('kan', 'Kanaani', 'S', 2100, 18, [2, 4], ['shy', 'elegant'], 'Bred in Jerusalem after the wild cat of the desert: tall, spotted and careful.', { T: only(['Sp', 8], ['mc', 2]), A: only('A'), C: only('C'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), D: only('D'), B: only(['B', 5], ['b', 3], ['bl', 2]) }, { size: .84, cob: .1, face: .64, ear: .92, earw: .84, tail: .66, fluff: .03, eye: .56, leg: .96, con: .95, warm: .9 }, { tu: .35, hab: { run: .6, hide: .4 } }),
    br('kja', 'Konja', 'S', 2600, 19, [2, 4], ['elegant', 'curious'], 'Black to the last hair, with eyes like new leaves. The old Thai books call it lucky.', { B: only('B'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .34, cob: .2, face: .72, ear: .68, earw: .6, tail: .76, fluff: 0, eye: .56, eyes: .6, leg: .68 }, { hab: { window: .5, perch: .4 } }),
    br('sup', 'Suphalak', 'S', 3900, 20, [2, 4], ['cuddly', 'curious'], 'Copper brown from the nose to the whiskers. For a long time nobody was sure it still existed.', { B: only('b'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .44, cob: .36, face: .6, ear: .62, earw: .56, tail: .62, fluff: .03, eye: .32, eyes: .64, leg: .56, warm: .8 }, { hab: { people: .6, company: .4 } }),
    br('toy', 'Toybob', 'S', 4800, 22, [1, 3], ['cuddly', 'playful'], 'Two kilos when it is grown up, with a pompom and eyes like buttons. A kitten for life.', { M: only('Tb'), K: only('K'), C: only(['cs', 6], ['C', 4]), S: only(['s', 9], ['S', 1]), W: only('w'), L: only(['Lh', 8], ['l', 2]) }, { size: .04, cob: .7, face: .28, ear: .5, earw: .6, eyes: .96, eye: .6, fluff: .36, leg: .42 }, { hab: { people: .6, ball: .4, peer: 1 } }),

    /* discovered only by crossing the right parents */
    br('exo', 'Exotic Shorthair', 'B', 825, 999, [2, 4], ['lazy', 'cuddly'], 'A Persian in pyjamas: same face, plush short coat.', { L: only('Lh'), C: only('C') }, { cob: .96, face: 0, ear: .16, earw: .86, eyes: .97, fluff: .8, eye: .06, leg: .2, tail: .36 }, { mix: ['per', 'ash'] }),
    br('him', 'Himalayan', 'C', 500, 999, [2, 4], ['lazy', 'elegant'], 'Persian fluff dipped in Siamese colour points.', { C: only('cs'), L: only('l'), A: only('a'), S: only('s'), W: only('w'), O: only(['o', 8], ['O', 2]) }, { cob: .95, face: .02, ear: .16, earw: .84, eyes: .92, fluff: .98, eye: .98, leg: .2, tail: .4 }, { mix: ['per', 'sia'] }),
    br('oci', 'Ocicat', 'B', 575, 999, [3, 5], ['playful', 'chatty'], 'An ocelot look from two perfectly tame parents.', { T: only('Sp'), A: only('A'), C: only('C'), S: only('s'), O: only('o'), W: only('w'), L: only('Lh') }, { con: 1, cob: .34, face: .7, ear: .64, eye: .34, warm: .7, fluff: .08, leg: .68 }, { mix: ['sia', 'aby'] }),
    br('bml', 'Burmilla', 'C', 500, 999, [3, 4], ['cuddly', 'elegant'], 'Silver shimmer and natural eyeliner.', { I: only('I'), A: only('A'), T: only('Ta'), C: only('C'), S: only('s'), W: only('w'), O: only('o'), L: only('Lh') }, { con: .3, cob: .6, face: .34, eye: .66, eyes: .82, fluff: .5 }, { mix: ['bur', 'per'] }),
    br('ton', 'Tonkinese', 'B', 750, 999, [3, 5], ['chatty', 'cuddly'], 'Mink coat, aqua eyes, twice the conversation.', { C: only('cb', 'cs'), A: only('a'), S: only('s'), O: only('o'), W: only('w'), L: only('Lh') }, { eye: .8, cob: .4, face: .6, fluff: .12, ear: .6 }, { mix: ['sia', 'bur'] }),
    br('tgr', 'Toyger', 'A', 1375, 999, [2, 4], ['calm', 'playful'], 'A palm-sized tiger with blazing stripes.', { T: only('Mc'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { con: 1, warm: 1, cob: .52, size: .62, ear: .3, face: .56, fluff: .16, eye: .3 }, { mix: ['ben', 'ash'] }),
    br('min', 'Minuet', 'B', 750, 999, [2, 4], ['cuddly', 'playful'], 'Persian glamour on tiny legs. Dangerously cute.', { M: only('M', 'm'), L: only('l') }, { cob: .92, face: .06, eyes: 1, ear: .22, earw: .82, fluff: .94, eye: .1, leg: .5, tail: .5 }, { mix: ['mun', 'per'] }),
    br('klt', 'Scottish Kilt', 'A', 1100, 999, [2, 3], ['cuddly', 'calm'], 'Folded ears, short legs, big dreams.', { M: only('M', 'm'), F: only('F', 'f') }, { cob: .9, face: .1, eyes: 1, ear: .24, earw: .9, fluff: .6, eye: .16 }, { est: 1, mix: ['mun', 'fol'] }),
    br('bam', 'Bambino', 'A', 1250, 999, [2, 3], ['playful', 'greedy'], 'Part Sphynx, part sausage, all personality.', { M: only('M', 'm'), H: only('h') }, { ear: 1, earw: .8, face: .5, eyes: .9, fluff: 0, cob: .4 }, { est: 1, mix: ['mun', 'sph'] }),
    br('lyk', 'Lykoi', 'A', 1000, 999, [2, 3], ['curious', 'playful'], 'The werewolf cat. Scruffy, silver-black and surprisingly sweet.', { A: only('a'), I: only('I'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), B: only('B'), D: only('D'), R: only('r') }, { ear: .86, face: .62, cob: .28, fluff: .45, eye: .18, eyes: .7 }, { mix: ['sph', 'dsh'] }),
    br('chi', 'Cheetoh', 'S', 1500, 999, [2, 4], ['playful', 'elegant'], 'Bengal power with Ocicat polish. The crown of the spotted cats.', { T: only('Ro'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), I: only(['I', 5], ['i', 5]) }, { size: .95, con: 1, warm: .9, cob: .3, ear: .6, face: .66, leg: .85, fluff: .06, eye: .5 }, { est: 1, mix: ['ben', 'oci'] }),
    br('dwf', 'Dwelf', 'S', 2000, 999, [1, 3], ['cuddly', 'curious'], 'Bald, short-legged and curl-eared. Half cat, half elf.', { M: only('M', 'm'), H: only('h'), U: only('U') }, { ear: .95, eyes: 1, face: .44, fluff: 0, cob: .34 }, { est: 1, mix: ['bam', 'cur'] }),
    br('hav', 'Havana Brown', 'C', 525, 999, [3, 5], ['curious', 'cuddly'], 'Warm mahogany from nose to tail with clear green eyes.', { B: only('b'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { cob: .36, face: .74, ear: .8, earw: .56, eye: .68, eyes: .6, fluff: .06, tail: .66 }, { mix: ['sia', 'dsh'] }),
    br('yrk', 'York Chocolate', 'C', 500, 999, [3, 5], ['cuddly', 'curious'], 'A silky chocolate longhair born on a goat farm. True story.', { B: only('b'), A: only('a'), O: only('o'), W: only('w'), I: only('i'), C: only('C'), L: only('l') }, { cob: .4, face: .62, ear: .6, eye: .5, fluff: .56, tail: .82, wh: .1 }, { est: 1, mix: ['sia', 'dlh'] }),
    br('sno', 'Snowshoe', 'A', 1125, 999, [3, 4], ['chatty', 'calm'], 'Siamese points with four white boots and a white blaze.', { C: only('cs'), S: only('S', 's'), O: only('o'), W: only('w'), I: only('i'), L: only('Lh') }, { cob: .42, face: .62, ear: .6, earw: .66, eye: .98, eyes: .6, wh: .1, fluff: .14 }, { mix: ['sia', 'ash'] }),
    br('ori', 'Oriental Shorthair', 'C', 525, 999, [4, 6], ['chatty', 'playful'], 'A Siamese in three hundred other colours, with ears like satellite dishes.', { C: only('C'), S: only('s'), W: only('w'), L: only('Lh'), B: only(['B', 5], ['b', 4], ['bl', 2]) }, { size: .42, cob: .0, face: 1, ear: 1, earw: .86, tail: .92, fluff: .0, eye: .7, eyes: .4, leg: .86 }, { mix: ['sia', 'rus'], alt: [['sia', 'bsh']] }),
    br('bal', 'Balinese', 'B', 700, 999, [3, 5], ['chatty', 'elegant'], 'A Siamese in an evening gown. The tail is a feather boa.', { C: only('cs'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('l') }, { size: .42, cob: .08, face: .9, ear: .84, earw: .7, tail: .96, fluff: .3, eye: .98, leg: .76 }, { mix: ['sia', 'ang'] }),
    br('som', 'Somali', 'B', 750, 999, [3, 4], ['curious', 'playful'], 'The fox cat: ticked gold, a ruff and a great bushy tail.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('l'), B: only(['B', 6], ['bl', 4]) }, { cob: .26, face: .68, ear: .84, earw: .5, warm: 1, fluff: .62, eye: .4, tail: 1, leg: .7, con: .4 }, { est: 1, mix: ['aby', 'dlh'], alt: [['aby', 'ang']] }),
    br('neb', 'Nebelung', 'C', 450, 999, [2, 4], ['shy', 'elegant'], 'Mist given fur. A Russian Blue in long silver silk.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('l') }, { cob: .28, face: .64, ear: .74, earw: .68, eye: .66, eyes: .55, fluff: .7, tail: .96, warm: .1 }, { mix: ['rus', 'dlh'], alt: [['rus', 'ang']] }),
    br('bom', 'Bombay', 'B', 700, 999, [3, 5], ['cuddly', 'chatty'], 'A parlour panther: patent-leather black with new-penny eyes.', { B: only('B'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { cob: .7, face: .32, ear: .44, eye: .02, eyes: .82, fluff: .0, tail: .5 }, { mix: ['bur', 'ash'] }),
    br('mst', 'Australian Mist', 'B', 800, 999, [3, 4], ['cuddly', 'calm'], 'Spots seen through morning fog. Everybody gets along with it.', { T: only('Sp'), A: only('A'), C: only('cb'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { con: .3, cob: .54, face: .46, ear: .6, eye: .6, eyes: .7, fluff: .1, warm: .6 }, { est: 1, mix: ['aby', 'bur'] }),
    br('rgm', 'RagaMuffin', 'B', 575, 999, [3, 5], ['cuddly', 'lazy'], 'A Ragdoll in every colour, with walnut eyes and rabbit-soft fur.', { L: only('l'), C: only('C') }, { size: .88, cob: .76, face: .28, ear: .4, earw: .72, fluff: .92, tail: .9, eyes: .9, eye: .5 }, { mix: ['rag', 'per'] }),
    br('blh', 'British Longhair', 'A', 950, 999, [3, 4], ['calm', 'lazy'], 'All the roundness of the Shorthair with a flowing mane.', { L: only('l'), D: only(['d', 7], ['D', 3]), O: only(['o', 8], ['O', 2]), C: only('C'), W: only('w') }, { size: .62, cob: .94, face: .16, ear: .26, earw: .8, fluff: .86, eye: .04, eyes: .8, tail: .56, leg: .32 }, { est: 1, mix: ['bsh', 'per'] }),
    br('fdx', 'Foldex', 'A', 1000, 999, [2, 3], ['lazy', 'cuddly'], 'An Exotic with folded ears. Basically a plush owl.', { F: only('F', 'f'), L: only('Lh'), C: only('C') }, { cob: .96, face: .02, ear: .2, earw: .9, eyes: 1, eye: .08, fluff: .78, leg: .24, tail: .4 }, { est: 1, mix: ['exo', 'fol'] }),
    br('srg', 'Serengeti', 'A', 1100, 999, [3, 4], ['playful', 'chatty'], 'A pocket serval without a drop of serval in it.', { T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .66, cob: .06, face: .8, ear: 1, earw: .34, leg: .98, con: 1, warm: .86, fluff: .02, eye: .4, tail: .5 }, { est: 1, mix: ['ben', 'ori'] }),
    br('ptb', 'Peterbald', 'A', 1125, 999, [2, 4], ['chatty', 'cuddly'], 'Elegant, bare and warm as a hot-water bottle. From St Petersburg.', { H: only('h'), L: only('Lh') }, { size: .42, cob: .0, face: .98, ear: 1, earw: .88, eyes: .5, fluff: 0, tail: .9, leg: .84 }, { mix: ['sph', 'ori'] }),
    br('elf', 'Elf Cat', 'S', 1600, 999, [2, 3], ['curious', 'playful'], 'Bald with ears that curl back. Santa has questions.', { H: only('h'), U: only('U'), L: only('Lh') }, { ear: 1, earw: .8, cob: .34, face: .54, eyes: .84, fluff: 0, leg: .62 }, { est: 1, mix: ['sph', 'cur'] }),
    br('lev', 'Ukrainian Levkoy', 'S', 1600, 999, [2, 3], ['calm', 'cuddly'], 'Hairless, with ears folded forward. A tiny friendly dragon.', { H: only('h'), F: only('F', 'f'), L: only('Lh') }, { ear: .7, earw: .84, cob: .3, face: .72, eyes: .7, fluff: 0, size: .56, tail: .7 }, { est: 1, mix: ['sph', 'fol'] }),
    br('kin', 'Kinkalow', 'A', 1200, 999, [2, 3], ['playful', 'cuddly'], 'Short legs below, curled ears above.', { M: only('M', 'm'), U: only('U') }, { size: .36, face: .46, ear: .58, eyes: .86, fluff: .4 }, { est: 1, mix: ['mun', 'cur'] }),
    br('sko', 'Skookum', 'A', 900, 999, [2, 4], ['playful', 'curious'], 'A curly little rug that chases its own feet.', { M: only('M', 'm'), R: only('Se'), L: only('l') }, { size: .36, cob: .5, face: .5, ear: .6, eyes: .84, fluff: .74 }, { est: 1, mix: ['lap', 'mun'] }),
    br('lam', 'Lambkin', 'A', 1300, 999, [2, 3], ['cuddly', 'calm'], 'Woolly as a lamb and about as tall.', { M: only('M', 'm'), R: only('Se') }, { size: .4, cob: .88, face: .16, ear: .26, earw: .8, eyes: .9, fluff: .95 }, { est: 1, mix: ['mun', 'slk'] }),
    br('hil', 'Highlander', 'A', 1100, 999, [2, 4], ['playful', 'curious'], 'Bobbed tail, curled ears, shoulders like a boxer.', { K: only('K'), U: only('U') }, { size: .9, cob: .66, face: .5, ear: .6, earw: .7, eyes: .5, fluff: .4, leg: .6 }, { est: 1, mix: ['cur', 'pxb'], alt: [['cur', 'jbt']] }),
    br('gen', 'Genetta', 'S', 3000, 999, [1, 3], ['curious', 'playful'], 'Wild spots, very short legs. Looks like a genet, thinks like a kitten.', { M: only('M', 'm'), T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .5, cob: .16, face: .7, ear: .7, con: 1, warm: .85, fluff: .06, tail: 1, eye: .4 }, { est: 1, mix: ['mun', 'sav'] }),
    br('cym', 'Cymric', 'B', 700, 999, [2, 4], ['cuddly', 'calm'], 'A Manx in a winter coat. Round in front, round behind, and no tail in between.', { K: only('N'), L: only('l') }, { cob: .9, face: .28, ear: .4, eyes: .7, fluff: .9, leg: .44, size: .56 }, { est: 1, mix: ['mnx', 'dlh'], alt: [['mnx', 'per']], hab: { perch: .4, people: .4 } }),
    br('olh', 'Oriental Longhair', 'B', 660, 999, [4, 6], ['chatty', 'elegant'], 'A silk scarf with opinions. The tail follows a second later.', { C: only('C'), S: only('s'), W: only('w'), L: only('l'), B: only(['B', 5], ['b', 4], ['bl', 2]) }, { size: .42, cob: 0, face: 1, ear: 1, earw: .84, tail: 1, fluff: .3, eye: .7, eyes: .42, leg: .84 }, { est: 1, mix: ['ori', 'bal'], hab: { people: .5, window: .3 } }),
    br('nev', 'Neva Masquerade', 'A', 1050, 999, [3, 6], ['calm', 'elegant'], 'A Siberian on its way to a masked ball: dark mask, blue eyes and a coat for minus thirty.', { C: only('cs'), L: only('l'), A: only(['A', 6], ['a', 4]), O: only(['o', 8], ['O', 2]), S: only(['s', 9], ['S', 1]), W: only('w'), I: only(['i', 8], ['I', 2]) }, { size: .84, cob: .72, face: .4, ear: .46, earw: .72, fluff: 1, tail: .84, eye: .98, leg: .46 }, { tu: .7, mix: ['sib', 'bir'], alt: [['sib', 'him']], hab: { perch: .4, watch: .3 } }),
    br('asn', 'Asian', 'B', 650, 999, [3, 5], ['cuddly', 'chatty'], 'A Burmilla that said yes to every colour. Smooth, warm and always in the middle of things.', { C: only(['C', 7], ['cb', 3]), A: only(['A', 6], ['a', 4]), T: only(['Ta', 6], ['Sp', 2], ['Mc', 2]), S: only('s'), W: only('w'), L: only('Lh'), I: only(['i', 7], ['I', 3]) }, { cob: .62, face: .34, ear: .5, earw: .62, eyes: .78, fluff: .1, eye: .44, con: .6, tail: .54 }, { est: 1, mix: ['bml', 'bur'], hab: { people: .6 } }),
    br('tif', 'Tiffanie', 'B', 780, 999, [3, 5], ['cuddly', 'elegant'], 'The long-haired sister of the Burmilla, with a ruff and dark-rimmed eyes.', { C: only(['C', 7], ['cb', 3]), A: only(['A', 7], ['a', 3]), T: only('Ta'), S: only('s'), W: only('w'), L: only('l'), I: only(['I', 6], ['i', 4]) }, { cob: .62, face: .3, ear: .46, earw: .64, eyes: .82, fluff: .74, eye: .6, con: .4, tail: .86 }, { est: 1, mix: ['bml', 'per'], hab: { people: .5, sleep: .3 } }),
    br('cps', 'Colourpoint Shorthair', 'B', 640, 999, [4, 6], ['chatty', 'curious'], 'Siamese in shape and temper, but with the points in ginger, cream or stripes.', { C: only('cs'), O: only(['o', 5], ['O', 5]), A: only(['A', 6], ['a', 4]), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { size: .42, cob: .04, face: .94, ear: .9, earw: .78, tail: .86, fluff: .06, eye: .98, eyes: .42, leg: .8, con: .8 }, { est: 1, mix: ['sia', 'ori'], hab: { people: .5, ball: .3 } }),
    br('jav', 'Javanese', 'B', 720, 999, [3, 5], ['chatty', 'playful'], 'A Balinese with striped or ginger points. It has never been to Java.', { C: only('cs'), O: only(['o', 5], ['O', 5]), A: only(['A', 6], ['a', 4]), S: only('s'), W: only('w'), I: only('i'), L: only('l') }, { size: .42, cob: .06, face: .92, ear: .86, earw: .74, tail: .96, fluff: .32, eye: .98, eyes: .44, leg: .76, con: .8 }, { est: 1, mix: ['bal', 'cps'], alt: [['bal', 'olh']], hab: { window: .4, people: .4 } }),
    br('csp', 'California Spangled', 'A', 1250, 999, [3, 4], ['playful', 'curious'], 'A house cat dressed as a leopard, invented in Hollywood to make people love the wild ones.', { T: only('Sp'), A: only('A'), C: only('C'), S: only('s'), W: only('w'), L: only('Lh'), O: only('o'), I: only(['i', 7], ['I', 3]) }, { size: .7, cob: .2, face: .68, ear: .46, earw: .5, tail: .68, fluff: .03, eye: .38, leg: .74, con: 1, warm: .8 }, { est: 1, mix: ['aby', 'ash'], alt: [['aby', 'bsh']], hab: { run: .5, ball: .5 } }),
    br('msk', 'Minskin', 'S', 1900, 999, [2, 3], ['cuddly', 'curious'], 'Bare in the middle, velvet at the ends, and all of it very close to the ground.', { M: only('M', 'm'), H: only('h'), C: only(['cs', 5], ['cb', 5]), L: only('Lh'), S: only('s'), W: only('w') }, { size: .28, cob: .72, face: .38, ear: .92, earw: .84, eyes: .98, fluff: 0, eye: .8, tail: .5 }, { est: 1, mix: ['bam', 'bur'], alt: [['bam', 'rex']], hab: { people: .7, sleep: .3, peer: 1 } }),
    br('rwh', 'Russian White', 'B', 620, 999, [3, 5], ['shy', 'elegant'], 'The snowy cousin of the Russian Blue. Its sisters come in black and in stripes.', { W: only(['W', 4], ['w', 6]), A: only(['a', 6], ['A', 4]), T: only('Mc'), O: only('o'), S: only('s'), I: only('i'), C: only('C'), B: only('B'), D: only('D'), L: only('Lh') }, { cob: .32, face: .62, ear: .68, earw: .68, eye: .66, eyes: .56, fluff: .52, tail: .64 }, { est: 1, mix: ['rus', 'sib'], hab: { hide: .3, window: .4 } }),
    br('fwh', 'Foreign White', 'A', 1080, 999, [3, 5], ['chatty', 'elegant'], 'A Siamese under a sheet of snow. Only the blue eyes give it away.', { W: only('W'), C: only('cs'), A: only('a'), O: only('o'), S: only('s'), I: only('i'), L: only('Lh') }, { size: .42, cob: .04, face: .94, ear: .92, earw: .78, tail: .88, fluff: .03, eye: 1, eyes: .44, leg: .82 }, { est: 1, mix: ['sia', 'kmn'], alt: [['ori', 'ang']], hab: { people: .6, perch: .2 } }),
    br('tsm', 'Tasman Manx', 'A', 990, 999, [2, 4], ['playful', 'calm'], 'No tail, but curls. From the other end of the world, where the sheep have both.', { K: only('N'), R: only('Se'), L: only(['Lh', 6], ['l', 4]) }, { cob: .86, face: .3, ear: .42, eyes: .7, fluff: .66, leg: .46, size: .52 }, { est: 1, mix: ['mnx', 'slk'], alt: [['mnx', 'lap']], hab: { run: .4, perch: .3 } }),
  ];
  G.BREEDS = L;
  G.B = Object.fromEntries(L.map(b => [b.id, b]));
  G.WILD = wild;
  G.RECIPES = {};
  for (const b of L) if (b.mix) for (const p of [b.mix, ...(b.alt || [])]) G.RECIPES[p.slice().sort().join('+')] = b.id;

  /* mythic coats: rare dominant mutations */
  G.MYTHIC = {
    gx: { n: 'Stardust', d: 'A night sky drifts through its fur.', m: 4.2 },
    sk: { n: 'Sakura', d: 'Petal-pink fur that smells faintly of spring.', m: 3.4 },
    fr: { n: 'Frostfire', d: 'Ice-blue fur that glitters like new snow.', m: 3.6 },
    em: { n: 'Ember', d: 'Coal-dark fur with glowing embers between the hairs.', m: 3.8 },
    au: { n: 'Gilded', d: 'Every hair is tipped in gold.', m: 4.6 },
    mo: { n: 'Moonlit', d: 'Silver, like a spoon. It glows a little when the house is quiet.', m: 5.4, one: 1 },
  };

  /* ---------- personality ---------- */
  G.TRAITS = {
    playful: { n: 'Playful', d: 'Burns energy fast, loves toys.', fun: 1.35, act: .2 },
    lazy: { n: 'Lazy', d: 'Sleeps a lot and gains weight easily.', fun: .7, act: -.22 },
    cuddly: { n: 'Cuddly', d: 'Needs more petting, gives more love.', love: 1.35 },
    shy: { n: 'Shy', d: 'Takes a while to trust, content alone.', love: .7 },
    greedy: { n: 'Greedy', d: 'Never met a bowl it did not finish.', food: 1.3, fat: .16 },
    curious: { n: 'Curious', d: 'Finds gifts around the house more often.', gift: 1.8 },
    elegant: { n: 'Elegant', d: 'Born for the show ring: bonus show points.', show: 6 },
    chatty: { n: 'Chatty', d: 'Charms visitors: bonus cafe tips.', charm: 1.3 },
    calm: { n: 'Calm', d: 'Even-tempered and rarely ill.', ill: .6 },
  };

  /* ---------- food ---------- */
  /* p, f, c: protein, fat and carbs from 1 to 5. fat: where the weight drifts to. up / down: how fast it builds up a thin cat or slims a round one.
     High protein with few carbs lets cats lose fat but keep their muscles, rich food rebuilds thin ones, and too much of either tips them over. */
  G.FOODS = {
    kibble: { n: 'Kibble', lvl: 1, cost: 1, fat: .06, health: 0, p: 2, f: 2, c: 4, col: '#b06f41', dark: '#8a5230', d: 'Cheap and filling. Lazy cats get round on it.' },
    premium: { n: 'Premium feast', lvl: 1, cost: 3, fat: 0, health: 7, p: 3, f: 3, c: 2, col: '#a65a4a', dark: '#83402f', d: 'Balanced and tasty. Keeps a good shape.' },
    light: { n: 'Light recipe', lvl: 2, cost: 2, fat: -.24, health: 2, down: 1.3, p: 3, f: 1, c: 2, col: '#d9b36c', dark: '#b98f47', d: 'Low in fat, for round cats. Too long, and they get thin.' },
    kitten: { n: 'Kitten growth food', lvl: 3, cost: 3, fat: .16, health: 5, grow: .12, p: 4, f: 4, c: 2, col: '#e3a985', dark: '#c98560', d: 'Small bites for growing cats. Helps little ones to catch up.' },
    rich: { n: 'Recovery pâté', cold: 1, lvl: 4, cost: 4, fat: .36, health: 5, up: 1.8, p: 4, f: 5, c: 1, col: '#c96f5b', dark: '#a04d3c', d: 'Protein and fat for thin cats. Stop in time, or they get round.' },
    lean: { n: 'Lean turkey', cold: 1, lvl: 7, cost: 4, fat: -.3, health: 6, down: 2.8, keep: .95, p: 5, f: 1, c: 1, col: '#e2b8a2', dark: '#c18f77', d: 'Burns fat fast and keeps the muscles. Never makes thin.' },
    senior: { n: 'Golden years stew', cold: 1, lvl: 10, cost: 4, fat: -.04, health: 9, old: 1, p: 3, f: 2, c: 2, col: '#b98a55', dark: '#8f6535', d: 'Soft and easy to chew. Old cats feel years younger.' },
    garden: { n: 'Chicken and herbs', cold: 1, lvl: 13, cost: 5, fat: 0, health: 9, love: 7, p: 4, f: 2, c: 1, col: '#dcb98b', dark: '#b98f5c', d: 'Cooked on Bero Lane. Every meal lifts the mood.' },
    sea: { n: 'Catch of the day', cold: 1, lvl: 18, cost: 7, fat: .02, health: 10, shine: 1, p: 5, f: 3, c: 1, col: '#e58f73', dark: '#b9654c', d: 'Fresh from the boat. Coats shine, and buyers pay more.' },
  };


  /* ---------- illnesses ---------- */
  G.ILLS = {
    sniffles: { n: 'Sniffles', cost: 35, d: 'Sneezing and watery eyes.', hp: 14 },
    fleas: { n: 'Fleas', cost: 30, d: 'Scratching all day. Can jump to other cats.', hp: 9 },
    tummy: { n: 'Upset tummy', cost: 45, d: 'Hardly eats, sits hunched up and feels sorry for itself.', hp: 16 },
    ears: { n: 'Itchy ears', cost: 40, d: 'Shaking its head all the time.', hp: 9 },
    paw: { n: 'Sprained paw', cost: 60, d: 'Landed badly after a heroic leap.', hp: 11 },
    joints: { n: 'Sore joints', cost: 80, d: 'Carrying too much weight is hard on small legs.', hp: 15 },
    tick: { n: 'Tick', cost: 25, d: 'A tiny passenger from the tall grass. It has to be twisted out.', hp: 7 },
    bite: { n: 'Fight scratch', cost: 30, d: 'A sore scratch from a quarrel. Heals in a few days.', hp: 8 },
  };

  /* ---------- rooms ---------- (col,row): row 1 is nearest the camera */
  G.ROOM = 8;
  G.ROOMS = [
    { id: 'living', n: 'Living room', col: 1, row: 1, lvl: 1, price: 0, k: 1, caps: [4, 6, 8, 10, 12], d: 'Where every cattery begins.', perk: 'The heart of the house. Holds the most cats.' },
    { id: 'yard', out: 1, n: 'Garden', col: 1, row: 2, lvl: 2, price: 220, k: .9, caps: [0, 0, 0, 0, 0], d: 'Grass, sun and a gate to the lane, right outside the front door.', perk: 'Cats that go outside stay happy and slim, and {}. Every level makes the garden bigger.', v: ['two mice live here', 'more mice move in', 'golden mice may turn up', 'a spring usually shuts the gate', 'moon mice come out at night'] },
    { id: 'nursery', n: 'Nursery', col: 0, row: 1, lvl: 3, price: 750, k: 1.1, caps: [2, 3, 4, 5, 6], d: 'Soft light, soft blankets, softer kittens.', perk: 'Kittens grow up {}% faster and are born stronger.', v: [15, 22, 30, 38, 50] },
    { id: 'play', n: 'Playroom', col: 2, row: 1, lvl: 5, price: 1600, k: 1.4, caps: [2, 3, 4, 5, 6], d: 'Room to zoom.', perk: 'Fun lasts {}% longer and training works better.', v: [15, 22, 30, 38, 50] },
    { id: 'cafe', n: 'Cat cafe', col: 1, row: 0, lvl: 7, price: 3200, k: 1.8, caps: [2, 3, 4, 5, 6], d: 'Guests pay for coffee and stay for the cats.', perk: 'Guests leave tips for your {} most charming cats.', v: [3, 4, 6, 8, 10] },
    { id: 'spa', n: 'Spa and clinic', col: 0, row: 0, lvl: 9, price: 5500, k: 2.2, caps: [2, 3, 4, 5, 6], d: 'Bubbles, brushes and a calm vet on call.', perk: 'Illness {}% less likely, vet bills reduced to match.', v: [25, 32, 40, 50, 60] },
    { id: 'garden', n: 'Moon garden', col: 2, row: 0, lvl: 12, price: 9500, k: 2.8, caps: [2, 3, 4, 5, 6], d: 'A walled garden where odd and wonderful things happen.', perk: 'Mythic kittens are {}x more likely.', v: [1.5, 1.8, 2.1, 2.5, 3] },
  ];
  G.R = Object.fromEntries(G.ROOMS.map(r => [r.id, r]));
  G.ROOM_UP = [0, 240, 900, 3200, 11000];
  G.ROOM_UP_LVL = [0, 2, 4, 7, 11];

  /* wall and floor looks the player can buy per room */
  G.WALLS = {
    plaster: { n: 'Old plaster', c: ['#d9cbb8', '#c9b9a3'], cost: 0, pat: 'plaster' },
    mint: { n: 'Mint paint', c: ['#a9d8c6', '#f6fbf8'], cost: 90, pat: 'plain' },
    blush: { n: 'Blush stripes', c: ['#f7c6c4', '#fbdcd8'], cost: 160, pat: 'stripe' },
    sky: { n: 'Sky clouds', c: ['#a8d3ee', '#ffffff'], cost: 220, pat: 'cloud' },
    paws: { n: 'Paw prints', c: ['#f3d79c', '#e9bf73'], cost: 280, pat: 'paw' },
    leaf: { n: 'Botanical', c: ['#2f6b5c', '#58a083'], cost: 420, pat: 'leaf' },
    plum: { n: 'Plum damask', c: ['#5b3560', '#7c4d80'], cost: 650, pat: 'damask' },
    night: { n: 'Starry night', c: ['#22305e', '#ffe7a0'], cost: 900, pat: 'star' },
  };
  G.FLOORS = {
    worn: { n: 'Worn boards', c: ['#a98462', '#97745a'], cost: 0, pat: 'wood' },
    hall9: { n: 'Hallway tiles', c: ['#f0e6d3', '#5f9a94'], cost: 0, pat: '', rough: .34, env: .6, draw: (c, w, R) => { const n = 16, h = w / n, k = h * .24; c.fillStyle = '#cdbfa8'; c.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * h, y = j * h, v = 236 + R() * 12; c.fillStyle = `rgb(${v},${v - 9},${v - 27})`; c.beginPath(); c.moveTo(x + k, y + 1); c.lineTo(x + h - k, y + 1); c.lineTo(x + h - 1, y + k); c.lineTo(x + h - 1, y + h - k); c.lineTo(x + h - k, y + h - 1); c.lineTo(x + k, y + h - 1); c.lineTo(x + 1, y + h - k); c.lineTo(x + 1, y + k); c.fill(); } for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { c.fillStyle = (i + j) % 2 ? '#4f8a85' : '#c9705c'; c.beginPath(); const x = i * h, y = j * h, r = k - 2; c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); } } },
    oak: { n: 'Honey oak', c: ['#d09a5d', '#bf864a'], cost: 110, pat: 'wood' },
    birch: { n: 'Pale birch', c: ['#e6cfae', '#d9be98'], cost: 180, pat: 'wood' },
    check: { n: 'Checker tile', c: ['#f3efe7', '#7fb3b0'], cost: 240, pat: 'check' },
    walnut: { n: 'Walnut parquet', c: ['#7d5135', '#68412a'], cost: 480, pat: 'herring' },
    marble: { n: 'White marble', c: ['#f1f0ee', '#c9c6c8'], cost: 850, pat: 'marble' },
  };

  /* ---------- furniture ----------
     w,d footprint in half-unit cells; use: what cats do there; pow: strength; com: comfort; cap: portions/uses */
  const f = (id, n, cat, cost, lvl, w, d, o) => ({ id, n, cat, cost, lvl, com: 1, ...o, w, d, desc: o.d });
  G.ITEMS = [
    f('bowl', 'Tin bowl', 'care', 15, 1, 1, 1, { use: 'eat', cap: 8, com: 0, d: 'Holds 8 meals. Hold it to pour, or just tap it.' }),
    f('bowl2', 'Double diner', 'care', 90, 2, 2, 1, { use: 'eat', cap: 18, com: 1, d: 'Raised twin bowls. Holds 18 meals.' }),
    f('trough', 'Family trough', 'care', 230, 3, 4, 1, { use: 'eat', cap: 36, com: 2, d: 'Four cats, one long bowl, no arguments. Holds 36 meals.' }),
    f('station', 'Dinner bar', 'care', 460, 5, 5, 2, { use: 'eat', cap: 64, com: 5, d: 'Three huge bowls on a wooden counter. Holds 64 meals.' }),
    f('feeder', 'Auto feeder', 'care', 520, 5, 2, 2, { use: 'eat', cap: 45, auto: 1, com: 1, d: 'Refills itself every morning. Holds 45 meals.' }),
    f('silo', 'Kibble silo', 'care', 1500, 9, 3, 2, { use: 'eat', cap: 150, auto: 1, com: 4, d: 'Feeds a whole cattery. Refills itself. Holds 150 meals.' }),
    f('fountain', 'Water fountain', 'care', 240, 4, 2, 2, { use: 'drink', pow: 8, com: 3, d: 'Fresh running water keeps every cat healthier.' }),
    f('fountain2', 'Flower fountain', 'care', 560, 6, 2, 2, { use: 'drink', pow: 10, com: 8, d: 'Three tiers of bubbling water with lilies on top.' }),
    f('litter', 'Litter tray', 'care', 20, 1, 2, 2, { use: 'litter', cap: 7, com: 0, d: 'Rub over it to scoop, or just tap it. Full trays make everyone grumpy.' }),
    f('litter2', 'Covered litter cave', 'care', 160, 3, 2, 2, { use: 'litter', cap: 16, com: 1, d: 'Roomy, private and less smelly.' }),
    f('litter4', 'Litter garden', 'care', 430, 6, 4, 2, { use: 'litter', cap: 36, com: 4, d: 'Two trays behind a hedge. Two cats at once, nobody stares.' }),
    f('litter3', 'Self-cleaning litter pod', 'care', 900, 8, 2, 2, { use: 'litter', cap: 99, auto: 1, com: 2, d: 'Scoops itself. Worth every coin.' }),
    f('vac', 'Robot vacuum', 'care', 750, 6, 1, 1, { roam: 1, com: 1, d: 'Patrols the house and cleans up every mess.' }),

    f('cushion', 'Floor cushion', 'rest', 25, 1, 2, 2, { use: 'sleep', pow: 1, spots: 1, com: 1, d: 'A simple place to nap.' }),
    f('bed', 'Donut bed', 'rest', 80, 1, 2, 2, { use: 'sleep', pow: 1.3, spots: 1, com: 2, d: 'High sides, soft middle.' }),
    f('nest', 'Kitten nest', 'rest', 120, 1, 3, 3, { use: 'sleep', pow: 1.4, spots: 3, nest: 1, com: 2, d: 'A cosy box for mothers and newborns. Kittens born here are healthier.' }),
    f('sofa', 'Velvet sofa', 'rest', 420, 4, 5, 2, { use: 'sleep', pow: 1.5, spots: 3, com: 6, d: 'Officially for people. Cats disagree.' }),
    f('heat', 'Heated window seat', 'rest', 360, 6, 4, 2, { use: 'sleep', pow: 1.8, spots: 2, com: 5, d: 'Warm belly, excellent view.' }),
    f('canopy', 'Royal canopy bed', 'rest', 1900, 11, 4, 4, { use: 'sleep', pow: 2.4, spots: 3, com: 14, d: 'For cats who expect to be announced.' }),

    f('basket', 'Wicker basket', 'rest', 60, 1, 2, 2, { use: 'sleep', pow: 1.2, spots: 1, com: 3, d: 'Smells of picnics.' }),
    f('igloo', 'Felt cave', 'rest', 140, 2, 2, 2, { use: 'sleep', pow: 1.6, spots: 1, hide: 1, com: 3, d: 'Shy cats move in and never come out.' }),
    f('arm', 'Grandpa’s armchair', 'rest', 200, 2, 2, 2, { use: 'sleep', pow: 1.5, spots: 1, com: 5, d: 'Already covered in fur. Now it is official.' }),
    f('hammock', 'Garden hammock', 'rest', 190, 3, 3, 2, { use: 'sleep', pow: 1.7, spots: 1, com: 5, d: 'Sways a little with every breath.' }),
    f('bean', 'Giant beanbag', 'rest', 230, 3, 3, 3, { use: 'sleep', pow: 1.5, spots: 3, com: 5, d: 'Three cats sink in. One gets out.' }),
    f('cloud', 'Cloud bed', 'rest', 340, 3, 4, 4, { use: 'sleep', pow: 1.7, spots: 5, com: 7, d: 'A big, soft cloud. Room for five.' }),
    f('bunk', 'Bunk bed', 'rest', 460, 4, 4, 2, { use: 'sleep', pow: 1.6, spots: 4, com: 7, d: 'Two up, two down. The top bunk is a status symbol.' }),
    f('day', 'Sunny daybed', 'rest', 880, 7, 6, 3, { use: 'sleep', pow: 2, spots: 6, com: 12, d: 'Long enough for six cats and their opinions.' }),
    f('royal', 'Grand palace bed', 'rest', 3200, 12, 5, 5, { use: 'sleep', pow: 2.6, spots: 9, com: 26, d: 'Nine cats. One bed. Zero space for you.' }),

    f('pen', 'Kitten pen', 'kit', 160, 1, 5, 4, { use: 'pen', spots: 1, nest: 1, pen: 8, com: 3, d: 'Mother carries her kittens in. The bold ones climb over the bars as soon as they can, and sometimes she brings them back.' }),
    f('pen2', 'Playground pen', 'kit', 950, 6, 7, 5, { use: 'pen', spots: 1, nest: 1, pen: 18, com: 9, d: 'A huge pen with a slide, a play arch and room for eighteen kittens.' }),
    f('rocker', 'Rocking sheep', 'kit', 110, 2, 2, 1, { use: 'watch', pow: 1.1, com: 4, d: 'Wobbles when a kitten walks past.' }),
    f('blocks', 'Alphabet blocks', 'kit', 45, 1, 2, 1, { use: 'watch', pow: .8, com: 3, d: 'Spells CAT. Gets knocked over daily.' }),
    f('mobile', 'Star mobile', 'kit', 170, 3, 1, 1, { use: 'watch', pow: 1.4, com: 6, light: 1, d: 'Slowly turning stars that glow at night.' }),

    f('carton', 'Cardboard box', 'toy', 6, 1, 2, 2, { use: 'play', pow: 1.5, spots: 1, hide: 1, com: 1, d: 'Six coins. Better than anything else in this shop.' }),
    f('teaser', 'Feather teaser', 'toy', 55, 2, 1, 1, { use: 'watch', pow: 2, com: 1, d: 'A feather on a spring. Never stops wobbling.' }),
    f('track', 'Ball tower', 'toy', 75, 2, 2, 2, { use: 'watch', pow: 1.9, com: 2, d: 'Three rings, three balls, endless paws.' }),
    f('flop', 'Flip-flop fish', 'toy', 60, 3, 1, 1, { use: 'play', pow: 1.5, move: 1, com: 1, d: 'Flaps when touched. Alarmingly lifelike.' }),
    f('cube', 'Peekaboo cube', 'toy', 110, 3, 2, 2, { use: 'play', pow: 1.7, spots: 1, hide: 1, com: 2, d: 'In one side, out of the other.' }),
    f('wave', 'Scratch wave', 'toy', 95, 3, 3, 1, { use: 'scratch', pow: 1.5, com: 3, d: 'A curved rope board for proper stretches.' }),
    f('carrot', 'Giant carrot', 'toy', 130, 4, 1, 1, { use: 'scratch', pow: 1.7, com: 4, d: 'For scratching. Not for rabbits.' }),
    f('keys', 'Piano mat', 'toy', 260, 4, 5, 2, { flat: 1, com: 6, d: 'Plays a note under every paw.' }),
    f('pit', 'Ball pit', 'toy', 460, 5, 4, 4, { use: 'climb', pow: 2, spots: 3, com: 6, d: 'A hundred balls. Somewhere in there is a cat.' }),
    f('bub', 'Bubble machine', 'toy', 380, 6, 1, 1, { com: 4, d: 'Click it to fill the room with catnip bubbles.' }),
    f('bridge', 'Rope bridge', 'toy', 1100, 8, 7, 2, { use: 'climb', pow: 2.3, spots: 3, com: 10, d: 'Two towers and a wobbly walk between them.' }),
    f('tree3', 'Grand oak', 'toy', 2400, 10, 5, 5, { use: 'climb', pow: 2.6, spots: 6, com: 22, d: 'A real-looking tree with six leafy lookouts.' }),
    f('ball', 'Jingle ball', 'toy', 10, 1, 1, 1, { use: 'play', pow: 1, move: 1, com: 1, d: 'Rolls, jingles, disappears under things.' }),
    f('mouse', 'Wind-up mouse', 'toy', 45, 2, 1, 1, { use: 'play', pow: 1.3, move: 1, com: 1, d: 'Scurries off when a cat gets close.' }),
    f('post', 'Scratching post', 'toy', 40, 1, 1, 1, { use: 'scratch', pow: 1, com: 1, d: 'Save the sofa. Cats love a good scratch.' }),
    f('tunnel', 'Crinkle tunnel', 'toy', 130, 3, 4, 2, { use: 'play', pow: 1.6, com: 2, d: 'Ambush headquarters.' }),
    f('tree1', 'Cat tree', 'toy', 180, 2, 2, 2, { use: 'climb', pow: 1.4, spots: 2, com: 4, d: 'Two perches and a scratching trunk.' }),
    f('tree2', 'Sky tower', 'toy', 620, 6, 3, 3, { use: 'climb', pow: 2, spots: 4, com: 8, d: 'Four platforms, a cave and bragging rights.' }),
    f('wheel', 'Running wheel', 'toy', 950, 8, 4, 2, { use: 'run', pow: 2.4, com: 5, d: 'The best way to slim down a round cat.' }),
    f('castle', 'Cardboard castle', 'toy', 340, 5, 4, 3, { use: 'climb', pow: 1.9, spots: 2, com: 6, d: 'Technically recycling.' }),

    f('plant', 'Potted monstera', 'decor', 60, 1, 1, 1, { com: 4, d: 'Cat-safe replica. Still gets chewed.' }),
    f('rug', 'Round rug', 'decor', 70, 1, 5, 5, { com: 5, flat: 1, d: 'Ties the room together.' }),
    f('rug2', 'Persian carpet', 'decor', 480, 6, 6, 4, { com: 13, flat: 1, d: 'Named after someone we know.' }),
    f('lamp', 'Standing lamp', 'decor', 95, 2, 1, 1, { com: 5, light: 1, d: 'A warm glow after sunset.' }),
    f('shelf', 'Bookshelf', 'decor', 210, 3, 3, 1, { com: 8, d: 'Well-read cats fetch better prices. Probably.' }),
    f('table', 'Coffee table', 'decor', 110, 2, 3, 2, { com: 5, d: 'Do not leave a glass near the edge.' }),
    f('fish', 'Aquarium', 'decor', 680, 7, 3, 1, { use: 'watch', pow: 1.2, com: 12, d: 'Cat television. Always on.' }),
    f('fire', 'Fireplace', 'decor', 1250, 9, 4, 1, { com: 20, light: 1, d: 'The warmest spot in the house.' }),
    f('piano', 'Upright piano', 'decor', 1600, 10, 4, 2, { com: 22, d: 'Night concerts included.' }),
    f('vase', 'Flower vase', 'decor', 35, 1, 1, 1, { com: 3, d: 'Fresh from the garden. Will be on the floor by noon.' }),
    f('rug3', 'Daisy rug', 'decor', 120, 2, 4, 4, { com: 6, flat: 1, d: 'One giant daisy, no bees.' }),
    f('gnome', 'Garden gnome', 'decor', 45, 3, 1, 1, { com: 3, d: 'Has seen things.' }),
    f('mirror', 'Tall mirror', 'decor', 130, 3, 1, 1, { com: 5, d: 'Who is that very handsome cat?' }),
    f('easel', 'Cat portrait', 'decor', 170, 4, 2, 1, { com: 7, d: 'Painted from memory. The artist was allergic.' }),
    f('clock', 'Grandfather clock', 'decor', 280, 4, 1, 1, { com: 9, d: 'Shows the right time, day and night.' }),
    f('gram', 'Gramophone', 'decor', 320, 5, 1, 1, { com: 9, d: 'Click it to change the record.' }),
    f('tv', 'Bird television', 'decor', 540, 5, 3, 1, { use: 'watch', pow: 1.9, com: 9, light: 1, d: 'Only one channel: sparrows, live.' }),
    f('fairy', 'Fairy light arch', 'decor', 390, 6, 4, 1, { com: 12, light: 1, d: 'Twenty warm lights that come on at dusk.' }),
    f('bfly', 'Butterfly house', 'decor', 640, 7, 2, 2, { use: 'watch', pow: 1.6, com: 12, d: 'Five butterflies behind glass. Drives everyone wild.' }),
    f('statue', 'Golden cat statue', 'decor', 6000, 14, 2, 2, { com: 50, d: 'Bow before entering.' }),
  ];
  G.ITEMS.push(f('herbs', 'Herb planter', 'care', 70, 3, 2, 1, { com: 4, d: 'Catnip, mint and cat grass. Ready to pick every two hours of real time, and it never wilts.' }));
  G.I = Object.fromEntries(G.ITEMS.map(i => [i.id, i]));
  G.ITEM_CATS = [['care', 'Care'], ['rest', 'Beds'], ['kit', 'Kittens'], ['toy', 'Toys'], ['decor', 'Decor'], ['bag', 'Supplies']];

  /* the special pieces: they come with their room as a present, wait in the storage and can stand anywhere */
  const fx = (id, n, of, w, h, o) => ({ ...f(id, n, 'gift', 0, 1, w, h, o), of });
  G.ITEMS.push(
    fx('crib', 'Kitten cot', 'nursery', 4, 2, { use: 'sleep', pow: 2, spots: 2, com: 8, d: 'A white cot with a teddy. Came with the nursery.' }),
    fx('playpit', 'Big ball pool', 'play', 5, 4, { use: 'climb', pow: 2, spots: 3, com: 8, d: 'Seventy balls and four soft walls. Came with the playroom.' }),
    fx('counter', 'Cafe counter', 'cafe', 5, 2, { com: 8, d: 'Coffee, cake and the tip jar. Guests only leave tips while it stands somewhere.' }),
    fx('tub', 'Bubble bath', 'spa', 5, 4, { com: 10, d: 'Warm water and far too much foam. Came with the spa.' }),
    fx('moonpond', 'Moon pond', 'garden', 5, 4, { use: 'drink', pow: 8, com: 12, d: 'Still water with lilies. Cats like to drink from it.' }),
    fx('birdbath', 'Bird bath', 'yard', 2, 2, { use: 'drink', pow: 6, com: 3, d: 'Stone, old, and very interesting to cats.' }),
    fx('bench', 'Garden bench', 'yard', 4, 2, { use: 'sleep', pow: 1.3, spots: 2, com: 3, d: 'Room for two people or two cats.' }),
  );
  for (const i of G.ITEMS) G.I[i.id] = i;
  G.GIFTS = { yard: ['birdbath', 'bench'], nursery: ['crib'], play: ['playpit'], cafe: ['counter'], spa: ['tub'], garden: ['moonpond'] };

  /* consumables */
  G.SUPPLIES = [
    { id: 'treat', n: 'Salmon treats', short: 'The classic, slight belly', ic: 'fish', col: '#e8895a', love: 12, food: 7, fat: .035, cost: 6, qty: 5, lvl: 1, d: 'Pick the treat tool and drop them for your cats. Instant friendship, slight belly.' },
    { id: 'chick', n: 'Chicken crunch', short: 'Pure protein, hardly any belly', ic: 'drum', col: '#d59a5b', cost: 10, qty: 5, at: 5, love: 12, food: 6, fat: .008, d: 'Freeze-dried chicken. All the love, hardly any belly.' },
    { id: 'nip', n: 'Catnip biscuits', short: 'Cures boredom at once', ic: 'leaf', col: '#5fa054', cost: 14, qty: 5, at: 9, love: 7, food: 5, fat: .02, fun: 36, d: 'Five minutes of pure nonsense. Cures boredom at once.' },
    { id: 'dent', n: 'Tooth sticks', short: 'Good for teeth and health', ic: 'stick', col: '#4c9fc0', cost: 16, qty: 5, at: 12, love: 8, food: 4, fat: .01, clean: 14, hp: 7, d: 'Crunchy sticks for clean teeth. Good for the health.' },
    { id: 'tube', n: 'Creamy lick tube', short: 'The fastest way into a shy heart', ic: 'tube', col: '#c072a8', cost: 26, qty: 5, at: 16, love: 28, food: 8, fat: .05, bond: 3, d: 'The fastest way into a shy heart.' },
    { id: 'gold', n: 'Golden tuna flakes', short: 'A feast: love, fun and joy', ic: 'star', col: '#e0a21f', cost: 60, qty: 3, at: 22, love: 34, food: 12, fat: .03, fun: 22, joy: 14, bond: 2, d: 'A tiny feast. Love, fun and joy in one bite.' },
    { id: 'slim', n: 'Slim powder', sp: 1, col: '#6fae72', cost: 38, qty: 5, at: 4, d: 'For round cats: a spoon stirred into the food. Together with light food the weight goes down about a third faster. Slow and safe, the way vets like it.' },
    { id: 'gain', n: 'Power paste', sp: -1, col: '#e0a04f', cost: 38, qty: 5, at: 4, d: 'For thin cats: malt, vitamins and energy, a spoon stirred into the food. Together with rich food they get stronger about a third faster.' },
    { id: 'drops', n: 'Tick drops', cost: 24, qty: 1, lvl: 2, d: 'A few drops on the neck keep ticks and fleas away from one cat for 14 days.' },
    { id: 'vitamin', n: 'Mother’s vitamins', cost: 90, qty: 1, lvl: 3, d: 'Give when pairing: a bigger, healthier litter.' },
    { id: 'milk', n: 'Kitten formula', cost: 25, qty: 1, lvl: 2, d: 'A warm bottle for one kitten: fills its tummy and helps small ones to catch up.' },
    { id: 'coatoil', n: 'Coat oil', cost: 120, qty: 1, lvl: 6, d: 'Brings a cat closer to its next star, for good. Works three times.' },
    { id: 'dust', n: 'Star dust', cost: 1500, qty: 1, lvl: 9, d: 'Give when pairing: mythic coats are ten times more likely.' },
  ];
  G.SUPIC = { vitamin: 'health', milk: 'drop', coatoil: 'brush', dust: 'star', drops: 'drop', slim: 'leaf', gain: 'jar' };
  G.SUP = Object.fromEntries(G.SUPPLIES.map(s => [s.id, s]));

  /* ---------- shows ---------- */
  G.SHOWS = [
    { n: 'Village fair', fee: 20, prize: 130, par: 40, lvl: 2, ribbon: 'Local' },
    { n: 'City cat show', fee: 80, prize: 480, par: 56, lvl: 5, ribbon: 'City' },
    { n: 'National championship', fee: 300, prize: 1500, par: 69, lvl: 9, ribbon: 'National' },
    { n: 'World cat gala', fee: 1200, prize: 4800, par: 81, lvl: 14, ribbon: 'World' },
  ];

  /* ---------- names ---------- */
  G.NAMES = {
    f: 'Lulu Bella Cleo Nala Willow Hazel Olive Poppy Daisy Ruby Pearl Mochi Biscuit Maple Clementine Juniper Pippa Saffron Marigold Peaches Truffle Fig Plum Dahlia Ivy Coco Freya Zelda Opal Honey Sesame Tilly Waffles Noodle Matcha Suki Yuki Hana Miso Lotus Ember Aurora Blossom Bonbon Duchess Dolly Fern Ginger Jasmine Kiki Lily Minnie Nutmeg Pixie Queenie Rosie Sable Tansy Violet Winnie'.split(' '),
    m: 'Milo Oliver Leo Simba Felix Oscar Jasper Tiger Gus Otis Archie Finn Loki Ziggy Pickle Toast Bagel Taco Mango Ravioli Pepper Basil Ollie Rusty Smokey Shadow Bandit Boots Ozzie Percy Winston Chester Hugo Bruno Moose Bear Panko Udon Tofu Soba Kenji Koji Romeo Dexter Figaro Hobbes Dusty Rocky Teddy Nacho Pretzel Pumpkin Rolo Sherlock Truman Walnut Yeti Zorro Cosmo Comet Atlas'.split(' '),
  };
  G.PEOPLE = 'Mrs. Alder,Tomas,The Okafor family,Priya,Mr. Lindqvist,Granny Joan,Baker Remy,Captain Isla,Dr. Moreau,Yusuf,The Tanaka twins,Aunt Bea,Sergeant Poole,Mina,Professor Quill,Lola,Farmer Dell,The Kowalski family,Nadia,Old Pete,Violinist Ana,Mayor Finch,Kofi,Miss Pemberton,Leo the postman,Zara,The Castillo family,Ingrid,Chef Paolo,Wren'.split(',');

  /* unlocks are spread out: the first four levels stay quick, later ones have room to breathe */
  G.UPL = l => l <= 4 || l > 90 ? l : Math.round(4 + (l - 4) * 1.6);
  for (const L of [G.BREEDS, G.ROOMS, G.ITEMS, G.SUPPLIES, G.SHOWS]) for (const x of L) if (!x.at) x.lvl = G.UPL(x.lvl);
  /* the first levels opened 15, 18 and 11 pieces at once, then 4 and 2: now it is about ten on each level from 2 to 9 */
  for (const [l, t] of [[3, 'igloo table'], [4, 'arm mobile mirror'], [5, 'hammock bean shelf keys'], [6, 'sofa bunk clock cloud'], [7, 'pit gram tv'], [8, 'vac pen2 tree2']]) for (const k of t.split(' ')) G.I[k].lvl = l;
  for (const x of G.SUPPLIES) if (x.at) x.lvl = x.at; G.TREATS = G.SUPPLIES.filter(x => x.ic);
  G.ROOM_UP_LVL = G.ROOM_UP_LVL.map(G.UPL);
  G.MAX_LITTERS = 6; G.REST = 2.2; G.RESTED = 4; // days between litters: the least, and until she is fully rested
}
