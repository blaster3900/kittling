/* Furniture series: a page of their own in the shop, other colours for a piece, and a thank-you when a whole series is together. The pieces are in furniture8.js and furniture9.js. */
{
  const UI = G.ui, A = UI.A, { cst, ipic } = UI.h, S = () => G.S(), W = G.world, H = G.house, ic = G.ic, snd = k => G.emit('sound', k), C = G.COVERS;
  const L9 = {}; for (const r of G.SERIES) L9[r.k] = G.ITEMS.filter(i => i.ser === r.k).sort((a, b) => a.lvl - b.lvl || a.cost - b.cost);
  const own = i => { const s = S(); return s.items.some(x => x.id === i.id) || s.store.some(x => x.id === i.id); }, pay = r => Math.round(L9[r.k].reduce((n, i) => n + i.cost, 0) * .1 / 50) * 50, done = r => !!(S().ser9 && S().ser9[r.k]);
  const css = document.createElement('style'); css.textContent = `.cvs9{display:flex;flex-wrap:wrap;gap:0;margin:3px 0 1px -5px;position:relative}.it .cvs9{margin-right:-78px}.it .cvs9.m9{margin-right:0;flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;-webkit-mask-image:linear-gradient(90deg,#000 84%,transparent);mask-image:linear-gradient(90deg,#000 84%,transparent);padding-right:22px}.it .m9::-webkit-scrollbar{display:none}.it .m9 button{flex:none}.it .gr{min-width:0}.cvs9 button{width:33px;height:37px;padding:0;background:none;display:grid;place-items:center;cursor:pointer;border:0}.cvs9 button::before{content:"";width:24px;height:24px;border-radius:50%;background:linear-gradient(135deg,var(--a) 0 52%,var(--b) 52%);box-shadow:inset 0 0 0 1.5px rgba(70,40,30,.16);transition:transform .16s cubic-bezier(.3,1.7,.5,1),box-shadow .16s}.cvs9 button.on::before{transform:scale(1.12);box-shadow:0 0 0 2.5px #fff,0 0 0 5px var(--teal)}.cvs9 button:active::before{transform:scale(.86)}
.sr9{padding:0;overflow:hidden}.sr9 .srh9{display:flex;gap:12px;align-items:center;width:100%;text-align:left;padding:13px 14px;background:none;border:0;cursor:pointer;font:inherit;color:inherit}.sr9 .sri9{width:46px;height:46px;flex:none;border-radius:15px;display:grid;place-items:center;background:var(--c);color:#fff}.sr9 .sri9 svg{width:27px;height:27px}.srh9 h3{display:flex;justify-content:space-between;gap:8px;align-items:baseline}.srh9 h3 small{font:600 13.5px Nunito,sans-serif;color:var(--mut);white-space:nowrap}.sr9 .srb9{height:9px;border-radius:9px;background:rgba(70,40,30,.1);margin-top:8px;overflow:hidden}.sr9 .srb9 i{display:block;height:100%;border-radius:9px;background:var(--c);transition:width .5s}.sr9 .srp9{display:flex;gap:7px;padding:0 14px 13px}.sr9 .srp9 .av{width:58px;height:58px;background:#fff;border-radius:14px;flex:none}.sr9 .srp9 .no{opacity:.5}.sr9 .sro9{padding:0 9px 6px;animation:sr9 .28s ease-out}.sr9 .sro9 .it{background:#fff}.sr9 .srg9{display:flex;gap:7px;align-items:center;font-weight:600;font-size:14px;padding:0 14px 12px}@keyframes sr9{from{opacity:0;transform:translateY(-8px)}}
.srw9{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-bottom:12px}.srw9 .av{width:66px;height:66px;border-radius:18px;background:#fff;box-shadow:inset 0 0 0 2px var(--line);animation:srw9 .5s cubic-bezier(.3,1.6,.5,1) both}@keyframes srw9{from{opacity:0;transform:scale(.3) rotate(-14deg)}}@media(prefers-reduced-motion:reduce){.srw9 .av,.sr9 .sro9{animation:none}}`; document.head.append(css);
  const COL = { hall: '#c9704f', mead: '#7fa365', fjord: '#6f93a8', salon: '#a8577a', disco: '#e08a3c', sea: '#3f86a8', wood: '#5d8a5c', star: '#5d5fa8', well: '#c4607a', splash: '#3f97a3', lamp: '#d99a2e', rugs: '#b5604f', tabl: '#8a6243', shel: '#4f8a86', soft: '#8a68b8', odd: '#5a7f4f', wond: '#6a5bd0' };

  /* ---------- colours: chosen before buying, or changed later for nothing ---------- */
  /* a long row of colours starts where the chosen one is */
  { const r0 = UI.render; UI.render = (...a) => { const o = r0(...a); if (UI.p === 'shop') for (const e of document.querySelectorAll('#pbody .m9 .on')) { const p = e.parentNode; if (!p.scrollLeft && e.offsetLeft > p.clientWidth - 60) p.scrollLeft = e.offsetLeft - 50; } return o; }; }
  UI.cov = UI.cov || {}; UI.covs = (id, v, act) => { const c = G.I[id].cov; return c ? `<span class="cvs9${c.length > 7 ? ' m9' : ''}" role="group" aria-label="Colours">${c.map((k, n) => `<button data-a="${act}:${n}" class="${(v | 0) === n ? 'on' : ''}" style="--a:${C[k][1]};--b:${C[k][2]}" title="${C[k][0]}" aria-label="${C[k][0]}" aria-pressed="${(v | 0) === n}"></button>`).join('')}</span>` : ''; };
  UI.covId = (id, v) => id + (v ? '~' + v : '');
  A.cov9 = (id, k) => { UI.cov[id] = +k || 0; snd('tick'); UI.render(); };
  A.recov9 = k => { const it = UI.it; if (!it || !G.I[it.id].cov) return; const v = +k || 0; if ((it.v | 0) === v) return; if (v) it.v = v; else delete it.v; G.emit('items'); W.burst('puff', it.x, .35 + H.gy(it.x, it.z), it.z, 8, { s: .26, g: 0 }); snd('place'); UI.pop(it); };

  /* ---------- the page ---------- */
  UI.serList = () => {
    const s = S(), op = UI.ser9; return `<p class="mut sz" style="margin-bottom:10px">Pieces that belong together. When a whole series is yours, in the house or in the storage, the lane sends a thank you.</p>` + G.SERIES.map(r => {
      const l = L9[r.k], n = l.filter(own).length, on = op === r.k, far = l[0].lvl > s.lvl, show = [...l.filter(i => i.lvl <= s.lvl && !own(i)), ...l.filter(own), ...l.filter(i => i.lvl > s.lvl)].filter((x, k, a) => a.indexOf(x) === k).slice(0, 4);
      return `<div class="box sr9" data-k="sr${r.k}" style="--c:${COL[r.k]}"><button class="srh9" data-a="ser9:${r.k}" aria-expanded="${on}"><span class="sri9">${ic(r.i, 'l')}</span><span class="gr"><h3>${r.n}<small>${far ? `${ic('lock', 's')} Level ${l[0].lvl}` : `${n} of ${l.length}`}</small></h3><p class="sz mut">${r.t}</p><span class="srb9" style="display:block"><i style="width:${Math.round(100 * n / l.length)}%"></i></span></span></button>${on ? `<div class="srg9">${done(r) ? `<span class="good">${ic('check', 's')} All together. Thank you!</span>` : `<span class="gr">For the whole series</span>${cst(pay(r))}`}</div><div class="sro9">${l.map(UI.shopRow).join('')}</div>` : far && l[0].lvl > s.lvl + 6 ? '' : `<div class="srp9">${show.map(i => `<span class="av ${own(i) ? '' : 'no'}">${ipic(i.id)}</span>`).join('')}</div>`}</div>`;
    }).join('');
  };
  A.ser9 = k => { UI.ser9 = UI.ser9 === k ? '' : k; snd('tick'); UI.render(); };

  /* ---------- everything together: a thank you, once for every series ---------- */
  const check = () => {
    const s = S(); if (!s || !s.started || !UI.live) return; for (const r of G.SERIES) if (!done(r) && L9[r.k].every(own)) {
      (s.ser9 = s.ser9 || {})[r.k] = 1; const n = pay(r), xp = 40 + L9[r.k][0].lvl * 8; G.earn(n, 'Goals'); G.addXp(xp, 'Home');
      const show = () => { snd('up'); UI.modal(`<div class="srw9">${L9[r.k].map((i, k) => `<span class="av" style="animation-delay:${.15 + k * .08}s">${ipic(i.id)}</span>`).join('')}</div><h2>${r.n}: all together!</h2><p>Every piece of this series is yours now. The whole lane came to have a look, and leaves you ${G.money(n)} coins and ${xp} XP.</p><div class="act"><button class="b" data-a="shut">Lovely</button></div>`, 'n'); };
      setTimeout(() => UI.busy ? UI.q.push(show) : show(), 900);
    }
  };
  let ct = 0; const soon = () => { clearTimeout(ct); ct = setTimeout(check, 400); }; G.on('items', soon); G.on('store', soon);

  /* ---------- the hallway gets its first carpet as a present: in the middle of the corridor, or in the storage when something stands there ---------- */
  UI.runner9 = () => {
    const s = S(); if (!s || !s.rooms || s.hr9) return; s.hr9 = 1; if (s.items.some(i => i.id === 'h_run') || s.store.some(i => i.id === 'h_run')) return; const R = H.rect(G.R.hall);
    for (const r of [0, 1]) for (let x = R.x0; x <= R.x1; x += .25) for (let z = R.z0; z <= R.z1; z += .25) { const [X, Z] = H.snap('h_run', x, z, r); if (G.R.hall !== H.roomAt(X, Z) || H.whyNot('h_run', X, Z, r)) continue; const it = G.stow('h_run'); G.takeOut(it, X, Z, r); return; }
    G.stow('h_run');
  };
}
