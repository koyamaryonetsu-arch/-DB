// 第134回 B1: 何回も 当たった 時の ダメージの 数（client/battle.js の presentBody の apply・floatNum）
//   ・同じ 相手に 当たった 2回目から あとは HIT_POP_GAP ずつ おくらせて、2れつ × 3だんに ずらして 少し 小さく 出す（前は ぜんぶ 同じ 所に 同時に 出て、さいごの 数 しか 読めなかった）
//   ・2回 いじょう 当たったら、さいごの あとに「合計360」（黄色）。文の まど（shared/battle-hits.js の まとめ）と 同じ 数
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）
const CSS = `
.dmg.mh { font-size: calc(var(--fs) * 1.25); animation-duration: 0.8s; }
.dmg.mh.crit { font-size: calc(var(--fs) * 1.6); }
.dmg.total { color: #ffe066; font-size: calc(var(--fs) * 1.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-hitpop-css')) {
  const s = document.createElement('style');
  s.id = 'r134-hitpop-css';
  s.textContent = CSS;
  document.head.append(s);
}

export const HIT_POP_GAP = 200;

// results … ev.results。only … その 相手だけ（ムチ・ブーメラン）
// へんじ: nth … Map（result → 同じ 相手の 何回目か。0 から）・totals … [{ id, n, sum }]（2回 いじょう 当たった 相手）・multi … 2回 いじょうの 相手の id・count … 相手ごとの 回数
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
  const multi = new Set([...by.values()].filter((s) => s.n >= 2).map((s) => s.id));
  const count = new Map([...by.values()].map((s) => [s.id, s.n]));
  return { nth, totals, multi, count };
}

// k 回目の 数の ずれ（px。何回も 当たる 相手だけ。k … 0 から）
//   敵 … 左右 2れつ × 3だん（同時に 見える 4つ くらいが かさならない。0.8びょうで 消えるので 同じ 所は 空いている）
//   味方の まど … 左右 2れつ × 2だん（まどの 中）
export function hitPopOffset(k = 0, side = 'enemy') {
  const lr = k % 2 ? 1 : -1;
  if (side === 'ally') return [lr * 22, (Math.floor(k / 2) % 2) * 14 - 7];
  return [lr * 28, (Math.floor(k / 2) % 3) * 22 - 22];
}
// 合計の 数の 所（何回目の 数とも かさならない 下）
export function totalPopOffset(side = 'enemy') {
  return side === 'ally' ? [0, 16] : [0, 48];
}

// 第135回 F5: 行動の 間が みじかく なったので、前の 行動の 数が まだ 見えて いる 相手に 次の 数が 出る 時は、右・左・まん中の じゅんに ずらす（重なると 読めない）
//   t … 相手（popAt・popN を おぼえる）、now … ミリびょう
export const POP_SHOW = 1000;
export function nextPopOffset(t, now, text = '') {
  t.popN = now - (t.popAt ?? -1e9) < POP_SHOW ? ((t.popN || 0) + 1) % 3 : 0;
  t.popAt = now;
  const w = Math.min(t.side === 'ally' ? 26 : 40, 16 + String(text).length * 7);
  return [[0, 0], [w, 12], [-w, 12]][t.popN];
}
