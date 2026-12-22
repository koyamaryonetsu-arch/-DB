// 第117回 S班: 技の 見直し 第2だん ― 伝説・幻・きずなの 職業の ダメージの 技の 型・場面・段の 順（docs/plan-r114-skills-kanji.md の「S班の 実装メモ」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { KIZUNA_IDS } from '../public/js/shared/data/kizuna.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MASTER_R114, MASTER_K, PLAYER_WORDS, SCENE_WORDS, TYPE_WORDS, masterOrig, masterLine, setSkillsR117 } from '../public/js/shared/data/master-r114.js';
import { SKILLS_R117, WORK_JOBS } from '../public/js/shared/data/skills-r117.js';
import { typeMult, typeRaw, sceneMult, raceHit, skillMult, skillMark, damageParts, WEAKEL_MULT, DUEL_MULT, CHARGE_MULT } from '../public/js/shared/skill-identity.js';
import { tierPairs, skillKind, learnerOf } from '../public/js/shared/skill-order.js';
import { skillSupersedes } from '../public/js/shared/skill-line.js';
import { jobChar } from '../tools/sim-jobs.mjs';
import { orderValue } from '../tools/sim-r114.mjs';

const KZ = new Set(KIZUNA_IDS);
// 今の しくみの まま（入れない 技）: 消す 技・のこりの MP ぜんぶ・ランダムで 技を えらぶ
const KEEP = ['hk_hakai', 'bry_meidou', 'doramata_sig', 'chaos_gunshi_sig', 'hk_kimagure', 'hyk_yobu', 'kappa_king_sig'];
const COUNTER = new Set(['bakuryu', 'r84bHiryu', 'r86bReiHiryu', 'r86aSig']);
const DMG_TYPES = new Set(['phys', 'magic', 'deduce', 'genki', 'drainHp', 'goldThrow', ...COUNTER]);
const isDmg = (id) => {
  const e = ABILITIES[id]?.effect;
  return !!e && (e.type === 'multi' ? e.parts : [e]).some((p) => DMG_TYPES.has(p.type));
};

test('S班: 伝説・幻・きずなの ダメージの 技は ぜんぶ 型が ある（今の しくみの まま の 7こ のぞく）', () => {
  const learned = new Map();
  for (const j of Object.values(JOBS)) if (j.tier >= 3) for (const [, id] of j.learn || []) if (!learned.has(id)) learned.set(id, j);
  const dmg = [...learned.keys()].filter((id) => isDmg(id) && !KEEP.includes(id));
  assert.deepEqual(dmg.filter((id) => !SKILLS_R117[id]), []);
  assert.deepEqual(Object.keys(SKILLS_R117).filter((id) => !learned.has(id)), []);
  assert.equal(Object.keys(SKILLS_R117).length, 268);
  for (const [id, m] of Object.entries(SKILLS_R117)) {
    const j = learned.get(id);
    assert.equal(m.g, j.tier === 3 ? 'L' : KZ.has(j.id) ? 'K' : 'P', `${id}: 段`);
    assert.ok(TYPE_WORDS[m.type] || m.typeWord, `${id}: 型 ${m.type}`);
    if (m.ref !== undefined) assert.ok(m.ref > 0, id);
    if (m.k !== undefined) assert.ok(m.k >= MASTER_K && m.k <= 2, `${id}: k ${m.k}`);
    if (m.scene === 'race') assert.ok(m.races?.length, `${id}: 種族`);
  }
  // 数: 伝説 155・幻 72・きずな 41（作品の 職業の 技も 数える）
  const cnt = (g) => Object.values(SKILLS_R117).filter((m) => m.g === g).length;
  assert.deepEqual([cnt('L'), cnt('P'), cnt('K')], [156, 72, 40]);
  assert.ok(Object.keys(SKILLS_R117).filter((id) => WORK_JOBS.has(learned.get(id).id)).length > 150);
});

test('S班: 出発点は 今の 1.2倍（段の 順を 合わせた 技は k 倍）。もとに もどせる', () => {
  const near = (a, b) => assert.ok(Math.abs(a - b) <= 0.0011 * Math.max(1, Math.abs(b)) + 0.51, `${a} ≒ ${b}`);
  for (const [id, m] of Object.entries(SKILLS_R117)) {
    const k = m.k ?? MASTER_K;
    const o = masterOrig(id);
    const n = ABILITIES[id].effect;
    assert.ok(o, id);
    const op = o.type === 'multi' ? o.parts : [o];
    const np = n.type === 'multi' ? n.parts : [n];
    assert.equal(op.length, np.length, id);
    op.forEach((p, i) => {
      const q = np[i];
      if (p.type === 'phys' || p.type === 'genki' || p.type === 'drainHp' || p.type === 'goldThrow') near(q.mult, (p.mult ?? 1) * k);
      if ((p.type === 'magic' || p.type === 'deduce' || p.type === 'weatherStrike') && p.base[0] > 1) near(q.base[0], p.base[0] * k);
      if (p.type === 'bakuryu') near(q.ret, (p.ret ?? 1) * k);
    });
    // 説明の さいごに 1行
    assert.ok(ABILITIES[id].desc.endsWith(masterLine(id)), id);
    assert.equal(ABILITIES[id].idLine, masterLine(id));
  }
  setSkillsR117(false);
  for (const id of Object.keys(SKILLS_R117)) {
    assert.equal(ABILITIES[id].effect, masterOrig(id), id);
    assert.equal(ABILITIES[id].idLine, undefined, id);
  }
  setSkillsR117(true);
  assert.ok(ABILITIES.lt_ken.effect.parts === undefined && ABILITIES.lt_ken.effect.idn?.type === 'magsword');
  // マスター技は さわらない
  for (const id of Object.keys(MASTER_R114)) assert.equal(SKILLS_R117[id], undefined, id);
});

test('S班: 説明の 1行は 遊ぶ 人の ことば 10しゅるい まで・背水は ぜんぶで 3つ まで', () => {
  assert.ok(PLAYER_WORDS.length <= 10, PLAYER_WORDS.join('／'));
  for (const id of Object.keys(SKILLS_R117)) {
    const line = masterLine(id);
    assert.ok(line.length > 0, id);
    const m = SKILLS_R117[id];
    const w = m.word === null ? null : m.word || m.scene;
    if (w && SCENE_WORDS[w]) assert.ok(PLAYER_WORDS.includes(SCENE_WORDS[w]), id);
    assert.ok(!/ /.test(line), id);
  }
  const grit = [...Object.values(MASTER_R114), ...Object.values(SKILLS_R117)].filter((m) => m.type === 'grit');
  assert.equal(grit.length, 3);
});

// かかし 1体（守備 450・弱点も 耐性も ない）
function dummy(job, { more = 0, mates = [] } = {}) {
  const b = new Battle({ rng: makeRng(5), allies: [{ char: jobChar(job, 126, 10), controller: 's1' }, ...mates.map((j) => ({ char: jobChar(j, 126, 10, `m_${j}`), auto: true, kind: 'support' }))], enemies: Array(1 + more).fill('rockman'), canFlee: false });
  for (const e of b.enemies) {
    e.hp = e.maxHp = 9e6; e.resist = {}; e.dfn = 450; e.agi = 200; e.race = 'none'; e.flying = false; e.boss = false;
    e.status = {}; e.buffs = {}; e.debuffs = {}; e.actions = [{ w: 1, id: 'm_nothing' }];
  }
  return b;
}
const idnOf = (id) => {
  const e = ABILITIES[id].effect;
  return (e.type === 'multi' ? e.parts.find((p) => p.idn) : e)?.idn || null;
};

test('S班: 新しい 場面（弱点・一騎打ち・前ぶれ・仲間が 少ない・無傷・運・系統・ためる）と 新しい 型（守備力 だけ・魔力の 頭打ち なし）', () => {
  const me = { side: 'ally', atk: 400, agi: 200, mag: 300, dfn: 500, hp: 900, maxHp: 900, buffs: {}, debuffs: {} };
  const t = { side: 'enemy', hp: 100, maxHp: 100, resist: { fire: 1.5 }, buffs: {}, debuffs: {}, status: {} };
  const sc = (scene, s = {}, o = {}, c = me) => sceneMult({ enemies: 1, ...s }, c, t, { scene }, o);
  assert.equal(sc('weakel', {}, { element: 'fire', kind: 'magic' }), WEAKEL_MULT);
  assert.equal(sc('weakel', {}, { element: 'ice', kind: 'magic' }), 1);
  assert.equal(sc('duel', { enemies: 1 }), DUEL_MULT);
  assert.equal(sc('duel', { enemies: 3 }), 1);
  assert.equal(sc('omen', { omen: true }), 1.5);
  assert.equal(sc('omen', { omen: false }), 1);
  assert.equal(sc('alone', { allyN: 1 }), 1.5);
  assert.equal(sc('alone', { allyN: 4 }), 1);
  assert.equal(sc('unhurt'), 1.5);
  assert.equal(sc('unhurt', {}, {}, { ...me, idnHurt: true }), 1);
  assert.equal(sc('luck', {}, { lucky: true }), 1.5);
  assert.equal(sc('luck', {}, { lucky: false }), 1);
  assert.equal(sc('party', { families: 3 }), 1.5);
  assert.equal(sc('party', { families: 2 }), 1.25);
  assert.equal(sc('party', { families: 1 }), 1);
  assert.equal(sc('charge', {}, { charged: true }), CHARGE_MULT);
  assert.equal(sc('charge', {}, { charged: false }), 1);
  // 空を とぶ 敵（火車）
  assert.ok(raceHit({ races: ['sky'] }, { flying: true, race: 'beast' }));
  assert.ok(!raceHit({ races: ['sky'] }, { flying: false, race: 'beast' }));
  // 守備力 だけ（物さしの 人で 1.0・守備力 1.3倍で 1.3倍）・魔力の 頭打ち なし（魔力 1.3倍で 1.3倍）
  assert.equal(typeMult(me, { type: 'shield', ref: 500 / 400 }, 'phys'), 1);
  assert.ok(Math.abs(typeMult({ ...me, dfn: 650 }, { type: 'shield', ref: 500 / 400 }, 'phys') - 1.3) < 1e-9);
  assert.ok(Math.abs(typeMult({ ...me, mag: 390 }, { type: 'magmax', ref: 3 }, 'magic') - 1.3) < 1e-9);
  // 敵が 使っても 1.0
  assert.equal(sceneMult({ enemies: 1 }, { ...me, side: 'enemy' }, t, { scene: 'duel' }), 1);
});

test('S班: 戦いの 中の 場面（ためて 撃つ・無傷・仲間の 系統・前ぶれ）', () => {
  // かめはめ波・極: ためる の あとは ×1.25（ためるの 2倍と 合わせて 2.5倍）
  const b = dummy('ss3');
  const a = b.allies[0], e = b.enemies[0];
  const eff = ABILITIES.s3_kame.effect;
  a.charge = 2;
  b.idnOff = 'scene';
  const base = b.calcPhys(a, e, eff, 1, 'phys', true).dmg;
  b.idnOff = undefined;
  const ch = b.calcPhys(a, e, eff, 1, 'phys', true).dmg;
  assert.ok(Math.abs(ch / base - CHARGE_MULT) < 0.01, `${base} → ${ch}`);
  a.charge = 1;
  assert.equal(b.calcPhys(a, e, eff, 1, 'phys', true).dmg < base, true);
  // パーフェクトクリア: 無傷で ×1.5。ダメージを 受けると なくなる
  const g = dummy('game_god');
  const ga = g.allies[0], ge = g.enemies[0];
  const part = ABILITIES.game_god_sig.effect.parts[0];
  const un = g.calcPhys(ga, ge, part, 1, 'phys', true).dmg;
  g.damage(ge, ga, 10, { lines: [], upd: [], results: [] });
  assert.equal(ga.idnHurt, true);
  const hurt = g.calcPhys(ga, ge, part, 1, 'phys', true).dmg;
  assert.ok(Math.abs(un / hurt - 1.5) < 0.02, `${hurt} → ${un}`);
  // 世界に一つだけの花: 仲間の 系統が ばらばら（魔法の SMAP・力の 勇者・技の スーパースター）で ×1.5
  const s1 = dummy('smap');
  const s3 = dummy('smap', { mates: ['hero', 'superstar'] });
  const sp = ABILITIES.smap_sig.effect.parts[0];
  const one = s1.calcMagic(s1.allies[0], s1.enemies[0], sp, 1, true).dmg;
  const three = s3.calcMagic(s3.allies[0], s3.enemies[0], sp, 1, true).dmg;
  // 型（仲間の 数 1人 → 3人 ×0.8 → 0.85）と 場面（系統 1 → 3 ×1.5）
  assert.ok(three / one > 1.5, `${one} → ${three}`);
  // 最適制御: 敵の 前ぶれ中 ×1.5
  const f = dummy('facility_genius');
  const fp = ABILITIES.fg_saiteki.effect.parts[0];
  const n0 = f.calcMagic(f.allies[0], f.enemies[0], fp, 1, true).dmg;
  f.enemies[0].telegraph = 'x';
  const n1 = f.calcMagic(f.allies[0], f.enemies[0], fp, 1, true).dmg;
  assert.ok(Math.abs(n1 / n0 - 1.5) < 0.02, `${n0} → ${n1}`);
});

test('S班: 弱点の しるし … 種族に 強い（もとの 特効を 場面に）・弱点を つく（×1.3）を 合計に 入れる', () => {
  // 光の剣（ゾンビ・悪魔 ×2.0〈前は 1.5・1.3〉。ボスへは 1.5）
  assert.equal(ABILITIES.ks_hikari.effect.vsRace, undefined);
  assert.equal(skillMult(ABILITIES.ks_hikari.effect, { resist: {}, race: 'demon' }), 2);
  assert.equal(skillMark(ABILITIES.ks_hikari.effect, { resist: {}, race: 'undead' }), 'superWeak');
  assert.equal(skillMult(ABILITIES.ks_hikari.effect, { resist: {}, race: 'undead', boss: true }), 1.5);
  assert.equal(skillMark(ABILITIES.ks_hikari.effect, { resist: {}, race: 'beast' }), null);
  // 火車（空を とぶ 敵）・水竜ジェット（炎の 敵）
  assert.equal(skillMark(ABILITIES.hn_kasha.effect, { resist: {}, race: 'beast', flying: true }), 'superWeak');
  assert.equal(skillMark(ABILITIES.hg_jet.effect, { resist: { fire: 0.5 }, race: 'spirit' }), 'superWeak');
  assert.equal(skillMult(ABILITIES.hg_jet.effect, { resist: { fire: 0.5 }, race: 'spirit', boss: true }), 1.5);
  // 天才のひらめき（光が 弱点 1.5 × 1.3 ＝ 1.95）
  assert.ok(Math.abs(skillMult(ABILITIES.fg_hirameki.effect, { resist: { light: 1.5 }, race: 'demon' }) - 1.95) < 1e-9);
  assert.equal(skillMark(ABILITIES.fg_hirameki.effect, { resist: { light: 1.5 }, race: 'demon' }), 'weak');
  assert.equal(skillMult(ABILITIES.fg_hirameki.effect, { resist: {}, race: 'demon' }), 1);
  // 元気玉（悪魔 ×2.0）
  assert.equal(skillMult(ABILITIES.s3_genki.effect, { resist: {}, race: 'demon' }), 2);
  assert.ok(damageParts(ABILITIES.s3_genki.effect).length === 1);
});

test('S班: 型と 場面は 戦いで 効く（物さしの 人で 場面 あり ÷ なし）', () => {
  const ratio = (id, setup, opt = {}) => {
    const b = dummy(learnerOf(id).job, opt);
    const a = b.allies[0], e = b.enemies[0];
    const eff = ABILITIES[id].effect;
    const p = eff.type === 'multi' ? eff.parts.find((x) => x.idn) : eff;
    const est = () => (p.type === 'phys' ? b.calcPhys(a, e, p, 1, p.element || 'phys', true).dmg : b.calcMagic(a, e, p, 1, true).dmg);
    setup(b, a, e);
    b.idnOff = 'scene';
    const y0 = est();
    b.idnOff = undefined;
    // 型 × 場面 は 2倍 まで（場面の 方を けずる）。r … 場面 あり ÷ なし・tm … 型の 倍
    return { r: est() / y0, tm: typeMult(a, p.idn, p.type === 'phys' ? 'phys' : 'magic', 1, b.idnState(a)) };
  };
  const capped = (tm, s) => (tm * s <= 2 ? s : Math.max(1, 2 / tm));
  const near = ({ r, tm }, s, msg) => assert.ok(Math.abs(r - capped(tm, s)) < 0.03, `${msg}: ${r}（型 ${tm}）`);
  near(ratio('lt_ken', (b, a, e) => { e.race = 'demon'; }), 2, 'ロトの剣技 悪魔');
  near(ratio('s3_ryuuken', () => {}), 1.5, '竜拳 大きな 敵（HP まんたん）');
  near(ratio('mo_hametsu', () => {}, { more: 3 }), 1.45, 'カラミティウォール 4体');
  near(ratio('ryumajin_sig', () => {}), DUEL_MULT, '竜魔の大波動 1体');
  near(ratio('hokage_sig', () => {}), 1.5, '多重影分身の術 1人');
  near(ratio('hn_kasha', (b, a, e) => { e.flying = true; }), 2, '火車 とぶ 敵');
  near(ratio('gm_medroa', () => {}), 1.5, 'ダブルメドローア 大きな 敵');
  near(ratio('kon_dragslave', (b, a, e) => { e.race = 'dragon'; }), 2, 'ドラグ・スレイブ・大風 ドラゴン');
  // 型: 守りの神（守備力 だけ）は 守備力 1.3倍で 1.3倍の 力の もと
  const b = dummy('guard_god');
  const a = b.allies[0];
  const idn = idnOf('gg_seinaru');
  const t0 = typeRaw(a, 'shield', 'phys');
  assert.ok(Math.abs(typeMult(a, idn, 'phys') - Math.min(1.4, Math.max(0.8, t0 / idn.ref))) < 1e-9);
  a.dfn *= 1.3;
  assert.ok(Math.abs(typeRaw(a, 'shield', 'phys') / t0 - 1.3) < 0.01);
});

test('S班: 反動（本気の超能力 … 次の 番が おそい）', () => {
  assert.equal(idnOf('saiki_sig').recoil, 'slow');
  assert.equal(idnOf('saiki_sig').scene, 'recoil');
});

test('S班: 系れつ（お気に入りの 上位の 技）は 型の しるしで かわらない', () => {
  // 打神べん・天（封神の大軍師）→ 打神べん・国（国を動かす名宰相）
  assert.equal(skillSupersedes('msj_ten', 'hg_ten'), true);
  assert.equal(skillSupersedes('hg_ten', 'msj_ten'), false);
});

// 段の 順: 物さしの 人（その 職業・Lv126・職業Lv10）が かかし 1体に 1回 使った ダメージ（場面 なし・8回の 平均）
//   返す 技は 返す 倍（ret・mult）。tools/sim-r114.mjs order と 同じ（ここは 店の 装備で なく jobChar の 装備）
test('S班: 段の 順（超級職の マスター技 ＜ 伝説 ＜ 幻・きずな）が 逆に ならない', () => {
  const val = (id) => orderValue(id, true, 200); // 第135回: 12回だと 会心・はずれの かたよりで 逆に 見える ことが あった（ギア3・解放の戦士。600回だと 599 と 768）
  const pairs = tierPairs();
  assert.ok(pairs.length >= 100, `組 ${pairs.length}`);
  const bad = [];
  for (const [l, h] of pairs) {
    assert.equal(skillKind(l).split('/')[0], skillKind(h).split('/')[0], `${l} ${h}`);
    if (!(val(h) > val(l))) bad.push(`${ABILITIES[l].name} ${Math.round(val(l))} ≧ ${ABILITIES[h].name} ${Math.round(val(h))}`);
  }
  assert.deepEqual(bad, []);
  // 第1だんで 逆に なった 3つ
  for (const [l, h] of [['am_medroa', 'gm_medroa'], ['lina_sig', 'kon_dragslave'], ['ranma_sig', 'tenkaichi_king_sig']]) assert.ok(pairs.some(([x, y]) => x === l && y === h), `${l} ${h}`);
});
