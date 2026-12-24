// 第5部 第1章 第4幕（第154回）: 魔物の 絵の どうぐ（うごきの もと・目・まだら・2本の 骨の 足・つめ）
//   第1幕の mon-fine-c15a.js の おわりに ある どうぐと おなじ 物。あちらが なくても 動く ように、ここに もつ
import { M6, at, ouch } from './mon-fine-kit.js';
import { kit } from './c15-buddy-art.js';

const TH = [-0.46, -0.14, 0.2, 0.56, 0.9], so = (r, ln) => M6(r, ln, TH), LINE = '#2a1a30';
const IV = so(['#8a6a5a', '#b8947a', '#e4c8a0', '#f8e8c8', '#fffaec', '#ffffff'], '#4a3234'), MAW = M6(['#4a1228', '#6e1e38', '#96344c', '#c05066', '#e48894', '#ffc4c4'], '#300a1c'), TON = so(['#b03e58', '#d05a70', '#f07e8c', '#ffa8ac', '#ffd0cc', '#ffffff'], '#6a2038');
const DARK = so(['#1c1626', '#2a2236', '#3c3048', '#54465f', '#7a6a84', '#b0a4b8'], '#120c1a');
export const C15M = { IV, MAW, TON, DARK, so };
// ───── うごきの もと: 前へ（hit）・うしろへ（hurt）・ためる（wind）・たおれる（down）─────
export function stand(cv, S, o = {}) { const go = o.go ?? 7; return kit(cv, at(S.wind * 4 - S.hit * go + S.hurt * 5, 0, (o.rot ?? 1) * (S.hurt * 0.05 - S.hit * 0.04) + S.down * (o.fall ?? 0.05), o.k || 1)); }
export function E(K, S, x, y, w, h, side, o = {}) {
  if (S.hurt && !S.shut) { cvOuch(K, x, y, w * 0.42, side); return; }
  if (S.shut) { K.ink([[x - w * 0.5, y], [x, y + h * 0.22], [x + w * 0.5, y]], 4, LINE); return; }
  K.eye(x, y, w, h, { side, iris: o.iris || ['#1a3a2a', '#3a9a5a', '#c0f4a8'], lid: (o.lid ?? 0.1) + (S.wind || S.hit ? 0.12 : 0), tilt: (o.tilt ?? 0) + (S.wind || S.hit ? 0.16 : 0), pr: o.pr ?? 0.56, ir: o.ir ?? 0.88, look: o.look || [-0.16, 0.04], bold: true, rim: LINE, pupil: o.pupil, white: o.white });
}
const cvOuch = (K, x, y, r, d) => { K.cv.part({ ol: 'none', cast: false }); ouch(K.cv, ...K.F([x, y]), r * K.s, d, LINE, 4); };
export const spots = (K, id, l, m) => { for (const [x, y, r, q = 0.8] of l) K.ball(x, y, r, r * q, m, { ol: 'none', clip: id, cast: false, bulge: 0.35 }); };
// 2本の 骨の 足（もも・すね・足）
export function legOf(K, hip, foot, l, r, bend, m, o = {}) {
  let dx = foot[0] - hip[0], dy = foot[1] - hip[1]; const d = Math.hypot(dx, dy) || 1, D = Math.min(d, (l[0] + l[1]) * 0.99), q = (l[0] * l[0] - l[1] * l[1] + D * D) / (2 * D), h = Math.sqrt(Math.max(0, l[0] * l[0] - q * q)); dx /= d; dy /= d;
  const kn = [hip[0] + dx * q + dy * h * bend, hip[1] + dy * q - dx * h * bend]; K.tube([hip, kn], [r[0], r[1]], m, { root: true, bias: o.bias || 0 }); K.tube([kn, foot], [r[1], r[2]], m, { root: true, ol: 'soft', bias: o.bias || 0 }); return kn;
}
export const toes = (K, x, y, w, m, claw = IV, b = 0) => { K.poly([[x - w * 1.25, y], [x - w * 1.1, y - w * 0.62], [x - w * 0.1, y - w * 0.95], [x + w * 0.8, y - w * 0.6], [x + w * 0.8, y]], m, { ol: 'soft', cast: false, bias: b }); for (const k of [-1.1, -0.5, 0.1]) K.poly([[x + w * (k - 0.2), y - w * 0.36], [x + w * (k + 0.2), y - w * 0.36], [x + w * (k - 0.16), y + 0.2]], claw, { cast: false }, 0); };
