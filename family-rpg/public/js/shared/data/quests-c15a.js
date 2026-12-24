// 第5部 第1章 第1幕「大きな足跡」の 攻めの クエスト（第150回 物語の 係）: 出会い 2つ・家族の 職業（小学校の先生）1つの 表
// ・だいほんは quests-c15a-scripts.js、しらべる 所は maps/c15a-quests.js。幕が 開いて いる 間だけ quests-v2.js の QV_MEET に 入る
// ・text(p, b, f) … 受けて いる 時の 文 / find(p, b, f) … つぎに 行く 所の id（もう 無い 時 null ＝ 待って いる 人へ もどる）
import { C15A } from '../maps/c15a-flags.js';
import { QV_ITEM } from './qv-items.js';

const PLACE = { part: 5, place: 'c15a_beach', map: 'c15a_beach', town: '海岸の野営地', calm: true };
// a14 の 足跡（1つ 見ると つぎが 見える）
export const A14_TRACKS = ['qv_a14_t1', 'qv_a14_t2', 'qv_a14_t3', 'qv_a14_nest'];
export const a14Seen = (k) => `qa14t${k}`;
const a14Now = (f) => [1, 2, 3, 4].findIndex((k) => !f(a14Seen(k))); // さいごまで 見た 時 -1
const pick3 = (ids) => (p, b) => ids[[1, 2, 4].findIndex((k) => !(b & k))] || null;
const count = (b) => [1, 2, 4].filter((k) => b & k).length;

export const QV_MEET_C15A = [
  {
    id: 'a14', ...PLACE, name: '夜食どろぼうの足跡', need: C15A.hatch, wait: C15A.hatch,
    who: '船の料理番ダシ', npc: 'qv_a14_host', sprite: 'fisher', spot: [48, 38],
    cond: '相棒と出会ったあと、海岸の野営地に入る（第5部第1章第1幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 9000, title: '足跡の名探偵' },
    text: (p, b, f) => (a14Now(f) < 0 ? '料理番のダシに知らせよう' : a14Now(f) === 0 ? '野営地の東の、小さな足跡を調べよう' : '小さな足跡の続きを追いかけよう'),
    find: (p, b, f) => A14_TRACKS[a14Now(f)] || null,
  },
  {
    id: 'a15', ...PLACE, name: '大地のものさし', need: C15A.grass, wait: C15A.grass,
    who: '見習い船員モヤイ', npc: 'qv_a15_host', sprite: 'sailor', spot: [47, 39],
    cond: '草の海で首長の足の間をくぐったあと、海岸の野営地に入る（第5部第1章第1幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 9000, title: '大地の測量士' },
    text: (p, b) => (count(b) >= 2 ? '見習い船員のモヤイに知らせよう' : `草の海の大足跡を、歩いて測ろう ${count(b)}/2`),
    find: (p, b) => (count(b) >= 2 ? null : 'qv_a15_heel'),
  },
  // 家族の 職業の いらい（小学校の先生）
  {
    id: 'a16', ...PLACE, name: 'カニの兄弟の当番表', need: C15A.mid, wait: C15A.mid, roots: ['elem_teacher'], job: '小学校の先生',
    who: 'カニのチョキ', npc: 'qv_a16_host', sprite: 'mon:c15a_twin', spot: [36, 42],
    cond: '小学校の先生の系統の人がパーティーにいて、カニの兄弟と仲直りしたあと、海岸の野営地に入る（第5部第1章第1幕）',
    reward: { items: [[QV_ITEM.jobSeed, 2]], gold: 6000, title: '当番表の先生' },
    text: (p, b) => (count(b) < 3 ? `当番表の材料を、海岸で探そう ${count(b)}/3` : 'チョキに知らせよう（小学校の先生の出番）'),
    find: pick3(['qv_a16_leaf', 'qv_a16_coal', 'qv_a16_vine']),
  },
];
