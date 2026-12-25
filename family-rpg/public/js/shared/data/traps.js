// 時間で 出たり 引っこんだり する わな（'@fireA'・'@fireB' の マス）に 当たった 時の こと。
//   rate … へる HP（最大HPの わりあい。1は のこる）/ slow … 歩くのが おそく なる 時間（ミリびょう）/ poison … しばらくの 毒（shared/trap-poison.js）
//   kind … 合図の 絵と 音（client/trap-view.js）/ from … 下から 出る 'up'・上から 落ちる 'down'
//   text … 当たった 時の 文（画面で 間を あけて 出す）
// 出て いない 時・よけた 時は 何も 起きない。しくみは shared/world/traps.js
import { T } from '../tiles.js';

const SLOW = '\n（しばらく、足がおそくなる）';
const POISON = '\n（毒を受けた！しばらく、歩くとHPが減る）';
export const TRAPS = {
  [T.FIRE_PILLAR]: { kind: 'fire', from: 'up', rate: 0.10, text: '熱い！\n吹き上がる炎に、当たってしまった！' },
  [T.THUD_STONE]: { kind: 'thud', from: 'down', rate: 0.12, slow: 2000, text: `ドスン！\n落ちてきた石に、当たってしまった！${SLOW}` },
  [T.PEND_BLADE]: { kind: 'blade', from: 'down', rate: 0.12, text: 'ザクッ！\nふりこのやいばに、切られてしまった！' },
  [T.C7_SPOUT]: { kind: 'spout', from: 'up', rate: 0.05, slow: 3000, text: `ザバーン！\n吹き上げる水に、足を取られた！${SLOW}` },
  [T.C7S_WAVE]: { kind: 'wave', from: 'up', rate: 0.05, slow: 3000, text: `ザッパーン！\n大波を、かぶってしまった！${SLOW}` },
  [T.C7I_ICICLE]: { kind: 'icicle', from: 'down', rate: 0.08, slow: 3000, text: `ガシャン！\nつららが当たって、体が冷えた！${SLOW}` },
  [T.C8A_SANDFALL]: { kind: 'sand', from: 'down', rate: 0.04, slow: 4000, text: `ザザーッ！\n砂の滝に、うもれてしまった！${SLOW}` },
  [T.C8B_GEYSER]: { kind: 'geyser', from: 'up', rate: 0.08, poison: true, text: `ゴオッ！\n青い火に、包まれてしまった！${POISON}` },
  [T.C8C_STEAM]: { kind: 'steam', from: 'up', rate: 0.08, poison: true, text: `シューッ！\n有毒なゆげを、吸ってしまった！${POISON}` },
};
// 出る 前の 合図・当たらない 間（出た 直後と 引っこむ 直前）・1回 当たった あと・もどった 直後（ミリびょう）
export const TRAP_WARN = 600, TRAP_EDGE = 300, TRAP_REST = 1500, TRAP_BACK = 2000;
// おそく なって いる 間の 歩く 速さ
export const TRAP_SLOW = 0.5;
// 当たった あと 次に 当たるまで: おそく なる わなは、足が もどるまで
export const trapRest = (tr) => Math.max(TRAP_REST, tr.slow || 0);
export const trapDamage = (maxHp, rate) => Math.max(2, Math.round(maxHp * rate));
