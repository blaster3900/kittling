/* Every cat's own mind: temperament, tastes, body clock, and what it thinks of the others. */
{
  const { clamp } = G.util, S = () => G.S(), add = (o, k, v) => { o[k] += v; };
  /* what a cat is like never changes, so it is worked out from the cat itself instead of being saved */
  const EFF = { playful: [.1, .02, .15], lazy: [-.05, -.05, 0], cuddly: [.02, -.14, .22], shy: [-.32, .04, -.26], greedy: [.05, .12, -.04], curious: [.22, 0, .06], elegant: [.04, .12, -.08], chatty: [.12, .04, .12], calm: [.05, -.26, .06] };
  G.TASTE = { perch: 'hohe Plätze', ball: 'Spielzeug jagen', scratch: 'ausgiebiges Kratzen', watch: 'Fische beobachten', hide: 'Verstecke', run: 'running', sleep: 'lange Nickerchen', window: 'nach draußen gucken', people: 'deine Nähe', company: 'andere Katzen' };
  G.brain = c => {
    if (c._br) return c._br; const h = i => { const x = Math.sin(c.seed[0] * 12.9898 + c.seed[1] * 4.1414 + i * 78.233) * 43758.5453; return x - Math.floor(x); };
    const b = { bold: .5 + (h(1) - .5) * .7, temper: .36 + (h(2) - .5) * .6, social: .52 + (h(3) - .5) * .7, clock: (h(4) - .5) * 3, taste: {} };
    for (const t of c.traits) { const e = EFF[t] || [0, 0, 0]; add(b, 'bold', e[0]); add(b, 'temper', e[1]); add(b, 'social', e[2]); } for (const k of ['bold', 'temper', 'social']) b[k] = clamp(b[k], .04, .98);
    Object.keys(G.TASTE).forEach((k, i) => { b.taste[k] = .45 + h(10 + i) * 1.2; }); if (c.traits.includes('lazy')) b.taste.sleep += .5; if (c.traits.includes('playful')) b.taste.ball += .4; if (c.traits.includes('curious')) b.taste.window += .3; if (c.traits.includes('shy')) b.taste.hide += .5; if (c.traits.includes('cuddly')) b.taste.people += .5; const hab = G.B[c.breed] && G.B[c.breed].hab; if (hab) for (const k in hab) if (G.TASTE[k]) b.taste[k] += hab[k]; b.taste.company = .3 + b.social * 1.2 + (hab && hab.company || 0);
    const l = Object.entries(b.taste).sort((x, y) => y[1] - x[1]); b.loves = [l[0][0], l[1][0]]; b.hates = l[l.length - 1][0];
    Object.defineProperty(c, '_br', { value: b, enumerable: false, configurable: true }); return b;
  };
  G.temper = c => clamp(G.brain(c).temper - (c.neut ? .22 : 0) + (c.sex === 'm' && !c.neut ? .1 : 0) + (c.happy < 40 ? .15 : 0) + (c.preg ? .12 : 0) + (c.ill ? .1 : 0), 0, 1);
  G.mind = c => { const b = G.brain(c); return [b.bold > .66 ? 'Mutig' : b.bold < .34 ? 'Ängstlich' : 'Gelassen', G.temper(c) > .56 ? 'hitzig' : G.temper(c) < .26 ? 'sanftmütig' : 'ausgeglichen', b.social > .64 ? 'liebt Gesellschaft' : b.social < .36 ? 'ist lieber allein' : 'mag Gesellschaft', b.clock < -.6 ? 'Frühaufsteher' : b.clock > .6 ? 'Nachteule' : 'in der Dämmerung am muntersten']; };
  /* cats nap by day and stir at dawn and dusk; each has its own clock */
  G.pep = (c, h) => { const k = G.brain(c).clock, w = (m, s) => { let d = Math.abs(h - m - k); d = Math.min(d, 24 - d); return Math.exp(-d * d / (2 * s * s)); }; return clamp(.3 + .85 * w(6.5, 1.9) + .95 * w(18.5, 2.2), .25, 1.2); };

  /* ---------- who likes whom, -100 to 100 ---------- */
  const key = (a, b) => a.id < b.id ? a.id + '-' + b.id : b.id + '-' + a.id;
  G.kin = (a, b) => a.mom === b.id || b.mom === a.id || (a.mom && a.mom === b.mom) || a.dad === b.id || b.dad === a.id;
  const fit = (a, b) => { const x = G.brain(a), y = G.brain(b), young = Math.min(G.age(a), G.age(b)) < 6; let v = ((x.social + y.social) / 2 - .5) * 70 - ((G.temper(a) + G.temper(b)) / 2 - .3) * 60 + 8; if (a.sex === b.sex && !young) v -= a.sex === 'm' && !a.neut && !b.neut ? 20 : 6; if (young) v += 20; if (G.kin(a, b)) v += 40; return clamp(v, -70, 85); };
  G.rel = (a, b) => { const r = S().rel, k = key(a, b); if (r[k] === undefined) r[k] = Math.round(G.kin(a, b) ? 62 : clamp(fit(a, b) * .5 - 14, -38, 30)); return r[k]; };
  G.relAdd = (a, b, d) => { const v = G.rel(a, b); S().rel[key(a, b)] = clamp(Math.round((v + d) * 10) / 10, -100, 100); };
  G.relWord = v => v >= 58 ? 'Beste Freunde' : v >= 24 ? 'Freunde' : v > -16 ? 'Mitbewohner' : v > -46 ? 'Angespannt' : 'Rivalen';
  G.friends = c => S().cats.filter(x => x !== c && G.age(x) > 1.5).map(x => [x, G.rel(c, x)]).sort((a, b) => b[1] - a[1]);
  G.on('catgone', c => { const r = S().rel; for (const k in r) if (k.startsWith(c.id + '-') || k.endsWith('-' + c.id)) delete r[k]; });
  /* once a day feelings drift: towards how well the two suit each other, or towards calm while a door is between them */
  G.on('newday', () => { const l = S().cats.filter(c => !c.away && G.age(c) > 1.5), room = l.length <= G.cap() ? 15 : clamp(15 - (l.length / G.cap() - 1) * 60, -12, 15); for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) { const a = l[i], b = l[j], v = G.rel(a, b), apart = G.apart && G.apart(a, b); G.relAdd(a, b, apart ? (v < 0 ? Math.min(7, -v * .3) : -1) : (fit(a, b) + room - v) * .09 + (a.happy + b.happy > 130 ? 1.2 : a.happy + b.happy < 80 ? -2 : 0)); } });
}
