// 第71回: 技の メニューの 見なおし その2（家族の ねがい。docs/plan-r69-skill-menu.md の 第71回）
//   A. お気に入りの ならびかえで 技の 効果を 見せる（skillCardInfo）
//   B. お気に入りの オンオフを コマンドで おした ときにも（フィールドの 回復・回復以外の 小さな まど・戦いの ☆と「Y：お気に入り」）
//   C. 「オートで使う技」（autoOff）と「命令で出す技」（cmdOff）を 分けた。前の autoOff は cmdOff に うつす
//   D. メニューの 合体技の 名前は ふつうの 技と おなじ 大きさ
//   E. 覚えた技: 2列の わく・種類で見る／職業で見る・L・R で タブ・Y で 見方。えらんだ あとも カーソルは おなじ 技
//      （第119回 R6・R9 で「職業で見る」は 呪文・技・作戦の 画面から なくし、learnedJobTabs・LEARN_VIEWS も けした。種類ごとの タブ だけ）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOB_MAX_LEVEL } from '../public/js/shared/data/jobs.js';
import { cmdOffList, migrateCmdOff, migrateCmdOffAll, fixCmdOff, sameNameOff, toggleOffList } from '../public/js/shared/cmd-off.js';
import * as skillView from '../public/js/shared/skill-view.js';
const { learnedKindTabs, pickLearnTab, nextLearnTab } = skillView;
import { favSection, sortByStdPower } from '../public/js/shared/skill-sort.js';
import { Battle, allyFromCharacter, pub } from '../public/js/shared/battle.js';
import { decideAlly } from '../public/js/shared/ai.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { recruitNpc } from '../public/js/shared/world/party.js';
import { newCharacter, gainExp, expForLevel, learnedAbilities } from '../public/js/shared/stats.js';
import { abilityFor } from '../public/js/shared/ability-label.js';
import { skillCardInfo, skillPowerLine, favKeyHint } from '../public/js/client/ui/skillinfo.js';
import { Bot } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const lastMenu = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();

async function hero(job = 'priest', level = 30) {
  const world = new GameWorld({ offline: true, rng: makeRng(71), rateLimit: false });
  const bot = new Bot(world, 'ナナ');
  await bot.login();
  await bot.createAndPlay(job);
  await bot.settle();
  gainExp(bot.s.char, expForLevel(level) - bot.s.char.exp);
  return { world, bot, s: bot.s, c: bot.s.char };
}

// ───────────── C. autoOff と cmdOff ─────────────
// 第118回 R2（M4。家族の 答え）: 2つを 1つの「使わない 技」に まとめた（オフ ＝ オートでも 命令でも 出ない）。
//   キーは のこし、いつも 同じ 中み。前の セーブは、どちらかで オフ だった 技を オフに する（test/trim-r118b.test.js も）
test('使わない技: autoOff と cmdOff を あわせる（どちらかで オフ ＝ オフ）。そろえるのは 1回だけ', () => {
  assert.deepEqual(cmdOffList({ autoOff: ['mera'] }), ['mera']);
  assert.deepEqual(cmdOffList({ autoOff: ['mera'], cmdOff: [] }), ['mera'], '第118回: 空の cmdOff でも autoOff の 技は 出さない');
  assert.deepEqual(cmdOffList({ autoOff: ['mera'], cmdOff: ['hyado'] }), ['mera', 'hyado']);
  assert.deepEqual(cmdOffList({}), []);
  const c = { autoOff: ['mera', 'hyado'] };
  assert.equal(migrateCmdOff(c), true);
  assert.deepEqual(c.cmdOff, ['mera', 'hyado']);
  assert.deepEqual(c.autoOff, ['mera', 'hyado'], 'autoOff は その まま');
  assert.equal(migrateCmdOff(c), false, '2回めは なにも しない');
  const mix = { autoOff: ['mera'], cmdOff: ['hoimi'] };
  assert.equal(migrateCmdOff(mix), true);
  assert.deepEqual(mix.autoOff, ['mera', 'hoimi']);
  assert.deepEqual(mix.cmdOff, ['mera', 'hoimi']);
  const none = {};
  assert.equal(migrateCmdOff(none), false);
  assert.ok(!('cmdOff' in none), '使わない技の ない 人には 何も 足さない');
  // 仲間・あずかり所も
  const me = { autoOff: ['io'], companions: [{ key: 'a', char: { cmdOff: ['gira'] } }, { key: 'b', char: {} }], storage: [{ key: 'm1', char: { autoOff: ['mera'] } }] };
  migrateCmdOffAll(me);
  assert.deepEqual(me.cmdOff, ['io']);
  assert.deepEqual(me.companions[0].char.autoOff, ['gira'], '命令だけ オフ だった 技も オートで 使わない');
  assert.equal(me.companions[1].char.cmdOff, undefined);
  assert.deepEqual(me.storage[0].char.cmdOff, ['mera']);
  // かえる 前: 2つを そろえる（空でも cmdOff は 配列）
  assert.deepEqual(fixCmdOff({}).cmdOff, []);
  assert.deepEqual(fixCmdOff({ autoOff: ['mera'] }).cmdOff, ['mera']);
});

test('cmdOff: 切り替え（同じ 名前の 技も 一緒・覚えていない 技は だめ）', () => {
  const learned = ['hp_zaoriku', 'dz_zaoriku', 'hoimi'];
  assert.equal(ABILITIES.hp_zaoriku.name, ABILITIES.dz_zaoriku.name);
  assert.deepEqual(toggleOffList([], learned, 'off', 'hp_zaoriku').sort(), ['dz_zaoriku', 'hp_zaoriku']);
  assert.deepEqual(toggleOffList(['dz_zaoriku', 'hp_zaoriku', 'hoimi'], learned, 'on', 'dz_zaoriku'), ['hoimi']);
  assert.deepEqual(toggleOffList(['hoimi'], learned, 'all'), []);
  assert.equal(toggleOffList([], learned, 'off', 'mera'), null, '覚えていない');
  assert.equal(toggleOffList([], learned, 'off', 'nothing_x'), null);
  assert.equal(toggleOffList([], learned, 'flip', 'hoimi'), null);
  assert.deepEqual(sameNameOff(['hp_zaoriku'], learned).sort(), ['dz_zaoriku', 'hp_zaoriku']);
});

test('サーバーの cmdSkill・autoSkill: on・off・all。どちらも 同じ「使わない技」を かえる。主人公も 仲間も。パーティーの 情報にも のる', async () => {
  const { world, bot, s, c } = await hero('mage', 20);
  c.jobs.mage = { lv: 6, b: 999 };
  assert.ok(learnedAbilities(c).includes('mera') && learnedAbilities(c).includes('hyado'));
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'self', id: 'mera', op: 'off' });
  assert.equal(lastMenu(bot).ok, true);
  assert.deepEqual(c.cmdOff, ['mera']);
  assert.deepEqual(c.autoOff, ['mera'], 'オートでも 使わない');
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', id: 'hyado', op: 'off' });
  assert.deepEqual(c.autoOff, ['mera', 'hyado']);
  assert.deepEqual(c.cmdOff, ['mera', 'hyado'], '命令の 一覧にも 出ない');
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'self', id: 'not_a_skill', op: 'off' });
  assert.equal(lastMenu(bot).ok, false);
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'self', id: 'mera', op: 'on' });
  assert.deepEqual(c.cmdOff, ['hyado']);
  assert.deepEqual(c.autoOff, ['hyado']);
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'self', op: 'all' });
  assert.equal(lastMenu(bot).ok, true);
  assert.match(lastMenu(bot).text, /どの技も使う/);
  assert.deepEqual(c.cmdOff, [], '空でも 配列で 残す');
  assert.equal(c.autoOff, undefined);
  // 仲間
  recruitNpc(world, s, 'npc_mina', { force: true });
  await bot.settle();
  const mina = c.companions.find((e) => e.key === 'npc_mina').char;
  const id = learnedAbilities(mina).find((x) => !ABILITIES[x].fieldOnly);
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'npc_mina', id, op: 'off' });
  assert.equal(lastMenu(bot).ok, true);
  assert.deepEqual(mina.cmdOff, [id]);
  assert.deepEqual(mina.autoOff, [id]);
  const info = (bot.party?.supports || []).find((x) => x.key === 'npc_mina');
  assert.deepEqual(info?.cmdOff, [id], 'クライアントに とどく');
  assert.deepEqual(info?.autoOff, [id]);
  assert.deepEqual(allyFromCharacter(mina).cmdOff, [id]);
  assert.deepEqual(allyFromCharacter(mina).autoOff, [id]);
  bot.send({ t: 'menu', action: 'autoSkill', key: 'npc_mina', op: 'all' });
  assert.deepEqual(mina.cmdOff, []);
});

test('うつしかえ: 前の セーブ（autoOff だけ・cmdOff だけ）は ロードで どちらにも 入る', async () => {
  const { world, bot, c } = await hero('mage', 12);
  c.autoOff = ['mera'];
  c.cmdOff = ['hyado'];
  // もう一度 遊ぶ（ロード。world.js の normalizeChar）
  const bot2 = new Bot(world, 'ナナ2');
  await bot2.login();
  bot2.send({ t: 'play', id: c.id });
  await bot2.settle();
  assert.deepEqual(c.cmdOff, ['mera', 'hyado']);
  assert.deepEqual(c.autoOff, ['mera', 'hyado']);
  // あとから「使う」に もどすと、どちらも もどる
  bot2.send({ t: 'menu', action: 'autoSkill', key: 'self', id: 'mera', op: 'on' });
  assert.deepEqual(c.autoOff, ['hyado']);
  assert.deepEqual(c.cmdOff, ['hyado']);
  assert.ok(bot);
});

test('戦い: 使わない技は 命令の 一覧からも のぞく・AIも 使わない（前の セーブで cmdOff だけでも）', () => {
  const c = newCharacter({ id: 'p', name: 'テスト', look: {}, job: 'priest' });
  gainExp(c, expForLevel(30) - c.exp);
  c.jobs.priest = { lv: JOB_MAX_LEVEL, b: 999 };
  const heals = learnedAbilities(c).filter((id) => ABILITIES[id]?.effect?.type === 'heal');
  assert.ok(heals.length >= 1);
  const mk = (i) => {
    const b = new Battle({ rng: makeRng(i), allies: [{ char: c, auto: true }, { char: { ...c, name: 'けが人' }, auto: true, kind: 'support' }], enemies: ['pururin'], canFlee: false });
    b.allies[1].hp = 1;
    return b;
  };
  for (const [cmdOff, autoOff] of [[heals.slice(), []], [[], heals.slice()]]) {
    c.cmdOff = cmdOff;
    c.autoOff = autoOff;
    const b0 = mk(1);
    assert.deepEqual([...pub(b0.allies[0]).cmdOff].sort(), [...heals].sort(), 'クライアントに とどく');
    assert.deepEqual([...pub(b0.allies[0]).autoOff].sort(), [...heals].sort());
    for (let i = 0; i < 20; i++) {
      const b = mk(i);
      const cmd = decideAlly(b, b.allies[0]);
      assert.ok(!(cmd.type === 'ability' && heals.includes(cmd.id)), JSON.stringify(cmd));
    }
  }
  // 使う に もどすと オートで 回復を 使う
  c.cmdOff = [];
  c.autoOff = [];
  let used = false;
  for (let i = 0; i < 20 && !used; i++) {
    const b = mk(i);
    assert.equal(pub(b.allies[0]).cmdOff, undefined);
    const cmd = decideAlly(b, b.allies[0]);
    if (cmd.type === 'ability' && heals.includes(cmd.id)) used = true;
  }
  assert.ok(used, 'オートでは 回復を 使う');
  // 画面: openCommand は cmdOff を 見る（autoOff と 同じ 中み）
  const bs = src('js/client/battle.js');
  const open = bs.slice(bs.indexOf('  openCommand() {'), bs.indexOf('  showMenu('));
  assert.match(open, /const off = new Set\(a\.cmdOff \|\| \[\]\);/);
});

test('作戦: 技の 画面は 1まい（使う技を選ぶ）。せつめいも 1つ', () => {
  const m = src('js/client/ui/menu.js');
  const tac = m.slice(m.indexOf('  tacticsView(active) {'), m.indexOf('  autoSkillsView(key) {'));
  assert.ok(tac.includes("label: '使う技を選ぶ', value: 'skills'"));
  assert.ok(!tac.includes('命令で出す技を選ぶ') && !tac.includes('オートで使う技を選ぶ'));
  assert.doesNotMatch(m, /cmdSkillsView/);
  assert.match(tac, /使わない技は、オートでも、自分で選ぶ時の技の一覧にも出ない/);
  const view = m.slice(m.indexOf('  skillOffView(key'), m.indexOf('  // ───── クエスト ─────'));
  // 第111回 A班: 全部使わない を 足した（今 見えて いる タブの 技 ぜんぶ）
  assert.ok(view.includes("yes: '使う', no: '使わない', all: '全部使う', none: '全部使わない', action: 'autoSkill', field: 'autoOff'"));
  assert.ok(!view.includes("action: 'cmdSkill'"));
});

// ───────────── B・C. 呪文・技の メニューの 小さな まど ─────────────
// 第118回 R2（M4）: 「命令の一覧に出さない／出す」は「戦いで使わない／使う」（使わない技は 1つ）
test('呪文・技の メニュー: 選ぶと「使う」→ お気に入り → 戦いで使わない／使う → やめる（回復・回復以外・覚えた技・お気に入り）', () => {
  const m = src('js/client/ui/menu.js');
  const ask = m.slice(m.indexOf('  skillAsk(c, id'), m.indexOf('  doSkillAct('));
  const order = ["value: 'use'", 'items.push(...pre)', "value: fav ? 'remove' : 'add'", "value: 'cmd'", "label: 'やめる'"].map((w) => ask.indexOf(w));
  assert.ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), `じゅん ${order}`);
  assert.match(ask, /label: `使う（\$\{use\.why\}）`, value: 'use', disabled: true/, '使えない ときは うすく・わけ');
  assert.match(ask, /hidden \? '戦いで使う' : '戦いで使わない'/);
  const sk = m.slice(m.indexOf('  skillsView(active, who'), m.indexOf('  sendFavOrder('));
  // 回復・回復以外: 使えない 技も えらべる（disabled に しない）・いちばん 上は 使う
  const now = sk.slice(sk.indexOf("if (mode === 'heal' || mode === 'other') {"), sk.indexOf("if (mode === 'combo') {"));
  assert.doesNotMatch(now, /disabled: !x\.ok/);
  assert.match(now, /this\.skillAsk\(c, it\.value, \{ use: \{ ok: !!x\?\.ok/);
  // お気に入り: 動かす が 先
  const fav = sk.slice(sk.indexOf("if (mode === 'fav') {"), sk.indexOf("if (mode === 'dual') {"));
  assert.match(fav, /this\.skillAsk\(c, it\.value, \{ pre: \[\{ label: '動かす', value: 'move' \}\] \}\)/);
  // 覚えた技
  assert.match(sk, /this\.skillAsk\(c, it\.value, \{ use: a\.field && !locked \? \{ ok: true \} : null \}\)/);
  // 使わない しるし
  assert.match(sk, /<span class="tag cmdhide">使わない<\/span>/);
  // 切りかえは サーバーの autoSkill（第118回: cmdSkill と 同じ「使わない技」）
  assert.match(m, /action: 'autoSkill', key, id, op: hide \? 'off' : 'on'/);
});

test('戦い: ☆お気に入りの 下に「Y：お気に入り」「長おし：お気に入り」。せつめいは ★の とき「外す」', () => {
  assert.equal(favKeyHint(false, false), 'Y：お気に入り');
  assert.equal(favKeyHint(true, false), '長おし：お気に入り');
  assert.equal(favKeyHint(true, true), '長おし：外す');
  const b = src('js/client/battle.js');
  // 第131回 R131U: ★お気に入りの 一覧では「・並び替え」も
  assert.match(b, /el\('div', \{ class: 'favkey', text: favKeyHint\(this\.touchUi\(\), on, cur\.id === 'fav'\) \}\)/);
  assert.equal(favKeyHint(true, true, true), '長おし：外す・並び替え');
  assert.match(b, /tapConfirm/, 'タップ 1回め せつめい・2回め 使う は その まま');
  assert.match(src('js/client/ui/r69-css.js'), /\.b-info \.favwrap \{ float: right;/);
});

// ───────────── A. お気に入りの せつめい ─────────────
test('お気に入りの 並びかえ: 選んでいる 技（つかんでいる 技）の 種類・MP・相手・威力・せつめい', () => {
  const c = newCharacter({ id: 'p', name: 'テスト', look: {}, job: 'mage' });
  gainExp(c, expForLevel(20) - c.exp);
  const x = skillCardInfo('mera', c);
  assert.match(x.head, /^【.*炎.*】MP\d+・/);
  assert.equal(x.pow, skillPowerLine('mera', c));
  assert.equal(x.desc, abilityFor('mera', c).desc);
  assert.equal(skillCardInfo('nothing_x', c), null);
  const m = src('js/client/ui/menu.js');
  const fav = m.slice(m.indexOf("    if (mode === 'fav') {"), m.indexOf("    if (mode === 'dual') {"));
  assert.match(fav, /showInfo\(grab \? grab\.ids\[grab\.pos\] : m\.current\?\.value\)/);
  assert.match(fav, /onMove: \(it\) => showInfo\(it\?\.value\)/);
  // 見出しの せつめいの まどは 2行まで（つかんでいる 間は 1行。スマホの ▲▼◀▶ が 入るように）
  const css = src('js/client/ui/r69-css.js');
  assert.match(css, /\.fav-info \.fi-d \{[^}]*-webkit-line-clamp: 2/);
  assert.match(css, /\.fav-grabbing \.fav-info \.fi-d \{ -webkit-line-clamp: 1; \}/);
});

// ───────────── D. 合体技 ─────────────
test('メニューの 合体技: 名前は 普通の 技の 行と おなじ 大きさ（戦いの コマンドは 大きい まま）', () => {
  const fx = src('js/client/render/dualfx.js');
  assert.match(fx, /\.menu \.item\.sk-row\.dual-row \.dual-nm \{ flex-basis: 100%; color: inherit; \}/);
  assert.doesNotMatch(fx, /\.menu \.item\.sk-row\.dual-row[^{]*\{[^}]*font-size/);
  assert.match(fx, /\.b-cmd \.menu \.item\.k-dualopt \.dual-nm \{ font-size: 1\.3em/);
});

// ───────────── E. 覚えた技の 見方 ─────────────
test('覚えた技（種類で見る）: 呪文 → 特技、中は 戦いと おなじ 種類（★なし・空は 出さない）・弱い じゅん', () => {
  const c = newCharacter({ id: 'p', name: 'テスト', look: {}, job: 'mage' });
  gainExp(c, expForLevel(40) - c.exp);
  c.jobs.mage = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.priest = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.warrior = { lv: JOB_MAX_LEVEL, b: 999 };
  const ids = learnedAbilities(c);
  const abs = (id) => abilityFor(id, c);
  const tabs = learnedKindTabs(ids, { abs, job: c.job });
  assert.ok(tabs.length > 3);
  assert.ok(!tabs.some((t) => t.id === 'fav'));
  const firstSkill = tabs.findIndex((t) => t.sec === 'skill');
  assert.ok(firstSkill > 0 && tabs.slice(firstSkill).every((t) => t.sec === 'skill'), '呪文の タブが 先');
  for (const t of tabs) {
    assert.ok(t.ids.length, t.key);
    assert.equal(t.key, `${t.sec}:${t.id}`);
    assert.deepEqual(t.ids, sortByStdPower(t.ids), `${t.key} は 弱い じゅん`);
    for (const id of t.ids) assert.equal(favSection(abs(id)) || 'skill', t.sec);
  }
  // ぜんぶの 技が どこかに（今の職業の タブは かさなっても よい）
  const all = new Set(tabs.filter((t) => t.id !== 'job').flatMap((t) => t.ids));
  assert.deepEqual([...all].sort(), [...ids].sort());
  // 前の タブ・ない ときは おなじ 呪文・特技の 1つめ・L・R は まわる
  assert.equal(pickLearnTab(tabs, tabs[2].key), tabs[2]);
  assert.equal(pickLearnTab(tabs, 'skill:nothing'), tabs[firstSkill]);
  assert.equal(pickLearnTab(tabs, null), tabs[0]);
  assert.equal(nextLearnTab(tabs, tabs[0].key, -1), tabs[tabs.length - 1]);
  assert.equal(nextLearnTab(tabs, tabs[0].key, 1), tabs[1]);
  // 第119回 R9: 見方の 名前（種類で見る・職業で見る）は もう ない
  assert.equal(skillView.LEARN_VIEWS, undefined);
});

// 第119回 R9（家族の 答え「職業で見る を なくす」）: 作戦の 画面からも なくし、learnedJobTabs は けした。
//   いくつもの 職業で 覚えた 技・ひらめきも、種類ごとの タブの どこかに 出る（前は 職業で見る の 職業の タブ・「そのほか」に 出た）
test('覚えた技（職業で見る は ない）: いくつもの 職業の 技・ひらめきも 種類ごとの タブの どこかに。弱い じゅん', () => {
  assert.equal(skillView.learnedJobTabs, undefined, 'learnedJobTabs は けした');
  const c = newCharacter({ id: 'p', name: 'テスト', look: {}, job: 'warrior' });
  gainExp(c, expForLevel(40) - c.exp);
  c.jobs.mage = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.priest = { lv: JOB_MAX_LEVEL, b: 999 };
  c.jobs.warrior = { lv: JOB_MAX_LEVEL, b: 999 };
  const hira = Object.keys(ABILITIES).find((id) => ABILITIES[id].hirameki && !learnedAbilities(c).includes(id));
  c.hirameki = [hira];
  const ids = learnedAbilities(c);
  assert.ok(ids.includes(hira));
  const abs = (id) => abilityFor(id, c);
  const tabs = learnedKindTabs(ids, { abs, job: c.job });
  assert.ok(!tabs.some((t) => String(t.key).startsWith('job:') && t.id !== 'job'), '職業の タブ（job:mage など）は ない');
  const flat = new Set(tabs.filter((t) => t.id !== 'job').flatMap((t) => t.ids));
  assert.deepEqual([...flat].sort(), [...ids].sort(), 'ぜんぶの 技（ひらめきも）が どこかに');
  for (const t of tabs) assert.deepEqual(t.ids, sortByStdPower(t.ids));
});

// 第119回 R6（家族の 声「職業はいらない」）: 呪文・技の 画面の 見方（職業で見る）と Y の 切りかえは なくした（種類で見る だけ）
test('覚えた技（画面）: 2列の わく・L・R で タブ・見方の 切りかえは ない・選んだ あとも カーソルは おなじ 技（つくりなおしは reSkills）', () => {
  const m = src('js/client/ui/menu.js');
  const sk = m.slice(m.indexOf('  skillsView(active, who'), m.indexOf('  sendFavOrder('));
  assert.match(sk, /m\.root\.classList\.add\('fav-grid', 'learn-grid'\)/);
  assert.match(sk, /onLR: \(d\) => goTab\(nextLearnTab\(tabs, cur\.key, d\)\)/);
  assert.doesNotMatch(sk, /onY: \(\) => setView|learnedJobTabs|LEARN_VIEWS/);
  assert.match(sk, /const view = 'kind';/);
  assert.match(sk, /localStorage|learnPref\(\)/);
  // カーソル: おぼえた 技から はじめる
  assert.match(sk, /this\.skFocus = \{ who, mode, id: it\.value \}/);
  assert.match(sk, /f\.who === who && f\.mode === mode \? items\.findIndex/);
  // お気に入り・命令の 一覧・使う の あとの つくりなおしは reSkills（いちばん 上に もどらない）
  assert.doesNotMatch(sk, /setTimeout\(\(\) => \{ if \(this\.root\) this\.focusSub\(this\.skillsView\(true, who\)\); \}/);
  const re = m.slice(m.indexOf('  reSkills(who, delay = 0) {'), m.indexOf('  learnPref() {'));
  assert.match(re, /this\.main\.scrollTop = top;/);
  assert.match(re, /this\.sub\?\.scrollToSel\(\);/);
  const lp = m.slice(m.indexOf('  learnPref() {'), m.indexOf('  sendFavOrder('));
  assert.match(lp, /try \{/);
  assert.match(lp, /kizuna_learnview/);
  // 前に「職業で見る」を おぼえて いた 機械は、読んだ 時に view を すてる（種類で見る に）
  assert.match(lp, /delete v\.view;/);
});
