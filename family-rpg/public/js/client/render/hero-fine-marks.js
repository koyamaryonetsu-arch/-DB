// 武器と たての 見分け（res 8 と 札の 絵）: 形が おなじで 見分けの つかない 品に、名前に 合う 色と しるしを つける
//   「id 色 しるし」… 色: 下の COL か #…（にぎり・石・やいばの うすい 色に なる） しるし: SHAPES（hero-fine-regal-kit.js・gear-icon-acc.js）の 名前。- は なし
//     b=0 やいばは そめない  b=#… やいばの 色
//   「id o=形 …」… 名前の とおりの 道具の 絵に する（形は gear-icon-acc.js・gear-icon-goods.js の F。ax・ay … にぎる 所、hold … 持った ときの 大きさ）
//   着た 絵（hero-fine.js）と 札の 絵（gear-icon-paint.js）の 両方が ここを みる。フィールドの 小さい 絵（res 4）は かえない
import { mixC } from './hero-raster.js';
import { readLook } from './hero-fine-gear-list.js';
import { metal6, cloth6, gem6 } from './hero-fine-canvas.js';
import { emblem, metalOf } from './hero-fine-regal-kit.js';
import { fineWeapon } from './hero-fine-arsenal.js';
import { fineSword, hasFineSword } from './hero-fine-gear.js';
import { fineShieldOf } from './hero-fine-shields.js';
import { drawForm } from './gear-icon-acc.js';
import './gear-icon-goods.js'; // 道具の 形を 足す
import './gear-icon-c18c.js'; // 第6部 第1章 第3幕の 品
import './gear-icon-c18d.js'; // 第4幕の 品
import './gear-icon-c19a.js'; // 第2章 第1幕の 品
import './gear-icon-c19b.js'; // 第2幕の 品

const COL = { red: '#d8302a', rose: '#e0486a', pink: '#f080b0', mag: '#c840b0', pur: '#7a40c8', vio: '#4a2a8a', nav: '#24357c', blu: '#2a66d8', sky: '#48b0f0', aqu: '#58d8e8', tea: '#1f9a90', grn: '#2f9a48', lim: '#8ac838', oli: '#6a7a2a', yel: '#f4cc30', gol: '#d8a028', org: '#f08028', brn: '#8a5428', san: '#c8a468', cop: '#b8622c', wht: '#f2f0fa', gry: '#8e90a0', blk: '#2c2836', cre: '#f0dca8' };
const parse = (t) => new Map(t.trim().split('\n').filter((l) => l && l[0] !== '/').flatMap((l) => l.split(' | ')).map((l) => { const [id, ...r] = l.trim().split(/\s+/); return [id, r]; }));
export const MARKS = parse(`
// ── 剣・刀 ──
c14ds_sword #f0a83c lamp b=0 | c14d_t_sword #ffcf5a heart b=#fff0c8
c15as_sword o=kaigan form=fang c=#2a8a7a b=#ff8a3a ax=-5 ay=5 hold=0.62
c18as_sword o=funatetsu form=ken ax=-5 ay=5 hold=0.62 | c18ac_sword o=funatetsu form=ken star=1 c=#a4b4d8 ax=-5 ay=5 hold=0.62
c19as_sword o=nenoumi form=naginata ax=-5 ay=5 hold=0.64
c19bs_sword o=otokemuri form=shiokiri ax=-5 ay=5 hold=0.6
c18ds_sword o=edamori form=ken ax=-5 ay=5 hold=0.62
c18cs_sword o=hobune form=ken ax=-5 ay=5 hold=0.62
c18bs_sword o=bintsuna form=ken ax=-5 ay=5 hold=0.62
c17cs_sword o=tetsuha form=ken c=#ff9a5c b=#5cc8f0 g=#ffe04a ax=-5 ay=5 hold=0.62
c17ccs_sword o=yamayama form=ken c=#7cc460 b=#f0b048 ax=-5 ay=5 hold=0.62
c17as_sword o=tetsuha form=ken ax=-5 ay=5 hold=0.62
c16ds_sword o=hikamori form=ken ax=-5 ay=5 hold=0.62
c16as_sword o=kotatani form=ken ax=-5 ay=5 hold=0.62
c16bcs_sword o=yamayama form=ken ax=-5 ay=5 hold=0.62
c15ds_sword o=tani form=taiken ax=-5 ay=5 hold=0.62
c15bs_sword o=sougen form=blade ax=-5 ay=5 hold=0.62
masamune sky spark | r88_kikuichi pur flower | r88_zansen gry bolt b=0 | r88_hyoma aqu flake | r88_iy_bakusaiga grn dragon | r88_yh_hiei blk eye b=0 | r88_yh_makoku red moon | r88_km_tsuba red flame b=#4a4456
r88_km_kasumi aqu cloud | r88_km_kaminari yel bolt | r88_km_hajimari red sun b=#6a2a34 | r88_op_wado wht - | r88_op_kitetsu red skull b=#f0a8a8 | r88_op_shusui rose - b=#4a3a50 | r88_op_enma pur flame | r88_op_amenohabakiri sky feather
r88_ks_gatotsu nav claw b=0 | r88_ks_kikuichi gol flower b=0 | r88_ks_fuyutsuki sky moon | r88_dr_denko yel bolt | r88_ab_meito red leaf b=0 | j5_rurouni org heart b=0 | j5_samurai blk swirl b=0 | j5_kisatsu blu wave
j5_hitokiri blk moon b=#54506a | j5_shogun gol crown | j5_himura pur dragon | j5_abarenbo_shogun grn leaf b=0 | j5_hiten sky dragon | master_sakabatou pink feather b=0
solitus_dawn_sword pink star | cs_alch_sword org dawn | p6_kodai_sword brn root b=0 | p6_ruin_sword san door b=0 | p6_tick_sword cop clock b=0 | p6_alch_sword yel glass | p6t_tower_sword nav tower b=0
p6z_heart_sword rose heart | c6w_sword gol crown b=0 | c6w_phantom vio clock | c7t_temple_sword grn door | c7s_island_sword blu wave | c7st_beacon_sword yel lamp b=0 | c8rt_last_sword tea clock | c14as_sword gry cloud
lake_holy_sword aqu lotus | heaven_earth_sword tea mount b=0 | pz_fivecard_sword red dice b=0 | pz_milky_sword nav orbit | f10k_river_sword sky drop | r88_kusanagi lim leaf | r88_nr_totsuka red gem | r88_hp_gsword red crown b=0 | j5_sword_master wht spark b=0 | j5_sword_saint blk sword b=0
ancient_blade san eye b=0 | et_earth_sword brn mount | c7_kingdom_sword blu shield b=0 | c8at_palace_sword vio moon | pz_ace_sword blk clover b=0 | pz_triple7_sword red coin b=0 | pz_king_clock_sword pur clock | pz_medal_sword gol coin
f8_cloud_sword sky cloud | r88_zanyo red eye | r88_nr_hiramekarei tea wave | r88_db_zsword gry spark b=0 | r88_op_kikoku blk heart b=0 | r88_op_napoleon rose anchor | r88_da_hasha grn dragon b=0 | j5_warrior lim mount | j5_battlemaster red flame b=0
shamshir org - b=0 | crescent_blade yel moon b=0 | majin_scimitar pur eye | r88_fujin_sword grn swirl | r88_zel_wind pur swirl | r88_iy_toukijin vio skull | r88_yh_goma mag skull | r88_op_griffon gol bird b=0 | r88_hg_rin yel dragon b=0
p6r_road_sword nav orbit | c8s_star_sword aqu drop | c9bs_sword gry star b=0 | tmd_blizzard_sword sky flake | r88_yh_jigento org swirl | r88_da_seiou yel star | r88_dq_mk_sword wht crown | j5_magic_knight mag spark
mem_lightshadow_sword vio twin | r88_bakuya wht spark b=0 | r88_iy_tenseiga sky moon b=0 | r88_yh_reiken yel flame | r88_nb_kodai grn eye | r88_nr_shichisei nav star | r88_sm_sword pink orbit | r88_dq_zombiekiller lim cross
kagutsuchi red flame | tmd_flame_king_sword rose crown | ifrit_sword cop skull | sun_sword yel sun b=0 | r88_db_dabura vio flame | r88_ks_mugen blk flame b=0 | j5_enbashira org feather b=0
nichirin red sun b=0 | sakabatou org cross b=0 | r88_db_yajirobe grn paw b=0 | r88_op_yubashiri wht flake b=0 | r88_op_shigure sky drop b=0 | r88_ks_jine blk eye b=0
hayate_sword grn feather b=0 | c7i_snow_sword wht flake b=0 | c12as_sword tea wave | mirage_sword mag cloud | r88_hg_meito rose star b=0
r88_bakuya2 pink spark b=0 | r88_zel_spell vio swirl | r88_ensui blu drop | r88_dq_kiseki lim gem
spirit_bokuto lim leaf b=0 | r88_bokuto o=bokuto c=#b07a44 | r88_rm_bokuto o=bokuto c=#8a5030 b=#2a4aa0
kira_sword yel spark b=0 | frost_blade blu flake b=0 | meteor_sword org star b=0
r88_km_iro gry sun b=0 | r88_db_gohanken red dragon b=0 | r88_fz_hans sky crown b=0
r88_nr_shibuki org flame b=0 | r88_db_trunks sky feather b=0 | r88_ks_wato pur wave b=0
j5_tessaiga_user wht claw b=0 | j5_inuyasha red swirl b=#f8c8c0 | j5_bakuryuha yel dragon b=0 | j5_yokai_bridge pink heart b=0
j5_yaiba blu gem | j5_tenka_kengou red sword
r88_milina pink heart b=0 | pz_seven_sword red clover b=0 | r88_dq_dragonkiller red dragon b=0 | j5_hinokami red sun b=0 | winter_katana wht flake | r88_yh_tameshi yel eye | r88_iy_sounga red skull | r88_iy_bakuryu yel dragon | j5_esports_king mag paw
j5_hatarakikata yel clock b=0 | j5_magic_swordsman red skull b=0 | j5_sun_hokage red leaf b=0 | j5_super_hero yel bolt
// ── オノ ──
c14ds_axe #f0a83c lamp b=0 | c14d_t_axe #ffcf5a heart b=#fff0c8
c19as_axe o=nenoumi form=ono ax=-5 ay=6 hold=0.58
c19bs_axe o=otokemuri form=maki ax=-5 ay=6 hold=0.58
c18ds_axe o=edamori form=ono ax=-5 ay=5 hold=0.62
c18as_axe o=funatetsu form=ono ax=-5 ay=5 hold=0.62
c18bs_axe o=bintsuna form=ono ax=-5 ay=5 hold=0.62
c17cs_axe o=tetsuha form=ono c=#f0804c b=#ffd05c ax=-5 ay=5 hold=0.6
c17as_axe o=tetsuha form=ono ax=-5 ay=5 hold=0.6
c16ds_axe o=hikamori form=ono ax=-5 ay=5 hold=0.6
c15as_axe o=kaigan form=dome c=#d0c0a4 b=#e8543c ax=-5 ay=5 hold=0.6
c15ds_axe o=tani form=ago ax=-5 ay=5 hold=0.6
c15bs_axe o=sougen form=kuwa ax=-5 ay=5 hold=0.6
p6_kodai_axe brn leaf b=0 | p6_beetle_axe pur gear | p6t_bell_axe yel lamp b=0 | c7t_whirl_axe blu swirl | c7s_island_axe san wheel b=#e8d0a0 | c7r_anchor_axe nav anchor b=0 | c7i_snow_axe sky flake | c8ct_iron_axe blk gear b=#6a6678
c9bt_mole_axe brn mount | c12as_axe tea wave | c14as_axe gry cloud b=0 | tmd_sun_axe org sun | tmd_mountain_king_axe grn mount | j5_kaichou gol crown | j5_hyakki_taishou vio skull
tmd_quake_hammer brn mount | thunder_hammer yel bolt b=0 | r88_bodigar red dragon | r88_nr_kabutowari gry - b=0 | r88_dq_majin vio eye | r88_mr_hammer red star b=0 | j5_plumber grn clover b=0 | j5_kinniku_kappa lim drop b=0 | j5_pta_kaichou pink heart b=0
cloudcut_axe sky cloud b=0 | pz_club_axe grn clover b=0 | f8_land_axe brn root | r88_km_oto mag note | r88_da_great org shield b=0
r88_ks_zanbato red wheel b=0 | r88_da_shinku grn swirl | r88_fr_stark blu shield b=0
tmd_red_dragon_axe red flame | r88_iy_banryu gry dragon | j5_chaos_creator mag twin
rock_axe org mount b=0 | magma_pan red flame b=#e85a2a | j5_setsubiya sky flake b=0 | lava_axe org flame | goldsilver_axe gol twin b=0 | magma_hammer red flame | r88_nr_kubikiri nav drop b=0 | r88_db_gyumao rose crown | j5_firefighter red drop b=0 | r88_fz_pick sky flake b=0
// ── 短剣 ──
c14d_t_dagger #ffcf5a heart b=#fff0c8
c18ds_dagger o=edamori form=naifu ax=-5 ay=5 hold=0.5
c18as_dagger o=funatetsu form=naifu ax=-5 ay=5 hold=0.5
c18bs_dagger o=bintsuna form=naifu ax=-5 ay=5 hold=0.5
c17cs_dagger o=tetsuha form=naifu b=#3ca4dc ax=-5 ay=5 hold=0.5
c17as_dagger o=tetsuha form=naifu ax=-5 ay=5 hold=0.5
c16ds_dagger o=hikamori form=naifu ax=-5 ay=5 hold=0.5
c15as_dagger #9ae0e8 shell
c15ds_dagger o=tani form=uzu ax=-5 ay=5 hold=0.5
c14bs_dagger grn leaf
p6_sand_dagger san glass | p6_second_dagger red clock b=0 | p6r_fang_dagger vio star | p6t_wind_dagger cop gear | c6w_dagger nav clock b=0 | c7_kingdom_dagger gry mount | c7t_fang_dagger tea fang | c7s_island_dagger pink shell | c7st_coral_dagger rose root
c7i_snow_dagger sky flake | c9cb_sand_dagger gol glass b=0 | tmd_snowwolf_fang wht paw | tmd_haze_dagger mag cloud | f10_sand_dagger yel glass | a7_crest_dagger blu drop | j5_assassin blk skull b=#5a5468 | p6_kodai_dagger org gem
j5_cook red leaf b=0 | j5_five_star_chef gol star b=0 | shinobi_knife vio swirl b=0 | r88_hg_lankunai red dragon b=0 | r88_niten blk twin b=0 | r88_ks_kodachi blu twin
r88_shinryo grn spark | r88_ab_shinobi grn leaf b=0 | mem_shadowsew_dagger vio moon b=0 | c8bt_yomi_dagger sky flame | j5_black_org gry eye b=0
r88_kougon_kiwami red sword b=0 | j5_doramata vio swirl | traitor_dagger red skull b=0 | c9cs_dagger yel star | r88_ks_renjin brn gear b=0 | r88_km_gizagiza sky cloud b=0 | j5_konoha grn leaf b=0 | j5_black_star red - b=0
// ── つえ ──
c14ds_staff #f0a83c lamp | c14d_t_staff o=spoon c=#f0c040 e=heart
c15as_staff o=kaigan form=spiral c=#f0a8b8 ax=-5 ay=5 hold=0.58
c17bf_mobile o=fune form=mobile ax=-5 ay=5 hold=0.56
c19as_staff o=nenoumi form=shizuku ax=-5 ay=5 hold=0.6
c19bs_staff o=otokemuri form=naruishi ax=-5 ay=5 hold=0.58
c18ds_staff o=edamori form=ichiyo ax=-5 ay=5 hold=0.6 | c18df_tsue o=edamori form=eda ax=-5 ay=5 hold=0.58
c18as_staff o=funatetsu form=tsue ax=-5 ay=5 hold=0.6
c18cs_staff o=hobune form=tsue ax=-5 ay=5 hold=0.6
c18bs_staff o=bintsuna form=tsue ax=-5 ay=5 hold=0.6 | c18bc_staff o=bintsuna form=tsue star=1 ax=-5 ay=5 hold=0.62
c17cs_staff o=tetsuha form=tsue c=#ff9c8c b=#ffd86c g=#ff7a4a ax=-5 ay=5 hold=0.58
c17ccs_staff o=yamayama form=tsue c=#7cc460 b=#f0b048 ax=-5 ay=5 hold=0.58
c17as_staff o=tetsuha form=tsue ax=-5 ay=5 hold=0.58
c16ds_staff o=hikamori form=tsue ax=-5 ay=5 hold=0.58
c16as_staff o=kotatani form=tsue ax=-5 ay=5 hold=0.58
c16bcs_staff o=yamayama form=tsue ax=-5 ay=5 hold=0.58 | c16bf_match o=yamayama form=match ax=-5 ay=5 hold=0.56
c15ds_staff o=tani form=fue ax=-5 ay=5 hold=0.58
c15bs_staff o=sougen form=bouquet ax=-5 ay=5 hold=0.58
c14bf_candy o=matsuri form=cotton c=#ffb8d8
hoshi_great_staff nav star | shiraha_staff wht feather | p6_bell_staff yel lamp | p6_sand_staff san glass | p6r_witch_staff pur clock | p6z_heart_staff rose heart | c7_kingdom_staff grn leaf | c7s_island_staff cre shell | c7st_lamp_staff org lamp
c8at_moon_staff vio moon | c8j_snake_staff lim snake | c8bt_lantern_staff sky lamp | c8k_magic_staff mag spark | c8rt_sand_staff gol clock | c9b_owl_staff brn bird | c12as_staff tea wave | c14as_staff gry cloud | f10k_lake_staff blu drop
r88_sm_stick5 pink heart | r88_or_ochita yel cross | j5_daikenja red ring
ancient_star_staff san star | hoshi_staff blu compass | mem_venus_staff pink star | p6_kodai_staff brn leaf | p6r_shrine_staff red door | c6w_staff cop clock | c7it_north_staff sky flake | c8ct_star_staff aqu orbit | c9bs_staff gry star
merlin_staff pur moon | r88_da_kagayaki yel spark | r88_mr_starrod aqu star | j5_sage grn eye | j5_star_diva mag note | j5_rosetta sky orbit | j5_galaxy_queen vio orbit
raiun_staff yel bolt | gift_miko_staff blu drop | f7_coral_staff rose root | r88_xellos red gem | r88_iy_shakujo gol ring | r88_nr_shakujo blk eye | j5_state_alchemist gry dragon | j5_saiki pink spark | j5_facility_ai aqu gear | j5_touka_madoushi org ring
r88_rm_cologne grn root | r88_nr_nyoi yel - | r88_db_kametsue brn shell | r88_op_soul aqu note | r88_op_shikomi blk skull | r88_or_shibou sky cloud | r88_os_stick brn paw | r88_sk_stick yel butterfly | j5_magician red dice | j5_doraemon blu door
cs_candle_staff org flame | c7i_snow_staff wht flower | rune_staff blu key | aurora_staff grn swirl | tmd_glacier_queen_staff nav crown | r88_rune_orb mag ring | r88_sm_stick4 pink star | r88_sm_beryl blk gem | r88_fz_scepter gol crown | j5_fortune pur eye | j5_snow_queen sky flake
oasis_staff tea leaf | kumo_staff wht cloud | et_spring_staff brn drop | c7t_spring_staff aqu drop | c7l_oasis_staff grn leaf | cloud_staff cre paw | r88_mugen pur eye | r88_da_blackrod blk gem | r88_fr_lawine sky flake
r88_db_kami red cloud | r88_dq_sabaki sky bolt | j5_priest yel cross | j5_elem_teacher org leaf
treant_staff brn root | forest_sage_staff yel eye | r88_hp_vine pur gem | r88_hp_ash red flame | r88_hp_willow sky leaf
nimbus_broom nav cloud | walpurgis_broom vio skull | r88_hp_firebolt red bolt | j5_wizard_student grn feather
j5_archmage aqu twin | j5_psychicer pink eye | j5_nube grn hand | j5_maou vio skull | j5_jigoku_sensei red hand
pharaoh_staff blu eye | r88_db_whis sky orbit | r88_sm_rod rose clock | j5_high_priest wht cross | thunder_staff yel bolt | magic_school_staff red star | r88_da_booster org flame
thunder_god_staff yel bolt | r88_banko nav orbit | j5_grand_magus mag twin | j5_oshiri_tantei pink cloud | j5_detective_king gol crown | j5_tabi_madoshi yel sun | j5_lina pur flame
r88_sm_stecki rose moon | j5_kaito_kid sky moon | r88_hp_holly red feather | r88_hp_hawthorn brn gem | r88_fr_fern pur flower | j5_bucho nav coin | j5_otenki_caster sky sun | j5_homeroom_3b red heart | j5_youtuber red arrow | tmd_dawn_dream_staff pink dawn
r88_op_tact4 yel bolt | j5_kishou sky drop | r88_sm_pinkstick pink heart
// ── やり ──
c14ds_spear #f0a83c lamp | c14d_t_spear o=ofork c=silver
c15as_spear #d88a3a mount
c19as_spear o=nenoumi form=yari ax=-5 ay=5 hold=0.62
c19bs_spear o=otokemuri form=hibashi ax=-5 ay=5 hold=0.64
c18cs_spear o=hobune form=yari ax=-5 ay=5 hold=0.6 | c18cc_spear o=hobune form=yari star=1 ax=-5 ay=5 hold=0.62
c16as_spear o=kotatani form=yari ax=-5 ay=5 hold=0.6
c15cs_spear o=mitsurin form=yari ax=-5 ay=5 hold=0.6
fdf_wand #ffd23c star
c15bf_net o=sougen form=net ax=-5 ay=5 hold=0.6
garuda_spear gol bird | hoshimori_spear nav star | p6_kodai_spear grn leaf | p6_antler_spear brn root b=0 | p6_minute_spear cop clock b=0 | p6r_guide_spear yel compass | p6z_bell_spear org lamp b=0 | c7i_snow_spear sky flake | c8h_bident red skull
c9bt_crystal_spear aqu gem | c12as_spear tea wave | c14as_spear gry cloud | tmd_phoenix_spear red flame | tmd_aurora_lance mag swirl | tmd_ancient_king_spear san eye b=0 | allfather_spear blu crown b=0 | f9_root_spear brn mount | r88_kasenso org flame | j5_guard_god wht shield b=0
cs_tide_spear tea drop | c7t_trident sky wave b=0 | c7s_island_spear san anchor b=0 | sea_trident blu shell | r88_snake_spear lim snake | r88_sansento gol eye b=0 | r88_taishaku pur bolt | j5_kappa_king lim lotus
c8rt_ice_spear aqu feather | c9bs_spear gry star b=0 | glacier_spear blu flake | r88_ragud vio gear | j5_paladin wht cross b=0
steel_spear blu arrow b=0 | pz_roulette_spear red dice b=0 | r88_ks_rochin org sun b=0 | r88_hg_yari yel ring b=0
guardian_halberd grn dragon | f6_flame_spear red flame | r88_kougon_kiba blk fang b=0
j5_civil_local grn shield | j5_career blu arrow | j5_keikyu_president red crown
r88_op_murakumo sky cloud b=0 | j5_guardian gry tower | j5_hyper_rescue org cross | pz_comet_spear yel star | r88_da_masou pur skull | fang_spear wht fang b=0 | gae_bolg red bolt | r88_nr_nuibari sky web b=0 | j5_hikeshi_god red flame | j5_fullmetal gry gear
// ── ツメ・こぶし ──
c14d_t_claw o=glove c=#fff0d0 b=#f0a83c e=heart em=#e8506a
c19as_claw o=nenoumi form=tsume hold=0.5 | c19ac_claw o=nenoumi form=nezume hold=0.5
c19bc_claw o=otokemuri form=shiozume hold=0.5
c18as_claw o=funatetsu form=tsume hold=0.5
c18cs_claw o=hobune form=tsume hold=0.5
c18bs_claw o=bintsuna form=tsume hold=0.5
c17cs_claw o=tetsuha form=tsume c=#ff9ac4 g=#ffe04a hold=0.5
c17as_claw o=tetsuha form=tsume hold=0.5
c16ds_claw o=hikamori form=tsume hold=0.5
c16as_claw o=kotatani form=tsume hold=0.5
c15as_claw #e0a050 claw | c15af_claw o=kaigan form=pincer c=#f0583a hold=0.5
c15cs_claw #8a5a30 leaf | c15cf_hook o=mitsurin form=hook hold=0.5
p6_kodai_claw grn leaf b=0 | p6_scorpion_claw red claw | p6r_night_claw nav star | p6z_cog_claw cop gear b=0 | c6w_claw san clock b=0 | c7t_tide_claw blu wave | c7l_gold_hook gol hook | c12as_claw tea wave | c14as_claw gry cloud | tmd_shadow_stitch_claw vio moon | tmd_volcano_king_claw org flame | pz_time_claw red dice | j5_triple_face blk twin | cs_weasel_claw sky swirl
r88_hg_hakka o=glove c=#f4f0ea b=#d8302a e=flame em=#e8401a | r88_dr_tebukuro o=glove c=#e8483a b=#ffd040 e=star em=#ffe06a
automail_arm o=arm c=#a8b4c8 b=#5a6078 e=gear | r88_hg_buccaneer o=arm c=#8a7a5a b=#c83a2a spike=1 e=claw em=silver | r88_hg_lanarm o=arm c=#c8d0dc b=#2a2834 e=dragon em=#c82a3a | r88_hg_scar o=arm c=#b07a50 b=#3a2a28 e=ring em=#2a1c1c
j5_monk org hand | j5_saiyan red star | j5_super_saiyan yel sun | j5_god_hand wht spark | j5_ss2 sky bolt | j5_rubber rose arrow | j5_nika cre sun | j5_hakaishin pur skull
griffin_claw gol bird b=0 | et_moss_claw grn leaf | kappa_claw lim drop | fenrir_claw sky moon | r88_oni_tsume red skull b=0 | r88_fz_claw wht flake
steel_claw blu shield b=0 | r88_doryu brn mount b=0 | r88_kaze_tsume grn swirl b=0 | r88_iy_suikotsu red skull b=0 | r88_ks_tsume pur eye
desert_wind_claw san swirl | light_claw yel sun | r88_iy_goraishi grn bolt | r88_nr_chakuratou blu wave
scale_claw grn gem | r88_nezard red skull | r88_raijin sky bolt | j5_ss3 yel dragon
j5_hiryu_master red dragon | j5_kuuchou_master sky flake | j5_otenki_shihan blu drop | j5_reikai_tantei grn eye | j5_yusuke sky orbit | j5_tenkaichi_king gol crown
tiger_claw yel paw b=0 | f6_frost_claw sky flake | r88_da_hellclaw vio flame | r88_hg_hoko blk shield b=0 | r88_mr_bell o=bell m=gold c=#e8b030 e=cat em=#fff4d0 | r88_dokumashin o=needle c=#7a3ab0
c9at_star_claw org star | r88_dr_kuuki o=tube c=#48b0e8 b=#ffffff
// ── ムチ ──
c14d_t_whip #ffcf5a heart
c15as_whip o=kaigan form=tail c=#6aa870 b=#e8f0b8 ax=-5 ay=5 hold=0.56
c18ds_whip o=edamori form=muchi ax=-5 ay=5 hold=0.56
c18as_whip o=funatetsu form=muchi ax=-5 ay=5 hold=0.56
c18bs_whip o=bintsuna form=muchi ax=-5 ay=5 hold=0.56
c17cs_whip o=tetsuha form=muchi c=#ff8a7a b=#6cb8f0 g=#ffe04a ax=-5 ay=5 hold=0.56
c17as_whip o=tetsuha form=muchi ax=-5 ay=5 hold=0.56
c16ds_whip o=hikamori form=muchi ax=-5 ay=5 hold=0.56
c15ds_whip o=tani form=sebone ax=-5 ay=5 hold=0.56
c15bf_jarashi o=sougen form=jarashi ax=-5 ay=5 hold=0.56
steel_whip blu gear | r88_bakuryu grn dragon | r88_kuchibashi yel bird | r88_kougon_ryu red dragon | r88_iy_kusarigama o=sickle c=#5a4030 chain=1 | r88_rm_anki sky spark | r88_nr_koukin gol lotus | r88_ks_zankousen blk web | r88_sm_chain pink heart | r88_os_tejou o=cuffs m=silver c=#c8ccd8 | j5_ano_kata blk bird
p6_pendulum_whip cop clock b=0 | c7_kingdom_whip grn leaf | c7t_current_whip aqu swirl | c7g_eel_whip vio wave | c7it_icicle_whip wht flake | c8at_moon_whip yel moon | c9ct_river_whip nav drop | c14as_whip gry cloud | f9_shade_whip blk drop | j5_monster_master red paw | cs_ripple_whip blu wave
p6_kodai_whip grn leaf | p6r_warp_whip pur swirl | p6t_spring_whip gry gear | c8g_gate_whip cop door | c12as_whip tea wave | kizuna_whip rose heart
explorer_whip san compass | r88_rm_ribbon o=wand c=#f070a8 | r88_cn_suspender o=suspend c=#c83a3a | bewitch_whip mag eye | r88_kontenryo red cloud | r88_iy_jakotsu gry snake
r88_kodama lim leaf | r88_yh_rosewhip red flower | tmd_volcano_whip red flame | j5_tamer pink paw | r88_shikigami wht bird | ocean_whip blu whale | milkyway_whip aqu orbit | scorpion_whip red claw | j5_chaos_gunshi vio twin | j5_taikobo sky swirl | j5_top_streamer mag note | j5_fishing_doshi o=rod c=#8a5a30 b=#e8f4ff
// ── おうぎ ──
c14ds_fan #f0a83c lamp | c14d_t_fan #ffcf5a heart
c15as_fan #4a8ac8 feather
c18dc_fan o=edamori form=ougi hold=0.48
c19bs_fan o=otokemuri form=fuigo hold=0.5
c18cs_fan o=hobune form=ougi hold=0.5
c16as_fan o=kotatani form=ougi hold=0.46
c15cs_fan o=mitsurin form=kasa hold=0.46
c14bs_fan #4c9c3c leaf | c14bf_uchiwa o=matsuri form=uchiwa c=#e0342c
cs_phoenix_fan red flame | p6_kodai_fan grn leaf | p6_amber_fan org gem | p6t_cog_fan cop gear | c7_kingdom_fan tea lotus | c7t_shell_fan pink shell | c7s_island_fan lim leaf | c7sl_sail_fan blu anchor | c8bt_pearl_fan wht drop | c8ct_propeller_fan gry swirl | c9b_kirajo_fan mag star | et_akane_fan rose dawn
sphinx_fan san eye | wingbeat_fan sky feather | amanoha_fan wht star | sg_rainbow_fan pink cloud | haze_fan mag cloud | f7_pearl_fan wht shell | j5_kaito o=cards e=crown em=#3a5ab8 | ripple_fan blu wave
r88_or_taifu blu swirl | j5_storm_idol pur note | j5_tenkou_tsukai sky eye | vane_fan yel bird | r88_rm_fujinsen grn swirl | r88_ab_ougi gol leaf | royal_fan red crown
mem_shadow_fan vio twin | r88_sm_harp o=harp c=#58b0f0 | j5_gold_cardman o=cards met=1 e=coin em=#8a4a10 | j5_oogosho red note | j5_shacho gol coin | baku_pillow pur moon | j5_hoshin_gunshi wht swirl | r88_nr_oougi yel moon | j5_kuni_saishou grn scale | j5_world_streamer blu orbit
// ── バット ──
c18ds_bat o=edamori form=konbo ax=-5 ay=5 hold=0.58
c14d_t_bat o=menbo c=#d8a45e
c16df_bachi o=hikamori form=bachi ax=-5 ay=5 hold=0.56
c15as_bat o=kaigan form=club c=#b89a68 ax=-5 ay=5 hold=0.56 | c15af_bone o=kaigan form=bone ax=-5 ay=5 hold=0.54
c16af_milk o=kotatani form=gyunyu ax=-5 ay=5 hold=0.54
c15df_niku o=tani form=niku ax=-5 ay=5 hold=0.54
c15cs_bat o=mitsurin form=bachi ax=-5 ay=5 hold=0.56
c14bs_bat lim leaf | c14bf_apple o=matsuri form=apple c=#e0202c
sg_jackpot_bat red coin | akatsuki_bat org dawn | p6_kodai_bat brn root | p6_oldwood_bat grn leaf | p6r_owl_bat vio clock | p6z_cog_bat cop gear | c9bb_king_mallet o=mallet c=#c88a48 e=crown | homerun_king_bat blu crown | j5_major_leaguer nav star | j5_nitoryu yel twin | j5_hall_of_fame pur arrow | j5_dream_stadium red lamp
yeti_club sky flake | r88_sekkon gry mount | r88_iy_kanazuchi o=mallet c=#8a5a34 head=#8a90a0 | r88_ks_tonfa o=tonfa c=#5a3424 | r88_hp_club red ball
fireball_bat red flame b=0 | cleanup_bat blu star b=0 | r88_rm_club o=club c=#f07ab0 | r88_dr_bat org crown b=0
c8i_imp_club red skull | r88_gomasho gol spark | r88_rm_sosui o=mace c=#e070b0 | r88_sf_racket o=racket c=#d83a3a
r88_shinai red - b=0 | r88_ks_shinai blu sword b=0 | r88_cn_shinai grn sun b=0 | steel_bat blu arrow b=0 | thunderhead_bat yel bolt b=0 | r88_op_hassaikai pur dragon | j5_middleschooler grn arrow b=0
// ── ブーメラン ──
c14ds_boomerang #f0a83c lamp | c14d_t_boomerang o=omote
c15as_boomerang o=kaigan form=rib c=#e87a3a hold=0.46
c19as_boomerang o=nenoumi form=mizukiri hold=0.48
c19bs_boomerang o=otokemuri form=nabebuta hold=0.42
c18cs_boomerang o=hobune form=kaeri hold=0.48
c16as_boomerang o=kotatani form=hoshi hold=0.46
c15ds_boomerang o=tani form=mika hold=0.46
c14bs_boomerang #6cb83c leaf
p6_gear_boomerang cop gear | p6t_hand_boomerang nav clock | c7t_reed_boomerang lim leaf | c7l_river_boomerang blu drop | c7s_island_boomerang grn leaf | c7i_snow_boomerang wht flake | c8rt_fire_boomerang sky flame | c9cb_riddle_boomerang pur eye | tmd_glacier_boomerang aqu flake | f10_gear_boomerang gry gear | r88_galvaira red bird | p6_kodai_boomerang brn root
r88_sanshin o=knives c=#c8a050 | r88_iy_koma o=star form=top m=#c86a3a b=#e8c040 | r88_yh_yoyo o=yoyo c=#5a2a8a e=skull | r88_rm_ball o=ball kind=gym c=#f07ab0 | r88_nb_ball o=ball kind=soccer c=#ffffff e=ofuda | r88_ks_kunai o=knives c=#3a5a9a k=1 | r88_sm_lunap o=ball kind=moon c=#e8c8e8 | r88_hg_meikunai o=knives c=#e07aa0 k=1
comet_boomerang sky orbit | p6r_dust_boomerang gry star | shooting_boomerang yel spark | pz_star_boomerang pink star | j5_jester mag dice | j5_mario org star | c9cs_boomerang yel - 
steel_boomerang blu gear b=0 | r88_rm_hera_small o=spatula c=#d89858 hold=0.42 | r88_hp_quaffle o=ball kind=leather c=#b8402a | r88_mr_green o=shell c=#38a848 | r88_mr_red o=shell c=#d83a2a | r88_mr_spiny o=shell c=#c83a2a spike=1 | r88_mr_egg o=egg c=#f8f4e8 b=#48b048
r88_kaitenju o=orb g=#e8c84a e=compass em=#ffffff | r88_kongenju o=orb g=#5ab0e0 swirl=#ffffff | r88_hekichiju o=orb g=#c86a48 e=mount em=#ffe0b0 | r88_rm_happo o=hoop c=#d8a838 b=#fff0b0 n=8 ng=#e84a4a | r88_cn_belt o=belt c=#4a3a30 m=silver e=ball b=#ffffff | j5_gekka o=cards e=moon em=#3a4a9a
j5_shonen_tantei o=ball kind=soccer c=#ffffff | j5_mimi_robot o=ball kind=plain c=#3a8ae0 e=cat | j5_meitantei o=ball kind=soccer c=#ffe9a0 k=#a8301a | j5_nobu_dora o=ball kind=air c=#c8ecff
r88_kt_card o=gun c=#f0f0f8 b=#3a5ab8 card=1 | r88_dr_shock o=gun c=#e8b83a b=#d83a3a | r88_dr_setchaku o=gun c=#58b070 b=#ffffff
r88_shikishi o=ofuda c=#c83a3a e=bird | r88_rm_bandana o=bandana c=#e8c838 | r88_hg_knife o=knives c=#4a6a4a | r88_dr_radicon o=gadget form=remote c=#d84a3a g=#ffd840 | r88_hizanu gry feather | r88_kougon_an blk eye
icicle_boomerang aqu flake | r88_sm_crescent o=badge form=round m=gold c=#f080b0 e=moon em=#fff0a8 | nagaregumo_boomerang sky cloud | r88_op_kabuto grn claw | r88_kenkonken gol ring | r88_iy_hiraikotsu mag claw | r88_hg_spanner o=spanner c=#c8ccd8
r88_gokoseki o=rock g=#e8d870 form=chip z=0.8 tw=#ffffff | r88_mr_boomflower o=flower c=#f8f0e0 b=#e84a3a n=5 stem=#48a848 g=#ffd840
j5_ninja grn swirl | sky_boomerang sky cloud | r88_op_kurokabuto vio skull | j5_hachiryu_hokage pur dragon | r88_dq_fireboom org flame | j5_hokage blu leaf | j5_mustache red flower
// ── 道具の 形に する 武器 ──
r88_kt_mop blu heart | r88_mr_pan pink crown b=#f090b8 | j5_civil_national o=tool form=stamp m=gold c=#c82a2a e=crown
mushimegane o=glasses form=loupe m=silver c=#8a5a34 g=#d0ecfa | r88_iy_hamayumi o=bow c=#c83a3a b=#f4e8c8 | r88_sm_yumi o=bow c=#ff7a2a b=#ffd84a fire=1 | r88_mr_poltergust o=vacuum c=#d8483a
r88_hp_umbrella o=kasa c=#f07ab0 | r88_mr_parasol o=kasa c=#ffb0d0 b=#ffffff open=1 | r88_or_bigkasa o=kasa c=#3a6ac8 b=#e8e8f8 open=1 | r88_or_kasa o=kasa c=#2c2a36 | r88_rm_bangasa o=kasa c=#c8302a b=#f4e8c8 open=1 wa=1
j5_esper o=spoon c=#d0d4e0 bend=1 | j5_creator o=spoon c=#e8b83a e=spark | r88_tsurizao o=rod c=#7a5a30 b=#ffffff | r88_nb_monosashi o=ruler c=#d8b870 | r88_yh_kai o=oar c=#b07a48 | r88_dr_small o=torch c=#3a9ae0 b=#fff4a0 | r88_dr_big o=torch c=#e84a5a b=#fff4a0 | r88_nb_kannon o=scroll open=1 c=#8a2a3a e=lotus
r88_rm_hera_big o=spatula c=#c8ccd8 | r88_ks_kusarigama o=sickle c=#3a3040 | r88_da_fue o=flute c=#6a4a8a t=#e8c050 n=#c090f0 | r88_mr_barrel o=barrel c=#b07038 e=paw
r88_fz_nose o=carrot | j5_shachiku o=pin form=tiepin m=silver g=#d83a3a | r88_op_jitte o=jitte c=#7a2a34 | r88_nb_sasumata o=fork c=#5a4030 | j5_keikyu_driver o=rail c=#d8302a | r88_monohoshi o=pole c=#8ab04a
// ── たて ──
c14ds_shield #f0a83c lamp
c15as_shield o=kaigan form=scallop c=#ffd0c0 | c15af_board o=kaigan form=surf c=#e8543c b=#3aa8d8
c19as_shield o=nenoumi form=suimon
c19bs_shield o=otokemuri form=kessho
c18ds_shield o=edamori form=tate
c18as_shield o=funatetsu form=tate
c18cs_shield o=hobune form=tate
c18bs_shield o=bintsuna form=tate | c18bc_shield o=bintsuna form=tate star=1
c17cs_shield o=tetsuha form=tate c=#b08ae8 g=#ffe04a | c17ccs_shield o=tetsuha form=tate c=#c89850 g=#6cd068
c17as_shield o=tetsuha form=tate | c17af_kasa o=tetsuha form=kasa
c16ds_shield o=hikamori form=tate
c16as_shield o=kotatani form=yuyake
c16bcs_shield o=yamayama form=tate | c16cf_sori o=yamayama form=sori
c15ds_shield o=tani form=abara
c15bs_shield o=sougen form=leafs
c15cf_drum o=mitsurin form=taiko
yata_mirror red sun | r88_iy_kanna wht moon | r88_rm_nanban cop dragon | r88_nr_yata org flame | r88_sm_mirror tea wave | r88_da_shahal blu spark | r88_dq_mikagami sky drop | r88_hp_mirror rose heart
sg_cloud_shield wht cloud | pz_medal_shield gol coin | f9_root_shield brn root | r88_rm_hadoku grn skull | r88_dr_yamabiko org note | r88_hg_tate blk ring | r88_dq_roto_shield blu bird
c14bf_tray o=matsuri form=tray c=#c8342c
c8rt_iron_shield gry gear | c9at_stone_shield san mount | c9dt_twin_shield mag twin | c10ft_star_shield yel spark | c11at_gate_shield pur door | p6r_crab_shield red claw
c7t_jade_shield grn gem | c9bt_table_shield wht paw | c10dt_summit_shield cre mount | pz_gear_shield red gear | r88_dr_hirari o=cape c=#e03a4a | r88_dq_tenku_shield sky feather
p6_kodai_shield san eye | c10as_shield mag twin | c10bs_shield sky cross | c12as_shield tea wave | kira_shield yel spark
c8bt_flame_shield sky flame | c10wt_melt_shield aqu drop | f10k_river_shield tea wave | p6_hourglass_shield san glass | mem_lamp_shield org flame | c7st_lens_shield yel lamp | snowqueen_shield nav crown | f6_snow_shield pink flower
et_keeper_shield brn leaf | p6z_time_shield cop clock | c10ds_shield yel note | c11cs_shield red dice | c9bs_shield gry gear | c11ds_shield pink door | c7it_dragon_shield blu dragon | tmd_snowflake_shield wht flake | mermaid_shield aqu heart
atlas_shield gol mount | r88_nr_hyoutan o=bottle form=gourd c=#c8a068 t=#8a3a2a | r88_kuryu red dragon | c10bt_mirror_shield pur eye | c8ct_iron_shield blk gear | p6t_dial_shield nav clock | c11bt_moon_shield vio cloud | c14as_shield gry cloud
r88_iron_kasa o=kasa c=#6a7080 b=#4a5060 open=1 wa=1 | r88_ks_tekkou red hand | r88_ks_tinbe grn shell | r88_yh_ankoku vio skull | r88_fr_chest o=ride form=chest c=#a86a34 | r88_yamabiko o=gadget form=shell c=#d8a878 wind=#ffffff
gold_abacus o=abacus | r88_nb_randoseru o=bag c=#2a2834 e=0 | r88_km_hako o=ride form=chest c=#7a5a3a e=web dial=0 | r88_db_koura o=shell c=#48885a | r88_mr_bshell o=shell c=#3a9a48 spike=1 | r88_db_jar o=bottle form=jar c=#f0ece4 b=#5a8ae0 e=spark em=#5a8ae0 | r88_op_impact o=gadget form=shell c=#e8a0b0 burst=#fff0a0 | r88_dr_violin o=violin c=#a8582a | r88_fz_lute o=lute c=#c8904a | r88_muro gry web
r88_rm_placard o=placard | r88_rm_okamochi o=okamochi c=#c8ccd8 | r88_nb_shusseki o=book c=#3a3a44 plain=1 e=hand em=#c83a3a | r88_3b_shusseki o=book c=#2a5a8a plain=1 e=leaf em=gold
`);

const INK = '#140c26';
const lum = (c) => { const n = parseInt(c.slice(1), 16); return ((n >> 16) & 255) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11; };
const memo = new Map();
export function markOf(id) {
  let M = memo.get(id);
  if (M !== undefined) return M;
  const r = MARKS.get(id);
  if (!r) M = null;
  else if (r[0].startsWith('o=')) { const S = readLook([r[0].slice(2), ...r.slice(1)]); if (typeof S.c !== 'string') S.c = undefined; M = { obj: S }; } else {
    const S = readLook(r), c = COL[r[0]] || r[0];
    M = { c, e: r[1] === '-' ? null : r[1], tint: S.b === 0 ? null : typeof S.b === 'string' ? S.b : lum(c) > 200 ? c : mixC(c, '#ffffff', 0.34), grip: mixC(c, INK, lum(c) > 150 ? 0.42 : lum(c) < 70 ? 0.05 : 0.24), gem: lum(c) < 60 ? mixC(c, '#ffffff', 0.3) : c };
  }
  memo.set(id, M);
  return M;
}
// 武器の みため（weaponOf）に 色を のせる
function dress(W, M) {
  const X = { ...W, gemc: M.gem, dyeGrip: M.grip, wrap: M.grip };
  if (M.tint) {
    const t = M.tint;
    if (W.cat === 'staff') { X.orb = M.gem; X.dyeShaft = M.grip; } else if (W.cat === 'fan') { X.c1 = mixC(t, '#ffffff', 0.55); X.c2 = M.c; X.c = M.c; X.dyeFan = M.c; } else if (W.cat === 'whip' || W.cat === 'bat') { X.c = M.c; if (W.cat === 'bat') X.dyeBody = M.c; } else { X.blade = t; X.c = M.c; X.dyeBody = t; }
  }
  return X;
}
// しるし: ひもで さげた 小さな かざり（T: 武器の ざひょう → がめん、o: そとがわ）
const HANG = { sword: [1.7, 2.3], dagger: [1.7, 1.7], axe: [2.6, 0.6], spear: [5.4, 0.4], staff: [0, 0], fan: [-1.0, 0.4], bat: [2.2, 0.6], whip: [0, -2.2] };
const GEM = { boomer: [5.4, 0.1], cross: [4.4, 0], star: [4.0, 0], crescent: [2.7, 5.1], wing: [4.2, 0.1], bone: [5.8, -0.2] }; // ブーメランの まんなかの 石の 所
function hang(cv, W, M, T, o, L) {
  if (!M.e) return;
  const icon = !!cv.icon, side = icon ? 1 : o, m = metalOf(lum(M.c) < 60 ? mixC(M.c, '#ffffff', 0.32) : M.c), g = gem6('#fff4d0');
  if (W.cat === 'claw' || W.cat === 'boomerang') { const b = W.cat === 'claw' ? [-0.5, 0] : GEM[W.shape] || [4, 0], [x, y] = T(b[0], b[1] * o); cv.part({ ol: 'line' }); cv.ell(x, y, 1.75 / 1.2, 1.75, metal6('gold')); emblem(cv, M.e, x, y, 1.25, m, g); return; }
  const h = HANG[W.cat] || HANG.sword, long = W.cat === 'staff' || W.cat === 'spear', u = W.cat === 'staff' ? L - 5.4 : h[0];
  const [x, y] = T(u, h[1] * side), r = icon ? (long ? 2.9 : 2.1) : 1.25, dx = (icon ? (long ? 2.0 : 1.2) : 0.4) * side, d = icon ? (long ? 3.6 : 2.9) : 2.0;
  cv.part({ ol: 'line' });
  cv.stroke([[x, y], [x + dx * 0.7, y + d * 0.3], [x + dx, y + d - r * 0.6]], icon ? 0.3 : 0.2, cloth6(M.grip), { n: [-0.1, -0.3] });
  emblem(cv, M.e, x + dx, y + d + r * 0.4, r, m, g);
}
const ROD = new Set(['rod', 'spoon', 'spatula', 'racket', 'mallet', 'sickle', 'oar', 'ruler', 'pole', 'rail', 'fork', 'jitte', 'needle', 'wand', 'tonfa', 'mace', 'bokuto', 'spanner', 'torch', 'tube', 'carrot', 'violin', 'lute', 'ofork', 'menbo']); // 柄が 左下の 細長い 物
// 道具の 絵を 手に もつ（icon の ときは そのまま）
export function drawObj(cv, S, hx, hy, o) {
  const rod = ROD.has(S.type), T = cv.T, z = +S.hold || (rod ? 0.58 : 0.48), ax = +S.ax || (rod ? -5.2 : 0), ay = S.ay === undefined ? (rod ? 5.2 : 5.4) : +S.ay;
  const s = (T ? T.sy : 1) * z, X = T ? T.ax + hx * T.sx : hx, Y = T ? T.ay + hy * T.sy : hy, m = o > 0 ? 1 : -1;
  cv.T = { ax: X - (16 + ax * m) * s, ay: Y - (21 + ay) * s, sx: s, sy: s, r: s, top: null };
  drawForm(cv, S, m);
  cv.T = T;
}
const plainForm = (cv, S) => { const T = cv.T; cv.xf(1, 1); drawForm(cv, S, 1); cv.T = T; };

// 武器の 部品（K.weapon か K.sword）。ない 形は {}
export function armsOf(W) {
  const M = markOf(W.id);
  if (M?.obj) return { weapon: (cv, a) => (cv.icon ? plainForm(cv, M.obj) : drawObj(cv, M.obj, a.A.hand[0], a.A.hand[1], a.o)) };
  const w = fineWeapon(W);
  if (w) return { weapon: !M ? w : (cv, a) => { w(cv, { ...a, W: dress(a.W, M) }); hang(cv, a.W, M, W.cat === 'whip' ? (u, v) => [a.A.hand[0] + u, a.A.hand[1] + v] : a.hold(null, [0, 0, 0]).T, a.o, W.len || 10); } };
  if (hasFineSword(W)) return { sword: !M ? fineSword : (cv, F, X) => { const id = fineSword(cv, F, dress(X, M)); hang(cv, X, M, F.T, F.c > 0 ? 1 : -1, W.len || 10); return id; } };
  return {};
}
// たての 部品
export function shieldPart(S) {
  const M = markOf(S.id), f = fineShieldOf(S);
  if (M?.obj) return (cv, P, A, X, cx, cy) => { if (cv.icon) plainForm(cv, M.obj); else drawObj(cv, { hold: 0.42, ay: 0, ...M.obj }, cx, cy, A.s || 1); return null; };
  if (!f || !M) return f;
  return (cv, P, A, X, cx, cy, sx) => {
    const c = M.c, r = f(cv, P, A, { ...X, gemc: M.gem, ink: c, ...(['round', 'kite', 'dragon', 'crest', 'shell'].includes(X.kind) || M.tint && X.kind === 'mirror' ? { c: X.kind === 'mirror' ? M.tint : c, dye: c } : {}) }, cx, cy, sx);
    if (M.e && !P.back && !(P.side && !A.near)) { const q = P.side ? 0.75 : 1; cv.part({ ol: 'line' }); cv.ell(cx, cy, (2.1 * q) / 1.2 * 1.06, 2.1, metal6('gold')); cv.part({ ol: 'soft' }); cv.ell(cx, cy, (1.8 * q) / 1.2 * 1.06, 1.8, metalOf(mixC(c, INK, lum(c) > 130 ? 0.62 : 0.4)), { bulge: 0.4 }); emblem(cv, M.e, cx, cy, 1.5, metalOf(mixC(c, '#fffbe8', 0.78)), gem6('#fff4d0'), { sx: q }); }
    return r;
  };
}
