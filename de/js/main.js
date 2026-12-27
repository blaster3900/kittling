/* Boot, main loop and saving. */
{
  const $ = id => document.getElementById(id), KEY = 'purrfect-pedigree-1', W = G.world, UI = G.ui; let live = false, last = 0, saveT = 0, uiT = 0;
  const local = () => { try { return localStorage.getItem(KEY); } catch (e) { return null; } };
  /* A tablet that runs out of memory closes the page and opens it again by itself, in the middle of a game. What the player was looking at is noted with every save, so that it simply goes on: same house, same view, no start page.
     out: the page was left on purpose, hid: another app was in front. The times of such naps are kept: a device that needs two in a day gets a slightly smaller picture for a while */
  const WAS = 'kittling-was', NAPS = 'kittling-naps', rdJ = k => { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } }, wrJ = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { } }; let was = rdJ(WAS), nap = 0, left9 = 0;
  const note = out => { if (out) left9 = 1; else if (left9) return; /* leaving also hides the page: that must not count as another app in front */ if (!live || G.other) return; const o = W.to, a = G.arcade && G.arcade.cur && G.arcade.cur(), n = v => Math.round(v * 100) / 100; wrJ(WAS, { at: Date.now(), out: out && !nap ? 1 : 0, hid: document.hidden && !nap ? 1 : 0, c: [n(o.x), n(o.z), n(o.d), n(o.az), n(o.el)], g: a ? a.id : '' }); };
  const again = () => { const w = was; was = null; if (!w || w.out || !(Date.now() - w.at < 12e5) || G.keep.further) return null; return w; }, lean = () => { const d = Date.now(), l = (rdJ(NAPS) || []).filter(t => d - t < 2592e5); W.lean = l.filter(t => d - t < 864e5).length > 1 || l.length > 3 ? 1 : 0; return l; };
  const goOn = w => { G.boot.live(); if (Array.isArray(w.c) && w.c.every(Number.isFinite)) { const [x, z, d, az, el] = w.c; Object.assign(W.to, { x, z, d, az, el }); Object.assign(W.cam, { x, z, d, az, el }); } G.napped = w; if (!w.hid) setTimeout(() => { if (live) G.toast('Das war ein kurzes Nickerchen. Alles ist noch da, wo es war.', 'info'); }, 1900); };
  G.save = () => { if (!live) return; note(); G.put(G.pack()); };
  const show = on => { for (const i of ['hud', 'side', 'tools', 'dock']) $(i).hidden = !on; };
  G.boot = {
    load: t => { G.unpack(t); G.relang(); G.resetAgents(); W.fresh(); W.setFocus(0); applyQ(); G.boot.live(); }, fresh: () => { G.keep.stash(); live = UI.live = false; show(false); G.newGame(); G.resetAgents(); W.fresh(); },
    live: () => { const at = G.S().at || 0; live = UI.live = true; G.keep.claim(); G.larderStart(); UI.q = []; $('modal').hidden = true; UI.busy = false; UI.stray = null; show(true); W.setTool('hand'); UI.speed = 1; UI.hud(); Object.assign(W.to, { x: -1.4, z: .1, d: innerWidth < 900 ? 15.5 : 16.5, az: .3, el: .8 }); const a = G.S().an; if (a) { a.ses = (a.ses || 0) + 1; if (a.l0 == null) a.l0 = G.S().lvl; } if (UI.runner9) UI.runner9(); if (UI.news) UI.news(); if (UI.wake) UI.wake(at ? G.clock() - at : 0); G.save(); },
  };
  const applyQ = () => { W.q = { auto: 1, high: 1, med: .7, low: .4 }[G.S().set.q] || 1; W.rs = 0; W.resize(); };
  /* what the player is busy with: feeds the stats page */
  const doing = () => W.play.scene || W.play.trip() ? 'vet' : W.jobbing && W.jobbing() ? 'care' : G.rt.held ? 'carry' : W.build ? 'build' : W.petT > 0 ? 'pet' : (W.tool === 'laser' || W.tool === 'feather') && G.rt.toy && G.rt.toy.on ? 'toy' : UI.p ? 'panel' : 'watch';
  let petHold = 0, petting = false; // while a cat is being stroked the card on a phone ducks out of the way
  G.frame = (dt, dry) => { // one step of everything; also used by tests. dry: only the time goes on, nothing is drawn
    if (live && !UI.busy && UI.speed) { const sp = UI.speed > 1 && (W.tub.on() || W.comb.on() && W.comb.M.press) ? 1 : UI.speed; let d = dt * sp; W.simSpeed = sp; /* hands on a cat: normal time */ while (d > 1e-6) { const h = Math.min(d, .1); G.simTick(h / G.DAY); G.stepAgents(h); d -= h; } } else { W.simSpeed = 1; if (live && G.flight && G.flight.on === 2) G.stepAgents(Math.min(dt, .1)); /* up in the air the clock waits, the cats do not */ } if (live && !document.hidden && (UI.speed || W.play.scene) && (!UI.busy || W.play.scene)) G.track(doing(), dt);
    if (G.R9 && !dry) G.R9.step(dt); W.update(dt, dry); { petHold = W.petT > 0 ? 1.1 : Math.max(0, petHold - dt); const on = petHold > 0 && UI.p === 'cat'; if (on !== petting) { petting = on; document.body.classList.toggle('petting', on); } } UI.trainTick(dt); if (live && !UI.busy && !W.play.scene) G.life.tick(dt, W.focus); if (UI.lifeStep) UI.lifeStep(dt); G.audio.tick(); UI.hint(); uiT += dt; if (live && (uiT > .5 || UI.dirty)) { uiT = 0; UI.dirty = false; UI.hud(); if (!UI.busy && !UI.scr9()) UI.render(); }
    saveT += dt; if (saveT > 12) { saveT = 0; G.save(); }
  };
  /* on 'auto' the picture is as sharp as the device can manage: about once a second the pace is looked at. Too slow: a little less sharp, in small steps nobody notices. Plenty of time left: sharper again.
     When fewer dots do not help (an iPad that saves power shows 30 pictures a second, whatever we do) everything goes back to sharp */
  const F9 = { l: [], s: 0, T: 0, good: 0, up: 0, stop: 0, back: 40, m0: 0, r0: 0, no: 0, keep: 0 }, step8 = v => Math.round(v * 8) / 8;
  const pace = raw => {
    if (G.S().set.q !== 'auto' || raw > .3 || W.filming) return; const f = F9; f.l.push(raw); f.s += raw; f.T += raw; if (f.s < 1.1 || f.l.length < 8) return;
    f.l.sort((a, b) => a - b); const k = Math.round(f.l.length * .85); let m = 0; for (let i = 0; i < k; i++) m += f.l[i]; m /= k; f.l.length = 0; f.s = 0; W.lag = m > .021; W.ms9 = m;
    const top = Math.min(devicePixelRatio || 1, 2), rs = Math.min(W.rs || top, top), low = Math.min(top, m > .045 ? 1 : 1.25), set = v => { W.rs = v; W.resize(); };
    if (m > .0275) {
      f.good = 0; if (f.up && f.T - f.up < 7) { f.stop = f.T + f.back; f.back = Math.min(f.back * 2, 600); } f.up = 0; if (f.T < f.keep) return;
      if (f.m0) { if (m > f.m0 * .95) { if (++f.no > 1) { f.keep = f.T + 120; f.m0 = f.no = 0; W.q = 1; set(f.r0); return; } } else { f.no = 0; f.r0 = rs; } } else f.r0 = rs; f.m0 = m;
      if (rs > low) set(Math.max(low, Math.min(rs - .125, step8(rs * Math.max(.72, Math.sqrt(.024 / m)))))); else if (m > .036 && W.q > .35) { W.q = Math.max(.35, W.q - .16); W.resize(); }
    } else { f.m0 = f.no = 0; if (m > .0178) { f.good = 0; return; } if (++f.good < 4 || f.T < f.stop) return; f.good = 0; if (W.q < 1) { W.q = Math.min(1, W.q + .16); W.resize(); f.up = f.T; } else if (rs < top) { set(Math.min(top, rs + .125)); f.up = f.T; } }
  };
  /* a slow device shows fewer pictures, but the game never runs in slow motion: the missed time is caught up in small steps and only the last one is drawn */
  let cost = 0; const loop = t => {
    requestAnimationFrame(loop); const raw = (t - last) / 1000; last = t; if (raw <= 0) return; if (G.manual || G.other) return; pace(raw);
    const dt = raw > .5 ? .1 : Math.min(raw, cost > 25 ? .1 : .25), n = cost > 25 ? 1 : Math.ceil(dt / .051); for (let i = 1; i <= n; i++) { const a = performance.now(); try { G.frame(dt / n, i < n); } catch (e) { console.error(e); } if (i < n) cost += (performance.now() - a - cost) * .1; } if (n < 2) cost *= .995;
  };
  /* A tablet that runs out of memory takes the picture away from the page. Usually it comes back by itself; if not, the game is saved already and starts again with one tap */
  { const v = $('view'); let tm = 0; if (v) { v.addEventListener('webglcontextlost', e => { e.preventDefault(); try { G.save(); } catch (x) { } clearTimeout(tm); tm = setTimeout(() => { if (document.hidden || !W.R || !W.R.getContext().isContextLost()) return; const o = document.createElement('div'); o.id = 'lost9'; o.style.cssText = 'position:fixed;inset:0;z-index:99;display:grid;place-items:center;padding:20px;background:rgba(48,28,56,.7)'; o.innerHTML = '<div class="md n"><h2>Ein kurzes Nickerchen</h2><p class="mut" style="margin:8px 0 16px">Dein Gerät hat den Speicher kurz für etwas anderes gebraucht. Dein Spiel ist gespeichert.</p><button class="b t w">Weiterspielen</button></div>'; o.querySelector('button').onclick = () => { nap = 1; note(); location.reload(); }; document.getElementById('lost9') || document.body.append(o); }, 5000); }); v.addEventListener('webglcontextrestored', () => { clearTimeout(tm); const o = document.getElementById('lost9'); if (o) o.remove(); W.fresh(); }); } }
  addEventListener('resize', () => W.resize()); let hid = 0; document.addEventListener('visibilitychange', () => { if (document.hidden) { G.save(); hid = G.clock(); } else if (hid && live && UI.wake && G.keep.mine) { const ms = G.clock() - hid; hid = 0; if (ms > 12e5) UI.wake(ms); } if (!document.hidden) note(); }); addEventListener('pagehide', () => { G.save(); note(1); }); addEventListener('pageshow', e => { if (e.persisted) { left9 = 0; note(); } });
  const start = async () => {
    { const l = lean(); if (was && !was.out && !was.hid && Date.now() - was.at < 12e5) { wrJ(NAPS, [...l, Date.now()].slice(-8)); lean(); } }
    W.init($('view')); UI.bind(); $('bootbar').style.width = '35%'; G.newGame(); let has = false; const c = await G.keep.best(local());
    if (c) try { G.unpack(c); has = G.S().started; await Promise.race([G.relang(), new Promise(r => setTimeout(r, 3000))]); } catch (e) { G.newGame(); } G.resetAgents(); W.fresh(); applyQ(); $('bootmsg').textContent = 'Die Katzen werden gebürstet'; $('bootbar').style.width = '80%'; const t0 = performance.now(); await W.warm(); G.warmMs = performance.now() - t0; $('bootbar').style.width = '100%'; requestAnimationFrame(loop); const w9 = has && again(); if (w9) goOn(w9); else UI.start(has ? G.S() : null);
    if (!has) { const t1 = performance.now(); while (W.portraitsPending() && performance.now() - t1 < 4000) await new Promise(r => setTimeout(r, 60)); }
    { const k = document.querySelector('#boot .kl'); if (k) { k.classList.remove('load'); k.classList.add('done'); } $('bootmsg').textContent = 'Geschafft!'; } setTimeout(() => { $('boot').style.opacity = 0; setTimeout(() => { const b = $('boot'); if (b) b.remove(); }, 420); }, 1250); if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => W.resign(1));
  };
  start();
}
