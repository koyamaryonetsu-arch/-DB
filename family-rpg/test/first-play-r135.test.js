// 第135回 F4班: はじめて 遊ぶ 子の 目で 見た 直し（docs/plan-r135-review.md の「F4 実装メモ」）
//   B（もどる）で 損を しない・まちがった 漢字・はじめての ボスの ヒント・新しい 町で 目を 覚ます・時計に かくれない 矢印・
//   預かり所の 強さ・作れる魔物の 小分けの 計算・新しい キャラの お知らせ
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { backIndex, backAction, isBackLabel } from '../public/js/shared/choice-back.js';
import { innSteps } from '../public/js/shared/data/inn.js';
import { checkText, gameFiles, checkFile } from '../tools/kanji-check.mjs';
import { BOSS_HINTS, BOSS_HINT_WHO, bossHintAt } from '../public/js/shared/data/boss-hints.js';
import { retrySpot } from '../public/js/shared/world/boss-hints.js';
import { FIXED_ENCOUNTERS } from '../public/js/shared/data/encounters.js';
import { MAPS, canStand, standSpot, SEA_PLACES } from '../public/js/shared/maps/index.js';
import { PLACES } from '../public/js/shared/maps/overworld.js';
import { PAST_PLACES } from '../public/js/shared/data/past-places.js';
import { wakeSpot, noteWake, clearWake } from '../public/js/shared/world/wake.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { ScriptRun } from '../public/js/shared/world/scripts.js';
import { makeRng } from '../public/js/shared/rng.js';
import { NEWS, unreadNews, markNewsRead, startNews } from '../public/js/shared/data/news.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { MONSTER_FRIENDS } from '../public/js/shared/data/companions.js';
import { breedMatrix, breedMatrixJob, breedParents } from '../public/js/shared/breed-finder.js';
import { storageInfo } from '../public/js/shared/world/storage.js';
import { addMonsterEntry, ensureCompanions, ensureStorage } from '../public/js/shared/world/party.js';
import { newCharacter } from '../public/js/shared/stats.js';
import { Bot } from './helpers.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = (p) => readFileSync(join(ROOT, 'public', p), 'utf8');

// ───────────── 1. B（もどる）─────────────
test('B: 「やめる側」の 行だけ。なければ 決まらない・仲間に するかは カーソルだけ', () => {
  assert.deepEqual(backAction('泊まる？', ['はい（朝まで）', 'いいえ', '夜まで休む']), { pick: 1 });
  assert.deepEqual(backAction('泊まる？', ['はい（朝まで）', 'いいえ', '夜まで休む', '昼まで休む']), { pick: 1 });
  assert.deepEqual(backAction('何を作ってもらう？', ['竜うろこの剣', '竜うろこのつえ', '竜うろこのツメ']), {});
  assert.deepEqual(backAction('ぷるりんを仲間にしてあげますか？', ['はい', 'いいえ']), { move: 1 });
  assert.deepEqual(backAction('ぷるりんのために、どうする？', ['配合してあける', 'やめる']), { move: 1 });
  assert.deepEqual(backAction('この手配を、やめる？', ['やめる', '続ける']), { pick: 1 }, '受けた 物は やめない');
  assert.deepEqual(backAction('ルカに、もどってもらう？', ['そのまま待ってもらう', 'もどってもらう']), { pick: 0 });
  assert.equal(backIndex([{ label: '基本' }, { label: 'やめておく' }]), 1);
  assert.equal(backIndex([]), -1);
});

test('B: 宿屋は どの 時間・どの 宿でも お金が へらない 行', () => {
  for (const x of [null, { night: true }, { helper: true }]) for (const opts of [{}, { noon: true }]) {
    const c = innSteps('おかみ', 12, x, opts).find((s) => s[0] === 'choice');
    const i = backIndex(c[2]);
    assert.ok(i >= 0, JSON.stringify(c[2]));
    assert.ok(!JSON.stringify(c[3][i]).includes('"inn"'), `${c[2][i]} で 泊まらない`);
  }
});

// 台本の ['choice', 問い, 行, 枝] を ぜんぶ さがす（文字で 読む。行が 変数の 物は のぞく）
function readArg(s, i) {
  let d = 0, q = null;
  const st = i;
  for (; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') { q = c; continue; }
    if ('([{'.includes(c)) d++;
    else if (')]}'.includes(c)) { if (d === 0) return [s.slice(st, i), i]; d--; } else if (c === ',' && d === 0) return [s.slice(st, i), i + 1];
  }
  return [s.slice(st), i];
}
const splitList = (body) => {
  const t = body.trim();
  if (t[0] !== '[') return null;
  const out = [];
  let i = 1;
  while (i < t.length - 1) {
    const [a, n] = readArg(t, i);
    if (a.trim()) out.push(a.trim());
    if (n <= i) break;
    i = n;
  }
  return out;
};
function allChoices() {
  const out = [];
  const dirs = ['public/js/shared/data', 'public/js/shared/world'];
  for (const d of dirs) for (const f of readdirSync(join(ROOT, d))) {
    if (!f.endsWith('.js')) continue;
    const s = readFileSync(join(ROOT, d, f), 'utf8');
    const re = /\[\s*'choice'\s*,|(?<!function )\baskAgain\(/g; // askAgain … まちがえた 答えが へる 問い（fq-common.js。第140回）
    for (let m = re.exec(s); m; m = re.exec(s)) {
      const [ask, a] = readArg(s, m.index + m[0].length);
      const [opts, b] = readArg(s, a);
      const [branches] = readArg(s, b);
      out.push({ at: `${f}:${s.slice(0, m.index).split('\n').length}`, ask: ask.trim(), opts: splitList(opts), branches: splitList(branches) });
    }
  }
  return out;
}

test('B: 台本 ぜんぶ … B で 決まる 行で、お金・品・フラグ・仲間が へったり 変わったり しない', () => {
  const list = allChoices();
  assert.ok(list.length > 300, `${list.length}`);
  // 損・取り返しの つかない こと（泊まる・お金を はらう・品を わたす・フラグ・戦い・移動）
  const LOSS = /\[\s*'(?:inn|gold|takeItem|item|flag|unflag|battle|teleport|befriend|evolve)'/;
  const bad = [];
  let seen = 0;
  for (const c of list) {
    const labels = c.opts?.map((x) => (/^'(?:[^'\\]|\\.)*'$/.test(x) ? x.slice(1, -1) : null));
    if (!labels || labels.includes(null) || !c.branches) continue;
    seen++;
    const act = backAction(c.ask.replace(/^['`]|['`]$/g, ''), labels);
    if (act.pick === undefined) continue;
    const br = c.branches[act.pick] || '';
    // 第173回: 第6部の 2つの 戦いの 前（錨鳴らし・船呑み）。「準備をしてから」は、同じ 階で 3マス 手前に 下がる だけ（何も へらない。test/c18a-play.mjs の stay）
    const back18 = c.at.startsWith('story-c18a-in.js') && labels[act.pick] === '準備をしてから' && /^\[\['fade', 'out'\]/.test(br.trim());
    if (LOSS.test(back18 ? br.replace(/\['teleport', W\.(?:w3|top), /, '[') : br)) bad.push(`${c.at} ${c.ask}「${labels[act.pick]}」`);
  }
  assert.ok(seen > 200, `${seen}`);
  assert.deepEqual(bad, []);
});

test('B: 「はい・いいえ」の 形の 問い（2つの 行で 1つ目が する側）は、B で やめられる', () => {
  // 2つ目が「やめる側」の ことばの 表（choice-back.js）に ない 物。B では 決まらないので 損は しない。ふえたら ここで 気づく
  const odd = [];
  for (const c of allChoices()) {
    if (c.opts?.length !== 2 || !c.opts.every((x) => /^'[^']*'$/.test(x))) continue;
    const labels = c.opts.map((x) => x.slice(1, -1));
    if (!labels.some(isBackLabel)) odd.push(labels.join('／'));
  }
  assert.deepEqual(odd.sort(), [
    // 第140回 A班: 第4部 第3章 第1幕（ホタへの 話し方・パンの 焼き上がり・パンの 分け方・子への 返事。どれも やり直せる・どちらでも 損は しない）
    // 第142回 Q: 流れ星の ネル・モグラの ホリゾウへの 返事（どちらでも 損は しない）
    '「お願いは、届けてあげようか」／「ネルのお願いは？」', '「何もいなかったよ」／「ねこが三びき、いたよ」', 'いいよ／しょうがないなあ', 'そっと近づいて、優しく抱き上げる／大声で、追いかける', '出す／もう少し、待つ', '助けてあげる／今のうちに、先へ行く', '半分こにする／全部、あげる', '半分だけ開ける／全部開ける', '必ず、もどってくる／うなずく',
    // 第154回: 第5部 第1章（相棒・首長の群れ・太鼓の村・大あごの王への 返事や 遊び方。どちらでも 損は しない）
    '「いいの？」と、聞く／そっと、首をだきしめる', '「おじゃましてます」／手をふる', '「がんばれ」と言う／だまって待つ', 'いっしょに、おどる／{buddy}と、おどる', 'お弁当の魚を、あげる／木の実を、あげる', 'お弁当を、そっと差し出す／「魚どろぼう！」と言う', 'こわい。でも、行く／{buddy}が、いるから', 'さわってみる／耳を当ててみる', 'せーので引く／力いっぱい引く', 'だきかかえて、行く／{buddy}と、一緒に行く', 'もう一回！／ふーっと、ふく', 'ドン（大きく）／ドコ（小さく、二つ）', '卵を家まで送っていく／その木を見に行く', '同じ足踏みを、返す／{buddy}と、一緒に返す', '太鼓で返す／大きな声で呼ぶ', '飛び込む！／大きさを測る', '鼻を、なでる／葉っぱを、あげる',
    // 第156〜159回: 第5部 第2章・第3章（返事や 遊び方・どの 山から よぶか・背中に 乗るか 歩くか・のこりを だれが よぶか。どちらでも 損は しない）
    '大事に、届けるね／寒いのに、いいの？', 'やってみる／見ている', 'いっしょに行こう！／となりは、任せた！', '大きな声で／小さな声で', '「もう、帰ったよ」／「王のとなりで、ねてるよ」', 'まだだよ／もう少し、ねてて',
    '{n:mt_red}ー！／{n:mt_blue}ー！', '友達に、乗せてもらう／歩いて行く', 'チズに、まかせる／全部、自分たちで呼ぶ', '待つ／先に見る',
    // 第173回: 第6部 第1章 第1幕（夜の 丘で 鳥を よぶ。どちらでも 同じ）
    'フウラ！　と呼ぶ／風の笛を出す',
    // 第6部 第1章 第2幕（短冊を 読んだか。どちらでも 同じ）
    '読んでいない／少しだけ、見えた',
  ].sort());
});

test('B: 画面（script.js・はり紙・とびらの まど）は 最後の 行に 決め打ちしない', () => {
  assert.match(src('js/client/ui/script.js'), /backAction\(question, options\)/);
  assert.ok(!/onCancel: \(\) => finish\(options\.length - 1\)/.test(src('js/client/ui/script.js')));
  for (const f of ['js/client/ui/paper-pop.js', 'js/client/ui/rivals-r88.js']) assert.match(src(f), /finish\(backAt\)/);
});

// ───────────── 2. 字の まちがい ─────────────
test('字: 意味の ちがう 漢字（教われた など）を 見つける', () => {
  for (const s of ['村が教われた', '魔物に教われて', '8つの階を声、てっぺんへ', '思一気り、ふく', '普通の刀で、切り替えす', 'すかさず切り替えした！', '竜の姿に代わり、炎をはく', '戦いの天気が代わり', '長ソラネを尋ねよう']) {
    assert.ok(checkText(s).some((p) => p.kind === 'mix'), s);
  }
  for (const s of ['歌を教わった', '時計を切り替える', '切り替えの練習', '石を作り替える', '方法を尋ねる', '声をかける', '代わりに行く']) {
    assert.ok(!checkText(s).some((p) => p.kind === 'mix'), s);
  }
});

// ───────────── 3. はじめての ボス ─────────────
test('はじめての ボス: 負けると ヒント（神父様）→ もう一度いどむ 場所は ボスの 前。強さは そのまま', () => {
  const h = BOSS_HINTS.treant;
  assert.equal(h.length, 3);
  assert.match(h[0], /宿屋.*MP/);
  assert.match(h[1], /店.*装備/);
  assert.equal(bossHintAt('treant', 5), h[2]);
  assert.equal(BOSS_HINT_WHO.treant, '神父様', 'トキネは まだ 出て こない');
  assert.ok(!h.join('').includes('トレント'));
  const sp = retrySpot('treant', 'overworld');
  const n = MAPS.overworld.npcs.find((x) => x.script === 'treant');
  assert.ok(sp && canStand(MAPS.overworld, sp.x, sp.y, () => false));
  assert.ok(sp.y > n.y && Math.hypot(sp.x - n.x - 0.5, sp.y - n.y - 0.5) < 6, 'ボスの 前');
  assert.deepEqual(FIXED_ENCOUNTERS.treant.group, [['dark_treant', 1, 1]]);
});

// ───────────── 4. 目を 覚ます 所 ─────────────
test('全滅: 町ごとの 目を 覚ます 所は、立てる マス（教会が あれば その 前）', () => {
  const all = { ...PLACES, ...SEA_PLACES, ...PAST_PLACES };
  const flags = new Proxy({}, { get: () => true });
  let n = 0;
  for (const id of Object.keys(all)) {
    const c = { flags, visited: { [id]: true } };
    noteWake(c, id);
    if (!c.wake) { assert.ok(['shrine', 'medal', 'c12d_lake', 'c13d_lake'].includes(id), id); continue; }
    const at = wakeSpot(c, PAST_PLACES[id] ? 'overworld_past' : 'overworld');
    assert.ok(at?.name, id);
    const st = standSpot(MAPS[at.map], at.x, at.y, () => true);
    assert.ok(canStand(MAPS[at.map], st.x, st.y, () => true), id);
    const [rx, ry, rw, rh] = all[id].rect || [all[id].x, all[id].y, all[id].w, all[id].h];
    assert.ok(st.x >= rx - 2 && st.y >= ry - 2 && st.x <= rx + rw + 2 && st.y <= ry + rh + 2, `${id}: 町の 中`);
    n++;
  }
  assert.ok(n >= 20);
  assert.deepEqual([wakeSpot({ wake: 'town', visited: { town: true } }, 'overworld').x], [39.5], 'ルミナの町の 教会');
  assert.equal(wakeSpot({ wake: 'p_hamlet', visited: { p_hamlet: true } }, 'overworld'), null, '今の 時代で 全滅したら 千年前へは 行かない');
  assert.equal(wakeSpot({ wake: 'no_such' }, 'overworld'), null);
});

async function player(name = 'ソラ', seed = 135) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, name);
  await bot.login();
  await bot.createAndPlay('warrior');
  await bot.settle();
  return { world, bot, s: world.sessions.get(bot.sid || bot.s.id) || bot.s };
}

test('全滅: お祈りしなくても、新しい 町に 着いたら その 町で。お祈りしたら その 所で', async () => {
  const { world, s } = await player();
  const c = s.char;
  Object.assign(c.flags, { p_opening: true, p_start: true, p_flower: true, p_attack: true, c1_town: true });
  const spawn = { ...c.spawn };
  // はじめは ホシフル村
  world.respawn(s);
  assert.ok(Math.hypot(s.x - spawn.x, s.y - spawn.y) < 3);
  // ルミナの町に 入る（中を 1マス 歩く）
  world.placeSession(s, 'overworld', PLACES.town.x + 23.5, PLACES.town.y + 30.5, 'up', true);
  world.onEnterTile(s, PLACES.town.x + 23, PLACES.town.y + 30);
  assert.equal(c.wake, 'town');
  assert.deepEqual(c.spawn, spawn, 'ルーラの「最後に祈った場所」は そのまま');
  world.placeSession(s, 'overworld', 110.5, 40.5, 'up', true);
  world.respawn(s);
  assert.ok(Math.hypot(s.x - 39.5, s.y - 53.5) < 3, `${s.x},${s.y}`);
  // もう 行った 町では かわらない
  clearWake(c);
  world.onEnterTile(s, PLACES.town.x + 23, PLACES.town.y + 30);
  assert.equal(c.wake, undefined);
  // 物語が 場所を きめたら（台本の 'spawn'）そちらが 先
  c.wake = 'town';
  new ScriptRun(world, s, [s], [['spawn', 'overworld', 18.5, 109.5]]).start();
  await new Promise((ok) => setTimeout(ok, 10));
  assert.equal(c.wake, undefined);
});

test('全滅: 手伝って いる 人は リーダーの 所。手伝いの 間は 自分の 町を おぼえない', async () => {
  const { world, s } = await player();
  const yui = new Bot(world, 'ユイ');
  await yui.login();
  await yui.createAndPlay('mage');
  await yui.settle();
  const y = yui.s;
  world.hostOf = (x) => (x === y ? s : null);
  s.char.visited.town = true;
  s.char.wake = 'town';
  world.placeSession(y, 'overworld', PLACES.town.x + 23.5, PLACES.town.y + 30.5, 'up', true);
  world.onEnterTile(y, PLACES.town.x + 23, PLACES.town.y + 30);
  assert.equal(y.char.wake, undefined);
  const before = JSON.stringify(y.char.spawn);
  world.respawn(y);
  assert.ok(Math.hypot(y.x - 39.5, y.y - 53.5) < 3);
  assert.equal(JSON.stringify(y.char.spawn), before);
});

// ───────────── 5. 小さい 地図の 矢印 ─────────────
test('小さい 地図: 矢印は 時計（左下）の 外へ', () => {
  // menu.js は 画面の ファイルなので、式だけ 取り出して 見る
  const m = src('js/client/ui/menu.js');
  const body = m.slice(m.indexOf('const CLOCK_COVER'), m.indexOf('function drawQuestMarks'));
  const f = new Function(`${body.replace('export function', 'function')}; return clearOfClock;`)();
  const cv = { width: 84, height: 84 };
  for (let k = 0; k < 360; k++) {
    const a = (k / 180) * Math.PI, c = 42;
    const r = Math.min(37 / Math.max(1e-6, Math.abs(Math.cos(a))), 37 / Math.max(1e-6, Math.abs(Math.sin(a))));
    const [x, y] = f(c + Math.cos(a) * r, c + Math.sin(a) * r, cv);
    assert.ok(x - 6 >= 20 || y + 6 <= 64, `${k}度: ${x},${y}`);
    assert.ok(x >= 4 && y >= 4 && x <= 80 && y <= 80);
  }
  assert.deepEqual(f(5, 79, cv), [5, 58]);
  assert.deepEqual(f(20, 79, cv), [26, 79]);
  assert.deepEqual(f(70, 79, cv), [70, 79], 'ほかの 所は そのまま');
});

// ───────────── 6・7・11. 画面 ─────────────
test('画面: 一人の 強さ・クエストも 大きい まど・0人の 見出しなし・ちがう 秒の 文なし', () => {
  const m = src('js/client/ui/menu.js');
  assert.match(m, /if \(v === 'status'\) return this\.openView\(\(\) => this\.statusView\('self', true\)\);/);
  assert.match(m, /else this\.openView\(\(\) => this\.readOnly\(this\.questView\(\)\)\);/);
  assert.ok(!/秒ごとに順番が来る\\n/.test(m));
  const s = src('js/client/ui/services.js');
  assert.ok(!s.includes('（今はいない）') && !s.includes('（今はだれもいない）'));
  assert.ok(!src('js/client/ui/wagon.js').includes("out.push({ label: '（まだだれも乗っていない）'"));
  const css = src('js/client/ui/r135-f4-css.js');
  assert.match(css, /#toast \{ left: calc\(10px/);
  assert.match(src('js/client/ui/shop.js'), /まだ買っていないよ/);
});

// ───────────── 8・9. 魔物が 多い 時 ─────────────
function keeper(n) {
  const c = newCharacter({ id: 'k1', name: 'ハナ', job: 'warrior', look: { body: 0 } });
  ensureStorage(ensureCompanions(c));
  const sp = Object.keys(MONSTER_FRIENDS);
  for (let i = 0; c.storage.length < n && i < n * 4; i++) {
    c.companions = [];
    if (addMonsterEntry(c, sp[(i * 7) % sp.length], 1 + ((i * 13) % 60)).ok) c.storage.push({ ...c.companions[0], key: `m${i + 1}` });
  }
  c.companions = [];
  return c;
}

test('預かり所: 魔物ごとの 強さと 技（酒場と 同じ 数）', () => {
  const c = keeper(5);
  const info = storageInfo({}, { char: c });
  assert.equal(info.stored.length, 5);
  for (const e of info.stored) {
    assert.ok(e.maxHp > 0 && e.st.atk >= 0 && Array.isArray(e.abilities), e.name);
    assert.equal(e.where, '預かり中');
  }
  const s = src('js/client/ui/storage.js');
  assert.match(s, /statBox\(e\), skillLine\(e\)/);
  assert.match(s, /onPage: v\.pages > 1/);
});

test('作れる魔物: 小分けの 計算は 1回の 計算と 同じ けっか・途中で 手を 止める・やめられる', async () => {
  const ps = breedParents(keeper(60));
  assert.ok(ps.length > 40);
  const flat = (m) => JSON.stringify([m.pairs, [...m.kids.entries()]]);
  const one = breedMatrix(ps, MONSTERS, null);
  let rests = 0;
  const j = breedMatrixJob(ps, MONSTERS, null, { slice: 2, rest: () => { rests++; return new Promise((ok) => setTimeout(ok, 0)); } });
  assert.equal(j.m, null, 'すぐには おわらない');
  assert.equal(flat(await j.job), flat(one));
  assert.ok(rests > 3, `${rests}回`);
  // 店を 出た など
  const stop = breedMatrixJob(ps, MONSTERS, null, { slice: 1, live: () => false });
  assert.equal(await stop.job, null);
  // 少ない 時は その 場で
  assert.ok(breedMatrixJob(ps.slice(0, 3), MONSTERS, null, { slice: 1000 }).m);
});

// ───────────── 11. お知らせ ─────────────
test('お知らせ: 新しい キャラは 今までの 物を 読んだ ことに。あとから 出た 物は 新しい', () => {
  const c = { name: 'あ' };
  startNews(c);
  assert.equal(unreadNews(c).length, 0);
  assert.ok(JSON.stringify(c).length < 80, 'セーブは 長く ならない');
  NEWS.unshift({ id: 'test-new', date: '2099-01-01', title: 't', text: 't' });
  try {
    assert.deepEqual(unreadNews(c).map((n) => n.id), ['test-new']);
  } finally { NEWS.shift(); }
  assert.equal(markNewsRead(c, NEWS.map((n) => n.id)), true);
  assert.deepEqual(c.newsRead, []);
  assert.equal(markNewsRead(c, NEWS[0].id), false);
});

test('文字の 決まり: 新しい ファイルも gameFiles に 入って いる', () => {
  const files = gameFiles();
  for (const f of ['client/ui/script.js', 'client/ui/storage.js', 'client/ui/shop.js', 'client/ui/services.js', 'client/ui/mon-stats.js', 'shared/world/wake.js', 'shared/data/boss-hints.js']) {
    const full = files.find((y) => y.endsWith(f));
    assert.ok(full, f);
    assert.deepEqual(checkFile(full), [], f);
  }
});
