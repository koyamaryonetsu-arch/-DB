








export const ERA_BOSS = [
[1, 0.88, 0.87],
[48, 0.88, 0.87],
[54, 0.76, 0.8],
[62, 0.82, 0.85],
[70, 0.86, 0.88],
[78, 0.86, 0.86],
[88, 0.8, 0.82],
[97, 0.8, 0.82],
[105, 0.88, 0.9],
[130, 0.88, 0.9],
];

export const ERA_FIELD = [
[1, 0.85, 0.95],
[15, 0.77, 0.92],
[55, 0.8, 0.92],
[75, 0.79, 0.92],
[130, 0.83, 0.92],
];




export const isPart3 = (sp) => /^c(9|1[0123])[a-z]/.test(sp || '');

function lerp(table, lv) {
if (lv <= table[0][0]) return { atk: table[0][1], hp: table[0][2] };
for (let i = 1; i < table.length; i++) {
const [l1, a1, h1] = table[i];
if (lv <= l1) {
const [l0, a0, h0] = table[i - 1];
const t = (lv - l0) / (l1 - l0);
return { atk: a0 + (a1 - a0) * t, hp: h0 + (h1 - h0) * t };
}
}
const z = table[table.length - 1];
return { atk: z[1], hp: z[2] };
}

export function eraK(m) {
return lerp(m.boss ? ERA_BOSS : ERA_FIELD, m.lv || 1);
}

export function eraScale(m) {
const k = eraK(m);
if (k.hp !== 1) m.maxHp = m.hp = Math.max(1, Math.round(m.maxHp * k.hp));
if (k.atk !== 1) {
m.atk = Math.round(m.atk * k.atk);
m.mag = Math.round(m.mag * k.atk);
}
return m;
}


export function eraOn(allies, enemies, MONSTERS, boss = false) {
if (!allies.some((a) => a.kind !== 'monster' && !a.mon)) return false;
return !(enemies || []).some((sp) => isPart3(sp) && (boss || MONSTERS[sp]?.boss));
}
