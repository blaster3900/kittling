/* Background sculptor: builds cat meshes off the main thread. */
importScripts(...['data', 'genetics', 'catmesh'].map(f => f + '.js' + self.location.search)); /* the same version as the page */
onmessage = e => {
  const { id, L, g, w, preg, d } = e.data, r = G.sculptAll(L, g, w, preg, d), V = r.V, F = r.F, tr = [];
  for (const k in V) { V[k] = k === 'idx' ? new Uint32Array(V[k]) : k === 'si' ? new Uint16Array(V[k]) : new Float32Array(V[k]); tr.push(V[k].buffer); }
  for (const k in F) { F[k] = k === 'I' ? new Uint32Array(F[k]) : new Float32Array(F[k]); tr.push(F[k].buffer); }
  postMessage({ id, r }, tr);
};
