// 第134回 B1: 何回も 当たった 時の ダメージの 数（client/battle.js の presentBody の apply・floatNum）
//   ・同じ 相手に 当たった 2回目から あとは HIT_POP_GAP ずつ おくらせて、2れつ × 3だんに ずらして 少し 小さく 出す（前は ぜんぶ 同じ 所に 同時に 出て、さいごの 数 しか 読めなかった）
//   ・2回 いじょう 当たったら、さいごの あとに「合計360」（黄色）。文の まど（shared/battle-hits.js の まとめ）と 同じ 数
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）
const CSS = `
.dmg.mh { font-size: calc(var(--fs) * 1.25); animation-duration: 0.8s; }
.dmg.mh.crit { font-size: calc(var(--fs) * 1.6); }
.b-plate.two { white-space: normal; border-radius: 12px; line-height: 1.15; }
.b-plate.two .who { white-space: nowrap; flex: none; max-width: 40%; }
.dmg.total { color: #ffe066; font-size: calc(var(--fs) * 1.3); }
.dmg.total.bye { visibility: hidden; transition: visibility 0s 90ms; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-hitpop-css')) {
  const s = document.createElement('style');
  s.id = 'r134-hitpop-css';
  s.textContent = CSS;
  document.head.append(s);
}

// ずらす 間（多く 当たる 技は つめる。サーバーの 待ち時間と 同じ 数）
export { HIT_POP_GAP, hitPopGap } from '../shared/battle-hits.js';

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
// 第138回: 技の 名前の 札が 右上の「オート」ボタンに 重ならない ように: 左へ よせる → 字を 小さく（8わりまで）→ それでも 長ければ 2行
//   box … ボタンの まとまり（.b-tools）
const PLATE_MIN = 0.8;
export function plateFit(w, stageW, right) {
  const max = right - 10; // 左の はしから 4、ボタンまで 6
  if (stageW / 2 + w / 2 <= right - 6) return { k: 1 };
  const k = Math.min(1, max / w);
  return { k: Math.max(PLATE_MIN, k), max, left: 4 + Math.min(w * Math.max(PLATE_MIN, k), max) / 2, two: k < PLATE_MIN };
}
export function fitPlate(e, stage, box) {
  if (!box?.getBoundingClientRect || !e.offsetWidth) return;
  const s = stage.getBoundingClientRect(), b = box.getBoundingClientRect();
  // ボタンが 札の 高さに ない（横の 画面の 下 など）
  if (!(b.width > 0) || b.top - s.top > 44 || b.left < s.left + s.width / 2) return;
  const f = plateFit(e.offsetWidth, s.width, b.left - s.left);
  if (f.k === 1 && !f.max) return;
  Object.assign(e.style, { left: `${f.left}px`, maxWidth: `${f.max}px`, fontSize: f.k < 1 ? `calc(${getComputedStyle(e).fontSize} * ${f.k.toFixed(3)})` : '' });
  if (f.two) { e.classList.add('two'); e.style.left = `${4 + e.offsetWidth / 2}px`; }
}

export const POP_SHOW = 1000;
export function nextPopOffset(t, now, text = '') {
  t.popN = now - (t.popAt ?? -1e9) < POP_SHOW ? ((t.popN || 0) + 1) % 3 : 0;
  t.popAt = now;
  const w = Math.min(t.side === 'ally' ? 26 : 40, 16 + String(text).length * 7);
  return [[0, 0], [w, 12], [-w, 12]][t.popN];
}

// 第135回 F6: となりの 敵の 数と 重なる 時は、上か 下の あいて いる だんに ずらす（前は 小さい 敵が ならぶと「合計45」の「合」が となりの 数に かくれて 4 に 見えた）
//   live … 今 見えて いる 敵の 数 [{ id, x, y, w, h, until }]（この 中で 古い 物を けして、新しい 物を 足す）
//   box … { id, x, y, w, h }（x・y は まん中）・o … { own: 自分の 数とも くらべる（合計）, top, bottom: 出して よい 高さ }
//   へんじ: たてに ずらす px
export function clearPop(live, box, now, o = {}) {
  for (let i = live.length - 1; i >= 0; i--) if (live[i].until <= now) live.splice(i, 1);
  // sum … 合計どうしだけ くらべる（どの だんも ふさがって いる 時。1回ずつの 数は もう すぐ 消える）
  const hit = (dy, sum) => live.some((b) => (sum ? b.sum : o.own || b.id !== box.id) && Math.abs(b.x - box.x) < (b.w + box.w) / 2 && Math.abs(b.y - (box.y + dy)) < (b.h + box.h) / 2);
  const top = o.top ?? -Infinity, bottom = o.bottom ?? Infinity;
  const free = (sum) => [0, 1, -1, 2, -2, 3, -3].map((k) => k * box.h).find((d) => {
    const y = box.y + d;
    return !(d && (y - box.h / 2 < top || y + box.h / 2 > bottom)) && !hit(d, sum);
  });
  const dy = free(false) ?? (o.own ? free(true) : undefined) ?? 0;
  live.push({ ...box, y: box.y + dy, sum: !!o.own, until: now + POP_SHOW });
  return dy;
}
