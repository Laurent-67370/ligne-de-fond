import * as T from '../vendor/three.module.min.js';
import { Pace } from './lean.js';
import { Ball, Blur, NET, hitNet } from './touch.js';
import * as cm from './camera.js';
import { DT, R, predict } from './physics.js';
import { FORMATS } from './rules.js';
import { PLAYERS, COURTS, LEVELS, COLORS, COLOR_NAMES, HAIRS, HAIR_NAMES, SKINS, SKIN_NAMES, CUTS, BEARDS, GEAR, GLASSES, SIZES, BUILDS, INITIALS, CHEERS, PREPS, FINISHES, SERVES, PATTERNS, KIT, KIT_MAX, EVEN, ME, YOU, who, dress, validKit, rowOf, num, NUMS, RING, turn } from './data.js';
import * as car from './career.js';
import { DRILLS, score as drillScore, starsFor, pace } from './drills.js';
import { LESSONS } from './lessons.js';
import { Match } from './match.js';
import { Duel } from './duel.js';
import { Voice } from './voice.js';
import { Room, Bell } from './net.js';
import { Athlete } from './athlete.js';
import { preload, loadExtra, ready, here, detail } from './body.js';
import { shirtPic } from './custom.js';
// First those who are about to be seen; the others arrive while the menu is already there.
{ let c = {}; try { c = JSON.parse(localStorage.getItem('ldf.cfg')) || {}; } catch { } await preload([...new Set(['inara', 'teo', who(c.me ?? 0)?.id, who(c.op ?? 2)?.id, PLAYERS[c.kit?.f]?.id])].filter(Boolean)); }
import { buildVenue, loadCrowd } from './venue.js';
import * as cup2 from './cup.js';
import { DARES, LONG, strokes, dice as drawOf, verdict, hear as hearDare } from './dares.js';
await Promise.all([500, 600, 700].map(w => document.fonts.load(`${w} 40px "Barlow Condensed"`, 'Éa'))).catch(() => { });
import { Alive, loadKids } from './alive.js';
await Promise.all([loadCrowd(), loadKids()]);
import * as snd from './audio.js';
import { VERSION, newer } from './version.js';
import { HELP, VISIT, DEMOS, findQ, answer, sided, Guide, Coach } from './guide.js';
import { TABS, PLAYS, MINE, tabOf, hub, rail, icon, face, list, pickPlayer, pickCourt, seg, bars, stage, courtPic, swatches, starRow, helpTabs, helpBody, EMO, emoBar, friendCard, micBtn, nameField, digits, keypad, seat } from './ui.js';
import { flag } from './ui.js';
import { inp, handlers, poll, bindTouch } from './input.js';
import { Film, SCENES } from './film.js';

const $ = s => document.querySelector(s), clamp = (v, a, b) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k;
const nat = window.LigneNative, buzz = ms => { if (cfg.vib) nat ? nat.vibrate(ms) : navigator.vibrate?.(ms); };
const load = (k, d) => { try { return { ...d, ...JSON.parse(localStorage.getItem(k) || '{}') }; } catch { return { ...d }; } };
const save = () => localStorage.setItem('ldf.cfg', JSON.stringify(cfg));
const cfg = load('ldf.cfg', { q: 1, speed: 1, timing: 0, assist: 1, cam: 0, mark: 1, vib: 1, autoCC: 1, fx: 2, crowd: 2, me: 0, op: 2, dbl: 0, pa: 4, o2: 7, dd: 0, dt: 0, gm: 0, tdbl: 0, court: 0, fmt: 1, lvl: 0, name: '', kit: null, voice: 1, intro: 1, cdif: 0, pk: 'quick', learnt: 0, pad: null, sky: 0, tv: 1, mus: 1, tips: 1, aide: 0, ser: 0, hw: 0, hp: 0, hear: 2 });
cfg.kit = validKit(cfg.kit); if (cfg.me === ME && !cfg.kit || !RING.includes(cfg.me)) cfg.me = 0;
const VOL = [0, .45, .9], SPEEDS = [.78, .9, 1];
let voice = null; // the friend's voice, while a room is open
const applyVol = () => { const low = voice?.on || voice?.far ? .5 : 1; if (voice) voice.volume = [0, .45, 1][cfg.hear]; snd.vol.fx = VOL[cfg.fx] * low; snd.vol.crowd = VOL[cfg.crowd] * low; snd.vol.music = VOL[cfg.mus] * low; if (venue) snd.venue(venue.indoor ? .5 : venue.people > 2000 ? .35 : .12, venue.people); };

// ================================================================= renderer
const gl = new T.WebGLRenderer({ canvas: $('#gl'), antialias: true, powerPreference: 'high-performance' });
gl.toneMapping = T.ACESFilmicToneMapping; gl.toneMappingExposure = 1.02; gl.shadowMap.enabled = true; gl.shadowMap.type = T.PCFSoftShadowMap;
const cam = new T.PerspectiveCamera(40, 2, .05, 400); const fluid = new Pace(cfg.res, v => { cfg.res = v; save(); resize(); });
function resize() { detail.fine = cfg.q > 0; const cap = [1, 1.6, 2.2][cfg.q]; gl.setPixelRatio(Math.min(devicePixelRatio || 1, cap) * fluid.res); gl.setSize(innerWidth, innerHeight, false); cam.aspect = innerWidth / innerHeight; cam.updateProjectionMatrix(); }
addEventListener('resize', resize);
let venue = null, venueKey = '', men = [], menKey = '';
const props = new T.Group(), felt = new Ball(), ballM = felt.g;
const blob = new T.Mesh(new T.CircleGeometry(.06, 16), new T.MeshBasicMaterial({ color: '#000', transparent: true, opacity: .35, depthWrite: false })); blob.rotation.x = -Math.PI / 2;
const ring = new T.Mesh(new T.RingGeometry(.2, .27, 32), new T.MeshBasicMaterial({ color: '#dcea4a', transparent: true, opacity: .8, depthWrite: false })); ring.rotation.x = -Math.PI / 2; ring.position.y = .012;
const markM = new T.Mesh(new T.CircleGeometry(1, 28), new T.MeshBasicMaterial({ color: '#2a1a10', transparent: true, opacity: .55, depthWrite: false })); markM.rotation.x = -Math.PI / 2; markM.position.y = .006;
const TN = 26, trailG = new T.BufferGeometry(); trailG.setAttribute('position', new T.BufferAttribute(new Float32Array(TN * 6), 3)); trailG.setAttribute('color', new T.BufferAttribute(new Float32Array(TN * 8), 4)); { const ix = []; for (let i = 0; i < TN - 1; i++) ix.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); trailG.setIndex(ix); }
const trail = new T.Mesh(trailG, new T.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: T.DoubleSide })); trail.frustumCulled = false; let tpts = [];
props.add(ballM, blob, ring, markM, trail); const life = new Alive(props), blurs = [0, 1, 2, 3].map(() => new Blur(props));
// In a double, a ring under each of us: mine in the colour of the ball, the partner's in blue. It is bright for the one who takes the ball.
const feet = ['#dcea4a', '#6ec6ff'].map(c => { const m = new T.Mesh(new T.RingGeometry(.42, .5, 40), new T.MeshBasicMaterial({ color: c, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.visible = false; props.add(m); return m; });
// The light: as usual on each court, one moment for all of them, or a new one for every match
const SKY = ['Habituel', 'Matin', 'Soir', 'Nuit', 'Couvert', 'Varié']; let film = null; // the demo, see film.js
let dice = 1; const skyNow = () => film ? film.at.sky : cfg.sky === 5 ? dice : cfg.sky;

function setVenue(id, pair = !!M?.pair) { const k = id + cfg.q + (pair ? 'd' : '') + (COURTS.find(c => c.id === id).decor === 'hall' ? '' : skyNow()); if (k === venueKey) return; venue?.scene.remove(props); men.forEach(m => m.root.removeFromParent()); venue?.dispose(); venue = buildVenue(gl, id, cfg.q, skyNow(), pair); venueKey = k; venue.scene.add(props); life.ground(venue.court.surf, venue.glow); life.kids.u.uL.value.set(venue.light); men.forEach(m => venue.scene.add(m.root)); applyVol(); }
const gone = []; // players that have left are freed after the next picture: the new ones then reuse their shaders
function setMen(ds) { const k = ds.map(d => d.id + JSON.stringify(d.kit || 0) + (d.kit?.i ? d.name : '') + (d.kit ? ready(d.id) : '') + here(d.id)).join(); if (k === menKey) return; men.forEach(m => { m.root.removeFromParent(); gone.push(m); }); men = ds.map(d => new Athlete(d)); men.forEach(m => venue.scene.add(m.root)); menKey = k; }

let netAt = 0, lastB = [0, 9, 0, 0]; // where the ball was, and whether it was falling: in a replay this finds the bounces again
function drawSnap(s, dt) {
  const clay = venue.court.surf === 'clay', live = mode === 'play' && !M?.demo; men.forEach(m => { m.clay = clay; });
  if (mode === 'replay' && dt > 0 && dt < .2) { const up = s.b[1] > lastB[1], d = Math.max(.001, dt); if (up && lastB[3] && lastB[1] < .25) life.bounce(lastB[0], lastB[2], 22, (s.b[0] - lastB[0]) / d, (s.b[2] - lastB[2]) / d, false); if (Math.abs(s.b[2]) < .3 && s.b[1] < 1.05 && Math.abs(lastB[2]) >= .3 && Math.abs(lastB[2]) < 1.5) netAt = lastB[2]; else if (netAt && Math.abs(s.b[2]) < .3) { if (Math.abs(s.b[2] - lastB[2]) / d < 4) hitNet(s.b[0], s.b[1], -Math.sign(netAt) * .13); netAt = 0; } lastB = [...s.b, up ? 0 : 1]; } else lastB = [...s.b, 0];
  men[0].racket.visible = mode !== 'cup' && !(M?.show && menuCam === 24); men.forEach((m, i) => m.update(s.p[i], i & 1 ? -1 : 1, s.b, dt)); feet.forEach((m, i) => { const p = s.p[i * 2]; m.visible = !!M?.pair && mode === 'play' && !!p; if (m.visible) { m.position.set(p.x, .013 + i * .001, p.z); m.material.opacity = M.taker === i * 2 && M.phase === 'rally' || M.phase === 'serve' && M.server === i * 2 ? .95 : .28; } });
  ballM.position.set(...s.b); const d = cam.position.distanceTo(ballM.position); felt.turn(s.w || [14, 0, 0], dt, ccView ? 1 : clamp(d / 11, 1, 2.3), s.b[1], M?.phase === 'rally' || mode === 'replay');
  blurs.forEach((b, i) => { if (men[i]) b.step(men[i], dt); else { b.h.length = 0; b.m.visible = false; } });
  blob.position.set(s.b[0], .009, s.b[2]); blob.material.opacity = clamp(.42 - s.b[1] * .07, .08, .42); blob.scale.setScalar(ballM.scale.x * (.8 + s.b[1] * .12)); blob.visible = !ccView;
  tpts.unshift([...s.b]); if (tpts.length > TN || dt === 0) tpts.length = Math.min(tpts.length, TN); const P = trailG.attributes.position, C = trailG.attributes.color;
  for (let i = 0; i < TN; i++) { const q = tpts[Math.min(i, tpts.length - 1)], w = R * .85 * ballM.scale.x * (1 - i / TN); P.setXYZ(i * 2, q[0] - w * .5, q[1] + w, q[2]); P.setXYZ(i * 2 + 1, q[0] + w * .5, q[1] - w, q[2]); const a = Math.pow(1 - i / TN, 2) * .42; C.setXYZW(i * 2, .95, 1, .55, a); C.setXYZW(i * 2 + 1, .95, 1, .55, a); } P.needsUpdate = C.needsUpdate = true;
  life.step(dt, men, live, gl.domElement.height / 2);
}

// ================================================================= cameras
const CAMS = [{ n: 'Rapprochée' }, { n: 'Derrière le joueur' }, { n: 'Au ras du court' }, { n: 'Épaule' }, { n: 'Vue haute' }, { n: 'Télévision' }];
const RCAMS = [{ n: 'Bord du filet' }, { n: 'Suivi de balle' }, { n: 'Fond opposé' }, { n: 'Joueur' }, { n: 'Adversaire' }];
let fr = null, camOn = false; const cp = new T.Vector3(0, 9, 24), ct = new T.Vector3(), wp = new T.Vector3(), wt = new T.Vector3(); let shake = 0, orbit = 0, shiftX = 0;
function aimCam(kind, s, dt, snap) {
  const tn = kind < 6 ? cm.tuneOf(cfg.cams, kind) : null, real = s.p[0];
  const p = tn ? { ...real, x: real.x * tn.f / 100 } : real, b = s.b, asp = cam.aspect; let fov = 36, k = 5; const wide = clamp(1.95 / asp, 1, 4.2);
  if (kind === 0) { // close: follows the player, and opens just enough to hold both of them, head to foot
    const mate = s.p[2], f = s.p[3] ? { x: (s.p[1].x + s.p[3].x) / 2, z: Math.min(s.p[1].z, s.p[3].z) } : s.p[1], pz = mate ? Math.max(p.z, mate.z) : p.z, dd = tn.d / 100, cz = clamp(pz + 12.5 * dd, 16 * Math.min(1, dd), 27 * Math.max(1, dd)), H = 4.9 * tn.h / 100, lo = Math.atan(H / (cz - pz)), hi = Math.atan((H - 2) / (cz - Math.min(f.z, -9))), top = hi - .075, bot = lo + .06, mid = (top + bot) / 2, x = mate ? p.x * .85 : p.x * .6 + f.x * .06;
    wp.set(x, H, cz); wt.set(mate ? p.x * .58 : p.x * .34 + f.x * .16, H - Math.tan(mid) * 20, cz - 20); fov = (bot - top) * 180 / Math.PI; k = 4;
  } else if (kind === 5) { wp.set(p.x * .10, 8.6, 25.2); wt.set(p.x * .16, 0, 1.7); fov = 36; }
  else if (kind === 1) { wp.set(p.x * .82, 3.3, p.z + 6.0); wt.set(p.x * .45, .55, -5); fov = 47; }
  else if (kind === 2) { wp.set(p.x * .55, 1.75, Math.max(p.z + 5.2, 16.4)); wt.set(p.x * .35, 1.05, -4); fov = 43; }
  else if (kind === 3) { wp.set(p.x + .75, 2.15, p.z + 3.0); wt.set(p.x * .5 + b[0] * .1, .95, -7); fov = 58; k = 8; }
  else if (kind === 4) { wp.set(0, 21, 21); wt.set(0, 0, 3.4); fov = 40; }
  else if (kind === 10) { wp.set(6.3, 1.7, 1.6); wt.set(b[0], b[1], b[2]); fov = 46; k = 9; }
  else if (kind === 11) { const sg = b[2] > 0 ? 1 : 1; wp.set(b[0] * .8, Math.max(1, b[1] + .55), b[2] + 3.4 * sg); wt.set(b[0], b[1], b[2] - 2); fov = 52; k = 8; }
  else if (kind === 12) { wp.set(s.p[1].x * .6, 2.6, Math.min(s.p[1].z - 5, -17)); wt.set(0, .8, 4); fov = 42; }
  else if (kind === 13 || kind === 14) { const q = s.p[kind - 13 + (rp?.auto ? rp.who & 2 : 0)], g = kind === 13 ? -1 : 1; wp.set(q.x + 2.2, 1.5, q.z + g * 3.8); wt.set(q.x, 1.05, q.z); fov = 42; k = 7; }
  else if (kind === 20) { orbit += dt * .07; wp.set(Math.sin(orbit) * 15 + 3, 4.6 + Math.sin(orbit * .7) * 2.6, Math.cos(orbit) * 21); wt.set(3.2 * Math.cos(orbit), .8, 0); fov = 40; k = 2; } // menu
  else if (kind === 21 || kind === 22) { const two = mode === 'intro' && s.p[2], q = two ? { x: (s.p[kind - 21].x + s.p[kind - 19].x) / 2, z: s.p[kind - 21].z } : s.p[kind - 21], g = (kind === 21 ? 1 : -1) * (two ? 1.2 : 1); wp.set(q.x + g * 2.3, 1.55, q.z - g * 4.2); wt.set(q.x, .82, q.z); fov = 34; k = 5; } // the player, face on
  else if (kind === 24) { const q = s.p[0], h = who(cfg.me).f ? 1.47 : 1.52; wp.set(q.x + .72, h + .1, q.z - 1.9); wt.set(q.x, h, q.z); fov = 25; k = 5; } // the face
  else if (kind === 23) { const q = s.p[2] ? { x: (s.p[0].x + s.p[2].x) / 2, z: s.p[0].z } : s.p[0], a = Math.sin(time * .22) * .45; wp.set(q.x + Math.sin(a) * 4.7, 1.5, q.z - Math.cos(a) * 4.7); wt.set(q.x, 1.42, q.z); fov = 36; k = 3; } // the cup
  else if (kind === 15 && fr) { cm.eye(fr, s, wp, wt); fov = fr.fov; k = 14; } // the free camera
  let f = kind < 20 && kind !== 15 ? Math.min(75, fov * Math.sqrt(wide)) : fov; if (tn?.on) { f = Math.min(80, f * 100 / tn.z); cm.place(kind, tn, real, wp, wt); cm.keep(kind, real, wp, wt, f, asp); }
  const e = snap ? 1 : 1 - Math.exp(-dt * k); cp.lerp(wp, e); ct.lerp(wt, e); cam.position.copy(cp); if (shake > .001) { cam.position.x += (Math.random() - .5) * shake; cam.position.y += (Math.random() - .5) * shake; shake *= .86; }
  cam.lookAt(ct);
  const st = kind > 20 && $('.stage')?.getBoundingClientRect(), off = st?.width ? .5 - (st.left + st.width / 2) / innerWidth : 0; shiftX = snap ? off : mix(shiftX, off, e);
  const tall = st?.height && innerHeight > innerWidth, offY = tall ? .5 - (st.top + st.height * .44) / innerHeight : 0; if (tall) f = Math.min(80, fov * 1.05 * innerHeight / st.height); // a standing screen: the player above the menu
  if (kind > 20) cam.setViewOffset(innerWidth, innerHeight, shiftX * innerWidth, offY * innerHeight, innerWidth, innerHeight); else if (cam.view?.enabled) { cam.clearViewOffset(); shiftX = 0; }
  // Behind the court there are stands and trees: whatever stands between the camera and the back of the court is not drawn.
  const nr = tn?.on || kind === 15 ? cm.nearest(cp, ct) : kind < 6 ? Math.max(.05, cp.z - 17.6) : .05; if (Math.abs(cam.fov - f) > .01 || Math.abs(cam.near - nr) > .01) { cam.near = nr; cam.fov = snap ? f : mix(cam.fov, f, e); cam.updateProjectionMatrix(); }
}

// ================================================================= match shell
let M = null, mode = 'menu', rec = [], acc = 0, pauseAfter = 0, camSnap = true, ccView = null, rp = null, tour = null, duel = null, menuCam = 21, stepPh = 0, aim = null, showKey = '';
// Who I am to my friends, the friends I have met online, and every match played against them
const myId = (() => { let v = localStorage.getItem('ldf.id'); if (!/^[a-z0-9]{24}$/.test(v || '')) { v = [...crypto.getRandomValues(new Uint8Array(24))].map(b => 'abcdefghijklmnopqrstuvwxyz012345'[b & 31]).join(''); localStorage.setItem('ldf.id', v); } return v; })();
const loadList = k => { try { const a = JSON.parse(localStorage.getItem(k)); return Array.isArray(a) ? a : []; } catch { return []; } };
let friends = loadList('ldf.friends'), bell = null, inv = null, invS = '', ask = null, muted = '', duelsOf = null, forget = false;
let room = null, foe = null, duo = '', typed = '', nready = false, gameId = 0, go = null, emo = [0, 0], emoGot = 0, sentT = 0, rtt = 0, duoErr = '';
const tag = p => p.name.split(' ').at(-1).toUpperCase(), side = i => M.p.filter(p => (p.i & 1) === i).map(p => p.d), team = (i, by = ' / ') => side(i).map(tag).join(by), flags = i => side(i).map(flag).join(''), full = i => M.pair ? side(i).map(d => d.name.split(' ').at(-1)).join(' et ') : side(i)[0].name;
function startMatch(o) {
  if (!o.film) filmOff();
  if (!o.demo && cfg.sky === 5) dice = Math.random() * 5 | 0; tv = null; hideStats(); sweep = null; $('#wipe').hidden = true; hitAt = null; lastSlow = -9;
  setVenue(o.court.id, o.players.length > 2); setMen(o.players); if (!o.demo) life.clear(); life.kids.visible = !o.demo && !o.practice && !o.lesson && !o.drill && o.court.decor !== 'park'; rec = []; acc = 0; camSnap = true; tpts = []; markM.visible = ring.visible = false; aim = null;
  const k = { ...o, assist: !!cfg.assist, timing: !!cfg.timing, on: (e, d) => onEvent(e, d) }; duel = o.duel ? new Duel(o.duel, k, newPoint) : null; M = duel ? duel.M : new Match(k); M.demo = o.demo; $('#after').innerHTML = ''; if (!o.demo) board();
}
const human = () => M && !M.demo;
function play(practice = false, o = {}) {
  if (room && !o.duel && !o.dare) leaveRoom(); dare = o.dare || null; inCar = !!o.car; drill = o.drill || null; lesson = o.lesson || null; const intro = o.intro && cfg.intro; if (!drill) hideTarget(); if (!lesson) document.body.dataset.hint = '';
  let op = who(cfg.op); if (cfg.op === cfg.me) op = who(turn(cfg.op, 1)); screen(''); mode = 'play'; $('#hud').hidden = false;
  const dbl = cfg.dbl && !practice && !o.players && !o.lesson && !o.drill; if (dbl) { four(); op = who(cfg.op); }
  startMatch({ players: dbl ? [who(cfg.me), op, who(cfg.pa), who(cfg.o2)] : [who(cfg.me), op], human: [true, false, false, false], level: LEVELS[cfg.lvl], court: COURTS[cfg.court], format: FORMATS[Object.keys(FORMATS)[cfg.fmt]], practice, ...o });
  mentor = new Coach(); hideTip();
  if (dare) { if (drill) newTarget(); } else if (drill) { newTarget(); say(drill.D.name, drill.D.desc, 2800); } else if (practice && !lesson) say('Entraînement', 'La machine envoie une balle dès que la précédente est finie');
  if (intro) startIntro();
}
let msgT = 0; function say(t, s = '', ms = 1500) { const m = $('#msg'); m.innerHTML = ''; m.append(t); if (s) { const e = document.createElement('small'); e.textContent = s; m.append(e); } m.classList.add('on'); clearTimeout(msgT); msgT = setTimeout(() => m.classList.remove('on'), ms); }
let cheer = 0, inCar = false, drill = null, lesson = null, dare = null; // dare: the challenge played with a friend, see dares.js
// ---- the umpire: Android reads the calls aloud, or the browser when testing
let umpT = 0; const speak = (t, add = false) => { if (nat?.speak) nat.speak(t, VOL[cfg.fx] / .9, add); else if (window.speechSynthesis) { if (!add) speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(t); u.lang = 'fr-FR'; u.volume = VOL[cfg.fx]; speechSynthesis.speak(u); } };
function call(t, wait = 0) { if (!cfg.voice || !cfg.fx || !t || !human() || M.o.practice || drill || lesson || dare) return; (window.__calls ||= []).push(t); clearTimeout(umpT); umpT = setTimeout(() => { if (mode === 'play' || mode === 'results' || mode === 'cup') speak(t); }, wait); }
const WORD = { 0: 'zéro', 15: 'quinze', 30: 'trente', 40: 'quarante' }, spoken = i => side(i).map(d => d.name.split(' ').at(-1)).join(' et ');
function callText(d) {
  if (d.kind === 'fault') return 'Faute !'; if (d.kind === 'let') return 'Filet, service à remettre.'; const s = M.score, w = spoken(d.w), pre = d.why === 'Faute' ? 'Faute ! ' : d.why === 'Double faute' ? 'Double faute. ' : '';
  if (d.res === 'match') return `${pre}Jeu, set et match, ${w} !`; if (d.res === 'set') return `${pre}Jeu et set, ${w}.`;
  if (d.res === 'game') { const [a, b] = s.games; return `${pre}Jeu, ${w}. ${a === b ? `${a} jeu${a > 1 ? 'x' : ''} partout` : `${spoken(a > b ? 0 : 1)} ${M.pair ? 'mènent' : 'mène'} ${Math.max(a, b)} jeu${Math.max(a, b) > 1 ? 'x' : ''} à ${Math.min(a, b) || 'zéro'}`}.`; }
  const a = s.server, x = s.label(a), y = s.label(1 - a); if (s.tb) { const [p, q] = s.pts; return pre + (p === q ? `${p} partout.` : `${Math.max(p, q)} à ${Math.min(p, q) || 'zéro'}, ${spoken(p > q ? 0 : 1)}.`); }
  return pre + (x === '40' && y === '40' ? 'Égalité.' : x === 'AV' ? `Avantage, ${spoken(a)}.` : y === 'AV' ? `Avantage, ${spoken(1 - a)}.` : x === y ? `${WORD[x]} partout.` : `${WORD[x]}, ${WORD[y]}.`);
}
function onEvent(e, d) {
  const H = human(); if (!M && e !== 'ready') return;
  if (mode === 'menu' && !H && e !== 'end') { if (e === 'hit') tpts = []; return; }
  if (e === 'hit') {
    snd.hit(d.power, d.type, M?.ball.x || 0, !!(d.who & 1)); tpts = []; hitAt = { t: M.t, who: d.who }; if (dare) dareHit(d);
    if (d.who === 0) { if (lesson) lesson.type = d.type; buzz(14 + d.power * 22 | 0); if (d.power > .85) shake = .05; }
    const land = M.path.find(s => s.b === 1); if (land && cfg.mark && d.who & 1) { ring.visible = true; ring.material.color.set(M.taker === 2 ? '#6ec6ff' : '#dcea4a'); ring.position.set(land.x, .012, land.z); } else ring.visible = false;
    if (d.kind === 'serve') { $('#speed').innerHTML = `${Math.round(d.speed)} <small>km/h</small>`; $('#speed').classList.add('on'); setTimeout(() => $('#speed').classList.remove('on'), 2200); }
  } else if (e === 'bounce') { life.bounce(d.x, d.z, d.speed, M.ball.vx, M.ball.vz, true); snd.bounce(d.speed, M.o.court.surf, d.x, d.z < 0); if (M.phase === 'rally') ring.visible = false; if (M.o.court.surf === 'clay' && M.bounces === 1) { markM.visible = true; markM.position.set(d.x, .006, d.z); markM.scale.set(.05, .09, 1); } }
  else if (e === 'net' || e === 'cord') { snd.net(); const b = M.ball; hitNet(b.x, b.y, e === 'net' ? -Math.sign(b.z || 1) * .15 : Math.sign(b.vz) * .06); }
  else if (e === 'ready') { if (H || mode === 'play') { if (rec.length > 3600) rec = []; board(); if (d.second) { say('Second service', '', 900); call('Deuxième service.', 250); } else if (M?.pair && !film) { if (!d.second && [0, 1].every(i => M.score.label(i) === '0')) turnToServe(); } else if (M?.count < 1 && d.server === 0 && !lesson && !film && !dare) say('À vous de servir', inp.touch && !inp.pad ? 'Maintenez un coup, relâchez dans le repère' : 'Maintenez un coup, frappez dans le repère', 2600); } }
  else if (e === 'end') endPoint(d);
}
const turnToServe = () => { const i = M.server, me = i === 0; say(me ? 'À vous de servir' : `${M.p[i].d.name.split(' ')[0]} sert`, me && M.count < 1 ? inp.touch && !inp.pad ? 'Maintenez un coup, relâchez dans le repère' : 'Maintenez un coup, frappez dans le repère' : i === 2 ? 'Votre partenaire. Couvrez le filet' : '', me ? 2200 : 1500); };
function endPoint(d) {
  pauseAfter = d.kind === 'point' ? 3.1 : 1.5; ring.visible = false; if (!human()) return; if (lesson) return lessonBall(d); if (dare) return dare.g === 1 ? longBall(d) : dareBall(); if (drill) return drillBall(); call(callText(d), d.kind === 'point' ? (d.why === 'Faute' || d.why === 'Double faute' ? 150 : 1100) : 100);
  const me = d.w === 0, A = $('#after'); A.innerHTML = '';
  if (d.kind === 'fault') { say('Faute', '', 1100); } else if (d.kind === 'let') say('Let', 'Service à remettre', 1100);
  else {
    const big = d.why === 'Ace !' || d.why === 'Point gagnant'; let sub = M.o.practice ? '' : callScore(d.res);
    if (M.o.practice) { say(me ? 'Bien joué' : d.why === 'Point gagnant' ? 'Balle passée' : d.why, '', 1000); pauseAfter = 1.3; }
    else say(d.why === 'Point gagnant' ? (me ? 'Point gagnant' : 'Point ' + team(1)) : d.why, sub, 2300);
    if (!M.o.practice) { const k = clamp((big ? .55 : .25) + d.rally / 22 + (d.res !== 'point' ? .35 : 0), .2, 1); cheer = k; snd.applause(k); if (d.close && !me) snd.ooh(); if (d.res === 'match' || d.res === 'set') buzz(120); }
    A.insertAdjacentHTML('beforeend', '<button data-act="replay">Replay</button>'); plan(d); advise(d);
  }
  if (d.close) A.insertAdjacentHTML('beforeend', '<button data-act="close">Close Call</button>');
  if (d.kind !== 'let') A.insertAdjacentHTML('beforeend', '<button data-act="skip">Continuer</button>'); if (duel && d.kind === 'point') A.insertAdjacentHTML('beforeend', emoBar());
  if (d.kind !== 'let' && d.close && !film && cfg.autoCC && Math.abs(M.mark.m) < .07 && !M.o.practice) setTimeout(() => { if (mode === 'play' && M?.phase === 'over') openClose(); }, 900);
  board();
}
function callScore(res) {
  const s = M.score; if (res === 'match') return 'Jeu, set et match'; if (res === 'set') return 'Jeu et set'; if (res === 'game') return `Jeu ${team(M.end.w)}`;
  const a = s.server, x = s.label(a), y = s.label(1 - a); if (s.tb) return `${s.pts[a]} – ${s.pts[1 - a]}`; if (x === '40' && y === '40') return 'Égalité'; if (x === 'AV' || y === 'AV') return `Avantage ${team(x === 'AV' ? a : 1 - a)}`; return x === y ? `${x} A` : `${x} – ${y}`;
}
// The giant screens repeat the score.
function showScore(note) { const s = M.score; venue?.score?.([0, 1].map(i => ({ n: team(i), c: M.p[i].d.look?.top || M.p[i].d.top, on: s.server === i && s.winner < 0, s: [...s.history.map(h => h.tb && s.f.games === 0 ? h.tb[i] : h.g[i]), ...(s.winner < 0 ? [...(s.f.games ? [s.games[i]] : []), s.label(i)] : [])] })), note); }
function board() {
  const B = $('#board'); if (!M || M.demo) return; if (lesson) { B.innerHTML = coach(); return; } if (dare) { B.innerHTML = dareBoard(); return; } if (drill) { const { D, i, pts } = drill; B.innerHTML = `<table><tr><td class="n">${D.name}</td>${D.n ? `<td>${Math.min(i + 1, D.n)} / ${D.n}</td>` : ''}<td class="p">${pts}</td></tr></table><div class="goal">${starRow(starsFor(D, pts))}</div>`; return; } if (M.o.practice) { B.innerHTML = `<table><tr><td class="n">Entraînement</td><td>${M.count} balles</td></tr></table>`; return; }
  const s = M.score, over = s.winner >= 0, r = i => `<tr><td class="n"><i class="${s.server === i && !over ? 's' : ''}"></i>${flags(i)}${M.pair ? `<span class="duo">${M.p.filter(p => (p.i & 1) === i).map(p => `<b class="${M.server === p.i && !over ? 'sv' : ''}">${tag(p.d)}</b>`).join('')}</span>` : tag(M.p[i].d)}</td>${s.history.map(h => `<td class="${h.g[i] > h.g[1 - i] ? 'w' : 'o'}">${h.tb && s.f.games === 0 ? h.tb[i] : h.g[i]}</td>`).join('')}${over ? '' : `${s.f.games ? `<td class="w">${s.games[i]}</td>` : ''}<td class="p">${s.label(i)}</td>`}</tr>`;
  const b = over ? null : s.big(); B.innerHTML = `<table>${r(0)}${r(1)}</table>${b ? `<div class="big">${b.kind}</div>` : ''}`; showScore(b?.kind);
}
function newPoint() { hideStats(); tv = null; life.kids.reset(); $('#after').innerHTML = ''; $('#msg').classList.remove('on'); markM.visible = false; rec = []; board(); }
function nextPoint() {
  if (dare?.done) return dare.g === 1 ? longEnd() : dareEnd();
  if (duel && M.score.winner < 0) { if (!duel.waiting) { duel.setReady(); $('#after').innerHTML = emoBar(); } return; } // the point starts when both are ready
  if (lesson) { if (lesson.done) return nextLesson(); $('#msg').classList.remove('on'); rec = []; markM.visible = false; if (M.score.winner >= 0) return startLesson(lesson.i, lesson.k); M.next(); return lessonTarget(); }
  if (drill) { if (drill.done) return drillEnd(); $('#msg').classList.remove('on'); if (!drill.D.n) M.level = pace(LEVELS[1], drill.pts); rec = []; markM.visible = false; M.next(); newTarget(); return board(); }
  hideStats(); if (duel) hideTip(); tv = null; life.kids.reset(); $('#after').innerHTML = ''; $('#msg').classList.remove('on'); markM.visible = false;
  if (M.score.winner >= 0) { return film ? filmScene() : results(); }
  rec = []; M.next(); board();
}

// ================================================================= replay & close call
function lerpSnap(t) {
  const n = rec.length - 1; if (n < 1) return rec[0]; let i = clamp(Math.floor((t - rec[0].t) * 60), 0, n - 1); while (i > 0 && rec[i].t > t) i--; while (i < n - 1 && rec[i + 1].t < t) i++;
  const a = rec[i], b = rec[i + 1], k = clamp((t - a.t) / (b.t - a.t || 1), 0, 1), far = Math.hypot(a.b[0] - b.b[0], a.b[2] - b.b[2]) > 3;
  return { t, w: b.w, b: far ? a.b : a.b.map((v, j) => mix(v, b.b[j], k)), p: a.p.map((p, j) => { const q = b.p[j], o = { ...p }; if (p.due != null && q.due != null) o.due = mix(p.due, q.due, k); for (const f of ['x', 'z', 'vx', 'vz', 'ph', 'prep', 'split']) o[f] = mix(p[f], q[f], k); if (p.toss >= 0 && q.toss >= 0) o.toss = mix(p.toss, q.toss, k); if (p.s && q.s && p.s.k === q.s.k) o.s = { ...q.s, u: mix(p.s.u, q.s.u, k) }; return o; }) };
}
function openReplay(slow) {
  if (!human() || M.phase !== 'over' || rec.length < 20) return; if (tv) tv.slow = false; mode = 'replay'; const t1 = rec.at(-1).t; let t0 = rec[0].t; const hitT = rec.findIndex(s => s.p.some(p => p.toss >= 0)); if (hitT > 0) t0 = rec[hitT].t; if (slow) t0 = Math.max(t0, t1 - 4);
  rp = { t: t0, t0, t1, on: true, sp: slow ? 2 : 0, cam: slow ? 0 : 5 + cfg.cam, snap: true }; fr = null; rpan = false; fing.clear(); $('#hud').hidden = true; const E = $('#replay'); E.hidden = false;
  E.innerHTML = `<div class="tag"></div><p class="how">Glissez pour tourner, pincez pour zoomer</p><div class="rcam" hidden></div><div class="bar"><button data-rp="prev" aria-label="Image précédente">‹</button><button data-rp="play"></button><button data-rp="next" aria-label="Image suivante">›</button><button data-rp="slow" aria-label="Vitesse"></button><input type="range" min="0" max="1000" value="0" aria-label="Position"><button data-rp="cam">Caméra</button><button data-rp="quit">Fermer</button></div>`;
  E.querySelector('input').oninput = e => { rp.t = mix(rp.t0, rp.t1, e.target.value / 1000); rp.on = false; rp.snap = true; rpUI(); }; rpUI();
}
const FREE = RCAMS.length + CAMS.length, RSP = [[1, '×1'], [.5, '×½'], [.25, '×¼'], [.125, '×⅛']]; let rpan = false;
const rpCams = () => [...RCAMS, ...CAMS, { n: 'Libre' }];
function rpUI() { const E = $('#replay'); if (!rp || ccView || rp.auto) return; E.querySelector('.tag').textContent = 'Replay · ' + rpCams()[rp.cam].n; E.querySelector('[data-rp=play]').textContent = rp.on ? 'Pause' : 'Lecture'; E.querySelector('[data-rp=slow]').textContent = RSP[rp.sp][1]; E.querySelector('[data-rp=slow]').style.background = rp.sp ? 'var(--clay)' : ''; E.querySelector('.how').hidden = rpan;
  const C = E.querySelector('.rcam'), chip = (a, n, on) => `<button data-rp="${a}" aria-pressed="${on}">${n}</button>`; C.hidden = !rpan; if (rpan) C.innerHTML = `<div><b>Vue</b>${chip('c' + FREE, 'Libre', rp.cam === FREE)}${RCAMS.map((c, i) => chip('c' + i, c.n, rp.cam === i)).join('')}</div><div><b>Court</b>${CAMS.map((c, i) => chip('c' + (i + 5), c.n, rp.cam === i + 5)).join('')}</div>${rp.cam === FREE ? `<div><b>Cible</b>${cm.FOCUS.map((n, i) => chip('f' + i, n, fr.foc === i)).join('')}</div>` : ''}`; C.querySelectorAll('[aria-pressed=true]').forEach(b => b.scrollIntoView({ block: 'nearest', inline: 'nearest' })); }
// The free camera starts from the view on screen.
const goFree = () => { if (rp.cam === FREE && fr) return; const s = lerpSnap(rp.t); fr = cm.free(cp, ct, cam.fov, { 1: 1, 3: 2, 4: 3 }[rp.cam] || 0, s); rp.cam = FREE; rpUI(); };
const rpCam = i => { if (i === FREE) return goFree(); rp.cam = i; camSnap = true; };
const turnCam = (lo, n, d) => { const i = rp.cam - lo; rpCam(i < 0 || i >= n ? (d > 0 ? lo : lo + n - 1) : lo + (i + d + n) % n); };
function rpDo(a) { if (!rp) return; if (a === 'quit') return closeReplay(); if (rp.auto) return endAuto(); if (ccView) return; if (a === 'play') { if (rp.t >= rp.t1 - .02) { rp.t = rp.t0; rp.snap = true; } rp.on = !rp.on; } if (a === 'slow') rp.sp = (rp.sp + 1) % RSP.length; if (a === 'slowmo') rp.sp = rp.sp ? 0 : 2; if (a === 'prev' || a === 'next') { rp.on = false; rp.t = clamp(rp.t + (a === 'next' ? 1 : -1) / 60, rp.t0, rp.t1); }
  if (a === 'cam') rpan = !rpan; if (/^c\d/.test(a)) rpCam(+a.slice(1)); if (/^f\d/.test(a)) cm.aimAt(fr, +a[1], lerpSnap(rp.t)); if (a === 'rup' || a === 'rdown') turnCam(0, RCAMS.length, a === 'rup' ? -1 : 1); if (a === 'cleft' || a === 'cright') turnCam(5, CAMS.length, a === 'cleft' ? -1 : 1); rpUI(); }
function closeReplay() { if (film && rp?.auto) film.seen = true; mode = 'play'; rp = ccView = fr = null; $('#replay').hidden = true; $('#hud').hidden = false; camSnap = true; tpts = []; markM.visible = false; pauseAfter = Math.max(pauseAfter, 0) > 0 ? .5 : .1; M.phaseT = 0; }
function openClose() {
  if (!human() || M.phase !== 'over' || !M.end.close) return; const k = M.mark; mode = 'replay'; ccView = k; rp = { t: k.frame - .55, t0: k.frame - .55, t1: k.frame + .22, on: true, hold: 0, snap: true }; tpts = []; camSnap = true;
  markM.visible = true; markM.scale.set(.031, .036, 1); markM.position.set(k.x, .006, k.z); $('#hud').hidden = true; $('#replay').hidden = false; $('#replay').innerHTML = '<div class="tag">Close Call</div>';
}
$('#replay').onpointerdown = () => { if (rp?.auto) endAuto(); else if (ccView && rp.shown) closeReplay(); };
// ---- as on television: the finest points come back in slow motion, and the figures of the match between two games
// ---- advice, between two points
let tipT = 0, mentor = new Coach();
const hideTip = () => { clearTimeout(tipT); $('#tip').classList.remove('on'); };
function advise(d) {
  if (film || !cfg.tips || M.o.practice || M.score.winner >= 0) return; const t = mentor.note(d, !tv && !(d.close && cfg.autoCC)); if (!t) return;
  $('#tip').innerHTML = `${icon('aide')}<p>${t}</p>`; $('#tip').classList.add('on'); clearTimeout(tipT); tipT = setTimeout(hideTip, 5200); if (!duel) pauseAfter = Math.max(pauseAfter, 4.6);
}
let tv = null, hitAt = null, lastSlow = -9, sweep = null; const hideStats = () => { $('#stats').hidden = true; };
/** A band sweeps the screen; fn is called while it covers everything. */
const wipe = fn => { sweep = { t: 0, fn }; $('#wipe').hidden = false; };
function tickWipe(dt) { if (!sweep) return; sweep.t += dt; $('#wipe').style.transform = `translateX(${mix(-165, 165, clamp(sweep.t / .62, 0, 1))}%)`; if (sweep.fn && sweep.t > .3) { const f = sweep.fn; sweep.fn = null; f(); } if (sweep && sweep.t > .62) { sweep = null; $('#wipe').hidden = true; } }
function plan(d) {
  if (film) { tv = film.scene.slow && hitAt ? { t: 0, slow: true, stats: false } : null; if (tv) pauseAfter = 4; return; }
  tv = null; if (!cfg.tv || M.o.practice || M.score.winner >= 0) return; const ace = d.why === 'Ace !', big = ace || d.why === 'Point gagnant', cc = d.close && cfg.autoCC && Math.abs(M.mark.m) < .07;
  const fine = big && (ace || d.rally >= 5 || d.res !== 'point') || d.rally >= 12, slow = fine && !duel && !cc && hitAt && M.count - lastSlow > 2, stats = d.res === 'game' || d.res === 'set'; if (!slow && !stats) return;
  if (slow) lastSlow = M.count; tv = { t: 0, slow, stats }; pauseAfter = slow ? 4 : cc ? 3.1 : 5.2;
}
function tickTV(dt) {
  if (!tv || M.phase !== 'over') return; tv.t += dt; if (tv.slow) { if (tv.t > 1.25) { tv.slow = false; wipe(autoReplay); } } else if (tv.stats && tv.t > 1.7 && !sweep) { tv.stats = false; pauseAfter = Math.max(pauseAfter, 3.6); showStats(); }
}
function autoReplay() {
  if (mode !== 'play' || M.phase !== 'over' || !hitAt || rec.length < 60) return; mode = 'replay'; fr = null; fing.clear(); tpts = []; camSnap = true; const h = hitAt.t, t0 = Math.max(rec[0].t, h - .75); rp = { auto: true, t: t0, t0, t1: Math.min(rec.at(-1).t, h + 1.15), h, who: hitAt.who, on: true, sp: 0, snap: true, cut: false, hold: 0 };
  $('#hud').hidden = true; $('#msg').classList.remove('on'); $('#replay').hidden = false; $('#replay').innerHTML = '<div class="tag">Ralenti</div><p class="how">Touchez pour passer</p>';
}
function endAuto() { if (!rp?.auto || rp.out) return; rp.out = true; wipe(() => { if (rp?.auto) closeReplay(); }); }
function tickAuto(dt) {
  if (rp.t < rp.t1) rp.t = Math.min(rp.t1, rp.t + dt * (Math.abs(rp.t - rp.h) < .2 ? .2 : .6)); else endAuto(); if (!rp) return;
  if (!rp.cut && rp.t > rp.h + .26) { rp.cut = true; camSnap = true; } const s = lerpSnap(rp.t); drawSnap(s, rp.snap ? 1 : dt * .4); rp.snap = false; aimCam(rp.cut ? 10 : 13 + (rp.who & 1), s, dt, camSnap); camSnap = false;
}
function showStats() {
  const a = M.stats, s = M.score, pc = x => x.serves ? Math.round(100 * x.first / x.serves) : 0, R = [['Points gagnés', x => x.points], ['Coups gagnants', x => x.winners + x.aces], ['Fautes directes', x => x.errors + x.df], ['Premiers services', pc, ' %']];
  $('#stats').innerHTML = `<header><b></b><span>${s.history.length && !s.games[0] && !s.games[1] ? s.history.at(-1).g.join(' – ') : s.games.join(' – ')}</span><b></b></header>${R.map(([n, f, u = '']) => { const [x, y] = a.map(f), t = x + y || 1; return `<div><b>${x}${u}</b><p>${n}<i style="--a:${x / t * 100}%;--b:${y / t * 100}%"></i></p><b>${y}${u}</b></div>`; }).join('')}`; $('#stats').querySelectorAll('header b').forEach((e, i) => { e.textContent = team(i); }); $('#stats').hidden = false; $('#msg').classList.remove('on');
}
function tickReplay(dt) {
  if (rp.auto) return tickAuto(dt);
  if (ccView) {
    const k = ccView, near = rp.t > k.frame - .16; if (rp.t < rp.t1) rp.t += dt * (near ? .12 : .5); else { rp.hold += dt; if (rp.hold > 2.2) return closeReplay(); }
    if (rp.t > k.frame + .03 && !rp.shown) { rp.shown = true; const mm = Math.max(1, Math.round(Math.abs(k.m) * 1000)); $('#replay').insertAdjacentHTML('beforeend', `<div class="verdict ${k.ok ? 'in' : 'out'}">${k.ok ? 'BONNE' : 'FAUTE'}<small>${k.ok ? 'Touche la ligne de' : 'Dehors de'} ${mm} mm</small></div>`); k.ok ? snd.applause(.6) : snd.ooh(); }
    const s = lerpSnap(Math.min(rp.t, rp.t1)); drawSnap(s, rp.snap ? 1 : dt); rp.snap = false; markM.visible = rp.t > k.frame;
    const z = clamp((rp.t - k.frame + .4) / .4, 0, 1), h = mix(3.2, .62, z * z * (3 - 2 * z)), sg = Math.sign(k.z) || 1; cam.position.set(k.x + h * .25, h, k.z + sg * h * .75); cam.lookAt(k.x, 0, k.z); cam.fov = 46; cam.near = .05; cam.updateProjectionMatrix(); cp.copy(cam.position); ct.set(k.x, 0, k.z); return;
  }
  if (rp.on) { rp.t += dt * RSP[rp.sp][0]; if (rp.t >= rp.t1) { rp.t = rp.t1; rp.on = false; rpUI(); } } if (inp.rt > .1 || inp.lt > .1) { rp.on = false; rp.t = clamp(rp.t + (inp.rt - inp.lt) * dt * 2, rp.t0, rp.t1); }
  if (inp.pad) { // left stick turned in circles: forward or back; right stick: the free camera; Y and X: closer, further
    const m = Math.hypot(inp.x, inp.y), a = Math.atan2(inp.x, inp.y); if (m > .6) { if (rp.wind !== undefined) { const d = Math.atan2(Math.sin(a - rp.wind), Math.cos(a - rp.wind)); if (Math.abs(d) > .02) { rp.on = false; rp.t = clamp(rp.t + d * .16, rp.t0, rp.t1); rpUI(); } } rp.wind = a; } else rp.wind = undefined;
    if (inp.ax || inp.ay || padZoom) { goFree(); cm.turn(fr, inp.ax * dt * 2.2, inp.ay * dt * 1.5); if (padZoom) cm.dolly(fr, Math.exp(-padZoom * dt * 1.3)); }
  }
  const i = $('#replay input'); if (document.activeElement !== i || rp.on) i.value = (rp.t - rp.t0) / (rp.t1 - rp.t0) * 1000; const s = lerpSnap(rp.t); drawSnap(s, rp.snap ? 1 : dt); rp.snap = false; aimCam(rp.cam === FREE ? 15 : rp.cam < 5 ? 10 + rp.cam : rp.cam - 5, s, dt, camSnap); camSnap = false;
}

// ================================================================= menus
let hudWas = false, scr = '', back = null, tab = '', helpTab = '', dropAsk = false;
const focusKey = b => b && ['go', 'set', 'inc', 'dec', 'help', 'inv', 'duels', 'drill', 'sk', 'opt', 'cat', 'q', 'demo'].filter(k => b.dataset[k]).map(k => `[data-${k}="${b.dataset[k]}"]`)[0];
function screen(html, onBack = null, cls = '') {
  const e = $('#screen'), same = html && scr === (cls || 'x'), y = e.querySelector('.pane,.full')?.scrollTop, was = same && focusKey($('#screen .nav')); scr = html ? cls || 'x' : ''; const H = $('#hud'), pv = scr === 'padset'; if (pv && !H.classList.contains('prev')) { hudWas = H.hidden; H.hidden = false; } if (!pv && H.classList.contains('prev')) H.hidden = mode === 'menu' || hudWas; H.classList.toggle('prev', pv); camOn = scr === 'cam'; back = onBack; e.innerHTML = html; e.classList.toggle('in', !same);
  if (same && y) e.querySelector('.pane,.full').scrollTop = y; // changing a setting keeps the place
  if (html && (was || inp.pad)) (was && $('#screen ' + was) || $('#screen .go') || $('#screen button'))?.classList.add('nav');
}
// Every menu keeps the bar of tabs at hand; Back always leads home.
const tabbed = (k, pane, right = '', cls = '') => { if (k !== 'duo') nready = false; lookOn = false; tab = k; if (tabOf(k) === 'play' && cfg.pk !== k) { cfg.pk = k; save(); } mode = 'menu'; $('#hud').hidden = true; $('#replay').hidden = true; screen(`${rail(k)}<div class="pane ${cls}">${pane}</div>${right}`, k === 'home' ? () => nat?.quit?.() : home, k); };
let lookOn = false;
const rivals = () => { if (!NUMS.includes(cfg.op)) cfg.op = 0; if (cfg.op === cfg.me) cfg.op = turn(cfg.op, 1); };
// Four different players: the one just changed gives way to me and to my friend, the others give way to it
const four = (k = '', d = 1) => { const far = tab === 'duo', got = new Set([cfg.me, far ? foe?.p : -1]), ks = far ? ['op', 'o2'] : ['pa', 'op', 'o2']; for (const x of [...ks.filter(x => x === k), ...ks.filter(x => x !== k)]) { if (!NUMS.includes(cfg[x])) cfg[x] = 0; while (got.has(cfg[x])) cfg[x] = turn(cfg[x], x === k ? d : 1); got.add(cfg[x]); } };
const plural = (n, w) => `${n} ${w}${n > 1 ? 's' : ''}`;
// ---- a newer version? Only the installed game asks, at most every three hours, and says nothing when offline.
const esc = t => String(t).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
let upd = null, updAt = -1e9, updS = '';
async function askVersion(force) {
  if (!nat?.update || !force && performance.now() - updAt < 108e5) return; updAt = performance.now(); updS = 'ask';
  try { const r = await fetch(REL, { cache: 'no-store' }); if (!r.ok) throw 0; upd = newer(await r.json()); updS = 'ok'; } catch { updS = 'off'; updAt = performance.now() - 105e5; } // offline: again in five minutes
  if (scr === 'upd') updScreen(); else if (upd && scr === 'home' && mode === 'menu' && !guide.on) home();
}
function updScreen() {
  tabbed('home', upd ? `<h2>Version ${esc(upd.v)}</h2><ul class="news">${upd.news.map(n => `<li>${esc(n)}</li>`).join('')}</ul><p class="how">Ouvrez ensuite le fichier téléchargé, puis touchez « Mettre à jour ». Ne désinstallez pas le jeu : vos réglages et votre carrière sont conservés.</p><div class="btns"><button class="go" data-go="get">Télécharger</button><button class="sec" data-go="home">Plus tard</button></div>`
    : `<h2>Mise à jour</h2><p class="big">${{ ask: 'Recherche d’une nouvelle version…', off: 'Impossible de vérifier : pas de connexion.' }[updS] || 'Vous avez la dernière version.'}</p><p class="how">Version installée : ${VERSION}</p><div class="btns"><button class="go" data-go="home">Accueil</button></div>`, stage('me', cfg.me), 'open');
  scr = 'upd'; back = home;
}
function home() {
  askVersion();
  tour = null; menuCam = 21; rivals(); showcase(); const c2 = cups[''], t = !cfg.tdbl && loadTour() || cup2.live(c2) && c2 || loadTour(), C = loadCar(), R = recOf(), n = R.w + R.l, fresh = !n && !cfg.learnt;
  tabbed('home', `<h1 class="brand">Ligne de F<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19"/><path d="M7.500 6.500c7 8 7 19 0 27M32.500 6.500c-7 8-7 19 0 27"/></svg><span class="o">o</span>nd</h1><p class="lead">${n ? `Bon retour ! ${plural(R.w, 'victoire')} en ${plural(n, 'match')}.` : fresh ? 'Bienvenue ! Cinq leçons pour débuter.' : 'Bienvenue sur le court !'}</p>
    <div class="hero">${fresh ? `<button class="go" data-go="learn">${icon('train')}<span>Apprendre<small>cinq leçons sur le court</small></span></button><button class="edit" data-go="now">${icon('play')}<span>Jouer</span></button></div>` : `<button class="go" data-go="now">${icon('play')}<span>Jouer<small>${cfg.dbl ? `double avec ${who(cfg.pa).name}` : `contre ${who(cfg.op).name}`}</small></span></button><button class="edit" data-go="quick">${icon('edit')}<span>Modifier</span></button></div>`}
    <div class="tiles"><button ${friends.length && !room ? 'data-inv="0"' : 'data-go="duo"'}>${icon('duo')}<span>${room?.linked ? `Avec ${foeName()}` : friends.length ? `Contre ${friends[0].n}` : 'Contre un ami'}<small>${room?.linked ? 'Connecté' : friends.length ? 'Inviter' : 'À distance'}</small></span></button>${t ? `<button data-go="tres">${icon('tour')}<span>Tournoi<small>Reprendre : ${ROUNDS[t.r].toLowerCase()}</small></span></button>` : `<button data-go="car">${icon('car')}<span>Carrière<small>${C ? `${nth(car.rankOf(C))} mondial` : 'Devenez n°\u00a01'}</small></span></button>`}<button data-go="train">${icon('train')}<span>Entraînement<small>${allStars() ? `${allStars()} étoiles sur ${DRILLS.length * 3}` : 'Six défis'}</small></span></button></div>
    <div class="foot"><button data-go="film">${icon('play')}Voir la démo</button>${upd ? `<button class="new" data-go="upd">Nouvelle version ${upd.v}</button>` : `<button class="ver" data-go="upd" aria-label="Version ${VERSION}, chercher une mise à jour">Version ${VERSION}</button>`}</div>`, stage('me', cfg.me, `<button class="mini" data-go="look">${icon('edit')}${cfg.me === ME ? 'Modifier' : 'Créer mon joueur'}</button>`, 'Touchez le joueur pour un coup, glissez pour en changer'), 'open');
}
let setupKind = 'quick'; const kindOf = () => seg('tdbl', 'Tournoi', ['Simple', 'Double'], cfg.tdbl);
function setup(kind = setupKind) {
  if (kind !== setupKind || tab !== kind) menuCam = 21; setupKind = kind; if (kind === 'quick') { rivals(); if (cfg.dbl) four(); } if (kind === 'tour' && cfg.tdbl && (cfg.pa === cfg.me || !NUMS.includes(cfg.pa))) cfg.pa = turn(NUMS.includes(cfg.pa) ? cfg.pa : 0, 1, NUMS, cfg.me); showcase(); const lv = LEVELS.map(l => l.name), go = (t, sub) => `<div class="btns"><button class="go" data-go="start">${icon('play')}<span>${t}</span></button><p>${sub}</p></div>`, fm = seg('fmt', 'Format', ['Tie-break', '4 jeux', '1 set', '2 sets'], cfg.fmt), me = pickPlayer('me', 'Vous', cfg.me), k = menuCam === 22 ? 'op' : 'me', c = COURTS[cfg.court];
  const body = kind === 'quick' ? `${hub(PLAYS, kind)}${seg('dbl', 'Jeu', ['Simple', 'Double'], cfg.dbl)}${me}${cfg.dbl ? pickPlayer('pa', 'Partenaire', cfg.pa, cfg.me) + pickPlayer('op', 'Adversaire 1', cfg.op, cfg.me) + pickPlayer('o2', 'Adversaire 2', cfg.o2, cfg.me) : pickPlayer('op', 'Adversaire', cfg.op, cfg.me)}${pickCourt(cfg.court)}${c.decor === 'hall' ? '' : seg('sky', 'Moment', SKY, cfg.sky)}${fm}${seg('lvl', 'Niveau', lv, cfg.lvl)}${go('Jouer', cfg.sky && c.decor !== 'hall' ? c.desc.split(',')[0] : c.desc)}`
    : kind === 'train' ? `${hub(PLAYS, kind)}<div class="drills">${DRILLS.map(D => `<button data-drill="${D.id}"><b>${D.name}</b>${starRow(starsFor(D, bests()[D.id] || 0))}<small>${D.desc}</small></button>`).join('')}</div>${me}${pickCourt(cfg.court)}${seg('lvl', 'Cadence', lv, cfg.lvl)}${go('Balles à volonté', '').replace('<p></p>', `<button class="sec" data-go="learn">Cinq leçons pour débuter</button>`)}`
    : `${hub(PLAYS, kind)}${kindOf()}${me}${cfg.tdbl ? pickPlayer('pa', 'Partenaire', cfg.pa, cfg.me) : ''}<p class="lead">Trois matchs : ${TC.map(i => COURTS[i].short).join(', puis ')}.</p>${fm}${seg('lvl', 'Niveau', lv, cfg.lvl)}${go('Tirage au sort', 'Sauvegardé entre deux matchs')}`;
  tabbed(kind, body, stage(k, cfg[k], bars(who(cfg[k]))));
}
// The players waiting on the chosen court, behind the menus.
function showcase(op = who(cfg.op), court = cfg.court) {
  const k = [cfg.me, op.name, court, JSON.stringify(who(cfg.me).kit || 0).replaceAll(',', ';')].join(); if (M?.show && k === showKey) return; const cut = !M?.show || showKey.split(',')[2] !== String(court); showKey = k; demoS = null;
  startMatch({ demo: true, players: [who(cfg.me), op], human: [true, true], level: LEVELS[0], court: COURTS[court], format: FORMATS.set }); M.show = true; Object.assign(M.p[0], { x: 0, z: 13 }); Object.assign(M.p[1], { x: 0, z: -13 }); M.ball.y = -1; mode = 'menu'; camSnap = cut;
}
// A stroke on demand, with its ball: [kind, type, contact x, y, z] around the player.
const SHOW = [['fh', 'top', .8, 1, -.38], ['bh', 'slice', -.78, .95, -.38], ['serve', 'flat', .22, 2.72, -.4], ['fh', 'flat', .8, 1.05, -.38], ['bh', 'top', -.78, 1, -.38]]; let demoS = null, showN = 0, idleT = 0;
let cheerS = 0;
function showStroke(loud, pick = null) { if (!M?.show || menuCam === 24 || demoS && !pick) return; const [k, ty, x, y, z] = pick || SHOW[showN++ % SHOW.length]; demoS = { k, ty, x, y, z, loud, i: menuCam === 22 ? 1 : 0, u: k === 'serve' ? -1.25 : -.75 }; tpts = []; idleT = 0; }
function tickShow(s, dt) {
  const D = demoS; s.b = [Math.sin(time * .5) * .8, 1.45, menuCam === 22 ? -8 : 8]; for (const p of s.p) p.toss = -2; ballM.visible = trail.visible = false; if (cheerS > 0) { cheerS -= dt; s.p[0].mood = 1; return; }
  if (!D) { if ((idleT += dt) > 7 && tab === 'home') showStroke(false); return; }
  const was = D.u, q = s.p[D.i], g = D.i ? -1 : 1, sv = D.k === 'serve'; D.u += dt; const u = D.u; if (u > 1.1) { demoS = null; return; }
  if (was < 0 && u >= 0 && D.loud) { snd.hit(.7, D.ty, 0, false); buzz(20); cheer = .35; snd.applause(.25); }
  q.h = D.k === 'bh' ? -1 : 1; q.ty = D.ty; q.due = sv || u > 0 ? null : -u; q.prep = sv ? 0 : u < 0 ? clamp((u + .7) / .28, 0, 1) : 0; q.split = 9; q.toss = sv && u < 0 ? (u < -.98 ? -1 : u + .98) : -2; q.s = u > -.2 && u < .6 ? { k: D.k, u, x: D.x, y: D.y, z: D.z, ty: D.ty, v: false, pw: .7 } : null;
  const t = u + .98, L = u >= 0 ? [D.x - u * 3, D.y + u * (sv ? -1 : 3.4) - 4.9 * u * u, D.z - u * 26] : sv ? [mix(-.25, D.x, t / .98), 1.15 + 6.4 * t - 4.9 * t * t, mix(-.45, D.z, t / .98)] : [D.x + u * .6, Math.max(.05, D.y - u * 1.1 + 4.9 * u * u * (u < -.35 ? -.2 : -.45)), D.z + u * 11];
  if (!sv || t > 0) { s.b = [q.x + g * L[0], Math.max(.05, L[1]), q.z + g * L[2]]; ballM.visible = u < .55; trail.visible = u > 0 && u < .5; }
}
const STEP = { me: 1, op: 1, pa: 1, o2: 1, dbl: 2, court: 5, fmt: 4, lvl: 4, sky: 6 };
const OPT = { tips: ['Conseils en match', ['Non', 'Oui']], speed: ['Vitesse', ['Lente', 'Normale', 'Réelle']], timing: ['Frappe', ['Simple', 'Au timing'], ['Maintenez, le coup part au bon moment', 'Relâchez quand la balle arrive']], assist: ['Placement', ['Manuel', 'Assisté'], ['Vous courez vers la balle', 'Le joueur court si le stick est au repos']], mark: ['Repère de rebond', ['Non', 'Oui']], autoCC: ['Close Call auto', ['Non', 'Oui']], q: ['Graphismes', ['Fluide', 'Équilibré', 'Élevé']], cam: ['Caméra', ['Près', 'Dos', 'Ras', 'Épaule', 'Haut', 'TV']], fx: ['Effets', ['Coupés', 'Bas', 'Forts']], crowd: ['Public', ['Coupé', 'Bas', 'Fort']], vib: ['Vibrations', ['Non', 'Oui']], voice: ['Voix de l’arbitre', ['Non', 'Oui']], intro: ['Entrée des joueurs', ['Non', 'Oui']], sky: ['Moment', SKY, ['La lumière propre à chaque court', '', '', '', '', 'Change à chaque match']], tv: ['Ralentis et statistiques', ['Non', 'Oui']], mus: ['Musique des menus', ['Coupée', 'Basse', 'Forte']], hear: ['Voix de votre ami', ['Coupée', 'Basse', 'Forte']] };
const optRow = k => { if (k === '+cam') return `<div class="line tune"><button class="mini" data-go="camset">${icon('opts')}Régler cette vue</button></div>`; const [n, v, h] = OPT[k]; const r = seg(k, n, v, cfg[k], h?.[cfg[k]]); return k === 'sky' ? r.replace('class="', 'class="whole ') : ['tv', 'intro', 'mark', 'tips', 'voice', 'vib'].includes(k) ? r.replace('class="', 'class="half ') : r; };
// Settings by subject, so that none of them needs scrolling
const THEMES = [['game', 'Jeu', ['speed', 'timing', 'assist', 'mark', 'tips', 'autoCC']], ['img', 'Image', ['q', 'cam', 'sky', 'tv', 'intro', '+cam']], ['snd', 'Son', ['fx', 'crowd', 'mus', 'hear', 'voice', 'vib']], ['cmd', 'Commandes']]; let optTab = 'game';
const optBody = () => { const ks = THEMES.find(t => t[0] === optTab)[2]; if (ks) return `<div class="cols">${ks.map(optRow).join('')}</div>`; helpTab ||= inp.pad ? 'pad' : inp.touch ? 'touch' : 'keys'; return `<div class="helpbar">${helpTabs(helpTab)}<button class="mini" data-go="padset">${icon('opts')}Boutons</button>${mode === 'pause' ? '' : `<button class="mini" data-go="learn">${icon('train')}Leçons</button>`}</div>${helpTab === 'touch' ? sided(helpBody(helpTab), padOf().l) : helpBody(helpTab)}`; };
const optTabs = () => `<div class="seg tabs">${THEMES.map(([k, t]) => `<button data-opt="${k}" aria-pressed="${k === optTab}">${t}</button>`).join('')}</div>`;
// The same settings open as a tab from the menus, and over the match from the pause.
// ================================================================= help
const guide = new Guide($('#guide'), () => snd.ui(true)); let cat = 'start', ques = '', demo = -1;
const helpFor = { duo: 'duo', opts: 'set', prof: 'me', look: 'me' };
function openHelp() { ques = ''; demo = -1; if (mode === 'pause') cat = 'shots'; else if (tab !== 'aide') cat = helpFor[tab] || 'start'; if (!cfg.aide) { cfg.aide = 1; save(); delete document.body.dataset.fresh; } aide(); }
function aide() {
  const halt = mode === 'pause', Q = ques && findQ(ques), C = HELP.find(c => c[0] === cat), dev = inp.pad ? 'pad' : inp.touch ? 'touch' : 'keys';
  const act = [], b = (cls, attr, ic, t) => act.push(`<button class="${cls}" ${attr}>${ic ? icon(ic) : ''}<span>${t}</span></button>`);
  if (Q) { if (Q.show && !halt) b('go', 'data-show="1"', 'aide', 'Montrez-moi'); if (Q.lesson !== undefined && !halt) b('go', `data-try="${Q.lesson}"`, 'train', 'M’entraîner'); if (Q.drill && !halt) b('go', `data-drill="${Q.drill}"`, 'train', 'M’entraîner'); if (Q.open && !(halt && Q.open === 'film')) b('go', `data-go="${Q.open}"`, 'help', Q.openT); }
  const body = Q ? `<h3 class="ask">${Q.q}</h3>${Q.demo ? `<div class="chips">${DEMOS.map((d, i) => `<button data-demo="${i}" aria-pressed="${i === demo}">${d[0]}</button>`).join('')}</div><p class="big">${demo < 0 ? halt ? 'Touchez un coup pour savoir quand le jouer.' : 'Touchez un coup : votre joueur vous le montre.' : DEMOS[demo][1]}</p>` : `<${answer(Q, dev).length > 1 ? 'ol' : 'ol class="one"'}>${answer(Q, dev).map(t => `<li>${dev === 'touch' ? sided(t, padOf().l) : t}</li>`).join('')}</ol>`}<div class="btns">${act.join('')}<button class="sec" data-q="">Autres questions</button></div>`
    : `<div class="seg cats">${HELP.map(([k, t]) => `<button data-cat="${k}" aria-pressed="${k === cat}">${t}</button>`).join('')}</div><div class="qs">${C[2].map(q => `<button data-q="${q.id}"><span>${q.q}</span>${icon('right')}</button>`).join('')}</div>`;
  if (halt) screen(`<div class="full aide"><h2><button class="bk" data-go="back" aria-label="Retour à la pause">${icon('left')}</button>Aide</h2>${body}</div>`, () => { if (ques) { ques = ''; aide(); } else { mode = 'play'; pause(); } }, 'pause-aide');
  else { rivals(); showcase(); menuCam = 21; tabbed('aide', `<h2>Aide<button class="mini" data-go="visit">${icon('play')}Visite guidée</button></h2>${body}`, stage('me', cfg.me), 'aide'); if (ques) back = () => { ques = ''; aide(); }; }
}
function options() {
  if (mode === 'pause') screen(`<div class="full"><h2><button class="bk" data-go="back" aria-label="Retour à la pause">${icon('left')}</button>Réglages${optTabs()}</h2>${optBody()}</div>`, () => { mode = 'play'; pause(); }, 'pause-opts');
  else tabbed('opts', `<h2>Réglages${optTabs()}</h2>${optBody()}`, '', 'wide');
}
function set(k, v, way) {
  if (k === 'lp' || k === 'lk') { if (k === 'lk') { lpage = v; const e = $('#screen .pane'); if (e) e.scrollTop = 0; } else part = v; lockT = ''; snd.ui(false); return look(); }
  if (k.startsWith('k_')) { const n = k.slice(2); cfg.kit[n] = v; lockT = ''; if (n === 'm' && v && cfg.kit.n === cfg.kit.t) cfg.kit.n = cfg.kit.t ? 0 : 3; save(); snd.ui(false); look(); if (GEST[n]) showStroke(false, GEST[n]); if (n === 'e') { demoS = null; cheerS = 2.2; } return; } if (lookOn) return;
  if (k === 'pl') { padOf().l = v; save(); applyPad(); snd.ui(false); return padScreen(); }
  if (k === 'cdif' || k === 'cfmt') { snd.ui(false); const C = loadCar(); if (C) { C[k.slice(1)] = v; saveCar(C); } cfg[k === 'cdif' ? 'cdif' : 'fmt'] = v; save(); return carScreen(); }
  if (k === 'me' && v === ME) wear();
  if (cfg[k] === v && !STEP[k]) return; const d = way || (v > cfg[k] ? 1 : -1); cfg[k] = v; if (tab === 'quick' && k === 'me' && cfg.op === cfg.me) cfg.op = turn(cfg.op, 1); if (k === 'op' && cfg.op === cfg.me) cfg.op = turn(cfg.op, d); save(); snd.ui(false);
  if (tab === 'tour' && k === 'pa' && cfg.pa === cfg.me) cfg.pa = turn(cfg.pa, d);
  if (tab === 'quick' && ['pa', 'op', 'o2'].includes(k) && cfg.dbl) four(k, d);
  if (k === 'tdbl') return GO.tour();
  if (tab === 'duo' && mode === 'menu') { nready = false; series = null; if (k !== 'me') four(k, d); if (k === 'me' && foe && cfg.me === foe.p) cfg.me = turn(cfg.me, d, RING); if (k === 'me') four(); if (cfg.me === ME) wear(); save(); roomSend(); return duoScreen(); }
  if (k === 'sky' && venue) { if (v === 5) dice = Math.random() * 5 | 0; setVenue(venue.court.id); if (tab !== 'quick' || mode === 'pause') return options(); }
  if (STEP[k]) { if (k === 'op') menuCam = 22; if (k === 'me') menuCam = 21; tab === 'home' ? home() : tab === 'prof' ? profile() : setup(); return; }
  applyVol(); if (k === 'q') { fluid.top = 1; fluid.half = false; fluid.set(1); if (venue) setVenue(venue.court.id); } if (M && !M.demo) { M.o.assist = !!cfg.assist; M.o.timing = !!cfg.timing; } options();
}
// ---- setting a camera, with the game as the preview: sliders, or fingers on the picture
let camBack = null; const tuneRow = ([k, n, lo, hi, st, , u], t) => `<div class="tn"><b>${n}</b><button data-tn="${k}:-1" aria-label="${n}, moins">−</button><input type="range" data-k="${k}" min="${lo}" max="${hi}" step="${st}" value="${t[k]}" aria-label="${n}"><button data-tn="${k}:1" aria-label="${n}, plus">+</button><output>${t[k]}${u}</output></div>`;
function camScreen(b) {
  if (b) camBack = b; const t = cm.tuneOf(cfg.cams, cfg.cam); fing.clear();
  screen(`<div class="pane camp"><h2>Caméra</h2><div class="seg six">${OPT.cam[1].map((n, i) => `<button data-camk="${i}" aria-pressed="${i === cfg.cam}">${n}</button>`).join('')}</div>${cm.TUNE.map(r => tuneRow(r, t)).join('')}<div class="btns"><button class="go" data-go="camok"><span>Valider</span></button><button class="sec" data-go="camreset"${t.on ? '' : ' disabled'}>D’origine</button></div></div>`, () => camBack?.(), 'cam');
}
function setTune(k, v) {
  const r = cm.TUNE.find(q => q[0] === k), n = clamp(Math.round(v * 10) / 10, r[2], r[3]); ((cfg.cams ||= {})[cfg.cam] ||= {})[k] = n; save(); const i = $(`#screen [data-k=${k}]`); if (!i) return; if (document.activeElement !== i || +i.value !== n) i.value = n; i.parentElement.querySelector('output').textContent = Math.round(n) + r[6]; $('[data-go=camreset]').disabled = !cm.tuneOf(cfg.cams, cfg.cam).on;
}
const stepTune = (k, d) => { const r = cm.TUNE.find(q => q[0] === k), v = cm.tuneOf(cfg.cams, cfg.cam)[k]; setTune(k, (d > 0 ? Math.floor(v / r[4] + 1e-6) + 1 : Math.ceil(v / r[4] - 1e-6) - 1) * r[4]); };
// ---- the touch controls: size, opacity, place, hand
const padOf = () => { const p = cfg.pad ||= {}; for (const [k, v] of Object.entries({ s: 100, o: 100, l: 0, x: 0, y: 0, u: 0, w: 0 })) if (!Number.isFinite(p[k])) p[k] = v; return p; }; // x, y: the strokes, u, w: the stick, in parts of the height
function applyPad() { const p = padOf(), H = $('#hud'), st = (n, v) => H.style.setProperty(n, v); inp.size = p.s / 100; st('--pk', p.s / 100); st('--po', p.o / 100); st('--px', p.x * innerHeight + 'px'); st('--py', p.y * innerHeight + 'px'); st('--su', p.u * innerHeight + 'px'); st('--sw', p.w * innerHeight + 'px'); H.classList.toggle('left', !!p.l); }
function setPad(k, v) { padOf()[k] = clamp(Math.round(v / 5) * 5, k === 's' ? 70 : 30, k === 's' ? 140 : 100); save(); applyPad(); inside(); const i = $(`#screen [data-pr=${k}]`); if (i) { i.value = cfg.pad[k]; i.parentElement.querySelector('output').textContent = cfg.pad[k] + ' %'; } }
// Moves a group by some pixels, never out of the screen.
function shove(w, dx, dy) { const p = padOf(), r = $(w ? '#stick' : '#shots').getBoundingClientRect(), H = innerHeight, m = 4; dx = clamp(dx, Math.min(0, m - r.left), Math.max(0, innerWidth - m - r.right)); dy = clamp(dy, Math.min(0, m - r.top), Math.max(0, H - m - r.bottom)); if (r.left < m) dx = Math.max(dx, m - r.left); if (r.top < m) dy = Math.max(dy, m - r.top); if (r.right > innerWidth - m) dx = Math.min(dx, innerWidth - m - r.right); if (r.bottom > H - m) dy = Math.min(dy, H - m - r.bottom); if (w) { p.u += dx / H; p.w += dy / H; } else { p.x += dx / H; p.y += dy / H; } applyPad(); }
const inside = () => { if (scr === 'padset') { shove(0, 0, 0); shove(1, 0, 0); save(); } };
let padBack = null, grab = null;
function padScreen(b) {
  if (b) padBack = b; const p = padOf(), row = (k, n, lo, hi) => `<div class="tn"><b>${n}</b><button data-pd="${k}:-1" aria-label="${n}, moins">−</button><input type="range" data-pr="${k}" min="${lo}" max="${hi}" step="5" value="${p[k]}" aria-label="${n}"><button data-pd="${k}:1" aria-label="${n}, plus">+</button><output>${p[k]} %</output></div>`;
  screen(`<div class="pane padp"><p>Glissez les boutons et le stick où vous voulez.</p>${row('s', 'Taille', 70, 140)}${row('o', 'Visibilité', 30, 100)}${seg('pl', '', ['Droitier', 'Gaucher'], p.l)}<div class="btns"><button class="go" data-go="padok"><span>Valider</span></button><button class="sec" data-go="padreset">D’origine</button></div></div>`, () => padBack?.(), 'padset'); inside();
}
document.addEventListener('input', e => { if (e.target.dataset?.pr) setPad(e.target.dataset.pr, +e.target.value); });
document.addEventListener('pointerdown', e => { if (scr !== 'padset' || e.target.closest('.padp') || grab || guide.on) return; const d = q => { const r = $(q).getBoundingClientRect(); return Math.max(0, Math.abs(e.clientX - (r.left + r.right) / 2) - r.width / 2) + Math.max(0, Math.abs(e.clientY - (r.top + r.bottom) / 2) - r.height / 2); }; grab = [e.pointerId, d('#stick') < d('#shots') ? 1 : 0, e.clientX, e.clientY]; });
document.addEventListener('pointermove', e => { if (grab?.[0] !== e.pointerId) return; shove(grab[1], e.clientX - grab[2], e.clientY - grab[3]); grab[2] = e.clientX; grab[3] = e.clientY; });
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { if (grab?.[0] === e.pointerId) { grab = null; save(); } });
addEventListener('resize', () => applyPad());
const camOpen = () => { if (mode === 'play') pause(); if (mode === 'pause') camScreen(() => { mode = 'play'; pause(); }); };
document.addEventListener('input', e => { if (e.target.dataset?.k && camOn) setTune(e.target.dataset.k, +e.target.value); });
// Fingers on the picture, in the settings and in the replay: one turns, two zoom (and slide the free camera).
const fing = new Map(), onScene = e => camOn ? !e.target.closest('#screen') : mode === 'replay' && !ccView && !rp?.auto && !e.target.closest('.bar,.rcam');
document.addEventListener('pointerdown', e => { if (onScene(e) && fing.size < 2) fing.set(e.pointerId, [e.clientX, e.clientY]); });
document.addEventListener('pointermove', e => {
  const o = fing.get(e.pointerId); if (!o) return; const was = [...fing.values()].map(v => [...v]), dx = e.clientX - o[0], dy = e.clientY - o[1]; if (!o[2] && was.length < 2 && Math.hypot(dx, dy) < 6) return; o[2] = 1; o[0] = e.clientX; o[1] = e.clientY; const now = [...fing.values()], H = innerHeight, span = a => Math.hypot(a[0][0] - a[1][0], a[0][1] - a[1][1]) || 1, two = now.length > 1, k = two ? clamp(span(was) / span(now), .8, 1.25) : 1;
  if (camOn) { $('.camp')?.classList.add('see'); const t = cm.tuneOf(cfg.cams, cfg.cam); if (two) setTune('z', t.z / k); else { setTune('a', t.a - dx / H * 60); setTune('h', t.h + dy / H * 130); } return; }
  if (mode !== 'replay' || !rp) return; if (rpan) rpan = false; goFree(); rpUI(); if (two) { cm.dolly(fr, k); cm.pan(fr, dx / H / 2, dy / H / 2); } else cm.turn(fr, dx / H * 3.4, dy / H * 2.2);
});
for (const n of ['pointerup', 'pointercancel']) document.addEventListener(n, e => { fing.delete(e.pointerId); if (!fing.size) $('.camp')?.classList.remove('see'); });
document.addEventListener('wheel', e => { const k = Math.exp(clamp(e.deltaY, -120, 120) * .0012); if (camOn && !e.target.closest('#screen')) setTune('z', cm.tuneOf(cfg.cams, cfg.cam).z / k); else if (mode === 'replay' && !ccView && rp && !rp.auto) { goFree(); cm.dolly(fr, k); } }, { passive: true });
// A long press on the camera button opens its settings.
{ const b = $('[data-act=cam]'); let t = 0; b.addEventListener('pointerdown', () => { clearTimeout(t); t = setTimeout(() => { t = 0; buzz(20); camOpen(); }, 480); }); for (const n of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(n, () => clearTimeout(t)); }
const change = (k, d) => { if (tab === 'car') return; const n = STEP[k]; set(k, n === 1 ? turn(cfg[k], d, k === 'me' ? RING : NUMS) : (cfg[k] + d + n) % n, d); };
// ================================================================= a friend at a distance
// Both phones keep sending the same small description of the room; the one that opened it starts the match.
const REL = 'https://api.github.com/repos/Laurent-67370/ligne-de-fond/releases/tags/apk', PROTO = 2, APK = 'https://github.com/Laurent-67370/ligne-de-fond/releases/download/apk/ligne-de-fond.apk';
const clean = v => String(v ?? '').replace(/[^\p{L}\p{N} .'’-]/gu, '').trim().slice(0, 12), myName = () => clean(cfg.name) || 'Joueur', foeName = () => foe?.n || 'votre ami', int = (v, n) => Number.isInteger(v) && v >= 0 && v < n ? v : 0, actor = v => NUMS.includes(v) ? v : 0;
const duoOf = (u, n) => { const D = load('ldf.duo', {}); return D[u] || D[n] || { w: 0, l: 0 }; };
const tally = () => { const k = duoOf(foe?.u, foeName()); if (M?.pair) return `ensemble : ${plural(k.tw || 0, 'victoire')}, ${plural(k.tl || 0, 'défaite')}`; return k ? `face à ${foeName()} : ${plural(k.w, 'victoire')}, ${plural(k.l, 'défaite')}` : 'premier match ensemble'; };
const ERR = { none: 'Aucune partie avec ce code. Vérifiez-le avec votre ami.', full: 'Cette partie est déjà complète.', noway: 'Vos deux réseaux refusent de se parler. Essayez en Wi-Fi, ou en partage de connexion.', offline: 'Pas de connexion Internet, ou service de rencontre indisponible.', gone: 'La connexion avec votre ami est terminée.' };
const PAGE = 'https://laurent-67370.github.io/ligne-de-fond/'; let pageOk = false, series = null;
// The link in the message only works once the page is on line: until then, the message explains the code.
function askPage() { const t = window.__net; if (t) { pageOk = !!t.page; return; } if (!pageOk) fetch(PAGE, { method: 'HEAD', cache: 'no-store' }).then(r => { pageOk = r.ok; if (pageOk && duo === 'host' && tab === 'duo' && mode === 'menu') duoScreen(); }).catch(() => {}); }
// ---- voice
function openVoice() {
  if (voice || !room || !window.RTCPeerConnection) return; const r = room;
  voice = new Voice({ host: r.host, send: m => r.send({ vx: m }), config: () => ({ iceServers: r.conn?.peerConnection?.getConfiguration?.().iceServers || [] }), change: why => {
    if (why) { bubble(why === 'refus' ? 'Micro refusé. Autorisez-le dans les réglages d’Android' : 'Micro indisponible', ''); buzz(60); } applyVol(); micShow(); if (r === room) roomSend(); } }); applyVol(); micShow();
}
function closeVoice() { if (!voice) return; voice.close(); voice = null; applyVol(); micShow(); }
function micShow() {
  const v = voice, can = !!v && !!foe?.x; document.querySelectorAll('.mic').forEach(b => { b.hidden = !can; if (!can) return; b.setAttribute('aria-pressed', v.on); b.classList.toggle('busy', v.busy); b.classList.toggle('far', v.far); const s = b.querySelector('span'), t = v.busy ? 'Un instant…' : v.on ? 'Micro ouvert' : 'Micro coupé'; if (s) s.textContent = t; b.setAttribute('aria-label', t); });
}
setInterval(() => { if (!voice?.far) return; const t = voice.talking; document.querySelectorAll('.mic').forEach(b => b.classList.toggle('talk', t)); }, 150);
// ---- a link touched in a message
function follow(code) {
  if (!/^\d{6}$/.test(code || '')) return;
  if (room?.code === code) { if (room.host && !room.linked) bubble('C’est votre partie : envoyez ce lien à votre ami', ''); return; } if (room?.linked) return bubble('Déjà en partie avec', foeName());
  if (guide.on) guide.stop(); if (mode === 'menu') { openRoom(code, true); typed = code; return duoScreen(); }
  ask = { i: code, link: true, n: '', p: cfg.me, at: 0, reply() { } }; showAsk();
}
window.__nativeLink = c => { nat?.link?.(); follow(c); };
const SER = ['Un match', 'En 3 matchs', 'En 5 matchs'], WINS = [0, 2, 3], ADV = ['15 – 0', '30 – 0'];
// The rules chosen by the one who opened the room, in words. hw: 1 for the host, 2 for the guest
const ruleOf = (r, host) => `${r.ser ? `, ${SER[r.ser].toLowerCase()}` : ''}${r.hw ? `. ${(r.hw === 1) === host ? 'Vous commencez' : `${foeName()} commence`} chaque jeu à ${ADV[r.hp]}` : ''}`;
function openRoom(code, patient = false) {
  leaveRoom(); duoErr = ''; foe = null; nready = false; gameId = 0; go = null; emoGot = 0; emo = [0, 0]; duo = code ? 'join' : 'host';
  if (!code) askPage();
  room = new Room(code, { state: s => {
    if (ERR[s]) { closeVoice(); series = null; const inGame = (duel || dare) && (mode !== 'results'), who = foeName(); room = null; if (duel || dare) { duel = null; if (inGame) { dropDare(); if (mode === 'replay') closeReplay(); M = null; } } duoErr = s === 'gone' && foe ? `${who} a quitté la partie.` : ERR[s]; duo = ''; typed = ''; if (inGame || tab === 'duo' && mode === 'menu') duoScreen(); else if (mode === 'results') { if (dare?.g > 1 && !dare.told) dareScreen(true); $('[data-go=rematch]')?.remove(); $('#screen .emo')?.remove(); bubble(who, '👋'); } return; }
    if (s === 'linked') { bell?.hangUp(); inv = null; openVoice(); } if (s === 'linked' && duo !== 'lobby') { duo = 'lobby'; snd.applause(.4); buzz(60); } if (tab === 'duo' && mode === 'menu') duoScreen();
  }, data: roomData }, patient);
}
function leaveRoom() { closeVoice(); series = null; bell?.hangUp(); inv = null; room?.close(true); room = foe = null; duo = ''; nready = false; if (duel) duel = null; if (dare) dropDare(); }
// ---- friends: called by name, without a code
function meet(f) { const i = friends.findIndex(x => x.u === f.u), o = friends[i]; if (i === 0 && o.n === f.n && o.p === f.p) return; if (i >= 0) friends.splice(i, 1); friends.unshift({ u: f.u, n: f.n, p: f.p }); friends = friends.slice(0, 12); localStorage.setItem('ldf.friends', JSON.stringify(friends)); listen(); }
function listen() { if (!bell && friends.length) bell = new Bell(myId, rung, st => { if (inv && invS !== st) { invS = st; if (tab === 'duo' && mode === 'menu') duoScreen(); } }); }
function invite(i) { const f = friends[i]; if (!f) return; listen(); openRoom(null); inv = f; invS = ''; bell.ring(f.u, () => room?.state === 'open' ? { i: room.code, u: myId, n: myName() } : null); duoScreen(); }
function rung(d, reply) {
  if (d?.r && inv) { if (d.r === 'no') { const n = inv.n; leaveRoom(); duoErr = `${n} ne peut pas jouer maintenant.`; } else invS = d.r === 'busy' ? 'busy' : 'ok'; if (tab === 'duo' && mode === 'menu') duoScreen(); return; }
  if (d?.x) { ask = null; return showAsk(); }
  const f = friends.find(x => x.u === d?.u); if (!f || !/^\d{6}$/.test(d.i)) return; if (d.i === muted) return reply({ r: 'no' });
  if (inv?.u === f.u) { if (myId > f.u) { openRoom(d.i); duoScreen(); } return; } // both called at once: one of the two rooms is enough
  if (mode !== 'menu' && !(mode === 'results' && !room) || room?.linked) return reply({ r: 'busy' });
  const fresh = ask?.i !== d.i; ask = { i: d.i, n: clean(d.n) || f.n, p: f.p, at: performance.now(), reply }; reply({ r: 'ok' }); if (fresh) { snd.applause(.4); buzz(200); showAsk(); }
}
function showAsk() { const e = $('#invite'); e.hidden = !ask; e.innerHTML = ask ? `${ask.link ? `<p>Quitter ce match et rejoindre la partie <b>${ask.i}</b> ?</p>` : `${face(ask.p)}<p><b>${ask.n}</b> vous invite à jouer</p>`}<button class="go" data-go="askyes">${ask.link ? 'Rejoindre' : 'Jouer'}</button><button class="sec" data-go="askno">Plus tard</button>` : ''; }
setInterval(() => { if (ask && !ask.link && (performance.now() - ask.at > 9000 || mode === 'play' || room?.linked)) { ask = null; showAsk(); } }, 500);
const DAY = new Intl.DateTimeFormat('fr-FR', { day: 'numeric', month: 'short' });
function duelsScreen() {
  const f = friends[duelsOf]; if (!f) return duoScreen(); const H = loadList('ldf.hist').filter(h => h.u === f.u), k = duoOf(f.u, f.n), run = H.findIndex(h => h.w !== H[0].w), n = H.length ? run < 0 ? H.length : run : 0, best = g => Math.max(0, ...H.map(g)), me = best(h => h.top[0]), him = best(h => h.top[1]);
  const rec = [['Série en cours', n > 1 ? `${H[0].w ? 'Vous' : f.n}, ${n} victoires` : 'Aucune'], ['Service le plus rapide', me || him ? `${me >= him ? 'Vous' : f.n}, ${Math.max(me, him)} km/h` : '–'], ['Échange le plus long', best(h => h.long) ? `${best(h => h.long)} frappes` : '–'], ['Aces', `${H.reduce((a, h) => a + h.ace[0], 0)} à ${H.reduce((a, h) => a + h.ace[1], 0)}`], ...(k.sw || k.sl ? [['Séries', `${k.sw || 0} – ${k.sl || 0}`]] : []), ...(k.co ? [['Échange ensemble', `${k.co} frappes`]] : []), ...(k.cw || k.cl ? [['Défis', `${k.cw || 0} – ${k.cl || 0}`]] : []), ...(k.tw || k.tl ? [['En équipe', `${plural(k.tw || 0, 'victoire')}, ${plural(k.tl || 0, 'défaite')}`]] : [])];
  tabbed('duo', `<h2><button class="bk" data-go="nback" aria-label="Retour">${icon('left')}</button>Vos duels</h2><div class="versus">${face(cfg.me)}<b>Vous</b><strong>${k.w} – ${k.l}</strong><b>${f.n}</b>${face(f.p)}</div><div class="recs">${rec.map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    ${H.length ? `<table class="st hist">${H.slice(0, 50).map(h => `<tr class="${h.w ? 'win' : ''}"><td>${h.w ? 'Victoire' : 'Défaite'}</td><td><b>${h.sc}</b></td><td>${COURTS[h.c]?.short || ''}</td><td>${DAY.format(h.t)}</td></tr>`).join('')}</table>` : '<p class="lead">Vos prochains matchs s’afficheront ici.</p>'}
    <div class="btns"><button class="go" data-inv="${duelsOf}">${icon('play')}<span>Jouer avec ${f.n}</span></button><button class="sec" data-go="forget">Oublier ${f.n}</button></div>`, '', 'wide'); back = () => { duelsOf = null; duoScreen(); };
}
function roomData(d) {
  if (d.vx) return void voice?.hear(d.vx);
  const l = d.l; if (l) {
    const f = { v: l.v, n: clean(l.n) || 'Joueur', u: /^[a-z0-9]{24}$/.test(l.u) && l.u !== myId ? l.u : '', p: l.p === ME && validKit(l.k) ? YOU : actor(l.p), w: int(l.w, 99), x: int(l.x, 9), ser: int(l.sr, 3), hw: int(l.hw, 3), hp: int(l.hp, 2), k: l.p === ME ? validKit(l.k) : null, rd: !!l.rd, t: l.t === 1, q: l.q === 1, z: l.z === 1, gm: int(l.gm, DARES.length), vs: hearDare(l.vs), dt: l.dt === 1, dd: l.t === 1 && l.dd === 1, o: [actor(l.o?.[0]), actor(l.o?.[1])], lv: int(l.o?.[2], 4), id: l.id | 0, c: int(l.c, 5), f: int(l.f, 4), s: int(l.s, 3) }, was = JSON.stringify(foe), knew = foe?.x; foe = f; if (voice) { const far = l.mc === 1; if (far && !voice.far) bubble(`${f.n} a ouvert son micro`, ''); voice.farMic(far); if (knew !== f.x) micShow(); } if (f.k) { const kit = JSON.stringify(f.k), o = who(YOU); if (o.name !== f.n || JSON.stringify(o.kit) !== kit) { dress(YOU, f.k, f.n); fetchKit(YOU); if (!who(YOU).pic) picQ.add(YOU); } } if (f.u) meet({ ...f, p: f.k ? num(f.k.f) : f.p });
    const told = hearCup(l.tt); if (room.host && f.t && f.q && !room.cupSeen) { room.cupSeen = true; if (cup2.live(cupOf())) { cfg.dd = cfg.dt = 1; cfg.gm = 0; if (tab === 'duo' && mode === 'menu') duoScreen(); } } if (told && tab === 'duo' && mode === 'menu') duoScreen(); // a tournament goes on
    if (!room.host) { cfg.court = f.c; cfg.fmt = f.f; const g = l.go, T = g?.t; if (g && g.id > gameId && nready) { const to = WINS[int(g.sr?.[0], 3)], h = [int(g.h?.[0], 3), int(g.h?.[1], 2)]; series = to ? { to, w: [int(g.sr[2], to), int(g.sr[1], to)] } : null; const G = int(g.gm, DARES.length); if (G) startDare(g.id, G, g.b === ME ? ME : actor(g.b), g.a === ME ? YOU : actor(g.a), g.fs === 1 ? 1 : 0, int(g.c, 5), int(g.s, 3), g.sd >>> 0); else if (Array.isArray(T)) startDuel(g.id, g.b === ME ? ME : actor(g.b), g.a === ME ? YOU : actor(g.a), g.fs === 1 ? 0 : 1, int(g.c, 5), int(g.f, 4), int(g.s, 3), [0, 0], [actor(T[0]), actor(T[1]), int(T[2], 4)], g.k?.[0] === cupOf()?.n && g.k?.[1] === cupOf()?.r ? cupOf() : null); else startDuel(g.id, g.b === ME ? ME : actor(g.b), g.a === ME ? YOU : actor(g.a), g.fs === 1 ? 1 : 0, int(g.c, 5), int(g.f, 4), int(g.s, 3), h[0] ? h[0] === 2 ? [h[1] + 1, 0] : [0, h[1] + 1] : [0, 0]); } }
    else if (f.rd && nready && f.id === gameId && f.v === PROTO) { const G = gameOf(), T = together(); if (T) four(); let K = null; if (cupOn()) {
        K = cupOf(); const his = f.p === YOU ? ME : f.p; if (!cup2.live(K)) K = saveCup(f.u, cup2.make({ w: { [myId]: cfg.me, [f.u]: his }, f: cfg.fmt, l: cfg.lvl, pool: NUMS.filter(i => i !== cfg.me && i !== his), after: K?.n || 0 })); if (K.w[myId] !== cfg.me || K.w[f.u] !== his) return lockCup(); } const to = f.x && !T && !G ? WINS[cfg.ser] : 0, hw = f.x && !T && !G ? cfg.hw : 0, n = cfg.hp + 1; if (!to) series = null; else if (!series || series.done || series.to !== to) series = { to, w: [0, 0], c: cfg.court };
      const g = go = { sr: series ? [cfg.ser, ...series.w] : [0, 0, 0], h: [hw, cfg.hp], id: gameId + 1, fs: Math.random() < .5 ? 1 : 0, c: series ? (series.c + series.w[0] + series.w[1]) % COURTS.length : cfg.court, f: cfg.fmt, s: cfg.speed, a: cfg.me, b: f.p === YOU ? ME : f.p, ...(T ? { t: [cfg.op, cfg.o2, cfg.lvl] } : {}), ...(K ? { t: [...cup2.rival(K, force), cup2.level(K)], c: TC[K.r], f: K.f, k: [K.n, K.r] } : {}), ...(G ? { gm: G, sd: Math.random() * 4e9 >>> 0 } : {}) }; if (G) startDare(g.id, G, g.a, f.p, 1 - g.fs, g.c, g.s, g.sd); else startDuel(g.id, g.a, f.p, 1 - g.fs, g.c, g.f, g.s, hw ? hw === 1 ? [n, 0] : [0, n] : [0, 0], T ? g.t : null, K); }
    if (Array.isArray(l.em) && l.em[0] > emoGot) { emoGot = l.em[0]; bubble(foeName(), EMO[int(l.em[1], EMO.length)]); }
    if (l.pi) { sentPong = l.pi; } if (l.po) { const v = performance.now() - l.po; if (v >= 0 && v < 5000) rtt = rtt ? mix(rtt, v, .2) : v; }
    if (dare && f.vs?.id === gameId) dare.far = f.vs; // kept, should they leave before I have finished
    if (was !== JSON.stringify(foe) && dare?.g > 1) mode === 'results' ? dareScreen() : board();
    if (was !== JSON.stringify(foe) && tab === 'duo' && mode === 'menu') duoScreen(); else if (was !== JSON.stringify(foe) && mode === 'results') waitLabel();
  }
  if (duel && d.g) duel.receive(d.g, performance.now());
}
let sentPong = 0;
// ---- the tournament of two friends: each phone keeps a copy, and the one that knows more wins
const cups = load('ldf.cups2', {}), force = p => p.reduce((a, i) => { const q = PLAYERS.find(x => x === who(i)) || who(i); return a + q.spd + q.pow + q.prec + q.srv + q.tch; }, 0), cupOf = () => foe?.u && cups[foe.u] || null;
const saveCup = (u, c) => { cups[u] = cup2.newer(cups[u], c); localStorage.setItem('ldf.cups2', JSON.stringify(cups)); return cups[u]; };
const cupOn = () => together() && !!foe.q && !!foe.u && (room.host ? !!cfg.dt : foe.dt);
const lockCup = () => { const c = cupOf(); if (!cupOn() || !cup2.live(c) || cfg.me === c.w[myId]) return; cfg.me = c.w[myId]; if (cfg.me === ME) wear(); save(); };
function hearCup(v) { const c = v && foe.u && cup2.check(v, [myId, foe.u], i => NUMS.includes(i), ME); if (c && cup2.newer(cupOf(), c) === c) { saveCup(foe.u, c); return true; } return false; }
const pairName = p => p.map(i => who(i).name.split(' ').at(-1)), cupLine = c => { const v = cup2.rival(c, force); return `${ROUNDS[c.r]} contre ${pairName(v).join(' et ')}. ${COURTS[TC[c.r]].name}, niveau ${LEVELS[cup2.level(c)].name}.`; };
const gameOf = () => !room || !foe?.z ? 0 : room.host ? cfg.gm : foe.gm;
const together = () => !!room && !gameOf() && (room.host ? !!cfg.dd && !!foe?.t : !!foe?.dd);
function roomSend() {
  sentT = performance.now(); if (!room?.linked) return; const d = { l: { v: PROTO, u: myId, n: myName(), p: cfg.me, w: PLAYERS.length, x: 1, sr: cfg.ser, hw: cfg.hw, hp: cfg.hp, mc: voice?.on ? 1 : 0, k: cfg.me === ME ? cfg.kit : null, rd: nready ? 1 : 0, t: 1, q: 1, z: 1, gm: gameOf(), vs: dare?.g > 1 ? [gameId, dare.i, dare.pts, dare.done ? 1 : 0, dare.top] : null, dt: cupOn() ? 1 : 0, tt: !duel || mode !== 'play' || foe?.id !== gameId ? cupOf() : null, dd: together() ? 1 : 0, o: [cfg.op, cfg.o2, cfg.lvl], id: gameId, c: cfg.court, f: cfg.fmt, s: cfg.speed, em: emo, go: room.host ? go : null, pi: Math.round(sentT), po: sentPong } };
  if (duel) { duel.hold = mode === 'pause' ? 1 : mode === 'replay' ? 2 : 0; d.g = duel.packet(); } room.send(d);
}
setInterval(() => { if (room && performance.now() - sentT > (duel ? 60 : 180)) roomSend(); }, 60);
// A friend whose game only knows the first eight sees Inara in place of the others: both phones then count with her qualities.
const skills = ({ spd, pow, prec, srv, tch }) => ({ spd, pow, prec, srv, tch });
// first: 0 = I serve first
// us: we play together against [player, player, level]; first is then the team that serves first, the same on both phones
function startDuel(id, mine, his, first, court, fmt, speed, give = [0, 0], us = null, K = null) {
  tour = K ? { u: foe.u, d: K } : null; gameId = id; nready = false; duo = 'lobby'; cfg.me = mine; const a = who(mine), b = who(his);
  play(false, { duel: id, first, give, players: [{ ...a, ...(mine === ME ? EVEN : mine > YOU && !foe?.w ? skills(PLAYERS[0]) : {}), name: myName() }, ...(us ? [who(us[0]), { ...b, name: foeName() }, who(us[1])] : [{ ...b, name: foeName() }])], host: !!room?.host, human: [true, true], level: LEVELS[us ? us[2] : 0], court: COURTS[court], format: FORMATS[Object.keys(FORMATS)[fmt]] }); duel.speed = speed; roomSend();
  if (us) say(M.server === 0 ? 'À vous de servir' : `${M.p[M.server].d.name.split(' ')[0]} sert`, `${K ? ROUNDS[K.r] : `Avec ${foeName()}`}, contre ${team(1, ' et ')}`, 3400); else say(first === 0 ? 'À vous de servir' : `${foeName()} sert`, [series ? `Match ${series.w[0] + series.w[1] + 1}, série ${series.w.join(' – ')}` : `Contre ${foeName()}`, give[0] ? `vous partez à ${ADV[give[0] - 1]}` : give[1] ? `${foeName()} part à ${ADV[give[1] - 1]}` : ''].filter(Boolean).join(', '), 3000); micShow(); buzz(80); snd.applause(.5);
}
function duoScreen() {
  tour = null; const pane = (html, right = '') => { if (cfg.court !== +showKey.split(',')[2] || cfg.me !== +showKey.split(',')[0]) showcase(); tabbed('duo', html, right, right ? '' : 'wide'); micShow(); };
  if (!M?.show) showcase(); menuCam = 21; const st = stage('me', cfg.me);
  if (duo === 'lobby' && room) {
    const f = foe, other = f && f.v !== PROTO; if (other) nready = false; const host = room.host, ok = !!f && room.state === 'linked', T = together(), K = cupOn(), C = K && cup2.live(cupOf()) ? cupOf() : null, G = gameOf(), W = DARES[G], best = G === 1 && duoOf(f.u, f.n).co; lockCup(); if (T && host) four(); const o = T && (host ? [cfg.op, cfg.o2, cfg.lvl] : [...f.o, f.lv]);
    return pane(`<h2>En ligne${f?.x ? micBtn() : ''}${emoBar()}</h2><div class="seats">${seat(cfg.me, myName(), nready ? 'Prêt' : 'Vous', nready)}<b>${T || G === 1 ? 'avec' : 'contre'}</b>${f ? seat(f.p, f.n, room.state === 'broken' ? 'Connexion perdue…' : f.rd ? 'Prêt' : 'Choisit…', f.rd) : '<div class="seat"><small>Connexion…</small></div>'}</div>
      ${other ? `<p class="warn">Vous n’avez pas la même version du jeu. Installez tous les deux la dernière version.</p>` : ''}${C ? '' : pickPlayer('me', 'Vous', cfg.me, f ? f.p : -1)}${C ? `<p class="lead">${cupLine(C)}</p>${bracket2(C, [myName(), foeName()], [cfg.me, f.p])}` : ''}${host && f?.z ? seg('gm', 'Jeu', ['Match', ...DARES.slice(1).map(d => d.name)], cfg.gm) : host && f?.q ? `<p class="lead">Pour les défis à deux, ${f.n} doit installer la dernière version.</p>` : ''}${W ? `<p class="lead rule">${host ? '' : `Défi « ${W.name} ». `}${W.text}${best ? ` Votre record : ${best} frappes.` : ''}</p>${host ? pickCourt(cfg.court) : `<p class="lead">${COURTS[cfg.court].name}. ${foeName()} choisit le défi.</p>`}` : host ? (f?.t ? seg('dd', 'Équipes', ['L’un contre l’autre', 'Ensemble'], cfg.dd) : f && !other ? `<p class="lead">Pour jouer en équipe, ${f.n} doit installer la dernière version.</p>` : '') + (T ? f.q ? seg('dt', 'Partie', ['Un match', 'Tournoi'], cfg.dt) : `<p class="lead">Pour un tournoi, ${f.n} doit installer la dernière version.</p>` : '') + (C ? '' : (T ? (K ? `<p class="lead">Trois matchs à gagner ensemble. Les sept autres équipes sont tirées au sort quand vous êtes prêts tous les deux.</p>` : pickPlayer('op', 'Adversaire 1', cfg.op, f.p) + pickPlayer('o2', 'Adversaire 2', cfg.o2, f.p)) + seg('lvl', 'Niveau', LEVELS.map(l => l.name), cfg.lvl) : '') + (K ? '' : pickCourt(cfg.court)) + seg('fmt', 'Format', ['Tie-break', '4 jeux', '1 set', '2 sets'], cfg.fmt) + (T ? '' : f?.x ? seg('ser', 'Duel', SER, cfg.ser) + seg('hw', 'Avantage', ['Aucun', 'Vous', f.n], cfg.hw) + (cfg.hw ? seg('hp', 'Chaque jeu à', ADV, cfg.hp) : '') : f && !other ? `<p class="lead">Micro, séries et avantage : installez tous les deux la dernière version.</p>` : '')) : C ? '' : K ? `<p class="lead rule">Tournoi de doubles : trois matchs à gagner ensemble, niveau ${LEVELS[f.lv].name}, ${['tie-break', 'set en 4 jeux', 'un set', 'deux sets gagnants'][cfg.fmt]}. ${foeName()} choisit les règles.</p>` : `<p class="lead rule">${T ? `En équipe contre ${who(o[0]).name} et ${who(o[1]).name}, niveau ${LEVELS[o[2]].name}. ` : ''}${COURTS[cfg.court].name}, ${['tie-break', 'set en 4 jeux', 'un set', 'deux sets gagnants'][cfg.fmt]}${f && !T ? ruleOf(f, false) : ''}. ${foeName()} choisit les règles.</p>`}
      <div class="btns"><button class="go" data-go="nready"${!ok || other ? ' disabled' : ''}>${icon('play')}<span>${nready ? `En attente de ${foeName()}` : 'Je suis prêt'}</span></button><button class="sec" data-go="nleave">Quitter</button>${C ? '<button class="sec" data-go="ndrop">Abandonner le tournoi</button>' : ''}</div>`, C ? '' : st);
  }
  if (duelsOf !== null && !room) return duelsScreen();
  if (duo === 'host' && inv) return pane(`<h2>Invitation</h2><div class="seats">${seat(cfg.me, myName(), 'Vous', true)}<b>contre</b>${seat(inv.p, inv.n, { ok: 'Invitation reçue', busy: 'Occupé', away: 'Absent' }[invS] || 'On l’appelle…', invS === 'ok')}</div><p class="lead">${invS === 'ok' ? `${inv.n} voit votre invitation.` : invS === 'busy' ? `${inv.n} est en plein match. L’invitation s’affichera à la fin.` : invS === 'away' ? `${inv.n} n’a pas le jeu ouvert. Prévenez votre ami : l’invitation arrivera dès l’ouverture.` : 'Un instant…'}</p>
      <div class="btns"><button class="go" data-go="nshare"${room?.state === 'open' ? '' : ' disabled'}>${icon('share')}<span>Prévenir par message</span></button><button class="sec" data-go="nleave">Annuler</button></div>`, st);
  if (duo === 'host') return pane(`<h2>Votre partie</h2><p class="lead">${pageOk ? 'Envoyez l’invitation : elle contient le lien de la partie et celui pour installer le jeu.' : 'Envoyez l’invitation : elle contient ce code et le lien du jeu.'}</p>${digits(room?.state === 'open' ? room.code : '')}<p class="lead">${pageOk ? 'En secours, ce code' : 'Le code'} se tape dans « En ligne », puis « Rejoindre ».</p><p class="lead wait">${room?.state === 'open' ? 'En attente de votre ami… Gardez le jeu ouvert.' : 'Préparation de la partie…'}</p>
      <div class="btns"><button class="go" data-go="nshare"${room?.state === 'open' ? '' : ' disabled'}>${icon('share')}<span>Inviter un ami</span></button><button class="sec" data-go="nleave">Annuler</button></div>`, st);
  if (duo === 'join' || duo === 'type') { const wait = duo === 'join'; return pane(`<h2>Rejoindre</h2>${digits(typed)}${wait ? `<p class="lead wait">Connexion à la partie…</p>` : `<p class="lead">${duoErr || 'Le code à six chiffres donné par votre ami'}</p>${keypad()}`}<div class="btns"><button class="sec" data-go="nleave">${wait ? 'Annuler' : 'Retour'}</button></div>`, st); }
  pane(`<h2>En ligne</h2>${friends.length ? '' : '<p class="lead">Jouez contre un ami, où qu’il soit. Chacun sur son téléphone.</p>'}${duoErr ? `<p class="warn">${duoErr}</p>` : ''}${nameField(myName() === 'Joueur' ? '' : myName())}
    ${friends.slice(0, 4).map((f, i) => friendCard(f, i, { ...duoOf(f.u, f.n), cup: cup2.live(cups[f.u]) ? `Tournoi : ${ROUNDS[cups[f.u].r].toLowerCase()}` : '' })).join('')}<div class="two${friends.length ? ' low' : ''}"><button class="go${friends.length ? ' alt' : ''}" data-go="nhost">${icon('play')}<span>Créer une partie<small>Vous invitez un ami</small></span></button><button class="go alt" data-go="ntype">${icon('duo')}<span>Rejoindre<small>Vous avez reçu un code</small></span></button></div>`, st);
}
const NGO = {
  nmic: () => voice?.toggle(), ndrop: () => { const b = $('[data-go=ndrop]'); if (!b.dataset.sure) { b.dataset.sure = 1; b.textContent = 'Confirmer l’abandon'; return; } const c = cupOf(); if (c) saveCup(foe.u, cup2.lose(c)); nready = false; roomSend(); duoScreen(); },
  duo: () => { duelsOf = null; series = null; if (duel || dare) { duel = null; dropDare(); M = null; mode = 'menu'; } duoScreen(); }, nhost: () => { openRoom(null); duoScreen(); }, ntype: () => { typed = ''; duoErr = ''; duo = 'type'; duoScreen(); }, nleave: () => { leaveRoom(); duoErr = typed = ''; duoScreen(); },
  nready: () => { nready = !nready; roomSend(); duoScreen(); }, rematch: () => { nready = !nready; roomSend(); waitLabel(); },
  nback: () => back?.(), forget: () => { if (!forget) { forget = true; $('[data-go=forget]').textContent = 'Confirmer'; return; } friends.splice(duelsOf, 1); localStorage.setItem('ldf.friends', JSON.stringify(friends)); duelsOf = null; duoScreen(); },
  askyes: () => { const a = ask; ask = null; showAsk(); if (!a) return; if (mode === 'replay') closeReplay(); if (mode === 'intro') endIntro(); if (mode === 'cup') endCup(); if (duel) duel = null; dropDare(); if (mode !== 'menu') { drill = lesson = null; hideTarget(); document.body.dataset.hint = ''; $('#after').innerHTML = ''; hideTip(); tv = null; hideStats(); M = null; mode = 'menu'; } openRoom(a.i, a.link); typed = a.i; duoScreen(); }, askno: () => { if (ask) { muted = ask.i; ask.reply({ r: 'no' }); } ask = null; showAsk(); },
  nshare: () => { const t = pageOk && room ? `${inv ? 'Je t’attends sur Ligne de Fond' : 'Rejoins-moi sur Ligne de Fond'} ! Touche ce lien pour entrer dans la partie : ${PAGE}#${room.code}\n\nPas encore le jeu ? Installe-le d’abord (Android) : ${PAGE}installer.html` : inv ? `Je t’attends sur Ligne de Fond ! Ouvre le jeu, tu verras mon invitation (sinon, code ${room.code}).` : `Rejoins-moi sur Ligne de Fond ! Onglet « En ligne », puis « Rejoindre », code ${room.code}. Le jeu : ${APK}`; nat?.share ? nat.share(t) : navigator.share ? navigator.share({ text: t }).catch(() => {}) : navigator.clipboard?.writeText(t); },
};
let againT = '';
function waitLabel() { const b = $('[data-go=rematch]'), on = series && !series.done; if (b) b.textContent = nready ? `En attente de ${foeName()}…` : foe?.rd && foe.id === gameId ? on || M?.pair || dare?.g === 1 ? `${foeName()} est prêt !` : `${foeName()} veut sa revanche !` : againT || (on ? 'Match suivant' : M?.pair ? 'Rejouer' : 'Revanche'); }
function key(k) { if (duo !== 'type') return; duoErr = ''; typed = k === 'x' ? typed.slice(0, -1) : (typed + k).slice(0, 6); snd.ui(false); if (typed.length === 6) openRoom(typed); duoScreen(); }
document.addEventListener('input', e => { if (e.target.id === 'myname') { cfg.name = clean(e.target.value); save(); if (cfg.kit) dress(ME, cfg.kit, clean(cfg.name) || 'Moi'); } });
addEventListener('keydown', e => { if (tab === 'duo' && duo === 'type' && mode === 'menu') { if (/^\d$/.test(e.key)) key(e.key); if (e.key === 'Backspace') key('x'); } });
let bubT = 0; function bubble(who, e) { const b = $('#bubble'); b.textContent = `${who} ${e}`; b.classList.remove('on'); void b.offsetWidth; b.classList.add('on'); clearTimeout(bubT); bubT = setTimeout(() => b.classList.remove('on'), 2600); snd.ui(true); }
function sendEmo(i) { emo = [emo[0] + 1, i]; roomSend(); bubble('Vous', EMO[i]); }
function netTell(now) {
  const w = duel ? duel.stuck(now) : '', t = !duel ? '' : w === 'hold' ? `${foeName()} ${duel.farHold === 2 ? 'regarde le ralenti' : 'a mis en pause'}` : w === 'stale' ? 'Connexion interrompue, on patiente…' : duel.waiting && M.phaseT > 4 ? `En attente de ${foeName()}` : '', e = $('#netmsg');
  const p = duel && rtt ? `${Math.round(rtt)} ms` : ''; if (e.dataset.t !== t + p) { e.dataset.t = t + p; e.innerHTML = (t ? `<b>${t}</b>` : '') + (p ? `<small class="${rtt > 180 ? 'bad' : ''}">${p}</small>` : ''); }
}

function pause() {
  if (film) return home();
  if (mode !== 'play' || !human()) return; mode = 'pause'; $('#hud').hidden = true;
  screen(`<div class="pane narrow"><h2>Pause</h2><button class="go" data-go="resume">${icon('play')}<span>Reprendre</span></button>${list([['opts', 'Réglages'], ['camset', 'Régler la caméra'], ['aide', 'Aide'], ...(M.o.practice && !drill && !lesson || duel || dare || inCar ? [] : [['restart', lesson ? 'Recommencer la leçon' : tour && !drill ? 'Rejouer ce match' : 'Recommencer']]), lesson ? ['home', 'Quitter les leçons'] : dare ? dare.g === 1 ? ['home', 'Quitter le défi'] : ['duo', 'Quitter le défi'] : drill ? ['train', 'Autres défis'] : inCar ? ['car', 'Quitter (carrière conservée)'] : ['home', tour ? 'Quitter (tournoi conservé)' : M.o.practice ? 'Terminer' : 'Quitter le match']])}</div>`, resume, 'pause');
}
// ================================================================= demo
function startFilm(i = 0) { if (room) leaveRoom(); tour = null; inCar = false; drill = lesson = null; hideTarget(); hideTip(); film = new Film(i); filmScene(); }
function filmScene() {
  const A = film.at, S = film.scene; mode = 'play'; rp = ccView = fr = null; $('#replay').hidden = true; $('#hud').hidden = false; $('#msg').classList.remove('on'); $('#speed').classList.remove('on'); document.body.dataset.film = S.shots ? 'shots' : '1';
  startMatch({ players: [PLAYERS[A.a], PLAYERS[A.b]], human: [false, false], level: LEVELS[2], court: COURTS[A.court], format: FORMATS.set, ...S.o, film: true }); filmBar();
}
const filmTo = i => { if (film) wipe(() => { if (!film) return; if (i !== undefined) film.set(i); filmScene(); sweep = { t: .31, fn: null }; $('#wipe').hidden = false; }); };
let filmT = '';
function filmBar() {
  const S = film.scene, t = S.text(film), k = film.i + t; document.body.dataset.hint = film.want; if (k === filmT && $('#screen .film')) return; const same = $('#screen .film')?.dataset.i === String(film.i); filmT = k; if (same) { $('.film p').textContent = t; return; }
  screen(`<div class="film" data-i="${film.i}"><small aria-label="Démo, scène ${film.i + 1} sur ${SCENES.length}">${film.i + 1}/${SCENES.length}</small><p>${t}</p><button class="go" data-go="${S.go}">${S.goT}</button>${film.last ? '<button data-go="duo">Contre un ami</button><button data-go="film">Revoir</button>' : '<button data-go="fnext" class="ic" aria-label="Scène suivante">›</button>'}<button data-go="home" class="ic" aria-label="Quitter la démo">×</button></div>`, home, 'film');
}
function filmOff() { if (!film) return; film = null; filmT = ''; delete document.body.dataset.film; document.body.dataset.hint = ''; rp = ccView = fr = null; $('#replay').hidden = true; $('#hud').hidden = true; sweep = null; $('#wipe').hidden = true; if (scr === 'film') screen(''); }
function tickFilm(dt) {
  const p = M.p[0], c = film.cam; if (film.want && p.arm && !p.arm.film) { const w = film.want; Object.assign(p.arm, { film: true, type: w, net: false, power: { drop: .3, lob: .5, slice: .5, flat: .8, top: .7 }[w] }); }
  if (film.scene.slow && film.t > 12 && !M.tired) { M.tired = true; M.p[1].max *= .08; } // a rally must end for its slow motion to be shown
  if (sweep) return; const r = film.step(dt, M.o.practice ? M.count : 0); if (r === 'next') return filmTo(film.i + 1); if (r === 'stop') return filmTo(); if (film.cam !== c) camSnap = true; filmBar();
}
function resume() { screen(''); mode = 'play'; $('#hud').hidden = false; camSnap = true; }
function results() {
  mode = 'results'; $('#hud').hidden = true; const s = M.score, w = s.winner, a = M.stats, n = full, pct = x => x.serves ? Math.round(100 * x.first / x.serves) + ' %' : '–';
  const sc = s.history.map(h => s.f.games === 0 ? h.tb.join('-') : h.g.join('-')).join('  '); snd.applause(1);
  record(w === 0, sc, a[0]);
  const rows = [['Points gagnés', x => x.points], ['Aces', x => x.aces], ['Doubles fautes', x => x.df], ['Premiers services', pct], ['Coups gagnants', x => x.winners], ['Fautes directes', x => x.errors], ['Service le plus rapide', x => Math.round(x.top) + ' km/h']];
  let next = '<button class="go" data-go="again">Revanche</button><button class="sec" data-go="quick">Changer de match</button>', head = w === 0 ? 'Victoire' : 'Défaite';
  let title = '', note = ''; againT = '';
  if (duel && M.pair) { const o = foeName(), key = foe?.u || o, D = load('ldf.duo', {}), k = D[key] ||= D[o] || { w: 0, l: 0 }; if (key !== o) delete D[o]; w === 0 ? k.tw = (k.tw || 0) + 1 : k.tl = (k.tl || 0) + 1; localStorage.setItem('ldf.duo', JSON.stringify(D)); head += w === 0 ? ` avec ${o} !` : `, avec ${o}`; next = '<button class="go" data-go="rematch">Rejouer</button><button class="sec" data-go="duo">Changer de match</button>'; }
  else if (duel) {
    const o = foeName(), key = foe?.u || o, D = load('ldf.duo', {}), k = D[key] ||= D[o] || { w: 0, l: 0 }; if (key !== o) delete D[o]; w === 0 ? k.w++ : k.l++; if (series) { series.w[w]++; if (series.w[w] >= series.to) { series.done = true; w === 0 ? k.sw = (k.sw || 0) + 1 : k.sl = (k.sl || 0) + 1; } } localStorage.setItem('ldf.duo', JSON.stringify(D));
    const H = loadList('ldf.hist'); H.unshift({ t: Date.now(), u: key, w: w === 0 ? 1 : 0, sc, c: COURTS.indexOf(M.o.court), top: [Math.round(a[0].top), Math.round(a[1].top)], ace: [a[0].aces, a[1].aces], long: M.longest }); localStorage.setItem('ldf.hist', JSON.stringify(H.slice(0, 300)));
    head = series?.done ? `${w === 0 ? 'Vous remportez' : `${o} remporte`} la série ${series.w[w]} – ${series.w[1 - w]}` : head + (w === 0 ? ` contre ${o}` : `, ${o} l’emporte`); if (series && !series.done) note = `<p class="lead">Série : vous ${series.w[0]}, ${o} ${series.w[1]}. Il faut ${series.to} victoires.</p>`; next = `<button class="go" data-go="rematch">${series && !series.done ? 'Match suivant' : 'Revanche'}</button><button class="sec" data-go="duo">Changer de match</button>`; }
  if (inCar) {
    const c = loadCar(), left = c.run.rounds.at(-1).length, ev = car.CAL[c.week], z = car.result(c, w === 0); saveCar(c); if (!z) { head = `Victoire, place à la ${car.roundName(left / 2).toLowerCase()}`.replace('la huit', 'le huit').replace('la quart', 'le quart'); next = '<button class="go" data-go="cdraw">Tour suivant</button>'; }
    else { head = z.title ? 'Tournoi remporté !' : `Défaite en ${car.roundName(left).toLowerCase()}`; if (z.title) title = ev.name; carNote = recap(z); note = `<p class="lead">${carNote}</p>`; next = '<button class="go" data-go="car">Continuer la carrière</button>'; } }
  else if (tour?.d) {
    const c = saveCup(tour.u, w === 0 ? cup2.win(tour.d) : cup2.lose(tour.d)), on = cup2.live(c), far = !!duel; if (c.r > 2) { head = 'Vous remportez le tournoi !'; title = 'Tournoi de doubles'; const R = recOf(); R.cupd = (R.cupd || 0) + 1; localStorage.setItem('ldf.rec', JSON.stringify(R)); } else head = on ? `Victoire, place à la ${ROUNDS[c.r].toLowerCase()}` : `Éliminés en ${ROUNDS[c.r].toLowerCase()}`;
    againT = on ? 'Tour suivant' : 'Nouveau tournoi'; next = far ? `<button class="go" data-go="rematch">${againT}</button><button class="sec" data-go="duo">${on ? 'Voir le tableau' : 'Changer de match'}</button>` : `<button class="go" data-go="tour">${againT}</button>`; }
  else if (tour) { const t = tour; if (w === 0) { t.r++; if (t.r > 2) { head = 'Vous remportez le tournoi !'; title = 'Tournoi Ligne de Fond'; const R = recOf(); R.cups++; localStorage.setItem('ldf.rec', JSON.stringify(R)); dropTour(); next = ''; } else { advance(t); saveTour(t); next = '<button class="go" data-go="draw">Tour suivant</button>'; } } else { head = 'Éliminé en ' + ROUNDS[t.r].toLowerCase(); dropTour(); next = '<button class="go" data-go="tour">Nouveau tournoi</button>'; } }
  const show = () => { mode = 'results'; screen(`<div class="full"><h2>${head}</h2>${note}<p class="lead">${sc} · échange le plus long : ${M.longest} frappes${duel ? ' · ' + tally() : ''}</p><table class="st"><tr><th>${M.pair ? '' : flag(M.p[0].d)}${n(0)}</th><th></th><th>${n(1)}${M.pair ? '' : flag(M.p[1].d)}</th></tr>${rows.map(([l, f]) => { const v = [0, 1].map(i => parseFloat(f(a[i])) || 0), z = v[0] + v[1] || 1; return `<tr><td>${f(a[0])}</td><td class="cmp" style="--a:${v[0] / z * 100}%;--b:${v[1] / z * 100}%">${l}</td><td>${f(a[1])}</td></tr>`; }).join('')}</table><div class="btns">${next}<button class="sec" data-go="home">Accueil</button>${duel ? (foe?.x ? micBtn() : '') + emoBar() : ''}</div></div>`, home, 'results'); micShow(); if (duel) waitLabel(); };
  title ? ceremony(title, show) : show();
}
// ---- my results in every mode: totals and records, and the last matches
function recOf() {
  const R = load('ldf.rec', { w: 0, l: 0 }); if (!R.v) { const H = loadList('ldf.hist'), top = g => Math.max(0, ...H.map(h => +g(h) || 0)); Object.assign(R, { v: 1, top: top(h => h.top?.[0]), long: top(h => h.long), ace: H.reduce((a, h) => a + (+h.ace?.[0] || 0), 0), run: 0, best: 0, cups: 0 }); } return R;
}
const KINDS = ['Match', 'Tournoi', 'Carrière', 'En ligne', 'Double'];
function record(won, sc, a) {
  const R = recOf(); if (won) { R.w++; R.run++; } else { R.l++; R.run = 0; } R.best = Math.max(R.best, R.run); if (!M.pair) { R.top = Math.max(R.top, Math.round(a.top)); R.ace += a.aces; } R.long = Math.max(R.long, M.longest); // the serves of a double are also the partner's
  localStorage.setItem('ldf.rec', JSON.stringify(R));
  const L = loadList('ldf.last'); L.unshift({ t: Date.now(), w: won ? 1 : 0, sc, n: M.pair ? team(1).toLowerCase().replace(/(^|[ '’-])\p{L}/gu, c => c.toUpperCase()) : duel ? foeName() : M.p[1].d.name, c: COURTS.indexOf(M.o.court), k: M.pair ? 4 : duel ? 3 : inCar ? 2 : tour ? 1 : 0 }); localStorage.setItem('ldf.last', JSON.stringify(L.slice(0, 30)));
}
const cells = a => `<div class="recs">${a.map(([k, v]) => `<div><small>${k}</small><b>${v}</b></div>`).join('')}</div>`;
function profile() {
  tour = null; menuCam = 21; rivals(); showcase(); const R = recOf(), C = loadCar(), n = R.w + R.l, L = loadList('ldf.last'), T = C?.titles || [], cups = R.cups + (R.cupd || 0) + T.length;
  const won = [R.cups && `Tournoi Ligne de Fond${R.cups > 1 ? ` (${R.cups} fois)` : ''}`, R.cupd && `Tournoi de doubles${R.cupd > 1 ? ` (${R.cupd} fois)` : ''}`, ...T.map(x => `${car.CAL[x.w].name}, saison ${x.s}`)].filter(Boolean);
  tabbed('prof', `${hub(MINE, 'prof')}${cells([['Matchs', n], ['Victoires', n ? `${R.w} (${Math.round(R.w / n * 100)} %)` : '0'], ['Titres', cups], ['Étoiles', `${allStars()} sur ${DRILLS.length * 3}`]])}
    <h3>Records</h3>${cells([['Meilleure série', R.best ? plural(R.best, 'victoire') : '–'], ['Service', R.top ? `${R.top} km/h` : '–'], ['Échange', R.long ? `${R.long} frappes` : '–'], ['Aces', R.ace]])}
    <div class="links"><button data-go="${C ? 'crank' : 'car'}"><b>Carrière</b><small>${C ? `${nth(car.rankOf(C))} mondial` : 'À commencer'}</small></button><button data-go="train"><b>Défis</b><small>Gagner des étoiles</small></button><button ${friends.length ? 'data-duels="0"' : 'data-go="duo"'}><b>Duels</b><small>${friends.length ? `Contre ${friends[0].n}` : 'Inviter un ami'}</small></button></div>
    ${won.length ? `<h3>Palmarès</h3><ul class="won">${won.map(t => `<li>${icon('tour')}${t}</li>`).join('')}</ul>` : ''}
    <h3>Derniers matchs</h3>${L.length ? `<table class="st hist">${L.slice(0, 12).map(h => `<tr class="${h.w ? 'win' : ''}"><td>${h.w ? 'Victoire' : 'Défaite'}</td><td><b>${h.sc}</b></td><td>${h.n}</td><td>${KINDS[h.k] || ''}</td></tr>`).join('')}</table>` : '<p class="lead">Vos prochains matchs s’afficheront ici.</p>'}`, stage('me', cfg.me, bars(who(cfg.me))), 'mine');
}
// Tournament: eight players, three rounds, kept between sessions
const ROUNDS = ['Quart de finale', 'Demi-finale', 'Finale'], TC = [1, 3, 0];
const loadTour = () => { try { return JSON.parse(localStorage.getItem('ldf.tour')); } catch { return null; } }, saveTour = t => localStorage.setItem('ldf.tour', JSON.stringify(t)), dropTour = () => { localStorage.removeItem('ldf.tour'); tour = null; };
function newTour() { if (cfg.tdbl) { const c = saveCup('', cup2.make({ w: [cfg.me, cfg.pa], f: cfg.fmt, l: cfg.lvl, pool: NUMS.filter(i => i !== cfg.me && i !== cfg.pa), after: cups['']?.n || 0 })); tour = { u: '', d: c }; return draw(); } let o = NUMS.filter(i => i !== cfg.me); for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; } tour = { me: cfg.me, r: 0, fmt: cfg.fmt, lvl: cfg.lvl, rounds: [[cfg.me, ...o.slice(0, 7)]] }; saveTour(tour); draw(); }
function advance(t) { const c = t.rounds.at(-1), st = i => { const p = who(i); return p.spd + p.pow + p.prec + p.srv + p.tch; }, n = [t.me]; for (let i = 2; i < c.length; i += 2) { const a = c[i], b = c[i + 1]; n.push(Math.random() < .5 + (st(a) - st(b)) * .6 ? a : b); } t.rounds.push(n); }
const bracket = (R, mine, show) => `<div class="draw">${[0, 1, 2].map(r => `<div><b>${ROUNDS[r]}</b>${(R[r] || Array(8 >> r).fill(null)).map(i => { if (i === null) return '<p>…</p>'; const [pic, n] = show(i); return `<p class="${i === mine ? 'me' : ''}">${pic}${R[r + 1] && !R[r + 1].includes(i) ? `<s>${n}</s>` : `<span>${n}</span>`}</p>`; }).join('')}</div>`).join('')}</div>`;
const bracket2 = (c, us, pics) => bracket(cup2.rounds(c, force), 0, i => { const p = i ? c.t[i - 1] : pics; return [p.map(face).join(''), (i ? pairName(p) : us).join(' / ')]; }).replace('class="draw"', 'class="draw two"');
function draw2() {
  const c = tour.d; [cfg.me, cfg.pa] = c.w; if (cfg.me === ME) wear(); rivals(); showcase(); dropAsk = false;
  tabbed('tour', `${hub(PLAYS, 'tour')}${kindOf()}<p class="lead">${cupLine(c)}</p>${bracket2(c, pairName(c.w), c.w)}<div class="btns"><button class="go" data-go="tplay">${icon('play')}<span>Jouer</span></button><button class="sec" data-go="tdrop">Abandonner le tournoi</button></div>`, '', 'wide');
}
function draw() {
  if (tour.d) return draw2(); const t = tour; cfg.me = t.me; rivals(); showcase(); dropAsk = false; const col = bracket(t.rounds, t.me, i => [face(i), who(i).name]);
  tabbed('tour', `${hub(PLAYS, 'tour')}${kindOf()}<p class="lead">${ROUNDS[t.r]} contre ${who(t.rounds[t.r][1]).name}, ${COURTS[TC[t.r]].name}</p>${col}<div class="btns"><button class="go" data-go="tplay">${icon('play')}<span>Jouer</span></button><button class="sec" data-go="tdrop">Abandonner le tournoi</button></div>`, '', 'wide');
}
function playTour(intro) { const t = tour; if (t.d) { const c = t.d, v = cup2.rival(c, force); return play(false, { intro, players: [c.w[0], v[0], c.w[1], v[1]].map(who), level: LEVELS[cup2.level(c)], court: COURTS[TC[c.r]], format: FORMATS[Object.keys(FORMATS)[c.f]] }); } play(false, { intro, players: [who(t.me), who(t.rounds[t.r][1])], level: LEVELS[Math.min(3, t.lvl + (t.r === 2 ? 1 : 0))], court: COURTS[TC[t.r]], format: FORMATS[Object.keys(FORMATS)[t.fmt]] }); }

// ================================================================= my own player
const picQ = new Set(); let lookFrom = 'home', part = 0;
const wear = () => { if (!cfg.kit) { cfg.kit = { ...KIT }; save(); } dress(ME, cfg.kit, clean(cfg.name) || 'Moi'); fetchKit(ME); if (!who(ME).pic) picQ.add(ME); };
// What a face needs to be changed arrives a moment after it is chosen: the player is then drawn again.
function fetchKit(i) { const id = who(i).id; if (!ready(id)) loadExtra(id).then(() => { if (!ready(id) || who(i).id !== id) return; picQ.add(i); if (M && venue && M.p.some(p => p.d.id === id && p.d.kit)) setMen(M.p.map(p => p.d)); }); }
function takePics() { for (const i of picQ) { const p = who(i).pic = portrait(who(i)); document.querySelectorAll(`img[data-own="${i}"]`).forEach(e => { e.src = p; }); } picQ.clear(); }
let sitter = null; // the last one is kept, for its shaders
function portrait(d) { // drawn on the game's own canvas, just before the frame that covers it
  const W = 160, sc = new T.Scene(), a = new Athlete(d); sc.background = new T.Color('#3f6a5a'); sc.add(new T.HemisphereLight('#dfeaff', '#8a7462', 1.7)); const sun = new T.DirectionalLight('#fff1dc', 3); sun.position.set(-2.2, 3.4, -3); sc.add(sun, a.root); a.racket.visible = false;
  for (let i = 0; i < 20; i++) a.update({ x: 0, z: 9, vx: 0, vz: 0, ph: 0, prep: 0, h: 1, toss: -2, split: 9, s: null }, 1, [0, 1.6, -6], i ? 1 / 60 : 1); a.root.updateMatrixWorld(true); const h = a.rig.bones[20].getWorldPosition(new T.Vector3()); h.y += .07;
  const c = new T.PerspectiveCamera(19.5, 1, .05, 50); c.position.set(h.x - .32, h.y + .04, h.z - 1.05); c.lookAt(h); a.rig.face[2] = .45; gl.setPixelRatio(2); gl.setSize(W, W, false); gl.render(sc, c);
  const o = document.createElement('canvas'); o.width = o.height = W; const x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(gl.domElement, 0, 0, W, W); sitter?.dispose(); sitter = a; resize(); return o.toDataURL('image/webp', .86);
}
const shirts = {}, shirtOf = (i, k) => shirts[[i, k.t, k.n]] ||= shirtPic(i, COLORS[k.t], COLORS[k.n]);
function anyKit() { const k = cfg.kit, w = won(), d = n => Math.random() * n | 0; for (const n in KIT_MAX) if (!['f', 'one'].includes(n)) k[n] = d(KIT_MAX[n]); k.f = d(PLAYERS.length); k.k = 0; if (d(2)) k.x = 0; if (d(3)) k.v = 0; k.w = 1; while (locked(k.m, w)) k.m = d(PATTERNS.length); if (PLAYERS[k.f].f) { k.d = 1; if (k.c < 3) k.c = 7; } else if (k.c > 6) k.c = 3; while (k.n === k.t) k.n = d(COLORS.length); lockT = ''; }
// The outfits to be won: stars come from the challenges, cups from tournaments
const won = () => ({ stars: allStars(), cups: recOf().cups + (recOf().cupd || 0) + (loadCar()?.titles || []).length }), locked = (i, w = won()) => PATTERNS[i][1] && w[PATTERNS[i][1]] < PATTERNS[i][2];
const lockText = i => { const [n, k, c] = PATTERNS[i], h = won()[k]; return `${n} : ${k === 'stars' ? `${c} étoiles aux défis` : c > 1 ? `${c} tournois gagnés` : 'un tournoi gagné'}. Vous en avez ${h}.`; };
const GEST = { one: ['bh', 'top', -.78, 1, -.38], p: ['fh', 'top', .8, 1, -.38], q: ['fh', 'top', .8, 1, -.38], u: ['serve', 'flat', .22, 2.72, -.4] }; let lpage = 0, lockT = '';
const PARTS = [['Haut', 't'], ['Bas', 'b'], ['Accessoires', 'a'], ['Raquette', 'r'], ['Motif', 'n']];
function look() {
  cfg.me = ME; wear(); save(); PLAYERS.forEach(p => loadExtra(p.id)); menuCam = lpage < 2 ? 24 : 21; showcase(); const k = cfg.kit, P = PLAYERS[k.f], sg = (n, t, names, cls = '') => seg('k_' + n, t, names, k[n]).replace('class="line', `class="line ${cls}`), w = won();
  const body = [() => `${nameField(clean(cfg.name))}<div class="line"><div class="lab"><b>Visage</b></div><div class="pics cast">${PLAYERS.map((p, i) => `<button data-set="k_f:${i}" aria-pressed="${i === k.f}" aria-label="Visage ${i + 1}">${face(num(i))}</button>`).join('')}</div></div>${swatches('k_k', 'Peau', [P.skin, ...SKINS.slice(1)], SKIN_NAMES, k.k).replace('class="sw"', 'class="sw nine"')}`,
    () => `${sg('c', 'Coupe', CUTS, 'grid5')}${swatches('k_h', 'Couleur', HAIRS, HAIR_NAMES, k.h)}${sg('d', 'Barbe', BEARDS, 'grid3')}`,
    () => `${sg('s', 'Taille', SIZES)}${sg('w', 'Carrure', BUILDS)}${sg('x', 'Tête', GEAR)}${sg('v', 'Lunettes', GLASSES)}`,
    () => `<div class="line"><div class="lab"><b>Maillot</b></div><div class="pics six">${PATTERNS.map(([n], i) => locked(i, w) && i !== k.m ? `<button data-lock="${i}" class="lock" aria-label="${n}, à gagner"><img src="${shirtOf(i, k)}" alt=""></button>` : `<button data-set="k_m:${i}" aria-pressed="${i === k.m}" aria-label="${n}"><img src="${shirtOf(i, k)}" alt=""></button>`).join('')}</div><p class="tip" role="status">${lockT || PATTERNS[k.m][0]}</p></div>${seg('lp', 'Couleurs', PARTS.map(p => p[0]), part)}${swatches('k_' + PARTS[part][1], '', COLORS, COLOR_NAMES, k[PARTS[part][1]])}${sg('i', 'Initiales', INITIALS)}`,
    () => `${sg('p', 'Préparation', PREPS)}${sg('q', 'Fin du coup', FINISHES)}${sg('one', 'Revers', ['À deux mains', 'À une main'])}${sg('u', 'Pieds, service', SERVES)}${sg('e', 'Point gagné', CHEERS)}`][lpage]();
  tabbed('look', `${hub(MINE, 'look')}${seg('lk', '', ['Visage', 'Cheveux', 'Allure', 'Tenue', 'Gestes'], lpage).replace('class="line', 'class="line lk')}${body}`, `<div class="stage" data-who="me"><p class="hint">${lpage < 2 ? '' : lpage === 4 ? 'Touchez un geste pour le voir' : 'Touchez le joueur pour le voir frapper'}</p><div class="done"><button class="sec" data-go="lookany">Au hasard</button><button class="go" data-go="lookok">Terminé</button></div></div>`);
  lookOn = true; back = () => { lookOn = false; lookFrom === 'car' ? carScreen() : lookFrom === 'home' ? home() : profile(); };
}

// ================================================================= career
const loadCar = () => { try { const c = JSON.parse(localStorage.getItem('ldf.car')); return c?.v === 1 ? c : null; } catch { return null; } }, saveCar = c => localStorage.setItem('ldf.car', JSON.stringify(c));
const nth = n => n === 1 ? '1er' : n + 'e', FMT = ['Tie-break', '4 jeux', '1 set', '2 sets'], DIF = ['Facile', 'Normal', 'Difficile']; let carNote = '';
const entrant = (c, i) => i === car.ME_ID ? { ...who(ME), ...c.sk } : car.rival(i);
function recap(z) {
  const t = car.CAL[z.w], n = z.champ === car.ME_ID ? 'Vous' : car.rival(z.champ).name, mv = z.rank < z.was ? `Vous montez de la ${z.was}e à la ${z.rank === 1 ? 'première' : z.rank + 'e'} place` : z.rank > z.was ? `Vous passez de la ${z.was === 1 ? 'première' : z.was + 'e'} à la ${z.rank}e place` : `Vous restez ${nth(z.rank)}`;
  return `${z.title ? '' : `${n} remporte ${t.name}. `}${mv}${z.pts ? `, ${z.pts} points gagnés` : ''}.${z.season ? ` La saison ${z.season} est finie !` : ''}`;
}
const carStage = c => `<div class="stage" data-who="me"><div class="who"><div><b>${who(ME).name}</b>${bars({ ...who(ME), ...c.sk })}</div></div></div>`;
function carShow(c) { if (cfg.me !== ME) { cfg.me = ME; save(); } wear(); menuCam = 21; const o = c?.run ? car.rival(car.opponent(c)) : car.rival(0); showcase(o, c ? car.CAL[c.week].court : cfg.court); }
function carScreen() {
  const c = loadCar(); carShow(c); dropAsk = false;
  if (!c) return tabbed('car', `${hub(PLAYS, 'car')}<p class="lead">Partez de la 32e place mondiale et devenez numéro un. Huit tournois par saison, des adversaires de plus en plus forts, et un joueur qui progresse.</p>${nameField(clean(cfg.name))}${seg('cdif', 'Difficulté', DIF, cfg.cdif)}${seg('cfmt', 'Format', FMT, cfg.fmt)}<div class="btns"><button class="go" data-go="cnew">${icon('play')}<span>Commencer</span></button><button class="sec" data-go="look">Créer mon joueur</button></div>`, `<div class="stage" data-who="me"></div>`);
  const S = allStars(); if (S > c.stars) { c.free += S - c.stars; c.stars = S; saveCar(c); }
  const t = car.CAL[c.week], k = car.CATS[t.cat], run = c.run, ok = car.qualified(c), n = run?.rounds.at(-1).length, o = run && car.opponent(c);
  tabbed('car', `${hub(PLAYS, 'car')}${carNote ? `<p class="warn note">${carNote}</p>` : ''}<div class="recs">${[['Classement', nth(car.rankOf(c))], ['Points', car.ranking(c).find(r => r.i === car.ME_ID).pts], ['Titres', c.titles.length], ['Matchs', `${c.w} – ${c.l}`]].map(([a, b]) => `<div><small>${a}</small><b>${b}</b></div>`).join('')}</div>
    <div class="event">${courtPic(t.court)}<div><small>Saison ${c.season} · Semaine ${c.week + 1} sur ${car.CAL.length} · ${k.name}</small><b>${t.name}</b><small>${run ? `${car.roundName(n)} contre ${car.rival(o).name}, ${nth(car.rankOf(c, o))} mondial` : ok ? `${COURTS[t.court].name} · ${k.pts.at(-1)} points au vainqueur` : `Réservée aux huit premiers du classement. Vous êtes ${nth(car.rankOf(c))}.`}</small></div></div>
    <div class="links"><button data-go="cup"><b>Progression</b><small>${c.free ? `${plural(c.free, 'point')} à répartir` : 'Vos qualités'}</small></button><button data-go="crank"><b>Classement</b><small>Les 32 joueurs</small></button><button data-go="look"><b>Mon joueur</b><small>Visage et tenue</small></button></div>
    ${seg('cdif', 'Difficulté', DIF, c.dif)}${seg('cfmt', 'Format', FMT, c.fmt)}
    <div class="btns">${run ? `<button class="go" data-go="cplay">${icon('play')}<span>Jouer</span></button><button class="sec" data-go="cdraw">Tableau</button>` : ok ? `<button class="go" data-go="center">${icon('play')}<span>Participer</span></button><button class="sec" data-go="crest">Se reposer (+2 points)</button>` : `<button class="go" data-go="crest">Saison suivante</button>`}</div>`, carStage(c));
}
function carStart() { wear(); const c = car.newCareer(cfg.cdif, cfg.fmt); saveCar(c); carNote = ''; carScreen(); }
const sub = (title, body, foot) => { tabbed('car', `<h2><button class="bk" data-go="car" aria-label="Retour">${icon('left')}</button>${title}</h2>${body}${foot ? `<div class="btns">${foot}</div>` : ''}`, '', 'wide'); back = carScreen; };
function carDraw() {
  const c = loadCar(); if (!c?.run) return carScreen(); carShow(c); const L = c.run.rounds.at(-1), t = car.CAL[c.week], nm = i => `<span class="${i === car.ME_ID ? 'me' : ''}">${i === car.ME_ID ? who(ME).name : car.rival(i).name}<small>${nth(car.rankOf(c, i))}</small></span>`;
  sub(car.roundName(L.length), `<p class="lead">${t.name}, ${COURTS[t.court].name}</p><div class="pairs">${L.map((a, i) => i % 2 ? '' : `<div>${nm(a)}<i>contre</i>${nm(L[i + 1])}</div>`).join('')}</div>`, `<button class="go" data-go="cplay">${icon('play')}<span>Jouer</span></button>`);
}
function carPlay() { const c = loadCar(); if (!c?.run) return carScreen(); wear(); cfg.me = ME; const o = car.opponent(c); play(false, { car: true, intro: true, ranks: [car.rankOf(c), car.rankOf(c, o)], players: [entrant(c, car.ME_ID), car.rival(o)], level: car.level(c.s[o], c.dif), court: COURTS[car.CAL[c.week].court], format: FORMATS[Object.keys(FORMATS)[c.fmt]] }); }
function carRank() {
  const c = loadCar(); if (!c) return carScreen(); sub('Classement', `<table class="st rank">${car.ranking(c).map((r, i) => { const d = entrant(c, r.i); return `<tr class="${r.i === car.ME_ID ? 'win' : ''}"><td>${i + 1}</td><td>${d.name}</td><td>${d.c}</td><td>${r.pts}</td></tr>`; }).join('')}</table>${c.titles.length ? `<h3>Vos titres</h3><p class="lead">${c.titles.map(x => `${car.CAL[x.w].name} (saison ${x.s})`).join(', ')}</p>` : ''}`, `<p>Points des huit derniers tournois. Meilleur classement : ${nth(c.best)}.</p>`); $('.rank .win')?.scrollIntoView({ block: 'center' });
}
function carSkills() {
  const c = loadCar(); if (!c) return carScreen(); sub('Progression', `<p class="lead">${c.free ? `${plural(c.free, 'point')} à répartir.` : 'Aucun point à répartir.'} Vous en gagnez à chaque match, à chaque titre et avec les étoiles des défis.</p><div class="skills">${car.SKILLS.map(([k, n]) => `<div><b>${n}</b><i style="--v:${c.sk[k] * 100}%"></i><span>${Math.round(c.sk[k] * 100)}</span><button data-sk="${k}" aria-label="Améliorer ${n}"${c.free && c.sk[k] < car.TOP ? '' : ' disabled'}>+</button></div>`).join('')}</div>`, `<button class="go" data-go="car">Terminé</button><button class="sec" data-go="cdrop">Recommencer la carrière</button>`);
}

// ================================================================= training challenges
const bests = () => load('ldf.def', {}), allStars = () => { const b = bests(); return DRILLS.reduce((a, D) => a + starsFor(D, b[D.id] || 0), 0); };
const flat = (g, o) => { const m = new T.Mesh(g, new T.MeshBasicMaterial({ color: '#dcea4a', transparent: true, opacity: o, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = .014; m.visible = false; props.add(m); return m; };
const tDisc = flat(new T.CircleGeometry(1, 40), .4), tEdge = flat(new T.RingGeometry(.94, 1, 48), .95), tCore = flat(new T.RingGeometry(.44, .5, 40), .8), tZone = flat(new T.PlaneGeometry(1, 1), .3);
function hideTarget() { tDisc.visible = tEdge.visible = tCore.visible = tZone.visible = false; }
function newTarget() {
  hideTarget(); tZone.position.x = 0; tZone.material.opacity = .3; const t = drill.target = drill.D.aim(drill.i, dare ? drawOf(dare.sd, drill.i) : Math.random, M.boxSide); if (!t) return;
  if (t.r) for (const m of [tDisc, tEdge, tCore]) { m.visible = m !== tCore || drill.D.id === 'cibles'; m.position.x = t.x; m.position.z = t.z; m.scale.set(t.r, t.r, 1); } else { tZone.visible = true; tZone.position.z = -(t.z0 + t.z1) / 2; tZone.scale.set(8.23, t.z1 - t.z0, 1); }
}
function startDrill(id) { const D = DRILLS.find(x => x.id === id); tour = null; play(D.opt?.practice !== false, { ...D.opt, drill: { D, i: 0, pts: 0, done: false }, level: LEVELS[1], ...(D.opt?.serve ? { human: [true, true] } : {}) }); }
function drillBall() {
  const { D } = drill, p = drillScore(D, M, drill.target); if (p === null) { say('Let', '', 700); pauseAfter = .9; return; }
  const was = starsFor(D, drill.pts); drill.i++; drill.pts += p; const star = starsFor(D, drill.pts) > was; drill.done = D.n ? drill.i >= D.n : !p; pauseAfter = drill.done ? 1.6 : D.n ? .95 : .35;
  say(star ? 'Une étoile !' : !D.n ? p ? String(drill.pts) : 'Terminé' : p ? '+' + p : 'Raté', p === 2 ? 'En plein dans le mille' : '', drill.done ? 1500 : 800); if (star) { cheer = .8; snd.applause(.8); buzz(60); } else p ? snd.ui(true) : snd.ooh(); board();
}
function drillEnd() {
  const { D, pts } = drill, b = bests(), was = b[D.id] || 0, n = starsFor(D, pts), up = n - starsFor(D, was); if (pts > was) { b[D.id] = pts; localStorage.setItem('ldf.def', JSON.stringify(b)); } mode = 'results'; $('#hud').hidden = true; hideTarget(); $('#after').innerHTML = ''; if (n) snd.applause(n / 3);
  const nx = D.stars.find(s => pts < s); screen(`<div class="full mid"><h2>${D.name}</h2><div class="bigstars">${starRow(n)}</div><p class="score"><b>${pts}</b> ${pts > 1 ? 'points' : 'point'}</p><p class="lead">${pts > was && was ? `Nouveau record, l’ancien était de ${was}. ` : was ? `Record : ${Math.max(was, pts)}. ` : ''}${nx ? `Prochaine étoile à ${nx} points.` : 'Défi réussi à la perfection !'}${up > 0 && loadCar() ? ` ${plural(up, 'point')} de progression en plus pour votre carrière.` : ''}</p><div class="btns"><button class="go" data-go="dagain">Rejouer</button><button class="sec" data-go="dnext">Défi suivant</button><button class="sec" data-go="train">Autres défis</button></div></div>`, () => GO.train(), 'results');
}

// ================================================================= challenges with a friend
const dropDare = () => { if (!dare) return; dare = null; drill = null; hideTarget(); };
// first: 0 = I serve first. Looks differ, qualities do not: both play with the same.
function startDare(id, g, mine, his, first, court, sp, sd) {
  tour = series = null; gameId = id; nready = false; duo = 'lobby'; cfg.me = mine; const W = DARES[g], D = W.D, two = [{ ...who(mine), ...EVEN, name: myName() }, { ...who(his), ...EVEN, name: foeName() }];
  const o = { players: two, level: LEVELS[g === 3 ? 0 : 1], court: COURTS[court], dare: { g, i: 0, pts: 0, best: 0, top: 0, v: 0, sp, sd, done: false, told: false, was: duoOf(foe?.u, foe?.n).co || 0 } };
  if (D) { play(D.opt?.practice !== false, { ...o, ...D.opt, drill: { D, i: 0, pts: 0, done: false } }); const e = $('#netmsg'); e.innerHTML = ''; e.dataset.t = ''; }
  else { play(false, { ...o, duel: id, first, host: !!room?.host, human: [true, true], format: LONG }); duel.speed = sp; }
  roomSend(); say(`Défi « ${W.name} »`, g === 1 ? `${first === 0 ? 'À vous de servir' : `${foeName()} sert`}. Gardez la balle en jeu` : g === 2 ? 'Visez le cercle avec le stick' : 'À vous de servir. Visez les bords', 3000); micShow(); buzz(80); snd.applause(.5);
}
function dareBoard() {
  const { g, i, pts, best, was } = dare, n = DARES[g].n; if (g === 1) return `<table><tr><td class="n">Échange</td><td>${Math.min(i + 1, n)} / ${n}</td><td class="p">${M.phase === 'over' ? strokes({ ...M.end, rally: M.rally }) : M.rally}</td></tr></table><div class="goal">${best ? `Meilleur : ${best}` : was ? `Record : ${was}` : 'Ensemble'}</div>`;
  const F = dare.far; return `<table>${[[M.p[0].d, i, pts], [M.p[1].d, F?.i || 0, F?.p || 0]].map(([d, a, p]) => `<tr><td class="n">${flag(d)}${tag(d)}</td><td>${a} / ${n}</td><td class="p">${p}</td></tr>`).join('')}</table>`;
}
function dareHit(d) { if (dare.g > 1) { if (d.who === 0) dare.v = d.speed; return; } board(); if (M.rally % 10 === 0) { cheer = .7; snd.applause(.7); buzz(40); } }
function longBall(d) {
  $('#after').innerHTML = emoBar(); const n = strokes(d); pauseAfter = 1.7; if (d.kind !== 'point') { say(d.kind === 'let' ? 'Let' : 'Faute', d.kind === 'let' ? 'Service à remettre' : '', 1100); return board(); }
  if (n < 2) { say(d.why === 'Double faute' ? 'Double faute' : 'Trop court', 'Cet essai ne compte pas', 1500); return board(); }
  const more = n > dare.best; dare.i++; dare.best = Math.max(n, dare.best); dare.done = dare.i >= DARES[1].n; if (dare.done) pauseAfter = 2.2; cheer = clamp(n / 25, .2, 1); snd.applause(cheer);
  say(`${n} frappes`, n > dare.was && dare.was && more ? 'Nouveau record !' : more && dare.i > 1 ? 'Votre meilleur échange' : '', 1700); board();
}
function keepDare(f) { const o = foeName(), key = foe?.u || o, D = load('ldf.duo', {}), k = D[key] ||= D[o] || { w: 0, l: 0 }; if (key !== o) delete D[o]; f(k); localStorage.setItem('ldf.duo', JSON.stringify(D)); return k; }
const dareBtns = again => `<div class="btns">${again ? '<button class="go" data-go="rematch">Rejouer</button>' : ''}<button class="${again ? 'sec' : 'go'}" data-go="duo">Autre jeu</button><button class="sec" data-go="home">Accueil</button>${foe?.x && room ? micBtn() : ''}${room ? emoBar() : ''}</div>`;
function longEnd() {
  mode = 'results'; $('#hud').hidden = true; $('#after').innerHTML = ''; M.score.winner = 0; const { best, was } = dare, st = DARES[1].stars, n = st.filter(s => best >= s).length, nx = st.find(s => best < s); keepDare(k => { k.co = Math.max(k.co || 0, best); }); snd.applause(Math.max(.4, n / 3)); againT = 'Rejouer';
  screen(`<div class="full mid"><h2>Le plus long échange</h2><div class="bigstars">${starRow(n)}</div><p class="score"><b>${best}</b> frappes avec ${foeName()}</p><p class="lead">${best > was ? was ? `Nouveau record, l’ancien était de ${was}. ` : 'Votre premier record ensemble. ' : `Votre record : ${was}. `}${nx ? `Prochaine étoile à ${nx}.` : 'Défi réussi à la perfection !'}</p>${dareBtns(true)}</div>`, () => GO.home(), 'results'); micShow(); waitLabel();
}
function dareBall() {
  const { D } = drill, p = drillScore(D, M, drill.target); if (p === null) { say('Let', '', 700); pauseAfter = .9; return; }
  drill.i = ++dare.i; dare.pts += p; if (dare.g === 3 && p) dare.top = Math.max(dare.top, Math.min(400, Math.round(dare.v))); dare.done = dare.i >= D.n; pauseAfter = dare.done ? 1.5 : dare.g === 3 ? 1.3 : .95;
  say(p ? dare.g === 3 ? 'Ace !' : '+' + p : M.end.kind === 'fault' ? 'Faute' : M.end.why === 'Rendu' ? 'Rendu' : 'Raté', dare.g === 3 && p ? `${Math.round(dare.v)} km/h` : p === 2 ? 'En plein dans le mille' : '', dare.done ? 1400 : 900); p ? (snd.ui(true), cheer = .3 * p) : snd.ooh(); board(); roomSend();
}
function dareEnd() { mode = 'results'; $('#hud').hidden = true; hideTarget(); $('#after').innerHTML = ''; againT = 'Rejouer'; dareScreen(); }
/** The result, or the wait for it: drawn again each time the friend moves on. gone: they left. */
function dareScreen(gone = false) {
  const W = DARES[dare.g], o = foeName(), F = dare.far; gone ||= foe?.id > gameId || foe?.id === gameId && !foe.vs; const v = F || { i: 0, p: 0, t: 0 }, over = !!F?.e || gone || dare.told, w = gone && !v.e ? 0 : verdict({ p: dare.pts, t: dare.top }, v);
  if (over && !dare.told) { dare.told = true; dare.w = w; dare.quit = gone && !v.e; if (!dare.quit) { const k = keepDare(k => { if (w === 0) k.cw = (k.cw || 0) + 1; if (w === 1) k.cl = (k.cl || 0) + 1; }); dare.sum = [k.cw || 0, k.cl || 0]; } snd.applause(w === 0 ? 1 : .5); if (w === 0) buzz(120); }
  const head = !over ? `${o} termine son défi` : dare.quit ? `${o} a quitté le défi` : dare.w < 0 ? 'Égalité !' : dare.w ? `${o} remporte le défi` : 'Vous remportez le défi !', best = t => t ? `, le plus rapide à ${t} km/h` : '';
  screen(`<div class="full mid"><h2>${head}</h2><div class="versus">${face(cfg.me)}<b>Vous</b><strong>${dare.pts} – ${v.p}</strong><b>${o}</b>${face(foe?.p ?? 0)}</div><p class="lead">${!over ? `Encore ${plural(W.n - v.i, W.n === 12 ? 'balle' : 'service')} à jouer pour ${o}.` : dare.g === 3 ? `${plural(dare.pts, 'ace')} pour vous${best(dare.top)}. ${plural(v.p, 'ace')} pour ${o}${best(v.t)}.` : `Défi « ${W.name} », ${W.n} balles chacun.`}${dare.sum ? ` Défis gagnés : vous ${dare.sum[0]}, ${o} ${dare.sum[1]}.` : ''}</p>${over ? dareBtns(!dare.quit) : `<div class="btns"><button class="sec" data-go="duo">Quitter le défi</button>${foe?.x ? micBtn() : ''}${emoBar()}</div>`}</div>`, () => GO.home(), 'results'); micShow(); if (over) waitLabel();
}

// ================================================================= the first lessons
const device = () => inp.pad ? 'pad' : inp.touch ? 'touch' : 'keys';
function coach() {
  const { i, k, done } = lesson, L = LESSONS[i], w = L.want(Math.min(k, L.n - 1)); lesson.dev = device(); document.body.dataset.hint = done ? '' : L.hint(w);
  return `<div class="coach"><small>Leçon ${i + 1} sur ${LESSONS.length}</small><b>${L.name}</b><p>${lesson.dev === 'touch' ? sided(L.text(w).touch, padOf().l) : L.text(w)[lesson.dev]}</p><div><span class="dots" aria-label="${k} sur ${L.n}">${Array.from({ length: L.n }, (_, j) => `<i class="${j < k ? 'on' : ''}"></i>`).join('')}</span><button data-act="lskip">${i + 1 < LESSONS.length ? 'Leçon suivante' : 'Terminer'}</button></div></div>`;
}
function startLesson(i, k = 0) { const L = LESSONS[i]; tour = null; play(!L.opt, { ...L.opt, lesson: { i, k, done: false, wait: 0, type: '' }, level: LEVELS[0] }); M.o.assist = true; M.o.timing = false; lessonTarget(); }
function lessonTarget() {
  hideTarget(); board(); const L = LESSONS[lesson.i], w = L.want(lesson.k); if (lesson.done) return;
  if (L.id === 'move') for (const m of [tDisc, tEdge]) { m.visible = true; m.position.x = w.x; m.position.z = w.z; m.scale.set(.9, .9, 1); }
  if (L.id === 'aim') { tZone.visible = true; tZone.position.x = w * 2.1; tZone.position.z = -8; tZone.scale.set(3.7, 7, 1); tZone.material.opacity = .5; }
}
function lessonStep(ok) {
  const L = LESSONS[lesson.i]; if (!ok) return say('Presque', L.miss, 1400); lesson.k++; lesson.done = lesson.k >= L.n; snd.ui(true); if (lesson.done) { cheer = .7; snd.applause(.7); buzz(60); say('Bravo !', '', 1300); } else say(`${lesson.k} sur ${L.n}`, '', 800); lessonTarget();
}
function lessonBall(d) { if (lesson.done) return; if (d.kind === 'let') { pauseAfter = .9; return say('Filet', 'Service à remettre', 900); } const L = LESSONS[lesson.i]; if (L.ok) lessonStep(L.ok(M, d, lesson.type, L.want(lesson.k))); lesson.type = ''; pauseAfter = lesson.done ? 1.4 : 1.2; }
function tickLesson(dt) {
  if (lesson.dev !== device()) board(); const L = LESSONS[lesson.i]; if (L.id !== 'move') return; M.phaseT = 0; // the machine waits
  if (lesson.done) { if ((lesson.wait += dt) > 1.4) nextLesson(); return; } const p = M.p[0], w = L.want(lesson.k); if (Math.hypot(p.x - w.x, p.z - w.z) < .9) lessonStep(true);
}
function nextLesson() {
  if (lesson.i + 1 < LESSONS.length) return startLesson(lesson.i + 1); cfg.learnt = 1; save(); lesson = null; hideTarget(); document.body.dataset.hint = ''; mode = 'results'; $('#hud').hidden = true; $('#after').innerHTML = ''; $('#msg').classList.remove('on'); snd.applause(1);
  screen(`<div class="full mid"><h2>À vous de jouer !</h2><p class="lead">Vous connaissez l’essentiel. Les leçons restent disponibles dans Jouer, Entraînement.</p><div class="btns"><button class="go" data-go="now">${icon('play')}<span>Premier match</span></button><button class="sec" data-go="train">Essayer les défis</button><button class="sec" data-go="home">Accueil</button></div></div>`, home, 'results');
}

// ================================================================= entrance and prize-giving
let intro = null, cup = null; const WALK = 2.7, END = 1.5;
function startIntro() { intro = { t: 0, n: -1, ph: [0, 0], at: M.p.map(p => ({ x: p.x, z: p.z })) }; mode = 'intro'; $('#hud').hidden = true; $('#intro').hidden = false; snd.applause(.6); }
const introCam = () => intro.n === 0 ? 21 : intro.n === 1 ? 22 : cfg.cam;
function tickIntro(s, dt) {
  const I = intro; I.t += dt; const n = Math.min(2, Math.floor(I.t / WALK)); ballM.visible = trail.visible = false; if (I.t > WALK * 2 + END) return endIntro();
  if (n !== I.n) { I.n = n; camSnap = true; const d = n < 2 && M.p[n].d, duoI = M.pair && n < 2, rk = d && M.o.ranks?.[n], sty = d && !d.kit ? { complet: 'Joueur complet', serveur: 'Grand serveur', lifteur: 'Roi du lift', attaquant: 'Attaque à tout-va', contreur: 'Intraitable en défense', volleyeur: 'Artiste de la volée' }[d.style] : '';
    $('#intro').innerHTML = n < 2 ? `<div class="card" style="--c:${d.look?.top || d.top}">${duoI ? '' : flag(d)}<b></b><small>${duoI ? side(n).map(flag).join(' ') : [rk && nth(rk) + ' mondial', d.c, sty].filter(Boolean).join(' · ')}</small></div><p>Touchez pour passer</p>` : `<div class="card end"><b></b><small>${M.o.court.name}</small></div>`; $('#intro b').textContent = n < 2 ? full(n) : `${spoken(0)} – ${spoken(1)}`; if (n === 1) snd.applause(.5); }
  s.p.forEach((p, i) => { const k = i & 1, g = k ? -1 : 1, u = I.t - k * WALK, v = 1.35, left = Math.max(0, WALK - .75 - Math.max(0, u)) * v; p.toss = -2; p.prep = 0; const at = M.pair && I.n < 2 ? { x: (i > 1 ? 1 : -1) * .75, z: g * 12 } : I.at[i]; p.x = at.x; p.z = at.z + g * left; if (u > 0 && left > 0) { p.vz = -g * v; I.ph[i] += v * dt; } p.vx = 0; p.ph = I.ph[i]; p.mood = u > WALK - .8 && u < WALK && !k ? 1 : 0; });
}
function endIntro() { if (mode !== 'intro') return; intro = null; $('#intro').hidden = true; $('#hud').hidden = false; mode = 'play'; camSnap = true; M.phaseT = 0; const sv = M.server, nm = M.p[sv].d.name.split(' ').at(-1); if (M.pair) turnToServe(); else if (sv === 0) say('À vous de servir', inp.touch && !inp.pad ? 'Maintenez un coup, relâchez dans le repère' : 'Maintenez un coup, frappez dans le repère', 2600); call(`${nm} au service. Jouez !`, 100); }
const gold = new T.MeshStandardMaterial({ color: '#e8b53a', metalness: .55, roughness: .28, emissive: '#6a4408', emissiveIntensity: .35, side: T.DoubleSide }), cupM = new T.Group();
cupM.add(new T.Mesh(new T.LatheGeometry([[0, 0], [.085, 0], [.085, .035], [.03, .055], [.02, .12], [.045, .15], [.11, .2], [.135, .29], [.14, .37], [.15, .385], [.13, .375], [.1, .22], [0, .18]].map(p => new T.Vector2(...p)), 32), gold)); for (const g of [-1, 1]) { const h = new T.Mesh(new T.TorusGeometry(.062, .011, 8, 20, Math.PI * 1.15), gold); h.position.set(g * .125, .28, 0); h.rotation.z = g > 0 ? -Math.PI * .57 : Math.PI * .42; cupM.add(h); } cupM.traverse(o => { o.castShadow = true; }); cupM.visible = false; props.add(cupM); const cupB = cupM.clone(); props.add(cupB); // in a double, one each
const CF = 170, conf = new T.InstancedMesh(new T.PlaneGeometry(.055, .035), new T.MeshBasicMaterial({ side: T.DoubleSide }), CF), cfO = new T.Object3D(); conf.frustumCulled = false; conf.visible = false; for (let i = 0; i < CF; i++) conf.setColorAt(i, new T.Color(COLORS[[7, 8, 0, 4, 10, 6][i % 6]])); props.add(conf);
function ceremony(name, then) {
  cup = { t: 0, then, f: Array.from({ length: CF }, () => [Math.random() * 7 - 3.5, 2 + Math.random() * 5, Math.random() * 5 - 2.5, Math.random() * 6, .6 + Math.random() * .7]) }; mode = 'cup'; camSnap = true; $('#hud').hidden = true; conf.visible = cupM.visible = true; men[0].racket.visible = false; cupB.visible = M.pair; if (M.pair) men[2].racket.visible = false; snd.applause(1); buzz(200);
  screen('<div class="cupbox"><h1></h1><p></p><button class="go" data-go="cupok">Continuer</button></div>', () => endCup(), 'cup'); $('.cupbox h1').textContent = M.pair ? M.p[0].d.f && M.p[2].d.f ? 'Championnes !' : 'Champions !' : M.p[0].d.f ? 'Championne !' : 'Champion !'; $('.cupbox p').textContent = name;
}
function tickCup(s, dt) {
  const C = cup; C.t += dt; if (Math.floor(C.t / 3.4) !== Math.floor((C.t - dt) / 3.4) && C.t < 14) snd.applause(.8); ballM.visible = trail.visible = false; s.b = [Math.sin(time) * 2, 1.7, 0];
  for (const [i, g] of M.pair ? [[0, cupM], [2, cupB]] : [[0, cupM]]) { const x = M.pair ? (i ? .62 : -.62) : 0, h = men[i].hs; Object.assign(s.p[i], { x, z: 8.5, vx: 0, vz: 0, prep: 0, toss: -2, s: null, mood: 2 }); g.position.set(x, 1.80 * h + Math.sin(time * 2.4 + i) * .012, 8.5 - .2 * h); g.rotation.y = Math.sin(time * .8 + i) * .15; }
  C.f.forEach((f, i) => { f[1] -= dt * f[4]; if (f[1] < .02) f[1] = 6; cfO.position.set(f[0] + Math.sin(time * 1.3 + f[3]) * .25, f[1], 8.5 + f[2]); cfO.rotation.set(time * 3 * f[4] + f[3], f[3], time * 2 + f[3]); cfO.updateMatrix(); conf.setMatrixAt(i, cfO.matrix); }); conf.instanceMatrix.needsUpdate = true;
}
function endCup() { if (!cup) return; const { then } = cup; cup = null; conf.visible = cupM.visible = cupB.visible = false; men.forEach(m => { m.racket.visible = true; }); camSnap = true; then(); }

const GO = {
  ...NGO,
  home: () => { if (duel || dare) leaveRoom(); home(); }, quick: () => { tour = null; setup('quick'); }, train: () => { tour = null; setup('train'); }, tres: () => { if (cfg.tdbl ? !cup2.live(cups['']) : !loadTour()) cfg.tdbl = 1 - cfg.tdbl; GO.tour(); }, tour: () => { tour = !cfg.tdbl ? loadTour() : cup2.live(cups['']) ? { u: '', d: cups[''] } : null; tour ? draw() : setup('tour'); }, opts: options, help: () => { optTab = 'cmd'; options(); }, prof: profile, play: () => GO[PLAYS.some(p => p[0] === cfg.pk) ? cfg.pk : 'quick'](), learn: () => startLesson(0),
  now: () => play(false, { intro: true }), start: () => setupKind === 'tour' ? newTour() : play(setupKind === 'train', { intro: setupKind === 'quick' }), tplay: () => playTour(true), draw,
  car: () => { tour = null; carScreen(); }, cnew: carStart, center: () => { const c = loadCar(); car.enter(c); saveCar(c); carNote = ''; carDraw(); }, cdraw: carDraw, cplay: carPlay, crest: () => { const c = loadCar(); carNote = recap(car.rest(c)); saveCar(c); carScreen(); }, crank: carRank, cup: carSkills, cdrop: () => { if (!dropAsk) { dropAsk = true; $('[data-go=cdrop]').textContent = 'Tout effacer ?'; return; } localStorage.removeItem('ldf.car'); carNote = ''; carScreen(); },
  look: () => { if (tab !== 'look') lookFrom = tab; if (!cfg.kit) cfg.kit = { ...KIT, f: cfg.me === ME ? KIT.f : rowOf(cfg.me) }; look(); }, lookok: () => back?.(), lookany: () => { anyKit(); save(); look(); }, padset: () => padScreen(options), padok: () => back?.(), padreset: () => { const l = padOf().l; cfg.pad = { l }; save(); applyPad(); padScreen(); }, cupok: () => endCup(), dagain: () => startDrill(drill.D.id), dnext: () => startDrill(DRILLS[(DRILLS.indexOf(drill.D) + 1) % DRILLS.length].id),
  tdrop: () => { if (!dropAsk) { dropAsk = true; $('[data-go=tdrop]').textContent = 'Confirmer l’abandon'; return; } if (tour?.d) { saveCup('', cup2.lose(tour.d)); tour = null; } else dropTour(); setup('tour'); },
  camset: () => camScreen(scr === 'pause' ? () => { mode = 'play'; pause(); } : options), camok: () => back?.(), camreset: () => { delete cfg.cams?.[cfg.cam]; save(); camScreen(); },
  upd: () => { if (!upd) askVersion(true); updScreen(); }, get: () => nat?.update ? nat.update() : window.open(APK),
  film: () => startFilm(), fnext: () => filmTo(film.i + 1),
  aide: openHelp, visit: () => { home(); guide.start(VISIT); },
  back: () => back?.(), resume, restart: () => lesson ? startLesson(lesson.i) : drill ? startDrill(drill.D.id) : tour ? playTour() : play(false), again: () => play(false),
};
const ACT = { mic: () => voice?.toggle(), cam: () => { cfg.cam = (cfg.cam + 1) % CAMS.length; save(); say(CAMS[cfg.cam].n, '', 700); }, pause, replay: () => openReplay(false), slow: () => openReplay(true), close: openClose, lskip: () => nextLesson(), skip: () => { if (M.phase === 'over') pauseAfter = 0; } };
document.addEventListener('click', e => {
  snd.unlock(); const b = e.target.closest('button'); if (!b) return; const d = b.dataset; document.querySelectorAll('.nav').forEach(x => x.classList.remove('nav'));
  if (d.go) { snd.ui(true); GO[d.go](); } else if (d.set) { const [k, v] = d.set.split(':'); set(k, +v); } else if (d.tn) { snd.ui(false); const [k, v] = d.tn.split(':'); stepTune(k, +v); } else if (d.camk) { cfg.cam = +d.camk; save(); snd.ui(false); camScreen(); } else if (d.lock) { snd.ui(false); lockT = lockText(+d.lock); look(); } else if (d.pd) { snd.ui(false); const [k, v] = d.pd.split(':'); setPad(k, padOf()[k] + v * 10); } else if (d.key) key(d.key); else if (d.drill) { snd.ui(true); startDrill(d.drill); } else if (d.sk) { const c = loadCar(); snd.ui(car.train(c, d.sk)); saveCar(c); carSkills(); } else if (d.inv) { snd.ui(true); duelsOf = null; invite(+d.inv); } else if (d.duels) { snd.ui(true); duelsOf = +d.duels; forget = false; duoErr = ''; duoScreen(); } else if (d.cat) { cat = d.cat; snd.ui(false); aide(); } else if (d.q !== undefined) { ques = d.q; demo = -1; snd.ui(!!ques); aide(); $('.aide').scrollTop = 0; } else if (d.demo) { demo = +d.demo; snd.ui(true); aide(); showStroke(true, DEMOS[demo][2]); } else if (d.show) { snd.ui(true); const Q = findQ(ques); home(); guide.start(Q.show); } else if (d.try) { snd.ui(true); startLesson(+d.try); } else if (d.em) sendEmo(+d.em); else if (d.help) { helpTab = d.help; snd.ui(false); options(); } else if (d.opt) { optTab = d.opt; snd.ui(false); options(); const p = $('#screen .pane,#screen .full'); p.scrollTop = 0; } else if (d.inc) change(d.inc, 1); else if (d.dec) change(d.dec, -1); else if (d.act) ACT[d.act](); else if (d.rp) rpDo(d.rp);
});
addEventListener('pointerdown', e => { snd.unlock(); if (e.pointerType === 'touch') inp.pad = false; }, true);

// On the 3D player: a tap plays a stroke, a swipe brings the next player.
let sw = null;
document.addEventListener('pointerdown', e => { const st = !e.target.closest('button') && e.target.closest('.stage'); sw = st ? { x: e.clientX, y: e.clientY, k: st.dataset.who } : null; });
document.addEventListener('pointerup', e => { if (!sw) return; const { x, y, k } = sw, dx = e.clientX - x; sw = null; if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - y)) change(k, dx < 0 ? 1 : -1); else if (Math.hypot(dx, e.clientY - y) < 14) showStroke(true); });

// Focus for pads and keyboards: the nearest button in the direction pressed
function nav(k) {
  const bs = [...document.querySelectorAll('#invite button, #screen button:not(:disabled)')]; if (!bs.length) return false; const cur = bs.find(b => b.classList.contains('nav'));
  if (k === 'ok') { if (!cur) return false; cur.click(); return true; }
  let to = cur ? null : $('#screen .go') || bs[0]; if (cur) {
    const a = cur.getBoundingClientRect(), hz = k === 'left' || k === 'right', sg = k === 'right' || k === 'down' ? 1 : -1; let best = 1e9;
    for (const b of bs) { if (b === cur) continue; const q = b.getBoundingClientRect(), d = hz ? (sg > 0 ? q.left - a.right : a.left - q.right) : sg > 0 ? q.top - a.bottom : a.top - q.bottom; if (d < -6) continue; const gap = hz ? Math.max(0, q.top - a.bottom, a.top - q.bottom) : Math.max(0, q.left - a.right, a.left - q.right), mid = hz ? Math.abs(q.top + q.bottom - a.top - a.bottom) : Math.abs(q.left + q.right - a.left - a.right), c = d + gap * 3 + mid * .08; if (c < best) { best = c; to = b; } } }
  if (to) { cur?.classList.remove('nav'); to.classList.add('nav'); to.scrollIntoView({ block: 'nearest' }); snd.ui(false); } return true;
}
handlers.ui = (k, pad, stick) => {
  snd.unlock();
  if (guide.on) { if (k === 'back') guide.stop(); else if (!stick && ['ok', 'right', 'down', 'rb'].includes(k)) guide.go(); return true; }
  if (mode === 'intro') { if (!stick) endIntro(); return true; }
  if (mode === 'replay' && rp?.auto) { if (!stick) endAuto(); return true; }
  if (mode === 'replay') { const m = { ok: 'play', back: 'quit', replay: 'quit', slow: 'quit', rb: 'slowmo', up: 'rup', down: 'rdown', left: 'cleft', right: 'cright', cam: 'cam' }[k]; if (!ccView && k === 'lb' && M.end.close) { rp = fr = null; mode = 'play'; openClose(); return true; } if (ccView) { if (rp.shown || k === 'back') closeReplay(); } else if (m && !stick) rpDo(m); return true; }
  if (scr) { if (k === 'back') { back?.(); return true; } if (['up', 'down', 'left', 'right', 'ok'].includes(k)) return nav(k); if ((k === 'lb' || k === 'rb') && $('.rail')) { const i = TABS.findIndex(t => t[0] === tabOf(tab)), n = TABS.length; snd.ui(true); GO[TABS[(i + (k === 'rb' ? 1 : n - 1)) % n][0]](); } if (k === 'pause' && scr === 'pause') resume(); return true; }
  if (mode !== 'play') return false; if (k === 'pause' || k === 'back' && !pad) { pause(); return true; } if (stick || !pad && ['up', 'down', 'left', 'right'].includes(k)) return false;
  if (k === 'cam' || k === 'right') { ACT.cam(); return true; } if (k === 'left') { cfg.cam = (cfg.cam + CAMS.length - 2) % CAMS.length; ACT.cam(); return true; }
  if (M.phase === 'over') { if (k === 'replay') { openReplay(false); return true; } if (k === 'slow') { openReplay(true); return true; } if (k === 'close' || k === 'down') { openClose(); return true; } if (k === 'ok') { pauseAfter = 0; return true; } }
  return false;
};
let padZoom = 0;
handlers.press = t => { if (mode === 'replay') padZoom = t === 'lob' ? 1 : t === 'top' ? -1 : 0; if (mode !== 'play' || film) return; if (t === 'smash?') { if (M.p[0].plan?.over) M.press(0, 'flat'); return; } M.press(0, t); };
handlers.release = p => { padZoom = 0; if (mode === 'play' && !film) M.release(0, p); };
window.__nativePause = () => { snd.suspend(); voice?.sleep(true); if (mode === 'play') pause(); }; window.__nativeResume = () => { snd.resume(); voice?.sleep(false); room?.wake(); bell?.wake(); };
window.__nativeBack = () => { if (guide.on) guide.stop(); else if (film) home(); else if (mode === 'intro') endIntro(); else if (mode === 'cup') endCup(); else if (mode === 'replay') closeReplay(); else if (mode === 'play') pause(); else back?.(); };
document.addEventListener('visibilitychange', () => { if (document.hidden) window.__nativePause(); else window.__nativeResume(); });
document.addEventListener('contextmenu', e => e.preventDefault());

// ================================================================= loop
let last = 0, time = 0;
let odd = false;
function frame(ts) {
  requestAnimationFrame(frame); if (fluid.skip(ts, mode === 'pause' && !camOn)) return; if (mode !== 'pause') fluid.feed(ts - last); tick(Math.min(.05, (ts - last) / 1000 || .016)); last = ts;
}
function tick(dt) {
  if (picQ.size) takePics(); time += dt; poll(); const H = $('#hud'); H.classList.toggle('pad', inp.pad || !inp.touch && !window.__forceTouch);
  guide.tick(); tickWipe(dt); snd.music(mode === 'menu' || mode === 'results');
  if (mode === 'replay') tickReplay(dt);
  else if (M) {
    const run = mode === 'play' && !(duel && duel.stuck(performance.now()));
    if (run) {
      const p = M.p[0]; if (!M.demo && !film) { p.stick.x = clamp(inp.x + inp.ax * .6, -1, 1); p.stick.y = clamp(inp.y + inp.ay * .6, -1, 1); if (!p.arm && !M.toss) { p.stick.x = inp.x; p.stick.y = inp.y; } const ang = cm.tuneOf(cfg.cams, cfg.cam).a; if (ang) { const [x, y] = cm.steer(p.stick.x, p.stick.y, ang); p.stick.x = clamp(x, -1, 1); p.stick.y = clamp(y, -1, 1); } p.sprint = inp.sprint; }
      acc += dt * (M.demo ? 1 : SPEEDS[duel ? duel.speed : dare ? dare.sp : lesson ? 0 : cfg.speed]); while (acc >= DT) { acc -= DT; duel ? duel.step() : M.step(); if (M.o && !M.demo && (M.n = (M.n || 0) + 1) % 2 === 0) { rec.push(M.snap()); if (rec.length > 5400) rec.shift(); } }
      if (film) tickFilm(dt); if (lesson) tickLesson(dt); if (M.phase === 'over') { tickTV(dt); if (!sweep) pauseAfter -= dt; if (pauseAfter <= 0) nextPoint(); }
    }
    if (duel) { netTell(performance.now()); roomSend(); }
    if (!M) return;
    const s = M.snap(); if (M.show) tickShow(s, dt); else ballM.visible = trail.visible = true; if (mode === 'intro') tickIntro(s, dt); if (!M) return; if (mode === 'cup') tickCup(s, dt);
    drawSnap(s, dt); if (run && !M.demo && life.kids.on) { life.kids.step(dt, M.phase === 'over' ? M.phaseT : -1, M.ball, cam.position); if (life.kids.taken) blob.visible = ballM.visible = trail.visible = false; } if (M.show || mode === 'intro' || mode === 'cup') blob.visible = ballM.visible; aimCam(camOn ? cfg.cam : mode === 'menu' ? menuCam : mode === 'results' ? 20 : mode === 'cup' ? 23 : mode === 'intro' ? introCam() : film ? film.cam : cfg.cam, s, dt, camSnap); camSnap = false;
    if (run && !M.demo) { const v = Math.hypot(s.p[0].vx, s.p[0].vz), q = Math.floor(s.p[0].ph / 1.05); if (q !== stepPh) { stepPh = q; if (v > 1.4) snd.step(M.o.court.surf, .03 + v * .012); } }
    const g = !M.demo && mode !== 'intro' && M.gauge(0), G = $('#gauge'); G.classList.toggle('on', !!g); if (g) { G.classList.toggle('serve', !!g.serve); G.firstElementChild.style.width = `calc(${g.v * 100}% - 4px)`; if (g.serve) G.lastElementChild.style.left = g.sweet * 100 + '%'; }
    if (ring.visible) ring.scale.setScalar(1 + Math.sin(time * 9) * .1);
  }
  cheer *= Math.exp(-dt * .55); venue?.tick(time, mode === 'play' || mode === 'replay' ? cheer : mode === 'results' ? .8 : mode === 'cup' ? 1 : mode === 'intro' ? .3 : Math.max(.1, cheer), ballM.position); NET.t.value = time; if (!window.__skipDraw) { gl.shadowMap.autoUpdate = !fluid.half; if (fluid.half && (odd = !odd)) gl.shadowMap.needsUpdate = true; gl.render(venue.scene, cam); while (gone.length) gone.pop().dispose(); }
}
if (cfg.kit) { await loadExtra(PLAYERS[cfg.kit.f].id); wear(); picQ.add(ME); } applyPad(); if (!cfg.aide) document.body.dataset.fresh = '1'; $('#intro').onpointerdown = endIntro;
bindTouch(document); resize(); setVenue(COURTS[0].id); home(); applyVol(); listen(); requestAnimationFrame(frame);
const cast = (async () => { for (const p of PLAYERS) if (!here(p.id)) await preload([p.id]); showKey = ''; if (mode === 'menu' && M?.show) setMen(M.p.map(p => p.d)); })();
follow(nat?.link?.() || (/^#j=(\d{6})$/.exec(location.hash) || [])[1]);
window.__game = { inp, get dare() { return dare; }, startDare, dareScreen, longEnd, dareEnd, cast, cups, saveCup, cup2, updTest: r => { upd = newer(r); updScreen(); }, startFilm, get film() { return film; }, blurs, get men() { return men; }, guide, advise, project: (x, y, z) => { const v = new T.Vector3(x, y, z).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; }, duoTest: n => { friends = ['duo-friends', 'duo-duels', 'duo-invite'].includes(n) ? [{ u: 'x', n: 'Maximilienne', p: 4 }, { u: 'y', n: 'Léo', p: 1 }] : []; duelsOf = n === 'duo-duels' ? 0 : null; inv = null; localStorage.setItem('ldf.duo', '{"x":{"w":12,"l":9}}'); localStorage.setItem('ldf.hist', JSON.stringify(Array.from({ length: 9 }, (_, i) => ({ t: 1.76e12 - i * 9e7, u: 'x', w: i < 3 ? 1 : 0, sc: i % 2 ? '4-2' : '6-4  3-6  7-5', c: i % 5, top: [198, 204], ace: [2, 1], long: 17 })))); duo = { friends: '', duels: '', invite: 'host', team: 'lobby', cup: 'lobby', 'cup-go': 'lobby', dare: 'lobby' }[n.slice(4)] ?? n.slice(4); cfg.dd = n === 'duo-team' || n.startsWith('duo-cup') ? 1 : 0; cfg.dt = n.startsWith('duo-cup') ? 1 : 0; cfg.gm = n === 'duo-dare' ? 1 : 0; if (n === 'duo-invite') { inv = friends[0]; invS = 'away'; } duel = null; foe = { v: PROTO, x: 1, t: true, ser: 1, hw: 1, hp: 1, n: 'Maximilienne', p: 4, rd: true, id: 0, u: 'x', q: true, z: true }; delete cups.x; if (n === 'duo-cup-go') { cfg.me = 0; cups.x = cup2.win(cup2.make({ w: { [myId]: 0, x: 4 }, f: 0, l: 1, pool: NUMS.filter(i => i && i !== 4) })); } typed = '482'; duoErr = duo ? '' : ERR.noway; room = duo === 'host' || duo === 'lobby' ? { code: '482913', state: duo === 'host' ? 'open' : 'linked', host: true, linked: duo === 'lobby', close() { }, send() { } } : null; if (cfg.me === 4) cfg.me = 0; duoScreen(); }, results, get net() { return { voice, series, follow, friends, inv, invS, ask, bell, myId, room, foe, duel, duo, rtt }; }, get tab() { return tab; }, get tv() { return { tv, rp, wp: !!sweep, stats: !$('#stats').hidden }; }, life, plan, music: snd.musicState, get venue() { return venue; }, snd, get drill() { return drill; }, get lesson() { return lesson; }, startLesson, profile, get career() { return loadCar(); }, results, startDrill, next: () => nextPoint(), carScreen, ceremony, endIntro, who, recap, get shown() { return demoS; }, get M() { return M; }, get mode() { return mode; }, get men() { return men; }, cfg, tick, play, setup, view: (p, t, f, k = 0) => { for (let i = 0; i < 60; i++) venue.tick(time, k, ballM.position); if (cam.view?.enabled) cam.clearViewOffset(); cam.position.set(...p); cam.fov = f; cam.near = .05; cam.updateProjectionMatrix(); cam.lookAt(...t); gl.render(venue.scene, cam); }, info: () => gl.info.render, home, openReplay, openClose, side: (k = 1) => { const x = men[0].root.position.x; cam.position.set(x + 1.1 * k, 1.3, 8.2); cam.lookAt(x, .95, 12.4); cam.fov = 44; cam.updateProjectionMatrix(); gl.render(venue.scene, cam); }, info: () => gl.info.render, get camera() { return { p: cam.position.toArray(), fov: cam.fov, near: cam.near, fr, rp, tune: cm.tuneOf(cfg.cams, cfg.cam), on: camOn }; }, camScreen, camOpen, setCam: k => { cfg.cam = k; camSnap = true; }, PLAYERS };
