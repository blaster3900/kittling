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
}
