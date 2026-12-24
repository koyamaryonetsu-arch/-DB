// 第5部 第2章 第1幕（第156回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c16a.js・mon-fine-c16a-boss.js）を ちぢめて つかう（作り方は c14b-art.js）
import { addFineArt } from './c15-fine-fallback.js';
import { C16A } from './mon-fine-c16a.js';
import { C16A_BOSS } from './mon-fine-c16a-boss.js';

const PAL = ['#f9f9ff', '#1d132a', '#f89a4c', '#88c0f3', '#f6cab5', '#a1574a', '#c6dff7', '#fdc17f', '#b9b6d9', '#c87b5e', '#ffedd8', '#1f3875', '#692120', '#52959f', '#ffd893', '#fcdcc9', '#9196bc', '#8addd5', '#e2f2fe', '#d65935', '#f89896', '#619cdd', '#aed6f9', '#6d667d', '#d7d6ec', '#f3d7e0', '#824447', '#fdaf5f', '#fce9ef', '#bef4e5', '#84a7d7', '#7497ba', '#f9756c', '#ffdca8', '#cc9b8e', '#e4b69b', '#ebeaf7', '#e77836', '#ed845a', '#373858', '#3b5785', '#a7c7ea', '#d8c4d3', '#fbaa7b', '#c6cae2', '#ecfff6', '#edacc2', '#fffaf1', '#4573b4', '#d6934c', '#e4604f', '#f28641', '#552f3c', '#c6aaad', '#aca6c6', '#ebcdcb', '#53506d', '#ac8885', '#f7adaa', '#feda7b', '#a14939', '#ffedb3', '#fff1e4', '#fbdbbc', '#eff7fe', '#73c7c7', '#6980ab', '#d6ecfc', '#7c768f', '#41232c', '#9c716a', '#be5845', '#fdcda2', '#c27741', '#58698b', '#bfe4fe', '#feffff', '#8e879d', '#ffb870', '#a598ad', '#a9e8dd', '#fa8f76', '#795c5e', '#9bb6db', '#5e4651', '#c9bac4', '#743a38', '#d59e72'];
export const addC16aArt = (ART) => addFineArt(ART, [...Object.keys(C16A), ...Object.keys(C16A_BOSS)], PAL);
