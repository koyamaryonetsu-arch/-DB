// 魔物の こまかい 絵を おぼえる ところ（戦い・フィールド・ついてくる 仲間・図鑑・酒場 など。どこも ここから 出す）
//   ・かくのは 画面の うら（hero-worker.js。hero-cache.js の 列に ならぶ）。まだの 間は null → よぶ がわが これまでの 絵（monsters.js）を 出す
//   ・戦い: もとの 大きさ。立つ 1まい目が できたら 切りかえ、のこりの コマは 手が あいた 時に。まだの コマは 立つ 絵で かわり
//   ・フィールド・かお: うらで ちぢめて から うけとる（大きい 絵は のこさない）
//   ・おそい きかい（絵を 4 に した・戦いで 重かった）では 出さない
import { MON_FINE, monBox, IDLE, F, FRAMES } from './mon-fine.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { CanvasLru } from './rider.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { MONSTERS_JQ } from '../../shared/data/jq-monsters.js';

const low = () => (globalThis.navigator?.deviceMemory || 8) <= 2;
const SLOW_KEY = 'kizuna_mon_slow', SLOW_MS = 3 * 86400000;

// 魔物 → こまかい 絵の 名前・色がえ・大きさの ばい（宝の洞窟の 主・色ちがい・職業クエストの ボスは 親の 絵から）
const memo = new Map();
export function fineOf(sp) {
  let o = memo.get(sp);
  if (o) return o;
  const m = MONSTERS[sp] || MONSTERS_JQ[sp];
  if (Object.hasOwn(MON_FINE, sp)) o = { art: sp, tint: null, k: 1 };
  else if (m?.art && Object.hasOwn(MON_FINE, m.art)) o = { art: m.art, tint: m.tint || null, k: m.artScale || 1 };
  if (o) { o.key = o.art + (o.tint ? JSON.stringify(o.tint) : ''); memo.set(sp, o); }
  return o || null; // ない ときは おぼえない（色ちがいは あとから とうろくされる）
}

function toCanvas(f) {
  const c = makeCanvas(f.w, f.h);
  c.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
  c.res = f.res;
  return c;
}

export class MonCache {
  constructor() {
    this.heroes = null;
    this.big = new CanvasLru(low() ? 24 : 56);
    this.mini = new CanvasLru(low() ? 6 : 14);
    this.asked = new Set();
    this.bad = new Set();
    this.wait = new Map(); // かお など: できたら よぶ
  }
  attach(heroes) { this.heroes = heroes; }

  // ───── 出して よいか ─────
  slow() { try { return Date.now() - Number(localStorage.getItem(SLOW_KEY) || 0) < SLOW_MS; } catch { return !!this.wasSlow; } }
  tooSlow() { this.wasSlow = true; try { localStorage.setItem(SLOW_KEY, String(Date.now())); } catch { /* */ } }
  on() { const h = this.heroes; return !!h && h.mode !== 4 && h.fineAllowed(); }
  // 戦いの 画面: せかいの 1ドットが 画面で px 画素
  battleOn(px) { return this.on() && px >= 3.2 && !this.slow(); }
  // メニューの 絵（画素比 1 の PC では つぶれるので これまでの 絵）
  uiOn() { return this.on() && (globalThis.devicePixelRatio || 1) >= 2; }

  // ───── たのむ ─────
  ask(k, mon, lru, first, done) {
    if (this.asked.has(k) || this.bad.has(k) || !this.heroes) return;
    this.asked.add(k);
    const h = this.heroes;
    (first ? h.extra : h.later).push({
      mon,
      done: (r) => {
        this.asked.delete(k);
        if (!r) { this.bad.add(k); return; }
        const c = toCanvas(r);
        c.mon = true;
        lru.set(k, c);
        done?.(c);
      },
    });
    h.tick();
  }

  // ───── 戦い ─────
  // 先に たのんで おく（戦いが 始まる 時）: みんなの 1まい目 → のこり
  warm(list) {
    const os = [...new Map(list.map(fineOf).filter(Boolean).map((o) => [o.key, o])).values()];
    for (const o of os) this.frame(o, 0);
    for (const o of os) this.rest(o);
  }
  rest(o) { for (const f of [2, 4, F.hit, F.hurt, 1, 3, 5, F.wind, F.back, F.blink, F.down]) if (!this.big.m.has(`${o.key}|${f}`)) this.ask(`${o.key}|${f}`, { art: o.art, f, tint: o.tint }, this.big, false); }
  frame(o, f) {
    const k = `${o.key}|${f}`, c = this.big.get(k);
    if (c) return c;
    this.ask(k, { art: o.art, f, tint: o.tint }, this.big, true);
    return null;
  }
  // f … ほしい コマ。1まい目が まだなら null
  battle(sp, f) {
    const o = fineOf(sp);
    if (!o) return null;
    const base = this.frame(o, 0);
    if (!base) return null;
    if (!f) return base;
    const c = this.big.get(`${o.key}|${f}`);
    if (c) return c;
    if (!this.asked.has(`${o.key}|${f}`)) this.rest(o);
    if (f < IDLE) for (let d = 1; d < IDLE; d++) { const q = this.big.get(`${o.key}|${(f - d + IDLE) % IDLE}`); if (q) return q; }
    return base;
  }
  // わくの 外へ はみ出す 分（わくに たいする わりあい）: よこ・うえ
  over(sp) {
    const o = fineOf(sp), A = MON_FINE[o.art], [px, pt] = A.pad || [0, 0];
    return o.ov || (o.ov = [px / (A.size[0] + 2), pt / (A.size[1] + 2)]);
  }
  has(sp) { return !!fineOf(sp); }
  // 戦いの あと: おおきい 絵は さいきんの ものだけ のこす
  trim(mb = 24) { const l = this.big, cap = l.cap; for (const [k, c] of l.m) { if (l.bytes <= Math.min(cap, mb * 1048576)) break; l.m.delete(k); l.bytes -= c.width * c.height * 4; } }
  ready(sp) { const o = fineOf(sp); return !!o && this.big.m.has(`${o.key}|0`); }

  // ───── フィールド・ついてくる 仲間 ─────
  // lim … いちばん 長い 辺（ドット）。monsterCanvas の small と おなじ 大きさに。scale … ボスの すがた（そのままの 大きさの ばい）
  small(sp, i, lim, { flip = false, scale = 0, first = true, done } = {}) {
    const o = fineOf(sp);
    if (!o) return null;
    const A = MON_FINE[o.art], B = monBox(o.art), [px, pt] = A.pad || [0, 0], [w, h] = A.size;
    const k = scale || Math.min(1, lim / Math.max(w, h) / o.k) * o.k;
    const W = Math.min(B.w, Math.round((w + 2 + px * 2) * k * 8)), H = Math.round(W * B.h / B.w);
    const key = `${o.key}|${i}|${W}`, c = this.mini.get(key);
    if (!c) { this.ask(key, { art: o.art, f: i, tint: o.tint, W, H, res: W / ((w + 2 + px * 2) * k) }, this.mini, first, done); return null; }
    void pt;
    c.sw = (w + 2) * k; // かげの はば
    if (!flip) return c;
    if (!c.flipped) {
      const q = flipCanvas(c); q.res = c.res; q.sw = c.sw; c.flipped = q;
      const drop = c.dropTex;
      Object.defineProperty(c, 'dropTex', { configurable: true, writable: true, value: () => { drop?.(); q.dropTex?.(); } });
    }
    return c.flipped;
  }
  // いまの コマ（ずらし seed）。まだの コマは ある コマで
  smallNow(sp, lim, time, o = {}) {
    const f = Math.floor(time / 170 + (o.seed || 0)) % IDLE;
    return this.small(sp, f, lim, { ...o, first: false }) || this.small(sp, 0, lim, o);
  }

  // ───── メニュー ─────
  // 1まいの 絵が できたら fn(canvas)（もう あれば すぐ）
  still(sp, fn) {
    if (!this.uiOn()) return;
    const o = fineOf(sp);
    if (!o) return;
    const c = this.frame(o, 0);
    if (c) { fn(c); return; }
    const k = `${o.key}|0`;
    if (!this.wait.has(k)) this.wait.set(k, []);
    this.wait.get(k).push(fn);
    this.pump(k);
  }
  pump(k) {
    const go = () => {
      const c = this.big.get(k), l = this.wait.get(k);
      if (!l) return;
      if (c) { this.wait.delete(k); for (const fn of l) try { fn(c); } catch { /* まどは もう とじた */ } } else if (this.bad.has(k)) this.wait.delete(k);
      else { this.heroes.tick(); setTimeout(go, 40); }
    };
    if (this.wait.get(k).length === 1) setTimeout(go, 16);
  }
  // かお（いちばん 長い 辺 lim）
  face(sp, lim, fn) {
    if (!this.uiOn()) return;
    let n = 0;
    const go = () => { const c = this.small(sp, 0, lim); if (c) fn(c); else if (fineOf(sp) && n++ < 400) { this.heroes.tick(); setTimeout(go, 50); } };
    go();
  }
}
export const MONS = new MonCache();
export { FRAMES };

// メニューの キャンバス: これまでの 絵を かいた あと、こまかい 絵が できたら かきなおす。draw(src) … 絵を かく
export function monInto(sp, c, draw) { MONS.still(sp, (src) => { draw(src); c.style.imageRendering = 'auto'; }); return c; }
