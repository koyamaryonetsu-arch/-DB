// 第4部 第2章「四つの王国」の 中ボス・ボスの 強さを 見る（docs/plan-part4.md の 10・11-3・さいごの B班の 実装メモ）
// 第4部 第2章 第1幕 B班: tools/sim-ch12.mjs と おなじ 作り（中の 戦いは tools/sim-ch9.mjs の ch9Run）。CH13_IDS・CH13A_LV・CH13_FLAGS・ch13Run
//   物さし … 超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品（第2章も 店は ランク 17。tools/sim-ch9.mjs の ACTS9）・
//     2秒・人が えらぶ 間は 待つ
//   つかいかた:
//     node tools/sim-ch13.mjs win [回数] [snack,grincho] [やり方,…]   … 勝ちやすさの 表（PAR=4 … 同時に 回す 数）
//       第2幕 B班: franken,dracul（DAWN=1 … 知って いる 人が 朝日のかけらを 持って いて、こうもりの 時に 使う）
//       第3幕 B班: monkeys,witch（BOOTS=1 … 知って いる 人が 金のくつを 持って いて、ほうきを 回して いる 時に 使う）
//       第4幕 B班: pocket,shadow
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・k1fam:know・k1npc:know・k2npc:know・p2:know・p3:know・p5:know・solo:know（ない 時は RUNS13）
//     node tools/sim-ch13.mjs dmg [回数] [snack,grincho]   … ボスの 技ごとの ダメージ（物さしの 4人・知って いる 人）
//     LOG=1 BOSS=grincho MODE=know SEED=1 PARTY=p4 node tools/sim-ch13.mjs … 1回だけ ようすを 出す
//   めやす（docs/plan-sim-vs-real.md・docs/plan-r110-power.md の 3）:
//     人4人の 知って いる 人 6〜7わり・ボス戦 4〜6分。全員 完全オートでも 4〜5わり（グリンチョ。前ぶれの 間は オートも 身を 守る）
//   一本道 … 第1章 クリア（c12_act4）まで の フラグ（CH12_FLAGS ＋ c12_act4）
const { CH9_IDS, LV9, CH9_KIT, MODES9, NEED9_HOOKS, STATS9_HOOKS, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDER_LABEL, ORDERS_OF } = await import('./sim-ch10.mjs');
const { CH12_FLAGS, CH12_KIT } = await import('./sim-ch12.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { C12D } = await import('../public/js/shared/maps/c12d-flags.js');
// 第4部 第2章 第1幕 B班: つまみぐい 3きょうだい・みどりの グリンチョ（名前は maps/c13a-flags.js）
const { C13A_BATTLE_B: C13A_BATTLE } = await import('../public/js/shared/maps/c13a-flags.js');
const { c13aState, knowTarget: knowTarget13a, reacherOf, snacksOf, grinchoOf, guardedNow } = await import('../public/js/shared/battle-c13a.js');
// 第4部 第2章 第2幕 B班: 城の門番 フランケボルト・夜の伯爵 ドラキュロン（名前は maps/c13b-flags.js）
const { C13B_BATTLE_B: C13B_BATTLE } = await import('../public/js/shared/maps/c13b-flags.js');
const { c13bState, knowTarget: knowTarget13b, chargeWarn, swarmOn, dawnReady, bodyOf: bodyOf13b, DAWN, DAWN_PREP } = await import('../public/js/shared/battle-c13b.js');
// 第4部 第2章 第3幕 B班: 空とぶ猿の兵たち・西の魔女 ウエスティア（名前は maps/c13c-flags.js。第126回 A班が flags に うつした。import の 行だけ かえる）
const { C13C_BATTLE_B: C13C_BATTLE } = await import('../public/js/shared/maps/c13c-flags.js');
const { c13cState, knowTarget: knowTarget13c, grabWarn, spinWarn, bootsReady, monkeysOf, witchOf, BOOTS, BOOTS_PREP } = await import('../public/js/shared/battle-c13c.js');
// 第4部 第2章 第4幕 B班: ポケット団 さいごの 挑戦・ほしがりの影（名前は B の かりの 置き場 data/c13d-names-b.js。A班が flags に うつしたら import の 行だけ かえる）
const { C13D_BATTLE_B: C13D_BATTLE } = await import('../public/js/shared/data/c13d-names-b.js');
const { c13dState, knowTarget: knowTarget13d, toolWarn, trioOf: trioOf13d, shadowOf } = await import('../public/js/shared/battle-c13d.js');

// 決まった 戦いの id
//   第1幕 B班: snack … 中ボス「つまみぐい 3きょうだい」（大食料庫の とちゅう。Lv138）・grincho … ボス「みどりの グリンチョ」（森の 洞窟。Lv139）
//   第2幕 B班: franken … 中ボス「城の門番 フランケボルト」（古い 城の とちゅう。Lv140）・dracul … ボス「夜の伯爵 ドラキュロン」（城の 塔の 上。Lv141）
//   第3幕 B班: monkeys … 中ボス「空とぶ猿の兵たち」（たつまきの 塔の とちゅう。Lv142。3びき）・witch … ボス「西の魔女 ウエスティア」（塔の 上。Lv143）
//   第4幕 B班: pocket … 中ボス「ポケット団」さいごの 挑戦（四つ角の 塔の とちゅう。Lv145。3人）・shadow … ボス「ほしがりの影」（塔の 上の 円い 部屋。Lv146）
export const CH13_IDS = { snack: C13A_BATTLE.snack, grincho: C13A_BATTLE.grincho, franken: C13B_BATTLE.franken, dracul: C13B_BATTLE.dracul, monkeys: C13C_BATTLE.monkeys, witch: C13C_BATTLE.witch, pocket: C13D_BATTLE.pocket, shadow: C13D_BATTLE.shadow };
export const CH13A_LV = { snack: 138, grincho: 139 };
export const CH13B_LV = { franken: 140, dracul: 141 };
export const CH13C_LV = { monkeys: 142, witch: 143 };
export const CH13D_LV = { pocket: 145, shadow: 146 };
export const CH13_LV = { ...CH13A_LV, ...CH13B_LV, ...CH13C_LV, ...CH13D_LV };
const ACT13 = (k) => (CH13D_LV[k] ? 'c13d' : CH13C_LV[k] ? 'c13c' : CH13B_LV[k] ? 'c13b' : 'c13a');
// その ころの ★装備（KIT=star の 時だけ）… 第1章と 同じ（第1章も 物語の 宝箱・ボスに 装備は ない。大事な 首飾りは アクセ）
export const CH13_KIT = {};
for (const k of Object.keys(CH13_IDS)) CH13_KIT[k] = Object.fromEntries(Object.entries(CH12_KIT.pocket).map(([job, kit]) => [job, [...kit]]));
// リーダーが 持って いる フラグ（第3部の ごほうび ぜんぶ ＋ 第3部 クリア ＋ 第4部 第1章 クリア）
export const CH13_FLAGS = [...CH12_FLAGS, C12D.act4];

// 戦いが ある（FIXED_ENCOUNTERS に ある）か
export const ch13Ready = (boss) => !!(CH13_IDS[boss] && FIXED_ENCOUNTERS[CH13_IDS[boss]]);
// ch9Run の 表に 入れる（なんど よんでも よい）
export function registerCh13() {
  for (const [boss, id] of Object.entries(CH13_IDS)) {
    CH9_IDS[boss] = id;
    LV9[boss] = CH13_LV[boss];
    CH9_KIT[boss] = CH13_KIT[boss];
  }
}
registerCh13();
Object.assign(ORDER_FLAGS, { c13a: Object.fromEntries(Object.keys(CH13_IDS).map((k) => [k, [...CH13_FLAGS]])), c13b: Object.fromEntries(Object.keys(CH13_IDS).map((k) => [k, [...CH13_FLAGS]])), c13c: Object.fromEntries(Object.keys(CH13_IDS).map((k) => [k, [...CH13_FLAGS]])), c13d: Object.fromEntries(Object.keys(CH13_IDS).map((k) => [k, [...CH13_FLAGS]])) });
ORDER_LABEL.c13a = '四つの王国';
ORDER_LABEL.c13b = '四つの王国';
ORDER_LABEL.c13c = '四つの王国';
ORDER_LABEL.c13d = '四つの王国';
for (const k of Object.keys(CH13_IDS)) ORDERS_OF[k] = [ACT13(k)];

const KIT13 = process.env.KIT === 'star' ? true : 'shop';
// 1回 戦う（ch9Run に 第4部の フラグを わたす。kit は 物さし〈'shop'〉）
// 第2幕 B班: opts.dawn … リーダーが 朝日のかけらを 持って いる（DAWN=1 でも。より道 2.0 の 先回りの わく b.prep を 入れる … 本物は world/battles.js の applyPrep）
// 第3幕 B班: opts.boots … リーダーが 金のくつを 持って いる（BOOTS=1 でも。b.prep … 本物は world/battles.js の applyPrep）
export function ch13Run(boss, lv, mode, seed, opts = {}) {
  registerCh13();
  const { dawn = process.env.DAWN === '1', boots = process.env.BOOTS === '1', ...rest } = opts;
  const tick0 = dawn ? (b, evs) => { b.simDawn = true; b.prep ||= { [DAWN_PREP]: 1 }; rest.onTick?.(b, evs); } : rest.onTick;
  const onTick = boots ? (b, evs) => { if (!b.simBoots) { b.simBoots = true; b.prep = { ...(b.prep || {}), [BOOTS_PREP]: 1 }; } tick0?.(b, evs); } : tick0;
  return ch9Run(boss, lv ?? CH13_LV[boss], mode, seed, { flags: CH13_FLAGS, kit: KIT13, react: 2000, ...rest, onTick });
}

// 知って いる 人の 合体技: この 幕の ねらい（3きょうだい … 手を のばした 子・いなければ HP の 少ない 子 ／ グリンチョ … 本体）
const knowAct13 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
  // 第4幕 B班: ポケット団 … 道具を 持った 人・いなければ HP の 少ない 人（3人には 合体技を しない … 全体の 技に まかせる。PDUAL=1 で する）／
  //   ほしがりの影 … 本体
  const s13d = c13dState(b);
  if (s13d && !s13d.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    if (s13d.kind === 'pocket' && process.env.PDUAL !== '1') return false;
    const t = knowTarget13d(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  // 第3幕 B班: 猿の兵 … つかんで いる さる・いなければ HP の 少ない さる ／ ウエスティア … 本体（ほうきを 回して いる 間に 金のくつが あれば 使う）
  const s13c = c13cState(b);
  if (s13c && !s13c.won) {
    if (b.simBoots && bootsReady(b) && !b.queue.some((q) => q.cmd?.type === 'item')) {
      const r = b.command(a.id, { type: 'item', id: BOOTS }, a.controller);
      if (r.ok) return true;
    }
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    // 猿の兵（3びき）は 合体技を しない（全体の 技の ほうが よく 効く … ふつうの えらび方に まかせる）
    if (s13c.kind === 'monkeys' && process.env.MDUAL !== '1') return false;
    const t = knowTarget13c(b);
    return t ? dualPlan(b, a, t, null) : false;
  }
  // 第2幕 B班: フランケボルト … 本体 ／ ドラキュロン … ふだんは 本体（こうもりの 間は しくみの 用 … 全体攻撃。朝日のかけらが あれば 使う）
  const s13b = c13bState(b);
  if (s13b && !s13b.won) {
    if (b.simDawn && dawnReady(b) && !b.queue.some((q) => q.cmd?.type === 'item')) {
      const r = b.command(a.id, { type: 'item', id: DAWN }, a.controller);
      if (r.ok) return true;
    }
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget13b(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  const st = c13aState(b);
  if (st && !st.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget13a(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  return knowAct13(b, a, boss);
};
// しくみの 用: グリンチョが ごちそうを 抱えあげて いる 間に まだ 守って いない 人は 身を 守る（合体技は しない）
NEED9_HOOKS.push((b, a) => {
  const st = c13aState(b);
  if (!st || st.won || st.kind !== 'grincho') return false;
  return !!st.warn && !guardedNow(b, a);
});
// 3きょうだい（前ぶれ・食べた・止めた・回復した 量・にげた 数）／ グリンチョ（前ぶれ・投げた・守った 人の わりあい・守りの 技）
// 第2幕 B班: フランケボルトが かみなりを ためて いる 間に 雷の 技が ある 人は それを 使う ／ こうもりの 間は みんな 全体攻撃（合体技は しない）
//   （知って いる 人は、前ぶれの 間は 合体技に さそわない … 雷の 技の ある 人を 合体技で ふさがない。雷は 2人まで … c13bPlan）
NEED9_HOOKS.push((b) => {
  const st = c13bState(b);
  if (!st || st.won) return false;
  if (st.kind === 'dracul') return swarmOn(b);
  return chargeWarn(b);
});
// 第3幕 B班: 猿が つかんで いる 間は みんな その さるを ねらう ／ 魔女が ほうきを 回して いる 間（まだ 弱めて いない）は 風の 技（合体技は しない）
NEED9_HOOKS.push((b) => {
  const st = c13cState(b);
  if (!st || st.won) return false;
  if (st.kind === 'monkeys') return grabWarn(b);
  return spinWarn(b) && !st.weak;
});
// 第4幕 B班: ポケット団が 道具を 持って いる 間は みんな その 人を ねらう（合体技は しない）
NEED9_HOOKS.push((b) => {
  const st = c13dState(b);
  if (!st || st.won) return false;
  return st.kind === 'pocket' && toolWarn(b);
});
// ポケット団（前ぶれ・使った・落とした・座りこんだ・オートで ねらいを かえた）／ ほしがりの影（前ぶれ・うばった・取りもどした・さいごの 数・いちばん 多い 数・回復・目くらまし・オートで 集めた）
STATS9_HOOKS.push((b) => {
  const st = c13dState(b);
  if (!st) return {};
  if (st.kind === 'pocket') {
    const tr = trioOf13d(b);
    return { pTool: st.tools, pUse: st.uses, pDrop: st.drops, pOut: st.outs.length, pAim: st.autoAim, pHp: tr.length ? tr.reduce((t, e) => t + Math.max(0, e.hp), 0) / tr.reduce((t, e) => t + e.maxHp, 0) : 1 };
  }
  const body = shadowOf(b);
  return { hReach: st.reaches, hSteal: st.steals, hStop: st.stops, hBack: st.retakes, hSeals: st.seals.length, hMax: st.maxSeals, hHeal: body ? st.healed / body.maxHp : 0, hBlind: st.blinds, hAuto: st.autoFocus, hHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
// 猿の兵（前ぶれ・運んだ・止めた・もどった・オートで ねらいを かえた）／ ウエスティア（前ぶれ・たつまき・風で 弱めた・休んだ 人・金のくつ・オートで 風）
STATS9_HOOKS.push((b) => {
  const st = c13cState(b);
  if (!st) return {};
  if (st.kind === 'monkeys') {
    const ms = monkeysOf(b);
    return { mGrab: st.grabs, mCarry: st.carries, mStop: st.stops, mBack: st.returns, mAuto: st.autoAim, mHp: ms.length ? ms.reduce((t, e) => t + Math.max(0, e.hp), 0) / ms.reduce((t, e) => t + e.maxHp, 0) : 0 };
  }
  const body = witchOf(b);
  return { wSpin: st.spins, wTorn: st.tornados, wWeak: st.weaks, wRest: st.rests, wBoots: st.boots, wAuto: st.autoWind, wHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
// フランケボルト（前ぶれ・しびれた・大きな 一撃・オートで 雷）／ ドラキュロン（前ぶれ・こうもり・まとめて たおした・集まった・朝日のかけら・すった 血）
STATS9_HOOKS.push((b) => {
  const st = c13bState(b);
  if (!st) return {};
  const body = bodyOf13b(b);
  const left = body ? Math.max(0, body.hp) / body.maxHp : 0;
  if (st.kind === 'franken') return { fCharge: st.charges, fStun: st.stuns, fSmash: st.smashes, fAuto: st.autoBolt, fHp: left };
  return { dCloak: st.cloaks, dSwarm: st.swarms, dWide: st.wides, dGather: st.gathers, dDawn: st.dawns, dDrain: body ? st.drained / body.maxHp : 0, dAuto: st.autoWide, dHp: left };
});
STATS9_HOOKS.push((b) => {
  const st = c13aState(b);
  if (!st) return {};
  if (st.kind === 'snack') {
    const ss = snacksOf(b);
    return { sReach: st.reaches, sEat: st.eats, sStop: st.stops, sHeal: ss.length ? st.healed / ss.reduce((t, e) => t + e.maxHp, 0) : 0, sOut: st.outs.length, sAim: st.autoAim, sHp: ss.length ? ss.reduce((t, e) => t + Math.max(0, e.hp), 0) / ss.reduce((t, e) => t + e.maxHp, 0) : 1, sNow: reacherOf(b) ? 1 : 0 };
  }
  const body = grinchoOf(b);
  return { gLift: st.lifts, gThrow: st.throws, gKept: st.hits ? st.guarded / st.hits : 0, gSkill: st.skillGuards, gAuto: st.autoGuard, gHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
export function c13aText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.sReach !== undefined)) return `  前ぶれ${avg('sReach').toFixed(1)} 食べた${avg('sEat').toFixed(1)} 止めた${avg('sStop').toFixed(1)} 回復${(avg('sHeal') * 100).toFixed(0)}% にげた${avg('sOut').toFixed(1)} ねらいを かえた${avg('sAim').toFixed(0)} のこり${(avg('sHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.pTool !== undefined)) return `  前ぶれ${avg('pTool').toFixed(1)} 使った${avg('pUse').toFixed(1)} 落とした${avg('pDrop').toFixed(1)} 座った${avg('pOut').toFixed(1)} ねらいを かえた${avg('pAim').toFixed(0)} のこり${(avg('pHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.hReach !== undefined)) return `  前ぶれ${avg('hReach').toFixed(1)} うばった${avg('hSteal').toFixed(1)} 止めた${avg('hStop').toFixed(1)} 取りもどした${avg('hBack').toFixed(1)} さいご${avg('hSeals').toFixed(1)} 多い時${avg('hMax').toFixed(1)} 回復${(avg('hHeal') * 100).toFixed(0)}% 目くらまし${avg('hBlind').toFixed(1)} オート${avg('hAuto').toFixed(0)} のこり${(avg('hHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.mGrab !== undefined)) return `  前ぶれ${avg('mGrab').toFixed(1)} 運んだ${avg('mCarry').toFixed(1)} 止めた${avg('mStop').toFixed(1)} もどった${avg('mBack').toFixed(1)} ねらいを かえた${avg('mAuto').toFixed(0)} のこり${(avg('mHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.wSpin !== undefined)) return `  前ぶれ${avg('wSpin').toFixed(1)} たつまき${avg('wTorn').toFixed(1)} 弱めた${avg('wWeak').toFixed(1)} 休んだ${avg('wRest').toFixed(1)} くつ${avg('wBoots').toFixed(1)} オートで風${avg('wAuto').toFixed(0)} のこり${(avg('wHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.fCharge !== undefined)) return `  前ぶれ${avg('fCharge').toFixed(1)} しびれた${avg('fStun').toFixed(1)} 一撃${avg('fSmash').toFixed(1)} オートで雷${avg('fAuto').toFixed(0)} のこり${(avg('fHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.dCloak !== undefined)) return `  前ぶれ${avg('dCloak').toFixed(1)} こうもり${avg('dSwarm').toFixed(1)} まとめて${avg('dWide').toFixed(1)} 集まった${avg('dGather').toFixed(1)} かけら${avg('dDawn').toFixed(1)} すった${(avg('dDrain') * 100).toFixed(0)}% オートで全体${avg('dAuto').toFixed(0)} のこり${(avg('dHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.gLift !== undefined)) return `  前ぶれ${avg('gLift').toFixed(1)} 投げた${avg('gThrow').toFixed(1)} 守った人${(avg('gKept') * 100).toFixed(0)}% 守りの技${avg('gSkill').toFixed(1)} オートで守る${avg('gAuto').toFixed(0)} のこり${(avg('gHp') * 100).toFixed(0)}%`;
  return '';
}

export const RUNS13 = ['p4:know', 'p4:plain', 'p4:easy', 'p4:auto', 'k1fam:know', 'k1npc:know', 'k2npc:know', 'p2:know', 'p3:know', 'p5:know', 'solo:know'];
export function runBatch13(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch13Run(boss, LV9[boss], mode, 9090 + i * 7919, { party, react: Number(process.env.REACT || 2000), ...opts }));
  return { ...summary9(res), res };
}
const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-ch13.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? Object.keys(CH13_IDS) : process.argv[4].split(',');
  if (process.env.LOG) {
    const boss = process.env.BOSS || 'grincho';
    console.log(ch13Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4' }));
  } else if (cmd === 'one') {
    // 子の 仕事: node tools/sim-ch13.mjs one N boss party:mode → JSON 1行
    const [party, mode] = process.argv[5].split(':');
    const r = runBatch13(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec, text: c13aText(r.res) }));
  } else if (cmd === 'dmgone') {
    const { dmgBatch } = await import('./sim-r110.mjs');
    console.log(JSON.stringify({ boss: bosses[0], ...dmgBatch(bosses[0], N) }));
  } else {
    const { spawn } = await import('node:child_process');
    const runs = cmd === 'win' ? (process.argv[5] ? process.argv[5].split(',') : RUNS13) : [];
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
