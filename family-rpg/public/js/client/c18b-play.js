// 第6部 第1章 第2幕の しかけの 見え方・音（しかけの 係。サーバーは shared/world/c18b-play.js・c18b-watch.js）※ ネタバレ注意
//   ・つり合いの かご: snap の sc18（{ sc: '00000' }）→ とびらの しるし '@sc…'（field.hasFlag）。船の 高さ・かごの 荷の 絵は 土地の 係（render/c18b-*.js）
//   ・落ちる 荷: 近くの 荷の きしむ 音・落ちた 音（絵は render/c18b-air.js）・眠って いる 魔物の「z」・くずれた 時に「走る」ボタンを 切る（山を 出ると もどす）
import { SCALES0, scaleFlag18 } from '../shared/c18b-scales.js';
import { loadAt, holdLoad } from '../shared/c18b-rules.js';

export function notePlay18(f, d) {
  const was = f.sc18; if (d?.sc) f.sc18 = d.sc; f.yama18 = !!d?.ym;
  if (d?.sc && was && was !== d.sc && f.map?.scales18) { f.game.audio?.sfx('c18a_haul'); f.shakeT = Math.max(f.shakeT || 0, 260); }
}
// とびらの しるし（わからない しるしは undefined）
export const play18FieldFlag = (f, k) => (k === '@yama18' ? !!f.yama18 : scaleFlag18(k, f.sc18 || SCALES0, (x) => f.hasFlag(x)));

const HEAR = 5.5, THUD = 9;
export function updatePlay18(f) {
  if (f.off18 && f.mapId && !f.map?.slides18) { f.off18 = false; f.game.input?.setRunToggle?.(true); }
  const l = f.map?.loads18; if (!l?.length || !f.me) { f.load18 = null; return; }
  const now = f.game.sky?.now?.() ?? Date.now(), was = f.load18?.map === f.mapId ? f.load18 : null, old = was?.st, raw = l.map((q) => loadAt(q, now)), held = raw.map((v, i) => holdLoad(!!was?.held[i], v, !!f.game.busy)), st = raw.map((v, i) => (held[i] ? 0 : v)); f.load18 = { map: f.mapId, st, held }; if (!old || f.covered?.()) return;
  const far = (q) => Math.hypot(q.x + 0.5 - f.me.x, q.y + 0.5 - f.me.y);
  if (l.some((q, i) => st[i] === 1 && old[i] === 0 && far(q) < HEAR)) f.game.audio?.sfx('c18a_creak');
  if (l.some((q, i) => st[i] === 2 && old[i] === 1 && far(q) < THUD)) f.game.audio?.sfx('trap_load18');
}
// わなに 当たった（trap-view.js の onTrapHurt）
export function hurt18(g, m) {
  const f = g.field; if (m.trap !== 'load18' && m.trap !== 'glass18') return; if (f) f.shakeT = Math.max(f.shakeT || 0, 300);
  if (m.trap === 'glass18') { g.audio?.sfx('trap_glass18'); if (f && g.input?.runToggle) { g.input.setRunToggle(false); f.off18 = true; } }
}
// 眠って いる 魔物の「z」（render/c18-air.js の drawAir18 から。P … 地図の マス → 画面）
export function drawSleep18(f, ctx, P, t) {
  for (const s of f.syms?.values?.() || []) {
    if (!s.zz) continue; const p = P(s.x, s.y); if (p.x < -40 || p.x > f.vw + 40 || p.y < -20 || p.y > f.vh + 90) continue;
    ctx.save(); ctx.textAlign = 'center'; ctx.lineJoin = 'round';
    for (let i = 0; i < 3; i++) { const u = (t * 0.45 + i / 3 + s.x * 0.37) % 1, k = p.k * (0.34 + u * 0.34); ctx.globalAlpha = Math.min(1, u * 5, (1 - u) * 3) * 0.95; ctx.font = `bold ${Math.max(9, k)}px sans-serif`; const x = p.x + p.k * (0.3 + u * 0.5 + Math.sin(u * 7) * 0.08), y = p.y - p.k * (1.1 + u * 1.1); ctx.lineWidth = Math.max(2, k * 0.2); ctx.strokeStyle = 'rgba(24,36,66,0.9)'; ctx.strokeText('z', x, y); ctx.fillStyle = '#e8f4ff'; ctx.fillText('z', x, y); }
    ctx.restore();
  }
}
