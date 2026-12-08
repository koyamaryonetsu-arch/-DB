// 第92回 第3便: 前ぶれの 間は、えらぶ 人を 待つ（第3部の ボス。battle.js の tick から よぶ）
//
// ・ボスの 側は「今、こたえが いる 前ぶれが 出て いる」と いう しるし b.tell を 立てる だけ（null … ない。文字 … なんの 前ぶれか）
//   （第3部 第1章 … battle-c9a.js の c9Tell を c9aAfter で 毎回 入れる。ほかの 幕の ボスも 同じ ように 行動の あとで 入れる）
// ・b.tell が ある 間、人が 動かす 味方（controller が あって オートで ない）の コマンドの まどが 開いて いる
//   （番が 来て、まだ えらんで いない）と、戦いの 時間は 進まない（ウェイトと 同じ。敵・味方の ゲージ・どく）
// ・オートの 味方・自動の 仲間・魔物の 仲間は 待たない（humans() に 入らない）
// ・待って いる 間が かわると { t: 'hold', on } を 出す（画面の「選ぶまで、待っているよ」）
//
// 第118回 R2（M5。家族の 答え）: 前ぶれ待ちは ウェイトに まとめた。docs/plan-r118-trim.md
// ・ウェイトは はじめから ON（battle.js の waitOn）。ウェイト ON の 戦いは ウェイトで 止まる ので、ここは 何も しない（しるしも 出さない）
// ・ウェイト OFF の 人（設定で 自分で OFF に した 人）の 戦いでも、b.tell が ある 間は ウェイトと 同じに 止まる
//   （しくみの ある ボスは「選ぶ 間 待つ」で 強さを 合わせて ある。前の 1つの まどに つき 20びょう までの かぎりは なくした ＝ ウェイトと 同じ）
// ・b.tell が ない 戦いは 何も かわらない

// 第118回 R4（家族の 答え「家族では 止めない」）: 家族の 戦い（人が 動かす 家族の キャラが 2人 以上。battle.js の familyFight）は
//   ウェイトで 止めない ので、前ぶれ待ちは R2 より 前の 形に もどした（席を はなれた 人が いても 止まった ままに ならない）:
// ・1つの まどに つき 待つのは TELL_HOLD_MAX まで。こえたら 時は 流れる
// ・敵の ゲージだけ 止める。tellAll の ボス（前ぶれの しるしを 出す ボスは みな そう）は 味方の ゲージも 止める（battle.js の tick）
// ・1人の 戦いは R2 の まま（上の とおり。かぎりは ない）
export const TELL_HOLD_MAX = 20000;

// この ティックで 戦いを 止めるか（dtReal … 本当の ミリびょう。skip … ウェイトで もう 止まって いる。fam … 家族の 戦い）
export function tellHold(b, dtReal, skip = false, fam = false) {
  let on = false;
  if (fam) {
    if (b.tell || b.holding) {
      for (const h of b.humans()) {
        if (!b.tell || skip || !h.alive || !h.ready) {
          if (h.tellMs) h.tellMs = 0;
          continue;
        }
        h.tellMs = (h.tellMs || 0) + dtReal;
        if (h.tellMs <= TELL_HOLD_MAX) on = true;
      }
    }
  } else {
    // 1人の 戦い（R2）。家族の 戦いの 時の かぞえは すてる（また 家族に なったら 0から）
    for (const h of b.humans()) if (h.tellMs) h.tellMs = 0;
    if (b.tell && !skip && !b.wait) on = b.humans().some((h) => h.alive && h.ready);
  }
  // all … 味方の ゲージも 止まるか（画面の ゲージの うごき。client/battle.js）
  const all = on && (!fam || !!b.tellAll);
  if (on !== !!b.holding || (on && all !== !!b.holdAll)) {
    b.holding = on;
    b.holdAll = all;
    b.emit({ t: 'hold', on, all });
  }
  return on;
}
