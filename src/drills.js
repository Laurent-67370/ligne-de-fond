// Training challenges: each one looks at where the ball came down and gives points. No rendering here.
import { COURT } from './physics.js';
const spot = (x, z, r) => ({ x, z, r }), rect = (z0, z1) => ({ z0, z1 }), d = (m, t) => Math.hypot(m.x - t.x, m.z - t.z);
/** aim(i, rnd): where to aim for ball i. judge(match, end, target): points. end.w === 0 means that my shot was good. */
export const DRILLS = [
  { id: 'cibles', name: 'Cibles', desc: 'Visez le cercle avec le stick.', n: 12, stars: [4, 8, 13], aim: (i, rnd) => spot([-2.6, 2.6, 0][i % 3] + (rnd() - .5) * .8, -8.6 - rnd() * 1.2, 1.7), judge: (m, e, t) => { const q = d(m.mark, t); return q < t.r * .5 ? 2 : q < t.r ? 1 : 0; } },
  { id: 'long', name: 'Longueur', desc: 'Repoussez l’adversaire au fond du court.', n: 12, stars: [8, 13, 18], aim: () => rect(8.4, COURT.L), judge: m => { const z = Math.abs(m.mark.z); return z > 10.2 ? 2 : z > 8.4 ? 1 : 0; } },
  { id: 'amorties', name: 'Amorties', desc: 'Déposez la balle juste derrière le filet.', n: 10, stars: [6, 11, 15], aim: () => rect(0, 3.6), judge: m => { const z = Math.abs(m.mark.z); return z < 2.3 ? 2 : z < 3.6 ? 1 : 0; } },
  { id: 'volees', name: 'Volées', desc: 'Au filet : frappez avant le rebond, près des couloirs.', n: 10, stars: [5, 10, 15], opt: { volley: true }, aim: () => null, judge: m => m.lastKind !== 'volley' && m.lastKind !== 'smash' ? 0 : Math.abs(m.mark.x) > 2 ? 2 : 1 },
  { id: 'serie', name: 'Série', desc: 'Pas une seule faute. La cadence augmente.', n: 0, stars: [6, 14, 25], aim: () => null, judge: () => 1 },
  { id: 'service', name: 'Service placé', desc: 'Dix services, dans le cercle si possible.', n: 10, stars: [9, 13, 17], opt: { serve: true, practice: false }, aim: (i, rnd, box) => spot(box * ([3.1, 1, 2.1][i % 3]), -5.2, .9), judge: (m, e, t) => d(m.mark, t) < t.r ? 2 : 1 },
];
export const starsFor = (D, p) => D.stars.filter(s => p >= s).length;
/** What one ball is worth: null when it must be played again. */
export function score(D, m, target) { const e = m.end; if (e.kind === 'let') return null; return e.kind === 'point' && e.w === 0 && m.mark ? D.judge(m, e, target) : 0; }
/** The ball machine of the series speeds up. */
export const pace = (L, n) => ({ ...L, pow: L.pow + Math.min(.5, n * .015) });
