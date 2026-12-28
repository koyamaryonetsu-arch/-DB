// 第6部 第1章 第1幕: 船の 山の 突風（第173回 土地の 係が 形、しくみは 物語の 係）。画面と サーバーで 同じ 時計を つかう（now … サーバーの 時刻 ms）
//   ・1まわり: 静か → 布が 先に 動く（warn 1秒）→ 突風（gust）。道（lane）ごとに ずらす。道の 形は maps/c18a-rows.js の WIND18A
//   ・lane = { id, x, y, w, h（突風の 通る マス）, dir: 'left' | 'right', flag: { x, y }（目じるしの 布）, back: { x, y }（当たった 人が 飛ばされる、一つ 下の 足場）, off? / on?: 印（綱を 引くと 止まる／吹き始める） }
export const WIND18 = { period: 5600, warn: 1000, gust: 1300 };
export const windOn = (l, has) => !(l.off && has(l.off)) && (!l.on || has(l.on));
// 0 静か・1 布が 動く・2 突風・-1 吹かない 道
export function windAt(l, now, has) {
  if (!windOn(l, has)) return -1;
  const t = (((now + (l.at || 0)) % WIND18.period) + WIND18.period) % WIND18.period, a = WIND18.period - WIND18.warn - WIND18.gust;
  return t < a ? 0 : t < a + WIND18.warn ? 1 : 2;
}
export const inLane = (l, x, y) => x >= l.x && y >= l.y && x < l.x + l.w && y < l.y + l.h;
