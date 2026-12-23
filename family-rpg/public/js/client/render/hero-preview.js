// 大きな 見本（キャラ作り・美容室・見た目装備・乗り物屋）: 息を して、まばたきを して 立つ（または 歩く）
//   const pv = heroPreview();  pv.draw(ctx, { look, job, eq, dir })
// 32×42 の 絵（res 8 なら 128×168）の わくに あわせて かく。わくの 外へ ゆれた 分は 切れる
import { paintHero, heroCanvas, heroLookKey } from './hero.js';
import { rgbaCanvas } from './hero-raster.js';
import { HeroPace, motionAt } from './hero-pace.js';

// 止まった 見本（キャラえらび・酒場・転職）: res 8 の 128×168。あたらしい ものだけ のこす
const stills = new Map();
export function heroStill(look, job, eq, dir = 'down') {
  const k = `${heroLookKey(look)}|${job}|${typeof eq === 'string' ? eq : JSON.stringify(eq ?? null)}|${dir}`;
  let c = stills.get(k);
  if (c) stills.delete(k);
  else {
    c = heroCanvas(look, job, eq, dir, 0, 8);
    if (stills.size >= 24) stills.delete(stills.keys().next().value);
  }
  stills.set(k, c);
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
    // key … ならべて 見せる ときの 名前（息と まばたきを ずらす）
    draw(ctx, { look, job, eq, dir = 'down', moving = false, res = 8, key = 'pv', time = performance.now(), x = 0, y = 0, k = 1 }) {
      const p = pace.step(key, moving, time);
      const c = sheet(look, job, eq, dir, p.act, dir === 'up' && p.i >= 8 && p.act === 'idle' ? 0 : p.i, res);
      const u = (res / 2) * k;
      ctx.drawImage(c, x - c.mg.l * u, y - c.mg.t * u, c.width * k, c.height * k);
    },
  };
}
