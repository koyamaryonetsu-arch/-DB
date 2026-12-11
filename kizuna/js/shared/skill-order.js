// 第117回 S班: 段の 順（超級職の マスター技 ＜ 伝説 ＜ 幻・きずな）を くらべる 技の 組（docs/plan-r114-skills-kanji.md の「S班の 実装メモ」）
//   同じ 系統（職業の つながり。jobAncestry）・同じ 種類（物理／呪文／返す・1体／全体）で、
//   1. 名前の 同じ 技の 系れつ（NAME_PAIRS。メドローア → ダブルメドローア、らせん丸、打神べん、霊丸 など）
//   2. 看板技どうし（職業Lv10 の 技。下の 段の 職業の 看板技 ＜ 上の 段の 職業の 看板技）
//   を 物さしの 人（その 職業の 超級職・伝説・幻・きずなの 人。tools/sim-r114.mjs order）で くらべる。
//   道具（tools/sim-r114.mjs order）と テスト（test/skills-r117.test.js）で 使う。ゲームでは 使わない
import { JOBS, jobAncestry } from './data/jobs.js?v=101ae38dcea4';
import { ABILITIES } from './data/abilities.js?v=101ae38dcea4';
import { MASTER_R114 } from './data/master-r114.js?v=101ae38dcea4';
import { SKILLS_R117 } from './data/skills-r117.js?v=101ae38dcea4';

// 名前の 同じ 技の 系れつ（下 → 上）
export const NAME_PAIRS = [
  ['am_medroa', 'gm_medroa'], // メドローア ＜ ダブルメドローア
  ['lina_sig', 'kon_dragslave'], // ドラグ・スレイブ ＜ ドラグ・スレイブ・大風
  ['ranma_sig', 'tenkaichi_king_sig'], // 飛竜昇天破 ＜ 霊丸・昇天破
  ['ranma_sig', 'ot_hiryu'], // 飛竜昇天破 ＜ お天気昇天破
  ['inuyasha_sig', 'bakuryuha_sig'], ['bakuryuha_sig', 'hyk_bakuryu'], // ばくりゅうは
  ['yusuke_sig', 'makai_prince_sig'], // 霊丸
  ['mk_sandan', 'tkk_sandan'], ['mk_sandan', 'ky_siren'], // 霊丸・さんだん
  ['hg_oodama', 'sk_rasen'], ['hg_oodama', 'hh_rasen'], // らせん丸
  ['hg_ten', 'msj_ten'], // 打神べん
  ['hg_bijuu', 'sk_bijuu'], // びじゅう玉
  ['hn_kasha', 'sk_kasha'], ['hn_hirin', 'sk_hirin'], ['hinokami_sig', 'sun_hokage_sig'], // 日の呼吸
  ['hokage_sig', 'hachiryu_hokage_sig'], // 影分身の術
  ['jigoku_sensei_sig', 'pta_kaichou_sig'], ['nube_sig', 'kb_onizume'], // 鬼の手
  ['bry_ryurin', 'hyk_ryurin'], ['kd_harite', 'hyk_harite'], ['kd_osara', 'hyk_osara'], // 竜りん・はり手・お皿
  ['ht_shinsoku', 'kg_shinsoku'], ['ht_ootatsu', 'kg_tatsumaki'], ['ry_tatsumaki', 'kg_tatsumaki'], ['ry_ikari', 'kg_ikari'], ['himura_sig', 'kg_kuzuryu'], // 剣豪
  ['yaiba_sig', 'ryujin_samurai_sig'], ['ryujin_samurai_sig', 'tenka_kengou_sig'], // 七つ玉
  ['rk_kiba', 'km_kiba'], ['rk_renpatsu', 'km_netpuu'], ['rk_renpatsu', 'hh_hanabi'], // 火竜
  ['tf_jab', 'ky_jab'], // ジャブ
  ['kq_kaitoku', 'keikyu_president_sig'], // 快特
  ['rn_saiteki', 'fg_saiteki'], ['fg_saiteki', 'facility_ai_sig'], ['fg_hirameki', 'fa_hirameki'], // 最適・ひらめき
  ['gold_cardman_sig', 'black_cardman_sig'], // 楽天カード
  ['abarenbo_shogun_sig', 'ks_seibai'], // 成敗
  ['s2_final', 'super_hero_sig'], ['lt_gigacross', 'sh_gigaslash'], ['s3_rengeki', 'sh_rengeki'], // 勇者・サイヤ人
  ['nk_taiyou', 'pk_taiyou'], // ゴムゴム
  ['hof_makyu', 'ds_makyu'], // 消える魔球
  ['meitantei_sig', 'detective_king_sig'], // 真実
  ['hk_hakaidama', 'chaos_creator_sig'], // 破壊
  ['hiryu_master_sig', 'otenki_shihan_sig'], // 飛竜
  ['dr_ragna', 'kon_ragna'], // ラグナ・ブレード ＜ 混沌のやいば
];

const LEARN = {};
for (const j of Object.values(JOBS)) for (const [lv, id] of j.learn || []) if (!LEARN[id]) LEARN[id] = { job: j.id, tier: j.tier, lv };
export const learnerOf = (id) => LEARN[id] || null;

// 技の 種類（物理／呪文／返す・1体／全体）
const COUNTER = new Set(['bakuryu', 'r84bHiryu', 'r86bReiHiryu', 'r86aSig']);
export function skillKind(id) {
  const e = ABILITIES[id]?.effect;
  if (!e) return null;
  const p = (e.type === 'multi' ? e.parts : [e]).find((x) => ['phys', 'magic', 'deduce', 'genki', 'drainHp', ...COUNTER].includes(x.type));
  if (!p) return null;
  const k = COUNTER.has(p.type) ? 'counter' : p.type === 'magic' || p.type === 'deduce' ? 'magic' : 'phys';
  // 霊丸の 技は 使う 霊丸の 数（1発・2発・のこり ぜんぶ）も 種類の うち
  const rei = p.rei ? `/rei${p.rei.all ? 'all' : p.rei.use || 1}` : '';
  // ランダムに 何回も（ランダム連打）は 1体・全体と べつの 形（docs/plan-skill-identity.md の 1-4）
  return `${k}/${p.random ? 'rand' : ABILITIES[id].target === 'enemy' ? 1 : 'all'}${rei}`;
}

// 看板技どうし（下の 段の 職業の Lv10 の 技 ＜ 上の 段の 職業の Lv10 の 技。同じ 種類だけ）
export function sigPairs() {
  const out = [];
  const tops = [...Object.keys(MASTER_R114), ...Object.keys(SKILLS_R117)].filter((id) => LEARN[id]?.lv === 10);
  for (const h of tops) {
    const H = LEARN[h];
    if (H.tier < 3) continue;
    const anc = jobAncestry(H.job);
    for (const l of tops) {
      const L = LEARN[l];
      if (l === h || !(L.tier < H.tier) || !anc.has(L.job)) continue;
      if (skillKind(l) !== skillKind(h)) continue;
      out.push([l, h]);
    }
  }
  return out;
}

// くらべる 組 ぜんぶ（重ならない）
export function tierPairs() {
  const seen = new Set();
  const out = [];
  for (const [l, h] of [...NAME_PAIRS, ...sigPairs()]) {
    const k = `${l}>${h}`;
    if (seen.has(k) || !ABILITIES[l] || !ABILITIES[h]) continue;
    seen.add(k);
    out.push([l, h]);
  }
  return out;
}
