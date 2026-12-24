// 第5部 第1章 第4幕（第154回）: 足音の 道の、骨の かげ（サーバーの 遊びと、画面の 相棒の 両方で 使う 計算 だけ）
import { BONE_POS15D as B } from './maps/c15d-rows.js';
export const SHADE15D = B.hides.map(([x, y]) => ({ x: x + 1, y: y + 1.5 })); // 骨の 板 2まいの 南がわの まん中
export const inShade15d = (s) => SHADE15D.some((q) => Math.abs(s.x - q.x) < 2.5 && s.y - q.y > -0.8 && s.y - q.y < 0.95);
