// 大きな 見本（キャラ作り・美容室・見た目装備・乗り物屋）: 息を して、まばたきを して 立つ（または 歩く）
//   const pv = heroPreview();  pv.draw(ctx, { look, job, eq, dir })
// 見本の キャンバスは、背の 高い 髪・ぼうしや 髪の ゆれが 切れない ように、まわりに よはくを とる（PREVIEW_W × PREVIEW_H。
// 人は これまでの 128×168 の わくと おなじ 大きさ。css の .hero-cv が よはくごと 大きさを きめる: --hw … わくの はば）
import { paintHero, heroRoomy, heroLookKey } from './hero.js';
import { MARGIN } from './hero-motion.js';
import { rgbaCanvas } from './hero-raster.js';
import { HeroPace, motionAt } from './hero-pace.js';

export const PREVIEW_W = (32 + MARGIN.l * 2) * 4, PREVIEW_H = (42 + MARGIN.t + MARGIN.b) * 4;
export const PREVIEW_AT = { x: MARGIN.l * 4, y: MARGIN.t * 4 }; // わくの 左上

// 止まった 見本（キャラえらび・酒場・転職・乗り物屋・すごろくの こま）: res 8・よはく つき 168×200。あたらしい ものだけ のこす
const stills = new Map();
export function heroStill(look, job, eq, dir = 'down', f = 0) {
  const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}${f}`;
  let c = stills.get(k);
  if (c) stills.delete(k);
  else {
    c = heroRoomy(look, job, eq, dir, f);
    if (stills.size >= 24) stills.delete(stills.keys().next().value);
  }
  stills.set(k, c);
  return c;
}

// 走る コマ（乗り物屋の 見本の 忍び走り・桜の風・人力車）
const runs = new Map();
export function heroRunStill(look, job, eq, dir, i) {
  const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}${i}`;
  let c = runs.get(k);
  if (!c) {
    const img = paintHero(look, job, eq, dir, 0, 8, motionAt('run', i));
    c = rgbaCanvas(img);
    c.mg = img.mg;
    if (runs.size >= 32) runs.delete(runs.keys().next().value);
    runs.set(k, c);
  }
  return c;
}

export function heroPreview(max = 48) {
  const pace = new HeroPace();
  const m = new Map(); // あたらしく つかった じゅん
  const sheet = (look, job, eq, dir, act, i, res) => {
    const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}|${act}${i}|${res}`;
    let c = m.get(k);
    if (c) m.delete(k);
    else {
      const img = paintHero(look, job, eq, dir, 0, res, motionAt(act, i));
      c = rgbaCanvas(img);
      c.mg = img.mg;
      if (m.size >= max) m.delete(m.keys().next().value);
    }
    m.set(k, c);
    return c;
  };
  return {
    // x・y … 人の わくの 左上。key … ならべて 見せる ときの 名前（息と まばたきを ずらす）
    draw(ctx, { look, job, eq, dir = 'down', moving = false, res = 8, key = 'pv', time = performance.now(), x = PREVIEW_AT.x, y = PREVIEW_AT.y, k = 1 }) {
      const p = pace.step(key, moving, time);
      const c = sheet(look, job, eq, dir, p.act, dir === 'up' && p.i >= 8 && p.act === 'idle' ? 0 : p.i, res);
      const u = (res / 2) * k;
      ctx.drawImage(c, x - c.mg.l * u, y - c.mg.t * u, c.width * k, c.height * k);
    },
  };
}

// 小さい 顔の 絵（一らん）: これまでの わく。髪や ぼうしが はみ出す 人だけ、はみ出す 分 わくを 広げる
export function heroFace(look, job, eq) {
  const c = heroRoomy(look, job, eq, 'down', 0);
  const { l, t } = c.mg, k = 4;
  const px = c.getContext('2d').getImageData(0, 0, c.width, t * k).data;
  let top = t * k;
  for (let i = 3; i < px.length; i += 4) if (px[i]) { top = Math.floor((i >> 2) / c.width); break; }
  const o = document.createElement('canvas');
  o.width = 32 * k;
  o.height = 42 * k + (t * k - top);
  o.getContext('2d').drawImage(c, -l * k, -top);
  return o;
}
