/* Live chat: people who watch a stream write !cat and become a cat in the house. Their cats have kittens, get voted on and get sold.
   The game only listens to a public Twitch chat. It needs no password, writes nothing, and shows names only, never messages. */
{
  const T = THREE, UI = G.ui, W = G.world, H = G.house, P = UI.P, A = UI.A, S = () => G.S(), { $, pic, head, esc, queue } = UI.h, { clamp, rnd, pick } = G.util, ic = G.ic, snd = k => G.emit('sound', k), low = s => String(s).toLowerCase(), now = () => performance.now() / 1000;
  const C = G.crew = {}, st = () => { const s = S(); return s.crew || (s.crew = { ch: '', q: [], ban: [], pts: {}, tag: 1 }); };
  const net = C.net = { s: 0, ch: '' }; /* s: 0 off, 1 dialling, 2 listening, 3 practice */
  const clean = C.clean = n => String(n || '').replace(/[^\p{L}\p{N}_ .-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 20), banned = n => st().ban.includes(low(n)), of = C.of = n => S().cats.find(c => c.vw && low(c.vw) === low(n)), waits = n => st().q.findIndex(x => low(x) === low(n));
  C.on = () => net.s > 1; const active = () => C.on() || st().q.length > 0 || S().cats.some(c => c.vw);
  const unseen = c => S().births.some(b => b.kits.includes(c.id)), free = () => S().cats.filter(c => !c.vw && !c.away && !c.resv && !c.sale && !unseen(c)).sort((a, b) => b.born - a.born);
  const seen = new Map(); /* who wrote lately, for the size of the treat jar */
  const crowd = C.crowd = () => { const t = now(); let n = 0; for (const [k, v] of seen) if (t - v < 420) n++; else seen.delete(k); return n; };

  /* ---------- moving in and out ---------- */
  let toastT = 0; const tell = (t, k, id) => { if (now() - toastT < 1.4) return; toastT = now(); G.toast(t, k, id); };
  const give = (c, n, quiet) => { c.vw = n; G.log(c, `Gespielt von ${n} aus dem Chat`); if (!quiet) { tell(`${n} ist jetzt ${c.name}.`, 'love', c.id); pop(c.id, 1.4); const a = G.agents.get(c.id); if (a && !a.hide) W.burst('heart', a.x, a.y + .7, a.z, 6, { g: .1 }); snd('soft'); } UI.dirty = true; };
  C.join = n => { n = clean(n); if (!n || banned(n) || of(n)) return ''; const s = st(), i = waits(n), f = free()[0]; if (f && (i < 0 ? !s.q.length : i === 0)) { if (i === 0) s.q.shift(); give(f, n); return 'in'; } if (i < 0) { if (s.q.length > 400) return ''; s.q.push(n); UI.dirty = true; } return 'q'; };
  C.drop = c => { delete c.vw; UI.dirty = true; };
  const fill = () => { const s = st(); let k = 0; while (s.q.length && k++ < 2) { const f = free()[0]; if (!f) return; give(f, s.q.shift()); } };
  /* newborns go to those who have waited longest, and nobody knows before the blanket is off */
  G.on('birth', ({ kits }) => { const q = st().q; for (const k of kits) if (q.length) give(k, q.shift(), 1); });
  G.peek.who = k => { const q = st().q; if (!k.vw && q.length) give(k, q.shift(), 1); return k.vw ? `Hier drunter steckt ${esc(k.vw)}` : ''; };
  G.on('sold', ({ c, amt, who }) => { if (!c.vw) return; const n = c.vw; UI.banner({ c, t: `${n} wurde verkauft!`, s: `${who} hat ${G.money(Math.round(amt))} Münzen für ${c.name} bezahlt.`, d: 6.5, snd: 'win' }); if (C.on() && !banned(n)) st().q.push(n); });

  /* ---------- what a viewer can do ---------- */
  const CMD = { cat: 'cat', katze: 'cat', join: 'cat', meow: 'meow', miau: 'meow', zoom: 'zoom', renn: 'zoom', nap: 'nap', schlaf: 'nap', roll: 'roll', hug: 'hug', kuscheln: 'hug', treat: 'treat', leckerli: 'treat', leave: 'leave', raus: 'leave' }, last = new Map(), pend = new Map();
  C.say = (n, txt) => {
    const t = String(txt).trim(); if (!t || t.length > 90) return; if (/^!?[1-4]$/.test(t)) return vote(clean(n), +t.slice(-1) - 1); if (t[0] !== '!') return; const [w, ...r] = t.slice(1).split(/\s+/), k = CMD[low(w)]; n = clean(n); if (!k || !n || banned(n)) return; seen.set(low(n), now()); if (k === 'cat') return C.join(n);
    if (k === 'leave') { const c = of(n), i = waits(n); if (c) C.drop(c); if (i >= 0) st().q.splice(i, 1); return; } if (k === 'treat') return jar(n);
    const c = of(n); if (!c || now() - (last.get(low(n)) ?? -99) < 9) return; last.set(low(n), now()); pend.set(c.id, { k, to: clean(r.join(' ')), t: 9 });
  };
  const voice = (c, a) => { if (!UI.p || innerWidth > 900) G.audio.say(c, 'mew', .6); pop(c.id, 1); };
  /* true when it is done with, one way or the other; otherwise it is tried again a moment later */
  const obey = (c, p) => {
    const a = G.agents.get(c.id), M = H.api; if (!a || a.hide || c.away) return true; const tied = M.busy(a) || a.st === 'hop' || a.by || a.load || a.lab || c.pen || c.court || a.wait > 0 || a.k === 'nurse' || a.k === 'suckle' || W.play.scene, deep = a.st === 'do' && (a.k === 'sleep' || a.k === 'doze');
    if (p.k === 'meow') { voice(c, a); if (!tied && !deep && a.y < .03 && !a.it && a.st === 'do' && ['idle', 'loaf', 'groom', 'lounge'].includes(a.k)) M.here(a, 'meow', 1.7); return true; }
    if (tied) return false; if (deep && c.n.energy < 22 || c.ill && p.k === 'zoom') { pop(c.id, .5); return true; }
    if (a.y > .03) { if (!p.dn) { p.dn = 1; a.q = []; M.getDown(a, c, 'next'); } return false; }
    let d = null, w = null; if (p.k === 'hug') { const l = S().cats.filter(x => x !== c && !x.away).map(x => [x, G.agents.get(x.id)]).filter(([x, m]) => m && !m.hide && !M.busy(m) && m.st !== 'hop' && !m.load && !m.lab && !x.pen && m.y < .03 && M.reach(m, a.x, a.z)), q = p.to && (of(p.to) || S().cats.find(x => low(x.name) === low(p.to))); l.sort((x, y) => (y[0] === q) - (x[0] === q) || Math.hypot(x[1].x - a.x, x[1].z - a.z) - Math.hypot(y[1].x - a.x, y[1].z - a.z)); if (!l.length || q && l[0][0] !== q) return false; d = l[0][0]; w = M.meet(a, c, l[0][1], d, 'greet'); if (!w) return false; }
    M.release(a); a.it = null; a.q = []; a.mate = 0; a.zoom = 0; a.fit = null; pop(c.id, 1);
    if (p.k === 'zoom') { a.zoom = 4; if (M.wander(a, 6, { k: 'zoom', run: 3, gait: 'dash', dur: .15 })) voice(c, a); else a.zoom = 0; }
    else if (p.k === 'roll') M.here(a, 'roll', 3.4); else if (p.k === 'nap') { M.here(a, 'sleep', rnd(16, 26)); G.settle(c, a); }
    else if (p.k === 'hug' && M.go(a, w[0], w[1], 'greet', { dur: 5, face: [w[2], w[3]], gait: 'happy' })) { a.mate = d.id; tell(d.vw ? `${c.vw} möchte mit ${d.vw} kuscheln.` : `${c.vw} möchte mit ${d.name} kuscheln.`, 'love', c.id); }
    return true;
  };

  /* ---------- the treat jar: when enough people have put one in, it tips over ---------- */
  const J = C.jar = { by: new Set(), cool: 0 }; J.goal = () => clamp(Math.round(crowd() * .3), 4, 40);
  const jar = n => { if (J.cool > now() || J.by.has(low(n))) return; J.by.add(low(n)); liveT = 0; if (J.by.size >= J.goal()) { J.by.clear(); J.cool = now() + 75; J.go = 1; } };
  const shower = () => { J.go = 0; let k = 0; for (let i = 0; i < 40 && k < 12; i++) { const p = H.near(W.to.x + rnd(-2.6, 2.6), W.to.z + rnd(-2.2, 2.2), 2); if (!p || !H.isOpen(p.x, p.z)) continue; k++; G.rt.treats.push({ x: p.x, z: p.z, t: -k * .02, q: 'treat' }); W.burst('spark', p.x, .5, p.z, 2, { g: .3 }); } snd('gift'); G.toast('Der Chat hat das Glas gefüllt. Leckerli für alle!', 'good'); };

  /* ---------- votes ---------- */
  let poll = null; const vote = (n, i) => {
    if (!n || banned(n)) return; seen.set(low(n), now()); if (poll) { if (poll.over || i >= poll.l.length) return; const o = poll.v.get(n); if (o === i) return; if (o !== undefined) poll.l[o].n--; poll.v.set(n, i); poll.l[i].n++; poll.d = 1; return; }
    const X = G.peek.X; if (X && X.vote) X.vote(i, n);
  };
  C.vote = vote; C.poll = o => { if (poll) return false; poll = C.pl = { q: o.q, l: o.l.map(x => ({ ...x, n: 0 })), s: o.s || 40, t: o.s || 40, v: new Map(), done: o.done, d: 1 }; UI.close && UI.p && UI.close(); UI.shut(); const e = document.createElement('div'); e.id = 'poll'; document.body.append(e); document.body.classList.add('polling'); snd('friend'); drawPoll(); return true; };
  const drawPoll = () => { const e = $('poll'), p = poll; if (!e || !p) return; p.d = 0; const n = p.v.size, mx = Math.max(...p.l.map(x => x.n)); e.innerHTML = `<div class="row sb"><h3>${esc(p.q)}</h3><button class="xb" data-a="polloff" aria-label="Abstimmung abbrechen">${ic('x')}</button></div><div class="plt"><i style="width:${clamp(p.t / p.s) * 100}%"></i></div><div class="plg">${p.l.map((x, i) => `<div class="${p.win === i ? 'win' : p.over ? 'no' : x.n && x.n === mx ? 'up' : ''}">${pic(x.c)}<u>${i + 1}</u><b class="${x.t.length > 9 ? 'lg' : ''}">${esc(x.t)}</b><small>${esc(x.s || '')}</small><em>${n ? Math.round(x.n / n * 100) : 0}%</em><i style="width:${n ? x.n / n * 100 : 0}%"></i></div>`).join('')}</div><div class="row sb plf"><span>${p.over ? '' : `Schreib ${p.l.map((_, i) => i + 1).join(', ').replace(/, (\d)$/, ' oder $1')} in den Chat`}</span>${p.over ? '' : `<button class="b t sm" data-a="pollend">${n} ${n === 1 ? 'Stimme' : 'Stimmen'}. Das reicht</button>`}</div>`; };
  const pollEnd = () => { const p = poll; if (!p || p.over) return; const mx = Math.max(...p.l.map(x => x.n)); if (!mx) { closePoll(); G.toast('Niemand hat abgestimmt.', 'info'); return; } const w = p.l.map((x, i) => i).filter(i => p.l[i].n === mx); p.win = pick(w); p.over = 1; drawPoll(); snd('win'); setTimeout(() => { if (poll !== p) return; closePoll(); p.done(p.l[p.win], p); }, 2300); };
  const closePoll = () => { poll = C.pl = null; const e = $('poll'); if (e) e.remove(); document.body.classList.remove('polling'); };
  A.pollend = pollEnd; A.polloff = closePoll;
  G.peek.crowd = X => { if (!X.votes || !X.votes.size) return ''; const l = [...X.votes].filter(x => x[1] === X.right).map(x => x[0]), n = X.votes.size; return `<span class="pkc ${l.length ? 'ok' : ''}">${l.length ? `${l.length} von ${n} Zuschauern haben es gewusst` : 'Niemand im Chat hat es gewusst!'}</span>${l.length ? `<p>Am schnellsten war <b>${esc(l[0])}</b></p>` : ''}`; };
  G.on('peek', ({ X }) => { if (!X.votes) return; const p = st().pts; [...X.votes].filter(x => x[1] === X.right).forEach((x, i) => p[x[0]] = (p[x[0]] || 0) + (i ? 1 : 2)); const l = Object.entries(p); if (l.length > 160) st().pts = Object.fromEntries(l.sort((a, b) => b[1] - a[1]).slice(0, 80)); });

  /* ---------- the line to the chat ---------- */
  let ws = null, back = 2, again = 0, ok = 0; const URL9 = 'wss://irc-ws.chat.twitch.tv:443';
  const hang = () => { again = 0; if (ws) { const w = ws; ws = null; w.onopen = w.onmessage = w.onclose = w.onerror = null; try { w.close(); } catch (e) { } } };
  const line = l => {
    if (l.startsWith('PING')) { ws.send('PONG :tmi.twitch.tv'); return; } const tags = l[0] === '@' ? l.slice(1, l.indexOf(' ')) : '', b = tags ? l.slice(l.indexOf(' ') + 1) : l;
    if (/ ROOMSTATE #/.test(b)) { if (net.s === 1) { net.s = 2; net.err = ''; back = 2; st().on = 1; snd('friend'); G.toast(`Der Chat von ${net.ch} ist verbunden.`, 'good'); UI.dirty = true; } return; }
    const m = b.match(/^:([^! ]+)![^ ]+ PRIVMSG #[^ ]+ :(.*)$/); if (!m) return; const d = m[2].trim(); if (d[0] !== '!' && !/^[1-4]$/.test(d)) return; const dn = (tags.match(/(?:^|;)display-name=([^;]*)/) || [])[1]; C.say(dn && low(dn) === m[1] ? dn : m[1], d);
  };
  const dial = () => {
    hang(); net.s = 1; ok = now(); UI.dirty = true; let w; try { w = ws = new WebSocket(URL9); } catch (e) { lost(); return; } w.onopen = () => { w.send('CAP REQ :twitch.tv/tags twitch.tv/commands'); w.send('NICK justinfan' + Math.floor(1e4 + Math.random() * 8e4)); w.send('JOIN #' + net.ch); }; w.onmessage = e => { for (const l of String(e.data).split('\r\n')) if (l) try { line(l); } catch (x) { } }; w.onclose = w.onerror = () => { if (ws === w) lost(); };
  };
  const lost = () => { hang(); if (!net.s || net.s === 3) return; const first = !st().on; if (first) { net.s = 0; net.err = 'no'; UI.dirty = true; return; } net.s = 1; again = now() + back; back = Math.min(60, back * 2); UI.dirty = true; };
  C.dial = ch => { ch = low(ch).replace(/^.*twitch\.tv\//, '').replace(/[^a-z0-9_]/g, '').slice(0, 25); if (ch.length < 2) { net.err = 'name'; UI.dirty = true; return; } if (net.s === 3) quitPractice(); st().ch = net.ch = ch; st().on = 0; net.err = ''; dial(); };
  C.stop = () => { if (net.s === 3) quitPractice(); hang(); net.s = 0; st().on = 0; net.err = ''; closePoll(); UI.dirty = true; };

  /* ---------- a practice chat, to see what it is like before going live ---------- */
  const PN = ['mochi_moon', 'TeaAndToast', 'frog_wizard', 'lunabyte', 'SirNapsalot', 'pixelpia', 'waffle_dan', 'noodle77', 'JustMarie', 'bookworm_ed', 'cozy_kai', 'plantmum', 'dizzy_otter', 'RainyRobin', 'snackgoblin', 'velvet_fox'], PS = new Set(PN.map(low)); let pT = 0, pI = 0;
  const practice = dt => { if ((pT -= dt) > 0) return; pT = pI < PN.length ? rnd(.2, .7) : rnd(.35, 1.5); const n = pick(PN), X = G.peek.X; if (poll || X && X.opt && !X.open) { vote(n, Math.floor(rnd(0, poll ? poll.l.length : X.opt.length))); return; } if (pI < PN.length) { C.say(PN[pI++], '!cat'); return; } const o = pick(PN); C.say(n, of(n) ? pick(['!zoom', '!meow', '!roll', '!meow', '!nap', '!hug ' + o, '!treat', '!treat']) : pick(['!cat', '!treat'])); };
  const quitPractice = () => { for (const c of S().cats) if (c.vw && PS.has(low(c.vw))) { delete c.vw; if (c.log) c.log = c.log.filter(x => !/from the chat|aus dem Chat/.test(JSON.stringify(x))); } const s = st(); s.q = s.q.filter(n => !PS.has(low(n))); for (const n of PN) delete s.pts[n]; seen.clear(); J.by.clear(); net.s = 0; };
  C.practice = () => { hang(); net.s = 3; net.ch = ''; pI = 0; pT = .6; UI.dirty = true; };

  /* ---------- names above the cats ---------- */
  const tags = new Map(), pop = (id, k) => { const e = tags.get(id); if (e) e.p = Math.max(e.p, k); }, TH = 58;
  const face = n => { const c = document.createElement('canvas'), x = c.getContext('2d'), f = '700 30px Fredoka, Nunito, sans-serif'; x.font = f; const w = Math.ceil(x.measureText(n).width) + 44; c.width = w; c.height = TH; x.font = f; x.fillStyle = 'rgba(59,39,66,.86)'; x.beginPath(); x.roundRect ? x.roundRect(2, 4, w - 4, 48, 24) : x.rect(2, 4, w - 4, 48); x.fill(); x.fillStyle = '#fff'; x.textBaseline = 'middle'; x.fillText(n, 22, 29); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.userData = { r: w / TH }; return t; };
  C.tagged = c => !!(c.vw && st().tag);
  const tagStep = dt => {
    const on = st().tag && !W.play.scene && !UI.camOn, keep = new Set(); if (on) for (const c of S().cats) { if (!c.vw) continue; const a = G.agents.get(c.id); if (!a || a.hide || c.away || a.wait > 0) continue; keep.add(c.id); let e = tags.get(c.id); if (!e || e.n !== c.vw) { if (e) kill(c.id); const m = new T.SpriteMaterial({ map: face(c.vw), transparent: true, depthTest: false }); e = { n: c.vw, p: 0, s: new T.Sprite(m) }; e.s.renderOrder = 4; W.S.add(e.s); tags.set(c.id, e); }
      e.p = Math.max(0, e.p - dt * .9); const d = W.C.position.distanceTo(e.s.position), h = clamp(d * .0235, .11, .38) * (1 + Math.sin(Math.min(1, e.p) * Math.PI) * .45), g = .5 + .57 * G.grow(c); e.s.position.set(a.x, a.y + (a.st === 'held' ? .62 : 1.08 * g) + .1, a.z); e.s.scale.set(h * e.s.material.map.userData.r, h, 1); e.s.material.opacity = clamp((30 - d) / 8, .35, 1); }
    for (const id of tags.keys()) if (!keep.has(id)) kill(id);
  };
  const kill = id => { const e = tags.get(id); if (!e) return; W.S.remove(e.s); e.s.material.map.dispose(); e.s.material.dispose(); tags.delete(id); };

  /* ---------- the sign for the viewers ---------- */
  let liveT = 0, was = ''; const sign = () => { let e = $('live'); const on = C.on() || net.s === 1 && st().on; if (!on) { if (e) e.remove(); was = ''; return; } if (!e) { e = document.createElement('button'); e.id = 'live'; e.dataset.a = 'open:crew'; document.body.append(e); } const q = st().q.length, X = G.peek.X, gu = net.s > 1 && (X && X.opt && !X.open || poll && !poll.over), h = `<b><i class="${net.s > 1 ? '' : 'off'}"></i>${gu ? `Schreib 1 bis ${poll ? poll.l.length : X.opt.length}` : net.s === 3 ? 'Übungs-Chat' : 'Schreib !katze'}</b><span>${gu ? poll ? 'und entscheide mit' : 'Wer steckt da drunter?' : net.s === 1 ? 'Verbinde neu' : net.s === 3 ? 'Erfundene Zuschauer' : 'und werde eine Katze'}</span><span class="lv">${q ? `<u>${ic('cat', 's')}${q} warten</u>` : ''}<u>${ic('fish', 's')}${J.by.size}/${J.goal()}</u></span>`; if (h !== was) e.innerHTML = was = h; };
  let t5 = 0, woke = 0; { const ls = UI.lifeStep; UI.lifeStep = dt => {
    ls(dt); if (!UI.live) return; if (!woke) { woke = 1; const s = S().crew; if (s && s.on && s.ch) { net.ch = s.ch; dial(); } } if (net.s === 3) practice(dt); if (net.s === 1 && again && now() > again) dial(); if (net.s === 1 && !again && now() - ok > 11) { if (st().on) lost(); else { hang(); net.s = 0; net.err = 'no'; UI.dirty = true; } }
    tagStep(dt); if (poll && !poll.over) { poll.t -= dt; if (poll.t <= 0) pollEnd(); } if ((t5 += dt) < .25) return; const el = t5; t5 = 0; for (const [id, p] of pend) { const c = G.cat(id); if (!c || (p.t -= el) < 0 || obey(c, p)) pend.delete(id); } if (J.go && !W.play.scene && !UI.busy) shower(); if (poll && (poll.d || !poll.over)) { if (poll.d) drawPoll(); else { const b = document.querySelector('.plt i'); if (b) b.style.width = clamp(poll.t / poll.s) * 100 + '%'; } } if ((liveT -= el) <= 0) { liveT = .5; sign(); if (active()) fill(); }
  }; }

  /* ---------- the page ---------- */
  const box = (h, k = '') => `<section class="box ${k}">${h}</section>`, title = (i, t, r = '') => `<div class="row sb hd"><h3>${ic(i)}${t}</h3>${r}</div>`;
  P.crew = () => {
    const s = st(), who = S().cats.filter(c => c.vw), pts = Object.entries(s.pts).sort((a, b) => b[1] - a[1]).slice(0, 5); let h = head('Live-Chat');
    h += '<p class="sz" style="margin:2px 2px 10px">Deine Zuschauer werden zu Katzen. Sie toben herum, verlieben sich, bekommen Kätzchen, und eines Tages verkaufst du sie.</p>';
    if (net.s === 2 || net.s === 1) h += box(`<div class="wr"><span class="av icn" style="color:#9146ff">${ic('live')}</span><span class="gr"><b>${esc(net.ch)}</b><small>${net.s === 2 ? `Verbunden. Zuletzt haben ${crowd()} Zuschauer mitgemacht.` : 'Verbinde'}</small></span><button class="b g wh sm" data-a="crewstop">Stopp</button></div>`);
    else if (net.s === 3) h += box(`<div class="wr"><span class="av icn" style="color:var(--teal)">${ic('live')}</span><span class="gr"><b>Übungs-Chat</b><small>Diese Zuschauer sind erfunden. Probier alles aus.</small></span><button class="b g wh sm" data-a="crewstop">Stopp</button></div>`);
    else h += box(title('live', 'Dein Twitch-Chat') + `<div class="row" style="gap:8px"><input id="crewch" class="inp gr" placeholder="Name deines Kanals" value="${esc(s.ch)}" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Name deines Kanals"><button class="b t" data-a="crewdial">Verbinden</button></div>${net.err ? `<p class="sz bad" style="margin-top:8px">${net.err === 'name' ? 'Schreib zuerst den Namen deines Kanals.' : 'Keine Antwort von diesem Kanal. Prüfe den Namen und deine Verbindung.'}</p>` : ''}<p class="sz mut" style="margin-top:8px">Das Spiel hört nur zu. Es braucht kein Passwort, kann nichts schreiben und zeigt nur Namen, nie Nachrichten.</p><button class="b g wh w" data-a="crewtry" style="margin-top:10px">Mit einem Übungs-Chat ausprobieren</button>`);
    h += box(title('mail', 'Was Zuschauer schreiben können') + `<div class="cml">${[['!katze', 'Werde eine Katze oder warte auf das nächste Kätzchen'], ['!renn', 'Durchs Haus flitzen'], ['!miau', 'Etwas sagen'], ['!kuscheln Name', 'Mit jemandem kuscheln'], ['!roll', 'Sich auf dem Boden wälzen'], ['!schlaf', 'Sich hinlegen'], ['!leckerli', 'Eins ins Glas. Ist es voll, regnet es Leckerli'], ['1 2 3 4', 'Abstimmen und raten, wer unter der Decke steckt']].map(([a, b]) => `<b>${a}</b><span>${b}</span>`).join('')}</div>`);
    if (C.on()) h += box(title('okc', 'Frag den Chat') + `<div class="palb"><button data-a="crewlove">${ic('heartf', 'l')}<b>Wer verliebt sich?</b><small>Sie wählen den Vater</small></button><button data-a="crewgo">${ic('tag', 'l')}<b>Wer zieht aus?</b><small>Sie wählen, wer verkauft wird</small></button></div>`);
    h += box(title('cat', 'Wer ist wer', `<span class="sz mut">${who.length} von ${S().cats.length}</span>`) + (who.length ? who.map(c => `<div class="wr"><button data-a="goto:${c.id}" aria-label="${esc(c.name)} zeigen">${pic(c)}</button><span class="gr"><b>${esc(c.vw)}</b><small>${esc(c.name)}, ${G.breedName(c)}</small></span><button class="xb" data-a="crewout:${c.id}" title="Namen wegnehmen" aria-label="Namen wegnehmen">${ic('x', 's')}</button><button class="xb" data-a="crewban:${c.id}" title="Sperren" aria-label="Sperren">${ic('lock', 's')}</button></div>`).join('') : '<p class="sz mut">Noch niemand.</p>') + (s.q.length ? `<p class="sz" style="margin-top:8px"><b>${s.q.length} warten:</b> ${s.q.slice(0, 12).map(esc).join(', ')}${s.q.length > 12 ? ' ...' : ''}</p>` : '') + '<div class="row" style="gap:8px;margin-top:10px"><input id="crewn" class="inp gr" maxlength="20" placeholder="Namen selbst eintragen" autocomplete="off" aria-label="Namen selbst eintragen"><button class="b t" data-a="crewadd">Eintragen</button></div><p class="sz mut" style="margin-top:7px">Für Freunde, Familie oder einen Chat auf einer anderen Plattform.</p>');
    if (pts.length) h += box(title('trophy', 'Die besten Rater') + pts.map(([n, v], i) => `<div class="ts">${i + 1}<span class="gr">${esc(n)}</span><b>${v}</b></div>`).join(''));
    h += `<button class="ci" data-a="crewtag"><span class="gr"><h3>Namen über den Katzen</h3></span><span class="flag ${s.tag ? 's' : ''}">${s.tag ? 'An' : 'Aus'}</span></button>`; if (s.ban.length) h += `<button class="ci" data-a="crewfree"><span class="gr"><h3>${s.ban.length} gesperrt</h3></span><span class="flag">Wieder erlauben</span></button>`; return h;
  };
  A.crewdial = () => { const e = $('crewch'); C.dial(e ? e.value : ''); }; A.crewstop = C.stop; A.crewtry = () => { C.practice(); if (innerWidth < 900) UI.close(); G.toast('Der Übungs-Chat läuft. Gleich ziehen die Ersten ein.', 'info'); };
  A.crewadd = () => { const e = $('crewn'), n = e && clean(e.value); if (!n) return; e.value = ''; const r = C.join(n); if (r === 'q') G.toast(`${n} bekommt das nächste Kätzchen.`, 'info'); UI.dirty = true; };
  A.crewout = id => { const c = G.cat(+id); if (c) C.drop(c); }; A.crewban = id => { const c = G.cat(+id); if (!c || !c.vw) return; st().ban.push(low(c.vw)); C.drop(c); }; A.crewfree = () => { st().ban = []; UI.dirty = true; }; A.crewtag = () => { st().tag = st().tag ? 0 : 1; UI.dirty = true; };
  const some = (l, n = 4) => l.map(c => [c, (c.vw ? 0 : 1) + Math.random() * .8]).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]), opt = c => ({ c, t: c.vw || c.name, s: c.vw ? c.name : G.breedName(c) }), men = f => S().cats.filter(m => m.sex === 'm' && !G.pairErr(f, m));
  A.crewlove = () => { const l = S().cats.filter(c => c.sex === 'f' && !G.canBreed(c) && men(c).length > 1); if (!l.length) { G.toast(G.full() || 'Dafür brauchst du ein Weibchen, das bereit ist, und zwei Kater, mit denen es nicht verwandt ist.', 'info'); return; } UI.modal(`<h2>Wer sucht die große Liebe?</h2><div class="trg who">${l.map(c => `<button data-a="crewlove2:${c.id}">${pic(c)}<b>${esc(c.vw || c.name)}</b><small>${esc(c.vw ? c.name : G.breedName(c))}</small></button>`).join('')}</div><div class="act"><button class="b g" data-a="shut">Jetzt nicht</button></div>`, 'n'); };
  A.crewlove2 = id => { const f = G.cat(+id); if (!f) return; C.poll({ q: `In wen soll sich ${f.vw || f.name} verlieben?`, l: some(men(f)).map(opt), done: w => { if (!G.cat(w.c.id) || !G.cat(f.id)) return; UI.sel.f = f.id; UI.sel.m = w.c.id; UI.sel.stud = 0; UI.tab.breed = 'f'; G.toast(`Der Chat hat entschieden: ${f.vw || f.name} und ${w.t}!`, 'love', f.id); UI.open('breed'); } }); };
  A.crewgo = () => { const l = S().cats.filter(c => !c.fav && !c.sale && !G.canSell(c)); if (l.length < 2) { G.toast('Dafür brauchst du zwei Katzen, die alt genug zum Ausziehen sind. Lieblinge stehen nie zur Wahl.', 'info'); return; } C.poll({ q: 'Wer zieht in ein neues Zuhause?', l: some(l).map(opt), done: w => { if (G.cat(w.c.id)) A.catsell(w.c.id); } }); };
  const m0 = P.more; P.more = () => m0() + `<h3 class="sec">Für Streamer</h3><div class="tiles"><button data-a="open:crew">${ic('live', 'l')}<span>Live-Chat</span></button>${G.clip && G.clip.has() ? `<button data-a="clip">${ic('camera', 'l')}<span>Kätzchen-Clip</span></button>` : ''}</div>`;
}
