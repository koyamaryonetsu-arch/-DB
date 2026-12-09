// 第4部 第1章 第1幕「流れついた手紙」の 中ボスと 幕の ボスの 強さを 見る（B班。docs/plan-part4.md の 6-3・さいごの 実装メモ）
//   森の 長老（elder。Lv128）・ポケット団（pocket。Lv128）・ポケット団と 大ダコ（octopus。Lv129）
//   物さし … 第110回の 物さし（KIT=shop。超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品〈店の ランク 17 も 入る〉）。
//     わくは tools/sim-ch9.mjs の ch9Run（人が 画面で できる 動き … えらぶ 時間 2秒・人が えらぶ 間は 待つ）と tools/sim-r110.mjs の はかり方
//   つかいかた:
//     node tools/sim-ch12.mjs win [回数] [elder,pocket,octopus] [やり方,…]   … 勝ちやすさの 表（4つ 同時に 回す）
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・p4:blind・k1fam:know・k1npc:know・k2npc:know・p2:know・p3:know・p5:know・solo:know
//       （ない 時は RUNS12。PAR=4 … 同時に 回す 数）
//     node tools/sim-ch12.mjs dmg [回数] [pocket,octopus]   … ボスの 技ごとの ダメージ（物さしの 4人・知って いる 人。sim-r110.mjs の dmg と おなじ）
//     LOG=1 BOSS=octopus MODE=know SEED=1 PARTY=p4 node tools/sim-ch12.mjs … 1回だけ ようすを 出す
//   めやす（docs/plan-sim-vs-real.md・docs/plan-r110-power.md の 3）:
//     人4人の 知って いる 人 6〜7わり・4〜6分。単体攻撃 … いちばん HP の 少ない 人の 45% まで・全体攻撃 … 30% まで
//     人数（1人＋仲間3・2人・5人）も 5わり いじょう（5人は 9わりを こえない）
//   一本道 … 第2章の 7つの 音（スピカの ごほうび 6つ）＋ 第3章の ごほうび 4つ（c11_act1〜4）を いつも 入れる
process.env.KIT = process.env.KIT || 'shop';
const { CH9_IDS, LV9, NEED9_HOOKS, STATS9_HOOKS, MODES9, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDER_LABEL, ORDERS_OF } = await import('./sim-ch10.mjs');
const { CH10_NOTES } = await import('./sim-ch11.mjs');
await import('./sim-easy.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { C12A_BATTLE_B: C12A_BATTLE } = await import('../public/js/shared/data/c12a-names-b.js');
const { c12aState, knowTarget, trioOf, legsUp, bodyOf } = await import('../public/js/shared/battle-c12a.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');

Object.assign(CH9_IDS, { elder: C12A_BATTLE.elder, pocket: C12A_BATTLE.pocket, octopus: C12A_BATTLE.octopus });
// 森の 長老（elder。Lv128。力くらべ。知って いる 人なら ほぼ 勝てる）
export const CH12A_LV = { elder: 128, pocket: 128, octopus: 129 };
Object.assign(LV9, CH12A_LV);
// 一本道 … 第2章の 7つの 音 ＋ 第3章の 4つの ごほうび（ながれ星・名前をよぶ声・ふたりの光・八つの音のうた）
export const C12A_FLAGS = [...CH10_NOTES, 'c11_act1', 'c11_act2', 'c11_act3', 'c11_act4'];
Object.assign(ORDER_FLAGS, { c12a: { elder: [...C12A_FLAGS], pocket: [...C12A_FLAGS], octopus: [...C12A_FLAGS] } });
ORDER_LABEL.c12a = '一本道';
Object.assign(ORDERS_OF, { elder: ['c12a'], pocket: ['c12a'], octopus: ['c12a'] });

// 知って いる 人の 合体技: この 幕の ねらい（ポケット団 … 名のりの 間は ニャンジ・ほかは HP の 少ない 人 ／ 大ダコ … 足から）
const knowAct12 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
  const st = c12aState(b);
  if (st && !st.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  return knowAct12(b, a, boss);
};
STATS9_HOOKS.push((b) => {
  const st = c12aState(b);
  if (!st) return {};
  if (st.kind === 'pocket') {
    const tr = trioOf(b);
    return { pWarn: st.warns, pNano: st.nanoris, pGuard: st.guarded, pCat: st.catHits, pDuo: st.duoHits, pOut: st.outs.length, pCat1: st.outs[0] === 'nyanji' ? 1 : 0, pHp: tr.reduce((t, e) => t + Math.max(0, e.hp), 0) / Math.max(1, tr.reduce((t, e) => t + e.maxHp, 0)) };
  }
  const body = bodyOf(b);
  return { oLeg: st.legKills, oLegs: legsUp(b).length, oBefore: st.bodyHitsBefore, oAfter: st.bodyHits, oHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
export function c12aText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.pWarn !== undefined)) return `  前ぶれ${avg('pWarn').toFixed(1)} 名のり${avg('pNano').toFixed(1)}(固い${avg('pGuard').toFixed(1)}) ねこ${avg('pCat').toFixed(0)} 2人${avg('pDuo').toFixed(0)} 下がる${avg('pOut').toFixed(1)}(ねこ先${avg('pCat1').toFixed(2)}) のこり${(avg('pHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.oLeg !== undefined)) return `  足${avg('oLeg').toFixed(1)}本 本体へ(足が いる 間${avg('oBefore').toFixed(0)}・あと${avg('oAfter').toFixed(0)}) のこり${(avg('oHp') * 100).toFixed(0)}%`;
  return '';
}

export const RUNS12 = ['p4:know', 'p4:plain', 'p4:easy', 'p4:auto', 'k1fam:know', 'k1npc:know', 'k2npc:know', 'p2:know', 'p3:know', 'p5:know', 'solo:know'];
const seedOf = (i) => 9090 + i * 7919;
const flagsOf = (boss) => ORDER_FLAGS.c12a[boss];
export function runBatch12(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch9Run(boss, LV9[boss], mode, seedOf(i), { party, flags: flagsOf(boss), react: Number(process.env.REACT || 2000), kit: 'shop', ...opts }));
  return { ...summary9(res), res };
}
const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-ch12.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? ['pocket', 'octopus'] : process.argv[4].split(',');
  if (process.env.LOG) {
    const boss = process.env.BOSS || 'octopus';
    console.log(ch9Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4', flags: flagsOf(boss), kit: 'shop' }));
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
