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
];
export const STYLES = { complet: 'Complet', serveur: 'Serveur', lifteur: 'Lifteur', attaquant: 'Attaquant', contreur: 'Contreur', volleyeur: 'Volleyeur' };

export const COURTS = [
  { id: 'arene', name: 'Arène de Minuit', short: 'Arène', surf: 'hard', desc: 'Grand stade, nocturne', decor: 'stadium', night: 1, inn: '#235a9c', out: '#173a5e' },
  { id: 'tilleuls', name: 'Club des Tilleuls', short: 'Tilleuls', surf: 'clay', desc: 'Terre battue, fin d’après-midi', decor: 'club', inn: '#b06a4a', out: '#a56144', sun: 'gold' },
  { id: 'pre', name: 'Le Pré Blanc', short: 'Pré Blanc', surf: 'grass', desc: 'Gazon et haies', decor: 'garden', inn: '#6b8a4a', out: '#5f7d45' },
  { id: 'parc', name: 'Parc de l’Orangerie', short: 'Parc', surf: 'hard', desc: 'Court public sous les arbres', decor: 'park', inn: '#6a4f94', out: '#3f7a5c' },
  { id: 'halle', name: 'La Halle', short: 'Halle', surf: 'indoor', desc: 'Salle couverte, balle rapide', decor: 'hall', night: 1, inn: '#33766f', out: '#2b2f3a' },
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
/** kit: f face, h hair, t top, b bottom, a accessories, r racquet, one: one-handed backhand */
export const KIT = { f: 2, h: 1, t: 3, b: 0, a: 8, r: 8, one: 0 }, KIT_MAX = { f: 8, h: HAIRS.length, t: COLORS.length, b: COLORS.length, a: COLORS.length, r: COLORS.length, one: 2 };
export const validKit = k => k && typeof k === 'object' ? Object.fromEntries(Object.entries(KIT_MAX).map(([n, m]) => [n, Number.isInteger(k[n]) && k[n] >= 0 && k[n] < m ? k[n] : KIT[n]])) : null;
export const EVEN = { spd: .78, pow: .78, prec: .78, srv: .78, tch: .78 };
export function dressed(kit, name, stats = EVEN, c = '') {
  const b = PLAYERS[kit.f]; return { ...b, ...stats, name, c, style: 'complet', hair: HAIRS[kit.h], kit: { ...kit }, rac: COLORS[kit.r], look: { top: COLORS[kit.t], bot: COLORS[kit.b], acc: COLORS[kit.a] }, g: { ...b.g, bh1: kit.one } };
}
// 0 to 7: the cast. 8: the player one has made. 9: the one a friend has made.
const own = { 8: dressed(KIT, 'Moi'), 9: dressed(KIT, 'Ami') };
export const ME = 8, YOU = 9, who = i => own[i] || PLAYERS[i], dress = (i, ...a) => { const pic = JSON.stringify(own[i].kit) === JSON.stringify(a[0]) ? own[i].pic : null; own[i] = dressed(...a); own[i].pic = pic; return own[i]; };
