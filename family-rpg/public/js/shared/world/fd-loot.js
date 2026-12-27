// 家族ダンジョンの 宝箱の くじ（表と わりあいは data/fd-loot.js）
//   used … この 回に もう 出た 物（run.loot。ガチャガチャは もとの 品の id・卵は 'egg:テーマ'）。家族どうしは なるべく ちがう 物に
//   row … その 人の 窓に 出す 中身 { it: [[id, 数, 印, 'g' … ガチャガチャの 品]], egg: [{ id, theme, rar, mark, box }] }（印 … '' / 'big'）
import { addItem } from '../stats.js';
import { gachaWorks, gachaLeft, gachaOwned, rollGacha } from '../data/gacha-r88.js';
import { copyIdFor } from '../data/gacha-copy.js';
import { grantEgg } from './eggs.js';
import { FD_SEEDS, FD_BIG, THEME_KEYS, luckOf, goodsFor, worthOf, eggLvOf } from '../data/fd-loot.js';

// used に ない 物から 1つ（ぜんぶ 出て いたら、どれか）
const pick = (rng, list, used, key = (e) => e) => { const l = list.filter((e) => !used.has(key(e))), e = rng.pick(l.length ? l : list); used.add(key(e)); return e; };

const WAYS = {
  // ガチャガチャの 品: 今の きまり どおり、まだ 持って いない 物だけ・強さは その 時の 店の 品 くらい（data/gacha-copy.js）。お店の「次は 名品」の 数えは うごかさない
  gacha(world, c, row, mark, used) {
    const own = gachaOwned(c);
    for (const no of [new Set([...own, ...used]), own]) {
      const works = gachaWorks().filter((w) => gachaLeft(w, no).all.length), got = works.length ? rollGacha(world.rng, world.rng.pick(works), 0, no) : null;
      if (!got) continue; // ぜんぶ 持って いる
      const id = copyIdFor(c, got.id);
      if (!addItem(c, id, 1)) return false;
      used.add(got.id); row.it.push([id, 1, mark, 'g']);
      return true;
    }
    return false;
  },
  egg(world, c, row, mark, used) {
    const themes = THEME_KEYS.filter((t) => !used.has(`egg:${t}`)), theme = world.rng.pick(themes.length ? themes : THEME_KEYS), got = grantEgg(world, c, { theme }, eggLvOf(c));
    if (!got) return false; // 卵が いっぱい
    used.add(`egg:${theme}`);
    (row.egg ||= []).push({ id: got.egg.id, theme, rar: got.egg.rar, mark, ...(got.where === 'box' ? { box: 1 } : {}) });
    return true;
  },
  seed(world, c, row, mark, used, n = 1) { const id = pick(world.rng, FD_SEEDS, used); row.it.push([id, n, mark]); return addItem(c, id, n); },
};
// どれかを わたす。だめな 時（ぜんぶ 持って いる・卵が いっぱい）は 次の 物（種は いつでも わたせる）
function win(world, c, row, mark, used, first, n) { for (const k of new Set([first, 'gacha', 'egg', 'seed'])) if (WAYS[k](world, c, row, mark, used, n)) return k; return null; }

// ふだんの 1つ（mats … 前の 決まりの 薬草。その 値打ちに そろえる）
export function rollGoods(world, c, row, { star, part, mats }, used) {
  const r = world.rng.next(), luck = luckOf(star, part);
  if (r < luck * 2) return win(world, c, row, '', used, r < luck ? 'gacha' : 'egg', 1);
  const t = goodsFor(mats.reduce((a, [id, n]) => a + worthOf(id) * n, 0)), e = pick(world.rng, world.rng.next() < t.hiP ? t.hi : t.lo, used, (q) => q.id);
  addItem(c, e.id, e.n); row.it.push([e.id, e.n, '']);
  return 'goods';
}
// 今日の 大きい ごほうびの くじ（かならず 1つ）
export const rollBig = (world, c, row, n, used) => win(world, c, row, 'big', used, world.rng.weighted(FD_BIG).k, n);
