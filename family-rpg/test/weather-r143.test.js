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
