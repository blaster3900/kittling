/* The finer things about a coat. Six rare genes, and for every cat a strip of twenty small numbers (its "marks") that say
   how round the swirls are, how far the white runs, which paw got no sock and whether there is a moustache. Half of it is
   inherited, half of it is luck, so no two cats look the same. Cats from before have neither and keep the coat they had. */
{
  const { clamp } = G.util, C = G.coats = {};
  /* its own dice, thrown from the cat's own numbers: nothing else in the game rolls differently because of it */
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  const dice = s => { let a = hash(s); return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const key = c => (c.seed || [c.id || 0, (c.p && c.p.size) || 0, (c.p && c.p.face) || 0]).map(x => (+x).toFixed(5)).join();

  /* ---------- the rare genes: two copies each, 0 the usual one, 1 the rare one ---------- */
  /* wb wide band (golden, shaded silver), e amber, dm caramel, ws salmiak, rn roan, ch charcoal. wb, e and ws need two copies to show */
  const XL = C.XL = ['wb', 'e', 'dm', 'ws', 'rn', 'ch'], REC = { wb: 1, e: 1, ws: 1 };
  const XW = { wb: .15, e: .07, dm: .06, ws: .12, rn: .004, ch: .005 }, XB = C.XB = {
    per: { wb: .3 }, exo: { wb: .3 }, bsh: { wb: .22 }, blh: { wb: .28 }, fol: { wb: .18 }, sib: { wb: .3 }, nfc: { wb: .12, e: .24 }, mco: { wb: .08 }, min: { wb: .22 }, bml: { wb: .6 }, ash: { wb: .12 },
    bur: { e: .16 }, ori: { wb: .14, dm: .14 }, aby: { dm: .08 }, som: { dm: .08 }, ben: { wb: .2, ch: .1 }, chi: { ch: .12 }, tgr: { ch: .06 }, mst: {}, oci: { wb: .06 },
    sia: {}, rus: {}, kor: {}, chx: {}, hav: {}, bom: {}, lyk: {}, him: {}, bal: {}, ton: {}, sno: {}, kmn: {}, neb: {}, yrk: {}, srg: {}, sav: {}, gen: {}, cha: {}, mau: {}, pxb: {}, sga: {}, bir: {}, rag: { dm: .1 }, van: { e: .05 },
    eur: { wb: .08, ws: .06 }, tha: {}, arm: {}, wir: { wb: .1 }, dli: {}, kur: { wb: .06 }, mek: {}, kar: { e: .05 }, sok: {}, raa: {}, kan: {}, kja: {}, sup: {}, toy: {}, olh: { wb: .14, dm: .14 }, nev: { wb: .3 }, asn: { wb: .2 }, tif: { wb: .5 }, cps: {}, jav: {}, csp: { wb: .06 }, msk: {}, rwh: {}, fwh: {},
  };
  const odds = (breed, l) => XB[breed] ? XB[breed][l] || 0 : XW[l];
  const xRoll = (breed, r) => XL.map(l => { const f = odds(breed, l); return (r() < f ? '1' : '0') + (r() < f ? '1' : '0'); }).join('');
  /* cats from before the coat book: what they carry without showing it follows from their own numbers */
  C.genes = c => { if (typeof c.xg === 'string' && c.xg.length === XL.length * 2) return c.xg; const r = dice('x' + key(c)), comp = c.comp && Object.keys(c.comp).length ? c.comp : { [c.breed]: 1 }; return XL.map(l => { let f = 0; for (const k in comp) f += comp[k] * odds(k, l); const on = r() < 2 * f; return REC[l] && on ? '01' : '00'; }).join(''); };
  C.dice = (c, s) => dice(s + key(c));
  const has = (s, l) => { const i = XL.indexOf(l) * 2; return +s[i] + +s[i + 1]; };

  /* ---------- the marks ---------- */
  /* pick: mostly one parent's, blend: between the two, luck: nobody's */
  const M = C.M = [['ws', 'pick'], ['wa', 'blend'], ['as', 'luck'], ['fx', 'half'], ['so', 'luck'], ['tt', 'half'], ['sw', 'pick'], ['rw', 'blend'], ['br', 'pick'], ['sz', 'blend'], ['ro', 'pick'], ['dp', 'blend'], ['rf', 'blend'], ['ts', 'half'], ['tb', 'luck'], ['sp', 'luck'], ['ch', 'luck'], ['fv', 'luck'], ['gh', 'blend'], ['zz', 'luck']], IX = Object.fromEntries(M.map(([n], i) => [n, i]));
  const read = c => typeof c.mk === 'string' && /^\d{40}(\d{6})?$/.test(c.mk) ? M.map((_, i) => +c.mk.slice(i * 2, i * 2 + 2) / 99) : null, write = a => a.map(v => String(Math.round(clamp(v) * 99)).padStart(2, '0')).join('');
  /* marks that belong to a breed: bark swirls, broken stripes, copper hair */
  const BM = { sok: { sw: [.84, 1] }, dli: { br: [.62, 1], dp: [.1, .5] }, sup: { rf: [.86, 1], dp: [.3, .8] }, csp: { sz: [.6, 1] }, kan: { sz: [.45, 1] }, kja: { rf: [0, .3], dp: [.5, 1], gh: [0, .5] } };
  C.founder = c => { const r = dice('f' + key(c)), a = M.map(() => r()), bm = BM[c.breed]; if (bm) for (const k in bm) a[IX[k]] = bm[k][0] + (bm[k][1] - bm[k][0]) * a[IX[k]]; c.mk = write(a); c.xg = xRoll(c.breed, r); return c; };
  C.kitten = (c, mom, dad, rec) => {
    const r = dice('k' + key(c)), a = read(mom), b = read(dad), g = (r() + r() + r() + r() - 2) * .5;
    c.mk = write(M.map(([, how], i) => { const x = a && a[i], y = b && b[i], one = r() < .5 ? x ?? y : y ?? x, k = r(), n = (r() + r() + r() - 1.5) * .16, z = r(); if (one == null || how === 'luck') return z; if (how === 'blend') return x == null || y == null || k < .12 ? z : clamp(x + (y - x) * (.5 + g) + n); return k < (how === 'pick' ? .6 : .35) ? clamp(one + n * .3) : z; }));
    const p = C.genes(mom), q = C.genes(dad); c.xg = XL.map((l, i) => p[i * 2 + (r() < .5 ? 0 : 1)] + q[i * 2 + (r() < .5 ? 0 : 1)]).join('');
    if (rec) { const n = xRoll(c.breed, r); c.xg = XL.map((l, i) => odds(c.breed, l) ? c.xg.slice(i * 2, i * 2 + 2) === '00' ? n.slice(i * 2, i * 2 + 2) : c.xg.slice(i * 2, i * 2 + 2) : '00').join(''); }
    return C.patKit ? C.patKit(c, mom, dad, dice('q' + key(c))) : c;
  };
  /* the plain old look: for known faces and for the riddle of the day */
  C.plain = c => { delete c.mk; delete c.xg; delete c._look; return c; };
  C.copy = (to, c) => { delete to.mk; delete to.xg; if (c.mk) to.mk = c.mk; if (c.xg) to.xg = c.xg; delete to.sq; if (c.sq) to.sq = [...c.sq]; return to; };
  /* for links: both strips are plain digits */
  C.ok = (mk, xg) => (mk === undefined || mk === 0 || typeof mk === 'string' && /^\d{40}(\d{6})?$/.test(mk)) && (xg === undefined || xg === 0 || typeof xg === 'string' && /^[01]{12}$/.test(xg));

  /* what the rare genes do to the colours; null without marks */
  C.of = c => { const v = read(c); if (!v) return null; const x = C.genes(c), o = { v, r: dice('m' + c.mk + key(c)) }; for (const [n, i] of Object.entries(IX)) o[n] = v[i]; o.golden = has(x, 'wb') === 2; o.amber = has(x, 'e') === 2; o.caramel = has(x, 'dm') > 0; o.salmiak = has(x, 'ws') === 2; o.roan = has(x, 'rn') > 0; o.char = has(x, 'ch') > 0; o.chimera = o.ch >= .985 && o.sp > .955; return o; };

  /* ---------- the white: from one spot on the chest to nothing but a cap and a tail ---------- */
  const BW = { van: [.9, 1], sno: [.24, .5], rag: [.1, .5], yrk: [.02, .3], aeg: [.3, .98] };
  const S1 = [['lock', .1], ['mitt', .22], ['tuxe', .5], ['bico', .74], ['mask', .95], ['half', 1.01]], S2 = [['caps', .34], ['harl', .68], ['pira', .84], ['vanp', 1.01]];
  C.S1 = S1; C.S2 = S2; const COV = { lock: .03, mitt: .14, tuxe: .3, bico: .42, mask: .5, half: .5, caps: .64, harl: .76, pira: .86, vanp: .93 };
  C.white = (o, two, breed) => {
    const bw = BW[breed], u = bw ? bw[0] + o.ws * (bw[1] - bw[0]) : o.ws, k = (two ? S2 : S1).find(x => u < x[1])[0], a = o.wa, r = o.r, s = (o.as - .5) * 2, j = (x, y) => x + (y - x) * r();
    /* face: height, slope left and right, middle; patches; body: chest, belly line, saddle, front; socks; tail tip */
    const w = { k, cov: COV[k], F: [-9, 2, 2, 0], P: [0, 0, 0, 0], B: [0, -3, 0, 9], S: [0, 0, 0, 0], T: [0, 0] };
    const boots = (lo, hi) => { w.S = [0, 1, 2, 3].map(i => j(lo, hi) * (i > 1 ? 1.25 : 1)); };
    if (k === 'lock') { w.B[0] = .12 + a * .16; }
    if (k === 'mitt') { w.F = [-1.6, 3, 3, 0]; w.P[3] = .3 + a * .25; w.B = [.5 + a * .2, -.98 + a * .2, 0, 9]; boots(.16, .3); }
    if (k === 'tuxe') { w.F = [-.62 + a * .75, j(2.3, 3.6), j(2.3, 3.6), s * .1]; w.P[3] = 1; w.B = [.78 + a * .3, -.86 + a * .5, 0, 9]; boots(.16, .5); }
    if (k === 'bico') { w.F = [.1 + a * .75, j(1.3, 2.2), j(1.3, 2.2), s * .16]; w.P[3] = 1; w.B = [1.05, -.5 + a * .55, 0, j(.21, .34)]; boots(.4, 1.05); }
    if (k === 'mask') { w.F = [.42 + a * .4, 1.05 + r() * .5, 1.05 + r() * .5, s * .08]; w.P[3] = 1; w.B = [1.2, -.1 + a * .4, 0, j(.17, .24)]; boots(.85, 1.2); }
    if (k === 'half') { const m = s < 0 ? [-1.6, 5.5] : [5.5, -1.6]; w.F = [.45 + a * .5, ...m, j(-.05, .05)]; w.P[3] = 1; w.B = [1.1, -.35 + a * .6, 0, j(.18, .32)]; boots(.35, 1.1); }
    if (k === 'caps') { w.F = [.86 + a * .3, 1.0 + r() * .45, 1.0 + r() * .45, s * .12]; w.P[3] = 1; w.B = [2, 3, .62 + r() * .14, j(.05, .17)]; w.S = [2, 2, 2, 2]; }
    if (k === 'harl') { w.F = [1.0 + a * .3, .75 + r() * .6, .75 + r() * .6, s * .25]; w.P[3] = 1; w.B = [2, 3, .38 + r() * .13, .3]; w.S = [2, 2, 2, 2]; if (r() < .3) w.P[s > 0 ? 0 : 1] = .9; }
    if (k === 'pira') { w.F = [2.6, .3, .3, 0]; w.P[3] = 1; w.P[s > 0 ? 0 : 1] = .82 + a * .45; w.B = [2, 3, r() < .6 ? .3 + r() * .08 : 0, .3]; w.S = [2, 2, 2, 2]; if (r() < .35) w.T[1] = 1; }
    if (k === 'vanp') { w.F = [1.2 + a * .25, .95 + r() * .3, .95 + r() * .3, s * .08]; w.P[3] = 1; w.B = [2, 3, r() < .3 ? .28 + r() * .06 : 0, .3]; w.S = [2, 2, 2, 2]; }
    /* one paw that came without a sock, or the only one that got one */
    if (/tuxe|bico|half/.test(k)) { if (o.so < .2) w.S[Math.floor(o.so * 20)] = 0; else if (o.so < .27) w.S = w.S.map((x, i) => i === Math.floor((o.so - .2) / .0176) ? x : 0); }
    if (/tuxe|bico|mask|half|mitt/.test(k) && o.tt > .74) w.T[0] = .1 + (o.tt - .74) * .9;
    /* a drop of colour on the white of the face */
    if (/tuxe|bico|mask|half|caps|harl|vanp/.test(k) && w.F[0] > -.5) { const f = o.fx; w.P[2] = f < .79 ? 0 : f < .9 ? 3 + (f - .79) / .11 * .9 : f < .945 ? 1 : 2; if (w.P[2] >= 3 && s < 0) w.P[2] = -w.P[2]; }
    return w;
  };

  /* ---------- how rare, and what that is worth ---------- */
  /* one cat in ... wears this mark: counted over 240,000 cats from the lane, the market and the nursery. STD: what is ordinary for a breed adds nothing to its price */
  /*odds*/
  C.ODDS = { blac: 2, mack: 3, redd: 8, silv: 8, tuxe: 9, brok: 9, cali: 10, blue: 11, bico: 11, tipt: 11, spot: 12, mask: 12, odds: 17, whit: 18, mitt: 19, torb: 19, harl: 19, caps: 21, choc: 21, oeye: 22, smud: 22, bull: 26, lock: 28, tick: 29, bigs: 29, feve: 31, vanp: 34, ghos: 40, pira: 41, smok: 43, goat: 43, marb: 44, spir: 50, poin: 57, half: 59, dbul: 60, mous: 60, crea: 61, lynx: 63, spli: 64, sepi: 83, tort: 91, gold: 110, cara: 110, lila: 160, char: 180, roan: 200, donu: 230, tpoi: 270, paws: 280, cinn: 330, ambe: 390, clou: 410, shad: 450, mink: 1100, salm: 1300, chim: 1600, fawn: 3000 };
  C.STD = {ash: 'spir marb bull dbul torb', bsh: 'ghos', sia: 'poin choc', bur: 'sepi', aby: 'tick cinn', jbt: 'caps vanp harl pira', rus: 'ghos', van: 'vanp smud oeye', bir: 'mitt poin oeye lynx', fol: 'crea', rag: 'mitt poin caps tpoi lynx smok', mau: 'bigs', mco: 'bull', ben: 'paws char clou donu', sav: 'bigs', kor: 'smok ghos', ang: 'oeye', chx: 'ghos', sga: 'tick sepi', pxb: 'bigs', cha: 'tick', kmn: 'oeye', him: 'poin tort tpoi smok lynx', oci: 'bigs', bml: 'shad tick', ton: 'smok mink', tgr: 'char', lyk: 'smok', chi: 'clou donu paws char', hav: 'choc ghos', yrk: 'ghos mitt choc lila caps lock', sno: 'lynx harl poin', ori: 'choc torb', bal: 'poin', som: 'tick cinn', neb: 'ghos', bom: 'ghos', mst: 'bigs sepi', srg: 'bigs', gen: 'bigs', tha: 'lynx tpoi poin', aeg: 'harl vanp pira', wir: 'bull spir smok', kur: 'torb', mek: 'lynx poin tpoi tort', sok: 'marb', raa: 'ghos lila choc', kan: 'bigs choc', sup: 'choc ghos', toy: 'torb lynx', olh: 'choc torb', nev: 'lynx poin torb tpoi', asn: 'tick smok torb sepi', tif: 'tick torb sepi shad smok', cps: 'lynx torb tpoi', jav: 'torb tpoi lynx', csp: 'bigs', msk: 'mink sepi lynx torb', rwh: 'oeye', fwh: 'oeye'};
  /*/odds*/
  C.cls = m => { const o = C.ODDS[m] || 1; return o < 15 ? 0 : o < 60 ? 1 : o < 250 ? 2 : o < 1000 ? 3 : 4; };
  const OLD = new Set('blac blue choc lila cinn fawn redd crea silv smok whit oeye cali torb tort poin lynx tpoi mink sepi feve'.split(' '));
  C.worth = (c, L, rare) => { if (L.fx || L.pt || !c.mk) return rare; const std = C.STD[c.breed] || ''; let x = 1; for (const m of L.marks) if (!OLD.has(m) && !std.includes(m)) { const o = C.ODDS[m] || 1; if (o > 15) x += .045 * Math.log2(o / 15) ** 1.35; } return rare * Math.min(2.6, x); };
  /* rarest first */
  C.best = c => [...new Set(G.look(c).marks)].sort((a, b) => (C.ODDS[b] || 0) - (C.ODDS[a] || 0));

  /* ---------- a fair share of luck ---------- */
  /* how many kittens of a known recipe are the new breed: the finer the breed, the rarer. Every litter without one helps the next */
  const MIX = { D: .5, C: .42, B: .28, A: .17, S: .1 }, luck = () => { const s = G.S && G.S(); return s ? s.luck || (s.luck = { m: 0, r: {} }) : { m: 0, r: {} }; };
  C.mix = rec => clamp(MIX[G.B[rec].tier] * (1 + .5 * (luck().r[rec] || 0)), 0, .8);
  /* mythic coats: one kitten in three hundred, and after a hundred and fifty without one the odds begin to climb */
  G.MYTHP = 1 / 300; C.myth = () => 1 + Math.max(0, luck().m - 150) / 75;
  /* the glitter seldom jumps over to the kittens: one in thirty from one mythic parent, one in fifteen from two. It used to be every second one, and then half the house glittered. Cats that have it keep it. Its own dice: no other throw changes */
  C.HEIR = [0, 1 / 30, 1 / 15];
  C.spark = (c, mom, dad) => { const l = [mom, dad].map(p => p.g && p.g.X ? p.g.X.filter(x => G.MYTHIC[x]) : []).filter(x => x.length); if (!l.length) { if (c.g.X && c.g.X.some(x => G.MYTHIC[x])) c.g.X = ['x', 'x']; return; } const r = dice('y' + key(c)); c.g.X = r() < C.HEIR[l.length] ? [l[Math.floor(r() * l.length)][0], 'x'] : ['x', 'x']; };
  C.born = kits => { const l = luck(); for (const k of kits) l.m = G.look(k).fx ? 0 : l.m + 1; };
  C.tried = (rec, kits) => { const l = luck(); if (kits.some(k => k.breed === rec)) delete l.r[rec]; else l.r[rec] = (l.r[rec] || 0) + 1; };

  /* ---------- all markings of a cat, as short names ---------- */
  C.marks = (c, L, o, q) => {
    const m = [], add = x => m.push(x), w = q.w, much = L.white > .85, pat = L.pattern && (q.agouti || L.red_ || L.tort) && !q.solid;
    if (L.fx) return m; if (L.pt) return ['p_' + L.pt.id].concat(c.odd ? ['oeye'] : []);
    if (L.white < 2) {
      if (pat && !much && !q.shad && L.point !== 2) { const t = L.pattern; if (t === 1) add(o && o.br > .74 ? 'brok' : 'mack'); if (t === 2) add(!o || o.sw < .42 ? 'bull' : o.sw < .6 ? 'dbul' : o.sw < .82 ? 'spir' : 'marb'); if (t === 3) add(o && o.sz > .68 ? 'bigs' : 'spot'); if (t === 4) add(!o || o.ro < .42 ? 'donu' : o.ro < .76 ? 'paws' : 'clou'); if (t === 5) add('tick'); }
      if (!pat && o && !L.point && !L.smoke && !o.salmiak && !L.scruff && o.gh > .74) add('ghos');
      if (w) { add(w.k); if (w.P[2]) add(Math.abs(w.P[2]) >= 3 ? 'smud' : w.P[2] === 1 ? 'mous' : 'goat'); const n = w.S.filter(x => x > .05).length; if (n === 1 || n === 3) add('odds'); if (w.T[0]) add('tipt'); } else if (L.gloves) add('mitt'); else if (L.white > .85) add('vanp'); else if (L.white > .01 && !q.sal) add('bico');
      if (!q.chim) add(q.sal ? 'salm' : q.amb ? 'ambe' : q.car ? 'cara' : q.gold ? 'gold' : { Black: 'blac', Blue: 'blue', Chocolate: 'choc', Lilac: 'lila', Cinnamon: 'cinn', Fawn: 'fawn', Red: 'redd', Cream: 'crea', 'Blue-cream': 'blue', '': 'blac' }[q.col] || 'blac');
      if (q.shad) add('shad'); else if (L.smoke === 1) add('smok'); else if (L.smoke) add('silv'); if (q.char) add('char'); if (q.roan) add('roan');
      if (q.chim) add('chim'); else if (L.tort) { if (q.split) add('spli'); add(q.agouti && !(L.white > .1) ? 'torb' : L.white > .1 ? 'cali' : 'tort'); }
      if (L.point === 2) add(L.tort ? 'tpoi' : pat ? 'lynx' : 'poin'); else if (L.point > 1.2) add('mink'); else if (L.point) add('sepi');
    } else add('whit');
    if (c.odd) add('oeye'); if (q.fev) add('feve');
    return m;
  };
}
