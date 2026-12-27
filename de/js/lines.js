/* Product lines: furniture that is bought once and then grows through five stages. Every stage looks different and does something new. */
{
  const S = () => G.S(), { clamp } = G.util, I = G.I;
  /* stage: id, name, level, coins, parts, what it does, one short line for the list of stages, extra fields */
  const L = (id, n, i, cat, w, d, base, st) => ({ id, n, i, cat, w, d, base, st: st.map(([id, n, lvl, cost, parts, desc, does, o]) => ({ id, n, lvl, cost, parts, desc, does, o: o || {} })) });
  G.LINES = [
    L('pod', 'Kloroboter', 'broom', 'care', 2, 2, { use: 'litter', auto: 1 }, [
      ['pod1', 'Rechen-Klo', 4, 260, 0, 'Jeden Morgen kämmt ein Rechen die Streu durch, ganz von allein.', 'Säubert sich einmal am Tag', { cap: 16, com: 1 }],
      ['litter3', 'Selbst­reinigendes Katzenklo', 8, 900, 2, 'Dreht sich nach jedem Besuch einmal. Niemand muss schaufeln.', 'Säubert sich nach jedem Besuch', { cap: 99, com: 2, turn: 1 }],
      ['pod3', 'Frischluft-Klo', 13, 2100, 4, 'Ein Kohlefilter schluckt den Geruch, für jedes Klo im Haus.', 'Schluckt Gerüche im ganzen Haus', { cap: 99, com: 5, turn: 1, smell: 4 }],
      ['pod4', 'Gesundheits-Klo', 20, 4200, 8, 'Wiegt jeden Gast und bemerkt einen Schnupfen, bevor er losgeht.', 'Weniger Krankheiten, und der Tierarzt kostet ein Drittel weniger', { cap: 99, com: 9, turn: 1, smell: 5, check: .55, vet: .67 }],
      ['pod5', 'Mond-Klo', 29, 8500, 14, 'Packt alles weg und macht Gartenerde daraus. Leuchtet nachts sanft.', 'Jeden Morgen ein frisches Kraut', { cap: 99, com: 16, turn: 1, smell: 8, check: .5, vet: .6, herb: 1, light: 1 }]]),
    L('feed', 'Kluger Futterautomat', 'bowl', 'care', 2, 2, { use: 'eat', auto: 1 }, [
      ['feeder', 'Futterautomat', 6, 520, 0, 'Füllt sich jeden Morgen selbst. Fasst 45 Portionen.', 'Füllt sich jeden Morgen selbst', { cap: 45, com: 1 }],
      ['feed2', 'Portionsautomat', 10, 1100, 2, 'Liest jeden Chip: Runde Katzen bekommen kleinere Portionen und werden schlank. Fasst 60 Portionen.', 'Runde Katzen werden beim Fressen schlank', { cap: 60, com: 3, diet: 1 }],
      ['feed3', 'Frischeautomat', 16, 2600, 4, 'Gekühlt und luftdicht, mit zwei Näpfen. Katzen gehen besser gelaunt vom Tisch. Fasst 80 Portionen.', 'Jede Mahlzeit macht glücklicher', { cap: 80, com: 6, diet: 1, fresh: 1 }],
      ['feed4', 'Partyautomat', 23, 4800, 8, 'Mit Kamera und Essensglocke. Läute, und alle kommen angerannt. Fasst 110 Portionen.', 'Eine Essensglocke, die alle Katzen ruft', { cap: 110, com: 10, diet: 1, fresh: 1.4, bell: 1 }],
      ['feed5', 'Kochroboter', 32, 9800, 14, 'Zwei kleine Arme und eine hohe Mütze. Kocht jeden Morgen etwas Besonderes. Fasst 160 Portionen.', 'Jeden Tag ein Spezialgericht: Alle freuen sich', { cap: 160, com: 18, diet: 1, fresh: 2, bell: 1, chef: 1 }]]),
    L('pantry', 'Vorratsschrank', 'jar', 'care', 2, 1, { one: 1 }, [
      ['pantry1', 'Futterregal', 1, 60, 0, 'Hier wohnen Trockenfutter und Dosen. Platz für 30 Portionen.', 'Platz für 30 Portionen', { hold: 30, com: 1 }],
      ['pantry2', 'Küchenschrank', 5, 320, 2, 'Jetzt passen die großen Säcke hinein, und die sind am günstigsten. Platz für 60 Portionen.', 'Platz für 60 Portionen, große Säcke passen hinein', { hold: 60, com: 3 }],
      ['pantry3', 'Glasvitrine', 10, 980, 4, 'Leo der Briefträger kann morgens Nachschub bringen, wenn du magst. Platz für 120 Portionen.', 'Platz für 120 Portionen, Lieferung am Morgen', { hold: 120, com: 6, bring: 1 }],
      ['pantry4', 'Speisekammer mit Leiter', 17, 2900, 8, 'Wer so viel kauft, bekommt einen Freundschaftspreis. Platz für 220 Portionen.', 'Platz für 220 Portionen, Trockenfutter 5 % billiger', { hold: 220, com: 11, bring: 1, off: .05 }],
      ['pantry5', 'Sternenschrank', 26, 7000, 14, 'Der schönste Schrank der Bero Lane, von innen beleuchtet. Platz für 400 Portionen.', 'Platz für 400 Portionen, Trockenfutter 10 % billiger', { hold: 400, com: 20, bring: 1, off: .1, light: 1 }]]),
    L('fridge', 'Kühlschrank', 'cold9', 'care', 2, 1, { one: 1 }, [
      ['fridge1', 'Kühlbox', 4, 120, 0, 'Für Frisches: Pastete, Pute, Fisch. Platz für 20 Portionen.', 'Platz für 20 frische Portionen', { hold: 20, com: 1 }],
      ['fridge2', 'Kleiner Kühlschrank', 8, 540, 2, 'Summt nachts ein leises Lied. Platz für 40 Portionen.', 'Platz für 40 frische Portionen', { hold: 40, com: 3 }],
      ['fridge3', 'Familienkühlschrank', 13, 1500, 4, 'Leo klingelt, und das Frische wandert direkt hinein. Platz für 80 Portionen.', 'Platz für 80 frische Portionen, Lieferung am Morgen', { hold: 80, com: 6, bring: 1 }],
      ['fridge4', 'Kühlschrank mit Glastür', 20, 3700, 8, 'Man kann hineinschauen, ohne die Kälte herauszulassen. Die Katzen tun das. Stundenlang. Platz für 150 Portionen.', 'Platz für 150 frische Portionen, Frisches 5 % billiger', { hold: 150, com: 12, bring: 1, off: .05, light: 1 }],
      ['fridge5', 'Polarkühlschrank', 29, 8200, 14, 'Drinnen schneit es, und niemand weiß, warum. Platz für 280 Portionen.', 'Platz für 280 frische Portionen, Frisches 10 % billiger', { hold: 280, com: 22, bring: 1, off: .1, light: 1 }]]),
    L('dish', 'Wassernapf', 'drop', 'care', 1, 1, { use: 'drink' }, [
      ['dish1', 'Wassernapf', 1, 12, 0, 'Schlicht, glänzend und immer voll. Katzen trinken am liebsten ein paar Schritte weg vom Futter.', 'Frisches Wasser für alle', { pow: 4, com: 1, wk: 'still' }],
      ['dish2', 'Emaillenapf auf Ständer', 3, 70, 0, 'Etwas höher, damit sich niemand so tief bücken muss.', 'Leichter zu trinken', { pow: 5, com: 2, wk: 'still' }],
      ['dish3', 'Kupferquelle', 9, 420, 2, 'Zwischen den Kieseln steigen winzige Blasen auf.', 'Für Katzen, die sprudelndes Wasser mögen', { pow: 8, com: 4, wk: 'bubble still' }],
      ['dish4', 'Tropfen für Tropfen', 16, 1400, 5, 'Ein Tropfen, dann eine lange Pause, dann noch einer. Manche Katzen schauen eine Stunde lang zu.', 'Für Katzen, die einzelne Tropfen mögen', { pow: 11, com: 8, wk: 'drop still' }],
      ['dish5', 'Mondschale', 24, 3600, 9, 'Über der Schale schwebt eine Kugel aus Wasser. Niemand weiß, wer ihr das beigebracht hat.', 'Jeder Tropfen ist ein kleines Ereignis', { pow: 15, com: 15, wk: 'drop still bubble', check: .85, light: 1 }]]),
    L('wbar', 'Wasserbar', 'drop', 'care', 5, 2, { use: 'drink' }, [
      ['wbar1', 'Wasserbar', 8, 520, 0, 'Vier Näpfe nebeneinander. Niemand muss warten, niemand muss teilen.', 'Vier Katzen trinken gleichzeitig', { pow: 8, com: 4, wk: 'still' }],
      ['wbar2', 'Flaschenbar', 13, 1300, 3, 'Vier große Flaschen, und jede sagt blubb.', 'Blasen für alle, die sie mögen', { pow: 10, com: 7, wk: 'still bubble' }],
      ['wbar3', 'Bambusbach', 20, 3200, 6, 'Das Wasser läuft durch Bambus hinab, von Napf zu Napf.', 'Fließendes Wasser an jedem Platz', { pow: 13, com: 12, wk: 'stream still' }],
      ['wbar4', 'Die vier Quellen', 28, 7200, 11, 'Still, fließend, sprudelnd und Tropfen für Tropfen. Jeder findet seins.', 'Jede Katze findet ihr Lieblingswasser', { pow: 17, com: 20, wk: 'still stream bubble drop', check: .75 }],
      ['wbar5', 'Wasserorgel', 36, 14500, 16, 'Tippe sie an, und das Wasser spielt eine kleine Melodie.', 'Das Lieblingswasser jeder Katze, mit Musik', { pow: 21, com: 32, wk: 'still stream bubble drop', check: .65, light: 1 }]]),
    L('fount', 'Trinkbrunnen', 'drop', 'care', 2, 2, { use: 'drink' }, [
      ['fountain', 'Trinkbrunnen', 4, 240, 0, 'Frisches fließendes Wasser hält alle Katzen gesünder.', 'Fließendes Wasser: gesündere Katzen', { pow: 8, com: 3 }],
      ['fount2', 'Filterbrunnen', 7, 620, 2, 'Du kannst zusehen, wie das Wasser durch drei Filter läuft.', 'Saubereres Wasser, stärkere Wirkung', { pow: 10, com: 5 }],
      ['fount3', 'Wasserfallbrunnen', 12, 1500, 4, 'Eine kleine Klippe mit kleinem Wasserfall und echtem Moos.', 'Katzen kommen zum Lauschen und werden ruhig', { pow: 13, com: 9 }],
      ['fount4', 'Kristallbrunnen', 18, 3300, 8, 'Blaues Licht hält das Wasser makellos.', 'Weniger Bauchweh', { pow: 16, com: 14, check: .8, light: 1 }],
      ['fount5', 'Koi-Quelle', 27, 7200, 14, 'Glas, Licht, Lotusblumen und drei kleine Kois, die ihre Runden drehen.', 'Das beste Wasser von allen', { pow: 20, com: 24, check: .7, light: 1 }]]),
    L('vac', 'Putzroboter', 'broom', 'care', 1, 1, { roam: 1 }, [
      ['vac', 'Saugroboter', 8, 750, 0, 'Fährt durchs Haus und macht alles weg.', 'Macht alles sauber', { com: 1, sp: 1 }],
      ['vac2', 'Kartenroboter', 11, 1500, 2, 'Merkt sich jeden Raum und fährt direkt zum Dreck.', 'Anderthalbmal so schnell', { com: 2, sp: 1.5 }],
      ['vac3', 'Wischroboter', 17, 3000, 4, 'Wischt beim Fahren. Das Fell bleibt länger sauber.', 'Katzen bleiben länger sauber', { com: 5, sp: 1.6, mop: .75 }],
      ['vac4', 'Schatzroboter', 24, 5600, 8, 'Findet Münzen unter den Möbeln und holt sie heraus.', 'Findet alle paar Minuten Münzen', { com: 8, sp: 1.7, mop: .7, find: 1 }],
      ['vac5', 'Staubi', 33, 10500, 14, 'Hat Ohren, einen Schwanz und eine eigene Meinung. Findet Münzen und ab und zu ein Teil.', 'Findet Münzen und Ersatzteile', { com: 15, sp: 1.9, mop: .6, find: 2 }]]),
    L('groom', 'Pflegebogen', 'brush', 'care', 2, 2, { use: 'rub' }, [
      ['groom1', 'Bürstenbogen', 5, 320, 0, 'Katzen laufen durch und bürsten sich selbst. Schnurren inklusive.', 'Katzen bürsten sich selbst', { pow: 1, com: 2 }],
      ['groom2', 'Massagebogen', 9, 780, 2, 'Zwei weiche Rollen drehen sich von allein.', 'Sauberer und anhänglicher', { pow: 1.5, com: 4 }],
      ['groom3', 'Katzensalon', 14, 1900, 4, 'Ein Hauch Fellöl und ein Spiegel, um das Ergebnis zu bewundern.', 'Das Fell glänzt: Bonus bei Katzenshows', { pow: 2, com: 8, gloss: 1 }],
      ['groom4', 'Glanztunnel', 21, 4300, 8, 'Bürsten, Sprühnebel und warmes Licht, eins nach dem anderen.', 'Größerer Show-Bonus', { pow: 2.7, com: 13, gloss: 2, light: 1 }],
      ['groom5', 'Schönheitssalon', 31, 9000, 14, 'Eine goldene Muschel, ringsum Glühbirnen und immer nur ein sehr wichtiger Gast.', 'Der größte Show-Bonus', { pow: 3.6, com: 22, gloss: 3, light: 1 }]]),
    L('warm', 'Warmes Bett', 'moon', 'rest', 2, 2, { use: 'sleep', spots: 1 }, [
      ['warm1', 'Heizkissen', 4, 140, 0, 'Ein flaches Kissen, immer so warm wie ein Schoß.', 'Warm: Katzen erholen sich schneller', { pow: 1.4, com: 2 }],
      ['warm2', 'Warmer Donut', 6, 420, 2, 'Tief, rund und von unten beheizt.', 'Tieferer Schlaf', { pow: 1.8, com: 5 }],
      ['warm3', 'Schnurrbett', 11, 1300, 4, 'Schnurrt ganz leise mit. Katzen wachen auf und mögen alle ein bisschen mehr.', 'Katzen wachen anhänglicher auf', { pow: 2.2, com: 8, purr: 1 }],
      ['warm4', 'Massagekapsel', 17, 3400, 8, 'Ein weiches Ei mit warmer Massage. Gut für alte Knochen.', 'Heilt im Schlaf', { pow: 2.7, com: 13, purr: 1.3, heal: 1, hide: 1 }],
      ['warm5', 'Sternenkapsel', 25, 7600, 14, 'Eine Kuppel voller Sterne. Der beste Schlaf der Bero Lane.', 'Der tiefste Schlaf im Haus', { pow: 3.3, com: 23, purr: 1.8, heal: 1.8, hide: 1, light: 1 }]]),
    L('nest', 'Wurfkiste', 'baby', 'rest', 3, 3, { use: 'sleep', nest: 1, spots: 3 }, [
      ['nest', 'Wurfkiste', 1, 120, 0, 'Ein kuscheliges Nest für Mütter und Neugeborene. Kätzchen von hier sind gesünder.', 'Gesündere Neugeborene', { pow: 1.4, com: 2, care: 0 }],
      ['nest2', 'Warme Wurfkiste', 4, 300, 2, 'Eine warme Steppdecke und hohe Wände. Niemand friert.', 'Hält Kätzchen warm und stark', { pow: 1.6, com: 4, care: 1 }],
      ['nest3', 'Wurfkiste mit Nachtlicht', 8, 900, 4, 'Eine kleine Mondlampe für die ersten dunklen Nächte.', 'Kätzchen fassen schneller Vertrauen', { pow: 1.8, com: 7, care: 2, light: 1 }],
      ['nest4', 'Wurfkiste mit Schlaflied', 14, 2400, 8, 'Filzsterne drehen sich darüber zu einer ganz leisen Melodie.', 'Glücklichere Mütter, munterere Kätzchen', { pow: 2, com: 12, care: 3, light: 1 }],
      ['nest5', 'Mondwiege', 21, 5800, 14, 'Eine Mondsichel, ein paar Wolken und die kleinsten Katzen der Welt.', 'Der beste Start, den ein Kätzchen haben kann', { pow: 2.3, com: 22, care: 4, light: 1 }]]),
    L('tower', 'Wachsender Kratzbaum', 'room', 'toy', 3, 3, { use: 'climb' }, [
      ['tower1', 'Kleiner Ausguck', 3, 130, 0, 'Zwei Plattformen und ein Kratzstamm. Er wächst mit deinen Katzen.', 'Zwei Sitzplätze', { pow: 1.4, spots: 2, com: 3 }],
      ['tower2', 'Kratzbaum mit Höhle', 5, 420, 2, 'Eine Etage mehr und unten eine Höhle.', 'Drei Sitzplätze', { pow: 1.7, spots: 3, com: 6 }],
      ['tower3', 'Kratzbaum mit Hängematte', 9, 1100, 4, 'Eine Hängematte mit Aussicht und Blätter bis ganz nach oben.', 'Vier Sitzplätze', { pow: 2, spots: 4, com: 10 }],
      ['tower4', 'Kratzbaum mit Glasnest', 15, 2800, 8, 'Ganz oben eine Glaskugel. Pfoten von unten inklusive.', 'Fünf Plätze, einer davon aus Glas', { pow: 2.4, spots: 5, com: 16 }],
      ['tower5', 'Wolkenturm', 22, 6500, 14, 'Wolken, Laternen, ein Regenbogen. Niemand in der Bero Lane hat einen höheren.', 'Der Lieblingsplatz jeder Katze', { pow: 3, spots: 5, com: 28, light: 1 }]]),
    L('bot', 'Spielroboter', 'laser', 'toy', 2, 2, { use: 'watch', pawy: 1 }, [
      ['bot1', 'Federroboter', 6, 210, 0, 'Wedelt mit einer Feder und wird nie müde.', 'Spielt mit deinen Katzen', { pow: 2, com: 2 }],
      ['bot2', 'Laserroboter', 10, 900, 2, 'Lässt einen roten Punkt über den Boden tanzen.', 'Ein tanzender Punkt: mehr Spaß', { pow: 2.5, com: 4 }],
      ['bot3', 'Leckerli-Roboter', 15, 2200, 4, 'Gut gefangen? Dann fällt etwas Leckeres heraus.', 'Jeden Morgen zwei Leckerli für deine Tasche', { pow: 2.9, com: 8, treat: 2 }],
      ['bot4', 'Blasenroboter', 22, 4600, 8, 'Pustet Katzenminze-Blasen durchs ganze Zimmer.', 'Blasen heitern alle in der Nähe auf', { pow: 3.3, com: 13, treat: 3, bubble: 1 }],
      ['bot5', 'Traumprojektor', 30, 9400, 14, 'Fische aus Licht schwimmen über den Boden.', 'Das beste Spielzeug im Haus', { pow: 4, com: 24, treat: 4, bubble: 1, light: 1 }]]),
    L('wheel', 'Katzenrad', 'rot', 'toy', 4, 2, { use: 'run' }, [
      ['wheel1', 'Bambusrad', 9, 640, 0, 'Leise, leicht und gut für die Taille.', 'Hält Katzen schlank', { pow: 2, com: 3 }],
      ['wheel', 'Laufrad', 12, 1300, 2, 'Der beste Weg, eine runde Katze schlank zu machen.', 'Mehr Spaß, mehr Bewegung', { pow: 2.4, com: 5 }],
      ['wheel3', 'Lichterrad', 19, 3200, 4, 'Je schneller die Katze, desto heller die Lichter.', 'Leuchtet bei jedem Schritt', { pow: 2.9, com: 9 }],
      ['wheel4', 'Stromrad', 28, 6400, 8, 'Läuft mit Katzenkraft und versorgt die Laternen der Straße.', 'Jeder Lauf bringt Münzen', { pow: 3.2, com: 14, watt: 1 }],
      ['wheel5', 'Regenbogenrad', 36, 12000, 14, 'Lässt einen Regenbogen in der Luft zurück. Die Wissenschaft rätselt.', 'Bringt doppelt so viel', { pow: 4, com: 26, watt: 2, light: 1 }]]),
    L('reef', 'Aquarium', 'fish', 'decor', 3, 1, { use: 'watch' }, [
      ['fish', 'Aquarium', 8, 680, 0, 'Katzenfernsehen. Läuft immer.', 'Katzenfernsehen', { pow: 1.2, com: 12 }],
      ['reef2', 'Korallenriff', 12, 1500, 2, 'Platz für die Fische, die du im Teich fängst.', 'Fische aus deinem Teich ziehen ein', { pow: 1.7, com: 16, pond: 1 }],
      ['reef3', 'Versunkenes Schloss', 18, 3400, 4, 'Im linken Turm wohnt etwas.', 'Mehr zu sehen, längere Besuche', { pow: 2.2, com: 22, pond: 1 }],
      ['reef4', 'Quallenlagune', 26, 6800, 8, 'Leuchtet im Dunkeln. Drei Lampen können aus bleiben.', 'Beruhigt nachts den ganzen Raum', { pow: 2.7, com: 30, pond: 1, light: 1 }],
      ['reef5', 'Waltraum', 35, 13000, 14, 'Der Wal ist sehr klein. Sag es dem Wal nicht.', 'Das Schönste im ganzen Laden', { pow: 3.4, com: 44, pond: 1, light: 1 }]]),
    L('air', 'Frischluftturm', 'leaf', 'care', 1, 1, {}, [
      ['air1', 'Frischluftturm', 11, 800, 0, 'Summt leise und frisst schlechte Gerüche.', 'Weniger Gerüche', { com: 3, smell: 2 }],
      ['air2', 'Grüner Filter', 16, 1700, 2, 'Echtes Moos erledigt die halbe Arbeit.', 'Gerüche verschwinden doppelt so schnell', { com: 6, smell: 4 }],
      ['air3', 'Niesstopper', 23, 3900, 4, 'Gäste mit juckender Nase können endlich hereinkommen.', 'Mehr Käufer besuchen dich', { com: 10, smell: 5, buyers: 1 }],
      ['air4', 'Waldbrise', 30, 7400, 8, 'Riecht nach Birkenholz im Regen. Alle werden ruhiger.', 'Katzen streiten weniger', { com: 17, smell: 7, buyers: 1, calm: .6 }],
      ['air5', 'Kleine Wolke', 38, 14000, 14, 'Es ist eine echte Wolke. Wir haben gefragt. Es gefällt ihr hier.', 'Mehr Käufer, keine Gerüche, kein Streit', { com: 30, smell: 12, buyers: 2, calm: .4, light: 1 }]]),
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
  G.upErr = it => { const n = next(it.id), s = S(); if (!n) return 'Voll ausgebaut'; if (s.lvl < n.lvl) return `Level ${n.lvl}`; if (s.coins < n.cost) return `${G.money(n.cost)} Münzen nötig`; if (G.ar().parts < n.parts) return `${n.parts} Teile nötig`; return ''; };
  G.upItem = it => {
    const e = G.upErr(it), n = next(it.id); if (e) { G.toast(!n ? 'Besser geht es nicht.' : `Noch nicht: ${G.low(e)}.`, 'bad'); G.emit('sound', 'no'); return false; }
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
  G.on('newday', () => { const s = S(), h = G.perk('herb'), t = G.perk('treat'), n = []; if (h && s.lf) { s.lf.herb = (s.lf.herb || 0) + h; n.push('ein frisches Kraut'); } if (t) { s.bag.treat = (s.bag.treat || 0) + t; n.push(`${t} Leckerli`); } if (G.perk('chef')) { for (const c of s.cats) if (!c.away && G.age(c) > 2) { c.n.fun = Math.min(100, c.n.fun + 14); c.n.love = Math.min(100, c.n.love + 8); } n.push('ein besonderes Frühstück für alle'); } if (s.ar) s.ar.fd = 0; if (n.length) G.emit('morning', n); });
  /* the dinner bell: everybody who is awake and allowed comes running */
  G.ringBell = it => { let k = 0; for (const c of S().cats) { const a = !c.away && !c.pen && G.age(c) > 3 && G.agents.get(c.id); if (!a || a.st === 'held' || a.lab || a.load || a.row || ['petted', 'labour', 'nurse', 'treat', 'eat', 'litter'].includes(a.k) || G.house.zone(a.x, a.z) !== G.house.zone(it.x, it.z)) continue; if (G.callTo(c, it, k)) k++; } G.emit('bell', { it, k }); return k; };

  /* numbers other parts of the game ask for */
  G.ON_LINES = () => {
    const rs = G.resale; G.resale = it => I[it.id].line ? Math.round(G.paid(it.id) * .6) : rs(it);
    const sh = G.showScore; G.showScore = c => { const o = sh(c); if (c.glow > S().day) o.Grooming = Math.min(20, o.Grooming + (c.glo || 1) * 1.4); return o; };
  };
}
