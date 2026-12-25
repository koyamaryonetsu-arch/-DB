// 第144回: 装備の 画面の まん中に 立つ 人（息を する・まわせる）。ui/gear-screen.js から
//   大きさは ui/gear-css.js の --u（人の 絵の 1画素 = 何 css px。1 … 頭から 足まで 約160px）。左右の 札に かからない・舞台から 出ない ように、せまい 時は 小さく
//   こまかい 絵（1ドット 8画素）を、画面の 本当の 画素に ちょうど 合う 数（1ドット n 画素）に する。
//     大きく する 時は 角を ならしながら（render/mon-fine.js の fitTo。四角い ドットが 目立たない・ぼけない）。画素の ますめに そろえて 置く
//   人の 絵は 画面の うら（hero-worker.js。render/hero-cache.js の はたらき手）で かく: 着がえても 止まらない。
//   新しい すがたの 1まいめが できるまでは、前の すがたを 出して おく（ちらつかせない）
//   魔物は 人と つり合う 大きさに（小さい 魔物は 人の むね〜頭、大きい 魔物は 人より 大きく。装備は 絵に 出ない）
import { el } from './dom.js';
import { equipKey } from '../render/chars.js';
import { heroLookKey } from '../render/hero.js';
import { paintFrame } from '../render/hero-frame.js';
import { HeroPace } from '../render/hero-pace.js';
import { MARGIN } from '../render/hero-motion.js';
import { monsterCanvas } from '../render/monsters.js';
import { MONS } from '../render/mon-fine-cache.js';
import { fitTo } from '../render/mon-fine.js';
import { colorMon } from '../../shared/data/variants.js';

const RES = 8; // こまかい 人の 絵は 8 の 時だけ（hero-fine*.js）。ほかの 数だと これまでの 絵に なる
const DW = (32 + MARGIN.l * 2) / 2, DH = (42 + MARGIN.t + MARGIN.b) / 2; // 絵の わく（ドット。武器・羽の よはくも）
const FOOT = (MARGIN.t + 42) / 2 - 3; // わくの 上から 足もと（かげの まん中）まで
const DIRS = ['down', 'left', 'up', 'right'];
const CAP = 28 * 1048576; // おぼえて おく 絵の 広さ（1まい 0.1〜0.8MB。息の 8コマ × 4つの 向きが だいたい 入る）
export const MAX_N = RES * 3; // 1ドットに 使う 画素は 絵の こまかさの 3ばいまで

// 人の 大きさ: 1ドットに 使う 画素の 数 n と、画面での 大きさ dot（css px）
//   u … gear-css.js の --u / room … 入る 大きさ（1ドットの css px）/ dpr … 画素比
export function stageSize(u, room, dpr = 1) {
  const want = RES * u, n = Math.max(1, Math.min(MAX_N, room < want ? Math.floor(room * dpr) : Math.round(want * dpr)));
  return { n, dot: n < MAX_N ? n / dpr : Math.min(want, room) };
}
// 魔物の いちばん 長い 辺（ドット。人は 頭から 足まで 約20）: もとの 大きさ nat の ちがいを 小さく して、人と ならぶ 大きさに
export const monLimit = (nat) => Math.min(nat, Math.max(15, Math.min(25, 15 + (nat - 30) * 0.3)));

const cache = new Map(); // 絵の 名前 → canvas（あたらしく 使った じゅん。ox・oy … わくの 中の 場所）
let bytes = 0;
const asked = new Set();
function canvasOf(o) {
  const c = document.createElement('canvas');
  c.width = o.w; c.height = o.h;
  c.getContext('2d').putImageData(new ImageData(o.rgba, o.w, o.h), 0, 0);
  return c;
}
function put(k, f, n) {
  asked.delete(k);
  if (!f?.rgba) return;
  const c = canvasOf(f);
  c.ox = Math.round((DW / 2 - f.ax) * n);
  c.oy = Math.round((FOOT - f.ay) * n);
  c.bytes = f.w * f.h * 4;
  cache.set(k, c);
  bytes += c.bytes;
  for (const [old, v] of cache) { if (bytes <= CAP || cache.size < 2) break; cache.delete(old); bytes -= v.bytes; }
}
const take = (k) => {
  const c = cache.get(k);
  if (c) { cache.delete(k); cache.set(k, c); }
  return c;
};
// うらに たのむ（まだ かいて いない 古い たのみは すてる）。うらが 使えない 時は その場で
function want(heroes, k, job, first, n) {
  if (asked.has(k)) return;
  asked.add(k);
  const q = heroes?.extra;
  if (!q || heroes.workerState === 'dead') { put(k, paintFrame(job), n); return; }
  if (first) for (let i = q.length - 1; i >= 0; i--) if (q[i].stage) { asked.delete(q[i].stage); q.splice(i, 1); }
  const j = { hero: job, stage: k, now: first, done: (f) => put(k, f, n) };
  if (first) q.unshift(j);
  else q.push(j);
}

// 立つ 場所: 台（ui/gear-css.js の .gs-base。うしろの 光の 輪・光の 柱・下の 段も）の まん中に 足もと。もどりち n() … いまの 1ドットの 画素の 数
//   resize(n) … 数が かわった 時に かき直す / body … 足もとから 上・下・よこの 広さ（ドット）
function makeSpot(cv, resize, body) {
  const spot = el('div', { class: 'gs-spot' }, ...['halo', 'beam', 'step', 'base'].map((k) => el('div', { class: `gs-${k}` })), cv);
  const dprOf = () => globalThis.devicePixelRatio || 1;
  let { n, dot } = stageSize(1, Infinity, dprOf()), at = [0, 0], key = '';
  // 絵の 左上を 画素の ますめに そろえる（半端な 場所だと ぼける）
  const place = () => {
    const d = dprOf(), r = spot.getBoundingClientRect(), k = dot / n;
    const snap = (o, v) => `${(Math.round((o - v * k) * d) / d - o).toFixed(3)}px`;
    Object.assign(cv.style, { width: `${cv.width * k}px`, height: `${cv.height * k}px`, left: snap(r.left, at[0]), top: snap(r.top, at[1]) });
  };
  // 左右の 札の 間（全体の 画面。札は 舞台の 上に ならぶ）
  const clear = (box) => {
    const at = spot.offsetLeft, mid = box.offsetLeft + at;
    let half = Math.min(at, box.clientWidth - at);
    for (const t of box.parentElement?.querySelectorAll('.gs-slot') || []) half = Math.min(half, t.offsetLeft < mid ? mid - t.offsetLeft - t.offsetWidth : t.offsetLeft - mid);
    return Math.max(40, half * 2);
  };
  const fit = () => {
    const box = spot.parentElement, d = dprOf();
    if (!box?.clientHeight) return;
    const up = spot.offsetTop, room = Math.min(up / body.up, (box.clientHeight - up) / body.down, clear(box) / body.w);
    const m = stageSize(Number(getComputedStyle(box).getPropertyValue('--u')) || 1, room, d), k = `${m.n}|${m.dot}|${d}`;
    if (k !== key) {
      key = k;
      ({ n, dot } = m);
      // 台: 「回す」の ボタンに かからない はばまで（39・27 … 下の 段・台の はんぶんの はば）
      const btn = box.querySelector('.gs-turn'), wide = btn ? (btn.offsetLeft - spot.offsetLeft - 1) / (box.parentElement.classList.contains('gs-main') ? 39 : 27) : 9;
      spot.style.setProperty('--d', `${Math.max(1, Math.min(dot * 0.425, wide)).toFixed(2)}px`);
      resize(n);
    }
    place();
  };
  if (typeof ResizeObserver !== 'undefined') {
    let seen = null;
    const ro = new ResizeObserver(() => { if (spot.isConnected) { seen = true; fit(); } else if (seen) ro.disconnect(); });
    ro.observe(spot);
    queueMicrotask(() => { if (spot.parentElement) ro.observe(spot.parentElement); });
  }
  return { spot, fit, n: () => n, foot(x, y) { at = [x, y]; } };
}

export function gearStage(game, c, eq) {
  const heroes = game.field?.heroes;
  const cv = el('canvas', { class: `gs-hero ${c.species ? 'mon' : ''}`, width: 1, height: 1 });
  const x = cv.getContext('2d');
  if (c.species) {
    const sp = colorMon(c.species, c.color);
    const old = monsterCanvas(sp, 0), r = old.res || 1, [w, h] = MONS.natural(sp) || [old.width / r, old.height / r];
    const nat = Math.max(w, h), lim = monLimit(nat), k = lim / nat;
    // 絵の いちばん 下の 画素を 台の まん中に
    const paint = (img, n) => {
      cv.width = img.width; cv.height = img.height;
      x.drawImage(img, 0, 0);
      const a = x.getImageData(0, 0, cv.width, cv.height).data;
      let low = a.length - 1;
      while (low > 3 && a[low] < 40) low -= 4;
      s.foot(Math.round(cv.width / 2), Math.floor(low / 4 / cv.width) + 1 - 2 * n);
      s.fit();
    };
    const s = makeSpot(cv, (n) => {
      try {
        const u = old.getContext('2d').getImageData(0, 0, old.width, old.height).data, m = (lim * n) / Math.max(old.width, old.height);
        paint(canvasOf(fitTo(u, old.width, old.height, Math.max(1, Math.round(old.width * m)), Math.max(1, Math.round(old.height * m)))), n);
        MONS.stage(sp, lim, n, (img) => { if (s.n() === n) paint(img, n); }, () => cv.isConnected !== false);
      } catch { /* */ }
    }, { up: h * k, down: 4, w: w * k });
    return { el: s.spot, set() {}, turn() {}, canTurn: false, hold() {} };
  }
  const pace = new HeroPace();
  let ek = equipKey(eq, c.job), dir = 0, shown = null, busyTill = 0;
  const s = makeSpot(cv, (n) => {
    cv.width = DW * n; cv.height = DH * n;
    s.foot(Math.round((DW / 2) * n), FOOT * n);
    shown = null;
    draw();
  }, { up: FOOT, down: DH - FOOT, w: DW });
  const who = () => `${s.n()}|${heroLookKey(c.look)}|${c.job}|${ek}|${DIRS[dir]}|`;
  const keyOf = (i) => who() + i;
  const jobOf = (i) => ({ look: c.look, job: c.job, ek, dir: DIRS[dir], act: 'idle', i, res: RES, px: s.n() });
  const draw = () => {
    const now = performance.now();
    if (now < busyTill) return;
    let { i } = pace.step('gs', false, now);
    if (DIRS[dir] === 'up' && i >= 8) i = 0;
    let k = keyOf(i);
    let img = take(k);
    if (!img) {
      // はじめの 1まい（息の 0コマめ）を まっさきに。ほかの コマは 1まいずつ
      const k0 = keyOf(0);
      if (!cache.has(k0)) want(heroes, k0, jobOf(0), true, s.n());
      else if (asked.size < 2) want(heroes, k, jobOf(i), false, s.n());
      k = k0;
      img = take(k0);
      if (!img) return; // 前の すがたの まま
      // まだ ない コマ: いちばん 近い 息の コマを 出して おく
      if (shown?.startsWith(who()) && cache.has(shown)) return;
    }
    if (k === shown) return;
    shown = k;
    x.clearRect(0, 0, cv.width, cv.height);
    x.drawImage(img, img.ox, img.oy);
  };
  // 一度 画面に 付いて、はずれたら 止める（絵が まだ 出て いなくても）。まだ 付いて いない 間は 待つ
  let on = false;
  const timer = setInterval(() => { if (cv.isConnected) { on = true; draw(); } else if (on) clearInterval(timer); }, 50);
  return {
    el: s.spot,
    canTurn: true,
    set(e) { ek = equipKey(e, c.job); draw(); },
    turn(d = 1) { dir = (dir + d + 4) % 4; draw(); },
    // 一覧を なぞって いる 間は かかない（なめらかに）
    hold(ms = 160) { busyTill = performance.now() + ms; },
  };
}
