// 画面全体の 光の 見張り（第137回 E2）
//
// 目に やさしく: 画面の 広い ところが ピカッと 光るのは、前の 光から 十分 あけて 1秒に 2回まで（3回を こえると 光に 弱い 人が つらい）。
// 技・敵・合体技・カットイン・ダメージの 赤い 光は、ぜんぶ ここに「光って いい？」と きく（render/battlefx.js の flashAt・flashNow）。
// 早すぎる 光は まとめて、うすく やわらかい 光（SOFT_A）に する。時計は 本当の 時間（戦いの 速さを かけない）なので、
// 「とても速い」でも、2つの 技が 続いても、家族の だれの 画面でも おなじように 守る。

// 光と 光の あいだ（本当の ミリびょう）。1秒に 2回まで
export const FLASH_GAP = 640;
// これより 近い 光は「おなじ 1回」（全面の 光と、大きな 敵が 白く なるのが いっしょに 起きる とき など）
export const FLASH_JOIN = 40;
// やわらかい 光の いちばん こい ところ（ピカッと 感じない こさ）
export const SOFT_A = 0.07;
const SOFT_IN = 90, SOFT_OUT = 260;

export class FlashGuard {
  constructor() {
    this.now = 0;
    this.last = -1e9;
    this.soft = null;
  }

  // dt … 本当の ミリびょう
  tick(dt) {
    this.now += dt;
    const s = this.soft;
    if (s && (s.age += dt) > SOFT_IN + s.hold + SOFT_OUT) this.soft = null;
  }

  // 前の 光から 十分 あいて いるか
  free(at = this.now) { return at - this.last >= FLASH_GAP || at - this.last < FLASH_JOIN; }

  // 光って いい？（いい なら おぼえる）。だめ なら やわらかい 光に する
  ask(color = '#ffffff', ms = 120) {
    if (this.take()) return true;
    this.soften(color, ms);
    return false;
  }

  // だまって きく（だめでも やわらかい 光は 出さない。大きな 敵が 白く なる とき）
  take() {
    if (!this.free()) return false;
    if (this.now - this.last >= FLASH_GAP) this.last = this.now;
    return true;
  }

  // やわらかい 光（続けて きたら 1つに まとめて のばす。もう一度 明るく しない）
  soften(color, ms = 120) {
    const hold = Math.min(200, ms);
    const s = this.soft;
    if (s) {
      if (s.age > SOFT_IN && s.age <= SOFT_IN + s.hold) s.hold = Math.min(600, s.age - SOFT_IN + hold);
      return;
    }
    this.soft = { color, age: 0, hold };
  }

  get softA() {
    const s = this.soft;
    if (!s) return 0;
    if (s.age < SOFT_IN) return SOFT_A * (s.age / SOFT_IN);
    return SOFT_A * Math.min(1, 1 - (s.age - SOFT_IN - s.hold) / SOFT_OUT);
  }
}

// 雷の 空 など、背景の つぶが 自分で ピカッと 光る とき: want … いま 光りたい か。へんじ: 光って いい か
// （光りはじめに 見張りへ きく。だめなら その 1回は 光らない）
export function skyLit(p, fx, want) {
  if (want && !p.litWant) p.lit = fx?.guard ? fx.guard.take() : true;
  p.litWant = want;
  return want && !!p.lit;
}

// 画面の 色の うつりかわり: now（いまの [r, g, b, a]。なければ null）を to（つぎの 色。なければ とうめい）へ。dt … 本当の ミリびょう
const TINT_IN = 100, TINT_OUT = 300;
export function tintStep(now, to, dt) {
  if (!to) {
    if (!now) return null;
    const a = now[3] - (dt / TINT_OUT) * Math.max(0.3, now[4] ?? now[3]);
    return a > 0.004 ? [now[0], now[1], now[2], a, now[4] ?? now[3]] : null;
  }
  if (!now) now = [to[0], to[1], to[2], 0];
  const k = Math.min(1, dt / TINT_IN * 1.6);
  return [0, 1, 2, 3].map((i) => now[i] + (to[i] - now[i]) * k).concat(to[3]);
}

// ── 敵が 当たって 白く なる（battle.js の draw）──
// 小さい 敵は 今までどおり チカチカ。画面の 広い ところを しめる 敵（大きな ボス・ならんだ 群れ）は、
// 1回の 当たりで 1回だけ ふわっと 白く なり、続けて 当たっても 見張りの 間を あける（早い 分は うすく）
export const BLINK_AREA = 0.1; // 画面の この わりあいより 大きければ「大きな 敵」
const PULSE_MS = 190;

// c … 敵（c.flash … 当たった あとの のこり時間）、calm … 大きな 敵か。へんじ: 白い 絵を かさねる こさ（0〜1）
export function hitWhite(guard, c, calm) {
  if (!(c.flash > 0)) { c.flash0 = 0; return 0; }
  if (!calm) return Math.floor(c.flash / 60) % 2 === 0 ? 1 : 0;
  if (c.flash > (c.flash0 || 0)) {
    // あたらしい 当たり。前の ひかりが のこって いる 間は かさねない
    const full = guard.take();
    if (full || !(guard.now - (c.pulseAt ?? -1e9) < PULSE_MS)) { c.pulseAt = guard.now; c.pulseA = full ? 0.85 : 0.14; }
  }
  c.flash0 = c.flash;
  return Math.max(0, c.pulseA * (1 - (guard.now - c.pulseAt) / PULSE_MS));
}
