// 仲間の 強さと 技の 表（第67回 酒場・配合。第135回 F4班: 魔物預かり所でも 同じ 表。CSS は style.css の .tv-stats）
//   e … { hp, maxHp, mp, maxMp, st, species, level, abilities }（world/party.js の companionInfo の 形）
import { el } from './dom.js';
import { ABILITIES } from '../../shared/data/abilities.js';
import { learnedAbilities } from '../../shared/stats.js';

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
