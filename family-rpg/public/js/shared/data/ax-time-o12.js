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
  ox_o12_guard: { tier: 'legend', charge: C('holy', 200), hit: 940, len: 1740 },
  // 当たる 回数（3回・4回）の 数は 200ms おきに 出る（battle-hitpop.js）ので、わざも 200ms おきに 当てる
  ox_o12_triple: { tier: 'legend', charge: C('generic', 180), hit: 820, len: 1880 },
  ox_o12_souri: { tier: 'legend', charge: C('star', 200), hit: 1000, len: 1800 },
  ox_o12_game: { tier: 'legend', charge: C('tech', 160), hit: 700, len: 1980 },
  ox_o12_hiryu: { tier: 'legend', charge: C('dragon', 200), hit: 940, len: 1800 },
  ox_o12_poke: { tier: 'legend', charge: C('tech', 160), hit: 940, len: 1760 },
  ox_o12_gekka: { tier: 'legend', charge: C('tech', 140), hit: 660, len: 2000 },
  ox_o12_kaichou: { tier: 'legend', charge: C('generic', 180), hit: 980, len: 1820 },
  ox_o12_smap: { tier: 'legend', charge: C('idol', 180), hit: 1040, len: 1840 },
  ox_o12_black: { tier: 'legend', charge: C('tech', 160), hit: 940, len: 1780 },
  ox_o12_ano: { tier: 'legend', charge: C('generic', 180), hit: 1000, len: 1800 },
  ox_o12_dora: { tier: 'legend', charge: C('magic', 200), hit: 1080, len: 1900 },
  ox_o12_rosetta: { tier: 'legend', charge: C('star', 180), hit: 1020, len: 1840 },
  ox_o12_sennen: { tier: 'legend', charge: C('magic', 200), hit: 1040, len: 1860 },
  ox_o12_kawaii: { tier: 'legend', charge: C('idol', 180), hit: 1000, len: 1800 },
  ox_o12_chef: { tier: 'legend', charge: C('generic', 160), hit: 1040, len: 1820 },
  ox_o12_stream: { tier: 'legend', charge: C('tech', 160), hit: 1000, len: 1800 },
  ox_o12_truth: { tier: 'legend', charge: C('alchemy', 200), hit: 1040, len: 1880 },
  ox_o12_rekka: { tier: 'legend', charge: C('generic', 180), hit: 980, len: 1840 },
};

export const AX_SKILLS_O12 = {
  nobu_dora_sig: 'ox_o12_nobu',
  saiki_sig: 'ox_o12_saiki',
  bakuryuha_sig: 'ox_o12_bakuryu',
  guard_god_sig: 'ox_o12_guard',
  triple_face_sig: 'ox_o12_triple',
  souri_sig: 'ox_o12_souri',
  game_god_sig: 'ox_o12_game',
  hiryu_master_sig: 'ox_o12_hiryu',
  poke_master_sig: 'ox_o12_poke',
  gekka_sig: 'ox_o12_gekka',
  kaichou_sig: 'ox_o12_kaichou',
  smap_sig: 'ox_o12_smap',
  black_cardman_sig: 'ox_o12_black',
  ano_kata_sig: 'ox_o12_ano',
  doramata_sig: 'ox_o12_dora',
  rosetta_sig: 'ox_o12_rosetta',
  sennen_mage_sig: 'ox_o12_sennen',
  new_kawaii_sig: 'ox_o12_kawaii',
  five_star_chef_sig: 'ox_o12_chef',
  world_streamer_sig: 'ox_o12_stream',
  truth_gate_sig: 'ox_o12_truth',
  rekka_sig: 'ox_o12_rekka',
};
export const AX_FAMILIES_O12 = {};
