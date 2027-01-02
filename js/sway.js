/* Whoever lies on something that swings, swings along. For every place on a piece of furniture the moving part under it is looked up once; how far that part is away from where it was built
   is how far the cat is moved and tilted. Hanging beds are real little pendulums: a cat that jumps in sets them going, and they come to rest again. */
{
  const T = THREE, W = G.world, H = G.house, K = G.kit, { sin, cos, min, max, abs, PI } = Math;
  const M = new T.Matrix4(), N = new T.Matrix4(), L = new T.Matrix4(), P = new T.Vector3(), Q = new T.Quaternion(), S = new T.Vector3(), V = new T.Vector3(), V2 = new T.Vector3(), Q2 = new T.Quaternion(), ray = new T.Raycaster();
  { const b0 = G.buildItem; G.buildItem = (id, v) => { const g = b0(id, v); g.traverse(o => { if (o !== g && o.name) o.userData.r9 = new T.Matrix4().compose(o.position, o.quaternion, o.scale); }); return g; }; }
  /* only these: water, drawers and the like have ways of their own */
  const SWAY = { moss_swing: 1, hammock: 1, moonbed: 1, m_swing: 1, y_star: 1, o_net: 1, so_coc: 1, sunny_swing: 1, glow_shrooms: 1, gw_scale: 1 };
  /* the named parts between the piece and what lies under this place, outermost first; empty when nothing under it can move */
  const under = (g, i, k) => {
    const p = (H.SPOTS[i.id] || [])[k], u = g.userData, c = u.car9 || (u.car9 = {}); if (!p) return 0; if (c[k] !== undefined) return c[k]; if (!K.anim[i.id] || !SWAY[i.id]) return c[k] = 0;
    g.updateWorldMatrix(true, true); let best = null; for (const [dx, dz] of [[0, 0], [.08, 0], [-.08, 0], [0, .08], [0, -.08]]) { V.set(p[0] + dx, p[1] + .3, p[2] + dz); g.localToWorld(V); ray.set(V, V2.set(0, -1, 0)); ray.near = 0; ray.far = .75; const h = ray.intersectObject(g, true).find(h => h.object.visible && h.object.isMesh && !h.object.userData.lf); if (h && (!best || h.distance < best.distance - .05)) { best = h; if (!dx && !dz) break; } }
    const l = []; for (let o = best && best.object; o && o !== g; o = o.parent) if (o.name && o.userData.r9) l.unshift(o); return c[k] = l.length ? l : 0;
  };
  /* how the part under a place has moved since it was built, in the space of the piece; null when it stands still */
  const moved = l => { M.identity(); N.identity(); for (const o of l) { M.multiply(L.compose(o.position, o.quaternion, o.scale)); N.multiply(o.userData.r9); } M.multiply(N.invert()); M.decompose(P, Q, S); return abs(P.x) + abs(P.y) + abs(P.z) + abs(Q.x) + abs(Q.y) + abs(Q.z) > 1e-4; };
  G.swayAt = (g, i, k) => { const l = under(g, i, k), p = (H.SPOTS[i.id] || [])[k]; if (!l || !moved(l)) return null; V.set(p[0], p[1], p[2]); return V2.copy(V).applyMatrix4(M).sub(V).toArray().concat(2 * Math.acos(min(1, abs(Q.w)))); };
  /* a: the cat, o: its model, already put where it belongs */
  G.sway = (a, o, dt) => {
    const i = a.it, on = i && a.y > .03 && a.spot >= 0 && a.st === 'do' && !i.shut && !G.I[i.id].turns && !G.I[i.id].roam, g = on && W.itemGroup(i.uid), l = g && under(g, i, a.spot), w = a.sy9 || 0; a.sy9 = l ? min(1, w + dt * 3.2) : max(0, w - dt * 5); if (!a.sy9) return;
    if (l && moved(l)) { const s9 = a.sq9 || (a.sq9 = [new T.Vector3(), new T.Quaternion()]); g.updateWorldMatrix(true, false); V.set(a.x, o.position.y, a.z); g.worldToLocal(V); V2.copy(V).applyMatrix4(M).sub(V).applyQuaternion(g.quaternion); s9[0].copy(V2); Q2.copy(g.quaternion).invert(); s9[1].copy(g.quaternion).multiply(Q).multiply(Q2); } else if (l && a.sq9) { a.sq9[0].set(0, 0, 0); a.sq9[1].identity(); }
    if (!a.sq9) return; const e = a.sy9 * a.sy9 * (3 - 2 * a.sy9); o.position.addScaledVector(a.sq9[0], e); Q2.identity().slerp(a.sq9[1], e); o.quaternion.premultiply(Q2);
  };

  /* ---------- hanging things are pendulums ---------- */
  /* f: swings a second (in parts of a circle), a: how much they stir by themselves, k: how hard a jump sets them going, m: most, p: height of the hooks (only when the part was not built around them), ax: about which side */
  const SW = { hammock: { n: 'sway', f: 2.5, a: .018, k: .34, m: .17, p: .8 }, moonbed: { n: 'swing', f: 2.35, a: .014, k: .26, m: .13 }, m_swing: { n: 'sway', f: 2.2, a: .012, k: .2, m: .1, two: 1 }, y_star: { n: 'sw', f: 2.6, a: .02, k: .3, m: .15, p: 1.42 }, o_net: { n: 'sway', f: 2.4, a: .016, k: .3, m: .14 }, so_coc: { n: 'sway', f: 2.1, a: .012, k: .2, m: .1, two: 1 } };
  G.SWINGS = SW; const st = new Map(); const of = i => { let s = st.get(i.uid || i); if (!s) st.set(i.uid || i, s = { q: 0, v: 0, q2: 0, v2: 0 }); return s; };
  G.push8 = (i, v, v2 = 0) => { const s = of(i); s.v += v; s.v2 += v2; };
  for (const id in SW) { const d = SW[id]; if (!K.B[id]) continue; K.anim[id] = (g => (G9, i, dt, t, P9) => { if (id === 'y_star' && P9.st) for (const s of P9.st) s.scale.setScalar(1 + .07 * sin(t * 1.8 + s.userData.i * 3)); const o = P9[d.n] && P9[d.n][0]; if (!o) return; const s = of(i); let n = min(.1, dt);
      /* a breath of air, two slow waves that never meet, and the spring of its own weight */
      while (n > 0) { const h = min(.02, n); n -= h; s.v += (-(d.f * d.f) * (s.q - d.a * (sin(t * .83 + (i.uid || 0)) + sin(t * 1.31)) * .5) - .42 * s.v) * h; s.q += s.v * h; if (d.two) { s.v2 += (-(d.f * d.f) * 1.1 * (s.q2 - d.a * sin(t * .93 + 1)) - .42 * s.v2) * h; s.q2 += s.v2 * h; } }
      if (abs(s.q) > d.m) { s.q = d.m * Math.sign(s.q); s.v *= .5; } if (abs(s.q2) > d.m) { s.q2 = d.m * Math.sign(s.q2); s.v2 *= .5; }
      o.rotation.set(s.q, 0, d.two ? s.q2 : 0); if (d.p) { const r = o.userData.y9 ?? (o.userData.y9 = [o.position.y, o.position.z]), p = d.p - r[0]; o.position.y = r[0] + p - p * cos(s.q); o.position.z = r[1] - p * sin(s.q); } })(0); }
  /* who jumps in, turns over or jumps out gives it a push */
  const way = (a, i) => { const q = i.r * PI / 2; return [sin(a.yaw - q), cos(a.yaw - q)]; };
  G.on('alight', ({ c }) => { const a = c && G.agents.get(c.id), i = a && a.it, d = i && SW[i.id]; if (!d || a.y < .1) return; const [x, z] = way(a, i), b = min(1.2, G.bulk(c)); G.push8(i, -(abs(z) > .25 ? Math.sign(z) : a.id % 2 ? 1 : -1) * d.k * b, (d.two ? x : 0) * d.k * b); });
  const pk = new Map(); let pt = 0; G.swings = dt => { pt += dt; if (pt < .12) return; pt = 0; for (const a of G.agents.values()) { const i = a.it, d = i && a.y > .1 && SW[i.id], o = pk.get(a.id); if (!d) { if (o) { pk.delete(a.id); if (a.st === 'hop' && o[1]) G.push8(o[1], (a.id % 2 ? 1 : -1) * SW[o[1].id].k * .6); } continue; } if (o && o[1] === i && o[0] !== a.pose && a.st === 'do') G.push8(i, (Math.random() - .5) * d.k * .7); pk.set(a.id, [a.pose, i]); } };
}
