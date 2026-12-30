/* The hunt in the living room: a cat sees something, freezes, creeps up belly low, goes down in front with its behind in the air, the tail first slow and then wild, wiggles, and jumps.
   What it hunts: a toy, a friend, a tail, a passer-by from behind the sofa, or nothing at all. Sometimes it misses, and that was the plan.
   Big ones do it now and then, young ones all the time, the smallest fall over. Runs on the board of js/kits.js; nothing here is saved. */
{
  const A = G.agents, H = G.house, X = H.api, W = G.world, K9 = G.kits, { rnd, clamp, pick } = G.util, hyp = Math.hypot, PI = Math.PI, sin = Math.sin, cos = Math.cos, S = () => G.S(), v1 = new THREE.Vector3(), B9 = G.BONE;
  const { put, face, walk, halt, arc, spin, set, over, start, take, T } = K9, smooth = x => x * x * (3 - 2 * x), sm = (x, a, b) => smooth(clamp((x - a) / (b - a))), dst = (a, b) => hyp(a.x - b.x, a.z - b.z), bulk = c => G.bulk(c);

  /* ---------- poses ---------- */
  const PO = G.POSES, FX = G.POSEFX, LOW = { ph: .68, ch: .47, arch: .02, nk: .72, hp: -.1, a2: .09, b2: .09, tp: -.06, tc: .03, tw: .03, lid: 0 };
  Object.assign(PO, {
    /* what was that? */
    skspot: { ph: .97, ch: .96, nk: -.12, hp: .02, tp: .08, tc: .06, tw: .02, lid: 0, a2: .02 },
    /* belly close to the floor, head in one line with the back, tail long behind */
    skcreep: LOW,
    /* in the middle of a step, one paw in the air: nobody here */
    skhold: { ...LOW, a1: .12, a2: .13, ch: .51 },
    /* down in front, up behind */
    skaim: { ph: .93, ch: .33, arch: -.07, nk: .78, hp: -.12, a2: .21, b2: .21, a0: -.015, b0: .015, c2: .03, d2: .03, tp: .2, tc: .05, tw: .03, lid: 0, ear: .06 },
    skfly: { ph: 1.02, ch: 1.12, arch: .06, fs: .85, hs: 1, a1: .2, b1: .17, a2: .28, b2: .24, c2: -.2, d2: -.17, c1: .07, d1: .05, nk: .12, hp: .1, tp: .55, tc: .04, tw: .05, lid: 0, ear: .2, mouth: .15 },
    /* got it: both paws on top, the behind still up */
    skpin: { ph: .96, ch: .47, arch: -.03, nk: .62, hp: .45, a2: .2, b2: .2, a0: -.03, b0: .03, c2: .02, d2: .02, tp: .7, tc: .1, tw: .1, lid: 0, ear: .1 },
    skbite: { ph: .92, ch: .5, arch: .04, nk: .8, hp: .75, a2: .19, b2: .19, a0: -.03, b0: .03, tp: .5, tc: .1, tw: .1, lid: .1, ear: .3, mouth: .5 },
    /* and where is it now? one paw up, a look below it */
    skpeek: { ph: .9, ch: .5, arch: .02, nk: .72, hp: .75, a1: .15, a2: .24, b2: .12, tp: .35, tc: .08, tw: .08, lid: 0, ear: .05 },
  });
  const beat = u => u < 1.6 ? 9 * u + 4.4 * u * u : 25.66 + 23 * (u - 1.6);
  Object.assign(FX.MO, {
    skspot: (e, t) => { e.tt = .5; },
    skcreep: (e, t) => { e.tt = .9; e.hp = sin(t * 1.3) * .02; },
    skhold: (e, t) => { e.tt = 1; e.a1 = sin(t * 2.3) * .012; },
    /* w: how close to the jump (0 to 1), g: how much this one wiggles. Without a game (mice, the feather) the time in the pose has to do */
    skaim: (e, t, u) => { const k = K9.cur, w = k && k.w !== undefined ? k.w : clamp(u / .8), g = k && k.wg !== undefined ? k.wg : .8, hush = 1 - sm(w, .88, .97), m = g * sm(u, .12, .75) * (.5 + .5 * sm(w, .1, .8)) * hush, f = beat(u); e.rh = sin(f) * .17 * m; e.bend = sin(f) * .15 * m; e.c1 = Math.max(0, sin(f)) * .03 * m; e.d1 = Math.max(0, -sin(f)) * .03 * m; e.ph = sin(f * 2) * .012 * m - .07 * (1 - hush); e.ch = -.03 * (1 - hush); e.tw = .1 + .52 * sm(w, .3, .75); e.tt = .7 * (1 - sm(w, .3, .7)); e.hp = sin(t * 1.7) * .015; },
    skpin: (e, t) => { const k = Math.max(0, sin(t * 5.5)); e.hp = k * .12; e.nk = k * .06; e.a2 = sin(t * 7) * .015; e.b2 = -sin(t * 7) * .015; e.tw = .35; },
    skbite: (e, t) => { const w = sm(sin(t * 1.9), -.2, .4); e.hy = sin(t * 21) * .38 * w; e.hr = sin(t * 21 + 1) * .2 * w; e.mouth = sin(t * 8) * .2; e.tw = .4; },
    skpeek: (e, t, u) => { e.hy = sin(u * 3.4) * .35; e.hr = sin(u * 3.4 + .7) * .3; e.a1 = sin(u * 3.4) * .04; e.nk = sin(u * 1.9) * .08; e.tt = .8; },
  });
  Object.assign(FX.RATE, { skspot: 13, skcreep: 8, skhold: 10, skaim: 9, skfly: 24, skpin: 20, skbite: 14, skpeek: 10 }); FX.AIR.skfly = 1; for (const k of ['skspot', 'skcreep', 'skhold', 'skaim', 'skfly', 'skpin', 'skpeek', 'kwig', 'kpounce']) FX.WIDE[k] = 1;

  /* ---------- what there is to hunt ---------- */
  const near = a => hyp(a.x - W.cam.x, a.z - W.cam.z) < 5.5, room = (a, b) => H.roomAt(a.x, a.z) === H.roomAt(b.x, b.z), hash = c => { const v = sin(c.id * 12.9898) * 43758.5453; return v - Math.floor(v); }, LIES = { loaf: 1, lounge: 1, groom: 1, idle: 1, sleep: 1, doze: 1 };
  const taken = (k, v) => K9.games.some(g => g.tg && g.tg[k] === v);
  const tip = m => { const e = W.models.get(m.id), s = bulk(G.cat(m.id)); if (e && e.m.bones && e.m.o.visible) { e.m.bones[B9.tail + 4].getWorldPosition(v1); if (hyp(v1.x - m.x, v1.z - m.z) < 1.2 * s) return v1; } return v1.set(m.x - sin(m.yaw) * .55 * s, 0, m.z - cos(m.yaw) * .55 * s); };
  const at = g => { const q = g.tg; if (q.it) return { x: q.it.x, z: q.it.z, h: .06 }; if (q.k === 'tail') { const p = tip(q.m); return { x: p.x, z: p.z, h: .08 }; } if (q.m) return { x: q.m.x, z: q.m.z, h: .22 * bulk(G.cat(q.m.id)) }; return { x: q.x, z: q.z, h: .03 }; };
  const okay = q => !q.m ? !q.it || S().items.includes(q.it) : A.get(q.m.id) === q.m && !q.m.by && q.m.y < .06 && !G.cat(q.m.id).away;
  const kind = c => !c.ill && !c.preg && !c.court && !c.away && !(c.w > 1.5), sees = (a, p) => !H.sees || H.sees(a.x, a.z, [p.x, p.z]);
  const FIND = {
    toy: (c, a) => { const l = S().items.filter(i => { const I = G.I[i.id]; return I.use === 'play' && I.move && !I.roam && dst(i, a) < 5 && dst(i, a) > .5 && room(i, a) && H.zone(i.x, i.z) === H.zone(a.x, a.z) && !taken('it', i) && !(i.y > .1); }).filter(i => ![...A.values()].some(b => b !== a && b.it === i)); return l.length ? { k: 'toy', it: pick(l) } : null; },
    tail: (c, a) => { const l = S().cats.filter(d => { if (d === c || !kind(d) || G.age(d) < 3) return false; const m = A.get(d.id); return m && m.st === 'do' && LIES[m.k] && m.k !== 'sleep' && m.y < .05 && dst(m, a) < 3.6 && dst(m, a) > .7 && room(m, a) && !K9.busy(m) && !taken('m', m) && (d.id === c.mom || G.rel(c, d) > 24); }); return l.length ? { k: 'tail', m: A.get(pick(l).id) } : null; },
    friend: (c, a) => { const l = S().cats.filter(d => { if (d === c || !kind(d) || G.age(d) < 3 || G.stage(d) === 'senior') return false; const m = A.get(d.id); return m && K9.free(m) && m.st === 'do' && LIES[m.k] && m.k !== 'sleep' && dst(m, a) < 4.5 && dst(m, a) > 1 && room(m, a) && !taken('m', m) && G.rel(c, d) > 26; }); return l.length ? { k: 'friend', m: A.get(pick(l).id) } : null; },
    spot: (c, a) => { const r = 1.2 + 1.3 * bulk(c); for (let i = 0; i < 12; i++) { const y = a.yaw + rnd(-1.1, 1.1), d = r * rnd(.75, 1.25), p = { x: a.x + sin(y) * d, z: a.z + cos(y) * d }; if (H.isOpen(p.x, p.z) && H.free(p.x, p.z) && room(p, a) && !H.hit(p.x, p.z, .22 * bulk(c)) && sees(a, p)) return { k: 'spot', ...p }; } return null; },
  };
  const bat = (it, an, sp) => { G.rt.ball.set(it.uid, { it, vx: sin(an) * sp, vz: cos(an) * sp }); G.emit('bat', { x: it.x, z: it.z }); };
  const still = it => { G.rt.ball.delete(it.uid); };
  const run9 = (a, b) => { let best = null, bv = -9; for (let i = 0; i < 14; i++) { const an = rnd(6.28), r = rnd(1.4, 3.2), p = { x: a.x + sin(an) * r, z: a.z + cos(an) * r }; if (!H.isOpen(p.x, p.z) || !H.free(p.x, p.z) || !room(p, a) || H.hit(p.x, p.z, .16)) continue; const v = dst(p, b) - dst(p, a) * .3 + rnd(.6); if (v > bv) { bv = v; best = p; } } return best; };

  /* ---------- the hunt ---------- */
  const P = T.prowl = {
    begin(g) {
      const a = g.l[0], c = G.cat(a.id), k = a.kx9, st = K9.stage(c), lazy = c.traits.includes('lazy') ? .5 : 1; g.c = c; g.st = st; g.n = 0; g.m = g.tg.k === 'toy' ? 2 + (G.rnd() * 3 | 0) : g.tg.k === 'spot' ? 1 + (G.rnd() * 2.4 | 0) : g.tg.k === 'tail' ? 1 + (G.rnd() * 2 | 0) : 1;
      /* some do a whole dance before they jump, some only move the tail */
      k.wg = st < 5 ? .65 + .35 * hash(c) : (.2 + .8 * hash(c)) * (G.stage(c) === 'senior' ? .5 : 1) * lazy; k.w = 0; g.sly = g.tg.m && G.rnd() < .45 ? rnd(.8, 2.2) : 99; set(g, g.quick ? 'aim' : 'spot', g.quick ? rnd(1, 1.7) : rnd(.55, 1)); if (g.quick) g.w = 1;
    },
    out(a, why) { return why === 'nap' ? ['loaf', rnd(6, 12)] : why === 'wash' ? ['groom', rnd(2, 4)] : pick([['idle', rnd(1.4, 3)], ['groom', rnd(2, 4)], ['stretch', 4.2], ['loaf', rnd(4, 9)]]); },
    miss: (g, c) => G.rnd() < (g.st < 2 ? .6 : g.st < 4 ? .34 : g.st < 5 ? .22 : .1) + Math.max(0, c.w - 1.15) * .5 + (G.look(c).munch ? .08 : 0) + (g.tg.k === 'spot' ? -.2 : 0),
    step(g, dt) {
      const a = g.l[0], c = g.c, k = a.kx9, s = bulk(c), q = g.tg; if (g.l.length < 2 && !okay(q)) return over(g); const p = at(g), D = dst(a, p), far = 1.2 * s + .14; k.h = k.pit = k.air = 0; k.kick = 0; k.brush = Math.max(0, (k.brush || 0) - dt * 2); X.up(c.n, 'fun', 4 * dt); if (!['wash', 'kick', 'boo', 'tag', 'eye'].includes(g.s)) a.look = [p.x, p.h, p.z]; P[g.s](g, dt, a, c, k, s, p, D, far);
    },
    /* it has seen something */
    spot(g, dt, a, c, k, s, p) { halt(a, dt); a.pose = 'skspot'; if (g.u > .15) face(a, p, dt, 7); if (g.u > g.d) set(g, 'creep', 9); },
    /* a few steps, stop, a few steps. When the other one looks up: I was just washing my paw */
    creep(g, dt, a, c, k, s, p, D, far) {
      const m = g.tg.m; if (m && g.u > g.sly && D > far) { g.sly = 99; g.back = g.u; m.look = a.id; set(g, 'sly', rnd(1.3, 2)); return; }
      const beat9 = g.st < 4 ? 1.25 : 1.9, f = (g.t % beat9) / beat9, go = f < .64; if (D <= far) { halt(a, dt); k.w = 0; return set(g, 'aim', P.wait(g)); } if (go) { const n = D || 1; if (walk(a, p.x + (a.x - p.x) / n * far * .92, p.z + (a.z - p.z) / n * far * .92, (g.st < 4 ? .72 : .5) + (D > 2.6 * s + .5 ? .3 : 0), dt, .05) < 0) return over(g); a.pose = 'skcreep'; } else { halt(a, dt); a.pose = 'skhold'; } if (g.u > g.d) over(g);
    },
    wait: g => (g.st < 4 ? rnd(1, 2.1) : rnd(1, 2)) * (g.n ? .6 : 1),
    sly(g, dt, a, c, k, s, p) { halt(a, dt); const m = g.tg.m; if (g.u < .3) a.pose = 'skhold'; else { a.pose = g.st % 2 ? 'groom' : 'sit'; a.look = g.u % 1.2 < .9 ? null : m.id; } if (g.u > g.d) { if (m.look === a.id) m.look = null; set(g, 'creep', 7); } },
    /* down in front. The tail begins slowly, the behind follows, both get faster, then for a moment everything is still */
    aim(g, dt, a, c, k, s, p, D, far) { halt(a, dt); face(a, p, dt, 8); a.pose = 'skaim'; k.w = clamp(g.u / g.d); if (D > far * 1.7 + .2) { k.w = 0; return set(g, g.tg.it ? 'dash' : 'creep', 5); } if (g.u > g.d) P.jump(g, a, c, s, p, D); },
    jump(g, a, c, s, p, D) { g.f = [a.x, a.z]; g.bad = P.miss(g, c); const w = Math.atan2(p.x - a.x, p.z - a.z), r = D - (g.tg.k === 'friend' ? .62 : g.tg.k === 'toy' ? .42 : .27) * s + (g.bad ? .2 * s : 0), sd = g.tg.m ? (cos(w) * (g.tg.m.x - p.x) - sin(w) * (g.tg.m.z - p.z) > 0 ? -1 : 1) : G.rnd() < .5 ? -1 : 1, o = g.bad ? sd * .34 * s : 0; /* a miss goes past the free side, never into the other cat */ g.to = [a.x + sin(w) * r + cos(w) * o, a.z + cos(w) * r - sin(w) * o]; g.n++; X.act(c, .03); X.up(c.n, 'energy', -1.1); X.up(c.n, 'fun', 6); set(g, 'fly', clamp(.26 + .12 * D, .28, .46)); K9.games.length && G.emit('kitplay', { k: 'prowl', s: 'pounce', kits: [c] }); },
    fly(g, dt, a, c, k, s) { const u = clamp(g.u / g.d), D = hyp(g.to[0] - g.f[0], g.to[1] - g.f[1]); a.pose = 'skfly'; put(a, g.f[0] + (g.to[0] - g.f[0]) * u, g.f[1] + (g.to[1] - g.f[1]) * u); a.v = 0; arc(a, u, .07 + .12 * s + .06 * D, D); if (u >= 1) { k.air = k.h = k.pit = 0; K9.thud(a, .06 + .1 * s); if (g.bad) { if (g.tg.it) bat(g.tg.it, a.yaw + rnd(-.7, .7), rnd(1, 2)); return set(g, 'slip', .75); } P['got_' + g.tg.k](g, a, c, s); } },
    /* past it, head over heels */
    slip(g, dt, a, c, k, s) { a.look = null; a.v = 0; const v = .9 * s * Math.max(0, 1 - g.u / .6) * dt; put(a, a.x + sin(a.yaw) * v, a.z + cos(a.yaw) * v); if (g.u < g.d) { a.pose = 'kbelly'; k.fr = 2.7 * Math.sign(hash(c) - .5 || 1) * (1 - .15 * g.u); } else { set(g, 'wash', rnd(1.7, 2.8)); } },
    /* nobody has seen that */
    wash(g, dt, a) { halt(a, dt); a.look = null; a.pose = g.u < .35 ? 'stand' : g.u < g.d - .5 ? 'groom' : 'sit'; if (g.u > g.d) { if (g.n < g.m + 1 && G.rnd() < .6) return set(g, 'spot', .5); over(g); } },

    /* ---------- a toy ---------- */
    got_toy(g, a) { still(g.tg.it); set(g, 'pin', rnd(.55, 1.1)); },
    hold(g, a, f, r = 0) { const i = g.tg.it; if (!i) return; i.x += (a.x + sin(a.yaw) * f + cos(a.yaw) * r - i.x) * .4; i.z += (a.z + cos(a.yaw) * f - sin(a.yaw) * r - i.z) * .4; },
    pin(g, dt, a, c, k, s) {
      halt(a, dt); a.pose = 'skpin'; if (g.tg.it) P.hold(g, a, .44 * s); if (g.u < g.d) return; if (g.tg.k !== 'toy') return P.after(g, a);
      if (g.n >= g.m) return set(g, 'bite', rnd(.9, 1.5)); const r = G.rnd(); if (r < .3) { a.yaw2 = a.yaw; K9.mew(a, 'trill', .3); set(g, 'kick', rnd(1.6, 3)); } else if (r < .5) set(g, 'bite', rnd(.8, 1.3)); else set(g, 'pat', .75);
    },
    bite(g, dt, a, c, k, s) { halt(a, dt); a.pose = 'skbite'; P.hold(g, a, .42 * s); if (g.u > g.d) { if (g.n >= g.m) return set(g, 'proud', rnd(1.6, 2.6)); set(g, 'pat', .75); } },
    /* on its side with the toy in its arms, and the hind legs go like a rabbit's */
    kick(g, dt, a, c, k, s) { halt(a, dt); a.look = null; a.pose = 'kside'; k.fr = 1.45; k.kick = g.u % 1.1 < .75 && g.u > .3 ? 1.3 : .2; P.hold(g, a, .06 * s, .13 * s); if (g.u > g.d) { bat(g.tg.it, a.yaw + PI / 2 + rnd(-.5, .5), rnd(1.4, 2.4)); if (g.n >= g.m) return set(g, 'proud', 1.6); set(g, 'dash', 5); } },
    /* a slap, and it lives again */
    pat(g, dt, a, c, k, s) { halt(a, dt); a.pose = 'bat'; if (g.u > .42 && !g.x) { g.x = 1; bat(g.tg.it, a.yaw + rnd(-.8, .8), rnd(1.7, 3.2)); } if (g.u > g.d) set(g, 'dash', 5); },
    dash(g, dt, a, c, k, s, p, D, far) { const b = G.rt.ball.get(g.tg.it.uid), v = b ? hyp(b.vx, b.vz) : 0; if (D < far && v < .9) { halt(a, dt); k.w = 0; return set(g, 'aim', P.wait(g)); } if (D > far * .7) { if (walk(a, p.x, p.z, g.st < 4 ? 2.1 : 2.7, dt, .1) < 0) return over(g); a.pose = 'walk'; } else { halt(a, dt); face(a, p, dt, 8); a.pose = 'skhold'; } if (g.u > g.d) over(g); },
    /* the hunter with its prey */
    proud(g, dt, a, c) { halt(a, dt); a.pose = g.u < .4 ? 'stand' : 'sit'; if (near(a)) a.look = [W.C.position.x, W.C.position.y, W.C.position.z]; if (!g.x && g.u > .5) { g.x = 1; K9.mew(a, 'trill', .4); X.up(c.n, 'fun', 8); } if (g.u > g.d) over(g); },

    /* ---------- nothing at all ---------- */
    got_spot(g, a) { if (near(a)) W.burst('puff', g.tg.x, .03, g.tg.z, 3, { s: .07, g: .1 }); set(g, 'hush', rnd(.5, .9)); },
    hush(g, dt, a) { halt(a, dt); a.pose = 'skpin'; if (g.u > g.d) set(g, 'peek', rnd(1.3, 2.2)); },
    peek(g, dt, a, c) { halt(a, dt); a.pose = 'skpeek'; if (g.u > g.d) { const n = g.n < g.m && FIND.spot(c, a); if (n) { g.tg = n; return set(g, 'spot', .5); } set(g, 'proud', 1.8); } },

    /* ---------- a tail ---------- */
    got_tail(g, a, c) { const m = g.tg.m; if (m.k === 'sleep' || m.k === 'doze') { /* that one goes on dreaming */ } else m.look = a.id; set(g, 'pin', rnd(.8, 1.6)); },
    after(g, a) { const m = g.tg.m, d = G.cat(m.id); G.relAdd(g.c, d, 1.2); if (g.n < g.m) { set(g, 'back', .8); return; } if (m.look === a.id) m.look = null; over(g); },
    back(g, dt, a, c, k, s, p, D) { face(a, p, dt, 6); a.pose = 'low'; const n = D || 1; if (D < 1.05 * s) { put(a, a.x + (a.x - p.x) / n * dt * .8 * s, a.z + (a.z - p.z) / n * dt * .8 * s); a.v = .25; } else a.v = 0; if (g.u > g.d) { k.w = 0; set(g, 'aim', P.wait(g)); } },

    /* ---------- a friend, who had been thinking of something else ---------- */
    got_friend(g, a) { const m = g.tg.m; if (!K9.free(m)) { if (m.look === a.id) m.look = null; return over(g); } take(g, m); g.l.push(m); m.kx9.brush = 1; const w = Math.atan2(m.x - a.x, m.z - a.z); g.bw = w; K9.mew(m, 'peep', .5, .3); set(g, 'boo', .5); },
    boo(g, dt, a, c, k, s) { const m = g.l[1]; if (!m) return over(g); const u = clamp(g.u / .42), z = bulk(G.cat(m.id)); halt(a, dt); a.pose = 'skpin'; m.kx9.brush = 1; m.pose = 'kstart'; m.v = 0; if (u < 1) put(m, m.x + sin(g.bw) * dt * .9 * z, m.z + cos(g.bw) * dt * .9 * z); arc(m, u, .2 * z); m.kx9.pit = 0; if (g.u > g.d) { K9.thud(m, .1); set(g, 'eye', rnd(.9, 1.4)); } },
    /* oh. It is only you */
    eye(g, dt, a, c, k, s) { const m = g.l[1]; if (!m) return over(g); halt(a, dt); halt(m, dt); face(m, a, dt, 8); face(a, m, dt, 6); a.look = m.id; m.look = a.id; a.pose = 'skaim'; k.w = .4; m.kx9.brush = Math.max(0, 1 - g.u); m.pose = g.u < .5 ? 'kouch' : 'crouch'; if (g.u > g.d) { const d = G.cat(m.id), r = G.rnd() - (c.traits.includes('playful') ? .15 : 0) - (d.traits.includes('playful') ? .15 : 0) + (d.traits.includes('lazy') ? .25 : 0); G.relAdd(c, d, 2.2); X.up(d.n, 'fun', 14); if (r < .5) { g.way = null; return set(g, 'tag', rnd(2.4, 4.2)); } set(g, r < .8 ? 'slap' : 'nose', r < .8 ? 1.5 : 1.9); } },
    /* now it is the other way round */
    tag(g, dt, a, c, k, s) { const m = g.l[1]; if (!m) return over(g); a.look = null; m.look = a.id; if (!g.way || dst(g.way, a) < .45) g.way = run9(a, m); if (!g.way) return over(g); if (walk(a, g.way.x, g.way.z, 2.9, dt, .3) < 0) g.way = null; a.pose = 'walk'; if (g.u > .35) { const n = dst(a, m) || 1; if (n > .8 * s) { walk(m, a.x - (a.x - m.x) / n * .4 * s, a.z - (a.z - m.z) / n * .4 * s, 2.8, dt, .1); m.pose = 'walk'; } else { halt(m, dt); m.pose = 'crouch'; } } else { halt(m, dt); m.pose = 'skaim'; } if (g.u > g.d) over(g); },
    slap(g, dt, a) { const m = g.l[1]; if (!m) return over(g); halt(a, dt); halt(m, dt); face(a, m, dt, 6); face(m, a, dt, 6); m.pose = g.u < .9 ? 'kpat' : 'sit'; a.pose = g.u < .5 ? 'crouch' : 'kouch'; if (g.u > g.d) over(g, 'wash'); },
    nose(g, dt, a) { const m = g.l[1]; if (!m) return over(g); halt(a, dt); halt(m, dt); face(a, m, dt, 6); face(m, a, dt, 6); a.pose = m.pose = 'greet'; if (g.u > .7 && !g.x) { g.x = 1; if (near(a)) G.emit('hearts', g.c); } if (g.u > g.d) over(g); },
  };

  /* ---------- when they do it ---------- */
  const hunt = (c, a, k, o) => { const q = FIND[k](c, a); if (!q) return false; start('prowl', [a], { tg: q, ...o }); a.pw9 = K9.now() + (K9.stage(c) < 5 ? rnd(30, 80) : rnd(70, 170)); return true; };
  const may = (c, a) => !(c.nw && c.nw.p < .72) && K9.stage(c) >= 1 && !c.pen && !c.ill && !c.preg && !a.by && !a.load && a.y < .02 && !K9.busy(a) && !H.out(a.x, a.z) && c.n.food > 26 && c.n.energy > 18 && !(a.pw9 > K9.now());
  if (G.R9 && G.R9.want) { const w0 = G.R9.want; G.R9.want = (c, a, add) => {
    w0(c, a, add); if (!may(c, a)) return; const st = K9.stage(c), old = G.stage(c) === 'senior', pep = G.pep ? G.pep(c, G.hour()) : .6, eye = near(a) ? 1.6 : 1, t = G.brain(c).taste.run, z = (c.traits.includes('playful') ? 1.6 : c.traits.includes('lazy') ? .45 : c.traits.includes('curious') ? 1.2 : 1) * (old ? .35 : 1) * eye;
    /* the same hunger for play that sends them to a toy, and this is one more way to still it */
    const kid = st < 5, w = Math.max(kid ? 27 : 14, ((94 - c.n.fun) * 1.15 + 9) * (.5 + pep * .7) * (kid ? 1.15 : .85 * t)), what = kid ? ['toy', 'tail', 'spot', 'tail', 'friend'] : ['toy', 'friend', 'toy', 'friend', 'tail', 'spot'];
    add(w * z, () => { for (let i = 0, n = G.rnd() * what.length | 0; i < 3; i++) if (hunt(c, a, what[(n + i * 2) % what.length])) return true; return false; });
  }; }
  /* a cat on its way to a toy often remembers that it is a tiger */
  const toy = (c, a, it) => { if (!may(c, a) || taken('it', it) || G.rnd() > .65 || !room(it, a) || dst(it, a) > 5) return false; start('prowl', [a], { tg: { k: 'toy', it } }); a.pw9 = K9.now() + rnd(40, 110); return true; };
  /* the one behind the sofa waits for somebody to walk by, and the ones in the pen have only each other */
  let tk = 0; const sa0 = G.stepAgents; G.stepAgents = dt => {
    sa0(dt); if (!(dt > 0) || (tk -= dt) > 0) return; tk = .4; const l = S().cats;
    for (const c of l) {
      const a = A.get(c.id); if (!a || a.st !== 'do' || K9.busy(a)) continue;
      if (a.k === 'lurk' && a.t > .6 && !(a.lu9 > K9.now()) && !c.ill && !c.preg) { const d = l.find(d => { if (d === c || !kind(d) || G.age(d) < 3 || G.stage(d) === 'senior') return false; const m = A.get(d.id); return m && m.st === 'go' && (m.v || 0) > .25 && m.v < 2 && m.y < .02 && dst(m, a) < 1.7 && dst(m, a) > .5 && K9.free(m) && room(m, a) && G.rel(c, d) > 30; }); if (d) { a.lu9 = K9.now() + 30; start('prowl', [a], { tg: { k: 'friend', m: A.get(d.id) }, quick: 1 }); a.kp9.d = .55; } }
      else if (c.pen && a.k === 'pidle' && K9.stage(c) >= 1 && !(a.pw9 > K9.now()) && G.rnd() < .03 && c.n.food > 26 && !K9.games.some(g => g.k === 'prowl' && G.cat(g.l[0].id).pen === c.pen)) { const m = l.map(d => d !== c && d.pen === c.pen && A.get(d.id)).filter(m => m && m.st === 'do' && !K9.busy(m) && dst(m, a) > .35); a.pw9 = K9.now() + rnd(20, 60); if (m.length) start('prowl', [a], { tg: { k: 'tail', m: pick(m) } }); }
    }
  };

  /* ---------- in words, and as a photo ---------- */
  { const o = G.doing; if (o) G.doing = c => { const a = A.get(c.id), g = a && a.kp9; if (!g || g.k !== 'prowl') return o(c); if (g.l[1] === a) return g.s === 'boo' ? 'Hat sich erschreckt' : 'Spielt'; return { spot: 'Hat etwas gesehen', creep: 'Schleicht sich an', sly: 'Guckt ganz unschuldig', aim: 'Gleich springt sie', fly: 'Springt!', slip: 'Das war genau so geplant', wash: 'Das war genau so geplant', peek: 'Wo ist es hin?', hush: 'Hab dich!', pin: 'Hab dich!', bite: 'Hab dich!', proud: 'Sehr stolz' }[g.s] || 'Spielt'; }; }
  G.MOM.push({ id: 'pounce', n: 'Achtung, fertig', d: 'Eine Katze mit dem Po in der Luft, kurz vor dem Sprung' });
  G.prowl = { hunt, toy, FIND, may };
}
