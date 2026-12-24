// 第143回: 天気で 会いやすい 魔物（今 いる 魔物から。world/monsters.js が フィールドの 新しい 魔物を きめる 時に 使う）
//
// ・その 天気の 間、その ちいきに 新しく 出る 魔物の 3わりが ここの 魔物に なる（WX_SHARE）
//     4回に 3回 … ふつうの その 魔物（会いやすい）/ 4回に 1回 … 天気の 色ちがい（レイン◯◯ など。その 天気の 日だけ）
// ・天気が かわると、残って いる 天気の 魔物は 少しずつ いなくなる
// ・図鑑の「雨の日に会いやすい」は wxMonHint
import { registerVariant } from './variants.js';

export const WX_SHARE = 0.3;
export const WX_COLOR = 0.25; // 天気の 魔物の うち 色ちがい
// ちいき（出現表の 名前）→ 天気 → 魔物
const S = (rain, thunder, fog, wind) => ({ rain, thunder, fog, wind });
export const WX_MONS = {
  outskirts: S('pururin', 'tsunousagi', 'kobushi', 'donguri'),
  plains: S('frog', 'koumorin', 'koumorin', 'hana_pururin'),
  forest: S('frog', 'wolf', 'lamp', 'karamizuta'),
  swamp: S('hedoron', 'frog', 'nemuri', 'frog'),
  east: S('ice_pururin', 'crow', 'wolf', 'crow'),
  sea: S('marine_slime', 'sea_serpent', 'shell_knight', 'wild_gull'),
  isle: S('coconut', 'ghost_pirate', 'ghost_pirate', 'wind_imp'),
  n_snow: { snow: 'snow_slime', fog: 'ice_bat', wind: 'snowman' },
  n_forest: { snow: 'snow_wisp', fog: 'snow_wisp', wind: 'frost_wolf' },
  n_lake: { snow: 'penguin_knight', fog: 'kiba_walrus', wind: 'penguin_knight' },
  n_mine: { snow: 'frost_wolf', fog: 'mole_miner', wind: 'yeti' },
  n_peak: { snow: 'yeti', fog: 'snow_wisp', wind: 'ice_bat' },
  s_coast: { ...S('sand_slime', 'sand_vulture', 'scorpion_soldier', 'sand_vulture'), sand: 'sand_slime' },
  s_dune: { rain: 'mirage_flower', sand: 'scorpion_soldier' },
  s_oasis: { ...S('mirage_flower', 'gold_beetle', 'mirage_flower', 'toge_saboten'), sand: 'toge_saboten' },
  s_pdesert: { rain: 'gold_beetle', sand: 'sandstone_golem' },
  s_sdesert: { rain: 'sand_worm', sand: 'sandstorm_spirit' },
  s_duna: { rain: 'gold_beetle', sand: 'sandstorm_spirit' },
  s_sandsea: { rain: 'sand_vulture', sand: 'sand_shark' },
  t5_kumoi: S('thunder_puff', 'thunder_puff', 'star_jelly', 'cloud_sheep'),
  t5_village: S('stardust_slime', 'thunder_puff', 'star_owl', 'sky_serpent'),
  t5_root: S('root_sprite', 'thunder_puff', 'stardust_slime', 'sky_ray'),
  t6_past_field: S('moss_deer', 'toki_hare', 'amber_moth', 'elder_sprout'),
  t7_kingdom: S('nokonoko', 'crow_messenger', 'card_soldier', 'pakkun'),
  t7_sea: S('pukupuku', 'jugemu', 'karon', 'jugemu'),
  t7_snow: { snow: 'ice_bro', fog: 'karon', wind: 'ice_pakkun' },
  t12b_sea: S('c12b_jelly', 'c12b_squid', 'c12b_merman', 'c12b_squid'),
  t12c_field: S('c12c_frog', 'c12c_vulture', 'c12c_bonefish', 'c12c_vulture'),
  t12d_lake: S('c12d_slime', 'c12d_fish', 'c12d_crab', 'c12d_crab'),
  t13a_road: S('c13a_potato', 'c13a_bird', 'c13a_potato', 'c13a_bird'),
  t13b_road: S('c13b_owl', 'c13b_bat', 'c13b_bat', 'c13b_owl'),
  t13b_village: S('c13b_cat', 'c13b_cat', 'c13b_candle', 'c13b_cat'),
  t13c_road: S('c13c_sheep', 'c13c_sheep', 'c13c_sheep', 'c13c_crow'),
  t13c_village: S('c13c_mouse', 'c13c_imp', 'c13c_mouse', 'c13c_imp'),
  t13d_lake: S('c13d_jelly', 'c13d_serpent', 'c13d_serpent', 'c13d_gull'),
};
// 天気 → 色ちがいの しゅるい（data/variants.js の VARIANT_KINDS。かみなりの 日は「サンダー」）
export const WX_VARIANT = { rain: 'rain', thunder: 'thunder', fog: 'mist', wind: 'wind', snow: 'snow', sand: 'sand' };

// 色ちがいの とうろく（サーバーと 画面の 両方で 同じ ID が 引ける ように、読みこんだ 時に）
const WHEN = { rain: '雨の日', thunder: '雷雨の日', fog: '霧の日', wind: '風の強い日', snow: '雪の日', sand: '砂ぼこりの日' };
const hints = new Map();
for (const t of Object.values(WX_MONS)) for (const [k, sp] of Object.entries(t)) {
  registerVariant(sp, WX_VARIANT[k]);
  if (!hints.has(sp)) hints.set(sp, new Set());
  hints.get(sp).add(k);
}
// 図鑑の 文（「雨の日・雷雨の日に、会いやすい」）。天気に 関係 ない 魔物は ''
export function wxMonHint(sp) {
  const h = hints.get(sp);
  return h ? `${Object.keys(WHEN).filter((k) => h.has(k)).map((k) => WHEN[k]).join('・')}に、会いやすい` : '';
}

// 新しく 出る 魔物の むれ（天気の 魔物に しない 時は null）
export function wxGroup(rng, zone, kind) {
  const sp = Object.prototype.hasOwnProperty.call(WX_MONS, zone) ? WX_MONS[zone][kind] : null;
  if (!sp || !rng.chance(WX_SHARE)) return null;
  if (rng.chance(WX_COLOR)) return [`v_${WX_VARIANT[kind]}_${sp}`, ...(rng.chance(0.5) ? [sp] : [])];
  return Array.from({ length: 1 + (rng.chance(0.6) ? 1 : 0) + (rng.chance(0.25) ? 1 : 0) }, () => sp);
}
