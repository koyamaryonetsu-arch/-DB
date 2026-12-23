// 主人公の こまかい かお（res 8 せんよう）
//   目の 形（FACES の 6つ）と 表情（EXPRESSIONS の 6つ）を べつべつの 部品に して、くみあわせて つかう
//   表情は「まゆ・目の あけかた・口・ほお」だけを かえる。目の 形そのものは 顔の ものを そのまま つかう
import { mixC } from './hero-raster.js';

export const EXPRESSIONS = [
  { id: 'normal', name: 'ふつう' },
  { id: 'laugh', name: '笑う' },
  { id: 'surprise', name: 'おどろく' },
  { id: 'pain', name: '痛い' },
  { id: 'sad', name: '悲しい' },
  { id: 'angry', name: '怒る' },
];

// ───────────── 目（がめんの ひだりの 目。ひだりが 目じり。みぎは はんてん） ─────────────
// K: まつげ  k: やわらかい せん  S/s: 白目・その かげ  D: 目の いろ（上の かげ） I: いろ J: あかるい L: いちばん あかるい  P: ひとみ
// hi: ひかり [x, y, はば, たかさ]（はんてん しない。ひかりは いつも ひだりうえ）
const FRONT = {
  std: {
    a: [
      '..KKKKKK..',
      '.KKKKKKKK.',
      'KKKKKKKKKK',
      'KKDDDDDDKK',
      'KSDDPPDDDK',
      '.SDPPPPDDs',
      '.SDPPPPDIs',
      '.SIPPPPIIs',
      '.sIIPPIJIs',
      '.sIIIIJJJ.',
      '..IIJJLJ..',
      '...kkkk...'],
    hi: [[2, 4, 3, 3], [7, 8, 1, 2]],
  },
  round: {
    a: [
      '...kKKKKk...',
      '..KKKKKKKK..',
      '.KKDDDDDDKK.',
      'KKSDDDDDDDKk',
      'KSSDDPPPDDSs',
      '.SDDPPPPPDDs',
      '.SDDPPPPPDIs',
      '.SIDPPPPPIIs',
      '.SIIPPPPPIJs',
      '.sIIIPPPIJJs',
      '..IIIIIJJJ..',
      '..sIIJJLLJ..',
      '...kIJLLk...',
      '....kkkk....'],
    hi: [[3, 3, 4, 4], [8, 9, 2, 2]],
  },
  sharp: {
    a: [
      'KK..........',
      'KKKKK.......',
      '.KKKKKKKK...',
      '..kDDDKKKKKK',
      '..SDDPPDDKKK',
      '..SDPPPPDDs.',
      '...IPPPPIIs.',
      '...sIPPIJs..',
      '....kkkkk...'],
    hi: [[4, 4, 2, 2]],
  },
  smile: {
    a: [
      '....KKKK....',
      '..KKKKKKKK..',
      '.KKKk..kKKK.',
      'KKk......kKK',
      'Kk........kK'],
    hi: [], closed: true,
  },
  calm: {
    a: [
      '......kKKKk.',
      '...KKKKKKKKK',
      '.KKKKKDDDDKK',
      'KKKSDDDPPDDs',
      'KK.SDDPPPPDs',
      'k..SIDPPPPIs',
      '...sIIPPPIJs',
      '....IIIIJJJ.',
      '.....kkkkk..'],
    hi: [[5, 3, 2, 3]],
  },
  brave: {
    a: [
      '..KKKKKKK..',
      '.KKKKKKKKK.',
      'KKKDDDDDKKK',
      'KSDDDDDDDSK',
      'KSDDPPPDDSk',
      '.SDPPPPPDSs',
      '.SDPPPPPISs',
      '.SIPPPPPISs',
      '.sIIPPPIJs.',
      '..IIIIJJJ..',
      '..kJJLLJk..',
      '...kkkkk...'],
    hi: [[2, 3, 3, 4], [7, 7, 2, 2], [6, 3, 1, 1]],
  },
};
// よこがお（ひだりむき。ひだりが まえ）
const SIDE = {
  std: {
    a: [
      '.KKKKK.',
      'KKKKKKK',
      'KKKKKKK',
      'KDDDDKK',
      'DDPPDSK',
      'DPPPDSk',
      'DPPPISk',
      'IPPPIS.',
      'IIPIJs.',
      'JIIJJs.',
      '.JLJJ..',
      '.kkk...'],
    hi: [[1, 4, 2, 3]],
  },
  round: {
    a: [
      '..KKKKK.',
      '.KKKKKKK',
      'KKDDDDKK',
      'KDDDDDSK',
      'DDPPPDSK',
      'DPPPPDSk',
      'DPPPPDSk',
      'IPPPPIS.',
      'IPPPPIS.',
      'IIPPIJs.',
      'JIIIJJs.',
      'JJLLJJ..',
      '.kLLk...',
      '..kk....'],
    hi: [[1, 3, 3, 4], [4, 10, 1, 1]],
  },
  sharp: {
    a: [
      '......KK',
      '...KKKKK',
      'KKKKKKK.',
      'KKDDDkS.',
      'DDPPDSS.',
      'DPPPISs.',
      'IPPPIs..',
      '.IPJJ...',
      '.kkkk...'],
    hi: [[2, 4, 1, 2]],
  },
  smile: {
    a: [
      '..KKKK..',
      '.KKKKKK.',
      'KKk..kKK',
      'Kk....kK'],
    hi: [], closed: true,
  },
  calm: {
    a: [
      '.KKKK...',
      'KKKKKKK.',
      'KDDDDKKK',
      'DDPPDSKK',
      'DPPPDSkK',
      'IPPPIS..',
      'IIPIJs..',
      '.JJJJ...',
      '.kkk....'],
    hi: [[1, 3, 2, 2]],
  },
  brave: {
    a: [
      '.KKKKK.',
      'KKKKKKK',
      'KKDDDKK',
      'DDDDDSK',
      'DDPPDSk',
      'DPPPDSk',
      'DPPPISk',
      'IPPPIS.',
      'IIPIJs.',
      'JIIJJs.',
      '.JLLJ..',
      '.kkk...'],
    hi: [[1, 3, 2, 4], [4, 8, 1, 1]],
  },
};

// 表情の とじた 目・おおきく あいた 目（目の 形が ちがっても 同じ もの）
const X_FRONT = {
  laugh: FRONT.smile,
  // ぎゅっと つぶった 目（＞ ＜）
  pain: { a: ['KKk.......', '.KKKKk....', '...kKKKKk.', '.....kKKKK', '...kKKKKk.', '.KKKKk....', 'KKk.......'], hi: [], closed: true },
};
const X_SIDE = {
  laugh: SIDE.smile,
  pain: { a: ['.....kKK', '..kKKKK.', 'KKKKk...', '..kKKKK.', '.....kKK'], hi: [], closed: true },
};

// skin: はだの 6だんかい  fire: もえる 目（ひかりが 黄色・あかるい 所が オレンジ）
const pals = new Map();
export function finePal(iris, skin, fire) {
  const key = iris + skin[1] + (fire ? 1 : 0);
  let v = pals.get(key);
  if (!v) { v = makePal(iris, skin); if (fire) Object.assign(v, { J: '#ff9a2a', L: '#ffd23a', W: '#fff27a' }); pals.set(key, v); }
  return v;
}
function makePal(iris, skin) {
  return {
    K: '#1c1428', k: mixC(skin[0], '#3a2030', 0.38), S: '#fbf6f6', s: '#cdbfd2',
    D: mixC(iris, '#150e28', 0.55), I: mixC(iris, '#1c1440', 0.06), J: mixC(iris, '#ffffff', 0.3), L: mixC(iris, '#ffffff', 0.6), P: '#130c22', W: '#ffffff',
  };
}

// 上の まぶたを ななめに おろす（怒る ＋ / 悲しい −）。数は 目がしら と 目じり の さがる ドット
function lids(art, inner, outer) {
  const w = art[0].length;
  const g = art.map((r) => [...r]);
  for (let x = 0; x < w; x++) {
    let top = g.findIndex((r) => r[x] !== '.');
    if (top < 0) continue;
    const n = Math.round(outer + (inner - outer) * (x / (w - 1)));
    if (n <= 0) continue;
    for (let j = 0; j < n; j++) if (g[top + j]) g[top + j][x] = '.';
    for (let j = n; j < n + 2; j++) if (g[top + j] && g[top + j][x] !== '.') g[top + j][x] = 'K';
  }
  return g.map((r) => r.join(''));
}
// まばたき（1: はんぶん 2: とじる）
function blink(e, b) {
  const h = e.a.length, w = e.a[0].length;
  if (b >= 2) {
    const y = Math.floor(h * 0.62);
    const row = (s) => s.padEnd(w, '.');
    const line = 'k' + 'K'.repeat(w - 2) + 'k', under = '.'.repeat(2) + 'k'.repeat(w - 4) + '..';
    return { a: e.a.map((_, j) => (j === y ? row(line) : j === y + 1 ? '.' + 'K'.repeat(w - 2) + '.' : j === y + 2 ? under : '.'.repeat(w))), hi: [], closed: true };
  }
  const n = Math.round(h * 0.36);
  return { a: lids(e.a, n, n), hi: e.hi.map(([x, y, a, c]) => [x, Math.max(y, n + 2), a, Math.max(1, c - 1)]), closed: false };
}
// おどろく: ひとみを 小さく して、まわりに 白目
function wide(e, side) {
  if (e.closed) e = side ? SIDE.std : FRONT.std;
  const h = e.a.length, w = e.a[0].length;
  const out = [];
  const W = side ? w : w + 1, Hh = h + 2, cx = side ? W * 0.4 : (W - 1) / 2, cy = (Hh - 1) / 2;
  for (let y = 0; y < Hh; y++) {
    let r = '';
    for (let x = 0; x < W; x++) {
      const d = Math.hypot((x - (side ? (W - 1) / 2 : cx)) / (W / 2), (y - cy) / (Hh / 2));
      const p = Math.hypot((x - cx) / (W * 0.27), (y - cy - 0.4) / (Hh * 0.27));
      r += d > 1.02 ? '.' : d > 0.78 ? (y < cy ? 'K' : 'k') : p < 0.8 ? 'P' : p < 1.12 ? (y < cy ? 'D' : 'I') : 'S';
    }
    out.push(r);
  }
  return { a: out, hi: [[Math.round(cx) - 1, Math.round(cy) - 2, 2, 2]], closed: false };
}

export function eyeFor(face, expr, blinkN, side) {
  const set = side ? SIDE : FRONT, X = side ? X_SIDE : X_FRONT;
  let e = set[face] || set.std;
  if (expr === 'surprise') return wide(e, side);
  if (X[expr]) return X[expr];
  if (expr === 'angry' || expr === 'sad') {
    if (e.closed) e = set.std;
    const q = expr === 'angry' ? [4, 0] : [0, 3];
    // よこがおは まえ（ひだり）が 目がしら
    const a = side ? lids(e.a, q[1], q[0]) : lids(e.a, q[0], q[1]);
    e = { a, hi: e.hi.map(([x, y, w, h], i) => (i ? [x, y, w, h] : [x, y + 1, w, Math.max(1, h - 1)])), closed: false };
  }
  if (blinkN && !e.closed) e = blink(e, blinkN);
  return e;
}

// まゆ: [目がしらの たかさ, 目じりの たかさ, まんなかの もり上がり, ふとさ]（ドット。＋: 下）
const BROW = {
  std: [0, 1, -1, 2], round: [-2, 0, -2, 2], sharp: [3, -2, 0, 2], smile: [-2, 0, -2, 2], calm: [-2, 3, -1, 2], brave: [1, -2, -1, 3],
};
const BROW_X = {
  laugh: [-3, -1, -3, 0], surprise: [-5, -4, -3, 0], pain: [4, -1, 0, 1], sad: [-4, 4, 0, 0], angry: [6, -3, 0, 1],
};
// くち（まえ）。M: せん  m: やわらかい せん  R: 口の なか  T: した  W: は
const MOUTH = {
  std: ['m......m', '.MmmmmM.', '..mMMm..'],
  round: ['.MMMMMM.', 'MRRRRRRM', '.MRTTRM.', '..MMMM..'],
  sharp: ['..MMMMMM', '.mm.....', '...mm...'],
  smile: ['M..........M', '.MMMMMMMMMM.', '..MRRRRRRM..', '...MRTTRM...', '....MMMM....'],
  calm: ['.m....m.', '..MMMM..', '...mm...'],
  brave: ['MMMMMMMMMMMM', 'MWWWWWWWWWWM', '.MRRRRRRRRM.', '.MRRTTTTRRM.', '..MRTTTTRM..', '...MMMMMM...'],
};
// 大きな わらい顔（はが 見える。ニカ）
const GRIN = ['MM..........MM', '.MWWWWWWWWWWM.', '.MWWWWWWWWWWM.', '..MRRRRRRRRM..', '...MMTTTTMM...', '.....MMMM.....'];
const MOUTH_X = {
  laugh: ['MMMMMMMMMMMMMM', 'MWWWWWWWWWWWWM', '.MRRRRRRRRRRM.', '.MRRRRRRRRRRM.', '..MRRTTTTRRM..', '...MTTTTTTM...', '....MMMMMM....'],
  surprise: ['..MMMM..', '.MRRRRM.', 'MRRRRRRM', 'MRRRRRRM', 'MRRTTRRM', '.MTTTTM.', '..MMMM..'],
  pain: ['.MMMMMMMMMM.', 'MWWmWWmWWmWM', 'MmmmmmmmmmmM', 'MWWmWWmWWmWM', '.MMMMMMMMMM.'],
  sad: ['...mmmm...', '..MMMMMM..', '.MM....MM.', 'mM......Mm'],
  angry: ['..MMMMMMMM..', '.MWWWWWWWWM.', 'MRRRRRRRRRRM', 'MRRMMMMMMRRM', '.MM......MM.'],
};
// よこがお（ひだりむき。ひだりの はしが 顔の りんかく）
const MOUTH_S = {
  std: ['MMMm.', '...m.'], round: ['MMMM.', 'RTm..'], sharp: ['MMMMm'], smile: ['....M', 'MMMMm', 'RTTm.'], calm: ['..Mm.', 'MMm..'], brave: ['MMMMMM', 'WWWWM.', 'RRRM..', 'TTM...'],
};
const MOUTH_SX = {
  laugh: ['MMMMMMM', 'WWWWWM.', 'RRRRRM.', 'TTTTM..', '.MMM...'], surprise: ['.MMM.', 'MRRRM', 'RRRRM', 'RTTRM', '.MMM.'], pain: ['MMMMMM', 'WWmWWM', 'mmmmmM', 'WWmWWM', 'MMMMM.'],
  sad: ['.MMm.', 'MM.MM', '....m'], angry: ['.MMMMM', 'WWWWWM', 'RRRRRM', 'MMMMRM', '....MM'],
};

// face: FACES の id  expr: EXPRESSIONS の id  b: まばたき
// layer: 'face'（かみの した） / 'brow'（まゆ。まえがみの すきまから 見える ように、かみの うえに かく）
// fem: まつげ・くちびる・ほお  tired: おもい まぶたと くま  fire: もえる 目  grin: ニカッと わらう  brow: null なら まゆ なし
export function drawFineFace(cv, H, layer, { face = 'std', expr = 'normal', b = 0, iris = '#4a3a7a', skin, brow = '#2a1e34', fem = false, tired = false, fire = false, grin = false }) {
  if (layer === 'brow' && !brow) return;
  const side = !!H.side;
  const pal = finePal(iris, skin, fire);
  const x0 = expr !== 'normal';
  let e = eyeFor(face, expr, b, side);
  if (tired && !e.closed && !b && !x0) e = { a: lids(e.a, 2, 3), hi: e.hi.map(([x, y, w, h], i) => (i ? [x, y, w, h] : [x, y + 2, w, Math.max(1, h - 1)])), closed: false };
  const w = e.a[0].length, h = e.a.length;
  const deep = parseInt(skin[3].slice(1, 3), 16) < 0xc0; // こい はだ: 口の 線も こく（見える ように）
  const line = deep ? (fem ? '#701c34' : '#4a1a22') : fem ? '#a83a4c' : mixC(mixC('#7a2e34', '#a8484e', 0.4), skin[0], 0.2);
  const mp = { M: line, m: mixC(line, skin[3], 0.5), R: '#7a2030', T: '#e87a7e', W: '#ffffff' };
  const br0 = fire && !x0 ? [4, -2, -1, 3] : BROW[face] || BROW.std, bx = BROW_X[expr];
  // 表情の まゆは、顔の まゆに たす（つりまゆの 人が 悲しむと、すこしだけ 下がる）
  let br = bx ? [bx[0] + br0[0] * 0.4, bx[1] + br0[1] * 0.4, bx[2] || br0[2], br0[3] + bx[3]] : br0;
  if (fem && br[3] > 1) br = [br[0] - 0.5, br[1], br[2] - 0.3, br[3] - 0.6]; // すこし ほそい まゆ
  const LW = expr === 'laugh' || (face === 'smile' && !x0);
  const cy = cv.Y(H.y + 1.65) + (LW ? 1 : 0);
  cv.part({ ol: 'none', cast: false });
  // ── ほお ──
  const rosy = expr === 'laugh' ? 0.5 : expr === 'angry' ? 0.42 : face === 'round' || face === 'smile' ? 0.42 : fem ? 0.4 : 0.26;
  const kuma = mixC(skin[1], '#5a3a72', 0.4);
  const eye = (ox, flip) => {
    const top = cy - (h >> 1);
    if (tired) for (let i = 1; i < w - 1; i++) { cv.px(ox + i, top + h, kuma); if (i > 2 && i < w - 3) cv.px(ox + i, top + h + 1, mixC(kuma, skin[3], 0.5)); }
    cv.stamp(ox, top, e.a, pal, flip);
    if (fem && b < 2 && expr !== 'sad') {
      // まつげ: 目じりの うえに はねる 3ドット（まえは 目じりが そと、よこは うしろ）
      const outL = side ? false : true, row = e.a.findIndex((r) => r[outL ? 0 : w - 1] === 'K' || r[outL ? 1 : w - 2] === 'K');
      if (row >= 0) {
        const at = (d, y) => { const q = outL ? -d : w - 1 + d; cv.px(ox + (flip ? w - 1 - q : q), top + y, pal.K); };
        at(0, row); at(1, row); at(1, row - 1); at(2, row - 1); at(2, row - 2);
      }
    }
    for (const [x1, y, a, c] of e.hi) {
      // よこがおの はんてん: ひとみも はんたいがわに うつる
      const x = side && flip ? w - x1 - a - 1 : x1;
      // ひかりは いつも ひだりうえ（はんてんした 目でも おなじ がわ）
      for (let j = 0; j < c; j++) for (let i = 0; i < a; i++) {
        if (a > 2 && c > 2 && ((i === a - 1 && j === c - 1))) continue;
        cv.px(ox + x + i, cy - (h >> 1) + y + j, pal.W);
      }
    }
  };
  const browAt = (cx, s, half) => {
    // s: 目じりの むき（がめんの ＋/−）
    const y0 = cv.Y(H.y - 0.62) - (face === 'round' ? 1 : 0);
    for (let i = -half; i <= half; i++) {
      const q = (i * s + half) / (2 * half); // 0: 目がしら 1: 目じり
      const y = br[0] + (br[1] - br[0]) * q + br[2] * (1 - Math.pow(2 * q - 1, 2));
      const t = Math.max(1, Math.round(br[3] * (q > 0.75 ? 0.5 : 1)));
      for (let k = 0; k < t; k++) cv.px(cx + i, Math.round(y0 + y) + k, k === t - 1 && t > 1 ? mixC(brow, skin[2], 0.25) : brow);
    }
  };
  if (layer === 'brow') {
    if (!side) for (const s of [-1, 1]) browAt(cv.X(H.x + s * 2.98), s, 5);
    else browAt(cv.X(H.X(H.rx - 1.75)), -H.facing, 4);
    return;
  }
  if (!side) {
    for (const s of [-1, 1]) {
      cv.glaze?.(H.x + s * 4.75, H.y + 3.7, 1.55, 0.95, '#ff6a6e', rosy);
      const cx = cv.X(H.x + s * 2.98);
      eye(s < 0 ? cx - Math.ceil(w / 2) : cx - Math.floor(w / 2), s > 0);
    }
    // 痛い: なみだ ／ 悲しい: 目の ふちの なみだ
    if (expr === 'sad') { for (const s of [-1, 1]) tear(cv, cv.X(H.x + s * 3.4), cy + (h >> 1) - 1); }
    if (expr === 'pain') tear(cv, cv.X(H.x + 5.0), cy + 1);
    // はな
    const nx = cv.X(H.x), ny = cv.Y(H.y + 3.35);
    cv.px(nx, ny, skin[2]); cv.px(nx + 1, ny, skin[1]); cv.px(nx, ny + 1, skin[1]); cv.px(nx - 1, ny + 1, skin[2]); cv.px(nx - 1, ny - 1, skin[5]);
    const m = grin && !x0 ? GRIN : (x0 && MOUTH_X[expr]) || MOUTH[face] || MOUTH.std;
    cv.stamp(nx - (m[0].length >> 1), cv.Y(H.y + 4.75) - (m.length > 4 ? 1 : 0), m, mp);
    return;
  }
  const F = H.facing;
  cv.glaze?.(H.X(H.rx - 3.5), H.y + 3.8, 1.35, 0.95, '#ff6a6e', rosy);
  const ex = cv.X(H.X(H.rx - 1.75));
  eye(F < 0 ? ex - (w >> 1) : ex - Math.ceil(w / 2) + 1, F > 0);
  if (expr === 'sad') tear(cv, cv.X(H.X(H.rx - 2.2)), cy + (h >> 1) - 1);
  if (expr === 'pain') tear(cv, cv.X(H.X(H.rx - 3.6)), cy + 1);
  const m = grin && !x0 ? MOUTH_SX.laugh : (x0 && MOUTH_SX[expr]) || MOUTH_S[face] || MOUTH_S.std;
  const mx = cv.X(H.X(H.rx - 0.28));
  cv.stamp(F < 0 ? mx : mx - m[0].length + 1, cv.Y(H.y + 4.7) - (m.length > 3 ? 1 : 0), m, mp, F > 0);
}
// めがね（部長・社長など）。まるみの ある ほそい わくと、レンズの ひかり
export function fineGlasses(cv, H, c = '#2a2438') {
  const side = !!H.side, cy = cv.Y(H.y + 1.65), lit = mixC(c, '#b8b4d8', 0.5);
  cv.part({ ol: 'none', cast: false });
  const lens = (x, w, h) => {
    for (let i = -w + 2; i <= w - 2; i++) { cv.px(x + i, cy - h, c); cv.px(x + i, cy - h + 1, i < 0 ? lit : c); cv.px(x + i, cy + h, c); }
    for (let j = -h + 2; j <= h - 2; j++) { cv.px(x - w, cy + j, c); cv.px(x + w, cy + j, c); }
    for (const [i, j] of [[-w + 1, -h + 1], [w - 1, -h + 1], [-w + 1, h - 1], [w - 1, h - 1]]) cv.px(x + i, cy + j, c);
    for (let i = 0; i < 4; i++) cv.px(x - w + 2 + i, cy - h + 5 - i, '#eaf6ff');
  };
  if (side) {
    const F = H.facing, x = cv.X(H.X(H.rx - 1.75));
    lens(x, 6, 7);
    for (const d of [2, 3]) cv.line(x - F * 6, cy - d, cv.X(H.X(-0.6)), cy - 3, c);
    return;
  }
  for (const s of [-1, 1]) { const x = cv.X(H.x + s * 2.98); lens(x, 9, 7); cv.line(x + s * 9, cy - 2, cv.X(H.x + s * 7.0), cy - 3, c); }
  for (const d of [2, 3]) cv.line(cv.X(H.x) - 5, cy - d, cv.X(H.x) + 5, cy - d, c);
}
function tear(cv, x, y) {
  cv.stamp(x - 1, y, ['.T.', 'TWT', 'TTC', '.C.'], { T: '#9adcff', W: '#ffffff', C: '#5aa8e0' });
}
