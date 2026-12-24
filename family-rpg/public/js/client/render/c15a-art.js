// 第5部 第1章 第1幕（第150回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c15a.js）を ちぢめて つかう（作り方は c14b-art.js）
import { addFineArt } from './c14b-art.js';
import { C15A } from './mon-fine-c15a.js';
import { C15A_BOSS } from './mon-fine-c15a-boss.js';

const PAL = ['#ffffff', '#1b1330', '#2a1a30', '#2c8c74', '#48b48a', '#7cd6a0', '#b8f0c0', '#f88a44', '#ffb668', '#e4c8a0', '#fffaec', '#96344c', '#f07e8c', '#48796a', '#699e86', '#96c2a2', '#c8e4c0', '#7c5262', '#a4727c', '#c8989a', '#e8c4bc', '#f49680', '#b090d8', '#d4bcf0', '#f8c850', '#ffe28a', '#cc6c80', '#ec949c', '#ffbcb8', '#f8b868', '#549cdc', '#8ac8f4', '#cc8a3c', '#eeb058', '#ffcf80', '#ffe6b4', '#acacc0', '#cfd0de', '#6076bc', '#86a0dc', '#aec4f2', '#ecb070', '#fccc94', '#6a9830', '#92c044', '#b8dc66', '#c89a68', '#f0748a', '#c09cd4', '#dcbeec', '#7cc8e8', '#cc4c36', '#f07450', '#ff9c78', '#ffc8a8', '#3c78cc', '#5a9cee', '#8cc0fc', '#c2e0ff', '#cc7c3c', '#f0a45c', '#ffc488', '#787c94', '#9a9eb2', '#bcc0ce'];
export const addC15aArt = (ART) => addFineArt(ART, [...Object.keys(C15A), ...Object.keys(C15A_BOSS)], PAL);
