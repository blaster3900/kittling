/* Kittens, second half: they climb the furniture and do not know how to get down again, hunt their mother's tail, march behind her in a line, nod off sitting up, and ask to be tickled.
   What a kitten has done for the first time stays with it for life (c.kp). The other half, the play fight, is in js/kits.js. */
{
  const H = G.house, X = H.api, W = G.world, S = () => G.S(), { rnd, clamp, pick } = G.util, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, AG = G.agents;

  /* ---------- poses: climbing, hanging on an edge, sliding down, looking over the edge, holding a toy, belly up ---------- */
  const PO = G.POSES, FX = G.POSEFX, B9 = G.BONE, K9 = G.kits, TK = { v: 0, x: 0, y: 0 }; /* TK: how fast the finger tickles, and where */
  Object.assign(PO, {
    k2climb: { fp: -1.32, fs: 1, hs: 1, arch: -.04, ph: .74, ch: .74, nk: -.1, hp: .35, a1: .02, b1: .02, a2: .06, b2: .06, a0: .02, b0: -.02, c1: .05, d1: .05, c2: .06, d2: .06, c0: .04, d0: -.04, tp: -.35, tc: -.06, tw: .18, lid: 0, ear: .12 },
    k2hang: { fp: -1.2, fs: 1, hs: 1, arch: -.1, ph: .8, ch: .7, nk: -.32, hp: .5, a1: .05, b1: .05, a2: .1, b2: .1, a0: .025, b0: -.025, c1: .02, d1: .02, c0: .02, d0: -.02, tp: -.3, tc: -.05, tw: .5, lid: 0, ear: .2 },
    k2slide: { fp: -1.38, fs: 1, hs: 1, arch: .02, ph: .66, ch: .66, nk: -.28, hp: .2, a1: .02, b1: .02, a2: .17, b2: .17, a0: .05, b0: -.05, c1: .06, d1: .06, c2: .1, d2: .1, c0: .07, d0: -.07, tp: .1, tc: .05, tw: .3, puff: .35, lid: 0, ear: .85 },
    k2plop: { ph: .28, ch: .9, sz: .02, arch: .34, nk: -.06, hp: -.02, a0: .02, b0: -.02, a2: .03, b2: .03, c2: .24, d2: .24, c0: .07, d0: -.07, tp: -.1, tc: .02, ty: .2, tw: .04, meta: .8, lid: 0, ear: .5 },
    k2peek: { ph: 1.02, ch: .66, arch: .04, nk: .7, hp: .62, a2: .05, b2: .05, c2: -.03, d2: -.03, tp: .55, tc: .1, tw: .2, lid: 0, ear: .3 },
    k2pin: { ph: .92, ch: .46, arch: -.02, nk: .52, hp: .5, a2: .11, b2: .11, a0: .01, b0: -.01, c2: .02, d2: .02, tp: .85, tc: .1, tw: .4, lid: 0, ear: .15 },
    k2rear: { ph: .7, ch: 1.6, nk: -.1, hp: -.2, arch: -.04, a2: .16, b2: .16, a1: .5, b1: .5, c2: .1, d2: .1, tp: .1, tw: .2, lid: 0, ear: .05 },
    k2catch: { back: 1, fs: 1, hs: 1, sink: .02, cen: .7, fr: 2.35, arch: .2, nk: .62, hp: .5, hy: .05, a1: .06, b1: .06, a2: .1, b2: .1, a0: -.03, b0: .03, c1: .1, d1: .1, c2: .2, d2: .2, tp: .3, tw: .3, lid: 0, ear: .25, mouth: .3 },
    k2tick: { back: 1, fs: 1, hs: 1, sink: .02, cen: .85, fr: 2.95, arch: .06, nk: .5, hp: .4, a1: .15, b1: .15, a2: .02, b2: .02, a0: .02, b0: -.02, c1: .1, d1: .1, c2: .08, d2: .08, c0: .05, d0: -.05, tp: -.02, tw: .3, lid: .25, ear: .1, mouth: .25 },
    k2hug: { back: 1, fs: 1, hs: 1, sink: .02, cen: .85, fr: 2.95, arch: .24, nk: .8, hp: .55, a1: .06, b1: .06, a2: .1, b2: .1, a0: -.035, b0: .035, c1: .06, d1: .06, c2: .19, d2: .19, tp: 0, ty: .1, tw: .1, lid: .93, ear: .05 },
  });
  PO.k2nod = { ...PO.sit, nk: .3, hp: .2, lid: .72, ear: .25, tw: .02 };
  Object.assign(FX.MO, {
    /* the eyes close, the head sinks, sinks, and jerks up again */
    k2nod: (e, t, u) => { const w = u % 2.7 / 2.7, k = w < .86 ? Math.pow(w / .86, 1.7) : 1 - (w - .86) / .14; e.nk = k * .5; e.hp = k * .62; e.lid = -.2 + k * .5; e.bend = sin(u * 1.1) * .1; e.roll = sin(u * 1.3) * .07 * (.4 + k); e.hr = sin(u * .9) * .2; },
    k2climb: (e, t) => { const w = t * 10.5, a = sin(w); e.a2 = a * .1; e.b2 = -a * .1; e.a1 = Math.max(0, cos(w)) * .05; e.b1 = Math.max(0, -cos(w)) * .05; e.c2 = -a * .09; e.d2 = a * .09; e.c1 = Math.max(0, -cos(w)) * .04; e.d1 = Math.max(0, cos(w)) * .04; e.bend = a * .16; e.hp = sin(t * 3) * .05; },
    k2hang: (e, t) => { const w = t * 15; e.c2 = sin(w) * .12; e.d2 = -sin(w) * .12; e.c1 = Math.max(0, cos(w)) * .07; e.d1 = Math.max(0, -cos(w)) * .07; e.bend = sin(t * 6) * .16; e.hp = sin(t * 4) * .07; },
    k2slide: (e, t) => { e.a2 = sin(t * 31) * .012; e.b2 = -sin(t * 29) * .012; e.bend = sin(t * 5) * .06; },
    k2plop: (e, t, u) => { e.hp = -.12 * Math.max(0, sin(clamp(u / .5) * PI)); e.hy = u > .8 ? sin((u - .8) * 2.6) * .4 : 0; },
    k2peek: (e, t) => { const k = Math.max(0, sin(t * 1.9)); e.a2 = k * .07; e.a1 = -k * .05; e.hp = sin(t * 2.3) * .08; e.hy = sin(t * 1.3) * .2; e.ch = -.05 * k; },
    k2pin: (e, t) => { e.a1 = Math.max(0, sin(t * 17)) * .035; e.b1 = Math.max(0, -sin(t * 17)) * .035; e.rh = sin(t * 9) * .06; e.hp = Math.max(0, sin(t * 6.5)) * .16; e.mouth = Math.max(0, sin(t * 6.5)) * .3; },
    k2rear: (e, t) => { const a = sin(t * 11); e.a1 = a * .12; e.b1 = -a * .12; e.a2 = Math.max(0, a) * .08; e.b2 = Math.max(0, -a) * .08; e.bend = sin(t * 4) * .12; e.hp = sin(t * 5) * .08; },
    k2catch: (e, t) => { const k = clamp(sin(t * 1.7) * 3 + 1.4); e.c2 = sin(t * 19) * .1 * k; e.d2 = sin(t * 19 + .8) * .1 * k; e.fr = sin(t * 2.3) * .22; e.hp = Math.max(0, sin(t * 7)) * .14; e.mouth = Math.max(0, sin(t * 7)) * .4; e.bend = sin(t * 2.9) * .2; },
    k2tick: (e, t) => { const v = TK.v; e.c2 = sin(t * 17) * .1 * v; e.d2 = sin(t * 17 + .9) * .1 * v; e.a1 = sin(t * 6) * .04 * (.3 + v) - TK.y * .04; e.b1 = -sin(t * 6) * .04 * (.3 + v) - TK.y * .04; e.fr = sin(t * 2.1) * .12 + TK.x * .35; e.bend = sin(t * 2.6) * .16 + TK.x * .3; e.mouth = Math.max(0, sin(t * 3.4)) * .45 * v; },
    k2hug: (e, t) => { e.c2 = sin(t * 7) * .025; e.d2 = sin(t * 7 + 1) * .025; e.fr = sin(t * 1.4) * .08; e.hp = sin(t * 2) * .04; },
  });
  Object.assign(FX.RATE, { k2climb: 15, k2hang: 13, k2slide: 14, k2nod: 9, k2plop: 15, k2peek: 6.5, k2pin: 19, k2rear: 12, k2catch: 10, k2tick: 6.5, k2hug: 7 }); for (const k of ['k2climb', 'k2hang', 'k2slide']) FX.AIR[k] = 1; FX.SEATED.k2plop = FX.SEATED.k2nod = 1;

  /* ---------- what a kitten has learned: c.kp = { c: 2, f: 1, ... }, how often, up to 9 ---------- */
  const LS = [['f', 'Spielkampf', 'braucht Geschwister oder einen Freund im selben Alter', 'paw'], ['q', 'Sanfte Pfoten', 'ein Quieken heißt: Das war zu fest', 'heart'], ['c', 'Klettern', 'braucht ein Sofa, einen Sessel oder ein Bett', 'home'], ['d', 'Wieder herunterkommen', 'viel schwerer als hinauf', 'step'], ['m', 'Schwanz jagen', 'braucht eine große Katze mit Geduld', 'tail9'], ['l', 'In einer Reihe marschieren', 'Mama voran, alle hinterher', 'line9'], ['t', 'Gekitzelt werden', 'braucht dich: Tipp auf ein Kätzchen, das dir den Bauch zeigt', 'hand'], ['n', 'Im Sitzen schlafen', 'klappt so lange, bis es umfällt', 'moon']];
  const near9 = (a, d = 9) => hyp(a.x - W.cam.x, a.z - W.cam.z) < d, many = c => c.kp ? LS.filter(l => c.kp[l[0]]).length : 0;
  const learn = (c, k, n = 1) => {
    if (!c || c.gone) return; const q = c.kp || (c.kp = {}), first = !q[k]; q[k] = Math.min(9, (q[k] || 0) + n); G.emit('kitlearn', { c, k, first }); if (!first) return; const a = AG.get(c.id), l = LS.find(x => x[0] === k);
    if (a && l && near9(a) && (W.simSpeed || 1) <= 1) { W.burst('spark', a.x, a.y + .4, a.z, 7, { s: .11 }); if (!S().cats.some(o => o !== c && o.kp && o.kp[k] && o.mom === c.mom && Math.abs(o.born - c.born) < .5)) G.toast(FT[k](c.name), 'good', c); }
    if (many(c) === LS.length && !q.all) { q.all = 1; const f = G.lf(); if (f) { f.paws += 15; G.emit('life'); } G.toast(`${c.name} ist sehr gut erzogen. Alle acht Lektionen, und nur ein Blumentopf.`, 'good', c); }
  };
  const FT = { f: n => `${n} hatte den ersten Spielkampf. Niemand hat gewonnen, alle sind stolz.`, q: n => `Ein Quieken, und alles hielt an. ${n} weiß jetzt, was zu fest ist.`, c: n => `${n} hat das erste Möbelstück erklommen.`, d: n => `${n} hat herausgefunden, wie man wieder herunterkommt.`, m: n => `${n} hat den ersten Schwanz gefangen. Er gehörte jemandem.`, l: n => `${n} marschiert hinter Mama her, so gerade es geht.`, t: n => `${n} wird gern gekitzelt. Du bist jetzt ein Spielzeug.`, n: n => `${n} ist im Sitzen eingeschlafen. Und dann umgekippt.` };
  G.on('kitplay', e => { if (e.k === 'fight' && (e.s === 'end' || e.s === 'squeak')) for (const c of e.kits.slice(0, 2)) learn(c, e.s === 'end' ? 'f' : 'q'); });
  /* a well brought up cat is worth more: a little for every lesson */
  { const v0 = G.valueRaw; if (v0) G.valueRaw = c => v0(c) * (1 + many(c) * .0125); }

  /* ---------- climbing ----------
     While it climbs, a.st is 'hop', which everybody else already leaves alone */
  const CL = new Map(), RIM = new Map(), T3 = THREE, ray = new T3.Raycaster(), v1 = new T3.Vector3();
  /* the front edge of a thing at x, measured on the thing itself: how far out it is and how high */
  const rim = (id, u, y, z) => { const k = id + '|' + u.toFixed(2); if (RIM.has(k)) return RIM.get(k); let r = null; try { const g = G.buildItem(id); g.updateMatrixWorld(true); const e = (H.EXT[id] || [1, 1])[1]; for (let q = e + .12; q > z - .02 && !r; q -= .02) { ray.set(new T3.Vector3(u, y + .5, q), new T3.Vector3(0, -1, 0)); const h = ray.intersectObject(g, true).find(h => h.object.visible); if (h && Math.abs(h.point.y - y) < .13) r = { e: q, y: h.point.y }; } } catch (e) { r = null; } RIM.set(k, r); return r; };
  const spotsOf = it => (H.SPOTS[it.id] || []).filter(p => p && p[1] > .34 && p[1] < .72 && p[2] > -.13), CANT = { hammock: 1, tramp: 1, swan: 1, croiss: 1, crib: 1, sunny_swing: 1, loft_m0: 1, loft_m1: 1, loft_m2: 1, bero_coat: 1, marble_drum: 1 };
  const fits9 = it => { const I = G.I[it.id]; return I && !I.out && !I.move && !I.roam && ['sleep', 'climb', 'perch'].includes(I.use) && !CANT[it.id] && !H.DOORWAY[it.id] && !(it.wr >= 100) && spotsOf(it).length; };
  const climbErr = c => { const a = AG.get(c.id), g = G.age(c); return !a || c.away || c.pen || c.ill || a.by || a.load || a.row || a.bth || g < 2.2 || g > 7 || a.y > .02 || !['do', 'go'].includes(a.st) || K9.busy(a) ? 1 : 0; };
  const climb = (c, it) => {
    const a = AG.get(c.id); if (climbErr(c)) return false; const R = H.roomAt(a.x, a.z), l = it ? [it] : S().items.filter(i => fits9(i) && H.roomAt(i.x, i.z) === R && hyp(i.x - a.x, i.z - a.z) < 6); if (!l.length) return false; it = pick(l); const P = pick(spotsOf(it)); if (!P) return false;
    const r = rim(it.id, P[0], P[1], P[2]); if (!r) return false; const t = H.local(it, [P[0], 0, P[2]]); for (const o of AG.values()) if (o !== a && o.y > .2 && hyp(o.x - t[0], o.z - t[2]) < .45) return false; for (const q of CL.values()) if (q.it === it) return false;
    const p = H.local(it, [P[0], 0, r.e + .38]); if (!H.free(p[0], p[2]) || !X.go(a, p[0], p[2], 'k2go', { dur: .4 })) return false; CL.set(c.id, { it, P, F: r, s: 'go', t: 0, r: it.r, x: it.x, z: it.z, n: 0 }); return true;
  };
  const drop = (c, a, q, k, dur = 1.6) => { CL.delete(c.id); a.pit = 0; a.y = 0; a.it = null; a.q = []; a.st = 'do'; a.bubble = null; const p = H.near(q.fx ?? a.x, q.fz ?? a.z, 12); if (p) { a.x = p.x; a.z = p.z; } X.here(a, k, dur); };
  const step = (c, a, dt) => {
    const q = CL.get(c.id); if (!q) return false; const it = q.it, F = q.F;
    if (q.s === 'go') { if (a.k !== 'k2go') { CL.delete(c.id); return false; } if (a.st !== 'do') return false; q.s = 'look'; q.t = 0; a.st = 'hop'; a.kl9 = K9.now() + rnd(45, 110); }
    if (a.st !== 'hop') { CL.delete(c.id); return false; } /* somebody has picked it up */
    if (!S().items.includes(it) || it.r !== q.r || it.x !== q.x || it.z !== q.z) { drop(c, a, q, 'idle'); return true; }
    const b = G.bulk(c), off = .235 * b, base = H.local(it, [q.P[0], 0, F.e + off]), top = H.local(it, [q.P[0], 0, Math.min(q.P[2] + .1, F.e - .26 * b)]), yaw = Math.atan2(top[0] - base[0], top[2] - base[2]), low = Math.max(.02, F.y - .5 * b), low2 = Math.max(.04, F.y - .33 * b), nx = s => { q.s = s; q.t = 0; }; if (q.fx === undefined) { q.fx = a.x; q.fz = a.z; }
    a.hop = { t: 0, w: 0, d: .4, a: [a.x, a.y, a.z], b: [q.fx, 0, q.fz], top: .1, end: 'next' }; a.v = 0; a.pit = 0; q.t += dt; const e = 1 - Math.exp(-dt * 14), slip = clamp(3.5 - G.age(c), .1, 1) * (q.n ? .25 : .6);
    if (['climb', 'hang', 'slip'].includes(q.s)) { a.x += (base[0] - a.x) * e; a.z += (base[2] - a.z) * e; } if (['look', 'climb', 'hang', 'slip'].includes(q.s)) X.turn(a, yaw, dt, 9, 8);
    if (q.s === 'look') { a.hop.creep = 1; a.pose = q.t < .8 ? 'sit' : q.n ? 'kwig' : 'ready'; a.look = [top[0], F.y, top[2]]; if (q.t > 1.5) { nx('climb'); a.look = null; q.sl = G.rnd() < slip; } }
    else if (q.s === 'climb') { a.pose = 'k2climb'; const s = q.t % .38 / .38; a.y = Math.min(low, a.y + dt * .4 * (s < .55 ? 1.6 : .25)); if (a.y >= low - .005 && q.t > .7) nx('hang'); }
    else if (q.s === 'hang') { a.pose = 'k2hang'; a.y += (low2 - a.y) * Math.min(1, dt * 5); if (q.t > (q.sl ? 1.2 : .8)) nx(q.sl ? 'slip' : 'pull'); }
    else if (q.s === 'pull') { const k = clamp(q.t / .55), m = k * k * (3 - 2 * k), y = clamp(k * 1.6); a.pose = k < .5 ? 'k2hang' : 'alight'; a.y = low2 + (F.y - low2) * y; a.x = base[0] + (top[0] - base[0]) * m; a.z = base[2] + (top[2] - base[2]) * m; if (k >= 1) { nx('top'); learn(c, 'c'); G.emit('kitclimb', { c, it }); K9.mew(a, 'trill', .5); } }
    else if (q.s === 'slip') { a.pose = 'k2slide'; a.y = Math.max(0, a.y - dt * .5); if (a.y <= 0) { nx('plop'); K9.thud(a, .1); G.emit('kitslip', { c, it }); } }
    else if (q.s === 'plop') { a.hop.creep = 1; a.pose = 'k2plop'; if (q.t > 1.7) { if (q.n++ < 1 && G.rnd() < .7) { nx('look'); } else drop(c, a, q, 'groom', 3); } } /* that was exactly the plan */
    else if (q.s === 'top') { a.hop.creep = 1; a.y = F.y; X.turn(a, yaw + PI, dt, 5, 4); a.pose = q.t < 1.4 ? 'greet' : q.t < 3 ? 'sit' : 'k2peek'; if (q.t > 4.4) { q.call = !(c.kp && c.kp.d > 1) && G.rnd() < .85 - G.brain(c).bold * .5; nx('edge'); } }
    else if (q.s === 'edge') { a.hop.creep = 1; a.y = F.y; const m = q.t % 4; a.pose = q.call && m > 2.2 ? 'meow' : 'k2peek'; if (q.call && m > 2.4 && !(q.cry > q.t)) { q.cry = q.t + 3.5; a.bubble = 'down9'; G.emit('meow', c); } if (q.call && !(q.mum > 0) && q.t > (q.mh || 6) && q.t < 26) { q.mum = help(c, a, q); q.mh = q.t + 2; q.mt = 0; } if (q.mum > 0) { const g = AG.get(q.mum); if (!g || g.k !== 'k2mum') q.mum = 0; else if (g.st === 'do') { g.look = a.id; if (!q.mt) { q.mt = q.t; K9.mew(g, 'trill', .5); } if (q.t > q.mt + 1.8) { down(c); return true; } } } if (q.t > (q.call ? q.mum > 0 ? 44 : 28 : 2.4)) { learn(c, 'd'); down(c); } }
    return true;
  };
  const HEAR = { sit: 1, claw: 1, eat: 1, ball: 1, sleep: 1, stretch: 1, sniff: 1 };
  /* mum comes, sits down below and calls: it is not that high */
  const help = (c, a, q) => { const l = S().cats.filter(o => o !== c && G.age(o) >= G.BREED_AGE && (o.id === c.mom || o.id === c.dad || G.rel(o, c) > 45)).sort((x, y) => (y.id === c.mom) - (x.id === c.mom)); for (const o of l) { const g = AG.get(o.id); if (!g || !(K9.free(g) || HEAR[g.k] && !g.by && !g.load && !g.row && !g.bth && !g.hide && g.y < .02 && (g.st === 'do' || g.st === 'go') && !K9.busy(g) && !o.away && !o.ill && !o.pen) || H.roomAt(g.x, g.z) !== H.roomAt(q.fx, q.fz)) continue; const y = Math.atan2(q.fx - a.x, q.fz - a.z), x = q.fx + sin(y) * .5, z = q.fz + cos(y) * .5; if (H.free(x, z) && X.go(g, x, z, 'k2mum', { dur: 7, face: y + PI })) return o.id; } return 0; };
  /* down again; helped = the player has tapped it */
  const down = (c, helped) => { const a = AG.get(c.id), q = CL.get(c.id); if (!q || !a || !['top', 'edge'].includes(q.s)) return false; CL.delete(c.id); a.bubble = null; a.it = null; a.q = []; a.k = 'land'; X.hop(a, [q.fx, 0, q.fz], { end: 'next' }); if (helped) { learn(c, 'h'); c.n.love = Math.min(100, c.n.love + 6); G.emit('hearts', c); K9.mew(a, 'purr', .5); } return true; };

  /* ---------- small games, played on the board of js/kits.js ---------- */
  const { put, face, walk, halt, arc, spin, set, over, start, T } = K9, big = c => G.age(c) >= G.BREED_AGE, dst = (a, b) => hyp(a.x - b.x, a.z - b.z);
  const tip = m => { const e = W.models.get(m.id), s = G.bulk(G.cat(m.id)); if (e && e.m.bones && e.m.o.visible) { e.m.bones[B9.tail + 4].getWorldPosition(v1); if (hyp(v1.x - m.x, v1.z - m.z) < 1.2 * s) return v1; } return v1.set(m.x - sin(m.yaw) * .55 * s, 0, m.z - cos(m.yaw) * .55 * s); };
  const LIES = { loaf: 1, lounge: 1, groom: 1, idle: 1, sleep: 1 };
  T.tail = {
    begin(g) { set(g, 'creep', 7); g.n = 0; g.m = 2 + (G.rnd() * 3 | 0); },
    out: () => ['idle', rnd(1.5, 3)],
    step(g, dt) {
      const a = g.l[0], m = g.big, c = G.cat(a.id), k = a.kx9, s = G.bulk(c); if (!m || AG.get(m.id) !== m || m.st !== 'do' || !LIES[m.k] || m.y > .05) return over(g); const t = tip(m), tx = t.x, tz = t.z, D = hyp(tx - a.x, tz - a.z), P = { x: tx, z: tz }; k.air = k.pit = k.h = 0; c.n.fun = Math.min(100, c.n.fun + 4 * dt); a.look = [tx, .1, tz];
      if (g.s === 'creep') { const far = .95 * s + .1; a.pose = g.u % 1.9 < 1.3 ? 'sneak' : 'crouch'; if (D > far) { if (g.u % 1.9 < 1.3) { if (walk(a, tx + (a.x - tx) / D * far * .9, tz + (a.z - tz) / D * far * .9, .5, dt, .08) < 0) return over(g); } else halt(a, dt); } else { halt(a, dt); set(g, 'wig', rnd(.8, 1.7)); } if (g.u > 9) over(g); }
      else if (g.s === 'wig') { halt(a, dt); face(a, P, dt, 8); a.pose = 'kwig'; if (g.u > g.d) { g.f = [a.x, a.z]; set(g, 'leap', .32); } }
      else if (g.s === 'leap') { const u = clamp(g.u / g.d), n = hyp(tx - g.f[0], tz - g.f[1]) || 1, e = u * Math.max(0, 1 - .24 * s / n); face(a, P, dt, 12); a.pose = 'kpounce'; put(a, g.f[0] + (tx - g.f[0]) * e, g.f[1] + (tz - g.f[1]) * e); arc(a, u, .1 + .1 * s); if (u >= 1) { K9.thud(a, .05); g.n++; set(g, 'pin', rnd(1.1, 2.2)); if (g.n === 1) learn(c, 'm'); if (m.k !== 'sleep') m.look = a.id; } }
      else if (g.s === 'pin') { halt(a, dt); face(a, P, dt, 6); a.pose = g.u % 1.4 < .9 ? 'k2pin' : 'kpat'; if (g.u > g.d) { if (g.n >= g.m) { G.relAdd(c, G.cat(m.id), 2); if (m.look === a.id) m.look = null; return over(g); } g.f = [a.x, a.z]; set(g, 'back', .7); } }
      else if (g.s === 'back') { face(a, P, dt, 6); a.pose = 'low'; const n = D || 1; if (D < 1.1 * s) { put(a, a.x + (a.x - tx) / n * dt * .7 * s, a.z + (a.z - tz) / n * dt * .7 * s); a.v = .25; } else a.v = 0; if (g.u > g.d) set(g, 'wig', rnd(.7, 1.4)); }
    }
  };
  /* sits, and the eyes fall shut */
  T.nod = {
    begin(g) { set(g, 'nod', 2.7 * (2 + (G.rnd() * 2 | 0)) + 2.2); }, out: (a, w) => w === 'zz' ? ['sleep', rnd(14, 24), { sv: 'sleepside' }] : ['idle', 1],
    step(g, dt) { const a = g.l[0]; halt(a, dt); a.look = null; if (g.s === 'nod') { a.pose = 'k2nod'; if (g.u > g.d) set(g, 'fall', .8); } else { a.pose = 'sleepside'; if (g.u > g.d) { learn(G.cat(a.id), 'n'); over(g, 'zz'); } } }
  };
  /* mum walks, and everybody small follows in her footsteps with the tail up */
  T.line = {
    begin(g) { g.tr = [[g.big.x, g.big.z]]; g.len = 0; g.idle = 0; }, out: () => ['idle', rnd(1, 2.5)],
    step(g, dt) {
      const m = g.big, tr = g.tr, L = tr.at(-1); if (AG.get(m.id) !== m || m.by || m.y > .05 || H.out(m.x, m.z) || (m.v || 0) > 2.2) return over(g); const d = hyp(m.x - L[0], m.z - L[1]); if (d > .05) { tr.push([m.x, m.z]); g.len += d; if (tr.length > 160) tr.shift(); g.idle = 0; } else g.idle += dt;
      if (g.idle > 1.6 || g.t > 40) return over(g); const mb = G.bulk(G.cat(m.id));
      g.l.forEach((a, i) => { const s = G.bulk(G.cat(a.id)); let w = .52 * mb + (.35 + i * .62) * s, x = m.x, z = m.z, j = tr.length - 1; for (; j >= 0 && w > 0; j--) { const e = hyp(tr[j][0] - x, tr[j][1] - z); if (e > w) { x += (tr[j][0] - x) * w / e; z += (tr[j][1] - z) * w / e; w = 0; } else { w -= e; x = tr[j][0]; z = tr[j][1]; } }
        const D = hyp(x - a.x, z - a.z); a.look = null; a.kx9.h = a.kx9.pit = a.kx9.air = 0; if (w > .02 && D < .5 * s || D < .03) { a.v = Math.max(0, (a.v || 0) - dt * 4); a.pose = a.v > .05 ? 'walkup' : 'stand'; return; } const v = clamp(D * 4, .15, (m.v || .6) + .35 + D * .8); a.yaw = Math.atan2(sin(a.yaw), cos(a.yaw)); const y = Math.atan2(x - a.x, z - a.z); spin(a, y, dt, 9); const f = Math.min(D, v * dt); a.x += (x - a.x) / D * f; a.z += (z - a.z) / D * f; a.v = v; a.path = null; a.pose = 'walkup'; });
      if (g.len > 1.6 && !g.ok) { g.ok = 1; for (const a of g.l) learn(G.cat(a.id), 'l'); }
    }
  };
  /* on its back in front of the player: please, here */
  T.belly9 = {
    begin(g) { set(g, 'flop', 9); }, out: (a, w) => w === 'hug' ? ['sleep', rnd(8, 14), { sv: 'sleepback' }] : ['idle', rnd(1.4, 2.4)],
    step(g, dt) {
      const a = g.l[0], c = G.cat(a.id), k = a.kx9; halt(a, dt); a.look = null; const cy = Math.atan2(W.C.position.x - a.x, W.C.position.z - a.z);
      if (g.s === 'flop') { spin(a, cy + 1.35, dt, 3); a.pose = 'kbelly'; k.fr = 2.7; if (g.u > .6) a.bubble = 'tick9'; if (g.u > 1 && !g.x) { g.x = 1; K9.mew(a, 'mew', .4); } if (g.u > g.d) { a.bubble = null; over(g); } }
      else if (g.s === 'tick') { a.pose = 'k2tick'; TK.v = .55 + .45 * sin(g.u * 2.1); TK.x = sin(g.u * 1.6) * .5; TK.y = sin(g.u * 2.3) * .5; c.n.fun = Math.min(100, c.n.fun + 9 * dt); c.n.love = Math.min(100, c.n.love + 5 * dt); if ((g.hb = (g.hb || 0) - dt) < 0) { g.hb = 1.1; G.emit('hearts', c); } if (g.u > g.d) { set(g, 'hug', 2.6); learn(c, 't'); } }
      else { a.pose = 'k2hug'; TK.v = 0; if (g.u > g.d) over(g, c.n.energy < 45 ? 'hug' : ''); }
    }
  };
  const tickle = c => { const a = AG.get(c.id), g = a && a.kp9; if (!g || g.k !== 'belly9') return false; if (g.s === 'flop' || g.s === 'hug') { a.bubble = null; set(g, 'tick', 3.4); K9.mew(a, 'trill', .5, 0); K9.mew(a, 'purr', .6, 0); } else if (g.s === 'tick') g.d = Math.min(9, g.d + .7); return true; };

  /* ---------- when they do it ---------- */
  const youth = (c, a) => { const s = K9.stage(c); return s >= 1 && s <= 3 && K9.free(a) && !c.pen && !(a.kc9 > (K9.now ? K9.now() : 0)); }, lying = (c, a) => S().cats.find(o => { if (o === c || !big(o)) return false; const g = AG.get(o.id); return g && g.st === 'do' && (g.k === 'loaf' || g.k === 'lounge') && g.y < .05 && dst(g, a) < 4 && H.roomAt(g.x, g.z) === H.roomAt(a.x, a.z) && ![...K9.games].some(x => x.big === g); });
  const h0 = G.hunt; G.hunt = (c, a, dt) => CL.size && step(c, a, dt) || (h0 ? h0(c, a, dt) : false);
  if (G.R9 && G.R9.want) { const w0 = G.R9.want; G.R9.want = (c, a, add) => {
    w0(c, a, add); const s = K9.stage(c); if (s < 1 || s > 3 || c.pen) return; if (!climbErr(c) && !(a.kl9 > K9.now())) add(24, () => climb(c)); if (!youth(c, a)) return; const m = s < 3 || G.rnd() < .5 ? lying(c, a) : null; if (m) add(36, () => { start('tail', [a], { big: AG.get(m.id) }); return true; });
    if (c.n.energy < 42) add(30, () => { start('nod', [a]); return true; }); if (s > 1 && c.n.love > 25 && near9(a, 4.5) && hyp(W.C.position.x - a.x, W.C.position.z - a.z) < 13) add(18, () => { start('belly9', [a]); return true; });
  }; }
  let tk = 0; const lined = new Map(); const sa0 = G.stepAgents; G.stepAgents = dt => { sa0(dt); if (!(dt > 0) || (tk -= dt) > 0) return; tk = 1; const D = S().day; for (const c of S().cats) { if (c.sex !== 'f' || !big(c)) continue; const m = AG.get(c.id); if (!m || m.st !== 'go' || !m.path || m.y > .02 || H.out(m.x, m.z) || (m.v || 0) < .2 || m.v > 1.6 || D - (lined.get(c.id) ?? -9) < .12) continue; const l = S().cats.filter(k => k.mom === c.id && !k.away).map(k => [k, AG.get(k.id)]).filter(([k, a]) => a && youth(k, a) && dst(a, m) < 2.6 && H.roomAt(a.x, a.z) === H.roomAt(m.x, m.z)).sort((x, y) => dst(x[1], m) - dst(y[1], m)).map(x => x[1]); if (l.length < 2 || G.rnd() > .5) continue; lined.set(c.id, D); start('line', l.slice(0, 6), { big: m }); } };
  G.on('catgone', c => { CL.delete(c.id); lined.delete(c.id); });
  /* a tap on the one that calls from the edge, or on a belly */
  if (W.cueAt && G.cue) { const c0 = W.cueAt, g0 = G.cue; W.cueAt = (x, y, touch) => { if (CL.size || K9.games.length) { const q = W.bodyAt(x, y, touch ? 12 : 5), k = q && CL.get(q.c.id), a = q && AG.get(q.c.id); if (k && k.s === 'edge' && k.call) return { c: q.c, a, k: 'kit2' }; if (a && a.kp9 && a.kp9.k === 'belly9') return { c: q.c, a, k: 'kit3' }; } return c0(x, y, touch); }; G.cue = q => q.k === 'kit2' ? down(q.c, 1) : q.k === 'kit3' ? tickle(q.c) : g0(q); }

  Object.assign(G.ICONS, { line9: '<path d="M3 18.500h18"/><path d="M4 15v-3l2-2 2 2v3M10.500 15v-3l2-2 2 2v3M16.500 15V9l2.200-2.500L21 9v6" />' });
  { const DO = { kfight: 'Spielkampf', ktail: 'Schwanz jagen', knod: 'Schläft im Sitzen ein', kline: 'Marschiert hinter Mama her', kbelly9: 'Will gekitzelt werden', k2go: 'Hat einen Plan', k2mum: 'Hilft einem Kätzchen herunter' }, d0 = G.doing; if (d0) G.doing = c => { const a = AG.get(c.id); if (a && CL.has(c.id) && a.st === 'hop') return 'Klettern'; return a && DO[a.k] || d0(c); }; }
  /* ---------- on the card of a kitten: what it can do already ---------- */
  const UI = G.ui; if (UI && UI.friendBox) { const o = UI.friendBox; UI.friendBox = c => {
    const h = o(c), g = G.age(c), n = many(c); if (g < 1.5 || g >= G.BREED_AGE && !n) return h; const kid = g < G.BREED_AGE, t = (kid ? LS.find(l => !(c.kp || {})[l[0]]) : null); if (!kid) return h + `<div class="box row"><span style="color:var(--teal)">${G.ic('paw', 'l')}</span><span class="gr"><h3>${n === LS.length ? 'Sehr gut erzogen' : 'Als Kätzchen gelernt'}</h3><span class="sz mut">${LS.filter(l => c.kp[l[0]]).map(l => l[1]).join(', ')}</span></span></div>`;
    return `<div class="box kp9"><div class="row sb"><h3>Wird groß</h3><span class="sz mut">${n} von ${LS.length}</span></div><div class="kpl9">${LS.map(l => `<span class="${(c.kp || {})[l[0]] ? 'on' : ''}">${G.ic(l[3], 's')}${l[1]}</span>`).join('')}</div>${t ? `<p class="sz mut">${t[1]}: ${t[2]}.</p>` : ''}</div>` + h;
  }; const st = document.createElement('style'); st.textContent = '.kpl9{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0 6px}.kpl9 span{display:inline-flex;align-items:center;gap:5px;padding:5px 10px 5px 8px;border-radius:99px;background:rgba(68,47,82,.06);color:rgba(68,47,82,.5);font-size:12.5px;font-weight:700}.kpl9 span.on{background:#dff1ec;color:#1f7a6b}'; document.head.append(st); }

  G.kits2 = { TK, climb, down, learn, many, LS, tickle, rim, busy: a => !!a && CL.has(a.id), at: c => CL.get(c.id) };
}
