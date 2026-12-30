/* Where the little things (tiny.js) stand: places on tables and shelves, buying, the box, the models in the house. Pushing down: push.js. Shop: tinyui.js. */
{
  const T = THREE, K = G.kit, W = G.world, H = G.house, I = G.I, S = () => G.S(), { clamp, rnd, pick } = G.util, PI = Math.PI, sin = Math.sin, cos = Math.cos, hyp = Math.hypot, KIND = G.TINYKIND;
  /* the older tables and shelves get places, too. High ones are safe from every paw */
  const OLD = { table: [[.497, .62, .38, [[-.02, .26], [.54, -.22], [-.55, -.2]]]], h_con: [[.823, .62, .14, [[-.22, .02], [.12, .02]]]], m_tab: [[.48, .34, .34, [[-.2, .12], [.04, -.24]]]], f_side: [[.735, .84, .14, [[-.66, 0], [.66, 0]]]], f_nest: [[.525, .24, .24, [[-.26, -.12]], 9, -.26, -.1], [.405, .18, .2, [[.34, .06]], 9, .3, .06]], f_wall: [[1.525, .36, .08, [[-.26, -.02], [.24, -.02]]]], s_cab: [[1.9, .64, .16, [[-.42, 0], [0, 0], [.42, 0]]]], shelf: [[1.873, .62, .14, [[-.46, .02], [-.12, .02]]]], piano: [[1.21, .8, .15, [[-.5, -.2], [.1, -.2], [.5, -.2]], 9, 0, -.2]], fire: [[1.222, .9, .18, [[-.36, .05], [.02, .05], [.3, .05]]]], s_dress: [[.81, .58, .16, [[-.42, -.1], [.4, -.1]], 9, 0, -.12]] };
  for (const id in OLD) if (I[id] && !I[id].top) I[id].top = OLD[id];

  const TN = G.tn = {}, list = TN.list = () => S().tn || [], lift = i => G.liftOf ? G.liftOf(i) : 0;
  /* all places of a piece in a row: { o number, x, z inside the piece, y height, b the board } */
  const memo = {}; TN.places = id => memo[id] || (memo[id] = I[id] && I[id].top ? I[id].top.flatMap(b => b[3].map(p => ({ x: p[0], z: p[1], y: b[0], b, free: b[4] || 9, safe: b[7] ? 1 : 0 }))).map((p, o) => Object.assign(p, { o })) : []);
  TN.itemOf = r => r.u ? S().items.find(i => i.uid === r.u) : null;
  TN.on = uid => list().filter(r => r.u === uid); TN.at = (uid, o) => list().find(r => r.u === uid && r.o === o);
  TN.shown = () => { const s = S(), u = new Set(s.items.map(i => i.uid)); return list().filter(r => r.u && u.has(r.u)); };
  TN.box = () => list().filter(r => !r.u); TN.fits = (id, p) => I[id].h <= p.free - .005;
  /* every free place in the house where this thing fits: { it, p } */
  TN.free = id => { const l = []; for (const it of S().items) for (const p of TN.places(it.id)) if (TN.fits(id, p) && !TN.at(it.uid, p.o)) l.push({ it, p }); return l; };
  TN.world = (it, p, dy = 0) => { const w = H.local(it, [p.x, 0, p.z]); return [w[0], lift(it) + p.y + dy, w[2]]; };
  const tell = () => G.emit('tiny');
  TN.buy = (id, it, o) => { const s = S(), d = I[id]; if (!it || TN.at(it.uid, o) || !G.pay(d.cost, 'Furniture')) return null; const r = { i: id, u: it.uid, o, d: +s.day.toFixed(2) }; (s.tn = s.tn || []).push(r); s.stats.items++; const q = s.itx = s.itx || {}; if (!q[id]) { q[id] = 1; G.addXp(3 + Math.sqrt(d.cost) * .5, 'Home', it); } G.emit('sound', 'place'); tell(); G.emit('tinynew', r); return r; };
  TN.put = (r, it, o) => { if (TN.at(it.uid, o)) return false; r.u = it.uid; r.o = o; r.d = +S().day.toFixed(2); G.emit('sound', 'place'); tell(); G.emit('tinynew', r); return true; };
  TN.away = r => { r.u = 0; r.o = 0; G.emit('sound', 'up'); tell(); };
  TN.resale = r => Math.round(I[r.i].cost * .6); TN.sell = r => { const s = S(); s.tn = s.tn.filter(x => x !== r); G.earn(TN.resale(r), 'Furniture'); G.emit('sound', 'coin'); tell(); };
  /* a table that was sold leaves its things behind: they wait in the box. One in the storage keeps them */
  const check = () => { const s = S(); if (!s || !s.tn || !s.tn.length) return; const all = new Map(); for (const i of s.items) all.set(i.uid, i.id); for (const i of s.store) all.set(i.uid, i.id); let n = 0; for (const r of s.tn) if (r.u && (!all.has(r.u) || !TN.places(all.get(r.u))[r.o])) { r.u = 0; r.o = 0; n++; } if (n && G.ui && G.ui.live) G.toast(n === 1 ? 'Was darauf stand, liegt jetzt in der Kiste mit dem Kleinkram.' : 'Alles, was darauf stand, liegt jetzt in der Kiste mit dem Kleinkram.', 'info'); };
  { const o = G.comfort; G.comfort = () => { const s = S(), v = o(); if (!s || !s.tn || !s.tn.length) return v; return Math.round(clamp(v + Math.min(4, .12 * new Set(TN.shown().map(r => r.i)).size), 0, 100)); }; }

  /* ==================== models ==================== */
  const root = new T.Group(), N = TN.nodes = new Map(), QX = new T.Quaternion(), QY = new T.Quaternion(), V = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const model = id => { const g = K.B[id](); K.merge(g, 1); g.traverse(o => { if (o !== g && o.name && !o.isMesh && o.children.length > 1) K.merge(o, 1); }); const P = {}; g.traverse(o => { if (o.name) (P[o.name] = P[o.name] || []).push(o); if (o.isMesh && o.material.transparent) o.castShadow = false; }); g.userData.P = P; return g; };
  /* the node: q turns round the middle of the thing (m), so that it can tip and roll */
  const make = r => { const d = I[r.i], q = new T.Group(), m = model(r.i), n = { r, d, k: KIND[d.kind], q, m, P: m.userData.P, s: 'rest', x: 0, y: 0, z: 0, yaw: 0, pop: 1, t: 0 }; m.position.y = -d.h / 2; q.add(m); q.traverse(o => { if (o.isMesh) o.userData.tn = n; }); root.add(q); return n; };
  const drop = n => { K.free(n.m); root.remove(n.q); };
  /* a little turned, each in its own way, but never with the back to the room */
  const turn = r => ((r.u * 7 + r.o * 13 + r.i.length * 5) % 9 - 4) * .07;
  const home = n => { const it = TN.itemOf(n.r), p = it && TN.places(it.id)[n.r.o]; if (!p) return null; const w = TN.world(it, p); return { it, p, x: w[0], y: w[1], z: w[2], yaw: it.r * PI / 2 + turn(n.r) }; };
  const rest = n => { const h = home(n); if (!h) return; Object.assign(n, { s: 'rest', x: h.x, y: h.y, z: h.z, yaw: h.yaw, it: h.it, p: h.p, g: null, t: 0 }); lay(n); };
  const lay = n => { n.q.position.set(n.x, n.y + n.d.h / 2, n.z); n.q.quaternion.setFromAxisAngle(UP, n.yaw); };
  TN.home = home; TN.rest = rest; TN.root = root;
  TN.sync = () => { const s = S(); if (!s || !W.S) return; if (!root.parent) W.S.add(root); check(); const live = new Set(TN.shown()); for (const [r, n] of N) if (!live.has(r)) { drop(n); N.delete(r); if (G.push9) G.push9.lost(n); } for (const r of live) { let n = N.get(r); if (!n) { n = make(r); N.set(r, n); if (!shade) dim(n); if (TN.warm) n.pop = 0; rest(n); } else if (n.s === 'rest') { const h = home(n); if (h && (h.x !== n.x || h.y !== n.y || h.z !== n.z || h.yaw !== n.yaw)) rest(n); } } };
  G.on('items', () => TN.sync()); G.on('tiny', () => TN.sync()); G.on('store', () => TN.sync()); G.on('loaded', () => TN.sync());
  { const f0 = W.fresh; W.fresh = (...a) => { for (const n of N.values()) drop(n); N.clear(); const o = f0(...a); return o; }; const y0 = W.syncItems; W.syncItems = (...a) => { const o = y0(...a); TN.sync(); TN.warm = 1; return o; }; }

  /* while a table is carried around its things go along, half see-through is not needed: they are small */
  const ride = b => { const g = b.g; for (const n of N.values()) if (n.it === b.it && n.s === 'rest') { V.set(n.p.x, n.p.y, n.p.z).applyQuaternion(g.quaternion).add(g.position); n.q.position.set(V.x, V.y + n.d.h / 2, V.z); n.q.quaternion.setFromAxisAngle(UP, g.rotation.y + turn(n.r)); n.rode = 1; } };
  let tm = 0, shade = true; const dim = n => n.q.traverse(o => { if (o.isMesh && !o.material.transparent) o.castShadow = shade; });
  const step = dt => {
    if (!N.size) return; tm += dt; const b = W.build, cam = W.cam, far = cam.d > (root.visible ? 18 : 17); root.visible = !far; /* from further away nobody sees their small shadows */ if (cam.d > 10.5 ? shade : !shade && cam.d < 9.5) { shade = !shade; for (const n of N.values()) dim(n); } if (b && b.it) ride(b);
    for (const n of N.values()) {
      if (n.rode && !(b && b.it === n.it)) { n.rode = 0; rest(n); }
      if (n.pop < 1) { n.pop = Math.min(1, n.pop + dt * 2.6); const p = n.pop; n.q.scale.setScalar(p < 1 ? Math.max(.01, 1 + sin(p * 9) * .22 * (1 - p) - (1 - p) * (1 - p)) : 1); if (n.pop === 1) n.q.scale.setScalar(1); }
      if (n.wg > 0 && n.s === 'rest') { n.wg = Math.max(0, n.wg - dt * 1.3); lay(n); QX.setFromAxisAngle(V.set(0, 0, 1), sin(n.wg * 21) * .2 * n.wg); n.q.quaternion.multiply(QX); }
      if (n.s !== 'rest' && G.push9) G.push9.fall(n, dt);
      if (n.d.anim && !far && cam.d < 14 && Math.abs(n.x - cam.x) + Math.abs(n.z - cam.z) < 9 && (n.s === 'rest' || n.s === 'floor')) n.d.anim(n.P, tm + n.r.u);
    }
  };
  { const w0 = W.update; W.update = function (dt, ...r) { const o = w0.call(this, dt, ...r); if (dt > 0) step(dt); return o; }; }
  /* which little thing is under the finger */
  const ray = new T.Raycaster(), nd = new T.Vector2(); TN.under = (x, y, big = 16) => { if (!N.size || !root.visible) return null; let best = null, bv = big; for (const n of N.values()) { const p = W.screen(n.q.position.x, n.q.position.y, n.q.position.z); if (p[2] > 1) continue; const px = clamp(560 / W.cam.d * n.d.h * .62, 10, 46), d = hyp(p[0] - x, p[1] - y) - px, v = d + (n.s === 'rest' ? 0 : -14); if (v < bv) { bv = v; best = n; } } return best; };
}
