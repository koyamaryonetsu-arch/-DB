// れん金がま（第32回 C）の のこり。きまりは data/alchemy.js
//   第117回 G1班: 錬金がまを なくした（家族が 決めた。docs/plan-r117-now.md の「G の 決まり」2）
//     ・かまを もらう・入れる・本だな・メモ・宝箱の メモ・効果を つける（ランダム）は ない
//     ・作って いた 物は 鍛冶屋の「作る」・道具屋 へ（data/alchemy-move.js）。効果は 鍛冶屋の「効果の わく」（data/forge-fx.js）
//     ・前の セーブの かまの 中みは、読みこむ 時に できあがった ことに して 袋に 入れる（finishOldPot。repairAlchemy から）
//     ・前に ふやした 鍛える 回数（c.alchemy.cap）・覚えた レシピ（known）は その まま のこす（セーブの 形は かえない）
//   repairAlchemy・mergeAlchemy … セーブを ととのえる・データ合わせ
import { ITEMS } from '../data/items.js?v=9d84e321cc0a';
import { addItem, ownsItem } from '../stats.js?v=9d84e321cc0a';
import { CAP_UP_MAX, RECIPE_BY_ID, MERGE_RECIPE, capUp } from '../data/alchemy.js?v=9d84e321cc0a';
import { bossRareOf } from '../data/rare-loot.js?v=9d84e321cc0a';

// 本だなの きろくの 数（前の セーブの 形を たもつ ため）
const SHELF_MAX = 400;

function rec(c) {
  if (!c.alchemy || typeof c.alchemy !== 'object' || Array.isArray(c.alchemy)) c.alchemy = {};
  return c.alchemy;
}

// 前の 錬金がま の そうさ（もう 使えない。古い 画面から 来た 時の こたえ）
export function alchemyAction(world, s, msg, reply) {
  return reply(false, '錬金がまは、もう使えない。\n（作る物は鍛冶屋の「作る」、効果は鍛冶屋の「効果」へ）');
}

// 前の セーブの かまの 中みを できあがりに する（袋に 入れる。同じ 武具 2つ は 鍛える 回数も ふやす）。入れた 物の id か null
export function finishOldPot(c) {
  const p = c?.alchemy?.pot;
  if (!p) return null;
  delete c.alchemy.pot;
  if (!ITEMS[p.out]) return null;
  if (!Array.isArray(c.items)) c.items = [];
  addItem(c, p.out, 1);
  if (p.merge && !p.lb) {
    const a = rec(c);
    a.cap = a.cap && typeof a.cap === 'object' ? a.cap : {};
    a.cap[p.merge] = Math.min(CAP_UP_MAX, capUp(c, p.merge) + 1);
  }
  return p.out;
}

// ───────────── セーブ ─────────────
const str = (v) => typeof v === 'string';
// こわれた 形を なおす（なんど よんでも おなじ）。第32回: もう たおした 物語の ボスの 品（かならず 落とす ように なった）を わたす
export function repairAlchemy(c) {
  if (!c || typeof c !== 'object') return;
  if (c.alchemy !== undefined) {
    const a = c.alchemy;
    if (!a || typeof a !== 'object' || Array.isArray(a)) delete c.alchemy;
    else {
      if (a.known !== undefined) a.known = Array.isArray(a.known) ? [...new Set(a.known.filter((id) => str(id) && RECIPE_BY_ID[id]))] : [];
      if (a.shelves !== undefined) a.shelves = Array.isArray(a.shelves) ? [...new Set(a.shelves.filter(str))].slice(-SHELF_MAX) : [];
      if (a.cap !== undefined) {
        const cap = {};
        if (a.cap && typeof a.cap === 'object') for (const [id, n] of Object.entries(a.cap)) if (ITEMS[id] && Number.isInteger(n) && n > 0) cap[id] = Math.min(CAP_UP_MAX, n);
        a.cap = cap;
      }
      // 第65回の 入れかえを えらぶ まち（もう ない）
      delete a.fxPending;
      const p = a.pot;
      if (p !== undefined && (!p || typeof p !== 'object' || !ITEMS[p.out] || !Number.isFinite(p.left) || (p.recipe !== MERGE_RECIPE && !RECIPE_BY_ID[p.recipe]) || (p.merge && !ITEMS[p.merge]))) delete a.pot;
      // 第117回 G1班: かまの 中みは できあがりに（人の キャラだけ）
      if (a.pot && !c.species) finishOldPot(c);
      else delete a.pot;
    }
  }
  // ボスの 品（人の キャラだけ。たおした ことが ある ボスで、まだ 持っていない 物）
  if (c.species || !c.kills || typeof c.kills !== 'object' || !Array.isArray(c.items)) return;
  if (c.alchemy?.fill) return;
  for (const [sp, n] of Object.entries(c.kills)) {
    const id = n > 0 ? bossRareOf(sp) : null;
    if (!id || ownsItem(c, id)) continue;
    addItem(c, id, 1);
    c.bestiary = c.bestiary && typeof c.bestiary === 'object' ? c.bestiary : {};
    c.bestiary[sp] = { ...(c.bestiary[sp] && typeof c.bestiary[sp] === 'object' ? c.bestiary[sp] : {}), [`drop_${id}`]: 1 };
  }
  rec(c).fill = 1;
}

// データ合わせ（b: わかれる 前・a: こちら・t: あちら）。レシピ・本だなは 両方、回数は 多い ほう、かまの 中は あとで 遊んだ ほう
export function mergeAlchemy(b, a, t, tLater) {
  const A = a && typeof a === 'object' ? a : {};
  const T = t && typeof t === 'object' ? t : {};
  if (!a && !t) return undefined;
  const out = {};
  const union = (k) => {
    const list = [...new Set([...(Array.isArray(A[k]) ? A[k] : []), ...(Array.isArray(T[k]) ? T[k] : [])])];
    if (list.length) out[k] = list;
  };
  union('known');
  union('shelves');
  const cap = {};
  for (const src of [A.cap, T.cap]) if (src && typeof src === 'object') for (const [id, n] of Object.entries(src)) if (Number.isInteger(n)) cap[id] = Math.max(cap[id] || 0, n);
  if (Object.keys(cap).length) out.cap = cap;
  const pot = tLater ? (T.pot ?? A.pot) : (A.pot ?? T.pot);
  if (pot) out.pot = JSON.parse(JSON.stringify(pot));
  if (A.fill || T.fill) out.fill = 1;
  return out;
}
