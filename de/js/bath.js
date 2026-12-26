/* Water and cats. How much a cat trusts the bath comes from its breed, its character and above all from its first weeks: a kitten that was bathed gently has no problem with it later.
   Whoever never saw a tub as a kitten hears the tap and is gone. Only the facts are here; the tub, the foam and the chase are in bathview.js. */
{
  const { clamp } = G.util, S = () => G.S(), F = G.fur, r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
  /* c.wtr: trust in water 0..100, c.wo: bathed as a kitten by somebody else, c.bn: baths, c.bt: day of the last bath, c.bk: baths as a kitten, c.be: how often it got away */
  const B = G.bath = { AGE: 3, LV: [22, 45, 70], WORD: ['Hasst Wasser', 'Misstraut Wasser', 'Hat nichts gegen Wasser', 'Liebt Wasser'],
    /* breeds that are known to like water; the fur of a Turkish Van even repels it */
    BREED: { van: 78, ben: 57, sav: 57, mco: 54, ang: 48, nfc: 45, sib: 43, sph: 42, aby: 40, tgr: 40, mnx: 36, jbt: 36, ash: 31, ori: 28 }, BASE: 12, CALM: 82 };
  const h01 = (c, i) => { const x = Math.sin(c.seed[0] * 71.3 + c.seed[1] * 53.9 + i * 17.7) * 43758.5; return x - Math.floor(x); };
  const kindOf = c => { if (B.BREED[c.breed]) return B.BREED[c.breed]; if (c.breed !== 'mix') return B.BASE; const p = [c.mom, c.dad].map(i => i && G.cat(i)).filter(Boolean).map(k => B.BREED[k.breed] || B.BASE); return p.length ? p.reduce((a, b) => a + b, 0) / p.length : B.BASE; };
  /* what a cat brings along */
  B.base = c => { const t = c.traits, has = k => t.includes(k) ? 1 : 0, bred = c.mom && G.cat(c.mom); if (c.wo === undefined) c.wo = !bred && G.age(c) > 9 && h01(c, 1) < .24 ? 1 : 0; return clamp(kindOf(c) + 9 * has('curious') + 6 * has('playful') + 5 * has('calm') + 3 * has('greedy') - 12 * has('shy') - 6 * has('elegant') + (h01(c, 2) - .5) * 18 + (c.wo ? 42 : 0) + (bred && (bred.wtr || 0) > 60 ? 6 : 0), 1, 96); };
  B.trust = c => { if (c.wtr === undefined) c.wtr = r1(B.base(c)); return c.wtr; };
  /* very small kittens do not know yet that a cat is supposed to be afraid of water */
  B.eff = c => { const a = G.age(c), t = B.trust(c); return a < 6 ? Math.max(t, 52) : a < 9 ? Math.max(t, 34) : t; };
  B.level = v => v >= B.LV[2] ? 3 : v >= B.LV[1] ? 2 : v >= B.LV[0] ? 1 : 0;
  B.mood = c => B.level(B.eff(c)); B.word = c => B.WORD[B.level(B.trust(c))]; B.known = c => (c.bn || 0) > 0 || !!c.wk; B.breedy = c => (B.BREED[c.breed] || 0) >= 45;
  B.kit = c => G.age(c) < 9;
  B.can = c => { const a = G.agents && G.agents.get(c.id); return c.away ? G.awayText(c) : G.age(c) < B.AGE ? `Noch zu klein für ein Bad. In ${G.until(c, B.AGE)}` : c.pen ? 'Noch im Laufstall' : c.preg && c.preg.due - S().day < 1.2 ? 'Zu kurz vor der Geburt' : c.court ? 'Beim Date' : c.ill && c.ill.id !== 'tick' ? 'Fühlt sich nicht gut' : S().cats.some(k => k.mom === c.id && G.age(k) < 1.5) ? 'Säugt Neugeborene' : a && (['held', 'fall', 'boxed', 'date', 'scene'].includes(a.st) || a.row || a.by || a.load || a.lab) ? 'Gerade beschäftigt' : ''; };
  /* fear a second. A cat that loves water has next to none; the others need a quick hand, a pause or a treat */
  B.nerve = e => .1 + 4.2 * Math.pow(1 - e / 100, 1.55);
  B.start = e => e >= 70 ? 0 : e >= 45 ? 8 : e >= 22 ? 20 : 36;

  /* ---------- what a cat takes away from it ---------- */
  B.step = c => { const a = G.age(c); return a < 6 ? 30 : a < 9 ? 21 : a < 13 ? 12 : G.stage(c) === 'senior' ? 4 : 6.5; };
  B.learn = (c, k) => { const w0 = B.trust(c); c.wtr = r1(clamp(w0 + B.step(c) * k * (w0 > 70 ? .5 : 1), 0, 100)); return c.wtr - w0; };
  /* o: esc = how often it got away, peak = the worst fear, treats */
  B.done = (c, o) => {
    const st = S(), b0 = c.bt, again = b0 !== undefined && st.day - b0 < 1, w0 = B.trust(c), calm = !o.esc && o.peak < B.CALM, kit = B.kit(c), need = (c.gd || 0) > 25 || c.n.clean < 40; let k = (calm ? 1 : .5) * (again ? .2 : 1) + (o.treats && !kit ? .3 : 0) * (again ? .3 : 1); const d = B.learn(c, k), t = B.level(w0), u = B.level(c.wtr);
    c.n.clean = 100; c.gd = 0; c.bt = r2(st.day); c.bn = (c.bn || 0) + 1; if (kit) c.bk = (c.bk || 0) + 1; c.be = (c.be || 0) + o.esc; c.lh = r2((c.lh || 0) * .3); const a = G.agents.get(c.id); if (a) a.mud = 0;
    /* water pulls knots tight: whoever brushes first has less work afterwards */
    const kn = F.mean(c); if (kn > F.ST[1]) for (let i = 0; i < 4; i++) c.fz[i] = clamp(c.fz[i] + 5, 0, 100); F.shine(c, F.bald(c) ? .85 : kn < 8 ? .8 : .45);
    c.happy = clamp(c.happy + (c.wtr >= 45 ? 6 : calm ? 2 : -3), 0, 100); if (G.befriend && calm && !again) G.befriend(c, .4);
    const xp = again ? 2 : Math.round((need ? 15 : 10) * (1 + .05 * (st.lvl - 1))); G.addXp(xp, 'Care', c); const q = st.stats; q.baths = (q.baths || 0) + 1; if (kit && !again) q.kitbath = (q.kitbath || 0) + 1;
    const won = t < 2 && u >= 2 && !kit && !c.wo; if (won) { q.brave = (q.brave || 0) + 1; if (G.log) G.log(c, 'Keine Angst mehr vor Wasser'); } else if (c.bn === 1 && G.log) G.log(c, kit ? 'Erstes Bad als Kätzchen' : 'Erstes Bad'); G.ev('bath'); if (kit) G.ev('kitbath');
    const r = { c, w0, w1: c.wtr, d, calm, kit, again, won, up: u > t, esc: o.esc, xp, knots: kn > F.ST[1] }; G.emit('bathed', r); return r;
  };
  /* kittens that watch a calm bath learn that nothing bad happens */
  B.watch = c => { if (G.age(c) < 2 || G.age(c) > 10) return 0; if (c.wd === Math.floor(S().day)) return 0; c.wd = Math.floor(S().day); const w0 = B.trust(c); c.wtr = r1(clamp(w0 + 6, 0, 100)); return c.wtr - w0; };
  /* who would be glad of one: real dirt first, then greasy skin, then whoever is simply not clean, then kittens that can learn it now */
  B.wish = c => { if (B.can(c) || F.fresh(c)) return 0; const g = c.gd || 0; return (g > 40 ? 60 + g * .4 : 0) + Math.max(0, 55 - c.n.clean) + (G.age(c) < 9 && (c.bk || 0) < 3 ? 26 : 0); };
  B.list = () => S().cats.map(c => [c, B.wish(c)]).filter(q => q[1] > 0).sort((a, b) => b[1] - a[1]).map(q => q[0]);
}
