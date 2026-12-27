// The help: questions and answers, the light that shows where things are, and the advice given during a match.
const tab = (k, t) => ({ sel: `.rail [data-go=${k}]`, t, tap: true }), hub = (k, t) => ({ sel: `.hub [data-go=${k}]`, t, tap: true }), page = (k, t) => ({ sel: `[data-opt=${k}]`, t, tap: true });
const row = (k, t) => ({ sel: `.line:has([data-set^="${k}:"])`, t }), at = (sel, t) => ({ sel, t });
const quick = [tab('play', 'Touchez « Jouer ».'), hub('quick', 'Puis « Match ».')], img = [tab('opts', 'Touchez « Réglages ».'), page('img', 'Puis « Image ».')], game = [tab('opts', 'Touchez « Réglages ».'), page('game', 'Puis « Jeu ».')];
const mine = [tab('prof', 'Touchez « Mon joueur ».'), hub('look', 'Puis « Apparence ».')], leaf = (i, t) => ({ sel: `[data-set="lk:${i}"]`, t, tap: true });
// The words for a left-handed player: both thumbs change sides.
export const sided = (t, left) => left ? t.replace(/([Pp]ouce) (gauche|droit)/g, (_, p, s) => `${p} ${s === 'droit' ? 'gauche' : 'droit'}`).replace('à gauche de l’écran', 'à droite de l’écran') : t;
export const VISIT = [
  at('.hero .go', 'Ce bouton lance tout de suite un match avec vos derniers choix.'), at('.who', 'Changez de joueur avec les flèches. Touchez-le au-dessus : il joue un coup !'),
  at('.rail [data-go=play]', 'Match, carrière, tournoi et entraînement sont réunis ici.'), at('.rail [data-go=duo]', 'Jouez contre un ami, chacun sur son téléphone.'),
  at('.rail [data-go=prof]', 'Vos victoires, vos records, et votre propre joueur à créer.'), at('.rail [data-go=opts]', 'Difficulté des frappes, image, son et commandes.'), at('.rail [data-go=aide]', 'Une question ? Revenez ici quand vous voulez.')];
// a: the answer, by device when it differs. show: where to touch. lesson, drill: something to try on the court.
export const HELP = [
  ['start', 'Débuter', [
    { id: 'film', q: 'Voir le jeu en action', a: ['La démo dure environ deux minutes : l’ordinateur joue et présente les coups, les caméras et les courts.', 'Un bouton permet de jouer ou d’essayer à tout moment.'], open: 'film', openT: 'Voir la démo' },
    { id: 'base', q: 'Comment me déplacer et frapper ?', a: { touch: ['Pouce gauche : glissez pour courir.', 'Pouce droit : maintenez Lifté quand la balle arrive. Le coup part au bon moment.', 'Pendant l’appui, le pouce gauche vise.'], pad: ['Stick gauche : courir.', 'Maintenez X quand la balle arrive. Le coup part au bon moment.', 'Pendant l’appui, le stick vise.'], keys: ['Flèches : courir.', 'Maintenez J quand la balle arrive. Le coup part au bon moment.', 'Pendant l’appui, les flèches visent.'] }, lesson: 0 },
    { id: 'score', q: 'Comment compte-t-on les points ?', a: ['15, 30, 40, puis le jeu. À 40 partout, il faut deux points d’avance.', 'Un set se gagne en 6 jeux avec deux d’avance, ou en 4 jeux au format court.', 'Tie-break : le premier à 7 points, avec deux d’avance.'], show: [...quick, row('fmt', 'Choisissez ici la longueur du match.')] },
    { id: 'level', q: 'L’adversaire est trop fort ou trop faible', a: ['Changez le niveau avant le match.', 'Vous pouvez aussi ralentir le jeu dans Réglages, Jeu, Vitesse.'], show: [...quick, row('lvl', 'Touchez le niveau qui vous convient.')] },
    { id: 'double', q: 'Jouer en double', a: ['Dans Jouer, Match, choisissez « Double » : l’ordinateur joue votre partenaire et les adversaires.', 'L’anneau à vos pieds s’éclaire quand la balle est pour vous. S’il est bleu, elle est pour votre partenaire.', 'Avec un ami : dans votre partie en ligne, choisissez « Ensemble », pour un match ou pour un tournoi.'], show: [...quick, row('dbl', 'Touchez « Double ».')] },
    { id: 'keys', q: 'Où sont tous les boutons ?', a: ['La liste complète, pour l’écran tactile, la manette et le clavier, est dans Réglages, Commandes.'], open: 'help', openT: 'Voir les commandes' }]],
  ['shots', 'Mes coups', [
    { id: 'which', q: 'À quoi sert chaque coup ?', demo: true },
    { id: 'out', q: 'Mes balles sortent', a: ['Maintenez moins longtemps : une frappe douce est plus précise.', 'Visez moins près des lignes.', 'Placez-vous tôt : frapper en pleine course ou à bout de bras fait rater.'], drill: 'long' },
    { id: 'net', q: 'Mes balles finissent dans le filet', a: ['Jouez Lifté : la balle passe bien plus haut au-dessus du filet qu’avec À plat ou Slicé.', 'Sur une balle très basse, frappez moins fort ou jouez un lob.'], lesson: 1 },
    { id: 'late', q: 'J’arrive trop tard sur la balle', a: { touch: ['Poussez le pouce plus loin : le joueur sprinte.', 'Après chaque frappe, revenez vers le milieu.', 'Vous pouvez aussi ralentir le jeu.'], pad: ['Maintenez LT pour sprinter.', 'Après chaque frappe, revenez vers le milieu.', 'Vous pouvez aussi ralentir le jeu.'], keys: ['Maintenez Maj pour sprinter.', 'Après chaque frappe, revenez vers le milieu.', 'Vous pouvez aussi ralentir le jeu.'] }, show: [...game, row('speed', 'Essayez « Lente » pour prendre vos repères.')] },
    { id: 'serve', q: 'Je rate mes services', a: ['Maintenez un coup : la jauge monte.', 'Relâchez quand elle atteint le repère.', 'Trop tôt ou trop tard, la balle part moins bien.'], lesson: 4 }]],
  ['me', 'Mon joueur', [
    { id: 'me', q: 'Créer mon joueur', a: ['Cinq pages : visage, cheveux, allure, tenue et gestes.', '« Au hasard » donne une idée de départ.', 'Votre joueur sert dans tous les modes, et votre ami le voit en ligne.'], show: [...mine, at('.lk', 'Passez d’une page à l’autre ici. Tout s’enregistre au fur et à mesure.')] },
    { id: 'hair', q: 'Changer la coupe ou la barbe', a: ['Dix coupes et six barbes vont à tous les visages.', '« D’origine » garde celles du visage choisi.'], show: [...mine, leaf(1, 'Touchez « Cheveux ».'), row('k_c', 'Essayez une coupe : votre joueur change aussitôt.')] },
    { id: 'shirt', q: 'Mettre un motif ou mes initiales', a: ['Choisissez un maillot, puis sa couleur dans « Motif ».', 'Les initiales viennent de votre prénom. Elles se placent sur la poitrine ou dans le dos.'], show: [...mine, leaf(3, 'Touchez « Tenue ».'), at('[data-set="k_m:1"]', 'Touchez un maillot, par exemple celui-ci. Les initiales sont plus bas.')] },
    { id: 'win', q: 'Gagner de nouvelles tenues', a: ['Quatre maillots se gagnent : ils portent un cadenas.', 'Chevrons et Éclats : 6 et 12 étoiles aux défis d’entraînement.', 'Damier et Champion : 1 et 3 tournois gagnés, en carrière ou non.'], drill: 'cibles' },
    { id: 'style', q: 'Changer mes gestes et ma célébration', a: ['Préparation, fin du coup droit, revers, service et célébration se choisissent.', 'C’est une question de style : la force et la précision ne changent pas.'], show: [...mine, leaf(4, 'Touchez « Gestes ».'), row('k_e', 'Touchez une célébration pour la voir.')] }]],
  ['duo', 'À distance', [
    { id: 'invite', q: 'Comment inviter un ami ?', a: ['Créez une partie, puis touchez « Inviter un ami ».', 'Envoyez le message et revenez tout de suite dans le jeu : le lien marche tant que la partie est ouverte.', 'Votre ami touche le lien et arrive dans votre partie.', 'La fois suivante, le bouton « Jouer avec… » suffit.'], show: [tab('duo', 'Touchez « En ligne ».'), at('[data-go=nhost]', 'Ce bouton crée la partie. « Inviter un ami » s’affiche ensuite.')] },
    { id: 'install', q: 'Mon ami n’a pas encore le jeu', a: ['Envoyez quand même l’invitation : son second lien sert à installer le jeu. Il faut un téléphone Android, pas un iPhone.', 'Android demande à votre ami d’autoriser l’installation.', 'Une fois le jeu installé, votre ami touche le premier lien. Gardez votre partie ouverte.'], show: [tab('duo', 'Touchez « En ligne ».'), at('[data-go=nhost]', 'Créez la partie, puis touchez « Inviter un ami ».')] },
    { id: 'join', q: 'J’ai reçu une invitation, que faire ?', a: ['Touchez le lien du message : le jeu s’ouvre dans la partie. Si une page s’affiche, touchez « Rejoindre la partie ».', 'Avec un code seul, ouvrez « En ligne », « Rejoindre », et tapez les six chiffres.', 'Choisissez votre joueur et touchez « Je suis prêt ».'], show: [tab('duo', 'Touchez « En ligne ».'), at('[data-go=ntype]', 'Touchez ici pour taper le code.')] },
    { id: 'voice', q: 'Se parler pendant le match', a: ['Une fois réunis, touchez « Micro ». Android demande l’autorisation la première fois.', 'Pendant le match, le bouton micro est en haut à droite. Un nouveau toucher le coupe.', 'Avec des écouteurs, votre ami n’entend pas le son de votre jeu.'] },
    { id: 'series', q: 'Série, tournoi ou défi à deux', a: ['Celui qui crée la partie choisit le jeu. « Match » se joue seul ou en série de 3 ou 5, avec un avantage si vous voulez.', 'Dans la même équipe, « Tournoi » enchaîne trois matchs. Le tableau est gardé d’une fois sur l’autre.', '« Échange » : gardez la balle en jeu ensemble, le plus longtemps possible.', '« Cibles » et « Aces » : chacun joue sur son téléphone et voit le score de l’autre en haut.'] },
    { id: 'link', q: 'La connexion ne se fait pas', a: ['Gardez le jeu ouvert à l’écran sur les deux téléphones.', 'Un ancien lien ne marche plus : chaque partie a le sien. Demandez une nouvelle invitation.', 'Mettez le jeu à jour des deux côtés : touchez le numéro de version, en bas de l’accueil.', 'Essayez en Wi-Fi : certains réseaux mobiles bloquent la liaison.'] }]],
  ['set', 'Régler', [
    { id: 'cam', q: 'Changer l’angle de vue', a: { touch: ['Pendant un match, touchez le bouton caméra. Un appui long permet de la régler.', 'Six vues sont proposées dans les réglages.'], pad: ['Pendant un match, la croix change de vue.', 'Six vues sont proposées dans les réglages.'], keys: ['Pendant un match, la touche C change de vue.', 'Six vues sont proposées dans les réglages.'] }, show: [...img, row('cam', 'Touchez la vue que vous préférez.')] },
    { id: 'slow', q: 'Le jeu saccade', a: ['Choisissez les graphismes « Fluide ».', 'Fermez aussi les autres applications ouvertes.'], show: [...img, row('q', 'Touchez « Fluide ».')] },
    { id: 'sound', q: 'Régler le son, la musique ou la voix', a: ['Effets, public, musique et voix de l’arbitre se règlent séparément.'], show: [tab('opts', 'Touchez « Réglages ».'), page('snd', 'Puis « Son ».'), row('mus', 'La musique se règle ici, les autres sons juste à côté.')] },
    { id: 'pad', q: 'Déplacer ou agrandir les boutons', a: ['Sur l’écran tactile, les boutons et le stick se placent où vous voulez.', 'Réglez aussi leur taille et leur visibilité.', '« Gaucher » échange les deux mains.'], show: [tab('opts', 'Touchez « Réglages ».'), page('cmd', 'Puis « Commandes ».'), at('[data-go=padset]', 'Ce bouton ouvre le réglage. Glissez ensuite les boutons du doigt.')] },
    { id: 'tips', q: 'Couper les conseils ou les ralentis', a: ['Les conseils en match sont dans Réglages, Jeu.', 'Les ralentis et les statistiques sont dans Réglages, Image.'], show: [...game, row('tips', 'Choisissez « Non » pour ne plus voir de conseils.')] }]],
];
export const findQ = id => HELP.flatMap(c => c[2]).find(q => q.id === id);
export const answer = (q, dev) => Array.isArray(q.a) ? q.a : q.a[dev];
// The strokes, shown by the 3D player: name, what for, and [kind, type, x, y, z] of the contact.
export const DEMOS = [
  ['Lifté', 'Le coup sûr. La balle passe haut au-dessus du filet, puis plonge.', ['fh', 'top', .8, 1, -.38]], ['À plat', 'Le plus rapide, mais il passe près du filet. Pour finir le point.', ['fh', 'flat', .8, 1.05, -.38]],
  ['Slicé', 'La balle flotte et rebondit bas. Pour se donner du temps.', ['bh', 'slice', -.78, .95, -.38]], ['Lob', 'Très haut, par-dessus un adversaire monté au filet.', ['fh', 'lob', .8, .9, -.38]],
  ['Amortie', 'Tout près du filet, quand l’adversaire est loin derrière.', ['bh', 'drop', -.78, .9, -.38]], ['Service', 'Relâchez quand la jauge atteint le repère.', ['serve', 'flat', .22, 2.72, -.4]]];

// ---- the light: darkens the screen except for one place, with a bubble that explains it
export class Guide {
  constructor(root, sound) { this.root = root; this.sound = sound; this.steps = null; root.addEventListener('click', e => this.#click(e)); }
  get on() { return !!this.steps; }
  start(steps) { this.steps = steps; this.i = -1; this.root.hidden = false; this.next(); }
  stop() { this.steps = null; this.root.hidden = true; this.root.innerHTML = ''; }
  next() {
    if (++this.i >= this.steps.length) return this.stop(); const S = this.steps[this.i], n = this.steps.length, last = this.i === n - 1; this.miss = 0; this.key = '';
    this.root.innerHTML = `<div class="hole"></div><div class="say" role="dialog" aria-live="polite"><p>${S.t}</p><div><small>${this.i + 1} sur ${n}</small>${last ? '' : '<button data-g="stop">Fermer</button>'}<button class="yes" data-g="next">${last ? 'Compris' : 'Suivant'}</button></div></div>`;
    document.querySelector(S.sel)?.scrollIntoView({ block: 'center' }); this.tick();
  }
  // Going on does what the step asks for, so that the next place is on the screen.
  go() { const S = this.steps[this.i]; this.sound(); if (S.tap) document.querySelector(S.sel)?.click(); if (this.steps) this.next(); }
  #click(e) {
    const g = e.target.closest('[data-g]')?.dataset.g; if (g === 'stop') return this.stop(); if (g) return this.go(); if (e.target.closest('.say')) return;
    const r = this.root.firstElementChild.getBoundingClientRect(), { clientX: x, clientY: y } = e; if (x < r.left || x > r.right || y < r.top || y > r.bottom) return;
    if (this.steps[this.i].tap || this.i < this.steps.length - 1) return this.go(); this.stop(); document.elementFromPoint(x, y)?.closest('button')?.click(); // the last place answers for real
  }
  // Follows its target: menus slide in, and may be drawn again at any time.
  tick() {
    if (!this.steps) return; const el = document.querySelector('#screen ' + this.steps[this.i].sel); if (!el) { if (++this.miss > 20) this.stop(); return; } this.miss = 0;
    const r = el.getBoundingClientRect(), W = innerWidth, H = innerHeight, k = [r.left, r.top, r.right, r.bottom, W, H].map(Math.round).join(); if (k === this.key) return; this.key = k;
    const [hole, say] = this.root.children, l = Math.max(3, r.left - 5), t = Math.max(3, r.top - 5), R = Math.min(W - 3, r.right + 5), B = Math.min(H - 3, r.bottom + 5); hole.style.cssText = `left:${l}px;top:${t}px;width:${R - l}px;height:${B - t}px`;
    const w = say.offsetWidth, h = say.offsetHeight, g = 12, mx = (l + R) / 2, my = (t + B) / 2, fit = (v, s, m) => Math.max(8, Math.min(m - s - 8, v));
    const spot = [[W - R - g - w, R + g, fit(my - h / 2, h, H)], [l - g - w, l - g - w, fit(my - h / 2, h, H)], [H - B - g - h, fit(mx - w / 2, w, W), B + g], [t - g - h, fit(mx - w / 2, w, W), t - g - h]].find(s => s[0] >= 6) || [0, fit(mx - w / 2, w, W), H - h - 8];
    say.style.left = spot[1] + 'px'; say.style.top = spot[2] + 'px';
  }
}

// ---- advice during a match, when the same mistake comes back. Each one is given once a match.
const TIPS = {
  Faute: [2, 'Vos balles sortent : maintenez moins longtemps et visez moins près des lignes.'], Filet: [2, 'Encore le filet : jouez Lifté, la balle passe plus haut.'],
  'Double faute': [2, 'Au service, relâchez juste quand la jauge atteint le repère.'], 'Point gagnant': [3, 'Après chaque frappe, revenez vers le milieu du court.'],
};
export class Coach {
  constructor() { this.n = {}; this.said = new Set(); this.wait = 0; }
  // d: the end of a point, free: whether there is room on the screen. Returns a sentence, or nothing.
  note(d, free = true) {
    this.wait--; const T = d.w === 1 && TIPS[d.why]; if (!T) return ''; this.n[d.why] = (this.n[d.why] || 0) + 1;
    if (!free || this.wait > 0 || this.said.has(d.why) || this.n[d.why] < T[0]) return ''; this.said.add(d.why); this.wait = 4; return T[1];
  }
}
