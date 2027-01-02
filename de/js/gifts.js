/* The nine gifts of a cat, one for each of its nine lives. A cat learns a gift in the room that belongs to it: a little by itself, a lot when somebody plays along.
   c.gf = { bloom: 1.4, … }  below 1 it is still learning, from 1 the gift is awake, from 2 it is sure of it, 3 is master
   c.gt = 'flow'             a talent from its parents (cats without one have a talent of their own, from their seed)
   c.gd = [day, { bloom: .4 }]  how much it has learned today
   S.gv = { first, pr: pairs seen, dr: dreams caught, … }  everything may be missing. What is shown: js/giftfx.js, the pages: js/giftui.js */
{
  const R9 = G.R9, { rnd, clamp, pick } = G.util, S = () => G.S(), AG = G.agents;
  const L = [
    { id: 'bloom', n: 'Grüne Pfoten', room: 'moss', c: '#6fae4e', ic: 'gbloom', m: [76, 79, 83, 88], d: 'Wo diese Katze geht, wachsen Blumen.', how: 'Lass sie über das Moos laufen, während du Blumen wachsen lässt.', s: ['Ein paar Gänseblümchen in jedem Pfotenabdruck', 'Mehr Blumen, auch Tulpen', 'Sie läuft in Herzen und Spiralen, und die bleiben lange'] },
    { id: 'flow', n: 'Flüssig', room: 'glass', c: '#5fb9cf', ic: 'gflow', m: [72, 69, 67, 76], d: 'Sie schmilzt zu einer Pfütze, fließt davon und steht woanders wieder auf.', how: 'Gläser, Schalen und die Glasrutsche: Wer oft genug hineinpasst, weiß, wie es geht.', s: ['Sie schmilzt und steht wieder auf', 'Sie fließt quer durchs Zimmer', 'Sie spritzt in die Luft und landet als Katze'] },
    { id: 'float', n: 'Schweben', room: 'bubble', c: '#f08bb4', ic: 'gfloat', m: [79, 84, 88, 91], d: 'Sie setzt sich hin, und dann ist der Boden weiter weg als vorher.', how: 'Ein Flug in einer großen Seifenblase ist der beste Lehrer.', s: ['Sie steigt bis auf Tischhöhe', 'Sie dreht sich in der Luft, ganz langsam', 'Sie fliegt eine Runde über alle Köpfe'] },
    { id: 'dream', n: 'Sichtbare Träume', room: 'dream', c: '#9a86d8', ic: 'gdream', m: [67, 72, 76, 79], d: 'Über ihrem Kopf siehst du, wovon sie träumt. Tippe auf den Traum, um ihn zu fangen.', how: 'Schlafen. Es ist die leichteste Gabe von allen, und Katzen wissen das.', s: ['Eine kleine Wolke über dem Schläfer', 'Seltene Träume kommen öfter', 'Zwei Träume in einem Schläfchen'] },
    { id: 'size', n: 'Groß und klein', room: 'sizes', c: '#e8775a', ic: 'gsize', m: [60, 67, 72, 84], d: 'So groß wie ein Pony oder so klein wie eine Maus. Sie entscheidet schneller als du.', how: 'Ein Schluck aus der großen Schale, einer aus der kleinen, und Vorsicht mit dem Kopf.', s: ['Ein bisschen größer, ein bisschen kleiner', 'Richtig groß, richtig klein', 'So groß, dass in der Küche die Tassen klirren'] },
    { id: 'hat', n: 'Rein und raus aus dem Hut', room: 'hats', c: '#7a5bc4', ic: 'ghat', m: [71, 74, 78, 83], d: 'Hier rein, dort raus. Den Weg dazwischen hat noch niemand gesehen.', how: 'Sie muss in die Hüte klettern. Was darin passiert, geht nur sie etwas an.', s: ['In den einen Hut hinein und aus dem anderen heraus', 'Sie schaut erst einmal heraus, wer da ist', 'Drei Hüte, und du darfst raten, welcher'] },
    { id: 'moon', n: 'Mondsprung', room: 'moon', c: '#a9b6cc', ic: 'gmoon', m: [64, 71, 76, 83], d: 'Sie springt, als wäre der Boden der Mond: sehr hoch und sehr langsam.', how: 'Im Mondstaub springen. Das Herunterkommen ist der Teil, den man üben muss.', s: ['Ein langer, langsamer Sprung', 'Höher, und mit Überschlag', 'Drei Sprünge, und Sterne hinterher'] },
    { id: 'wall', n: 'Wandlaufen', room: 'turn', c: '#e2a53c', ic: 'gwall', m: [62, 69, 74, 81], d: 'Die Wand ist nur ein Boden, der steht.', how: 'Dreh das große Rad und lass sie laufen. Irgendwann merkt sie nicht mehr, wo oben ist.', s: ['Die Wand hinauf und wieder herunter', 'Sie legt sich eine Weile an die Wand', 'Eine Runde durch die Luft, ganz ohne Wand'] },
    { id: 'fade', n: 'Verschwinden', room: 'smile', c: '#c25fa0', ic: 'gfade', m: [75, 74, 70, 82], d: 'Erst geht der Schwanz, dann die Katze. Das Lächeln bleibt noch ein bisschen.', how: 'Im krummen Baum sitzen und schauen, als wäre man nicht da.', s: ['Sie verblasst und kommt wieder', 'Das Lächeln bleibt in der Luft', 'Sie taucht an einer anderen Stelle wieder auf'] },
  ], D = {}; for (const g of L) D[g.id] = g;
  const X = G.gifts = { L, D, fast: 0 };
  const sv = X.sv = () => { const s = S(); return s.gv || (s.gv = { first: {}, pr: {}, dr: {}, n: 0 }); }, day = () => Math.floor(S().day), half = G.half9 || (x => x);

  X.v = (c, k) => c.gf && c.gf[k] || 0; X.step = (c, k) => Math.min(3, Math.floor(X.v(c, k) + 1e-6));
  X.of = c => c.gf ? L.filter(g => X.step(c, g.id) >= 1) : []; X.count = c => X.of(c).length; X.sum = c => c.gf ? L.reduce((n, g) => n + X.step(c, g.id), 0) : 0;
  X.open = k => !!R9.lvl(D[k].room); X.any = () => L.some(g => X.open(g.id)); X.started = () => !!(S().gv && Object.keys(S().gv.first).length);
  /* every cat has one gift that comes easily to it */
  const seeded = c => L[Math.floor(Math.abs(Math.sin((c.seed ? c.seed[0] * 3.7 + c.seed[2] * 1.9 : c.id) + 5.3)) * 997) % L.length].id; X.talent = c => c.gt && D[c.gt] ? c.gt : seeded(c);
  X.can = c => G.age(c) >= 2 && !c.pen;
  X.have = k => S().cats.filter(c => X.step(c, k) >= 1);

  /* ---------- learning ----------
     how fast: a cat that only lives there needs days, one that is played with needs one sitting. There is a limit for every day, and it is generous for the very first one */
  const hall = () => R9.lvl('nine') ? 1.5 : 1, LIM = [1, .5, .34];
  X.left = (c, k) => { const v = X.v(c, k); if (v >= 3) return 0; const st = Math.floor(v), q = c.gd && c.gd[0] === day() ? c.gd[1][k] || 0 : 0; return Math.max(0, (sv().first[k] ? LIM[st] * hall() * (X.talent(c) === k ? 1.5 : 1) : 1.1) - q); };
  X.learn = (c, k, n, by) => {
    if (!D[k] || !X.open(k) || !X.can(c)) return 0; const v0 = X.v(c, k); if (v0 >= 3) return 0; const a = G.age(c), st = Math.floor(v0);
    n *= [1, .55, .36][st] * (X.talent(c) === k ? 1.8 : 1) * (a < 9 ? 1.25 : 1) * (by && !sv().first[k] ? 2.2 : 1) * hall(); n = Math.min(n, X.left(c, k)); if (n <= 0) return 0;
    if (!c.gd || c.gd[0] !== day()) c.gd = [day(), {}]; c.gd[1][k] = +((c.gd[1][k] || 0) + n).toFixed(4); c.gf = c.gf || {}; const v = c.gf[k] = +Math.min(3, v0 + n).toFixed(4); if (Math.floor(v) > st) woke(c, k, Math.floor(v)); return n;
  };
  const woke = (c, k, st) => {
    const g = D[k], s = S(), q = sv(), first = st === 1 && !q.first[k]; if (first) { q.first[k] = c.id; q.t = s.day; if (G.paws) G.paws(40); G.addXp(G.xpRate ? Math.round(G.xpRate(s.lvl) * 1.5) : 150, 'Home', c); }
    else if (G.few('gift', 5)) { if (G.paws) G.paws(st === 3 ? 15 : 6); G.addXp(20 + 15 * st, 'Home', c); } c.n.love = Math.min(100, c.n.love + 12); c.n.fun = Math.min(100, c.n.fun + 15);
    G.emit('gift', { c, k, st, first, g });
  };

  /* living in the room of a gift teaches a little, using the thing in it teaches more. Once a second is enough */
  let tick = 0; X.live = dt => {
    if ((tick += dt) < 1) return; const d = tick; tick = 0; if (!X.any()) return;
    for (const c of S().cats) { const a = AG.get(c.id); if (!a || c.away || c.pen || a.st !== 'do' && a.st !== 'kit') continue; const R = G.house.roomAt(a.x, a.z), m = R && R.gift; if (!m || m === 'all' && !c.gf) continue;
      const k = m === 'all' ? null : m; if (k) { const on = k === 'dream' ? G.ASLEEP[a.pose] ? 3 : .25 : a.k === 'fly9' ? 4.5 : a.it && a.it.id.startsWith((R.id === 'bubble' ? 'bub' : R.id) + '_') ? 3.2 : 1; X.learn(c, k, d / 620 * on); } else for (const g of L) if (X.step(c, g.id) >= 1) X.learn(c, g.id, d / 1500); }
  };

  /* ---------- what the gifts are good for ---------- */
  /* a cat with gifts is worth more: two hundredths for every step, never more than a third */
  X.worth = c => Math.min(.34, X.sum(c) * .02); { const v0 = G.value; G.value = c => { const k = c.gf ? X.worth(c) : 0; return k ? Math.round(v0(c) * (1 + k)) : v0(c); }; }
  /* kittens: one gift of their parents stays in the family */
  X.chance = () => R9.lvl('nine') ? R9.v('nine') / 100 : .25; X.pool = (m, d) => L.filter(g => X.step(m, g.id) >= 1 || d && X.step(d, g.id) >= 1).map(g => g.id);
  G.on('birth', ({ mom, kits }) => { if (!mom || !kits || !kits.length) return; const s = S(), d = kits[0] && s.cats.find(x => x.id === kits[0].dad), p = X.pool(mom, d); if (!p.length) return; for (const k of kits) if (rnd() < X.chance()) { const both = d ? p.filter(g => X.step(mom, g) >= 1 && X.step(d, g) >= 1) : []; k.gt = both.length && rnd() < .6 ? pick(both) : pick(p); } });

  /* ---------- who shows something ---------- */
  X.free = (c, a = AG.get(c.id)) => !!(a && !c.away && !c.pen && !c.ill && !c.court && c.n.food > 22 && c.n.energy > 8 && G.kits.free(a) && !a.lab && !a.e9 && G.house.isOpen(a.x, a.z));
  X.best = c => { const l = X.of(c); if (!l.length) return null; const w = l.map(g => ({ g, w: (X.step(c, g.id) + (X.talent(c) === g.id ? 1 : 0)) * (c.gl9 === g.id ? .25 : 1) })); let r = rnd() * w.reduce((n, x) => n + x.w, 0); for (const x of w) if ((r -= x.w) <= 0) return x.g.id; return w[0].g.id; };
}
