// 第114回 A1班: お気に入り 16こ（docs/plan-r114-skills-kanji.md の A1・「A1班の 実装メモ」）
//   ・職業ごとの セット（1セット 16こ・呪文と 特技 合わせて）。転職で 切りかわる・はじめての 職業は おすすめで うめる
//   ・上の 技を 覚えたら、同じ 系れつの 下の 技を 入れかえる（skill-line.js）
//   ・戦いの 技えらびは まず お気に入り・2まいめ「ほかの技」（client/battle.js）
//   ・前の セーブの お気に入りは 今の 職業の セット（16こを こえたら 前から 16こ）。サーバー（FileStorage）と ひとりモード（offline.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { JOBS, JOB_MAX_LEVEL, jobBattlesForLevel } from '../public/js/shared/data/jobs.js';
import { FAV_MAX, FAV_FULL_TEXT, FAV_FULL_TEXTS, favGroup, favLearned, favRecommend, favRepair, favSwitchJob, favSetOf } from '../public/js/shared/favorites.js';
import { skillSupersedes, sameSkillLine, lineTops } from '../public/js/shared/skill-line.js';
import { skillTabs, battleStartTab, otherStartTab, OTHER_PAGE_LABEL } from '../public/js/shared/skill-tabs.js';
import { upgradeSave } from '../public/js/shared/world/save.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { changeJob, gainJobBattles, learnedAbilities, gainExp, expForLevel } from '../public/js/shared/stats.js';
import { allyFromCharacter } from '../public/js/shared/battle.js';
import { makeOfflineStorage } from '../public/js/client/offline.js';
import { FileStorage } from '../server/storage.js';
import { checkText } from '../tools/kanji-check.mjs';
import { Bot } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');
const lastMenu = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();

// 職業レベルを 上げた キャラ（jobs: { 職業: Lv }）
function charWith(job, jobs, favorites) {
  const c = { id: 'c1', name: 'ミオ', job, jobSys: 2, level: 50, exp: 0, hp: 100, mp: 100, equip: {}, items: [], look: { body: 1 }, jobs: {} };
  for (const [j, lv] of Object.entries(jobs)) c.jobs[j] = { lv, b: jobBattlesForLevel(lv, JOBS[j].tier || 0) };
  if (favorites) c.favorites = favorites;
  return c;
}

// ───────────── 1. 数と 知らせ ─────────────
test('お気に入りは 1セット 16こ・いっぱいの 知らせ（新しい 漢字の 決まり）', () => {
  assert.equal(FAV_MAX, 16);
  // 第120回 R10: 呪文・技 それぞれ 16こ。FAV_FULL_TEXT は 技の ほうの 文（呪文は FAV_FULL_TEXTS.spell。test/fav-r120.test.js）
  assert.equal(FAV_FULL_TEXT, '技のお気に入りは16個まで。「お気に入り」のタブで、使わない技を外してから入れよう。');
  assert.doesNotMatch(FAV_FULL_TEXT, /\s/);
  // 小学校で 習う 漢字（個・外）は 漢字。まぜ書き なし
  assert.deepEqual(checkText(FAV_FULL_TEXT).filter((p) => p.kind !== 'kana'), []);
  // 戦いの 人の お気に入りも 16こ まで
  const many = Object.keys(ABILITIES).filter((id) => ABILITIES[id].kind === 'spell').slice(0, 20);
  const a = allyFromCharacter({ name: 'x', job: 'mage', jobs: { mage: { lv: 1 } }, level: 1, hp: 10, mp: 10, equip: {}, favorites: many });
  assert.equal(a.favs.length, FAV_MAX);
});

// ───────────── 2. 系れつ ─────────────
test('技の 系れつ: 同じ 相手・属性・効果で 強く、名前が にて いて、職業が つながる 技', () => {
  // メラ → メラミ → メラゾーマ → メラガイアー（大魔道士）
  for (const [l, h] of [['mera', 'merami'], ['merami', 'merazoma'], ['mera', 'merazoma'], ['merazoma', 'am_meragaia']]) assert.ok(skillSupersedes(h, l), `${l} → ${h}`);
  // ホイミ → ベホイミ → ベホマ（賢者）・ザオラル → ザオリク・ベホマラー → ベホマズン・バギ → バギマ → バギクロス・イオ → イオラ → イオナズン
  for (const [l, h] of [['hoimi', 'behoimi'], ['behoimi', 'sg_behoma'], ['bagi', 'bagima'], ['io', 'iora'], ['begirama', 'am_begiragon']]) assert.ok(skillSupersedes(h, l), `${l} → ${h}`);
  // 下が 上の 上位 には ならない・同じ 技も ちがう
  assert.ok(!skillSupersedes('mera', 'merami'));
  assert.ok(!skillSupersedes('mera', 'mera'));
  assert.ok(sameSkillLine('mera', 'merazoma') && sameSkillLine('merazoma', 'mera'));
  // 相手が ちがう（ヒャド 1体 → ヒャダルコ グループ）・属性が ちがう（メラ → ヒャド）・名前が ちがう（大地斬 → たましいの一撃）は ちがう 系れつ
  assert.ok(!skillSupersedes('hyadaruko', 'hyado'));
  assert.ok(!skillSupersedes('merami', 'hyado'));
  assert.ok(!skillSupersedes('tamashii', 'daichi'));
  // 強くする だけの 技・魔物の 技は 入れない
  assert.ok(!skillSupersedes('sukuruto', 'sukara'));
  // いちばん 上だけ（ならびは そのまま）
  assert.deepEqual(lineTops(['hoimi', 'mera', 'merami', 'behoimi', 'hyado']), ['merami', 'behoimi', 'hyado']);
});

// ───────────── 3. 上の 技を 覚えたら 入れかえ ─────────────
test('上の 技を 覚えた: お気に入りの 下の 技を 同じ 場所で 入れ替え（わくを 食わない）・ほかの 職業の セットも', () => {
  // 第120回 R10: 自分で 並び替えた セット（お任せの 並びで ない）は 同じ 場所。お任せの ままの セットは お任せの 並び（test/fav-r120.test.js）
  const c = { job: 'mage', favorites: ['mera', 'hoimi', 'hyado'], favSets: { priest: ['mera', 'merami', 'bagi'], warrior: ['daichi'] } };
  assert.equal(favLearned(c, ['merazoma']), true);
  assert.deepEqual(c.favorites, ['merazoma', 'hoimi', 'hyado'], '同じ 場所');
  assert.deepEqual(c.favSets.priest, ['merazoma', 'bagi'], '下の 技が 2つ あれば 1つに');
  assert.deepEqual(c.favSets.warrior, ['daichi']);
  // もう 上の 技が ある セットは 下の 技を 外す
  const d = { job: 'mage', favorites: ['mera', 'merazoma'] };
  favLearned(d, ['merazoma']);
  assert.deepEqual(d.favorites, ['merazoma']);
  // もっと 上の 技が 入って いる 時は そのまま（家族が わざと 入れた 下の 技も のこす）
  const e = { job: 'mage', favorites: ['am_meragaia', 'mera'] };
  assert.equal(favLearned(e, ['merami']), false);
  assert.deepEqual(e.favorites, ['am_meragaia', 'mera']);
  // 魔物の 仲間は さわらない
  const m = { species: 'slime', favorites: ['mera'] };
  assert.equal(favLearned(m, ['merami']), false);
});

test('職業レベルが 上がって 覚えた 時（gainJobBattles）: メラ → メラミ。下の 技は ほかの技の 一覧に 残る', () => {
  const c = charWith('mage', { mage: 5 }, ['mera', 'hoimi']);
  assert.ok(!learnedAbilities(c).includes('merami'));
  const ups = gainJobBattles(c, jobBattlesForLevel(6, 0) - c.jobs.mage.b);
  assert.ok(ups.some((u) => u.learned.includes('merami')));
  assert.deepEqual(c.favorites, ['merami', 'hoimi']);
  assert.ok(learnedAbilities(c).includes('mera'), '覚えた 技からは 消えない');
  const tabs = skillTabs(learnedAbilities(c), { abs: (id) => ABILITIES[id], job: 'mage', favs: c.favorites });
  assert.ok(tabs.find((t) => t.id === 'one').ids.includes('mera'), 'ほかの技の タブに 残る');
});

test('ひらめいた 時も 入れ替える（world/battles.js・world/wagon.js）', () => {
  for (const f of ['js/shared/world/battles.js', 'js/shared/world/wagon.js']) {
    const s = src(f);
    assert.match(s, /ch\.hirameki = \[\.\.\.new Set\([^\n]*a\.hiraNew\]\)\];\n[^\n]*\n\s*favLearned\(ch, a\.hiraNew\);/, f);
  }
});

// ───────────── 4. 転職と おすすめ ─────────────
test('転職: その 職業の セットに 切り替わる・初めての 職業は おすすめ・もどると 前の セット', () => {
  const c = charWith('mage', { mage: 10, priest: 10, warrior: 10, monk: 10 }, ['mera', 'hoimi', 'io']);
  assert.equal(changeJob(c, 'sage').ok, true);
  assert.deepEqual(c.favSets, { mage: ['mera', 'hoimi', 'io'] }, '前の 職業の セットは しまう');
  assert.ok(c.favorites.length > 0 && c.favorites.length <= FAV_MAX, 'おすすめで うめる');
  assert.ok(c.favorites.includes('sg_behoma'), 'その 職業の 技（賢者 Lv1 の ベホマ）');
  assert.ok(!c.favorites.includes('behoimi') && !c.favorites.includes('hoimi'), '系れつの 一番 上だけ');
  assert.ok(c.favorites.includes('merazoma'), '一番 強い 1体の 攻撃（賢者は 呪文）');
  assert.equal(favSetOf(c, 'sage'), c.favorites);
  const sage = c.favorites.slice();
  // 家族が かえた セットは 職業ごとに のこる
  c.favorites = sage.slice(0, 3);
  changeJob(c, 'warrior');
  assert.deepEqual(c.favSets.sage, sage.slice(0, 3));
  assert.ok(c.favorites.includes('tamashii') && c.favorites.includes('daichi'), '戦士の 技');
  changeJob(c, 'mage');
  assert.deepEqual(c.favorites, ['mera', 'hoimi', 'io'], 'もどると 前の セット');
  assert.ok(!('mage' in c.favSets), '今の 職業の セットは favSets に 入れない（c.favorites）');
  assert.deepEqual(Object.keys(c.favSets).sort(), ['sage', 'warrior']);
  // 空に した セットも その まま（おすすめで うめなおさない）
  c.favorites = [];
  changeJob(c, 'priest');
  changeJob(c, 'mage');
  assert.deepEqual(c.favorites, []);
});

test('おすすめ: 強い 攻撃・回復・その 職業の 技・属性ごとの 攻撃（16こ まで・魔物の 技や フィールドの 技は 入れない）', () => {
  const c = charWith('battlemaster', {}, null);
  for (const j of Object.keys(JOBS).filter((k) => (JOBS[k].tier || 0) <= 1)) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 0 };
  const learned = learnedAbilities(c);
  const rec = favRecommend('battlemaster', learned);
  assert.ok(rec.length === FAV_MAX, `16こ うまる（${rec.length}）`);
  assert.equal(new Set(rec).size, rec.length);
  assert.ok(rec.every((id) => learned.includes(id)));
  assert.ok(rec.every((id) => !ABILITIES[id].fieldOnly && !ABILITIES[id].hidden && ABILITIES[id].kind !== 'monster'), 'フィールドの 技・かくれた 技は 入れない');
  assert.deepEqual(lineTops(rec), rec, '系れつの 下の 技は 入れない');
  // その 職業の 技（バトルマスター）が 入る
  const own = JOBS.battlemaster.learn.map(([, id]) => id).filter((id) => learned.includes(id) && !ABILITIES[id].fieldOnly);
  assert.ok(own.some((id) => rec.includes(id)));
  // 回復が 入る
  assert.ok(rec.some((id) => ['ally', 'allies'].includes(ABILITIES[id].target) && ABILITIES[id].effect?.type === 'heal'));
  // 覚えた 技が ない 時は 空
  assert.deepEqual(favRecommend('warrior', []), []);
  // usable で しぼれる
  assert.deepEqual(favRecommend('mage', ['mera', 'hoimi'], { usable: (id) => id !== 'mera' }), ['hoimi']);
});

test('転職の しくみ（favSwitchJob）: 同じ 職業・魔物は 何も しない', () => {
  const c = { job: 'mage', favorites: ['mera'] };
  assert.equal(favSwitchJob(c, 'mage', 'mage', () => ['hoimi']), false);
  assert.deepEqual(c.favorites, ['mera']);
  const m = { species: 'slime', favorites: [] };
  assert.equal(favSwitchJob(m, 'a', 'b', () => ['hoimi']), false);
  // サーバーの 転職（svc jobChange）からも
  const s = src('js/shared/stats.js');
  const cj = s.slice(s.indexOf('export function changeJob('), s.indexOf('// ───── ふくろ ─────'));
  assert.match(cj, /favSwitchJob\(char, fromJob, jobId, \(\) => favRecommend\(jobId, learnedAbilities\(char\)/);
});

test('転職（サーバー）→ 戦い: その 職業の お気に入りが 戦いの 人に 入る', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(114), rateLimit: false });
  const bot = new Bot(world, 'ミオ');
  await bot.login();
  await bot.createAndPlay('mage');
  await bot.settle();
  const c = bot.s.char;
  gainExp(c, expForLevel(30) - c.exp);
  for (const j of ['mage', 'priest', 'warrior', 'monk']) c.jobs[j] = { lv: JOB_MAX_LEVEL, b: 0 };
  // 第120回 R10: 新しく 入れた 技は お任せの 位置（回復が 攻撃の 前）
  for (const id of ['mera', 'hoimi']) bot.send({ t: 'menu', action: 'favorite', who: 'self', id, op: 'add' });
  assert.deepEqual(c.favorites, ['hoimi', 'mera']);
  bot.send({ t: 'svc', kind: 'jobChange', job: 'sage' });
  assert.equal(c.job, 'sage');
  assert.deepEqual(c.favSets.mage, ['hoimi', 'mera']);
  assert.ok(c.favorites.includes('sg_behoma'));
  assert.deepEqual(bot.char.favorites, c.favorites, '画面の キャラにも');
  const a = allyFromCharacter(c);
  assert.deepEqual(a.favs, c.favorites);
  // 賢者の セットで いっぱい（第120回 R10: 呪文 16こ）なら 入れられない
  const spells = learnedAbilities(c).filter((id) => !ABILITIES[id].fieldOnly && favGroup(id) === 'spell');
  c.favorites = spells.slice(0, FAV_MAX);
  const id = spells.find((x) => !c.favorites.includes(x));
  bot.send({ t: 'menu', action: 'favorite', who: 'self', id, op: 'add' });
  assert.equal(lastMenu(bot).ok, false);
  assert.equal(lastMenu(bot).text, FAV_FULL_TEXTS.spell);
  // 魔法使いに もどると 前の セット
  bot.send({ t: 'svc', kind: 'jobChange', job: 'mage' });
  assert.deepEqual(c.favorites, ['hoimi', 'mera']);
  assert.equal(c.favSets.sage.length, FAV_MAX);
});

// ───────────── 5. 前の セーブ ─────────────
const OLD20 = ['mera', 'hyado', 'gira', 'io', 'merami', 'hyadaruko', 'begirama', 'iora', 'merazoma', 'hoimi', 'bagi', 'behoimi', 'sukuruto', 'bagima', 'daichi', 'kabau', 'chikaratame', 'kaiha', 'kabutowari', 'kuuretsu'];
function oldSave() {
  return {
    version: 4,
    characters: {
      c_old: {
        id: 'c_old', name: 'ソラ', job: 'mage', jobSys: 2, level: 20, exp: 0, gold: 10, hp: 50, mp: 20,
        jobs: { mage: { lv: 10, b: 0 }, priest: { lv: 10, b: 0 }, warrior: { lv: 10, b: 0 } },
        favorites: ['no_such_skill', ...OLD20],
        equip: {}, items: [], flags: {}, pos: { map: 'village', x: 10.5, y: 10.5, dir: 'down' },
      },
    },
  };
}

// 第120回 R10: 呪文・技 それぞれ 16こ まで に なった ので、OLD20（呪文 14・技 6）は 全部 のこる（ならびも そのまま）
test('前の セーブ: お気に入りは 今の 職業の セット（16こを 越えたら 前から 16こ → 第120回 呪文・技 それぞれ 16こ）。何回 読んでも 同じ', () => {
  const { data } = upgradeSave(oldSave());
  const c = data.characters.c_old;
  assert.deepEqual(c.favorites, OLD20, '知らない 技は のぞいて 全部（呪文 14・技 6）');
  assert.equal(c.favSets, undefined, 'ほかの 職業の セットは まだ ない（転職した 時に できる）');
  const again = upgradeSave(JSON.parse(JSON.stringify(data))).data.characters.c_old;
  assert.deepEqual(again, c);
  // favSets の 手直し: 今の 職業の 物・知らない 職業は 消す・16こまで
  const d = { job: 'mage', favorites: ['mera'], favSets: { mage: ['hoimi'], no_job: ['mera'], priest: [...OLD20] } };
  favRepair(d);
  assert.deepEqual(d.favSets, { priest: OLD20 });
  const e = { job: 'mage', favSets: 'x' };
  favRepair(e);
  assert.equal(e.favSets, undefined);
  assert.equal(e.favorites, undefined, 'ない 時は 足さない（引っ越しの 文字を 増やさない）');
});

test('前の セーブ（サーバー: server/storage.js の FileStorage）', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kizuna-fav114-'));
  fs.writeFileSync(path.join(dir, 'save.json'), JSON.stringify(oldSave()));
  const storage = new FileStorage(dir);
  const world = new GameWorld({ offline: false, rng: makeRng(1), rateLimit: false, storage });
  const c = world.data.characters.c_old;
  assert.deepEqual(c.favorites, OLD20);
  world.markDirty();
  world.saveNow();
  const saved = JSON.parse(fs.readFileSync(path.join(dir, 'save.json'), 'utf8'));
  assert.deepEqual(saved.characters.c_old.favorites, OLD20, 'セーブに のる');
  world.stop?.();
});

test('前の セーブ（一人モード: client/offline.js）', () => {
  const mem = new Map([['kizuna_offline_save_v1', JSON.stringify(oldSave())]]);
  const backend = { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, String(v)), removeItem: (k) => mem.delete(k) };
  const storage = makeOfflineStorage(backend);
  const world = new GameWorld({ offline: true, rng: makeRng(2), rateLimit: false, storage });
  const c = world.data.characters.c_old;
  assert.deepEqual(c.favorites, OLD20);
  world.markDirty();
  world.saveNow();
  assert.deepEqual(JSON.parse(mem.get('kizuna_offline_save_v1')).characters.c_old.favorites, OLD20);
  world.stop?.();
});

// ───────────── 6. 戦いの 技えらび ─────────────
test('戦いの 技選び: 初めは お気に入り・ほかの技は 2まいめ（前に 見た タブ）', () => {
  const ids = ['hoimi', 'mera', 'io', 'merami', 'sukuruto', 'zao'];
  const tabs = skillTabs(ids, { abs: (id) => ABILITIES[id], job: 'mage', favs: ['io'] });
  assert.equal(battleStartTab(tabs, 'heal'), 'fav', '前に 見た タブが あっても まず お気に入り');
  assert.equal(otherStartTab(tabs, 'heal'), 'heal');
  assert.equal(otherStartTab(tabs, 'fav'), 'job', 'ほかの技の はじめ');
  assert.equal(otherStartTab(tabs, 'nothing'), 'job');
  const noFav = skillTabs(ids, { abs: (id) => ABILITIES[id], job: 'mage', favs: [] });
  assert.equal(battleStartTab(noFav, 'heal'), 'heal', 'お気に入りが ない 時は 前に 見た タブ');
  assert.equal(battleStartTab(noFav, 'fav'), 'job');
  assert.equal(OTHER_PAGE_LABEL, 'ほかの技');
});

test('戦いの 技選びの 画面（client/battle.js）: 札・L・R・タップ・相手を 選ぶ 所から もどる', () => {
  const b = src('js/client/battle.js');
  const menu = b.slice(b.indexOf('  abilityMenu(ids, page'), b.indexOf('  // 第35回: まえに 見た タブ'));
  assert.match(menu, /battleStartTab\(tabs, this\.lastTab\(a, page\)\)/, '初めは お気に入り');
  assert.match(menu, /text: t\.id === 'fav' \? \(cur\.id === 'fav' \? '★お気に入り' : t\.label\) : t\.label/);
  assert.match(menu, /text: `\$\{OTHER_PAGE_LABEL\} ▶`/, 'お気に入りの 時は「ほかの技 ▶」');
  assert.match(menu, /go\(otherStartTab\(tabs, this\.lastTab\(a, page\)\)\)/);
  assert.match(menu, /class: 'bt-olabel', text: `\$\{OTHER_PAGE_LABEL\}：`/, 'ほかの技の 見出し');
  assert.match(menu, /if \(id !== 'fav'\) this\.rememberTab\(a, page, id\)/);
  // L・R（Q・E）は 今までの まま タブを 回る（★お気に入り → ほかの技の タブ → … → ★お気に入り）。ほかの ボタンは かえない
  assert.match(menu, /this\.menu\.onLR = \(d\) => \{/);
  assert.match(menu, /go\(tabs\[\(i \+ d \+ tabs\.length\) % tabs\.length\]\.id\)/);
  assert.match(menu, /this\.menu\.onWide = \(\) => toggleAuto\(this\.menu\?\.current\);/, 'L2・R2 は オート（第111回）の まま');
  assert.match(menu, /this\.menu\.onLong = \(it\) => \{/, 'Y・長おしは お気に入りの まま');
  // ほかの技の 中の お気に入りは ★
  assert.match(menu, /!fav && favSet\.has\(id\) \? '<span class="favmk" title="お気に入り">★<\/span>'/);
  // 相手を えらぶ 所から もどると 同じ タブ・同じ 技
  assert.match(menu, /const back = \(\) => this\.abilityMenu\(ids, page, \{ value: it\.value, tab: cur\.id \}\);/);
  // 第106回の ボタンの 表（戦いの 技えらびの 行）は かえて いない
  const pad = fs.readFileSync(new URL('../docs/plan-r106-pad.md', import.meta.url), 'utf8');
  assert.match(pad, /\| 呪文・特技（技え[ら]び） \| 種類のタブ（今までどおり） \|/);
});

test('メニューの お気に入り: 職業の 名前と 数（16個）・新しい 文', () => {
  const m = src('js/client/ui/menu.js');
  const fav = m.slice(m.indexOf("    if (mode === 'fav') {"), m.indexOf("    if (mode === 'dual') {"));
  assert.match(fav, /\$\{jobLabel\(c\.job, c\) \|\| ''\}のお気に入り/);
  // 第120回 R10: 呪文・技 それぞれの 数
  assert.match(fav, /` 呪文 \$\{favCount\(favs, 'spell'\)\}\/\$\{FAV_MAX\}個・技 \$\{favCount\(favs, 'skill'\)\}\/\$\{FAV_MAX\}個`/);
  assert.match(fav, /転職すると、その職業のお気に入りになる。/);
  assert.match(m, /★ お気に入りに入れる（\$\{favGroup\(id\) === 'spell' \? '呪文' : '技'\}は\$\{FAV_MAX\}個でいっぱい）/);
  for (const t of ['転職すると、その職業のお気に入りになる。', '戦いで呪文・特技を開くと、初めにこの並びで出る（呪文・技の二つに分かれる）。', '戦いで呪文・特技を開くと、初めにこの順で出る。', 'ほかの技', '★お気に入り']) {
    assert.deepEqual(checkText(t).filter((p) => p.kind !== 'kana'), [], t);
  }
});
