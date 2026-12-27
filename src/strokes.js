// Stroke choreography. Body space: +x right, -z towards the net; t = seconds from contact.
// Each channel has its own keys, so the hips can lead, then the shoulders, the arm and last the racquet head.
// t -0.6 (ready) to -0.2 is the backswing, -0.2 to 0 the forward swing, then the finish and the recovery step.
// R hand, D racquet direction, N face normal, L free hand, hip/w pelvis and chest twist (+ = turned right),
// c crouch, l forward lean, b side lean, h jump, two = both hands on the grip, m weight shift [x, z],
// E/F where the right and left elbows point,
// fr/fl foot offsets [x, y, z], hr/hl heel raise.
const mixb = (a, b, k) => a + (b - a) * k;
const CH = { R: 3, D: 3, N: 3, L: 3, hip: 1, w: 1, c: 1, l: 1, b: 1, h: 1, two: 1, m: 2, fr: 3, fl: 3, hr: 1, hl: 1, E: 3, F: 3 };
export const AT = {}; let n = 0; for (const k in CH) { AT[k] = n; n += CH[k]; } export const SIZE = n;
const READY = { R: [.14, 1.0, -.40], D: [-.45, .72, -.45], N: [0, 0, -1], L: [-.14, 1.04, -.46], hip: 0, w: 0, c: .13, l: .24, b: 0, h: 0, two: 1, m: [0, 0], fr: [0, 0, 0], fl: [0, 0, 0], hr: 0, hl: 0, E: [.55, -1, .35], F: [-.55, -1, .35] };
const flat = o => { const v = new Float32Array(SIZE); for (const k in CH) [].concat(o[k]).forEach((x, i) => { v[AT[k] + i] = x; }); return v; };
export const REST = flat(READY);

const FH = { // open stance: both hands carry the racquet up, it drops and lags behind the hand, then wraps around the far shoulder
  '-.42': { R: [.32, 1.24, -.2], D: [.08, 1, -.05], N: [.3, 0, -1], L: [.35, 1.5, -.22], hip: .5, w: 1, two: 0, fl: [.08, .05, .04], E: [.6, -.9, .4], F: [-.1, -1, -.3] },
  '-.31': { R: [.46, 1.31, .07], D: [.06, .94, -.26], N: [.8, 0, -.6], L: [.43, 1.54, -.02], hip: .78, w: 1.42, c: .24, l: .12, two: 0, m: [.1, .03], fr: [-.1, 0, 0], fl: [.13, 0, .12], hl: .5, E: [.8, .1, 1], F: [.1, -1, -.3] },
  '-.2': { R: [.59, 1.2, .22], D: [.42, .6, .62], N: [.75, 0, -.5], L: [.16, 1.3, -.46], w: 1.4, c: .25, b: .08, two: 0, m: [.1, .02], hl: .5, E: [.7, -.3, .8], F: [-.4, -1, 0] },
  '-.1': { R: [.62, .84, .28], D: [.22, -.5, .84], N: [.9, 0, -.4], L: [-.2, 1.34, -.42], hip: .32, w: 1.08, c: .2, l: .13, two: 0, m: [.05, 0], hr: .1, hl: .45, E: [.4, -1, .3], F: [-1, -.5, .3] },
  0: { ball: 1, D: [.9, -.02, -.2], N: [0, -.06, -1], L: [-.42, 1.36, -.16], hip: -.26, w: .14, c: .1, l: .15, b: .08, two: 0, m: [-.02, -.1], fr: [-.1, 0, .04], fl: [.12, 0, -.02], hr: .6, hl: .1, E: [.3, -1, .1] },
  .07: { R: [.3, 1.32, -.64], D: [.4, .34, -.85], N: [-.9, -.2, -.3], L: [-.46, 1.4, -.08], w: -.36, E: [.5, -.6, -.6] },
  .16: { R: [-.06, 1.6, -.48], D: [-.86, .4, .02], N: [-.2, -.3, .9], L: [-.46, 1.38, -.12], hip: -.55, w: -.82, b: 0, m: [-.05, -.14], E: [.4, .05, -1] },
  .3: { R: [-.42, 1.4, -.1], D: [.42, .06, .9], N: [.9, 0, -.4], L: [-.42, 1.26, -.26], hip: -.64, w: -1.1, c: .1, l: .1, b: -.04, two: 0, fr: [-.06, 0, .14], fl: [.08, 0, -.14], hr: .9, hl: 0, E: [.2, .1, -1] },
  .4: { R: [-.38, 1.3, -.2], D: [.1, .06, .95], N: [.9, 0, -.2], w: -.92, two: .1, hr: .5, E: [.4, -.3, -.8] },
};
const BH = { // two hands: arms nearly straight at the take-back, the racquet head falls, the hands finish high in front of the far shoulder
  '-.42': { R: [-.26, 1.1, -.24], D: [-.2, .95, -.05], N: [-.3, 0, -1], hip: -.45, w: -.85, two: 1, fr: [.02, .03, -.04], F: [-.7, -.8, .4] },
  '-.31': { R: [-.41, 1.07, 0], D: [-.26, .92, .22], N: [-.55, 0, -.85], hip: -.78, w: -1.35, c: .2, l: .12, two: 1, m: [-.1, .05], fr: [-.12, .1, -.16], fl: [.04, 0, .06], F: [-.7, -.8, .5] },
  '-.2': { R: [-.43, .98, .1], D: [-.34, .5, .75], N: [-.75, 0, -.5], w: -1.34, c: .25, l: .14, b: -.07, two: 1, m: [-.08, .06], fr: [-.14, .02, -.3], F: [-.6, -.8, .6] },
  '-.1': { R: [-.42, .8, .1], D: [-.36, -.55, .74], N: [-.85, 0, -.5], hip: -.38, w: -1.1, c: .22, l: .16, two: 1, m: [-.04, 0], fr: [-.13, 0, -.32], fl: [.06, 0, .08], hl: .25, F: [-.5, -.9, .5] },
  0: { ball: 1, D: [-.9, -.02, -.25], N: [0, -.06, -1], hip: .14, w: -.28, c: .08, l: .16, b: -.05, two: 1, m: [-.02, -.16], hl: .7, F: [-.5, -.8, .1] },
  .07: { R: [-.17, 1.24, -.55], D: [-.38, .4, -.83], N: [.9, -.2, -.3], w: .16 },
  .16: { R: [.12, 1.5, -.5], D: [.45, .72, -.45], N: [.6, -.3, .6], hip: .45, w: .6, b: 0, m: [0, -.18], E: [.9, -.35, 0], F: [-.4, 0, -1] },
  .3: { R: [.27, 1.58, -.3], D: [-.86, .2, .48], N: [-.9, 0, .1], hip: .56, w: .9, c: .07, l: .08, b: .03, two: 1, fr: [-.12, 0, -.24], fl: [.08, 0, -.02], hl: .9, E: [.95, -.3, -.1], F: [-.2, .1, -1] },
  .4: { R: [.26, 1.45, -.3], D: [-.3, .72, .62], N: [-.9, 0, .2], w: .72, hl: .5, F: [-.4, -.3, -.8] },
};
const SERVE = { // both hands rise in front, deep knee bend under a straight tossing arm, the racquet drops behind the back, landing on the front leg
  '-.98': { R: [.16, .96, -.44], D: [.1, -.1, -1], N: [-1, 0, 0], L: [.1, 1.02, -.44], hip: .5, w: .6, c: .05, l: .08, two: 0, fr: [.02, 0, .2], fl: [.04, 0, -.14] },
  '-.86': { R: [.38, .98, -.3], D: [.6, -.1, -.75], N: [-.8, 0, -.6], L: [.17, 1.24, -.42], w: .74, c: .06, E: [.4, -1, .3] },
  '-.62': { R: [.54, 1.27, -.06], D: [.3, .94, -.1], N: [.5, 0, -.8], L: [.12, 1.98, -.38], hip: .72, w: 1.15, c: .17, l: -.1, m: [0, .05], E: [.5, -1, .3] },
  '-.34': { R: [.38, 1.51, .06], D: [-.04, .97, .2], N: [.5, 0, -.8], L: [.06, 1.96, -.32], hip: .74, w: 1.24, c: .34, l: -.22, b: .16, h: 0, m: [0, -.13], hr: .5, hl: .1, E: [.8, -.5, .7] },
  '-.22': { R: [.44, 1.57, .17], D: [.0, .5, .85], N: [.7, 0, -.4], L: [-.02, 1.78, -.4], hip: .6, w: 1.12, c: .26, h: 0, E: [.95, .1, .5] },
  '-.13': { R: [.4, 1.68, .15], D: [.12, -.93, .3], N: [.8, 0, .3], L: [-.12, 1.32, -.36], hip: .1, w: .8, c: .08, l: -.1, h: .07, fr: [.02, 0, .2], hr: .8, hl: .4, E: [.9, .4, -.2] },
  '-.055': { R: [.36, 1.88, .02], D: [.62, -.32, .7], N: [.5, 0, -.8], w: .36, h: .2, E: [.7, .4, -.6] },
  0: { ball: 1, D: [.06, .97, -.2], N: [0, 0, -1], L: [-.14, 1.12, -.24], hip: -.16, w: 0, E: [.6, .2, -.8], c: -.02, l: .2, b: -.3, h: .3, two: 0, m: [.04, -.24], fr: [.02, .04, .24], hr: 1, hl: .9 },
  .07: { R: [.12, 1.62, -.6], D: [-.05, .12, -1], N: [-.8, -.5, 0], w: -.36, l: .3, E: [.6, .3, -.8] },
  .15: { R: [-.1, 1.12, -.56], D: [-.3, -.8, -.5], N: [-1, .1, .2], L: [-.3, 1.14, -.2], h: .14, hip: -.46, E: [.6, 0, -.8], fr: [.02, .22, .4] },
  .28: { R: [-.4, .92, -.14], D: [-.62, .42, .66], N: [-.5, .3, -.8], L: [-.62, 1.2, .04], hip: -.56, w: -.92, E: [.6, -.7, -.5], c: .18, l: .46, b: -.05, h: 0, two: 0, m: [0, -.24], fr: [0, .55, .5], fl: [.02, 0, -.3], hr: 1, hl: 0 },
  .42: { R: [-.34, .92, -.22], D: [-.6, .1, .5], L: [-.5, 1.12, -.04], l: .34, two: .05, m: [0, -.16], fr: [0, .2, .2], fl: [.02, 0, -.16] },
};
const over = (a, b) => { const o = { ...a }; for (const t in b) o[t] = { ...a[t], ...b[t] }; return o; };
const early = Object.fromEntries(Object.entries(SERVE).filter(([t]) => +t > -.2));
const K = {
  fh: FH, bh: BH, serve: SERVE,
  fhflat: over(FH, { '-.1': { R: [.6, .94, .26], D: [.62, -.14, .75] }, 0: { D: [.92, .05, -.2], N: [0, 0, -1] }, .07: { R: [.36, 1.1, -.72], D: [.62, .12, -.75], N: [-.75, 0, -.6] }, .16: { R: [.06, 1.32, -.68], D: [-.3, .6, -.74], N: [-.8, -.2, .4], E: [.6, -.35, -.7] }, .3: { R: [-.27, 1.4, -.28], D: [-.6, .1, .7] } }),
  bhflat: over(BH, { '-.1': { R: [-.43, .9, .04], D: [-.64, -.12, .75] }, 0: { D: [-.92, .05, -.22], N: [0, 0, -1] }, .07: { R: [-.24, 1.08, -.6], D: [-.58, .12, -.78], N: [.75, 0, -.6] }, .16: { R: [.04, 1.26, -.58], D: [.3, .6, -.74], N: [.8, -.2, .4] }, .3: { R: [.28, 1.38, -.28], D: [.65, .15, .65] } }),
  fhlob: over(FH, { '-.1': { R: [.56, .78, .2], c: .24 }, 0: { D: [.88, .1, -.25], N: [0, .35, -1] }, .07: { R: [.36, 1.4, -.52], D: [.5, .6, -.6], N: [-.3, .5, -.6] }, .16: { R: [.14, 1.7, -.42], D: [-.05, .95, -.3], N: [-.5, .2, -.6] }, .3: { R: [-.1, 1.66, -.26], D: [-.45, .8, .25], N: [-.4, 0, -.7], l: 0 } }),
  bhlob: over(BH, { '-.1': { R: [-.42, .77, .02], c: .24 }, 0: { D: [-.88, .1, -.25], N: [0, .35, -1] }, .07: { R: [-.28, 1.34, -.5], D: [-.5, .6, -.6], N: [.3, .5, -.6] }, .16: { R: [-.06, 1.58, -.42], D: [.05, .95, -.3], N: [.5, .2, -.6] }, .3: { R: [.14, 1.6, -.28], D: [.45, .8, .25], N: [.4, 0, -.7], l: 0 } }),
  fhslice: over(FH, { '-.31': { R: [.46, 1.42, 0], D: [.25, .93, .1], N: [.2, .2, -.9] }, '-.2': { R: [.5, 1.44, .1], D: [.35, .85, .3], N: [.3, .3, -.8], w: .9 }, '-.1': { R: [.54, 1.3, .06], D: [.7, .55, .4], N: [.2, .4, -.8], w: .7 }, 0: { D: [.88, .22, -.2], N: [0, .28, -1], w: .2, c: .16 }, .07: { R: [.36, .96, -.62], D: [.72, .3, -.62], N: [-.3, .6, -.6], w: 0 }, .16: { R: [.14, .98, -.68], D: [.3, .5, -.8], N: [-.3, .7, -.2], w: -.2, hip: -.2 }, .3: { R: [-.06, 1.12, -.58], D: [-.15, .7, -.68], N: [-.4, .6, 0], w: -.35, hip: -.25, c: .13, hr: .4 }, .4: { R: [0, 1.1, -.5], D: [-.25, .7, -.6], N: [-.2, .3, -.6], w: -.25 } }),
  bhslice: over(BH, { // the racquet lies behind the head, chops down and through, then rises while the arms open like wings
    '-.42': { L: [-.2, 1.34, -.14], two: .3 }, '-.31': { R: [-.28, 1.33, -.1], D: [.24, .76, .6], N: [-.3, .3, -.9], L: [-.2, 1.56, .08], two: 0 }, '-.2': { R: [-.3, 1.37, -.04], D: [.5, .5, .7], N: [-.4, .5, -.7], L: [-.15, 1.52, .17], two: 0 }, '-.1': { R: [-.4, 1.27, 0], D: [-.55, .74, .38], N: [-.2, .4, -.8], L: [-.42, 1.36, .2], w: -.95, two: 0 },
    0: { D: [-.9, .22, -.2], N: [0, .28, -1], L: [-.54, 1.12, .32], hip: -.2, w: -.6, c: .16, two: 0 }, .07: { R: [-.12, .97, -.6], D: [-.66, .12, -.74], N: [.24, .7, -.65], L: [-.6, 1.04, .38], w: -.4 },
    .16: { R: [.36, .98, -.52], D: [.42, -.1, -.9], N: [.3, .9, 0], L: [-.64, 1.06, .36], hip: -.08, w: -.14, E: [.5, -.6, .3] }, .3: { R: [.66, 1.42, -.26], D: [.42, .86, -.3], N: [.6, .1, -.7], L: [-.66, 1.14, .3], hip: 0, w: .1, c: .08, l: .1, two: 0, hl: .8, E: [.6, -.5, .4] }, .4: { R: [.6, 1.62, -.22], D: [-.3, .94, .05], N: [.3, .1, -.9], L: [-.6, 1.12, .26], w: .14, two: 0, E: [.7, -.4, .4] } }),
  // Forehand finishes: around the hip, or over the head
  fhbas: over(FH, { .16: { R: [-.04, 1.26, -.56], D: [-.88, .15, -.4], N: [-.3, -.3, .8], E: [.6, -.5, -.6] }, .3: { R: [-.32, 1.14, -.22], D: [-.6, -.35, .7], w: -.95, E: [.6, -.45, -.7] }, .4: { R: [-.28, 1.14, -.26], D: [-.55, -.2, .6] } }),
  fhlasso: over(FH, { .07: { R: [.36, 1.4, -.56], D: [.3, .72, -.6], N: [-.8, 0, -.5] }, .16: { R: [.24, 1.72, -.36], D: [-.45, .75, .1], N: [-.6, 0, .5], E: [.9, .1, -.6] }, .3: { R: [.08, 1.7, -.28], D: [.35, -.6, .62], N: [.9, .3, 0], w: -.75, E: [.95, .15, -.6] }, .4: { R: [.04, 1.5, -.3], D: [.1, .1, .9], N: [.9, 0, -.2], w: -.65, E: [.8, -.2, -.6] } }),
  // One-handed backhand: side-on, the arm straightens, the free arm stays back
  bh1: over(BH, {
    '-.42': { L: [-.3, 1.24, -.16], two: .4 }, '-.31': { R: [-.32, 1.3, -.02], D: [-.2, .93, .25], L: [-.4, 1.4, .16], two: 0 }, '-.2': { R: [-.36, 1.08, .04], D: [-.4, .4, .8], L: [-.44, 1.24, .22], w: -1.42, two: 0 }, '-.1': { R: [-.38, .84, 0], D: [-.6, -.3, .72], L: [-.48, 1.12, .28], w: -1.3, two: 0 },
    0: { L: [-.54, 1.08, .3], hip: -.2, w: -.66, two: 0 }, .07: { R: [-.12, 1.26, -.62], D: [-.35, .4, -.85], N: [.9, -.1, -.3], L: [-.58, 1.12, .36], w: -.46 },
    .16: { R: [.22, 1.56, -.5], D: [.35, .85, -.4], N: [.8, -.1, .3], L: [-.6, 1.16, .38], hip: -.05, w: -.2, two: 0 }, .3: { R: [.5, 1.62, -.2], D: [.5, .75, .35], N: [.8, 0, -.4], L: [-.56, 1.14, .34], hip: .05, w: .08, two: 0 }, .4: { R: [.42, 1.42, -.3], D: [.3, .9, .1], N: [.5, 0, -.8], w: .06, two: .1 } }),
  serve2: over(SERVE, { '-.62': { fr: [.02, 0, .2] }, '-.42': { fr: [-.12, 0, .02] }, '-.13': { fr: [-.12, 0, .02] }, 0: { fr: [-.08, .04, .14] } }),
  // Volleys: short, in front, a step into the ball, hardly any finish.
  fhvol: { // both arms stay in front: the free hand points under the ball, the hitting arm lengthens through it
    '-.42': { R: [.27, 1.16, -.38], D: [.12, .95, -.12], L: [.02, 1.22, -.52], w: .3, hip: .18, c: .2, l: .26, two: .2 },
    '-.2': { R: [.42, 1.26, -.24], D: [.34, .9, .2], N: [.2, .15, -1], L: [.04, 1.18, -.62], hip: .32, w: .64, c: .26, l: .26, two: 0, m: [.07, .03], hl: .3 },
    '-.1': { R: [.46, 1.22, -.26], D: [.5, .82, .16], N: [.12, .18, -1], L: [0, 1.14, -.64], w: .54, hip: .24, two: 0, fl: [.06, .06, -.2] },
    0: { ball: 1, D: [.74, .6, -.14], N: [0, .16, -1], L: [-.1, 1.12, -.56], hip: .08, w: .24, c: .28, l: .32, two: 0, m: [.04, -.17], fl: [.06, 0, -.42], hr: .6 },
    .09: { R: [.35, 1.08, -.72], D: [.66, .42, -.56], N: [-.2, .32, -1], L: [-.2, 1.16, -.46], w: .02, two: 0, m: [.02, -.2] },
    .2: { R: [.24, 1.08, -.74], D: [.42, .42, -.78], N: [-.2, .3, -1], L: [-.24, 1.2, -.38], hip: -.04, w: -.14, c: .25, l: .3, two: 0, m: [0, -.18], fl: [.05, 0, -.34], hr: .6 },
    .36: { R: [.18, 1.04, -.56], D: [.0, .66, -.6], N: [0, .15, -1], L: [-.16, 1.12, -.44], w: -.04, c: .18, two: .3, fl: [.03, .03, -.14], hr: .3 },
  },
  bhvol: { // the free hand carries the throat by the far shoulder, then the racquet cuts across and the arms open
    '-.42': { R: [-.12, 1.14, -.36], D: [-.24, .95, -.1], L: [-.2, 1.4, -.38], w: -.36, hip: -.22, c: .2, l: .24, two: 0 },
    '-.2': { R: [-.25, 1.24, -.2], D: [-.36, .9, .22], N: [-.2, .15, -1], L: [-.36, 1.5, -.13], hip: -.42, w: -.86, c: .26, l: .22, two: 0, m: [-.08, .03], hr: .3 },
    '-.1': { R: [-.3, 1.24, -.22], D: [-.52, .82, .14], N: [-.12, .2, -1], L: [-.44, 1.46, -.1], w: -.78, hip: -.36, two: 0, fr: [-.08, .06, -.22] },
    0: { ball: 1, D: [-.78, .56, -.12], N: [0, .22, -1], L: [-.58, 1.34, .04], hip: -.24, w: -.5, c: .28, l: .3, two: 0, m: [-.05, -.17], fr: [-.12, 0, -.44], hl: .6 },
    .09: { R: [.06, 1.0, -.68], D: [-.8, .16, -.5], N: [0, .5, -1], L: [-.66, 1.24, .1], w: -.36, two: 0, m: [-.02, -.2] },
    .2: { R: [.32, 1.02, -.56], D: [-.86, .06, -.46], N: [.05, .5, -1], L: [-.68, 1.18, .06], hip: -.12, w: -.16, c: .24, l: .28, two: 0, m: [0, -.18], fr: [-.1, 0, -.36], hl: .6, E: [1, -.3, .2] },
    .36: { R: [.22, 1.02, -.5], D: [-.56, .5, -.5], N: [0, .15, -1], L: [-.36, 1.1, -.24], w: -.04, c: .18, two: .2, fr: [-.04, .03, -.14], hl: .3 },
  },
  smash: over(early, { // compact: the racquet goes straight up beside the head, the free arm sights the ball, weight on the front leg
    '-.42': { R: [.25, 1.4, -.26], D: [.04, 1, -.12], N: [.4, 0, -.9], L: [.02, 1.6, -.42], hip: .5, w: .8, c: .14, l: .06, two: 0, fr: [.04, 0, .16], fl: [0, 0, -.1], E: [.6, -1, .3] },
    '-.3': { R: [.33, 1.53, -.06], D: [-.04, .99, .08], N: [.5, 0, -.8], L: [-.02, 1.98, -.32], hip: .66, w: 1.12, c: .16, l: -.07, b: .06, h: 0, two: 0, m: [0, -.02], fr: [.04, .02, .24], hr: .5, hl: 0, E: [.8, -.6, .6] },
    '-.2': { R: [.4, 1.6, .1], D: [.02, .42, .9], N: [.7, 0, -.4], L: [-.03, 1.94, -.32], hip: .6, w: 1.08, c: .17, l: -.08, h: 0, two: 0, m: [0, -.05], fr: [.05, .1, .3], fl: [0, 0, -.12], hr: .9, E: [.95, 0, .5] },
    '-.13': { L: [-.1, 1.5, -.38], hip: .2, l: -.03, h: 0, fr: [.05, .1, .3], hl: .1 }, '-.055': { h: 0 },
    0: { L: [-.18, 1.2, -.26], hip: -.1, h: 0, l: .16, b: -.22, m: [.02, -.16], fr: [.05, .03, .24], fl: [0, 0, -.12], hr: 1, hl: .5 },
    .07: { w: -.3, l: .2 }, .15: { h: 0, hip: -.36, L: [-.28, 1.18, -.2], fr: [.03, .06, .12] },
    .28: { R: [-.38, .95, -.18], D: [-.72, .12, .55], N: [-.5, .3, -.8], L: [-.4, 1.18, -.12], hip: -.42, w: -.78, c: .1, l: .24, b: 0, m: [0, -.12], fr: [.02, .04, -.12], fl: [0, 0, 0], hr: .3, hl: 0 },
    .42: { R: [-.3, .96, -.28], D: [-.62, .4, .25], L: [-.34, 1.1, -.22], l: .24, m: [0, -.06], fr: [0, 0, -.06], fl: [0, 0, 0] } }),
};
const TR = {};
for (const s in K) {
  const keys = Object.entries(K[s]).map(([t, k]) => [+t, k]).sort((a, b) => a[0] - b[0]); if (keys[0][0] > -.6) keys.unshift([-.6, READY]); else { const k0 = keys[0][1]; keys[0][1] = { ...READY, ...k0 }; } keys.push([.6, READY]);
  TR[s] = []; for (const c in CH) for (let i = 0; i < CH[c]; i++) { const t = [], v = []; let ball = -1; for (const [kt, k] of keys) { if (c === 'R' && k.ball) { ball = t.length; t.push(kt); v.push(0); } else if (k[c] !== undefined) { t.push(kt); v.push([].concat(k[c])[i]); } } TR[s].push({ t, v, ball, i, d: c === 'D' ? t.indexOf(0) : -1, pre: ball > 0 ? v[ball - 1] : 0, post: ball > 0 ? v[ball + 1] : 0 }); }
}
// Smooth curve through the keys: never overshoots them, never stops at one it is only passing through.
const slope = (t, v, i) => {
  if (!i || i === t.length - 1) return 0; const a = t[i] - t[i - 1], b = t[i + 1] - t[i], p = (v[i] - v[i - 1]) / a, q = (v[i + 1] - v[i]) / b; if (p * q <= 0) return 0;
  const m = (p * b + q * a) / (a + b), l = 3 * Math.min(Math.abs(p), Math.abs(q)); return Math.sign(m) * Math.min(Math.abs(m), l);
};
export const pick = (kind, type, volley, g = {}) => kind === 'serve' ? (g.feet ? 'serve2' : 'serve') : kind === 'smash' ? kind : volley ? kind + 'vol' : type === 'drop' || type === 'slice' ? kind + 'slice'
  : kind === 'bh' && g.bh1 ? 'bh1' : type === 'flat' || type === 'lob' ? kind + type : kind === 'fh' && g.fin ? 'fh' + g.fin : kind;
const lim = v => v < 0 ? 0 : v > 1 ? 1 : v, bell = (u, a, b, c, d) => { const s = x => x * x * (3 - 2 * x); return s(lim((u - a) / (b - a))) * s(lim((d - u) / (d - c))); };
/** What the ball imposes on the stroke, 0..1 each: low, high, wide, jammed against the body, late. */
export const read = b => b && { low: lim((.8 - b[1]) / .45), high: lim((b[1] - 1.2) / .55), wide: lim((Math.abs(b[0]) - .95) / .5), jam: lim((.5 - Math.abs(b[0])) / .35), late: lim((b[2] + .22) / .35) };

/** Pose of stroke `name` at time u. `ball` is the contact point in body space, if known. */
export function pose(name, u, ball, out, g = {}, pw = .5) {
  const T = TR[name], R = [0, 0, 0], KD = K[name][0].D, D = [...KD], over = name[0] === 's', sd = over ? 0 : name[0] === 'b' ? -1 : 1, q = over ? null : read(ball);
  if (q) { // the racquet head drops for a low ball, rises for a high one, and tucks in when the ball is on the body
    const l = Math.hypot(...D); for (let j = 0; j < 3; j++) D[j] /= l; D[1] += q.high * .45 - q.low * (name.endsWith('vol') ? .8 : .42); D[2] += q.late * .45; const j = q.jam * .5; D[0] += (sd * .5 - D[0]) * j; D[1] += ((ball[1] > 1.15 ? .8 : -.75) - D[1]) * j;
  }
  const drop = name === 'smash' && ball ? lim((2.35 - ball[1]) / .5) : 0; if (drop) { D[0] += drop * .5; D[2] -= drop * .3; }
  if (ball) { const l = Math.hypot(...D); for (let j = 0; j < 3; j++) R[j] = ball[j] - D[j] / l * .485; }
  // A ball met far from the usual place (well behind, or at full stretch) draws the swing before it and the finish after it along.
  const mid = i => { const { t, ball: b, pre, post } = T[AT.R + i]; return pre + (post - pre) * (t[b] - t[b - 1]) / (t[b + 1] - t[b - 1]); };
  const off = ball && name !== 'serve' && name !== 'serve2' ? [0, 1, 2].map(i => R[i] - mid(i)) : null, pull = off ? lim((Math.hypot(...off) - .5) / .5) * .6 : 0;
  for (let c = 0; c < SIZE; c++) {
    const { t, v, ball: b, i, d, pre, post } = T[c]; if (b >= 0) { v[b] = R[i]; v[b - 1] = pre + (off ? off[i] * pull : 0); v[b + 1] = post + (off ? off[i] * pull : 0); } if (d >= 0) v[d] = D[i];
    if (u <= t[0]) { out[c] = v[0]; continue; } const e = t.length - 1; if (u >= t[e]) { out[c] = v[e]; continue; }
    let k = 0; while (u > t[k + 1]) k++; const h = t[k + 1] - t[k], x = (u - t[k]) / h, x2 = x * x, x3 = x2 * x;
    out[c] = v[k] * (2 * x3 - 3 * x2 + 1) + slope(t, v, k) * h * (x3 - 2 * x2 + x) + v[k + 1] * (3 * x2 - 2 * x3) + slope(t, v, k + 1) * h * (x3 - x2);
  }
  // The player's own backswing: ample or compact
  const back = bell(u, -.6, -.35, -.12, -.01), amp = 1 + ((g.amp || 1) * (.9 + pw * .2) - 1) * back; if (amp !== 1 && !over) { out[AT.R] *= amp; if (out[AT.R + 2] > 0) out[AT.R + 2] *= amp; if (amp < 1) out[AT.R + 1] += (1.05 - out[AT.R + 1]) * (1 - amp); }
  const turn = .88 + pw * .24; out[AT.w] *= mixb(1, turn, back + bell(u, .02, .15, .35, .55)); out[AT.hip] *= mixb(1, turn, back + bell(u, .02, .15, .35, .55));
  if (name === 'smash' && ball) { const e = bell(u, -.18, -.01, .04, .28); out[AT.h] += Math.min(.58, Math.max(0, ball[1] - 2.42)) * 1.05 * e; // only a high lob takes the feet off the ground
    const near = lim(Math.abs(u) / .1), all = drop * bell(u, -.5, -.21, .1, .3); out[AT.R + 1] -= all * .3 * near * near * (3 - 2 * near); out[AT.c] += all * .2; }
  if (q) {
    const e = bell(u, -.24, -.03, .05, .4), add = (c, v, i = 0) => { out[AT[c] + i] += v * e; }, side = sd > 0 ? 'fr' : 'fl', vol = name.endsWith('vol');
    add('c', q.low * (vol ? .16 : .24) + q.wide * (vol ? .04 : .1) - q.high * .07); add('l', q.low * .16); add('h', (q.high * .1 + (q.low ? 0 : lim((pw - .6) / .4) * .06)) * (1 - q.wide) * (vol ? 0 : 1));
    add('b', sd * (q.wide * .3 - q.jam * .2)); add('m', sd * (q.wide * .2 - q.jam * .12)); add(side, sd * q.wide * .3); add('w', sd * q.late * .4); add(sd > 0 ? 'hl' : 'hr', q.wide * .7); // a lunge: the outside foot reaches, the other one drags
    if (sd < 0) { // the hitting shoulder is on the far side: turn and lean further, let go with the other hand
      add('w', -q.wide * .5 - q.low * .12); add('b', -q.wide * .22 - q.low * .16); add('m', -q.wide * .3 - q.low * .1); add('fl', -q.wide * .22); add('m', -q.low * .1 - q.wide * .06, 1); add('c', q.low * .06); add('h', q.high * .06); out[AT.two] *= 1 - q.wide * e;
    }
    out[AT.D + 1] += q.low * bell(u, .03, .1, .2, .4) * .2;
    if (vol) { // no time for a loop: the racquet is prepared, and finishes, at about the height of the ball
      const near = lim(Math.abs(u) / .1), all = bell(u, -.42, -.18, .2, .42) * lim(Math.abs(ball[1] - 1.2) / .1), dy = Math.max(-.8, Math.min(.5, ball[1] - 1.2)) * all, s = near * near * (3 - 2 * near);
      out[AT.R + 1] += dy * .6 * s; out[AT.D + 1] -= q.low * .5 * all * s; out[AT.L + 1] += dy * .55;
      if (sd > 0) { add('b', q.low * .12 + q.wide * .12); add('w', q.low * .1); }
      if (sd < 0) { out[AT.L] -= q.wide * .12 * e; out[AT.L + 1] -= q.wide * .2 * e; out[AT.L + 2] += q.wide * .3 * e; }
    }
  }
  return out;
}
