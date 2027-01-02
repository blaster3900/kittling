/* Small answers to what the player does: a new room is celebrated, a grey button says why, a full house says so early, kittens show how they grow, and every later level brings a present. */
{
  const UI = G.ui, W = G.world, A = UI.A, H = G.house, Y = W.play, S = () => G.S(), { pic, ipic, esc, cst, small, queue } = UI.h, ic = G.ic, snd = k => G.emit('sound', k), pick = a => a[Math.random() * a.length | 0], calm = matchMedia('(prefers-reduced-motion:reduce)'), pl = (n, w, m) => `${n} ${n === 1 ? w : m || w + 's'}`;
  const names = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l.at(-1);

  /* ---------- a grey button can be tapped and says what is missing ---------- */
  UI.why = b => {
    const s = S(), num = e => +(e.textContent.replace(/[^\d]/g, '') || 0), c = b.querySelector('.cst,.pr'), t = (b.dataset.why || b.title || '').trim(), txt = b.textContent.trim(), a = b.dataset.a || '', [act, id] = a.split(':'), pr = act === 'openroom' && !G.roomErr(G.R[id]) ? G.R[id].price : act === 'up' && s.lvl >= G.stageLvl(id, s.rooms[id].lvl) ? G.upCost(id) : 0; let w = '';
    if (pr > s.coins) w = `Dir fehlen noch ${G.money(pr - s.coins)} Münzen.`; else
    if (/^(guest|fitmore|buyfit)/.test(a)) { const n = num(b) - s.lf.paws; if (n > 0) w = `Du brauchst ${pl(n, 'more paw print', 'more paw prints')}. Wünsche und Abenteuer bringen welche.`; }
    else if (/^\d+$/.test(txt) && b.querySelector('.ic') && !c) w = `Wird ab Level ${txt} freigeschaltet.`;
    else if (c && num(c) > s.coins) w = `Dir fehlen noch ${G.money(num(c) - s.coins)} Münzen.`;
    else if (t) w = /[.!?]$/.test(t) ? t : t + '.';
    else if (/evel \d/.test(txt)) w = /[.!?]$/.test(txt) ? txt : txt + '.';
    snd('no'); b.animate && !calm.matches && b.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-4px)' }, { transform: 'translateX(4px)' }, { transform: 'translateX(0)' }], { duration: 220 }); G.toast(w || 'Das geht gerade nicht.', 'info');
  };

  /* ---------- more cats than space ---------- */
  const over = UI.over = () => Math.max(0, G.used() - G.cap());
  { const o = Y.alerts; Y.alerts = () => { const l = o(), n = over(); if (n && S().tut > 5) l.push({ c: 'o', i: 'cat', t: n === 1 ? 'Eine Katze mehr, als Platz ist' : `${n} Katzen mehr, als Platz ist`, a: 'crowded' }); return l; }; }
  UI.crowdNote = () => { const n = over(); return n ? `<p class="sz crn">${ic('cat', 's')} ${n === 1 ? 'Eine Katze zu viel für den Platz, den du hast.' : `${n} Katzen zu viel für den Platz, den du hast.`} ${S().day - (S().ovT ?? S().day) > 2 ? 'Es ist eng, und alle sind etwas weniger glücklich.' : 'Zwei Tage lang stört das niemanden.'}</p>` : ''; };
  /* before a date: a litter that will not fit is no secret */
  UI.roomNote = () => { const s = S(), n = G.used() + s.cats.filter(c => c.preg).length * 4 + 4, k = G.cap(); return n > k ? `<div class="box pwy no">${ic('cat')}<span><b>${G.used()} von ${k} Plätzen sind belegt.</b><small>${s.cats.some(c => c.preg) ? 'Mit den Kätzchen, die unterwegs sind, wird es eng.' : 'Mit einem Wurf kann es eng werden.'} Die ersten zwei Tage stört das niemanden.</small></span></div>` : ''; };
  A.crowded = () => { const n = over(), nx = G.ROOMS.find(r => !S().rooms[r.id] && !r.out && r.caps[0] && !G.roomErr(r)), up = G.ROOMS.some(r => S().rooms[r.id] && !r.out && r.caps[4] && S().rooms[r.id].lvl < 5 && S().lvl >= G.ROOM_UP_LVL[S().rooms[r.id].lvl]); if (!n) return UI.open('cats'); UI.modal(`<div class="big" style="background:#ee8a1d">${ic('cat', 'l').replace('class="ic l"', 'style="width:58px;height:58px" class="ic"')}</div><h2>Volles Haus</h2><p>${n === 1 ? 'Du hast eine Katze mehr, als Platz ist.' : `Du hast ${n} Katzen mehr, als Platz ist.`} Zwei Tage lang stört das niemanden. Danach wird es eng, und alle sind etwas weniger glücklich.</p><div class="act"><button class="b" data-a="open1home">Zuhause finden</button>${nx || up ? `<button class="b y" data-a="open1room">${nx ? 'Zimmer öffnen' : 'Zimmer ausbauen'}</button>` : ''}<button class="b g" data-a="shut">Später</button></div>`, 'n'); };
  A.open1home = () => { UI.shut(); UI.open('market', 'sell', 1); }; A.open1room = () => { UI.shut(); UI.open('rooms', null, 1); };

  /* ---------- little goals: something else, please ---------- */
  A.goalswap = id => { if (!G.swapGoal(id)) return G.toast(G.swapsLeft() ? 'Dieses Ziel ist schon geschafft. Hol dir die Belohnung!' : 'Heute sind schon drei Ziele getauscht. Morgen geht es wieder.', 'info'); snd('tap'); UI.render(); UI.hud(); };

  /* ---------- a whole litter for sale with one tap ---------- */
  const litter = () => S().cats.filter(c => !c.sale && !c.fav && !c.resv && G.age(c) < G.BREED_AGE && !G.canSell(c) && G.stars(c) < 5 && !(G.B[c.breed] && G.B[c.breed].mix && !S().cats.some(k => k.breed === c.breed && G.age(k) >= G.BREED_AGE)) && !S().orders.some(o => G.fits(c, o))); let took = [];
  UI.litterBtn = () => { const l = litter(), t = took.map(G.cat).filter(c => c && c.sale); return (l.length > 1 ? `<div class="box row sb"><span class="gr"><h3>${l.length} Kätzchen sind so weit</h3><span class="sz mut">Alle bekommen einen fairen Preis. Lieblinge, Fünf-Sterne-Kätzchen, das erste einer neuen Rasse und Katzen für einen Auftrag bleiben hier.</span></span><button class="b y sm" data-a="listall">Alle ${l.length} anbieten</button></div>` : '') + (t.length ? `<button class="lnk" data-a="unlistall">Diese ${t.length} wieder zurücknehmen</button>` : ''); };
  A.listall = () => { const l = litter(); if (!l.length) return; let sum = 0; for (const c of l) { const p = Math.round(G.value(c) * 1.05); if (G.list(c, p, 1)) sum += p; } took = l.filter(c => c.sale).map(c => c.id); snd('coin'); G.toast(`${took.length} Kätzchen stehen zum Verkauf, zusammen für etwa ${G.money(sum)} Münzen. Bald kommen Käufer vorbei.`, 'good'); UI.render(); };
  A.unlistall = () => { let n = 0; for (const id of took) { const c = G.cat(id); if (c && c.sale) { G.unlist(c); n++; } } took = []; if (n) G.toast(`${pl(n, 'kitten')} wieder zu Hause. Niemand wurde verkauft.`, 'info'); UI.render(); };

  /* ---------- a new room: walls grow, hammers, sparks, and the nearest cats come to sniff ---------- */
  G.on('roomopen', ({ d }) => {
    if (G.manual || !UI.live) return; UI.roomT = performance.now(); const c = d.out ? { x: .6, z: 7.6 } : H.center(d); UI.close(); W.goto(c.x, c.z + .6, small() ? 19 : 17); W.raise(d.id);
    [90, 330, 570].forEach(t => setTimeout(() => { snd('hammer'); W.burst('puff', c.x + (Math.random() - .5) * 6, .1, c.z + (Math.random() - .5) * 6, 5, { s: .3, g: 0 }); }, t)); setTimeout(() => { snd('built'); for (const x of [-2.6, 2.6]) W.burst('spark', c.x + x, .8, c.z - (d.out ? 0 : 1.6), calm.matches ? 8 : 26, { g: .9 }); }, 900);
    const v = d.v ? d.v[0] : ''; UI.banner({ i: d.ic || 'room', k: 'gold', t: `Offen: ${d.n}`, s: d.perk.replace('{}', v.toLocaleString(G.loc)), d: 6.5 });
    setTimeout(() => { const l = S().cats.filter(k => !k.away && !k.pen && !G.isAsleep(k) && G.age(k) > 4).map(k => [k, G.agents.get(k.id)]).filter(x => x[1]).sort((p, q) => Math.hypot(p[1].x - c.x, p[1].z - c.z) - Math.hypot(q[1].x - c.x, q[1].z - c.z)); let n = 0; for (const [k] of l) { if (n > 2) break; const an = n * 2.1; if (!G.callCat(k, c.x + Math.cos(an) * 1.3, c.z + Math.sin(an) * 1.3)) n++; } }, 1100);
  });

  /* ---------- growing up ---------- */
  const STEP = ['Erste Schritte!', 'Frisst jetzt allein', 'Bereit für ein neues Zuhause', 'Erwachsen'], wait = [[], [], [], []]; let gT = 0;
  const rise = (c, t) => { const a = G.agents.get(c.id); if (!a || a.hide || UI.busy || Y.scene || document.hidden) return; const p = W.screen(a.x, (a.y || 0) + .75, a.z); if (!(p[0] > 60 && p[0] < innerWidth - 60 && p[1] > 90 && p[1] < innerHeight - 120)) return; const e = document.createElement('div'); e.className = 'grw'; e.textContent = t; e.style.left = p[0] + 'px'; e.style.top = p[1] + 'px'; document.body.append(e); const m = e.animate(calm.matches ? [{ opacity: 0 }, { opacity: 1, offset: .2 }, { opacity: 1, offset: .8 }, { opacity: 0 }] : [{ transform: 'translate(-50%,0) scale(.6)', opacity: 0 }, { transform: 'translate(-50%,-22px) scale(1.06)', opacity: 1, offset: .2 }, { transform: 'translate(-50%,-34px) scale(1)', opacity: 1, offset: .75 }, { transform: 'translate(-50%,-52px) scale(1)', opacity: 0 }], { duration: 2300, easing: 'ease-out' }); m.onfinish = m.oncancel = () => e.remove(); };
  G.on('grew', ({ c, i }) => {
    if (!UI.live) return; const k = i - 1; G.log(c, ['Hat die ersten Schritte gemacht', 'Hat zum ersten Mal allein gefressen', 'Alt genug für ein neues Zuhause', 'Ganz erwachsen'][k]); const a = G.agents.get(c.id); if (a && !a.hide) { W.burst('heart', a.x, (a.y || 0) + .45, a.z, 5, { g: .1, s: .14 }); if (Math.hypot(W.cam.x - a.x, W.cam.z - a.z) < 9) G.audio.say(c, k < 3 ? 'mew' : 'trill', .45); } rise(c, STEP[k]); wait[k].push(c);
    clearTimeout(gT); gT = setTimeout(() => { const f = wait[0].map(x => x.name), h = wait[2].filter(x => !x.fav).map(x => x.name); for (const w of wait) w.length = 0; if (f.length) G.toast(f.length === 1 ? `${f[0]} macht die allerersten Schritte.` : `${names(f)} machen ihre allerersten Schritte.`, 'love'); if (h.length) G.toast(h.length === 1 ? `${h[0]} ist alt genug für ein neues Zuhause.` : `${names(h)} sind alt genug für ein neues Zuhause.`, 'info', 'ready'); }, 2600);
  });

  /* a young lion and its mane: a word when something new can be seen */
  G.on('maned', ({ c, n }) => {
    if (!UI.live || c.away) return; G.log(c, ['Der erste Flaum einer Mähne', 'Ein Kamm und ein Bart', 'Die Mähne ist ein Kranz geworden', 'Die Mähne ist vollständig'][n - 1]); const a = G.agents.get(c.id); if (a && !a.hide) W.burst('heart', a.x, (a.y || 0) + .5, a.z, 5, { g: .1, s: .14 }); rise(c, ['Erster Flaum!', 'Ein Kamm und ein Bart!', 'Ein ganzer Kranz!', 'Eine volle Mähne!'][n - 1]);
    if (n > 3) UI.banner({ c, k: 'gold', t: `${c.name} hat eine volle Mähne`, s: `${G.mane.cm(c)} cm lang. Sie wird noch eine Weile dunkler.`, snd: 'friend', d: 6 }); else G.toast([`${c.name} bekommt eine Mähne: der erste Flaum zwischen den Ohren.`, `${c.name} hat jetzt einen Kamm und einen Bart.`, `${c.name}: Die Mähne ist zu einem Kranz zusammengewachsen.`][n - 1], 'love', c.id);
  });

  /* ---------- a present for every level from 18 on: one of three ---------- */
  const FROM = 18, swatch = (t, w) => `<span class="lvs" style="background:repeating-linear-gradient(${t === 'wall' ? 90 : 0}deg,${w.c[0]} 0 13px,${w.c[1]} 13px 19px)"></span>`;
  const options = () => {
    const s = S(), f = s.lf, out = [], any = (l, n) => l.length ? l.sort((a, b) => a[1] - b[1]).slice(0, n)[Math.random() * Math.min(n, l.length) | 0][0] : null;
    const L = any([...Object.entries(G.WALLS).filter(([k, w]) => w.cost && !G.hasLook('wall', k)).map(([k, w]) => ['wall:' + k, w.cost]), ...Object.entries(G.FLOORS).filter(([k, w]) => w.cost && !G.hasLook('floor', k)).map(([k, w]) => ['floor:' + k, w.cost])], 4), F = f && any(G.FITS.filter(x => x.cost && !f.fits[x.id] && !((x.lvl || 1) > s.lvl) && (!x.sea || f.sea[x.sea])).map(x => ['fit:' + x.id, x.cost]), 6), own = id => s.items.some(i => i.id === id) || s.store.some(i => i.id === id), I = any(G.ITEMS.filter(i => ['decor', 'toy', 'rest'].includes(i.cat) && i.cost > 90 && i.cost < 2600 && !i.hid && i.lvl <= s.lvl && !own(i.id)).map(i => ['item:' + i.id, -i.cost]), 7);
    for (const x of [L, F, I]) if (x) out.push(x); for (const x of ['paws:15', 'dust:1', 'parts:5']) if (out.length < 3) out.push(x); return out;
  };
  const what = o => { const [k, id] = o.split(':'); return k === 'wall' ? [swatch(k, G.WALLS[id]), G.WALLS[id].n, 'Tapete'] : k === 'floor' ? [swatch(k, G.FLOORS[id]), G.FLOORS[id].n, 'Boden'] : k === 'fit' ? [pic(UI.fsamp(id)), G.FIT[id].n, 'Für eine Katze'] : k === 'item' ? [`<span class="av">${ipic(id)}</span>`, G.I[id].n, 'Möbel'] : k === 'paws' ? [ic('paw', 'l'), `${id} Pfötchen`, 'Für den Dachboden'] : k === 'dust' ? [ic('star', 'l'), 'Sternenpulver', 'Für den nächsten Wurf'] : [ic('part', 'l'), `${id} Teile`, 'Für die Werkstatt']; };
  const grant = o => { const [k, id] = o.split(':'), s = S(); if (k === 'wall' || k === 'floor') G.ownLook(k, id); else if (k === 'fit') { s.lf.fits[id] = (+s.lf.fits[id] || 0) + 1; G.emit('fit'); } else if (k === 'item') G.stow(id); else if (k === 'paws') G.paws(+id); else if (k === 'dust') { s.bag.dust = (s.bag.dust || 0) + 1; G.emit('bag'); } else G.addParts(+id, 'level'); };
  UI.lvMake = lvl => { const s = S(); if (lvl < FROM || !s.lf) return; s.lvp = s.lvp || []; if (!s.lvp.some(p => p.l === lvl)) s.lvp.push({ l: lvl, o: options() }); if (s.lvp.length > 6) s.lvp.shift(); G.paws(5); if (lvl % 5 === 0) { s.bag.dust = (s.bag.dust || 0) + 1; } };
  UI.lvRow = lvl => { const p = (S().lvp || []).find(p => p.l === lvl); return p ? `<div id="lvp9"><h3 style="margin-top:15px">Such dir ein Geschenk aus</h3><div class="lvp">${p.o.map((o, i) => { const [h, n, d] = what(o); return `<button data-a="lvpick:${lvl}:${i}" style="animation-delay:${.25 + i * .12}s">${h}<b>${esc(n)}</b><small>${d}</small></button>`; }).join('')}</div><p class="sz mut" style="margin-top:7px">Dazu gibt es 5 Pfötchen${lvl % 5 === 0 ? ' und Sternenpulver' : ''}.</p></div>` : ''; };
  A.lvpick = (l, i) => { const s = S(), k = (s.lvp || []).findIndex(p => p.l === +l); if (k < 0) return; const o = s.lvp[k].o[+i]; if (!o) return; s.lvp.splice(k, 1); grant(o); snd('gift'); const [h, n] = what(o), e = document.getElementById('lvp9'), t = o.split(':')[0]; if (e) e.innerHTML = `<div class="lvp one"><button disabled>${h}<b>${esc(n)}</b><small>${{ wall: 'Du findest es unter Zimmer.', floor: 'Du findest es unter Zimmer.', fit: 'Es hängt jetzt auf dem Dachboden.', item: 'Es wartet im Lager.' }[t] || 'Gehört dir!'}</small></button></div>`; const b = document.querySelector('#modal .act .b'); if (b) b.focus({ preventScroll: true }); UI.hud(); };
  UI.lvWait = () => (S().lvp || [])[0]; A.lvopen = () => { const p = UI.lvWait(); if (p) UI.modal(`<div class="big">${p.l}</div><h2>Dein Geschenk für Level ${p.l}</h2>${UI.lvRow(p.l)}<div class="act"><button class="b g" data-a="shut">Später</button></div>`, 'n'); };
}
