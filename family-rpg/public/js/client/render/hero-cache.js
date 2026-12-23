// 人の なめらかな コマを おぼえる ところ（フィールドの 2D・2.5D）
//
// ・使う 人・向き・うごきの 分だけ、画面の うら（hero-worker.js）で かく。うらが 使えない きかいでは、
//   画面の がわで 1フレームに 1まいまで・全体の 時間の 1/5 までに 区切って かく
// ・まだ ない 間は 同じ 人の 近い コマを 出す。それも なければ null（よぶ がわが これまでの 2コマの 絵を 出す）
// ・いま 使って いる 人の ほかの 向き・うごきも、手が あいて いれば さきに かいて おく（曲がった 時に すぐ 出る）
// ・メモリの 上限を こえたら、長く 使って いない「すじ」（人・向き・うごきの 1そろい）から すてる。
//   2.5D の テクスチャ・2D の キャンバスも いっしょに すてる
import { HeroPace, NEUTRAL, FRAMES, frameCount } from './hero-pace.js';
import { heroLookKey } from './hero.js';
import { equipKey } from './chars.js';
import { paintFrame } from './hero-frame.js';

// ───────────── 絵の こまかさ（ここ 1か所で えらぶ） ─────────────
// 'auto' … 画面で 見わけられる 時だけ 8（重い きかいでは 4 に もどす） / 4・8 … いつも その こまかさ
export const HERO_RES = 'auto';
const FINE_FROM = 3.2; // せかいの 1ドットが 画面で 何画素に なるか: これ以上なら 8 の 絵の ほうが きれいに 見える（約4画素の PC でも 目と 髪が はっきり する）
const SLOW_KEY = 'kizuna_hero_slow';
const SLOW_DAYS = 3; // 重かった きかいは この 日数の あと また ためす
const FINE_MAX_PX = 3.4e6; // 2.5D を こまかく（画素比 3 まで）かく 画面の 大きさの 上限

const MB = 1024 * 1024;
const REST_AFTER = 45000;
const now = () => performance.now();

export function heroResMode() {
  try {
    const v = localStorage.getItem('kizuna_hero_res'); // ためし用（'4' か '8'）
    if (v === '4' || v === '8') return Number(v);
  } catch { /* */ }
  return HERO_RES;
}

// 1コマ。rgba は テクスチャか キャンバスに したら すてる
class HeroFrame {
  constructor(f) {
    this.width = f.w;
    this.height = f.h;
    this.res = f.res;
    this.ax = f.ax;
    this.ay = f.ay;
    this.rgba = f.rgba;
    this.cv = null;
    this.tex = null; // field3d.js が つくる
  }
  // 2D で かく キャンバス
  canvas() {
    if (!this.cv && this.rgba) {
      const c = document.createElement('canvas');
      c.width = this.width;
      c.height = this.height;
      c.res = this.res;
      c.getContext('2d').putImageData(new ImageData(this.rgba, this.width, this.height), 0, 0);
      this.cv = c;
      this.rgba = null;
    }
    return this.cv;
  }
  dispose() {
    this.tex?.dispose();
    if (this.cv) this.cv.width = this.cv.height = 0;
    this.tex = this.cv = this.rgba = null;
  }
}

const DIRS = ['down', 'left', 'up', 'right'];
const ACTS = ['walk', 'idle', 'run'];
const RIDE_ACTS = ['walk', 'pose', 'idle', 'run']; // 乗り物を もって いる 人
// コマを かく じゅんばん: 早く ぜんたいが そろって 見える ように とびとびに
const ORDER = [0, 4, 2, 6, 1, 5, 3, 7, 8, 9];

export class HeroCache {
  constructor(opt = {}) {
    this.pace = new HeroPace();
    this.strips = new Map();
    this.people = new Map();
    this.bytes = 0;
    this.fresh = []; // まだ 画面の きおく（テクスチャ）に うつして いない コマ
    const mem = globalThis.navigator?.deviceMemory;
    this.cap = opt.cap || (mem && mem <= 2 ? 20 : 40) * MB;
    this.paint = opt.paint || paintFrame;
    this.makeWorker = opt.makeWorker || heroWorker;
    this.worker = null;
    this.workerState = 'none'; // none → loading → ready（しばらく 仕事が ない → rest） / dead
    this.jobs = new Map(); // うらに たのんで いる コマ
    this.jobId = 0;
    this.extra = []; // 乗り物の 絵（render/vehicle-fine-cache.js）: いま いる もの
    this.later = []; // 手が あいたら
    this.free = 0; // 画面の がわで つぎに かいて よい 時こく
    this.fine = false;
    this.mode = heroResMode();
    this.slow = this.wasSlow(); // 0 … ふつう / 1 … 画素比を 2 に / 2 … 絵も 4 に（なめらかな 動きは そのまま）
    this.stat = { painted: 0, evicted: 0, near: 0, miss: 0 };
    this.res = this.mode === 8 ? 8 : 4;
  }

  // ───── こまかさ ─────
  wasSlow() {
    try {
      const [lv, at] = String(localStorage.getItem(SLOW_KEY) || '').split(':').map(Number);
      return lv && Date.now() - at < SLOW_DAYS * 86400000 ? lv : 0;
    } catch { return 0; }
  }
  // 絵を 8 に して よい / 画面も こまかく（画素比 3 まで）して よい
  fineAllowed() { return this.mode === 8 || (this.mode === 'auto' && this.slow < 2); }
  sharpAllowed() { return this.mode === 8 || (this.mode === 'auto' && this.slow < 1); }
  // 2.5D の 画素比（これまでは 2 まで。こまかい 絵が 見える ように 3 まで）
  pixelRatio(w, h, dpr = globalThis.devicePixelRatio || 1) {
    const lo = Math.min(2, dpr);
    this.sharper = dpr > 2;
    return this.sharpAllowed() ? Math.max(lo, Math.min(3, dpr, Math.sqrt(FINE_MAX_PX / (w * h)))) : lo;
  }
  // 画面の 大きさが きまった: せかいの 1ドットが 画面で 何画素か
  setDotPx(px) {
    const m = this.mode;
    const res = m === 4 || m === 8 ? m : this.fineAllowed() && px >= FINE_FROM ? 8 : 4;
    if (res === this.res) return;
    this.res = res;
    this.clear();
  }
  // コマ落ちを 見はる（フィールドの 1フレームごと）。重い と わかったら true（よぶ がわが resize する）。
  // まず 画素比を もどし、それでも 重ければ 絵を 4 に する
  watch(dt) {
    if (this.mode !== 'auto' || this.slow >= 2 || this.steady) return false;
    // 読みこみの すぐ あと は 数えない
    if ((this.wait = (this.wait ?? 180) - 1) > 0) return false;
    this.wn = (this.wn || 0) + 1;
    if (dt > 24) this.ws = (this.ws || 0) + 1;
    if (dt > 31 && dt < 36) this.w30 = (this.w30 || 0) + 1;
    if (this.wn < 150) return false;
    const bad = (this.ws || 0) > 90;
    const locked = (this.w30 || 0) > 130;
    this.wn = this.ws = this.w30 = 0;
    if (!bad) return false;
    if (locked && this.locked && this.slow === 1) {
      // 画素比を もどしても ぴったり 30コマの まま: 省電力で 1秒 30コマに きめられて いる。絵の せいでは ないので もとに もどす
      this.slow = 0;
      this.steady = true;
      try { localStorage.removeItem(SLOW_KEY); } catch { /* */ }
      return true;
    }
    this.locked = locked;
    this.slow = this.slow < 1 && this.sharper !== false ? 1 : 2;
    this.wait = 180;
    try { localStorage.setItem(SLOW_KEY, `${this.slow}:${Date.now()}`); } catch { /* */ }
    return true;
  }
  // 場所が かわった: しばらく コマ落ちを 数えない
  settle() { this.wait = 180; this.wn = this.ws = this.w30 = 0; }

  // ───── 絵を 出す ─────
  // key: 人の 場所の 名前（うごきを ずらす ため）  moving: false | true | 'run'  time: ゲームの 時計
  sprite(key, look, job, dir, moving, eq, time) {
    const p = this.pace.step(key, moving, time);
    return this.frame(look, job, equipKey(eq, job), dir, p.act, p.i);
  }

  frame(look, job, ek, dir, act, i) {
    const t = now();
    const P = this.person(look, job, ek, dir);
    P.used = t;
    const s = this.strip(P, dir, act);
    s.used = t;
    s.at = i;
    const f = s.frames[i];
    if (f) return f;
    const g = this.near(P, s, dir, act, i);
    if (g) this.stat.near++; else this.stat.miss++;
    return g;
  }

  // 乗り物の 絵に かさねる 走る コマ（忍び走り など）。その コマが まだなら たのんで null。
  // 'dash' … 絵は 'run' と おなじ。2.5D は 走る コマを テクスチャへ うつすと 絵の もとを すてるので、べつに 持つ
  dash(look, job, ek, dir, i) {
    const P = this.person(look, job, ek, dir), s = this.strip(P, dir, 'dash');
    P.used = s.used = now();
    s.at = i;
    return s.frames[i];
  }

  // 乗り物・竜に 乗る ときの 姿勢（f: これまでの 2コマの 番号）。まだ なければ null（よぶ がわが これまでの 絵を 出す）
  pose(look, job, ek, dir, f) {
    const P = this.person(look, job, ek, dir);
    const s = this.strip(P, dir, 'pose');
    P.used = s.used = now();
    this.ride(P);
    s.at = f;
    return s.frames[f];
  }
  // 乗り物を もって いる 人: 乗る 絵も さきに かいて おく
  ride(P) { if (!P.ride) { P.ride = true; P.pre = 0; } }

  person(look, job, ek, dir) {
    const who = `${heroLookKey(look)}:${job}:${ek}`;
    let P = this.people.get(who);
    if (!P) {
      P = { who, look: { ...look }, job, ek, used: now(), dir0: DIRS.indexOf(dir), pre: 0 };
      this.people.set(who, P);
    }
    return P;
  }

  strip(P, dir, act) {
    const k = `${P.who}|${dir}|${act}`;
    let s = this.strips.get(k);
    if (!s) {
      const as = act === 'dash' ? 'run' : act, n = frameCount(as, dir);
      s = { k, P, dir, act, as, n, frames: new Array(n).fill(null), asked: new Set(), bad: new Set(), left: n, bytes: 0, used: 0, at: 0 };
      this.strips.set(k, s);
    }
    return s;
  }

  // まだ ない コマの かわり: おなじ すじの いちばん 近い コマ → おなじ 向きの ほかの うごき
  near(P, s, dir, act, i) {
    const n = FRAMES[act];
    if (i >= n) i = 0; // まばたき: 目を あけた コマ
    if (s.frames[i]) return s.frames[i];
    const pick = (fr, at) => {
      for (let d = 0; d <= n / 2; d++) {
        const f = fr[(at + d) % n] || fr[(at - d + n) % n];
        if (f) return f;
      }
      return null;
    };
    const own = pick(s.frames, i);
    if (own) return own;
    const other = (a) => this.strips.get(`${P.who}|${dir}|${a}`)?.frames;
    if (act === 'idle') {
      // 足の そろった 歩きの コマは 立って 見える
      for (const a of ['walk', 'run']) {
        const fr = other(a);
        for (const u of NEUTRAL[a]) { const f = fr?.[Math.floor(u * FRAMES[a])]; if (f) return f; }
      }
      return null;
    }
    const fr = other(act === 'walk' ? 'run' : 'walk');
    return fr ? pick(fr, i) : null;
  }

  // ───── かく（1フレームに 1回 よぶ） ─────
  tick() {
    if (!this.people.size && !this.extra.length && !this.later.length) return;
    if (this.workerState === 'none' || (this.workerState === 'rest' && (this.extra.length || this.later.length || this.nextHero()))) this.startWorker();
    if (this.workerState === 'rest') return;
    if (this.workerState === 'loading') {
      // うらの じゅんびが おそすぎる ときは 画面の がわで
      if (now() - this.workerAt > 12000) this.killWorker();
      return;
    }
    if (this.workerState === 'ready') {
      while (this.jobs.size < 2) {
        const j = this.next();
        if (!j) break;
        this.ask(j);
      }
      const old = this.jobs.values().next().value;
      if (old) {
        this.lastJob = now();
        if (now() - old.at > 15000) this.killWorker();
      } else if (now() - this.lastJob > REST_AFTER) {
        // ぜんぶ そろって しばらく たった: うらの メモリ（約40MB）を かえす。また いる ときに 立てなおす
        this.killWorker();
        this.workerState = 'rest';
      }
      return;
    }
    const t = now();
    if (t < this.free) return;
    const j = this.next();
    if (!j) return;
    try { this.put(j, this.paint(this.jobOf(j))); } catch { this.fail(j); }
    const e = now();
    this.free = e + Math.max(12, (e - t) * 4);
  }

  // 着がえ・転職の 前の すがた、いなく なった 人の 絵を すてる（いま いる 人の さきがきの 場所を あける）
  dropGone(t, ms) {
    let n = 0;
    for (const s of [...this.strips.values()]) if (t - s.P.used > ms && s.bytes) { this.drop(s); n++; }
    for (const [k, P] of this.people) if (t - P.used > ms) this.people.delete(k);
    return n;
  }

  next() { return this.extra.shift() || this.nextHero() || this.later.shift() || null; }
  // つぎに かく コマ: いま 出したい すじ（少ない ものから）→ いま いる 人の ほかの 向き・うごき
  nextHero() {
    const t = now();
    let best = null, left = 0;
    for (const s of this.strips.values()) {
      const todo = s.left - s.asked.size;
      if (todo > 0 && todo / s.n > left && t - s.used < 400) { best = s; left = todo / s.n; }
    }
    if (best) return this.pickFrame(best);
    // さきに かいて おく: 歩く → 立つ → 走る、まだの 数が 多い 人から
    if (this.bytes > this.cap * 0.6) this.dropGone(t, 4000);
    if (this.bytes > this.cap * 0.85) return null;
    for (;;) {
      let P = null;
      for (const q of this.people.values()) if (q.pre < (q.ride ? 16 : 12) && t - q.used < 1500 && (!P || q.pre < P.pre)) P = q;
      if (!P) return null;
      const s = this.strip(P, DIRS[(P.dir0 + P.pre) % 4], (P.ride ? RIDE_ACTS : ACTS)[P.pre >> 2]);
      if (!s.used) s.used = t;
      const j = this.pickFrame(s);
      if (j) return j;
      P.pre++;
    }
  }

  pickFrame(s) {
    // いま 出したい コマから 前へ とびとびに
    const n = s.n, base = FRAMES[s.as];
    for (const o of ORDER) {
      const i = o >= base ? o : (o + (s.at < base ? s.at : 0)) % base;
      if (i < n && !s.frames[i] && !s.asked.has(i) && !s.bad.has(i)) return { s, i };
    }
    return null;
  }

  jobOf({ s, i, mount, mon }) {
    if (mount) return { mount };
    if (mon) return { mon }; // 魔物（mon-fine-cache.js）
    return { look: s.P.look, job: s.P.job, ek: s.P.ek, dir: s.dir, act: s.as, i, res: this.res };
  }

  put(j, f) {
    if (j.done) { j.done(f); return; }
    const { s, i } = j;
    s.asked.delete(i);
    // すてた すじ・こまかさが かわった あとに とどいた
    if (this.strips.get(s.k) !== s || f.res !== this.res || s.frames[i]) return;
    s.frames[i] = new HeroFrame(f);
    if (s.act !== 'pose' && s.act !== 'dash') this.fresh.push(s.frames[i]); // 乗る 姿勢は 乗り物の 絵に かさねる だけ
    if (this.fresh.length > 600) this.fresh.splice(0, 300); // 2D では 送らない
    s.left--;
    const b = f.w * f.h * 4;
    s.bytes += b;
    this.bytes += b;
    this.stat.painted++;
    if (this.bytes > this.cap) this.evict();
  }
  // かけない コマ（まちがい）は とばす: 近い コマが 出る
  fail(j) {
    if (j.done) { j.done(null); return; }
    const { s, i } = j;
    s.asked.delete(i); s.bad.add(i); s.left--;
  }

  evict() {
    const t = now();
    // まず いま 画面に いない すがた。それでも おおければ 長く 使って いない すじ
    this.dropGone(t, 1000);
    const old = [...this.strips.values()].filter((s) => t - s.used > 1000 && s.bytes).sort((a, b) => a.used - b.used);
    for (const s of old) {
      if (this.bytes <= this.cap * 0.8) break;
      this.drop(s);
    }
  }
  drop(s) {
    for (const f of s.frames) f?.dispose();
    this.bytes -= s.bytes;
    this.strips.delete(s.k);
    this.stat.evicted++;
  }
  // ぜんぶ すてる（こまかさが かわった・2D ⇔ 2.5D・画面の きおくが こわれた）
  clear() {
    for (const s of [...this.strips.values()]) this.drop(s);
    this.people.clear();
    for (const [k, j] of this.jobs) if (!j.done) this.jobs.delete(k);
    this.fresh.length = 0;
    this.bytes = 0;
  }

  // かきたての コマを 1つ（2.5D: 1フレームに 1まいずつ さきに 送って おく。曲がった 時に まとめて 送らない・もとの 画素を すてられる）
  takeFresh() {
    while (this.fresh.length) {
      const f = this.fresh.shift();
      if (f.rgba && !f.tex) return f;
    }
    return null;
  }

  // ───── うらの はたらき手 ─────
  startWorker() {
    this.workerState = 'loading';
    this.workerAt = now();
    try {
      const w = this.makeWorker();
      if (!w) { this.workerState = 'dead'; return; }
      this.worker = w;
      w.onmessage = (e) => this.onMsg(e.data);
      w.onerror = (e) => { e.preventDefault?.(); this.killWorker(); };
    } catch {
      this.workerState = 'dead';
    }
  }
  killWorker() {
    try { this.worker?.terminate(); } catch { /* */ }
    this.worker = null;
    this.workerState = 'dead';
    for (const j of this.jobs.values()) if (j.done) this.extra.push(j); else j.s.asked.delete(j.i);
    this.jobs.clear();
  }
  ask(j) {
    const id = ++this.jobId;
    j.at = now();
    if (j.s) j.s.asked.add(j.i);
    this.jobs.set(id, j);
    this.worker.postMessage({ id, ...this.jobOf(j) });
  }
  onMsg(m) {
    if (m.ready) { this.workerState = 'ready'; this.lastJob = now(); this.tick(); return; }
    const j = this.jobs.get(m.id);
    this.jobs.delete(m.id);
    if (j) { if (m.f) this.put(j, m.f); else this.fail(j); }
    if (this.workerState === 'ready') this.tick();
  }
}

function heroWorker() {
  if (typeof Worker === 'undefined' || typeof document === 'undefined') return null;
  // 版（?v=）を そろえる: 古い ファイルと まざらない
  const here = new URL(import.meta.url);
  return new Worker(new URL(`./hero-worker.js${here.search}`, here), { type: 'module' });
}
