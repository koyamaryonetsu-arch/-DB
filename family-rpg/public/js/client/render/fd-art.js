// 家族ダンジョン: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-fd.js）を ちぢめて つかう（作り方は c14b-art.js の addFineArt）
import { addFineArt } from './c14b-art.js';
import { FD_ART_IDS as DAY_IDS } from './mon-fine-fd.js';
import { FD4_ART } from './mon-fine-fd4.js'; // ★4
import { FD5_ART } from './mon-fine-fd5.js'; // ★5
import { MYS_GUARD } from './mon-fine-mystery.js'; // 謎解きの扉
import { MYS_TRUE } from './mon-fine-mystery2.js';

const FD_ART_IDS = [...DAY_IDS, ...Object.keys(FD4_ART), ...Object.keys(FD5_ART), ...Object.keys(MYS_GUARD), ...Object.keys(MYS_TRUE)];

const PAL = ['#ffffff', '#1a3358', '#2c5a8c', '#3f7cb4', '#5aa2d6', '#86c4ec', '#bfe2fa', '#f6e4c8', '#e2c8a8', '#fffaf0', '#f49eb2', '#ffc0cc', '#ee5c54', '#a82838', '#ff8872', '#ffd048', '#c08a18', '#fff2b8', '#2a2038', '#96344c', '#7a3a10', '#e89a30', '#e4ac66', '#c88a48', '#8c5628', '#f6cc90', '#ffe8c0', '#5a3418', '#120e1c', '#2e2640', '#443a58', '#665a7c', '#686670', '#b4b0b4', '#92202c', '#dc6a5c', '#7a4a44', '#d8b494', '#ff3a22', '#6cc862', '#2f8a3e', '#4aa0c8', '#ff8a9a', '#25263f', '#5c6088', '#ffc83a', '#a6b4ba', '#566470', '#30b8b0'];
// 森の 中での 大きさ（ドット。ふつうの 魔物は 20）。こまかい 絵（field.js の npcSprite）も、こまかい 絵を 出さない 重い 機械も 同じ 大きさ
export const fdFieldMax = (sp) => (sp.startsWith('fd_nushi') ? 34 : sp.startsWith('fd_oni') ? 42 : sp.startsWith('fd_yoru') ? 46 : sp.startsWith('fd_kuro') ? 54 : /^fd_(raiga|fuuga)/.test(sp) ? 50 : sp.startsWith('mys_') ? 48 : 20);
export function addFdArt(ART) { addFineArt(ART, FD_ART_IDS, PAL); for (const id of FD_ART_IDS) ART[id].field = fdFieldMax(id); }
