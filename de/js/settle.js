/* A new cat in the house. It does not know the smells, the noises or the others: it slinks low along the wall to a place where nobody sees it, looks out from there,
   comes out a little more every hour, crouched and sniffing, and one day it rubs its cheek along the furniture: now it is home. The others come to look, stare, one hisses, one gives way.
   c.nw = { p: 0..1 how far it has settled in, l: day of the last step, h: what the player gave } may be missing. Facts and sources: docs/notes/new-cats.md */
{
  const P = G.POSES, FX = G.POSEFX, MO = FX.MO, SIT = P.sit, sin = Math.sin, cos = Math.cos, PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), sm = x => { x = clamp(x); return x * x * (3 - 2 * x); }, win = (u, a, b, f = .2) => sm((u - a) / f) * (1 - sm((u - b) / f)), rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a), hyp = Math.hypot, pick = l => l[Math.random() * l.length | 0];
  const TIGHT = { ph: .28, ch: .33, arch: .12, nk: .12, hp: -.03, a2: -.03, b2: -.03, a0: -.02, b0: .02, c2: .15, d2: .15, c0: .02, d0: -.02, tp: -.3, tc: 0, ty: .6, tw: .02, meta: 1.05, lid: 0, ear: .62, sink: .012, cen: .6 };
  /* a slow look round with stops: left, a moment, right, a moment */
  const scan = (t, a) => { const q = t % 6.4, L = win(q, .5, 2.2, .55), R = win(q, 3.4, 5.3, .55); return (L - R) * a; };
  Object.assign(P, {
    shyloaf: TIGHT, shypeek: { ...TIGHT, ch: .43, arch: .06, nk: -.14, hp: .04, ear: .22, tw: .05 },
    shylook: { ph: .62, ch: .54, nk: .06, hp: -.04, c2: .05, d2: .05, a2: .03, b2: .03, tp: -.3, tc: .02, ty: .16, tw: .03, lid: 0, ear: .45 },
    shysniff: { ph: .8, ch: .62, nk: .46, hp: .2, c2: -.08, d2: -.03, a2: .05, b2: .02, tp: -.22, tc: .03, tw: .04, lid: 0, ear: .2 },
    shyhand: { ...TIGHT, ph: .5, ch: .47, nk: .2, hp: -.12, meta: .7, ear: .3, c2: .1, d2: .1, lid: .06 },
    shyhiss: { ...TIGHT, ph: .52, ch: .46, arch: -.08, nk: .16, hp: -.12, meta: .7, c2: .1, d2: .1, ear: 1.05, puff: .55, mouth: 1, lid: .1, tw: .12 },
    watch9: { ...SIT, ch: 1.03, arch: .16, nk: .14, hp: .02, ear: -.06, lid: .02, tw: .26 },
  });
  Object.assign(MO, {
    shyloaf: (e, t, u) => { const k = Math.pow(Math.max(0, sin(t * .37)), 10); e.ph = sin(t * 34) * .004 * k; e.roll = sin(t * 31) * .008 * k; e.hy = scan(t, .22); e.ear = .14 * sin(t * .9); e.nk = -.03 * sin(t * .5); },
    shypeek: (e, t, u) => { const up = sm(u / 1.1), k = scan(u, .75); e.hy = k * up; e.nk = -.05 * up; e.ch = .05 * up; e.hr = k * .12; e.ear = -.1 * Math.abs(k); const d = win(u, 5.6, 6.1, .16); /* a noise: down again */ e.ch -= .08 * d; e.nk += .22 * d; e.ear += .4 * d; },
    shylook: (e, t, u) => { e.hy = scan(u + .3, .85); e.hr = e.hy * .1; e.ch = .03 * sin(u * .8); e.ear = .12 * sin(t * 1.3); const s1 = win(u % 3.2, 2.5, 2.9, .12); e.hp = sin(t * 30) * .02 * s1 - .08 * s1; },
    shysniff: (e, t, u) => { const q = u % 4.2, st = win(q, 3, 3.9, .16), k = 1 - st; e.hp = sin(t * 21) * .022 * k - .3 * st; e.nk = -.34 * st + .05 * sin(t * 1.4) * k; e.hy = .3 * sin(u * 1.1) * k; e.ear = .24 * st; e.sz = .03 * k; e.ch = -.02 * k; },
    shyhand: (e, t, u) => { const back = win(u, 0, .5, .25), n = sm((u - .7) / .9); e.sz = -.04 * back + .035 * n; e.nk = .1 * n - .1 * back; e.hp = sin(t * 23) * .026 * n - .06 * back; e.ear = -.16 * n + .2 * back; e.ch = -.03 * back; e.hy = .06 * sin(t * 1.7) * n; },
    shyhiss: (e, t, u) => { e.mouth = -.4 + .4 * Math.min(1, u * 5) * (.75 + .25 * sin(t * 5)); e.roll = sin(t * 23) * .012; e.ch = .02 * sin(t * 6); },
    watch9: (e, t, u) => { e.nk = .05 * sin(t * .6); e.tt = 1; e.ear = -.03 * sin(t * 2.1); e.hr = .1 * sin(t * .45); },
  });
  Object.assign(FX.RATE, { shyloaf: 8, shypeek: 5, shylook: 9, shysniff: 7, shyhand: 7, shyhiss: 20, watch9: 6 }); for (const k of ['shyloaf', 'shypeek', 'shylook', 'shysniff', 'shyhiss']) FX.WIDE[k] = 1; for (const k of ['shyloaf', 'shypeek']) FX.FLAT[k] = 1; FX.SEATED.watch9 = 1;

  const H = G.house, S = () => G.S(), M9 = G.move9, UI = G.ui, W = G.world, X = G.newcat = {}, day = () => S().day, home = c => c.mom && S().cats.some(m => m.id === c.mom);
  X.of = c => c.nw && c.nw.p < 1 ? c.nw.p : 1; /* 1: at home */ X.stage = c => { const p = X.of(c); return p >= 1 ? 3 : p < .34 ? 0 : p < .72 ? 1 : 2; };
  /* how many game days it takes: a bold cat half a day, a shy one a day and a half; little ones are faster; with a cave or a tunnel in the house it goes better */
  X.days = c => { const b = G.brain(c); return (1.65 - 1.15 * b.bold) * (G.age(c) < 6 ? .6 : 1) * (S().items.some(i => G.I[i.id].hide) ? .85 : 1) * (S().cats.length < 2 ? .7 : 1) * (1 - (G.R9 ? G.R9.v('moss') : 0) / 100); };
  G.on('catadd', c => { if (home(c) || G.age(c) < 1.5) return; /* the very first days with the guide stay easy */ if ((S().tut || 0) < 6) return; c.nw = { p: 0, l: +day().toFixed(3), h: 0 }; });
  const more = (c, v) => { const n = c.nw; if (!n) return; const k = Math.min(v, .42 - (n.h || 0)); if (k <= 0) return; n.h = +((n.h || 0) + k).toFixed(3); n.p = Math.min(1, n.p + k); };
  const done = c => { delete c.nw; const a = G.agents.get(c.id); if (!UI.live || !a || c.away) return; const s = G.bulk(c); W.burst('heart', a.x, a.y + .5 * s, a.z, 7, { g: .07, s: .17 }); G.toast(`${c.name} fühlt sich jetzt zu Hause.`, 'love', c.id); G.emit('sound', 'chime9'); c.happy = Math.min(100, c.happy + 5); if (G.few('home9', 2)) G.gain(8, 'Care', c); };

  /* ---------- where to hide ---------- */
  const cover = (x, z) => { let n = 0, fx = 0, fz = 0; for (let k = 0; k < 8; k++) { const an = k * PI / 4, u = x + sin(an) * .55, v = z + cos(an) * .55; if (!H.isOpen(u, v) || H.hit(u, v, .06)) n++; else { fx += sin(an); fz += cos(an); } } return [n, Math.atan2(fx, fz)]; };
  const crowd = (x, z, me, r = 3) => { let n = 0; for (const b of G.agents.values()) if (b.id !== me && Math.abs(b.x - x) < r && Math.abs(b.z - z) < r) n++; return n; };
  X.nooks = (c, a) => {
    const s = G.bulk(c), l = [], add = (x, z, w) => { if (!H.isOpen(x, z) || !H.free(x, z) || H.hit(x, z, .13 * s) || H.zone(x, z) !== H.zone(a.x, a.z) || M9.taken(a, x, z, .3 * s)) return; const [n, y] = cover(x, z); if (n < 3) return; /* its back needs room too, else it sits inside the wall */ for (let k = 0; k < 4 && !G.itch.fits(x, z, y, s, .2, .3); k++) { x += sin(y) * .07; z += cos(y) * .07; } if (!H.isOpen(x, z) || !H.free(x, z) || !G.itch.fits(x, z, y, s, .2, .3)) return; l.push({ x, z, yaw: y, w: n * 1.3 + w - hyp(x - a.x, z - a.z) * .16 - crowd(x, z, c.id) * .7 + rnd(1.4) }); };
    const R0 = H.roomAt(a.x, a.z); for (const R of G.ROOMS) { if (R.out || !S().rooms[R.id]) continue; const q = H.rect(R); if (hyp((q.x0 + q.x1) / 2 - a.x, (q.z0 + q.z1) / 2 - a.z) > 15) continue; const m = .3 + .12 * s; for (const x of [q.x0 + m, q.x1 - m]) for (const z of [q.z0 + m, q.z1 - m]) add(x, z, R === R0 ? .4 : 0); }
    let n = 0; for (const i of S().items) { const I = G.I[i.id]; if (I.flat || I.move || I.roam || n > 26 || hyp(i.x - a.x, i.z - a.z) > 13 || W.topOf(i.id) < .45) continue; n++; const [hw, hd] = H.ext(i.id, i.r), g = .17 * s + .05; for (const q of [-1, 1]) { add(i.x + q * (hw + g), i.z - hd * .4, .6); add(i.x - hw * .4, i.z + q * (hd + g), .6); } }
    return l.sort((p, q) => q.w - p.w);
  };
  /* the way there leads along the walls when they are free: nobody likes to cross the middle of a strange room */
  const along = (a, x, z) => {
    const R = H.roomAt(a.x, a.z); if (!R || R.hall || R.out || H.roomAt(x, z) !== R || hyp(x - a.x, z - a.z) < 1.6) return null; const q = H.rect(R), m = .42, x0 = q.x0 + m, x1 = q.x1 - m, z0 = q.z0 + m, z1 = q.z1 - m, w = x1 - x0, h = z1 - z0, L = 2 * (w + h);
    const at = s => { s = (s % L + L) % L; return s < w ? [x0 + s, z0] : s < w + h ? [x1, z0 + s - w] : s < 2 * w + h ? [x1 - (s - w - h), z1] : [x0, z1 - (s - 2 * w - h)]; }, pr = (x, z) => { x = clamp(x, x0, x1); z = clamp(z, z0, z1); const d = [z - z0, x1 - x, z1 - z, x - x0], k = d.indexOf(Math.min(...d)); return k === 0 ? x - x0 : k === 1 ? w + z - z0 : k === 2 ? w + h + x1 - x : 2 * w + h + z1 - z; };
    const s0 = pr(a.x, a.z), s1 = pr(x, z), ok = (p, r) => { const d = hyp(r[0] - p[0], r[1] - p[1]), n = Math.ceil(d / .25); for (let i = 1; i < n; i++) { const u = p[0] + (r[0] - p[0]) * i / n, v = p[1] + (r[1] - p[1]) * i / n; if (!H.isOpen(u, v) || !H.free(u, v)) return false; } return true; };
    let best = null, bl = 2.1 * hyp(x - a.x, z - a.z) + 2.4; for (const dir of [1, -1]) { const D = ((s1 - s0) * dir % L + L) % L; if (D > bl) continue; const l = [[a.x, a.z], at(s0)]; const cs = [0, w, w + h, 2 * w + h].map(c => ((c - s0) * dir % L + L) % L).filter(c => c > .05 && c < D - .05).sort((p, q) => p - q); for (const c of cs) l.push(at(s0 + dir * c)); l.push(at(s1), [x, z]); let f = 1; for (let i = 1; i < l.length && f; i++) if (!ok(l[i - 1], l[i])) f = 0; if (f) { best = l; bl = D; } } return best;
  };
  X.slink = (a, x, z, k, o) => { if (!M9.go(a, x, z, k, { gait: 'low', ...o })) return false; const l = along(a, x, z); if (l) { a.path = l; a.pi = 1; } return true; };
  const stay = (long, quiet) => { const l = []; let t = 0; while (t < long) { const d = rnd(5, 10); l.push(['shyloaf', d]); t += d; if (!quiet && rnd() < .75) { l.push(['shypeek', 6.6]); t += 6.6; } } return l; };
  X.hide = (c, a, o = {}) => {
    const p = X.of(c), l = stay(o.long || rnd(26, 46) * (1.25 - p), o.quiet), f = l.shift(), g = o.run ? { run: 1, gait: 'flee' } : { gait: 'low' }, caves = M9.items('sleep', a).concat(M9.items('play', a)).filter(i => G.I[i.id].hide && !G.I[i.id].nest && hyp(i.x - a.x, i.z - a.z) < 14).map(i => [i, M9.freeSpot(i, c)]).filter(q => q[1] >= 0 && ((H.SPOTS[q[0].id] || [])[q[1]] || [0, 0])[1] < .4).sort((p, q) => hyp(p[0].x - a.x, p[0].z - a.z) - hyp(q[0].x - a.x, q[0].z - a.z));
    if (rnd() < .7) for (const [i, s] of caves.slice(0, 2)) if (M9.toItem(a, i, f[0], f[1], { spot: s, onto: 1, ...g })) { a.q = l; return true; }
    for (const n of X.nooks(c, a).slice(0, 5)) { const fc = [n.x + sin(n.yaw), n.z + cos(n.yaw)]; if (hyp(n.x - a.x, n.z - a.z) < .3) { M9.here(a, f[0], f[1]); a.yaw2 = n.yaw; a.q = l; return true; } if (o.run ? M9.go(a, n.x, n.z, f[0], { dur: f[1], face: fc, ...g }) : X.slink(a, n.x, n.z, f[0], { dur: f[1], face: fc })) { a.q = l; return true; } }
    M9.here(a, f[0], f[1]); a.q = l; return true;
  };
  /* a few steps, a good smell, a look back; the longer it lives here the further it goes */
  X.explore = (c, a) => {
    const p = X.of(c), far = 1.6 + p * 6, s = G.bulk(c); for (let k = 0; k < 26; k++) {
      let x, z, f = null; const i = rnd() < .7 && pick(S().items); if (i) { const I = G.I[i.id], d = hyp(i.x - a.x, i.z - a.z); if (I.roam || d > far + 1.5 || d < .5) continue; const [hw, hd] = H.ext(i.id, i.r), an = Math.atan2(a.x - i.x, a.z - i.z) + rnd(-.9, .9), r = Math.max(hw, hd) + .42 * s; x = i.x + sin(an) * r; z = i.z + cos(an) * r; f = [i.x, i.z]; } else { const an = rnd(PI * 2), r = rnd(1, far); x = a.x + sin(an) * r; z = a.z + cos(an) * r; }
      if (!H.isOpen(x, z) || !H.free(x, z) || H.zone(x, z) !== H.zone(a.x, a.z) || H.roomAt(x, z) !== H.roomAt(a.x, a.z) && p < .45 || H.hit(x, z, .1 * s) || crowd(x, z, c.id, 1.3)) continue;
      if (X.slink(a, x, z, 'shysniff', { dur: rnd(3.4, 5.4), gait: p < .5 ? 'low' : 'sneak', face: f || [x + rnd(-1, 1), z + rnd(-1, 1)] })) { a.q = rnd() < .4 ? [['shylook', rnd(2.4, 4)]] : []; return true; }
    } return false;
  };
  X.next = (c, a) => {
    if (!c.nw || c.pen || c.court || G.age(c) < 1.5) return false; const p = X.of(c), n = c.n, r = rnd(); if (n.food < 40 || c.bl > 74 || n.energy < 14) return false; if (!c.nw.a) { c.nw.a = 1; M9.here(a, 'shylook', 3.6); a.yaw2 = undefined; a.ex9 = 0; return true; }
    if (p < .34) { const calm = crowd(a.x, a.z, c.id) < 1; if (calm && a.ex9 === 0 && r < .15 + p * 1.4 && X.explore(c, a)) { a.ex9 = 1; return true; } a.ex9 = 0; return X.hide(c, a); }
    if (p < .72) { a.ex9 = (a.ex9 || 0) + 1; if (a.ex9 > 5 + p * 6) { a.ex9 = 0; return X.hide(c, a, { long: rnd(12, 22) }); } if (r < .9 && X.explore(c, a)) return true; return false; }
    if (r < .34 && G.itch && G.itch.rub(c, a, { soft: 1, gait: 'happy' })) { more(c, .02); return true; } return false;
  };
  { const n0 = G.homes.next; G.homes.next = (c, a) => c.nw && X.next(c, a) || n0(c, a); }

  /* ---------- the others come to look ---------- */
  const EASY = { idle: 1, loaf: 1, lounge: 1, window: 1, groom: 1, meow: 1, roll: 1, watch: 1 }, SHY = /^shy/, free9 = (c, a) => a && a.st === 'do' && EASY[a.k] && a.y < .05 && !M9.busy(a) && !c.pen && !c.court && !c.ill && !c.away && !c.nw && G.age(c) > 5;
  X.meet = (c, a) => {
    if (c.pen || c.away || a.y > .3 || a.st !== 'do' || (a.mt9 || 0) > day() || !SHY.test(a.k) && !EASY[a.k]) return; const p = X.of(c), l = []; for (const d of S().cats) { const b = d !== c && G.agents.get(d.id); if (!b || !free9(d, b) || (b.nt9 || 0) > day() || H.zone(a.x, a.z) !== H.zone(b.x, b.z)) continue; const q = hyp(a.x - b.x, a.z - b.z); if (q > 8 || q < .8 || H.roomAt(a.x, a.z) !== H.roomAt(b.x, b.z) && q > 5) continue; l.push([d, b, q - G.brain(d).social * 2 + rnd(2)]); }
    if (!l.length) return; l.sort((u, v) => u[2] - v[2]); const [d, b] = l[0], s = .5 * (G.bulk(c) + G.bulk(d)), v = G.rel(c, d), nose = p > .55 && v > -12 && (a.k === 'shysniff' || EASY[a.k]), far = nose ? 0 : Math.max(1.15, 2.3 - p * 1.3) * s + .3, an0 = Math.atan2(b.x - a.x, b.z - a.z); a.mt9 = day() + rnd(.05, .11); b.nt9 = day() + rnd(.14, .26);
    if (nose) { if (M9.go(b, a.x + sin(an0) * .62 * 2 * s, a.z + cos(an0) * .62 * 2 * s, 'greet', { dur: 3.4, gait: 'sneak', face: [a.x, a.z] })) { b.mate = c.id; b.nm9 = c.id; G.relAdd(c, d, 1.5); more(c, .03); } return; }
    for (const t of [0, .5, -.5, 1, -1, 1.6, -1.6]) { const x = a.x + sin(an0 + t) * far, z = a.z + cos(an0 + t) * far; if (!H.isOpen(x, z) || !H.free(x, z) || H.hit(x, z, .13 * s) || M9.taken(b, x, z, .3 * s)) continue; if (M9.go(b, x, z, 'watch9', { dur: rnd(4.5, 7.5), gait: 'sneak', face: [a.x, a.z] })) { b.q = []; b.wt9 = { id: c.id, s: 0 }; return; } }
  };
  /* one stares, one hisses, one gives way. Nobody gets hurt */
  const stare = (d, b) => {
    const w = b.wt9, c = w && G.cat(w.id), a = c && G.agents.get(c.id); if (!w) return; if (!a || c.away || b.k !== 'watch9') { b.wt9 = 0; return; } if (b.st !== 'do') return; b.look = c.id; if (hyp(a.x - b.x, a.z - b.z) > 4.5) { b.wt9 = 0; b.look = null; return; }
    if (!w.s && b.t > 1.4) { w.s = 1; const shy = SHY.test(a.k); if (shy || EASY[a.k]) { a.look = d.id; if (a.k !== 'shyhiss' && !(a.it && a.y > .02)) a.yaw2 = Math.atan2(b.x - a.x, b.z - a.z); if (a.k === 'shypeek' || a.k === 'shysniff' || EASY[a.k] && X.of(c) < .6) { M9.here(a, 'shyloaf', 5); a.look = d.id; a.q = []; } } }
    else if (w.s === 1 && b.t > 2.8) { w.s = 2; const hot = G.temper(d) - .35 + (.6 - X.of(c)) * .5, r = rnd(); if (r < .42 + hot * .4 && a.st === 'do' && (SHY.test(a.k) || EASY[a.k])) { const q = a.q, it = a.it, y = a.y; M9.here(a, 'shyhiss', 1.5); a.it = it; a.y = y; a.look = d.id; a.q = [['shyloaf', rnd(5, 9)], ...(q || [])]; G.emit('hiss', { c, d, s: 2 }); w.b = 1; b.t = Math.max(b.t, b.dur - .9); G.relAdd(c, d, -.4); } else { /* it looks away and blinks: I do not want anything from you */ b.look = null; b.t = Math.max(b.t, b.dur - 1.6); G.relAdd(c, d, .9); more(c, .012); } }
    if (b.t > b.dur - .25) { b.wt9 = 0; b.look = null; const an = Math.atan2(b.x - a.x, b.z - a.z); if (w.b || rnd() < .5) for (const t of [0, .6, -.6, 1.2, -1.2]) { const x = b.x + sin(an + t) * 2.4, z = b.z + cos(an + t) * 2.4; if (H.isOpen(x, z) && H.free(x, z) && H.zone(x, z) === H.zone(b.x, b.z) && M9.go(b, x, z, 'idle', { dur: rnd(3, 6), gait: w.b ? 'low' : 'walk' })) break; } }
  };
  /* something comes too close while it is out in the open: back to safety */
  const fright = (c, a) => { if (X.of(c) > .66 || a.st !== 'do' || a.k !== 'shysniff' && a.k !== 'shylook' || a.t < .6 || (a.fr9 || 0) > day()) return; for (const b of G.agents.values()) { if (b === a || b.y > .3) continue; const d = G.cat(b.id); if (!d || d.away || G.rel(c, d) > 34) continue; const q = hyp(b.x - a.x, b.z - a.z); if (q < 1.25 && (b.v || 0) > .35) { a.fr9 = day() + .06; W.burst('puff', a.x, .1, a.z, 3, { s: .13, g: 0 }); a.ex9 = 0; M9.release(a); X.hide(c, a, { run: 1, long: rnd(12, 20) }); return; } } for (const i of S().items) if (G.I[i.id].roam && hyp(i.x - a.x, i.z - a.z) < 1) { a.fr9 = day() + .06; X.hide(c, a, { run: 1, long: 10 }); return; } };

  /* ---------- your hand ---------- */
  { const c0 = G.calm; G.calm = c => { const a = G.agents.get(c.id); if (!c.nw || X.of(c) >= .5 || !a || M9.busy(a) || c.pen || a.st === 'hop' || a.k === 'baby' || a.y > .3) return c0(c); if (a.k !== 'shyhand') { const it = a.it, y = a.y, q = a.st === 'do' && SHY.test(a.k); if (!q) { M9.release(a); a.it = null; } M9.here(a, 'shyhand', 2.2); if (q) { a.it = it; a.y = y; } a.q = [['shyloaf', rnd(5, 8)]]; a.look = null; } else if (a.t > 1.7) a.dur = a.t + 1; if (W.C && !(a.it && a.y > .02)) a.yaw2 = Math.atan2(W.C.position.x - a.x, W.C.position.z - a.z); }; }
  { const p0 = G.pet; G.pet = (c, k = 1) => { const n = c.nw; if (n) { const w = n.p; more(c, .011 * k); if (!n.s && UI.live) { n.s = 1; G.toast(`${c.name} schnuppert an deiner Hand. So beginnt eine Freundschaft.`, 'love', c.id); } else if (w < .5 && n.p >= .5 && UI.live) G.toast(`${c.name} lässt sich jetzt von dir streicheln.`, 'love', c.id); } p0(c, k); }; }
  G.on('ate', c => { if (c.nw) more(c, .07); });

  /* ---------- every step ---------- */
  let t1 = 0; const step = dt => { const s = S(); let any = 0; for (const c of s.cats) { if (!c.nw) continue; any = 1; const a = G.agents.get(c.id); if (!a || c.away || a.st === 'boxed') { c.nw.l = +s.day.toFixed(3); continue; } if (a.st === 'go' && !a.run && X.of(c) < .72 && (a.gait === 'walk' || a.gait === 'happy')) a.gait = X.of(c) < .4 ? 'low' : 'sneak'; if (a.st === 'do' && a.k === 'idle' && X.of(c) < .34 && a.y < .05 && !a.look) { a.k = 'shylook'; a.t = 0; a.dur = Math.min(a.dur, 4); } } if (any) for (const c of s.cats) { const b = G.agents.get(c.id); if (b && b.wt9) stare(c, b); }
    if ((t1 += dt) < .5) return; t1 = 0; for (const c of s.cats) { const n = c.nw; if (!n) continue; const a = G.agents.get(c.id); if (!a || c.away || a.st === 'boxed') continue; const d = clamp(s.day - n.l, 0, 3); n.l = +s.day.toFixed(4); n.p = Math.min(1, n.p + d / X.days(c)); if (n.p >= 1) { done(c); continue; } fright(c, a); if (rnd() < .22) X.meet(c, a); } };
  { const s0 = G.stepAgents; G.stepAgents = dt => { s0(dt); step(dt); }; }

  /* ---------- the cat page ---------- */
  const T3 = ['Sie versteckt sich und beobachtet alles. Lass ihr Ruhe, das hilft am meisten.', 'Sie erkundet das Haus, geduckt und vorsichtig. Bewegt sich etwas, läuft sie zurück.', 'Sie reibt ihre Wangen an den Möbeln. Bald riecht hier alles nach Zuhause.'], N3 = ['Versteckt sich', 'Erkundet', 'Zu Hause'];
  { const o = UI.friendBox; UI.friendBox = c => { const h = o(c); if (!c.nw || c.away) return h; const p = X.of(c), k = X.stage(c), cave = S().items.some(i => G.I[i.id].hide); return `<div class="box nw9"><div class="row sb"><h3>Eingewöhnen</h3><span class="sz mut">${N3[Math.min(2, k)]}</span></div><div class="nwb"><i style="width:${Math.round(p * 100)}%"></i><b style="left:34%"></b><b style="left:72%"></b></div><p class="sz mut" style="margin:0">${T3[Math.min(2, k)]} ${k === 0 ? 'Halte ihr die Hand hin: Streichle sanft, dann schnuppert sie an dir.' : k === 1 ? 'Leckerlis und eine sanfte Hand helfen.' : ''}${cave || k > 1 ? '' : ' Eine Höhle oder ein Tunnel gibt ihr einen sicheren Platz.'}</p></div>` + h; }; }
  const css = document.createElement('style'); css.textContent = '.nwb{position:relative;height:12px;border-radius:9px;background:rgba(59,39,66,.1);margin:9px 0 10px;overflow:hidden}.nwb i{position:absolute;inset:0 auto 0 0;border-radius:9px;background:var(--teal);transition:width .8s}.nwb b{position:absolute;top:0;bottom:0;width:3px;margin-left:-1px;background:#fff;opacity:.85}'; document.head.append(css);
  /* the first time ever: why does it hide? */
  X.tell = c => { const s = S(); if (s.nwT || !c.nw || c.nw.p > .3 || !UI.live) return; s.nwT = 1; UI.coach({ i: 'home', k: 'shy9', life: 18, t: `${c.name} kennt hier noch niemanden und sucht ein Versteck. Heraus kommt sie von selbst, jede Stunde ein bisschen mehr.`, b: [['In Ordnung', 'nocoach']], x: 'nocoach' }); };
  let tt = 0; { const o = UI.lifeStep; UI.lifeStep = dt => { o(dt); if ((tt += dt) < 2) return; tt = 0; if (S().nwT || UI.p || UI.busy || UI.hasCoach() || W.play.newbie()) return; const c = S().cats.find(c => c.nw && c.nw.a && !c.away); if (c) X.tell(c); }; }
}
