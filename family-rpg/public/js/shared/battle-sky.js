// 第143回: フィールドの 天気が 戦いに 少しだけ 効く（battle.sky。天気は world/weather.js）
//
// ・フィールドで ふれた ふつうの 魔物との 戦いだけ（world/battles.js の startFieldBattle が つける）
//   ボス・物語・手配・夜の 主・闘技場・洞窟・宝の地図・すごろく の 戦いには つかない（sky が null）
// ・その 日の 属性の 技が ×1.1、雨の 日の 火は ×0.9。敵も 味方も おなじ
// ・技で かえる 天気（battle-weather.js の battle.weather。天候を あやつる 職業）とは べつの 物
// サーバーでも ブラウザでも 使う
import { WEATHER_JOBS } from './data/jobs-weather.js';

export const SKY_UP = 1.1;
export const SKY_DOWN = 0.9;
// 天気 → 強く なる 属性・弱く なる 属性・戦いの 始めの 文（くもり・霧・砂ぼこりは なにも おきない）
export const SKY_FX = {
  clear: { up: ['fire'], down: [], line: '空が、よく晴れている。火の技が少し強い！', glad: 'sun' },
  rain: { up: ['water', 'bolt'], down: ['fire'], line: '雨がふっている。水と雷の技が少し強い！', glad: 'rain' },
  thunder: { up: ['water', 'bolt'], down: ['fire'], line: '雷雨だ！水と雷の技が少し強い！', glad: 'thunder' },
  snow: { up: ['ice'], down: [], line: '雪がふっている。氷の技が少し強い！' },
  wind: { up: ['wind'], down: [], line: '風が強い。風の技が少し強い！' },
};
export const skyFx = (kind) => (typeof kind === 'string' && Object.prototype.hasOwnProperty.call(SKY_FX, kind) ? SKY_FX[kind] : null);

// 戦いに つける 天気（w … world/weather.js の weatherAtPlace の 答え・night … 夜か）。つけない ときは null
//   夜の 晴れは お日さまが ないので 火は 強く ならない（絵の ための 天気は skyLook）
export function skyForBattle(w, night = false) {
  if (!w || w.k < 0.5 || !skyFx(w.kind) || (w.kind === 'clear' && night)) return null;
  return w.kind;
}

// その 属性の 倍率
export function skyMult(b, element) {
  const f = skyFx(b?.sky);
  if (!f || !element || b.boss) return 1;
  return f.up.includes(element) ? SKY_UP : f.down.includes(element) ? SKY_DOWN : 1;
}
export function skyDamage(b, c, t, dmg, info = {}) {
  if (!(dmg > 0) || !c || c.side === t?.side) return dmg;
  const m = skyMult(b, info.element);
  return m === 1 ? dmg : Math.max(1, Math.round(dmg * m));
}

// 天候を あやつる 職業の 人は、外が 自分の 天気の 日だと うれしい: 同じ 天気を 呼ぶ 技が 2回ぶん 長く つづく
export const SKY_GLAD_TURNS = 2;
const JOB_IDS = new Set(Object.keys(WEATHER_JOBS));
export const isWeatherJob = (job) => JOB_IDS.has(job);
export function skyGladTurns(b, c, kind) {
  return kind && isWeatherJob(c?.job) && skyFx(b?.sky)?.glad === kind ? SKY_GLAD_TURNS : 0;
}
// 戦いの 始めの 文（画面だけ。1人 いれば その 人の ひとこと）
const GLAD = { sun: 'は、お日さまを見て、にっこりした！', rain: 'は、雨の音に、心がおどった！', thunder: 'は、雷雲を見て、目をかがやかせた！' };
//   晴れは いちばん 多いので、天気が かわった 時だけ（last … 前の 戦いの 天気）
export function skyLines(snap, last = null) {
  const f = skyFx(snap?.sky);
  if (!f || (snap.sky === 'clear' && last === 'clear')) return [];
  const out = [f.line];
  const who = f.glad && (snap.combatants || []).find((c) => c.side === 'ally' && c.kind !== 'guest' && isWeatherJob(c.job));
  if (who) out.push(`${who.name}${GLAD[f.glad]}`);
  return out;
}
