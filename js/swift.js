/* Drawing the same picture with less work, for older tablets and phones. Nothing here changes how anything looks. */
{
  const C = THREE.ShaderChunk, F = C.lights_fragment_begin, put = (a, b) => { if (!C.lights_fragment_begin.includes(a)) throw 0; C.lights_fragment_begin = C.lights_fragment_begin.replace(a, b); }, RE = 'RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );';
  /* a lamp that is off, too far away or behind the surface adds exactly nothing, so its shine is not worked out at all. By day that is most of the lamps on every spot of the screen.
     The same for the sun: where it does not reach anyway, nobody has to ask for its shadow */
  try {
    put('getPointLightInfo( pointLight, geometryPosition, directLight );', '{ vec3 to9 = pointLight.position - geometryPosition; if ( pointLight.color.r + pointLight.color.g + pointLight.color.b > 0.0 && dot( to9, geometryNormal ) > 0.0 && ( pointLight.distance <= 0.0 || dot( to9, to9 ) < pointLight.distance * pointLight.distance ) ) {\n\t\tgetPointLightInfo( pointLight, geometryPosition, directLight );');
    const i = C.lights_fragment_begin.indexOf(RE), at = C.lights_fragment_begin; C.lights_fragment_begin = at.slice(0, i) + RE + ' } }' + at.slice(i + RE.length);
    put('getDirectionalLightInfo( directionalLight, directLight );', 'if ( directionalLight.color.r + directionalLight.color.g + directionalLight.color.b > 0.0 && dot( geometryNormal, directionalLight.direction ) > 0.0 ) {\n\t\tgetDirectionalLightInfo( directionalLight, directLight );');
    const j = C.lights_fragment_begin.indexOf(RE, C.lights_fragment_begin.indexOf('getDirectionalLightInfo')), a2 = C.lights_fragment_begin; if (i < 0 || j < 0) throw 0; C.lights_fragment_begin = a2.slice(0, j) + RE + ' }' + a2.slice(j + RE.length);
  } catch (e) { C.lights_fragment_begin = F; }
  /* the shadow picture has only one size: read it directly */
  C.shadowmap_pars_fragment = C.shadowmap_pars_fragment.replace('return step( compare, unpackRGBAToDepth( texture2D( depths, uv ) ) );', 'return step( compare, unpackRGBAToDepth( texture2DLodEXT( depths, uv, 0.0 ) ) );');

  /* ---------- soft shadows with 4 looks instead of 16 ----------
     The soft edge is a mix of 4 x 4 dots of the shadow picture with the weights (1-f, 1, 1, f) across and down. The chip can compare and mix 2 x 2 dots in one go when the picture holds depth, so four looks at the right places give the same number */
  const four = `#if NUM_DIR_LIGHT_SHADOWS > 0
	float getShadow( highp sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
		shadowCoord.xyz /= shadowCoord.w; shadowCoord.z += shadowBias;
		if ( shadowCoord.x < 0.0 || shadowCoord.x > 1.0 || shadowCoord.y < 0.0 || shadowCoord.y > 1.0 || shadowCoord.z > 1.0 ) return 1.0;
		vec2 u = shadowCoord.xy * shadowMapSize + 0.5, f = fract( u ), c = u - f - 0.5, a = 2.0 - f, b = 1.0 + f, p = ( c - 1.0 + 1.0 / a ) / shadowMapSize, q = ( c + 1.0 + f / b ) / shadowMapSize; float z = shadowCoord.z;
		return ( textureLod( shadowMap, vec3( p, z ), 0.0 ) * a.x * a.y + textureLod( shadowMap, vec3( q.x, p.y, z ), 0.0 ) * b.x * a.y + textureLod( shadowMap, vec3( p.x, q.y, z ), 0.0 ) * a.x * b.y + textureLod( shadowMap, vec3( q, z ), 0.0 ) * b.x * b.y ) / 9.0;
	}
	#endif
	`, T9 = THREE, P9 = C.shadowmap_pars_fragment, U9 = 'uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];', at9 = P9.indexOf('vec2 cubeToUV(');
  if (P9.includes(U9) && at9 > 0 && typeof WebGL2RenderingContext !== 'undefined') {
    C.shadowmap_pars_fragment = P9.slice(0, at9).replace(U9, U9.replace('sampler2D', 'highp sampler2DShadow')) + four + P9.slice(at9); let pass = 0;
    const make = n => { const o = new T9.WebGLRenderTarget(n.x, n.y, { minFilter: T9.NearestFilter, magFilter: T9.NearestFilter, format: T9.RedFormat }), d = new T9.DepthTexture(n.x, n.y, T9.UnsignedShortType); /* 16 bits are steps of about a millimetre here, and half the memory */ let col = o.texture; d.minFilter = d.magFilter = T9.LinearFilter; d.compareFunction = T9.LessEqualCompare; o.depthTexture = d;
      /* while the shadow picture is drawn the library needs the colours of it, afterwards every surface reads the depth */
      Object.defineProperty(o, 'texture', { get: () => pass ? col : d, set: v => { col = v; } }); const off = o.dispose.bind(o); o.dispose = () => { pass = 1; try { off(); } finally { pass = 0; } }; return o; };
    G.shade9 = R => { const s = R.shadowMap, f = s.render; if (s.nine) return; s.nine = 1; s.render = (ls, sc, cm) => { for (const l of ls) if (l.isDirectionalLight) { const h = l.shadow; if (!h.map) { h.map = make(h.mapSize); h.camera.updateProjectionMatrix(); s.needsUpdate = true; } else if (!R.properties.get(h.map.depthTexture).__webglTexture) s.needsUpdate = true; } pass = 1; try { const l = ls[0], k = s.needsUpdate && ls.length === 1 && l.isDirectionalLight && l.userData.keep9; if (k) k.draw(R, f, l, sc, cm); else f.call(s, ls, sc, cm); /* handed over in two smaller jobs: tablets take the picture away when a single one gets too long */ if (ls.length) R.getContext().flush(); } finally { pass = 0; } }; };
  } else G.shade9 = () => { };

  /* ---------- less memory for the recipes of the graphics chip ----------
     A finished recipe does not need the two texts it was made from. The library throws them away but leaves them tied to the recipe, and then the device keeps them all. Here they are untied first */
  G.slim9 = R => { const gl = R.getContext(), of = new WeakMap(), at = gl.attachShader.bind(gl), del = gl.deleteShader.bind(gl); gl.attachShader = (p, s) => { of.set(s, p); at(p, s); }; gl.deleteShader = s => { const p = s && of.get(s); if (p && !gl.isContextLost()) try { gl.detachShader(p, s); } catch (e) { } del(s); }; };

  /* ---------- should the picture ever go away ----------
     Now and then, while the camera rests, a small copy of the scene is painted aside and kept in the normal memory. If the device takes the picture away, the copy stands in its place, softly, until everything is there again: no words, nothing to wait for, every button still works */
  { let rt = null, px = null, w = 0, h = 0, at = -1e9, view = 0, was = 0, rest = 0, busy = 0, el = null, of = 0, seen = 0, since = 0; const T9 = THREE;
    const key = C => { const p = C.position, q = C.quaternion; return p.x + p.y * 7.3 + p.z * 13.7 + q.x * 29.1 + q.y * 31.3; };
    /* should the device throw the whole page out and load it again, this little picture of the house stands there instead of the loading page (index.html reads it) */
    let kept = -1e9; const keep = () => { try { const c = document.createElement('canvas'), x = c.getContext('2d'), m = x.createImageData(w, h), r = w * 4; for (let y = 0; y < h; y++) m.data.set(px.subarray((h - 1 - y) * r, (h - y) * r), y * r); for (let i = 3; i < m.data.length; i += 4) m.data[i] = 255; c.width = w; c.height = h; x.putImageData(m, 0, 0); sessionStorage.setItem('kittling-still', c.toDataURL('image/jpeg', .72)); c.width = c.height = 0; } catch (e) { } };
    G.still9 = {
      got: () => px ? [w, h, px.length] : null,
      see(R, S, C, now) {
        const k = key(C) + S.id * 977; if (Math.abs(k - was) > 2e-3) { was = k; rest = now; /* in a little game the camera may never rest: the first copy is then taken on the way */ if (of !== S.id && seen !== S.id) { seen = S.id; since = now; } if (px && of === S.id || seen !== S.id || now - since < 3000) return; rest = now - 800; at = -1e9; } if (busy || now - rest < 700 || now - at < 6000 || Math.abs(k - view) < .02 && now - at < 4e4) return; view = k; at = now; busy = 1; const gl = R.getContext(), cv = R.domElement, f = 384 / Math.max(cv.width, cv.height), a = Math.max(8, Math.round(cv.width * f)), b = Math.max(8, Math.round(cv.height * f)), i = R.info.render, i0 = { calls: i.calls, triangles: i.triangles, points: i.points, lines: i.lines }, s0 = R.shadowMap.needsUpdate, col = [S.background, S.fog && S.fog.color].filter(c => c && c.isColor), c0 = col.map(c => c.clone());
        if (rt && (rt.width !== a || rt.height !== b)) { rt.dispose(); rt = null; } if (!rt) { rt = new T9.WebGLRenderTarget(a, b, { colorSpace: T9.SRGBColorSpace }); rt.texture.internalFormat = 'RGBA8'; rt.texture.generateMipmaps = false; rt.isXRRenderTarget = true; } let B = null, F = null; const n = a * b * 4;
        try { col.forEach(c => c.convertLinearToSRGB()); R.shadowMap.needsUpdate = false; R.setRenderTarget(rt); R.render(S, C); R.state.bindFramebuffer(gl.FRAMEBUFFER, R.properties.get(rt).__webglFramebuffer); B = gl.createBuffer(); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, B); gl.bufferData(gl.PIXEL_PACK_BUFFER, n, gl.STREAM_READ); gl.readPixels(0, 0, a, b, gl.RGBA, gl.UNSIGNED_BYTE, 0); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); F = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0); } catch (e) { } finally { R.setRenderTarget(null); R.shadowMap.needsUpdate = s0; col.forEach((c, j) => c.copy(c0[j])); Object.assign(i, i0); }
        let t = 0; const get = () => { if (gl.isContextLost() || !F) { busy = 0; return; } const s = gl.clientWaitSync(F, 0, 0); if (s === gl.TIMEOUT_EXPIRED && t++ < 40) { setTimeout(get, 60); return; } gl.deleteSync(F); if (s !== gl.TIMEOUT_EXPIRED && s !== gl.WAIT_FAILED) { const d = new Uint8Array(n); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, B); gl.getBufferSubData(gl.PIXEL_PACK_BUFFER, 0, d); gl.bindBuffer(gl.PIXEL_PACK_BUFFER, null); px = d; w = a; h = b; of = S.id; if (S === G.world.S && performance.now() - kept > 15e3) { kept = performance.now(); keep(); } } gl.deleteBuffer(B); busy = 0; }; setTimeout(get, 120);
      },
      /* a plain picture file, written by hand: painting it needs nothing from the graphics chip */
      show(v, now) {
        if (el) return; if (now !== of) px = null; /* a picture of another place would be wrong */ busy = 0; rt = null; at = -1e9; el = document.createElement('div'); el.id = 'still9'; el.style.cssText = 'position:fixed;inset:0;overflow:hidden;pointer-events:none;background:linear-gradient(#cfe3ee,#e9dccb)'; if (px) { const n = px.length, f = new Uint8Array(54 + n), d = new DataView(f.buffer); f[0] = 66; f[1] = 77; d.setUint32(2, 54 + n, true); d.setUint32(10, 54, true); d.setUint32(14, 40, true); d.setInt32(18, w, true); d.setInt32(22, h, true); d.setUint16(26, 1, true); d.setUint16(28, 32, true); d.setUint32(34, n, true); for (let i = 0; i < n; i += 4) { f[54 + i] = px[i + 2]; f[55 + i] = px[i + 1]; f[56 + i] = px[i]; f[57 + i] = 255; }
          const q = new Image(); q.alt = ''; q.src = URL.createObjectURL(new Blob([f], { type: 'image/bmp' })); q.style.cssText = 'position:absolute;left:-2%;top:-2%;width:104%;height:104%;max-width:none;filter:blur(5px)'; el.append(q); } v.after(el);
      },
      hide() { const q = el; if (!q) return; el = null; q.style.transition = 'opacity .6s'; requestAnimationFrame(() => requestAnimationFrame(() => { q.style.opacity = 0; setTimeout(() => { const i = q.querySelector('img'); if (i) URL.revokeObjectURL(i.src); q.remove(); }, 700); })); },
    };
  }

  /* ---------- shadows of things that stand still ----------
     Walls, furniture and trees throw the same shadow in every picture. It is drawn once, kept, and copied from then on; only cats and what really moves is drawn on top. It is drawn anew when the light has gone a little further or one of the things has moved, came or went.
     A thing counts as still when nothing about it changed for a while. One that starts moving again has to rest longer the next time */
  { const K = Symbol('k9'), none = [], hub = { visible: true, layers: { test: () => false }, children: [] };
    G.Keep9 = class {
      constructor() { this.id = 0; this.t = 0; this.n = 0; this.at = 0; this.moved = -9; this.key = new Float64Array(9); this.fb = this.rb = this.tex = null; this.got = { kept: 0, fresh: 0, whole: 0 }; }
      walk(o) {
        if (!o.visible) return;
        if (o.castShadow && (o.isMesh || o.isLine || o.isPoints)) {
          if (o.isSkinnedMesh || o.morphTargetInfluences) this.go.push(o);
          else { const g = o.geometry, p = g.attributes.position, m = o.matrixWorld.elements, i = o.instanceMatrix, a = i ? i.version : 0, b = o.count | 0, v = p ? p.version | 0 : 0, d = g.drawRange.count; let k = o[K]; if (!k) k = o[K] = { m: new Float64Array(16), g: null, a: 0, b: 0, v: 0, d: 0, q: null, l: 0, w: 1, since: 0, need: 40, id: 0 };
            const e = k.m; let same = k.g === g && k.a === a && k.b === b && k.v === v && k.d === d && k.q === o.material && k.l === o.layers.mask && k.w === (o.material.visible !== false) && e[12] === m[12] && e[13] === m[13] && e[14] === m[14]; if (same) for (let j = 0; j < 11; j++) if (e[j] !== m[j]) { same = false; break; }
            if (!same) { e.set(m); k.g = g; k.a = a; k.b = b; k.v = v; k.d = d; k.q = o.material; k.l = o.layers.mask; k.w = o.material.visible !== false; k.since = this.t; if (k.id === this.id && this.id) { k.id = 0; k.need = Math.min(2400, k.need * 2); } this.go.push(o); }
            else if (k.id === this.id && this.id) this.rest.push(o); else { this.go.push(o); if (this.t - k.since >= k.need) this.ripe.push(o); } } }
        const c = o.children; for (let i = 0, n = c.length; i < n; i++) this.walk(c[i]);
      }
      /* the library goes through a whole scene; here it gets a short list instead, and nothing is drawn twice */
      some(R, f, l, cm, list, clear) { const s = R.shadowMap, own = [], c0 = R.clear; for (const o of list) if (o.children.length) { own.push(o, o.children); o.children = none; } hub.children = list; if (clear) R.clear = clear; s.needsUpdate = true; try { f.call(s, [l], hub, cm); } finally { R.clear = c0; hub.children = none; for (let i = 0; i < own.length; i += 2) own[i].children = own[i + 1]; } }
      draw(R, f, l, sc, cm) {
        const s = R.shadowMap, gl = R.getContext(), h = l.shadow, map = h.map, tex = R.properties.get(map.depthTexture).__webglTexture, a = l.matrixWorld.elements, b = l.target.matrixWorld.elements, c = h.camera, n = [a[12], a[13], a[14], b[12], b[13], b[14], c.right, h.mapSize.x, cm.layers.mask]; let turn = false; for (let i = 0; i < 9; i++) if (Math.abs(this.key[i] - n[i]) > 1e-5) { this.key[i] = n[i]; turn = true; } this.t++;
        const fast = turn && this.t - this.moved < 3; if (turn) this.moved = this.t; if (!tex || tex !== this.tex) this.id = 0;
        this.go = []; this.rest = []; this.ripe = []; this.walk(sc); const { go, rest, ripe } = this;
        /* while the light changes all the time keeping would be work for nothing */
        if (fast || !tex) { this.id = 0; this.n = 0; this.got.whole++; this.tex = tex || null; for (const o of rest) o[K].id = 0; f.call(s, [l], sc, cm); return; }
        const fb = () => R.properties.get(map).__webglFramebuffer, w = h.mapSize.x, copy = (from, to) => { gl.bindFramebuffer(gl.READ_FRAMEBUFFER, from); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, to); gl.blitFramebuffer(0, 0, w, w, 0, 0, w, w, gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, fb()); };
        if (this.id && !turn && rest.length === this.n && !(ripe.length && this.t - this.at > 60)) { this.got.kept++; this.some(R, f, l, cm, go, () => copy(this.fb, fb())); return; }
        if (rest.length + ripe.length < 12) { this.id = 0; this.n = 0; this.tex = tex; this.got.whole++; f.call(s, [l], sc, cm); return; }
        if (tex !== this.tex || this.w !== w || !this.fb || !gl.isFramebuffer(this.fb)) { this.drop(gl); this.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, w, w); gl.bindRenderbuffer(gl.RENDERBUFFER, null); this.fb = gl.createFramebuffer(); this.tex = tex; this.w = w; this.raw = 1; }
        this.id = this.seq = (this.seq | 0) + 1; this.at = this.t; const all = rest.concat(ripe), set = new Set(ripe); for (const o of all) o[K].id = this.id; this.n = all.length; this.got.fresh++;
        this.some(R, f, l, cm, all); this.some(R, f, l, cm, set.size ? go.filter(o => !set.has(o)) : go, () => { if (this.raw) { this.raw = 0; gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, this.fb); gl.framebufferRenderbuffer(gl.DRAW_FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rb); } copy(fb(), this.fb); });
      }
      drop(gl) { if (this.fb && gl.isFramebuffer(this.fb)) gl.deleteFramebuffer(this.fb); if (this.rb && gl.isRenderbuffer(this.rb)) gl.deleteRenderbuffer(this.rb); this.fb = this.rb = null; }
    }; }

  /* ---------- where the bones are is said before anything is drawn ----------
     Every animal and every person hands a small sheet with the places of its bones to the graphics chip. The library did that in the middle of the drawing, one after the other. The chips of tablets paint in small tiles: each time they had to put the whole half-finished sheet away and fetch it again, up to 15 times in one picture. That was the biggest part of all the work.
     Now everybody who can be seen hands it over first, in one go */
  { const P = T9.Skeleton.prototype, up = P.update, bind = T9.SkinnedMesh.prototype.bind, all = new Set(), can = typeof WeakRef !== 'undefined'; let now = 0, id = 0; P.update = function () { if (now && this.b9 === now) return; up.call(this); };
    if (can) T9.SkinnedMesh.prototype.bind = function (sk, m) { bind.call(this, sk, m); if (sk && !sk.r9) { sk.r9 = 1; sk.w9 = []; all.add(new WeakRef(sk)); } if (sk && sk.w9) { sk.w9 = sk.w9.filter(r => r.deref()); sk.w9.push(new WeakRef(this)); } };
    const seen = (o, s) => { while (o) { if (o === s) return true; if (!o.visible) return false; o = o.parent; } return false; };
    /* The sheet of the last picture may still be in use when the next one is written. Safari then waits until the chip has finished, and nothing goes on meanwhile. So everybody has four sheets that take turns */
    const turn = k => { let l = k.l9; if (!l || l[0].image.data !== k.boneMatrices) { const t = k.boneTexture, i = t.image; for (const x of l || []) if (x !== t) x.dispose(); l = k.l9 = [t]; for (let j = 0; j < 3; j++) { const n = new T9.DataTexture(i.data, i.width, i.height, t.format, t.type); n.image = i; l.push(n); } k.i9 = 0; } k.i9 = (k.i9 + 1) % 4; k.boneTexture = l[k.i9]; };
    const gone = P.dispose; P.dispose = function () { if (this.l9) { for (const t of this.l9) t.dispose(); this.l9 = null; } gone.call(this); };
    G.draw9 = (R, s, c, f) => { const auto = s.matrixWorldAutoUpdate; if (!can || now) return f(s, c); now = ++id; try { if (auto) s.updateMatrixWorld(); s.matrixWorldAutoUpdate = false; for (const r of all) { const k = r.deref(); if (!k) { all.delete(r); continue; } let on = false; for (const w of k.w9) { const o = w.deref(); if (o && seen(o, s)) { on = true; break; } } if (!on) continue; if (k.boneTexture === null) k.computeBoneTexture(); turn(k); up.call(k); R.initTexture(k.boneTexture); k.b9 = now; } f(s, c); } finally { now = 0; s.matrixWorldAutoUpdate = auto; } }; }

  /* ---------- a shape with a point that is no number ----------
     Such a point is nowhere, and nobody can say what a graphics chip makes of it. It is put onto the point before it, and the report says which shape it was */
  { const B = T9.BufferGeometry.prototype, f = B.computeBoundingSphere, bad = a => { const v = a && a.array, s = a && a.itemSize; if (!v || !(v instanceof Float32Array)) return 0; let n = 0; for (let i = 0; i < v.length; i++) if (!(Math.abs(v[i]) < 1e6)) { v[i] = i >= s ? v[i - s] : 0; n++; } if (n) a.needsUpdate = true; return n; };
    B.computeBoundingSphere = function () { const p = this.attributes.position; if (p && p.array instanceof Float32Array && !p.isGLBufferAttribute) { const v = p.array; let sum = 0; for (let i = 0; i < v.length; i++) sum += v[i]; if (!Number.isFinite(sum)) { const n = bad(p); if (n) { bad(this.attributes.normal); console.error('Shape with ' + n + ' lost points: ' + this.type + ' ' + p.count + ' ' + Object.keys(this.attributes).join(' ') + ' ' + (this.name || this.userData.of || '') + JSON.stringify(this.parameters || '').slice(0, 60)); } } } f.call(this); }; }

  /* ---------- many of the same, spread over the garden ----------
     Four thousand tufts of grass used to be one thing: a single blade in the picture and all of them were drawn. Now each patch of the ground is a thing of its own and stays away when it is out of the picture. Everybody else goes on using the old list; it is copied over when something in it changed */
  { const all = []; G.split9 = (w, cell = 11) => { const L = new Map(), e = w.instanceMatrix.array; for (let i = 0; i < w.count; i++) { const k = Math.floor(e[i * 16 + 12] / cell) + ',' + Math.floor(e[i * 16 + 14] / cell); if (!L.has(k)) L.set(k, []); L.get(k).push(i); } if (!w.parent || L.size < 2) return w;
      const g = new T9.Group(), v = { w, g, ver: -1, n: -1, q: [] }; g.name = 'patches'; for (const l of L.values()) { const q = new T9.InstancedMesh(w.geometry, w.material, l.length); q.name = w.name; q.renderOrder = w.renderOrder; q.boundingSphere = new T9.Sphere(); q.matrix.copy(w.matrix); q.matrixAutoUpdate = false; if (w.instanceColor) q.instanceColor = new T9.InstancedBufferAttribute(new Float32Array(l.length * 3), 3); v.q.push([q, l]); g.add(q); } w.parent.add(g); w.parent.remove(w); all.push(v); return w; };
    G.sync9 = () => { for (const v of all) { const { w } = v; v.g.visible = w.visible; if (v.ver === w.instanceMatrix.version && v.n === w.count && v.col === (w.instanceColor && w.instanceColor.version) && v.m === w.material && v.c === w.castShadow && v.r === w.receiveShadow) continue; const e = w.instanceMatrix.array, c = w.instanceColor && w.instanceColor.array; v.ver = w.instanceMatrix.version; v.n = w.count; v.col = w.instanceColor && w.instanceColor.version; v.m = w.material; v.c = w.castShadow; v.r = w.receiveShadow;
      for (const [q, l] of v.q) { const a = q.instanceMatrix.array, b = q.instanceColor && q.instanceColor.array; let n = 0, ch = false; for (const i of l) { if (i >= w.count) break; for (let k = 0; k < 16; k++) { const x = e[i * 16 + k]; if (a[n * 16 + k] !== x) { a[n * 16 + k] = x; ch = true; } } if (b) for (let k = 0; k < 3; k++) if (b[n * 3 + k] !== c[i * 3 + k]) { b[n * 3 + k] = c[i * 3 + k]; q.instanceColor.needsUpdate = true; } n++; } q.material = w.material; q.castShadow = w.castShadow; q.receiveShadow = w.receiveShadow; q.visible = n > 0; if (ch || q.count !== n) { q.count = n; q.instanceMatrix.needsUpdate = true; if (n) q.computeBoundingSphere(); } } } };
    /* corners that are the same are worked out once instead of up to six times */
    G.weld9 = g => { if (g.index) return g; const A = Object.entries(g.attributes), n = g.attributes.position.count, M = new Map(), I = new (n < 65535 ? Uint16Array : Uint32Array)(n), at = []; for (let i = 0; i < n; i++) { let k = ''; for (const [m, a] of A) if (m !== 'uv') for (let j = 0; j < a.itemSize; j++) k += Math.round(a.array[i * a.itemSize + j] * 5e3) + ','; let q = M.get(k); if (q === undefined) { M.set(k, q = at.length); at.push(i); } I[i] = q; } if (at.length > n * .8) return g; for (const [m, a] of A) { const s = a.itemSize, o = new a.array.constructor(at.length * s); at.forEach((i, j) => { for (let k = 0; k < s; k++) o[j * s + k] = a.array[i * s + k]; }); g.setAttribute(m, new T9.BufferAttribute(o, s, a.normalized)); } g.setIndex(new T9.BufferAttribute(I, 1)); return g; }; }

  /* ---------- the soft light of the room ----------
     It changes so slowly over a shape that it is looked up at the corners of the triangles instead of at every dot. What is matt mirrors the same soft light, so nothing more is looked up there; what is half matt takes the nearest of the prepared pictures instead of mixing two */
  { const vs = '#if defined( STANDARD ) && defined( USE_ENVMAP ) && ! defined( FUR9 ) && ! defined( FLAT_SHADED ) && ! defined( DOUBLE_SIDED ) && ! defined( USE_NORMALMAP ) && ! defined( USE_BUMPMAP )\n#define IRR9\nvarying vec3 vIrr9;\n#endif\n', M9 = C.lights_fragment_maps, a = 'iblIrradiance += getIBLIrradiance( geometryNormal );', b = 'radiance += getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );', c = C.envmap_physical_pars_fragment;
    if (M9.includes(a) && M9.includes(b) && c.includes('#ifdef USE_ANISOTROPY')) {
      C.fog_pars_vertex += '\n' + vs + '#ifdef IRR9\n#define ENVMAP_TYPE_CUBE_UV\n#define CUBEUV_TEXEL_WIDTH 0.00130208333\n#define CUBEUV_TEXEL_HEIGHT 0.0009765625\n#define CUBEUV_MAX_MIP 8.0\nuniform sampler2D envMap;\n' + C.cube_uv_reflection_fragment + '\n#endif\n';
      C.fog_vertex += '\n#ifdef IRR9\n\tvIrr9 = textureCubeUV( envMap, inverseTransformDirection( normalize( transformedNormal ), viewMatrix ), 1.0 ).rgb;\n#endif\n';
      C.fog_pars_fragment += '\n' + vs;
      C.lights_fragment_maps = M9.replace(a, '#ifdef IRR9\n\t\tvec3 irr9 = vIrr9;\n\t\t#else\n\t\tvec3 irr9 = textureCubeUV( envMap, inverseTransformDirection( geometryNormal, viewMatrix ), 1.0 ).rgb;\n\t\t#endif\n\t\tiblIrradiance += PI * irr9 * envMapIntensity;')
        .replace(b, '#ifdef ENVMAP_TYPE_CUBE_UV\n\t\tif ( metalnessFactor < .02 && material.roughness >= .4 ) { if ( material.roughness >= .85 ) radiance += irr9 * envMapIntensity; else { vec3 r9 = reflect( - geometryViewDir, geometryNormal ); r9 = inverseTransformDirection( normalize( mix( r9, geometryNormal, material.roughness * material.roughness ) ), viewMatrix ); radiance += bilinearCubeUV( envMap, r9, floor( roughnessToMip( material.roughness ) + .5 ) ) * envMapIntensity; } } else\n\t\t#endif\n\t\t' + b);
    } }

  /* ---------- see-through things that have two sides ----------
     The library draws them twice, back and front, and checks their whole recipe again each time. For everything flat, and for light that only adds up, one round gives the same picture */
  T9.Mesh.prototype.onBeforeRender = function (r, s, c, g, m) { if (m.side === 2 && m.transparent) m.forceSinglePass = /^(Plane|Circle|Ring|Shape)/.test(g.type) || m.blending === 2 || m.blending === 5 && m.blendDst === T9.OneFactor || m.isMeshBasicMaterial === true && !m.depthWrite && !m.map; };

  /* ---------- one shadow surface for each kind of thing ----------
     The library throws all shadows with a single one. It had to be set up again whenever a cat followed a chair, hundreds of times in a second, and now and then a new program was built for it in the middle of the game. Things with holes in their picture keep the library's way */
  { const kind = {}, own = Symbol('d9'); for (const k of ['m', 's', 'i', 'c']) { const d = kind[k] = new T9.MeshDepthMaterial({ depthPacking: T9.RGBADepthPacking }); for (const q of ['map', 'alphaMap', 'displacementMap']) Object.defineProperty(d, q, { get: () => null, set() { } }); }
    Object.defineProperty(T9.Mesh.prototype, 'customDepthMaterial', { configurable: true, get() { if (this[own]) return this[own]; const m = this.material; if (Array.isArray(m) ? m.some(x => x.alphaTest > 0 || x.displacementMap) : m.alphaTest > 0 || m.displacementMap) return undefined; return kind[this.isSkinnedMesh ? 's' : this.isInstancedMesh ? this.instanceColor ? 'c' : 'i' : 'm']; }, set(v) { this[own] = v; } }); }
}
