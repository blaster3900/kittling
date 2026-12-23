/* Rebuilding Bero Lane with your own hands: glowing spots to tap, one clear step at a time. */
{
  const UI = G.ui, A = UI.A, P = UI.P, W = G.world, Z = W.town, { $, esc, bar } = UI.h, ic = G.ic, S = () => G.S(), F = () => G.lf(), snd = k => G.emit('sound', k), rnd = (a, b) => a + Math.random() * (b - a), clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- the jobs. cam: x, z, distance, turn, tilt. p: spots. k: taps per spot. g: the building grows with every spot ---------- */
  const nails = 'Tap every nail until it is in.';
  const JOB = {
    sign: { t: 'Put up the sign', s: [{ h: nails, i: 'hammer', k: 3, fx: 'nail', g: 1, cam: [2.5, 9.6, 6.6, .1, .34], p: [[1.4, 2.2, 10.3], [2.5, 2.4, 10.3], [3.6, 2.2, 10.3]] }] },
    beds: { t: 'Plant the flower beds', s: [
      { h: 'Left of the path. Choose your flowers, then tap a hole.', i: 'seed', fx: 'plant', cam: [-.15, 11, 4.6, 0, .72], p: [[-.98, 0, 10.95], [-.15, 0, 10.95], [.68, 0, 10.95]] },
      { h: 'Now the bed on the right.', i: 'seed', fx: 'plant', cam: [6.55, 11, 4.6, 0, .72], p: [[5.72, 0, 10.95], [6.55, 0, 10.95], [7.38, 0, 10.95]] },
      { h: 'They are thirsty. Water them.', i: 'can', k: 2, fx: 'water', cam: [6.55, 11, 5, 0, .62], p: [[6.55, .1, 11.2]], b: 1 },
      { h: 'And the left bed too.', i: 'can', k: 2, fx: 'water', cam: [-.15, 11, 5, 0, .62], p: [[-.15, .1, 11.2]], b: 0 }] },
    pond: { t: 'Clean out the pond', s: [{ h: 'Fish out the old leaves.', i: 'leaf', fx: 'splash', g: 1, cam: [-15.3, 7.6, 7.5, 0, .7], p: [[-16.8, 0, 7.5], [-15.5, 0, 6.6], [-14.3, 0, 7.3], [-15, 0, 8.4], [-16.2, 0, 8.5]] }] },
    lamps: { t: 'Light the lanterns', s: [{ h: 'Light every lantern on this side.', i: 'lamp9', fx: 'light', cam: [-9.4, 9.6, 8, 0, .34], p: [[-12.4, 1.9, 10.1], [-9.5, 1.9, 10.1], [-6.4, 1.9, 10.1]] }, { h: 'And over here.', i: 'lamp9', fx: 'light', cam: [7, 9.6, 7, 0, .34], p: [[5.4, 1.9, 10.1], [8.6, 1.9, 10.1]] }] },
    tree: { t: 'Build the treehouse', s: [{ h: 'Nail down the planks.', i: 'hammer', k: 2, fx: 'nail', g: 1, up: 2, cam: [16, -3, 10.5, .4, .3], p: [[14.9, 2.4, -1.5], [16, 2.4, -1.3], [17.1, 2.4, -1.6], [15.3, 3.7, -1.8], [16.8, 3.7, -1.8]] }] },
    band: { t: 'Repair the bandstand', s: [{ h: 'Fix the railings and the roof.', i: 'hammer', k: 2, fx: 'nail', g: 1, up: 1.1, cam: [-9.6, 6.75, 7.5, -.15, .34], p: [[-10.6, .5, 7.9], [-9.6, .3, 8.2], [-8.6, .5, 7.9], [-10.3, 1.8, 7.7], [-8.9, 1.8, 7.7]] }] },
    cherry: { t: 'Wake the cherry tree', s: [{ h: 'Water the roots all around.', i: 'can', fx: 'water', g: 1, up: 1.8, cam: [15, 5.4, 10, .25, .36], p: [[13.5, 0, 6], [15, 0, 6.9], [16.5, 0, 6]] }] },
    dome: { t: 'Clean the observatory', s: [{ h: 'Wipe the dust away.', i: 'wipe9', k: 2, fx: 'wipe', up: 1.8, cam: [8, -19, 13, .1, .27], p: [[6.9, 3.2, -17.6], [8, 4, -18], [9.1, 3.2, -17.6], [7.3, 1.8, -17.3], [8.8, 1.8, -17.3]] }] },
  };

  let J = null; const el = document.createElement('div'); el.id = 'job'; el.hidden = true; document.body.append(el);
  const total = () => JOB[J.id].s.reduce((n, s) => n + s.p.length, 0), stage = () => JOB[J.id].s[J.s];
  const flower = (k, px = 38) => { const f = Z.KINDS[k], pt = f.s ? [[20, 9], [16, 14], [24, 14], [17, 20], [23, 20], [20, 25]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="4.200" fill="${i % 2 ? f.b : f.a}"/>`).join('') : [0, 1, 2, 3, 4].map(i => { const a = i * 1.257 - 1.57; return `<circle cx="${20 + Math.cos(a) * 6.5}" cy="${16 + Math.sin(a) * 6.5}" r="5.200" fill="${i % 2 ? f.b : f.a}" stroke="${f.a}" stroke-width="1"/>`; }).join('') + `<circle cx="20" cy="16" r="3.800" fill="${f.m || '#f7d56a'}"/>`; return `<svg width="${px}" height="${px}" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 20v18M20 33c-4-1-7-3-8-7 5 0 7 2 8 5M20 35c4-1 7-3 8-7-5 0-7 2-8 5" fill="none" stroke="#4f9a45" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/>${pt}</svg>`; };
  const draw = () => {
    const D = JOB[J.id], s = stage(), T = total(); el.innerHTML = `<div class="jc" role="status"><h3>${D.t}</h3><p>${s.h}</p><div class="jd" aria-label="${J.n} of ${T}">${Array.from({ length: T }, (_, i) => `<i class="${i < J.n ? 'on' : ''}"></i>`).join('')}</div></div>${s.p.map((p, i) => `<button class="jm ${J.d[i] >= (s.k || 1) ? 'dn' : ''}" data-i="${i}" aria-label="Spot ${i + 1}" ${J.d[i] >= (s.k || 1) ? 'disabled' : ''}>${ic(J.d[i] >= (s.k || 1) ? 'okc' : s.i)}${(s.k || 1) > 1 && J.d[i] < s.k ? `<small>${s.k - J.d[i]}</small>` : ''}</button>`).join('')}${s.fx === 'plant' ? `<div class="js" role="radiogroup" aria-label="Flowers">${Z.KINDS.map((f, i) => `<button role="radio" aria-checked="${J.kind === i}" class="${J.kind === i ? 'on' : ''}" data-f="${i}">${flower(i)}<b>${f.n}</b></button>`).join('')}</div>` : ''}<button class="jx" data-x="1">${J.re ? 'Leave them as they are' : 'Let the neighbours finish it'}</button>`; J.m = [...el.querySelectorAll('.jm')]; spots();
  };
  /* the spots follow the picture, and always stay where a finger can reach them */
  const spots = () => {
    const s = stage(), low = innerHeight < 480, sep = low ? 92 : 78, top = low ? 46 : 158, bot = innerHeight - (low ? 80 : s.fx === 'plant' ? 178 : 96), g = s.g ? .35 + .65 * J.n / total() : 1, q = s.p.map(p => W.screen(p[0], p[1] * g, p[2])), fit = v => { v[0] = clamp(v[0], 42, innerWidth - 42); v[1] = clamp(v[1], top, bot); };
    q.forEach(fit); for (let n = 0; n < 12; n++) { for (let a = 0; a < q.length; a++) for (let b = a + 1; b < q.length; b++) { const dx = q[b][0] - q[a][0] || .1, dy = q[b][1] - q[a][1], d = Math.hypot(dx, dy) || 1, k = (sep - d) / 2; if (k > 0) { q[a][0] -= dx / d * k; q[a][1] -= dy / d * k; q[b][0] += dx / d * k; q[b][1] += dy / d * k; } } q.forEach(fit); }
    J.m.forEach((b, i) => { b.style.transform = `translate(${q[i][0].toFixed(1)}px,${q[i][1].toFixed(1)}px)`; });
  };
  const cam = () => { const s = stage(), [x, z, d, az, e] = s.cam, fit = clamp(1 + (.8 - innerWidth / innerHeight) * 1.55, 1, 1.46); W.setFocus(0); W.free = 1; W.tourY = s.up || .3; Object.assign(W.to, { x, z: z + (s.fx === 'plant' ? .25 : 0), d: d * fit, az, el: e }); };

  /* ---------- running a job ---------- */
  Z.job = (id, done, re) => {
    if (!JOB[id]) return Z.build(id, done); const f = F(); Z.jobId = id; if (!Z.back0) Z.back0 = { ...W.to }; J = { id, s: 0, n: 0, d: JOB[id].s[0].p.map(() => 0), kind: 0, done, re, old: f.beds && [...f.beds], t: 0, end: 0 };
    if (id === 'beds') { if (!re) f.beds = null; Z.bedJob(true); } else if (stage().g) Z.raise(id, .14); else Z.raise(id, 1);
    UI.close(); UI.pop(null); UI.busy = true; document.body.classList.add('job'); el.hidden = false; cam(); draw(); snd('unlock');
  };
  const leave = quiet => { const j = J; J = null; el.hidden = true; el.innerHTML = ''; document.body.classList.remove('job'); UI.busy = false; W.free = 0; if (Z.back0) { Object.assign(W.to, Z.back0); Z.back0 = null; } Z.jobId = ''; if (j.id === 'beds') Z.bedJob(false); if (!quiet && j.done) j.done(); if (!UI.busy && UI.q.length) UI.q.shift()(); };
  const finish = () => { if (!J || J.end) return; J.end = 1; J.t = 0; el.querySelectorAll('.jm,.js,.jx').forEach(e => e.remove()); J.m = []; const p = el.querySelector('.jc p'); if (p) p.textContent = 'Beautiful!'; if (J.id === 'beds') { const f = F(); f.beds = f.beds || [0, 1, 2, 3, 4, 0]; for (let i = 0; i < 6; i++) f.beds[i] = f.beds[i] ?? i % 5; } Z.finish(J.id); const j = J; setTimeout(() => { if (J === j) leave(); }, 7000); };
  const FX = {
    nail: p => { snd('hammer'); W.burst('puff', p[0], p[1], p[2], 5, { s: .16, g: 0, vy: .3 }); }, light: p => { snd('wishok'); W.burst('spark', p[0], p[1], p[2], 16, { s: .2 }); }, wipe: p => { snd('wipe'); W.burst('puff', p[0], p[1], p[2], 6, { s: .22, g: 0, vy: .2 }); },
    splash: p => { snd('splash'); W.burst('bubble', p[0], .1, p[2], 12, { s: .14 }); W.burst('puff', p[0], .2, p[2], 4, { s: .2, g: .5 }); }, water: (p, i, last) => { snd('water'); W.burst('bubble', p[0], .5, p[2], 14, { s: .1, g: 1.4, vy: .4 }); if (J.id === 'beds') Z.bedGrow(stage().b, last ? 1 : .6); }, plant: (p, i) => { snd('dig'); setTimeout(() => snd('plop'), 160); W.burst('puff', p[0], .05, p[2], 6, { s: .15, g: .3, vy: .35 }); const q = J.s * 3 + i, f = F(); f.beds = f.beds || []; f.beds[q] = J.kind; Z.bedPlant(q, J.kind); },
  };
  const tap = i => {
    const s = stage(), k = s.k || 1; if (J.end || J.d[i] >= k) return; J.d[i]++; const last = J.d[i] >= k; FX[s.fx](s.p[i], i, last); if (last) { J.n++; if (s.g) Z.raise(J.id, .14 + .86 * J.n / total()); if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { } }
    if (J.d.every(v => v >= k)) { if (J.s < JOB[J.id].s.length - 1) { J.s++; J.d = stage().p.map(() => 0); draw(); el.classList.add('wait'); setTimeout(() => { if (J) { cam(); el.classList.remove('wait'); } }, 650); } else { draw(); setTimeout(() => J && finish(), 500); } } else draw();
  };
  el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b || !J) return; if (b.dataset.i) tap(+b.dataset.i); else if (b.dataset.f) { J.kind = +b.dataset.f; snd('tap'); draw(); } else if (b.dataset.x) { if (J.re) { F().beds = J.old; Z.jobId = ''; leave(1); Z.sync(); } else finish(); } });
  Z.jobTap = tap; Z.jobState = () => J && { id: J.id, s: J.s, n: J.n, d: [...J.d], left: total() - J.n };
  Z.jobStep = dt => { if (!J) return; if (J.end) { J.t += dt; if (J.id === 'beds' && J.t > 1.9 && !J.pan) { J.pan = 1; const tall = innerWidth < innerHeight; Object.assign(W.to, tall ? { x: 6.55 } : { x: 3.2, d: 9 }); } if (J.t > (J.id === 'beds' ? 4.4 : 3.4)) leave(); return; } spots(); };

  /* ---------- the way there: every step says where it happens and takes you there ---------- */
  const GO = { born: ['Breed: a female, a male and a quiet corner', 'open:breed'], sold: ['Market, Offers: put a grown kitten up for sale', 'open:market:sell'], lvl: ['Stars from care, sales and litters', 'lvinfo'], wish: ['Today: three new wishes every day', 'open:today'], trip: ['Pack a rucksack for a grown cat', 'open:travel'], wgift: ['This week: fill the bar', 'open:week'], orders: ['Market, Orders: a cat that fits the request', 'open:market:orders'], cards: ['Cats bring them home from adventures', 'open:travel'], friend: ['Stroke, feed and play with one favourite', 'open:cats'], mom: ['Wait for a sweet scene, then use the camera', 'open:album'], wins: ['Shows: train and brush first', 'open:shows'], dex: ['New faces at the market and in your litters', 'open:market:buy'], nb3: ['Neighbours who take a cat become friends', 'open:nb'], stars: ['Shows and photos', 'open:shows'], gen: ['Keep a kitten and let it have kittens', 'open:breed'], souv: ['Cats bring finds home from adventures', 'open:travel'], mythic: ['Star dust helps when pairing', 'open:breed'], city: ['The big shows', 'open:shows'] };
  UI.steps = c => { const s = S(), go = (n, ok, t, sub, p, a, lab = 'Go') => `<li class="${ok ? 'ok' : ''} ${p === null ? 'lk' : ''}"><b class="sn">${ok ? ic('okc', 's') : n}</b><span class="gr"><span class="lstt">${t}</span>${ok ? '' : `<small>${sub}</small>`}${ok || p === null ? '' : bar(100 * p)}</span>${!ok && a ? `<button class="b sm ${lab === 'Go' ? 't' : ''}" data-a="${a}">${lab}</button>` : ''}</li>`, K = G.STORY[c.i].task, rich = s.coins >= c.cost, n = c.T.length;
    return `<ol class="lstp">${c.T.map((x, i) => { const g = GO[K[i][1]] || ['', '']; return go(i + 1, x.ok, `${x.t}${x.ok || x.n < 2 ? '' : ` <span class="mut">${G.money(x.p)} of ${G.money(x.n)}</span>`}`, g[0], x.p / x.n, g[1]); }).join('')}${go(n + 1, rich, `Save ${G.money(c.cost)} coins${rich ? '' : ` <span class="mut">${G.money(s.coins)} so far</span>`}`, 'Sell kittens, fill orders, play a game', Math.min(1, s.coins / c.cost), 'open:market:sell')}${go(n + 2, 0, JOB[c.b] ? JOB[c.b].t : c.bn, c.ok && rich ? 'Everything is ready!' : 'Opens when the steps above are done', c.ok && rich ? 1 : null, c.ok && rich ? 'buildlane' : '', 'Start')}</ol>`; };
  A.buildlane = () => { const c0 = G.chapter(); if (!c0) return; Z.jobId = c0.b; UI.busy = true; const c = G.buildStory(); if (!c) { Z.jobId = ''; UI.busy = false; return; } Z.job(c.b, () => UI.builtlane(c)); };
  A.replant = () => { Z.job('beds', () => { snd('win'); G.toast('The new flowers love it here.', 'good'); }, 1); };
  /* tell the player once when everything for the chapter is ready */
  const al0 = W.play.alerts; W.play.alerts = () => { const l = al0(), c = G.isOpen && G.isOpen('story') && F().st.on && G.chapter(); if (c && c.ok && S().coins >= c.cost && !J) l.push({ c: 'b', i: 'hat', t: JOB[c.b].t + '!', a: 'open:story' }); return l; };
}
