// 第117回 T班: 宝の地図 2.0 の 主（新しい 34しゅ。前の 6しゅ〈monsters-tm.js〉と 合わせて 10テーマ × 4 ＝ 40しゅ）
// どの テーマも 主 3しゅ ＋ 金の 地図だけの 主 1しゅ（data/tm-themes.js の bosses・gold）
//
// きまり（第110回の 方針「しくみ なしの 強さの ぶつかり合い」）
//   ・ためる 大技（telegraph）・手下を よぶ・HP で かわる 動き（phases）は 入れない。ふつうの 攻撃と 技だけ
//   ・テーマの 属性で 攻める（属性つきの 打撃・呪文・息）。テーマの 属性に 強く（0.3 くらい）、反対の 属性に 弱い（1.4）
//   ・強さは レベル10 の 時の 数（前の 6しゅと おなじ くらい）。地図の レベルで 強く なる（data/treasure.js の scaleEnemy・tmBossPow）
//   ・絵は 今 ある 魔物の 絵の 色ちがい・大きさ ちがい（art・artScale・tint）
//   ・落とす 物: テーマの 素材を かならず 1つ（bonus。図鑑に のる。items-tm2.js）
//   ・水の 効きぐあいは 第47回の きまり（data/water.js。水の 神殿の 主は WATER_SEA・森の 主は 植物で 0.75 など）で きまる
//   ・金の 地図の 主（gold: true）は もとの 強さも 少し 上。さらに 地図で 強く なる（data/treasure.js の TM_GOLD_POW・TM_GOLD_LV）

// 状態異常は 前の 主と おなじ 効きにくさ
const BOSS_STATUS = { sleep: 0.1, poison: 0.3, confuse: 0.1, blind: 0.3, silence: 0.2, paralyze: 0.1 };

// 主の 形（ふつう・金）。o … 名前・絵・属性・技など
function boss(o, gold = false) {
  // 金の 地図の 主も もとの 強さは おなじ（地図で TM_GOLD_POW・TM_GOLD_LV だけ 強く なる）。ほうしゅうは 多い
  const base = gold
    ? { hp: 1250, mp: 70, str: 45, def: 28, agi: 18, mag: 28, exp: 1300, gold: 800 }
    : { hp: 1250, mp: 60, str: 45, def: 28, agi: 17, mag: 26, exp: 920, gold: 500 };
  const m = {
    ...base, ...o, lv: 10, size: 'xl', boss: true, turns: 2, tmBoss: true,
    resist: { ...BOSS_STATUS, ...(o.resist || {}) },
  };
  if (gold) m.tmGold = true;
  return m;
}
const A = (w, id) => ({ w, id });

export const MONSTERS_TM2 = {
  // ───────────── 炎（灼熱の溶岩洞）。氷に 弱い ─────────────
  tm_lava_genie: boss({
    name: '溶岩の魔人マグマン', race: 'demon', hp: 1200, mag: 32,
    art: 'lamp_genie', artScale: 2.1, tint: { hue: -25, sat: 1.4, light: 0.9 },
    drops: { bonus: ['tm_mat_fire'] },
    resist: { fire: 0.2, ice: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_magma_punch'), A(2, 'gira'), A(1, 'm_fire_breath')],
    desc: '溶岩の中から生まれた魔人。マグマのこぶしと炎の呪文で、宝を守る。氷がよく効く。',
  }),
  tm_hellhound: boss({
    name: '業火の番犬ヘルハウンド', race: 'beast', hp: 1150, str: 47, agi: 22,
    art: 'fire_hound', artScale: 2.2, tint: { hue: -10, sat: 1.3, light: 0.85 },
    drops: { bonus: ['tm_mat_fire'] },
    resist: { fire: 0.25, ice: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_ew_fang'), A(2, 'm_fire_breath'), A(1, 'm_bite')],
    desc: '溶岩洞の入り口を守る、燃える番犬。もえるキバでかみつく。氷が苦手。',
  }),
  tm_sun_bird: boss({
    name: '金色の火の鳥フレア', race: 'beast', flying: true,
    art: 'ember_bird', artScale: 2.6, tint: { hueTo: 42, sat: 1.4, light: 1.15 },
    drops: { bonus: ['tm_mat_fire'] },
    resist: { fire: 0.2, ice: 1.4, wind: 0.8 },
    actions: [A(3, 'attack'), A(2, 'm_comet_dive'), A(2, 'gira'), A(1, 'm_fire_breath')],
    desc: '金の地図の溶岩洞の奥にすむ、金色にかがやく火の鳥。とても強い。氷がよく効く。',
  }, true),

  // ───────────── 氷（白銀の氷河迷宮）。炎に 弱い ─────────────
  tm_yeti_king: boss({
    name: '氷の王イエティキング', race: 'beast', hp: 1300, str: 46, agi: 13,
    art: 'yeti', artScale: 2.2, tint: { hue: 10, sat: 0.7, light: 1.15 },
    drops: { bonus: ['tm_mat_ice'] },
    resist: { ice: 0.2, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_ice_punch'), A(2, 'm_ar11_icicle'), A(1, 'm_snowball')],
    desc: '氷河迷宮の王様。氷のこぶしとつららで戦う。炎がよく効く。',
  }),
  tm_frost_drake: boss({
    name: '白銀の竜フロスティア', race: 'dragon', agi: 19,
    art: 'frost_drake', artScale: 2.2, tint: { hue: 15, sat: 0.6, light: 1.25 },
    drops: { bonus: ['tm_mat_ice'] },
    resist: { ice: 0.2, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_ar11_claw'), A(2, 'hyado'), A(1, 'm_tail_whip')],
    desc: '白銀のうろこの竜。氷のツメとヒャドで、近づく者を凍らせる。炎が苦手。',
  }),
  tm_ice_queen: boss({
    name: '氷の女王スノーラ', race: 'spirit', mag: 34,
    art: 'snow_wisp', artScale: 3.0, tint: { hueTo: 200, sat: 0.8, light: 1.2 },
    drops: { bonus: ['tm_mat_ice'] },
    resist: { ice: 0.2, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'hyado'), A(2, 'm_ar11_icicle'), A(1, 'm_ar9_ice_claw')],
    desc: '金の地図の氷河迷宮をおさめる、氷の女王。つららの雨をふらせる。炎がよく効く。',
  }, true),

  // ───────────── 大地（古代の岩窟）。雷に 弱い ─────────────
  tm_rock_titan: boss({
    name: '岩の巨人ギガロック', race: 'material', hp: 1300, def: 30, agi: 10, mag: 16,
    art: 'rockman', artScale: 2.6, tint: { hue: 20, sat: 0.8, light: 0.9 },
    drops: { bonus: ['tm_mat_earth'] },
    resist: { blast: 0.5, fire: 0.7, bolt: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_rock_crush'), A(2, 'm_stomp'), A(1, 'm_boulder')],
    desc: '大地の岩が集まってできた巨人。岩砕きで力任せに戦う。雷がよく効く。',
  }),
  tm_grand_worm: boss({
    name: '地底の大ミミズグランワーム', race: 'beast', hp: 1300, agi: 14,
    art: 'sand_worm', artScale: 2.2, tint: { hue: -15, sat: 1.1, light: 0.85 },
    drops: { bonus: ['tm_mat_earth'] },
    resist: { blast: 0.5, bolt: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_coil'), A(2, 'm_stomp'), A(1, 'm_bite')],
    desc: '岩窟の地面の下を進む大きなミミズ。しめつけと地ならしで戦う。雷が苦手。',
  }),
  tm_gold_statue: boss({
    name: '黄金の竜の石像', race: 'material', def: 30, agi: 12,
    art: 'dragon_statue', artScale: 2.3, tint: { hueTo: 45, sat: 1.5, light: 1.15 },
    drops: { bonus: ['tm_mat_earth'] },
    resist: { blast: 0.4, fire: 0.7, bolt: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_rock_crush'), A(2, 'm_stomp'), A(1, 'm_dragon_claw')],
    desc: '金の地図の岩窟に眠る、黄金の竜の石像。動き出すととても強い。雷がよく効く。',
  }, true),

  // ───────────── 雷（雷鳴の塔）。爆発に 弱い ─────────────
  tm_thunder_tiger: boss({
    name: '雷光の虎ライガ', race: 'beast', agi: 23, str: 47,
    art: 'ikazuchi_tiger', artScale: 2.2, tint: { hue: 8, sat: 1.3, light: 1.05 },
    drops: { bonus: ['tm_mat_bolt'] },
    resist: { bolt: 0.2, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_thunder_fang'), A(2, 'm_thunder'), A(1, 'm_pounce')],
    desc: '雷鳴の塔を駆け回る、いかずちの虎。いかずちのキバでかみつく。爆発の呪文が効く。',
  }),
  tm_thunder_cloud: boss({
    name: '雷雲の主ゴロゴロン', race: 'spirit', flying: true, hp: 1150, mag: 34,
    art: 'thunder_puff', artScale: 2.8, tint: { hue: 20, sat: 1.2, light: 0.85 },
    drops: { bonus: ['tm_mat_bolt'] },
    resist: { bolt: 0.2, wind: 0.6, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_thunder'), A(2, 'm_thunder_call'), A(1, 'm_ray_sting')],
    desc: '塔の上にうかぶ大きな雷雲。雷を何度も落とす。爆発の呪文がよく効く。',
  }),
  tm_thunder_wyvern: boss({
    name: '雷竜ボルテクス', race: 'dragon', flying: true, agi: 20,
    art: 'cloud_wyvern', artScale: 2.2, tint: { hue: 30, sat: 1.3, light: 1.0 },
    drops: { bonus: ['tm_mat_bolt'] },
    resist: { bolt: 0.2, wind: 0.7, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_thunder_fang'), A(2, 'm_thunder_call'), A(1, 'm_dragon_claw')],
    desc: '雷雲をまとって飛ぶ竜。いかずちのキバと雷を呼ぶ力で戦う。爆発が苦手。',
  }),
  tm_thunder_knight: boss({
    name: '雷鳴の騎士ライオット', race: 'demon', agi: 21,
    art: 'storm_soldier', artScale: 2.4, tint: { hueTo: 52, sat: 1.4, light: 1.1 },
    drops: { bonus: ['tm_mat_bolt'] },
    resist: { bolt: 0.2, wind: 0.7, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_thunder_fang'), A(2, 'm_thunder'), A(1, 'm_storm_blade')],
    desc: '金の地図の雷鳴の塔のてっぺんで待つ、金色の騎士。雷の剣で戦う。爆発がよく効く。',
  }, true),

  // ───────────── 水（深海の神殿）。雷に 弱い ─────────────
  tm_deep_dragon: boss({
    name: '深海の竜リヴァイア', race: 'dragon',
    art: 'water_dragon', artScale: 2.1, tint: { hue: 20, sat: 1.2, light: 0.85 },
    drops: { bonus: ['tm_mat_water'] },
    resist: { ice: 0.6, fire: 0.6, bolt: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_ar12_fang'), A(2, 'm_tidal'), A(1, 'm_tail_whip')],
    desc: '神殿の深い水の中にすむ竜。深海のキバと大波で戦う。雷がよく効く。',
  }),
  tm_crab_king: boss({
    name: '深海の大王ガニ', race: 'beast', def: 30, agi: 13,
    art: 'armor_crab', artScale: 2.6, tint: { hue: -20, sat: 1.3, light: 0.9 },
    drops: { bonus: ['tm_mat_water'] },
    resist: { ice: 0.6, bolt: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_pinch'), A(2, 'm_ar12_wave'), A(1, 'm_splash')],
    desc: '深海の神殿の大王ガニ。大きなはさみと大波で戦う。雷が苦手。',
  }),
  tm_sea_queen: boss({
    name: '海の女王セイレーン', race: 'spirit', mag: 34, agi: 20,
    art: 'foam_siren', artScale: 2.4, tint: { hueTo: 190, sat: 1.2, light: 1.1 },
    drops: { bonus: ['tm_mat_water'] },
    resist: { ice: 0.6, bolt: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_guard_spear'), A(2, 'm_tidal'), A(1, 'm_ar12_wave')],
    desc: '金の地図の深海の神殿の女王。水のほこと大波で戦う。雷がよく効く。',
  }, true),

  // ───────────── 風（天空の回廊）。爆発に 弱い ─────────────
  tm_storm_roc: boss({
    name: '嵐の大鳥ストームロック', race: 'beast', flying: true, agi: 22,
    art: 'storm_bird', artScale: 2.5, tint: { hue: -15, sat: 1.2, light: 0.95 },
    drops: { bonus: ['tm_mat_wind'] },
    resist: { wind: 0.2, bolt: 0.8, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_dive'), A(2, 'm8p_gust'), A(1, 'm_wind_slash')],
    desc: '天空の回廊をまう、嵐の大鳥。急降下と羽ばたきの風で戦う。爆発が苦手。',
  }),
  tm_gale_weasel: boss({
    name: '疾風のカマイタチ', race: 'beast', agi: 26, hp: 1100,
    art: 'wind_weasel', artScale: 2.4, tint: { hue: 25, sat: 1.1, light: 1.05 },
    drops: { bonus: ['tm_mat_wind'] },
    resist: { wind: 0.2, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_wind_slash'), A(2, 'm8p_gust'), A(1, 'm_fin_slash')],
    desc: 'とても素早い風のけもの。風の剣で切りつける。爆発の呪文がよく効く。',
  }),
  tm_sky_serpent: boss({
    name: '天空の大へびスカイラ', race: 'dragon', flying: true,
    art: 'sky_serpent', artScale: 2.2, tint: { hue: -20, sat: 1.1, light: 1.1 },
    drops: { bonus: ['tm_mat_wind'] },
    resist: { wind: 0.2, ice: 0.8, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_coil'), A(2, 'm8p_gust'), A(1, 'm_storm_blade')],
    desc: '雲の上を泳ぐ大へび。しめつけと風で戦う。爆発が苦手。',
  }),
  tm_wind_king: boss({
    name: '風の王ゼフィロス', race: 'spirit', flying: true, agi: 23, mag: 32,
    art: 'tower_wind', artScale: 2.8, tint: { hueTo: 160, sat: 1.2, light: 1.15 },
    drops: { bonus: ['tm_mat_wind'] },
    resist: { wind: 0.2, bolt: 0.7, blast: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_storm_blade'), A(2, 'm8p_gust'), A(1, 'bagi')],
    desc: '金の地図の天空の回廊をおさめる、風の王。嵐の剣で戦う。爆発がよく効く。',
  }, true),

  // ───────────── 闇（常闇の地下墓地）。光に 弱い ─────────────
  tm_lich: boss({
    name: '死霊の王リッチ', race: 'undead', hp: 1150, mag: 34,
    art: 'shadow_mage', artScale: 2.4, tint: { hueTo: 280, sat: 0.9, light: 0.8 },
    drops: { bonus: ['tm_mat_dark'] },
    resist: { dark: 0.2, light: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_dark_bolt'), A(2, 'm_darkslash'), A(1, 'm_bone_breath')],
    desc: '地下墓地の奥でねむる死霊の王。闇の雷と闇の剣で戦う。光がよく効く。',
  }),
  tm_bone_lord: boss({
    name: 'がいこつ大王', race: 'undead', def: 30,
    art: 'skeleton', artScale: 2.6, tint: { hueTo: 48, sat: 1.2, light: 1.1 },
    drops: { bonus: ['tm_mat_dark'] },
    resist: { dark: 0.2, light: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_darkslash'), A(2, 'm_bone_breath'), A(1, 'm_dark_bolt')],
    desc: '金の地図の地下墓地の大王。黄金のよろいをまとったがいこつ。光がよく効く。',
  }, true),

  // ───────────── 森（毒の大森林）。炎に 弱い ─────────────
  tm_old_treant: boss({
    name: '森の大主ジュカイ', race: 'plant', hp: 1300, agi: 11,
    art: 'chibi_treant', artScale: 3.2, tint: { hue: -10, sat: 1.1, light: 0.85 },
    drops: { bonus: ['tm_mat_forest'] },
    resist: { poison: 0, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_branch_whip'), A(2, 'pk_razorleaf'), A(1, 'm_poison_sting')],
    desc: '大森林の真ん中に立つ、大きな木の主。枝のむちとはっぱで戦う。炎がよく効く。',
  }),
  tm_poison_flower: boss({
    name: '毒花の女王', race: 'plant', mag: 32, agi: 16,
    art: 'mirage_flower', artScale: 2.5, tint: { hueTo: 300, sat: 1.3, light: 0.9 },
    drops: { bonus: ['tm_mat_forest'] },
    resist: { poison: 0, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_poison_sting'), A(2, 'pk_razorleaf'), A(1, 'm_branch_whip')],
    desc: '毒の大森林にさく、大きな毒の花。毒ばりで戦う。炎が苦手。',
  }),
  tm_moss_stag: boss({
    name: 'こけむす大ジカ', race: 'beast', agi: 20, str: 47,
    art: 'moss_deer', artScale: 2.3, tint: { hue: 15, sat: 1.2, light: 0.9 },
    drops: { bonus: ['tm_mat_forest'] },
    resist: { poison: 0.2, wind: 0.6, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_pounce'), A(2, 'm_branch_whip'), A(1, 'm_stomp')],
    desc: 'こけにおおわれた森の大ジカ。大きなツノで飛びかかる。炎がよく効く。',
  }),
  tm_forest_king: boss({
    name: '古木の王エルダー', race: 'plant', hp: 1300, agi: 13,
    art: 'elder_sprout', artScale: 2.8, tint: { hueTo: 95, sat: 1.3, light: 0.85 },
    drops: { bonus: ['tm_mat_forest'] },
    resist: { poison: 0, wind: 0.7, fire: 1.4 },
    actions: [A(3, 'attack'), A(2, 'pk_razorleaf'), A(2, 'm_branch_whip'), A(1, 'm_poison_sting')],
    desc: '金の地図の大森林で千年生きた、古木の王。はっぱの嵐で戦う。炎がよく効く。',
  }, true),

  // ───────────── 光（聖なる光の神殿）。闇に 弱い ─────────────
  tm_light_knight: boss({
    name: '光の騎士ルクス', race: 'material', def: 32,
    art: 'mirror_knight', artScale: 2.2, tint: { hueTo: 50, sat: 0.9, light: 1.25 },
    drops: { bonus: ['tm_mat_light'] },
    resist: { light: 0.2, dark: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_stardust_hop'), A(2, 'hk_holy_light'), A(1, 'm_swing')],
    desc: '光の神殿を守る、かがやくよろいの騎士。聖なる光で戦う。闇がよく効く。',
  }),
  tm_star_ram: boss({
    name: '聖なる星ひつじ', race: 'beast', hp: 1300, agi: 15,
    art: 'sun_ram', artScale: 2.4, tint: { hueTo: 55, sat: 1.1, light: 1.2 },
    drops: { bonus: ['tm_mat_light'] },
    resist: { light: 0.2, dark: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_stardust_hop'), A(2, 'm_star_dust'), A(1, 'm_stomp')],
    desc: '神殿の光を浴びて育った星ひつじ。星くずのきらめきで戦う。闇が苦手。',
  }),
  tm_heaven_eye: boss({
    name: '天の目ゲイザー', race: 'demon', flying: true, mag: 34, hp: 1150,
    art: 'gazer_eye', artScale: 2.5, tint: { hueTo: 40, sat: 1.0, light: 1.2 },
    drops: { bonus: ['tm_mat_light'] },
    resist: { light: 0.2, dark: 1.4 },
    actions: [A(3, 'attack'), A(2, 'hk_holy_light'), A(2, 'm_star_dust'), A(1, 'm_glare')],
    desc: '神殿の天井から見下ろす、大きな光の目。聖なる光を放つ。闇がよく効く。',
  }),
  tm_holy_dragon: boss({
    name: '白光の竜ハクリュウ', race: 'dragon', flying: true, agi: 20,
    art: 'star_wyvern', artScale: 2.5, tint: { hueTo: 50, sat: 0.6, light: 1.35 },
    drops: { bonus: ['tm_mat_light'] },
    resist: { light: 0.2, fire: 0.7, dark: 1.4 },
    actions: [A(3, 'attack'), A(2, 'm_dragon_claw'), A(2, 'hk_holy_light'), A(1, 'm_star_dust')],
    desc: '金の地図の光の神殿にすむ、白くかがやく竜。とても強い。闇がよく効く。',
  }, true),

  // ───────────── 機械（からくりの工場）。雷に 弱い ─────────────
  tm_killer_x: boss({
    name: 'からくり兵器キラーX', race: 'material', def: 32, agi: 19,
    art: 'killer', artScale: 2.3, tint: { hue: 30, sat: 0.9, light: 0.9 },
    drops: { bonus: ['tm_mat_machine'] },
    resist: { blast: 0.5, fire: 0.7, bolt: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_tin_cannon'), A(2, 'm_rock_crush'), A(1, 'm_stomp')],
    desc: 'からくりの工場で作られた兵器。大砲と体当たりで戦う。雷がよく効く。',
  }),
  tm_gear_golem: boss({
    name: '歯車の巨人ギアゴーレム', race: 'material', hp: 1300, def: 30, agi: 10, mag: 16,
    art: 'clock_golem', artScale: 2.0, tint: { hue: -20, sat: 0.9, light: 0.95 },
    drops: { bonus: ['tm_mat_machine'] },
    resist: { blast: 0.5, bolt: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_rock_crush'), A(2, 'm_stomp'), A(1, 'm_tin_cannon')],
    desc: '大きな歯車で動く鉄の巨人。力任せに戦う。雷が苦手。',
  }),
  tm_clock_captain: boss({
    name: 'からくり騎士団長', race: 'material', agi: 20,
    art: 'clockwork_knight', artScale: 2.5, tint: { hueTo: 30, sat: 1.1, light: 1.0 },
    drops: { bonus: ['tm_mat_machine'] },
    resist: { blast: 0.5, bolt: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_swing'), A(2, 'm_tin_cannon'), A(1, 'm_rock_crush')],
    desc: 'からくりの騎士たちを率いる団長。剣と大砲で戦う。雷がよく効く。',
  }),
  tm_gold_gear: boss({
    name: '黄金の歯車王', race: 'material', def: 30, agi: 14,
    art: 'clockwork_guard', artScale: 2.4, tint: { hueTo: 46, sat: 1.5, light: 1.15 },
    drops: { bonus: ['tm_mat_machine'] },
    resist: { blast: 0.4, fire: 0.7, bolt: 1.4, poison: 0 },
    actions: [A(3, 'attack'), A(2, 'm_rock_crush'), A(2, 'm_tin_cannon'), A(1, 'm_stomp')],
    desc: '金の地図の工場の一番奥で動く、黄金の歯車の王。とても強い。雷がよく効く。',
  }, true),
};

// 主の 前の せりふ（world/treasure.js の BOSS_LINES に まぜる）
export const TM2_BOSS_LINES = {
  tm_lava_genie: ['ゴボゴボゴボ…！', 'この溶岩の宝は、だれにも渡さん！'],
  tm_hellhound: ['ガルルルル…！', '（燃えるキバが、赤く光っている！）'],
  tm_sun_bird: ['ピイイイイ…！', '（金色の炎が、洞窟いっぱいに広がった！）'],
  tm_yeti_king: ['ウオオオオ…！', 'この氷の宝は、わしのものじゃ！'],
  tm_frost_drake: ['グルルル…', '（白い息が、辺りを凍らせていく…）'],
  tm_ice_queen: ['ようこそ、わたくしの氷の城へ。', 'その熱い心ごと、凍らせてさしあげますわ！'],
  tm_rock_titan: ['…ゴゴゴゴ…', '（岩の巨人が、ゆっくりと立ち上がった！）'],
  tm_grand_worm: ['ズズズズズ…！', '（地面の下から、大きなミミズが顔を出した！）'],
  tm_gold_statue: ['…ゴゴゴ…', '（黄金の竜の石像の目が、ぎらりと光った！）'],
  tm_thunder_tiger: ['ガオオオ…！', '（体の毛から、ばちばちと火花がとんでいる！）'],
  tm_thunder_cloud: ['ゴロゴロゴロ…！', '（大きな雷雲が、塔のてっぺんをおおった！）'],
  tm_thunder_wyvern: ['ギャオオオ…！', '雷鳴の塔に来るとは、命知らずめ！'],
  tm_thunder_knight: ['…ここまでたどり着いたか。', 'この雷の剣を受けて、立っていられるかな！'],
  tm_deep_dragon: ['ザザザザ…！', '深い海の底の宝を、ねらう者は許さん！'],
  tm_crab_king: ['カチカチカチ…！', '（大きなはさみを、振り上げている！）'],
  tm_sea_queen: ['ラ〜ラ〜…', 'わたしの歌を聞いた者は、海の底へしずむのよ！'],
  tm_storm_roc: ['キエエエエ…！', '（大きな羽ばたきで、嵐が起こった！）'],
  tm_gale_weasel: ['シュッ…！', '（目にも止まらぬ速さで、何かが通り過ぎた！）'],
  tm_sky_serpent: ['シャアアア…', '雲の上の宝を、ねらう者はだれだ…！'],
  tm_wind_king: ['ふふふ…風の声が聞こえるか？', 'わが嵐の剣で、空の向こうへ飛ばしてやろう！'],
  tm_lich: ['…フフフ…', 'ねむりをさまたげる者は、闇に沈めてくれよう…！'],
  tm_bone_lord: ['カタカタカタ…！', 'わしは骨の大王！この墓地の宝は、わしのものじゃ！'],
  tm_old_treant: ['…ザワザワ…', '森をあらす者は、だれだ…！'],
  tm_poison_flower: ['うふふ…いいにおいでしょう？', '（あまい毒のにおいが、辺りにただよっている！）'],
  tm_moss_stag: ['…フシュー…', '（こけむしたツノを、ぐっと下げた！）'],
  tm_forest_king: ['…千年、この森を守ってきた。', '宝がほしくば、わしを越えてゆけ！'],
  tm_light_knight: ['光の神殿へ、ようこそ。', 'だが、宝はこの光の剣が守っている！'],
  tm_star_ram: ['メエエエ…！', '（体の星が、まぶしくかがやいた！）'],
  tm_heaven_eye: ['…ジロリ…', '（大きな光の目が、こちらを見下ろしている！）'],
  tm_holy_dragon: ['…よくぞ来た、冒険者よ。', 'その力、この白い光でためしてくれよう！'],
  tm_killer_x: ['ピピピ…シンニュウシャ、ハッケン。', 'タカラヲ、マモル。ハイジョ、カイシ！'],
  tm_gear_golem: ['ガシャン…ガシャン…', '（大きな歯車が、ぎりぎりと回りはじめた！）'],
  tm_clock_captain: ['チクタク、チクタク…！', '騎士団長の名にかけて、宝は渡さぬ！'],
  tm_gold_gear: ['ガガガ…ギギギ…！', '（黄金の歯車が、まぶしくかがやいた！）'],
};
