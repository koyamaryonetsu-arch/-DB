// 第108回: 目標の 文の 分かりやすさ・地図の 矢印（次の行き先）の 道案内・ルーラの 行き先（docs/plan-r108-hint-rula.md）
// ・第3部の 目標 ぜんぶ: 矢印（questMarks）を 1歩ずつ たどって 行き先に 着ける（tools/arrow-trace.mjs）
// ・ユーザーの 声の 場面（第2章 第1幕「緑：大地の下の…」）: 世界地図の 矢印が まだ ない 切りかぶを ささない・2行の 目標で 緑の 行き先にも しるし
// ・書きかえた 文と 行き先・ひとことが 合う。古い 文の セーブは すすみぐあいから 新しい 文に なおる（ログインでも）
// ・ルーラ: ヒカリゴケの里・ながれ星のくぼ地が 行き先に 出る（その 幕の 前は 出ない）。着く マスは 歩ける。里の 中・町の 地図でも 唱えられる
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, canStand, isBlocked } from '../public/js/shared/maps/index.js';
import { questMarks, questHop, objectiveLines, OBJECTIVE_TARGETS } from '../public/js/shared/data/quest-targets.js';
import { objectiveFromFlags, repairObjective, KNOWN_OBJECTIVES } from '../public/js/shared/data/progress.js';
import { OBJECTIVE_TALK } from '../public/js/shared/data/party-talk.js';
import { CH9_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c9.js';
import { CH10_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c10.js';
import { CH11_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c11.js';
import { C10A_OBJ, CH10A_OBJECTIVE_TARGETS } from '../public/js/shared/data/story-c10a.js';
import { UNDER_ROOT10A } from '../public/js/shared/maps/c10a-rows.js';
import { UNDER_POS } from '../public/js/shared/maps/c9b-rows.js';
import { STUMP10A } from '../public/js/shared/maps/c10a-rows.js';
import { traceArrow, objectiveStates, HUB } from '../tools/arrow-trace.mjs';
import { warpPlaces, placeName } from '../public/js/shared/world/travel.js';
import { warpDest } from '../public/js/shared/world/services.js';
import { ruraCastOk, ruraShown } from '../public/js/shared/data/rura-places.js';
import { RURA_VILLAGE9B } from '../public/js/shared/maps/c9b.js';
import { RURA_CRATER9A } from '../public/js/shared/maps/c9a.js';
import { SKY_FLAG } from '../public/js/shared/data/sky.js';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { Bot } from './helpers.js';
import { addPlayer, UPTO } from './c9a-play.js';

// 書きかえた 文（前 → 後。docs/plan-r108-hint-rula.md の 一らんと 同じ）
const CHANGED = [
  ['ささやきの森の入口の「光る道しるべ」へ行こう（光は、北東の森へ落ちた）', 'ルミナの町の東の、ささやきの森の入口へ。「光る道しるべ」を調べよう（光は、北東の森へ落ちた）'],
  ['星ふるえの森。光るかけらをたどって、森の奥の窪地へ', '星ふるえの森。光るかけらをたどって、北東（右上）の奥の、窪地へ進もう'],
  ['光るこけをふんで、光の水晶から、とびらの水晶まで、光をつなごう', '地下1階。光るこけをふんで、光の水晶から、とびらの水晶まで、光をつなごう'],
  ['流れ星の窪地へ行こう（星の音さを持って）', 'ささやきの森の入口の道しるべから、北（上）の奥の、流れ星の窪地へ行こう（星の音さを持って）'],
  ['シロガネ地方のカナトコ鉱山の、一番下（さいおく）へ行こう', '鉱山の町カナトコの北（上）の、カナトコ鉱山へ。トロッコで、一番下（さいおく）まで行こう'],
  ['鉱山のさいおくの、新しい階段を下りよう', '鉱山のさいおくの広間の、北（上）にできた、新しい階段を下りよう'],
  ['水晶の柱に、星の音さを鳴らして、明かりをともそう（地下の村を探そう）', '大地の下。水晶の柱に星の音さを鳴らして、明かりをともそう（地下の村は、南東のほう）'],
  ['東の2本の水晶の柱をともして、大王の屋敷の門を開けよう', 'ヒカリゴケの里から東（右）へ。2本の水晶の柱をともして、大王の屋敷の門を開けよう'],
  ['東の大王の屋敷へ。村のごちそうと明かりを、取り返そう', 'ヒカリゴケの里の北東（右上）の、大王の屋敷の門へ。ごちそうと明かりを、取り返そう'],
  ['ヒカリゴケの里の船着き場から、いかだで川を下ろう', 'ヒカリゴケの里の南（下）の船着き場へ。番人に話して、いかだで川を下ろう'],
  ['いかだで、地下の川を下ろう（広い所で止まったら、行き先を選べる）', 'いかだで、地下の川を東（右）へ下ろう（広い所で止まったら、行き先を選べる）'],
  ['さかさのピラミッドへ。逆さの台で、上の階へ「落ちて」いこう', '川の東のはしの、さかさのピラミッドへ。逆さの台で、上の階へ「落ちて」いこう'],
  ['ピラミッドの岸の、ひびきのとびらへ行こう（いかだ乗り場から行ける）', 'ヒカリゴケの里の船着き場から、いかだでピラミッドの岸へ。岸の北（上）の、ひびきのとびらを調べよう'],
  ['赤：シロガネ地方の炎の山へ。火口の真ん中を見に行こう', '赤：温泉の里ユノハの南東の、炎の山へ。一番上の火口の真ん中を見に行こう'],
  ['緑：大地の下の、西のがけの大きな根へ', '緑：カナトコ鉱山のおくから大地の下へ。ヒカリゴケの里から西（左）のかべの、大きな根を調べよう'],
  ['緑：根の国の奥の、大きな木へ（音のつぼみで道を作ろう）', '緑：根の国を北（上）へ。音のつぼみに音さを鳴らして道を作り、奥の大きな木へ'],
  ['緑：大きな木の、うろの中へ', '緑：根の国の奥の、大きな木の根元の、うろの中へ入ろう'],
  ['青：ピラミッドの岸のいかだ乗り場から、「青い流れ」へ', '青：ヒカリゴケの里から、いかだで東（右）のピラミッドの岸へ。岸のいかだ乗り場で「青い流れ」を選ぼう'],
  ['白：シロガネ地方の白銀の湖へ。夜に、真ん中の小島へ（宿で夜まで休める）', '白：竜守りの村の西（左）の、白銀の湖へ。夜に、真ん中の小島の光る階段へ（宿で夜まで休める）'],
  ['クモイ地方の、影の城の北の光のうずから、空の小島の奥へ', 'クモイ地方のハネノの島から西（左）の、影の城の前の小島へ。北のはしの光のうずを調べよう'],
  ['大地の下の、東のはしの、とりでの裏口へ', 'ヒカリゴケの里から東（右）へ、大地の下の東のはしまで。とりでの裏口から入ろう'],
  ['星の塔の1階の、金色に光るゆかから、てっぺんへ', 'ホシフル村の北（上）の、星の塔へ。1階の金色に光るゆかに乗って、てっぺんへ'],
  ['ミドリナ地方の、星見の丘へ', 'ホシフル村の東門の先の、星見の丘へ行こう'],
  ['風の海の灯台島へ。灯台守に、レンズのことを聞こう', 'カモメ港から北東（右上）の、灯台島へ。灯台守に、レンズのことを聞こう'],
  ['ミドリナ地方の、星見の丘へ。星の船で、こぎ出そう', 'ホシフル村の東門の先の、星見の丘へ。橋のたもとの星の船に乗って、こぎ出そう'],
  ['星の海の北の、星座の門へ', '止まり木の島から北（上）へ。星の海の、星座の門まで行こう'],
  ['星の船で、星座の門の向こうへ。月の都をめざそう', '星の船で、星座の門をくぐって北（上）へ。月の都をめざそう'],
  ['広場のすみの、小さな星の子に、ついていこう', '月の都の広場へ。すみにいる小さな星の子に、ついていこう'],
  ['うらの町で、ランプ守のトモシビに、会おう', '月影の戸から、うらの町へ。町の東（右）の、ランプ守のトモシビに会おう'],
  ['月の都の、名前の塔の前へ。影の少年が、待っている', 'ルーラで月の都へ。広場の北（上）の、名前の塔の前へ行こう（影の少年が、待っている）'],
  ['うらの町の奥の、古い戸から、はかりの回廊へ', '月の都のうらの町の、南東（右下）の奥の古い戸から、はかりの回廊へ'],
];
const PART3_KEYS = Object.keys({ ...CH9_OBJECTIVE_TARGETS, ...CH10_OBJECTIVE_TARGETS, ...CH11_OBJECTIVE_TARGETS });

test('第108回 矢印: 第3部の 目標 全部（135この 文）を、窪地と 1つ 前の 行き先から 矢印の とおりに たどって 着ける', () => {
  const states = objectiveStates();
  const covered = new Set(states.map((s) => s.c.objective));
  const miss = PART3_KEYS.filter((k) => !covered.has(k));
  assert.deepEqual(miss, [], '第3部の 目標の 文が 全部 ためされる');
  const ng = [];
  let prev = null;
  for (const st of states) {
    const starts = [HUB, ...(prev ? [prev] : [])];
    let ok = null;
    for (const s of starts) {
      const r = traceArrow(st.c, s, st.c.objective);
      if (r.ok) ok = ok || r.at;
      else ng.push(`${st.note} ${JSON.stringify(st.c.objective)} ${s.map}: ${r.why}`);
    }
    prev = ok;
  }
  assert.deepEqual(ng, []);
});

test('第108回 矢印: 緑の 行（大地の下の 根）… 世界地図の 矢印は まだ ない 切り株を ささない・窪地から 根まで 着く・2行の 時は 赤と 緑の 両方に しるし', () => {
  const flags = Object.fromEntries([...UPTO('c10_start'), SKY_FLAG].map((f) => [f, true]));
  const c = { flags, visited: {} };
  c.objective = objectiveFromFlags(c);
  assert.equal(c.objective, `${C10A_OBJ.red0}\n${C10A_OBJ.green0}`);
  // 前は 世界地図で ささやきの森の 切りかぶ（緑の 音の あとで 出る 近道）を さして いた
  const ow = questMarks(c, 'overworld').filter((m) => m.kind === 'main');
  assert.ok(ow.length, '世界地図に しるし');
  assert.ok(!ow.some((m) => m.x === STUMP10A.x && m.y === STUMP10A.y), '切り株を ささない');
  for (const m of ow) {
    const w = MAPS.overworld.warpAt.get(m.y * MAPS.overworld.w + m.x);
    assert.ok(!w?.show || Object.values(w.show).flat().every((f) => flags[f]), 'まだ ない 出入り口を ささない');
  }
  // 大地の下では 緑の 行き先（根）に「緑の行き先」の しるし・赤は たてあなへ もどる 出口
  const under = questMarks(c, UNDER_ROOT10A.map).filter((m) => m.kind === 'main');
  assert.ok(under.some((m) => !m.via && m.x === UNDER_ROOT10A.x && m.y === UNDER_ROOT10A.y && m.label === '緑の行き先'));
  assert.ok(under.some((m) => m.via && m.label === '赤の行き先'));
  assert.deepEqual(objectiveLines(c.objective).map((l) => l.label), ['赤の行き先', '緑の行き先']);
  // くぼ地から たどる（赤が まだでも、緑の 行き先に 着く: 2行の 目標の 下の 行だけに して たどる）
  const r = traceArrow(c, HUB, C10A_OBJ.green0);
  assert.ok(r.ok, r.why);
  assert.equal(r.at.map, UNDER_ROOT10A.map);
  assert.ok(Math.abs(r.at.x - UNDER_ROOT10A.x) + Math.abs(r.at.y - UNDER_ROOT10A.y) <= 1);
  assert.ok(r.path.includes('mine3') && r.path.includes('c9b_shaft'), `カナトコ鉱山の おくから: ${r.path.join(' → ')}`);
  // 大地の下に 着いた 所（たてあなの 下）から 根まで 歩ける（しかけを とかなくても）
  const map = MAPS[UNDER_ROOT10A.map];
  const has = (f) => !!flags[f];
  const seen = new Set();
  const q = [[UNDER_POS.arrive.x, UNDER_POS.arrive.y]];
  let found = false;
  while (q.length && !found) {
    const [x, y] = q.shift();
    if (Math.abs(x - UNDER_ROOT10A.x) + Math.abs(y - UNDER_ROOT10A.y) === 1 && canStand(map, x + 0.5, y + 0.5, has)) found = true;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const k = `${x + dx},${y + dy}`;
      if (seen.has(k) || isBlocked(map, x + dx, y + dy, has)) continue;
      seen.add(k);
      q.push([x + dx, y + dy]);
    }
  }
  assert.ok(found, '大地の下の 着いた 所から 根の となりまで 歩ける');
  // ヒカリゴケの里へ ルーラで 来ても、根は 里の 西
  const v = warpDest(RURA_VILLAGE9B.id);
  assert.ok(UNDER_ROOT10A.x < v.x && Math.abs(UNDER_ROOT10A.y - v.y) <= 2, '根は 里の 真っ直ぐ 西');
});

test('第108回 矢印: 地図の 出入り口で 行けない 時は「はなす」で 空・ルーラの 行き方（雲の上の クモイ地方 など）', () => {
  const flags = Object.fromEntries([...UPTO('c10c_start'), SKY_FLAG].map((f) => [f, true]));
  const c = { flags, visited: {} };
  c.objective = objectiveFromFlags(c);
  assert.equal(questMarks(c, 'overworld').filter((m) => m.kind === 'main').length, 0, '世界地図には しるしが ない（雲の上へは 出入り口が ない）');
  const hop = questHop(c, 'overworld');
  assert.equal(hop?.how, 'fly');
  assert.equal(hop.to, 'kumoi');
  // くぼ地の 中では 森への 出口に しるし（その 先で 空へ）
  assert.ok(questMarks(c, 'c9a_crater').some((m) => m.kind === 'main' && m.via));
});

test('第108回 文: 書き換えた 文は 行き先・一言・進みぐあいの 表に そろって いて、前の 文は もう ない', () => {
  for (const [old, now] of CHANGED) {
    assert.ok(!KNOWN_OBJECTIVES.has(old), `前の 文は 知らない 文: ${old}`);
    const keys = PART3_KEYS.filter((k) => k.split('\n').includes(now));
    assert.ok(keys.length, `目標に ある: ${now}`);
    for (const k of keys) {
      assert.ok(OBJECTIVE_TARGETS[k]?.length, `行き先: ${k}`);
      assert.ok(OBJECTIVE_TALK[k], `一言: ${k}`);
      assert.ok(KNOWN_OBJECTIVES.has(k), `今の 文: ${k}`);
    }
    for (const l of now.split('\n')) assert.ok(l.length <= 52, `1行の 長さ: ${l}`);
    assert.ok(!/ソリトゥス|カイ/.test(now), 'カイ・ソリトゥスの 名前を 出さない');
    assert.ok(/[東西南北]|ルーラ|地下1階|おく|奥|広場/.test(now), `どっちへ（または どこから）: ${now}`);
  }
  // 緑の 根: 行き先は 大地の下の 西の かべの 根
  assert.deepEqual(CH10A_OBJECTIVE_TARGETS[C10A_OBJ.green0], [{ map: UNDER_ROOT10A.map, x: UNDER_ROOT10A.x, y: UNDER_ROOT10A.y }]);
  assert.match(C10A_OBJ.green0, /カナトコ鉱山/);
  assert.match(C10A_OBJ.green0, /ヒカリゴケの里/);
  assert.match(C10A_OBJ.green0, /西（左）/);
  assert.match(C10A_OBJ.green0, /調べよう/);
  // 2行の 目標の 形（行ごとに 行き先・2行まで）
  for (const k of PART3_KEYS) {
    assert.ok(k.split('\n').length <= 2, k);
    if (k.includes('\n')) assert.ok(k.split('\n').every((l) => OBJECTIVE_TARGETS[l]), `行ごとの 行き先: ${k}`);
  }
});

test('第108回 文: 前の 文の セーブは 進みぐあいから 新しい 文に なおる（2行の 目標も）', () => {
  const oldOf = (text) => text.split('\n').map((l) => (CHANGED.find(([, n]) => n === l) || [l])[0]).join('\n');
  let n = 0;
  for (const st of objectiveStates()) {
    const now = st.c.objective;
    const old = oldOf(now);
    if (old === now) continue;
    const c = { flags: { ...st.c.flags }, objective: old };
    assert.equal(repairObjective(c), true, `なおす: ${old}`);
    assert.equal(c.objective, now);
    n++;
  }
  assert.ok(n >= CHANGED.length, `${n}この 進みぐあいで ためした`);
});

test('第108回 文: ログインで 前の 文（緑：大地の下の…）が 新しい 文に なおる', async () => {
  const world = new GameWorld({ offline: true, rng: makeRng(10801), rateLimit: false });
  const { c } = await addPlayer(world, 'ソラ', 'c10_start', [SKY_FLAG, 'c10_r_stairs', 'c10_r_boss', 'c10_note_re']);
  c.objective = '緑：大地の下の、西のがけの大きな根へ';
  const w2 = new GameWorld({ offline: true, rng: makeRng(10802), rateLimit: false, data: JSON.parse(JSON.stringify(world.data)) });
  const b = new Bot(w2, c.name);
  await b.login();
  b.send({ t: 'play', id: c.id });
  await b.settle();
  assert.equal(w2.data.characters[c.id].objective, C10A_OBJ.green0);
});

test('第108回 ルーラ: ヒカリゴケの里・流れ星の窪地が 行き先に 出る（着いた 後だけ）・着く マスは 歩ける・里の 中で 唱えられる', () => {
  const before = { visited: { village: true }, flags: { c9_under: true } };
  assert.ok(!warpPlaces(before).includes(RURA_VILLAGE9B.id), '里に 着く 前は 出ない');
  assert.ok(!warpPlaces(before).includes(RURA_CRATER9A), '窪地は 第1幕の 前は 出ない');
  const after = { visited: { village: true }, flags: { c9_act1: true, c9_village: true } };
  assert.ok(warpPlaces(after).includes(RURA_VILLAGE9B.id), '前の 版で 里に 行った 人にも 出る（visited が まだ なくても）');
  assert.ok(warpPlaces(after).includes(RURA_CRATER9A));
  assert.equal(placeName(RURA_VILLAGE9B.id), 'ヒカリゴケの里');
  assert.equal(placeName(RURA_CRATER9A), '流れ星の窪地');
  assert.ok(!ruraShown('shrine', { shrine: true }, {}), '星見の丘は 出さない');
  const all = () => true;
  for (const id of [RURA_VILLAGE9B.id, RURA_CRATER9A, 'c11a_perch', 'c11b_city']) {
    const d = warpDest(id);
    assert.ok(canStand(MAPS[d.map], d.x, d.y, all) && canStand(MAPS[d.map], d.x, d.y, () => false), `${id}: 着く マスに 立てる`);
    assert.ok(ruraCastOk(d.map, d.x, d.y), `${id}: 着いた 所で また 唱えられる`);
  }
  assert.equal(MAPS.c9b_under.areaName(42, 34), 'ヒカリゴケの里');
  // 大地の下は 里の 外でも 唱えられる（広く 歩ける「世界」）。ダンジョンの 中では 唱えられない
  assert.equal(ruraCastOk('c9b_under', UNDER_POS.arrive.x + 0.5, UNDER_POS.arrive.y + 0.5), true);
  assert.equal(ruraCastOk('mine1', 19.5, 25.5), false);
  assert.equal(ruraCastOk('c11b_back', 17.5, 40.5), true, '月の都の うらの 町でも');
  // くぼ地・里の 中でも、章の とちゅうから 唱えられる（行き先に 出るのは 今までどおり しるしの あと）
  assert.equal(ruraCastOk(RURA_CRATER9A, 12.5, 15.5, { c9_starfall: true }), true);
  assert.equal(ruraCastOk(RURA_CRATER9A, 12.5, 15.5, { c9_act1: true }), true);
  assert.equal(ruraCastOk('c9b_under', 42.5, 34.5, { c9_under: true }), true);
  assert.equal(ruraCastOk('c9b_under', 42.5, 34.5, { c9_village: true }), true);
});

async function solo(seed) {
  const world = new GameWorld({ offline: true, rng: makeRng(seed), rateLimit: false });
  const bot = new Bot(world, 'ソラ');
  await bot.login();
  await bot.createAndPlay('mage');
  await bot.settle();
  const c = world.data.characters[bot.char.id];
  c.jobs.mage = { lv: 10, b: 999 };
  c.learned = [...(c.learned || []), 'rura'];
  return { world, bot, c };
}

test('第108回 ルーラ: 世界地図から ヒカリゴケの里へ 飛ぶ → 里の 中から ルーラで 村へ もどれる・里の 外でも 飛べる・洞窟では 天井に ぶつかる', async () => {
  const { world, bot, c } = await solo(10803);
  Object.assign(c.flags, Object.fromEntries(UPTO('c9_village').map((f) => [f, true])));
  c.visited = { village: true };
  c.mp = 300;
  bot.send({ t: 'menu', action: 'cast', who: 'self', id: 'rura', place: RURA_VILLAGE9B.id });
  await bot.settle();
  assert.equal(bot.s.map, 'c9b_under');
  const d = warpDest(RURA_VILLAGE9B.id);
  assert.ok(Math.abs(bot.s.x - d.x) < 1 && Math.abs(bot.s.y - d.y) < 1, `${bot.s.x},${bot.s.y}`);
  bot.send({ t: 'menu', action: 'cast', who: 'self', id: 'rura', place: 'village' });
  await bot.settle();
  assert.equal(bot.s.map, 'overworld', '里の 中では 唱えられる');
  // 大地の下の 里の 外（たてあなの 下）でも 飛べる
  world.placeSession(bot.s, 'c9b_under', UNDER_POS.arrive.x + 0.5, UNDER_POS.arrive.y + 0.5, 'down', true);
  await bot.settle();
  const mp = c.mp;
  bot.send({ t: 'menu', action: 'cast', who: 'self', id: 'rura', place: 'village' });
  await bot.settle();
  assert.equal(bot.s.map, 'overworld');
  assert.ok(c.mp < mp, 'MPを 使う');
  // 大地の下の 洞窟（大王の 屋敷）の 中では 天井に ぶつかる
  world.placeSession(bot.s, 'c9b_hall', 15.5, 21.5, 'up', true);
  await bot.settle();
  const mp2 = c.mp;
  bot.send({ t: 'menu', action: 'cast', who: 'self', id: 'rura', place: 'village' });
  await bot.settle();
  assert.equal(bot.s.map, 'c9b_hall');
  assert.equal(c.mp, mp2, 'MPは へらない');
  // 町の 地図（とまり木の島）でも 唱えられる
  world.placeSession(bot.s, 'c11a_perch', warpDest('c11a_perch').x, warpDest('c11a_perch').y, 'down', true);
  await bot.settle();
  bot.send({ t: 'menu', action: 'cast', who: 'self', id: 'rura', place: 'village' });
  await bot.settle();
  assert.equal(bot.s.map, 'overworld', '止まり木の島からも 飛べる');
});
