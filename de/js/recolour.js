/* Other colours for the older pieces: the purple beanbag, the velvet sofa, the palace bed and many more. While such a piece is built, its own colours are exchanged (K.tint in furniture.js).
   The first colour is always "as it was", so every saved house keeps its look. Which colour was chosen stands in it.v, as for the series (furniture8.js, series.js). */
{
  const K = G.kit, B = K.B, C = G.COVERS, I = G.I, P = K.PAL, hex = c => P[c] || c, ALL = Object.keys(C);
  /* piece: [colours that become the main one], [the deeper one], [the third one] */
  const L = {
    cushion: ['coral'], bed: ['teal'], sofa: ['plum', '#5a3a62', 'butter'], heat: ['coral'], canopy: ['#f08c86', 'coral'], igloo: ['#8fa9c4', '#7590ad'], arm: ['#c96f4a', '#b05c3a'], bean: ['#7b62b8', '#624c98'], cloud: ['#fbfaff', '#dfe9fb'], bunk: ['coral', 'sky'], day: ['#ffe3a3', 'butter', 'plum'], royal: ['#5b2a6b'], basket: ['sky'], teacup: ['#fdf6f2', '', '#f59ab5'], boat: ['#4d9ad6'], moonbed: ['#ffe7a6', '', '#cdb8f2'], camper: ['#8fd0c6', '#f4a98c,coral'], shroom: ['#e2493f'], o_chest: ['#8f3f4f'],
    pen: ['sky', '#79afd6'], pen2: ['#ec9aa0,blush', 'teal'], gym: ['#ef7d6e', '#3b9f98'],
    tree1: ['teal', 'coral'], tree2: ['teal', 'coral', 'butter'], post: ['teal', 'coral'], tunnel: ['teal', '', '#f3a65a'], cube: ['#8fc7c1', '#ef7d6e'], bridge: ['butter', 'teal'], slide: ['coral', '#4d9ad6'], tramp: ['#4d9ad6', 'coral'], carous: ['#ef7d6e'], wave: ['coral'], track: ['coral', 'teal'], s_post: ['#8d4a63'], h_post: ['#d8574c'], rocket9: ['#e2493f'], r_tv: ['#ef8a4c'], r_tree: ['#4fa39a'],
    plant: ['coral'], vase: ['sky'], piano: ['#2c2228', 'coral'], shelf: ['wood', '#99683f'], table: ['wood', '#a87446'], h_con: ['white'], clock: ['dark'], gnome: ['coral', 'teal'], s_dress: ['#f6e6e0', '#efb9b2'], s_cab: ['#f2ece0', '#cfe0dc'], s_cart: ['#e8f2ef'], f_nest: ['#7fa6a0', '', '#efe2cc'],
    trough: ['teal'], station: ['teal'], silo: ['teal'], r_vani: ['#e8705f'], litter: ['sky'], litter2: ['#8d6596', 'plum'],
  };
  for (const [id, l] of Object.entries(L)) {
    const it = I[id], b0 = B[id]; if (!it || !b0 || it.cov) continue; const first = k => l[k] ? hex(l[k].split(',')[0]) : 0, a = first(0), b = first(1) || first(2) || a;
    C['o_' + id] = ['Wie es war', a, b, first(2) || b]; it.cov = ['o_' + id, ...ALL];
    B[id] = v => { const c = C[it.cov[v | 0]]; if (!(v | 0) || !c) return b0(0); const m = {}; l.forEach((q, k) => { for (const x of q.split(',')) if (x) m[x] = c[k + 1]; }); K.tint = m; try { return b0(0); } finally { K.tint = null; } };
  }
}
