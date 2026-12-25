// 家族ダンジョンの 2つ目「横から見る 冒険」（移動・ジャンプ・攻撃だけ）の 表。ほかの ファイルは 読まない
//   動きと 当たりの 計算は shared/famact-phys.js・サーバーは world/famact.js・画面は client/famact.js（絵 render/famact-art.js・render/famact-bg.js）
//   長さは マス（1マス = 人の はばくらい）、y は 下向き。強さは レベル・装備で 変わらない（人数と ★ だけ）
export const SIDE_MAPS = ['famdun_side', 'famdun_side2']; // 遊んで いる 間、人が 立って いる 事に なって いる 小さな 地図（run.slot）
export const SIDE_NAME = 'かけぬけろ！竜のとりで', SIDE_BOSS_NAME = 'とりでの主 ガオドン';
export const HEARTS = 3;
export const DOWN_MS = 5000; // 光の玉から 自分で もどる まで
export const SEND_MS = 72; // 自分の ようすを 送る 間（1秒 14回まで）
export const SNAP_MS = 100; // サーバーが 全員へ 送る 間

// ───── 武器の 形（見た目だけ 今の 武器。強さは だいたい 同じ）─────
//   reach・up・low … 前・上・下へ とどく 長さ ／ cd … 次に ふれる まで ／ on … 当たる 時間 ／ fly … とび道具
export const ARMS = {
  sword: { dmg: 6, cd: 330, on: 150, reach: 1.9, up: 1.9, low: 0.2 }, // 前を なぎはらう
  spear: { dmg: 6, cd: 390, on: 170, reach: 2.9, up: 1.15, low: -0.3 }, // 長い
  claw: { dmg: 4, cd: 215, on: 110, reach: 1.45, up: 1.5, low: 0.1 }, // 速い
  shot: { dmg: 5, cd: 400, on: 0, fly: { v: 12.5, life: 560, r: 0.42 } }, // とび道具
};
const ARM_OF = { sword: 'sword', axe: 'sword', bat: 'sword', spear: 'spear', whip: 'spear', claw: 'claw', dagger: 'claw', staff: 'shot', boomerang: 'shot', fan: 'shot' };
export const armOf = (cat) => ARM_OF[cat] || 'claw';

// ───── 敵 ─────
//   move … 動き（famact-phys.js の foePos）／ w・h … 当たる 大きさ ／ tall … 絵の 高さ（マス）
export const FOES = {
  donguri: { name: 'ドングリン', art: 'donguri', move: 'walk', hp: 10, v: 1.5, w: 0.9, h: 1.25, tall: 1.75 },
  koumorin: { name: 'コウモリン', art: 'koumorin', move: 'fly', hp: 6, v: 1.9, w: 0.9, h: 0.9, tall: 1.55, amp: 0.55 },
};
const PEOPLE_HP = [0.6, 1, 1.2, 1.5, 1.8]; // 1〜5人
export const foeHp = (kind, n) => Math.max(1, Math.round(FOES[kind].hp * PEOPLE_HP[Math.max(0, Math.min(4, n - 1))]));
export const KB_MS = 340, KB_LEN = 1.1; // たたかれて 下がる

// ───── ボス ─────
//   動きは 3つ（どしん・火の玉・ほのお）。半分に なると「岩おとし」が ふえる。どれも 前ぶれ（wind）が 長い
export const BOSS = {
  art: 'great_dragon', tall: 6.2, w: 3.4, h: 4.7,
  hp: [450, 900, 1350, 1750, 2100], // 1〜5人
  rest: [2100, 1500], // ひと休み（はじめ・半分から）
  stomp: { wind: 950, air: 760, wave: 6.2, after: 1900, w: 0.75, h: 0.85 },
  fire: { wind: 950, gap: 480, fly: 1150, r: 0.95, burst: 280, n: 3 },
  breath: { wind: 1300, on: 1200, h: 2.3, after: 300 },
  rocks: { wind: 800, mark: 1100, drop: 420, r: 0.8, n: 4, after: 500 },
};

// ───── 場面 ─────
//   . なにも ない ／ # 地面 ／ = 下から 通れる 板 ／ 空の 行は 上に 足す（下が そろう）
//   s はじまり・F 旗・D 次の 場面への 門・* ハート・w 歩く 敵・f とぶ 敵（大文字 … 3人からの 分）
//   L 2人で 乗る 床の 左はし（はば 3。T の 高さまで 上がる）／ V つた（ここと 右 2マスに 段が のびる）・P 上の ふむ 所
export const SIDE_H = 14;
const CHUNKS = {
  start: [
    '..................',
    '..................',
    '...s..........w...',
    '##################',
    '##################',
    '##################',
  ],
  hill: [
    '......................',
    '............W.........',
    '.........w......w.....',
    '......##############..',
    '...f..##############..',
    '...###################',
    '...###################',
    '######################',
    '######################',
    '######################',
  ],
  gap: [
    '....................',
    '......f.............',
    '....................',
    '.........===........',
    '....................',
    '...w............w...',
    '#######.....########',
    '#######.....########',
    '#######.....########',
  ],
  lift: [
    '................................',
    '................................',
    '..............T...w....W........',
    '.................#########......',
    '.................#########......',
    '.................##########.....',
    '.................###########....',
    '.................############...',
    '..............L..#############..',
    '################################',
    '################################',
    '################################',
  ],
  flag: [
    '..............',
    '......F...*...',
    '##############',
    '##############',
    '##############',
  ],
  holes: [
    '............................',
    '...........f.............f..',
    '............................',
    '....====......===...........',
    '............................',
    '..w......................w..',
    '#####...######...###########',
    '#####...######...###########',
    '#####...######...###########',
  ],
  shoulder: [
    '............................',
    '............................',
    '..................P..w......',
    '..............#########.....',
    '..............##########....',
    '..............###########...',
    '...........V..############..',
    '############################',
    '############################',
    '############################',
  ],
  last: [
    '......................',
    '.....W.....f..........',
    '......................',
    '.......w....w....F..D.',
    '######################',
    '######################',
    '######################',
  ],
  arena: [
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '........................',
    '...====..........====...',
    '........................',
    '..s.....................',
    '########################',
    '########################',
    '########################',
  ],
};
// ★ごと: 場面の ならび（★2・★3は 形だけ。中みは ★1が できてから）
const FOREST = { theme: 'forest', name: 'ざわざわの森', parts: ['start', 'hill', 'gap', 'lift', 'flag', 'holes', 'shoulder', 'last'] };
const FORT = { theme: 'fort', name: '竜のとりで', parts: ['arena'], boss: true };
export const SIDE_STARS = [
  { stages: [FOREST, FORT] },
  { stages: [FOREST, FORT] },
  { stages: [FOREST, FORT] },
];
const GAP = 12; // 場面と 場面の 間（見えない）
const memo = new Map();
// 1本の 長い 帯に ならべる: { w, h, cell, stages:[{ theme, name, x0, x1, boss }], foes, lifts, vines, flags, items, doors, starts }
export function levelOf(star = 1) {
  if (memo.has(star)) return memo.get(star);
  const S = SIDE_STARS[star - 1] || SIDE_STARS[0], cols = [], L = { h: SIDE_H, stages: [], foes: [], lifts: [], vines: [], flags: [], items: [], doors: [], starts: [] };
  const tops = [];
  for (const q of S.stages) {
    const x0 = cols.length;
    for (const id of q.parts) {
      const rows = CHUNKS[id], wide = rows[0].length, up = SIDE_H - rows.length, at = cols.length;
      for (let x = 0; x < wide; x++) {
        const col = new Array(SIDE_H).fill(0);
        for (let j = 0; j < rows.length; j++) {
          const c = rows[j][x], y = up + j, X = at + x;
          if (c === '#') col[y] = 1;
          else if (c === '=') col[y] = 2;
          else if (c === 's') L.starts.push({ x: X + 0.5, y: y + 1 });
          else if (c === 'F') L.flags.push({ i: L.flags.length, x: X + 0.5, y: y + 1 });
          else if (c === '*') L.items.push({ i: L.items.length, x: X + 0.5, y: y + 0.5 });
          else if (c === 'D') L.doors.push({ x: X + 0.5, y: y + 1, to: L.stages.length + 1 });
          else if (c === 'T') tops.push({ x: X, y: y + 1 });
          else if (c === 'L') L.lifts.push({ id: `l${L.lifts.length}`, x0: X, x1: X + 3, low: y + 0.72, top: 0 });
          else if (c === 'V') L.vines.push({ id: `v${L.vines.length}`, x0: X, x1: X + 3, y: y - 1, base: y + 1, bx: 0, by: 0 });
          else if (c === 'P') { const v = L.vines[L.vines.length - 1]; v.bx = X + 0.5; v.by = y + 1; }
          else if ('wfWF'.includes(c)) L.foes.push({ id: L.foes.length, kind: c.toLowerCase() === 'w' ? 'donguri' : 'koumorin', x: X + 0.5, y: y + (c.toLowerCase() === 'w' ? 1 : 0.8), more: c !== c.toLowerCase() });
        }
        cols.push(col);
      }
      for (const f of L.foes) if (f.kind === 'donguri' && f.x >= at) while (f.y < SIDE_H - 1 && !cols[Math.floor(f.x)][f.y]) f.y++; // 地面の 上へ
      // つた の ふむ 所は、つた より 先に 読む 事も ある
      const P = rows.flatMap((r, j) => { const x = r.indexOf('P'); return x < 0 ? [] : [[at + x + 0.5, up + j + 1]]; })[0];
      if (P) { const v = L.vines[L.vines.length - 1]; v.bx = P[0]; v.by = P[1]; }
    }
    L.stages.push({ i: L.stages.length, theme: q.theme, name: q.name, boss: !!q.boss, x0, x1: cols.length });
    if (q !== S.stages[S.stages.length - 1]) for (let i = 0; i < GAP; i++) cols.push(new Array(SIDE_H).fill(1));
  }
  for (const l of L.lifts) l.top = tops.find((t) => Math.abs(t.x - l.x0) < 2)?.y ?? l.low - 5;
  L.w = cols.length;
  L.cell = Uint8Array.from({ length: L.w * SIDE_H }, (_, i) => cols[i % L.w][Math.floor(i / L.w)]);
  memo.set(star, L);
  return L;
}
