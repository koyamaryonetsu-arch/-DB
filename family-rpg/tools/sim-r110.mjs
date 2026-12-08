// 第110回 T班: 第3部の ボス 25戦を 新しい 物さしで はかる（docs/plan-r110-power.md の 3 と「T班の 実装メモ」）
//   物さし … KIT=shop（超級職 4人・職業Lv10・系統マスター・その 幕 までの 店の いちばん よい 品・新しい 強さの しくみ）。この 道具は いつも KIT=shop
//   つかいかた:
//     node tools/sim-r110.mjs win [回数] [ボス,…|all] [やり方,…]   … 勝ちやすさの 表（2秒。4つ 同時に 回す）
//       やり方 … p4:know・p4:plain・p4:easy・p4:auto・k1fam:know・k1npc:know・p2:know・p3:know・solo:know（ない 時は ぜんぶ）
//     node tools/sim-r110.mjs dmg [回数] [ボス,…|all]               … ボスの 技ごとの ダメージ（物さしの 4人・知って いる 人）
//       単体 … 大賢者（いちばん HP の 少ない 人）への 平均 ÷ 大賢者の 最大HP（会心 なし・身を 守って いない 時）
//       全体 … 1人ごとの 平均 ÷ その 人の 最大HP の いちばん 大きい 人
//       死 … ボスの 1回の 行動で だれかが たおれた わりあい（ぜんぶの 行動の うち）
//       DMGMODE=plain … しくみを 使わない 人で はかる（しくみを 使わない 時の 重い 一撃も 見る）
//   HPK・ATKK・MAGK（sim-ch9.mjs の ch9Run）で 敵の 強さを かけて ためせる
//   R114=0 … マスター技を 前の 数（第114回 A2班の 前）で はかる
//   R117=0 … 伝説・幻・きずなの 技を 前の 数（第117回 S班の 前）で はかる・JOBS4=職業,職業,職業,職業 … 人4人の 職業を かえる
//   TUNE=ファイル … {"mon":{魔物の id:{…}},"ab":{技の id:{…}}} を 魔物と 技の 表に かさねて ためす（配列は おきかえ）
//   単体の わりあい … 1人ごとの 平均 ÷ 4人の うち いちばん 少ない 最大HP（大賢者）の いちばん 大きい 人
process.env.KIT = 'shop';
const { CH9_IDS, LV9, ch9Run, summary9 } = await import('./sim-ch9.mjs');
const { ORDER_FLAGS, ORDERS_OF } = await import('./sim-ch10.mjs');
await import('./sim-ch11.mjs');
await import('./sim-easy.mjs');
const { MONSTERS } = await import('../public/js/shared/data/monsters.js');
const { FIXED_ENCOUNTERS } = await import('../public/js/shared/data/encounters.js');
const { ABILITIES } = await import('../public/js/shared/data/abilities.js');
// 技の 種類（phys … 攻撃力・magic … 魔力・other … しくみの 決まった ダメージ など）
const typeOf = (ev) => {
  if (ev.name === '攻撃') return 'phys';
  const a = ABILITIES[ev.ability];
  const e = a?.effect?.type === 'multi' ? a.effect.parts?.[0] : a?.effect;
  return e?.type === 'phys' || e?.type === 'magic' ? e.type : 'other';
};

export const BOSSES25 = ['trio', 'trial', 'king', 'riddle', 'trio2', 'mu', 'tamagon', 'mold', 'gecko', 'owl', 'colonel', 'algol', 'gate1', 'gate2', 'gate3', 'gate4', 'mirror', 'beast', 'pirate', 'keeper', 'oboro', 'mecha', 'ace', 'duo', 'queen'];
export const RUNS = ['p4:know', 'p4:plain', 'p4:easy', 'p4:auto', 'k1fam:know', 'k1npc:know', 'p2:know', 'p3:know', 'solo:know'];
export const flagsOf = (boss) => (ORDERS_OF[boss] ? ORDER_FLAGS[ORDERS_OF[boss][0]][boss] : []);
const seedOf = (i) => 9090 + i * 7919;
function deepMerge(t, p) {
  for (const [k, v] of Object.entries(p)) {
    if (v && typeof v === 'object' && !Array.isArray(v) && t[k] && typeof t[k] === 'object') deepMerge(t[k], v);
    else t[k] = v;
  }
}
// 第114回 A2班: R114=0 … マスター技を 前の 数に もどして はかる（前と 後の くらべ。data/master-r114.js）
if (process.env.R114 === '0') {
  const { setMasterR114 } = await import('../public/js/shared/data/master-r114.js');
  setMasterR114(false);
}
// 第117回 S班: R117=0 … 伝説・幻・きずなの 技を 前の 数（第2だんの 前）で はかる。JOBS4=… で 人4人の 職業を かえる（sim-ch9.mjs の ch9Allies）
if (process.env.R117 === '0') {
  const { setSkillsR117 } = await import('../public/js/shared/data/master-r114.js');
  setSkillsR117(false);
}
if (process.env.TUNE) {
  const { readFileSync } = await import('node:fs');
  const p = JSON.parse(readFileSync(process.env.TUNE, 'utf8'));
  for (const [sp, v] of Object.entries(p.mon || {})) deepMerge(MONSTERS[sp], v);
  for (const [id, v] of Object.entries(p.ab || {})) deepMerge(ABILITIES[id], v);
}

// 1つの やり方を N回
export function runBatch(boss, mode, party, N, opts = {}) {
  const res = [...Array(N).keys()].map((i) => ch9Run(boss, LV9[boss], mode, seedOf(i), { party, flags: flagsOf(boss), react: 2000, kit: 'shop', ...opts }));
  return summary9(res);
}

// ボスの 技ごとの ダメージ
export function dmgBatch(boss, N) {
  const acts = new Map();
  let total = 0;
  let kills = 0;
  for (let i = 0; i < N; i++) {
    let alive = null;
    const onTick = (b, evs) => {
      const before = alive || new Set(b.allies.filter((x) => x.alive).map((x) => x.id));
      for (const ev of evs) {
        if (ev.t !== 'act') continue;
        const c = b.get(ev.id);
        if (!c || c.side !== 'enemy') continue;
        total++;
        const hits = (ev.results || []).filter((r) => r.dmg > 0 && b.get(r.id)?.side === 'ally');
        if (hits.some((r) => before.has(r.id) && !b.get(r.id).alive)) kills++;
        if (!hits.length) continue;
        const ids = new Set(hits.map((r) => r.id));
        const key = `${c.species}:${ev.ability || (ev.name === '攻撃' ? 'attack' : ev.name) || '?'}:${ev.name || ''}`;
        const kind = ids.size >= 2 ? 'all' : 'one';
        const k = `${key}|${kind}`;
        if (!acts.has(k)) acts.set(k, { key, kind, type: typeOf(ev), n: 0, per: new Map(), max: 0 });
        const A = acts.get(k);
        A.n++;
        const sum = new Map();
        for (const r of hits) sum.set(r.id, (sum.get(r.id) || 0) + r.dmg);
        for (const r of hits) if (r.crit) sum.set(r.id, -1);
        for (const [id, d] of sum) {
          const t = b.get(id);
          if (d < 0 || t.defending) continue;
          const p = A.per.get(t.job || t.name) || { s: 0, n: 0, hp: t.maxHp, minHp: Math.min(...b.allies.map((x) => x.maxHp)), max: 0 };
          p.s += d;
          p.n++;
          p.max = Math.max(p.max, d / t.maxHp);
          A.per.set(t.job || t.name, p);
        }
      }
      alive = new Set(b.allies.filter((x) => x.alive).map((x) => x.id));
    };
    ch9Run(boss, LV9[boss], process.env.DMGMODE || 'know', seedOf(i), { party: 'p4', flags: flagsOf(boss), react: 2000, kit: 'shop', onTick });
  }
  const rows = [];
  for (const A of acts.values()) {
    // 単体 … いちばん 少ない 最大HP で わる・全体 … その 人の 最大HP で わる
    const per = Object.fromEntries([...A.per].map(([j, p]) => [j, p.n ? p.s / p.n / (A.kind === 'one' ? p.minHp : p.hp) : 0]));
    const dk = per.daikenja;
    const worst = Math.max(0, ...Object.values(per));
    rows.push({ key: A.key, kind: A.kind, type: A.type, n: A.n, dk: dk ?? null, worst, max: Math.max(0, ...[...A.per.values()].map((p) => p.max)) });
  }
  rows.sort((x, y) => y.worst - x.worst);
  return { total, kills, killRate: total ? kills / total : 0, rows };
}

const bossName = (boss) => MONSTERS[FIXED_ENCOUNTERS[CH9_IDS[boss]].group[0][0]]?.name || boss;

if (process.argv[1]?.endsWith('sim-r110.mjs')) {
  const cmd = process.argv[2] || 'win';
  const N = Number(process.argv[3] || 20);
  const bosses = !process.argv[4] || process.argv[4] === 'all' ? BOSSES25 : process.argv[4].split(',');
  if (cmd === 'one') {
    // 子の 仕事: node tools/sim-r110.mjs one N boss party:mode → JSON 1行
    const [party, mode] = process.argv[5].split(':');
    const r = runBatch(bosses[0], mode, party, N);
    console.log(JSON.stringify({ boss: bosses[0], run: process.argv[5], rate: r.rate, sec: r.sec }));
  } else if (cmd === 'dmgone') {
    console.log(JSON.stringify({ boss: bosses[0], ...dmgBatch(bosses[0], N) }));
  } else {
    const { spawn } = await import('node:child_process');
    const jobs = [];
    if (cmd === 'win') {
      const runs = process.argv[5] ? process.argv[5].split(',') : RUNS;
      for (const boss of bosses) for (const run of runs) jobs.push(['one', String(N), boss, run]);
    } else for (const boss of bosses) jobs.push(['dmgone', String(N), boss]);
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
      const runs = process.argv[5] ? process.argv[5].split(',') : RUNS;
      console.log(`| ボス | Lv | ${runs.join(' | ')} |`);
      console.log(`|---|---|${runs.map(() => '---').join('|')}|`);
      for (const boss of bosses) {
        const cells = runs.map((run) => {
          const r = out.find((x) => x.boss === boss && x.run === run);
          return r ? `${Math.round(r.rate * 100)}%${run === 'p4:know' || run === 'p4:plain' ? `・${(r.sec / 60).toFixed(1)}分` : ''}` : '-';
        });
        console.log(`| ${bossName(boss)} | ${LV9[boss]} | ${cells.join(' | ')} |`);
      }
      if (process.env.JSON) console.log(JSON.stringify(out));
    } else {
      for (const boss of bosses) {
        const r = out.find((x) => x.boss === boss);
        if (!r) continue;
        const one = r.rows.filter((x) => x.kind === 'one');
        const all = r.rows.filter((x) => x.kind === 'all');
        const top1 = one[0];
        const topA = all[0];
        console.log(`■ ${bossName(boss)}（${boss}・Lv${LV9[boss]}） 死${(r.killRate * 100).toFixed(1)}%  単体 ${top1 ? `${top1.key} ${(top1.worst * 100).toFixed(0)}%` : '-'}  全体 ${topA ? `${topA.key} ${(topA.worst * 100).toFixed(0)}%` : '-'}`);
        if (process.env.ALL) for (const x of r.rows) console.log(`    ${x.kind === 'one' ? '単体' : '全体'} ${x.type} ${x.key}  大賢者${x.dk == null ? ' -' : (x.dk * 100).toFixed(0)}%  いちばん${(x.worst * 100).toFixed(0)}%  さいだい${(x.max * 100).toFixed(0)}%  ${x.n}回`);
      }
      if (process.env.JSON) console.log(JSON.stringify(out));
    }
  }
}
