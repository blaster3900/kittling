/* The brush in your hand, the felted lumps in the coat, and how knotted, wet, muddy or shiny every cat looks. The facts are in fur.js. */
{
  const T = THREE, K = G.kit, { mat: M, box, cyl, sph, grp } = K, W = G.world, F = G.fur, D = G.dirt, B = G.BONE, { rnd, clamp } = G.util, S = () => G.S(), lerp = (a, b, t) => a + (b - a) * t, snd = k => G.emit('sound', k), PI = Math.PI;
  const ray = new T.Raycaster(), ndc = new T.Vector2(), v1 = new T.Vector3(), v2 = new T.Vector3(), v3 = new T.Vector3(), v4 = new T.Vector3(), m4 = new T.Matrix4(), q1 = new T.Quaternion(), cc = new T.Color();
  const aim = (x, y) => { const c = W.R.domElement, r = c.getBoundingClientRect(); ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1); ray.setFromCamera(ndc, W.C); return ray.ray; };

  /* ---------- the outside of a cat as a row of balls: quick to hit and it follows every pose ---------- */
  const ROW = [[B.neck, .1, 0], [B.chest, .128, 1], [B.s2, .124, 2], [B.s1, .122, 2], [B.pel, .126, 3], [B.tail + 1, .05, 3], [B.tail + 3, .045, 3], [B.fl, .06, 1], [B.fr, .06, 1], [B.hl, .085, 3], [B.hr, .085, 3]];
  W.skinHit = (id, x, y, pad = .1) => {
    const e = W.models.get(id), m = e && e.m; if (!m || !m.p || !m.sk.visible) return null; const r = aim(x, y), s = m.o.scale.x, g = m.p.gir || 1; let b = null, bt = 1e9, n = null, nd = pad; const L = G.look(G.cat(id)), th = L.long ? 1.14 : 1.05;
    const at = (P, rad, z, i) => { v1.copy(P).sub(r.origin); const t = v1.dot(r.direction), d2 = v1.lengthSq() - t * t; if (t < 0) return; if (d2 < rad * rad) { const u = t - Math.sqrt(rad * rad - d2); if (u < bt) { bt = u; b = { z, i, c: P.clone(), r: rad }; } } else { const d = Math.sqrt(d2) - rad; if (d < nd) { nd = d; n = { z, i, c: P.clone(), r: rad, t }; } } };
    m.hd.getWorldPosition(v2); at(v2.clone(), m.p.hr * s * 1.02, 0, B.head); for (const [i, rad, z] of ROW) { v2.setFromMatrixPosition(m.bones[i].matrixWorld); at(v2.clone(), rad * s * g * th * (m.wet9 ? 1 - .14 * m.wet9 : 1), z, i); }
    if (b) { b.p = r.at(bt, new T.Vector3()); b.n = b.p.clone().sub(b.c).normalize(); return b; } if (n) { n.p = r.at(n.t, new T.Vector3()); n.n = n.p.clone().sub(n.c).normalize(); n.p.copy(n.c).addScaledVector(n.n, n.r); return n; } return null;
  };
  /* a place on the skin that moves along with it: taken from the few hundred points every model keeps */
  const zoneOf = b => b === B.head || b === B.earL || b === B.earR || b === B.neck ? 0 : b === B.chest || b >= B.fl && b < B.hl ? 1 : b === B.s1 || b === B.s2 ? 2 : 3;
  const spots = m => { if (m.lz && m.lzS === m.smp) return m.lz; const z = [0, 0, 0, 0].map(() => [[], []]), hy = m.p.rest[B.s1][1]; m.smp.forEach((q, i) => { const b = q[3], k = zoneOf(b); if (Math.abs(q[0]) < .035 || b >= B.fl && (b - B.fl) % 3 > 0 && b < B.hl || b > B.hl && b !== B.hr || k === 0 && q[2] > m.p.rest[B.head][2] + .07) return; if (k === 2 && q[1] > hy + .06) return; z[k][q[0] > 0 ? 1 : 0].push(i); }); m.lz = z; m.lzS = m.smp; return z; };
  const skin = (m, i, out, dir) => { const q = m.smp[i]; out.set(0, 0, 0); for (let k = 0; k < 3; k++) { const w = q[4 + k * 2]; if (!(w > 0)) continue; const b = q[3 + k * 2]; v3.set(q[0], q[1], q[2]).applyMatrix4(m.inv[b]).applyMatrix4(m.bones[b].matrixWorld); out.addScaledVector(v3, w); } const s = q[4] + (q[6] || 0) + (q[8] || 0); if (s > 0) out.multiplyScalar(1 / s); if (dir) dir.copy(out).sub(v3.setFromMatrixPosition(m.bones[q[3]].matrixWorld)).normalize(); return out; };
  W.skinAt = skin; W.skinSpots = spots;

  /* ---------- felted lumps ---------- */
  let lumps = null; const MAXL = 60, shade = c => { const L = G.look(c); cc.set(L.belly || L.base).lerp(cc.clone().set(L.base), .55); const g = cc.r * .3 + cc.g * .5 + cc.b * .2; return cc.lerp(new T.Color(g * .9 + .05, g * .82 + .04, g * .72 + .03), .42).multiplyScalar(.86); };
  const buildL = () => { const g = new T.IcosahedronGeometry(1, 3), P = g.attributes.position; for (let i = 0; i < P.count; i++) { v1.fromBufferAttribute(P, i); const n = Math.sin(v1.x * 7 + v1.y * 5) * Math.sin(v1.y * 8 - v1.z * 6) * .16 + Math.sin(v1.z * 13 + v1.x * 11) * .07; v1.multiplyScalar(1 + n); P.setXYZ(i, v1.x, v1.y * .78, v1.z); } g.computeVertexNormals(); lumps = new T.InstancedMesh(g, new T.MeshStandardMaterial({ roughness: 1 }), MAXL); lumps.instanceColor = new T.InstancedBufferAttribute(new Float32Array(MAXL * 3).fill(1), 3); lumps.frustumCulled = false; lumps.castShadow = true; lumps.count = 0; W.S.add(lumps); };
  const lumpPos = (c, m, q, out, dir) => { /* while a cat is brushed its lumps sit on the side you see */ const l = spots(m)[q[0]][m.ls ? m.ls > 0 ? 1 : 0 : q[1] * 10 % 1 < .5 ? 0 : 1]; if (!l.length) return null; return skin(m, l[Math.floor(q[1] * l.length) % l.length], out, dir); };
  function drawL(t) {
    let n = 0; for (const c of S().cats) { if (!c.mt || !c.mt.length || c.away) continue; const e = W.models.get(c.id), m = e && e.m; if (!m || !m.p || !m.o.visible || !m.sk.visible || W.C.position.distanceTo(m.o.position) > 17) continue; const s = m.o.scale.x, hot = Cm.on && Cm.c === c; if (!lumps) buildL(); const col = shade(c).clone(), L9 = m.mane && G.look(c).ln && G.look(c).ln.mn > .15 ? G.look(c) : null;
      for (const q of c.mt) { if (n >= MAXL || !lumpPos(c, m, q, v2, v4)) continue; const j = q[2] ? Math.sin(t * 34 + q[1] * 9) * .004 * q[2] * (Cm.pull === q ? 1 : 0) : 0, fl = (m.matF ? m.matF.userData.u.uLen.value : 0) * (1 - .85 * (m.wet9 || 0)), in9 = L9 && q[0] < 2 ? L9.ln.mn : 0, r = (.03 + .009 * q[1] + fl * .1 + in9 * .010) * s * (1 + (hot && !Cm.press ? .08 * Math.sin(t * 5 + q[1] * 6) : 0)); v2.addScaledVector(v4, r * .4 + fl * .62 * s + in9 * (hot ? .05 : .022) * s + q[2] * .014 * s + j); q1.setFromUnitVectors(v1.set(0, 1, 0), v4); lumps.setMatrixAt(n, m4.compose(v2, q1, v3.set(r, r, r))); if (in9) G.mane.tint(L9, q[0], cc); else cc.copy(col); if (hot) cc.lerp(FL, .22 + .16 * Math.sin(t * 5)); lumps.setColorAt(n++, cc); } }
    if (lumps) { lumps.count = n; if (n) { lumps.instanceMatrix.needsUpdate = true; lumps.instanceColor.needsUpdate = true; } }
  } const FL = new T.Color('#ffe9b0');

  /* ---------- the coat on screen ---------- */
  W.coat9 = (c, a, m, dt) => {
    const z = F.of(c), k = Math.min(1, dt * 8), w = a.wet || 0, bald = F.bald(c), gd = (c.gd || 0) / 100; const s = m.s9 || (m.s9 = [z[0] / 100, z[1] / 100, z[2] / 100, z[3] / 100, w, 0, gd]); for (let i = 0; i < 4; i++) s[i] += (clamp(z[i] / 100 * 1.05) - s[i]) * k; s[4] += (w - s[4]) * Math.min(1, dt * 5); s[5] += (Math.max(bald ? gd * .9 : F.gloss(c), a.glow || 0) - s[5]) * Math.min(1, dt * 3); s[6] += ((bald ? 0 : gd) - s[6]) * k;
    m.wet9 = s[4]; m.fluff = a.fluff || 0; for (const q of [m.matB, m.matF]) if (q && q.userData.u) { const u = q.userData.u; u.uFz.value.set(s[0], s[1], s[2], s[3]); u.uFw.value.set(s[4], s[4] * (.008 + (m.matF ? m.matF.userData.u.uLen.value : 0) * .4), s[5], s[6]); }
  };

  /* ---------- the brush ---------- */
  let br = null, fuzz = null; const Cm = { on: 0, c: null, press: 0, px: 0, py: 0, touch: 0, p: new T.Vector3(), to: new T.Vector3(), n: new T.Vector3(0, 1, 0), nn: new T.Vector3(0, 1, 0), a: 0, wool: 0, d: 0, z: 0, pull: null, idle: 0, cb: 0 };
  function build() {
    const wd = M('#c98f5c', { roughness: .42 }), dk = M('#a96f42', { roughness: .5 }), pin = M('#fff6e6', { roughness: .4 }), pad = M('coral', { roughness: .75 }), q = grp(); const back = sph(1, wd, 0, .034, 0); back.scale.set(.062, .022, .098); const cush = sph(1, pad, 0, .02, 0); cush.scale.set(.053, .013, .087); q.add(back, cush, cyl(.013, .017, .14, wd, 0, .036, .155, 14, PI / 2), sph(.0175, dk, 0, .036, .226)); for (let i = 0; i < 46; i++) { const u = Math.sqrt((i + .5) / 46), an = i * 2.4; q.add(cyl(.0024, .0018, .024, pin, Math.cos(an) * u * .045, .004, Math.sin(an) * u * .077, 5)); } K.merge(q); br = grp(q);
    fuzz = new T.InstancedMesh(new T.IcosahedronGeometry(1, 1), new T.MeshStandardMaterial({ roughness: 1 }), 64); fuzz.instanceColor = new T.InstancedBufferAttribute(new Float32Array(192).fill(1), 3); fuzz.count = 0; fuzz.frustumCulled = false; br.add(fuzz); br.traverse(o => { if (o.isMesh) o.castShadow = true; }); br.visible = false; W.S.add(br);
  }
  const tint = c => { const L = G.look(c); return Math.random() < .3 && L.belly ? L.belly : L.base; };
  const setFuzz = c => { const N = Math.min(64, Math.round(Cm.wool * 9)); if (!fuzz || N === fuzz.count) return; for (let i = fuzz.count; i < N; i++) { const u = Math.sqrt(((i * .618) % 1)), an = i * 2.4, r = .011 + .009 * ((i * 7) % 5) / 5 + .00012 * i; fuzz.setMatrixAt(i, m4.makeScale(r * 1.5, r * .8, r * 1.5).setPosition(Math.cos(an) * u * .046, .002 - .0002 * i, Math.sin(an) * u * .078)); fuzz.setColorAt(i, cc.set(tint(c)).lerp(FW, .25 + .25 * ((i * 3) % 4) / 4)); } fuzz.count = N; fuzz.instanceMatrix.needsUpdate = true; fuzz.instanceColor.needsUpdate = true; }, FW = new T.Color('#fff8ee');
  const find = e => { const x = e.clientX, y = e.clientY - (e.pointerType === 'touch' ? 22 : 0); if (Cm.c && !Cm.c.away) { const h = W.skinHit(Cm.c.id, x, y, .16); if (h) return { c: Cm.c, h }; } const c = W.catAt(x, y, 1.35); if (!c || !can(c)) return null; const h = W.skinHit(c.id, x, y, .2); return h && { c, h }; };
  const can = c => { const a = G.agents.get(c.id); return a && !c.away && !['held', 'fall', 'boxed', 'tub', 'date', 'scene'].includes(a.st) && !a.row && !a.bth && G.age(c) >= 1.5; };
  const calm = c => { const a = G.agents.get(c.id); G.calm(c); if (a.k === 'petted') { a.roll = 0; a.cmb = 1.2; a.butt = Cm.press && Cm.z === 3 ? 1 : 0; } };
  W.comb = {
    M: Cm, on: () => !!Cm.on,
    start(id) { if (!br) build(); Cm.on = 1; Cm.wool = 0; Cm.press = 0; Cm.a = 0; const c = id ? G.cat(id) : W.focus ? G.cat(W.focus) : null; Cm.c = c && can(c) ? c : null; if (Cm.c) calm(Cm.c); G.emit('combon', Cm.c); },
    stop() { if (!Cm.on) return; drop(); Cm.on = 0; Cm.c = null; if (br) br.visible = false; G.emit('comboff'); },
    down(e) { const q = find(e); if (!q) return false; if (Cm.c !== q.c) { drop(); Cm.c = q.c; Cm.wool = 0; Cm.z = q.h.z; } Cm.press = 1; Cm.touch = e.pointerType === 'touch'; Cm.px = e.clientX; Cm.py = e.clientY; Cm.to.copy(q.h.p); Cm.nn.copy(q.h.n); if (Cm.a < .1) { Cm.p.copy(q.h.p).addScaledVector(q.h.n, .22); Cm.n.copy(q.h.n); } Cm.d = 0; br.visible = true; Cm.c.bz = Math.max(Cm.c.bz || 0, ...F.of(Cm.c)); calm(Cm.c); return true; },
    move(e) { Cm.px = e.clientX; Cm.py = e.clientY; },
    up() { if (!Cm.press) return; Cm.press = 0; Cm.pull = null; Cm.idle = 0; if (Cm.c && W.focus !== Cm.c.id && Cm.on) W.setFocus(Cm.c.id); }
  };
  /* the hair in the brush goes into the basket */
  const drop = () => { if (Cm.wool > .15) G.emit('woolball', { n: Math.max(1, Cm.wool * 1.6), x: Cm.p.x, y: Cm.p.y, z: Cm.p.z, c: [] }); Cm.wool = 0; if (fuzz) fuzz.count = 0; };
  const SC = [72, 74, 76, 79, 81, 84, 86, 88, 91], note = i => G.emit('play9', { v: 'box', m: SC[Math.min(i, SC.length - 1)], g: .45, d: .5 });
  function stroke(k) {
    const c = Cm.c, a = G.agents.get(c.id), e = W.models.get(c.id), m = e.m, s = m.o.scale.x, was = F.of(c).slice(); let L = null, bd = .115 * s; for (const q of c.mt) { if (!lumpPos(c, m, q, v2)) continue; const d = v2.distanceTo(Cm.p); if (d < bd) { bd = d; L = q; } } Cm.pull = L; W.petId = c.id; W.petT = .8;
    if (L) { const done = F.pull(c, L, .55 + .5 * k); snd(done ? 'pop' : 'scrub9'); if (done) { Cm.pull = null; Cm.wool += 1; v2.copy(Cm.p); for (let i = 0; i < 3; i++) W.mop.fly9({ x: v2.x + rnd(-.05, .05), y: v2.y + rnd(0, .1), z: v2.z + rnd(-.05, .05), s: rnd(.5, .9), c: parseInt(tint(c).slice(1), 16), v: i, t: -i * .05, d: .4, to: () => [Cm.p.x, Cm.p.y + .1, Cm.p.z] }); W.burst('puff', v2.x, v2.y, v2.z, 4, { s: .09, g: .3, c: G.look(c).base }); note(Cm.cb++); setFuzz(c); } }
    F.zone = Cm.z; const w0 = D.of().wool || 0, d = G.brush(c, k); F.zone = -1; snd('brush');
    if (d > 0) { Cm.wool += F.loose(c, d) * 1.4 + .02; setFuzz(c); if (Math.random() < Math.min(.9, d * .09)) W.mop.fly9({ x: Cm.p.x - (Cm.vx || 0) * .1, y: Cm.p.y + .02, z: Cm.p.z - (Cm.vz || 0) * .1, s: rnd(.28, .5), c: parseInt(tint(c).slice(1), 16), v: Math.floor(rnd(0, 4)), t: 0, d: .3, to: () => [Cm.p.x, Cm.p.y + .03, Cm.p.z] }); }
    for (let i = 0; i < 4; i++) if (was[i] > 3 && c.fz[i] <= 3 && F.mean(c) >= 3) { zoneAt(m, i, v2); for (let j = 0; j < 7; j++) W.spawn('spark', v2.x + rnd(-.14, .14), v2.y + rnd(-.05, .14), v2.z + rnd(-.14, .14), { s: rnd(.07, .13), vy: .3, life: .8 }); note(Cm.cb++); }
    if (Math.random() < .12) W.spawn('heart', a.x + rnd(-.2, .2), a.y + .85 * m.p.scale, a.z + rnd(-.1, .2), { s: .16, vy: .5 });
  }
  const ZB = [B.head, B.chest, B.s1, B.tail + 1], zoneAt = (m, i, o) => o.setFromMatrixPosition(m.bones[ZB[i]].matrixWorld); W.zoneAt = (id, i) => { const e = W.models.get(id); return e && e.m.p ? zoneAt(e.m, i, new T.Vector3()) : null; };
  /* a shimmer runs from the ears to the tip of the tail */
  G.on('silky', ({ c }) => { const e = W.models.get(c.id), a = G.agents.get(c.id); if (!e || !e.m.p) return; Cm.cb = 0; [B.head, B.neck, B.chest, B.s2, B.s1, B.pel, B.tail + 1, B.tail + 3, B.tail + 5].forEach((b, i) => setTimeout(() => { if (!W.models.has(c.id)) return; v2.setFromMatrixPosition(e.m.bones[b].matrixWorld); for (let k = 0; k < 4; k++) W.spawn('spark', v2.x + rnd(-.13, .13), v2.y + rnd(-.02, .18), v2.z + rnd(-.13, .13), { s: rnd(.09, .19), vy: rnd(.15, .5), life: rnd(.7, 1.3) }); }, i * 60)); a.glow = 1; snd('shine9'); });

  W.combStep = (dt, t) => {
    if (!S().started) return; for (const a of G.agents.values()) { if (a.glow > 0) a.glow = Math.max(0, a.glow - dt * .45); if (a.cmb > 0) a.cmb -= dt; } drawL(t); if (!Cm.on || !br) return; const c = Cm.c; if (c && (!S().cats.includes(c) || !can(c))) { if (Cm.press) W.comb.up(); drop(); Cm.c = null; G.emit('combon', null); }
    if (!Cm.press || !Cm.c) { Cm.a = Math.max(0, Cm.a - dt * 3.2); if (Cm.a > 0 && br.visible) { Cm.p.addScaledVector(Cm.n, dt * .5); br.position.copy(Cm.p); br.scale.setScalar(Math.max(.01, Cm.a)); } else br.visible = false; if (Cm.c && (Cm.idle += dt) < 7) { const a = G.agents.get(Cm.c.id); if (a && a.k === 'petted') calm(Cm.c); } return; }
    const h = W.skinHit(c.id, Cm.px, Cm.py - (Cm.touch ? 22 : 0), .24); if (h) { Cm.to.copy(h.p); Cm.nn.copy(h.n); Cm.z = h.z; } Cm.a = Math.min(1, Cm.a + dt * 7); v4.copy(Cm.p); Cm.p.lerp(Cm.to, 1 - Math.exp(-dt * 22)); Cm.n.lerp(Cm.nn, 1 - Math.exp(-dt * 14)).normalize(); const mv = v4.distanceTo(Cm.p), s = W.models.get(c.id).m.o.scale.x; v2.copy(Cm.p).sub(v4); Cm.vx = v2.x / Math.max(dt, .001); Cm.vz = v2.z / Math.max(dt, .001);
    /* pins on the coat, handle towards the player */
    v1.copy(Cm.n); v3.copy(W.C.position).sub(Cm.p); v3.y -= 2.4; v3.addScaledVector(v1, -v3.dot(v1)); if (v3.lengthSq() < .001) v3.set(0, 0, 1); v3.normalize(); v2.crossVectors(v1, v3).normalize(); m4.makeBasis(v2, v1, v3); q1.setFromRotationMatrix(m4); br.quaternion.slerp(q1, Math.min(1, dt * 16)); br.position.copy(Cm.p).addScaledVector(v1, .012); br.scale.setScalar(clamp(.72 + s * .5, .7, 1.25) * lerp(.4, 1, Cm.a));
    calm(c); { const a = G.agents.get(c.id); if (a.sd9) W.models.get(c.id).m.ls = -a.sd9; } if (Cm.a < .5) return; Cm.d += Math.min(mv, 4 * dt); if (Cm.d > .078 * s) { /* with the lie of the hair it works best */ const m = W.models.get(c.id).m; v2.setFromMatrixPosition(m.bones[B.pel].matrixWorld).sub(v3.setFromMatrixPosition(m.bones[B.chest].matrixWorld)); const dir = (v2.x * Cm.vx + v2.z * Cm.vz) / ((Math.hypot(v2.x, v2.z) || 1) * (Math.hypot(Cm.vx, Cm.vz) || 1)); Cm.d = 0; stroke(clamp(.95 + .25 * dir, .7, 1.15)); }
  };
}
