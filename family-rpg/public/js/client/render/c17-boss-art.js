// 第5部 第3章の ボス 4体（第159回）: これまでの 絵（res 4）の 代わり。こまかい 絵を ちぢめて つかう（作り方は c16d-art.js と おなじ。ふつうの 魔物は べつの ファイルで）
import { addFineArt } from './c15-fine-fallback.js';
import { C17A_BOSS } from './mon-fine-c17a-boss.js';
import { C17B_BOSS } from './mon-fine-c17b-boss.js';
import { C17C_BOSS } from './mon-fine-c17c-boss.js';
import { C17D_BOSS } from './mon-fine-c17d-boss.js';

const PAL = ['#f6faf9', '#29233a', '#c1a487', '#c5e9a5', '#7ca1cb', '#538958', '#f0ddc0', '#aecbe8', '#a4b892', '#ccbba5', '#98434f', '#95795f', '#415b8e', '#9ea7ae', '#c4d0ce', '#dfeef2', '#689a64', '#8095a1', '#f6cf64', '#ddf4b8', '#c2d771', '#5272a4', '#f6e692', '#efcfa2', '#4b454c', '#e7b980', '#f3927f', '#b0de92', '#bc8e5c', '#9db15b', '#86c2f2', '#9fdad1', '#b46972', '#765c4f', '#e2a8aa', '#d8dedf', '#c1eee3', '#636a77', '#f9f1c8', '#426e4f', '#b0bdc2', '#767f8b', '#94b4da', '#f7f1e1', '#9f9284', '#6087bc', '#70263d', '#efc3c7', '#dda659', '#363449', '#91b9bd', '#72ae6b', '#c2dcf3', '#97d17e', '#86bb77', '#4a5066'];
export const addC17BossArt = (ART) => addFineArt(ART, [C17A_BOSS, C17B_BOSS, C17C_BOSS, C17D_BOSS].flatMap((o) => Object.keys(o)), PAL);
