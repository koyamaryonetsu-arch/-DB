// 第6部 第1章 第3幕の 魔物 6ぴき・灯食い・ほころび: これまでの 絵（res 4）の 代わり（作り方は c18a-mon-art.js と おなじ）※ ネタバレ注意
import { addFineArt } from './c15-fine-fallback.js';
import { C18C } from './mon-fine-c18c.js';
import { C18C_BOSS } from './mon-fine-c18c-boss.js';

const PAL = ['#e3e0d6', '#dfd9cb', '#d1d7d9', '#cbcac6', '#bbcbd2', '#d0c9bb', '#e9ca9b', '#c4c3c0', '#b9bfc6', '#d4c2a7', '#e7c48f', '#bebebc', '#cec1a6', '#d0bf9d', '#b0b9c1', '#e5c07f', '#beb3a6', '#dbb77b', '#abadb0', '#91afc3', '#deac6c', '#94a9b9', '#aca89d', '#a3a4a8', '#979daa', '#bfa677', '#c4936f', '#94959b', '#7991a7', '#9d8879', '#bf8953', '#88868c', '#737d9b', '#7e808a', '#9e7f60', '#a5764e', '#67748a', '#587295', '#6d7172', '#9c6746', '#83655f', '#7d6560', '#6c5e65', '#875d44', '#465a7b', '#6c5554', '#4c4f63', '#545e48', '#644b49', '#514353', '#534046', '#52383a', '#32354f', '#291f2e'];
export const addC18cArt = (ART) => addFineArt(ART, [...Object.keys(C18C), ...Object.keys(C18C_BOSS)], PAL);
