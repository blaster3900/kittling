/* The doorstep: cats from the neighbourhood who only come while nobody is watching. What waits on the step decides who comes.
   And the kittens: an expecting cat waits for you, so that a litter is what you come home to. No graphics in here. */
{
  const { rnd, ri, pick, clamp, wpick } = G.util, S = () => G.S(), F = () => G.lf(), HR = 36e5, L = G.life;

  /* what can stand on the step, and what can be in the bowl */
  G.STEPT = [
    { id: 'box', n: 'Pappkarton', i: 'box9', d: 'Passt jeder Katze, sagt jede Katze.' }, { id: 'cush', n: 'Kissen', i: 'cush9', d: 'Für Gäste mit Ansprüchen.' },
    { id: 'wool', n: 'Wollkorb', i: 'wool9', cost: 8, d: 'Für Denker und Stricker.' }, { id: 'pot', n: 'Warmer Blumentopf', i: 'pot9', cost: 10, d: 'Für Kleine, Schüchterne, Getupfte.' },
    { id: 'crate', n: 'Fischkiste', i: 'crate9', cost: 14, d: 'Riecht nach Hafen.' }, { id: 'lamp', n: 'Kleine Laterne', i: 'lamp9', cost: 18, d: 'Für die, die spät kommen.' },
    { id: 'brol', n: 'Schirm', i: 'brol9', cost: 22, d: 'Für Reisende bei jedem Wetter.' }, { id: 'chair', n: 'Beros alter Stuhl', i: 'chair9', cost: 40, lvl: 9, d: 'Er knarrt, als wäre gerade jemand aufgestanden.' },
  ];
  G.STEPB = [{ id: 'kib', n: 'Trockenfutter', i: 'kib9', d: 'Kostet nichts' }, { id: 'fish', n: 'Fischhäppchen', i: 'fish9', k: 'treat', c: 2, d: '2 Leckerli' }, { id: 'broth', n: 'Warme Brühe', i: 'broth9', k: 'herb', c: 1, d: '1 Kraut' }];
  G.STEPI = Object.fromEntries(G.STEPT.map(x => [x.id, x]));

  /* r: 1 comes easily, 2 is choosy, 3 only comes for the right thing. w: part of the day. sea: only while the lane celebrates */
  const V = (id, n, breed, sex, r, t, b, g, o, l, m) => ({ id, n, breed, sex, r, t, b, g, w: '', ...o, l, m });
  G.VIS = [
    V('biscuit', 'Käpt’n Keks', 'dsh', 'm', 1, 'box', 'kib', { O: ['O', 'Y'], D: ['D', 'D'], S: ['S', 's'], T: ['Mc', 'mc'] }, {}, ['Inspizierte die Kiste, setzte sich hinein und erklärte sie für seine.', 'Er sagt, das ist von einem Schlachtschiff. Darauf steht: Hafencafé.', 'Neuerdings lässt er seinen Hut hier. Er hat gar keinen Hut. Aber es ist ernst gemeint.'], ['anchor', 'Eine verbogene Ankernadel']),
    V('socks', 'Söckchen', 'dsh', 'm', 1, 'cush', 'kib', { O: ['o', 'Y'], B: ['B', 'B'], D: ['D', 'D'], A: ['a', 'a'], S: ['S', 's'] }, {}, ['Vier weiße Socken, alle verschieden lang.', 'Er passt niemandem. Darüber freut er sich sehr.', 'Er wartet jetzt direkt an der Tür, falls sie von selbst aufgeht.'], ['mitten', 'Ein sehr kleiner Fäustling']),
    V('wednesday', 'Mittwoch', 'dsh', 'f', 1, 'box', 'fish', { O: ['o', 'o'], B: ['B', 'B'], D: ['D', 'D'], A: ['a', 'a'], S: ['s', 's'] }, {}, ['Es war ein Dienstag. Das störte sie nicht.', 'Darauf steht „Dienstag“. Sie hat es durchgestrichen.', 'Sie kommt jetzt an allen Tagen, außer mittwochs.'], ['paper', 'Ein Kalenderblatt']),
    V('marmalade', 'Marmeladen-Jones', 'dsh', 'm', 1, 'pot', 'kib', { O: ['O', 'Y'], D: ['D', 'D'], S: ['s', 's'], T: ['mc', 'mc'] }, { w: 'day' }, ['Roch nach Toast. Niemand weiß, warum.', 'Es klebt noch etwas Marmelade daran. Wie immer.', 'Er hält dir die sonnige Hälfte der Stufe frei.'], ['spoon', 'Ein klebriger Löffel']),
    V('tilda', 'Tilda Twostep', 'dsh', 'f', 1, 'cush', 'broth', { O: ['O', 'o'], D: ['D', 'D'], S: ['s', 's'], A: ['a', 'a'] }, {}, ['Kam, ging, kam wieder und tat, als wäre es das erste Mal.', 'Sie hat es bei einem Tanz gewonnen. Der Tanz war in einer Scheune. Sie war allein.', 'Sie hat deiner Fußmatte zwei Schritte beigebracht.'], ['ribbon', 'Ein tanzendes Band']),
    V('noodle', 'Nudel', 'sia', 'm', 1, 'box', 'broth', {}, {}, ['Lang, dünn und voller Meinungen.', 'Einfache Fahrt, nirgendwohin. Er hat sie als Versprechen aufgehoben.', 'Er erzählt dir jetzt von seinem Tag. Vom ganzen.'], ['ticket', 'Eine Busfahrkarte, nur Hinfahrt']),
    V('gustav', 'Gustav der Runde', 'exo', 'm', 1, 'cush', 'fish', {}, {}, ['Das Kissen hat jetzt eine neue Form.', 'Ohne den geht er nie essen.', 'Er lässt dir den letzten Bissen übrig. Das gab es noch nie.'], ['cup', 'Ein Dessertbecher, sauber ausgeleckt']),
    V('twig', 'Zweiglein', 'mun', 'm', 1, 'pot', 'kib', {}, {}, ['Die Stufe war zu hoch, also nahm er Anlauf. Zweimal.', 'Er hat ihn durch drei Gärten getragen. Der Stock ist länger als er.', 'Er schafft die Stufe jetzt in einem Satz. Du sollst zusehen.'], ['stick', 'Ein sehr guter Stock']),
    V('fisher', 'Der alte Fischer', 'dsh', 'm', 1, 'crate', 'fish', { O: ['o', 'Y'], B: ['B', 'B'], D: ['D', 'D'], A: ['A', 'A'], T: ['mc', 'mc'], S: ['S', 'S'] }, { w: 'dawn' }, ['Saß mit Blick aufs Meer, das elf Kilometer entfernt ist.', 'Er hat ihn selbst geschnitzt, mit einem Zahn.', 'Er sagt, du hättest dich auf See ganz gut gemacht.'], ['fishb', 'Ein Holzfisch']),
    V('pip', 'Pip', 'sga', 'f', 1, 'wool', 'kib', {}, {}, ['So klein, dass der Napf besorgt aussah.', 'Das Gesicht hat jemand mit sehr kleinen Pfoten gemalt.', 'Sie schläft jetzt in deinem Schuh. Es ist immer noch dein Schuh, sagt sie.'], ['acorn', 'Eine Eichel mit Gesicht']),
    V('gingertea', 'Ingwertee', 'dlh', 'f', 1, 'cush', 'broth', { O: ['O', 'O'], D: ['D', 'D'], S: ['s', 's'] }, { w: 'dawn' }, ['Kam mit dem ersten Licht und dampfte leise.', 'Sie hat sie für jemanden aufgehoben, der früh aufsteht.', 'Sie rückt zur Seite, wenn du dich setzt. Eine höhere Ehre gibt es nicht.'], ['leaf', 'Drei trockene Blätter in einem Papierchen']),
    V('stub', 'Stummel', 'mnx', 'm', 1, 'crate', 'kib', {}, {}, ['Kein Schwanz, keine Klagen.', 'Jahrelang hat er die andere Hälfte gesucht. Dann vergaß er, wovon.', 'Er wedelt mit dem, was er hat.'], ['rope', 'Ein halbes Seil']),

    V('zaza', 'Madame Zaza', 'per', 'f', 2, 'cush', 'fish', { W: ['W', 'w'] }, { w: 'eve' }, ['Wollte sich erst setzen, als das Kissen umgedreht war.', 'Den anderen hat sie 1974 verloren, sagt sie. Sie ist vier.', 'Sie hat gefragt, wann es Frühstück gibt. Es ging nicht um heute.'], ['pearl', 'Ein Perlenohrring']),
    V('crumb', 'Professor Krümel', 'bsh', 'm', 2, 'wool', 'broth', { D: ['d', 'd'], A: ['a', 'a'], O: ['o', 'Y'] }, {}, ['Las das Etikett der Wolle zweimal und schlief dann darauf.', 'Es ist die linke Hälfte. Er liest nur linke Seiten.', 'Er hat die Rechtschreibung auf deinem Türschild verbessert.'], ['lens', 'Eine halbe Brille']),
    V('midnight', 'Mister Mitternacht', 'bom', 'm', 2, 'lamp', 'fish', {}, { w: 'night' }, ['Zwei gelbe Augen. Der Rest von ihm kam später.', 'Er hat ihn auf einem Dach gefunden. Er glänzte, also brachte er ihn herunter.', 'Er bringt dich nachts nach Hause. Du bist schon zu Hause. Er ist gründlich.'], ['moon', 'Ein Knopf wie ein Mond']),
    V('boris', 'Boris vom Hafen', 'mco', 'm', 2, 'crate', 'fish', { A: ['A', 'A'], O: ['o', 'Y'], D: ['D', 'D'] }, {}, ['Musste zweimal gehen, bis er ganz da war.', 'Niemand bekommt ihn auf. Er hat ihn aus Versehen geknotet.', 'Die Stufe ist zu klein für ihn. Er sagt, sie ist genau richtig.'], ['mast', 'Die Flagge eines sehr kleinen Schiffs']),
    V('duchess', 'Die Herzogin von Dell', 'rag', 'f', 2, 'chair', 'fish', {}, { w: 'eve' }, ['Betrachtete das Haus, wie man ein Kleid betrachtet.', 'Die Kiste ist abgeschlossen. Der Schlüssel liegt darin.', 'Sie erzählt allen, das hier sei ihr Sommerhaus.'], ['key', 'Ein Schlüssel ohne Schloss']),
    V('button', 'Knopf', 'fol', 'f', 2, 'wool', 'kib', {}, {}, ['Lauschte dir durch die Tür, mit gefalteten Ohren.', 'Er stammt von einem Mantel, den jemand lange geliebt hat.', 'Sie bringt dir Knöpfe. Du hast keine Ahnung, woher sie kommen. Sieh mal an deinem Mantel nach.'], ['button', 'Ein Mantelknopf']),
    V('ash', 'Asche', 'rus', 'm', 2, 'pot', 'broth', {}, { w: 'night' }, ['Hinterließ einen Pfotenabdruck, genau in der Mitte.', 'Er legte ihn hin, trat zurück und sah dich an, bis du ihn gesehen hattest.', 'Er saß mit dem Rücken zu dir. Das heißt, er vertraut dir.'], ['pebble', 'Ein glatter grauer Stein']),
    V('maestro', 'Maestro', 'sib', 'm', 2, 'lamp', 'broth', { S: ['S', 's'], A: ['a', 'a'], O: ['o', 'Y'], D: ['D', 'D'] }, { w: 'eve' }, ['Saß sehr gerade und wartete auf Applaus.', 'Sie hat keinen Klöppel. Er sagt, die Stille ist das Beste daran.', 'Er dirigiert die Vögel von deinem Zaun aus. Sie werden besser.'], ['bell', 'Eine Glocke, die nicht läutet']),
    V('compass', 'Kompass', 'aby', 'm', 2, 'brol', 'kib', {}, {}, ['Kam von Westen, schüttelte sich zweimal und ging nach Norden.', 'Er zeigt immer zu einer Küche.', 'Er zeigt jetzt hierher. Das wurde dreimal überprüft.'], ['compass', 'Ein Taschenkompass']),
    V('puddle', 'Frau Pfütze', 'nfc', 'f', 2, 'brol', 'fish', {}, {}, ['Brachte den Regen mit und ließ ihn auf deiner Matte.', 'Von einem sehr guten Schauer im April, sagt sie.', 'Sie putzt sich jetzt die Pfoten ab. Eine davon.'], ['jar', 'Ein Glas Regen']),
    V('curly', 'Lockenwickler', 'rex', 'm', 2, 'wool', 'fish', {}, {}, ['Verschwand in der Wolle und wurde eine Stunde lang nicht gefunden.', 'Daraus könnte man eine halbe Socke stricken. Er hätte die Socke gern.', 'Er sieht aus wie selbst gestrickt. Er weiß das.'], ['mthread', 'Ein sehr lockiger Faden']),
    V('shelly', 'Muschel', 'cur', 'f', 2, 'crate', 'broth', {}, {}, ['Ihre Ohren lauschten nach etwas hinter ihr.', 'Man hört darin das Meer und jemanden, der zum Essen ruft.', 'Sie hört dir zu, auch wenn du nichts sagst.'], ['shell', 'Eine Muschel mit dem Meer darin']),
    V('dots', 'Pünktchen', 'mau', 'f', 2, 'box', 'fish', {}, { w: 'day' }, ['Zählte ihre Tupfen. Dann zählte sie deine.', 'Ein Punkt fehlt. Sie sagt, er ist hier heruntergefallen.', 'Du durftest sie zählen. Siebenundvierzig. Sag es niemandem.'], ['part', 'Ein Dominostein, fünf und zwei']),
    V('ferry', 'Fahrkartenkontrolleur Paul', 'van', 'm', 2, 'brol', 'broth', {}, { w: 'day' }, ['Sah sich alle Pfoten an und nickte.', 'Er gilt auf allen Türschwellen, erste Klasse.', 'Er sagt, du brauchst keine Fahrkarte mehr.'], ['stamp', 'Ein amtlicher Stempel']),

    V('rosetta', 'Rosetta', 'ben', 'f', 3, 'pot', 'fish', { T: ['Ro', 'Ro'] }, { w: 'dawn' }, ['Etwas Getupftes hatte das Haus von der Hecke aus beobachtet.', 'Sie wächst nirgendwo in der Nähe. Sie ist noch grün.', 'Sie schläft auf deiner Stufe mit beiden Augen zu. In der Hecke tat sie das nie.'], ['lily', 'Eine Blume von weit her']),
    V('reginald', 'Sir Reginald Kahl', 'sph', 'm', 3, 'lamp', 'broth', {}, { w: 'night' }, ['Saß so nah an der Laterne, wie eine Katze kann, ohne selbst eine zu werden.', 'Er hatte sie auf. Im Winter hätte er sie gern zurück.', 'Er hat gefragt, ob dein Bett noch frei ist.'], ['hat', 'Eine gestrickte Mütze']),
    V('savanna', 'Kito', 'sav', 'm', 3, 'brol', 'fish', {}, { w: 'eve' }, ['In der Nachbarschaft sprach man von einem Leoparden. Der bedankte sich für den Fisch.', 'Sie ist so lang wie dein Arm. Von welchem Vogel, hat er nicht gesagt.', 'Er springt nur über deinen Zaun, um wieder zurückzuspringen.'], ['feather', 'Eine lange gestreifte Feder']),
    V('odette', 'Odette', 'kmn', 'f', 3, 'cush', 'broth', {}, { w: 'dawn' }, ['Ein Auge sah dich an. Das andere sah das Gestern an.', 'Darauf ist eine Straße mit acht Lichtern. Es ist diese hier.', 'Sie sieht dich jetzt mit beiden Augen an.'], ['lamp9', 'Eine winzige bemalte Lampe']),
    V('ember', 'Glut', 'dsh', 'm', 3, 'lamp', 'fish', { X: ['em', 'x'], A: ['a', 'a'], W: ['w', 'w'], S: ['s', 's'] }, { w: 'night', lvl: 8 }, ['Die Stufe war am Morgen noch warm.', 'Er brennt nicht. Er erinnert sich nur.', 'Deine Laterne geht von allein an, wenn er kommt.'], ['flame', 'Ein kalter Funke']),
    V('cosma', 'Cosma', 'dlh', 'f', 3, 'chair', 'fish', { X: ['gx', 'x'], W: ['w', 'w'], S: ['s', 's'] }, { w: 'night', lvl: 12 }, ['Einen Moment lang waren Sterne auf der Türschwelle. Unter dem Dach.', 'Du siehst es nur, wenn du nicht hinsiehst.', 'Sie rollte sich auf dem Stuhl ein, und am Himmel über dem Haus fehlte ein Stück.'], ['star', 'Ein Stück Nachthimmel']),
    V('silver', 'Jemand Silbernes', 'ang', 'f', 3, 'chair', 'broth', { X: ['mo', 'x'], W: ['w', 'w'], S: ['s', 's'] }, { lvl: 14, hid: 1 }, ['Niemand hat gesehen, wer es war. Auf dem Stuhl lag ein langes silbernes Haar.', 'Es ist ein roter Faden. Joan wurde ganz still, als sie ihn sah.', 'Der Stuhl ist jetzt jeden Morgen warm. Lass das Licht an.'], ['wool9', 'Ein Stück rote Wolle']),

    V('flake', 'Flocke', 'ang', 'f', 1, 'lamp', 'broth', { W: ['W', 'w'], X: ['x', 'x'] }, { sea: 'winter' }, ['Fiel langsam vom Himmel. Landete auf den Füßen.', 'Sie ist nicht geschmolzen. Das hat sie auch nicht vor.', 'Im Frühling geht sie und sagt, du wärst gegangen.'], ['snowfl', 'Eine Schneeflocke, die bleibt']),
    V('valentin', 'Valentin', 'him', 'm', 1, 'cush', 'fish', {}, { sea: 'love' }, ['Brachte eine Karte mit, wurde schüchtern und setzte sich darauf.', 'Darauf steht „An alle, die es angeht“. Es geht dich an.', 'Er hat noch eine geschrieben. Diesmal steht dein Name darauf.'], ['heartf', 'Eine zerknitterte Karte']),
    V('tulip', 'Tulpe', 'dsh', 'f', 1, 'pot', 'kib', { O: ['O', 'o'], S: ['S', 'S'], D: ['D', 'D'] }, { sea: 'spring' }, ['Kam über Nacht hervor, gleich neben dem Blumentopf.', 'Sie sagt: einpflanzen und warten. Sie hat daneben gewartet.', 'Sie dreht den Kopf mit der Sonne und mit dir.'], ['seed', 'Ein Samenkorn in einer Streichholzschachtel']),
    V('sunny', 'Sonny Deck', 'jbt', 'm', 1, 'brol', 'fish', { O: ['O', 'Y'], S: ['S', 's'] }, { sea: 'summer' }, ['Wollte den Schirm und etwas mit Eis.', 'Von einem Strand, an dem Katzen eigene Handtücher haben.', 'Er hat sein Handtuch auf deine Stufe gelegt. Das gilt so viel wie ein Vertrag.'], ['sunfl', 'Eine Sonnenblume aus Papier']),
    V('ninth', 'Ihr neuntes Leben', 'kmn', 'f', 1, 'box', 'fish', {}, { sea: 'catday' }, ['Sie hat Geburtstag. Sie hat immer Geburtstag.', 'Davon hat sie noch acht, alle leicht gebraucht.', 'Dieses hier möchte sie bei dir verbringen.'], ['crystal', 'Ein leicht gebrauchtes Leben']),
    V('jack', 'Jack von den Laternen', 'bom', 'm', 1, 'lamp', 'kib', {}, { sea: 'pumpkin' }, ['Der Kürbis blinzelte. Dann hatte er einen Schwanz.', 'Er leuchtet im Dunkeln und schmeckt nach nichts. Du musstest ja fragen.', 'Er sagt „buh“, ganz leise, damit niemand erschrickt.'], ['mush', 'Ein Pilz, der leuchtet']),
  ];
  G.VI = Object.fromEntries(G.VIS.map(v => [v.id, v]));

  /* every visitor always looks the same: the cat is grown from its own name */
  const mb = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  G.seeded = (seed, f) => { const id = G.nextId(), r0 = G.rnd; const r = mb(typeof seed === 'string' ? hash(seed) : seed); G.setRng(r); try { return f(r); } finally { G.setRng(Math.random); G.setNextId(id); } };
  const VC = {}; G.visCat = id => { const v = G.VI[id]; return VC[id] || (VC[id] = G.seeded('kt:' + id, () => { const c = G.founder(v.breed, v.sex, 0, 24); c.id = 'v:' + id; c.name = v.n; Object.assign(c.g, v.g); c.odd = id === 'odette' || id === 'ninth'; c.q = [0, .66, .78, .9][v.r]; c.w = id === 'gustav' ? 1.32 : id === 'pip' ? .85 : 1; G.coats.plain(c); return c; })); };

  /* ---------- state ---------- */
  const fresh = () => ({ t: 'box', b: 'kib', own: { box: 1, cush: 1 }, v: {}, last: [], sit: '', at: 0, n: 0, nw: [] });
  const Q = () => { const f = F(); return f.vis || (f.vis = fresh()); }; G.vis = Q;
  G.visN = () => Object.keys(Q().v).length; G.visOf = id => Q().v[id] || null; G.VTRUST = 6; G.VMEM = 3;
  /* trust: every visit counts, and saying hello in person counts half a visit more */
  G.trust = o => o ? o.n + (o.h || 0) * .5 : 0; const mem = (id, g) => { const o = Q().v[id]; if (o.m || G.trust(o) < G.VMEM) return false; o.m = 1; G.paws(5); g.push(['mem', id]); return true; };
  G.setStep = (k, id) => {
    const q = Q(); if (k === 'b') { q.b = id; G.emit('step'); return true; } const x = G.STEPI[id]; if (!x) return false;
    if (!q.own[id]) { if (x.lvl && S().lvl < x.lvl) { G.toast(`Ab Level ${x.lvl}.`, 'info'); return false; } if (F().paws < x.cost) { G.toast(`Du brauchst ${x.cost} Pfötchen. Wünsche, Abenteuer und Gäste bringen welche.`, 'bad'); G.emit('sound', 'no'); return false; } G.paws(-x.cost); q.own[id] = 1; G.emit('sound', 'gift'); }
    q.t = id; G.emit('step'); return true;
  };
  const part = h => h < 5 || h >= 21 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'eve'; G.dayPart = part;
  /* how much a visitor would like to come: also used for the hints on the page */
  G.visW = (v, t, b, hr, now = G.clock()) => {
    const q = Q(), o = q.v[v.id], th = L.theme(now); if (v.lvl && S().lvl < v.lvl || v.sea && (!th || th.id !== v.sea) || v.id === 'silver' && S().cats.some(c => c.moon) || o && o.f) return 0;
    if (v.r === 3 && v.t !== t) return 0; if (v.w && hr !== undefined && v.w !== part(hr) && v.r > 1) return v.r === 3 ? .12 : .6;
    let w = [0, 5, 2.2, 2.6][v.r]; if (v.t === t) w *= v.r === 3 ? 1 : 3.2; if (v.b === b) w *= 1.9; if (v.sea) w *= 2.4; if (!o) w *= 1.5; else if (!o.m && G.trust(o) >= G.VMEM - 1 || o.m && G.trust(o) >= G.VTRUST - 1.5 && G.trust(o) < G.VTRUST) w *= 1.7; if (v.w && hr !== undefined && v.w !== part(hr)) w *= .4; return w;
  };
  /* while the player is away: up to three visits, the last one is still sitting there */
  G.visitWake = ms => {
    const q = Q(), h = ms / HR, now = G.clock(); if (h < .33) return []; const n = h < 3 ? 1 : h < 8 ? 2 : 3, bowl = G.STEPB.find(x => x.id === q.b) || G.STEPB[0]; let b = q.b, out = []; q.nw = [];
    if (bowl.k) { const have = bowl.k === 'herb' ? F().herb : S().bag[bowl.k] || 0; if (have < bowl.c) b = 'kib'; else if (bowl.k === 'herb') F().herb -= bowl.c; else S().bag[bowl.k] -= bowl.c; }
    const span = Math.min(ms, 20 * HR), used = new Set();
    for (let i = 0; i < n; i++) {
      const at = i === n - 1 ? now - Math.min(span * .4, rnd(8, 30) * 6e4) : now - span + span * (i + rnd(.15, .8)) / n, hr = new Date(at).getHours(), l = G.VIS.filter(v => !used.has(v.id)).map(v => [v, G.visW(v, q.t, b, hr, at) * (q.last.includes(v.id) ? .35 : 1)]).filter(x => x[1] > 0); if (!l.length) break;
      const v = wpick(l), o = q.v[v.id] || (q.v[v.id] = { n: 0, d: L.dayNo(at) }), first = !o.n; used.add(v.id); o.n++; o.l = L.dayNo(at); q.n++; const pw = first ? v.r + 2 : v.r > 2 ? 2 : 1, g = [['paws', pw]], u = G.rnd(); G.paws(pw);
      if (u < .22) { S().bag.treat = (S().bag.treat || 0) + 2; g.push(['treat', 2]); } else if (u < .36) { F().herb++; g.push(['herb', 1]); } else if (u < .55) { const c = Math.round((10 + S().lvl * 6) * v.r * rnd(.8, 1.3)); G.earn(c, 'Doorstep'); g.push(['coin', c]); }
      if (first) G.addXp(12 + S().lvl * 2 * v.r, 'Finds'); mem(v.id, g); out.push({ id: v.id, at, first, g });
    }
    q.last = out.map(x => x.id); q.nw = out; const z = out.at(-1); q.sit = z && !G.VI[z.id].hid ? z.id : ''; q.at = now; if (out.length) G.emit('visits', out); return out;
  };
  /* saying hello in person: once for each visit */
  G.visHello = () => { const q = Q(), id = q.sit; if (!id) return null; const x = q.nw.find(x => x.id === id); if (!x || x.hi) return null; x.hi = 1; const o = q.v[id], g = []; o.h = (o.h || 0) + 1; G.paws(1); mem(id, g); G.emit('step'); return { x, g }; };
  G.visGone = () => { Q().sit = ''; G.emit('step'); };
  /* after six visits a guest may be asked to stay */
  G.visAsk = id => {
    const v = G.VI[id], q = Q(), o = q.v[id]; if (!o || G.trust(o) < G.VTRUST || o.f || v.hid) return null; if (G.used() >= G.cap()) { G.toast('Kein Platz für eine weitere Katze.', 'bad'); G.emit('sound', 'no'); return null; }
    const c = G.founder(v.breed, v.sex, S().day, 24), m = G.visCat(id); Object.assign(c, { name: v.n, g: structuredClone(m.g), p: { ...m.p }, q: m.q, odd: m.odd, seed: [...m.seed], traits: [...m.traits], w: m.w, dna: 1, fav: true, fr: 30, vis: id }); G.coats.plain(c); c.born = G.bornAt(S().day, 24); o.f = 1; if (q.sit === id) q.sit = ''; G.addCat(c, 'Kam sechsmal an die Tür und blieb dann'); G.emit('sound', 'rare'); G.emit('step'); return c;
  };

  /* ---------- the kittens wait for you ---------- */
  G.WAIT = .33; // hours away before an expecting cat may wait
  G.litterWake = ms => {
    if (ms < G.WAIT * HR) return []; const s = S(), out = []; { const p = s.plan, f = p && G.cat(p.f), m = p && G.cat(p.m); if (p && !p.st) { s.plan = null; if (f && m && !G.pairErr(f, m) && !((G.meetErr(f, m) || {}).k === 'door')) { f.court = { with: m.id, dad: G.snapOf(m), o: { v: 0, d: 0, r: G.rested(f) ? 1 : 0 }, till: s.day + .5 }; m.court = { with: f.id, till: s.day + .5 }; } } } for (const c of s.cats) if (c.court && c.sex === 'f' && !c.away) G.conceive(c, 1); const l = s.cats.filter(c => c.preg && !c.away).sort((a, b) => a.preg.due - b.preg.due).slice(0, 3), u = 1 / G.DAY; // one real second in days
    l.forEach((c, i) => { const due = s.day + (24 + i * 70) * u; if (c.preg.due > due) { c.preg.due = due; c.preg.d = Math.min(c.preg.d, due - G.PREG_DAYS * .6); out.push(c); } }); return out;
  };
  const w0 = L.wake; L.wake = ms => {
    const lit = S().started ? G.litterWake(ms) : [], r = w0(ms); if (!r) return r; r.vis = G.isOpen('step') ? G.visitWake(ms) : []; r.lit = lit;
    if (lit.length) r.lines.unshift(['baby', lit.length === 1 ? `${lit[0].name} hat auf dich gewartet: Ihre Kätzchen sind unterwegs.` : `${lit.map(c => c.name).join(' und ')} haben auf dich gewartet: Kätzchen sind unterwegs.`]); { const long = r.lines.filter(x => x[0] === 'paw'); if (long[1] && (lit.length || r.vis.length)) r.lines = r.lines.filter(x => x !== long[1]); } return r;
  };
}
