/* Cats and gravity. Some cats push things off the table: young ones, playful and curious ones, active breeds, above all when they are bored and the thing is new. They sniff, look at you, push a little, look again.
   At the edge the thing sways for a moment: one tap saves it. If it falls, it bounces and rolls, nothing ever breaks, and one tap (or a few minutes) brings it back to its place.
   Who, why and how often: docs/notes/little-things.md. The things themselves are in tiny.js. */
{
  const T9 = THREE, H = G.house, W = G.world, X = H.api, K9 = G.kits, AG = G.agents, TN = G.tn, I = G.I, S = () => G.S(), { rnd, clamp, pick } = G.util, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, T = K9.T, N = TN.nodes, { put, face, walk, halt, spin, set, over, start, mew, thud } = K9;
  const PO = G.POSES, FX = G.POSEFX, P9 = G.push9 = {}, wrap = d => Math.atan2(sin(d), cos(d)), hit = (k, v = 1) => { if ((W.simSpeed || 1) < 2) G.emit('hit9', { k, v }); }, seen = (x, z) => hyp(x - W.cam.x, z - W.cam.z) < 8;

  /* ---------- poses. p9: how far the paw is out (0 to 1), l9: it is the left one, e9: height of the edge for a cat that stands on the floor ---------- */
  Object.assign(PO, {
    n9pat: { ...PO.sit, ph: .44, ch: .96, arch: .14, nk: .3, hp: .4, a2: .03, b2: .03, a1: 0, b1: 0, ty: .3, tw: .22, lid: 0, ear: -.02, meta: .95 },
    n9up: { ph: .92, ch: 1.42, arch: .02, a2: .21, b2: .21, a1: .5, b1: .5, a0: .012, b0: -.012, nk: .02, hp: .04, tp: .1, tc: .05, tw: .26, lid: 0, ear: -.02, c2: .04, d2: .02, c0: .02, d0: -.02 },
    n9stare: { ...PO.sit, hp: -.04, lid: .06, tw: .12, ty: .5, ear: 0, meta: 1 }, n9look: { ...PO.k2peek, tp: .4, tw: .3 }, n9sniff: { ...PO.sniff, ph: .92, ch: .8, tp: .55 },
    n9huff: { ...PO.sit, nk: -.02, hp: -.12, lid: .62, tw: .04, ty: .55, ear: .12 }
  });
  const paw = (e, k, u, f) => { const c = K9.cur, p = c ? c.p9 || 0 : 0, l = c && c.l9 ? 'a' : 'b'; e[l + 1] = sin(clamp(p * 1.15) * PI) * .07 * f + p * .05 * f; e[l + 2] = p * (c && c.w9 ? .15 : .2); e[l + 0] = c && c.w9 ? c.w9 * (p * .13 - Math.sin(p * PI) * .05) : 0; e.hp = p * .07 + sin(u * 1.3) * .03; e.hr = (c && c.l9 ? -1 : 1) * p * .12; e.roll = (c && c.l9 ? -1 : 1) * p * .05; e.nk = p * .04; };
  Object.assign(FX.MO, {
    n9pat: (e, t, u) => paw(e, 1, u, 1),
    n9up: (e, t, u) => { const c = K9.cur, h = c ? c.e9 || .5 : .5; e.a1 = e.b1 = h - .5; e.ch = clamp((h - .5) * .75, -.36, .22); paw(e, 1, u, .8); const l = c && c.l9 ? 'a' : 'b', o = l === 'a' ? 'b' : 'a'; e[l + 1] += h - .5 + .02; e[o + 1] = h - .5; const r = c ? c.r9 || 0 : 0; e.a2 = (e.a2 || 0) + r; e.b2 = (e.b2 || 0) + r; e.bend = sin(u * 1.6) * .04; },
    n9stare: (e, t, u) => { e.hr = sin(clamp((u - .4) / .8) * PI) * .16; e.lid = Math.pow(Math.max(0, sin(u * 1.9 - .8)), 14) * .8; }, n9look: (e, t, u) => { e.hy = sin(u * 1.7) * .22; e.hp = sin(u * 2.3) * .07; e.hr = sin(u * 1.2) * .2; }, n9huff: (e, t, u) => { e.hy = .5 * clamp(u * 2) * (K9.cur && K9.cur.l9 ? 1 : -1); }
  });
  Object.assign(FX.RATE, { n9pat: 16, n9up: 13, n9stare: 8, n9look: 9, n9sniff: 8, n9huff: 6 }); for (const k of ['n9pat', 'n9stare', 'n9huff']) FX.SEATED[k] = 1;

  /* ---------- the thing in motion. s: rest, slid (pushed a little), sway (at the edge), air, floor, back (hops home) ---------- */
  const q0 = new T9.Quaternion(), q1 = new T9.Quaternion(), ax = new T9.Vector3(), UP = new T9.Vector3(0, 1, 0);
  const lay = (n, tip = 0, dx = 0, dz = 1) => { n.q.quaternion.setFromAxisAngle(UP, n.yaw); if (tip) n.q.quaternion.premultiply(q0.setFromAxisAngle(ax.set(dz, 0, -dx), tip)); };
  const slide = (n, d, m, e) => { n.s = 'slid'; n.dx = d[0]; n.dz = d[1]; n.o0 = n.o1 || 0; n.o1 = m; n.edge = e; n.su = 0; n.t = 0; };
  const sway = (n, sec) => { n.s = 'sway'; n.t = 0; n.dur = sec; };
  const fall = P9.drop = (n, by) => { const v = n.g && !n.g.up ? .16 + rnd(.12) : .38 + rnd(.3); n.s = 'air'; n.t = 0; n.n = 0; n.v = [n.dx * v, .25, n.dz * v]; n.w = new T9.Vector3(n.dz, 0, -n.dx).multiplyScalar(rnd(4.5, 7)); n.end = null; n.by = by || 0; n.y0 = n.y; };
  const back = P9.back = (n, how) => { if (n.s === 'rest' || n.s === 'back') return; const h = TN.home(n); if (!h) return; n.s = 'back'; n.t = 0; n.bk = { x: n.q.position.x, y: n.q.position.y - n.d.h / 2, z: n.q.position.z, h, q: n.q.quaternion.clone(), d: .42 + .08 * hyp(h.x - n.x, h.z - n.z) }; n.o1 = 0; if (n.g) n.g.lost = how || 1; n.g = null; };
  P9.lost = n => { if (n.g) n.g.lost = 1; };
  const lies = n => n.d.h > n.d.r * 1.35 || n.d.round;
  P9.fall = (n, dt) => {
    n.t += dt; const d = n.d, K = n.k;
    if (n.s === 'slid') { n.su = Math.min(1, n.su + dt * 7); const u = n.su * (2 - n.su), o = n.o0 + (n.o1 - n.o0) * u, h = TN.home(n); if (!h) return; n.x = h.x + n.dx * o; n.z = h.z + n.dz * o; n.y = h.y; n.yaw = h.yaw + o * 1.6; n.q.position.set(n.x, n.y + d.h / 2, n.z); lay(n, sin(n.su * PI) * .09, n.dx, n.dz); if (!n.g || n.g.end) { if (n.t > 1.6) back(n); } }
    else if (n.s === 'sway') { const u = n.t / n.dur, a = sin(n.t * (9 - u * 3.5)) * (.07 + u * .17) + u * u * .16; n.tip = a; n.q.position.set(n.x + n.dx * sin(a) * d.h * .5, n.y + d.h / 2 * cos(a) + Math.abs(sin(a)) * d.r * .35, n.z + n.dz * sin(a) * d.h * .5); lay(n, a, n.dx, n.dz); const f = Math.floor(n.t * (9 - u * 3.5) / PI); if (f !== n.fq) { n.fq = f; if (seen(n.x, n.z)) hit(n.d.kind, .1 + u * .12); } if (n.t >= n.dur) { fall(n, n.g ? n.g.c.id : 0); if (n.g) n.g.fell = 1; } }
    else if (n.s === 'air' || n.s === 'floor') {
      const v = n.v, p = n.q.position, gy = H.gy ? H.gy(p.x, p.z) : 0; if (n.s === 'floor' && n.still) { if (n.t > n.stay && !(n.g && !n.g.end)) back(n, 'self'); return; }
      const air = n.s === 'air'; if (air) v[1] -= 8.6 * dt; let x = p.x + v[0] * dt, z = p.z + v[2] * dt, y = p.y + v[1] * dt;
      if (n.y0 - y > .12 || !air) { const w = H.hit(x, z, d.r * .9); if (w) { x += w[0] * Math.min(w[2], .05); z += w[1] * Math.min(w[2], .05); const o = v[0] * w[0] + v[2] * w[1]; if (o < 0) { v[0] -= 1.5 * o * w[0]; v[2] -= 1.5 * o * w[1]; } } if (!H.isOpen(x, z)) { x = p.x; z = p.z; v[0] *= -.4; v[2] *= -.4; } }
      /* how high the middle is above the floor: half the height when it stands, the radius when it lies */
      ax.set(0, 1, 0).applyQuaternion(n.q.quaternion); const up = Math.abs(ax.y), low = gy + up * d.h / 2 + Math.sqrt(Math.max(0, 1 - up * up)) * d.r * .92;
      if (air) {
        const l = n.w.length(); if (l > .01) n.q.quaternion.premultiply(q0.setFromAxisAngle(ax.copy(n.w).divideScalar(l), l * dt));
        if (n.end) n.q.quaternion.slerp(n.end, 1 - Math.exp(-dt * 11));
        if (y <= low && v[1] < 0) {
          const h = -v[1]; y = low; n.n++; if (seen(x, z)) hit(d.kind, clamp(h / 3.4, .06, 1)); if (n.n === 1) landed(n, x, z, h);
          v[1] = h * K.b * rnd(.8, 1.15); v[0] = v[0] * .7 + (n.n < 3 ? rnd(-.18, .18) : 0); v[2] = v[2] * .7 + (n.n < 3 ? rnd(-.18, .18) : 0); n.w.multiplyScalar(.35);
          if (!n.end) { /* from here it turns towards the way it will lie, across to where it rolls */ n.stand = n.up9 = rnd() < .05; const a = Math.atan2(v[0], v[2]) + PI / 2 + rnd(-.35, .35); n.ra = a; if (n.stand || !lies(n)) n.end = new T9.Quaternion().setFromAxisAngle(UP, n.yaw + rnd(-1, 1)); else n.end = new T9.Quaternion().setFromAxisAngle(ax.set(cos(a), 0, -sin(a)), PI / 2 * (rnd() < .5 ? 1 : -1)).multiply(q1.setFromAxisAngle(UP, rnd(6.28))); }
          if (v[1] < .42) { v[1] = 0; n.s = 'floor'; n.t = 0; n.still = 0; n.stay = rnd(110, 170); n.kick = 0; n.wob = 1; }
        }
      } else {
        /* rolling: it turns round its own long axis while it runs out */
        const sp = hyp(v[0], v[2]), f = Math.exp(-dt * K.f * (n.stand || !lies(n) ? 3 : 1)); v[0] *= f; v[2] *= f; y = low; if (n.end && n.t < .35) n.q.quaternion.slerp(n.end, 1 - Math.exp(-dt * 16)); if (lies(n) && !n.stand) { n.q.quaternion.premultiply(q0.setFromAxisAngle(ax.set(v[2], 0, -v[0]).normalize(), sp * dt / (d.r * .95))); if (!d.round) { /* the long side stays flat on the floor */ ax.set(0, 1, 0).applyQuaternion(n.q.quaternion); const e = ax.y, q = q1.setFromUnitVectors(ax, new T9.Vector3(ax.x, ax.y * Math.exp(-dt * 14), ax.z).normalize()); if (Math.abs(e) > .002) n.q.quaternion.premultiply(q); } }
        if (sp < .035 && n.t > .4) { n.still = 1; n.t = 0; done(n); }
      }
      p.set(x, y, z); n.x = x; n.z = z; n.y = y - d.h / 2;
    } else if (n.s === 'back') { const b = n.bk, u = clamp(n.t / b.d), e = u * u * (3 - 2 * u), h = b.h; n.x = b.x + (h.x - b.x) * e; n.z = b.z + (h.z - b.z) * e; const y = b.y + (h.y - b.y) * e + sin(u * PI) * (.12 + Math.abs(h.y - b.y) * .22); n.q.position.set(n.x, y + d.h / 2, n.z); q1.setFromAxisAngle(UP, h.yaw + (1 - e) * 6.28 * (Math.abs(h.y - b.y) > .1 ? 1 : 0)); n.q.quaternion.copy(b.q).slerp(q1, clamp(u * 1.5)); if (u >= 1) { TN.rest(n); n.pop = .55; if (seen(n.x, n.z)) hit(d.kind, .3); } }
  };

  /* ---------- the book of gravity: S.tg = { n falls, s saved, u landed standing, c { cat id: falls }, t { thing: falls }, f { thing: name of the first cat }, m milestones paid } ---------- */
  const book = P9.book = () => { const s = S(); return s.tg || (s.tg = { n: 0, s: 0, u: 0, c: {}, t: {}, f: {}, m: 0 }); };
  P9.STEPS = [[1, 60, 'Erstes Experiment'], [10, 150, 'Zehn Experimente'], [25, 300, 'Lehrling der Schwerkraft'], [60, 700, 'Meister der Schwerkraft'], [120, 1500, 'Professor der Schwerkraft'], [250, 3000, 'Das Gesetz der fallenden Katze'], [500, 6000, 'Die Schwerkraft persönlich']];
  const SAY = [(c, i) => `${i}: runtergeschubst von ${c.name}. Klappt jedes Mal.`, (c, i) => `Erst ein Blick zu dir, dann ein Stups, und unten liegt: ${i}. Das war ${c.name}.`, (c, i) => `${i} liegt auf dem Boden. ${c.name} war gar nicht in der Nähe.`, (c, i) => `Kann das fliegen? ${c.name} hat es ausprobiert. ${i}: leider nein.`, (c, i) => `${c.name} hat ein bisschen Platz geschaffen.`, (c, i) => `Die Schwerkraft geht noch. Getestet von ${c.name}, Testobjekt: ${i}.`];
  const landed = (n, x, z, h) => {
    const c = G.cat(n.by), s = S(), b = book(), d = n.d; W.burst('puff', x, .05, z, 4, { s: .13, g: 0 }); if (d.snd && seen(x, z)) setTimeout(() => hit(d.snd), d.snd === 'duck' ? 0 : 90); n.told = 0;
    if (!c) return; b.n++; b.c[c.id] = (b.c[c.id] || 0) + 1; const first = !b.t[d.id]; b.t[d.id] = (b.t[d.id] || 0) + 1; if (first) { b.f[d.id] = c.name; if (G.few('tn1', 4)) G.gain(10, 'Finds'); } c.n.fun = Math.min(100, c.n.fun + 14); G.emit('tnfall', { c, d, n, first });
    if ((W.simSpeed || 1) < 2 && !(P9.quiet > s.day)) { P9.quiet = s.day + .12; G.toast(pick(SAY)(c, G.low(d.n)), 'info', c.id); }
    for (const [k, r, t] of P9.STEPS) if (b.n >= k && b.m < k) { b.m = k; const p = Math.round(r * (1 + s.lvl * .12)); G.earn(p, 'Goals'); setTimeout(() => G.toast(`Buch der Schwerkraft: ${t}. ${G.money(p)} Münzen für die Wissenschaft.`, 'good'), 1600); }
    react(n, c, x, z);
  };
  const done = n => { if (n.stand && !n.told) { n.told = 1; book().u++; W.burst('spark', n.x, .16, n.z, 8, { s: .16 }); if ((W.simSpeed || 1) < 2) G.toast(`${G.low(n.d.n)} ist auf den Füßen gelandet. Wie eine Katze.`, 'good'); } };

  /* ---------- the others: a loud thing frightens the shy ones, the bold ones come and have a look ---------- */
  const react = (n, by, x, z) => {
    const R = H.roomAt(x, z), l = n.k.l * (n.d.snd === 'ring' ? 1.3 : 1); let k = 0; for (const c of S().cats) { const a = AG.get(c.id); if (!a || c.away || c === by || G.age(c) < 1.75 || hyp(a.x - x, a.z - z) > 2.8 || H.roomAt(a.x, a.z) !== R || !K9.free(a)) continue; const b = G.brain(c).bold - (c.traits.includes('shy') ? .2 : 0);
      if (l > .4 && rnd() < clamp(l * (.75 - b) * 1.25)) { start('n9jolt', [a], { n, x, z }); if (++k > 2) break; } else { a.look = [x, .08, z]; if (a.st === 'do' && !(a.it && a.y > .02)) a.yaw2 = Math.atan2(x - a.x, z - a.z); } }
  };
  T.n9jolt = {
    begin(g) { const a = g.l[0]; g.h = rnd(.1, .19); let bv = -9; for (let i = 0; i < 16; i++) { const an = rnd(6.28), r = rnd(1.1, 2.6), x = a.x + sin(an) * r, z = a.z + cos(an) * r; if (!H.isOpen(x, z) || !H.free(x, z) || H.roomAt(x, z) !== H.roomAt(a.x, a.z) || H.hit(x, z, .16)) continue; const v = hyp(x - g.x, z - g.z) + rnd(.5); if (v > bv) { bv = v; g.to = [x, z]; } } set(g, 'up', .34); }, out: () => ['idle', rnd(2, 4)],
    step(g, dt) { const a = g.l[0], k = a.kx9; k.h = 0; k.air = 0; k.hop = null; if (g.s === 'up') { a.pose = 'kstart'; k.brush = 1; K9.arc(a, g.u / g.d, g.h, 0); if (g.u >= g.d) set(g, g.to ? 'run' : 'look', g.to ? 4 : 1.6); } else if (g.s === 'run') { a.pose = 'flee'; k.brush = Math.max(.35, k.brush - dt * .4); a.look = null; const r = walk(a, g.to[0], g.to[1], 2.5, dt, .12); if (r || g.u > g.d) set(g, 'look', rnd(1.6, 2.6)); } else { k.brush = Math.max(0, k.brush - dt * .7); halt(a, dt); face(a, g, dt, 7); a.look = [g.x, .08, g.z]; a.pose = 'crouch'; if (g.u > g.d) over(g); } }
  };

  /* ---------- after it: a rolling thing has to be caught, patted, and sent off again ---------- */
  T.n9bat = {
    begin(g) { g.m = 1 + (rnd() < .7 ? 1 : 0) + (rnd() < .45 ? 1 : 0); g.n9 = 0; g.lf = g.c.sex === 'm' ? rnd() < .72 : rnd() < .3; set(g, 'go', 7); }, out: () => pick([['groom', rnd(2.5, 4)], ['idle', rnd(1.5, 3)], ['loaf', rnd(4, 8)]]),
    step(g, dt) {
      const a = g.l[0], n = g.n, k = a.kx9, s = G.bulk(g.c), D = hyp(n.x - a.x, n.z - a.z), P = { x: n.x, z: n.z }, w = .27 * s + n.d.r * .8; k.p9 = 0; k.l9 = g.lf; k.h = 0; if (n.s !== 'floor' && n.s !== 'air' || g.t > 16) return over(g); a.look = [n.x, .06, n.z]; X.up(g.c.n, 'fun', 5 * dt);
      if (g.s === 'go') { if (D > w * 1.12) { a.pose = D > 1 ? 'walk' : 'sneak'; const u = (D - w) / D, r = walk(a, a.x + (n.x - a.x) * u, a.z + (n.z - a.z) * u, D > 1 ? 2.1 : 1.1, dt, .05); if (r < 0 || g.u > g.d) return over(g); } else { halt(a, dt); set(g, 'eye', rnd(.25, .7)); } }
      else if (g.s === 'eye') { halt(a, dt); face(a, P, dt, 10); a.pose = g.u % .9 < .45 ? 'n9pat' : 'kwig'; if (g.u > g.d) { if (D > w * 1.4) set(g, 'go', 5); else set(g, 'hit', .3); } }
      else if (g.s === 'hit') { halt(a, dt); face(a, P, dt, 6); a.pose = 'n9pat'; const u = g.u / g.d; k.p9 = u < .4 ? u / .4 : 1 - (u - .4) / .6; if (u > .36 && !g.x) { g.x = 1; const q = rnd(.65, 1.15) * (n.k.f > 2 ? .6 : 1), an = Math.atan2(n.x - a.x, n.z - a.z) + rnd(-.45, .45); n.v = [sin(an) * q, 0, cos(an) * q]; n.s = 'floor'; n.still = 0; n.t = .3; n.stand = 0; if (lies(n)) n.end = null; hit(n.d.kind, .22); } if (g.u > g.d) { g.n9++; if (g.n9 >= g.m) return over(g); set(g, 'go', 5); } }
    }
  };

  /* ---------- where a cat can stand to reach a thing ---------- */
  const reachUp = c => [0, 0, .5, .95, 1.32, 1.32][K9.stage(c)], open = (x, z, R) => H.isOpen(x, z) && H.free(x, z) && H.roomAt(x, z) === R;
  /* what belongs to the table itself and stands on it (a vase, a lamp, the sides of a shelf): points a cat cannot sit in. Read from the model once per kind of piece */
  const own = {}, OV = new T9.Vector3(), OA = new T9.Vector3(), OB = new T9.Vector3(), OM = new T9.Matrix4();
  const things = it => {
    if (own[it.id]) return own[it.id]; const g = W.itemModels.get(it.uid); if (!g) return []; const top = TN.places(it.id).map(p => p.b).filter((b, i, l) => l.indexOf(b) === i), C = new Set(); g.updateWorldMatrix(true, true); OM.copy(g.matrixWorld).invert();
    const mark = v => { for (let i = 0; i < top.length; i++) { const b = top[i]; if (v.y > b[0] + .03 && v.y < b[0] + .4 && Math.abs(v.x - (b[5] || 0)) < b[1] + .06 && Math.abs(v.z - (b[6] || 0)) < b[2] + .06) C.add(i + ',' + Math.round(v.x / .04) + ',' + Math.round(v.z / .04)); } };
    g.traverse(o => { if (!o.isMesh || !o.geometry.attributes.position) return; const P = o.geometry.attributes.position, X9 = o.geometry.index, n = X9 ? X9.count : P.count, M = new T9.Matrix4().multiplyMatrices(OM, o.matrixWorld), at = (i, v) => v.fromBufferAttribute(P, X9 ? X9.getX(i) : i).applyMatrix4(M); for (let i = 0; i + 2 < n; i += 3) { at(i, OV); at(i + 1, OA); at(i + 2, OB); mark(OV); const l = OV.distanceTo(OA), k = Math.min(12, Math.ceil(Math.max(l, OA.distanceTo(OB)) / .05)); for (let a = 1; a < k; a++) { mark(OM.v9 = (OM.v9 || new T9.Vector3()).lerpVectors(OV, OA, a / k)); mark(OM.v9.lerpVectors(OA, OB, a / k)); mark(OM.v9.lerpVectors(OB, OV, a / k)); } } });
    return own[it.id] = [...C].map(t => { const q = t.split(','); return [top[q[0]], q[1] * .04, q[2] * .04]; });
  };
  /* plan: { d where it is pushed to, m how far to the edge, up: the cat is on the furniture (p place there, w where it jumps from) or stands on the floor in front (p) } */
  P9.plan = (n, c, a) => {
    const it = n.it, p = n.p, d = n.d, s = G.bulk(c); if (!it || p.safe) return null; const R = H.roomAt(a.x, a.z), b = p.b, bx = b[5] || 0, bz = b[6] || 0;
    const O9 = things(it), seg = (px, pz, ax, az, bx, bz) => { const dx = bx - ax, dz = bz - az, u = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1)); return hyp(px - ax - dx * u, pz - az - dz * u); }, L = (x, z) => { const w = H.local(it, [x, 0, z]); return [w[0], w[2]]; }, l = [], others = TN.on(it.uid).filter(r => r !== n.r).map(r => TN.places(it.id)[r.o]).filter(q => q && Math.abs(q.y - p.y) < .05);
    for (const [dx, dz, m] of [[0, 1, bz + b[2] - p.z], [0, -1, p.z - bz + b[2]], [1, 0, bx + b[1] - p.x], [-1, 0, p.x - bx + b[1]]]) {
      if (m > .62) continue; const e = [p.x + dx * (m + .26), p.z + dz * (m + .26)], ew = L(...e); if (!H.isOpen(...ew) || H.roomAt(...ew) !== R || H.hit(ew[0], ew[1], .04)) continue; if (others.some(q => Math.abs((q.x - p.x) * dz) + Math.abs((q.z - p.z) * dx) < .12 && (q.x - p.x) * dx + (q.z - p.z) * dz > 0)) continue;
      const D = L(dx, dz), O = L(0, 0), dir = [D[0] - O[0], D[1] - O[1]], far = .25 * s + d.r * .75;
      /* on top: behind it, or beside it on a narrow board */
      if (p.y <= reachUp(c) && p.free > .34 + .3 * s) for (const [ox, oz, w] of [[-dx, -dz, 0], [dz, dx, .3], [-dz, -dx, .3]]) { const x = p.x + ox * far, z = p.z + oz * far, sx = b[1] - Math.abs(x - bx), sz = b[2] - Math.abs(z - bz), rx = x + ox * .17 * s, rz = z + oz * .17 * s; if (sx < .03 || sz < .03 || Math.abs(rx - bx) > b[1] + .02 || Math.abs(rz - bz) > b[2] + .02 || O9.some(o => o[0] === b && seg(o[1], o[2], x, z, rx, rz) < .075 * s) || others.some(q => hyp(q.x - x, q.z - z) < .15 * s + .07)) continue; const pw = L(x, z); let g = null, gv = 9; for (let i = 0; i < 26; i++) { const an = i * 2.4, r = .4 + i * .034, gx = pw[0] + sin(an) * r, gz = pw[1] + cos(an) * r; if (!open(gx, gz, R) || H.hit(gx, gz, .13 * s)) continue; const v = r + hyp(gx - a.x, gz - a.z) * .06; if (v < gv) { gv = v; g = [gx, gz]; } } if (g) l.push({ d: dir, m, up: 1, p: pw, w: g, v: w + gv * .5 + m + (dz < 0 ? .3 : 0) + rnd(.25) }); }
      /* from the floor, right in front of the edge */
      { const hh = p.y / s; if (hh > .16 && hh < .8) for (const w of [.2, .25, .3, .35]) { const gap = w * s; if (m + gap > .1 + .36 * s + d.r) break; const f = L(p.x + dx * (m + gap), p.z + dz * (m + gap)); if (!H.isOpen(f[0], f[1]) || H.roomAt(f[0], f[1]) !== R || H.hit(f[0], f[1], .1 * s)) continue; /* the way ends a small step before it, where the floor is free */ let o = null; for (let e = 0; e < .42 && !o; e += .06) { const q = [f[0] + dir[0] * e, f[1] + dir[1] * e]; if (open(q[0], q[1], R)) o = q; } if (!o) continue; l.push({ d: dir, m, up: 0, hh, r9: w - .2, p: f, w: o, v: .5 + m + (dz < 0 ? .3 : 0) + rnd(.25) }); break; } }
    }
    return l.sort((x, y) => x.v - y.v)[0] || null;
  };

  /* ---------- the great experiment ---------- */
  const eye = a => { const q = W.C && W.C.position; if (q) a.look = [q.x, q.y, q.z]; }, away = g => { const n = g.n; if (n && n.g === g) { n.g = null; if (n.s === 'slid' || n.s === 'sway') back(n); } };
  T.n9push = {
    begin(g) { const q = g.q9; g.up = 0; g.ix = [g.n.it.x, g.n.it.z, g.n.it.r]; g.n.g = g; g.o = 0; g.lf = g.c.sex === 'm' ? rnd() < .72 : rnd() < .3; g.k9 = 2 + (rnd() < .55 ? 1 : 0) + (g.c.traits.includes('elegant') ? 1 : 0); g.i = 0; g.need = Math.max(.02, q.m); set(g, 'go', 9); },
    out: (a, w) => w === 'huff' ? ['groom', rnd(3, 5)] : ['idle', rnd(1, 2)],
    step(g, dt) {
      const a = g.l[0], n = g.n, q = g.q9, c = g.c, k = a.kx9, s = G.bulk(c), h = n.p ? n.p.y + (G.liftOf ? G.liftOf(n.it) : 0) : 0, it = n.it; k.air = 0; k.pit = 0; k.hop = null; k.p9 = 0; k.l9 = g.lf; k.w9 = q.up ? (q.d[0] * cos(a.yaw) - q.d[1] * sin(a.yaw)) : 0; if (Math.abs(k.w9) < .5) k.w9 = 0; k.e9 = q.hh || .5; k.r9 = q.r9 || 0; k.h = g.up ? g.h9 : 0; if (g.s !== 'go') { a.v = 0; a.path = null; }
      const gone = !it || it.x !== g.ix[0] || it.z !== g.ix[1] || it.r !== g.ix[2] || W.build && W.build.it === it || N.get(n.r) !== n; if (gone && g.s !== 'down' && g.s !== 'hop2') { away(g); if (!g.up) return over(g); return set(g, 'down', .25); }
      const P = { x: n.q.position.x, z: n.q.position.z }, step = (p, v) => { const k = Math.min(1, dt * v); a.x += (p[0] - a.x) * k; a.z += (p[1] - a.z) * k; }, sit = () => { if (g.up) { a.x = q.p[0]; a.z = q.p[1]; } else step(q.p, 5); }, base = q.up ? 'n9stare' : 'n9up';
      /* saved, or caught: looks away and washes */
      if (g.lost && !['huff', 'down', 'hop2', 'go', 'aim', 'leap'].includes(g.s)) { if (n.g === g) n.g = null; set(g, 'huff', rnd(1.5, 2.2)); }
      if (g.s === 'go') { a.look = [P.x, h, P.z]; a.pose = 'walk'; const r = walk(a, q.w[0], q.w[1], hyp(q.w[0] - a.x, q.w[1] - a.z) > 1.5 ? 1.1 : .8, dt, .05); if (r < 0 || g.u > g.d || g.lost) { away(g); return over(g); } if (r) set(g, 'aim', q.up ? rnd(.5, .9) : .35); }
      else if (g.s === 'aim') { halt(a, dt); a.look = [P.x, h + .06, P.z]; face(a, q.up ? { x: q.p[0], z: q.p[1] } : P, dt, 8); a.pose = q.up ? g.u > g.d - .3 ? 'ready' : 'peer' : 'stand'; if (g.u > g.d) { if (q.up) { g.f = [a.x, a.z]; g.D = hyp(q.p[0] - a.x, q.p[1] - a.z); g.up = 1; g.h9 = 0; G.emit('jump', { c, h }); set(g, 'leap', .36 + h * .2); } else set(g, 'sniff', rnd(.8, 1.4)); } }
      else if (g.s === 'leap') { const u = clamp(g.u / g.d), t = .1 + .1 * s; a.x = g.f[0] + (q.p[0] - g.f[0]) * u; a.z = g.f[1] + (q.p[1] - g.f[1]) * u; g.h9 = h * (1 - (1 - u) * (1 - u)) + sin(u * PI) * t; k.h = g.h9; k.air = u < 1 ? 1 : 0; k.pit = u < 1 ? (.75 - u * 1.25) * -.62 * Math.min(1, u / .12) : 0; k.hop = u < 1 ? [k.h, g.D * u, Math.max(0, k.h - h), g.D * (1 - u), u] : null; a.pose = u < .62 ? 'jump' : 'alight'; spin(a, Math.atan2(q.p[0] - g.f[0], q.p[1] - g.f[1]), dt, 14); if (u >= 1) { g.h9 = h; k.h = h; thud(a, .12); set(g, 'sniff', rnd(1, 1.7)); } }
      else if (g.s === 'sniff') { sit(); face(a, P, dt, 7); a.look = [P.x, h + n.d.h * .5, P.z]; a.pose = q.up ? 'n9sniff' : 'n9up'; if (g.u > g.d) set(g, 'stare', rnd(.9, 1.6)); }
      else if (g.s === 'stare') { sit(); eye(a); a.pose = base; if (g.u > .5 && !g.x) { g.x = 1; if (rnd() < (c.traits.includes('chatty') ? .8 : .22)) mew(a, 'mew', .4); } if (g.u > g.d) set(g, 'pat', .5); }
      else if (g.s === 'pat') { sit(); face(a, P, dt, 5); a.look = [P.x, h + n.d.h * .35, P.z]; a.pose = q.up ? 'n9pat' : 'n9up'; const u = g.u / g.d; k.p9 = u < .36 ? Math.pow(u / .36, 1.6) : u < .52 ? 1 : 1 - (u - .52) / .48; if (u > .33 && !g.x) { g.x = 1; g.i++; const last = g.i >= g.k9; g.o = last ? g.need : g.need * (g.i / g.k9) * rnd(.82, 1); slide(n, q.d, g.o, last); hit(n.d.kind, .16); }
        if (g.u > g.d) { if (g.i >= g.k9) { n.x = P.x; n.z = P.z; const e = book(); sway(n, (e.n + e.s < 4 ? 2.5 : 1.7) + rnd(.3)); set(g, 'edge', 9); } else set(g, 'wait', rnd(.35, .95)); } }
      else if (g.s === 'wait') { sit(); if (g.u < .2 || g.i % 2) a.look = [P.x, h, P.z]; else eye(a); a.pose = base; if (g.u > g.d) set(g, 'pat', .5); }
      else if (g.s === 'edge') { sit(); a.look = [P.x, h, P.z]; face(a, P, dt, 5); a.pose = q.up ? 'n9pat' : 'n9up'; if (g.fell) set(g, 'look', rnd(1.5, 2.3)); else if (g.u > g.d) { away(g); set(g, 'huff', 1.5); } }
      else if (g.s === 'look') { if (g.up) { /* one step to the edge, and the head goes down after it */ a.x += (q.p[0] + q.d[0] * .04 - a.x) * dt * 5; a.z += (q.p[1] + q.d[1] * .04 - a.z) * dt * 5; } else { /* it takes a step back, so that nothing falls on its toes */ if (!g.bk) { g.bk = q.w; for (const e of [.12, .22, .3]) { const x = q.w[0] + q.d[0] * e, z = q.w[1] + q.d[1] * e; if (open(x, z, H.roomAt(a.x, a.z)) && !H.hit(x, z, .13 * s)) g.bk = [x, z]; } } step(g.bk, 9); } face(a, P, dt, 7); a.look = [P.x, .06, P.z]; a.pose = g.up ? 'n9look' : g.u < .3 ? 'crouch' : 'sit'; if (g.u > .5 && !g.x) { g.x = 1; if (rnd() < .4) mew(a, 'trill', .4); } if (g.u > g.d) { if (n.g === g) n.g = null; g.play = 1; if (g.up) set(g, 'down', rnd(.2, .5)); else return this.end(g, a, n); } }
      else if (g.s === 'huff') { if (g.up) sit(); else step(q.w, 4); a.look = null; a.pose = g.u < .9 ? 'n9huff' : 'groom'; if (g.u > g.d) { if (g.up) set(g, 'down', .3); else return over(g, 'huff'); } }
      else if (g.s === 'down') { a.pose = g.u > g.d - .25 ? 'lean' : 'sit'; if (!g.to) { let bv = 9; for (let i = 0; i < 40; i++) { const an = i * 2.4, r = .42 + i * .03, x = a.x + sin(an) * r, z = a.z + cos(an) * r; if (!H.isOpen(x, z) || !H.free(x, z) || H.roomAt(x, z) !== H.roomAt(a.x, a.z)) continue; const v = r + (H.hit(x, z, .15 * s) ? .7 : 0) + (hyp(x - P.x, z - P.z) < .22 ? .6 : 0); if (v < bv) { bv = v; g.to = [x, z]; } } if (!g.to) g.to = [q.w[0], q.w[1]]; } a.look = [g.to[0], 0, g.to[1]]; face(a, { x: g.to[0], z: g.to[1] }, dt, 9); if (g.u > g.d) { g.f = [a.x, a.z]; g.D = hyp(g.to[0] - a.x, g.to[1] - a.z); g.y1 = g.h9; set(g, 'hop2', .3 + g.h9 * .22); } }
      else if (g.s === 'hop2') { const u = clamp(g.u / g.d); a.x = g.f[0] + (g.to[0] - g.f[0]) * u; a.z = g.f[1] + (g.to[1] - g.f[1]) * u; g.h9 = g.y1 * (1 - u * u) + sin(u * PI) * .05; k.h = g.h9; k.air = u < 1 ? 1 : 0; k.pit = u < 1 ? .5 * sin(u * PI * .8) : 0; k.hop = u < 1 ? [Math.max(0, g.y1 - k.h), g.D * u, k.h, g.D * (1 - u), u] : null; a.pose = u < .5 ? 'jump' : 'alight'; spin(a, Math.atan2(g.to[0] - g.f[0], g.to[1] - g.f[1]), dt, 12); if (u >= 1) { g.up = 0; k.h = 0; thud(a, g.y1); if (g.play) return this.end(g, a, n); over(g, g.lost ? 'huff' : 0); } }
    },
    /* and then: after it! */
    end(g, a, n) { over(g); a.kc9 = 0; if (n.s !== 'floor' && n.s !== 'air') return; const c = g.c, l = [[a, c], ...S().cats.filter(x => x !== c && !x.away).map(x => [AG.get(x.id), x])].filter(([b, x]) => b && K9.free(b) && K9.stage(x) > 1 && hyp(b.x - n.x, b.z - n.z) < 3 && H.roomAt(b.x, b.z) === H.roomAt(n.x, n.z)); for (const [b, x] of l) { const p = [0, 0, .75, .8, .6, .32][K9.stage(x)] * (x.traits.includes('playful') ? 1.4 : x.traits.includes('lazy') ? .4 : 1) * (n.k.f > 2 ? .5 : 1); if (rnd() < p) { b.kc9 = 0; start('n9bat', [b], { c: x, n }); return; } } }
  };

  /* ---------- who does it, and when ---------- */
  const WILD = { ben: 1.8, sav: 1.7, aby: 1.7, som: 1.6, sia: 1.6, ori: 1.6, bal: 1.4, cha: 1.6, oci: 1.5, tgr: 1.4, chi: 1.6, mau: 1.4, bur: 1.4, ton: 1.4, sga: 1.4, crx: 1.5, rex: 1.6, van: 1.4, srg: 1.6, jbt: 1.4, sok: 1.6, lyk: 1.3, bom: 1.2, per: .35, exo: .4, him: .4, rag: .5, rgm: .5, bsh: .55, blh: .5, fol: .5, chx: .6, slk: .6, bir: .7, rus: .8, neb: .7, min: .6, bml: .8 }, TR = { playful: 1.5, curious: 1.6, chatty: 1.15, elegant: .9, greedy: 1, cuddly: .8, shy: .4, calm: .5, lazy: .35 };
  /* how much a cat likes to do it: age first, then what it is like, then the breed, then how bored it is */
  P9.urge = c => { const t = K9.stage(c), g = G.age(c); let w = [0, 0, .55, 1.6, 1.35, .75][t]; if (t === 5 && g > 120) w *= .6; for (const k of c.traits) w *= TR[k] || 1; w *= WILD[c.breed] || 1; return w * (c.n.fun < 40 ? 1.6 : c.n.fun > 85 ? .5 : 1); };
  const can = c => { const a = AG.get(c.id); return a && !c.away && !c.pen && !c.nw && K9.stage(c) > 1 && K9.free(a) && !(a.kc9 > K9.now()) && !c.court && !c.preg && !a.lab && !a.e9 && !a.w9n && !a.call && c.n.energy > 28 && c.n.food > 30 ? a : null; };
  /* one try: the things you can see come first. A new thing is the most interesting one, a thing it pushed today already is an old story */
  P9.go = (id, force, thing) => {
    const s = S(), day = s.day, l = []; for (const n of N.values()) { if (n.s !== 'rest' || n.p.safe || thing && n.r.i !== thing) continue; const v = hyp(n.x - W.cam.x, n.z - W.cam.z); if (!force && v > 6) continue; l.push([n, (v < 3.5 ? 2 : 1) * (day - (n.r.d || 0) < 1.2 ? 2 : 1) * (n.d.food ? 1.2 : 1) * (n.no9 > day ? .15 : 1)]); } if (!l.length) return null;
    const C = s.cats.filter(c => (!id || c.id === id) && can(c)).map(c => [c, P9.urge(c)]); if (!C.length) return null; const R = new Map(C.map(([c]) => { const a = AG.get(c.id); return [c, H.roomAt(a.x, a.z)]; })); const T0 = [];
    for (const [c, u] of C) { const a = AG.get(c.id); for (const [n, w] of l) if (H.roomAt(n.it.x, n.it.z) === R.get(c) && hyp(a.x - n.x, a.z - n.z) < 5.5) T0.push([c, n, u * w * (.4 + rnd())]); } T0.sort((x, y) => y[2] - x[2]);
    for (const [c, n, w] of T0.slice(0, 6)) { if (!force && rnd() > clamp(w * .55, .03, .95)) continue; const a = AG.get(c.id), q = P9.plan(n, c, a); if (!q) continue; n.no9 = day + .7; return start('n9push', [a], { c, n, q9: q }); } return null;
  };
  let wait = 22; G.on('tinynew', () => { const b = S().tg; if (!b || !b.n) wait = Math.min(wait, rnd(5, 9)); });
  const tick = dt => { if (!N.size || !G.ui || !G.ui.live || (W.simSpeed || 1) > 1 || document.hidden || W.build || W.play && W.play.scene || G.ui.busy) return; if ((wait -= dt) > 0) return; wait = rnd(5, 9); if (K9.games.some(g => g.k === 'n9push' && !g.end)) return; const b = S().tg, g = P9.go(0, !b || !b.n); if (g) wait = rnd(55, 130) * clamp(9 / (3 + N.size), .6, 2); };
  { const w0 = W.update; W.update = function (dt, ...r) { const o = w0.call(this, dt, ...r); if (dt > 0) tick(dt); return o; }; }

  /* ---------- your finger ---------- */
  P9.save = n => { const b = book(), g = n.g; b.s++; G.emit('sound', 'pop'); W.burst('spark', n.q.position.x, n.q.position.y, n.q.position.z, 12, { s: .2 }); back(n, 'saved'); if (G.few('tnsv', 5)) { G.gain(6, 'Finds'); G.earn(4 + S().lvl, 'Finds'); } const c = g && g.c; if (c) { c.n.love = Math.min(100, c.n.love + 1); if (!(P9.q2 > S().day)) { P9.q2 = S().day + .25; G.toast(pick([`Gerettet! ${c.name} schaut in die andere Richtung.`, `In letzter Sekunde gerettet. ${c.name} hat nur geguckt.`, `Gerade noch rechtzeitig. ${c.name} fängt an sich zu putzen, als wäre nichts gewesen.`]), 'good', c.id); } } };
  P9.tap = n => { if (n.s === 'sway') { P9.save(n); return true; } if (n.s === 'air' || n.s === 'floor') { const l = n.s === 'floor'; back(n, 'you'); G.emit('sound', 'up'); W.burst('spark', n.x, .15, n.z, 6, { s: .16 }); if (l && G.few('tnup', 6)) G.gain(3, 'Care'); return true; } return false; };
  { const t0 = W.town.tap; W.town.tap = e => { if (W.tool === 'hand' && !G.ui.busy && !W.build) { const n = TN.under(e.clientX, e.clientY, 20); if (n && n.s !== 'rest' && n.s !== 'back' && P9.tap(n)) return true; } return t0 ? t0(e) : false; }; }
  /* stroking the cat in the middle of it: who, me? */
  { const c0 = G.calm; G.calm = c => { const a = AG.get(c.id), g = a && a.kp9; if (g && g.k === 'n9push' && g.up && !g.lost) { g.lost = 1; const n = g.n; if (n.s === 'slid' || n.s === 'sway') { if (n.s === 'sway') P9.save(n); else back(n); } return; } return c0(c); }; }
  { const d0 = G.doing; if (d0) G.doing = c => { const a = AG.get(c.id), g = a && a.kp9; if (g && g.k === 'n9push') return g.s === 'huff' ? 'War es nicht' : ['go', 'aim'].includes(g.s) ? 'Hat eine Idee' : 'Testet die Schwerkraft'; if (g && g.k === 'n9bat') return 'Spielt mit dem, was runterfiel'; if (g && g.k === 'n9jolt') return 'Hat sich erschreckt'; return d0(c); }; }
}
