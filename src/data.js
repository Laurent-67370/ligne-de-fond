// Fictional cast. Stats 0..1: speed, power, precision, serve, touch. style drives the AI.
// g, the manner: bh1 one-handed backhand, amp size of the backswing, crouch and sway while waiting, fin forehand finish, feet joined on serve
export const PLAYERS = [
  { id: 'inara', name: 'Inara Velcourt', c: 'FRA', f: 1, spd: .80, pow: .66, prec: .86, srv: .68, tch: .84, style: 'complet',   skin: '#c98d66', hair: '#2a1a14', top: '#e8562e', bot: '#24302c', band: '#ffffff', tail: 1, g: { amp: 1, crouch: 0, sway: 1 } },
  { id: 'osvald', name: 'Osvald Brenner', c: 'AUT', f: 0, spd: .62, pow: .93, prec: .70, srv: .95, tch: .52, style: 'serveur',   skin: '#eebf9d', hair: '#c79a4e', top: '#f5f1e6', bot: '#1f3a5f', cap: '#1f3a5f', g: { bh1: 1, amp: .95, crouch: -.05, sway: .6, feet: 1, fin: 'bas' } },
  { id: 'teo', name: 'Teo Marrazzi', c: 'ITA', f: 0, spd: .84, pow: .72, prec: .80, srv: .66, tch: .72, style: 'lifteur',   skin: '#dba47c', hair: '#17110e', top: '#1c8a63', bot: '#f5f1e6', band: '#e8562e', g: { amp: 1.16, crouch: .03, sway: 1.3, fin: 'lasso' } },
  { id: 'sunniva', name: 'Sunniva Hauge', c: 'NOR', f: 1, spd: .72, pow: .82, prec: .78, srv: .82, tch: .62, style: 'attaquant', skin: '#f2c9ab', hair: '#e3c27a', top: '#2a4fa8', bot: '#f5f1e6', cap: '#f5f1e6', tail: 1, g: { amp: .88, crouch: 0, sway: .8, fin: 'bas' } },
  { id: 'kaito', name: 'Kaito Minase', c: 'JPN', f: 0, spd: .96, pow: .58, prec: .88, srv: .56, tch: .76, style: 'contreur',  skin: '#e6b48c', hair: '#0f0e12', top: '#f2c230', bot: '#20222b', band: '#20222b', g: { amp: .8, crouch: .06, sway: 1.7 } },
  { id: 'adaeze', name: 'Adaeze Nwoku', c: 'NGR', f: 1, spd: .86, pow: .88, prec: .74, srv: .84, tch: .60, style: 'attaquant', skin: '#6d4330', hair: '#120c0a', top: '#b3245c', bot: '#b3245c', band: '#f2c230', tail: 1, g: { amp: 1.1, crouch: .02, sway: 1.2, feet: 1, fin: 'lasso' } },
  { id: 'lucio', name: 'Lucio Ferraz', c: 'BRA', f: 0, spd: .78, pow: .70, prec: .76, srv: .76, tch: .95, style: 'volleyeur', skin: '#a86f4a', hair: '#1c1310', top: '#ffffff', bot: '#1c8a63', band: '#1c8a63', g: { bh1: 1, amp: .92, crouch: -.03, sway: .9 } },
  { id: 'milosz', name: 'Miłosz Tarnow', c: 'POL', f: 0, spd: .88, pow: .86, prec: .87, srv: .86, tch: .80, style: 'complet',   skin: '#edbd9b', hair: '#5a3a24', top: '#20222b', bot: '#e8562e', cap: '#e8562e', g: { amp: 1.05, crouch: .01, sway: 1, feet: 1 } },
  { id: 'camila', name: 'Camila Ordaz', c: 'ARG', f: 1, spd: .86, pow: .76, prec: .82, srv: .64, tch: .78, style: 'lifteur',   skin: '#d9a07a', hair: '#3a2216', top: '#5fb0dc', bot: '#f5f1e6', band: '#1f3a5f', tail: 1, g: { amp: 1.14, crouch: .03, sway: 1.4, fin: 'lasso' } },
  { id: 'desmond', name: 'Desmond Whitlow', c: 'USA', f: 0, spd: .70, pow: .95, prec: .72, srv: .96, tch: .58, style: 'serveur',   skin: '#5a3626', hair: '#0f0b0a', top: '#c0282d', bot: '#20222b', g: { amp: 1.08, crouch: -.05, sway: .6, feet: 1 } },
  { id: 'haneul', name: 'Haneul Seorin', c: 'KOR', f: 1, spd: .94, pow: .62, prec: .90, srv: .60, tch: .74, style: 'contreur',  skin: '#efc4a0', hair: '#15110f', top: '#6a4f94', bot: '#f5f1e6', cap: '#f5f1e6', tail: 1, g: { amp: .82, crouch: .05, sway: 1.6 } },
  { id: 'iker', name: 'Iker Montalbe', c: 'ESP', f: 0, spd: .90, pow: .80, prec: .78, srv: .68, tch: .74, style: 'lifteur',   skin: '#cf9870', hair: '#4a2d1a', top: '#e05a93', bot: '#20222b', g: { amp: 1.18, crouch: .04, sway: 1.5, fin: 'lasso' } },
  { id: 'maeve', name: 'Maeve Corrigan', c: 'IRL', f: 1, spd: .74, pow: .86, prec: .72, srv: .90, tch: .66, style: 'serveur',   skin: '#f5d2ba', hair: '#a63c22', top: '#1c8a63', bot: '#f5f1e6', tail: 1, g: { amp: 1, crouch: -.02, sway: .8, feet: 1, fin: 'bas' } },
  { id: 'arjun', name: 'Arjun Devraj', c: 'IND', f: 0, spd: .82, pow: .74, prec: .84, srv: .74, tch: .88, style: 'volleyeur', skin: '#96613f', hair: '#100c0b', top: '#f5f1e6', bot: '#2a4fa8', g: { bh1: 1, amp: .9, crouch: -.01, sway: 1 } },
  { id: 'zineb', name: 'Zineb Tahrani', c: 'MAR', f: 1, spd: .80, pow: .70, prec: .80, srv: .70, tch: .94, style: 'volleyeur', skin: '#b97f58', hair: '#17100d', top: '#f2c230', bot: '#6e1f2c', cap: '#c0282d', tail: 1, g: { bh1: 1, amp: .9, crouch: .01, sway: 1.1, fin: 'bas' } },
  { id: 'radek', name: 'Radek Kolinar', c: 'CZE', f: 0, spd: .74, pow: .86, prec: .77, srv: .80, tch: .64, style: 'attaquant', skin: '#f0c5a6', hair: '#b98a4a', top: '#1f3a5f', bot: '#f5f1e6', g: { amp: .96, crouch: .01, sway: .9, feet: 1, fin: 'bas' } },
];
export const STYLES = { complet: 'Complet', serveur: 'Serveur', lifteur: 'Lifteur', attaquant: 'Attaquant', contreur: 'Contreur', volleyeur: 'Volleyeur' };

export const COURTS = [
  { id: 'arene', trim: ['#1d4fa3', '#f4f2ea'], name: 'Arène de Minuit', short: 'Arène', surf: 'hard', desc: 'Grand stade, nocturne', decor: 'stadium', night: 1, inn: '#235a9c', out: '#173a5e' },
  { id: 'tilleuls', trim: ['#1f4a3c', '#f1e6d0'], name: 'Club des Tilleuls', short: 'Tilleuls', surf: 'clay', desc: 'Terre battue, fin d’après-midi', decor: 'club', inn: '#b06a4a', out: '#a56144', sun: 'gold' },
  { id: 'pre', trim: ['#17402a', '#e9e7da'], name: 'Le Pré Blanc', short: 'Pré Blanc', surf: 'grass', desc: 'Gazon et haies', decor: 'garden', inn: '#6b8a4a', out: '#5f7d45' },
  { id: 'parc', trim: ['#2f6a52', '#e9e7da'], name: 'Parc de l’Orangerie', short: 'Parc', surf: 'hard', desc: 'Court public sous les arbres', decor: 'park', inn: '#6a4f94', out: '#3f7a5c' },
  { id: 'halle', trim: ['#d9502a', '#f8f3e8'], name: 'La Halle', short: 'Halle', surf: 'indoor', desc: 'Salle couverte, balle rapide', decor: 'hall', night: 1, inn: '#33766f', out: '#2b2f3a' },
];

export const LEVELS = [
  { name: 'Amateur', spd: .82, err: 1.6, pow: .74, react: .32, aim: .5 },
  { name: 'Club', spd: .88, err: 1.2, pow: .84, react: .25, aim: .65 },
  { name: 'Pro', spd: .92, err: 1.18, pow: .92, react: .19, aim: .75 },
  { name: 'Légende', spd: 1.08, err: .72, pow: 1.06, react: .07, aim: .98 },
];

// Looks one can choose: colours of clothes and racquet, hair
export const COLORS = ['#f5f1e6', '#20222b', '#1f3a5f', '#2a4fa8', '#5fb0dc', '#1c8a63', '#b9d23c', '#f2c230', '#e8562e', '#c0282d', '#e05a93', '#6a4f94'], COLOR_NAMES = ['Blanc', 'Noir', 'Marine', 'Bleu', 'Ciel', 'Vert', 'Anis', 'Jaune', 'Orange', 'Rouge', 'Rose', 'Violet'];
export const HAIRS = ['#0f0e12', '#2a1a14', '#5a3a24', '#8a5a34', '#c79a4e', '#e3c27a', '#a63c22', '#b8b8b4'], HAIR_NAMES = ['Noir', 'Brun', 'Châtain', 'Châtain clair', 'Blond foncé', 'Blond', 'Roux', 'Gris'];
// 0 always means « as the chosen face has it »
export const SKINS = ['', '#f0c8ab', '#e6b48f', '#dba47c', '#c98d66', '#a86f4a', '#8a5a40', '#6d4330', '#4a2d21'], SKIN_NAMES = ['D’origine', 'Très clair', 'Clair', 'Doré', 'Mat', 'Brun', 'Brun foncé', 'Foncé', 'Très foncé'];
export const CUTS = ['D’origine', 'Rasé', 'Très court', 'Court', 'Ébouriffé', 'Bouclé', 'Carré', 'Queue', 'Tresse', 'Chignon'], BEARDS = ['D’origine', 'Aucune', '3 jours', 'Courte', 'Bouc', 'Moustache'], GEAR = ['D’origine', 'Rien', 'Bandeau', 'Casquette'], GLASSES = ['Aucune', 'De vue', 'De soleil'];
export const SIZES = ['Petit', 'Moyen −', 'Moyen', 'Moyen +', 'Grand'], BUILDS = ['Fine', 'Normale', 'Forte'], INITIALS = ['Non', 'Poitrine', 'Dos'], CHEERS = ['Poing', 'Bras levés', 'Ciel', 'Raquette'];
export const PREPS = ['D’origine', 'Courte', 'Ample'], FINISHES = ['D’origine', 'Épaule', 'Hanche', 'Au-dessus'], SERVES = ['D’origine', 'Écartés', 'Joints'];
// Shirt patterns. The last ones are won: [what counts, how many]
export const PATTERNS = [['Classique'], ['Rayures'], ['Fines'], ['Dégradé'], ['Bicolore'], ['Écharpe'], ['Bande'], ['Manches'], ['Chevrons', 'stars', 6], ['Damier', 'cups', 1], ['Éclats', 'stars', 12], ['Champion', 'cups', 3]];
/** kit: f face, h hair colour, t top, b bottom, a accessories, r racquet, one: one-handed backhand, k skin, c hair cut, d beard, x headgear, v glasses,
 *  s height, w build, m pattern, n its colour, i initials, p backswing, q forehand finish, u serving feet, e celebration. Older versions of the game ignore what they do not know. */
export const KIT = { f: 2, h: 1, t: 3, b: 0, a: 8, r: 8, one: 0, k: 0, c: 0, d: 0, x: 0, v: 0, s: 2, w: 1, m: 0, n: 0, i: 0, p: 0, q: 0, u: 0, e: 0 }, KIT_MAX = { f: PLAYERS.length, h: HAIRS.length, t: COLORS.length, b: COLORS.length, a: COLORS.length, r: COLORS.length, one: 2, k: SKINS.length, c: CUTS.length, d: BEARDS.length, x: GEAR.length, v: GLASSES.length, s: 5, w: 3, m: PATTERNS.length, n: COLORS.length, i: 3, p: 3, q: 4, u: 3, e: 4 };
export const validKit = k => k && typeof k === 'object' ? Object.fromEntries(Object.entries(KIT_MAX).map(([n, m]) => [n, Number.isInteger(k[n]) && k[n] >= 0 && k[n] < m ? k[n] : KIT[n]])) : null;
export const EVEN = { spd: .78, pow: .78, prec: .78, srv: .78, tch: .78 };
export function dressed(kit, name, stats = EVEN, c = '') {
  kit = { ...KIT, ...kit }; const b = PLAYERS[kit.f], gear = ['', '', 'band', 'cap'][kit.x] || (kit.x ? '' : b.band ? 'band' : b.cap ? 'cap' : '');
  return { ...b, ...stats, name, c, style: 'complet', hair: HAIRS[kit.h], kit: { ...kit }, gear, rac: COLORS[kit.r], look: { top: COLORS[kit.t], bot: COLORS[kit.b], acc: COLORS[kit.a], pat: COLORS[kit.n], skin: SKINS[kit.k] },
    g: { ...b.g, bh1: kit.one, amp: [b.g.amp, .8, 1.16][kit.p], fin: [b.g.fin, '', 'bas', 'lasso'][kit.q], feet: [b.g.feet, 0, 1][kit.u], cheer: kit.e } };
}
// Numbers kept in saves and sent to friends. 0 to 7: the first cast. 8: the player one has made. 9: the one a friend has made. From 10: those who came later.
const own = { 8: dressed({ ...KIT }, 'Moi'), 9: dressed({ ...KIT }, 'Ami') };
export const ME = 8, YOU = 9, who = i => own[i] || PLAYERS[rowOf(i)],
  /** place in PLAYERS, and back */ rowOf = i => i > YOU ? i - 2 : i, num = f => f < ME ? f : f + 2, NUMS = PLAYERS.map((_, f) => num(f)), RING = [...NUMS, ME],
  /** the next one round the ring, leaving one out */ turn = (i, d, ring = NUMS, not = -1) => { const n = ring.length, at = Math.max(0, ring.indexOf(i)); let k = (at + d + n) % n; if (ring[k] === not) k = (k + d + n) % n; return ring[k]; }, dress = (i, ...a) => { const pic = JSON.stringify(own[i].kit) === JSON.stringify(a[0]) ? own[i].pic : null; own[i] = dressed(...a); own[i].pic = pic; return own[i]; };
