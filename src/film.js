// The demo: the computer plays both sides while short captions present the game. No rendering here, see main.js.
// o: how the match starts. dur: seconds. cam: the view. go, goT: what the first button opens, and its name.
// shots: the strokes the near player must play, one a ball. slow: ends with a slow motion. stops: courts and players, one after the other.
export const SHOTS = [['top', 'Lifté', 'le coup sûr, haut au-dessus du filet'], ['flat', 'À plat', 'le plus rapide, tendu au ras du filet'], ['slice', 'Slicé', 'la balle flotte et rebondit bas'], ['lob', 'Lob', 'très haut, par-dessus l’adversaire'], ['drop', 'Amortie', 'la balle meurt derrière le filet']];
const VIEWS = ['Rapprochée', 'Derrière le joueur', 'Au ras du court', 'Épaule', 'Vue haute', 'Télévision'], EACH = 4.5, STOP = 8;
const stop = (court, sky, a, b, cam, name) => ({ court, sky, a, b, cam, name });
export const SCENES = [
  { id: 'rally', court: 1, sky: 0, a: 2, b: 0, cam: 0, dur: 18, text: () => 'L’ordinateur joue à votre place.', go: 'now', goT: 'Jouer' },
  { id: 'shots', court: 1, sky: 0, a: 2, b: 0, cam: 0, dur: 32, o: { practice: true }, shots: true, text: f => `${SHOTS[f.k][1]} : ${SHOTS[f.k][2]}.`, go: 'learn', goT: 'Apprendre' },
  { id: 'serve', court: 0, sky: 0, a: 9, b: 5, cam: 0, dur: 15, o: { serve: true }, text: () => 'Service : maintenez, puis relâchez au bon moment.', go: 'learn', goT: 'Apprendre' },
  { id: 'slow', court: 2, sky: 0, a: 6, b: 7, cam: 0, dur: 50, slow: true, text: () => 'Les beaux points repassent au ralenti.', go: 'now', goT: 'Jouer' },
  { id: 'cams', court: 0, sky: 3, a: 5, b: 1, cam: f => Math.floor(f.t / EACH) % 6, dur: EACH * 6, text: f => `${VIEWS[Math.floor(f.t / EACH) % 6]} : une des six caméras, toutes réglables.`, go: 'now', goT: 'Jouer' },
  { id: 'world', stops: [stop(2, 1, 8, 12, 5, 'Le Pré Blanc, le matin'), stop(3, 2, 10, 13, 0, 'Le Parc, le soir'), stop(4, 0, 11, 15, 5, 'La Halle, couverte'), stop(0, 3, 14, 9, 5, 'L’Arène de Minuit, la nuit')], dur: STOP * 4, text: f => `${f.at.name}.`, go: 'look', goT: 'Mon joueur' },
  { id: 'end', court: 1, sky: 2, a: 4, b: 3, cam: 5, dur: Infinity, text: () => 'À vous de jouer !', go: 'now', goT: 'Jouer' },
];
export class Film {
  constructor(i = 0) { this.set(i); }
  set(i) { this.i = Math.max(0, Math.min(SCENES.length - 1, i)); this.t = 0; this.k = 0; this.s = 0; this.seen = false; }
  get scene() { return SCENES[this.i]; }
  get last() { return this.i === SCENES.length - 1; }
  /** Where and with whom: the current stop of a scene that travels, or the scene itself. */
  get at() { return this.scene.stops?.[this.s] || this.scene; }
  get cam() { const c = this.at.cam; return typeof c === 'function' ? c(this) : c; }
  get want() { return this.scene.shots ? SHOTS[this.k][0] : ''; }
  /** Time goes by. Returns 'next' when the scene is over, 'stop' when it travels, or nothing. balls: how many were played. */
  step(dt, balls) {
    this.t += dt; const S = this.scene; if (S.shots) { if (balls >= SHOTS.length) return 'next'; this.k = balls; }
    if (S.slow && this.seen || this.t >= S.dur) return 'next'; if (S.stops && Math.floor(this.t / STOP) > this.s) { this.s++; return 'stop'; }
    return '';
  }
}
