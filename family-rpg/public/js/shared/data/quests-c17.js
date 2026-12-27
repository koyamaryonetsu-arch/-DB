// 第5部 第3章「落ちてきた星」の 攻めの クエスト 2つの 表（第159回。形は quests-c16.js と 同じ）※ ネタバレ注意
//   a29 風鈴合わせ（鉄の森。第1幕の あと）/ a30 ご先祖さがし（ゆりかごの間。第2幕の あと）
// ・遊びの 中みは world/qv-scenes-c17side.js・話は quests-c17-scripts.js・地図の 物は maps/c17side.js
// ・until … この 印が ついたら 入口の 人は いなくなる（白い 空の 間は 出さない、などに きめた 時に ここへ 1つ 書く。今は なし）
import { C17A, C17A_MAP } from '../maps/c17a-flags.js';
import { C17B, C17B_MAP } from '../maps/c17b-flags.js';
import { C17A_IRON_NAME } from '../maps/c17a-names.js';
import { C17B_CRADLE_NAME } from '../maps/c17b-names.js';
import { QV_ITEM } from './qv-items.js';

export const QV_MEET_C17A = [
  {
    id: 'a29', part: 5, place: C17A_MAP.iron, map: C17A_MAP.iron, town: C17A_IRON_NAME, calm: true, rect: [42, 6, 18, 14], // 北東の 奥の 空き地（ピカピカンが 寝て いた 所）
    name: '風鈴合わせ', need: C17A.act1, wait: C17A.act1, until: null,
    who: '風鈴係のロボ', npc: 'qv_a29_host', sprite: 'c17sx_chimer', spot: [50, 11],
    cond: '鉄の森のロボットが、みんなねむったあと、森の奥の空き地へ行く（第5部第3章第1幕）',
    reward: { vehicle: 'sr_iron_leaf', items: [[QV_ITEM.jobSeed, 2]], gold: 12000, title: '風鈴合わせの名人' },
    text: (p, b) => (b >= 7 ? '好きな葉を鳴らして、ふしを作ろう' : `ロボのふしを、同じ順で鳴らそう ${[1, 2, 4].filter((k) => b & k).length}/3`),
    find: () => null,
  },
];
export const QV_MEET_C17B = [
  {
    id: 'a30', part: 5, place: C17B_MAP.cradle, map: C17B_MAP.cradle, town: C17B_CRADLE_NAME, calm: true, rect: [20, 84, 25, 16], // 南の 入口の 広い 所
    name: 'ご先祖探し', need: C17B.act2, wait: C17B.act2, until: null,
    who: '札ふきのロボ', npc: 'qv_a30_host', sprite: 'c17sx_wiper', spot: [37, 92],
    cond: 'ゆりかごの間から走り抜けたあと、もう一度中に入る（第5部第3章第2幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 12000, title: 'ご先祖探しの名人' },
    text: (p, b) => `番号のゆりかごを探して、影を当てよう ${[1, 2, 4, 8, 16].filter((k) => b & k).length}/5`,
    find: () => null,
  },
];
