











export const GEAR_SETS = {

super_paopei: {
name: 'スーパー宝貝',
items: ['r88_raikoben', 'r88_kinben', 'r88_taikyoku', 'r88_kinkosen', 'r88_keisei', 'r88_rokkon', 'r88_banko'],
rule: 'own',
tiers: [
{ n: 2, rule: 'wear', bonus: { mag: 10, mp: 20 }, text: '1人が2つつけると、攻撃魔力+10・最大MP+20' },
{ n: 3, rule: 'wear', bonus: { mag: 20, mp: 40 }, text: '1人が3つつけると、攻撃魔力+20・最大MP+40' },
{ n: 3, title: '宝貝の使い手', text: '3つ持つと、称号「宝貝の使い手」' },
{ n: 7, title: 'スーパー宝貝の主', text: '7つ全部持つと、称号「スーパー宝貝の主」' },
],
},

seven_orbs: {
name: '七つの玉',
items: ['r88_orb_fire', 'r88_orb_water', 'r88_orb_ice', 'r88_orb_dark', 'r88_orb_gold', 'r88_orb_big', 'r88_orb_tou'],
rule: 'own',
tiers: [
{ n: 7, title: '七つの玉の主', text: '7つ全部持つと、称号「七つの玉の主」' },
],
},

fujin_raijin: {
name: '風神と雷神',
items: ['r88_fujin_sword', 'r88_raijin_sword'],
rule: 'own',
tiers: [
{ n: 2, title: '風と雷の剣士', text: '2本とも持つと、称号「風と雷の剣士」' },
],
},




nataku: {
name: 'なたの宝貝',
items: ['r88_kenkonken', 'r88_kontenryo', 'r88_kinsen', 'r88_kasenso', 'r88_fukarin'],
rule: 'own',
tiers: [
{ n: 3, bonus: { agi: 12 }, text: '3つ持って、1つでもつけていると、素早さ+12' },
{ n: 5, title: '宝貝の少年', text: '5つ全部持つと、称号「宝貝の少年」' },
],
},

kotenka: {
name: '黄天化の剣',
items: ['r88_bakuya', 'r88_bakuya2', 'r88_sanshin'],
rule: 'own',
tiers: [
{ n: 2, fx: [{ k: 'el_light', v: 3 }], text: '2つ持って、1つでもつけていると、光の力+3' },
],
},

jutenkun: {
name: '十天君のじん',
items: ['r88_jin_kanpyo', 'r88_jin_retsuen', 'r88_jin_fuko', 'r88_jin_tenzetsu', 'r88_jin_kosa', 'r88_jin_kinko'],
rule: 'own',
tiers: [
{ n: 3, title: 'じんの使い手', text: '3つ持つと、称号「じんの使い手」' },
{ n: 6, title: '十天君', text: '6つ全部持つと、称号「十天君」' },
],
},

igai_maou: {
name: '異界の魔王の武器',
items: ['r88_gorun', 'r88_galvaira', 'r88_nezard', 'r88_bodigar', 'r88_ragud'],
rule: 'own',
tiers: [
{ n: 3, title: '魔王の武器の使い手', text: '3つ持つと、称号「魔王の武器の使い手」' },
{ n: 5, title: '闇を打つ者', text: '5つ全部持つと、称号「闇を打つ者」' },
],
},

rekka_fujin_raijin: {
name: '風神と雷神（魔導具）',
items: ['r88_fujin', 'r88_raijin'],
rule: 'party',
tiers: [
{ n: 2, bonus: { str: 10, mag: 10 }, text: '2人が1つずつつけると、戦いの間、みんなの攻撃力と攻撃魔力+10' },
{ n: 2, rule: 'own', title: '風と雷の魔導具使い', text: '2つとも持つと、称号「風と雷の魔導具使い」' },
],
},

eikai_kokai: {
name: '影界玉と光界玉',
items: ['r88_eikai', 'r88_kokai'],
rule: 'own',
tiers: [
{ n: 2, resist: { dark: 0.8 }, text: '2つとも持って、どちらかをつけていると、闇に強い' },
],
},

enzui_hyoma: {
name: 'えん水と氷魔えん',
items: ['r88_ensui', 'r88_hyoma'],
rule: 'own',
tiers: [
{ n: 2, fx: [{ k: 'el_ice', v: 3 }], text: '2つとも持って、どちらかをつけていると、氷の力+3' },
],
},

sekichu_tetsugan: {
name: '石柱と鉄丸',
items: ['r88_sekichu', 'r88_tetsugan'],
rule: 'wear',
tiers: [
{ n: 2, bonus: { def: 20 }, text: '1人が2つつけると、守備力+20' },
],
},

shinryo: {
name: '神りょしん刀',
items: ['r88_shinryo'],
rule: 'party',
tiers: [
{ n: 2, fx: [{ k: 'chase', v: 4 }], text: '2人が1本ずつつけると、戦いの間、みんな追撃+4' },
],
},

shikon_kakera: {
name: '四こんの玉のかけら',
items: ['r88_iy_kakera1', 'r88_iy_kakera2', 'r88_iy_kakera3', 'r88_iy_kakera4', 'r88_iy_kakera5'],
rule: 'own',
tiers: [
{ n: 3, title: 'かけら集め', text: '3つ持つと、称号「かけら集め」' },
{ n: 5, title: '四こんの玉を集めし者', text: '5つ全部持つと、称号「四こんの玉を集めし者」。竜りんの鉄さいがを持って鍛冶屋でかけらを鍛えると、四こんの玉になる' },
],
},

yami_hihou: {
name: '闇の三大秘宝',
items: ['r88_yh_goma', 'r88_yh_ankoku', 'r88_yh_gakidama'],
rule: 'own',
tiers: [
{ n: 2, resist: { dark: 0.8 }, text: '2つ持って、どれかをつけていると、闇に強い' },
{ n: 3, title: '闇の三大秘宝の主', text: '3つ全部持つと、称号「闇の三大秘宝の主」' },
],
},
};

export const SET_RULES = ['wear', 'own', 'party'];
export const tierRule = (set, tier) => tier.rule || set.rule;




Object.assign(GEAR_SETS, {

jusen: {
name: '呪泉郷の水とお湯のやかん',
items: ['r88_rm_nyan', 'r88_rm_panda', 'r88_rm_buta', 'r88_rm_yakan'],
rule: 'own',
tiers: [
{ n: 2, cancel: 'r88_rm_yakan', text: 'お湯のやかんを持っていて、水をつけていると、水の下がる所が消える' },
{ n: 4, title: '水とお湯の格闘家', text: '4つ全部持つと、称号「水とお湯の格闘家」' },
],
},

shisui_kaisui: {
name: '止水おけと開水つぼ',
items: ['r88_rm_shisui', 'r88_rm_kaisui'],
rule: 'own',
tiers: [
{ n: 2, fx: [{ k: 'guard_paralyze', v: 4 }, { k: 'guard_sleep', v: 4 }, { k: 'guard_confuse', v: 4 }], text: '2つとも持って、どちらかをつけていると、マヒ・ねむり・混乱にかかりにくい' },
],
},

nube_three: {
name: 'ぬ〜べ〜の3つの道具',
items: ['r88_nb_kannon', 'r88_nb_suisho', 'r88_nb_nenju'],
rule: 'own',
tiers: [
{ n: 3, fx: [{ k: 'slay_spirit', v: 5 }], text: '3つとも持って、1つでもつけていると、幽霊キラー+5' },
],
},
});


Object.assign(GEAR_SETS, {

shinobi7: {
name: '忍刀七人衆の刀',
items: ['r88_nr_kubikiri', 'r88_nr_samehada', 'r88_nr_nuibari', 'r88_nr_kabutowari', 'r88_nr_shibuki', 'r88_nr_kiba', 'r88_nr_hiramekarei'],
rule: 'own',
tiers: [
{ n: 4, title: 'きりの里の刀集め', text: '4本持つと、称号「きりの里の刀集め」' },
{ n: 7, title: '忍刀七人衆', text: '7本全部持つと、称号「忍刀七人衆」' },
],
},

rikudo_hougu: {
name: '六道仙人の宝具',
items: ['r88_nr_basho', 'r88_nr_benihyoutan', 'r88_nr_kohaku', 'r88_nr_koukin', 'r88_nr_shichisei'],
rule: 'own',
tiers: [
{ n: 3, fx: [{ k: 'paralyze', v: 4 }], text: '3つ持って、1つでもつけていると、マヒの力+4（ふうじる力が強くなる）' },
{ n: 5, title: '六道仙人の宝具の主', text: '5つ全部持つと、称号「六道仙人の宝具の主」' },
],
},

totsuka_yata: {
name: 'とつかの剣とやたの鏡',
items: ['r88_nr_totsuka', 'r88_nr_yata'],
rule: 'wear',
tiers: [
{ n: 2, fx: [{ k: 'counter', v: 6 }], text: '1人が2つともつけると、反撃が出やすい' },
],
},

hashira9: {
name: '柱の刀',
items: ['r88_km_mizu', 'r88_km_honoo', 'r88_km_mushi', 'r88_km_oto', 'r88_km_koi', 'r88_km_hebi', 'r88_km_kaze', 'r88_km_kasumi', 'r88_km_tekkyu'],
rule: 'own',
tiers: [
{ n: 3, title: '柱げいこの剣士', text: '3本持つと、称号「柱げいこの剣士」' },
{ n: 6, title: '柱に認められた剣士', text: '6本持つと、称号「柱に認められた剣士」' },
{ n: 9, title: '九人の柱の友', text: '9本全部持つと、称号「九人の柱の友」' },
],
},
});


Object.assign(GEAR_SETS, {

dragon_balls: {
name: 'ドラゴンボール',
items: ['r88_db_ball1', 'r88_db_ball2', 'r88_db_ball3', 'r88_db_ball4', 'r88_db_ball5', 'r88_db_ball6', 'r88_db_ball7'],
rule: 'own',
tiers: [
{ n: 7, title: 'ドラゴンボールを集めし者', text: '7つ全部持つと、称号「ドラゴンボールを集めし者」。星見の丘の祭壇で、願いを1つかなえてもらえる' },
],
},

potara: {
name: 'ポタラ',
items: ['r88_db_potara'],
rule: 'party',
tiers: [
{ n: 2, bonus: { str: 20, mag: 20 }, text: '2人が1つずつつけると、戦いの間、みんなの攻撃力と攻撃魔力+20' },
],
},

santoryu: {
name: '三刀流',
items: ['r88_op_wado', 'r88_op_kitetsu', 'r88_op_yubashiri', 'r88_op_shusui', 'r88_op_enma'],
rule: 'own',
tiers: [
{ n: 3, fx: [{ k: 'chase', v: 6 }], text: '3本持って、どれかをつけていると、追撃+6' },
{ n: 5, title: '三刀流の剣士', text: '5本全部持つと、称号「三刀流の剣士」' },
],
},
});


Object.assign(GEAR_SETS, {

tinbe_rochin: {
name: 'ティンベーとローチン',
items: ['r88_ks_tinbe', 'r88_ks_rochin'],
rule: 'wear',
tiers: [
{ n: 2, fx: [{ k: 'counter', v: 6 }], text: '1人が2つともつけると、反撃が出やすい' },
],
},

conan_kick: {
name: 'シューズとボール射出ベルト',
items: ['r88_cn_shoes', 'r88_cn_belt'],
rule: 'wear',
tiers: [
{ n: 2, fx: [{ k: 'chase', v: 6 }], text: '1人が2つともつけると、追撃が出やすい（ボールをけりこむ）' },
],
},
});


Object.assign(GEAR_SETS, {

henshin_pen: {
name: '変身ペン',
items: ['r88_sm_pen_mercury', 'r88_sm_pen_mars', 'r88_sm_pen_jupiter', 'r88_sm_pen_venus'],
rule: 'party',
tiers: [
{ n: 4, bonus: { mag: 12 }, text: '4人が1本ずつつけると、戦いの間、みんなの攻撃魔力+12' },
],
},

talisman: {
name: 'タリスマン',
items: ['r88_sm_sword', 'r88_sm_mirror', 'r88_sm_orb'],
rule: 'own',
tiers: [
{ n: 3, title: 'タリスマンの守り手', text: '3つ全部持つと、称号「タリスマンの守り手」。鏡の湖のほとりの水晶の台へ行くと、聖はいが現れる' },
],
},
});


Object.assign(GEAR_SETS, {

frozen_spirits: {
name: '4つのせいれいのしるし',
items: ['r88_fz_mark_wind', 'r88_fz_mark_fire', 'r88_fz_mark_water', 'r88_fz_mark_earth'],
rule: 'own',
tiers: [
{ n: 4, title: '第5の精霊', text: '4つ全部持つと、称号「第5の精霊」。白銀の湖の北のほとりの、氷の石の台へ行くと……？' },
],
},
});





const ABAN_RES = (k) => Object.fromEntries(['sleep', 'poison', 'confuse', 'paralyze', 'blind', 'silence'].map((s) => [s, k]));
Object.assign(GEAR_SETS, {
aban_mark: {
name: 'アバンのしるし',
items: ['r88_da_mark_blue', 'r88_da_mark_green', 'r88_da_mark_red', 'r88_da_mark_white', 'r88_da_mark_purple'],
rule: 'party',
tiers: [
{ n: 1, resist: ABAN_RES(0.9), text: 'パーティーで1つつけると、戦いの間、みんなが状態異常に少しかかりにくい' },
{ n: 2, resist: ABAN_RES(0.8), text: 'パーティーで2つつけると、もっとかかりにくい' },
{ n: 3, resist: ABAN_RES(0.7), text: 'パーティーで3つつけると、もっとかかりにくい' },
{ n: 4, resist: ABAN_RES(0.6), text: 'パーティーで4つつけると、とてもかかりにくい' },
{ n: 5, resist: ABAN_RES(0.5), text: 'パーティーで5つ全部つけると、一番かかりにくい' },
],
},
tenchi_matou: {
name: '天地魔闘',
items: ['r88_da_kouma', 'r88_da_kigan', 'r88_da_yami'],
rule: 'wear',
tiers: [
{ n: 3, fx: [{ k: 'counter', v: 8 }], text: '1人が3つともつけると、反撃が出やすい' },
],
},
roto: {
name: 'ロトの装備',
items: ['r88_dq_roto_sword', 'r88_dq_roto_armor', 'r88_dq_roto_shield', 'r88_dq_roto_helm', 'r88_dq_roto_mark'],
rule: 'own',
tiers: [
{ n: 3, rule: 'wear', bonus: { str: 10, mag: 10 }, text: '1人が3ついじょうつけると、攻撃力と攻撃魔力+10' },
{ n: 5, title: 'ロトの血をひく者', text: '5つ全部持つと、称号「ロトの血をひく者」。まぼろしの回廊の、竜王のひ孫に挑戦できる' },
],
},
tenku: {
name: '天空の装備',
items: ['tenku_sword', 'tenku_mail', 'r88_dq_tenku_shield', 'r88_dq_tenku_helm'],
rule: 'own',
tiers: [
{ n: 4, rule: 'wear', resist: { fire: 0.8, ice: 0.8 }, text: '1人が4つともつけると、炎と氷に強い' },
{ n: 4, title: '天空の勇者', text: '4つ全部持つと、称号「天空の勇者」' },
],
},
});


Object.assign(GEAR_SETS, {



deathly_hallows: {
name: '死の秘宝',
items: ['elder_wand', 'invisible_cloak', 'r88_hp_stone'],
rule: 'wear',
tiers: [
{ n: 3, fx: [{ k: 'endure', v: 1 }], text: '1人が3つともつけると、1つの戦いで1回、倒れるダメージを受けてもHP1で残る（ふんばる）' },
{ n: 3, rule: 'own', title: '死の秘宝の主', text: '3つ全部持つと、称号「死の秘宝の主」' },
],
},

hogwarts4: {
name: 'ホグワーツの4つの品',
items: ['r88_hp_gsword', 'r88_hp_diadem', 'r88_hp_cup', 'r88_hp_locket'],
rule: 'own',
tiers: [
{ n: 2, title: 'ホグワーツの品探し', text: '2つ持つと、称号「ホグワーツの品探し」' },
{ n: 4, title: '4つのりょうの友', text: '4つ全部持つと、称号「4つのりょうの友」' },
],
},
});



Object.assign(GEAR_SETS, {
gym_badge: {
name: 'ジムバッジ',
items: ['r88_pk_b_gray', 'r88_pk_b_blue', 'r88_pk_b_orange', 'r88_pk_b_rainbow', 'r88_pk_b_pink', 'r88_pk_b_gold', 'r88_pk_b_crimson', 'r88_pk_b_green'],
rule: 'own',
tiers: [
{ n: 3, title: 'ジムめぐりのトレーナー', text: '3つ持つと、称号「ジムめぐりのトレーナー」' },
{ n: 6, title: 'うでききのトレーナー', text: '6つ持つと、称号「うでききのトレーナー」' },
{ n: 8, title: 'ポケモンリーグの挑戦者', text: '8つ全部持つと、称号「ポケモンリーグの挑戦者」。まぼろしの回廊の、チャンピオン・ワタルに挑戦できる' },
],
},
});





Object.assign(GEAR_SETS, {
imperial_scholar: {
name: 'こうていの学徒',
items: ['r88_sf_mask', 'r88_sf_suit', 'r88_sf_order', 'r88_sf_stiletto', 'r88_sf_dress', 'r88_sf_hairpin', 'r88_sf_horns', 'r88_sf_peanuts',
'r88_sf_chimera', 'r88_sf_penguin', 'r88_sf_stella', 'r88_sf_tonitrus', 'r88_sf_collar', 'r88_sf_racket', 'r88_sf_exo', 'r88_sf_cap'],
rule: 'own',
tiers: [
{ n: 8, need: 'r88_sf_stella', title: 'こうていの学徒', text: '星（ステラ）を持っていて、SPY×FAMILYの品を合わせて8ついじょう持つと、称号「こうていの学徒」' },
],
},
kouan_ken: {
name: '光と闇の2本の剣',
items: ['r88_or_white', 'r88_or_black'],
rule: 'own',
tiers: [
{ n: 2, fx: [{ k: 'el_light', v: 4 }, { k: 'drain', v: 4 }], text: '2本とも持って、どちらかをつけていると、光の力とHP吸収の両方がのる' },
{ n: 2, title: '光と闇の二刀の主', text: '2本とも持つと、称号「光と闇の二刀の主」' },
],
},
});




Object.assign(GEAR_SETS, {
kagami_renge: {
name: '鏡蓮華の指輪と腕輪',
items: ['r88_fr_ring', 'r88_fr_bangle'],
rule: 'pair',
tiers: [
{ n: 2, bonus: { hp: 60 }, text: '指輪と腕輪を、2人が1つずつつけると、戦いの間、その2人の最大HP+60' },
],
},
});
