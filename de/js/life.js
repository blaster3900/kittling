/* The long game: real days, stamps, wishes, friendship, adventures, neighbours, letters, weeks and seasons.
   Nothing here is ever taken away for not playing: rewards wait, streaks do not exist, travellers are always safe. No graphics in here. */
{
  const { rnd, ri, pick, clamp, wpick } = G.util, S = () => G.S(), HR = 36e5;
  G.clock = () => Date.now();
  /* a real day starts at four in the morning, so a late evening still belongs to the day before */
  const local = t => t - new Date(t).getTimezoneOffset() * 6e4 - 4 * HR, dayNo = (t = G.clock()) => Math.floor(local(t) / 864e5), weekNo = (t = G.clock()) => Math.floor((dayNo(t) + 3) / 7);
  const L = G.life = { dayNo, weekNo }; const F = () => S().lf;
  const fresh = () => ({ v: 1, d: 0, days: 0, stamps: { n: 2, card: 1 }, mail: [], paws: 0, wish: { l: [], n: 0 }, trips: [], tn: 0, cards: {}, souv: {}, fits: {}, have: {}, herb: 0, st: { ch: 0, base: {}, on: 0 }, built: {}, nb: {}, wk: { w: 0, p: 0, g: [0, 0, 0], lg: 0, r: [], cap: {} }, mom: {}, mast: {}, sea: {}, homes: [], tot: { wish: 0, trip: 0, wgift: 0 }, open: {}, cap: 0, tips: 1, buyers: 0, stars: 0, maxfr: 0, maxgen: 0, td: null, nid: 1 });
  G.lf = F;
  /* called for every new or loaded game */
  G.lifeInit = () => { G.arInit(); const s = S(), f = fresh(); s.lf = s.lf ? { ...f, ...s.lf } : f; for (const k of ['tot', 'wk', 'st', 'stamps', 'wish']) s.lf[k] = { ...f[k], ...s.lf[k] }; for (const c of s.cats) if (c.fr == null) c.fr = Math.round((c.bond || 0) * 1.5); for (const c of s.cats) if (c.away && c.away.trip && !s.lf.trips.some(t => t.id === c.away.trip)) c.away = null; effects(); };
  const effects = () => { const f = F(), b = f.built; f.cap = (b.beds ? 1 : 0) + (b.tree ? 1 : 0) + (b.cherry ? 1 : 0); f.buyers = (b.lamps ? 2 : 0) + (b.cherry ? 2 : 0); f.tips = b.band ? 1.5 : 1; };
  G.paws = (n, x, y) => { const f = F(); f.paws = Math.max(0, f.paws + n); G.emit('paws', { n }); };
  const mail = o => { const f = F(); f.mail.push({ id: f.nid++, d: dayNo(), ...o }); G.emit('mail', o); };
  G.mail = mail;
  const bag = (id, n) => { S().bag[id] = (S().bag[id] || 0) + n; };

  /* ---------- one new thing at a time ---------- */
  const OPEN = [
    ['mail', () => S().tut >= 3 || S().lvl >= 2], ['step', () => S().stats.born > 0 || S().lvl >= 4], ['puz', () => S().stats.born > 0 && S().lvl >= 3 || S().lvl >= 5], ['wish', () => S().tut >= 6 || S().lvl >= 3], ['trip', () => S().lvl >= 2 && S().stats.born > 0 || S().lvl >= 4], ['story', () => S().tut >= 7 || S().lvl >= 3], ['attic', () => F().paws >= 8 || F().tot.wish > 0], ['mom', () => S().lvl >= 3], ['nb', () => Object.values(F().nb).some(n => n.l > 0)], ['week', () => S().lvl >= 7], ['pals', () => S().stats.born >= 3 && S().lvl >= 4], ['rid', () => S().lvl >= 6 && S().stats.born >= 4], ['mast', () => S().lvl >= 9], ['league', () => S().lvl >= 11],
  ];
  const is = G.isOpen = k => !!F().open[k];
  let gapT = 0; const opening = dt => { gapT -= dt; if (gapT > 0) return; for (const [k, f] of OPEN) if (!is(k) && f()) { F().open[k] = 1; gapT = 100; if (k === 'mail') today(); if (k === 'wish') fillWishes(); if (k === 'story') tellStory(); if (k === 'week') newWeek(); if (k === 'rid' && L.dreamTick) L.dreamTick(); G.emit('opened', k); return; } };

  /* ---------- a new real day ---------- */
  const STAMP = [null, { paws: 6, coins: 1 }, { treat: 8, paws: 3 }, { paws: 9 }, { herb: 4, paws: 3 }, { vitamin: 1, paws: 5 }, { paws: 12, coins: 2 }, { big: 1 }];
  const today = () => {
    const f = F(), d = dayNo(); if (!is('mail') || f.d >= d && f.d - d < 2) return; const gap = f.d && f.d < d ? d - f.d : 1; f.d = d; f.days++;
    f.stamps.n++; const n = Math.min(7, f.stamps.n); mail({ k: 'stamp', n, card: f.stamps.card, give: STAMP[n] }); if (n >= 7) { f.stamps.n = 0; f.stamps.card++; }
    if (gap > 1) mail({ k: 'kept', n: Math.min(gap - 1, 3), gap, give: { paws: 5 * Math.min(gap - 1, 3), treat: 3 * Math.min(gap - 1, 3) } });
    f.td = { d, sold: S().stats.sold, born: S().stats.born, earned: S().stats.earned, wish: 0, trip: 0, lvl: S().lvl };
    if (is('wish')) fillWishes(); if (is('week')) newWeek();
    if (f.homes.length && f.days > 1 && G.rnd() < .75) { const h = f.homes.splice(ri(0, f.homes.length - 1), 1)[0]; mail({ k: 'home', c: h.c, who: h.who, t: pick(G.HOMES).replace(/\{c\}/g, h.c.name), give: { coins: 1, paws: 2 } }); }
    const th = L.theme(); if (th && !f.sea[th.id]) { f.sea[th.id] = d; mail({ k: 'season', th: th.id, give: { paws: 10 } }); } G.emit('realday', { d, gap });
  };
  L.theme = (t = G.clock()) => { const d = new Date(t), v = d.getMonth() * 100 + d.getDate(); return G.THEMES.find(x => { const a = x.from[0] * 100 + x.from[1], b = x.to[0] * 100 + x.to[1]; return a <= b ? v >= a && v <= b : v >= a || v <= b; }) || null; };
  /* while the lane celebrates, the garden wears the right season */
  { const s0 = G.season, M = { winter: 3, spring: 0, summer: 1, pumpkin: 2 }; let at = 0, v = null; G.season = () => { const n = G.clock(); if (n - at > 3e4 || n < at) { at = n; const t = L.theme(); v = t && M[t.id] !== undefined ? M[t.id] : null; } return v ?? s0(); }; }
  L.nextTheme = () => { const y = new Date(G.clock()); let b = null; for (const t of G.THEMES) { let d = new Date(y.getFullYear(), t.from[0], t.from[1]); if (d <= y) d = new Date(y.getFullYear() + 1, t.from[0], t.from[1]); if (!b || d < b.d) b = { t, d }; } return { ...b, in: Math.ceil((b.d - y) / 864e5) }; };
  /* opening a letter or a parcel: hands out what is inside and says what it was */
  G.openMail = m => {
    const f = F(); f.mail = f.mail.filter(x => x !== m); const g = m.give || {}, out = [], unit = 20 + S().lvl * 14;
    if (g.big) { const free = G.FITS.filter(x => !f.fits[x.id] && x.cost && !((x.lvl || 1) > S().lvl) && (!x.sea || f.sea[x.sea])), fit = free.length ? free.sort((a, b) => a.cost - b.cost)[ri(0, Math.min(5, free.length - 1))] : null; G.paws(30); bag('dust', 1); out.push(['paw', '30 Pfötchen'], ['star', 'Sternenpulver']); if (fit) { f.fits[fit.id] = 1; out.push(['hat', fit.n, fit.id]); } else { G.paws(20); out.push(['paw', '20 weitere Pfötchen']); } }
    if (g.coins) { const n = Math.round(g.coins * unit); G.earn(n, 'Post'); out.push(['coin', G.money(n) + ' Münzen']); } if (g.cash) { G.earn(g.cash, 'Post'); out.push(['coin', G.money(g.cash) + ' Münzen']); }
    if (g.paws) { G.paws(g.paws); out.push(['paw', `${g.paws} Pfötchen`]); } if (g.herb) { f.herb += g.herb; out.push(['leaf', `${g.herb} Kräuter`]); }
    for (const k of ['treat', 'vitamin', 'milk', 'coatoil', 'dust']) if (g[k]) { bag(k, g[k]); out.push([{ treat: 'fish', vitamin: 'health', milk: 'drop', coatoil: 'brush', dust: 'star' }[k], g[k] > 1 ? `${g[k]} ${G.SUP[k].n.toLowerCase()}` : G.SUP[k].n]); }
    if (g.fit && !f.fits[g.fit]) { f.fits[g.fit] = 1; out.push(['hat', G.FIT[g.fit].n, g.fit]); } if (g.item) { f.have[g.item] = (f.have[g.item] || 0) + 1; out.push(['shop', G.I[g.item].n]); }
    if (m.k === 'story') f.st.on = 1; G.emit('mail', null); return out;
  };

  /* ---------- while you were away ---------- */
  L.wake = ms => {
    const s = S(), f = F(), h = ms / HR; if (ms < 20 * 6e4 || !s.started) return null; const r = { ms, lines: [], cats: [] }, home = s.cats.filter(c => !c.away);
    for (const it of s.items) { const I = G.I[it.id]; if (I.use === 'eat') it.st = Math.max(it.st, I.cap * .8); if (I.use === 'litter') it.st = Math.min(it.st, I.cap * .15); } s.mess = s.mess.slice(0, h > 3 ? 1 : 2);
    let healed = 0, grown = []; for (const c of home) { for (const k in c.n) c.n[k] = Math.max(c.n[k], k === 'love' ? 48 : 74); c.happy = Math.max(c.happy, 62); c.hp = Math.max(c.hp, 70); if (c.ill && h > 8 && c.ill.id !== 'joints') { c.ill = null; healed++; } const a = G.age(c); if (a < G.BREED_AGE) { c.bonus = (c.bonus || 0) + Math.min(G.LIFE, h / 8 * G.LIFE); if (Math.floor(G.age(c)) > Math.floor(a)) grown.push(c); G.emit('regrow', c); } }
    r.lines.push(['bowl', `${pick(['Omi Joan', 'Bauer Dell', 'Leo der Briefträger'])} hat vorbeigeschaut: Näpfe voll, Klos sauber, alle geknuddelt.`]);
    if (grown.length) r.lines.push(['baby', grown.length === 1 ? `${grown[0].name} ist gewachsen.` : `${grown.length} Kätzchen sind gewachsen.`]); if (healed) r.lines.push(['health', healed === 1 ? 'Ein Patient ist wieder gesund.' : `${healed} Patienten sind wieder gesund.`]);
    const jar = Math.round(Math.min(h, G.R9 ? G.R9.jar() : 10) * (4 + s.lvl * 5)); if (jar > 4) { G.earn(jar, 'Honesty jar'); r.jar = jar; r.lines.push(['coin', `In der Kasse am Tor liegen ${G.money(jar)} Münzen.`]); }
    const big = home.filter(c => G.age(c) > 4); if (big.length > 1) { const seen = new Set(); for (let i = 0; i < Math.min(2, 1 + Math.floor(h / 6)); i++) { const a = pick(big), b = pick(big.filter(c => c !== a)), t = pick(G.TALES); if (seen.has(t)) continue; seen.add(t); r.lines.push(['paw', t.replace(/\{a\}/g, a.name).replace(/\{b\}/g, b.name)]); if (t.includes('{b}')) { const k = [a.id, b.id].sort((x, y) => x - y).join('-'); s.rel[k] = Math.min(100, (s.rel[k] || 0) + 6); } } }
    const n = Math.min(3, Math.floor(h / 2.5) + (h > 1 ? 1 : 0)); r.gifts = n; if (n) { r.lines.push(['gift', n === 1 ? 'Auf dem Boden wartet ein Geschenk.' : `Auf dem Boden warten ${n} Geschenke.`]); G.emit('leavegifts', n); }
    const best = big.sort((a, b) => (b.fr || 0) - (a.fr || 0)).slice(0, 3); r.cats = best; for (const c of best) befriend(c, 1.5); r.long = h > 20; return r;
  };

  /* ---------- friendship ---------- */
  G.FRLV = [0, 8, 22, 45, 80, 130, 200, 300, 430, 600, 800]; G.FRN = ['Neu hier', 'Neugierig auf dich', 'Kommt, wenn du rufst', 'Vertraut dir', 'Zeigt den Bauch', 'Gut befreundet', 'Eng befreundet', 'Herzensfreund', 'Familie', 'Seelenverwandt', 'Freund fürs Leben'];
  G.FRP = ['', 'Kommt, wenn du rufst', 'Bringt öfter Geschenke', 'Bereit für lange Abenteuer', 'Bessere Ergebnisse bei Shows', 'Bringt mehr von Abenteuern mit', 'Kätzchen erben ein schöneres Fell', 'Begrüßt dich an der Tür', 'Noch schönere Kätzchen', 'Findet seltene Schätze', 'Wird nie alt und bekommt ein goldenes Medaillon'];
  const lvOf = p => { let l = 0; while (l < 10 && p >= G.FRLV[l + 1]) l++; return l; };
  G.fr = c => lvOf(c.fr || 0); G.frPart = c => { const l = G.fr(c); return l >= 10 ? 1 : ((c.fr || 0) - G.FRLV[l]) / (G.FRLV[l + 1] - G.FRLV[l]); };
  /* k: a kind of care that counts only so much on one game day, so that a friendship takes time and not clicks */
  const CAP = { pet: 5, brush: 3, treat: 3, play: 3, train: 4 };
  const befriend = G.befriend = (c, n, k) => {
    if (!c || !S().cats.includes(c)) return; if (k) { const d = Math.floor(S().day); if (!c.fy || c.fy.d !== d) c.fy = { d }; const u = c.fy[k] || 0; n = Math.min(n, CAP[k] - u); if (n <= 0) return; c.fy[k] = u + n; }
    const a = G.fr(c); c.fr = Math.min(999, (c.fr || 0) + n); const b = G.fr(c); if (b > a) { const f = F(); f.maxfr = Math.max(f.maxfr, b); if (b >= 3) G.paws(b === 10 ? 30 : b === 5 ? 8 : 2); G.log(c, `${G.FRN[b]}`); if (b === 10) { c.ever = 1; c.t9 = 0; f.fits.locket = G.fitN('locket') + 1; c.fit = { ...c.fit, neck: 'locket' }; G.emit('fit', c); } G.emit('friend', { c, lv: b }); }
  };
  G.bondQ = (m, d) => { const q = l => l >= 8 ? .02 : l >= 6 ? .012 : 0; return q(G.fr(m)) + (d.id && G.cat(d.id) ? q(G.fr(G.cat(d.id))) : 0); };

  /* ---------- wishes ---------- */
  const mk = () => {
    const s = S(), f = F(), have = f.wish.l, big = s.cats.filter(c => !c.away && G.age(c) > 3 && !have.some(w => w.c === c.id)); if (!big.length) return null; const c = wpick(big.map(c => [c, 1 + G.fr(c) * .35 + (c.fav ? 1.5 : 0)]));
    const L = G.WISH.filter(w => !have.some(x => x.k === w.k) && (!w.age || (G.age(c) >= w.age && c.train < 100)) && (!w.two || big.length > 1) && (!w.wear || Object.keys(f.fits).length) && (!w.rooms || Object.keys(s.rooms).length >= w.rooms) && (w.k !== 'photo' || is('mom'))); if (!L.length) return null; const w = wpick(L.map(w => [w, w.w])), d = w.two ? pick(s.cats.filter(x => x !== c && !x.away && G.age(x) > 3)) : null; if (w.two && !d) return null;
    return { id: f.nid++, k: w.k, c: c.id, o: d ? d.id : 0, n: w.n, p: 0 };
  };
  const fillWishes = () => { const w = F().wish; w.l = w.l.filter(x => !x.ok && G.cat(x.c)); let k = 0; while (w.l.length < 3 && k++ < 20) { const x = mk(); if (x) w.l.push(x); } w.n = 0; G.emit('wishes'); };
  G.wishText = w => { const W = G.WISH.find(x => x.k === w.k), c = G.cat(w.c), d = G.cat(w.o), r = t => t.replace(/\{c\}/g, c ? c.name : '').replace(/\{d\}/g, d ? d.name : ''); return { t: r(W.t), h: r(W.h) }; };
  const did = L.did = (k, c, n = 1) => {
    if (!c || !S().lf) return; const f = F(); for (const w of f.wish.l) if (!w.ok && w.k === k && w.c === c.id) { w.p = Math.min(w.n, w.p + n); if (w.p >= w.n) { w.ok = 1; f.wish.n++; f.tot.wish++; if (f.td) f.td.wish++; const p = 4 + (f.wish.l.every(x => x.ok) ? 6 : 0); G.paws(p); befriend(c, 14); week('wish', 6); G.addXp(12 + S().lvl * 2, 'Wishes', c); c.happy = Math.min(100, c.happy + 20); G.emit('wishok', { w, c, p, all: f.wish.l.every(x => x.ok) }); } }
  };
  G.swapWish = id => { const w = F().wish, i = w.l.findIndex(x => x.id === id); if (i < 0 || w.l[i].ok) return; const o = w.l.splice(i, 1)[0]; let x, k = 0; do x = mk(); while (k++ < 10 && x && x.k === o.k && x.c === o.c); if (x) w.l.splice(i, 0, x); G.emit('wishes'); };

  /* ---------- adventures ---------- */
  G.slots = () => 1 + (S().lvl >= 10 ? 1 : 0) + (S().lvl >= 20 ? 1 : 0) + (F().built.tree ? 1 : 0);
  G.destErr = d => d.story ? (F().built.dome ? '' : 'Nur Oma kannte den Weg') : d.of && S().lvl >= d.lvl && !S().rooms[d.of] ? 'Sobald das Lesezimmer offen ist' : S().lvl < d.lvl ? `Level ${d.lvl}` : F().tn < d.need ? `Nach ${d.need > 1 ? d.need + ' Abenteuern' : 'einem Abenteuer'}` : '';
  G.awayText = c => c.away && c.away.what === 'lost' ? 'Vermisst' : c.away && c.away.trip ? 'Auf Abenteuer' : c.away && c.away.what === 'phys' ? 'Bei Splash Paws' : 'Beim Tierarzt';
  G.tripErr = (c, d) => { const a = G.agents && G.agents.get(c.id); return c.away ? G.awayText(c) : G.age(c) < 5 ? 'Zu jung zum Reisen' : c.preg ? 'Erwartet Kätzchen' : c.court ? G.dateText(c) : c.ill ? 'Fühlt sich nicht gut' : S().cats.some(k => k.mom === c.id && G.age(k) < 2.5) ? 'Säugt' : a && a.st === 'boxed' ? 'In der Transportbox' : c.n.energy < 20 ? 'Zu müde' : d && d.id === 'moon' && G.fr(c) < 10 ? 'Nur für einen Freund fürs Leben' : d && d.time >= 4 * HR / 1e3 && G.fr(c) < 3 ? 'Freundschafts­stufe 3 nötig' : ''; };
  G.lunchErr = l => { for (const k in l.cost || {}) if ((k === 'herb' ? F().herb : S().bag[k] || 0) < l.cost[k]) return k === 'herb' ? 'Nicht genug Kräuter' : k === 'lemon' ? 'Nicht genug Zitronen' : 'Nicht genug Leckerli'; return ''; };
  const mini = G.mini = c => ({ id: c.id, name: c.name, sex: c.sex, breed: c.breed, comp: c.comp, g: c.g, p: c.p, q: c.q, sq: c.sq, seed: c.seed, mk: c.mk, xg: c.xg, odd: c.odd, traits: c.traits, gen: c.gen, fit: c.fit, w: c.w, oil: c.oil || 0, grow: G.grow(c), mini: 1 });
  G.sendTrip = (d, cats, lunch) => {
    const f = F(), s = S(); if (f.trips.length >= G.slots() || G.destErr(d) || !cats.length || cats.some(c => G.tripErr(c, d)) || G.lunchErr(lunch)) return null; if (s.cats.filter(c => !c.away).length - cats.length < 1) { G.toast('Jemand muss hierbleiben und auf das Haus aufpassen.', 'bad'); return null; }
    for (const k in lunch.cost || {}) if (k === 'herb') f.herb -= lunch.cost[k]; else s.bag[k] -= lunch.cost[k];
    const t0 = G.clock(), t = { id: f.nid++, d: d.id, c: cats.map(c => c.id), n: cats.map(c => c.name), l: lunch.id, t0, till: t0 + d.time * 1e3 * (f.tn ? 1 : .55) * (G.R9 ? G.R9.trip() : 1) }; f.trips.push(t); for (const c of cats) { c.pen = 0; if (c.sale) G.unlist(c); c.away = { trip: t.id, till: 1e9, what: 'trip' }; G.log(c, `Aufgebrochen, Ziel: ${d.f}`); G.emit('away', c); } G.emit('tripgo', t); G.ev('trip'); return t;
  };
  const home = t => {
    const f = F(), s = S(), d = G.DE[t.d], l = G.LUNCH.find(x => x.id === t.l) || G.LUNCH[0], cats = t.c.map(G.cat).filter(Boolean), fr = Math.max(0, ...cats.map(G.fr)), luck = l.luck + (cats.some(c => c.traits.includes(d.like)) ? .18 : 0) + (cats.length > 1 ? .08 : 0) + (fr >= 9 ? .12 : 0), h = d.time / 3600;
    const un = d.cards.map((c, i) => i).filter(i => !f.cards[d.id + i]); let ci = d.id === 'moon' && !f.moon ? 3 : un.length && G.rnd() < .85 ? un[0] === 0 ? 0 : pick(un) : ri(0, 4); const S1 = [], num = (l.two ? 1 : 0) + (fr >= 5 && G.rnd() < .4 ? 1 : 0) + (G.rnd() < .72 + luck || !f.tn ? 1 : 0);
    for (let i = 0; i < Math.min(3, num); i++) { let k = G.rnd() < .1 + luck * .28 ? 4 : ri(0, 3); if (f.souv[d.id + k] && G.rnd() < .5) k = k === 4 ? 4 : ri(0, 3); S1.push(k); }
    t.back = G.clock(); t.res = { card: ci, souv: S1, coins: Math.round((14 + s.lvl * 7) * (1 + Math.min(h, 10) * .55) * rnd(.8, 1.25) * (1 + luck * .5)), paws: 1 + Math.round(Math.sqrt(h) * 1.5), m: cats.map(mini), seed: ri(1, 9999), herb: G.rnd() < .3 ? 1 : 0 };
    for (const c of cats) { c.away = null; for (const k in c.n) c.n[k] = Math.max(55, c.n[k]); c.n.energy = 52; c.happy = Math.max(80, c.happy); c.pack = t.id; befriend(c, 7 + Math.min(8, h * 1.6)); G.log(c, `Zurück von der Reise: ${d.f}`); G.emit('back', c); } G.emit('tripback', { t, cats });
  };
  /* unpacking the little rucksack: this is where the finds are counted */
  G.unpackTrip = t => {
    const f = F(), d = G.DE[t.d], r = t.res; if (!r) return null; f.trips = f.trips.filter(x => x !== t); for (const c of S().cats) if (c.pack === t.id) c.pack = 0; f.tn++; f.tot.trip++; if (f.td) f.td.trip++; const o = { t, d, card: d.cards[r.card], ci: r.card, m: r.m, seed: r.seed, souv: [], coins: r.coins, paws: r.paws, set: [] }, ck = d.id + r.card;
    o.fresh = !f.cards[ck]; f.cards[ck] = { n: ((f.cards[ck] || {}).n || 0) + 1, m: r.m, s: r.seed, d: dayNo(r.at || t.back) }; if (!o.fresh) o.paws += 1; else G.addXp(20 + S().lvl * 3, 'Finds');
    for (const k of r.souv) { const sk = d.id + k, nw = !f.souv[sk]; f.souv[sk] = (f.souv[sk] || 0) + 1; o.souv.push({ k: d.souv[k][0], n: d.souv[k][1], nw, rare: k === 4 }); if (!nw) o.paws += 1; else if (k === 4) { G.addXp(60, 'Finds'); } }
    if (o.fresh && d.cards.every((c, i) => f.cards[d.id + i])) { o.set.push(`Alle Postkarten: ${d.f}, 20 Pfötchen`); o.paws += 20; } if (!f.set) f.set = {}; if (!f.set[d.id] && d.souv.every((c, i) => f.souv[d.id + i])) { f.set[d.id] = 1; o.set.push(`Alle Andenken: ${d.f}, 30 Pfötchen`); o.paws += 30; }
    if (Object.keys(f.cards).length >= 45 && !f.fits.halo) { f.fits.halo = 1; o.set.push('45 Postkarten: der Sternenring'); } G.earn(r.coins, 'Adventures'); G.paws(o.paws); if (r.herb) { f.herb++; o.herb = 1; } week('trip', 6 + Math.min(6, d.time / 3600)); if (d.id === 'moon' && !f.moon) { f.moon = 1; o.moon = 1; } G.ev('tripdone'); G.emit('unpacked', o); return o;
  };
  /* the silver cat of the last letter */
  G.moonCat = () => { const c = G.founder('ang', 'f', S().day, 16); c.name = 'Luna'; c.q = .96; c.g.B = ['B', 'B']; c.g.D = ['d', 'd']; c.g.W = ['w', 'w']; c.g.I = ['I', 'I']; c.g.X = ['mo', 'x']; c.g.S = ['s', 's']; c.g.L = ['l', 'l']; G.coats.plain(c); c.fr = 90; c.traits = ['calm', 'elegant']; c.moon = 1; c.fit = { head: 'moon' }; F().fits.moon = 1; G.addCat(c, 'Kam durch eine Tür herein, die eine Handbreit offen stand'); return c; };
  G.lastCards = n => Object.entries(F().cards).sort((a, b) => b[1].d - a[1].d).slice(0, n).map(([k, v]) => ({ d: k.slice(0, -1), i: +k.slice(-1), m: v.m, seed: v.s }));
  /* the places a player can know about. The late one counts from the day its room is open */
  G.places = () => G.DEST.filter(d => !d.of || S().rooms[d.of] || d.cards.some((c, i) => F().cards[d.id + i]));
  G.cardList = () => G.DEST.flatMap(d => d.cards.map((c, i) => ({ d, i, k: d.id + i, c, got: F().cards[d.id + i] })));

  /* ---------- herbs: grow in real time, never wilt ---------- */
  G.HERBT = 2 * HR; G.herbAt = it => clamp((G.clock() - (it.ts || 0)) / G.HERBT, 0, 1);
  G.harvest = it => { if (G.herbAt(it) < 1) return 0; const long = G.clock() - it.ts > 8 * HR, n = (long && it.ts ? 3 : 2) + (F().built.pond ? 1 : 0); it.ts = G.clock(); F().herb += n; G.emit('sound', 'snip'); week('clean', 1); return n; };

  /* ---------- the attic ---------- */
  G.atticErr = x => x.gift && !x.cost ? x.gift : x.sea && !F().sea[x.sea] ? `Kommt zur Saison: ${G.THEMES.find(t => t.id === x.sea).n}` : (x.ch || 0) > F().st.ch ? `Omas Brief ${x.ch}` : '';
  G.buyAttic = id => { const f = F(), x = G.FIT[id] || G.I[id], p = G.FIT[id] ? G.fitCost(id) : x.paws; if (G.atticErr(x) || G.FIT[id] && !x.cost) return false; if (f.paws < p) { G.toast(`Du brauchst ${p} Pfötchen. Wünsche und Abenteuer bringen welche.`, 'bad'); G.emit('sound', 'no'); return false; } G.paws(-p); if (G.FIT[id]) f.fits[id] = G.fitN(id) + 1; else f.have[id] = (f.have[id] || 0) + 1; G.emit('sound', 'gift'); return true; };
  /* every piece exists as often as it was bought, and one piece sits on one cat */
  G.fitN = id => +F().fits[id] || 0; G.fitOn = id => { const s = G.FIT[id].s; return S().cats.filter(c => c.fit && c.fit[s] === id); }; G.fitFree = id => Math.max(0, G.fitN(id) - G.fitOn(id).length); G.fitCost = id => { const p = G.FIT[id].cost || 0; return G.fitN(id) ? Math.ceil(p * .6) : p; };
  G.undress = (c, id) => { const s = G.FIT[id].s; if (!c.fit || c.fit[s] !== id) return; c.fit = { ...c.fit }; delete c.fit[s]; G.emit('fit', c); };
  G.wear = (c, id, from) => { const x = G.FIT[id], on = c.fit && c.fit[x.s] === id; if (!on && G.fitFree(id) < 1) { if (!from) return false; G.undress(from, id); } c.fit = { ...c.fit }; if (on) delete c.fit[x.s]; else { c.fit[x.s] = id; did('fit', c); befriend(c, 1, 'play'); } G.emit('fit', c); return true; };

  /* colours for clothes: bought once per piece, then free to swap */
  G.DYECOST = 10; G.hasDye = (id, k) => !k || !!(F().dyes || {})[id + k]; G.dye = (c, id, k) => { const f = F(); if (!G.hasDye(id, k)) { if (f.paws < G.DYECOST) { G.toast(`Eine neue Farbe kostet ${G.DYECOST} Pfötchen.`, 'bad'); G.emit('sound', 'no'); return false; } G.paws(-G.DYECOST); f.dyes = { ...f.dyes, [id + k]: 1 }; } if (c) { c.fit = { ...c.fit, dye: { ...(c.fit || {}).dye, [id]: k } }; if (!k) delete c.fit.dye[id]; G.emit('fit', c); } G.emit('sound', 'gift'); return true; };
  /* three remarkable guests every real day; one of them can be asked to wait, so nobody has to hurry */
  const FROM = ['Kam mit der Nachtfähre, das Ticket nach nirgendwo.', 'Reiste mit einem Zirkus und hatte genug vom Applaus.', 'Folgte einem Geigenkasten bis hierher.', 'Lebte in einer Bibliothek, bis ihr die Sonnenstrahlen ausgingen.', 'Lief über die Berge, dem Duft deiner Küche nach.', 'War Schiffskatze. Das Schiff ging zuerst in Rente.', 'Stand Modell für ein Gemälde. Der Maler zog um, die Katze nicht.', 'Kam mit dem Heißluftballon. Stellte keine Fragen, beantwortete keine.', 'Kennt den Leuchtturm von innen. Kennt eigentlich alle.', 'Hat in der Zeitung von dir gelesen oder darauf geschlafen.'];
  G.guests = () => {
    const f = F(), s = S(), d = dayNo(), g = f.guest; if (g && g.d === d) return g.l; const keep = g ? g.l.filter(x => x.keep) : [], l = keep.slice(0, 1), P = G.BREEDS.filter(b => (!b.mix && b.lvl <= s.lvl + 4 && 'CBAS'.includes(b.tier)) || (b.mix && s.dex[b.id])), used = new Set(l.map(x => x.c.breed));
    while (l.length < 3 && P.length) { const top = l.length === 2, b = wpick(P.filter(b => !used.has(b.id) || P.length < 4).map(b => [b, ({ D: 1, C: 2, B: 4, A: 3, S: 1.6 }[b.tier]) * (s.dex[b.id] ? 1 : 1.8)])); if (!b) break; used.add(b.id); const c = G.founder(b.id, G.rnd() < .55 ? 'f' : 'm', s.day, rnd(10, 11.5)); c.q = clamp(top ? rnd(.9, .97) : rnd(.78, .93), 0, .97); if (top && G.rnd() < .5) c.odd = true; if (top && G.rnd() < .22) c.g.X = [pick(Object.keys(G.MYTHIC)), 'x']; delete c._look; c.dna = 1; l.push({ c, p: Math.round((26 + ({ D: 4, C: 10, B: 20, A: 34, S: 50 }[b.tier]) + (c.q > .88 ? 10 : 0) + (G.look(c).fx ? 45 : 0)) / 5) * 5, t: pick(FROM) }); }
    f.guest = { d, l }; return l;
  };
  G.takeGuest = i => { const f = F(), l = G.guests(), x = l[i]; if (!x) return null; if (G.used() >= G.cap()) { G.toast('Kein Platz für eine weitere Katze.', 'bad'); G.emit('sound', 'no'); return null; } if (f.paws < x.p) { G.toast(`Du brauchst ${x.p} Pfötchen.`, 'bad'); G.emit('sound', 'no'); return null; } G.paws(-x.p); l.splice(i, 1); x.c.born = G.bornAt(S().day, 10.5); G.addCat(x.c, x.t); befriend(x.c, 8); G.emit('sound', 'rare'); return x.c; };
  G.keepGuest = i => { const l = G.guests(); l.forEach((x, k) => { x.keep = k === i ? !x.keep : 0; }); };

  /* ---------- neighbours ---------- */
  G.someone = () => G.rnd() < .55 ? pick(G.NB).n : pick(G.PEOPLE);
  const nbAdd = G.nbAdd = (who, n) => { const x = G.NBN[who]; if (!x) return; const f = F(), o = f.nb[x.id] = f.nb[x.id] || { p: 0, l: 0 }; o.p += n; while (o.l < 5 && o.p >= G.NBLV[o.l]) { o.l++; mail({ k: 'nb', nb: x.id, l: o.l, t: x.say[o.l - 1], give: { paws: 3 + o.l * 3, cash: Math.round((30 + S().lvl * 12) * o.l), ...o.l === 3 ? { vitamin: 1, herb: 3 } : o.l === 5 ? { dust: 1 } : {} } }); } };

  /* ---------- breed mastery ---------- */
  const MS = [5, 18, 45, 100, 200]; G.MS = MS; G.mast = b => { const p = F().mast[b] || 0; let l = 0; while (l < 5 && p >= MS[l]) l++; return l; };
  G.starsAll = () => G.BREEDS.reduce((s, b) => s + G.mast(b.id), 0); const master = (b, n) => { if (!b || b === 'mix' || !G.B[b]) return; const f = F(), a = G.mast(b); f.mast[b] = Math.round(((f.mast[b] || 0) + n) * 10) / 10; const l = G.mast(b); if (l > a) { G.paws(1 + l); G.addXp(25 * l, 'Album'); if (is('mast')) G.emit('master', { b, l }); } };
  G.breedPlus = c => S() && S().lf ? (1 + (c.breed !== 'mix' ? .04 * G.mast(c.breed) : 0)) * (1 + .01 * F().stars) : 1;

  /* ---------- the week and the league ---------- */
  const DAILY = { pet: 14, brush: 10, laser: 8, clean: 14, gift: 6, sell: 24, birth: 18, order: 24, photo: 15 };
  const week = (k, n) => { const f = F(), w = f.wk; if (!is('week')) return; const T = G.WEEKS[w.w % G.WEEKS.length]; if (DAILY[k]) { if (w.cap.d !== dayNo()) w.cap = { d: dayNo() }; const u = w.cap[k] || 0; n = Math.min(n, DAILY[k] - u); if (n <= 0) return; w.cap[k] = u + n; } w.p = Math.round((w.p + n * (T.k === k ? 2 : 1)) * 10) / 10; for (let i = 0; i < 3; i++) if (!w.g[i] && w.p >= G.WTIER[i]) { w.g[i] = 1; G.emit('weekgift', i); } };
  L.week = week; const TG = [90, 160, 250, 350, 460, 580, 700, 850];
  L.rivals = () => { const w = F().wk, u = clamp((local(G.clock()) / 864e5 + 3) / 7 - w.w, 0, 1); return w.r.map(r => ({ n: r[0], p: Math.round(r[1] * Math.pow(u, r[2])) })); };
  L.table = () => [...L.rivals(), { n: S().name || 'Deine Zucht', p: Math.round(F().wk.p), me: 1 }].sort((a, b) => b.p - a.p);
  const GIFTS = [{ paws: 10, treat: 6 }, { paws: 18, herb: 4, coatoil: 1 }, { paws: 30, dust: 1 }];
  G.claimWeek = i => { const w = F().wk; if (w.g[i] !== 1) return null; w.g[i] = 2; F().tot.wgift++; return G.openMail({ k: 'week', give: GIFTS[i] }); };
  const newWeek = () => {
    const f = F(), w = f.wk, n = weekNo(); if (w.w === n) return; if (w.w && w.w < n) { // unclaimed gifts come by post; three best places move up, nobody ever moves down
      w.g.forEach((g, i) => { if (g === 1) { f.tot.wgift++; mail({ k: 'week', i, give: GIFTS[i] }); } }); if (is('league') && w.p > 0) { const me = Math.round(w.p), pl = 1 + w.r.filter(r => r[1] > me).length, up = pl <= 3 && w.lg < G.LEAGUE.length - 1; if (up) w.lg++; if (w.lg >= 4) f.fits.medal = 1; mail({ k: 'league', pl, up, lg: w.lg, pts: me, give: { paws: up ? 12 + w.lg * 3 : 6 } }); } }
    if (w.w > n && w.w - n < 2) return; Object.assign(w, { w: n, p: 0, g: [0, 0, 0], cap: {} }); const names = [...G.RIVALS].sort(() => G.rnd() - .5).slice(0, 7); w.r = names.map((x, i) => [x, Math.round(TG[w.lg] * [1.25, 1, .85, .7, .55, .42, .3][i] * rnd(.88, 1.12)), rnd(.7, 1.5)]); G.emit('newweek');
  };

  /* ---------- Grandma's story ---------- */
  const val = k => { const s = S(), f = F(), t = s.stats; return { born: t.born, sold: t.sold, lvl: s.lvl, wish: f.tot.wish, trip: f.tot.trip, wgift: f.tot.wgift, orders: t.orders, cards: Object.keys(f.cards).length, friend: f.maxfr, mom: Object.keys(f.mom).length, wins: t.wins, dex: G.BREEDS.filter(b => s.dex[b.id]).length, nb3: Object.values(f.nb).filter(n => n.l >= 3).length, stars: G.starsAll(), gen: f.maxgen, souv: Object.keys(f.souv).length, mythic: t.mythic, city: s.showWins[1] }[k] || 0; };
  G.chapter = () => { const f = F(), c = G.STORY[f.st.ch]; if (!c) return null; const T = c.task.map(([t, k, n, a]) => { const v = Math.max(0, val(k) - (a || k === 'lvl' || !f.st.ch ? 0 : f.st.base[k] || 0)); return { t, n, p: Math.min(n, v), ok: v >= n }; }); return { ...c, i: f.st.ch, T, ok: T.every(x => x.ok) }; };
  const tellStory = () => { const f = F(), c = G.STORY[f.st.ch]; if (c && !f.mail.some(m => m.k === 'story')) mail({ k: 'story', ch: f.st.ch, t: c.l }); };
  G.buildStory = () => { const f = F(), c = G.chapter(); if (!c || !c.ok || !G.pay(c.cost, 'Bero Lane')) return null; f.built[c.b] = 1; f.st.ch++; f.st.step = 0; f.st.base = {}; for (const k of ['wish', 'trip', 'wgift', 'born', 'sold']) f.st.base[k] = val(k); f.st.on = 0; effects(); G.paws(c.paws); G.addXp(40 + G.xpNeed(S().lvl) * .25, 'Bero Lane'); S().rep = Math.min(100, S().rep + 5); G.emit('built', c); G.emit('house', 'garden'); L.later = 2; return c; };
  G.starCost = () => Math.round(400000 * Math.pow(1.15, F().stars) / 1000) * 1000;
  G.buyStar = () => { if (!F().built.dome || !G.pay(G.starCost(), 'Bero Lane')) return false; F().stars++; G.addXp(300, 'Bero Lane'); G.emit('sound', 'rare'); G.emit('star'); return true; };

  /* ---------- photo moments: which ones does this picture show? cats = [{c, a}] in view ---------- */
  G.moments = V => {
    const o = [], H = G.house, on = (id, l) => { if (l && l.length) o.push([id, l]); }, by = f => { const x = V.find(f); return x ? [x.c] : null; }, use = a => a.it && G.I[a.it.id].use, d = (p, q) => Math.hypot(p.a.x - q.a.x, p.a.z - q.a.z), sl = V.filter(v => v.a.st === 'do' && (v.a.k === 'sleep' || v.a.k === 'doze')), pair = (l, f) => { for (const p of l) for (const q of l) if (p !== q && f(p, q)) return [p.c, q.c]; return null; };
    on('nap', sl.length && [sl[0].c]); on('pile', pair(sl, (p, q) => d(p, q) < .75)); on('loaf', by(v => v.a.pose === 'loaf' && v.a.k !== 'sleep')); on('box', by(v => v.a.st === 'do' && v.a.it && (G.I[v.a.it.id].hide || v.a.it.id === 'tunnel') && v.a.st === 'do')); on('belly', by(v => v.a.pose === 'roll' || v.a.pose === 'lounge')); on('milk', by(v => v.a.k === 'nurse')); on('tiny', by(v => G.age(v.c) < 2)); on('wash', by(v => ['groom', 'lick', 'pgroom'].includes(v.a.k)));
    on('leap', by(v => v.a.st === 'hop')); on('high', by(v => v.a.y > .75 && v.a.st === 'do')); on('hunt', by(v => v.a.k === 'chase' || v.a.k === 'kprowl')); on('pounce', by(v => v.a.pose === 'skaim')); on('dinner', by(v => v.a.k === 'eat' && v.a.st === 'do')); { const e = V.filter(v => v.a.k === 'eat' && v.a.st === 'do'); on('queue', e.length > 2 && e.slice(0, 3).map(v => v.c)); } on('stretch', by(v => ['stretch', 'wake'].includes(v.a.k) || v.a.pose === 'stretch')); on('scratch', by(v => v.a.k === 'scratch' && v.a.st === 'do')); on('love', by(v => v.a.st === 'date')); on('stare', by(v => v.a.row)); { const p = V.filter(v => v.c.pen && G.age(v.c) < 5); on('penful', p.length > 3 && p.map(v => v.c)); }
    on('hat', by(v => v.c.fit && v.c.fit.head)); { const h = G.hour(); on('night', h < 4.5 && by(v => !['sleep', 'doze'].includes(v.a.k))); } on('five', V.length > 4 && V.slice(0, 5).map(v => v.c)); on('ten', V.length > 9 && V.slice(0, 10).map(v => v.c)); { const t = V.find(v => v.c.mom && V.some(w => w.c.id === v.c.mom) && V.some(w => w.c.mom === v.c.id)); on('trio', t && [t.c]); } on('myth', by(v => G.look(v.c).fx && !v.c.moon)); on('odd', by(v => v.c.odd && G.look(v.c).eye === 'Odd-eyed')); on('moth', G.rt.moth && by(v => G.rt.moth.by === v.c.id)); on('wheel', by(v => v.a.k === 'run' && v.a.st === 'do')); on('garden', by(v => (H.roomAt(v.a.x, v.a.z) || {}).id === 'garden')); on('held', by(v => v.a.st === 'held')); on('silver', by(v => v.c.moon));
    return o;
  };
  G.snapMoments = V => { const f = F(), got = G.moments(V), nw = got.filter(([k]) => !f.mom[k]); for (const v of V) did('photo', v.c); for (const [k, l] of nw) { f.mom[k] = { d: dayNo(), n: l.slice(0, 3).map(c => c.name) }; G.paws(3); week('photo', 5); G.addXp(15 + S().lvl, 'Album'); } if (nw.length) G.emit('moment', nw); return { all: got, nw }; };

  /* ---------- what comes next: the teaser on the good night card ---------- */
  L.soon = near => { const f = F(), s = S(), o = [], now = G.clock(); if (!near) { for (const c of s.cats.filter(c => (c.preg || c.court && c.sex === 'f') && !c.away).slice(0, 2)) o.push({ t: 1, w: 'für dich', i: 'baby', s: `${c.name} wartet mit der Geburt auf dich` });  } if (near) { const at = d => now + Math.max(0, d) * G.DAY * 1000, w = []; for (const c of s.cats) { if (c.preg) w.push({ t: at(c.preg.due - s.day), i: 'baby', s: `${c.name} bekommt ihre Kätzchen` }); else if (c.resv && G.age(c) < G.SALE_AGE) w.push({ t: at((G.SALE_AGE - G.age(c)) * G.LIFE), i: 'tag', s: `${c.resv.who} holt ${c.name} ab` }); } const k = s.cats.filter(c => !c.resv && G.age(c) < G.SALE_AGE).sort((a, b) => G.age(b) - G.age(a))[0]; if (k) w.push({ t: at((G.SALE_AGE - G.age(k)) * G.LIFE), i: 'cat', s: `${k.name} ist alt genug für ein neues Zuhause` }); o.push(...w.sort((a, b) => a.t - b.t).slice(0, 3)); } for (const t of f.trips) if (!t.back) o.push({ t: t.till, i: 'bagp', s: `${t.n.join(' und ')} ${t.n.length > 1 ? 'kommen' : 'kommt'} zurück (Reiseziel: ${G.DE[t.d].f})` }); const herbs = s.items.filter(i => i.id === 'herbs' && G.herbAt(i) < 1); if (herbs.length) o.push({ t: Math.min(...herbs.map(i => i.ts + G.HERBT)), i: 'leaf', s: 'Die Kräuter sind reif' }); const d = new Date(now), n = new Date(d.getFullYear(), d.getMonth(), d.getDate() + (d.getHours() >= 4 ? 1 : 0), 4).getTime(); if (is('mail')) o.push({ t: n, i: 'stamp', s: f.stamps.n + 1 >= 7 ? 'Der letzte Stempel: ein großes Geschenk' : 'Ein neuer Stempel und drei neue Wünsche' }); return o.sort((a, b) => a.t - b.t); };
  L.when = t => { const m = Math.max(0, (t - G.clock()) / 6e4); return m < 1 ? 'jeden Moment' : m < 60 ? `${Math.ceil(m)} Min.` : m < 600 ? `${Math.floor(m / 60)} h ${Math.round(m % 60 / 5) * 5} Min.` : `${Math.round(m / 60)} h`; };
  L.clockText = t => { const d = new Date(t); return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  L.badge = () => { const f = F(); return f.mail.length + f.trips.filter(t => t.back).length + f.wk.g.filter(g => g === 1).length + (is('story') && f.st.on && (G.chapter() || {}).ok && S().coins >= G.STORY[f.st.ch].cost ? 1 : 0); };

  /* ---------- running along ---------- */
  let tk = 0; L.later = 0;
  let sum = ''; const awards = () => { const f = F(), t = S().stats; Object.assign(t, { trips: f.tot.trip, wishes: f.tot.wish, post: Object.keys(f.cards).length, moms: Object.keys(f.mom).length, frmax: f.maxfr, mstar: G.starsAll(), lane: Object.keys(f.built).length }); const k = [t.trips, t.wishes, t.post, t.moms, t.frmax, t.mstar, t.lane].join(); if (k !== sum) { sum = k; G.ev('life'); } };
  L.tick = (dt, focus) => { // dt in real seconds
    const s = S(); if (!s || !s.lf || !s.started) return; tk += dt; if (tk < 1) return; const d = tk; tk = 0; const f = F(); opening(d); today(); awards(); if (L.dreamTick) L.dreamTick(); if (is('week') && f.wk.w !== weekNo()) newWeek(); const now = G.clock(); for (const t of f.trips) if (!t.back && (now >= t.till || now < t.t0 - 36e5)) home(t);
    if (focus) { const c = G.cat(focus); if (c) { did('lap', c, d); befriend(c, .05 * d, 'play'); } } if (L.later > 0) { L.later -= d; if (L.later <= 0) if (f.st.ch < 8) tellStory(); }
    if (is('story') && !f.st.on && f.st.ch < 8 && L.later <= 0 && !f.mail.some(m => m.k === 'story')) tellStory();
  };
  /* listening in on everyday life */
  const wrap = (k, f) => { const o = G[k]; G[k] = (...a) => { const r = o(...a); f(r, ...a); return r; }; };
  wrap('pet', (r, c, k = 1) => { befriend(c, .5 * k, 'pet'); did('pet', c, k); week('pet', .12 * k); }); wrap('brush', (r, c, k = 1) => { befriend(c, .4 * k, 'brush'); did('brush', c, k); week('brush', .15 * k); });
  wrap('trainDone', (r, c) => { befriend(c, 2, 'train'); did('train', c); week('train', 2); master(c.breed, .3); }); wrap('vetDone', (r, c, w, care = 0) => { if (care) { befriend(c, 2 + care * 2); week('vet', 3); } });
  wrap('newGame', () => G.lifeInit()); wrap('unpack', () => G.lifeInit());
  const aI = G.addItem; G.addItem = (id, ...a) => { const I = G.I[id]; if (I.paws) { const f = F(); if (!(f.have[id] > 0)) { G.toast('Das liegt auf dem Dachboden.', 'bad'); return null; } f.have[id]--; } const it = aI(id, ...a); if (it && id === 'herbs') it.ts = G.clock() - G.HERBT * .75; return it; };
  const sI = G.sellItem; G.sellItem = it => { if (G.I[it.id].paws) { const f = F(); f.have[it.id] = (f.have[it.id] || 0) + 1; } sI(it); };
  G.on('ate', c => { befriend(c, 1, 'treat'); did('treat', c); });
  G.on('sold', ({ c, amt, who, how }) => { const f = F(), nb = G.NBN[who]; if (how !== 'dealer') { nbAdd(who, (how === 'order' ? 2.5 : 1) * (nb && G.matches(c, nb.like) ? 1.6 : 1)); f.homes.push({ c: mini(c), who }); if (f.homes.length > 8) f.homes.shift(); } master(c.breed, 1); week(how === 'order' ? 'order' : 'sell', how === 'order' ? 6 : 2.5); });
  G.on('birth', ({ mom, kits }) => { const f = F(); week('birth', 1.5 * kits.length); for (const k of kits) { master(k.breed, .5); f.maxgen = Math.max(f.maxgen, k.gen); } befriend(mom, 3); });
  G.on('did', ({ e, v }) => { if (e === 'clean') week('clean', .5); else if (e === 'gift') week('gift', 1); else if (e === 'show') week('show', v === 1 ? 12 : v <= 3 ? 7 : 4); else if (e === 'laser') { week('laser', .08); for (const a of G.agents.values()) if (a.k === 'chase' && a.st === 'chase') { const c = G.cat(a.id); befriend(c, .1, 'play'); did('laser', c); } } });
  G.on('shown', c => { befriend(c, 3); master(c.breed, 2); });
  let from = {}; G.on('grab', c => { const a = G.agents.get(c.id); from[c.id] = (G.house.roomAt(a.x, a.z) || {}).id; });
  G.on('landed', ({ c, x, z }) => { if (!(c.id in from)) return; const r = (G.house.roomAt(x, z) || {}).id, o = from[c.id]; delete from[c.id]; if (r && o && r !== o) did('room', c); for (const w of F().wish.l) if (!w.ok && w.c === c.id && w.k === 'near') { const b = G.agents.get(w.o); if (b && Math.hypot(b.x - x, b.z - z) < 1.3) did('near', c); } if (S().items.some(i => G.I[i.id].use === 'sleep' && Math.hypot(i.x - x, i.z - z) < 1.3)) did('bed', c); });
}
