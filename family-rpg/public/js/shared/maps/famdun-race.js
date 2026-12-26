// レース（data/race.js）で 遊んで いる 間、人が 立って いる 事に なって いる 小さな 部屋（画面には 出ない。famdun-side.js と 同じ 形）
import { T } from '../tiles.js';
import { RACE_MAPS, RACE_NAME } from '../data/race.js';

export function attachRace(maps) {
  const W = 9, H = 9, tiles = Array.from({ length: W * H }, (_, i) => (i % W === 0 || i % W === W - 1 || i < W || i >= W * (H - 1) ? T.HEDGE : T.GRASS));
  for (const id of RACE_MAPS) maps[id] = {
    id, name: RACE_NAME, kind: 'dungeon', warpKind: 'dungeon', noEscape: true, noEscapeHint: '「やめる」で、広間へ帰れるよ', bgm: 'festival', dark: false, indoor: true, famOnly: true, w: W, h: H, tiles, gates: [], npcs: [], chests: [], signs: [], warps: [], triggers: [], actions: [], sparkles: [], roofs: [],
    zoneAt: () => 'safe:famdun', areaName: () => RACE_NAME, bgmAt: () => 'festival', spawnCounts: {},
  };
  return maps;
}
