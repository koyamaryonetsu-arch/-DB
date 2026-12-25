// 持って いる 物（品・お金・大事な物・乗り物・卵・仲間）
export function goods(c) {
  const o = { gold: c.gold || 0 }, add = (k, n = 1) => { o[k] = (o[k] || 0) + n; };
  for (const q of c.items || []) add(q.id, q.n || 1);
  for (const k of c.keyItems || []) add(`大事 ${k}`);
  for (const k of c.vehicles || []) add(`乗り物 ${k}`);
  add('卵', (c.eggs || []).length + (c.eggBox || []).length); add('仲間', (c.companions || []).length + (c.storage || []).length);
  return o;
}
export const diff = (a, b) => [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => (a[k] || 0) !== (b[k] || 0)).map((k) => `${k} ${a[k] || 0}→${b[k] || 0}`);
