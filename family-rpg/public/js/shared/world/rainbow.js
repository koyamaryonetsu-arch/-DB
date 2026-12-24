// 第143回: 虹の ふもと（雨の 後・昼だけ。world/weather.js の bowSpot の 間 6分）
//
// ・ふもとの 光は 地図ごとに 1つ。場所は 地方と 天気の 番号だけから 計算（サーバーと みんなの 画面で 同じ 所）
// ・家族 それぞれが 1回ずつ 拾える（先に 着いた 人だけでは ない）。近づくだけで よい
// ・もらえる 物: 種・素材・まれに 卵（その 地図の 魔物の 強さで かわる）
// ・セーブ: c.bow = { 地方: さいごに 拾った 天気の 番号 }（小さい 数だけ。前の セーブは その まま 使える）
import { weatherFor, WX_MAPS } from './weather.js';
import { rainbowSpot, bowTaken } from '../rainbow-spot.js';
import { isNightFor } from './clock.js';
import { addItem } from '../stats.js';
import { ITEMS } from '../data/items.js';
import { MONSTERS } from '../data/monsters.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { MAT_DROPS } from '../data/loot.js';
import { runSteps } from './scripts.js';
import { grantEgg } from './eggs.js';
import { eggName, eggRarLabel } from '../data/eggs.js';

// ───── もらえる 物 ─────
// 種 … 能力が 少し 上がる 種（どれか 1つ）。素材は その 地方の 物
export const BOW_SEEDS = ['seed_hp', 'seed_mp', 'seed_str', 'seed_def', 'seed_agi', 'seed_mag'];
export const BOW_RATES = { egg: 0.08, seed: 0.37 }; // のこりは 素材 2こ
const EGG_THEMES = ['water', 'light', 'wind'];
// その 地図の 魔物の 素材（MAT_DROPS）と、強さの 目安
const matCache = new Map();
export function bowMats(map) {
  if (!matCache.has(map.id)) {
    const mats = new Set();
    let lv = 1;
    for (const z of Object.keys(map.spawnCounts || {})) for (const e of ENCOUNTER_TABLES[z] || []) for (const [sp] of e.group) {
      if (MAT_DROPS[sp] && ITEMS[MAT_DROPS[sp][0]]) mats.add(MAT_DROPS[sp][0]);
      lv = Math.max(lv, MONSTERS[sp]?.lv || 1);
    }
    matCache.set(map.id, { mats: mats.size ? [...mats] : ['star_shard'], lv });
  }
  return matCache.get(map.id);
}

// world.js の onMove から（マスが かわった 時）
export function bowCheck(world, s, map) {
  if (s.busy || s.flying || s.away || !WX_MAPS[map.id]) return;
  const w = weatherFor(world, s, map);
  if (!w?.bowSpot || isNightFor(world, s) || bowTaken(s.char, w.region, w.slot)) return;
  const p = rainbowSpot(map, w.region, w.slot);
  if (!p || Math.hypot(p.x + 0.5 - s.x, p.y + 0.6 - s.y) > 1.6) return;
  pickBow(world, s, map, w);
}
// 拾った 物の 文（1つだけの 時も）
export const bowText = (a, b = null) => (!b ? `${ITEMS[a].name}を拾った！` : a === b ? `${ITEMS[a].name}を2つ拾った！` : `${ITEMS[a].name}と、${ITEMS[b].name}を拾った！`);
export function pickBow(world, s, map, w) {
  const c = s.char, { mats, lv } = bowMats(map), r = world.rng.next();
  const steps = [['sfx', 'sparkle'], ['say', null, '虹のふもとに着いた！\n七色の光が、ふわりと集まってくる…。']];
  let egg = r < BOW_RATES.egg ? grantEgg(world, c, { theme: world.rng.pick(EGG_THEMES) }, Math.max(1, Math.min(99, Math.round(lv / 2)))) : null;
  if (egg) {
    egg.egg.bow = true;
    steps.push(['showEgg', egg.egg], ['sfx', 'item'], ['say', null, `なんと、光の中に、魔物の卵があった！\n${c.name}は${eggName(egg.egg)}（${eggRarLabel(egg.egg)}）を手に入れた！${egg.where === 'box' ? '\n（卵の預かり所へ送った）' : ''}`], ['showEgg', null]);
  } else if (r < BOW_RATES.egg + BOW_RATES.seed) {
    const id = world.rng.pick(BOW_SEEDS);
    addItem(c, id, 1);
    steps.push(['sfx', 'item'], ['say', null, `${c.name}は${bowText(id)}`]);
  } else {
    const a = world.rng.pick(mats), b = world.rng.pick(mats);
    for (const id of [a, b]) addItem(c, id, 1);
    steps.push(['sfx', 'item'], ['say', null, `${c.name}は${bowText(a, b)}`]);
  }
  c.bow = { ...(c.bow && typeof c.bow === 'object' ? c.bow : {}), [w.region]: w.slot };
  world.markDirty();
  world.sendSelf(s);
  runSteps(world, s, steps);
}
