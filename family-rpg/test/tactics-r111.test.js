// 第111回 A班: 作戦の 見直し（説明 ＝ 中み・ボスでも ふつうの 敵でも 同じ きまり・新しい「いろいろやろうぜ」）と
//   技の オン／オフ（作戦の 技の 画面の 全部使う・全部使わない、戦いの 技の 一覧で「オートで 使う／使わない」）。docs/plan-r111-tactics.md
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { Battle, pub } from '../public/js/shared/battle.js';
import { makeRng } from '../public/js/shared/rng.js';
import { ABILITIES } from '../public/js/shared/data/abilities.js';
import { decideAlly, TACTICS, tacticsOf, isSupportCmd, isAttackCmd, prim, KEY_SUPPORT_CHANCE } from '../public/js/shared/ai.js';
import { effectTab } from '../public/js/shared/skill-tabs.js';
import { toggleOffList, cmdOffList } from '../public/js/shared/cmd-off.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { gainExp, expForLevel, computeStats, learnedAbilities } from '../public/js/shared/stats.js';
import { startFieldBattle } from '../public/js/shared/world/battles.js';
import { autoKeyHint, AUTO_OFF_TAG } from '../public/js/client/ui/skillinfo.js';
import { JOB_MAX_LEVEL } from '../public/js/shared/data/jobs.js';
import { checkText } from '../tools/kanji-check.mjs';
import { jobChar } from '../tools/sim-jobs.mjs';
import { Bot, tickN } from './helpers.js';

const src = (p) => fs.readFileSync(new URL(`../public/${p}`, import.meta.url), 'utf8');

// ───────────── 作戦ごとの 行動の わりあい（長い 戦い） ─────────────
// 4人 みんな オート。敵は ふつうの 攻撃だけ（ボスは 2回 行動・HP が 多い）。mech … しくみの ある ボスの しるし（前は どの 作戦でも 前の バッチリ）
const PARTIES = [
  ['hero', 'high_priest', 'daikenja', 'god_hand'],
  ['paladin', 'sage', 'superstar', 'battlemaster'],
  ['sword_master', 'star_diva', 'archmage', 'guardian'],
  ['taikobo', 'hoshin_gunshi', 'kuuchou_master', 'lina'],
  ['nube', 'jigoku_sensei', 'yusuke', 'tenka_kengou'],
];
function fight(party, tac, { boss = true, mech = false, seed = 1, lv = 80 } = {}) {
  const chars = party.map((j, i) => jobChar(j, lv, 8, `p${i}`));
  const b = new Battle({ rng: makeRng(seed), allies: chars.map((ch) => ({ char: ch, auto: true, kind: 'support', tactics: tac })), enemies: boss ? ['rockman'] : ['rockman', 'rockman', 'rockman'], boss, canFlee: false });
  for (const e of b.enemies) {
    e.hp = e.maxHp = boss ? 30000 : 3000;
    e.atk = Math.round(b.allies[0].dfn * (boss ? 2.2 : 1.6));
    e.resist = {};
    e.actions = [{ w: 1, id: 'attack' }];
    if (boss) e.turns = 2;
  }
  if (mech) b.mechBoss = true;
  const n = { all: 0, sup: 0, heal: 0, ids: [] };
  const mine = new Set(b.allies.map((a) => a.id));
  for (let t = 0; t < 300000 && !b.over; t += 50) {
    for (const e of b.tick(50)) {
      if (e.t !== 'act' || !mine.has(e.id)) continue;
      n.all++;
      const a = e.ability && ABILITIES[e.ability];
      if (!a) continue;
      const k = effectTab(a);
      if (k === 'heal') { n.heal++; n.ids.push(e.ability); }
      if (k === 'buff' || k === 'debuff') { n.sup++; n.ids.push(e.ability); }
    }
  }
  return n;
}
const sum = (rs) => rs.reduce((s, r) => ({ all: s.all + r.all, sup: s.sup + r.sup, heal: s.heal + r.heal, ids: [...s.ids, ...r.ids] }), { all: 0, sup: 0, heal: 0, ids: [] });

test('ガンガンいこうぜ: ボス戦（しくみの ある ボス・みんな オートも）でも 回復・生き返らせる・治す・補助を 1回も 使わない', { timeout: 300000 }, () => {
  for (const mech of [false, true]) {
    for (const boss of [true, false]) {
      const r = sum(PARTIES.map((p, i) => fight(p, 'aggressive', { boss, mech: mech && boss, seed: 11 + i })));
      assert.ok(r.all > 40, `行動 ${r.all}`);
      assert.equal(r.sup + r.heal, 0, `${boss ? 'ボス' : 'ふつう'}${mech ? '（しくみ）' : ''}: ${[...new Set(r.ids)].join(',')}`);
    }
  }
});

test('バッチリがんばれ: ボス戦の 補助は 行動の 1〜2わり ていど・普通の 敵には 0・いろいろやろうぜ は もっと 多く 使う', { timeout: 300000 }, () => {
  const bal = sum(PARTIES.map((p, i) => fight(p, 'balanced', { seed: 21 + i })));
  const rate = bal.sup / bal.all;
  assert.ok(rate >= 0.04 && rate <= 0.2, `バッチリ ボス: 補助 ${(rate * 100).toFixed(1)}%`);
  const v = sum(PARTIES.map((p, i) => fight(p, 'variety', { seed: 21 + i })));
  const vr = v.sup / v.all;
  assert.ok(vr > rate * 1.4 && vr >= 0.15, `色々 ボス: 補助 ${(vr * 100).toFixed(1)}%（バッチリ ${(rate * 100).toFixed(1)}%）`);
  // ふつうの 強い 敵: バッチリ・いのちだいじに・MPせつやく は 補助 0。いろいろやろうぜ は 使う
  for (const tac of ['balanced', 'heal', 'savemp']) {
    const f = sum(PARTIES.slice(0, 3).map((p, i) => fight(p, tac, { boss: false, seed: 31 + i })));
    assert.equal(f.sup, 0, `${tac} 普通: ${[...new Set(f.ids)].join(',')}`);
  }
  const vf = sum(PARTIES.slice(0, 3).map((p, i) => fight(p, 'variety', { boss: false, seed: 31 + i })));
  assert.ok(vf.sup / vf.all >= 0.08, `色々 普通: 補助 ${vf.sup}/${vf.all}`);
  // いのちだいじに・MPせつやく の ボス戦も 少なめ
  for (const tac of ['heal', 'savemp']) {
    const h = sum(PARTIES.slice(0, 3).map((p, i) => fight(p, tac, { seed: 41 + i })));
    assert.ok(h.sup / h.all <= 0.2, `${tac} ボス: 補助 ${h.sup}/${h.all}`);
  }
  assert.ok(KEY_SUPPORT_CHANCE > 0 && KEY_SUPPORT_CHANCE <= 1);
});

// ───────────── ボスと ふつうの 敵で 同じ きまり ─────────────
function one(tac, { boss, abilities, prep, seed }) {
  const me = jobChar('daikenja', 70, 7, 'me');
  const mate = jobChar('god_hand', 70, 7, 'mate');
  const b = new Battle({ rng: makeRng(seed), allies: [me, mate].map((ch) => ({ char: ch, auto: true, kind: 'support', tactics: tac })), enemies: ['rockman', 'rockman'], boss, canFlee: false });
  for (const e of b.enemies) { e.actions = [{ w: 1, id: 'm_nothing' }]; e.hp = e.maxHp = 99999; e.resist = {}; }
  const c = b.allies[0];
  c.abilities = abilities.slice();
  c.autoOff = [];
  prep?.(b, c);
  return decideAlly(b, c);
}
test('ボスと 普通の 敵で 同じ 作戦の ふるまいは 同じ 決まり（ちがうのは バッチリなどの ボス戦の 大事な 補助だけ）', () => {
  const AB = ['merami', 'merazoma', 'iora', 'behoimi', 'behomara', 'baikiruto', 'rukani', 'piorimu', 'sukuruto'].filter((id) => ABILITIES[id]);
  const preps = [
    null,
    (b, c) => { c.hp = Math.floor(c.maxHp * 0.4); },
    (b) => { for (const a of b.allies) a.hp = Math.floor(a.maxHp * 0.6); },
    (b, c) => { c.mp = Math.floor(c.maxMp * 0.2); },
  ];
  // 大事な 補助が もう かかって いる（バッチリ などは ボスでも 補助を 使わない 時）
  const covered = (prep) => (b, c) => {
    prep?.(b, c);
    for (const a of b.allies) { a.buffs.atk = { mult: 1.5, lv: 1, left: 3 }; a.buffs.def = { mult: 1.5, lv: 1, left: 3 }; }
    for (const e of b.enemies) e.debuffs.def = { mult: 0.75, lv: 1, left: 3 };
  };
  // 第118回 R2（K1）: じゅもんせつやく（nomp）は なくした（MPせつやく に 読みかえ）
  for (const tac of ['aggressive', 'balanced', 'heal', 'savemp']) {
    let same = 0, n = 0;
    for (const prep of preps) {
      for (let s = 1; s <= 12; s++) {
        const p = tac === 'aggressive' ? prep : covered(prep);
        const x = one(tac, { boss: true, abilities: AB, prep: p, seed: s });
        const y = one(tac, { boss: false, abilities: AB, prep: p, seed: s });
        n++;
        if (JSON.stringify(x) === JSON.stringify(y)) same++;
      }
    }
    assert.equal(same, n, `${tac}: ${same}/${n}`);
  }
  // ガンガン: ボスでも 回復しない（HP 1わり）・補助も しない
  for (const boss of [true, false]) {
    for (let s = 1; s <= 20; s++) {
      const cmd = one('aggressive', { boss, abilities: AB, seed: s, prep: (b, c) => { c.hp = Math.floor(c.maxHp * 0.1); } });
      assert.ok(isAttackCmd(cmd), JSON.stringify(cmd));
    }
  }
});

test('作戦の 中み: 説明と 合う（ガンガンは 補助 なし・MP を 気に しない／バッチリ・命大事に・MPせつやく は 少なめ／いろいろやろうぜ は 多く）', () => {
  assert.equal(TACTICS.aggressive.support, 'none');
  assert.ok(!TACTICS.aggressive.buffs && !TACTICS.aggressive.hardMp && TACTICS.aggressive.mpWeight === 0);
  for (const k of ['balanced', 'heal', 'savemp', 'manual']) assert.equal(TACTICS[k].support, 'few', k);
  for (const k of ['balanced', 'heal', 'savemp', 'manual']) assert.ok(!TACTICS[k].buffs && !TACTICS[k].debuffs, k);
  assert.equal(TACTICS.variety.support, 'many');
  // 第118回 R2（K1）: じゅもんせつやく は なくした
  assert.equal(TACTICS.nomp, undefined);
  // 説明の 文
  assert.match(TACTICS.aggressive.desc, /回復も強くする技も使わない/);
  assert.match(TACTICS.balanced.desc, /ボス戦で大事な物が切れた時だけ/);
  assert.match(TACTICS.variety.desc, /強くする技・弱くする技/);
  for (const [k, x] of Object.entries(TACTICS)) {
    assert.ok(x.desc.length < 50 && !/\s/.test(x.desc), k);
    assert.equal(checkText(`${x.name}${x.desc}`).filter((p) => p.kind !== 'kana').length, 0, k);
  }
  // 前の セーブの キーは そのまま（第118回 R2: nomp は MPせつやく に 読みかえ）
  for (const k of ['balanced', 'aggressive', 'heal', 'savemp', 'manual', 'variety']) assert.equal(tacticsOf({ tactics: k }), TACTICS[k]);
  assert.equal(tacticsOf({ tactics: 'nomp' }), TACTICS.savemp);
  // 補助の 見分け
  assert.ok(isSupportCmd({ type: 'ability', id: 'behoimi' }) && isSupportCmd({ type: 'ability', id: 'baikiruto' }) && isSupportCmd({ type: 'ability', id: 'rukani' }));
  assert.ok(!isSupportCmd({ type: 'ability', id: 'merazoma' }) && !isSupportCmd({ type: 'attack' }) && !isSupportCmd({ type: 'defend' }));
  // 作戦の 一覧（メニュー・戦い）は TACTICS から 作る ので いろいろやろうぜ も 出る
  assert.match(src('js/client/ui/menu.js'), /Object\.entries\(TACTICS\)\.filter\(\(\[k\]\) => v\.key !== 'self' \|\| k !== 'manual'\)/);
  assert.match(src('js/client/battle.js'), /Object\.entries\(TACTICS\)\.filter\(\(\[k\]\) => !self \|\| k !== 'manual'\)/);
  // 敵の がわの うつし身は 前の まま
  assert.equal(tacticsOf({ mirrorOf: 'x', tactics: 'variety' }).mode, 'legacy');
  assert.equal(prim(ABILITIES.baikiruto).type, 'buff');
});

// ───────────── 技の オン／オフ ─────────────
const FIELD = { x: PLACES.village.x + 40, y: PLACES.village.y + 12 };
async function hero(seed = 111) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ナナ');
  await bot.login();
  await bot.createAndPlay('priest');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  gainExp(c, expForLevel(40) - c.exp);
  c.jobs.priest = { lv: JOB_MAX_LEVEL, b: 999 };
  c.hp = computeStats(c).maxHp;
  world.sendSelf(bot.s);
  return { world, bot, c };
}
const lastRes = (bot) => bot.msgs.filter((m) => m.t === 'menuRes').pop();

// 第118回 R2（M4）: 「使わない 技」は 1つ（命令の 一覧も いっしょに かわる）
test('全部使う・全部使わない: 今 見えて いる タブの 技（同じ 名前の 技も）・命令の 一覧も 同じ・サーバーの 決まり', async () => {
  const learned = ['behoimi', 'hoimi', 'merami', 'mera', 'baikiruto'].filter((id) => ABILITIES[id]);
  assert.deepEqual(toggleOffList([], learned, 'offMany', null, ['hoimi', 'behoimi']).sort(), ['behoimi', 'hoimi']);
  assert.deepEqual(toggleOffList(['hoimi', 'mera'], learned, 'onMany', null, ['hoimi']), ['mera']);
  assert.equal(toggleOffList([], learned, 'offMany', null, []), null);
  assert.equal(toggleOffList([], learned, 'offMany', null, ['zzz']), null);
  assert.equal(toggleOffList([], learned, 'offMany', null, 'hoimi'), null);
  assert.equal(toggleOffList([], learned, 'offMany', null, new Array(700).fill('hoimi')), null);
  // サーバー（オフラインも 同じ GameWorld）
  const { bot, c } = await hero();
  const ids = learnedAbilities(c).filter((id) => ABILITIES[id] && !ABILITIES[id].fieldOnly && !ABILITIES[id].hidden).slice(0, 3);
  assert.ok(ids.length >= 2, ids.join(','));
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', op: 'offMany', ids });
  assert.equal(lastRes(bot).ok, true);
  for (const id of ids) assert.ok(c.autoOff.includes(id), id);
  assert.ok(Array.isArray(c.cmdOff) && ids.every((x) => cmdOffList(c).includes(x)), '命令の 一覧も 同じ');
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', op: 'onMany', ids: [ids[0]] });
  assert.ok(!c.autoOff.includes(ids[0]) && c.autoOff.includes(ids[1]));
  assert.deepEqual(c.cmdOff, c.autoOff);
  bot.send({ t: 'menu', action: 'cmdSkill', key: 'self', op: 'offMany', ids });
  for (const id of ids) assert.ok(c.cmdOff.includes(id) && c.autoOff.includes(id), id);
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', op: 'all' });
  assert.ok(!c.autoOff?.length && !c.cmdOff.length);
  bot.send({ t: 'menu', action: 'autoSkill', key: 'self', op: 'offMany', ids: 'x' });
  assert.equal(lastRes(bot).ok, false);
  // メニューの 画面（追加の 注文）: 2つの 段 … ① 全部の技（全部使う・全部使わない）② 種類ごと（種類を えらんで・このタブ）。
  //   タブの 名前を 右に 出す。第119回 R9: 見方（種類で見る・職業で見る）は なくした（タブは いつも 全て と 種類ごと）
  const m = src('js/client/ui/menu.js');
  const view = m.slice(m.indexOf('  skillOffView(key'), m.indexOf('  // ───── クエスト ─────'));
  const order = ["label: '全部の技'", "value: '__allOn'", "value: '__allOff'", "label: '種類ごと'", "value: '__kind'", "value: '__tabOn'", "value: '__tabOff'", 'label: `1つずつ（${cur.label}）`'].map((w) => view.indexOf(w));
  assert.ok(order.every((x, i) => x > 0 && (i === 0 || x > order[i - 1])), `じゅん ${order}`);
  assert.match(view, /right: cur\.label, cls: 'off-all off-tab'/);
  assert.match(view, /learnedKindTabs\(ids, \{ abs, job: c\.job \}\)/);
  assert.match(view, /const tabs = \[every, \.\.\.kindTabs\];/);
  assert.doesNotMatch(view, /learnedJobTabs|LEARN_VIEWS|stt\.view ===/);
  assert.match(view, /\.\.\.kindTabs\.map\(\(t\) => \(\{ label: t\.label, value: t\.key, right: tally\(t\.ids\) \}\)\)/, '種類の 一覧は 今の タブに よらない');
  assert.match(view, /op: on \? 'onMany' : 'offMany', ids: list/);
  assert.match(view, /onSide: goTab,/);
  assert.match(view, /onTab: goTab,/);
  assert.doesNotMatch(view, /onY: \(\) => setView/, 'Y の 見方の 切りかえは ない');
  assert.match(view, /role: 'tab'/);
});

test('戦いの 技の 一覧: オートで 使う／使わない を 切り替え（すぐ AI に・キャラに 残る・戦いの 後も）。ほかの 人の キャラは だめ', { timeout: 60000 }, async () => {
  const { world, bot, c } = await hero(112);
  bot.send({ t: 'svc', kind: 'tavern', action: 'recruit', key: 'npc_gard' });
  bot.s.map = 'overworld';
  bot.s.x = FIELD.x;
  bot.s.y = FIELD.y;
  const ctx = startFieldBattle(world, bot.s, { id: 'w111', sp: 'golem', group: ['golem'], zone: 'outskirts', table: 'outskirts', busy: false });
  for (const e of ctx.battle.enemies) { e.atk = 1; e.hp = e.maxHp = 99999; }
  bot.queue = [];
  const b = ctx.battle;
  const me = b.allies.find((a) => a.kind === 'player');
  const id = me.abilities.find((x) => ABILITIES[x]?.effect?.type === 'heal') || me.abilities[0];
  assert.ok(id);
  bot.send({ t: 'battle', actor: me.id, autoOff: { id, op: 'off' } });
  assert.equal(lastRes(bot).ok, true, lastRes(bot).text);
  assert.ok(me.autoOff.includes(id), '戦いの 中の 姿に すぐ');
  assert.ok(c.autoOff.includes(id), 'キャラに のこる');
  assert.ok(pub(me).autoOff.includes(id), '画面の 印');
  // 第118回 R2（M4）: 命令の 一覧（cmdOff）も いっしょ（つぎに コマンドを 開くと 出ない）
  assert.ok(me.cmdOff.includes(id) && c.cmdOff.includes(id) && pub(me).cmdOff.includes(id), '命令の 一覧も');
  assert.match(lastRes(bot).text, /は、.+を使わない/);
  await tickN(world, 2);
  assert.ok(bot.msgs.filter((m) => m.t === 'battleEv').flatMap((m) => m.evs).some((e) => e.t === 'autoOff' && e.id === me.id && e.autoOff.includes(id)), '画面にも 知らせる');
  // AI は 使わない（HP が へって 回復の 技しか ない 時も）
  me.hp = Math.floor(me.maxHp * 0.2);
  me.auto = true;
  for (let s = 0; s < 20; s++) { const cmd = decideAlly(b, me); assert.ok(cmd.id !== id, JSON.stringify(cmd)); }
  // 仲間（自分の）も かえられる
  const gard = b.allies.find((a) => a.name === 'ガルド');
  const gid = gard.abilities[0];
  if (gid) {
    bot.send({ t: 'battle', actor: gard.id, autoOff: { id: gid, op: 'off' } });
    assert.equal(lastRes(bot).ok, true);
    assert.ok(gard.autoOff.includes(gid));
    assert.ok(c.companions.find((e) => e.key === 'npc_gard').char.autoOff.includes(gid));
  }
  // へんな 技・敵・へんな op は だめ
  bot.send({ t: 'battle', actor: me.id, autoOff: { id: 'zzz', op: 'off' } });
  assert.equal(lastRes(bot).ok, false);
  bot.send({ t: 'battle', actor: b.enemies[0].id, autoOff: { id, op: 'off' } });
  assert.equal(lastRes(bot).ok, false);
  bot.send({ t: 'battle', actor: me.id, autoOff: { id, op: 'zz' } });
  assert.equal(lastRes(bot).ok, false);
  // もどす
  bot.send({ t: 'battle', actor: me.id, autoOff: { id, op: 'on' } });
  assert.ok(!me.autoOff.includes(id) && !c.autoOff?.includes(id));
  assert.ok(!me.cmdOff.includes(id) && !c.cmdOff.includes(id));
  bot.send({ t: 'battle', actor: me.id, autoOff: { id, op: 'off' } });
  // 戦いを おわらせても のこる（つぎの 戦いの すがたにも）
  for (const e of b.enemies) { e.hp = 1; }
  for (let i = 0; i < 2000 && world.battles.size; i++) {
    for (const e of b.enemies) e.hp = Math.min(e.hp, 1);
    me.auto = true;
    await tickN(world, 1);
    if (b.over) bot.send({ t: 'battle', cmd: { type: 'done' } });
  }
  assert.ok(c.autoOff.includes(id), '戦いの 後も 残る');
});

test('戦いの 技の 一覧の 画面: 印・せつめいの ボタン・L2・R2・O キー（ほかの ボタンと ぶつからない）', () => {
  // 第118回 R2（M4）: 「使わない 技」は 1つ（オートでも 命令でも 出ない）ので「オート」の 文字は とった
  assert.equal(autoKeyHint(false, true), 'L2・R2：切り替え');
  assert.equal(autoKeyHint(false, false), 'Oキー：切り替え');
  assert.equal(autoKeyHint(true, false), 'タップ：切り替え');
  assert.equal(AUTO_OFF_TAG, '使わない');
  const b = src('js/client/battle.js');
  const menu = b.slice(b.indexOf('  abilityMenu(ids, page'), b.indexOf('  // 第35回: まえに 見た タブ'));
  assert.match(menu, /this\.menu\.onWide = \(\) => toggleAuto\(this\.menu\?\.current\);/);
  assert.match(menu, /this\.menu\.onToggle = \(it\) => toggleAuto\(it\);/);
  assert.match(menu, /class: `btn autobtn \$\{autoOff\.has\(it\.value\) \? 'off' : 'on'\}`/);
  assert.match(menu, /<span class="tag aoff"/);
  assert.match(b, /this\.game\.net\.send\(\{ t: 'battle', actor: a\.id, autoOff: \{ id, op: off \? 'on' : 'off' \} \}\)/);
  assert.match(b, /case 'autoOff': \{/);
  // キーボードの O・ListMenu の onToggle
  assert.match(src('js/client/input.js'), /KeyO: 'toggle'/);
  assert.match(src('js/client/ui/dom.js'), /if \(a === 'toggle'\) \{/);
  // L2・R2 は 戦いの 技えらびで ほかに 使って いない（第106回の 表）・Y は お気に入り・L・R は タブ
  const pad = fs.readFileSync(new URL('../docs/plan-r106-pad.md', import.meta.url), 'utf8');
  assert.match(pad, /\| 呪文・特技（技え[ら]び） \| 種類のタブ（今までどおり） \| 1 画面（スクロールする時。上下は 1 つずつ） \| 技の説明 \| ― \|/);
  // 文字の きまり
  for (const t of [AUTO_OFF_TAG, autoKeyHint(false, true), autoKeyHint(false, false), autoKeyHint(true, false), '×使わない', '○使う']) {
    assert.equal(checkText(t).filter((p) => p.kind !== 'kana').length, 0, t);
  }
});
