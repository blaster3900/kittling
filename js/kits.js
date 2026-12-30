/* What kittens do with each other, with their mother and on their own: play fights, crab walks, boxing, chases, lessons from mum, small adventures, madness hour, and a heap of sleepers at the end.
   One part (the game) moves all its players together, so that paws really land where the other one is. Nothing here is saved and nothing here can hurt anybody. */
{
  const A = G.agents, H = G.house, X = H.api, W = G.world, { rnd, clamp, pick } = G.util, hyp = Math.hypot, S = () => G.S(), PI = Math.PI, sin = Math.sin, cos = Math.cos, s0 = Math.sign, B9 = G.BONE;
  const wrap = d => Math.atan2(sin(d), cos(d)), smooth = x => x * x * (3 - 2 * x), bulk = c => G.bulk(c), dist = (a, b) => hyp(a.x - b.x, a.z - b.z), HOLD = new Map(), GAMES = [], T = {};
  let now = 0, cur = null;

  /* ---------- the shared words with js/kits2.js ---------- */
  const CALM = { idle: 1, loaf: 1, lounge: 1, tail: 1, meow: 1, groom: 1, roll: 1, peer: 1, window: 1, tussle: 1, greet: 1 };
  const K9 = G.kits = {
    /* 0 blind baby, 1 first wobbly steps (4 to 5 weeks), 2 first play with brothers and sisters (6 to 9), 3 the wild weeks (10 to 16), 4 half grown, 5 grown up */
    stage: c => { const a = G.age(c); return a < 1.5 ? 0 : a < 2.1 ? 1 : a < 3.2 ? 2 : a < 5 ? 3 : a < G.BREED_AGE ? 4 : 5; },
    /* in the middle of a game or a job of ours */
    busy: a => !!(a && (a.kp9 || HOLD.has(a.id))),
    /* a good moment to ask this one for something new */
    free: a => { const c = a && G.cat(a.id); return !!(c && !K9.busy(a) && !c.away && !c.pen && !c.ill && !a.by && !a.load && !a.row && !a.bth && !a.hide && a.y < .02 && (a.st === 'do' || a.st === 'go') && CALM[a.k]); },
    /* holds a pose for some seconds and then goes on as before; 0 seconds ends it */
    pose: (a, name, sec = 1) => { if (!a) return; if (sec > 0) HOLD.set(a.id, { name, t: sec }); else HOLD.delete(a.id); },
    games: GAMES, T, get cur() { return cur; }
  };
  /* G.on('kitplay', ({ k, s, kits }) => …)  k: the game, s: start, pounce, squeak, chase, end */
  const tell = (g, s) => G.emit('kitplay', { k: g.k, s, kits: g.l.map(a => G.cat(a.id)).filter(Boolean) });

  /* ---------- poses ---------- */
  const PO = G.POSES, FX = G.POSEFX, SIT = PO.sit, BACK = { back: 1, fs: 1, hs: 1, sink: .012, cen: .9 }, fr9 = e => { e.fr = cur ? cur.fr : 2.7; };
  const kick = (e, t) => { const k = cur ? cur.kick : 1; e.c2 = sin(t * 23) * .1 * k; e.d2 = sin(t * 23 + .5) * .1 * k; e.c1 = sin(t * 23 + 1.4) * .03 * k; e.d1 = sin(t * 23 + 1.9) * .03 * k; };
  Object.assign(PO, {
    /* sideways, high back, bottle brush tail */
    kcrab: { ph: 1.16, ch: 1.1, arch: -.6, nk: .34, hp: .34, tp: 1.5, tc: -.16, tw: .06, puff: 1, lid: 0, ear: .55, a2: -.06, b2: -.06, c2: .08, d2: .08 },
    /* up on the hind legs with both arms out */
    kbox: { ...SIT, ph: .52, ch: 1.72, arch: -.02, nk: .06, hp: .1, a1: .5, b1: .5, a2: .14, b2: .14, a0: .01, b0: -.01, ty: .12, tp: .05, tw: .3, lid: 0, ear: .3, meta: .95, puff: .25 },
    /* on top, arms round the other one, teeth in the fur of its neck */
    kover: { ph: .96, ch: 1.42, arch: .2, nk: .8, hp: .8, a0: .05, b0: -.05, a1: .2, b1: .2, a2: .12, b2: .12, c0: .035, d0: -.035, c2: -.04, d2: -.04, tp: .5, tc: .06, tw: .4, lid: .12, ear: .35, mouth: .4 },
    /* side by side in each other's arms */
    kside: { ...BACK, arch: .22, nk: .42, hp: .4, a1: .1, b1: .1, a2: .15, b2: .15, a0: -.02, b0: .02, c1: .1, d1: .1, c2: .12, d2: .12, tp: .2, tw: .35, lid: .1, ear: .4, mouth: .35 },
    /* below, on the back: holds on with the arms and kicks with both hind legs */
    kunder: { ...BACK, arch: .2, nk: .5, hp: .42, a1: .1, b1: .1, a2: .13, b2: .13, a0: -.015, b0: .015, c1: .1, d1: .1, c2: .1, d2: .1, tp: .25, tw: .4, lid: .05, ear: .4, mouth: .4 },
    /* an invitation: flat on the back, one paw in the air */
    kbelly: { ...BACK, arch: .06, bend: .35, nk: .3, hp: .3, hr: -.3, a1: .15, b1: .08, a2: .06, b2: .02, c1: .12, d1: .12, c2: .04, d2: -.02, tp: .3, tw: .3, lid: .1 },
    kwig: { ph: .86, ch: .44, arch: -.08, nk: .02, hp: -.06, a2: .07, b2: .07, c2: .02, d2: .02, tp: .1, tc: .05, tw: .5, lid: 0, ear: .1 },
    kpounce: { ph: 1, ch: 1.05, arch: .12, fs: .8, hs: 1, a1: .14, b1: .14, a2: .22, b2: .22, c2: -.14, d2: -.14, c1: .05, d1: .05, nk: .2, hp: .25, tp: .6, tc: .05, lid: 0, ear: .25, mouth: .2 },
    /* a fright: straight up in the air with stiff legs */
    kstart: { ph: 1.1, ch: 1.1, arch: -.35, fs: 1, hs: 1, a1: .04, b1: .04, a0: .05, b0: -.05, c0: .05, d0: -.05, a2: .06, b2: .06, c2: -.06, d2: -.06, nk: 0, hp: -.1, tp: 1.4, puff: 1, lid: 0, ear: .2 },
    /* ouch: ears back, a little smaller than before */
    kouch: { ...SIT, ch: .84, arch: .3, nk: -.05, hp: -.05, ear: .85, lid: .25, tw: .02 },
    kpat: { ...SIT, ph: .4, ch: 1, arch: .16, nk: .3, hp: .4, a2: .02, b1: .24, b2: .2, ty: .2, tw: .2, lid: 0, meta: .85 },
  });
  Object.assign(FX.MO, {
    kcrab: (e, t) => { e.hy = s0(cur && cur.side || 0) * .85; e.roll = sin(t * 23) * .02; },
    kbox: (e, t) => { const w = t * 9.5 + (cur ? cur.o : 0), l = Math.max(0, sin(w)), r = Math.max(0, sin(w + 2.7)); e.a1 = l * .16 - .06; e.a2 = l * .12; e.b1 = r * .16 - .06; e.b2 = r * .12; e.ch = sin(t * 5) * .05; e.bend = sin(t * 4.1) * .16; e.hp = Math.max(0, sin(w * .5)) * .2; e.hr = sin(t * 3.7) * .2; e.mouth = Math.max(0, sin(t * 3)) * .3; },
    kover: (e, t) => { fr9(e); e.nk = sin(t * 6.5) * .1; e.hp = Math.max(0, sin(t * 6.5)) * .2; e.hr = sin(t * 5.1) * .3; e.bend = sin(t * 3.3) * .22; e.ph = sin(t * 4.3) * .05; e.mouth = sin(t * 6.5) * .3; e.a1 = Math.max(0, sin(t * 7)) * .05; e.b1 = Math.max(0, -sin(t * 7)) * .05; e.roll = sin(t * 3.3 + 1) * .1; },
    kside: (e, t) => { fr9(e); kick(e, t); e.nk = sin(t * 5.7) * .14; e.hp = Math.max(0, sin(t * 6)) * .25; e.bend = sin(t * 3.7) * .22; e.a1 = sin(t * 8) * .04; e.b1 = -sin(t * 8) * .04; e.mouth = sin(t * 6) * .3; },
    kunder: (e, t) => { fr9(e); kick(e, t); e.fr += sin(t * 3.9) * .16; e.nk = sin(t * 5.2) * .16; e.hp = Math.max(0, sin(t * 6.2)) * .25; e.bend = sin(t * 4.3) * .3; e.a1 = sin(t * 8.5) * .05; e.b1 = -sin(t * 8.5) * .05; e.a2 = sin(t * 6) * .04; e.b2 = -sin(t * 6) * .04; e.mouth = sin(t * 6.2) * .3; },
    kbelly: (e, t) => { fr9(e); e.fr += sin(t * 2.3) * .3; e.bend = sin(t * 2.3 + .8) * .35; e.a1 = sin(t * 4.2) * .06; e.a2 = Math.max(0, sin(t * 4.2 + 1)) * .08; e.c2 = sin(t * 3.1) * .03; e.d2 = -sin(t * 3.1) * .03; e.hr = sin(t * 2.3) * .2; },
    kwig: (e, t, u) => { const w = smooth(clamp(u * 2)); e.rh = sin(t * 19) * .13 * w; e.bend = sin(t * 19) * .13 * w; e.ph = sin(t * 9.5) * .02; e.c1 = Math.max(0, sin(t * 19)) * .025 * w; e.d1 = Math.max(0, -sin(t * 19)) * .025 * w; },
    kpat: (e, t) => { const k = Math.max(0, sin(t * 7.5)); e.b1 = k * .16 - .1; e.b2 = k * .05; e.hp = sin(t * 7.5) * .05; e.hr = sin(t * 1.7) * .25; },
    kouch: (e, t) => { e.hr = sin(t * 1.9) * .06; },
  });
  Object.assign(FX.RATE, { kcrab: 12, kbox: 11, kover: 11, kside: 13, kunder: 13, kbelly: 8, kwig: 11, kpounce: 26, kstart: 30, kouch: 9, kpat: 9 });
  for (const k of ['kbox', 'kouch', 'kpat']) FX.SEATED[k] = 1; FX.AIR.kpounce = FX.AIR.kstart = 1;
  /* what a game tells the body beyond the pose (a.kx9): turned over by how much, tipped forward, in the air, how thick the tail */
  { const P = G.CatModel.prototype, u0 = P.update, ROLL = { kover: 1, kside: 1, kunder: 1, kbelly: 1 }; P.update = function (dt, o) {
    const a = this.ka9, k = a && a.kx9; if (!k) { if (this.br9) { this.br9 = 0; for (let i = 0; i < 7; i++) this.bones[B9.tail + i].scale.setScalar(1); } return u0.call(this, dt, o); }
    if (k.air) o.air = 1; o.pit = k.pit; if (k.air && k.hop) o.hop = k.hop; const f = ROLL[o.pose] ? k.fr : 0; this.ex.fr = f + wrap(this.ex.fr - f); cur = k; u0.call(this, dt, o); cur = null;
    this.br9 = (this.br9 || 0) + ((k.brush || 0) - (this.br9 || 0)) * Math.min(1, dt * 11); if (this.br9 > .004) for (let i = 0; i < 7; i++) { const q = 1 + this.br9 * (.55 + .5 * sin((i + .6) / 7 * PI)); this.bones[B9.tail + i].scale.set(q, q, 1); }
  }; }

  /* ---------- taking part and leaving ---------- */
  const close = (a, d = 9) => hyp(a.x - W.cam.x, a.z - W.cam.z) < d;
  const take = (g, a) => { const c = G.cat(a.id); X.release(a); a.it = null; a.q = []; a.path = null; a.look = null; a.mate = 0; a.zoom = 0; a.fit = null; a.loose = 0; a.hop = null; a.v = 0; a.pit = 0; a.bubble = null; if (c.pen) { a.k = 'pkit'; a.tl = null; a.t = 0; a.dur = 9; } else { a.st = 'kit'; a.k = 'k' + g.k; a.t = 0; } a.kp9 = g; a.kx9 = { fr: 0, pit: 0, air: 0, h: 0, brush: 0, side: 0, kick: 0, o: rnd(6), to: null, u: 0, s: '', d: 0 }; const e = W.models.get(a.id); if (e) e.m.ka9 = a; };
  const mine = (g, a) => A.get(a.id) === a && a.kp9 === g && !a.by && (a.st === 'kit' || a.k === 'pkit' && a.st === 'do');
  /* back to its own life. k: what it does next */
  const leave = (g, a, k = 'idle', dur = rnd(1, 2.5), o) => { if (a.kp9 !== g) return; a.kp9 = null; a.kx9 = null; a.kn9 = 0; a.kc9 = now + (g.k === 'fight' ? rnd(35, 100) : rnd(8, 24)); const c = G.cat(a.id); if (!c || A.get(a.id) !== a) return; if (a.k === 'pkit') { a.k = k === 'sleep' ? 'psleep' : k === 'groom' ? 'pgroom' : 'pidle'; a.t = 0; a.dur = k === 'sleep' ? rnd(9, 16) : dur; a.tl = null; a.wig = undefined; return; } if (a.st !== 'kit') return; if (g.up && a.y > .12) { /* it was up on a table (js/push.js): it jumps down, it does not fall through */ a.st = 'do'; a.k = 'idle'; a.t = 0; a.it = null; a.look = null; a.yaw2 = a.yaw; return X.getDown(a, c, 'next'); } a.y = 0; a.look = null; a.yaw2 = a.yaw; if (!H.free(a.x, a.z) || !H.isOpen(a.x, a.z)) { const p = H.nook(a, a.x, a.z, .14); if (p) { a.x = p[0]; a.z = p[1]; } } X.here(a, k, dur, o); };
  const over = (g, why) => { if (g.end) return; g.end = 1; tell(g, 'end'); for (const a of g.l) leave(g, a, ...(T[g.k].out ? T[g.k].out(a, why) || [] : [])); };
  const start = (k, l, o = {}) => { const g = { k, l: l.slice(), t: 0, u: 0, d: 0, s: '', ...o }; for (const a of l) take(g, a); GAMES.push(g); T[k].begin && T[k].begin(g); tell(g, 'start'); return g; };
  const set = (g, s, d = 1) => { g.s = s; g.u = 0; g.d = d; g.x = 0; };
  Object.assign(K9, { start, stop: over, leave, take });

  /* ---------- small moves ---------- */
  const penOf = c => c.pen ? S().items.find(i => i.uid === c.pen) : null, okay = (a, x, z) => { const c = G.cat(a.id); return c.pen ? true : H.isOpen(x, z) && H.free(x, z) && H.roomAt(x, z) === H.roomAt(a.x, a.z); };
  const put = (a, x, z) => { const c = G.cat(a.id), it = penOf(c); if (it) { const Q = H.PEN[it.id], s = bulk(c), R = Q.x - .1 - .14 * s, Z = Q.z - .1 - .14 * s, p = H.inv(it, x, z), v = [clamp(p[0], -R, R), clamp(p[1], -Z, Z)], w = H.local(it, [v[0], 0, v[1]]); a.pl[0] = v[0]; a.pl[1] = v[1]; a.x = w[0]; a.z = w[2]; } else if (okay(a, x, z)) { a.x = x; a.z = z; } else if (okay(a, x, a.z)) a.x = x; else if (okay(a, a.x, z)) a.z = z; };
  const face = (a, b, dt, r = 7) => { const w = Math.atan2(b.x - a.x, b.z - a.z), d = wrap(w - a.yaw); a.yaw = wrap(a.yaw + clamp(d * r, -7, 7) * dt); a.yaw2 = a.yaw; a.wy = 0; return Math.abs(d); };
  const spin = (a, yaw, dt, r = 10) => { a.yaw = wrap(a.yaw + wrap(yaw - a.yaw) * (1 - Math.exp(-dt * r))); a.yaw2 = a.yaw; a.wy = 0; };
  const glide = (a, x, z, yaw, dt, r = 10) => { const k = 1 - Math.exp(-dt * r); put(a, a.x + (x - a.x) * k, a.z + (z - a.z) * k); if (yaw !== undefined) spin(a, yaw, dt, r); };
  /* walks to a place: 1 there, 0 on the way, -1 no way */
  const walk = (a, x, z, sp, dt, near = .06) => {
    const c = G.cat(a.id), k = a.kx9, d = hyp(x - a.x, z - a.z); if (d < near) { a.path = null; k.to = null; a.v = 0; return 1; }
    if (c.pen) { const v = sp * (.45 + .5 * bulk(c)) * Math.min(1, d * 5 + .2), w = Math.atan2(x - a.x, z - a.z), o = Math.abs(wrap(w - a.yaw)); a.yaw = wrap(a.yaw + clamp(wrap(w - a.yaw) * 8, -7, 7) * dt); a.v = v * clamp(1.3 - o, .1, 1); put(a, a.x + sin(a.yaw) * Math.min(d, a.v * dt), a.z + cos(a.yaw) * Math.min(d, a.v * dt)); return 0; }
    if (!k.to || !a.path || hyp(k.to[0] - x, k.to[1] - z) > .22) { const p = d < .55 && H.sees(a.x, a.z, [x, z]) ? [[a.x, a.z], [x, z]] : H.path(a.x, a.z, x, z); if (!p) return -1; if (p.length < 2) p.push([x, z]); a.path = p; a.pi = 1; a.fit = null; a.loose = 0; a.gd = 1e9; a.gt = a.bt = a.nb = a.wt = a.pt = 0; a.ck = .2; a.px = a.x; a.pz = a.z; k.to = [x, z]; }
    if (X.move(a, c, dt, sp)) { a.path = null; k.to = null; a.v = 0; return 1; } return 0;
  };
  const halt = (a, dt) => { a.v = Math.max(0, (a.v || 0) - dt * 6); a.path = null; a.kx9.to = null; };
  /* a leap in an arc: height and tip of the body. u goes 0 to 1 */
  /* a leap: u how much of it is over, hgt how high, D how far. The hind paws push off from where it began and the front paws land first (js/catrig.js) */
  const arc = (a, u, hgt, D = 0) => { const k = a.kx9, v = clamp(u); k.air = u < 1 ? 1 : 0; k.h = sin(v * PI) * hgt; k.pit = u < 1 ? -cos(v * PI) * .55 * Math.min(1, v / .14) : 0; k.hop = u < 1 ? [k.h, D * v, k.h, D * (1 - v), v] : null; };
  const mew = (a, kind = 'mew', v = .4, gap = 2.4) => { const g = a.kp9; if (g && now - (g.sd ?? -9) < gap || !close(a) || (W.simSpeed || 1) > 1 || !G.audio || !G.audio.say) return; if (g) g.sd = now; G.audio.say(G.cat(a.id), kind, v); };
  const thud = (a, h = .3) => { if (close(a)) G.emit('alight', { c: G.cat(a.id), h }); };

  /* ---------- 1. the play fight ---------- */
  const inPen = g => !!G.cat(g.l[0].id).pen, other = (g, a) => g.p === a ? g.q : g.p, sz = g => (bulk(G.cat(g.p.id)) + bulk(G.cat(g.q.id))) / 2;
  /* the place for a scuffle: in the middle of the two, but never half under a cupboard */
  const spot9 = g => { let x = (g.p.x + g.q.x) / 2, z = (g.p.z + g.q.z) / 2; if (!inPen(g)) for (let i = 0; i < 4; i++) { const h = H.hit(x, z, .16 + .3 * sz(g)); if (!h) break; x += h[0] * h[2]; z += h[1] * h[2]; } g.cx = x; g.cz = z; };
  /* closes the gap between two that face each other */
  const near2 = (g, dt, p, q, gap, s, r = 5) => { const n = dist(p, q) || .01, m = (n - gap) / 2, v = clamp(Math.abs(m) * r, 0, 1.1) * dt, ux = (q.x - p.x) / n, uz = (q.z - p.z) / n; if (Math.abs(m) > .012) { const k = Math.min(v, Math.abs(m)) * s0(m); put(p, p.x + ux * k, p.z + uz * k); put(q, q.x - ux * k, q.z - uz * k); p.v = q.v = Math.abs(k) / Math.max(dt, .001); } else p.v = q.v = 0; p.path = q.path = null; face(p, q, dt, 7); face(q, p, dt, 7); };
  /* where to run: round the next piece of furniture, else away from the hunter */
  const flee = (a, b) => { const it = G.rnd() < .7 && S().items.filter(i => { const I = G.I[i.id]; return !I.flat && !I.move && !I.roam && hyp(i.x - a.x, i.z - a.z) < 2.6 && H.roomAt(i.x, i.z) === H.roomAt(a.x, a.z); }).sort(() => G.rnd() - .5)[0]; let best = null, bv = -9; for (let k = 0; k < 14; k++) { let x, z; if (it && k < 8) { const [w, d] = H.ext(it.id, it.r), an = k * .785; x = it.x + sin(an) * (w + .5); z = it.z + cos(an) * (d + .5); } else { const an = G.rnd() * 6.28, r = 1.2 + G.rnd() * 2; x = a.x + sin(an) * r; z = a.z + cos(an) * r; } if (!okay(a, x, z) || H.hit(x, z, .16)) continue; const da = hyp(x - a.x, z - a.z), db = hyp(x - b.x, z - b.z), v = db - da * .4 + G.rnd() * .8 - (da < .9 ? 2 : 0); if (v > bv) { bv = v; best = [x, z]; } } return best; };
  const F = T.fight = {
    begin(g) { [g.p, g.q] = g.l; g.w = g.l.slice(2); const p = G.cat(g.p.id), q = G.cat(g.q.id), e = (p.n.energy + q.n.energy) / 200; g.max = rnd(15, 24) + e * 14 + (p.traits.includes('playful') ? 5 : 0) + (q.traits.includes('playful') ? 5 : 0); g.young = Math.min(K9.stage(p), K9.stage(q)) < 2 ? 1 : 0; if (g.young) g.max *= .6; set(g, 'meet', 6); },
    out(a, why) { if (why === 'nap') return ['sleep', rnd(13, 24), { sv: a.id % 2 ? 'sleepside' : 'sleepback', kn9: 1 }]; return pick([['idle', rnd(1.2, 2.4)], ['idle', rnd(1.2, 2.4)], ['shake', 1.1], ['loaf', rnd(4, 9)], ['groom', rnd(2, 4)]]); },
    step(g, dt) {
      const { p, q } = g, s = sz(g), D = dist(p, q); g.pen = inPen(g);
      for (const a of [p, q]) { const x = G.cat(a.id), k = a.kx9; X.up(x.n, 'fun', 5.5 * dt); X.up(x.n, 'energy', -.32 * dt); X.act(x, .013 * dt); k.kick = Math.max(0, k.kick - dt * 1.6); k.pit = 0; k.air = 0; k.h = 0; k.brush = 0; }
      F[g.s](g, dt, p, q, p.kx9, q.kx9, s, D); if (!g.end) for (const a of g.w) if (g.p !== a && g.q !== a) watcher(g, a, dt, s);
    },
    /* walks up to the other one, who has noticed */
    meet(g, dt, p, q, kp, kq, s, D) {
      const want = 1.35 * s + .2; if (D > want && g.u < g.d) { const n = D || 1, r = walk(p, q.x + (p.x - q.x) / n * want * .9, q.z + (p.z - q.z) / n * want * .9, D > 1.6 ? 1.7 : 1.1, dt); p.pose = D > 1.6 ? 'walkup' : 'sneak'; if (r < 0) return over(g); } else { halt(p, dt); p.pose = 'stand'; }
      halt(q, dt); q.look = p.id; p.look = q.id; if (D < 2) face(q, p, dt, 3); q.pose = g.u % 3 < 1.4 ? 'sit' : 'sitlow'; if (D <= want + .05 && g.u > .3 || g.u >= g.d) F.ask(g);
    },
    /* how to begin: it depends on who asks, and how old they are */
    ask(g) {
      const c = G.cat(g.p.id), b = G.brain(c); if (g.t > g.max) return F.close(g); if (g.young) return set(g, G.rnd() < .6 ? 'pats' : 'belly', rnd(1.6, 2.6)); const k = g.want || G.util.wpick([['crab', .3 + b.bold * 1.2], ['belly', 1.1 - b.bold * .7], ['stalk', .9], ['box', .35 + G.temper(c)], ['pats', .35]]); g.want = 0; if (k === 'crab') g.sd9 = G.rnd() < .5 ? 1 : -1; set(g, k, { crab: rnd(2.2, 3.2), belly: rnd(1.7, 2.8), stalk: 5, box: rnd(2.2, 3.6), pats: rnd(1.6, 2.8) }[k]);
    },
    /* both sit nose to nose and pat at each other */
    pats(g, dt, p, q, kp, kq, s) { near2(g, dt, p, q, .62 * s, s); p.look = q.id; q.look = p.id; p.pose = (g.u % 1.7) < 1.1 ? 'kpat' : 'crouch'; q.pose = ((g.u + .8) % 1.9) < 1 ? 'kpat' : 'sit'; if (g.u > g.d) F.tumble(g, G.rnd() < .5 ? p : q); },
    /* flat on the back in front of the other: come on then */
    belly(g, dt, p, q, kp, kq, s) { near2(g, dt, p, q, .66 * s, s, g.u < .5 ? 5 : 1.5); p.look = null; q.look = p.id; if (g.u > .35) { p.pose = 'kbelly'; kp.fr = 2.7; } else p.pose = 'crouch'; q.pose = g.u < g.d * .4 ? (g.u < .8 ? 'stand' : 'sit') : g.u < g.d - .5 ? 'kpat' : 'kwig'; if (g.u > .5 && !g.x) { g.x = 1; mew(p, 'mew', .35); } if (g.u > g.d) F.jumpOn(g, q); },
    /* sideways, stiff legs, high back: pretends to be terribly dangerous */
    crab(g, dt, p, q, kp, kq, s, D) {
      const hop = .36, n = Math.floor(g.u / hop), f = g.u / hop - n, up = f < .56 ? f / .56 : 0, away = n % 7 > 4 ? -.8 : 1, w = Math.atan2(q.x - p.x, q.z - p.z), sd = g.sd9; spin(p, w - sd * 1.32, dt, 9); p.look = null; kp.side = sd; kp.brush = 1; kp.h = sin(up * PI) * .15 * s; p.pose = 'kcrab'; p.v = 0;
      if (up > 0) { const v = (.95 * away * (D < .62 * s && away > 0 ? 0 : 1)) * s * dt, tg = .5 * s * dt * sd; put(p, p.x + sin(w) * v + cos(w) * tg, p.z + cos(w) * v - sin(w) * tg); } if (n !== g.hn) { g.hn = n; if (n % 2 === 0) thud(p, .02); }
      halt(q, dt); q.look = p.id; const bold = G.brain(G.cat(q.id)).bold; if (bold > .56 && g.u > .8) { const w2 = w + PI, h2 = (g.u + .17) / hop, m = h2 - Math.floor(h2), v = m < .56 ? m / .56 : 0; q.look = null; spin(q, w2 + sd * 1.32, dt, 8); kq.side = -sd; kq.brush = 1; kq.h = sin(v * PI) * .13 * s; q.pose = 'kcrab'; } else { face(q, p, dt, 5); q.pose = g.u < .5 ? 'stand' : bold < .3 ? 'kouch' : 'crouch'; }
      if (g.u > g.d) { const r = G.rnd(); if (r < (g.pen ? .5 : .36)) set(g, 'box', rnd(2, 3.2)); else if (r < .62) F.jumpOn(g, p); else if (!g.pen) F.run(g, bold > .5 ? p : q); else F.jumpOn(g, q); }
    },
    /* on the hind legs, both arms going */
    box(g, dt, p, q, kp, kq, s) { near2(g, dt, p, q, .6 * s, s, 9); p.look = q.id; q.look = p.id; p.pose = 'kbox'; q.pose = g.u > .25 ? 'kbox' : 'stand'; kp.brush = kq.brush = .3; if (g.u > g.d) { mew(q, 'mew', .4); F.tumble(g, G.rnd() < .5 + (G.brain(G.cat(p.id)).bold - G.brain(G.cat(q.id)).bold) * .5 ? p : q); } },
    /* creeps closer, wiggles, and off it goes. The other one is busy with something else, or pretends to be */
    stalk(g, dt, p, q, kp, kq, s, D) {
      const far = 1.25 * s + .1; halt(q, dt); if (!g.x) { g.x = 1; g.y = pick(['groom', 'sit', 'kbelly', 'sniff']); g.z = 0; } q.look = null; q.pose = g.y; if (g.y === 'kbelly') kq.fr = 2.6; p.look = q.id;
      if (!g.z) { if (D < far * .72 && !g.pen) { const n = D || 1; put(p, p.x + (p.x - q.x) / n * dt * .5, p.z + (p.z - q.z) / n * dt * .5); face(p, q, dt); p.pose = 'sneak'; p.v = .2; if (g.u > 1.2) g.z = g.u; } else if (D > far && g.u < 3.4) { p.pose = 'sneak'; walk(p, q.x, q.z, .55, dt, far * .95); } else g.z = g.u || .01; if (g.z) g.d = g.u + rnd(.8, 1.7); return; }
      halt(p, dt); face(p, q, dt, 8); p.pose = 'kwig'; if (g.u > g.d) F.jumpOn(g, p);
    },
    /* a leap onto the other one, at most a good body length or two */
    jumpOn(g, a) { const b = other(g, a); g.a = a; g.f = [a.x, a.z, dist(a, b)]; g.b9 = G.rnd(); set(g, 'leap', clamp(.24 + dist(a, b) * .12, .27, .5)); tell(g, 'pounce'); },
    leap(g, dt, p, q, kp, kq, s) {
      const a = g.a, b = other(g, a), u = clamp(g.u / g.d), miss = g.b9 < .16 && !g.young; a.look = null; b.look = a.id; a.v = 0; b.v = 0; face(a, b, dt, 12); a.pose = 'kpounce'; const n = g.f[2] || 1, e = u * (miss ? 1 : 1 - .12 * s / n), px = miss ? .55 * s : 0, dx = (b.x - g.f[0]) / n, dz = (b.z - g.f[1]) / n; put(a, g.f[0] + (b.x - g.f[0]) * e + dz * px * u, g.f[1] + (b.z - g.f[1]) * e - dx * px * u); arc(a, u, .13 + .16 * s, n * (miss ? 1 : 1 - .12 * s / n));
      if (miss) { const kb = b.kx9; kb.h = sin(clamp(u * 1.1 - .1) * PI) * .4 * s; kb.air = kb.h > .01 ? 1 : 0; kb.brush = 1; b.pose = 'kstart'; } else if (u > .5) b.pose = 'kouch';
      if (u >= 1) { thud(a, .1); if (miss) set(g, 'oops', 1.5); else F.tumble(g, a); }
    },
    /* right past the target: a roll, and everybody acts as if that had been the plan */
    oops(g, dt, p, q) { const a = g.a, b = other(g, a), k = a.kx9; if (g.u < .55) { a.pose = 'kbelly'; k.fr = -2.6 + g.u * 2; put(a, a.x + sin(a.yaw) * dt * .5 * (1 - g.u), a.z + cos(a.yaw) * dt * .5 * (1 - g.u)); } else a.pose = 'groom'; halt(b, dt); b.pose = g.u < .5 ? 'stand' : 'sit'; b.look = a.id; face(b, a, dt, 5); if (g.u > g.d + .8) { g.p = b; g.q = a; F.ask(g); } },
    /* down on the floor, in each other's arms. an: how far the pair has rolled. 0: a is on top, half a turn: a is below */
    tumble(g, a) { const b = other(g, a); g.a = a; g.b = b; spot9(g); g.an = 0; g.at = 0; g.sd8 = G.rnd() < .5 ? 1 : -1; g.yw = a.yaw; g.nx = rnd(.9, 1.7); g.rl = 0; set(g, 'wrestle', g.young ? rnd(2.4, 4) : rnd(3.4, 7)); a.kx9.fr = 0; b.kx9.fr = PI; mew(b, 'mew', .32); },
    wrestle(g, dt, p, q, kp, kq, s) {
      const { a, b } = g, ka = a.kx9, kb = b.kx9; a.kn9 = b.kn9 = 1; a.v = b.v = 0; a.path = b.path = null; a.look = b.look = null; g.nx -= dt;
      if (g.nx < 0) { g.nx = rnd(.8, 1.9); if (!g.young || G.rnd() < .5) { if (!g.rl) g.rl = G.rnd() < .5 ? 1 : -1; g.at += g.rl * PI * (Math.abs(g.at / PI % 1) > .2 || G.rnd() < .45 ? .5 : 1); } ka.kick = kb.kick = 1.3; }
      const v = g.at - g.an; g.an += clamp(v * 6, -6.2, 6.2) * dt; ka.fr = wrap(g.an); kb.fr = wrap(g.an + PI); for (const [x, k] of [[a, ka], [b, kb]]) { const h = cos(k.fr); x.pose = h > .62 ? 'kover' : h > -.62 ? 'kside' : 'kunder'; if (h < -.6 && k.kick < .15 && G.rnd() < dt * 1.6) k.kick = 1.2; }
      const lx = cos(g.yw), lz = -sin(g.yw), l = .5 * .27 * s * sin(g.an), roll = Math.abs(v) > .15 ? -s0(v) * .3 * s * dt * Math.min(1, Math.abs(v)) : 0; g.yw += sin(g.t * 1.3) * dt * .35; if (roll && okay(a, g.cx + lx * roll * 9, g.cz + lz * roll * 9)) { g.cx += lx * roll; g.cz += lz * roll; } if (!g.pen) { const h = H.hit(g.cx, g.cz, .14 + .26 * s); if (h) { g.cx += h[0] * Math.min(h[2], dt); g.cz += h[1] * Math.min(h[2], dt); } }
      const fw = k => (cos(k.fr) > 0 ? cos(k.fr) * -.03 : 0) * s, fa = fw(ka), fb = fw(kb), sx = sin(g.yw), cz = cos(g.yw); /* the one on top lies across the other, chest on chest, hind feet beside it on the floor */ const lie = (x, k, m, f9) => { const w = smooth(clamp((cos(k.fr) - .35) / .5)) * .85 * g.sd8, c = .17 * s, y = g.yw + w; glide(x, g.cx + lx * m + sx * (f9 + c) - sin(y) * c, g.cz + lz * m + cz * (f9 + c) - cos(y) * c, y, dt, 13); }; lie(a, ka, -l, fa); lie(b, kb, l, fb);
      if (g.u > g.d) { const top = cos(ka.fr) > 0 ? a : b; g.b = top === a ? b : a; g.a = top; F.apart(g); }
    },
    /* the end of a round: one was too rough, or somebody just had enough */
    apart(g) { const bold = G.brain(G.cat(g.b.id)).bold, r = G.rnd(); if (g.t < g.max && r > .74 && !g.pen) return F.run(g, g.b); if (r < .62 - bold * .25) { set(g, 'squeak', 1.5); tell(g, 'squeak'); mew(g.b, 'peep', .62, .2); } else set(g, 'part', .7); },
    split(g, dt, a, b, s) { const r = clamp(g.u / .55), n = .72 * s; if (g.u < .6) { const fx = -sin(g.yw), fz = -cos(g.yw); glide(a, g.cx + fx * n * .8, g.cz + fz * n * .8, undefined, dt, 6 * r + 1); glide(b, g.cx - fx * n * .5, g.cz - fz * n * .5, undefined, dt, 5); } else a.kn9 = b.kn9 = 0; },
    /* the squeak: too hard. Everything stops at once, that is how they learn it */
    squeak(g, dt, p, q, kp, kq, s) { const { a, b } = g; F.split(g, dt, a, b, s); a.v = b.v = 0; a.look = b.id; if (g.u < .45) { b.pose = 'kunder'; b.kx9.kick = 0; a.pose = 'stand'; } else { b.pose = 'kouch'; b.look = a.id; a.pose = g.u < .7 ? 'stand' : 'sit'; face(b, a, dt, 4); face(a, b, dt, 4); } if (g.u > g.d) set(g, 'wash', rnd(1.8, 3.2)); },
    part(g, dt, p, q, kp, kq, s) { const { a, b } = g; F.split(g, dt, a, b, s); a.v = b.v = 0; a.pose = g.u < .5 ? 'stand' : 'shake'; b.pose = g.u < .3 ? 'kbelly' : 'stand'; if (g.u > g.d) set(g, 'wash', rnd(1.4, 2.8)); },
    /* a wash, as if nothing had happened. Meanwhile the other one has an idea */
    wash(g, dt) { const { a, b } = g; a.kn9 = b.kn9 = 0; halt(a, dt); halt(b, dt); a.look = null; b.look = g.u > 1 ? a.id : null; a.pose = g.u < g.d * .5 ? 'groom' : 'washfaceR'; b.pose = g.u < .9 ? 'shake' : g.u < g.d - .5 ? (b.id % 2 ? 'sitlow' : 'groomR') : 'crouch'; if (g.u > .9) face(b, a, dt, 3); if (g.u > g.d) { if (g.t > g.max) return F.close(g); [g.p, g.q] = [b, a]; if (g.w.length && G.rnd() < .7) return F.relay(g); F.ask(g); } },
    /* round the furniture, and whoever gets caught is it */
    run(g, a) { if (g.pen) return F.jumpOn(g, a); const b = other(g, a); a.kn9 = b.kn9 = 0; g.a = a; g.b = b; g.way = null; set(g, 'chase', rnd(3.4, 6.5)); tell(g, 'chase'); },
    chase(g, dt, p, q, kp, kq, s, D) {
      const { a, b } = g; a.look = null; b.look = a.id; if (!g.way || hyp(g.way[0] - a.x, g.way[1] - a.z) < .5) { g.way = flee(a, b); if (!g.way) g.u = g.d + 1; }
      if (g.way) { if (walk(a, g.way[0], g.way[1], 2.9, dt, .3) < 0) g.way = null; a.pose = 'walk'; } if (g.u > .3) { const n = D || 1; if (D > .5 * s) walk(b, a.x - (a.x - b.x) / n * .3 * s, a.z - (a.z - b.z) / n * .3 * s, 3.05 + Math.min(.5, D * .2), dt, .1); b.pose = 'walk'; } else { halt(b, dt); face(b, a, dt); b.pose = 'kwig'; }
      if (g.u > 1.1 && D < .8 * s || g.u > g.d && D < 1.5 * s + .3) { halt(a, dt); return F.jumpOn(g, b); } if (g.u > g.d) { /* turns on the spot: now it is the other way round */ if (g.t < g.max && G.rnd() < .5 && D < 2.6) { g.p = a; g.q = b; g.want = 'crab'; F.ask(g); } else F.close(g); }
    },
    /* somebody from the edge has waited long enough: it takes the place of the one who just washed */
    relay(g) { const i = G.rnd() * g.w.length | 0, n = g.w[i]; g.w[i] = g.q; g.q.kx9.u = 0; g.q = g.p; g.p = n; if (dist(g.p, g.q) < 2) set(g, 'stalk', 5); else set(g, 'meet', 5); },
    /* and then, from one moment to the next, they are asleep */
    close(g) { const c = G.cat(g.p.id), d = G.cat(g.q.id); G.relAdd(c, d, 2.4); for (const a of g.w) if (a.id !== c.id) G.relAdd(G.cat(a.id), c, 1.2); over(g, Math.min(c.n.energy, d.n.energy) < 34 || G.rnd() < .22 ? 'nap' : ''); },
  };
  /* the third and the fourth: they sit round the two, wiggle, pat at a tail that comes by */
  const watcher = (g, a, dt, s) => {
    const k = a.kx9, i = g.w.indexOf(a), wr = g.s === 'wrestle', cx = wr ? g.cx : (g.p.x + g.q.x) / 2, cz = wr ? g.cz : (g.p.z + g.q.z) / 2, d = hyp(a.x - cx, a.z - cz), R = 1.15 * s + .12; k.u -= dt; k.pit = k.air = k.h = 0; k.brush = 0; X.up(G.cat(a.id).n, 'fun', 2.5 * dt); if (d > R + .35 && g.s !== 'chase') { const an = Math.atan2(a.x - cx, a.z - cz) + (i ? .5 : -.5) * (d > 1.6 ? 1 : 0); if (walk(a, cx + sin(an) * R, cz + cos(an) * R, d > 2 ? 2 : 1.2, dt, .12) < 0) halt(a, dt); a.pose = d > 1.4 ? 'walkup' : 'sneak'; a.look = null; return; }
    halt(a, dt); a.look = (g.p && g.p.id) || null; const w = wrap(Math.atan2(cx - a.x, cz - a.z) - a.yaw); a.yaw = wrap(a.yaw + clamp(w * 5, -5, 5) * dt); a.yaw2 = a.yaw; if (d < R * .7 && g.s !== 'chase') { const n = d || .1; put(a, a.x + (a.x - cx) / n * dt * .4, a.z + (a.z - cz) / n * dt * .4); a.pose = 'low'; a.v = .2; return; } if (k.u < 0) { k.u = rnd(.9, 2.2); k.s = pick(wr ? ['kwig', 'kpat', 'crouch', 'sit', 'kwig'] : ['sit', 'crouch', 'sitlow']); } a.pose = k.s || 'sit';
    /* jumps right into the middle: the one on top goes flying, softly */
    if (wr && g.u > 1.6 && k.s === 'kwig' && k.u < .15 && Math.abs(g.at - g.an) < .2 && G.rnd() < .5) { const top = cos(g.a.kx9.fr) > 0 ? g.a : g.b, low = top === g.a ? g.b : g.a, w2 = g.yw + 1.9 * (i ? 1 : -1); g.w[i] = top; top.kn9 = 0; low.kn9 = 0; top.kx9.u = .8; top.kx9.s = 'shake'; put(top, top.x + sin(w2) * .1, top.z + cos(w2) * .1); g.p = a; g.q = low; F.jumpOn(g, a); }
  };

  /* ---------- everything runs from here ---------- */
  const youth = c => { const a = G.age(c); return a >= 1.5 && a < 9; };
  const h0 = G.hunt; G.hunt = (c, a, dt) => {
    const q = HOLD.get(a.id); if (q) { q.t -= dt; if (q.t <= 0 || !['do', 'go'].includes(a.st)) HOLD.delete(a.id); else { a.v = 0; a.pose = q.name; return true; } }
    if (a.kp9 && a.st === 'kit') return true; if (a.kn9 && !a.kp9 && !(a.k === 'sleep' && a.st === 'do')) a.kn9 = 0; if (a.st === 'kit') { a.st = 'do'; a.k = 'idle'; a.t = 0; a.dur = 1; a.y = 0; }
    /* two young ones that meet for a tussle: the real thing, with everybody nearby who wants to join in */
    if (a.k === 'tussle' && a.st === 'do' && a.mate && a.t < 1) { const m = A.get(a.mate), d = G.cat(a.mate); if (m && d && youth(c) && youth(d) && (K9.free(m) || m.k === 'tussle' && !m.kp9) && m.y < .02) { const l = [a, m]; for (const e of S().cats) if (l.length < 4 && e !== c && e !== d && youth(e)) { const b = A.get(e.id); if (b && K9.free(b) && !(b.kc9 > now) && dist(b, a) < 2.6 && H.roomAt(b.x, b.z) === H.roomAt(a.x, a.z) && G.rnd() < .5) l.push(b); } start('fight', l); return true; } } return h0 ? h0(c, a, dt) : false;
  };
  /* something more important: hungry, worn out, called, the feather, or mum with a wet tongue */
  const calls = g => { const t = G.rt.toy; for (const a of g.l) { const c = G.cat(a.id); if (!c || c.n.food < 24 || c.n.energy < 5 || a.call) return 1; if (t && t.on && hyp(t.x - a.x, t.z - a.z) < 3.5 && !c.pen) return 1; const m = c.mom && A.get(c.mom); if (m && m.mate === c.id && m.k === 'bathe' && dist(m, a) < 1) return 1; } return 0; };
  const sa0 = G.stepAgents; G.stepAgents = dt => {
    now += dt; sa0(dt); if (!(dt > 0)) return;
    for (let i = GAMES.length - 1; i >= 0; i--) {
      const g = GAMES[i]; if (!g.end) { let bad = 0; for (const a of g.l) if (!mine(g, a)) { bad = 1; if (a.kp9 === g) { a.kp9 = null; a.kx9 = null; a.kn9 = 0; } } if (bad || calls(g)) over(g, 'stop'); } if (g.end) { GAMES.splice(i, 1); continue; }
      g.t += dt; g.u += dt; for (const a of g.l) if (a.k === 'pkit') { a.t = 0; a.dur = 9; } T[g.k].step(g, dt);
      if (!g.end) for (const a of g.l) { const k = a.kx9; if (!k) continue; const e = W.models.get(a.id); if (e && e.m.ka9 !== a) e.m.ka9 = a; if (a.k === 'pkit') a.y += k.h; else a.y = k.h; }
    }
    for (const it of S().items) if (H.PEN[it.id]) for (const c of H.inPen(it)) { const a = A.get(c.id); if (a && a.k === 'ptussle' && !a.tl && a.mate && !a.kp9) { const m = A.get(a.mate), d = G.cat(a.mate); if (m && m.pl && d && d.pen === c.pen && !m.kp9 && ['ptussle', 'pidle', 'pgroom'].includes(m.k)) start('fight', [a, m]); } }
  };
  Object.assign(K9, { put, face, walk, halt, arc, spin, glide, mew, thud, set, over, now: () => now });
  G.on('catgone', c => { HOLD.delete(c.id); });
}
