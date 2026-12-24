// 第4部 第3章 第4幕「わけあう日」（第148回 A役: 世界と 物語）の マップを まとめる（maps/index.js の buildMaps で まぜる。c14c.js の あと）
// ※ ネタバレ注意（docs/plan-part4.md の 19）
// ・新しい マップ: 谷の いちばん 下 c14d_deep_1〜2（50年分の くぼみ → さいごの 帳面 → 門 → 大きな お皿の 広間〈ボス〉）
// ・今の マップに 足す 物: 谷の おくの 霧の 割れ目（わが家の一品の あと 下りられる）・今の 村の わけあう日の 姿（しるし C14D_MARK.fest。夜明けから ずっと）・仕込みの 大なべ
import { T } from '../tiles.js';
import { npc } from './npc.js';
import { parseRows16 } from './past.js';
import { SHOPS } from '../data/shops.js';
import { ENCOUNTER_TABLES } from '../data/encounters.js';
import { C14D_SHOP_ADD } from '../data/items-c14d.js';
import { MEDAL_SPOT_BY_ID } from './casino.js';
import { swapMedalId } from '../data/chest-swap.js';
import { C14A_ART, C14A_CHILD } from './c14a-names.js';
import { TOWN_POS14A, TABLES14A } from './c14a-rows.js';
import { cells14a } from './c14a.js';
import { C14D, C14D_NEED, C14D_TRACKS, C14D_TABLE, C14D_GUEST, C14D_BIG_NAME, C14D_SHOP_OPEN } from './c14d-flags.js';
import { C14D_MAP, C14D_NOW, C14D_FOOT, C14D_MARK, C14D_DEEP_NAME, C14D_ART } from './c14d-names.js';
import { DEEP_ROWS1, DEEP_ROWS2, DEEP_POS, FOOT_POS14D, PARTY_POS, yearAt } from './c14d-rows.js';
import { PARTY_FOLK, PARTY_FILL } from './c14d-folk.js';

export const CH14D_MAPS = Object.values(C14D_MAP);
const FEST = C14D_MARK.fest;

// ───── 物語の 宝箱（お金・素材・小さな メダル だけ）─────
export const C14D_CHESTS = {
  c14d_d1: { item: 'star_sand', n: 12 }, c14d_d2: { gold: 20000 }, // 1階
  c14d_d3: { item: 'land_shard', n: 13 }, c14d_d4: { medal: true }, c14d_d5: { item: 'star_shard', n: 13 }, // 2階（さいごの 1つは 広間）
};
const CHEST_ORDER = [['c14d_d1', 'c14d_d2'], ['c14d_d3', 'c14d_d4', 'c14d_d5']]; // 上の 行から
function chestOf(id, mapId, x, y) {
  const c = C14D_CHESTS[id];
  if (!c.medal) return { id, x, y, ...c };
  const medal = swapMedalId(id);
  if (!MEDAL_SPOT_BY_ID[medal]) MEDAL_SPOT_BY_ID[medal] = { id: medal, map: mapId, x, y, how: 'chest' };
  return { id, x, y, item: 'small_medal', medal };
}

const near = (list, x, y, r) => list.some((q) => Math.abs(q.x - x) <= r && Math.abs(q.y - y) <= r);
const warp = (m, from, map, to, dir, show) => {
  m.warps.push({ x: from.x, y: from.y, to: { map, x: to.x + 0.5, y: to.y + 0.5, dir }, ...(show ? { show } : {}) });
  (m.links = m.links || []).push({ x: from.x, y: from.y, to: map });
};
const trig = (m, id, R, show) => m.triggers.push({ id, x: R.x, y: R.y, w: R.w || 1, h: R.h || 1, script: id, show });
const act = (m, x, y, script, show) => m.actions.push({ x, y, script, ...(show ? { show } : {}) });
const finish = (m) => { m.gateAt = new Map(m.gates.map((g) => [g.y * m.w + g.x, g])); };

// ───── 谷の いちばん 下 ─────
const LEGEND = {
  '#': T.C14D_WALL, n: T.C14D_NICHE, k: T.C14D_NICHE_BOOK, '.': T.C14D_FLOOR, '~': T.C14D_FLOOR_MIST, x: T.C14D_FLOOR, '<': T.C14D_STAIR, '>': T.C14D_STAIR, '=': T.C14D_STAIR,
  l: T.C14D_LAMP, L: T.C14D_LAMP_ON, p: T.C14D_PLATE, f: T.C14D_PLATE_FEATHER, y: T.C14D_PLATE_LEAF, S: T.C14D_STACK, c: T.C14D_CHAIR, d: T.C14D_DESK, i: T.C14D_CANDLES,
  h: T.C14D_SHELF, g: T.C14D_SHELF_GAP, Q: T.C14D_BOOK_LAST, G: T.C14D_GATE, E: T.C14DX_SIDE, B: T.C14D_BIGPLATE, P: T.C14D_PILLAR,
};
// しらべる 物（台本は data/story-c14d-deep.js の c14d_x_*）
const THING = { p: 'plate', f: 'feather', y: 'leaf', S: 'stack', c: 'chair', d: 'desk', l: 'lamp', L: 'lampon', i: 'candle', h: 'shelf', g: 'shelfgap', P: 'pillar' };
function buildDeep(n) {
  const rows = [DEEP_ROWS1, DEEP_ROWS2][n - 1], P = DEEP_POS[n - 1];
  const t = parseRows16(rows, LEGEND);
  const name = `${C14D_DEEP_NAME}　${['静かな階段', '灯りの階段'][n - 1]}`;
  const m = {
    id: n === 1 ? C14D_MAP.deep1 : C14D_MAP.deep2, name, kind: 'dungeon', w: t.w, h: t.h, tiles: t.tiles, gates: [],
    npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [], links: [], labels: [],
    areaName: () => name, spawnCounts: {}, noExplore: true, c9dShowAll: true, zoneAt: () => 'safe:c14d', dark: false,
    bgm: C14D_TRACKS.deep, ground: T.C14D_FLOOR, indoor: true, bg2d: '#10142c', c14dDeep: n,
  };
  if (n === 1) {
    for (const p of P.up) warp(m, p, C14D_FOOT, FOOT_POS14D.back, 'down');
    for (const p of P.down) warp(m, p, C14D_MAP.deep2, DEEP_POS[1].arrive, 'down');
  } else for (const p of P.up) warp(m, p, C14D_MAP.deep1, DEEP_POS[0].back, 'up');
  cells14a(rows, 'x').forEach((p, i) => m.chests.push(chestOf(CHEST_ORDER[n - 1][i], m.id, p.x, p.y)));
  // 1年に 1つの くぼみ（お皿か 帳面）
  for (const ch of ['n', 'k']) for (const q of cells14a(rows, ch)) { const y = yearAt(n, q.x, q.y); if (y) act(m, q.x, q.y, `c14d_year${y}`); }
  for (const [ch, k] of Object.entries(THING)) for (const q of cells14a(rows, ch)) act(m, q.x, q.y, `c14d_x_${k}`);
  // 灯った 灯ろうの まわりは 明るい
  m.nightGlow = [...cells14a(rows, 'L'), ...cells14a(rows, 'i')].map((q) => ({ ...q, r: 1.4 }));
  const quiet = [...P.up, ...(P.down || []), P.arrive, ...(P.back ? [P.back] : [])];
  if (n === 2) {
    act(m, P.book.x, P.book.y, 'c14d_last_book');
    // 帳面を 読むと 開く 門（はば 3マス。絵は まん中の 1つ）
    for (const g of P.gate) {
      act(m, g.x, g.y, 'c14d_gate', { not: [C14D.deep] });
      m.gates.push({ x: g.x, y: g.y, open: T.C14D_FLOOR, flag: C14D.deep });
    }
    const flask = npc('c14d_flask', 'あったかい水筒', [P.flask.x, P.flask.y], 'c14dx_flask', 'c14d_flask', { dir: 'down', solid: true });
    m.npcs.push(flask);
    m.npcs.push(npc('c14d_big_npc', C14D_BIG_NAME, [P.boss.x, P.boss.y], C14D_ART.big, 'c14d_big_event', { big: true, show: { all: [C14D.deep], not: [C14D.big, C14D_MARK.won] } }));
    trig(m, 'c14d_big_event', P.scene, { all: [C14D.deep], not: [C14D.big] });
  }
  // 魔物は ろう下だけ（さいごの 帳面の 部屋から 先は 出ない）
  const table = C14D_TABLE.deep;
  if (ENCOUNTER_TABLES[table]) {
    m.zoneAt = (x, y) => (y < 25 && '.~'.includes(rows[y]?.[x] || '#') && !near(quiet, x, y, 3) ? table : 'safe:c14d');
    m.spawnCounts = { [table]: 5 };
  }
  finish(m);
  return m;
}

// ───── 谷の おく（c14b_foot）: 東の 草地の、霧の 割れ目 ─────
function attachFoot(maps) {
  const m = maps[C14D_FOOT];
  if (!m) return;
  for (const p of FOOT_POS14D.stair) {
    m.gates.push({ x: p.x, y: p.y, open: T.C14D_STAIR, flag: C14D.dish });
    act(m, p.x, p.y, 'c14d_crack', { all: [C14D_NEED], not: [C14D.dish] });
    warp(m, p, C14D_MAP.deep1, DEEP_POS[0].arrive, 'down', { all: [C14D.dish] });
  }
  m.fogSea = { ...m.fogSea, hole: { flag: C14D.dish, cells: FOOT_POS14D.stair } };
  finish(m);
}

// ───── 今の 村（c14a_town）: 仕込みの 大なべ・わけあう日の 姿 ─────
// 店: 第4幕が 始まったら（C14D_SHOP_OPEN）、ランク19の 品が ポケット屋と 四つの 国の 武具屋に ならぶ
for (const id of ['c14a_stall', 'c12c_city_arms', 'c13a_town_arms', 'c13b_town_arms', 'c13c_town_arms']) {
  const shop = SHOPS[id];
  if (shop && C14D_SHOP_ADD.length && !(shop.more || []).some((e) => e.show?.all?.[0] === C14D_SHOP_OPEN)) (shop.more ||= []).push({ show: { all: [C14D_SHOP_OPEN] }, items: [...C14D_SHOP_ADD] });
}
// もとの 門の いちばん 先に、しるしの すがたを 足す（第1〜3幕の 門は のこる。… 門の 表は あとの 物が 勝つ）
//   looks … [[フラグ, タイル], …]（先に 書いた 物が 先）か、しるし 1つと タイル
function over(m, x, y, flag, tile) {
  const looks = Array.isArray(flag) ? flag : [[flag, tile]], base = m.tiles[y * m.w + x], g = m.gates.findLast((q) => q.x === x && q.y === y);
  const was = !g ? [] : g.levels ? g.levels : g.invert ? [] : [[g.flag, g.open]];
  m.gates.push({ x, y, levels: [...looks, ...was], closed: g?.closed ?? base });
}
const FOLK_ID = (f) => `c14d_f_${f.key}`;
const Q4 = ['NW', 'NE', 'SW', 'SE'];
function attachTown(maps) {
  const m = maps[C14D_NOW];
  if (!m) return;
  const A = TOWN_POS14A, P = PARTY_POS, at = (x, y) => m.tiles[y * m.w + x];
  // 石だたみに 花びら
  for (let y = 9; y <= 26; y++) for (let x = 5; x <= 38; x++) if (at(x, y) === T.C14A_PAVE && (x * 7 + y * 13) % 5 < 2) over(m, x, y, FEST, T.C14D_PETAL);
  // 大皿: から → 半分 → いっぱい（夜明けの 場面）→ わけあう日の 大皿
  Q4.forEach((q, i) => over(m, A.big.x + (i % 2), A.big.y + (i >> 1), [[C14D.party, T[`C14D_DISH_${q}`]], [C14D_MARK.full, T[`C14D_DISH_${q}`]], [C14D_MARK.half, T[`C14B_HALF_${q}`]], [FEST, T[`C14B_BARE_${q}`]]]));
  // 長い 食卓と 席（あの子の 席にも いす 1つ）
  for (const tb of TABLES14A) for (let x = tb.x0; x <= tb.x1; x++) {
    over(m, x, tb.y, FEST, x === tb.x0 ? T.C14D_TABLE_L : x === tb.x1 ? T.C14D_TABLE_R : T.C14D_TABLE);
    for (const y of [tb.y - 1, tb.y + 1]) if (at(x, y) === T.C14A_BENCH) over(m, x, y, FEST, T.C14D_SEAT);
  }
  over(m, A.seat.x, A.seat.y, FEST, T.C14D_SEAT);
  // かざり
  for (const [x, y, k] of P.deco) { over(m, x, y, FEST, T[`C14D_${k}`]); act(m, x, y, `c14d_x_${k.toLowerCase()}`, { all: [FEST] }); }
  // 食卓・大皿を しらべた 時の 祭りの ことばは、第1幕の 席の 台本を つつむ（data/story-c14d.js の SEATS_AT）
  // 仕込みの 大なべ（そのあとも ずっと）
  const pot = npc('c14d_pot', '大なべ', [P.pot.x, P.pot.y], 'c14dx_pot', 'c14d_pot_talk', { dir: 'down', show: { all: [C14D.invite] } });
  pot.noShadow = true;
  pot.scale = 0.88; // 食卓の 西の はしを かくさない（2.5D）
  m.npcs.push(pot);
  // 人
  for (const f of [...PARTY_FOLK, ...PARTY_FILL]) {
    const show = f.once ? { all: [FEST], not: [C14D.act4] } : f.after ? { all: [FEST, C14D.act4] } : f.seatOf ? { all: [FEST], not: [C14D_GUEST[f.seatOf]] } : { all: [FEST, ...(f.guest ? [C14D_GUEST[f.guest]] : [])] };
    const n = npc(FOLK_ID(f), f.name, [f.x, f.y], f.sprite, f.seatOf ? 'c14d_f_f1' : FOLK_ID(f), { dir: f.dir, show, ...(f.big ? { big: true } : {}) });
    m.npcs.push(n);
    if (f.tub) { const t = npc(`${FOLK_ID(f)}_tub`, 'たる', [f.x, f.y + 0.12], 'c14dx_tub', FOLK_ID(f), { solid: false, show }); t.deco = true; m.npcs.push(t); }
  }
  // あの子（夜明けから。もう 数えない）
  const ow = npc('c14d_owan', C14A_CHILD, [P.owan.x, P.owan.y], C14A_ART.child, 'c14d_owan', { dir: 'down', show: { all: [C14D.party] } });
  m.npcs.push(ow);
  // 足もと（だれも 言わない。しらべた 人だけ）
  const long = npc('c14d_long', C14A_CHILD, [P.owan.x - 0.8, P.owan.y - 0.06], 'c14dx_shade', 'c14d_shade', { solid: false, show: { all: [C14D.party] } });
  long.deco = true; long.low = true;
  m.npcs.push(long);
  for (const dx of [-1, 1]) act(m, P.owan.x + dx, P.owan.y, 'c14d_shade', { all: [C14D.party] });
  // たたんだ エプロンは、もう ない
  for (const n of m.npcs) if (n.id === 'c14a_apronseat') n.show = { ...n.show, not: [...(n.show.not || []), C14D.big] };
  m.dusk = { flag: FEST, until: C14D.party, color: 'rgba(255, 176, 118, 0.2)' }; // 夜明けの 色（場面 4 の 間だけ）
  const was = m.bgmAt;
  m.bgmAt = (x, y, night, has) => (has?.(C14D.party) ? C14D_TRACKS.party : was ? was(x, y, night, has) : m.bgm);
  // 場面 4 の つづき（とちゅうで 切れた 時・ほかの 家族を 待った 時）・祭りの 村
  trig(m, 'c14d_party_event', TOWN_POS14A.feast, { all: [C14D.big], not: [C14D.act4] });
  finish(m);
}

export function attachC14d(maps) {
  for (const n of [1, 2]) { const m = buildDeep(n); maps[m.id] = m; }
  attachFoot(maps);
  attachTown(maps);
}
