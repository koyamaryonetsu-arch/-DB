// 第5部 第2章 第4幕（第158回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c16d・ボス）を ちぢめて つかう（作り方は c16bc-art.js と おなじ）
import { addFineArt } from './c15-fine-fallback.js';
import { C16D } from './mon-fine-c16d.js';
import { C16D_BOSS } from './mon-fine-c16d-boss.js';

const PAL = ['#fefeff', '#f7583d', '#499cfc', '#1c1229', '#febf78', '#a8e1fd', '#ca79a1', '#ff8c4c', '#fecfcb', '#79cbfe', '#8b5cee', '#3e1e6b', '#b8acc6', '#3969eb', '#62657e', '#eaa5bb', '#dc3937', '#d3def6', '#fff2b7', '#b0affd', '#4b82c8', '#8a95d6', '#e1f9ff', '#70b1eb', '#fef2e2', '#bfeeff', '#fee08a', '#f67b90', '#8f3a40', '#8aedc7', '#a58088', '#d0bece', '#592e42', '#8ed1f8', '#cdaca6', '#385488', '#fcc4ef', '#55d1b4', '#f694a0', '#6a6eb7', '#614c60', '#9c8fbc', '#b1c1e1', '#d7966b', '#c0fbdc', '#4588e5', '#5fa0e0', '#c25563', '#eff8fe', '#fabaca', '#fec75d', '#c794b0', '#553783', '#986c52', '#2b2a50', '#c8d1e8', '#6bbbf9', '#d56848', '#fdadab', '#e7cbbe', '#ef8db8', '#e2eafa', '#845f73', '#f8dee0', '#e6abe5', '#a3608c', '#fef3cf', '#446fa9', '#384066', '#87889e', '#80acd4', '#a19eab', '#a97edf', '#fba462', '#c85fa3', '#728ec0', '#3662cb', '#654f95', '#d78fd4', '#e3697f', '#8d8df0', '#76748f', '#f77548', '#fcf6f4', '#be3a3a', '#9cb5db', '#b3c0f3', '#449b92'];
export const addC16dArt = (ART) => addFineArt(ART, [C16D, C16D_BOSS].flatMap((o) => Object.keys(o)), PAL);
