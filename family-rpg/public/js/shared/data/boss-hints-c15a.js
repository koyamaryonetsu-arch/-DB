// 第5部 第1章 第1幕「大きな足跡」の 負けた 時の ヒントの 文（3だん・40字 くらいまで・言う 人は ノクト）
//   もう一度 いどむ 行き先（retry）は 足して いない
import { mergeBossHints } from './boss-hints.js';
import { C15A_BATTLE } from '../maps/c15a-flags.js';

export const C15A_HINT_WHO = 'ノクト';
export const C15A_BOSS_HINTS = {
  [C15A_BATTLE.twin]: [
    'あの兄弟、はさみを振り上げると、前が見えなくなるな。',
    'はさみを振り上げたら、2ひきに攻撃を当てろ。ぶつかって、目を回すぞ。',
    '名前を呼ばれた人は、間に合わない時だけ、身を守れ。ほかの人は攻撃だ。',
  ],
  [C15A_BATTLE.hermit]: [
    '貝が変わると、効く攻撃も変わる。よく見て戦え。',
    '石の貝には呪文、鏡の貝には武器だ。逆だと、跳ね返されるぞ。',
    '貝をぬいだら攻めどきだ。攻撃したら、すぐ身を守れ。貝が落ちてくるぞ。',
  ],
};
mergeBossHints(C15A_BOSS_HINTS, { who: Object.fromEntries(Object.keys(C15A_BOSS_HINTS).map((id) => [id, C15A_HINT_WHO])) });
