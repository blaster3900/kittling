/* Claws. Every cat has to scratch: after a nap, to stretch, and to leave its mark. Where it does that is a matter of habit, and habits can be taught.
   What works is what works in real homes: a good post close to the spot they like, a reward while they use it, and sticky strips on the sofa. Scolding does nothing. */
{
  const { rnd, clamp, pick, wpick } = G.util, H = G.house, X = H.api, rt = G.rt, A = G.agents, S = () => G.S(), hyp = Math.hypot, r2 = v => Math.round(v * 100) / 100, r3 = v => Math.round(v * 1000) / 1000;
  const C = G.claws = { rev: 1 };
  /* what a thing is made of (c cloth, w wood) and how tempting it is: upright, steady and rough is best */
  const m = (k, o) => Object.entries(o).forEach(([id, w]) => { MAT[id] = [k, w]; }), MAT = C.MAT = {};
  m('c', { sofa: 1, arm: 1, day: 1, royal: .9, canopy: .75, bean: .6, yarnbed: .6, cloud: .5, hammock: .5, teepee: .5, heat: .45, loafbed: .45, igloo: .4, moonbed: .4 }); /* flat beds and cushions are left alone: a cat wants to stretch upwards */
  m('w', { bunk: .7, table: .6, shelf: .55, basket: .55, easel: .5, clock: .5, cabinet: .45, boat: .4, barrow: .4, mirror: .35, piano: .35, gram: .3 });
  /* posts and trees: how good they are. Rope, upright, steady and higher than a stretched cat is what cats choose */
  const POST = { post: .8, wave: .85, carrot: .95, cactus: .95, cone: 1, tower1: .85, tower2: 1, tower3: 1.1, tower4: 1.15, tower5: 1.2, tree1: .95, tree2: 1.05, tree3: 1.15, palm: 1.05 }; C.POST = POST; C.isPost = i => !!POST[i.id];
  const WEAR = { c: 3.8, w: 2.7, p: 4.5 }, frac = v => v - Math.floor(v);

  /* ---------- how well a cat knows where to scratch: 0 to 100 ---------- */
  C.skill = c => { if (c.sc === undefined) { const h = frac(c.id * .6180339), mum = c.mom && S().cats.find(k => k.id === c.mom); c.sc = Math.round(clamp((mum ? C.skill(mum) * .55 + 8 * h : 6 + 30 * h) + (G.fr ? G.fr(c) * 5 : 0), 0, 80)); } return c.sc; };
  C.word = c => { const s = C.skill(c); return s >= 95 ? 'Lässt das Sofa in Ruhe' : s >= 70 ? 'Nimmt fast immer den Kratzstamm' : s >= 40 ? 'Nimmt oft den Kratzstamm' : s >= 18 ? 'Nimmt manchmal den Kratzstamm' : 'Kratzt an allem'; };
  C.learn = (c, n) => { const o = C.skill(c); c.sc = r2(clamp(o + n * (1 - o / 135), 0, 100)); if (o < 95 && c.sc >= 95) { c.sc = 100; S().stats.clawed = (S().stats.clawed || 0) + 1; G.emit('clawpro', c); } return c.sc - o; };

  /* ---------- damage ---------- */
  C.wear = i => i.wr || 0; C.broken = i => (i.wr || 0) >= 100; C.mat = i => i.wall ? 'p' : (MAT[i.id] || ['c'])[0]; C.taped = i => i.tpe > S().day;
  /* walls: every room has four sides, each with its own patch of wallpaper */
  C.wallOf = (R, s) => { const st = S(); st.walls = st.walls || {}; const k = R.id + '|' + s; return st.walls[k] || (st.walls[k] = { wall: k, wr: 0, cw: [] }); };
  C.wallAt = w => { const [id, s] = w.wall.split('|'), c = H.center(G.R[id]), d = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[s]; return { R: G.R[id], c, nx: -d[0], nz: -d[1], x: c.x + d[0] * 3.9, z: c.z + d[1] * 3.9, ux: d[1] ? 1 : 0, uz: d[0] ? 1 : 0 }; };
  C.cost = i => { const full = i.wall ? 14 + 5 * (S().rooms[i.wall.split('|')[0]] || { lvl: 1 }).lvl : 7 + (G.I[i.id].cost || 90) * .11; return Math.max(2, Math.round(full * (.25 + .75 * (i.wr || 0) / 100) * (C.broken(i) ? 1.4 : 1))); };
  C.hurt = (i, n, mark) => { const o = i.wr || 0; i.wr = r2(Math.min(i.wall ? 99 : 100, o + n)); if (mark) { i.cw = i.cw || []; /* the same place again: the tear grows */ const nr = i.cw.find(q => hyp(q[0] - mark[0], q[1] - mark[1], q[2] - mark[2]) < (i.wall ? .2 : .15)) || (i.cw.length >= 14 ? pick(i.cw) : null); if (nr) nr[5] = r2(Math.min(1, nr[5] + .22)); else i.cw.push(mark); } C.rev++; if (o < 100 && i.wr >= 100) { S().stats.broke = (S().stats.broke || 0) + 1; G.emit('broke', i); G.emit('items'); } };
  C.fix = i => { const w = i.wr || 0; i.wr = 0; i.cw = []; C.rev++; S().stats.mended = (S().stats.mended || 0) + 1; G.ev('mend'); G.addXp(G.xk(Math.round(3 + w * .12)), 'Care', i.wall ? null : i); G.emit('mended', { i, w }); if (w >= 100) G.emit('items'); };
  C.TAPE = 12; C.tape = i => { if (!G.pay(C.TAPE, 'Care')) return false; i.tpe = r2(S().day + 4); C.rev++; G.emit('taped', i); return true; };
  /* worn things please less: half the comfort is gone when they are nearly through, all of it when they break */
  { const o = G.comfort; G.comfort = () => { const st = S(); if (!st || !st.items) return o(); let l = 0, n = 0, w = 0; for (const id in st.rooms) if (!G.R[id].out) n++; for (const i of st.items) if (i.wr) l += (G.I[i.id].com || 0) * (i.wr >= 100 ? 1 : .5 * i.wr / 100); for (const k in st.walls || {}) w += st.walls[k].wr; return Math.round(clamp(o() - (l * 1.6 + w * .035) / Math.max(1, Math.pow(n, .8)), 0, 100)); }; }
  { const o = G.resale; G.resale = i => Math.round(o(i) * (1 - .6 * (i.wr || 0) / 100)); }

  /* ---------- where to ---------- */
  /* a place to stand in front of a thing: [x, z, look x, look z] */
  C.stand = (a, i, s) => {
    const [w, d] = H.ext(i.id, i.r), l = [], D = H.doors(); for (const [nx, nz] of [[0, 1], [1, 0], [-1, 0], [0, -1]]) for (let k = 0; k < 3; k++) { const far = .29 * s, u = rnd(-.78, .78), x = i.x + nx * (w + far) + (nx ? 0 : u * w), z = i.z + nz * (d + far) + (nz ? 0 : u * d); if (!H.isOpen(x, z) || !H.free(x, z) || H.zone(x, z) !== H.zone(a.x, a.z) || H.roomAt(x, z) !== H.roomAt(i.x, i.z) || H.hit(x, z, .1 * s)) continue; l.push([x, z, x - nx, z - nz, hyp(x - a.x, z - a.z) + rnd(0, 1.4) - (nz === 1 ? 1.2 : 0) + (D.some(q => hyp(q.x - x, q.z - z) < 1.15) ? 4 : 0)]); } /* not under an open door leaf if there is another side */
    /* at a post or a tree the cat stands in front of the trunk, not beside it */
    if (POST[i.id] && C.trunks) { const t = [], far = Math.max(.33, .29 * s); const Q9 = C.trunks(i, w, d); for (const [nx, nz, u, r, low] of Q9) { const x = i.x + nx * (w + far) + (nx ? 0 : u), z = i.z + nz * (d + far) + (nz ? 0 : u); if (r + far > .95 * s || !H.isOpen(x, z) || !H.free(x, z) || H.zone(x, z) !== H.zone(a.x, a.z) || H.roomAt(x, z) !== H.roomAt(i.x, i.z) || H.hit(x, z, .1 * s)) continue; t.push([x, z, x - nx, z - nz, r * 6 + low + hyp(x - a.x, z - a.z) * .5 + rnd(0, .3)]); } if (t.length) return t.sort((p, q) => p[4] - q[4])[0]; }
    return l.sort((p, q) => p[4] - q[4])[0] || null;
  };
  /* sides that lead into the next room have no wallpaper */
  C.solid = (R, s) => { const d = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }[s]; return R.id !== 'garden' && !R.hall && !H.side(R, d[0], d[1]); };
  C.standWall = (a, s) => {
    const R = H.roomAt(a.x, a.z); if (!R || R.out || R.hall || !S().rooms[R.id] || G.R9 && G.R9.D[R.id] && G.R9.D[R.id].wood) return null; const c = H.center(R), l = [], D = H.doors(); for (const sd of ['n', 'n', 'e', 'w', 's']) if (C.solid(R, sd)) for (let k = 0; k < 4; k++) { const w = C.wallOf(R, sd), q = C.wallAt(w), u = w.cw.length && G.rnd() < .7 ? pick(w.cw)[0] + rnd(-.18, .18) : rnd(-3.2, 3.2), far = .33 * s, x = q.x + q.ux * u + q.nx * far, z = q.z + q.uz * u + q.nz * far; if (Math.abs(u) > 3.3 || !H.isOpen(x, z) || !H.free(x, z) || H.hit(x, z, .08) || D.some(d => hyp(d.x - q.x - q.ux * u, d.z - q.z - q.uz * u) < 1.35)) continue; l.push([x, z, x - q.nx, z - q.nz, w, u, hyp(x - a.x, z - a.z) + rnd(0, 2)]); }
    return l.sort((p, q) => p[6] - q[6])[0] || null;
  };
  const guard = (x, z) => S().items.some(p => POST[p.id] && hyp(p.x - x, p.z - z) < 1.9) ? .22 : 1;
  /* how much a cat wants the post, and how much the furniture */
  C.odds = (c, a) => {
    const t = C.skill(c) / 100, bad = [], good = [], z0 = H.zone(a.x, a.z), R = H.roomAt(a.x, a.z), out = H.out(a.x, a.z), str = (c.happy < 40 ? 1.4 : 1) * (H.pop && R && !R.out && H.pop(R.id) > H.comfy(R.id) ? 1.2 : 1);
    for (const i of S().items) { if (H.zone(i.x, i.z) !== z0 || H.out(i.x, i.z) !== out) continue; const d = hyp(i.x - a.x, i.z - a.z), same = H.roomAt(i.x, i.z) === R; if (POST[i.id]) good.push([i, POST[i.id] * (same ? d < 2.4 ? 1 : .85 : .4) * (.38 + 1.9 * t)]); else if (MAT[i.id] && !C.broken(i) && C.mending !== i) bad.push([i, MAT[i.id][1] * Math.exp(-d / 5) * (same ? 1 : .35) * (i.wr ? 1.4 : 1) * guard(i.x, i.z) * (C.taped(i) ? .04 : 1)]); }
    if (R && !R.out) bad.push(['wall', .3 * (['n', 'e', 'w'].some(s => (((S().walls || {})[R.id + '|' + s]) || { wr: 0 }).wr > 0) ? 1.3 : 1) * guard(a.x, a.z)]);
    const b = bad.reduce((s, x) => Math.max(s, x[1]), 0) * 1.15 * (.03 + .97 * Math.pow(1 - t, 1.35)) * str, g = good.reduce((s, x) => Math.max(s, x[1]), 0); return { bad, good, p: b + g < .02 ? 0 : b / (b + g) };
  };
  C.want = (c, a, add, { enjoy }) => {
    if (a.cn === undefined) a.cn = rnd(0, .7); const age = G.age(c); if (age < 7 || c.ill || S().lvl < 3 && !S().stats.sold && !C.force || a.cn < .5) return;
    add(110 * (a.cn - .42), () => { const s = G.bulk(c), o = C.odds(c, a); if (!o.bad.length && !o.good.length) return false; if (G.rnd() >= o.p && o.good.length) { const i = wpick(o.good); a.cn = 0; if (G.I[i.id].use === 'scratch') return enjoy(c, a, i); const p = C.stand(a, i, s); return !!p && X.go(a, p[0], p[1], 'scratch', { dur: rnd(5, 8), face: [p[2], p[3]] }) && (a.po = i, true); } return o.bad.length ? C.bad(c, a, wpick(o.bad)) : false; });
  };
  C.bad = (c, a, i) => { const s = G.bulk(c); let p; if (i === 'wall') { p = C.standWall(a, s); if (!p) return false; } else { p = C.stand(a, i, s); if (!p) return false; } if (!X.go(a, p[0], p[1], 'claw', { dur: rnd(4.5, 7.5), face: [p[2], p[3]] })) return false; a.cn = 0; a.cw = i === 'wall' ? { o: p[4], u: p[5] } : { o: i }; a.cwn = 0; return true; };

  /* ---------- while it happens ---------- */
  const mark = (c, a) => { const o = a.cw.o, s = G.bulk(c), h = r3(clamp((a.sc9 ? a.sc9[1] : .7 * s) - rnd(.04, .26) * s, .12, .98)), sn = Math.sin(a.yaw), cs = Math.cos(a.yaw), side = rnd(-.09, .09) * s; if (o.wall) return [r3(a.cw.u + side), h, 0, 0, 0, .55, Math.floor(rnd(0, 100))]; const q = C.touch && C.touch(o, a.x + cs * side, h, a.z - sn * side, sn, cs); if (q === 0) return null; if (q) return [r3(q[0]), r3(q[1]), r3(q[2]), r3(q[3]), r3(q[4]), .55, Math.floor(rnd(0, 100))]; const [w, d] = H.ext(o.id, o.r), nx = Math.abs(sn) > Math.abs(cs) ? -Math.sign(sn) : 0, nz = nx ? 0 : -Math.sign(cs), wx = nx ? o.x + nx * w : a.x + side, wz = nz ? o.z + nz * d : a.z + side, l = H.inv(o, wx, wz), r = o.r * Math.PI / 2; return [r3(l[0]), h, r3(l[1]), r3(nx * Math.cos(r) - nz * Math.sin(r)), r3(nx * Math.sin(r) + nz * Math.cos(r)), .55, Math.floor(rnd(0, 100))]; };
  C.step = dt => {
    const st = S(); if (!st || !st.started) return; const dd = dt / G.DAY;
    for (const c of st.cats) {
      const a = c.away || c.pen ? null : A.get(c.id); if (!a) continue; if (a.cn === undefined) a.cn = rnd(0, .7); if (a.k === 'sleep' && a.st === 'do') a.slp = 1; else if (a.slp) { a.slp = 0; a.cn += .35; } const age = G.age(c); if (age > 7) a.cn = Math.min(1.4, a.cn + dd * 1.45 * (age < 24 ? 1.25 : G.stage(c) === 'senior' ? .6 : 1) * (c.traits.includes('playful') ? 1.2 : c.traits.includes('lazy') ? .75 : 1));
      if (a.cue && a.cue !== 'mud' && (a.st !== 'do' || a.k !== 'claw' && a.k !== 'scratch')) a.cue = null;
      if (a.k !== 'claw' && a.k !== 'scratch') a.sc9 = a.po = null; if (a.st !== 'do') continue; if (!a.sc9 && (a.k === 'claw' || a.k === 'scratch') && a.t > 0) a.sc9 = C.face && C.face(a, a.k === 'claw' ? a.cw && a.cw.o : a.it || a.po, G.bulk(c)) || [.29 * G.bulk(c), .95 * G.bulk(c)];
      if (a.k === 'claw') {
        const w = a.cw && a.cw.o; if (!w || !w.wall && !st.items.includes(w)) { a.t = a.dur; continue; } if (!a.cue) { a.cue = 'claw'; G.emit('clawing', { c, a, o: w }); } const k = C.mat(w), at = [.9, 2.6, 4.4]; if (w === C.mending) a.t = a.dur; else if (a.cwn < 3 && a.t > at[a.cwn]) { a.cwn++; C.hurt(w, WEAR[k] / 3 * rnd(.8, 1.2) * (G.stage(c) === 'kitten' ? .5 : 1) * (.8 + .2 * G.bulk(c)), a.cwn < 3 ? mark(c, a) : null); G.emit('clawed', { c, a, o: w, k }); if (a.cwn === 1) C.skill(c); if (a.cwn === 2 && C.broken(w)) a.t = a.dur; }
      } else if (a.k === 'scratch' && !H.out(a.x, a.z)) { if (!a.good) { a.good = 1; a.pr = 0; if (C.skill(c) < 95 && age >= 7 && !(c.prT > st.day) && st.lvl >= 2) { a.cue = 'praise'; a.cueT = 0; G.emit('goodclaw', { c, a }); } else C.learn(c, .8); a.cn = Math.min(a.cn, .1); } if (a.cue === 'praise' && (a.cueT += dt) > 6) { a.cue = null; C.learn(c, .8); } }
      if (a.k !== 'scratch') a.good = 0;
    }
  };
  { const o = G.stepYard; G.stepYard = dt => { o(dt); C.step(dt); }; }

  /* ---------- what the player does ---------- */
  /* praise while the claws are in the rope: the quicker, the clearer for the cat. Others who watch learn a little too */
  C.praise = (c, a) => { if (a.cue !== 'praise') return 0; const q = a.cueT < 2.6 ? 2 : 1, d = C.learn(c, q > 1 ? 15 : 10); a.cue = null; c.prT = r2(S().day + .3); c.n.love = Math.min(100, c.n.love + 5); a.dur = Math.max(a.dur, a.t + 1.6); let n = 0; for (const o of S().cats) { const b = o !== c && !o.away && !o.pen && A.get(o.id); if (b && G.age(o) > 4 && hyp(b.x - a.x, b.z - a.z) < 3.2 && C.skill(o) < 95) { C.learn(o, 3); n++; } } S().stats.praised = (S().stats.praised || 0) + 1; if (G.befriend) G.befriend(c, .5); G.gain('brush', 'Care', c); G.ev('praise'); G.emit('praised', { c, a, q, d, n }); return q; };
  /* no shouting: the cat is led to a post, and a stopped bout teaches a little */
  C.lead = (c, a) => {
    if (a.k !== 'claw' || a.st !== 'do') return ''; const o = a.cw.o, s = G.bulk(c); a.cue = null; C.learn(c, 4); S().stats.led = (S().stats.led || 0) + 1; const l = S().items.filter(i => POST[i.id] && H.zone(i.x, i.z) === H.zone(a.x, a.z) && !H.out(i.x, i.z)).sort((p, q) => hyp(p.x - a.x, p.z - a.z) - hyp(q.x - a.x, q.z - a.z)); X.release(a); a.it = null; a.q = []; a.cw = null;
    for (const i of l.slice(0, 3)) { const p = C.stand(a, i, s); if (p && X.go(a, p[0], p[1], 'scratch', { dur: rnd(6, 8), face: [p[2], p[3]], gait: 'happy' })) { a.po = i; G.emit('led', { c, i, o }); c.prT = 0; return i; } } X.wander(a, 2.5, {}); G.emit('led', { c, i: null, o }); return '';
  };
  /* things that were bought new or got a new stage start without a scratch */
  G.on('upgraded', ({ it }) => { if (it && it.wr) { it.wr = 0; it.cw = []; C.rev++; } });
}
