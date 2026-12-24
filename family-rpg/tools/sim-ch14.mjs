// 第4部 第3章「わけあう日」の 中ボス・ボスの 強さを 見る（docs/plan-part4.md の 15・16-3・さいごの B班の 実装メモ）
// 第4部 第3章 第1幕 B班: tools/sim-ch13.mjs と おなじ 作り（中の 戦いは tools/sim-ch9.mjs の ch9Run）。CH14_IDS・CH14A_LV・CH14_FLAGS・ch14Run
//   物さし … 超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品（第3章は 店の ランク 18 の 朝霧の 品も）・2秒・人が えらぶ 間は 待つ
//   つかいかた:
//     node tools/sim-ch14.mjs win [回数] [rat,piper] [やり方,…]   … 勝ちやすさの 表（KIT=star … その ころの ★の 装備）
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・k1fam:know・k1npc:know・k2npc:know・p2:know・p3:know・p5:know・solo:know（ない 時は RUNS13 と 同じ）
//     node tools/sim-ch14.mjs dmg [回数] [rat,piper]   … ボスの 技ごとの ダメージ（物さしの 4人・知って いる 人）
//     LOG=1 BOSS=piper MODE=know SEED=1 PARTY=p4 node tools/sim-ch14.mjs … 1回だけ ようすを 出す
//   めやす: 人4人の 知って いる 人 6〜7わり・ボス戦 4〜6分
//   一本道 … 第2章 クリア（c13_act4）まで の フラグ
const S13 = await import('./sim-ch13.mjs');
const { CH9_IDS, LV9, CH9_KIT, MODES9, NEED9_HOOKS, STATS9_HOOKS, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDER_LABEL, ORDERS_OF } = await import('./sim-ch10.mjs');
const { dualPlan } = await import('./sim-ch6.mjs');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { C14A_BATTLE, C14A_LV, C14A_LINE } = await import('../public/js/shared/maps/c14a-flags.js');
const { C14B_BATTLE, C14B_LV } = await import('../public/js/shared/maps/c14b-flags.js');
const { C14C_BATTLE, C14C_BOSS_LV } = await import('../public/js/shared/maps/c14c-flags.js');
const { c14cState, body14c, needs14c } = await import('../public/js/shared/battle-c14c.js');
const { C14D_BATTLE, C14D_LV } = await import('../public/js/shared/maps/c14d-flags.js');
const { c14dState, body14d, needs14d, sharing } = await import('../public/js/shared/battle-c14d.js');
const { c14bState, body14b, covering, toolNow, guarded14b, breakTarget, knowTarget14b } = await import('../public/js/shared/battle-c14b.js');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { c14aState, knowTarget, bodyOf, songNow, listenWarn, guardedNow } = await import('../public/js/shared/battle-c14a.js');

// 決まった 戦いの id … rat 中ボス「大ネズミのガブロク」（Lv148）・piper ボス「笛吹きフエフキン」（Lv149）
//   第2幕 … goose 中ボス「金の卵の大ガチョウ」（Lv150）・giant ボス「ドン・ガリガン」（Lv151）
//   第3幕 … hw 水がめ・hb 荷車・hl ランプ・hf 風車の ほしがり（Lv152〜153）
export const CH14B_KEYS = ['goose', 'giant'];
export const CH14C_KEYS = ['hw', 'hb', 'hl', 'hf'];
//   第4幕 … big 大きなほしがり（Lv155）
export const CH14_IDS = { rat: C14A_BATTLE.rat, piper: C14A_BATTLE.piper, goose: C14B_BATTLE.goose, giant: C14B_BATTLE.giant, hw: C14C_BATTLE.water, hb: C14C_BATTLE.bread, hl: C14C_BATTLE.lamp, hf: C14C_BATTLE.wind, big: C14D_BATTLE.big };
export const CH14A_LV = { rat: C14A_LV.rat, piper: C14A_LV.piper };
export const CH14B_LV = { goose: C14B_LV.goose, giant: C14B_LV.giant };
export const CH14C_LV = { hw: C14C_BOSS_LV.water, hb: C14C_BOSS_LV.bread, hl: C14C_BOSS_LV.lamp, hf: C14C_BOSS_LV.wind };
export const CH14_LV = { ...CH14A_LV, ...CH14B_LV, ...CH14C_LV, big: C14D_LV.big };
export const CH14_KIT = {};
for (const k of Object.keys(CH14_IDS)) CH14_KIT[k] = Object.fromEntries(Object.entries(S13.CH13_KIT.pocket).map(([job, kit]) => [job, [...kit]]));
export const CH14_FLAGS = [...C14A_LINE, ...S13.CH13_FLAGS, 'c13_act1', 'c13_act2', 'c13_act3', 'c13_act4'];
export const ch14Ready = (boss) => !!(CH14_IDS[boss] && FIXED_ENCOUNTERS[CH14_IDS[boss]]);
export function registerCh14() {
  for (const [boss, id] of Object.entries(CH14_IDS)) {
    CH9_IDS[boss] = id;
    LV9[boss] = CH14_LV[boss];
    CH9_KIT[boss] = CH14_KIT[boss];
  }
}
registerCh14();
Object.assign(ORDER_FLAGS, { c14a: Object.fromEntries(Object.keys(CH14_IDS).map((k) => [k, [...CH14_FLAGS]])) });
ORDER_LABEL.c14a = 'わけあう日';
for (const k of Object.keys(CH14_IDS)) ORDERS_OF[k] = ['c14a'];
const KIT14 = process.env.KIT === 'star' ? true : 'shop';
export function ch14Run(boss, lv, mode, seed, opts = {}) {
  registerCh14();
  return ch9Run(boss, lv ?? CH14_LV[boss], mode, seed, { flags: CH14_FLAGS, kit: KIT14, react: 2000, ...opts });
}
// 知って いる 人の 合体技: ガブロク … 子ネズミが いる 間は しない（いなければ 本体）／ フエフキン … 曲の 間は しない
// 第4幕の わける 番: 知らない 人も、がめんの 文の とおりに「わける」（合体技は しない）
const blind13 = MODES9.blind.act;
MODES9.blind.act = (b, a, boss) => (sharing(b) ? false : blind13(b, a, boss));
const act13 = MODES9.know.act;
MODES9.know.act = (b, a, boss) => {
  const sd = c14dState(b);
  if (sd && !sd.won) {
    const t = body14d(b);
    return !needs14d(b, a) && t?.alive ? dualPlan(b, a, t.species, null) : false;
  }
  const sc = c14cState(b);
  if (sc && !sc.won) {
    const t = body14c(b);
    return !needs14c(b, a) && t?.alive ? dualPlan(b, a, t.species, null) : false;
  }
  const sb = c14bState(b);
  if (sb && !sb.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget14b(b);
    return t ? dualPlan(b, a, t.species, null) : false;
  }
  const st = c14aState(b);
  if (st && !st.won) {
    if (NEED9_HOOKS.some((f) => f(b, a, () => true))) return false;
    const t = knowTarget(b);
    return t && t === bodyOf(b) ? dualPlan(b, a, t.species, null) : false;
  }
  return act13(b, a, boss);
};
// しくみの 用: 前ぶれの 間に そなえる
NEED9_HOOKS.push((b, a) => {
  const st = c14aState(b);
  if (!st || st.won) return false;
  if (st.kind === 'rat') return listenWarn(b);
  const s = songNow(b);
  return s === 'march' ? !guardedNow(b, a) : s === 'dance' ? st.who === a.id : false;
});
STATS9_HOOKS.push((b) => {
  const st = c14aState(b);
  if (!st) return {};
  const body = bodyOf(b), left = body ? Math.max(0, body.hp) / body.maxHp : 0;
  if (st.kind === 'rat') return { rListen: st.listens, rCall: st.calls, rStop: st.stops, rPup: st.pups, rHp: left };
  return { fSong: st.songs, fKept: st.hits ? st.kept / st.hits : 0, fSlept: st.slept, fHeld: st.held, fBump: st.bumps, fHp14: left };
});
NEED9_HOOKS.push((b, a) => {
  const st = c14bState(b);
  if (!st || st.won) return false;
  // 卵・ひなは 1人が 受けもつ（もう だれかが ねらって いれば、のこりの 人は ふだん どおり）
  if (st.kind === 'goose') { const t = breakTarget(b); return !!t && !b.queue.some((q) => q.cmd?.target === t.id); }
  const t = toolNow(b);
  return covering(b) || (t === 'nabe' ? !guarded14b(b, a) : t === 'saji' ? st.who === a.id : t === 'mame' && b.aliveAllies().some((x) => x.hp / x.maxHp < 0.7));
});
STATS9_HOOKS.push((b) => {
  const st = c14bState(b);
  if (!st) return {};
  const body = body14b(b), left = body ? Math.max(0, body.hp) / body.maxHp : 0;
  if (st.kind === 'goose') return { gLaid: st.laid, gBroke: st.broke, gHatch: st.hatched, gNoise: st.noises, gKept: st.kept, gHp: left };
  return { dTake: st.takes, dKept: st.hits ? st.kept / st.hits : 0, dCover: st.covers, dScold: st.scolds, dWait: st.waits, dHp: left };
});
NEED9_HOOKS.push((b, a) => !!c14cState(b) && !c14cState(b).won && needs14c(b, a));
STATS9_HOOKS.push((b) => {
  const st = c14cState(b);
  if (!st) return {};
  const body = body14c(b);
  return { hAsk: st.asks, hOk: st.oks, hBad: st.bads, hHp: body ? Math.max(0, body.hp) / body.maxHp : 0 };
});
NEED9_HOOKS.push((b, a) => !!c14dState(b) && !c14dState(b).won && needs14d(b, a));
STATS9_HOOKS.push((b) => {
  const st = c14dState(b);
  if (!st) return {};
  return { oGrow: st.grow, oAsk: st.asks, oOk: st.oks, oBad: st.bads, oLeft: st.left.length, oShare: st.shared.length };
});
export function c14bText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.hAsk !== undefined)) return `  前ぶれ${avg('hAsk').toFixed(1)} 返せた${avg('hOk').toFixed(1)} しくじった${avg('hBad').toFixed(1)} のこり${(avg('hHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.oAsk !== undefined)) return `  大きくなった${avg('oGrow').toFixed(1)} 言葉${avg('oAsk').toFixed(1)} 返せた${avg('oOk').toFixed(1)} しくじった${avg('oBad').toFixed(1)} まだの言葉${avg('oLeft').toFixed(1)} わけた${avg('oShare').toFixed(1)}`;
  if (res.some((r) => r.gLaid !== undefined)) return `  卵${avg('gLaid').toFixed(1)} わった${avg('gBroke').toFixed(1)} かえった${avg('gHatch').toFixed(1)} さわいだ${avg('gNoise').toFixed(1)} もらった${avg('gKept').toFixed(1)} のこり${(avg('gHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.dTake !== undefined)) return `  手に取った${avg('dTake').toFixed(1)} 守った${(avg('dKept') * 100).toFixed(0)}% 大皿${avg('dCover').toFixed(1)} しかられた${avg('dScold').toFixed(1)} 待てた${avg('dWait').toFixed(1)} のこり${(avg('dHp') * 100).toFixed(0)}%`;
  return '';
}
export function c14aText(res) {
  const avg = (k) => res.reduce((s, r) => s + (r[k] || 0), 0) / res.length;
  if (res.some((r) => r.rListen !== undefined)) return `  前ぶれ${avg('rListen').toFixed(1)} 呼んだ${avg('rCall').toFixed(1)} 止めた${avg('rStop').toFixed(1)} 子ネズミ${avg('rPup').toFixed(1)} のこり${(avg('rHp') * 100).toFixed(0)}%`;
  if (res.some((r) => r.fSong !== undefined)) return `  曲${avg('fSong').toFixed(1)} 行進を守った${(avg('fKept') * 100).toFixed(0)}% ねむった${avg('fSlept').toFixed(1)} 踊りをがまん${avg('fHeld').toFixed(1)}／なぐった${avg('fBump').toFixed(1)} のこり${(avg('fHp14') * 100).toFixed(0)}%`;
  return '';
}

export const RUNS14 = ['p4:know', 'p4:plain', 'p4:easy', 'p4:auto', 'k1fam:know', 'k1npc:know', 'k2npc:know', 'p2:know', 'p3:know', 'p5:know', 'solo:know'];
export function runBatch14(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch14Run(boss, LV9[boss], mode, 9090 + i * 7919, { party, react: Number(process.env.REACT || 2000), ...opts }));
  return { ...summary9(res), res };
}
const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-ch14.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? Object.keys(CH14_IDS) : process.argv[4].split(',');
  if (process.env.LOG) {
    const boss = process.env.BOSS || 'piper';
    console.log(ch14Run(boss, Number(process.env.LV || LV9[boss]), process.env.MODE || 'know', Number(process.env.SEED || 1), { log: true, party: process.env.PARTY || 'p4' }));
  } else if (cmd === 'one') {
    // 子の 仕事: node tools/sim-ch14.mjs one N boss party:mode → JSON 1行
    const [party, mode] = process.argv[5].split(':');
    const r = runBatch14(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec, text: c14aText(r.res) || c14bText(r.res) }));
  } else if (cmd === 'dmgone') {
    const { dmgBatch } = await import('./sim-r110.mjs');
    console.log(JSON.stringify({ boss: bosses[0], ...dmgBatch(bosses[0], N) }));
  } else {
    const { spawn } = await import('node:child_process');
    const runs = cmd === 'win' ? (process.argv[5] ? process.argv[5].split(',') : RUNS14) : [];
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
