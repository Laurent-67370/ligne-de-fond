// The five first lessons, played on the court with the ball machine. No rendering here.
// text: what to do, by device. want(k): what ball k asks for. ok(match, end, type, want): is it done?
const won = e => e.kind === 'point' && e.w === 0;
export const LESSONS = [
  { id: 'move', name: 'Se déplacer', n: 3, hint: () => 'stick', want: k => [{ x: -2.8, z: 11.6 }, { x: 2.8, z: 11 }, { x: 0, z: 7.5 }][k],
    text: () => ({ touch: 'Posez le pouce à gauche de l’écran et glissez vers le cercle.', pad: 'Rejoignez le cercle avec le stick gauche.', keys: 'Rejoignez le cercle avec les flèches.' }) },
  { id: 'hit', name: 'Frapper', n: 3, hint: () => 'top', want: () => 0, ok: (m, e) => won(e), miss: 'Maintenez dès que la balle part',
    text: () => ({ touch: 'Maintenez Lifté quand la balle arrive : le coup part au bon moment. Plus c’est long, plus c’est fort.', pad: 'Maintenez X quand la balle arrive : le coup part au bon moment.', keys: 'Maintenez J quand la balle arrive : le coup part au bon moment.' }) },
  { id: 'aim', name: 'Viser', n: 3, hint: () => 'aim', want: k => k % 2 ? 1 : -1, ok: (m, e, t, w) => won(e) && !!m.mark && m.mark.x * w > .5, miss: 'Gardez la direction jusqu’à la frappe',
    text: w => { const d = w < 0 ? 'à gauche' : 'à droite'; return { touch: `Maintenez Lifté et, du pouce gauche, visez la zone claire ${d}.`, pad: `Maintenez X et poussez le stick ${d}, vers la zone claire.`, keys: `Maintenez J et la flèche ${d}, vers la zone claire.` }; } },
  { id: 'vary', name: 'Varier les coups', n: 3, hint: w => w, want: k => ['slice', 'lob', 'drop'][k], ok: (m, e, t, w) => won(e) && t === w, miss: 'Essayez encore',
    text: w => { const [n, p, k, d] = { slice: ['Slicé', 'B', 'L', 'la balle flotte et rebondit bas'], lob: ['Lob', 'Y', 'I', 'la balle passe au-dessus de l’adversaire'], drop: ['Amortie', 'RB', 'U', 'la balle meurt derrière le filet'] }[w]; return { touch: `Maintenez ${n} : ${d}.`, pad: `${n}, touche ${p} : ${d}.`, keys: `${n}, touche ${k} : ${d}.` }; } },
  { id: 'serve', name: 'Servir', n: 2, hint: () => 'flat', want: () => 0, opt: { serve: true, human: [true, true] }, ok: (m, e) => won(e), miss: 'Relâchez quand la jauge touche le repère',
    text: () => ({ touch: 'Maintenez À plat, puis relâchez quand la jauge atteint le repère.', pad: 'Maintenez A, puis relâchez quand la jauge atteint le repère.', keys: 'Maintenez K, puis relâchez quand la jauge atteint le repère.' }) },
];
