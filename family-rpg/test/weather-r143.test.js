// 第143回: 天気（world/weather.js）・戦いへの 効き目（battle-sky.js）
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { GameWorld } from '../public/js/shared/world/world.js';
import { makeRng } from '../public/js/shared/rng.js';
import { MAPS } from '../public/js/shared/maps/index.js';
import { DAY_MS } from '../public/js/shared/world/clock.js';
import {
  WX, WX_MAPS, WX_REGIONS, WX_SLOT_MS, WX_DECK, RAINBOW_MS, wxDeck, wxStart, wxSlot, wxLocal, wxPlace, weatherAtPlace, wxForecast, isWet, weatherFor,
} from '../public/js/shared/world/weather.js';
import { SKY_UP, SKY_DOWN, SKY_GLAD_TURNS, skyMult, skyForBattle, skyLines, skyGladTurns } from '../public/js/shared/battle-sky.js';
import { startFieldBattle, startFixedBattle } from '../public/js/shared/world/battles.js';
import { Bot } from './helpers.js';

const OW = MAPS.overworld;
const no = () => false;
// その 天気が まんなかに ある 時こく（from から 先で）
export function whenKind(map, x, y, kind, from = 1.7e12, ok = () => true) {
  for (let t = from; t < from + 400 * WX_SLOT_MS; t += 30000) {
    const w = weatherAtPlace(map, x, y, t, no);
    if (w && w.kind === kind && w.k > 0.99 && ok(w, t)) return t;
  }
  throw new Error(`${kind} が 来ない`);
}

test('天気の 山札: 晴れと くもりで 6わり・悪い 天気は となり合わない・どの 地方も', () => {
  for (const r of WX_REGIONS) {
    let prev = null;
    for (let d = 0; d < 30; d++) {
      const deck = wxDeck(r, d);
      assert.equal(deck.length, WX_DECK);
      const n = (k) => deck.filter((x) => x === k).length;
      assert.deepEqual([n('clear'), n('cloud'), n('rain'), n('thunder'), n('fog'), n('wind')], [8, 4, 3, 2, 1, 2]);
      for (const k of deck) {
        if (prev && !['clear', 'cloud'].includes(prev)) assert.ok(['clear', 'cloud'].includes(k), `${r} ${d}`);
        prev = k;
      }
    }
  }
});

test('1つの 天気は 8〜12分・前後 1分で 少しずつ・切れ目で とばない', () => {
  for (let i = 0; i < 400; i++) {
    const len = wxStart('midrina', i + 1) - wxStart('midrina', i);
    assert.ok(len >= 8 * 60000 && len <= 12 * 60000, String(len));
  }
  let last = null;
  for (let t = 1.7e12; t < 1.7e12 + 40 * WX_SLOT_MS; t += 2000) {
    const w = weatherAtPlace(OW, 80, 80, t);
    assert.ok(w.k >= 0 && w.k <= 1 && w.cover >= 0 && w.cover <= 1 && w.left > 0);
    const s = wxSlot(w.region, t);
    assert.ok(s.start <= t && t < s.end);
    if (last) {
      assert.ok(Math.abs(last.cover - w.cover) < 0.05);
      if (last.kind !== w.kind) assert.ok(last.k < 0.05 && w.k < 0.05, '切れ目では どちらも うすい');
    }
    last = w;
  }
});

test('雨の 後の 3分は 虹・天気の ある マップは 本当に ある・寒い 所は 雪・砂の 国は 砂ぼこり', () => {
  let bows = 0;
  for (let i = 1.7e12 / WX_SLOT_MS | 0, n = 0; n < 60; i++, n++) {
    const t = wxStart('midrina', i) + RAINBOW_MS / 2;
    const w = weatherAtPlace(OW, 80, 80, t);
    assert.equal(w.bow > 0.9, isWet(w.prev));
    assert.equal(w.bowSpot, isWet(w.prev));
    if (w.bow) bows++;
    assert.equal(weatherAtPlace(OW, 80, 80, wxStart('midrina', i) + RAINBOW_MS + 1000).bow, 0);
  }
  assert.ok(bows > 8);
  for (const id of Object.keys(WX_MAPS)) assert.ok(MAPS[id] && MAPS[id].kind !== 'dungeon', id);
  assert.equal(wxLocal('rain', 'cold'), 'snow');
  assert.equal(wxLocal('rain', 'sand'), 'sand');
  assert.equal(wxPlace(MAPS.north, 40, 20, no)?.climate, 'cold');
  // ふぶき・砂嵐・湯けむり・火の粉・洞窟・塔 は 今の まま
  for (const id of ['north', 'south', 'sand_sea']) {
    const m = MAPS[id];
    for (let y = 0; y < m.h; y += 3) for (let x = 0; x < m.w; x += 3) if (['steam', 'embers', 'sandstorm', 'blizzard'].includes(m.weatherAt(x, y))) assert.equal(wxPlace(m, x, y, no), null);
  }
  for (const m of Object.values(MAPS)) if (m.kind === 'dungeon') assert.equal(wxPlace(m, 5, 5, no), null, m.id);
  // 夕やけの 空の 物語の 間は 天気なし
  assert.equal(wxPlace(MAPS.kumoi, 40, 30, (f) => f === MAPS.kumoi.dusk.flag), null);
  assert.ok(wxPlace(MAPS.kumoi, 40, 30, no));
});

test('かれ川の 国は 水が もどるまで 雨なし・風の 国は 風が もどるまで 風の 日なし', () => {
  const seen = { dry: new Set(), wet: new Set(), calm: new Set(), windy: new Set() };
  for (let t = 1.7e12; t < 1.7e12 + 60 * WX_SLOT_MS; t += 120000) {
    seen.dry.add(weatherAtPlace(MAPS.c12c_field, 10, 10, t, no).kind);
    seen.wet.add(weatherAtPlace(MAPS.c12c_field, 10, 10, t, (f) => f === 'c12_act3').kind);
    seen.calm.add(weatherAtPlace(MAPS.c13c_field, 10, 10, t, no).kind);
    seen.windy.add(weatherAtPlace(MAPS.c13c_field, 10, 10, t, (f) => f === 'c13_act3').kind);
  }
  assert.ok(!seen.dry.has('rain') && !seen.dry.has('thunder') && seen.wet.has('rain'));
  assert.ok(!seen.calm.has('wind') && seen.windy.has('wind') && seen.calm.has('rain'));
});

test('天気を 当てる: つぎの 天気が 本当に 来る', () => {
  for (let t = 1.7e12; t < 1.7e12 + 30 * WX_SLOT_MS; t += 7 * 60000) {
    const f = wxForecast(OW, 80, 80, t);
    const w = weatherAtPlace(OW, 80, 80, t);
    assert.equal(weatherAtPlace(OW, 80, 80, t + w.left + 1000).kind, f.next);
    assert.ok(WX[f.next] && f.min >= 1);
  }
});

async function family(now) {
  const clock = { now };
  const world = new GameWorld({ offline: false, rng: makeRng(7), rateLimit: false, weather: true, now: () => clock.now });
  const bots = [];
  for (const n of ['ソラ', 'ウミ']) {
    const b = new Bot(world, n);
    await b.login();
    await b.createAndPlay('mage');
    await b.settle();
    const c = world.data.characters[b.char.id];
    c.flags.p_opening = true;
    bots.push(b);
  }
  return { world, clock, bots, ss: [...world.sessions.values()].filter((s) => s.inWorld) };
}

test('家族 2人で 同じ 天気・宿屋で 時間が ずれても 同じ・セーブに 入れない', async () => {
  const t = whenKind(OW, 80, 80, 'rain');
  const { world, ss } = await family(t);
  assert.equal(ss.length, 2);
  ss[1].char.timeShift = DAY_MS / 2;
  for (const s of ss) { s.map = 'overworld'; s.x = 80.5; s.y = 80.5; }
  const a = weatherFor(world, ss[0], OW), b = weatherFor(world, ss[1], OW);
  assert.deepEqual(a, b);
  assert.equal(a.kind, 'rain');
  // 画面の 計算（時こくだけ そろえた もの）と 同じ
  assert.deepEqual(weatherAtPlace(OW, ss[0].x, ss[0].y, world.now(), no), a);
  assert.ok(!/"(weather|wx)"/.test(JSON.stringify(ss[0].char)));
});

test('戦い: 雨の 日は 水と 雷が 1わり 強く 火が 1わり 弱い（敵も 味方も）。ボス・決まった 戦いには 効かない', async () => {
  const t = whenKind(OW, 80, 80, 'rain');
  const { world, ss } = await family(t);
  const s = ss[0];
  s.map = 'overworld'; s.x = 80.5; s.y = 80.5; s.busy = null; s.invuln = 0;
  const ctx = startFieldBattle(world, s, { id: 'mx', group: ['pururin'], table: 'plains', zone: 'plains', state: 'wander' });
  const b = ctx.battle;
  assert.equal(b.sky, 'rain');
  assert.equal(b.snapshot().sky, 'rain');
  assert.equal(b.snapshot().skyLook, 'rain');
  const hit = (from, to, element) => { to.hp = to.maxHp = 99999; b.damage(from, to, 100, { id: from.id, lines: [], upd: [] }, { element }); return 99999 - to.hp; };
  const [me, foe] = [b.allies[0], b.enemies[0]];
  const base = (from, to, el) => { b.sky = null; const v = hit(from, to, el); b.sky = 'rain'; return v; };
  for (const [from, to] of [[me, foe], [foe, me]]) {
    assert.equal(hit(from, to, 'water'), Math.round(base(from, to, 'water') * SKY_UP));
    assert.equal(hit(from, to, 'fire'), Math.round(base(from, to, 'fire') * SKY_DOWN));
    assert.equal(hit(from, to, 'phys'), base(from, to, 'phys'));
  }
  assert.ok(skyLines(b.snapshot())[0].includes('雨がふっている'));
  // ボス
  const s2 = ss[1];
  s2.map = 'overworld'; s2.x = 80.5; s2.y = 80.5; s2.busy = null;
  startFixedBattle(world, s2, [s2], 'treant');
  const boss = world.battles.get(s2.battleId).battle;
  assert.equal(boss.sky, null);
  assert.equal(boss.snapshot().sky, undefined);
  assert.equal(skyMult({ sky: 'rain', boss: true }, 'water'), 1);
});

test('天気の 効き目の きまり: うすい 間・夜の 晴れ・くもりは なし。天気の 職業の 人は 自分の 天気で 技が 2回 長く 続く', () => {
  assert.equal(skyForBattle({ kind: 'rain', k: 0.3 }), null);
  assert.equal(skyForBattle({ kind: 'clear', k: 1 }, true), null);
  assert.equal(skyForBattle({ kind: 'clear', k: 1 }, false), 'clear');
  assert.equal(skyForBattle({ kind: 'cloud', k: 1 }), null);
  assert.equal(skyForBattle(null), null);
  assert.equal(skyGladTurns({ sky: 'rain' }, { job: 'kishou' }, 'rain'), SKY_GLAD_TURNS);
  assert.equal(skyGladTurns({ sky: 'rain' }, { job: 'kishou' }, 'sun'), 0);
  assert.equal(skyGladTurns({ sky: 'rain' }, { job: 'mage' }, 'rain'), 0);
  assert.equal(skyLines({ sky: 'clear' }, 'clear').length, 0);
});

// ───── 画面（canvas なしで たしかめられる ところ）─────
import { rainCount, QUALITY, RAIN_MAX, puddleAt } from '../public/js/client/render/sky-fx.js';
import { rainbowSpot, bowLand } from '../public/js/shared/rainbow-spot.js';
import { isBlocked } from '../public/js/shared/maps/index.js';

test('雨の つぶ: 弱い きかいでは へらす・大きい 画面でも 上限', () => {
  const full = rainCount(130, 281, QUALITY[0]), weak = rainCount(130, 281, QUALITY[2]);
  assert.ok(full > 60 && full <= RAIN_MAX);
  assert.ok(weak <= full * 0.4 && weak > 10);
  assert.ok(rainCount(1000, 1000, 1) <= RAIN_MAX);
  assert.ok(typeof puddleAt(OW, 97, 58) === 'boolean');
});

test('虹の ふもと: どの 地方でも 歩いて 行ける 地面・計算は いつも 同じ', () => {
  for (const [id, e] of Object.entries(WX_MAPS)) {
    const m = MAPS[id];
    assert.ok(bowLand(m).length > 20, id);
    for (let i = 0; i < 12; i++) {
      const p = rainbowSpot(m, e.region, 5000 + i);
      assert.deepEqual(p, rainbowSpot(m, e.region, 5000 + i));
      assert.equal(isBlocked(m, p.x, p.y, no), false, id);
    }
  }
});

// ───── うれしい 事 ─────
import { eggSteps } from '../public/js/shared/world/eggs.js';
import { bowCheck, BOW_SEEDS } from '../public/js/shared/world/rainbow.js';
import { mapState, spawnSymbols } from '../public/js/shared/world/monsters.js';
import { WX_MONS, WX_VARIANT, wxGroup, wxMonHint } from '../public/js/shared/data/weather-mons.js';
import { SCRIPTS } from '../public/js/shared/data/story.js';
import { TELLERS, TALKERS } from '../public/js/shared/data/weather-talk.js';
import { WXQ, WXQ_FOLKS, wxSubQuests } from '../public/js/shared/data/weather-quest.js';
import { subQuests } from '../public/js/shared/data/quest-targets.js';
import { MONSTERS } from '../public/js/shared/data/monsters.js';
import { ENCOUNTER_TABLES } from '../public/js/shared/data/encounters.js';
import { skyCtx } from '../public/js/shared/world/weather.js';
import { SkyFx } from '../public/js/client/render/sky-fx.js';

const dayAt = (t, s) => { s.char.timeShift = ((0.3 * DAY_MS - (t % DAY_MS)) % DAY_MS + DAY_MS) % DAY_MS; };

test('魔物: 雨の日だけの 色ちがい・会いやすい 魔物・天気が かわると いなくなる', async () => {
  const have = Object.keys(MONSTERS);
  for (const [z, t] of Object.entries(WX_MONS)) for (const [k, sp] of Object.entries(t)) {
    assert.ok(ENCOUNTER_TABLES[z] && MONSTERS[sp] && !MONSTERS[sp].boss, `${z} ${sp}`);
    assert.ok(MONSTERS[`v_${WX_VARIANT[k]}_${sp}`].variant);
    assert.ok(!have.includes(`v_${WX_VARIANT[k]}_${sp}`), '図鑑の 数に 入らない');
  }
  assert.ok(wxMonHint('frog').includes('雨の日'));
  assert.equal(wxMonHint('rockman'), '');
  const rng = makeRng(3);
  let n = 0, color = 0;
  for (let i = 0; i < 4000; i++) { const g = wxGroup(rng, 'plains', 'rain'); if (g) { n++; if (g[0] === 'v_rain_frog') color++; } }
  assert.ok(n > 1050 && n < 1350 && color > 200 && color < 400, `${n} ${color}`);
  const t = whenKind(OW, 80, 80, 'rain');
  const { world, clock, ss } = await family(t);
  const s = ss[0];
  s.map = 'overworld'; s.x = 80.5; s.y = 80.5;
  const ms = mapState(world, 'overworld');
  for (let i = 0; i < 260; i++) spawnSymbols(world, ms, 1000, [s]);
  const wet = [...ms.symbols.values()].filter((q) => q.wx);
  assert.ok(wet.length > 3 && wet.every((q) => q.wx === 'rain'), String(wet.length));
  clock.now += 13 * 60000;
  for (let i = 0; i < 80; i++) spawnSymbols(world, ms, 1000, [s]);
  assert.equal([...ms.symbols.values()].filter((q) => q.wx === 'rain').length, 0);
});

test('虹の ふもと: 家族 それぞれが 1回ずつ・夜は なし・つぎの 雨の 後は また 拾える', async () => {
  let t = 1.7e12;
  while (!(weatherAtPlace(OW, 80, 80, t).bow > 0.99)) t += 10000;
  const { world, clock, ss } = await family(t);
  const w = weatherAtPlace(OW, 80, 80, t), p = rainbowSpot(OW, w.region, w.slot);
  const count = (c) => c.items.reduce((a, i) => a + i.n, 0) + (c.eggs?.length || 0);
  for (const s of ss) {
    s.map = 'overworld'; s.x = p.x + 0.5; s.y = p.y + 0.5; s.busy = null; s.flying = false;
    dayAt(t + DAY_MS / 2, s); // 夜
    const before = count(s.char);
    if (s.char === ss[0].char) { bowCheck(world, s, OW); assert.equal(count(s.char), before, '夜は 拾えない'); }
    dayAt(t, s);
    bowCheck(world, s, OW);
    assert.ok(count(s.char) > before, s.char.name);
    const after = count(s.char);
    s.busy = null;
    bowCheck(world, s, OW);
    assert.equal(count(s.char), after, '2回目は なし');
    assert.deepEqual(s.char.bow, { midrina: w.slot });
  }
  clock.now += 7 * 60000;
  assert.equal(weatherAtPlace(OW, 80, 80, clock.now).bowSpot, false);
  assert.equal(BOW_SEEDS.length, 6);
});

test('卵: 晴れの 昼は 1わり 早い・夜と 雨は いつもの 数', async () => {
  const { world, clock, ss } = await family(whenKind(OW, 80, 80, 'clear'));
  const s = ss[0];
  const walk = (sky) => { s.char.eggs = [{ id: 'e', theme: 'fire', rar: 'sr', lv: 5, steps: 0, need: 6000, at: 1 }]; s.eggSun = 0; for (let i = 0; i < 100; i++) eggSteps(world, s, 1, sky); return s.char.eggs[0].steps; };
  dayAt(clock.now, s);
  assert.equal(walk({ kind: 'clear' }), 110);
  assert.equal(walk({ kind: 'rain' }), 100);
  assert.equal(walk(null), 100);
  dayAt(clock.now + DAY_MS / 2, s);
  assert.equal(walk({ kind: 'clear' }), 100);
});

test('せりふ: 雨の日の ひとことは いつもの ことばの 前に・天気が ない 世界では いつも通り・当てる 人は 各部に 1人', async () => {
  const x = (sky) => ({ c: {}, flag: () => false, has: () => false, count: () => 0, quest: () => 0, kills: () => 0, night: false, sky });
  const base = SCRIPTS.v_woman(x(null)), rain = SCRIPTS.v_woman(x({ look: 'rain' }));
  assert.equal(rain.length, base.length + 1);
  assert.deepEqual(rain.slice(1), base);
  assert.deepEqual(SCRIPTS.v_woman(x({ look: 'cloud' })), base);
  const ids = new Set(Object.values(MAPS).flatMap((m) => m.npcs.map((n) => n.script)));
  for (const id of [...Object.keys(TELLERS), ...Object.keys(TALKERS)]) assert.ok(ids.has(id) && SCRIPTS[id], id);
  assert.equal(Object.keys(TELLERS).length, 4);
  const t = SCRIPTS.wx_teller1(x({ now: 'rain', next: 'clear', min: 4, bow: true, look: 'rain' })).map((q) => q[2]).join('');
  assert.ok(t.includes('あと4分') && t.includes('晴れ') && t.includes('虹'));
  const { world, ss } = await family(whenKind(OW, 49, 40, 'rain'));
  ss[0].map = 'overworld'; ss[0].x = 49.5; ss[0].y = 40.5;
  assert.equal(skyCtx(world, ss[0]).look, 'rain');
  world.weatherOn = false;
  assert.equal(skyCtx(world, ss[0]), null);
});

test('雨の日の たのまれごと: 雨の 間だけ 出る・3人に 正しい かさ・さいごに ごほうび', async () => {
  const { world, clock, ss } = await family(whenKind(OW, 52, 42, 'rain'));
  const s = ss[0];
  s.map = 'overworld'; s.x = 52.5; s.y = 42.5;
  assert.equal(world.hasFlagFn(s)('@rain'), true);
  let fine = clock.now;
  while (weatherAtPlace(OW, 52, 42, fine).kind !== 'clear' || weatherAtPlace(OW, 52, 42, fine).k < 0.9) fine += 20000;
  clock.now = fine;
  assert.equal(world.hasFlagFn(s)('@rain'), false);
  const flags = { [WXQ.on]: true };
  const x = () => ({ c: {}, flag: (f) => !!flags[f], partyChars: () => [] });
  const f = (k) => !!flags[k];
  assert.equal(subQuests({ flags, items: [], keyItems: [] }).filter((q) => q.name === WXQ.name).length, 1);
  for (const p of WXQ_FOLKS) {
    const ch = SCRIPTS[p.npc](x()).find((q) => q[0] === 'choice');
    assert.equal(ch[1 + 1].length, 4);
    const sets = ch[3].map((st) => st.some((q) => q[0] === 'flag' && q[1] === p.id));
    assert.deepEqual(sets.map((v, i) => (v ? i : -1)).filter((i) => i >= 0), [p.right]);
    assert.equal(wxSubQuests({}, f)[0].ready, false);
    flags[p.id] = true;
  }
  assert.equal(wxSubQuests({}, f)[0].ready, true);
  const end = SCRIPTS.wxq_chiko(x());
  assert.ok(end.some((q) => q[0] === 'flag' && q[1] === WXQ.done) && end.some((q) => q[0] === 'item'));
});

test('画面: 物語の 場面（人が 出る・カメラ・夜の えんしゅつ）の 間は 天気を 出さない', () => {
  const field = { actors: new Map(), nightOverride: null, me: { x: 1, y: 1 }, map: OW, game: {} };
  const fx = new SkyFx(field);
  assert.equal(fx.staged(), false);
  for (const [k, v] of [['lookAt', { x: 1, y: 1 }], ['nightOverride', true], ['actors', new Map([['a', {}]])], ['stageView', {}], ['weatherOverride', 'snow']]) {
    const old = field[k]; field[k] = v;
    assert.equal(fx.staged(), true, k);
    field[k] = old;
  }
});

test('雨の日の たのまれごとを 本当に 遊ぶ（受ける → ちがう かさ → 正しい かさ 3人 → ごほうび）', async () => {
  const { world, bots } = await family(whenKind(OW, 52, 42, 'rain', 1.7e12, (w) => w.left > 200000));
  const b = bots[0], s = b.s, c = world.data.characters[b.char.id];
  c.flags.c1_clear = true;
  const go = (x, y) => { s.busy = null; world.placeSession(s, 'overworld', x + 0.5, y + 0.5, 'up', true); s.invuln = 1e9; };
  const at = async (id, x, y, choice) => { go(x, y); await b.settle(); b.choice = choice; await b.talk(id); };
  await at('wxq_yone', 38, 41, 0);
  assert.ok(!c.flags.wxq_a, '受ける 前は 渡せない');
  await at('wxq_chiko', 52, 42, 0);
  assert.equal(c.flags[WXQ.on], true);
  await at('wxq_yone', 38, 41, 2);
  assert.ok(!c.flags.wxq_a, 'ちがう かさ');
  await at('wxq_yone', 38, 41, 0);
  await at('wxq_nana', 70, 50, 1);
  await at('wxq_rui', 50, 55, 2);
  assert.ok(c.flags.wxq_a && c.flags.wxq_b && c.flags.wxq_c);
  const gold = c.gold;
  await at('wxq_chiko2', 52, 42, 0);
  assert.equal(c.flags[WXQ.done], true);
  assert.equal(c.gold, gold + 800);
  assert.ok(c.items.some((i) => i.id === 'seed_agi'));
});
