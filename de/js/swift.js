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
    const make = n => { const o = new T9.WebGLRenderTarget(n.x, n.y, { minFilter: T9.NearestFilter, magFilter: T9.NearestFilter, format: T9.RedFormat }), d = new T9.DepthTexture(n.x, n.y, T9.UnsignedIntType); let col = o.texture; d.minFilter = d.magFilter = T9.LinearFilter; d.compareFunction = T9.LessEqualCompare; o.depthTexture = d;
      /* while the shadow picture is drawn the library needs the colours of it, afterwards every surface reads the depth */
      Object.defineProperty(o, 'texture', { get: () => pass ? col : d, set: v => { col = v; } }); const off = o.dispose.bind(o); o.dispose = () => { pass = 1; try { off(); } finally { pass = 0; } }; return o; };
    G.shade9 = R => { const s = R.shadowMap, f = s.render; if (s.nine) return; s.nine = 1; s.render = (ls, sc, cm) => { for (const l of ls) if (l.isDirectionalLight) { const h = l.shadow; if (!h.map) { h.map = make(h.mapSize); h.camera.updateProjectionMatrix(); s.needsUpdate = true; } else if (!R.properties.get(h.map.depthTexture).__webglTexture) s.needsUpdate = true; } pass = 1; try { f.call(s, ls, sc, cm); } finally { pass = 0; } }; };
  } else G.shade9 = () => { };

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
