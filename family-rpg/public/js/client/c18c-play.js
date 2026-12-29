// 第6部 第1章 第3幕の しかけの 見え方・音（しかけの 係。サーバーは shared/world/c18c-play.js・c18c-watch.js）※ ネタバレ注意
//   ・帆の 面: snap の sc18c（{ tn: [番号…] }）→ しるし '@tn<番号>'（field.hasFlag。面の 絵は 土地の 係）。張った 面は 速く 走れる・ゆるんだ 面は 底へ ゆっくり すべる（この 画面で 動かす。歩けば 出られる）
//   ・はずむ・下りる: サーバーの 'sail18' で、もとの 所から 弧を かいて 飛ぶ（場所は もう 着いて いる。絵と カメラだけ）
//   ・破れ目: 近くで はためく 音・落ちる 風の 音（絵は 土地の 係）
//   ・夜の 屋根番: 守る ぬい目の 輪（sc18c の ya）。render/c18-air.js から よぶ
//   ・帆の 上の 曲は f.sail18 = 'tight'（張って いる 面）／'loose'（ゆるんで いる 面）／null（docs/part6/music-c18c.md）
import { TIGHT_RUN, panelAt, slipAt, tearAt, tightAt } from '../shared/c18c-rules.js';
import { walkStep } from './walk.js';

export function notePlay18c(f, d) { // snap の sc18c が 来た
  const was = f.tn18, tn = d?.tn ? d.tn.join() : null; f.yane18 = d?.ya || null; f.tn18 = tn; f.tnSet18 = new Set(d?.tn || []);
  if (tn !== null && was !== null && was !== undefined && was !== tn && f.tnMap18 === f.mapId) { f.game.audio?.sfx('c18a_haul'); f.shakeT = Math.max(f.shakeT || 0, 200); } f.tnMap18 = f.mapId;
}
export function play18cFieldFlag(f, k) { // とびらの しるし（わからない しるしは undefined）
  if (k === '@yane18') return !!f.yane18; const m = /^@tn(\d+)$/.exec(k); return m ? !!f.tnSet18?.has(Number(m[1])) : undefined;
}
const here = (f) => { const p = f.map?.panels18 && f.me ? panelAt(f.map, f.me.x, f.me.y) : null; return p ? { p, tight: tightAt(p, !!f.tnSet18?.has(p.id)) } : null; };
export const speed18c = (f) => (f.sail18 === 'tight' && f.me.running ? TIGHT_RUN : 1);

const HEAR = 5.5;
export function updatePlay18c(f, canMove = false) { // 毎コマ
  const dt = Math.min(60, Math.max(0, f.time - (f.t18c ?? f.time))); f.t18c = f.time; const h = here(f); f.sail18 = h ? (h.tight ? 'tight' : 'loose') : null;
  if (f.hop18 && f.time - f.hop18.t >= f.hop18.ms) { f.hop18 = null; f.game.audio?.sfx('c18a_cloth'); }
  if (!f.map?.panels18 || !f.me) { f.tear18 = null; return; }
  const shut = !canMove || f.covered?.();
  if (h && !h.tight && !shut && !f.hop18 && !f.riding && !(f.game.follow && f.leaderPos?.())) { const v = slipAt(h.p, f.me.x, f.me.y); if (v) { const s = Math.hypot(v.x, v.y) * dt / 1000; if (s > 0) walkStep((x, y) => f.boxFree(x, y), f.me, v.x, v.y, s); } }
  const l = f.map.tears18; if (!l?.length) { f.tear18 = null; return; }
  const now = f.game.sky?.now?.() ?? Date.now(), st = l.map((q) => tearAt(q, now)), old = f.tear18?.map === f.mapId ? f.tear18.st : null; f.tear18 = { map: f.mapId, st }; if (!old || shut) return;
  const far = (q) => Math.hypot(q.x + (q.w || 1) / 2 - f.me.x, q.y + (q.h || 1) / 2 - f.me.y);
  if (l.some((q, i) => st[i] === 1 && old[i] === 0 && far(q) < HEAR)) f.game.audio?.sfx('c18a_cloth'); if (l.some((q, i) => st[i] === 2 && old[i] === 1 && far(q) < HEAR)) f.game.audio?.sfx('c18c_kaze');
}
// わなに 当たった（trap-view.js の onTrapHurt）
export function hurt18c(g, m) { if (m.trap !== 'tear18') return; const f = g.field; if (f) f.shakeT = Math.max(f.shakeT || 0, 300); g.audio?.sfx('c18c_kaze'); }

// ───── はずむ・下りる ─────（game.js の 'sail18'。すぐ あとに 場所の 'setPos' が 来る）
const HOP = { hop: [620, 2.6], drop: [460, 0.9], hole: [0, 0], leaf: [1500, 1.2], lift: [1300, 0.8] }; // leaf・lift … 第4幕（葉の 船・体が うく）
export function onSail18(g, m) { const f = g.field, [ms, up] = HOP[m.k] || HOP.hole; g.audio?.sfx(m.k === 'hop' ? 'jump' : m.k === 'leaf' ? 'c18c_kaze' : 'c18a_cloth'); if (f && m.same && ms) f.hop18 = { t: f.time, ms, up, x: m.x, y: m.y, x1: m.x1, y1: m.y1 }; }
const u18 = (f) => Math.min(1, Math.max(0, (f.time - f.hop18.t) / f.hop18.ms));
export const hop18 = (f) => (f.hop18 ? Math.sin(u18(f) * Math.PI) * f.hop18.up : 0); // 高さ（マス）
// 飛んで いる 間の 場所（着いた あとは null）。flat … 2D: 高さも y に 入れる
export function hopAt18(f, flat = false) { const h = f.hop18; if (!h || !f.me) return null; const k = u18(f), e = 1 - k; return { x: f.me.x + (h.x - h.x1) * e, y: f.me.y + (h.y - h.y1) * e - (flat ? hop18(f) : 0) }; }

// ───── 夜の 屋根番: 守る ぬい目の 輪 ─────  ya … [x, y, のこり 0〜100, 食われて いる]
export function drawYane18(f, ctx, P, t) {
  for (const [x, y, hp, eat] of f.yane18 || []) {
    const p = P(x + 0.5, y + 0.5), k = p.k; if (p.x < -60 || p.x > f.vw + 60 || p.y < -60 || p.y > f.vh + 60) continue;
    const r = k * 0.62, sq = 0.56, col = !hp ? '#7d86a8' : eat ? '#ff8a5a' : '#ffe08a', a = eat ? 0.75 + Math.sin(t * 9) * 0.25 : 0.9; ctx.save(); ctx.translate(p.x, p.y); ctx.lineCap = 'round';
    ctx.globalAlpha = 0.5; ctx.lineWidth = Math.max(3, k * 0.16); ctx.strokeStyle = '#141a36'; ctx.beginPath(); ctx.ellipse(0, 0, r, r * sq, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = a; ctx.lineWidth = Math.max(2, k * 0.1); ctx.strokeStyle = col; if (hp) { ctx.beginPath(); ctx.ellipse(0, 0, r, r * sq, 0, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * hp / 100); ctx.stroke(); }
    for (let i = -2; i <= 2; i++) { const o = hp ? 0 : (i % 2 ? 0.16 : -0.1) * k; ctx.beginPath(); ctx.moveTo((i - 0.28) * k * 0.2, o); ctx.lineTo((i + 0.28) * k * 0.2, o); ctx.stroke(); } // まん中の ぬい目（ほどけると ばらばら）
    ctx.restore();
  }
}
