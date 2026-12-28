/* Background sculptor: builds cat meshes off the main thread. */
importScripts(...['data', 'genetics', 'catmesh'].map(f => f + '.js' + self.location.search)); /* the same version as the page */
/* the cat goes out first. The lighter net for its hair follows when nobody has asked for another cat for a moment, and at the latest after a second */
const late = []; let tm = 0, t0 = 0; const step = () => { const j = late.shift(); if (!j) return; t0 = performance.now(); let I = null; try { I = G.thin(j.V, .35); } catch (e) { } postMessage({ id: j.id, thin: I }, I ? [I.buffer] : []); next(4); }, next = ms => { clearTimeout(tm); if (late.length) tm = setTimeout(step, performance.now() - t0 > 900 ? 0 : ms); };
onmessage = e => {
  if (e.data.V) { late.push(e.data); if (late.length === 1) t0 = performance.now(); return next(20); }
  const { id, L, g, w, preg, d } = e.data, r = G.sculptAll(L, g, w, preg, d), V = r.V, F = r.F, tr = [], W = {};
  for (const k in V) { V[k] = k === 'idx' ? new Uint32Array(V[k]) : k === 'si' ? new Uint16Array(V[k]) : new Float32Array(V[k]); tr.push(V[k].buffer); }
  for (const k in F) { F[k] = k === 'I' ? new Uint32Array(F[k]) : new Float32Array(F[k]); tr.push(F[k].buffer); }
  const hair = L.fur > 0; if (hair) for (const k of ['pos', 'nor', 'a', 'b', 'sw', 'idx']) W[k] = V[k].slice();
  postMessage({ id, r, hair }, tr); if (hair) late.push({ id, V: W }); if (late.length === 1) t0 = performance.now(); next(90);
};
