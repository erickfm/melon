/**
 * Live versus: a room code shared by link (`#live=ABCD`). Everyone in the room
 * gets the same seed (so the same fruits in the same order) and starts on the
 * same countdown; only your drops differ. Each client posts a heartbeat to the
 * scores API about once a second with its score, and gets everyone else's back.
 *
 * Rounds: each rematch bumps the room's round, and with it the seed.
 */

import { API, playerId } from './net.js';

const LETTERS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';  // no I/O, so codes read clearly aloud
export const newCode = () => Array.from({ length: 4 }, () => LETTERS[(Math.random() * LETTERS.length) | 0]).join('');
export const cleanCode = c => (/^[A-Z]{4}$/.test(String(c ?? '').toUpperCase()) ? String(c).toUpperCase() : null);

export const live = {
  code: null,       // room we're in, or null
  round: 0,         // 0 = take whatever round the room is on
  ready: false,     // waiting in the lobby for this round to start
  playing: false,   // a live round is on (or just ended) in the jar
  startAt: null,    // performance.now() when the round starts
  seed: 0,
  players: [],      // everyone else, as the server last told us
  last: {},         // name → each rival's latest state in our round (kept once they move on to a rematch)
  error: '',
};

let timer = 0, busy = false, hooks = null, gen = 0;

// hooks: { state() → {name, score, drops, over}, onUpdate(), onStart(seed) }
export function joinRoom(code, h) {
  if (live.code && live.code !== code) leaveRoom();
  hooks = h;
  Object.assign(live, { code, round: 0, ready: true, playing: false, startAt: null, players: [], last: {}, error: '' });
  gen++;
  clearInterval(timer);
  timer = setInterval(beat, 1000);
  beat();
}

// Ask for the next round (the room starts it once two players are ready).
export function rematch() {
  if (!live.code) return;
  Object.assign(live, { round: live.round + 1, ready: true, playing: false, startAt: null });
  beat();
}

export function leaveRoom() {
  if (!live.code) return;
  const body = { player: playerId, round: 0, leave: true };
  fetch(`${API}/live/${live.code}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), keepalive: true }).catch(() => {});
  clearInterval(timer);
  gen++;
  Object.assign(live, { code: null, round: 0, ready: false, playing: false, startAt: null, players: [], error: '' });
}

// Rivals in our round; someone who already asked for a rematch shows their final score.
export const rivals = () => live.players.map(p => (p.round === live.round ? p : p.round > live.round ? live.last[p.name] : null)).filter(Boolean);

// Called every frame: fires onStart when the countdown runs out.
export function tickLive(now) {
  if (live.ready && live.startAt !== null && now >= live.startAt) {
    live.ready = false;
    live.playing = true;
    live.startAt = null;
    live.last = {};
    live.players = live.players.map(p => ({ ...p, score: 0, drops: 0, over: false }));
    hooks?.onStart(live.seed);
  }
}

async function beat() {
  if (busy || !live.code || document.hidden) return;
  busy = true;
  const g = gen, t0 = performance.now();
  const me = hooks.state();
  const body = {
    player: playerId, name: me.name, round: live.round, ready: live.ready,
    score: live.playing ? me.score : 0, drops: live.playing ? me.drops : 0, over: live.playing && me.over,
  };
  try {
    const res = await fetch(`${API}/live/${live.code}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      signal: AbortSignal.timeout?.(5000),
    });
    const data = await res.json().catch(() => ({}));
    if (g !== gen) return;
    if (!res.ok) throw new Error(data.error || res.statusText);
    const t1 = performance.now();
    live.error = '';
    if (live.round === 0) live.round = data.round;
    live.players = data.players.filter(p => !p.me);
    for (const p of live.players) if (p.round === live.round && live.playing) live.last[p.name] = p;
    if (live.ready && data.round === live.round) {
      live.seed = data.seed;
      // the server's clock says when; aim for the middle of the round trip
      if (data.start_in !== null && live.startAt === null) live.startAt = t1 + data.start_in - (t1 - t0) / 2;
    }
  } catch (e) {
    if (g === gen) live.error = e.message === 'room full' ? 'full' : 'offline';
  } finally {
    busy = false;
    if (g === gen) hooks?.onUpdate();
  }
}
