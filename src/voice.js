// Talking to a friend during a match: a second direct link between the two phones, for sound only.
// It is arranged through the room (small messages that may get lost, so each is repeated until answered).
// The microphone is off until asked for, closes at once when muted, and whenever the game leaves the screen.
const MIC = { audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } };
const sane = s => typeof s === 'string' && s.length < 14000 && s.startsWith('v=0') && !/^m=(?!audio)/m.test(s);

export class Voice {
  /** o: { host, send(message), config(): RTCConfiguration, change(why): something to show; why: '' | 'refus' | 'panne' } */
  constructor(o) { this.o = o; this.want = this.asleep = this.far = this.dead = false; this.track = this.pc = this.sender = null; this.id = 0; this.out = null; this.wait = 0; this.ear = new Audio(); this.ear.autoplay = true; this.timer = setInterval(() => this.#tick(), 400); }
  get on() { return !!this.track; }
  get busy() { return this.want && !this.asleep && !this.track; }
  get linked() { return this.pc?.connectionState === 'connected'; }
  set volume(v) { this.ear.volume = v; this.ear.muted = !v; }
  /** Is the friend speaking just now? */
  get talking() { if (!this.far || !this.linked) return false; return this.pc.getReceivers().some(r => r.getSynchronizationSources?.().some(s => s.audioLevel > .02)); }
  toggle() { this.want = !this.want; this.#mic(); this.o.change(''); }
  /** The game leaves the screen, or comes back. */
  sleep(on) { this.asleep = on; this.#mic(); }
  /** The friend's phone says whether its microphone is open. */
  farMic(on) { if (this.far === on) return; this.far = on; this.o.change(''); }

  async #mic() {
    if (this.running) return; this.running = true; let why = '';
    while (!this.dead && (this.want && !this.asleep) !== !!this.track) {
      if (this.track) { this.track.stop(); this.track = null; }
      else try {
        const t = (await navigator.mediaDevices.getUserMedia(MIC)).getAudioTracks()[0]; this.track = t;
        t.onended = () => { if (this.track !== t) return; this.track = null; this.want = false; this.sender?.replaceTrack(null).catch(() => {}); this.o.change('panne'); };
      } catch (e) { this.want = false; why = e?.name === 'NotAllowedError' ? 'refus' : 'panne'; }
      await this.sender?.replaceTrack(this.track).catch(() => {});
    }
    this.running = false; if (this.dead) { this.track?.stop(); this.track = null; } else this.o.change(why);
  }

  #drop() { const p = this.pc; this.pc = this.sender = this.out = null; if (p) { p.onconnectionstatechange = p.ontrack = null; p.close(); } }
  #link(id) {
    this.#drop(); this.id = id; this.born = performance.now(); const p = this.pc = new RTCPeerConnection(this.o.config());
    p.ontrack = e => { this.ear.srcObject = new MediaStream([e.track]); this.ear.play().catch(() => {}); };
    p.onconnectionstatechange = () => { if (p !== this.pc) return; if (p.connectionState === 'failed') { this.#drop(); this.wait = performance.now() + 2000; } this.o.change(''); }; return p;
  }
  // The description is sent once, complete, instead of piece by piece.
  async #ready(p) { if (p.iceGatheringState !== 'complete') await new Promise(ok => { p.addEventListener('icegatheringstatechange', () => p.iceGatheringState === 'complete' && ok()); setTimeout(ok, 1500); }); return p.localDescription?.sdp; }
  async #offer() {
    const id = Date.now() % 1e9, p = this.#link(id); try {
      this.sender = p.addTransceiver('audio', { direction: 'sendrecv' }).sender; if (this.track) await this.sender.replaceTrack(this.track);
      await p.setLocalDescription(await p.createOffer()); const o = await this.#ready(p); if (p === this.pc) this.out = { i: id, o };
    } catch { if (p === this.pc) { this.#drop(); this.wait = performance.now() + 4000; } }
  }
  /** A message from the friend's phone. */
  async hear(m) {
    if (this.dead || !Number.isInteger(m?.i)) return;
    if (this.o.host) { const p = this.pc; if (m.i !== this.id || !p || !sane(m.a) || p.signalingState !== 'have-local-offer' || this.taking) return; this.taking = true; this.out = null; try { await p.setRemoteDescription({ type: 'answer', sdp: m.a }); } catch { if (p === this.pc) this.#drop(); } this.taking = false; return; }
    if (!sane(m.o)) return; if (m.i === this.id && this.pc) { if (this.out) this.o.send(this.out); return; }
    const p = this.#link(m.i); try {
      await p.setRemoteDescription({ type: 'offer', sdp: m.o }); const t = p.getTransceivers()[0]; t.direction = 'sendrecv'; this.sender = t.sender; if (this.track) await t.sender.replaceTrack(this.track);
      await p.setLocalDescription(await p.createAnswer()); const a = await this.#ready(p); if (p === this.pc) { this.out = { i: m.i, a }; this.o.send(this.out); }
    } catch { if (p === this.pc) this.#drop(); }
  }
  #tick() {
    if (!this.o.host) return; const now = performance.now();
    if (!this.pc) { if ((this.want || this.far) && now > this.wait) this.#offer(); return; }
    if (this.out) this.o.send(this.out); if (!this.linked && now - this.born > 20000) { this.#drop(); this.wait = now + 2000; }
  }
  close() { this.dead = true; clearInterval(this.timer); this.track?.stop(); this.track = null; this.#drop(); this.ear.srcObject = null; }
}
