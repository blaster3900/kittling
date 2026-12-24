/* Two riddles about genes. The kitten of the day is the same for everybody, everywhere. Bero's dream is a kitten to breed: a new one each week,
   and it waits until it is born. No graphics in here. */
{
  const { pick, clamp } = G.util, S = () => G.S(), F = () => G.lf(), L = G.life;

  /* ---------- kitten of the day ---------- */
  /* r: the visible form needs the gene from both sides. d: one parent is enough */
  const GE = {
    L: { r: ['l', 'Lh'], v: 'long hair', nv: 'short hair', c: 'long hair', n: 'Long hair' }, D: { r: ['d', 'D'], v: 'grey', c: 'grey' }, C: { r: ['cs', 'C'], v: 'dark face and paws', c: 'a dark face', n: 'A dark face' }, H: { r: ['h', 'H'], v: 'no fur at all', c: 'a coat without fur', n: 'Being without fur' }, A: { r: ['a', 'A'], v: '', c: 'a plain coat', n: 'A coat without stripes' },
    F: { d: ['F', 'f'], v: 'folded ears' }, U: { d: ['U', 'u'], v: 'ears curled back' }, S: { d: ['S', 's'], v: 'white patches' },
  };
  const has = (g, a) => g[0] === a || g[1] === a, both = (g, a) => g[0] === a && g[1] === a, show = (k, g) => GE[k].r ? both(g, GE[k].r[0]) : has(g, GE[k].d[0]);
  const red = c => c.g.O[1] === 'Y' ? (c.g.O[0] === 'O' ? 'o' : 'b') : c.g.O[0] === c.g.O[1] ? (c.g.O[0] === 'O' ? 'o' : 'b') : 't';
  const colour = c => { const d = both(c.g.D, 'd'), r = red(c); return r === 'o' ? (d ? 'cream' : 'ginger') : r === 't' ? `${dark(c, d)} and ${d ? 'cream' : 'ginger'}` : dark(c, d) + (has(c.g.A, 'A') ? ' stripes' : ''); }, dark = (c, d) => d ? 'grey' : has(c.g.A, 'A') ? 'brown' : 'black';
  const words = (c, ac) => { const w = [colour(c)]; for (const k of ac) { if (k === 'D' || k === 'A') continue; const v = show(k, c.g[k]); if (v) w.push(GE[k].v); else if (GE[k].nv) w.push(GE[k].nv); } return w; };
  const carries = (c, ac) => ac.filter(k => GE[k].r && has(c.g[k], GE[k].r[0]) && !show(k, c.g[k])).map(k => GE[k].c);
  /* could these two have this kitten? If not: why */
  const why = (m, d, k, ac) => {
    const r = red(k), boy = k.sex === 'm', mo = m.g.O, dO = d.g.O[0], bl = has(mo, 'o'), or = has(mo, 'O');
    if (boy && r === 'o' && !or) return `A boy has his ginger from his mum, never from his dad. ${m.name} has none.`; if (boy && r === 'b' && !bl) return `A boy has his colour from his mum, and ${m.name} only has ginger to give.`;
    if (!boy && r === 't' && !(or && dO === 'o' || bl && dO === 'O')) return 'Two colours in one girl: ginger from one parent, black or grey from the other.'; if (!boy && r === 'o' && !(or && dO === 'O')) return 'A ginger or cream girl needs ginger from both parents.'; if (!boy && r === 'b' && !(bl && dO === 'o')) return `No ginger at all in this girl. ${dO === 'O' ? d.name : m.name} would have passed some on.`;
    for (const q of ac) {
      if (q === 'A' && r === 'o') continue; const e = GE[q], v = show(q, k.g[q]);
      if (e.r) { const a = has(m.g[q], e.r[0]), b = has(d.g[q], e.r[0]), n = q === 'D' ? (r === 'o' ? 'Cream' : 'Grey') : e.n; if (v && !(a && b)) return `${n} has to come from both sides. ${a ? d.name + ' has' : b ? m.name + ' has' : 'These two have'} none to give.`; if (!v && show(q, m.g[q]) && show(q, d.g[q])) return q === 'A' ? 'Stripes never skip: one of the parents must have them.' : q === 'H' ? 'Two parents without fur only have kittens without fur.' : q === 'D' ? 'Two pale parents only have pale kittens.' : `Two parents with ${e.v} only have kittens with ${e.v}.`; }
      else if (v && !show(q, m.g[q]) && !show(q, d.g[q])) return `${e.v[0].toUpperCase() + e.v.slice(1)} never skip: one of the parents must have them.`;
    }
    return '';
  };
  const base = { B: ['B', 'B'], D: ['D', 'D'], A: ['A', 'A'], T: ['Mc', 'Mc'], C: ['C', 'C'], S: ['s', 's'], W: ['w', 'w'], I: ['i', 'i'], L: ['Lh', 'Lh'], H: ['H', 'H'], F: ['f', 'f'], M: ['m', 'm'], K: ['k', 'k'], R: ['R', 'R'], U: ['u', 'u'], X: ['x', 'x'] };
  const cat = (sex, ac, r, name, pl) => {
    const c = G.founder('dsh', sex, 0, 20), g = structuredClone(base); g.O = sex === 'm' ? [r() < .45 ? 'O' : 'o', 'Y'] : [r() < .4 ? 'O' : 'o', r() < .4 ? 'O' : 'o']; if (r() < .5) g.T = ['mc', 'mc'];
    for (const k of ac) { const e = GE[k], u = r(); g[k] = e.r ? (u < .32 ? [e.r[0], e.r[0]] : u < .7 ? [e.r[1], e.r[0]] : [e.r[1], e.r[1]]) : u < (k === 'S' ? .5 : .34) ? [e.d[0], e.d[1]] : [e.d[1], e.d[1]]; }
    if (!ac.includes('A') && pl) g.A = ['a', 'a']; else if (ac.includes('A') && both(g.A, 'a') && red({ g }) === 'o') g.A = ['A', 'a']; c.g = g; c.name = name; c.odd = false; c.w = 1; c.p.wh = .5 + r() * .2; return G.coats.plain(c);
  };
  const make = d => G.seeded('kitten of the day ' + d, r => {
    const hard = (d + 3) % 7 > 3, names = { f: [...G.NAMES.f], m: [...G.NAMES.m] }, nm = s => names[s].splice(Math.floor(r() * names[s].length), 1)[0]; let last = null;
    for (let t = 0; t < 900; t++) {
      const pl = r() < .6, po = [r() < .24 ? 'H' : 'L', 'D', r() < .5 ? 'C' : 'A', r() < .5 ? 'F' : 'U', 'S'], ac = [0, 1, 2, 3].slice(0, hard ? 4 : 3).map(() => po.splice(Math.floor(r() * po.length), 1)[0]), sx = r() < .5 ? 'f' : 'm', M = [0, 1, 2, 3].map(() => cat('f', ac, r, '', pl)), D = [0, 1, 2, 3].map(() => cat('m', ac, r, '', pl)), m = Math.floor(r() * 4), f = Math.floor(r() * 4);
      const k = G.founder('dsh', sx, 0, 5), g = structuredClone(base), al = (p, q, l) => [p.g[l][r() < .5 ? 0 : 1], q.g[l][r() < .5 ? 0 : 1]]; for (const l in base) g[l] = al(M[m], D[f], l); g.O = sx === 'm' ? [M[m].g.O[r() < .5 ? 0 : 1], 'Y'] : [M[m].g.O[r() < .5 ? 0 : 1], D[f].g.O[0]]; k.g = g; k.odd = false; k.w = 1; k.p.wh = .55; for (const q of ['size', 'face', 'ear', 'eye', 'cob', 'warm', 'stripe']) k.p[q] = ((M[m].p[q] ?? .5) + (D[f].p[q] ?? .5)) / 2; G.coats.plain(k); k.name = 'x';
      const ok = []; for (let a = 0; a < 4; a++) for (let b = 0; b < 4; b++) if (!why(M[a], D[b], k, ac)) ok.push(a * 4 + b); if (ok.length !== 1) continue;
      const spec = ac.filter(q => !(q === 'A' && red(k) === 'o') && show(q, k.g[q])).length + (red(k) === 't' ? 1 : 0), hid = ac.some(q => GE[q].r && show(q, k.g[q]) && !(show(q, M[m].g[q]) && show(q, D[f].g[q]))), sig = l => new Set(l.map(c => words(c, ac).join() + carries(c, ac).join())).size; if (spec < 2 || !hid || sig(M) < 4 || sig(D) < 4) continue;
      last = { d, ac, k, M, D, m, f }; break;
    }
    if (!last) return null; last.k.name = nm(last.k.sex); last.M.forEach(c => { c.name = nm('f'); }); last.D.forEach(c => { c.name = nm('m'); }); last.k.id = `q${d}k`; last.M.forEach((c, i) => { c.id = `q${d}m${i}`; }); last.D.forEach((c, i) => { c.id = `q${d}d${i}`; }); return last;
  });
  let day = null; const st = () => { const f = F(); return f.puz || (f.puz = { d: 0, t: [], ok: 0, n: 0, one: 0, h: [0, 0, 0, 0] }); };
  const P = G.puz = {
    get(d = L.dayNo()) { if (!day || day.d !== d) { let x = make(d); for (let i = 1; !x && i < 5; i++) x = make(d * 1000 + i); day = x; day.d = d; } const c = day.k; c.born = G.bornAt(S().day, 5); return day; },
    st() { const q = st(), d = L.dayNo(); if (q.d !== d) { q.d = d; q.t = []; q.ok = 0; q.x = null; } return q; }, words: c => words(c, P.get().ac), carries: c => carries(c, P.get().ac), make, why, due: () => G.isOpen('puz') && !P.st().ok,
    try(a, b) {
      const p = P.get(), q = P.st(); if (q.ok || q.t.some(t => t[0] === a && t[1] === b)) return null; q.t.push([a, b]); if (a !== p.m || b !== p.f) { G.emit('sound', 'no'); return { ok: false, m: a === p.m, f: b === p.f, why: why(p.M[a], p.D[b], p.k, p.ac) }; }
      const n = q.t.length; q.ok = 1; q.n++; if (n === 1) q.one++; q.h[Math.min(3, n - 1)]++; const paws = [6, 5, 4][n - 1] || 3, g = [['paws', paws]]; G.paws(paws); G.addXp(14 + S().lvl * 3, 'Games'); if (q.n % 7 === 0) { G.paws(10); S().bag.dust = (S().bag.dust || 0) + 1; g.push(['paws', 10], ['dust', 1]); } q.x = g; G.emit('sound', 'win'); G.emit('puzzle', q); return { ok: true, n, g };
    },
    left: () => { const q = P.st(); return 7 - q.n % 7; },
  };

  /* ---------- Bero's dream ---------- */
  const isRed = l => l.red_, plain = l => !l.fx && l.white < 2;
  G.DREAM = {
    col: {
      black: ['black like the inside of a pocket', 'Black', l => plain(l) && !l.point && !l.tort && !isRed(l) && /^(Black|Silver)/.test(l.key) || /^Black/.test(l.key)], grey: ['grey like the smoke over the bakery', 'Grey (blue)', l => plain(l) && !l.point && /^Blue(?!-cream)/.test(l.key)],
      ginger: ['orange like marmalade on a Sunday', 'Ginger (red)', l => plain(l) && !l.point && /^Red/.test(l.key)], cream: ['the colour of milk with a spoon of honey', 'Cream', l => plain(l) && !l.point && /^Cream/.test(l.key)],
      two: ['two colours that could not agree', 'Tortoiseshell or calico', l => plain(l) && !!l.tort], face: ['light, with a dark face, as if it had looked into the stove', 'Siamese points', l => plain(l) && l.point === 2],
    },
    ex: {
      long: ['so fluffy that you cannot find its knees', 'Long hair', l => l.long], short: ['with short hair that dries before you have found the towel', 'Short hair', l => !l.long && !l.bald], socks: ['with white socks, and not all the same length', 'White patches', l => l.white > 0 && l.white < 1], nosocks: ['without one single white hair', 'No white', l => !l.white],
      stripe: ['with stripes like a deckchair', 'Striped', l => l.pattern > 0 && l.pattern < 3 && !l.point], girl: ['and it was a girl', 'A girl', (l, c) => c.sex === 'f'], boy: ['and it was a boy', 'A boy', (l, c) => c.sex === 'm'], coins: ['with eyes like two coins', 'Gold, amber or copper eyes', l => /* i18n:off */ ['Gold', 'Amber', 'Copper'] /* i18n:on */.includes(l.eye)], goose: ['with eyes like gooseberries', 'Green or hazel eyes', l => /* i18n:off */ ['Green', 'Hazel'] /* i18n:on */.includes(l.eye)],
    },
  };
  const COL = /* i18n:off */ ['ginger', 'face', 'grey', 'two', 'black', 'cream'] /* i18n:on */, NO = { face: ['stripe', 'coins', 'goose', 'nosocks'], two: ['boy', 'girl', 'stripe'], ginger: ['stripe'], cream: ['stripe'] }, HAIR = ['long', 'short', 'long'];
  const OPEN1 = ['Last night I dreamed of a kitten. It was', 'I know exactly what my next cat looks like. It is', 'If I could wish for one, it would be', 'There was a kitten in my dream, and it was', 'I drew a kitten today. Joan says that it does not exist. It is'], END1 = ['It looked at me as if it knew me.', 'If you find it, tell it that I said hello.', 'It was asleep in my hat.', 'I did not give it a name. That is for you.', 'Do you think it is somewhere?', 'It purred so loudly that I woke up.'];
  G.dream = w => G.seeded('dream ' + w, r => { const co = COL[((w * 5) % 6 + 6) % 6], no = NO[co] || [], ex = [HAIR[Math.floor(r() * 3)]], rest = ['socks', 'nosocks', 'stripe', 'girl', 'boy', 'coins', 'goose'].filter(k => !no.includes(k)); const two = rest[Math.floor(r() * rest.length)]; if (co === 'black' || co === 'grey') ex.push(two); else if (r() < .55) ex[0] = two; const E = G.DREAM.ex, tx = ex.map(k => E[k][0]), an = ex.findIndex(k => k === 'girl' || k === 'boy'), tail = an >= 0 ? tx.splice(an, 1)[0] : ''; return { w, co, ex, t: `${OPEN1[Math.floor(r() * 5)]} ${[G.DREAM.col[co][0], ...tx, tail].filter(Boolean).join(', ')}. ${END1[Math.floor(r() * 6)]}`, l: [G.DREAM.col[co][1], ...ex.map(k => E[k][1])] }; });
  G.dreamFits = (dr, c) => { const l = G.look(c); return !!G.DREAM.col[dr.co][2](l, c) && dr.ex.every(k => G.DREAM.ex[k][2](l, c)); };
  /* how likely is it with these two? */
  const chc = new Map(); G.dreamOdds = (dr, m, d) => { const key = [dr.w, m.id, d.id].join('|'); if (!chc.has(key)) { if (chc.size > 150) chc.clear(); const id = G.nextId(); let n = 0; for (let i = 0; i < 200; i++) if (G.dreamFits(dr, G.kitten(m, d, S().day))) n++; G.setNextId(id); chc.set(key, n / 200); } return chc.get(key); };
  G.dreamBest = dr => { const l = S().cats.filter(c => !c.away && !c.neut && G.age(c) >= G.BREED_AGE - 1.5), f = l.filter(c => c.sex === 'f' && c.litters < G.MAX_LITTERS).slice(0, 5), m = l.filter(c => c.sex === 'm').slice(0, 5); let b = null; for (const a of f) for (const c of m) { if (G.related(a, c)) continue; const p = G.dreamOdds(dr, a, c); if (p > .015 && (!b || p > b.p)) b = { m: a, d: c, p }; } return b; };
  const rs = () => { const f = F(); return f.rid || (f.rid = { o: [], ok: [], w: 0 }); }; G.dreams = rs;
  L.dreamTick = () => { if (!G.isOpen('rid')) return; const q = rs(), w = L.weekNo ? L.weekNo() : Math.floor((L.dayNo() + 3) / 7); if (q.w >= w) return; q.w = w; if (q.o.length > 2) return; q.o.unshift(w); G.emit('dreamnew', w); };
  G.on('birth', e => { if (!G.isOpen || !G.isOpen('rid')) return; const q = rs(); for (const w of q.o.slice()) { const dr = G.dream(w), c = (e.kits || []).find(k => G.dreamFits(dr, k)); if (!c) continue; q.o = q.o.filter(x => x !== w); q.ok.unshift({ w, n: c.name, d: L.dayNo(), c: { id: 'e' + w, name: c.name, sex: c.sex, breed: c.breed, g: structuredClone(c.g), p: { ...c.p }, seed: [...c.seed], mk: c.mk, xg: c.xg, odd: c.odd, w: 1 } }); q.ok = q.ok.slice(0, 60); const n = q.ok.length, g = [['paws', 15], ['dust', 1]]; G.paws(15); S().bag.dust = (S().bag.dust || 0) + 1; G.addXp(30 + S().lvl * 6, 'Kittens'); if (n % 5 === 0) { S().bag.vitamin = (S().bag.vitamin || 0) + 2; g.push(['vitamin', 2]); } G.emit('dreamok', { w, c, dr, g }); } });
}
