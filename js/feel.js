/* Small answers to what the player does: a new room is celebrated, a grey button says why, a full house says so early, kittens show how they grow, and every later level brings a present. */
{
  const UI = G.ui, W = G.world, A = UI.A, H = G.house, Y = W.play, S = () => G.S(), { pic, ipic, esc, cst, small, queue } = UI.h, ic = G.ic, snd = k => G.emit('sound', k), pick = a => a[Math.random() * a.length | 0], calm = matchMedia('(prefers-reduced-motion:reduce)'), pl = (n, w, m) => `${n} ${n === 1 ? w : m || w + 's'}`;
  const names = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

  /* ---------- a grey button can be tapped and says what is missing ---------- */
  UI.why = b => {
    const s = S(), num = e => +(e.textContent.replace(/[^\d]/g, '') || 0), c = b.querySelector('.cst,.pr'), t = (b.dataset.why || b.title || '').trim(), txt = b.textContent.trim(), a = b.dataset.a || '', [act, id] = a.split(':'), pr = act === 'openroom' && !G.roomErr(G.R[id]) ? G.R[id].price : act === 'up' && s.lvl >= G.stageLvl(id, s.rooms[id].lvl) ? G.upCost(id) : 0; let w = '';
    if (pr > s.coins) w = `You need ${G.money(pr - s.coins)} more coins.`; else
    if (/^(guest|fitmore|buyfit)/.test(a)) { const n = num(b) - s.lf.paws; if (n > 0) w = `You need ${pl(n, 'more paw print', 'more paw prints')}. Wishes and adventures bring them.`; }
    else if (/^\d+$/.test(txt) && b.querySelector('.ic') && !c) w = `Unlocks at level ${txt}.`;
    else if (c && num(c) > s.coins) w = `You need ${G.money(num(c) - s.coins)} more coins.`;
    else if (t) w = /[.!?]$/.test(t) ? t : t + '.';
    else if (/evel \d/.test(txt)) w = /[.!?]$/.test(txt) ? txt : txt + '.';
    snd('no'); b.animate && !calm.matches && b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220 }); G.toast(w || 'That does not work right now.', 'info');
  };

  /* ---------- more cats than space ---------- */
  const over = UI.over = () => Math.max(0, G.used() - G.cap());
  { const o = Y.alerts; Y.alerts = () => { const l = o(), n = over(); if (n && S().tut > 5) l.push({ c: 'o', i: 'cat', t: n === 1 ? 'One cat more than you have space for' : `${n} cats more than you have space for`, a: 'crowded' }); return l; }; }
  UI.crowdNote = () => { const n = over(); return n ? `<p class="sz crn">${ic('cat', 's')} ${n === 1 ? 'One cat too many for the space you have.' : `${n} cats too many for the space you have.`} ${S().day - (S().ovT ?? S().day) > 2 ? 'It feels crowded, so everybody is a little less happy.' : 'Nobody minds for two days.'}</p>` : ''; };
  /* before a date: a litter that will not fit is no secret */
  UI.roomNote = () => { const s = S(), n = G.used() + s.cats.filter(c => c.preg).length * 4 + 4, k = G.cap(); return n > k ? `<div class="box pwy no">${ic('cat')}<span><b>${G.used()} of ${k} places are taken.</b><small>${s.cats.some(c => c.preg) ? 'With the kittens on the way it gets crowded.' : 'With a litter it can get crowded.'} The first two days nobody minds.</small></span></div>` : ''; };
  A.crowded = () => { const n = over(), nx = G.ROOMS.find(r => !S().rooms[r.id] && !r.out && r.caps[0] && !G.roomErr(r)), up = G.ROOMS.some(r => S().rooms[r.id] && !r.out && r.caps[4] && S().rooms[r.id].lvl < 5 && S().lvl >= G.ROOM_UP_LVL[S().rooms[r.id].lvl]); if (!n) return UI.open('cats'); UI.modal(`<div class="big" style="background:#ee8a1d">${ic('cat', 'l').replace('class="ic l"', 'style="width:58px;height:58px" class="ic"')}</div><h2>A full house</h2><p>${n === 1 ? 'You have one cat more than you have space for.' : `You have ${n} cats more than you have space for.`} For two days nobody minds. After that it feels crowded, and everybody is a little less happy.</p><div class="act"><button class="b" data-a="open1home">Find homes</button>${nx || up ? `<button class="b y" data-a="open1room">${nx ? 'Open a room' : 'Make a room bigger'}</button>` : ''}<button class="b g" data-a="shut">Later</button></div>`, 'n'); };
  A.open1home = () => { UI.shut(); UI.open('market', 'sell', 1); }; A.open1room = () => { UI.shut(); UI.open('rooms', null, 1); };

  /* ---------- little goals: something else, please ---------- */
  A.goalswap = id => { if (!G.swapGoal(id)) return G.toast(G.swapsLeft() ? 'This goal is done already. Claim it!' : 'Three goals changed today. Tomorrow you can swap again.', 'info'); snd('tap'); UI.render(); UI.hud(); };

  /* ---------- a whole litter for sale with one tap ---------- */
  const litter = () => S().cats.filter(c => !c.sale && !c.fav && !c.resv && G.age(c) < G.BREED_AGE && !G.canSell(c) && G.stars(c) < 5 && !(G.B[c.breed] && G.B[c.breed].mix && !S().cats.some(k => k.breed === c.breed && G.age(k) >= G.BREED_AGE)) && !S().orders.some(o => G.fits(c, o))); let took = [];
  UI.litterBtn = () => { const l = litter(), t = took.map(G.cat).filter(c => c && c.sale); return (l.length > 1 ? `<div class="box row sb"><span class="gr"><h3>${l.length} kittens are ready</h3><span class="sz mut">Everyone gets a fair price. Favourites, five-star kittens, the first of a new breed and cats that fit an order stay out.</span></span><button class="b y sm" data-a="listall">List all ${l.length}</button></div>` : '') + (t.length ? `<button class="lnk" data-a="unlistall">Take these ${t.length} down again</button>` : ''); };
  A.listall = () => { const l = litter(); if (!l.length) return; let sum = 0; for (const c of l) { const p = Math.round(G.value(c) * 1.05); if (G.list(c, p, 1)) sum += p; } took = l.filter(c => c.sale).map(c => c.id); snd('coin'); G.toast(`${took.length} kittens are listed, together for about ${G.money(sum)} coins. Buyers will come by.`, 'good'); UI.render(); };
  A.unlistall = () => { let n = 0; for (const id of took) { const c = G.cat(id); if (c && c.sale) { G.unlist(c); n++; } } took = []; if (n) G.toast(`${pl(n, 'kitten')} back home. Nobody was sold.`, 'info'); UI.render(); };

  /* ---------- a new room: walls grow, hammers, sparks, and the nearest cats come to sniff ---------- */
  G.on('roomopen', ({ d }) => {
    if (G.manual || !UI.live) return; UI.roomT = performance.now(); const c = d.out ? { x: .6, z: 7.6 } : H.center(d); UI.close(); W.goto(c.x, c.z + .6, small() ? 19 : 17); W.raise(d.id);
    [90, 330, 570].forEach(t => setTimeout(() => { snd('hammer'); W.burst('puff', c.x + (Math.random() - .5) * 6, .1, c.z + (Math.random() - .5) * 6, 5, { s: .3, g: 0 }); }, t)); setTimeout(() => { snd('built'); for (const x of [-2.6, 2.6]) W.burst('spark', c.x + x, .8, c.z - (d.out ? 0 : 1.6), calm.matches ? 8 : 26, { g: .9 }); }, 900);
    const v = d.v ? d.v[0] : ''; UI.banner({ i: d.ic || 'room', k: 'gold', t: `${d.n} is open`, s: d.perk.replace('{}', v.toLocaleString(G.loc)), d: 6.5 });
    setTimeout(() => { const l = S().cats.filter(k => !k.away && !k.pen && !G.isAsleep(k) && G.age(k) > 4).map(k => [k, G.agents.get(k.id)]).filter(x => x[1]).sort((p, q) => Math.hypot(p[1].x - c.x, p[1].z - c.z) - Math.hypot(q[1].x - c.x, q[1].z - c.z)); let n = 0; for (const [k] of l) { if (n > 2) break; const an = n * 2.1; if (!G.callCat(k, c.x + Math.cos(an) * 1.3, c.z + Math.sin(an) * 1.3)) n++; } }, 1100);
  });

  /* ---------- growing up ---------- */
  const STEP = ['First steps!', 'Eats alone now', 'Ready for a new home', 'Grown up'], wait = [[], [], [], []]; let gT = 0;
  const rise = (c, t) => { const a = G.agents.get(c.id); if (!a || a.hide || UI.busy || Y.scene || document.hidden) return; const p = W.screen(a.x, (a.y || 0) + .75, a.z); if (!(p[0] > 60 && p[0] < innerWidth - 60 && p[1] > 90 && p[1] < innerHeight - 120)) return; const e = document.createElement('div'); e.className = 'grw'; e.textContent = t; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; document.body.append(e); const m = e.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-22px) scale(1.06)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-34px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-52px) scale(1)', opacity: 0 }], { duration: 2300, easing: 'ease-out' }); m.onfinish = m.oncancel = () => e.remove(); };
  G.on('grew', ({ c, i }) => {
    if (!UI.live) return; const k = i - 1; G.log(c, ['Took the first steps', 'Ate alone for the first time', 'Old enough for a new home', 'All grown up'][k]); const a = G.agents.get(c.id); if (a && !a.hide) { W.burst('heart', a.x, (a.y || 0) + .45, a.z, 5, { g: .1, s: .14 }); if (Math.hypot(W.cam.x - a.x, W.cam.z - a.z) < 9) G.audio.say(c, k < 3 ? 'mew' : 'trill', .45); } rise(c, STEP[k]); wait[k].push(c);
    clearTimeout(gT); gT = setTimeout(() => { const f = wait[0].map(x => x.name), h = wait[2].filter(x => !x.fav).map(x => x.name); for (const w of wait) w.length = 0; if (f.length) G.toast(f.length === 1 ? `${f[0]} takes the very first steps.` : `${names(f)} take their very first steps.`, 'love'); if (h.length) G.toast(h.length === 1 ? `${h[0]} is old enough for a new home.` : `${names(h)} are old enough for a new home.`, 'info', 'ready'); }, 2600);
  });

  /* a young lion and its mane: a word when something new can be seen */
  G.on('maned', ({ c, n }) => {
    if (!UI.live || c.away) return; G.log(c, ['The first fluff of a mane', 'A crest and a beard', 'The mane has become a ring', 'The mane is complete'][n - 1]); const a = G.agents.get(c.id); if (a && !a.hide) W.burst('heart', a.x, (a.y || 0) + .5, a.z, 5, { g: .1, s: .14 }); rise(c, ['First fluff!', 'A crest and a beard!', 'A whole ring!', 'A full mane!'][n - 1]);
    if (n > 3) UI.banner({ c, k: 'gold', t: `${c.name} has a full mane`, s: `${G.mane.cm(c)} cm long. It will get darker for a while yet.`, snd: 'friend', d: 6 }); else G.toast([`${c.name} is getting a mane: the first fluff between the ears.`, `${c.name} has a crest and a beard now.`, `${c.name}: the mane has grown together into a ring.`][n - 1], 'love', c.id);
  });

  /* ---------- a present for every level from 18 on: one of three ---------- */
  const FROM = 18, swatch = (t, w) => `<span class="lvs" style="background:repeating-linear-gradient(${t === 'wall' ? 90 : 0}deg,${w.c[0]} 0 13px,${w.c[1]} 13px 19px)"></span>`;
  const options = () => {
    const s = S(), f = s.lf, out = [], any = (l, n) => l.length ? l.sort((a, b) => a[1] - b[1]).slice(0, n)[Math.random() * Math.min(n, l.length) | 0][0] : null;
    const L = any([...Object.entries(G.WALLS).filter(([k, w]) => w.cost && !G.hasLook('wall', k)).map(([k, w]) => ['wall:' + k, w.cost]), ...Object.entries(G.FLOORS).filter(([k, w]) => w.cost && !G.hasLook('floor', k)).map(([k, w]) => ['floor:' + k, w.cost])], 4), F = f && any(G.FITS.filter(x => x.cost && !f.fits[x.id] && !((x.lvl || 1) > s.lvl) && (!x.sea || f.sea[x.sea])).map(x => ['fit:' + x.id, x.cost]), 6), own = id => s.items.some(i => i.id === id) || s.store.some(i => i.id === id), I = any(G.ITEMS.filter(i => ['decor', 'toy', 'rest'].includes(i.cat) && i.cost > 90 && i.cost < 2600 && !i.hid && i.lvl <= s.lvl && !own(i.id)).map(i => ['item:' + i.id, -i.cost]), 7);
    for (const x of [L, F, I]) if (x) out.push(x); for (const x of ['paws:15', 'dust:1', 'parts:5']) if (out.length < 3) out.push(x); return out;
  };
  const what = o => { const [k, id] = o.split(':'); return k === 'wall' ? [swatch(k, G.WALLS[id]), G.WALLS[id].n, 'Wallpaper'] : k === 'floor' ? [swatch(k, G.FLOORS[id]), G.FLOORS[id].n, 'Floor'] : k === 'fit' ? [pic(UI.fsamp(id)), G.FIT[id].n, 'For a cat'] : k === 'item' ? [`<span class="av">${ipic(id)}</span>`, G.I[id].n, 'Furniture'] : k === 'paws' ? [ic('paw', 'l'), `${id} paw prints`, 'For the attic'] : k === 'dust' ? [ic('star', 'l'), 'Star dust', 'For the next litter'] : [ic('part', 'l'), `${id} parts`, 'For the workshop']; };
  const grant = o => { const [k, id] = o.split(':'), s = S(); if (k === 'wall' || k === 'floor') G.ownLook(k, id); else if (k === 'fit') { s.lf.fits[id] = (+s.lf.fits[id] || 0) + 1; G.emit('fit'); } else if (k === 'item') G.stow(id); else if (k === 'paws') G.paws(+id); else if (k === 'dust') { s.bag.dust = (s.bag.dust || 0) + 1; G.emit('bag'); } else G.addParts(+id, 'level'); };
  UI.lvMake = lvl => { const s = S(); if (lvl < FROM || !s.lf) return; s.lvp = s.lvp || []; if (!s.lvp.some(p => p.l === lvl)) s.lvp.push({ l: lvl, o: options() }); if (s.lvp.length > 6) s.lvp.shift(); G.paws(5); if (lvl % 5 === 0) { s.bag.dust = (s.bag.dust || 0) + 1; } };
  UI.lvRow = lvl => { const p = (S().lvp || []).find(p => p.l === lvl); return p ? `<div id="lvp9"><h3 style="margin-top:15px">Choose your present</h3><div class="lvp">${p.o.map((o, i) => { const [h, n, d] = what(o); return `<button data-a="lvpick:${lvl}:${i}" style="animation-delay:${.25 + i * .12}s">${h}<b>${esc(n)}</b><small>${d}</small></button>`; }).join('')}</div><p class="sz mut" style="margin-top:7px">And 5 paw prints${lvl % 5 === 0 ? ' and star dust' : ''} on top.</p></div>` : ''; };
  A.lvpick = (l, i) => { const s = S(), k = (s.lvp || []).findIndex(p => p.l === +l); if (k < 0) return; const o = s.lvp[k].o[+i]; if (!o) return; s.lvp.splice(k, 1); grant(o); snd('gift'); const [h, n] = what(o), e = document.getElementById('lvp9'), t = o.split(':')[0]; if (e) e.innerHTML = `<div class="lvp one"><button disabled>${h}<b>${esc(n)}</b><small>${{ wall: 'You find it under Rooms.', floor: 'You find it under Rooms.', fit: 'It hangs in the attic now.', item: 'It waits in the storage.' }[t] || 'Yours!'}</small></button></div>`; const b = document.querySelector('#modal .act .b'); if (b) b.focus({ preventScroll: true }); UI.hud(); };
  UI.lvWait = () => (S().lvp || [])[0]; A.lvopen = () => { const p = UI.lvWait(); if (p) UI.modal(`<div class="big">${p.l}</div><h2>Your present for level ${p.l}</h2>${UI.lvRow(p.l)}<div class="act"><button class="b g" data-a="shut">Later</button></div>`, 'n'); };
}
