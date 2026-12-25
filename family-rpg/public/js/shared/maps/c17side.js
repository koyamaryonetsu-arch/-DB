// 第5部 第3章の より道（第159回）の 地図の 物: 野営地の 風鈴（風鈴合わせ a29 で 作った ふしが 鳴る）※ ネタバレ注意
//   入口の 人（風鈴係の ロボ・札ふきの ロボ）は data/quests-c17.js の 表から 立つ。遊びの 物（鳴る 葉・影）は world/qv-scenes-c17side.js が 出す
import { npc, after } from './c16-kit.js';
import { PART5_C17A_OPEN } from './c17a-flags.js';

export const CHIME17 = { map: 'c15a_beach', x: 41, y: 37 }; // 立て札と テントの 間
export function attachC17Side(maps, open = PART5_C17A_OPEN) {
  const m = maps[CHIME17.map]; if (!open || !m) return;
  m.npcs.push(npc('c17s_chime', '葉っぱの風鈴', [CHIME17.x, CHIME17.y], 'c17sx_chime', 'c17s_chime', { dir: 'down', show: after('qa29d') }));
}
