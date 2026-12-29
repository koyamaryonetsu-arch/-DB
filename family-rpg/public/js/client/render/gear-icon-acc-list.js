// アクセサリーの 札の 絵の 表: 「id 形 ことば=値 …」。形と ことばの いみは gear-icon-acc.js の F を みる
//   新しい アクセサリーを ふやしたら、ここに 1行 足す（ない ときは 名前の ことばから それらしい 形に する）
import { readLook } from './hero-fine-gear-list.js';

const parse = (t) => new Map(t.trim().split('\n').filter((l) => l && l[0] !== '/').map((l) => { const [id, ...r] = l.trim().split(/\s+/); return [id, r]; }));
export const ACC = parse(`
// ── はじめ〜第5章 ──
neko_suzu bell m=gold c=#d8404a bow=1
takecopter tool form=rotor c=#f0c830
power_ring ring m=gold g=#e03030 cut=sq
guard_ring ring m=silver g=#3a7ae8 cut=shield
swift_ring ring m=silver g=#38d088 cut=dia b=#38a070
star_charm charm c=#2c4aa0 e=star t=#f8e8a0
mage_earring ear m=gold g=#a050e8 cut=drop
forest_necklace neck m=bronze e=leaf bare=1 g=#58d068 beads=#6a9a48,#8a5a30
rock_bangle bangle m=#9c9484 t=#6c6458 rough=1 g=#c8a060 cut=hex
wind_ring ring m=silver g=#6af0c0 e=swirl c=#2a8a78
deep_ring ring m=#2c5a98 g=#28c8e8 cut=drop sm=#8ae8ff
storm_bangle bangle m=steel c=#34407c e=bolt g=#ffe46a
sea_charm charm c=#1f7ab8 e=wave t=#d8f4ff
tm_gold_bangle bangle m=gold g=#e8b030 cut=wide h=2.8
tm_gem_ring ring m=gold g=#30b0e8 cut=hex sm=#e84a8a
tm_dragon_scale scale c=#d8402a g=#ffd050 tw=#ffd8a0
tm_dark_ring ring m=#3c3450 g=#8a3ae0 cut=dia b=#6a4a9a
tm_ice_pendant pend m=silver g=#a8ecff cut=dia
tm_shadow_anklet bangle m=#3a3450 t=#8a7ab0 g=#6a5aa8 cut=moon h=1.7
moon_pendant pend m=silver g=#ffe89a cut=moon
c6s_hoshi_charm charm c=#3a2c70 e=star em=#ffe06a t=#ffb8d8 b=#6a4ab0
c6s_star_hairpin pin m=gold e=star g=#8ad8ff dang=#8ad8ff
c6s_locket pend m=gold e=clock c=#7a4a8a g=#ffe06a
c6s_astel_scale scale c=#4a5ad8 e=star em=#ffe89a tw=#c8d8ff
c6s_orn_brooch brooch m=gold c=#b88a48 e=glass g=#ffe06a
fang_charm cord o=fang c=#f4ead0 t=#7a4a2a
wind_brooch brooch m=silver c=#3aa890 e=swirl g=#c8fff0
shell_necklace neck beads=#fff4ea,#f8c8c0 pearl=1 e=shell bare=1 m=#f8d8cc g=#fff
killer_earring ear m=#4a4458 g=#e02838 cut=tri
star_bangle bangle m=gold c=#2a3a8a e=star g=#8ad8ff n=5
lucky_clover clover c=#38b048
seven_ring ring m=gold g=#ff3a5a cut=star sm=#ffe06a r=3.9 b=#c02a3a
lucky_dice dice
cloud_boots shoes form=boot c=#8ac0f0 t=silver cloud=#ffffff
gold_dice dice m=gold g=#e8f4ff b=#6a3a10
oasis_ring ring m=gold g=#30c8c0 cut=oval b=#2a9a6a
sg_scarab_charm sign e=claw m=gold back=#1a5a8a g=#40e0c0
sg_lucky_cat plush c=#fbf6ec b=#fbf6ec ear=cat t=#d83a3a bell=1 e=coin
dragon_eye eye c=#e8a020
// ── 氷・炎・さばく ──
frost_ring ring m=silver g=#9ae0ff cut=hex sm=#e8f8ff
snow_charm charm c=#8ac4ec e=flake em=#ffffff t=#ffffff
fox_bell bell m=gold c=#e87a2a e=cat em=#fff4d8
bond_charm charm c=#d84a6a e=heart t=#ffe8a0
ice_fang_charm cord o=fang c=#a8e0ff t=#3a6aa8 g=#e8f8ff m=silver
magma_bangle bangle m=#5a3a34 t=#2c1a1c rough=1 g=#ff6a1a cut=round spike=#3a2428
flare_brooch brooch m=gold c=#a82a1a e=flame em=#ffb83a g=#fff0a0
courage_emblem crest m=gold c=#c02a34 e=sword g=#ffffff
flame_earring ear m=gold e=flame g=#ff5a1a
witch_ring ring m=#5a3a7a g=#58e070 cut=oval tw=1
sand_cloak cape c=#c8a068 b=#8a5a30
scorpion_brooch brooch form=star m=bronze c=#6a2a3a g=#ff4a4a n=1
royal_bracelet bangle m=gold c=#1a3a8a n=5 g=#e03a4a ng=#30c0b0 cut=oval
mirage_ring ring m=silver g=#e0a8f0 cut=wide b=#a8d8f0
majin_lamp lamp m=gold g=#8a4af0 smoke=#b88af0
whale_charm sign e=whale m=#c89a58 back=#3a6a9a g=#1a1020
tide_earring ear m=silver g=#3ab0f0 cut=drop stud=#e8f8ff
mizukagami_crown crown m=silver g=#48c8f0 g2=#c8f4ff cut=drop
old_dragon_eye eye c=#48b878 b=#0c2018 m=gold
earth_charm charm c=#8a6a3a e=mount t=#c8e0a0 b=#5a7a3a
ancient_bangle bangle m=#c8983a c=#3a8a7a e=eye g=#40e0d0 h=3.0
argos_pendant pend m=gold e=orbit c=#1c2c6a g=#9ad8ff
icarus_wings wings c=#fbf4e2 b=#e8c878 strap=#8a5a30
gaia_fang_charm cord o=fang k=3 c=#c89a6a t=#4a5a2a g=#70d060
wing_sandals shoes form=sandal c=#c89040 wing=#ffffff
mem_scarf scarf c=#2a3a88 stars=#ffe89a
shade_pendant pend m=#4a4460 g=#7a5ad8 cut=star
et_root_bangle bangle m=#7a5430 t=#4a3018 rough=1 g=#70e080 cut=drop
nocto_earth_charm cord o=stone g=#c8904a t=#5a4a30 cut=hex
nocto_crest crest m=silver c=#1c1c48 e=night g=#b090ff
gift_royal_charm charm c=#6a2a8a e=crown t=#ffe89a
nocto2_twin_charm charm c=#2a2a5a b=#e8c868 e=twin t=#ffffff
solitus_bond_star star m=gold b=#fff0b0 g=#ff7a9a cut=heart tw=1
cs_vane_bangle bangle m=silver c=#3a9ac8 e=arrow g=#ff5a5a
cs_sky_boots shoes form=boot c=#3a7ae0 t=gold wing=#e8f4ff
cs_phoenix_ring ring m=gold e=bird bare=1 g=#ff5a2a b=#d8401a r=3.4
ph_storm_bangle bangle m=#5a6ab8 t=#c8d4ff c=#1c2450 e=swirl g=#a8c8ff
ph_ignia_earring ear m=#e8a090 e=flame g=#ff8ac8 stud=#ff6a3a
ph_morgana_pendant pend m=#8aa8d8 g=#5ae0e8 cut=drop back=#34588a
// ── 時の 国 ──
p6_sandglass_ring ring m=gold e=glass g=#ffe08a c=#7a5a3a
p6_hare_boots shoes form=boot c=#d8a8b8 fur=#fffaf4 e=paw
p6_cog_bangle bangle m=bronze e=gear g=#58c0e0
p6_sand_pendant pend m=gold form=glass g=#e8c060
p6_gear_charm charm c=#7a4a28 e=gear t=#e8c890
p6r_star_necklace neck m=silver e=star bare=1 g=#8ab8ff n=2 ng=#c8dcff ncut=star
p6r_starlight_ring ring m=#4a4a78 g=#e8e4ff cut=star
p6r_road_bangle bangle m=silver c=#22306c n=7 g=#ffe89a e=orbit
p6r_eater_plume feather c=#3a3a8a b=#ffe07a g=#ffe07a
p6r_pendulum_charm charm c=#34506a e=clock em=#ffe08a t=#c8d8e8
p6t_gear_ring ring m=bronze e=gear bare=1 g=#e8e0d0 r=3.3
p6t_bell_charm bell form=hand m=gold e=clock c=#4a6ab8
p6z_hand_ring ring m=silver e=clock g=#e04a5a c=#fff
p6z_zenmai_charm charm c=#26243c e=clock em=#a090d8 t=#8a80b8
p6z_toki_ring ring m=#c8a0e0 e=glass g=#ffb0e0 c=#5a3a7a
p6z_toki_charm charm c=#a88ad0 e=glass em=#fff0ff t=#ffd8f0
// ── 7〜9章 ──
c7t_ripple_ring ring m=silver g=#58c8f8 cut=round b=#58c8f8 sm=#c8f0ff
c7g_twin_charm charm c=#e8a0b8 b=#8ab8e8 e=twin t=#fff
c7t_witch_charm sign e=shell m=#e8b0d8 back=#4a3078 g=#ffd8f0
c7l_letter_ring ring m=gold e=feather g=#ffe0b0 c=#c84a4a
c7st_tide_ring ring m=silver e=wave g=#8ae0ff c=#1a5aa8
c7r_anchor_charm cord o=e e=anchor m=iron t=#2a5a9a g=#ffe06a
c7l_hook_charm cord o=e e=hook m=gold t=#6a2a2a g=#e83a3a
c7sl_shell_ring ring m=#f0d8c8 e=shell bare=1 g=#fff r=3.5
c7it_snow_ring ring m=silver e=flake bare=1 g=#58b8f8 r=3.4
c7w_thorn_charm charm c=#3a6a34 e=flower em=#e85a7a t=#a03a4a
c7h_shadow_charm charm c=#34305a e=star em=#a8a0d8 t=#6a60a0
c7il_snow_necklace neck m=silver beads=#ffffff,#b8e0ff e=flake bare=1 g=#58b8f8
c8at_crescent_ring ring m=gold g=#fff0b0 cut=moon r=3.7
c8p_feather_charm feather c=#e83a34 b=#30a8e0 two=#40b858 g=#ffd83a
c8j_ruby_charm charm c=#5a1a3a g=#ff2a4a cut=moon t=#ffd890
c8al_oasis_necklace neck beads=#30b8b0,#e8c868 e=drop bare=1 m=#30b8b0 g=#c8fff4
c8bt_blue_pendant pend m=#3a4a7a e=flame em=#5ab8ff c=#101a3a g=#d8f4ff
c8i_imp_charm cord o=fang k=2 c=#c84a5a t=#3a2a4a m=gold
c8h_flame_charm fire c=#2a5ad8 b=#5ac0ff g=#e8fcff
c8bl_coral_necklace neck beads=#e8483a,#ff8a70 g=#e8483a cut=drop
c8ct_gear_pendant pend m=gold e=gear bare=1 g=#58c0e0 r=4.4
c8k_magic_charm glasses m=gold g=#c8a0ff e=spark
c8w_king_charm bangle m=#3a2a48 t=#8a5ac0 spike=#c8b8e0 g=#d02ae0 cut=dia
c8cl_spring_necklace neck m=silver g=#5ac8ff cut=drop n=3 ng=#a8e4ff
c8rt_moon_pendant pend m=gold g=#fff0a8 cut=moon wing=#e8ecff r=3.4
c8g_gate_charm ring m=#8a8498 e=door g=#ffe06a c=#4a4060
c8s_promise_crest crest m=gold c=#2a5ab8 c2=#c83a5a e=heart g=#ffffff
c9b_trio_badge badge form=star m=gold c=#7a3a9a e=star g=#ff6ab0 r=2.9
c9b_dawn_feather feather c=#ff9a5a b=#ffe08a
c9bb_king_bib bib c=#ffffff b=#d83a3a e=crown
c9cb_riddle_charm neck m=bronze e=eye c=#4a3a7a g=#ffd83a n=1 ng=#8a5ae0 ncut=dia
c9cb_trio_goggles glasses form=goggles m=gold c=#7a3a5a g=#ffb8d8 e=star sg=#8ad8ff
c9db_star_brooch brooch form=star m=silver c=#3a4a9a g=#ffe89a cut=moon n=1
// ── 10〜13章 ──
c10rb_goggles glasses form=goggles m=bronze c=#5a3a24 g=#8af0d0
c10gb_monocle glasses form=mono m=gold g=#d8ecff
c10bb_hourglass hourglass m=#2c2a3c g=#ffffff
c10bb_owl_plume feather c=#ffffff b=#c8c8e0 eye=#5a5ae0
c10cb_badge badge form=flower m=gold c=#e86a9a e=flower em=#fff0f4
c10cb_gray_star star m=#a09cac b=#6c687a fat=1
c10db_hand_mirror mirror m=gold hand=1 e=flower
c11ab_star_collar band form=ring c=#22285c b=gold e=star
c11ab_anchor_badge badge m=gold c=#1c3a7a e=anchor
c11bb_lamp_chain lamp form=lantern m=bronze g=#ffc850
c11bb_oboro_sash sash c=#8a8ab8 b=silver e=moon em=#fff4c8
c11cb_gear_badge badge form=oct m=bronze c=#3a5a6a e=gear
c11cb_ace_cape cape c=#b8242e b=gold e=sword
c11db_duo_ribbon ribbon c=#8a9ae0 g=#fff0a8 cut=moon b=#ffffff
c11db_queen_tiara crown form=tiara m=silver g=#8ae0ff e=star
c12d_necklace neck beads=#2a7ac8,#ffffff,#5ac0e8 e=drop bare=1 m=gold g=#5ad8ff
c13d_bracelet bangle m=gold n=4 g=#e84a4a c=#ffffff ng=#5ab0e8 e=clover
// ── 闘技場 ──
ar_power_bangle bangle m=iron c=#c83a2a spike=#d8dce8 g=#ffb03a cut=hex
ar_champ_belt belt c=#3a2a24 m=gold e=star t=gold b=#b8242e
ar_shark_charm cord o=fang k=3 c=#e8eef4 t=#2a5a8a g=#30a0e0 m=gold
ar_legend_belt belt c=#5a1a6a m=gold e=crown t=gold side=#e84a4a b=#2a1a5a r=4.8
ar_twin_dragon_charm charm c=#a82a34 b=#2a5aa8 e=dragon t=gold
ar_star_king_brooch brooch form=star m=gold c=#c82a3a g=#ffffff cut=star n=1
ar_silver_north_star star n=4 m=silver g=#c8ecff cut=dia tw=1
ar_deep_sea_pearl orb pearl=1 c=#f0e8f8 st=#2a6a98 aura=#c8f0ff
ar_time_hourglass hourglass m=gold g=#8a5ae0 top=crown em=gold
// ── ひみつ・ごほうび ──
koufuku_kutsu shoes c=#f8c840 shine=1 t=gold e=clover lace=#ffffff
kaname_charm rock c=#8a8478 dull=1 vein=#ffb040
mirage_pierce ear m=gold g=#ffc8a0 cut=oval stud=#b8e8f8
magic_pocket bag form=pocket c=#7a4ab0 e=spark
levistone pend m=gold g=#4a9aff cut=hex back=#c8d8f0 sides=6
magatama magatama c=#3aa86a t=#d8c8a0 beads=#e84a4a
snowflower_brooch brooch form=flower c=#e8f6ff g=#5ab8f0 m=silver petals=6
salamander_scale scale n=3 c=#e8642a
lavastone_ring ring m=#4a3a40 g=#ff5a1a cut=hex b=#ff8a2a
tmd_snow_queen_ring ring m=silver g=#d8f4ff cut=star sm=#5ab8f0 b=#8ad0f8 r=3.8
tmd_magma_bangle bangle m=#3a2a30 c=#ff6a1a t=gold g=#ffd040 cut=round h=2.7
tmd_sun_shard_ring ring m=gold e=sun bare=1 g=#ff7a1a r=3.4
tmd_phoenix_necklace neck m=gold e=bird c=#a8241a g=#ffd050 em=#ffb040 n=2 ng=#ff5a2a
tmd_flame_dragon_ring ring m=#c83a2a e=dragon g=#ffd040 c=#3a1218 em=gold tw=1
glass_slipper shoes form=heel c=#c0e8fa glass=1 g=#ff9ac8
philosopher_stone rock c=#d81a34 form=chip tw=#ffb0c0
kinto_cloud cloud c=#f8cc50
galaxy_bell bell m=#5a5ac8 c=#2a2a5a e=orbit em=#ffe89a
silver_crystal crystal g=#d8e4ff st=silver
fq_air_badge badge form=hex m=gold c=#3a9ad8 e=swirl
fq_maneki plush c=#f4c840 b=#fff4c8 ear=cat t=#c82a3a bell=1 e=crown em=#c82a3a
fq_gold_ladle tool form=ladle e=star
fq_detective_glass glasses form=loupe m=gold g=#d0ecfa
fq_gold_ticket paper form=ticket c=#f0c040 met=1 e=star em=#8a4a10
fq_star_mic tool form=mic c=#3a2a5a e=star tw=#ff9ad0
fq_gold_stamp tool form=stamp e=mount
fq_homerun_ball tool form=ball e=star
fq_gold_play tool form=play
fq_gold_shamoji tool form=shamoji e=heart
fq_gold_cards cards met=1 e=spark em=#8a2a8a
fq_friend_bell bell m=gold c=#38a8d8 e=heart em=#ff8aa8 bow=1
fq_gold_pad tool form=pad wire=1
fq_fushigi_pocket bag form=pocket c=#2a3a8a b=#ffe08a e=star
fq_flower_pin pin form=flower m=gold c=#f06a9a b=#ffb8d0
fq_sand_amulet sign e=eye m=gold back=#b8803a g=#30b0a0
fq_twin_tassel tool form=tassel c=#f8f0d8 b=#3a2a5a
fq_dragon_charm charm c=#3a4ac0 e=dragon em=#d0dcff t=#ffe06a
fq_dojo_band band c=#ffffff e=sword em=#c82a3a b=#c82a3a
fq_star_charm charm c=#ffb83a e=star em=#ffffff t=#ff6a8a b=#58b8e8
jq_war_charm charm c=#8a1a24 e=sword em=silver t=#ffe0a0
jq_mag_bookmark tool form=bookmark c=#34408a e=star g=#8ad8ff
jq_pri_rosary rosary beads=#e8e0f8,#a8b8f0 m=silver
jq_mon_belt belt c=#d8a030 cloth=1 m=gold e=mount t=#8a4a1a
jq_per_ball tool form=temari
jq_biz_pin pin form=tiepin m=gold g=#3a8ae0
jq_pol_badge badge form=sun m=gold c=#1c2c6a e=star
jq_kid_bag bag c=#e8b030 met=1 e=star em=#c82a3a
jq_cook_ladle tool form=ladle n=3 m=gold e=0
jq_ball_band band form=wrist c=#e8b83a b=#ffffff e=star em=#c82a3a
jq_rail_watch watch m=gold chain=1
jq_idol_mic tool form=mic m=gold tw=#ffe89a
jq_jester_cards cards met=1 e=dice em=#c82a3a
jq_gamer_pad tool form=pad c=#c83a4a e=star
jq_okan_apron tool form=apron c=#e8b83a met=1 e=heart
jq_kishou_vane tool form=vane m=gold
everstone rock c=#a8a098 dull=1
pz_lucky_ribbon ribbon c=#f8a8c8 e=clover m=#48b058
pz_dealer_ring ring m=gold e=dice g=#c82a3a c=#1a5a3a
a6_sand_charm charm c=#c8984a e=glass em=#fff0c0 t=#7a4a2a
a7_lotus_brooch lotus c=#e87aa8 b=#ffc0d8 g=#ffe06a
r81_purse bag form=purse c=#a8783a
r81_vault charm c=#4a5268 e=coin em=gold t=#c8d0e0
// ── 名作の 品（玉・お札・宝） ──
r88_orb_fire orb g=#f0401a swirl=#ffd050
r88_orb_water orb g=#2a7ae8 swirl=#a8e0ff
r88_orb_ice orb g=#a8e4ff e=flake em=#ffffff
r88_orb_dark orb g=#4a2a8a swirl=#1a0c30
r88_orb_gold orb solid=1 c=#e8b030
r88_orb_big orb g=#38b058 aura=#c8ffc0
r88_orb_tou orb g=#e87ab0 e=arrow em=#fff
r88_ryujin_orb orb g=#38d0a0 e=dragon em=gold st=gold aura=#c8fff0
r88_eyepatch patch c=#26222e
r88_taikyoku scroll open=1 half=1 c=#3a3a5a
r88_kinsen hoop c=#e8b83a b=#fff0b0 g=#e84a3a
r88_fukarin hoop c=#e85a2a spoke=1 fire=#ffb03a
r88_kotenken plush c=#f8f8ff b=#ffffff ear=long tail=1 t=#c83a3a
r88_tensoyoku wings c=#8ad0f0 b=#4a8ac8 g=#ffe06a
r88_fuin badge form=oct m=gold c=#f4f0e0 e=compass em=#c83a3a
r88_banten tool form=stamp m=#5aa880 c=#c83a2a
r88_inyo mirror m=bronze half=1
r88_momo fruit form=peach c=#ffb0b8 b=#ff7a90
r88_kinto hoop c=#d8a030 b=#8a5a10 n=4 ng=#5ab8e8
r88_jin_kanpyo ofuda c=#2a6ac8 e=flake
r88_jin_retsuen ofuda c=#d0341a e=flame
r88_jin_fuko ofuda c=#2a9a6a e=swirl
r88_jin_tenzetsu ofuda c=#6a3ab0 e=spark
r88_jin_kosa ofuda c=#c8405a e=drop
r88_jin_kinko ofuda c=#c8901a e=sun p=#fff6d0
r88_demonblood cord o=stone g=#b01030 cut=drop t=#2a1a2a m=#4a3a4a beads=#5a1a2a
r88_jewels neck m=silver g=#e84a8a cut=hex n=3 ng=#5ad0a0 ncut=round
r88_naga_skull cord o=e e=skull m=#f0e8d4 t=#2a2436 g=#3a1a2a beads=#8a5ad0
r88_orihalcon statue c=#4a8ab0 g=#8affe8
r88_claire book c=#2a1a3a e=eye em=#c8a0ff g=#ff3a5a mk=#8a1a3a
r88_regulus badge form=sun m=#e8a838 c=#3a2a7a e=star g=#ffe06a
r88_dosei orb g=#e8a858 e=0 swirl=#c87a3a aura=#fff0c0
r88_tetsugan pill round=1 met=1 c=#5a6070
r88_eikai orb g=#3a3058 half=#6a5a98
r88_gedoku pill round=1 c=#5ab058
r88_idaten shoes c=#d8a868 form=sandal wing=#fff0a0 t=#d83a3a
r88_kotodama orb g=#e8e0ff e=note em=#6a5ad0
r88_jigen orb g=#5a3ac0 swirl=#ff9af0 aura=#d8b8ff
r88_shingan ring m=gold e=eye bare=1 g=#38b8a0 r=3.4
r88_kokai orb g=#fff0a8 e=sun em=#ffffff aura=#fff8d0
r88_shiko crown form=tiara m=#58789a g=#8affc0 cut=round
r88_rinne hoop c=#8a7ad8 b=#e8e0ff n=6 ng=#ffe06a
r88_iy_mokomoko tool form=fur c=#fbf8ff
r88_iy_nenju beads beads=#5a2a6a,#8a4a9a n=18 fang=1 m=#c8b8d8
r88_iy_shikon orb g=#e070d0 aura=#ffd0f8
r88_iy_juzu beads beads=#34406a n=14 big=1 tas=#6a4a9a
r88_iy_ningyo plush c=#a8a49c b=#c4c0b8 ear=cat eye=#5a564e nose=#6a665e
r88_iy_kakera1 rock g=#e070d0 form=shard
r88_iy_kakera2 rock g=#d868e0 form=chip
r88_iy_kakera3 rock g=#f088d8 form=shard z=0.74 tw=#ffd8f8
r88_iy_kakera4 rock g=#c05ad0 form=chip z=0.72 tw=#ffd8f8
r88_iy_kakera5 rock g=#f0a0e0 z=0.7 tw=#fff0fc
r88_yh_ring ring m=#8aa8d8 g=#5ac8ff cut=long b=#ffffff
r88_yh_lupe glasses form=loupe m=silver c=#3a6ab0 g=#b8e8ff
r88_yh_youkikei gadget form=radar c=#4a4a6a g=#7a2ab0 needle=1
r88_yh_itako flute c=#a8784a t=#6a3a9a n=#b088f0
r88_yh_mejirushi tool form=plaster c=#d83a3a e=arrow
r88_yh_reikou orb g=#58a8ff aura=#d8f0ff e=spark em=#ffffff
r88_yh_oshaburi cup form=pacifier c=#5ab8f0
r88_yh_tane pill round=1 c=#7a5a3a tray=#4a8a40
r88_yh_zense fruit form=berry c=#8a4ab8 b=#d08af0 leaf=#5a8a4a
r88_yh_houtai gauze c=#f4eedc e=dragon em=#2a2a3a
r88_yh_gakidama orb g=#c83a5a half=#6a1a3a
r88_yh_kibidango snack form=dango c=#f4e8d0 balls=#f4e8d0,#f8c0c8,#c8e0a0
r88_rm_hige feather c=#e8c868 b=#c89a38 two=#f0e0a0
r88_rm_yakan bottle form=kettle c=#c8ccd8
r88_rm_nyan bottle form=flask c=#8ad0f0 e=heart em=#ff8ab0
r88_rm_panda bottle form=flask c=#8ad0f0 e=paw em=#3a3448
r88_rm_buta bottle form=flask c=#8ad0f0 e=coin em=#ffb0b8
r88_rm_shisui bottle form=pail c=#a8784a water=#5ab8f0 t=iron
r88_rm_kaisui bottle form=jar c=#a85a3a b=#f0d8b0 water=#ff9a5a steam=1
r88_rm_jitensha ride form=bike c=#d83a4a
r88_rm_senpatsu bottle form=shampoo c=#c88ae0
r88_rm_shibire bottle form=vial c=#58c048 t=#3a2a4a e=skull em=#f0f0e0
r88_rm_hanten orb g=#e84a7a half=#4a8ae8 st=gold
r88_rm_houyou lamp form=burner m=bronze g=#ff8ac0
r88_rm_horegusuri bangle m=#e8a0b8 t=gold g=#ff3a7a cut=heart
r88_nb_onite tool form=glove c=#26222e sh=1 b=#8a1a2a
r88_nb_suisho orb g=#e0f0ff st=#8a2a3a
r88_nb_nenju beads beads=#6a3a24 n=20 tas=#d8c8a0
r88_nb_okiwa bangle m=#4a4a58 c=#8a1a1a e=skull em=#f0e8d0 g=#ff3a2a
r88_nb_akira charm c=#e86a8a e=heart em=#fff t=#fff b=#c83a5a
r88_nb_ramen cup form=noodle c=#f4f0e6 b=#d83a2a e=swirl
r88_nb_necktie tie c=#2a2834
r88_nb_kakigori cup form=ice c=#a8dcf4 b=#6ac8f8 e=flake
r88_nb_karin ofuda c=#e85a1a e=ring fire=1
r88_nb_kuda bottle bamboo=1 c=#b8c070 fox=#f0c060 t=#c83a3a
r88_nb_senbei snack form=rice c=#c88a48
r88_nb_uta sign e=note m=#8ae0f0 back=#1a4a8a g=#ffffff
r88_nb_magatama magatama c=#48b0a0 t=#a83a3a
r88_nb_towel band form=towel c=#fbfbff b=#3a8ae0
r88_nr_kibaku ofuda c=#8a1a1a e=bolt fire=1 p=#f0e0b8
r88_nr_ramen bowl c=#d83a2a b=#fff4d8 noodle=#f8dc80 meat=#b8704a egg=1 nori=#26382a green=#58b048
r88_nr_gama bag form=purse c=#58a848 eyes=1
r88_nr_omori weight c=#e87a2a
r88_nr_makimono scroll c=#3a7a4a e=star t=#c83a3a
r88_nr_karakuri plush c=#a87a4a wood=1 b=#c89a68 joint=1 strings=1 hat=0
r88_nr_kubikazari neck m=#8a8a98 g=#58e0a0 cut=long r=3.6
r88_nr_kuchiyose scroll open=1 c=#a83a2a e=swirl
r88_nr_benihyoutan bottle form=gourd c=#d8342a
r88_nr_kohaku bottle form=jar c=#e8a030 b=#8a4a1a e=ring
r88_km_karakuri plush c=#c8a878 wood=1 b=#8a2a3a joint=1 e=gear
r88_km_mimikazari ear m=#c89a58 e=sun c=#d83a2a g=#ffe0a0 tas=#d83a2a disc=1
r88_km_kamikazari pin e=butterfly m=silver c=#b068e0 g=#ffd8ff
r88_km_ensho book c=#a82a1a e=flame em=#ffc040
r88_km_take tool form=bamboo
r88_km_fuji flower form=hang c=#a078e0 n=0
r88_km_karasu bird c=#2a2836 b=#1c1a26 beak=#8a8498 t=#d83a3a letter=1
r88_db_omori weight c=#3a5ac8 b=#e8c040
r88_db_popo ride form=carpet c=#8a2a5a
r88_db_senzu bag form=sack c=#c8a878 t=#7a5a30 beans=#6ab048
r88_db_stop gadget form=remote c=#4a4a5a g=#e8242a
r88_db_radar gadget form=radar c=#e8e8f0 g=#1a8a4a
r88_db_capsule gadget form=capsule c=#f4f4f8 b=#3a9ad8
r88_db_beerus neck m=gold g=#4a2a8a cut=wide n=3 ng=#30a8c0 ncut=round r=3.3
r88_db_potara ear m=gold g=#ffd83a cut=round stud=#58c878
r88_db_ball1 orb g=#f0a030 n=1 st=#7a2a3a nc=#d8301a
r88_db_ball2 orb g=#f0a030 n=2 st=#7a2a3a nc=#d8301a
r88_db_ball3 orb g=#f0a030 n=3 st=#7a2a3a nc=#d8301a
r88_db_ball4 orb g=#f0a030 n=4 st=#7a2a3a nc=#d8301a
r88_db_ball5 orb g=#f0a030 n=5 st=#7a2a3a nc=#d8301a
r88_db_ball6 orb g=#f0a030 n=6 st=#7a2a3a nc=#d8301a
r88_db_ball7 orb g=#f0a030 n=7 st=#7a2a3a nc=#d8301a
r88_op_kuroashi shoes c=#26222c shine=1 b=#8a5a34 lace=#5a5668
r88_op_rumble tool form=rumble c=#e8c050 b=#c8602a
r88_op_reject gadget form=shell c=#c88a6a burst=#ffd040
r88_op_jet gadget form=shell c=#8ac8d8 wind=#e8fcff
r88_op_logpose bangle m=#6a4a30 g=#c8f0ff cut=round r=3.9 t=gold h=1.9
r88_op_vivre paper form=sheet b=#d83a3a c=#fbf4e0
r88_op_kairo tool form=cuffs c=#4a7a9a m=silver
r88_op_akuma fruit c=#8a3ac8 swirl=#d8a8ff leaf=#58a848
r88_ks_kusuri ride form=chest c=#e8dcc8 cross=1
r88_ks_gyunabe bowl c=#2a2830 b=#8a8490 soup=#8a4a20 meat=#a84a3a green=#58a848 steam=1
r88_ks_tsubasa ride form=glider c=#c89a68
r88_ks_juzu beads beads=#26242e n=12 big=1 m=silver
r88_cn_henseiki tie form=bow c=#d8302a e=gear m=silver
r88_cn_masui watch form=wrist m=silver c=#5a3a24 beam=#a8f0a0
r88_cn_shoes shoes c=#e8e8f0 st=#d8302a lace=#3a8ae0 b=#d8302a
r88_cn_skate ride form=skate c=#3a9ad8
r88_cn_badge badge m=gold c=#3a7ac8 e=star em=#ffffff
r88_cn_light watch form=wrist m=gold c=#2a4a8a beam=#fff4a0
r88_cn_fax box c=#d8483a dev=1
r88_cn_omamori charm c=#c8306a b=#8a1a4a e=lotus em=#ffe0b0 t=#f8f0d8
r88_cn_apto pill c=#d8303a b=#ffffff
r88_cn_unaju box c=#26181c eel=1
r88_kt_monocle glasses form=mono m=silver g=#c8e8ff
r88_kt_glider ride form=glider c=#ffffff
r88_kt_spray bottle form=spray c=#a878d8 e=moon
r88_kt_dummy plush c=#e8c8a0 b=#d8b088 joint=1 eye=#8a6a4a
r88_kt_hato bird c=#ffffff b=#e0e4f4 beak=#f0a0a0 eye=#c83a5a
r88_kt_yokoku paper form=card e=crown em=#3a5ab8 b=silver
r88_kt_watch watch m=silver chain=1 g=#3a5ab8 
r88_kt_mirror mirror m=#8a2a5a e=eye em=#ffb0d8 g=#e8c8f0 pg=#ff4a6a
r88_kt_pandora rock g=#ff2a4a tw=#ffc0d0 form=chip e=eye em=#ffd8e0
r88_dr_barrier badge form=round m=silver c=#48c0e0 e=shield em=#ffffff
r88_dr_hoop hoop c=#e8483a b=#ffc8b8 in=#5a4a9a
r88_dr_koe bottle form=vial c=#ffb03a e=note em=#ffffff
r88_dr_korobashi plush c=#4a4a5a met=1 b=#c8ccd8 hat=#3a3448 ant=0
r88_dr_kibi bag form=sack c=#e8d8b8 t=#d83a3a beans=#e8b870 e=paw em=#c86a4a
r88_dr_tanma watch form=stop m=silver
r88_dr_furoshiki ride form=cloth c=#8a5ac8 clocks=1
r88_dr_door door c=#f080a8
r88_dr_moshimo phone c=#e8b83a b=#d8483a
r88_dr_honyaku snack form=konnyaku c=#a8a4b4
r88_dr_gourmet ride form=cloth c=#ffffff check=#f08a8a food=1
r88_dr_dorayaki snack form=dora c=#c07a38
r88_dr_minidora plush c=#e86a5a b=#ffffff ear=round t=#ffd84a bell=1
r88_dr_houdai tool form=cannon c=#4a7ab8
r88_dr_melonpan snack form=melon c=#d8c868
r88_sm_brooch brooch m=gold c=#f07aa8 g=#ff3a6a cut=heart pg=#8ad8ff
r88_sm_crystalstar star m=#ffc0e0 b=#ffffff g=#ff5a9a tw=#ffd8f0
r88_sm_cosmic badge form=heart m=gold c=#ff8ab8 g=#ffe06a cut=star
r88_sm_pen_mercury flute form=pen c=#3a8ae8 e=drop
r88_sm_pen_mars flute form=pen c=#e83a3a e=flame
r88_sm_pen_jupiter flute form=pen c=#38b058 e=bolt
r88_sm_pen_venus flute form=pen c=#f0a030 e=heart
r88_sm_pokecom gadget form=pokecom c=#e898c8 e=moon
r88_sm_ofuda ofuda c=#b81a4a e=sun
r88_sm_rose ear m=gold e=flower g=#ffd0d8 bare=1
r88_sm_key cord o=e e=key m=#a88ae0 t=#5a3a8a g=#ff5a8a
r88_sm_orb orb g=#a82a5a st=silver e=0 aura=#ffc0d0
r88_sm_grail cup form=goblet c=gold met=1 g=#ff7ac0 wine=#ffb8e0 aura=#ffe8f8
r88_sm_luna sign e=moon m=gold g=#ffffff tw=1
r88_sm_pierce ear m=#5a5068 g=#2a1a3a cut=moon
r88_sm_bracelet bangle m=gold c=#e87aa8 n=3 g=#ff4a8a ng=#ffe0f0 cut=heart
r88_hg_kanrei arm c=#b8c0cc b=#5a4a3a fur=#e8dcc8
r88_hg_watch watch m=silver e=dragon chain=1
r88_hg_hayate plush c=#2c2a36 b=#f4ece0 ear=cat t=#4a6ac0 tail=1 ec=#2c2a36
r88_hg_photo paper form=photo stack=1
r88_hg_xiaomei plush c=#ffffff b=#ffffff ear=round ec=#2a2834 patch=#2a2834
r88_hg_patch patch c=#3a3a44 e=dragon em=silver sh=1
r88_fz_gloves tool form=glove c=#7ac0e8 e=flake
r88_fz_boots shoes form=boot c=#8a5a3a fur=#f4ece0 lace=#e8d0a8
r88_fz_cloud cloud c=#eef4ff snow=1
r88_fz_sled ride form=sled c=#a86a3a
r88_fz_troll rock g=#58d8a0 aura=1 tw=#d8fff0 form=round
r88_fz_scarf scarf c=#8a3a6a b=#c87a9a e=flake
r88_fz_mark_wind badge form=dia m=silver c=#a868c8 e=swirl em=#ffffff
r88_fz_mark_fire badge form=dia m=silver c=#d83a6a e=flame em=#ffd8a0
r88_fz_mark_water badge form=dia m=silver c=#2a6ac8 e=drop em=#d8f4ff
r88_fz_mark_earth badge form=dia m=silver c=#6a5a3a e=mount em=#e8e0c0
r88_fz_gale wind c=#a8d8c8 b=#e8fff4 leaf=#d86a3a
r88_fz_bruni fire c=#e858a0 b=#ff9ad0 g=#fff lizard=#5ac0d8
r88_fz_mane tool form=mane c=#8ad8f8 b=#d8f4ff
r88_da_silver feather c=#c8d0e0 met=1 g=#5ab0ff m=silver
r88_da_gold feather c=#e8b838 met=1 g=#ff4a4a
r88_da_mark_blue cord o=stone g=#2a7af0 cut=drop t=#c8a868 m=gold
r88_da_mark_green cord o=stone g=#38c058 cut=drop t=#c8a868 m=gold
r88_da_mark_red cord o=stone g=#e8303a cut=drop t=#c8a868 m=gold
r88_da_mark_white cord o=stone g=#f0f4ff cut=drop t=#c8a868 m=gold
r88_da_mark_purple cord o=stone g=#9a4ae0 cut=drop t=#c8a868 m=gold
r88_da_namida sign e=drop m=#8ae0ff g=#ffffff tw=1
r88_da_kigan aura c=#e8483a e=eye
r88_dq_roto_mark crest m=gold c=#c8283a e=bird g=#4ab8ff
r88_dq_hikaritama orb g=#ffe890 aura=#fffbe0 st=silver
r88_dq_inori ring m=silver g=#e8a8f0 cut=heart
r88_dq_inochi ring m=gold g=#38d070 cut=round sm=#d8ffd0
r88_dq_rubiss pend m=gold g=#e8284a cut=dia back=#f4e8c0 sides=8
r88_hp_cup cup form=goblet c=gold met=1 e=paw ears=1
r88_hp_locket pend m=gold e=snake g=#38e070 c=#1a4a34
r88_hp_stone rock c=#3a3444 dull=1 e=tri em=#d8d0e8 z=0.9
r88_hp_time hourglass m=gold g=#f0d890 ring=1
r88_hp_beadbag bag form=hand c=#6a3a8a beads=#b088e8
r88_hp_map paper form=map feet=1
r88_hp_twoway mirror m=silver hand=1 g=#b8c8e0
r88_hp_lighter gadget form=lighter c=#c8ccd8 met=1
r88_hp_remember orb g=#f4d8d8 st=gold swirl=#d83a4a
r88_hp_sneako star form=top m=#c8ccd8 b=#e84a4a n=8
r88_hp_ears tool form=eartube
r88_hp_howler paper form=letter c=#d8382a b=#f0c040 mouth=1
r88_hp_tears bottle form=vial c=#d8f4ff t=#d83a2a
r88_hp_book book c=#3a5a4a e=lamp em=#d8c890 corner=0 mk=#8a5ac8
r88_hp_felix bottle form=vial c=#ffc82a e=star
r88_hp_cork tool form=cork
r88_hp_sock sock c=#d8a040 b=#8a2a3a
r88_hp_beans snack form=beans c=#fff balls=#e84a4a,#58c058,#f0d040,#5a9ae8,#e88ac8,#8a5a3a,#ffffff,#f09040,#a868d8,#48c0b0,#e8e0a0
r88_hp_scarf scarf c=#8a1a2a b=#e8b040
r88_hp_snitch orb solid=1 c=#e8b83a fly=#fff8e0
r88_mr_super shroom c=#e83a2a b=#fff4e0
r88_mr_fire flower c=#ff6a2a b=#ffc030 n=7 stem=#48a848 g=#ffe890 flame=1
r88_mr_ice flower c=#8ad8ff b=#e8f8ff n=6 stem=#5aa8a0 g=#ffffff ice=1
r88_mr_star star m=#ffd030 fat=1 tw=#ffffff
r88_mr_1up shroom c=#38b048 b=#ffffff
r88_mr_leaf leaf c=#c8803a
r88_mr_powerstar star m=#f8c820 b=#fff4a8 tw=#fff4a8
r88_mr_pow ride form=block c=#3a6ae0
r88_mr_thunder cloud c=#8a88a8 bolt=1
r88_mr_chiko star m=#f8e080 fat=1 body=1 g=#8ad8ff cut=heart
r88_mr_grand star m=#fff0a0 b=#ffffff g=#ffb0e0 fat=1 tw=#ffffff
r88_mr_banana banana
r88_mr_garlic garlic n=3
r88_pk_glove tool form=glove c=#38986a b=#f4f4f0
r88_pk_zring bangle m=#e8e8f0 g=#ffd83a cut=dia t=#3a3a4a
r88_pk_zukan gadget form=dex c=#d8303a e=paw
r88_pk_denkidama orb g=#ffe040 e=bolt em=#fff8d0
r88_pk_mokutan heap coal=#ff7a2a c=#34303a
r88_pk_tabenokoshi snack form=core c=#d83a3a
r88_pk_oboni fruit form=long c=#f0d050 dots=#c8a020 leaf=#58a848
r88_pk_rumu fruit form=berry c=#58b868 dots=#e8f0a0
r88_pk_tasuki sash c=#e8484a e=flame em=#ffd070
r88_pk_scarf scarf c=#3a8ae8 
r88_pk_inochi orb g=#e8486a e=heart em=#ffc0d0 aura=#ffb8c8
r88_pk_kiseki rock g=#b078d8 e=spark em=#f0d8ff form=chip
r88_pk_tsume cord o=fang c=#f8f4ea t=#e8c040 m=#c83a3a
r88_pk_pinto glasses form=loupe m=gold g=#ffd8b0 c=#a83a3a
r88_pk_suzu bell m=#f0c0b0 c=#5ab0e0 e=shell em=#fff4ec
r88_pk_pippi plush c=#f8b0c0 b=#ffe0e8 ear=cat wing=#e88aa8
r88_pk_gakushu gadget form=share c=#4a7ae0
r88_pk_oujya sign e=crown m=gold back=#8a4a1a g=#e84a4a
r88_pk_megaring bangle m=#3a3a48 t=#c8ccd8 g=#ff9ae0 cut=round r=3.4 n=3 ng=#8af0d0
r88_pk_hai heap c=#e8e4ea plate=gold
r88_pk_koban sign e=coin m=gold plain=1
r88_pk_b_gray badge form=oct m=#b8b8c4 c=#8a8a98 g=#a8a4b0 cut=sq
r88_pk_b_blue badge form=drop m=#a8d4f4 c=#3a8ae0
r88_pk_b_orange badge form=sun m=#f0b050 c=#e87a2a g=#fff0b0
r88_pk_b_rainbow badge form=flower m=gold six=#e84a4a,#f0903a,#f0e040,#48c060,#4a90e8,#a060e0
r88_pk_b_pink badge form=heart m=#ffd0dc c=#f07aa8
r88_pk_b_gold badge form=round m=gold c=#f8d860 g=#fff0a0 cut=dia
r88_pk_b_crimson badge form=dia m=#e86a7a c=#a81a34 g=#ff5a6a cut=dia
r88_pk_b_green badge form=leaf m=#a8d890 c=#38a050
r88_sf_order paper form=letter c=#f0e4c4 b=#2a5a3a e=star
r88_sf_peanuts bag form=sack c=#e8b85a t=#3a8a4a beans=#d8a868
r88_sf_chimera plush c=#e8a878 b=#f8e0c0 ear=horn wing=#a878c8 tail=1
r88_sf_penguin plush c=#3a4a78 b=#ffffff ear=none beak=#f0a030
r88_sf_stella badge form=star m=gold c=#1c2c5a e=0 g=#fff0a0 cut=star r=2.4
r88_sf_tonitrus badge form=round m=silver c=#2a2a3a e=bolt em=#e8c838
r88_sf_collar band form=ring c=#c83a3a b=0 e=paw
r88_or_gantai patch c=#2a1a3a e=eye em=#b088e8 g=#c82aff
r88_or_houtai gauze e=spark em=#8a2ad0 c=#e8e0d4
r88_or_note book c=#26222e plain=1 e=night em=#a878e8
r88_or_hane feather c=#2a2638 b=#4a3a6a g=#a83ae8 m=silver
r88_or_wa hoop c=#f0d060 b=#fff8d0 crack=1
r88_or_pendant pend m=gold g=#a8e0ff cut=heart wing=#ffffff r=3.2
r88_or_keiyaku paper form=sheet e=skull em=#6a1a4a b=#a81a3a c=#d8c8a0
r88_or_kote arm c=#6a5a8a b=#e8c050
r88_or_teru teru
r88_or_kazami tool form=vane m=iron c=#3a8ac8
r88_or_niji brooch m=silver six=1 c=#ffffff g=#ffffff
r88_hk_wakaran flower c=#58c8e8 b=#e86ab0 n=6 stem=#48a040 g=#f8e060
r88_hk_ribbon ribbon c=#e8b03a e=butterfly m=#8a5ae0
r88_hk_ninniku garlic arms=1 face=1 c=#fff8e8
r88_hk_ohagi snack form=ball c=#5a2a34 leaf=#58a048
r88_hk_momo pin form=flower c=#ffa8c0 m=gold b=#ffd0dc petals=5
r88_hk_himawari flower c=#f8c020 b=#e89a10 n=12 g=#6a4020 core=1.7
r88_hk_hasu lotus c=#f0a8d0 b=#fff0f8 pad=#48a068
r88_os_potato snack form=potato c=#f0b840 b=#8a2a5a
r88_os_jumbo snack form=potato c=#ffc840 b=#a83a6a e=crown
r88_os_note book c=#c89a5a plain=1 e=compass em=#6a3a1a
r88_os_yokoku paper form=card e=star em=#a82a5a b=gold c=#e8dcf4
r88_os_michishirube sign e=compass m=silver back=#2a8a8a g=#ff5a5a
r88_ab_kura ride form=saddle c=#b82a3a
r88_3b_kokugo book c=#e8d8a8 plain=1 e=feather em=#3a5a9a
r88_3b_album book c=#2a5a4a e=flower em=gold
r88_3b_gakufu paper form=sheet staff=1
r88_3b_hitoji paper form=sheet kanji=1 c=#fffaf0 b=#d83a2a
r88_fr_earring ear m=gold g=#e83a4a cut=long
r88_fr_ring ring m=silver e=lotus bare=1 g=#c8b0ff r=3.6
r88_fr_bangle bangle m=silver e=lotus c=#6a5ac0 g=#ffffff
r88_fr_sougetsu flower c=#5a8af0 b=#a8c8ff n=8 stem=#5a9a60 g=#f0f4ff
r88_fr_hanabatake book c=#c85a8a e=flower em=#ffe8a0 mk=#58b058
r88_fr_sabi book c=#6a8a8a e=shield em=#d8944a
r88_fr_kakigori book c=#3a8ac8 e=flake em=#ffffff mk=#e8485a
r88_fr_heiter book c=#e8e0d0 e=cross em=#b88a30
r88_fr_tenbin tool form=scale m=gold g=#c82a5a
r88_fr_sekirin rock c=#8a8494 dull=1 e=ring em=#6a3a9a
r88_sk_seigyo gadget form=limiter c=#c8ccd8 g=#f07aa8 met=1
r88_sk_germa ring m=#8a9498 g=#5a7a78 cut=sq b=#c8d4d8
r88_sk_coffee snack form=jelly c=#4a2418
r88_sk_houtai gauze c=#fbf8f0
r88_sk_ramen bowl c=#3a5ab8 b=#ffffff noodle=#f8d870 soup=#a86a30 egg=1 green=#58b048 sticks=#c8944a
r88_sk_aura aura c=#ffc83a
r88_sk_juzu beads beads=#a8683a,#e8c868 n=18 tas=#c83a5a
r88_sk_suisho orb g=#b8a0e8 st=wood
r88_sk_memo paper form=sheet e=eye em=#3a5a8a
// ── 第4部 第3章 第2幕（第146回） ──
c14bf_ring matsuri form=rings
// ── 第5部 第1章 第1幕（第150回） ──
c15bs_flute sougen form=horn
c15bs_plume feather c=#5a9ae0 b=#ffffff two=#f0a05a g=#ffd84a
c15bs_scale sougen form=disc
fdf_scarf scarf c=#ff7a4a b=#ffe070 e=star
c15bf_wings sougen form=tonbo
c15bf_plush sougen form=dosun
c15cs_neck mitsurin form=kubi
c15cf_clock mitsurin form=tokei
c15df_plush tani form=aibou
c16af_yugemaru kotatani form=yugemaru
c17df_brooch badge m=silver c=#fffaf0 e=heart g=#ff8a9a
c17cf_bag bag form=sack c=#c89058 e=leaf
c18af_glove funatetsu form=te
c18af_mimi funatetsu form=mimi
c18af_hane funatetsu form=hane
c18df_erimaki edamori form=erimaki
c19af_akari hobune form=mizu
c19bf_mimi otokemuri form=mimi
c18cf_akari hobune form=akari
c18cf_eri hobune form=eri
c18cf_mado hobune form=mado
c18bf_obi bintsuna form=obi
c18bf_megane bintsuna form=megane
c18bf_kanzashi bintsuna form=kanzashi
c17bf_kubi neck m=gold beads=#e87c5c,#ffe08c,#8cd0b8 cut=round g=#e87c5c
c17af_makura tetsuha form=makura
c16df_hiemoe hikamori form=hiemoe
c16bf_koura yamayama form=koura
c15d_first_step tani form=ashiato
c15af_float kaigan form=float c=#e8442c
c15af_foot kaigan form=foot c=#5aa868 b=#c8e87a
`);

// 表に ない 品（これから ふえる もの）: 名前の ことばから
const COLOR = [[/炎|火|太陽|溶岩|マグマ/, '#e8482a'], [/氷|雪|水晶/, '#a8e4ff'], [/水|海|波|潮|しずく/, '#3a9ae8'], [/風|空|雲|つばさ/, '#7ad8c8'], [/森|葉|大地|木/, '#58b058'], [/雷|星|光|金/, '#ffd84a'], [/月|夜/, '#c8c0ff'], [/闇|影|魔/, '#8a4ae0'], [/花|きずな|愛/, '#f07aa8']];
const SIGN = [[/炎|火/, 'flame'], [/氷|雪/, 'flake'], [/水|しずく/, 'drop'], [/波|海|潮/, 'wave'], [/風/, 'swirl'], [/星/, 'star'], [/月/, 'moon'], [/竜/, 'dragon'], [/歯車/, 'gear'], [/時計|時/, 'clock'], [/花/, 'flower'], [/葉|森/, 'leaf'], [/雷/, 'bolt'], [/太陽|日/, 'sun'], [/貝/, 'shell']];
function guess(it) {
  const n = it?.name || '', c = COLOR.find(([re]) => re.test(n))?.[1] || '#5a9ae0', e = SIGN.find(([re]) => re.test(n))?.[1];
  const t = /指輪|ゆびわ|リング/.test(n) ? ['ring', 'm=gold', `g=${c}`] : /腕輪|うでわ|ブレス/.test(n) ? ['bangle', 'm=gold', `g=${c}`, ...(e ? [`e=${e}`] : ['cut=hex'])] : /首|くびかざり|ネックレス/.test(n) ? ['neck', 'm=gold', `g=${c}`, 'cut=drop'] : /ペンダント|ロケット/.test(n) ? ['pend', 'm=gold', `g=${c}`, 'cut=dia']
    : /イヤリング|ピアス|耳/.test(n) ? ['ear', 'm=gold', `g=${c}`, 'cut=drop'] : /ブローチ/.test(n) ? ['brooch', 'm=gold', `c=${c}`, `e=${e || 'star'}`] : /バッジ|しるし/.test(n) ? ['badge', 'm=gold', `c=${c}`, `e=${e || 'star'}`] : /くつ|ブーツ/.test(n) ? ['shoes', 'form=boot', `c=${c}`] : /はね|羽/.test(n) ? ['feather', `c=${c}`]
      : /書|本/.test(n) ? ['book', `c=${c}`, `e=${e || 'star'}`] : /札|ふだ/.test(n) ? ['ofuda', `c=${c}`, `e=${e || 'star'}`] : /玉|オーブ/.test(n) ? ['orb', `g=${c}`] : /石|かけら/.test(n) ? ['rock', `g=${c}`] : /すず|ベル/.test(n) ? ['bell', `c=${c}`] : /マフラー|スカーフ/.test(n) ? ['scarf', `c=${c}`] : /マント/.test(n) ? ['cape', `c=${c}`] : /紋章/.test(n) ? ['crest', `c=${c}`, `e=${e || 'star'}`] : ['charm', `c=${c}`, `e=${e || 'star'}`];
  return t;
}
const rows = new Map();
export function rowOf(id, it) {
  let S = rows.get(id);
  if (!S) { S = readLook(ACC.get(id) || guess(it)); if (typeof S.c !== 'string') S.c = undefined; rows.set(id, S); }
  return S;
}
