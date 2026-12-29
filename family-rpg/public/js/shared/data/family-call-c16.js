// 第5部 第2・3章: まだ 来ていない 家族を 呼べる 見せ場の 表（しくみは world/family-call.js）※ ネタバレ注意
//   小さな 場面（くしゃみ・道の ひとこと）・家族が 分かれて まわる 所（呼び名を さがす 旅）は 入れない
import { withCall } from '../world/family-call.js';
import { C16B } from '../maps/c16b-flags.js';
import { C16C } from '../maps/c16c-flags.js';
import { C17A_MAP } from '../maps/c17a-flags.js';
import { C17B_MARK } from '../maps/c17b-names.js';
import { C17B_RUN } from './story-c17b.js';
import { C17D } from '../maps/c17d-flags.js';
import { C18A } from '../maps/c18a-flags.js';
import { C18A_MARK } from '../maps/c18a-names.js';
import { WP, TP } from '../maps/c18a-spots.js';
import { CALLS18B } from './c18b-sees.js';
import { CALLS18C } from './c18c-sees.js';
import { CALLS18D } from './c18d-sees.js';
import { CALLS19A } from './c19a-sees.js';
import { CALLS19B } from './c19b-sees.js';

// 2つの 山は 分かれて 進めて よい: となりの 山を まだ 進めて いる 人は 待たない
const inIce = (x) => (m) => m.map.startsWith('c16c_') && !x.flag(C16C.act3), inFire = (x) => (m) => m.map.startsWith('c16b_') && !x.flag(C16B.act2);
const YARD = [24, 45, 'up'];
export const CALLS16 = {
  c16a_start_event: { place: '旅立ちの場所' },
  c16a_see_event: { place: '谷の入口', at: [36, 53, 'up'] },
  c16a_nobose_event: { place: '洞窟の奥', at: [17, 19, 'up'] },
  c16a_hole_event: { place: '谷の北', at: [36, 23, 'up'] },
  c16b_start_event: { place: '赤い山の入口', at: [27, 55, 'up'], skip: inIce },
  c16b_lamp_event: { place: '赤い水晶の林', at: [28, 43, 'up'], skip: inIce },
  c16b_boss_event: { place: '山の奥の広間', at: [21, 34, 'up'], skip: inIce },
  c16c_start_event: { place: '青い山の入口', at: [3, 14, 'right'], skip: inFire },
  c16c_wool_event: { place: '雪の原っぱ', at: [21, 14, 'right'], skip: inFire },
  c16c_crack_event: { place: '氷の洞窟', at: [21, 34, 'right'], skip: inFire },
  c16c_boss_event: { place: '洞窟の奥の広間', at: [22, 36, 'up'], skip: inFire },
  c16d_start_event: { place: '根の道', at: (s) => (s.x < 23 ? [9, 4, 'down'] : [37, 4, 'down']) },
  c16d_meet_event: { place: '道の合わさる所', at: (s) => (s.x < 23 ? [18, 34, 'down'] : [28, 34, 'down']) },
  c16d_heart_event: { place: '光の奥の広間', at: [4, 29, 'right'] },
  c16d_boss_event: { place: '広間' },
  c16d_name_event: { place: '広間' },
  c16d_door_event: { place: 'とびらの前', at: [15, 28, 'up'], to: [15, 30, 'up'], need: true }, // need … 章の 一番 大きな 見せ場: リーダーが その場に いないと 始まらない（ほかの 場面にも 書ける。world/owner-sees.js）
  c17a_knock_event: { place: 'とびらの前', at: [15, 14, 'up'] },
  c17a_forest_event: { place: '鉄の森の入口', at: [31, 80, 'up'] },
  c17a_robot_event: { place: '鉄の森の中', at: [31, 69, 'up'] },
  c17a_keeper_event: { place: '森の広場', at: [31, 54, 'up'] },
  c17a_blanket_event: { place: '森の広場' },
  c17a_pika_event: { place: '森の東', at: [50, 23, 'up'] },
  c17a_work_event: { place: '丸い部屋', at: [13, 18, 'up'] },
  c17b_start_event: { place: '丸い部屋', at: (s) => (s.y > 11 ? [13, 18, 'up'] : [13, 8, 'up']) },
  c17b_cradle_event: { place: '船の中', at: [32, 99, 'up'] },
  c17b_last_event: { place: '船の奥', at: [32, 22, 'up'] },
  c17b_garden_event: { place: '船の庭', at: YARD },
  c17b_voice_event: { place: '船の庭', hold: 0 }, // 線では なく、月に さわる（さわる たびに 聞ける）
  c17b_wake_event: { place: '船の庭', at: YARD },
  c17b_sky_event: { place: (s) => (s.map.startsWith('c17b') ? '船の出口' : '森の広場'), off: (x) => !x.flag(C17B_MARK.out) && C17B_RUN.busy(x.here.world, x.here.owner) }, // 家族が まだ 走って いる 間は 始まらない（呼びもどさない）
  c17c_camp_event: { place: (s) => (s.map === C17A_MAP.iron ? '森の広場' : '野営地') }, // 鉄の 森の 卵番・相棒から 乗る 時も
  c17c_rest_event: { place: '夕ぐれの集まり' },
  c17c_ship_event: { place: '砂浜' },
  c17c_top_event: { place: '首長の背中の上', at: [15, 23, 'up'] },
  c17d_deck_event: { place: '星の甲板', at: (s, x) => (x.flag(C17D.start) ? null : [15, 33, 'up']), need: true, all: true }, // all … 章の 最後: 町に いる 家族も 呼ぶ
  c17d_home_event: { place: '野営地', need: true, all: true },
  // 第6部 第1章 第1幕（港・丘の 夜は、リーダーが 町に いても 呼べる）
  c18a_start_event: { place: '野営地', off: (x) => x.flag(C18A.start) && !x.flag(C18A_MARK.bird) },
  c18a_hill_event: { place: 'ただいま号の丘' },
  c18a_ikari_event: { place: '船の山の甲板', at: [WP[2].line.x + 2, WP[2].line.y + 4, 'up'] },
  c18a_top_event: { place: '船の山の頂', at: [TP.stand.x, TP.line.y + 4, 'up'], need: true, all: true }, // 章の 大きな 見せ場
  ...CALLS18B, // 第2幕
  ...CALLS18C, // 第3幕
  ...CALLS18D, // 第4幕
  ...CALLS19A, // 第2章 第1幕
  ...CALLS19B, // 第2幕
};
export function applyCalls16(SCRIPTS) { for (const [id, o] of Object.entries(CALLS16)) if (SCRIPTS[id]) SCRIPTS[id] = withCall(id, SCRIPTS[id], o); }
