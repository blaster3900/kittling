/* What the nine special rooms (js/r_moss.js … js/r_nine.js) have in common.
   F.ride(cat, it, steps, o): a cat goes through a thing, one step after the other. Places are in the measure of the thing (x, y, z), so a thing can stand anywhere.
     { w: [x, z], sp }                       walk there on its own paws
     { p: [x, y, z], d, e, h, pose, … }      move there in d seconds: h height of the jump, s size, k flat or long, wd wide, tu/ro turned over, yaw (number, 'way', 'cam'), leg walking speed, hide, on(q), tick(q, u, dt)
     { d, pose, … }                          stay there
   G.rk(id): the tools every one of these rooms needs */
{
  const T = THREE, K = G.kit, H = G.house, W = G.world, R9 = G.R9, X = G.gifts, F = G.giftfx, K9 = G.kits, AG = G.agents, UI = G.ui, S = () => G.S(), { clamp, pick } = G.util, { sin, cos, PI, hypot: hyp } = Math, TAU = PI * 2;
  const rnd = (a, b) => a + Math.random() * (b - a), lerp = (a, b, k) => a + (b - a) * k, smooth = k => { k = clamp(k, 0, 1); return k * k * (3 - 2 * k); }, wrap = a => Math.atan2(sin(a), cos(a));
  const spring = u => u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.exp(-5.5 * u) * cos(u * 9.5) * (1 - u), E = { lin: u => u, io: smooth, in: u => u * u, out: u => 1 - (1 - u) * (1 - u), sp: spring };
  F.LIVE.add('ride'); F.ease = E;
  const KEY = { s: 1, k: 1, w: 1, tu: 0, ro: 0, rd: 0 }, SRC = { s: 's', k: 'k', w: 'wd', tu: 'tu', ro: 'ro', rd: 'rd' }; /* rd: how round, 0 a cat, .5 nearly as wide as long */
  const wld = (q, p) => q.it ? H.local(q.it, p.length > 2 ? p : [p[0], 0, p[1]]) : p.length > 2 ? p : [p[0], 0, p[1]];
  const next = (g, dt) => {
    const q = g.q, a = q.a, r = q.r; if (q.g && q.g.end) { const f = q.g.end; f(q); } q.i++; const s = q.g = g.sg[q.i]; if (!s) return; q.u = 0; if (s.on) s.on(q); if (s.w) return;
    q.fr = { x: a.x, y: r.h, z: a.z, yaw: a.yaw }; for (const k in KEY) q.fr[k] = r[k] ?? KEY[k]; q.to = s.p ? wld(q, typeof s.p === 'function' ? s.p(q) : s.p) : [a.x, r.h, a.z];
    q.yw = s.yaw === 'way' ? Math.atan2(q.to[0] - a.x, q.to[2] - a.z) : s.yaw === 'cam' ? Math.atan2(W.C.position.x - a.x, W.C.position.z - a.z) : typeof s.yaw === 'number' ? s.yaw + (q.it ? (q.it.r || 0) * PI / 2 : 0) : null;
  };
  K9.T.ride = {
    begin(g) { const a = g.l[0], c = G.cat(a.id); g.q = { a, c, r: F.rec(a), k: a.kx9, it: g.it, i: -1, home: [a.x, a.z], sz: clamp(G.bulk(c), .45, 1.5), game: g }; g.max = g.max || 45; next(g); },
    out(a, why) { a.hide9 = 0; a.look = null; const g = a.rd9; a.rd9 = null; if (g && !H.free(a.x, a.z)) { [a.x, a.z] = g.q.home; } if (g && g.stay) return g.stay; return Math.random() < .45 ? ['groom', rnd(2.5, 4.5)] : ['idle', rnd(3, 7)]; },
    step(g, dt) {
      const q = g.q, a = q.a, r = q.r, k = q.k, s = q.g; a.rd9 = g; k.air = k.pit = 0; k.hop = null; k.h = 0; if (!s || g.t > g.max) { r.h = 0; r.s = r.k = r.w = 1; r.tu = r.ro = r.b = r.rd = 0; a.hide9 = 0; if (g.done && s === undefined) g.done(q); K9.stop(g); G.emit('rideend', { g, c: q.c, ok: !s }); return; }
      q.u += dt; q.c.n.fun = Math.min(100, q.c.n.fun + 1.6 * dt);
      if (s.w) { const t = wld(q, s.w), v = K9.walk(a, t[0], t[2], s.sp || 1, dt, s.near || .1); a.pose = 'stand'; r.h = 0; if (v || q.u > (s.max || 9)) { if (v < 0 && !s.soft || !v) { const f = hyp(t[0] - a.x, t[2] - a.z); if (f > .7) { g.sg.length = q.i; q.g = undefined; g.done = null; return; } } next(g, dt); } return; }
      const d = typeof s.d === 'function' ? s.d(q) : s.d || .5, u = clamp(q.u / d, 0, 1), e = (E[s.e] || smooth)(u), fr = q.fr, to = q.to; a.path = null; a.v = s.leg || 0; a.pose = (typeof s.pose === 'function' ? s.pose(u, q) : s.pose) || a.pose; a.hide9 = s.hide ? 1 : 0;
      a.x = lerp(fr.x, to[0], e); a.z = lerp(fr.z, to[2], e); r.h = lerp(fr.y, to[1], e) + (s.h ? sin(u * PI) * s.h : 0); for (const n in KEY) { const v = s[SRC[n]]; if (v !== undefined) r[n] = lerp(fr[n], typeof v === 'function' ? v(q) : v, e); } if (s.h) { k.air = u < 1 ? 1 : 0; k.pit = u < 1 && !s.flat ? -cos(u * PI) * .5 * clamp(u / .14, 0, 1) : 0; }
      if (q.yw !== null) K9.spin(a, q.yw, dt, s.turn || 9); if (s.tick) s.tick(q, u, dt); if (u >= 1) next(g, dt);
    },
  };
  /* one cat per thing (or per place in it: o.slot). Returns the play, or nothing when the cat has no time */
  const ON = new WeakMap(), on9 = it => { let m = ON.get(it); if (!m) ON.set(it, m = {}); return m; }; /* who rides where. Never on the thing itself: things are saved */
  /* is there floor to stand on at this place beside a thing? A little away from the walls */
  const stand9 = F.stand = (it, x, z) => { const p = H.local(it, [x, 0, z]), r = H.roomAt(it.x, it.z); if (!r || H.roomAt(p[0], p[2]) !== r || !H.free(p[0], p[2])) return false; const c = H.center(r); return Math.abs(p[0] - c.x) < 3.56 && Math.abs(p[2] - c.z) < 3.56; };
  /* the same ride from the back of the thing, when the front stands against a wall */
  const back9 = sg => sg.map(s => { if (!s) return s; const o = { ...s }, f = p => p && (p.length > 2 ? [p[0], p[1], -p[2]] : [p[0], -p[1]]); if (s.w) o.w = f(s.w); if (s.p) o.p = typeof s.p === 'function' ? q => f(s.p(q)) : f(s.p); if (typeof s.yaw === 'number') o.yaw = PI - s.yaw; return o; });
  F.ride = (c, it, sg, o = {}) => {
    if (o.sym && it && sg[0] && sg[0].w && !stand9(it, ...sg[0].w)) { const b = back9(sg); if (stand9(it, ...b[0].w)) sg = b; }
    const a = AG.get(c.id), sl = 'rd' + (o.slot || 0); if (!a || !X.free(c, a) || a.y > .02) return null; if (it) { const b = on9(it)[sl]; if (b && !b.end) return null; } G.move9.release(a);
    const g = K9.start('ride', [a], { it, sg: sg.filter(Boolean), done: o.done, stay: o.stay, max: o.max, gift: o.gift, by: o.by }); if (g && it) on9(it)[sl] = g; return g;
  };
  const SAY = { moss: 'Erkundet das Moos', glass: 'Ist gerade flüssig', sizes: 'Probiert eine andere Größe', hats: 'Irgendwo in einem Hut', moon: 'Fast schwerelos', turn: 'Sieht es von der anderen Seite', smile: 'Nur halb da', nine: 'Auf der Bühne' };
  { const d0 = G.doing; if (d0) G.doing = c => { const a = AG.get(c.id), q = a && !c.away && a.kp9 && a.kp9.k === 'ride' && !a.kp9.end && H.roomAt(a.x, a.z); return q && SAY[q.id] || d0(c); }; }
  F.riding = (it, sl = 0) => { const g = it && ON.has(it) && ON.get(it)['rd' + sl]; return g && !g.end ? g : null; };

  const N = G.scenery;
  G.rk = id => {
    const M = R9.META.find(m => m.id === id), gift = M.gift, at = () => R9.at(id), Z = { ...K, M: K.mat, T, K, H, W, R9, UI, X, F, K9, N, S, rnd, lerp, clamp, smooth, spring, pick, wrap, hyp, sin, cos, PI, TAU, id, gift, at, clay: (c, r = .55) => K.mat(c, { roughness: r }), glow: (c, i = .7, o = {}) => K.mat(c, { emissive: c, emissiveIntensity: i, roughness: .4, ...o }) };
    Z.mem = () => R9.mem(id); Z.lvl = () => R9.lvl(id); Z.snd = k => G.emit('sound', k); Z.item = k => S().items.find(i => i.id === k);
    Z.note = (m, g = .35, t = 0, v = 'kal') => { if (R9.near(id) && W.cam.d < 25) G.emit('play9', { v, m: [].concat(m), g, d: .9, t }); };
    Z.in9 = (a, m = 0) => { const c = at(); return Math.abs(a.x - c.x) < 4 - m && Math.abs(a.z - c.z) < 4 - m; };
    /* everybody who has time, the nearest first */
    Z.free = (x, z) => { const l = []; for (const c of S().cats) { const a = AG.get(c.id); if (a && !c.away && G.age(c) >= 2 && Z.in9(a) && a.y < .02 && a.st === 'do' && !['eat', 'drink', 'litter', 'nurse', 'suckle'].includes(a.k) && X.free(c, a)) l.push([c, a, hyp(a.x - x, a.z - z)]); } return l.sort((p, q) => p[2] - q[2]); };
    Z.all = () => S().cats.map(c => [c, AG.get(c.id)]).filter(([c, a]) => a && !c.away && Z.in9(a));
    Z.learn = (c, n, by = 1) => gift && gift !== 'all' ? X.learn(c, gift, n, by) : 0;
    /* a tap on a thing: whoever is nearest tries it. make(c, by) starts it */
    Z.try = (it, make, n = 1) => { let k = 0; for (const [c] of Z.free(it.x, it.z)) { if (make(c, 1)) { if (++k >= n) break; } } return k; };
    Z.ride = (c, it, sg, o = {}) => F.ride(c, it, sg, { ...o, done: q => { Z.learn(c, o.teach || (o.by ? .13 : .05), o.by); c.n.fun = Math.min(100, c.n.fun + 8); if (o.done) o.done(q); } });
    Z.on = it => { const l = []; if (it) for (const a of AG.values()) if (a.it === it && a.st === 'do') { const c = G.cat(a.id); if (c) l.push([c, a]); } return l; };
    Z.spot = (c, a, it, k, dur, m, o = {}) => { const i = m.freeSpot(it, c); return i >= 0 && m.toItem(a, it, k, dur, { spot: i, onto: 1, ...o }); };
    Z.pt = (it, p) => H.local(it, p);
    /* a tap on the floor of this room */
    Z.floor = f => { const t0 = W.town.tap; W.town.tap = e => { if (!UI.busy && !W.build && W.tool === 'hand' && Z.lvl() && !R9.plain(id) && R9.near(id)) { const g = W.ground(e.clientX, e.clientY), c = at(); if (g && Math.abs(g.x - c.x) < 3.9 && Math.abs(g.z - c.z) < 3.9 && f(g.x - c.x, g.z - c.z, g, e)) return true; } return t0 ? t0(e) : false; }; };
    Z.soft = (geo, mat, n, name) => { const q = new T.InstancedMesh(geo, mat, n); q.name = name; q.frustumCulled = false; const m = new T.Matrix4().makeScale(0, 0, 0); for (let i = 0; i < n; i++) q.setMatrixAt(i, m); return q; };
    return Z;
  };
  /* glass: bright at the edge, clear in the middle, one program for everything made of it */
  F.glassM = (c, o = {}) => new T.ShaderMaterial({ transparent: true, depthWrite: false, side: o.two ? T.DoubleSide : T.FrontSide, uniforms: { c: { value: new T.Color(c) }, al: { value: o.al ?? .13 }, gl: { value: o.gl || 0 } },
    vertexShader: 'varying vec3 n,v;void main(){vec4 m=modelViewMatrix*vec4(position,1.);v=normalize(-m.xyz);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*m;}',
    fragmentShader: 'uniform vec3 c;uniform float al,gl;varying vec3 n,v;void main(){vec3 N=normalize(n);float f=1.-abs(dot(N,normalize(v)));float e=pow(f,2.4);float h=smoothstep(.95,.99,dot(N,normalize(vec3(-.5,.62,.6))))+.5*smoothstep(.975,.992,dot(N,normalize(vec3(.62,.1,.78))));vec3 k=mix(c,vec3(1.),clamp(e*.45+h,0.,1.));gl_FragColor=vec4(k*(1.+gl*.5),clamp(al+e*.62+h*.85+gl*.1,0.,.95));\n#include <colorspace_fragment>\n}' });
}
