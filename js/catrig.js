/* The living cat: poses, gaits, breathing, eyes and the solver that keeps every body resting exactly on what is under it.
   Left is +x, forward is +z. Positive yaw and positive bend turn towards the left. */
{
  const T = THREE, { rnd, clamp } = G.util, B = G.BONE, { coatMaterial, eyeMat, eyeGeo, mouthOf, tongueOf, faceMat, FURLEN } = G.catParts;
  const lerp = (a, b, t) => a + (b - a) * t, V3 = (a, b, c) => new T.Vector3(a, b, c), s = Math.sin, PI2 = Math.PI * 2, smooth = x => x * x * (3 - 2 * x), pulse = (u, a, b) => Math.max(0, s(clamp((u - a) / b) * Math.PI));
  const q1 = new T.Quaternion(), q2 = new T.Quaternion(), qa = new T.Quaternion(), qi = new T.Quaternion(), v1 = V3(), v2 = V3(), v3 = V3(), v4 = V3(), v5 = V3(), eu = new T.Euler(), X = V3(1, 0, 0), Y = V3(0, 1, 0), Z = V3(0, 0, 1);
  const Q = (x, y, z, q) => q.setFromEuler(eu.set(x, y, z, 'YXZ'));

  /* pose fields: ph/ch pelvis and chest height (share of standing), sz shift, arch, bend (whole spine, radians), roll, rh extra roll of the hips,
     nk/hp neck and head pitch, hy/hr head yaw and roll, hd how far the head is laid on the floor, fs feet follow the body, a b c d feet (left front, right front, left hind, right hind),
     tp/tc/ty/tw tail pitch, curl, sideways curl, swing, lid, ear, sink how softly the body presses down, cen keep the whole outline centred,
     ma/mb how far the left or right front paw is up at the face, mx/my/mz where it touches, measured from the middle of the head in head sizes */
  const ZP = { ph: 1, ch: 1, sz: 0, arch: 0, bend: 0, roll: 0, rh: 0, nk: 0, hp: 0, hy: 0, hr: 0, hd: 0, fs: 0, hs: 0, tp: .25, tc: .12, ty: 0, tw: .1, lid: .1, ear: 0, meta: 0, a0: 0, a1: 0, a2: 0, b0: 0, b1: 0, b2: 0, c0: 0, c1: 0, c2: 0, d0: 0, d1: 0, d2: 0, fp: 0, fr: 0, hang: 0, back: 0, puff: 0, mouth: 0, sink: 0, cen: 0, ma: 0, mb: 0, mx: 0, my: 0, mz: 0 };
  const FIELDS = Object.keys(ZP), LAG = { hp: 1.3, hy: 1.25, hr: 1.2, nk: 1.2, tp: .7, tc: .65, ty: .62, lid: 1.1, ear: 1.6, mouth: 1.8, puff: 1.3, ph: .92 };
  const SIT = { ph: .3, ch: 1, sz: .04, arch: .24, nk: -.02, hp: .02, a0: -.015, b0: .015, c2: .2, d2: .2, c0: .05, d0: -.05, tp: -.12, tc: .02, ty: .42, tw: .05, meta: .9 };
  const LOW = { ph: .27, ch: .29, arch: .08, a2: -.04, b2: -.04, a0: -.025, b0: .025, c2: .16, d2: .16, c0: .02, d0: -.02, tp: -.2, tc: 0, ty: .4, tw: .03, meta: 1.1, sink: .018, cen: .8 };
  const BACK = { back: 1, fs: 1, hs: 1, sink: .02, cen: .9 };
  const PO = {
    stand: {}, walk: { tp: .5, tc: .1, tw: .14 }, run: { ph: .98, ch: .98, tp: .4, tw: .1, nk: .2 },
    walkup: { tp: 1.28, tc: .08, tw: .07 }, sneak: { ph: .68, ch: .58, nk: .3, hp: -.04, tp: -.08, tc: .05, tw: .1, lid: 0, a2: .03, b2: .03 }, flee: { ph: .92, ch: .84, nk: .25, ear: .9, tp: .1, tc: .03, puff: .6, lid: 0 }, low: { ph: .72, ch: .72, nk: .34, hp: .06, ear: .55, tp: -.25, tc: .03, lid: .05 },

    sit: SIT, sitlow: { ...SIT, ch: .84, arch: .3, nk: .1, hp: .04, lid: .3 }, loaf: { ...LOW, nk: -.05, lid: .42 },
    sphinx: { ...LOW, ch: .4, nk: -.1, a2: .13, b2: .15, a0: 0, b0: 0, lid: .28, tw: .08 },
    lounge: { ...LOW, ph: .27, ch: .44, roll: .16, rh: 1.0, bend: .35, nk: -.08, hy: .1, a2: .12, b2: .14, a0: .03, b0: .04, hs: 1, c1: .1, c2: .1, d1: .08, d2: .02, ty: .12, tw: .16, lid: .3 },

    /* asleep */
    sleep: { ph: .27, ch: .27, roll: .72, arch: .1, bend: 2.6, nk: .5, hp: .5, hy: 1.12, hr: .34, hd: 1, fs: 1, hs: 1, a1: .24, a2: .07, b1: .22, b2: .1, c1: .2, c2: .13, d1: .22, d2: .17, tp: -.5, tc: 0, ty: .5, tw: 0, lid: 1, meta: .6, ear: .16, sink: .03, cen: 1 },
    sleepcurl: { ph: .27, ch: .29, roll: .34, arch: .08, bend: 2.0, nk: .42, hp: .4, hy: .9, hr: .16, hd: 1, fs: .3, hs: 1, a2: .04, b2: .02, a1: .02, b1: .02, a0: -.01, b0: .03, c1: .16, c2: .1, d1: .18, d2: .14, tp: -.72, tc: 0, ty: .385, tw: 0, lid: 1, meta: .8, ear: .1, sink: .026, cen: 1 },
    sleepside: { ph: .27, ch: .26, roll: 1.36, arch: .14, bend: .55, nk: .16, hp: .22, hy: .05, hr: 1.1, hd: 1, fs: 1, hs: 1, a1: .12, a2: .13, b1: .1, b2: .04, c1: .1, c2: .12, d1: .08, d2: .03, tp: -.4, ty: .13, tw: .02, lid: 1, sink: .03, cen: 1 },
    sleepback: { ...BACK, fr: 2.55, arch: .12, bend: .5, nk: .3, hp: .34, hy: .1, hr: .3, a1: .2, a2: .03, b1: .18, b2: -.02, c1: .15, c2: .03, d1: .12, d2: -.03, c0: .07, d0: -.07, tp: .2, tc: .03, ty: .1, tw: .02, lid: 1 },
    sleeploaf: { ...LOW, ch: .27, nk: .5, hp: .36, hd: 1, a2: .05, b2: .05, a0: -.01, b0: .01, lid: 1, tw: 0, ear: .1, sink: .024 },
    doze: { ...LOW, nk: .12, hp: .1, lid: .82, tw: 0, ear: .06 }, wake: { ...LOW, nk: -.12, hp: -.06, lid: .5, tw: .06 },
    yawn: { ...SIT, ch: .96, nk: -.12, hp: -.3, lid: .95, ear: .45, mouth: .0 }, yawnlow: { ...LOW, ch: .36, nk: -.2, hp: -.3, lid: .95, ear: .45 },
    nurse: { ph: .27, ch: .3, roll: 1.2, fs: 1, hs: 1, arch: .1, bend: .8, nk: -.1, hp: .1, hy: .3, hr: .2, a2: .1, b2: .06, a1: .12, b1: .12, c2: .05, d2: .02, c1: .1, d1: .12, tp: -.4, ty: .2, lid: .6, sink: .03, cen: .6 },
    baby: { ph: .5, ch: .5, arch: .05, nk: .2, hp: .15, c2: .1, d2: .1, c0: .05, d0: -.05, a0: .04, b0: -.04, tp: 0, tc: 0, ty: .15, lid: 1, meta: .9, sink: .01 }, babysleep: { ph: .3, ch: .3, roll: .5, bend: 1.3, nk: .4, hp: .3, hy: .5, hd: 1, fs: 1, hs: 1, a1: .16, b1: .16, c1: .16, d1: .16, c2: .1, d2: .1, a2: .04, b2: .04, tp: -.3, ty: .3, tw: 0, lid: 1, meta: .8, sink: .02, cen: 1 },

    /* daily business */
    eat: { ph: .98, ch: .74, arch: -.05, nk: .75, hp: .75, tp: .1, tc: .1, a2: .0, b2: .0 }, drink: { ph: .96, ch: .7, arch: -.05, nk: .74, hp: .72, tp: .08, tc: .12, tw: .05, a2: .0, b2: .0 }, crouch: { ph: .74, ch: .5, arch: -.1, nk: .1, hp: -.05, a2: .08, b2: .08, c2: .06, d2: .06, tp: 0, tc: .06, tw: .28, lid: 0, ear: .12 },
    ready: { ph: .62, ch: .74, arch: .04, nk: -.12, hp: -.16, c2: .08, d2: .08, tp: .1, tc: .04, tw: .12, lid: 0 },
    pounce: { ph: .95, ch: 1.12, arch: .1, a2: .16, b2: .16, a1: .1, b1: .1, tp: .5, lid: 0, nk: .25, hp: .2 }, jump: { ph: 1, ch: 1.08, arch: .02, fs: 1, hs: 1, a2: .15, b2: .13, a1: .1, b1: .08, c2: -.14, d2: -.12, c1: .06, d1: .05, tp: .35, tc: .05, lid: 0 }, alight: { ph: 1, ch: .98, arch: .2, fs: 1, hs: 1, a2: .12, b2: .1, a1: .03, b1: .03, c2: .1, d2: .08, c1: .1, d1: .1, tp: .7, tc: .06, lid: 0 },
    dig: { ph: .72, ch: .98, arch: .22, nk: .1, hp: .15, tp: .9, tc: .06, c2: .08, d2: .08, meta: .3 }, groom: { ...SIT, ch: .98, arch: .34, nk: .2, hp: .72, hy: -.14, hr: .14, a0: 0, mb: 1, mx: -.06, my: -.62, mz: 1.02, lid: .75, tw: .02 },
    bat: { ...SIT, ph: .36, ch: 1.05, arch: .2, nk: .15, hp: .2, a0: 0, a2: .02, b2: .17, b1: .24, b0: 0, tp: -.05, ty: .3, tw: .2, lid: 0, meta: .8 }, scratch: { ph: .86, ch: 1.5, arch: -.1, a2: .16, b2: .16, a1: .62, b1: .62, nk: -.1, hp: .1, tp: .2, tw: .15, c2: .1, d2: .1 },
    /* being brushed: standing tall, and up goes the back end when the brush reaches it */
    purrup: { ph: 1, ch: 1, nk: -.04, hp: -.05, tp: .95, tc: .1, tw: .1, lid: .72 }, butt: { ph: 1.16, ch: .86, arch: -.04, nk: .1, hp: .02, tp: 1.36, tc: .1, tw: .16, lid: .86 },
    greet: { ph: 1, ch: .98, nk: .22, tp: 1.25, tc: .1, tw: .12, lid: .35 }, spin: { ph: .9, ch: .9, bend: 1.5, hy: .7, hp: .2, tp: .2, ty: .3, tw: .2, lid: 0 }, stretch: { ph: 1.1, ch: .44, nk: -.3, a2: .3, b2: .3, tp: .95, lid: .5 },
    roll: { ...BACK, fr: 2.5, arch: -.05, nk: .4, hp: .25, hr: -.4, a1: .17, b1: .13, a2: .06, c1: .12, d1: .1, c2: .1, d2: .02, c0: .05, d0: -.05, tp: .3, tw: .18, lid: .35 }, wrestle: { ...BACK, fr: 2.2, arch: .1, nk: .5, hp: .3, a1: .1, b1: .12, a2: .12, b2: .1, c1: .12, d1: .12, c2: .14, d2: .1, tp: .3, tw: .25, lid: 0, ear: .3, mouth: .25 },
    meow: { ...SIT, ch: 1.02, nk: -.12, hp: -.22, tw: .1, lid: .15 }, beg: { ...SIT, ch: 1.08, nk: -.2, hp: -.32, a0: 0, b0: 0, b1: .05, b2: .05, ty: .3, tw: .16, lid: 0 },
    lick: { ...SIT, ph: .34, sz: .05, arch: .2, nk: .3, hp: .35, a0: 0, b0: 0, ty: .38, lid: .7 }, licked: { ...SIT, ch: .86, arch: .26, nk: .3, hp: .38, hr: .28, a0: 0, b0: 0, lid: .92 },
    land: { ph: .52, ch: .46, nk: .12, hp: -.05, a2: .05, b2: .05, a0: .015, b0: -.015, tp: .95, tc: .05, tw: .2, lid: 0 }, shake: { tp: .5, nk: .15, hp: .15, lid: .8, ear: .3 }, sniff: { ph: .97, ch: .86, nk: .55, hp: .42, tp: .45, tc: .08, tw: .1, lid: .15 },
    knead: { ph: .8, ch: .84, nk: .4, hp: .42, a2: .07, b2: .07, tp: .25, tc: .08, lid: .85 }, leap: { ph: 1.1, ch: 1.6, fs: .5, nk: -.2, hp: -.4, a1: .62, b1: .7, a2: .12, b2: .16, c2: -.06, d2: -.06, tp: .2, lid: 0 },

    /* tempers */
    stare: { ph: 1.03, ch: 1.02, nk: .22, hp: .02, ear: .4, tp: -.2, tc: .05, tw: .34, puff: .3, lid: .12 }, growl: { ph: 1.06, ch: .96, arch: -.14, nk: .3, hp: .02, ear: .85, tp: -.1, tc: .1, tw: .4, puff: .7, lid: .2, mouth: .3 },
    hiss: { ph: 1.08, ch: 1.02, arch: -.5, nk: .2, hp: -.1, ear: 1.05, tp: 1.35, tc: .04, tw: .08, puff: 1, lid: .12, mouth: 1, a2: -.03, b2: -.03, c2: .06, d2: .06 }, arch: { ph: 1.1, ch: 1.04, arch: -.62, nk: .35, hp: .3, tp: 1.2, tc: .06, lid: .8, a2: -.05, b2: -.05, c2: .07, d2: .07 },
    swat: { ph: .84, ch: 1.16, arch: -.08, nk: .18, hp: .1, ear: .95, tp: .2, tw: .4, puff: .8, lid: .1, mouth: .55, c2: .06, d2: .06 }, fight: { ph: .82, ch: 1.55, nk: .3, hp: .25, a2: .2, b2: .2, a1: .5, b1: .5, ear: 1.05, tp: .4, tw: .5, puff: 1, lid: .15, mouth: .7, c2: .08, d2: .08 }, fight2: { ...BACK, fr: 2.3, nk: .45, hp: .2, a1: .06, b1: .06, a2: .12, b2: .12, c1: .1, d1: .1, c2: .16, d2: .16, ear: 1.05, tp: .3, tw: .5, puff: 1, lid: .1, mouth: .8 },

    /* carried and falling */
    dangle: { hang: 1, fp: -1.46, fs: 1, hs: 1, arch: .1, nk: .3, hp: 1.12, a1: .12, b1: .1, a2: -.13, b2: -.16, c1: .13, d1: .12, c2: -.17, d2: -.2, tp: -.12, tc: -.05, tw: .1, lid: .22, ear: .35 }, danglekit: { hang: 1, fp: -1.4, fs: 1, hs: 1, arch: .22, nk: .35, hp: 1.05, a1: .15, b1: .15, a2: -.05, b2: -.05, a0: -.01, b0: .01, c1: .17, d1: .17, c2: .12, d2: .12, c0: .01, d0: -.01, tp: -1.1, tc: -.34, tw: .03, lid: .5, ear: .3 }, wriggle: { hang: 1, fp: -1.4, fs: 1, hs: 1, nk: .3, hp: 1, a1: .16, b1: .16, a2: -.05, b2: -.05, c1: .16, d1: .16, c2: .02, d2: .02, tp: .1, tc: .06, tw: .7, lid: 0, ear: 1, mouth: .35 },
    fallp: { fs: 1, hs: 1, arch: .12, nk: .1, hp: .1, a2: .1, b2: .1, a1: .02, b1: .02, c2: -.04, d2: -.04, tp: 1.1, tc: .05, tw: .3, ear: .5, lid: 0, puff: .2 },
  };
  /* washing, one part after the other: paw, face and ear, chest, flank, hind leg. Each also exists the other way round */
  Object.assign(PO, {
    washface: { ...SIT, ch: .96, arch: .34, nk: .28, hp: .42, hr: .5, hy: -.2, a0: 0, mb: 1, lid: .97, tw: .02, ear: .1 },
    washchest: { ...SIT, ch: 1, arch: .16, nk: .5, hp: 1.45, a0: -.01, b0: .01, lid: .75, tw: .02 },
    washside: { ...SIT, ch: .78, arch: .36, bend: 1.7, nk: .8, hp: .95, hy: 1.15, a0: 0, b0: .02, lid: .8, tw: .02 },
    washleg: { ...SIT, ph: .28, ch: .8, arch: .4, bend: -1.35, rh: .1, nk: .85, hp: .85, hy: -.95, d1: .56, d2: .02, d0: -.2, a0: .02, b0: .02, lid: .8, ty: .3, tw: .02 },
    /* in the tub: at ease, delighted, on guard, fed up, half out already, given up. And rolled in a towel */
    tubin: { ph: .94, ch: .95, nk: .02, hp: .06, tp: .55, tc: .12, tw: .1, lid: .3, ear: .1 }, tublove: { ph: .95, ch: 1.0, nk: -.16, hp: -.12, tp: 1.25, tc: .16, tw: .2, lid: .7 },
    tubwary: { ph: .84, ch: .84, nk: .16, hp: .06, ear: .5, tp: .1, tc: .05, tw: .22, lid: .02 }, tubmad: { ph: .72, ch: .7, arch: .1, nk: .12, hp: .02, ear: 1.0, tp: .15, tc: .06, tw: .6, lid: .04, puff: .1 },
    tubup: { ph: .8, ch: 1.42, nk: -.05, hp: 0, a2: .2, b2: .2, a1: .42, b1: .42, a0: .03, b0: -.03, ear: .8, tp: .1, tw: .5, lid: 0, mouth: .25 }, tubsad: { ...SIT, ch: .82, arch: .32, nk: .3, hp: .34, lid: .52, ear: .85, ty: .3, tw: 0 },
    burrito: { ...LOW, ph: .3, ch: .36, nk: -.16, hp: -.02, lid: .06, ear: .6, tp: -.6, tw: 0, ty: .1, meta: .4, sink: 0, cen: 0 },
    /* mothers and kittens */
    babycry: { ph: .52, ch: .6, arch: .02, nk: -.34, hp: -.36, c2: .1, d2: .1, c0: .05, d0: -.05, a0: .05, b0: -.05, tp: .2, tc: 0, ty: .1, lid: 1, meta: .9, ear: .2, sink: .01 },
    suckle: { ph: .46, ch: .4, arch: .04, nk: -.02, hp: -.16, c2: .1, d2: .1, c0: .05, d0: -.05, a0: .03, b0: -.03, a2: .03, b2: .03, tp: .05, tc: .02, ty: .1, tw: .06, lid: 1, meta: .9, sink: .01 },
    nurselick: { ph: .27, ch: .36, roll: 1.05, fs: 1, hs: 1, arch: .16, bend: 1.35, nk: .3, hp: .5, hy: .8, hr: .1, a2: .12, b2: .02, a1: .14, b1: .12, c2: .05, d2: .02, c1: .1, d1: .12, tp: -.4, ty: .2, lid: .7, sink: .03, cen: .6 },
    /* at the physiotherapist */
    peer: { ...SIT, ph: .4, ch: 1.72, arch: -.02, nk: -.02, hp: -.02, a1: .5, b1: .5, a2: .1, b2: .1, a0: .012, b0: -.012, ty: .3, tw: .06, lid: 0, meta: 1 },
    wade: { ch: 1.05, ph: 1.02, nk: -.3, hp: -.06, tp: 1.32, tc: .16, tw: .16, lid: .06, ear: .05 }, pawdip: { ch: 1.02, nk: .12, hp: .42, a1: .2, a2: .12, a0: 0, tp: .6, tc: .1, tw: .2, lid: .05, ear: .2 },
    brace: { ch: .9, ph: .9, arch: .06, nk: -.05, tp: .85, tc: .1, tw: .55, lid: 0, ear: .25 }, cookie: { ch: .98, bend: -1.45, nk: .12, hp: .3, hy: -1.05, tp: .2, tw: .06, lid: .3 }, reach: { ph: .98, ch: 1.16, nk: -.5, hp: -.42, arch: -.06, tp: .5, tw: .1, lid: .1 }, bow: { ph: 1, ch: .62, arch: .3, nk: .85, hp: .95, a2: .06, b2: .06, tp: .7, tw: .08, lid: .3 },
    bathe: { ...SIT, ch: .8, arch: .4, nk: 1.02, hp: .82, a0: .03, b0: .03, tw: .03, lid: .72 },
    carry: { ch: 1.04, nk: -.3, hp: -.02, tp: .62, tc: .08, tw: .06, lid: .12 },
  });
  const LR = [['a', 'b'], ['c', 'd']], ODD = ['bend', 'roll', 'rh', 'hy', 'hr', 'ty', 'fr', 'mx'], WASH = ['groom', 'washface', 'washchest', 'washside', 'washleg'];
  const flip = P => { const o = { ...P }; for (const [x, y] of LR) for (const n of [0, 1, 2]) { const u = P[x + n] || 0, v = P[y + n] || 0; o[x + n] = n ? v : -v; o[y + n] = n ? u : -u; } for (const f of ODD) if (P[f]) o[f] = -P[f]; o.ma = P.mb || 0; o.mb = P.ma || 0; return o; };
  for (const k of WASH) PO[k + 'R'] = flip(PO[k]);
  PO.dangleblind = { ...PO.danglekit, lid: 1, tc: .02, ear: .2 };
  G.POSES = PO; G.flipPose = flip;
  /* how quickly a body moves into each pose (spring rate); everything not listed uses 8.5 */
  const RATE = { pounce: 26, jump: 24, alight: 17, ready: 13, land: 26, fallp: 22, dangle: 15, danglekit: 15, dangleblind: 15, wriggle: 13, hiss: 17, swat: 19, fight: 19, fight2: 19, leap: 26, wrestle: 13, flee: 13, sleep: 3.4, sleepcurl: 3.6, sleepside: 3.4, sleepback: 3.2, sleeploaf: 4, doze: 4.4, wake: 4.5, loaf: 5.5, sphinx: 5.5, lounge: 5, sit: 7, sitlow: 5, yawn: 6.5, yawnlow: 6, stretch: 6, babysleep: 4, roll: 7, knead: 7, suckle: 5, bathe: 5.5, nurse: 5, nurselick: 4.5, carry: 7, groom: 6, washface: 7, washchest: 6, washside: 4.5, washleg: 5 };
  const ASLEEP = G.ASLEEP = { sleep: 1, sleepcurl: 1, sleepside: 1, sleepback: 1, sleeploaf: 1, babysleep: 1 }, SEATED = { sit: 1, sitlow: 1, groom: 1, bat: 1, meow: 1, beg: 1, lick: 1, bathe: 1, licked: 1, yawn: 1, peer: 1 }, FLAT = { loaf: 1, sphinx: 1, lounge: 1, doze: 1, wake: 1, yawnlow: 1, nurse: 1, nurselick: 1, baby: 1, babycry: 1, suckle: 1 }, AIR = { dangle: 1, danglekit: 1, dangleblind: 1, wriggle: 1, fallp: 1, jump: 1, alight: 1, leap: 1 };

  /* what moves inside a pose: (e extra offsets, t clock, u seconds since the pose began, k rarely 0..1 twitch) */
  /* walk, trot, gallop: when each foot comes down. Without a tail the hind legs push off together, like a rabbit */
  const GAIT = [[.25, .75, 0, .5], [.5, 1, 0, .5], [.55, .66, 0, .13]], HOP = [[.25, .75, 0, .5], [.5, .62, 0, .06], [.55, .6, 0, .03]];
  const twitch = (t, a) => Math.pow(Math.max(0, s(t * a)), 14);
  /* one lick: the tongue comes out pointing down, strokes upwards and goes back in, the head nods along */
  const lick = (e, w, nod) => { const a = Math.max(0, s(w)); e.tg = a; e.tu = Math.cos(w); e.mouth = a * .22; e.hp += Math.cos(w) * nod; e.nk += Math.cos(w - .4) * nod * .35; };
  /* the way of the paw over the face: from behind the ear over ear, eye and cheek to the nose, then back through the air */
  const WIPE = [[-.5, 1.02, -.34], [-.72, .8, .2], [-.72, .3, .72], [-.62, -.2, .86], [-.3, -.5, 1.02]], wipe = (e, k, off) => { const x = clamp(k) * (WIPE.length - 1), i = Math.min(WIPE.length - 2, x | 0), f = x - i, P = j => WIPE[clamp(j, 0, WIPE.length - 1)], cr = n => { const a = P(i - 1)[n], b = P(i)[n], c = P(i + 1)[n], d = P(i + 2)[n]; return .5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f * f * f); }; const g = 1 + off; e.mx = cr(0) * g; e.my = cr(1) * g; e.mz = cr(2) * g; };
  const MO = {
    /* lapping: the tip of the tongue touches the water about four times a second; now and then a look around and a swallow */
    drink: (e, t) => { const q = t % 5.2, on = q < 4.1 ? 1 : 0, w = t * 23, a = Math.max(0, s(w)) * on; e.tg = a * .85; e.tu = .35 + Math.cos(w) * .5; e.mouth = .03 + a * .1; e.hp = on ? Math.cos(w) * .018 : -.32 * Math.sin((q - 4.1) / 1.1 * Math.PI); e.nk = on ? 0 : -.16 * Math.sin((q - 4.1) / 1.1 * Math.PI); e.hy = on ? 0 : Math.sin((q - 4.1) / 1.1 * Math.PI) * .18; },
    eat: (e, t) => { e.hp = s(t * 9) * .07; e.mouth = Math.max(0, s(t * 9)) * .18; }, groom: (e, t) => { lick(e, t * 7.4, .1); e.mx = s(t * 1.3) * .1; e.my = Math.cos(t * 7.4) * .05 + s(t * .8) * .06; e.hy = s(t * 1.3) * .06; },
    washface: (e, t, u) => { const k = (u % 1.15) / 1.15, dn = smooth(clamp(k / .62)), up = smooth(clamp((k - .62) / .38)); wipe(e, dn - up, .32 * s(clamp((k - .62) / .38) * Math.PI)); const q = dn - up; e.hp = .16 - q * .34; e.hr = .16 - q * .26; e.hy = -.1 + q * .16; }, washchest: (e, t) => { lick(e, t * 6.6, .15); e.hy = s(t * .8) * .12; },
    washside: (e, t) => { const w = s(t * .55); lick(e, t * 6.4, .13); e.hy = w * .22; e.bend = w * .16; }, washleg: (e, t) => { lick(e, t * 6.4, .13); e.hy = s(t * .7) * .08; e.d1 = s(t * 1.1) * .02; e.d0 = s(t * .9) * .015; },
    suckle: (e, t) => { const k = clamp(s(t * .5) * 2 + 1.2); e.a2 = Math.max(0, s(t * 4.4)) * .06 * k; e.b2 = Math.max(0, -s(t * 4.4)) * .06 * k; e.hp = s(t * 9) * .035; e.bend = s(t * 1.1) * .1; e.nk = s(t * 2.2) * .05; }, nurselick: (e, t) => { lick(e, t * 5.6, .13); e.hy = s(t * .6) * .16; }, nurse: (e, t) => { e.hp = s(t * .8) * .06; e.hy = s(t * .5) * .16; }, carry: (e, t) => { e.hp = s(t * 2.1) * .02; }, peer: (e, t) => { e.a1 = s(t * 2.1) * .012; e.b1 = s(t * 2.1 + .8) * .012; e.bend = s(t * .7) * .05; }, pawdip: (e, t) => { e.a2 = .05 * s(t * 8); e.a1 = .05 * s(t * 4); e.hp = .1 * s(t * 2); }, brace: (e, t) => { e.bend = s(t * 2.3) * .14; }, reach: (e, t) => { e.hp = s(t * 2) * .05; }, bathe: (e, t) => { lick(e, t * 5.8, .15); e.hy = s(t * .7) * .16; }, sniff: (e, t) => { e.hp = s(t * 7) * .035; e.hy = s(t * 1.6) * .25; },
    bat: (e, t) => { e.b1 = Math.max(0, s(t * 7)) * .12 - .05; e.b2 = Math.max(0, s(t * 7 + .8)) * .12; e.a1 = Math.max(0, s(t * 7 + 3.1)) * .12; }, scratch: (e, t) => { e.a1 = s(t * 9) * .1; e.b1 = -s(t * 9) * .1; e.roll = s(t * 9) * .04; },
    dig: (e, t, u) => { const d = 1 - clamp((u - 1) * 3); e.a2 = s(t * 13) * .08 * d; e.a1 = Math.max(0, s(t * 13)) * .05 * d; }, crouch: (e, t) => { const w = clamp(s(t * 1.1) * 3); e.rh = s(t * 15) * .09 * w; e.bend = s(t * 15) * .1 * w; e.ph = s(t * 8) * .015; }, ready: (e, t) => { e.rh = s(t * 17) * .07; },
    greet: (e, t) => { e.hp = s(t * 3) * .1; e.hy = s(t * 1.7) * .16; }, babycry: (e, t, u) => { const m = pulse(u % 1.5, 0, .95); e.mouth = m * .95; e.hp = -m * .12; e.nk = -m * .06; e.hy = s(t * 1.7) * .34; e.bend = s(t * 1.4) * .14; e.ph = s(t * 9) * .012; }, baby: (e, t) => { e.hy = s(t * 2.1) * .3; e.bend = s(t * 1.4) * .22; e.nk = s(t * 2.7) * .08; }, spin: (e, t) => { e.a1 = Math.max(0, s(t * 14)) * .05; },
    walkup: (e, t) => { e.hp = s(t * 3) * .03; }, sneak: (e, t) => { e.ph = s(t * 5) * .02; }, lounge: (e, t) => { e.d2 = s(t * .9) * .02; },
    sleep: (e, t) => { const k = twitch(t, .23); e.b2 = s(t * 13) * .025 * k; e.hp = s(t * 9) * .02 * k; }, sleepcurl: (e, t) => { e.hp = s(t * 11) * .02 * twitch(t, .19); },
    sleepside: (e, t) => { const k = twitch(t, .23); e.a2 = s(t * 13) * .035 * k; e.c2 = s(t * 11) * .035 * k; e.d2 = s(t * 12 + 1) * .03 * k; }, sleepback: (e, t) => { const k = twitch(t, .19); e.a1 = s(t * 12) * .035 * k; e.d1 = s(t * 10) * .03 * k; e.fr = s(t * .5) * .05; },
    doze: (e, t, u) => { const n = (u % 3.6) / 3.6; e.nk = smooth(clamp(n / .8)) * .36 * (1 - clamp((n - .82) / .1)); e.hp = e.nk * .7; e.lid = -.22 * pulse(n, .8, .2); },
    yawn: (e, t, u) => { const m = pulse(u, .15, 1.5); e.mouth = m * 1.05; e.hp = -m * .16; e.nk = -m * .1; }, yawnlow: (e, t, u) => { const m = pulse(u, .15, 1.5); e.mouth = m * 1.05; e.hp = -m * .16; e.nk = -m * .12; },
    roll: (e, t) => { e.fr = s(t * 2.1) * .55; e.bend = s(t * 2.1 + .8) * .55; e.a1 = s(t * 2.6) * .04; e.b1 = -s(t * 2.6) * .04; e.c2 = s(t * 2.4) * .04; e.d2 = -s(t * 2.4) * .04; e.hr = s(t * 2.1) * .3; }, wrestle: (e, t) => { e.fr = s(t * 3.1) * .5; e.a1 = s(t * 9) * .07; e.b1 = -s(t * 9) * .07; e.c2 = s(t * 13) * .07; e.d2 = s(t * 13 + 1) * .07; e.mouth = Math.max(0, s(t * 4)) * .4; e.bend = s(t * 3.7) * .35; },
    meow: (e, t, u) => { const m = pulse(u % 2.4, 0, .75); e.mouth = m * .75; e.hp = -m * .1; e.b1 = Math.max(0, s(t * 1.1) - .7) * .3; }, beg: (e, t, u) => { const m = pulse(u % 1.7, 0, .6); e.mouth = m * .7; e.b1 = Math.max(0, s(t * 3.4)) * .22; e.b2 = Math.max(0, s(t * 3.4)) * .12; },
    lick: (e, t) => { lick(e, t * 5.8, .14); e.hy = s(t * .9) * .15; }, licked: (e, t) => { e.hr = s(t * 1.4) * .1; e.hp = s(t * 2.5) * .05; }, shake: (e, t, u) => { const k = clamp(1.1 - u * 1.3); e.roll = s(t * 34) * .16 * k; e.hr = s(t * 34 + 1) * .5 * k; },
    stare: (e, t) => { e.ph = s(t * 1.3) * .01; }, growl: (e, t) => { e.mouth = s(t * 17) * .06; e.hp = s(t * 2) * .04; }, hiss: (e, t, u) => { e.mouth = -.35 + .35 * Math.min(1, u * 5) * (.75 + .25 * s(t * 5)); e.roll = s(t * 21) * .012; }, arch: (e, t, u) => { e.mouth = pulse(u, .2, .9) * .7; },
    stretch: (e, t, u) => { e.mouth = pulse(u, .25, 1.1) * .95; e.ch = -.04 * s(u * 3); }, swat: (e, t) => { const k = Math.max(0, s(t * 11)), j = Math.max(0, s(t * 11 + 2.6)); e.b1 = k * .36; e.b2 = k * .2; e.a1 = j * .2; e.a2 = j * .12; },
    fight: (e, t) => { e.a1 = s(t * 15) * .16; e.b1 = -s(t * 15) * .16; e.a2 = s(t * 13) * .07; e.b2 = -s(t * 13) * .07; e.ch = s(t * 9) * .12; e.hp = Math.max(0, s(t * 7)) * .35; e.bend = s(t * 6) * .5; }, fight2: (e, t) => { e.fr = s(t * 6) * .7; e.c2 = s(t * 22) * .1; e.d2 = s(t * 22 + .7) * .1; e.a1 = s(t * 14) * .1; e.b1 = -s(t * 14) * .1; e.bend = s(t * 5) * .6; },
    knead: (e, t) => { e.a1 = Math.max(0, s(t * 5)) * .055; e.b1 = Math.max(0, -s(t * 5)) * .055; e.ch = Math.abs(s(t * 5)) * .02; e.roll = s(t * 5) * .035; }, dangle: (e, t) => { e.c2 = s(t * 1.7) * .02; e.d2 = s(t * 1.7 + 1) * .02; e.a2 = s(t * 1.3) * .015; e.bend = s(t * 1.1) * .12; }, danglekit: (e, t) => { e.bend = s(t * 1.2) * .09; }, dangleblind: (e, t) => { e.bend = s(t * 1.2) * .06; e.a2 = s(t * 1.9) * .02; e.b2 = s(t * 1.7 + 1) * .02; },
    wriggle: (e, t) => { e.bend = s(t * 7) * .75; e.c2 = s(t * 13) * .13; e.d2 = -s(t * 13) * .13; e.c1 = s(t * 13 + 1) * .05; e.d1 = -s(t * 13 + 1) * .05; e.a1 = s(t * 11) * .08; e.b1 = -s(t * 11) * .08; e.sway = s(t * 7 + 1) * .12; e.hy = s(t * 5) * .4; e.mouth = Math.max(0, s(t * 2)) * .5; },
  };
  for (const k of WASH) { MO[k + 'R'] = (e, t, u) => { MO[k](e, t, u); for (const [x, y] of LR) for (const n of [1, 2]) { const v = e[x + n]; e[x + n] = e[y + n]; e[y + n] = v; } { const v = e.c0; e.c0 = -e.d0; e.d0 = -v; } for (const f of ODD) if (e[f]) e[f] = -e[f]; }; RATE[k + 'R'] = RATE[k]; SEATED[k] = SEATED[k + 'R'] = 1; }
  const WIDE = {}; /* the poses with big black eyes */ G.POSEFX = { ZP, MO, RATE, SEATED, FLAT, AIR, WIDE }; /* js/school.js adds the tricks */
  const EX0 = { a1: 0, b1: 0, a2: 0, b2: 0, c0: 0, d0: 0, c1: 0, c2: 0, d1: 0, d2: 0, hp: 0, hy: 0, hr: 0, nk: 0, ch: 0, ph: 0, roll: 0, rh: 0, bend: 0, fr: 0, sway: 0, mouth: 0, lid: 0, mx: 0, my: 0, mz: 0, tg: 0, tu: 0, tw: 0, tt: 0, tp: 0 }, EXK = Object.keys(EX0);

  const LEGS = [['fl', B.fl, 'a', 1], ['fr', B.fr, 'b', 1], ['hl', B.hl, 'c', 0], ['hr', B.hr, 'd', 0]];
  const TMP = LEGS.map(() => ({ g: V3(), j: V3(), w: V3(), e: V3(), m: V3(), h: V3(), k: V3(), f: V3() }));
  const UP = [0, 1].map(() => ({ w: 0, jt: V3(), p: V3(), n: V3(), t: V3(), wr: V3(), q: new T.Quaternion() })), M9 = new T.Matrix4(), ORG = V3();
  const L2 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const ik = (a, b, l1, l2, pole, out) => { const d = v1.subVectors(b, a); let D = d.length(); const mx = (l1 + l2) * .998; if (D > mx) { b.copy(a).addScaledVector(d.normalize(), mx); D = mx; } else d.divideScalar(D || 1); D = Math.max(D, Math.abs(l1 - l2) + .002); const x = (l1 * l1 - l2 * l2 + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l1 * l1 - x * x)), pl = v2.copy(pole).addScaledVector(d, -pole.dot(d)); if (pl.lengthSq() < 1e-6) pl.set(0, 0, 1); pl.normalize(); return out.copy(a).addScaledVector(d, x).addScaledVector(pl, h); };
  const dirQ = (r0, r1, a, b, q) => q.setFromUnitVectors(v3.set(r1[0] - r0[0], r1[1] - r0[1], r1[2] - r0[2]).normalize(), v4.subVectors(b, a).normalize());

  class Cat {
    constructor(L, o = {}) {
      this.L = L; this.o = new T.Group(); this.sk = new T.Group(); this.o.add(this.sk); this.bones = []; for (let i = 0; i < B.N; i++) { const b = new T.Bone(); this.sk.add(b); this.bones.push(b); } this.inv = this.bones.map(() => new T.Matrix4()); this.skel = new T.Skeleton(this.bones, this.inv);
      this.cur = { ...ZP }; this.vel = {}; for (const f of FIELDS) this.vel[f] = 0; this.ex = { ...EX0 }; this.e1 = { ...EX0 }; this.eo = { ...EX0 }; this.pose = this.was = 'stand'; this.pt = 9; this.ph = rnd(1); this.t = rnd(20); this.blink = rnd(1, 5); this.bl = 0; this.hyaw = this.hpit = this.vyaw = this.vpit = 0; this.gl = 0; this.gy = 0; this.gp = 0; this.earT = 0; this.earK = 0; this.earS = 0; this.wk = 0; this.sp = 0; this.tr = 0; this.fq = 0; this.gnd = 0; this.lidv = -1; this.bow = 0; this.cx = this.cz = 0; this.phs = [.25, .75, 0, .5]; this.ftw = 0; this.ft = [0, 0, 1, 0, 0, 1]; this.orb = [0, 0, .2, 0, 0, .2, 0, 0, .2];
      this.shells = o.shells ?? 10; this.matB = coatMaterial(L, 0); this.matF = L.fur > 0 ? coatMaterial(L, 1) : null; this.matZ = this.matF && coatMaterial(L, 1, this.matF); this.two9 = 1; this.matE = eyeMat(L); this.plane = new T.Vector4(0, 1, 0, 9); for (const m of [this.matB, this.matF]) if (m) m.userData.u.uGp.value = this.plane;
    }
    build(g, w, preg, detail = 1) { return this.apply(G.sculptAll(this.L, g, w, preg, detail)); }
    apply({ p, V, F }) {
      const L = this.L, g = p.g; this.p = p; this.free(); for (const m of [this.matB, this.matF]) if (m) m.userData.u.uKit.value = clamp(1.16 - g * 1.16); /* point colours and the fever coat grow out */
      const at = (a, n) => new T.BufferAttribute(a instanceof Float32Array ? a : new Float32Array(a), n), A = { position: at(V.pos, 3), normal: at(V.nor, 3), aRest: at(V.rest, 3), aA: at(V.a, 4), aB: at(V.b, 4), aComb: at(V.comb, 3), skinIndex: new T.BufferAttribute(V.si instanceof Uint16Array ? V.si : new Uint16Array(V.si), 4), skinWeight: at(V.sw, 4) };
      A.position.setUsage(T.DynamicDrawUsage); A.normal.setUsage(T.DynamicDrawUsage);
      const g1 = new T.BufferGeometry(); for (const k in A) g1.setAttribute(k, A[k]); const nV = A.position.count, IX = nV < 65535 ? Uint16Array : Uint32Array; g1.setIndex(new T.BufferAttribute(V.idx instanceof IX ? V.idx : new IX(V.idx), 1)); g1.boundingSphere = new T.Sphere(V3(0, .45, 0), 1.3);
      this.bones.forEach((b, i) => { const r = p.rest[i]; b.position.set(...r); b.quaternion.identity(); this.inv[i].makeTranslation(-r[0], -r[1], -r[2]); });
      this.body = new T.SkinnedMesh(g1, this.matB); this.body.bind(this.skel, new T.Matrix4()); this.body.castShadow = this.body.receiveShadow = true; this.body.frustumCulled = false; this.sk.add(this.body);
      if (this.matF) { const g2 = new T.InstancedBufferGeometry(); for (const k in A) g2.setAttribute(k, A[k]); this.matF.userData.u.uLen.value = FURLEN * L.fur * lerp(.8, 1, g) / Math.pow(p.scale, .2); { /* no hair grows on noses, lids and pads: those parts are left out of every layer */ const I = g1.index.array, a = A.aA.array, no = .0022 / 1.6 / this.matF.userData.u.uLen.value, o = new IX(I.length); let n = 0; for (let i = 0; i < I.length; i += 3) if (a[I[i] * 4 + 3] >= no || a[I[i + 1] * 4 + 3] >= no || a[I[i + 2] * 4 + 3] >= no) { o[n++] = I[i]; o[n++] = I[i + 1]; o[n++] = I[i + 2]; } g2.setIndex(new T.BufferAttribute(o.slice(0, n), 1)); } g2.boundingSphere = g1.boundingSphere; this.g2 = g2; this.fur = new T.SkinnedMesh(g2, this.matF); this.fur.bind(this.skel, new T.Matrix4()); this.fur.receiveShadow = true; this.fur.frustumCulled = false; this.sk.add(this.fur); { const z = this.furZ = new T.SkinnedMesh(g2, this.matZ); z.bind(this.skel, new T.Matrix4()); z.frustumCulled = false; z.renderOrder = -1; this.fur.add(z); for (const o of [this.fur, z]) Object.defineProperty(o, 'castShadow', { get: () => false, set() { } }); /* the skin under it already throws the same shadow */ this.twice(this.two9 !== 0, 1); } this.setShells(this.shells, true); }
      const hd = this.bones[B.head], H = this.hd = new T.Group(); H.position.set(p.hc[0] - p.rest[B.head][0], p.hc[1] - p.rest[B.head][1], p.hc[2] - p.rest[B.head][2]); hd.add(H);
      this.eyes = new T.Mesh(eyeGeo(p), this.matE); H.add(this.eyes);
      const fg = new T.BufferGeometry(); fg.setAttribute('position', at(Array.from(F.P, v => v * p.hr), 3)); fg.setAttribute('normal', at(F.N, 3)); fg.setAttribute('color', at(F.K, 3)); fg.setIndex(Array.from(F.I)); this.face = new T.Mesh(fg, faceMat); H.add(this.face); this.mouth = mouthOf(p, L); H.add(this.mouth); this.tong = tongueOf(p); H.add(this.tong);
      /* a few hundred skin points, used to find where the body touches down */
      const n = A.position.count, st = Math.max(1, Math.floor(n / 420)), S = this.smp = []; for (let i = 0; i < n; i += st) { if (A.aA.array[i * 4 + 1] > 0 || (i >= p.lid.b && i < p.lid.b + p.lid.n)) continue; const P = A.position.array, w = A.skinWeight.array, x = A.skinIndex.array; S.push([P[i * 3], P[i * 3 + 1], P[i * 3 + 2], x[i * 4], w[i * 4], x[i * 4 + 1], w[i * 4 + 1], x[i * 4 + 2], w[i * 4 + 2]]); } this.mb = new Float32Array(B.N * 4);
      this.A = A; this.lidv = -1; this.setLid(clamp(this.cur.lid)); this.setBones(); return this;
    }
    setBones() { this.skel.boneInverses = this.inv; }
    /* 0 wide open, 1 shut: slides both lids over the eye */
    setLid(k) {
      if (!this.A || Math.abs(k - this.lidv) < .004) return; this.lidv = k; const p = this.p, l = p.lid, P = this.A.position, N = this.A.normal, U = l.U, h = p.hr, C = p.hc; let v = l.b; for (const sd of [1, -1]) for (const low of [0, 1]) for (let j = 0; j < G.LID[low].length; j++) for (let i = 0; i <= U; i++, v++) { const q = G.lidAt(p.eye, sd, low, j, i / U, k); P.array[v * 3] = C[0] + q[0] * h; P.array[v * 3 + 1] = C[1] + q[1] * h; P.array[v * 3 + 2] = C[2] + q[2] * h; N.array[v * 3] = q[3]; N.array[v * 3 + 1] = q[4]; N.array[v * 3 + 2] = q[5]; }
      for (const a of [P, N]) { a.clearUpdateRanges(); a.addUpdateRange(l.b * 3, l.n * 3); a.needsUpdate = true; } this.eyes.visible = k < .97; const z = 1 - .17 * k; this.eyes.scale.z = z; this.eyes.position.z = (1 - z) * p.eye.z * h; for (const m of [this.matB, this.matF]) if (m) m.userData.u.uLid.value = clamp(k * 1.1);
    }
    /* hair is drawn in many layers and most of them end up hidden. Seen close it is cheaper to find the front layer first and to paint only that one: the picture is the same */
    twice(on, force) { on = on && !G.onePass ? 1 : 0; if (!this.matF || on === this.two9 && !force) return; this.two9 = on; const m = this.matF; m.depthFunc = on ? T.EqualDepth : T.LessEqualDepth; m.depthWrite = !on; if (this.furZ) this.furZ.visible = !!on; }
    setShells(n, force) { if (!this.g2 || (n === this.shells && !force)) return; this.shells = n; const a = new Float32Array(Math.max(n, 1)); for (let i = 0; i < n; i++) a[i] = Math.pow((i + 1) / n, .85); this.g2.deleteAttribute('aSh'); this.g2.setAttribute('aSh', new T.InstancedBufferAttribute(a, 1)); this.g2.instanceCount = n; this.g2._maxInstanceCount = undefined; this.fur.visible = n > 0; }
    free() { this.furZ = null; for (const k of ['body', 'fur', 'eyes', 'face']) if (this[k]) { this[k].geometry.dispose(); this[k].parent && this[k].parent.remove(this[k]); this[k] = null; } if (this.hd) this.hd.parent.remove(this.hd); }
    dispose() { this.free(); for (const m of [this.matB, this.matF, this.matZ, this.matE]) m && m.dispose(); this.skel.dispose(); }

    /* lowest point of the skin above the plane (n, d) in skeleton space */
    lowest(n, d) {
      const M = this.mb, R = this.p.rest; for (let i = 0; i < B.N; i++) { const b = this.bones[i]; v5.copy(n).applyQuaternion(qi.copy(b.quaternion).conjugate()); const sx = v5.x * b.scale.x, sy = v5.y * b.scale.y, sz = v5.z * b.scale.z, r = R[i], j = i * 4; M[j] = sx; M[j + 1] = sy; M[j + 2] = sz; M[j + 3] = n.dot(b.position) - sx * r[0] - sy * r[1] - sz * r[2]; }
      let lo = 9, lh = 9, back = this.cur.back > .3; for (const q of this.smp) { const b0 = q[3], hd = b0 === B.head || b0 === B.neck; if (back && (b0 === B.earL || b0 === B.earR)) continue; let h = d; for (let k = 3; k < 9; k += 2) { const w = q[k + 1]; if (w > 0) { const j = q[k] * 4; h += w * (M[j] * q[0] + M[j + 1] * q[1] + M[j + 2] * q[2] + M[j + 3]); } } if (hd) { if (h < lh) lh = h; } else if (h < lo) lo = h; } this.gap = lo - lh; return Math.min(lo, lh);
    }

    /* o: pose, v speed, tr turning speed, look [yaw, pitch], swing/spin while carried, air 0..1 while jumping, pit body pitch, snap */
    update(dt, o) {
      const p = this.p, c = this.cur, cv = this.vel, L = this.L; if (!p) return; dt = Math.min(dt, .12); this.t += dt; const t = this.t, P = PO[o.pose] ? o.pose : 'stand', tgt = PO[P];
      const swap = this.pose !== P; if (swap) { this.was = this.pose; this.pose = P; this.pt = 0; } this.pt += dt; const snooze = !!ASLEEP[P];
      /* every value moves on a critically damped spring, so nothing ever starts or stops with a jerk */
      if (o.imp > .2) { const q = Math.min(9, o.imp / (p.hy * p.scale)); cv.ch -= q * .8; cv.ph -= q * .5; } // legs give when they land
      const w0 = RATE[P] || (ASLEEP[this.was] || FLAT[this.was] ? 6 : 8.5);
      for (const f of FIELDS) { let v = tgt[f] ?? ZP[f]; if (f === 'tp') { if (o.mood !== undefined && (P === 'walk' || P === 'stand')) v += o.mood; if (o.tuck && !c.hang) v += (1.25 - v) * o.tuck * (SEATED[P] || FLAT[P] || snooze ? 0 : 1); } if (o.snap) { c[f] = v; cv[f] = 0; continue; } const w = w0 * (LAG[f] || 1), d = c[f] - v, j = (cv[f] + w * d) * dt, e = Math.exp(-w * dt); cv[f] = (cv[f] - w * j) * e; c[f] = v + (d + j) * e; }
      /* movement inside the pose, cross-faded with the pose before */
      const ex = this.ex, e1 = this.e1, fade = smooth(clamp(this.pt / .4)); for (const k of EXK) e1[k] = 0; if (MO[P]) MO[P](e1, t, this.pt); if (swap) for (const k of EXK) this.eo[k] = o.snap ? 0 : ex[k] - e1[k]; for (const k of EXK) ex[k] = e1[k] + this.eo[k] * (1 - fade);

      /* ---- gait: walk, trot and gallop blend by speed; the feet stay where they are put down, also in turns ---- */
      const vw = o.v > .02 ? o.v / p.scale : 0; this.sp += (vw - this.sp) * Math.min(1, dt * 14); this.tr += ((o.tr || 0) - this.tr) * Math.min(1, dt * 9); const tread = P === 'run' ? 2.6 : 0, sp = Math.max(this.sp, tread), tr = clamp(this.tr, -5, 5), atr = Math.abs(tr), short = lerp(1, 1.3, p.kit) * (L.munch ? 1.4 : 1);
      const trot = clamp((sp - 1.25) / .6), run = clamp((sp - 2.2) / .9), step = sp > .04 || atr > .55; let f = sp > .04 ? (.8 + 1.15 * Math.min(sp, 1.25) + .55 * Math.max(0, sp - 1.25)) * short : 0; if (atr > .55) f = Math.max(f, (1.15 + atr * .28) * Math.min(short, 1.2)); this.fq += (f - this.fq) * Math.min(1, dt * 8); if (step || this.wk > .05) this.ph += Math.max(this.fq, .9) * dt; this.wk += ((step ? 1 : 0) - this.wk) * Math.min(1, dt * (step ? 9 : 7));
      const wk = this.wk, ph = this.ph, gait = L.notail ? HOP : GAIT; for (let i = 0; i < 4; i++) { const v = lerp(lerp(gait[0][i], gait[1][i], trot), gait[2][i], run); this.phs[i] += (v - this.phs[i]) * Math.min(1, dt * 6); } const duty = lerp(lerp(.63, .5, trot), .38, run), gs = 1 / Math.max(this.fq, .9), W = PI2 * ph, amp = wk * clamp(.35 + sp * .8, 0, 1);

      /* ---- spine ---- */
      const J = p.J, bl = p.bl, hy = p.hy, bo = this.bones, loose = c.hang > .4 || c.back > .4 || P === 'fallp', ease = (k, v, r) => (this[k] = o.snap || this[k] === undefined ? v : this[k] + (v - this[k]) * (1 - Math.exp(-dt * r))), sn = ease('sn', snooze ? 1 : 0, 2.5), lv = ease('lv', snooze || FLAT[P] || loose ? 0 : 1, 7), lo = ease('lo', loose ? 1 : 0, 14), rs = ease('rs', SEATED[P] || FLAT[P] || snooze ? 1 : 0, 6), bend = c.bend + ex.bend + clamp(tr * .2, -.7, .7) * (1 - c.hang) * (P === 'spin' ? 0 : 1), roll = c.roll + ex.roll, hips = c.rh + ex.rh;
      let py = hy * (c.ph + ex.ph), cy = hy * (c.ch + ex.ch) * (1 - this.bow * .2); const bob = amp * (.009 + .010 * trot) * (1 - run); py += bob * s(W * 2) + run * wk * s(W + .3) * .045; if (L.notail) py += trot * (1 - run) * wk * Math.max(0, s(W + .3)) * .05; cy += bob * s(W * 2 + 1.5) + run * wk * s(W + 3.0) * .045;
      const minY = (.112 + Math.max(0, p.fat) * .06 + p.preg * .062) * p.gir; py = lerp(Math.max(py, minY), py, lo); cy = lerp(Math.max(cy, minY), cy, lo);
      const len = J.chest[2] - J.pel[2], pit = -Math.asin(clamp((cy - py) / len, -.95, .95)), YA = [-.6, -.34, 0, .34, .6], pos = v5.set(0, py, J.pel[2] + c.sz * bl), breathe = lerp(s(t * 2.9), Math.pow(.5 + .5 * s(t * 1.75), 1.4) * 2 - 1, sn), set = (i, a, b) => { bo[i].position.copy(a); bo[i].quaternion.copy(b); };
      const swy = amp * .06 * (1 - run * .5), tw = amp * .05; Q(pit + c.arch * .95 + (P === 'dig' ? .2 : 0), YA[0] * bend + swy * s(W), 0, q2); q2.multiply(q1.setFromAxisAngle(Z, roll + hips - tw * s(W + .5))); set(B.pel, pos, q2);
      const seg = [[J.pel, J.s1], [J.s1, J.s2], [J.s2, J.chest]]; for (let i = 0; i < 3; i++) { const fx = run * wk * s(W + 1.2 + i * .9) * .15; Q(pit + c.arch * (1 - i) + fx, YA[i + 1] * bend + swy * s(W + i * 1.3), 0, qa); qa.multiply(q1.setFromAxisAngle(Z, roll + hips * [.8, .42, .1][i] + tw * s(W + .5) * (i - 1))); pos.add(v1.set(seg[i][1][0] - seg[i][0][0], seg[i][1][1] - seg[i][0][1], seg[i][1][2] - seg[i][0][2]).applyQuaternion(qa)); set(B.s1 + i, pos, qa); }
      { const a = pit - c.arch, y = YA[4] * bend + swy * s(W + 2.6); Q(a, y, 0, qa); qa.multiply(q1.setFromAxisAngle(Z, roll + tw * s(W + .5))); if (lv > .002) qa.slerp(Q(0, y, roll, q1), .3 * lv); bo[B.chest].quaternion.copy(qa); }
      const bs = lerp(.013, .034, sn); bo[B.s1].scale.set(1 + breathe * bs, 1 + breathe * bs * .8, 1); bo[B.s2].scale.set(1 + breathe * bs * .85, 1 + breathe * bs * .7, 1); bo[B.chest].scale.setScalar(1 + breathe * bs * .3);
      const chQ = bo[B.chest].quaternion, peQ = bo[B.pel].quaternion, thC = YA[4] * bend, thP = YA[0] * bend;

      /* ---- neck and head: a cat keeps its head level and still while the body works underneath ---- */
      const lk = o.look && !snooze ? o.look : null; let ty = 0, tp = 0; if (lk) { ty = clamp(lk[0], -1.3, 1.3); tp = clamp(lk[1], -.7, .8); } else if (P === 'stand' || P === 'sit' || P === 'peer' || P === 'sitlow' || P === 'sphinx' || P === 'lounge' || P === 'loaf' || P === 'wake') { this.gl -= dt; if (this.gl < 0) { this.gl = rnd(.9, 4.2); const calm = P === 'loaf' ? .5 : 1; this.gy = rnd(-.85, .85) * calm; this.gp = rnd(-.16, .2) * calm; } ty = this.gy; tp = this.gp; } else if (wk > .3) ty = clamp(tr * .16, -.4, .4);
      for (const [k, v, g] of [['hyaw', 'vyaw', ty], ['hpit', 'vpit', tp]]) { const w = 10, d = this[k] - g, j = (this[v] + w * d) * dt, e = Math.exp(-w * dt); this[v] = (this[v] - w * j) * e; this[k] = g + (d + j) * e; if (!Number.isFinite(this[k])) this[k] = this[v] = 0; }
      const hyw = c.hy + ex.hy, nb = v1.set(J.neck[0] - J.chest[0], J.neck[1] - J.chest[1], J.neck[2] - J.chest[2]).applyQuaternion(chQ).add(bo[B.chest].position); /* on its back a cat tucks its chin: the neck bends until back and head both rest on the floor */
      if (c.back > .3 && !(c.hang > .2)) this.nb = clamp((this.nb || 0) + this.gap * 4.6 * (o.snap ? 1 : Math.min(1, dt * 9)), 0, 1.25); else if (this.nb) this.nb = this.nb < .004 ? 0 : this.nb * Math.exp(-dt * 9);
      Q(c.nk + ex.nk + (this.nb || 0) + this.bow * .5 + pit * .25 + this.hpit * .3 + wk * .08 * (1 - run), thC + this.hyaw * .45 + hyw * .5, roll * .6, q1); set(B.neck, nb, q1);
      const hb = v2.set(J.head[0] - J.neck[0], J.head[1] - J.neck[1], J.head[2] - J.neck[2]).applyQuaternion(q1).add(nb); hb.y -= bob * s(W * 2 + 1.5) * .8; Q(c.hp + ex.hp + this.bow * .4 + this.hpit + s(t * 1.1) * .012, thC + hyw + this.hyaw, c.hr + ex.hr + (o.tilt || 0), q2);
      { const lift = v3.set(0, p.hr * .42, p.hr * .42).applyQuaternion(q2).y, rest = p.hr * lerp(.8, .86, Math.abs(s(c.hr))) - lift; hb.y = lerp(Math.max(lerp(hb.y, rest, c.hd), rest), hb.y, lo); }

      /* a paw up at the face: its place is on the head and the arm follows it there; it always stays outside of the head. When the arm is too short, the head comes down to it */
      let far = 0; for (let i = 0; i < 2; i++) {
        const U = UP[i], w = i ? c.mb : c.ma; U.w = w > .01 ? smooth(clamp(w)) : 0; if (!U.w) continue; const r = p.legs[i ? 'fr' : 'fl'], h = p.hr, reach = (L2(r[0], r[1]) + L2(r[1], r[2])) * .975; U.jt.set(r[0][0] - J.chest[0], r[0][1] - J.chest[1], r[0][2] - J.chest[2]).applyQuaternion(chQ).add(bo[B.chest].position);
        for (let k = 0; k < 2; k++) {
          U.n.set(c.mx + ex.mx, c.my + ex.my, c.mz + ex.mz); const l = U.n.length(); if (l < .05) U.n.set(0, -.4, .9); U.p.copy(U.n).multiplyScalar(h * Math.max(1, 1.03 / Math.max(l, .05))); U.p.y += h * .42; U.p.z += h * .42; U.p.applyQuaternion(q2).add(hb); U.n.normalize().applyQuaternion(q2);
          U.t.subVectors(U.p, U.jt); U.t.addScaledVector(U.n, -U.t.dot(U.n)); if (U.t.lengthSq() < 1e-6) U.t.set(0, 1, 0); U.t.normalize(); U.q.setFromRotationMatrix(M9.makeBasis(v3.crossVectors(U.n, U.t), U.n, U.t)); U.wr.set(0, r[2][1] - .004, r[2][2] - r[3][2] - .016).applyQuaternion(U.q).add(U.p);
          const D = U.wr.distanceTo(U.jt) - reach; if (k || D <= 0) break; far = Math.max(far, D); hb.addScaledVector(v4.subVectors(U.jt, U.wr).normalize(), Math.min(D, .05) * U.w);
        }
      }
      this.bow = o.snap ? 0 : clamp(this.bow + (far > .012 ? (far - .012) * 26 : UP[0].w + UP[1].w > .3 ? -.06 : -1.4) * dt); set(B.head, hb, q2);

      /* ---- ears ---- */
      this.earT -= dt; if (this.earT < 0) { this.earT = snooze ? rnd(3, 9) : rnd(1, 5); this.earS = rnd() < .5 ? 0 : 1; this.earK = 1; } this.earK = Math.max(0, this.earK - dt * 3.6); for (let i = 0; i < 2; i++) { const b = B.earL + i, sd = i ? -1 : 1; v3.set(p.rest[b][0] - p.rest[B.head][0], p.rest[b][1] - p.rest[B.head][1], p.rest[b][2] - p.rest[B.head][2]).applyQuaternion(q2).add(hb); let e = c.ear; for (const U of UP) if (U.w > .3) e = Math.max(e, clamp(1.35 - U.p.distanceTo(v3) / (p.hr * .62)) * U.w * .8); const k = this.earS === i ? s(this.earK * 14) * .26 * this.earK : 0, tn = clamp(this.hyaw * sd * .12, -.12, .12); Q(-e * 1.2, sd * (e * 1.5 + k + tn), -sd * e * .8, q1); qa.copy(q2).multiply(q1); set(b, v3, qa); }

      /* ---- tail: a chain that lags behind the hips and rests on the floor ---- */
      { const T0 = p.tb[0], q0 = v5.set(T0[0], T0[1] - J.pel[1], T0[2] - J.pel[2]).applyQuaternion(peQ).add(bo[B.pel].position), L7 = p.tl / 7, low = lerp(.028 * p.th, -.7, Math.max(lo, clamp(Math.abs(c.fr) + Math.abs(c.fp))));  const tw = Math.max(0, c.tw + ex.tw); /* slow and heavy, or fast and wild: the beat glides from one to the other, only the tip may twitch by itself */ this.tb9 = (this.tb9 ?? t * 2.1) + dt * lerp(2.1, 6.2, smooth(clamp((tw - .24) / .3))); let a = c.tp + ex.tp - (1 - rs) * pit * .3, w = -thP - this.tr * .05; for (let i = 0; i < 7; i++) { a += (i ? c.tc : 0) + s(t * 1.3 - i * .5) * tw * .25; if (ex.tt && i > 3) w += s(t * 2.6 - i * .5) * (.4 + .6 * twitch(t + .4, .21)) * ex.tt * (i - 3) * .3; w += (i ? c.ty : c.ty * .5) + s(this.tb9 - i * .75) * tw * (.35 + i * .12) - tr * .035 + amp * s(W - i * .55) * .06; if (snooze && i > 4) w += s(t * 5) * .12 * twitch(t, .31); if (p.kink && i > 3) w += p.kink * .5; if (L.bob && c.tw > .11) w += s(t * 15) * .3 * Math.min(1, c.tw * 3) * twitch(t, .9); /* a short tail wags in short bursts */ let dy = s(a) * L7; if (q0.y + dy < low) dy = clamp(low - q0.y, -L7 * .95, L7 * .8); const ho = Math.sqrt(Math.max(0, L7 * L7 - dy * dy)), dir = v4.set(s(w) * ho, dy, -Math.cos(w) * ho).normalize(); q1.setFromUnitVectors(v1.set(0, 0, -1), dir); set(B.tail + i, q0, q1); q0.addScaledVector(dir, L7); if (dy > s(a) * L7 + 1e-4) a = Math.max(a, 0); } }

      /* ---- legs ---- */
      for (let n = 0; n < 4; n++) {
        const [nm, i0, F, front] = LEGS[n], r = p.legs[nm], par = front ? B.chest : B.pel, pj = front ? J.chest : J.pel, last = r.length - 1, R = r[last], pQ = bo[par].quaternion, pP = bo[par].position, th = front ? thC : thP, fs = front ? c.fs : c.hs, o0 = c[F + 0], o1 = c[F + 1] + ex[F + 1], o2 = c[F + 2] + ex[F + 2], g = TMP[n].g, jt = TMP[n].j;
        jt.set(r[0][0] - pj[0], r[0][1] - pj[1], r[0][2] - pj[2]).applyQuaternion(pQ).add(pP);
        const lx = (R[0] + o0 + (front ? 0 : ex[F + 0])) * lerp(1, .62, amp * (1 - run * .5)), lz = R[2] - pj[2] + o2 * lerp(1, .75, p.kit) * (L.munch ? .8 : 1), cs = Math.cos(th), sn = s(th); g.set(pP.x * (front ? 1 : 1) + lx * cs + lz * sn, R[1] + o1 * lerp(1, .8, p.kit) * (L.munch && !front ? .78 : 1), pP.z - lx * sn + lz * cs);
        if (fs > .01) { v2.set(R[0] - pj[0] + o0, (R[1] - pj[1]) * 1 + o1, R[2] - pj[2] + o2).applyQuaternion(pQ).add(pP); g.lerp(v2, fs); if (!loose) g.y = Math.max(g.y, R[1]); }
        let lift = 0, flex = 0; if (wk > .02) { const u0 = ((ph + this.phs[n]) % 1 + 1) % 1; let z; if (n < 2) this.ft[n * 3 + 2] = u0 < duty ? 1 : 0; if (u0 < duty) z = .5 - u0 / duty; else { const u = (u0 - duty) / (1 - duty); z = smooth(u) - .5; lift = s(Math.pow(u, .8) * Math.PI); flex = s(Math.min(1, u * 1.35) * Math.PI) * (1 - u * .5); } const T1 = gs * duty * wk; const gx = g.x; g.x += z * tr * g.z * T1; g.z += z * (sp - tr * gx) * T1; g.y += lift * lerp(lerp(.042, .062, trot), .1, run) * (p.leg / .36) * wk; }
        if (front) { this.ft[n * 3] = g.x; this.ft[n * 3 + 1] = g.z; } /* where the front paws are: muddy ones leave a print there */
        const by = th * .8;
        if (front) {
          const wr = v3.copy(g); wr.y += r[2][1] - r[3][1]; wr.z += r[2][2] - r[3][2]; const up = clamp(o1 * 4); if (up > .2) wr.z -= .01; const w2 = TMP[n].w, el = TMP[n].e; w2.copy(wr); v4.set(0, 0, -1); if (fs > .5) v4.applyQuaternion(chQ); else v4.applyAxisAngle(Y, th); v4.y = -.25; const U = UP[n]; if (U.w) { w2.lerp(U.wr, U.w); v4.lerp(v5.set(Math.sign(r[0][0]) * .75, -.9, .1).applyAxisAngle(Y, th), U.w); } ik(jt, w2, L2(r[0], r[1]), L2(r[1], r[2]), v4.clone(), el); dirQ(r[0], r[1], jt, el, q1); set(i0, jt, q1); dirQ(r[1], r[2], el, w2, q1); set(i0 + 1, el, q1); Q(flex * 1.15 * wk + up * .7 + fs * .55, by, 0, q1); if (U.w) q1.slerp(U.q, U.w); set(i0 + 2, w2, q1);
        } else {
          const an = v3.copy(g); an.y += r[3][1] - r[4][1]; an.z += r[3][2] - r[4][2]; const m = c.meta * .95 - lift * .4 * wk, md = TMP[n].m, hk = TMP[n].h, kn = TMP[n].k; md.set(r[2][0] - r[3][0], r[2][1] - r[3][1], r[2][2] - r[3][2]).applyAxisAngle(X, -m); if (fs > .5) md.applyQuaternion(peQ); else md.applyAxisAngle(Y, th);
          /* a leg held up for washing: stretched from the hip to the toes, the sole looks away from the body */
          const lu = clamp((o1 - .2) * 5) * (1 - fs), dv = TMP[n].e; if (lu > 0) { dv.subVectors(g, jt).normalize(); an.lerp(v1.copy(g).addScaledVector(dv, -.034), lu); md.lerp(v1.copy(dv).multiplyScalar(-md.length()), lu); }
          hk.copy(an).add(md); if (!loose) hk.y = Math.max(hk.y, .034); if (fs > .5) v4.set(0, 0, 1).applyQuaternion(peQ); else v4.set(Math.sign(r[0][0]) * (.15 + c.meta * .35), .2, 1).applyAxisAngle(Y, th); ik(jt, hk, L2(r[0], r[1]), L2(r[1], r[2]), v4.clone(), kn); const a2 = TMP[n].f; a2.copy(hk).sub(md);
          dirQ(r[0], r[1], jt, kn, q1); set(i0, jt, q1); dirQ(r[1], r[2], kn, hk, q1); set(i0 + 1, kn, q1); dirQ(r[2], r[3], hk, a2, q1); set(i0 + 2, hk, q1); Q(flex * .95 * wk + fs * .6, by, 0, q1); if (lu > 0) { v2.set(Math.sign(r[0][0]) * .5, 0, 1).applyAxisAngle(Y, th); v2.addScaledVector(dv, -v2.dot(dv)).normalize().negate(); q1.slerp(qa.setFromRotationMatrix(M9.makeBasis(v3.crossVectors(v2, dv), v2, dv)), lu); } set(i0 + 3, a2, q1);
        }
      }

      /* ---- eyes and mouth ---- */
      this.blink -= dt; if (this.blink < 0) { this.blink = rnd(1.6, 6); this.bl = 1; } this.bl = Math.max(0, this.bl - dt * 6); let slow = 0; if (o.slow && c.lid < .5) { const u = t % 6.5; slow = u < 2.6 ? s(u / 2.6 * Math.PI) * .96 : 0; } this.setLid(clamp(Math.max(c.lid + ex.lid + (o.happy ? .5 : 0), s(this.bl * Math.PI) * (c.lid < .9 ? 1 : 0), slow)));
      this.matE.uniforms.gaze.value.set(clamp((ty - this.hyaw) * .8 + s(t * .7) * .06, -.4, .4), clamp(-(tp - this.hpit) * .8, -.3, .3), 1); const dl = P === 'crouch' || P === 'ready' || P === 'pounce' || P === 'bat' || P === 'sneak' || P === 'leap' || P === 'wrestle' || WIDE[P] || c.puff > .5 ? .95 : o.dil ?? .5; this.matE.uniforms.dil.value += (dl - this.matE.uniforms.dil.value) * Math.min(1, dt * 4);
      const mo = clamp(c.mouth + ex.mouth); if (this.mouth) { this.mouth.visible = mo > .06; this.mouth.scale.set(.75 + mo * .25, mo, 1); }
      const tg = clamp(ex.tg); if (this.tong) { const g = this.tong; g.visible = tg > .08; if (g.visible) { g.scale.set(1, 1, .25 + tg * .75); g.rotation.x = .1 + ex.tu * .55; } }

      /* ---- whole body: hanging by the scruff, rolled over, tipped in a jump, and always touching down softly ---- */
      const fq = this.sk.quaternion, sp0 = this.sk.position, fr = c.fr + ex.fr, pitch = o.pit || 0; if (c.hang > .004 || Math.abs(c.fp) > .004 || Math.abs(fr) > .004 || pitch) {
        const sw = o.swing || [0, 0]; Q(-sw[1] + c.fp + pitch, 0, 0, fq); q1.setFromAxisAngle(Z, sw[0] + ex.sway); fq.premultiply(q1); q1.setFromAxisAngle(Z, fr + (o.spin || 0)); fq.multiply(q1);
        v1.set(J.neck[0], J.neck[1] + p.hr * .28, J.neck[2] - p.hr * .1).applyQuaternion(fq).multiplyScalar(-1); v2.set(0, hy * .8, 0).applyQuaternion(fq).multiplyScalar(-1); v2.y += hy * .8; sp0.copy(v2).lerp(v1, clamp(c.hang));
      } else { fq.identity(); sp0.set(0, 0, 0); }
      if (c.cen > .01) { let x = 0, z = 0; for (const [i, w] of [[B.pel, .3], [B.s2, .22], [B.chest, .22], [B.head, .26]]) { v1.copy(bo[i].position).applyQuaternion(fq); x += v1.x * w; z += v1.z * w; } sp0.x -= (x + sp0.x) * c.cen; sp0.z -= (z + sp0.z) * c.cen; }
      const n = v1.copy(Y).applyQuaternion(qi.copy(fq).conjugate()), air = !!AIR[P] || !!o.air || c.hang > .2; if (!air) { const lo = this.lowest(v3.copy(n), sp0.y), want = clamp(-lo - c.sink, -1.4, .5) * (1 - run * wk); this.gnd += (want - this.gnd) * (o.snap || this.offg ? 1 : Math.min(1, dt * 16)); this.offg = 0; } else { this.gnd *= Math.exp(-dt * 10); if (c.hang > .6) this.offg = 1; } sp0.y += this.gnd; this.plane.set(n.x, n.y, n.z, air || o.air ? 9 : sp0.y);
      /* rough outline for keeping cats and furniture apart: hips, chest, head as x, z, radius */
      const O = this.orb, sc = p.scale, put = (k, i, y, z, r) => { v2.set(0, y, z).applyQuaternion(bo[i].quaternion).add(bo[i].position).applyQuaternion(fq).add(sp0); O[k] = v2.x * sc; O[k + 1] = v2.z * sc; O[k + 2] = r * sc; }; put(0, B.pel, 0, -.03, .125 * p.gir); put(3, B.chest, 0, 0, .12 * p.gir); put(6, B.head, p.hr * .42, p.hr * .5, p.hr * .95);
      this.o.scale.setScalar(sc); if (this.matF) { const u = this.matF.userData.u; u.uPuff.value = c.puff * (L.long ? .3 : 1) + (this.fluff || 0) * (L.long ? .5 : 1.3); u.uWind.value.set(s(t * 1.7) * .06, 0, -wk * .25 * clamp(sp)); }
    }
  }
  G.CatModel = Cat;
}
