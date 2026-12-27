// 家族ダンジョンの「職業と装備」: 出発の 前に 選んだ 組合せを、その 冒険の 間だけ 重ねる（shared/worn.js・shared/fd-kit.js・world/fd-kit.js）
//   いちばん 大事: 本物の job・equip・jobs は いつも そのまま。セーブに 出るのは c.quests.fdKit の 短い 文字だけ
import test from 'node:test';
import assert from 'node:assert/strict';
import { FD_LOBBY, fdEnc, isFdRunMap } from '../public/js/shared/data/family-dungeon.js';
import { FD_IN } from '../public/js/shared/maps/family-dungeon.js';
import { startFdRun, fdRunOf, leaveFd, endFd, fdSettle } from '../public/js/shared/world/family-dungeon.js';
import { startFixedBattle } from '../public/js/shared/world/battles.js';
import { realData, applyCaps } from '../public/js/shared/world/level-cap.js';
import { PREP_MS, LAST_MS, inPrep } from '../public/js/shared/world/fd-kit.js';
import { CAP } from '../public/js/shared/level-cap.js';
import { KIT, worn } from '../public/js/shared/worn.js';
import { kitClean, kitItems, kitJobs, readPick, notePick, kitLook, NO_PICK } from '../public/js/shared/fd-kit.js';
import { addItem, removeItem, computeStats } from '../public/js/shared/stats.js';
import { repairChar } from '../public/js/shared/world/save.js';
import { shownEquipKey } from '../public/js/shared/look-equip.js';
import { jobSign } from '../public/js/shared/data/job-signs.js';
import { ITEMS } from '../public/js/shared/data/items.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { armOf } from '../public/js/shared/data/famact.js';
import { fixedWorld } from './c9a-play.js';
import { answers } from './qb-helpers.js';
import { Bot } from './helpers.js';
import { crew, tick } from './famdun-play.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const save = (data) => { const d = clone(data); for (const c of Object.values(d.characters)) { delete c.pos; delete c.lastPlayed; if (c.quests) delete c.quests.fdKit; } return d; };
const now = (world) => save(realData(world.data));
const firstOf = (type, no = () => true) => Object.keys(ITEMS).find((id) => ITEMS[id].type === type && !ITEMS[id].monsterOnly && no(id));
const STAFF = Object.keys(ITEMS).find((id) => ITEMS[id].type === 'weapon' && ITEMS[id].cat === 'staff'), SPEAR = Object.keys(ITEMS).find((id) => ITEMS[id].type === 'weapon' && ITEMS[id].cat === 'spear');
// 2人（i 番目の 人は 魔法使い・僧侶も マスター。杖と 槍を 持つ）。know … 窓を 知って いる 画面
async function lobby(seed, n = 2, know = [0, 1, 2]) {
  const o = await crew(seed, n);
  o.bots.forEach((b, i) => { const c = b.s.char; b.conn.fdKit = know.includes(i); c.jobs.mage = { lv: 10, b: 999 }; c.jobs.priest = { lv: 10, b: 999 }; if (!(c.jobs.thief)) c.jobs.thief = { lv: 9, b: 1 }; addItem(c, STAFF, 1); addItem(c, SPEAR, 1); c.hp = 30 + i; c.mp = 5 + i; c.vehicles = ['horse', 'carpet']; o.world.placeSession(b.s, FD_LOBBY, FD_IN.x, FD_IN.y - 1, 'up', true); });
  o.go = (g) => (o.world.fdGo ||= []).push({ list: o.bots.map((b) => b.s), id: 'side', star: 1, wait: 0, ...g });
  return o;
}
const kitMsgs = (b, k) => b.msgs.filter((m) => m.t === 'fdKit' && (!k || m.k === k));
const PICK = { j: 'mage', e: { weapon: SPEAR } };
const good = (b) => { const c = b.s.char, w = worn(c); assert.equal(w.job, 'mage'); assert.equal(w.equip.weapon, SPEAR); assert.notEqual(c.job, 'mage'); assert.notEqual(c.equip.weapon, SPEAR); };

test('選べる 物: 今の 職業と マスターした 職業・持って いる 品だけ。だめな 所は「今のまま」。なくなった 品も 安全・短い 文字で 覚える', async () => {
  const { bots } = await lobby(1, 1), c = bots[0].s.char, no = firstOf('armor', (id) => id !== c.equip.armor && !c.items.some((e) => e.id === id));
  assert.deepEqual(kitJobs(c).slice(0, 1), [c.job]); assert.ok(kitJobs(c).includes('mage') && !kitJobs(c).includes('thief'));
  assert.deepEqual(kitClean(c, { j: 'thief', e: { weapon: STAFF } }), { j: '', e: { weapon: STAFF } }); // Lv9 は まだ
  for (const j of ['nothing', '__proto__', 'constructor', 5, null, c.job]) assert.equal(kitClean(c, { j }).j, '');
  for (const e of [{ armor: no }, { armor: STAFF }, { weapon: 'toString' }, { weapon: 7 }, { acc: Object.keys(ITEMS).find((id) => ITEMS[id].monsterOnly) }, { zzz: STAFF }, 'x', null]) assert.deepEqual(kitClean(c, { j: '', e }), NO_PICK);
  assert.deepEqual(kitClean(c, null), NO_PICK); assert.deepEqual(kitClean(c, 'x'), NO_PICK);
  c.companions = [{ key: 'k1', kind: 'tavern', char: { equip: { armor: no } } }]; assert.deepEqual(kitClean(c, { e: { armor: no } }), NO_PICK, '仲間が 着けて いる 物は 選べない'); c.companions = [];
  c.bank = { gold: 0, items: [{ id: no, n: 1 }] }; assert.deepEqual(kitClean(c, { e: { armor: no } }).e, { armor: no }); assert.ok(kitItems(c, 'armor').some((q) => q.id === no) && kitItems(c, 'armor')[0].id === c.equip.armor);
  // 覚える・なくなった 品
  notePick(c, kitClean(c, { j: 'mage', e: { weapon: SPEAR, armor: no, shield: 'none' } })); assert.equal(typeof c.quests.fdKit, 'string'); assert.ok(c.quests.fdKit.length < 200);
  const back = readPick(clone(c)); assert.equal(back.j, 'mage'); assert.equal(back.e.weapon, SPEAR); assert.equal(back.e.armor, no);
  removeItem(c, SPEAR, 1); c.bank.items = []; delete c.jobs.mage; const less = readPick(c); assert.equal(less.j, ''); assert.ok(!less.e.weapon && !less.e.armor);
  for (const v of [3, {}, [], 'a', '/////', 'mage/' + 'x'.repeat(500), '__proto__/__proto__/a/b/c/d/e']) { c.quests.fdKit = v; assert.deepEqual(readPick(c), NO_PICK); }
  notePick(c, NO_PICK); assert.ok(!('fdKit' in c.quests));
  // 読みこみ直し（save.js の 手直し）で 残る
  notePick(c, kitClean(c, { e: { weapon: STAFF } })); const c2 = clone(c); repairChar(c2, c2.id); assert.equal(readPick(c2).e.weapon, STAFF);
});

test('準備: 全員に 窓が 出て、全員「準備よし」で 出発。だめな 物を 送っても 今のまま。やめる・時間切れ・知らない 画面・途中で いなくなった 時', async () => {
  { const { world, bots: [a, b], go } = await lobby(2), was = now(world); go(); await tick(world, [a, b], 2);
    assert.ok(inPrep(world, a.s) && inPrep(world, b.s) && a.s.map === FD_LOBBY); const m = kitMsgs(a, 'open')[0]; assert.equal(m.who.length, 2); assert.deepEqual(m.pick, NO_PICK); assert.ok(m.left > PREP_MS - 500);
    a.send({ t: 'fdKit', k: 'ok', pick: { j: 'thief', e: { weapon: 'nai' } } }); assert.equal(kitMsgs(b, 'st').at(-1).who[0][2], 1); assert.ok(inPrep(world, a.s));
    await tick(world, [a, b], 2); assert.ok(kitMsgs(b, 'st').at(-1).left <= LAST_MS, '1人だけ 残ったら、のこりは 短く');
    a.send({ t: 'fdKit', k: 'un' }); a.send({ t: 'fdKit', k: 'ok', pick: PICK }); b.send({ t: 'fdKit', k: 'set', pick: { j: 'priest', e: {} } }); await tick(world, [a, b], 1); assert.ok(inPrep(world, b.s)); b.send({ t: 'fdKit', k: 'ok' }); await tick(world, [a, b], 2);
    assert.ok(isFdRunMap(a.s.map) && isFdRunMap(b.s.map)); good(a); assert.equal(worn(b.s.char).job, 'priest'); assert.equal(kitMsgs(a, 'close').length, 1);
    assert.equal(a.char.job, 'mage'); assert.equal(a.char.equip.weapon, SPEAR); assert.equal(b.party.members.find((q) => q.name === a.s.char.name).job, 'mage'); // 画面に とどく 姿
    const st = [...fdRunOf(world, a.s).st.ps.values()]; assert.equal(st[0].arm, armOf('spear')); const hi = b.msgs.findLast((q) => q.t === 'fa' && q.who); assert.equal(hi.who.find((q) => q.sid === a.s.id).job, 'mage');
    const c = a.s.char; assert.equal(c.hp, computeStats(c).maxHp); assert.equal(c.hp, computeStats(kitLook(c, PICK)).maxHp);
    for (const [k, v] of Object.entries(now(world).characters)) for (const x of ['job', 'jobs', 'equip', 'items', 'favorites', 'favSets']) assert.deepEqual(v[x], was.characters[k][x], x);
    assert.equal(realData(world.data).characters[c.id].hp, computeStats({ ...c, [KIT]: null }).maxHp); assert.equal(Object.getOwnPropertySymbols(realData(world.data).characters[c.id]).length, 0);
    leaveFd(world, a.s); assert.ok(!c[KIT] && a.char.job === c.job && c.hp === computeStats(c).maxHp); assert.ok(readPick(c).j === 'mage'); // 広間へ 出たら 元どおり・覚えて いる
    // 2回目: 前の 組合せが 出る。とちゅうから 入る 人も 準備
    (world.fdGo ||= []).push({ list: [a.s], run: fdRunOf(world, b.s), wait: 0 }); await tick(world, [a, b], 2); const o2 = kitMsgs(a, 'open').at(-1); assert.ok(o2.join && o2.left === 0); assert.deepEqual(o2.pick, PICK);
    a.send({ t: 'fdKit', k: 'ok', pick: { j: '', e: { weapon: STAFF } } }); await tick(world, [a, b], 2); assert.ok(isFdRunMap(a.s.map)); assert.equal(st[0].arm, armOf('staff'), '入り直しは 新しい 武器で'); assert.equal(worn(a.s.char).job, a.s.char.job); }
  { const { world, bots: [a, b], go } = await lobby(3); go(); await tick(world, [a, b], 2); b.send({ t: 'fdKit', k: 'q' }); await tick(world, [a, b], 2); assert.ok(!inPrep(world, a.s) && a.s.map === FD_LOBBY && kitMsgs(a, 'close').length === 1); assert.ok(a.msgs.some((m) => m.t === 'toast' && m.text.includes('取りやめ')));
    go({ id: 'chase' }); await tick(world, [a, b], 2); a.send({ t: 'fdKit', k: 'set', pick: PICK }); await tick(world, [a, b], PREP_MS / 50 + 5); assert.ok(isFdRunMap(a.s.map) && isFdRunMap(b.s.map), '時間切れは、今 出て いる 組合せで'); good(a); }
  { const { world, bots: [a, b, c], go } = await lobby(4, 3, [0, 2]); go(); await tick(world, [a, b, c], 2); assert.equal(kitMsgs(b).length, 0); assert.equal(kitMsgs(a).at(-1).who[1][2], 1, '知らない 画面の 人は いつも よし'); c.send({ t: 'fdKit', k: 'q' }); await tick(world, [a, b, c], 2); assert.ok(inPrep(world, a.s)); a.send({ t: 'fdKit', k: 'ok', pick: PICK }); await tick(world, [a, b, c], 2); assert.ok(isFdRunMap(a.s.map) && isFdRunMap(b.s.map) && c.s.map === FD_LOBBY); assert.ok(!b.s.char[KIT]); }
  { const { world, bots: [a, b], go } = await lobby(5); go(); await tick(world, [a, b], 2); world.offline = false; world.disconnect(b.s, b.s.conn); a.send({ t: 'fdKit', k: 'ok' }); await tick(world, [a], 20); assert.ok(inPrep(world, a.s), '1人では 始まらない'); // もどったら、窓が また 出る
    const n = new Bot(world, b.name); n.conn.fdKit = 1; await n.login(); n.conn.fdKit = 1; n.send({ t: 'play', id: b.s.charId }); await n.settle(); await tick(world, [a, n], 2); assert.equal(kitMsgs(n, 'open').length, 1); n.send({ t: 'fdKit', k: 'ok' }); await tick(world, [a, n], 2); assert.ok(isFdRunMap(a.s.map) && isFdRunMap(n.s.map)); }
  { const { world, bots: [a, b], go } = await lobby(6); go(); await tick(world, [a, b], 2); b.send({ t: 'quit' }); await tick(world, [a], 2); assert.ok(!inPrep(world, a.s) && kitMsgs(a, 'close').length === 1); }
});

test('練習: 1人でも 選べる・時間なし。終わると HP・MPも 元の 数。もう一度は 同じ 組合せで すぐ', async () => {
  const { world, bots: [a], go } = await lobby(7, 1), was = now(world); answers(a, [['もう一度', 0]]); go({ prac: true }); await tick(world, [a], PREP_MS / 50 + 40); assert.ok(inPrep(world, a.s)); assert.equal(kitMsgs(a, 'open')[0].left, 0);
  a.send({ t: 'fdKit', k: 'ok', pick: PICK }); await tick(world, [a], 2); good(a); assert.ok(a.s.prac); a.s.char.hp = 9; assert.deepEqual(now(world), was);
  const run = fdRunOf(world, a.s); endFd(world, run, { ms: 1000 }); assert.deepEqual(now(world), was); assert.equal(a.s.char.hp, 30); await tick(world, [a], 60);
  assert.notEqual(fdRunOf(world, a.s), run); assert.ok(isFdRunMap(a.s.map) && !inPrep(world, a.s)); good(a); assert.equal(kitMsgs(a, 'open').length, 1); leaveFd(world, a.s); assert.deepEqual(now(world), was);
});

test('切れて もどる・やめて 入り直す・サーバーの 入れ直し・上限と いっしょ: どの 時も セーブは 本物の まま、続きは 同じ 組合せ', async () => {
  for (const [id, star] of [['chase', 1], ['side', 1], ['race', 1]]) for (const how of ['cut', 'reload', 'restart', 'long']) {
    const { world, bots } = await lobby(20, 2), t = `${id} ${how}`, solo = how === 'reload' || how === 'long', [a, b] = solo ? [bots[1], bots[0]] : bots; // 終わって 入り直す のは リーダー（手伝いの 人は、自分の 冒険へ 帰る 決まり）
     a.s.char.hp = 31; b.s.char.level += 30; b.s.char.hp = 77; applyCaps(world); assert.equal(!!b.s.char[CAP], !solo);
    const keep = (w) => Object.values(realData(w.data).characters).map((c) => [c.job, clone(c.jobs), clone(c.equip), clone(c.items)]), was = keep(world);
    const run = startFdRun(world, [a.s, b.s], id, star, false, new Map([[a.s.charId, PICK], [b.s.charId, PICK]])); await tick(world, [a, b], 160); good(a); good(b); const cid = b.s.charId;
    const top = computeStats({ ...b.s.char, [KIT]: null, [CAP]: 0 }).maxHp; assert.deepEqual(keep(world), was, t); assert.ok(realData(world.data).characters[cid].hp === top);
    let q = new Bot(world, b.name);
    const login = async (w) => { q = new Bot(w, b.name); await q.login(); q.conn.fdKit = 1; q.send({ t: 'play', id: cid }); await q.settle(); };
    if (how === 'cut') { world.offline = false; world.disconnect(b.s, b.s.conn); await tick(world, [a], 20); assert.deepEqual(keep(world), was); await login(world); }
    else if (how === 'reload') { b.send({ t: 'quit' }); assert.ok(!world.data.characters[cid][KIT]); assert.deepEqual(keep(world), was); await login(world); }
    else if (how === 'long') { world.offline = false; world.awayMs = 500; world.disconnect(b.s, b.s.conn); await tick(world, [a], 30); assert.ok(!world.data.characters[cid][KIT], t); await login(world); }
    else { let d = null; world.storage = { save: (x) => { d = clone(x); } }; world.markDirty(); world.saveNow({ urgent: true }); assert.ok(!JSON.stringify(d.characters[cid].equip).includes(SPEAR)); const w2 = fixedWorld(1, { data: d }); await login(w2); assert.ok(!q.s.char[KIT] && !isFdRunMap(q.s.map)); assert.deepEqual(keep(w2), was); continue; }
    assert.equal(fdRunOf(world, q.s), run, t); good(q); assert.equal(q.char.job, 'mage', t); assert.deepEqual(keep(world), was, t);
    leaveFd(world, q.s); await tick(world, [a, q], 2); assert.ok(!q.s.char[KIT]); assert.equal(q.char.job, q.s.char.job); assert.deepEqual(keep(world), was, t); assert.ok(world.kitted.size <= 1);
  }
});

test('森の 終わりの 戦い: 選んだ 職業と 装備の 強さで 戦い、経験値は 本人・修行は 選んだ 職業に。戦いの とちゅうで 出ても、終わってから はずれる', async () => {
  const { world, bots: [a, b] } = await lobby(30, 2), c = a.s.char;
  startFdRun(world, [a.s, b.s], 'chase', 1, false, new Map([[a.s.charId, PICK]])); await tick(world, [a, b], 5); c.jobs.mage = { lv: 9, b: 0 }; c.jobs[c.job] = { lv: 3, b: 0 }; const exp = c.exp; // （修行の 入り先を 見る ため、途中で 9に）
  startFixedBattle(world, a.s, [a.s, b.s], fdEnc(1, true), {}); const x = [...world.battles.values()][0], me = x.battle.allies.find((q) => q.controller === a.s.id), it = x.battle.allies.find((q) => q.controller === b.s.id), st = computeStats(kitLook(c, PICK));
  assert.equal(me.job, 'mage'); assert.equal(me.weaponId, SPEAR); assert.equal(me.atk, st.atk); assert.equal(me.maxHp, st.maxHp); assert.equal(me.eq, shownEquipKey(kitLook(c, PICK))); assert.equal(it.job, b.s.char.job);
  a.send({ t: 'menu', action: 'unequip', slot: 'weapon' }); a.send({ t: 'menu', action: 'bestEquip', who: 'all' }); assert.ok(c.equip.weapon);
  x.battle.killed = [Object.keys(MONSTERS).find((id) => MONSTERS[id].exp > 3000)]; x.battle.endBattle({ outcome: 'win' }); x.battle.over = true; await tick(world, [a, b], 3);
  assert.ok(c.exp > exp); assert.ok(c.hp <= computeStats(c).maxHp && c.job !== 'mage'); assert.equal(c.jobs[c.job].b, 0, '今の 職業には 入らない'); assert.ok(c.jobs.mage.b > 0);
  const menu = (m) => { const n = a.msgs.length; a.send({ t: 'menu', ...m }); return a.msgs.slice(n).find((q) => q.t === 'menuRes'); }; await tick(world, [a, b], 80); a.s.busy = null;
  for (const m of [{ action: 'unequip', slot: 'weapon' }, { action: 'equip', id: STAFF }, { action: 'bestEquip', who: 'all' }, { action: 'favorite', id: 'attack', op: 'add' }]) { const r = menu(m); assert.ok(r && !r.ok && r.text.includes('広間へ出ると'), m.action); }
  startFixedBattle(world, a.s, [a.s, b.s], fdEnc(1, true), {}); const y = [...world.battles.values()][0]; a.send({ t: 'quit' }); await tick(world, [b], 2); y.battle.endBattle({ outcome: 'win' }); y.battle.over = true; await tick(world, [b], 4); assert.ok(!c[KIT] && c.hp <= computeStats(c).maxHp);
});

test('レース: 前の 組合せで 入り、乗り物の 画面から 選び直せる。看板技も その 職業。「よし」の 後と 知らない 画面からは かわらない', async () => {
  const { world, bots: [a, b], go } = await lobby(40, 2, [0]); notePick(a.s.char, kitClean(a.s.char, PICK)); go({ id: 'race' }); await tick(world, [a, b], 3); assert.ok(isFdRunMap(a.s.map) && !kitMsgs(a).length); good(a);
  const run = fdRunOf(world, a.s), p = [...run.st.ps.values()].find((q) => q.id === a.s.charId), rc = (x, ...e) => x.send({ t: 'rc', no: 0, e }); assert.equal(p.job, 'mage');
  rc(a, ['k', { j: 'priest', e: {} }]); assert.equal(p.job, 'mage', 'コースを 選ぶ 間は まだ'); rc([a, b].find((x) => [...run.st.ps.values()].find((q) => q.id === x.s.charId).i === run.st.host), ['go']); assert.equal(run.st.ph, 'ride');
  rc(a, ['k', { j: 'priest', e: { weapon: 'nai' } }]); assert.equal(p.job, 'priest'); assert.equal(jobSign(p.job).form, 'heal'); assert.equal(a.char.job, 'priest'); assert.equal(readPick(a.s.char).j, 'priest'); assert.equal(b.msgs.findLast((m) => m.t === 'rc' && m.who).who.find((q) => q.sid === a.s.id).job, 'priest');
  rc(a, ['k', { j: 'thief' }]); assert.equal(p.job, a.s.char.job); rc(a, ['k', PICK]); rc(a, ['ok']); rc(a, ['k', { j: '' }]); assert.equal(p.job, 'mage'); rc(b, ['k', PICK]); assert.ok(!b.s.char[KIT]);
  rc(a, ['q']); await tick(world, [a, b], 2); assert.ok(!a.s.char[KIT] && a.char.job === a.s.char.job);
});

test('画面: どの 職業にも、どの 扉でも 技の 1行の 説明が ある。乗り物の 画面には「職業と装備」が 出て、本物の 職業・装備と 選んだ 組合せが とどく', async () => {
  const { lineOf, FdKitWindow } = await import('../public/js/client/fd-kit.js'), { JOBS } = await import('../public/js/shared/data/jobs.js'), { FD_LIST } = await import('../public/js/shared/data/family-dungeon.js');
  for (const job of Object.keys(JOBS)) for (const d of [...FD_LIST.map((x) => x.id), 'atarashii']) { const t = lineOf(d, job); assert.ok(t.length > 1 && t.length <= 80, `${d} ${job} ${t}`); }
  const { world, bots: [a, b], go } = await lobby(40, 2, [0]); notePick(a.s.char, kitClean(a.s.char, PICK)); go({ id: 'race' }); await tick(world, [a, b], 3);
  const run = fdRunOf(world, a.s), last = (x) => x.msgs.findLast((m) => m.t === 'rc' && m.who); assert.ok(!last(a).kit, 'コースを 選ぶ 間は まだ');
  [a, b].find((x) => [...run.st.ps.values()].find((q) => q.id === x.s.charId).i === run.st.host).send({ t: 'rc', no: 0, e: [['go']] }); assert.equal(run.st.ph, 'ride');
  const k = last(a).kit; assert.equal(k.job, a.s.char.job); assert.deepEqual(k.equip, a.s.char.equip); assert.equal(k.pick.j, 'mage'); assert.ok(!last(b).kit, '前の 版の 画面には 送らない');
  // 窓を 知らない 時・もう 閉じた 時に 知らせが 来ても、何も おきない
  const w = new FdKitWindow({ me: null }); w.onMsg({ k: 'close' }); w.onMsg({ k: 'st', who: [] }); w.onMsg({ k: 'open' }); w.reset(); w.close(); assert.ok(!w.open);
});

test('見た目装備: ふだんと ちがう 品を 選んだ 場所だけ、選んだ 品が 姿に 出る（窓・自分・家族・ごほうびの 窓が 同じ）。本物の 見た目装備は そのまま', async () => {
  for (const id of ['chase', 'side', 'race']) {
    const { world, bots: [a, b] } = await lobby(50, 2), c = a.s.char, L = { weapon: 'none', head: firstOf('head', (x) => x !== c.equip.head), armor: firstOf('armor', (x) => x !== c.equip.armor) };
    c.lookEquip = { ...L }; const own = shownEquipKey(c), win = kitLook(c, kitClean(c, PICK)), want = [SPEAR, L.armor, c.equip.shield || '', L.head].join(','); assert.equal(own, ['', L.armor, c.equip.shield || '', L.head].join(',')); assert.equal(shownEquipKey(win), want, '窓の 絵');
    const run = startFdRun(world, [a.s, b.s], id, 1, false, new Map([[a.s.charId, PICK]])); await tick(world, [a, b], 3); assert.deepEqual(c.lookEquip, L);
    assert.equal(shownEquipKey(c), want); assert.equal(shownEquipKey(a.char), want, '自分の 画面'); const mate = b.msgs.findLast((m) => m.t === 'party').party.members.find((m) => m.sid === a.s.id); assert.equal(shownEquipKey(mate), want, '家族の 画面');
    const st = [...(run.st.ps?.values() || [])].find((p) => p.s === a.s); if (st) assert.equal(st.eq || want, want);
    // 選んだ 場所の 見た目装備は、冒険の 間は かえられない。ほかの 場所は かえられて、すぐ 出る
    const menu = (m) => { const n = a.msgs.length; a.send({ t: 'menu', ...m }); return a.msgs.slice(n).find((q) => q.t === 'menuRes'); }; a.s.busy = null; if (id === 'chase') { const r = menu({ action: 'lookEquip', slot: 'weapon', id: null }); assert.ok(!r.ok && r.text.includes('広間へ出ると')); assert.equal(c.lookEquip.weapon, 'none'); }
    if (id === 'race') { const rc = (x, ...e) => x.send({ t: 'rc', no: 0, e }); rc([a, b].find((x) => [...run.st.ps.values()].find((q) => q.id === x.s.charId).i === run.st.host), ['go']); const kit = a.msgs.findLast((m) => m.t === 'rc' && m.kit).kit; assert.deepEqual(kit.lookEquip, L); assert.equal(shownEquipKey(kitLook({ ...a.char, job: kit.job, equip: kit.equip, lookEquip: kit.lookEquip }, kit.pick)), want); rc(a, ['k', NO_PICK]); assert.equal(shownEquipKey(a.char), own, '元に 戻すと、見た目装備も もどる'); rc(a, ['k', PICK]); assert.equal(shownEquipKey(a.char), want); }
    a.s.conn.fdz = 2; endFd(world, run, { ms: 1000 }); assert.equal(run.hall.people.find((p) => p.n === c.name).eq, want, '家族の 絵'); fdSettle(world, a.s); assert.equal(a.msgs.findLast((m) => m.t === 'fdPrize').row.eq, want, 'ごほうびの 窓');
    const d = realData(world.data).characters[a.s.charId]; assert.deepEqual(d.lookEquip, L); leaveFd(world, a.s); assert.equal(shownEquipKey(c), own); assert.equal(shownEquipKey(a.char), own); assert.deepEqual(c.lookEquip, L);
  }
});

test('広間へ 出た 後: 家族の パーティー情報も 本物の 職業・HPに もどる。送るのは 1回だけ（何人 出ても・毎こまに ならない）。練習・戦いの 後でも', async () => {
  const parties = (b) => b.msgs.filter((m) => m.t === 'party'), of = (b, x) => parties(b).at(-1).party.members.find((m) => m.sid === x.s.id), real = (b, x, t) => { const m = of(b, x), c = x.s.char; assert.deepEqual([m.job, m.equip.weapon, m.hp, m.maxHp], [c.job, c.equip.weapon, c.hp, computeStats(c).maxHp], t); };
  for (const [id, prac] of [['chase', false], ['side', false], ['race', false], ['side', true]]) {
    const t = `${id} ${prac}`, { world, bots: [a, b] } = await lobby(60, 2), picks = new Map([[a.s.charId, PICK], [b.s.charId, PICK]]); startFdRun(world, [a.s, b.s], id, 1, prac, picks); await tick(world, [a, b], 3); assert.equal(of(b, a).job, 'mage', t); assert.equal(of(b, a).equip.weapon, SPEAR, t);
    leaveFd(world, a.s); await tick(world, [a, b], 3); real(b, a, t); real(a, a, t); assert.equal(of(a, b).job, 'mage', '中の 人は まだ');
    let n = parties(b).length; await tick(world, [a, b], 60); assert.equal(parties(b).length, n, `${t} 毎こまに 送らない`);
    leaveFd(world, b.s); await tick(world, [a, b], 3); real(a, b, t);
    // 同じ こまに 2人が 出ても 1回
    startFdRun(world, [a.s, b.s], id, 1, prac, picks); await tick(world, [a, b], 3); n = parties(a).length; leaveFd(world, a.s); leaveFd(world, b.s); await tick(world, [a, b], 60); real(a, b, t); real(b, a, t); assert.equal(parties(a).length, n + 1, t);
  }
  // 戦いの とちゅうで 部屋の 外へ → 終わって はずれた 時に
  const { world, bots: [a, b] } = await lobby(61, 2); startFdRun(world, [a.s, b.s], 'chase', 1, false, new Map([[a.s.charId, PICK]])); await tick(world, [a, b], 3); startFixedBattle(world, a.s, [a.s, b.s], fdEnc(1, true), {}); const x = [...world.battles.values()][0];
  leaveFd(world, a.s); await tick(world, [a, b], 2); assert.ok(a.s.char[KIT]); x.battle.endBattle({ outcome: 'win' }); x.battle.over = true; await tick(world, [a, b], 5); assert.ok(!a.s.char[KIT]); real(b, a, '戦いの 後');
});

test('冒険の 間の「全部今の装備と同じにする」: 装備を 選んだ 人は 断る（見た目装備は 消えない）。職業だけ 選んだ 人・広間では できる', async () => {
  const L = { weapon: 'none', head: firstOf('head') }, run = async (pick) => {
    const { world, bots: [a, b] } = await lobby(62, 2), c = a.s.char; c.lookEquip = { ...L }; startFdRun(world, [a.s, b.s], 'chase', 1, false, new Map([[a.s.charId, pick]])); await tick(world, [a, b], 3);
    const all = () => { a.s.busy = null; const n = a.msgs.length; a.send({ t: 'menu', action: 'lookEquip', who: 'self', slot: 'all', id: null }); return a.msgs.slice(n).find((q) => q.t === 'menuRes'); }; return { world, a, c, all };
  };
  const x = await run(PICK), r = x.all(); assert.ok(!r.ok && r.text.includes('広間へ出ると')); assert.deepEqual(x.c.lookEquip, L); leaveFd(x.world, x.a.s); assert.ok(x.all().ok); assert.ok(!Object.keys(x.c.lookEquip || {}).length);
  const y = await run({ j: 'mage', e: {} }); assert.ok(y.all().ok); assert.ok(!Object.keys(y.c.lookEquip || {}).length);
});

