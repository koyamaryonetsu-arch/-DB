// 第114回 A2班: 弱点の しるし ＋ 超級職の マスター技 52こ の 型・場面（docs/plan-r114-skills-kanji.md の A2）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle } from '../public/js/shared/battle.js';
import { newCharacter, fullHeal, gainExp, expForLevel } from '../public/js/shared/stats.js';
import { JOBS, JOB_MAX_LEVEL } from '../public/js/shared/data/jobs.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MASTER_R114, MASTER_K, PLAYER_WORDS, SCENE_WORDS, TYPE_WORDS, setMasterR114, masterOrig, masterLine } from '../public/js/shared/data/master-r114.js';
import { typeMult, typeRaw, sceneMult, capScene, markOf, skillMark, skillMult, wkToken, wkSet, wkJoin, addWkHits, mergeWk, wkKnown, MARK_NAMES, WK_MAX } from '../public/js/shared/skill-identity.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { mergeChars } from '../public/js/shared/world/merge.js';

const src = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
// 超級職の 職業Lv10 で 覚える 技
const MASTER = Object.values(JOBS).filter((j) => j.tier === 2).flatMap((j) => (j.learn || []).filter(([lv]) => lv === 10).map(([, id]) => id));
const NOT_DMG = ['hp_tenshi', 'gd_fortress', 'taikobo_sig', 'enjutsushi_sig'];

function char(job, level = 126, id = job) {
  const c = newCharacter({ id, name: id, look: { body: JOBS[job].body ?? 0 }, job });
  gainExp(c, expForLevel(level));
  c.jobs[job] = { lv: JOB_MAX_LEVEL, b: 999 };
  c.job = job;
  fullHeal(c);
  return c;
}
// かかし 1体（守備 450・弱点も 耐性も ない）
function dummyBattle(job, { more = 0, mates = [] } = {}) {
  const b = new Battle({ rng: makeRng(5), allies: [{ char: char(job), controller: 's1' }, ...mates.map((j) => ({ char: char(j, 126, `m_${j}`), auto: true, kind: 'support' }))], enemies: Array(1 + more).fill('rockman'), canFlee: false });
  for (const e of b.enemies) {
    e.hp = e.maxHp = 9e6; e.resist = {}; e.dfn = 450; e.agi = 200; e.race = 'none'; e.flying = false; e.boss = false;
    e.status = {}; e.buffs = {}; e.debuffs = {};
  }
  return b;
}
const idnOf = (id) => {
  const e = ABILITIES[id].effect;
  return (e.type === 'multi' ? e.parts.find((p) => p.idn) : e)?.idn || null;
};

test('マスター技: 超級職の Lv10 の ダメージの 技 52こ ぜんぶ に 型が ある（補助・回復の 4こ は 今の まま）', () => {
  assert.equal(MASTER.length, 56);
  const dmg = MASTER.filter((id) => !NOT_DMG.includes(id));
  assert.equal(dmg.length, 52);
  assert.deepEqual(dmg.filter((id) => !MASTER_R114[id]), []);
  assert.deepEqual(Object.keys(MASTER_R114).filter((id) => !dmg.includes(id)), []);
  for (const id of NOT_DMG) assert.equal(MASTER_R114[id], undefined, id);
  for (const [id, m] of Object.entries(MASTER_R114)) {
    assert.ok(TYPE_WORDS[m.type] || m.typeWord, `${id}: 型 ${m.type}`);
    if (m.ref !== undefined) assert.ok(m.ref > 0, id);
  }
});

test('マスター技: 出発点は 今の 1.2倍（数）。もとに もどせる', () => {
  assert.equal(MASTER_K, 1.2);
  const near = (a, b) => assert.ok(Math.abs(a - b) <= 0.0011 * Math.max(1, b), `${a} ≒ ${b}`);
  for (const id of Object.keys(MASTER_R114)) {
    const o = masterOrig(id);
    const n = ABILITIES[id].effect;
    const parts = (e) => (e.type === 'multi' ? e.parts : [e]);
    const op = parts(o), np = parts(n).filter((p) => !(p.type === 'atbSet' && id === 'mario_sig'));
    assert.equal(op.length, np.length, id);
    op.forEach((p, i) => {
      const q = np[i];
      if (p.type === 'phys') near(q.mult, (p.mult ?? 1) * 1.2);
      if (p.type === 'magic' || p.type === 'deduce') assert.deepEqual(q.base, p.base.map((x) => Math.round(x * 1.2)), id);
      if (p.type === 'heal') assert.deepEqual(q.base, p.base, `${id}: 回復は そのまま`);
    });
  }
  // もどす・また かける
  setMasterR114(false);
  assert.equal(ABILITIES.gh_godfist.effect.mult, 3.5);
  assert.equal(ABILITIES.gh_godfist.idLine, undefined);
  setMasterR114(true);
  assert.equal(ABILITIES.gh_godfist.effect.mult, 4.2);
  // 種族の 場面に した 技は もとの 特効を 外して、場面の 種族に（ボスへは 1.5 まで）
  assert.equal(ABILITIES.nube_sig.effect.vsRace, undefined);
  assert.deepEqual(idnOf('nube_sig').races, ['spirit', 'undead', 'demon']);
  assert.equal(ABILITIES.hyper_rescue_sig.effect.parts[0].vsElement, undefined);
});

test('マスター技: 説明の 1行（何で 強く なるか・とくいな 場面）。遊ぶ 人の ことばは 10しゅるい・記号なし', () => {
  assert.equal(PLAYER_WORDS.length, 10);
  assert.deepEqual(PLAYER_WORDS.map((w) => w.replace('。', '')).sort(), ['仲間の力で強い', '使うほど強い', '会心が出やすい', '先手で強い', '固い敵に強い', '大きな敵・とどめに強い', '弱った敵に強い', '種族に強い', '群れに強い', 'ためて撃つ'].sort());
  for (const id of Object.keys(MASTER_R114)) {
    const a = ABILITIES[id];
    const line = masterLine(id);
    assert.ok(line.length > 0, id);
    assert.equal(a.idLine, line, id);
    assert.ok(a.desc.endsWith(line), `${id}: 説明の さいごに 1行`);
    assert.doesNotMatch(a.desc, / |　/, `${id}: スペースなし`);
    assert.doesNotMatch(line, /[★☆◎○△×]/, `${id}: 記号なし`);
    const m = MASTER_R114[id];
    const w = m.word === null ? null : m.word || m.scene;
    if (w && SCENE_WORDS[w]) assert.ok(PLAYER_WORDS.includes(SCENE_WORDS[w]), id);
    // まぜ書きを しない（おく義・ぼう御 など）
    assert.doesNotMatch(a.desc, /おく義|ぼう御|ひっさつ|めいかい|じごく/, id);
  }
  // 男の子の 美少女戦士の 説明にも 1行
  assert.ok(ABILITIES.sailor_moon_sig.masc.desc.endsWith(masterLine('sailor_moon_sig')));
  // 背水の 技は 3つ まで（マスター技の 中は 2つ）
  assert.ok(Object.values(MASTER_R114).filter((m) => m.type === 'grit').length <= 3);
});

test('型: 物さしの 強さで 1.0・のばすと 上がる・0.8〜1.4 に おさまる', () => {
  const c = { side: 'ally', atk: 600, agi: 240, mag: 200, dfn: 700, healPow: 200, maxHp: 1500, hp: 1500, maxMp: 300, mp: 300, buffs: {}, debuffs: {} };
  const ref = typeRaw(c, 'spd', 'phys');
  const idn = { type: 'spd', ref };
  assert.equal(typeMult(c, idn, 'phys'), 1);
  assert.ok(typeMult({ ...c, agi: 360 }, idn, 'phys') > 1.1, '素早さを のばすと 強い');
  assert.ok(typeMult({ ...c, buffs: { agi: { mult: 1.3, lv: 1 } } }, idn, 'phys') > 1.05, 'ピオリムでも 強い');
  assert.equal(typeMult({ ...c, agi: 5000 }, idn, 'phys'), 1.4, '1.4 まで');
  assert.equal(typeMult({ ...c, agi: 0 }, idn, 'phys'), 0.8, '0.8 まで');
  // 今の HP（多いほど）・のこりの MP（多いほど）
  const ki = { type: 'ki', ref: typeRaw(c, 'ki', 'phys') };
  assert.ok(typeMult({ ...c, hp: 700 }, ki, 'phys') < 1);
  const mp = { type: 'mp', ref: typeRaw(c, 'mp', 'phys') };
  assert.ok(typeMult({ ...c, mp: 100 }, mp, 'phys') < 1);
  // 背水: まんたん 1.0・HP 30% いか 1.4（社ちくの 力と 合わせて 1.8 まで）
  assert.equal(typeMult(c, { type: 'grit' }), 1);
  assert.equal(typeMult({ ...c, hp: 300 }, { type: 'grit' }), 1.4);
  assert.ok(Math.abs(typeMult({ ...c, hp: 300 }, { type: 'grit' }, 'phys', 1.64) * 1.64 - 1.8) < 1e-9);
  // 仲間の 数（4人で 1.0）
  assert.equal(typeMult(c, { type: 'crew' }, 'phys', 1, { allyN: 4 }), 1);
  assert.ok(Math.abs(typeMult(c, { type: 'crew' }, 'phys', 1, { allyN: 5 }) - 1.15) < 1e-9);
  assert.equal(typeMult(c, { type: 'crew' }, 'phys', 1, { allyN: 1 }), 0.8);
  // 敵の 技は 1.0
  assert.equal(typeMult({ ...c, side: 'enemy', agi: 900 }, idn, 'phys'), 1);
});

test('場面: とくいな 時だけ 上がる（ふつうの 時は 1.0。反動は いつも 1.3）・上限', () => {
  const c = { side: 'ally', atk: 600, agi: 300, buffs: {}, debuffs: {} };
  const t = { side: 'enemy', hp: 1000, maxHp: 1000, dfn: 450, agi: 200, status: {}, buffs: {}, debuffs: {}, race: 'beast' };
  const s = { enemies: 1, allyLow: 1 };
  const sc = (scene, tt = t, opts = {}, st = s, extra = {}) => sceneMult(st, c, tt, { scene, ...extra }, opts);
  // ふつうの 時は 1.0（下がらない）
  for (const k of ['weak', 'finish', 'swarm', 'long', 'combo', 'dispel', 'buffs', 'chain', 'protect', 'weather']) assert.equal(sc(k), 1, k);
  assert.equal(sc('weak', { ...t, status: { poison: {} } }), 1.5);
  assert.equal(sc('weak', { ...t, debuffs: { def: { mult: 0.8 } } }), 1.5);
  assert.equal(sc('finish', { ...t, hp: 200 }), 1.5);
  assert.equal(sc('big'), 1.5);
  assert.equal(sc('big', { ...t, hp: 500 }), 1);
  assert.ok(Math.abs(sc('swarm', t, {}, { enemies: 3, allyLow: 1 }) - 1.3) < 1e-9);
  assert.equal(sc('swarm', t, {}, { enemies: 8, allyLow: 1 }), 1.5);
  assert.ok(Math.abs(sc('long', t, { uses: 2 }) - 1.3) < 1e-9);
  assert.equal(sc('long', t, { uses: 9 }), 1.5);
  assert.ok(Math.abs(sc('combo', t, { chain: 1 }) - 1.15) < 1e-9);
  assert.equal(sc('dispel', { ...t, buffs: { atk: { lv: 2 } } }), 1.5);
  assert.equal(sc('chain', t, { chainOn: true }), 1.5);
  assert.equal(sc('protect', t, {}, { enemies: 1, allyLow: 0.1 }), 1.5);
  assert.equal(sc('first', t, { first: true }), 1.5);
  assert.ok(Math.abs(sc('first', t, { first: false }) - 1.5) < 1e-9, '素早さ 1.5倍');
  assert.equal(sc('first', { ...t, agi: 400 }, { first: false }), 1);
  assert.equal(sc('weather', t, { weatherUp: true }), 1.5);
  assert.equal(sc('recoil'), 1.3);
  assert.equal(sc('pierce', { ...t, dfn: 750 }), 1.5);
  assert.equal(sc('pierce', { ...t, dfn: 450 }), 1);
  // 種族: 2.0・ボスへは 1.5
  assert.equal(sc('race', t, {}, s, { races: ['beast'] }), 2);
  assert.equal(sc('race', { ...t, boss: true }, {}, s, { races: ['beast'] }), 1.5);
  assert.equal(sc('race', { ...t, race: 'material', flying: false }, {}, s, { races: ['ground'] }), 2);
  assert.equal(sc('race', { ...t, race: 'material', flying: true }, {}, s, { races: ['ground'] }), 1);
  assert.equal(sc('race', { ...t, resist: { fire: 0.5 } }, {}, s, { races: ['fireFoe'] }), 2);
  // 会心の 時は 1.5 まで・型 × 場面 は 2.0 まで
  assert.equal(sc('race', t, { crit: true }, s, { races: ['beast'] }), 1.5);
  assert.equal(capScene(1.4, 2), 2 / 1.4);
  assert.equal(capScene(1, 1.5), 1.5);
  // 敵の 技は 1.0
  assert.equal(sceneMult(s, { ...c, side: 'enemy' }, t, { scene: 'big' }), 1);
});

test('戦い: 型・場面が ダメージに かかる（弱った 敵・ボスへの 種族・れんけい）', () => {
  const b = dummyBattle('summoner');
  const a = b.allies[0];
  const e = b.enemies[0];
  const eff = ABILITIES.sm_jigo.effect;
  const base = b.calcMagic(a, e, eff, 1, true).dmg;
  e.status = { paralyze: { turns: 2 } };
  const weak = b.calcMagic(a, e, eff, 1, true).dmg;
  assert.ok(Math.abs(weak / base - 1.5) < 0.01, `弱った 敵 ×1.5（${base} → ${weak}）`);
  // 物理: ゴッドハンドの 型（素早さ）。素早さ 2倍で 強く なる
  const g = dummyBattle('god_hand');
  const ga = g.allies[0], ge = g.enemies[0];
  ga.agi = ga.atk * (idnOf('gh_godfist').ref - 0.6) / 0.8; // 物さしの 人と 同じ わりあい（型 1.0）
  const d0 = g.calcPhys(ga, ge, ABILITIES.gh_godfist.effect, 1, 'light', true).dmg;
  ga.agi *= 2;
  const d1 = g.calcPhys(ga, ge, ABILITIES.gh_godfist.effect, 1, 'light', true).dmg;
  assert.ok(d1 > d0 * 1.2, `素早さで 強い（${d0} → ${d1}）`);
  // 種族: 全剣技は 悪魔に 2倍・ボスの 悪魔へは 1.5倍
  const s = dummyBattle('sword_master');
  const sa = s.allies[0], se = s.enemies[0];
  const z = ABILITIES.swm_zenken.effect;
  const n0 = s.calcPhys(sa, se, z, 1, 'phys', true).dmg;
  se.race = 'demon';
  const n1 = s.calcPhys(sa, se, z, 1, 'phys', true).dmg;
  se.boss = true;
  const n2 = s.calcPhys(sa, se, z, 1, 'phys', true).dmg;
  assert.ok(Math.abs(n1 / n0 - 2) < 0.01 && Math.abs(n2 / n0 - 1.5) < 0.01, `${n0} ${n1} ${n2}`);
  // 場面を 見ない（idnOff）・前の 技（setMasterR114(false)）
  s.idnOff = 'scene';
  assert.equal(s.calcPhys(sa, se, z, 1, 'phys', true).dmg, n0);
});

test('戦い: 使うほど 強い・はじめの 番・反動（次の 番が おそい・うでが 痛む。たおれない）', () => {
  const b = dummyBattle('star_diva');
  const a = b.allies[0];
  const e = b.enemies[0];
  const eff = ABILITIES.sd_meteor.effect;
  const d0 = b.calcMagic(a, e, eff, 1, true).dmg;
  const act = (id) => {
    const ev = { t: 'act', id: a.id, lines: [], upd: [], fx: null };
    b.cur = ev;
    a.mp = a.maxMp;
    b.perform(a, { type: 'ability', id, target: e.id }, ev);
    return ev;
  };
  act('sd_meteor');
  act('sd_meteor');
  assert.equal(a.idnUse.sd_meteor, 2);
  const d2 = b.calcMagic(a, e, eff, 1, true).dmg;
  assert.ok(Math.abs(d2 / d0 - 1.3) < 0.01, `2回 使うと ×1.3（${d0} → ${d2}）`);
  // はじめの 番（先手で 強い）
  const h = dummyBattle('highschooler');
  const ha = h.allies[0], he = h.enemies[0];
  ha.agi = ha.atk * (idnOf('hs_mirai').ref - 0.6) / 0.8; // 型 1.0（型 × 場面 の 上限に かからない）
  he.agi = ha.agi * 3;
  he.dfn = 0;
  const f0 = h.calcPhys(ha, he, ABILITIES.hs_mirai.effect, 1, 'light', true).dmg;
  ha.idnActed = true;
  const f1 = h.calcPhys(ha, he, ABILITIES.hs_mirai.effect, 1, 'light', true).dmg;
  assert.ok(Math.abs(f0 / f1 - 1.5) < 0.01, `はじめの 番 ×1.5（${f1} → ${f0}）`);
  // ギア3: 次の 番が おそい
  const r = dummyBattle('rubber');
  const ra = r.allies[0];
  const ev = { t: 'act', id: ra.id, lines: [], upd: [], fx: null };
  r.cur = ev;
  r.perform(ra, { type: 'ability', id: 'go_gear3', target: r.enemies[0].id }, ev);
  assert.ok(ev.atbAfter <= -40, '次の 番が おそい');
  assert.ok(ev.lines.some((l) => l.includes('次の番がおそくなる')));
  // らせん手裏剣: うでが 痛む（HP は 1 より へらない）
  const k = dummyBattle('konoha');
  const ka = k.allies[0];
  ka.hp = 1;
  const ev2 = { t: 'act', id: ka.id, lines: [], upd: [], fx: null };
  k.cur = ev2;
  k.perform(ka, { type: 'ability', id: 'kh_shuriken', target: k.enemies[0].id }, ev2);
  assert.equal(ka.hp, 1);
  assert.ok(ka.alive);
  ka.hp = ka.maxHp;
  const ev3 = { t: 'act', id: ka.id, lines: [], upd: [], fx: null };
  k.cur = ev3;
  ka.mp = ka.maxMp;
  k.perform(ka, { type: 'ability', id: 'kh_shuriken', target: k.enemies[0].id }, ev3);
  assert.equal(ka.hp, ka.maxHp - Math.round(ka.maxHp * 0.1));
});

test('弱点の しるし: 合計の 倍で 超弱点・弱点・耐性・超耐性・無効（それ いがいは 出さない）', () => {
  assert.equal(markOf(2), 'superWeak');
  assert.equal(markOf(1.25), 'weak');
  assert.equal(markOf(1.2), null);
  assert.equal(markOf(1), null);
  assert.equal(markOf(0.8), null);
  assert.equal(markOf(0.75), 'resist');
  assert.equal(markOf(0.35), 'superResist');
  assert.equal(markOf(0), 'immune');
  assert.deepEqual(Object.values(MARK_NAMES), ['超弱点', '弱点', '耐性', '超耐性', '無効']);
  const mera = ABILITIES.mera.effect;
  assert.equal(skillMark(mera, { resist: { fire: 1.5 }, race: 'beast' }), 'weak');
  assert.equal(skillMark(mera, { resist: { fire: 0 }, race: 'beast' }), 'immune');
  assert.equal(skillMark(mera, { resist: { fire: 0.5 }, race: 'beast' }), 'resist');
  assert.equal(skillMark(mera, { resist: {}, race: 'beast' }), null);
  // 種族の 場面も かける（全剣技 × 悪魔 2倍 → 超弱点。ボスは 1.5 → 弱点）
  assert.equal(skillMark(ABILITIES.swm_zenken.effect, { resist: {}, race: 'demon' }), 'superWeak');
  assert.equal(skillMark(ABILITIES.swm_zenken.effect, { resist: {}, race: 'demon', boss: true }), 'weak');
  // 炎の 弱点 × 悪魔 … 合計の 倍
  assert.ok(Math.abs(skillMult(ABILITIES.swm_zenken.effect, { resist: {}, race: 'demon' }) - 2) < 1e-9);
  // ダメージの ない 技は 出さない
  assert.equal(skillMark(ABILITIES.hoimi.effect, { resist: {}, race: 'beast' }), null);
  // 呪文の「固い 敵に 強い」は 耐性を 半分 むし（ドルオーラ: 消滅 0.5 → 0.75 で 耐性）
  assert.equal(skillMark(ABILITIES.dk_doruora.effect, { resist: { void: 0.5 }, race: 'beast' }), 'resist');
  assert.ok(Math.abs(skillMult(ABILITIES.dk_doruora.effect, { resist: { void: 0 }, race: 'beast' }) - 0.5) < 1e-9);
});

test('弱点の しるし: 出す 条件（たおした ＋ その 技を 当てた）・きろくは 小さく・セーブに 足す', () => {
  const tk = wkToken('slime', 'mera');
  assert.match(tk, /^[0-9a-z]{5}$/);
  assert.equal(wkToken('slime', 'mera'), tk);
  assert.notEqual(wkToken('slime', 'gira'), tk);
  const hits = new Set([tk]);
  assert.equal(wkKnown({ slime: 1 }, hits, 'slime', 'mera'), true);
  assert.equal(wkKnown({}, hits, 'slime', 'mera'), false, 'たおして いない');
  assert.equal(wkKnown({}, hits, 'slime', 'mera', true), true, 'この 戦いで たおした');
  assert.equal(wkKnown({ slime: 1 }, hits, 'slime', 'gira'), false, 'その 技は 当てて いない');
  // 1本の 文字列（5文字ずつ）。多すぎる 時は 古い 方から
  const c = {};
  addWkHits(c, [tk, wkToken('dracky', 'mera')]);
  assert.equal(c.wkHit.length, 10);
  addWkHits(c, [tk]);
  assert.equal(c.wkHit.length, 10, '同じ 物は 足さない');
  assert.equal(wkJoin(new Set(Array.from({ length: WK_MAX + 10 }, (_, i) => wkToken(`m${i}`, 'x')))).length, WK_MAX * 5);
  assert.deepEqual([...wkSet('abcdeXY')], ['abcde'], 'はんぱは すてる');
  assert.equal(mergeWk('aaaaa', 'bbbbbaaaaa'), 'aaaaabbbbb');
  // セーブ: 前の セーブは 空から・こわれた 所は すてる
  const old = repairChar({ id: 'x', name: 'x' }, 'x');
  assert.equal(old.wkHit, undefined);
  const bad = repairChar({ id: 'y', name: 'y', wkHit: 'ABCDEabcde' }, 'y');
  assert.equal(bad.wkHit, 'abcde');
  const num = repairChar({ id: 'z', name: 'z', wkHit: 42 }, 'z');
  assert.equal(num.wkHit, undefined);
  // 2つの セーブを 合わせる（両方の しるし）
  const m = mergeChars({ id: 'q', name: 'q' }, { id: 'q', name: 'q', wkHit: 'aaaaa' }, { id: 'q', name: 'q', wkHit: 'bbbbb' });
  assert.equal(new Set(wkSet(m.wkHit)).size, 2);
});

test('弱点の しるし: 戦いで 当てた 時の きろく（しるしが 出る 組だけ・その 人の 技だけ）', () => {
  // かかし（rockman ＝ 魔物の 表では 物質・炎 0.5・爆発 1.5）。しるしは 魔物の 表で 決める
  const b = dummyBattle('hero');
  const a = b.allies[0];
  const e = b.enemies[0];
  const use = (id) => {
    const ev = { t: 'act', id: a.id, lines: [], upd: [], fx: null };
    b.cur = ev;
    a.mp = a.maxMp;
    b.perform(a, { type: 'ability', id, target: e.id }, ev);
    return ev;
  };
  // きずなの剣（光）: 物質の かかしには 倍 1.0 → きろく しない
  let ev = use('hr_kizunaken');
  assert.equal(ev.wk, 'hr_kizunaken');
  assert.ok(!a.wkHit?.size, '倍 1.0 は きろく しない');
  // 全剣技（物質 × 2.0 → 超弱点）は きろく（はじめての 時だけ r.wk）
  const s = dummyBattle('sword_master');
  const sa = s.allies[0];
  const se = s.enemies[0];
  const use2 = () => {
    const e2 = { t: 'act', id: sa.id, lines: [], upd: [], fx: null };
    s.cur = e2;
    sa.mp = sa.maxMp;
    s.perform(sa, { type: 'ability', id: 'swm_zenken', target: se.id }, e2);
    return e2;
  };
  ev = use2();
  const hit = (ev.results || []).find((r) => r.id === se.id && r.dmg > 0);
  assert.ok(hit);
  assert.equal(hit.wk, 1);
  assert.ok(sa.wkHit.has(wkToken('rockman', 'swm_zenken')));
  ev = use2();
  assert.ok(!(ev.results || []).some((r) => r.wk), '2回めからは 知らせない');
  // 敵の 技・ほかの 人の 行動の 中では きろく しない
  assert.equal(s.noteWk(se, sa, { wk: 'swm_zenken', id: se.id }), 0);
  assert.equal(s.noteWk(sa, se, { wk: 'swm_zenken', id: 'other' }), 0);
});

test('画面: ねらう 相手を えらぶ 時に しるし（技の 一覧には 出さない）', () => {
  const b = src('js/client/battle.js');
  assert.match(b, /this\.pickFoe\(t, \(tid\) => this\.send\(\{ type: 'ability', id: it\.value, target: tid \}\), ab\.name, \{ skill: it\.value \}, back\)/);
  const pick = b.slice(b.indexOf('  pickFoe('), b.indexOf('  // 1体を ねらう'));
  assert.match(pick, /this\.weakMark\(e, skill\)/);
  assert.match(pick, /MARK_NAMES\[mk\]/);
  // 第115回: weakMark の 中みは battle-wk.js の wkMarkOf に うつした（node で ためせる ように）
  const wm = b.slice(b.indexOf('  weakMark('), b.indexOf('  pickFoe('));
  assert.match(wm, /wkMarkOf\(this, e, skill\)/);
  assert.match(src('js/client/battle-wk.js'), /wkKnown\(me\.kills, hits, e\.species, skill, killedNow\)/);
  // 技の 一覧（abilityMenu）では 使わない
  const menu = b.slice(b.indexOf('  abilityMenu('), b.indexOf('  lastTab('));
  assert.doesNotMatch(menu, /weakMark/);
  const css = src('css/style.css');
  for (const k of Object.keys(MARK_NAMES)) assert.match(css, new RegExp(`\\.aff-line\\.wk-${k}`));
});
