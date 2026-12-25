// 横から見る 冒険（data/famact.js）で 遊んで いる 間、人が 立って いる 事に なって いる 小さな 部屋（画面には 出ない）
import { T } from '../tiles.js';
import { SIDE_MAPS, SIDE_NAME } from '../data/famact.js';

export function attachSide(maps) {
  const W = 9, H = 9, tiles = Array.from({ length: W * H }, (_, i) => (i % W === 0 || i % W === W - 1 || i < W || i >= W * (H - 1) ? T.HEDGE : T.GRASS));
  for (const id of SIDE_MAPS) maps[id] = {
    id, name: SIDE_NAME, kind: 'dungeon', warpKind: 'dungeon', noEscape: true, noEscapeHint: '「やめる」で、広間へ帰れるよ', bgm: 'festival', dark: false, indoor: true, famOnly: true, w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => SIDE_NAME, bgmAt: () => 'festival', spawnCounts: {},
  };
  return maps;
}
