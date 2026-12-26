/* The two taxis: Arthur drives to the vet, Juno drives to Splash Paws. Somebody comes, meets the cat, takes it along and brings it home again.
   The rules of the game do not depend on the pictures: c.away = { till, what, wait: 1 (not picked up yet), home: 1 (done, on the way back) }.
   If nobody can see a scene, if it is cut short or the game was closed meanwhile, the cat simply comes home (sim.js asks G.taxi.hold first). */
{
  const F = G.folk, W = G.world, H = G.house, UI = G.ui, S = () => G.S(), { esc, pic, cst } = UI.h, { rnd, clamp, pick } = G.util, ic = G.ic, E = G.taxi = {};
  const WHO = w => w === 'phys' ? 'Juno' : 'Arthur', BOX = { Arthur: ['#8fd0c4', '#4b8371'], Juno: ['#3f8f9b', '#ffd25e'] }, mem = () => S().tx9 || (S().tx9 = { Arthur: [0, 0], Juno: [0, 0] });
  const jobs = new Map(), jobOf = c => jobs.get(c.id), show = () => F && UI.live !== false && (S().set.vis9 ?? 2) > 0, fill = (t, c) => t.replace(/\{n\}/g, c.name);
  /* every line once, before one comes again */
  const deck = {}, draw = (k, l) => { let d = deck[k]; if (!d || !d.length) { d = deck[k] = l.map((_, i) => i); for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rnd(i + 1)); [d[i], d[j]] = [d[j], d[i]]; } } return l[d.pop() % l.length]; };
  const TX = {
    Arthur: {
      hi: 'Good day. I am Arthur, the taxi for the small ones. I drive slowly and I brake for snails.',
      come: ['Taxi for {n}? The seat is warm already.', 'Good day. Somebody small has an appointment, I hear.', '{n}, your carriage. No pumpkin today, I am sorry.', 'I drove a bus for thirty years. {n} is better company.', 'Fresh mat in the box. I checked it twice.', 'No hurry, {n}. The doctor is still having tea.', 'Last week a parrot, today {n}. The parrot swore more.', 'The belt goes around the box. I am an old man, I check.', 'Rain is coming, says my knee. Let us go, {n}.', 'They gave me an air freshener. Tuna. I did not ask for it.', 'Somebody scratched a heart into my back seat. I left it there.', 'I brought a hot water bottle. For {n}. Mostly.'],
      night: ['Night shift. The streets are all ours, {n}.', 'Quietly now. The whole lane is asleep, except for us.'],
      tale: ['I used to drive the number 7 to the harbour. Cats ride quieter.', 'My own cat is called Ticket. I found her on the bus.', 'Ticket sleeps on my cap. That is why it looks like this.', 'I am learning to knit. Ticket is against it.', 'The scarf is finished. It is very short. Ticket has a scarf now.', 'Thirty years on the bus, and nobody ever purred.', 'They offered me a newer car. I said no. This one always starts.', 'Ticket turns ten on Sunday. There will be sardines.', 'The sardines went well. I am not allowed near the tin any more.', 'Between you and me, this lane is my favourite round.'],
      bye: ['Back before the tea is cold.', 'I will bring {n} home in one piece. I promise.', 'Wave, {n}. We wave when we leave.', 'We take the smooth road. It is longer, but it is smooth.'],
      heal: ['All better. {n} got a biscuit and asked for two.', 'The doctor says: rest, water, and being told how brave one was.', '{n} hissed once, politely. Then it was over.', 'Good as new. The doctor has a scratch, but a very small one.'], vac: ['One tiny pinch. {n} did not even blink. I did.', 'Done for two seasons. The doctor gave out a sticker. It is on my cap.', '{n} looked the doctor in the eye the whole time. Impressive.'], neuter: ['All done. A soft bed and a quiet evening, please.', '{n} is a little wobbly today. So am I, on Mondays.', 'It went well. {n} snored the whole way home.'],
      home: ['Home again. {n} knew the way by heart.', 'We heard the radio. {n} likes the weather report best.', 'Here we are. Somebody has been missed, I believe.'],
    },
    Juno: {
      hi: 'Hi! I am Juno from Splash Paws. Yes, the shoes squeak. They are always wet.',
      come: ['Hi {n}! Ready for wet socks?', 'The water has thirty degrees. I would jump in myself.', 'Towel, toy duck, {n}. Now I have everything.', 'My van smells of wet cat. I call it ocean breeze.', 'Small steps, warm water, big snack. No, small snack.', '{n}! The treadmill asked about you.', 'Come on, champion. The ducks are waiting.', 'I ran here from the car. Nine metres. A new record.', 'We have a new float. It looks like a shrimp.', 'No rush. A good stretch comes first.', 'Yesterday somebody fell asleep on the treadmill. It was running.', 'Lane two is free, and lane two is the warm one.'],
      night: ['Moonlight swimming, {n}! The best kind.', 'The pool is empty at night. All the ducks are yours.'],
      tale: ['I am training to swim across the lake. Do not tell my mum.', 'Eight lengths today. The duck won.', 'Twenty lengths! Then I lay on a towel for an hour.', 'The lake was cold. Arthur lent me his thermos.', 'Arthur says I drive too fast. I say he parks too slowly.', 'I was halfway across the lake. Then a swan looked at me.', 'The swan and I are friends now. It was about the bread.', 'I did it! The whole lake! A cat sat on the other side.', 'The cat from the lake is called Otter. She lives with me now.', 'Otter has her own lane at the pool. Lane one, of course.'],
      bye: ['We will be back, a little wetter.', 'Last one in the van is a kipper!', 'See you soon! We take the fast lane. Slowly.', 'I will send {n} back with soft fur.'],
      phys: ['Eleven minutes on the treadmill. {n} set the pace.', '{n} splashed me from head to toe. On purpose.', 'Strong legs today. And very dry looks.', 'Somebody chased the duck and forgot that it was sport.', '{n} is tired, clean and a little proud.', 'We did three rounds and one nap.'], fat: ['The scale smiled today. Only a little, but it smiled.', 'A few drops lighter. Keep going, {n}!', 'Nearly there. The waist is coming back.'], ideal: ['Ideal weight! We rang the pool bell for {n}!'], joint: ['The stiff legs run smoothly again. Warm water is magic.'],
      home: ['Special delivery, freshly dried!', 'Home again! {n} smells of ocean breeze.', 'Here is your swimmer. Please keep warm.'],
    },
  };
  E.TX = TX;
  const first = who => !mem()[who][0], hello = (who, c) => { const m = mem()[who], h = G.hour ? G.hour() : (S().day % 1) * 24 + 7, dark = (h % 24) > 21 || (h % 24) < 6, t = TX[who]; m[0]++; if (m[0] === 1) return t.hi; if (m[0] % 3 === 0 && m[1] < t.tale.length) return t.tale[m[1]++]; return fill(draw(who + (dark ? 'n' : 'c'), dark ? t.night : t.come), c); };

  /* ---------- orders ---------- */
  const DUR = w => S().rooms.spa ? .035 : .07, go = (c, w) => { c.away = { till: S().day + DUR(w), what: w }; G.emit('away', c); };
  E.price = (l, w) => l.reduce((s, c, i) => s + G.vetCost(c, w) + (i ? 5 : G.TAXI), 0);
  E.send = (l, w) => {
    l = l.filter(c => c && !c.away); if (!l.length) return false; if (!G.pay(E.price(l, w), 'Vet')) return false; const who = WHO(w), sc = show();
    for (const c of l) { G.unlist(c); if (c.pen && !sc) c.pen = 0; G.ev('vet'); if (sc) { c.away = { till: S().day + .5, what: w, wait: 1 }; const a = G.agents.get(c.id); if (a && !c.pen) { const k = c.away; c.away = null; G.callCat(c, 2.3 + rnd(-.8, .8), 1.4 + rnd(-.5, .4)); c.away = k; } } else go(c, w); }
    const n = l.map(c => c.name), nm = n.length > 1 ? n.slice(0, -1).join(', ') + ' and ' + n.at(-1) : n[0]; G.toast(sc ? `${who} is on the way to pick up ${nm}.` : w === 'phys' ? `${nm}: off to Splash Paws in the taxi.` : `${nm}: off to the vet in the taxi.`, 'info');
    if (sc) while (l.length) { const p = l.splice(0, 4); if (F.queue.length > 2) { p.forEach(c => go(c, w)); continue; } fetch(p, w); } return true;
  };
  { const v0 = G.vet; G.vet = (c, w) => c.away ? false : w === 'dna' ? v0(c, w) : E.send([c], w); }
  { const t0 = G.awayText; G.awayText = c => c.away && c.away.what === 'new' ? 'On the way to you' : c.away && c.away.wait ? 'Waiting for the taxi' : c.away && c.away.home ? 'On the way home' : t0(c); }

  /* the simulation asks before it lets a cat come home by itself; true: somebody takes care of it */
  E.hold = c => {
    const a = c.away; if (a.what === 'lost' || a.trip) return false; if (a.what === 'new') return G.callers.late(c); const id = jobOf(c); if (a.wait || a.home) { if (id && F.busy(id)) { a.till = S().day + .15; return true; } if (a.home) { c.away = { ...a, home: 0, done: a.done }; } return false; }
    if (a.quiet || !show() || F.queue.length > 2) return false; const who = WHO(a.what), q = F.queue.find(q => q.back9 && q.who === who && q.l.length < 4); a.home = 1; a.till = S().day + .4; if (q) { q.l.push(c); jobs.set(c.id, q.id); q.chip = nameChip(who, q.l, 1); return true; } bring([c], who); return true;
  };
  /* what the visit did, without words */
  const effect = c => { if (!c.away) return 'phys'; const w = c.away.what, f0 = c.w > 1.14, j0 = c.ill && c.ill.id === 'joints'; if (!c.away.done) { c.away.done = 1; if (w === 'phys') G.physDone(c, 0); else G.vetDone(c, w); } return w !== 'phys' ? w : j0 && !c.ill ? 'joint' : f0 && c.w <= 1.14 ? 'ideal' : f0 && rnd() < .6 ? 'fat' : 'phys'; };

  const nameChip = (who, l, b) => { const n = l.map(c => c.name).join(' and '); return b ? `${who} brings ${n} home` : `${who} is here for ${n}`; };
  const cam = who => { if (!first(who) || UI.p || UI.busy || W.tool !== 'hand') return; W.goto(3, 7.4, innerWidth < 900 ? 12.5 : 11.5); };
  const shy = c => c.traits && c.traits.includes('shy') || c.n.love < 38, dist = (a, x, z) => Math.hypot(a.x - x, a.z - z);
  const two = (P, s) => ({ x: P.x + .8, z: P.z + .12 });

  /* ---------- the taxi comes for one or two cats ---------- */
  const fetch = (l, w) => {
    const who = WHO(w), id = 'taxi' + G.S().day.toFixed(4) + l[0].id; for (const c of l) jobs.set(c.id, id);
    F.play({
      id, who, l, car: 'own', prio: 2, chip: nameChip(who, l), max: 240, *run(s) {
        const P = s.P, per = l.length > 2 ? 2 : 1, B = l.filter((c, i) => i % per === 0).map((c, i) => { const b = s.thing(F.carrier(...BOX[who])); s.car.hold(b, i); return b; }); cam(who); P.vm9 = who === 'Juno' ? 1.7 : 1.4; yield* s.arrive(); for (let i = 0; i < B.length; i++) yield* s.unload(B[i], i, i ? 'L' : 'R');
        const call = () => { for (const c of l) { const a = G.agents.get(c.id); if (a && a.st !== 'scene' && !c.pen && dist(a, 2.5, 2) > 3) { const k = c.away; c.away = null; G.callCat(c, 2.4 + rnd(-.9, .9), 1.3 + rnd(-.5, .4)); c.away = k; } } }; call();
        yield* s.toDoor({ call }); yield P.say(hello(who, l[0])); const X = P.x, Z = P.z; let into = null, nxt = null;
        for (let i = 0; i < l.length; i++) {
          const c = l[i], bi = Math.floor(i / per), b = B[bi], p = s.cat(c), fast = i > 0;
          if (i % per === 0) { if (bi) { yield into; into = null; yield [P.stand(), P.close(B[bi - 1])]; yield P.go(X - .1, Z - .95); yield P.face(X - 1.4, Z - 1.4); } yield P.put(P.x + .8, P.z + .1, -1.2, undefined, bi ? 'L' : 'R'); yield P.open(b); yield [P.face(P.x - 1.3, P.z - .55), P.kneel()]; nxt = null; }
          yield [into, nxt || p.to(P)]; into = null; if (!fast) { yield P.offer(p); yield p.pose('sniff', 1.1); if (shy(c)) { yield p.pose('crouch', .8); P.say(who === 'Juno' ? 'Easy. I have all the time in the world.' : 'There, there. Old Arthur does not bite.'); yield p.pose('crouch', 1.3); yield p.pose('sniff', 1); } yield p.pose('sit', .35); } else yield p.pose('sniff', .6);
          yield P.stroke(p, fast ? 1.1 : shy(c) ? 2.6 : 1.8); into = p.into(b); c.away = { till: S().day + .6, what: w, wait: 1, got: 1 }; nxt = i + 1 < l.length && (i + 1) % per ? s.cat(l[i + 1]).to(P) : null;
        }
        yield [into, P.stand()]; yield P.close(B.at(-1)); for (let i = B.length - 1; i >= 0; i--) { if (B.length > 1) yield P.go(B[i].x - .72, B[i].z + .1); yield P.take(B[i], i ? 'L' : 'R'); } yield P.face(P.x - .6, P.z - 2); P.say(fill(draw(who + 'b', TX[who].bye), l[0])); yield B.length > 1 ? P.nod(2) : P.wave(1.3);
        yield P.go(2.5, 3.4); for (let i = 0; i < B.length; i++) yield* s.stow(B[i], i); yield* s.leave();
      },
      end(s) { for (const c of l) { if (jobOf(c) === id) jobs.delete(c.id); if (s && s.S !== S() || !S().cats.includes(c)) continue; if (c.away && c.away.wait) go(c, w); } },
    });
  };
  /* ---------- and brings them home ---------- */
  const bring = (l, who) => {
    const id = 'home' + G.S().day.toFixed(4) + l[0].id; for (const c of l) jobs.set(c.id, id);
    F.play({
      id, who, l, back9: 1, car: 'own', prio: 3, chip: nameChip(who, l, 1), max: 240, *run(s) {
        const P = s.P; l = this.l || l; const L = l.slice(), per = L.length > 2 ? 2 : 1, B = L.filter((c, i) => i % per === 0).map((c, i) => { const b = s.thing(F.carrier(...BOX[who])); s.car.hold(b, i); return b; }); L.forEach((c, i) => s.cat(c).inside(B[Math.floor(i / per)])); P.vm9 = who === 'Juno' ? 1.7 : 1.4; yield* s.arrive(); for (let i = 0; i < B.length; i++) yield* s.unload(B[i], i, i ? 'L' : 'R'); yield* s.toDoor(); const X = P.x, Z = P.z;
        P.say(fill(draw(who + 'h', TX[who].home), L[0]));
        for (let i = 0; i < L.length; i++) {
          const c = L[i], bi = Math.floor(i / per), b = B[bi], p = s.cat(c); if (i % per === 0) { if (bi) { yield P.stand(); yield P.go(X - .1, Z - .95); yield P.face(X - 1.4, Z - 1.4); } yield P.put(P.x + .8, P.z + .1, -1.2, undefined, bi ? 'L' : 'R'); yield P.kneel(); yield P.open(b); }
          const k = effect(c); yield p.out(b); if (i % per === 0 && per > 1 && L[i + 1]) b.show(L[i + 1]); landed(c, k); if (!i || k === 'ideal' || k === 'joint' || i % per === 0) P.say(fill(draw(who + k, TX[who][k]), c)); yield p.pose('stretch', i ? 1.1 : 1.5); yield p.to(P); yield p.pose('sit', .3); yield P.stroke(p, i ? 1.1 : 2); if (k === 'ideal') { G.emit('hearts', c); yield P.laugh(1); }
          p.free(); s.cats = s.cats.filter(q => q !== p);
        }
        yield P.stand(); for (let i = B.length - 1; i >= 0; i--) { if (B.length > 1) yield P.go(B[i].x - .72, B[i].z + .1); yield P.close(B[i]); yield P.take(B[i], i ? 'L' : 'R'); } yield P.face(P.x - .6, P.z - 2); yield .25; yield B.length > 1 ? P.nod(2) : P.wave(1.2); yield P.go(2.5, 3.4); for (let i = 0; i < B.length; i++) yield* s.stow(B[i], i); yield* s.leave();
      },
      end(s) { for (const c of this.l || l) { if (jobOf(c) === id) jobs.delete(c.id); if (s && s.S !== S() || !S().cats.includes(c) || !c.away) continue; const k = effect(c); landed(c, k); G.emit('back', c); } },
    });
  };
  const landed = (c, k) => { c.away = null; c.n.love = Math.min(100, c.n.love + 2); G.toast(k === 'neuter' ? `${c.name} is home again, a little sleepy.` : k === 'vac' ? `${c.name} is home again, vaccinated for two seasons.` : k === 'heal' ? c.ill ? `${c.name} is home again. ${G.cure.MED[c.ill.id].n} for home came along.` : `${c.name} is home again and feels much better.` : k === 'joint' ? `${c.name} is home again. The joints feel fine.` : `${c.name} is home again, tired and proud.`, 'good', c.id); };
  /* nobody is busy with a waiting cat any more (the game was closed, or the visit was cut): it goes and comes by itself */
  let t9 = 0; G.on('tick9', () => 0); { const f0 = G.stepAgents; G.stepAgents = dt => { f0(dt); if ((t9 += dt) < 1) return; t9 = 0; const s = S(); if (!s) return; for (const c of s.cats) { const a = c.away; if (a && a.what === 'new') { G.callers.late(c); continue; } if (!a || !a.wait && !a.home || jobOf(c) && F.busy(jobOf(c))) continue; if (a.wait) go(c, a.what); else a.till = 0; } }; }

  /* ---------- the question before: go along, or send with the taxi? ---------- */
  let Q = null; const others = (c, w) => S().cats.filter(o => o !== c && !o.away && !o.preg && (w === 'phys' ? o.w > 1.14 && !G.physErr(o) : w === 'vac' ? o.vac <= S().day - 14 && !o.ill && G.age(o) > 2 : w === 'heal' ? !!o.ill && !o.ill.v && o.ill.id !== 'tick' : false)).slice(0, 12);
  const NM = { phys: 'Splash Paws', heal: 'the vet', vac: 'the vet', neuter: 'the vet' };
  const ask = () => {
    const c = Q.c, w = Q.w, who = WHO(w), l = [c, ...Q.l], o = others(c, w), p = F.pic(who), pay = E.price(l, w), one = G.vetCost(c, w), more = { phys: 'You choose the pace in the water. With gentle hands up to twice as much weight goes, and there is love and experience.', heal: 'You hold the paw. Brings love, trust and experience.', vac: 'You hold the paw. Brings love, trust and experience.', neuter: 'You hold the paw. Brings love, trust and experience.' }[w];
    UI.modal(`<h2>${esc(c.name)} to ${NM[w]}</h2><div class="tx9"><button class="tx9b" data-a="tx9go" ${S().coins < one ? 'disabled' : ''}><span class="tx9p">${ic('box', 'l')}</span><span class="gr"><b>Go along</b><small>${more}</small></span>${cst(one)}</button><button class="tx9b" data-a="tx9send" ${S().coins < pay ? 'disabled' : ''}><span class="tx9p"><img data-p="${p.k}" src="${p.url}" alt=""></span><span class="gr"><b>Send with ${who}</b><small>${who === 'Juno' ? 'Juno rings, takes the cat to the pool and brings it home. It helps with weight and stiff joints, only slower.' : 'Arthur rings, drives to the vet and brings the cat home. It helps just as well.'}</small></span>${cst(pay)}</button></div>${o.length ? `<h3 class="sec" style="text-align:left">${w === 'phys' ? 'Who else could use some sport?' : w === 'vac' ? 'Who else needs a vaccination?' : 'Who else feels unwell?'}</h3><div class="tx9l">${o.map(k => `<button class="tx9c ${Q.l.includes(k) ? 'on' : ''}" data-a="tx9add:${k.id}" aria-pressed="${Q.l.includes(k)}">${pic(k, 's')}<span>${esc(k.name)}</span></button>`).join('')}</div><p class="sz mut" style="margin:6px 0 0">${Q.l.length ? `${who} takes ${l.length} cats. Every further cat costs only 5 coins for the ride.` : `${who} can take them along. Every further cat costs only 5 coins for the ride.`}</p>` : ''}<div class="act"><button class="b g" data-a="tx9no">Not now</button></div>`, 'n');
  };
  E.ask = (c, w) => { const e = c.away ? G.awayText(c) : w === 'phys' ? G.physErr(c) : ''; if (e) { G.toast(e + '.', 'info'); G.emit('sound', 'no'); return; } if (S().coins < G.vetCost(c, w)) { G.toast(`${w === 'phys' ? 'Splash Paws' : 'The vet'} asks for ${G.money(G.vetCost(c, w))} coins. Sell something first.`, 'bad'); G.emit('sound', 'no'); return; } Q = { c, w, l: [] }; ask(); };
  Object.assign(UI.A, { tovet: (id, w) => { const c = G.cat(+id); UI.shut(); if (c) E.ask(c, w); }, tx9go: () => { const q = Q; Q = null; UI.shut(); if (q) W.play.vet(q.c, q.w); }, tx9send: () => { const q = Q; Q = null; UI.shut(); if (!q) return; if (E.send([q.c, ...q.l], q.w)) UI.close(); }, tx9add: id => { const c = G.cat(+id); if (!Q || !c) return; Q.l = Q.l.includes(c) ? Q.l.filter(x => x !== c) : [...Q.l, c]; G.emit('sound', 'soft'); ask(); }, tx9no: () => { Q = null; UI.shut(); } });
  { const st = document.createElement('style'); st.textContent = `.tx9{display:grid;gap:10px;margin-top:14px}.tx9b{display:flex;align-items:center;gap:13px;text-align:left;padding:12px 14px;border-radius:20px;background:#fff;box-shadow:0 2px 0 rgba(59,39,66,.13),0 0 0 1.5px rgba(59,39,66,.08);color:var(--ink);font:inherit}.tx9b:active{transform:translateY(1px)}.tx9b[disabled]{opacity:.5}.tx9b b{display:block;font-size:18px}.tx9b small{display:block;font-size:14px;line-height:1.3;opacity:.8;margin-top:2px}.tx9b .gr{flex:1;min-width:0}.tx9p{width:62px;height:62px;border-radius:50%;background:#f6e6cf;flex:none;display:grid;place-items:center;overflow:hidden}.tx9p img{width:100%;height:100%;object-fit:cover}.tx9l{display:flex;flex-wrap:wrap;gap:8px}.tx9c{display:flex;align-items:center;gap:7px;padding:4px 13px 4px 4px;min-height:44px;border-radius:24px;background:#fff;box-shadow:0 0 0 1.5px rgba(59,39,66,.12);font:600 15px/1.1 inherit;font-family:inherit;color:var(--ink)}.tx9c .av{width:36px;height:36px}.tx9c.on{background:#2a8a82;color:#fff;box-shadow:none}@media(max-width:480px){.tx9b{padding:10px 11px;gap:10px}.tx9p{width:52px;height:52px}}`; document.head.append(st); }
}
