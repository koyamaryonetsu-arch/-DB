// テスト用: 第5部 第1章 第1幕（第150回 物語の 係）を、幕を 開けた 形で 遊ぶ（本体は 閉じた まま … 台本と 目標の 表を この 中だけで まぜる）
import { SCRIPTS, STORY_SCRIPTS } from '../public/js/shared/data/story.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { OBJECTIVE_TARGETS } from '../public/js/shared/data/quest-targets.js';
import { C13_KINGDOMS } from '../public/js/shared/maps/c13-flags.js';
import { C13D_LINE, C13D_NEED, C13D_ACT0 } from '../public/js/shared/maps/c13d-flags.js';
import { C14A_LINE, C14A_GIFTS } from '../public/js/shared/maps/c14a-flags.js';
import { PART5_C15A_OPEN, C15A, C15A_LINE, C15A_NEED, C15A_BATTLE } from '../public/js/shared/maps/c15a-flags.js';
import { C15A_MARK } from '../public/js/shared/maps/c15a-names.js';
import { applyCh15a, c15aTitleSteps, objective15a, CH15A_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c15a.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { attachVillage } from '../public/js/shared/maps/c15a.js';
import { UPTO, addPlayer } from './c9a-play.js';

applyCh15a(SCRIPTS, STORY_SCRIPTS, { title: c15aTitleSteps, open: true });
if (!PART5_C15A_OPEN) attachVillage(MAPS); // 谷の村の「始まる 所」も、閉じて いる 間は 本体に ない
Object.assign(OBJECTIVE_TARGETS, CH15A_OBJECTIVE_TARGETS);
for (const id of Object.values(C15A_BATTLE)) FIXED_ENCOUNTERS[id] ||= { group: [['pururin', 1]], canFlee: false };

export const PART4 = [...C13_KINGDOMS.map((k) => k.start), ...C13_KINGDOMS.map((k) => k.clear), ...C13D_NEED, ...C13D_LINE, ...C14A_LINE, ...C14A_GIFTS, C15A_NEED];
// 幕の とちゅうまで の フラグ（小さな しるしも）
const MARKS = { [C15A.land]: [C15A_MARK.chart, C15A_MARK.shadow, C15A_MARK.down], [C15A.grass]: [C15A_MARK.first, C15A_MARK.edge], [C15A.mid]: [C15A_MARK.door], [C15A.boss]: [C15A_MARK.lid] };
export const UP15 = (f) => C15A_LINE.slice(0, C15A_LINE.indexOf(f) + 1).flatMap((k) => [...(MARKS[k] || []), k]);
export async function player15(world, name, upto = null, extra = [], job = 'warrior') {
  const P = await addPlayer(world, name, C13D_ACT0, [...PART4, ...(upto ? UP15(upto) : []), ...extra], job);
  P.c.objective = objective15a((f) => !!P.c.flags[f]);
  return P;
}
