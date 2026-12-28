/**
 * Canvas setup and drawing: canvas sized to the letterboxed world (DPR capped
 * at 2 and by a pixel budget, lowered automatically if frames run slow),
 * sprite cache, camera (shake + zoom kicks), beat-synced background, jar,
 * squashing bodies with motion trails, held item, effects, HUD.
 */

import { WORLD_W, WORLD_H, JAR, DANGER_Y, DROP_Y, NEXT, BUTTONS, CHAIN_Y } from './constants.js';
import { TIERS, buildSprite } from './items.js';
import { TAU, mulberry32, rectPts, tracePoly, getGrain } from './paper.js';
import { fx, drawFx, drawBackFx, drawBanners } from './fx.js';
import { drawTraces } from './trace.js';
import { cam, HOME, viewCenter } from './camera.js';
import { beatPhase } from './audio.js';
import { L, langOn, langIcon } from './lang.js';
import { live, rivals } from './live.js';

// Light: warm kraft paper by day. Dark: the same cutouts on dusky violet paper at night.
const THEMES = {
  light: {
    bg: '#efe2c3', glow: '255,250,232', glowA: 0.45, ink: '#4a3426', inkSoft: 'rgba(74,52,38,0.6)',
    inkFaint: '74,52,38', paper: '#fbf5e6', rim: '#fbf5e6', shadow: 'rgba(60,35,15,0.22)', jarBack: '160,110,60', jarBackA: 0.13,
    wall: '#c08f58', floor: '#b5834d', dash: 'rgba(120,80,40,0.35)', strip: '#f6ead0',
  },
  dark: {
    bg: '#2a2638', glow: '150,140,215', glowA: 0.2, ink: '#efe2c3', inkSoft: 'rgba(239,226,195,0.6)',
    inkFaint: '239,226,195', paper: '#3d3750', rim: '#4b4462', shadow: 'rgba(0,0,0,0.38)', jarBack: '12,8,24', jarBackA: 0.3,
    wall: '#8d6a4a', floor: '#7f5e40', dash: 'rgba(40,25,15,0.45)', strip: '#38324a',
  },
};
const pal = { ...THEMES.light };

export function setTheme(dark) {
  Object.assign(pal, THEMES[dark ? 'dark' : 'light']);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', pal.bg);
  if (canvas) { buildSprites(); buildBackground(); }
}

// the scissors margin around each item takes the theme's paper color
function buildSprites() {
  const ppu = view.scale * view.dpr;
  sprites = TIERS.map((_, i) => buildSprite(i, ppu, pal.rim));
}

export const view = { cssW: 0, cssH: 0, dpr: 1, scale: 1, ox: 0, oy: 0, quality: 1 };
let canvas, ctx, sprites = [], jar = null;
let bgCache = null;

const MAX_PIXELS = 2.6e6;  // device-pixel budget for the canvas

// Mali: hand-drawn, with a real bold and every accented letter we need (pinyin
// too); ZCOOL KuaiLe covers Chinese characters (loaded by lang.js on demand). Sizes across
// the game were tuned for Gaegu, which runs small; 0.8 keeps the same widths.
export const FONT_SCALE = 0.8;
export const font = size => `700 ${size * FONT_SCALE}px Mali, 'Comic Sans MS', 'ZCOOL KuaiLe', sans-serif`;

export function initRender(c) {
  canvas = c;
  ctx = c.getContext('2d', { alpha: false });
  const rng = mulberry32(42), W = 14;
  const { left: L, right: R, top: T, bottom: B } = JAR;
  jar = {
    back: rectPts(rng, L, T - 4, R - L, B - T + 4, 16, 0.8),
    left: rectPts(rng, L - W, T - 12, W, B - T + 12, 12, 0.9),
    right: rectPts(rng, R, T - 12, W, B - T + 12, 12, 0.9),
    floor: rectPts(rng, L - W - 3, B, R - L + 2 * W + 6, W, 12, 0.9),
    strip: rectPts(rng, L - 4, CHAIN_Y - 19, R - L + 8, 38, 14, 0.7),
  };
  resize();
}

// The canvas covers only the letterboxed world; the margins are plain CSS.
export function resize() {
  view.scale = Math.min(window.innerWidth / WORLD_W, window.innerHeight / WORLD_H);
  view.cssW = WORLD_W * view.scale;
  view.cssH = WORLD_H * view.scale;
  view.ox = (window.innerWidth - view.cssW) / 2;
  view.oy = (window.innerHeight - view.cssH) / 2;
  const budget = Math.sqrt(MAX_PIXELS / (view.cssW * view.cssH));
  view.dpr = Math.max(0.75, Math.min(2, window.devicePixelRatio || 1, budget) * view.quality);
  canvas.width = Math.round(view.cssW * view.dpr);
  canvas.height = Math.round(view.cssH * view.dpr);
  Object.assign(canvas.style, {
    position: 'absolute', left: view.ox + 'px', top: view.oy + 'px',
    width: view.cssW + 'px', height: view.cssH + 'px',
  });
  buildSprites();
  buildBackground();
}

// Drop resolution when frames keep running long. Call once per frame.
let slowTime = 0, fastTime = 0;
export function adaptQuality(frameMs) {
  if (frameMs > 21) { slowTime += frameMs; fastTime = 0; } else { fastTime += frameMs; slowTime = Math.max(0, slowTime - frameMs * 0.5); }
  if (slowTime > 1500 && view.quality > 0.5) {
    view.quality = Math.max(0.5, view.quality * 0.8);
    slowTime = 0;
    resize();
  }
}

function buildBackground() {
  const w = canvas.width, h = canvas.height;
  bgCache = document.createElement('canvas');
  bgCache.width = w;
  bgCache.height = h;
  const g = bgCache.getContext('2d');
  g.fillStyle = pal.bg;
  g.fillRect(0, 0, w, h);
  const glow = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.max(w, h) * 0.6);
  glow.addColorStop(0, `rgba(${pal.glow},${pal.glowA})`);
  glow.addColorStop(1, `rgba(${pal.glow},0)`);
  g.fillStyle = glow;
  g.fillRect(0, 0, w, h);
  g.fillStyle = g.createPattern(getGrain(), 'repeat');
  g.fillRect(0, 0, w, h);

  // page margins match the canvas paper
  const tile = getGrain();
  document.body.style.backgroundImage = `url(${tile.toDataURL()})`;
  document.body.style.backgroundSize = `${tile.width / (window.devicePixelRatio || 1)}px`;
}

// Red edges only: four gradient bands instead of a full-screen radial fill.
function drawVignette(W, H) {
  const bw = W * 0.22, bh = H * 0.14, red = 'rgba(200,40,40,0.9)', clear = 'rgba(200,40,40,0)';
  const band = (x0, y0, x1, y1, rx, ry, rw, rh) => {
    const g = ctx.createLinearGradient(x0, y0, x1, y1);
    g.addColorStop(0, red);
    g.addColorStop(0.35, 'rgba(200,40,40,0.35)');
    g.addColorStop(1, clear);
    ctx.fillStyle = g;
    ctx.fillRect(rx, ry, rw, rh);
  };
  band(0, 0, bw, 0, 0, 0, bw, H);
  band(W, 0, W - bw, 0, W - bw, 0, bw, H);
  band(0, 0, 0, bh, 0, 0, W, bh);
  band(0, H, 0, H - bh, 0, H - bh, W, bh);
}

export function toWorld(clientX, clientY) {
  return { x: (clientX - view.ox) / view.scale, y: (clientY - view.oy) / view.scale };
}

export function render(s) {
  const beat = beatPhase();
  const pump = (1 - beat) ** 3;  // spikes on each beat
  const W = canvas.width, H = canvas.height;

  // --- background: one cached blit, plus a stretched wash in fever ---
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.drawImage(bgCache, 0, 0);
  if (s.fever) {
    // solid fill is the cheapest full-screen pass; hue variety comes from the jar, motes and confetti
    ctx.fillStyle = `hsla(${(s.time * 90) % 360},90%,70%,${0.32 + pump * 0.12})`;
    ctx.fillRect(0, 0, W, H);
  }

  // --- camera: shake and zoom kick around the jar ---
  const k = view.scale * view.dpr;
  const shake = fx.shake + (s.overflow > 0 ? 1.2 : 0);
  const sx = shake ? (Math.random() - 0.5) * shake : 0;
  const sy = shake ? (Math.random() - 0.5) * shake : 0;
  const z = cam.z * (1 + fx.zoom + (s.fever ? pump * 0.006 : 0));
  const [cx, cy] = viewCenter(z);
  ctx.setTransform(k * z, 0, 0, k * z, (sx + HOME.x - cx * z) * k, (sy + HOME.y - cy * z) * k);

  drawBackFx(ctx, s.fever, s.time, beat);
  drawJarBack(s, pump);
  if (s.phase !== 'over' && (s.current !== null || (s.pouring && s.phase === 'play'))) drawGuide(s);
  drawBodies(s);
  drawJarFront(s, pump);
  drawDanger(s);
  if (s.current !== null && s.phase !== 'over') drawHeld(s, pump);
  if (!s.dropped && s.phase === 'play') {
    ctx.globalAlpha = 0.45 + 0.15 * Math.sin(s.time * 3);
    text(L('drag to aim, let go to drop', 'arrastra y suelta', 'trascina e lascia cadere', '拖动瞄准，松手落下'), WORLD_W / 2, 440, 20, 'center', pal.ink);
    ctx.globalAlpha = 1;
  }
  drawTraces(ctx, pal);
  drawFx(ctx, font);
  // HUD and banners stay put while the camera moves
  ctx.setTransform(k, 0, 0, k, sx * k * 0.5, sy * k * 0.5);
  drawHud(s, pump);
  drawBanners(ctx, font, s.time);

  // --- screen space overlays ---
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  if (s.near > 0.35 && s.phase !== 'over') {
    ctx.globalAlpha = Math.min(1, (s.near - 0.35) / 0.65 * (0.25 + 0.2 * Math.sin(s.time * (s.overflow > 0 ? 14 : 5)) ** 2) + (s.overflow > 0 ? 0.15 : 0));
    drawVignette(W, H);
    ctx.globalAlpha = 1;
  }
  if (fx.whiteout > 0) {
    ctx.fillStyle = `rgba(255,252,240,${fx.whiteout ** 2 * 0.7})`;
    ctx.fillRect(0, 0, W, H);
  }
}

// sq > 0 squashes along angle sqA (and bulges across it); sq < 0 stretches.
export function drawItem(tier, x, y, angle = 0, scale = 1, sq = 0, sqA = 0) {
  const sp = sprites[tier], w = sp.size / sp.ppu;
  ctx.save();
  ctx.translate(x, y);
  if (sq) {
    ctx.rotate(sqA);
    ctx.scale(1 - sq, 1 + sq * 0.8);
    ctx.rotate(-sqA);
  }
  if (angle) ctx.rotate(angle);
  if (scale !== 1) ctx.scale(scale, scale);
  ctx.drawImage(sp.canvas, -w / 2, -w / 2, w, w);
  ctx.restore();
}

function text(str, x, y, size, align = 'left', color = pal.ink) {
  ctx.font = font(size);
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = color;
  ctx.fillText(str, x, y);
}

function cutout(pts, color, dx = 2, dy = 3) {
  ctx.save();
  ctx.translate(dx, dy);
  tracePoly(ctx, pts);
  ctx.fillStyle = pal.shadow;
  ctx.fill();
  ctx.restore();
  tracePoly(ctx, pts);
  ctx.fillStyle = color;
  ctx.fill();
}

function drawJarBack(s, pump) {
  tracePoly(ctx, jar.back);
  ctx.fillStyle = s.fever ? `rgba(255,255,255,${0.16 + pump * 0.12})` : `rgba(${pal.jarBack},${pal.jarBackA})`;
  ctx.fill();
}

function drawJarFront(s, pump) {
  const wall = s.fever ? `hsl(${(s.time * 90 + 30) % 360},55%,${55 + pump * 12}%)` : pal.wall;
  const floor = s.fever ? `hsl(${(s.time * 90 + 50) % 360},50%,${50 + pump * 12}%)` : pal.floor;
  cutout(jar.left, wall);
  cutout(jar.right, wall);
  cutout(jar.floor, floor);
  // corrugation dashes
  ctx.strokeStyle = pal.dash;
  ctx.lineWidth = 1.2;
  ctx.setLineDash([3, 9]);
  ctx.beginPath();
  for (const x of [JAR.left - 7, JAR.right + 7]) {
    ctx.moveTo(x, JAR.top - 4);
    ctx.lineTo(x, JAR.bottom - 2);
  }
  ctx.moveTo(JAR.left - 10, JAR.bottom + 7);
  ctx.lineTo(JAR.right + 10, JAR.bottom + 7);
  ctx.stroke();
  ctx.setLineDash([]);
}

function drawBodies(s) {
  const bodies = s.bodies;
  ctx.beginPath();
  for (const b of bodies) {
    ctx.moveTo(b.x + 1.5 + b.r, b.y + 3);
    ctx.arc(b.x + 1.5, b.y + 3, b.r, 0, TAU);
  }
  ctx.fillStyle = pal.shadow;
  ctx.fill();
  // motion trails for fast movers
  for (const b of bodies) {
    const vx = b.x - b.px, vy = b.y - b.py, sp = Math.hypot(vx, vy);
    if (sp < 1.6) continue;
    for (let i = 3; i >= 1; i--) {
      ctx.globalAlpha = 0.12 * (4 - i) * Math.min(1, (sp - 1.6) / 2);
      drawItem(b.tier, b.x - vx * i * 2.2, b.y - vy * i * 2.2, b.angle, b.r / b.R);
    }
  }
  ctx.globalAlpha = 1;
  for (const b of bodies) {
    // pieces above the line tremble while the overflow timer runs
    const tr = s.overflow > 0 && b.y - b.r < DANGER_Y + 10 ? (Math.random() - 0.5) * 2.4 : 0;
    drawItem(b.tier, b.x + tr, b.y, b.angle, b.r / b.R, b.sq, b.sqA);
  }
}

function surfaceY(x, bodies) {
  let y = JAR.bottom;
  for (const b of bodies) {
    const dx = x - b.x;
    if (Math.abs(dx) < b.r) {
      const top = b.y - Math.sqrt(b.r * b.r - dx * dx);
      if (top < y && top > DROP_Y) y = top;
    }
  }
  return y;
}

function drawGuide(s) {
  // while pouring the next piece is only held for an instant, so the guide follows the aim
  const r = TIERS[s.current ?? s.next].r;
  const x = s.current !== null ? s.heldX : Math.max(JAR.left + r, Math.min(JAR.right - r, s.aimX));
  const y1 = surfaceY(x, s.bodies);
  ctx.strokeStyle = s.fever ? `hsla(${(s.time * 200) % 360},80%,50%,0.5)` : `rgba(${pal.inkFaint},${s.pouring ? 0.4 : 0.22})`;
  ctx.lineWidth = s.pouring ? 2.4 : 1.6;
  ctx.setLineDash([4, 7]);
  ctx.lineDashOffset = -s.time * (s.pouring ? 140 : 30);
  ctx.beginPath();
  ctx.moveTo(x, DROP_Y + r + 4);
  ctx.lineTo(x, y1);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
  // landing marker
  ctx.fillStyle = `rgba(${pal.inkFaint},0.25)`;
  ctx.beginPath();
  ctx.ellipse(x, y1, 6, 2.2, 0, 0, TAU);
  ctx.fill();
}

function drawHeld(s, pump) {
  const t = Math.min(1, s.appearT / 0.18);
  const pop = t < 1 ? 1 + 2.70158 * (t - 1) ** 3 + 1.70158 * (t - 1) ** 2 : 1;
  const r = TIERS[s.current].r;
  const tremble = s.overflow > 0 ? (Math.random() - 0.5) * 2 : 0;
  const y = DROP_Y - pump * 2.5;
  ctx.beginPath();
  ctx.arc(s.heldX + 1.5, y + 3, r * pop, 0, TAU);
  ctx.fillStyle = pal.shadow;
  ctx.fill();
  // stretch sideways with aim speed
  const stretch = Math.max(-0.25, Math.min(0.25, s.heldVel * 0.0006));
  drawItem(s.current, s.heldX + tremble, y, s.hangAngle + s.heldTilt, pop, -Math.abs(stretch), 0);
}

function drawDanger(s) {
  let a = 0.22 + 0.5 * s.near;
  if (s.overflow > 0) a = 0.55 + 0.45 * Math.sin(s.time * 18);
  ctx.strokeStyle = `rgba(205,70,60,${a})`;
  ctx.lineWidth = 2.2 + (s.overflow > 0 ? 1.5 : 0);
  ctx.setLineDash([9, 7]);
  ctx.lineDashOffset = s.overflow > 0 ? s.time * 60 : 0;
  ctx.beginPath();
  ctx.moveTo(JAR.left + 2, DANGER_Y);
  ctx.lineTo(JAR.right - 2, DANGER_Y);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.lineDashOffset = 0;
}

function paperDisc(x, y, r) {
  ctx.beginPath();
  ctx.arc(x + 1.5, y + 2.5, r, 0, TAU);
  ctx.fillStyle = pal.shadow;
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y, r, 0, TAU);
  ctx.fillStyle = pal.paper;
  ctx.fill();
}

function drawHud(s, pump) {
  text(L('score', 'puntos', 'punti', '分数'), 28, 30, 17, 'left', pal.inkSoft);
  const punch = 1 + s.scorePunch * 0.35;
  ctx.save();
  ctx.translate(26, 70);
  ctx.scale(punch, punch);
  ctx.rotate(-s.scorePunch * 0.06);
  text(String(Math.round(s.shownScore)), 0, 0, 42, 'left', s.fever ? `hsl(${(s.time * 300) % 360},70%,40%)` : pal.ink);
  ctx.restore();
  text(L('best ', 'récord ', 'record ', '最高 ') + (s.phase === 'play' ? Math.max(s.best, s.score) : s.best), 28, 94, 17, 'left', pal.inkSoft);

  // challenge: their score at the same drop count, and how far ahead you are
  if (s.vs && s.phase === 'play') {
    const v = s.vs, d = s.log.length;
    const diff = s.score - (d < v.marks.length ? v.marks[d] : v.score);
    const label = 'vs ' + v.name + ' ';
    text(label, 28, 122, 15, 'left', pal.inkSoft);
    const w = ctx.measureText(label).width;
    text((diff >= 0 ? '+' : '') + diff, 28 + w, 122, 17, 'left', diff >= 0 ? '#4f9a4a' : '#c0453b');
  }

  // live versus: each rival's score right now, and your lead over them
  if (live.playing && s.phase === 'play') {
    rivals().slice(0, 3).forEach((p, i) => {
      const y = 122 + i * 20, diff = s.score - p.score;
      const label = (p.over ? '✗ ' : '● ') + p.name + ': ' + p.score + '  ';
      text(label, 28, y, 15, 'left', pal.inkSoft);
      const w = ctx.measureText(label).width;
      text((diff >= 0 ? '+' : '') + diff, 28 + w, y, 17, 'left', diff >= 0 ? '#4f9a4a' : '#c0453b');
    });
  }

  // replay: whose run, progress along the top of the jar
  if (s.phase === 'replay' && s.replay) {
    const r = s.replay, p = Math.min(1, s.tick / Math.max(1, r.run.end)), w = JAR.right - JAR.left;
    text('▶ ' + r.label + '  ·  ' + L('tap to skip', 'toca para saltar', 'tocca per saltare', '点一下跳过'), WORLD_W / 2, 180, 16, 'center', pal.inkSoft);
    ctx.fillStyle = `rgba(${pal.inkFaint},0.15)`;
    ctx.fillRect(JAR.left, 188, w, 3);
    ctx.fillStyle = '#c0453b';
    ctx.fillRect(JAR.left, 188, w * p, 3);
  }

  // combo + fever meters
  if (s.combo >= 2 && s.time - s.lastMerge < s.comboWindow) {
    const left = 1 - (s.time - s.lastMerge) / s.comboWindow;
    text('×' + s.comboMult.toFixed(1), 150, 64, 24 + pump * 3, 'left', '#c0453b');
    ctx.fillStyle = 'rgba(192,69,59,0.25)';
    ctx.fillRect(150, 72, 50, 4);
    ctx.fillStyle = '#c0453b';
    ctx.fillRect(150, 72, 50 * left, 4);
  }
  if (s.fever) {
    const left = s.feverT / s.feverMax;
    text(L('FEVER', 'FIEBRE', 'FEBBRE', '狂热'), 150, 100, 18, 'left', `hsl(${(s.time * 400) % 360},85%,48%)`);
    for (let i = 0; i < 20; i++) {
      if (i / 20 > left) break;
      ctx.fillStyle = `hsl(${(i * 18 + s.time * 300) % 360},85%,60%)`;
      ctx.fillRect(150 + i * 2.6, 104, 2.2, 4);
    }
  }

  text(L('next', 'sigue', 'prossimo', '下一个'), NEXT.x, 30, 17, 'center', pal.inkSoft);
  paperDisc(NEXT.x, NEXT.y, NEXT.r + pump * 1.2);
  drawItem(s.next, NEXT.x, NEXT.y, Math.sin(s.time * 2) * 0.1, Math.min(1, 19 / TIERS[s.next].r));

  const { mute, restart } = BUTTONS;
  paperDisc(mute.x, mute.y, mute.r);
  paperDisc(restart.x, restart.y, restart.r);
  ctx.strokeStyle = pal.ink;
  ctx.fillStyle = pal.ink;
  ctx.lineWidth = 2.4;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  // restart: circular arrow
  ctx.beginPath();
  ctx.arc(restart.x, restart.y, 7.5, -0.35 * Math.PI, 1.3 * Math.PI);
  ctx.stroke();
  const ax = restart.x + 7.5 * Math.cos(-0.35 * Math.PI), ay = restart.y + 7.5 * Math.sin(-0.35 * Math.PI);
  ctx.beginPath();
  ctx.moveTo(ax - 5.5, ay - 2.5);
  ctx.lineTo(ax + 0.5, ay - 0.5);
  ctx.lineTo(ax - 1, ay + 5.5);
  ctx.stroke();
  // mute: speaker + waves or cross
  ctx.beginPath();
  ctx.moveTo(mute.x - 8, mute.y - 3);
  ctx.lineTo(mute.x - 4, mute.y - 3);
  ctx.lineTo(mute.x + 1, mute.y - 7.5);
  ctx.lineTo(mute.x + 1, mute.y + 7.5);
  ctx.lineTo(mute.x - 4, mute.y + 3);
  ctx.lineTo(mute.x - 8, mute.y + 3);
  ctx.closePath();
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.beginPath();
  if (s.muted) {
    ctx.moveTo(mute.x + 4, mute.y - 4); ctx.lineTo(mute.x + 10, mute.y + 4);
    ctx.moveTo(mute.x + 10, mute.y - 4); ctx.lineTo(mute.x + 4, mute.y + 4);
  } else {
    ctx.arc(mute.x + 2, mute.y, 5, -0.9, 0.9);
    ctx.moveTo(mute.x + 2 + 9 * Math.cos(-0.9), mute.y + 9 * Math.sin(-0.9));
    ctx.arc(mute.x + 2, mute.y, 9, -0.9, 0.9);
  }
  ctx.stroke();
  drawThemeIcon(s.dark);
  drawLangIcon();
  drawLiveIcon();
  if (s.restartArmed > 0) text(live.playing && s.phase === 'play' ? L('tap to give up', 'toca para rendirte', 'tocca per arrenderti', '再点一下认输') : L('tap again', 'otra vez', 'tocca ancora', '再点一下'), restart.x - 4, restart.y + 36, 15, 'right', '#c0453b');

  // growth chain
  cutout(jar.strip, pal.strip, 1.5, 2.5);
  const step = (JAR.right - JAR.left) / TIERS.length;
  TIERS.forEach((t, i) => {
    const cx = JAR.left + step * (i + 0.5), ir = 7 + i * 0.95;
    if (i <= s.discovered) {
      const lit = s.chainFlash[i] || 0;
      const bob = i === s.biggest ? Math.sin(s.time * 4) * 1.5 : 0;
      drawItem(i, cx, CHAIN_Y + bob - lit * 6, lit * Math.sin(s.time * 30) * 0.3, (ir / t.r) * (1 + lit * 0.5));
    } else {
      ctx.beginPath();
      ctx.arc(cx, CHAIN_Y, ir, 0, TAU);
      ctx.fillStyle = `rgba(${pal.inkFaint},0.14)`;
      ctx.fill();
      text('?', cx, CHAIN_Y + 5, 15, 'center', `rgba(${pal.inkFaint},0.4)`);
    }
  });
}

// Bare "vs": faint, in the accent color while in a live room.
function drawLiveIcon() {
  const { x, y } = BUTTONS.live;
  ctx.globalAlpha = live.code ? 0.95 : 0.45;
  text('vs', x, y + 5, 19, 'center', live.code ? '#c0453b' : pal.ink);
  ctx.globalAlpha = 1;
}

// The current language's code: faint in English, in the accent color otherwise.
function drawLangIcon() {
  const { x, y } = BUTTONS.lang;
  ctx.globalAlpha = langOn() ? 0.95 : 0.45;
  text(langIcon(), x, y + 5, 19, 'center', langOn() ? '#c0453b' : pal.ink);
  ctx.globalAlpha = 1;
}

// Bare icon, no paper disc: a crescent by day (tap for night), a small sun at night.
function drawThemeIcon(dark) {
  const { x, y } = BUTTONS.theme;
  ctx.save();
  ctx.globalAlpha = 0.45;
  ctx.fillStyle = ctx.strokeStyle = pal.ink;
  if (dark) {
    ctx.beginPath();
    ctx.arc(x, y, 3.6, 0, TAU);
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8, c = Math.cos(a), sn = Math.sin(a);
      ctx.moveTo(x + c * 6, y + sn * 6);
      ctx.lineTo(x + c * 8.2, y + sn * 8.2);
    }
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.clip();
    ctx.beginPath();
    ctx.arc(x, y, 7, 0, TAU);
    ctx.moveTo(x + 10, y - 3);
    ctx.arc(x + 4, y - 3, 6, 0, TAU);
    ctx.fill('evenodd');
  }
  ctx.restore();
}
