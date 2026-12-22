

import { el } from './dom.js?v=a8f9a6908581';
import { ABILITIES } from '../../shared/data/abilities.js?v=a8f9a6908581';
import { learnedAbilities } from '../../shared/stats.js?v=a8f9a6908581';

const STAT_ROWS = [['攻撃力', 'atk'], ['守備力', 'dfn'], ['力', 'str'], ['身の守り', 'def'], ['素早さ', 'agi'], ['攻撃魔力', 'mag'], ['回復魔力', 'heal']];

export function statBox(e) {
const box = el('div', { class: 'tv-stats' });
const kv = (k, v, cls = '') => el('div', { class: 'kv' }, el('span', { class: 'k', text: k }), el('span', { class: cls, text: String(v) }));
if (e.maxHp) box.append(kv('HP', `${Math.max(0, e.hp ?? e.maxHp)}/${e.maxHp}`), kv('MP', `${Math.max(0, e.mp ?? e.maxMp)}/${e.maxMp}`));
if (e.st) for (const [nm, k] of STAT_ROWS) box.append(kv(nm, e.st[k] ?? '－', k === 'atk' || k === 'dfn' ? 'gold' : ''));
return box;
}

export function skillLine(e) {
const learned = e.abilities || (e.species ? learnedAbilities({ species: e.species, level: e.level }) : []);
return el('div', { class: 'small', text: `技: ${learned.map((id) => ABILITIES[id]?.name).filter(Boolean).join('・') || 'なし'}` });
}
