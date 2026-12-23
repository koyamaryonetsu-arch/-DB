// 第137回 F: 大技の「うしろの 絵」（敵の うしろ・戦いの 背景の 上に かく つぶ）
// ・つぶ（fx.parts）に back: true と、AX_BACK に ある kind を つけると、敵より うしろに かかれる（battle.js の draw が 背景の すぐ あとに よぶ）
// ・ふつうの 描く じゅんばん（battlefx.js の draw → AX_FINE）では 何も かかない（AX_FINE の 同じ なまえは からっぽの 関数）
import { clamp01 } from './axkit.js';

export const AX_BACK = {};
// なまえ → かきかた(x, p, t, fx) を 足す。へんじ: AX_FINE に わたす からっぽの 関数の かたまり
export function useBack(table) {
  const none = {};
  for (const [k, fn] of Object.entries(table)) { AX_BACK[k] = fn; none[k] = () => {}; }
  return none;
}
export const backEnv = (p) => clamp01(p.age / Math.max(1, p.fin ?? 220)) * clamp01((p.life - p.age) / Math.max(1, p.fout ?? 300));

export function drawAxBack(x, fx) {
  let any = false;
  for (const p of fx.parts) {
    if (!p.back || p.delay > 0 || !AX_BACK[p.kind]) continue;
    if (!any) { any = true; x.save(); }
    AX_BACK[p.kind](x, p, Math.min(1, p.age / p.life), fx);
  }
  if (any) { x.restore(); x.globalAlpha = 1; x.globalCompositeOperation = 'source-over'; }
}
