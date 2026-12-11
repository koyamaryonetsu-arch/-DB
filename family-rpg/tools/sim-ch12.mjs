// 第4部 第1章 第1幕「流れついた手紙」の 森の長老・中ボス（Lv128）・ボス（Lv129）の 強さを 見る（docs/plan-part4.md の 6-3・さいごの B班の 実装メモ）
// 第120回 Z班: わく（tools/sim-ch11.mjs と おなじ 作り。中の 戦いは tools/sim-ch9.mjs の ch9Run）。CH12_IDS・CH12A_LV・CH12_KIT・CH12_FLAGS・ch12Run・ch12Batch
// 第4部 第1章 第1幕 B班: 戦いの id・★装備・しくみの 動き（MODES9.know.act・STATS9_HOOKS）と、第110回の 物さし（KIT=shop）で はかる 道具
//   物さし … 超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品（店の ランク 17 の c12as_ も 入る。tools/sim-ch9.mjs の ACTS9）・
//     2秒・人が えらぶ 間は 待つ。はかり方は tools/sim-r110.mjs と おなじ（win … 勝ちやすさ・dmg … 技ごとの ダメージ）
//   つかいかた:
//     node tools/sim-ch12.mjs win [回数] [elder,pocket,octo,eels,uzura,bubble,waidam,robo,gabryu] [やり方,…]   … 勝ちやすさの 表（PAR=4 … 同時に 回す 数）
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・p4:blind・k1fam:know・k1npc:know・k2npc:know・p2:know・p3:know・p5:know・solo:know（ない 時は RUNS12）
//     node tools/sim-ch12.mjs dmg [回数] [elder,pocket,octo]   … ボスの 技ごとの ダメージ（物さしの 4人・知って いる 人）
//     LOG=1 BOSS=octo MODE=know SEED=1 PARTY=p4 node tools/sim-ch12.mjs … 1回だけ ようすを 出す
//     KIT=star … 物さしでは なく CH12_KIT の ★装備で（第3部の さいごの ★5 ＋ ボスの 品）
//   めやす（docs/plan-sim-vs-real.md・docs/plan-r110-power.md の 3）:
//     人4人の 知って いる 人 6〜7わり・4〜6分。単体攻撃 … いちばん HP の 少ない 人の 45% まで・全体攻撃 … 30% まで
//     人数（1人＋仲間3・2人・5人）も 5わり いじょう（5人は 9わりを こえない）。森の長老は 知って いる 人なら ほぼ 勝てる
//   一本道 … 第2章の 7つの 音（スピカの ごほうび 6つ）＋ 第3章の ごほうび 4つ（c11_act1〜4）を いつも 入れる（CH12_FLAGS）
const STAR12 = process.env.KIT === 'star';
if (!STAR12) process.env.KIT = process.env.KIT || 'shop';
const { CH9_IDS, LV9, CH9_KIT, MODES9, NEED9_HOOKS, STATS9_HOOKS, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDER_LABEL, ORDERS_OF } = await import('./sim-ch10.mjs');
const { CH10_NOTES } = await import('./sim-ch11.mjs');
await import('./sim-easy.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { C11D_ACT0, C11D } = await import('../public/js/shared/maps/c11d-flags.js');
const { C11B_B } = await import('../public/js/shared/maps/c11b-flags.js');
const { C11C_B } = await import('../public/js/shared/maps/c11c-flags.js');
const { C12A_BATTLE_B: C12A_BATTLE } = await import('../public/js/shared/maps/c12a-flags.js');
const { c12aState, knowTarget, trioOf, legsUp, bodyOf } = await import('../public/js/shared/battle-c12a.js');
// 第4部 第1章 第2幕 B班: ヌルリと ニュルリ・海の魔女ウズーラ（名前は maps/c12b-flags.js）
const { C12B_BATTLE_B: C12B_BATTLE } = await import('../public/js/shared/maps/c12b-flags.js');
const { c12bState, knowTarget: knowTarget12b, eelsOf, voicesOf, neckOf, uzuraOf } = await import('../public/js/shared/battle-c12b.js');
// 第4部 第1章 第3幕 B班: バブルボーイ・ワイダムマシン（名前は A班の maps/c12c-flags.js）
const { C12C_BATTLE_B: C12C_BATTLE } = await import('../public/js/shared/maps/c12c-flags.js');
const { c12cState, knowTarget: knowTarget12c, bubbleOf, waidamOf, heldOf } = await import('../public/js/shared/battle-c12c.js');
// 第4部 第1章 第4幕 B班: ポケット団 ふたたび（ロボ）・水のみ竜 ガブリュウ（かりの 名前の 置き場 data/c12d-names-b.js。A班が maps/c12d-flags.js に うつしたら そちらを 読む）
const { C12D_BATTLE_B: C12D_BATTLE } = await import('../public/js/shared/data/c12d-names-b.js');
const { c12dState, knowTarget: knowTarget12d, roboOf, trioOf: trioOf12d, gabryuOf } = await import('../public/js/shared/battle-c12d.js');

// 決まった 戦いの id
//   elder … 森の長老（ミドリナの 森の おく。Lv128。力比べ）・pocket … 中ボス「ポケット団」（砂に うもれた 船の 船倉。Lv128）・
//   octo … ボス「ポケット団と 大ダコ」（カモメ港の 進水式。Lv129）
//   第2幕 B班: eels … 中ボス「ヌルリと ニュルリ」（うず巻き貝の 館の とちゅう。Lv130）・uzura … ボス「海の魔女ウズーラ」（魔女の 広間。Lv131）
//   第3幕 B班: bubble … 中ボス「バブルボーイ」（大ダムの とちゅう。Lv132）・waidam … ボス「ドクター・ワイダムと ワイダムマシン」（ダムの 制御室。Lv133）
//   第4幕 B班: robo … 中ボス「ポケット団」ふたたび（ロボ。みなもとの 山の とちゅう。Lv134）・gabryu … ボス「水のみ竜 ガブリュウ」（みなもと湖。Lv135）
export const CH12_IDS = { elder: C12A_BATTLE.elder, pocket: C12A_BATTLE.pocket, octo: C12A_BATTLE.octopus, eels: C12B_BATTLE.eels, uzura: C12B_BATTLE.uzura, bubble: C12C_BATTLE.bubble, waidam: C12C_BATTLE.waidam, robo: C12D_BATTLE.pocket, gabryu: C12D_BATTLE.gabryu };
export const CH12A_LV = { elder: 128, pocket: 128, octo: 129 };
export const CH12B_LV = { eels: 130, uzura: 131 };
export const CH12C_LV = { bubble: 132, waidam: 133 };
export const CH12D_LV = { robo: 134, gabryu: 135 };
export const CH12_LV = { ...CH12A_LV, ...CH12B_LV, ...CH12C_LV, ...CH12D_LV };
// その ころの ★装備（[武器, よろい, たて, 頭, アクセ]。null は 店の いちばん よい 品）… KIT=star の 時だけ
//   第3部の さいごの ころ（女王の ころの ★5 ＋ 女王・中ボスの 品）。第1幕は 物語の 宝箱に 装備が なく、ボスも 装備を 落とさない（6-0）。
//   よろい・たての ない 所は 店の ランク 17（潮風の 品）が 入る
export const CH12_KIT = {
  pocket: {
    hero: ['c8s_star_sword', 'c11dt_eight_mail', 'c11dt_shadow_shield', 'c10it_cloud_helm', 'c11db_queen_tiara'],
    daikenja: ['c9b_owl_staff', 'c11dt_moon_robe', null, 'c10gt_flower_hat', 'c11db_duo_ribbon'],
    god_hand: ['c9at_star_claw', 'c11dt_prism_gi', null, 'c10wt_quiet_helm', 'c11cb_gear_badge'],
    high_priest: ['c9b_owl_staff', 'c11ct_hall_robe', 'c11bt_moon_shield', 'c7l_kingdom_crown', 'c11bb_oboro_sash'],
  },
};
CH12_KIT.octo = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
CH12_KIT.elder = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
// 第2幕も 物語の 宝箱・ボスに 装備は ない（7-0）。KIT=star の 時は 第1幕と 同じ ★装備
CH12_KIT.eels = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
CH12_KIT.uzura = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
// 第3幕も 物語の 宝箱・ボスに 装備は ない（8-0）。KIT=star の 時は 第1幕と 同じ ★装備
CH12_KIT.bubble = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
CH12_KIT.waidam = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
// 第4幕も 物語の 宝箱・ボスに 装備は ない（第1章の 大事な 装備〈みなもとの首飾り〉は ボスの あとに 王が わたす）。KIT=star の 時は 第1幕と 同じ ★装備
CH12_KIT.robo = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
CH12_KIT.gabryu = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, k]) => [job, [...k]]));
// リーダーが 持って いる フラグ（第3部の ごほうび ぜんぶ ＋ 第3部 クリア）
export const CH12_FLAGS = [...CH10_NOTES, C11B_B.act1, C11C_B.act2, C11D_ACT0, C11D.act4];
// B班の 前の 名前（テスト）
export const C12A_FLAGS = CH12_FLAGS;

// 戦いが ある（FIXED_ENCOUNTERS に ある）か
export const ch12Ready = (boss) => !!(CH12_IDS[boss] && FIXED_ENCOUNTERS[CH12_IDS[boss]]);
// ch9Run の 表に 入れる（なんど よんでも よい）
export function registerCh12() {
  for (const [boss, id] of Object.entries(CH12_IDS)) {
    if (!id) continue;
    CH9_IDS[boss] = id;
    LV9[boss] = CH12_LV[boss];
    CH9_KIT[boss] = CH12_KIT[boss];
  }
}
registerCh12();
Object.assign(ORDER_FLAGS, { c12a: Object.fromEntries(Object.keys(CH12_IDS).map((k) => [k, [...CH12_FLAGS]])) });
ORDER_LABEL.c12a = '一本道';
for (const k of Object.keys(CH12_IDS)) ORDERS_OF[k] = ['c12a'];

// 1回 戦う（ch9Run に 第4部の フラグを わたす。kit は 物さし〈'shop'〉。KIT=star の 時は ★装備）
const KIT12 = STAR12 ? true : 'shop';
export function ch12Run(boss, lv, mode, seed, opts = {}) {
  registerCh12();
  return ch9Run(boss, lv ?? CH12_LV[boss], mode, seed, { flags: CH12_FLAGS, kit: KIT12, react: 2000, ...opts });
}
// N回
export function ch12Batch(boss, mode, N, { party = 'p4', react, lv = CH12_LV[boss], tactics } = {}) {
  const res = [...Array(N).keys()].map((i) => ch12Run(boss, lv, mode, 9090 + i * 7919, { party, ...(react !== undefined ? { react } : {}), ...(tactics ? { tactics } : {}) }));
  return { res, ...summary9(res) };
}

// 知って いる 人の 合体技: この 幕の ねらい（ポケット団 … 名乗りの 間は ニャンジ・ほかは HP の 少ない 人 ／ 大ダコ … 足から）
const knowAct12 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
  // 第4幕: ポケット団 … ロボ → 3人の HP の 少ない 人 ／ ガブリュウ … 本体（1体）
  const st4 = c12dState(b);
  if (st4 && !st4.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget12d(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  // 第3幕: バブルボーイ … あわに 人が いる 間は あわ・ほかは 本体 ／ ワイダム … 本体（1体）
  const st3 = c12cState(b);
  if (st3 && !st3.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget12c(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  // 第2幕: うつぼ … HP の わりあいが 多い 方（おこった 方が いれば そちら）／ ウズーラ … 声が 入って いる・前ぶれの 間は 首かざり、ほかは 本体
  const st2 = c12bState(b);
  if (st2 && !st2.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget12b(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  const st = c12aState(b);
  if (st && !st.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  return knowAct12(b, a, boss);
};
// 第4幕: ポケット団（ロボが こわれた 時・3人が 下がった 数）／ ガブリュウ（前ぶれ・飲んだ・止めた・回復した 量・前ぶれの 間に 攻撃に かえた 数）
STATS9_HOOKS.push((b) => {
  const st = c12dState(b);
  if (!st) return {};
  if (st.kind === 'pocket') {
    const tr = trioOf12d(b);
    const robo = roboOf(b);
    return { rBroke: st.broke ? 1 : 0, rAt: st.broke ? st.brokeAt / 1000 : 0, rOut: st.outs.length, rRobo: robo ? Math.max(0, robo.hp) / robo.maxHp : 0, rHp: tr.length ? tr.reduce((t, e) => t + Math.max(0, e.hp), 0) / tr.reduce((t, e) => t + e.maxHp, 0) : 1 };
  }
  const body = gabryuOf(b);
  return { gWarn: st.warns, gDrink: st.drinks, gStop: st.stops, gHeal: body ? st.healed / body.maxHp : 0, gFocus: st.autoFocus, gHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
// 第3幕: バブルボーイ（前ぶれ・つつむ・あわを こわす・自分で はじける・つつまれた 人の 番）／ ワイダム（色・弱点を ついた 回数）
STATS9_HOOKS.push((b) => {
  const st = c12cState(b);
  if (!st) return {};
  if (st.kind === 'bubble') {
    const body = bubbleOf(b);
    return { qWarn: st.warns, qTrap: st.traps, qPop: st.pops, qSelf: st.selfPops, qHeld: st.heldTurns, qBall: st.ballHits, qNow: heldOf(b) ? 1 : 0, qHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
  }
  const body = waidamOf(b);
  return { yColor: st.color, yWeak: st.weakHits, yHits: st.hits, yWeakDmg: st.dmg ? st.weakDmg / st.dmg : 0, yHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
// 第2幕: うつぼ（おこった 方の 番・2ひきの HP の ちがいの いちばん 大きい 時・前ぶれ）／ ウズーラ（前ぶれ・うばう・こわす・また つける・大きく なった・声の ない 人の 番）
STATS9_HOOKS.push((b) => {
  const st = c12bState(b);
  if (!st) return {};
  if (st.kind === 'eels') {
    const es = eelsOf(b);
    return { eMad: st.mad ? 1 : 0, eMadActs: st.madActs, eGap: st.gapMax, eWarn: st.warned ? 1 : 0, eHp: es.reduce((t, e) => t + Math.max(0, e.hp), 0) / Math.max(1, es.reduce((t, e) => t + e.maxHp, 0)) };
  }
  const body = uzuraOf(b);
  return { uWarn: st.warns, uSteal: st.steals, uBreak: st.breaks, uRegrow: st.regrows, uBig: st.big ? 1 : 0, uMute: st.mute, uNeck: st.neckHits, uVoice: voicesOf(b).length, uNeckUp: neckOf(b)?.alive ? 1 : 0, uHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
STATS9_HOOKS.push((b) => {
  const st = c12aState(b);
  if (!st || st.kind === 'elder') return {};
  if (st.kind === 'pocket') {
    const tr = trioOf(b);
    return { pWarn: st.warns, pNano: st.nanoris, pGuard: st.guarded, pCat: st.catHits, pDuo: st.duoHits, pOut: st.outs.length, pCat1: st.outs[0] === 'nyanji' ? 1 : 0, pHp: tr.reduce((t, e) => t + Math.max(0, e.hp), 0) / Math.max(1, tr.reduce((t, e) => t + e.maxHp, 0)) };
  }
  const body = bodyOf(b);
  return { oLeg: st.legKills, oLegs: legsUp(b).length, oBefore: st.bodyHitsBefore, oAfter: st.bodyHits, oHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
export function c12aText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.pWarn !== undefined)) return `  前ぶれ${avg('pWarn').toFixed(1)} 名乗り${avg('pNano').toFixed(1)}(固い${avg('pGuard').toFixed(1)}) ねこ${avg('pCat').toFixed(0)} 2人${avg('pDuo').toFixed(0)} 下がる${avg('pOut').toFixed(1)}(ねこ先${avg('pCat1').toFixed(2)}) のこり${(avg('pHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.rBroke !== undefined)) return `  ロボ${avg('rBroke').toFixed(2)}(${avg('rAt').toFixed(0)}秒・のこり${(avg('rRobo') * 100).toFixed(0)}%) 下がる${avg('rOut').toFixed(1)} 3人のこり${(avg('rHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.gWarn !== undefined)) return `  前ぶれ${avg('gWarn').toFixed(1)} 飲む${avg('gDrink').toFixed(1)} 止める${avg('gStop').toFixed(1)} 回復${(avg('gHeal') * 100).toFixed(0)}% 集める${avg('gFocus').toFixed(0)} のこり${(avg('gHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.qTrap !== undefined)) return `  前ぶれ${avg('qWarn').toFixed(1)} つつむ${avg('qTrap').toFixed(1)} こわす${avg('qPop').toFixed(1)}(あわへ${avg('qBall').toFixed(0)}) 自分で${avg('qSelf').toFixed(1)} 動けない番${avg('qHeld').toFixed(1)} のこり${(avg('qHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.yColor !== undefined)) return `  色${avg('yColor').toFixed(2)} 弱点${avg('yWeak').toFixed(0)}/${avg('yHits').toFixed(0)}回(ダメージの${(avg('yWeakDmg') * 100).toFixed(0)}%) のこり${(avg('yHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.eMad !== undefined)) return `  おこる${avg('eMad').toFixed(2)}(番${avg('eMadActs').toFixed(1)}) ちがい${(avg('eGap') * 100).toFixed(0)}% 前ぶれ${avg('eWarn').toFixed(2)} のこり${(avg('eHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.uSteal !== undefined)) return `  前ぶれ${avg('uWarn').toFixed(1)} うばう${avg('uSteal').toFixed(1)} こわす${avg('uBreak').toFixed(1)}(首かざりへ${avg('uNeck').toFixed(0)}) また${avg('uRegrow').toFixed(1)} 大きく${avg('uBig').toFixed(2)} 声なしの番${avg('uMute').toFixed(1)} のこり${(avg('uHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.oLeg !== undefined)) return `  足${avg('oLeg').toFixed(1)}本 本体へ(足が いる 間${avg('oBefore').toFixed(0)}・あと${avg('oAfter').toFixed(0)}) のこり${(avg('oHp') * 100).toFixed(0)}%`;
  return '';
}

export const RUNS12 = ['p4:know', 'p4:plain', 'p4:easy', 'p4:auto', 'k1fam:know', 'k1npc:know', 'k2npc:know', 'p2:know', 'p3:know', 'p5:know', 'solo:know'];
export function runBatch12(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch12Run(boss, LV9[boss], mode, 9090 + i * 7919, { party, react: Number(process.env.REACT || 2000), ...opts }));
  return { ...summary9(res), res };
}
const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-ch12.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = (!process.argv[4] || process.argv[4] === 'all' ? ['elder', 'pocket', 'octo', 'eels', 'uzura', 'bubble', 'waidam', 'robo', 'gabryu'] : process.argv[4].split(',')).map((x) => (x === 'octopus' ? 'octo' : x));
  if (process.env.LOG) {
    const boss = process.env.BOSS === 'octopus' ? 'octo' : process.env.BOSS || 'octo';
    console.log(ch12Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4' }));
  } else if (cmd === 'one') {
    // 子の 仕事: node tools/sim-ch12.mjs one N boss party:mode → JSON 1行
    const [party, mode] = process.argv[5].split(':');
    const r = runBatch12(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec, text: c12aText(r.res) }));
  } else if (cmd === 'dmgone') {
    const { dmgBatch } = await import('./sim-r110.mjs');
    console.log(JSON.stringify({ boss: bosses[0], ...dmgBatch(bosses[0], N) }));
  } else {
    const { spawn } = await import('node:child_process');
    const runs = cmd === 'win' ? (process.argv[5] ? process.argv[5].split(',') : RUNS12) : [];
    const jobs = [];
    if (cmd === 'win') for (const boss of bosses) for (const run of runs) jobs.push(['one', String(N), boss, run]);
    else for (const boss of bosses) jobs.push(['dmgone', String(N), boss]);
    const out = [];
    const P = Number(process.env.PAR || 4);
    let next = 0;
    await new Promise((done) => {
      let live = 0;
      const go = () => {
        if (next >= jobs.length && live === 0) return done();
        while (live < P && next < jobs.length) {
          const args = jobs[next++];
          live++;
          const ch = spawn(process.execPath, [process.argv[1], ...args], { env: process.env });
          let s = '';
          ch.stdout.on('data', (d) => (s += d));
          ch.stderr.on('data', (d) => process.stderr.write(d));
          ch.on('close', () => {
            live--;
            try { out.push(JSON.parse(s.trim().split('\n').pop())); } catch { console.error('bad', args.join(' '), s.slice(-300)); }
            go();
          });
        }
      };
      go();
    });
    if (cmd === 'win') {
      for (const boss of bosses) {
        console.log(`■ ${bossName(boss)}（${boss}・Lv${LV9[boss]}・${N}回）`);
        for (const run of runs) {
          const r = out.find((x) => x.boss === boss && x.run === run);
          if (r) console.log(`  ${run.padEnd(11)} 勝率 ${String(Math.round(r.rate * 100)).padStart(3)}%（勝ち${(r.sec / 60).toFixed(1)}分）${r.text}`);
        }
      }
    } else {
      for (const boss of bosses) {
        const r = out.find((x) => x.boss === boss);
        if (!r) continue;
        console.log(`■ ${bossName(boss)}（${boss}） 死${(r.killRate * 100).toFixed(1)}%`);
        for (const x of r.rows) console.log(`    ${x.kind === 'one' ? '単体' : '全体'} ${x.type} ${x.key}  大賢者${x.dk == null ? ' -' : (x.dk * 100).toFixed(0)}%  いちばん${(x.worst * 100).toFixed(0)}%  さいだい${(x.max * 100).toFixed(0)}%  ${x.n}回`);
      }
    }
  }
}
