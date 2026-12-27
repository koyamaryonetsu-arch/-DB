// たのまれごと・より道の ごほうびの 乗り物: もう 終えて いる 人に、ゲームに 入った 時 まとめて わたす（表は data/vehicles-side.js）
//   何回 入っても 2つには ならない（持って いない 物だけ）。知らせは 1回に まとめる
import { SIDE_VEHICLES, owedSideRides } from '../data/vehicles-side.js';

// わたして、知らせの 文を 返す（わたす 物が ない 時は ''）
export function giveSideRides(c) {
  const ids = owedSideRides(c);
  if (!ids.length) return '';
  c.vehicles = [...new Set([...(Array.isArray(c.vehicles) ? c.vehicles : []), ...ids])];
  const names = ids.slice(0, 2).map((id) => `「${SIDE_VEHICLES[id].name}」`).join('');
  return `前に終えたクエストのお礼に、\n${names}${ids.length > 2 ? `など、${ids.length}個の乗り物` : ''}が届いた！\n（メニューの「乗り物」で乗れる）`;
}
