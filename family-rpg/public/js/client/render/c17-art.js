// 第5部 第3章の ふつうの 魔物 9ひき（第159回）: これまでの 絵（res 4）の 代わり。こまかい 絵を ちぢめて つかう（作り方は c16d-art.js と おなじ。ボスは c17-boss-art.js）
import { addFineArt } from './c15-fine-fallback.js';
import { C17A } from './mon-fine-c17a.js';
import { C17B } from './mon-fine-c17b.js';
import { C17C, C17D } from './mon-fine-c17c.js';

const PAL = ['#f8fbfa', '#281e32', '#6eaf5a', '#e8bb8e', '#9dcdcd', '#c97e41', '#626c84', '#d8f5ae', '#ccdcf5', '#4d9b9f', '#bee790', '#f08176', '#f5d5c9', '#8b563f', '#e59a4b', '#9b95aa', '#f7f1d1', '#f7d3a4', '#f598a0', '#acb4b3', '#41476d', '#bdbecc', '#508554', '#7ec3ba', '#cddcd0', '#868587', '#d46062', '#5a3732', '#f7c362', '#dff4e4', '#b4edd8', '#7f91c3', '#bba491', '#e2dce6', '#c28f68', '#e8ebf8', '#f6b3bc', '#a27358', '#7879a7', '#a5aceb', '#665d67', '#dbaa78', '#a4d67a', '#d5c6b1', '#8bc26d', '#fbe8b4', '#c7c7e4', '#a7a6c9', '#f9f4e9', '#b2cca3', '#514a4e', '#f4ac59', '#86a49f', '#353349', '#fce190', '#facd7e'];
export const addC17Art = (ART) => addFineArt(ART, [C17A, C17B, C17C, C17D].flatMap((o) => Object.keys(o)), PAL);
