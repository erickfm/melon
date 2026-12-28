/**
 * Languages: English (default), Spanish, Italian and Chinese, chosen from the
 * card behind the bare language icon ("en", "es", "it", "中").
 *
 * In play: the game's words switch (`L(en, es, it, zh)` everywhere) and a
 * voice in that language (speechSynthesis) cheers combos with numbers and big
 * merges with everyday praise.
 * Between runs: after each run of 10+ drops, the next everyday dialogue
 * (es-/it-/zh-lessons.js) with one key phrase. Tap a word for its meaning and
 * sound, tap a speaker to hear the line, 🔊 plays the whole thing in two
 * voices, "english" shows each line's translation, ‹ › flips back through the
 * phrasebook. Words looked up before get a dotted underline. Chinese shows
 * pinyin above every word.
 *
 * State lives in localStorage `melon_lang`:
 * { lang, es: {next, looked: {word: n}}, it: {…}, zh: {…} }, so each language
 * keeps its own place.
 */

import * as esL from './es-lessons.js';
import * as itL from './it-lessons.js';
import * as zhL from './zh-lessons.js';

const ORDER = ['en', 'es', 'it', 'zh'];

// Per language: icon, lesson content, how to split a line into words, the
// growth chain (shown, never spoken), numbers, praise and voice preferences.
const LANGS = {
  en: { icon: 'en', name: 'english', html: 'en' },
  es: {
    icon: 'es', name: 'español', html: 'es', hello: '¡Hola!', ...esL,
    word: /([A-Za-zÁÉÍÓÚÑÜáéíóúñü]+)/,
    names: ['semilla', 'brote', 'trébol', 'margarita', 'rosa', 'amapola', 'girasol', 'repollo', 'calabaza', 'melón'],
    fem: [0, 3, 4, 5, 8],
    fresh: (n, f) => `¡${f ? 'nueva: la' : 'nuevo: el'} ${n}!`,
    grew: (n, f) => `cultivaste ${f ? 'una' : 'un'} ${n}`,
    numbers: ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve', 'diez'],
    shout: n => `¡${n}!`,
    praise: ['¡muy bien!', '¡eso!', '¡qué bien!', '¡excelente!', '¡bravo!', '¡así se hace!'],
    // Latin American first
    voice: /^es/, rank: l => (l === 'es-mx' ? 0 : l === 'es-us' || l === 'es-419' ? 1 : l !== 'es-es' ? 2 : 3),
    male: /juan|jorge|diego|carlos|andr[eé]s|pablo|enrique|ra[uú]l/i,
  },
  it: {
    icon: 'it', name: 'italiano', html: 'it', hello: 'Ciao!', ...itL,
    word: /([A-Za-zÀ-ÖØ-öø-ÿ]+['’]?)/,  // "l’insalata" → l’ + insalata
    names: ['seme', 'germoglio', 'trifoglio', 'margherita', 'rosa', 'papavero', 'girasole', 'cavolo', 'zucca', 'melone'],
    fem: [3, 4, 8],
    fresh: (n, f) => `${f ? 'nuova: la' : 'nuovo: il'} ${n}!`,
    grew: (n, f) => `hai coltivato ${f ? 'una' : 'un'} ${n}`,
    numbers: ['zero', 'uno', 'due', 'tre', 'quattro', 'cinque', 'sei', 'sette', 'otto', 'nove', 'dieci'],
    shout: n => `${n}!`,
    praise: ['ottimo!', 'perfetto!', 'che bello!', 'fantastico!', 'evviva!', 'così si fa!'],
    voice: /^it/, rank: () => 0,
    male: /luca|diego|cosimo|giorgio|giuseppe|benigno|calimero|cataldo|gianni|lisandro|rinaldo/i,
  },
  zh: {
    icon: '中', name: '中文', html: 'zh-Hans', hello: '你好！', ...zhL,
    word: /([\u4e00-\u9fff]+)/,  // lines are written with spaces between words
    names: ['种子', '嫩芽', '三叶草', '雏菊', '玫瑰', '虞美人', '向日葵', '卷心菜', '南瓜', '蜜瓜'],
    fem: [],
    fresh: n => `新发现：${n}！`,
    grew: (n, f, t) => `种出了一${'粒棵株朵朵朵朵棵个个'[t]}${n}`,
    numbers: ['零', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'],
    shout: n => `${n}!`,
    praise: ['太棒了！', '真好！', '厉害！', '好极了！', '真不错！', '漂亮！'],
    // Mandarin only: zh-HK voices speak Cantonese
    voice: /^(zh(?!-hk|-mo)|cmn)/, rank: l => (/cn|hans|cmn/.test(l) ? 0 : 1),
    male: /li-?mu|yunxi|yunyang|yunjian|kangkang|zhiwei/i,
  },
};

const KEY = 'melon_lang', OLD = 'melon_es';
const read = k => { try { const v = JSON.parse(localStorage.getItem(k)); return v && typeof v === 'object' ? v : {}; } catch { return {}; } };
const saved = read(KEY);
if (!saved.lang) {
  // Spanish progress from before there were other languages
  const old = read(OLD);
  if (old.on) saved.lang = 'es';
  if (old.v === 2) saved.es = old;  // before v2, `next` counted something else
}
// anything malformed falls back to a fresh start, so a bad save can't break the cards
const st = { lang: ORDER.includes(saved.lang) ? saved.lang : 'en' };
for (const k of ORDER.slice(1)) {
  const { next, looked } = saved[k] || {};
  st[k] = { next: Math.max(0, next | 0), looked: looked && typeof looked === 'object' ? looked : {} };
}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
persist();
try { localStorage.removeItem(OLD); } catch {}

const cur = () => LANGS[st.lang];
const mine = () => st[st.lang];          // this language's progress
export const lang = () => st.lang;
export const langOn = () => st.lang !== 'en';
export const langIcon = () => cur().icon;
export const L = (...by) => by[ORDER.indexOf(st.lang)] ?? by[0];

const grown = (f, t) => cur()[f](cur().names[t], cur().fem.includes(t), t);
export const newTier = (t, en) => (langOn() ? grown('fresh', t) : `new: ${en}!`);
export const grewTier = (t, en) => (langOn() ? grown('grew', t) : `grew a ${en}`);
export const comboShout = n => (langOn() ? cur().shout(cur().numbers[n] ?? String(n)) : '');
export const praise = () => (langOn() ? cur().praise[(Math.random() * cur().praise.length) | 0] : '');

// --- voices: a woman's for the learner's lines and the game, a man's for the partner ---

let voiceF = null, voiceM = null, muted = false, speaking = -1, unlocked = false;
const synth = typeof speechSynthesis !== 'undefined' ? speechSynthesis : null;
const NOVELTY = /eddy|flo\b|grandma|grandpa|reed|rocko|sandy|shelley/i;  // Apple's cartoonish ones: last resort

function pickVoices() {
  voiceF = voiceM = null;
  if (!synth || !langOn()) return;
  const { voice, rank, male } = cur();
  const code = v => v.lang.replace('_', '-').toLowerCase();
  const score = v => rank(code(v)) + (NOVELTY.test(v.name) ? 10 : 0);
  const isMale = v => male.test(v.name) || /\bmale|hombre/i.test(v.name);
  const vs = synth.getVoices().filter(v => voice.test(code(v))).sort((a, b) => score(a) - score(b));
  voiceM = vs.find(isMale) || null;
  voiceF = vs.find(v => !isMale(v)) || voiceM;
  voiceM ||= voiceF;
}
if (synth) {
  pickVoices();
  synth.addEventListener?.('voiceschanged', pickVoices);
}

export function setVoiceMuted(m) {
  muted = m;
  if (m) synth?.cancel();
}

// iOS only lets speech start from a user gesture; call this from one.
export function unlockVoice() {
  if (!synth || unlocked || !langOn()) return;
  unlocked = true;
  const u = new SpeechSynthesisUtterance(' ');
  u.volume = 0;
  synth.speak(u);
}

function utter(text, { male = false, rate = 1, onend } = {}) {
  const v = male ? voiceM : voiceF;
  const u = new SpeechSynthesisUtterance(text);
  u.voice = v;
  u.lang = v.lang;
  u.rate = rate;
  // one voice for both parts: pitch tells them apart
  if (voiceM === voiceF) u.pitch = male ? 0.8 : 1.15;
  u.onend = onend;
  return u;
}

// Higher priority interrupts lower; equal or lower is dropped while talking.
export function say(text, priority = 0, opts = {}) {
  if (!synth || !langOn() || muted || !voiceF) return;
  if (synth.speaking && priority <= speaking) return;
  synth.cancel();
  speaking = priority;
  synth.speak(utter(text, { rate: 1.05, ...opts, onend: () => { speaking = -1; } }));
}

// A line as it should be read: pauses for the dots, no gaps between Chinese words.
const spoken = text => (st.lang === 'zh' ? text.replace(/ /g, '').replace(/…+/g, '，') : text.replace(/…/g, ', '));

// A whole dialogue, line by line, each speaker in their own voice.
function sayLines(lines) {
  if (!synth || muted || !voiceF) return;
  synth.cancel();
  speaking = 9;
  lines.forEach(([who, text], i) => synth.speak(utter(spoken(text), {
    male: who !== cur().ME, rate: 0.9, onend: i === lines.length - 1 ? () => { speaking = -1; } : undefined,
  })));
}

// --- the between-runs dialogue ---

const $ = id => document.getElementById(id);
let shown = 0, onDone = null;

export const hasLesson = () => langOn() && mine().next < cur().DIALOGUES.length;

// After a run: unlock the next dialogue and show it; calls done() when closed.
export function showLesson(done) {
  onDone = done;
  shown = mine().next;
  mine().next = Math.min(cur().DIALOGUES.length, shown + 1);
  persist();
  renderLesson();
  $('lesson').classList.remove('hidden');
}

const keyOf = w => w.toLowerCase().replace('’', "'");  // the form GLOSS is keyed by

// A line of text → tappable word spans; `hi` marks the key phrase's words.
function words(text, into, hi = null) {
  const zh = st.lang === 'zh';
  for (const part of text.split(cur().word)) {
    const key = keyOf(part), g = cur().GLOSS[key];
    if (!g) {
      into.append(zh ? part.replace(/ /g, '') : part);
      continue;
    }
    const w = document.createElement('span');
    w.className = 'w' + (mine().looked[key] ? ' seen' : '') + (hi?.has(key) ? ' key' : '');
    if (zh) {
      const ruby = document.createElement('ruby'), rt = document.createElement('rt');
      rt.textContent = g[0];
      ruby.append(part, rt);
      w.append(ruby);
    } else w.textContent = part;
    w.addEventListener('click', e => { e.stopPropagation(); gloss(w, part, key); });
    into.append(w);
  }
}

function renderLesson() {
  const { DIALOGUES, ME, word, html } = cur();
  const dl = DIALOGUES[shown];
  $('ls-scene').textContent = `${dl.icon} ${dl.scene[0]}`;
  $('ls-scene-en').textContent = dl.scene[1];
  const keyWords = new Set(dl.phrase[0].split(word).map(keyOf));
  const box = $('ls-lines');
  box.replaceChildren();
  for (const [who, text, en] of dl.lines) {
    const row = document.createElement('div');
    row.className = 'ln' + (who === ME ? ' me' : '');
    const name = document.createElement('button');
    name.className = 'who';
    name.textContent = who;
    name.addEventListener('click', () => say(spoken(text), 9, { male: who !== ME, rate: 0.9 }));
    const bubble = document.createElement('div');
    bubble.className = 'bubble';
    const p = document.createElement('p');
    p.lang = html;
    words(text, p, keyWords);
    const tr = document.createElement('p');
    tr.className = 'tr';
    tr.textContent = en;
    bubble.append(p, tr);
    row.append(name, bubble);
    box.append(row);
  }
  $('lesson').classList.remove('english');
  const ph = $('ls-phrase');
  ph.lang = html;
  ph.replaceChildren();
  words(dl.phrase[0], ph);
  $('ls-phrase-en').textContent = dl.phrase[1];
  $('ls-gloss').textContent = '';
  $('ls-prev').disabled = shown === 0;
  $('ls-fwd').disabled = shown >= mine().next - 1;
  const n = shown + 1, of = DIALOGUES.length;
  $('ls-n').textContent = L(`phrase ${n} of ${of}`, `frase ${n} de ${of}`, `frase ${n} di ${of}`, `第 ${n} 句，共 ${of} 句`);
}

// First tap selects a word and shows its meaning; tapping it again (or 🔊) says it.
function gloss(el, word, key) {
  const speakIt = () => say(word, 9, { rate: 0.85 });
  if (el.classList.contains('on')) return speakIt();
  document.querySelectorAll('#lesson .w.on').forEach(w => w.classList.remove('on'));
  el.classList.add('on');
  const g = $('ls-gloss');
  g.replaceChildren();
  const b = document.createElement('b');
  b.textContent = word;
  const hear = document.createElement('button');
  hear.className = 'hear';
  hear.textContent = '🔊';
  hear.addEventListener('click', speakIt);
  const m = cur().GLOSS[key];
  g.append(b, ' · ' + (Array.isArray(m) ? m.join(' · ') : m) + ' ', hear);
  mine().looked[key] = (mine().looked[key] || 0) + 1;
  persist();
}

export function initLessons(tap) {
  $('ls-say').addEventListener('click', tap(() => sayLines(cur().DIALOGUES[shown].lines)));
  $('ls-tr').addEventListener('click', tap(() => $('lesson').classList.toggle('english')));
  $('ls-prev').addEventListener('click', tap(() => { shown = Math.max(0, shown - 1); renderLesson(); }));
  $('ls-fwd').addEventListener('click', tap(() => { shown = Math.min(mine().next - 1, shown + 1); renderLesson(); }));
  $('ls-next').addEventListener('click', tap(() => {
    synth?.cancel();
    $('lesson').classList.add('hidden');
    onDone?.();
  }));
}

// --- choosing a language ---

// Static DOM strings carry their translations in data-es / data-it / data-zh.
function applyDom() {
  document.querySelectorAll('[data-es]').forEach(el => {
    el.dataset.en ??= el.textContent;
    el.textContent = el.dataset[st.lang];
  });
  document.documentElement.lang = cur().html;
  document.querySelectorAll('#langs [data-lang]').forEach(b => b.classList.toggle('on', b.dataset.lang === st.lang));
}

// Sets an element's text in every language at once (for text that changes in play).
export function setText(el, en, sp, it, zh) {
  Object.assign(el.dataset, { en, es: sp, it, zh });
  el.textContent = L(en, sp, it, zh);
}

// Mali has no Chinese characters; fetch a rounded, hand-cut face that does,
// only when it's needed. Until it lands (or offline) the system font shows.
function loadFont() {
  if (st.lang !== 'zh' || $('zh-font')) return;
  const l = document.createElement('link');
  l.id = 'zh-font';
  l.rel = 'stylesheet';
  l.href = 'https://fonts.googleapis.com/css2?family=ZCOOL+KuaiLe&display=swap';
  document.head.append(l);
}

export function setLang(code) {
  if (!LANGS[code]) return;
  synth?.cancel();
  speaking = -1;
  st.lang = code;
  persist();
  initLang();
  if (!langOn()) return;
  unlockVoice();
  say(cur().hello, 5);
}

export function initLang() {
  pickVoices();
  loadFont();
  applyDom();
}
