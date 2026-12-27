// Challenges for two friends at a distance. No display here.
// 1: the longest rally, played together on one court. 2 and 3: a contest, each on their own phone, with the score of the other in sight.
import { DRILLS } from './drills.js';
export const LONG = { label: 'Échange', sets: 1, games: 0, to: 1e6 }; // the serve changes hands as in a tie-break that never ends
export const DARES = [null,
  { name: 'Échange', n: 5, stars: [10, 20, 35], text: 'Gardez la balle en jeu tous les deux. Cinq essais, le plus long échange compte.' },
  { name: 'Cibles', n: 12, D: { ...DRILLS.find(d => d.id === 'cibles') }, text: 'Les mêmes douze cercles pour tous les deux, chacun sur son téléphone. Le meilleur total l’emporte.' },
  { name: 'Aces', n: 10, D: { id: 'aces', name: 'Aces', n: 10, opt: { serve: true, ace: true, practice: false }, aim: () => null, judge: (m, e) => e.why === 'Ace !' ? 1 : 0 }, text: 'Dix services chacun, face à l’ordinateur. Le plus d’aces l’emporte ; à égalité, l’ace le plus rapide.' }];
/** The good strokes of a rally: the last one counts unless it was the fault. */
export const strokes = d => d.kind !== 'point' ? 0 : d.why === 'Point gagnant' || d.why === 'Ace !' ? d.rally : d.rally - 1;
/** The same draw on both phones for ball i, whatever was played again before. */
export const dice = (seed, i) => { let a = (seed + i * 7919) >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
/** 0: I win, 1: the other wins, -1: neither. a, b: { p: points, t: fastest ace } */
export const verdict = (a, b) => a.p !== b.p ? a.p > b.p ? 0 : 1 : a.t !== b.t ? a.t > b.t ? 0 : 1 : -1;
/** What the other phone says of its contest: [match, balls, points, over, fastest]. */
export function hear(v) {
  const int = (x, n) => Number.isInteger(x) && x >= 0 && x <= n; if (!Array.isArray(v) || !int(v[0], 1e9) || !int(v[1], 12) || !int(v[2], 24) || !int(v[3], 1) || !int(v[4], 400)) return null;
  return { id: v[0], i: v[1], p: v[2], e: v[3], t: v[4] };
}
