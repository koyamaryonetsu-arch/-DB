// 第5部 第2章 第1幕（第156回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c16a.js・mon-fine-c16a-boss.js）を ちぢめて つかう（作り方は c14b-art.js）
import { addFineArt } from './c15-fine-fallback.js';
import { C16A } from './mon-fine-c16a.js';
import { C16A_BOSS } from './mon-fine-c16a-boss.js';

const PAL = ['#f9f9ff', '#1d1228', '#f89a4c', '#88c0f3', '#f6c9b5', '#a15549', '#d7d6ec', '#fdc17f', '#aed6f9', '#c97c5e', '#ffedd8', '#1f3876', '#b9b6d9', '#594858', '#898199', '#6b2222', '#d6ecfc', '#ffd893', '#bef4e5', '#fcddc9', '#8addd4', '#ebeaf7', '#d75835', '#f89896', '#487bc3', '#65a0df', '#f3d7e1', '#7f4244', '#fdaf5f', '#c6dff7', '#a597ab', '#86a7d5', '#5b6e92', '#f9756c', '#fce9ef', '#ffdca8', '#cc9a85', '#e4b597', '#e67836', '#ed845b', '#2c284a', '#6f96be', '#a7c7ea', '#dac4ce', '#c7cae2', '#fbaa7a', '#ecfff6', '#736b82', '#edabc2', '#fffaf1', '#d79751', '#e46050', '#3d3f60', '#f28641', '#e2f2fe', '#492838', '#eececd', '#f7adaa', '#feda7b', '#9a4932', '#ffedb3', '#fff1e4', '#fbdabb', '#5a5873', '#eff7fe', '#baaabd', '#6fc9c9', '#cfada8', '#a88482', '#44231c', '#3e5986', '#a56d5f', '#be5744', '#fdcda2', '#c47942', '#bee3fe', '#a8a4c9', '#feffff', '#6d82aa', '#a9e8dd', '#5f353d', '#feb870', '#fa9076', '#7e5e60', '#9095bb', '#9ab7db', '#c7bcc9', '#7db8be'];
export const addC16aArt = (ART) => addFineArt(ART, [...Object.keys(C16A), ...Object.keys(C16A_BOSS)], PAL);
