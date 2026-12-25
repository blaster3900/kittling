/* What goes into which bowl, slim and round cats, eating apart from the others, and the treat tins. */
{
  const UI = G.ui, A = UI.A, W = G.world, H = G.house, S = () => G.S(), { $, esc } = UI.h, ic = G.ic, clamp = (v, a, b) => Math.min(b, Math.max(a, v)), low = s => G.low(s[0]) + s.slice(1);
  const X = G.dietui = {}, F9 = k => G.FOODS[k];

  /* ---------- a bowl of each food, drawn ---------- */
  const TOP = { kibble: 'k', premium: 'm', light: 'k', kitten: 's', rich: 'm', lean: 'm', senior: 'g', garden: 'v', sea: 'f' };
  X.pic = (k, px = 52) => {
    const f = G.FOODS[k], c = f.col, d = f.dark, t = TOP[k]; let s = '';
    if (t === 'k' || t === 's') [[17, 21], [25, 17], [33, 17.5], [41, 21], [21, 25], [30, 23], [38, 25]].forEach(([x, y], i) => { s += `<circle cx="${x}" cy="${y}" r="${t === 's' ? 3.4 : 4.6}" fill="${i % 2 ? c : d}"/>`; });
    else s += `<path d="M12 27c1-9 9-13 17-13s16 4 17 13z" fill="${c}"/>` + (t === 'm' ? `<path d="M19 21c3-2 6-2 9 0M31 19c3-1 6 0 8 2" fill="none" stroke="${d}" stroke-width="2.6" stroke-linecap="round"/>` : t === 'g' ? `<circle cx="21" cy="21" r="3" fill="${d}"/><circle cx="31" cy="19" r="2.6" fill="#f0a24b"/><circle cx="38" cy="22" r="2.6" fill="#7fae5a"/>` : t === 'v' ? `<path d="M24 20c0-6 5-8 9-8 0 6-4 9-9 8z" fill="#6da552"/><circle cx="37" cy="22" r="2.6" fill="#f0a24b"/>` : `<path d="M20 20c4-6 12-6 16 0-4 6-12 6-16 0zM36 20l6-4v8z" fill="#fff" opacity=".85"/><circle cx="25" cy="19.500" r="1.200" fill="${d}"/>`);
    return `<svg class="fpic" width="${px}" height="${px * .82}" viewBox="0 0 58 47" aria-hidden="true"><ellipse cx="29" cy="42" rx="21" ry="3.500" fill="#3b2a44" opacity=".12"/>${s}<path d="M7 25h44l-5.500 15a4 4 0 0 1-3.800 2.600H16.300a4 4 0 0 1-3.800-2.600z" fill="#9fb4c9"/><path d="M7 25h44l-1.500 4h-41z" fill="#c3d2e0"/></svg>`;
  };
  const dots = (n, v, cls) => `<span class="nut ${cls}"><b>${n}</b>${[1, 2, 3, 4, 5].map(i => `<i class="${i <= v ? 'on' : ''}"></i>`).join('')}</span>`;
  const nut = f => `<span class="nuts" role="img" aria-label="Protein ${f.p} of 5, fat ${f.f} of 5, carbs ${f.c} of 5">${dots('Protein', f.p, 'p')}${dots('Fat', f.f, 'f')}${dots('Carbs', f.c, 'c')}</span>`;
  X.nut = nut;
  const shape = c => { const s = G.shape(c); return `<span class="shp ${c.w < .9 ? 'lo' : c.w > 1.14 ? 'hi' : 'ok'}">${s}</span>`; };
  const room = i => (H.roomAt(i.x, i.z) || { n: 'House' }).n, bowls = () => S().items.filter(i => G.I[i.id].use === 'eat');
  /* everyone who can walk to this bowl right now */
  X.eaters = it => S().cats.filter(c => { const a = !c.away && !c.pen && G.age(c) >= G.SOLID && G.agents.get(c.id); return a && H.zone(a.x, a.z) === H.zone(it.x, it.z); });

  /* ---------- choosing the food for one bowl ---------- */
  X.uid = 0;
  const need = c => c.w < .9 || c.w > 1.14 || G.age(c) < G.BREED_AGE || G.stage(c) === 'senior', fit = (who, k) => who.filter(need).filter(c => G.goodFood(c, k));
  /* who in the house would do well on it: said in the shop */
  X.fits = k => { const l = fit(S().cats.filter(c => !c.away && G.age(c) >= G.SOLID), k); return l.length ? `Right for ${l.slice(0, 2).map(c => esc(c.name)).join(' and ')}${l.length > 2 ? ` and ${l.length - 2} more` : ''}` : ''; };
  const foodCards = (sel, who) => Object.entries(G.FOODS).map((e, i) => [...e, (e[1].lvl > S().lvl ? 200 : 100 - fit(who, e[0]).length * 10) + i]).sort((a, b) => a[2] - b[2]).map(([k, f]) => {
    const L = f.lvl > S().lvl, fits = fit(who, k);
    return `<button class="fd ${sel === k ? 'on' : ''}" data-a="setfood:${k}" ${L ? 'disabled' : ''}>${X.pic(k)}<span class="gr"><h3>${f.n}</h3><span class="sz mut">${f.d}</span>${nut(f)}${fits.length && !L ? `<span class="ffor">${ic('heart', 's')} Right for ${fits.slice(0, 2).map(c => esc(c.name)).join(' and ')}${fits.length > 2 ? ` and ${fits.length - 2} more` : ''}</span>` : ''}</span><span class="fdc">${L ? `${ic('lock', 's')} ${f.lvl}` : G.stock(k) >= 1 ? `${Math.floor(G.stock(k))}<small>at home</small>` : `${ic('cart9', 's')}<small>none left</small>`}</span></button>`;
  }).join('');
  A.bowl = uid => {
    X.uid = +uid; const it = S().items.find(i => i.uid === X.uid), who = it ? X.eaters(it) : [], odd = who.filter(c => c.w < .9 || c.w > 1.14), sel = it ? G.foodOf(it) : S().food; UI.pop(null);
    UI.modal(`<h2>${it ? 'What goes in this bowl?' : 'Food for all other bowls'}</h2><p class="mut">${it ? `${G.I[it.id].n} in the ${low(room(it))}. ${who.length ? `Within reach: ${who.slice(0, 4).map(c => esc(c.name)).join(', ')}${who.length > 4 ? ` and ${who.length - 4} more` : ''}.` : 'No cat can reach it right now.'}` : 'Used for every bowl that has no food of its own.'}</p>${it && odd.length && who.length > odd.length ? `<p class="fmix">${ic('home', 's')}<span>${esc(odd[0].name)} is ${G.low(G.shape(odd[0]))} and shares this bowl with the others. Feed ${odd[0].sex === 'f' ? 'her' : 'him'} apart if you want to change that.</span></p>` : ''}<div class="fds">${foodCards(sel, who)}</div><div class="act">${it && it.fd ? '<button class="b g" data-a="setfood:std">Same as the others</button>' : ''}<button class="b" data-a="shut">Done</button></div>`, 'fdm');
  };
  A.setfood = k => {
    const it = S().items.find(i => i.uid === X.uid); if (!it) { if (G.FOODS[k]) { S().food = k; G.toast(`All other bowls get ${low(G.FOODS[k].n)} from the next refill on.`, 'info'); } }
    else if (!G.swapFood(it, k === 'std' ? '' : k)) return;
    if (it && G.stock(G.foodOf(it)) < 1 && it.food !== G.foodOf(it)) G.toast(`No ${low(F9(G.foodOf(it)).n)} at home yet. The corner shop has it.`, 'info'); const m = $('modal').querySelector('.fds'), y = m ? m.scrollTop : 0; A.bowl(X.uid); const n = $('modal').querySelector('.fds'); if (n) n.scrollTop = y; UI.render();
  };
  X.list = () => {
    const l = bowls(), s = S(); return `<div class="box"><h3>Which bowl gets what</h3><p class="sz mut" style="margin:2px 0 8px">Slim, round, young and old cats need different food. Give a bowl its own food, then shut the door.</p>${l.map(i => { const k = G.foodOf(i), who = X.eaters(i), odd = who.find(c => c.w < .9 || c.w > 1.14); return `<button class="ci fbl" data-k="fb${i.uid}" data-a="bowl:${i.uid}">${X.pic(k, 46)}<span class="gr"><h3>${G.FOODS[k].n}</h3><span class="sz mut">${G.I[i.id].n}, ${low(room(i))}</span></span>${odd ? shape(odd) : `<span class="sz mut">${who.length} ${who.length === 1 ? 'cat' : 'cats'}</span>`}${ic('go', 's')}</button>`; }).join('') || '<p class="empty">No bowl yet.</p>'}<button class="ci fbl" data-k="fb0" data-a="bowl:0">${X.pic(s.food, 46)}<span class="gr"><h3>${G.FOODS[s.food].n}</h3><span class="sz mut">All other bowls</span></span>${ic('go', 's')}</button></div>`;
  };

  /* ---------- the weight box on the cat card ---------- */
  X.box = c => {
    if (G.age(c) < G.SOLID) return ''; const w = c.w, x = v => clamp((v - .62) / .98 * 100, 2, 98), off = w < .9 ? -1 : w > 1.14 ? 1 : 0, d = (c.wt ?? w) - w, tr = d > .035 ? 'up' : d < -.035 ? 'down' : 'flat', F = G.FOODS[c.fd || S().food], k = G.recFood(c), him = c.sex === 'f' ? 'her' : 'him', ap = c.apart && G.R[c.apart];
    const t = off < 0 ? `${esc(c.name)} is too thin. ${G.FOODS[k].n} in ${him === 'her' ? 'her' : 'his'} own bowl builds ${him} up again.` : off > 0 ? `${esc(c.name)} is too round. ${G.FOODS[k].n} in ${him === 'her' ? 'her' : 'his'} own bowl, behind a closed door, slims ${him} down.` : tr === 'up' && w > 1.08 ? `Still ideal, but ${G.low(F.n)} is getting to be too much.` : tr === 'down' && w < .96 ? `Still ideal, but getting thinner on ${G.low(F.n)}.` : 'Just right. Keep it up.';
    return `<div class="box wbx ${off < 0 ? 'lo' : off > 0 ? 'hi' : ''}"><div class="row sb"><h3>Weight</h3>${shape(c)}</div><div class="wtb" role="img" aria-label="Weight: ${G.shape(c)}"><i style="left:${x(.9)}%;width:${x(1.14) - x(.9)}%"></i><b style="left:${x(w)}%"></b></div><div class="row sz mut wtl"><span>thin</span><span class="wtr ${tr}">${tr === 'up' ? 'getting heavier' : tr === 'down' ? 'getting lighter' : 'steady'}</span><span>round</span></div><p class="sz" style="margin-top:7px">${t}</p><div class="row wrap" style="margin-top:9px">${ap ? `<button class="b t sm" data-a="together:${c.id}">Back to the others</button>` : off || c.apart ? `<button class="b t sm" data-a="apart:${c.id}" ${c.away || c.pen ? 'disabled' : ''}>Feed ${him} apart</button>` : ''}<button class="b g sm" style="background:#fff" data-a="mybowl:${c.id}">${X.pic(c.fd || S().food, 24)} ${F.n}</button></div>${ap ? `<p class="sz mut" style="margin-top:7px">Eats apart in the ${low(ap.n)}.</p>` : ''}</div>`;
  };
  A.mine = id => { const l = S().listings.map(x => x.cat).concat(S().studs.map(x => x.cat)), c = l.find(x => x.id === +id); if (!c) return; const o = UI.h.same(c); UI.modal(`<h2>${G.breedName(c)}</h2><p class="mut">Already living with you.</p><div class="trg who">${o.map(k => `<button data-a="peek:${k.id}">${UI.h.pic(k)}<b>${UI.h.sex(k)} ${esc(k.name)}</b><span class="sz mut">${UI.h.age(k)}</span></button>`).join('')}</div><div class="act"><button class="b" data-a="shut">Back to the market</button></div>`, 'n'); };
  A.peek = id => { const c = G.cat(+id); UI.shut(); c && UI.openCat(c); };
  A.mybowl = id => { const c = G.cat(+id), a = c && G.agents.get(c.id); if (!a) return; const l = bowls().filter(i => H.zone(i.x, i.z) === H.zone(a.x, a.z)).sort((p, q) => Math.hypot(p.x - a.x, p.z - a.z) - Math.hypot(q.x - a.x, q.z - a.z)); if (l[0]) A.bowl(l[0].uid); else { G.toast(`${c.name} has no bowl within reach.`, 'bad'); UI.open('shop', 'care'); } };

  /* ---------- eating apart: a room, a shut door, an own bowl ---------- */
  A.apart = id => {
    const c = G.cat(+id); if (!c) return; const a = G.agent(c), here = H.roomAt(a.x, a.z), l = G.ROOMS.filter(r => S().rooms[r.id] && !r.out), him = c.sex === 'f' ? 'her' : 'his';
    const rows = l.map(r => { const inn = S().items.filter(i => H.roomAt(i.x, i.z) === r), b = inn.find(i => G.I[i.id].use === 'eat'), t = inn.some(i => G.I[i.id].use === 'litter'), o = S().cats.filter(k => k !== c && !k.away && G.agents.get(k.id) && H.roomAt(G.agents.get(k.id).x, G.agents.get(k.id).z) === r).length; return [r, b, t, o]; }).sort((p, q) => !!q[1] - !!p[1] || p[3] - q[3]);
    UI.modal(`<h2>Where should ${esc(c.name)} eat?</h2><p class="mut">The door is shut behind ${c.sex === 'f' ? 'her' : 'him'}. ${him[0].toUpperCase() + him.slice(1)} own bowl and a litter box should be inside.</p>${l.length < 2 ? `<p class="empty">You need a second room for this.</p><div class="act"><button class="b" data-a="open:rooms">See the rooms</button><button class="b g" data-a="shut">Cancel</button></div>` : `<div class="aps">${rows.map(([r, b, t, o]) => `<button class="ci" data-a="apartgo:${c.id}:${r.id}"><span class="gr"><h3>${r.n}${r === here ? ' <span class="sz mut">(is here now)</span>' : ''}</h3><span class="aptg"><span class="${b ? 'ok' : 'no'}">${ic(b ? 'okc' : 'x', 's')} Bowl</span><span class="${t ? 'ok' : 'no'}">${ic(t ? 'okc' : 'x', 's')} Litter box</span><span class="${o ? 'mid' : 'ok'}">${o ? `${o} other ${o === 1 ? 'cat' : 'cats'} inside` : 'Empty'}</span></span></span>${ic('go', 's')}</button>`).join('')}</div><div class="act"><button class="b g" data-a="shut">Cancel</button></div>`}`, 'n');
  };
  A.apartgo = (id, rid) => {
    const c = G.cat(+id), r = G.R[rid], e = c && G.canGrab(c); if (!c || !r) return; if (e) { G.toast(e, 'bad'); return; }
    const p = G.eatApart(c, r); if (!p) { G.toast(`The ${low(r.n)} is too full. Clear a little space first.`, 'bad'); return; } A.shut(); UI.close(); W.focus = c.id; X.fly(p); G.emit('sound', 'latch'); const b = S().items.find(i => G.I[i.id].use === 'eat' && H.roomAt(i.x, i.z) === r), t = S().items.some(i => G.I[i.id].use === 'litter' && H.roomAt(i.x, i.z) === r);
    if (b) setTimeout(() => A.bowl(b.uid), 900); else G.toast(`${c.name} needs a bowl in the ${low(r.n)}${t ? '' : ' and a litter box'}. You find them in the shop.`, 'info', c.id); if (b && !t) G.toast(`There is no litter box in the ${low(r.n)} yet.`, 'info');
  };
  X.fly = p => W.goto(p.x, p.z + .4, 6.5);
  A.together = id => { const c = G.cat(+id); if (!c) return; G.eatTogether(c); G.emit('sound', 'creak'); G.toast(`The door is open. ${c.name} joins the others again.`, 'good', c.id); UI.render(); };
  G.on('ideal', c => { const s = S(); G.toast(`${c.name} is back in perfect shape!${c.apart ? ' Time to join the others again.' : ''}`, 'good', c.id); G.emit('sound', 'wishok'); G.emit('hearts', c); s.stats.ideal = (s.stats.ideal || 0) + 1; });

  /* ---------- treat tins: which one the treat tool drops ---------- */
  const strip = document.createElement('div'); strip.id = 'tins'; strip.hidden = true; document.body.append(strip); let was = '';
  X.tins = () => {
    const s = S(), on = W.tool === 'treat' && !document.body.classList.contains('open') && !W.build, l = G.TREATS.filter(t => t.lvl <= s.lvl); const h = !on || l.length < 2 ? '' : l.map(t => `<button data-a="tin:${t.id}" class="${(s.tk || 'treat') === t.id ? 'on' : ''} ${s.bag[t.id] ? '' : 'no'}" style="--c:${t.col}" aria-label="${t.n}, ${s.bag[t.id] || 0} left" title="${t.n}">${ic(t.ic)}<em>${s.bag[t.id] || 0}</em></button>`).join('');
    if (h === was) return; was = h; strip.hidden = !h; strip.innerHTML = h;
  };
  { const h0 = UI.hud; UI.hud = (...a) => { const r = h0(...a); X.tins(); return r; }; const c0 = W.setTool; if (c0) W.setTool = (...a) => { const r = c0(...a); X.tins(); return r; }; }
  A.tin = id => { const s = S(), t = G.SUP[id]; s.tk = id; if (!s.bag[id]) G.noTreat(id); else G.toast(`${t.n}: ${low(t.short)}`, 'info'); UI.hud(); X.tins(); };
}
