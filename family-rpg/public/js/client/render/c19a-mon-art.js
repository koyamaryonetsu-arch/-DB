// 第6部 第2章 第1幕の 魔物 8ぴき・ねこそぎ・ながあめ: これまでの 絵（res 4）の 代わり（作り方は c18d-mon-art.js と おなじ）※ ネタバレ注意
import { addFineArt } from './c15-fine-fallback.js';
import { C19A } from './mon-fine-c19a.js';
import { C19A_BOSS } from './mon-fine-c19a-boss.js';

const PAL = ['#ffffff', '#fbf8f0', '#eee9e0', '#d6d0cc', '#b4aeb2', '#8e8a94', '#e6dece', '#cec2b2', '#aea092', '#f2d4d6', '#cc94a2', '#9c7c86', '#7a5e4a', '#5e4637', '#443127', '#2c1f18', '#c8aa82', '#a88862', '#886a4a', '#684e36', '#4a3626', '#dcb97e', '#c09558', '#7c542e', '#def0b2', '#a9d484', '#78b468', '#4f9258', '#357048', '#25523a', '#dce494', '#c0cc68', '#ecb05c', '#a0b048', '#7c8e32', '#f8d08c', '#d48c3c', '#8c4c1c', '#e8d490', '#b0944a', '#8c7234', '#c6d3de', '#a2b4c6', '#8094ac', '#637690', '#4a5a72', '#d8c4c6', '#7c5e6a', '#9cc0a6', '#729e84', '#548068', '#3e6450', '#c6e4ea', '#92c4d0', '#64a2b4', '#305a6a', '#163442', '#e0e6e2', '#929fa0', '#566468', '#d6dfe4', '#6c7b92', '#3b475e', '#2c3240', '#14161f', '#fbe68c', '#f0d060', '#d6eef6'];
const FIT = { c19a_jishi: [0.94, 0], c19a_hamaki: [0.95, 0], c19a_korogari: [0.92, 0.01], c19a_kagetori: [0.96, 0], c19a_sekitome: [0.88, 0], c19a_nagagutu: [0.95, 0], c19a_nekosogi: [0.9, 0], c19a_nagaame: [0.94, 0] };
export const addC19aArt = (ART) => addFineArt(ART, [...Object.keys(C19A), ...Object.keys(C19A_BOSS)], PAL, FIT);
