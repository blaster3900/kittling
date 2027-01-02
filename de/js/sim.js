/* Game state and rules: time, needs, value, market, breeding, orders, shows, goals. No graphics in here. */
{
  const { rnd, ri, pick, gauss, clamp, wpick } = G.util;
  const subs = {};
  G.on = (e, f) => { (subs[e] = subs[e] || []).push(f); };
  G.emit = (e, d) => { for (const f of subs[e] || []) f(d); };
  const toast = (t, k = 'info', cat) => G.emit('toast', { t, k, cat });
  G.toast = toast;
  let S = null;
  const money = n => Math.round(n).toLocaleString(G.loc);
  G.money = money;

  /* ---------- helpers ---------- */
  const slow = r => r <= G.BREED_AGE ? r : G.BREED_AGE + (r - G.BREED_AGE) * G.CALM;
  G.age = c => S ? slow((S.day - c.born) * G.LIFE + (c.bonus || 0)) : 14;
  G.bornAt = (day, a) => day - (a <= G.BREED_AGE ? a : G.BREED_AGE + (a - G.BREED_AGE) / G.CALM) / G.LIFE;
  /* the same age in the words you would use for a real cat */
  const REAL = [[0, 0], [1.5, .9], [4, 2.8], [10, 10], [20, 24], [75, 126], [110, 204]];
  G.months = a => { for (let i = 1; i < REAL.length; i++) if (a <= REAL[i][0]) { const [x, v] = REAL[i - 1], [y, w] = REAL[i]; return v + (w - v) * (a - x) / (y - x); } return 204; };
  G.ageText = c => { const m = G.months(G.age(c)), w = Math.round(m * 4.35), y = Math.floor(m / 12); return w < 1 ? 'Gerade geboren' : m < 3.5 ? `${w} ${w > 1 ? 'Wochen' : 'Woche'}` : m < 24 ? `${Math.floor(m)} Monate` : `${y} Jahre`; };
  /* a stretch of game time, and how long that is for the player */
  G.span = d => d >= 1.05 ? `${G.dec(d)} Tagen` : d > .94 ? '1 Tag' : `${Math.max(1, Math.round(d * 24))} ${Math.round(d * 24) > 1 ? 'Stunden' : 'Stunde'}`;
  /* how fast this one grows: the nursery helps, and the very first litters are in a hurry */
  G.speed = c => 1 + (S.rooms.nursery ? G.roomV('nursery') / 100 : 0) + (c.hurry && G.age(c) < G.SALE_AGE ? c.hurry : 0);
  G.until = (c, a) => { const g = G.age(c), nur = (S.rooms.nursery ? G.roomV('nursery') / 100 : 0) + (c.fd === 'kitten' && g >= G.SOLID ? G.FOODS.kitten.grow : 0), m = c.hurry ? clamp(Math.min(a, G.SALE_AGE) - g, 0, 99) : 0; return G.span(Math.max(0, m / (1 + nur + (c.hurry || 0)) + (Math.max(0, a - g) - m) / (1 + nur)) / G.LIFE); };
  G.stage = c => { const a = G.age(c); return a < 1.5 ? 'newborn' : a < 5 ? 'kitten' : a < G.BREED_AGE ? 'junior' : a < G.SENIOR_AGE || c.ever ? 'adult' : 'senior'; };
  G.STAGE = { newborn: 'Neugeboren', kitten: 'Kätzchen', junior: 'Junior', adult: 'Erwachsen', senior: 'Senior' };
  G.grow = c => { const a = G.age(c); return clamp(a / G.BREED_AGE); };            // 0 newborn .. 1 adult
  /* growing costs food. A full tummy: full speed. Hungry: slower. Empty: this one kitten does not grow at all, whatever its brothers and sisters do */
  G.feedK = c => clamp((c.n.food - 14) / 28);
  G.orphan = c => G.age(c) < G.WEAN && !(c.mom && S.cats.some(k => k.id === c.mom && !k.away));
  /* and the time it lost shows for good: from 1 down to about .78 of the size it could have had */
  G.sizeOf = c => c.hz ? 1 - .24 * (1 - Math.exp(-c.hz / 2)) * (.3 + .7 * Math.min(1, G.grow(c) * 3)) : 1;
  G.litter = c => c.mom ? S.cats.filter(k => k.mom === c.mom && Math.abs(k.born - c.born) < .3) : [c];
  /* milk meals: about five a day for newborns, four for toddlers, three while they learn to eat */
  G.milkAt = c => G.age(c) < 1.5 ? 72 : G.age(c) < G.SOLID ? 66 : 63;
  G.kg = c => { const l = G.look(c), g = c.ga !== undefined && G.age(c) < G.BREED_AGE ? clamp(c.ga / G.BREED_AGE) : G.grow(c), full = (2.15 + l.size * 3 + l.cob * .75) * (1 - .13 * (l.tiny || 0)); return Math.max(.09, full * (.03 + .97 * Math.pow(g, .85))) * (c.w * .75 + .25) * (c.sex === 'm' ? 1.12 : .89) * Math.pow(G.sizeOf(c), 2.4); };
  G.shapeN = c => c.w < .8 ? 0 : c.w < .9 ? 1 : c.w <= 1.14 ? 2 : c.w <= 1.28 ? 3 : c.w <= 1.42 ? 4 : 5; G.shape = c => ['Abgemagert', 'Schlank', 'Ideal', 'Pummelig', 'Übergewichtig', 'Stark übergewichtig'][G.shapeN(c)];
  G.dateOf = d => { d = Math.floor(d); const t = d - 1, s = Math.floor(t / G.SEASON_DAYS), y = Math.floor(s / 4) + 1; return `${G.SEASONS[((s % 4) + 4) % 4]} ${((t % G.SEASON_DAYS) + G.SEASON_DAYS) % G.SEASON_DAYS + 1}, Jahr ${Math.max(y, 0)}`; };
  G.season = () => Math.floor((S.day - 1) / G.SEASON_DAYS) % 4;
  G.hour = () => ((S.day % 1) * 24 + 7) % 24;       // a game day starts at 7:00
  G.cat = id => S.cats.find(c => c.id === id);
  G.find = id => S.cats.find(c => c.id === id) || S.listings.map(l => l.cat).find(c => c.id === id);
  G.room = id => S.rooms[id];
  G.roomV = id => { const r = S.rooms[id], d = G.R[id]; return r ? d.v[r.lvl - 1] : 0; };
  G.loftAt = l => clamp(Math.floor((l - 15) / 5), 0, 6);
  G.loft = () => G.loftAt(S.lvl) + (S.lf && S.lf.cap || 0);
  const r9 = id => G.R9 ? G.R9.v(id) : 0; /* what the special rooms give, js/rooms.js */
  G.cap = () => Object.entries(S.rooms).reduce((n, [id, r]) => n + G.R[id].caps[r.lvl - 1], 0) + G.loft() + r9('glass');
  G.used = () => S.cats.filter(c => G.age(c) >= G.SALE_AGE || !c.mom).length;
  /* how long a level should take someone who is playing (minutes): one at first, about 7 at level 8, 27 at level 20, then steeper. The points follow from what players earn per minute. */
  G.xpMin = l => l > 40 ? G.xpMin(40) + Math.min(l - 40, 60) : (.9 + .242 * Math.pow(l, 1.56)) * (1 + .6 * Math.pow(Math.max(0, l - 20) / 10, 1.3)); /* from level 40 on nearly even: a good three hours, one minute more per level, never longer than at level 100 */ G.xpRate = l => l > 45 ? G.xpRate(45) + 4.5 * (l - 45) : .92 * (55 + .5 * l + .145 * l * l); /* measured: from level 45 on a player gets only slowly more points per minute */ /* measured with six simulated players of human speed */
  G.xpNeed = l => { const n = G.xpMin(l) * G.xpRate(l), r = n < 100 ? 5 : n < 1000 ? 10 : 50; return Math.round(n / r) * r; };
  G.comfort = () => {
    let s = 0, n = 0; for (const id in S.rooms) { if (!G.R[id].out) n++; s += 3 * S.rooms[id].lvl; }
    for (const i of S.items) s += G.I[i.id].com;
    return Math.round(100 * (1 - Math.exp(-s / (20 * Math.pow(n, .8)))));
  };
  G.S = () => S;
  G.rep = () => clamp(S.rep, 0, 100);

  /* ---------- coins, xp ---------- */
  const led = () => { const d = Math.floor(S.day); let l = S.ledger[S.ledger.length - 1]; if (!l || l.d !== d) { l = { d, i: 0, o: 0, k: {} }; S.ledger.push(l); if (S.ledger.length > 30) S.ledger.shift(); } return l; };
  G.earn = (n, why = 'Sonstiges') => { n = Math.round(n); S.coins += n; const l = led(); l.i += n; l.k[why] = (l.k[why] || 0) + n; S.stats.earned += n; G.emit('coins', { n }); };
  G.pay = (n, why = 'Sonstiges') => { n = Math.round(n); if (S.coins < n) { toast(`Nicht genug Münzen. Du brauchst ${money(n)}.`, 'bad'); G.emit('sound', 'no'); return false; } S.coins -= n; const l = led(); l.o += n; l.k[why] = (l.k[why] || 0) - n; if (n) G.emit('coins', { n: -n }); return true; };
  /* XP: small points for every bit of care, big ones for litters, sales and orders. Care, games and finds grow a little with the level. */
  G.XP = { fill: 5, scoop: 4, clean: 4, pet: 4, heart: 4, brush: 5, treat: 2, bottle: 6, gift: 5, grow: [5, 5, 7, 10], ideal: 40, birth: 10, kit: 6, breed: 16, hybrid: 80, buy: 6, game: 8, star: 7, peace: 5 };
  G.xk = n => Math.max(1, Math.round(n * (1 + .08 * (S.lvl - 1)))); G.gain = (k, why, at) => G.addXp(G.xk(typeof k === 'number' ? k : G.XP[k]), why, at);
  G.gameXp = (st, full) => Math.max(1, Math.round(G.xk(G.XP.game + G.XP.star * st) * (full ? 1 : .4)));
  G.lvGift = l => l < 18 ? 40 + l * 25 : l * 200; /* about five minutes of a late player's income */
  /* XP is paid for a need that was really filled, never for the movement: who strokes a happy cat gets a purring cat, not a level.
     few: true for the first n times on one game day. fair: no single kind of small work can carry a player through the levels. Each has room for about eight minutes, and the room fills up again while the game goes on; who does a bit of everything never notices it */
  G.few = (k, n) => { const d = Math.floor(S.day), f = S.few && S.few.d === d ? S.few : (S.few = { d }); if ((f[k] || 0) >= n) return false; f[k] = (f[k] || 0) + 1; return true; };
  G.SHARE = { Care: .5, Games: .5, Goals: .45, Finds: .5, Visitors: .2, Friends: .3, Errands: .4 };
  G.fair = (n, why) => {
    const q = G.SHARE[why]; if (!q) return n; const r = G.xpRate(S.lvl) * q, cap = r * 8, F = S.fair = S.fair || {}, o = F[why] || [S.day, 0], u = Math.max(0, o[1] - Math.max(0, S.day - o[0]) * r * G.DAY / 60), k = clamp((cap - u) / (cap * .35)); F[why] = [S.day, u + n * k]; return n * k;
  };
  G.addXp = (n, why = 'Sonstiges', at = null) => {
    n = Math.round(G.fair(n, why)); if (!(n > 0)) return; S.xp += n; if (S.an) { const k = S.an.xp = S.an.xp || {}; k[why] = (k[why] || 0) + n; } G.emit('gain', { n, why, at });
    while (S.xp >= G.xpNeed(S.lvl)) {
      S.xp -= G.xpNeed(S.lvl); S.lvl++; if (S.an) S.an.lv[S.lvl] = Math.round(S.an.play); const gift = G.lvGift(S.lvl); S.coins += gift;
      const un = [...G.BREEDS.filter(b => b.lvl === S.lvl).map(b => b.name + ' auf dem Markt'), ...G.ROOMS.filter(r => r.lvl === S.lvl && r.price).map(r => r.n), ...G.ITEMS.filter(i => i.lvl === S.lvl && !i.hid).map(i => i.n), ...(G.TINY || []).filter(i => i.lvl === S.lvl).map(i => i.n), ...G.LINES.flatMap(l => l.st.filter((q, k) => k && q.lvl === S.lvl).map(q => q.n)), ...G.SUPPLIES.filter(i => i.lvl === S.lvl).map(i => i.n), ...Object.values(G.FOODS).filter(f => f.lvl === S.lvl).map(f => f.n), ...G.SHOWS.filter(s => s.lvl === S.lvl).map(s => s.n), ...G.ROOM_UP_LVL.map((l, i) => l === S.lvl && i ? `Raum Stufe ${i + 1}` : 0).filter(Boolean), ...G.ROOMS.filter(r => r.nr && S.rooms[r.id] && [1, 2, 3, 4].some(i => G.stageLvl(r.id, i) === S.lvl)).map(r => `Eine neue Stufe für: ${r.n}`), ...G.loftAt(S.lvl) > G.loftAt(S.lvl - 1) ? ['Platz für eine Katze mehr'] : [], ...G.ui && G.ui.unlock9 ? G.ui.unlock9(S.lvl) : [], ...G.ui && G.ui.more9 ? G.ui.more9(S.lvl) : []];
      G.emit('levelup', { lvl: S.lvl, gift, un });
    }
    G.emit('xp');
  };
  G.log = (c, t) => { c.log.push([Math.floor(S.day), t]); if (c.log.length > 24) c.log.splice(1, 1); };

  /* ---------- new game ---------- */
  /* the player's own numbers: how long they played, doing what, and one line per day */
  const fresh = () => ({ play: 0, ses: 0, t: {}, days: [], lv: { 1: 0 }, now: {}, meals: 0, m0: 0 }); G.freshStats = fresh;
  G.track = (k, dt) => { if (!S.an) S.an = fresh(); const a = S.an; a.play += dt; a.now.t = (a.now.t || 0) + dt; a.t[k] = (a.t[k] || 0) + dt; };
  G.newGame = () => {
    S = {
      v: 1, lang: G.lang, t2: 1, t3: 1, t5: 1, t6: 1, t7: 1, t8: 1, t9: 1, t10: 1, t11: 1, t12: 1, t13: 1, t14: 1, t15: 1, t16: 1, t17: 1, t18: 1, t19: 1, t20: 1, t21: 1, t22: 1, t23: 1, t24: 1, t25: 1, t26: 1, tp9: {}, day: 1.02, store: [], mice: {}, coins: 320, xp: 0, lvl: 1, rep: 20, name: '', cats: [], rooms: { living: { lvl: 1, wall: 'plaster', floor: 'worn' } }, items: [], bag: { treat: 6 },
      mk: { idx: {}, hist: {}, trends: [], news: [] }, listings: [], studs: [], orders: [], offers: [], dex: {}, coats: {}, mess: [], gifts: [], hall: { wall: 'plaster', floor: 'hall9', v: 1 }, tips: 0, showNext: 1, showWins: [0, 0, 0, 0],
      food: 'kibble', ledger: [], births: [], tut: 0, goals: [], ach: {}, stats: { earned: 0, sold: 0, born: 0, petted: 0, played: 0, brushed: 0, scooped: 0, filled: 0, bought: 0, orders: 0, shows: 0, wins: 0, healed: 0, trained: 0, hybrids: 0, mythic: 0, gifts: 0, best: 0, treats: 0, items: 0 },
      ped: {}, rel: {}, doors: {}, uid: 1, nid: 1, set: { snd: true, mus: true, q: 'auto', pace: 'normal' }, started: false, seenDay: 1, an: fresh(), gid: G.keep ? G.keep.id() : '',
    };
    G.setNextId(1);
    const put = (id, x, z, r = 0) => S.items.push(mk(id, x, z, r));
    const mk = (id, x, z, r) => ({ id, uid: S.uid++, x, z, r, st: G.I[id].cap && G.I[id].use === 'eat' ? 5 : 0 });
    put('bowl', -5.75, -3.25); put('litter', 0, -3.0); put('cushion', -3.5, -2.5); put('ball', -1.75, .75);
    for (const b of G.BREEDS) { S.mk.idx[b.id] = 1 + gauss() * .08; S.mk.hist[b.id] = []; }
    for (let i = 0; i < 24; i++) stepMarket(true);
    G.starters = [];
    const looks = new Set();
    for (let i = 0; i < 3; i++) {
      let c, t = 0; do { c = G.founder(i === 2 ? 'dlh' : 'dsh', pick(['f', 'm']), S.day, 12 + i); t++; } while (t < 80 && (looks.has(G.look(c).name.split(' ')[0]) || G.look(c).fx || c.q > .75));
      looks.add(G.look(c).key.split(' ')[0]); c.w = 1; c.q = .45 + i * .04; if (G.starters.some(o => o.name === c.name)) c.name = pick(G.NAMES[c.sex].filter(n => !G.starters.some(o => o.name === n))); G.starters.push(c);
    }
    refreshMarket(true); S.orders = []; for (let i = 0; i < 2; i++) newOrder(true);
    G.fillGoals();
    return S;
  };
  G.adopt = c => { addCat(c, 'Eingezogen'); S.started = true; if (S.orders.length && !S.orders.some(o => o.gen)) { S.orders.shift(); newOrder(true); } const mate = c.sex === 'f' ? 'm' : 'f'; // make sure an affordable partner is for sale on day one
    const l = S.listings[0]; let m; do m = G.founder('dsh', mate, S.day, 12); while (G.look(m).fx); m.w = 1; l.cat = m; l.price = 95; l.note = 'Freundlich und auf der Suche nach einem Zuhause.'; l.who = pick(G.PEOPLE); };
  const addCat = (c, why) => {
    c.hd = +S.day.toFixed(2); S.cats.push(c); see(c); S.ped[c.id] = { n: c.name, b: G.breedKey(c), t: G.look(c).key, m: c.mom, d: c.dad, y: c.born, s: c.sex }; if (why) G.log(c, why); G.emit('catadd', c);
  };
  G.addCat = addCat;
  const see = c => {
    if (c.breed !== 'mix' && !S.dex[c.breed]) {
      S.dex[c.breed] = { d: Math.floor(S.day), by: c.mom ? 'bred' : 'met' };
      const b = G.B[c.breed]; if (b.mix) { S.stats.hybrids++; const r = Math.round(Math.max(160, b.price * .45)); S.coins += r; G.addXp(G.XP.hybrid, 'Breeding', c); G.emit('discover', { c, r }); } else G.addXp(G.XP.breed, 'Breeding', c); S.stats.kinds = G.BREEDS.filter(b => S.dex[b.id]).length;
    }
    const fx = G.look(c).fx; if (fx && !S.dex['fx_' + fx]) { S.dex['fx_' + fx] = { d: Math.floor(S.day) }; S.stats.mythic++; G.addXp(150, 'Breeding', c); }
    if (G.coatSee) G.coatSee(c);
  };
  G.removeCat = c => {
    S.cats = S.cats.filter(x => x !== c); S.offers = S.offers.filter(o => o.cat !== c.id); G.emit('catgone', c);
  };

  /* ---------- value ---------- */
  G.demand = c => {
    let i; if (c.breed !== 'mix') i = S.mk.idx[c.breed]; else { i = 0; for (const k in c.comp) i += c.comp[k] * S.mk.idx[k]; }
    for (const t of S.mk.trends) if (t.tag && G.matches(c, t.tag)) i *= t.m;
    return i;
  };
  G.condition = c => {
    const w = c.w, wf = w >= .9 && w <= 1.14 ? 1 : w < .9 ? 1 - (.9 - w) * 1.6 : 1 - (w - 1.14) * .95;
    return clamp(wf, .55, 1) * (.6 + .4 * c.hp / 100) * (.84 + .28 * c.happy / 100) * (c.ill ? c.ill.v ? .85 : .65 : 1);
  };
  /* what age does to the price: kittens cost the most, retired cats go for a small fee */
  const AGE = [[0, 1.15], [7, 1.15], [10, .82], [20, .66], [40, .52], [60, .42], [75, .3], [90, .2]];
  G.ageMul = a => { for (let i = 1; i < AGE.length; i++) if (a <= AGE[i][0]) { const [x, v] = AGE[i - 1], [y, w] = AGE[i]; return v + (w - v) * (a - x) / (y - x); } return .2; };
  G.stageMul = c => G.ageMul(G.age(c));
  G.valueRaw = c => (1 + (c.shine || 0) * .06) * G.basePrice(c) * (1 - (1 - G.sizeOf(c)) * .7) * G.qualityMul(c.q) * G.look(c).rare * G.stageMul(c) * (1 + c.train / 350) * (1 + c.titles.length * .14);
  /* very expensive cats have fewer takers, so the price climbs more slowly at the top */
  const soft = G.soft = v => v <= 1000 ? v : 1000 * Math.sqrt(v / 1000);
  G.value = c => Math.max(12, Math.round(soft(G.valueRaw(c) * G.condition(c) * G.demand(c) * (G.breedPlus ? G.breedPlus(c) : 1))));

  /* ---------- filters used by orders and trends ---------- */
  G.TAGS = {
    orange: ['orange', 'Orange Katzen'], black: ['black', 'Schwarze Katzen'], grey: ['blue-grey', 'Blaugraue Katzen'], white: ['white', 'Weiße Katzen'], tortie: ['Schildpatt oder Calico', 'Schildpatt- und Calico-Katzen'], tabby: ['tabby', 'Getigerte Katzen'], points: ['colour-pointed', 'Point-Katzen'],
    long: ['long-haired', 'Langhaarkatzen'], spots: ['spotted', 'Getupfte Katzen'], blueeye: ['blue-eyed', 'Blauäugige Katzen'], short: ['short-legged', 'Kurzbeinige Katzen'], fold: ['fold-eared', 'Faltohrkatzen'],
  };
  G.matches = (c, t) => {
    const l = G.look(c), n = l.key;
    switch (t) {
      case 'orange': return !!l.red_ && !l.fx && l.white < 2; case 'black': return /^Black/.test(n); case 'grey': return /^Blue/.test(n); case 'white': return l.white > .75; case 'tortie': return l.tort === 1 && l.white < 2;
      case 'tabby': return l.pattern > 0 && l.white < 2; case 'points': return l.point >= 1.4; case 'long': return l.long; case 'spots': return (l.pattern === 3 || l.pattern === 4) && l.white < 2; case 'blueeye': return l.eye === 'Blue' || l.eye === 'Odd-eyed'; case 'short': return l.munch; case 'fold': return l.fold;
    } return false;
  };
  G.fits = (c, o) => (!o.breed || c.breed === o.breed) && (!o.tag || G.matches(c, o.tag)) && (!o.sex || c.sex === o.sex) && (!o.young || G.age(c) < G.BREED_AGE) && (!o.stars || G.stars(c) >= o.stars) && (!o.trait || c.traits.includes(o.trait)) && G.age(c) >= G.SALE_AGE && !c.ill;
  G.wantText = o => {
    const w = []; if (o.stars) w.push(`mit mindestens ${o.stars} Sternen`); if (o.young) w.push(G.tx('young')); if (o.trait) w.push(G.low(G.TRAITS[o.trait].n)); if (o.sex) w.push(o.sex === 'f' ? 'weiblich' : 'männlich'); if (o.tag) w.push(G.tx(G.TAGS[o.tag][0]));
    /* i18n:off */return (o.breed ? G.B[o.breed].name : 'Katze (jede Rasse)') + w.map(x => ', ' + x).join('');/* i18n:on */
  };

  /* ---------- the market ---------- */
  const open = () => G.BREEDS.filter(b => b.lvl <= S.lvl);
  G.openBreeds = open;
  /* no headline twice in a row */
  const anew = (k, l) => { const u = S.mk.nk || (S.mk.nk = {}), was = u[k] || (u[k] = []); let i = Math.floor(G.rnd() * l.length); for (let n = 0; n < 9 && was.includes(i); n++) i = Math.floor(G.rnd() * l.length); was.unshift(i); was.length = Math.min(was.length, Math.floor(l.length * .6)); return l[i]; };
  function stepMarket(silent) {
    const m = S.mk;
    m.trends = m.trends.filter(t => t.till > S.day);
    for (const b of G.BREEDS) {
      let v = m.idx[b.id]; let pull = 1; for (const t of m.trends) if (t.breed === b.id) pull = t.m;
      v += (pull - v) * (pull === 1 ? .16 : .4) + gauss() * (.035 + .012 * G.TIERS[b.tier].i);
      m.idx[b.id] = clamp(v, .42, 2.4); const h = m.hist[b.id]; h.push(+m.idx[b.id].toFixed(3)); if (h.length > 24) h.shift();
    }
    if (silent) return;
    if (m.trends.length < 3 && G.rnd() < .5) {
      const up = G.rnd() < .68, till = S.day + ri(2, 5);
      if (G.rnd() < .6) {
        const lb = m.nb || (m.nb = []), bl = [...open(), ...G.BREEDS.filter(b => S.dex[b.id]), ...S.cats.filter(c => G.B[c.breed]).map(c => G.B[c.breed])], b = pick(bl.filter(b => !lb.includes(b.id) && !m.trends.some(t => t.breed === b.id)).concat(bl.length < 4 ? bl : [])) || pick(bl); lb.unshift(b.id); lb.length = Math.min(lb.length, 3); const mul = up ? rnd(1.35, 1.85) : rnd(.55, .75);
        m.trends.push({ breed: b.id, m: mul, till });
        news(up ? anew('u', [`Ein Popstar wurde mit dieser Rasse fotografiert: ${b.name}. Jetzt wollen alle eine.`, `${b.name} gewinnt live im Fernsehen den Titel „Beste der Show“. Die Preise steigen.`, `Eine Katze der Rasse ${b.name} hat ein Kind vor einer Schlange gerettet. Die Nachfrage schießt hoch.`, `Diese Rasse lief in den Wetterbericht und setzte sich auf den Freitag: ${b.name}. Jetzt wollen alle eine.`, `Eine ${b.name} klaut eine ganze Wurst: zehn Millionen Aufrufe. Käufer zahlen mehr.`, `Im Rathaus wurde eine neue Bürokatze gesehen. Rasse: ${b.name}. Jetzt will die ganze Stadt eine.`, `Eine Katze der Rasse ${b.name} fand über drei Landkreise nach Hause. Die Herzen schmelzen, die Preise steigen.`, `Ein berühmter Maler malt nur noch eine Rasse: ${b.name}. Sammler wollen das Original.`]) : anew('d', [`Zu viele Würfe diese Woche: ${b.name}. Die Preise sinken.`, `${b.name} ist aus der Mode. Käufer zahlen weniger.`, `Eine Katze der Rasse ${b.name} saß in der Hochzeitstorte eines Filmstars. Käufer zögern.`, `In jedem zweiten Fenster sitzt diese Woche dieselbe Rasse: ${b.name}. Die Preise rutschen.`, `${b.name}? „So letzter Sommer“, schreibt eine Zeitschrift. Käufer zahlen weniger.`]), up);
      } else {
        const t = pick(Object.keys(G.TAGS).slice(0, S.lvl > 7 ? 12 : 8)); const mul = up ? rnd(1.2, 1.5) : rnd(.7, .85);
        m.trends.push({ tag: t, m: mul, till });
        news(up ? anew('t', [`${G.TAGS[t][1]} liegen online im Trend. Käufer zahlen extra.`, `Dank einer neuen Zeichentrickfigur wollen alle ${G.low(G.TAGS[t][1])}.`, `Ein Kalender nur mit dieser Sorte war in einer Stunde ausverkauft: ${G.low(G.TAGS[t][1])}. Käufer zahlen extra.`]) : anew('o', [`${G.TAGS[t][1]} sind diese Woche nicht gefragt.`, `Im Moment fragt niemand danach: ${G.low(G.TAGS[t][1])}. Käufer zahlen weniger.`]), up);
      }
    }
  }
  /* the scales report at most twice a day, and several cats at once */
  let wq = [], wd = -9; const weighed = c => { if (!wq.includes(c)) wq.push(c); }, scales = () => { if (!wq.length) return; if (S.day < wd) wd = -9; if (S.day - wd < .5) return; wq = wq.filter(c => c.off && S.cats.includes(c)); const o = wq.length && wq[0].off, l = wq.filter(c => c.off === o); if (!l.length) return; wq = wq.filter(c => c.off !== o); wd = S.day; const [c] = l, n = l.length - 1; if (o < 0) toast(n ? `${c.name} und ${n} weitere werden dünn. Kräftiges Futter in einem eigenen Napf würde helfen.` : `${c.name} wird dünn. Gehaltvolles Futter im eigenen Napf würde helfen.`, 'info', c.id); else toast(n ? `${c.name} und ${n} weitere werden pummelig. Leichte Kost im eigenen Napf würde helfen.` : `${c.name} wird pummelig. Leichte Kost im eigenen Napf würde helfen.`, 'info', c.id); };
  /* A Persian, but an American Shorthair */ G.an = t => t.replace(/\b([Aa]) (?=[AIO]|E(?!u))/g, '$1n ');
  const news = (t, up) => { t = G.an(t); S.mk.news.unshift({ d: Math.floor(S.day), t, up }); S.mk.news.length = Math.min(S.mk.news.length, 12); G.emit('news', { t, up }); };
  const NOTE = ['Vom Tierarzt geprüft und startklar.', 'Schnurrt bei Berührung.', 'Umzug ins Ausland, liebes Zuhause gesucht.', 'Aus einem kleinen Familienwurf.', 'Etwas nervös, sehr lieb.', 'Mit Papieren.', 'Isst wie ein Pferd.', 'Showkarriere beendet.', 'Versteht sich mit allen.'];
  /* the finer the breed, the rarer it is on the market; breeds you have never met come by a little sooner */
  const TW = { D: 1.2, C: 1, B: .72, A: .4, S: .19 }, tw = b => TW[b.tier] * (S.dex[b.id] ? 1 : 1.35);
  function listing() {
    const o = [...open(), ...G.BREEDS.filter(b => b.mix && S.dex[b.id])], can = Math.max(S.coins, 250) * 1.4, b = wpick(o.map(b => [b, (b.mix ? .3 : 1 + (b.lvl >= S.lvl - 2 ? 1.6 : 0)) * tw(b) * (b.price * .8 < can ? 1 : .3) * (S.mk.want && S.mk.want.b === b.id ? 5 + 4 * Math.max(0, S.day - S.mk.want.d) : 1)]));
    const first = !S.stats.born, young = !first && G.rnd() < .35, age = young ? rnd(4.2, 9) : rnd(first ? 10.4 : 10, 32); let c = null;
    if (S.lvl > 1 && G.rnd() < .16) { const d = pick(open()); if (d !== b && !(G.B[b.id].id + d.id).match(/^(dsh|dlh)(dsh|dlh)$/)) { c = G.kitten(G.founder(b.id, 'f', S.day, 20), G.founder(d.id, 'm', S.day, 20), S.day - age, { mixChance: 0 }); c.mom = c.dad = 0; c.momN = c.dadN = ''; c.gen = 0; if (G.look(c).fx) c = null; } }
    c = c || G.founder(b.id, null, S.day, age); G.coats.patShop(c, G.coats.dice(c, 'w'));
    c.happy = 60; let k = rnd(.98, 1.3), note = pick(NOTE);
    const deal = first ? 1 : G.rnd();
    if (deal < .1) { k = rnd(.6, .75); note = 'Muss schnell weg. Preis gilt nur heute.'; }
    else if (deal < .2) { k = rnd(.55, .7); c.hp = 62; c.ill = { id: pick(Object.keys(G.ILLS).slice(0, 5)), d: S.day }; note = 'Gekauft wie gesehen. Wirkt etwas angeschlagen.'; }
    else if (deal < .28) { c.w = rnd(1.35, 1.55); k = rnd(.8, .95); note = 'Sehr gut genährt. Braucht ein aktives Zuhause oder eine gute Physiotherapie.'; }
    if (c.breed === 'mix' && k > .95) note = pick(['Ein Unfall, aber ein glücklicher.', 'Mama hat Papiere. Papa hat einen Ruf.', 'Keine Papiere, viel Charme.']); const save = c.ill; c.ill = null; const v = soft(G.valueRaw(c) * G.demand(c) * clamp(G.condition(c) * 1.05, .6, 1)); c.ill = save;
    return { cat: c, price: Math.max(35, Math.round(v * k / 5) * 5), note, who: G.someone(), till: S.day + ri(1, 3) };
  }
  function refreshMarket(all) {
    S.listings = all ? [] : S.listings.filter(l => l.till > S.day && G.rnd() > .2);
    const n = Math.min(8, 5 + Math.floor(S.lvl / 3)); while (S.listings.length < n) S.listings.push(listing());
    S.studs = S.studs.filter(x => x.from); const fancy = open(), late = [...fancy].sort((a, b) => b.lvl - a.lvl).slice(0, 8), any = l => wpick(l.map(b => [b, tw(b)]));
    for (let i = 0; i < 4; i++) { const b = any(i < 2 ? late : fancy), c = G.founder(b.id, 'm', S.day, 25); c.q = clamp(c.q + .14, 0, .97); S.studs.push({ cat: c, fee: Math.max(25, Math.round(soft(G.valueRaw(c)) * .42 / 5) * 5) }); }
    G.emit('market');
  }
  G.refreshFee = () => 10 + S.lvl * 8;
  G.payRefresh = () => { if (G.pay(G.refreshFee(), 'Market')) { refreshMarket(true); return true; } };
  G.buyCat = l => {
    if (G.used() >= G.cap()) { toast('Dein Haus ist voll. Verbessere einen Raum, öffne einen neuen oder verkaufe erst eine Katze.', 'bad'); G.emit('sound', 'no'); return false; }
    if (!G.pay(l.price, 'Cats bought')) return false;
    S.listings = S.listings.filter(x => x !== l); const c = l.cat;
    if (c.breed !== 'mix') S.mk.idx[c.breed] = clamp(S.mk.idx[c.breed] * 1.02, .4, 2.4);
    S.stats.bought++; addCat(c, `Gekauft von ${l.who} für ${money(l.price)}`); if (G.few('buy', 3)) G.addXp(G.XP.buy, 'Market', c); ev('buy'); toast(`${c.name} (${G.breedName(c)}) gehört jetzt dir!`, 'good', c.id); G.emit('sound', 'coin'); G.emit('buy', c); return true;
  };

  /* selling */
  G.canSell = c => c.away ? G.awayText(c) + ' genau jetzt.' : c.resv ? `Versprochen an ${c.resv.who}.` : ((G.agents && G.agents.get(c.id)) || {}).st === 'boxed' ? G.agents.get(c.id).k === 'tub' ? 'Noch in der Wanne.' : 'Noch in der Transportbox.' : c.fav ? 'Als Liebling markiert. Entferne zuerst das Herz.' : G.age(c) < G.SALE_AGE ? `Zu jung. Kann die Mutter in ${G.until(c, G.SALE_AGE)} verlassen.` : c.preg ? 'Erwartet Kätzchen. Warte, bis sie da sind.' : S.cats.some(k => k.mom === c.id && G.age(k) < 2.5) ? 'Säugt noch winzige Kätzchen.' : c.from ? `Ein Geschenk von ${c.from}. Geschenke bleiben bei dir.` : S.cats.length < 2 ? 'Das ist deine einzige Katze!' : !S.stats.born && !c.mom && S.cats.filter(k => !k.mom && k.sex === c.sex).length < 2 ? 'Diese brauchst du für deine ersten Kätzchen.' : '';
  /* from eight weeks on a kitten can be promised: a deposit now, the rest when it moves out */
  G.canRes = c => { const a = G.age(c); return a >= G.WEAN && a < G.SALE_AGE && !c.away && !c.fav && !c.resv && ((G.agents && G.agents.get(c.id)) || {}).st !== 'boxed'; };
  G.saleErr = c => G.canRes(c) ? '' : c.resv ? `Versprochen an ${c.resv.who}.` : G.canSell(c);
  G.DEP = .4; const reserve = (c, amt, who) => { const dep = Math.round(amt * G.DEP); c.resv = { who, amt: Math.round(amt), dep }; c.sale = null; S.offers = S.offers.filter(o => o.cat !== c.id); G.earn(dep, 'Deposits'); if (!c.rx9) { c.rx9 = 1; G.addXp(5, 'Market', c); } G.log(c, `Versprochen an ${who}`); toast(`${who} reserviert ${c.name} und zahlt ${money(dep)} an. Die restlichen ${money(c.resv.amt - dep)} gibt es bei der Abholung.`, 'good', c.id); G.emit('sale'); G.emit('sound', 'coin'); G.emit('reserved', c); ev('reserve'); };
  G.unReserve = c => { const r = c.resv; if (!r || !G.pay(r.dep, 'Deposits')) return false; c.resv = null; S.rep = Math.max(0, S.rep - 2); toast(`${r.who} bekommt die Anzahlung zurück. ${c.name} bleibt.`, 'info', c.id); G.emit('sale'); return true; };
  const pickUp = c => { const a = (G.agents && G.agents.get(c.id)) || {}, r = c.resv; if (c.fav || c.ill || c.away || S.cats.length < 2 || a.st === 'held' || a.st === 'boxed' || a.bth || a.by || a.row) return; c.resv = null; sell(c, r.amt, r.who, 'pickup', r.dep); toast(`${r.who} holt ${c.name} ab und zahlt die restlichen ${money(r.amt - r.dep)}.`, 'good'); };
  G.list = (c, price, quiet) => { const e = G.saleErr(c); if (e) { toast(e, 'bad'); return false; } c.sale = { price: Math.round(price), d: S.day }; ev('list'); if (!quiet) toast(`${c.name} steht für ${money(price)} zum Verkauf. Bald kommen Käufer vorbei.`, 'info', c.id); G.emit('sale'); return true; };
  G.unlist = c => { c.sale = null; S.offers = S.offers.filter(o => o.cat !== c.id); G.emit('sale'); };
  /* only so many people come by in one day */
  G.buyers = () => 6.6 + G.rep() / 40 + S.lvl / 20 + (S.lf && S.lf.buyers || 0) + G.perk('buyers');
  G.interest = (c, price) => clamp(Math.pow(G.value(c) / price, 3.2), .03, 2.4) * 2.6 * (1 + G.rep() / 130) * (G.age(c) < 8 ? 1.35 : G.stage(c) === 'senior' ? .5 : c.neut ? 1.15 : .85);
  G.sellXp = (c, amt) => (10 + Math.sqrt(amt) * 1.3) * (c.mom || c.hd === undefined ? 1 : clamp((S.day - c.hd) / 2, .08, 1)); /* born here, or at home for two days: all of it */
  const sell = (c, amt, who, how, dep = 0) => {
    const h = c.happy, b = c.breed;
    G.earn(amt - dep, 'Cats sold'); S.stats.sold++; if (amt > S.stats.best) S.stats.best = Math.round(amt);
    S.rep = clamp(S.rep + (c.hp > 75 && h > 55 && !c.ill ? (S.rep > 80 ? .3 : S.rep > 55 ? .6 : 1.1) : -1.6) + (how === 'order' ? 1.2 : 0), 0, 100);
    for (const k in c.comp) { const t = G.TIERS[G.B[k].tier].i; S.mk.idx[k] = clamp(S.mk.idx[k] * (1 - (.035 + .011 * t) * c.comp[k]), .4, 2.4); }
    G.addXp(G.sellXp(c, amt), 'Market', c); if (S.ped[c.id]) S.ped[c.id].sold = [Math.round(amt), who];
    G.emit('sold', { c, amt, who, how }); G.removeCat(c); ev('sell', c);
  };
  G.sellTo = (c, amt, who, how) => { if (G.canSell(c)) return false; sell(c, amt, who, how); return true; };
  /* the dealer pays less for every further cat on the same day */
  G.dealer = c => { const n = S.dl && S.dl[0] === Math.floor(S.day) ? S.dl[1] : 0; return Math.round(G.value(c) * .62 * Math.pow(.86, n)); };
  G.sellDealer = c => { const e = G.canSell(c); if (e) { toast(e, 'bad'); return; } const v = G.dealer(c), d = Math.floor(S.day); S.dl = [d, S.dl && S.dl[0] === d ? S.dl[1] + 1 : 1]; sell(c, v, 'die Tierhandlung', 'dealer'); };
  G.LINES = ['Meine Kinder haben schon einen Namen ausgesucht.', 'Ich wollte nur einen Kaffee. Ich gehe mit einer Katze.', 'Genau diese habe ich gesucht.', 'Meine alte Katze braucht Gesellschaft.', 'Ist sie immer so flauschig?', 'Für dieses Gesicht bin ich zwei Stunden gefahren.', 'Mein Vermieter sagt nein. Mein Herz sagt ja.', 'Sie hat mir zugezwinkert. Damit ist es entschieden.'];
  function visitor(c) {
    const v = G.value(c), price = c.sale.price, will = v * (1.0 + gauss() * .2);
    const who = G.someone();
    if (will >= price) { if (G.canRes(c)) reserve(c, price, who); else sell(c, price, who, 'ask'); return; }
    if (will > price * .62) { S.offers.push({ id: S.nid++, cat: c.id, who, amt: Math.round(will), max: Math.round(will * rnd(1.02, 1.24)), till: S.day + .8, line: pick(G.LINES), tries: 0 }); G.emit('offer'); toast(`${who} bietet ${money(will)} für ${c.name}.`, 'offer', c.id); }
  }
  G.accept = o => { const c = G.cat(o.cat); S.offers = S.offers.filter(x => x !== o); if (!c) return; if (G.canRes(c)) reserve(c, o.amt, o.who); else if (!G.canSell(c)) sell(c, o.amt, o.who, 'offer'); };
  G.decline = o => { S.offers = S.offers.filter(x => x !== o); G.emit('offer'); };
  G.counter = (o, amt) => { // haggle: returns 'yes' | 'meet' | 'no'
    const c = G.cat(o.cat); if (!c) return 'no'; o.tries++;
    if (amt <= o.max) { o.amt = amt; S.offers = S.offers.filter(x => x !== o); if (G.canRes(c)) reserve(c, amt, o.who); else sell(c, amt, o.who, 'offer'); ev('haggle'); return 'yes'; }
    if (o.tries >= 2 || amt > o.max * 1.3) { G.decline(o); return 'no'; }
    o.amt = Math.round((o.amt + o.max) / 2); G.emit('offer'); return 'meet';
  };

  /* ---------- customer orders ---------- */
  G.TAGS1 = ['orange', 'black', 'grey', 'tabby', 'tortie', 'long', 'white'];
  function newOrder(easy) {
    const o = { id: S.nid++, who: G.someone(), till: S.day + ri(5, 9) }, hard = easy ? 0 : Math.min(1, S.lvl / 22);
    const pool = [...open(), ...G.BREEDS.filter(b => b.mix && S.dex[b.id])]; let base = 0, m = 1.2;
    if (!easy && G.rnd() < .62) { const b = wpick(pool.map(b => [b, S.cats.some(c => c.breed === b.id) ? 5 : 1])); o.breed = b.id; base = b.price * 1.1; }
    else { const own = S.cats.filter(c => c.breed !== 'mix').map(c => G.B[c.breed].price); base = 130 + S.lvl * 18 + (own.length ? Math.max(...own) * .35 : 0); o.tag = pick(['orange', 'black', 'grey', 'tabby', 'tortie', 'long', 'white'].concat(S.lvl > 4 ? ['points', 'blueeye'] : [])); m += { white: .45, tortie: .25, grey: .2, points: .3, blueeye: .35 }[o.tag] || .1; }
    if (o.tag && G.NBN[o.who] && G.rnd() < .6) o.tag = G.NBN[o.who].like;
    /* the first order of all, and the one a chapter asks for, is always one the player can fill soon */
    const gen = !S.stats.orders && !S.orders.some(q => q.gen), mine = gen ? pick(S.cats.filter(c => !c.fav && G.age(c) >= G.SALE_AGE && G.TAGS1.some(t => G.matches(c, t)))) || pick(S.cats.filter(c => G.TAGS1.some(t => G.matches(c, t)))) : null;
    if (mine) { o.gen = 1; delete o.breed; o.tag = pick(G.TAGS1.filter(t => G.matches(mine, t))); base = base || G.B[mine.breed].price; o.pay = Math.round(soft(base * 1.35) / 5) * 5; o.xp = 20 + Math.round(Math.sqrt(o.pay) * 1.4); o.till = S.day + 12; o.line = 'So eine Katze passt. Hauptsache, wir können sie lieb haben.'; S.orders.push(o); return; }
    if (o.breed && G.rnd() < .3) { const t = pick(['orange', 'grey', 'tortie', 'black']); const b = G.B[o.breed]; if (b.g.O === G.WILD.O) { o.tag = t; m += .4; } }
    if (G.rnd() < .35) { o.sex = pick(['f', 'm']); m += .18; if (o.tag === 'tortie') o.sex = 'f'; }
    if (G.rnd() < .3) { o.young = 1; m += .3; }
    if (G.rnd() < .15 + hard * .4) { o.stars = G.rnd() < .7 ? 3 : 4; m += o.stars === 4 ? .7 : .25; }
    if (G.rnd() < .14) { o.trait = pick(Object.keys(G.TRAITS)); m += .45; }
    o.pay = Math.round(soft(base * m * rnd(.95, 1.2)) / 5) * 5; o.xp = 20 + Math.round(Math.sqrt(o.pay) * 1.4);
    o.line = pick(['Es ist eine Geburtstagsüberraschung.', 'Wir haben einen großen Garten und einen leeren Korb.', 'Für meine Oma. Sie ist sehr wählerisch.', 'Unser Buchladen braucht eine Katze.', 'Ich habe es meiner Tochter versprochen.', 'Im Leuchtturm wird es einsam.', 'Passend zu meinen Vorhängen. Im Ernst.', 'Unsere Bäckerei hat ein Mäuseproblem.']);
    S.orders.push(o);
  }
  G.deliver = (o, c) => { const e = G.canSell(c); if (e) { toast(e, 'bad'); return; } S.orders = S.orders.filter(x => x !== o); S.stats.orders++; G.addXp(o.xp, 'Market', c); sell(c, o.pay, o.who, 'order'); ev('order'); G.emit('orders'); };
  G.dropOrder = o => { S.orders = S.orders.filter(x => x !== o); G.emit('orders'); };

  /* ---------- breeding ---------- */
  G.canBreed = c => {
    const a = G.age(c); if (c.away) return G.awayText(c); if (a < G.BREED_AGE) return `Zu jung (noch ${G.until(c, G.BREED_AGE).replace('Tagen', 'Tage')})`; if (a > G.SENIOR_AGE && !c.ever) return 'Genießt den Ruhestand';
    if (c.neut) return 'Kastriert'; if (c.preg) return 'Schon trächtig'; if (c.court) return G.dateText(c); if (c.sex === 'f' && c.litters >= G.MAX_LITTERS) return `Hatte ihre ${G.MAX_LITTERS} Würfe`; if (c.cool > S.day) return `Ruht sich aus (noch ${G.span(c.cool - S.day).replace('Tagen', 'Tage')})`; if (c.ill) return 'Fühlt sich nicht gut'; if (c.hp < 45) return 'Zu schwach'; if (c.happy < 35) return 'Zu unglücklich'; if (c.w > 1.5) return 'Zu schwer'; return '';
  };
  /* on the way to each other is not a date yet */
  G.dateText = c => { const k = c.court; if (!k) return ''; if (k.met) return 'Beim Date'; const o = k.with ? G.cat(k.with) : k.dad; return o ? `Auf dem Weg zu ${o.name}` : 'Beim Date'; };
  G.pregK = c => c.preg ? clamp((S.day - c.preg.d) / Math.max(.05, c.preg.due - c.preg.d)) : 0;
  G.full = () => G.used() > G.cap() ? 'Das Haus ist zu voll für weitere Kätzchen' : '';
  G.rested = c => !c.litters || S.day >= (c.rest || 0);
  G.pairErr = (a, b) => G.canBreed(a) || G.canBreed(b) || G.full() || (G.related(a, b) ? 'Zu eng verwandt' : '');
  const snap = G.snapOf = c => ({ id: c.id, name: c.name, g: c.g, p: c.p, q: c.q, breed: c.breed, comp: c.comp, traits: c.traits, gen: c.gen, odd: c.odd, sex: c.sex, happy: c.happy, seed: c.seed, mk: c.mk, xg: c.xg, ...(c.vw ? { vw: c.vw } : {}) });
  G.pair = (mom, dad, o = {}) => {
    const stud = o.stud, e = stud ? G.canBreed(mom) || G.full() : G.pairErr(mom, dad); if (e) { toast(e, 'bad'); return false; }
    const w = G.meetErr && G.meetErr(mom, dad, !!stud); if (w) { toast(w.t, 'info', w.c[0].id); return false; }
    if (stud && !G.pay(stud.fee, 'Stud fees')) return false;
    for (const k of ['vitamin', 'dust']) if (o[k]) { if (!(S.bag[k] > 0)) o[k] = false; else S.bag[k]--; }
    mom.court = { with: stud ? 0 : dad.id, dad: snap(dad), o: { v: !!o.vitamin, d: !!o.dust, r: G.rested(mom) ? 1 : 0 }, till: S.day + .5 }; if (!stud) dad.court = { with: mom.id, till: S.day + .5 };
    ev('pair'); G.emit('date', { mom, dad: stud ? null : dad, stud: stud ? dad : null, fee: stud ? stud.fee : 0, o: { vitamin: !!o.vitamin, dust: !!o.dust } }); return true;
  };
  G.conceive = (mom, sure) => {
    const k = mom.court; if (!k) return; mom.court = null; const d = G.cat(k.with); if (d) { d.court = null; d.cool = S.day + .4; }
    if (sure || G.rnd() < .74 + mom.happy * .0026) { mom.preg = { dad: k.dad, d: S.day, due: S.day + G.PREG_DAYS * (S.stats.born ? S.stats.born < 7 ? .8 : 1 : .38), o: k.o }; G.log(mom, `Erwartet Kätzchen mit ${k.dad.name}`); toast(`${mom.name} erwartet Kätzchen!`, 'love', mom.id); G.emit('sound', 'love'); G.emit('hearts', mom); }
    else { mom.cool = S.day + .1; toast(`Diesmal kein Glück für ${mom.name} und ${k.dad.name}. Glückliche Katzen haben bessere Chancen.`, 'info', mom.id); } G.emit('dated', { mom, dad: d || null, ok: !!mom.preg });
  };
  function birth(mom) {
    const p = mom.preg; mom.preg = null; mom.cool = S.day + G.REST; mom.rest = S.day + G.RESTED; mom.litters++; const nest = S.items.some(i => G.I[i.id].nest), nur = S.rooms.nursery ? S.rooms.nursery.lvl : 0;
    const wish = G.R9 ? G.R9.litter() : '', n = Math.min(9, G.litterSize(mom, p.dad, p.o.v, p.o.r ?? 1) + (wish === 'more' ? 1 : 0)), kits = [];
    const my = (S.rooms.garden ? G.roomV('garden') : 1) * G.coats.myth() + (p.o.d ? 9 : 0), rec = mom.breed !== 'mix' && p.dad.breed !== 'mix' && G.RECIPES[[mom.breed, p.dad.breed].sort().join('+')];
    for (let i = 0; i < n; i++) { const k = G.kitten(mom, p.dad, S.day, { mythic: my, q: (nest ? .015 : 0) + nur * .008 + (wish === 'coat' ? .05 : 0) + (p.o.v ? .03 : 0) + (p.o.r === 0 ? -.03 : .02) + (G.bondQ ? G.bondQ(mom, p.dad) : 0) }); { const used = new Set([...kits, ...S.cats].map(x => x.name)); for (let t = 0; t < 40 && used.has(k.name); t++) k.name = pick(G.NAMES[k.sex]); } kits.push(k); } if (rec) G.coats.tried(rec, kits); G.coats.born(kits); G.coats.patBorn(mom, p.dad, kits);
    { const b = S.stats.born; if (b < 7) for (const k of kits) k.hurry = b ? .2 : .5; }
    G.log(mom, `${n} Kätzchen geboren`); const dc = G.cat(p.dad.id); if (dc) G.log(dc, `Vater von ${n} geworden`);
    S.stats.born += n; for (const k of kits) { G.emit('kitspawn', { k, mom, i: kits.indexOf(k) }); addCat(k, `Kind von ${mom.name} und ${p.dad.name}`); }
    G.addXp(G.XP.birth + n * G.XP.kit, 'Breeding', mom); S.births.push({ mom: mom.id, momN: mom.name, dadN: p.dad.name, dad: p.dad, kits: kits.map(k => k.id), d: Math.floor(S.day) }); ev('birth', n); G.emit('birth', { mom, kits });
  }

  /* ---------- care ---------- */
  G.vetCut = () => S.rooms.spa ? 1 - G.roomV('spa') / 130 : 1;
  G.TAXI = 15;
  const vetPrice = (c, what) => Math.round({ heal: c.ill && !c.ill.v ? G.ILLS[c.ill.id].cost + 10 : 25, vac: 45, dna: 70, neuter: 60, phys: 30 }[what] * G.vetCut() * (what === 'neuter' || what === 'dna' ? 1 : G.perkLow('vet')));
  G.vetCost = vetPrice;
  /* the taxi takes the cat for you: less fun, a small fee, and it takes a while */
  G.vet = (c, what) => {
    if (c.away) return false; const cost = vetPrice(c, what) + (what === 'dna' ? 0 : G.TAXI); if (!G.pay(cost, 'Vet')) return false;
    if (what === 'dna') { c.dna = true; toast(`Die DNA-Ergebnisse von ${c.name} sind da. Verborgene Gene stehen jetzt auf der Karte.`, 'good', c.id); ev('dna'); return true; }
    c.away = { till: S.day + (S.rooms.spa ? .05 : .13), what }; G.unlist(c); G.emit('away', c); toast(what === 'phys' ? `${c.name} fährt mit dem Taxi zu Splash Paws.` : `${c.name} fährt mit dem Tierarzt-Taxi los.`, 'info'); ev('vet'); return true;
  };
  /* ---------- Splash Paws, the physiotherapy centre: sport for heavy cats, fun for all others ---------- */
  G.PHYS_AGE = 8; G.physErr = c => G.age(c) < G.PHYS_AGE ? 'Kätzchen bewegen sich zu Hause genug' : c.preg ? `${c.name} sollte es jetzt ruhig angehen` : c.ill && c.ill.id !== 'joints' ? `Erst mit ${c.name} zum Tierarzt` : (c.phyT || 0) > S.day ? `${c.name} braucht eine Pause. Nächste Stunde in ${G.span(c.phyT - S.day)}` : '';
  /* weight after a session with 0 (taxi) to 3 stars; nobody gets thinner than ideal */
  G.physW = (c, st) => c.w <= 1 ? c.w : Math.max(1, c.w - [.032, .042, .055, .07][st] * (c.w > 1.28 ? 1.3 : 1));
  G.physDone = (c, st) => {
    const w0 = c.w; c.w = G.physW(c, st); c.act = clamp((c.act || 0) + .3 + st * .1, 0, 1); c.tone = Math.min(1, (c.tone || 0) + .2 + st * .08); c.phyT = S.day + .8; c.n.energy = Math.max(12, c.n.energy - 28); c.n.food = Math.max(20, c.n.food - 10); c.n.fun = Math.min(100, c.n.fun + 22 + st * 8); c.hp = Math.min(100, c.hp + 4 + st * 2); if (c.ill && c.ill.id === 'joints') { c.ill = null; c.well = S.day; S.stats.healed++; G.log(c, 'Das Wasser tat den steifen Gelenken gut'); }
    c.phy = (c.phy || 0) + 1; if (st) { c.n.love = Math.min(100, c.n.love + st * 5); c.bond = Math.min(100, (c.bond || 0) + st * 2); G.addXp(5 + st * 5, 'Care', c); } S.stats.physio = (S.stats.physio || 0) + 1; ev('physio'); if (c.phy === 1) G.log(c, 'Erste Schritte auf dem Wasser­laufband'); if (w0 > 1.14 && c.w <= 1.14) { G.log(c, 'Idealgewicht erreicht'); G.gain('ideal', 'Care', c); toast(`${c.name} hat das Idealgewicht erreicht!`, 'love', c.id); G.emit('hearts', c); }
    if (c.phy % 5 === 0) { const f = S.lf && S.lf.fits; if (f && !f.gym) { f.gym = 1; toast('Eine volle Stempelkarte! Das Sportstirnband gehört dir. Du findest es bei der Kleidung.', 'love', c.id); G.emit('fit'); } else { const r = 60 + S.lvl * 15; G.earn(r, 'Goals'); toast(`Eine volle Stempelkarte! ${money(r)} Münzen zurück.`, 'love', c.id); } G.emit('sound', 'gift'); }
  };
  /* what the visit did; care is 0 to 3 stars for the gentle hands of the player */
  G.vetDone = (c, w, care = 0) => {
    let care0 = 1;
    if (w === 'heal') { const i9 = c.ill; if (c.ill) { G.log(c, `Behandelt: ${G.low(G.ILLS[c.ill.id].n)}`); S.stats.healed++; } c.ill = G.cure && G.cure.home(c, i9, care) || null; c.well = S.day; c.hp = Math.min(100, c.hp + 45 + care * 4); } else if (w === 'neuter') { c.neut = 1; c.hp = Math.max(40, c.hp - 10); G.log(c, c.sex === 'f' ? 'Beim Tierarzt kastriert' : 'Beim Tierarzt kastriert'); } else { if (S.day - (c.vac ?? -99) < 10) care0 = .25; c.vac = S.day; c.hp = Math.min(100, c.hp + 10); G.log(c, 'Geimpft'); }
    if (care) { c.n.love = Math.min(100, c.n.love + care * 7); c.bond = Math.min(100, (c.bond || 0) + care * 2); G.addXp((4 + care * 5) * care0, 'Care', c); S.stats.vets = (S.stats.vets || 0) + 1; ev('vettrip'); } ev('healed');
  };
  const back = c => {
    if (G.taxi && G.taxi.hold(c)) return; const w = c.away.what, dn = c.away.done; c.away = null; if (w === 'lost') { c.n.food = Math.min(c.n.food, 35); c.n.clean = Math.min(c.n.clean, 40); c.n.love = Math.max(35, c.n.love - 8); G.log(c, 'Kam nach einer Nacht draußen allein nach Hause'); toast(`${c.name} spaziert allein nach Hause, staubig und sehr zufrieden.`, 'good', c.id); G.emit('back', c); return; } if (w === 'phys') { if (!dn) G.physDone(c, 0); toast(`${c.name} ist zurück von Splash Paws, müde und stolz.`, 'good', c.id); G.emit('back', c); return; } if (!dn) G.vetDone(c, w);
    toast(`${c.name} ist zurück vom Tierarzt: ${w === 'heal' ? c.ill ? `schon etwas munterer, mit ${G.cure.MED[c.ill.id].n.toLowerCase()} in der Tasche` : 'Es geht schon viel besser' : w === 'neuter' ? 'etwas schläfrig und ab jetzt viel ruhiger' : 'geimpft für zwei Jahreszeiten'}.`, 'good', c.id); G.emit('back', c);
  };
  /* every bowl can have a food of its own */
  G.foodOf = it => G.FOODS[it.fd] ? it.fd : S.food;
  G.goodFood = (c, k) => { const F = G.FOODS[k], a = G.age(c); return a < G.BREED_AGE ? k === 'kitten' || c.w < .85 && k === 'rich' : c.w < .9 ? k === 'rich' : c.w > 1.14 ? !!F.down : G.stage(c) === 'senior' ? k === 'senior' : k === 'premium' || k === 'garden' || k === 'sea'; };
  G.recFood = c => { const ok = k => G.FOODS[k].lvl <= S.lvl, a = G.age(c); return a < G.BREED_AGE && ok('kitten') ? 'kitten' : c.w < .9 ? ok('rich') ? 'rich' : 'kibble' : c.w > 1.14 ? ok('lean') ? 'lean' : 'light' : G.stage(c) === 'senior' && ok('senior') ? 'senior' : 'premium'; };
  /* one cat eats apart: into the room, and all its doors shut */
  G.eatApart = (c, r) => {
    const H = G.house, m = H.center(r), a = G.agent(c), b = S.items.find(i => G.I[i.id].use === 'eat' && H.roomAt(i.x, i.z) === r); let p = null; for (let k = 0; k < 60 && !p; k++) { const q = { x: m.x + (k ? G.rnd() - .5 : 0) * 5, z: m.z + (k ? G.rnd() - .5 : 0) * 5 }; if (H.isOpen(q.x, q.z) && H.free(q.x, q.z) && H.roomAt(q.x, q.z) === r) p = q; }
    if (H.roomAt(a.x, a.z) !== r) { if (!p) return null; G.settle(c, p.x, p.z); } else p = { x: a.x, z: a.z }; for (const d of H.doors()) if (!d.shut && (d.a === r || d.b === r)) H.toggleDoor(d.k); c.apart = r.id; S.stats.apart = (S.stats.apart || 0) + 1; return p; };
  G.eatTogether = c => { const r = c.apart && G.R[c.apart]; delete c.apart; if (!r) return; for (const d of G.house.doors()) if (d.shut && !d.front && (d.a === r || d.b === r)) { G.house.toggleDoor(d.k); break; } };
  G.scoop = it => { if (it.st < .5) return false; it.st = 0; S.stats.scooped++; G.gain('scoop', 'Care', it); ev('clean'); G.emit('sound', 'scoop'); return true; };
  G.cleanMess = m => { S.mess = S.mess.filter(x => x !== m); S.stats.scooped++; G.gain('clean', 'Care', m); G.earn(1, 'Tidying'); ev('clean'); G.emit('sound', 'scoop'); G.emit('mess'); };
  G.goalXp = () => Math.round(Math.max(15 + S.lvl * 3, (S.gxd && S.gxd[0] === rday() ? S.gxd[1] : 0) < 6 ? G.xpNeed(S.lvl) * .008 : 0)); G.on('ate', c => { const s = G.S(); s.tacc = (s.tacc || 0) + 1; if (s.tacc >= 2) { s.tacc = 0; G.gain('treat', 'Care', c); } }); G.on('ideal', c => G.gain('ideal', 'Care', c));
  G.openGift = g => {
    S.gifts = S.gifts.filter(x => x !== g); S.stats.gifts++; ev('gift'); G.gain('gift', 'Finds', g); const r = G.rnd(); let t;
    if (r < .62) { const n = ri(8, 20) + S.lvl * ri(3, 8); G.earn(n, 'Cat gifts'); t = `+${n} Münzen`; } else if (r < .85) { S.bag.treat = (S.bag.treat || 0) + 4; t = '4 Lachs-Leckerli'; } else if (r < .93) { S.bag.milk = (S.bag.milk || 0) + 1; t = 'Kittenmilch'; } else if (r < .985) { S.bag.vitamin = (S.bag.vitamin || 0) + 1; t = 'Mama-Vitamine'; } else { S.bag.dust = (S.bag.dust || 0) + 1; t = 'Sternenpulver!'; }
    G.emit('sound', 'gift'); G.emit('mess'); toast(`${g.n} hat dir ein Geschenk gebracht: ${t}`, 'good'); return t;
  };
  G.takeTips = () => { const n = Math.floor(S.tips); if (n < 1) return 0; S.tips -= n; G.earn(n, 'Cafe tips'); G.emit('sound', 'coin'); ev('tips'); return n; };
  G.charm = c => { if (G.age(c) < 1.5 || c.away || c.ill) return 0; let v = 2 + Math.pow(G.basePrice(c) * G.look(c).rare, .46) * .62 * (.7 + c.q * .7); v *= c.happy / 75 * (G.stage(c) === 'kitten' ? 1.3 : 1); for (const t of c.traits) v *= G.TRAITS[t].charm || 1; return v * (1 + c.titles.length * .12) * (1 + c.train / 250); };
  G.useSup = (id, c) => {
    if (!(S.bag[id] > 0)) return false;
    if (id === 'milk') { if (G.age(c) >= G.BREED_AGE - .2) { toast('Nur wachsende Katzen brauchen Kittenmilch.', 'bad'); return false; } const low = c.n.food < 50; c.n.food = 100; c.n.love = Math.min(100, c.n.love + 12); c.bonus = (c.bonus || 0) + .45; c.hz = Math.max(0, (c.hz || 0) - .7); c.wm = S.day; G.emit('regrow', c); G.emit('bottle', c); G.gain('bottle', 'Care', c); toast(low ? `${c.name} trinkt das ganze Fläschchen leer und wird still.` : `${c.name} liebt das warme Fläschchen und wächst etwas schneller.`, 'good', c.id); }
    else if (id === 'coatoil') { if (c.oil >= 3) { toast(`Das Fell von ${c.name} ist schon so schön, wie es nur geht.`, 'bad'); return false; } 
      c.oil++; const l0 = G.lit(c), v = G.five(c).map(Math.round); /* if the oil brings a new star, it is the shining coat */ if (!l0[1]) { v.forEach((x, i) => { v[i] = l0[i] ? 50 + Math.round(x / 2) : i === 1 ? 49 : Math.round(x / 2.1); }); c.sq = v; }
      c.q = clamp(c.q + .05); const at = G.lit(c).findIndex((x, i) => x && !l0[i]); if (at >= 0) { G.look(c); G.emit('newlook', c); toast(`${c.name} hat einen neuen Stern: ${G.star5(c)[at][0]}`, 'love', c.id); } else toast(`Das Fell von ${c.name} schimmert. Ein Stück näher am nächsten Stern.`, 'good');
    }
    else if (id === 'drops') { if ((c.tickP || 0) > S.day + 10) { toast(`${c.name} ist noch geschützt.`, 'info'); return false; } c.tickP = S.day + 14; toast(`${c.name} ist 14 Tage lang sicher vor Zecken.`, 'good'); }
    else return false; S.bag[id]--; G.emit('sound', 'gift'); return true;
  };
  G.buySup = s => { if (!G.pay(s.cost, 'Supplies')) return false; S.bag[s.id] = (S.bag[s.id] || 0) + s.qty; G.emit('sound', 'coin'); ev('supply'); return true; };
  G.pet = (c, k = 1) => {
    const m = c.traits.includes('cuddly') ? 1.3 : 1, was = c.n.love; c.n.love = Math.min(100, was + 7 * k * m); const up = c.n.love - was; c.bond = Math.min(100, (c.bond || 0) + up * .07); S.stats.petted += k;
    S.pacc = (S.pacc || 0) + up; if (S.pacc >= 40) { S.pacc = Math.min(39, S.pacc - 40); G.gain('pet', 'Care', c); }
    /* the moment the heart is full: XP for it once a day for each cat */
    if (was < 99.5 && c.n.love >= 99.5) { c.n.love = 100; if (S.day - (c.lf ?? -9) > .3) { c.lf = +S.day.toFixed(2); c.happy = Math.min(100, c.happy + 4); if (S.day - (c.lx ?? -9) > .8 && G.few('heart', 8)) { c.lx = c.lf; G.gain('heart', 'Care', c); } G.emit('lovefull', c); } }
    ev('pet', k, up > 1);
  };
  G.brush = (c, k = 1) => { const w0 = c.n.clean; c.n.clean = Math.min(100, c.n.clean + 8 * k); const up = c.n.clean - w0; S.bacc = (S.bacc || 0) + up; if (S.bacc >= 16) { S.bacc = 0; G.gain('brush', 'Care', c); } c.n.love = Math.min(100, c.n.love + 2 * k); S.stats.brushed += k; ev('brush', k, up > 1); };
  G.trainOk = c => G.age(c) < 3 ? 'Noch zu klein zum Üben' : c.n.energy < 18 ? 'Zu müde. Erst ein Nickerchen.' : !G.school && c.train >= 100 ? 'Kann alle Kunststücke' : c.ill ? 'Fühlt sich nicht gut' : '';
  G.trainDone = (c, hits) => { const g = hits * (3.2 + (S.rooms.play ? G.roomV('play') / 25 : 0)) * (c.traits.includes('curious') ? 1.2 : 1); if (!G.school) c.train = Math.min(100, c.train + g); /* js/school.js counts by tricks */ c.n.energy = Math.max(0, c.n.energy - (G.school ? 10 : 16)); c.n.fun = Math.min(100, c.n.fun + hits * 5); c.n.love = Math.min(100, c.n.love + 4); S.stats.trained++; G.addXp(hits * 2, 'Shows', c); ev('train'); return g; };
  G.retire = c => { if (G.stage(c) !== 'senior' || S.cats.length < 2) return; S.rep = clamp(S.rep + 6, 0, 100); G.addXp(60, 'Market'); toast(`${c.name} zieht auf den Sonnenhof und genießt einen langen, faulen Ruhestand. Dein Ruf wächst.`, 'good'); G.removeCat(c); };

  /* ---------- rooms and furniture ---------- */
  /* rooms next to each other. A room with side9 (the bathroom at the far end of the hallway) also counts as next to the one named there */
  G.adj = (a, b) => Math.abs(a.col - b.col) + Math.abs(a.row - b.row) === 1 || a.side9 === b.id || b.side9 === a.id;
  G.roomErr = d => S.lvl < d.lvl ? `Ab Level ${d.lvl}` : !G.ROOMS.some(r => S.rooms[r.id] && G.adj(r, d)) ? 'Öffne zuerst einen Raum daneben' : '';
  G.openRoom = d => { const e = G.roomErr(d); if (e) { toast(e, 'bad'); return false; } if (!G.pay(d.price, 'Rooms')) return false; S.rooms[d.id] = { lvl: 1, ...{ nursery: { wall: 'blush', floor: 'birch' }, play: { wall: 'sky', floor: 'oak' }, cafe: { wall: 'mint', floor: 'check' }, spa: { wall: 'mint', floor: 'marble' }, garden: { wall: 'leaf', floor: 'worn' }, yard: { wall: 'leaf', floor: 'worn' } }[d.id], ...(d.nr ? { wall: d.wall, floor: d.floor } : {}) }; for (const b of G.ROOMS) if (!b.out && !d.out && b.row === d.row && Math.abs(b.col - d.col) === 1 && Math.min(b.col, d.col) !== 1 && S.rooms[b.id]) S.doors[[b.id, d.id].sort().join('|')] = 1; /* it opens into the hallway. The door to the room beside it stays shut until somebody wants it */ const gf = (G.GIFTS[d.id] || []).map(id => stow(id)); G.addXp(40 + d.lvl * 10, 'Home'); ev('room', d.id); G.emit('house', d.id); G.emit('roomopen', { d, gifts: gf }); return true; };
  /* wallpaper and floors belong to you once you have bought them, for every room */
  G.hasLook = (w, k) => !(w === 'wall' ? G.WALLS : G.FLOORS)[k].cost || !!(S.looks && S.looks[w] && S.looks[w][k]) || Object.values(S.rooms).some(r => r[w] === k);
  G.ownLook = (w, k) => { const L = S.looks = S.looks || {}; (L[w] = L[w] || {})[k] = 1; };
  G.upCost = id => { const r = S.rooms[id]; return r.lvl >= 5 ? 0 : Math.round(G.ROOM_UP[r.lvl] * G.R[id].k / 10) * 10; };
  G.upRoom = id => { const r = S.rooms[id]; if (r.lvl >= 5) return false; const need = G.stageLvl(id, r.lvl); if (S.lvl < need) { toast(`Erreiche zuerst Level ${need}.`, 'bad'); return false; } if (!G.pay(G.upCost(id), 'Rooms')) return false; r.lvl++; G.addXp(20 + r.lvl * 12, 'Home'); ev('upgrade'); G.emit('house', id); G.emit('sound', 'up'); toast(`${G.R[id].n}: jetzt Stufe ${r.lvl}.`, 'good'); return true; };
  G.addItem = (id, x, z, r, v) => { const d = G.I[id]; if (!G.pay(d.cost, 'Furniture')) return null; const it = { id, uid: S.uid++, x, z, r, st: d.use === 'eat' ? d.cap : 0, food: S.food }; if (v && d.cov) it.v = v; S.items.push(it); S.stats.items++; { const T = S.itx = S.itx || {}, own = S.items.filter(i => i.id === id).length + S.store.filter(i => i.id === id).length; if (own > (T[id] ?? own - 1)) { T[id] = own; G.addXp((3 + Math.sqrt(d.cost) * .5) * (own < 4 ? 1 : 3 / own), 'Home', it); } } ev('item', id); G.emit('items'); G.emit('sound', 'place'); return it; };
  /* ---------- the storage: free, endless, always open. Things keep whatever is in them ---------- */
  const stow = id => { const it = { id, uid: S.uid++, x: 0, z: 0, r: 0, st: G.I[id].use === 'eat' ? G.I[id].cap : 0, nw: 1 }; S.store.push(it); G.emit('store'); return it; }; G.stow = stow;
  G.storeErr = it => S.cats.some(c => c.pen === it.uid) ? 'Darin sind Kätzchen. Lass sie erst heraus.' : '';
  G.storeItem = it => { const e = G.storeErr(it); if (e) { toast(e, 'bad'); G.emit('sound', 'no'); return false; } S.items = S.items.filter(x => x !== it); delete it.nw; S.store.push(it); S.stats.stored = (S.stats.stored || 0) + 1; G.emit('items'); G.emit('store'); ev('store'); return true; };
  G.takeOut = (it, x, z, r) => { if (!S.store.includes(it)) return null; S.store = S.store.filter(o => o !== it); delete it.nw; Object.assign(it, { x, z, r }); S.items.push(it); G.emit('items'); G.emit('store'); G.emit('sound', 'place'); ev('takeout', it.id); return it; };
  G.sellStored = it => { if (!S.store.includes(it)) return; S.store = S.store.filter(o => o !== it); G.earn(G.resale(it), 'Furniture'); G.emit('store'); G.emit('sound', 'coin'); };
  G.resale = it => Math.round(G.I[it.id].cost * .6);
  G.sellItem = it => { S.items = S.items.filter(x => x !== it); G.earn(G.resale(it), 'Furniture'); G.emit('items'); G.emit('sound', 'coin'); };

  /* ---------- shows ---------- */
  G.SHOWN = { Pedigree: 'Stammbaum', Grooming: 'Fellpflege', Condition: 'Figur', Mood: 'Laune', Tricks: 'Kunststücke', Presence: 'Ausstrahlung' };
  G.showScore = c => { const w = c.w >= .9 && c.w <= 1.14 ? 1 : clamp(1 - Math.abs(c.w - 1.02) * 2.2, 0, 1); return { Pedigree: 40 * c.q * (c.breed === 'mix' ? .86 : 1), Grooming: 16 * c.n.clean / 100, Condition: 14 * w * c.hp / 100, Mood: 10 * c.happy / 100 + (G.fr(c) >= 4 ? 3 : 0), Tricks: G.school ? G.school.pts(c) : 14 * c.train / 100, Presence: Math.min(10, (G.look(c).rare - 1) * 9) + c.traits.reduce((s, t) => s + (G.TRAITS[t].show || 0), 0) }; };
  G.showErr = c => c.away ? G.awayText(c) : G.age(c) < G.SALE_AGE ? 'Zu jung' : c.ill ? 'Fühlt sich nicht gut' : c.preg ? 'Trächtig' : '';
  G.enterShow = (i, c) => {
    const s = G.SHOWS[i]; if (S.showNext > S.day || G.showErr(c) || S.lvl < s.lvl || !G.pay(s.fee, 'Shows')) return null; S.showNext = S.day + 1;
    const parts = G.showScore(c, i), mine = Object.values(parts).reduce((a, b) => a + b, 0) + rnd(-3, 5);
    const riv = []; for (let k = 0; k < 5; k++) { const r = G.founder(pick(G.BREEDS.filter(b => b.lvl < 90 && b.lvl <= S.lvl + 4)).id, null, S.day, 20); riv.push({ c: r, name: r.name, breed: G.breedName(r), s: clamp(s.par + Math.min(7, (S.showWins[i] || 0) * .35) + gauss() * 11 - 3, 12, 98) }); }
    const all = [...riv, { me: 1, c, name: c.name, breed: G.breedName(c), s: clamp(mine, 5, 100) }].sort((a, b) => b.s - a.s), place = all.findIndex(x => x.me) + 1, prize = Math.round((G.fameK ? G.fameK() : 1) * s.prize * (place === 1 ? 1 : place === 2 ? .45 : place === 3 ? .22 : 0));
    c.n.energy = Math.max(5, c.n.energy - 25); S.stats.shows++; let title = '';
    if (place === 1) { S.stats.wins++; S.showWins[i] = (S.showWins[i] || 0) + 1; S.rep = clamp(S.rep + 3 + i * 2, 0, 100); title = s.ribbon + ' champion'; if (!c.titles.includes(title)) { c.titles.push(title); G.log(c, `Gewonnen: ${s.n}`); } else title = ''; if (c.breed !== 'mix') S.mk.idx[c.breed] = clamp(S.mk.idx[c.breed] * 1.06, .4, 2.4); }
    if (prize) G.earn(prize, 'Shows'); G.addXp([0, 45, 26, 16, 8, 6, 5][place] * (1 + i * .8), 'Shows'); ev('show', place); G.emit('shown', c); return { s, parts, all, place, prize, title };
  };

  /* ---------- goals ---------- */
  G.TUT = [
    { t: 'Fülle den Futternapf', h: 'Halte den Blechnapf gedrückt, um Futter einzufüllen, oder tippe ihn einfach an.', e: 'fill', r: 20 },
    { t: 'Streichle deine Katze', h: 'Tippe deine Katze an und streichle sie dann mit der Hand.', e: 'pet', n: 5, r: 20 },
    { t: 'Spiele mit dem Laser', h: 'Nimm den Laser aus den Werkzeugen unten links und führe ihn über den Boden.', e: 'laser', n: 6, r: 25 },
    { t: 'Geh in den Dorfladen', h: 'Das Trockenfutter wird knapp. Tippe im Haus auf das Futterregal und geh einkaufen. In großen Säcken ist jede Portion billiger.', e: 'shopped', r: 30 },
    { t: 'Kaufe auf dem Markt einen Partner', h: 'Für Kätzchen brauchst du ein Weibchen und ein Männchen.', e: 'buy', r: 40 },
    { t: 'Bring ein Paar zusammen', h: 'Trag eine Katze zur anderen oder öffne die Zucht. Beide müssen erwachsen sein.', e: 'pair', r: 40 },
    { t: 'Stell eine Wurfkiste auf', h: 'Kätzchen, die in der Nähe einer Wurfkiste geboren werden, sind gesünder. Du findest sie im Laden unter Betten.', e: 'item', v: 'nest', r: 60 },
    { t: 'Begrüße einen Wurf', h: 'Die Kätzchen kommen nach knapp einem Tag. Mit der Uhr oben geht es schneller.', e: 'birth', r: 60 },
    { t: 'Verkaufe ein Kätzchen', h: 'Bis dahin füttert und wäscht sie ihre Mutter. Mit 12 Wochen dürfen sie ausziehen: Biete eins auf seiner Karte an.', e: 'sell', r: 50 },
    { t: 'Verbessere das Wohnzimmer', h: 'Mehr Platz heißt mehr Katzen. Siehe Räume.', e: 'upgrade', r: 80 },
    { t: 'Erfülle einen Kundenauftrag', h: 'Aufträge bringen viel mehr als der Markt.', e: 'order', r: 100 },
    { t: 'Nimm an einer Katzenshow teil', h: 'Bürste und trainiere eine Katze, dann wähle eine Show.', e: 'show', r: 100 },
    { t: 'Trage eine Katze', h: 'Halte eine Katze kurz gedrückt und zieh sie dann. Loslassen setzt sie ab.', e: 'carry', r: 60 },
    { t: 'Schließe eine Tür', h: 'Tippe auf die Tür zwischen zwei Räumen. Praktisch, wenn zwei Katzen sich nicht vertragen.', e: 'door', r: 60 },
    { t: 'Stell einen Laufstall auf', h: 'Du findest ihn im Laden unter Kätzchen. Die Mütter tragen ihre Kleinen hinein.', e: 'item', v: 'pen', r: 80 },
    { t: 'Bring eine Katze zum Tierarzt', h: 'Trag eine Katze in die Transportbox, schließ die Tür und bring die Box zum Wagen draußen. Eine Vorsorge zählt auch.', e: 'vettrip', r: 120 },
    { t: 'Besuche Splash Paws', h: 'Die Physiopraxis mit Laufband im warmen Wasser. Gut für pummelige Katzen, ein Spaß für alle erwachsenen. Du findest sie auf der Karte einer Katze.', e: 'physio', r: 140 },
    { t: 'Öffne den Garten', h: 'Tippe auf das Schild vor dem Haus. Die Katzen gehen durch die Haustür hinaus und kommen zurück, wann sie wollen.', e: 'room', v: 'yard', r: 120 },
    { t: 'Fange eine Maus', h: 'Katzen bringen sie lebend herein. Tippe die Maus an, um ein Glas darüberzustülpen, dann darf sie zurück in die Hecke.', e: 'mouse', r: 120 },
    { t: 'Lege etwas ins Lager', h: 'Tippe auf ein Möbelstück und wähle Einlagern. Das kostet nichts, und du kannst es jederzeit wieder herausholen.', e: 'store', r: 80 },
  ];
  const TOP = { sell: 5, birth: 8, order: 3, mouse: 4, mop: 3 }, gn = (e, n) => Math.min(TOP[e], n); /* goals grow with the level, but only so far */
  const GOALS = [
    l => ({ t: `Verkaufe ${gn('sell', 2 + Math.floor(l / 4))} Katzen`, e: 'sell', n: gn('sell', 2 + Math.floor(l / 4)), r: 60 + l * 22 }),
    l => ({ t: `Begrüße ${gn('birth', 3 + Math.floor(l / 3))} Kätzchen`, e: 'birth', n: gn('birth', 3 + Math.floor(l / 3)), r: 60 + l * 20 }),
    l => ({ t: 'Streichle deine Katzen 25-mal', e: 'pet', n: 25, r: 30 + l * 8 }), l => ({ t: 'Bürste deine Katzen 20-mal', e: 'brush', n: 20, r: 35 + l * 9 }),
    l => ({ t: 'Komm bei einer Show unter die ersten drei', e: 'show3', n: 1, r: 80 + l * 28 }), l => ({ t: `Erfülle ${gn('order', 1 + Math.floor(l / 6))} ${l > 5 ? 'Aufträge' : 'Auftrag'}`, e: 'order', n: gn('order', 1 + Math.floor(l / 6)), r: 70 + l * 30 }),
    l => ({ t: 'Bring dreimal Kunststücke bei', e: 'train', n: 3, r: 40 + l * 12 }), l => ({ t: 'Öffne 3 Katzengeschenke', e: 'gift', n: 3, r: 40 + l * 12 }), l => ({ t: 'Kaufe 2 neue Katzen', e: 'buy', n: 2, r: 60 + l * 20 }),
    l => ({ t: 'Säubere oder wische 8-mal', e: 'clean', n: 8, r: 35 + l * 9 }), l => ({ t: 'Gewinne eine Verhandlung', e: 'haggle', n: 1, r: 50 + l * 16 }), l => ({ t: 'Spiele eine Weile mit Laser oder Feder', e: 'laser', n: 25, r: 40 + l * 10 }),
    l => ({ t: 'Verkaufe eine Katze mit mindestens 4 Sternen', e: 'sell4', n: 1, r: 70 + l * 28 }), l => ({ t: 'Stell 2 Möbelstücke auf', e: 'item', n: 2, r: 50 + l * 14 }), l => ({ t: 'Bring selbst eine Katze zum Tierarzt', e: 'vettrip', n: 1, r: 60 + l * 18 }), l => ({ t: 'Schlichte einen Streit', e: 'peace', n: 1, r: 40 + l * 12 }), l => ({ t: 'Lass die Mutter den Laufstall füllen (3 Kätzchen)', e: 'penned', n: 3, r: 50 + l * 16 }), l => ({ t: 'Bring eine Katze zu Splash Paws', e: 'physio', n: 1, r: 60 + l * 18 }), l => ({ t: `Fange ${gn('mouse', 2 + Math.floor(l / 8))} Mäuse`, e: 'mouse', n: gn('mouse', 2 + Math.floor(l / 8)), r: 60 + l * 18, y: 1 }), l => ({ t: 'Versprich ein Kätzchen, bevor es auszieht', e: 'reserve', n: 1, r: 50 + l * 16 }),
    l => ({ t: 'Spiele 3 Minispiele', e: 'game', n: 3, r: 45 + l * 14, p: 1 }), l => ({ t: 'Sammle 6 Sterne in Minispielen', e: 'gstar', n: 6, r: 55 + l * 17, p: 1 }), l => ({ t: 'Erledige eine Besorgung für Nachbarn', e: 'errand', n: 1, r: 60 + l * 18, p: 1 }),
    l => ({ t: `Wische ${gn('mop', 1 + Math.floor(l / 8))} ${l > 7 ? 'schmutzige Zimmer' : 'schmutziges Zimmer'} sauber`, e: 'mop', n: gn('mop', 1 + Math.floor(l / 8)), r: 40 + l * 12, m: 2 }), l => ({ t: 'Belohne Katzen 3 Mal am Kratzstamm', e: 'praise', n: 3, r: 45 + l * 13, m: 3 }), l => ({ t: 'Repariere etwas Zerkratztes', e: 'mend', n: 1, r: 45 + l * 13, m: 4 }),
    l => ({ t: 'Bürste ein Fell, bis es seidig ist', e: 'silky', n: 1, r: 40 + l * 12, m: 2 }), l => ({ t: 'Bade eine Katze', e: 'bath', n: 1, r: 55 + l * 15, m: 3 }),
    l => ({ t: 'Sieh 3 Gaben deiner Katzen', e: 'gshow', n: 3, r: 50 + l * 15, w: 'g' }), l => ({ t: 'Spiel 4-mal mit Katzen in den besonderen Zimmern', e: 'ride9', n: 4, r: 50 + l * 15, w: 'r' }), l => ({ t: 'Fang 2 Träume', e: 'dreamc', n: 2, r: 55 + l * 16, w: 'd' }),
  ];
  /* goals from before there was a ceiling shrink to it, words included */
  G.capGoals = () => { for (const g of S.goals) if (TOP[g.e] && g.n > TOP[g.e]) { const f = GOALS.find(f => f(S.lvl).e === g.e); g.n = TOP[g.e]; g.t = f(40).t; g.c = Math.min(g.c, g.n); } };
  const SWAPS = 3, rday = () => Math.floor((Date.now() - new Date().getTimezoneOffset() * 6e4 - 4 * 36e5) / 864e5);
  G.swapsLeft = () => S.gsw && S.gsw[0] === rday() ? Math.max(0, SWAPS - S.gsw[1]) : SWAPS;
  G.swapGoal = id => { const i = S.goals.findIndex(g => g.id === +id); if (i < 0 || S.goals[i].c >= S.goals[i].n || !G.swapsLeft()) return false; const g = S.goals[i], keep = S.goals; S.gsw = [rday(), SWAPS - G.swapsLeft() + 1]; for (let k = 0; k < 12; k++) { S.goals = keep.filter(x => x !== g); G.fillGoals(); if (!S.goals.some(x => x.e === g.e)) break; } const n = S.goals.pop(); S.goals.splice(i, 0, n); G.emit('goals'); return true; };
  G.fillGoals = () => { let k = 0; while (S.goals.length < 3 && k++ < 90) { const g = pick(GOALS)(S.lvl); if (g.e === 'penned' && !S.items.some(i => G.I[i.id].pen) || g.e === 'praise' && !S.items.some(i => G.I[i.id].use === 'scratch') || g.e === 'show3' && S.lvl < 2 || g.m > S.lvl || g.e === 'mend' && !S.items.some(i => i.wr > 10) || g.e === 'errand' && G.quests && !G.quests.any() || g.y && !S.rooms.yard || g.w && !(G.gifts && G.gifts.goal && G.gifts.goal(g.w)) || g.p && !(G.isPlay && G.isPlay())) continue; if (k < 60 && S.gl9 && S.gl9.includes(g.e)) continue; if (!S.goals.some(x => x.e === g.e)) S.goals.push({ ...g, c: 0, id: S.nid++ }); } };
  G.claim = g => { if (g.c < g.n) return; S.goals = S.goals.filter(x => x !== g); S.gl9 = [g.e, ...(S.gl9 || []).filter(e => e !== g.e)].slice(0, 6); G.earn(g.r, 'Goals'); const gx = G.goalXp(); S.gxd = [rday(), (S.gxd && S.gxd[0] === rday() ? S.gxd[1] : 0) + 1]; G.addXp(gx, 'Goals'); G.fillGoals(); G.emit('sound', 'gift'); G.emit('goals'); };
  G.ACH = [
    ['born', 1, 'Erster Wurf'], ['born', 25, 'Kätzchenzeit'], ['born', 100, 'Kätzchenlawine'], ['sold', 1, 'Geschäft eröffnet'], ['sold', 20, 'Geschätzte Zucht'], ['sold', 80, 'Katzenmogul'],
    ['earned', 2000, 'Taschengeld'], ['earned', 20000, 'Richtiges Geld'], ['earned', 150000, 'Katzenimperium'], ['best', 1000, 'Vierstellige Katze'], ['best', 8000, 'Fast unbezahlbar'], ['petted', 200, 'Streichelprofi'],
    ['hybrids', 1, 'Verrücktes Labor'], ['hybrids', 5, 'Rassen erfunden'], ['hybrids', 12, 'Leitung des Labors'], ['hybrids', 33, 'Meister im Labor'], ['peace', 5, 'Friedensstifter'], ['mythic', 1, 'Von Sternen berührt'], ['mythic', 5, 'Mythensammler'], ['wins', 1, 'Blaue Schleife'], ['wins', 10, 'Showadel'],
    ['orders', 5, 'Alle zufrieden'], ['orders', 30, 'Kuppelei'], ['healed', 5, 'Gute Hände'], ['trained', 20, 'Zirkusschule'], ['gifts', 15, 'Geschenkesammler'], ['items', 20, 'Raumgestaltung'], ['items', 60, 'Möbelhamster'], ['vets', 1, 'Erste Hilfe'], ['vets', 12, 'Tierarzt ehrenhalber'], ['penned', 10, 'Kita'],
    ['trips', 3, 'Wochenendreise'], ['trips', 25, 'Pfoten auf Reisen'], ['trips', 100, 'Weltenbummler'], ['wishes', 10, 'Gutes Ohr'], ['wishes', 60, 'Wunscherfüller'], ['wishes', 200, 'Gedankenleser'], ['post', 15, 'Eine Schublade voll Postkarten'], ['post', 45, 'Die ganze Wand'],
    ['moms', 10, 'Schnappschuss'], ['moms', 30, 'Das volle Album'], ['frmax', 5, 'Gute Gesellschaft'], ['frmax', 10, 'Freund fürs Leben'], ['mstar', 10, 'Rassekenner'], ['mstar', 60, 'Wandelndes Lexikon'], ['lane', 4, 'Die halbe Straße'], ['lane', 8, 'Die Bero Lane strahlt'], ['physio', 1, 'Der erste Platscher'], ['physio', 15, 'Fitnesstraining'], ['mice', 1, 'Winziger Gast'], ['mice', 30, 'Unterm Glas'], ['mkinds', 7, 'Alle sieben Mäuse'], ['found', 1, 'Hab dich gefunden'], ['found', 12, 'Beste Nase der Straße'], ['closed', 10, 'Achtung, Tor'],
    ['floors', 5, 'Blitzsauber'], ['floors', 60, 'Hier kann man vom Boden essen'], ['wiped', 10, 'Handtuchdienst'], ['silky', 10, 'Samt und Seide'], ['lumps', 20, 'Knoten für Knoten'], ['baths', 5, 'Überall Seifenblasen'], ['baths', 40, 'Bademeister'], ['kitbath', 5, 'Wasserratten'], ['brave', 3, 'Keine Angst mehr'], ['towel', 10, 'Handtuchwerfer'], ['praised', 10, 'Krallenlehrer'], ['clawed', 5, 'Das Sofa ist sicher'], ['mended', 8, 'Nadel und Faden'], ['felt', 5, 'Omi Joans beste Quelle'],
    ['kinds', 25, 'Katzenkenner'], ['kinds', 50, 'Die halbe Katzenwelt'], ['kinds', 75, 'Weltenbummler'], ['kinds', 100, 'Alle hundert Rassen'], ['hybrids', 45, 'Labor komplett'],
  ].map(([k, n, t], i) => ({ id: k + n, k, n, t, r: Math.round(30 + 22 * Math.pow(i % 7 + 1, 1.2) + Math.pow(n, .55) * 4) }));
  const HAVE = { shopped: () => S.stats.shopped > 0, buy: () => ['f', 'm'].every(x => S.cats.some(c => c.sex === x && G.age(c) >= G.BREED_AGE - 3)), pair: () => S.stats.born > 0 || S.cats.some(c => c.preg || c.court), item: t => S.items.some(i => i.id === t.v), vettrip: () => S.stats.vets > 0, physio: () => S.stats.physio > 0, birth: () => S.stats.born > 0, upgrade: () => S.rooms.living.lvl > 1, order: () => S.stats.orders > 0, show: () => S.stats.shows > 0, carry: () => S.stats.carried > 0, room: () => !!S.rooms.yard, mouse: () => S.stats.mice > 0, store: () => S.stats.stored > 0 };
  function tutNext(t) { S.tut++; S.tc = 0; G.earn(t.r, 'Goals'); G.addXp(24, 'Goals'); G.emit('tut', t); const n = G.TUT[S.tut]; if (n && HAVE[n.e] && HAVE[n.e](n)) tutNext(n); }
  function ev(e, v, real = true) { /* real: it did some good, so it counts for a goal */
    if (!S) return; G.emit('did', { e, v }); const t = G.TUT[S.tut];
    if (t && t.e === e && (!t.v || t.v === v)) { S.tc = (S.tc || 0) + (typeof v === 'number' && e === 'pet' ? v : 1); if (S.tc >= (t.n || 1)) tutNext(t); }
    const add = (k, n = 1) => { for (const g of S.goals) if (g.e === k && g.c < g.n) { g.c = Math.min(g.n, g.c + n); if (g.c >= g.n) toast(`Ziel geschafft: ${g.t}. Hol dir deine Belohnung!`, 'good'); } };
    if (real) add(e, typeof v === 'number' && e !== 'show' ? v : 1); if (e === 'show' && v <= 3) add('show3'); if (e === 'sell' && v && G.stars(v) >= 4) add('sell4');
    for (const a of G.ACH) if (!S.ach[a.id] && (S.stats[a.k] || 0) >= a.n) { S.ach[a.id] = Math.floor(S.day); G.earn(a.r, 'Goals'); G.emit('ach', a); }
    G.emit('goals');
  }
  G.ev = ev;

  /* ---------- day roll-over ---------- */
  /* keep the save small: papers only for cats that live here, their ancestors and their latest kittens */
  G.tidy = () => {
    const live = new Set(S.cats.map(c => c.id)), keep = new Set(), up = (id, n) => { if (!id || keep.has(id)) return; keep.add(id); const x = S.ped[id]; if (x && n) { up(x.m, n - 1); up(x.d, n - 1); } }; for (const c of S.cats) { keep.add(c.id); up(c.mom, 3); up(c.dad, 3); }
    const kids = {}; for (const id in S.ped) { const x = S.ped[id]; for (const p of [x.m, x.d]) if (live.has(p)) (kids[p] = kids[p] || []).push(+id); } const latest = new Set(); for (const p in kids) for (const id of kids[p].slice(-10)) latest.add(id);
    for (const id of Object.keys(S.ped)) if (!keep.has(+id) && !latest.has(+id)) { const x = S.ped[id]; for (const p of [x.m, x.d]) if (live.has(p)) { const c = S.cats.find(c => c.id === p); c.kg = (c.kg || 0) + 1; } delete S.ped[id]; }
    for (const k in S.rel) { const [a, b] = k.split('-'); if (!live.has(+a) || !live.has(+b)) delete S.rel[k]; } if (S.births.length > 12) S.births.splice(0, S.births.length - 12);
  };
  G.patients = () => S.cats.filter(c => c.ill && c.ill.id !== 'bite' && c.ill.id !== 'tick').length; G.maxIll = () => S.cats.length < 8 ? 1 : S.cats.length < 20 ? 2 : 3;
  function newDay() {
    G.tidy();
    const d = Math.floor(S.day); stepMarket(); refreshMarket();
    let up = 0; for (const id in S.rooms) up += 4 * S.rooms[id].lvl; if (d > 3) { up = Math.min(up, S.coins); S.coins -= up; const l = led(); l.o += up; l.k.Bills = -up; }
    G.larderDay(); for (const it of S.items) { const I = G.I[it.id]; if (I.auto) { if (I.use === 'eat') G.feederDay(it); else it.st = 0; } }
    const spa = S.rooms.spa ? 1 - G.roomV('spa') / 100 : 1, dirty = S.mess.length + S.items.filter(i => G.I[i.id].use === 'litter' && i.st >= G.I[i.id].cap).length * 2, win = G.season() === 3 ? 1.35 : 1, chk = G.perkLow('check');
    /* one patient at a time is enough: nobody new falls ill while the house still has its hands full */
    if (S.day - (S.illAt || 0) >= 1.5 && G.patients() < G.maxIll()) for (const c of S.cats.slice().sort(() => G.rnd() - .5)) {
      if (c.ill || c.away || G.age(c) < 2 || S.day - (c.well ?? -9) < 6) continue;
      let p = .02 * chk * spa * win * (1 + Math.min(4, dirty) * .22) * (c.vac > S.day - 14 ? .28 : 1) * (c.n.clean < 35 ? 1.7 : 1) * (c.hp < 55 ? 1.6 : 1); for (const t of c.traits) p *= G.TRAITS[t].ill || 1;
      if (S.stats.sold + S.stats.born < 3) p *= .3;
      if (c.w > 1.38 && G.rnd() < .04) { c.ill = { id: 'joints', d: S.day }; } else if (G.rnd() < p) c.ill = { id: pick(['sniffles', 'fleas', 'tummy', 'ears', 'paw']), d: S.day };
      if (c.ill) { S.illAt = S.day; G.log(c, `Erkrankt: ${G.low(G.ILLS[c.ill.id].n)}`); toast(`${c.name} geht es nicht gut: ${G.low(G.ILLS[c.ill.id].n)}.`, 'bad', c.id); break; }
    }
    for (const o of S.orders.slice()) if (o.till < S.day) { if (!o.ext && soonFits(o)) { o.ext = 1; o.till = S.day + 2; toast(`${o.who} wartet noch zwei Tage auf deine Katze.`, 'info', 'orders'); } else { S.orders.splice(S.orders.indexOf(o), 1); if (S.stats.orders) toast(`${o.who} hat woanders eine Katze gefunden.`, 'info', 'orders'); } }
    for (let k = 0; k < 2; k++) if (S.orders.length < Math.min(5, 2 + Math.floor(S.lvl / 3)) && G.rnd() < .7) newOrder(S.lvl < 3);
    for (const c of S.cats) { const a = Math.floor(G.age(c)); if (c.mom && a >= G.SALE_AGE) c.t4 = 1; if (G.stage(c) === 'senior' && !c.t9) { c.t9 = 1; toast(`${c.name} ist jetzt Senior und bereit für ein ruhiges Leben.`, 'info', c.id); } }
    const y = S.ledger.find(l => l.d === d - 1), an = S.an = S.an || fresh(), n0 = an.now, T = S.stats; an.days.push({ d: d - 1, t: Math.round(n0.t || 0), h: Math.round(S.cats.reduce((s, c) => s + c.happy, 0) / Math.max(1, S.cats.length)), c: S.cats.length, b: T.born - (n0.b ?? T.born), s: T.sold - (n0.s ?? T.sold), f: (T.fights || 0) - (n0.f ?? (T.fights || 0)), i: y ? y.i : 0, o: y ? y.o : 0 }); if (an.days.length > 60) an.days.shift(); an.now = { t: 0, b: T.born, s: T.sold, f: T.fights || 0 }; G.emit('newday', { d, y }); G.emit('orders'); G.emit('sale');
  }
  /* could one of ours still grow into this order? A kitten that is too small, a cat that is unwell, or a litter on the way */
  const soonFits = o => S.cats.some(c => (!c.fav && !c.resv && (!o.breed || c.breed === o.breed) && (!o.tag || G.matches(c, o.tag)) && (!o.sex || c.sex === o.sex) && (!o.stars || G.stars(c) >= o.stars) && (!o.trait || c.traits.includes(o.trait)) && (!o.young || G.age(c) < G.BREED_AGE)) || (c.preg && o.breed && c.breed === o.breed && c.preg.dad.breed === o.breed));
  G.dayEvent = () => event();
  function event() {
    const k = wpick([['stray', G.used() < G.cap() ? 3 : 0], ['inspect', 2], ['photo', 2], ['parcel', 2]]);
    if (k === 'stray') { const c = G.founder(pick(['dsh', 'dsh', 'dlh']), null, S.day, rnd(5, 20)); c.w = .74; c.n.love = 20; c.n.clean = 25; c.happy = 35; G.emit('event', { k, c }); }
    if (k === 'inspect' && G.inspector && G.inspector.due()) return; if (k === 'inspect') { const bad = S.mess.length * 12 + S.items.filter(i => G.I[i.id].use === 'litter').reduce((s, i) => s + i.st / G.I[i.id].cap * 22, 0) + S.cats.filter(c => c.ill).length * 15, sc = Math.round(clamp(100 - bad, 0, 100)), r = sc > 85 ? 60 + S.lvl * 25 : sc > 60 ? 20 + S.lvl * 8 : 0; if (r) G.earn(r, 'Events'); S.rep = clamp(S.rep + (sc > 85 ? 4 : sc > 60 ? 1 : -4), 0, 100); G.emit('event', { k, sc, r }); }
    if (k === 'photo') { const c = S.cats.filter(c => G.age(c) > 1).sort((a, b) => G.charm(b) - G.charm(a))[0]; if (!c) return; const r = Math.round(20 + G.charm(c) * 4); G.earn(r, 'Events'); const b = c.breed === 'mix' ? null : c.breed; if (b) S.mk.trends.push({ breed: b, m: 1.4, till: S.day + 3 }); S.rep = clamp(S.rep + 2, 0, 100); G.log(c, 'Viral gegangen'); G.emit('event', { k, c, r, b }); }
    if (k === 'parcel') { const s = pick(G.SUPPLIES.filter(s => s.lvl <= S.lvl + 2 && s.id !== 'dust')); S.bag[s.id] = (S.bag[s.id] || 0) + s.qty; G.emit('event', { k, s, who: pick(G.PEOPLE) }); }
  }

  /* ---------- continuous simulation; dt in days ---------- */
  /* a full house: nobody minds for two days, then every cat too many costs a little mood */
  G.press = over => { if (!over) { delete S.ovT; return 0; } if (S.ovT === undefined) S.ovT = S.day; return S.day - S.ovT > 2 ? Math.min(15, over * 3) : 0; };
  G.simTick = dt => {
    const d0 = Math.floor(S.day); S.day += dt; S.vis = Math.min(3, (S.vis ?? 2) + G.buyers() * dt); const com = G.comfort(), over = Math.max(0, G.used() - G.cap()), press = G.press(over);
    const stink = Math.max(0, S.mess.length * 2.2 + S.items.reduce((s, i) => s + (G.I[i.id].use === 'litter' && i.st >= G.I[i.id].cap ? 5 : 0), 0) - G.perk('smell')), mop = G.perkLow('mop');
    const keep9 = 1 - r9('smile') / 100, funK = (S.rooms.play ? 1 - G.roomV('play') / 140 : 1) * keep9, nur = S.rooms.nursery ? G.roomV('nursery') / 100 : 0, spa = S.rooms.spa ? S.rooms.spa.lvl : 0, water = S.items.some(i => G.I[i.id].use === 'drink') ? 1 : 0, pens = new Set(S.items.filter(i => G.I[i.id].pen).map(i => i.uid));
    for (const c of S.cats.slice()) {
      if (c.away) { if (!c.away.trip && c.away.till <= S.day) back(c); continue; }
      const n = c.n, a = G.age(c), T = c.traits.map(t => G.TRAITS[t]), m = k => T.reduce((s, t) => s * (t[k] || 1), 1);
      const helped = a < G.WEAN && G.orphan(c), eats = helped || c.pen && a >= G.WEAN ? .05 : clamp((n.food - (c.f0 ?? n.food)) / 9); /* what went into the tummy since the last look */
      if (a < G.BREED_AGE) {
        const kf = c.fd === 'kitten' && a >= G.SOLID ? G.FOODS.kitten.grow : 0, q = nur + kf + (c.hurry && a < G.SALE_AGE ? c.hurry : 0), k = helped ? 1 : G.feedK(c); if (q || k < 1) c.bonus = (c.bonus || 0) + dt * G.LIFE * ((1 + q) * k - 1); if (k < 1) c.hz = (c.hz || 0) + dt * G.LIFE * (1 - k); else if (kf && c.hz) c.hz = Math.max(0, c.hz - dt * .16); /* good food lets small ones catch up a little */
        c.ga = Math.min(a, c.ga ?? a); if (eats) c.ga += (a - c.ga) * Math.min(1, eats * 1.3); /* the scales only go up when something was eaten */
        if (c.resv && a >= G.SALE_AGE) { pickUp(c); continue; } }
      if (a < G.WEAN) { // milk and washing come from the mother; without her the neighbour helps out with a bottle
        const mum = !helped; n.food = mum ? Math.max(Math.min(n.food, 4), n.food - (a < G.SOLID ? 125 : 95) * dt) : Math.min(100, n.food + 90 * dt); n.clean = mum ? Math.max(Math.min(n.clean, 42), n.clean - 62 * dt) : Math.max(72, n.clean); c.bl = 0;
        if (a < 1.5) { n.energy = 70; n.fun = Math.max(60, n.fun); } else { n.energy = Math.max(c.pen ? 20 : 0, n.energy - 42 * dt); n.fun = Math.max(c.pen ? 35 : 0, n.fun - 34 * m('fun') * funK * dt); }
      } else if (c.pen && pens.has(c.pen)) { n.food = Math.min(100, n.food + 90 * dt); n.energy = Math.max(20, n.energy - 40 * dt); n.fun = Math.max(35, n.fun - 30 * dt); n.clean = Math.max(42, n.clean - 14 * dt); c.bl = 0; }
      else {
        n.food = Math.max(0, n.food - 78 * m('food') * dt * (c.preg || c.milk > S.day ? 1.25 : 1)); n.fun = Math.max(0, n.fun - 44 * m('fun') * funK * dt); n.energy = Math.max(0, n.energy - 50 * dt);
        n.clean = Math.max(0, n.clean - (G.look(c).long ? 34 : 24) * mop * (G.soap ? G.soap() : 1) * (G.fur.fresh(c) ? .5 : 1) * dt - (stink > 8 ? 10 * dt : 0) + spa * 6 * dt); c.bl = Math.min(130, (c.bl ?? rnd(60)) + 72 * dt);
      }
      n.love = Math.max(0, n.love - 24 * m('love') * keep9 * dt);
      const ill = c.ill ? c.ill.v ? 9 : 18 : 0, mood = n.food * .26 + n.energy * .16 + n.fun * .22 + n.clean * .14 + n.love * .22, tgt = clamp(mood * .86 + com * .2 + 4 - stink - press - ill - G.fur.itch(c), 0, 100);
      c.happy += (tgt - c.happy) * Math.min(1, dt * 11);
      /* weight drifts toward what the diet and activity call for */
      const F = G.FOODS[c.fd] || G.FOODS[S.food]; c.act = c.act ?? .3; c.act = clamp(c.act - dt * (.35 + c.act * 1.4), 0, 1); c.tone = Math.max(0, (c.tone || 0) - dt * .1);
      c.fed = (c.fed ?? n.food) + (n.food - (c.fed ?? n.food)) * Math.min(1, dt / .6); /* how well it has really eaten lately: only a cat with a full belly gains, a hungry one gets thinner */
      const lean = T.reduce((s, t) => s + (t.fat || 0) - (t.act || 0) * .35, 0), extra = F.fat + lean + (.22 - c.act) * .4 + (c.neut ? .05 : 0) + (c.tr || 0); let wt = clamp(1 + (extra > 0 ? extra * clamp((c.fed - 34) / 30) : extra) - clamp((38 - c.fed) / 38) * .5, .68, 1.72); if (wt > .97) wt = Math.max(.97, wt - c.tone * .18); if (n.food < 30) wt = Math.min(wt, c.w); if (c.diet > S.day && wt > 1.03 && !F.up) wt = 1.03; if (F.keep && c.fed > 34) wt = Math.max(wt, F.keep); if (G.homes && G.homes.wt) wt = G.homes.wt(c, wt, F); if (a >= 10 && c.w < .95) wt = Math.min(wt, 1.12); /* a thin grown cat builds up slowly, however rich the food is */ const sup = G.cure ? G.cure.on(c) : ''; if (sup) wt = G.cure.wt(c, wt, sup); c.wt = wt;
      if (a <= 1.5) { if (n.food < 20 && !helped) c.w = Math.max(.7, c.w - dt * .3); else if (eats && c.w < 1) c.w += (1 - c.w) * eats * .3; }
      else { const d = (wt - c.w) * Math.min(1, dt * (a < 10 ? .25 : wt < c.w && c.w > 1.14 ? .07 + c.tone * .2 : wt > c.w && c.w < .95 ? .11 : .26) * (wt > c.w ? c.w < .95 && F.up || 1 : c.w > 1.05 && F.down || 1) * (sup ? G.cure.rate(c, wt, sup) : 1)); if (d > 0 && a < G.BREED_AGE) { c.wp = Math.min(.15, (c.wp || 0) + d); const g = c.wp * Math.min(1, eats * 1.3); c.w += g; c.wp -= g; } else c.w += d; }
      /* growing up well is worth something: walking, eating alone, big enough to move out, grown */
      if (a < 40) { const m = a < 1.5 ? 0 : a < G.WEAN ? 1 : a < G.SALE_AGE ? 2 : a < G.BREED_AGE ? 3 : 4; if (c.ms === undefined) c.ms = m; else if (m > c.ms) { c.ms++; if (c.mom) { G.addXp(G.xk(G.XP.grow[c.ms - 1] * (G.sizeOf(c) > .93 ? 1 : .5)), 'Kittens', c); G.emit('grew', { c, i: c.ms }); } } }
      if (a < 40 && c.mk && c.mk.length > 40 && G.mane) G.mane.tell(c);
      c.f0 = n.food; if (a < G.BREED_AGE) { const q = Math.floor(S.day * 4); if (c.wq !== q) { c.wq = q; c.wl = [...(c.wl || []), Math.round(G.kg(c) * 1000)].slice(-13); } } else if (c.wl) { delete c.wl; delete c.wq; delete c.wp; delete c.ga; } if (a > 6) { if (c.w > 1.17 && !(c.off > 0)) { c.off = 1; weighed(c); } else if (c.w < .86 && !(c.off < 0)) { c.off = -1; if (a >= G.BREED_AGE) weighed(c); } else if (c.off && c.w > .93 && c.w < 1.11) { delete c.off; if (a >= G.BREED_AGE) G.emit('ideal', c); } } c.tr = Math.max(0, (c.tr || 0) - dt * .13);
      let hpT = 62 + n.food * .15 + n.clean * .1 + c.happy * .15 + (F.old && G.stage(c) === 'senior' ? 14 : F.health) + water * 8 + spa * 2 - Math.max(0, c.w - 1.25) * 60 - Math.max(0, .82 - c.w) * 80; hpT -= G.fur.sore(c); if (c.ill) hpT -= (25 + G.ILLS[c.ill.id].hp) * (c.ill.v ? .4 : 1);
      c.shine = clamp((c.shine || 0) + dt * (F.shine && c.fed > 45 ? .5 : -.35), 0, 1);
      c.hp = clamp(c.hp + (clamp(hpT, 15, 100) - c.hp) * Math.min(1, dt * 1.1), 5, 100);
      if (c.ill && c.ill.v ? S.day - c.ill.d > 2.6 && G.rnd() < dt * 1.5 : c.ill && G.ILLS[c.ill.id] && c.ill.id !== 'joints' && S.day - c.ill.d > (c.ill.id === 'tick' ? 2.5 : 3.5) && G.rnd() < dt * .8) { c.ill = null; c.well = S.day; toast(`${c.name} ist ohne Hilfe wieder gesund geworden, langsam.`, 'info', c.id); }
      if (c.ill && c.ill.id === 'bite' && !c.ill.v && S.day - c.ill.d > 1.5) c.ill = null;
      if (c.ill && c.ill.id === 'fleas' && !c.ill.v && G.rnd() < dt * .14 && G.patients() < G.maxIll()) { const o = pick(S.cats); if (!o.ill && !o.away && G.age(o) > 2 && S.day - (o.well ?? -9) > 6) { S.illAt = S.day; o.ill = { id: 'fleas', d: S.day }; toast(`${o.name} hat sich Flöhe von ${c.name} geholt.`, 'bad', o.id); } }
      if (c.court && c.court.dad && c.court.till <= S.day) { if (c.court.met || !G.callOff) G.conceive(c); else if (G.rt.dates.some(d => d.mom === c)) c.court.till = S.day + .1; else G.callOff(c); }
      if (c.preg && c.preg.due <= S.day && !(G.handsOn && G.handsOn(c))) birth(c);
      if (c.sale && !c.away && S.vis >= 1) { const o = S.offers.filter(o => o.cat === c.id).length; if (o < 3 && G.rnd() < G.interest(c, c.sale.price) * dt * 2.3) { S.vis--; visitor(c); } }
    }
    for (const o of S.offers.slice()) if (o.till < S.day) G.decline(o);
    if (S.rooms.cafe && S.items.some(i => i.id === 'counter')) { const top = S.cats.map(G.charm).sort((a, b) => b - a).slice(0, G.roomV('cafe')).reduce((a, b) => a + b, 0) * (1 + G.perk('wct') / 100); S.tips = Math.min(S.tips + top * 2.5 * (1 + S.rooms.cafe.lvl * .1) * (S.lf && S.lf.tips || 1) * dt, top * 6); }
    scales(); if (Math.floor(S.day) !== d0) newDay();
  };

  /* ---------- save / load ---------- */
  /* clothes are counted now: everything that is being worn stays where it is */
  const UPG8 = o => { o.t8 = 1; if (o.lf && o.lf.fits) for (const id in o.lf.fits) { const n = G.FIT && G.FIT[id] ? o.cats.filter(c => c.fit && c.fit[G.FIT[id].s] === id).length : 1; o.lf.fits[id] = Math.max(1, n); } };
  G.setState = o => { S = o; };
  /* the house has got a hallway. Rooms to the left of it and behind it stand a little further away now: everything in them moves along, nothing changes its place in its room.
     Every room that could be reached from the living room has its door to the hallway open, rooms that were shut stay shut. The doors from room to room are closed where the hallway leads there anyway */
  const toHall = o => {
    const mx = (x, z) => z >= 4 ? x : x < 4 ? x - 3 : x, mz = z => z >= 4 ? z : z < -12 ? z - 6 : z < -4 ? z - 3 : z, r4 = v => Math.round(v * 1e4) / 1e4, ob = q => { if (!q || !Number.isFinite(q.x) || !Number.isFinite(q.z)) return; q.x = r4(mx(q.x, q.z)); q.z = r4(mz(q.z)); }, ar = q => { if (!Array.isArray(q) || !Number.isFinite(q[0]) || !Number.isFinite(q[1])) return; q[0] = r4(mx(q[0], q[1])); q[1] = r4(mz(q[1])); };
    for (const i of [...(o.items || []), ...(o.odd9 || [])]) { ob(i); if (i.dk) ar(i.dk); } for (const c of o.cats) if (c.pos) ar(c.pos); ob(o.box); for (const l of [o.mess, o.gifts]) if (Array.isArray(l)) l.forEach(ob); if (o.dirt) for (const l of [o.dirt.p, o.dirt.f]) if (Array.isArray(l)) l.forEach(ar);
    const D = o.doors = o.doors || {}, l = G.ROOMS.filter(r => !r.out && o.rooms[r.id]), k = (a, b) => [a, b].sort().join('|'), seen = new Set(['living']), q = [G.R.living]; while (q.length) { const a = q.pop(); for (const b of l) if (!seen.has(b.id) && G.adj(a, b) && !D[k(a.id, b.id)]) { seen.add(b.id); q.push(b); } }
    for (const a of l) { if (!seen.has(a.id)) D[k('hall', a.id)] = 1; for (const b of l) if (b.col === a.col + 1 && b.row === a.row && a.col !== 1 && seen.has(a.id) && seen.has(b.id)) D[k(a.id, b.id)] = 1; }
    o.hall = { wall: G.WALLS[o.rooms.living.wall] ? o.rooms.living.wall : 'plaster', floor: 'hall9', v: 1 }; return true;
  };
  /* every cat is where it was when the game is opened again */
  const where = () => { const A = G.agents; if (A) for (const c of S.cats) { const a = A.get(c.id); if (a && !c.away && a.x === a.x && a.z === a.z) c.pos = [Math.round(a.x * 100) / 100, Math.round(a.z * 100) / 100]; } };
  const A9 = v => { if (G.agents && v.id !== undefined && G.agents.get(v.id) === v) return true; return G.kits && G.kits.games && G.kits.games.includes(v); };
  G.pack = () => { where(); S.nx = G.nextId(); S.at = Date.now(); const f = (k, v) => typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e4) / 1e4 : v; try { return JSON.stringify(S, f); } catch (e) { /* something that only lives while the game runs got into the save: leave it out, never lose the save for it */ G.bad9 = String(e && e.message).slice(0, 200); const up = []; return JSON.stringify(S, function (k, v) { if (v && typeof v === 'object') { while (up.length && up[up.length - 1] !== this) up.pop(); if (v.isObject3D || up.includes(v) || A9(v)) return undefined; up.push(v); } return f(k, v); }); } };
  G.unpack = t => { const o = typeof t === 'string' ? JSON.parse(t) : t; if (!o || o.v !== 1 || !Array.isArray(o.cats) || !o.rooms || !o.rooms.living) throw new Error('Kein Spielstand'); S = o; /* a thing this version does not know is put aside, not lost, and does not stop the game */ { const all = (Array.isArray(o.items) ? o.items : []).concat(o.odd9 || []), odd = all.filter(i => i && !G.I[i.id]); o.items = all.filter(i => i && G.I[i.id]); if (odd.length) o.odd9 = odd.slice(-60); else delete o.odd9; } if (!o.t2) { const D = o.day, h = v => v > D ? D + (v - D) / 2 : v; for (const c of [...o.cats, ...(o.listings || []).map(l => l.cat), ...(o.studs || []).map(s => s.cat)]) { c.born = D - (D - c.born) / 2; if (c.cool) c.cool = h(c.cool); if (c.preg) { c.preg.d = D - (D - c.preg.d) / 2; c.preg.due = c.preg.d + 1; } if (c.court) c.court.till = D; if (c.away) c.away.till = h(c.away.till); } o.showNext = h(o.showNext || 1); o.t2 = 1; } if (!o.t3) {
      const D = o.day, inv = r => { const a = Math.min(r, G.SENIOR_AGE - 20); return a <= G.BREED_AGE ? r : (G.BREED_AGE + (a - G.BREED_AGE) / G.CALM); };
      for (const c of [...o.cats, ...(o.listings || []).map(l => l.cat), ...(o.studs || []).map(s => s.cat)]) { const r = (D - c.born) * 2 + (c.bonus || 0); if (r > G.BREED_AGE) { c.born = D - inv(r) / 2; c.bonus = 0; } c.litters = Math.min(c.litters || 0, 3); c.t9 = 0; }
      const L = G.UPL(o.lvl); if (L !== o.lvl) { o.lvl = L; o.xp = 0; } o.t3 = 1;
    } if (!o.t5) { // days became longer and growing up slower: every cat keeps the age it has
      const D = o.day; for (const c of [...o.cats, ...(o.listings || []).map(l => l.cat), ...(o.studs || []).map(s => s.cat)]) { const b = c.bonus || 0; c.born = D - (Math.max(0, (D - c.born) * 2 + b) - b) / 1.7; if (c.preg) { const p = clamp((D - c.preg.d) / Math.max(.01, c.preg.due - c.preg.d)); c.preg.d = D - p * .75; c.preg.due = c.preg.d + .75; } if (c.w > 1.14 && !c.neut) c.w = 1.14 + (c.w - 1.14) * .5; }
      o.t5 = 1;
    } if (!o.t6) { // growing up takes longer again, built-in pieces became furniture, and there is a storage now
      const D = o.day; for (const c of [...o.cats, ...(o.listings || []).map(l => l.cat), ...(o.studs || []).map(s => s.cat)]) { c.born = D - (D - c.born) * 1.7 / G.LIFE; if (c.preg) { const p = clamp((D - c.preg.d) / .75); c.preg.d = D - p * G.PREG_DAYS; c.preg.due = c.preg.d + G.PREG_DAYS; } }
      const at = { cafe: ['counter', -2.7, -3.05], spa: ['tub', -2.7, -2.92], garden: ['moonpond', 2.55, -2.8], play: ['playpit', 2.7, -2.95], nursery: ['crib', -2.95, -3.25] }; for (const k in at) if (o.rooms[k]) { const [id, x, z] = at[k], R = G.R[k]; o.items.push({ id, uid: o.uid++, x: (R.col - 1) * G.ROOM + x, z: (R.row - 1) * G.ROOM + z, r: 0, st: 0 }); }
      o.t6 = 1; if (o.started) o.news = 2;
    } if (!o.t7) { o.t7 = 1; if (o.started) o.news = o.news === 2 ? 4 : 3; } if (!o.t8) UPG8(o);
    if (!o.t9) { const w = Math.round(41 * Math.pow(o.lvl, 1.55) * (1 + Math.pow(Math.max(0, o.lvl - 5) / 7, 1.25))); o.xp = Math.floor(clamp((o.xp || 0) / w, 0, .97) * G.xpNeed(o.lvl)); o.t9 = 1; o.gl0 = o.lvl; if (o.started) { if (o.news) o.nw5 = 5; else o.news = 5; } } if (!o.t10) { o.t10 = 1; if (o.started) { if (o.nw5) o.nw5 = 7; else if (o.news === 5) o.news = 7; else if (o.news) o.nw5 = 6; else o.news = 6; } } if (!o.t11) { o.t11 = 1; if (o.started) { if (o.news) o.nw8 = 8; else o.news = 8; } } if (!o.t12) { o.t12 = 1; o.tp9 = {}; if (o.started) { if (o.news) o.nw9 = 9; else o.news = 9; } } if (!o.t13) { o.t13 = 1; if (o.started) { if (o.news) o.nw10 = 10; else o.news = 10; } } if (!o.t14) { o.t14 = 1; if (o.started) { if (o.news) o.nw11 = 11; else o.news = 11; } } if (!o.t15) { o.t15 = 1; if (o.tut >= 3) o.tut++; if (o.started) { if (o.news) o.nw12 = 12; else o.news = 12; } } if (!o.t16) { o.t16 = 1; if (o.started) { if (o.news) o.nw13 = 13; else o.news = 13; } } if (!o.t18) { o.t18 = 1; if (o.started) { if (o.news || !o.t17) o.nw15 = 15; else o.news = 15; } } if (!o.t17) { o.t17 = 1; if (o.started) { if (o.news) o.nw14 = 14; else o.news = 14; } /* three new pieces had taken the names of three old ones. What stands in the house stays what it is, the old ones can be had again */ const N9 = { rocket: 'rocket9', train: 'train9', piano: 'piano9' }, go = (x, d) => { if (!x || typeof x !== 'object' || d > 5) return; if (x.uid && N9[x.id]) x.id = N9[x.id]; for (const k in x) if (typeof x[k] === 'object') go(x[k], d + 1); }; for (const k in o) if (k !== 'cats') go(o[k], 0); } if (!o.t19) { o.t19 = 1; if (o.started) { if (o.news) o.nw16 = 16; else o.news = 16; } } if (!o.t20) { o.t20 = 1; if (o.started) { if (o.news) o.nw17 = 17; else o.news = 17; } } if (!o.t21) { o.t21 = 1; if (o.started) { if (o.news) o.nw18 = 18; else o.news = 18; } } if (!o.t22) { o.t22 = 1; if (o.started) { if (o.news) o.nw19 = 19; else o.news = 19; } } if (!o.t23) { o.t23 = 1; if (o.started) { if (o.news) o.nw20 = 20; else o.news = 20; } } if (!o.t24) { o.t24 = 1; if (o.started) { if (o.news) o.nw21 = 21; else o.news = 21; } } if (!o.t25) { o.t25 = 1; if (o.started) { if (o.news) o.nw22 = 22; else o.news = 22; } } if (!o.t26) { o.t26 = 1; if (o.started) { if (o.news) o.nw23 = 23; else o.news = 23; } } /* levels go faster now: same level, same share of the bar */
    const way9 = !o.hall && toHall(o); S.stats.kinds = G.BREEDS.filter(b => S.dex && S.dex[b.id]).length; if (!o.gid) o.gid = G.keep ? G.keep.id() : ''; S.store = S.store || []; S.mice = S.mice || {};
    S.an = S.an && S.an.days ? S.an : fresh(); if (!S.an.lv) S.an.lv = {}; S.set.pace = G.DAYS[S.set.pace] ? S.set.pace : 'normal'; G.DAY = G.DAYS[S.set.pace]; S.rel = S.rel || {}; S.doors = S.doors || {}; S.ped = S.ped || {}; S.births = S.births || []; G.tidy(); G.setNextId(o.nx || 1e5); for (const c of S.cats) if (c.court && !c.court.dad && !S.cats.some(m => m.court && m.court.with === c.id)) c.court = null; if (Array.isArray(S.goals)) G.capGoals(); for (const b of G.BREEDS) { S.mk.idx[b.id] = S.mk.idx[b.id] || 1; S.mk.hist[b.id] = S.mk.hist[b.id] || [1]; } if (!S.coat && G.coatSee) G.coats.hush(() => S.cats.forEach(G.coatSee)); if (way9 && G.house) { G.house.rebuild(); G.house.makeWay(); } return S; };
}
