// ストーリーの すすみぐあい（フラグ）から「今の目標」を きめる
// 古い 版の セーブで 目標の 文が 今と ちがう ときに、正しい 文に なおす ため（world.js の normalizeChar）
import { CH1_CLEAR_OBJECTIVE } from './story.js';
import { SKY_FLAG, SKY_HINT_OBJECTIVE, SKY_OBJECTIVE } from './sky.js';
import { OBJECTIVE_TARGETS } from './quest-targets.js';
import { OBJECTIVE_TALK } from './party-talk.js';
import { C3_LEAD_OBJECTIVE } from './sky.js';
import { CH3_PROGRESS } from './story-ch3.js';
import { CH4_PROGRESS } from './story-ch4.js';
import { CH5_PROGRESS } from './story-ch5.js';
import { CH6_PROGRESS, ch6StaleObjective } from './story-ch6.js';
import { CH7_PROGRESS } from './story-c7.js';
import { CH8_PROGRESS } from './story-c8.js';
import { CH9_PROGRESS } from './story-c9.js';
import { CH10_PROGRESS } from './story-c10.js';
import { CH11_PROGRESS } from './story-c11.js';
import { CH12_PROGRESS } from './story-c12.js';
import { CH13_PROGRESS } from './story-c13.js';
import { CH14_PROGRESS, c14dStaleObjective } from './story-c14.js';
import { CH15_PROGRESS, c15StaleObjective } from './story-c15.js';
import { CH16BC_PROGRESS } from './story-c16bc.js';
import { c16StaleObjective, CH16BC_TEXTS } from './c16bc-objective.js';
import { C15A_END_OBJ } from '../maps/c15a-flags.js';
import { C15B_END_OBJ } from '../maps/c15b-flags.js';
import { C15C_END_OBJ } from '../maps/c15c-flags.js';
import { C15D_END_OBJ } from '../maps/c15d-flags.js';
import { C16B_END_OBJ } from '../maps/c16b-flags.js';
import { C16C_END_OBJ } from '../maps/c16c-flags.js';
import { C16A_OBJ } from './story-c16a.js';
import { C16D_OBJ } from './c16d-objective.js';
import { C17A_OBJ } from './c17a-objective.js'; // 第159回
import { C17B_OBJ } from './c17b-objective.js';
import { C17C_OBJ } from './c17c-objective.js';
import { C18A_OBJ } from './c18a-objective.js';
import { C18B_OBJ } from './c18b-objective.js';
import { C18C_OBJ } from './c18c-objective.js';
import { C18D_OBJ } from './c18d-objective.js';
import { C19A_OBJ } from './c19a-objective.js';
import { C19B_OBJ } from './c19b-objective.js';
import { C17D_OBJ } from './c17d-objective.js';
// 第125回 A班: 国が ふえた 時の 前の 国の 目標の 文（data/c13-kingdoms.js）
import { kingdomsStaleObjective } from './c13-kingdoms.js';

// ストーリーの じゅんばん。うしろから 見て、さいしょに 当てはまった ものが 今の 目標
const PROGRESS = [
  [null, 'ホシミばあちゃんの家（村の南東）へ行こう'],
  ['p_start', '星見の丘（村の東門の先）で星の花をつもう'],
  ['p_flower', '村にもどってホシミばあちゃんに星の花を渡そう'],
  ['p_attack', '北のルミナの町へ行き、町長に会おう'],
  ['c1_town', '町長の家（町の北西の建物）を訪ねよう'],
  ['c1_mayor', '大工のガンテツ（町の南東の家）に会おう'],
  ['c1_wood_quest', 'ささやきの森（町の東）の奥で精霊の木を手に入れよう'],
  ['c1_treant', 'ルミナの町の大工ガンテツに精霊の木を届けよう'],
  ['bridge_fixed', '橋を渡って、東の「なげきの洞窟」へ向かおう'],
  ['c1_cave', '洞窟の奥へ進もう（地下2階にカギがあるらしい）'],
  [(c) => !!c.chests?.b2_key, 'カギで、奥のとびらを開けよう'],
  ['c1_door', '奥の部屋へ進もう（泉で回復してから行こう）'],
  ['c1_boss', '守り星の石をホシフル村のホシミばあちゃんに届けよう（奥の宝箱も忘れずに）'],
  ['c1_clear', CH1_CLEAR_OBJECTIVE],
  ['c2_start', '村の南のさんばしで、船長さんに会おう'],
  ['c2_ship', 'さんばしの先の、しおかぜ号に話しかけて出航しよう。\nカモメ港は南西の「風の島」'],
  ['c2_port_seen', '港長の家（町の真ん中の下）で、話を聞こう'],
  ['c2_port', '南の小島の「海鳴りの洞窟」で、光の玉を取り戻そう'],
  ['c2_kraken', '東の「灯台島」へ行って、灯台守に光の玉を渡そう'],
  ['c2_light', '光の道（嵐の島の北側）から嵐の島へ渡り、塔を登ろう'],
  ['c2_tower', '嵐の塔のてっぺんへ登り、嵐の将軍を倒そう'],
  ['c2_boss', '風の守り星を、カモメ港の北の「風の祭壇」にもどそう'],
  ['c2_clear', SKY_HINT_OBJECTIVE],
  // 風の笛を もらうと 第3章の 入り口へ（むかしの「続きはアップデートで！」の 文も 知っている 文に のこす）
  [SKY_FLAG, C3_LEAD_OBJECTIVE],
  ...CH3_PROGRESS,
  ...CH4_PROGRESS,
  ...CH5_PROGRESS,
  ...CH6_PROGRESS,
  ...CH7_PROGRESS,
  ...CH8_PROGRESS,
  // 第3部 第1章（story-c9.js。今は から）
  ...CH9_PROGRESS,
  // 第3部 第2章（story-c10.js。幕が 開いて いる 時だけ）
  ...CH10_PROGRESS,
  // 第3部 第3章（story-c11.js。幕が 開いて いる 時だけ）
  ...CH11_PROGRESS,
  // 第4部 第1章（story-c12.js。幕が 開いて いる 時だけ。第120回 Z班）
  ...CH12_PROGRESS,
  // 第4部 第2章（story-c13.js。国の 幕が 開いて いる 時だけ。第124回 A班）
  ...CH13_PROGRESS,
  // 第4部 第3章（story-c14.js。幕が 開いて いる 時だけ。第140回 A班）
  ...CH14_PROGRESS,
  // 第5部 第1章（story-c15.js。幕が 開いて いる 時だけ。第150回）
  ...CH15_PROGRESS,
  ...CH16BC_PROGRESS, // 第2章 第2幕・第3幕（第157回。幕が 開いて いる 時だけ）
];

// 今の 版に ある 目標の 文
export const KNOWN_OBJECTIVES = new Set([...PROGRESS.map((p) => p[1]), ...Object.keys(OBJECTIVE_TARGETS), ...Object.keys(OBJECTIVE_TALK), SKY_OBJECTIVE]);

export function objectiveFromFlags(c) {
  for (let i = PROGRESS.length - 1; i >= 0; i--) {
    const [k, text] = PROGRESS[i];
    if (k === null || (typeof k === 'function' ? k(c) : !!c.flags?.[k])) return text;
  }
  return PROGRESS[0][1];
}

// 第158回: 第5部の 幕の さいごの 文「…（続きはアップデートで！）」は、前の 幕を 開けて いた 時の 物。つぎの 幕が 開いたら、つぎの 目標へ（文が 今の 表に あっても なおす。第4部までの 文には さわらない）
const PART5_END = new Set([ // ★ 第6部の 幕が ふえたら、その「続きは…」の 文も
  C18A_OBJ.act1, C18B_OBJ.act2, C18C_OBJ.act3, C18D_OBJ.act4, C19A_OBJ.act1, C19B_OBJ.act2, C15A_END_OBJ, C15B_END_OBJ, C15C_END_OBJ, C15D_END_OBJ, C16A_OBJ.act1, C16B_END_OBJ, C16C_END_OBJ, C16D_OBJ.act4, C17A_OBJ.act1, C17B_OBJ.act2, C17C_OBJ.act3, C17D_OBJ.walk]);
const part5End = (c) => PART5_END.has(c.objective) && objectiveFromFlags(c) !== c.objective;
// 第5部の 古い 目標（場面の とちゅうで 切れて しるしだけ 進んだ・幕が ふえた）。台本が 切れた 時の のこった 人（world/scripts.js）も これで 見る
export const part5Stale = (c) => c15StaleObjective(c) || c16StaleObjective(c) || part5End(c);

// 目標の 文が、しるしより 前の 段の 物（場面の とちゅうで 切れて、しるしだけ 進んだ）
//   国めぐり（第4部 第2章）は すきな 順に 同時に 進められるので、今 進めて いる ほかの 国の 文・「残り：…」は そのまま
const LAST_ROW = new Map(PROGRESS.map((p, i) => [p[1], i]));
const FIRST_ROAD = PROGRESS.indexOf(CH13_PROGRESS[0]);
export function behindObjective(c) {
  const at = LAST_ROW.get(c.objective), now = LAST_ROW.get(objectiveFromFlags(c));
  if (at === undefined || at >= now || CH16BC_TEXTS.includes(c.objective)) return false; // 第5部 第2章の 2つの 山は 行ったり 来たり する（part5Stale が 見る）
  const [when, road] = [PROGRESS[at][0], PROGRESS[now][0]?.road];
  return !(road && at >= FIRST_ROAD && when.road !== road && when(c));
}

// 目標が ない・今の 版に ない 文 なら、すすみぐあいから なおす（なおしたら true）
export function repairObjective(c) {
  if (behindObjective(c)) c.objective = null; // 前の 段の 文 → 下で 今の 段の 文に
  // 第6章: 前の 版の Step 2 の さいごの 文は、今の Step 4 の さいごの 文と おなじ（すすみぐあいで なおす。story-ch6b.js）
  // 第148回: 第4部 第3章 第4幕は、場面の とちゅうで 切れて しるしだけ 進んだ 時も なおす（story-c14d.js の c14dStaleObjective・第5部は 上の part5Stale）
  // 第125回 A班: 第4部 第2章の「四つの王国をめぐろう（…）」が 今の 国の 表と ちがう 時も なおす
  if (c.objective && KNOWN_OBJECTIVES.has(c.objective) && !ch6StaleObjective(c) && !kingdomsStaleObjective(c) && !c14dStaleObjective(c) && !part5Stale(c)) return false;
  c.objective = objectiveFromFlags(c);
  return true;
}
