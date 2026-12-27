/* Somebody comes for a cat, somebody brings a cat. The rules (paid, sold, moved in) are finished in sim.js before anything here starts:
   these are only the visits that show it, the goodbye, and the photos that come back later (the fridge door).
   G.callers.fetch(e)  a cat was sold: true when somebody will really come for it (then no ribbon box flies away)
   G.callers.bring(c)  a cat was bought: true when somebody brings it (then no crate appears)
   G.callers.often()   2 always, 1 only sometimes, 0 never: what the player chose for visitors at the door
   State: S.cal = { h: photos on the fridge, l: letters still to come } and S.set.vis9.
   The visits need G.folk.play: as long as it is missing everything stays as it was before. */
{
  const { rnd, ri, pick } = G.util, W = G.world, Y = W.play, UI = G.ui, A = UI.A, P = UI.P, { esc, pic } = UI.h, ic = G.ic, S = () => G.S(), F = G.folk, H = G.house, snd = k => G.emit('sound', k);
  const cal = () => { const s = S(), q = s.cal = s.cal || {}; q.h = q.h || []; q.l = q.l || []; return q; }, day = () => G.R9 && G.R9.rday ? G.R9.rday() : Math.floor(G.clock() / 864e5), C = G.callers = {};
  C.often = () => S().set.vis9 ?? 2;

  /* ======================================================================== who comes */
  const EN = n => F && F.en ? F.en(n) : n;
  const DEAL = 'Herr Tuck', SHEL = 'Hazel vom Tierheim', FARM = 'Marigold vom Sonnenhof';
  if (F && F.LOOKS) Object.assign(F.LOOKS, {
    [DEAL]: { sk: '#e9b58f', hair: 'side', hc: '#4a2f22', be: 'mous', hat: 'flat', ht: '#5b6f52', ht2: '#4a5b43', top: 'vest', c1: '#7a3f52', c2: '#fbf3e2', arm: '#fbf3e2', bow: '#f0c04a', lc: '#4e4640', sc: '#4a2f22', pen: '#c9483f', w: 1.18, bl: .7, h: .98, v: 1.45, brow: 1 },
    [SHEL]: { sk: '#8a5a3c', hair: 'curly', hc: '#2b1d18', top: 'dung', c1: '#f3c655', c2: '#fbf8f3', lines: '#f3c655', lc: '#4f8a78', sh: 'boots', sc: '#3f5b52', w: .98, h: 1, fe: 1, v: 1.6, swing: 1.1, ring: 'gold' },
    [FARM]: { sk: '#f0c3a0', hair: 'braids', hc: '#b9b2ba', tc: '#e9695a', hat: 'straw', ht: '#f0d592', ht2: '#7fa35a', top: 'cardi', c1: '#7fa35a', c2: '#fff1d6', c3: '#638543', leg: 'skirt', lc: '#6b5a8a', tights: '#d8b49a', sh: 'boots', sc: '#6a4a34', w: 1.14, bl: .6, h: .95, fe: 1, grey: 1, v: 1.3 },
    'Small Okafor': { sk: '#6f4630', hair: 'puffs', hc: '#231714', tc: '#ffcf56', top: 'dress', c1: '#ef7d6e', c3: '#f7ecdc', dots: '#ffe28a', tights: '#f7ecdc', sh: 'trainers', sc: '#ffcf56', h: .69, hs: 1.26, w: .92, kid: 1, fe: 1, v: 1.7, swing: 1.4 },
    'Small Kowalski': { sk: '#f1c7a6', hair: 'none', hat: 'beanie', ht: '#4a78a8', ht2: '#fbf8f3', hc: '#c98a4a', top: 'coat', c1: '#e8a33a', c2: '#fbf3e2', lc: '#4a5a7c', sh: 'boots', sc: '#c9483f', h: .72, hs: 1.24, w: .95, kid: 1, v: 1.65, swing: 1.4 },
    'Small Castillo': { sk: '#d39a6c', hair: 'curly', hc: '#2b1d18', top: 'jumper', c1: '#7fc0c9', c2: '#fbf8f3', mark: 'paw', leg: 'shorts', lc: '#8a5a4a', sock: '#fbf8f3', sh: 'trainers', sc: '#ef7d6e', h: .66, hs: 1.28, w: .92, kid: 1, v: 1.75, swing: 1.5 },
  });
  C.KID = { 'The Okafor family': 'Kind der Familie Okafor', 'The Kowalski family': 'Kind der Familie Kowalski', 'The Castillo family': 'Kind der Familie Castillo', 'Aunt Bea': 'Wren' };
  C.name = who => who === 'the pet dealer' ? DEAL : who;
  /* neighbours walk over (0), old bones and postmen come on wheels, everybody else has a car of the own colour */
  const WHEEL = { 'Leo the postman': 'post', 'Farmer Dell': { k: 'three', c: '#6f9a5a', c2: '#f7ecdc' }, 'Old Pete': { k: 'bike', c: '#c65b4e' }, 'Mr. Lindqvist': { k: 'bike', c: '#4a6f96' }, 'Mina': { k: 'bike', c: '#7fc0c9' }, [DEAL]: { k: 'wave', c: '#7a3f52', c2: '#f7ecdc' }, [SHEL]: { k: 'estate', c: '#4f8a78', c2: '#f7ecdc' }, [FARM]: { k: 'three', c: '#e9b949', c2: '#fff6e6' }, 'Chef Paolo': { k: 'three', c: '#c65b4e', c2: '#fbf8f3' }, 'Mr. Pennywhistle': { k: 'three', c: '#4a4350', c2: '#f7ecdc' } };
  const PAINT = ['#c65b4e', '#4a6f96', '#e0a32c', '#5f9c86', '#8b6fae', '#d98a9a', '#7a8fa8', '#a8774a'], hash = s => { let h = 7; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return h; };
  C.wheels = n => WHEEL[n] || WHEEL[EN(n)] || (G.NBN[n] ? 0 : { k: 'estate', c: PAINT[hash(n) % PAINT.length], c2: '#f7ecdc' });
  C.BOX = [['#7cc4a0', '#4b8371'], ['#ef9d8e', '#b9584e'], ['#8fb7dc', '#4f789e'], ['#e9c46a', '#a8792e'], ['#b9a2dc', '#7a5fa8']];

  /* ======================================================================== what they say. {c} is the cat, {b} the breed */
  C.fill = (t, c, o = {}) => t.replace(/\{c\}/g, c.name).replace(/\{b\}/g, o.b || '').replace(/\{t\}/g, o.t || '');
  /* every line of a list once before one comes again */
  const BAG = {}; C.deck = (k, l) => { let b = BAG[k]; if (!b || !b.length) { b = BAG[k] = l.map((x, i) => i); for (let i = b.length - 1; i > 0; i--) { const j = ri(0, i); [b[i], b[j]] = [b[j], b[i]]; } } return l[b.pop()]; };
  C.WANT = {
    orange: ['Genau das Orange. Wie Marmelade mit Beinen.', 'Orange. Die allerbeste Farbe für graue Tage.'], black: ['Schwarz wie ein Klavier. Genau so.', 'So schwarz. Nachts werde ich {c} nie finden, und das macht nichts.'], grey: ['Genau das Grau. Eine kleine Regenwolke mit Ohren.', 'Dieses Grau. Es passt zu allem, was ich habe.'],
    tabby: ['Streifen. Ihr habt an die Streifen gedacht.', 'Eine echte Tigerkatze. {c} sieht schon ehrlich aus.'], tortie: ['Alle Farben auf einmal. Genau so.', 'Seht euch {c} an. Da konnte sich jemand nicht entscheiden, und das war richtig so.'], long: ['So viel Fell. Ich habe eine Bürste dabei. Ich habe zwei Bürsten dabei.', 'Lange Haare, wie besprochen. Das Sofa ist bereit für den Überzug.'],
    white: ['Weiß wie frische Laken. Meinen schwarzen Mantel verschenke ich.', 'Schnee mit Schnurrhaaren. Genau wie erhofft.'], points: ['Dunkle Ohren, dunkler Schwanz. In Kakao getunkt, genau wie beschrieben.', 'Diese dunklen Pfoten. {c} sieht aus wie für den Abend angezogen.'], blueeye: ['Diese blauen Augen. Ich hatte eine Rede geübt, und jetzt ist sie weg.', 'Blau, wirklich blau. Hallo da oben. Da unten.'],
    breed: ['{b}, und zwar echt. Du ahnst nicht, wie lange wir gesucht haben.', '{b}! Da ist sie endlich. Ich habe drei Bücher über die Rasse.'], any: ['Genau die. Ich wusste es, als ich das Bild sah.', 'Das ist also {c}. Das Bild hat nicht gelogen.'],
  };
  C.HI = {
    ask: ['Hallo. Ich komme wegen {c}. Ich habe kaum geschlafen.', 'Ich habe es allen auf der Arbeit erzählt. Es gab Kuchen.', 'Der Korb steht bereit. Die Vorhänge wissen noch nichts.', 'Ich war so früh dran, dass ich zweimal um den Block gefahren bin.', 'Ist das {c}? Nichts sagen. Das ist {c}.', 'Ich habe die Decke meiner Großmutter dabei. Sie gehört jetzt {c}.', 'Ich wollte nur mal gucken. Das war am Montag.', 'Wir haben ein warmes Fenster, und niemand liegt darin. Bis heute.', 'Meine alte Katze ist einverstanden. Schriftlich, mehr oder weniger.', 'Ich habe alles über Katzen gelesen. Jetzt bin ich nervös.'],
    pickup: ['Wir haben die Tage gezählt. Es waren ganz schön viele.', 'Wie groß {c} geworden ist! Wir sind bereit.', 'In unserer Küche hängt ein Kalender, in dem nur eines steht. Heute.', 'Ich hatte versprochen, {c} abzuholen. Hier bin ich, mit einer Box.'],
    dealer: ['Tuck und Tail, guten Tag. Die Papiere sind in Ordnung, und die Decke auch.', 'Ich kenne schon einen Buchladen, der jemanden wie {c} sucht.', 'Bitte hier unterschreiben. Und hier. Ein Pfotenabdruck wäre auch nett.', 'Ich kenne eine Dame mit einem sehr leeren Sessel. Ich denke da an {c}.', 'Ich zahle weniger als die anderen. Ich fahre auch vorsichtiger als die anderen.', 'Guten Morgen allerseits. Ich nehme nur eine mit.'],
    shelter: ['Du hast gerufen, hier bin ich. Und wo ist unser kleiner Gast?', 'Ich habe einen warmen Platz, einen vollen Napf und alle Zeit der Welt.', 'Hier draußen bei jedem Wetter. Das ist ab heute vorbei.'],
    farm: ['Der Hund hat die Veranda geputzt. Er ist sehr aufgeregt, für einen sehr alten Hund.', 'Bei uns scheint die Sonne von sechs bis acht. {c} darf sie ganz haben.', 'Auf dem Sonnenhof muss niemand etwas. Das ist die erste Regel.'],
    'Granny Joan': ['Ich habe etwas für {c} gestrickt. Es hat vielleicht fünf Ärmel.', 'Komm zu Joan, {c}. Das Teewasser steht schon auf dem Herd.'], 'Baker Remy': ['Dafür habe ich die Bäckerei zugemacht. Zehn Minuten. Sagt es nicht den Brötchen.', 'Bei mir ist es warm, {c}. Und es riecht nach Butter.'],
    'Captain Isla': ['Die Fähre wartet auf niemanden. Heute wartet sie auf {c}.', 'Bitte an Bord kommen zu dürfen. Die neue Schiffskatze wird erwartet.'], 'Professor Quill': ['Ich habe den besten Platz für den Korb berechnet. {c} wird ihn natürlich ignorieren.', 'Guten Tag. Mein Teleskop braucht jemanden, der nachts wach bleibt.'],
    'Mr. Pennywhistle': ['Guten Tag, {c}. Ich bin nicht dienstlich hier. Ich war noch nie nicht dienstlich hier.', 'Ich habe die Fensterbank für {c} geputzt. Zweimal. Der Gummibaum ist gerutscht.'],
    'Farmer Dell': ['Die Scheune ist gefegt. Die Mäuse wissen Bescheid.', 'Guter Boden, gute Milch, gute Gesellschaft. Mehr habe ich nicht zu bieten, {c}.'], 'Violinist Ana': ['Am ersten Abend spiele ich etwas Leises. {c} darf jederzeit gehen.', 'Eine neue Stimme fürs Quartett. Endlich jemand, der die hohen Töne trifft.'],
    'Leo the postman': ['Das Schönste, was ich diese Woche trage, und es braucht keine Briefmarke.', 'Ein Paket zum Abholen. Inhalt: {c}. Vorsicht, zerbrechlich.'], 'Mayor Finch': ['Im Namen der Stadt und auch im Namen meines Sofas: willkommen, {c}.', 'Ich habe eine Rede geschrieben. Vier Seiten. Ich sage lieber einfach Hallo.'],
  };
  C.MEET = {
    bold: ['Direkt zu mir. Ich fühle mich auserwählt.', '{c} hat schon in die Box geschaut. Da reist jemand gern.', 'Überhaupt keine Zweifel. So wäre ich auch gern.'], shy: ['Keine Eile, {c}. Ich kann hier den ganzen Tag sitzen.', 'Lass dir Zeit. Ich würde mich auch vor mir verstecken.', 'Ich bin nur eine Hand, {c}. Eine sehr leise Hand.'], baby: ['So klein. Ich fahre ganz, ganz langsam.', '{c} passt ganz in zwei Hände. Ich habe es geprüft.'],
    lazy: ['Soll ich dich tragen? Ich trage dich.', 'Bleib ruhig liegen, {c}. Ach so. Das hattest du ohnehin vor.'], greedy: ['{c} hat die Leckerli in meiner Tasche gefunden. Alle.'], chatty: ['Du hast mir viel zu erzählen. Heb dir etwas für die Fahrt auf.'], cuddly: ['Oh. {c} lehnt sich an mich. Jetzt muss ich wohl für immer hier sitzen.'], curious: ['{c} hat meine beiden Schuhe geprüft. Ich habe bestanden.'], elegant: ['Ich hätte mich schicker anziehen sollen.'], playful: ['Das ist mein Schnürsenkel, {c}. Nun ja. Das war er.'], calm: ['So ruhig. Eine von uns beiden sollte das sein, und ich bin es nicht.'],
  };
  C.KIDS = ['Ist das unsere Katze? Ist das wirklich unsere Katze?', 'Ich habe ein Bild für {c} gemalt. Es ist auch eine Katze.', '{c} kann die Hälfte von meinem Bett haben. Die gute Hälfte.', 'Ich war die ganze Fahrt leise. Fast.', 'Darf ich die Box halten? Darf ich die Tür halten? Darf ich alles halten?'];
  C.BYE = ['Wir schreiben. {c} sagt mir dann, was.', 'Ich schicke ein Foto. Wahrscheinlich vierzig.', 'Danke. Ich mache das Tor hinter uns zu.', 'Wir fahren nach Hause, {c}. Hör dir dieses Wort an.', 'Sag auf Wiedersehen, {c}. Hier war man gut zu dir, das sehe ich.']; C.THX = ['Für die Reise? Wie lieb. {c} schläft ab jetzt auf der guten Seite.', 'Oh, danke. Etwas, das nach Zuhause riecht.', 'Du denkst an alles. Ich sage {c}, von wem es ist.'];
  C.BRING = ['Sonderlieferung, mit Schnurrhaaren.', 'Hier ist {c}, wie versprochen.', 'Vorsicht, da ist eine ganze Katze drin.', 'Wir haben die ganze Fahrt gesungen. {c} hat lauter gesungen.', '{c} bekam natürlich den Fensterplatz.'];
  C.ONE = {
    playful: ['Eins noch: Lass keinen Schnürsenkel mit {c} allein.', 'Eins noch: {c} braucht etwas zum Jagen, sonst sind es deine Füße.'], lazy: ['Eins noch: {c} hält nichts vom Morgen. Und nichts von Eile.', 'Eins noch: Behalte den Napf etwas im Auge. {c} liegt gern daneben.'], cuddly: ['Eins noch: {c} braucht jeden Tag einen Schoß. Irgendeinen.'], shy: ['Eins noch: Gib {c} erst eine ruhige Ecke. Der Rest kommt von selbst.'], greedy: ['Eins noch: {c} wird behaupten, es habe noch kein Futter gegeben. Glaub es nicht.'],
    curious: ['Eins noch: {c} öffnet Schubladen. Das solltest du wissen.'], elegant: ['Eins noch: {c} wird gern angesehen. Dafür gibt es Shows.'], chatty: ['Eins noch: {c} redet. Eines Tages ist es still, und dann fehlt es dir.'], calm: ['Eins noch: {c} bringt nichts aus der Ruhe. Mir fiel mal ein Tablett herunter. Ein Ohr hat gezuckt.'],
    ill: ['Eins noch: {c} ist nicht ganz fit. Lass bald jemanden vom Tierarzt nachsehen, je früher, desto besser.'], fat: ['Eins noch: {c} wurde von drei Tanten gefüttert. Du wirst es sehen.'], none: ['Eins noch: {c} hört gern gute Nacht. Das ist alles.'],
  };
  C.PAPERS = ['Hier sind die Papiere. Der Pfotenabdruck ist echt.', 'Die Papiere, bitte. Alles in Ordnung, nur einmal angeknabbert.']; C.NOPAPERS = ['Keine Papiere. Aber dieses Gesicht!', 'Papiere gibt es keine. {c} hat nie danach gefragt.']; C.LEFT = ['Mach’s gut, {c}. Sei brav. Oder wenigstens lustig.', 'Ich weine nicht. Das sind die Haare. Mach’s gut, {c}.', 'Gut ausgesucht, {c}. Ihr beide.'];
  /* how a cat behaves when somebody comes for it, and what is worth telling about a new one */
  C.kind = c => { const b = G.brain(c), t = c.traits || []; return G.age(c) < 5 && rnd() < .5 ? 'baby' : b.bold < .36 || t.includes('shy') ? 'shy' : t.includes('lazy') ? 'lazy' : b.bold > .7 ? 'bold' : t.find(k => C.MEET[k]) || 'bold'; };
  C.one = c => { const k = c.ill ? 'ill' : c.w > 1.25 ? 'fat' : (c.traits || []).find(t => C.ONE[t]) || 'none'; return C.fill(C.deck('1' + k, C.ONE[k]), c); };
  C.hello = (c, who, how, o) => { const n = C.name(who); if (how === 'order' && rnd() < .7) { const k = o && C.WANT[o.tag] ? o.tag : o && o.breed ? 'breed' : 'any'; return C.fill(C.deck('w' + k, C.WANT[k]), c, { b: G.breedName(c) }); } const e = EN(n), k = C.HI[e] ? e : C.HI[how] ? how : 'ask'; return C.fill(C.deck('h' + k, C.HI[k]), c); };

  /* ======================================================================== letters and photos: the fridge door */
  G.HOMES.push('{c} ist gewachsen. Das Loch im Sessel auch.', '{c} schaut jeden Samstag der Waschmaschine zu. Es ist ein gutes Programm.', 'Ich habe {c} gebeten zu rutschen. {c} ist nicht gerutscht. Ich schlafe jetzt am Rand.', '{c} hat uns eine Socke gebracht. Es ist keine von unseren.', 'Wir haben drei Zimmer. {c} hat drei Zimmer. Wir dürfen zu Besuch kommen.', 'Die erste Nacht war laut. Die zweite Nacht war warm. {c} lässt grüßen.', '{c} hat jetzt eine Freundin: eine Taube auf der anderen Seite der Scheibe.', 'Jeden Morgen sitzt {c} auf meiner Zeitung, genau auf der Stelle, die ich gerade lese.');
  const TX = C.TX = {
    b: ['Die Decke von dir liegt jetzt auf dem Stuhl, und {c} liegt auf der Decke.', '{c} trägt die Decke von dir von Zimmer zu Zimmer, wie bei einem sehr kleinen König.', 'Die Decke von dir wird nicht gewaschen. {c} war da sehr deutlich.'], t: ['Deine Leckerli sind alle. {c} sucht hinter diesem Brief nach mehr.', 'Ein Leckerli am Tag, haben wir gesagt. {c} hat verstanden: ein Leckerli pro Stunde.'],
    i: ['Das Spielzeug von dir lag schon elfmal unter dem Sofa. {c} weiß genau, wer es holen muss.', '{c} schläft mit einer Pfote auf dem Spielzeug von dir.'], s: ['Die Kleine von deiner Türschwelle wohnt jetzt in einem Buchladen und wird in Keksen bezahlt.', 'Du hast uns angerufen, und jetzt hat jemand eine ganze Fensterbank. Danke, dass du vor die Tür geschaut hast.', 'Der Gast von deiner Türschwelle hat einen Namen, ein Bett und einen Jungen, der vorliest.'], f: ['{c} und der Hund teilen sich die Veranda. Der Hund hat die kleinere Hälfte.', 'Um sechs kam die Sonne. {c} war schon da.', '{c} hat die ganze Woche nichts getan. Wir sind sehr stolz.'],
  };
  const txt = code => (code[0] === 'h' ? G.HOMES : TX[code[0]] || G.HOMES)[+code.slice(1)] || G.HOMES[0];
  /* a cat in few letters: enough to take its picture again */
  const PK = ['size', 'cob', 'face', 'ear', 'earw', 'tail', 'fluff', 'eye', 'eyes', 'con', 'warm', 'wh', 'leg', 'stripe'];
  C.pack = c => [c.sex, c.breed, Object.keys(c.comp || {}).length > 1 ? Object.entries(c.comp).map(([k, v]) => k + ':' + Math.round(v * 100)).join(' ') : '', G.LOCI.map(l => (c.g[l] || []).join('.')).join(' '), PK.map(k => Math.round((c.p[k] ?? .5) * 100)).join(' '), c.seed.map(v => Math.round(v * 100) / 100), c.mk || 0, c.xg || 0, c.odd ? 1 : 0, Math.round((c.w || 1) * 100), Math.round((c.q || .5) * 100)];
  C.unpack = (e, id) => { const [sex, breed, cm, g, p, seed, mk, xg, odd, w, q] = e, G9 = g.split(' '), P9 = p.split(' '); return { id, name: '', sex, breed, comp: cm ? Object.fromEntries(cm.split(' ').map(x => { const [k, v] = x.split(':'); return [k, v / 100]; })) : { [breed]: 1 }, g: Object.fromEntries(G.LOCI.map((l, i) => [l, G9[i].split('.')])), p: Object.fromEntries(PK.map((k, i) => [k, P9[i] / 100])), q: q / 100, seed, mk: mk || undefined, xg: xg || undefined, odd: !!odd, traits: [], gen: 0, w: w / 100, oil: 0, grow: 1, mini: 1 }; };
  const BACK = ['linear-gradient(#f6dcc0 62%,#c98f62 62%)', 'linear-gradient(#cfe6ee 62%,#8fb98a 62%)', 'linear-gradient(#e6dcf2 62%,#a58fc4 62%)', 'linear-gradient(#ffe7b8 62%,#dba35a 62%)', 'linear-gradient(#d5ecdf 62%,#79ab92 62%)', 'linear-gradient(#fbd9d9 62%,#c77f7f 62%)'];
  /* one photo: h = [name, who, real day, text code, gift, packed cat] */
  const photo = (h, i, big) => `<span class="fr9 ${big ? 'big' : ''}" style="--r:${(hash(h[0] + h[2]) % 7 - 3) * .9}deg"><i style="background:hsl(${hash(h[1]) % 360} 62% 58%)"></i><span class="fb9" style="background:${BACK[hash(h[1]) % BACK.length]}">${pic(C.unpack(h[5], 'fr' + h[2] + '_' + i))}</span><b>${esc(h[0])}</b><small>${esc(h[1])}</small></span>`;
  const st = document.createElement('style'); st.textContent = '.fd9{display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:20px 12px;padding:20px 12px;border-radius:20px;background:linear-gradient(135deg,#eef4f3,#d8e4e4);box-shadow:inset 0 0 0 2px #c3d2d2}.fd9 button{background:none;padding:0;border:0;min-height:44px;font:inherit;color:inherit}.fr9{position:relative;display:block;background:#fff;padding:8px 8px 10px;border-radius:5px;box-shadow:0 3px 9px rgba(60,40,50,.25);transform:rotate(var(--r));text-align:center;width:128px;margin:auto}.fr9>i{position:absolute;left:50%;top:-8px;width:18px;height:18px;margin-left:-9px;border-radius:50%;box-shadow:0 2px 4px rgba(0,0,0,.3),inset 2px 2px 3px rgba(255,255,255,.6);z-index:1}.fb9{display:grid;place-items:center;aspect-ratio:1;overflow:hidden;border-radius:3px;margin-bottom:6px}.fb9 .av{width:100%;height:100%;background:none!important;border:0;border-radius:0;box-shadow:none}.fb9 img{width:100%;height:100%}.fr9 b,.fr9 small{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.fr9 small{opacity:.7;font-size:12px}.fr9.big{width:210px;margin-bottom:12px}'; document.head.append(st);
  P.fridge9 = () => { const l = cal().h; return UI.h.head('Am Kühlschrank', `<span class="sz mut">${l.length} von 60</span>`) + (l.length ? `<div class="fd9">${l.map((h, i) => `<button data-k="f${i}" data-a="photo9:${i}">${photo(h, i)}</button>`).reverse().join('')}</div>` : '<p class="empty">Wenn eine Katze aus ihrem neuen Zuhause schreibt, hängt das Foto hier.</p>'); };
  A.photo9 = i => { const h = cal().h[+i]; if (!h) return; snd('paper'); UI.modal(`<div class="letter"><div class="ph1">${photo(h, +i, 1)}</div><p>${esc(txt(h[3]).replace(/\{c\}/g, h[0]))}</p><p class="sig">${esc(h[1])}</p></div><div class="act"><button class="b" data-a="shut">Zurück an den Kühlschrank</button></div>`, 'n lt'); };
  const tile0 = P.more; P.more = () => tile0() + (cal().h.length ? `<h3 class="sec">Neue Zuhause</h3><div class="tiles"><button data-a="open:fridge9">${ic('heartf', 'l')}<span>Am Kühlschrank</span></button></div>` : '');
  /* a letter from a new home is opened: its photo goes on the fridge, at most 60, the oldest one leaves */
  const mail0 = A.mail; A.mail = id => {
    const m = (G.lf().mail || []).find(x => x.id === +id), home = m && m.k === 'home' && m.c && m.c.g; let i = -1;
    if (home) try { const q = cal(), n = m.c.name, k = m.tx || 'h' + Math.max(0, G.HOMES.findIndex(t => t.replace(/\{c\}/g, n) === m.t)); q.h.push([n, m.who, day(), k, m.x || 0, C.pack(m.c)]); if (q.h.length > 60) q.h.shift(); i = q.h.length - 1; } catch (e) { console.error(e); }
    mail0(id); if (i >= 0) { const e = document.querySelector('#modal .ph1'); if (e) e.innerHTML = photo(cal().h[i], i, 1); }
  };
  /* letters that surely come: after a goodbye with a present, from the shelter and from the farm. d = real day on which they arrive */
  C.write = (c, who, code, x) => { const q = cal(); q.l.push({ c: G.mini(c), who, tx: code, x, d: day() + ri(2, 4) }); if (q.l.length > 6) q.l.shift(); };
  G.on('realday', () => { const q = cal(), i = q.l.findIndex(o => day() >= o.d); if (i < 0) return; const o = q.l.splice(i, 1)[0]; G.mail({ k: 'home', c: o.c, who: o.who, tx: o.tx, x: o.x, t: txt(o.tx).replace(/\{c\}/g, o.c.name), give: { coins: 1.5, paws: o.x ? 5 : 3 } }); });
  const code = k => k + ri(0, TX[k].length - 1);
  { const s0 = A.shelter; A.shelter = () => { const c = UI.stray; s0(); if (c) C.write(c, SHEL, code('s')); }; const r0 = G.retire; G.retire = c => { const n = S().cats.length; r0(c); if (S().cats.length < n) C.write(c, FARM, code('f')); }; }
  /* the goodbye present: k is 'b' blanket (always there), 't' three treats, or an uid of a toy or cushion in the storage. Call it once per cat, after the sale */
  C.give = (c, who, k) => { const s = S(); let z = 'b'; if (k === 't') { if (!(s.bag.treat >= 3)) return false; s.bag.treat -= 3; z = 't'; G.emit('bag'); } else if (k !== 'b') { const i = s.store.findIndex(o => o.uid === +k); if (i < 0) return false; s.store.splice(i, 1); z = 'i'; G.emit('store'); } const f = G.lf(); f.homes = f.homes.filter(h => h.c.id !== c.id); s.rep = Math.min(100, s.rep + .4); C.write(c, C.name(who), code(z), z); return true; };

  /* ======================================================================== the setting */
  A.vis9 = v => { S().set.vis9 = +v; snd('tap'); UI.render(); };
  const set0 = P.settings; P.settings = () => { const v = C.often(); return set0() + `<h3 class="sec">Besuch an der Tür</h3><div class="row">${[[2, 'Immer'], [1, 'Nur manchmal'], [0, 'Nie']].map(([k, n]) => `<button class="b sm gr ${v === k ? 't' : 'g'}" data-a="vis9:${k}">${n}</button>`).join('')}</div><p class="sz mut" style="margin-top:7px">Wer eine Katze bringt oder abholt, klingelt und kommt herein. Ohne sie läuft alles still im Hintergrund.</p>`; };

  /* ======================================================================== when somebody may come */
  C.young = () => S().lvl < 4 && (S().an && S().an.play || 0) < 600;
  C.ready = () => !!(F && F.play) && UI.live && C.often() > 0 && !C.young() && !UI.busy && !Y.scene && !Y.trip() && !Y.newbie() && !W.build && !W.free && !UI.camOn && !document.hidden && G.hour() >= 7 && G.hour() < 21.5;
  /* ======================================================================== somebody comes for a cat that was sold */
  const near9 = 240; let last9 = -1e9, order = null; const T9 = () => performance.now() / 1000, may = () => C.ready() && (C.often() > 1 || T9() - last9 > near9);
  { const d0 = G.deliver; G.deliver = (o, c) => { order = o; try { return d0(o, c); } finally { order = null; } }; }
  const waitQ = new Map(); C.jobs = waitQ;
  const boxOf = n => C.BOX[hash(n) % C.BOX.length], room = l => l.reduce((n, q) => n + (G.age(q.c) < 8 ? 1 : 2), 0);
  /* true: somebody comes. Asked twice for the same cat it says the same */
  C.fetch = (c, e) => {
    if (!c) return false; if (waitQ.has(c.id)) return waitQ.get(c.id); const a = G.agents.get(c.id), no = () => { waitQ.set(c.id, false); setTimeout(() => waitQ.delete(c.id), 1500); return false; }; if (!e || !a || a.hide || a.st === 'held' || !may()) return no(); const who = C.name(e.who), it = { c, how: e.how, o: order, at: null };
    let q = F.queue.find(q => q.take9 && q.who === who && room(q.l) + (G.age(c) < 8 ? 1 : 2) <= 4); if (!q) { if (F.queue.length + F.live.length > 2 || F.busy('take' + who)) return no(); q = take(who, it); if (!q) return no(); } else { q.l.push(it); q.chip = chipT(who, q.l); }
    it.at = { x: a.x, z: a.z, yaw: a.yaw, y: a.y }; waitQ.set(c.id, true); last9 = T9(); return true;
  };
  const chipT = (who, l) => l.length > 1 ? `${who} holt ${l.length} Katzen ab` : `${who} holt ${l[0].c.name} ab`, isOut = c => { const p = F.waits.get(c.id); return p; };
  /* the cat has left the house in the books: from now on it is a guest, goes into the hall and waits */
  G.on('catgone', c => { if (waitQ.get(c.id) !== true) return; const q = [...F.queue, ...F.live.map(s => s.o)].find(o => o.take9 && o.l.some(i => i.c === c)); if (!q) { waitQ.delete(c.id); return; } const it = q.l.find(i => i.c === c), t = it.at, y = t.y > .02, p0 = !y && H.free(t.x, t.z) ? t : H.near(t.x, t.z, 24) || t, p = F.hold(c, { x: p0.x, z: p0.z, yaw: t.yaw }); c.pen = 0; const i = q.l.indexOf(it), g = H.near(2.1 - (i % 3) * .75, 1.3 - Math.floor(i / 3) * .7) || { x: 2, z: 1.2 }; p.go(g.x, g.z, { end: 'sit' }); });

  /* the goodbye: a present for the way, or one last stroke. Nobody has to: after a while it goes on by itself */
  let bye = null; const say9 = (c, who) => { const s = S(), i = s.store.find(o => G.I[o.id] && ['play', 'scratch'].includes(G.I[o.id].use) && G.I[o.id].price < 90) || null; bye = { c, who, t: 0, k: '' }; UI.coach({ i: 'heartf', k: 'bye9', t: `Etwas für die Reise für ${c.name}?`, b: [['Eine Decke', 'bye9:b'], ...s.bag.treat >= 3 ? [['3 Leckerli', 'bye9:t', 'g']] : [], ...i ? [[G.I[i.id].n, 'bye9:' + i.uid, 'g']] : []], x: 'bye9:' }); return dt => { if (!bye) return true; bye.t += dt; if (bye.k || bye.t > 11) { if (UI.coachKey() === 'bye9') UI.coach(); return true; } return false; }; };
  A.bye9 = k => { const q = bye; if (!q || q.k) return; UI.coach(); if (!k) { q.k = '-'; return; } q.k = C.give(q.c, q.who, k) ? k : '-'; if (q.k !== '-') { snd('gift'); const a = G.agents.get(q.c.id); if (a) W.burst('heart', a.x, a.y + .55, a.z, 9, { g: .1 }); } };

  const take = (who, it) => {
    const id = 'take' + who, wh = C.wheels(who), kid = C.KID[EN(who)], l = [it], X9 = {
      id, who, l, take9: 1, prio: 1, mate: kid || undefined, chip: chipT(who, l), max: 260, *run(s) {
        const P = s.P, M = s.M, B = [], bx = boxOf(who), bike = wh && (wh.k === 'bike' || wh === 'bike'), n = Math.max(1, Math.ceil(room(l) / 2)); for (let i = 0; i < Math.min(2, n); i++) { const b = s.thing(F.carrier(...bx)); B.push(b); if (s.car) s.car.hold(b, i); else P.give(b, i ? 1 : -1, 1); }
        yield* s.arrive(); if (s.car) for (let i = 0; i < B.length; i++) yield* s.unload(B[i], i, i ? 'L' : 'R'); yield* s.toDoor(); const c0 = l[0].c; yield P.say(C.hello(c0, l[0].who || who, l[0].how, l[0].o)); if (M) { yield .4; yield M.say(C.fill(C.deck('kid', C.KIDS), c0)); }
        const X = P.x, Z = P.z; let bi = -1, left = 0;
        for (let i = 0; i < l.length; i++) {
          const c = l[i].c, small = G.age(c) < 8, need = small ? 1 : 2; if (left < need && bi < B.length - 1) { bi++; left = 2; if (bi) { yield P.go(X - .1, Z - .95); yield P.face(X - 1.4, Z - 1.4); } yield P.put(P.x + .8, P.z + .1, -1.2, undefined, bi ? 'L' : 'R'); yield P.open(B[bi]); } left -= need; const b = B[bi], p = s.cat(c), k = C.kind(c), ln = () => P.say(C.fill(C.deck('m' + k, C.MEET[k] || C.MEET.bold), c));
          yield P.face(b.x - 2.1, b.z - .65); if (k === 'bold' && !small) { yield p.to(P); yield p.pose('sniff', .8); ln(); } else if (i) { yield [P.kneel(), p.to(P)]; yield p.pose('sniff', .6); if (k === 'baby') ln(); } else { yield [P.kneel(), p.to(P)]; yield P.offer(p); yield p.pose('sniff', 1); if (k === 'shy') { yield p.pose('crouch', .9); ln(); yield p.pose('crouch', 1.4); yield p.pose('sniff', 1); } else ln(); }
          if (M && i === 0) { yield M.go(P.x - .75, P.z - .5); yield [M.face(p.a.x, p.a.z), M.kneel()]; } if (P.g.kn < .5) yield P.kneel(); yield p.pose('sit', .3); if (i === 0) { P.look(p); const w = say9(c, l[i].who || who); yield [P.stroke(p, 2.2), M ? M.stroke(p, 2) : null]; yield w; const g = bye && bye.k && bye.k !== '-'; bye = null; if (g) { yield p.pose('purrup', .8); yield P.say(C.fill(C.deck('thx', C.THX), c)); } } else yield P.stroke(p, 1.1);
          if (k === 'baby' || k === 'lazy') { yield P.lift(p); yield k === 'baby' ? 1.2 : 1.8; yield P.putDown(b.x + Math.sin(b.yw) * .72, b.z + Math.cos(b.yw) * .72); } yield [P.stand(), p.into(b)]; if (i === l.length - 1 || left < (G.age(l[i + 1].c) < 8 ? 1 : 2)) yield P.close(b);
        }
        if (M) yield M.stand(); for (let i = bi; i >= 0; i--) { const b = B[i]; if (bi) yield P.go(b.x - .72, b.z + .1); yield P.take(b, i ? 'L' : 'R'); } yield P.face(P.x - .6, P.z - 2); yield .2; P.say(C.fill(C.deck('bye', C.BYE), c0)); yield [bi ? P.nod(2) : P.wave(1.6), M ? M.wave(1.8) : null];
        const m = M && M.go(3.0, 4.9); yield P.go(2.5, 3.4); if (s.car) for (let i = 0; i <= bi; i++) yield* s.stow(B[i], i); yield* s.leave();
      },
      end(s) { for (const i of this.l) { waitQ.delete(i.c.id); F.drop(i.c); } if (bye && this.l.some(i => i.c === bye.c)) { bye = null; if (UI.coachKey() === 'bye9') UI.coach(); } },
    }; if (wh) X9.car = wh === 'post' || typeof wh === 'string' ? 'own' : wh; else X9.from = -9.5; it.who = who; return F.play(X9) ? X9 : null;
  };

  /* ======================================================================== somebody brings a cat that was bought */
  let from = null; { const b0 = G.buyCat; G.buyCat = l => { from = l; try { return b0(l); } finally { from = null; } }; }
  const inJobs = new Map();
  C.bring = c => {
    const l = from; if (!c || !l || !may() || F.queue.length + F.live.length > 2) return false; const who = C.name(l.who || DEAL), id = 'give' + c.id; let q = F.queue.find(q => q.give9 && q.who === who && q.l.length < 2); c.away = { till: S().day + .5, what: 'new' }; const a = G.agent(c); a.x = H.DOOR.x; a.z = H.DOOR.z; a.st = 'do'; a.k = 'idle'; last9 = T9(); if (q) { q.l.push(c); inJobs.set(c.id, q.id); q.chip = giveT(who, q.l); } else { inJobs.set(c.id, id); if (!give(who, c, id)) { c.away = null; return false; } }
    UI.coach({ i: 'box', k: 'box9', life: 9, t: `${who} ist mit ${c.name} unterwegs.`, b: [['Nur die Box abstellen', 'box9:' + c.id, 'g']], x: 'box9:' }); return true;
  };
  /* does not want to wait: the box stands in the hall at once, as before */
  A.box9 = id => { UI.coach(); const c = id && G.cat(+id); if (!c || !c.away || c.away.what !== 'new') return; const j = inJobs.get(c.id); inJobs.delete(c.id); c.away = null; const s = F.scene(j); if (s) s.o.l = s.o.l.filter(x => x !== c); const q = F.queue.find(q => q.id === j); if (q) q.l = q.l.filter(x => x !== c); if (q && !q.l.length || s && !s.o.l.length) F.finish(j); Y.crate(c); };
  C.late = c => { const j = inJobs.get(c.id); if (j && F.busy(j)) { c.away.till = S().day + .2; return true; } inJobs.delete(c.id); c.away = null; if (UI.live && !UI.busy) Y.crate(c); else G.emit('back', c); return true; };
  const giveT = (who, l) => `${who} bringt ${l.map(c => c.name).join(' und ')}`;
  const give = (who, c, id) => {
    const wh = C.wheels(who), X9 = {
      id, who, l: [c], give9: 1, prio: 1, chip: giveT(who, [c]), max: 200, *run(s) {
        const P = s.P, o = this.o || X9, B = [], bx = boxOf(who); for (let i = 0; i < Math.min(2, X9.l.length); i++) { const b = s.thing(F.carrier(...bx)); B.push(b); s.cat(X9.l[i]).inside(b); if (s.car) s.car.hold(b, i); else P.give(b, i ? 1 : -1, 1); }
        const L = X9.l.slice(0, 2); yield* s.arrive(); if (s.car) for (let i = 0; i < B.length; i++) yield* s.unload(B[i], i, i ? 'L' : 'R'); yield* s.toDoor(); yield P.say(C.fill(C.deck('brg', C.BRING), L[0])); const X = P.x, Z = P.z;
        for (let i = 0; i < L.length; i++) {
          const c = L[i], b = B[i]; if (!X9.l.includes(c)) continue; const p = s.cat(c); if (i) { yield P.go(X - .1, Z - .95); yield P.face(X - 1.4, Z - 1.4); } yield P.put(P.x + .8, P.z + .1, -1.2, undefined, i ? 'L' : 'R'); yield P.kneel(); yield P.open(b); yield P.say(C.one(c)); yield p.out(b); inJobs.delete(c.id); c.away = null; if (UI.coachKey() === 'box9') UI.coach();
          W.burst('heart', p.a.x, .6, p.a.z, 6, { g: .1 }); snd('gift'); yield p.pose('sniff', 1.1); yield p.pose('peer', 1.2); yield p.to(P); yield p.pose('sit', .3); yield P.stroke(p, 1.8); yield P.stand(); const pd = c.breed !== 'mix'; P.say(C.fill(C.deck(pd ? 'pap' : 'nop', pd ? C.PAPERS : C.NOPAPERS), c)); G.toast(`${c.name} ist eingezogen. Sag Hallo!`, 'love', c.id); p.free(); s.cats = s.cats.filter(q => q !== p); G.emit('moved9', c); yield 1.2;
        }
        for (let i = L.length - 1; i >= 0; i--) { const b = B[i]; if (L.length > 1) yield P.go(b.x - .72, b.z + .1); yield P.close(b); yield P.take(b, i ? 'L' : 'R'); } yield P.face(P.x - .6, P.z - 2); yield .2; P.say(C.fill(C.deck('left', C.LEFT), L[0])); yield L.length > 1 ? P.nod(2) : P.wave(1.4); yield P.go(2.5, 3.4); if (s.car) for (let i = 0; i < L.length; i++) yield* s.stow(B[i], i); yield* s.leave();
      },
      end(s) { for (const c of X9.l) { inJobs.delete(c.id); if (s && s.S !== S() || !S().cats.includes(c) || !c.away) continue; c.away = null; G.emit('back', c); } },
    }; if (wh) X9.car = typeof wh === 'string' ? 'own' : wh; else X9.from = -9.5; return F.play(X9);
  };
}

