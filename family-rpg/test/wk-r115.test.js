// 第115回: 弱点の しるしの 広げ（docs/plan-r114-skills-kanji.md の「第115回 しるしの 広げ 実装メモ」）
//   ① 技・戦うに カーソルを 合わせた 時、敵の 絵の 下に しるし（client/battle-wk.js）
//   ② 戦う（ふつうの 攻撃）の しるし（武器の 属性・種族に 強い 倍。shared/skill-identity.js の attackMark・ATK_KEY）
//   ③ 戦うの きろく（char.wkHit に 足す。当てた 種類 みんな）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { Battle, pub } from '../public/js/shared/battle.js';
import { atkWkOf } from '../public/js/shared/battle-gearfx.js';
import { newCharacter, fullHeal, gainExp, expForLevel, computeStats } from '../public/js/shared/stats.js';
import { JOBS } from '../public/js/shared/data/jobs.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ATK_KEY, attackMult, attackMark, wkToken, wkSet, MARK_NAMES } from '../public/js/shared/skill-identity.js';
import { wkMarkOf, wkPreviewKey, wkPreviewMarks, drawWkTag, wkTagTop, WK_TAG_H } from '../public/js/client/battle-wk.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { Bot, tickN } from './helpers.js';

const src = (p) => readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const FIRE = { kind: 'el_fire', el: 'fire', v: 3, mult: 1.06 };
const SLAY_DEMON = { kind: 'slay_demon', race: 'demon', v: 10, mult: 1.4 };

function char(job, level = 60, id = job) {
  const c = newCharacter({ id, name: id, look: { body: JOBS[job].body ?? 0 }, job });
  gainExp(c, expForLevel(level));
  fullHeal(c);
  return c;
}
function battle(enemies, job = 'warrior') {
  return new Battle({ rng: makeRng(7), allies: [{ char: char(job), controller: 's1' }], enemies, canFlee: false });
}
function act(b, a, cmd) {
  const ev = { t: 'act', id: a.id, lines: [], upd: [], fx: null };
  b.cur = ev;
  b.perform(a, cmd, ev);
  return ev;
}
// 当たるまで 戦う（よけられる ことが ある ので）
function attackUntilHit(b, a, e, cmd = {}) {
  for (let i = 0; i < 30; i++) {
    e.hp = e.maxHp;
    e.alive = true;
    const ev = act(b, a, { type: 'attack', target: e.id, ...cmd });
    if ((ev.results || []).some((r) => r.id === e.id && r.dmg > 0)) return ev;
  }
  throw new Error('当たらない');
}

test('戦うの しるし: 武器の 属性 × 種族に 強い 倍（相手で 変わらない 倍は 入れない）', () => {
  const rock = { resist: MONSTERS.rockman.resist, race: MONSTERS.rockman.race };
  assert.equal(attackMult(undefined, rock), 1, '属性も キラーも ない');
  assert.equal(attackMark(undefined, rock), null);
  assert.equal(attackMark({ el: 'blast' }, rock), 'weak', '爆発 1.5');
  assert.equal(attackMark({ el: 'fire' }, rock), 'resist', '炎 0.5');
  assert.equal(attackMark({ el: 'fire' }, { resist: { fire: 0 }, race: 'slime' }), 'immune');
  assert.equal(attackMark({ el: 'fire' }, { resist: { fire: 0.3 }, race: 'slime' }), 'superResist');
  // キラーは その 種族だけ（属性と かけ算）
  const gob = { resist: MONSTERS.goblin.resist, race: MONSTERS.goblin.race };
  assert.equal(gob.race, 'demon');
  assert.equal(attackMark({ slay: { demon: 1.4 } }, gob), 'weak');
  assert.equal(attackMark({ slay: { dragon: 1.4 } }, gob), null);
  assert.equal(attackMark({ el: 'light', slay: { demon: 1.5 } }, gob), 'superWeak', '光 1.4 × 1.5 ＝ 2.1');
  assert.equal(attackMult(undefined, null), null);
});

test('戦うの しるし: 味方の 武器の 属性と キラー（atkWkOf）が 画面に 届く（pub の atkWk）', () => {
  const b = battle(['rockman']);
  const a = b.allies[0];
  assert.equal(atkWkOf(a), undefined, '普通の 武器');
  assert.equal(pub(a).atkWk, undefined);
  a.gearFx = [FIRE, { kind: 'el_blast', el: 'blast', v: 5, mult: 1.1 }, SLAY_DEMON];
  // 属性は いちばん 強い 物（attackMods と 同じ）
  assert.deepEqual(atkWkOf(a), { el: 'blast', slay: { demon: 1.4 } });
  assert.deepEqual(pub(a).atkWk, { el: 'blast', slay: { demon: 1.4 } });
  // 玉（属性の 武器が ない 時だけ）
  a.gearFx = null;
  a.gearOrb = { el: 'ice', v: 3, mult: 1.06 };
  assert.deepEqual(atkWkOf(a), { el: 'ice' });
  // 敵には ない
  assert.equal(pub(b.enemies[0]).atkWk, undefined);
});

test('戦うの きろく: 当てた 種類 みんな（倍が 普通でも。武器を かえると しるしが 変わる ため）・初めての 時だけ 知らせる', () => {
  const b = battle(['rockman']);
  const a = b.allies[0];
  const e = b.enemies[0];
  let ev = attackUntilHit(b, a, e);
  assert.equal(ev.wk, ATK_KEY);
  const hit = ev.results.find((r) => r.id === e.id && r.dmg > 0);
  assert.equal(hit.wk, 1, '初めて 当てた');
  assert.ok(a.wkHit.has(wkToken('rockman', ATK_KEY)), '普通の 武器（倍 1.0）でも きろく');
  ev = attackUntilHit(b, a, e);
  assert.ok(!ev.results.some((r) => r.wk), '2回めからは 知らせない');
  assert.equal(a.wkHit.size, 1);
});

test('戦うの きろく: 混乱・敵の 攻撃・よけられた 時は つけない', () => {
  const b = battle(['rockman']);
  const a = b.allies[0];
  const e = b.enemies[0];
  // 混乱（ねらいは でたらめ）
  const ev = act(b, a, { type: 'attack', target: e.id, confused: true });
  assert.equal(ev.wk, undefined);
  assert.ok(!a.wkHit?.size);
  // 敵の 攻撃
  const ee = act(b, e, { type: 'attack', target: a.id });
  assert.equal(ee.wk, undefined);
  assert.equal(b.noteWk(e, a, { wk: ATK_KEY, id: e.id }), 0);
  // よけられた（physHit の miss には wk が ない）
  const miss = { t: 'act', id: a.id, lines: [], upd: [], fx: null, wk: ATK_KEY };
  b.cur = miss;
  const save = b.rng.chance;
  b.rng.chance = () => false;
  b.physHit(a, e, {}, miss, 'phys');
  b.rng.chance = save;
  assert.ok(miss.results.every((r) => !r.wk));
  assert.ok(!a.wkHit?.size);
});

test('戦うの きろく: ムチ（グループ）でも 当てた 種類 みんな', () => {
  const b = battle(['rockman', 'rockman', 'goblin']);
  const a = b.allies[0];
  a.gearReach = 'enemies';
  for (const e of b.enemies) e.maxHp = e.hp = 99999;
  for (let i = 0; i < 30 && (a.wkHit?.size || 0) < 2; i++) act(b, a, { type: 'attack', target: b.enemies[0].id });
  assert.deepEqual(new Set(a.wkHit), new Set([wkToken('rockman', ATK_KEY), wkToken('goblin', ATK_KEY)]));
});

test('戦うの きろく: 戦いの あと キャラに 残る（勝った 時は 倒した きろくも）', { timeout: 60000 }, async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(41), rateLimit: false });
  const bot = new Bot(world, 'アル');
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(40) - c.exp);
  c.hp = computeStats(c).maxHp;
  world.sendSelf(bot.s);
  bot.s.map = 'overworld';
  bot.s.x = PLACES.village.x + 40;
  bot.s.y = PLACES.village.y + 12;
  const sym = { id: 'w' + Math.random(), sp: 'goblin', group: ['goblin'], zone: 'outskirts', table: 'outskirts', busy: false };
  const ctx = startFieldBattle(world, bot.s, sym);
  bot.queue = []; // オートに しない（戦うを 自分で えらぶ）
  const b = ctx.battle;
  const me = b.allies.find((x) => x.kind === 'player');
  for (const e of b.enemies) e.atk = 1;
  for (let i = 0; i < 4000 && !ctx.done && world.battles?.has?.(ctx.id) !== false; i++) {
    if (me.ready && !me.queued) {
      const t = b.enemies.find((e) => e.alive);
      if (t) bot.send({ t: 'battle', actor: me.id, cmd: { type: 'attack', target: t.id } });
    }
    await tickN(world, 1, 100);
    if (b.enemies.every((e) => !e.alive)) {
      await tickN(world, 80, 100);
      break;
    }
  }
  assert.ok((c.kills?.goblin || 0) > 0, 'たおした');
  assert.ok(wkSet(c.wkHit).has(wkToken('goblin', ATK_KEY)), '戦うの きろくが キャラに');
});

// ───────── 画面（client/battle-wk.js） ─────────
// 戦いの 画面の かわり（weakMark・enemies・myActor・game.me・wkLocal）
function fakeScene({ kills = {}, wkHit = '', atkWk, enemies, local = [] }) {
  const s = {
    myActor: { id: 'a1', charId: 'me', atkWk },
    game: { me: { id: 'me', kills, wkHit } },
    wkLocal: new Map([['a1', new Set(local)]]),
    enemies: () => enemies,
  };
  s.weakMark = (e, k) => wkMarkOf(s, e, k);
  return s;
}

test('画面: しるしを 出す 技（敵に 当たる 技・戦う）', () => {
  assert.equal(wkPreviewKey('attack'), ATK_KEY);
  assert.equal(wkPreviewKey('mera'), 'mera', '1体');
  assert.equal(wkPreviewKey('gira'), 'gira', 'グループ');
  assert.equal(wkPreviewKey('io'), 'io', '敵全体');
  assert.equal(wkPreviewKey('hoimi'), null, '仲間に かける 技');
  assert.equal(wkPreviewKey('spell'), null, '一番 上の コマンドの ほかの 物');
  assert.equal(wkPreviewKey(undefined), null);
});

test('画面: 出す 条件（倒した ＋ 当てた）は 相手を 選ぶ 時と 同じ。敵 ごと・戦うも', () => {
  const rock = { id: 'e1', species: 'rockman', alive: true };
  const gob = { id: 'e2', species: 'goblin', alive: true };
  const mera = wkToken('rockman', 'mera');
  const io = wkToken('rockman', 'io');
  // メラ（炎）: 物質の かかしは 耐性。ゴブリンは 当てて いない
  let s = fakeScene({ kills: { rockman: 1, goblin: 1 }, wkHit: mera + io, enemies: [rock, gob] });
  assert.deepEqual([...wkPreviewMarks(s, 'mera')], [['e1', 'resist']]);
  assert.deepEqual([...wkPreviewMarks(s, 'io')], [['e1', 'weak']], '敵全体の イオ（爆発）');
  assert.equal(wkPreviewMarks(s, 'gira').size, 0, '当てて いない 技');
  // たおして いない
  s = fakeScene({ kills: {}, wkHit: mera, enemies: [rock] });
  assert.equal(wkPreviewMarks(s, 'mera').size, 0);
  // この 戦いで たおした（同じ 種類の ほかの 1体）・この 戦いで 当てた（wkLocal）
  s = fakeScene({ kills: {}, local: [mera], enemies: [rock, { id: 'e3', species: 'rockman', alive: false }] });
  assert.deepEqual([...wkPreviewMarks(s, 'mera')], [['e1', 'resist']]);
  // たおれた・もぐった 敵には 出さない
  s = fakeScene({ kills: { rockman: 1 }, wkHit: mera, enemies: [{ ...rock, burrow: 1 }, { id: 'e4', species: 'rockman', alive: false }] });
  assert.equal(wkPreviewMarks(s, 'mera').size, 0);
  // 戦う: 武器の 属性で きまる（当てた きろくは 武器に よらない）
  const atk = wkToken('rockman', ATK_KEY) + wkToken('goblin', ATK_KEY);
  s = fakeScene({ kills: { rockman: 1, goblin: 1 }, wkHit: atk, enemies: [rock, gob] });
  assert.equal(wkPreviewMarks(s, ATK_KEY).size, 0, '普通の 武器は 何も 出ない');
  s = fakeScene({ kills: { rockman: 1, goblin: 1 }, wkHit: atk, atkWk: { el: 'blast', slay: { demon: 1.4 } }, enemies: [rock, gob] });
  assert.deepEqual([...wkPreviewMarks(s, ATK_KEY)], [['e1', 'weak'], ['e2', 'weak']]);
  s = fakeScene({ kills: { rockman: 1 }, wkHit: atk, atkWk: { el: 'fire' }, enemies: [rock, gob] });
  assert.deepEqual([...wkPreviewMarks(s, ATK_KEY)], [['e1', 'resist']], 'ゴブリンは たおして いない');
});

test('画面: しるしの 札を 敵の 絵の すぐ 下に（札は その 下に 1行）', () => {
  const calls = [];
  const ctx = new Proxy({}, {
    get: (t, k) => (k in t ? t[k] : k === 'measureText' ? (s) => ({ width: s.length * 8 }) : (...a) => calls.push([k, ...a])),
    set: (t, k, v) => { t[k] = v; return true; },
  });
  const m = { x: 100, y: 60, w: 40, h: 64 };
  drawWkTag(ctx, m, 'superWeak', 143);
  const txt = calls.find((c) => c[0] === 'fillText');
  assert.equal(txt[1], MARK_NAMES.superWeak);
  const box = calls.find((c) => c[0] === 'fillRect');
  assert.equal(box[2], Math.round(m.y + m.h + 1.5), '絵の すぐ 下');
  assert.equal(box[4], WK_TAG_H);
  assert.ok(box[1] + box[3] / 2 === Math.round(m.x + m.w / 2 - box[3] / 2) + box[3] / 2, '真ん中');
  // スマホの たてで え の 下の はしに 出る 札（星の子の光 など）と かさなる 時は その 上（絵の まん中より 下）
  const blk = [{ x0: 0, x1: 130, y0: 128, y1: 140 }];
  assert.equal(wkTagTop(m, 20, 143, blk).py, 128 - WK_TAG_H - 1);
  assert.equal(wkTagTop({ ...m, x: 200 }, 20, 143, blk).py, Math.round(m.y + m.h + 1.5), 'よこに はなれて いれば そのまま');
  assert.equal(wkTagTop(m, 20, 143, [{ x0: 0, x1: 256, y0: 70, y1: 140 }]).py, Math.round(m.y + m.h / 2), '上へ 行きすぎない');
  const b = src('js/client/battle.js');
  // 敵の 絵の 下（draw の 中）・札は 下に ずらして 1行
  const draw = b.slice(b.indexOf('  draw() {'), b.indexOf('  // ───────────── おわり'));
  assert.match(draw, /const wkMarks = this\.wkPrevMarks\(\);/);
  assert.match(draw, /drawWkTag\(x, m, wk, BH - 1, this\.wkPrev\?\.blocks\)/);
  // 第134回 B1: 下の はしは 下の 帯（星の子の光）の 上まで（hudMarkBottom。ふだんは BH - 1）
  assert.match(draw, /drawEnemyMarks\(x, m, c, this\.hudMarkBottom\(\), wk \? \{ below: WK_TAG_H \+ 1\.5, rows: 1 \} : undefined\)/);
  assert.match(src('js/client/battle-buffs.js'), /export function drawEnemyMarks\(x, m, c, bottom, \{ below = 0, rows: maxRows = 2 \} = \{\}\)/);
});

test('画面: カーソルを 合わせた 時だけ（技の 一覧・一番 上の 戦う）。相手を 選ぶ 時は 名前の 下', () => {
  const b = src('js/client/battle.js');
  // 技の 一覧: カーソルの 技（見出しは 消す）。はじめの カーソルも
  const menu = b.slice(b.indexOf('  abilityMenu('), b.indexOf('  lastTab('));
  assert.match(menu, /this\.setWkPrev\(it && !it\.header \? it\.value : null\)/);
  assert.match(menu, /if \(start < 0\) this\.setWkPrev\(this\.menu\?\.current\?\.value\)/);
  // 技の 一覧の 文字には 出さない
  assert.doesNotMatch(menu, /weakMark|MARK_NAMES|wk-/);
  // いちばん 上の コマンド: カーソルの 物（戦う）・はじめの カーソル
  const cmd = b.slice(b.indexOf('  openCommand() {'), b.indexOf('  // keep: { off }'));
  assert.match(cmd, /\(it\) => this\.setWkPrev\(it\?\.value\)\);/);
  assert.match(cmd, /this\.setWkPrev\(this\.menu\?\.current\?\.value\);/);
  // 戦うで ねらう 時は 名前の 下（pickFoe の { skill }）
  assert.match(cmd, /this\.pickFoe\(reach, \(t\) => this\.send\(\{ type: 'attack', target: t \}\), reach === 'group' \? 'どのグループをねらう？' : 'だれをねらう？', \{ skill: ATK_KEY \}\)/);
  // メニューが かわる・えらぶ（closeMenus）と 消える。相手を えらぶ 間は 絵の 下には 出さない
  const close = b.slice(b.indexOf('  closeMenus() {'), b.indexOf('  openCommand() {'));
  assert.match(close, /this\.wkPrev = null;/);
  assert.match(close, /p\.menu !== this\.menu \|\| this\.targeting/);
});
