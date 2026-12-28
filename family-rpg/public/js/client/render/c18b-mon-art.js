// 第6部 第1章 第2幕の 魔物 6ぴき・綱切り・声集め・荷・びん・ひびき合いの 輪: これまでの 絵（res 4）の 代わり（作り方は c18a-mon-art.js と おなじ）※ ネタバレ注意
import { addFineArt } from './c15-fine-fallback.js';
import { C18B } from './mon-fine-c18b.js';
import { C18B_BOSS } from './mon-fine-c18b-boss.js';

const PAL = ['#f3f6f4', '#f4ecd5', '#def2f3', '#e1dece', '#e4cfa5', '#ccd9d7', '#d6c39c', '#d9b48d', '#afc2c5', '#929ea7', '#a2a8a5', '#94b6aa', '#86bcd1', '#c2a463', '#bda98b', '#b9a276', '#c38c5f', '#a68b6e', '#967f5b', '#9c7f42', '#76929e', '#8b8a81', '#6f7a80', '#4e90b5', '#548a7d', '#a65f43', '#846a52', '#75613f', '#8e5c36', '#646a6d', '#695041', '#5b412f', '#2e6a95', '#4e5660', '#495469', '#544d51', '#366d5a', '#3b4357', '#323a4a', '#1f4d5d', '#4e3427', '#372924', '#232938', '#2b2019', '#1b1330', '#0b1c30', '#171b29', '#10281e', '#121a2a', '#12141f', '#1e1510', '#0f121c', '#101219', '#090b12'];
export const addC18bArt = (ART) => addFineArt(ART, [...Object.keys(C18B), ...Object.keys(C18B_BOSS)], PAL);
