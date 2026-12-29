// 第5部 第2章 第2幕「火の山」・第3幕「氷の山」の 目標の 文（第157回 物語の 係）※ ネタバレ注意
//   2つの 山は 好きな 順・とちゅうで 行ったり 来たり して よい。いま いる 山の 目標 → その 山が 終わって いたら もう 1つの 山の 目標 → 両方 終わったら 第4幕へ
//   （STORY_STEPS のような 1本の 線には 入れない: 片方の 印が もう片方を うめて しまう）
import { C16B, C16B_NEED, C16B_GO_OBJ, C16B_END_OBJ } from '../maps/c16b-flags.js';
import { C16C, C16C_GO_OBJ, C16C_END_OBJ } from '../maps/c16c-flags.js';
import { PART5_C16D_OPEN } from '../maps/c16d-flags.js';
import { C16D_OBJ_ALL, objective16d } from './c16d-objective.js';
import { PART5_C17A_OPEN } from '../maps/c17a-flags.js';
import { C17A_OBJ_ALL } from './c17a-objective.js';
import { PART5_C17B_OPEN } from '../maps/c17b-flags.js';
import { C17B_OBJ_ALL } from './c17b-objective.js';
import { PART5_C17C_OPEN } from '../maps/c17c-flags.js';
import { C17C_OBJ_ALL } from './c17c-objective.js';
import { PART5_C17D_OPEN } from '../maps/c17d-flags.js';
import { C17D_OBJ_ALL } from './c17d-objective.js';
import { PART6_C18A_OPEN } from '../maps/c18a-flags.js';
import { C18A_OBJ_ALL } from './c18a-objective.js';
import { PART6_C18B_OPEN } from '../maps/c18b-flags.js';
import { C18B_OBJ_ALL } from './c18b-objective.js';
import { PART6_C18C_OPEN } from '../maps/c18c-flags.js';
import { C18C_OBJ_ALL } from './c18c-objective.js';
import { PART6_C18D_OPEN } from '../maps/c18d-flags.js';
import { C18D_OBJ_ALL } from './c18d-objective.js';
import { PART6_C19A_OPEN } from '../maps/c19a-flags.js';
import { C19A_OBJ_ALL } from './c19a-objective.js';
import { C19B_OBJ_ALL } from './c19b-objective.js';
import { PART6_C19B_OPEN } from '../maps/c19b-flags.js';
import { C16B_MARK } from '../maps/c16b-names.js';
import { C16C_MARK } from '../maps/c16c-names.js';

export const C16B_OBJ = {
  go: C16B_GO_OBJ,
  start: '北の、赤い水晶の林へ行ってみよう',
  lamp: '入口の渡し台に、火種を置こう',
  sent: '渡し台で、とけない氷を受け取ろう',
  got: '溶岩の川の岸に、氷を置こう',
  ice: '石の道が消える前に、川を渡ろう',
  cross: '山の奥の広間へ行こう',
  act2: C16B_END_OBJ,
};
export const C16B_OBJ_ALL = Object.values(C16B_OBJ);
const ORDER_B = [[C16B.act2, 'act2'], [C16B.cross, 'cross'], [C16B.ice, 'ice'], [C16B_MARK.got, 'got'], [C16B_MARK.sent, 'sent'], [C16B.lamp, 'lamp'], [C16B.start, 'start']];
const own16b = (has) => C16B_OBJ[ORDER_B.find(([f]) => has(f))?.[1] || 'go'];
export const C16C_OBJ = {
  go: C16C_GO_OBJ,
  start: '雪の原っぱを、東へ進もう',
  wool: '入口の渡し台に、とけない氷を置こう',
  sent: '渡し台で、消えない火種を受け取ろう',
  got: '氷の戸のそばの灯りに、火をともそう',
  door: '灯りを順にともして、坂を下りよう',
  slope: '坂の下の洞窟を、進もう',
  cave: '洞窟の奥の広間へ行こう',
  act3: C16C_END_OBJ,
};
export const C16C_OBJ_ALL = Object.values(C16C_OBJ);
const ORDER_C = [[C16C.act3, 'act3'], [C16C.cave, 'cave'], [C16C.slope, 'slope'], [C16C.door, 'door'], [C16C_MARK.got, 'got'], [C16C_MARK.sent, 'sent'], [C16C.wool, 'wool'], [C16C.start, 'start']];
const own16c = (has) => C16C_OBJ[ORDER_C.find(([f]) => has(f))?.[1] || 'go'];

export const C16BC_GO = '赤い山か、青い山へ行ってみよう'; // 第1幕の あと（どちらからでも）
const next16 = (has, end) => (PART5_C16D_OPEN ? objective16d(has) : end); // 両方 終わった: 第4幕（第158回。閉じて いる 間は 前の 文の まま）
export const objective16b = (has) => (!has(C16B.act2) ? own16b(has) : has(C16C.act3) ? next16(has, C16B_OBJ.act2) : own16c(has));
export const objective16c = (has) => (!has(C16C.act3) ? own16c(has) : has(C16B.act2) ? next16(has, C16C_OBJ.act3) : own16b(has));
// しるしだけから（読みこんだ 時・つなぎ直した 時）: 始めた 方。両方 とちゅうなら 火の 山
export const objective16 = (has) => (has(C16B.start) ? objective16b(has) : has(C16C.start) ? objective16c(has) : C16BC_GO);
// 家族が 分かれて いる 時: リーダーの いる 山の 目標を 出す（となりの 山で 家族が 進めても、読んで いる 目標が 入れかわらない）
export const objectiveAt = (map, other) => (map?.startsWith('c16b_') ? objective16b : map?.startsWith('c16c_') ? objective16c : other);
// 見て いる 人の 目標（画面で）: 家族が 2つの 山に 分かれて いる 時は、その 人の いる 山の 今の 目標（リーダーの 文を そのまま 出すと、小さい 子が 引き返して しまう）。has … 進めて いる 冒険の しるし
export const objectiveSeen = (text, map, has) => (/^c16[bc]_/.test(map || '') && CH16BC_TEXTS.includes(text) ? objectiveAt(map)(has) : text);
// 第1幕の あと「赤い山か、青い山へ」: 谷の しるしは 家族で 同じ 山を 1つだけ さす（前は 自分に 近い 方が 出て、相談の 前に 別れて しまった）
//   lead … リーダー（1人の 時は 自分）の { map, x }。もう 山に いれば その 山・谷の 東の 方に いれば 青い 山・ほかは 赤い 山
export const oneWay16 = (marks, text, map, lead) => {
  if (text !== C16BC_GO || map !== 'c16a_valley') return marks;
  const main = marks.filter((m) => m.kind === 'main'); if (main.length < 2) return marks;
  const east = lead?.map?.startsWith('c16c_') || (lead?.map === map && lead.x >= 52), keep = main.reduce((a, m) => ((m.x > a.x) === east ? m : a));
  return marks.filter((m) => m.kind !== 'main' || m === keep);
};
export const CH16BC_TEXTS = [...new Set([C16BC_GO, ...C16B_OBJ_ALL, ...C16C_OBJ_ALL, ...(PART5_C16D_OPEN ? C16D_OBJ_ALL : []), ...(PART5_C17A_OPEN ? C17A_OBJ_ALL : []), ...(PART5_C17B_OPEN ? C17B_OBJ_ALL : []), ...(PART5_C17C_OPEN ? C17C_OBJ_ALL : []), ...(PART5_C17D_OPEN ? C17D_OBJ_ALL : []), ...(PART6_C18A_OPEN ? C18A_OBJ_ALL : []), ...(PART6_C18B_OPEN ? C18B_OBJ_ALL : []), ...(PART6_C18C_OPEN ? C18C_OBJ_ALL : []), ...(PART6_C18D_OPEN ? C18D_OBJ_ALL : []), ...(PART6_C19A_OPEN ? C19A_OBJ_ALL : []), ...(PART6_C19B_OPEN ? C19B_OBJ_ALL : [])])];
// 場面の とちゅうで 切れて、しるしだけ 進んだ 人の 古い 目標（第2〜4幕）。2つの 山は 行ったり 来たり するので、どちらの 山の 今の 文でも よい
export const c16StaleObjective = (c) => {
  if (!c?.flags?.[C16B_NEED] || !CH16BC_TEXTS.includes(c.objective)) return false;
  const has = (f) => !!c.flags[f];
  return ![objective16, objective16b, objective16c].some((o) => o(has) === c.objective);
};
export const CH16BC_PROGRESS = CH16BC_TEXTS.map((t) => [(c) => !!c.flags?.[C16B_NEED] && objective16((f) => !!c.flags[f]) === t, t]);
