// 第110回 M班: ボスの しくみを へらした 形（docs/plan-r110-power.md の 4・M班の 実装メモ）
//   中ボス … しくみを 外す（しくみの コマンドを 使わなくても ふつうに 戦える）／幕の ボス … しくみは 1つ だけ・使うと 有利 くらい（罰は 外すか 軽く）
//   前の しくみ（コード）は のこして いる。前の 形の テストは 各 幕の テストで test/r110-old.js の withOld を 使う
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Battle } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import '../tools/sim-ch11.mjs';
import { C11A_BATTLE_B as C11A_BATTLE } from '../public/js/shared/maps/c11a-flags.js';
import { C11B_BATTLE_B as C11B_BATTLE, C11B_B as C11B } from '../public/js/shared/maps/c11b-flags.js';
import { C11C_BATTLE_B as C11C_BATTLE, C11C_B as C11C } from '../public/js/shared/maps/c11c-flags.js';
import { C11D_BATTLE_B as C11D_BATTLE } from '../public/js/shared/maps/c11d-flags.js';
import { C10A_B as C10A } from '../public/js/shared/maps/c10a-flags.js';
import { C10B_B as C10B } from '../public/js/shared/maps/c10b-flags.js';
import { C10C_B as C10C } from '../public/js/shared/maps/c10c-flags.js';
import { C10D_B as C10D } from '../public/js/shared/maps/c10d-flags.js';
import { c11aConf, starsOf, captainOf, c11aDamage } from '../public/js/shared/battle-c11a.js';
import { c11bConf, keeperOf, oboroOf, tenninOf, c11bDamage } from '../public/js/shared/battle-c11b.js';
import { c11cConf, partOf, aceOf, guardsOf, c11cDamage } from '../public/js/shared/battle-c11c.js';
import { c11dConf, duoOf, queenOf, c11dDamage, HOLD, EIGHT, NARASU, YOBIKAKE, MEASURE, SHINE } from '../public/js/shared/battle-c11d.js';
import { TOKEI_NAGE } from '../public/js/shared/data/abilities-c11a.js';
import { TANOMU } from '../public/js/shared/data/abilities-c11c.js';
import { C11A_HEAD, C11A_CAPTAIN } from '../public/js/shared/data/monsters-c11a.js';
import { C11B_KEEPER, C11B_OBORO } from '../public/js/shared/data/monsters-c11b.js';
import { C11C_HEAD, C11C_ACE } from '../public/js/shared/data/monsters-c11c.js';
import { C11D_MIRROR, C11D_QUEEN } from '../public/js/shared/data/monsters-c11d.js';
import { C11A_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c11a.js';
import { C11B_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c11b.js';
import { C11C_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c11c.js';
import { C11D_BOSS_HINTS } from '../public/js/shared/data/boss-hints-c11d.js';
import { CH9_IDS, LV9, ch9Run, ch9Party } from '../tools/sim-ch9.mjs';
import { ORDER_FLAGS, ORDERS_OF } from '../tools/sim-ch10.mjs';
import '../tools/sim-easy.mjs';
import { trioConf, trialConf, mechaOf, hoshimoriOf } from '../public/js/shared/battle-c9a.js';
import { kingConf, kingOf } from '../public/js/shared/battle-c9b.js';
import { riddleConf, sandConf, c9cDamage } from '../public/js/shared/battle-c9c.js';
import { muConf, c9dDamage, muOf, partnerOf } from '../public/js/shared/battle-c9d.js';
import { c10Conf } from '../public/js/shared/battle-c10a.js';
import { c10bConf, c10bPub, owlReal } from '../public/js/shared/battle-c10b.js';
import { c10cConf } from '../public/js/shared/battle-c10c.js';
import { c10dConf } from '../public/js/shared/battle-c10d.js';
import { MIZUOTO } from '../public/js/shared/data/abilities-c10b.js';
import { UTSURU } from '../public/js/shared/data/abilities-c10c.js';

const groupOf = (id) => FIXED_ENCOUNTERS[id].group.flatMap(([sp, n]) => Array(n).fill(sp));
const FLAGS = {
  c9_child: true, c9_act1: true, c9_song1: true, [C10A.noteRe]: true, [C10A.noteFa]: true, [C10B.noteSo]: true, [C10B.noteLa]: true, [C10C.noteSi]: true, [C10D.noteDo]: true,
  [C11B.act1]: true, [C11C.act2]: true,
};
function battle(key, id, lv, { kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const four = ch9Party(key, lv);
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  const lines = [];
  const b = new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(id), hooks: { leaderFlag: (f) => !!FLAGS[f] } });
  void lines;
  return b;
}
const act = (b, a, cmd) => {
  b.queue.push({ id: a.id, cmd, last: true });
  a.queued = true;
  b.executeNext();
  return b.flush().filter((e) => e.t === 'act').pop();
};
const foe = (b, m, id = null) => {
  if (id) m.telegraph = id;
  b.queue.push({ id: m.id, cmd: { type: 'ai' }, last: true });
  m.queued = true;
  b.executeNext();
  return b.flush().filter((e) => e.t === 'act').pop();
};
const drain = (b) => {
  const out = [];
  while (b.queue.length) {
    b.executeNext();
    out.push(...b.flush().filter((e) => e.t === 'act'));
  }
  return out;
};
const big = (b) => { for (const a of b.allies) { a.hp = a.maxHp = 99999; } };
const quiet = (m) => { m.actions = [{ w: 1, id: 'm_nothing' }]; };
const nop = (b, a) => act(b, a, { type: 'defend' });
const allText = (ev) => [...(ev?.lines || []), ...(ev?.postLines || [])].join('\n');
const startText = (b) => (b.startLines || b.log || []).join?.('\n') || '';
const hasCmd = (b, id) => b.allies.some((a) => (a.abilities || []).includes(id));

// ───────────── 第3章 第1幕 ─────────────
test('星座のけもの（中ボス）: しくみを 外した … たおした 星は よみがえらない・のこりの 星も ふつうに 通る（光の 線で まもらない）', () => {
  const cf = c11aConf(C11A_HEAD);
  assert.equal(cf.revive, 0);
  assert.equal(cf.linkK, 1);
  assert.equal(cf.reviveUp, 0);
  const b = battle('beast', C11A_BATTLE.beast, 119);
  big(b);
  const [head, , tail] = starsOf(b);
  for (const e of starsOf(b)) quiet(e);
  tail.hp = 1;
  const ev = act(b, b.allies[0], { type: 'attack', target: tail.id });
  assert.equal(tail.alive, false);
  assert.ok(!allText(ev).includes('つながったまま'), allText(ev));
  for (let i = 0; i < 12; i++) nop(b, b.allies[1 + (i % 3)]);
  assert.equal(tail.alive, false, 'よみがえらない');
  assert.equal(b.c11a.revives, 0);
  // のこりの 星への ダメージは そのまま（光の 線で まもらない）
  assert.equal(c11aDamage(b, b.allies[0], head, 1000, {}, { lines: [], upd: [] }), 1000);
});

test('いかり船長（幕の ボス）: しくみは「時計を投げる」 1つ … 時計は 1つ だけ・味方が かまれても 少し・船長は ふだん かたく ない・かまれると 目を 回す（有利）', () => {
  const cf = c11aConf(C11A_CAPTAIN);
  assert.equal(cf.two, 0);
  assert.equal(cf.hard, 1);
  assert.ok(cf.bite.ally <= 0.25 && cf.bite.dizzyK > 1 && cf.bite.cap > 0, JSON.stringify(cf.bite));
  const b = battle('pirate', C11A_BATTLE.pirate, 120);
  assert.ok(hasCmd(b, TOKEI_NAGE), '時計を投げる');
  const cap = captainOf(b);
  assert.equal(c11aDamage(b, b.allies[0], cap, 1000, {}, { lines: [], upd: [] }), 1000, 'ふだんも そのまま 通る');
  // HP 半分を 切っても 時計は 1つ
  cap.hp = Math.round(cap.maxHp * 0.3);
  quiet(cap);
  foe(b, cap);
  assert.equal(b.c11a.clocks.length, 1);
  // 時計が 0 で 味方が かまれても 少し（最大HPの bite.ally）
  const k = b.c11a.clocks[0];
  const t = b.get(k.holder);
  k.n = 1;
  const hp0 = t.hp;
  nop(b, b.allies.find((a) => a !== t));
  assert.ok(b.c11a.allyBites === 1, 'かまれた');
  assert.ok(hp0 - t.hp <= Math.ceil(t.maxHp * cf.bite.ally) + 1, `${hp0 - t.hp} / ${t.maxHp}`);
});

// ───────────── 第2幕 ─────────────
test('ランプの番人（中ボス）: しくみを 外した … 明るい・暗いで 効きにくく ならない（光の 波と 前ぶれは のこす）', () => {
  const cf = c11bConf(C11B_KEEPER);
  assert.equal(cf.cut, 1);
  assert.equal(cf.cutAuto, 1);
  const b = battle('keeper', C11B_BATTLE.keeper, 121);
  const k = keeperOf(b);
  for (const phase of ['light', 'dark']) {
    b.c11b.phase = phase;
    assert.equal(c11bDamage(b, b.allies[0], k, 1000, { phys: true }, { lines: [], upd: [] }), 1000, `${phase} 物理`);
    assert.equal(c11bDamage(b, b.allies[0], k, 1000, { phys: false }, { lines: [], upd: [] }), 1000, `${phase} 呪文`);
  }
});

test('月のむかえ オボロ（幕の ボス）: しくみは「よびかける」 1つ … わすれが ぜんぶでも 負けない・わすれの 光で 技を わすれない・天人で かたく ならない・天人は もどらない', () => {
  const cf = c11bConf(C11B_OBORO);
  assert.equal(cf.lose, false);
  assert.equal(cf.flash.forget, false);
  assert.equal(cf.hard, 1);
  assert.equal(cf.back, 0);
  assert.ok(cf.forgetK < 1 && cf.forgetK >= 0.6, 'よびかけると 有利（わすれの 間は 少し 通りにくい）');
  const b = battle('oboro', C11B_BATTLE.oboro, 122);
  assert.ok(hasCmd(b, YOBIKAKE), 'よびかける');
  big(b);
  const o = oboroOf(b);
  quiet(o);
  for (const t of tenninOf(b)) quiet(t);
  // わすれの 衣を 3回（max）… 負けない
  for (let i = 0; i < cf.max + 1; i++) foe(b, o, 'm11o_robe');
  assert.equal(b.c11b.forget, cf.max);
  assert.ok(!b.c11b.lost && b.pendingEnd?.outcome !== 'lose', 'スピカは つれて いかれない');
  // よびかけると 思い出が もどる
  act(b, b.allies[0], { type: 'ability', id: YOBIKAKE, choice: 'spica' });
  assert.equal(b.c11b.forget, cf.max - 1);
  // わすれの 光: ダメージ だけ（技を わすれない）
  const ab0 = b.allies.map((a) => a.abilities.length);
  foe(b, o, 'm11o_flash');
  assert.deepEqual(b.allies.map((a) => a.abilities.length), ab0);
  assert.ok(b.allies.every((a) => !a.c11f));
  // 天人: たおしても もどらない・オボロは 天人が いても そのまま 通る（わすれ 0 の 時）
  b.c11b.forget = 0;
  assert.equal(c11bDamage(b, b.allies[0], o, 1000, {}, { lines: [], upd: [], fx: { targets: [o.id] } }), 1000);
  const t0 = tenninOf(b)[0];
  t0.hp = 1;
  act(b, b.allies[0], { type: 'attack', target: t0.id });
  assert.equal(t0.alive, false);
  for (let i = 0; i < 12; i++) foe(b, o);
  assert.equal(t0.alive, false, '天人は もどらない');
});

// ───────────── 第3幕 ─────────────
test('バラバラン3号（中ボス）: しくみを 外した … あたまは 直さない・かたく ない（ロケットパンチの 前ぶれは のこす）', () => {
  const cf = c11cConf(C11C_HEAD);
  assert.equal(cf.fix, 0);
  assert.equal(cf.hard, 1);
  assert.equal(cf.autoHeal, 0);
  const b = battle('mecha', C11C_BATTLE.mecha, 123);
  big(b);
  const head = partOf(b, 'head');
  const leg = partOf(b, 'leg');
  quiet(head);
  assert.equal(c11cDamage(b, b.allies[0], head, 1000, {}, { lines: [], upd: [] }), 1000, 'あたまも そのまま');
  leg.hp = 1;
  act(b, b.allies[0], { type: 'attack', target: leg.id });
  assert.equal(leg.alive, false);
  for (let i = 0; i < 10; i++) foe(b, head);
  assert.equal(leg.alive, false, '直さない');
  assert.equal(b.c11c.fixes, 0);
});

test('近衛の隊長エース（幕の ボス）: しくみは「先に 見える カード ＋ アルゴルにたのむ」 1つ … へいたいで カードが ふえない・もどらない・月で ねむらない', () => {
  const cf = c11cConf(C11C_ACE);
  assert.equal(cf.plus, 0);
  assert.equal(cf.back, 0);
  assert.equal(cf.moon.sleep, false);
  assert.equal(cf.two, 0);
  const b = battle('ace', C11C_BATTLE.ace, 124);
  assert.ok(hasCmd(b, TANOMU), 'アルゴルにたのむ');
  big(b);
  const ace = aceOf(b);
  foe(b, ace, 'm11a_lay');
  assert.equal(b.c11c.cards.length, cf.cards, 'へいたいが いても カードは ふえない');
  // 月の カード: ねむらない
  b.c11c.cards = [{ no: 0, suit: 'moon', up: true, eaten: false, used: false, aim: null }];
  foe(b, ace, 'm11e_moon');
  assert.ok(b.allies.every((a) => !a.status?.sleep), 'ねむらない');
  // へいたいは もどらない
  const g = guardsOf(b)[0];
  g.hp = 1;
  act(b, b.allies[0], { type: 'attack', target: g.id });
  assert.equal(g.alive, false);
  for (let i = 0; i < 12; i++) foe(b, ace);
  assert.equal(g.alive, false);
});

// ───────────── 第4幕 ─────────────
test('鏡と月の使い（中ボス）: しくみを 外した … 色の まく・わすれの 衣が ない・「音を鳴らす」「よびかける」を 出さない・うしろの 方も ふつうに 通る', () => {
  const cf = c11dConf(C11D_MIRROR);
  assert.equal(cf.mech, false);
  assert.equal(cf.backK, 1);
  assert.equal(cf.autoK, 1);
  const b = battle('duo', C11D_BATTLE.duo, 125);
  assert.ok(!hasCmd(b, NARASU) && !hasCmd(b, YOBIKAKE), 'しくみの コマンドを 出さない');
  assert.deepEqual(b.c11d.veil, []);
  big(b);
  const [m, o] = [duoOf(b, 'mirror'), duoOf(b, 'moon')];
  assert.equal(c11dDamage(b, b.allies[0], m, 1000, {}, { lines: [], upd: [] }), 1000, '前（まく なし）');
  assert.equal(c11dDamage(b, b.allies[0], o, 1000, {}, { lines: [], upd: [] }), 1000, 'うしろ');
  // 何回 入れかわっても 衣は かからない
  for (let i = 0; i < 14; i++) foe(b, b.c11d.front === 'mirror' ? m : o);
  assert.equal(b.c11d.forget, 0);
  assert.equal(b.c11d.robes, 0);
  assert.ok(b.c11d.swaps >= 1, '入れかわりは のこす');
});

test('かがやきの女王（さいごの ボス）: しくみは「手をつなぐ」だけ … 光の はかりで ながされない（つないで いない 人に 少し ダメージ）・八つめの 音の 場面は のこる・八つの音は ごほうびの 一撃', () => {
  const cf = c11dConf(C11D_QUEEN);
  assert.equal(cf.measure.sweep, false);
  assert.equal(cf.autoK, 1);
  assert.ok(cf.eight.hit > 0 && cf.eight.lock === 0);
  // 第110回 T班: かがやきの 強さは ボスの ダメージの 倍率（dmgK）と 合わせて 上限の 中に した ので、つなぐ・つながないの くらべ（2.5ばい まで）で 見る
  assert.ok(cf.shine.held < cf.shine.loose && cf.shine.loose <= cf.shine.held * 2.5, 'つなぐと 有利・つながなくても 重すぎない');
  const b = battle('queen', C11D_BATTLE.queen, 126);
  assert.ok(hasCmd(b, HOLD), '手をつなぐ');
  big(b);
  const q = queenOf(b);
  b.c11d.measureLeft = 99;
  b.c11d.shineLeft = 99;
  // 光の はかり: つないで いない 人は ながされない・少し ダメージ
  const t = b.allies[2];
  t.hp = 50000;
  b.c11d.measureReady = true;
  b.c11d.measureAim = t.id;
  const ev = foe(b, q, MEASURE);
  assert.ok(!t.status?.rift, 'ながされない');
  assert.ok(ev.c11dMeasure?.soft && t.hp < 50000, allText(ev));
  // 八つめの 音: HP 半分で 場面 → みんな 回復 → 八つの音
  act(b, b.allies[0], { type: 'attack', target: q.id });
  q.hp = Math.ceil(q.maxHp * 0.5) + 10;
  act(b, b.allies[0], { type: 'attack', target: q.id });
  const evs = drain(b);
  assert.ok(evs.some((e) => e.c11dEight), '場面');
  assert.ok(b.c11d.eightDone && hasCmd(b, EIGHT));
  const hp0 = q.hp;
  const ev2 = act(b, b.allies[1], { type: 'ability', id: EIGHT });
  assert.ok(ev2.c11dEightUse?.ok && ev2.c11dEightUse.hit > 0, JSON.stringify(ev2.c11dEightUse));
  assert.equal(hp0 - q.hp, ev2.c11dEightUse.hit);
  assert.ok(allText(ev2).includes('大きくひびいた'), allText(ev2));
  void SHINE;
});

test('ヒント（第3章）: しくみを へらした 形 … 外した しくみ（よみがえる・明かりで 効く こうげき・直す・ながされる・音を鳴らす など）を 言わない', () => {
  const bad = /よみがえ|そろえて|明るい時は呪文|なおしてしまう|ながす|ながされ|音を鳴らす|つれていかれ/;
  for (const h of [C11A_BOSS_HINTS, C11B_BOSS_HINTS, C11C_BOSS_HINTS, C11D_BOSS_HINTS]) {
    for (const lines of Object.values(h)) for (const t of lines) assert.ok(!bad.test(t), t);
  }
  void startText;
});

// ───────────── 第3部 第1章・第2章 ─────────────
const sp = (species) => ({ species });
// 決まった 戦い（第1章・第2章。sim の 物さしの 4人・その ころの フラグ）
function battle910(key, { kinds = ['player', 'player', 'player', 'player'], seed = 3 } = {}) {
  const four = ch9Party(key, LV9[key]);
  const ord = ORDERS_OF[key]?.[0];
  const fl = ord ? ORDER_FLAGS[ord][key] : [];
  const allies = kinds.map((k, i) => ({ char: structuredClone(four[i % 4]), kind: k, controller: k === 'player' ? `sim${i}` : null, auto: true, tactics: 'balanced' }));
  return new Battle({ rng: makeRng(seed), boss: true, canFlee: false, allies, enemies: groupOf(CH9_IDS[key]), hooks: { leaderFlag: (f) => ['c9_child', 'c9_act1', 'c9_song1', ...fl].includes(f) } });
}

test('第1章: 中ボス（3人組・ナゾカケ）は しくみを 外した・幕の ボス（ためし・大王・ヒックリカエール2号・ムウ）は 1つ だけ ＋ 罰を 軽く', () => {
  // 3人組: すいこみ口を 星の子に 向けない（光が へって 負け に ならない）
  assert.equal(trioConf(sp('c9a_suitoru')).aim, 0);
  const b = battle910('trio');
  big(b);
  const m = mechaOf(b);
  quiet(m);
  for (let i = 0; i < 10; i++) foe(b, m);
  assert.ok(!m.c9t.aim && m.c9t.sucks === 0, 'すいこまない');
  // ためし: みんなの ともしびが 消えても 負けない（夜明けが 止まる だけ）・消えた 人は 0.75ばい
  const tc = trialConf(sp('c9a_hoshimori'));
  assert.equal(tc.lose, false);
  assert.equal(tc.half, 0.75);
  const b2 = battle910('trial');
  big(b2);
  for (const a of b2.allies) a.c9torch = false;
  const h = hoshimoriOf(b2);
  quiet(h);
  foe(b2, h);
  assert.ok(!h.c9h.dark && b2.pendingEnd?.outcome !== 'lose', 'まっくらでも 負けない');
  // 大王: まっ暗に ならない・食べた 時の 強さを 軽く
  const kc = kingConf(sp('c9b_dededon'));
  assert.equal(kc.dark, false);
  assert.ok(kc.meat.up <= 1.2 && kc.meat.max <= 2 && kc.cake <= 0.15, JSON.stringify(kc.meat));
  const b3 = battle910('king');
  const k = kingOf(b3);
  k.hp = Math.round(k.maxHp * 0.3);
  quiet(k);
  foe(b3, k);
  assert.equal(k.c9k.dark, false);
  // ナゾカケ: なぞの 守りが ない・時間切れの 石の雨が ない・まちがえても さかさまに ならない（なぞと 正かいの 休みは のこす）
  const rc = riddleConf(sp('c9c_nazokake'));
  assert.equal(rc.guard, 1);
  assert.equal(rc.timeout.mult, 0);
  assert.equal(rc.wrong, 0);
  assert.equal(c9cDamage(b3, b3.allies[0], { c9z: { riddle: { text: 'x' } }, species: 'c9c_nazokake' }, 1000, {}, { lines: [] }), 1000);
  // ヒックリカエール2号: 大ばくはつは ふつうの 全体攻撃 くらい・まだ早いでも 反げき しない
  const sc = sandConf(sp('c9c_hikkuri'));
  assert.equal(sc.counter.mult, 0);
  // ムウ: たおれた 方を 起こさない・HPの 差で おこらない
  const mc = muConf(null);
  assert.equal(mc.wakeOn, false);
  assert.equal(mc.angry, 1);
});

test('ムウ: 分かれた あと 片方を たおすと、もう 片方が 元気でも 起こされない（2体とも たおすと 勝ち）', () => {
  const b = battle910('mu');
  big(b);
  const mu = muOf(b);
  b.c9mu.split = true;
  const p = partnerOf(b, mu);
  if (p) Object.assign(p, { alive: true, hp: p.maxHp });
  const dmg = c9dDamage(b, b.allies[0], mu, mu.hp + 10, {}, { lines: [], upd: [] });
  assert.equal(dmg, mu.hp + 10, 'そのまま 通る（起こされない）');
  assert.equal(b.c9mu.wakes, 0);
});

test('第2章: 中ボス（タマゴン・モルド・ゲッコー・シロフクロウ・たいさ・門の 番人）は しくみを 外した・幕の ボス（アルゴル・ミラーレ）は 1つ だけ', () => {
  // タマゴン: 味方の あつさ（のぼせる）が ない
  assert.equal(c10Conf('c10r_tamagon').heat.on, false);
  const bt = battle910('tamagon');
  assert.ok(bt.allies.every((a) => a.c10heat === undefined), 'あつさを 数えない');
  // モルド: カビの きり・かべが ない
  const mc = c10Conf('c10g_mold');
  assert.equal(mc.mist.on, false);
  assert.equal(mc.wall, 1);
  const bm = battle910('mold');
  assert.ok(bm.allies.every((a) => a.c10kabi === undefined), 'カビを 数えない');
  // ゲッコー: 水の めもりを 使わない・「水の音を鳴らす」を 出さない
  assert.equal(c10bConf('c10b_gecko').water.on, false);
  const bg = battle910('gecko');
  assert.ok(!hasCmd(bg, MIZUOTO));
  // シロフクロウ: 本物が いつも 光る・からかいの羽が ない・全体攻撃も ふつう
  const oc = c10bConf('c10b_owl');
  assert.ok(oc.seeAll && oc.aoe === 1 && oc.tease.dmg === 0);
  const bo = battle910('owl');
  const real = owlReal(bo);
  assert.equal(c10bPub(real, bo).owlLit, 1, '本物が 光る');
  // たいさ: 「うつる」を 出さない・せまくても 弱く ならない・石を くずさない
  const cc = c10cConf('c10c_muscari');
  assert.equal(cc.move, false);
  assert.ok(cc.tight >= 99 && cc.crack.every >= 999);
  const bc = battle910('colonel');
  assert.ok(!hasCmd(bc, UTSURU));
  // アルゴル: 食べても 強く ならない・とばりで 弱く ならない（星の音と 星のうたは のこす）
  const ac = c10cConf('c10c_algol');
  assert.equal(ac.eat.heal, 0);
  assert.equal(ac.eat.atkUp, 0);
  assert.equal(ac.veil.k, 1);
  // 門の 番人: まくを まとわない・「音を鳴らす」を 出さない
  for (const g of ['c10d_shard', 'c10d_shard_w', 'c10d_shard_m', 'c10d_shard_s']) assert.equal(c10dConf(g).veil, false, g);
  const bd = battle910('gate1');
  assert.ok(!hasCmd(bd, NARASU) && bd.enemies.every((e) => !(e.c10v?.colors || []).length));
  // ミラーレ: 音を鳴らす は のこす（まくが ある 間も 半分 通る ＝ 鳴らすと 有利）・うつし身を 出さない
  const mr = c10dConf('c10d_mirare');
  assert.equal(mr.veilK, 0.5);
  assert.equal(mr.copy.at, 0);
  assert.ok(hasCmd(battle910('mirror'), NARASU));
});

test('強さ（少しの 回数）: しくみを 使わない 人（plain）でも 第1章・第2章の 中ボスに 勝てる（1人＋家族の 仲間3）', { timeout: 1200000 }, () => {
  for (const key of ['trio', 'riddle', 'tamagon', 'mold', 'gecko', 'owl', 'gate1']) {
    const ord = ORDERS_OF[key]?.[0];
    const flags = ord ? ORDER_FLAGS[ord][key] : [];
    const runs = [0, 1, 2].map((i) => ch9Run(key, LV9[key], 'plain', 9090 + i * 7919, { party: 'k1fam', flags }));
    assert.ok(runs.filter((r) => r.outcome === 'win').length >= 2, `${key}: ${runs.map((r) => r.outcome)}`);
  }
});
