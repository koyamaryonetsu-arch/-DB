





import { skillTabs } from './skill-tabs.js?v=d0c8a3112ff6';
import { sortByStdPower, favSection } from './skill-sort.js?v=d0c8a3112ff6';

export const LEARN_SECS = [['spell', '呪文'], ['skill', '特技']];



export function learnedKindTabs(ids, { abs, job } = {}) {
const sorted = sortByStdPower(ids);
const secOf = (id) => favSection(abs(id)) || 'skill';
return LEARN_SECS.flatMap(([k]) => skillTabs(sorted.filter((id) => secOf(id) === k), { abs, job })
.filter((t) => t.id !== 'fav')
.map((t) => ({ ...t, sec: k, key: `${k}:${t.id}` })));
}


export function pickLearnTab(tabs, last) {
if (!tabs.length) return null;
const hit = tabs.find((t) => t.key === last);
if (hit) return hit;
const sec = String(last || '').split(':')[0];
return tabs.find((t) => t.sec && t.sec === sec) || tabs[0];
}


export function nextLearnTab(tabs, key, d) {
if (!tabs.length) return null;
const i = Math.max(0, tabs.findIndex((t) => t.key === key));
return tabs[(i + d + tabs.length) % tabs.length];
}
