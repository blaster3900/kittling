/* The doorstep: cats from the neighbourhood who only come while nobody is watching. What waits on the step decides who comes.
   And the kittens: an expecting cat waits for you, so that a litter is what you come home to. No graphics in here. */
{
  const { rnd, ri, pick, clamp, wpick } = G.util, S = () => G.S(), F = () => G.lf(), HR = 36e5, L = G.life;

  /* what can stand on the step, and what can be in the bowl */
  G.STEPT = [
    { id: 'box', n: 'Cardboard box', i: 'box9', d: 'Fits every cat, says every cat.' }, { id: 'cush', n: 'Cushion', i: 'cush9', d: 'For guests with standards.' },
    { id: 'wool', n: 'Wool basket', i: 'wool9', cost: 8, d: 'Thinkers and knitters.' }, { id: 'pot', n: 'Warm flower pot', i: 'pot9', cost: 10, d: 'Small ones, shy ones, spotted ones.' },
    { id: 'crate', n: 'Fish crate', i: 'crate9', cost: 14, d: 'Smells of harbour.' }, { id: 'lamp', n: 'Little lantern', i: 'lamp9', cost: 18, d: 'For those who come late.' },
    { id: 'brol', n: 'Umbrella', i: 'brol9', cost: 22, d: 'For travellers in any weather.' }, { id: 'chair', n: 'Bero’s old chair', i: 'chair9', cost: 40, lvl: 9, d: 'It creaks as if somebody had just got up.' },
  ];
  G.STEPB = [{ id: 'kib', n: 'Dry food', i: 'kib9', d: 'Costs nothing' }, { id: 'fish', n: 'Fish bites', i: 'fish9', k: 'treat', c: 2, d: '2 treats' }, { id: 'broth', n: 'Warm broth', i: 'broth9', k: 'herb', c: 1, d: '1 herb' }];
  G.STEPI = Object.fromEntries(G.STEPT.map(x => [x.id, x]));

  /* r: 1 comes easily, 2 is choosy, 3 only comes for the right thing. w: part of the day. sea: only while the lane celebrates */
  const V = (id, n, breed, sex, r, t, b, g, o, l, m) => ({ id, n, breed, sex, r, t, b, g, w: '', ...o, l, m });
  G.VIS = [
    V('biscuit', 'Captain Biscuit', 'dsh', 'm', 1, 'box', 'kib', { O: ['O', 'Y'], D: ['D', 'D'], S: ['S', 's'], T: ['Mc', 'mc'] }, {}, ['Inspected the box, sat down in it and declared it his.', 'He says it is from a battleship. It says: Harbour Café.', 'He has started to leave his hat here. He does not own a hat. He means it.'], ['anchor', 'A bent anchor pin']),
    V('socks', 'Socks', 'dsh', 'm', 1, 'cush', 'kib', { O: ['o', 'Y'], B: ['B', 'B'], D: ['D', 'D'], A: ['a', 'a'], S: ['S', 's'] }, {}, ['Four white socks, all of a different length.', 'It fits nobody. He looks very pleased about it.', 'He waits right at the door now, in case it opens by itself.'], ['mitten', 'A very small mitten']),
    V('wednesday', 'Wednesday', 'dsh', 'f', 1, 'box', 'fish', { O: ['o', 'o'], B: ['B', 'B'], D: ['D', 'D'], A: ['a', 'a'], S: ['s', 's'] }, {}, ['It was a Tuesday. She did not mind.', 'It says “Tuesday”. She has crossed it out.', 'She comes on all days now, except Wednesdays.'], ['paper', 'A page from a calendar']),
    V('marmalade', 'Marmalade Jones', 'dsh', 'm', 1, 'pot', 'kib', { O: ['O', 'Y'], D: ['D', 'D'], S: ['s', 's'], T: ['mc', 'mc'] }, { w: 'day' }, ['Smelled of toast. Nobody knows why.', 'There is still a little marmalade in it. There always is.', 'He saves you the sunny half of the step.'], ['spoon', 'A sticky spoon']),
    V('tilda', 'Tilda Twostep', 'dsh', 'f', 1, 'cush', 'broth', { O: ['O', 'o'], D: ['D', 'D'], S: ['s', 's'], A: ['a', 'a'] }, {}, ['Came, left, came back, and pretended it was the first time.', 'She won it at a dance. The dance was in a barn. She was alone.', 'She has taught your doormat two steps.'], ['ribbon', 'A dancing ribbon']),
    V('noodle', 'Noodle', 'sia', 'm', 1, 'box', 'broth', {}, {}, ['Long, thin and full of opinions.', 'One way, to nowhere in particular. He kept it as a promise.', 'He tells you about his day now. All of it.'], ['ticket', 'A bus ticket, one way']),
    V('gustav', 'Gustav the Round', 'exo', 'm', 1, 'cush', 'fish', {}, {}, ['The cushion has a new shape now.', 'He never goes to dinner without it.', 'He leaves you the last bite. That has never happened before.'], ['cup', 'A dessert cup, licked clean']),
    V('twig', 'Twig', 'mun', 'm', 1, 'pot', 'kib', {}, {}, ['The step was too high, so he took a run at it. Twice.', 'He carried it through three gardens. It is longer than he is.', 'He can do the step in one go now. He wants you to watch.'], ['stick', 'A very good stick']),
    V('fisher', 'Old Fisher', 'dsh', 'm', 1, 'crate', 'fish', { O: ['o', 'Y'], B: ['B', 'B'], D: ['D', 'D'], A: ['A', 'A'], T: ['mc', 'mc'], S: ['S', 'S'] }, { w: 'dawn' }, ['Sat facing the sea, which is eleven kilometres away.', 'He carved it himself, with one tooth.', 'He says you would have made a decent sailor.'], ['fishb', 'A wooden fish']),
    V('pip', 'Pip', 'sga', 'f', 1, 'wool', 'kib', {}, {}, ['So small that the bowl looked worried.', 'The face was drawn by somebody with very small paws.', 'She sleeps in your shoe now. It is still your shoe, she says.'], ['acorn', 'An acorn with a face']),
    V('gingertea', 'Ginger Tea', 'dlh', 'f', 1, 'cush', 'broth', { O: ['O', 'O'], D: ['D', 'D'], S: ['s', 's'] }, { w: 'dawn' }, ['Arrived with the first light and steamed gently.', 'She was saving it for somebody who gets up early.', 'She moves over when you sit down. There is no higher honour.'], ['leaf', 'Three dry leaves in a twist of paper']),
    V('stub', 'Stub', 'mnx', 'm', 1, 'crate', 'kib', {}, {}, ['No tail, no complaints.', 'He has looked for the other half for years. Then he forgot of what.', 'He wags what he has.'], ['rope', 'Half a rope']),

    V('zaza', 'Madame Zaza', 'per', 'f', 2, 'cush', 'fish', { W: ['W', 'w'] }, { w: 'eve' }, ['Would not sit until the cushion had been turned round.', 'She lost the other one in 1974, she says. She is four.', 'She asked when breakfast is served. She was not asking about tonight.'], ['pearl', 'One pearl earring']),
    V('crumb', 'Professor Crumb', 'bsh', 'm', 2, 'wool', 'broth', { D: ['d', 'd'], A: ['a', 'a'], O: ['o', 'Y'] }, {}, ['Read the label on the wool twice, then slept on it.', 'It is the left half. He only reads left pages.', 'He has corrected the spelling on your door sign.'], ['lens', 'Half a pair of glasses']),
    V('midnight', 'Mister Midnight', 'bom', 'm', 2, 'lamp', 'fish', {}, { w: 'night' }, ['Two yellow eyes. The rest of him came later.', 'He found it on a roof. It was shining, so he brought it down.', 'He walks you home at night. You are already home. He is thorough.'], ['moon', 'A button like a moon']),
    V('boris', 'Boris from the Harbour', 'mco', 'm', 2, 'crate', 'fish', { A: ['A', 'A'], O: ['o', 'Y'], D: ['D', 'D'] }, {}, ['Needed two trips to bring all of himself.', 'Nobody can open it. He tied it by accident.', 'The step is too small for him. He says it is just right.'], ['mast', 'A flag from a very small ship']),
    V('duchess', 'The Duchess of Dell', 'rag', 'f', 2, 'chair', 'fish', {}, { w: 'eve' }, ['Looked at the house the way one looks at a dress.', 'The box is locked. The key is locked inside.', 'She has told everybody that this is her summer house.'], ['key', 'A key without a lock']),
    V('button', 'Button', 'fol', 'f', 2, 'wool', 'kib', {}, {}, ['Listened to you through the door, with both ears folded.', 'It is from a coat that somebody loved for a long time.', 'She brings you buttons. You have no idea where they come from. Check your coat.'], ['button', 'A button from a coat']),
    V('ash', 'Ash', 'rus', 'm', 2, 'pot', 'broth', {}, { w: 'night' }, ['Left one paw print, exactly in the middle.', 'He put it down, stepped back, and looked at you until you had seen it.', 'He sat with his back to you. That means he trusts you.'], ['pebble', 'A smooth grey stone']),
    V('maestro', 'Maestro', 'sib', 'm', 2, 'lamp', 'broth', { S: ['S', 's'], A: ['a', 'a'], O: ['o', 'Y'], D: ['D', 'D'] }, { w: 'eve' }, ['Sat very straight and waited for applause.', 'It has no clapper. He says the silence is the best part.', 'He conducts the birds from your fence. They are improving.'], ['bell', 'A bell that does not ring']),
    V('compass', 'Compass', 'aby', 'm', 2, 'brol', 'kib', {}, {}, ['Came in from the west, shook twice, and left to the north.', 'It always points to a kitchen.', 'It points here now. He checked it three times.'], ['compass', 'A pocket compass']),
    V('puddle', 'Mrs. Puddle', 'nfc', 'f', 2, 'brol', 'fish', {}, {}, ['Brought the rain along and left it on your mat.', 'From a very good shower in April, she says.', 'She wipes her paws now. One of them.'], ['jar', 'A jar of rain']),
    V('curly', 'Curly Wurly', 'rex', 'm', 2, 'wool', 'fish', {}, {}, ['Went into the wool and was not found for an hour.', 'You could knit half a sock out of it. He would like the sock.', 'He looks like something you knitted yourself. He knows.'], ['mthread', 'A very curly thread']),
    V('shelly', 'Shelly', 'cur', 'f', 2, 'crate', 'broth', {}, {}, ['Her ears were listening to something behind her.', 'You can hear the sea in it, and somebody calling for dinner.', 'She listens to you even when you say nothing.'], ['shell', 'A shell with the sea in it']),
    V('dots', 'Dots', 'mau', 'f', 2, 'box', 'fish', {}, { w: 'day' }, ['Counted her spots. Then counted yours.', 'One of the spots is missing. She says it fell off here.', 'She let you count them. Forty-seven. Do not tell anybody.'], ['part', 'A domino, five and two']),
    V('ferry', 'Ticket Inspector Paul', 'van', 'm', 2, 'brol', 'broth', {}, { w: 'day' }, ['Looked at everybody’s paws and nodded.', 'It is valid on all doorsteps, first class.', 'He says you do not need a ticket any more.'], ['stamp', 'An official stamp']),

    V('rosetta', 'Rosetta', 'ben', 'f', 3, 'pot', 'fish', { T: ['Ro', 'Ro'] }, { w: 'dawn' }, ['Something with spots had watched the house from the hedge.', 'It does not grow anywhere near here. It is still green.', 'She sleeps on your step with both eyes closed. In the hedge she never did.'], ['lily', 'A flower from far away']),
    V('reginald', 'Sir Reginald Bare', 'sph', 'm', 3, 'lamp', 'broth', {}, { w: 'night' }, ['Sat as close to the lantern as a cat can without becoming one.', 'He was wearing it. He would like it back in winter.', 'He asked whether your bed is taken.'], ['hat', 'A knitted cap']),
    V('savanna', 'Kito', 'sav', 'm', 3, 'brol', 'fish', {}, { w: 'eve' }, ['The neighbours called it a leopard. It said thank you for the fish.', 'It is as long as your arm. He did not say from which bird.', 'He jumps over your fence only to jump back.'], ['feather', 'A long striped feather']),
    V('odette', 'Odette', 'kmn', 'f', 3, 'cush', 'broth', {}, { w: 'dawn' }, ['One eye looked at you. The other one looked at yesterday.', 'It shows a lane with eight lights. It is this one.', 'She looks at you with both eyes now.'], ['lamp9', 'A tiny painted lamp']),
    V('ember', 'Ember', 'dsh', 'm', 3, 'lamp', 'fish', { X: ['em', 'x'], A: ['a', 'a'], W: ['w', 'w'], S: ['s', 's'] }, { w: 'night', lvl: 8 }, ['The step was still warm in the morning.', 'It does not burn. It just remembers.', 'Your lantern lights itself when he comes.'], ['flame', 'A cold spark']),
    V('cosma', 'Cosma', 'dlh', 'f', 3, 'chair', 'fish', { X: ['gx', 'x'], W: ['w', 'w'], S: ['s', 's'] }, { w: 'night', lvl: 12 }, ['For a moment there were stars on the doorstep. Below the roof.', 'You can only see it when you do not look at it.', 'She curled up on the chair, and the sky above the house was one piece short.'], ['star', 'A bit of night sky']),
    V('silver', 'Somebody silver', 'ang', 'f', 3, 'chair', 'broth', { X: ['mo', 'x'], W: ['w', 'w'], S: ['s', 's'] }, { lvl: 14, hid: 1 }, ['Nobody saw who it was. One long silver hair lay on the chair.', 'It is a red thread. Joan went very quiet when she saw it.', 'The chair is warm every morning now. Leave the light on.'], ['wool9', 'A piece of red wool']),

    V('flake', 'Flake', 'ang', 'f', 1, 'lamp', 'broth', { W: ['W', 'w'], X: ['x', 'x'] }, { sea: 'winter' }, ['Fell from the sky, slowly. Landed on her feet.', 'It has not melted. It is not going to.', 'She leaves in spring and says that it was you who left.'], ['snowfl', 'A snowflake that stays']),
    V('valentin', 'Valentin', 'him', 'm', 1, 'cush', 'fish', {}, { sea: 'love' }, ['Brought a card, got shy and sat on it.', 'It says “To whom it may concern”. It concerns you.', 'He has written another one. This time your name is on it.'], ['heartf', 'A crumpled card']),
    V('tulip', 'Tulip', 'dsh', 'f', 1, 'pot', 'kib', { O: ['O', 'o'], S: ['S', 'S'], D: ['D', 'D'] }, { sea: 'spring' }, ['Came up overnight, right next to the flower pot.', 'She says to plant it and wait. She waited next to it.', 'She turns her head with the sun, and with you.'], ['seed', 'A seed in a matchbox']),
    V('sunny', 'Sunny Deck', 'jbt', 'm', 1, 'brol', 'fish', { O: ['O', 'Y'], S: ['S', 's'] }, { sea: 'summer' }, ['Asked for the umbrella, and for something with ice.', 'From a beach where the cats have their own towels.', 'He has put his towel on your step. That is as good as a contract.'], ['sunfl', 'A paper sunflower']),
    V('ninth', 'Her Ninth Life', 'kmn', 'f', 1, 'box', 'fish', {}, { sea: 'catday' }, ['It is her birthday. It is always her birthday.', 'She has eight more of them, all slightly used.', 'She plans to spend this one here.'], ['crystal', 'A slightly used life']),
    V('jack', 'Jack of the Lanterns', 'bom', 'm', 1, 'lamp', 'kib', {}, { sea: 'pumpkin' }, ['The pumpkin blinked. Then it had a tail.', 'It glows in the dark, and it tastes of nothing. You had to ask.', 'He says “boo”, very softly, so that nobody is frightened.'], ['mush', 'A mushroom that glows']),
  ];
  G.VI = Object.fromEntries(G.VIS.map(v => [v.id, v]));

  /* every visitor always looks the same: the cat is grown from its own name */
  const mb = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const hash = s => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return h >>> 0; };
  G.seeded = (seed, f) => { const id = G.nextId(), r0 = G.rnd; const r = mb(typeof seed === 'string' ? hash(seed) : seed); G.setRng(r); try { return f(r); } finally { G.setRng(Math.random); G.setNextId(id); } };
  const VC = {}; G.visCat = id => { const v = G.VI[id]; return VC[id] || (VC[id] = G.seeded('kt:' + id, () => { const c = G.founder(v.breed, v.sex, 0, 24); c.id = 'v:' + id; c.name = v.n; Object.assign(c.g, v.g); c.odd = id === 'odette' || id === 'ninth'; c.q = [0, .66, .78, .9][v.r]; c.w = id === 'gustav' ? 1.32 : id === 'pip' ? .85 : 1; G.coats.plain(c); return c; })); };

  /* ---------- state ---------- */
  const fresh = () => ({ t: 'box', b: 'kib', own: { box: 1, cush: 1 }, v: {}, last: [], sit: '', at: 0, n: 0, nw: [] });
  const Q = () => { const f = F(); return f.vis || (f.vis = fresh()); }; G.vis = Q;
  G.visN = () => Object.keys(Q().v).length; G.visOf = id => Q().v[id] || null; G.VTRUST = 6; G.VMEM = 3;
  /* trust: every visit counts, and saying hello in person counts half a visit more */
  G.trust = o => o ? o.n + (o.h || 0) * .5 : 0; const mem = (id, g) => { const o = Q().v[id]; if (o.m || G.trust(o) < G.VMEM) return false; o.m = 1; G.paws(5); g.push(['mem', id]); return true; };
  G.setStep = (k, id) => {
    const q = Q(); if (k === 'b') { q.b = id; G.emit('step'); return true; } const x = G.STEPI[id]; if (!x) return false;
    if (!q.own[id]) { if (x.lvl && S().lvl < x.lvl) { G.toast(`From level ${x.lvl} on.`, 'info'); return false; } if (F().paws < x.cost) { G.toast(`You need ${x.cost} paw prints. Wishes, adventures and visitors bring them.`, 'bad'); G.emit('sound', 'no'); return false; } G.paws(-x.cost); q.own[id] = 1; G.emit('sound', 'gift'); }
    q.t = id; G.emit('step'); return true;
  };
  const part = h => h < 5 || h >= 21 ? 'night' : h < 9 ? 'dawn' : h < 17 ? 'day' : 'eve'; G.dayPart = part;
  /* how much a visitor would like to come: also used for the hints on the page */
  G.visW = (v, t, b, hr, now = G.clock()) => {
    const q = Q(), o = q.v[v.id], th = L.theme(now); if (v.lvl && S().lvl < v.lvl || v.sea && (!th || th.id !== v.sea) || v.id === 'silver' && S().cats.some(c => c.moon) || o && o.f) return 0;
    if (v.r === 3 && v.t !== t) return 0; if (v.w && hr !== undefined && v.w !== part(hr) && v.r > 1) return v.r === 3 ? .12 : .6;
    let w = [0, 5, 2.2, 2.6][v.r]; if (v.t === t) w *= v.r === 3 ? 1 : 3.2; if (v.b === b) w *= 1.9; if (v.sea) w *= 2.4; if (!o) w *= 1.5; else if (!o.m && G.trust(o) >= G.VMEM - 1 || o.m && G.trust(o) >= G.VTRUST - 1.5 && G.trust(o) < G.VTRUST) w *= 1.7; if (v.w && hr !== undefined && v.w !== part(hr)) w *= .4; return w;
  };
  /* while the player is away: up to three visits, the last one is still sitting there */
  G.visitWake = ms => {
    const q = Q(), h = ms / HR, now = G.clock(); if (h < .33) return []; const n = h < 3 ? 1 : h < 8 ? 2 : 3, bowl = G.STEPB.find(x => x.id === q.b) || G.STEPB[0]; let b = q.b, out = []; q.nw = [];
    if (bowl.k) { const have = bowl.k === 'herb' ? F().herb : S().bag[bowl.k] || 0; if (have < bowl.c) b = 'kib'; else if (bowl.k === 'herb') F().herb -= bowl.c; else S().bag[bowl.k] -= bowl.c; }
    const span = Math.min(ms, 20 * HR), used = new Set();
    for (let i = 0; i < n; i++) {
      const at = i === n - 1 ? now - Math.min(span * .4, rnd(8, 30) * 6e4) : now - span + span * (i + rnd(.15, .8)) / n, hr = new Date(at).getHours(), l = G.VIS.filter(v => !used.has(v.id)).map(v => [v, G.visW(v, q.t, b, hr, at) * (q.last.includes(v.id) ? .35 : 1)]).filter(x => x[1] > 0); if (!l.length) break;
      const v = wpick(l), o = q.v[v.id] || (q.v[v.id] = { n: 0, d: L.dayNo(at) }), first = !o.n; used.add(v.id); o.n++; o.l = L.dayNo(at); q.n++; const pw = first ? v.r + 2 : v.r > 2 ? 2 : 1, g = [['paws', pw]], u = G.rnd(); G.paws(pw);
      if (u < .22) { S().bag.treat = (S().bag.treat || 0) + 2; g.push(['treat', 2]); } else if (u < .36) { F().herb++; g.push(['herb', 1]); } else if (u < .55) { const c = Math.round((10 + S().lvl * 6) * v.r * rnd(.8, 1.3)); G.earn(c, 'Doorstep'); g.push(['coin', c]); }
      if (first) G.addXp(12 + S().lvl * 2 * v.r, 'Finds'); mem(v.id, g); out.push({ id: v.id, at, first, g });
    }
    q.last = out.map(x => x.id); q.nw = out; const z = out.at(-1); q.sit = z && !G.VI[z.id].hid ? z.id : ''; q.at = now; if (out.length) G.emit('visits', out); return out;
  };
  /* saying hello in person: once for each visit */
  G.visHello = () => { const q = Q(), id = q.sit; if (!id) return null; const x = q.nw.find(x => x.id === id); if (!x || x.hi) return null; x.hi = 1; const o = q.v[id], g = []; o.h = (o.h || 0) + 1; G.paws(1); mem(id, g); G.emit('step'); return { x, g }; };
  G.visGone = () => { Q().sit = ''; G.emit('step'); };
  /* after six visits a guest may be asked to stay */
  G.visAsk = id => {
    const v = G.VI[id], q = Q(), o = q.v[id]; if (!o || G.trust(o) < G.VTRUST || o.f || v.hid) return null; if (G.used() >= G.cap()) { G.toast('No room for another cat.', 'bad'); G.emit('sound', 'no'); return null; }
    const c = G.founder(v.breed, v.sex, S().day, 24), m = G.visCat(id); Object.assign(c, { name: v.n, g: structuredClone(m.g), p: { ...m.p }, q: m.q, odd: m.odd, seed: [...m.seed], traits: [...m.traits], w: m.w, dna: 1, fav: true, fr: 30, vis: id }); G.coats.plain(c); c.born = G.bornAt(S().day, 24); o.f = 1; if (q.sit === id) q.sit = ''; G.addCat(c, 'Came to the doorstep six times, and then stayed'); G.emit('sound', 'rare'); G.emit('step'); return c;
  };

  /* ---------- the kittens wait for you ---------- */
  G.WAIT = .33; // hours away before an expecting cat may wait
  G.litterWake = ms => {
    if (ms < G.WAIT * HR) return []; const s = S(), out = []; { const p = s.plan, f = p && G.cat(p.f), m = p && G.cat(p.m); if (p && !p.st) { s.plan = null; if (f && m && !G.pairErr(f, m) && !((G.meetErr(f, m) || {}).k === 'door')) { f.court = { with: m.id, dad: G.snapOf(m), o: { v: 0, d: 0, r: G.rested(f) ? 1 : 0 }, till: s.day + .5 }; m.court = { with: f.id, till: s.day + .5 }; } } } for (const c of s.cats) if (c.court && c.sex === 'f' && !c.away) G.conceive(c, 1); const l = s.cats.filter(c => c.preg && !c.away).sort((a, b) => a.preg.due - b.preg.due).slice(0, 3), u = 1 / G.DAY; // one real second in days
    l.forEach((c, i) => { const due = s.day + (24 + i * 70) * u; if (c.preg.due > due) { c.preg.due = due; c.preg.d = Math.min(c.preg.d, due - G.PREG_DAYS * .6); out.push(c); } }); return out;
  };
  const w0 = L.wake; L.wake = ms => {
    const lit = S().started ? G.litterWake(ms) : [], r = w0(ms); if (!r) return r; r.vis = G.isOpen('step') ? G.visitWake(ms) : []; r.lit = lit;
    if (lit.length) r.lines.unshift(['baby', lit.length === 1 ? `${lit[0].name} has waited for you: her kittens are on the way.` : `${lit.map(c => c.name).join(' and ')} have waited for you: kittens are on the way.`]); { const long = r.lines.filter(x => x[0] === 'paw'); if (long[1] && (lit.length || r.vis.length)) r.lines = r.lines.filter(x => x !== long[1]); } return r;
  };
}
