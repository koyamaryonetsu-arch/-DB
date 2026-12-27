// テニス（data/tennis.js）で 遊んで いる 間、人が 立って いる 事に なって いる 小さな 部屋（画面には 出ない。famdun-side.js と 同じ 形）
import { T } from '../tiles.js';
import { TENNIS_MAPS, TENNIS_NAME } from '../data/tennis.js';

export function attachTennis(maps) {
  const W = 9, H = 9, tiles = Array.from({ length: W * H }, (_, i) => (i % W === 0 || i % W === W - 1 || i < W || i >= W * (H - 1) ? T.HEDGE : T.GRASS));
  for (const id of TENNIS_MAPS) maps[id] = {
    id, name: TENNIS_NAME, kind: 'dungeon', warpKind: 'dungeon', noEscape: true, noEscapeHint: '「やめる」で、広間へ帰れるよ', bgm: 'festival', dark: false, indoor: true, famOnly: true, w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => TENNIS_NAME, bgmAt: () => 'festival', spawnCounts: {},
  };
  return maps;
}
