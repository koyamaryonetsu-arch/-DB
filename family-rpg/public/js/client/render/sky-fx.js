// 第143回: 天気の 絵（フィールドの 2D・2.5D。戦いの 空は render/sky-battle.js）
//
// ・何の 天気かは world/weather.js（時計と 地方の 計算）。ここは 見せるだけ。0.25秒に 1回 たしかめて、量を なめらかに かえる
// ・雨 … 線の 雨・地面の 波紋・道の 水たまり（空の 色）/ 雷雨 … 空の 上の ほうだけ ぼんやり 光る（画面 ぜんたいは 光らせない。
//   1秒に 1回まで）と、少し おくれて 遠い 音 / 霧 … 遠くが うすく（自分の まわりは 見える）/ 風 … 葉と 風の すじ・草が なびく /
//   くもり … 雲の かげが ゆっくり 流れる / 虹 … 大きな 橋。ふもとに 光（世界の しくみは world/rainbow.js）
// ・雪・砂ぼこりは 今までの 絵（render/weather.js）を 量だけ かえて 使う
// ・家の 中・物語の 場面（人が 出て くる・カメラが 動く・夜に する）の 間は うすく 消える
// ・重い きかいでは つぶを へらす（quality）。人の 絵より 上に かく 物は うすく・細く（読みやすさが さき）
import { white17 } from '../../shared/maps/c17b-names.js';
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { makeCanvas, ctxOf } from './pixel.js';
import { weatherAtPlace, isWet } from '../../shared/world/weather.js';
import { rainbowSpot, bowTaken } from '../../shared/rainbow-spot.js';

const TS = 16, SOFT = 1; // SOFT … ふんわりした 物の 紙の 1ドット（せかいの ドットと おなじ。なめらかに のばすと 重いので そのまま はる）
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const rnd = (a, b) => a + Math.random() * (b - a);
// 天気の 量（0〜1）
const RAIN_TILE = 176;
const seeded = (n) => { let v = n * 9301 + 49297; return () => { v = (v * 9301 + 49297) % 233280; return v / 233280; }; };
const LEVELS = ['rain', 'storm', 'fog', 'wind', 'snow', 'sand', 'cover', 'wet', 'bow'];

// つぶの 数: 画面の 広さ（せかいの ドット）と きかいの 速さ（q）で きめる
export const QUALITY = [1, 0.6, 0.32];
export const RAIN_MAX = 200, LEAF_MAX = 18;
export function rainCount(vw, vh, q = 1) { return Math.round(Math.min(RAIN_MAX, (vw * vh) / 215) * q); }

const PUDDLE_TILES = new Set([T.DIRT, T.STONE_PATH, T.PLAZA, T.BRIDGE_H, T.BRIDGE_V, T.PIER].filter((t) => t !== undefined && t !== T.BRIDGE_H && t !== T.BRIDGE_V && t !== T.PIER));
const GRASS_TILES = new Set([T.GRASS, T.TALLGRASS, T.FLOWERS, T.TOWN_FLOWERS]);
const WET_TILES = new Set([T.WATER, T.DEEP, T.CANAL_WATER]);
// 道の 上の 物（街灯・立て札 など）の 足もとも、まわりが 道なら 道と おなじに ぬれる
const PROPS = new Set([T.LAMP, T.SIGN, T.STATUE, T.BARREL, T.CRATE, T.POT, T.WELL, T.FENCE]);
const paved = (m, x, y) => PUDDLE_TILES.has(m.tiles[y * m.w + x]);
export const pavedAt = (m, x, y) => paved(m, x, y) || (PROPS.has(m.tiles[y * m.w + x]) && paved(m, x - 1, y) + paved(m, x + 1, y) + (y > 0 && paved(m, x, y - 1)) + (y < m.h - 1 && paved(m, x, y + 1)) >= 2);
export const puddleAt = (m, x, y) => paved(m, x, y) && hash2(x, y, 143) < 0.1;
// 水たまりの 大きさ・ずれ・形（場所で きまる）
//   となりが 道で ない 所（草・花だんの きわ）は、はみ出さない 小さい 水たまりに
export const puddleShape = (x, y, m) => {
  const h = hash2(x, y, 7), h2 = hash2(x, y, 29), wide = !m || (paved(m, x - 1, y) && paved(m, x + 1, y)), s = wide ? 0.6 + h2 * h2 * 0.95 : 0.46 + h2 * 0.12;
  return { n: Math.floor(h * PUDDLE_KINDS), s, dx: wide ? (h - 0.5) * 0.3 : 0, dy: (h2 - 0.5) * 0.3 };
};

// ───── 絵の もと（1回だけ 作る）─────
let sprites = null;
function art() {
  if (sprites) return sprites;
  sprites = {};
  // ふわっとした 丸（霧・雲の かげ・光）
  const c = makeCanvas(64, 64), x = ctxOf(c);
  const g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.45, 'rgba(255,255,255,0.62)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  sprites.soft = c;
  sprites.shade = tint(c, '#1b2648');
  sprites.bow = bowCanvas(0.72);
  sprites.bowFar = bowCanvas(0.12); // フィールド（地面に 近い ほど うすい）
  return sprites;
}
// 水たまり: まわりの ぬれた 地面（ぼんやり 暗い）→ 平らな 水面に うつる 空（うすく）→ 上の ふちは 地面の かげ・下の ふちは 細い 光 → 横の 光の すじ
//   （上が 明るく 下が 暗いと 石に 見えるので、逆に する。形は いくつかの 丸を つないだ 平たい もの）
//   n … 形（0〜2）/ rgb … 空の 色
export const PUDDLE_KINDS = 3, PUD_W = 128, PUD_H = 64;
const PUD_SHAPES = [
  [[48, 30, 34, 14], [82, 36, 32, 13], [66, 26, 26, 12]],
  [[40, 36, 28, 12], [74, 28, 38, 15], [98, 36, 18, 9]],
  [[60, 34, 44, 13], [44, 25, 22, 10], [90, 28, 22, 11]],
];
export function puddleCanvas(n, rgb, night = 0) {
  const c = makeCanvas(PUD_W, PUD_H), x = ctxOf(c), S = PUD_SHAPES[n % PUD_SHAPES.length];
  const blob = (g, oy = 0) => { x.beginPath(); for (const [px, py, rx, ry] of S) { x.moveTo(px + rx + g, py + oy); x.ellipse(px, py + oy, rx + g, ry + g * 0.7, 0, 0, Math.PI * 2); } };
  for (const [g, a] of [[8, 0.07], [5, 0.09], [2.5, 0.12]]) { blob(g); x.fillStyle = `rgba(24,26,38,${a})`; x.fill(); }
  // 水面
  const lift = rgb.map((v) => Math.min(255, v + 30));
  const g = x.createLinearGradient(0, 10, 0, 52);
  g.addColorStop(0, `rgba(${rgb.map((v) => Math.round(v * 0.72))},0.62)`); g.addColorStop(0.35, `rgba(${rgb},0.56)`); g.addColorStop(1, `rgba(${lift},0.66)`);
  blob(0); x.fillStyle = g; x.fill();
  x.save();
  blob(0); x.clip();
  // うつる 空の 横すじ（ゆらぎ）
  x.lineCap = 'round';
  const line = (px, py, w, a, t) => { x.strokeStyle = `rgba(255,255,255,${a * (1 - night * 0.55)})`; x.lineWidth = t; x.beginPath(); x.moveTo(px, py); x.lineTo(px + w, py); x.stroke(); };
  line(46 + n * 6, 25, 34, 0.8, 1.6);
  line(32 + n * 9, 34, 20, 0.5, 1.3);
  if (n !== 1) line(72, 39, 22, 0.42, 1.2);
  x.restore();
  // 下の ふちの 光（上の ふちは 水面の 上の ほうが 暗い）
  x.save();
  x.beginPath(); x.rect(0, 34, PUD_W, PUD_H); x.clip();
  x.globalCompositeOperation = 'source-atop';
  const low = PUD_SHAPES[n].reduce((m, q) => (q[1] + q[3] > m[1] + m[3] ? q : m));
  x.strokeStyle = `rgba(255,255,255,${0.4 * (1 - night * 0.5)})`; x.lineWidth = 1.1;
  x.beginPath(); x.ellipse(low[0], low[1], low[2] - 1, low[3] - 1, 0, 0.5, 2.6); x.stroke();
  x.restore();
  return c;
}
function tint(c, color) {
  const o = makeCanvas(c.width, c.height), x = ctxOf(o);
  x.drawImage(c, 0, 0);
  x.globalCompositeOperation = 'source-in';
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return o;
}
// 虹（半円。外が 赤・中が むらさき。はしは やわらかく）
export const BOW_COLORS = [[255, 96, 96], [255, 168, 80], [255, 236, 110], [120, 224, 130], [110, 196, 255], [120, 130, 250], [190, 120, 240]];
export const BOW_W = 512, BOW_H = 262;
// fade … ここ（上から の わりあい）から 下へ うすく
function bowCanvas(fade) {
  const c = makeCanvas(BOW_W, BOW_H), x = ctxOf(c);
  const cx = BOW_W / 2, cy = BOW_H, R = BOW_W / 2 - 6, th = 46;
  const g = x.createRadialGradient(cx, cy, R - th, cx, cy, R);
  const n = BOW_COLORS.length;
  g.addColorStop(0, 'rgba(190,120,240,0)');
  BOW_COLORS.forEach((_, i) => { const [r, gg, b] = BOW_COLORS[n - 1 - i]; g.addColorStop(0.12 + (i / (n - 1)) * 0.76, `rgba(${r},${gg},${b},${i === 0 || i === n - 1 ? 0.6 : 0.85})`); });
  g.addColorStop(1, 'rgba(255,96,96,0)');
  x.fillStyle = g;
  x.fillRect(0, 0, BOW_W, BOW_H);
  // はしは すうっと 消える
  const e = x.createLinearGradient(0, BOW_H * fade, 0, BOW_H);
  e.addColorStop(0, 'rgba(0,0,0,0)'); e.addColorStop(1, 'rgba(0,0,0,1)');
  x.globalCompositeOperation = 'destination-out';
  x.fillStyle = e;
  x.fillRect(0, BOW_H * fade, BOW_W, BOW_H);
  return c;
}
export const bowArt = () => art().bow;
export const softArt = () => art().soft;

const HAZE_DAY = [226, 234, 242], HAZE_NIGHT = [96, 108, 146];
const mix3 = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

export class SkyFx {
  constructor(field) {
    this.field = field;
    this.lv = Object.fromEntries(LEVELS.map((k) => [k, 0]));
    this.want = { ...this.lv };
    this.w = null;
    this.t = 0;
    this.next = 0;
    this.show = 1; // 家の 中・物語の 場面で 0 へ
    this.q = 0; // QUALITY の 番号
    this.slowT = 0;
    this.rings = [];
    this.leaves = [];
    this.gusts = [];
    this.flash = 0; // 遠くの 光
    this.boltIn = 6000;
    this.lastBolt = -1e9;
  }

  // 物語の 場面の 間か（人が 出て くる・カメラが 動く・舞台・夜に する・台本の 天気）。ふつうの 会話では 消えない
  staged() {
    const f = this.field;
    return !!(f.stageView || f.lookAt || f.nightOverride !== null || f.actors.size || f.hideMe || (f.weatherOverride !== undefined && f.weatherOverride !== null));
  }
  indoors() {
    const f = this.field, me = f.me;
    if (f.game.sky?.flying) return false;
    for (const r of f.map?.roofs || []) if (me.x >= r.x + 1 && me.x < r.x + r.w - 1 && me.y >= r.y + 1 && me.y < r.y + r.h) return true;
    return false;
  }
  night() { return this.field.nightAlpha() * 2; } // 0〜1

  // 今の 天気（計算）
  read() {
    const f = this.field;
    if (!f.map || !f.game.sky) return null;
    return weatherAtPlace(f.map, f.me.x, f.me.y, f.game.sky.now(), (x) => f.hasFlag(x));
  }

  // dt … ミリびょう（1コマに 1回）
  update(dt) {
    const f = this.field;
    const ms = Math.min(100, dt);
    this.t += ms;
    this.next -= ms;
    const fresh = this.mapId !== f.mapId;
    if (fresh || this.next <= 0) {
      this.next = 250;
      const w = this.w = this.read();
      const bowOn = !!w && w.bow > 0 && !f.game.sky.isNight();
      const old = w && isWet(w.prev) && !isWet(w.kind) ? clamp(1 - (f.game.sky.now() - w.start) / 240000) : 0;
      this.want = {
        rain: w && isWet(w.kind) ? w.k * (w.kind === 'thunder' ? 1 : 0.75) : 0,
        storm: w?.kind === 'thunder' ? w.k : 0,
        fog: w?.kind === 'fog' ? w.k : 0,
        wind: w?.kind === 'wind' ? w.k : 0,
        snow: w?.kind === 'snow' ? w.k : 0,
        sand: w?.kind === 'sand' ? w.k : 0,
        cover: w ? w.cover : 0,
        wet: w ? Math.max(isWet(w.kind) ? w.k : 0, old) : 0,
        bow: bowOn ? w.bow * (1 - f.game.sky.darkness()) : 0,
      };
      this.spot = w?.bowSpot && !f.game.sky.isNight() ? rainbowSpot(f.map, w.region, w.slot) : null;
      if (this.spot && bowTaken(f.game.me, w.region, w.slot)) this.spot = null;
      if (bowOn && w.bow > 0.3 && this.told !== `${w.region}:${w.slot}`) {
        this.told = `${w.region}:${w.slot}`;
        this.tellBow();
      }
    }
    this.mapId = f.mapId;
    const k = fresh ? 1 : Math.min(1, ms / 900);
    for (const n of LEVELS) { const v = this.lv[n] + (this.want[n] - this.lv[n]) * k; this.lv[n] = Math.abs(v) < 0.004 ? 0 : v; }
    this.inHouse = this.indoors();
    const show = this.inHouse || this.staged() || white17(f.map, (k) => f.hasFlag(k)) ? 0 : 1; // 第159回: 白い 空の 間は 雨も 雲も 見せない
    this.show = fresh ? show : this.show + (show - this.show) * Math.min(1, ms / 260);
    if (this.show < 0.01) this.show = 0;
    this.watch(dt);
    this.thunder(ms);
    return this.lv;
  }

  // 重い きかい: つぶを へらす（天気の ある 間に 2秒 つづけて おそい 時。ふやさない）
  watch(dt) {
    const slow = this.field.heroes?.slow || 0;
    if (slow > this.q) this.q = Math.min(2, slow);
    if (!this.busy() || dt > 300) return;
    this.slowT = clamp(this.slowT + (dt > 25 ? dt : -dt * 1.5), 0, 4000);
    if (this.slowT > 2000 && this.q < 2) { this.q++; this.slowT = 0; }
  }
  get quality() { return QUALITY[this.q]; }
  busy() { const l = this.lv; return this.show > 0 && (l.rain > 0 || l.fog > 0 || l.wind > 0 || l.cover > 0.02 || l.bow > 0 || !!this.field.map?.half); } // half … 湯けむりの 谷の 湯気と 雪

  // 虹が 出た: ふもとの 方向を ことばで（地図の しるしは ふやさない）
  tellBow() {
    const f = this.field, g = f.game;
    if (g.state !== 'field' || this.inHouse || this.staged() || !this.spot) return;
    const dx = this.spot.x + 0.5 - f.me.x, dy = this.spot.y + 0.5 - f.me.y;
    const dir = Math.hypot(dx, dy) < 9 ? 'すぐ近く' : `${['東', '南東', '南', '南西', '西', '北西', '北', '北東'][(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]}のほう`;
    this.say?.(`虹が出た！\nふもとは、${dir}だ`);
  }

  // 遠くの 光と 音（光は 空の 上の ほうだけ・7〜15秒に 1回・弱く）
  thunder(ms) {
    this.flash = Math.max(0, this.flash - ms / 520);
    if (this.lv.storm < 0.4) return;
    this.boltIn -= ms;
    if (this.boltIn > 0 || this.t - this.lastBolt < 1000) return;
    this.lastBolt = this.t;
    this.boltIn = rnd(7000, 15000);
    this.boltX = rnd(0.15, 0.85);
    if (this.show > 0.5) this.flash = 1;
    const a = this.field.game.audio;
    if (this.field.game.state === 'field') a?.farThunder?.(this.inHouse ? 0.5 : 1, rnd(1.1, 2.4));
  }

  // 音の ための 天気（audio-scene.js）と 今までの 絵（render/weather.js）の しゅるい
  kind() {
    const w = this.w;
    if (!w || (this.show < 0.5 && !this.inHouse)) return null;
    if (this.want.rain > 0.15) return 'rain';
    if (this.want.wind > 0.3) return 'wind';
    return null;
  }
  // 雪・砂ぼこりの 量（0〜1）
  flake() {
    const l = this.lv;
    // くもりの 雪国は、ちらちら ふる
    const light = this.w?.climate === 'cold' && this.w.kind === 'cloud' ? 0.35 * this.w.k : this.w?.climate === 'sand' && this.w.kind === 'wind' ? this.w.k : 0;
    return l.sand > 0.02 ? ['sand', l.sand * this.show] : ['snow', Math.max(l.snow, light) * this.show];
  }

  // 2.5D の きり（render/field3d.js。base … いつもの きり { near, far, color }）
  fog3d(base, Color) {
    const a = this.lv.fog * this.show, r = this.lv.rain * this.show;
    if (a < 0.02 && r < 0.02) return base;
    const n = this.night();
    if (!this.f3) this.f3 = { near: 0, far: 0, color: new Color() };
    const h = mix3(HAZE_DAY, HAZE_NIGHT, n * 0.4);
    if (!this.fc) this.fc = new Color();
    this.fc.setRGB(h[0] / 255 * 0.86, h[1] / 255 * 0.86, h[2] / 255 * 0.86);
    this.f3.near = base.near + (1.5 - base.near) * a - 2 * r;
    this.f3.far = base.far + (15 - base.far) * a - Math.min(10, base.far * 0.2) * r;
    this.f3.color.copy(base.color).lerp(this.fc, Math.max(a, r * 0.35));
    return this.f3;
  }
  // 水たまりの 色（空の 色）
  waterColor() {
    const n = this.night(), c = this.lv.cover;
    return mix3(mix3([140, 200, 250], [178, 194, 212], Math.min(1, c * 1.7)), [112, 130, 192], n);
  }

  // ───────────── 地面（人の 下。2D）─────────────
  ground2D(ctx, camX, camY, x0, y0, x1, y1) {
    const l = this.lv, s = this.show;
    if (!s) return;
    const m = this.field.map, A = art();
    if (l.wet > 0.02) {
      // ぬれた 道（石だたみ・土）: 少し 暗く、ところどころに うすい つや
      const wet = l.wet * s, edge = [];
      ctx.fillStyle = `rgba(22,28,48,${(0.17 * wet).toFixed(3)})`;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (pavedAt(m, x, y)) { ctx.fillRect(x * TS - camX, y * TS - camY, TS, TS); if (hash2(x, y, 57) < 0.42) edge.push(x, y); }
      ctx.fillStyle = `rgba(226,238,255,${(0.17 * wet).toFixed(3)})`;
      for (let i = 0; i < edge.length; i += 2) { const h = hash2(edge[i], edge[i + 1], 58); ctx.fillRect(edge[i] * TS + 2 + h * 5 - camX, edge[i + 1] * TS + 2 + h * 11 - camY, 5 + h * 4, 0.7); }
      this.puddleArt();
      ctx.globalAlpha = wet;
      const im = ctx.imageSmoothingEnabled;
      ctx.imageSmoothingEnabled = true;
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (!puddleAt(m, x, y)) continue;
        const q = puddleShape(x, y, m), w = 25 * q.s, h = 12.5 * q.s;
        ctx.drawImage(this.pud[q.n], (x + 0.5 + q.dx) * TS - w / 2 - camX, (y + 0.5 + q.dy) * TS - h / 2 - camY, w, h);
      }
      ctx.imageSmoothingEnabled = im;
      ctx.globalAlpha = 1;
    }
    if (l.bow > 0.01) this.drawBow(ctx, (x, y) => ({ x: x * TS - camX, y: y * TS - camY, k: TS }), 0.3);
    if (l.rain > 0.05) this.ripples(ctx, (x, y) => ({ x: x * TS - camX, y: y * TS - camY, k: TS }), 1);
  }

  // 水たまりの 絵（空の 色が かわった 時だけ 作りなおす）。かわったら true
  puddleArt() {
    const rgb = this.waterColor().map((v) => (v >> 3) << 3), key = rgb.join(',');
    if (this.pudKey === key) return false;
    this.pudKey = key;
    this.pud = Array.from({ length: PUDDLE_KINDS }, (_, n) => puddleCanvas(n, rgb, this.night()));
    return true;
  }

  // 雨の 波紋（人の いない ところ）。make だけ 使う … 2.5D は render/sky-3d.js が 地面に かく
  stepRings(sec) {
    const f = this.field, m = f.map, n = Math.round((this.field.r3d ? 34 : 24) * this.lv.rain * this.quality);
    for (const r of this.rings) r.t += sec * 2.2;
    this.rings = this.rings.filter((r) => r.t < 1);
    for (let i = this.rings.length; i < n && Math.random() < 0.4; i++) {
      let x = f.me.x + rnd(-9, 9), y = f.me.y + rnd(-8, 7);
      // 半分は 水たまりの 中に
      if (i % 2) for (let k = 0; k < 14; k++) { const a = Math.floor(f.me.x + rnd(-9, 9)), b = Math.floor(f.me.y + rnd(-8, 7)); if (a >= 0 && b >= 0 && a < m.w && b < m.h && puddleAt(m, a, b)) { const q = puddleShape(a, b, m); x = a + 0.5 + q.dx + rnd(-0.22, 0.22) * q.s; y = b + 0.5 + q.dy + rnd(-0.12, 0.12) * q.s; break; } }
      const tx = Math.floor(x), ty = Math.floor(y);
      if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) continue;
      const id = m.tiles[ty * m.w + tx], wet = WET_TILES.has(id);
      if (!wet && !PUDDLE_TILES.has(id) && !(GRASS_TILES.has(id) && Math.random() < 0.3) && Math.random() < 0.7) continue;
      this.rings.push({ x, y, t: 0, r: wet ? 0.36 : puddleAt(m, tx, ty) ? 0.2 : 0.17 });
    }
  }
  ripples(ctx, P, w) {
    this.stepRings(1 / 60);
    ctx.lineWidth = w * 0.8;
    for (const r of this.rings) {
      const p = P(r.x, r.y), R = r.r * p.k * (0.25 + r.t * 0.75);
      ctx.strokeStyle = `rgba(226,240,255,${(0.75 * (1 - r.t) * this.show).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, R, R * 0.55, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // 虹: 片方の はしを ふもとの 光へ（画面の 外なら その 方向の はしへ）
  drawBow(ctx, P, alpha) {
    const f = this.field, vw = f.vw, vh = f.vh, s = this.spot || this.lastSpot;
    if (this.spot) this.lastSpot = this.spot;
    // 遠い 時は 画面の 上の ほうに 大きな 橋（ふもとの ある 側へ かたむける）、近い 時は はしが 光の 所へ おりる
    const W = Math.min(vw * 1.16, vh * 1.7), H = Math.min(W * (BOW_H / BOW_W), vh * 0.4), band = W * 0.05;
    const dx = s ? s.x + 0.5 - f.me.x : 0, far = !s || Math.hypot(dx, s.y - f.me.y) > 20;
    const side = dx <= 0 ? 1 : -1; // 1 … ひだりの はしが ふもと
    let fx = side > 0 ? vw * 0.02 : vw * 0.98, fy = H + vh * 0.015; // 空の 高い 所に
    if (!far) { const p = P(s.x + 0.5, s.y + 0.6); fx = p.x; fy = p.y; }
    ctx.globalAlpha = alpha * this.lv.bow * this.show;
    const im = ctx.imageSmoothingEnabled;
    // 画面の 大きさに 1回だけ のばして おく（毎コマ のばすと 重い）
    const res = f.res || 2, cw = Math.round(W * res), ch = Math.round(H * res);
    if (!this.bowC || this.bowC.width !== cw || this.bowC.height !== ch) {
      this.bowC = makeCanvas(cw, ch);
      const x = ctxOf(this.bowC);
      x.imageSmoothingEnabled = true;
      x.drawImage(art().bowFar, 0, 0, cw, ch);
    }
    ctx.imageSmoothingEnabled = false;
    const at = (v) => Math.round(v * res) / res;
    ctx.drawImage(this.bowC, at(side > 0 ? fx - band : fx + band - W), at(fy - H), cw / res, ch / res);
    ctx.imageSmoothingEnabled = im;
    ctx.globalAlpha = 1;
  }

  // ふもとの 光（虹色の やわらかい 柱と きらきら。宝の地図の 光〈赤むらさき〉とは ちがう 色）
  drawSpot(ctx, P, flat) {
    const s = this.spot;
    if (!s || !this.show) return;
    const f = this.field;
    if (Math.abs(s.x - f.me.x) > 26 || Math.abs(s.y - f.me.y) > 26) return;
    const p = P(s.x + 0.5, s.y + 0.6), k = p.k, t = this.t / 1000;
    ctx.globalCompositeOperation = 'lighter';
    BOW_COLORS.forEach(([r, g, b], i) => {
      const w = k * 0.16, x = p.x + (i - 3) * w, h = k * (2.6 + 0.35 * Math.sin(t * 1.6 + i));
      const gr = ctx.createLinearGradient(0, p.y, 0, p.y - h);
      gr.addColorStop(0, `rgba(${r},${g},${b},${(flat ? 0.5 : 0.85) * this.show})`);
      gr.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = gr;
      ctx.fillRect(x - w / 2, p.y - h, w + 0.5, h);
    });
    ctx.globalAlpha = (flat ? 0.5 : 0.75) * this.show;
    ctx.drawImage(softArt(), p.x - k * 0.9, p.y - k * 0.45, k * 1.8, k * 0.9);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#ffffff';
    for (let i = 0; i < 6; i++) {
      const u = (t * 0.45 + i / 6) % 1, a = Math.sin(u * Math.PI), x = p.x + Math.sin(i * 2.4 + t) * k * 0.6, y = p.y - u * k * 2.2, r = Math.max(0.6, k * 0.07 * a);
      ctx.fillRect(x - r / 2, y - r * 1.5, r, r * 3);
      ctx.fillRect(x - r * 1.5, y - r / 2, r * 3, r);
    }
  }

  // ───────────── 空（人の 上）─────────────
  // P … せかいの マス → がめん（2D・2.5D）/ camX, camY … つぶを 地面と いっしょに 動かす / na … 夜の くらさ（0〜0.5）
  air(ctx, P, dt, camX, camY, na, flat) {
    const f = this.field, vw = f.vw, vh = f.vh, l = this.lv, s = this.show, sec = Math.min(0.05, dt / 1000);
    let dcx = 0, dcy = 0;
    if (this.cam) { dcx = camX - this.cam.x; dcy = camY - this.cam.y; if (Math.abs(dcx) > 80 || Math.abs(dcy) > 80) dcx = dcy = 0; }
    this.cam = { x: camX, y: camY };
    if (!s) return;
    const A = art(), night = clamp(na * 2), im = ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled = true;
    // ふんわりした 物（空の 色・雲の かげ・霧・遠くの 光）は 小さい 紙に まとめて かいて、1回だけ のばして はる（軽く する）
    // 空の 色だけの 時（雨・弱い きかい）は のばさずに ぬる（ぬる だけの ほうが 軽い）
    const shade = this.q < 1 ? clamp(l.cover - l.rain * 0.8 - l.fog * 0.6) * s * (1 - night) : 0;
    const soft = shade > 0.25 || l.fog > 0.02 || this.flash > 0.01, L = soft ? this.softLayer(vw, vh) : ctx;
    // くもり・雨の 空の 色（夜は もう くらいので ほとんど かけない）
    const dim = l.cover * s * (1 - night * 0.85);
    if (dim > 0.03) {
      L.fillStyle = `rgba(44,60,98,${((0.25 + 0.04 * l.rain) * dim).toFixed(3)})`;
      L.fillRect(0, 0, vw, vh);
    }
    // 雲の かげ（ゆっくり 流れる）
    if (shade > 0.25) {
      L.globalAlpha = 0.62 * (shade - 0.25);
      const S = Math.max(vw, vh);
      for (let i = 0; i < 3; i++) {
        const W = S * (0.75 + i * 0.14), sp = 5 + i * 2;
        const x = ((((i * 0.41 * S * 1.9 + (this.t / 1000) * sp - camX * 0.98) % (S * 1.9)) + S * 1.9) % (S * 1.9)) - W * 0.6;
        const y = ((((i * 0.37 * S * 1.6 - camY * 0.98) % (S * 1.6)) + S * 1.6) % (S * 1.6)) - W * 0.4;
        L.drawImage(A.shade, x, y, W, W * 0.55);
      }
      L.globalAlpha = 1;
    }
    if (l.fog > 0.02) this.fogAir(L, l.fog * s, night, sec, dcx, dcy, flat);
    if (this.flash > 0.01) {
      // 遠くの いなびかり: 空の 上の ほうだけ（下 6わりには かからない）
      const a = Math.sin(Math.min(1, (1 - this.flash) * 5) * Math.PI / 2) * this.flash * 0.34 * s;
      const h = vh * 0.38, x = vw * this.boltX;
      L.globalAlpha = a;
      L.drawImage(A.soft, x - vw * 0.55, -h, vw * 1.1, h * 2);
      L.globalAlpha = 1;
    }
    ctx.imageSmoothingEnabled = false;
    if (soft) ctx.drawImage(this.layer, 0, 0, this.layer.width * SOFT, this.layer.height * SOFT);
    if (!flat && l.bow > 0.01) this.drawBow(ctx, P, 0.35);
    ctx.imageSmoothingEnabled = true;
    if (l.snow > 0.02) this.snowAir(ctx, l.snow * s, sec, dcx, dcy, night);
    if (l.sand > 0.02) this.dustAir(ctx, l.sand * s, sec, dcx, dcy, night);
    if (l.wind > 0.02) this.windAir(ctx, P, l.wind * s, sec, dcx, dcy, night);
    if (l.rain > 0.02) this.rainAir(ctx, l.rain * s, sec, dcx, dcy, night);
    ctx.imageSmoothingEnabled = im;
  }

  softLayer(vw, vh) {
    const w = Math.ceil(vw / SOFT) + 1, h = Math.ceil(vh / SOFT) + 1;
    if (!this.layer || this.layer.width !== w || this.layer.height !== h) { this.layer = makeCanvas(w, h); this.layerX = ctxOf(this.layer); }
    const x = this.layerX;
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.clearRect(0, 0, w, h);
    x.setTransform(1 / SOFT, 0, 0, 1 / SOFT, 0, 0);
    x.imageSmoothingEnabled = true;
    return x;
  }

  // 雨の 線: 1まいの 紙（くり返せる 模様）に かいて おき、ずらして はる だけ（1本ずつ かくより ずっと 軽い）。手前と 奥の 2まい
  rainAir(ctx, a, sec, dcx, dcy, night) {
    const f = this.field, vw = f.vw, vh = f.vh, res = f.res || 2, S = RAIN_TILE, storm = this.lv.storm > 0.5, slant = storm ? -0.28 : -0.16;
    const key = `${res}|${this.q}|${storm}|${night > 0.5}`;
    if (this.rainKey !== key) {
      this.rainKey = key;
      const n = rainCount(S, S, this.quality), rnd1 = seeded(storm ? 7 : 3);
      this.rainC = [[0.62, 0.45, 0.42, 0.65], [1, 0.68, 0.58, 0.35]].map(([z, w, al, share]) => {
        const c = makeCanvas(S * res, S * res), x = ctxOf(c), len = 11 * z;
        x.scale(res, res);
        x.strokeStyle = `rgba(${night > 0.5 ? '170,192,238' : '226,238,255'},${al})`;
        x.lineWidth = w;
        x.beginPath();
        for (let i = 0; i < n * share; i++) {
          const px = rnd1() * S, py = rnd1() * S, l = len * (0.8 + rnd1() * 0.4);
          for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) if (px + ox > -9 && px + ox < S + 9 && py + oy > -2 && py + oy < S + 16) { x.moveTo(px + ox, py + oy); x.lineTo(px + ox - l * slant, py + oy - l); }
        }
        x.stroke();
        return { c, z, x: 0, y: 0 };
      });
    }
    ctx.imageSmoothingEnabled = false;
    ctx.globalAlpha = clamp(a * 1.3);
    const at = (v) => Math.round((((v % S) + S) % S) * res) / res - S;
    for (const l of this.rainC) {
      const v = 330 * l.z * sec;
      l.y = (l.y + v - dcy) % S; l.x = (l.x + v * slant - dcx) % S;
      for (let y = at(l.y); y < vh; y += S) for (let x = at(l.x); x < vw; x += S) ctx.drawImage(l.c, x, y, S, S);
    }
    ctx.globalAlpha = 1;
  }

  // 雪: 近くを ふわふわ ふる 大きめの つぶ（白い 雪原でも 見える ように うす青い かげを つける）
  snowAir(ctx, a, sec, dcx, dcy, night) {
    const f = this.field, vw = f.vw, vh = f.vh, n = Math.round(Math.min(46, (vw * vh) / 1100) * this.quality), t = this.t / 1000;
    if (!this.snows) this.snows = [];
    while (this.snows.length < n) this.snows.push({ x: rnd(0, vw), y: rnd(0, vh), r: rnd(0.9, 2), ph: rnd(0, 6.3) });
    const list = this.snows.slice(0, Math.round(n * a));
    for (const p of list) {
      p.x += (6 + Math.sin(t * 1.1 + p.ph) * 11) * sec - dcx * (0.8 + p.r * 0.2); p.y += (14 + p.r * 9) * sec - dcy * (0.8 + p.r * 0.2);
      if (p.y > vh + 4) { p.y = -4; p.x = rnd(0, vw); } else if (p.y < -5) p.y += vh + 8;
      if (p.x > vw + 4) p.x -= vw + 8; else if (p.x < -4) p.x += vw + 8;
    }
    const dots = (o, r) => { ctx.beginPath(); for (const p of list) { ctx.moveTo(p.x + o + p.r * r, p.y + o); ctx.arc(p.x + o, p.y + o, p.r * r, 0, 6.3); } ctx.fill(); };
    ctx.fillStyle = `rgba(96,128,186,${0.5 * (1 - night)})`; if (night < 0.9) dots(0.45, 1.1);
    ctx.fillStyle = 'rgba(255,255,255,0.95)'; dots(0, 1);
  }
  // 砂ぼこり: 地面を はう うすい 砂けむりと すじ
  dustAir(ctx, a, sec, dcx, dcy, night) {
    const f = this.field, vw = f.vw, vh = f.vh, n = Math.round(6 * this.quality), S = Math.max(vw, vh), t = this.t / 1000;
    if (!this.dust) { this.dustC = tint(softArt(), '#fff0c6'); this.dust = Array.from({ length: 6 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), v: rnd(26, 46), r: rnd(0.22, 0.4) })); this.streaks = Array.from({ length: 12 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), v: rnd(90, 150) })); }
    ctx.globalAlpha = a * 0.3 * (1 - night * 0.6);
    for (const p of this.dust.slice(0, n)) {
      const W = p.r * S;
      p.x = (((p.x + (p.v * sec - dcx) / (vw + W)) % 1) + 1) % 1; p.y = (((p.y - dcy / (vh + 20)) % 1) + 1) % 1;
      ctx.drawImage(this.dustC, p.x * (vw + W) - W, p.y * (vh + 20) - 10 + Math.sin(t + p.v) * 3, W, W * 0.24);
    }
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255,246,214,${(0.5 * a * (1 - night * 0.5)).toFixed(2)})`;
    ctx.lineWidth = 0.7;
    ctx.beginPath();
    for (const p of this.streaks) {
      p.x = (((p.x + (p.v * sec - dcx) / (vw + 40)) % 1) + 1) % 1; p.y = (((p.y - dcy / vh) % 1) + 1) % 1;
      const x = p.x * (vw + 40), y = p.y * vh + Math.sin(t * 2 + p.v) * 1.5;
      ctx.moveTo(x - 20, y); ctx.quadraticCurveTo(x - 10, y - 1.6, x, y);
    }
    ctx.stroke();
  }

  // 霧: まんなか（自分の まわり）は うすい。2.5D は 奥（上）を こく、手前は うすく
  fogAir(ctx, a, night, sec, dcx, dcy, flat) {
    const f = this.field, vw = f.vw, vh = f.vh, key = `${flat ? 2 : 3}|${Math.round(night * 8)}`;
    if (this.fogKey !== key) {
      this.fogKey = key;
      const c = this.fogC = makeCanvas(96, 96), x = ctxOf(c), rgb = mix3(HAZE_DAY, HAZE_NIGHT, night).join(',');
      const g = flat ? x.createRadialGradient(48, 48, 14, 48, 48, 66) : x.createLinearGradient(0, 0, 0, 96);
      for (const [p, v] of flat ? [[0, 0.06], [0.35, 0.2], [0.75, 0.62], [1, 0.8]] : [[0, 0.72], [0.22, 0.5], [0.45, 0.17], [0.7, 0.1], [1, 0.16]]) g.addColorStop(p, `rgba(${rgb},${v})`);
      x.fillStyle = g; x.fillRect(0, 0, 96, 96);
      this.fogSoft = tint(softArt(), `rgb(${rgb})`);
    }
    ctx.globalAlpha = a;
    ctx.drawImage(this.fogC, 0, 0, vw, vh);
    // ゆっくり 流れる かたまり（まんなかは よける）
    if (!this.puffs) this.puffs = Array.from({ length: 7 }, () => ({ x: rnd(0, 1), y: rnd(0, 1), r: rnd(0.35, 0.6), v: rnd(3, 7) }));
    const N = Math.round(7 * this.quality), S = Math.max(vw, vh);
    for (let i = 0; i < N; i++) {
      const p = this.puffs[i], W = p.r * S;
      p.x += (p.v * sec - dcx) / (vw + W); p.y -= dcy / (vh + W * 0.4);
      p.x = ((p.x % 1) + 1) % 1; p.y = ((p.y % 1) + 1) % 1;
      const x = p.x * (vw + W) - W / 2, y = p.y * (vh + W * 0.4) - W * 0.2;
      const near = clamp(Math.hypot((x - vw / 2) / vw, (y - vh / 2) / vh) * 2.2);
      ctx.globalAlpha = a * 0.34 * near;
      ctx.drawImage(this.fogSoft, x - W / 2, y - W * 0.2, W, W * 0.4);
    }
    ctx.globalAlpha = 1;
  }

  // 風の 強い日: なびく 草・流れる 葉・風の すじ
  windAir(ctx, P, a, sec, dcx, dcy, night) {
    const f = this.field, m = f.map, vw = f.vw, vh = f.vh, t = this.t / 1000, me = f.me;
    // 草: 見えて いる 草の マスの いくつかに、風で たおれる ほ先（波の ように 西から 東へ）
    if (this.q < 2) {
      const step = this.q ? 0.14 : 0.27, rx = 11, ry = 9;
      const x0 = Math.max(0, Math.floor(me.x - rx)), x1 = Math.min(m.w - 1, Math.ceil(me.x + rx)), y0 = Math.max(0, Math.floor(me.y - ry)), y1 = Math.min(m.h - 1, Math.ceil(me.y + ry));
      const g = [[], []];
      for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
        if (!GRASS_TILES.has(m.tiles[y * m.w + x])) continue;
        const h = hash2(x, y, 91);
        if (h > step || Math.hypot(x + 0.5 - me.x, y + 0.2 - me.y) < 1.1) continue;
        const wave = 0.5 + 0.5 * Math.sin(t * 3.1 - x * 0.55 + y * 0.18), p = P(x + 0.25 + h, y + 0.75);
        if (p.x < -8 || p.y < -8 || p.x > vw + 8 || p.y > vh + 8) continue;
        const K = p.k / 16, bend = (2 + wave * 5) * K, up = (6.5 - wave * 2.4) * K;
        for (const [o, i] of [[-1.4, 0], [1.4, 1]]) g[i].push(p.x + o * K, p.y, p.x + o * K + bend * 0.3, p.y - up * 0.7, p.x + o * K + bend, p.y - up);
      }
      ctx.lineWidth = 1;
      ctx.lineCap = 'round';
      g.forEach((q, i) => {
        ctx.strokeStyle = this.w?.climate === 'cold' ? `rgba(222,234,246,${0.7 * a})` : i ? `rgba(196,236,132,${(0.85 - night * 0.5) * a})` : `rgba(86,158,66,${(0.9 - night * 0.4) * a})`;
        ctx.beginPath();
        for (let j = 0; j < q.length; j += 6) { ctx.moveTo(q[j], q[j + 1]); ctx.quadraticCurveTo(q[j + 2], q[j + 3], q[j + 4], q[j + 5]); }
        ctx.stroke();
      });
    }
    // 葉
    const cold = this.w?.climate === 'cold', n = Math.round(LEAF_MAX * this.quality);
    while (this.leaves.length < n) this.leaves.push({ x: rnd(0, vw), y: rnd(0, vh), v: rnd(60, 125), ph: rnd(0, 6.3), s: rnd(1.6, 2.7), c: Math.floor(rnd(0, 4)) });
    if (this.leaves.length > n) this.leaves.length = n;
    const cols = cold ? ['#ffffff', '#e6f0ff', '#ffffff', '#d6e6fa'] : ['#7cc24a', '#a6d455', '#e0b044', '#5aa648'];
    ctx.globalAlpha = a * (1 - night * 0.4);
    for (const p of this.leaves) {
      const gust = 1 + 0.5 * Math.sin(t * 0.9 + 1.3);
      p.x += p.v * gust * sec - dcx; p.y += (Math.sin(t * 2.2 + p.ph) * 22 + 9) * sec - dcy;
      if (p.x > vw + 6) { p.x = -6; p.y = rnd(0, vh); } else if (p.x < -8) p.x += vw + 12;
      if (p.y > vh + 6) p.y -= vh + 12; else if (p.y < -6) p.y += vh + 12;
      const r = t * 5 + p.ph, w = p.s * (0.45 + 0.55 * Math.abs(Math.cos(r * 0.7)));
      ctx.fillStyle = cols[p.c];
      ctx.beginPath();
      ctx.ellipse(p.x, p.y, p.s, w * 0.55, r % 6.28, 0, Math.PI * 2);
      ctx.fill();
    }
    // 風の すじ（うすい 白。いちどに 2本まで）
    if (this.gusts.length < 2 && Math.random() < sec * 0.9) this.gusts.push({ x: rnd(-0.2, 0.5) * vw, y: rnd(0.08, 0.9) * vh, t: 0, w: rnd(0.35, 0.6) * vw, c: Math.random() < 0.5 });
    ctx.lineWidth = 0.9;
    for (const g of this.gusts) {
      g.t += sec / 1.3; g.x -= dcx; g.y -= dcy;
      const k = clamp(g.t), e = Math.sin(k * Math.PI);
      ctx.strokeStyle = `rgba(255,255,255,${(0.42 * e).toFixed(2)})`;
      const x = g.x + g.w * k * 1.3, L = g.w * (0.4 + 0.4 * e);
      ctx.beginPath();
      ctx.moveTo(x - L, g.y + 2);
      ctx.bezierCurveTo(x - L * 0.6, g.y - 5, x - L * 0.3, g.y + 5, x, g.y);
      if (g.c) ctx.bezierCurveTo(x + 9, g.y - 3, x + 8, g.y - 10, x + 2, g.y - 8);
      ctx.stroke();
    }
    this.gusts = this.gusts.filter((g) => g.t < 1);
    ctx.globalAlpha = 1;
  }
}
