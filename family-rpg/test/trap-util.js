// 時間の わな（world/traps.js）を「出て いる 間は 入らない」と 見る しらべ（無傷で 通れるか）。前は 道を ふさいで いたので、その ころの たしかめを のこす
import { isBlocked, trapGate, trapOut } from '../public/js/shared/maps/index.js';

export const trapShut = (m, x, y, has) => isBlocked(m, x, y, has) || !!trapOut(m, x, y, has);
// maps/flow.js などへ わたす 形（わなの マスを、出て いる 間は かべに した 写し）
export function strictMap(m) {
  trapGate(m, 0, 0);
  const gateAt = new Map([...m.gateAt].map(([k, g]) => [k, trapGate(m, g.x, g.y) ? { ...g, levels: [[`${g.levels[0][0]}!`, g.levels[0][1]]] } : g]));
  return Object.assign(Object.create(m), { gateAt });
}
export const strictHas = (has) => (f) => has(f.endsWith('!') ? f.slice(0, -1) : f);
