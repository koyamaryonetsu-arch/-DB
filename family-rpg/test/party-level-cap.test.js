// 家族と 一緒の 冒険: リーダーより レベルが 高い 人は、リーダーの レベルの 1.2倍（切り捨て）までの 強さで 冒険する（shared/level-cap.js・world/level-cap.js）
//   いちばん 大事: レベル・経験値・セーブは どこで 切れても かわらない
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { partyOf, addMonsterCompanion, recruitNpc } from '../public/js/shared/world/party.js';
import { computeStats, expForLevel, fullHeal, gainExp } from '../public/js/shared/stats.js';
import { CAP, capFor, capOf, fightLevel, lvText, uncapped, withCap } from '../public/js/shared/level-cap.js';
import { realData, withoutCap } from '../public/js/shared/world/level-cap.js';
import { allyFromCharacter } from '../public/js/shared/battle.js';
import { jqPartyLv } from '../public/js/shared/data/jq-monsters.js';
import { exportCode, parseCode } from '../public/js/shared/world/transfer.js';
import { monDress } from '../public/js/shared/monarena-gear.js';
import { weakMate15c } from '../public/js/shared/data/story-c15c.js';
import { Bot } from './helpers.js';

const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
const setLv = (c, lv) => { c.level = lv; c.exp = expForLevel(lv); fullHeal(c); };
const toasts = (b, re) => b.msgs.filter((m) => m.t === 'toast' && re.test(m.text));

async function family(lvs = [15, 155, 12]) {
  const saves = [];
  const storage = { load: () => null, save: (d) => saves.push(JSON.stringify(d)), backup() {}, backupOnce() {} };
  const world = new GameWorld({ offline: false, storage, rng: makeRng(7), checkPassword: () => true, rateLimit: false });
  const names = ['ユイ', 'パパ', 'ママ'], jobs = ['warrior', 'mage', 'priest'], bots = [];
  for (let i = 0; i < lvs.length; i++) {
    const b = new Bot(world, names[i]);
    await b.login('x');
    await b.createAndPlay(jobs[i]);
    await b.settle();
    setLv(b.s.char, lvs[i]);
    b.msgs.length = 0;
    bots.push(b);
  }
  return { world, bots, saves };
}
const join = (lead, b) => { lead.send({ t: 'party', action: 'invite', sid: b.s.id }); b.send({ t: 'party', action: 'accept' }); };
const pools = (c) => { const st = computeStats(c); return [c.hp, st.maxHp, c.mp, st.maxMp]; };
const savedChar = (world, saves, id) => { world.dirty = true; world.saveNow({ urgent: true }); return JSON.parse(saves.at(-1)).characters[id]; };
function startFight(world, bot) {
  const ms = world.mapStates.get('overworld') || (world.tick(1), world.mapStates.get('overworld'));
  const sym = { id: 'sym' + Math.random(), sp: 'pururin', group: ['pururin'], table: 'outskirts', zone: 'outskirts', x: FIELD.x, y: FIELD.y, busy: false, stun: 0, state: 'wander' };
  ms.symbols.set(sym.id, sym);
  bot.s.x = FIELD.x; bot.s.y = FIELD.y; bot.s.map = 'overworld';
  bot.send({ t: 'touch', id: sym.id });
}
const runFight = async (world, bots) => { for (let i = 0; i < 600 && bots.some((b) => b.s.busy === 'battle'); i++) { world.tick(50); for (const b of bots) b.flushQueue?.(); await new Promise((r) => setImmediate(r)); } };

test('上限の 計算: リーダーの 1.2倍（切り捨て）・上限 いかの 人は そのまま・レベルの 数は かわらない', () => {
  assert.deepEqual([1, 4, 5, 10, 15, 50, 51, 150].map((n) => capFor(n)), [1, 4, 6, 12, 18, 60, 61, 180]);
  for (let n = 1; n <= 200; n++) assert.equal(capFor(n), (n * 12 - ((n * 12) % 10)) / 10, `Lv${n}`);
  assert.equal(fightLevel(withCap({ level: 55 }, capFor(50))), 55, 'リーダーと 上限の 間の 人は そのまま');
  assert.equal(fightLevel(withCap({ level: 60 }, capFor(50))), 60);
  assert.equal(fightLevel(withCap({ level: 61 }, capFor(50))), 60);
  const c = { level: 155 };
  assert.equal(fightLevel(withCap(c, 45)), 45);
  assert.equal(c.level, 155);
  assert.equal(lvText(c), 'Lv45（155）');
  assert.equal(JSON.stringify(c), '{"level":155}', 'しるしは JSON に 出ない');
  assert.equal(capOf({ ...c }), 45, '写しには ついて 来る');
  assert.equal(fightLevel(uncapped(c)), 155);
  assert.equal(lvText(withCap({ level: 12 }, 15)), 'Lv12');
  assert.equal(lvText({ level: 155, lvCap: 45 }), 'Lv45（155）');
  assert.equal(capOf(withCap(c, 0)), 0);
});

test('入ると 下がり、ぬけると 元どおり（レベル・経験値・HP・MP）。知らせは 1回ずつ', async () => {
  const { world, bots: [yui, papa, mama] } = await family();
  const c = papa.s.char, lv = c.level, exp = c.exp;
  c.hp = 333; c.mp -= 7;
  const before = pools(c), full = pools(mama.s.char);
  join(yui, papa); join(yui, mama);
  assert.equal(partyOf(world, papa.s).leader, yui.s.id);
  assert.equal(fightLevel(c), 18, '15 の 1.2倍');
  assert.equal(allyFromCharacter(c).lv, 18);
  assert.deepEqual([c.level, c.exp], [lv, exp]);
  const now = pools(c);
  assert.ok(now[1] < before[1] / 2 && now[0] < now[1], '最大HPも 今の HPも 下がる');
  assert.ok(Math.abs(now[0] / now[1] - before[0] / before[1]) < 0.02, '同じ 割合');
  assert.equal(capOf(yui.s.char), 0, 'リーダーは そのまま');
  assert.equal(capOf(mama.s.char), 0, '上限より 下の 人は そのまま');
  assert.deepEqual(pools(mama.s.char), full);
  assert.equal(toasts(papa, /レベル18になった/).length, 1);
  assert.equal(toasts(yui, /レベル\d+に/).length + toasts(mama, /レベル\d+に/).length, 0);
  // 画面へ: 自分の 'self' と パーティーの 知らせに 今の 強さの レベル
  assert.equal(papa.msgs.filter((m) => m.t === 'self').at(-1).lvCap, 18);
  const row = yui.msgs.filter((m) => m.t === 'party').at(-1).party.members.find((m) => m.sid === papa.s.id);
  assert.deepEqual([row.level, row.lvCap, row.maxHp], [155, 18, now[1]]);
  world.sendParty(partyOf(world, yui.s)); world.sendParty(partyOf(world, yui.s));
  assert.equal(toasts(papa, /レベル\d+に/).length, 1, '何回 知らせても 1回だけ');
  papa.send({ t: 'party', action: 'leave' });
  assert.equal(fightLevel(c), 155);
  assert.deepEqual(pools(c), before, 'HP・MP も 1も かわらない');
  assert.equal(toasts(papa, /元のレベル155にもどった/).length, 1);
  assert.equal(papa.msgs.filter((m) => m.t === 'self').at(-1).lvCap, undefined);
  assert.ok(!(CAP in c));
  world.stop?.();
});

test('リーダーと 上限の 間の 人は そのまま（何も かわらない・知らせも ない）。上限より 上の 人だけ 下がる', async () => {
  for (const [lead, mid, top, cap] of [[50, 58, 155, 60], [51, 61, 62, 61], [5, 6, 7, 6], [1, 1, 2, 1], [150, 180, 155, 180]]) {
    const { world, bots: [yui, papa, mama], saves } = await family([lead, top, mid]);
    const at = (b) => JSON.stringify(savedChar(world, saves, b.s.charId).hp) + pools(b.s.char);
    const m0 = at(mama), t0 = pools(papa.s.char);
    join(yui, papa); join(yui, mama);
    assert.deepEqual([yui, papa, mama].map((b) => fightLevel(b.s.char)), [lead, Math.min(top, cap), mid], `リーダー Lv${lead}`);
    assert.equal(capOf(mama.s.char), 0);
    assert.equal(at(mama), m0);
    assert.equal(toasts(mama, /レベル\d+に/).length, 0);
    assert.equal(mama.msgs.filter((m) => m.t === 'self').at(-1)?.lvCap, undefined);
    assert.equal(toasts(papa, /レベル\d+に/).length, top > cap ? 1 : 0);
    // セーブには いつも 本当の レベルと HP・MP
    const s = savedChar(world, saves, papa.s.charId);
    assert.deepEqual([s.level, s.exp, s.hp, s.mp], [top, expForLevel(top), t0[0], t0[2]]);
    world.stop?.();
  }
});

test('第15章の ひとこと「まだこれから」: リーダーと 同じ くらいの 仲間には 言わない（1.2倍の 家族と くらべない）', async () => {
  const { world, bots: [yui, papa] } = await family([150, 180]);
  assert.ok(recruitNpc(world, yui.s, 'npc_luca', { force: true }).ok);
  const luca = partyOf(world, yui.s).supports[0].char;
  setLv(luca, 150);
  join(yui, papa);
  assert.equal(fightLevel(papa.s.char), 180);
  assert.equal(weakMate15c(world, yui.s), null);
  setLv(luca, 130);
  assert.equal(weakMate15c(world, yui.s), luca.name);
});

test('満タンは 満タンの まま。上限の 中で 減った 分は 割合で もどる', async () => {
  const { bots: [yui, papa] } = await family();
  const c = papa.s.char;
  join(yui, papa);
  let p = pools(c);
  assert.equal(p[0], p[1]); assert.equal(p[2], p[3]);
  papa.send({ t: 'party', action: 'leave' });
  p = pools(c);
  assert.equal(p[0], p[1]); assert.equal(p[2], p[3]);
  join(yui, papa);
  c.hp = Math.round(pools(c)[1] / 2);
  papa.send({ t: 'party', action: 'leave' });
  p = pools(c);
  assert.ok(Math.abs(p[0] / p[1] - 0.5) < 0.02);
  // たおれて いる 人は たおれた まま・1 は 0 に ならない
  c.hp = 0; join(yui, papa); assert.equal(c.hp, 0);
  papa.send({ t: 'party', action: 'leave' }); assert.equal(c.hp, 0);
  c.hp = 1; join(yui, papa); assert.equal(c.hp, 1);
  papa.send({ t: 'party', action: 'leave' }); assert.equal(c.hp, 1);
});

test('リーダー交代・リーダーの レベルアップで 決めなおす', async () => {
  const { world, bots: [yui, papa, mama] } = await family();
  join(yui, papa); join(yui, mama);
  yui.send({ t: 'party', action: 'leader', sid: papa.s.id });
  assert.deepEqual([yui, papa, mama].map((b) => fightLevel(b.s.char)), [15, 155, 12], 'レベル155が リーダー → だれも 下がらない');
  papa.send({ t: 'party', action: 'leader', sid: mama.s.id });
  assert.equal(fightLevel(papa.s.char), 14, 'リーダー Lv12 → 14.4 の 切り捨て');
  assert.equal(fightLevel(yui.s.char), 14);
  gainExp(mama.s.char, expForLevel(20) - mama.s.char.exp, { raw: true });
  world.sendParty(partyOf(world, mama.s));
  assert.equal(fightLevel(papa.s.char), 24, 'リーダーが Lv20');
  assert.equal(capOf(yui.s.char), 0, 'Lv15 の ユイは もう 上限より 下');
  // リーダーが ぬける → 次の 人（ユイ Lv15）
  mama.send({ t: 'party', action: 'leave' });
  assert.equal(partyOf(world, papa.s).leader, yui.s.id);
  assert.equal(fightLevel(papa.s.char), 18);
  yui.send({ t: 'party', action: 'kick', sid: papa.s.id });
  assert.equal(fightLevel(papa.s.char), 155);
});

test('リーダーの 仲間（魔物・酒場の 人・馬車）も 同じ 上限。1人に もどると 元どおり', async () => {
  const { world, bots: [yui, papa] } = await family();
  yui.s.char.flags.monster_bond = true;
  assert.ok(addMonsterCompanion(world, yui.s, 'pururin', 40).ok);
  assert.ok(recruitNpc(world, yui.s, 'npc_luca', { force: true }).ok);
  const p0 = partyOf(world, yui.s), mon = p0.supports.find((x) => x.kind === 'monster').char, luca = p0.supports.find((x) => x.kind === 'npc').char;
  setLv(luca, 99);
  yui.s.char.wagon = 1; yui.s.char.flags.wagon = true;
  assert.equal(fightLevel(mon), 40, '1人の 時は そのまま');
  const before = [pools(mon), pools(luca)];
  join(yui, papa);
  assert.deepEqual([fightLevel(mon), fightLevel(luca), mon.level, luca.level], [18, 18, 40, 99]);
  const sup = papa.msgs.filter((m) => m.t === 'party').at(-1).party.supports;
  assert.deepEqual(sup.map((x) => x.lvCap), [18, 18]);
  // モンスター闘技場は 本当の レベルで
  const e = yui.s.char.companions.find((x) => x.char === mon);
  assert.equal(fightLevel(monDress(yui.s.char, [e])[0].char), 40);
  papa.send({ t: 'party', action: 'leave' });
  assert.deepEqual([pools(mon), pools(luca)], before);
});

test('セーブ・引っこしコードには 本当の 強さの HP・MP（どの 時に 止まっても 同じ）', async () => {
  const { world, bots: [yui, papa], saves } = await family();
  yui.s.char.flags.monster_bond = true;
  addMonsterCompanion(world, yui.s, 'pururin', 40);
  const c = papa.s.char, mon = yui.s.char.companions[0].char;
  c.hp = 400; c.mp = 50; mon.hp -= 3;
  const plain = (o) => JSON.stringify([o.level, o.exp, o.hp, o.mp, o.jobs, o.seeds, o.equip, o.items, o.skillUse, o.hirameki]);
  const a = plain(savedChar(world, saves, c.id)), m = plain(savedChar(world, saves, yui.s.charId).companions[0].char);
  join(yui, papa);
  assert.ok(c.hp < 200);
  assert.equal(plain(savedChar(world, saves, c.id)), a, '上限の 中の セーブ ＝ 入る 前の セーブ');
  assert.equal(plain(savedChar(world, saves, yui.s.charId).companions[0].char), m);
  assert.ok(!/lvCap|levelCap/.test(saves.at(-1)));
  papa.send({ t: 'exportChar', id: c.id });
  const code = papa.msgs.findLast((x) => x.t === 'exportCode').code;
  assert.equal(plain(parseCode(code).char), plain(parseCode(exportCode({ ...uncapped(c), hp: 400, mp: 50 })).char));
  // 減った 分は 割合で。読んだ セーブは 上限 なし
  c.hp = Math.round(pools(c)[1] / 2);
  const s = savedChar(world, saves, c.id), real = computeStats(uncapped(c));
  assert.ok(Math.abs(s.hp / real.maxHp - 0.5) < 0.02);
  assert.equal(fightLevel(s), 155);
  papa.send({ t: 'party', action: 'leave' });
  assert.equal(realData(world.data), world.data, '上限が なければ その まま（写さない）');
});

test('通信が 切れる: 待って いる 間は 上限の まま・3分で ぬけて 元どおり・もどって 続けられる', async () => {
  const { world, bots: [yui, papa], saves } = await family();
  const c = papa.s.char, before = pools(c);
  join(yui, papa);
  world.goAway?.(papa.s);
  assert.equal(fightLevel(c), 18);
  assert.equal(savedChar(world, saves, c.id).hp, before[0]);
  world.leaveWorld(papa.s);
  assert.equal(capOf(c), 0);
  assert.deepEqual(pools(c), before);
  assert.deepEqual([c.level, c.exp], [155, expForLevel(155)]);
  assert.equal(world.capped.size, 0);
  // リーダーが いなく なる
  const { world: w2, bots: [y2, p2] } = await family();
  join(y2, p2);
  assert.equal(fightLevel(p2.s.char), 18);
  w2.leaveWorld(y2.s);
  assert.equal(fightLevel(p2.s.char), 155);
});

test('戦いの とちゅうで ぬけても、終わるまで 同じ 強さ。終わって 元どおり。経験値は 本当の レベルに', { timeout: 60000 }, async () => {
  const { world, bots: [yui, papa] } = await family();
  const c = papa.s.char, exp = c.exp;
  join(yui, papa);
  papa.s.map = 'overworld'; papa.s.x = FIELD.x + 1; papa.s.y = FIELD.y;
  startFight(world, yui);
  assert.equal(papa.s.busy, 'battle');
  const b = world.battles.get(papa.s.battleId).battle, a = b.allies.find((x) => x.charId === c.id);
  assert.equal(a.lv, 18);
  assert.equal(a.maxHp, pools(c)[1]);
  a.hp = Math.round(a.maxHp / 2);
  papa.send({ t: 'party', action: 'leave' });
  assert.equal(fightLevel(c), 18, '戦いの 間は かわらない');
  a.atk = 9999; a.controller = null; b.setAuto(a.id, true);
  for (const x of b.combatants) if (x.side === 'enemy') { x.hp = 1; x.atk = 0; }
  await runFight(world, [yui, papa]);
  assert.equal(world.battles.size, 0);
  assert.equal(fightLevel(c), 155);
  const p = pools(c);
  assert.ok(p[0] / p[1] > 0.4 && p[0] / p[1] < 0.75, `割合で もどる ${p}`);
  assert.ok(c.exp >= exp && c.level >= 155);
});

test('リーダーの レベルアップで その場で 上がる（戦いの ごほうび・それ いがい）。戦いの とちゅうの リーダー交代は 戦いの 後から', { timeout: 60000 }, async () => {
  const { world, bots: [yui, papa, mama] } = await family([15, 155, 12]);
  const c = papa.s.char;
  join(yui, papa); join(yui, mama);
  // 戦い いがい（クエストの ごほうび など）: 画面へ 知らせる 時に すぐ
  gainExp(yui.s.char, expForLevel(18) - yui.s.char.exp, { raw: true });
  world.sendSelf(yui.s);
  assert.equal(fightLevel(c), 21, '18 の 1.2倍');
  const rowOf = () => mama.msgs.filter((m) => m.t === 'party').at(-1).party.members.find((m) => m.sid === papa.s.id);
  assert.equal(rowOf().lvCap, 21);
  assert.equal(toasts(papa, /リーダーに合わせて、\nレベル21になった/).length, 1);
  let p = pools(c);
  assert.equal(p[0], p[1], '満タンは 満タンの まま');
  // 戦いの ごほうびで 上がる
  for (const b of [papa, mama]) { b.s.map = 'overworld'; b.s.x = FIELD.x + 1; b.s.y = FIELD.y; }
  yui.s.char.exp = expForLevel(19) - 1;
  startFight(world, yui);
  const end = async () => {
    const b = world.battles.get(papa.s.battleId).battle;
    for (const x of b.combatants) if (x.side === 'enemy') { x.hp = 1; x.atk = 0; } else { x.atk = 9999; x.controller = null; b.setAuto(x.id, true); }
    await runFight(world, [yui, papa, mama]);
    assert.equal(world.battles.size, 0);
  };
  await end();
  assert.ok(yui.s.char.level >= 19);
  assert.equal(fightLevel(c), capFor(yui.s.char.level));
  assert.equal(rowOf().lvCap, capFor(yui.s.char.level));
  // 戦いの とちゅうで リーダーが ママ（低い）に
  const lv = yui.s.char.level;
  for (const b of [yui, papa, mama]) { b.s.invuln = 0; b.s.x = FIELD.x; b.s.y = FIELD.y; }
  startFight(world, yui);
  assert.equal(papa.s.busy, 'battle');
  const a = world.battles.get(papa.s.battleId).battle.allies.find((x) => x.charId === c.id), hp = a.maxHp;
  yui.send({ t: 'party', action: 'leader', sid: mama.s.id });
  assert.equal(partyOf(world, papa.s).leader, mama.s.id);
  assert.deepEqual([fightLevel(c), a.lv, a.maxHp, capOf(yui.s.char)], [capFor(lv), capFor(lv), hp, 0], '戦いの 間は かわらない');
  await end();
  assert.equal(fightLevel(c), capFor(mama.s.char.level));
  assert.equal(fightLevel(yui.s.char), Math.min(yui.s.char.level, capFor(mama.s.char.level)));
  assert.equal(rowOf().lvCap, capFor(mama.s.char.level));
  assert.deepEqual([c.level, capOf(mama.s.char)], [155, 0]);
});

test('レベルアップ: 本当の レベルで 上がり、のびた 数も 本当の 数。今の 強さ・HP は かわらない', async () => {
  const { bots: [yui, papa] } = await family([15, 60]);
  const c = papa.s.char;
  join(yui, papa);
  c.hp -= 5;
  const now = pools(c), twin = { ...uncapped(c), jobs: c.jobs };
  const need = expForLevel(61) - c.exp;
  const ups = gainExp(c, need, { raw: true }), ref = gainExp(twin, need, { raw: true });
  assert.equal(c.level, 61);
  assert.deepEqual(ups, ref);
  assert.ok(ups[0].gains.maxHp > 0);
  assert.deepEqual(pools(c), now);
});

test('平均レベルで 敵を 合わせる 所は 今の 強さで（二重に 強く しない）・すごろくは 上限を はずす', async () => {
  const { world, bots: [yui, papa] } = await family([60, 155]);
  join(yui, papa);
  assert.equal(jqPartyLv([yui.s.char, papa.s.char], 58), 66, '(60+72)/2');
  const hp = pools(papa.s.char), n = toasts(papa, /レベル\d+に/).length;
  await withoutCap(world, papa.s, async () => assert.equal(fightLevel(papa.s.char), 155));
  assert.equal(fightLevel(papa.s.char), 72);
  assert.deepEqual(pools(papa.s.char), hp);
  assert.equal(toasts(papa, /レベル\d+に/).length, n);
});
