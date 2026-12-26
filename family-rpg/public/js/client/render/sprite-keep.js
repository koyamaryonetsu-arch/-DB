// 2.5D: 使って いない「たてた え」の 板を どれから かたづけるか（field3d.js の pruneSprites）
export const SPRITE_KEEP = 120, SPRITE_OFF_MS = 10000;
// sprites … Map(名前 → { off: 出なく なった 時こく。0・なし は 出て いる })。返す: かたづける [名前, 板] の ならび（古い じゅん。のこりが keep まいに なるまで）
export function staleSprites(sprites, now, keep = SPRITE_KEEP, ms = SPRITE_OFF_MS) {
  const over = sprites.size - keep;
  if (over <= 0) return [];
  return [...sprites].filter(([, s]) => s.off && now - s.off >= ms).sort((a, b) => a[1].off - b[1].off).slice(0, over);
}
