// Pieces of the menus, as HTML strings. main.js decides what they show and do.
import { NUMS, RING, COURTS, STYLES, ME, who } from './data.js';
const I = {
  home: 'M12 3 2.5 11h2.8v9h5v-6h3.4v6h5v-9h2.8z',
  quick: 'M9 2.5a6.2 6.8 0 0 0-3.8 11.6c1.500 1.200 3.200 1.600 4.600 1.300l5.200 6.100 1.900-1.600-5.200-6.100c.6-1.200.8-2.900.2-4.800A6.200 6.800 0 0 0 9 2.500zm0 2a4.200 4.800 0 1 1 0 9.500 4.200 4.800 0 0 1 0-9.500zM19 4a2.500 2.500 0 1 0 0 5 2.500 2.500 0 0 0 0-5z',
  tour: 'M7 3h10v2h4v3a5 5 0 0 1-4.500 5A5 5 0 0 1 13 15.900V18h3.500v3h-9v-3H11v-2.100A5 5 0 0 1 7.500 13 5 5 0 0 1 3 8V5h4zm0 4H5v1a3 3 0 0 0 2 2.800zm10 0v3.800A3 3 0 0 0 19 8V7z',
  train: 'M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm0 3a7 7 0 1 1 0 14 7 7 0 0 1 0-14zm0 3.500a3.500 3.500 0 1 0 0 7 3.500 3.500 0 0 0 0-7z',
  mic: 'M12 2.500a3.500 3.500 0 0 1 3.500 3.500v5.500a3.500 3.500 0 0 1-7 0V6A3.500 3.500 0 0 1 12 2.500zM5 11h2a5 5 0 0 0 10 0h2a7 7 0 0 1-6 6.900V21h-2v-3.100A7 7 0 0 1 5 11z',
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
export const face = i => `<img${i === ME || i === ME + 1 ? ` data-own="${i}"` : ''} src="${who(i).pic || `assets/ui/p-${who(i).id}.webp`}" alt="" draggable="false">`;
export const courtPic = i => `<img src="assets/ui/c-${COURTS[i].id}.webp" alt="" draggable="false">`;
export const list = a => `<div class="list">${a.map(([k, t]) => `<button data-go="${k}"><span>${t}</span></button>`).join('')}</div>`;
const line = (n, v, body, hint = '') => `<div class="line"><div class="lab"><b>${n}</b>${v ? `<small>${v}</small>` : ''}</div>${body}${hint ? `<small class="tip">${hint}</small>` : ''}</div>`, first = p => p.name.split(' ')[0];
const opt = (k, i, on, body, label, off) => `<button data-set="${k}:${i}" aria-pressed="${on}"${label ? ` aria-label="${label}"` : ''}${off ? ' disabled' : ''}>${body}</button>`;
export const pickPlayer = (k, n, v, off = -1) => line(n, first(who(v)), `<div class="pics cast">${(k === 'me' ? RING : NUMS).map(i => opt(k, i, i === v, face(i), i === ME ? 'Mon joueur' : who(i).name, i === off)).join('')}</div>`);
export const pickCourt = v => line('Court', COURTS[v].short, `<div class="pics wide">${COURTS.map((c, i) => opt('court', i, i === v, courtPic(i), c.name)).join('')}</div>`);
export const seg = (k, n, names, v, hint = '') => line(n, '', `<div class="seg">${names.map((t, i) => opt(k, i, i === v, t)).join('')}</div>`, hint);
export const bars = p => `<div class="bars">${[['Vitesse', p.spd], ['Puissance', p.pow], ['Précision', p.prec], ['Service', p.srv], ['Toucher', p.tch]].map(([n, v]) => `<span>${n}</span><i style="--v:${v * 100}%"></i>`).join('')}</div>`;
// The part of the screen that shows the 3D player: a tap makes them hit, a swipe or the arrows change them.
export const stage = (k, i, more = '', hint = '') => `<div class="stage" data-who="${k}">${hint ? `<p class="hint">${hint}</p>` : ''}<div class="who"><button data-dec="${k}" aria-label="Joueur précédent">${icon('left')}</button><div><b>${who(i).name}</b><small>${i === ME ? 'Votre joueur' : `${who(i).c} · ${STYLES[who(i).style]}`}</small>${more}</div><button data-inc="${k}" aria-label="Joueur suivant">${icon('right')}</button></div></div>`;
// Playing with a friend at a distance
export const EMO = ['👏', '😂', '😮', '💪'];
export const emoBar = () => `<div class="emo">${EMO.map((e, i) => `<button data-em="${i}" aria-label="Envoyer ${e}">${e}</button>`).join('')}</div>`;
export const friendCard = (f, i, k) => `<div class="friend"><button class="go" data-inv="${i}">${face(f.p)}<span>Jouer avec ${f.n}<small>${k.cup ? k.cup : k.w + k.l ? `Vous ${k.w} – ${k.l} ${f.n}` : 'Sans code'}</small></span></button><button class="sec" data-duels="${i}">Duels</button></div>`;
export const micBtn = () => `<button class="mic" data-go="nmic">${icon('mic')}<span></span></button>`;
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

// ---- flags and signs
const fl = (...r) => r.map(([c, x, y, w, h]) => `<path fill="${c}" d="M${x} ${y}h${w}v${h}h-${w}z"/>`).join(''), h3 = (a, b, c) => fl([a, 0, 0, 30, 6.7], [b, 0, 6.7, 30, 6.6], [c, 0, 13.3, 30, 6.7]), v3 = (a, b, c) => fl([a, 0, 0, 10, 20], [b, 10, 0, 10, 20], [c, 20, 0, 10, 20]), nordic = (a, b, c) => fl([a, 0, 0, 30, 20], [b, 8, 0, 6, 20], [b, 0, 7, 30, 6]) + (c ? fl([c, 9.5, 0, 3, 20], [c, 0, 8.5, 30, 3]) : ''), star = (x, y, r, c) => `<path fill="${c}" d="M${Array.from({ length: 10 }, (_, i) => { const a = i * Math.PI / 5, q = i % 2 ? r * .4 : r; return (x + Math.sin(a) * q).toFixed(1) + ' ' + (y - Math.cos(a) * q).toFixed(1); }).join('L')}z"/>`, FLAGS = {
  ISL: nordic('#1f4f9c', '#fff', '#d2303f'), DEN: nordic('#c8243a', '#fff'), FIN: nordic('#fff', '#1d4a8f'), SWE: nordic('#1f66a8', '#f7cb2d'), NED: h3('#b02a35', '#fff', '#25468b'), LUX: h3('#d9303e', '#fff', '#3fa0d8'), HUN: h3('#c93b48', '#fff', '#3f7a54'), BUL: h3('#fff', '#1a8f6c', '#cf3030'), GER: h3('#1b1b1b', '#d5262f', '#f7c92f'), ARG: h3('#79b5e2', '#fff', '#79b5e2') + '<circle cx="15" cy="10" r="2.2" fill="#eeb032"/>', ESP: fl(['#bd2430', 0, 0, 30, 20], ['#f6c22d', 0, 5, 30, 10]),
  BEL: v3('#1b1b1b', '#f6d52f', '#d93240'), SEN: v3('#12854a', '#f9df37', '#d8283b') + star(15, 10, 3.2, '#12854a'), MAR: fl(['#bf2733', 0, 0, 30, 20]) + star(15, 10.4, 5, '#0c6238'), SUI: fl(['#d42b33', 0, 0, 30, 20], ['#fff', 13, 4, 4, 12], ['#fff', 9, 8, 12, 4]), POR: fl(['#d02a30', 0, 0, 30, 20], ['#14693c', 0, 0, 12, 20]) + '<circle cx="12" cy="10" r="3.8" fill="#f5d52f"/>',
  CZE: fl(['#fff', 0, 0, 30, 10], ['#d3232f', 0, 10, 30, 10]) + '<path fill="#234a80" d="M0 0 15 10 0 20z"/>', SVK: h3('#fff', '#1f4f9f', '#dd2b35') + '<path fill="#dd2b35" stroke="#fff" d="M5 5h9v5q0 4-4.500 6Q5 14 5 10z"/>', CAN: fl(['#d52b34', 0, 0, 30, 20], ['#fff', 7.5, 0, 15, 20]) + '<path fill="#d52b34" d="M15 4l1.500 2.500 2-.6-.6 3.200 2.600-1.200-.8 2.400 1 .5-3.700 2.700.3 1.200-1.900-.3V17h-.8v-2.600l-1.900.3.3-1.200-3.700-2.700 1-.5-.8-2.400 2.600 1.200-.6-3.200 2 .6z"/>',
  GBR: fl(['#20386f', 0, 0, 30, 20]) + '<path stroke="#fff" stroke-width="4" d="M0 0 30 20M30 0 0 20"/><path stroke="#c52a3a" stroke-width="1.4" d="M0 0 30 20M30 0 0 20"/><path stroke="#fff" stroke-width="6.600" d="M15 0v20M0 10h30"/><path stroke="#c52a3a" stroke-width="4" d="M15 0v20M0 10h30"/>',
  FRA: fl(['#24408e', 0, 0, 10, 20], ['#fff', 10, 0, 10, 20], ['#e1343f', 20, 0, 10, 20]), ITA: fl(['#1b8a4c', 0, 0, 10, 20], ['#fff', 10, 0, 10, 20], ['#d3353f', 20, 0, 10, 20]), NGR: fl(['#12804a', 0, 0, 30, 20], ['#fff', 10, 0, 10, 20]),
  AUT: fl(['#d7313c', 0, 0, 30, 20], ['#fff', 0, 6.7, 30, 6.6]), POL: fl(['#fff', 0, 0, 30, 10], ['#d9304a', 0, 10, 30, 10]), NOR: fl(['#ba2c3b', 0, 0, 30, 20], ['#fff', 8, 0, 6, 20], ['#fff', 0, 7, 30, 6], ['#1f2f63', 9.5, 0, 3, 20], ['#1f2f63', 0, 8.5, 30, 3]),
  USA: fl(...Array.from({ length: 7 }, (_, i) => ['#b8293d', 0, i * 3.08, 30, 1.54]), ['#2c3a6b', 0, 0, 13, 10.8]).replace(/^/, fl(['#fff', 0, 0, 30, 20])) + [2.5, 6.5, 10.5].flatMap(x => [2.8, 7.6].map(y => star(x, y, 1.5, '#fff'))).join(''), IRL: v3('#1f8f57', '#fff', '#f0893a'), IND: h3('#f29a3a', '#fff', '#1d8a4a') + '<circle cx="15" cy="10" r="2.4" fill="none" stroke="#23337f" stroke-width=".9"/>',
  KOR: fl(['#fff', 0, 0, 30, 20]) + '<path fill="#c5303f" d="M10.200 10a4.800 4.800 0 0 1 9.600 0z"/><path fill="#23467f" d="M10.200 10a4.800 4.800 0 0 0 9.600 0z"/><path stroke="#222" stroke-width="1.600" d="M4 6.500 7 3M23 3l3 3.500M4 13.500 7 17M23 17l3-3.500"/>',
  JPN: fl(['#fff', 0, 0, 30, 20]) + '<circle cx="15" cy="10" r="6" fill="#c0263a"/>', BRA: fl(['#139a48', 0, 0, 30, 20]) + '<path fill="#fbd734" d="M15 2.4 27 10 15 17.6 3 10z"/><circle cx="15" cy="10" r="4.4" fill="#24397f"/>' };
/** The flag of a player, or the colour of the shirt when the player has no country. */
export const flag = d => `<svg class="flag${FLAGS[d.c] ? '' : ' plain'}" viewBox="0 0 30 20" aria-hidden="true">${FLAGS[d.c] || fl([d.look?.top || d.top || '#a9b8a8', 0, 0, 30, 20])}</svg>`;
