// 第139回 D1: 小さい 所（カジノ・すごろくの こま・技の 演出）に 出る 魔物の こまかい 絵。うらで 縮めた 1まいだけ 使う（もとの 大きさの 絵は のこさない）
//   ・出せない きかい・まだの 間は null → よぶ がわが これまでの 絵（monsters.js）を 出す
import { MONS } from './mon-fine-cache.js';

const ask = (sp, lim, f, ok) => {
  if (!ok) return null;
  const c = MONS.small(sp, f, lim);
  if (!c) MONS.heroes.tick(); // フィールドが 止まって いる 画面でも かく
  return c;
};
// 毎コマ かく 画面（すごろくの 台・コイン）: できて いれば すぐ、まだなら たのんで null。lim … いちばん 長い 辺（ドット）
export const miniNow = (sp, lim, f = 0) => ask(sp, lim, f, MONS.uiOn());
// 戦いの 中（技の 演出）
export const miniBattle = (sp, lim, f = 0) => ask(sp, lim, f, MONS.on() && !MONS.slow());
// まん中が (x, y)・いちばん 長い 辺が s に なる ように おく（わくの 外へ はみ出す 分は 数えない）
export function putMini(ctx, c, x, y, s) {
  const w = c.width / c.res, h = c.height / c.res, out = w / (c.sw || w), k = (s * out) / Math.max(w, h), W = w * k, H = h * k, old = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(c, x - W / 2, y - H / 2, W, H);
  ctx.imageSmoothingEnabled = old;
}
// 1まい できたら fn(canvas)（<img> や、おぼえて ある キャンバスを さしかえる 時）
export const miniInto = (sp, lim, fn) => MONS.face(sp, lim, fn);
