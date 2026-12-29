// 魔物の こまかい 絵を おぼえる ところ（戦い・フィールド・ついてくる 仲間・図鑑・酒場 など。どこも ここから 出す）
//   ・かくのは 画面の うら（hero-worker.js。hero-cache.js の 列に ならぶ）。まだの 間は null → よぶ がわが これまでの 絵（monsters.js）を 出す
//   ・戦い: もとの 大きさ。立つ 1まい目が できたら 切りかえ、のこりの コマは 手が あいた 時に。まだの コマは 立つ 絵で かわり
//   ・フィールド: 1しゅ ＝ 立つ 6コマの くみ（FieldSets）。きかいの メモリで きめた 広さに 入る くみだけ かき、1回 入った くみは 画面に いる 間 すてない。
//     入りきらない しゅぞくは これまでの 絵に きめる（第139回 V10: 14MB で すてては かき直す くり返し → 絵が 行ったり来たり・うらが 休まない、を 直した）
//   ・かお・図鑑: フィールドとは べつの 場所（図鑑を いくら めくっても フィールドの 絵は のこる）。たのんだ じゅんばんの 先頭に 入る（PRI）
//   ・おそい きかい（絵を 4 に した・戦いで 重かった）では 出さない
import { MON_FINE, sideFine, monBox, IDLE, F, FRAMES, paintMon } from './mon-fine.js';
import { makeCanvas, flipCanvas } from './pixel.js';
import { CanvasLru } from './rider.js';
import { MONSTER_ART } from './monsters.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { MONSTERS_JQ } from '../../shared/data/jq-monsters.js';

const REST = [2, 4, 1, 3, 5, F.blink, F.hit, F.hurt, F.wind, F.back, F.down]; // のこりの コマの じゅん（立つ → 攻撃 など）
const low = () => (globalThis.navigator?.deviceMemory || 8) <= 2;
// 先に かく・うけとる じゅん: 戦い → メニュー・進化の 大きい 絵 → かお → 仲間・ボス → まわりの 魔物
const PRI = { battle: 4, still: 3, face: 2, mate: 1 };
const MB = 1048576;
// フィールドの くみを おく 広さ（MB）。きかいの メモリ: 2GB まで・4GB まで（わからない きかい〈iPhone など〉も）・それより 多い
export const fieldCap = (mem) => (mem && mem <= 2 ? 10 : !mem || mem <= 4 ? 24 : 34);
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
// 横から見る 冒険の 主（広間・家族の 絵だけ。data/famact-dark.js の hallBoss）。巨竜 … 竜の 絵を 黒い 赤に
const SIDE = { side_gaodon2: ['side_gaodon2'], side_gaodon3: ['side_gaodon3'], side_kairyu: ['side_kairyu'], side_shou: ['side_shou'], side_kyoryu: ['great_dragon', { hueTo: 345, sat: 0.9, light: 0.62 }] };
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
  if (Object.hasOwn(SIDE, sp)) { const [art, tint = null] = SIDE[sp]; o = { art, tint, k: 1, key: art + (tint ? JSON.stringify(tint) : '') }; memo.set(sp, o); return o; }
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

const dropCv = (c) => { c.dropTex?.(); c.flipped?.dropTex?.(); c.flip3?.dropTex?.(); };
// フィールドの 立つ 6コマの くみ。広さ cap の 中で、画面に いる しゅぞくから 入れる
//   ・入れて もらった くみは、使って いる 間は すてない（あけるのは しばらく 使って いない くみだけ）＝ 新しい 絵 → これまでの 絵 には もどらない
//   ・入らない くみは 絵を たのまない（null → これまでの 絵の まま）
//   ・まわりの 魔物が ぜんぶ 使わない ように、仲間・ボスの 分を のこす（keep）
//   ・時間は「フィールドを かいて いた 時間」で 数える（戦い・メニューの 間に 古く ならない）
const OLD_MS = 3000, LONG_MS = 20000, SPARE = 14 * MB;
export class FieldSets {
  constructor(cap, drop) {
    this.cap = cap;
    this.keep = Math.min(cap * 0.4, 5 * MB);
    this.m = new Map();
    this.bytes = 0;
    this.mates = 0; // そのうち 仲間・ボス
    this.clk = 0;
    this.drop = drop; // すてる 時（まだの 仕事を とりけす）
  }
  now(t) { this.clk += Math.min(100, Math.max(0, t - (this.last ?? t))); this.last = t; return this.clk; }
  // くみを もらう（まだ 入れて いなければ null）
  get(k, need, mate, make) {
    let s = this.m.get(k);
    if (!s) { s = { ...make(), k, need, inn: false, again: 0 }; this.m.set(k, s); this.sweep(); }
    s.used = this.clk;
    if (!s.inn) {
      if (this.clk < s.again) return null;
      if (!this.room(need, mate)) { s.again = this.clk + 500; return null; }
      s.inn = true;
      this.bytes += need;
      s.mate = !!mate;
      if (mate) this.mates += need;
    }
    return s;
  }
  room(need, mate) {
    const ok = (gone = 0, goneMate = 0) => { const m = this.mates - goneMate; return this.bytes - gone + need + (mate ? 0 : Math.max(0, this.keep - m)) <= this.cap; };
    if (ok()) return true;
    const old = [...this.m.values()].filter((s) => s.inn && this.clk - s.used > OLD_MS).sort((a, b) => a.used - b.used);
    const sum = (l) => l.reduce((n, s) => n + s.need, 0);
    if (!ok(sum(old), sum(old.filter((s) => s.mate)))) return false; // すてても 入らない: なにも すてない
    for (const s of old) { this.del(s); if (ok()) break; }
    return true;
  }
  del(s) {
    this.m.delete(s.k);
    if (!s.inn) return;
    s.inn = false;
    this.bytes -= s.need;
    if (s.mate) this.mates -= s.need;
    this.drop(s);
  }
  // ずっと 前の くみ（ほかの 地図 など）: たくさん ある 時だけ かえす
  sweep() {
    for (const s of [...this.m.values()]) if (this.clk - s.used > LONG_MS && (!s.inn || this.bytes > SPARE)) this.del(s);
  }
}

export class MonCache {
  constructor({ mem = globalThis.navigator?.deviceMemory } = {}) {
    try { localStorage.removeItem(OLD_KEY); } catch { /* */ }
    this.lite = false; // 重い 戦い: のこりの コマは もう かかない（ある コマで）
    this.heroes = null;
    this.big = new CanvasLru(low() ? 20 : 40);
    this.mini = new CanvasLru(low() ? 6 : 14);
    this.asked = new Set();
    this.bad = new Set();
    this.wait = new Map(); // かお など: できたら よぶ
    this.came = []; // とどいて、まだ うけとって いない 絵 { pri, run }
    this.fights = 0; // うらに たのんで いる 戦いの 絵の 数
    this.faces = new CanvasLru(low() ? 3 : 8); // 一らんの かお
    this.fld = new FieldSets(fieldCap(mem) * MB, (s) => this.dropSet(s));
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
  ask(k, mon, lru, first, done, pri = 0) {
    if (this.asked.has(k) || this.bad.has(k) || !this.heroes) return;
    this.asked.add(k);
    const fight = lru === this.big;
    if (fight) this.fights++;
    this.push({ k, mon, pri }, first, (r) => {
      if (fight) this.fights--;
      if (!r) { this.asked.delete(k); this.bad.add(k); this.failed(k); return null; }
      return () => {
        this.asked.delete(k);
        const c = toCanvas(r);
        c.mon = true;
        lru.set(k, c);
        done?.(c);
      };
    });
  }
  // 仕事の 列に 入れる。大事な 物（pri）ほど 前へ。got(絵 か null) → うけとる 時に する こと
  push(j, first, got) {
    const h = this.heroes, l = first ? h.extra : h.later;
    j.done = (r) => {
      const run = got(r);
      if (!run) return;
      const at = this.came.findIndex((q) => q.pri < j.pri);
      this.came.splice(at < 0 ? this.came.length : at, 0, { pri: j.pri, run });
      this.later();
    };
    this.lineUp(l, j);
    h.tick();
  }
  // おなじ pri は たのんだ じゅん。ただし 大きい 絵（図鑑 など）は 今 えらんだ 物が 先。乗り物の「いま 乗って いる」（now）より 前には 入らない
  lineUp(l, j) {
    const at = l.findIndex((q) => !q.now && ((q.pri || 0) < j.pri || (j.pri === PRI.still && q.pri === j.pri)));
    l.splice(at < 0 ? l.length : at, 0, j);
  }
  // とどいた 絵を 1まい うけとる（1コマに 1回: 戦いの draw・フィールドは タイマー）
  take() { this.came.shift()?.run(); this.tookAt = performance.now(); this.feed(); }
  // のこりの コマ: 前の 1まいが おわって、しばらく あけてから つぎを たのむ
  feed() {
    const t = performance.now();
    if (this.lite || !this.slowly?.length || this.fights || t < (this.feedAt || 0)) return;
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
    this.ask(k, { art: o.art, f, tint: o.tint, W, H: Math.round((W * B.h) / B.w), res: (W * B.res) / B.w / o.k, bmp: true }, this.big, first, null, PRI.battle);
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

  // ───── ちいさい 絵 ─────
  // lim … いちばん 長い 辺（ドット）。monsterCanvas の small と おなじ 大きさに。scale … ボスの すがた（そのままの 大きさの ばい）
  dims(o, lim, scale) {
    const A = sideFine(o.art), B = monBox(o.art), [px] = A.pad || [0, 0], [w, h] = A.size;
    const k = scale || Math.min(1, lim / Math.max(w, h) / o.k) * o.k;
    const W = Math.min(B.w, Math.round((w + 2 + px * 2) * k * 8)), H = Math.round(W * B.h / B.w);
    return { W, H, res: W / ((w + 2 + px * 2) * k), sw: (w + 2) * k }; // sw … かげの はば
  }
  // 1コマだけ（カジノ・すごろくの こま・技の 主役）
  small(sp, i, lim, { scale = 0, first = true, done } = {}) {
    const o = fineOf(sp);
    if (!o) return null;
    const d = this.dims(o, lim, scale), key = `${o.key}|${i}|${d.W}`, c = this.mini.get(key);
    if (!c) { this.ask(key, { art: o.art, f: i, tint: o.tint, W: d.W, H: d.H, res: d.res }, this.mini, first, done); return null; }
    c.sw = d.sw;
    return c;
  }

  // ───── フィールド・ついてくる 仲間 ─────
  // いまの コマ（ずらし seed）。mate … 仲間・ボス（場所を のこして ある）。only … この コマだけ（ねむって いる ボス など）
  //   へんじ null … まだ・場所が ない（これまでの 絵で）。ぜんぶの コマが そろうまでは 1まい目で 止めて おく
  field(sp, lim, time, { flip = false, seed = 0, scale = 0, mate = false, only = -1 } = {}) {
    const o = fineOf(sp);
    if (!o) return null;
    this.fld.now(performance.now());
    const kk = `${o.key}|${lim}|${scale}`;
    const d = (this.dim ||= new Map()).get(kk) || this.dim.set(kk, this.dims(o, lim, scale)).get(kk);
    const list = only < 0 ? IDLES : [only];
    const s = this.fld.get(`${o.key}|${d.W}|${only}`, d.W * d.H * 4 * list.length, mate, () => ({ o, d, list, frames: [], left: list.length }));
    if (!s) return null;
    if (!s.sent && this.heroes) this.sendSet(s, mate);
    const c = (s.left ? null : s.frames[Math.floor(time / 170 + seed) % list.length]) || s.frames[0];
    if (!c || !flip) return c || null;
    if (!c.flipped) { const q = flipCanvas(c); q.res = c.res; q.sw = c.sw; c.flipped = q; }
    return c.flipped;
  }
  sendSet(s, mate) {
    s.sent = true;
    s.list.forEach((f, i) => this.push({ set: s, pri: mate ? PRI.mate : 0, mon: { art: s.o.art, f, tint: s.o.tint, W: s.d.W, H: s.d.H, res: s.d.res } }, !i, (r) => () => {
      if (!r || !s.inn) return; // かけなかった・もう いらない
      const c = toCanvas(r);
      c.mon = true;
      c.sw = s.d.sw;
      s.frames[i] = c;
      s.left--;
    }));
  }
  dropSet(s) {
    for (const c of s.frames) if (c) dropCv(c);
    s.frames = [];
    const h = this.heroes;
    if (h && s.left) for (const l of [h.extra, h.later]) for (let i = l.length; i--;) if (l[i].set === s) l.splice(i, 1);
  }

  // ───── メニュー ─────
  // できたら fn(canvas)（もう あれば すぐ）。alive() … まだ 画面に ある（図鑑を めくって もう ない 物は かかない）
  want(k, mon, lru, pri, fn, alive) {
    const c = lru.get(k);
    if (c) { fn(c); return; }
    if (this.bad.has(k)) return;
    this.prune();
    if (!this.wait.has(k)) this.wait.set(k, []);
    this.wait.get(k).push({ fn, alive, seen: false });
    if (this.asked.has(k)) { // まだ 列に いる: 今 ほしい 物なので 前へ
      const l = this.heroes.extra, i = l.findIndex((j) => j.k === k);
      if (i >= 0) this.lineUp(l, l.splice(i, 1)[0]);
    } else this.ask(k, mon, lru, true, (cv) => this.give(k, cv), pri);
    this.pump();
  }
  give(k, c) {
    const l = this.wait.get(k);
    this.wait.delete(k);
    for (const w of l || []) try { w.fn(c); } catch { /* まどは もう とじた */ }
  }
  failed(k) { this.wait.delete(k); }
  // もう 画面に ない 物の 仕事を やめる
  prune() {
    const h = this.heroes;
    if (!h || !this.wait.size) return;
    for (const [k, l] of this.wait) {
      for (const w of l) if (w.alive && !w.seen) w.seen = w.alive();
      if (!l.every((w) => w.alive && w.seen && !w.alive())) continue;
      const i = h.extra.findIndex((j) => j.k === k);
      if (i < 0) continue; // もう かいて いる
      h.extra.splice(i, 1);
      this.asked.delete(k);
      this.wait.delete(k);
    }
  }
  // フィールドが 止まって いる 画面でも うらを うごかす
  pump() {
    if (this.pumping) return;
    const go = () => {
      this.prune();
      this.pumping = 0;
      if (!this.wait.size || !this.heroes) return;
      this.heroes.tick();
      this.pumping = setTimeout(go, 30);
      this.pumping.unref?.(); // テスト（Node）を 止めない
    };
    this.pumping = setTimeout(go, 16);
  }
  // 1まいの 大きい 絵
  still(sp, fn, alive) {
    if (!this.uiOn()) return;
    const o = fineOf(sp);
    if (o) this.want(`${o.key}|0`, { art: o.art, f: 0, tint: o.tint }, this.stills, PRI.still, fn, alive);
  }
  // もとの 大きさ（ドット。よこ・たて。よはくは なし）。こまかい 絵が ない 魔物は null
  natural(sp) {
    const o = fineOf(sp);
    return o && MON_FINE[o.art].size.map((v) => v * o.k);
  }
  // 装備の 画面に 立つ 1まい（ui/gear-stage.js）: いちばん 長い 辺 lim ドットを、1ドット px 画素で じかに かく（角を ならして 大きく）。
  //   1まいだけ なので、画素比 1 の PC・おそい きかいでも 出す
  stage(sp, lim, px, fn, alive) {
    const o = this.heroes && fineOf(sp);
    if (!o) return;
    const A = MON_FINE[o.art], B = monBox(o.art), dots = A.size[0] + 2 + (A.pad?.[0] || 0) * 2, k = Math.min(o.k, lim / Math.max(...A.size));
    const W = Math.round(dots * k * px), H = Math.round(W * B.h / B.w);
    this.want(`${o.key}|0|${W}`, { art: o.art, f: 0, tint: o.tint, W, H, res: W / (dots * k), up: true }, this.stills, PRI.still, fn, alive);
  }
  // かお（いちばん 長い 辺 lim）
  face(sp, lim, fn) {
    if (!this.uiOn()) return;
    const o = fineOf(sp);
    if (!o) return;
    const d = this.dims(o, lim, 0);
    this.want(`${o.key}|0|${d.W}`, { art: o.art, f: 0, tint: o.tint, W: d.W, H: d.H, res: d.res }, this.faces, PRI.face, (c) => { c.sw = d.sw; fn(c); });
  }
}
const IDLES = [0, 1, 2, 3, 4, 5];
export const MONS = new MonCache();
// 台本の 役者の 魔物（'monf:<id>@<大きさ〈ドット〉>'）: 物語の 大事な 所なので、おそい きかいでも いつも こまかい 絵で（1コマだけ その場で かく。第148回）
const actorCv = new Map();
// 横へ すけて 消える 所: 立体の 画面では、半分より うすい 点が まるごと 消えて、まっすぐ 切れて 見える。段ごとに 長さを かえて、ほつれた 布の はしに する（第6部 第3幕の ボスの 役者の 絵だけ）
function fray(c) {
  const g = c.getContext('2d'), w = c.width, h = c.height, im = g.getImageData(0, 0, w, h), d = im.data, wob = (y) => 0.46 + 0.2 * Math.sin(y * 0.21) + 0.14 * Math.sin(y * 0.57 + 1.3) + 0.1 * Math.sin(y * 1.31 + 0.4);
  for (let y = 0, k = 3; y < h; y++) { const t = 255 * Math.max(0.1, Math.min(0.9, wob(y * 124 / h * 2))); for (let x = 0; x < w; x++, k += 4) if (x > w * 0.6 && d[k] && d[k] < 250) d[k] = d[k] > t ? 255 : 0; }
  g.putImageData(im, 0, 0);
}
export function monActor(kind) {
  let c = actorCv.get(kind);
  if (c !== undefined) return c;
  const [sp, lim] = kind.slice(5).split('@'), o = fineOf(sp), d = o && MONS.dims(o, Number(lim) || 32, 0);
  c = o ? toCanvas(paintMon({ art: o.art, f: 0, tint: o.tint, W: d.W, H: d.H, res: d.res })) : null;
  if (c) c.sw = d.sw;
  if (c && sp.startsWith('c18c_hokorobi')) fray(c);
  actorCv.set(kind, c);
  return c;
}
export { FRAMES };

// メニューの キャンバス: これまでの 絵を かいた あと、こまかい 絵が できたら かきなおす。draw(src) … 絵を かく
// 第139回 M1: メニュー・台本の 大きい 絵を 先に かく。ms … できるまで 待つ 長さ（なければ 待たない）。へんじ: 待つ 時だけ Promise（できた か 時間切れで おわる）
const READY_MAX = 9000;
export function monReady(sp, ms = 0) {
  if (!ms) { MONS.still(sp, () => {}); return null; }
  return new Promise((ok) => {
    const o = fineOf(sp);
    if (!o || !MONS.uiOn() || MONS.bad.has(`${o.key}|0`)) { ok(); return; }
    const t = setTimeout(ok, Math.min(READY_MAX, ms));
    MONS.still(sp, () => { clearTimeout(t); ok(); });
  });
}
export function monInto(sp, c, draw) { MONS.still(sp, (src) => { draw(src); c.style.imageRendering = 'auto'; }, () => c.isConnected !== false); return c; }
