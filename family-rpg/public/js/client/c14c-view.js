// 第147回 A役: 第4部 第3章 第3幕の 画面の 小さな 物（※ ネタバレ注意: docs/plan-part4.md の 18）
//   ・水路の 水（場面 c14c_water の snap の f … [水路の 番号, 水の 先, たまり具合]。形は maps/c14c-rows.js の FLOW14C）
//   ・消えた通りの 明かり（ともった 街灯 map.nightGlow・火の ついた ランタン）
//   ・四つの 国の 組の ようす（家族で 分かれて いる 時の 小さな 札）
import { FLOW14C } from '../shared/maps/c14c-rows.js';
import { C14C_KEYS } from '../shared/maps/c14c-flags.js';
import { C14C_PART, C14C_SHORT } from '../shared/maps/c14c-names.js';
import { el } from './ui/dom.js';

// 見えて いる 所の 水だけ、地面の 物として かく
export function flowObjs14c(f) {
  if (f.map?.c14c !== 'water' || !f.qs?.id) return [];
  // 流れきった 水は、できた 時の 話の 間も 見える（しるしが 画面に 届いて、本当の 流れの マスに かわるまで）
  const now = f.qs.flow || [], kept = (f.qs.kept ||= new Map());
  for (const q of now) if (q[1] >= FLOW14C[q[0]].max - 0.1) kept.set(q[0], q); else kept.delete(q[0]);
  const l = [...now, ...[...kept.values()].filter(([n]) => !now.some((q) => q[0] === n) && !f.hasFlag(C14C_PART.water[Math.min(2, n)]))];
  const out = [];
  for (const [n, front, lv] of l) for (const c of FLOW14C[n]?.cells || []) {
    if (c.d > front || Math.abs(c.x - f.me.x) > 15 || Math.abs(c.y - f.me.y) > 14) continue;
    const head = front - c.d < 1.2;
    out.push({ id: `fl${n}_${c.x}_${c.y}`, s: head ? 'c14cx_f_wave' : lv > 0.3 && front - c.d < 7 ? 'c14cx_f_deep' : 'c14cx_f_water', d: 'down', x: c.x + 0.5, y: c.y + 0.5, z: head ? 0.12 : 0.04, k: 1 });
  }
  return out;
}
const LAN = { c14cx_lan_on: 3.3, c14cx_lan_low: 2.3, c14cx_spark: 1.6 };
export function lights14c(f) {
  if (f.map?.c14c !== 'lamp') return [];
  const out = [];
  for (const g of f.map.nightGlow || []) if (!g.flag || f.hasFlag(g.flag)) out.push({ x: g.x + 0.5, y: g.y + 0.6, r: g.light || 5.4 });
  for (const o of f.qs?.objs?.values() || []) if (LAN[o.s]) out.push({ x: o.x, y: o.y, r: LAN[o.s] });
  // その 国が 終わると、通りじゅうの 窓に 明かりが もどる
  if (f.hasFlag(f.map.doneFlag)) out.push({ x: f.me.x, y: f.me.y, r: 16 });
  return out;
}

// ───── 組の ようす ─────
// 横むきの スマホ（max-height: 500px）: 右下は Aボタンが ある。左上の HPの 下へ
const CSS = `
.c14c-board { position: absolute; right: 8px; bottom: calc(env(safe-area-inset-bottom, 0px) + 0.6em); z-index: 4; pointer-events: none; padding: 0.25em 0.6em; font-size: 0.78em; line-height: 1.5; }
.c14c-board b { color: var(--gold, #ffd86a); margin-right: 0.4em; }
.c14c-board .ok { opacity: 0.65; }
@media (max-width: 640px) { .c14c-board { right: auto; left: 8px; bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 16em); font-size: 0.7em; } }
@media (max-height: 500px) { .c14c-board { right: auto; left: calc(env(safe-area-inset-left, 0px) + 8px); bottom: auto; top: calc(env(safe-area-inset-top, 0px) + 5.6em); font-size: 0.7em; } }
body.talking .c14c-board { opacity: 0; }
`;
export function noteC14c(f, b) {
  if (!b || f.game.battle) { f.c14cBox?.remove(); f.c14cBox = null; f.c14cKey = ''; return; }
  const key = JSON.stringify(b);
  if (key === f.c14cKey && f.c14cBox && f.c14cBox.isConnected !== false) return placeBoard(f); // つなぎ直した 時は 画面が 作り直されて 箱が なくなる
  f.c14cKey = key;
  if (!document.getElementById('c14c-css')) { const st = document.createElement('style'); st.id = 'c14c-css'; st.textContent = CSS; document.head.append(st); }
  f.c14cBox?.remove();
  f.c14cBox = el('div', { class: 'win c14c-board' }, ...b.map(([done, who, fight], i) => el('div', { class: done ? 'ok' : '' }, el('b', {}, C14C_SHORT[C14C_KEYS[i]]), done ? '光になった' : who.length ? `${who.join('・')}${fight ? '　戦っている！' : ''}` : '…')));
  document.getElementById('ui')?.append(f.c14cBox);
  f.c14cUnder = null;
  placeBoard(f);
}
// たての スマホ: 仲間が 3人 いじょうだと、遊びの 案内（.qs-hud）が 下がって くる。表は その 下へ（重ねない）
function placeBoard(f) {
  if (typeof innerWidth === 'undefined') return;
  const h = innerWidth <= 640 && f.qs?.box?.isConnected ? Math.round(f.qs.box.getBoundingClientRect().bottom) : 0;
  if (h === f.c14cUnder) return;
  f.c14cUnder = h;
  f.c14cBox.style.top = '';
  if (h && h + 4 > f.c14cBox.getBoundingClientRect().top) f.c14cBox.style.top = `${h + 4}px`;
}
