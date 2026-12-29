// 第6部 第1章 第4幕の 魔物 6ぴき・借り巣・息づまり・大息づまり: これまでの 絵（res 4）の 代わり（作り方は c18a-mon-art.js と おなじ）※ ネタバレ注意
import { addFineArt } from './c15-fine-fallback.js';
import { C18D } from './mon-fine-c18d.js';
import { C18D_BOSS } from './mon-fine-c18d-boss.js';

const PAL = ['#fbfcf4', '#eceee2', '#e2e7db', '#d4d7c8', '#c2c9be', '#e4e8e6', '#ccd3d4', '#aeb6bc', '#9ea59e', '#8c949c', '#787e7a', '#565a58', '#e6ddd0', '#cfc3b6', '#aea094', '#8c7f74', '#e9c896', '#d0a46c', '#b2834e', '#a97d4c', '#8e6238', '#8a6038', '#6a4628', '#4c301c', '#b8987a', '#96775c', '#735844', '#543f30', '#3a2a20', '#433731', '#2e2522', '#1e1816', '#141118', '#0c0a10', '#c0d68c', '#9ab864', '#769648', '#567434', '#3c5426', '#a4c0b0', '#82a292', '#648274', '#e8da88', '#b09c3c', '#d69452', '#925428', '#e8bc94', '#b07858', '#9d94bc', '#746a98', '#554c78', '#3d3659', '#2a2540', '#f6c464', '#f4dc8c', '#b0486a', '#9a667a', '#76465e', '#583048', '#827a97', '#5f5873', '#ffecbc'];
const FIT = { c18d_eda: [0.92, -0.027], c18d_hane: [0.93, 0.015], c18d_kara: [0.95, 0], c18d_hazure: [0.91, 0], c18d_karisu: [0.9, 0.01], c18d_nenrin: [0.97, 0], c18d_ikizumari: [0.98, 0], c18d_ooiki: [0.98, 0] }; // 枝先・尾・くちばしが わくの 外まで のびる 物（c15-fine-fallback.js の fit）
export const addC18dArt = (ART) => {
  addFineArt(ART, [...Object.keys(C18D), ...Object.keys(C18D_BOSS)], PAL, FIT);
  for (const id of Object.keys(C18D_BOSS)) if (id.startsWith('c18d_ooiki')) ART[id].fade = [[0.09, 0], [0.26, 1]]; // 上から 垂れた 根と 布は、上へ うすく 消える
};
