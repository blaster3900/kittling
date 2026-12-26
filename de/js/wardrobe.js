/* THE WARDROBE: everything a cat wears is baked into ONE skinned mesh on the cat's own skeleton (one draw call, one shared material).

   How to register a piece (js/wardrobe2.js does it for the body):
     G.wardrobe.add({
       id: 'capered', s: 'back',            // slot: head neck face body back feet tail (one piece per slot, saved in c.fit[slot])
       n: 'Red cape', d: 'One dry sentence.',
       lvl: 14, coins: 900,                 // price: coins: n  or  cost: n (paw prints). gift: 'How you get it' = not for sale
       set: 'royal',                        // optional
       build(q) { return K.grp(...); },     // a THREE.Group, see below. It is thrown away after baking
       press: (x, y, z, i, q) => .2,        // optional: how much of the fur is left at this skin point (1 = all). Cloth on the body must press the fur
       tick(q, P, dt, t, s) { P.wing.rz = .2 * Math.sin(t * 3); },   // optional: moves the named parts, every picture. No new objects in here
     });
   Where the group stands (by slot):
     head  units of one head radius, 0,0,0 = place on top of the head given by on: [y, z, scale, tilt], z looks forward. cap: radius in which the fur is pressed (default .5, 0 = none)
     face  units of one head radius, build(q) uses q.e = { x, y, z, r }: eyes at (+-x, y, z) with radius r
     neck  y runs along the neck, z forward, build a ring of radius q.r round the origin. The frame then lays every point on the real neck of this cat. wide: half height in which the fur is pressed (default .026)
     body back feet tail   the cat's own resting space (same as q.p.rest and q.A.aRest): y up, z forward, metres before the scale of the cat. Every point sticks to the nearest skin point by itself,
           unless the geometry already has skinIndex/skinWeight (then these are used as they are), or it is inside a part
   q = { m, p, L, A, hr, fur, r, e, near(x, y, z) } : m model, p = m.p (rest = joints by G.BONE, hr head radius, kit 0..1 how much kitten, fat, gir, preg, tb tail base, tl tail length, legs), A = skin attributes
       (aRest, position, normal, aA.w = fur 0..1, skinIndex, skinWeight), fur = length of the fur, near() = number of the nearest skin point
   Moving parts: C.part('name', { at: [x, y, z], hang: 1, hi: .9, lo: 0, side: .8, stiff: 9 }, ...meshes): a group that turns round its own origin (the pivot; it sits on the skin or on the head by itself).
       hang: 1 = swings by itself like a little bell (hi/lo: how far it may swing out and in, side: sideways). In tick: P.name.rx ry rz (turn), px py pz (shift), sc (size). Parts can be inside parts.
   Colours and cloth: C.mat('#c23b4b', { b, c, tile: 'knit', rep: [6, 2], rough: .9, metal: 0, glow: 0, fx: 'velvet' }) -> use it like any material (K.mesh, K.sph, K.box ...). K.cloth, K.metal and K.mat work too.
       b, c = second and third colour of the pattern. fx: 'velvet' 'silk' 'gem' (sparkles) 'night' (glow only after dark) 'opal' (colours change with the view) 'glass' (see-through, one draw call more).
       tiles: names in C.tiles; C.tile(name, painter(x, h, size)) adds one.
   s in tick = { v: speed, run: 0..1, pose, sleep: bool, happy: bool, focus: bool }.
   Test: G.wardrobe.try(cat, ['capered']) puts pieces on without owning them. */
{
  const T = THREE, K = G.kit, B = G.BONE, { mesh, grp } = K, PI = Math.PI, V3 = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), OF = G.fitParts || {};
  const C = G.wardrobe = { slots: ['head', 'neck', 'face', 'body', 'back', 'feet', 'tail'] }, DEF = {}; C.def = DEF;

  /* ---------- cloth: patterns in one stack of pictures. red = second colour, green = third colour, blue = light and shade (128 = as it is), height = relief ---------- */
  const TS = 256, tiles = [], TI = {}; let stack = null, dirty = 1; C.tiles = TI;
  C.tile = (n, f) => { if (TI[n] === undefined) { TI[n] = tiles.length; tiles.push(f); } else tiles[TI[n]] = f; dirty = 1; };
  const uPat = { value: null }, uNight = { value: 0 };
  const paint = () => { if (!dirty) return; dirty = 0; const n = tiles.length, D = new Uint8Array(TS * TS * 4 * n), a = document.createElement('canvas'), b = document.createElement('canvas'); a.width = a.height = b.width = b.height = TS; const x = a.getContext('2d', { willReadFrequently: true }), h = b.getContext('2d', { willReadFrequently: true });
    tiles.forEach((f, k) => { x.globalAlpha = h.globalAlpha = 1; x.fillStyle = 'rgb(0,0,128)'; x.fillRect(0, 0, TS, TS); h.fillStyle = '#808080'; h.fillRect(0, 0, TS, TS); x.save(); h.save(); f(x, h, TS); x.restore(); h.restore(); const p = x.getImageData(0, 0, TS, TS).data, q = h.getImageData(0, 0, TS, TS).data, o = k * TS * TS * 4; for (let i = 0; i < p.length; i += 4) { D[o + i] = p[i]; D[o + i + 1] = p[i + 1]; D[o + i + 2] = p[i + 2]; D[o + i + 3] = q[i]; } });
    if (stack) stack.dispose(); stack = new T.DataArrayTexture(D, TS, TS, n); stack.format = T.RGBAFormat; stack.wrapS = stack.wrapT = T.RepeatWrapping; stack.magFilter = T.LinearFilter; stack.minFilter = T.LinearMipmapLinearFilter; stack.generateMipmaps = true; stack.anisotropy = 4; stack.needsUpdate = true; uPat.value = stack; };
  const rgb = (b, c, l) => `rgb(${b},${c},${l})`, grey = v => `rgb(${v},${v},${v})`;
  C.tile('stripe', (x, h, n) => { x.fillStyle = rgb(255, 0, 128); x.fillRect(n / 4, 0, n / 2, n); });
  C.tile('dots', (x, h, n) => { x.fillStyle = rgb(255, 0, 132); for (let i = -1; i < 5; i++) for (let j = -1; j < 5; j++) { x.beginPath(); x.arc(i * 64 + 32, j * 64 + (i & 1 ? 32 : 0) + 16, 14, 0, 7); x.fill(); } });
  C.tile('straw', (x, h, n) => { for (let i = 0; i < 16; i++) for (let j = 0; j < 16; j++) { const u = (i + j) & 1; x.fillStyle = rgb(u ? 70 : 0, 0, u ? 118 : 136); x.fillRect(i * 16, j * 16, 15, 15); h.fillStyle = grey(u ? 110 : 165); h.fillRect(i * 16, j * 16, 15, 15); } });
  C.tile('stars', (x, h, n) => { x.fillStyle = rgb(255, 0, 140); h.fillStyle = grey(190); for (let i = 0; i < 9; i++) { const a = (i % 3) * 85 + (i * 37) % 40 + 18, b = Math.floor(i / 3) * 85 + (i * 53) % 40 + 18, r = 7 + i % 3 * 4; for (const c of [x, h]) { c.beginPath(); for (let j = 0; j < 10; j++) c.lineTo(a + Math.cos(j * PI / 5 - PI / 2) * (j % 2 ? r * .45 : r), b + Math.sin(j * PI / 5 - PI / 2) * (j % 2 ? r * .45 : r)); c.fill(); } } });
  C.tile('knit', (x, h, n) => { x.fillStyle = rgb(0, 0, 92); x.fillRect(0, 0, n, n); h.fillStyle = grey(40); h.fillRect(0, 0, n, n); for (let i = 0; i < 8; i++) for (let j = -1; j < 9; j++) for (const s of [-1, 1]) for (const [c, col] of [[x, rgb(0, 0, 134)], [h, grey(205)]]) { c.save(); c.translate(i * 32 + 16 + s * 7.6, j * 32 + 16); c.rotate(s * .5); c.fillStyle = col; c.beginPath(); c.ellipse(0, 0, 7, 17, 0, 0, 7); c.fill(); c.restore(); } });
  C.tile('gingham', (x, h, n) => { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { const k = (i & 1) + (j & 1); x.fillStyle = rgb(k * 127, 0, 128); x.fillRect(i * 64, j * 64, 64, 64); } });
  C.tile('tartan', (x, h, n) => { x.globalAlpha = .55; x.fillStyle = rgb(255, 0, 128); x.fillRect(30, 0, 80, n); x.fillRect(0, 30, n, 80); x.globalAlpha = .8; x.fillStyle = rgb(0, 255, 140); for (const a of [66, 180]) { x.fillRect(a, 0, 7, n); x.fillRect(0, a, n, 7); } });
  C.tile('felt', (x, h, n) => { for (let i = 0; i < 5000; i++) { const v = 128 + (Math.random() - .5) * 46; x.fillStyle = rgb(0, 0, v | 0); const a = Math.random() * n, b = Math.random() * n; x.fillRect(a, b, 3, 2); h.fillStyle = grey(v | 0); h.fillRect(a, b, 3, 3); } });

  const FX = { velvet: 3, silk: 4, gem: 2, night: 1, opal: 5, glass: 6 }, mats = {};
  C.mat = (c, o = {}) => { const k = c + JSON.stringify(o); if (mats[k]) return mats[k]; const base = K.mat(c), m = mats[k] = new T.MeshStandardMaterial({ color: base.color, roughness: o.rough ?? (o.metal ? .28 : .9), metalness: o.metal || 0, side: T.DoubleSide }); const hex = x => x ? K.mat(x).color : base.color; m.userData.w9 = { a: base.color, b: hex(o.b), c: hex(o.c), rough: m.roughness, metal: m.metalness, glow: o.glow || 0, fx: FX[o.fx] || 0, tile: o.tile, rep: o.rep || [1, 1], al: o.al ?? .35, k: o.k }; return m; };
  /* pieces made before the wardrobe existed: their pictures become patterns too */
  const OLDT = { _stparty: ['#fff3d6', '#ef7d6e', 'stripe', [5, 1]], _stbean: ['#f7ecdc', '#3b9f98', 'stripe', [9, 1]], _stscf: ['#f7ecdc', '#d9574a', 'stripe', [12, 1]], _stgym: ['#fff3d6', '#ef4f5f', 'stripe', [2, 1]], _straw: ['#e6c67c', '#b98f4e', 'straw', [6, 2]], _wiz: ['#41367e', '#f3d878', 'stars', [4, 3]], _bdn: ['#2f7fa8', '#ffffff', 'dots', [2.5, 1]] };
  const desc = m => { if (m.userData.w9) return m.userData.w9; let w; for (const k in OLDT) if (K[k] === m) { const [a, b, t, r] = OLDT[k]; w = { a: K.mat(a).color, b: K.mat(b).color, c: K.mat(b).color, rough: .95, metal: 0, glow: 0, fx: 0, tile: t, rep: r }; } const e = m.emissive && m.emissive.getHex() ? m.emissiveIntensity : 0; w = w || { a: m.color, b: m.color, c: m.color, rough: m.roughness, metal: m.metalness, glow: Math.min(1, e), fx: m.transparent ? 6 : 0, al: m.opacity, rep: [1, 1] }; return m.userData.w9 = w; };

  /* one material for all clothes of all cats */
  const HEAD_V = 'attribute vec4 aC1,aC2,aC3,aT;varying vec4 vC1,vC2,vC3,vT;varying float vPh;\n', HEAD_F = 'varying vec4 vC1,vC2,vC3,vT;varying float vPh;uniform sampler2DArray uPat;uniform float uNight,uT9;float w9H;\n';
  const make = glass => { const m = new T.MeshStandardMaterial({ side: T.DoubleSide, transparent: glass, depthWrite: !glass, opacity: 1 }); m.onBeforeCompile = s => { s.uniforms.uPat = uPat; s.uniforms.uNight = uNight; s.uniforms.uT9 = G.shared.time;
    s.vertexShader = HEAD_V + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vC1=aC1;vC2=aC2;vC3=aC3;vT=aT;vPh=fract(sin(dot(floor(position*90.),vec3(12.9,78.2,37.7)))*43758.5);');
    s.fragmentShader = HEAD_F + s.fragmentShader
      .replace('#include <color_fragment>', 'vec3 cA=vC1.rgb*vC1.rgb; w9H=.5; float w9m=0.; if(vT.z>-.5){vec4 tx=texture(uPat,vT.xyz);cA=mix(mix(cA,vC2.rgb*vC2.rgb,tx.r),vC3.rgb*vC3.rgb,tx.g)*(tx.b*2.);w9H=tx.a;w9m=tx.r;} diffuseColor.rgb=cA;' + (glass ? 'diffuseColor.a=vC3.a;' : ''))
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor=vC1.a; if(vT.w>3.5&&vT.w<4.5) roughnessFactor=mix(.34,.62,w9m);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor=vC2.a;')
      .replace('#include <normal_fragment_maps>', `if(vT.z>-.5){vec2 ux=dFdx(vT.xy),uy=dFdy(vT.xy);float hx=texture(uPat,vec3(vT.xy+ux,vT.z)).a-w9H,hy=texture(uPat,vec3(vT.xy+uy,vT.z)).a-w9H;vec3 sp=-vViewPosition,sx=dFdx(sp),sy=dFdy(sp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec3 gr=sign(dt)*(hx*r1+hy*r2);float fd9=max(length(sx),length(sy));normal=normalize(abs(dt)*normal-gr*fd9*1.7);}`)
      .replace('#include <emissivemap_fragment>', `float gl9=${glass ? '0.' : 'vC3.a'}; if(vT.w>.5&&vT.w<1.5) gl9*=.12+uNight*1.6; totalEmissiveRadiance=cA*gl9; float nv9=clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.); if(vT.w>1.5&&vT.w<2.5){float tw=sin(uT9*1.9+vPh*41.);totalEmissiveRadiance+=cA*(.12+.5*pow(1.-nv9,2.))+vec3(1.)*pow(max(0.,tw),60.)*.9;} if(vT.w>4.5&&vT.w<5.5){vec3 op=.5+.5*cos(6.283*(nv9*1.3+vPh*.12+vec3(0.,.33,.67)));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*(.55+op*1.1),.75);totalEmissiveRadiance+=op*cA*.12;}`)
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n if(vT.w>2.5&&vT.w<3.5){float rm=pow(1.-nv9,2.2);reflectedLight.directDiffuse*=.8+rm*1.9;reflectedLight.indirectDiffuse*=.8+rm*1.9;}'); }; m.customProgramCacheKey = () => 'cloth9' + glass; return m; };
  let clothM = null, glassM = null;

  /* ---------- measuring one cat ---------- */
  const Yv = V3(0, 1, 0), v1 = V3(), v2 = V3(), v3 = V3(), q1 = new T.Quaternion(), q2 = new T.Quaternion(), q3 = new T.Quaternion(), M1 = new T.Matrix4(), M2 = new T.Matrix4(), E1 = new T.Euler(), one = V3(1, 1, 1);
  const NA = 24, H0 = -.17, HS = .034, NH = 8, CS = .05;
  const measure = m => {
    const p = m.p, A = m.A, P = A.position.array, n = P.length / 3, a = p.rest[B.neck], b = p.rest[B.head], q = { m, p, L: m.L, A, hr: p.hr, fur: m.matF ? m.matF.userData.u.uLen.value : 0 }; let hash = null;
    /* nearest skin point, found through a net of small boxes */
    const key = (x, y, z) => (x + 500) * 1e6 + (y + 500) * 1e3 + z + 500;
    q.near = (x, y, z) => { if (!hash) { hash = new Map(); for (let i = 0; i < n; i++) { const k = key(Math.floor(P[i * 3] / CS), Math.floor(P[i * 3 + 1] / CS), Math.floor(P[i * 3 + 2] / CS)); let l = hash.get(k); if (!l) hash.set(k, l = []); l.push(i); } } const X = Math.floor(x / CS), Y = Math.floor(y / CS), Z = Math.floor(z / CS); let bi = -1, bd = 1e9; for (let r = 0; r < 9; r++) { for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) { if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; const l = hash.get(key(X + i, Y + j, Z + k)); if (l) for (const e of l) { const d = (P[e * 3] - x) ** 2 + (P[e * 3 + 1] - y) ** 2 + (P[e * 3 + 2] - z) ** 2; if (d < bd) { bd = d; bi = e; } } } if (bi >= 0 && bd < (r * CS) ** 2) break; } return bi < 0 ? 0 : bi; };
    const E = p.eye; q.e = { x: E.x, y: E.y, z: E.z + E.r * .62, r: E.r };
    /* the neck: how far the skin is from its middle line, all round and at several heights */
    let nk = null; q.neck = () => { if (nk) return nk; const d = V3(0, b[1] - a[1], b[2] - a[2]).normalize(), t = .42, o = V3(0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t), Q = new T.Quaternion().setFromUnitVectors(Yv, d), qi = Q.clone().invert(), R = new Float32Array(NA * NH), W = A.skinWeight.array, SI = A.skinIndex.array, id = new Int32Array(NA * NH).fill(-1); const reg = [];
      for (let i = 0; i < n; i++) { v1.set(P[i * 3] - o.x, P[i * 3 + 1] - o.y, P[i * 3 + 2] - o.z); if (v1.lengthSq() > .09) continue; let hw = 0; for (let j = 0; j < 4; j++) if (SI[i * 4 + j] >= B.head && SI[i * 4 + j] <= B.earR) hw += W[i * 4 + j]; if (hw > .75) continue; v1.applyQuaternion(qi); if (v1.y < H0 - HS || v1.y > H0 + NH * HS) continue; const j = Math.round((v1.y - H0) / HS), rr = Math.hypot(v1.x, v1.z), an = Math.atan2(v1.x, v1.z); reg.push([i, v1.x, v1.y, v1.z]); if (j < 0 || j >= NH) continue; const k = j * NA + ((Math.round(an / (2 * PI) * NA) % NA) + NA) % NA; if (rr > R[k] && rr < .2) R[k] = rr; }
      for (let j = 0; j < NH; j++) { let s = 0, c = 0; for (let i = 0; i < NA; i++) if (R[j * NA + i]) { s += R[j * NA + i]; c++; } const mean = c ? s / c : .1; for (let i = 0; i < NA; i++) if (!R[j * NA + i]) { let v = 0; for (let e = 1; e < NA / 2 && !v; e++) v = Math.max(R[j * NA + (i + e) % NA], R[j * NA + (i - e + NA) % NA]); R[j * NA + i] = v || mean; } }
      const j0 = Math.round(-H0 / HS); for (let j = j0 - 1; j >= 0; j--) for (let i = 0; i < NA; i++) R[j * NA + i] = clamp(R[j * NA + i], R[(j + 1) * NA + i] - HS * .6, R[(j + 1) * NA + i] + HS * 1.25); for (let j = j0 + 1; j < NH; j++) for (let i = 0; i < NA; i++) R[j * NA + i] = clamp(R[j * NA + i], R[(j - 1) * NA + i] - HS * .5, R[(j - 1) * NA + i] + HS * .5);
      const S = R.slice(); for (let w = 0; w < 3; w++) { for (let j = 0; j < NH; j++) for (let i = 0; i < NA; i++) S[j * NA + i] = R[j * NA + i] * .5 + (R[j * NA + (i + 1) % NA] + R[j * NA + (i + NA - 1) % NA]) * .25; R.set(S); }
      for (let j = 0; j < NH; j++) for (let i = 0; i < NA; i++) { const k = j * NA + i, an = i / NA * 2 * PI, x = Math.sin(an) * R[k], y = H0 + j * HS, z = Math.cos(an) * R[k]; let bd = 1e9; for (const e of reg) { const dd = (e[1] - x) ** 2 + (e[2] - y) ** 2 + (e[3] - z) ** 2; if (dd < bd) { bd = dd; id[k] = e[0]; } } if (id[k] < 0) id[k] = 0; }
      let r = 0; for (let i = 0; i < NA; i++) r += R[j0 * NA + i]; r /= NA;
      const at = (an, h, f) => { const u = ((an / (2 * PI) * NA) % NA + NA) % NA, w = clamp((h - H0) / HS, 0, NH - 1.001), i = Math.floor(u) % NA, j = Math.floor(w), fu = u - Math.floor(u), fw = w - j, i2 = (i + 1) % NA; f(j * NA + i, (1 - fu) * (1 - fw)); f(j * NA + i2, fu * (1 - fw)); f((j + 1) * NA + i, (1 - fu) * fw); f((j + 1) * NA + i2, fu * fw); };
      let acc = 0; const add = (k, w) => { acc += R[k] * w; }; return nk = { d, o, Q, qi, r, id, at, R: (an, h) => { acc = 0; at(an, h, add); return acc; } }; };
    return q;
  };
  /* the weights of up to four bones, collected from skin points */
  const wB = new Float32Array(B.N), skinTo = (A, i, w) => { const si = A.skinIndex.array, sw = A.skinWeight.array; for (let j = 0; j < 4; j++) wB[si[i * 4 + j]] += sw[i * 4 + j] * w; }, top4 = (SI, SW, o) => { let s = 0; for (let j = 0; j < 4; j++) { let b = 0, bw = 0; for (let i = 0; i < B.N; i++) if (wB[i] > bw) { bw = wB[i]; b = i; } SI[o + j] = b; SW[o + j] = bw; s += bw; wB[b] = 0; } wB.fill(0); if (!s) { SW[o] = 1; s = 1; } for (let j = 0; j < 4; j++) SW[o + j] /= s; };

  C.part = (name, o = {}, ...l) => { const g = grp(...l); g.userData.part = { name, ...o }; if (o.at) g.position.set(...o.at); return g; };

  /* ---------- baking ---------- */
  const tmpC = new T.Color(), cc = [0, 0, 0], lin = (c, h, o) => { let r = c.r, g = c.g, b = c.b; if (h && OF.turn) { const x = c.getHex(T.SRGBColorSpace), q = [0, 0, 0]; OF.turn(x >> 16, x >> 8 & 255, x & 255, h, q); tmpC.setRGB(q[0] / 255, q[1] / 255, q[2] / 255, T.SRGBColorSpace); r = tmpC.r; g = tmpC.g; b = tmpC.b; } o[0] = Math.sqrt(clamp(r)) * 255; o[1] = Math.sqrt(clamp(g)) * 255; o[2] = Math.sqrt(clamp(b)) * 255; };
  function bakeAll(m, list, dyeOf) {
    const q = measure(m), p = m.p, A = m.A, parts = [], jobs = [], press = []; let glassN = 0;
    for (const d of list) {
      const slot = d.s, h = (G.DYES[dyeOf[d.id] || 0] || [0, 0])[1], M0 = new T.Matrix4(); let mode = 'skin', nk = null, rn = 0, lift = 0; q.r = 0;
      if (slot === 'head') { const w = d.on || [.78, -.03], s = p.hr * (w[2] || 1) * (.98 + q.fur * .8); q1.setFromEuler(E1.set(w[3] ?? -.06, 0, 0)); M0.compose(v1.set(p.hc[0], p.hc[1] + p.hr * w[0] * .98 + q.fur * .55, p.hc[2] + p.hr * w[1]), q1, v2.setScalar(s)); mode = 'head'; const cap = d.cap ?? .5; if (cap) { const Mi = M0.clone().invert(), low = d.low ?? -.12; press.push((x, y, z, i) => { if (A.aA.array[i * 4 + 2] < .5) return 1; v3.set(x, y, z).applyMatrix4(Mi); const r = Math.hypot(v3.x, v3.z); return v3.y > low && r < cap * 1.25 ? .18 + .82 * clamp((r / cap - 1) * 4) : 1; }); } }
      else if (slot === 'face') { M0.makeScale(p.hr, p.hr, p.hr).setPosition(p.hc[0], p.hc[1], p.hc[2]); mode = 'head'; }
      else if (slot === 'neck') { nk = q.neck(); q.r = rn = nk.r; mode = 'neck'; M0.compose(nk.o, nk.Q, one); const wd = d.wide ?? .026; lift = q.fur * .2 - .004 + (d.lift || 0); press.push((x, y, z) => { v3.set(x, y, z).sub(nk.o); if (v3.lengthSq() > .08) return 1; const hh = Math.abs(v3.applyQuaternion(nk.qi).y - (d.mid || 0)); return .3 + .7 * clamp((hh - wd) / .03); }); }
      if (d.press) press.push((x, y, z, i) => d.press(x, y, z, i, q));
      const g = d.build(q); if (!g) continue; g.updateMatrixWorld(true); const own = {};
      const warp = v => { const r = Math.hypot(v.x, v.z), an = Math.atan2(v.x, v.z), k = (nk.R(an, v.y) + lift + (r - rn)) / (r || 1); v.x *= k; v.z *= k; };
      const walk = (o, part) => {
        const dp = o.userData.part; if (dp) { const e = { ...dp, d, i: parts.length, up: part, rx: 0, ry: 0, rz: 0, px: 0, py: 0, pz: 0, sc: 1, w: [], ox: 0, oz: 0, vx: 0, vz: 0, dl: V3() }, c = V3().setFromMatrixPosition(o.matrixWorld);
          if (part) e.dl.copy(part.dl); else if (mode === 'neck') { const c0 = c.clone(); if (Math.hypot(c.x, c.z) > .3 * rn) warp(c); e.dl.copy(c).sub(c0); if (e.lo === undefined) { const an = Math.atan2(c.x, c.z); e.lo = Math.atan2(nk.R(an, c.y - .07) - nk.R(an, c.y), .07) - .12; } }
          M1.makeTranslation(e.dl.x, e.dl.y, e.dl.z).multiply(o.matrixWorld); e.rest = new T.Matrix4().multiplyMatrices(M0, M1); e.pos = V3().setFromMatrixPosition(e.rest); const SI = [0, 0, 0, 0], SW = [1, 0, 0, 0]; if (mode === 'head') SI[0] = B.head; else if (e.bone !== undefined) SI[0] = e.bone; else if (e.skin !== undefined) { skinTo(A, e.skin, 1); top4(SI, SW, 0); } else { if (mode === 'neck') nk.at(Math.atan2(c.x, c.z), c.y, (k, w) => skinTo(A, nk.id[k], w)); else skinTo(A, q.near(e.pos.x, e.pos.y, e.pos.z), 1); top4(SI, SW, 0); } for (let j = 0; j < 4; j++) if (SW[j] > .02) e.w.push([SI[j], SW[j]]);
          e.inv = e.rest.clone().invert(); e.rel = part ? part.inv.clone().multiply(e.rest) : new T.Matrix4().makeTranslation(-e.pos.x, -e.pos.y, -e.pos.z).multiply(e.rest); e.cur = new T.Matrix4(); parts.push(e); part = e; own[e.name] = e; }
        if (o.isMesh && o.visible) { const D = desc(Array.isArray(o.material) ? o.material[0] : o.material); if (D.fx === 6) glassN++; jobs.push({ o, D, h: D.metal > .5 || D.fx === 6 || D.k ? 0 : h, part, mode, M0, nk, warp }); } for (const c of o.children) walk(c, part); }; walk(g, null); (parts.own = parts.own || {})[d.id] = own;
    }
    const build = gl => { const J = jobs.filter(j => (j.D.fx === 6) === gl); let nv = 0, ni = 0; for (const { o } of J) { const g = o.geometry; nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } if (!nv) return null;
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C1 = new Uint8Array(nv * 4), C2 = new Uint8Array(nv * 4), C3 = new Uint8Array(nv * 4), TT = new Float32Array(nv * 4), SI = new Uint16Array(nv * 4), SW = new Float32Array(nv * 4), X = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni), nm = new T.Matrix3(); let a = 0, b = 0;
      for (const { o, D, h, part, mode, M0, nk, warp } of J) { const g = o.geometry, ps = g.attributes.position, nr = g.attributes.normal, uv = g.attributes.uv, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, n = ps.count, W = o.matrixWorld, neck = mode === 'neck' && !part, ly = uv && D.tile !== undefined && TI[D.tile] !== undefined ? TI[D.tile] : -1; M1.multiplyMatrices(M0, W); nm.getNormalMatrix(M1); const flip = M1.determinant() < 0, col = []; for (const k of ['a', 'b', 'c']) { lin(D[k], h, cc); col.push(cc[0], cc[1], cc[2]); }
        for (let i = 0; i < n; i++) { const j = a + i, j4 = j * 4; v1.fromBufferAttribute(ps, i).applyMatrix4(W); if (neck) { warp(v1); nk.at(Math.atan2(v1.x, v1.z), v1.y, (k, w) => skinTo(A, nk.id[k], w)); top4(SI, SW, j4); } else if (part) { v1.add(part.dl); SI[j4] = B.N + part.i; SW[j4] = 1; } v1.applyMatrix4(M0); if (!neck && !part) { if (si) for (let k = 0; k < 4; k++) { SI[j4 + k] = si.array[i * 4 + k]; SW[j4 + k] = sw.array[i * 4 + k]; } else if (mode === 'head') { SI[j4] = B.head; SW[j4] = 1; } else { skinTo(A, q.near(v1.x, v1.y, v1.z), 1); top4(SI, SW, j4); } } v1.toArray(P, j * 3); if (nr) v2.fromBufferAttribute(nr, i).applyMatrix3(nm).normalize().toArray(N, j * 3);
          C1.set([col[0], col[1], col[2], D.rough * 255], j4); C2.set([col[3], col[4], col[5], D.metal * 255], j4); C3.set([col[6], col[7], col[8], (gl ? D.al : D.glow) * 255], j4); TT[j4] = uv ? uv.getX(i) * D.rep[0] : 0; TT[j4 + 1] = uv ? uv.getY(i) * D.rep[1] : 0; TT[j4 + 2] = ly; TT[j4 + 3] = D.fx; }
        const m2 = g.index ? g.index.count : n, at = i => a + (g.index ? g.index.getX(i) : i); for (let i = 0; i < m2; i += 3) { X[b++] = at(i); X[b++] = at(i + (flip ? 2 : 1)); X[b++] = at(i + (flip ? 1 : 2)); } a += n; }
      const g = new T.BufferGeometry(), at = (k, l, n, u) => g.setAttribute(k, new T.BufferAttribute(l, n, u)); at('position', P, 3); at('normal', N, 3); at('aC1', C1, 4, true); at('aC2', C2, 4, true); at('aC3', C3, 4, true); at('aT', TT, 4); at('skinIndex', SI, 4); at('skinWeight', SW, 4); g.setIndex(new T.BufferAttribute(X, 1)); g.boundingSphere = new T.Sphere(V3(0, .45, 0), 1.4); return g; };
    return { g0: build(false), g1: glassN ? build(true) : null, parts, press, list, q };
  }

  /* ---------- on and off ---------- */
  const CM = G.CatModel.prototype, reskel = (m, l) => { const s = m.skel, n = B.N + l.length; s.bones = l.length ? [...m.bones, ...l.map(e => e.bone9)] : m.bones; s.boneInverses = l.length ? [...m.inv, ...l.map(e => e.inv)] : m.inv; if ((s.n9 || B.N) !== n) { s.boneMatrices = new Float32Array(n * 16); if (s.boneTexture) { s.boneTexture.dispose(); s.boneTexture = null; } s.n9 = n; } };
  const off = (m, keep) => { const w = m.w9; if (!w) return; for (const o of [w.o0, w.o1]) if (o && o.parent) o.parent.remove(o); for (const e of w.parts) m.sk.remove(e.bone9); if (!keep) { w.g0 && w.g0.dispose(); w.g1 && w.g1.dispose(); m.w9 = null; } };
  /* fur under cloth lies flat; what it was before is kept */
  const flat = (m, w) => { const a = m.A && m.A.aA; if (!a) return; if (!w || !w.press.length) { if (m.aw9 && m.aw9.a === a) { for (let i = 0; i < m.aw9.w.length; i++) a.array[i * 4 + 3] = m.aw9.w[i]; a.needsUpdate = true; } m.aw9 = null; return; } const n = a.count, P = m.A.aRest.array; if (!m.aw9 || m.aw9.a !== a) { const l = new Float32Array(n); for (let i = 0; i < n; i++) l[i] = a.array[i * 4 + 3]; m.aw9 = { a, w: l }; } const l = m.aw9.w; for (let i = 0; i < n; i++) { let k = 1; for (const f of w.press) { const v = f(P[i * 3], P[i * 3 + 1], P[i * 3 + 2], i); if (v < k) k = v; } a.array[i * 4 + 3] = l[i] * k; } a.needsUpdate = true; };
  /* the little rucksack of the travellers takes the place on the back */
  DEF.pack9 = { id: 'pack9', s: 'back', build: q => { const a = q.p.rest[B.chest], b = q.p.rest[B.s2], y = (a[1] + b[1]) / 2, z = (a[2] + b[2]) / 2, r = OF.girth(q.m, [0, y, z], [0, 0, 1], .04, 1) + q.fur * .4; return grp(C.part('pack', { at: [0, y + r - .012, z] }, OF.rucksack(r))); } };
  const listOf = (fit, pack) => { const l = []; for (const s of C.slots) { if (s === 'back' && pack && OF.rucksack) { l.push(DEF.pack9); continue; } const d = fit && fit[s] && DEF[fit[s]]; if (d && d.s === s && d.build) l.push(d); } return l; };
  CM.wear = function (fit, pack) {
    this.fit = fit; this.pack = pack; if (!this.p) return; const l = listOf(fit, pack), p = this.p, dy = fit && fit.dye || {}, key = l.map(d => d.id + (dy[d.id] || 0)).join() + '|' + [p.g, p.w, p.preg, p.fat, p.gir, p.hr, this.L.fur].join();
    if (!l.length) { off(this); reskel(this, []); flat(this, null); return; }
    let w = this.w9; if (!w || w.key !== key) { off(this); reskel(this, []); if (this.aw9) flat(this, null); paint(); clothM = clothM || make(false); glassM = glassM || make(true); try { w = bakeAll(this, l, dy); } catch (e) { console.error('wardrobe', l.map(d => d.id).join(), e); return; } w.key = key; this.w9 = w; for (const e of w.parts) { e.bone9 = new T.Bone(); e.bone9.matrixAutoUpdate = false; } w.P = w.parts.own || {}; } else off(this, 1);
    for (const e of w.parts) this.sk.add(e.bone9); reskel(this, w.parts); for (const [k, g, mt] of [['o0', w.g0, clothM], ['o1', w.g1, glassM]]) if (g) { const o = w[k] = new T.SkinnedMesh(g, mt); o.bind(this.skel, new T.Matrix4()); o.frustumCulled = false; o.castShadow = k === 'o0'; o.receiveShadow = true; o.raycast = () => { }; if (k === 'o1') o.renderOrder = 2; this.sk.add(o); } flat(this, w); w.first = 1; move(this, .016, null);
  };
  /* js/outfit.js calls wear() after a new shape; the old clothes go together with the old shape */
  const ap = CM.apply; CM.apply = function (r) { if (this.w9) off(this, 1); reskel(this, []); this.aw9 = null; return ap.call(this, r); };
  const dis = CM.dispose; CM.dispose = function () { off(this); return dis.call(this); };

  /* ---------- moving ---------- */
  const sIn = { v: 0, run: 0, pose: 'stand', sleep: false, happy: false, focus: false }, pw = V3(), qw = new T.Quaternion(), ga = V3(), lq = new T.Quaternion();
  function move(m, dt, o) {
    const w = m.w9; if (!w || !w.parts.length) return; const bo = m.bones, R = m.p.rest, t = m.t; if (o) { sIn.v = o.v || 0; sIn.run = clamp((sIn.v / m.p.scale - .9) / 1.6); sIn.pose = m.pose; sIn.sleep = !!(G.ASLEEP && G.ASLEEP[m.pose]); sIn.happy = !!o.happy || (o.mood || 0) > .2; } sIn.focus = !!m.focus9;
    for (const d of w.list) if (d.tick) d.tick(w.q, w.P[d.id], dt, t, sIn, m);
    const yaw = m.o.rotation.y, sc = m.o.scale.x || 1; qw.setFromAxisAngle(Yv, yaw).multiply(m.sk.quaternion);
    for (const e of w.parts) {
      if (!e.up) { v1.set(0, 0, 0); q1.set(0, 0, 0, 0); for (const [i, k] of e.w) { const b = bo[i], r = R[i], q = b.quaternion; v2.set((e.pos.x - r[0]) * b.scale.x, (e.pos.y - r[1]) * b.scale.y, (e.pos.z - r[2]) * b.scale.z).applyQuaternion(q).add(b.position); v1.addScaledVector(v2, k); const s = q1.x * q.x + q1.y * q.y + q1.z * q.z + q1.w * q.w < 0 ? -k : k; q1.x += q.x * s; q1.y += q.y * s; q1.z += q.z * s; q1.w += q.w * s; } q1.normalize(); M2.compose(v1, q1, one).multiply(e.rel); } else M2.multiplyMatrices(e.up.cur, e.rel);
      if (e.hang) { /* a small pendulum: it feels the pull of the earth and every start and stop */
        M2.decompose(v2, q2, v3); q3.multiplyQuaternions(qw, q2); pw.copy(v2).applyQuaternion(m.sk.quaternion).add(m.sk.position).multiplyScalar(sc).applyAxisAngle(Yv, yaw).add(m.o.position); const dd = Math.max(dt, .004); if (!e.p0) { e.p0 = pw.clone(); e.v0 = V3(); e.first = 1; } else if (w.first || pw.distanceToSquared(e.p0) > 1) { e.p0.copy(pw); e.v0.set(0, 0, 0); e.first = 1; } v3.subVectors(pw, e.p0).divideScalar(dd); ga.subVectors(e.v0, v3).divideScalar(dd).multiplyScalar(.05); const gl = ga.length(); if (gl > 1.2) ga.multiplyScalar(1.2 / gl); ga.y -= 1; e.p0.copy(pw); e.v0.copy(v3); ga.applyQuaternion(q3.invert());
        const lo = e.lo ?? 0, hi = Math.max(lo + .05, e.hi ?? .9), sd = e.side ?? .8, dn = Math.max(.25, -ga.y), T1 = clamp(Math.atan2(ga.z, dn), lo, hi), T2 = clamp(Math.atan2(ga.x, dn), -sd, sd), W1 = e.stiff || 11, z = e.damp ?? .16; if (e.first) { e.ox = T1; e.oz = T2; e.vx = e.vz = 0; e.first = 0; } const n = Math.ceil(dt / .02), h = dt / n; for (let i = 0; i < n; i++) { e.vx += ((T1 - e.ox) * W1 * W1 - 2 * z * W1 * e.vx) * h; e.ox += e.vx * h; e.vz += ((T2 - e.oz) * W1 * W1 - 2 * z * W1 * e.vz) * h; e.oz += e.vz * h; if (e.ox < lo) { e.ox = lo; e.vx *= -.35; } } lq.setFromEuler(E1.set(-e.ox + e.rx, e.ry, e.oz + e.rz)); }
      else lq.setFromEuler(E1.set(e.rx, e.ry, e.rz)); M1.compose(v1.set(e.px, e.py, e.pz), lq, v3.setScalar(e.sc)); e.cur.multiplyMatrices(M2, M1); e.bone9.matrix.copy(e.cur); e.bone9.matrixWorldNeedsUpdate = true; } w.first = 0;
  }
  const up0 = CM.update; CM.update = function (dt, o) { up0.call(this, dt, o); if (this.w9 && this.p) move(this, Math.min(dt, .12), o); };
  /* far away nobody sees a collar: it is not drawn, and only near cats throw the shadow of a hat */
  { const W = G.world; if (W && W.coat9) { const c0 = W.coat9; W.coat9 = (c, a, m, dt) => { c0(c, a, m, dt); uNight.value = W.lq || 0; const w = m.w9; if (!w) return; m.focus9 = W.focus === c.id; const o = m.o.position, k = W.C9 ? W.C9.position : null, d = (k ? k.distanceTo(o) : Math.hypot(W.cam.x - o.x, W.cam.z - o.z) * .5 + W.cam.d) / (m.o.scale.x || 1); if (w.o0) { w.o0.visible = d < 46; w.o0.castShadow = d < 17; } if (w.o1) w.o1.visible = d < 20; }; } }

  /* ---------- the list of pieces ---------- */
  C.pieces = [];
  C.add = l => { for (const d of Array.isArray(l) ? l : [l]) { DEF[d.id] = d; if (G.FIT[d.id]) { DEF[d.id] = Object.assign(G.FIT[d.id], d); continue; } d.new9 = 1; G.FITS.push(d); G.FIT[d.id] = d; C.pieces.push(d); } };
  for (const f of G.FITS) { const H = OF.HEAD && OF.HEAD[f.id], N = OF.NECK && OF.NECK[f.id], E = OF.FACE && OF.FACE[f.id]; if (H || N || E) DEF[f.id] = Object.assign(f, H ? { build: H, on: OF.ON[f.id] || [.78, -.03], cap: { flower: 0, halo: 0, antler: 0, bunny: 0, catday: 0, moon: 0, sprout: 0, gym: 0, sun: .4 }[f.id] ?? .5 } : N ? { build: q => N(q.r), wide: { scarf: .04, band: .03, pearls: .02, locket: .012, medal: .012 }[f.id] } : { build: q => E(q.e) }); }
  G.fitKey = c => { const f = c.fit; if (!f) return ''; let k = ''; for (const s of C.slots) if (f[s]) k += s[0] + s[1] + f[s] + ((f.dye || {})[f[s]] || '') + '.'; return k; };
  C.try = (c, ids) => { const f = {}; for (const i of ids || []) if (DEF[i]) f[DEF[i].s] = i; c.fit = f; G.emit('fit', c); };
  C._ = { measure, paint, bakeAll };
}
