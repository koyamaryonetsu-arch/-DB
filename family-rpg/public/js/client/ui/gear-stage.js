// 第144回: 装備の 画面の まん中に 立つ 人（息を する・まわせる）。ui/gear-screen.js から
//   大きさは フィールド（2.5D）で 見える 大きさと おなじ（render/field-dot.js の stageDot。大きく 引きのばすと ドットが あらく 見える）。
//   こまかい 絵（1ドット 8画素）を、画面の 本当の 画素に ちょうど 合う 数（1ドット n 画素）に ちぢめて、画素の ますめに そろえて 置く
//   人の 絵は 画面の うら（hero-worker.js。render/hero-cache.js の はたらき手）で かく: 着がえても 止まらない。
//   新しい すがたの 1まいめが できるまでは、前の すがたを 出して おく（ちらつかせない）
//   魔物も フィールドの 仲間と おなじ 大きさ（装備は 絵に 出ない）
import { el } from './dom.js';
import { equipKey } from '../render/chars.js';
import { heroLookKey } from '../render/hero.js';
import { paintFrame } from '../render/hero-frame.js';
import { HeroPace } from '../render/hero-pace.js';
import { MARGIN } from '../render/hero-motion.js';
import { monsterCanvas } from '../render/monsters.js';
import { MONS } from '../render/mon-fine-cache.js';
import { shrink } from '../render/mon-fine.js';
import { stageDot } from '../render/field-dot.js';
import { FOLLOW_MAX } from '../field.js';
import { colorMon } from '../../shared/data/variants.js';

const RES = 8; // こまかい 人の 絵は 8 の 時だけ（hero-fine*.js）。ほかの 数だと これまでの 絵に なる
const DW = (32 + MARGIN.l * 2) / 2, DH = (42 + MARGIN.t + MARGIN.b) / 2; // 絵の わく（ドット。武器・羽の よはくも）
const FOOT = (MARGIN.t + 42) / 2 - 3; // わくの 上から 足もと（かげの まん中）まで
const DIRS = ['down', 'left', 'up', 'right'];
const MAX = 96; // おぼえて おく 絵の 数（1まい 168×200 = 0.13MB）

const cache = new Map(); // 絵の 名前 → canvas（あたらしく 使った じゅん）
const asked = new Set();
// うらから 来た 1まい（切りつめた 8画素の 絵）を、わくの 中の 場所に もどして から n 画素に ちぢめる
function toCanvas(f, n) {
  const w = DW * RES, h = DH * RES, src = new Uint32Array(w * h), px = new Uint32Array(f.rgba.buffer, f.rgba.byteOffset, f.w * f.h);
  const x0 = Math.round((DW / 2 - f.ax) * RES), y0 = Math.round((FOOT - f.ay) * RES);
  for (let y = 0; y < f.h; y++) if (y + y0 >= 0 && y + y0 < h) for (let x = 0; x < f.w; x++) if (x + x0 >= 0 && x + x0 < w) src[(y + y0) * w + x + x0] = px[y * f.w + x];
  const rgba = new Uint8ClampedArray(src.buffer);
  return canvasOf(n === RES ? { w, h, rgba } : shrink(rgba, w, h, DW * n, DH * n));
}
function canvasOf(o) {
  const c = document.createElement('canvas');
  c.width = o.w; c.height = o.h;
  c.getContext('2d').putImageData(new ImageData(o.rgba, o.w, o.h), 0, 0);
  return c;
}
function put(k, f, n) {
  asked.delete(k);
  if (!f?.rgba) return;
  cache.set(k, toCanvas(f, n));
  while (cache.size > MAX) cache.delete(cache.keys().next().value);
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
//   resize(n) … 数が かわった 時に かき直す
function makeSpot(cv, resize) {
  const spot = el('div', { class: 'gs-spot' }, ...['halo', 'beam', 'step', 'base'].map((k) => el('div', { class: `gs-${k}` })), cv);
  const dprOf = () => globalThis.devicePixelRatio || 1;
  let n = stageDot(innerWidth, innerHeight, dprOf()), at = [0, 0], key = '';
  const size = () => spot.style.setProperty('--d', `${n / dprOf()}px`);
  // 絵の 左上を 画素の ますめに そろえる（半端な 場所だと ぼける）
  const place = () => {
    const d = dprOf(), r = spot.getBoundingClientRect();
    const snap = (o, v) => `${(Math.round((o - v / d) * d) / d - o).toFixed(3)}px`;
    Object.assign(cv.style, { width: `${cv.width / d}px`, height: `${cv.height / d}px`, left: snap(r.left, at[0]), top: snap(r.top, at[1]) });
  };
  const fit = () => {
    const box = spot.parentElement, d = dprOf();
    if (!box?.clientHeight) return;
    const up = spot.offsetTop, down = box.clientHeight - up, room = d * Math.min(up / FOOT, down / (DH - FOOT), box.clientWidth / DW);
    const m = stageDot(innerWidth, innerHeight, d, { room }), k = `${m}|${d}`;
    if (k !== key) { key = k; n = m; size(); resize(n); }
    place();
  };
  size();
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
    // 絵の いちばん 下の 画素を 台の まん中に
    const paint = (src, n, dot = src.res || 1) => {
      const w = src.width / dot, h = src.height / dot;
      let img = src;
      if (dot !== n) {
        const u = src.getContext('2d').getImageData(0, 0, src.width, src.height).data;
        img = canvasOf(shrink(u, src.width, src.height, Math.max(1, Math.round(w * n)), Math.max(1, Math.round(h * n))));
      }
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
        paint(monsterCanvas(sp, 0, FOLLOW_MAX), n);
        MONS.stage(sp, FOLLOW_MAX, n, (src) => { if (s.n() === n) paint(src, n, n); }, () => cv.isConnected !== false);
      } catch { /* */ }
    });
    return { el: s.spot, set() {}, turn() {}, canTurn: false, hold() {} };
  }
  const pace = new HeroPace();
  let ek = equipKey(eq, c.job), dir = 0, shown = null, busyTill = 0;
  const s = makeSpot(cv, (n) => {
    cv.width = DW * n; cv.height = DH * n;
    s.foot(Math.round((DW / 2) * n), FOOT * n);
    shown = null;
    draw();
  });
  const who = () => `${s.n()}|${heroLookKey(c.look)}|${c.job}|${ek}|${DIRS[dir]}|`;
  const keyOf = (i) => who() + i;
  const jobOf = (i) => ({ look: c.look, job: c.job, ek, dir: DIRS[dir], act: 'idle', i, res: RES });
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
    x.drawImage(img, 0, 0);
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
