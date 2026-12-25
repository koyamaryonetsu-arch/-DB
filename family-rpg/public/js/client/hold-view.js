// 石の 上で 待って いる 仲間（大地の神殿4階・影の城3階・7階・11階・星めぐりの古道6階・時計塔5階・水の神殿6階・灯台6階）の 見え方
// ・サーバーの パーティーの 知らせ（party.hold … { name, look, job, …, map, x, y, place }。shared/world/hold.js の holdState）
// ・待って いる 間は 後ろを 歩かない・表に 出ない（サーバーが party.supports・party.guests から はずす）。ここでは 石の 上に 立たせるだけ
import { shownEquip } from '../shared/look-equip.js';
import { colorMon } from '../shared/data/variants.js';

// 今 いる 地図で 待って いる 人（{ x, y, f } ／ null）。f … field.followSprite に わたす すがた
export function holdOnMap(field) {
  const h = field.game.party?.hold;
  if (!h || h.map !== field.mapId || field.stageView) return null;
  let x = h.x + 0.5, y = h.y + 0.6;
  // たのんだ すぐ あとは 自分も 石の 上に いる: 重ならない ように、少し おくに 立つ（はなれると 石の まん中へ）
  const dx = x - field.me.x, dy = y - field.me.y, d = Math.hypot(dx, dy);
  if (d < 0.8) {
    if (d < 0.25) y = field.me.y - 0.8;
    else { x = field.me.x + (dx / d) * 0.8; y = field.me.y + (dy / d) * 0.8; }
  }
  return { x, y, f: { look: h.look, job: h.job, eq: shownEquip(h), mon: colorMon(h.species, h.color) } };
}
const sprite = (field, h) => field.followSprite('hold', h.f, 'down', false);
export function holdObj2D(field, objs, camX, camY) {
  const h = holdOnMap(field);
  if (h) objs.push({ y: h.y, who: 1, x: h.x, draw: () => field.drawAt(sprite(field, h), h.x, h.y, camX, camY) });
}
export function holdEntity3D(field, out) {
  const h = holdOnMap(field);
  if (h) out.push({ key: 'hold', canvas: sprite(field, h), x: h.x, y: h.y, anchor: h.f.mon ? 2 : undefined });
}
// 向いて いる 所（fx, fy）に いるか
export function holdFacing(field, fx, fy) {
  const h = holdOnMap(field);
  return !!h && Math.hypot(h.x - fx, h.y - 0.2 - fy) < 0.95;
}
