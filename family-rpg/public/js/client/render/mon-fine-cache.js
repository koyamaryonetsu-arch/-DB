// 魔物の こまかい 絵を おぼえる ところ（戦い・フィールド・ついてくる 仲間・図鑑・酒場 など。どこも ここから 出す）
//   ・かくのは 画面の うら（hero-worker.js。hero-cache.js の 列に ならぶ）。まだの 間は null → よぶ がわが これまでの 絵（monsters.js）を 出す
//   ・戦い: もとの 大きさ。立つ 1まい目が できたら 切りかえ、のこりの コマは 手が あいた 時に。まだの コマは 立つ 絵で かわり
//   ・フィールド・かお: うらで ちぢめて から うけとる（大きい 絵は のこさない）
//   ・おそい きかい（絵を 4 に した・戦いで 重かった）では 出さない
import { MON_FINE, monBox, IDLE, F, FRAMES } from './mon-fine.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { CanvasLru } from './rider.js';
import { MONSTER_ART } from './monsters.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { MONSTERS_JQ } from '../../shared/data/jq-monsters.js';

const REST = [2, 4, 1, 3, 5, F.blink, F.hit, F.hurt, F.wind, F.back, F.down]; // のこりの コマの じゅん（立つ → 攻撃 など）
const low = () => (globalThis.navigator?.deviceMemory || 8) <= 2;
// 重い きかいの しるし { n … つづけて 重かった 戦いの 数, at … 3回 つづいた 時 }。at から 1日は これまでの 絵
//   第138回 V9: 前の しるし（1回で 3日）は この 版で 1度 けす
const SLOW_KEY = 'kizuna_mon_heavy', OLD_KEY = 'kizuna_mon_slow', SLOW_MS = 86400000, SLOW_N = 3;
let slowMem = null; // 保存の できない ブラウザ（プライベート など）では この 間だけ おぼえる
const readSlow = () => { try { const o = JSON.parse(localStorage.getItem(SLOW_KEY)); return { n: Number(o?.n) || 0, at: Number(o?.at) || 0 }; } catch { return slowMem || { n: 0, at: 0 }; } };

// 1ぴきごとに 切る 表: ここに 書いた 絵は これまでの 絵の まま（色ちがい・親の 絵を つかう 魔物も いっしょに もどる）
//   例: new Set(['clockwork_knight', 'killer_karakuri', 'thunder_imp'])（キラーからくりは monsters-dqm.js の 説明文「6本の足・おうぎの刃」も もどす）
export const MON_FINE_OFF = new Set([]);
const has = (a) => Object.hasOwn(MON_FINE, a) && !MON_FINE_OFF.has(a);

// 魔物 → こまかい 絵の 名前・色がえ・大きさの ばい（宝の洞窟の 主・色ちがい・職業クエストの ボスは 親の 絵から）
const memo = new Map();
// 地図に 立つ ボスの 名前（render/monsters.js の bigNpcCanvas）→ 絵・色がえ。shut … 目を とじた 絵だけ（ねむって いる）
const STAND = { treant: ['dark_treant'], squid_boss: ['giant_squid'], storm_general: ['storm_general'], treant_calm: ['dark_treant', { hue: 60, sat: 1.3, light: 1.15 }], goldoon_sleep: ['goldoon', { sat: 0.3, light: 0.8 }, true] };
export const standKind = (kind) => (Object.hasOwn(STAND, kind) ? kind : null);
export const standShut = (kind) => !!STAND[kind]?.[2];
// これまでの 絵の 色ちがい（第3部の 章の 絵: { ...ART.ice_bat, tint } など）: 親に こまかい 絵が あれば、おなじ 色がえ・大きさで つかう
const twins = new Map(), TWIN_TINT = { c10b_iceowl: { hueTo: 195, sat: 0.75, light: 1.28 } }; // つららフクロウ: こまかい 絵は もとが 明るいので ひかえめに
function twinOf(name) {
  const d = MONSTER_ART[name];
  if (!d?.tint) return null;
  if (!twins.has(name)) twins.set(name, Object.keys(MON_FINE).find((b) => MONSTER_ART[b]?.draw === d.draw && !MONSTER_ART[b].tint) || null);
  const b = twins.get(name);
  return b && has(b) ? { art: b, tint: TWIN_TINT[name] || d.tint, k: d.size[0] / MONSTER_ART[b].size[0] } : null;
}
export function fineOf(sp) {
  let o = memo.get(sp);
  if (o) return o;
  if (Object.hasOwn(STAND, sp)) { const [art, tint = null] = STAND[sp]; if (!has(art)) return null; o = { art, tint, k: 1 }; o.key = art + (tint ? JSON.stringify(tint) : ''); memo.set(sp, o); return o; }
  const m = MONSTERS[sp] || MONSTERS_JQ[sp];
  if (MON_FINE_OFF.has(sp)) return null;
  if (has(sp)) o = { art: sp, tint: null, k: 1 };
  else if (m?.fineAs && has(m.fineAs)) o = { art: m.fineAs, tint: null, k: m.fineK || 1 }; // 第139回 M1: 幻の主の 戦う すがた（仲間の すがたの 絵を 少し 大きく）
  else if (m?.art && has(m.art)) o = { art: m.art, tint: m.tint || null, k: m.artScale || 1 };
  else o = twinOf(sp);
  if (o) { o.key = o.art + (o.tint ? JSON.stringify(o.tint) : ''); memo.set(sp, o); }
  return o || null; // ない ときは おぼえない（色ちがいは あとから とうろくされる）
}

// うらで できた 絵（ImageBitmap なら そのまま 出せる。つかえない きかいは キャンバスに うつす）
function toCanvas(f) {
  if (f.bmp) { f.bmp.res = f.res; f.bmp.dropTex = () => f.bmp.close?.(); return f.bmp; }
  const c = makeCanvas(f.w, f.h);
  c.getContext('2d').putImageData(new ImageData(f.rgba, f.w, f.h), 0, 0);
  c.res = f.res;
  return c;
}

export class MonCache {
  constructor() {
    try { localStorage.removeItem(OLD_KEY); } catch { /* */ }
    this.lite = false; // 重い 戦い: のこりの コマは もう かかない（ある コマで）
    this.heroes = null;
    this.big = new CanvasLru(low() ? 20 : 40);
    this.mini = new CanvasLru(low() ? 6 : 14);
    this.asked = new Set();
    this.bad = new Set();
    this.wait = new Map(); // かお など: できたら よぶ
    this.came = []; // とどいて、まだ うけとって いない 絵
    this.stills = new CanvasLru(low() ? 6 : 12); // 図鑑 など（もとの 大きさ）
  }
  attach(heroes) { this.heroes = heroes; }

  // ───── 出して よいか ─────
  slow() { const { at } = readSlow(), d = Date.now() - at; return at > 0 && d >= 0 && d < SLOW_MS; }
  // 戦いが おわった。heavy … 細かさを 下げても 重くて、これまでの 絵に した。3回 つづいたら 1日 しるしを のこす。軽い 戦いが あれば 数えなおし
  fought(heavy) {
    const n = heavy ? readSlow().n + 1 : 0, o = n >= SLOW_N ? { n: 0, at: Date.now() } : { n, at: 0 };
    slowMem = o;
    try { if (o.n || o.at) localStorage.setItem(SLOW_KEY, JSON.stringify(o)); else localStorage.removeItem(SLOW_KEY); } catch { /* */ }
  }
  on() { const h = this.heroes; return !!h && h.mode !== 4 && h.fineAllowed(); }
  // 戦いの 画面: せかいの 1ドットが 画面で px 画素
  battleOn(px) { return this.on() && px >= 3.2 && !this.slow(); }
  // メニューの 絵（画素比 1 の PC では つぶれるので これまでの 絵）
  uiOn() { return this.on() && (globalThis.devicePixelRatio || 1) >= 2; }

  // ───── たのむ ─────
  // bmp … 戦いの 絵（ImageBitmap で うけとる）。画面の がわの 仕事（キャンバスに うつす）は take で 1コマに 1まいずつ
  ask(k, mon, lru, first, done) {
    if (this.asked.has(k) || this.bad.has(k) || !this.heroes) return;
    this.asked.add(k);
    const h = this.heroes;
    (first ? h.extra : h.later).push({
      mon,
      done: (r) => {
        if (!r) { this.asked.delete(k); this.bad.add(k); return; }
        this.came.push(() => {
          this.asked.delete(k);
          const c = toCanvas(r);
          c.mon = true;
          lru.set(k, c);
          done?.(c);
        });
        this.later();
      },
    });
    h.tick();
  }
  // とどいた 絵を 1まい うけとる（1コマに 1回: 戦いの draw・フィールドは タイマー）
  take() { this.came.shift()?.(); this.tookAt = performance.now(); this.feed(); }
  // のこりの コマ: 前の 1まいが おわって、しばらく あけてから つぎを たのむ
  feed() {
    const t = performance.now();
    if (this.lite || !this.slowly?.length || this.asked.size || t < (this.feedAt || 0)) return;
    this.feedAt = t + 48;
    const [o, f] = this.slowly.shift();
    this.ask0(o, f, false);
  }
  // だれも take を よばない とき（メニュー・フィールド）は 自分で
  later() {
    if (this.timer || !this.came.length) return;
    this.timer = setTimeout(() => {
      this.timer = 0;
      if (performance.now() - (this.tookAt || 0) > 24) this.take();
      this.later();
    }, 16);
  }

  // ───── 戦い ─────
  // 先に たのんで おく（戦いが 始まる 時）: みんなの 1まい目 → 立つ → 攻撃など（おなじ 魔物は 1回だけ）
  //   scale … 画面で 1ドットが 何画素か。その 大きさまで うらで ちぢめて うけとる（毎コマ ちぢめない・メモリも へる）
  warm(list, px) {
    this.px = px;
    this.lite = false;
    const os = [...new Map(list.map(fineOf).filter(Boolean).map((o) => [o.key, o])).values()];
    for (const o of os) this.ask0(o, 0, true);
    this.slowly = []; // のこりは、すきまに 1まいずつ（feed。いっきに かくと 画面の がわと 計算の 力を とりあう）
    for (const f of REST) for (const o of os) this.slowly.push([o, f]);
  }
  // とちゅうで 出る かもしれない 絵: 1まい目だけ 手が あいた 時に
  also(list) { for (const o of list.map(fineOf)) if (o) this.slowly?.push([o, 0]); }
  bk(o, f) { return `${o.key}|${f}|${this.wOf(o)}`; }
  wOf(o) { const B = monBox(o.art); return Math.min(B.w, Math.ceil((B.w / B.res) * o.k * (this.px || 8))); }
  ask0(o, f, first) {
    const k = this.bk(o, f);
    if (this.big.m.has(k)) return;
    const B = monBox(o.art), W = this.wOf(o);
    this.ask(k, { art: o.art, f, tint: o.tint, W, H: Math.round((W * B.h) / B.w), res: (W * B.res) / B.w / o.k, bmp: true }, this.big, first);
  }
  // f … ほしい コマ。1まい目が まだなら null
  battle(sp, f) {
    const o = fineOf(sp);
    if (!o) return null;
    const base = this.big.get(this.bk(o, 0));
    if (!base) { this.ask0(o, 0, true); return null; }
    if (!f) return base;
    const c = this.big.get(this.bk(o, f));
    if (c) return c;
    if (!this.lite && !this.slowly?.some(([q, g]) => q.key === o.key && g === f)) (this.slowly ||= []).push([o, f]);
    if (f < IDLE) for (let d = 1; d < IDLE; d++) { const q = this.big.get(this.bk(o, (f - d + IDLE) % IDLE)); if (q) return q; }
    return base;
  }
  // わくの 外へ はみ出す 分（わくに たいする わりあい）: よこ・うえ
  over(sp) {
    const o = fineOf(sp), A = MON_FINE[o.art], [px, pt] = A.pad || [0, 0];
    return o.ov || (o.ov = [px / (A.size[0] + 2), pt / (A.size[1] + 2)]);
  }
  has(sp) { return !!fineOf(sp); }
  // 戦いの あと: おおきい 絵は さいきんの ものだけ のこす
  trim(mb = 24) { this.slowly = null; const l = this.big, cap = l.cap; for (const [k, c] of l.m) { if (l.bytes <= Math.min(cap, mb * 1048576)) break; l.m.delete(k); l.bytes -= c.width * c.height * 4; c.dropTex?.(); } }
  // 立つ 絵が できたか（細かい 絵の ない 魔物・かけなかった 絵は まつ ひつようが ない）
  ready(sp) { const o = fineOf(sp); if (!o) return true; const k = this.bk(o, 0); return this.big.m.has(k) || this.bad.has(k); }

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
    const k = `${o.key}|0`, c = this.stills.get(k);
    if (c) { fn(c); return; }
    this.ask(k, { art: o.art, f: 0, tint: o.tint }, this.stills, true);
    if (!this.wait.has(k)) this.wait.set(k, []);
    this.wait.get(k).push(fn);
    this.pump(k);
  }
  pump(k) {
    const go = () => {
      const c = this.stills.get(k), l = this.wait.get(k);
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
// 第139回 M1: メニュー・台本の 大きい 絵を 先に かく。ms … できるまで 待つ 長さ（なければ 待たない）。へんじ: 待つ 時だけ Promise（できた か 時間切れで おわる）
export function monReady(sp, ms = 0) {
  if (!ms) { MONS.still(sp, () => {}); return null; }
  return new Promise((ok) => {
    const o = fineOf(sp);
    if (!o || !MONS.uiOn() || MONS.bad.has(`${o.key}|0`)) { ok(); return; }
    const t = setTimeout(ok, Math.min(1500, ms));
    MONS.still(sp, () => { clearTimeout(t); ok(); });
  });
}
export function monInto(sp, c, draw) { MONS.still(sp, (src) => { draw(src); c.style.imageRendering = 'auto'; }); return c; }
