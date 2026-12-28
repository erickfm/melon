/**
 * Game entry point: state, input, merge/combo/fever rules, impact juice
 * (squash, landing sounds, haptics), hit-stop and slow motion,
 * overflow rule, save/resume, replays, challenge links and live versus, loop.
 *
 * Determinism: everything that moves bodies runs on whole sim ticks and a
 * seeded RNG (`s.rng`), and drops are logged as [tick, x in tenths]. Replaying
 * that log from the seed reproduces the run exactly; saves store the full float
 * state so a resumed run stays replayable. Visual-only randomness (particles,
 * shake) uses Math.random and never touches the sim.
 */

import {
  WORLD_W, JAR, DROP_Y, DANGER_Y, STEP, DROP_COOLDOWN, SPAWN_WEIGHTS,
  OVERFLOW_GRACE, OVERFLOW_LIMIT, MELON_BONUS, BUTTONS, TRICK_POP, TRICK_AIR, TRICK_DX, TRICK_VX, TRICK_LINK, TRICK_STILL, TRICK_SETTLE, TRICK_BONUS,
  TRICK_ARC_MIN, TRICK_ARC_MAX, TRICK_MULT_MAX, POUR_TAP, POUR_HOLD, POUR_NEAR, POUR_STILL,
} from './constants.js';
import { TIERS } from './items.js';
import { bodies, makeBody, stepPhysics, shockwave, perSecond, getLastH, resetPhysics } from './physics.js';
import { fx, clearFx, initMotes, mergeFx, landFx, rain, popup, banner, updateFx } from './fx.js';
import { trickTrace, extendTrace, updateTraces, clearTraces } from './trace.js';
import { focus, frame as frameBox, updateCamera, resetCamera } from './camera.js';
import {
  initAudio, setMuted, setMood, playDrop, playLand, playMerge, playMelon, playFever,
  playCombo, playHeartbeat, playOver, playUi, setQuiet, playTrick,
} from './audio.js';
import { haptic } from './haptics.js';
import { initRender, resize, render, toWorld, adaptQuality, setTheme } from './render.js';
import { encodeRun, decodeRun, randomName, cleanName } from './run.js';
import { submitRun, flushPending, fetchBoard, fetchRun } from './net.js';
import { live, joinRoom, leaveRoom, rematch, rivals, tickLive, newCode, cleanCode } from './live.js';
import {
  L, lang, setLang, initLang, setText, newTier, grewTier, comboShout, praise, say, initLessons,
  hasLesson, showLesson, unlockVoice, setVoiceMuted,
} from './lang.js';

const canvas = document.getElementById('game');
const overEl = document.getElementById('over');
const overScore = document.getElementById('over-score');
const overBest = document.getElementById('over-best');
const overBiggest = document.getElementById('over-biggest');
const overTitle = document.getElementById('over-title');
const overVs = document.getElementById('over-vs');
const againBtn = document.getElementById('again');
const watchBtn = document.getElementById('watch');
const watchThemBtn = document.getElementById('watch-them');
const shareBtn = document.getElementById('share');
const whoEl = document.getElementById('who');
const toastEl = document.getElementById('toast');
const overRank = document.getElementById('over-rank');
const boardEl = document.getElementById('board');
const boardList = document.getElementById('board-list');
const boardMe = document.getElementById('board-me');
const leaveBtn = document.getElementById('leave-live');
const lobbyEl = document.getElementById('lobby');
const langsEl = document.getElementById('langs'), lessonEl = document.getElementById('lesson');
const $ = id => document.getElementById(id);

const SAVE_KEY = 'melon_save_v2';
const store = {
  get(k, d) {
    try {
      const v = localStorage.getItem(k);
      return v === null ? d : JSON.parse(v);
    } catch {
      return d;
    }
  },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

store.del('melon_save_v1');  // old saves can't be replayed; drop them

const TOP = TIERS.length - 1;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

const COMBO_WINDOW = 1.4;       // seconds between merges to keep a combo
const FEVER_COMBO = 5;          // combo that starts fever
const FEVER_TIME = 8;
const HIT_MIN = 170;            // units/s impact before squash + sound
const SQUASH_K = 900, SQUASH_DAMP = 14;

const s = {
  phase: 'play',
  bodies,
  score: 0,
  shownScore: 0,
  scorePunch: 0,
  best: store.get('melon_best', 0),
  discovered: store.get('melon_discovered', SPAWN_WEIGHTS.length - 1),
  muted: store.get('melon_muted', false),
  dark: store.get('melon_dark', matchMedia('(prefers-color-scheme: dark)').matches),
  name: cleanName(store.get('melon_name', '')) || randomName(),
  // run record (see run.js)
  seed: 0,
  rng: 0,
  tick: 0,
  log: [],
  marks: [],
  vs: null,          // the run we're racing (from a challenge link)
  beaten: false,
  replay: null,      // { run, i, label, speed } while watching
  lastRun: null,
  current: 0,
  next: 0,
  aimX: WORLD_W / 2,
  heldX: WORLD_W / 2,
  heldVel: 0,
  heldTilt: 0,
  hangAngle: 0,
  cooldown: 0,
  appearT: 0,
  overflow: 0,
  near: 0,
  biggest: 0,
  dropped: false,
  restartArmed: 0,
  time: 0,
  combo: 0,
  comboMult: 1,
  comboWindow: COMBO_WINDOW,
  lastMerge: -99,
  fever: false,
  feverT: 0,
  feverMax: FEVER_TIME,
  freeze: 0,
  slowT: 0,
  heartT: 0,
  chainFlash: [],
};
store.set('melon_name', s.name);
setMuted(s.muted);
setVoiceMuted(s.muted);
setTheme(s.dark);

// mulberry32 with its state in s.rng, so saves and replays can resume it
function rand() {
  s.rng = (s.rng + 0x6D2B79F5) | 0;
  let t = Math.imul(s.rng ^ (s.rng >>> 15), 1 | s.rng);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

const newSeed = () => (Math.random() * 4294967296) >>> 0;

function roll() {
  let r = rand() * SPAWN_WEIGHTS.reduce((a, b) => a + b);
  for (let i = 0; i < SPAWN_WEIGHTS.length; i++) if ((r -= SPAWN_WEIGHTS[i]) < 0) return i;
  return 0;
}

const heldXFor = tier => clamp(s.aimX, JAR.left + TIERS[tier].r, JAR.right - TIERS[tier].r);

// Everything the sim depends on, back to the start of a run.
function resetRun(seed) {
  bodies.length = 0;
  resetPhysics();
  clearFx();
  clearTraces();
  resetCamera();
  revealBox = null;
  Object.assign(s, {
    score: 0, shownScore: 0, cooldown: 0, appearT: 0, overflow: 0, near: 0, biggest: 0, restartArmed: 0,
    combo: 0, comboMult: 1, comboWindow: COMBO_WINDOW, lastMerge: -99, fever: false, feverT: 0,
    freeze: 0, slowT: 0, time: 0, tick: 0, seed, rng: seed | 0, log: [], marks: [], dropped: false, tricks: 0, bullet: 0, trickLock: false, calmT: 0,
  });
  s.current = roll();
  s.next = roll();
  s.heldX = heldXFor(s.current);
}

function newGame(seed = newSeed(), vs = null, isLive = false) {
  setQuiet(false);
  resetInput();
  Object.assign(s, { phase: 'play', vs, beaten: false, replay: null });
  if (!isLive && live.code) leaveRoom();
  live.playing = isLive;
  liveOut.clear();
  resetRun(seed);
  overEl.classList.add('hidden');
  store.del(SAVE_KEY);
  if (vs) banner(L(`beat ${vs.name}: ${vs.score}`, `¡gánale a ${vs.name}: ${vs.score}!`, `batti ${vs.name}: ${vs.score}!`, `打败${vs.name}：${vs.score}！`), 30, '#c0453b', 405, 2.6);
}

// Live drops pass nothing and take the aim; replays pass the logged x (tenths).
function drop(q) {
  if (s.phase === 'over' || s.current === null) return;
  const live = q === undefined;
  if (live) {
    if (s.phase !== 'play') return;
    q = Math.round(heldXFor(s.current) * 10);
  }
  const r = TIERS[s.current].r;
  s.log.push([s.tick, q]);
  s.marks.push(s.score);
  const b = makeBody(s.current, clamp(q / 10, JAR.left + r, JAR.right - r), DROP_Y, { angle: s.hangAngle + s.heldTilt, vy: 0.4 });
  b.sq = -0.12;  // released stretched, snaps back
  bodies.push(b);
  playDrop(s.current);
  s.current = null;
  s.cooldown = DROP_COOLDOWN;
  s.dropped = true;
  if (live) {
    haptic(0);
    save();
  }
}

const buzz = n => { if (s.phase === 'play') haptic(n); };
const speak = (text, priority) => { if (s.phase === 'play') say(text, priority); };

function addScore(n) {
  s.score += n;
  s.scorePunch = Math.min(1, s.scorePunch + 0.4 + n / 200);
  if (s.vs && !s.beaten && s.phase === 'play' && s.score > s.vs.score) {
    s.beaten = true;
    banner(L(`you beat ${s.vs.name}!`, `¡le ganaste a ${s.vs.name}!`, `hai battuto ${s.vs.name}!`, `你赢了${s.vs.name}!`), 34, '#4f9a4a', 405, 2.2);
    speak(L('', '¡ganaste!', 'hai vinto!', '你赢了！'), 4);
    rain(60, ['#4f9a4a', '#ffd93d', '#fbf5e6']);
  }
}

// --- trickshots ---

// A merge's shockwave (or the merged piece itself) arms a piece: it has
// TRICK_POP seconds to break contact. From then on it's a flight until it
// touches a fruit or the floor. Physics keeps the flight clock (`air`, `lx`)
// per substep, so a brush mid-frame still ends it.
function arm(b) {
  if (b.fly) return;  // already mid-trick: a second push doesn't restart it
  b.pop = TRICK_POP;
  if (b.air > 0) {
    // pushed while already airborne: the shot starts now, not at its last landing
    b.air = 0;
    b.arc = 0;
    b.lx = b.x;
  }
}

// Once a frame: start and end flights. Any contact this frame ends one.
function airborne(dt) {
  for (const b of bodies) {
    if (b.touch) {
      b.fly = 0;
      b.path = null;
    } else if (!b.fly && b.pop > 0) {
      b.fly = 1;
      b.pop = 0;
      b.path = [b.x, b.y];
    }
    // flight path for the trace (visual only): a point a frame
    if (b.fly && b.path && b.path.length < 800) b.path.push(b.x, b.y);
    if (b.chain) {
      if ((b.linkT -= dt) > 0) {
        if (b.tpath) tracePoint(b);
      } else {
        // the cascade fizzled
        b.chain = 0;
        b.tpath = b.trace = null;
      }
    }
    b.pop = Math.max(0, b.pop - dt);
    b.touch = 0;
  }
}

// Sideways travel of a qualifying flight (long enough, far and fast enough sideways), else 0.
function trickDx(b) {
  if (!b.fly || b.air < TRICK_AIR) return 0;
  const dx = Math.abs(b.x - b.lx);
  return dx / b.air >= TRICK_VX ? dx : 0;
}

// Path points while a cascade is live (visual only): a point a frame.
function tracePoint(b) {
  if (b.tpath.length < 1600) b.tpath.push(b.x, b.y);
}

// What a merge continues: the qualifying hop that just landed (link 1), or a
// live cascade from one (link n+1). Returns null if it's a plain merge.
function trickLink(a, b) {
  let best = null;
  for (const c of [a, b]) {
    if (c.chain && c.linkT > 0 && (!best || c.chain + 1 > best.chain)) {
      const path = c.tpath || [c.x, c.y];
      // fresh: what this piece travelled since it was made, to extend the live trace
      best = { chain: c.chain + 1, path, fresh: path.slice(Math.max(0, (c.tmark ?? 2) - 2)), tier: c.ttier ?? c.tier, trace: c.trace, arc: c.tarc };
    }
  }
  if (best) return best;
  const da = trickDx(a), db = trickDx(b);
  if (Math.max(da, db) < TRICK_DX) return null;
  const f = da >= db ? a : b;
  return { chain: 1, path: f.path || [f.lx, f.y], tier: f.tier, trace: null, arc: f.arc };
}

// The jar has settled once every piece has been slower than TRICK_STILL for
// TRICK_SETTLE seconds; that re-opens trickshots. Squared speeds (no sqrt) per substep.
function settle(dt) {
  if (!s.trickLock) return;
  const lim = TRICK_STILL * getLastH();
  let still = true;
  for (const b of bodies) {
    const vx = b.x - b.px, vy = b.y - b.py;
    if (vx * vx + vy * vy > lim * lim) { still = false; break; }
  }
  s.calmT = still ? s.calmT + dt : 0;
  if (s.calmT >= TRICK_SETTLE) s.trickLock = false;
}

// Camera: punch in on the merge in slow motion, then pull back to frame the
// whole path while the shooting star runs it. Bullet time (`s.bullet`) is sim
// state; the camera itself is visual only.
let revealAt = 0, revealBox = null;

function bounds(p) {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < p.length; i += 2) {
    x0 = Math.min(x0, p[i]); x1 = Math.max(x1, p[i]);
    y0 = Math.min(y0, p[i + 1]); y1 = Math.max(y1, p[i + 1]);
  }
  return [x0, y0, x1, y1];
}

function camMoments() {
  if (revealBox && s.time >= revealAt) {
    frameBox(...revealBox, { hold: 1.1, rate: 4, homeRate: 2.2, pad: 50, maxZ: 1.35 });
    revealBox = null;
  }
}

// How much a hop of this arc length multiplies its merge: ×1 at the shortest
// hop that qualifies, ×TRICK_MULT_MAX at the longest the jar allows.
function trickMult(arc) {
  return 1 + (TRICK_MULT_MAX - 1) * clamp((arc - TRICK_ARC_MIN) / (TRICK_ARC_MAX - TRICK_ARC_MIN), 0, 1);
}

// `t` is the tier the merge made, `own` the points the merge already scored.
// The hop's length multiplies everything the merge earns (its own points plus
// the trickshot bonus); what's added here is the part not yet scored.
function trickshot(link, x, y, t, mult, own) {
  s.tricks++;
  s.trickLock = true;  // no more until the jar settles (see settle())
  s.calmT = 0;
  const k = trickMult(link.arc);
  const pts = Math.round((own + (TRICK_BONUS + TIERS[t].points * 2) * mult) * k) - own;
  addScore(pts);
  const path = link.path.concat(x, y);
  link.trace = trickTrace(path);
  s.freeze = Math.max(s.freeze, 0.1);
  s.bullet = Math.max(s.bullet, 0.55);
  focus(x, y, 1.7, { hold: 0.38, rate: 22 });
  revealAt = s.time + 0.38;
  revealBox = bounds(path);
  const kx = '×' + k.toFixed(1);
  popup(clamp(x, JAR.left + 110, JAR.right - 110), y - 34, L('trickshot +', 'tirazo +', 'tiro magico +', '神操作 +') + pts, 22 + Math.min(t, 8) * 1.2, '#e9842a');
  banner(L(`TRICKSHOT ${kx}!`, `¡QUÉ TIRO ${kx}!`, `CHE TIRO ${kx}!`, `神操作 ${kx}！`), 56, '#e9842a', 300, 1.6);
  speak(L('', '¡qué tiro!', 'che tiro!', '神操作！'), 4);
  rain(Math.round(50 + k * 12), ['#e9842a', '#ffd93d', '#fbf5e6', TIERS[link.tier].color]);
  fx.shake = Math.max(fx.shake, 5 + k);
  playTrick();
  buzz(2);
}

// After a merge's own effects: celebrate the cascade, and hand it to the new piece.
// Once the trickshot has fired, the rest of the cascade only extends the star's path.
function cascade(link, x, y, t, mult, nb, own) {
  if (!link) return;
  if (link.chain >= 1) {
    // only the hop itself scores: a cascade outliving the lock must not pay for it again
    if (link.chain === 1 && !s.trickLock) trickshot(link, x, y, t, mult, own);
    else if (link.trace) link.trace = extendTrace(link.trace, link.fresh.concat(x, y));
  }
  if (!nb) return;  // a melon pair: nothing left to carry it
  nb.chain = link.chain;
  nb.tarc = link.arc;
  nb.linkT = TRICK_LINK;
  nb.tpath = link.path.concat(x, y);
  nb.tmark = nb.tpath.length;
  nb.ttier = link.tier;
  nb.trace = link.trace;
}

function onMerge(a, b) {
  a.dead = b.dead = true;
  const x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
  const link = trickLink(a, b);

  s.combo = s.time - s.lastMerge < s.comboWindow ? s.combo + 1 : 1;
  s.lastMerge = s.time;
  s.comboMult = Math.min(4, 1 + (s.combo - 1) * 0.25);
  if (s.fever) s.feverT = Math.min(FEVER_TIME, s.feverT + 0.6);
  else if (s.combo >= FEVER_COMBO) startFever();
  const mult = s.comboMult * (s.fever ? 2 : 1);

  if (a.tier === TOP) {
    // two melons: everything scored so far doubles, then the bonus on top
    const had = s.score;
    addScore(had);
    const pts = Math.round(MELON_BONUS * mult);
    addScore(pts);
    mergeFx(x, y, TOP, { big: true, combo: s.combo, fever: s.fever });
    rain(140, TIERS.map(t => t.color));
    shockwave(x, y, 240, 1.1, null, arm);
    popup(x, y, L('score ×2!', '¡puntos ×2!', 'punti ×2!', '分数 ×2!'), 34);
    popup(x, y + 40, '+' + (had + pts), 24);
    banner(L('MELON!! ×2', '¡MELÓN! ×2', 'MELONE!! ×2', '蜜瓜!! ×2'), 66, 'rainbow', 330, 2);
    speak(L('', '¡melón!', 'melone!', '蜜瓜！'), 5);
    s.freeze = 0.18;
    s.slowT = 1.3;
    playMelon();
    buzz(2);
    cascade(link, x, y, TOP, mult, null, pts);
    return;
  }

  const t = a.tier + 1, R = TIERS[t].r;
  const nb = makeBody(t, x, y, {
    r0: TIERS[a.tier].r,
    vx: (a.x - a.px + b.x - b.px) / 2,
    vy: (a.y - a.py + b.y - b.py) / 2,
    angle: (a.angle + b.angle) / 2,
  });
  nb.sqA = Math.atan2(b.y - a.y, b.x - a.x);
  nb.sqV = -7;  // jelly bloop as it grows
  bodies.push(nb);
  arm(nb);
  shockwave(x, y, R * 2.4, 0.4 + t * 0.07, nb, arm);

  const pts = Math.round(TIERS[t].points * mult);
  addScore(pts);
  s.biggest = Math.max(s.biggest, t);
  s.chainFlash[t] = 1;
  mergeFx(x, y, t, { combo: s.combo, fever: s.fever });
  popup(x, y, '+' + pts, 15 + t * 1.6 + Math.min(s.combo, 6) * 1.5, s.combo >= 3 ? '#c0453b' : '#4a3426');
  playMerge(t, s.combo);
  s.freeze = Math.max(s.freeze, 0.022 + t * 0.007 + (s.combo >= 3 ? 0.02 : 0));
  if (t >= 7) s.slowT = Math.max(s.slowT, 0.45 + (t - 7) * 0.2);
  buzz(t >= 6 ? 2 : t >= 3 ? 1 : 0);

  if (t >= 6) speak(praise(), 1);
  if (s.combo >= 2) {
    banner(L('combo', 'combo', 'combo', '连击') + ` ×${s.combo}` + (s.combo >= 4 ? '!!' : ''), 26 + Math.min(s.combo, 6) * 3, '#c0453b', 262, 0.9);
    speak(comboShout(s.combo), 2);
    playCombo(s.combo);
  }
  if (t > s.discovered && s.phase === 'play') {
    s.discovered = t;
    store.set('melon_discovered', t);
    banner(newTier(t, TIERS[t].name), 32, TIERS[t].color === '#fffaf0' ? '#4a3426' : TIERS[t].color, 405, 1.6);
    rain(40, [TIERS[t].color, '#fbf5e6']);
  }
  cascade(link, x, y, t, mult, nb, pts);
}

function startFever() {
  s.fever = true;
  s.feverT = FEVER_TIME;
  s.comboWindow = 2.2;
  banner(L('FEVER!!', '¡FIEBRE!', 'FEBBRE!!', '狂热!!'), 58, 'rainbow', 340, 1.6);
  speak(L('', '¡fiebre!', 'febbre!', '狂热！'), 3);
  rain(70, ['#ff6b6b', '#ffd93d', '#6bcB77', '#4d96ff', '#c77dff']);
  fx.zoomV += 0.3;
  playFever();
}

function gameOver() {
  if (s.phase === 'replay') return endReplay();
  resetInput();  // a pour must not carry on into the next jar
  s.phase = 'over';
  s.fever = false;
  fx.shake = 10;
  playOver();
  haptic(2);
  store.del(SAVE_KEY);
  const newBest = s.score > s.best;
  if (newBest) {
    s.best = s.score;
    store.set('melon_best', s.best);
  }
  s.lastRun = {
    name: s.name, seed: s.seed, score: s.score, end: s.tick, log: s.log, marks: s.marks,
    biggest: s.biggest, tricks: s.tricks, newBest, rank: undefined,  // undefined: sending, null: offline
  };
  const run = s.lastRun;
  if (run.log.length) {
    submitRun(run, s.name).then(res => {
      run.rank = res;
      if (s.lastRun === run) showRank();
    });
  }
  // another language: an everyday dialogue first, for runs that weren't instant restarts
  setTimeout(() => {
    if (s.phase !== 'over' || s.lastRun !== run) return;  // already growing a new jar
    if (hasLesson() && run.log.length >= 10) showLesson(showCard);
    else showCard();
  }, 900);
}

function showRank() {
  const r = s.lastRun?.rank;
  overRank.textContent = r === undefined ? '…' : !r ? ''
    : L(`#${r.day.rank} today · #${r.all.rank} all time`, `#${r.day.rank} hoy · #${r.all.rank} histórico`, `#${r.day.rank} oggi · #${r.all.rank} di sempre`, `今日第 ${r.day.rank} · 总榜第 ${r.all.rank}`);
  overRank.classList.toggle('gold', !!r && r.day.rank <= 3);
}

// --- leaderboard overlay: today / all time; tap a row to watch that run ---

let boardKind = 'day', boardReq = 0;

async function openBoard(kind = boardKind) {
  boardKind = kind;
  boardEl.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', b.dataset.b === kind));
  overEl.classList.add('hidden');
  boardEl.classList.remove('hidden');
  const n = ++boardReq;
  boardList.innerHTML = '<li class="empty">…</li>';
  boardMe.textContent = '';
  let data;
  try {
    data = await fetchBoard(kind);
  } catch {
    if (n === boardReq) boardList.innerHTML = `<li class="empty">${L("can't reach the board right now", 'no se pudo cargar la tabla', 'classifica non disponibile al momento', '暂时打不开排行榜')}</li>`;
    return;
  }
  if (n !== boardReq) return;
  boardList.replaceChildren(...data.rows.map((row, i) => {
    const li = document.createElement('li');
    li.className = row.me ? 'me' : '';
    for (const [cls, txt] of [['rk', i + 1], ['nm', row.name], ['sc', row.score], ['pl', '▶']]) {
      const sp = document.createElement('span');
      sp.className = cls;
      sp.textContent = txt;
      li.append(sp);
    }
    li.addEventListener('click', tapped(() => watchBoardRun(row)));
    return li;
  }));
  if (!data.rows.length) boardList.innerHTML = `<li class="empty">${L('no scores yet. be the first!', 'nadie ha jugado todavía. ¡empieza tú!', 'ancora nessun punteggio. inizia tu!', '还没有成绩，你来当第一个吧！')}</li>`;
  const me = data.me;
  boardMe.textContent = !me ? '' : L(`you: #${me.rank} of ${me.of} · best ${me.score}`, `tú: #${me.rank} de ${me.of} · récord ${me.score}`, `tu: #${me.rank} di ${me.of} · record ${me.score}`, `你：第 ${me.rank} 名，共 ${me.of} 人 · 最高 ${me.score}`);
}

async function watchBoardRun(row) {
  try {
    const run = await fetchRun(row.id);
    boardEl.classList.add('hidden');
    watch(run, L(`${row.name}'s run`, `partida de ${row.name}`, `partita di ${row.name}`, `${row.name}的一局`));
  } catch {
    toast(L("couldn't load that run", 'no se pudo cargar la partida', 'impossibile caricare la partita', '这一局加载不了'));
  }
}

function showCard() {
  const run = s.lastRun, vs = s.vs;
  if (!run || s.phase !== 'over') return;
  overTitle.textContent = !vs ? L("jar's full!", '¡frasco lleno!', 'barattolo pieno!', '罐子满了！')
    : run.score > vs.score ? L('you win!', '¡ganaste!', 'hai vinto!', '你赢了！') : run.score === vs.score ? L('a tie!', '¡empate!', 'pareggio!', '平局！') : L('so close!', '¡casi!', "c'eri quasi!", '差一点！');
  overScore.textContent = run.score;
  overBest.textContent = run.newBest ? L('★ new best!', '★ ¡nuevo récord!', '★ nuovo record!', '★ 新纪录！') : L('best ', 'récord ', 'record ', '最高 ') + s.best;
  overBest.classList.toggle('gold', run.newBest);
  const big = run.biggest;
  const n = run.tricks;
  overBiggest.textContent = grewTier(big, TIERS[big].name)
    + (n ? ' · ' + (n > 1 ? L(`${n} trickshots`, `${n} tirazos`, `${n} tiri magici`, `${n} 次神操作`) : L('1 trickshot', '1 tirazo', '1 tiro magico', '1 次神操作')) : '');
  overVs.hidden = !vs;
  overVs.textContent = vs ? `${L('you', 'tú', 'tu', '你')} ${run.score} · ${vs.name} ${vs.score}` : '';
  watchThemBtn.hidden = !vs;
  watchThemBtn.textContent = vs ? '▶ ' + L(`${vs.name}'s run`, `partida de ${vs.name}`, `partita di ${vs.name}`, `${vs.name}的一局`) : '';
  shareBtn.textContent = vs ? L('send it back', 'contestar', 'rispondi', '反击') : L('challenge', 'retar', 'sfida', '挑战');
  liveCard();
  showRank();
  whoEl.textContent = s.name;
  overEl.classList.remove('hidden');
}

// The card during a live round: who won (or who's still going), rematch, leave.
function liveCard() {
  const on = live.playing && !!live.code;
  const run = s.lastRun;
  shareBtn.hidden = on;
  leaveBtn.hidden = !on;
  if (on) setText(againBtn, 'rematch', 'revancha', 'rivincita', '再战');
  else setText(againBtn, 'again', 'otra vez', 'rigioca', '再来一局');
  if (!on || !run) return;
  const rv = rivals();
  const going = rv.filter(p => !p.over);
  const top = Math.max(0, ...rv.map(p => p.score));
  overTitle.textContent = !rv.length ? L("jar's full!", '¡frasco lleno!', 'barattolo pieno!', '罐子满了！')
    : going.length ? (run.score > top ? L('in the lead…', 'vas ganando…', 'sei in testa…', '暂时领先……') : L("jar's full!", '¡frasco lleno!', 'barattolo pieno!', '罐子满了！'))
    : run.score > top ? L('you win!', '¡ganaste!', 'hai vinto!', '你赢了！') : run.score === top ? L('a tie!', '¡empate!', 'pareggio!', '平局！') : L('so close!', '¡casi!', "c'eri quasi!", '差一点！');
  const wants = live.players.filter(p => p.round > live.round);
  overVs.hidden = false;
  overVs.textContent = !rv.length && !wants.length ? L('your rival left', 'tu rival se fue', 'il tuo rivale è uscito', '对手离开了')
    : rv.map(p => `${p.name}: ${p.score}${p.over ? '' : L(' (still growing…)', ' (sigue jugando…)', ' (sta ancora giocando…)', '（还在玩……）')}`).join(' · ')
      + (wants.length ? '\n' + L(`${wants[0].name} wants a rematch!`, `¡${wants[0].name} quiere la revancha!`, `${wants[0].name} vuole la rivincita!`, `${wants[0].name}想再来一局！`) : '');
}

// --- replays: re-run a logged run from its seed, fast and silent ---

function watch(run, label) {
  if (!run) return;
  overEl.classList.add('hidden');
  s.phase = 'replay';
  resetRun(run.seed);
  // aim for ~30s of playback; idle stretches go faster still (see replayTicks)
  s.replay = { run, i: 0, label, speed: clamp(Math.ceil(run.end / (30 * 60)), 2, 10) };
  setQuiet(true);
}

function endReplay() {
  const r = s.replay;
  if (r && s.score !== r.run.score) console.warn(`replay drifted: ${s.score} vs ${r.run.score}`);
  s.replay = null;
  s.phase = 'over';
  s.fever = false;
  setQuiet(false);
  setTimeout(showCard, 600);
}

// Sim ticks to run this frame: faster while the player was thinking.
function replayTicks() {
  const r = s.replay, next = r.run.log[r.i];
  return s.current !== null && next && next[0] - s.tick > 20 ? r.speed * 4 : r.speed;
}

function replayStep() {
  const r = s.replay, log = r.run.log;
  while (r.i < log.length && log[r.i][0] <= s.tick) drop(log[r.i++][1]);
  if (r.i < log.length) s.aimX = log[r.i][1] / 10;  // held piece drifts to where it'll drop
  update(STEP);
  if (s.replay && s.tick > r.run.end + 600) endReplay();  // drifted; don't run forever
}

// --- challenge links: #vs=<packed run> races you against that run's seed ---

function readLink() {
  const m = location.hash.match(/(vs|live)=([\w-]+)/);
  if (!m) return null;
  history.replaceState(null, '', location.pathname + location.search);
  if (m[1] === 'live') return cleanCode(m[2]) && { live: cleanCode(m[2]) };
  return decodeRun(m[2]);
}

// --- live versus: same seed, same countdown, live scores (see live.js) ---

const liveOut = new Set();  // rivals already announced as out this round
let lastCount = 0;

const lobbyOpen = () => !lobbyEl.classList.contains('hidden');
const langsOpen = () => !langsEl.classList.contains('hidden');
const lessonOpen = () => !lessonEl.classList.contains('hidden');

function openLobby(code = live.code || newCode()) {
  overEl.classList.add('hidden');
  boardEl.classList.add('hidden');
  if (s.phase === 'play') save();
  lobbyEl.classList.remove('hidden');
  if (code !== live.code) joinRoom(code, liveHooks);
  else if (live.playing && s.phase === 'over') rematch();
  drawLobby();
}

function closeLobby() {
  lobbyEl.classList.add('hidden');
  leaveRoom();
  liveCard();
  if (s.phase === 'over') overEl.classList.remove('hidden');
}

const liveHooks = {
  state: () => ({ name: s.name, score: s.score, drops: s.log.length, over: s.phase === 'over' }),
  onStart(seed) {
    lastCount = 0;
    lobbyEl.classList.add('hidden');
    newGame(seed, null, true);
    banner(L('go!', '¡ya!', 'via!', '开始！'), 58, '#c0453b', 340, 1);
    playUi();
    haptic(1);
  },
  onUpdate() {
    if (lobbyOpen()) drawLobby();
    if (!live.playing) return;
    for (const p of rivals()) {
      if (!p.over || liveOut.has(p.name)) continue;
      liveOut.add(p.name);
      if (s.phase === 'play') toast(L(`${p.name} is out · ${p.score}`, `${p.name} terminó · ${p.score}`, `${p.name} ha finito · ${p.score}`, `${p.name}出局了 · ${p.score}`));
    }
    if (s.phase === 'over' && !overEl.classList.contains('hidden')) liveCard();
  },
};

function drawLobby() {
  $('lb-code').textContent = live.code;
  const me = `<li class="me"><span class="nm"></span><span>✓</span></li>`;
  const list = $('lb-players');
  list.innerHTML = me + live.players.map(() => '<li><span class="nm"></span><span class="st"></span></li>').join('');
  list.querySelector('.me .nm').textContent = s.name + L(' (you)', ' (tú)', ' (tu)', '（你）');
  live.players.forEach((p, i) => {
    const li = list.children[i + 1];
    li.querySelector('.nm').textContent = p.name;
    li.querySelector('.st').textContent = p.round === live.round && p.ready ? '✓'
      : p.round < live.round && !p.over ? L('still playing', 'jugando', 'sta giocando', '还在玩') : '…';
  });
  const st = $('lb-status');
  st.classList.toggle('count', live.startAt !== null);
  if (live.startAt !== null) return;
  $('lb-invite').hidden = false;
  st.textContent = live.error === 'full' ? L('this room is full', 'esta sala está llena', 'questa stanza è piena', '房间满了')
    : live.error ? L('connecting…', 'conectando…', 'connessione…', '连接中……')
    : !live.players.length ? L('waiting for your rival…', 'esperando a tu rival…', 'in attesa del tuo rivale…', '等对手进来……')
    : L('waiting for everyone to be ready…', 'esperando a que estén listos…', 'in attesa che siano tutti pronti…', '等大家准备好……');
}

// countdown in the lobby, drawn every frame
function lobbyFrame(now) {
  tickLive(now);
  if (!lobbyOpen() || live.startAt === null) return;
  const n = Math.max(1, Math.ceil((live.startAt - now) / 1000));
  if (n !== lastCount) {
    lastCount = n;
    $('lb-status').textContent = n;
    $('lb-status').classList.add('count');
    $('lb-invite').hidden = true;
    playUi();
    haptic(0);
  }
}

function invite() {
  const url = location.origin + location.pathname + '#live=' + live.code;
  shareLink(url, L(`live melon race! same fruits, same start. room ${live.code} 🍉`, `¡carrera de melones en vivo! mismas frutas, mismo arranque. sala ${live.code} 🍉`, `gara di meloni dal vivo! stessi frutti, stessa partenza. stanza ${live.code} 🍉`, `蜜瓜实时对战！水果一样，同时开始。房间 ${live.code} 🍉`));
}

function toast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toast.t);
  toast.t = setTimeout(() => toastEl.classList.remove('show'), 1800);
}

async function share() {
  const run = s.lastRun;
  if (!run) return;
  const url = location.origin + location.pathname + '#vs=' + encodeRun(run);
  const text = s.vs
    ? L(`I got ${run.score} on your melon jar, ${s.vs.name}. your move 🍉`, `saqué ${run.score} en tu frasco, ${s.vs.name}. te toca 🍉`, `ho fatto ${run.score} nel tuo barattolo, ${s.vs.name}. tocca a te 🍉`, `${s.vs.name}，我在你的罐子里得了 ${run.score} 分。该你了 🍉`)
    : L(`I grew ${run.score} points of melon. same seeds, can you beat me? 🍉`, `cultivé ${run.score} puntos de melón. mismas semillas, ¿me ganas? 🍉`, `ho coltivato ${run.score} punti di melone. stessi semi, riesci a battermi? 🍉`, `我种出了 ${run.score} 分的蜜瓜。同样的种子，你能赢我吗？🍉`);
  shareLink(url, text);
}

async function shareLink(url, text) {
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast(L('link copied', 'enlace copiado', 'link copiato', '链接已复制'));
    } catch {
      prompt(L('copy this link', 'copia este enlace', 'copia questo link', '复制这个链接'), url);
    }
  };
  if (!navigator.share) return copy();
  try {
    await navigator.share({ title: 'Melon', text, url });
  } catch (e) {
    if (e.name !== 'AbortError') copy();
  }
}

// --- save / resume ---

let saveTimer = 0;

// Full float state (JSON round-trips doubles exactly), so a resumed run
// continues bit-for-bit and its replay still matches.
const SIM_KEYS = ['score', 'current', 'next', 'cooldown', 'overflow', 'near', 'biggest', 'combo', 'comboMult',
  'comboWindow', 'lastMerge', 'fever', 'feverT', 'freeze', 'slowT', 'time', 'tick', 'seed', 'rng', 'log', 'marks',
  'vs', 'beaten', 'dropped', 'tricks', 'bullet', 'trickLock', 'calmT'];
const BODY_KEYS = ['tier', 'x', 'y', 'px', 'py', 'r', 'r0', 'grow', 'angle', 'spin', 'age', 'air', 'lx', 'pop', 'fly', 'chain', 'linkT', 'arc', 'tarc'];
const LX_KEY = BODY_KEYS.indexOf('lx');

function save() {
  if (s.phase !== 'play') return;
  const d = { lastH: getLastH(), bodies: bodies.map(b => BODY_KEYS.map(k => b[k])) };
  for (const k of SIM_KEYS) d[k] = s[k];
  store.set(SAVE_KEY, d);
}

function load() {
  const d = store.get(SAVE_KEY, null);
  const okTier = t => Number.isInteger(t) && t >= 0 && t <= TOP;
  if (!d || !Array.isArray(d.bodies) || !Array.isArray(d.log) || !Array.isArray(d.marks)) return false;
  if (!(d.current === null || okTier(d.current)) || !okTier(d.next)) return false;
  if (!d.bodies.every(v => Array.isArray(v) && okTier(v[0]) && v.slice(1).every(Number.isFinite))) return false;
  for (const k of SIM_KEYS) s[k] = d[k];
  for (const v of d.bodies) {
    const b = makeBody(v[0], 0, 0);
    BODY_KEYS.forEach((k, i) => { if (i < v.length) b[k] = v[i]; });
    if (v.length <= LX_KEY) b.lx = b.x;  // saved before trickshots existed
    bodies.push(b);
  }
  s.tricks ||= 0;
  s.bullet ||= 0;
  s.trickLock ||= false;
  s.calmT ||= 0;
  resetPhysics(d.lastH || 0);
  s.shownScore = s.score;
  s.heldX = heldXFor(s.current ?? s.next);
  return true;
}

// --- update ---

const keys = {};
let sounds = 0, keyTap = -1e9, keyPour = null;

// Turn this frame's impacts into squash, sound, dust and shake; run squash springs.
function impacts(dt) {
  sounds = 0;
  for (const b of bodies) {
    const v = perSecond(b.hit);
    if (v > HIT_MIN) {
      const I = Math.min(1, (v - HIT_MIN) / 1300);
      const amt = 0.04 + I * 0.13;
      if (amt > b.sq) {
        b.sqA = Math.atan2(b.hny, b.hnx);
        b.sqV += amt * 40;
      }
      if (s.time - b.lastSound > 0.15 && sounds < 3) {
        b.lastSound = s.time;
        sounds++;
        playLand(b.tier, I);
        if (I > 0.25) landFx(b.x, b.y, b.hnx, b.hny, b.r, I);
        if (b.tier >= 6 && I > 0.3) fx.shake = Math.max(fx.shake, I * (b.tier - 4));
      }
    }
    b.hit = 0;
    b.sqV += (-b.sq * SQUASH_K - b.sqV * SQUASH_DAMP) * dt;
    b.sq = clamp(b.sq + b.sqV * dt, -0.3, 0.3);
  }
}

let moodKey = '';

function update(dt) {
  s.tick++;
  s.time += dt;
  // real time: the celebration and camera play through hit-stop and slow-mo
  updateTraces(dt);
  camMoments();
  updateCamera(dt);
  s.restartArmed = Math.max(0, s.restartArmed - dt);
  s.shownScore += (s.score - s.shownScore) * Math.min(1, dt * 12);
  if (Math.abs(s.score - s.shownScore) < 0.5) s.shownScore = s.score;
  s.scorePunch = Math.max(0, s.scorePunch - dt * 4);
  s.chainFlash = s.chainFlash.map(v => Math.max(0, (v || 0) - dt * 1.5));

  const danger = s.phase !== 'over' ? clamp((s.near - 0.5) / 0.5, 0, 1) : 0;
  const key = `${s.fever}|${danger.toFixed(1)}`;
  if (key !== moodKey) {
    moodKey = key;
    setMood({ fever: s.fever, danger });
  }

  // hit-stop: everything holds for a few frames
  if (s.freeze > 0) {
    s.freeze -= dt;
    return;
  }
  s.slowT = Math.max(0, s.slowT - dt);
  s.bullet = Math.max(0, s.bullet - dt);
  // slow-mo: big merges ease to 0.32×, trickshot bullet time to 0.2×
  const gdt = dt * Math.min(1 - 0.68 * clamp(s.slowT / 0.3, 0, 1), 1 - 0.8 * clamp(s.bullet / 0.25, 0, 1));
  updateFx(gdt);
  if (s.phase === 'over') return;

  const dir = (keys.ArrowRight || keys.KeyD ? 1 : 0) - (keys.ArrowLeft || keys.KeyA ? 1 : 0);
  if (dir && s.phase === 'play') s.aimX = clamp(s.aimX + dir * 320 * dt, JAR.left, JAR.right);

  stepPhysics(gdt, onMerge);
  airborne(gdt);
  impacts(gdt);
  settle(gdt);

  if (s.time - s.lastMerge > s.comboWindow) s.combo = 0;
  if (s.fever && (s.feverT -= gdt) <= 0) {
    s.fever = false;
    s.comboWindow = COMBO_WINDOW;
  }

  if (s.current === null) {
    s.cooldown -= gdt;
    if (s.cooldown <= 0) {
      s.current = s.next;
      s.next = roll();
      s.appearT = 0;
    }
  }
  if (s.current !== null) {
    const nx = heldXFor(s.current);
    s.heldVel += ((nx - s.heldX) / dt - s.heldVel) * Math.min(1, dt * 20);
    s.heldX = nx;
  }
  s.heldTilt += (clamp(-s.heldVel * 0.0009, -0.45, 0.45) - s.heldTilt) * Math.min(1, dt * 9);
  s.appearT += dt;
  s.hangAngle = Math.sin(s.time * 1.7) * 0.07;

  let over = false, near = 0;
  for (const b of bodies) {
    if (b.age < OVERFLOW_GRACE) continue;
    const top = b.y - b.r;
    if (top < DANGER_Y) over = true;
    near = Math.max(near, 1 - (top - DANGER_Y) / 90);
  }
  s.near = clamp(near, 0, 1);
  s.overflow = over ? s.overflow + gdt : Math.max(0, s.overflow - gdt);
  if (s.overflow > OVERFLOW_LIMIT) gameOver();

  if (s.near > 0.6 || s.overflow > 0) {
    if ((s.heartT -= dt) <= 0) {
      s.heartT = s.overflow > 0 ? 0.42 : 0.85;
      playHeartbeat(s.overflow > 0 ? 1 : 0.6);
    }
  }

  if ((saveTimer += dt) > 3) {
    saveTimer = 0;
    save();
  }
}

// --- input ---

// The pointer that's aiming (its id), or null. Other fingers can tap the icons
// but never aim, drop or stop a pour.
let finger = null;

// Pour: a quick tap, then a press that stays down, drops piece after piece as
// each one is ready (the same pace as tapping), following the finger. A plain
// press still aims and drops on release. `tap` is the last quick tap; `pour`
// is set while the second press (or key) is down.
let tap = null, down = null, pour = null;

function resetInput() {
  finger = tap = down = pour = keyPour = null;
  keyTap = -1e9;
}

function pourTick(now) {
  if (!pour || s.phase !== 'play' || s.current === null || now - pour.t0 < POUR_HOLD * 1000) return;
  drop();
  pour.n++;
}

function press(name) {
  playUi();
  haptic(0);
  if (name === 'mute') {
    s.muted = !s.muted;
    setMuted(s.muted);
    setVoiceMuted(s.muted);
    store.set('melon_muted', s.muted);
  } else if (name === 'theme') {
    s.dark = !s.dark;
    setTheme(s.dark);
    store.set('melon_dark', s.dark);
  } else if (name === 'lang') {
    langsEl.classList.remove('hidden');
  } else if (name === 'live') {
    if (live.playing && s.phase === 'play') return toast(L(`live · room ${live.code}`, `en vivo · sala ${live.code}`, `dal vivo · stanza ${live.code}`, `实时对战 · 房间 ${live.code}`));
    if (s.phase === 'replay') endReplay();
    openLobby();
  } else if (name === 'restart') {
    if (s.phase === 'replay') endReplay();
    else if (live.playing && s.phase === 'play') {
      // live: no fresh jar mid-race; a double tap gives up this round instead
      if (s.restartArmed > 0) gameOver();
      else s.restartArmed = 2;
    } else if (live.playing) openLobby();
    else if (s.phase !== 'play' || !s.dropped || s.restartArmed > 0) newGame();
    else s.restartArmed = 2;
  }
}

canvas.addEventListener('pointerdown', e => {
  initAudio();
  unlockVoice();
  const p = toWorld(e.clientX, e.clientY);
  for (const [name, b] of Object.entries(BUTTONS)) {
    if (Math.hypot(p.x - b.x, p.y - b.y) < b.r + 6) return press(name);
  }
  if (s.phase === 'replay') return endReplay();  // tap to skip
  if (s.phase !== 'play') return;
  // a primary pointer means no other touch is down, so a stale id can't lock the jar
  if (finger !== null && !e.isPrimary) return;
  finger = e.pointerId;
  canvas.setPointerCapture?.(e.pointerId);
  s.aimX = clamp(p.x, JAR.left, JAR.right);
  const now = performance.now();
  down = { t: now, x: p.x, y: p.y };
  const dbl = tap && now - tap.t < POUR_TAP * 1000 && Math.hypot(p.x - tap.x, p.y - tap.y) < POUR_NEAR;
  pour = dbl ? { t0: now, n: 0 } : null;
  tap = null;
});

canvas.addEventListener('pointermove', e => {
  if (finger === null ? e.pointerType !== 'mouse' : e.pointerId !== finger) return;
  const p = toWorld(e.clientX, e.clientY);
  s.aimX = clamp(p.x, JAR.left, JAR.right);
  // moving before the pour starts means aiming, not pouring
  if (pour && !pour.n && down && Math.hypot(p.x - down.x, p.y - down.y) > POUR_STILL) pour = null;
});

canvas.addEventListener('pointerup', e => {
  if (finger === null || e.pointerId !== finger) return;
  finger = null;
  const p = toWorld(e.clientX, e.clientY), now = performance.now();
  s.aimX = clamp(p.x, JAR.left, JAR.right);
  const poured = pour && pour.n > 0;
  pour = null;
  if (poured) return;  // letting go just stops the pour
  // a quick tap that stayed put arms the double-tap
  if (down && now - down.t < POUR_TAP * 1000 && Math.hypot(p.x - down.x, p.y - down.y) < POUR_STILL) tap = { t: now, x: p.x, y: p.y };
  drop();
});

canvas.addEventListener('pointercancel', e => { if (e.pointerId === finger) finger = pour = null; });

addEventListener('keydown', e => {
  initAudio();
  keys[e.code] = true;
  if (e.code === 'Escape') langsEl.classList.add('hidden');
  if (e.code === 'Space' || e.code === 'ArrowDown' || e.code === 'Enter') {
    if (lobbyOpen() || langsOpen() || lessonOpen()) return;  // let the card's focused button have it
    e.preventDefault();
    if (e.repeat) return;  // still held from a pour: don't skip the card or start a new jar
    if (s.phase === 'over') live.playing ? openLobby() : newGame();
    else if (s.phase === 'replay') endReplay();
    else {
      // double press and hold pours, like double-tap and hold
      const now = performance.now();
      keyPour = now - keyTap < POUR_TAP * 2 * 1000 ? e.code : null;
      pour = keyPour ? { t0: now, n: 0 } : null;
      keyTap = now;
      drop();
    }
  }
});
addEventListener('keyup', e => {
  keys[e.code] = false;
  if (e.code === keyPour) keyPour = pour = null;
});
addEventListener('blur', () => {
  resetInput();
  for (const k in keys) keys[k] = false;  // their keyup went to another window
});

const tapped = fn => () => {
  initAudio();
  playUi();
  haptic(1);
  fn();
};
againBtn.addEventListener('click', tapped(() => (live.playing ? openLobby() : newGame())));
leaveBtn.addEventListener('click', tapped(() => { leaveRoom(); liveCard(); }));
$('lb-invite').addEventListener('click', tapped(invite));
$('lb-leave').addEventListener('click', tapped(closeLobby));
watchBtn.addEventListener('click', tapped(() => watch(s.lastRun, L('your run', 'tu partida', 'la tua partita', '你的一局'))));
watchThemBtn.addEventListener('click', tapped(() => watch(s.vs, L(`${s.vs.name}'s run`, `partida de ${s.vs.name}`, `partita di ${s.vs.name}`, `${s.vs.name}的一局`))));
langsEl.querySelectorAll('[data-lang]').forEach(b => b.addEventListener('click', tapped(() => {
  langsEl.classList.add('hidden');
  if (b.dataset.lang === lang()) return;
  setLang(b.dataset.lang);
  // a card already up behind this one was written in the old language
  if (lessonOpen() || !overEl.classList.contains('hidden')) {
    lessonEl.classList.add('hidden');
    showCard();
  }
})));
langsEl.addEventListener('click', e => { if (e.target === langsEl) langsEl.classList.add('hidden'); });
initLessons(tapped);
shareBtn.addEventListener('click', tapped(share));
whoEl.parentElement.addEventListener('click', tapped(() => {
  const n = cleanName(prompt(L('your name', 'tu nombre', 'il tuo nome', '你的名字'), s.name));
  if (!n) return;
  s.name = n;
  store.set('melon_name', n);
  if (s.lastRun) s.lastRun.name = n;
  whoEl.textContent = n;
}));
document.getElementById('open-board').addEventListener('click', tapped(() => openBoard()));
boardEl.querySelectorAll('[data-b]').forEach(b => b.addEventListener('click', tapped(() => openBoard(b.dataset.b))));
function closeBoard() {
  boardEl.classList.add('hidden');
  if (s.phase === 'over') overEl.classList.remove('hidden');
}
boardEl.addEventListener('click', e => { if (e.target === boardEl) closeBoard(); });
document.getElementById('board-close').addEventListener('click', tapped(closeBoard));

addEventListener('hashchange', () => {
  const link = readLink();
  if (link?.live) openLobby(link.live);
  else if (link) newGame(link.seed, link);
});

addEventListener('resize', resize);
document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
addEventListener('pagehide', save);

// --- loop ---

initRender(canvas);
initMotes();
initLang();
flushPending();
const linked = readLink();
if (linked && !linked.live) newGame(linked.seed, linked);
else if (!load()) newGame();
if (linked?.live) openLobby(linked.live);

let last = performance.now(), acc = 0;
function frame(now) {
  if (!document.hidden) adaptQuality(now - last);
  acc += Math.min(0.1, (now - last) / 1000);
  last = now;
  let n = 0;
  lobbyFrame(now);
  while (acc >= STEP && n++ < 6) {
    // the jar waits while the lobby or language card is up (but a live race waits for nobody's language)
    if (lobbyOpen() || (langsOpen() && !live.playing)) { acc = 0; break; }
    if (s.phase === 'replay') for (let k = replayTicks(); k-- > 0 && s.phase === 'replay';) replayStep();
    else {
      pourTick(now);
      update(STEP);
    }
    acc -= STEP;
  }
  if (n > 6) acc = 0;
  s.pouring = !!pour && pour.n > 0 && s.phase === 'play';  // visual: the guide follows the aim
  render(s);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);

// debug hook for headless checks
window.__melon = { s, bodies, drop, TIERS, fx, makeBody, update, newGame, watch, replayStep, save, load, encodeRun, decodeRun, setLang, live, openLobby };
