// The career: a circuit of 32 players, eight tournaments a season, a ranking over the last eight. No rendering here (tools/career.mjs).
import { PLAYERS, LEVELS, COLORS, HAIRS, dressed } from './data.js';

export const ME_ID = 31;
export const CAL = [
  { name: 'Open des Tilleuls', court: 1, cat: 0 }, { name: 'Trophée de Minuit', court: 0, cat: 1 }, { name: 'Prix de la Halle', court: 4, cat: 0 }, { name: 'Grand Chelem des Tilleuls', court: 1, cat: 2 },
  { name: 'Coupe de l’Orangerie', court: 3, cat: 0 }, { name: 'Grand Chelem du Pré Blanc', court: 2, cat: 2 }, { name: 'Grand Chelem de Minuit', court: 0, cat: 2 }, { name: 'Finale de la saison', court: 4, cat: 3 },
];
// size of the draw, points by number of matches won, skill points for the title
export const CATS = [
  { name: 'Tournoi 150', size: 8, pts: [5, 35, 75, 150], bonus: 2 }, { name: 'Tournoi 300', size: 8, pts: [10, 75, 160, 300], bonus: 3 },
  { name: 'Grand Chelem', size: 16, pts: [10, 130, 360, 1000, 2000], bonus: 5 }, { name: 'Les huit meilleurs', size: 8, pts: [200, 400, 800, 1500], bonus: 4 },
];
export const SKILLS = [['spd', 'Vitesse'], ['pow', 'Puissance'], ['prec', 'Précision'], ['srv', 'Service'], ['tch', 'Toucher']], START = .58, TOP = .98, GAIN = .02;
export const roundName = left => ({ 16: 'Huitième de finale', 8: 'Quart de finale', 4: 'Demi-finale', 2: 'Finale' })[left];

// 31 rivals: the eight known players at the top, then others on the same bodies in their own colours
const EXTRA = ['Nils Aldane ISL', 'Marek Dvorn CZE', 'Selma Okafor GBR', 'Bastien Lorvel FRA', 'Yuna Harada JPN', 'Tomás Rueda ESP', 'Ingrid Solvang DEN', 'Pavel Strand SVK', 'Noor Van Hael NED', 'Diego Montero ARG', 'Elina Kaurin FIN', 'Jonas Weidler GER', 'Amara Diallo SEN', 'Luca Serrani SUI', 'Mina Corvel BEL', 'Viktor Hasek HUN', 'Clara Jouanet FRA', 'Rui Almada POR', 'Freya Lindqvist SWE', 'Omar Benhadi MAR', 'Thea Winslow CAN', 'Ilan Mirov BUL', 'Zoé Marchal LUX'];
const FEM = new Set(['Selma', 'Yuna', 'Ingrid', 'Noor', 'Elina', 'Amara', 'Mina', 'Clara', 'Freya', 'Thea', 'Zoé']), DARK = { Selma: 5, Amara: 5, Yuna: 0, Omar: 6, Diego: 6, Rui: 2, Luca: 2, 'Tomás': 2 }, KNOWN = [7, 5, 0, 2, 4, 1, 3, 6];
export const strength0 = i => i < 8 ? 2.95 - i * .13 : 1.9 - (i - 8) * .083;
const cache = [];
export function rival(i) {
  if (i < 8) return PLAYERS[KNOWN[i]]; if (cache[i]) return cache[i]; const w = EXTRA[i - 8].split(' '), c = w.pop(), n = w[0], f = DARK[n] ?? (FEM.has(n) ? [0, 3][i % 2] : [1, 2, 7][i % 3]), h = (a, m) => (i * a + 3) % m;
  const top = h(5, COLORS.length), bot = [0, 1, 2, 0][i % 4], acc = h(7, COLORS.length), k = .74 + strength0(i) * .12, b = PLAYERS[f], hair = f === 5 || f === 6 ? 0 : h(3, 7);
  const d = dressed({ f, h: hair, t: top, b: bot === top ? (bot + 1) % 3 : bot, a: acc === top ? (acc + 1) % COLORS.length : acc, r: h(11, COLORS.length), one: i % 5 === 0 ? 1 : 0 }, w.join(' '), Object.fromEntries(SKILLS.map(([s]) => [s, Math.min(.95, b[s] * k)])), c);
  d.style = ['complet', 'lifteur', 'attaquant', 'contreur', 'serveur', 'volleyeur'][i % 6]; return cache[i] = d;
}
// Between two levels of the game: 0 beginner … 3 legend. easy: 0 easy, 1 normal, 2 hard
export function level(s, dif) { const v = Math.max(0, Math.min(3, s * [.5, .75, 1][dif])), i = Math.min(2, Math.floor(v)), k = v - i, a = LEVELS[i], b = LEVELS[i + 1]; return Object.fromEntries(Object.keys(a).map(q => [q, typeof a[q] === 'number' ? a[q] + (b[q] - a[q]) * k : a[q]])); }

export function newCareer(dif, fmt, rnd = Math.random) {
  const c = { v: 1, season: 1, week: 0, dif, fmt, sk: Object.fromEntries(SKILLS.map(([k]) => [k, START])), free: 3, stars: 0, s: Array.from({ length: 31 }, (_, i) => strength0(i)), pts: [], titles: [], w: 0, l: 0, best: 32, run: null, past: [] };
  for (let i = 0; i < 32; i++) c.pts.push(Array(CAL.length).fill(0)); CAL.forEach((_, w) => simulate(c, w, rnd)); for (const p of c.pts[ME_ID].keys()) c.pts[ME_ID][p] = 0; return c;
}
const sum = a => a.reduce((x, y) => x + y, 0), shuffle = (a, rnd) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const minor = i => i === ME_ID ? 0 : 340 - i * 9; // what the others earn in the small events between two tournaments
export const ranking = c => c.pts.map((p, i) => ({ i, pts: sum(p) + minor(i) })).sort((a, b) => b.pts - a.pts || (a.i === ME_ID) - (b.i === ME_ID) || a.i - b.i);
export const rankOf = (c, i = ME_ID) => ranking(c).findIndex(r => r.i === i) + 1;
export const qualified = c => CAL[c.week].cat !== 3 || rankOf(c) <= 8;
const beats = (c, a, b, rnd) => rnd() < 1 / (1 + 10 ** ((c.s[b] - c.s[a]) * 1.3)) ? a : b;

// Who comes: the best to the big events, the others to the small ones. n players, without me.
function field(c, w, n, rnd) {
  const r = ranking(c).map(x => x.i).filter(i => i !== ME_ID), cat = CAL[w].cat; if (cat === 3) return r.slice(0, n);
  if (cat === 2) return [...r.slice(0, 8), ...shuffle(r.slice(8), rnd)].slice(0, n); const [a, b] = cat ? [2, 22] : rankOf(c) <= 8 ? [3, 20] : [9, 31]; return shuffle(r.slice(a, b), rnd).slice(0, n);
}
// Plays a round among the others; me: the result of my own match, if I am still in
const round = (c, L, rnd, won) => { const o = []; for (let i = 0; i < L.length; i += 2) o.push(L[i] === ME_ID ? (won ? ME_ID : L[i + 1]) : beats(c, L[i], L[i + 1], rnd)); return o; };
function award(c, w, rounds) { const P = CATS[CAL[w].cat].pts; for (const row of c.pts) row[w] = 0; rounds.forEach((L, r) => L.forEach(i => { c.pts[i][w] = P[r]; })); }
function simulate(c, w, rnd) { const R = [field(c, w, CATS[CAL[w].cat].size, rnd)]; shuffle(R[0], rnd); while (R.at(-1).length > 1) R.push(round(c, R.at(-1), rnd)); award(c, w, R); return R.at(-1)[0]; }

/** Enters this week's tournament. I am first in the draw, and the strongest are met last. */
export function enter(c, rnd = Math.random) {
  const n = CATS[CAL[c.week].cat].size, o = field(c, c.week, n - 1, rnd).sort((a, b) => c.s[a] - c.s[b] + (rnd() - .5) * 1.1); c.run = { r: 0, rounds: [[ME_ID, ...o]] }; return c.run;
}
export const opponent = c => c.run.rounds.at(-1)[1];
/** The result of my match. Returns null while the tournament goes on, otherwise its summary. */
export function result(c, won, rnd = Math.random) {
  const R = c.run.rounds, big = CAL[c.week].cat === 2; won ? c.w++ : c.l++; c.free += won ? (big ? 2 : 1) : 1; R.push(round(c, R.at(-1), rnd, won)); c.run.r++;
  if (won && R.at(-1).length > 1) return null; while (R.at(-1).length > 1) R.push(round(c, R.at(-1), rnd)); return close(c, R, R.at(-1)[0], rnd);
}
/** Skips the week: the others play, I gain skill points. */
export function rest(c, rnd = Math.random) { const out = !qualified(c); c.free += 2; return close(c, null, null, rnd, out); }
function close(c, R, champ, rnd) {
  const w = c.week, t = CAL[w], was = rankOf(c); if (R) award(c, w, R); else { champ = simulate(c, w, rnd); }
  const title = champ === ME_ID, rank = rankOf(c); if (title) { c.titles.unshift({ w, s: c.season }); c.free += CATS[t.cat].bonus; } c.best = Math.min(c.best, rank); c.run = null; c.week++;
  const sum_ = { w, title, champ, was, rank, pts: c.pts[ME_ID][w], season: 0 };
  if (c.week === CAL.length) { sum_.season = c.season; c.past.unshift({ s: c.season, rank, t: c.titles.filter(x => x.s === c.season).length }); c.season++; c.week = 0; c.s = c.s.map((v, i) => Math.max(0, Math.min(3, v * .9 + strength0(i) * .1 + (rnd() - .5) * .3))); }
  return sum_;
}
export function train(c, k) { if (c.free < 1 || c.sk[k] >= TOP - .001) return false; c.free--; c.sk[k] = Math.min(TOP, Math.round((c.sk[k] + GAIN) * 100) / 100); return true; }
