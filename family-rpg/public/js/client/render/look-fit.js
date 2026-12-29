// 台本の ['look', x, y, { pts, me, area }] … カメラが、見せたい 物を 画面の 空いて いる 所に ぜんぶ 入れる（縦・横・小さい 画面・PCで 同じ 台本）。第6部 第1章から
//   pts … [[x, y, 絵の 高さ, 足もとの 高さ（lift）], …]（マス）見せたい 物の はし。大事な じゅん。入りきらない 時は 後ろから あきらめる ／ me: true … 自分と、そばの 家族も（人が 先）
//   area … 'talk' 下に 文の 窓が 出る・'ask' 右下に 選ぶ 窓が 出る・'voice' 上に 遠くの 声の 字が 出る（ui/pic18.js の 字の 高さと 同じ 所を あける）
//   2.5D は カメラを 引いて（MAX まで）入れる。2D は 動かすだけ。カメラの 形は render/field3d.js と 同じ
import { PITCH, viewHalf } from './field-dot.js';

const SN = Math.sin(PITCH), CS = Math.cos(PITCH), FT = Math.tan(17.5 * Math.PI / 180), MAX = 1.8, TALL = 2, NEAR = 7;
// 空いて いる 所 [左, 上, 右, 下]（画面の わりあい）。横長は、左上に 名前と HP・右上に 地図
export function clearArea(area, w, h) {
  const wide = w > h;
  if (area === 'voice') return [0.04, wide ? 0.37 : 0.42, 0.96, 0.9];
  if (area === 'talk') return [0.05, wide ? 0.03 : 0.1, 0.95, wide ? 0.69 : 0.66];
  if (area === 'ask') return wide ? [0.05, 0.03, 0.7, 0.69] : [0.05, 0.2, 0.95, 0.51];
  return [0.05, 0.1, 0.95, 0.9];
}
// 点が 画面の どこに 見えるか（0〜1）。T … カメラの まん中・D … カメラまでの 長さ
export function spotOn(p, T, D, a) {
  const up = p[2] || 0, y = (p[3] || 0) + up * CS - 0.6, z = p[1] - up * SN - T.z, d = D - (y * SN + z * CS);
  return [0.5 + (p[0] - T.x) / (d * FT * a) / 2, 0.5 - (y * CS - z * SN) / (d * FT) / 2];
}
const bounds = (l) => [Math.min(...l.map((q) => q[0])), Math.min(...l.map((q) => q[1])), Math.max(...l.map((q) => q[0])), Math.max(...l.map((q) => q[1]))];
const inside = (b, c, e = 0.012) => b[0] >= c[0] - e && b[1] >= c[1] - e && b[2] <= c[2] + e && b[3] <= c[3] + e;
// はみ出した ぶん だけ 動く（両方に はみ出す 時は まん中）
const push = (lo, hi, a, b) => (hi - lo > b - a ? (lo + hi - a - b) / 2 : lo < a ? lo - a : hi > b ? hi - b : 0);
export function fitView(at, pts, area, { w, h, mw = 1e9, mh = 1e9, max = MAX }) {
  const a = w / h, c = clearArea(area, w, h), D0 = viewHalf(w, h) / FT;
  for (let l = pts; l.length; l = l.slice(0, -1)) for (let zoom = 1; zoom <= max + 0.001; zoom += 0.05) {
    const D = D0 * zoom, T = { x: at.x, z: at.y - 0.3 }; let b;
    for (let i = 0; i < 14; i++) {
      T.x = Math.max(3, Math.min(mw - 3, T.x)); T.z = Math.max(2, Math.min(mh - 1, T.z)); b = bounds(l.map((p) => spotOn(p, T, D, a))); if (inside(b, c, 0.004)) break;
      T.x += push(b[0], b[2], c[0], c[2]) * 2 * D * FT * a; T.z += push(b[1], b[3], c[1], c[3]) * 2 * D * FT / SN;
    }
    if (inside(b, c)) return { x: T.x, y: T.z + 0.3, zoom, n: l.length };
  }
  return { x: at.x, y: at.y, zoom: 1, n: 0 };
}
// 2D（まっすぐ 上から。高さは そのまま 上へ）
export function fitFlat(at, pts, area, { w, h, vw, vh }) {
  const c = clearArea(area, w, h), W = vw / 16, H = vh / 16;
  for (let l = pts; l.length; l = l.slice(0, -1)) {
    const b = bounds(l.map((p) => [0.5 + (p[0] - at.x) / W, 0.5 + (p[1] - (p[2] || 0) - (p[3] || 0) - at.y + 0.5) / H]));
    if (b[2] - b[0] <= c[2] - c[0] && b[3] - b[1] <= c[3] - c[1]) return { x: at.x + push(b[0], b[2], c[0], c[2]) * W, y: at.y + push(b[1], b[3], c[1], c[3]) * H, zoom: 1, n: l.length };
  }
  return { x: at.x, y: at.y, zoom: 1, n: 0 };
}
const people = (f) => [f.me, ...[...(f.others?.values() || [])].filter((o) => Math.hypot(o.x - f.me.x, o.y - f.me.y) < NEAR)].flatMap((q) => [[q.x - 0.5, q.y, TALL], [q.x + 0.5, q.y, 0]]);
// field.js の viewAt から。形が ない look は そのまま
export function lookFit(f, at) {
  const o = at?.fit; if (!o) { f.fitZoom = 1; return at; }
  const flat = f.view !== '3d', l = [...(o.me && f.me ? people(f) : []), ...(o.pts || [])], sig = [innerWidth, innerHeight, flat, f.vw, f.vh, f.mapId, ...l.flat().map((v) => Math.round(v * 4))].join();
  if (at.sig !== sig) { const v = { w: innerWidth, h: innerHeight, vw: f.vw, vh: f.vh, mw: f.map?.w, mh: f.map?.h }; at.sig = sig; at.got = flat ? fitFlat(at, l, o.area, v) : fitView(at, l, o.area, v); }
  f.fitZoom = at.got.zoom; return at.got;
}
