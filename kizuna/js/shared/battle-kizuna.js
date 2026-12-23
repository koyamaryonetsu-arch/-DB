



import { kuuchouPlan } from './battle-r98-kuuchou.js?v=fa5bfdad8296';
import { hokagePlan } from './battle-r98-hokage.js?v=fa5bfdad8296';
import { hyakkiPlan } from './battle-r98-hyakki.js?v=fa5bfdad8296';
import { kengouPlan } from './battle-r98-kengou.js?v=fa5bfdad8296';
import { saishouPlan } from './battle-r98-saishou.js?v=fa5bfdad8296';
import { ptaPlan } from './battle-r98-pta.js?v=fa5bfdad8296';
import { keijiPlan } from './battle-r98-keiji.js?v=fa5bfdad8296';
import { otenkiPlan } from './battle-r98-otenki.js?v=fa5bfdad8296';
import { toukaPlan } from './battle-r98-touka.js?v=fa5bfdad8296';

const PLANS = [
kuuchouPlan, // 熱と風の空調マスター
hokagePlan, // 八竜の火影
hyakkiPlan, // 百きの大将
kengouPlan, // 天下無そうの剣ごう
saishouPlan, // 国を動かす名さいしょう
ptaPlan, // 伝説のPTA会長
keijiPlan, // 元ヤンのけいじ
otenkiPlan, // おてんき格闘流の師はん
toukaPlan, // 等価交かんの大魔道士
];


export function kizunaPlan(b, c, foes, mine, allies, fw) {
for (const plan of PLANS) {
const cmd = plan(b, c, foes, mine, allies, fw);
if (cmd) return cmd;
}
return null;
}
