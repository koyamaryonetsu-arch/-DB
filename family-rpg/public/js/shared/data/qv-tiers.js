// 手配の 魔物の 強さの 段（docs/plan-job-quests-v2.md の 2。H 係）
// ほかの データを import しない（qv-monsters.js・qv-encounters.js・quests-v2.js の どれからも 読む）
//
//   段 … 0 基本・1 上級・2 超級・3 伝説・4 幻（職業の 段と 同じ 名前）
//   ・基本は 今までの 魔物と 戦い（id も 前の まま）。上の 段は 魔物の id・戦いの id の あとに _1〜_4 を つける
//   ・1つの 段を クリアすると、その 魔物の 次の 段が えらべる（基本は はじめから）
//   ・第135回: いっしょに 戦う 人の 平均Lv が その 段の おすすめLv＋TIER_SKIP_LV 以上なら、倒して いなくても 次の 段を えらべる（quests-v2.js の tierReach）
//   ・セーブ（リーダーの c.quests。0 の 時は 書かない）:
//       q<id>k … 今 受けて いる 段（基本の 時は なし）
//       q<id>c … クリアした 段の 数（1 … 基本まで・5 … 幻まで）。ない 時は「おわった」フラグ（q<id>d）なら 1
//       q<id>x … 飛ばした 段（第135回。まだ 倒して いない 下の 段の ビット。1 … 基本・2 … 上級 …。倒すと 消える。ない 時は 飛ばして いない）
//       q<id>p … まだ わたせて いない 仲間（伝説・幻の ごほうび。仲間も 預かり所も いっぱいの 時だけ。段の 番号）
export const QV_TIERS = ['基本', '上級', '超級', '伝説', '幻'];
export const QV_TIER_TOP = QV_TIERS.length - 1;
// 段を 飛ばせる Lv の 差
export const TIER_SKIP_LV = 20;
export const tierName = (t) => QV_TIERS[t] || QV_TIERS[0];
// その 段の 魔物の id・戦いの id
export const tierMon = (mon, t) => (t > 0 ? `${mon}_${t}` : mon);
export const tierEnc = (enc, t) => (t > 0 ? `${enc}_${t}` : enc);
// 段の 数を 0〜4 に
export const clampTier = (t) => Math.max(0, Math.min(QV_TIER_TOP, Math.floor(Number(t) || 0)));
