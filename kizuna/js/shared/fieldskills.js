






import { ABILITIES } from './data/abilities.js?v=9cac4326539a';
import { ITEMS } from './data/items.js?v=9cac4326539a';
import { learnedAbilities, mpCost, comboAllowed, weaponOk } from './stats.js?v=9cac4326539a';
import { spellSealed } from './battle.js?v=9cac4326539a';
import { effectTab } from './skill-tabs.js?v=9cac4326539a';
import { sortByStdPower } from './skill-sort.js?v=9cac4326539a';



export function fieldUsableAbilities(char, { mapKind = 'field', noSpells = false } = {}) {
if (!char) return [];
const weaponCat = ITEMS[char.equip?.weapon]?.cat || 'none';
const out = [];
for (const id of learnedAbilities(char)) {
const a = ABILITIES[id];
if (!a || !a.field) continue;
if (a.kind === 'combo' && !comboAllowed(char, id)) continue;
if (!weaponOk(a, weaponCat)) continue;
if (a.effect?.type === 'warp' && mapKind !== 'field') continue;
if (a.effect?.type === 'exit' && mapKind === 'field') continue; // リレミトは 洞窟や 塔の 中だけ（abilities-field27.js）
const cost = mpCost(char, id);
const why = (char.hp ?? 1) <= 0 ? 'dead' : noSpells && spellSealed(a) ? 'seal' : (char.mp || 0) < cost ? 'mp' : '';
out.push({ id, cost, ok: !why, why });
}
return out;
}




export const FIELD_TOP = ['warp', 'exit'];
export function splitFieldAbilities(list) {
const byId = new Map((list || []).map((x) => [x.id, x]));
const ids = sortByStdPower([...byId.keys()]);
const heal = ids.filter((id) => effectTab(ABILITIES[id]) === 'heal');
const rest = ids.filter((id) => effectTab(ABILITIES[id]) !== 'heal');
const top = (id) => {
const i = FIELD_TOP.indexOf(ABILITIES[id]?.effect?.type);
return i < 0 ? FIELD_TOP.length : i;
};

rest.sort((x, y) => top(x) - top(y));
return { heal: heal.map((id) => byId.get(id)), other: rest.map((id) => byId.get(id)) };
}
