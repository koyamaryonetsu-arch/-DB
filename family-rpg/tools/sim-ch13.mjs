// 第4部 第2章「四つの王国」の 中ボス・ボスの 強さを 見る（docs/plan-part4.md の 10・11-3・さいごの B班の 実装メモ）
// 第4部 第2章 第1幕 B班: tools/sim-ch12.mjs と おなじ 作り（中の 戦いは tools/sim-ch9.mjs の ch9Run）。CH13_IDS・CH13A_LV・CH13_FLAGS・ch13Run
//   物さし … 超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品（第2章も 店は ランク 17。tools/sim-ch9.mjs の ACTS9）・
//     2秒・人が えらぶ 間は 待つ
//   つかいかた:
//     node tools/sim-ch13.mjs win [回数] [snack,grincho] [やり方,…]   … 勝ちやすさの 表（PAR=4 … 同時に 回す 数）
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
// 第4部 第2章 第1幕 B班: つまみぐい 3きょうだい・みどりの グリンチョ（名前は data/c13a-names-b.js。A班が flags に うつしたら そちらを 読む）
const { C13A_BATTLE_B: C13A_BATTLE } = await import('../public/js/shared/data/c13a-names-b.js');
const { c13aState, knowTarget: knowTarget13a, reacherOf, snacksOf, grinchoOf, guardedNow } = await import('../public/js/shared/battle-c13a.js');

// 決まった 戦いの id
//   第1幕 B班: snack … 中ボス「つまみぐい 3きょうだい」（大食料庫の とちゅう。Lv138）・grincho … ボス「みどりの グリンチョ」（森の 洞窟。Lv139）
export const CH13_IDS = { snack: C13A_BATTLE.snack, grincho: C13A_BATTLE.grincho };
export const CH13A_LV = { snack: 138, grincho: 139 };
export const CH13_LV = { ...CH13A_LV };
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
Object.assign(ORDER_FLAGS, { c13a: Object.fromEntries(Object.keys(CH13_IDS).map((k) => [k, [...CH13_FLAGS]])) });
ORDER_LABEL.c13a = '四つの王国';
for (const k of Object.keys(CH13_IDS)) ORDERS_OF[k] = ['c13a'];

const KIT13 = process.env.KIT === 'star' ? true : 'shop';
// 1回 戦う（ch9Run に 第4部の フラグを わたす。kit は 物さし〈'shop'〉）
export function ch13Run(boss, lv, mode, seed, opts = {}) {
  registerCh13();
  return ch9Run(boss, lv ?? CH13_LV[boss], mode, seed, { flags: CH13_FLAGS, kit: KIT13, react: 2000, ...opts });
}

// 知って いる 人の 合体技: この 幕の ねらい（3きょうだい … 手を のばした 子・いなければ HP の 少ない 子 ／ グリンチョ … 本体）
const knowAct13 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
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
