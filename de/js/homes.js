/* Who lives where: every cat can have a room of its own. It eats and sleeps there, everything else it still does wherever it likes.
   saved: c.hm = room of a cat ('' = had one before), S.hm = { r: { room: { n: own name, i: picture, f: food, p: portion -1 0 1 } }, dh, dn: hints about closed doors, bt: bed time told } */
{
  const S = () => G.S(), H = G.house, m9 = G.move9, { rnd, clamp } = G.util, HM = () => { const s = S(); return s.hm && s.hm.r ? s.hm : s.hm = { ...s.hm, r: {} }; };
  const X = G.homes = {}, F = G.FOODS, hyp = Math.hypot, A = c => G.agents.get(c.id);
  X.LVL = 4; X.HM = HM;
  X.on = () => S().lvl >= X.LVL && G.ROOMS.filter(r => !r.out && S().rooms[r.id]).length > 1 || S().cats.some(c => c.hm);
  X.ok = r => { const d = r && G.R[r]; return !!(d && !d.out && S().rooms[r]); };
  X.rooms = () => G.ROOMS.filter(r => X.ok(r.id));
  /* small ones live where their mother lives */
  X.mum = c => c.mom && G.age(c) < G.WEAN && S().cats.find(x => x.id === c.mom && !x.away) || null;
  X.of = c => { if (!c) return null; const m = X.mum(c), r = m ? m.hm : c.hm; return X.ok(r) ? r : null; };
  X.list = r => S().cats.filter(c => X.of(c) === r);
  X.name = r => { const q = HM().r[r]; return q && q.n || (G.R[r] || {}).n || ''; };
  const RM = r => HM().r[r] = HM().r[r] || {}, tidyR = r => { const q = HM().r[r]; if (q && !Object.keys(q).length) delete HM().r[r]; };
  X.sign = (r, o) => { const q = RM(r); for (const k in o) if (o[k] === '' || o[k] == null) delete q[k]; else q[k] = o[k]; tidyR(r); G.emit('home', null); };
  const at = i => { const r = H.roomAt(i.x, i.z); return r ? r.id : ''; }; X.at = at;

  /* ---------- what stands in every room, worked out again only when something was moved ---------- */
  let inf = {}, infS = null; const clear = () => { inf = {}; }; G.on('items', clear); G.on('house', clear);
  X.info = r => {
    if (infS !== S().items) { infS = S().items; inf = {}; } let q = inf[r]; if (q && q.n === S().items.length) return q; q = inf[r] = { n: S().items.length, eat: [], sleep: [], climb: [], litter: [], drink: [], nest: 0, beds: 0, cap: 0 };
    for (const i of S().items) { if (at(i) !== r) continue; const I = G.I[i.id]; if (Array.isArray(q[I.use])) q[I.use].push(i); if (I.nest) q.nest++; if (I.use === 'sleep') q.beds += (H.SPOTS[i.id] || [0]).length; if (I.use === 'eat') q.cap += I.cap; } return q;
  };

  /* ---------- the food of a room ---------- */
  X.food = r => { const q = r && S().hm && HM().r[r]; return q && F[q.f] ? q.f : ''; }; X.part = r => { const q = r && S().hm && HM().r[r]; return q && q.p || 0; };
  { const f0 = G.foodOf; G.foodOf = it => F[it.fd] ? it.fd : S().hm && it.x !== undefined && X.food(at(it)) || f0(it); }
  { const s0 = G.swapFood; G.swapFood = (it, k) => { const f = !k && it.x !== undefined && X.food(at(it)); if (!f) return s0(it, k); const ok = s0(it, f); delete it.fd; return ok; }; }
  X.canFood = k => !!F[k] && F[k].lvl <= S().lvl && (!F[k].cold || !!G.unit('cold'));
  X.light = () => X.canFood('lean') ? 'lean' : X.canFood('light') ? 'light' : ''; X.strong = () => X.canFood('rich') ? 'rich' : '';
  /* 'light', 'rich', '' = as everywhere, 'own' = a food chosen by hand */
  X.kind = r => { const f = X.food(r), p = X.part(r); return !f && !p ? '' : f === 'light' || f === 'lean' || !f && p < 0 ? 'light' : f === 'rich' || !f && p > 0 ? 'rich' : 'own'; };
  X.meal = (r, f, p = 0) => { const q = RM(r), o = X.food(r); if (f) q.f = f; else delete q.f; if (p) q.p = p; else delete q.p; tidyR(r); if ((f || '') !== o) for (const i of X.info(r).eat) { delete i.fd; G.swapFood(i, ''); } G.emit('home', null); };
  X.set3 = (r, k) => { if (k === 'light') { const f = X.light(); X.meal(r, f, f ? 0 : -1); } else if (k === 'rich') { const f = X.strong(); X.meal(r, f, f ? 0 : 1); } else X.meal(r, '', 0); };

  /* where the weight goes. In a room with a food of its own the portions are measured: it slims down or builds up to a good weight and stops there */
  const LO = .99, HI = 1.05;
  X.wt = (c, wt) => { const r = S().hm && X.of(c), q = r && HM().r[r]; if (!q || !q.f && !q.p || c.fed <= 34) return wt; if (q.p) wt += q.p * .16; if (wt < c.w && c.w <= LO || wt > c.w && c.w >= HI) wt = c.w; return clamp(wt, .68, 1.72); };
  /* what the food of a room would do to this cat: { k: -1 lighter, 1 heavier, 0 stays, off: 1 too round, -1 too thin, ok: gets to a good weight, days: until then } */
  X.trend = (c, r = X.of(c)) => {
    const w = c.w, off = w > 1.14 ? 1 : w < .9 ? -1 : 0, own = r && (X.food(r) || X.part(r)), f = F[r ? X.food(r) || S().food : c.fd || S().food] || F.kibble, T = c.traits.map(t => G.TRAITS[t]), lean = T.reduce((s, t) => s + (t.fat || 0) - (t.act || 0) * .35, 0);
    let wt = 1 + f.fat + lean - .02 + (c.neut ? .05 : 0) + (r ? X.part(r) * .16 : 0); if (f.keep) wt = Math.max(wt, f.keep); wt = clamp(wt, .68, 1.72); if (own && (wt < w && w <= LO || wt > w && w >= HI)) wt = w; const k = wt < w - .03 ? -1 : wt > w + .03 ? 1 : 0; if (!off) return { k: own ? 0 : k, days: 0, ok: 1, off };
    if (off < 0 && G.age(c) >= 10) wt = Math.min(wt, 1.12); const goal = off > 0 ? 1.13 : .91; if (off > 0 ? wt >= goal - .02 : wt <= goal + .02) return { k, days: 0, ok: 0, off }; const rate = off > 0 ? .09 * (f.down || 1) : (G.age(c) < 10 ? .24 : .11) * (f.up || 1); return { k: -off, days: Math.max(1, Math.round(Math.log((w - wt) / (goal - wt)) / rate + .4)), ok: 1, off };
  };

  /* ---------- moving house ---------- */
  const pend = []; X.pend = pend;
  X.set = (c, r, o = {}) => {
    if (!c) return false; const to = X.ok(r) ? r : '', was = c.hm; if ((was || '') === to) return false; HM(); c.hm = to; if (to && was === undefined && G.age(c) >= G.WEAN) G.addXp(3, 'Care', c);
    const a = A(c); if (a) { a.mv9 = to ? { r: to, s: 0, t: 90 } : null; a.bed9 = -1; if (to && !o.quiet) pend.push(c.id); } G.emit('home', c); return true;
  };
  const mid = r => H.center(G.R[r]), can = (a, r) => { const c = mid(r), z = H.zone(c.x, c.z), q = H.zone(a.x, a.z); return z === q || H.out(a.x, a.z) && z >= 0 && z === H.zone(0, 0); }, isIn = (a, r) => { const q = H.roomAt(a.x, a.z); return !!q && q.id === r; }; X.isIn = isIn; X.can = can;
  const hash = (c, u) => { const x = Math.sin(c.id * 12.9898 + u * 78.233) * 43758.5453; return x - Math.floor(x); };
  const dark = () => { const h = G.hour(); return h >= 21 || h < 5.5; }, nightNo = () => Math.floor(S().day);
  /* a place of its own on the floor of the room, always about the same one */
  const corner = (c, r) => { const o = mid(r); for (let k = 0; k < 6; k++) { const x = o.x + (hash(c, 3 + k) - .5) * 5.6, z = o.z + (hash(c, 9 + k) - .5) * 5.6; if (H.free(x, z) && !H.hit(x, z, .3)) return [x, z]; } const p = H.near(o.x, o.z) || o; return [p.x, p.z]; };

  /* ---------- eating: at home when there is something, never starving ---------- */
  const other = l => { const f = l.filter(i => !X.food(at(i))); return f.length ? f : l; };
  X.eat = (c, a, l) => {
    if (!S().hm || !l.length) return l; const h = X.of(c); if (!h) return other(l); const own = l.filter(i => at(i) === h); if (own.length) return own;
    if (c.n.food < 42) return other(l); return X.info(h).eat.length && can(a, h) ? [] : other(l);
  };
  /* ---------- sleeping at home ---------- */
  let livT = -1, liv = {}; const lived = r => { if (livT !== S().day) { livT = S().day; liv = {}; for (const c of S().cats) { const h = X.of(c); if (h) liv[h] = 1; } } return liv[r]; };
  X.bed = (c, i) => { if (!S().hm) return 0; const r = at(i), h = X.of(c); return h ? r === h ? 3 : 0 : lived(r) ? -2.4 : 0; };
  X.nest = (c, i) => X.of(c) === at(i) ? 1 : 0;
  X.rest = (c, a, b, kid, night, o = {}) => {
    if (!S().hm) return false; const h = X.of(c); if (!h || !can(a, h)) return false; const R = X.info(h), here = isIn(a, h); if (!night && !here && (!R.beds || G.rnd() < .15)) return false;
    const long = rnd(17, 31) * (night ? 1.5 : 1) * (c.traits.includes('lazy') ? 1.25 : 1), val = i => (G.I[i.id].pow - 1) * 1.6 + (c.spot === i.uid ? 4 : 0) + hash(c, i.uid) * 3 - hyp(i.x - a.x, i.z - a.z) * .06 + (G.I[i.id].use === 'climb' ? (b.taste.perch - 1.15) * 2.4 : 1.2) + (G.I[i.id].hide ? (b.taste.hide - .9) * 3 : 0); a.sv = null;
    const l = R.sleep.concat(kid ? [] : R.climb.filter(i => i.id !== 'pit')).filter(i => !(i.wr >= 100) && S().items.includes(i)).map(i => [i, val(i)]).sort((p, q) => q[1] - p[1]).slice(0, 6);
    for (const [i] of l) { const s = m9.freeSpot(i, c); if (s >= 0 && m9.toItem(a, i, 'sleep', long, { spot: s, onto: 1, gait: o.gait || 'walk' })) { a.kn = G.I[i.id].use === 'sleep' && G.rnd() < .55; return true; } }
    const p = here && !o.gait && G.rnd() < .5 ? [a.x, a.z] : corner(c, h), w = H.nook(a, p[0], p[1], .4 * G.bulk(c)); return !!w && m9.go(a, w[0], w[1], 'sleep', { dur: long * .8, gait: o.gait || 'walk' });
  };

  /* ---------- the way home: shut doors, hints ---------- */
  const shutWay = (a, r) => { /* the closed doors on the way, as few as possible */
    const from = H.roomAt(a.x, a.z), D = H.doors(), best = {}; if (!from) return []; const q = [[0, from.id, []]]; while (q.length) { q.sort((p, s) => p[0] - s[0]); const [n, k, l] = q.shift(); if (best[k]) continue; best[k] = 1; if (k === r) return l; for (const d of D) for (const [u, v] of [[d.a.id, d.b.id], [d.b.id, d.a.id]]) if (u === k && !best[v]) q.push([n + (d.shut ? 10 : 1), v, d.shut ? [...l, d] : l]); } return [];
  }; X.shutWay = shutWay;
  const knock = (c, a, h) => {
    if ((a.dk9 ?? -1) > S().day) return false; const l = shutWay(a, h); a.dk9 = S().day + .95; if (!l.length) return false; const d = l[0], v = d.ax === 'x' ? a.x - d.x : a.z - d.z, s = v < 0 ? -1 : 1, x = d.ax === 'x' ? d.x + s * .95 : d.x, z = d.ax === 'x' ? d.z : d.z + s * .95;
    const p = H.nook(a, x, z, .3); if (!p || !m9.go(a, p[0], p[1], 'idle', { dur: 1.6, face: [d.x, d.z] })) return false; a.q = [['meow', 2.6]]; const q = HM(), UI = G.ui;
    if ((q.dn || 0) < 5 && !(q.dh > S().day - 1.5) && UI && UI.live && !UI.busy && !UI.p && !UI.hasCoach() && !G.world.play.scene) { q.dh = +S().day.toFixed(2); q.dn = (q.dn || 0) + 1; UI.coach({ i: 'lock', t: `${c.name} will nach Hause, aber eine geschlossene Tür ist im Weg.`, b: [[l.length > 1 ? 'Türen öffnen' : 'Öffne die Tür', `homedoors:${l.map(d => d.k).join(',')}`]], x: 'nocoach', k: 'hdoor', life: 20 }); } return true;
  };
  if (G.ui && G.ui.A) G.ui.A.homedoors = l => { G.ui.coach(); G.ui.A.opendoors(l); };

  /* ---------- what a cat with a home thinks about first ---------- */
  X.next = (c, a) => {
    if (!S().hm) return false; const h = X.of(c), n = c.n; if (a.mv9) { if (h !== a.mv9.r) a.mv9 = null; else if (moving(c, a, h)) return true; } if (!h) return false; const own = isIn(a, h), night = dark();
    if (own) return night && !(c.bl >= 90) && n.food > 34 && n.energy < 97 && G.rnd() < .62 && X.rest(c, a, G.brain(c), G.age(c) < 6, 1);
    if (!can(a, h)) { if ((night && a.bed9 !== nightNo() || n.food < 46 && G.age(c) >= G.SOLID) && !c.apart) return knock(c, a, h); return false; }
    if (night && a.bed9 !== nightNo() && n.food >= 30 && (c.bl || 0) < 105) { a.bed9 = nightNo(); return X.rest(c, a, G.brain(c), G.age(c) < 6, 1, { gait: 'happy' }); } return false;
  };
  function moving(c, a, h) {
    const M = a.mv9; if (!can(a, h)) { if (!M.k) { M.k = 1; return knock(c, a, h); } return false; }
    if (M.s === 0) { const R = X.info(h), t = R.sleep.length ? R.sleep[Math.floor(hash(c, 5) * R.sleep.length)] : null, p = t ? H.nook(a, t.x, t.z + (t.z > mid(h).z + 1.5 ? -1 : 1), .35 * G.bulk(c)) : null, w = p && at({ x: p[0], z: p[1] }) === h ? p : H.nook(a, ...corner(c, h), .35 * G.bulk(c)); if (!w || !m9.go(a, w[0], w[1], 'movein', { dur: 1.5, gait: 'happy' })) { a.mv9 = null; return false; } M.s = 1; M.t = 90; if (!isIn(a, h) && G.age(c) >= 3) carry(c, a); return true; }
    if (M.s === 1) { M.s = 2; M.t = 16; drop(a); a.it = null; m9.here(a, 'movein', 1.3); a.q = [['circle', 1.7], ['knead', 2.4], ['loaf', rnd(4, 8)]]; return true; }
    a.mv9 = null; return false;
  }
  const settled = (c, a) => { G.emit('hearts', c); G.emit('sound', 'soft'); c.n.love = Math.min(100, c.n.love + 6); c.happy = Math.min(100, c.happy + 4); G.emit('movedin', { c, r: X.of(c) }); };

  /* ---------- something from the old place comes along, in the mouth ---------- */
  const T = THREE, K = G.kit, pool = [], v3 = new T.Vector3();
  const make = k => { const M = c => K.mat(c, { roughness: 1 }), g = new T.Group(); if (k === 0) { g.add(K.sph(.085, M('#e58f86'), 0, 0, 0)); for (let i = 0; i < 3; i++) g.add(K.mesh(new T.TorusGeometry(.083, .007, 6, 20), M('#c96f68'), 0, 0, 0, i * 1.05, i * .7)); } else if (k === 1) g.add(K.box(.25, .05, .16, M('#8fc1b8'), 0, 0, 0, .024), K.box(.22, .045, .15, M('#f3e2c0'), .01, .04, 0, .02)); else if (k === 2) g.add(K.sph(.06, M('#a7a2b5'), 0, 0, 0, 1.5, .9, 1), K.sph(.026, M('#e8b7b4'), .06, .045, .03), K.sph(.026, M('#e8b7b4'), .06, .045, -.03)); else g.add(K.box(.24, .085, .18, M('#e9c987'), 0, 0, 0, .042), K.box(.1, .09, .08, M('#fff3dc'), 0, 0, 0, .03)); K.merge(g, 1); g.visible = false; return g; };
  const carry = (c, a) => { let p = pool.find(p => !p.id); if (!p) { if (pool.length > 4) return; const k = pool.length % 4; p = { g: make(k), k }; pool.push(p); G.world.S.add(p.g); } p.id = c.id; p.s = 0; p.t = 0; a.tote = 1; };
  const drop = a => { a.tote = 0; for (const p of pool) if (p.id === a.id && !p.s) { p.s = 1; p.t = 0; p.y = p.g.position.y; } };
  const toteStep = dt => {
    for (const p of pool) {
      if (!p.id) continue; const c = G.cat(p.id), a = c && A(c), g = p.g; if (!a || c.away || a.hide) { p.id = 0; g.visible = false; continue; } p.t += dt;
      if (!p.s) { if (!a.tote || a.k !== 'movein') { if (a.mv9 && a.mv9.s === 1) a.mv9 = null; drop(a); continue; } const e = G.world.models.get(c.id), s = G.bulk(c), b = e && e.m && e.m.bones && e.m.bones[G.BONE.head]; if (b) { v3.setFromMatrixPosition(b.matrixWorld); g.position.set(v3.x + Math.sin(a.yaw) * .15 * s, Math.max(.05, v3.y - .085 * s), v3.z + Math.cos(a.yaw) * .15 * s); } g.rotation.set(Math.sin(p.t * 7) * .1, a.yaw, Math.sin(p.t * 5.3) * .12); g.scale.setScalar(Math.max(.001, Math.min(1, p.t * 4)) * (.72 + .28 * s)); g.visible = true; }
      else { const y1 = p.k === 0 ? .075 : p.k === 2 ? .055 : .035, u = Math.min(1, p.t * 3.2), q = p.t > 24 ? Math.max(0, 1 - (p.t - 24) * 1.6) : 1; g.position.y = p.y + (y1 - p.y) * u * u; g.rotation.x *= .9; g.rotation.z *= .9; g.scale.setScalar(Math.max(.001, q)); if (q <= 0) { p.id = 0; g.visible = false; } }
    }
  };

  /* ---------- bed time: one after the other walks home ---------- */
  const EASY = { idle: 1, loaf: 1, lounge: 1, sleep: 1, doze: 1, perch: 1, window: 1, watch: 1, hide: 1, lurk: 1, groom: 1, bask: 1, graze: 1, roll: 1, meow: 1, tail: 1, sulk: 1, ball: 1, paw: 1, scratch: 1, peer: 1, greet: 1, yawn: 1, stretch: 1 };
  const loose = (c, a) => a && a.st === 'do' && EASY[a.k] && !m9.busy(a) && !a.load && !a.lab && !a.by && !a.date && !c.pen && !c.court && !c.away && !a.hide;
  const nudge = a => { if (a.k === 'sleep' || a.k === 'doze') { a.k = 'wake'; a.t = 0; a.dur = 1; a.q = a.y < .05 ? [['stretch', 1.4]] : []; } else { a.q = []; a.dur = Math.min(a.dur, a.t + .15); } };
  let line = null, lineT = 0, eve = -1, last = null, t5 = 0, showT = 0;
  X.bedtime = () => { const l = []; if (S().hm) for (const c of S().cats) { const h = X.of(c), a = A(c); if (!h || !a || c.away || G.age(c) < 2 || isIn(a, h) || !can(a, h) || a.bed9 === nightNo()) continue; const o = mid(h); l.push([c.id, h, hyp(o.x - a.x, o.z - a.z)]); } if (!l.length) return; l.sort((p, q) => p[1] < q[1] ? -1 : p[1] > q[1] ? 1 : p[2] - q[2]); line = l.map(x => x[0]); lineT = 0; const UI = G.ui; if (l.length > 2 && UI && UI.live && !UI.busy && !G.world.play.scene) { [79, 76, 74, 72].forEach((m, i) => G.emit('play9', { v: 'kal', m: [m], g: .34, t: i * .42 })); const q = HM(); if (!q.bt) { q.bt = 1; G.toast('Schlafenszeit. Alle gehen nach Hause.', 'info'); } } };
  const step = d => { // d: seconds of the game
    if (G.hour() >= 21 && eve !== nightNo()) { eve = nightNo(); X.bedtime(); }
    if (line && (lineT -= d) <= 0) { lineT = rnd(.55, 1.15); const c = G.cat(line.shift()), a = c && A(c); if (a && loose(c, a) && a.bed9 !== nightNo()) nudge(a); if (!line.length) line = null; }
    if ((showT -= d) <= 0 && pend.length) { showT = rnd(.35, .8); const c = G.cat(pend.shift()), a = c && A(c); if (a && a.mv9) { if (loose(c, a)) nudge(a); else if (a.st === 'go' && EASY[a.k]) m9.stop(a); } }
    if ((t5 += d) < .5) return; const e = t5; t5 = 0; if (!S().hm) return;
    for (const c of S().cats) { const a = A(c); if (!a || c.away) continue; const M = a.mv9; if (M) { if (M.s && (M.t -= e) < 0) { a.mv9 = null; drop(a); } else if (M.s === 2 && !M.h && a.k === 'knead') { M.h = 1; settled(c, a); } else if (M.s === 2 && !['movein', 'circle', 'knead', 'loaf'].includes(a.k)) { if (!M.h) settled(c, a); a.mv9 = null; } }
      if (a.k === 'sleep' && a.st === 'do') { const h = X.of(c); if (h && isIn(a, h)) { c.n.energy = Math.min(100, c.n.energy + 1.3 * e); c.n.love = Math.min(100, c.n.love + .25 * e); } } }
  };
  const run = () => { const s = S(); if (last === null || s.day < last || s.day - last > .05) { last = s.day; return; } const d = (s.day - last) * G.DAY; last = s.day; if (d > 0) step(d); };
  { const o = G.stepAgents; G.stepAgents = dt => { o(dt); run(); }; }
  if (G.ui) { const o = G.ui.lifeStep; G.ui.lifeStep = dt => { if (o) o(dt); toteStep(G.ui.busy || !G.ui.speed ? 0 : dt * (G.world.simSpeed || 1)); }; }
  if (G.R9) { const w0 = G.R9.want; G.R9.want = (c, a, add) => { if (S().hm && dark()) { const h = X.of(c); if (h && !isIn(a, h)) return; } w0(c, a, add); }; }
  /* weaned: it stays in the room it grew up in, until you say something else */
  G.on('grew', ({ c, i }) => { if (i !== 2 || c.hm !== undefined) return; const m = c.mom && G.cat(c.mom); if (m && X.ok(m.hm)) c.hm = m.hm; });
}
