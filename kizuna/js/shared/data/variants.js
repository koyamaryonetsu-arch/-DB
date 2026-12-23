














import { MONSTERS } from './monsters.js?v=9cac4326539a';


export const VARIANT_KINDS = {
dark: {
prefix: 'ダーク', tint: { hueTo: 272, sat: 0.95, light: 0.68 },
k: { hp: 1.3, str: 1.2, def: 1.15, agi: 1.1, mag: 1.25 }, exp: 1.6, gold: 1.5,
resist: { dark: 0.5, light: 1.25 }, desc: '闇の力で黒くそまった色違い。もとの魔物より強い。',
},
shadow: {
prefix: 'シャドウ', tint: { hueTo: 228, sat: 0.3, light: 0.62 },
k: { hp: 1.2, str: 1.25, def: 1.1, agi: 1.45, mag: 1.2 }, exp: 1.8, gold: 1.5,
resist: { dark: 0.6, blind: 0.5 }, desc: '影のように姿がうすい色違い。とても素早い。',
},
red: {
prefix: 'レッド', tint: { hueTo: 356, sat: 1.25, light: 0.92 },
k: { hp: 1.35, str: 1.35, def: 1.2, agi: 1.15, mag: 1.3 }, exp: 2, gold: 1.6,
resist: { fire: 0.5, ice: 1.25 }, desc: '炎のように赤くもえる色違い。力がとても強い。',
},
gold: {
prefix: 'ゴールド', tint: { hueTo: 46, sat: 1.4, light: 1.18 },
k: { hp: 1.5, str: 1.1, def: 1.3, agi: 1, mag: 1 }, exp: 2.5, gold: 6,
resist: {}, desc: '金色にかがやく、めずらしい色違い。倒すとお金をたくさん落とす。',
},

clock: {
prefix: 'ぜんまい', tint: { hueTo: 38, sat: 0.85, light: 0.95 },
k: { hp: 1.25, str: 1.2, def: 1.25, agi: 1.05, mag: 1.15 }, exp: 1.7, gold: 1.6,
resist: { bolt: 1.2, poison: 0.5 }, desc: '時計塔のぜんまいで動く、真ちゅう色の色違い。体がかたく、雷に少し弱い。',
},
};
export const VARIANT_PREFIX = 'v_';
export const variantId = (baseId, kind) => `${VARIANT_PREFIX}${kind}_${baseId}`;

const r = (v, k) => Math.max(0, Math.round((Number(v) || 0) * k));

function mixTint(a, b) {
if (!a) return { ...b };
const out = { hue: a.hue || 0, sat: (a.sat ?? 1) * (b.sat ?? 1), light: (a.light ?? 1) * (b.light ?? 1) };
if (b.hueTo !== undefined) out.hueTo = b.hueTo;
else out.hue += b.hue || 0;
return out;
}


export function makeVariant(baseId, kind) {
const m = MONSTERS[baseId];
const v = VARIANT_KINDS[kind];
if (!m || !v || m.variant) return null;
const resist = colorResist(m.resist, kind);
return {
...m,
name: `${v.prefix}${m.name}`,
hp: Math.max(1, r(m.hp, v.k.hp)), mp: r(m.mp, 1),
str: r(m.str, v.k.str), def: r(m.def, v.k.def), agi: r(m.agi, v.k.agi), mag: r(m.mag, v.k.mag),
exp: r(m.exp, v.exp), gold: r(m.gold, v.gold),
resist,
actions: (m.actions || [{ w: 1, id: 'attack' }]).map((a) => ({ ...a })),
drops: m.drops ? JSON.parse(JSON.stringify(m.drops)) : undefined,
art: m.art || baseId,
tint: mixTint(m.tint, v.tint),
variant: { base: baseId, kind },
noBefriend: true,
desc: v.desc,
};
}


export function registerVariant(baseId, kind) {
const id = variantId(baseId, kind);
if (Object.prototype.hasOwnProperty.call(MONSTERS, id)) return id;
const data = makeVariant(baseId, kind);
if (!data) return null;
Object.defineProperty(MONSTERS, id, { value: data, enumerable: false, configurable: true, writable: true });
return id;
}


export const kindOk = (kind) => typeof kind === 'string' && Object.prototype.hasOwnProperty.call(VARIANT_KINDS, kind);

export function colorResist(base, kind) {
const resist = { ...(base || {}) };
if (!kindOk(kind)) return resist;
for (const [el, x] of Object.entries(VARIANT_KINDS[kind].resist || {})) resist[el] = x < 1 ? Math.min(resist[el] ?? 1, x) : Math.max(resist[el] ?? 1, x);
return resist;
}



export const colorKinds = (sp) => Object.keys(VARIANT_KINDS).filter((k) => Object.prototype.hasOwnProperty.call(MONSTERS, variantId(sp, k)));

export const colorMon = (sp, kind) => (sp && kindOk(kind) ? registerVariant(sp, kind) || sp : sp || undefined);


export function variantOf(sp) {
return MONSTERS[sp]?.variant || null;
}

export const baseSpecies = (sp) => variantOf(sp)?.base || sp;

export const variantFits = (baseId, kind) => !!MONSTERS[baseId] && !!VARIANT_KINDS[kind] && !MONSTERS[baseId].name.startsWith(VARIANT_KINDS[kind].prefix);



export function ensureVariantId(id) {
if (typeof id !== 'string' || !id.startsWith(VARIANT_PREFIX)) return null;
if (Object.prototype.hasOwnProperty.call(MONSTERS, id)) return id;
const rest = id.slice(VARIANT_PREFIX.length);
const i = rest.indexOf('_');
if (i <= 0) return null;
const kind = rest.slice(0, i);
return kindOk(kind) ? registerVariant(rest.slice(i + 1), kind) : null;
}
