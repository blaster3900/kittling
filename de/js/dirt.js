/* What cats leave behind: muddy paw prints after the garden, and fur everywhere. Only the facts are here, cleanup.js draws them and hands out the mop.
   A walking cat puts the hind paw into the print of the front paw and keeps its claws in, so a walk is one line of single prints without claw marks. */
{
  const { rnd, clamp, pick } = G.util, H = G.house, X = H.api, rt = G.rt, A = G.agents, S = () => G.S(), hyp = Math.hypot, r2 = v => Math.round(v * 100) / 100;
  const D = G.dirt = { MAXP: 230, MAXF: 250, rev: 1, born: new Map() };
  /* p: prints [x, z, turn, size, strength, side, variant]; f: fur [x, z, size, colour, variant, thing, height]; w: how wet the garden is; r: rooms with a fresh floor; wool: fur collected so far */
  D.of = () => { const s = S(); return s.dirt || (s.dirt = { w: 0, p: [], f: [], r: {}, wool: 0 }); };
  const touch = () => { D.rev++; };

  /* ---------- the ground outside ---------- */
  const DRY = [.13, .03, .19, .17];
  D.wet = () => S() ? Math.max(D.of().w, DRY[G.season()]) : 0;
  const lawn = (x, z) => z > 5.3 && H.gy(x, z) < -.225;
  /* what takes mud off a paw: the thin mat behind the front door, or a proper one */
  const MATS = { matdoor: .8, matpaw: .66 };
  D.matAt = (x, z) => { for (const i of S().items) if (MATS[i.id]) { const [w, d] = H.ext(i.id, i.r); if (Math.abs(i.x - x) < w && Math.abs(i.z - z) < d) return MATS[i.id]; } return x > 1.95 && x < 3.05 && z > 3.25 && z < 3.87 ? .82 : 0; };

  /* cats don't like wet grass: after the rain they go out less often */
  { const o = G.outMood; G.outMood = c => o(c) * (1 - .45 * D.of().w); }

  /* ---------- one paw comes down ---------- */
  D.tread = (c, a, x, z, yaw, side) => {
    if (H.out(x, z)) { if (lawn(x, z)) { const w = D.wet() * (G.R9 ? 1 - G.R9.v('wash') / 100 : 1); if (w > a.mud) a.mud += (w * rnd(.75, 1.15) - a.mud) * .13; } else a.mud *= .985; if (a.mud > 1) a.mud = 1; a.outside = 1; return; }
    if (!(a.mud > 0)) return; const m = D.matAt(x, z); if (m) { a.mud *= m; return; }
    if (a.mud > .08 && H.isOpen(x, z)) print(x, z, yaw, G.bulk(c) * (G.age(c) < 12 ? 1.12 : 1), a.mud * rnd(.86, 1.08), side); a.mud *= .85; if (a.mud < .06) a.mud = 0;
  };
  function print(x, z, yaw, s, k, side) { const d = D.of(); if (d.p.length >= D.MAXP) { let b = 0; for (let i = 1; i < 60; i++) if (d.p[i][4] < d.p[b][4]) b = i; d.p.splice(b, 1); } const e = [r2(x), r2(z), r2(yaw + rnd(-.12, .12)), r2(s), r2(clamp(k, .05, 1)), side > 0 ? 1 : 0, Math.floor(rnd(0, 100))]; d.p.push(e); D.born.set(e, 0); touch(); S().stats.prints = (S().stats.prints || 0) + 1; G.emit('print', { x, z, k }); }
  D.print = print;

  /* a cat that comes in with wet paws often sits down and licks them clean first; with practice more and more often */
  D.washes = c => clamp(.3 + (c.pw || 0) * .055 + (c.traits.includes('elegant') ? .22 : 0) - (c.traits.includes('lazy') ? .1 : 0) - (G.age(c) < 16 ? .14 : 0) - (G.mudHurry ? .1 : 0), .06, .92);
  function came(c, a) { a.outside = 0; if (a.mud < .13) return; c.n.clean = Math.max(0, c.n.clean - 7 * a.mud); G.emit('mudin', { c, a }); if (a.prey || a.load || a.st !== 'go' || a.run > 1) return; if (G.rnd() < D.washes(c)) a.wipe = rnd(.05, .5); }
  D.sitWash = (c, a) => { X.release(a); a.it = null; { const lg = G.rnd() < .5; a.q = [['groom', lg ? rnd(4.6, 7) : rnd(2, 3.4), lg ? 'washleg' : ''], ['shake', .9]]; } a.wr = G.rnd() < .5 ? 'R' : ''; X.here(a, 'groom', rnd(2.6, 3.8)); a.washing = 1; };

  /* ---------- fur ---------- */
  /* spring is the big one, autumn the second. Long and thick coats lose more, curly ones little, bald ones none */
  const SEAS = [1.55, .9, 1.3, .8]; D.season = () => SEAS[G.season()];
  D.shed = c => { const L = G.look(c), age = G.age(c); if (L.bald || L.fur <= 0) return 0; return (L.curly ? .4 : L.long ? 1.7 : .7 + L.fur * 1.1) * (age < 6 ? .08 : age < 16 ? .35 : G.stage(c) === 'senior' ? 1.15 : 1) * D.season() * (1 - .6 * D.brushed(c)) * (c.happy < 40 ? 1.3 : 1) * (c.ill ? 1.25 : 1); };
  /* a good brushing holds for about a day */
  D.brushed = c => c.br ? clamp(c.br[1] - (S().day - c.br[0]) * .8) : 0;
  { const o = G.brush; G.brush = (c, k = 1) => { c.br = [r2(S().day), r2(clamp(D.brushed(c) + .13 * k))]; o(c, k); }; }
  /* more cats in one room lose more fur than the same cats spread over the house: they play, wash and squabble more */
  D.crowd = id => { const n = H.pop(id), over = Math.max(0, n - H.comfy(id)); return Math.min(2.5, 1 + .09 * Math.max(0, n - 1) + .12 * over); };
  const RATE = 1.5; let furT = 0;
  const tint = c => { const L = G.look(c), l = [L.base, L.base, L.belly || L.base]; return parseInt(String(pick(l)).slice(1), 16) || 0xcbb9a8; };
  D.fur = (x, z, s, col, uid, y) => {
    const d = D.of(); let n = null, bd = uid ? .16 : .3; const R = H.roomAt(x, z); let cnt = 0, w = null, wd = 9; for (const f of d.f) { if ((f[5] || 0) !== (uid || 0)) continue; const q = hyp(f[0] - x, f[1] - z); if (q < bd && f[2] < 1.5) { bd = q; n = f; } if (!uid && (H.roomAt(f[0], f[1]) || 0) === R) { cnt++; if (q < wd) { wd = q; w = f; } } }
    if (!n && (cnt > 44 || d.f.length >= D.MAXF)) n = w || d.f[0]; if (n) { n[2] = r2(Math.min(1.75, n[2] + s * .42)); if (G.rnd() < .25) n[3] = col; touch(); return n; }
    const e = [r2(x), r2(z), r2(s), col, Math.floor(rnd(0, 100)), uid || 0, r2(y || 0)]; d.f.push(e); D.born.set(e, 0); touch(); G.emit('tuft', e); return e;
  };
  const softs = { sleep: 1, perch: 1 }; D.soft = id => { const I = G.I[id]; return !I.out && (I.use === 'sleep' || ['sofa', 'arm', 'bean', 'day'].includes(id)); };
  function lose(c, a) {
    const s = rnd(.38, .8) * (G.look(c).long ? 1.2 : 1), col = tint(c), P = a.it && a.st === 'do' && a.y > .05 && H.SPOTS[a.it.id], p = P && P[a.spot];
    if (p && D.soft(a.it.id) && G.rnd() < .55) { const w = H.local(a.it, [p[0] + rnd(-.24, .24), p[1], p[2] + rnd(-.18, .18)]); D.fur(w[0], w[2], s * .8, col, a.it.uid, p[1]); return true; }
    if (H.out(a.x, a.z) || c.pen) return true; for (let k = 0; k < 8; k++) { const an = rnd(6.28), r = rnd(.12, .5), x = a.x + Math.sin(an) * r, z = a.z + Math.cos(an) * r; if (H.out(x, z) || !H.isOpen(x, z) || H.hit(x, z, .06)) continue; D.fur(x, z, s, col); return true; } return false;
  }
  /* loose tufts slide along when somebody runs past, and end up along the walls and next to the furniture */
  const roll = new Map(); D.rolling = roll;
  D.push = (f, vx, vz) => { const o = roll.get(f) || [0, 0]; o[0] = clamp(o[0] + vx, -1.6, 1.6); o[1] = clamp(o[1] + vz, -1.6, 1.6); roll.set(f, o); };
  function drift(dt) {
    const l = D.of().f; if (!l.length) return; for (const a of A.values()) { if ((a.rs || 0) < 1.25 || a.y > .05 || H.out(a.x, a.z)) continue; for (const f of l) { if (f[5]) continue; const dx = f[0] - a.x, dz = f[1] - a.z; if (Math.abs(dx) > .42 || Math.abs(dz) > .42) continue; const n = hyp(dx, dz) || 1; if (n > .42) continue; D.push(f, (a.ru * .35 + dx / n * .5) * dt * 6, (a.rv * .35 + dz / n * .5) * dt * 6); } }
    for (const [f, v] of roll) { if (!l.includes(f)) { roll.delete(f); continue; } let x = f[0] + v[0] * dt, z = f[1] + v[1] * dt; const h = H.out(x, z) || !H.isOpen(x, z) ? [0, 0, 9] : H.hit(x, z, .07); if (h) { if (h[2] < .5) { x += h[0] * h[2]; z += h[1] * h[2]; if (!H.isOpen(x, z) || H.out(x, z)) { x = f[0]; z = f[1]; } } else { x = f[0]; z = f[1]; } v[0] *= .3; v[1] *= .3; } f[0] = x; f[1] = z; const q = Math.exp(-dt * 2.6); v[0] *= q; v[1] *= q; if (hyp(v[0], v[1]) < .03) { roll.delete(f); f[0] = r2(x); f[1] = r2(z); } touch(); }
  }

  /* ---------- the robot takes the fur it drives over, until its box is full. Mud it only smears, unless it can wipe ---------- */
  D.VBOX = { vac: 12, vac2: 20, vac3: 32, vac4: 48, vac5: 80, vac6: 120 }; D.vfull = i => (i.bx || 0) >= (D.VBOX[i.id] || 12);
  D.vacGoal = i => { if (D.vfull(i)) return null; const z0 = H.zone(i.x, i.z); let b = null, bd = 9; for (const f of D.of().f) { if (f[5] || H.zone(f[0], f[1]) !== z0 || H.hit(f[0], f[1], .12)) continue; const q = hyp(f[0] - i.x, f[1] - i.z) - f[2]; if (q < bd) { bd = q; b = f; } } return b; };
  /* into the box with it. True when the box is full now */
  D.suck = (i, f) => { const l = D.of().f, k = l.indexOf(f); if (k < 0) return false; l.splice(k, 1); i.bx = r2((i.bx || 0) + f[2]); touch(); G.emit('sucked', { i, f }); if (!D.vfull(i)) return false; G.emit('vacfull', i); return true; };
  D.robots9 = dt => robots(dt); function robots(dt) { for (const i of S().items) { if (!G.I[i.id].roam) continue; const v = rt.vacs.get(i.uid); if (!v || v.rid) continue; const d = D.of(); if (!D.vfull(i)) for (let k = d.f.length - 1; k >= 0; k--) { const f = d.f[k]; if (f[5] || Math.abs(f[0] - i.x) > .32 || Math.abs(f[1] - i.z) > .32) continue; if (D.suck(i, f)) break; } if (G.I[i.id].mop) for (const p of d.p) if (Math.abs(p[0] - i.x) < .3 && Math.abs(p[1] - i.z) < .3) D.fade(p, dt * 1.1); } }
  D.emptyVac = i => { const n = i.bx || 0; if (n < 1) return 0; i.bx = 0; D.wool(n * .7); G.gain('scoop', 'Care', i); G.ev('clean'); return n; };

  /* ---------- cleaning ---------- */
  const drop = (l, e) => { const i = l.indexOf(e); if (i >= 0) { l.splice(i, 1); D.born.delete(e); touch(); } };
  D.fade = (p, k) => { p[4] -= k; if (p[4] <= .04) { drop(D.of().p, p); return true; } touch(); return false; };
  D.take = f => { drop(D.of().f, f); roll.delete(f); };
  /* how much there is in a room: marks, fur, puddles. 1 is a room that really wants a mop */
  let T = { rev: 0 }; D.tally = () => {
    const st = S(), k = D.rev + '|' + st.mess.length; if (T.k === k) return T.m; const m = {}, at = (x, z) => { const R = H.roomAt(x, z), id = R && !R.out && st.rooms[R.id] ? R.id : z >= 4 ? '' : 'living'; return id && (m[id] || (m[id] = { p: 0, f: 0, s: 0, n: 0, on: 0, w: 0 })); }, d = D.of();
    for (const p of d.p) { const q = at(p[0], p[1]); if (q) { q.p += p[4]; q.n++; q.w += .35 + p[4]; } } for (const f of d.f) { const q = at(f[0], f[1]); if (!q) continue; if (f[5]) q.on += f[2]; else { q.f += f[2]; q.n++; q.w += .35 + f[2]; } } for (const o of st.mess) { const q = at(o.x, o.z); if (q) { q.s++; q.n++; q.w += 3; } }
    for (const id in m) m[id].k = clamp((m[id].p * .9 + m[id].f * .8 + m[id].s * 2.5) / 16); T = { k, m }; return m;
  };
  D.room = id => D.tally()[id] || { p: 0, f: 0, s: 0, n: 0, on: 0, w: 0, k: 0 };
  D.worst = (not, min = 0) => { let b = '', bk = min; for (const [id, q] of Object.entries(D.tally())) if (id !== not && q.k > bk) { bk = q.k; b = id; } return b; };
  /* collected fur: Granny Joan makes felt from it */
  D.WOOL = 60; D.wool = n => { const d = D.of(), w = d.wool || 0; d.wool = r2(w + n); if (d.wool >= D.WOOL) { d.wool = r2(d.wool - D.WOOL); G.emit('felt'); } G.emit('wool', n); };
  /* a room is done: a small thank you, and the floor stays fresh for a while */
  D.done = (id, w) => { const st = S(), d = D.of(); d.r[id] = r2(st.day); const n = Math.round(clamp(w * .32, 1, 14)); G.earn(n, 'Tidying'); G.addXp(Math.round(clamp(w * .55, 2, 26) * (1 + .05 * (st.lvl - 1))), 'Care'); st.stats.floors = (st.stats.floors || 0) + 1; G.ev('mop'); G.ev('clean'); for (const c of st.cats) { const a = A.get(c.id); if (a && !c.away && (H.roomAt(a.x, a.z) || {}).id === id) c.happy = Math.min(100, c.happy + 4); } G.emit('floor', { id, w, n }); return n; };
  D.fresh = id => { const t = D.of().r[id]; return t !== undefined && S().day - t < .9; };
  /* a tidy house feels better, a dirty one a little worse: 6 points up, 14 down at most */
  { const o = G.comfort; G.comfort = () => { const st = S(); if (!st || !st.rooms) return o(); let n = 0, k = 0; const t = D.tally(); for (const id in st.rooms) { if (G.R[id].out) continue; n++; const q = t[id]; k += (q ? -14 * Math.pow(q.k, 1.3) : 0) + (D.fresh(id) && (!q || q.k < .15) ? 6 : 0); } return Math.round(clamp(o() + k / Math.max(1, n), 0, 100)); }; }

  /* ---------- every step ---------- */
  let tick = 0;
  D.step = dt => {
    const st = S(); if (!st || !st.started) return; const d = D.of(), wet = G.wet(); if (wet > .05) d.w = Math.min(1, d.w + (1 - d.w) * wet * dt / 40); else if (d.w > 0) d.w = Math.max(0, d.w - dt / (G.DAY * .7) * (G.season() === 1 ? 1.7 : 1));
    for (const c of st.cats) {
      const a = c.away ? null : A.get(c.id); if (!a || c.pen || a.by || ['held', 'fall', 'boxed', 'scene'].includes(a.st)) continue; if (a.mud === undefined) { a.mud = 0; a.sd = 0; a.sf = 1; a.fu = G.rnd(); } const out = H.out(a.x, a.z);
      if (a.outside && !out && a.z < 3.75) came(c, a);
      if (a.wipe !== undefined && (a.wipe -= dt) < 0 && !out) { a.wipe = undefined; if (a.st === 'go' && a.y < .02 && a.z < 3.3) D.sitWash(c, a); else if (a.st === 'go') a.wipe = .1; }
      if (a.k === 'groom' && a.st === 'do' && a.mud > 0) { a.mud = Math.max(0, a.mud - dt * .22); if (a.mud === 0 && a.washing) { a.washing = 0; c.pw = Math.min(8, (c.pw || 0) + .25); } }
      if (a.mud > 0 && !out && a.st === 'do') a.mud = Math.max(0, a.mud - dt * .004); /* it dries and crumbles off */
      if (a.rig > 0) a.rig -= dt; if ((out || a.mud > 0) && a.y < .04 && ['go', 'chase', 'hunt', 'date'].includes(a.st)) { a.sd += Math.min(a.rs || 0, 6) * dt; const L = .235 * G.bulk(c) * (a.rs > 1.6 ? 1.9 : 1); if (a.sd > L) { a.sd %= L; a.sf = -a.sf; if (out || !(a.rig > 0)) { const o = .05 * G.bulk(c) * a.sf; D.tread(c, a, a.x + Math.cos(a.yaw) * o + Math.sin(a.yaw) * .2 * G.bulk(c), a.z - Math.sin(a.yaw) * o + Math.cos(a.yaw) * .2 * G.bulk(c), a.yaw, a.sf); } } }
    }
    drift(dt); if ((tick += dt) < .5) return; const q = tick; tick = 0; robots(q); if (st.lvl < 2 && !st.stats.sold) return;
    const crowd = {}; for (const c of st.cats) { const a = c.away || c.pen ? null : A.get(c.id); if (!a || a.fu === undefined) continue; const R = H.roomAt(a.x, a.z); if (!R || R.out) continue; const m = crowd[R.id] || (crowd[R.id] = D.crowd(R.id)); a.fu += RATE * D.shed(c) * m * q / G.DAY * (a.k === 'groom' || a.k === 'tussle' || a.k === 'rub' ? 2 : 1); if (a.fu >= 1 && a.st !== 'hop') { if (lose(c, a)) a.fu -= 1; } }
  };
  { const o = G.stepYard; G.stepYard = dt => { o(dt); D.step(dt); }; }
  /* things move, go into the storage or are sold: fur that lay on them goes too */
  G.on('items', () => { const st = S(); if (!st || !st.dirt) return; const d = st.dirt; let n = 0; for (const f of d.f) if (f[5]) { const i = st.items.find(i => i.uid === f[5]); if (!i) { f[5] = -1; n = 1; } } if (n) { d.f = d.f.filter(f => f[5] !== -1); touch(); } });
  G.on('house', touch);

  /* back after a while: the neighbour swept the worst away */
  { const L = G.life, o = L.wake; L.wake = ms => { const r = o(ms), st = S(); if (r && st.dirt) { const d = st.dirt; d.w = 0; d.p = d.p.filter(p => p[4] > .3).slice(-6); d.f = d.f.filter((f, i) => i % 3 === 0).slice(0, 14); touch(); } return r; }; }

  /* wiping the paws of a cat with a towel: it learns that clean paws are nice */
  D.wipe = c => { const a = A.get(c.id); if (!a || !(a.mud > .05)) return false; const m = a.mud; a.mud = 0; a.wipe = undefined; c.pw = Math.min(8, (c.pw || 0) + 1); c.n.clean = Math.min(100, c.n.clean + 6); S().stats.wiped = (S().stats.wiped || 0) + 1; G.gain('brush', 'Care', c); G.ev('wipe'); if (G.befriend) G.befriend(c, .3); G.emit('wiped', { c, m }); return true; };
}
