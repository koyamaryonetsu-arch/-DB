// 職業の 段（JOBS[job].tier … 0 基本・1 上級・2 超級・3 伝説・4 幻）で、家族ダンジョンの ゲームの「技」に つく 追加の 効き目。どの ゲームも この 1つの 表を 使う
//   効き目は 積み重ね（上の 段は、下の 段の 物も 全部 持つ）。基本職は そのまま（弱く しない）
//   up … 技の 大きさ・長さ（1 … そのまま） ／ pow … 技の 力（敵・ボスを へらす 数の 倍。大きさと 同じ 15％だけでは、上級職に なっても 勝ちやすさが かわらなかった） ／ race … レースの 技の 大きさ・長さ（みんな 走って いるので、15％では 順位に 出なかった） ／ keep … 使った 後に 残る ゲージ（満タンを 1と して） ／ again … 使った 後の もう ひと押し（レース: 加速が のびる 秒）
//   pause … とりでの 守り・応援の 技だけ: 使った 後、ゲージが また たまり はじめるまでの 秒（守られて いる 時間の 割合が、段の 効き目を 入れる 前と 同じ くらいに なる 数） ／ heart … 近くの 家族に もどる ハート ／ ward … 妨害を 防ぐ 回数 ／ glow … 見た目の ごうかさ（0 なし・1 色の ふち・2 光の すじ・3 金の 星も）
import { JOBS } from './jobs.js';

const BASE = { up: 1, pow: 1, race: 1, keep: 0, pause: 0, again: 0, heart: 0, ward: 0, glow: 0 }, HIGH = { ...BASE, up: 1.15, pow: 1.25, race: 1.3, pause: 2, again: 0.8, glow: 1 }, SUPER = { ...HIGH, keep: 0.3, pause: 4, again: 2, glow: 2 }, LEGEND = { ...SUPER, heart: 1, ward: 1, glow: 3 };
export const TIER_FX = [BASE, HIGH, SUPER, LEGEND, LEGEND];
export const tierOf = (job) => Math.max(0, Math.min(TIER_FX.length - 1, Math.floor(JOBS[job]?.tier) || 0));
export const tierFx = (job) => TIER_FX[tierOf(job)];

// 選ぶ 窓に 出す 短い 文（段が 上がるごとに 1つずつ ふえる）。新しい ゲームは ここに 1行 足す
export const TIER_LINES = {
  side: ['技が大きく強い', '使った後もゲージが3割残る', '近くの家族のハートが1つ回復'],
  tennis: ['技の球が大きく、速く、強い', '使った後もゲージが3割残る', 'ボス戦は1試合に1回、ハートも1つ回復。対戦は弱い返しを1回防ぐ'],
  race: ['技が大きく、使うと加速', '加速が長く、ゲージも3割残る', '次の妨害を1回防ぐ'],
};
// 大きさや 力の ない 形の 技は、上級の 1行を かえる（form … jobSign(職業).form）
const FIRST = { side: { heal: '回復した後、少しの間守られる', guard: '守りが長く続く', stop: '足止めが長く強い', cheer: '応援が長く強い' },
  race: { rush: '加速と体当たりが長い', heal: '立て直しの加速が長い', guard: '守りが長く、使うと加速', cheer: '鼓舞が長く、使うと加速', stop: '足止めが長く、使うと加速' },
  tennis: { combo: '強い球が4回に増える', heal: '手が届く時間が長い', guard: '壁が返す球が、さらに強くなる', stop: 'おそくする時間が長い', cheer: '足が速い時間が長い' } };
export const tierLines = (game, job, form) => (TIER_LINES[game] || []).slice(0, tierOf(job)).map((t, i) => (!i && FIRST[game]?.[form]) || t);
