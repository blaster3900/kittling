/* Growing up in the nest. The bold ones roll over the edge in their fourth week, wobble two steps, sit down and call. Later they climb the bars of the pen: up, hang, slide off, try again, over.
   A mother does not bring everyone back every time: the smallest always, the bigger ones less and less, and one day she just watches.
   And the others want to see: friends and family may, others are looked at, and in the first days nearly everybody is told to keep away. */
{
  const H = G.house, W = G.world, X = H.api, M9 = G.move9, K9 = G.kits, AG = G.agents, S = () => G.S(), { rnd, clamp, pick } = G.util, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, day = () => S().day;
  const frac = v => v - Math.floor(v), dice = (c, k) => frac(Math.sin((c.id + 1) * 12.9898 + k * 78.233) * 43758.5453), wrap = d => Math.atan2(sin(d), cos(d)), near9 = (a, d = 9) => hyp(a.x - W.cam.x, a.z - W.cam.z) < d;
  let now = 0;
  /* one in five is an early bird, and bold ones are earlier. The age of the first try and of the first time over the bars; about week 5 to 8 */
  const early = c => clamp(dice(c, 1) * .8 + (.5 - G.brain(c).bold) * .5 + .1, 0, 1);
  const N9 = G.nest = {
    early, roll: c => 1.02 + .4 * early(c), first: c => 1.64 + .7 * early(c), up: c => 1.52 + .62 * early(c),
    /* how much a mother fusses: .6 easy going to 1.3 */
    fuss: m => clamp(.6 + .5 * dice(m, 2) + (m.traits.includes('shy') ? .15 : 0) + (m.traits.includes('cuddly') ? .1 : 0) - (m.traits.includes('lazy') ? .2 : 0), .5, 1.3)
  };

  /* ---------- poses ---------- */
  const PO = G.POSES, FX = G.POSEFX;
  PO.n9rim = { ...PO.crouch, ph: .74, ch: .7, nk: .5, hp: .5, tp: .5, tc: .1, tw: .3, lid: 0, ear: .3 };
  PO.n9tip = { ...PO.baby, ph: .5, ch: .16, nk: -.05, hp: .3, lid: 0 };
  PO.n9warn = { ...PO.nurse, nk: .34, hp: -.1, hy: .5, ear: 1.05, lid: .08, mouth: .9, puff: .3 };
  PO.n9see = { ...PO.sniff, ph: 1, ch: .98, nk: .3, hp: .45, lid: 0, ear: .05, tp: .3, tw: .1 };
  Object.assign(FX.MO, {
    n9rim: (e, t) => { e.roll = sin(t * 5.3) * .07; e.bend = sin(t * 4.1) * .14; e.hp = sin(t * 2.6) * .1; e.hy = sin(t * 1.4) * .22; e.a2 = sin(t * 6) * .02; e.b2 = -sin(t * 6) * .02; },
    n9warn: (e, t) => { e.mouth = -.25 + .25 * sin(t * 6); e.roll = sin(t * 24) * .01; },
    n9see: (e, t) => { e.hp = sin(t * 1.7) * .1; e.hy = sin(t * .8) * .22; e.nk = sin(t * .6) * .06; e.nose = 1; }
  });
  Object.assign(FX.RATE, { n9rim: 10, n9tip: 8, n9warn: 13, n9see: 6 }); if (FX.FLAT) { FX.FLAT.n9warn = 1; FX.FLAT.n9tip = 1; } if (FX.WIDE) FX.WIDE.n9warn = 1;

  /* ---------- the bars: how high the edge is and where, measured on the pen itself ---------- */
  const RIM = new Map(), ray = new THREE.Raycaster(), v1 = new THREE.Vector3(), dn = new THREE.Vector3(0, -1, 0), SIDE = [[0, 1], [1, 0], [0, -1], [-1, 0]];
  const rims = id => { if (RIM.has(id)) return RIM.get(id); const Q = H.PEN[id], out = []; try { const g = G.buildItem(id); g.updateMatrixWorld(true); SIDE.forEach(([nx, nz], k) => { const D = nx ? Q.x : Q.z, L = nx ? Q.z : Q.x; for (let u = -L + .3; u <= L - .29; u += .1) { let y = 0, q = 0; for (let d = D + .3; d > D - .02; d -= .02) { v1.set(nx * d + (nx ? 0 : u), 1.6, nz * d + (nx ? u : 0)); ray.set(v1, dn); const h = ray.intersectObject(g, true).find(h => h.object.visible); if (h && h.point.y > y + .004) { y = h.point.y; q = d; } } if (y > .25 && y < Q.wall + .22 && !(Q.block || []).some(b => Math.abs((nx ? nx * Q.x : u) - b[0]) < b[2] + .3 && Math.abs((nx ? u : nz * Q.z) - b[1]) < b[3] + .3)) out.push({ k, u, y, d: q }); } }); } catch (e) {} RIM.set(id, out); return out; };
  /* a place on the other side where a kitten can come down. Any side will do: a pen with its gate at a wall is no prison */
  const wayOut = (c, a, it) => {
    const L = rims(it.id), R = H.roomAt(it.x, it.z), o = []; for (const r of L) { const [nx, nz] = SIDE[r.k], d = r.d + .46, p = M9.world(it, [nx * d + (nx ? 0 : r.u), 0, nz * d + (nx ? r.u : 0)]); if (H.roomAt(p[0], p[2]) !== R || !H.isOpen(p[0], p[2]) || !H.free(p[0], p[2]) || H.hit(p[0], p[2], .1)) continue; const t = a.pl ? hyp((nx ? nx * r.d : r.u) - a.pl[0], (nx ? r.u : nz * r.d) - a.pl[1]) : 1; o.push([t + rnd(1.2) - (r.k ? 0 : .3), r, p]); } if (!o.length) return null; o.sort((x, y) => x[0] - y[0]); return { r: o[0][1], p: o[0][2] };
  };

  N9.way = wayOut;

  /* ---------- over the bars ---------- */
  const seat = (a, it, Q, l) => { a.pl[0] = l[0]; a.pl[1] = l[1]; const p = M9.world(it, [l[0], 0, l[1]]); a.x = p[0]; a.z = p[2]; };
  const landed = (c, a, it) => {
    a.pit = 0; a.y = 0; c.pen = 0; a.pl = a.tl = null; a.e9 = null; a.hop = null; a.ld = .25; const g = G.age(c), m = c.mom && G.cat(c.mom); c.xo = (c.xo || 0) + 1; let no = 1;
    if (m && !m.away && g < 2.9) { const b = c.bk || 0, p = clamp((g < 2 ? .92 : g < 2.4 ? .66 : g < 2.7 ? .34 : .12) * N9.fuss(m), 0, .97) * (b > 2 ? .2 : 1); no = rnd() > p ? 1 : 0; }
    a.o9 = { at: now + rnd(7, 24), no, t: now }; if (no) c.out = 1; M9.here(a, 'shake', 1.1); if (g < 3.4) a.q = [['sit9', rnd(1.2, 2.4)]]; a.pk9 = 'sit9'; a.pz9 = 'sit'; G.emit('alight', { c, h: .5 }); G.emit('penout', { c, it, how: 'climb' });
    const s = S(); if (near9(a, 14) && (W.simSpeed || 1) <= 1 && !(s.nx9 > s.day)) { s.nx9 = +(s.day + .5).toFixed(2); G.toast(c.xo > 1 ? `${c.name} ist wieder draußen.` : no || !m ? `${c.name} ist aus dem Laufstall geklettert. Groß genug, sagt der Blick.` : `${c.name} ist aus dem Laufstall geklettert. ${m.name} weiß es noch nicht.`, 'info', c.id); }
  };
  N9.climbing = c => { const a = AG.get(c.id); return !!(a && a.e9); };
  /* called for every kitten in a pen, before everything else it does there; true = it is on its way */
  N9.pen = (c, a, it, dt, nursing) => {
    const Q = H.PEN[it.id], g = G.age(c); let e = a.e9; const b = G.bulk(c);
    if (!e) {
      if (g < N9.up(c) || nursing || a.k === 'ppet' || a.st !== 'do' || c.ill || !['pidle', 'pwalk', 'pgroom', 'pmew', 'pclimb', 'prun', 'pball'].includes(a.k)) return false; if (a.xt9 === undefined) a.xt9 = now + rnd(4, 40);
      if (now < a.xt9 || g < G.PEN_OUT && (c.n.energy < 25 || c.n.food < 30)) return false; const w = wayOut(c, a, it), can = g > N9.first(c); a.xt9 = now + (g > G.PEN_OUT ? rnd(3, 9) : g > 2.7 ? rnd(12, 40) : can ? rnd(28, 80) : rnd(35, 95));
      if (!w) { if (g < G.PEN_OUT) return false; /* no room on any side: one big jump to the nearest free spot */ const p = H.near(it.x, it.z, 16); if (!p || H.roomAt(p.x, p.z) !== H.roomAt(it.x, it.z)) return false; a.hop = { t: 0, d: .8, a: [a.x, a.y, a.z], b: [p.x, 0, p.z] }; a.st = 'hop'; G.emit('jump', { c, h: .5 }); return true; }
      const skill = clamp((g - N9.first(c)) / 1.1), tries = 1 + (rnd() < .6 ? 1 : 0); e = a.e9 = { s: 'to', t: 0, r: w.r, p: w.p, n: tries, win: can && rnd() < .45 + .55 * skill, slip: rnd() < .55 - .5 * skill }; a.k = 'pesc'; a.t = 0; a.dur = 99; a.tl = null; a.mate = 0; a.look = null;
    }
    if (a.k !== 'pesc' || a.st !== 'do') { a.e9 = null; a.pit = 0; return false; }
    const r = e.r, [nx, nz] = SIDE[r.k], D = r.d - .235 * b, at = d => [nx * d + (nx ? 0 : r.u), nz * d + (nx ? r.u : 0)], yaw = Math.atan2(nx, nz) + it.r * PI / 2, base = at(D - .02), low = Math.max(Q.floor, r.y - .5 * b), low2 = Math.max(Q.floor, r.y - .33 * b), nx9 = s => { e.s = s; e.t = 0; }; e.t += dt; a.t = Math.min(a.t, 5); a.v = 0; a.asleep = false; a.pit = 0; a.tn = 0;
    if (e.s === 'to') { const q = at(D - .1), dx = q[0] - a.pl[0], dz = q[1] - a.pl[1], d = hyp(dx, dz), v = .5 * (.5 + b); if (d < .03 || e.t > 9) { nx9('look'); return true; } const st = Math.min(d, v * dt); seat(a, it, Q, [a.pl[0] + dx / d * st, a.pl[1] + dz / d * st]); const hn = clamp((.56 - hyp(a.pl[0] - Q.nest[0], a.pl[1] - Q.nest[1])) * 8); a.y = Q.floor + (.14 - Q.floor) * hn; X.turn(a, Math.atan2(dx, dz) + it.r * PI / 2, dt, 8, 7); a.v = v; a.pose = 'walk'; return true; }
    if (['look', 'reach', 'wig'].includes(e.s)) X.turn(a, yaw, dt, 9, 8); const k14 = 1 - Math.exp(-dt * 12), hold = d => { const q = at(d); seat(a, it, Q, [a.pl[0] + (q[0] - a.pl[0]) * k14, a.pl[1] + (q[1] - a.pl[1]) * k14]); };
    if (e.s === 'look') { a.y = Q.floor; a.pose = 'sit'; const p = M9.world(it, [nx * (r.d + .5) + (nx ? 0 : r.u), r.y + .25, nz * (r.d + .5) + (nx ? r.u : 0)]); a.look = p; if (e.t > 1.1) { a.look = null; nx9('reach'); a.rl9 = [.07 + .12 * b, r.y - Q.floor + .02]; } }
    else if (e.s === 'reach') { a.y = Q.floor; a.pose = 'scratch'; if (e.t > 1.4) nx9('wig'); }
    else if (e.s === 'wig') { a.y = Q.floor; a.pose = 'kwig'; if (e.t > .55) nx9('climb'); }
    else if (e.s === 'climb') { hold(D); a.pose = 'k2climb'; const q = e.t % .38 / .38; a.y = Math.min(low, a.y + dt * .38 * (q < .55 ? 1.6 : .25)); if (a.y >= low - .005 && e.t > .5) nx9('hang'); else if (e.t > 4) nx9('slip'); }
    else if (e.s === 'hang') { hold(D); a.pose = 'k2hang'; a.y += (low2 - a.y) * Math.min(1, dt * 5); const ok = e.win && !(e.slip && e.n > 1); if (e.t > (ok ? .8 : 1.5)) nx9(ok ? 'pull' : 'slip'); }
    else if (e.s === 'slip') { hold(D); a.pose = 'k2slide'; a.y = Math.max(Q.floor, a.y - dt * .5); if (a.y <= Q.floor + .001) { nx9('plop'); K9.thud(a, .1); G.emit('kitslip', { c, it }); } }
    else if (e.s === 'plop') { a.y = Q.floor; a.pose = 'k2plop'; if (e.t > 1.6) { if (--e.n > 0) nx9('look'); else { a.e9 = null; a.k = 'pgroom'; a.t = 0; a.dur = 3; c.n.fun = Math.min(100, c.n.fun + 6); } } }
    else if (e.s === 'pull') { const k = clamp(e.t / .6), m = k * k * (3 - 2 * k), q = at(D + (r.d - D) * m), y = clamp(k * 1.5); seat(a, it, Q, q); a.pose = k < .5 ? 'k2hang' : 'n9rim'; a.y = low2 + (r.y - low2) * y; if (k >= 1) { nx9('rim'); e.d = rnd(1.3, 2.8); K9.mew(a, 'trill', .5); } }
    else if (e.s === 'rim') { a.y = r.y; a.pose = 'n9rim'; a.look = [e.p[0], 0, e.p[2]]; if (e.t > e.d) { nx9('over'); a.look = null; e.f = [a.x, a.z]; G.emit('jump', { c, h: r.y }); const p = e.p; if (!H.free(p[0], p[2])) { const w = wayOut(c, a, it); if (w && w.r === r) e.p = w.p; } } }
    else if (e.s === 'over') { const u = clamp(e.t / .5), p = e.p; a.x = e.f[0] + (p[0] - e.f[0]) * u; a.z = e.f[1] + (p[2] - e.f[1]) * u; a.y = r.y * (1 - u * u) + sin(u * PI) * .1; a.pose = u < .35 ? 'jump' : 'alight'; a.yaw = yaw; a.pit = .25 - .75 * u; if (u >= 1) landed(c, a, it); }
    return true;
  };
  /* does its mother want to bring this one back, now? */
  N9.fetch = (m, k, a) => { const q = a && a.o9; if (!q) return true; if (q.no) return false; return now >= q.at; };
  G.on('scruff', ({ c, k }) => { const a = AG.get(k.id); if (!a) return; if (a.o9) { k.bk = (k.bk || 0) + 1; a.xt9 = now + rnd(45, 130); const s = S(); if (near9(a, 14) && (W.simSpeed || 1) <= 1 && k.bk < 3 && !(s.nb9 > s.day)) { s.nb9 = +(s.day + .8).toFixed(2); G.toast(k.bk > 1 ? `${c.name} holt ${k.name} zurück. Schon wieder.` : `${c.name} hat es gemerkt und holt ${k.name} zurück.`, 'info', c.id); } } a.o9 = null; a.w9n = null; a.e9 = null; });
  /* she sees that one is missing: up, ears forward, off she goes */
  const notice = (k, a) => { const q = a.o9, m = k.mom && G.cat(k.mom), b = m && AG.get(k.mom); if (!q || q.sn || now < q.at) return; q.sn = 1; if (!b || m.away || b.st !== 'do' || b.load || b.lab || b.y > .05 && !b.it || ['nurse', 'eat', 'drink', 'litter', 'petted', 'sleep', 'treat'].includes(b.k) || H.roomAt(b.x, b.z) !== H.roomAt(a.x, a.z)) return; b.look = k.id; K9.mew(b, 'trill', .5); if (!q.no) { b.q = []; b.dur = Math.min(b.dur, b.t + .9); } };

  /* ---------- the smallest ones: over the edge of the nest on short legs ---------- */
  /* how the box is built, measured on the model: for 24 directions the height of what one crawls over, every 4 cm */
  const LAN = new Map(), NR = 32, lanes = id => { if (LAN.has(id)) return LAN.get(id); const out = []; try { const g = G.buildItem(id); g.updateMatrixWorld(true); for (let k = 0; k < 24; k++) { const an = k / 24 * 2 * PI, p = []; for (let j = 0; j < NR; j++) { const d = j * .04; v1.set(sin(an) * d, .52, cos(an) * d); ray.set(v1, dn); const h = ray.intersectObject(g, true).find(h => h.object.visible); p.push(h ? Math.max(0, h.point.y) : 0); } let R = 0, top = 0; for (let j = 0; j < NR; j++) if (p[j] > .03) R = j * .04 + .05; for (let j = 8; j < NR; j++) top = Math.max(top, p[j]); if (R < 1.15) out.push({ an, p, R, top }); } } catch (e) {} LAN.set(id, out); return out; };
  const high = (w, d) => { const at = q => { const j = clamp(q / .04, 0, NR - 1.001), i = j | 0; return w.p[i] + (w.p[i + 1] - w.p[i]) * (j - i); }; const y = Math.max(at(d) * .5 + at(d + .05) * .25 + at(Math.max(0, d - .05)) * .25, 0); return d < .3 ? .13 : d < .4 ? .13 + (Math.max(y, .05) - .13) * (d - .3) / .1 : y; };
  /* called while a baby lies in its place; gives another goal while it is out. a.w9n = { x, z, s, t } */
  N9.baby = (c, a, nursing) => {
    let w = a.w9n; const h = a.home, g = G.age(c); if (c.pen || !h) { a.w9n = null; return null; }
    if (w && (w.hx !== h[0] || w.hz !== h[2])) w = a.w9n = null;
    if (!w) {
      if (nursing || h[1] < .1 || g < N9.roll(c) || c.ill || c.n.food < 48) return null; if (a.wt9n === undefined) a.wt9n = now + rnd(6, 70); if (now < a.wt9n) return null; a.wt9n = now + rnd(60, 170);
      const it = S().items.find(i => G.I[i.id].nest && !G.I[i.id].pen && hyp(i.x - h[0], i.z - h[2]) < .3), L = it ? lanes(it.id) : [], lo = Math.min(...L.map(l => l.top)); if (!L.length || lo > .3) return null; const O = L.filter(l => l.top < lo + .04);
      for (let k = 0; k < 14; k++) { const l = pick(O), an = l.an + it.r * PI / 2, d = l.R + rnd(.35, .6 + (g - 1) * .7), x = h[0] + sin(an) * d, z = h[2] + cos(an) * d, mx = h[0] + sin(an) * (l.R + .32), mz = h[2] + cos(an) * (l.R + .32); if (H.roomAt(x, z) !== H.roomAt(h[0], h[2]) || !H.free(x, z) || !H.free(mx, mz) || H.hit(x, z, .1) || !H.isOpen(x, z)) continue; w = a.w9n = { x, z, hx: h[0], hz: h[2], an, p: l.p, R: l.R, s: 'out', t: 0, st: rnd(4, 8) }; a.o9 = { at: now + rnd(12, 26), no: 0, t: now }; break; }
      if (!w) return null;
    }
    if (nursing || c.n.food < 40) { w.s = 'back'; } return w;
  };
  const stepBabyOut = (c, a, w, dt) => {
    w.t += dt; const g = G.age(c), h = a.home, d0 = hyp(a.x - h[0], a.z - h[2]); let tx = w.x, tz = w.z; if (w.s === 'back') { tx = h[0]; tz = h[2]; } /* first to the middle of the way out, then along it */ { const s9 = sin(w.an), c9 = cos(w.an), u = (a.x - h[0]) * s9 + (a.z - h[2]) * c9, o = Math.abs((a.x - h[0]) * c9 - (a.z - h[2]) * s9); if (o > .07 && (w.s === 'out' && u < w.R || w.s === 'back' && u < w.R + .12)) { const q = w.s === 'out' ? clamp(u, 0, .22) : Math.max(u, w.R + .14); tx = h[0] + s9 * q; tz = h[2] + c9 * q; } }
    const dx = tx - a.x, dz = tz - a.z, d = hyp(dx, dz); let v = 0; a.look = null;
    if (w.s !== 'sit' && d > .04) { const p = frac(w.t * .42 + c.id * .3), go = p < .72; v = go ? (.1 + .1 * g) * (Math.abs(d0 - w.R + .1) < .12 ? .7 : 1) : 0; const yw = Math.atan2(dx, dz) + sin(w.t * 1.7) * .3; X.turn(a, yw, dt, 3.2, 2.2); a.x += dx / d * Math.min(d, v * dt); a.z += dz / d * Math.min(d, v * dt); }
    else if (w.s === 'out') { w.s = 'sit'; w.t = 0; w.n = 0; }
    /* the edge is a little wall: up, over it head first, and down */
    const d1 = hyp(a.x - h[0], a.z - h[2]); a.y = high(w, d1); { const sl = (high(w, d1 - .06) - high(w, d1 + .06)) / .12; a.pit = clamp((w.s === 'back' ? -1 : 1) * sl * .45, -.6, .6); } if (d0 < w.R && d1 >= w.R && w.s === 'out') { K9.thud(a, .05); a.mewl = .8; G.emit('nestout', { c }); const s = S(); if (near9(a, 12) && (W.simSpeed || 1) <= 1 && !(s.nx9 > s.day)) { s.nx9 = +(s.day + .5).toFixed(2); G.toast(`${c.name} ist aus dem Nest gepurzelt. Zwei Schritte sind in dem Alter ein weiter Weg.`, 'info', c.id); } }
    if (w.s === 'sit') { /* looks at the big world, and then it wants its mother */ if (w.t > w.st && (w.cry = (w.cry || 0) - dt) < 0) { w.cry = rnd(3.5, 6); a.mewl = 1.1; w.n++; G.emit('meow', c); const m = c.mom && AG.get(c.mom), mc = m && G.cat(c.mom); if (a.o9) a.o9.at = Math.min(a.o9.at, now + 2); if (m && mc && !mc.away && m.st === 'do' && !['nurse', 'eat', 'litter', 'petted'].includes(m.k) && !m.load && !m.lab && H.zone(m.x, m.z) === H.zone(a.x, a.z)) { m.look = c.id; m.q = []; m.dur = Math.min(m.dur, m.t + .8); } } /* nobody comes: it finds the way back alone */ if (w.t > 38) { w.s = 'back'; w.t = 0; } }
    if (w.s === 'back' && d1 < .3) { a.w9n = null; a.o9 = null; a.y = h[1]; a.pit = 0; } a.v = v; a.mewl = Math.max(0, (a.mewl || 0) - dt); a.pose = a.mewl > 0 ? 'babycry' : Math.abs(a.pit) > .15 && v ? 'n9tip' : 'baby'; a.asleep = false; a.suck = 0;
  };
  N9.stepBaby = stepBabyOut; N9.lanes = lanes;

  /* ---------- visitors ---------- */
  const litter = m => S().cats.filter(k => k.mom === m.id && !k.away && G.age(k) < 3.3), youngest = l => Math.min(...l.map(G.age));
  /* how gladly a mother sees this cat near her kittens: above 34 welcome, above 4 allowed to look, below that: keep away. Hardest in the first days, easier every week */
  N9.trust = (m, v, g) => { if (g === undefined) { const l = litter(m); g = l.length ? youngest(l) : 3; } const kin = G.kin && G.kin(m, v) ? 10 : 0; return Math.round(G.rel(m, v) + kin + (S().cats.some(k => k.mom === m.id && k.dad === v.id && G.age(k) < 3.3) ? 6 : 0) - 26 + 30 * clamp(g / 1.6) - (v.nw ? 40 : 0) - (G.temper(m) - .5) * 16 - (v.sex === 'm' ? 5 : 0)); };
  const boxOf = k => { const a = AG.get(k.id); if (!a) return null; if (k.pen) return S().items.find(i => i.uid === k.pen) || null; return S().items.find(i => G.I[i.id].nest && !G.I[i.id].pen && hyp(i.x - a.x, i.z - a.z) < .75) || null; };
  const spotAt = (it, a, b) => { const B = H.box(it.id, it.r), o = []; for (const [nx, nz] of SIDE) { const d = nx ? (nx > 0 ? B[1] : -B[0]) : nz > 0 ? B[3] : -B[2]; for (const u of [0, .35, -.35]) { const x = it.x + nx * (d + .34 * b) + (nx ? 0 : u), z = it.z + nz * (d + .34 * b) + (nx ? u : 0); if (H.isOpen(x, z) && H.free(x, z) && H.roomAt(x, z) === H.roomAt(it.x, it.z) && !H.hit(x, z, .14 * b) && !M9.taken(a, x, z, .3)) o.push([hyp(x - a.x, z - a.z), x, z]); } } o.sort((p, q) => p[0] - q[0]); return o[0] || null; };
  const seen = new Map();
  const visit = (c, a) => {
    if ([...AG.values()].some(b => b.v9)) return false; const R = H.roomAt(a.x, a.z); for (const m of S().cats) { if (m === c || m.sex !== 'f' || m.away || c.mom === m.id && G.age(c) < 4) continue; const l = litter(m); if (!l.length || (seen.get(m.id) || 0) > now) continue; const T = N9.trust(m, c, youngest(l)); if (T < -40) continue; const k = pick(l.filter(boxOf)), it = k && boxOf(k), b = k && AG.get(k.id); if (!it || !b || b.st === 'held' || H.roomAt(it.x, it.z) !== R || G.apart && G.apart(c, m)) continue; const p = spotAt(it, a, G.bulk(c)); if (!p) continue;
      if (!M9.go(a, p[1], p[2], 'n9see', { dur: rnd(7, 12), face: [b.x, b.z], gait: T > 34 ? 'happy' : T > 4 ? 'walk' : 'sneak' })) continue; seen.set(m.id, now + rnd(70, 150)); a.v9 = { m: m.id, k: k.id, it, T: T + rnd(-9, 9), s: 0, t: now }; return true; } return false;
  };
  const stepVisit = (c, a) => {
    const v = a.v9; if (!v) return; if (a.k !== 'n9see' || a.st !== 'do' && a.st !== 'go' || now - v.t > 60) { a.v9 = null; if (a.pk9 === 'n9see') a.pk9 = 0; return; } if (a.st !== 'do') return; a.pk9 = 'n9see'; a.pz9 = a.t % 6 < 3.6 ? 'n9see' : 'sit';
    const m = G.cat(v.m), b = m && AG.get(v.m), k = G.cat(v.k), kb = k && AG.get(v.k); if (!kb || !k || k.away) { a.dur = Math.min(a.dur, a.t + .3); return; } a.look = [kb.x, kb.y + .08, kb.z];
    const home = b && !m.away && !b.asleep && b.st === 'do' && !b.row && hyp(b.x - v.it.x, b.z - v.it.z) < 3.2 && H.roomAt(b.x, b.z) === H.roomAt(a.x, a.z);
    if (!v.s && a.t > 1.3) { v.s = 1; if (home) { b.look = c.id; if (b.k === 'idle' || b.k === 'loaf') b.yaw2 = Math.atan2(a.x - b.x, a.z - b.z); } }
    else if (v.s === 1 && a.t > 2.6) { v.s = 2;
      if (home && v.T < 4) { /* that is near enough */ v.bad = 1; if (b.k === 'nurse') { b.pk9 = 'nurse'; b.pz9 = 'n9warn'; b.w9u = now + 1.7; } else if (['idle', 'loaf', 'groom', 'lounge', 'watch'].includes(b.k) && b.y < .05) { X.here(b, 'idle', 2.2); b.pk9 = 'idle'; b.pz9 = 'hiss'; b.w9u = now + 1.6; b.yaw2 = Math.atan2(a.x - b.x, a.z - b.z); b.look = c.id; } G.emit('hiss', { c: m, d: c, s: 2 }); G.relAdd(c, m, -.5); a.dur = Math.min(a.dur, a.t + .5); }
      else if (v.T > 34) { v.ok = 1; K9.mew(a, 'trill', .5); G.relAdd(c, m, 1.5); if (home && b.k !== 'nurse') K9.mew(b, 'purr', .4); a.dur = Math.max(a.dur, a.t + rnd(5, 8)); } else if (home) G.relAdd(c, m, .6); }
    else if (v.s === 2 && v.ok && a.t > a.dur - 1.6) { v.s = 3; G.emit('hearts', c); }
    if (a.t > a.dur - .3) { const it = v.it, bad = v.bad, ok = v.ok; a.v9 = null; a.pk9 = 0; a.look = null;
      if (bad) { const an = Math.atan2(a.x - it.x, a.z - it.z); for (const t of [0, .6, -.6, 1.2, -1.2, 1.9, -1.9]) { const x = a.x + sin(an + t) * 1.8, z = a.z + cos(an + t) * 1.8; if (H.isOpen(x, z) && H.free(x, z) && H.roomAt(x, z) === H.roomAt(a.x, a.z) && M9.go(a, x, z, 'idle', { dur: rnd(3, 6), gait: 'low' })) break; } }
      else if (ok) { /* an aunt keeps watch: she lies down beside the box, and mum can go and eat */ X.here(a, 'loaf', rnd(16, 28)); a.look = kb.id; c.aunt = (c.aunt || 0) + 1; if (home && b.k !== 'nurse' && m.n.food < 80) b.dur = Math.min(b.dur, b.t + 1); const s = S(); if (near9(a, 14) && (W.simSpeed || 1) <= 1 && !(s.nv9 > s.day)) { s.nv9 = +(s.day + 1.5).toFixed(2); G.toast(`${c.name} passt auf die Kitten von ${m.name} auf. ${m.name} vertraut ${c.name}.`, 'love', c.id); } } }
  };
  if (G.R9 && G.R9.want) { const w0 = G.R9.want; G.R9.want = (c, a, add) => { w0(c, a, add); if (G.age(c) < 4 || c.pen || c.nw || c.ill || a.y > .1 || !S().cats.some(k => k.mom && G.age(k) < 3.3 && !k.away)) return; add(c.traits.includes('curious') ? 52 : c.sex === 'f' ? 38 : 24, () => visit(c, a)); }; }
  const sa0 = G.stepAgents; G.stepAgents = dt => { now += dt; sa0(dt); if (!(dt > 0)) return; for (const a of AG.values()) { if (a.v9) { const c = G.cat(a.id); if (c) stepVisit(c, a); } if (a.w9n && !(a.k === 'baby')) a.w9n = null; if (a.w9u && now > a.w9u) { a.w9u = 0; a.pk9 = 0; } if (a.o9 && !a.o9.sn) { const c = G.cat(a.id); if (c) notice(c, a); } } };
  G.on('catgone', c => seen.delete(c.id));

  /* what it is doing, and what a mother allows, on the card */
  { const d0 = G.doing; if (d0) G.doing = c => { const a = AG.get(c.id); if (a && a.e9) return 'Klettert hinaus'; if (a && a.w9n) return a.w9n.s === 'back' ? 'Auf dem Rückweg ins Nest' : 'Aus dem Nest gepurzelt'; if (a && a.k === 'n9see') return 'Schaut sich die Kitten an'; if (a && a.k === 'sit9') return 'Schaut sich die Welt an'; return d0(c); }; }
  const UI = G.ui; if (UI && UI.friendBox) { const o = UI.friendBox; UI.friendBox = c => {
    const h = o(c), l = c.sex === 'f' ? litter(c) : []; if (!l.length) return h; const g = youngest(l), V = S().cats.filter(v => v !== c && !v.away && G.age(v) >= 4 && !l.includes(v)).map(v => [v, N9.trust(c, v, g)]).sort((p, q) => q[1] - p[1]), ok = V.filter(v => v[1] > 34), look = V.filter(v => v[1] > 4 && v[1] <= 34), no = V.filter(v => v[1] <= 4), nm = q => q.slice(0, 4).map(v => UI.h.esc(v[0].name)).join(', ') + (q.length > 4 ? ` +${q.length - 4}` : ''); if (!V.length) return h;
    return `<div class="box"><h3>Wer in die Nähe ihrer Kitten darf</h3>${ok.length ? `<p class="sz"><b>Welcome:</b> ${nm(ok)}</p>` : ''}${look.length ? `<p class="sz"><b>Darf schauen:</b> ${nm(look)}</p>` : ''}${no.length ? `<p class="sz"><b>Noch nicht:</b> ${nm(no)}</p>` : ''}<p class="sz mut">${g < .8 ? 'In den ersten Tagen lässt sie fast niemanden heran. Das wird mit jeder Woche leichter.' : 'Freunde und Familie dürfen zuerst. Jeder ruhige Besuch hilft.'}</p></div>` + h;
  }; }
}
