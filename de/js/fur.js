/* The coat of every cat: how knotted it is, what makes it worse, what brushing does, and why it all matters. Only the facts are here.
   Loose undercoat tangles where a cat rubs and cannot reach: belly and armpits first, then the back end, the chest, the cheeks. Long coats need the brush every few days, short ones mostly
   look after themselves unless the cat is old, ill or too round. Knots hold loose hair, so a cat nobody brushes also loses more of it. Bald cats have no knots: their skin gets greasy. */
{
  const { rnd, clamp } = G.util, D = G.dirt, S = () => G.S(), r1 = v => Math.round(v * 10) / 10, r2 = v => Math.round(v * 100) / 100;
  /* c.fz: knots from 0 to 100 on head, chest, belly, back end. c.mt: felted lumps [zone, place, how loose]. c.gd: dirt in the coat, or grease on bald skin. c.gl: the shine after a good brushing */
  const F = G.fur = { ST: [18, 44, 72], WORD: ['Seidig', 'Zerzaust', 'Verknotet', 'Verfilzt'], ZONE: ['Kopf', 'Brust', 'Bauch', 'Hinterteil'], ZK: [.78, .96, 1.24, 1.02], AGE: 3 };
  const h01 = (c, i) => { const x = Math.sin(c.seed[0] * 91.7 + c.seed[1] * 37.3 + i * 12.9) * 43758.5; return x - Math.floor(x); };
  F.bald = c => { const L = G.look(c); return L.bald || L.fur <= 0; };
  /* a cat that has just arrived brings the coat its old home left it with */
  F.of = c => { if (c.fz) return c.fz; const L = G.look(c), k = F.bald(c) || G.age(c) < F.AGE ? 0 : clamp((96 - (c.n ? c.n.clean : 90)) * (L.long ? 1.05 : L.curly ? .4 : .55) * (.75 + .5 * h01(c, 1)), 0, 92); c.fz = F.ZK.map((z, i) => r1(clamp(k * z * (.85 + .3 * h01(c, 2 + i)), 0, 100))); if (!c.mt) c.mt = []; lumps(c); return c.fz; };
  F.mean = c => { const z = F.of(c); return (z[0] + z[1] + z[2] + z[3]) / 4; };
  F.k = c => F.mean(c) / 100;
  F.stage = c => { const v = F.mean(c); return (c.mt && c.mt.length) || v >= F.ST[2] ? 3 : v >= F.ST[1] ? 2 : v >= F.ST[0] ? 1 : 0; };
  F.word = c => F.bald(c) ? (c.gd || 0) > 66 ? 'Fettige Haut' : (c.gd || 0) > 30 ? 'Etwas fettig' : 'Saubere, weiche Haut' : F.WORD[F.stage(c)];
  /* knots a day without a brush */
  F.rate = c => {
    if (F.bald(c)) return 0; const L = G.look(c), a = G.age(c), n = S().cats.length; if (a < F.AGE) return 0;
    return (L.curly ? 4 : L.long ? 9.4 + 2.2 * Math.max(0, L.fur - .55) : 3 + 8.5 * L.fur) * (a < 6 ? .4 : a < G.BREED_AGE ? .8 : G.stage(c) === 'senior' ? 1.3 : 1) * (c.w > 1.2 ? 1.28 : 1) * (c.ill ? 1.3 : 1) * (c.happy < 35 ? 1.2 : 1) * (c.n.clean < 30 ? 1.25 : 1) * Math.pow(D.season(), .55) * Math.min(1, Math.pow(9 / Math.max(9, n), .4));
  };
  /* what the cat combs out with its own tongue, as a share of what is there. Round, old and ill cats cannot reach everything */
  F.self = c => { const L = G.look(c); return (L.long ? .03 : L.curly ? .085 : .17) * (G.stage(c) === 'senior' ? .5 : 1) * (c.w > 1.2 ? .55 : 1) * (c.ill ? .5 : 1) * (c.traits.includes('elegant') ? 1.3 : 1) * (c.traits.includes('lazy') ? .7 : 1); };
  function lumps(c) { const z = c.fz, m = c.mt || (c.mt = []); for (let i = 0; i < 4; i++) { const n = m.filter(q => q[0] === i).length, want = z[i] >= 93 ? 2 : z[i] >= F.ST[2] + 3 ? 1 : 0; if (n < want && m.length < 6) m.push([i, r2(h01(c, 20 + i * 3 + n + Math.floor(S().day))), 0]); } }
  F.grow = (c, days) => { const z = F.of(c), r = F.rate(c) * days, s = F.self(c) * days; if (r > 0) { for (let i = 0; i < 4; i++) z[i] = clamp(z[i] + r * F.ZK[i] - z[i] * s, 0, 100); lumps(c); } };

  /* ---------- brushing: with the hair, from head to tail. Each stroke clears one part and a little next to it ---------- */
  F.zone = -1; /* where the brush is right now; -1 is everywhere, as in a grooming arch */
  F.comb = (c, i, k = 1) => {
    const z = F.of(c), n0 = F.mean(c), low = j => c.mt.some(q => q[0] === j) ? 34 : 0, cut = (j, f) => { z[j] = Math.max(Math.min(z[j], low(j)), z[j] - (8 + .17 * z[j]) * f * k); if (z[j] < 1.2) z[j] = 0; }; if (F.bald(c)) return 0;
    if (i < 0) for (let j = 0; j < 4; j++) cut(j, .32); else { cut(i, 1); if (i > 0) cut(i - 1, .24); if (i < 3) cut(i + 1, .42); } const d = n0 - F.mean(c);
    if (d > 0) { const w = F.loose(c, d); c.lh = r2(Math.max(0, (c.lh || 0) - w)); D.wool(w); G.emit('combed', { c, i, d, w }); } return d;
  };
  /* hair that comes out with the knots: it lands in the basket and never on the sofa */
  F.loose = (c, d) => { const L = G.look(c); return d * (L.curly ? .02 : L.long ? .062 : .03 + .03 * L.fur) * D.season(); };
  { const o = G.brush; G.brush = (c, k = 1) => { const st = S(), was = F.of(c).slice(), hard = Math.max(...was), d = F.comb(c, F.zone, k); if (d > 0) { c.bz = Math.max(c.bz || 0, hard); } o(c, k); if (F.mean(c) < 3 && !c.mt.length && (c.bz || 0) > 12) F.silky(c); return d; }; }
  /* one felted lump, worked loose stroke by stroke */
  F.pull = (c, m, k = 1) => { m[2] = r2(m[2] + k); if (m[2] < 3) return false; c.mt.splice(c.mt.indexOf(m), 1); D.wool(1.6); const st = S().stats; st.lumps = (st.lumps || 0) + 1; c.happy = Math.min(100, c.happy + 2); G.emit('lump', { c, m }); return true; };
  /* the whole coat lies smooth again */
  F.silky = c => { const b = c.bz || 0, st = S(); c.bz = 0; for (let i = 0; i < 4; i++) c.fz[i] = 0; st.stats.silky = (st.stats.silky || 0) + 1; F.shine(c, fresh(c) ? 1 : .55); G.addXp(Math.round(clamp(2 + b * .16, 3, 18) * (1 + .04 * (st.lvl - 1))), 'Care', c); c.happy = Math.min(100, c.happy + 2 + b * .05); if (G.befriend && b > 40) G.befriend(c, .5); G.ev('silky'); G.emit('silky', { c, b, wash: fresh(c) }); };

  /* ---------- shine: brushed is good, washed and then brushed is best. It fades in three or four days ---------- */
  F.shine = (c, v) => { c.gl = [r2(S().day), r2(clamp(Math.max(F.gloss(c), v)))]; };
  F.gloss = c => c.gl ? clamp(c.gl[1] - (S().day - c.gl[0]) * .28) * clamp(1.25 - F.k(c) * 2.5) : 0;
  const fresh = c => c.bt !== undefined && S().day - c.bt < 1.5; F.fresh = fresh;

  /* ---------- everything that hangs on it ---------- */
  /* knots hold loose hair: silky cats lose less than before, matted ones nearly twice as much. A bath washes most of the loose hair down the drain */
  F.shed = c => (.8 + 1.02 * Math.pow(F.k(c), 1.1)) * (fresh(c) ? .55 : 1);
  { const o = D.shed; D.shed = c => o(c) * F.shed(c); }
  F.dirty = c => clamp(((c.gd || 0) - 25) / 75);
  { const o = G.condition; G.condition = c => o(c) * (1 - .12 * clamp((F.k(c) - .2) / .8) - .08 * F.dirty(c) + .05 * F.gloss(c)); }
  { const o = G.showScore; G.showScore = c => { const s = o(c); s.Grooming = s.Grooming * (1 - .5 * clamp((F.k(c) - .1) / .9)) * (1 - .4 * F.dirty(c)) + 2.5 * F.gloss(c); return s; }; }
  /* knots pull at the skin: a tangled cat is a little grumpy, a matted one feels it all day */
  F.itch = c => 9 * clamp((F.k(c) - .4) / .6) + 4 * F.dirty(c);
  F.sore = c => 7 * clamp((F.k(c) - .7) / .3);
  /* the hair has to go somewhere: whoever licks out knots coughs up more hairballs */
  F.ball = c => .55 + 1.5 * F.k(c);

  /* ---------- dirt that a tongue cannot deal with ---------- */
  F.soil = (c, v) => { const g0 = c.gd || 0; c.gd = r1(clamp(g0 + v, 0, 100)); c.n.clean = Math.min(c.n.clean, 100 - c.gd * .75); if (c.gd > 45 && g0 <= 45) G.emit('soiled', c); };
  /* bald cats have no fur that soaks up the oil of the skin */
  F.tick = (c, days) => { const g = c.gd || 0; if (F.bald(c)) { if (G.age(c) > F.AGE) c.gd = clamp(g + 11 * days, 0, 100); } else if (g > 0) c.gd = Math.max(0, g - (5 + 40 * F.self(c)) * days); if (g > 25) c.n.clean = Math.min(c.n.clean, 100 - g * .75); };
  F.need = c => { const k = F.mean(c) + (c.mt ? c.mt.length * 6 : 0); return k; };
  F.worst = not => { let b = null, bk = F.ST[1]; for (const c of S().cats) { if (c.away || c.id === not || G.age(c) < F.AGE || F.bald(c)) continue; const k = F.need(c); if (k > bk) { bk = k; b = c; } } return b; };

  /* ---------- every half second, only while somebody is at home ---------- */
  let t = 0; { const o = G.stepYard; G.stepYard = dt => { o(dt); if ((t += dt) < .5) return; const st = S(), d = t / G.DAY; t = 0; if (!st || !st.started) return;
    for (const c of st.cats) { if (c.away) continue; const s0 = F.stage(c), g0 = c.gd || 0, a = G.agents.get(c.id); F.grow(c, d); F.tick(c, d);
      if (a && a.st === 'do') { if (a.k === 'roll' && G.house.out(a.x, a.z) && !F.bald(c)) { /* nothing better than a roll in the garden */ const w = D.wet(); F.soil(c, d * G.DAY * (4 + 7 * w) * Math.max(0, 1 - (c.gd || 0) / 75)); G.emit('dustroll', { a, w }); } if (a.k === 'rub' && a.it) { const p = Math.max(1, G.I[a.it.id].pow || 1), q = d * G.DAY * (.9 + 1.1 * p); for (let i = 0; i < 4; i++) { const f = c.mt.some(m => m[0] === i) ? .35 : 1; c.fz[i] = Math.max(0, c.fz[i] - q * f); } if (p >= 2 && c.mt.length && G.rnd() < .05 * p) F.pull(c, c.mt[0], 1); } else if (a.k === 'licked') { c.fz[0] = Math.max(0, c.fz[0] - 1.3 * d * G.DAY); } }
      const s1 = F.stage(c); if (s1 > s0 && s1 > 1) G.emit('knots', { c, s: s1 }); if (F.bald(c) && g0 <= 66 && c.gd > 66) G.emit('soiled', c); } }; }
}
