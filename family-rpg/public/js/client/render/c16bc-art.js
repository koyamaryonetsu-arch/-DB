// 第5部 第2章 第2幕・第3幕（第157回）: 魔物の これまでの 絵（res 4）の 代わり。こまかい 絵（mon-fine-c16b・c16c と ボス）を ちぢめて つかう（作り方は c16a-art.js と おなじ）
import { addFineArt } from './c15-fine-fallback.js';
import { C16B } from './mon-fine-c16b.js';
import { C16B_BOSS } from './mon-fine-c16b-boss.js';
import { C16C } from './mon-fine-c16c.js';
import { C16C_BOSS } from './mon-fine-c16c-boss.js';

const PAL = ['#fcecd4', '#645470', '#ff8b4a', '#7ec2da', '#897a94', '#22172d', '#fec68f', '#bb4844', '#c8dcf4', '#fcfeff', '#f45d30', '#4a3c55', '#efd6b6', '#d47c59', '#f5a978', '#feb751', '#daf7f8', '#c1b9c9', '#d9b493', '#b88f75', '#929bd0', '#591d1c', '#4c82c4', '#936a5c', '#a2bae0', '#d44228', '#afe4ed', '#e5684d', '#fe9a64', '#ffd0a1', '#382b42', '#deb8b2', '#ffe28b', '#304d73', '#de9844', '#b68d93', '#b03026', '#766981', '#7d5759', '#4eabec', '#a65744', '#fef8ed', '#7373b1', '#fe8a34', '#6ca4d7', '#ec4b49', '#b8acef', '#cfa189', '#e8f2fc', '#f8e2c8', '#576c8d', '#a29ba9', '#8d6173', '#e7c7a6', '#bd777a', '#a47869', '#5c343b', '#fcca6e', '#6098bd', '#8299b4', '#ffeaa8', '#f0e8ec', '#c0abb0', '#832c24', '#e2d7db', '#f88268', '#684753', '#bc6951', '#d96d36', '#9cd1eb', '#fff8d1', '#fcc759', '#d8e3f7', '#bacde4', '#bd8346', '#80bbef', '#f6773e', '#2e345e', '#88473f', '#406eab', '#e1976c', '#ea5826', '#fc9f92', '#f8d1ae', '#d5c9cc', '#584b64', '#9c7f89', '#cc3041'];
export const addC16bcArt = (ART) => addFineArt(ART, [C16B, C16B_BOSS, C16C, C16C_BOSS].flatMap((o) => Object.keys(o)), PAL);
