/* Somebody rings. The player opens the door; is the door open already, people ring, wait a little and walk in. When the camera is somewhere else a bell bubble sits at the edge of the
   screen, exactly where the door is. Nobody is ever sent away: after the third ring they find out that the door is not locked.
   Used by js/folk.js: yield* G.bell9.wait(scene) stands in Scene.toDoor() between the bell and the step inside. Nothing is saved. */
{
  const { rnd, pick, clamp } = G.util, W = G.world, Y = W.play, UI = G.ui, F = G.folk, H = G.house, S = () => G.S(), ic = G.ic, snd = k => G.emit('sound', k), X = G.bell9 = {}, DOOR = [2.5, 1.05, 4.15];
  let D = null; X.now = () => D;
  const wide = () => !!H.yard() && !S().doors['living|yard'], esc = s => UI.h.esc(s);
  const deck = {}, say = (k, l) => { let b = deck[k]; if (!b || !b.length) b = deck[k] = l.map((_, i) => i).sort(() => Math.random() - .5); return l[b.pop()]; };
  const THX = ['Oh, hallo! Danke schön.', 'Da bist du ja. Wie schön.', 'Was für eine freundliche Tür.', 'Danke. Was für eine schöne Klingel du hast.', 'Hallo! Ich habe gerade die Blumen gezählt.', 'Ah, es ist jemand zu Hause.'];
  const OPEN = ['Die Tür ist offen. Ich komme rein!', 'Hallo? Ich komme einfach rein, ja?', 'Klopf, klopf. Die Tür ist ja offen.', 'Jemand zu Hause? Ich höre Schnurren.'];
  const LATE = ['Es ist nicht mal abgeschlossen. Ich komme rein!', 'Hallo? Ich mache mir selbst auf.', 'Keiner hört mich. Die Katzen schon. Ich komme rein.', 'Ich probiere mal die Klinke. Oh, sie geht auf.'];
  /* how the cats take it: everybody listens, the brave ones run to the door, the shy ones would rather be somewhere else */
  const cats = n => {
    const G9 = G.move9; let go = 0, off = 0; for (const c of S().cats) {
      const a = G.agents.get(c.id); if (!a || c.away || c.pen || a.st !== 'do' || a.hide || a.k === 'sleep' && n < 2 && Math.random() < .6) continue; const d = Math.hypot(a.x - DOOR[0], a.z - 3); if (d > 13) continue; a.look = DOOR; a.lk9 = 1; setTimeout(() => { if (a.look === DOOR) a.look = null; }, 2600 + Math.random() * 2600);
      if (a.y > .02 || !['idle', 'loaf', 'lounge', 'groom', 'watch'].includes(a.k) || d > 8.5 || G.age(c) < 2) continue; const t = c.traits || [];
      if (t.includes('shy') && off < 2 && d < 5.5) { const q = H.nook(a, -5.4 + rnd(-.8, .8), -2.4 + rnd(-.8, .8), .25); if (q) { off++; G9.go(a, q[0], q[1], 'crouch', { dur: rnd(3, 6), face: [DOOR[0], DOOR[2]], v: 1.6 }); } }
      else if (go < 3 && n === 1 && (t.includes('curious') || t.includes('cuddly') || t.includes('playful') || Math.random() < .3)) { const q = H.nook(a, DOOR[0] + rnd(-1.3, 1.1), rnd(1.6, 2.5), .22); if (q) { go++; G9.go(a, q[0], q[1], 'sit', { dur: rnd(5, 9), face: [DOOR[0], DOOR[2]], v: 1.5 }); if (go === 1 && Math.random() < .5) G.audio.say && G.audio.say(c, 'trill', .4); } }
    }
  };
  const ring = n => { D.n = n; D.rt = performance.now(); cats(n); draw(); if (el) { el.classList.remove('rg'); void el.offsetWidth; el.classList.add('rg'); } };
  X.wait = function* (s) {
    const P = s.P, d = D = { s, P, t: 0, n: 1, open: 0, wide: wide() }; const until = sec => { let u = 0; return dt => { u += P.o.visible ? dt : dt / 1.7; s.t -= dt; /* out of sight people move faster, but they wait just as long */ if (d.wide !== wide()) { if (wide()) d.open = 1; d.wide = wide(); } return d.open || u > sec; }; };
    try {
      ring(1); const T = d.wide ? [[3.2, 0], [3.6, 0]] : [[4.5, 0], [6, 1], [0, 2], [5, 0], [7, 1], [0, 2], [5, 0], [6, 0]];
      for (const [sec, k] of T) { if (d.open) break; if (k === 2) { yield P.bell(); s.t -= .95; if (!d.open) ring(d.n + 1); continue; } if (k === 1) P.look(DOOR[0] - 1.6, 1.2, 3.9); else P.look(DOOR[0], 1.3, 3); yield until(sec); }
      if (!d.open) { yield P.say(say(d.wide ? 'o' : 'l', d.wide ? OPEN : LATE), 1.9); }
      else if (d.by) { if (!F.still9) P.wave(); P.say(say('t', THX), 1.7); W.burst('heart', P.x, 1.5, P.z, 3, { s: .16, g: -.12 }); G.addXp(4, 'Visitors'); S().stats.opened = (S().stats.opened || 0) + 1; yield .7; }
    } finally { if (D === d) { D = null; draw(); } }
  };
  X.open = () => { if (!D || D.open) return false; D.open = 1; D.by = 1; snd('latch'); setTimeout(() => snd('creak'), 160); D.P.in1 = 1; draw(); return true; };
  /* the door itself and the person in front of it can be tapped as well */
  { const t0 = Y.doorTap; Y.doorTap = k => { if (D && k === 'living|yard') { if (D.wide || X.open()) { if (D && D.wide) X.open(); return; } } return t0(k); }; }
  { const T = W.town, t0 = T && T.tap; if (T) T.tap = e => { if (D && !D.open) { const p = W.screen(D.P.x, .95, D.P.z), q = W.screen(D.P.x, 1.7, D.P.z), r = Math.max(30, Math.abs(p[1] - q[1])); if (Math.hypot(p[0] - e.clientX, p[1] - e.clientY) < r) { X.open(); return true; } } return t0 ? t0.call(T, e) : false; }; }

  /* ---------- the bubble ---------- */
  const css = document.createElement('style'); css.textContent = `#bell9{position:fixed;left:0;top:0;z-index:7;display:flex;align-items:center;gap:9px;padding:5px;border-radius:36px;background:var(--pap);color:var(--ink);box-shadow:0 6px 22px rgba(59,39,66,.32);font:600 16px/1.15 Fredoka,sans-serif;text-align:left;will-change:transform;-webkit-tap-highlight-color:transparent}#bell9 .fc{position:relative;display:block;width:54px;height:54px;flex:none}#bell9 .fc img{width:54px;height:54px;border-radius:50%;object-fit:cover;background:#f6e6cf;display:block}#bell9 .bl{position:absolute;right:-5px;bottom:-4px;width:27px;height:27px;border-radius:50%;background:var(--but);color:#4a2f10;display:grid;place-items:center;box-shadow:0 0 0 2.5px var(--pap);transform-origin:50% 10%}#bell9 .bl .ic{width:17px;height:17px}#bell9 .ln{width:54px;height:54px;border-radius:50%;background:#f6e6cf;color:#8a5a34;display:grid;place-items:center}#bell9 .ln .ic{width:32px;height:32px}#bell9 b{display:block;font-weight:600;padding-right:14px;max-width:190px}#bell9 small{display:block;font:600 13px/1.2 Nunito,sans-serif;color:var(--mut)}
#bell9 .ar{position:absolute;left:50%;top:50%;width:0;height:0;pointer-events:none}#bell9 .ar::after{content:"";position:absolute;left:33px;top:-11px;border:11px solid transparent;border-left:15px solid var(--pap);border-right:0;filter:drop-shadow(2px 2px 2px rgba(59,39,66,.18))}#bell9.in .ar{display:none}#bell9:not(.in) .tx{display:none}#bell9.in::after{content:"";position:absolute;left:50%;bottom:-9px;margin-left:-10px;border:10px solid transparent;border-top-color:var(--pap);border-bottom:0}
#bell9::before{content:"";position:absolute;inset:0;border-radius:36px;box-shadow:0 0 0 3px var(--but);opacity:0;pointer-events:none}#bell9.rg::before{animation:bw9 1s ease-out 2}#bell9.rg .bl{animation:br9 .9s ease-in-out 2}@keyframes bw9{0%{opacity:.9;transform:scale(1)}100%{opacity:0;transform:scale(1.35)}}@keyframes br9{0%,100%{transform:rotate(0)}15%{transform:rotate(24deg)}35%{transform:rotate(-20deg)}55%{transform:rotate(14deg)}75%{transform:rotate(-8deg)}}
body.ring9 #atdoor,body.clinic #bell9,body.job #bell9,body.camera #bell9,body.build #bell9{display:none!important}@media(max-width:600px){#bell9 .fc,#bell9 .fc img,#bell9 .ln{width:48px;height:48px}#bell9 .ar::after{left:30px}}@media(prefers-reduced-motion:reduce){#bell9.rg::before,#bell9.rg .bl{animation:none}}`; document.head.append(css);
  /* the visitor has gone, the door is still open: the same bubble offers to close it, for a while. Nobody has to */
  let L9 = null; X.left = () => { L9 = { t: performance.now() }; draw(); }; G.on('door', ({ k, shut }) => { if (L9 && k === 'living|yard' && shut) { L9 = null; draw(); } });
  let el = null, key = ''; const tap = () => { if (!D && !L9) return; const shut9 = () => { if (!L9) return; L9 = null; if (!G.S().doors['living|yard']) { Y.doorTap('living|yard'); W.burst('puff', DOOR[0], .5, 3.9, 5, { s: .14, g: 0 }); } draw(); };
    if (el.classList.contains('in')) { if (D) X.open(); else shut9(); return; } if (!D) setTimeout(shut9, 750); /* one tap is enough: the view goes to the door, and it closes */ snd('tap'); if (UI.p) UI.close(); W.setFocus && W.focus && W.setFocus(0); W.goto(2.2, 3.7, 8.6); };
  const draw = () => {
    const by = !!D && !D.open, on = by || !!L9; document.body.classList.toggle('ring9', on); if (!on) { if (el) { el.remove(); el = null; key = ''; } return; } if (!el) { el = document.createElement('button'); el.id = 'bell9'; el.onclick = tap; el.style.visibility = 'hidden'; document.body.append(el); }
    if (!by) { if (key === 'left') return; key = 'left'; el.classList.remove('rg'); el.setAttribute('aria-label', 'Haustür schließen'); el.innerHTML = `<span class="ar"></span><span class="fc dr"><span class="ln">${ic('door9')}</span></span><span class="tx"><b>Tür schließen</b><small>Der Besuch ist vorbei</small></span>`; return; } const o = D.s.o, k = o.id; if (k === key) return; key = k; const p = F.pic(o.who, o.look), n = UI.h.esc(o.who); el.setAttribute('aria-label', `${o.who} ist an der Tür`); el.innerHTML = `<span class="ar"></span><span class="fc"><img data-p="${p.k}" src="${p.url}" alt=""><span class="bl">${ic('bell')}</span></span><span class="tx"><b>${D.wide ? 'Herein sagen' : 'Öffne die Tür'}</b><small>${n}</small></span>`;
  };
  const V = new THREE.Vector3(); const place = () => {
    if (!el) return; if (L9 && !D && performance.now() - L9.t > 45000) { L9 = null; draw(); return; } if (UI.busy || UI.live === false || W.play.scene) { el.style.visibility = 'hidden'; return; } const w = innerWidth, h = innerHeight, cam = W.C, sm = w < 600 ? 29 : 32; V.set(DOOR[0], 1.75, DOOR[2]).applyMatrix4(cam.matrixWorldInverse); const back = V.z > 0; V.applyMatrix4(cam.projectionMatrix); let x = (V.x + 1) / 2 * w, y = (1 - V.y) / 2 * h; if (back) { x = w - x; y = h + 400; }
    let L = 12, R = w - 12, T = w < 900 ? 112 : 74, B = h - (w < 900 ? 100 : 92); const pn = document.getElementById('panel'); if (pn && !pn.hidden) { const r = pn.getBoundingClientRect(); if (r.width > w * .6) { if (r.top > h * .28) B = Math.min(B, r.top - 8); } else if (r.left > w * .4) R = Math.min(R, r.left - 10); else L = Math.max(L, r.right + 10); }
    const bw = el.offsetWidth, bh = el.offsetHeight, inn = x > L + 24 && x < R - 24 && y > T + bh + 10 && y < B - 10; if (inn !== el.classList.contains('in')) { el.classList.toggle('in', inn); return place(); }
    if (inn) { const px = clamp(x - bw / 2, L, R - bw), py = y - bh - 12; el.style.transform = `translate(${px.toFixed(1)}px,${py.toFixed(1)}px)`; } else { const mx = (L + R) / 2, my = (T + B) / 2, dx = x - mx, dy = y - my, hw = (R - L) / 2 - sm - 12, hh = (B - T) / 2 - sm - 12, k = Math.min(1, 1 / Math.max(Math.abs(dx) / hw, Math.abs(dy) / hh, 1e-3)), cx = mx + dx * k, cy = my + dy * k; el.style.transform = `translate(${(cx - sm).toFixed(1)}px,${(cy - sm).toFixed(1)}px)`; el.firstChild.style.transform = `rotate(${Math.atan2(y - cy, x - cx).toFixed(3)}rad)`; } el.style.visibility = '';
  };
  { const u0 = W.update; W.update = (dt, dry) => { u0(dt, dry); if (!dry && el) place(); }; }
}
