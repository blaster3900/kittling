/* The arcade: one small engine that all side games share. Pictures are photographed from the 3D models, so every game looks like the house. */
{
  const T = THREE, K = G.kit, W = G.world, UI = G.ui, S = () => G.S(), { clamp, rnd, pick } = G.util, ic = G.ic, PI = Math.PI, snd = k => G.emit('sound', k), $ = id => document.getElementById(id), esc = UI.h.esc, lerp = (a, b, t) => a + (b - a) * t;
  /* about one new game per level, so there is always the next one to look forward to. Who had a game before keeps it. */
  const LV = { wool: 2, pairs: 3, run: 3, jars: 4, tower: 5, cups: 6, bath: 6, attic: 7, fish: 8, card: 8, band: 9, mice: 9, paths: 10, match: 11, herbs: 12, cafe: 13, toss: 14, chart: 15 };
  const A = G.arcade = { L: [], I: {}, reg(o) { o.was = o.lvl; o.lvl = LV[o.id] || o.lvl; A.L.push(o); A.I[o.id] = o; } };
  const quiet = matchMedia('(prefers-reduced-motion:reduce)');

  /* ---------- progress: levels, stars, rewards ---------- */
  const dayNo = () => { const t = Date.now(); return Math.floor((t - new Date(t).getTimezoneOffset() * 6e4 - 4 * 36e5) / 864e5); };
  A.RANK = [[3, 'Regular'], [10, 'Skilled'], [22, 'Expert'], [40, 'Master'], [65, 'Legend']];
  const st = A.st = id => { const a = G.ar(); return a.g[id] || (a.g[id] = { n: 0, b: 0, s: 0, lv: 1, e: .3, r: 0 }); };
  A.reach = g => S().lvl >= g.lvl || (S().gl0 || 0) >= g.was; A.lock = g => { const s = S(); if (!A.reach(g)) return `Level ${g.lvl}`; if (g.room && !s.rooms[g.room]) return `Needs ${{ yard: 'the garden', cafe: 'the café', spa: 'the spa', play: 'the play room' }[g.room]}`; if (g.cats && s.cats.filter(c => !c.away).length < g.cats) return `Needs ${g.cats} cats`; return ''; };
  A.open = () => A.L.filter(g => !A.lock(g));
  /* three games of the day: always one the player knows least, never the same three twice in a row */
  A.today = () => {
    const a = G.ar(), d = dayNo(), o = A.open(); if (a.day !== d) { const old = a.feat || []; a.day = d; a.n = 0; a.fd = {}; a.chest = 0; a.feat = []; a.old = old; }
    const want = Math.min(3, o.length); if (a.feat.length < want) { let s = d * 7919 % 2147483647; const R = () => (s = (s * 16807 + 11) % 2147483647) / 2147483647, l = o.filter(g => !a.feat.includes(g.id)).map(g => [st(g.id).n * .22 + (a.old && a.old.includes(g.id) ? 3 : 0) + R() * 4, g.id]).sort((x, y) => x[0] - y[0]); while (a.feat.length < want && l.length) a.feat.push(l.shift()[1]); }
    a.feat = a.feat.filter(id => A.I[id]); return a.feat;
  };
  const FULL = 6;
  /* everything a finished round changes, without any picture: also used by the tests */
  A.finish = (id, r) => {
    const g = A.I[id], a = G.ar(), s = S(), q = st(id); A.today(); const best = !g.lv && r.score > q.b, L = s.lvl, full = a.n < FULL, k = (full ? 1 : .35) * [.35, .75, 1, 1.35][r.stars], coins = Math.max(3, Math.round((16 + 7 * L + L * L * .16) * k * (g.pay || 1))), out = { id, stars: r.stars, score: r.score, best, coins, parts: 0, full, note: [], rank0: q.r };
    q.n++; q.s += r.stars; a.n++; a.tot++; if (best) q.b = r.score; if (g.lv && r.stars > 0) { q.lv++; if (r.stars === 3) q.p3 = (q.p3 || 0) + 1; }
    q.e = clamp(q.e + (r.stars === 0 ? .3 : r.stars === 1 ? .14 : r.stars === 3 ? -.16 : 0));
    G.earn(coins, 'Games'); G.addXp(G.gameXp(r.stars, full), 'Games');
    if (a.feat.includes(id)) { const had = a.fd[id] || 0; if (r.stars >= 1 && had < 1) { out.parts++; out.note.push('Game of the day'); } if (r.stars >= 3 && had < 3) { out.parts++; out.note.push('Three stars today'); } a.fd[id] = Math.max(had, r.stars); if (!a.chest && a.feat.length > 2 && a.feat.every(f => a.fd[f] >= 1)) { a.chest = 1; out.parts++; s.bag.treat = (s.bag.treat || 0) + 5; out.note.push('All three games of today'); out.chest = 1; } }
    while (q.r < A.RANK.length && q.s >= A.RANK[q.r][0]) { q.r++; out.parts += 2; out.rank = A.RANK[q.r - 1][1]; }
    if (out.parts) G.addParts(out.parts, 'game'); const c = r.cat && G.cat(r.cat); if (c) { out.fun0 = c.n.fun; c.n.fun = Math.min(100, c.n.fun + 12 + 7 * r.stars); c.n.love = Math.min(100, c.n.love + 4); out.cat = c; }
    s.stats.games = (s.stats.games || 0) + 1; if (r.stars === 3) s.stats.game3 = (s.stats.game3 || 0) + 1; G.ev('game', id); G.ev('game:' + id, 1); if (r.stars) G.ev('gstar', r.stars); G.emit('gamedone', { id, r, out }); return out;
  };

  /* ---------- pictures from the 3D models ---------- */
  let MS, MC; const PIC = A.PIC = new Map();
  const booth = () => {
    if (MS) return; MS = new T.Scene(); const h = new T.HemisphereLight('#ffffff', '#c9a88f', 1.9), d = new T.DirectionalLight('#fff4e2', 2.5), r = new T.DirectionalLight('#dcecff', .8); d.position.set(-2.5, 5, 4.5); r.position.set(4, 2.5, -4); MS.add(h, d, r); W.like9(MS, d);
    MS.environment = W.env9(() => { const rs = new T.Scene(); rs.background = new T.Color('#b9b2bd'); for (const [x, y, z, s, c] of [[0, 6, 2, 5, '#ffffff'], [-6, 2, 3, 3.4, '#fff3e0'], [6, 1, 2, 2.6, '#d9e6ff'], [0, -5, 0, 7, '#a98a78']]) { const m = new T.Mesh(new T.BoxGeometry(s, s * .5, s), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); rs.add(m); } return rs; }); MS.environmentIntensity = .5; MC = new T.OrthographicCamera(-1, 1, 1, -1, .01, 60);
  };
  const V = new T.Vector3();
  /* o: az, el (camera), pad, roll. The object fills the square exactly. Returns a canvas with .fx,.fy = share of the square that is filled */
  A.snap = (obj, px = 160, o = {}) => {
    booth(); const g = new T.Group(); g.add(obj); if (o.roll) obj.rotation.z += o.roll; MS.add(g); g.updateMatrixWorld(true); const az = o.az ?? .5, el = o.el ?? .35; MC.position.set(Math.sin(az) * Math.cos(el) * 20, Math.sin(el) * 20, Math.cos(az) * Math.cos(el) * 20); MC.up.set(0, 1, 0); if (el > 1.5) MC.up.set(0, 0, -1); MC.lookAt(0, 0, 0); MC.updateMatrixWorld(true); const inv = MC.matrixWorldInverse.copy(MC.matrixWorld).invert(); let x0 = 9e9, x1 = -9e9, y0 = 9e9, y1 = -9e9;
    g.traverse(q => { if (!q.isMesh || !q.visible || !q.geometry.attributes.position) return; const p = q.geometry.attributes.position, sk = q.isSkinnedMesh, st = Math.max(1, Math.floor(p.count / 700)); for (let i = 0; i < p.count; i += st) { V.fromBufferAttribute(p, i); if (sk) q.applyBoneTransform(i, V); V.applyMatrix4(q.matrixWorld).applyMatrix4(inv); if (V.x < x0) x0 = V.x; if (V.x > x1) x1 = V.x; if (V.y < y0) y0 = V.y; if (V.y > y1) y1 = V.y; } });
    const pad = 1 + (o.pad ?? .06), w = (x1 - x0) * pad, h = (y1 - y0) * pad, m = Math.max(w, h) / 2, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2; Object.assign(MC, { left: cx - m, right: cx + m, top: cy + m, bottom: cy - m }); MC.updateProjectionMatrix(); const c = W.stamp(MS, MC, px * 1.6 | 0, px, 1.02); MS.remove(g); c.fx = w / m / 2; c.fy = h / m / 2; return c;
  };
  A.pic = (k, f, px, o) => { let c = PIC.get(k); if (!c) { const m = f(); c = A.snap(m, px, o); m.traverse(W.drop9); /* the model was only built for the picture */ PIC.set(k, c); } return c; };
  /* a drawing program is thrown away with the last thing that used it, and building it again takes longer than the picture: the first cat of each kind of coat stays */
  const stay9 = {}, drop9 = m => { const k = !m.matF ? 'skin' : m.L.bald ? 'both' : 'fur'; if (stay9[k]) m.dispose(); else stay9[k] = m; };
  /* a picture of a real cat, any pose */
  A.catPic = (c, pose = 'sit', px = 420, o = {}) => { const k = `cat|${c.id}|${pose}|${Math.round(G.grow(c) * 20)}|${px}|${o.az || 0}`; let p = PIC.get(k); if (p) return p; const m = new G.CatModel(G.look(c), { shells: o.shells || 14 }); m.build(o.g ?? Math.max(.14, G.grow(c)), clamp(c.w || 1, .85, 1.3), 0, 1); m.blink = 99; for (let i = 0; i < 30; i++) m.update(.05, { pose, v: 0, snap: i < 2, look: o.look, dil: .55 }); if (o.lid != null) { m.cur.lid = o.lid; m.setLid && m.setLid(o.lid); } p = A.snap(m.o, px, { az: o.az ?? .35, el: o.el ?? .16, pad: .04 }); drop9(m); PIC.set(k, p); return p; };
  /* the pictures of the last games stay for the next round, as many as fit into about ten megabytes */
  A.free = () => { if (A.cur && A.cur()) return; let n = 0; for (const [k, c] of [...PIC].reverse()) if ((n += (c.width || 0) * (c.height || 0) * 4) > 1e7) { PIC.delete(k); if (c.getContext) c.width = c.height = 0; } };
  const wait = ms => new Promise(r => setTimeout(r, ms));

  /* ---------- drawing helpers ---------- */
  const D = A.D = {
    rr(x, a, b, w, h, r) { x.beginPath(); x.roundRect(a, b, w, h, r); }, circ(x, a, b, r) { x.beginPath(); x.arc(a, b, r, 0, 7); },
    txt(x, s, a, b, size = 20, col = '#fff', o = {}) { x.font = `${o.w || 700} ${size}px Fredoka, sans-serif`; x.textAlign = o.al || 'center'; x.textBaseline = 'middle'; if (o.st) { x.lineJoin = 'round'; x.strokeStyle = o.st; x.lineWidth = o.lw || size * .26; x.strokeText(s, a, b); } x.fillStyle = col; x.fillText(s, a, b); },
    shadow(x, a, b, w, h, al = .2) { x.save(); x.translate(a, b); x.scale(w, h); const g = x.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(50,25,50,${al})`); g.addColorStop(.6, `rgba(50,25,50,${al * .55})`); g.addColorStop(1, 'rgba(50,25,50,0)'); x.fillStyle = g; x.fillRect(-1, -1, 2, 2); x.restore(); },
    shade: (c, k) => { const n = parseInt(c.slice(1), 16), f = v => clamp(Math.round(k < 0 ? v * (1 + k) : v + (255 - v) * k), 0, 255); return `rgb(${f(n >> 16)},${f(n >> 8 & 255)},${f(n & 255)})`; },
    paw(x, a, b, s, c) { x.fillStyle = c; x.beginPath(); x.ellipse(a, b + 3 * s, 7 * s, 5.8 * s, 0, 0, 7); x.fill(); for (const [p, q] of [[-7.5, -4], [-2.7, -8.5], [2.7, -8.5], [7.5, -4]]) { x.beginPath(); x.ellipse(a + p * s, b + q * s, 2.7 * s, 3.5 * s, p * .04, 0, 7); x.fill(); } },
    star(x, a, b, r, c, rot = 0) { x.fillStyle = c; x.beginPath(); for (let i = 0; i < 10; i++) { const q = i * PI / 5 - PI / 2 + rot, k = i % 2 ? r * .5 : r; x.lineTo(a + Math.cos(q) * k, b + Math.sin(q) * k); } x.closePath(); x.lineJoin = 'round'; x.lineWidth = r * .28; x.strokeStyle = c; x.stroke(); x.fill(); },
    heart(x, a, b, s, c) { x.fillStyle = c; x.beginPath(); x.moveTo(a, b + 9 * s); x.bezierCurveTo(a - 18 * s, b - 3 * s, a - 9 * s, b - 14 * s, a, b - 5 * s); x.bezierCurveTo(a + 9 * s, b - 14 * s, a + 18 * s, b - 3 * s, a, b + 9 * s); x.fill(); },
    /* soft wallpaper with a floor: the same room feeling in every quiet game */
    room(x, w, h, o) { const g = x.createLinearGradient(0, 0, 0, h); g.addColorStop(0, o.a); g.addColorStop(1, o.b); x.fillStyle = g; x.fillRect(0, 0, w, h); x.globalAlpha = o.pa ?? .1; const s = Math.max(1, Math.min(w, h) / 420), q = 78 * s; for (let j = 0, y = 0; y < h + q; j++, y += q * .8) for (let i = 0, a = (j % 2) * q / 2; a < w + q; i++, a += q) { x.save(); x.translate(a, y); x.rotate(((i * 7 + j * 13) % 5 - 2) * .16); if (o.k === 'star') D.star(x, 0, 0, 6 * s, '#fff'); else if (o.k === 'heart') D.heart(x, 0, 0, .8 * s, '#fff'); else if (o.k === 'dot') { x.fillStyle = '#fff'; D.circ(x, 0, 0, 5 * s); x.fill(); } else D.paw(x, 0, 0, .95 * s, '#fff'); x.restore(); } x.globalAlpha = 1; const v = x.createRadialGradient(w / 2, h * .42, Math.min(w, h) * .2, w / 2, h / 2, Math.hypot(w, h) * .58); v.addColorStop(0, 'rgba(255,255,255,.2)'); v.addColorStop(.5, 'rgba(255,255,255,0)'); v.addColorStop(1, 'rgba(40,16,50,.26)'); x.fillStyle = v; x.fillRect(0, 0, w, h); },
    /* a wooden or padded tray to put a board on */
    tray(x, a, b, w, h, r, c, d = 8) { D.shadow(x, a + w / 2, b + h + d, w * .62, 26, .34); x.fillStyle = D.shade(c, -.28); D.rr(x, a, b + d, w, h, r); x.fill(); x.fillStyle = c; D.rr(x, a, b, w, h, r); x.fill(); x.fillStyle = 'rgba(255,255,255,.2)'; D.rr(x, a + 3, b + 3, w - 6, 5, 4); x.fill(); x.fillStyle = 'rgba(50,20,50,.16)'; D.rr(x, a + 8, b + 9, w - 16, h - 17, Math.max(4, r - 6)); x.fill(); },
  };
  const E = A.E = { out: t => 1 - (1 - t) ** 3, in: t => t * t * t, io: t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2, back: t => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; }, lin: t => t, bounce: t => { const n = 7.5625, d = 2.75; return t < 1 / d ? n * t * t : t < 2 / d ? n * (t -= 1.5 / d) * t + .75 : t < 2.5 / d ? n * (t -= 2.25 / d) * t + .9375 : n * (t -= 2.625 / d) * t + .984375; } };

  /* ---------- the stage ---------- */
  const SCALE = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24];
  let X = null; A.cur = () => X;
  const helper = () => { const l = S().cats.filter(c => !c.away && !c.ill && !c.pen && G.age(c) > 3); return l.sort((a, b) => a.n.fun - b.n.fun)[0] || S().cats[0]; };
  function scene(id, done) {
    const g = A.I[id], q = st(id), el = document.createElement('div'); if ($('arc')) $('arc').remove(); el.id = 'arc'; el.className = (g.three ? 'g3 ' : '') + 'g-' + id; const cat = g.cat9 ? g.cat9() || helper() : helper();
    el.innerHTML = `<canvas id="arcv"></canvas><div class="ahud"><button class="xb" id="arx" aria-label="Stop playing">${ic('x')}</button><div class="asc"><div class="acat" id="acat">${cat ? UI.h.pic(cat) : ''}</div><div class="asx"><div class="asl"><span id="asn">0</span><small id="ass"></small></div><div class="asb"><i id="asp"></i>${[1, 2, 3].map(i => `<b data-i="${i}">${ic('star')}</b>`).join('')}</div></div></div><div class="arh" id="arh"></div></div><div id="abtn"></div><div id="acard"></div>`; document.body.append(el);
    const cv = $('arcv'), x = cv.getContext('2d'), C = X = { id, g, q, el, cv, x, cat, t: 0, T: 0, w: g.size[0], h: g.size[1], run: 0, sc: 0, tw: [], pa: [], fl: [], sh: 0, ease: q.e, lv: q.lv, left: null, dead: 0, combo: 0 };
    const fit = () => {
      const w = innerWidth, h = innerHeight; if (g.wide) { const p = w > h * 1.05 && h < 620; [C.w, C.h] = p ? g.wide : g.size; C.isWide = p; } let d = Math.min(2, devicePixelRatio || 1); d = Math.min(d, Math.sqrt(3.4e6 / (w * h))); cv.width = Math.round(w * d); cv.height = Math.round(h * d); cv.style.width = w + 'px'; cv.style.height = h + 'px'; const cs = getComputedStyle(document.documentElement), sat = parseFloat(cs.getPropertyValue('--sat')) || 0, top = (h < 480 ? 50 : 74) + sat, bot = (g.bot || 10) + (h < 480 ? 0 : 8), sd = h < 480 ? 70 : 8, sx = (w - sd * 2) / C.w, sy = (h - top - bot) / C.h; C.S = Math.min(sx, sy, g.max || 2.4); C.X = (w - C.w * C.S) / 2; C.Y = top + Math.max(0, (h - top - bot - C.h * C.S) * (g.al ?? .4)); C.d = d; C.W = w; C.H = h; C.bg = null; C.vx0 = -C.X / C.S; C.vx1 = (w - C.X) / C.S; C.vy0 = -C.Y / C.S; C.vy1 = (h - C.Y) / C.S; C.G && C.G.fit && C.G.fit();
    };
    /* what a game can use */
    Object.assign(C, {
      rnd, pick, clamp, D, snd,
      note: k => G.emit('note', 72 + SCALE[Math.min(k, 10)]),
      img(k, px, py, w, rot = 0, al = 1, sx = 1, sy = 1) { const p = typeof k === 'string' ? PIC.get(k) : k; if (!p) return; const m = w / Math.max(p.fx || 1, .01); x.save(); x.translate(px, py); if (rot) x.rotate(rot); if (sx !== 1 || sy !== 1) x.scale(sx, sy); if (al < 1) x.globalAlpha *= Math.max(0, al); x.drawImage(p, -m / 2, -m / 2, m, m); x.restore(); },
      add(n, a, b, o = {}) { C.sc += n; if (a !== undefined) C.say((n > 0 ? '+' : '') + n, a, b, o.c || '#fff', o.s || 22); hud(); },
      set(n) { C.sc = n; hud(); },
      say(s, a, b, c = '#fff', size = 22, o = {}) { C.fl.push({ s, x: a, y: b, c, z: size, t: 0, l: o.l || .95, st: o.st || '#4a2850' }); if (C.fl.length > 30) C.fl.shift(); },
      burst(a, b, o = {}) { const n = quiet.matches ? Math.min(4, o.n || 10) : o.n || 10; for (let i = 0; i < n; i++) { const an = rnd(0, 6.28), v = rnd(.35, 1) * (o.v || 150); C.pa.push({ x: a + rnd(-1, 1) * (o.w || 4), y: b + rnd(-1, 1) * (o.w || 4), vx: Math.cos(an) * v, vy: Math.sin(an) * v - (o.up || 50), g: o.g ?? 420, t: 0, l: rnd(.5, 1) * (o.l || .8), s: rnd(.6, 1.2) * (o.s || 6), c: Array.isArray(o.c) ? pick(o.c) : o.c || '#ffd35a', k: o.k || 'dot', r: rnd(0, 6), w: rnd(-7, 7) }); } if (C.pa.length > 260) C.pa.splice(0, C.pa.length - 260); },
      confetti(n = 46) { for (let i = 0; i < n; i++) C.pa.push({ x: rnd(C.vx0, C.vx1), y: C.vy0 - rnd(0, 90), vx: rnd(-30, 30), vy: rnd(70, 190), g: 40, t: 0, l: rnd(1.6, 2.8), s: rnd(5, 9), c: pick(['#ff7f6b', '#ffcf56', '#4fb3a9', '#6db0ec', '#f59ab5', '#b79af0']), k: 'pap', r: rnd(0, 6), w: rnd(-8, 8) }); },
      shake(n) { C.sh = quiet.matches ? 0 : Math.max(C.sh, n); }, to(o, k, v, d = .25, e = 'out', dl = 0, cb) { C.tw.push({ o, k, a: null, b: v, t: -dl, d, e: E[e], cb }); }, after(d, cb) { C.tw.push({ t: 0, d, cb }); },
      purr(v = 'hop') { const e = $('acat'); if (!e || !cat) return; e.classList.remove('hop', 'sad'); void e.offsetWidth; e.classList.add(v); if (v === 'hop' && C.T - (C.my || -9) > 7) { C.my = C.T; G.audio.say(cat, pick(['trill', 'hello', 'mew']), .35); } },
      hud(h) { if (C.hh !== h) { C.hh = h; $('arh').innerHTML = h; } }, btn(l) { $('abtn').innerHTML = l.map(b => `<button class="b ${b.c || 'g'}" data-k="${b.k}" ${b.off ? 'disabled' : ''}>${b.i ? ic(b.i, 's') : ''}${b.t ? ` ${b.t}` : ''}${b.n != null ? `<em>${b.n}</em>` : ''}</button>`).join(''); },
      sub(s) { $('ass').textContent = s; }, hint(a, b, o = {}) { C.hn = a == null ? null : { x: a, y: b, x2: o.x2, y2: o.y2, t: 0 }; },
      over(o = {}) { if (C.done) return; C.done = 1; C.run = 0; C.hint(null); const s = o.stars ?? stars(C.sc); C.res = { score: C.sc, stars: s, cat: cat && cat.id, ...o }; const w = { t: 0, d: o.wait ?? .7, cb: () => { C.skip = null; results(o); } }; C.tw.push(w); C.skip = () => { if (w.t > .5) w.t = Math.max(w.t, w.d - .02); }; },
    });
    const th = () => g.th ? g.th.map(v => Math.round(v * (C.isWide && g.wideK || 1))) : null, stars = s => { const l = th(); return l ? l.filter(v => s >= v).length : 0; };
    let hv = 0, hs = 0; const hud = () => { const l = th(); if (g.lv) return; $('asn').textContent = G.money(C.sc); const n = stars(C.sc), p = !l ? 0 : n >= 3 ? 1 : (n + (C.sc - (n ? l[n - 1] : 0)) / (l[n] - (n ? l[n - 1] : 0))) / 3; $('asp').style.width = clamp(p) * 100 + '%'; if (n > hs) { for (let i = hs + 1; i <= n; i++) el.querySelector(`.asb b[data-i="${i}"]`).classList.add('on'); if (C.run) { snd('gift'); C.purr(); } } hs = n; if (C.sc !== hv) { hv = C.sc; $('asn').animate && $('asn').animate([{ transform: 'scale(1.22)' }, { transform: 'scale(1)' }], 180); } };
    C.star = n => { for (let i = 1; i <= 3; i++) el.querySelector(`.asb b[data-i="${i}"]`).classList.toggle('on', i <= n); $('asp').style.width = [0, 33, 66, 100][n] + '%'; };
    C.head = s => { $('asn').textContent = s; };

    /* cards: the welcome, and the result */
    const card = (h, cls = '') => { const c = $('acard'); c.className = 'on ' + cls; c.innerHTML = `<div>${h}</div>`; };
    const nb = G.NB.find(n => n.id === g.who), goals = () => g.th ? `<div class="agl">${th().map((v, i) => `<span>${ic('star').repeat(i + 1)}<b>${G.money(v)}</b></span>`).join('')}</div>` : '';
    /* some games let you choose: a pond, a song, a picture */
    const chips = () => { if (!g.opts) return ''; const l = g.opts(C); if (!l.some(o => o.k === C.opt && !o.lock)) C.opt = (l.find(o => o.k === q.o && !o.lock) || l.find(o => !o.lock && !o.s) || l[0]).k; return `<div class="aop">${l.map(o => `<button data-k="o:${o.k}" class="${o.k === C.opt ? 'on' : ''}" ${o.lock ? 'disabled' : ''}>${o.lock ? ic('lock', 's') : ''}${o.t}${o.lock ? `<small>${o.lock}</small>` : o.s ? `<small class="s9">${ic('star').repeat(o.s)}</small>` : ''}</button>`).join('')}</div>`; };
    const welcome = () => { const f = !q.n; card(`<div class="aho">${UI.face(g.who, 84)}<div><h2>${g.n}</h2><p class="mut">${nb.n}</p></div></div><p class="awh">${f ? g.why : pick(g.back || ['Good to see you again. Same rules, new luck.'])}</p><p class="aru">${ic(g.ri || 'touch', 'l')}<span>${g.rule}</span></p>${goals()}${g.extra ? g.extra(C) : ''}${chips()}${cat ? `<p class="awi">${UI.h.pic(cat)}<span><b>${esc(cat.name)}</b> plays along and will have fun.</span></p>` : ''}<div class="act"><button class="b y" data-k="go" ${C.ready ? '' : 'disabled'}>${ic('pad', 's')} ${C.ready ? 'Play' : 'One moment'}</button><button class="b g" data-k="bye">Not now</button></div>`, 'wel'); };
    const start = () => { if (C.dead || C.run || !$('acard')) return; snd('click'); $('acard').className = ''; $('acard').innerHTML = ''; C.run = 1; C.done = 0; C.G.start && C.G.start(); if (!q.n && C.G.teach) C.G.teach(); };
    const tidy = () => { C.G && C.G.free && C.G.free(); (C.s3 || []).forEach(s => s.free()); C.s3 = []; };
    const fresh = () => { C.stale = 0; C.skip = null; C.sc = 0; C.combo = 0; C.t = 0; C.pa = []; C.fl = []; C.tw = []; C.left = null; C.sh = 0; C.ease = q.e; C.lv = q.lv; hs = 0; C.hh = null; C.res = null; C.done = 0; $('arh').innerHTML = ''; $('ass').textContent = ''; $('abtn').innerHTML = ''; C.hn = null; el.querySelectorAll('.asb b').forEach(b => b.classList.remove('on')); $('asp').style.width = '0'; $('asn').textContent = g.lv ? `Level ${q.lv}` : '0'; tidy(); C.G = g.make(C); C.bg = null; C.G.fit && C.G.fit(); hud(); };
    const results = o => {
      const r = C.res, out = A.finish(id, r); C.out = out; const n = r.stars, h2 = o.title || [!g.lv && g.th && out.score < g.th[0] * .5 ? ['Just warming up', 'That was practice', 'A brave try'] : ['So close', 'Next time for sure', 'Almost there'], ['Nicely done', 'Not bad at all'], ['Great round', 'Very well played'], ['Wonderful!', 'Pure magic!', 'Unbeatable!']][n][out.score % (n === 0 || n === 3 ? 3 : 2) || 0], rk = q.r < A.RANK.length ? A.RANK[q.r] : null, lo = q.r ? A.RANK[q.r - 1][0] : 0, ft = (G.ar().feat || []).includes(id), nx = !g.lv && n < 3 ? th()[n] - r.score : 0;
      snd(n === 3 ? 'win' : n ? 'up' : 'pop'); if (n === 3) C.confetti(80);
      card(`<div class="st3">${[1, 2, 3].map(i => `<span class="${i <= n ? 'on' : ''}" style="animation-delay:${i * .17}s">${ic('star')}</span>`).join('')}</div><h2>${h2}</h2>${g.lv ? `<p class="mut">${o.line || `Level ${C.lv} ${n ? 'solved' : 'can wait'}`}</p>` : `<p class="abig">${G.money(r.score)}<small>${g.unit || 'points'}</small></p><p class="mut">${out.best && q.n > 1 ? `<b class="good">New record!</b>` : q.b && q.n > 1 ? `Best: ${G.money(q.b)}` : ''}${nx > 0 && nx <= th()[n] * .35 ? `${q.b && q.n > 1 ? ' · ' : ''}Only ${G.money(nx)} to the next star` : ''}</p>`}${o.html || ''}
        <div class="arw"><span>${ic('coin')} ${G.money(out.coins)}</span>${out.parts ? `<span class="pt">${ic('part')} ${out.parts}</span>` : ''}${out.chest ? `<span>${ic('fish', 's')} 5</span>` : ''}</div>${out.note.length ? `<p class="sz good"><b>${out.note.join(', ')}</b></p>` : ''}${!out.full && !out.parts ? '<p class="sz mut">Smaller coin rewards from here on today. Tomorrow they are back.</p>' : ''}
        ${out.cat ? `<div class="aca">${UI.h.pic(out.cat)}<span><b>${esc(out.cat.name)}</b> had fun<span class="bar"><i style="width:${out.fun0}%" data-w="${out.cat.n.fun}"></i></span></span></div>` : ''}
        <div class="aca"><span class="ark r${q.r}">${ic('trophy')}</span><span>${out.rank ? `<b class="good">New rank: ${out.rank}</b>` : rk ? `${q.s} of ${rk[0]} stars to <b>${rk[1]}</b>` : '<b>Legend.</b> There is no higher rank.'}<span class="bar gd"><i style="width:${rk ? clamp((q.s - n - lo) / (rk[0] - lo)) * 100 : 100}%" data-w="${rk ? clamp((q.s - lo) / (rk[0] - lo)) * 100 : 100}"></i></span></span></div>${chips()}
        <div class="act"><button class="b y" data-k="again">${ic(g.lv && n ? 'go' : 'reload', 's')} ${g.lv ? n ? 'Next level' : 'Try again' : 'Play again'}</button><button class="b g" data-k="bye">${ft ? 'Done' : 'Back home'}</button></div>`, 'res'); setTimeout(() => el.querySelectorAll('.aca .bar i').forEach(i => { i.style.width = i.dataset.w + '%'; }), 500);
    };
    const leave = () => { if (C.dead) return; C.dead = 1; done(C.out); setTimeout(() => { removeEventListener('resize', fit); removeEventListener('keydown', kd); removeEventListener('keyup', ku); tidy(); el.remove(); C.gone = 1; for (const b of [C.bg, cv]) if (b) b.width = b.height = 0; C.bg = null; if (X === C) X = null; A.free(); }, 420); };
    const act = k => { if (k && k.startsWith('o:')) { C.opt = q.o = k.slice(2); snd('click'); el.querySelectorAll('.aop button').forEach(b => b.classList.toggle('on', b.dataset.k === k)); C.stale = 1; return; } if (k === 'go') { if (C.ready) { if (C.stale) fresh(); start(); } } else if (k === 'bye') leave(); else if (k === 'again') { snd('click'); fresh(); start(); } else if (C.run && C.G.btn) C.G.btn(k); };
    const stop = () => { if ($('acard').className) return leave(); if (C.run && !C.stopping && !g.lv && C.sc >= (g.th ? g.th[0] * .2 : 1)) { C.over({ wait: .1 }); return; } leave(); };
    el.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; if (b.id === 'arx') return stop(); act(b.dataset.k); });
    const P = e => [(e.clientX - C.X) / C.S, (e.clientY - C.Y) / C.S]; let id0 = null;
    cv.addEventListener('pointerdown', e => { e.preventDefault(); if (C.done && C.skip) C.skip(); if (!C.run) return; if (C.G.multi) { C.G.down(...P(e), e.pointerId); return; } if (id0 !== null) return; id0 = e.pointerId; try { cv.setPointerCapture(e.pointerId); } catch (_) { } C.dn = 1; const p = P(e); C.px = p[0]; C.py = p[1]; if (C.hn && !C.G.keep) C.hint(null); C.G.down && C.G.down(...p); });
    cv.addEventListener('pointermove', e => { if (C.G && C.G.multi) return; const p = P(e); if (id0 === null) { if (C.run && e.pointerType === 'mouse' && C.G.hover) C.G.hover(...p); return; } if (e.pointerId !== id0) return; C.px = p[0]; C.py = p[1]; C.run && C.G.move && C.G.move(...p); });
    const up = e => { if (C.G && C.G.multi) { C.run && C.G.up && C.G.up(0, 0, e.pointerId); return; } if (e.pointerId !== id0) return; id0 = null; C.dn = 0; C.run && C.G.up && C.G.up(...P(e)); }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const kd = e => { if (e.key === 'Escape') return stop(); if ($('acard').className) { if (e.key === 'Enter') { const b = el.querySelector('#acard .b.y'); b && b.click(); } return; } if (C.run && C.G.key) { if (C.G.key(e.key === ' ' ? 'space' : e.key.toLowerCase(), e.repeat)) e.preventDefault(); } }, ku = e => { if (C.run && C.G.keyup) C.G.keyup(e.key === ' ' ? 'space' : e.key.toLowerCase()); };
    addEventListener('resize', fit); addEventListener('keydown', kd); addEventListener('keyup', ku);
    fit(); welcome();
    (async () => { await wait(60); try { for (const f of g.pics ? g.pics(C) : []) { f(); await wait(0); if (C.dead) return; } fresh(); for (const s of C.s3 || []) { await W.prep9(s.sc, s.cam); if (C.dead) return; } } catch (e) { console.error(e); } C.ready = 1; const b = el.querySelector('[data-k="go"]'); if (b) { b.disabled = false; b.innerHTML = `${ic('pad', 's')} Play`; } })();

    /* should a game ever stumble, it closes itself and the house is back */
    const step = dt => { if (C.err || C.gone) return; try { step1(dt); } catch (e) { C.err = 1; console.error(e); G.toast('That game needs a short nap. Please try again.', 'info'); leave(); } };
    const step1 = dt => {
      dt = Math.min(dt, .05); C.T += dt; if (C.G && (C.run || C.done)) { C.t += C.run ? dt : 0; for (let i = 0; i < C.tw.length; i++) { const w = C.tw[i]; w.t += dt; if (w.t < 0) continue; const k = clamp(w.t / w.d); if (w.o) { if (w.a === null) w.a = w.o[w.k]; w.o[w.k] = lerp(w.a, w.b, w.e(k)); } if (k >= 1) { C.tw.splice(i--, 1); w.cb && w.cb(); } } if (C.run && C.left !== null) { const b = Math.ceil(C.left); C.left -= dt; const n = Math.ceil(Math.max(0, C.left)); if (n !== b && n <= 5 && n > 0) snd('tap'); C.hud(`<span class="atm ${n <= 10 ? 'lo' : ''}">${ic('clock')} ${n}</span>`); if (C.left <= 0) { C.G.timeup ? C.G.timeup() : C.over(); } } C.G.step && C.G.step(dt); }
      for (let i = C.pa.length - 1; i >= 0; i--) { const p = C.pa[i]; p.t += dt; if (p.t > p.l) { C.pa.splice(i, 1); continue; } p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r += p.w * dt; } for (let i = C.fl.length - 1; i >= 0; i--) { const f = C.fl[i]; f.t += dt; if (f.t > f.l) C.fl.splice(i, 1); } C.sh = Math.max(0, C.sh - dt * 26); if (C.hn) C.hn.t += dt; if (!C.nodraw) draw();
    };
    const whole = b => { try { const y = b.getContext('2d'); return !!y && b.width > 0 && y.getImageData(b.width >> 1, 3, 1, 1).data[3] > 0; } catch (e) { return false; } };
    const draw = () => {
      const w = C.W, h = C.H, d = C.d; x.setTransform(d, 0, 0, d, 0, 0); if (g.three) x.clearRect(0, 0, w, h); else {
        const back = y => { y.save(); g.bg ? g.bg(y, w, h, C) : D.room(y, w, h, g.col || { a: '#8fc7c0', b: '#4f9a97' }); if (C.G && C.G.board) { y.translate(C.X, C.Y); y.scale(C.S, C.S); C.G.board(y); } y.restore(); };
        /* the background is painted once and kept. A device without room for it keeps an empty sheet, and then nothing would ever be wiped: so it is looked at now and then, and if it is empty, the background is painted afresh in every picture */
        if (!C.bg && !C.raw) { const b = C.bg = document.createElement('canvas'); b.width = Math.round(w * d); b.height = Math.round(h * d); const y = b.getContext('2d'); if (y) { y.scale(d, d); back(y); } C.bgT = 0; }
        if (C.bg && C.T >= C.bgT) { C.bgT = C.T + (C.bgT ? 4 : .6); if (!whole(C.bg)) { C.bg.width = C.bg.height = 0; C.bg = null; C.raw = (C.raw || 0) + 1; } }
        if (C.bg) x.drawImage(C.bg, 0, 0, w, h); else { x.fillStyle = g.tint || '#8fc7c0'; x.fillRect(0, 0, w, h); back(x); } }
      const q = C.sh; x.translate(C.X + (q ? rnd(-q, q) : 0), C.Y + (q ? rnd(-q, q) : 0)); x.scale(C.S, C.S); if (C.G && C.G.draw) C.G.draw(x);
      for (const p of C.pa) { const k = 1 - p.t / p.l, s = p.s * (p.k === 'pap' ? 1 : .4 + .6 * k); x.globalAlpha = Math.min(1, k * 2); if (p.k === 'star') D.star(x, p.x, p.y, s, p.c, p.r); else if (p.k === 'heart') D.heart(x, p.x, p.y, s * .11, p.c); else if (p.k === 'pap') { x.save(); x.translate(p.x, p.y); x.rotate(p.r); x.scale(1, Math.cos(p.r * 2)); x.fillStyle = p.c; x.fillRect(-s / 2, -s / 3, s, s * .66); x.restore(); } else if (p.k === 'ring') { x.strokeStyle = p.c; x.lineWidth = 4 * k; D.circ(x, p.x, p.y, p.s * (1 - k) * 6 + 4); x.stroke(); } else { x.fillStyle = p.c; D.circ(x, p.x, p.y, s * .5); x.fill(); } } x.globalAlpha = 1;
      for (const f of C.fl) { const k = f.t / f.l, s = k < .15 ? E.back(k / .15) : 1; x.globalAlpha = Math.min(1, (1 - k) * 2.4); if (!f.w) { x.font = `700 ${f.z}px Fredoka, sans-serif`; f.w = x.measureText(f.s).width / 2 + 12; f.x = f.w * 2 > C.vx1 - C.vx0 ? (C.vx0 + C.vx1) / 2 : Math.max(C.vx0 + f.w, Math.min(C.vx1 - f.w, f.x)); } D.txt(x, f.s, f.x, f.y - k * 34, f.z * s, f.c, { st: f.st }); } x.globalAlpha = 1;
      if (C.hn) { const n = C.hn, u = n.x2 != null ? clamp((n.t % 1.7) / 1.1) : 0, k = E.io(u), a = n.x2 != null ? lerp(n.x, n.x2, k) : n.x, b = n.x2 != null ? lerp(n.y, n.y2, k) : n.y, p = n.x2 != null ? .8 : .7 + .3 * Math.sin(n.t * 6); x.fillStyle = 'rgba(255,255,255,.35)'; D.circ(x, a, b, 24 * p + 6); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 3.5; D.circ(x, a, b, 17 * p); x.stroke(); x.fillStyle = 'rgba(255,255,255,.85)'; D.circ(x, a, b, 9); x.fill(); }
    };
    return { arc: C, flat: !g.three, down() { }, move() { }, up() { }, step, render: R => { if (g.three && C.G && C.G.render && !C.err) C.G.render(R); }, act, leave, draw };
  }
  A.play = id => { const g = A.I[id], l = g && A.lock(g); if (!g) return; if (l) { G.toast(`${g.n}: ${G.low(l)} first.`, 'info'); return; } if (G.rt.held) return; G.ar().seen[id] = 1; UI.shut(); W.play.stage(end => scene(id, end), out => { if (out) G.emit('gameback', out); if (A.back) { A.back = 0; UI.open('play'); } }, 'arc'); };

  /* ---------- the panel ---------- */
  const icons = {}; const tile = id => { const k = 'game:' + id; if (!icons[k]) { icons[k] = ''; W.jobs.push(() => { const g = A.I[id]; try { const c = A.snap(g.tile(), 200, g.shot || {}); icons[k] = c.toDataURL('image/webp', .9); } catch (e) { console.error(e); } W.picDone(k, icons[k]); }); } return `<img data-p="${k}" ${icons[k] ? `src="${icons[k]}"` : 'class="wait"'} alt="">`; };
  A.tile = tile;
  UI.A.game = id => { A.back = UI.p === 'play' ? 1 : 0; A.play(id); };
  A.news = () => Math.min(3, A.open().filter(g => !G.ar().seen[g.id]).length);
  const s3 = n => `<span class="s3">${[1, 2, 3].map(i => `<i class="${i <= n ? 'on' : ''}">${ic('star', 's')}</i>`).join('')}</span>`;
  UI.P.play = () => {
    const s = S(), a = G.ar(), f = A.today(), open = A.open(), t = UI.tab.play || 'games', Q = G.quests; let h = UI.h.head('Play', `<span class="row" style="gap:5px">${UI.part(a.parts)}</span>`); if (Q) h += UI.h.tabs('play', [['games', `Games${UI.h.nw(A.news())}`], ['err', `Errands${Q.news() ? ` <em class="nw">${Q.news()}</em>` : ''}`]], t); if (t === 'err' && Q) return h + Q.panel();
    if (!open.length) h += `<div class="box"><h3>Soon</h3><p class="mut">The neighbours are getting their games ready. The first one opens at level ${Math.min(...A.L.map(g => g.lvl))}.</p></div>`;
    if (f.length) { const n = f.filter(id => (a.fd[id] || 0) > 0).length; h += `<div class="box gday"><div class="row sb"><h3>Games of the day</h3><span class="sz mut">${a.chest ? 'All done, see you tomorrow' : `${n} of ${f.length}`}</span></div><div class="gdr">${f.map(id => { const g = A.I[id], k = a.fd[id] || 0; return `<button data-a="game:${id}" data-k="fd${id}"><span class="gi">${tile(id)}</span><b>${g.n}</b>${s3(k)}<small>${k >= 3 ? `${ic('check', 's')} 2 of 2` : `${ic('part', 's')} ${k >= 1 ? '1 more' : 'up to 2'}`}</small></button>`; }).join('')}</div>${f.length > 2 && !a.chest ? `<p class="sz mut" style="margin-top:7px">One star in all three: 1 extra part and 5 treats.</p>` : ''}</div>`; }
    const L = A.L.slice().sort((x, y) => (A.lock(x) ? 1 : 0) - (A.lock(y) ? 1 : 0) || x.lvl - y.lvl); let lk = 0;
    h += '<div class="ggr">' + L.map(g => { const l = A.lock(g), q = a.g[g.id]; if (l && ++lk > 6) return ''; return `<button class="gm ${l ? 'lk' : ''}" data-k="g${g.id}" ${l ? 'aria-disabled="true"' : ''} data-a="game:${g.id}"><span class="gi" style="background:${g.tint || '#e9dff0'}">${tile(g.id)}${!l && !a.seen[g.id] ? '<em>New</em>' : ''}</span><b>${g.n}</b><small>${l ? `${ic('lock', 's')} ${l}` : q && q.n ? g.lv ? `Level ${q.lv}` : `Best ${G.money(q.b)}` : g.short}</small>${!l && q && q.r ? `<span class="rk9 r${q.r}">${ic('trophy', 's')} ${A.RANK[q.r - 1][1]}</span>` : ''}</button>`; }).join('') + '</div>'; if (lk > 6) h += `<p class="sz mut" style="text-align:center;margin-top:8px">And ${lk - 6} more later on.</p>`; return h;
  };
  /* a new game opens: one friendly banner, one dot on the button */
  let known = null; const check = () => { const o = A.open().map(g => g.id); if (known === null || !UI.live) { known = o; return; } for (const id of o) if (!known.includes(id)) { const g = A.I[id], n = G.NB.find(n => n.id === g.who); UI.banner({ i: 'pad', k: 'gold', t: `New game: ${g.n}`, s: `${n.n} is waiting for you. Tap to play.`, d: 8, go: () => { UI.close(); UI.shut(); A.play(id); } }); } known = o; };
  /* games that open with a level are shown in the level window, so they need no extra banner */
  A.levelup = lvl => { const l = A.L.filter(g => g.lvl === lvl && (S().gl0 || 0) < g.was && !A.lock(g)).slice(0, 2); if (known) for (const g of l) if (!known.includes(g.id)) known.push(g.id); return l; };
  UI.A.lvgame = id => { UI.shut(); UI.close(); setTimeout(() => A.play(id), 260); };
  A.check = check; G.on('levelup', () => setTimeout(check, 1800)); G.on('house', () => setTimeout(check, 1500)); G.on('newday', check);
}
