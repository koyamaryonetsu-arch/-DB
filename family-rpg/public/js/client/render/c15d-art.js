// 第5部 第1章 第4幕（第154回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c15d.js・mon-fine-c15d-boss.js）を ちぢめて つかう（作り方は c14b-art.js）
import { addFineArt } from './c15-fine-fallback.js';
import { C15D } from './mon-fine-c15d.js';
import { C15D_BOSS } from './mon-fine-c15d-boss.js';

const PAL = ['#aba2da', '#8074bc', '#5c529a', '#86a0de', '#1b1330', '#ffc27e', '#5268b4', '#ffffff', '#dcd6f6', '#34448a', '#ff9a4e', '#342e68', '#fdeee0', '#4b4288', '#6c82bc', '#f2d096', '#f3d8c8', '#ffeabe', '#ddb6ac', '#978dcc', '#425494', '#d4e4ff', '#f2f0ff', '#675ca8', '#262250', '#c0fae8', '#ff9a6c', '#2a3672', '#dcae6e', '#6cd0ee', '#ffd2ac', '#c8f8fc', '#b8864c', '#ea6248', '#8ca2cc', '#ecba50', '#c8b4ec', '#ffa67c', '#5e74a4', '#ecd4ff', '#b04860', '#82dcc8', '#c898f4', '#96344c', '#e47a58', '#f8b088', '#c6b4a4', '#3c90e0', '#c2d2ee', '#92e0f0', '#ffd270', '#dc7484', '#40386f', '#ffe2d0', '#c44e40', '#bc3a3c', '#4a5e88', '#48b8ac', '#c49034', '#ffe0a0', '#40527e', '#c0925a', '#a0b2d2', '#ee9e8e', '#c45468', '#a8414d', '#f6ae38', '#b49eca', '#9c7040', '#4e1c26', '#d0bc68', '#2a5cc0', '#0a0d28', '#6e1e38', '#ffaaa6', '#b8ec90', '#e6bc6c', '#ccc8d8', '#7cc868', '#e48e70', '#6d524c', '#ead87c', '#4a2a18', '#f8bc9c', '#dccaca', '#ffd88c', '#483836', '#c86076'];
export const addC15dArt = (ART) => addFineArt(ART, [...Object.keys(C15D), ...Object.keys(C15D_BOSS)], PAL);
