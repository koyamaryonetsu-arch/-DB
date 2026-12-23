// 第142回 M: 地図の しるし（色は 4つだけ。白黒に しても 形で わかる）
//   main     … メインの 目的地。赤の ひし形（一番 大きく、ゆっくり 光る）
//   sub      … 受けて いる サブクエスト。青の 丸 / subReady … 報告できる。同じ 青の 丸に 白い「✓」
//   ask      … これから 受けられる サブクエスト。黄色の 丸に「！」（いくつか ある 時は「！2」）
//   fam      … いっしょに 冒険して いる 家族。緑の 人の 形 / other … いっしょで ない 家族。小さい 灰色の 人の 形
//   me       … 自分。白い 矢印（向いて いる 方）
// 小さい 地図・大きい 地図・ふちの 矢印・人の 頭の 上が 同じ 絵を 使う。クエストの 画面や せつめいの .qdot（css/style.css）も 同じ 色と 形
export const MARK_COLORS = { main: '#ff3428', sub: '#2f7dff', subReady: '#2f7dff', ask: '#ffd21a', fam: '#2fd05c', other: '#a9b0bf', me: '#ffffff' };
// 大きい 地図の 名前の 字（地図の 上でも 読める あかるい 色）
export const MARK_TEXT = { main: '#ffc2bc', sub: '#bcd8ff', subReady: '#bcd8ff', ask: '#ffec8a', fam: '#aef5c0' };
const DARK = '#10101c', RIM = '#ffffff';
// 形ごとの 大きさ（もとの 大きさ r に かける）
export const MARK_SIZE = { main: 1.3, sub: 0.95, subReady: 1.05, ask: 1.05, fam: 1.1, other: 0.72, me: 1.2 };
const ANGLE = { right: 0, down: Math.PI / 2, left: Math.PI, up: -Math.PI / 2 };

function path(x, kind, r) {
  x.beginPath();
  if (kind === 'main') { x.moveTo(0, -r); x.lineTo(r, 0); x.lineTo(0, r); x.lineTo(-r, 0); x.closePath(); return; }
  if (kind === 'fam' || kind === 'other') {
    // 頭と 肩（人の 形）
    x.moveTo(-0.86 * r, r);
    x.bezierCurveTo(-0.86 * r, 0.05 * r, -0.4 * r, 0, -0.2 * r, -0.08 * r);
    x.arc(0, -0.5 * r, 0.48 * r, Math.PI * 0.72, Math.PI * 2.28);
    x.bezierCurveTo(0.4 * r, 0, 0.86 * r, 0.05 * r, 0.86 * r, r);
    x.closePath();
    return;
  }
  if (kind === 'me') { x.moveTo(r, 0); x.lineTo(-0.75 * r, -0.78 * r); x.lineTo(-0.35 * r, 0); x.lineTo(-0.75 * r, 0.78 * r); x.closePath(); return; }
  x.arc(0, 0, r, 0, Math.PI * 2);
}

// しるしを 1つ かく（r … もとの 大きさ。o.n … 数・o.pulse … 0〜1 光の 強さ・o.dir … 自分の 向き・o.thin … ふちを 細く）
export function drawMark(x, kind, px, py, r0, o = {}) {
  const r = r0 * (MARK_SIZE[kind] || 1), col = MARK_COLORS[kind] || '#fff';
  const line = Math.max(0.7, r0 * 0.2);
  x.save();
  x.translate(px, py);
  x.lineJoin = 'round';
  if (kind === 'main' || o.pin) {
    // ゆっくり 光る 輪
    const p = o.pulse ?? 0.5;
    x.globalAlpha = 0.2 + 0.35 * p;
    x.fillStyle = col;
    x.beginPath(); x.arc(0, 0, r * (1.3 + 0.45 * p), 0, Math.PI * 2); x.fill();
    x.globalAlpha = 1;
  }
  if (kind === 'me') x.rotate(ANGLE[o.dir] ?? Math.PI / 2);
  // 「！2」は 横に 長い 丸
  const n = kind === 'ask' && o.n > 1 ? Math.min(9, o.n) : 0;
  const shape = () => {
    if (!n) { path(x, kind, r); return; }
    const w = r * 0.62;
    x.beginPath(); x.arc(-w, 0, r, Math.PI / 2, Math.PI * 1.5); x.arc(w, 0, r, -Math.PI / 2, Math.PI / 2); x.closePath();
  };
  // 外から: こい ふち → 白い ふち → 色（どんな 地面の 上でも 見える）
  const rim = kind !== 'me' && kind !== 'ask' && kind !== 'other';
  shape(); x.strokeStyle = DARK; x.lineWidth = line * (rim ? 4 : 2.4); x.stroke();
  if (rim) { x.strokeStyle = RIM; x.lineWidth = line * 2; x.stroke(); }
  x.fillStyle = col; x.fill();
  if (kind === 'subReady') {
    x.strokeStyle = '#fff'; x.lineWidth = r * 0.34; x.lineCap = 'round';
    x.beginPath(); x.moveTo(-0.5 * r, 0.02 * r); x.lineTo(-0.12 * r, 0.42 * r); x.lineTo(0.52 * r, -0.4 * r); x.stroke();
  }
  if (kind === 'ask') {
    const cx = n ? -r * 0.55 : 0;
    x.fillStyle = DARK;
    x.beginPath(); x.moveTo(cx - 0.21 * r, -0.72 * r); x.lineTo(cx + 0.21 * r, -0.72 * r); x.lineTo(cx + 0.12 * r, 0.2 * r); x.lineTo(cx - 0.12 * r, 0.2 * r); x.closePath(); x.fill();
    x.beginPath(); x.arc(cx, 0.53 * r, 0.2 * r, 0, Math.PI * 2); x.fill();
    if (n) {
      x.font = `bold ${r * 1.65}px sans-serif`;
      x.textAlign = 'center'; x.textBaseline = 'middle';
      x.fillText(String(n), r * 0.5, r * 0.1);
    }
  }
  x.restore();
}

// ふちの 矢印: しるしを 小さく かいて、外がわに その 色の とがり（ang … 向き）
export function drawEdgeMark(x, kind, px, py, r, ang, o = {}) {
  x.save();
  x.translate(px, py);
  x.rotate(ang);
  x.lineJoin = 'round';
  x.beginPath(); x.moveTo(r * 2.35, 0); x.lineTo(r * 1.1, -r * 0.95); x.lineTo(r * 1.1, r * 0.95); x.closePath();
  x.strokeStyle = DARK; x.lineWidth = Math.max(1, r * 0.4); x.stroke();
  x.fillStyle = MARK_COLORS[kind]; x.fill();
  x.restore();
  drawMark(x, kind, px, py, r, o);
}

// 近い「！」は 1つに（2つ いじょう 重なる 時は「！2」）。d … この 近さまで
export function joinAsks(list, d) {
  const out = [];
  for (const m of list) {
    const to = m.kind === 'ask' && out.find((o) => o.kind === 'ask' && Math.hypot(o.px - m.px, o.py - m.py) < d);
    if (!to) { out.push({ ...m }); continue; }
    if (m.pin && !to.pin) { to.label = m.label; to.pin = true; }
    to.n = (to.n || 1) + (m.n || 1);
  }
  return out;
}
// 重なったら 少し ずらす（先の 物は 動かさない。r … しるしの 大きさ・w,h … 絵の 大きさ・me … 自分の 矢印。青と 黄色は その 下に かくれない ように よける）
const RING = [[1, 0], [-1, 0], [0, -1], [0, 1], [1, -1], [-1, -1], [1, 1], [-1, 1]];
export function spreadMarks(list, r, w, h, me = null) {
  const done = [];
  const gap = r * 2.1;
  const free = (x, y, m) => !(me && m.kind !== 'main' && Math.hypot(me.px - x, me.py - y) < gap * 0.85) && x >= r && y >= r && x <= w - r && y <= h - r && done.every((o) => Math.hypot(o.px - x, o.py - y) >= gap * 0.92);
  for (const m of list) {
    let { px, py } = m;
    if (!free(px, py, m)) {
      // 自分の そばの 物は、自分から はなれる ほうへ（向きが かわらない ように）
      const away = ([a, b]) => (me ? -((m.px - me.px) * a + (m.py - me.py) * b) / Math.hypot(a, b) : 0);
      const ring = me && Math.hypot(m.px - me.px, m.py - me.py) < gap * 2 ? [...RING].sort((a, b) => away(a) - away(b)) : RING;
      const at = [1, 1.6, 2.3].flatMap((k) => ring.map(([a, b]) => [m.px + a * gap * k, m.py + b * gap * k])).find(([a, b]) => free(a, b, m));
      if (at) [px, py] = at;
    }
    done.push({ ...m, px, py });
  }
  return done;
}

// 人の 頭の 上の しるし（フィールド。2D と 2.5D）: 見た目 11×11 ドット・こまかさ 6ばい
const HEAD = 11, HEAD_RES = 6;
const heads = new Map();
export function headMark(kind) {
  if (typeof document === 'undefined') return null;
  if (!heads.has(kind)) {
    const c = document.createElement('canvas');
    c.width = c.height = HEAD * HEAD_RES;
    c.res = HEAD_RES;
    const x = c.getContext('2d');
    x.scale(HEAD_RES, HEAD_RES);
    drawMark(x, kind, HEAD / 2, HEAD / 2, 3.5, { pulse: 0 });
    heads.set(kind, c);
  }
  return heads.get(kind);
}
