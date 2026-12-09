// 第4部 第1章 第1幕「流れついた手紙」の 中ボス（Lv128）・ボス（Lv129）の 強さを 見る（docs/plan-part4.md の 6-3）
// 第120回 Z班: わく（tools/sim-ch11.mjs と おなじ 作り。中の 戦いは tools/sim-ch9.mjs の ch9Run）。
//   B班: 戦いの id（CH12_IDS）・その ころの ★装備（CH12_KIT）・しくみの 動き（NEED9_HOOKS・STATS9_HOOKS・MODES9.know.act）を 入れる
// つかいかた: node tools/sim-ch12.mjs [回数] [pocket|octo|act1|中ボスと ボスの キー,…]
//   PARTY=p4,k1npc,k1fam,k1mon,k2npc,solo,p5,p2,p3 … 人数の やり方（sim-ch9.mjs の PARTIES9・EXTRA_PARTIES9）
//   REACT=2000,5000 … 人が えらぶ 時間・MODES=know,blind,auto,easy … やり方・TACTICS=… … 完全オートの 作戦（ない 時は ぜんぶ）
//   KIT=shop … ★装備 なし（その 幕 までの 店の 品。第4部の 店の 品は c12as_ で 始める と 数える）
//   LOG=1 BOSS=octo MODE=know SEED=1 PARTY=p4 … 1回だけ ようすを 出す
// めやす（6-3・plan-part3.md の 8-5 と おなじ 物さし）:
//   ボス … 超級職 4人で 知って いる 人 6〜7わり・知らない 人 3わり いか・完全オート 0わり 近く・4〜6分
//   中ボス … にげて いく（たおれない）。知って いる 人 7〜8わり
import { CH9_IDS, LV9, CH9_KIT, MODES9, PARTIES9, EXTRA_PARTIES9, ch9Run, summary9 } from './sim-ch9.mjs';
import { tacticsOf } from './sim-ch10.mjs';
import { CH10_NOTES } from './sim-ch11.mjs';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { TACTICS } from '../public/js/shared/ai.js';
import { C11D_ACT0, C11D } from '../public/js/shared/maps/c11d-flags.js';
import { C11B_B } from '../public/js/shared/maps/c11b-flags.js';
import { C11C_B } from '../public/js/shared/maps/c11c-flags.js';

// 決まった 戦いの id（B班が 入れる。null の 間は はからない）
//   pocket … 中ボス「ポケット団」（砂に うもれた 船の 船倉。Lv128）・octo … ボス「ポケット団と 大ダコ」（進水式の 港。Lv129）
export const CH12_IDS = { pocket: null, octo: null };
export const CH12A_LV = { pocket: 128, octo: 129 };
// その ころの ★装備（[武器, よろい, たて, 頭, アクセ]。null は 店の いちばん よい 品）
//   今は 第3部の さいごの ころ（女王の ころの ★5 ＋ 女王・中ボスの 品）。第1幕は 物語の 宝箱に 装備が ない（6-0）ので、
//   B班が ランク17 の 店の 品・中ボスの 品を 足す
export const CH12_KIT = {
  pocket: {
    hero: ['c8s_star_sword', 'c11dt_eight_mail', 'c11dt_shadow_shield', 'c10it_cloud_helm', 'c11db_queen_tiara'],
    daikenja: ['c9b_owl_staff', 'c11dt_moon_robe', null, 'c10gt_flower_hat', 'c11db_duo_ribbon'],
    god_hand: ['c9at_star_claw', 'c11dt_prism_gi', null, 'c10wt_quiet_helm', 'c11cb_gear_badge'],
    high_priest: ['c9b_owl_staff', 'c11ct_hall_robe', 'c11bt_moon_shield', 'c7l_kingdom_crown', 'c11bb_oboro_sash'],
  },
};
CH12_KIT.octo = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
// リーダーが 持って いる フラグ（第3部の ごほうび ぜんぶ ＋ 第3部 クリア）
export const CH12_FLAGS = [...CH10_NOTES, C11B_B.act1, C11C_B.act2, C11D_ACT0, C11D.act4];

// 戦いが ある（B班が id を 入れて、FIXED_ENCOUNTERS に ある）か
export const ch12Ready = (boss) => !!(CH12_IDS[boss] && FIXED_ENCOUNTERS[CH12_IDS[boss]]);
// ch9Run の 表に 入れる（なんど よんでも よい）
export function registerCh12() {
  for (const [boss, id] of Object.entries(CH12_IDS)) {
    if (!id) continue;
    CH9_IDS[boss] = id;
    LV9[boss] = CH12A_LV[boss];
    CH9_KIT[boss] = CH12_KIT[boss];
  }
}
registerCh12();

// 1回 戦う（ch9Run に 第4部の フラグを わたす）
export function ch12Run(boss, lv, mode, seed, opts = {}) {
  registerCh12();
  return ch9Run(boss, lv ?? CH12A_LV[boss], mode, seed, { flags: CH12_FLAGS, ...opts });
}
// N回
export function ch12Batch(boss, mode, N, { party = 'p4', react, lv = CH12A_LV[boss], tactics } = {}) {
  const res = [...Array(N).keys()].map((i) => ch12Run(boss, lv, mode, 9090 + i * 7919, { party, ...(react !== undefined ? { react } : {}), ...(tactics ? { tactics } : {}) }));
  return { res, ...summary9(res) };
}

if (process.argv[1]?.endsWith('sim-ch12.mjs')) {
  const N = Number(process.argv[2] || 30);
  const which = !process.argv[3] || process.argv[3] === 'act1' || process.argv[3] === 'all' ? ['pocket', 'octo'] : process.argv[3].split(',');
  const ready = which.filter(ch12Ready);
  for (const boss of which.filter((b) => !ready.includes(b))) console.log(`■ ${boss} … まだ 戦いが ない（B班が tools/sim-ch12.mjs の CH12_IDS に id を 入れる）`);
  if (process.env.LOG && ready.length) {
    const boss = process.env.BOSS && ready.includes(process.env.BOSS) ? process.env.BOSS : ready[0];
    console.log(ch12Run(boss, Number(process.env.LV || CH12A_LV[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4', tactics: tacticsOf()[0] }));
  } else {
    const parties = !process.env.PARTY ? ['p4'] : process.env.PARTY === 'all' ? Object.keys(PARTIES9) : process.env.PARTY.split(',');
    const reacts = (process.env.REACT || '2000,5000').split(',').map(Number);
    const modes = process.env.MODES ? process.env.MODES.split(',') : Object.keys(MODES9);
    for (const boss of ready) {
      console.log(`■ ${boss}（${CH12_IDS[boss]}。Lv${CH12A_LV[boss]}・${N}回）`);
      for (const party of parties) {
        for (const mode of modes) {
          if (party !== 'p4' && mode === 'blind') continue;
          const tacs = mode === 'auto' ? tacticsOf() : [null];
          for (const tactics of tacs) {
            for (const react of mode === 'auto' ? [reacts[0]] : reacts) {
              const r = ch12Batch(boss, mode, N, { party, react, ...(tactics ? { tactics } : {}) });
              const tl = tactics ? `（${TACTICS[tactics].name}）` : '';
              console.log(`  ${(PARTIES9[party] || EXTRA_PARTIES9[party]).label} ${MODES9[mode].label}${tl} ${mode === 'auto' ? '　　' : `${react / 1000}秒`} ${r.text}`);
            }
          }
        }
      }
    }
  }
}
