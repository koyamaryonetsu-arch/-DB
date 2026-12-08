// 第114回 A2班: 超級職の マスター技 52こ の 型・場面を はかる（docs/plan-r114-skills-kanji.md の「A2班の 実装メモ」）
//   物さしの 人 … その 職業の 超級職・Lv126・職業Lv10・系統マスター・第3部 第3章 第4幕 までの 店の いちばん よい 品（KIT=shop。tools/sim-ch9.mjs）
//   相手 … かかし 1体（守備 450〈ボスの 守備の めやす〉・弱点も 耐性も ない・ボスで ない・HP は へらない ほど 多い）
//   つかいかた:
//     node tools/sim-r114.mjs ref            … 型の ref（物さしの 人の 型の もとの 値）を 出す。data/master-r114.js の ref と くらべる
//     node tools/sim-r114.mjs cmp [回数] [md]  … 技ごとの 期待値（1回 使った ダメージの 平均）: 前（今までの 技）→ 後（ふつうの 時）、
//                                              とくいな 場面の 倍（同じ 相手・同じ ようすで 場面 なし と くらべる）・型の はば（強さを 3わり のばした 時）
//   第117回 S班（伝説・幻・きずなの 技。data/skills-r117.js）:
//     node tools/sim-r114.mjs ref117             … 型の ref（その 技を 覚える 伝説・幻・きずなの 職業の 物さしの 人）
//     node tools/sim-r114.mjs cmp117 [回数] [md] [L|P|K]  … cmp と 同じ（前 ＝ 第2だんの 前〈マスター技は 第1だんの あと〉）
//     node tools/sim-r114.mjs order [回数] [md]  … 段の 順: 同じ 系統（職業の つながり）・同じ 種類（物理／呪文・1体／全体）・名前が にている 技を
//                                               物さしの 人で くらべる（超級職の マスター技 ＜ 伝説 ＜ 幻・きずな）
process.env.KIT = 'shop';
const { shopUpTo9 } = await import('./sim-ch9.mjs');
await import('./sim-ch10.mjs');
await import('./sim-ch11.mjs');
const { jobChar } = await import('./sim-jobs.mjs');
const { Battle } = await import('../public/js/shared/battle.js');
const { makeRng } = await import('../public/js/shared/rng.js');
const { JOBS } = await import('../public/js/shared/data/jobs.js');
const { ABILITIES } = await import('../public/js/shared/data/abilities.js');
const { MASTER_R114, setMasterR114, setSkillsR117 } = await import('../public/js/shared/data/master-r114.js');
const { SKILLS_R117 } = await import('../public/js/shared/data/skills-r117.js');
const { typeRaw, typeMult } = await import('../public/js/shared/skill-identity.js');
const { mpCost } = await import('../public/js/shared/stats.js');

// 第117回 S班: テスト（test/skills-r117.test.js）から orderValue を 使う 時は 何も しない
const MAIN = process.argv[1]?.endsWith('sim-r114.mjs');
const MODE = MAIN ? process.argv[2] || 'cmp' : 'none';
const N = Number(process.argv[3]) || 200;
const MD = process.argv.includes('md');
const SHOP = shopUpTo9('queen');
const LV = 126;
// 技 → 覚える 職業（超級職の Lv10）
export const MASTER_JOBS = Object.fromEntries(Object.values(JOBS).filter((j) => j.tier === 2).flatMap((j) => (j.learn || []).filter(([lv]) => lv === 10).map(([, id]) => [id, j.id])));
// 第117回 S班: 技 → 覚える 伝説・幻・きずなの 職業（さいしょの 1つ）
export const LEGEND_JOBS = {};
for (const j of Object.values(JOBS)) if (j.tier >= 3) for (const [, id] of j.learn || []) if (!LEGEND_JOBS[id]) LEGEND_JOBS[id] = j.id;
const IS117 = /117|order/.test(MODE);
const TBL = IS117 ? SKILLS_R117 : MASTER_R114;
const JOB_OF = (id) => (MASTER_JOBS[id] && MASTER_R114[id] ? MASTER_JOBS[id] : LEGEND_JOBS[id]);
const GRP = process.argv.find((x) => /^[LPK]$/.test(x));
const ids = IS117 ? Object.keys(SKILLS_R117).filter((id) => LEGEND_JOBS[id] && (!GRP || SKILLS_R117[id].g === GRP)) : Object.keys(MASTER_R114).filter((id) => MASTER_JOBS[id]);
const setOn = (on, id) => (SKILLS_R117[id] ? setSkillsR117(on) : setMasterR114(on));
const kindOf = (eff) => {
  const p = eff?.type === 'multi' ? (eff.parts || []).find((x) => x.idn) : eff;
  return p?.type === 'phys' ? 'phys' : 'magic';
};

// 1回の 戦い（物さしの 人 1人 ＋ かかし）。more … かかしを ふやす・mate … 2人めの 仲間（HP の わりあい）
//   仲間の 数で 強く なる 型（crew）は 4人（物さしの 人 ＋ 3人）で はかる
const CHARS = new Map();
const charOf = (job, name = job) => {
  const k = `${job}|${name}`;
  if (!CHARS.has(k)) CHARS.set(k, JSON.stringify(jobChar(job, LV, 10, name, SHOP)));
  return JSON.parse(CHARS.get(k));
};
function setup(id, seed, { more = 0, mate = null, party = false } = {}) {
  const job = JOB_OF(id);
  const allies = [{ char: charOf(job), controller: 's1' }];
  if (mate != null) allies.push({ char: charOf('high_priest', 'mate'), auto: true, kind: 'support' });
  const m0 = MASTER_R114[id] || SKILLS_R117[id];
  // 仲間の 数の 型（crew）・仲間の 系統（party）は 4人（物さしの 人 ＋ 3人）で はかる。party の とくいな 場面は 力・魔法・技の 3つ
  const mates = party ? ['hero', 'daikenja', 'superstar'] : ['hero', 'high_priest', 'daikenja'];
  if (m0?.type === 'crew' || m0?.typeWord?.includes('仲間') || party || m0?.scene === 'party') for (const j of mates) allies.push({ char: charOf(j), auto: true, kind: 'support' });
  const b = new Battle({ rng: makeRng(seed), allies, enemies: Array(1 + more).fill('rockman'), canFlee: false });
  for (const e of b.enemies) {
    e.hp = e.maxHp = 9e6; e.resist = {}; e.dfn = 450; e.agi = 200; e.race = 'none'; e.flying = false; e.boss = false;
    e.status = {}; e.buffs = {}; e.debuffs = {}; e.actions = [{ w: 1, id: 'm_nothing' }];
  }
  const a = b.allies[0];
  a.mp = a.maxMp;
  if (mate != null) b.allies[1].hp = Math.round(b.allies[1].maxHp * mate);
  return { b, a, e: b.enemies[0] };
}
// とくいな 場面の ようす（scene ごと）
function sceneSetup(id, b, a, e) {
  const m = MASTER_R114[id] || SKILLS_R117[id];
  const ab = ABILITIES[id];
  switch (m.scene) {
    case 'race': {
      const r = m.races[0];
      if (r === 'ground') e.race = 'material';
      else if (r === 'fireFoe') e.resist = { fire: 0.5 };
      else if (r === 'sky') e.flying = true;
      else e.race = r;
      break;
    }
    // 第117回 S班
    case 'weakel': {
      const el = (ab.effect.parts || [ab.effect]).find((p) => p.idn)?.element;
      if (el) e.resist = { [el]: 1.5 };
      break;
    }
    case 'omen': e.telegraph = 'x'; break;
    case 'charge': a.charge = 2; break;
    case 'unhurt': case 'duel': case 'alone': case 'luck': case 'party': break; // ふつうの 用意（1体・1人・無傷）で とくいな 場面
    case 'weak': e.status = { poison: { turns: 9 } }; break;
    case 'finish': e.hp = Math.round(e.maxHp * 0.2); break;
    case 'long': a.idnUse = { [id]: 3 }; break;
    case 'combo': a.idnLast = id; a.idnChain = 3; break;
    case 'dispel': e.buffs = { atk: { mult: 1.2, lv: 1, left: 9 }, agi: { mult: 1.2, lv: 1, left: 9 } }; break;
    case 'buffs': a.buffs = { def: { mult: 1.2, lv: 1, left: 9 }, mag: { mult: 1.2, lv: 1, left: 9 }, eva: { add: 0.05, mult: 1, lv: 1, left: 9 } }; break;
    case 'pierce': {
      // 物理: かたい 敵（守備 ＝ 攻撃力の 1.25倍）／呪文: その 属性の 耐性 0.5
      const el = (ABILITIES[id].effect.parts || [ABILITIES[id].effect]).find((p) => p.idn)?.element;
      if (kindOf(ABILITIES[id].effect) === 'magic') e.resist = { [el]: 0.5 };
      else e.dfn = Math.round(a.atk * 1.25);
      break;
    }
    case 'chain': b.combo = { count: 1, actor: 'x', element: 'phys', time: b.time }; break;
    case 'first': break; // はじめの 番（idnActed が ない）
    case 'weather': {
      // 第117回 S班: 技の 属性に 合う 天気（炎・光 → 晴れ・水 → 雨・雷・風 → かみなり）
      const el = (ab.effect.parts || [ab.effect]).find((p) => p.idn)?.element;
      const kind = el === 'water' ? 'rain' : el === 'bolt' || el === 'wind' ? 'thunder' : 'sun';
      b.weather = { kind, side: 'ally', left: 9, by: null };
      break;
    }
    default: break;
  }
}
// ゲージ・となえる の 用意
function prep(id, b, a) {
  if (id === 'lina_sig') a.r85aChant = { turns: 9 };
  // 第117回 S班: となえる 呪文は となえた あと（ドラグ・スレイブと 同じ）
  if (/^(dr_ragna|kon_ragna|kon_dragslave|tk_blade|touka_madoushi_sig|tk_flare)$/.test(id)) a.r85aChant = { turns: 9 };
}
// 1回 使った ダメージ（かかし ぜんぶ）
function useOnce(b, a, id, target) {
  const ev = { t: 'act', id: a.id, lines: [], upd: [], fx: null };
  b.cur = ev;
  b.perform(a, { type: 'ability', id, target: target.id }, ev);
  return (ev.results || []).filter((r) => r.dmg > 0 && b.enemies.some((x) => x.id === r.id)).reduce((s, r) => s + r.dmg, 0);
}
// mode … 'old'（前の 技）・'new'（後。場面 なし）・'scene'（後。とくいな 場面）・'cond'（後。場面の ようすで 場面だけ なし）
function measure(id, mode, n = N) {
  setOn(mode !== 'old', id);
  const m = MASTER_R114[id] || SKILLS_R117[id];
  const opt = mode === 'scene' || mode === 'cond' ? { more: m.scene === 'swarm' ? 3 : 0, mate: m.scene === 'protect' ? 0.15 : null, party: m.scene === 'party' } : {};
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const { b, a, e } = setup(id, 7000 + i * 31, opt);
    prep(id, b, a);
    if (mode === 'new' || mode === 'cond') b.idnOff = 'scene';
    if (mode === 'scene' || mode === 'cond') sceneSetup(id, b, a, e);
    sum += useOnce(b, a, id, e);
  }
  setOn(true, id);
  return sum / n;
}
// 型の はば: その 型の 強さ（2つめの 強さ）を 3わり のばした 時の 型の 倍
const BOOST = { spd: ['agi'], magspd: ['agi'], guard: ['dfn'], body: ['maxHp'], ki: ['hp', 'maxHp'], magsword: ['mag'], holyfist: ['healPow'], holy: ['healPow'], sage: ['healPow'], mp: ['mp', 'maxMp'], shield: ['dfn'], magmax: ['mag'] };
function typeRange(id) {
  const m = MASTER_R114[id] || SKILLS_R117[id];
  const eff = ABILITIES[id].effect;
  const idn = (eff.type === 'multi' ? eff.parts.find((p) => p.idn) : eff)?.idn;
  if (!idn || !BOOST[m.type]) return null;
  const { b, a } = setup(id, 1);
  const kind = kindOf(eff);
  const at = typeMult(a, idn, kind, 1, b.idnState(a));
  // 第117回 S班: 呪文の 魔剣（攻撃力＋魔力）は 2つめの 強さが 攻撃力
  for (const k of m.type === 'magsword' && kind === 'magic' ? ['atk'] : BOOST[m.type]) a[k] *= 1.3;
  const up = typeMult(a, idn, kind, 1, b.idnState(a));
  return { at, up };
}

if (MODE === 'ref117') {
  const out = {};
  for (const id of ids) {
    const m = SKILLS_R117[id];
    const eff = ABILITIES[id].effect;
    const kinds = [...new Set((eff.type === 'multi' ? eff.parts : [eff]).filter((p) => p.idn).map((p) => (p.type === 'phys' || p.type === 'drainHp' ? 'phys' : 'magic')))];
    if (!kinds.length) continue;
    const { a } = setup(id, 1);
    if (m.type === 'mp') a.mp = a.maxMp - mpCost(a.penChar, id);
    const vals = {};
    for (const kind of kinds) {
      const raw = typeRaw(a, m.type, kind);
      if (raw != null) vals[kind] = Math.round(raw * 10000) / 10000;
    }
    if (!Object.keys(vals).length) continue;
    out[id] = kinds.length > 1 ? vals : vals[kinds[0]];
    const cur = m.refs || m.ref;
    const ok = JSON.stringify(cur) === JSON.stringify(out[id]);
    console.log(`${id.padEnd(22)} ${JOBS[LEGEND_JOBS[id]].name.padEnd(14, '　')} ${m.type.padEnd(9)} ${kinds.join('+').padEnd(10)} ref ${JSON.stringify(out[id])} ${ok ? '' : '← ちがう'}`);
  }
  console.log(JSON.stringify(out));
}

if (MODE === 'ref') {
  const out = {};
  for (const id of ids) {
    const m = MASTER_R114[id];
    const eff = ABILITIES[id].effect;
    const kind = kindOf(eff);
    const { a } = setup(id, 1);
    // のこりの MP の 型は MP を はらった あとの 値（使う 時に 先に へる）
    if (m.type === 'mp') a.mp = a.maxMp - mpCost(a.penChar, id);
    const raw = typeRaw(a, m.type, kind);
    if (raw == null || m.noIdn) continue;
    out[id] = Math.round(raw * 10000) / 10000;
    const ok = Math.abs((m.ref || 0) - out[id]) < 0.0005;
    console.log(`${id.padEnd(20)} ${JOBS[MASTER_JOBS[id]].name.padEnd(14, '　')} ${m.type.padEnd(9)} ${kind.padEnd(6)} ref ${String(out[id]).padEnd(7)} 表 ${m.ref ?? '-'} ${ok ? '' : '← ちがう'}`);
  }
  console.log(JSON.stringify(out));
}

if (MODE === 'cmp' || MODE === 'cmp117') {
  const rows = [];
  for (const id of ids) {
    const m = TBL[id];
    const old = measure(id, 'old');
    const neu = measure(id, 'new');
    let sc = null;
    if (m.scene) {
      const cond = measure(id, 'cond');
      const s = measure(id, 'scene');
      sc = cond > 0 ? s / cond : null;
    }
    const tr = typeRange(id);
    rows.push({ id, job: JOBS[JOB_OF(id)].name, name: ABILITIES[id].name, type: m.type, scene: m.scene || m.word || '', old, neu, sc, tr });
  }
  const f = (x) => (x == null ? '-' : Math.round(x).toString());
  const r2 = (x) => (x == null ? '-' : x.toFixed(2));
  if (MD) {
    console.log('| 職業 | 技 | 型 | 場面 | 前 | 後（ふつう） | 後÷前 | とくいな 場面の 倍 | 型の 倍（物さし → 強さ +30%） |');
    console.log('|---|---|---|---|---|---|---|---|---|');
    for (const r of rows) console.log(`| ${r.job} | ${r.name} | ${r.type} | ${r.scene} | ${f(r.old)} | ${f(r.neu)} | ${r.old > 0 ? r2(r.neu / r.old) : '-'} | ${r2(r.sc)} | ${r.tr ? `${r2(r.tr.at)} → ${r2(r.tr.up)}` : '-'} |`);
  } else {
    for (const r of rows) console.log(`${r.job.padEnd(14, '　')} ${r.name.padEnd(16, '　')} ${r.type.padEnd(9)} ${String(r.scene).padEnd(8)} 前 ${f(r.old).padStart(6)} 後 ${f(r.neu).padStart(6)} ×${r.old > 0 ? r2(r.neu / r.old) : '-'}  場面 ×${r2(r.sc)}  型 ${r.tr ? `${r2(r.tr.at)}→${r2(r.tr.up)}` : '-'}`);
  }
}

// 第117回 S班: 段の 順（超級職の マスター技 ＜ 伝説 ＜ 幻・きずな）。物さしの 人が かかしに 1回 使った ダメージ（場面 なし）
//   前 … 第2だんの 前（マスター技は 第1だんの あと）。返す 技（ばくりゅうは・昇天破）は 返す 倍（ret・mult）× 100 で くらべる
const COUNTER = new Set(['bakuryu', 'r84bHiryu', 'r86bReiHiryu', 'r86aSig']);
const ORDER_MEMO = new Map();
// 段の 順の 値（物さしの 人が かかしに 1回 使った ダメージ・場面 なし。返す 技は 返す 倍 × 100）。on … 第2だんの 後（true）か 前（false）か
export function orderValue(id, on = true, n = N) {
  const k = `${id}|${on}|${n}`;
  if (ORDER_MEMO.has(k)) return ORDER_MEMO.get(k);
  const e0 = ABILITIES[id].effect;
  let v;
  if ((e0.type === 'multi' ? e0.parts : [e0]).some((p) => COUNTER.has(p.type))) {
    setSkillsR117(on);
    const e = ABILITIES[id].effect;
    const p = (e.type === 'multi' ? e.parts : [e]).find((x) => COUNTER.has(x.type));
    v = (p.ret ?? p.mult ?? p.swing) * 100;
    setSkillsR117(true);
  } else v = measure(id, on || !SKILLS_R117[id] ? 'new' : 'old', n);
  ORDER_MEMO.set(k, v);
  return v;
}

if (MODE === 'order') {
  const { tierPairs, learnerOf } = await import('../public/js/shared/skill-order.js');
  const valueOf = (id, on = true) => orderValue(id, on);
  const TIER = { 2: '超級', 3: '伝説' };
  const tierName = (id) => TIER[learnerOf(id)?.tier] || (SKILLS_R117[id]?.g === 'K' ? 'きずな' : '幻');
  const nm = (id) => `${ABILITIES[id].name}（${tierName(id)}）`;
  let bad = 0;
  if (MD) {
    console.log('| 下（段） | 上（段） | 前（下 → 上） | 後（下 → 上） | 順 |');
    console.log('|---|---|---|---|---|');
  }
  for (const [l, h] of tierPairs()) {
    const lo = valueOf(l, false), ho = valueOf(h, false), ln = valueOf(l), hn = valueOf(h);
    const ok = hn > ln;
    if (!ok) bad++;
    if (MD) console.log(`| ${nm(l)} | ${nm(h)} | ${Math.round(lo)} → ${Math.round(ho)}${ho > lo ? '' : ' ✗'} | ${Math.round(ln)} → ${Math.round(hn)} | ${ok ? '○' : '✗'} |`);
    else console.log(`${ok ? '  ' : '✗ '}${l} ${nm(l)} ＜ ${h} ${nm(h)}  前 ${Math.round(lo)} → ${Math.round(ho)}  後 ${Math.round(ln)} → ${Math.round(hn)}  ×${(hn / Math.max(1, ln)).toFixed(2)}`);
  }
  console.log(`逆に なって いる 組: ${bad}`);
}
