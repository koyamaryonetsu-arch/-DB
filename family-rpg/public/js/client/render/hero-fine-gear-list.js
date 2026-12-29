// よろい・かぶと・ぼうしの 細かい 絵（res 8）の 表: 品 → 形・色・しるし。描くのは hero-fine-gear-armor.js と hero-fine-gear-hats.js
//   よろい: 「id 形 おもて ふかい色 あかるい色 …」。形: plate 板のよろい / robe ローブ / gown ドレス / gi 道着 / coat 長い上着 / trav 旅の服（短い上着） / suit 背広 / haori 羽織 / hak はかま
//           leather 皮 / chain くさり / tunic 服 / fur 毛皮 / kigu きぐるみ / jersey・school・apron
//     k 板  p2 2まいめの板  t ふち  g 宝石  e しるし  pad かた  hem マントの すそ  band すその もよう  col えり  fur 毛皮の色  hip こしの布  tex 板の もよう（crack stone moss star coin feather frost）
//     cape マントの色（0 なし）  in うら  m2 みぎ半分  right みぎ肩の板  vest 道着の 上に はおる色  muf えりまき  stars 星  wings つばさ
//   かぶと: 「id 形 …」。形は hero-fine-gear-hats.js の HATS
//   強さの段（0〜4）は 品の ランクと ★から（levelOf）。段が 上がると マント・肩・しるし・光が つく
const parse = (text) => new Map(text.trim().split('\n').filter((l) => l && l[0] !== '/').map((l) => { const [id, ...r] = l.trim().split(/\s+/); return [id, r]; }));
export function readLook(r) {
  const S = { type: r[0], c: [] };
  for (const w of r.slice(1)) { const i = w.indexOf('='); if (i < 0) S.c.push(w); else { const v = w.slice(i + 1); S[w.slice(0, i)] = v === '0' ? 0 : v === '1' ? true : v; } }
  return S;
}
export const levelOf = (it, stars) => {
  const r = it.rank || 1;
  if (r >= 9) return stars >= 5 ? 4 : 3;
  if (r >= 7) return stars >= 4 ? 3 : 2;
  return r >= 4 ? 1 : 0;
};

export const ARMOR = parse(`
// ── 板の よろい: いちばん 上 ──
c15as_mail plate #8a7450 #4a3a24 #fff0c8 k=#d8c49a p2=#7a8a5a t=bronze g=#8af07a e=mount pad=spike hem=jag band=dia tex=stone
c15cs_mail plate #8a6238 #4a3018 #f4e0b0 k=#c89a60 p2=#6a8c48 t=bronze g=#b8f06a e=leaf pad=dome hem=jag band=dia tex=moss
c19as_mail plate #4a565c #242c32 #a8b8bc k=#66747a p2=#6c5440 t=silver g=#7cccd8 e=0 pad=dome hem=smooth tex=ido hip=1
c19bs_mail plate #b4643c #6a3424 #f0b88c k=#c87c50 p2=#54525c t=iron g=#ffb45a e=0 pad=dome hem=smooth tex=renga hip=1
c18as_mail plate #5c6c80 #2c3848 #c8d8e4 k=#8c9cac p2=#8c5c44 t=silver g=#a8d8e8 e=wave pad=dome hem=smooth band=wave hip=1
c18dc_mail plate #7c9464 #46583c #f4f0d8 k=#e8e2cc p2=#a88c64 t=bronze g=#b8ec7c e=leaf pad=dome hem=scallop band=leaf tex=ami hip=1
c18cs_mail plate #5c6c84 #2c384c #fff4d8 k=#e4dcc8 p2=#8c7450 t=bronze g=#ffb84a e=lamp pad=dome hem=smooth band=wave hip=1
c18bs_mail plate #8c7450 #4c3c2c #f0e4c4 k=#d0bc94 p2=#4c6478 t=bronze g=#7cc8c0 e=wave pad=dome hem=scallop band=wave hip=1
c17cs_mail plate #e87c5c #8c3c50 #fff4d8 k=#ffc070 p2=#5cb8d8 t=gold g=#ffe04a e=leaf pad=dome hem=scallop band=leaf hip=1
c17as_mail plate #7c9c98 #3c5c60 #e8fff4 k=#a4ccc0 p2=#6ca86c t=silver g=#8affc8 e=leaf pad=dome hem=scallop band=leaf hip=1
c16ds_mail plate #2c6c6c #123a4c #c8fff0 k=#5cc8a8 p2=#a878c8 t=silver g=#8affd0 e=leaf pad=dome hem=scallop band=leaf tex=moss hip=1
c16as_mail plate #4c9a4a #22542c #fff4b8 k=#a8d060 p2=#e8b84a t=gold g=#ff8a3a e=sun pad=dome hem=scallop band=leaf hip=1
c15ds_mail plate #7a6a72 #3a2c3c #fffdf0 k=#f4ecd8 p2=#c8b49c t=bronze g=#8ae0d0 e=scale pad=spike hem=jag band=dia hip=1
c11dt_eight_mail plate #6e2a78 #34123e #ffd84a k=#ece2cc p2=#7a3488 t=gold g=#ffc83a e=note pad=flare hem=wave band=wave hip=1
r88_dq_roto_armor plate #a82a3a #4a0f20 #f4e6c0 k=#3f62c4 p2=gold t=gold g=#ff6a4a e=dawn pad=wing hem=smooth band=dia
c11ct_door_mail plate #256a5a #113a34 #e8d8a8 k=bronze p2=#5e4030 t=gold g=#6affc8 e=door pad=gate hem=smooth band=dia col=high
c11bt_tower_mail plate #5a3a8a #2a1a48 #ffd890 k=#c6beb0 p2=#6e6088 t=gold g=#ffb84a e=tower pad=gate hem=split tex=stone hip=1
c11at_isle_mail plate #1c7f8a #123250 #ffe9a0 k=#2f4a90 p2=#e6d69a t=gold g=#ffe07a e=orbit pad=star hem=smooth band=dia stars=1
c10dt_stair_mail plate #7a68e8 #2a1e6a #f0ecff k=#5242ac p2=#ccd2ff t=silver g=#ffe27a e=star pad=flare hem=split stars=1
c10ft_belt_mail plate #3c4a5c #1c2630 #ffc04a k=steel p2=#d8802c t=gold g=#ff7a2a e=gear pad=gear hem=split col=high
c10wt_moon_mail plate #22306c #0e1430 #fff2b0 k=#4a5484 p2=#dde0f2 t=silver g=#fff2a0 e=moon pad=moon hem=scallop band=dot stars=1
c9dt_sleep_mail plate #6474c4 #2a2a5e #ffe0f6 k=#9aa8dc p2=#54549a t=silver g=#ffc4ee e=moon pad=dome fur=#eef0ff hem=smooth stars=1
c10rt_lava_mail plate #b8381a #3a0c10 #ffb03a k=#43353c p2=#7a2618 t=#f0a040 g=#ffb02e e=flame pad=stone tex=crack hem=jag
c14as_mail plate #8fb4d4 #3e5c80 #ffffff k=#e6eef6 p2=#9ab8d6 t=silver g=#c8f4ff e=drop pad=dome hem=wave band=dot tex=frost
c14ds_mail plate #5c6c98 #28304e #ffe8b0 k=#dce2f0 p2=#8c98c0 t=silver g=#ffb84a e=lamp pad=dome hem=wave band=dia
c12as_mail plate #2787aa #0f4862 #eafcff k=#dcebf0 p2=#2c8cb0 t=gold g=#5af0ff e=wave pad=wave hem=scallop band=wave
c11ds_mail plate #e08a28 #8c3a18 #fff4c8 k=gold p2=#fff0cc t=gold g=#fff6b0 e=sky pad=sun hem=smooth band=dia
c9at_dawn_mail plate #d85a48 #5a2a6a #ffe2a0 k=#f2cdb0 p2=#c8587c t=gold g=#ffd84a e=dawn pad=sun hem=scallop band=dia
c11cs_mail plate #2a6070 #143640 #f4e8c4 k=#c0ae7c p2=#3c6272 t=gold g=#7af0e0 e=scale pad=dome hem=smooth
c11bs_mail plate #6844a4 #2e1e5a #f4ecff k=#dcd6f0 p2=#7c5cb4 t=gold g=#ffe48a e=moon pad=moon hem=smooth
c11as_mail plate #1f4c9c #0c1e4a #9af0ff k=#3474bc p2=#15406e t=gold g=#8af0ff e=star pad=wave hem=scallop stars=1
c8rt_ice_mail plate #3a7cc4 #1c3a6e #e8faff k=#d2ecf8 p2=#6cb4e4 t=#9cc8ec g=#6af0ff e=flake pad=crystal tex=frost hem=jag wings=#eaf8ff,#b8e0f8,#7ac4f0
c10ds_mail plate #8c2838 #3e1420 #ffe8a8 k=gold p2=#7c3c20 t=gold g=#ff8a5a e=note pad=flare hem=smooth
c8ct_iron_mail plate #8a1c28 #2c0c14 #e0a0a0 k=#464858 p2=#262734 t=iron g=#ff4a3a e=shield pad=dome lames=3 hem=jag col=high
c10cs_mail plate #6c2a9c #2c1048 #e8d0ff k=#9062c8 p2=#4c2c7e t=gold g=#ffb0f8 e=spark pad=spike hem=jag
c10bs_mail plate #2f66c4 #16306a #ffffff k=#eef2fa p2=#2f66c4 t=gold g=#6ad0ff e=shield pad=dome right=#3a72cc hem=split m2=#e8eef8
c8bt_temple_mail plate #1c6e7e #0c3240 #d8fff4 k=#3f94a4 p2=#e4d6aa t=gold g=#6affd8 e=shell pad=shell hem=scallop band=wave
c10as_mail plate #b43a34 #3a1420 #f0e4d0 k=#dde0ea p2=#b84038 t=gold g=#ffd84a e=twin pad=dome right=#34559e hem=split m2=#2f509a
c9bs_mail plate #34468c #1a2248 #e8ecff k=iron p2=#4c5c90 t=silver g=#ffe48a e=star pad=star hem=jag stars=1
c8at_gold_mail plate #a01c36 #4a0c1e #fff0c8 k=gold p2=#fff0cc t=gold g=#ff4a5a e=sand pad=epaulet fur=#fff8ec hem=smooth band=leaf
tmd_silver_snow_mail plate #5c90cc #2e5088 #ffffff k=#e6eff8 p2=#8cb4dc t=#86aede g=#6ae0ff e=flake pad=crystal fur=#ffffff hem=scallop tex=frost
c7it_scale_mail plate #2a6cac #123a68 #d8f4ff k=#4e9ecc p2=#d4eefa t=#9cd0ec g=#8affff e=dragon scale=1 pad=horn horn=#e8f8ff hem=wing
c7t_jade_mail plate #1c7a58 #0e4034 #f0f4d8 k=#44b48a p2=#e2f0d2 t=gold g=#ff8a5a e=swirl pad=dome hem=smooth band=wave
tmd_earth_king_mail plate #58783a #2c3a1c #f0dca8 k=#a07a48 p2=#5e7e3c t=gold g=#7ae06a e=leaf pad=stone fur=#8c6c4a hem=jag tex=stone
a7_gate_mail plate #286a9a #12304a #d8f0ff k=#5f90ae p2=#ccbc94 t=bronze g=#5ae0ff e=wave pad=gate hem=smooth band=wave
pz_clock_mail plate #6a2e1e #2c140e #ffe8b0 k=gold p2=bronze t=gold g=#5ae0ff e=clock pad=gear hem=split
pz_medal_armor plate #6a2aa8 #341458 #fff0c0 k=#f2e2bc p2=#7c3cb2 t=gold g=#ff5a8a e=coin pad=epaulet fur=#f8f4ff hem=smooth band=dot
p6t_tower_mail plate #4a3a6e #241a38 #f4e4b0 k=#9486a4 p2=#ead8a8 t=gold g=#ffc85a e=clock pad=gate hem=split
p6r_road_mail plate #8c4a2a #3e2418 #f0dcb0 k=#b08c60 p2=#5e4c3c t=bronze g=#5ad8c0 e=compass pad=dome hem=jag fur=#c8a87c
p6_chrono_mail plate #2a3c80 #121c44 #ffe9a8 k=#6082be p2=gold t=gold g=#8af0ff e=clock pad=wing hem=smooth band=dia
p6_alch_mail plate #6a4a8c #2e1c44 #ffe0a0 k=bronze p2=#6e4e90 t=gold g=#b08aff e=gear pad=gear hem=jag
p6_moss_mail plate #4a7c3a #22401e #e0ecb8 k=#8e947c p2=#4e6e3c t=bronze g=#b0ff7a e=leaf pad=stone tex=moss hem=jag
f10k_river_mail plate #2a7cb4 #143c5c #e4f8ff k=#84bedc p2=#2c6e9e t=silver g=#8affea e=wave pad=wave hem=wave band=wave
pz_goldstar_mail plate #2c3c90 #141c4a #fff0b0 k=gold p2=#2e3e94 t=gold g=#ff6a6a e=star pad=star hem=smooth stars=1 band=dia
cs_blackfire_mail plate #46185a #14081c #e0a0ff k=#352e44 p2=#5c2050 t=#9458d0 g=#d05aff e=flame pad=flame hem=jag col=high
cs_alch_mail plate #6c2a5c #2a1028 #ffb0e8 k=#5e5260 p2=#3c2c48 t=bronze g=#ff6ad8 e=flame pad=stone tex=crack hem=jag
star_road_mail plate #3c4cbc #1a2260 #fff0b0 k=#3c50a8 p2=gold t=gold g=#8ae0ff e=star pad=wing hem=wing stars=1
et_bedrock_mail plate #8a4a28 #3c2012 #f0c890 k=#80705c p2=#4e4236 t=bronze g=#ffa04a e=mount pad=stone tex=stone hem=jag
et_alch_mail plate #48588c #1e2844 #fff6d0 k=#ccc8b0 p2=#5c6c90 t=silver g=#fff0a0 e=moon pad=moon hem=scallop stars=1
c7_kingdom_mail plate #2e8a4a #14402a #ffffff k=silver p2=#328e4e t=gold g=#5ae08a e=shield pad=dome hem=smooth
c7i_snow_mail plate #4a6cac #22345e #ffffff k=#e2eaf4 p2=#5c7cb4 t=#8cb0dc g=#8ae8ff e=flake pad=dome fur=#f4f8ff hem=smooth
c7s_island_mail plate #dc6438 #7a2a1c #fff0c8 k=#cca060 p2=#2c9c9c t=gold g=#5affe0 e=shell pad=shell hem=scallop
pz_star_mail plate #4454b8 #1c2260 #ffeeb0 k=#323c84 p2=#ead894 t=gold g=#ffe06a e=orbit pad=star hem=smooth stars=1 band=dia
p6_kodai_mail plate #7a4430 #34180f #f0dca8 k=#b69e60 p2=#6e3e2c t=bronze g=#5ae0b0 e=sky pad=dome hem=split
god_dragon_mail plate #1e6c4a #0e3426 #fff0b8 k=#eae0c0 p2=#32905e t=gold g=#ff6a4a e=dragon scale=1 pad=horn horn=#fff0c0 hem=wing band=0
f9_stone_mail plate #3c7a5c #1c3c30 #e4ffe8 k=#aea088 p2=#6e8c74 t=bronze g=#7affc0 g2=#8affd0 e=spark pad=crystal tex=stone hem=smooth
akatsuki_mail plate #7c203c #38102a #ffd890 k=#cc6440 p2=#f0c274 t=gold g=#ffe06a e=dawn pad=sun hem=smooth
mem_moonlight_mail plate #3c4c8c #1a2248 #ffffff k=#e0e2f0 p2=#6a7ab4 t=silver g=#fff4b0 e=moon pad=moon hem=scallop
coin_mail plate #2c7a4a #143c28 #fff0a8 k=gold p2=bronze t=gold g=#ff5a5a e=coin tex=coin pad=dome hem=smooth
tenku_mail plate #4a92da #1f4a8a #ffffff k=#eaf2fa p2=#6cb2ea t=gold g=#ffd84a e=sky pad=wing hem=smooth
gaia_god_mail plate #7a5a2c #36260f #f0e0a8 k=#c09860 p2=#5c8a44 t=gold g=#8aff7a e=leaf pad=stone tex=stone hem=jag
white_dragon_mail plate #56689e #28345e #ffffff k=#e6eaf2 p2=#8c9cc4 t=silver g=#6ac8ff e=dragon scale=1 pad=spike horn=#ffffff hem=wing
sphinx_mail plate #1f7486 #5c3a1c #ffe6a8 k=#e2c07c p2=#2c8ca0 t=gold g=#3ae0d0 e=sand pad=wing hem=split hip=1
hoshi_mail plate #3c50a0 #1c2654 #fff0b0 k=#5262a8 p2=#c8cce8 t=gold g=#ffe48a e=star pad=dome hem=smooth
light_mail plate #e0b04a #8c6420 #ffffff k=#f6ecc8 p2=#f0ce78 t=gold g=#fff8c0 e=sky pad=dome hem=smooth
mukade_mail plate #7a1c24 #34080e #ffc07a k=#5a2c34 p2=#c85a2c t=bronze g=#ffd04a e=claw pad=spike horn=#f0c878 lames=3 hem=jag tex=seg
mithril_mail plate #3c7a9c #1a3c54 #ffffff k=#c0e0e8 p2=#6aa0b8 t=silver g=#8affff e=spark pad=dome hem=smooth
pz_diamond_mail plate #5c6cd0 #2a2e6c #ffffff k=#d8ecfa p2=#9cbcf0 t=silver g=#b8f0ff g2=#d0f4ff e=gem pad=crystal hem=smooth
platinum_mail plate #54508c #262448 #ffffff k=platinum p2=#8c8cb0 t=gold g=#9ab8ff e=shield pad=dome hem=smooth
f6_magma_mail plate #b03a1c #44100c #ffc04a k=#54343a p2=#8a2c1c t=#d8702c g=#ffb02e e=flame pad=stone tex=crack
sand_mail plate #b07a34 #5a3a18 #fff0c8 k=#dcbc80 p2=#a07a44 t=bronze g=#5ad0c8 e=sand pad=dome
frost_mail plate #3c74b4 #1e3a64 #ffffff k=#b8dcf0 p2=#6ca4d0 t=#a8d0ec g=#8af4ff e=flake pad=crystal tex=frost
dragon_mail plate #2c6c44 #163822 #f0e4b0 k=#4c9a5c p2=#2e6e48 t=bronze g=#ffb04a e=dragon scale=1 pad=spike horn=#ece4c8
steel_mail plate #3c5078 #1e2840 #ffffff k=steel p2=#5c7096 t=silver g=#8ac0ff e=0 pad=dome
redrock_mail plate #7c2c20 #381410 #ffd8a0 k=#b45c44 p2=#7c3c30 t=bronze g=#ffb04a e=mount pad=stone tex=stone
silver_mail plate #3c5ea8 #1e3060 #ffffff k=silver p2=#a8b4d0 t=gold g=#4a9aff e=0 pad=dome
kira_mail plate #d86ca4 #7a2c5c #ffffff k=#f6d4e8 p2=#8adcf0 t=gold g=#ffe04a e=spark pad=dome
iron_armor plate #6e4a34 #38241a #ffffff k=iron p2=#6a6e82 t=iron g=#8a90a4 e=0 pad=dome
star_mail plate #2e3e90 #1a2456 #fff0b0 k=#4458a8 p2=#33449a t=gold g=#ffe27a e=star pad=star stars=1
shell_mail plate #2c8a98 #164852 #ffffff k=#f0d8c8 p2=#e89c94 t=bronze g=#8af0e8 e=shell pad=shell
r88_zenafa plate #6a7a9c #2a324c #ffffff k=#d4dce4 p2=#6e88a8 t=silver g=#ff7a7a e=claw pad=spike horn=#dfe8f0 hem=jag
r88_otobide plate #7a5030 #382214 #ffe0a8 k=#b87c50 p2=#5a7a50 t=bronze g=#ffd04a e=gear pad=dome lames=3 cape=0 hip=1
r88_sekichu plate #6c6870 #302e36 #e8e4ec k=#a8a4ac p2=#74707c t=iron g=#9ad0ff e=mount pad=stone tex=stone cape=0 hip=1
r88_iy_koura plate #4c5c3a #222c18 #e8e4b8 k=#6c7c54 p2=#a89868 t=bronze g=#ffb84a e=shield pad=spike horn=#d8d0a8 lames=3 hem=jag
r88_yh_bui_yoroi plate #7c3a28 #30140e #ffd8a0 k=#5a5864 p2=#8c7050 t=bronze g=#ff6a4a e=claw pad=horn horn=#b8a890 lames=3 fur=#4a3c38 hem=jag
r88_hg_al plate #58607c #282c3e #ffffff k=#a4acc0 p2=#6e7690 t=iron g=#ff7a7a e=ring pad=spike horn=#c8d0e0 cape=0 hip=1
r88_dq_mk_armor plate #4c5ca0 #202a54 #ffffff k=#cfd6e6 p2=#8c9ac0 t=silver g=#ffd84a e=coin pad=dome lames=3 hem=smooth
r88_dq_yaiba plate #6c2438 #2c0e18 #ffd8d8 k=#6c7488 p2=#a83c44 t=silver g=#ff6a6a e=claw pad=spike horn=#eef2fa hem=jag
r88_sf_exo plate #3c5c4c #1a2c24 #ffffff k=#90a098 p2=#5c7068 t=iron g=#6affa0 e=gear pad=gear cape=0
r88_shirohige plate #8c4838 #40201a #ffffff k=#b8886c p2=#ece8e0 t=bronze g=#ffd04a e=gear pad=dome fur=#ffffff cape=0
r88_serpent plate #2c6c74 #123238 #e0fff0 k=#5c9ca4 p2=#c0b068 t=bronze g=#ff6a4a e=claw scale=1 pad=spike horn=#e8e0b8 hem=wing
r88_nb_yoroi plate #a03468 #48142c #ffd8e8 k=#c85c7c p2=#5a2c54 t=gold g=#ffd04a e=flame pad=horn horn=#f8ecd8 hem=jag
// ── ローブ ──
c15as_robe robe #e8f8fc #3a94c0 #ffffff t=silver g=#8af0ff e=wave band=wave cape=#4ab0d8 in=#f4feff hem=scallop p2=#8ad4ec
c15cs_robe robe #3c8a4c #1c4c34 #f4f8c8 t=gold g=#ffb0d8 e=leaf band=leaf cape=#5cac50 in=#d8f0a0 hem=jag p2=#8ac858
c18ds_robe robe #8cae50 #4c6434 #f4ecc0 t=bronze g=#ffd860 e=leaf band=0 cape=#a8c058 in=#d8a048 hem=jag p2=#e09448 ha=1
c19as_robe robe #a4b6c6 #4c5c74 #ffffff t=bronze g=#bfe4f0 e=0 band=0 cape=#8ea2b6 in=#d8c8b0 hem=scallop p2=#6c7f96
c19bs_robe robe #e08444 #8c3c30 #ffe0b0 t=bronze g=#ffc46a e=0 band=0 cape=#c8583c in=#f0b070 hem=scallop p2=#b84c34
c18cs_robe robe #f4eede #a89c84 #ffffff t=bronze g=#ffc868 e=0 band=wave cape=#dcd2b8 in=#a8bccc hem=wave p2=#c4d0d8
c18cc_robe robe #2c3c60 #141c34 #ffe8b0 t=gold g=#ffb84a e=lamp band=moon cape=#3c5080 in=#ffd890 hem=scallop p2=#5c74a4
c16as_robe robe #e8f2ff #5a8ccc #ffffff t=silver g=#8ae0ff e=flake band=wave cape=#7cb0ea in=#f4faff hem=scallop p2=#b4d8f8
c17ccs_mantle robe #f0e0b0 #4c7c44 #ffffff t=gold g=#ff8a4a band=leaf cape=#5ca850 in=#e8a848 hem=scallop p2=#8cc8f0
c16bcs_mantle robe #fff4e4 #a8604c #ffffff t=gold g=#ff8a5a band=wave cape=#d8483c in=#6cb0f0 hem=scallop p2=#ffd0b0
c15ds_robe robe #b8e08c #3c8a78 #fffce0 t=gold g=#c8fcff e=dawn band=wave cape=#f8c890 in=#fff4c8 hem=scallop p2=#e8f4a8
c11dt_moon_robe robe #38386e #1a1a40 #eceaff t=silver g=#fff2a0 e=moon band=dot cape=#23234e in=#8c8cd8 hem=scallop stars=1 p2=#9c9cd8
r88_keisei robe #f6c8dc #a04c8c #fff6fa t=gold g=#8af0e0 e=swirl band=wave cape=#c878b8 in=#fff0f8 hem=scallop capelet=1 p2=#b890e0
r88_fz_dress5 gown #eef6ff #4c8cc0 #ffffff t=#9cc8ec g=#6af0ff e=flake band=dia cape=#d0ecfa in=#7cbce0 hem=jag p2=#a8d8f0
r88_or_kumo robe #f4f8ff #6c9cd8 #ffffff t=gold g=#ffd84a e=sky band=wave cape=#dcecfc in=#8cbcf0 fur=#ffffff hem=scallop p2=#a8ccf4
c11ct_hall_robe robe #7c6a50 #3a2e24 #f4e8cc t=gold g=#6affe0 e=door band=fang cape=#4c5c5c in=#c8b488 hem=split p2=#c8b488
c11bt_back_robe robe #3c3450 #1c1628 #c8a8e0 t=bronze g=#ffb84a e=lamp band=dot cape=#2a2238 in=#8c5c9c hem=jag col=high p2=#6c4c84
c11at_isle_robe robe #1f5c84 #0f2e48 #f0f4d8 t=gold g=#ffe48a e=orbit band=dia cape=#18466c in=#4cb0b8 hem=smooth stars=1 p2=#4cb0b8
c10dt_cloud_robe robe #dce8fa #5c7cc0 #ffffff t=gold g=#8ad0ff e=cloud band=wave cape=#7c9cdc in=#ffffff hem=scallop fur=#ffffff p2=#9cb8ec
c10bt_ripple_robe robe #3ca0b4 #1a5668 #eafcff t=silver g=#8affe8 e=wave band=wave cape=#24788c in=#bcecf0 hem=wave p2=#a8e4ec
c10gt_root_robe robe #6c5034 #34241a #dcd49c t=bronze g=#ff8a4a e=root band=leaf cape=#4c5c2c in=#8c6c44 hem=jag p2=#7c8c44
c9ct_star_robe robe #2c2c70 #14143c #ffe8b0 t=gold g=#ff9ae0 e=star band=fang cape=#481c5c in=#3c3c98 hem=jag stars=1 p2=#6c3c94
c14as_robe robe #dce8f4 #6a8cb4 #ffffff t=silver g=#c8f4ff e=drop band=dot cape=#9cb8d8 in=#f4faff hem=wave p2=#b4cce4
c14ds_robe robe #3a4474 #1c2244 #ffd890 t=gold g=#ffb84a e=lamp band=dot cape=#28305a in=#ffe0a0 hem=wave p2=#5a68a0
c12as_robe robe #e8f4f4 #267c94 #ffffff t=gold g=#5af0ff e=wave band=wave cape=#2c90a8 in=#e8fafa hem=scallop p2=#5cb8c8
c11ds_robe robe #e8c878 #a05820 #fff8e0 t=gold g=#ff8a5a e=star band=dia cape=#c87c2c in=#fff0c8 hem=smooth stars=1 p2=#d09038
c11cs_robe robe #4c7c84 #223c44 #f4ecd0 t=gold g=#ffe07a e=twin band=dia cape=#30545c in=#c8b880 hem=split p2=#c0b080
c11bs_robe robe #ded8f2 #5c3c98 #ffffff t=gold g=#ffe48a e=moon band=dot cape=#6c4cac in=#f0ecfc hem=scallop p2=#9c84d0
c9at_moss_robe robe #5c8c4c #2a4424 #f0f8d0 t=gold g=#c8ff7a e=leaf band=leaf cape=#3c6434 in=#b0d480 hem=scallop p2=#a8d070
c11as_robe robe #2458a4 #10284e #d8f4ff t=silver g=#8af0ff e=star band=wave cape=#1a3c78 in=#5c9ce0 hem=scallop stars=1 p2=#5c9ce0
c8rt_star_robe robe #3c2c74 #1c1440 #f4e0a0 t=gold g=#8ae0ff e=clock band=dia cape=#2c1c5c in=#7c5cc4 hem=smooth stars=1 p2=#7c5cc4
c10cs_robe robe #7c3cac #381458 #f8e0ff t=gold g=#ff9ae8 e=spark band=dia cape=#5c2488 in=#c48cec hem=smooth p2=#b47ce0
tmd_dream_star_robe robe #e49cc8 #6c3c90 #fff8e8 t=gold g=#ffe07a e=star band=dot cape=#8c5cb8 in=#ffd8f0 hem=scallop stars=1 p2=#a87cd8
c8ct_sky_robe robe #5c7c9c #2a3c50 #f0f8ff t=silver g=#ff9a4a e=gear band=dia cape=#3c5470 in=#b4d0e8 hem=split p2=#a8c4dc
c10bs_robe robe #f4f8ff #2c5cb4 #ffffff t=gold g=#6ac8ff e=shield band=dia cape=#2f66c4 in=#f0f4fc hem=smooth p2=#2f66c4
c10as_robe robe #c04c44 #283c7c #fff4e0 t=gold g=#ffe07a e=twin band=dia cape=#c04c44 m2=#304c98 in=#f0e4d0 hem=split p2=#304c98
c8bt_soul_robe robe #1c4c5c #0a2230 #b8f8ff t=silver g=#6ae8ff e=flame band=fang cape=#12303c in=#3cb0cc hem=jag col=high p2=#3ca0bc
c9bs_robe robe #4c5478 #22283e #f0ecd0 t=silver g=#ffe48a e=star band=dia cape=#343c5c in=#8c94c0 hem=jag stars=1 p2=#8c94c0
c8at_night_robe robe #1c2c6c #0a1236 #ffe8b0 t=gold g=#ffd84a e=sand band=dia cape=#3c1c64 in=#c89c3c hem=smooth stars=1 p2=#c89c3c
c7it_queen_robe gown #cce8fa #3c6cac #ffffff t=#8cbce8 g=#8af4ff e=flake band=dia cape=#5c94d0 in=#f0faff fur=#ffffff hem=jag p2=#7cb4e4
tmd_star_dream_robe robe #5c4cb0 #281e5c #fff0f8 t=gold g=#ffa0e0 e=star band=dot cape=#3c3084 in=#e0a8e8 hem=scallop stars=1 p2=#d898e0
c7st_wave_robe robe #2c6cb8 #143a68 #f0fcff t=gold g=#6afff0 e=wave band=wave cape=#1f5490 in=#a0dcf4 hem=wave p2=#8cd0f0
tmd_flame_dragon_robe robe #a82c24 #48100e #ffe0a0 t=gold g=#ffb03a e=dragon band=fang cape=#7c1c18 in=#e8842c hem=wing p2=#e07c2c
c7t_fall_robe robe #8cd0e8 #2c6c94 #ffffff t=silver g=#6afff0 e=drop band=wave cape=#3c8cb8 in=#e8faff hem=split p2=#4ca4cc
p6t_tower_robe robe #6c4c5c #30202a #f8e8c0 t=gold g=#8ae0ff e=clock band=dia cape=#4c3444 in=#d0a85c hem=smooth p2=#c89c50
p6r_reader_robe robe #243478 #101a40 #fff0c0 t=gold g=#8affff e=orbit band=dia cape=#1a2658 in=#5c7cd8 hem=smooth stars=1 p2=#5c7cd8
pz_star_robe robe #3c5cc8 #1a2c6c #fffbe0 t=gold g=#ffe06a e=drop band=dia cape=#2c44a0 in=#a8c4ff hem=scallop stars=1 p2=#94b4fa
p6_spring_robe robe #7cc8b0 #2c6c60 #ffffff t=gold g=#8af8ff e=drop band=wave cape=#3c8c7c in=#e4fcf0 hem=scallop p2=#4ca490
p6_sand_robe robe #e4c48c #8c5c2c #fff8e4 t=gold g=#5ae0d0 e=sand band=fang cape=#c08c48 in=#f8ecd0 hem=wave p2=#b47c3c
cs_pearl_robe robe #2c2438 #120c1c #f0e8f4 t=silver g=#f4ecff e=gem band=dot cape=#1c1628 in=#6c5c84 hem=scallop p2=#6c5c84
c7i_snow_robe robe #e4eefa #5c80b4 #ffffff t=#8cb4e0 g=#8af0ff e=flake band=dia cape=#7ca4d4 in=#ffffff hem=smooth fur=#ffffff p2=#8cb4e0
c7s_island_robe robe #3c94c8 #1a4c70 #fffbe8 t=gold g=#ffe07a e=wave band=wave cape=#2c74a4 in=#d0f0fa hem=scallop p2=#9cd8ec
c7_river_robe robe #5ca4a0 #285450 #f8fff0 t=silver g=#8affd8 e=leaf band=wave cape=#3c7c78 in=#d0f0e0 hem=smooth p2=#a4d8c4
p6_kodai_robe robe #a88454 #4c3820 #f8ecc8 t=bronze g=#5ae0b0 e=sky band=fang cape=#6c5030 in=#d8bc88 hem=split p2=#d0b07c
sg_golden_robe robe #ecc45c #94541c #fffbe4 t=gold g=#ff5a6a e=coin band=dia cape=#b07424 in=#fff0b8 hem=smooth p2=#fff0c4
hoshimori_robe robe #2c4c80 #142444 #fff4c4 t=gold g=#ffe48a e=star band=dia cape=#1f385f in=#6c98d8 hem=smooth stars=1 p2=#6c98d8
et_spring_robe robe #3c88b0 #1a4460 #f0fcff t=bronze g=#7affe8 e=drop band=wave cape=#2c6488 in=#c4ecf4 hem=scallop p2=#94d0e4
mem_starmap_robe robe #1f3464 #0e1a38 #f4ecc8 t=gold g=#ffd86a e=compass band=dia cape=#162648 in=#4c74b8 hem=smooth stars=1 p2=#c8b070
heavenly_robe robe #fff0f4 #c86c94 #ffffff t=gold g=#8ae0ff e=swirl band=wave cape=#f4b4cc in=#ffffff hem=scallop p2=#f0b0cc
sky_robe robe #8cc4f4 #2c64b0 #ffffff t=gold g=#fff0a0 e=cloud band=wave cape=#4c90dc in=#f4faff hem=scallop p2=#ffffff
dream_robe robe #c8b0ec #5c4498 #fff8ff t=gold g=#ffb0e0 e=moon band=dot cape=#8c70cc in=#fff0fc hem=scallop stars=1 p2=#9c80d8
f8_cloud_robe robe #f8fbff #7898cc #ffffff t=gold g=#8ad4ff e=cloud band=wave cape=#c4dcf8 in=#ffffff fur=#ffffff hem=scallop p2=#c4dcf8
gaia_robe robe #8c7044 #3c2e18 #f4ecc4 t=bronze g=#8aff7a e=root band=leaf cape=#5c7438 in=#c8b074 hem=jag p2=#7c9448
hoshi_robe robe #3c4484 #1c2044 #fff4c8 t=gold g=#ffe48a e=star band=dia cape=#2c3468 in=#8c98dc hem=smooth stars=1 p2=#8c98dc
hanebito_robe robe #fbf8f0 #6c9cb8 #ffffff t=gold g=#6ad8f0 e=feather band=leaf cape=#b8dcec in=#ffffff hem=scallop capelet=feather p2=#a8d0e4
ancient_robe robe #7c5c3c #38281a #f4e8c0 t=bronze g=#5ae0c8 e=sky band=fang p2=#b89458
mermaid_dress gown #4cb8b8 #1f6478 #fff4f0 t=gold g=#ff9ab0 e=shell band=wave scale=1 p2=#a0ecd8 cape=0
pearl_robe robe #f4ecf0 #9c7cac #ffffff t=silver g=#fff4fc e=gem band=dot p2=#d4c0dc
aurora_robe robe #4cb49c #3c3c8c #f0fff8 t=silver g=#ff9ae0 e=spark band=wave p2=#8c6cd0
star_robe robe #34489c #1a2450 #fff2b8 t=gold g=#ffe06a e=star band=dia stars=1
moon_robe robe #d8d4ec #54549c #ffffff t=silver g=#ffe48a e=moon band=dot
seawitch_dress gown #5c2c7c #240e38 #b8f0d8 t=#5cc0a0 g=#6affb0 e=wave band=wave p2=#2c8c7c
fire_robe robe #c83c20 #64180e #ffe0a0 t=gold g=#ffc03a e=flame band=fang
frost_robe robe #9cd0f0 #38709c #ffffff t=#a8d4f0 g=#7af0ff e=flake band=dia
snow_robe robe #eef4fc #6c94c4 #ffffff t=#9cc0e8 g=#8ad8ff e=flake band=0 fur=#ffffff
coral_robe robe #e8687c #8c2c40 #fff0e4 t=gold g=#ffb0a0 e=shell band=wave
foxfire_robe robe #ec9c44 #38387c #fff4dc t=gold g=#6ad8ff e=flame band=fang
winter_goddess_robe gown #dcecfc #5478b8 #ffffff t=#a4c8f0 g=#a8f4ff e=flake band=dia capelet=1
holy_robe robe #f8f6ff #4474c4 #ffffff t=gold g=#4a9aff e=sky band=0
school_robe robe #2a2634 #14101c #c8a04c t=bronze g=#e8b84a e=0 band=0 open=1
jelly_robe robe #5cb8e8 #2c6ca4 #e8faff t=silver g=#8af0ff e=drop band=0
wizard_robe robe #54409c #2c1e5c #f4d88c t=gold g=#c08aff e=0 band=0 stars=1
r88_nb_kimono hak #eef6ff #7c9cd0 #ffffff t=silver g=#8af0ff e=flake hak=#b4d4f0 vest=#dcecfa
r88_nr_akatsuki coat #2a2230 #14101a #e05050 t=bronze g=#ff5a5a e=cloud band=fang cape=0 col=high
r88_fz_icedress gown #a4dcf4 #3c80b4 #ffffff t=#a8dcf4 g=#8af8ff e=flake band=dia p2=#e8faff cape=#c8ecfa in=#8ccae8 hem=jag
r88_da_yami robe #2c2440 #100c1c #a88cd8 t=#7c6ca8 g=#b06aff e=night band=fang cape=#1a1428 in=#4c3c70 hem=jag col=high p2=#4c3c70
r88_da_white robe #f6f2ec #8c6c4c #ffffff t=gold g=#ff6a5a e=sky band=fang cape=#ece4d4 in=#8c2c34 hem=split col=high p2=#a83840
r88_or_mantle robe #38304c #18121f #e04c5c t=gold g=#ff5a5a e=night band=fang cape=#241c30 in=#b42c3c hem=jag col=high p2=#a02c3c
r88_or_tsubasa robe #3c2c50 #1a1228 #d8b0f0 t=silver g=#d07aff e=feather band=0 cape=0 wings=#33284a,#20182f,#7c4cb8 p2=#6c4c8c
r88_lina_mantle coat #4c3454 #1f1424 #e8a04c t=gold g=#ff7a5a e=spark band=0 cape=#2c2034 in=#8c3c34 hem=jag pad=shellback k=#8c7c44
r88_oboro robe #7c8ca4 #3c4a5c #eef4fa t=silver g=#b0e0ff e=cloud band=wave cape=#a4b4cc in=#dce8f4 hem=wave
r88_cn_hakui coat #f4f6fa #8c98b0 #ffffff t=silver g=#7ac0ff e=0 band=0 shirt=#a83c4c
r88_dr_kakure coat #5c8c7c #2c4a40 #e8fff0 t=bronze g=#8affc0 e=0 band=0 cape=#4c7c6c in=#8cc4ac hem=scallop
r88_mr_penguin kigu #3c5c9c #1f3060 #ffffff t=gold g=#ffb03a
c15bf_fluff fur #f4f8ff #a8b8d8 #ffffff t=silver g=#8ad058 fur=#ffffff e=leaf
c15af_kigu kigu #5ab878 #2a6a48 #fff4c8 t=gold g=#ffb03a
fdf_suit kigu #5aa8ea #2c68b4 #ffffff t=gold g=#ff9a4a
c15df_kigu kigu #2c2438 #14101c #fff8ea t=silver g=#ff9a5a bones=1
c19ac_mantle trav #5c7488 #2c3c4c #e4f4f8 t=silver g=#8ce4f0 e=0 cape=#9cb8c8 in=#dceef4 hem=jag
c19bc_mantle trav #b85a30 #5c2c28 #ffd8a0 t=bronze g=#ffb45a e=0 cape=#e8843c in=#7c3830 hem=smooth
c18ac_mantle trav #46586c #243040 #e8e0cc t=bronze g=#a8d8e8 e=compass cape=#d8d0bc in=#8c9cac hem=wave
c17df_moufu trav #b8a8e0 #7464a4 #ffffff t=gold g=#ffd860 cape=#d8ccf0 fur=#ffffff
c18cf_gaitou trav #4c5870 #28304a #f4eede t=bronze g=#ffc868 e=0 cape=#f0ead8 in=#8ca0b4 hem=smooth
c18af_coat coat #d4ccb8 #7c7460 #ffffff t=bronze g=#8ca4b8 e=0 band=0
c17cf_kigurumi kigu #e8b478 #b06c48 #fff4d8 t=gold g=#ff6a7a
c17af_kigurumi kigu #a4bcb4 #5c7c7c #a8dc8c t=silver g=#ffb0a0
c16cf_kigurumi kigu #f0dcb4 #a8784c #ffffff t=silver g=#8ad4ff
// ── 道着 ──
c15as_gi gi #f8ecd4 #a8683a #ffffff t=bronze g=#ffb04a e=paw muf=#5aa868 trim=#5aa868 mon=paw
c15cs_gi gi #f8e8d0 #b8402c #fff8e8 t=gold g=#ffc84a e=swirl muf=#e8a03a trim=#b8402c mon=swirl
c18ds_gi gi #b8a078 #5c4a38 #f4ecd8 t=bronze g=#b8ec7c e=0 obi=#5c7c44 trim=#5c4a38 mon=leaf ate=#6c4c34
c18as_gi gi #c8c0ac #5c6470 #ffffff t=silver g=#8cc8d8 e=wave muf=#3c5068 trim=#3c5068 mon=wave
c18bs_gi gi #6c8494 #34485c #ffffff t=bronze g=#d8ecc0 e=wave muf=#d8d0bc trim=#d8d0bc mon=wave
c17cs_gi gi #6cb8f0 #2c5c9c #ffffff t=silver g=#ffe04a e=leaf muf=#ffffff trim=#ffffff mon=leaf
c17as_gi gi #4c7c50 #24442c #e4f4c0 t=silver g=#c8f07c e=leaf muf=#e8b04c trim=#c8f07c mon=leaf
c16ds_gi gi #2c3464 #141a3c #a8ffdc t=silver g=#7cffd4 e=paw muf=#4cc8a8 trim=#7cffd4 mon=paw
c15ds_gi gi #34488c #141c40 #a8c8ff t=silver g=#ffd848 e=moon muf=#6a90e8 trim=#8ad8f8 mon=moon
c11dt_prism_gi gi #f0f0fc #5c4ca8 #ffffff t=gold g=#8af0ff e=gem vest=#7c5cd0 trim=#ff8ac0 mon=spark hem=scallop
c11ct_scale_gi gi #2c5c68 #14303a #f0e4bc t=gold g=#ffe07a e=scale vest=#c8b070 trim=#f4e8c4 mon=scale
c10it_bridge_gi gi #dc8c3c #5c2c54 #fff4dc t=gold g=#ffd04a e=note muf=#7c3c78 trim=#fff0c8 mon=note pad=1
c10bt_bridge_gi gi #b8dcf0 #2c5890 #ffffff t=silver g=#8af0ff e=flake vest=#4c88c4 trim=#ffffff mon=flake fur=#ffffff
c10rt_vine_gi gi #5c8c3c #2c4420 #f0f0c0 t=bronze g=#ffb04a e=leaf muf=#8c5c2c trim=#d8d88c mon=leaf pad=1
c9dt_valley_gi gi #7cb48c #2c5c54 #f8fff0 t=gold g=#c8ff9a e=swirl muf=#e8f4d8 trim=#f4fce4 mon=swirl
c14as_gi gi #eef4fa #5a7ca8 #ffffff t=silver g=#c8f4ff e=drop muf=#a4c0e0 trim=#7a9cc8 mon=drop
c14ds_gi gi #e8dcc4 #4a5684 #fff4d8 t=gold g=#ffb84a e=lamp muf=#f0a83c trim=#5c6c98 mon=lamp
c12as_gi gi #f0f8f8 #246c84 #ffffff t=gold g=#5af0ff e=wave muf=#2c94ac trim=#2c94ac mon=wave
c9ct_scarab_gi gi #e4b44c #1c4c5c #fff4c8 t=gold g=#3ae0d0 e=sand vest=#1f6c7c trim=#fff0b8 mon=sand
c11bs_gi gi #d0c8ec #4c3484 #ffffff t=gold g=#ffe48a e=moon vest=#5c40a0 trim=#ffffff mon=moon
c11as_gi gi #2858a8 #122a54 #e0f8ff t=silver g=#8af0ff e=star muf=#8cc8f4 trim=#c8ecfc mon=star
c8rt_fire_gi gi #26406c #101e38 #b0f0ff t=silver g=#5ae0ff e=flame vest=#3c9ccc trim=#8ae4ff mon=flame hemf=blue
c10ds_gi gi #8c2c3c #341018 #ffe4a0 t=gold g=#ffd04a e=note vest=#d8a03c trim=#ffe0a0 mon=note
c8cl_wind_gi gi #6cc08c #2c6450 #ffffff t=silver g=#d0ff9a e=feather muf=#f4fcf0 trim=#ffffff mon=feather
c9cs_gi gi #3c3c80 #1a1a44 #fff0b0 t=gold g=#ffe06a e=star muf=#ffd86a trim=#ffe8a0 mon=star
c8bl_tide_gi gi #2c8c9c #124450 #f0ffff t=gold g=#8affea e=wave vest=#e4f8f8 trim=#d8f8f4 mon=wave
c8al_carpet_gi gi #8c2c5c #341c54 #ffe8b0 t=gold g=#3ae0d0 e=sand vest=#3c3c94 trim=#f0c04c mon=sand pad=1
c7il_peak_gi gi #e8eef8 #4c6494 #ffffff t=silver g=#8ae8ff e=mount vest=#6c88b8 trim=#8cacd8 mon=mount fur=#ffffff
c7sl_tide_gi gi #1f4c8c #0e2648 #e8f8ff t=gold g=#ffe48a e=moon muf=#4ca0d8 trim=#a8e0f8 mon=moon
c7t_temple_gi gi #4ca8b8 #1c5464 #ffffff t=gold g=#8affff e=drop vest=#f0f8f4 trim=#ffffff mon=drop
p6z_heart_gi gi #a03044 #34182c #ffe8c0 t=gold g=#ff7a9a e=clock vest=#4c3460 trim=#f4d08c mon=clock pad=1
tmd_polar_gi gi #f4f8fc #5c7c9c #ffffff t=silver g=#8ad8ff e=paw vest=#dce8f4 trim=#8cb4d4 mon=paw fur=#ffffff
p6r_twin_gi gi #38488c #1c2448 #fff0b8 t=gold g=#ff9ab0 e=twin vest=#c8506c trim=#ffe8a4 mon=twin
p6_ruin_gi gi #b49c6c #54402a #fff8dc t=bronze g=#5ae0c0 e=sky vest=#6c5844 trim=#f0e4bc mon=sky
f10k_wind_gi gi #4ca45c #1f4c34 #f4fff0 t=gold g=#c8ff8a e=leaf muf=#d8f4a8 trim=#e8fcc8 mon=leaf
cs_ember_gi gi #b43820 #3c1216 #ffd890 t=gold g=#ffb03a e=flame vest=#34202c trim=#ffb84a mon=flame hemf=fire pad=1
c7i_snow_gi gi #b89c7c #54402e #ffffff t=bronze g=#8ad8ff e=paw vest=#8c6c4c trim=#f8f0e4 mon=paw fur=#fff8ec
c7s_island_gi gi #f0b44c #2c7c84 #fff8e0 t=bronze g=#5af0e0 e=shell muf=#2c9ca0 trim=#fff0c8 mon=shell
p6_kodai_gi gi #5c7c44 #2c3c20 #f0ecc4 t=bronze g=#ffb04a e=leaf muf=#a88c54 trim=#d8d49c mon=leaf
et_earth_gi gi #a86c3c #44281a #f8e4b8 t=gold g=#8aff7a e=mount vest=#5c7440 trim=#f0d49c mon=mount pad=1
golden_gi gi #f0c850 #8c3420 #fffbe0 t=gold g=#ff5a4a e=coin vest=#b03c2c trim=#fffbe0 mon=coin
hayabusa_gi gi #4c5470 #20263a #f8f4e4 t=silver g=#ffd04a e=feather muf=#c83c38 trim=#e8e4d4 mon=feather
yokaze_gi gi #2c3468 #141a38 #c8d8ff t=silver g=#8ac8ff e=swirl muf=#7c9ce8 trim=#a0b8f4 mon=swirl
r88_rm_china gi #c83434 #2c3c5c #ffffff t=gold g=#ffd84a e=0 trim=#f0c04c frog=1
r88_db_suit gi #2c3c7c #1c2448 #ffffff t=gold g=#ffd04a e=0 trim=#e8d8a0 pad=1
r88_cn_karate gi #f8f8fc #2c2838 #ffffff t=silver g=#8ac0ff e=0 trim=#dcdcec obi=#241f2c
r88_cn_kyogoku gi #f4f0e8 #241f2c #ffffff t=silver g=#ffd04a e=0 trim=#c8bca8 obi=#8c2028
f7_scale_gi gi #2c7c5c #143c30 #f8ecb8 t=gold g=#ffb04a e=dragon trim=#e8c868 mon=dragon scale=1 pad=1
windcut_gi gi #5cb0a4 #245850 #f8fffa t=silver g=#d0ffe0 e=swirl muf=#f0f8f0 trim=#e4fcf0 mon=swirl
stream_gi gi #3c80c4 #1c4070 #f0fcff t=silver g=#8af4ff e=wave trim=#d4f0fc mon=wave
shinobi_garb gi #34344c #1a1a2a #b8bcd8 t=iron g=#c83c4c e=0 trim=#54547c muf=#a02c3c long=1
flame_haori haori #2c2838 #1a1622 #f4ecdc t=gold hc=#f4ecdc hemf=fire mon=flame monc=#c8482c under=#2c2838
sandstorm_gi gi #d0a05c #6c4824 #fff4d8 t=bronze g=#5ad8c8 e=0 trim=#f4e4bc muf=#a87440
gravity_gi gi #d87030 #24305c #fff4d8 t=silver g=#8ac8ff e=0 trim=#24305c weights=1
snow_gi gi #e8f0f8 #6484b0 #ffffff t=silver g=#8ad8ff e=0 trim=#8cb0dc fur=#ffffff
wave_gi gi #2c6cbc #163a6c #ecfaff t=silver g=#8ae8ff e=0 trim=#e4f6ff mon=wave
dragon_gi gi #c83c38 #54181c #ffe4a0 t=gold g=#ffd04a e=0 trim=#f0c04c mon=dragon
martial_gi gi cloth cloth #f4f2f6 t=bronze g=#8a90a4 e=0
r88_yh_gakuran school #3c7c54 #1c3c28 #e8d8a0 t=gold
r88_rm_akane_gi gi #f4ecd8 #6c4c3c #ffffff t=bronze g=#ff8a9a e=0 trim=#e0a8b0 obi=#2c2430
r88_nr_orange school #e87c2c #24304c #ffffff t=silver jump=1
r88_nr_tights gi #3c8c4c #205034 #f0ecc0 t=bronze g=#ffb04a e=0 trim=#e8963c long=1 obi=#c83c34
r88_db_kamegi gi #e8802c #28346c #fff4dc t=bronze g=#ffd04a e=0 trim=#28346c mon=shield obi=#28346c
r88_op_vest tunic #c8342c #3c4c7c #fff0c8 t=gold open=1
r88_ks_kimono hak #b83434 #6c2024 #ffffff t=silver g=#ffd04a hak=#f0ecf0
r88_ks_aku haori #f4f2ee #2c2838 #ffffff t=silver hc=#f4f2ee mon=claw under=#e8e0d4
r88_ab_kinagashi hak #f4f2ee #8c94a8 #ffffff t=silver g=#8ab8ff hak=#e0e2ea
// ── だれでも 着られる 服・マント ──
c11bf_coat coat #8c5c30 #40281a #ffe8b0 t=gold g=#ffb83a e=lamp band=dot cape=#6c4424 in=#e8a83c hem=smooth fur=#e8d0a0
r88_rokkon trav #3c3050 #181224 #e8e0f4 t=gold g=#c06aff e=swirl cape=#201830 in=#6c4c98 hem=wave
r88_ks_mantle trav #3c4460 #1c2236 #ffffff t=gold g=#ff5a5a e=claw cape=#f4f4fa in=#b03038 hem=smooth pad=dome k=#c8ccd8 col=high
c14bs_cloak trav #5ca048 #28522a #f4ffd8 t=gold g=#ffe06a e=leaf cape=#3c8a3c in=#b8e07a hem=scallop band=wave
c15as_cloak trav #a8c858 #4c6a2a #f8ffd0 t=bronze g=#ffe06a e=leaf cape=#78a83c in=#e0f09a hem=jag band=wave
c7t_star_mantle trav #3c8cb0 #1a4860 #f0ffff t=gold g=#8af4ff e=star cape=#2c6cac in=#8ce0ec hem=scallop stars=1 band=wave
p6z_pend_mantle trav #6c4c34 #30201a #fff0c4 t=gold g=#8ae0ff e=clock cape=#4c3468 in=#d8ac54 hem=smooth band=dia
pz_night_dress gown #22307c #0e1640 #e8ecff t=silver g=#ffe48a e=moon band=dot p2=#5c70c8 cape=0 stars=1
tmd_mirage_mantle trav #b88cc8 #5c3c74 #fff0e0 t=gold g=#8affe8 e=swirl cape=#d8a4c0 in=#8cc8d8 hem=wave band=wave
p6r_sunwool_mantle trav #d8944c #6c4020 #fff8e4 t=gold g=#ffe06a e=sky cape=#f0c06c in=#fff4dc hem=scallop fur=#fff4dc
p6_chrono_mantle trav #3c5488 #1c2a4c #fff0c0 t=gold g=#8af0ff e=clock cape=#2c4478 in=#c8a44c hem=smooth band=dia
ar_legend_mantle trav #a83030 #4c1218 #fff0c8 t=gold g=#ffd84a e=crown cape=#b8242c in=#f0c850 hem=smooth fur=#fff8f0 band=dia pad=epaulet
f10_sand_mantle trav #c89c5c #6c4c28 #fff8e0 t=bronze g=#5ae0d8 e=clock cape=#dcb070 in=#8c5c34 hem=wave band=fang
gift_sandwind_cape trav #4c7c9c #223c50 #fff4d4 t=bronze g=#ffb84a e=compass cape=#e0b468 in=#c85c3c hem=split band=fang
cs_storm_mantle trav #4c5c80 #222c44 #f0f4ff t=silver g=#ffe45a e=feather cape=#5c74a4 in=#d0dcf4 hem=jag wings=0 capelet=feather
sg_legend_cape trav #7c3ca0 #381850 #fff0c0 t=gold g=#ff7a5a e=dice cape=#a04cc8 in=#ffd86c hem=scallop band=dia
fortune_cape trav #2c6c48 #123826 #fff0b0 t=gold g=#ff5a6a e=coin cape=#1c5c3c in=#f0c850 hem=smooth band=dia fur=#fffbe8
rainbow_cape trav #f0ecf8 #6c5ca8 #ffffff t=gold g=#ffe06a e=spark cape=#e05c7c m2=#3c8cd8 in=#ffe07a hem=scallop band=dot
p6_kodai_mantle trav #6c7c4c #303c20 #f4ecc4 t=bronze g=#ffb04a e=leaf cape=#4c6c34 in=#a88c54 hem=jag
dealer_vest suit #a82038 #3c0c18 #ffffff t=gold vest=1 bow=#1c1824 e=heart
pz_night_tux suit #f6f4f0 #2c3c8c #ffffff t=gold bow=#2a3a8a pants=#2a2a3a
nocto_star_cloak trav #342c50 #16101f #d8ccff t=silver g=#ffe48a e=star cape=#1c1630 in=#6c4cb0 hem=jag stars=1 col=high
shiraha_mantle trav #6c94b0 #2c4c64 #ffffff t=gold g=#8ae4ff e=feather cape=#f6f8fc in=#a8d0e8 hem=scallop capelet=feather
dawn_cloak trav #7c3c6c #381a3c #ffe8c4 t=gold g=#ffd84a e=dawn cape=#e8785c in=#7c3c84 hem=scallop
shade_cloak trav #34304c #14121f #b8b0d8 t=iron g=#a07aff e=night cape=#201c30 in=#4c4470 hem=jag col=high
kumo_hagoromo robe #f4f8ff #8ca8d8 #ffffff t=gold g=#a8e0ff e=cloud band=wave cape=#d8e8fc in=#ffffff hem=scallop slim=1 p2=#b0ccf0
hoshizukiyo_mantle trav #3c4c84 #1a2448 #fff4c4 t=gold g=#ffe48a e=star cape=#1f2c64 in=#5c74c8 hem=smooth stars=1
little_prince_cape trav #3c9c7c #1c4c40 #fff4c0 t=gold g=#ffd84a e=star cape=#2c5cb0 in=#d83c4c hem=smooth stars=1 pad=epaulet
pz_medal_mantle trav #5c3490 #281448 #fff0c0 t=gold g=#ff6a9a e=coin cape=#7440bc in=#f0c04c hem=smooth fur=#fff8f0
r88_fukyo plate #4c3c7c #20183c #ffffff k=#b8a8c8 p2=#6c5c98 t=bronze g=#8affe8 e=note pad=dome cape=0 hip=1
r88_iy_hinezumi hak #c83830 #6c1818 #ffffff t=gold g=#ffd04a hak=#b03028 e=flame
r88_nr_haori haori #2c4468 #142236 #ffffff t=silver hc=#f8f4ec hemf=fire mon=flame monc=#c8482c under=#26405c
r88_db_turban trav #6c4c8c #34204c #ffffff t=silver g=#8ac8ff e=0 cape=#f4f2f8 in=#a49cc0 hem=smooth pad=pads k=#f4f2f8
r88_op_raid suit #2c2838 #14101c #e0b04c t=gold tie=#e0b04c cape=#e0a83c in=#8c5420 hem=smooth
r88_cn_kuro coat #2c2a34 #14121a #8c8ca4 t=silver g=#8a90b0 e=0 band=0
r88_kt_suit suit #f4f4fa #5c4488 #ffffff t=silver tie=#c83c4c cape=#f4f4fa in=#6c4ca0 hem=smooth
r88_hg_coat coat #c02c30 #54121a #f0e8e0 t=silver g=#ffd04a e=0 band=0 shirt=#2c2838 cape=0 mon=ring
r88_pk_chokki trav #c86c34 #5c2c18 #fff0c8 t=bronze g=#8ad8ff e=shield cape=0 pad=dome k=#d89c54
r88_sf_suit suit #54684c #2c3828 #ffffff t=gold tie=#b03c3c vest=#6c8060
r88_sf_dress gown #34243c #140c1a #e8b0b8 t=gold g=#ff4a6a e=heart band=leaf p2=#8c2c44 cape=0
r88_or_cloak trav #5c5c7c #28283c #ffffff t=silver g=#ffe07a e=twin cape=#f4f4fa m2=#2c2838 in=#2c2838 hem=split
r88_os_suit suit #4c5c94 #222c50 #ffffff t=gold bow=#c83444 check=1
r88_os_mantle trav #5c3c8c #281844 #ffffff t=gold g=#ff7a9a e=0 cape=#3c2468 in=#d0488c hem=scallop col=high
cloud_mantle trav #6c9cc8 #2c4c74 #ffffff t=silver g=#a8e4ff e=cloud cape=#e4effa in=#ffffff hem=scallop fur=#ffffff
whirl_clothes tunic #2c84b0 #144860 #ecfcff t=gold swirl=1 muf=#8cd8ec
ar_genie_cape trav #5c3c9c #281a4c #ffe8b0 t=gold g=#3ae0d0 e=lamp cape=#3c5cc0 in=#d8a03c hem=wave
kid_mantle suit #f4f4fa #3c4c84 #ffffff t=silver tie=#c83c4c cape=#f0f2fa in=#8c94bc hem=smooth
nekketsu_jersey jersey #c8242c #4c1018 #ffffff
magic_carpet trav #8c3c5c #3c1a30 #ffe8b0 t=gold g=#3ae0d0 e=sand cape=#a83048 in=#2c4c8c hem=fringe band=dia
water_hagoromo robe #a0dcec #2c7ca4 #ffffff t=silver g=#8affff e=drop band=wave slim=1 capelet=1
pegasus_clothes trav #e8eef8 #5c7cb4 #ffffff t=gold g=#8ad0ff e=feather cape=#f4f8ff in=#a8c8f0 hem=scallop capelet=feather
invisible_cloak trav #5c6880 #2c3448 #e8f0fa t=silver g=#c0e0ff e=0 cape=#8c9cb4 in=#c8d8e8 hem=scallop
r88_naga_spike trav #3c2c50 #181020 #e0c0f0 t=gold g=#ff6a9a e=0 cape=#2c1c3c in=#8c2c5c hem=jag pad=spike k=#54485c horn=#e8e0d0
r88_km_ichimatsu haori #2c2838 #1a1622 #ffffff t=silver hc=lattice under=#2c2838
c16af_half haori #ff8a3a #8c3a20 #fff0c8 t=gold g=#ffd84a hc=#7cc4f4 m2=#ff9a3a sl2=1 trimh=#ffffff under=#ffffff
c16bf_hanabi haori #cfe8fc #4a6cb0 #ffffff t=silver g=#8ae0ff hc=#2c2a5c m2=#dceefc sl2=1 trimh=#ffd84a mon=orbit under=#ffffff
r88_km_katami haori #2c2838 #1a1622 #ffffff t=silver hc=#8c2c3c m2=#3c7c5c under=#2c2838
r88_km_uroko haori #2c2838 #1a1622 #ffffff t=silver hc=uroko under=#2c2838
r88_km_chou haori #2c2838 #1a1622 #ffffff t=silver hc=#f0e4f4 mon=leaf under=#2c2838 trimh=#8c5cb4
r88_km_taifuku school #2c2a36 #16141e #ffffff t=silver belt=#f0ecf0
r88_op_justice coat #f4f6fc #2c4480 #ffffff t=gold g=#5a9aff e=0 band=0 shirt=#3c5ca0 pad=epaulet mon=shield
r88_cn_jacket suit #2f5cb4 #1c3468 #ffffff t=gold bow=#d02c34 pants=#8c94a4
r88_cn_apron apron #8c5c3c #40281a #ffffff ap=#3c7c5c
r88_sm_fuku sailor #f8f8fe #2c4c9c #ffffff
r88_hg_apron apron #f0f0f4 #6c5c54 #ffffff ap=#d8d8e4
c14d_t_apron apron #fff4e4 #6c5040 #ffffff ap=#f0a03a g=#e8506a
c18df_maekake apron #8ca0a8 #44525c #ffffff ap=#f4efe0 nui=1
c19af_maekake apron #8a9a6c #4a4632 #ffffff ap=#c8b084 tane=1
c19bf_maekake apron #6c7a94 #3a4258 #ffffff ap=#ece6d8 yado=1
c19bf_gaitou gaitou #eceaf2 #6c6a8c #ffffff
c18bf_maekake apron #7c8c94 #3c4854 #ffffff ap=#5c6c5c g=#c8503c fuda=1
r88_hg_suit suit #f4f4f8 #b8bccc #ffffff t=silver tie=#6c3c84
r88_fz_mantle trav #6c3c70 #2c2c54 #ffffff t=gold g=#ff9ac0 e=leaf cape=#a83878 in=#4c2c5c hem=scallop capelet=1
r88_mr_cape tunic #3c6cb4 #1f3868 #ffffff t=gold cape=#ffd84a in=#e8a03c hem=scallop
r88_pk_uniform school #f0f0f6 #b8bcd0 #ffffff t=silver belt=#2c2a36 mark=#c8303c
c14bf_happi haori #d8342c #7a1620 #ffffff t=silver hc=#2a62d8 mon=orbit under=#fff8ec short=1
r88_ab_happi haori #2c3c64 #16203a #ffffff t=silver hc=#2c4484 mon=drop under=#f0ece4 short=1
desert_garb trav #e4cc9c #8c6c3c #ffffff t=bronze g=#5ad8c8 e=0 cape=#d0ac70 in=#a87c48 hem=wave
pz_stardust_dress gown #3c60dc #1c2c74 #fff8d0 t=gold g=#ffe06a e=star band=dot stars=1
pz_star_cape trav #34468c #1a2450 #fff0b8 t=gold g=#ffe06a e=star cape=#1f2c64 in=#5c70c0 hem=smooth stars=1
silver_coat coat #dce4f0 #5c7098 #ffffff t=silver g=#8ac8ff e=0 band=0 fur=#ffffff
fur_coat fur #8c6440 #4c301e #f4e4c8 t=bronze fur=#f0dcb8
mammoth_fur fur #7c4c30 #3c2216 #e8c898 t=bronze fur=#a8744c tusk=1
starry_cloak trav #3c4c8c #1c2448 #fff0b0 t=gold g=#ffe48a e=star cape=#24306c in=#4c64b0 hem=smooth stars=1
sg_start_vest haori #f0ece4 #3c5ca0 #ffffff t=silver hc=#d8443c mon=star under=#f0ece4 short=1
sailor_clothes sailorman #f6f8fc #2c4c8c #ffffff t=gold
chain_mail chain #6e4a34 #38241a #ffffff
pz_tuxedo suit #26222e #14101c #ffffff t=silver bow=#c41a2a
leather_armor leather #8e5a30 #5a3620 #e8d8b8
wind_clothes tunic #4ec2a6 #2a6c5c #f0fff8 t=silver muf=#e8f8e8
suit suit #34405e #1c2438 #ffffff t=silver tie=#c83a3a
travel_clothes trav cloth #4a3020 #efe4cc t=bronze g=#d6a02e e=0 cape=#7a5434 in=#4a3020 hem=smooth
battle_suit keep
leopard_shirt leopard
r88_mr_overall overall #3c64b4 #203868 #ffffff t=gold sh=#c8403c
r88_3b_seifuku school #2c2a36 #16141e #ffffff t=gold
r88_sk_uniform suit #3c4468 #202640 #ffffff t=gold tie=#a83c44 pants=#6c7084
cloth tunic cloth #4a3020 #efe4cc t=gold
`);

// かぶと・ぼうし。helm: k 板 p2 2まいめ t ふち g 宝石 e 額の しるし top てっぺん side 両わき（wing horn fin crystal gear leaf star none） c とさかの 色 sh 形（point とがり / block 四角 / kabuto 武者）
//   hat: a ぬの b おび  d かざり  br つば（0 なし） ／ ほかは HATS を みる
export const HEAD = parse(`
// ── かぶと ──
c15as_helm helm k=#c8b48c p2=#7a6a48 t=bronze g=#ff8a4a e=mount top=blade side=horn c=#fff0d0
c18ds_helm kinomi a=#9c6c40 b=#d8b070 c=#7cae4c
c18df_su subo a=#a8845c b=#ece6d8
c19af_kanmuri kusawa a=#6f9a4a b=#a8b85c
c19af_ooba ooba a=#5c9458 b=#3c6c44
c19bf_entotsu entotsu a=#b86440 b=#4c4854
c18as_helm helm k=#8c9cac p2=#465668 t=bronze g=#ffd890 e=eye top=ridge side=fin c=#a06c48
c18bs_helm helm k=#8ca4a8 p2=#5c4c44 t=bronze g=#a8f0e0 e=eye top=ridge side=fin c=#4c94a8
c17cs_helm helm k=#a48ae8 p2=#e87c8c t=gold g=#5ad8f0 e=leaf top=feather side=wing c=#ffb04c
c17as_helm helm k=#a4ccc0 p2=#5c7c80 t=silver g=#8affc8 e=leaf top=nest side=wing c=#b08050
c16ds_helm helm k=#4c5c8c p2=#283860 t=silver g=#f0ff7c e=star top=crest side=fin c=#a8e060
c16as_helm helm k=#d4eefc p2=#6cb0e4 t=silver g=#8af0ff e=flake top=ice side=crystal c=#b8ecff
c15ds_helm helm k=#a898dc p2=#5c4c94 t=bronze g=#ffd84a e=scale top=crest side=fin c=#f0a050
c10wt_quiet_helm helm k=#3c3c50 p2=#24243a t=silver g=#8a7aff e=moon top=blade side=fin c=#5c4c9c
c10it_cloud_helm helm k=#eef4fc p2=#8cb4e4 t=gold g=#8ad4ff e=cloud top=feather side=wing c=#ffffff
r88_dq_tenku_helm helm k=#e6f0f8 p2=#4a94d8 t=gold g=#5affb0 e=sky top=blade side=wing c=#4a94d8
c10rt_road_helm helm k=#b89464 p2=#5e4c3c t=bronze g=#5ad8c0 e=compass top=crest side=none c=#8c4a2a sh=block
c14as_helm helm k=#e6eef6 p2=#9ab8d6 t=silver g=#c8f4ff e=drop top=crest side=fin c=#9ab8d6
c14ds_helm helm k=#dce2f0 p2=#8c98c0 t=silver g=#ffb84a e=lamp top=crest side=fin c=#f0a83c
c12as_helm helm k=#dcebf0 p2=#2c8cb0 t=gold g=#5af0ff e=wave top=wave side=fin c=#2c8cb0
c9ct_upside_helm helm k=#3c3470 p2=#e4c878 t=gold g=#ff9ae0 e=crown top=crowndown side=horn horn=#f0e0b0 c=#6c3c94
c11ds_helm helm k=gold p2=#fff0cc t=gold g=#ff8a3a e=lamp top=flame side=none c=#ff9a3a
c11cs_helm helm k=#c0ae7c p2=#3c6272 t=gold g=#7af0e0 e=door top=crest side=none c=#2a6070 sh=block
c11bs_helm helm k=#dcd6f0 p2=#7c5cb4 t=gold g=#ffe48a e=0 top=moon side=wing c=#6844a4
c11as_helm helm k=#3474bc p2=#15406e t=gold g=#8af0ff e=star top=star side=fin c=#9af0ff
c8rt_moon_helm helm k=#2c3060 p2=#8c94c8 t=silver g=#fff2a0 e=0 top=moon side=horn horn=#dcdcf0 c=#5c64a8
c10cs_helm helm k=#9062c8 p2=#4c2c7e t=gold g=#ffb0f8 e=spark top=blade side=horn horn=#ecd8ff c=#6c2a9c
tmd_silver_dragon_helm helm k=#e2e8f2 p2=#8c9cc4 t=silver g=#6ac8ff e=dragon top=spines side=horn horn=#ffffff c=#6ca0dc scale=1
c10bs_helm helm k=#eef2fa p2=#2f66c4 t=gold g=#6ad0ff e=shield top=crest side=none c=#2f66c4
c8ct_iron_helm helm k=#464858 p2=#262734 t=iron g=#ff4a3a e=shield top=blade side=horn horn=#6c7084 c=#8a1c28 sh=block
c10as_helm helm k=#dde0ea p2=#b84038 t=gold g=#ffd84a e=twin top=crest side=none c=#b43a34 c2=#34559e
c8bt_temple_helm helm k=#3f94a4 p2=#e4d6aa t=gold g=#6affd8 e=shell top=shell side=fin c=#e4d6aa
c9bs_helm helm k=iron p2=#4c5c90 t=silver g=#ffe48a e=0 top=star side=none c=#4c5c90
c8al_sultan_crown turban a=#fbf4e4 b=#a01c36 t=gold g=#ff4a5a big=1 plume=#3ca06c crown=1
c7il_keeper_helm helm k=#4e9ecc p2=#d4eefa t=#9cd0ec g=#8affff e=dragon top=spines side=horn horn=#e8f8ff c=#d4eefa scale=1
c7sl_lamp_helm helm k=#e8e4dc p2=#c83c3c t=gold g=#ffd84a e=lamp top=lamp side=none c=#c83c3c sh=block
c7t_coral_helm helm k=#f0b8a8 p2=#c84c5c t=gold g=#8affe8 e=shell top=coral side=coral c=#e4586c
p6z_cog_helm helm k=gold p2=bronze t=gold g=#5ae0ff e=0 top=gear side=gear c=#d8902c
c10gt_flower_hat flower a=#c83c2c b=#6c2c1c p=#ff7a2a p2=#ffc83a leaf=#4c7c34 g=#ffe06a
c9dt_echo_hat hat a=#6474c4 b=#2a2a5e t=silver g=#ffc4ee d=note tip=1
p6r_night_helm helm k=#24346c p2=#8c9ce0 t=gold g=#ffe06a e=star top=moon side=star c=#5c6cc0 stars=1
c9at_owl_hat beast a=#6c5444 b=#e8d4b0 ears=tuft eyes=#ffc83a beak=1
c9bt_moss_hat hat a=#4c7c44 b=#2a4424 t=bronze g=#b8ff7a d=moss soft=1
c11bf_hood cowl a=#3c3450 b=#8c5c9c t=bronze g=#ffb84a
tmd_ember_helm helm k=#54343c p2=#c8482c t=gold g=#ffc03a e=flame top=flame side=none c=#ff7a2a
c8rt_last_hat wizard a=#3c2c74 b=#7c5cc4 t=gold g=#8ae0ff e=clock
c10ds_hat hat a=#8c2c3c b=#e8b84c t=gold g=#ff8a5a d=note feather=#ffe0a0
p6_ruin_helm helm k=#a49c8c p2=#6c6458 t=bronze g=#5ae0c0 e=sky top=tower side=none c=#7c7464 sh=block tex=stone
c8cl_star_hat wizard a=#2c3c84 b=#e8c860 t=gold g=#ffe06a e=star
fdf_horns horns a=#ffd23c t=gold small=1
fdf_mill propeller a=#ff5a50 b=#ffe070 t=gold
fdf_kurohat fedora a=#2a2238 b=#a8303c t=gold tall=1
fdf_raihelm helm k=#26263c p2=#3c3e64 t=gold g=#ffe060 e=flame top=spikes side=horn horn=#ffd04a c=#4a4e80
fdf_ears beast a=#6ab4f0 b=#ffffff ears=point
c15bf_leaf leafone a=#4aa040 b=#b8e884
c15bs_hat hat a=#d8b868 b=#4aa0c8 t=gold g=#8ae0ff d=feather soft=1
c15cf_zukin leaf a=#5cb048 b=#a8e070 t=bronze g=#ffd84a big=1
c15cf_acorn acorn a=#a8703c b=#e8b878
c15df_jaw dinohood a=#8a78c8 b=#f0a050
c15df_dig hat a=#d8bc84 b=#7a5430 t=bronze g=#8ae0d0 d=0 soft=1
c15df_crown flower a=#6cbc50 b=#3c8a48 p=#ffb0c8 p2=#fff8e0 leaf=#5cb048 g=#c8fcff
c15cf_captain captain a=#2c7484 b=#f4e4cc t=gold g=#ffd048 e=fish plume=#ffd8dc
c16af_towel tenugui a=#ffffff b=#4a8ae0
c16af_oke okehat a=#dca464 b=#f0c040
c16df_kinoko kinokohat a=#e86aa8 b=#fff0a8 lit=1
c16cf_kasa kinokohat a=#7ca4dc b=#ffffff
c16af_tsurara crown t=silver pm=#c8ecff g=#6ad0ff g2=#ffffff peak=ice e=flake
c17df_boushi cap a=#5c7c84 b=#7cb860 t=silver d=star
c17cf_boushi cap a=#3c6cc4 b=#ffc04c t=gold d=wing
c18cs_hat wizard a=#3c4860 b=#d8b070 t=bronze g=#ffb84a e=lamp bend=1
c17bf_boushi wizard a=#5c6cc4 b=#ffffff t=gold g=#ffe06a e=star bend=1
c15as_hat eggshell a=#fff8e8 b=#8ac8b0
c15af_hood dinohood a=#5ab878 b=#ff9a5a
c15af_star starfish a=#ff8a5a b=#ffe0b0
c14bs_hat wizard a=#4c9c3c b=#b8e07a t=gold g=#8af04a e=leaf bend=1
c9cs_hat wizard a=#6a3c8c b=#ffd86a t=gold g=#ffe06a e=star bend=1
pz_star_crown crown t=gold g=#6ac8ff g2=#ffe06a peak=star e=star
c8bl_shell_crown crown t=gold pm=#f8dcd0 g=#5affe0 g2=#ffffff peak=shell e=shell
c8at_palace_turban turban a=#f8f0e0 b=#2c3c94 t=gold g=#3ae0d0 big=1 plume=#ffffff
cs_gale_helm helm k=#d8e8f0 p2=#5c9cc0 t=silver g=#c8ff9a e=swirl top=feather side=wing c=#6cc0a0
c7it_bear_hat beast a=#f4f6fa b=#ffffff ears=round
pz_casino_crown crown t=gold g=#ff3a4a g2=#3ac86a peak=spire e=heart cap=#8c1c34
f10_gear_helm helm k=steel p2=#d8902c t=gold g=#ff7a2a e=gear top=gear side=none c=#d8902c
c7st_gull_hat hat a=#f4f8fc b=#3c7cc0 t=silver g=#8ad8ff d=star feather=#ffffff feather2=#9cc4e4
tmd_ice_king_crown crown t=#a8d4f4 pm=#d8f4ff g=#4ac8ff g2=#a8f0ff peak=ice e=flake
c7t_lotus_hat flower a=#f8c8dc b=#4c9c6c p=#f49cc0 p2=#fff0f6 leaf=#4c9c6c g=#ffe06a lotus=1
c7l_kingdom_crown crown t=gold g=#3ac87a g2=#ffffff peak=leaf e=leaf cap=#2c7a48
tmd_sun_king_crown crown t=gold g=#ff7a2a g2=#ffe06a peak=sun e=sky
pz_medal_gold_crown crown t=gold g=#b04aff g2=#ff6a9a peak=spire e=coin cap=#5c2c94
c7i_snow_helm helm k=#e2eaf4 p2=#5c7cb4 t=#8cb0dc g=#8ae8ff e=flake top=ice side=none c=#a8dcf8 fur=#ffffff
c7s_island_helm helm k=#7c94a8 p2=#d4dce4 t=bronze g=#5affe0 e=claw top=fin side=teeth c=#5c7c98 horn=#ffffff
p6t_spring_hat hat a=#7c4c34 b=#e8c06c t=gold g=#8ae0ff d=gear soft=1
p6r_dust_hat hat a=#34408c b=#e8d08c t=silver g=#ffe06a d=star soft=1 stars=1
c7_kingdom_helm helm k=silver p2=#328e4e t=gold g=#5ae08a e=shield top=crest side=none c=#2e8a4a
p6_clock_crown crown t=gold g=#8ae0ff g2=#ffe8b0 peak=spire e=clock
p6_kodai_helm helm k=#b69e60 p2=#6e3e2c t=bronze g=#5ae0b0 e=sky top=crest side=leaf c=#a8482c
p6_leaf_hat leaf a=#4c8c3c b=#8cc058 t=bronze g=#ffb04a big=1
cs_tide_crown crown t=#7cc8ec pm=#2c94c8 g=#6afff0 g2=#e0faff peak=wave e=wave
cs_alch_crown crown t=silver pm=#4c4460 g=#2c2438 g2=#f4ecff peak=leaf e=gem
dragon_helm helm k=#3c945c p2=#22603c t=gold g=#ffb04a e=dragon top=spines side=horn horn=#ece4c8 c=#c8402e scale=1
akatsuki_helm helm k=#cc6440 p2=#f0c274 t=gold g=#ffe06a e=dawn top=sun side=none c=#f0c274
ar_prism_crown crown t=gold g=#ff5a8a g2=#5ad8ff peak=spire e=gem rainbow=1
sugoroku_crown crown t=gold g=#3c8cff g2=#ff5a5a peak=leaf e=dice cap=#7c3ca0
valkyrie_helm helm k=#e8ecf4 p2=#8cb0dc t=gold g=#5ac8ff e=feather top=none side=wing c=#ffffff big=1
et_earth_crown crown t=bronze pm=#a87c4c g=#7aff6a g2=#ffb04a peak=leaf e=leaf
senrigan_helm helm k=#c8ccd8 p2=#5c4c8c t=gold g=#5affe0 e=eye top=blade side=fin c=#5c4c8c
star_helm helm k=#4458a8 p2=#33449a t=gold g=#ffe27a e=0 top=star side=none c=#5a70c8
c7i_snow_hat knit a=#d84c5c b=#ffffff pom=#ffffff
r88_dq_roto_helm helm k=#3f62c4 p2=gold t=gold g=#ff5a4a e=dawn top=none side=wing c=#a82a3a
r88_dq_mk_helm helm k=#cfd6e6 p2=#8c9ac0 t=silver g=#ffd84a e=coin top=crowntop side=none c=#e8b83c
r88_pk_gotsugotsu helm k=#b07c54 p2=#6c4830 t=bronze g=#ffd04a e=0 top=spikes side=horn horn=#ece0c4 c=#ece0c4 tex=stone
sand_king_helm helm k=#e2c07c p2=#2c6c9c t=gold g=#ff6a4a e=sand top=none side=drape c=#2c6c9c
light_helm helm k=#f6ecc8 p2=#f0ce78 t=gold g=#fff8c0 e=sky top=blade side=wing c=#ffffff
c19as_hat straw a=#d8b868 b=#6c8c4c big=1 fl=#f0e4b8
c19bs_hat mimiate a=#8c6a50 b=#f4eee2
c7s_island_hat straw a=#ecc86c b=#2c9ca0 big=1 fl=#ff7a5a
c7_kingdom_hat flower a=#4c9c5c b=#2c6c3c p=#f8d0e0 p2=#ffffff leaf=#3c8c4c g=#ffe06a lotus=1 lily=1
p6_kodai_hat leaf a=#6c9c44 b=#a8c868 t=bronze g=#ffb04a
f7_tide_helm helm k=#6cb4cc p2=#2c6c94 t=silver g=#8afff0 e=drop top=wave side=fin c=#e8faff
et_tree_hat leaf a=#3c7c3c b=#7cb44c t=gold g=#ffd04a big=1 bark=#7c5434
platinum_helm helm k=platinum p2=#8c8cb0 t=gold g=#9ab8ff e=shield top=crest side=wing c=#54508c
hundred_eye_helm helm k=#5c4c6c p2=#2c2438 t=bronze g=#ffe04a e=eye top=eyes side=horn horn=#c8b8a0 c=#8c5c9c
mem_star_crown crown t=silver g=#6a8aff g2=#ffe48a peak=star e=star
gambler_hat fedora a=#2c2434 b=#a82038 t=gold card=1
shiraha_hat hat a=#f8f8f4 b=#6c9cc0 t=gold g=#8ae4ff d=0 feather=#ffffff feather2=#c8e0f0 soft=1
pz_jewel_tiara tiara t=silver g=#ff5ab0 g2=#8ae0ff side=crystal front=plate
f8_star_hat hat a=#e8d4a0 b=#3c5ca0 t=gold g=#ffe06a d=star stars=1 soft=1
bunny_band bunny a=#fcf8fc b=#f4a8c0
sg_thunder_band band a=#ffd83a b=#c89020 t=gold e=bolt g=#ffffff
hoshi_hood cowl a=#3c4484 b=#8c98dc t=gold g=#ffe48a stars=1
earth_helm helm k=#a07a50 p2=#5c7440 t=bronze g=#8aff7a e=leaf top=crest side=none c=#5c7440 tex=stone
lost_crown crown t=gold pm=#c8a860 g=#5ac8a0 g2=#a8e0d0 peak=broken e=crown
r88_iy_hihi beast a=#f0ecf0 b=#ffffff ears=0 mane=1
r88_yh_hachimaki band a=#f4f2f8 b=#a8a4c0 t=silver e=eye g=#6affb0
r88_nr_kasa kasa a=#f4ecd8 b=#c83c2c mark=flame
r88_km_tengu mask a=#c83430 b=#ffffff nose=1 up=1
r88_db_chichi helm k=#e86c8c p2=#5c4ca0 t=gold g=#ffd84a e=0 top=blade side=horn horn=#f8f0d8 c=#ffd84a
r88_db_scouter scouter a=#e8ecf4 g=#3ad87a
r88_op_ace cowboy a=#e8802c b=#c83430 t=silver g=#ffd84a
r88_db_helmet helm k=#e8803c p2=#2c8c5c t=silver g=#8affb0 e=0 top=fin side=none c=#2c8c5c visor=#2c3448
r88_cn_knit knit a=#26242e b=#3c3a48
r88_sm_tiara tiara t=gold g=#4ad86a side=leaf
r88_hp_hat wizard a=#6c5034 b=#3c2a1c t=bronze g=#ffb84a e=0 bend=1 patch=1
r88_hp_diadem tiara t=silver g=#3c7cff side=wing
r88_mr_crown crown t=gold g=#ff4a6a g2=#4a9cff peak=spire e=heart h=3.4
r88_mr_cappy cap a=#c83434 b=#ffffff t=gold d=star high=1
r88_pk_hachimaki band a=#c83c3c b=#f4f2f8 t=silver e=0
r88_pk_megane glasses a=#c84c8c g=#d8ecff
r88_sf_mask mask a=#e8b48c b=#5a3c2c up=1
r88_sf_horns horns a=#2c2834 t=gold small=1
r88_or_kabuto helm k=#5c5474 p2=#2c2438 t=silver g=#c08aff e=spark top=blade side=wing c=#a89cc8
r88_hk_hana pin a=#ff7ab0 b=#ffe06a leaf=#4ca04c big=1
r88_os_hensou fedora a=#3c3c54 b=#c83c4c t=silver glasses=1
r88_sk_megane glasses a=#3c9c5c g=#c8ffd8
sand_helm helm k=#dcbc80 p2=#a07a44 t=bronze g=#5ad0c8 e=sand top=none side=drape c=#e8dcc0
star_reader_hat wizard a=#2c4484 b=#c8d4ff t=silver g=#ffe48a e=star
hanebito_hat hat a=#eef4f8 b=#5c94bc t=gold g=#6ad8f0 d=feather feather=#ffffff feather2=#a8d4ec soft=1
hanebito_plume plume a=#ffffff b=#a8d4ec t=gold g=#6ad8f0
ar_sand_bandana bandana a=#d09c58 b=#8c5c2c t=bronze g=#5ad8c8
sand_turban turban a=#e8d4a8 b=#b07434 t=bronze g=#5ad8c8
tanuki_leaf leafone a=#5ca03c b=#8cc858
phoenix_plume plume a=#ff7a2a b=#ffd04a t=gold g=#ff4a3a
fujin_helm helm k=#8cb8a8 p2=#4c7c74 t=gold g=#c8ff9a e=swirl top=feather side=none c=#e8f8e0
steel_helm helm k=steel p2=#5c7096 t=silver g=#8ac0ff e=0 top=ridge side=none
pirate_hat captain a=#2c2834 b=#c8303c t=gold g=#ff4a5a e=claw plume=#c8303c
medal_crown crown t=gold g=#ff6a9a g2=#ffe48a peak=leaf e=coin h=3.4
hermes_hat hat a=#e8c878 b=#a86c34 t=gold g=#8ae0ff d=0 wings=#ffffff soft=1
snow_hood cowl a=#f0f4fc b=#8cb0dc t=silver g=#8ae8ff fur=#ffffff
r88_oni_horn horns a=#e8d8b0 t=bronze
r88_bandana bandana a=#2c2834 b=#8c2430 t=silver g=#ff5a5a
r88_zel_hood cowl a=#f4f2ec b=#b8b4c8 t=silver g=#8ac8ff
r88_yh_karasu mask a=#3c3848 b=#6c6880 low=1
r88_yh_sunglass glasses a=#1c1a24 g=#2c2a3c dark=1
r88_rm_megane glasses a=#6c4c34 g=#e8f4ff
r88_nb_boushi cap a=#3c6cb8 b=#ffffff t=silver d=star
r88_nr_hitai plateband a=#2c3c64 g=#c8d0e0 mark=leaf
r88_km_inoshishi beast a=#7c7480 b=#c8c0c8 ears=point tusk=1 eyes=#4a9cff
c14bf_mask mask a=#ffffff b=#e8342c fox=1 up=1
c14bf_bowl kinbachi a=#6cc4ec b=#d4f0fa t=silver
r88_km_yakuyoke mask a=#f8f4ec b=#d84c4c fox=1 up=1
r88_km_hyottoko mask a=#f0dcc0 b=#d84c4c up=1
r88_db_suushin hat a=#c83c34 b=#f0c04c t=gold g=#ffa03a d=ball br=0 soft=1
r88_db_halo halo a=#ffe06a
r88_op_pink hat a=#f07ca8 b=#c04c7c t=silver g=#ffffff d=spark tall=1
r88_op_sogeking mask a=#e8b83c b=#4c7cc8 eyes=1
r88_cn_megane glasses a=#34508c g=#8adcff
r88_cn_cap cap a=#2c4c8c b=#e8c83c t=silver d=star back=1
r88_dr_ishikoro hat a=#a8a4a0 b=#7c7874 t=iron g=#c8c4c0 d=0 br=0 soft=1
r88_dr_megane glasses a=#2c2834 g=#ffffff
r88_dr_ribbon ribbon a=#d8303c
r88_sm_goggle glasses a=#4c8cd8 g=#5ab8ff wide=1
r88_sm_mask fedora a=#24202c b=#f4f2f8 t=silver tall=1 maskw=1
r88_hg_mask mask a=#2c2834 b=#e8e4ec up=1
r88_fz_tiara tiara t=silver g=#6ac8ff side=leaf
r88_fz_horn horns a=#b08c60 t=bronze antler=1
r88_da_crown crown t=gold g=#ff4a4a g2=#4ac86a peak=spire e=dragon h=3.2
r88_da_mieru glasses a=#b08c3c g=#b8ffe0
r88_hp_specs glasses a=#e85ca0 g=#8af0ff
r88_hp_glasses glasses a=#3a3440 g=#ffe8a0
r88_mr_cap cap a=#d8303c b=#ffffff t=gold d=heart
r88_mr_lcap cap a=#3c9c4c b=#ffffff t=gold d=leaf
r88_mr_propeller propeller a=#d84c3c b=#fff4e0 t=gold
r88_pk_cap cap a=#d83c3c b=#f4f4fa t=silver d=bolt
r88_sf_hairpin pin a=#f0c03c b=#fff0a8 leaf=#c89020
r88_sf_cap hat a=#4c5c44 b=#2c3428 t=gold g=#ffd84a d=star peak=1
r88_hk_tsubomi pin a=#8cc858 b=#f4a8c8 leaf=#4ca04c bud=1
r88_hk_megane glasses a=#a8482c g=#ffffff
r88_sk_papa glasses a=#6a7460 g=#d8e8d0
r88_sk_hachimaki band a=#f0802c b=#ffffff t=silver e=0
silver_helm helm k=silver p2=#a8b4d0 t=gold g=#4a9aff e=0 top=ridge side=wing
turban turban a=#f4f0e6 b=#c8b890 t=bronze g=#8a90a4
sleeping_ribbon ribbon a=#a88cd8 b=#ffd8f0
storm_general_helm helm k=#5c6c8c p2=#2c3c5c t=silver g=#ffe45a e=0 top=crest side=horn horn=#c8d4e4 c=#e8d04c
outlaw_hat hat a=#4c7c3c b=#7c5430 t=bronze g=#c8482c d=0 feather=#c8482c robin=1
sage_hat hat a=#3c5c9c b=#e8c86c t=gold g=#8ae0ff d=star tall=1
witch_hat wizard a=#2c2438 b=#8c3ca0 t=silver g=#c07aff e=moon bend=1
fur_hat beast a=#8c6440 b=#f0dcb8 ears=0
iron_helm helm k=iron p2=#6a6e82 t=iron g=#8a90a4 e=0 top=none side=horn horn=#e4dcc4
sg_koma_hat hat a=#e84c5c b=#ffffff t=gold g=#ffd84a d=ball br=0
straw_hat straw a=#ecc86c b=#d42c28
captain_hat captain a=#24305a b=#e8dcc4 t=gold g=#ff4a5a e=compass plume=#ffffff
feather_hat hat a=#9a6a3a b=#5c3c20 t=bronze g=#8ad8c0 d=0 feather=#5cc0a0 robin=1
mystic_hat hat a=#6c4ca8 b=#e8a0d8 t=silver g=#8af0ff d=swirl tall=1
snowkid_hood cowl a=#d8e4f4 b=#c84c5c t=silver g=#ffffff fur=#ffffff
bb_helmet cap a=#2a3a8a b=#f4f4fa t=silver d=star hard=1
shiawase_boushi hat a=#f07aa8 b=#ffffff t=gold g=#ffe06a d=heart feather=#ffb8d8
pointy_hat wizard a=#4a3a8a b=#c8a048 t=bronze g=#c08aff e=0
bandana bandana a=cloth b=0 t=bronze g=#ffffff plain=1
silk_hat fedora a=#1c1a26 b=#a82038 t=silver tall=1
leather_hat cap0 a=#9a6a3a b=#6c4424
`);
