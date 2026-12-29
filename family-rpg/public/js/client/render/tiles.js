// マップの タイル（16×16 ドット）を プログラムで かく
import { c15aPrepare } from './tiles-c15a.js';
import { TMAP_PAINTERS } from './tiles-tmap.js';
import { STUB19B } from './c19b-story-props.js';
import { T, TILE_INFO } from '../../shared/tiles.js';
import { hash2 } from '../../shared/rng.js';
import { Painter, shade, prand } from './pixel.js';
import { themedCanvas, partOfTile } from './themes.js';
import { CH3_PAINTERS, CH3_FRAMES, CH3_SPEED, RAIL_TILES, CH3_WALLS } from './tiles-ch3.js';
import { CH4_PAINTERS, CH4_FRAMES, CH4_SPEED, CH4_WALLS, ch4Mask, desertBase } from './tiles-ch4.js';
import { CANAL_CTX, CANAL_CTX_PAINTERS, canalVariant, canalBaseBits, canalWallBits } from './tiles-canal.js';
import { PYRAMID_PAINTERS, PYRAMID_FRAMES, PYRAMID_SPEED, PYRAMID_WALLS, paintTablet, paintPyrBrazier, paintPyrLever } from './tiles-pyramid.js';
import { whirlVariant } from './tiles-duna.js';
import { templeVariant } from './tiles-temple.js';
import { TOWER_PAINTERS, TOWER_FRAMES, TOWER_SPEED, TOWER_WALLS, towerMask, towerVariant } from './tiles-tower.js';
import { KUMOI_PAINTERS, KUMOI_FRAMES, KUMOI_SPEED, KUMOI_WALLS, kumoiMask, kumoiVariant } from './tiles-kumoi.js';
import { MEMORY_PAINTERS, MEMORY_FRAMES, MEMORY_SPEED } from './tiles-memory.js';
import { EARTH_PAINTERS, EARTH_FRAMES, EARTH_SPEED } from './tiles-earth.js';
import { CASTLE_PAINTERS, CASTLE_FRAMES, CASTLE_SPEED } from './tiles-castle.js';
import { TOP_PAINTERS, TOP_FRAMES, TOP_SPEED } from './tiles-top.js';
import { CH6_PAINTERS, CH6_FRAMES, CH6_SPEED } from './tiles-ch6.js';
import { c14bVariant } from './tiles-c14b.js';
import { c14dVariant } from './tiles-c14d.js';

export const TS = 16;

const C = {
  grass: '#5bab4b', grassD: '#4a953f', grassL: '#79c663', blade: '#3e8436',
  dirt: '#caa367', dirtD: '#b38d55', dirtL: '#dcbb82',
  sand: '#ead79c', sandD: '#d7bf82',
  water: '#3c80d6', waterD: '#2e69bd', waterL: '#6ea8ec', foam: '#d7ecff',
  deep: '#2a58a8', deepL: '#3d6fc0',
  leaf: '#2f8a3a', leafD: '#1f6128', leafL: '#4aad4c', trunk: '#6d4a2b',
  pine: '#2a7040', pineD: '#1b4d2c', pineL: '#3f8f55',
  rock: '#8f8270', rockD: '#62574a', rockL: '#b5a78f', snow: '#f4f6ff',
  wood: '#a8733e', woodD: '#7c5329', woodL: '#c89358',
  stone: '#9fa0ad', stoneD: '#77788a', stoneL: '#c2c3cf',
  cave: '#4a4038', caveD: '#332b25', caveL: '#62564b', caveWall: '#2c2420', caveWallL: '#4b3d33',
  swamp: '#5f4a73', swampD: '#4a3a5c', swampL: '#7d6694',
  red: '#d9534f', gold: '#f2c14e', white: '#f8f8f8',
};

function grassBase(p, v, seed = 0) {
  p.rect(0, 0, 16, 16, C.grass);
  const r = prand(v * 97 + 13 + seed);
  for (let i = 0; i < 7; i++) {
    const x = Math.floor(r() * 15), y = Math.floor(r() * 14) + 1;
    p.set(x, y, C.blade);
    p.set(x, y - 1, C.grassL);
  }
  for (let i = 0; i < 4; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), C.grassD);
}

function waterBase(p, frame, v, deep = false) {
  const base = deep ? C.deep : C.water;
  p.rect(0, 0, 16, 16, base);
  const hi = deep ? C.deepL : C.waterL;
  const off = (frame * 5 + v * 3) % 16;
  for (let k = 0; k < 3; k++) {
    const y = (k * 6 + 2 + (v & 1) * 2) % 16;
    const x0 = (off + k * 7) % 16;
    for (let i = 0; i < 4; i++) p.set((x0 + i) % 16, y, hi);
    p.set((x0 + 1) % 16, y - 1 < 0 ? 15 : y - 1, hi);
  }
}

function foamEdges(p, mask, frame) {
  const f = C.foam;
  const wig = frame % 2;
  if (mask & 1) { p.hline(0, 15, 0, f); for (let x = wig; x < 16; x += 3) p.set(x, 1, f); }
  if (mask & 4) { p.hline(0, 15, 15, f); for (let x = wig; x < 16; x += 3) p.set(x, 14, f); }
  if (mask & 8) { p.vline(0, 0, 15, f); for (let y = wig; y < 16; y += 3) p.set(1, y, f); }
  if (mask & 2) { p.vline(15, 0, 15, f); for (let y = wig; y < 16; y += 3) p.set(14, y, f); }
}

function stoneBricks(p, base, dark, light, small = false) {
  p.rect(0, 0, 16, 16, base);
  const rowH = small ? 4 : 5;
  for (let y = 0; y < 16; y += rowH) {
    p.hline(0, 15, y, dark);
    const off = (y / rowH) % 2 ? 4 : 0;
    for (let x = off; x < 16; x += 8) p.vline(x, y, Math.min(15, y + rowH - 1), dark);
    p.hline(1, 14, y + 1, light);
  }
}

const painters = {
  [T.VOID]: (p) => p.rect(0, 0, 16, 16, '#000'),
  [T.GRASS]: (p, v) => grassBase(p, v),
  [T.FLOWERS]: (p, v) => {
    grassBase(p, v, 5);
    const r = prand(v * 31 + 7);
    const cols = ['#f25f5c', '#ffe066', '#ffffff', '#f7a1c4', '#9ad1ff'];
    for (let i = 0; i < 3; i++) {
      const x = 2 + Math.floor(r() * 11), y = 2 + Math.floor(r() * 11);
      const c = cols[Math.floor(r() * cols.length)];
      p.set(x, y, c); p.set(x - 1, y, c); p.set(x + 1, y, c); p.set(x, y - 1, c); p.set(x, y + 1, C.blade);
      p.set(x, y, '#fff2a8');
    }
  },
  [T.TALLGRASS]: (p, v) => {
    p.rect(0, 0, 16, 16, C.grassD);
    const r = prand(v * 53 + 3);
    for (let i = 0; i < 9; i++) {
      const x = Math.floor(r() * 15), y = 4 + Math.floor(r() * 11);
      p.vline(x, y - 3, y, C.blade);
      p.set(x + 1, y - 2, C.grassL);
    }
  },
  [T.DIRT]: (p, v) => {
    p.rect(0, 0, 16, 16, C.dirt);
    const r = prand(v * 11 + 1);
    for (let i = 0; i < 8; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), i % 2 ? C.dirtD : C.dirtL);
  },
  [T.SAND]: (p, v) => {
    p.rect(0, 0, 16, 16, C.sand);
    const r = prand(v * 17 + 5);
    for (let i = 0; i < 6; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), C.sandD);
  },
  [T.WATER]: (p, v, f, m) => { waterBase(p, f, v); foamEdges(p, m, f); },
  [T.DEEP]: (p, v, f, m) => { waterBase(p, f, v, true); foamEdges(p, m, f); },
  [T.TREE]: (p, v) => {
    grassBase(p, v, 9);
    p.rect(7, 11, 3, 4, C.trunk);
    p.set(7, 14, shade(C.trunk, -0.3));
    p.ellipse(8, 7, 6.6, 6.2, C.leafD);
    p.ellipse(8, 6.2, 6, 5.4, C.leaf);
    p.ellipse(6.5, 4.8, 3, 2.4, C.leafL);
    p.set(10, 8, C.leafD); p.set(4, 9, C.leafD); p.set(11, 5, C.leafL);
  },
  [T.PINE]: (p, v) => {
    grassBase(p, v, 11);
    p.rect(7, 12, 2, 3, C.trunk);
    for (let y = 1; y < 13; y++) {
      const w = Math.floor(y * 0.55) + 1;
      p.hline(8 - w, 7 + w, y, y % 4 === 0 ? C.pineD : C.pine);
      p.set(8 - w, y, C.pineD);
      if (w > 1) p.set(9 - w, y, C.pineL);
    }
  },
  [T.MOUNTAIN]: (p, v) => {
    grassBase(p, v, 21);
    const r = prand(v * 7 + 2);
    const peak = 5 + Math.floor(r() * 5);
    for (let y = 2; y < 16; y++) {
      const half = Math.floor((y - 1) * 0.62) + 1;
      for (let x = peak - half; x <= peak + half; x++) {
        if (x < 0 || x > 15) continue;
        p.set(x, y, x < peak ? C.rockL : x === peak ? C.rock : C.rockD);
      }
    }
    p.set(peak, 2, C.snow); p.set(peak - 1, 3, C.snow); p.set(peak, 3, C.snow); p.set(peak + 1, 3, '#d7dbe8');
    p.hline(0, 15, 15, C.rockD);
  },
  [T.HILL]: (p, v) => {
    grassBase(p, v, 23);
    p.ellipse(8, 11, 7, 4, '#6cb558');
    p.ellipse(7, 10, 5, 2.6, '#86ca6d');
  },
  [T.ROCK]: (p, v) => {
    grassBase(p, v, 29);
    p.ellipse(8, 10, 5.5, 4.2, C.rockD);
    p.ellipse(7.5, 9.2, 4.8, 3.4, C.rock);
    p.ellipse(6.5, 8.4, 2.4, 1.6, C.rockL);
  },
  [T.BRIDGE_H]: (p, v, f) => {
    waterBase(p, f, v);
    p.rect(0, 1, 16, 14, C.wood);
    for (let x = 0; x < 16; x += 4) p.vline(x, 1, 14, C.woodD);
    p.hline(0, 15, 1, C.woodL);
    p.hline(0, 15, 14, C.woodD);
  },
  [T.BRIDGE_V]: (p, v, f) => {
    waterBase(p, f, v);
    p.rect(1, 0, 14, 16, C.wood);
    for (let y = 0; y < 16; y += 4) p.hline(1, 14, y, C.woodD);
    p.vline(1, 0, 15, C.woodL);
    p.vline(14, 0, 15, C.woodD);
  },
  [T.BROKEN_BRIDGE]: (p, v, f) => {
    waterBase(p, f, v);
    const r = prand(v + 3);
    if (r() < 0.6) { p.rect(1, 2, 3, 12, C.woodD); p.set(2, 2, C.woodL); }
    if (r() < 0.5) { p.rect(10, 5, 4, 2, C.wood); p.set(10, 5, C.woodL); }
    p.rect(6, 12, 2, 4, C.woodD);
  },
  [T.SWAMP]: (p, v, f) => {
    p.rect(0, 0, 16, 16, C.swamp);
    const r = prand(v * 5 + 1);
    for (let i = 0; i < 6; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), C.swampD);
    const bx = (v * 5 + 3) % 12 + 2, by = (v * 7 + 4) % 10 + 3;
    if (f === 1) { p.set(bx, by, C.swampL); p.set(bx + 1, by, C.swampL); }
    if (f === 2) { p.set(bx, by - 1, C.swampL); p.set(bx - 1, by, C.swampL); p.set(bx + 1, by, C.swampL); p.set(bx, by + 1, C.swampL); }
  },
  [T.FOREST_FLOOR]: (p, v) => {
    p.rect(0, 0, 16, 16, '#3f7d3a');
    const r = prand(v * 19 + 9);
    for (let i = 0; i < 8; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), i % 3 ? '#356b31' : '#6a8a3a');
  },
  [T.STEPPING]: (p, v, f) => {
    waterBase(p, f, v);
    p.ellipse(8, 8, 5, 4, C.stoneD);
    p.ellipse(7.5, 7.4, 4.2, 3.2, C.stone);
    p.set(6, 6, C.stoneL); p.set(7, 6, C.stoneL);
  },
  [T.SHRINE_FLOOR]: (p) => {
    p.rect(0, 0, 16, 16, '#d9d6e6');
    p.hline(0, 15, 0, '#b8b4ca'); p.vline(0, 0, 15, '#b8b4ca');
    p.hline(0, 15, 8, '#c6c2d8'); p.vline(8, 0, 15, '#c6c2d8');
    p.set(4, 4, '#ffffff'); p.set(12, 12, '#ffffff');
  },
  [T.CAVE_ENTRANCE]: (p, v) => {
    p.rect(0, 0, 16, 16, C.rockD);
    p.ellipse(8, 11, 6, 8, '#120c10');
    p.ellipse(8, 12, 4.5, 7, '#000000');
    p.hline(1, 14, 15, C.rockD);
  },
  [T.STONE_PATH]: (p, v) => {
    p.rect(0, 0, 16, 16, '#a9a6a0');
    const d = '#8c8983', l = '#c4c1bb';
    p.hline(0, 15, 0, d); p.hline(0, 15, 8, d);
    p.vline(0, 0, 7, d); p.vline(8, 8, 15, d);
    p.hline(1, 6, 1, l); p.hline(9, 14, 9, l);
    if (v & 1) p.set(12, 4, d);
  },
  [T.PLAZA]: (p) => {
    p.rect(0, 0, 16, 16, '#c9bfa8');
    const d = '#ae a38b'.replace(' ', '');
    for (let i = 0; i < 16; i += 8) { p.hline(0, 15, i, '#b1a68e'); p.vline(i, 0, 15, '#b1a68e'); }
    p.set(4, 4, '#ddd3bd'); p.set(12, 12, '#ddd3bd');
  },
  [T.WALL_STONE]: (p, v, f, m) => {
    if (m & 1) {
      stoneBricks(p, C.stone, C.stoneD, C.stoneL);
      p.hline(0, 15, 15, shade(C.stoneD, -0.3));
    } else {
      p.rect(0, 0, 16, 16, '#6e6f80');
      p.rect(1, 1, 14, 14, '#7f8092');
      p.set(3, 3, '#9a9bab');
    }
  },
  [T.WALL_WOOD]: (p, v, f, m) => {
    if (m & 1) {
      p.rect(0, 0, 16, 16, C.wood);
      for (let x = 0; x < 16; x += 4) p.vline(x, 0, 15, C.woodD);
      for (let x = 1; x < 16; x += 4) p.vline(x, 0, 15, C.woodL);
      p.hline(0, 15, 15, shade(C.woodD, -0.3));
      p.rect(5, 4, 6, 5, '#3d5a86'); p.rect(6, 5, 4, 3, '#8fc3ff'); p.set(8, 5, '#3d5a86'); p.vline(8, 5, 7, '#3d5a86');
    } else {
      p.rect(0, 0, 16, 16, '#6b4524');
      p.rect(1, 1, 14, 14, '#7c5330');
    }
  },
  [T.FLOOR_WOOD]: (p, v) => {
    p.rect(0, 0, 16, 16, '#b88449');
    for (let y = 0; y < 16; y += 4) p.hline(0, 15, y, '#9a6b38');
    const off = (v % 2) * 6;
    p.vline(off + 3, 1, 3, '#9a6b38'); p.vline(off + 9, 5, 7, '#9a6b38'); p.vline((off + 5) % 16, 9, 11, '#9a6b38'); p.vline((off + 12) % 16, 13, 15, '#9a6b38');
  },
  [T.FLOOR_STONE]: (p, v) => {
    p.rect(0, 0, 16, 16, '#a3a3b3');
    p.rect(0, 0, 8, 8, '#afafbf'); p.rect(8, 8, 8, 8, '#afafbf');
    p.hline(0, 15, 0, '#8e8ea0'); p.vline(0, 0, 15, '#8e8ea0');
  },
  [T.DOOR]: (p) => {
    p.rect(0, 0, 16, 16, '#5b3a1e');
    p.rect(2, 1, 12, 15, '#8a5a2e');
    p.vline(8, 1, 15, '#5b3a1e');
    p.rect(2, 1, 12, 1, '#a9743f');
    p.set(6, 9, C.gold); p.set(10, 9, C.gold);
  },
  [T.COUNTER]: (p) => {
    p.rect(0, 0, 16, 16, '#b88449');
    p.rect(0, 2, 16, 12, '#8a5528');
    p.rect(0, 2, 16, 3, '#b8773a');
    p.hline(0, 15, 2, '#d49a5a');
    p.hline(0, 15, 13, '#5f3918');
  },
  [T.TABLE]: (p) => {
    p.rect(0, 0, 16, 16, '#b88449');
    p.rect(2, 3, 12, 8, '#a86a32'); p.hline(2, 13, 3, '#c98b4c');
    p.rect(3, 11, 2, 4, '#6b4220'); p.rect(11, 11, 2, 4, '#6b4220');
    p.rect(6, 5, 4, 3, '#f0f0f0'); p.set(7, 5, '#d64d4d');
  },
  [T.CHAIR]: (p, v) => {
    painters[T.FLOOR_WOOD](p, v);
    p.rect(4, 6, 8, 6, '#7c4a24'); p.hline(4, 11, 6, '#9c6334'); p.rect(4, 12, 2, 3, '#5b3418'); p.rect(10, 12, 2, 3, '#5b3418');
  },
  [T.BED]: (p) => {
    p.rect(0, 0, 16, 16, '#b88449');
    p.rect(1, 0, 14, 16, '#6b4220');
    p.rect(2, 1, 12, 14, '#f4f4f8');
    p.rect(3, 2, 10, 4, '#ffffff'); p.hline(3, 12, 5, '#d8d8e8');
    p.rect(2, 7, 12, 8, '#d6504e'); p.hline(2, 13, 7, '#ef7472'); p.hline(2, 13, 14, '#a83a38');
  },
  [T.SHELF]: (p) => {
    p.rect(0, 0, 16, 16, '#6b4220');
    p.rect(1, 1, 14, 14, '#8a5528');
    p.hline(1, 14, 7, '#5b3418'); p.hline(1, 14, 14, '#5b3418');
    p.rect(2, 3, 3, 4, '#5ba4d6'); p.rect(6, 4, 3, 3, '#e0b84c'); p.rect(10, 3, 3, 4, '#c85a8a');
    p.rect(3, 10, 3, 4, '#7dc46a'); p.rect(8, 9, 5, 5, '#c89358');
  },
  [T.POT]: (p, v) => {
    painters[T.FLOOR_WOOD](p, v);
    p.ellipse(8, 10, 5, 5, '#8c4a24');
    p.ellipse(8, 9.5, 4.2, 4.2, '#b8683a');
    p.rect(6, 3, 4, 3, '#8c4a24'); p.hline(5, 10, 3, '#a85a30');
    p.set(6, 8, '#d88a5a'); p.set(6, 9, '#d88a5a');
  },
  [T.BARREL]: (p, v) => {
    painters[T.FLOOR_WOOD](p, v);
    p.rect(3, 2, 10, 13, '#7a4a22');
    p.rect(4, 2, 8, 13, '#9a6232');
    p.hline(3, 12, 5, '#4a4a4a'); p.hline(3, 12, 11, '#4a4a4a');
    p.ellipse(8, 3, 4.5, 1.6, '#b87a42');
  },
  [T.WELL]: (p, v, f, m) => {
    // 砂ばくの 村では 砂の 上（mask 2。tiles-ch4.js の ch4Mask）
    (m & 2 ? desertBase : grassBase)(p, v, 41);
    p.ellipse(8, 9, 7, 6, C.stoneD);
    p.ellipse(8, 8.5, 6, 5, C.stone);
    p.ellipse(8, 8.5, 3.8, 3, '#1c3d6e');
    p.set(6, 7, '#3c6eae');
  },
  [T.FOUNTAIN]: (p, v, f) => {
    p.rect(0, 0, 16, 16, '#c9bfa8');
    p.rect(0, 0, 16, 16, C.stone);
    p.rect(1, 1, 14, 14, C.water);
    p.rect(1, 1, 14, 1, C.stoneL);
    const wy = 3 + f;
    p.set(7, wy, C.foam); p.set(8, wy + 2, C.foam); p.set(5, 8 + f, C.waterL); p.set(10, 10 - f, C.waterL);
  },
  [T.FENCE]: (p, v) => {
    grassBase(p, v, 43);
    p.hline(0, 15, 6, '#8a5a2e'); p.hline(0, 15, 10, '#8a5a2e');
    p.hline(0, 15, 5, '#b07a44');
    for (let x = 1; x < 16; x += 7) { p.rect(x, 3, 2, 11, '#7a4a22'); p.set(x, 3, '#b07a44'); }
  },
  [T.SIGN]: (p, v, f, m) => {
    // 王家のピラミッドの 中は 石の 文字ばん（mask 4。tiles-ch4.js の ch4Mask）
    if (m & 4) return paintTablet(p, v);
    (m & 2 ? desertBase : grassBase)(p, v, 47);
    p.rect(7, 8, 2, 7, '#6b4220');
    p.rect(2, 2, 12, 7, '#b8773a'); p.rect(3, 3, 10, 5, '#d49a5a');
    p.hline(4, 11, 4, '#6b4220'); p.hline(4, 9, 6, '#6b4220');
  },
  [T.STATUE]: (p) => {
    p.rect(0, 0, 16, 16, '#c9bfa8');
    p.rect(3, 12, 10, 4, C.stoneD); p.hline(3, 12, 12, C.stoneL);
    p.ellipse(8, 3.5, 2.5, 2.5, C.stone);
    p.rect(5, 6, 6, 6, C.stone); p.vline(12, 1, 11, C.stoneL); p.set(12, 0, C.stoneL);
    p.set(7, 3, C.stoneD); p.set(9, 3, C.stoneD);
  },
  [T.ALTAR]: (p) => {
    p.rect(0, 0, 16, 16, '#cfcfe0');
    p.rect(1, 4, 14, 11, C.stoneD); p.rect(2, 3, 12, 3, C.stoneL);
    p.rect(3, 6, 10, 6, '#6a4aa8'); p.hline(3, 12, 6, C.gold); p.set(8, 9, C.gold);
  },
  [T.STAR_ALTAR]: (p) => {
    p.rect(0, 0, 16, 16, '#c9bfa8');
    p.rect(1, 6, 14, 10, C.stoneD); p.rect(2, 5, 12, 3, C.stoneL); p.hline(2, 13, 9, '#6d6f86');
    p.set(5, 11, C.gold); p.set(10, 11, C.gold);
  },
  [T.CARPET]: (p) => {
    p.rect(0, 0, 16, 16, '#b8343a');
    p.vline(1, 0, 15, C.gold); p.vline(14, 0, 15, C.gold);
    p.set(8, 4, '#e0575c'); p.set(8, 12, '#e0575c');
  },
  [T.LAMP]: (p, v, f) => {
    p.rect(0, 0, 16, 16, '#c9bfa8');
    p.rect(7, 5, 2, 10, '#3b3b48'); p.rect(5, 14, 6, 2, '#3b3b48');
    p.rect(5, 1, 6, 5, '#3b3b48'); p.rect(6, 2, 4, 3, f === 1 ? '#fff4b0' : '#ffd66b');
  },
  [T.HEDGE]: (p, v) => {
    grassBase(p, v, 53);
    p.ellipse(8, 9, 7.5, 6, '#2d7a35');
    p.ellipse(7, 8, 5.5, 4, '#3f9747');
    p.set(5, 6, '#5bb563'); p.set(10, 9, '#5bb563');
  },
  [T.FIREPLACE]: (p, v, f) => {
    stoneBricks(p, '#8a7f76', '#655c55', '#a89d93', true);
    p.rect(3, 6, 10, 9, '#1a1010');
    const fl = ['#ff7a2a', '#ffb13a', '#ffe07a'];
    p.rect(5, 10 - f, 6, 5 + f, fl[0]); p.rect(6, 11 - f, 4, 4 + f, fl[1]); p.rect(7, 12, 2, 3, fl[2]);
  },
  [T.BOOKSHELF]: (p) => {
    p.rect(0, 0, 16, 16, '#5b3418');
    p.rect(1, 1, 14, 14, '#7a4a22');
    p.hline(1, 14, 8, '#4a2a12');
    const cols = ['#c84a4a', '#4a7ac8', '#e0b84c', '#5aa85a', '#9a5ac8', '#e08a4a'];
    for (let i = 0; i < 6; i++) { p.rect(2 + i * 2, 2, 2, 6, cols[i]); p.rect(2 + ((i * 3) % 12), 10, 2, 5, cols[(i + 2) % 6]); }
  },
  [T.CRATE]: (p, v) => {
    painters[T.FLOOR_WOOD](p, v);
    p.rect(2, 3, 12, 12, '#9a6a36'); p.rect(2, 3, 12, 1, '#c08a4a');
    p.hline(2, 13, 9, '#6b4a22'); p.vline(2, 3, 14, '#6b4a22'); p.vline(13, 3, 14, '#6b4a22');
    for (let i = 0; i < 12; i++) p.set(2 + i, 3 + i, '#6b4a22');
  },
  [T.TOWN_FLOWERS]: (p, v) => {
    p.rect(0, 0, 16, 16, '#7a5230');
    p.rect(0, 0, 16, 2, '#8a8a8a');
    const r = prand(v * 13 + 5);
    const cols = ['#f25f5c', '#ffe066', '#f7a1c4', '#ffffff'];
    for (let i = 0; i < 6; i++) {
      const x = 1 + Math.floor(r() * 14), y = 4 + Math.floor(r() * 10);
      p.set(x, y + 1, '#3f8a3a'); p.set(x, y, cols[i % 4]);
    }
  },
  [T.STAIRS_DOWN]: (p) => {
    p.rect(0, 0, 16, 16, '#18131a');
    for (let i = 0; i < 4; i++) { p.rect(1 + i, 2 + i * 3, 14 - i * 2, 2, C.stone); p.hline(1 + i, 14 - i, 2 + i * 3, C.stoneL); }
  },
  [T.STAIRS_UP]: (p) => {
    p.rect(0, 0, 16, 16, C.cave);
    for (let i = 0; i < 4; i++) { p.rect(4 - i, 2 + i * 3, 8 + i * 2, 2, C.stoneL); p.hline(4 - i, 11 + i, 3 + i * 3, C.stoneD); }
  },
  [T.CAVE_FLOOR]: (p, v) => {
    p.rect(0, 0, 16, 16, C.cave);
    const r = prand(v * 23 + 1);
    for (let i = 0; i < 7; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), i % 2 ? C.caveD : C.caveL);
  },
  [T.CAVE_WALL]: (p, v, f, m) => {
    if (m & 1) {
      p.rect(0, 0, 16, 16, C.caveWallL);
      const r = prand(v * 29 + 7);
      for (let y = 2; y < 16; y += 4) p.hline(0, 15, y, C.caveWall);
      for (let i = 0; i < 5; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), '#5f4f42');
      p.hline(0, 15, 15, '#1a1412');
    } else {
      p.rect(0, 0, 16, 16, '#1d1714');
      const r = prand(v * 31 + 3);
      for (let i = 0; i < 4; i++) p.set(Math.floor(r() * 16), Math.floor(r() * 16), '#2e2520');
    }
  },
  [T.CAVE_WATER]: (p, v, f) => {
    p.rect(0, 0, 16, 16, '#1f3f6e');
    const off = (f * 5 + v * 3) % 16;
    p.hline(off % 13, off % 13 + 3, 5, '#3a6aa8'); p.hline((off + 7) % 13, (off + 7) % 13 + 2, 11, '#3a6aa8');
  },
  [T.CRYSTAL]: (p, v, f) => {
    painters[T.CAVE_FLOOR](p, v);
    const c1 = '#7d6af0', c2 = '#b8a8ff', c3 = '#ffffff';
    p.rect(6, 3, 3, 11, c1); p.rect(3, 7, 3, 7, c1); p.rect(10, 6, 3, 8, c1);
    p.vline(7, 3, 12, c2); p.vline(4, 7, 12, c2); p.vline(11, 6, 12, c2);
    if (f === 1) p.set(7, 4, c3);
    if (f === 2) p.set(11, 7, c3);
  },
  [T.TORCH]: (p, v, f) => {
    painters[T.CAVE_WALL](p, v, 0, 1);
    p.rect(7, 8, 2, 6, '#6b4220');
    const fl = [['#ff7a2a', '#ffd66b'], ['#ff9a3a', '#fff0a0'], ['#ff6a1a', '#ffc85a']][f % 3];
    p.rect(6, 4 - (f % 2), 4, 4 + (f % 2), fl[0]);
    p.rect(7, 5, 2, 3, fl[1]);
  },
  [T.PILLAR]: (p, v) => {
    painters[T.CAVE_FLOOR](p, v);
    p.rect(4, 0, 8, 16, C.stoneD); p.rect(5, 0, 5, 16, C.stone); p.vline(6, 0, 15, C.stoneL);
    p.rect(3, 13, 10, 3, C.stoneD);
  },
  [T.LOCKED_DOOR]: (p) => {
    p.rect(0, 0, 16, 16, '#3a3a48');
    p.rect(1, 0, 14, 16, '#5a5a6e');
    for (let x = 3; x < 14; x += 4) p.vline(x, 0, 15, '#44445a');
    p.hline(1, 14, 4, '#77778e'); p.hline(1, 14, 11, '#77778e');
    p.rect(6, 6, 4, 4, C.gold); p.set(7, 8, '#3a2a10'); p.set(8, 8, '#3a2a10');
  },
  [T.RUBBLE]: (p, v) => {
    painters[T.CAVE_FLOOR](p, v);
    p.ellipse(5, 10, 2.5, 2, C.caveL); p.ellipse(11, 6, 2, 1.6, C.caveL); p.set(9, 12, '#7a6a5a');
  },
  [T.BOSS_FLOOR]: (p, v) => {
    p.rect(0, 0, 16, 16, '#3c3048');
    p.hline(0, 15, 0, '#2c2238'); p.vline(0, 0, 15, '#2c2238');
    if ((v & 3) === 0) { p.set(7, 7, '#8a5ac8'); p.set(8, 8, '#8a5ac8'); p.set(7, 8, '#6a4aa0'); }
  },
  [T.CAVE_BRIDGE]: (p, v, f) => {
    painters[T.CAVE_WATER](p, v, f);
    p.rect(0, 1, 16, 14, '#7a5230');
    for (let x = 0; x < 16; x += 4) p.vline(x, 1, 14, '#5a3a1e');
  },
  [T.PIER]: (p, v, f) => {
    waterBase(p, f, v);
    p.rect(2, 0, 12, 16, C.wood);
    for (let y = 0; y < 16; y += 4) p.hline(2, 13, y, C.woodD);
    p.vline(2, 0, 15, C.woodL);
  },
  [T.WHIRLPOOL]: (p, v, f) => {
    // 嵐の うず（くらい 海に しろい うずまき）
    p.rect(0, 0, 16, 16, '#1a3470');
    const rot = f * 2.1 + v * 1.3;
    for (let i = 0; i < 28; i++) {
      const a = rot + i * 0.42, r = 0.8 + i * 0.25;
      p.set(Math.round(7.5 + Math.cos(a) * r), Math.round(7.5 + Math.sin(a) * r * 0.8), i % 3 === 0 ? '#ffffff' : '#8fb4f0');
    }
    p.rect(7, 7, 2, 2, '#0c1c44');
  },
  [T.RUBBLE_WALL]: (p, v) => {
    grassBase(p, v, 61);
    p.ellipse(5, 10, 5, 4.5, C.rockD); p.ellipse(11, 9, 5, 5, C.rock); p.ellipse(8, 5, 4, 3.5, C.rockL);
  },
};

// 第3章の タイル（雪・氷・ようがん・鉱山・神殿。render/tiles-ch3.js）
Object.assign(painters, CH3_PAINTERS);
// 第4章の タイル（砂ばく・砂丘・砂岩・ヤシ・サボテン・日干しれんが・砂嵐・古井戸・かれた地下水路。render/tiles-ch4.js・tiles-canal.js）
Object.assign(painters, CH4_PAINTERS);
// 第4章 Step 4（王家のピラミッド・オベリスク・歌の ボタン・流れる 砂 など。render/tiles-pyramid.js）
Object.assign(painters, PYRAMID_PAINTERS);
// 第5章「星の塔」（render/tiles-tower.js）
Object.assign(painters, TOWER_PAINTERS);
// 第5章 Step 3・4「クモイ地方」「しずみゆく島の古い神殿」（render/tiles-kumoi.js）
Object.assign(painters, KUMOI_PAINTERS);
// 第5章 Step 5「ノクトの思い出の迷宮」「星読みの里」（render/tiles-memory.js）
Object.assign(painters, MEMORY_PAINTERS);
// 第5章 Step 6・7「大地の神殿」と 根の島（render/tiles-earth.js）
Object.assign(painters, EARTH_PAINTERS);
// 第5章 Step 8「影の城」（render/tiles-castle.js）
Object.assign(painters, CASTLE_PAINTERS);
// 第5章 Step 9「星のない広間」（render/tiles-top.js）
Object.assign(painters, TOP_PAINTERS);
// 第142回 T: 宝の地図の 階段（render/tiles-tmap.js）
Object.assign(painters, TMAP_PAINTERS);
// 第6章 Step 1・2「時の砂時計」（render/tiles-ch6.js）
Object.assign(painters, CH6_PAINTERS);
// ピラミッドの 中の かがり火は 金色の 台（mask 4。tiles-ch4.js の ch4Mask）
for (const [id, lit] of [[T.BRAZIER, false], [T.BRAZIER_LIT, true]]) {
  const base = painters[id];
  painters[id] = (p, v, f, m) => (m & 4 ? paintPyrBrazier(p, v, f, lit) : base(p, v, f, m));
}
// ピラミッドの 中の レバーは 砂岩の 台（mask 4。地下水路の レバーは mask の CANAL_CTX で べつの え）
for (const [id, on] of [[T.LEVER, false], [T.LEVER_ON, true]]) {
  const base = painters[id];
  painters[id] = (p, v, f, m) => (m & 4 && !(m & CANAL_CTX) ? paintPyrLever(p, v, on) : base(p, v, f, m));
}
// 地下水路の まわりの たいまつ・レバー・かいだん・柱・がれき・ボスの ゆかは、水路の え で かく（mask の CANAL_CTX）
for (const [id, canal] of Object.entries(CANAL_CTX_PAINTERS)) {
  const base = painters[id];
  painters[id] = (p, v, f, m) => (m & CANAL_CTX ? canal(p, v, f, m) : base(p, v, f, m));
}

// アニメーションする タイルの コマ数
const FRAMES = {
  [T.WATER]: 3, [T.DEEP]: 3, [T.SWAMP]: 3, [T.FOUNTAIN]: 2, [T.FIREPLACE]: 2, [T.CAVE_WATER]: 3, [T.CRYSTAL]: 3,
  [T.TORCH]: 3, [T.LAMP]: 2, [T.STEPPING]: 3, [T.BRIDGE_H]: 3, [T.BRIDGE_V]: 3, [T.BROKEN_BRIDGE]: 3, [T.CAVE_BRIDGE]: 3, [T.PIER]: 3,
  [T.WHIRLPOOL]: 3,
  ...CH3_FRAMES, ...CH4_FRAMES, ...PYRAMID_FRAMES, ...TOWER_FRAMES, ...KUMOI_FRAMES, ...MEMORY_FRAMES, ...EARTH_FRAMES, ...CASTLE_FRAMES, ...TOP_FRAMES, ...CH6_FRAMES,
};
const SPEED = { [T.TORCH]: 140, [T.FIREPLACE]: 180, [T.CRYSTAL]: 500, [T.LAMP]: 700, ...CH3_SPEED, ...CH4_SPEED, ...PYRAMID_SPEED, ...TOWER_SPEED, ...KUMOI_SPEED, ...MEMORY_SPEED, ...EARTH_SPEED, ...CASTLE_SPEED, ...TOP_SPEED, ...CH6_SPEED };

export function frameOf(id, t) {
  const n = FRAMES[id];
  if (!n) return 0;
  return Math.floor(t / (SPEED[id] || 420)) % n;
}

// タイルの え を ペインターに かく（キャンバスに する まえ。テストでも つかう）
export function paintTile(id, variant = 0, frame = 0, mask = 0) {
  const p = new Painter(TS, TS);
  (painters[id] || painters[T.VOID])(p, variant, frame, mask);
  return p;
}
for (const [id, fn] of Object.entries(STUB19B)) painters[id] ||= fn; // 第6部 第2章 第2幕: 絵の 係の タイルが 入るまでの 仮の 地面
export const hasTileArt = (id) => !!painters[id];

const cache = new Map();
// theme … 宝の洞窟の しゅるい（'ice' 'lava' 'sand' 'canal'。色だけ かえる。render/themes.js）
// variant … 0〜255（地下水路は ばしょと 流れの むき）、frame … 0〜15、mask … 0〜255
export function tileCanvas(id, variant, frame, mask, theme) {
  const key = ((id * 256 + variant) * 16 + frame) * 256 + mask;
  let c = cache.get(key);
  if (!c) {
    c = paintTile(id, variant, frame, mask).toCanvas();
    cache.set(key, c);
  }
  return theme ? themedCanvas(c, theme, partOfTile(id, mask, theme)) : c;
}

const WATERY = new Set([T.WATER, T.DEEP, T.BROKEN_BRIDGE, T.STEPPING, T.PIER, T.BRIDGE_H, T.BRIDGE_V, T.WHIRLPOOL]);
const WALLS = new Set([T.WALL_STONE, T.WALL_WOOD, T.CAVE_WALL, T.TORCH, ...CH3_WALLS, ...CH4_WALLS, ...PYRAMID_WALLS, ...TOWER_WALLS, ...KUMOI_WALLS]);

// マップごとに いちど だけ けいさん（となりの タイルで かわる みため）
export function prepareMap(map) {
  if (map._render) return map._render;
  const { w, h, tiles } = map;
  const variant = new Uint8Array(w * h);
  const mask = new Uint8Array(w * h);
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : tiles[y * w + x]);
  // 第4章: とびら（砂嵐のかべ）は ひらいた あとの タイルで つながりを 見る（砂丘が かべの 下まで つづく）
  const opened = new Map();
  for (const g of map.gates || []) if (!g.invert) opened.set(g.y * w + g.x, g.open);
  const atOpen = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? -1 : opened.get(y * w + x) ?? tiles[y * w + x]);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const t = tiles[i];
      variant[i] = Math.floor(hash2(x, y, 17) * 4);
      // 砂嵐は ばしょで もようを つなげる（4×4マスで ひとまわり）
      if (t === T.SANDSTORM) variant[i] = (x & 3) | ((y & 3) << 2);
      if (t === T.WATER || t === T.DEEP) {
        let m = 0;
        const land = (tt) => tt !== -1 && !WATERY.has(tt);
        if (land(at(x, y - 1))) m |= 1;
        if (land(at(x + 1, y))) m |= 2;
        if (land(at(x, y + 1))) m |= 4;
        if (land(at(x - 1, y))) m |= 8;
        mask[i] = m;
      } else if (WALLS.has(t)) {
        const below = at(x, y + 1);
        if (!WALLS.has(below)) mask[i] = 1;
        // 第4章: 地下水路の かべ（下が 水路・はしの かど）と 水路の かべの たいまつ
        mask[i] |= canalWallBits(t, at, x, y, map.kind !== 'dungeon');
        // 第5章「星の塔」: かべ画・星図の つづき（左右の となり。render/tiles-tower.js）
        const m5 = towerMask(t, at, x, y);
        if (m5 >= 0) mask[i] |= m5;
        variant[i] = towerVariant(t, at, x, y, variant[i]);
        // 第5章 しずみゆく島の 神殿: かべ画の つづき（render/tiles-kumoi.js）
        const mk = kumoiMask(t, at, x, y);
        if (mk >= 0) mask[i] |= mk;
        variant[i] = kumoiVariant(t, at, x, y, variant[i]);
      } else if (RAIL_TILES.has(t)) {
        // レールの つながり（北=1 東=2 南=4 西=8）
        let m = 0;
        if (RAIL_TILES.has(at(x, y - 1))) m |= 1;
        if (RAIL_TILES.has(at(x + 1, y))) m |= 2;
        if (RAIL_TILES.has(at(x, y + 1))) m |= 4;
        if (RAIL_TILES.has(at(x - 1, y))) m |= 8;
        mask[i] = m;
      } else {
        // 第4章（砂丘の つながり・砂岩の がけ・ヤシと サボテンの 下の 草地・地下水路の 岸）
        const m4 = ch4Mask(opened.get(i) ?? t, atOpen, x, y, map);
        if (m4 >= 0) mask[i] = m4 | canalBaseBits(t, at, x, y);
        // 地下水路: 水路の 中は ばしょと 流れの むき・通路は かべの かげ（とびらで 底 ⇔ 水 ⇔ せき が かわっても おなじ）
        variant[i] = canalVariant(t, at, x, y, variant[i]);
        // 砂クジラの ねどこの 砂の うず: ねどこの まん中からの ずれ（render/tiles-duna.js）
        variant[i] = whirlVariant(t, map, x, y, variant[i]);
        // 砂の底の神殿の 水鏡: 水鏡の 左上からの ずれ（render/tiles-temple.js）
        variant[i] = templeVariant(t, map, x, y, variant[i]);
        variant[i] = c14dVariant(t, x, y, c14bVariant(t, x, y, variant[i])); // 第146回: 祭りの 食卓の ごちそう
      }
    }
  }
  map._render = { variant, mask };
  c15aPrepare(map, map._render); // 第150回: 第5部の 地面（さかい目・海の 深さ・立って いる 物の 下）
  return map._render;
}

export function isAnimated(id) {
  return !!FRAMES[id];
}

export { TILE_INFO };
