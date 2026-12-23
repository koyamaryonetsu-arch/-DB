


import { ITEMS, baseItemId } from './data/items.js?v=9cac4326539a';
import { TIER_NAMES } from './data/jobs.js?v=9cac4326539a';
import { fxText, fxShort } from './data/gear-fx.js?v=9cac4326539a';
import { innateFx } from './gear-r88.js?v=9cac4326539a';
import { jobLabel } from './job-label.js?v=9cac4326539a';

const job5It = (id) => {
const it = ITEMS[baseItemId(id)];
return it?.src === 'job5' && it.job ? it : null;
};


export function job5Short(id) {
return job5It(id) ? fxShort(innateFx(id)) : '';
}


export function job5Parts(id, who = null) {
const it = job5It(id);
if (!it) return { fx: [], more: [] };
const inn = innateFx(id);
const fx = inn.length ? [`職業の力：${inn.map((x) => fxText(x.k, x.v)).join('・')}`] : [];
const more = [`${jobLabel(it.job, who) || it.job}の★5の武器（${TIER_NAMES[it.jobTier] || ''}）`];
return { fx, more };
}


export function job5DetailLines(id, who = null) {
const p = job5Parts(id, who);
return [...p.more, ...p.fx];
}
