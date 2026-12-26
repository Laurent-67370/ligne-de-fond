// Pieces of the menus, as HTML strings. main.js decides what they show and do.
import { PLAYERS, COURTS, STYLES, ME, who } from './data.js';
const I = {
  home: 'M12 3 2.5 11h2.8v9h5v-6h3.4v6h5v-9h2.8z',
  quick: 'M9 2.5a6.2 6.8 0 0 0-3.8 11.6c1.500 1.200 3.200 1.600 4.600 1.300l5.200 6.100 1.900-1.600-5.200-6.100c.6-1.200.8-2.900.2-4.800A6.200 6.800 0 0 0 9 2.500zm0 2a4.200 4.800 0 1 1 0 9.500 4.200 4.800 0 0 1 0-9.500zM19 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  tour: 'M7 3h10v2h4v3a5 5 0 0 1-4.500 5A5 5 0 0 1 13 15.900V18h3.500v3h-9v-3H11v-2.100A5 5 0 0 1 7.500 13 5 5 0 0 1 3 8V5h4zm0 4H5v1a3 3 0 0 0 2 2.800zm10 0v3.800A3 3 0 0 0 19 8V7z',
  train: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  duo: 'M8 4a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zm8 0a3.500 3.500 0 1 1 0 7 3.500 3.500 0 0 1 0-7zM1.500 20v-2.500C1.500 14.500 4.500 13 8 13c1.500 0 2.900.3 4 .8 1.100-.5 2.500-.8 4-.8 3.500 0 6.500 1.500 6.500 4.500V20H14v-2h6.500v-.5c0-1.500-2-2.500-4.500-2.500-.7 0-1.400.1-2 .2.3.7.5 1.400.5 2.300V20z',
  car: 'M12 1.800 14.900 8l6.700.8-5 4.600 1.400 6.700L12 16.800 6 20.100l1.400-6.700-5-4.600L9.100 8z',
  share: 'M17 2a3 3 0 1 1-2.300 4.900L9.500 9.900a3 3 0 0 1 0 4.200l5.200 3A3 3 0 1 1 14 19l-5.700-3.300a3 3 0 1 1 0-7.400L14 5a3 3 0 0 1 3-3z',
  prof: 'M12 3a4.500 4.500 0 1 1 0 9 4.500 4.500 0 0 1 0-9zM3.500 21v-2c0-3.300 3.800-5 8.500-5s8.500 1.700 8.500 5v2z',
  help: 'M7 7h10a5 5 0 0 1 4.900 6l-.8 4a2.600 2.600 0 0 1-4.500 1.200L14.500 16h-5l-2.100 2.200A2.600 2.600 0 0 1 2.900 17l-.8-4A5 5 0 0 1 7 7zm0 2.500v1.500H5.500v1.800H7v1.500h1.800v-1.500h1.500V11H8.800V9.500zm9.200 0a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400zm-1.800 2.600a1.200 1.200 0 1 0 0 2.400 1.200 1.200 0 0 0 0-2.400z',
  opts: 'M4 6h8.200a3 3 0 0 1 5.600 0H20v2h-2.200a3 3 0 0 1-5.600 0H4zm0 10h2.200a3 3 0 0 1 5.600 0H20v2h-8.200a3 3 0 0 1-5.600 0H4z',
  aide: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 2.200a7.800 7.800 0 1 1 0 15.600 7.800 7.800 0 0 1 0-15.600zM10.900 15.300h2.200v2.200h-2.200zM12 6.300c-2.200 0-3.700 1.300-3.800 3.400h2.200c.1-.9.700-1.400 1.600-1.400s1.500.5 1.500 1.300c0 .7-.4 1.100-1.200 1.600-1 .7-1.500 1.400-1.400 2.700v.4h2.100v-.3c0-.7.3-1.100 1.200-1.700 1-.6 1.600-1.500 1.600-2.700 0-2-1.500-3.300-3.800-3.300z',
  play: 'M7 4v16l13-8z', left: 'M15 4 7 12l8 8 1.800-1.800L10.600 12l6.200-6.200z', right: 'M9 4l8 8-8 8-1.800-1.800L13.400 12 7.200 5.800z', edit: 'M4 16.500V20h3.500L18 9.500 14.500 6zM20.400 7.100a1 1 0 0 0 0-1.400l-2.100-2.100a1 1 0 0 0-1.400 0L15.400 5 19 8.600z',
};
export const icon = n => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="${I[n]}"/></svg>`;
export const TABS = [['home', 'Accueil'], ['play', 'Jouer'], ['duo', 'En ligne'], ['prof', 'Mon joueur'], ['opts', 'Réglages'], ['aide', 'Aide']];
// Four ways to play share one tab, and so do the two sides of my player.
export const PLAYS = [['quick', 'Match'], ['car', 'Carrière'], ['tour', 'Tournoi'], ['train', 'Entraînement']], MINE = [['prof', 'Profil'], ['look', 'Apparence']];
export const tabOf = k => PLAYS.some(p => p[0] === k) ? 'play' : k === 'look' ? 'prof' : k;
export const hub = (a, cur) => `<div class="seg hub">${a.map(([k, t]) => `<button data-go="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
export const rail = cur => `<nav class="rail" aria-label="Menu principal">${TABS.map(([k, t]) => `<button data-go="${k}"${k === tabOf(cur) ? ' aria-current="page"' : ''}>${icon(k === 'play' ? 'quick' : k)}<span>${t}</span></button>`).join('')}</nav>`;
export const face = i => `<img${i >= ME ? ` data-own="${i}"` : ''} src="${who(i).pic || `assets/ui/p-${who(i).id}.webp`}" alt="" draggable="false">`;
export const courtPic = i => `<img src="assets/ui/c-${COURTS[i].id}.webp" alt="" draggable="false">`;
export const list = a => `<div class="list">${a.map(([k, t]) => `<button data-go="${k}"><span>${t}</span></button>`).join('')}</div>`;
const line = (n, v, body, hint = '') => `<div class="line"><div class="lab"><b>${n}</b>${v ? `<small>${v}</small>` : ''}</div>${body}${hint ? `<small class="tip">${hint}</small>` : ''}</div>`, first = p => p.name.split(' ')[0];
const opt = (k, i, on, body, label, off) => `<button data-set="${k}:${i}" aria-pressed="${on}"${label ? ` aria-label="${label}"` : ''}${off ? ' disabled' : ''}>${body}</button>`;
export const pickPlayer = (k, n, v, off = -1) => line(n, first(who(v)), `<div class="pics${k === 'me' ? ' nine' : ''}">${[...PLAYERS, ...(k === 'me' ? [who(ME)] : [])].map((p, i) => opt(k, i, i === v, face(i), i === ME ? 'Mon joueur' : p.name, i === off)).join('')}</div>`);
export const pickCourt = v => line('Court', COURTS[v].short, `<div class="pics wide">${COURTS.map((c, i) => opt('court', i, i === v, courtPic(i), c.name)).join('')}</div>`);
export const seg = (k, n, names, v, hint = '') => line(n, '', `<div class="seg">${names.map((t, i) => opt(k, i, i === v, t)).join('')}</div>`, hint);
export const bars = p => `<div class="bars">${[['Vitesse', p.spd], ['Puissance', p.pow], ['Précision', p.prec], ['Service', p.srv], ['Toucher', p.tch]].map(([n, v]) => `<span>${n}</span><i style="--v:${v * 100}%"></i>`).join('')}</div>`;
// The part of the screen that shows the 3D player: a tap makes them hit, a swipe or the arrows change them.
export const stage = (k, i, more = '', hint = '') => `<div class="stage" data-who="${k}">${hint ? `<p class="hint">${hint}</p>` : ''}<div class="who"><button data-dec="${k}" aria-label="Joueur précédent">${icon('left')}</button><div><b>${who(i).name}</b><small>${i === ME ? 'Votre joueur' : `${who(i).c} · ${STYLES[who(i).style]}`}</small>${more}</div><button data-inc="${k}" aria-label="Joueur suivant">${icon('right')}</button></div></div>`;
// Playing with a friend at a distance
export const EMO = ['👏', '😂', '😮', '💪'];
export const emoBar = () => `<div class="emo">${EMO.map((e, i) => `<button data-em="${i}" aria-label="Envoyer ${e}">${e}</button>`).join('')}</div>`;
export const friendCard = (f, i, k) => `<div class="friend"><button class="go" data-inv="${i}">${face(f.p)}<span>Jouer avec ${f.n}<small>${k.w + k.l ? `Vous ${k.w} – ${k.l} ${f.n}` : 'Sans code'}</small></span></button><button class="sec" data-duels="${i}">Duels</button></div>`;
export const nameField = v => `<label class="name"><b>Votre prénom</b><input id="myname" maxlength="12" autocomplete="off" autocapitalize="words" spellcheck="false" placeholder="Prénom" value="${v}"></label>`;
export const digits = c => `<div class="code">${[0, 1, 2, 3, 4, 5].map(i => `<i class="${c[i] ? '' : 'no'}">${c[i] || ''}</i>`).join('')}</div>`;
export const keypad = () => `<div class="kp">${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-key="${n}">${n}</button>`).join('')}<button data-key="x" class="wd">Effacer</button></div>`;
export const seat = (i, name, note, on) => `<div class="seat${on ? ' on' : ''}">${face(i)}<div><b>${name}</b><small>${note}</small></div></div>`;
const HELP = {
  touch: ['Tactile', [['Pouce gauche', 'Se déplacer, à fond pour sprinter. Pendant un coup, il sert à viser.'], ['Caméra', 'Toucher : changer de vue. Appui long : la régler. En replay : glisser, pincer.'], ['Lifté, À plat, Slicé', 'Maintenir le bouton : plus c’est long, plus c’est fort.'], ['Lob, Amortie', 'Passer au-dessus de l’adversaire, ou tout près du filet.'], ['Servir', 'Maintenir un coup, relâcher quand la jauge atteint le repère.'], ['Smash', 'N’importe quel coup sur une balle haute.']]],
  pad: ['Manette', [['Stick gauche, LT', 'Se déplacer et viser, sprinter.'], ['A · X · B · Y', 'À plat · Lifté · Slicé · Lob, puis RT pour frapper.'], ['RT', 'Pression vive : coup fort. Pression lente : coup doux.'], ['RB', 'Amortie.'], ['Croix ← → ↓', 'Changer de caméra, ouvrir le Close Call.'], ['L3, R3', 'Replay, ralenti. Stick droit, X, Y : caméra libre. Stick gauche en rond : défiler.']]],
  keys: ['Clavier', [['Flèches', 'Se déplacer et viser.'], ['Maj', 'Sprinter.'], ['J · K · L', 'Lifté · À plat · Slicé.'], ['I · U', 'Lob · Amortie.'], ['C', 'Changer de caméra.'], ['P, R, V', 'Pause, replay, Close Call.']]],
};
export const helpTabs = cur => `<div class="seg tabs">${Object.entries(HELP).map(([k, [t]]) => `<button data-help="${k}" aria-pressed="${k === cur}">${t}</button>`).join('')}</div>`;
export const helpBody = cur => `<dl class="keys">${HELP[cur][1].map(([k, t]) => `<div><dt>${k}</dt><dd>${t}</dd></div>`).join('')}</dl>`;

export const swatches = (k, n, cols, names, v) => line(n, '', `<div class="sw">${cols.map((c, i) => opt(k, i, i === v, `<i style="background:${c}"></i>`, names[i])).join('')}</div>`);
export const starRow = n => `<span class="stars" aria-label="${n} étoile${n > 1 ? 's' : ''} sur 3">${[0, 1, 2].map(i => `<svg viewBox="0 0 24 24" class="${i < n ? 'on' : ''}"><path d="${I.car}"/></svg>`).join('')}</span>`;
