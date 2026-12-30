/* The mop is the best toy in the house. A kitten stalks it, wiggles, leaps on the strands, holds on and is pulled along on its belly, falls off, rolls over and shakes a wet paw.
   Shy ones make themselves tall and hop sideways. It gets boring, too: every game makes the next one on the same day less likely. */
{
  const H = G.house, W = G.world, X = H.api, K9 = G.kits, AG = G.agents, S = () => G.S(), { rnd, clamp, pick } = G.util, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, M = W.mop.M, T = K9.T;
  const { put, face, walk, halt, arc, spin, set, over, start, mew, thud } = K9;
  const PO = G.POSES, FX = G.POSEFX;
  /* flat on the belly, both arms round the strands, the hind legs trailing behind */
  PO.m9drag = { ph: .3, ch: .34, arch: -.04, nk: .26, hp: -.02, a1: .05, b1: .05, a2: .27, b2: .27, a0: .03, b0: -.03, c1: .04, d1: .04, c2: -.2, d2: -.2, c0: .05, d0: -.05, tp: .15, tc: .04, tw: .5, lid: 0, ear: .3, meta: .9 };
  PO.m9roll = { ...PO.kunder };
  PO.m9wet = { ...PO.sit, a1: .16, a2: .2, hp: .35, hy: .25, ear: .3, lid: .15 };
  Object.assign(FX.MO, {
    m9drag: (e, t) => { e.bend = sin(t * 7) * .2; e.c2 = sin(t * 9) * .04; e.d2 = -sin(t * 9) * .04; e.hp = sin(t * 5) * .1; e.roll = sin(t * 6.3) * .1; e.rh = sin(t * 7 + 1) * .08; },
    m9roll: (e, t) => { FX.MO.kunder(e, t); },
    m9wet: (e, t) => { const k = Math.max(0, sin(t * 3.1)); e.a2 = sin(t * 34) * .05 * k; e.a1 = sin(t * 34 + 1) * .03 * k; e.hr = sin(t * 34) * .02 * k; }
  });
  Object.assign(FX.RATE, { m9drag: 13, m9roll: 13, m9wet: 11 }); FX.SEATED.m9wet = 1;

  const busy = () => W.mop.on() && (M.mode === 'mop' || M.mode === 'fly'), size = c => G.bulk(c), say = (g, c, k) => { const s = S(); if ((W.simSpeed || 1) > 1 || s.nm9 > s.day) return; s.nm9 = +(s.day + .7).toFixed(2); G.toast(k === 'ride' ? pick([`${c.name} hält den Wischmopp fest. Das Putzen dauert heute etwas länger.`, `${c.name} fährt auf dem Wischmopp mit. Der Boden dahinter ist trotzdem sauber.`]) : `${c.name} traut dem Wischmopp nicht. Keiner einzigen Franse.`, 'info', c.id); };
  T.mop = {
    begin(g) { g.c = G.cat(g.l[0].id); g.n = 0; g.max = rnd(13, 24); g.idle = 0; g.want = 1 + (rnd() < .65 ? 1 : 0) + (rnd() < .3 ? 1 : 0); if (g.shy) { set(g, 'crab', rnd(3, 5)); g.sd = rnd() < .5 ? 1 : -1; } else set(g, 'stalk', 8); },
    out: (a, w) => w === 'zoom' ? ['idle', .6] : ['groom', rnd(2.5, 4)],
    step(g, dt) {
      const a = g.l[0], c = g.c, k = a.kx9, s = size(c), D = hyp(M.x - a.x, M.z - a.z), P = { x: M.x, z: M.z }, far = .2 + .4 * s, wild = M.sp || 0; k.air = k.pit = k.h = 0; a.y = 0; a.look = [M.x, .1, M.z];
      if (!busy()) { g.idle += dt; if (g.s === 'hold' || g.s === 'drag') set(g, 'off', .1); if (g.idle > 2.2 || !W.mop.on()) return over(g); } else g.idle = wild < .1 ? g.idle + dt * .4 : 0;
      if (g.idle > 3.5 || D > 5 || !['hold', 'drag', 'fall', 'wet'].includes(g.s) && g.t > g.max) return over(g);
      c.n.fun = Math.min(100, c.n.fun + 5 * dt); X.act(c, .012 * dt);
      if (g.s === 'stalk') { const w = 1.05 * s + .3; if (D > w) { a.pose = g.u % 1.7 < 1.2 ? 'sneak' : 'crouch'; if (g.u % 1.7 < 1.2) { if (walk(a, M.x + (a.x - M.x) / D * w * .92, M.z + (a.z - M.z) / D * w * .92, D > 1.6 ? 1.5 : .75, dt, .06) < 0) return over(g); } else { halt(a, dt); face(a, P, dt, 9); } } else { halt(a, dt); set(g, 'wig', rnd(.45, 1)); } if (g.u > g.d) over(g); }
      else if (g.s === 'wig') { halt(a, dt); face(a, P, dt, 10); a.pose = 'kwig'; if (g.u > g.d) { if (D > 1.9 * s + .5) set(g, 'stalk', 6); else { g.f = [a.x, a.z]; g.miss = rnd() < .24; g.to = [M.x + (M.vx || 0) * (g.miss ? 0 : .18), M.z + (M.vz || 0) * (g.miss ? 0 : .18)]; set(g, 'leap', .3 + D * .06); mew(a, 'trill', .4); } } }
      else if (g.s === 'leap') { const u = clamp(g.u / g.d); if (!g.miss) { g.to[0] += (M.x - g.to[0]) * dt * 8; g.to[1] += (M.z - g.to[1]) * dt * 8; } const dx = g.to[0] - g.f[0], dz = g.to[1] - g.f[1], n = hyp(dx, dz) || 1, e = u * Math.max(.1, 1 - far * .8 / n); spin(a, Math.atan2(dx, dz), dt, 12); a.pose = 'kpounce'; put(a, g.f[0] + dx * e, g.f[1] + dz * e); arc(a, u, .12 + .12 * s, n * Math.max(.1, 1 - far * .8 / n)); if (u >= 1) { thud(a, .06); g.n++; g.v = [dx / n * 1.5, dz / n * 1.5]; if (g.miss || D > far * 1.7) set(g, 'skid', .9); else { g.an = Math.atan2(a.x - M.x, a.z - M.z); set(g, 'hold', rnd(2.2, 4.2)); } } }
      else if (g.s === 'skid') { /* the floor is wet: it goes on for a while, sitting down */ const q = Math.exp(-dt * 2.6); g.v[0] *= q; g.v[1] *= q; const x = a.x + g.v[0] * dt, z = a.z + g.v[1] * dt; if (H.free(x, z)) put(a, x, z); a.v = 0; a.pose = 'k2plop'; spin(a, a.yaw + 2.4 * dt * (1 - g.u / g.d) * (a.id % 2 ? 1 : -1), dt, 14); if (g.u > g.d) this.next(g, a, D, s); }
      else if (g.s === 'hold' || g.s === 'drag') {
        /* it is pulled along behind the strands and swings round like a little trailer */
        const back = wild > .3 ? Math.atan2(-(M.vx || 0), -(M.vz || 0)) : g.an, w = Math.atan2(sin(back - g.an), cos(back - g.an)); g.an += clamp(w * 6, -7, 7) * dt * clamp(wild); const x = M.x + sin(g.an) * far, z = M.z + cos(g.an) * far, ok = H.free(x, z) && H.isOpen(x, z) && !H.hit(x, z, .1), d = hyp(x - a.x, z - a.z);
        if (!ok || M.mode === 'fly' || d > .8 || (g.fast = wild > 3.6 ? (g.fast || 0) + dt : 0) > .3) { g.v = [(M.vx || 0) * .5, (M.vz || 0) * .5]; const l = hyp(g.v[0], g.v[1]); if (l > 1.9) { g.v[0] *= 1.9 / l; g.v[1] *= 1.9 / l; } set(g, 'fall', 1.1); return; }
        const q = 1 - Math.exp(-dt * 20); a.x += (x - a.x) * q; a.z += (z - a.z) * q; a.v = 0; spin(a, g.an + PI, dt, 14); if (wild > .45) { g.sl = 0; a.pose = 'm9drag'; if (g.s !== 'drag') { g.s = 'drag'; say(g, c, 'ride'); G.emit('mopride', { c }); } } else if ((g.sl = (g.sl || 0) + dt) > .25) { a.pose = g.u % 2.6 < 1.3 ? 'k2pin' : 'kpat'; g.s = 'hold'; } if (rnd() < dt * .35) mew(a, 'mew', .35);
        if (g.u > g.d + (g.s === 'drag' ? 1.5 : 0)) { if (rnd() < .5) { g.v = [(M.vx || 0) * .4, (M.vz || 0) * .4]; set(g, 'fall', 1.1); } else set(g, 'off', .7); } }
      else if (g.s === 'fall') { const q = Math.exp(-dt * 2.8); g.v[0] *= q; g.v[1] *= q; const x = a.x + g.v[0] * dt, z = a.z + g.v[1] * dt; if (H.free(x, z) && !H.hit(x, z, .1)) { a.x = x; a.z = z; } a.v = 0; a.look = null; a.pose = 'm9roll'; k.fr = 2.6 - 2.6 * clamp((g.u - .75) / .35); k.kick = 1 - g.u; if (g.u > g.d) this.next(g, a, D, s); }
      else if (g.s === 'off') { a.pose = 'low'; halt(a, dt); face(a, P, dt, 6); if (D < far + .5) { const n = D || 1; put(a, a.x + (a.x - M.x) / n * dt * .7, a.z + (a.z - M.z) / n * dt * .7); a.v = .3; } if (g.u > g.d) this.next(g, a, D, s); }
      else if (g.s === 'wet') { halt(a, dt); a.look = null; a.pose = 'm9wet'; if (g.u > g.d) over(g); }
      else if (g.s === 'crab') { /* very tall, very thick tail, and sideways */ const y = Math.atan2(M.x - a.x, M.z - a.z); k.brush += (1 - k.brush) * Math.min(1, dt * 7); k.side = g.sd; a.pose = 'kcrab'; spin(a, y + 1.25 * g.sd, dt, 7); const n = D || 1, v = D < 1.5 ? .85 : D > 2.3 ? -.3 : 0, hop = g.u % .5 < .26 ? 1 : 0; if (v && hop) { const x = a.x + (a.x - M.x) / n * v * dt, z = a.z + (a.z - M.z) / n * v * dt; if (H.free(x, z) && !H.hit(x, z, .1)) put(a, x, z); k.h = .05 * sin(g.u % .5 / .26 * PI); k.air = 0; } if (g.u > .8 && !g.x) { g.x = 1; say(g, c, 'shy'); } if (g.u > g.d) { k.brush = 0; if (rnd() < .4) { g.shy = 0; set(g, 'stalk', 7); } else over(g, 'zoom'); } }
    },
    next(g, a, D, s) { if (g.n < g.want && g.t < g.max && busy()) set(g, rnd() < .5 && D < 1.7 * s + .4 ? 'wig' : 'stalk', rnd(.5, .9) + (g.s === 'stalk' ? 6 : 0)); else set(g, 'wet', rnd(1.6, 2.6)); if (g.s === 'stalk') g.d = 7; }
  };

  /* who starts: only while the mop really moves, one after the other, two at the most, and not for ever */
  const can = c => { const g = G.age(c), a = AG.get(c.id); return a && g >= 1.75 && g < 9 && K9.free(a) && !(a.kc9 > K9.now()) && !c.court && !a.lab && !a.e9 && !a.w9n && c.n.energy > 18 && c.n.food > 22 ? a : null; };
  let wait = 2.5, run = 0; G.on('mopon', () => { wait = rnd(2, 5); run = 0; });
  const tick = dt => {
    if (!W.mop.on() || M.mode !== 'mop' || !(M.sp > .35)) return; if ((wait -= dt) > 0) return; wait = rnd(1.4, 2.6); if (K9.games.filter(g => g.k === 'mop' && !g.end).length > 1) return; const s = S(), R = H.roomAt(M.x, M.z);
    const l = s.cats.map(c => [c, !c.away && can(c)]).filter(([c, a]) => a && hyp(a.x - M.x, a.z - M.z) < 4.2 && H.roomAt(a.x, a.z) === R).sort((p, q) => hyp(p[1].x - M.x, p[1].z - M.z) - hyp(q[1].x - M.x, q[1].z - M.z));
    for (const [c, a] of l) { const d = Math.floor(s.day), n = c.mq9 && c.mq9[0] === d ? c.mq9[1] : 0, g = G.age(c), p = (g < 5 ? .42 : .2) * (c.traits.includes('playful') ? 1.4 : c.traits.includes('lazy') ? .5 : 1) * Math.pow(.55, n); if (rnd() > p) continue; c.mq9 = [d, n + 1]; const b = G.brain(c).bold; start('mop', [a], { shy: !n && rnd() < clamp(.62 - b * .75 + (c.traits.includes('shy') ? .3 : 0), .04, .7) ? 1 : 0 }); wait = rnd(9, 20); if (rnd() < .4) wait = rnd(1, 2.5); return; }
  };
  const w0 = W.update; W.update = function (dt, ...r) { const o = w0.call(this, dt, ...r); if (dt > 0) tick(dt); return o; };
  { const d0 = G.doing; if (d0) G.doing = c => { const a = AG.get(c.id); return a && a.kp9 && a.kp9.k === 'mop' ? 'Spielt mit dem Wischmopp' : d0(c); }; }
  G.mopcat = { can, tick };
}
