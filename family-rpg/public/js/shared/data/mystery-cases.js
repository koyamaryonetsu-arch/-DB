// 謎解きの扉・名探偵 … 事件5つの 表と 推理の 決まり（文は mystery-case1〜5.js）
import { CASE1 } from './mystery-case1.js';
import { CASE2 } from './mystery-case2.js';
import { CASE3 } from './mystery-case3.js';
import { CASE4 } from './mystery-case4.js';
import { CASE5 } from './mystery-case5.js';

export const CASES = { 1: CASE1, 2: CASE2, 3: CASE3, 4: CASE4, 5: CASE5 };

// 手帳の はじめに ある「推理の決まり」。この 4つを 守って 文と くじを 作って いる
export const CASE_RULES = [
  '犯人は1人だけ。事件の時こくに、必ず現場にいた。',
  '犯人でない人も、自分の秘密はかくす。だが、ほかの人を見た話や聞いた話に、うそはない。',
  '本人の言葉だけでは、疑いは晴れない。物の記録か、ほかの人の話で確かめる事。',
  '手がかりは、1人では足りない。チャットで伝え合い、つなげて考えよう。',
];
// 1人の 練習の 時の 4つ目
export const CASE_RULE_SOLO = '手がかりは、1つでは足りない。いくつもつなげて考えよう。';

// ★ごとの くじの 形: 本当の事だけ 言う人の ほかに … hide 秘密を かくして いる 人 ／ lone 証人の いない 人（体の 事などで 晴れる）
export const CASE_SHAPE = {
  1: { hide: 1, lone: 0 },
  2: { hide: 1, lone: 1 },
  3: { hide: 1, lone: 1 },
  4: { hide: 2, lone: 1 },
  5: { hide: 2, lone: 1 },
};
