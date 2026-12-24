// 第5部 第1章 第3幕（第153回）: 船団の 人・チクタク・大だる船の、これまでの 絵（res 4）の 代わり。c9b-art.js の addC9bArt の さいごで よぶ
import { addFineArt } from './c15-fine-fallback.js';
import { C15C_CREW } from './mon-fine-c15c-crew.js';

const PAL = ['#ffffff', '#1b1330', '#2a1a30', '#44a8ae', '#76cec2', '#b4eed8', '#2a7e94', '#f0b844', '#ffd878', '#f6dcac', '#fff0cc', '#dc5c50', '#f48a70', '#7cb444', '#aad868', '#d8f4a0', '#548c30', '#f4a83c', '#ffcc6c', '#d07e28', '#4ca458', '#7cc868', '#b8ec90', '#2f7c48', '#7678e0', '#a4a4f8', '#d2d0ff', '#5254bc', '#d8b8e0', '#f0d8f0', '#d05c98', '#f088b4', '#ffbcd2', '#4eaae4', '#86d2f8', '#c4f0ff', '#f07044', '#ff9e70', '#54c8bc', '#90e8d4', '#6cb246', '#9cd66a', '#f0a63c', '#a4744c', '#cc9c6a', '#5aa2d8', '#8accf0', '#3a74b4', '#f494a8', '#ffc0c4', '#74d0ea', '#96344c', '#2f7f92', '#e88a3a', '#f8cda6', '#8a6ad0', '#c48a54', '#8c96b0'];
export const addC15cCrewArt = (ART) => addFineArt(ART, Object.keys(C15C_CREW), PAL);
