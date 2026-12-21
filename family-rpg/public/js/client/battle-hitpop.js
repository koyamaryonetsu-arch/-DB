// 第134回 B1: 何回も 当たった 時の ダメージの 数（client/battle.js の presentBody の apply・floatNum）
//   ・同じ 相手に 当たった 2回目から あとは HIT_POP_GAP ずつ おくらせて、少し ずらして 出す（前は ぜんぶ 同じ 所に 同時に 出て、さいごの 数 しか 読めなかった）
//   ・2回 いじょう 当たったら、さいごの あとに「合計360」（黄色）。文の まど（shared/battle-hits.js の まとめ）と 同じ 数
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）
const CSS = `
.dmg.total { color: #ffe066; font-size: calc(var(--fs) * 1.15); margin-top: 1.5em; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-hitpop-css')) {
  const s = document.createElement('style');
  s.id = 'r134-hitpop-css';
  s.textContent = CSS;
  document.head.append(s);
}

export const HIT_POP_GAP = 150;

// results … ev.results。only … その 相手だけ（ムチ・ブーメラン）
// へんじ: nth … Map（result → 同じ 相手の 何回目か。0 から）・totals … [{ id, n, sum }]（2回 いじょう 当たった 相手）
export function hitPops(results, only = null) {
  const nth = new Map();
  const by = new Map();
  for (const r of results || []) {
    if (only && r.id !== only) continue;
    if (r.vanish || !(r.dmg > 0 || r.miss || r.dmg === 0)) continue;
    const s = by.get(r.id) || { id: r.id, n: 0, sum: 0, hit: 0 };
    nth.set(r, s.n);
    s.n++;
    if (r.dmg > 0) { s.sum += r.dmg; s.hit++; }
    by.set(r.id, s);
  }
  const totals = [...by.values()].filter((s) => s.n >= 2 && s.hit >= 1).map(({ id, n, sum }) => ({ id, n, sum }));
  return { nth, totals };
}

// k 回目の 数の ずれ（px。左右に ふって 少し 上へ）
export function hitPopOffset(k = 0) {
  if (!(k > 0)) return [0, 0];
  const side = k % 2 ? 1 : -1;
  return [side * (6 + Math.min(3, Math.ceil(k / 2)) * 5), -Math.min(4, k) * 4];
}
