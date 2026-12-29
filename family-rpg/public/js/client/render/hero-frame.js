// 人の 1コマを かいて、まわりの すきまを 切りとる（画面の うら の はたらき手 hero-worker.js と、画面の がわの 両方で つかう）
//   → { w, h, res, rgba, ax, ay }  ax・ay: 足もと（かげの まんなか）が 絵の 左上から どこか（せかいの ドット。1マス = 16）
import { paintHero } from './hero.js';
import { MARGIN } from './hero-motion.js';
import { motionAt } from './hero-pace.js';
import { paintMount } from './vehicle-fine.js';
import { paintDinoPart } from './c15-dino-parts.js';
import { paintMon, fitTo } from './mon-fine.js';
import { paintGear } from './gear-icon-paint.js';

export function paintFrame(j) {
  if (j.mount) return paintMount(j.mount); // 生き物の 乗り物（render/vehicle-fine.js）
  if (j.gear) return paintGear(j.gear.id, j.gear.size) || { w: 1, h: 1, res: 8, rgba: new Uint8ClampedArray(4), none: true }; // そうびの 札の 絵（render/gear-icon.js）
  if (j.dino) return paintDinoPart(j.dino); // 第5部の 首長・立って いる 物（render/c15-dino-parts.js）
  if (j.mon) return paintMon(j.mon); // 魔物（render/mon-fine.js）
  if (j.act === 'pose') return cropFrame(paintHero(j.look, j.job, j.ek, j.dir, j.i, j.res, null, MARGIN));
  const img = paintHero(j.look, j.job, j.ek, j.dir, 0, j.res, motionAt(j.act, j.i));
  if (j.act === 'atk') { const f = cropFrame(img), g = img.grip; return g ? { ...f, grip: [(g.x - 16) / 2, (g.y - 36) / 2, g.a] } : f; } // にぎった 手（足もとから。せかいの ドット）と 武器の むき
  if (!j.px) return cropFrame(img);
  // 装備の 画面（ui/gear-stage.js）: せかいの 1ドットを 画面の px 画素に。ドットの ますめで 切るので、どの コマも ずれない
  const f = cropFrame(img, j.res), k = j.px / j.res;
  return { ...f, ...fitTo(f.rgba, f.w, f.h, f.w * k, f.h * k), res: j.px };
}

// step … 切る 所を この 数の ますめに そろえる
export function cropFrame(img, step = 1) {
  const { w, h, res, rgba } = img;
  const mg = img.mg || { l: 0, t: 0 };
  const px = new Uint32Array(rgba.buffer, rgba.byteOffset, w * h);
  let x0 = w, x1 = -1, y0 = h, y1 = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0, i = y * w; x < w; x++, i++) {
      if (!px[i]) continue;
      if (x < x0) x0 = x;
      if (x > x1) x1 = x;
      if (y < y0) y0 = y;
      y1 = y;
    }
  }
  if (x1 < 0) { x0 = y0 = 0; x1 = y1 = 0; }
  // 1ドット あける（なめらかに ちぢめる とき、はしの 色が まわりこまない）
  x0 = Math.max(0, x0 - 1); y0 = Math.max(0, y0 - 1); x1 = Math.min(w - 1, x1 + 1); y1 = Math.min(h - 1, y1 + 1);
  if (step > 1) { x0 -= x0 % step; y0 -= y0 % step; x1 = Math.min(w, Math.ceil((x1 + 1) / step) * step) - 1; y1 = Math.min(h, Math.ceil((y1 + 1) / step) * step) - 1; }
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1;
  const out = new Uint32Array(cw * ch);
  for (let y = 0; y < ch; y++) out.set(px.subarray((y0 + y) * w + x0, (y0 + y) * w + x0 + cw), y * cw);
  // もとの 32×42 の えは まんなか（16）・下から 3ドット（field.js の drawAt と おなじ）
  return { w: cw, h: ch, res, rgba: new Uint8ClampedArray(out.buffer), ax: (mg.l + 16) / 2 - x0 / res, ay: (mg.t + 42) / 2 - 3 - y0 / res };
}
