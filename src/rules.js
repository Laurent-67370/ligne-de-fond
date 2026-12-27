// Tennis scoring. winner index 0/1.
export const FORMATS = {
  tb:    { label: 'Tie-break', sets: 1, games: 0 },
  court: { label: 'Set court (4 jeux)', sets: 1, games: 4 },
  set:   { label: 'Un set', sets: 1, games: 6 },
  trois: { label: 'Deux sets gagnants', sets: 2, games: 6 },
};
const PTS = ['0', '15', '30', '40'];

export class Score {
  /** give: points of advance in every game, 1 for 15, 2 for 30 (one more in a tie-break) */
  constructor(format, server = 0, give = [0, 0]) {
    this.f = format; this.give = give; this.games = [0, 0]; this.sets = [0, 0]; this.history = [];
    this.server = server; this.tb = format.games === 0; this.tbFirst = server; this.winner = -1; this.pts = this.zero;
  }
  get zero() { return this.give.map(g => g && this.tb ? g + 1 : g); }
  // Points really played: they decide the side and the turn to serve
  get played() { const z = this.zero; return this.pts[0] + this.pts[1] - z[0] - z[1]; }
  get even() { return this.played % 2 === 0; }
  // Returns 'point' | 'game' | 'set' | 'match'
  point(w) {
    const p = this.pts, l = 1 - w; p[w]++;
    if (this.tb) {
      if (p[w] >= (this.f.to || 7) && p[w] - p[l] >= 2) { this.games[w]++; this.server = 1 - this.tbFirst; const s = [...p]; return this.#set(w, s); }
      if (this.played % 2 === 1) this.server = 1 - this.server;
      return 'point';
    }
    if (p[w] >= 4 && p[w] - p[l] >= 2) {
      this.games[w]++; this.server = 1 - this.server; this.pts = this.zero;
      const g = this.games, n = this.f.games;
      if (g[w] >= n && g[w] - g[l] >= 2) return this.#set(w);
      if (g[0] === n && g[1] === n) { this.tb = true; this.tbFirst = this.server; this.pts = this.zero; }
      return 'game';
    }
    return 'point';
  }
  #set(w, tb) {
    this.history.push({ g: [...this.games], tb }); this.sets[w]++; this.games = [0, 0]; this.tb = this.f.games === 0; this.pts = this.zero;
    if (this.sets[w] >= this.f.sets) { this.winner = w; return 'match'; }
    return 'set';
  }
  label(i) {
    const a = this.pts[i], b = this.pts[1 - i];
    if (this.tb) return String(a);
    if (a >= 3 && b >= 3) return a > b ? 'AV' : '40';
    return PTS[Math.min(3, a)];
  }
  // Who holds a big point? {kind, who} or null
  big() {
    for (const i of [this.server, 1 - this.server]) {
      const c = new Score(this.f, this.server, this.give);
      Object.assign(c, { pts: [...this.pts], games: [...this.games], sets: [...this.sets], tb: this.tb, tbFirst: this.tbFirst, server: this.server });
      const r = c.point(i);
      if (r === 'match') return { kind: 'Balle de match', who: i };
      if (r === 'set') return { kind: 'Balle de set', who: i };
      if (r === 'game' && i !== this.server) return { kind: 'Balle de break', who: i };
    }
    return null;
  }
}
