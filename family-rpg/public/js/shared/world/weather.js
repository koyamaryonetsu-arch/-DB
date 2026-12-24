// 第143回: 天気（せかいの 空もよう）
//
// ・天気は 時計（world.now() ＝ サーバーの 時こく）と 地方だけから 計算する。セーブには 入れない
//   → 家族みんなが 同じ 地方で 同じ 天気。つなぎなおしても 同じ。サーバーと 画面が 同じ 答え（画面は game.timeOffset で そろえた 時こく）
//   （昼と 夜は 宿屋で 休むと ずれる〈world/clock.js の timeShift〉が、天気は ずれない）
// ・1つの 天気（slot）は 10分。切れ目は ±1分 ゆれる ＝ 8〜12分。前後 1分で 少しずつ かわる
// ・20こ（200分）で 1組の「山札」。晴れ 8・くもり 4・雨 3・雷雨 2・霧 1・風 2 ＝ 晴れと くもりで 6わり
//   晴れ・くもり いがいは となり合わない（雨の 後は かならず 晴れか くもり）。雨の 前は なるべく くもり
// ・雨・雷雨の 後の 3分は 虹（昼だけ。その 人の 時計が 夜なら 虹は 見えない）。ふもとの 光は 6分 のこる
// ・寒い 地方（マップの 天気が 'snow'）は 雨・雷雨の かわりに 雪、砂の 地方（'sand'）は 雨・風の かわりに 砂ぼこり
//   （雷雨の 番だけは 砂ばくにも 雨が ふる ＝ めぐみの雨）
// ・ふぶき・砂嵐・火の粉・湯けむりの 場所、洞窟・塔・家の 中、夕やけの 物語の 間（map.dusk）は 今まで どおり（ここでは null）
// サーバーでも ブラウザでも 使う（canvas・DOM なし）

import { MAPS } from '../maps/index.js';
import { isNightFor } from './clock.js';
import { C15A } from '../maps/c15a-flags.js';

export const WX_SLOT_MS = 10 * 60 * 1000;
export const WX_JITTER_MS = 60 * 1000;
export const WX_FADE_MS = 60 * 1000;
export const RAINBOW_MS = 3 * 60 * 1000;
// 虹の ふもとの 光が のこる 時間（虹が うすく なってからも 少し）
export const RAINBOW_SPOT_MS = 6 * 60 * 1000;
export const WX_DECK = 20;

// 名前・雲の 多さ（cover。0〜1。空の くらさ・時計の しるし）
export const WX = {
  clear: { name: '晴れ', cover: 0 },
  cloud: { name: 'くもり', cover: 0.55 },
  rain: { name: '雨', cover: 0.8 },
  thunder: { name: '雷雨', cover: 1 },
  fog: { name: '霧', cover: 0.4 },
  wind: { name: '風の強い日', cover: 0.12 },
  snow: { name: '雪', cover: 0.45 },
  sand: { name: '砂ぼこり', cover: 0.1 },
};
export const WX_KINDS = Object.keys(WX);
export const RAINBOW_NAME = '虹';
export const isWet = (kind) => kind === 'rain' || kind === 'thunder';

// ───── 天気の ある マップ（屋外）→ 地方 ─────
//   gate … 物語で その 天気が まだ おきない 所（[フラグ, その 天気…]。フラグが たつまで は 晴れ／くもり）
//   bare … マップの 天気が ない（null）所は 今の まま 天気なし（雪国の 火の山・温泉の まわり）
//     かれ川の 国 … 水が もどるまで 雨は ふらない / 風の 国 … 大風車の 風が もどるまで 風の 強い 日は ない
//   ここに ない マップ（星の海・月の都・霧の 谷・洞窟 など）は 天気が かわらない
const AQUA = [['c12_act3', 'rain', 'thunder']], WINDEL = [['c13_act3', 'wind']];
export const WX_MAPS = {
  overworld: { region: 'midrina' },
  sea: { region: 'kaze' },
  north: { region: 'shiro', bare: true },
  south: { region: 'kogane' }, duna: { region: 'kogane' }, sand_sea: { region: 'kogane' },
  kumoi: { region: 'kumoi' }, hanono: { region: 'kumoi' }, hoshiyomi: { region: 'kumoi' },
  overworld_past: { region: 'p_midrina' }, c7_field: { region: 'p_kogane' }, c7s_sea: { region: 'p_kumoi' }, c7i_snow: { region: 'p_shiro', bare: true },
  c12b_sea: { region: 'aqua' }, c12b_light: { region: 'aqua' }, c12b_town: { region: 'aqua' },
  c12c_field: { region: 'aqua', gate: AQUA }, c12c_village: { region: 'aqua', gate: AQUA }, c12c_capital: { region: 'aqua', gate: AQUA }, c12d_lake: { region: 'aqua', gate: AQUA },
  c13a_road: { region: 'minori' }, c13a_town: { region: 'minori' }, c13a_village: { region: 'minori' },
  c13b_field: { region: 'akari' }, c13b_town: { region: 'akari' }, c13b_cliff: { region: 'akari' },
  c13c_field: { region: 'kazeguni', gate: WINDEL }, c13c_town: { region: 'kazeguni', gate: WINDEL }, c13c_village: { region: 'kazeguni', gate: WINDEL }, c13c_peak: { region: 'kazeguni', gate: WINDEL },
  c13d_lake: { region: 'mizuumi' },
  // 第150回: 第5部 第1章（climate … 海岸は にわか雨と 強い 風、草の 海は 風。卵が かえる 夜までは 雨が ふらない）
  c15a_beach: { region: 'daichi', climate: 'coast', gate: [[C15A.hatch, 'rain']] }, c15a_grass: { region: 'daichi', climate: 'meadow' },
};
export const WX_REGIONS = [...new Set(Object.values(WX_MAPS).map((m) => m.region))];

// 決まった 場所の 天気（今の まま。ここでは 天気を かえない）
const FIXED = new Set(['blizzard', 'sandstorm', 'embers', 'steam']);

// ───── 山札（しゅ から いつも 同じ ならび）─────
function seedOf(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function wxRng(str) {
  let a = seedOf(str);
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (list, rnd) => {
  for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return list;
};
const SPECIAL = ['rain', 'rain', 'rain', 'thunder', 'thunder', 'fog', 'wind', 'wind'];
const deckCache = new Map();
export function wxDeck(region, d) {
  const key = `${region}|${d}`;
  const hit = deckCache.get(key);
  if (hit) return hit;
  const rnd = wxRng(`deck|${key}`);
  const out = new Array(WX_DECK).fill('clear');
  // 晴れ・くもり いがいの 8こ: 0 番は かならず 晴れ／くもり、となり合わない（12の 中から 8つ えらんで 間を あける）
  const n = SPECIAL.length, slots = WX_DECK - n;
  const at = shuffle(Array.from({ length: slots }, (_, i) => i), rnd).slice(0, n).sort((a, b) => a - b).map((c, i) => c + i + 1);
  const kinds = shuffle([...SPECIAL], rnd);
  at.forEach((p, i) => { out[p] = kinds[i]; });
  // くもり 4こ: 雨の 前で、雨の 後（虹）でない 所から
  const after = (p) => p === 0 || isWet(out[p - 1]);
  const fine = out.map((k, i) => (k === 'clear' ? i : -1)).filter((i) => i >= 0);
  const rank = (p) => (after(p) ? 2 : isWet(out[p + 1]) ? 0 : 1);
  shuffle(fine, rnd).sort((a, b) => rank(a) - rank(b)).slice(0, 4).forEach((p) => { out[p] = 'cloud'; });
  if (deckCache.size > 200) deckCache.clear();
  deckCache.set(key, out);
  return out;
}
export const wxBase = (region, i) => wxDeck(region, Math.floor(i / WX_DECK))[((i % WX_DECK) + WX_DECK) % WX_DECK];

// ───── 時間 ─────
const phaseCache = new Map();
const phaseOfRegion = (region) => {
  if (!phaseCache.has(region)) phaseCache.set(region, Math.floor(wxRng(`phase|${region}`)() * WX_SLOT_MS));
  return phaseCache.get(region);
};
// i 番の 天気が 始まる 時こく
export function wxStart(region, i) {
  const j = (wxRng(`jit|${region}|${i}`)() * 2 - 1) * WX_JITTER_MS;
  return Math.round(i * WX_SLOT_MS + phaseOfRegion(region) + j);
}
export function wxSlot(region, now) {
  let i = Math.floor((now - phaseOfRegion(region)) / WX_SLOT_MS);
  if (now < wxStart(region, i)) i--;
  else if (now >= wxStart(region, i + 1)) i++;
  return { i, start: wxStart(region, i), end: wxStart(region, i + 1) };
}

// 地方の 天気 → その 場所（climate … 'mild' | 'cold' | 'sand'）の 天気
export function wxLocal(kind, climate) {
  if (climate === 'coast') return kind === 'thunder' ? 'rain' : kind === 'fog' ? 'wind' : kind; // 第5部の 海岸
  if (climate === 'meadow') return isWet(kind) || kind === 'fog' ? 'wind' : kind; // 第5部の 草の 海
  if (climate === 'cold') return isWet(kind) ? 'snow' : kind;
  if (climate === 'sand') return kind === 'thunder' ? 'rain' : kind === 'rain' || kind === 'wind' ? 'sand' : kind === 'fog' ? 'clear' : kind;
  return kind;
}

// その 場所に 天気が あるか（ない ときは null）→ { region, climate, gate }
export function wxPlace(map, x, y, hasFlag = () => false) {
  const e = map && Object.prototype.hasOwnProperty.call(WX_MAPS, map.id) ? WX_MAPS[map.id] : null;
  if (!e) return null;
  // 夕やけ・くらい 空の 物語の 間（千年前の うすい 色は べつ）
  const d = map.dusk;
  if (d && !map.past && (!d.flag || hasFlag(d.flag)) && !(d.until && hasFlag(d.until))) return null;
  const own = map.weatherAt ? map.weatherAt(Math.floor(x), Math.floor(y)) : map.weather || null;
  if (FIXED.has(own) || (e.bare && !own)) return null;
  return { region: e.region, climate: e.climate || (own === 'snow' ? 'cold' : own === 'sand' ? 'sand' : 'mild'), gate: e.gate || null };
}
const kindAt = (place, i, hasFlag) => {
  const k = wxLocal(wxBase(place.region, i), place.climate);
  for (const [flag, ...no] of place.gate || []) if (no.includes(k) && !hasFlag(flag)) return isWet(k) ? 'cloud' : 'clear';
  return k;
};

const ramp = (x) => { const t = Math.max(0, Math.min(1, x)); return t * t * (3 - 2 * t); };

// ───── 今の 天気 ─────
// → null（天気の ない 所）か
//   { region, climate, slot, kind, prev, next, k … その 天気の 強さ 0〜1（始めと 終わりの 1分で かわる）,
//     cover … 雲の 多さ 0〜1, left … のこり（ミリびょう）, start,
//     bow … 虹の こさ 0〜1（夜は 呼ぶ 側で 0 に）, bowSpot … 虹の ふもとの 光が あるか }
export function weatherAtPlace(map, x, y, now, hasFlag = () => false) {
  const place = wxPlace(map, x, y, hasFlag);
  if (!place) return null;
  const s = wxSlot(place.region, now);
  const kind = kindAt(place, s.i, hasFlag), prev = kindAt(place, s.i - 1, hasFlag), next = kindAt(place, s.i + 1, hasFlag);
  const age = now - s.start, left = s.end - now;
  const k = Math.min(kind === prev ? 1 : ramp(age / WX_FADE_MS), kind === next ? 1 : ramp(left / WX_FADE_MS));
  // 雲は 切れ目を まんなかに 前後 1分で かわる
  const mix = (a, b, t) => WX[a].cover * (1 - t) + WX[b].cover * t;
  let cover = WX[kind].cover;
  if (age < WX_FADE_MS) cover = mix(prev, kind, 0.5 + ramp(age / WX_FADE_MS) / 2);
  else if (left < WX_FADE_MS) cover = mix(kind, next, ramp(1 - left / WX_FADE_MS) / 2);
  const afterRain = isWet(prev) && !isWet(kind);
  const bow = afterRain && age < RAINBOW_MS ? Math.min(ramp(age / 20000), ramp((RAINBOW_MS - age) / 30000)) : 0;
  return { ...place, slot: s.i, start: s.start, kind, prev, next, k, cover, left, bow, bowSpot: afterRain && age < RAINBOW_SPOT_MS };
}

// 天気の 名前（虹が 出て いれば 虹）
export const wxName = (w, night = false) => (!w ? '' : w.bow > 0.05 && !night ? RAINBOW_NAME : WX[w.kind].name);

// つぎの 天気（天気を 当てる 人）→ { now, next, min … あと 何分, bow … 雨の 後に 虹が 出そうか }
export function wxForecast(map, x, y, now, hasFlag = () => false) {
  const w = weatherAtPlace(map, x, y, now, hasFlag);
  if (!w) return null;
  return { now: w.kind, next: w.next, min: Math.max(1, Math.round(w.left / 60000)), bow: isWet(w.kind) && !isWet(w.next) };
}

// ───── せかい（サーバー）─────
// その 人の 今の 場所の 天気（物語の フラグは 旗を もつ リーダー … world.worldFlags）
export function weatherFor(world, s, map) {
  const flags = world.worldFlags?.(s) || s.char?.flags || {};
  return weatherAtPlace(map, s.x, s.y, world.now(), (f) => !!flags[f]);
}
// 今 いる 所が 雨（'@rain' の しるし。天気の ない 世界〈テスト〉では いつも false）
export function rainingFor(world, s) {
  const w = world.weatherOn ? weatherFor(world, s, MAPS[s.map]) : null;
  return !!w && isWet(w.kind) && w.k > 0.3;
}
// だいほんの x.sky … { now, next, min, bow, look }（天気の ない 所・世界は null）
export function skyCtx(world, s) {
  if (!world?.weatherOn || !s) return null;
  const flags = world.worldFlags(s), has = (f) => !!flags[f], w = weatherFor(world, s, MAPS[s.map]);
  if (!w) return null;
  return { ...wxForecast(MAPS[s.map], s.x, s.y, world.now(), has), look: w.bow > 0.05 && !isNightFor(world, s) ? 'bow' : w.k > 0.3 ? w.kind : 'cloud' };
}
