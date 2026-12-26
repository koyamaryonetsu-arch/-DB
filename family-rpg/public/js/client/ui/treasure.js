// 宝の地図（メニューの「道具」に ならぶ・地図の 絵・ほる・見つけた 穴）
import { el, ListMenu, confirmBox, esc, toast } from './dom.js';
import { MAPS, tileAt } from '../../shared/maps/index.js';
import { T } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { caveInfo, tmTitle, foundFlag, TM_THEMES, tmThemeLabel } from '../../shared/data/treasure.js';
import { treasureHintLines, fromHereLine, tmPlaceShort, howToGoLine } from '../../shared/data/treasure-hint.js';
import { MONSTERS } from '../../shared/data/monsters.js';
import { byAt } from '../../shared/got-order.js';
import { TM_REGIONS, TM_REGION } from '../../shared/data/treasure-regions.js';
import { caveLeft } from '../../shared/maps/treasure-cave.js';
import { makeCanvas, ctxOf } from '../render/pixel.js';
import { drawTmapDot, TM_NEW_COLOR, TM_DONE_COLOR } from '../render/tiles-tmap.js';

// 第117回 T班: 金の 地図（金色）・謎の 地図（「？」）・テーマの しるし（地図の 一覧）
//   （第75回・第89回の 地図が いっぱいの ときに どれを 捨てるか えらぶ まど〈askTreasureFull〉は なくした。持てる 地図は 99まい）
const CSS = `
.tmap-view { width: min(92vw, 440px); z-index: 5; background: var(--win-solid); align-items: center; gap: 0.35em; }
.tmap-view .tm-title { align-self: stretch; }
.tmap-view .tm-title.tm-goldmap { color: #ffe27a; text-shadow: 0 0 6px rgba(255, 210, 80, 0.8); }
.tmap-view canvas.tm-pic { width: min(80vw, 380px); max-height: 44vh; object-fit: contain; image-rendering: pixelated; border-radius: 6px; box-shadow: 0 0 0 2px #5a3e22, 0 4px 14px rgba(0,0,0,0.5); }
.tmap-view canvas.tm-pic.tm-goldmap { box-shadow: 0 0 0 2px #e8b830, 0 0 14px rgba(255, 210, 80, 0.75); }
.tmap-view .tm-info { align-self: stretch; white-space: pre-wrap; line-height: 1.55; }
.tmap-view .tm-hint { align-self: stretch; color: #ffd66b; }
.tmap-view .menu { align-self: stretch; }
.menu .tag.tm-new { color: #ff9ccb; }
.menu .tag.tm-found { color: ${TM_NEW_COLOR}; }
.menu .tag.tm-clear { color: ${TM_DONE_COLOR}; }
.map-legend .lg canvas.tm-dot { width: 1.15em; height: 1.15em; vertical-align: -0.2em; margin-right: 0.25em; }
.tmap-ask .q { white-space: pre-line; color: var(--text, #fff); font-size: 1em; }
.menu .tag.tm-th { color: #e8e4ff; border-color: rgba(232, 228, 255, 0.45); }
.menu .tag.tm-myst { color: #d8a8ff; border-color: rgba(216, 168, 255, 0.6); }
.menu .tag.tm-gold { color: #2a1c00; background: linear-gradient(180deg, #ffe98a, #e8b830); border-color: #ffe27a; }
.menu .item.tm-row .r { color: var(--muted); font-size: 0.82em; white-space: nowrap; }
.menu .item.tm-row { flex-shrink: 0; }
.menu .item.tm-row .tag { white-space: nowrap; display: inline-block; }
.tm-goldname { color: #ffe27a; text-shadow: 0 0 5px rgba(255, 210, 80, 0.6); }
@media (orientation: landscape) and (max-height: 520px) {
  .tmap-view { width: min(94vw, 720px); display: grid; grid-template-columns: auto 1fr; align-items: start; }
  .tmap-view .tm-title { grid-column: 1 / 3; }
  .tmap-view canvas.tm-pic { grid-row: 2 / 5; width: min(46vw, 340px); max-height: 60vh; }
}
`;
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  document.head.append(el('style', { text: CSS }));
}

// 第142回 T: フィールドの 階段・地図の 点と 同じ 色（発見 ＝ 金色・クリア ＝ 青い 灰色と 旗。未発見は 宝の 場所の 光の 赤むらさき）
const STATE = (tm) => (tm.cleared ? ['tm-clear', '⚑クリア'] : tm.found ? ['tm-found', '発見'] : ['tm-new', '未発見']);

// 道具の 一覧に ならべる 行
// 第117回: テーマの しるし（炎・氷 …。謎の 地図は 入るまで「？」）・金の 地図は 金色
//   第141回: 入手順（新しい 地図が 上。old なら 古い 地図が 上）
export function treasureRows(c, old = false) {
  ensureCss(); // 第117回: 一覧の 金色・テーマの しるし
  return byAt(c?.treasureMaps, old).map((tm) => {
    const [cls, label] = STATE(tm);
    const name = tmTitle(tm);
    const cave = caveInfo(tm.seed, tm.lv);
    const th = tmThemeLabel(tm);
    const tags = [
      cave.gold ? '<span class="tag tm-gold">金</span>' : '',
      cave.mystery ? `<span class="tag tm-myst">謎${tm.known ? `・${esc(th)}` : ''}</span>` : `<span class="tag tm-th">${esc(th)}</span>`,
      `<span class="tag ${cls}">${label}</span>`,
    ].join('');
    const nameHtml = cave.gold ? `<span class="tm-goldname">${esc(name)}</span>` : esc(name);
    // 第142回 T: どの 地方の 地図か（右に みじかく）
    return { html: `${nameHtml}${tags}`, label: name, right: TM_REGION[tm.map]?.short || '', value: `tm:${tm.id}`, tmap: tm.id, cls: 'tm-row' };
  });
}

const findMap = (game, id) => (game.me?.treasureMaps || []).find((t) => t.id === id);

// どの あたりの 地図か（目じるしからの 方角と 歩数・まわりの 地形。data/treasure-hint.js）
function whereText(tm) {
  return treasureHintLines(tm).join('\n');
}

// 今いる 場所から 何の 方角へ 何歩か（同じ マップの ときだけ）
function nearHint(game, tm) {
  const f = game.field;
  if (!f?.me) return '';
  // 第142回 T: ほかの 地方の 地図は、いちばん 近い ルーラの 行き先（千年前なら 時の砂時計）
  return fromHereLine(tm, f.mapId, f.me.x, f.me.y) || (tm.found && tm.cleared ? '' : howToGoLine(tm, game.me, f.mapId));
}

// 第117回: どんな 洞窟か（テーマ・形・階の 数。謎の 地図は 入るまで ひみつ・金の 地図の しるし）
export function caveKindText(tm) {
  const cave = caveInfo(tm.seed, tm.lv);
  const th = TM_THEMES[cave.theme];
  const gold = cave.gold ? '金色に光る地図。洞窟は深く、主は強いが、宝は一番よい。\n' : '';
  if (cave.mystery && !tm.known) return `${gold}何の洞窟かは、入ってみるまで分からない。`;
  const floors = th.up ? `${cave.floors}階まで` : `地下${cave.floors}階まで`;
  return `${gold}${th.label}の${th.place}（${floors}）。${th.label}の魔物が出る。`;
}

function stateText(tm) {
  const cave = caveInfo(tm.seed, tm.lv);
  const name = cave.mystery && !tm.known ? '謎の洞窟' : cave.caveName;
  if (tm.cleared) return `${name}の主を倒した。\n（また入ることもできる）`;
  if (tm.found) return `${name}の入り口を見つけた。\n（一番奥に主がいる）`;
  return 'まだ宝の場所を見つけていない。\n宝の場所は、地面が赤く光っている。';
}

export function treasureDetail(game, id) {
  const tm = findMap(game, id);
  if (!tm) return '';
  const hint = nearHint(game, tm);
  return `${caveKindText(tm)}\n${whereText(tm)}\n${stateText(tm)}${hint ? `\n${hint}` : ''}`;
}

// ───────────── 地図の 絵（地形だけ。宝の 場所の しるしは 見つけるまで かかない）─────────────
const PAPER = '#ead7a8';
const INK = '#5c3f22';
function tileLook(t) {
  switch (t) {
    case T.TREE: case T.PINE: return ['#c9c58c', 'tree'];
    case T.FOREST_FLOOR: return ['#d6cf98', null];
    case T.MOUNTAIN: case T.ROCK: case T.CLIFF: case T.RUBBLE_WALL: return ['#cdae84', 'mtn'];
    case T.HILL: return ['#e1cd98', 'hill'];
    case T.WATER: case T.STEPPING: case T.BROKEN_BRIDGE: return ['#a9c3c3', 'wave'];
    case T.DEEP: case T.WHIRLPOOL: return ['#93b3b9', 'wave'];
    case T.SAND: return ['#f0e1b6', 'dot'];
    case T.DIRT: return ['#d2b27c', null];
    case T.SWAMP: return ['#baa9a2', 'dot'];
    case T.BRIDGE_H: case T.BRIDGE_V: case T.PIER: return ['#b08a58', null];
    case T.CAVE_ENTRANCE: case T.STAIRS_DOWN: return ['#6a4a30', null];
    // 第142回 T: 新しい 地方の 地形（雪・砂ばく・雲の上・第4部）
    case T.SNOW: case T.DEEP_SNOW: return ['#f3ead0', 'dot'];
    case T.SNOW_PATH: case T.C14A_ROAD: case T.STONE_PATH: return ['#d2b27c', null];
    case T.SNOW_PINE: case T.PALM: case T.CACTUS: return ['#c9c58c', 'tree'];
    case T.SNOW_ROCK: case T.ASH_ROCK: case T.SANDSTONE: case T.C14A_CLIFF: return ['#cdae84', 'mtn'];
    case T.ASH: return ['#c9b08c', 'dot'];
    case T.ICE: case T.CANAL_WATER: return ['#b9d2d2', 'wave'];
    case T.LAVA: return ['#d8906a', 'wave'];
    case T.DESERT: return ['#f0e1b6', 'dot'];
    case T.DUNE: return ['#dcc08a', 'hill'];
    case T.SAND_SEA: return ['#e0c48c', 'wave'];
    case T.CLOUD_SEA: case T.C14A_MIST: return ['#dfe0d2', 'wave'];
    case T.CLOUD_RIM: case T.C14A_MIST_THIN: return ['#e6dcb8', 'dot'];
    case T.C13A_WHEAT: return ['#e8cc84', 'dot'];
    case T.C12B_DRY_RIVER: return ['#cbb088', 'dot'];
    case T.FLOWERS: case T.TOWN_FLOWERS: return ['#ecd6a8', 'dot'];
    default:
      if (t >= 30 && t < 70) return ['#c29c6a', 'house'];
      return [PAPER, null];
  }
}

export function drawTreasurePicture(canvas, tm) {
  const m = MAPS[tm.map];
  // 第117回: 金の 地図は 金色の 紙
  const goldPaper = caveInfo(tm.seed, tm.lv).gold;
  const VW = 24, VH = 17, P = 6;
  canvas.width = VW * P;
  canvas.height = VH * P;
  const x = ctxOf(canvas);
  x.fillStyle = PAPER;
  x.fillRect(0, 0, canvas.width, canvas.height);
  if (!m) return canvas;
  // 宝の 場所が まんなかに ならない ように すこし ずらす（地図ごとに きまった ずれ）
  const ox = Math.round((hash2(tm.seed, 1, 71) - 0.5) * 12), oy = Math.round((hash2(tm.seed, 2, 73) - 0.5) * 7);
  const x0 = Math.max(0, Math.min(m.w - VW, tm.x + ox - (VW >> 1)));
  const y0 = Math.max(0, Math.min(m.h - VH, tm.y + oy - (VH >> 1)));
  for (let ty = 0; ty < VH; ty++) {
    for (let tx = 0; tx < VW; tx++) {
      const mx = x0 + tx, my = y0 + ty;
      const t = tileAt(m, mx, my);
      const [base, sym] = tileLook(t);
      const px = tx * P, py = ty * P;
      x.fillStyle = base;
      x.fillRect(px, py, P, P);
      const n = hash2(mx, my, 5);
      x.fillStyle = INK;
      if (sym === 'tree' && n < 0.8) {
        // 木（すこし ずらして 手がきの ように）
        const dx = Math.floor(hash2(mx, my, 6) * 3) - 1, dy = Math.floor(hash2(mx, my, 8) * 2);
        x.globalAlpha = 0.5;
        x.fillRect(px + 2 + dx, py + dy, 2, 1);
        x.fillRect(px + 1 + dx, py + 1 + dy, 4, 2);
        x.globalAlpha = 0.7;
        x.fillRect(px + 2 + dx, py + 3 + dy, 1, 2);
      } else if (sym === 'mtn') {
        x.globalAlpha = 0.6;
        for (let k = 0; k < 3; k++) { x.fillRect(px + 2 - k, py + 1 + k, 1, 1); x.fillRect(px + 2 + k, py + 1 + k, 1, 1); }
        x.fillRect(px, py + 4, 6, 1);
      } else if (sym === 'wave' && n < 0.35) {
        x.globalAlpha = 0.4;
        x.fillRect(px + 1, py + 2, 2, 1);
        x.fillRect(px + 3, py + 3, 2, 1);
      } else if (sym === 'dot' && n < 0.4) {
        x.globalAlpha = 0.35;
        x.fillRect(px + 2, py + 2, 1, 1);
      } else if (sym === 'hill' && n < 0.3) {
        x.globalAlpha = 0.35;
        x.fillRect(px + 1, py + 3, 4, 1);
        x.fillRect(px + 2, py + 2, 2, 1);
      } else if (sym === 'house') {
        x.globalAlpha = 0.35;
        x.fillRect(px, py + 5, 6, 1);
      }
      x.globalAlpha = 1;
    }
  }
  // 見つけた 地図だけ 赤い ✕
  if (tm.found) {
    const cx = (tm.x - x0) * P + P / 2, cy = (tm.y - y0) * P + P / 2;
    x.fillStyle = '#c0281c';
    for (let k = -4; k <= 4; k++) {
      x.fillRect(cx + k - 1, cy + k - 1, 2, 2);
      x.fillRect(cx + k - 1, cy - k - 1, 2, 2);
    }
  }
  // 方角の しるし（北が 上。ヒントの「北へ」「南東へ」と あわせて 見る）
  {
    const cx = canvas.width - 10, cy = 5;
    x.globalAlpha = 0.85;
    x.fillStyle = INK;
    x.beginPath();
    x.moveTo(cx, cy);
    x.lineTo(cx + 3.5, cy + 5);
    x.lineTo(cx - 3.5, cy + 5);
    x.closePath();
    x.fill();
    x.font = 'bold 9px sans-serif';
    x.textAlign = 'center';
    x.textBaseline = 'top';
    x.fillText('北', cx, cy + 6);
    x.globalAlpha = 1;
  }
  // 古い 紙の ふち（こげた ような かげ）
  const g = x.createRadialGradient(canvas.width / 2, canvas.height / 2, canvas.height * 0.35, canvas.width / 2, canvas.height / 2, canvas.width * 0.62);
  g.addColorStop(0, 'rgba(120, 80, 30, 0)');
  g.addColorStop(1, 'rgba(110, 70, 25, 0.55)');
  x.fillStyle = g;
  x.fillRect(0, 0, canvas.width, canvas.height);
  if (goldPaper) {
    x.globalCompositeOperation = 'overlay';
    x.fillStyle = 'rgba(255, 200, 40, 0.55)';
    x.fillRect(0, 0, canvas.width, canvas.height);
    x.globalCompositeOperation = 'source-over';
  }
  x.fillStyle = 'rgba(70, 40, 15, 0.8)';
  for (let i = 0; i < canvas.width; i++) {
    x.fillRect(i, 0, 1, 1 + Math.floor(hash2(i, 0, tm.seed & 0xffff) * 3));
    x.fillRect(i, canvas.height - 1 - Math.floor(hash2(i, 1, tm.seed & 0xffff) * 3), 1, 3);
  }
  for (let j = 0; j < canvas.height; j++) {
    x.fillRect(0, j, 1 + Math.floor(hash2(0, j, tm.seed & 0xffff) * 3), 1);
    x.fillRect(canvas.width - 1 - Math.floor(hash2(1, j, tm.seed & 0xffff) * 3), j, 3, 1);
  }
  return canvas;
}

// ───────────── 地図を 見る（ほる・捨てる）─────────────
export function openTreasureMap(menu, id) {
  const g = menu.game;
  const tm = findMap(g, id);
  if (!tm) return;
  ensureCss();
  menu.sub?.blur();
  const cave = caveInfo(tm.seed, tm.lv);
  const back = el('div', { class: 'modal-back', style: { zIndex: 4 } });
  const box = el('div', { class: 'win panel center-panel tmap-view' });
  const pic = drawTreasurePicture(makeCanvas(10, 10), tm);
  pic.classList.add('tm-pic');
  if (cave.gold) pic.classList.add('tm-goldmap');
  const hint = nearHint(g, tm);
  box.append(
    el('div', { class: `gold tm-title${cave.gold ? ' tm-goldmap' : ''}`, text: `${tmTitle(tm)}　（${tmThemeLabel(tm)}）` }),
    pic,
    el('div', { class: 'small tm-info', text: `${caveKindText(tm)}\n${whereText(tm)}\n${stateText(tm)}` }),
    ...(hint ? [el('div', { class: 'small tm-hint', text: hint })] : []),
  );
  const done = (next) => {
    lm.blur();
    back.remove();
    box.remove();
    menu.popupOpen = false;
    if (next === 'close') menu.close();
    else setTimeout(() => { if (menu.root) menu.focusSub(menu.itemsList(true)); }, next === 'drop' ? 150 : 0);
  };
  const lm = new ListMenu(g.input, {
    items: [
      { label: tm.found ? '洞窟に入る（この場所を調べる）' : 'ほる（この場所を調べる）', value: 'dig' },
      { label: '地図を捨てる', value: 'drop' },
      { label: '閉じる', value: null },
    ],
    sound: menu.sfx,
    back: null,
    onCancel: () => done(),
    onSelect: async (it) => {
      if (it.value === 'dig') {
        g.net.send({ t: 'menu', action: 'tmap', op: 'dig', id: tm.id });
        return done('close');
      }
      if (it.value === 'drop') {
        lm.blur();
        const ok = await confirmBox(g.input, `${tmTitle(tm)}を捨てますか？\n（捨てた地図はもどってこない）`, '捨てる', 'やめる', menu.sfx);
        if (ok) {
          g.net.send({ t: 'menu', action: 'tmap', op: 'discard', id: tm.id });
          return done('drop');
        }
        lm.focus();
        return;
      }
      done();
    },
  });
  box.append(lm.root);
  back.addEventListener('click', () => { menu.sfx('cancel'); done(); });
  document.getElementById('ui').append(back, box);
  menu.popupOpen = true;
  lm.focus();
}

// ───────────── 見つけた 地図の 場所に 穴（フラグで 出る）─────────────
// 階段を 出す 洞窟: 自分の 地図。さそわれて 手伝っている ときは リーダーの 地図（入れるのは リーダーの 洞窟だけ。自分の 階段は 出さない）
export function treasureCaves(game) {
  if (game?.party && game.party.leader !== game.sid && game.worldCaves) {
    return Object.entries(game.worldCaves).flatMap(([map, l]) => (MAPS[map] ? l.map(([x, y, id, cleared]) => ({ map, x, y, seed: parseInt(id, 36), cleared: !!cleared })) : []));
  }
  return (game?.me?.treasureMaps || []).filter((t) => t.found && MAPS[t.map]);
}
let gateSig = '';
export function syncTreasureGates(game) {
  const list = treasureCaves(game);
  const sig = list.map((t) => `${t.map}:${t.x}:${t.y}:${t.seed}:${t.cleared ? 1 : 0}`).join('|');
  if (sig === gateSig) return;
  gateSig = sig;
  for (const { map: id } of TM_REGIONS) {
    const m = MAPS[id];
    if (!m || !m.gates.some((gt) => gt.tm)) continue;
    m.gates = m.gates.filter((gt) => !gt.tm);
    m.gateAt = undefined;
  }
  for (const t of list) {
    const m = MAPS[t.map];
    const closed = tileAt(m, t.x, t.y);
    if (closed === T.STAIRS_DOWN) continue;
    // 第142回 T: まだ ＝ 金色に 光る 階段 / クリア済み ＝ 青い 灰色の 階段と 旗（render/tiles-tmap.js）
    m.gates.push({ x: t.x, y: t.y, closed, open: t.cleared ? T.TM_STAIRS_DONE : T.TM_STAIRS_NEW, flag: foundFlag(t.seed), tm: true });
    m.gateAt = undefined;
  }
}

// ───────────── 第142回 T: 地図の 画面の 点（見つけた 洞窟。フィールドの 階段と 同じ 色と 形。menu.js の renderMiniMap から）─────────────
export function drawTreasureDots(game, ctx, canvas, x0, y0, pxPer, full) {
  const f = game.field;
  for (const g of f.map?.gates || []) {
    if (!g.tm || !f.gateFlag(g.flag)) continue;
    const px = (g.x + 0.5 - x0) * pxPer, py = (g.y + 0.5 - y0) * pxPer, r = full ? Math.max(4, pxPer * 1.2) : 3;
    if (px < -r || py < -r || px > canvas.width + r || py > canvas.height + r) continue;
    drawTmapDot(ctx, px, py, r, g.open === T.TM_STAIRS_DONE);
  }
}
// 大きい 地図の 説明（この マップに ある 物だけ）
export function treasureLegend(game) {
  const f = game.field;
  const list = (f.map?.gates || []).filter((g) => g.tm && f.gateFlag(g.flag));
  if (!list.length) return null;
  ensureCss();
  const box = el('div', { class: 'map-legend small' });
  for (const [id, name] of [[T.TM_STAIRS_NEW, '宝の洞窟（まだ）'], [T.TM_STAIRS_DONE, '宝の洞窟（クリア）']]) {
    if (!list.some((g) => g.open === id)) continue;
    const cv = makeCanvas(24, 24);
    cv.className = 'tm-dot';
    drawTmapDot(ctxOf(cv), 12, 13, 8, id === T.TM_STAIRS_DONE);
    box.append(el('span', { class: 'lg' }, cv, name));
  }
  return box;
}

// ───────────── 第142回 T:「この地図をどうする？」─────────────
// クリアした 洞窟から 外へ 出ると、サーバーが 地図に しるし（ask）を つける（world/treasure.js の askOnLeave）。
// フィールドで 手が あいて いる ときに 1回だけ 聞く（だいほんでは ないので、家族の 戦いや 移動を 止めない。戦いが 始まったら とじて、あとで 聞く）
let askBox = null;
let gateMe = null, gateParty = null;
export function treasureAskText(me, tm) {
  const left = caveLeft(me?.chests, tm);
  const rest = [left.chests ? `まだ開けていない宝箱が${left.chests}こ` : '', left.eggs ? '魔物の卵の宝箱が1こ' : ''].filter(Boolean).join('と、');
  return {
    left: left.chests + left.eggs,
    text: `この地図の洞窟は、もうクリアした。\n（${tmTitle(tm)}）${rest ? `\n★${rest}、残っている！` : ''}\n地図をどうする？`,
  };
}
function closeTreasureAsk(game) {
  if (!askBox) return;
  const b = askBox;
  askBox = null; // 先に（たしかめの まどを とじた 答えで もう一度 動かない ように）
  b.confirm?.close();
  b.menu?.blur();
  b.box.remove();
  game.menuOpen = false;
}
// まいフレーム（game.js の update から）
export function updateTreasureAsk(game) {
  // 地図を 手ばなした あとなど、同じ マップに いる まま 階段が かわる
  // パーティーに 入った・ぬけた・リーダーが かわった・リーダーの 地図が かわった 時も
  if (game.me !== gateMe || game.party !== gateParty) {
    gateMe = game.me;
    gateParty = game.party;
    if (game.field?.map) syncTreasureGates(game);
  }
  const free = game.state === 'field' && !game.busy;
  if (askBox) {
    if (!free) closeTreasureAsk(game); // たしかめの まどが 出て いても（前は 戦いの コマンドに かさなって のこった。第141回）
    return;
  }
  if (!free || game.menuOpen || !game.me || game.sky?.flying || MAPS[game.field?.mapId]?.tm) return;
  const tm = (game.me.treasureMaps || []).find((t) => t.ask && t.cleared && !t.keep && t.id !== askSent.id);
  if (!tm || document.querySelector('.choice, .modal-back')) return;
  showTreasureAsk(game, tm);
}
const askSent = { id: null };
function showTreasureAsk(game, tm) {
  ensureCss();
  const sfx = (x) => game.audio.sfx(x);
  const { text, left } = treasureAskText(game.me, tm);
  const box = el('div', { class: 'win choice sky-choice tmap-ask' }, el('div', { class: 'q', text }));
  const send = (op) => {
    closeTreasureAsk(game);
    askSent.id = tm.id; // 返事が とどくまで もう 1回 出さない
    setTimeout(() => { if (askSent.id === tm.id) askSent.id = null; }, 4000);
    game.net.send({ t: 'menu', action: 'tmap', op, id: tm.id });
  };
  const menu = new ListMenu(game.input, {
    items: [{ label: '残す（また入れる）', value: 'keep' }, { label: '無くす', value: 'discard' }],
    sound: sfx,
    back: null,
    onCancel: () => send('keep'),
    onSelect: async (it) => {
      if (it.value === 'keep' || !left) return send(it.value);
      // 宝箱が のこって いる ときだけ、もう 1回 たしかめる
      menu.blur();
      const mine = askBox;
      mine.confirm = confirmBox(game.input, 'まだ開けていない宝箱がある。\nそれでも、この地図を無くしますか？', '無くす', 'やめる', sfx);
      const ok = await mine.confirm;
      if (askBox !== mine) return;
      mine.confirm = null;
      if (ok) send('discard');
      else menu.focus();
    },
  });
  box.append(menu.root);
  document.getElementById('ui').append(box);
  askBox = { box, menu, confirm: null };
  game.menuOpen = true;
  sfx('sparkle');
  menu.focus();
}

// ───────────── 地図の みじかい 説明 ─────────────
// 第117回: 第75回・第89回の「地図が いっぱい → どれを 捨てるか えらぶ まど」（askTreasureFull・askTreasureList・onTmAsk）は なくした。
//   持てる 地図は 99まい。いっぱいの 時は もう 持てない（いらない 地図は 地図の まどの「地図を捨てる」で 捨てる）
// 地図の みじかい 説明（洞窟の しゅるい・主・場所）。謎の 地図は 入るまで ひみつ
export function tmInfoLine(tm) {
  const cave = caveInfo(tm.seed, tm.lv);
  if (cave.mystery && !tm.known) return `謎の洞窟・主：？\n${tmPlaceShort(tm)}`;
  const boss = MONSTERS[cave.boss]?.name || '？';
  return `${TM_THEMES[cave.theme].label}の${TM_THEMES[cave.theme].place}・主：${boss}\n${tmPlaceShort(tm)}`;
}
