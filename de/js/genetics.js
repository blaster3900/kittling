/* Genetics: founders, inheritance, and turning genes into a look, a colour name and a value. */
{
  let R = Math.random;
  G.setRng = f => { R = f; };
  G.rnd = () => R();
  const rnd = (a = 1, b) => b === undefined ? R() * a : a + R() * (b - a);
  const ri = (a, b) => Math.floor(rnd(a, b + 1));
  const pick = a => a[Math.floor(R() * a.length)];
  const gauss = () => (R() + R() + R() + R() - 2) * 0.87;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const wpick = arr => { let s = 0; for (const [, w] of arr) s += w; let r = R() * s; for (const [k, w] of arr) if ((r -= w) <= 0) return k; return arr[0][0]; };
  G.util = { rnd, ri, pick, gauss, clamp, wpick };

  /* order = dominance, strongest first */
  const DOM = { B: ['B', 'b', 'bl'], T: ['Ta', 'Ro', 'Sp', 'Mc', 'mc'], C: ['C', 'cb', 'cs'] };
  const dom = (l, g) => { const o = DOM[l]; return o.indexOf(g[0]) <= o.indexOf(g[1]) ? g[0] : g[1]; };
  const LOCI = ['B', 'O', 'D', 'A', 'T', 'C', 'S', 'W', 'I', 'L', 'H', 'F', 'M', 'K', 'R', 'U', 'X'];
  const HETS = { F: 'f', M: 'm' };
  G.LOCI = LOCI;

  let nextId = 1;
  G.setNextId = n => { nextId = n; };
  G.nextId = () => nextId;

  function shell(sex) {
    return {
      id: nextId++, name: pick(G.NAMES[sex]), sex, breed: 'dsh', comp: {}, g: {}, p: {}, q: .5,
      seed: [rnd(100), rnd(100), rnd(100)], odd: false, born: 0, mom: 0, dad: 0, momN: '', dadN: '', gen: 0,
      w: 1, n: { food: 80, energy: 80, fun: 70, clean: 85, love: 60 }, hp: 100, ill: null, traits: [], train: 0,
      titles: [], happy: 70, preg: null, cool: 0, log: [], dna: false, vac: -99, away: null, sale: null, oil: 0, litters: 0, bond: 0,
    };
  }
  function alleles(b, l, sex) {
    const t = b.g[l];
    if (l === 'O' && sex === 'm') return [wpick(t), 'Y'];
    if (HETS[l] && t.some(x => x[0] === l)) return [l, HETS[l]];
    if (l === 'K' && t.some(x => x[0] === 'N')) return ['N', 'k']; // tailless cats always carry one normal copy
    if (b.id === 'ton' && l === 'C') return ['cb', 'cs'];
    return [wpick(t), wpick(t)];
  }

  /* a cat bought on the market */
  G.founder = (breed, sex, day = 0, age = 14) => {
    const b = G.B[breed], c = shell(sex || pick(['f', 'm']));
    c.breed = breed; c.comp = { [breed]: 1 };
    for (const l of LOCI) c.g[l] = alleles(b, l, c.sex);
    for (const k in b.p) c.p[k] = clamp(b.p[k] + gauss() * .075);
    c.q = clamp(.42 + gauss() * .2, .05, .97);
    c.p.stripe = R();
    c.odd = R() < (breed === 'kmn' ? .55 : c.g.W.includes('W') ? .3 : c.g.S[0] === 'S' && c.g.S[1] === 'S' ? .12 : .004);
    c.traits = [pick(b.tags)]; let t; do t = pick(Object.keys(G.TRAITS)); while (t === c.traits[0]); c.traits.push(t);
    c.born = G.bornAt ? G.bornAt(day, age) : day - age / G.LIFE; c.w = clamp(1 + gauss() * .12, .8, 1.35);
    /* lynx tips follow from the cat's own numbers, so no other roll changes because of them */
    if (b.tu) c.p.tuft = clamp(b.tu - .16 + (c.seed[1] * 7.3 % 1) * .3);
    return G.coats.founder(c);
  };


  /* one kitten from two parents */
  G.kitten = (mom, dad, day, o = {}) => {
    const sex = R() < .5 ? 'f' : 'm', c = shell(sex);
    c.mom = mom.id; c.dad = dad.id; c.momN = mom.name; c.dadN = dad.name; c.gen = Math.max(mom.gen, dad.gen) + 1; c.born = day;
    for (const l of LOCI) {
      let a = pick(mom.g[l]), b = l === 'O' ? (sex === 'm' ? 'Y' : dad.g[l][0]) : pick(dad.g[l]);
      if (HETS[l] && a === l && b === l) b = HETS[l];
      if (l === 'K' && a === 'N' && b === 'N') b = 'k';
      c.g[l] = [a, b];
    }
    for (const k of new Set([...Object.keys(mom.p), ...Object.keys(dad.p)])) {
      const o5 = k === 'tuft' ? 0 : .5, a = mom.p[k] ?? o5, b = dad.p[k] ?? o5, t = clamp(.5 + gauss() * .32, .1, .9);
      c.p[k] = clamp(a * t + b * (1 - t) + gauss() * .05 + (R() < .04 ? gauss() * .22 : 0));
    }
    /* breed */
    for (const pr of [mom, dad]) for (const k in pr.comp) c.comp[k] = (c.comp[k] || 0) + pr.comp[k] / 2;
    let top = Object.entries(c.comp).sort((x, y) => y[1] - x[1])[0];
    c.breed = top[1] >= .87 ? top[0] : 'mix';
    if (c.breed !== 'mix') c.comp = { [c.breed]: 1 };
    const rec = mom.breed !== 'mix' && dad.breed !== 'mix' && G.RECIPES[[mom.breed, dad.breed].sort().join('+')];
    if (rec && R() < (o.mixChance ?? G.coats.mix(rec))) {
      const b = G.B[rec]; c.breed = rec; c.comp = { [rec]: 1 };
      for (const l of LOCI) if (b.g[l] !== G.WILD[l]) c.g[l] = alleles(b, l, sex);
      for (const k in b.p) c.p[k] = clamp(b.p[k] * .7 + (c.p[k] ?? .5) * .3 + gauss() * .05); if (b.tu) c.p.tuft = clamp(b.tu * .7 + (c.p.tuft || 0) * .3);
    }
    /* mythic mutation: about one kitten in three hundred. Kinds nobody in the house has seen yet come first a little more often */
    let myth = 0; if (R() < G.MYTHP * (o.mythic || 1)) { const seen = o.mythic && G.S && G.S() ? G.S().dex : {}; myth = 1; c.g.X = [wpick(Object.keys(G.MYTHIC).filter(k => !G.MYTHIC[k].one).map(k => [k, seen['fx_' + k] ? 1 : 2.5])), 'x']; }
    gauss(); /* the throw that used to decide the grade: kept, so that no other throw changes */
    c.seed = [rnd(100), rnd(100), rnd(100)]; if (!myth) G.coats.spark(c, mom, dad); G.inherit5(c, mom, dad, o.q || 0);
    c.odd = R() < (c.g.W.includes('W') ? .3 : c.g.S[0] === 'S' && c.g.S[1] === 'S' ? .12 : .004) || ((mom.odd || dad.odd) && R() < .18);
    const pool = Object.keys(G.TRAITS);
    while (c.traits.length < 2) { const t = R() < .62 ? pick(R() < .5 ? mom.traits : dad.traits) : pick(pool); if (!c.traits.includes(t)) c.traits.push(t); }
    c.w = 1; c.n = { food: 70, energy: 60, fun: 80, clean: 90, love: 70 };
    return G.coats.kitten(c, mom, dad, c.breed !== 'mix' && c.breed === rec);
  };

  /* ---------- the stars: five things that can be seen on a cat, one star for each ----------
     c.q stays the grade that prices and shows count with, and its number of stars says how many of the five a cat has. Which ones, says c.sq: five numbers, the highest come first. Cats from before have none and get them out of their own seed, always the same ones */
  const BAND = [0, .03, .25, .43, .61, .8, 1], h5 = (c, i) => { const s = c.seed || [1, 2, 3], v = Math.sin(Math.round(s[0] * 10) * .129898 * (i + 1) + Math.round(s[1] * 10) * .078233 * (i + 3) + Math.round(s[2] * 10) * .037719 + i * 4.71) * 43758.5453; return v - Math.floor(v); };
  G.five = c => c.sq || [0, 1, 2, 3, 4].map(i => h5(c, i) * 98);
  /* [eyes, shine, fur, colour, whiskers], 1 for each star the cat has */
  G.lit = c => { const v = G.five(c), n = G.stars(c), o = [0, 1, 2, 3, 4].sort((a, b) => v[b] - v[a] || a - b), r = [0, 0, 0, 0, 0]; for (let k = 0; k < n; k++) r[o[k]] = 1; return r; };
  G.star5 = c => { const L = G.look(c), b = L.bald; return [['Strahlende Augen', 'groß, klar und voller Licht'], ['Glänzendes Fell', b ? 'ein sanfter Schimmer auf dem Rücken' : 'ein seidiger Glanz auf dem Rücken'], b ? ['Samtige Haut', 'warm und weich wie ein Pfirsich'] : ['Dichtes Fell', 'überall plüschig, mit vollem Schwanz'], ['Satte Farben', 'tief, klar und voller Kontrast'], b ? ['Prächtige Ohren', 'groß und fein'] : ['Lange Schnurrhaare', 'weiß, lang und stolz']]; };
  /* what both parents have, nearly every kitten gets. What one of them has, about every second. What neither has turns up now and then */
  G.ODD5 = [.15, .55, .94];
  G.inherit5 = (c, mom, dad, b = 0) => {
    const M = G.lit(mom), D = G.lit(dad), v = M.map((m, i) => { const p = clamp(G.ODD5[m + D[i]] + b * 1.06, .02, .985), r = h5(c, i); return Math.round(r < p ? 99 - r / p * 49 : 49 - (r - p) / (1 - p) * 49); }), n = Math.max(1, v.filter(x => x >= 50).length), at = k => { const s = G.stars(k); return clamp((k.q - BAND[s]) / (BAND[s + 1] - BAND[s])); };
    c.sq = v; c.q = BAND[n] + (BAND[n + 1] - BAND[n]) * clamp((at(mom) + at(dad)) / 2 + (h5(c, 7) - .5) * .7 + .04, .03, .97);
  };

  G.litterSize = (mom, dad, boost, rest = 1) => {
    const r = [mom, dad].map(c => c.breed === 'mix' ? [2, 5] : G.B[c.breed].litter);
    const lo = (r[0][0] * 2 + r[1][0]) / 3, hi = (r[0][1] * 2 + r[1][1]) / 3;
    let n = Math.round(lo + (hi - lo) * clamp(.5 + gauss() * .42) + (mom.happy > 80 ? .3 : mom.happy < 45 ? -.8 : 0) + (boost ? 1 : 0) + (rest ? .35 : -1));
    if (R() < .08) n = 1; else if (R() < .05) n += 2;
    return clamp(n, 1, 8);
  };

  G.related = (a, b) => (a.mom && (a.mom === b.mom || a.mom === b.id)) || (a.dad && (a.dad === b.dad || a.dad === b.id)) || b.mom === a.id || b.dad === a.id;

  /* ---------- genes -> look ---------- */
  /* i18n:off */ const EU = { // dark hair colour, tabby ground, tabby belly
    B1: ['#211d1f', '#a88c69', '#d3bd9b', 'Black'], B0: ['#6a7482', '#aeaaa6', '#d5d0c8', 'Blue'],
    b1: ['#4d2d20', '#b68c63', '#dcc09a', 'Chocolate'], b0: ['#a3909a', '#cdbfba', '#e6dcd6', 'Lilac'],
    bl1: ['#8c5030', '#c99a68', '#e8cda6', 'Cinnamon'], bl0: ['#bd9a80', '#dbc5ad', '#eee0cf', 'Fawn'],
  };
  const RD = { 1: ['#c4611f', '#e69a52', '#f6d3a4', 'Red'], 0: ['#d9a970', '#efd3ab', '#f9ecd6', 'Cream'] };
  const AM = { 1: ['#a9672a', '#d09a56', '#eed3a0', 'Amber'], 0: ['#bd8d64', '#dfc4a2', '#f0e2cd', 'Light amber'] }, CA = { B: ['#7d726f', '#b8a797', '#dcd0c4', 'Caramel'], b: ['#a18d84', '#cdb9a9', '#e8dbd0', 'Caramel'], bl: ['#b8957c', '#d9bfa8', '#eee0d2', 'Caramel'] }, CR = ['#d08a55', '#ecbd8e', '#f8dfc4', 'Apricot'];
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const toH = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const x = hex(a), y = hex(b); return toH(x.map((v, i) => v + (y[i] - v) * t)); };
  G.mixHex = mix;
  /* no two blacks and no two gingers are the same: every cat has a depth and a warmth of its own */
  const tone = (a, X, red) => a.map((h, i) => i > 2 ? h : ((d, w) => { const [r, , b] = hex(h), l = r + b < 90, k = Math.abs(d); let o = mix(h, d < 0 ? (red ? '#fff0da' : '#e9e6e6') : (red ? '#7a2c08' : '#17161c'), k * (d < 0 ? l ? .05 : .30 : red ? .42 : l ? .3 : .34) * (i === 2 ? .5 : 1)); return mix(o, w > 0 ? red ? '#e0641a' : '#7c4424' : red ? '#e8c08c' : '#8e98a6', l ? w > 0 ? Math.max(0, w - .35) * .45 : -w * .06 : Math.abs(w) * .17); })(X.dp * 2 - 1, X.rf * 2 - 1));
  const PAT = { Mc: [1, 'mackerel tabby'], mc: [2, 'classic tabby'], Sp: [3, 'spotted tabby'], Ro: [4, 'rosetted'], Ta: [5, 'ticked tabby'] }, MYN = { gx: 'Stardust', sk: 'Sakura', fr: 'Frostfire', em: 'Ember', au: 'Gilded', mo: 'Moonlit' }; /* i18n:on */

  G.look = c => {
    const s5 = G.stars(c); if (c._look && c._look.s5 === s5) { if (c._look.lio && G.mane) c._look.pt.f = G.mane.of(c, c._look).f; /* the mane of a lion grows with it */ return c._look; }
    const X = G.coats.of(c), P9 = G.coats.patGenes && G.coats.patGenes(c, X), g = P9 || c.g, p = c.p, q = {}, has = (l, a) => g[l][0] === a || g[l][1] === a, hom = (l, a) => g[l][0] === a && g[l][1] === a;
    const L = {}, dil = hom('D', 'd') ? 0 : 1, eb = dom('B', g.B), ry = g.O[1] === 'Y' ? g.O[0] === 'O' : g.O[0] === 'O' && g.O[1] === 'O'; let eu = EU[eb + dil], rd = RD[dil];
    if (X) { if (X.amber && eb === 'B' && !ry) { eu = AM[dil]; q.amb = 1; } if (X.caramel && !dil) { if (!q.amb) eu = CA[eb]; rd = CR; q.car = 1; } eu = tone(eu, X, 0); rd = tone(rd, X, 1); }
    const reds = (g.O[0] === 'O') + (g.O[1] === 'O'), red = g.O[1] === 'Y' ? g.O[0] === 'O' : reds === 2, tort = g.O[1] !== 'Y' && reds === 1;
    const agouti = has('A', 'A'), pat = PAT[dom('T', g.T)], silver = has('I', 'I'), cc = dom('C', g.C);
    const point = cc === 'cs' ? 2 : cc === 'cb' ? (has('C', 'cs') ? 1.4 : 1) : 0;
    const allWhite = has('W', 'W'), bald = hom('H', 'h') || has('H', 'Hp'), long = hom('L', 'l') && !bald;
    const warm = (p.warm - .5);
    let dark = eu[0], ground = agouti ? eu[1] : eu[0], belly = agouti ? eu[2] : mix(eu[0], '#ffffff', .06);
    if (agouti) { ground = warm > 0 ? mix(ground, dil ? '#c97f3a' : '#d3b28c', warm * 1.1) : mix(ground, '#a8a39b', -warm * 1.1); belly = warm > 0 ? mix(belly, '#f0c890', warm * .7) : belly; }
    let rg = rd[1], rk = rd[0], rb = rd[2];
    if (warm > 0) { rg = mix(rg, dil ? '#e07a2a' : '#f2c890', warm * .9); rk = mix(rk, dil ? '#a8440f' : '#d59a5a', warm * .8); }
    if (silver) { ground = agouti ? mix(ground, '#dcdcdd', .86) : ground; belly = agouti ? '#f1f0ee' : belly; rg = mix(rg, '#f7ece0', .62); rb = '#fbf5ee'; }
    let pattern = agouti || red ? pat[0] : 0, con = red && !agouti ? .55 + p.con * .3 : .55 + p.con * .45;
    if (pattern === 5) con *= .75;
    if (X && X.golden && agouti && !allWhite && !point) { if (silver) { q.shad = 1; con *= .3; ground = mix(ground, '#f4f3f1', .75); rg = mix(rg, '#fbf3ea', .7); q.tip = X.dp < .5 ? .3 : 1.15; } else if (!red) { q.gold = 1; ground = mix(dil ? '#dcae66' : '#d3b182', '#efcf96', X.rf * .6); belly = '#f6e6c4'; con *= .86; q.tip = .4; } }
    /* an amber cat was born black: the old colour stays along the back, the rest turned to honey */
    if (q.amb && !agouti && !red && !allWhite && !point) { dark = dil ? '#3a2314' : '#85654a'; belly = mix(eu[0], '#ffe2ae', .3); q.tip = .8; }
    if (red) { dark = rk; ground = rg; belly = rb; }
    L.pattern = pattern; L.con = pattern ? clamp(con) : 0; L.dark = dark; L.base = ground; L.belly = belly;
    L.red = rg; L.redDark = rk; L.redBelly = rb; L.tort = tort ? 1 : 0; L.smoke = silver && !agouti ? 1 : silver ? .6 : 0;
    L.point = point; L.pointBase = point === 2 ? mix('#f3e9da', ground, dil ? .05 : .09) : point ? mix(ground, '#c79a6c', point > 1.2 ? .55 : .3) : ground;
    const s2 = hom('S', 'S'), s1 = has('S', 'S');
    L.white = allWhite ? 2 : s2 ? .62 + p.wh * .34 : s1 ? .2 + p.wh * .42 : 0;
    if (c.breed === 'bir' && !P9) L.white = .17;
    L.gloves = c.breed === 'bir' && !P9 ? 1 : 0; const w = X && !allWhite && !L.gloves && (s1 || s2) ? G.coats.white(X, s2, c.breed) : null; if (w) L.white = w.cov;
    L.fx = Object.keys(G.MYTHIC).find(k => has('X', k)) || null;
    const FX = { gx: ['#221a4d', '#0f0c2c', '#4c3a92'], sk: ['#f7b7cb', '#e27da0', '#fde4ea'], fr: ['#a9d9ef', '#5fa7d6', '#e8f8ff'], em: ['#2b2124', '#150f11', '#5a2f26'], au: ['#e9bd52', '#a87418', '#fbe9a9'], mo: ['#cfd6e6', '#8b95b4', '#f6f8ff'] };
    if (L.fx) { const f = FX[L.fx]; L.base = f[0]; L.dark = f[1]; L.belly = f[2]; L.pointBase = f[2]; L.con = Math.max(L.con, .45); if (!L.pattern) L.pattern = [1, 2, 3][Math.floor(c.seed[0]) % 3]; L.tort = 0; if (L.white > 1) L.white = 0; }
    /* chimera: two kittens that became one, each half with a coat of its own */
    if (X && X.chimera && !allWhite && !point && !L.fx) { q.chim = red ? ['Schwarz', 'Blau', 'Chocolate'][Math.floor(X.tb * 2.99)] : ['Rot', 'Rot', 'Creme'][Math.floor(X.tb * 2.99)]; const n = tone(red ? { Black: EU.B1, Blue: EU.B0, Chocolate: EU.b1 }[q.chim] : RD[q.chim === 'Red' ? 1 : 0], X, !red); L.tort = 1; L.red = red ? n[0] : n[1]; L.redDark = red ? n[0] : n[0]; L.redBelly = red ? mix(n[0], '#ffffff', .06) : n[2]; }
    q.split = !!(L.tort && (q.chim || X && X.sp > .9)); q.agouti = agouti; q.w = w;
    /* eyes */
    const E = [[0, '#c8691c'], [.18, '#d99a1f'], [.36, '#d6b92c'], [.52, '#9dba3b'], [.68, '#4fae62'], [.82, '#3fb6b2'], [1, '#3f8fe0']];
    let e = p.eye; if (point === 2) e = .97; else if (point > 1.2) e = .82; else if (allWhite && c.seed[1] % 1 < .5) e = 1; else if (!point && e > .76 && !L.fx) e = .76; if (q.shad || q.gold) e = clamp(e, .5, .7);
    const ec = t => { for (let i = 1; i < E.length; i++) if (t <= E[i][0]) return mix(E[i - 1][1], E[i][1], (t - E[i - 1][0]) / (E[i][0] - E[i - 1][0])); return E[6][1]; };
    L.eyeL = ec(e); L.eyeR = c.odd ? (e > .75 ? ec(.24) : ec(1)) : L.eyeL;
    if (L.fx === 'em') L.eyeL = L.eyeR = '#ff8a2a'; if (L.fx === 'gx') L.eyeL = L.eyeR = '#b18cff'; if (L.fx === 'au') L.eyeL = L.eyeR = '#ffd84a'; if (L.fx === 'mo') L.eyeL = L.eyeR = '#9fd8ff';
    /* i18n:off */ L.eye = c.odd ? 'Odd-eyed' : e < .1 ? 'Copper' : e < .27 ? 'Amber' : e < .44 ? 'Gold' : e < .6 ? 'Hazel' : e < .75 ? 'Green' : e < .9 ? 'Aqua' : 'Blue'; /* i18n:on */ L.eyeName = { Copper: 'Kupfer', Amber: 'Bernstein', Gold: 'Gold', Hazel: 'Haselnuss', Green: 'Grün', Aqua: 'Aqua', Blue: 'Blau' }[L.eye] || 'Zweifarbig';
    if (L.fx) L.eyeName = { em: 'Glutrot', gx: 'Violett', au: 'Golden', mo: 'Mondblau', sk: L.eyeName, fr: L.eyeName }[L.fx];
    L.nose = L.white > .3 || red || L.fx === 'sk' ? '#e8959a' : agouti && !L.fx ? '#c9766c' : !dil ? '#7d6f7a' : point === 2 && !red ? mix(eu[0], '#8a5a5a', .4) : '#3a2a2c';
    /* build */
    L.bald = bald; L.long = long; L.curly = hom('R', 'r') || has('R', 'Se') || c.breed === 'rex'; L.fold = has('F', 'F'); L.munch = has('M', 'M'); L.notail = has('K', 'N'); L.bobl = !L.notail && has('K', 'Kb') ? 1 : 0; L.bob = !L.notail && (hom('K', 'K') || !!L.bobl); L.wire = has('R', 'Wh') && !L.curly && !bald ? 1 : 0; L.tiny = (g.M[0] === 'Tb') + (g.M[1] === 'Tb'); L.tuft = !bald && p.tuft > .28 ? p.tuft : 0; L.male = c.sex === 'm' ? 1 : 0; L.curl = has('U', 'U');
    L.fur = bald ? 0 : long ? .55 + p.fluff * .6 : .12 + p.fluff * .32; L.velv = bald && c.breed === 'msk' ? 1 : 0; if (L.velv) L.fur = .2; if (L.curly && !bald) L.fur = has('R', 'Se') ? .3 + p.fluff * (long ? .5 : .34) : .12 + p.fluff * .2;
    for (const k of ['size', 'cob', 'face', 'ear', 'earw', 'tail', 'eyes', 'leg', 'fluff']) L[k] = p[k];
    /* the five stars, as they are drawn: only ever a bit more, so that no cat looks worse than before */
    const V = L.five = G.lit(c); L.s5 = s5; if (V[0]) L.eyes = Math.min(1.25, L.eyes + .36); if (V[2]) { if (!bald) { L.fur += long ? .30 : .27; L.fluff = Math.min(1.5, L.fluff + .6); } } if (V[4] && bald) L.ear = Math.min(1.15, L.ear + .2); L.peach = bald && V[2] ? 1 : 0;
    L.stripe = p.stripe ?? .5; L.seed = c.seed; L.red_ = red; L.scruff = c.breed === 'lyk' ? 1 : 0;
    /* everything the shader needs to paint the marks: nine groups of four numbers */
    if (X) {
      const free = !allWhite && !L.fx; q.sal = free && X.salmiak && !agouti && !red && !point && !silver; q.char = free && X.char && agouti && !red && !point && !q.shad; q.roan = free && X.roan && !L.scruff && !bald; q.fev = X.fv < .04 && !bald && !allWhite && !L.fx;
      if (q.sal && !w) L.white = Math.max(L.white, .12);
      const F = w ? w.F : q.sal ? [-1.6, 3, 3, 0] : [-9, 2, 2, 0], P = w ? w.P : q.sal ? [0, 0, 0, .5] : [0, 0, 0, 0], B = w ? w.B : q.sal ? [.7, -.75, 0, 9] : [0, -3, 0, 9], S = w ? w.S : q.sal ? [.26, .24, .3, .32] : [0, 0, 0, 0], T = w ? w.T : [q.sal ? .5 : 0, 0], big = w && L.white > .1;
      L.m = [w || L.white < .001 || q.sal && !L.gloves ? 1 : 2, X.sw < .42 ? 0 : X.sw < .6 ? 1 : X.sw < .82 ? 2 : 3, X.rw, X.br > .74 ? 1 : X.br * .25, X.sz, X.ro < .42 ? 0 : X.ro < .76 ? 1 : 2, X.sw * 7 % 1, !pattern && free && !silver && !q.sal ? Math.max(0, X.gh - .45) * 1.8 : 0, ...F, ...P, ...B, ...S, ...T, q.chim ? 1 : big ? .55 + X.ts * .45 : X.ts * .5, X.tb, q.split ? 1 : 0, q.chim ? 1 : 0, q.tip || 0, q.sal ? 1 : 0, q.roan ? .5 + X.dp * .5 : 0, q.char ? .6 + X.dp * .4 : q.amb && !agouti && !red && free && !point ? .3 + X.dp * .2 : 0, q.fev ? 1 : 0, 0];
    }
    const pt = P9 ? G.coats.patLook(c, L) : null; /* a painted coat covers the one below it */
    /* colour name and rarity */
    /* i18n:off */ let col = red ? rd[3] : eu[3]; q.col = q.amb || q.car ? (red ? rd[3] : EU[eb + dil][3]) : col; let rare = { Black: 1, Blue: 1.1, Chocolate: 1.22, Lilac: 1.38, Cinnamon: 1.45, Fawn: 1.6, Red: 1.08, Cream: 1.25, Amber: 1, 'Light amber': 1.1, Caramel: 1.1, Apricot: 1.25 }[col], nm;
    if (allWhite) { nm = 'Solid white'; rare = 1.18; }
    else {
      const loc = w && w.k === 'lock', s1 = has('S', 'S') && !loc, ptn = { Black: 'Seal', Red: 'Flame' }[col] || col, bmn = { Black: 'Sable' }[col] || col;
      if (tort) { col = dil ? (col === 'Black' ? '' : col) : col === 'Blue' ? 'Blue-cream' : col === 'Caramel' || col === 'Light amber' ? col : 'Blue-cream'; nm = (col ? col + ' ' : '') + (agouti ? 'torbie' : 'tortoiseshell'); rare *= 1.14; if (s1 && !point) { nm = (dil ? '' : 'Dilute ') + 'calico'; rare *= 1.1; } }
      else nm = point === 2 ? ptn + (agouti && !red ? ' lynx' : '') + ' point' : point ? bmn + (point > 1.2 ? ' mink' : '') + (agouti ? ' ' + pat[1] : '') : q.sal ? (col === 'Black' ? '' : col + ' ') + 'salmiak' : q.shad ? (q.tip > .7 ? 'Shaded ' : 'Chinchilla ') + (red ? 'cameo' : 'silver') : (q.char ? 'Charcoal ' : '') + (q.gold ? 'Golden ' : '') + (silver ? (agouti ? 'Silver ' : '') : '') + ((silver || q.gold || q.char) && agouti && col === 'Black' ? '' : col) + (agouti || red ? ' ' + pat[1] : silver ? ' smoke' : '');
      if (q.chim) nm = 'Chimera, ' + [col || q.col, q.chim].map(x => x.toLowerCase()).join(' and '); if (q.roan && !tort && !q.chim) nm += ' roan';
      if (tort && point === 2) nm = 'Tortie point';
      if (s1 && !/alico|^Chimera/.test(nm)) nm += L.gloves ? ', white gloves' : s2 && L.white > .85 ? ' van' : ' and white';
      if (silver) rare *= 1.16;
      if ((pattern === 4 && !['ben', 'chi'].includes(c.breed)) || (pattern === 3 && c.breed === 'mix')) rare *= 1.15;
    }
    if (c.odd) rare *= 1.35; L.marks = G.coats.marks(c, L, X, q);
    if (L.fx) { nm = MYN[L.fx] + (s1 ? ' and white' : ''); rare = G.MYTHIC[L.fx].m; }
    if (pt) { nm = G.coats.patName(pt, L.pt.j); rare = pt.m * (L.pt.j ? 1.12 : 1) * (c.odd ? 1.2 : 1); }
    nm = nm.trim().replace(/\s+/g, ' '); L.key = nm[0].toUpperCase() + nm.slice(1); L.rare = rare = G.coats.worth ? G.coats.worth(c, L, rare) : rare; /* i18n:on */ L.name = G.coatText(L.key);
    Object.defineProperty(c, '_look', { value: L, enumerable: false, configurable: true });
    return L;
  };

  /* ---------- names, tier, grade ---------- */
  const bn = id => G.BEN ? G.BEN[id] : G.B[id].name; // the English name: saved games keep it
  G.breedName = c => G.breedText(G.breedKey(c));
  G.breedKey = c => {
    /* i18n:off */ if (c.breed !== 'mix') return bn(c.breed);
    const e = Object.entries(c.comp).filter(x => x[1] > .12).sort((a, b) => b[1] - a[1]).map(x => x[0]);
    const nd = e.filter(k => k !== 'dsh' && k !== 'dlh');
    if (nd.length === 0) return 'Street Cat mix';
    if (nd.length === 1) return bn(nd[0]) + ' mix';
    if (nd.length === 2) return bn(nd[0]) + ' × ' + bn(nd[1]);
    return 'Designer mix'; /* i18n:on */
  };
  G.basePrice = c => {
    if (c.breed !== 'mix') return G.B[c.breed].price;
    let s = 0, n = 0; for (const k in c.comp) { s += c.comp[k] * G.B[k].price; if (c.comp[k] > .12) n++; }
    return Math.max(70, s * (n > 2 ? .35 : .45)); // no papers: a cross is worth far less than its purebred parents
  };
  G.tier = c => {
    if (G.look(c).fx) return 'X';
    if (c.breed !== 'mix') return G.B[c.breed].tier;
    const v = G.basePrice(c); return v < 200 ? 'D' : v < 550 ? 'C' : v < 850 ? 'B' : v < 1500 ? 'A' : 'S';
  };
  /* purebred, or a mix and of what */
  const STREET = { dsh: 1, dlh: 1 };
  G.isPure = c => c.breed !== 'mix' && !STREET[c.breed];
  G.blood = c => {
    if (G.isPure(c)) return { pure: true, t: 'Reinrassig', d: `100% ${G.B[c.breed].name}`, parts: [[c.breed, 1]] };
    const e = Object.entries(c.comp).sort((a, b) => b[1] - a[1]);
    if (e.every(x => STREET[x[0]])) return { pure: false, t: 'Mischling', d: 'Straßenkatze, Vorfahren unbekannt', parts: e };
    return { pure: false, t: 'Mischling', d: e.slice(0, 3).map(([k, v]) => `${Math.round(v * 100)}% ${STREET[k] ? 'Straßenkatze' : G.B[k].name}`).join(', ') + (e.length > 3 ? ' und mehr' : ''), parts: e };
  };
  G.qualityMul = q => .62 + .7 * q + .75 * q * q * q; // a champion line is worth about twice a pet
  G.stars = c => c.q < .25 ? 1 : c.q < .43 ? 2 : c.q < .61 ? 3 : c.q < .8 ? 4 : 5;
  G.GRADES = ['', 'Liebhaber', 'Gut', 'Sehr gut', 'Show', 'Championlinie'];

  /* what might this pairing produce? (samples the real genetics) */
  G.predict = (mom, dad, n = 240) => {
    const save = nextId, br = {}, co = {}, tr = {}, mk = {}, f5 = [0, 0, 0, 0, 0], s5 = [0, 0, 0, 0, 0, 0]; let val = 0;
    for (let i = 0; i < n; i++) {
      const k = G.kitten(mom, dad, 0), l = G.look(k), b = G.breedName(k);
      br[b] = (br[b] || 0) + 1 / n; if (!l.pt) co[l.name] = (co[l.name] || 0) + 1 / n; for (const m of new Set(l.marks)) mk[m] = (mk[m] || 0) + 1 / n;
      for (const [t, on] of [['Langes Fell', l.long], ['Blaue Augen', l.eye === 'Blue'], ['Siamabzeichen', l.point === 2], ['Faltohren', l.fold], ['Kurze Beine', l.munch], ['Haarlos', l.bald], ['Rollohren', l.curl], ['Welliges Fell', l.curly], ['Drahtfell', !!l.wire], ['Zwergengröße', l.tiny > 1], ['Luchspinsel', l.tuft > .28], ['Stummelschwanz', l.bob], ['Kein Schwanz', l.notail], ['Weiße Abzeichen', l.white > 0 && l.white < 2], ['Zwei Augenfarben', k.odd], ['Mythisches Fell', !!l.fx]]) if (on) tr[t] = (tr[t] || 0) + 1 / n;
      l.five.forEach((x, j) => { f5[j] += x / n; }); s5[l.s5] += 1 / n;
      val += G.basePrice(k) * l.rare * G.qualityMul(k.q) / n;
    }
    nextId = save;
    const s = o => Object.entries(o).sort((a, b) => b[1] - a[1]);
    return { breeds: s(br), coats: s(co), traits: s(tr), marks: s(mk), five: f5, stars: s5, value: val };
  };
}
