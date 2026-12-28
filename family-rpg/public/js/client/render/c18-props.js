// 第6部 第1章 第1幕の 小さな 物の 絵（第173回 物語の 係）※ ネタバレ注意
//   prop18('c18x_…') … 地図に 置く 物・場面の 小道具。prop18('c18on:nest:人') … 頭の 上に 巣・花の ぼうしを のせた 人（人の 絵は そのまま）
//   大きさは 1マス 16、こまかさは RES 倍
import { makeCanvas } from './pixel.js';

const RES = 4, memo = new Map(), TAU = Math.PI * 2;
const cv = (w, h, draw) => { const c = makeCanvas(w * RES, h * RES), x = c.getContext('2d'); c.res = RES; x.scale(RES, RES); x.lineCap = x.lineJoin = 'round'; draw(x, w, h); return c; };
const path = (x, pts, close = true) => { x.beginPath(); pts.forEach((p, i) => (i ? (p.length > 2 ? x.quadraticCurveTo(...p) : x.lineTo(...p)) : x.moveTo(...p))); if (close) x.closePath(); };
const fill = (x, c, pts) => { path(x, pts); x.fillStyle = c; x.fill(); };
const line = (x, c, w, pts) => { path(x, pts, false); x.strokeStyle = c; x.lineWidth = w; x.stroke(); };
const oval = (x, c, a, b, r, s = r, t = 0) => { x.beginPath(); x.ellipse(a, b, r, s, t, 0, TAU); x.fillStyle = c; x.fill(); };
const box = (x, c, a, b, w, h, r = 0.6) => { x.beginPath(); x.roundRect ? x.roundRect(a, b, w, h, r) : x.rect(a, b, w, h); x.fillStyle = c; x.fill(); };
const shine = (x, a, b, r, c0, c1) => { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, c0); g.addColorStop(1, c1); x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); };
const hat = (x, brim, top, dark, band, w = 11) => {
  oval(x, dark, 8, 13.2, w / 2, 1.9); oval(x, brim, 8, 12.7, w / 2, 1.8); fill(x, top, [[4.7, 12.4], [4.6, 7.4, 8, 7.2], [11.4, 7.4, 11.3, 12.4], [8, 13.6, 4.7, 12.4]]);
  line(x, band, 1, [[4.8, 11.6], [8, 12.9, 11.3, 11.6]]);
};
const rope = (x, pts, w = 1.3) => { line(x, '#6e5634', w + 0.5, pts); line(x, '#c8a878', w, pts); x.setLineDash([0.5, 1.1]); line(x, '#957248', w * 0.8, pts); x.setLineDash([]); };
const bird = (x, a, b, s, body, wing, beak) => {
  x.save(); x.translate(a, b); x.scale(s, s); line(x, '#a87838', 0.5, [[-0.6, 1.6], [-0.6, 3]]); line(x, '#a87838', 0.5, [[0.7, 1.6], [0.7, 3]]);
  oval(x, body, 0, 0, 3, 2.1, -0.18); fill(x, wing, [[-3.9, 0.7], [-1.4, -1.5, 1.5, -0.5], [0.4, 1.6, -3.9, 0.7]]); oval(x, body, 2.3, -2, 1.45); fill(x, beak, [[3.5, -2.3], [5.2, -1.8], [3.5, -1.4]]); oval(x, '#20242c', 2.7, -2.3, 0.3); x.restore();
};
const stitch = (x, c, w, pts) => { x.setLineDash([0.9, 0.7]); line(x, c, w, pts); x.setLineDash([]); };

const ART = {
  nuno: [20, 14, (x) => { fill(x, '#a89878', [[2, 11], [3, 6, 8, 6.5], [13, 5, 18, 8], [18, 12, 12, 12.6], [6, 13.6, 2, 11]]); fill(x, '#ece2ca', [[2.2, 10.3], [4, 5, 8.6, 5.8], [13, 4.4, 17.7, 7.6], [16, 11, 11, 11.4], [5, 12.4, 2.2, 10.3]]); line(x, '#c6b896', 0.6, [[5, 7.6], [9, 9.6, 15.6, 7.2]]); line(x, '#c6b896', 0.5, [[4, 10.4], [9, 10.8, 13, 9.4]]); stitch(x, '#c05a48', 0.5, [[3.4, 9.6], [8, 11.4, 15.8, 8.8]]); }],
  shadow: [120, 60, (x) => { x.globalAlpha = 0.26; x.filter = 'blur(6px)'; fill(x, '#101820', [[4, 32], [26, 12, 60, 18], [92, 12, 116, 30], [96, 32, 84, 40], [62, 46, 40, 42], [18, 44, 4, 32]]); x.filter = 'none'; }],
  glow: [40, 40, (x) => shine(x, 20, 20, 20, 'rgba(255,206,120,0.55)', 'rgba(255,180,90,0)')],
  quilt: [22, 14, (x) => {
    const top = [[1.8, 10.2], [2.4, 4.6, 8, 3.8], [16, 3, 20.2, 7.4], [20, 11, 14, 11.8], [5, 12.4, 1.8, 10.2]], cs = ['#c88a78', '#e0c48c', '#8aa6a0', '#b07a6c', '#d8ccb0', '#7c92a8'];
    oval(x, 'rgba(20,20,24,0.25)', 11, 11.4, 10, 2.2); fill(x, '#7a5a50', [[1.6, 10.8], [2, 5, 8, 4.4], [16, 3.6, 20.4, 8], [21, 12, 14, 12.6], [5, 13.4, 1.6, 10.8]]);
    x.save(); path(x, top); x.clip(); for (let r = 0; r < 4; r++) for (let k = 0; k < 7; k++) { x.fillStyle = cs[(r * 2 + k) % 6]; x.fillRect(k * 3.4 - r * 0.8, 2.6 + r * 2.6, 3.4, 2.7); }
    x.globalAlpha = 0.5; for (let r = 1; r < 4; r++) stitch(x, '#fff4e0', 0.3, [[0, 2.7 + r * 2.6], [22, 2.7 + r * 2.6]]); x.restore();
  }],
  hat: [16, 16, (x) => { hat(x, '#e8cf98', '#f0dcae', '#b89458', '#c85a50'); for (const [a, b, c] of [[5.6, 11.6, '#f08a90'], [7.6, 12.5, '#fff2d8'], [9.7, 12, '#f0b050']]) { for (let k = 0; k < 5; k++) oval(x, c, a + Math.cos(k * 1.256) * 0.9, b + Math.sin(k * 1.256) * 0.9, 0.62); oval(x, '#8a5a28', a, b, 0.5); } }],
  barrel: [16, 20, (x) => { oval(x, 'rgba(20,20,24,0.25)', 8, 18.2, 6.6, 1.6); fill(x, '#7a5230', [[2.8, 5], [1.2, 11, 2.8, 17.4], [8, 19.4, 13.2, 17.4], [14.8, 11, 13.2, 5]]); fill(x, '#9a6c40', [[4, 5], [2.8, 11, 4, 17.6], [6.4, 18.4, 8.4, 18.4], [7.6, 11, 8.4, 5]]); for (const y of [7.6, 14.6]) line(x, '#4c5058', 1, [[2.2, y], [8, y + 2, 13.8, y]]); oval(x, '#b88a58', 8, 5, 5.2, 1.7); oval(x, '#5c3c22', 8, 5, 3.9, 1.1); }],
  flap: [18, 14, (x) => { fill(x, '#d8cfb6', [[1, 5], [6, 0.6, 9, 5], [13, 9.4, 17, 4], [16, 11, 10, 11], [5, 8.8, 1, 11]]); line(x, '#a89e84', 0.5, [[2, 8], [7, 4.4, 10, 8], [13, 10, 16, 7.4]]); }],
  anchor: [22, 26, (x) => { oval(x, 'rgba(20,20,24,0.25)', 11, 23.6, 8.6, 1.6); for (const [c, w, d] of [['#4a3830', 3, 0], ['#8a5e48', 1.7, -0.3]]) { line(x, c, w, [[11 + d, 6], [11 + d, 21]]); line(x, c, w, [[6 + d, 9], [16 + d, 9]]); line(x, c, w, [[2.6, 14.6], [4, 21.6, 11 + d, 21.8], [18, 21.6, 19.4, 14.6]]); x.beginPath(); x.arc(11 + d, 3.6, 2, 0, TAU); x.lineWidth = w * 0.6; x.stroke(); } fill(x, '#6c4a3a', [[1, 16.4], [2.4, 11.8], [5.4, 15.4]]); fill(x, '#6c4a3a', [[21, 16.4], [19.6, 11.8], [16.6, 15.4]]); }],
  chip: [10, 8, (x) => { fill(x, '#7c5a38', [[1, 5.6], [6.6, 1.8], [9, 3.4], [3.4, 7]]); line(x, '#b08858', 0.7, [[2.4, 5.4], [7, 2.6]]); }],
  board: [18, 20, (x) => { box(x, '#5c4228', 2.6, 6, 1.7, 13); box(x, '#5c4228', 13.6, 6, 1.7, 13); box(x, '#6e5030', 0.8, 1.6, 16.4, 11); box(x, '#c4a878', 1.8, 2.6, 14.4, 9); for (let k = 0; k < 4; k++) { line(x, '#5a4630', 0.6, [[3.2, 4.4 + k * 1.9], [7.6 + (k % 2), 4.4 + k * 1.9]]); if (k !== 2) line(x, '#5a4630', 0.6, [[10, 4.4 + k * 1.9], [13, 4.4 + k * 1.9]]); } }],
  post: [12, 24, (x) => { box(x, '#5a4630', 4.6, 3, 2.8, 20); box(x, '#8a6c48', 5, 3, 1, 20); oval(x, '#a88a60', 6, 3.2, 1.9, 0.9); line(x, '#f0ece0', 0.7, [[4, 7], [6, 8, 8, 7]]); }],
  cups: [18, 12, (x) => { box(x, '#7a5a38', 1, 6, 16, 2); box(x, '#5a4028', 2.4, 8, 1.4, 4); box(x, '#5a4028', 14.2, 8, 1.4, 4); [3, 6.4, 9.8, 13.2].forEach((a, i) => { box(x, ['#e8e2d0', '#a8c0c8', '#d8a890', '#e8e2d0'][i], a, 3.4, 2.5, 2.8, 0.7); x.globalAlpha = 0.5; line(x, '#ffffff', 0.4, [[a + 1, 2.8], [a + 1.8, 1.6, a + 1, 0.6]]); x.globalAlpha = 1; }); }],
  fish: [18, 13, (x) => { [[5, 4.6], [9, 3.6], [12.6, 4.8]].forEach(([a, b], i) => { oval(x, i % 2 ? '#a8bcc8' : '#8ca4b4', a, b, 3.4, 1.4, -0.5); fill(x, '#7890a0', [[a - 3, b + 1.4], [a - 4.4, b + 0.4], [a - 3.8, b + 3]]); oval(x, '#20242c', a + 2, b - 1.2, 0.3); }); fill(x, '#8a6438', [[1.6, 5.6], [16.4, 5.6], [15, 12.4], [3, 12.4]]); for (let k = 0; k < 3; k++) line(x, '#b88c54', 0.7, [[2.4, 7 + k * 1.9], [15.6, 7 + k * 1.9]]); }],
  tools: [18, 13, (x) => { line(x, '#5a4028', 0.9, [[4, 5], [9, -1, 14, 5]]); box(x, '#7a5430', 1.6, 5, 14.8, 7); box(x, '#a07446', 2.4, 5.8, 13.2, 2); line(x, '#c0c8cc', 1, [[5.4, 5], [5.4, 2]]); line(x, '#c0c8cc', 0.8, [[12, 5], [12.6, 2.4]]); box(x, '#c8a060', 7, 2.6, 3.2, 2.6); }],
  chart: [18, 11, (x) => { fill(x, '#e8dcb8', [[1, 3], [13, 1.6], [14.2, 8.4], [2, 10]]); line(x, '#7a9ab0', 0.5, [[3, 5], [7, 3, 12, 5.4]]); line(x, '#a87850', 0.4, [[3.4, 7.8], [8, 6, 12.6, 7.4]]); fill(x, '#f8f4e8', [[12.6, 1.4], [17, 1.8], [17.2, 8.6], [13.6, 8.8]]); }],
  drum: [18, 16, (x) => { oval(x, 'rgba(20,20,24,0.22)', 9, 14, 7, 1.6); fill(x, '#a04438', [[2, 5.6], [2, 13], [9, 16.2, 16, 13], [16, 5.6]]); for (let k = 0; k < 5; k++) line(x, '#e8d098', 0.6, [[2.4 + k * 3, 7.2], [4 + k * 2.8, 13.6]]); oval(x, '#6e2c24', 9, 5.4, 7.2, 2.6); oval(x, '#f0e6cc', 9, 5, 6.5, 2.2); line(x, '#8a6438', 0.9, [[6, 5.2], [14.6, 2]]); }],
  bellman: [40, 52, (x) => {
    oval(x, 'rgba(10,12,16,0.3)', 20, 49, 16, 3); fill(x, '#3c4a50', [[8, 47], [6, 30, 12, 24], [28, 24], [34, 30, 32, 47], [20, 50, 8, 47]]); fill(x, '#52646a', [[11, 45], [10, 31, 14, 25], [20, 25], [18, 38, 19, 47]]);
    for (let k = 0; k < 6; k++) oval(x, k % 2 ? '#7c8c80' : '#c8c4b0', 11 + (k * 7) % 19, 30 + (k * 5) % 15, 1.1, 0.8); rope(x, [[7, 33], [20, 41, 33, 32]], 1.6); for (const [a, b] of [[5, 38], [35, 38]]) { oval(x, '#46565c', a, b, 3.4, 6); oval(x, '#5e7076', a, b + 5, 2.7); }
    fill(x, '#4c3a2e', [[6, 27], [10, 24, 10.4, 12], [12, 3, 20, 3], [28, 3, 29.6, 12], [30, 24, 34, 27], [20, 32, 6, 27]]); fill(x, '#84593e', [[9, 26], [12.4, 22, 12.6, 12], [14, 5, 18, 4.6], [16.6, 14, 17, 28.6]]); for (const [a, b, r] of [[24, 10, 1.6], [26, 18, 2], [15, 19, 1.4], [22, 24, 1.8]]) oval(x, '#5f7f6e', a, b, r, r * 0.7);
    line(x, '#38281e', 1.1, [[10.6, 13], [20, 16.4, 29.4, 13]]); line(x, '#2a1e18', 1.6, [[6.4, 27.2], [20, 32.4, 33.6, 27.2]]); oval(x, '#38281e', 20, 2.6, 2.2, 1.4);
  }],
  gull: [14, 12, (x) => { bird(x, 6, 7, 1.2, '#f4f4ee', '#a8b4bc', '#e8a030'); line(x, '#d04038', 0.9, [[4.8, 9.8], [5.8, 9.8]]); }],
  small: [12, 10, (x) => { bird(x, 5, 6, 0.95, '#8a7a68', '#665848', '#c89848'); oval(x, '#6c9a50', 3.6, 6, 0.8, 0.5); }],
};
const FIRE = (x, f) => { shine(x, 8, 12, 8, 'rgba(255,180,90,0.45)', 'rgba(255,160,70,0)'); line(x, '#5c4028', 1.6, [[4, 14.4], [12, 13]]); line(x, '#4a3220', 1.6, [[4.6, 13], [11.6, 14.6]]); const s = [0, 0.7, -0.6, 0.3][f % 4]; fill(x, '#e87030', [[5, 13], [4 + s, 9, 8 + s, 5], [12 + s, 9, 11, 13]]); fill(x, '#ffd070', [[6.6, 13], [6.4, 10.6, 8 - s * 0.6, 8.4], [10, 10.6, 9.4, 13]]); };
const NEST = (x) => { fill(x, '#6e5230', [[1, 5], [8, 1.6, 15, 5], [13, 10.6, 8, 10.6], [3, 10.6, 1, 5]]); oval(x, '#4a3820', 8, 4.8, 6, 1.8); oval(x, '#8aa860', 8, 5, 4.8, 1.2); for (let k = 0; k < 9; k++) line(x, k % 2 ? '#a88450' : '#54401f', 0.5, [[1.4 + k * 1.4, 5.4 + (k % 3)], [4 + k * 1.2, 7.6 + (k % 2)]]); };

const put = (k, make) => { let c = memo.get(k); if (!c) { if (memo.size > 260) memo.clear(); memo.set(k, (c = make())); } return c; };
export function prop18(kind, frame = 0, person = () => null) {
  if (kind.startsWith('c18on:')) { const [, what, ...rest] = kind.split(':'), base = person(rest.join(':')), cvs = base?.getContext ? base : base?.canvas?.(); return cvs ? onHead(base, cvs, what) : base; }
  const n = kind.slice(5); if (n === 'fire') { const f = Math.floor(performance.now() / 160) % 4; return put(`fire${f}`, () => cv(16, 16, (x) => FIRE(x, f))); }
  return put(n, () => cv(...(ART[n] || ART.chip)));
}
// 頭の 上に のせる: 人の 絵の 一番 上の 見える 所を さがして、その 上に おく（絵が まだ 出来て いない 時は、人だけ）
const on = new WeakMap();
function onHead(base, cvs, what) {
  const hit = on.get(cvs)?.[what]; if (hit) return hit;
  const r = base.res || cvs.res || 1, W = cvs.width, H = cvs.height, d = cvs.getContext('2d').getImageData(0, 0, W, H).data, see = (x, y) => d[(y * W + x) * 4 + 3] > 120; let top = -1, sx = 0, n = 0;
  for (let y = 0; y < H && top < 0; y++) { let k = 0; for (let x = 0; x < W; x++) if (see(x, y)) k++; if (k >= Math.max(2, r)) top = y; }
  if (top < 0) return base;
  for (let y = top; y < Math.min(H, top + 5 * r); y++) for (let x = 0; x < W; x++) if (see(x, y)) { sx += x; n++; }
  const cx = sx / n, up = Math.ceil(8 * r), c = makeCanvas(W, H + up), x = c.getContext('2d'); Object.assign(c, { res: r, sw: base.sw }); x.drawImage(cvs, 0, up);
  x.translate(cx - 6.4 * r, up + top + (what === 'nest' ? -5 : -8) * r); x.scale(r * 0.8, r * 0.8); if (what === 'nest') NEST(x); else ART.hat[2](x);
  const out = base.ax === undefined ? c : Object.create(base, { canvas: { value: () => c }, ay: { value: base.ay + up / r }, height: { value: base.height + up } });
  on.set(cvs, { ...on.get(cvs), [what]: out }); return out;
}
