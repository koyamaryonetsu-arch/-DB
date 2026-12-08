// 第117回 G2班: 職業ごとの ★5 の 武器（data/items-r117-job5.js）の せつめいの 文
//   生まれつきの 効果（fx）は 作品の 品と 同じ しくみ（shared/gear-r88.js の innateFx）なので、
//   作品の 品の 文（gear-r88-view.js の r88Short・r88DetailLines・r88Parts）が 作品の 品で ない 時に ここを よぶ
import { ITEMS, baseItemId } from './data/items.js?v=f8265e96c99a';
import { TIER_NAMES } from './data/jobs.js?v=f8265e96c99a';
import { fxText, fxShort } from './data/gear-fx.js?v=f8265e96c99a';
import { innateFx } from './gear-r88.js?v=f8265e96c99a';
import { jobLabel } from './job-label.js?v=f8265e96c99a';

const job5It = (id) => {
  const it = ITEMS[baseItemId(id)];
  return it?.src === 'job5' && it.job ? it : null;
};

// 名前の よこの みじかい しるし（「炎+6」）
export function job5Short(id) {
  return job5It(id) ? fxShort(innateFx(id)) : '';
}

// 効果（1つ 1行）と くわしい 行（{ fx: [文], more: [文] }）
export function job5Parts(id, who = null) {
  const it = job5It(id);
  if (!it) return { fx: [], more: [] };
  const inn = innateFx(id);
  const fx = inn.length ? [`職業の力：${inn.map((x) => fxText(x.k, x.v)).join('・')}`] : [];
  const more = [`${jobLabel(it.job, who) || it.job}の★5の武器（${TIER_NAMES[it.jobTier] || ''}）`];
  return { fx, more };
}

// 説明の 行（道具の まど。[文]）
export function job5DetailLines(id, who = null) {
  const p = job5Parts(id, who);
  return [...p.more, ...p.fx];
}
