// 家族ダンジョン: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-fd.js）を ちぢめて つかう（作り方は c14b-art.js の addFineArt）
import { addFineArt } from './c14b-art.js';
import { FD_ART_IDS } from './mon-fine-fd.js';

const PAL = ['#ffffff', '#1a3358', '#2c5a8c', '#3f7cb4', '#5aa2d6', '#86c4ec', '#bfe2fa', '#f6e4c8', '#e2c8a8', '#fffaf0', '#f49eb2', '#ffc0cc', '#ee5c54', '#a82838', '#ff8872', '#ffd048', '#c08a18', '#fff2b8', '#2a2038', '#96344c', '#7a3a10', '#e89a30', '#e4ac66', '#c88a48', '#8c5628', '#f6cc90', '#ffe8c0', '#5a3418', '#6cc862', '#2f8a3e', '#4aa0c8', '#ff8a9a'];
export const addFdArt = (ART) => addFineArt(ART, FD_ART_IDS, PAL);
