// 第137回 G（o12）: 伝説の職業 22 の いちばん 強い 技（Lv10）の 時間と 技の つなぎ（サーバーも 読む。import・canvas なし）
//   え は client/render/axfx-o12.js、音は client/sfx-ax-o12.js
// ・合計（構え ＋ len）は 1.8〜2.1びょう。hit … はなって ダメージの 数が 出る まで
const C = (kind, ms) => ({ kind, ms });

export const AX_TIME_O12 = {
  ox_o12_nobu: { tier: 'legend', charge: C('tech', 200), hit: 980, len: 1780 },
  ox_o12_saiki: { tier: 'legend', charge: C('generic', 220), hit: 960, len: 1740 },
  // 構えの 時は 敵に 当たらない（返す 時は _ret。client/battle-r82a.js）
  ox_o12_bakuryu: { tier: 'legend', charge: C('sword', 200), hit: 900, len: 1600 },
  ox_o12_bakuryu_ret: { tier: 'legend', charge: false, hit: 820, len: 1700 },
};

export const AX_SKILLS_O12 = {
  nobu_dora_sig: 'ox_o12_nobu',
  saiki_sig: 'ox_o12_saiki',
  bakuryuha_sig: 'ox_o12_bakuryu',
};
export const AX_FAMILIES_O12 = {};
