// お仕事いらい板の たのまれごと 59〜61（第125回 A班。docs/plan-part4.md の 12-2）の 人・しらべる 所
//
// ・第4部 第2章 第2幕「明かりの国」の より道。よいやみ村・ランプールに 人を 足すだけ
// ・だいほんは data/sidequests-work16.js（人の 絵は 今の 絵）
// ・59. よいやみ村の、消えたランプ（設備屋の 流れ。ランプの 直し方）… 場面 0 の あと（c13b_start）から。とけると 村の 小さな ランプが ともる
//   60. よいやみ村の、こわがりな子どもたち（アイドルの 流れ。歌で 元気に）… 場面 0 の あと から
//   61. ランプールの、影絵しばい（旅芸人の 流れ。酒場の 仲間〈旅芸人〉でも できる）… 場面 0 の あと から
//
// フラグは いらい 1つに 2こだけ（受けた・すんだ。引っこしコードを のばさない）
import { npc } from './npc.js?v=a6da5a1da926';
import { C13B } from './c13b-flags.js?v=a6da5a1da926';
import { C13B_MAP } from './c13b-names.js?v=a6da5a1da926';

// ───────────── フラグ（セーブに のこるので かえない）─────────────
export const WQ16_OPEN = { ylamp: C13B.start, ykids: C13B.start, kagee: C13B.start };
export const WQ16 = {
  ylampStart: 'fq_ylamp_start', ylampDone: 'fq_ylamp_done', // 59. 消えた ランプ
  ykidsStart: 'fq_ykids_start', ykidsDone: 'fq_ykids_done', // 60. こわがりな 子どもたち
  kageeStart: 'fq_kagee_start', kageeDone: 'fq_kagee_done', // 61. 影絵しばい
};

// [マップ, id, 名前, 絵, だいほん, x, y, opts, 出る フラグ]
const WORK16_NPCS = [
  // 59. よいやみ村: ランプ番・灯台の 技師（ヒント。ランプール）
  [C13B_MAP.village, 'fq_ylamp_host', 'ランプ番のトモス', 'carpenter', 'fq_ylamp_host', 21, 12, { dir: 'down' }, WQ16_OPEN.ylamp],
  [C13B_MAP.town, 'fq_ylamp_v1', '灯台の技師ネジマキ', 'smith', 'fq_ylamp_v1', 17, 17, { dir: 'down' }, WQ16_OPEN.ylamp],
  // 60. よいやみ村: 子どもの お母さん・旅の 歌うたい（ヒント。ランプール）
  [C13B_MAP.village, 'fq_ykids_host', '子どものお母さんヨナ', 'woman', 'fq_ykids_host', 8, 14, { dir: 'down' }, WQ16_OPEN.ykids],
  [C13B_MAP.town, 'fq_ykids_v1', '旅の歌うたいメロ', 'priestess', 'fq_ykids_v1', 25, 15, { dir: 'down' }, WQ16_OPEN.ykids],
  // 61. ランプール: 影絵師・影絵ずきの 子（ヒント）
  [C13B_MAP.town, 'fq_kagee_host', '影絵師のカゲロウ', 'peddler', 'fq_kagee_host', 29, 27, { dir: 'down' }, WQ16_OPEN.kagee],
  [C13B_MAP.town, 'fq_kagee_v1', '影絵ずきの子', 'girl', 'fq_kagee_v1', 33, 27, { dir: 'down' }, WQ16_OPEN.kagee],
];
export const WORK16_NPC_IDS = WORK16_NPCS.map((r) => r[1]);

// maps/c13b.js の attachC13b の あと
export function attachWorkQuests16(maps) {
  for (const [mapId, id, name, sprite, script, x, y, opts, open] of WORK16_NPCS) {
    const m = maps[mapId];
    if (m) m.npcs.push(npc(id, name, [x, y], sprite, script, { ...opts, show: { all: [open] } }));
  }
  return maps;
}
