











import { ITEMS } from './items.js?v=9507974a6014';
import { GEAR_FX, fxBlock, fxStars, baseOf } from './gear-fx.js?v=9507974a6014';
import { UPGRADE_TYPES } from './items-forge.js?v=9507974a6014';

import { C12A_FX_MATS } from './items-c12a.js?v=9507974a6014';

import { C12B_FX_MATS } from './items-c12b.js?v=9507974a6014';

import { C12C_FX_MATS } from './items-c12c.js?v=9507974a6014';

import { C12D_FX_MATS } from './items-c12d.js?v=9507974a6014';

import { C13A_FX_MATS } from './items-c13a.js?v=9507974a6014';

import { C13B_FX_MATS } from './items-c13b.js?v=9507974a6014';

import { C13C_FX_MATS } from './items-c13c.js?v=9507974a6014';

import { C13D_FX_MATS } from './items-c13d.js?v=9507974a6014';

import { QV_FX_MATS } from './qv-items.js?v=9507974a6014';


export const FX_SLOT_PLUS = [3, 5];
export const FX_SLOT_MAX = FX_SLOT_PLUS.length;

export const FX_V_BY_STAR = { 1: 2, 2: 3, 3: 5, 4: 7, 5: 10 };

export const FX_MAT_N = 3;
export const FX_STAR_N = 1;
export const FX_GOLD_STAR = 100;


export const FX_BY_MAT = {
iron_shard: { weapon: 'atk', armor: 'def' },
beast_fang: { weapon: 'slay_beast', armor: 'counter' },
magic_powder: { weapon: 'mana', armor: 'mpregen' },
wind_feather: { weapon: 'el_wind', armor: 'agi' },
pretty_shell: { weapon: 'slay_slime', armor: 'evade' },
silver_shard: { weapon: 'slay_undead', armor: 'res_dark' },
dragon_scale: { weapon: 'slay_dragon', armor: 'hp' },
ice_crystal: { weapon: 'el_ice', armor: 'res_ice' },
flame_stone: { weapon: 'el_fire', armor: 'res_fire' },
star_iron: { weapon: 'crit', armor: 'def' },
white_snowball: { weapon: 'sleep', armor: 'guard_sleep' },
cloud_cotton: { weapon: 'el_bolt', armor: 'res_bolt' },
land_shard: { weapon: 'slay_plant', armor: 'guard_paralyze' },
star_sand: { weapon: 'el_light', armor: 'guard_confuse' },
shade_drop: { weapon: 'drain', armor: 'evade' },
earth_root: { weapon: 'poison', armor: 'regen' },
earth_stone: { weapon: 'useIo', armor: 'hp' },
cs_wind_feather: { weapon: 'chase', armor: 'agi' },
cs_ember_stone: { weapon: 'slay_demon', armor: 'res_fire' },
cs_black_pearl: { weapon: 'el_dark', armor: 'guard_poison' },
p6_time_sand: { weapon: 'paralyze', armor: 'regen' },
p6_old_gear: { weapon: 'slay_material', armor: 'counter' },
p6z_phantom_sand: { weapon: 'slay_spirit', armor: 'mpregen' },
};

export const TM_MAT_PLUS = 2;
const TM = (weapon, armor) => ({ weapon, armor, plus: TM_MAT_PLUS, n: 1 });
Object.assign(FX_BY_MAT, {
tm_mat_fire: TM('el_fire', 'res_fire'),
tm_mat_ice: TM('el_ice', 'res_ice'),
tm_mat_earth: TM('slay_material', 'def'),
tm_mat_bolt: TM('el_bolt', 'res_bolt'),
tm_mat_water: TM('slay_slime', 'guard_sleep'),
tm_mat_wind: TM('el_wind', 'agi'),
tm_mat_dark: TM('el_dark', 'res_dark'),
tm_mat_forest: TM('poison', 'regen'),
tm_mat_light: TM('el_light', 'guard_confuse'),
tm_mat_machine: TM('chase', 'counter'),
});


export function addFxMaterials(table) {
for (const [mat, v] of Object.entries(table || {})) {
const e = {};
for (const part of ['weapon', 'armor']) if (v?.[part] && GEAR_FX[v[part]]) e[part] = v[part];
if (!Object.keys(e).length) continue;
if (Number.isInteger(v.plus) && v.plus > 0) e.plus = v.plus;
if (Number.isInteger(v.n) && v.n > 0) e.n = v.n;
FX_BY_MAT[mat] = e;
}
}

addFxMaterials(C12A_FX_MATS);

addFxMaterials(C12B_FX_MATS);

addFxMaterials(C12C_FX_MATS);

addFxMaterials(C12D_FX_MATS);

addFxMaterials(C13A_FX_MATS);
addFxMaterials(C13B_FX_MATS);

addFxMaterials(C13C_FX_MATS);
addFxMaterials(C13D_FX_MATS);

addFxMaterials(QV_FX_MATS);


export const fxPart = (id) => {
const t = ITEMS[id]?.type;
return t === 'weapon' ? 'weapon' : UPGRADE_TYPES.includes(t) ? 'armor' : null;
};

export function fxOfMat(mat, id) {
const part = fxPart(id);
const k = part ? FX_BY_MAT[mat]?.[part] : null;
return k && GEAR_FX[k]?.slots.includes(ITEMS[id]?.type) ? k : null;
}

export const fxMatsFor = (id) => Object.keys(FX_BY_MAT).filter((m) => ITEMS[m] && fxOfMat(m, id)).map((mat) => ({ mat, k: fxOfMat(mat, id) }));


export function fxSlotsOpen(id) {
const it = ITEMS[id];
if (!it || fxBlock(id) || !UPGRADE_TYPES.includes(it.type)) return 0;
if ((it.lb || 0) >= 1) return FX_SLOT_MAX;
const plus = it.plus || 0;
return FX_SLOT_PLUS.filter((p) => plus >= p).length;
}

export function fxSlotCount(char, id) {
const now = char?.gearFx?.[baseOf(id)];
const had = Array.isArray(now) ? Math.min(FX_SLOT_MAX, now.length) : 0;
return Math.max(fxSlotsOpen(id), had);
}

export function fxNextSlotPlus(id) {
const n = fxSlotsOpen(id);
return n < FX_SLOT_MAX && !fxBlock(id) && UPGRADE_TYPES.includes(ITEMS[id]?.type) ? FX_SLOT_PLUS[n] : null;
}


export const fxSlotV = (id, mat = null) => (FX_V_BY_STAR[fxStars(id)] || FX_V_BY_STAR[2]) + (FX_BY_MAT[mat]?.plus || 0);

export function fxSlotCost(id, mat) {
return { gold: fxStars(id) * FX_GOLD_STAR, mats: [[mat, FX_BY_MAT[mat]?.n || FX_MAT_N], ['star_shard', FX_STAR_N]] };
}



export function fxSlotBlock(char, id, i, mat) {
const block = fxBlock(id);
if (block) return block;
if (!UPGRADE_TYPES.includes(ITEMS[id]?.type)) return 'その装備には、効果のわくがない。';
const count = fxSlotCount(char, id);
if (!count) return `+${FX_SLOT_PLUS[0]}まで鍛えると、効果のわくが開く。`;
if (!Number.isInteger(i) || i < 0 || i >= count) return 'そのわくは、まだ開いていない。';
const k = fxOfMat(mat, id);
if (!k) return `${ITEMS[mat]?.name || 'その素材'}は、${fxPart(id) === 'weapon' ? '武器' : '防具'}のわくには入れられない。`;
const list = Array.isArray(char?.gearFx?.[baseOf(id)]) ? char.gearFx[baseOf(id)] : [];
if (list.some((x, j) => j !== i && x?.k === k)) return `${GEAR_FX[k].name}は、もう別のわくに入っている。`;
return null;
}


export function setFxSlot(list, i, fx) {
const out = (Array.isArray(list) ? list : []).slice(0, FX_SLOT_MAX).map((x) => ({ ...x }));
if (i < out.length) out[i] = { ...fx };
else out.push({ ...fx });
return out;
}


export const FX_SLOT_HELP = `+${FX_SLOT_PLUS[0]}と+${FX_SLOT_PLUS[1]}まで鍛えると、効果のわくが1つずつ開く。\nわくに素材を入れると、その素材で決まった効果がつく。\n強さは装備の★で決まり、何度でもつけかえられる。（素材はへる）`;
