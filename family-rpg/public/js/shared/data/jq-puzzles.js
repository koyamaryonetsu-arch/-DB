// 職業クエスト 2.0 の 見せ場の しかけ（第135回 F3 で 作り直した 分）。マップ（maps/job-quests*.js）と だいほん（data/job-quests-play.js）の どちらも ここを 読む
//   ・どれも 今 ある しくみ だけ（調べる → フラグ → NPC が 出る・きえる）。ほかの ファイルは import しない
//   ・答えは 作る 人むけ（test/job-quests-play.test.js が「とける こと」を たしかめる）

// ═════════════ 地方公務員: 足跡（3つの 分かれ道。左・真ん中・右）═════════════
//   zl ぎざぎざ・左だけ 深い（どろぼう）/ zr 右だけ 深い / zz 深く ない / zd 両方 深い / fl 平らな くつ / ba はだし / ca ネコ
export const POL_PRINTS = [['ca', 'zl', 'zz'], ['zr', 'ba', 'zl'], ['zl', 'zd', 'fl']];

// ═════════════ 魔法使い: 光の 鏡（書庫の 地下の 右の 部屋）═════════════
// 星の ランプの 光を、鏡で まげて 封印の 台まで とどける。鏡を 調べると 向きが かわる
//   かんたんに 上へ まげる 道は 黒い 水晶に 当たる。下から 右へ 大回りするのが 正しい 道
export const MAG_COLS = [18, 21, 24];
export const MAG_ROWS = [3, 5, 8];
// 鏡の ある 所（3×3 の 交わりの 番号 = 行×3＋列）・はじめの 向き
export const MAG_MIRRORS = { 1: '/', 2: '/', 4: '/', 6: '\\', 7: '/', 8: '\\' };
export const MAG_LAMP = { x: 16, y: 5, row: 1 };
export const MAG_SEAL = { x: 21, y: 1 };
export const MAG_ORB = { x: 16, y: 3 };
// 部屋の 中（光が 止まる かべの 手前まで）
const HALL = { x0: 16, x1: 26, y0: 1, y1: 9 };
export const magFlag = (i) => `jq_mag_m${i}`; // ある … はじめと 反対の 向き
const MIRROR_TURN = { '/': { R: 'U', U: 'R', L: 'D', D: 'L' }, '\\': { R: 'D', D: 'R', L: 'U', U: 'L' } };
const STEP = { R: [1, 0], L: [-1, 0], U: [0, -1], D: [0, 1] };
export const magDir = (i, turned) => (turned ? (MAG_MIRRORS[i] === '/' ? '\\' : '/') : MAG_MIRRORS[i]);
const mirrorAt = (x, y) => { const c = MAG_COLS.indexOf(x), r = MAG_ROWS.indexOf(y); const i = r * 3 + c; return c >= 0 && r >= 0 && MAG_MIRRORS[i] ? i : -1; };
// 光を たどる。turned(i) … 鏡 i が はじめと 反対か。もどり値 { cells: [[x, y, 'h'|'v']], hit: 'seal'|'orb'|'wall' }
export function magBeam(turned) {
  let x = MAG_LAMP.x, y = MAG_LAMP.y, d = 'R';
  const cells = [];
  for (let k = 0; k < 90; k++) {
    x += STEP[d][0]; y += STEP[d][1];
    if (x === MAG_SEAL.x && y <= MAG_SEAL.y + 1) { cells.push([x, y, 'v']); return { cells, hit: 'seal' }; }
    if (x === MAG_ORB.x && y === MAG_ORB.y) return { cells, hit: 'orb' };
    if (x < HALL.x0 || x > HALL.x1 || y < HALL.y0 || y > HALL.y1) return { cells, hit: 'wall' };
    const i = mirrorAt(x, y);
    if (i >= 0) d = MIRROR_TURN[magDir(i, turned(i))][d];
    else cells.push([x, y, d === 'R' || d === 'L' ? 'h' : 'v']);
  }
  return { cells, hit: 'wall' };
}
// 光の すじの マスごとの「出る 条件」（鏡の 向きで わかれる 木を たどる）。[{ x, y, k: 'h'|'v', all: [フラグ], not: [フラグ] }]・orb … 黒い 水晶に 当たって いる 条件
export function magBeamParts() {
  const parts = [], orb = [];
  const walk = (x, y, d, known, guard) => {
    for (let k = guard; k < 90; k++) {
      x += STEP[d][0]; y += STEP[d][1];
      const all = Object.keys(known).filter((i) => known[i]).map(magFlag), not = Object.keys(known).filter((i) => !known[i]).map(magFlag);
      if (x === MAG_SEAL.x && y <= MAG_SEAL.y + 1) { parts.push({ x, y, k: 'v', all, not }); return; }
      if (x === MAG_ORB.x && y === MAG_ORB.y) { orb.push({ all, not }); return; }
      if (x < HALL.x0 || x > HALL.x1 || y < HALL.y0 || y > HALL.y1) return;
      const i = mirrorAt(x, y);
      if (i < 0) { parts.push({ x, y, k: d === 'R' || d === 'L' ? 'h' : 'v', all, not }); continue; }
      if (known[i] !== undefined) { d = MIRROR_TURN[magDir(i, known[i])][d]; continue; }
      for (const t of [false, true]) walk(x, y, MIRROR_TURN[magDir(i, t)][d], { ...known, [i]: t }, k + 1);
      return;
    }
  };
  walk(MAG_LAMP.x, MAG_LAMP.y, 'R', {}, 0);
  return { parts, orb };
}
// ろうそく（どれか 1つに 火こぞうが 化けて いる）
export const MAG_CANDLES = [[2, 3], [5, 3], [13, 3], [5, 7], [10, 7], [13, 9]];
export const MAG_CANDLE_X = [10, 3];

// ═════════════ 武闘家: 大岩を 正けんで とばす（第二坑道の 真ん中の 部屋）═════════════
// 打った 方へ、何かに 当たるまで すべって いく。川の 切れ目（x 16・y 8）に 落とすと、わたれる 足場に なる
export const MON_BOX = { x: 7, y: 3, w: 8, h: 8, goalRow: 8, river: 16 };
export const MON_WALLS = [[2, 0], [5, 0], [4, 3], [7, 7]];
export const MON_STONES = [[5, 1], [4, 2], [5, 4]]; // はじめの いち（部屋の 中の ざひょう）
export const monFlag = (x, y) => `jq_mon_k${x}${y}`; // はじめの 所 … 岩が いなく なった／ほかの 所 … 岩が ある
const isStart = (x, y) => MON_STONES.some(([a, b]) => a === x && b === y);
const isWall = (x, y) => x < 0 || y < 0 || x >= MON_BOX.w || y >= MON_BOX.h || MON_WALLS.some(([a, b]) => a === x && b === y);
// 今の 岩の いち（f … フラグが あるか）
export function monStones(f) {
  const out = [];
  for (let y = 0; y < MON_BOX.h; y++) for (let x = 0; x < MON_BOX.w; x++) if (!isWall(x, y) && (isStart(x, y) ? !f(monFlag(x, y)) : f(monFlag(x, y)))) out.push([x, y]);
  return out;
}
// (x, y) の 岩を (dx, dy) へ 打つ → { x, y, fall }（fall … 川へ 落ちた）
export function monSlide(stones, x, y, dx, dy) {
  const goal = MON_BOX.goalRow - MON_BOX.y;
  let a = x, b = y;
  for (;;) {
    if (dx === 1 && b === goal && a === MON_BOX.w - 1) return { x: a, y: b, fall: true };
    const na = a + dx, nb = b + dy;
    if (isWall(na, nb) || stones.some(([p, q]) => p === na && q === nb)) return { x: a, y: b, fall: false };
    a = na; b = nb;
  }
}
// 岩が 止まる ことの ある 所 ぜんぶ（NPC を 置く）と、いちばん 短い とき方
export function monSearch() {
  const W = MON_BOX.w, H = MON_BOX.h, goal = MON_BOX.goalRow - MON_BOX.y;
  const flood = (st, sx, sy) => {
    const seen = new Set([sy * W + sx]), q = [[sx, sy]];
    for (const [x, y] of q) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const a = x + dx, b = y + dy, k = b * W + a;
      if (isWall(a, b) || seen.has(k) || st.some(([p, r]) => p === a && r === b)) continue;
      seen.add(k); q.push([a, b]);
    }
    return seen;
  };
  const id = (st, reg) => `${st.map(([x, y]) => y * W + x).sort((a, b) => a - b).join()}|${Math.min(...reg)}`;
  const r0 = flood(MON_STONES, 0, goal);
  const seen = new Set([id(MON_STONES, r0)]);
  const q = [{ st: MON_STONES, r: r0, path: [] }];
  const cells = new Map(MON_STONES.map(([x, y]) => [`${x},${y}`, [x, y]]));
  let best = null;
  for (const n of q) {
    for (const [x, y] of n.st) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const sx = x - dx, sy = y - dy;
      if (isWall(sx, sy) || !n.r.has(sy * W + sx)) continue;
      const to = monSlide(n.st, x, y, dx, dy);
      const path = [...n.path, [x, y, dx, dy]];
      if (to.fall) { best ||= path; continue; }
      if (to.x === x && to.y === y) continue;
      cells.set(`${to.x},${to.y}`, [to.x, to.y]);
      const st = n.st.map((s) => (s[0] === x && s[1] === y ? [to.x, to.y] : s));
      const r = flood(st, sx, sy);
      const k = id(st, r);
      if (seen.has(k)) continue;
      seen.add(k); q.push({ st, r, path });
    }
  }
  return { best, cells: [...cells.values()], states: seen.size };
}
export const MON_CELLS = monSearch().cells;
// もぐらの 穴（時計まわり。もぐらは「1つ とばし」で 顔を 出す）
export const MON_HOLES = [[94, 47], [97, 48], [95, 50], [92, 50], [91, 48]];
export const monHoleFlag = (i) => `jq_mon_h${i}`; // つぎに 顔を 出す 穴

// ═════════════ 旅芸人: からまった 糸・お客さんに まぎれた 人形 ═════════════
// 3本の 糸（人形の 手に つながって いる のは 1本目）。道の かど。おわりは 砂の 山
export const PER_AT = { x: 24, y: 50 };
export const PER_THREADS = [
  [[4, 0], [4, 2], [9, 2], [9, 5], [2, 5], [2, 6]],
  [[1, 0], [1, 3], [7, 3], [7, 6]],
  [[10, 0], [10, 4], [5, 4], [5, 6], [9, 6]],
];
export const PER_MOUNDS = [[2, 7], [7, 7], [9, 7]];
export const PER_MOUND_OK = 0;
// 糸の マス（つながる 方 → 絵）。同じ マスを 2本が 通る 所は「交わり」（たてが 上）
export function perThreadCells() {
  const at = new Map();
  for (const t of PER_THREADS) {
    const cells = [];
    for (let i = 0; i + 1 < t.length; i++) {
      const [ax, ay] = t[i], [bx, by] = t[i + 1];
      const n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
      for (let k = i ? 1 : 0; k <= n; k++) cells.push([ax + Math.sign(bx - ax) * k, ay + Math.sign(by - ay) * k]);
    }
    cells.forEach(([x, y], i) => {
      const dirs = [];
      for (const o of [cells[i - 1], cells[i + 1]]) if (o) dirs.push(o[0] < x ? 'l' : o[0] > x ? 'r' : o[1] < y ? 'u' : 'd');
      const key = `${x},${y}`;
      const art = ['l', 'r', 'u', 'd'].filter((d) => dirs.includes(d)).join('');
      at.set(key, at.has(key) ? { x, y, art: 'x' } : { x, y, art });
    });
  }
  return [...at.values()];
}
// お客さん 7人（舞台の 前。puppet … 0〜2 なら 人形。その 番号の 芸で まちがえた 動きを する）
//   芸: 0 お手玉（球を 目で 追う）・1 笛（体を ゆらす）・2 びっくり箱（びっくりして 後ろへ さがる）
export const PER_GUESTS = [
  { id: 'a', name: '赤い服の女の子', sprite: 'girl', at: [-2, 3] },
  { id: 'b', name: '青い服の男の子', sprite: 'boy', at: [0, 3], puppet: 2 },
  { id: 'c', name: '村のおくさん', sprite: 'woman', at: [2, 3], puppet: 0 },
  { id: 'd', name: 'ねむそうなおじいさん', sprite: 'oldman', at: [-3, 4], sleepy: true },
  { id: 'e', name: 'ラクダ使いの商人', sprite: 'merchant', at: [-1, 4] },
  { id: 'f', name: '村の見張り', sprite: 'guard', at: [1, 4], puppet: 1 },
  { id: 'g', name: '旅の詩人', sprite: 'bard', at: [3, 4] },
];
export const perFlag = (id) => `jq_per_p_${id}`; // 見やぶった 人形

// ═════════════ 会社員: 急ぎの 荷物を とどける（段どり）═════════════
// 荷物 4つ と 受け取る 人 4人。一度に 2つまで 持てる。氷は さいしょに とどけないと とける
export const BIZ_PARCELS = [
  { k: 'ice', name: 'ひんやりする青い箱', look: '青い箱だ。さわると、ひんやり冷たい。\n箱の角から、水がぽたり…と落ちた。', to: 'fish' },
  { k: 'drum', name: '音のする茶色い箱', look: '茶色い箱だ。持ち上げると、中で「ドン…」と、低い音がした。', to: 'kid' },
  { k: 'fire', name: '火気厳禁の赤い箱', look: '赤い箱だ。「火に近づけるな」のしるしがついている。\n鼻を近づけると、火薬のにおいがする。', to: 'night' },
  { k: 'soft', name: '軽い緑の箱', look: '緑の箱だ。大きいのに、とても軽い。\n中で、何かがふわふわ動いている。', to: 'gran' },
];
export const bizCarry = (k) => `jq_biz_h_${k}`; // 持って いる
export const bizGiven = (k) => `jq_biz_g_${k}`; // とどけた
export const BIZ_PEOPLE = [
  { id: 'fish', name: '東のさん橋の漁師', sprite: 'fisher', at: [44, 36] },
  { id: 'kid', name: 'まつりの練習をする子ども', sprite: 'boy', at: [27, 29] },
  { id: 'night', name: '東の通りの職人', sprite: 'carpenter', at: [48, 23] },
  { id: 'gran', name: '北の通りのおばあさん', sprite: 'elder', at: [33, 22] },
];
export const BIZ_MELT = 'jq_biz_melt';
export const BIZ_HANDS = 2;
// いたずらゴブリンの 箱（3つ。どれに 入ったかを 目で 追う）
export const BIZ_CRATES = [[24, 31], [26, 31], [28, 31]];
export const bizCrate = (i) => `jq_biz_box${i}`; // ゴブリンが 入って いる 箱

// ═════════════ 気象予報士: 雨雲の 行き先を 読む ═════════════
// 大凧を 上げる 所 4つ（旗と 風ぐるま）。wind 0 なし・1 弱い・2 強い
export const KISHOU_SPOTS = [
  { k: 'w', name: '西の家の前', at: [7, 16], wind: 0 },
  { k: 'c', name: '真ん中の広場', at: [19, 17], wind: 2 },
  { k: 'e', name: '東の家の前', at: [31, 18], wind: 2 },
  { k: 's', name: '南の門の前', at: [19, 27], wind: 1 },
];
// 雨雲の いる 所（朝・昼・夕方。同じ 向きに 同じ だけ 動く）
export const KISHOU_CLOUD = [[7, 15], [19, 16], [31, 17]];
export const KISHOU_TIMES = ['朝', '昼', '夕方'];
export const KISHOU_ANSWER = 'c';
// その 所に 台を 置いたら どうなるか（null … うまく いく・'rain' … 雨に ふられる・'calm' … 風が ない・'weak' … 風が 弱い）
export function kishouTry(k) {
  const s = KISHOU_SPOTS.find((q) => q.k === k);
  const [cx, cy] = KISHOU_CLOUD[2];
  if (Math.hypot(s.at[0] - cx, s.at[1] - cy) <= 5) return 'rain';
  return s.wind === 2 ? null : s.wind === 1 ? 'weak' : 'calm';
}
// かざみガラスが 止まる 所（風下へ とんで いく）
export const KISHOU_PERCH = [[22, 20], [31, 20], [31, 26], [24, 26]];
export const kishouPerch = (i) => `jq_kishou_k${i}`; // i 番めの 所まで 追った
