// 第147回: わが家の一品（第4部 第3章 第4幕）の サーバーと セーブ。えらべる 物の 表は data/dishes.js・画面は client/ui/family-dish.js
//
//   ・セーブ … キャラごとの c.dish = { k, f, t, d, n }（n … 自分で 書いた 名前。10字まで）。決めて いない 人には ない
//     名前の きまりは 船の 名前と おなじ（見えない 文字・{ } < > を 取る。長い 分は 切る）。空なら「おにぎり」
//   ・決める … 台本の ['dish']（いっしょに いる 家族 ひとりずつの 画面に 出る。world/scripts.js）→ 画面から { t: 'dish', dish }（やめた 時は null）
//     台本で たずねられて いる 人か、印（DISH_FLAG）が ある 世界の 人だけ 受けとる
//   ・みんなの 一品 … familyDishes(world)。画面へは 'chars' の 一覧の dish で とどく（決めた 時に みんなへ 送りなおす）
import { normDish, DEFAULT_DISH, DEFAULT_DISH_NAME } from '../data/dishes.js';

export const DISH_FLAG = 'c14d_dish'; // 物語が ここまで 来た 印。これが ない 間は 食卓に 出ない・作り直せない
export const DISH_NAME_MAX = 10;

const BAD_CHARS = new RegExp('[\\u0000-\\u001f\\u007f-\\u009f\\u200b-\\u200f\\u2028-\\u202e\\u2060-\\u206f\\ufeff{}<>「」『』]', 'g');
export function cleanDishName(v) {
  const s = (typeof v === 'string' ? v : '').replace(BAD_CHARS, '').replace(/\s+/g, ' ').trim();
  return [...s].slice(0, DISH_NAME_MAX).join('').trim();
}
export const defaultDish = () => ({ ...DEFAULT_DISH, d: [], n: DEFAULT_DISH_NAME });
// どんな 値でも 正しい 形に（一品で ない 物は null）
export function cleanDish(v) {
  if (!v || typeof v !== 'object' || Array.isArray(v)) return null;
  return { ...normDish(v), n: cleanDishName(v.n) || DEFAULT_DISH_NAME };
}
// セーブを 読む 時の 手直し（world/save.js の repairChar）
export function repairDish(c) {
  if (!c || c.dish === undefined) return;
  const d = c.species ? null : cleanDish(c.dish);
  if (d) c.dish = d; else delete c.dish;
}

// 家族 みんなの 一品（決めた 人だけ。作った じゅん）: [{ id, name, dish }]
export const familyDishes = (world) => Object.values(world.data.characters || {})
  .filter((c) => c?.dish && !c.species)
  .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0))
  .map((c) => ({ id: c.id, name: c.name, dish: c.dish }));

// 画面から: { t: 'dish', dish }
export function dishMessage(world, s, msg) {
  const c = s.char;
  const ask = !!s.dishAsk;
  if (!ask && !world.hasFlagFn(s)(DISH_FLAG)) return world.send(s, { t: 'dishRes', ok: false });
  const d = cleanDish(msg?.dish);
  if (d) c.dish = d;
  else if (!c.dish) c.dish = defaultDish(); // やめた 人は「おにぎり」で 進む
  s.dishAsk = false;
  world.markDirty();
  world.sendSelf(s);
  world.broadcast({ t: 'chars', chars: world.charList() });
  return world.send(s, { t: 'dishRes', ok: true, dish: c.dish });
}
