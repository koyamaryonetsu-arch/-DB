// 第5部 第1章「大きな足あと」の 中ボス・ボスの 強さを 見る（docs/plan-part5.md の さいごの「実装メモ（戦いと 品）」）
// 作りは tools/sim-ch14.mjs と おなじ（中の 戦いは tools/sim-ch9.mjs の ch9Run）。CH15_IDS・CH15_LV・CH15_FLAGS・ch15Run
//   物さし … 超級職 4人・職業Lv10・系統マスター・店の いちばん よい 品・2秒・人が えらぶ 間は 待つ
//   ★ コマンドで 動かす 時は、旗（PART5_C15A_OPEN）だけ true に した 物を 読んで はかる（店の ランク 20 の 品も 着る）。ファイルの 旗は かえない
//   つかいかた:
//     node tools/sim-ch15.mjs win [回数] [twin,hermit] [やり方,…]   … 勝ちやすさの 表
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・k1fam:know・k1npc:know・k2npc:know・p2:know・p3:know・p5:know・solo:know
//     node tools/sim-ch15.mjs dmg [回数] [twin,hermit]   … ボスの 技ごとの ダメージ
//     LOG=1 BOSS=hermit MODE=know SEED=1 PARTY=p4 node tools/sim-ch15.mjs … 1回だけ ようすを 出す
//   めやす: 知って いる 4人 7〜8わり5分・5〜6分／4人 オート 7分まで
import { spawnSync } from 'node:child_process';
export const OPEN_HOOK = `import { register } from 'node:module';
register('data:text/javascript,' + encodeURIComponent(\`export async function load(url, ctx, next) {
  const r = await next(url, ctx);
  if (!/maps.c15[ab]-flags.js/.test(url)) return r;
  const { readFile } = await import('node:fs/promises');
  const s = await readFile(new URL(url), 'utf8');
  if (!/export const PART5_C15[AB]_OPEN = (true|false);/.test(s)) throw new Error('旗の 形が かわった');
  return { ...r, format: 'module', source: s.replace(/(export const PART5_C15[AB]_OPEN = )(true|false);/, '$1' + OPEN + ';'), shortCircuit: true };
}\`.replace('OPEN +', process.env.C15A_OPEN + ' +')));`;
if (process.argv[1]?.endsWith('sim-ch15.mjs') && !process.env.C15A_OPEN) {
  const r = spawnSync(process.execPath, ['--no-warnings', '--import', `data:text/javascript,${encodeURIComponent(OPEN_HOOK)}`, ...process.argv.slice(1)], { stdio: 'inherit', env: { ...process.env, C15A_OPEN: 'true' } });
  process.exit(r.status ?? 1);
}
const S14 = await import('./sim-ch14.mjs');
const { CH9_IDS, LV9, CH9_KIT, MODES9, NEED9_HOOKS, STATS9_HOOKS, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDER_LABEL, ORDERS_OF } = await import('./sim-ch10.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { C15A_BATTLE, C15A_LV } = await import('../public/js/shared/maps/c15a-flags.js');
const { c15aState, bodies15, snapWarn, nakedNow, guarded15, knowTarget15 } = await import('../public/js/shared/battle-c15a.js');
const { C15B_BATTLE, C15B_LV } = await import('../public/js/shared/maps/c15b-flags.js');
const { c15bState, body15b, shadowNow, ballNow, needs15b } = await import('../public/js/shared/battle-c15b.js');
const { C15C_BATTLE, C15C_LV } = await import('../public/js/shared/maps/c15c-flags.js');
const { c15cState, body15c, needs15c } = await import('../public/js/shared/battle-c15c.js');
const { C15D_BATTLE, C15D_LV } = await import('../public/js/shared/maps/c15d-flags.js');
const { c15dState, body15d, needs15d } = await import('../public/js/shared/battle-c15d.js');
const { C16A_BATTLE, C16A_LV } = await import('../public/js/shared/maps/c16a-flags.js');
const { c16aState, body16a, needs16a } = await import('../public/js/shared/battle-c16a.js');
const { C16B_BATTLE, C16B_LV } = await import('../public/js/shared/maps/c16b-flags.js');
const { C16C_BATTLE, C16C_LV } = await import('../public/js/shared/maps/c16c-flags.js');
const { c16bcState, body16bc, needs16bc } = await import('../public/js/shared/battle-c16bc.js');
const { C16D_BATTLE, C16D_LV } = await import('../public/js/shared/maps/c16d-flags.js');
const { c16dState, body16d, needs16d } = await import('../public/js/shared/battle-c16d.js');
const { C17A_BATTLE, C17A_LV } = await import('../public/js/shared/maps/c17a-flags.js');
const { C17B_BATTLE, C17B_LV } = await import('../public/js/shared/maps/c17b-flags.js');
const { C17C_BATTLE, C17C_LV } = await import('../public/js/shared/maps/c17c-flags.js');
const { C17D_BATTLE, C17D_LV } = await import('../public/js/shared/maps/c17d-flags.js');
const { c17State, body17, needs17 } = await import('../public/js/shared/battle-c17.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');

//   第3章 … pika ボス「ピカピカン」（Lv173）・kazo ボス「カゾエール」（Lv175）・tsuma ボス「ツマミーア」（Lv178）・zero ボス「ゼロバン」（Lv180）
// 決まった 戦いの id … twin 中ボス「きょうだいの大ガニ」（Lv156）・hermit ボス「大ヤドカリのヤドロック」（Lv157）
//   第2幕 … wing 中ボス「風切りのオオツバサ」（Lv158）・dosun ボス「草山のドスン」（Lv159）
//   第3幕 … cage 中ボス「からくりおり」（Lv160）・captain ボス「船長と 大だる船」（Lv161）
//   第4幕 … pack 中ボス「カゲバシリの長」（Lv162）・king15 ボス「大あごの王」（Lv163）
//   第2章 第1幕 … nobose 中ボス「ノボセ」（Lv165）
//   第2幕 … dorodon ボス「ドロドン」・第3幕 … mofu ボス「モフ大王」（どちらも Lv167）・第4幕 … hiemoe ボス「ヒエモエ」（Lv169。相棒が いっしょに 戦う）
export const CH15_IDS = { twin: C15A_BATTLE.twin, hermit: C15A_BATTLE.hermit, wing: C15B_BATTLE.wing, dosun: C15B_BATTLE.dosun, cage: C15C_BATTLE.cage, captain: C15C_BATTLE.captain, pack: C15D_BATTLE.pack, king15: C15D_BATTLE.king, nobose: C16A_BATTLE.nobose, dorodon: C16B_BATTLE.dorodon, mofu: C16C_BATTLE.mofu, hiemoe: C16D_BATTLE.hiemoe, pika: C17A_BATTLE.pika, kazo: C17B_BATTLE.kazo, tsuma: C17C_BATTLE.tsuma, zero: C17D_BATTLE.zero };
export const CH15_LV = { twin: C15A_LV.twin, hermit: C15A_LV.hermit, wing: C15B_LV.wing, dosun: C15B_LV.dosun, cage: C15C_LV.cage, captain: C15C_LV.captain, pack: C15D_LV.pack, king15: C15D_LV.king, nobose: C16A_LV.nobose, dorodon: C16B_LV.dorodon, mofu: C16C_LV.mofu, hiemoe: C16D_LV.hiemoe, pika: C17A_LV.pika, kazo: C17B_LV.kazo, tsuma: C17C_LV.tsuma, zero: C17D_LV.zero };
export const CH15_KIT = {};
for (const k of Object.keys(CH15_IDS)) CH15_KIT[k] = Object.fromEntries(Object.entries(S14.CH14_KIT.piper).map(([job, kit]) => [job, [...kit]]));
export const CH15_FLAGS = [...S14.CH14_FLAGS, 'c14_act1', 'c14_act2', 'c14_act3', 'c14_act4'];
export const ch15Ready = (boss) => !!(CH15_IDS[boss] && FIXED_ENCOUNTERS[CH15_IDS[boss]]);
export function registerCh15() {
  for (const [boss, id] of Object.entries(CH15_IDS)) { CH9_IDS[boss] = id; LV9[boss] = CH15_LV[boss]; CH9_KIT[boss] = CH15_KIT[boss]; }
}
registerCh15();
Object.assign(ORDER_FLAGS, { c15a: Object.fromEntries(Object.keys(CH15_IDS).map((k) => [k, [...CH15_FLAGS]])) });
ORDER_LABEL.c15a = '大きな足あと';
for (const k of Object.keys(CH15_IDS)) ORDERS_OF[k] = ['c15a'];
const KIT15 = process.env.KIT === 'star' ? true : 'shop';
export function ch15Run(boss, lv, mode, seed, opts = {}) {
  registerCh15();
  return ch9Run(boss, lv ?? CH15_LV[boss], mode, seed, { flags: CH15_FLAGS, kit: KIT15, react: 2000, ...opts });
}
// 知って いる 人の 合体技: 大ガニ … HP の 少ない カニへ（前ぶれの 間も。2人分 数える）／ ヤドロック … はだかの 間は しない（落ちて くる 前に 守れなく なる）
const act14 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
  const s7 = c17State(b);
  if (s7 && !s7.won) return !needs17(b, a) ? dualPlan(b, a, body17(b).species, null) : false; // 第3章: しかけの 用が ある 人は 合体技を しない
  const s4 = c16dState(b);
  if (s4 && !s4.won) return !needs16d(b) ? dualPlan(b, a, body16d(b).species, null) : false; // 色が 出て いる 間は 合体技を しない
  const sm = c16bcState(b);
  if (sm && !sm.won) return !needs16bc(b, a) ? dualPlan(b, a, body16bc(b).species, null) : false; // 赤い 所・なだれの 前ぶれの 間は 合体技を しない
  const sn = c16aState(b);
  if (sn && !sn.won) return !needs16a(b) ? dualPlan(b, a, body16a(b).species, null) : false; // 湯気が たまって いる 間は 合体技を しない
  const sd = c15dState(b);
  if (sd && !sd.won) return !needs15d(b, a) && !sd.circle ? dualPlan(b, a, body15d(b).species, null) : false; // 群れが 走る 間・大口の 間は 合体技を しない
  const sc = c15cState(b);
  if (sc && !sc.won) return !needs15c(b, a) ? dualPlan(b, a, body15c(b).species, null) : false; // おりを たたく・たるを 打ち返す 間は 合体技を しない
  const sb = c15bState(b);
  if (sb && !sb.won) return !shadowNow(b) && !ballNow(b) ? dualPlan(b, a, body15b(b).species, null) : false; // 影・玉の 間は 合体技を しない
  const st = c15aState(b);
  if (st && !st.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget15(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  return act14(b, a, boss);
};
// しくみの 用: 前ぶれの 間に そなえる
NEED9_HOOKS.push((b, a) => !!c17State(b) && !!needs17(b, a));
NEED9_HOOKS.push((b) => !!c16dState(b) && !!needs16d(b));
NEED9_HOOKS.push((b, a) => !!c16bcState(b) && !!needs16bc(b, a));
NEED9_HOOKS.push((b) => !!c16aState(b) && needs16a(b));
NEED9_HOOKS.push((b, a) => !!c15dState(b) && !c15dState(b).won && !!needs15d(b, a));
NEED9_HOOKS.push((b, a) => !!c15cState(b) && !c15cState(b).won && !!needs15c(b, a));
NEED9_HOOKS.push((b, a) => !!c15bState(b) && !c15bState(b).won && !!needs15b(b, a));
STATS9_HOOKS.push((b) => {
  const st = c15bState(b), g = st && body15b(b);
  return st ? { bRise: st.rises, bScare: st.scares, bDive: st.dives, bRoll: st.rolls, bKept: st.hits ? st.kept / st.hits : 0, bHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
NEED9_HOOKS.push((b, a) => {
  const st = c15aState(b);
  if (!st || st.won) return false;
  if (st.kind === 'twin') return !!snapWarn(b);
  return nakedNow(b) && !guarded15(b, a); // はだかの 間は 自分の 番を 使う（合体技で 身を 守れなく ならない ように）
});
STATS9_HOOKS.push((b) => {
  const st = c15aState(b);
  if (!st) return {};
  const left = st.won ? 0 : bodies15(b).reduce((s, e) => s + Math.max(0, e.hp) / e.maxHp, 0) / st.ids.length;
  if (st.kind === 'twin') return { kRaise: st.raises, kBump: st.bumps, kSnap: st.snaps, kKept: st.snaps ? st.kept / st.snaps : 0, kHp: left };
  const n = st.weakHits + st.strongHits || 1;
  return { hChange: st.changes, hKept: st.hits ? st.kept / st.hits : 0, hWeak: st.weakHits / n, hNaked: st.nakedHits, hHp: left };
});
STATS9_HOOKS.push((b) => {
  const st = c15cState(b), g = st && body15c(b);
  return st ? { cTrap: st.traps, cBurst: st.bursts, cSpit: st.spits, cRoll: st.rolls, cBack: st.backs, cParry: st.parries, cBonk: st.bonks, cFlub: st.flubs, cHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
STATS9_HOOKS.push((b) => {
  const st = c15dState(b), g = st && body15d(b);
  return st ? { dCall: st.calls, dBreak: st.breaks, dHit: st.bites, dOpen: st.opens, dBone: st.bones, dLook: st.looks, dHalf: st.half === 2 ? 1 : 0, dHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
STATS9_HOOKS.push((b) => {
  const st = c16aState(b), g = st && body16a(b);
  return st ? { nHeat: st.heats, nOke: st.okes, nElem: st.elems, nBurst: st.bursts, nCalm: st.calms, nHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
STATS9_HOOKS.push((b) => {
  const st = c16bcState(b), g = st && body16bc(b);
  return st ? { eWarn: st.reds + st.quakes, eTap: st.taps, eHit: st.hits, eBreak: st.breaks, eThud: st.thuds, eDash: st.dashes, eHug: st.hugs, eDive: st.dives, eSlide: st.slides, eBuried: st.buried, eClear: st.clears, eHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
STATS9_HOOKS.push((b) => {
  const st = c16dState(b), g = st && body16d(b);
  return st ? { fHue: st.hues, fThrow: st.throws, fElem: st.elems, fWrong: st.wrongs, fBurst: st.bursts, fSteam: st.steams, fPal: b.pal16?.n || 0, fHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
STATS9_HOOKS.push((b) => {
  const st = c17State(b), g = st && body17(b);
  return st ? { gKind: st.kind, gWarn: st.warns, gWin: st.wins, gBig: st.bigs, gA: st.raises || st.says || st.calls || 0, gB: st.washes || st.lights || st.drops || st.came || 0, gHp: st.won ? 0 : Math.max(0, g.hp) / g.maxHp } : {};
});
const TEXT17 = { cleaner: ['手を上げた', '洗われた'], counter: ['ちがう数', '光った'], claw: ['名前をよんだ', 'おとどけ'], zero: ['名前をよんだ', '友だち'] };
export function c15aText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.gKind)) { const f = (k) => avg(k).toFixed(1), [a, c] = TEXT17[res.find((r) => r.gKind).gKind]; return `  前ぶれ${f('gWarn')} ${a}${f('gA')} ${c}${f('gB')} 大チャンス${f('gWin')} 大きい技${f('gBig')} のこりHP${(avg('gHp') * 100).toFixed(0)}%`; }
  if (res.some((r) => r.fHue !== undefined)) { const f = (k) => avg(k).toFixed(1); return `  色${f('fHue')} 投げた${f('fThrow')} 技${f('fElem')} ちがう色${f('fWrong')} あふれた${f('fBurst')} 湯気${f('fSteam')} 相棒${f('fPal')} のこりHP${(avg('fHp') * 100).toFixed(0)}%`; }
  if (res.some((r) => r.eWarn !== undefined)) {
    const f = (k) => avg(k).toFixed(1), hp = `のこりHP${(avg('eHp') * 100).toFixed(0)}%`;
    return res.some((r) => r.eHug || r.eDive || r.eSlide) ? `  ぶるっ${f('eWarn')} くっつく${f('eHug')} とびこむ${f('eDive')} なだれ${f('eSlide')}（うもれた${f('eBuried')}） 雪が落ちた${f('eClear')} ${hp}` : `  赤い所${f('eWarn')} 命令${f('eTap')} ふつう${f('eHit')} われた${f('eBreak')} どすん${f('eThud')} 駆け足${f('eDash')} ${hp}`;
  }
  if (res.some((r) => r.nHeat !== undefined)) return `  湯気${avg('nHeat').toFixed(1)} 湯おけ${avg('nOke').toFixed(1)} 反対の技${avg('nElem').toFixed(1)} ぶわっ${avg('nBurst').toFixed(1)} いい湯かげん${avg('nCalm').toFixed(1)} のこりHP${(avg('nHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.dCall !== undefined)) return `  呼んだ${avg('dCall').toFixed(1)} 背中がうまった${avg('dBreak').toFixed(1)} かまれた${avg('dHit').toFixed(1)} 大口${avg('dOpen').toFixed(1)} 骨${avg('dBone').toFixed(1)} 巣を見た${avg('dLook').toFixed(1)} 相棒${avg('dHalf').toFixed(2)} のこりHP${(avg('dHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.cTrap !== undefined)) return `  入れられた${avg('cTrap').toFixed(1)} 開けた${avg('cBurst').toFixed(1)} げふっ${avg('cSpit').toFixed(1)} たる${avg('cRoll').toFixed(1)}回（打ち返し${avg('cBack').toFixed(1)} 受け流し${avg('cParry').toFixed(1)} 当たった${avg('cBonk').toFixed(1)}） 失敗${avg('cFlub').toFixed(1)} のこりHP${(avg('cHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.bRise !== undefined)) return `  前ぶれ${avg('bRise').toFixed(1)} 声で落とした${avg('bScare').toFixed(1)} 急降下${avg('bDive').toFixed(1)} 転がり${avg('bRoll').toFixed(1)} よけた${(avg('bKept') * 100).toFixed(0)}% のこり${(avg('bHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.kRaise !== undefined)) return `  前ぶれ${avg('kRaise').toFixed(1)} ぶつけた${avg('kBump').toFixed(1)} はさまれた${avg('kSnap').toFixed(1)}（守った${(avg('kKept') * 100).toFixed(0)}%） のこり${(avg('kHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.hChange !== undefined)) return `  着がえ${avg('hChange').toFixed(1)} 守った${(avg('hKept') * 100).toFixed(0)}% 通りにくい攻撃${(avg('hWeak') * 100).toFixed(0)}% はだかに当てた${avg('hNaked').toFixed(1)} のこり${(avg('hHp') * 100).toFixed(0)}%`;
  return '';
}

export const RUNS15 = S14.RUNS14;
export function runBatch15(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch15Run(boss, LV9[boss], mode, 9090 + i * 7919, { party, react: Number(process.env.REACT || 2000), ...opts }));
  return { ...summary9(res), res };
}
const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-ch15.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? Object.keys(CH15_IDS) : process.argv[4].split(',');
  if (process.env.LOG) {
    const boss = process.env.BOSS || 'hermit';
    console.log(ch15Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4' }));
  } else if (cmd === 'one') {
    const [party, mode] = process.argv[5].split(':');
    const r = runBatch15(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec, text: c15aText(r.res) }));
  } else if (cmd === 'dmg') {
    const { dmgBatch } = await import('./sim-r110.mjs');
    for (const boss of bosses) {
      const r = dmgBatch(boss, N);
      console.log(`■ ${bossName(boss)}（${boss}） 死${(r.killRate * 100).toFixed(1)}%`);
      for (const x of r.rows) console.log(`    ${x.kind === 'one' ? '単体' : '全体'} ${x.type} ${x.key}  大賢者${x.dk == null ? ' -' : (x.dk * 100).toFixed(0)}%  いちばん${(x.worst * 100).toFixed(0)}%  さいだい${(x.max * 100).toFixed(0)}%  ${x.n}回`);
    }
  } else {
    const { spawn } = await import('node:child_process');
    const runs = process.argv[5] ? process.argv[5].split(',') : RUNS15;
    const jobs = bosses.flatMap((boss) => runs.map((run) => ['one', String(N), boss, run])), out = [];
    await Promise.all(Array.from({ length: Number(process.env.PAR || 2) }, async () => {
      while (jobs.length) {
        const args = jobs.shift();
        await new Promise((done) => {
          const ch = spawn(process.execPath, [...process.execArgv, process.argv[1], ...args], { env: process.env });
          let t = '';
          ch.stdout.on('data', (d) => (t += d));
          ch.stderr.on('data', (d) => process.stderr.write(d));
          ch.on('close', () => { try { out.push(JSON.parse(t.trim().split('\n').pop())); } catch { console.error('bad', args.join(' '), t.slice(-300)); } done(); });
        });
      }
    }));
    for (const boss of bosses) {
      console.log(`■ ${bossName(boss)}（${boss}・Lv${LV9[boss]}・${N}回）`);
      for (const run of runs) {
        const r = out.find((x) => x.boss === boss && x.run === run);
        if (r) console.log(`  ${run.padEnd(11)} 勝率 ${String(Math.round(r.rate * 100)).padStart(3)}%（勝ち${(r.sec / 60).toFixed(1)}分）${r.text}`);
      }
    }
  }
}
