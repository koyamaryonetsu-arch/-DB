// 第144回: 装備の 画面の まん中に 立つ 人（大きく・息を する・まわせる）。ui/gear-screen.js から
//   人の 絵は 画面の うら（hero-worker.js。render/hero-cache.js の はたらき手）で かく: 着がえても 止まらない。
//   新しい すがたの 1まいめが できるまでは、前の すがたを 出して おく（ちらつかせない）
//   魔物は これまでの 大きい 絵（装備は 絵に 出ない）
import { el } from './dom.js';
import { equipKey } from '../render/chars.js';
import { heroLookKey } from '../render/hero.js';
import { paintFrame } from '../render/hero-frame.js';
import { HeroPace } from '../render/hero-pace.js';
import { MARGIN } from '../render/hero-motion.js';
import { monsterCanvas } from '../render/monsters.js';
import { monInto } from '../render/mon-fine-cache.js';
import { colorMon } from '../../shared/data/variants.js';

const RES = 8; // こまかい 人の 絵は 8 の 時だけ（hero-fine*.js）。ほかの 数だと これまでの 絵に なる
const W = (32 + MARGIN.l * 2) * (RES / 2), H = (42 + MARGIN.t + MARGIN.b) * (RES / 2);
const DIRS = ['down', 'left', 'up', 'right'];
const MAX = 96; // おぼえて おく 絵の 数（1まい 168×200 = 0.13MB）

const cache = new Map(); // 絵の 名前 → canvas（あたらしく 使った じゅん）
const asked = new Set();
function toCanvas(f) {
  const c = document.createElement('canvas');
  c.width = f.w; c.height = f.h;
  // 足もと（ax・ay）から、見本の わくの 中の 場所へ
  c.at = [((MARGIN.l * 2 + 32) / 4 - f.ax) * RES, ((MARGIN.t + 42) / 2 - 3 - f.ay) * RES];
  c.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
  return c;
}
function put(k, f) {
  asked.delete(k);
  if (!f?.rgba) return;
  cache.set(k, toCanvas(f));
  while (cache.size > MAX) cache.delete(cache.keys().next().value);
}
const take = (k) => {
  const c = cache.get(k);
  if (c) { cache.delete(k); cache.set(k, c); }
  return c;
};
// うらに たのむ（まだ かいて いない 古い たのみは すてる）。うらが 使えない 時は その場で
function want(heroes, k, job, first) {
  if (asked.has(k)) return;
  asked.add(k);
  const q = heroes?.extra;
  if (!q || heroes.workerState === 'dead') { put(k, paintFrame(job)); return; }
  if (first) for (let i = q.length - 1; i >= 0; i--) if (q[i].stage) { asked.delete(q[i].stage); q.splice(i, 1); }
  const j = { hero: job, stage: k, now: first, done: (f) => put(k, f) };
  if (first) q.unshift(j);
  else q.push(j);
}

export function gearStage(game, c, eq) {
  const heroes = game.field?.heroes;
  const cv = el('canvas', { class: `gs-hero ${c.species ? 'mon' : ''}`, width: W, height: H });
  const x = cv.getContext('2d');
  if (c.species) {
    const paint = (src) => {
      const r = src.res || 1, w = src.width / r, h = src.height / r, k = Math.min((W * 0.82) / w, (H * 0.82) / h);
      x.clearRect(0, 0, W, H);
      x.imageSmoothingEnabled = r > 1;
      x.drawImage(src, (W - w * k) / 2, H * 0.95 - h * k, w * k, h * k);
    };
    const sp = colorMon(c.species, c.color);
    try { paint(monsterCanvas(sp, 0)); monInto(sp, cv, paint); } catch { /* */ }
    return { el: cv, set() {}, turn() {}, canTurn: false, hold() {} };
  }
  const pace = new HeroPace();
  let ek = equipKey(eq, c.job), dir = 0, shown = null, busyTill = 0;
  const who = `${heroLookKey(c.look)}|${c.job}`;
  const keyOf = (i) => `${who}|${ek}|${DIRS[dir]}|${i}`;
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
      if (!cache.has(k0)) want(heroes, k0, jobOf(0), true);
      else if (asked.size < 2) want(heroes, k, jobOf(i), false);
      k = k0;
      img = take(k0);
      if (!img) return; // 前の すがたの まま
      // まだ ない コマ: いちばん 近い 息の コマを 出して おく
      if (shown?.startsWith(`${who}|${ek}|${DIRS[dir]}|`) && cache.has(shown)) return;
    }
    if (k === shown) return;
    shown = k;
    x.clearRect(0, 0, W, H);
    x.drawImage(img, ...img.at);
  };
  draw();
  const timer = setInterval(() => { if (cv.isConnected) draw(); else if (shown) clearInterval(timer); }, 50);
  return {
    el: cv,
    canTurn: true,
    set(e) { ek = equipKey(e, c.job); draw(); },
    turn(d = 1) { dir = (dir + d + 4) % 4; draw(); },
    // 一覧を なぞって いる 間は かかない（なめらかに）
    hold(ms = 160) { busyTill = performance.now() + ms; },
  };
}
