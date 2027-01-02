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
  G.SEASONS = ['Frühling', 'Sommer', 'Herbst', 'Winter'];

  /* ---------- rank tiers ---------- */
  G.TIERS = {
    D: { n: 'Häufig', c: '#8a94a6', i: 0 },
    C: { n: 'Beliebt', c: '#3fa66b', i: 1 },
    B: { n: 'Edel', c: '#2f8fd8', i: 2 },
    A: { n: 'Begehrt', c: '#9a5fe0', i: 3 },
    S: { n: 'Elite', c: '#ee8a1d', i: 4 },
    X: { n: 'Mythisch', c: '#e8428f', i: 5 },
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
    br('dsh', 'Straßenkatze', 'D', 110, 1, [3, 6], ['curious', 'playful'], 'Kein Stammbaum, dafür endlose Überraschungen. Jede Fellfarbe kann in einem Wurf auftauchen.', {}, {}),
    br('dlh', 'Langhaar-Straßenkatze', 'D', 150, 1, [3, 5], ['cuddly', 'lazy'], 'Flauschiger Charme von unbekannter Herkunft.', { L: only('l') }, { fluff: .6, cob: .55, tail: .65 }),
    br('ash', 'Amerikanisch Kurzhaar', 'C', 450, 1, [3, 5], ['calm', 'playful'], 'Kräftig, gelassen und berühmt für kühne Wirbel im Fell.', { T: only('mc'), A: only('A'), S: only('s'), I: only(['I', 6], ['i', 4]), O: only(['o', 8], ['O', 2]), C: only('C'), W: only('w'), L: only('Lh') }, { cob: .62, con: .95, face: .42, eye: .3 }),
    br('bsh', 'Britisch Kurzhaar', 'A', 925, 5, [3, 5], ['calm', 'lazy'], 'Ein runder Teddy mit Kupferaugen und dem klassischen blauen Plüschfell.', { D: only(['d', 9], ['D', 1]), A: only(['a', 9], ['A', 1]), O: only(['o', 9], ['O', 1]), S: only(['s', 9], ['S', 1]), C: only('C'), W: only('w'), L: only('Lh'), I: only('i') }, { size: .62, cob: .92, face: .22, ear: .28, earw: .78, tail: .42, fluff: .62, eye: .04, eyes: .72, leg: .38 }),
    br('sia', 'Siam', 'C', 350, 2, [4, 6], ['chatty', 'curious'], 'Saphiraugen, samtige Abzeichen und zu allem eine Meinung.', { C: only('cs'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 6], ['b', 4]) }, { size: .42, cob: .06, face: .92, ear: .86, earw: .72, tail: .85, fluff: .1, eye: .97, eyes: .42, leg: .78 }),
    br('bur', 'Burma', 'C', 525, 4, [3, 5], ['cuddly', 'playful'], 'Eine seidig braune Schoßkatze, gebaut wie ein Ziegelstein in Satin.', { C: only('cb'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['b', 3]) }, { cob: .68, face: .34, fluff: .08, eye: .2, eyes: .7, ear: .42 }),
    br('aby', 'Abessinier', 'B', 725, 5, [2, 4], ['curious', 'playful'], 'Goldenes Tickingfell und der Blick eines winzigen Pumas.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['bl', 3]), D: only(['D', 8], ['d', 2]) }, { cob: .24, face: .7, ear: .84, earw: .5, warm: .98, fluff: .14, eye: .3, tail: .7, leg: .72, con: .4 }),
    br('jbt', 'Japanese Bobtail', 'B', 625, 4, [3, 4], ['chatty', 'playful'], 'Die Winkekatze in echt, Bommelschwanz inklusive.', { K: only('K'), S: only(['S', 8], ['s', 2]), O: only(['o', 5], ['O', 5]), D: only(['D', 8], ['d', 2]), W: only('w'), C: only('C'), L: only('Lh') }, { cob: .32, face: .64, ear: .66, wh: .72, leg: .62, fluff: .22 }),
    br('rus', 'Russisch Blau', 'C', 500, 4, [2, 4], ['shy', 'elegant'], 'Blauer Plüsch mit Silberspitzen und leuchtend grüne Augen.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('Lh') }, { cob: .3, face: .62, ear: .7, earw: .7, eye: .64, eyes: .55, fluff: .5, warm: .1, tail: .66 }),
    br('per', 'Perser', 'A', 1050, 7, [2, 4], ['lazy', 'elegant'], 'Eine lebende Puderquaste mit flachem Gesicht und königlicher Haltung.', { L: only('l'), C: only('C'), S: only(['s', 7], ['S', 3]), W: only(['w', 8.5], ['W', 1.5]), O: only(['o', 6], ['O', 4]) }, { size: .52, cob: .98, face: .0, ear: .14, earw: .85, tail: .34, fluff: .98, eye: .06, eyes: .95, leg: .16 }),
    br('rex', 'Devon Rex', 'A', 1200, 9, [3, 4], ['playful', 'cuddly'], 'Ein Kobold mit Fledermausohren und weichen Wellen.', { R: only('r'), L: only('Lh') }, { size: .3, cob: .16, face: .4, ear: .99, earw: .98, eyes: .9, fluff: .1, tail: .7, leg: .7 }),
    br('van', 'Türkisch Van', 'B', 650, 6, [3, 5], ['curious', 'playful'], 'Weiß wie Schnee, mit bunter Kappe und buntem Schwanz. Liebt Wasser.', { S: only('S'), L: only('l'), O: only(['O', 6], ['o', 4]), C: only('C'), W: only('w') }, { wh: .97, fluff: .55, tail: .84, size: .62, eye: .5, face: .58 }, { est: 1 }),
    br('nfc', 'Norwegische Waldkatze', 'B', 650, 6, [3, 5], ['curious', 'calm'], 'Ein Wikinger mit wasserdichtem Umhang und Luchsohren.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only('C') }, { size: .84, cob: .54, face: .62, ear: .66, fluff: .9, tail: .94, eye: .5, leg: .6 }),
    br('bir', 'Heilige Birma', 'C', 450, 3, [3, 5], ['cuddly', 'calm'], 'Eine heilige Tempelkatze: blaue Augen, goldener Schimmer und vier weiße Handschuhe.', { C: only('cs'), L: only('l'), S: only(['S', 1]), A: only(['a', 7], ['A', 3]), O: only('o'), W: only('w'), I: only('i') }, { wh: .02, fluff: .72, eye: .95, cob: .58, tail: .7, size: .6 }),
    br('cur', 'American Curl', 'B', 700, 7, [3, 5], ['playful', 'cuddly'], 'Ohren, die sich wie Blütenblätter nach hinten rollen.', { U: only(['U', 9], ['u', 1]), L: only(['l', 6], ['Lh', 4]) }, { fluff: .5, cob: .36, face: .56, ear: .62, tail: .75 }),
    br('fol', 'Scottish Fold', 'A', 875, 8, [2, 4], ['cuddly', 'calm'], 'Mit den Faltohren wird daraus eine kleine Eule mit großen Augen.', { F: only('F', 'f'), D: only(['d', 6], ['D', 4]) }, { cob: .9, face: .12, ear: .24, earw: .9, eyes: .98, eye: .14, fluff: .6, tail: .5, leg: .36 }),
    br('rag', 'Ragdoll', 'A', 950, 9, [3, 5], ['cuddly', 'lazy'], 'Wird in deinen Armen ganz weich und stiehlt dir dann das Herz.', { C: only('cs'), L: only('l'), S: only(['s', 5], ['S', 5]), O: only(['o', 8], ['O', 2]), A: only(['a', 7], ['A', 3]), W: only('w'), D: only(['D', 5], ['d', 5]) }, { size: .9, cob: .6, fluff: .84, eye: .99, eyes: .7, tail: .9, wh: .45, face: .42 }),
    br('mun', 'Munchkin', 'A', 1000, 10, [2, 4], ['playful', 'curious'], 'Kurze Beine, null Bremsen. Liegt in der Kurve wie ein Rennwagen.', { M: only('M', 'm') }, { leg: .5, eyes: .8, fluff: .38, face: .36, size: .4 }),
    br('mau', 'Ägyptische Mau', 'B', 575, 5, [3, 5], ['shy', 'playful'], 'Von Natur aus getupft, verblüffend schnell, direkt von der Tempelwand.', { T: only('Sp'), A: only('A'), I: only(['I', 7], ['i', 3]), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), B: only('B'), D: only('D') }, { con: 1, eye: .58, cob: .26, ear: .66, face: .6, leg: .7, fluff: .12 }),
    br('mco', 'Maine Coon', 'A', 875, 9, [3, 6], ['calm', 'chatty'], 'Der sanfte Riese. Mähne, Ohrpinsel und ein Schwanz wie eine Federboa.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only('C'), T: only(['Mc', 5], ['mc', 5]) }, { size: 1, cob: .5, face: .72, ear: .88, earw: .36, fluff: 1, tail: 1, eye: .38, leg: .58 }),
    br('sph', 'Sphynx', 'A', 1250, 12, [2, 4], ['cuddly', 'greedy'], 'Kahl, faltig, warm wie Toast. Braucht Pullover und Snacks.', { H: only('h'), L: only('Lh') }, { ear: 1, earw: .78, cob: .3, face: .56, eyes: .8, fluff: 0, tail: .6, leg: .66 }),
    br('ben', 'Bengal', 'A', 1000, 11, [3, 5], ['playful', 'curious'], 'Leopardenrosetten auf einem Wohnzimmersportler.', { T: only('Ro'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only(['C', 8], ['cs', 2]), I: only(['i', 9], ['I', 1]), L: only('Lh'), B: only('B'), D: only('D') }, { size: .66, con: 1, warm: .95, cob: .34, face: .64, ear: .42, fluff: .08, eye: .52, leg: .7 }),
    br('sav', 'Savannah', 'S', 6500, 17, [2, 4], ['curious', 'elegant'], 'Lange Beine, riesige Ohren, wilde Tupfen. Die begehrteste Katze der Welt.', { T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .98, cob: .02, face: .74, ear: 1, earw: .28, leg: 1, con: 1, warm: .8, tail: .4, fluff: .06, eye: .36 }),

    br('kor', 'Korat', 'C', 325, 2, [3, 4], ['cuddly', 'shy'], 'Eine silberblaue Glückskatze aus Thailand mit herzförmigem Gesicht.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only(['i', 8], ['I', 2]), C: only('C'), B: only('B'), L: only('Lh') }, { size: .4, cob: .42, face: .5, ear: .78, earw: .74, eye: .66, eyes: .95, fluff: .06, warm: .1 }),
    br('lap', 'LaPerm', 'C', 400, 3, [3, 5], ['cuddly', 'curious'], 'Eine Scheunenkatze mit Dauerwelle. Lockere Locken von Kopf bis Schwanz.', { R: only('Se'), L: only(['l', 7], ['Lh', 3]), C: only('C') }, { size: .44, cob: .34, face: .66, ear: .68, earw: .74, fluff: .62, tail: .76 }),
    br('mnx', 'Manx', 'C', 525, 4, [2, 4], ['playful', 'calm'], 'Kein Schwanz, runder Po und Hasenhüpfer. Direkt von der Isle of Man.', { K: only('N'), L: only('Lh') }, { cob: .88, face: .3, ear: .42, eyes: .66, fluff: .5, leg: .46, size: .52 }),
    br('crx', 'Cornish Rex', 'B', 575, 5, [3, 5], ['playful', 'cuddly'], 'Ein Windhund im Katzenkostüm, gehüllt in enge Samtwellen.', { R: only('r'), L: only('Lh') }, { size: .3, cob: .0, face: .86, ear: .94, earw: .5, eyes: .5, fluff: .0, tail: .84, leg: .92 }),
    br('ang', 'Türkisch Angora', 'B', 650, 6, [3, 5], ['elegant', 'playful'], 'Seide in Bewegung. Meist weiß, manchmal mit einem blauen und einem goldenen Auge.', { L: only('l'), W: only(['W', 7], ['w', 3]), C: only('C') }, { size: .42, cob: .12, face: .74, ear: .84, earw: .42, fluff: .5, tail: .92, eye: .6, leg: .7 }),
    br('chx', 'Chartreux', 'B', 750, 7, [2, 4], ['calm', 'cuddly'], 'Die lächelnde blaue Katze aus Frankreich. Wolliges Fell, Kupferaugen, wenig Worte.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('Lh') }, { size: .68, cob: .82, face: .36, ear: .54, earw: .56, eye: .06, eyes: .6, fluff: .74, leg: .28 }),
    br('sib', 'Sibirische Katze', 'B', 800, 8, [3, 6], ['calm', 'curious'], 'Eine kräftige Waldkatze im dreifachen Mantel, gemacht für tiefen Schnee.', { L: only('l'), A: only(['A', 8], ['a', 2]), C: only(['C', 8], ['cs', 2]) }, { size: .86, cob: .74, face: .4, ear: .46, earw: .72, fluff: 1, tail: .82, eye: .5, leg: .46 }),
    br('sga', 'Singapura', 'A', 925, 8, [1, 3], ['curious', 'cuddly'], 'Die kleinste Rasse von allen: große Augen, Sepiafell, zwei Kilo Unfug.', { T: only('Ta'), A: only('A'), C: only('cb'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .02, cob: .46, face: .4, ear: .9, earw: .6, eyes: 1, eye: .5, fluff: .04, warm: .7, con: .3 }),
    br('slk', 'Selkirk Rex', 'A', 1000, 10, [3, 4], ['calm', 'cuddly'], 'Ein Schaf, das schnurrt. Dicke, wuschelige Locken auf einem Teddykörper.', { R: only('Se'), L: only(['Lh', 5], ['l', 5]) }, { size: .64, cob: .92, face: .16, ear: .26, earw: .8, eyes: .78, fluff: .9, leg: .34, tail: .5 }),
    br('pxb', 'Pixie-bob', 'A', 1000, 10, [2, 5], ['calm', 'chatty'], 'Sieht aus wie ein kleiner Rotluchs und geht an der Leine wie ein Hund.', { K: only('K'), T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), B: only('B'), D: only(['D', 9], ['d', 1]), L: only(['Lh', 6], ['l', 4]) }, { size: .88, cob: .6, face: .66, ear: .56, earw: .48, eyes: .3, eye: .3, con: .5, warm: .75, fluff: .55, leg: .66 }),
    br('cha', 'Chausie', 'S', 2250, 13, [2, 4], ['playful', 'curious'], 'Dschungelblut. Groß, sportlich und niemals, wirklich niemals gelangweilt.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .96, cob: .16, face: .76, ear: .92, earw: .3, leg: .94, con: .35, warm: .72, tail: .42, fluff: .08, eye: .34 }),
    br('kmn', 'Khao Manee', 'S', 4500, 15, [2, 4], ['chatty', 'elegant'], 'Der weiße Diamant der thailändischen Könige. Oft ein goldenes und ein blaues Auge.', { W: only('W'), C: only('C'), L: only('Lh'), S: only('s') }, { size: .46, cob: .28, face: .66, ear: .7, earw: .66, eyes: .74, eye: .3, fluff: .04, tail: .7 }),

    /* natural breeds and young breeds from all over the world. hab: what they like most, tu: lynx tips on the ears */
    br('eur', 'Europäisch Kurzhaar', 'C', 340, 2, [3, 6], ['calm', 'curious'], 'Die Bauernhofkatze des alten Kontinents, ein wenig herausgeputzt. Kräftig, klug und überall zu Hause.', { O: only(['o', 8], ['O', 2]), C: only('C'), W: only(['w', 9.5], ['W', .5]), L: only('Lh'), B: only(['B', 9], ['b', 1]) }, { size: .62, cob: .56, face: .54, ear: .48, earw: .54, fluff: .34, eye: .5, eyes: .56, leg: .46, con: .88, tail: .54 }, { hab: { window: .5, ball: .3 } }),
    br('tha', 'Thai', 'C', 400, 3, [3, 5], ['chatty', 'cuddly'], 'Die Siam, wie sie vor hundert Jahren aussah: runder, weicher und genauso gesprächig.', { C: only('cs'), A: only(['a', 8], ['A', 2]), O: only(['o', 9], ['O', 1]), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), B: only(['B', 7], ['b', 3]), D: only(['D', 6], ['d', 4]) }, { size: .5, cob: .46, face: .6, ear: .54, earw: .56, tail: .6, fluff: .16, eye: .97, eyes: .62, leg: .5 }, { hab: { people: .7, company: .3 } }),
    br('bra', 'Brasilianisch Kurzhaar', 'C', 380, 5, [3, 5], ['playful', 'curious'], 'Sie kam mit den ersten Schiffen übers Meer und eroberte die Straßen von Rio.', { C: only('C'), W: only(['w', 9.6], ['W', .4]), L: only('Lh'), O: only(['o', 6.5], ['O', 3.5]), I: only(['i', 8], ['I', 2]) }, { size: .56, cob: .34, face: .58, ear: .64, earw: .5, tail: .64, fluff: .1, eye: .62, leg: .62, con: .85, warm: .6 }, { hab: { run: .4, ball: .4 } }),
    br('aeg', 'Ägäische Katze', 'C', 450, 6, [3, 6], ['chatty', 'curious'], 'Aus den Häfen der griechischen Inseln. Immer mit etwas Weiß und nie weit weg vom Fisch.', { S: only(['S', 9], ['s', 1]), C: only('C'), W: only('w'), L: only(['l', 8], ['Lh', 2]), I: only('i') }, { size: .56, cob: .4, face: .62, ear: .6, earw: .56, tail: .74, fluff: .34, eye: .64, leg: .6, wh: .55 }, { hab: { watch: .8, people: .3 } }),
    br('arm', 'Arabische Mau', 'B', 580, 7, [4, 6], ['playful', 'curious'], 'Ein Kind der Wüste. Lange Beine, große Ohren gegen die Hitze und kaum Unterwolle.', { C: only('C'), L: only('Lh'), D: only('D'), I: only('i'), B: only('B'), T: only(['Mc', 8], ['Sp', 1], ['mc', 1]), O: only(['o', 7], ['O', 3]) }, { size: .58, cob: .32, face: .58, ear: .76, earw: .6, tail: .56, fluff: .04, eye: .56, leg: .78, warm: .8, con: .85 }, { hab: { run: .5, perch: .4 } }),
    br('cyp', 'Aphrodite', 'B', 640, 8, [3, 5], ['cuddly', 'playful'], 'Die Riesin von Zypern. Klettern lernte sie in den Bergen, und sie wird noch immer gern vorher gefragt.', { C: only('C'), W: only(['w', 9.5], ['W', .5]), L: only(['Lh', 6], ['l', 4]) }, { size: .9, cob: .32, face: .64, ear: .64, earw: .5, tail: .86, fluff: .36, eye: .52, leg: .88 }, { hab: { perch: .7, people: .3 } }),
    br('wir', 'Amerikanische Drahthaar', 'B', 760, 9, [3, 5], ['calm', 'cuddly'], 'Jedes Haar ist gebogen wie eine winzige Feder. Fühlt sich an wie eine Fußmatte, die schnurrt.', { R: only(['Wh', 8], ['R', 2]), C: only('C'), W: only('w'), L: only('Lh'), T: only(['mc', 6], ['Mc', 4]), I: only(['i', 6], ['I', 4]) }, { size: .58, cob: .66, face: .36, ear: .44, earw: .6, tail: .5, fluff: .46, eye: .3, eyes: .64, leg: .44, con: .9 }, { hab: { watch: .4, people: .3 } }),
    br('dli', 'Drachen-Li', 'B', 690, 10, [3, 5], ['curious', 'shy'], 'In China seit Jahrhunderten bekannt. Ein goldbrauner Mäusejäger, der mit dir Zeitung liest.', { T: only('Mc'), A: only('A'), B: only('B'), D: only('D'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .68, cob: .6, face: .56, ear: .48, earw: .5, tail: .5, fluff: .16, eye: .5, eyes: .6, leg: .52, warm: .9, con: .7 }, { hab: { ball: .6, scratch: .2 } }),
    br('kur', 'Kurilen-Bobtail', 'B', 820, 11, [2, 3], ['calm', 'curious'], 'Von den Inseln zwischen Russland und Japan. Angelt in Flüssen und trägt einen Bommel.', { K: only('K'), L: only(['Lh', 5], ['l', 5]), C: only('C'), W: only('w'), S: only(['s', 8], ['S', 2]), T: only(['Mc', 6], ['mc', 4]), O: only(['o', 6], ['O', 4]) }, { size: .78, cob: .68, face: .46, ear: .48, earw: .56, fluff: .6, eye: .42, eyes: .6, leg: .48, con: .85, warm: .65 }, { tu: .45, hab: { watch: .6, perch: .4, peer: 1 } }),
    br('grx', 'German Rex', 'B', 780, 12, [3, 5], ['calm', 'cuddly'], 'Die erste Lockenkatze, die je jemandem auffiel. Samtwellen auf einem kräftigen Körper.', { R: only('r'), L: only('Lh'), C: only(['C', 9], ['cs', 1]) }, { size: .5, cob: .5, face: .48, ear: .56, earw: .6, tail: .56, fluff: .24, eyes: .62, eye: .44, leg: .52 }, { hab: { people: .6, sleep: .3 } }),
    br('abo', 'Amerikanische Bobtail', 'A', 980, 13, [2, 6], ['calm', 'playful'], 'Ein kleiner Luchs mit dem Herzen eines Teddybären. Kein Schwanz ist so lang wie der andere.', { K: only(['Kb', 8], ['k', 2]), L: only(['Lh', 5], ['l', 5]) }, { size: .86, cob: .68, face: .48, ear: .52, earw: .56, fluff: .58, eye: .42, eyes: .54, leg: .56, con: .85, warm: .65, tail: .5 }, { tu: .9, hab: { ball: .4, people: .4 } }),
    br('don', 'Don-Sphynx', 'A', 1180, 14, [2, 5], ['cuddly', 'playful'], 'In einer Straße in Rostow gefunden. Ein Elternteil genügt, um die nackte Haut zu vererben.', { H: only(['Hp', 8], ['H', 2]), L: only('Lh') }, { size: .56, cob: .5, face: .66, ear: .9, earw: .5, tail: .74, eyes: .56, eye: .55, leg: .6, fluff: 0 }, { hab: { people: .7, sleep: .4 } }),
    br('mek', 'Mekong-Bobtail', 'B', 740, 14, [3, 5], ['curious', 'chatty'], 'Eine Siam mit einem Knoten im Schwanz. Daran hängten die Prinzessinnen ihre Ringe, heißt es.', { K: only('Kb'), C: only('cs'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), A: only(['a', 7], ['A', 3]), O: only(['o', 8], ['O', 2]) }, { size: .54, cob: .36, face: .68, ear: .62, earw: .6, tail: .3, fluff: .06, eye: .98, eyes: .58, leg: .62 }, { hab: { perch: .4, people: .5 } }),
    br('kar', 'Karelische Bobtail', 'A', 900, 15, [3, 5], ['calm', 'shy'], 'Von den Seen im hohen Norden. Dichtes Fell, leise Art und hinten eine Puderquaste.', { K: only('K'), L: only(['l', 6], ['Lh', 4]), C: only('C'), W: only('w'), I: only(['i', 8], ['I', 2]) }, { size: .48, cob: .42, face: .54, ear: .58, earw: .5, fluff: .66, eye: .54, leg: .6 }, { tu: .4, hab: { hide: .3, window: .5 } }),
    br('sok', 'Sokoke', 'A', 1320, 16, [3, 5], ['playful', 'curious'], 'Sie lebte in einem Wald in Kenia, gefärbt wie die Rinde seiner Bäume. Geht auf Zehenspitzen.', { T: only('mc'), A: only('A'), C: only('C'), B: only('B'), D: only('D'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { size: .46, cob: .16, face: .68, ear: .72, earw: .46, tail: .68, fluff: .03, eye: .52, eyes: .52, leg: .9, warm: .78, con: .62 }, { hab: { perch: .7, run: .5 } }),
    br('raa', 'Raas', 'A', 1150, 16, [2, 4], ['shy', 'elegant'], 'Von einer kleinen Insel bei Java. Einfarbig blau oder braun, mit grünen Augen und geknickter Schwanzspitze.', { K: only(['Kb', 7], ['k', 3]), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh'), B: only(['b', 6], ['B', 4]), D: only(['d', 6], ['D', 4]) }, { size: .7, cob: .4, face: .54, ear: .58, earw: .56, tail: .6, fluff: .1, eye: .68, leg: .58 }, { hab: { hide: .5, window: .3 } }),
    br('kan', 'Kanaani', 'S', 2100, 18, [2, 4], ['shy', 'elegant'], 'In Jerusalem nach dem Vorbild der Wüstenkatze gezüchtet: groß, getupft und vorsichtig.', { T: only(['Sp', 8], ['mc', 2]), A: only('A'), C: only('C'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh'), D: only('D'), B: only(['B', 5], ['b', 3], ['bl', 2]) }, { size: .84, cob: .1, face: .64, ear: .92, earw: .84, tail: .66, fluff: .03, eye: .56, leg: .96, con: .95, warm: .9 }, { tu: .35, hab: { run: .6, hide: .4 } }),
    br('kja', 'Konja', 'S', 2600, 19, [2, 4], ['elegant', 'curious'], 'Schwarz bis ins letzte Haar, mit Augen wie junges Laub. In den alten Thai-Büchern gilt sie als Glücksbringerin.', { B: only('B'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .34, cob: .2, face: .72, ear: .68, earw: .6, tail: .76, fluff: 0, eye: .56, eyes: .6, leg: .68 }, { hab: { window: .5, perch: .4 } }),
    br('sup', 'Suphalak', 'S', 3900, 20, [2, 4], ['cuddly', 'curious'], 'Kupferbraun von der Nase bis zu den Schnurrhaaren. Lange war niemand sicher, ob es sie noch gibt.', { B: only('b'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { size: .44, cob: .36, face: .6, ear: .62, earw: .56, tail: .62, fluff: .03, eye: .32, eyes: .64, leg: .56, warm: .8 }, { hab: { people: .6, company: .4 } }),
    br('toy', 'Toybob', 'S', 4800, 22, [1, 3], ['cuddly', 'playful'], 'Ausgewachsen zwei Kilo, mit Bommel und Knopfaugen. Ein Kätzchen fürs ganze Leben.', { M: only('Tb'), K: only('K'), C: only(['cs', 6], ['C', 4]), S: only(['s', 9], ['S', 1]), W: only('w'), L: only(['Lh', 8], ['l', 2]) }, { size: .04, cob: .7, face: .28, ear: .5, earw: .6, eyes: .96, eye: .6, fluff: .36, leg: .42 }, { hab: { people: .6, ball: .4, peer: 1 } }),

    /* discovered only by crossing the right parents */
    br('exo', 'Exotic Shorthair', 'B', 825, 999, [2, 4], ['lazy', 'cuddly'], 'Ein Perser im Schlafanzug: gleiches Gesicht, kurzes Plüschfell.', { L: only('Lh'), C: only('C') }, { cob: .96, face: 0, ear: .16, earw: .86, eyes: .97, fluff: .8, eye: .06, leg: .2, tail: .36 }, { mix: ['per', 'ash'] }),
    br('him', 'Himalaya', 'C', 500, 999, [2, 4], ['lazy', 'elegant'], 'Perserflausch, in Siamfarben getaucht.', { C: only('cs'), L: only('l'), A: only('a'), S: only('s'), W: only('w'), O: only(['o', 8], ['O', 2]) }, { cob: .95, face: .02, ear: .16, earw: .84, eyes: .92, fluff: .98, eye: .98, leg: .2, tail: .4 }, { mix: ['per', 'sia'] }),
    br('oci', 'Ocicat', 'B', 575, 999, [3, 5], ['playful', 'chatty'], 'Ein Ozelot-Look von zwei völlig zahmen Eltern.', { T: only('Sp'), A: only('A'), C: only('C'), S: only('s'), O: only('o'), W: only('w'), L: only('Lh') }, { con: 1, cob: .34, face: .7, ear: .64, eye: .34, warm: .7, fluff: .08, leg: .68 }, { mix: ['sia', 'aby'] }),
    br('bml', 'Burmilla', 'C', 500, 999, [3, 4], ['cuddly', 'elegant'], 'Silberschimmer und natürlicher Lidstrich.', { I: only('I'), A: only('A'), T: only('Ta'), C: only('C'), S: only('s'), W: only('w'), O: only('o'), L: only('Lh') }, { con: .3, cob: .6, face: .34, eye: .66, eyes: .82, fluff: .5 }, { mix: ['bur', 'per'] }),
    br('ton', 'Tonkanese', 'B', 750, 999, [3, 5], ['chatty', 'cuddly'], 'Nerzfell, aquablaue Augen, doppelt so gesprächig.', { C: only('cb', 'cs'), A: only('a'), S: only('s'), O: only('o'), W: only('w'), L: only('Lh') }, { eye: .8, cob: .4, face: .6, fluff: .12, ear: .6 }, { mix: ['sia', 'bur'] }),
    br('tgr', 'Toyger', 'A', 1375, 999, [2, 4], ['calm', 'playful'], 'Ein Tiger im Taschenformat mit leuchtenden Streifen.', { T: only('Mc'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { con: 1, warm: 1, cob: .52, size: .62, ear: .3, face: .56, fluff: .16, eye: .3 }, { mix: ['ben', 'ash'] }),
    br('min', 'Minuet', 'B', 750, 999, [2, 4], ['cuddly', 'playful'], 'Persischer Glamour auf winzigen Beinen. Gefährlich niedlich.', { M: only('M', 'm'), L: only('l') }, { cob: .92, face: .06, eyes: 1, ear: .22, earw: .82, fluff: .94, eye: .1, leg: .5, tail: .5 }, { mix: ['mun', 'per'] }),
    br('klt', 'Scottish Kilt', 'A', 1100, 999, [2, 3], ['cuddly', 'calm'], 'Faltohren, kurze Beine, große Träume.', { M: only('M', 'm'), F: only('F', 'f') }, { cob: .9, face: .1, eyes: 1, ear: .24, earw: .9, fluff: .6, eye: .16 }, { est: 1, mix: ['mun', 'fol'] }),
    br('bam', 'Bambino', 'A', 1250, 999, [2, 3], ['playful', 'greedy'], 'Halb Sphynx, halb Würstchen, ganz viel Charakter.', { M: only('M', 'm'), H: only('h') }, { ear: 1, earw: .8, face: .5, eyes: .9, fluff: 0, cob: .4 }, { est: 1, mix: ['mun', 'sph'] }),
    br('lyk', 'Lykoi', 'A', 1000, 999, [2, 3], ['curious', 'playful'], 'Die Werwolfkatze. Struppig, silberschwarz und überraschend lieb.', { A: only('a'), I: only('I'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), B: only('B'), D: only('D'), R: only('r') }, { ear: .86, face: .62, cob: .28, fluff: .45, eye: .18, eyes: .7 }, { mix: ['sph', 'dsh'] }),
    br('chi', 'Cheetoh', 'S', 1500, 999, [2, 4], ['playful', 'elegant'], 'Bengal-Kraft mit Ocicat-Schliff. Die Krone der getupften Katzen.', { T: only('Ro'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), I: only(['I', 5], ['i', 5]) }, { size: .95, con: 1, warm: .9, cob: .3, ear: .6, face: .66, leg: .85, fluff: .06, eye: .5 }, { est: 1, mix: ['ben', 'oci'] }),
    br('dwf', 'Dwelf', 'S', 2000, 999, [1, 3], ['cuddly', 'curious'], 'Kahl, kurzbeinig und mit Rollohren. Halb Katze, halb Elfe.', { M: only('M', 'm'), H: only('h'), U: only('U') }, { ear: .95, eyes: 1, face: .44, fluff: 0, cob: .34 }, { est: 1, mix: ['bam', 'cur'] }),
    br('hav', 'Havana Brown', 'C', 525, 999, [3, 5], ['curious', 'cuddly'], 'Warmes Mahagoni von der Nase bis zum Schwanz, dazu klare grüne Augen.', { B: only('b'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { cob: .36, face: .74, ear: .8, earw: .56, eye: .68, eyes: .6, fluff: .06, tail: .66 }, { mix: ['sia', 'dsh'] }),
    br('yrk', 'York Chocolate', 'C', 500, 999, [3, 5], ['cuddly', 'curious'], 'Eine seidige Schoko-Langhaarkatze von einem Ziegenhof. Wahre Geschichte.', { B: only('b'), A: only('a'), O: only('o'), W: only('w'), I: only('i'), C: only('C'), L: only('l') }, { cob: .4, face: .62, ear: .6, eye: .5, fluff: .56, tail: .82, wh: .1 }, { est: 1, mix: ['sia', 'dlh'] }),
    br('sno', 'Snowshoe', 'A', 1125, 999, [3, 4], ['chatty', 'calm'], 'Siamabzeichen mit vier weißen Stiefeln und weißer Blesse.', { C: only('cs'), S: only('S', 's'), O: only('o'), W: only('w'), I: only('i'), L: only('Lh') }, { cob: .42, face: .62, ear: .6, earw: .66, eye: .98, eyes: .6, wh: .1, fluff: .14 }, { mix: ['sia', 'ash'] }),
    br('ori', 'Orientalisch Kurzhaar', 'C', 525, 999, [4, 6], ['chatty', 'playful'], 'Eine Siam in dreihundert anderen Farben, mit Ohren wie Satellitenschüsseln.', { C: only('C'), S: only('s'), W: only('w'), L: only('Lh'), B: only(['B', 5], ['b', 4], ['bl', 2]) }, { size: .42, cob: .0, face: 1, ear: 1, earw: .86, tail: .92, fluff: .0, eye: .7, eyes: .4, leg: .86 }, { mix: ['sia', 'rus'], alt: [['sia', 'bsh']] }),
    br('bal', 'Balinese', 'B', 700, 999, [3, 5], ['chatty', 'elegant'], 'Eine Siam im Abendkleid. Der Schwanz ist eine Federboa.', { C: only('cs'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('l') }, { size: .42, cob: .08, face: .9, ear: .84, earw: .7, tail: .96, fluff: .3, eye: .98, leg: .76 }, { mix: ['sia', 'ang'] }),
    br('som', 'Somali', 'B', 750, 999, [3, 4], ['curious', 'playful'], 'Die Fuchskatze: getupftes Gold, Halskrause und ein herrlich buschiger Schwanz.', { T: only('Ta'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('l'), B: only(['B', 6], ['bl', 4]) }, { cob: .26, face: .68, ear: .84, earw: .5, warm: 1, fluff: .62, eye: .4, tail: 1, leg: .7, con: .4 }, { est: 1, mix: ['aby', 'dlh'], alt: [['aby', 'ang']] }),
    br('neb', 'Nebelung', 'C', 450, 999, [2, 4], ['shy', 'elegant'], 'Nebel mit Fell. Eine Russisch Blau in langer Silberseide.', { D: only('d'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), B: only('B'), L: only('l') }, { cob: .28, face: .64, ear: .74, earw: .68, eye: .66, eyes: .55, fluff: .7, tail: .96, warm: .1 }, { mix: ['rus', 'dlh'], alt: [['rus', 'ang']] }),
    br('bom', 'Bombay', 'B', 700, 999, [3, 5], ['cuddly', 'chatty'], 'Ein Salonpanther: lackschwarz mit Augen wie neue Kupfermünzen.', { B: only('B'), D: only('D'), A: only('a'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), C: only('C'), L: only('Lh') }, { cob: .7, face: .32, ear: .44, eye: .02, eyes: .82, fluff: .0, tail: .5 }, { mix: ['bur', 'ash'] }),
    br('mst', 'Australian Mist', 'B', 800, 999, [3, 4], ['cuddly', 'calm'], 'Tupfen wie durch Morgennebel gesehen. Kommt mit allen gut aus.', { T: only('Sp'), A: only('A'), C: only('cb'), O: only('o'), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { con: .3, cob: .54, face: .46, ear: .6, eye: .6, eyes: .7, fluff: .1, warm: .6 }, { est: 1, mix: ['aby', 'bur'] }),
    br('rgm', 'RagaMuffin', 'B', 575, 999, [3, 5], ['cuddly', 'lazy'], 'Eine Ragdoll in jeder Farbe, mit Mandelaugen und Fell wie ein Kaninchen.', { L: only('l'), C: only('C') }, { size: .88, cob: .76, face: .28, ear: .4, earw: .72, fluff: .92, tail: .9, eyes: .9, eye: .5 }, { mix: ['rag', 'per'] }),
    br('blh', 'Britisch Langhaar', 'A', 950, 999, [3, 4], ['calm', 'lazy'], 'So rund wie die Kurzhaar, dazu eine wallende Mähne.', { L: only('l'), D: only(['d', 7], ['D', 3]), O: only(['o', 8], ['O', 2]), C: only('C'), W: only('w') }, { size: .62, cob: .94, face: .16, ear: .26, earw: .8, fluff: .86, eye: .04, eyes: .8, tail: .56, leg: .32 }, { est: 1, mix: ['bsh', 'per'] }),
    br('fdx', 'Foldex', 'A', 1000, 999, [2, 3], ['lazy', 'cuddly'], 'Eine Exotic mit Faltohren. Im Grunde eine Plüscheule.', { F: only('F', 'f'), L: only('Lh'), C: only('C') }, { cob: .96, face: .02, ear: .2, earw: .9, eyes: 1, eye: .08, fluff: .78, leg: .24, tail: .4 }, { est: 1, mix: ['exo', 'fol'] }),
    br('srg', 'Serengeti', 'A', 1100, 999, [3, 4], ['playful', 'chatty'], 'Ein Serval für die Tasche, ohne einen Tropfen Servalblut.', { T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .66, cob: .06, face: .8, ear: 1, earw: .34, leg: .98, con: 1, warm: .86, fluff: .02, eye: .4, tail: .5 }, { est: 1, mix: ['ben', 'ori'] }),
    br('ptb', 'Peterbald', 'A', 1125, 999, [2, 4], ['chatty', 'cuddly'], 'Elegant, nackt und warm wie eine Wärmflasche. Aus Sankt Petersburg.', { H: only('h'), L: only('Lh') }, { size: .42, cob: .0, face: .98, ear: 1, earw: .88, eyes: .5, fluff: 0, tail: .9, leg: .84 }, { mix: ['sph', 'ori'] }),
    br('elf', 'Elfenkatze', 'S', 1600, 999, [2, 3], ['curious', 'playful'], 'Kahl, mit zurückgerollten Ohren. Der Weihnachtsmann hat Fragen.', { H: only('h'), U: only('U'), L: only('Lh') }, { ear: 1, earw: .8, cob: .34, face: .54, eyes: .84, fluff: 0, leg: .62 }, { est: 1, mix: ['sph', 'cur'] }),
    br('lev', 'Ukrainischer Levkoy', 'S', 1600, 999, [2, 3], ['calm', 'cuddly'], 'Haarlos, mit nach vorn gefalteten Ohren. Ein winziger freundlicher Drache.', { H: only('h'), F: only('F', 'f'), L: only('Lh') }, { ear: .7, earw: .84, cob: .3, face: .72, eyes: .7, fluff: 0, size: .56, tail: .7 }, { est: 1, mix: ['sph', 'fol'] }),
    br('kin', 'Kinkalow', 'A', 1200, 999, [2, 3], ['playful', 'cuddly'], 'Unten kurze Beine, oben Rollohren.', { M: only('M', 'm'), U: only('U') }, { size: .36, face: .46, ear: .58, eyes: .86, fluff: .4 }, { est: 1, mix: ['mun', 'cur'] }),
    br('sko', 'Skookum', 'A', 900, 999, [2, 4], ['playful', 'curious'], 'Ein lockiger kleiner Teppich, der seine eigenen Füße jagt.', { M: only('M', 'm'), R: only('Se'), L: only('l') }, { size: .36, cob: .5, face: .5, ear: .6, eyes: .84, fluff: .74 }, { est: 1, mix: ['lap', 'mun'] }),
    br('lam', 'Lambkin', 'A', 1300, 999, [2, 3], ['cuddly', 'calm'], 'Wollig wie ein Lamm und ungefähr so hoch.', { M: only('M', 'm'), R: only('Se') }, { size: .4, cob: .88, face: .16, ear: .26, earw: .8, eyes: .9, fluff: .95 }, { est: 1, mix: ['mun', 'slk'] }),
    br('hil', 'Highlander', 'A', 1100, 999, [2, 4], ['playful', 'curious'], 'Stummelschwanz, Rollohren, Schultern wie ein Boxer.', { K: only('K'), U: only('U') }, { size: .9, cob: .66, face: .5, ear: .6, earw: .7, eyes: .5, fluff: .4, leg: .6 }, { est: 1, mix: ['cur', 'pxb'], alt: [['cur', 'jbt']] }),
    br('gen', 'Genetta', 'S', 3000, 999, [1, 3], ['curious', 'playful'], 'Wilde Tupfen, sehr kurze Beine. Sieht aus wie eine Ginsterkatze, denkt wie ein Kätzchen.', { M: only('M', 'm'), T: only('Sp'), A: only('A'), O: only('o'), S: only('s'), W: only('w'), C: only('C'), I: only('i'), L: only('Lh'), B: only('B'), D: only('D') }, { size: .5, cob: .16, face: .7, ear: .7, con: 1, warm: .85, fluff: .06, tail: 1, eye: .4 }, { est: 1, mix: ['mun', 'sav'] }),
    br('cym', 'Cymric', 'B', 700, 999, [2, 4], ['cuddly', 'calm'], 'Eine Manx im Wintermantel. Vorn rund, hinten rund und kein Schwanz.', { K: only('N'), L: only('l') }, { cob: .9, face: .28, ear: .4, eyes: .7, fluff: .9, leg: .44, size: .56 }, { est: 1, mix: ['mnx', 'dlh'], alt: [['mnx', 'per']], hab: { perch: .4, people: .4 } }),
    br('olh', 'Orientalisch Langhaar', 'B', 660, 999, [4, 6], ['chatty', 'elegant'], 'Ein Seidenschal mit eigener Meinung. Der Schwanz kommt eine Sekunde später nach.', { C: only('C'), S: only('s'), W: only('w'), L: only('l'), B: only(['B', 5], ['b', 4], ['bl', 2]) }, { size: .42, cob: 0, face: 1, ear: 1, earw: .84, tail: 1, fluff: .3, eye: .7, eyes: .42, leg: .84 }, { est: 1, mix: ['ori', 'bal'], hab: { people: .5, window: .3 } }),
    br('nev', 'Neva Masquarade', 'A', 1050, 999, [3, 6], ['calm', 'elegant'], 'Eine Sibirische auf dem Weg zum Maskenball: dunkle Maske, blaue Augen und ein Mantel für minus dreißig Grad.', { C: only('cs'), L: only('l'), A: only(['A', 6], ['a', 4]), O: only(['o', 8], ['O', 2]), S: only(['s', 9], ['S', 1]), W: only('w'), I: only(['i', 8], ['I', 2]) }, { size: .84, cob: .72, face: .4, ear: .46, earw: .72, fluff: 1, tail: .84, eye: .98, leg: .46 }, { tu: .7, mix: ['sib', 'bir'], alt: [['sib', 'him']], hab: { perch: .4, watch: .3 } }),
    br('asn', 'Asian', 'B', 650, 999, [3, 5], ['cuddly', 'chatty'], 'Eine Burmilla, die zu jeder Farbe Ja gesagt hat. Glatt, warm und immer mittendrin.', { C: only(['C', 7], ['cb', 3]), A: only(['A', 6], ['a', 4]), T: only(['Ta', 6], ['Sp', 2], ['Mc', 2]), S: only('s'), W: only('w'), L: only('Lh'), I: only(['i', 7], ['I', 3]) }, { cob: .62, face: .34, ear: .5, earw: .62, eyes: .78, fluff: .1, eye: .44, con: .6, tail: .54 }, { est: 1, mix: ['bml', 'bur'], hab: { people: .6 } }),
    br('tif', 'Tiffanie', 'B', 780, 999, [3, 5], ['cuddly', 'elegant'], 'Die langhaarige Schwester der Burmilla, mit Halskrause und dunkel umrandeten Augen.', { C: only(['C', 7], ['cb', 3]), A: only(['A', 7], ['a', 3]), T: only('Ta'), S: only('s'), W: only('w'), L: only('l'), I: only(['I', 6], ['i', 4]) }, { cob: .62, face: .3, ear: .46, earw: .64, eyes: .82, fluff: .74, eye: .6, con: .4, tail: .86 }, { est: 1, mix: ['bml', 'per'], hab: { people: .5, sleep: .3 } }),
    br('cps', 'Colourpoint Kurzhaar', 'B', 640, 999, [4, 6], ['chatty', 'curious'], 'In Figur und Temperament eine Siam, aber mit Abzeichen in Rot, Creme oder gestreift.', { C: only('cs'), O: only(['o', 5], ['O', 5]), A: only(['A', 6], ['a', 4]), S: only('s'), W: only('w'), I: only('i'), L: only('Lh') }, { size: .42, cob: .04, face: .94, ear: .9, earw: .78, tail: .86, fluff: .06, eye: .98, eyes: .42, leg: .8, con: .8 }, { est: 1, mix: ['sia', 'ori'], hab: { people: .5, ball: .3 } }),
    br('jav', 'Javanese', 'B', 720, 999, [3, 5], ['chatty', 'playful'], 'Eine Balinese mit gestreiften oder roten Abzeichen. Auf Java war sie noch nie.', { C: only('cs'), O: only(['o', 5], ['O', 5]), A: only(['A', 6], ['a', 4]), S: only('s'), W: only('w'), I: only('i'), L: only('l') }, { size: .42, cob: .06, face: .92, ear: .86, earw: .74, tail: .96, fluff: .32, eye: .98, eyes: .44, leg: .76, con: .8 }, { est: 1, mix: ['bal', 'cps'], alt: [['bal', 'olh']], hab: { window: .4, people: .4 } }),
    br('csp', 'California Spangled', 'A', 1250, 999, [3, 4], ['playful', 'curious'], 'Eine Hauskatze im Leopardenkleid, in Hollywood erfunden, damit die Leute die wilden Verwandten lieben.', { T: only('Sp'), A: only('A'), C: only('C'), S: only('s'), W: only('w'), L: only('Lh'), O: only('o'), I: only(['i', 7], ['I', 3]) }, { size: .7, cob: .2, face: .68, ear: .46, earw: .5, tail: .68, fluff: .03, eye: .38, leg: .74, con: 1, warm: .8 }, { est: 1, mix: ['aby', 'ash'], alt: [['aby', 'bsh']], hab: { run: .5, ball: .5 } }),
    br('msk', 'Minskin', 'S', 1900, 999, [2, 3], ['cuddly', 'curious'], 'In der Mitte nackt, an den Enden Samt, und alles sehr nah am Boden.', { M: only('M', 'm'), H: only('h'), C: only(['cs', 5], ['cb', 5]), L: only('Lh'), S: only('s'), W: only('w') }, { size: .28, cob: .72, face: .38, ear: .92, earw: .84, eyes: .98, fluff: 0, eye: .8, tail: .5 }, { est: 1, mix: ['bam', 'bur'], alt: [['bam', 'rex']], hab: { people: .7, sleep: .3, peer: 1 } }),
    br('rwh', 'Russisch Weiß', 'B', 620, 999, [3, 5], ['shy', 'elegant'], 'Die verschneite Cousine der Russisch Blau. Ihre Schwestern gibt es in Schwarz und gestreift.', { W: only(['W', 4], ['w', 6]), A: only(['a', 6], ['A', 4]), T: only('Mc'), O: only('o'), S: only('s'), I: only('i'), C: only('C'), B: only('B'), D: only('D'), L: only('Lh') }, { cob: .32, face: .62, ear: .68, earw: .68, eye: .66, eyes: .56, fluff: .52, tail: .64 }, { est: 1, mix: ['rus', 'sib'], hab: { hide: .3, window: .4 } }),
    br('fwh', 'Foreign White', 'A', 1080, 999, [3, 5], ['chatty', 'elegant'], 'Eine Siam unter einer Schneedecke. Nur die blauen Augen verraten sie.', { W: only('W'), C: only('cs'), A: only('a'), O: only('o'), S: only('s'), I: only('i'), L: only('Lh') }, { size: .42, cob: .04, face: .94, ear: .92, earw: .78, tail: .88, fluff: .03, eye: 1, eyes: .44, leg: .82 }, { est: 1, mix: ['sia', 'kmn'], alt: [['ori', 'ang']], hab: { people: .6, perch: .2 } }),
    br('tsm', 'Tasman Manx', 'A', 990, 999, [2, 4], ['playful', 'calm'], 'Kein Schwanz, dafür Locken. Vom anderen Ende der Welt, wo die Schafe beides haben.', { K: only('N'), R: only('Se'), L: only(['Lh', 6], ['l', 4]) }, { cob: .86, face: .3, ear: .42, eyes: .7, fluff: .66, leg: .46, size: .52 }, { est: 1, mix: ['mnx', 'slk'], alt: [['mnx', 'lap']], hab: { run: .4, perch: .3 } }),
  ];
  G.BREEDS = L;
  G.B = Object.fromEntries(L.map(b => [b.id, b]));
  G.WILD = wild;
  G.RECIPES = {};
  for (const b of L) if (b.mix) for (const p of [b.mix, ...(b.alt || [])]) G.RECIPES[p.slice().sort().join('+')] = b.id;

  /* mythic coats: rare dominant mutations */
  G.MYTHIC = {
    gx: { n: 'Sternenstaub', d: 'Ein Nachthimmel zieht durch dieses Fell.', m: 4.2 },
    sk: { n: 'Sakura', d: 'Blütenrosa Fell, das leicht nach Frühling duftet.', m: 3.4 },
    fr: { n: 'Frostfeuer', d: 'Eisblaues Fell, das glitzert wie frischer Schnee.', m: 3.6 },
    em: { n: 'Glut', d: 'Kohlschwarzes Fell mit leuchtender Glut zwischen den Haaren.', m: 3.8 },
    au: { n: 'Vergoldet', d: 'Jedes Haar hat eine goldene Spitze.', m: 4.6 },
    mo: { n: 'Mondschein', d: 'Silbern wie ein Löffel. Leuchtet ein wenig, wenn es im Haus still ist.', m: 5.4, one: 1 },
  };

  /* ---------- personality ---------- */
  G.TRAITS = {
    playful: { n: 'Verspielt', d: 'Verbraucht schnell Energie, liebt Spielzeug.', fun: 1.35, act: .2 },
    lazy: { n: 'Faul', d: 'Schläft viel und nimmt leicht zu.', fun: .7, act: -.22 },
    cuddly: { n: 'Verschmust', d: 'Braucht mehr Streicheleinheiten und gibt mehr Liebe.', love: 1.35 },
    shy: { n: 'Schüchtern', d: 'Fasst langsam Vertrauen, ist gern allein.', love: .7 },
    greedy: { n: 'Verfressen', d: 'Hat noch jeden Napf leer gemacht.', food: 1.3, fat: .16 },
    curious: { n: 'Neugierig', d: 'Findet öfter Geschenke im Haus.', gift: 1.8 },
    elegant: { n: 'Elegant', d: 'Geboren für den Laufsteg: Extrapunkte bei Shows.', show: 6 },
    chatty: { n: 'Gesprächig', d: 'Verzaubert Gäste: mehr Trinkgeld im Café.', charm: 1.3 },
    calm: { n: 'Gelassen', d: 'Ausgeglichen und selten krank.', ill: .6 },
  };

  /* ---------- food ---------- */
  /* p, f, c: protein, fat and carbs from 1 to 5. fat: where the weight drifts to. up / down: how fast it builds up a thin cat or slims a round one.
     High protein with few carbs lets cats lose fat but keep their muscles, rich food rebuilds thin ones, and too much of either tips them over. */
  G.FOODS = {
    kibble: { n: 'Trockenfutter', lvl: 1, cost: 1, fat: .06, health: 0, p: 2, f: 2, c: 4, col: '#b06f41', dark: '#8a5230', d: 'Günstig und sättigend. Faule Katzen werden davon rund.' },
    premium: { n: 'Premium-Menü', lvl: 1, cost: 3, fat: 0, health: 7, p: 3, f: 3, c: 2, col: '#a65a4a', dark: '#83402f', d: 'Ausgewogen und lecker. Hält in Form.' },
    light: { n: 'Leichte Kost', lvl: 2, cost: 2, fat: -.24, health: 2, down: 1.3, p: 3, f: 1, c: 2, col: '#d9b36c', dark: '#b98f47', d: 'Fettarm, für runde Katzen. Zu lange davon, und sie werden dünn.' },
    kitten: { n: 'Aufzucht­futter', lvl: 3, cost: 3, fat: .16, health: 5, grow: .12, p: 4, f: 4, c: 2, col: '#e3a985', dark: '#c98560', d: 'Kleine Happen für Kätzchen. Hilft den Kleinen beim Aufholen.' },
    rich: { n: 'Aufbaupastete', cold: 1, lvl: 4, cost: 4, fat: .36, health: 5, up: 1.8, p: 4, f: 5, c: 1, col: '#c96f5b', dark: '#a04d3c', d: 'Eiweiß und Fett für dünne Katzen. Rechtzeitig aufhören, sonst werden sie rund.' },
    lean: { n: 'Magere Pute', cold: 1, lvl: 7, cost: 4, fat: -.3, health: 6, down: 2.8, keep: .95, p: 5, f: 1, c: 1, col: '#e2b8a2', dark: '#c18f77', d: 'Verbrennt schnell Fett und erhält die Muskeln. Macht nie dünn.' },
    senior: { n: 'Seniorentopf', cold: 1, lvl: 10, cost: 4, fat: -.04, health: 9, old: 1, p: 3, f: 2, c: 2, col: '#b98a55', dark: '#8f6535', d: 'Weich und leicht zu kauen. Alte Katzen fühlen sich Jahre jünger.' },
    garden: { n: 'Huhn mit Kräutern', cold: 1, lvl: 13, cost: 5, fat: 0, health: 9, love: 7, p: 4, f: 2, c: 1, col: '#dcb98b', dark: '#b98f5c', d: 'In der Bero Lane gekocht. Jede Mahlzeit hebt die Laune.' },
    sea: { n: 'Fang des Tages', cold: 1, lvl: 18, cost: 7, fat: .02, health: 10, shine: 1, p: 5, f: 3, c: 1, col: '#e58f73', dark: '#b9654c', d: 'Frisch vom Boot. Das Fell glänzt, und Käufer zahlen mehr.' },
  };


  /* ---------- illnesses ---------- */
  G.ILLS = {
    sniffles: { n: 'Schnupfen', cost: 35, d: 'Niesen und tränende Augen.', hp: 14 },
    fleas: { n: 'Flöhe', cost: 30, d: 'Kratzt den ganzen Tag. Springt auf andere Katzen über.', hp: 9 },
    tummy: { n: 'Bauchweh', cost: 45, d: 'Frisst kaum, sitzt zusammengekauert da und tut sich selbst leid.', hp: 16 },
    ears: { n: 'Juckende Ohren', cost: 40, d: 'Schüttelt ständig den Kopf.', hp: 9 },
    paw: { n: 'Verstauchte Pfote', cost: 60, d: 'Schlecht gelandet nach einem heldenhaften Sprung.', hp: 11 },
    joints: { n: 'Gelenk­schmerzen', cost: 80, d: 'Zu viel Gewicht ist hart für kleine Beine.', hp: 15 },
    tick: { n: 'Zecke', cost: 25, d: 'Ein winziger Mitreisender aus dem hohen Gras. Muss herausgedreht werden.', hp: 7 },
    bite: { n: 'Kratzwunde', cost: 30, d: 'Ein Kratzer von einem Streit. Heilt in ein paar Tagen.', hp: 8 },
  };

  /* ---------- rooms ---------- (col,row): row 1 is nearest the camera */
  G.ROOM = 8;
  G.ROOMS = [
    { id: 'living', n: 'Wohnzimmer', col: 1, row: 1, lvl: 1, price: 0, k: 1, caps: [4, 6, 8, 10, 12], d: 'Hier beginnt jede Zucht.', perk: 'Das Herz des Hauses. Hier haben die meisten Katzen Platz.' },
    { id: 'yard', out: 1, n: 'Garten', col: 1, row: 2, lvl: 2, price: 220, k: .9, caps: [0, 0, 0, 0, 0], d: 'Gras, Sonne und ein Tor zur Straße, gleich vor der Haustür.', perk: 'Katzen, die nach draußen gehen, bleiben zufrieden und schlank, und {}. Mit jeder Stufe wird der Garten größer.', v: ['hier wohnen zwei Mäuse', 'mehr Mäuse ziehen ein', 'goldene Mäuse können auftauchen', 'eine Feder schließt meist das Tor', 'nachts kommen Mondmäuse'] },
    { id: 'nursery', n: 'Kinderzimmer', col: 0, row: 1, lvl: 3, price: 750, k: 1.1, caps: [2, 3, 4, 5, 6], d: 'Weiches Licht, weiche Decken, noch weichere Kätzchen.', perk: 'Kätzchen wachsen {} % schneller und kommen kräftiger zur Welt.', v: [15, 22, 30, 38, 50] },
    { id: 'play', n: 'Spielzimmer', col: 2, row: 1, lvl: 5, price: 1600, k: 1.4, caps: [2, 3, 4, 5, 6], d: 'Platz zum Flitzen.', perk: 'Spaß hält {} % länger an, und Training wirkt besser.', v: [15, 22, 30, 38, 50] },
    { id: 'cafe', n: 'Katzencafé', col: 1, row: 0, lvl: 7, price: 3200, k: 1.8, caps: [2, 3, 4, 5, 6], d: 'Gäste zahlen für Kaffee und bleiben wegen der Katzen.', perk: 'Gäste geben Trinkgeld für deine {} charmantesten Katzen.', v: [3, 4, 6, 8, 10] },
    { id: 'spa', n: 'Spa mit Praxis', col: 0, row: 0, lvl: 9, price: 5500, k: 2.2, caps: [2, 3, 4, 5, 6], d: 'Schaum, Bürsten und eine ruhige Tierarztpraxis auf Abruf.', perk: 'Krankheiten sind {} % seltener, und der Tierarzt kostet entsprechend weniger.', v: [25, 32, 40, 50, 60] },
    { id: 'garden', n: 'Mondgarten', col: 2, row: 0, lvl: 12, price: 9500, k: 2.8, caps: [2, 3, 4, 5, 6], d: 'Ein ummauerter Garten, in dem seltsame und wunderbare Dinge geschehen.', perk: 'Mythische Kätzchen sind {}-mal so wahrscheinlich.', v: [1.5, 1.8, 2.1, 2.5, 3] },
  ];
  G.R = Object.fromEntries(G.ROOMS.map(r => [r.id, r]));
  G.ROOM_UP = [0, 240, 900, 3200, 11000];
  G.ROOM_UP_LVL = [0, 2, 4, 7, 11];

  /* wall and floor looks the player can buy per room */
  G.WALLS = {
    plaster: { n: 'Alter Putz', c: ['#d9cbb8', '#c9b9a3'], cost: 0, pat: 'plaster' },
    mint: { n: 'Mintgrün', c: ['#a9d8c6', '#f6fbf8'], cost: 90, pat: 'plain' },
    blush: { n: 'Rosa Streifen', c: ['#f7c6c4', '#fbdcd8'], cost: 160, pat: 'stripe' },
    sky: { n: 'Wolkenhimmel', c: ['#a8d3ee', '#ffffff'], cost: 220, pat: 'cloud' },
    paws: { n: 'Pfoten­abdrücke', c: ['#f3d79c', '#e9bf73'], cost: 280, pat: 'paw' },
    leaf: { n: 'Botanisch', c: ['#2f6b5c', '#58a083'], cost: 420, pat: 'leaf' },
    plum: { n: 'Pflaumen­damast', c: ['#5b3560', '#7c4d80'], cost: 650, pat: 'damask' },
    night: { n: 'Sternennacht', c: ['#22305e', '#ffe7a0'], cost: 900, pat: 'star' },
  };
  G.FLOORS = {
    worn: { n: 'Alte Dielen', c: ['#a98462', '#97745a'], cost: 0, pat: 'wood' },
    hall9: { n: 'Flurfliesen', c: ['#f0e6d3', '#5f9a94'], cost: 0, pat: '', rough: .34, env: .6, draw: (c, w, R) => { const n = 16, h = w / n, k = h * .24; c.fillStyle = '#cdbfa8'; c.fillRect(0, 0, w, w); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { const x = i * h, y = j * h, v = 236 + R() * 12; c.fillStyle = `rgb(${v},${v - 9},${v - 27})`; c.beginPath(); c.moveTo(x + k, y + 1); c.lineTo(x + h - k, y + 1); c.lineTo(x + h - 1, y + k); c.lineTo(x + h - 1, y + h - k); c.lineTo(x + h - k, y + h - 1); c.lineTo(x + k, y + h - 1); c.lineTo(x + 1, y + h - k); c.lineTo(x + 1, y + k); c.fill(); } for (let i = 0; i <= n; i++) for (let j = 0; j <= n; j++) { c.fillStyle = (i + j) % 2 ? '#4f8a85' : '#c9705c'; c.beginPath(); const x = i * h, y = j * h, r = k - 2; c.moveTo(x, y - r); c.lineTo(x + r, y); c.lineTo(x, y + r); c.lineTo(x - r, y); c.fill(); } } },
    oak: { n: 'Honigeiche', c: ['#d09a5d', '#bf864a'], cost: 110, pat: 'wood' },
    birch: { n: 'Helle Birke', c: ['#e6cfae', '#d9be98'], cost: 180, pat: 'wood' },
    check: { n: 'Schachbrett', c: ['#f3efe7', '#7fb3b0'], cost: 240, pat: 'check' },
    walnut: { n: 'Nussbaum­parkett', c: ['#7d5135', '#68412a'], cost: 480, pat: 'herring' },
    marble: { n: 'Weißer Marmor', c: ['#f1f0ee', '#c9c6c8'], cost: 850, pat: 'marble' },
  };

  /* ---------- furniture ----------
     w,d footprint in half-unit cells; use: what cats do there; pow: strength; com: comfort; cap: portions/uses */
  const f = (id, n, cat, cost, lvl, w, d, o) => ({ id, n, cat, cost, lvl, com: 1, ...o, w, d, desc: o.d });
  G.ITEMS = [
    f('bowl', 'Blechnapf', 'care', 15, 1, 1, 1, { use: 'eat', cap: 8, com: 0, d: 'Fasst 8 Portionen. Gedrückt halten zum Einfüllen oder einfach antippen.' }),
    f('bowl2', 'Doppelnapf', 'care', 90, 2, 2, 1, { use: 'eat', cap: 18, com: 1, d: 'Zwei erhöhte Näpfe. Fasst 18 Portionen.' }),
    f('trough', 'Familientrog', 'care', 230, 3, 4, 1, { use: 'eat', cap: 36, com: 2, d: 'Vier Katzen, ein langer Napf, kein Streit. Fasst 36 Portionen.' }),
    f('station', 'Futterbar', 'care', 460, 5, 5, 2, { use: 'eat', cap: 64, com: 5, d: 'Drei riesige Näpfe auf einer Holztheke. Fasst 64 Portionen.' }),
    f('feeder', 'Futterautomat', 'care', 520, 5, 2, 2, { use: 'eat', cap: 45, auto: 1, com: 1, d: 'Füllt sich jeden Morgen selbst. Fasst 45 Portionen.' }),
    f('silo', 'Futtersilo', 'care', 1500, 9, 3, 2, { use: 'eat', cap: 150, auto: 1, com: 4, d: 'Versorgt eine ganze Zucht. Füllt sich selbst. Fasst 150 Portionen.' }),
    f('fountain', 'Trinkbrunnen', 'care', 240, 4, 2, 2, { use: 'drink', pow: 8, com: 3, d: 'Frisches fließendes Wasser hält alle Katzen gesünder.' }),
    f('fountain2', 'Blumenbrunnen', 'care', 560, 6, 2, 2, { use: 'drink', pow: 10, com: 8, d: 'Drei Etagen sprudelndes Wasser mit Seerosen obendrauf.' }),
    f('litter', 'Katzenklo', 'care', 20, 1, 2, 2, { use: 'litter', cap: 7, com: 0, d: 'Darüberreiben zum Säubern oder einfach antippen. Volle Klos machen alle mürrisch.' }),
    f('litter2', 'Klohöhle mit Haube', 'care', 160, 3, 2, 2, { use: 'litter', cap: 16, com: 1, d: 'Geräumig, privat und weniger Geruch.' }),
    f('litter4', 'Klogarten', 'care', 430, 6, 4, 2, { use: 'litter', cap: 36, com: 4, d: 'Zwei Klos hinter einer Hecke. Zwei Katzen gleichzeitig, keiner guckt.' }),
    f('litter3', 'Selbst­reinigendes Katzenklo', 'care', 900, 8, 2, 2, { use: 'litter', cap: 99, auto: 1, com: 2, d: 'Säubert sich selbst. Jede Münze wert.' }),
    f('vac', 'Saugroboter', 'care', 750, 6, 1, 1, { roam: 1, com: 1, d: 'Fährt durchs Haus und macht alles weg.' }),

    f('cushion', 'Bodenkissen', 'rest', 25, 1, 2, 2, { use: 'sleep', pow: 1, spots: 1, com: 1, d: 'Ein einfacher Platz für ein Nickerchen.' }),
    f('bed', 'Donutbett', 'rest', 80, 1, 2, 2, { use: 'sleep', pow: 1.3, spots: 1, com: 2, d: 'Hoher Rand, weiche Mitte.' }),
    f('nest', 'Wurfkiste', 'rest', 120, 1, 3, 3, { use: 'sleep', pow: 1.4, spots: 3, nest: 1, com: 2, d: 'Ein kuscheliges Nest für Mütter und Neugeborene. Kätzchen von hier sind gesünder.' }),
    f('sofa', 'Samtsofa', 'rest', 420, 4, 5, 2, { use: 'sleep', pow: 1.5, spots: 3, com: 6, d: 'Offiziell für Menschen. Die Katzen sehen das anders.' }),
    f('heat', 'Beheizter Fensterplatz', 'rest', 360, 6, 4, 2, { use: 'sleep', pow: 1.8, spots: 2, com: 5, d: 'Warmer Bauch, beste Aussicht.' }),
    f('canopy', 'Königliches Himmelbett', 'rest', 1900, 11, 4, 4, { use: 'sleep', pow: 2.4, spots: 3, com: 14, d: 'Für Katzen, die angekündigt werden wollen.' }),

    f('basket', 'Weidenkorb', 'rest', 60, 1, 2, 2, { use: 'sleep', pow: 1.2, spots: 1, com: 3, d: 'Riecht nach Picknick.' }),
    f('igloo', 'Filzhöhle', 'rest', 140, 2, 2, 2, { use: 'sleep', pow: 1.6, spots: 1, hide: 1, com: 3, d: 'Schüchterne Katzen ziehen ein und kommen nie wieder heraus.' }),
    f('arm', 'Opas Sessel', 'rest', 200, 2, 2, 2, { use: 'sleep', pow: 1.5, spots: 1, com: 5, d: 'Schon voller Haare. Jetzt ist es offiziell.' }),
    f('hammock', 'Garten­hängematte', 'rest', 190, 3, 3, 2, { use: 'sleep', pow: 1.7, spots: 1, com: 5, d: 'Schaukelt bei jedem Atemzug ein wenig.' }),
    f('bean', 'Riesen-Sitzsack', 'rest', 230, 3, 3, 3, { use: 'sleep', pow: 1.5, spots: 3, com: 5, d: 'Drei Katzen sinken ein. Eine kommt wieder heraus.' }),
    f('cloud', 'Wolkenbett', 'rest', 340, 3, 4, 4, { use: 'sleep', pow: 1.7, spots: 5, com: 7, d: 'Eine große, weiche Wolke. Platz für fünf.' }),
    f('bunk', 'Etagenbett', 'rest', 460, 4, 4, 2, { use: 'sleep', pow: 1.6, spots: 4, com: 7, d: 'Zwei oben, zwei unten. Oben ist ein Statussymbol.' }),
    f('day', 'Sonnenliege', 'rest', 880, 7, 6, 3, { use: 'sleep', pow: 2, spots: 6, com: 12, d: 'Lang genug für sechs Katzen und ihre Meinungen.' }),
    f('royal', 'Großes Palastbett', 'rest', 3200, 12, 5, 5, { use: 'sleep', pow: 2.6, spots: 9, com: 26, d: 'Neun Katzen. Ein Bett. Null Platz für dich.' }),

    f('pen', 'Laufstall', 'kit', 160, 1, 5, 4, { use: 'pen', spots: 1, nest: 1, pen: 8, com: 3, d: 'Mama trägt ihre Kitten hinein. Die Mutigen klettern über die Stäbe, sobald sie können, und manchmal holt sie sie zurück.' }),
    f('pen2', 'Spielplatz-Laufstall', 'kit', 950, 6, 7, 5, { use: 'pen', spots: 1, nest: 1, pen: 18, com: 9, d: 'Ein riesiger Laufstall mit Rutsche, Spielbogen und Platz für achtzehn Kätzchen.' }),
    f('rocker', 'Schaukelschaf', 'kit', 110, 2, 2, 1, { use: 'watch', pow: 1.1, com: 4, d: 'Wackelt, wenn ein Kätzchen vorbeigeht.' }),
    f('blocks', 'Bauklötze', 'kit', 45, 1, 2, 1, { use: 'watch', pow: .8, com: 3, d: 'Darauf steht CAT. Wird täglich umgeworfen.' }),
    f('mobile', 'Sternenmobile', 'kit', 170, 3, 1, 1, { use: 'watch', pow: 1.4, com: 6, light: 1, d: 'Langsam kreisende Sterne, die nachts leuchten.' }),

    f('carton', 'Pappkarton', 'toy', 6, 1, 2, 2, { use: 'play', pow: 1.5, spots: 1, hide: 1, com: 1, d: 'Sechs Münzen. Besser als alles andere in diesem Laden.' }),
    f('teaser', 'Federspiel', 'toy', 55, 2, 1, 1, { use: 'watch', pow: 2, com: 1, d: 'Eine Feder auf einer Sprungfeder. Hört nie auf zu wackeln.' }),
    f('track', 'Kugelturm', 'toy', 75, 2, 2, 2, { use: 'watch', pow: 1.9, com: 2, d: 'Drei Ringe, drei Bälle, endlose Pfoten.' }),
    f('flop', 'Zappelfisch', 'toy', 60, 3, 1, 1, { use: 'play', pow: 1.5, move: 1, com: 1, d: 'Zappelt bei Berührung. Erschreckend echt.' }),
    f('cube', 'Guckguck-Würfel', 'toy', 110, 3, 2, 2, { use: 'play', pow: 1.7, spots: 1, hide: 1, com: 2, d: 'Auf einer Seite rein, auf der anderen raus.' }),
    f('wave', 'Kratzwelle', 'toy', 95, 3, 3, 1, { use: 'scratch', pow: 1.5, com: 3, d: 'Ein geschwungenes Kratzbrett zum richtigen Strecken.' }),
    f('carrot', 'Riesenkarotte', 'toy', 130, 4, 1, 1, { use: 'scratch', pow: 1.7, com: 4, d: 'Zum Kratzen. Nicht für Hasen.' }),
    f('keys', 'Klaviermatte', 'toy', 260, 4, 5, 2, { flat: 1, com: 6, d: 'Unter jeder Pfote ein Ton.' }),
    f('pit', 'Bällebad', 'toy', 460, 5, 4, 4, { use: 'climb', pow: 2, spots: 3, com: 6, d: 'Hundert Bälle. Irgendwo darin ist eine Katze.' }),
    f('bub', 'Seifenblasen­maschine', 'toy', 380, 6, 1, 1, { com: 4, d: 'Antippen, und das Zimmer füllt sich mit Katzenminze-Blasen.' }),
    f('bridge', 'Hängebrücke', 'toy', 1100, 8, 7, 2, { use: 'climb', pow: 2.3, spots: 3, com: 10, d: 'Zwei Türme und dazwischen ein wackeliger Weg.' }),
    f('tree3', 'Große Eiche', 'toy', 2400, 10, 5, 5, { use: 'climb', pow: 2.6, spots: 6, com: 22, d: 'Ein Baum wie echt, mit sechs Aussichtsplätzen im Laub.' }),
    f('ball', 'Glöckchenball', 'toy', 10, 1, 1, 1, { use: 'play', pow: 1, move: 1, com: 1, d: 'Rollt, klingelt, verschwindet unter Dingen.' }),
    f('mouse', 'Aufziehmaus', 'toy', 45, 2, 1, 1, { use: 'play', pow: 1.3, move: 1, com: 1, d: 'Flitzt davon, wenn eine Katze näher kommt.' }),
    f('post', 'Kratzstamm', 'toy', 40, 1, 1, 1, { use: 'scratch', pow: 1, com: 1, d: 'Rettet das Sofa. Katzen lieben gutes Kratzen.' }),
    f('tunnel', 'Knistertunnel', 'toy', 130, 3, 4, 2, { use: 'play', pow: 1.6, com: 2, d: 'Hauptquartier für Überfälle.' }),
    f('tree1', 'Kratzbaum', 'toy', 180, 2, 2, 2, { use: 'climb', pow: 1.4, spots: 2, com: 4, d: 'Zwei Liegeplätze und ein Kratzstamm.' }),
    f('tree2', 'Himmelsturm', 'toy', 620, 6, 3, 3, { use: 'climb', pow: 2, spots: 4, com: 8, d: 'Vier Plattformen, eine Höhle und viel zum Angeben.' }),
    f('wheel', 'Laufrad', 'toy', 950, 8, 4, 2, { use: 'run', pow: 2.4, com: 5, d: 'Der beste Weg, eine runde Katze schlank zu machen.' }),
    f('castle', 'Pappschloss', 'toy', 340, 5, 4, 3, { use: 'climb', pow: 1.9, spots: 2, com: 6, d: 'Genau genommen Recycling.' }),

    f('plant', 'Monstera im Topf', 'decor', 60, 1, 1, 1, { com: 4, d: 'Katzensichere Nachbildung. Wird trotzdem angeknabbert.' }),
    f('rug', 'Runder Teppich', 'decor', 70, 1, 5, 5, { com: 5, flat: 1, d: 'Macht das Zimmer erst richtig rund.' }),
    f('rug2', 'Perserteppich', 'decor', 480, 6, 6, 4, { com: 13, flat: 1, d: 'Benannt nach jemandem, den wir kennen.' }),
    f('lamp', 'Stehlampe', 'decor', 95, 2, 1, 1, { com: 5, light: 1, d: 'Warmes Licht nach Sonnenuntergang.' }),
    f('shelf', 'Bücherregal', 'decor', 210, 3, 3, 1, { com: 8, d: 'Belesene Katzen bringen bessere Preise. Wahrscheinlich.' }),
    f('table', 'Couchtisch', 'decor', 110, 2, 3, 2, { com: 5, d: 'Kein Glas an den Rand stellen.' }),
    f('fish', 'Aquarium', 'decor', 680, 7, 3, 1, { use: 'watch', pow: 1.2, com: 12, d: 'Katzenfernsehen. Läuft immer.' }),
    f('fire', 'Kamin', 'decor', 1250, 9, 4, 1, { com: 20, light: 1, d: 'Der wärmste Platz im Haus.' }),
    f('piano', 'Klavier', 'decor', 1600, 10, 4, 2, { com: 22, d: 'Nachtkonzerte inklusive.' }),
    f('vase', 'Blumenvase', 'decor', 35, 1, 1, 1, { com: 3, d: 'Frisch aus dem Garten. Liegt bis mittags am Boden.' }),
    f('rug3', 'Gänseblümchen-Teppich', 'decor', 120, 2, 4, 4, { com: 6, flat: 1, d: 'Ein riesiges Gänseblümchen, keine Bienen.' }),
    f('gnome', 'Gartenzwerg', 'decor', 45, 3, 1, 1, { com: 3, d: 'Hat Dinge gesehen.' }),
    f('mirror', 'Standspiegel', 'decor', 130, 3, 1, 1, { com: 5, d: 'Wer ist diese ausgesprochen hübsche Katze?' }),
    f('easel', 'Katzenporträt', 'decor', 170, 4, 2, 1, { com: 7, d: 'Aus dem Gedächtnis gemalt. Der Künstler war allergisch.' }),
    f('clock', 'Standuhr', 'decor', 280, 4, 1, 1, { com: 9, d: 'Zeigt Tag und Nacht die richtige Zeit.' }),
    f('gram', 'Grammofon', 'decor', 320, 5, 1, 1, { com: 9, d: 'Antippen, um die Platte zu wechseln.' }),
    f('tv', 'Vogel­fernseher', 'decor', 540, 5, 3, 1, { use: 'watch', pow: 1.9, com: 9, light: 1, d: 'Nur ein Sender: Spatzen, live.' }),
    f('fairy', 'Lichterbogen', 'decor', 390, 6, 4, 1, { com: 12, light: 1, d: 'Zwanzig warme Lichter, die in der Dämmerung angehen.' }),
    f('bfly', 'Schmetterlings­haus', 'decor', 640, 7, 2, 2, { use: 'watch', pow: 1.6, com: 12, d: 'Fünf Schmetterlinge hinter Glas. Macht alle verrückt.' }),
    f('statue', 'Goldene Katzenstatue', 'decor', 6000, 14, 2, 2, { com: 50, d: 'Vor dem Eintreten bitte verbeugen.' }),
  ];
  G.ITEMS.push(f('herbs', 'Kräuterkasten', 'care', 70, 3, 2, 1, { com: 4, d: 'Katzenminze, Minze und Katzengras. Alle zwei Stunden echter Zeit erntereif, und nichts verwelkt.' }));
  G.I = Object.fromEntries(G.ITEMS.map(i => [i.id, i]));
  G.ITEM_CATS = [['care', 'Pflege'], ['rest', 'Betten'], ['kit', 'Kätzchen'], ['toy', 'Spielzeug'], ['decor', 'Deko'], ['bag', 'Vorräte']];

  /* the special pieces: they come with their room as a present, wait in the storage and can stand anywhere */
  const fx = (id, n, of, w, h, o) => ({ ...f(id, n, 'gift', 0, 1, w, h, o), of });
  G.ITEMS.push(
    fx('crib', 'Kinder­bettchen', 'nursery', 4, 2, { use: 'sleep', pow: 2, spots: 2, com: 8, d: 'Ein weißes Bettchen mit Teddy. War beim Kinderzimmer dabei.' }),
    fx('playpit', 'Großes Bällebad', 'play', 5, 4, { use: 'climb', pow: 2, spots: 3, com: 8, d: 'Siebzig Bälle und vier weiche Wände. War beim Spielzimmer dabei.' }),
    fx('counter', 'Cafétheke', 'cafe', 5, 2, { com: 8, d: 'Kaffee, Kuchen und das Trinkgeldglas. Trinkgeld gibt es nur, solange sie irgendwo steht.' }),
    fx('tub', 'Schaumbad', 'spa', 5, 4, { com: 10, d: 'Warmes Wasser und viel zu viel Schaum. War beim Spa dabei.' }),
    fx('moonpond', 'Mondteich', 'garden', 5, 4, { use: 'drink', pow: 8, com: 12, d: 'Stilles Wasser mit Seerosen. Katzen trinken gern daraus.' }),
    fx('birdbath', 'Vogelbad', 'yard', 2, 2, { use: 'drink', pow: 6, com: 3, d: 'Aus Stein, alt und für Katzen sehr interessant.' }),
    fx('bench', 'Gartenbank', 'yard', 4, 2, { use: 'sleep', pow: 1.3, spots: 2, com: 3, d: 'Platz für zwei Menschen oder zwei Katzen.' }),
  );
  for (const i of G.ITEMS) G.I[i.id] = i;
  G.GIFTS = { yard: ['birdbath', 'bench'], nursery: ['crib'], play: ['playpit'], cafe: ['counter'], spa: ['tub'], garden: ['moonpond'] };

  /* consumables */
  G.SUPPLIES = [
    { id: 'treat', n: 'Lachs-Leckerli', short: 'Der Klassiker, macht etwas Bauch', ic: 'fish', col: '#e8895a', love: 12, food: 7, fat: .035, cost: 6, qty: 5, lvl: 1, d: 'Wähle das Leckerli-Werkzeug und wirf sie deinen Katzen hin. Sofort Freunde, etwas Bauch.' },
    { id: 'chick', n: 'Hühner-Crunch', short: 'Reines Eiweiß, kaum Bauch', ic: 'drum', col: '#d59a5b', cost: 10, qty: 5, at: 5, love: 12, food: 6, fat: .008, d: 'Gefrier­getrocknetes Huhn. Volle Liebe, kaum Bauch.' },
    { id: 'nip', n: 'Katzenminze-Kekse', short: 'Vertreibt sofort die Langeweile', ic: 'leaf', col: '#5fa054', cost: 14, qty: 5, at: 9, love: 7, food: 5, fat: .02, fun: 36, d: 'Fünf Minuten reiner Unsinn. Vertreibt sofort die Langeweile.' },
    { id: 'dent', n: 'Zahnsticks', short: 'Gut für Zähne und Gesundheit', ic: 'stick', col: '#4c9fc0', cost: 16, qty: 5, at: 12, love: 8, food: 4, fat: .01, clean: 14, hp: 7, d: 'Knusprige Sticks für saubere Zähne. Gut für die Gesundheit.' },
    { id: 'tube', n: 'Schleckcreme', short: 'Der schnellste Weg in ein schüchternes Herz', ic: 'tube', col: '#c072a8', cost: 26, qty: 5, at: 16, love: 28, food: 8, fat: .05, bond: 3, d: 'Der schnellste Weg in ein schüchternes Herz.' },
    { id: 'gold', n: 'Goldene Thunfisch­flocken', short: 'Ein Fest: Liebe, Spaß und Freude', ic: 'star', col: '#e0a21f', cost: 60, qty: 3, at: 22, love: 34, food: 12, fat: .03, fun: 22, joy: 14, bond: 2, d: 'Ein winziges Festmahl. Liebe, Spaß und Freude in einem Bissen.' },
    { id: 'slim', n: 'Schlankpulver', sp: 1, col: '#6fae72', cost: 38, qty: 5, at: 4, d: 'Für runde Katzen: ein Löffel, ins Futter gerührt. Zusammen mit leichtem Futter sinkt das Gewicht etwa ein Drittel schneller. Langsam und sicher, so wie Tierärzte es mögen.' },
    { id: 'gain', n: 'Kraftpaste', sp: -1, col: '#e0a04f', cost: 38, qty: 5, at: 4, d: 'Für dünne Katzen: Malz, Vitamine und Energie, ein Löffel, ins Futter gerührt. Zusammen mit kräftigem Futter kommen sie etwa ein Drittel schneller zu Kräften.' },
    { id: 'drops', n: 'Zeckentropfen', cost: 24, qty: 1, lvl: 2, d: 'Ein paar Tropfen in den Nacken halten bei einer Katze 14 Tage lang Zecken und Flöhe fern.' },
    { id: 'vitamin', n: 'Mama-Vitamine', cost: 90, qty: 1, lvl: 3, d: 'Beim Verpaaren geben: ein größerer, gesünderer Wurf.' },
    { id: 'milk', n: 'Kittenmilch', cost: 25, qty: 1, lvl: 2, d: 'Ein warmes Fläschchen für ein Kätzchen: macht satt und hilft den Kleinen beim Aufholen.' },
    { id: 'coatoil', n: 'Fellöl', cost: 120, qty: 1, lvl: 6, d: 'Bringt eine Katze ihrem nächsten Stern näher, und das bleibt so. Wirkt dreimal.' },
    { id: 'dust', n: 'Sternenpulver', cost: 1500, qty: 1, lvl: 9, d: 'Beim Verpaaren geben: mythisches Fell wird zehnmal wahrscheinlicher.' },
  ];
  G.SUPIC = { vitamin: 'health', milk: 'drop', coatoil: 'brush', dust: 'star', drops: 'drop', slim: 'leaf', gain: 'jar' };
  G.SUP = Object.fromEntries(G.SUPPLIES.map(s => [s.id, s]));

  /* ---------- shows ---------- */
  G.SHOWS = [
    { n: 'Dorffest', fee: 20, prize: 130, par: 40, lvl: 2, ribbon: 'Lokal' },
    { n: 'Städtische Katzenshow', fee: 80, prize: 480, par: 56, lvl: 5, ribbon: 'Stadt' },
    { n: 'Landes­meisterschaft', fee: 300, prize: 1500, par: 69, lvl: 9, ribbon: 'National' },
    { n: 'Weltgala der Katzen', fee: 1200, prize: 4800, par: 81, lvl: 14, ribbon: 'Welt' },
  ];

  /* ---------- names ---------- */
  G.NAMES = {
    f: 'Lulu Bella Cleo Nala Willow Hazel Olive Poppy Daisy Ruby Pearl Mochi Biscuit Maple Clementine Juniper Pippa Saffron Marigold Peaches Truffle Fig Plum Dahlia Ivy Coco Freya Zelda Opal Honey Sesame Tilly Waffles Noodle Matcha Suki Yuki Hana Miso Lotus Ember Aurora Blossom Bonbon Duchess Dolly Fern Ginger Jasmine Kiki Lily Minnie Nutmeg Pixie Queenie Rosie Sable Tansy Violet Winnie'.split(' '),
    m: 'Milo Oliver Leo Simba Felix Oscar Jasper Tiger Gus Otis Archie Finn Loki Ziggy Pickle Toast Bagel Taco Mango Ravioli Pepper Basil Ollie Rusty Smokey Shadow Bandit Boots Ozzie Percy Winston Chester Hugo Bruno Moose Bear Panko Udon Tofu Soba Kenji Koji Romeo Dexter Figaro Hobbes Dusty Rocky Teddy Nacho Pretzel Pumpkin Rolo Sherlock Truman Walnut Yeti Zorro Cosmo Comet Atlas'.split(' '),
  };
  G.PEOPLE = 'Frau Alder,Tomas,Familie Okafor,Priya,Herr Lindqvist,Omi Joan,Bäcker Remy,Kapitänin Isla,Dr. Moreau,Yusuf,Die Tanaka-Zwillinge,Tante Bea,Sergeant Poole,Mina,Professor Quill,Lola,Bauer Dell,Familie Kowalski,Nadia,Der alte Pete,Geigerin Ana,Bürgermeister Finch,Kofi,Fräulein Pemberton,Leo der Briefträger,Zara,Familie Castillo,Ingrid,Chefkoch Paolo,Wren'.split(',');

  /* unlocks are spread out: the first four levels stay quick, later ones have room to breathe */
  G.UPL = l => l <= 4 || l > 90 ? l : Math.round(4 + (l - 4) * 1.6);
  for (const L of [G.BREEDS, G.ROOMS, G.ITEMS, G.SUPPLIES, G.SHOWS]) for (const x of L) if (!x.at) x.lvl = G.UPL(x.lvl);
  /* the first levels opened 15, 18 and 11 pieces at once, then 4 and 2: now it is about ten on each level from 2 to 9 */
  for (const [l, t] of [[3, 'igloo table'], [4, 'arm mobile mirror'], [5, 'hammock bean shelf keys'], [6, 'sofa bunk clock cloud'], [7, 'pit gram tv'], [8, 'vac pen2 tree2']]) for (const k of t.split(' ')) G.I[k].lvl = l;
  for (const x of G.SUPPLIES) if (x.at) x.lvl = x.at; G.TREATS = G.SUPPLIES.filter(x => x.ic);
  G.ROOM_UP_LVL = G.ROOM_UP_LVL.map(G.UPL);
  G.MAX_LITTERS = 6; G.REST = 2.2; G.RESTED = 4; // days between litters: the least, and until she is fully rested
}

;(() => {
  /* ---------- German: numbers, counted words, coat and breed names ---------- */
  const G = globalThis.G; G.lang = 'de'; G.loc = 'de-DE'; { const NM = {"Frau Alder":"Mrs. Alder","Familie Okafor":"The Okafor family","Herr Lindqvist":"Mr. Lindqvist","Omi Joan":"Granny Joan","Bäcker Remy":"Baker Remy","Kapitänin Isla":"Captain Isla","Die Tanaka-Zwillinge":"The Tanaka twins","Tante Bea":"Aunt Bea","Bauer Dell":"Farmer Dell","Familie Kowalski":"The Kowalski family","Der alte Pete":"Old Pete","Geigerin Ana":"Violinist Ana","Bürgermeister Finch":"Mayor Finch","Fräulein Pemberton":"Miss Pemberton","Leo der Briefträger":"Leo the postman","Familie Castillo":"The Castillo family","Chefkoch Paolo":"Chef Paolo","Herr Pennywhistle":"Mr. Pennywhistle","Herr Tuck":"Mr. Tuck","Hazel vom Tierheim":"Hazel from the shelter","Marigold vom Sonnenhof":"Marigold from Sunny Farm","Kind der Familie Okafor":"Small Okafor","Kind der Familie Kowalski":"Small Kowalski","Kind der Familie Castillo":"Small Castillo"}; G.en9 = n => NM[n] || n; } /* nouns keep their capital, describing words do not */
  const ADJ = /^(Neugeboren|Erwachsen|Verspielt|Faul|Verschmust|Schüchtern|Verfressen|Neugierig|Elegant|Gesprächig|Gelassen|Orange|Schwarze?|Rote?|Blaue?|Weiße|Creme|Rehbraun|Reinweiß|Vergoldet|Blaugraue|Getigerte|Getupfte|Blauäugige|Kurzbeinige|Abgemagert|Schlank|Ideal|Pummelig|Übergewichtig|Stark|Leichte|Goldene[ns]?|Königliche|Kleine[rs]?|Runde|Warme[r]?|Magere)(?=[ ,.]|$)/;
  G.low = s => ADJ.test(s) ? s[0].toLowerCase() + s.slice(1) : s; G.BEN = {"dsh":"Street Cat","dlh":"Street Longhair","ash":"American Shorthair","bsh":"British Shorthair","sia":"Siamese","bur":"Burmese","aby":"Abyssinian","jbt":"Japanese Bobtail","rus":"Russian Blue","per":"Persian","rex":"Devon Rex","van":"Turkish Van","nfc":"Norwegian Forest Cat","bir":"Birman","cur":"American Curl","fol":"Scottish Fold","rag":"Ragdoll","mun":"Munchkin","mau":"Egyptian Mau","mco":"Maine Coon","sph":"Sphynx","ben":"Bengal","sav":"Savannah","kor":"Korat","lap":"LaPerm","mnx":"Manx","crx":"Cornish Rex","ang":"Turkish Angora","chx":"Chartreux","sib":"Siberian","sga":"Singapura","slk":"Selkirk Rex","pxb":"Pixie-bob","cha":"Chausie","kmn":"Khao Manee","eur":"European Shorthair","tha":"Thai","bra":"Brazilian Shorthair","aeg":"Aegean","arm":"Arabian Mau","cyp":"Aphrodite","wir":"American Wirehair","dli":"Dragon Li","kur":"Kurilian Bobtail","grx":"German Rex","abo":"American Bobtail","don":"Donskoy","mek":"Mekong Bobtail","kar":"Karelian Bobtail","sok":"Sokoke","raa":"Raas","kan":"Kanaani","kja":"Konja","sup":"Suphalak","toy":"Toybob","exo":"Exotic Shorthair","him":"Himalayan","oci":"Ocicat","bml":"Burmilla","ton":"Tonkinese","tgr":"Toyger","min":"Minuet","klt":"Scottish Kilt","bam":"Bambino","lyk":"Lykoi","chi":"Cheetoh","dwf":"Dwelf","hav":"Havana Brown","yrk":"York Chocolate","sno":"Snowshoe","ori":"Oriental Shorthair","bal":"Balinese","som":"Somali","neb":"Nebelung","bom":"Bombay","mst":"Australian Mist","rgm":"RagaMuffin","blh":"British Longhair","fdx":"Foldex","srg":"Serengeti","ptb":"Peterbald","elf":"Elf Cat","lev":"Ukrainian Levkoy","kin":"Kinkalow","sko":"Skookum","lam":"Lambkin","hil":"Highlander","gen":"Genetta","cym":"Cymric","olh":"Oriental Longhair","nev":"Neva Masquerade","asn":"Asian","tif":"Tiffanie","cps":"Colourpoint Shorthair","jav":"Javanese","csp":"California Spangled","msk":"Minskin","rwh":"Russian White","fwh":"Foreign White","tsm":"Tasman Manx"};
  G.dec = (v, n = 1) => v.toFixed(n).replace('.', ',');
  const PL = { family: ['Familie', 'Familien'], kitten: ['Kätzchen', 'Kätzchen'], parcel: ['Paket', 'Pakete'], 'paw print': ['Pfötchen', 'Pfötchen'], 'more paw print': ['weiteres Pfötchen', 'weitere Pfötchen'], herb: ['Kraut', 'Kräuter'], treat: ['Leckerli', 'Leckerli'], star: ['Stern', 'Sterne'], cat: ['Katze', 'Katzen'], hour: ['Stunde', 'Stunden'], day: ['Tag', 'Tage'], wish: ['Wunsch', 'Wünsche'], adventure: ['Abenteuer', 'Abenteuer'], 'new home': ['neues Zuhause', 'neue Zuhause'] };
  G.pl = (n, w) => `${n} ${PL[w] ? PL[w][n === 1 ? 0 : 1] : w}`;
  const TX = { young: 'jung', orange: 'orange', black: 'schwarz', 'blue-grey': 'blaugrau', white: 'weiß', 'tortoiseshell or calico': 'Schildpatt oder Calico', 'Schildpatt oder Calico': 'Schildpatt oder Calico', tabby: 'getigert', 'colour-pointed': 'mit Points', 'long-haired': 'langhaarig', spotted: 'getupft', 'blue-eyed': 'blauäugig', 'short-legged': 'kurzbeinig', 'fold-eared': 'mit Faltohren', Games: 'Spiele', 'Stud fees': 'Deckgebühren', Kittens: 'Kätzchen', Friends: 'Freunde', 'Found in the lane': 'Gefunden in der Bero Lane', Care: 'Pflege', Post: 'Post', 'Honesty jar': 'Vertrauenskasse', Wishes: 'Wünsche', Finds: 'Funde', Adventures: 'Abenteuer', Album: 'Album', Tools: 'Geräte', School: 'Katzenschule', Prizes: 'Preise', Clothes: 'Kleidung', 'Bero Lane': 'Bero Lane', Furniture: 'Möbel', Home: 'Zuhause', 'Found by the robot': 'Funde des Roboters', 'Cat power': 'Katzenkraft', Vet: 'Tierarzt', Errands: 'Besorgungen', Breeding: 'Zucht', Market: 'Markt', 'Cats bought': 'Gekaufte Katzen', Deposits: 'Anzahlungen', 'Cats sold': 'Verkaufte Katzen', Goals: 'Ziele', Food: 'Futter', Tidying: 'Aufräumen', Repairs: 'Reparaturen', Felt: 'Filz', 'Cat gifts': 'Geschenke der Katzen', 'Cafe tips': 'Trinkgeld im Café', Supplies: 'Vorräte', Shows: 'Shows', Rooms: 'Räume', Events: 'Ereignisse', Decorating: 'Einrichten', Doorstep: 'Vor der Tür', Mice: 'Mäuse', Searches: 'Suchen', Bills: 'Rechnungen', Other: 'Sonstiges' };
  G.tx = s => TX[s] || s;
  /* "Black mackerel tabby and white" -> "Schwarz getigert mit Weiß" */
  const COL = { Black: 'Schwarz', Blue: 'Blau', Chocolate: 'Chocolate', Lilac: 'Lilac', Cinnamon: 'Zimt', Fawn: 'Rehbraun', Red: 'Rot', Cream: 'Creme', 'Blue-cream': 'Blau-Creme', Sable: 'Zobel', Silver: 'Silber', Amber: 'Bernstein', 'Light amber': 'Heller Bernstein', Caramel: 'Karamell', Apricot: 'Apricot' };
  const PATS = { 'mackerel tabby': 'getigert', 'classic tabby': 'gestromt', 'spotted tabby': 'getupft', rosetted: 'mit Rosetten', 'ticked tabby': 'mit Ticking' }, MY = { Stardust: 'Sternenstaub', Sakura: 'Sakura', Frostfire: 'Frostfeuer', Ember: 'Glut', Gilded: 'Vergoldet', Moonlit: 'Mondschein' }, memo = {};
  G.coatText = k => memo[k] || (memo[k] = coat(k));
  const TINT = { snow: 'Schnee', gold: 'Gold', mist: 'Nebel', night: 'Nacht', cocoa: 'Kakao', rose: 'Rose' };
  const coat = k => {
    { const q = typeof k === 'string' && k.match(/^(.+), (snow|gold|mist|night|cocoa|rose)$/); if (q) return q[1] + ', ' + TINT[q[2]]; }
    if (typeof k !== 'string') return k; if (k === 'Solid white') return 'Reinweiß'; let t = k, end = '';
    if (/ and white$/.test(t)) { t = t.slice(0, -10); end = 'mit Weiß'; } else if (/, white gloves$/.test(t)) { t = t.slice(0, -14); end = ', weiße Handschuhe'; } else if (/ van$/.test(t)) { t = t.slice(0, -4); end = 'Van'; }
    let rn = ''; if (/ roan$/.test(t)) { rn = ', stichelhaarig'; t = t.slice(0, -5); }
    const fin = s0 => { const s = s0 + rn; return end ? s + (end[0] === ',' ? end : ' ' + (/ mit /.test(s) && end === 'mit Weiß' ? 'und Weiß' : end)) : s; };
    if (/^Chimera, /.test(t)) return fin('Chimäre, ' + t.slice(9).split(' and ').map(x => (COL[x[0].toUpperCase() + x.slice(1)] || x).toLowerCase()).join(' und ')); if (/^Shaded /.test(t)) return fin((/silver/.test(t) ? 'Silber' : 'Cameo') + ' schattiert'); if (/^Chinchilla /.test(t)) return fin('Chinchilla ' + (/silver/.test(t) ? 'Silber' : 'Cameo'));
    if (/salmiak$/i.test(t)) return fin('Salmiak' + (t.length > 7 ? ' in ' + (COL[t.slice(0, -8)] || t.slice(0, -8)) : ''));
    if (MY[t]) return fin(MY[t]); if (t === 'Tortie point') return fin('Tortie Point'); if (/calico$/i.test(t)) return fin(/^Dilute/.test(t) ? 'Helles Calico' : 'Calico');
    if (/ point$/.test(t)) return fin(t.replace(/ lynx point$/, ' Tabby Point').replace(/ point$/, ' Point'));
    let m = t.match(/^(?:(.+) )?(torbie|tortoiseshell)$/i); if (m) return fin((m[2].toLowerCase() === 'torbie' ? 'Schildpatt-Tabby' : 'Schildpatt') + (m[1] ? ' in ' + (COL[m[1]] || m[1]) : ''));
    let pat = ''; for (const p in PATS) if (t.endsWith(' ' + p)) { pat = PATS[p]; t = t.slice(0, -p.length - 1); } if (/ smoke$/.test(t)) { pat = 'Smoke'; t = t.slice(0, -6); } let mk = ''; if (/ mink$/.test(t)) { mk = ' Mink'; t = t.slice(0, -5); }
    let sp = []; for (const [w, g] of [['Charcoal', 'Charcoal'], ['Golden', 'Gold'], ['Silver', 'Silber']]) if (t === w && w !== 'Silver') { sp.push(g); t = ''; } else if (t.startsWith(w + ' ')) { sp.push(g); t = t.slice(w.length + 1); }
    if (t && !(t in COL)) return k;
    return fin([t && COL[t], ...sp.reverse()].filter(Boolean).join('-') + mk + (pat ? ' ' + pat : ''));
  };
  G.breedText = k => { if (typeof k !== 'string') return k; if (memo['b' + k]) return memo['b' + k]; const N = {}; for (const id in G.BEN) N[G.BEN[id]] = G.B[id].name; return memo['b' + k] = k === 'Street Cat mix' ? 'Straßenkatzen-Mix' : k === 'Designer mix' ? 'Designer-Mix' : N[k] || (/ mix$/.test(k) && N[k.slice(0, -4)] ? `${N[k.slice(0, -4)]}-Mix` : k.split(' × ').map(x => N[x] || x).join(' × ')); };
})();
