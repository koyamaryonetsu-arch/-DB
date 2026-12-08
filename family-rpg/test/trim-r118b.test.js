// 第118回 R2: 戦いの 画面と 作戦を けずる・まとめる（家族の 答え。docs/plan-r118-trim.md）
//   K1 作戦「じゅもんせつやく」を なくす（6つ。前の セーブの nomp は MPせつやく）
//   M4 「オートで 使わない 技」と「命令の 一覧に 出さない 技」を 1つの「使わない 技」に（作戦の 画面は 1まい）
//   M5 ウェイトは はじめから ON（自分で 切りかえた 人だけ その 値）・ボスの 前ぶれ待ちは ウェイトに まとめる・家族で いっしょの 時
//   M6 合体技は タグ（空×2 など）を 見せず、いっしょに 出せる 人の 名前（「ソラ・ミーナと出せる」）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats, learnedAbilities } from '../public/js/shared/stats.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { Battle, allyFromCharacter, pub, waitOn } from '../public/js/shared/battle.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { TACTICS, TACTIC_ALIAS, normTactic, migrateTacticsAll, tacticsOf, isTactic } from '../public/js/shared/ai.js';
import { offList, setOffList, migrateCmdOff } from '../public/js/shared/cmd-off.js';
import { DUAL_TECHS, DUAL_ORDER, dualMateNames, dualMateText, dualOptions } from '../public/js/shared/data/dual.js';
import { jobsWithTag } from '../public/js/shared/data/job-tags.js';
import { dualInfo } from '../public/js/client/battle-dual.js';
import { DAY_MS } from '../public/js/shared/world/clock.js';
import { checkText } from '../tools/kanji-check.mjs';
import { Bot, tickN } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
const lastRes = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();
const textOk = (t) => assert.deepEqual(checkText(t).filter((p) => p.kind !== 'kana'), [], t);

async function hero(name = 'ナナ', job = 'priest', seed = 118) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, name);
  await bot.login();
  await bot.createAndPlay(job);
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(30) - c.exp);
  c.hp = computeStats(c).maxHp;
  world.sendSelf(bot.s);
  return { world, bot, c };
}
async function reload(world, c, name = 'もう一度') {
  const bot2 = new Bot(world, name);
  await bot2.login();
  bot2.send({ t: 'play', id: c.id });
  await bot2.settle();
  return bot2;
}
function fieldBattle(world, bot, id = 'r118b') {
  bot.s.map = 'overworld';
  bot.s.x = FIELD.x;
  bot.s.y = FIELD.y;
  const ctx = startFieldBattle(world, bot.s, { id, sp: 'golem', group: ['golem'], zone: 'outskirts', table: 'outskirts', busy: false });
  for (const e of ctx.battle.enemies) { e.atk = 1; e.hp = e.maxHp = 99999; }
  return ctx;
}

// ───────────── K1 じゅもんせつやく ─────────────
test('K1: 作戦は 6つ（じゅもんせつやく なし）。nomp は MPせつやく に 読みかえる', () => {
  assert.deepEqual(Object.keys(TACTICS), ['balanced', 'aggressive', 'heal', 'variety', 'savemp', 'manual']);
  assert.equal(Object.values(TACTICS).some((x) => x.name === 'じゅもんせつやく'), false);
  assert.equal(TACTIC_ALIAS.nomp, 'savemp');
  assert.equal(normTactic('nomp'), 'savemp');
  assert.equal(normTactic('heal'), 'heal');
  assert.equal(isTactic('nomp'), false, '新しく えらぶ ことは できない');
  assert.equal(tacticsOf({ tactics: 'nomp' }), TACTICS.savemp);
  // 仲間・あずかり所も
  const c = { tactics: 'nomp', companions: [{ key: 'a', char: { tactics: 'nomp' } }, { key: 'b', char: { tactics: 'heal' } }], storage: [{ key: 'm', char: { tactics: 'nomp' } }] };
  assert.equal(migrateTacticsAll(c), 3);
  assert.equal(c.tactics, 'savemp');
  assert.equal(c.companions[0].char.tactics, 'savemp');
  assert.equal(c.companions[1].char.tactics, 'heal');
  assert.equal(c.storage[0].char.tactics, 'savemp');
  assert.equal(migrateTacticsAll(c), 0, '2回めは なにも しない');
  // 戦いの 中の すがた（ロード 前の キャラでも）
  const a = allyFromCharacter({ name: 'テスト', job: 'warrior', level: 10, jobs: { warrior: { lv: 1, b: 0 } }, equip: {}, tactics: 'nomp' }, { kind: 'support', auto: true });
  assert.equal(a.tactics, 'savemp');
  // 戦いの 中の 作戦の 切りかえ・メニューの 一覧は TACTICS から 作る（6つ。自分は めいれいさせろ なし）
  assert.match(src('js/client/battle.js'), /Object\.entries\(TACTICS\)\.filter\(\(\[k\]\) => !self \|\| k !== 'manual'\)/);
  assert.match(src('js/client/ui/menu.js'), /Object\.entries\(TACTICS\)\.filter\(\(\[k\]\) => v\.key !== 'self' \|\| k !== 'manual'\)/);
  assert.doesNotMatch(src('js/client/ui/menu.js') + src('js/client/battle.js') + src('js/client/battle-pad.js'), /じゅもんせつやく|nomp/);
});

test('K1: 前の セーブ（じゅもんせつやく の 人と 仲間）は ロードで MPせつやく に なる', async () => {
  const { world, bot, c } = await hero('ルル', 'mage', 1181);
  bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: 'npc_gard' });
  await bot.settle();
  c.tactics = 'nomp';
  const gard = c.companions.find((e) => e.key === 'npc_gard');
  assert.ok(gard);
  gard.char.tactics = 'nomp';
  const bot2 = await reload(world, c);
  assert.equal(c.tactics, 'savemp');
  assert.equal(gard.char.tactics, 'savemp');
  assert.equal(bot2.party?.supports?.find((x) => x.key === 'npc_gard')?.tactics, 'savemp', '画面にも');
  // メニューから nomp は えらべない
  bot2.send({ t: 'menu', action: 'tactics', key: 'self', tactics: 'nomp' });
  assert.equal(lastRes(bot2).ok, false);
});

// ───────────── M4 使わない 技 ─────────────
test('M4: 使わない技は 1つ（autoOff と cmdOff を あわせる・いつも 同じ 中み）', () => {
  assert.deepEqual(offList({ autoOff: ['mera'], cmdOff: ['hoimi', 'mera'] }), ['mera', 'hoimi']);
  assert.deepEqual(offList({ cmdOff: ['hoimi'] }), ['hoimi'], '命令だけ オフ だった 技も');
  const c = {};
  setOffList(c, ['mera']);
  assert.deepEqual(c.autoOff, ['mera']);
  assert.deepEqual(c.cmdOff, ['mera']);
  setOffList(c, []);
  assert.equal(c.autoOff, undefined);
  assert.deepEqual(c.cmdOff, []);
  const old = { autoOff: ['mera'], cmdOff: ['hyado'] };
  assert.equal(migrateCmdOff(old), true);
  assert.deepEqual(old.autoOff, old.cmdOff);
});

test('M4: 作戦の 画面は 1まい・戦いの 中の 切りかえ（L2・R2・O キー・タッチの ボタン）は 1つの しるし・★お気に入りの 動きは そのまま', () => {
  const m = src('js/client/ui/menu.js');
  const tac = m.slice(m.indexOf('  tacticsView(active) {'), m.indexOf('  autoSkillsView(key) {'));
  assert.ok(tac.includes("label: '使う技を選ぶ', value: 'skills'"));
  assert.ok(!/label: '(命令で出す技を選ぶ|オートで使う技を選ぶ)'/.test(tac));
  const view = m.slice(m.indexOf('  skillOffView(key'), m.indexOf('  // ───── クエスト ─────'));
  // 全部オン／オフ・種類ごと・タブ
  for (const w of ["value: '__allOn'", "value: '__allOff'", "value: '__kind'", "value: '__tabOn'", "value: '__tabOff'"]) assert.ok(view.includes(w), w);
  assert.match(view, /const off = new Set\(offList\(c\)\);/);
  // 画面の キャラも 2つの キーを いっしょに
  const loc = m.slice(m.indexOf('  setOffLocal(key, field, list) {'), m.indexOf('  skillAsk('));
  assert.match(loc, /src\.autoOff = list\.slice\(\);/);
  assert.match(loc, /src\.cmdOff = list\.slice\(\);/);
  // 戦いの 中: 切りかえは 前と 同じ 道（L2・R2・O・ボタン）。印は 1つ。命令の 一覧（cmdOff）も いっしょ
  const b = src('js/client/battle.js');
  const menu = b.slice(b.indexOf('  abilityMenu(ids, page'), b.indexOf('  // 第35回: まえに 見た タブ'));
  assert.match(menu, /this\.menu\.onWide = \(\) => toggleAuto\(this\.menu\?\.current\);/);
  assert.match(menu, /this\.menu\.onToggle = \(it\) => toggleAuto\(it\);/);
  const tog = b.slice(b.indexOf('  toggleAutoOff(a, id) {'), b.indexOf('  abilityMenu(ids, page'));
  assert.match(tog, /a\.cmdOff = next\.slice\(\);/);
  assert.match(b, /c\.cmdOff = c\.autoOff\.slice\(\);/);
  // ★お気に入り: 前と 同じ（コマンドの 一覧は 使わない 技を のぞいた 中から タブを 作る・お気に入りは favs）
  const open = b.slice(b.indexOf('  openCommand() {'), b.indexOf('  showMenu('));
  assert.match(open, /const off = new Set\(a\.cmdOff \|\| \[\]\);/);
  assert.match(menu, /skillTabs\(ids, \{ abs: \(id\) => abilityFor\(id, a\), job: pc\.job, favs: this\.favsOf\(a\) \}\)/);
  // 文字
  for (const t of ['使う技を選ぶ', '戦いで使う', '戦いで使わない', '今は、戦いで使わない技にしている（オートでも、自分で選ぶ時も出ない）。']) textOk(t);
});

test('M4: サーバー: どちらの 切りかえでも 両方 かわる・戦いの 中の 切りかえは つぎの 命令の 一覧にも・お気に入りは そのまま', { timeout: 60000 }, async () => {
  const { world, bot, c } = await hero('ミオ', 'priest', 1182);
  c.jobs.priest = { lv: 20, b: 999 };
  const learned = learnedAbilities(c).filter((id) => ABILITIES[id] && !ABILITIES[id].fieldOnly && !ABILITIES[id].hidden);
  const [x, y] = learned;
  assert.ok(x && y);
  bot.send({ t: 'menu', action: 'favorite', who: 'self', id: x, op: 'add' });
  const favs = (c.favorites || []).slice();
  assert.ok(favs.includes(x));
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', id: x, op: 'off' });
  assert.equal(lastRes(bot).ok, true);
  assert.ok(c.autoOff.includes(x) && c.cmdOff.includes(x));
  assert.deepEqual(c.favorites, favs, 'お気に入りは かわらない');
  const ctx = fieldBattle(world, bot);
  bot.queue = [];
  const me = ctx.battle.allies.find((a) => a.kind === 'player');
  assert.ok(me.autoOff.includes(x) && me.cmdOff.includes(x), 'オートでも 命令でも 出ない');
  assert.ok(pub(me).cmdOff.includes(x));
  assert.ok(me.favs.includes(x), '戦いの お気に入りの 記録も そのまま');
  // 戦いの 中で y を 使わない に
  bot.send({ t: 'battle', actor: me.id, autoOff: { id: y, op: 'off' } });
  assert.equal(lastRes(bot).ok, true);
  assert.ok(me.cmdOff.includes(y) && me.autoOff.includes(y));
  assert.ok(c.cmdOff.includes(y) && c.autoOff.includes(y));
  assert.match(lastRes(bot).text, /を使わない。$/);
  textOk(lastRes(bot).text);
  bot.send({ t: 'battle', actor: me.id, autoOff: { id: x, op: 'on' } });
  assert.ok(!me.cmdOff.includes(x) && !c.autoOff.includes(x) && !c.cmdOff.includes(x));
});

// ───────────── M5 ウェイト ─────────────
test('M5: ウェイトは はじめから ON（新しい キャラ・まだ 切りかえて いない 前の セーブ）。設定で OFF に すると その まま', async () => {
  assert.equal(waitOn(undefined), true);
  assert.equal(waitOn({}), true);
  assert.equal(waitOn({ wait: false }), true, '前の セーブの OFF は さわって いない あつかい');
  assert.equal(waitOn({ wait: false, waitSet: true }), false);
  assert.equal(waitOn({ wait: true, waitSet: true }), true);
  const { world, bot, c } = await hero('ユウ', 'warrior', 1183);
  assert.equal(c.battleSettings.wait, true, '新しい キャラ');
  assert.ok(!c.battleSettings.waitSet);
  // 前の セーブ（wait: false。自分で 切りかえた しるし なし）
  c.battleSettings = { speed: 1, wait: false, auto: false };
  let bot2 = await reload(world, c);
  assert.equal(c.battleSettings.wait, true);
  // ほかの 設定を かえても ウェイトは かわらない（クライアントは 今の 値を おくる）
  bot2.send({ t: 'menu', action: 'settings', speed: 1, textSpeed: 1, wait: true, auto: false });
  assert.equal(c.battleSettings.wait, true);
  assert.ok(!c.battleSettings.waitSet);
  // 設定で OFF
  bot2.send({ t: 'menu', action: 'settings', wait: false });
  assert.equal(c.battleSettings.wait, false);
  assert.equal(c.battleSettings.waitSet, true);
  bot2 = await reload(world, c, 'さらに');
  assert.equal(c.battleSettings.wait, false, 'ロードしても OFF の まま');
  // また ON
  bot2.send({ t: 'menu', action: 'settings', wait: true });
  assert.equal(c.battleSettings.wait, true);
  // 戦いは ウェイト（画面にも）
  const ctx = fieldBattle(world, bot2, 'r118w1');
  assert.equal(ctx.battle.wait, true);
  assert.equal(bot2.msgs.filter((m) => m.t === 'battleStart').pop().snap.wait, true, '画面にも');
  // 画面: 設定の 表示も waitOn
  const m = src('js/client/ui/menu.js');
  assert.match(m, /const wait = waitOn\(bs\);/);
  assert.match(m, /選ぶ間は止まる（ウェイト）：\$\{wait \? 'ON' : 'OFF'\}/);
  assert.ok(bot);
});

// 人が 動かす 味方 1人（パパ）と 自動の 仲間（ユイ）と 敵
//   第118回 R4（家族の 答え「家族では 止めない」）: 家族 2人の 戦いは ウェイトで 止まらなく なった ので、
//   ここは 1人で 遊ぶ 時（R2 の きまりが のこる 所）で ためす。家族の 時は test/trim-r118d.test.js
function multiBattle({ wait, tell = null } = {}) {
  const ch = (name, id) => ({ id, name, job: 'warrior', level: 20, jobs: { warrior: { lv: 1, b: 0 } }, equip: {}, hp: 200 });
  const b = new Battle({
    rng: makeRng(7), wait, canFlee: false,
    allies: [{ char: ch('パパ', 'p'), kind: 'player', controller: 's1', auto: false }, { char: ch('ユイ', 'y'), kind: 'support', controller: null, auto: true }],
    enemies: ['golem'],
  });
  b.flush();
  b.lock = 0;
  for (const e of b.enemies) e.atb = 0;
  b.tell = tell;
  return b;
}
function run(b, ms, step = 100) {
  const evs = [];
  for (let t = 0; t < ms; t += step) {
    b.queue = [];
    b.lock = 0;
    evs.push(...b.tick(step));
  }
  return evs;
}

test('M5: 1人で 遊ぶ 時（R4 から）: 自分が 選んで いる 間は みんな 止まる（仲間・敵も）', () => {
  const b = multiBattle({ wait: true });
  const [papa, yui] = b.allies;
  papa.atb = 100;
  papa.ready = true; // パパが 選んで いる
  yui.atb = 10;
  run(b, 3000);
  assert.equal(yui.atb, 10, '仲間の ゲージも 止まる');
  assert.ok(b.enemies.every((e) => e.atb === 0), '敵も 止まる');
  papa.ready = false;
  run(b, 500);
  assert.ok(yui.atb > 10 && b.enemies.some((e) => e.atb > 0), '選ぶと 進む');
  // ウェイト OFF: 選んで いる 間も 進む
  const f = multiBattle({ wait: false });
  f.allies[0].atb = 100;
  f.allies[0].ready = true;
  f.allies[1].atb = 10;
  const evs = run(f, 500);
  assert.ok(f.allies[1].atb > 10 && f.enemies.some((e) => e.atb > 0));
  assert.ok(!evs.some((e) => e.t === 'hold'));
});

test('M5: 1人で 遊ぶ 時の 前ぶれ待ちは ウェイトに まとめた（ウェイト ON は ウェイトで 止まる・OFF でも 前ぶれの 間は 同じに 止まる・20びょうで 流れない）', () => {
  // ウェイト ON: 待つ しるし（hold）は 出さない（ウェイトで 止まって いる）
  const w = multiBattle({ wait: true, tell: 'suck' });
  w.allies[0].atb = 100;
  w.allies[0].ready = true;
  const ew = run(w, 1000);
  assert.ok(!ew.some((e) => e.t === 'hold'));
  assert.ok(w.enemies.every((e) => e.atb === 0));
  // ウェイト OFF ＋ 前ぶれ: 選ぶまで みんな 止まる（「選ぶまで、待っているよ」）。25びょう たっても
  const o = multiBattle({ wait: false, tell: 'suck' });
  const [papa, yui] = o.allies;
  papa.atb = 100;
  papa.ready = true;
  yui.atb = 10;
  const eo = run(o, 25000, 500);
  assert.ok(eo.some((e) => e.t === 'hold' && e.on === true));
  assert.equal(yui.atb, 10);
  assert.ok(o.enemies.every((e) => e.atb === 0));
  papa.ready = false;
  const eo2 = run(o, 500);
  assert.ok(eo2.some((e) => e.t === 'hold' && e.on === false));
  assert.ok(o.enemies.some((e) => e.atb > 0));
  // しるしの ない 戦い・ウェイト OFF は 進む
  const n = multiBattle({ wait: false });
  n.allies[0].atb = 100;
  n.allies[0].ready = true;
  run(n, 500);
  assert.ok(n.enemies.some((e) => e.atb > 0));
  // 設定の 説明
  const m = src('js/client/ui/menu.js');
  assert.match(m, /ウェイトがONの時は、コマンドを選ぶ間は戦いの時間が止まる（初めはON）/);
  // 第118回 R4: 20びょうの かぎりは 家族の 戦い（fam）だけに もどした。1人の 時は かぎりなし
  assert.match(src('js/shared/battle-tell.js'), /if \(fam\) \{[\s\S]*TELL_HOLD_MAX[\s\S]*\} else \{[\s\S]*!b\.wait\) on = b\.humans\(\)/);
});

test('M5: 家族で いっしょ（サーバー）: リーダーの 設定は ウェイト ON でも、第118回 R4 から 家族の 時は 止めない（ユイが 選んで いる 間も パパは 進む）', { timeout: 60000 }, async () => {
  const t0 = Date.now();
  const world = new GameWorld({ offline: false, rng: makeRng(1184), checkPassword: () => true, rateLimit: false, now: () => 0.3 * DAY_MS + (Date.now() - t0) });
  const papa = new Bot(world, 'パパ');
  const kid = new Bot(world, 'ユイ');
  await papa.login();
  await kid.login();
  await papa.createAndPlay('warrior');
  await kid.createAndPlay('mage');
  await papa.settle();
  await kid.settle();
  papa.send({ t: 'party', action: 'invite', sid: kid.s.id });
  kid.send({ t: 'party', action: 'accept' });
  assert.equal(papa.party.members.length, 2);
  for (const x of [papa, kid]) { x.s.map = 'overworld'; x.s.x = FIELD.x; x.s.y = FIELD.y; }
  const ctx = fieldBattle(world, papa, 'r118m');
  papa.queue = [];
  kid.queue = [];
  const b = ctx.battle;
  assert.equal(b.wait, true, 'はじめから ウェイト');
  const pa = b.allies.find((a) => a.charId === papa.char.id);
  const ka = b.allies.find((a) => a.charId === kid.char.id);
  ka.atb = 100;
  ka.ready = true;
  pa.atb = 5;
  pa.ready = false;
  for (const e of b.enemies) e.atb = 0;
  await tickN(world, 10);
  assert.ok(pa.atb > 5, 'ユイが 選んで いる 間も パパは 進む（家族では 止めない）');
  assert.ok(b.enemies.some((e) => e.atb > 0), '敵も 進む');
});

// ───────────── M6 合体技 ─────────────
const sky = jobsWithTag('sky');
test('M6: 合体技は 出せる 人の 名前（今の パーティー）。出せない 時は 短く', () => {
  assert.ok(sky.length >= 2);
  const me = { id: 'me', name: 'ソラ', job: sky[0] };
  const mates = [{ id: 'a', name: 'ミーナ', job: sky[1] }, { id: 'b', name: 'ガルド', job: 'warrior' }, { id: 'c', name: 'リク', job: sky[0] }];
  assert.deepEqual(dualMateNames('dt_oozora', me, mates), ['ミーナ', 'リク']);
  assert.equal(dualMateText(dualMateNames('dt_oozora', me, mates)), 'ミーナ・リクと出せる');
  assert.deepEqual(dualMateNames('dt_oozora', me, [mates[1]]), []);
  assert.equal(dualMateText([]), '今の仲間では出せない');
  assert.deepEqual(dualMateNames('dt_oozora', { id: 'x', name: 'ガルド', job: 'warrior' }, mates), [], '自分が うけもてない');
  // MP は 見ない（顔ぶれ だけ）
  assert.deepEqual(dualMateNames('dt_oozora', { ...me, mp: 0 }, mates.map((x) => ({ ...x, mp: 0 }))), ['ミーナ', 'リク']);
  // 戦いの dualOptions と 同じ 人を 出す（MP が ある 時）
  const full = (x) => ({ ...x, alive: true, mp: 999, atb: 100, abilities: [], statuses: [] });
  const opts = dualOptions(full(me), mates.map(full), null).filter((o) => o.id === 'dt_oozora');
  assert.deepEqual([...new Set(opts.map((o) => o.partnerName))].sort(), ['ミーナ', 'リク'].sort());
  // 全部の 合体技で こわれない・文字の きまり
  for (const id of DUAL_ORDER) dualMateNames(id, me, mates);
  for (const t of ['ミーナ・リクと出せる', '今の仲間では出せない']) textOk(t);
  assert.ok(DUAL_TECHS.dt_oozora);
});

test('M6: 画面に タグ（空×2 など）を 出さない（呪文・技の 合体技・戦いの 説明・家族の 知らせ）。よやく・力あわせが乱れた は そのまま', () => {
  const m = src('js/client/ui/menu.js');
  const bd = src('js/client/battle-dual.js');
  for (const s of [m, bd, src('js/shared/world/family-board.js')]) assert.doesNotMatch(s, /dualNeedText|dualNeedLabel|必要なタグ/);
  // 戦いの 説明の まど（fake の 画面）
  const me = { id: 'me', name: 'ソラ', job: sky[0], alive: true };
  const a = { id: 'a', name: 'ミーナ', job: sky[1], alive: true };
  const r = { id: 'r', name: 'リク', job: sky[0], alive: true };
  const v = { c: new Map([[me.id, me], [a.id, a], [r.id, r]]), game: { me: {} }, myActor: me, dualUsed: null };
  const o1 = { id: 'dt_oozora', size: 2, partner: 'a', partners: ['a'], partnerName: 'ミーナ', mp: [10, 10], now: true };
  const o2 = { ...o1, partner: 'r', partners: ['r'], partnerName: 'リク', now: false };
  const t1 = dualInfo(v, o1, [o1, o2]);
  assert.match(t1, /ミーナ・リクと出せる/);
  assert.doesNotMatch(t1, /空|タグ|×/);
  assert.equal(t1.split('\n').length, 3, '3行まで');
  const t2 = dualInfo(v, o2);
  assert.match(t2, /リクと出せる（よやく）/, 'よやく は そのまま');
  for (const t of [t1, t2]) textOk(t.replace(/効果は？？？（一度使うと分かる）/, ''));
  // よやく・力あわせが乱れた は 今の まま（家族の 答え K10）
  assert.match(bd, /力あわせが乱れた！/);
  assert.match(m, /予約で待っている間にダメージを受けると、その人のゲージは半分からやり直し/);
  // 呪文・技の 合体技: 出せる 人の 名前
  assert.match(m, /dualMateText\(dualMateNames\(id, team\.me, team\.mates\)\)/);
});
