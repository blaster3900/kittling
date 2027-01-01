/* The coat book: every marking a cat can wear, how rare it is, and who showed it to you first. */
{
  const UI = G.ui, P = UI.P, A = UI.A, { $, pic, bar, head, esc, tabs, queue } = UI.h, C = G.coats, ic = G.ic, S = () => G.S(), snd = k => G.emit('sound', k);
  G.CLS = [{ n: 'Häufig', c: '#8a94a6' }, { n: 'Ungewöhnlich', c: '#3fa66b' }, { n: 'Selten', c: '#2f8fd8' }, { n: 'Sehr selten', c: '#9a5fe0' }, { n: 'Legendär', c: '#ee8a1d' }];
  const a = ['a', 'a'], mc = ['mc', 'mc'], S1 = ['S', 's'], S2 = ['S', 'S'], d = ['d', 'd'], cs = ['cs', 'cs'], To = ['O', 'o'];
  /* how a mark travels: h hidden gene from both parents, o one parent is enough, p kittens often take after a parent, l luck, x the X chromosome */
  const HOW = { h: 'Ein verstecktes Gen. Man sieht es nur, wenn Mutter und Vater es beide weitergeben.', o: 'Ein Elternteil genügt: Etwa die Hälfte der Kätzchen bekommt es.', p: 'Teilweise erblich: Kätzchen schlagen oft nach einem Elternteil, aber nicht immer.', l: 'Reines Glück. Das kann niemand gezielt züchten.', x: 'Braucht ein rotes und ein dunkles Gen, deshalb ist es fast immer ein Mädchen.' };
  const M = G.MARKS = {
    mack: { n: 'Tigerstreifen', d: 'Schmale Streifen vom Rücken bis zum Bauch.', k: 's', h: 'p', g: { T: ['Mc', 'mc'] }, m: { br: .1 } },
    brok: { n: 'Gebrochene Streifen', d: 'Tigerstreifen, die in lauter Striche zerfallen sind.', k: 's', h: 'p', g: { T: ['Mc', 'mc'], O: ['O', 'O'] }, m: { br: .95 } },
    bull: { n: 'Zielscheibe', d: 'Runde Ringe auf beiden Seiten, wie eine Zielscheibe.', k: 's', h: 'h', g: { T: mc }, m: { sw: .2 } },
    dbul: { n: 'Doppelte Zielscheibe', d: 'Zwei Zielscheiben auf jeder Seite, eine hinter der anderen.', k: 's', h: 'h', g: { T: mc, O: ['O', 'O'] }, m: { sw: .5 } },
    spir: { n: 'Schneckenhaus', d: 'Der runde Streifen schließt sich nie. Er dreht sich immer weiter nach innen.', k: 's', h: 'h', g: { T: mc, I: ['I', 'i'] }, m: { sw: .7 } },
    marb: { n: 'Marmor', d: 'Breite Streifen, die über die Seite fließen wie Sahne im Kaffee.', k: 's', h: 'h', g: { T: mc, B: ['b', 'b'] }, m: { sw: .95 } },
    spot: { n: 'Tupfen', d: 'Kleine runde Tupfen am ganzen Körper.', k: 's', h: 'p', g: { T: ['Sp', 'mc'] }, m: { sz: .3 } },
    bigs: { n: 'Große Tupfen', d: 'Wenige Tupfen, aber große.', k: 's', h: 'p', g: { T: ['Sp', 'mc'], I: ['I', 'i'] }, m: { sz: .95 } },
    donu: { n: 'Ring-Rosetten', d: 'Geschlossene Ringe mit heller Mitte, wie kleine Donuts.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .2, sz: .6 } },
    paws: { n: 'Pfoten-Rosetten', d: 'Offene Ringe, die aussehen wie eine Spur aus Pfotenabdrücken.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .6, sz: .5 } },
    clou: { n: 'Wolken', d: 'Große weiche Flecken mit dunklem Rand, wie bei einem Nebelparder.', k: 's', h: 'p', g: { T: ['Ro', 'Ro'] }, m: { ro: .95, sz: .8 } },
    tick: { n: 'Ticking', d: 'Keine Streifen am Körper. Dafür ist jedes einzelne Haar gebändert.', k: 's', h: 'o', g: { T: ['Ta', 'Ta'] }, m: {} },
    ghos: { n: 'Geisterstreifen', d: 'Eine einfarbige Katze mit Streifen, die man nur in der Sonne sieht.', k: 's', h: 'p', g: { A: a, D: d }, m: { gh: 1, sw: .2 }, G: { T: mc } },
    lock: { n: 'Medaillon', d: 'Ein weißer Fleck auf der Brust, wie ein Schmuckstück.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .05, wa: .8 } },
    mitt: { n: 'Weiße Handschuhe', d: 'Vier weiße Pfoten, ein weißes Kinn und ein weißes Lätzchen.', k: 'w', h: 'p', g: { S: S1 }, m: { ws: .16 } },
    tuxe: { n: 'Smoking', d: 'Weißes Hemd, weiße Pfoten, dunkles Jackett. Immer zu fein angezogen.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .35, wa: .6 } },
    bico: { n: 'Zweifarbig', d: 'Unten weiß, oben farbig, mit einer weißen Blesse zwischen den Augen.', k: 'w', h: 'p', g: { S: S1, O: ['O', 'O'] }, m: { ws: .6 } },
    mask: { n: 'Maske und Mantel', d: 'Eine farbige Maske um die Augen und ein Umhang über dem Rücken.', k: 'w', h: 'p', g: { A: a, S: S1, D: d }, m: { ws: .85 } },
    half: { n: 'Halbes Gesicht', d: 'Die eine Hälfte des Kopfes ist farbig, die andere weiß.', k: 'w', h: 'p', g: { A: a, S: S1, B: ['b', 'b'] }, m: { ws: .99, as: .85 } },
    caps: { n: 'Kappe und Sattel', d: 'Weiß, mit einer Kappe auf dem Kopf und einem Sattel auf dem Rücken.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .2 } },
    harl: { n: 'Harlekin', d: 'Weiß mit Flecken hier und da, wie eine kleine Kuh.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .62, wa: .7 } },
    pira: { n: 'Augenklappe', d: 'Ganz weiß, nur über einem Auge sitzt ein Fleck. Arrr.', k: 'w', h: 'p', g: { A: a, S: S2 }, m: { ws: .76, as: .9, wa: .6 } },
    vanp: { n: 'Bunter Schwanz', d: 'Schneeweiß, bis auf zwei Flecken zwischen den Ohren und den Schwanz.', k: 'w', h: 'p', g: { S: S2, O: ['O', 'O'] }, m: { ws: .95 } },
    smud: { n: 'Klecks', d: 'Ein Fleck neben der Nase, als hätte sie Marmelade genascht.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, fx: .88, as: .8 } },
    mous: { n: 'Schnurrbart', d: 'Ein dunkler Schnurrbart unter der Nase. Sehr vornehm.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, wa: .8, fx: .92 } },
    goat: { n: 'Kinnbärtchen', d: 'Ein dunkler Fleck am Kinn, wie ein kleiner Bart.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .85, wa: .8, fx: .99 } },
    odds: { n: 'Ungleiche Socken', d: 'Eine Socke ging verloren, oder es wurde nur eine gefunden.', k: 'w', h: 'l', g: { A: a, S: S1 }, m: { ws: .4, so: .02 } },
    tipt: { n: 'Weiße Schwanzspitze', d: 'Als wäre der Schwanz in Farbe getunkt worden.', k: 'w', h: 'p', g: { A: a, S: S1 }, m: { ws: .5, tt: 1 } },
    whit: { n: 'Schneeweiß', d: 'Weiß von der Nase bis zum Schwanz. Es überdeckt jede andere Farbe.', k: 'w', h: 'o', g: { W: ['W', 'w'] }, m: {} },
    blac: { n: 'Schwarz', d: 'Die Farbe, mit der die meisten Katzen anfangen, mit oder ohne Streifen.', k: 'c', h: 'o', g: { A: a }, m: { rf: .2 } },
    redd: { n: 'Rot', d: 'Von Aprikosenmarmelade bis Rost. Etwa drei von vier sind Jungs.', k: 'c', h: 'x', g: { O: ['O', 'O'] }, m: { dp: .7, rf: .8 } },
    blue: { n: 'Blau', d: 'Schwarz, verdünnt zum Grau eines Regenhimmels.', k: 'c', h: 'h', g: { A: a, D: d }, m: {} },
    choc: { n: 'Chocolate', d: 'Ein warmes dunkles Braun.', k: 'c', h: 'h', g: { A: a, B: ['b', 'b'] }, m: {} },
    crea: { n: 'Creme', d: 'Rot mit viel Milch.', k: 'c', h: 'h', g: { O: ['O', 'O'], D: d }, m: {} },
    lila: { n: 'Lilac', d: 'Schokolade mit viel Milch. Zwei versteckte Gene auf einmal.', k: 'c', h: 'h', g: { A: a, B: ['b', 'b'], D: d }, m: {} },
    cinn: { n: 'Zimt', d: 'Ein helles rötliches Braun, wie das Gewürz.', k: 'c', h: 'h', g: { A: a, B: ['bl', 'bl'] }, m: {} },
    fawn: { n: 'Rehbraun', d: 'Hell wie ein junges Reh. Die seltenste der einfachen Farben.', k: 'c', h: 'h', g: { A: a, B: ['bl', 'bl'], D: d }, m: {} },
    silv: { n: 'Silbertabby', d: 'Dunkle Zeichnung auf reinem Silber.', k: 'c', h: 'o', g: { T: mc, I: ['I', 'i'] }, m: { sw: .1 } },
    smok: { n: 'Smoke', d: 'Außen dunkel und am Haaransatz weiß. Man sieht es, wenn sie sich bewegt.', k: 'c', h: 'o', g: { A: a, I: ['I', 'i'] }, m: {} },
    cara: { n: 'Karamell', d: 'Ein gräuliches Toffee, oder bei roten Katzen ein warmes Aprikot.', k: 'c', h: 'o', g: { A: a, D: d }, m: {}, x: { dm: '01' } },
    gold: { n: 'Golden', d: 'Dunkle Zeichnung auf glänzendem Gold, dazu grüne Augen.', k: 'c', h: 'h', g: { T: mc }, m: { rf: .8 }, x: { wb: '11' } },
    shad: { n: 'Silver Shell', d: 'Weißes Fell mit dunklen Spitzen und Augen wie mit Lidstrich.', k: 'c', h: 'h', g: { I: ['I', 'i'] }, m: { dp: .8 }, x: { wb: '11' } },
    ambe: { n: 'Bernstein', d: 'Eine schwarze Katze, die die Farbe von altem Honig angenommen hat. Das Gen kommt aus dem Norden.', k: 'c', h: 'h', g: { A: a }, m: {}, x: { e: '11' } },
    char: { n: 'Charcoal', d: 'Ein dunkler Umhang über dem Rücken und eine Maske wie Zorro.', k: 'c', h: 'o', g: { T: ['Ro', 'Ro'] }, m: { ro: .5, dp: .9 }, x: { ch: '01' } },
    roan: { n: 'Stichelhaar', d: 'Weiße Haare im ganzen Fell, als hätte es geschneit.', k: 'c', h: 'o', g: { A: a }, m: { dp: .7 }, x: { rn: '01' } },
    salm: { n: 'Salzlakritz', d: 'Schwarzes Haar, das zur Spitze hin weiß wird. Zuerst in Finnland entdeckt.', k: 'c', h: 'h', g: { A: a }, m: {}, x: { ws: '11' } },
    cali: { n: 'Glückskatze', d: 'Rot, Schwarz und Weiß in klaren Flecken. Auch Calico genannt.', k: 't', h: 'x', g: { A: a, O: To, S: S2 }, m: { ws: .4, ts: .7 } },
    torb: { n: 'Gestreifte Flecken', d: 'Zwei Farben, und beide mit Streifen.', k: 't', h: 'x', g: { O: To, T: mc }, m: { ts: .9 } },
    tort: { n: 'Schildpatt', d: 'Rot und Schwarz, gerührt, aber nicht vermischt.', k: 't', h: 'x', g: { A: a, O: To }, m: { ts: .2 } },
    spli: { n: 'Geteiltes Gesicht', d: 'Die Grenze zwischen den beiden Farben läuft genau über die Nase.', k: 't', h: 'l', g: { A: a, O: To }, m: { sp: .96, ts: .6 } },
    chim: { n: 'Chimäre', d: 'Zwei Kätzchen, die vor der Geburt zu einem wurden. Jede Hälfte hat ihr eigenes Fell behalten.', k: 't', h: 'l', g: { A: a }, m: { sp: 1, ch: 1, tb: .2 } },
    sepi: { n: 'Sepia', d: 'Dunkles Braun, das zu Pfoten und Ohren hin noch etwas dunkler wird.', k: 'p', h: 'h', g: { A: a, C: ['cb', 'cb'] }, m: {} },
    mink: { n: 'Mink', d: 'Genau zwischen Sepia und Siamabzeichen, mit türkisen Augen.', k: 'p', h: 'h', g: { A: a, C: ['cb', 'cs'] }, m: {} },
    poin: { n: 'Siamabzeichen', d: 'Fast weiß geboren. Ohren, Gesicht, Pfoten und Schwanz werden dunkel, weil sie kühler sind.', k: 'p', h: 'h', g: { A: a, C: cs }, m: {} },
    lynx: { n: 'Gestreifte Abzeichen', d: 'Siamabzeichen mit Tigerstreifen darin.', k: 'p', h: 'h', g: { C: cs }, m: {} },
    tpoi: { n: 'Zweifarbige Abzeichen', d: 'Siamabzeichen in Dunkel und Rot zugleich.', k: 'p', h: 'h', g: { A: a, C: cs, O: To }, m: { ts: .8 } },
    oeye: { n: 'Zwei Augenfarben', d: 'Ein blaues Auge und ein goldenes.', k: 'p', h: 'l', g: { W: ['W', 'w'] }, m: {}, odd: 1 },
    feve: { n: 'Fieberfell', d: 'Mit einem silbernen Schleier geboren. Er wächst heraus, bevor das Kätzchen groß ist.', k: 'p', h: 'l', g: { A: a }, m: { fv: 0 }, kid: .3 },
  };
  const KIND = [['s', 'Streifen und Tupfen'], ['w', 'Weiße Abzeichen'], ['c', 'Farben'], ['t', 'Zwei Felle in einem'], ['p', 'Abzeichen, Augen und Überraschungen']], ALL = Object.keys(M), of = k => ALL.filter(m => M[m].k === k), REC = ['wb', 'e', 'dm', 'ws', 'rn', 'ch'];
  C.ALL = ALL;
  /* a model cat for the picture */
  const DEMO = {}, kid = (c, id) => { if (M[id].kid) c.born = G.bornAt(S().day, G.BREED_AGE * M[id].kid); return c; }; C.demo = id => kid(DEMO[id] || (DEMO[id] = G.seeded('mark ' + id, () => {
    const q = M[id], n = G.nextId(), c = G.founder('dsh', 'f', 0, 24); G.setNextId(n); Object.assign(c.g, { B: ['B', 'B'], O: ['o', 'o'], D: ['D', 'D'], A: ['A', 'a'], T: ['Mc', 'mc'], C: ['C', 'C'], S: ['s', 's'], W: ['w', 'w'], I: ['i', 'i'], L: ['Lh', 'Lh'], X: ['x', 'x'] }, q.G || {}, q.g); c.p.con = .8; c.p.warm = .55; c.p.eye = .5; c.w = 1; c.odd = !!q.odd; c.id = 'mk' + id; c.vt = 'DCBAS'[C.cls(id)]; c.view = /^(half|pira|smud|mous|goat|spli|oeye|mask)$/.test(id) ? 'face' : /^(caps|harl|vanp|tipt|cali)$/.test(id) ? 'back' : q.k === 's' || /^(silv|gold|char|torb|tort|odds|mitt|bico|roan|salm)$/.test(id) ? 'side' : ''; c.name = M[id].n;
    const v = Object.assign({ ws: .5, wa: .5, as: .3, fx: .3, so: .6, tt: .3, sw: .2, rw: .45, br: .1, sz: .4, ro: .2, dp: .5, rf: .5, ts: .5, tb: .4, sp: .4, ch: .4, fv: .5, gh: .2, zz: .5 }, q.m); c.mk = C.M.map(([k]) => String(Math.round(v[k] * 99)).padStart(2, '0')).join(''); c.xg = REC.map(l => (q.x && q.x[l]) || '00').join(''); delete c._look; return c;
  })), id);

  /* ---------- who showed it first ---------- */
  const book = () => { const s = S(); return s.coat || (s.coat = {}); }, XP = [4, 9, 20, 55, 150], PAWS = [1, 1, 3, 6, 15];
  C.count = () => ALL.filter(m => book()[m]).length;
  let quiet = 0; C.hush = f => { quiet++; try { f(); } finally { quiet--; } };
  G.coatSee = c => {
    const b = book(), s = S(), nw = [...new Set(G.look(c).marks)].filter(m => M[m] && !b[m]); if (!nw.length) return; const shy = quiet || !s.started || s.lvl < 2 && !s.stats.born;
    for (const m of nw) { b[m] = { d: Math.floor(s.day), n: c.name, i: c.id }; if (!shy) { const k = C.cls(m); G.addXp(XP[k], 'Finds', c); if (G.paws && s.lf) G.paws(PAWS[k]); } }
    if (!shy) G.emit('coatnew', { c, l: nw });
    for (const [k] of KIND) { const l = of(k); if (nw.some(m => M[m].k === k) && l.every(m => b[m]) && !b['_' + k]) { b['_' + k] = 1; if (!shy) { G.paws(40); s.bag.dust = (s.bag.dust || 0) + 1; G.emit('coatset', { k }); } } }
  };

  /* ---------- small labels ---------- */
  const lab = (m, o = '') => `<span class="mkc k${C.cls(m)} ${o}"><i></i>${M[m].n}</span>`;
  /* the most special marks of a cat, rarest first; plain colours and tiger stripes are not worth a label */
  UI.marks = (c, n = 3, lo = 1, fresh) => { const l = C.best(c).filter(m => M[m] && (C.cls(m) >= lo && !(C.STD[c.breed] || '').includes(m) || fresh && fresh.includes(m))); if (fresh) l.sort((x, y) => fresh.includes(y) - fresh.includes(x)); return l.length ? `<span class="mks">${l.slice(0, n).map(m => lab(m, fresh && fresh.includes(m) ? 'nw' : '')).join('')}${l.length > n ? `<span class="mkc">+${l.length - n}</span>` : ''}</span>` : ''; };
  UI.marksBox = c => { const l = C.best(c).filter(m => M[m]); return `<h3 class="sec">Fell</h3><div class="box mkl">${l.map(m => `<button data-a="mark:${m}">${lab(m)}<span class="sz mut">${G.CLS[C.cls(m)].n}, ${oneIn(m)}</span></button>`).join('')}</div>`; };
  const oneIn = m => `etwa 1 von ${G.money(C.ODDS[m] || 2)}`;
  UI.markOdds = l => l.filter(([m, v]) => M[m] && M[m].k !== 'c' && M[m].k !== 'pt' && m !== 'mack' && v >= .02).slice(0, 6).map(([m, v]) => [M[m].n, v]);
  const GN = { wb: 'Goldband', e: 'Bernstein', dm: 'Karamell', ws: 'Salzlakritz', rn: 'Stichelhaar', ch: 'Charcoal' }, HID = { wb: 1, e: 1, ws: 1 };
  UI.geneRows = c => { const x = C.genes(c); return REC.map((l, i) => { const n = +x[i * 2] + +x[i * 2 + 1]; return n ? `<span>${GN[l]}</span><span class="mut">${n === 2 ? 'ja' : HID[l] ? 'verdeckt' : 'ja'}</span><i>${n === 2 ? '2 von 2' : '1 von 2'}</i>` : ''; }).join(''); };

  /* ---------- the book ---------- */
  const dex = P.dex; P.dex = () => {
    if (UI.tab.dex !== 'coats') return dex(); const b = book(); let h = head('Album', `<span class="sz mut">${C.count()} von ${ALL.length}</span>`) + UI.dexTabs();
    h += '<p class="mut sz" style="margin-bottom:4px">Kein Fell gleicht dem anderen. Nach diesen Merkmalen kannst du Ausschau halten: auf dem Markt, in deinen Würfen und bei jeder Katze, die einzieht.</p>';
    for (const [k, n] of KIND) { const l = of(k).sort((x, y) => (C.ODDS[x] || 0) - (C.ODDS[y] || 0)), g = l.filter(m => b[m]).length; h += `<div class="row sb"><h3 class="sec">${n}</h3><span class="sz mut">${g === l.length ? '<b class="good">Komplett</b>' : `${g} von ${l.length}`}</span></div>${bar(100 * g / l.length)}<div class="g3" style="margin-top:9px">${l.map(m => `<button class="dex ${b[m] ? '' : 'no'}" data-k="mk${m}" data-a="mark:${m}">${b[m] ? pic(C.demo(m)) : `<span class="av">${ic('paw', 'l')}</span>`}<b>${b[m] ? M[m].n : '???'}</b><span class="sz mkr k${C.cls(m)}">1 von ${G.money(C.ODDS[m] || 2)}</span></button>`).join('')}</div>`; }
    return h + '<p class="mut sz" style="margin-top:12px">Jedes neue Merkmal bringt Erfahrung und Pfötchen. Eine volle Seite bringt 40 Pfötchen und Sternenpulver.</p>';
  };
  A.mark = id => { const m = M[id], e = book()[id]; if (!m) return; UI.modal(`<div class="mkp">${e ? pic(C.demo(id), 'big2') : `<span class="av">${ic('paw', 'l')}</span>`}</div><h2>${e ? m.n : 'Noch nicht gesehen'}</h2><p>${m.d}</p><p style="margin:8px 0"><span class="mkc k${C.cls(id)}"><i></i>${G.CLS[C.cls(id)].n}</span> <span class="sz mut">${oneIn(id)} Katzen</span></p><p class="sz mut">${HOW[m.h]}</p>${e && e.n ? `<p class="sz" style="margin-top:8px">Zuerst gesehen bei <b>${esc(e.n)}</b>, ${G.dateOf(e.d).split(',')[0]}</p>` : ''}<div class="act"><button class="b" data-a="shut">Gut</button></div>`, 'n'); };

  /* ---------- the good news ---------- */
  /* a newborn keeps its secret until its basket has been opened */
  const kept = {}; UI.fresh = c => kept[c.id] || [];
  const tell = (c, l) => { const top = l.slice().sort((x, y) => (C.ODDS[y] || 0) - (C.ODDS[x] || 0)), k = C.cls(top[0]); UI.banner({ c, t: `Neu im Fellbuch: ${M[top[0]].n}`, s: top.length > 1 ? `Und ${top.slice(1, 3).map(m => M[m].n).join(', ')}. ${C.count()} von ${ALL.length} gefunden.` : `${C.count()} von ${ALL.length} gefunden.`, k: k > 2 ? 'gold' : '', snd: k > 1 ? 'rare' : 'friend', d: k > 2 ? 6 : 4, go: () => { UI.tab.dex = 'coats'; UI.open('dex'); } }); };
  G.on('coatnew', ({ c, l }) => { if (c.mom && G.age(c) < .2) kept[c.id] = l; else if (UI.live) tell(c, l); });
  G.on('coatset', ({ k }) => UI.banner({ i: 'star', k: 'gold', t: `${KIND.find(x => x[0] === k)[1]}: Seite komplett`, s: 'Alle gefunden. 40 Pfötchen und Sternenpulver für dich.', snd: 'win', d: 7 }));
  const end = A.endreveal; A.endreveal = () => { const r = UI.rv; end(); if (!r) return; const l = r.kits.filter(k => kept[k.id]), all = l.flatMap(k => kept[k.id]); for (const k of l) delete kept[k.id]; if (all.length) tell(l.sort((x, y) => (C.ODDS[C.best(y)[0]] || 0) - (C.ODDS[C.best(x)[0]] || 0))[0], [...new Set(all)]); };
}
