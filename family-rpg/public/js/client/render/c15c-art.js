// 第5部 第1章 第3幕（第153回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c15c.js）を ちぢめて つかう（作り方は c14b-art.js）
import { addFineArt } from './c14b-art.js';
import { C15C } from './mon-fine-c15c.js';
import { C15C_BOSS } from './mon-fine-c15c-boss.js';

const PAL = ['#ffffff', '#1b1330', '#2a1a30', '#44a8ae', '#76cec2', '#b4eed8', '#2a7e94', '#f0b844', '#ffd878', '#f6dcac', '#fff0cc', '#dc5c50', '#f48a70', '#7cb444', '#aad868', '#d8f4a0', '#548c30', '#f4a83c', '#ffcc6c', '#d07e28', '#4ca458', '#7cc868', '#b8ec90', '#2f7c48', '#7678e0', '#a4a4f8', '#d2d0ff', '#5254bc', '#d8b8e0', '#f0d8f0', '#d05c98', '#f088b4', '#ffbcd2', '#4eaae4', '#86d2f8', '#c4f0ff', '#f07044', '#ff9e70', '#54c8bc', '#90e8d4', '#6cb246', '#9cd66a', '#f0a63c', '#a4744c', '#cc9c6a', '#5aa2d8', '#8accf0', '#3a74b4', '#f494a8', '#ffc0c4', '#74d0ea', '#96344c'];
export const addC15cArt = (ART) => addFineArt(ART, [...Object.keys(C15C), ...Object.keys(C15C_BOSS)], PAL);

