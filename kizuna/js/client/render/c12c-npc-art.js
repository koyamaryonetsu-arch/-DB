// 第4部 第1章 第3幕「水をためる国」の とくべつな え（render/c9a-npc-art.js が まぜる。第122回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 8）
// 人（C12C_NPC_LOOKS）: 手紙の 子 ミオ・水の 国の ミズハ王・ダムを 作った 博士
// とくべつな え: あわの ロボ（ダムの 3階の 中ボスの すがた）・博士の 大きな マシン（制御室の ボスの すがた）・空とぶ カプセル
import { Painter } from './pixel.js?v=a0bfb042960f';

export const C12C_NPC_LOOKS = {
  c12c_mio: { hair: '#3a6ac8', hairStyle: 'twin', skin: 0, outfit: 'dress', cloth: '#5ab8e8', female: true, small: true },
  c12c_king: { hair: 5, hairStyle: 'short', skin: 1, outfit: 'robe', robeMain: '#2a5a9a', robeTrim: '#f2c14e', beard: true, hat: 'crown' },
  c12c_doctor: { hair: 5, hairStyle: 'bald', skin: 0, outfit: 'robe', robeMain: '#f4f4f8', robeTrim: '#8ab8d8', beard: true, glasses: true },
};

// あわの ロボ（34×34。大きな あわの 中に、まるい 青い ロボ）
function paintBubbleBot(f) {
  const p = new Painter(34, 34);
  const k = f % 2;
  p.ellipse(17, 32, 11, 1.6, '#0a1420');
  // あわ
  for (let y = 0; y < 31; y++) for (let x = 0; x < 34; x++) {
    const d = Math.hypot((x - 17) / 15, (y - 15 - k) / 15);
    if (d < 1 && d > 0.9) p.set(x, y, '#c8f0ff');
  }
  p.ellipse(10, 8 - k, 2.5, 1.5, '#ffffff');
  // ロボ（まるい 体・大きな 目・頭の ストロー）
  p.ellipse(17, 18 - k, 8, 7, '#3a8ad8'); p.ellipse(17, 17 - k, 6.5, 5.5, '#5aaaf0');
  p.ellipse(14, 16 - k, 2, 2.2, '#ffffff'); p.ellipse(20, 16 - k, 2, 2.2, '#ffffff');
  p.set(14, 16 - k, '#1a2a4a'); p.set(20, 16 - k, '#1a2a4a');
  p.hline(15, 19, 21 - k, '#1a4a7a');
  p.vline(17, 7 - k, 11 - k, '#e8c83a'); p.ellipse(17, 6 - k, 1.5, 1.5, '#f0a83a');
  // 手（あわを ふく つつ）
  p.rect(7, 19 - k, 3, 2, '#2a6ab0'); p.rect(24, 19 - k, 3, 2, '#2a6ab0'); p.ellipse(28, 20 - k, 1.4, 1.4, '#e8f8ff');
  return { p, oc: '#0a1a30' };
}
// 博士の 大きな マシン（50×44。ふとい 足・ドクロでは ない まるい 顔の 前の まど・大きな うで）
function paintMachine(f) {
  const p = new Painter(50, 44);
  const k = f % 2;
  p.ellipse(25, 42, 20, 1.8, '#0a0e14');
  // 足
  p.rect(12, 30, 7, 11, '#5a6270'); p.rect(31, 30, 7, 11, '#5a6270'); p.rect(10, 39, 11, 3, '#3a4048'); p.rect(29, 39, 11, 3, '#3a4048');
  // 体（赤い ボディ）
  p.rect(9, 12 - k, 32, 20, '#c83a3a'); p.hline(9, 40, 12 - k, '#f07070'); p.hline(9, 40, 31 - k, '#7a1a1a');
  for (const x of [12, 37]) for (const y of [15, 28]) p.set(x, y - k, '#f0c040');
  // まど（中に 水の タンク）
  p.ellipse(25, 21 - k, 8, 6, '#2a3a4a'); p.ellipse(25, 22 - k, 6.5, 4.5, '#4a9ad0'); p.hline(20, 30, 20 - k, '#8ad0f0');
  // 頭（まるい ドーム・アンテナ）
  p.ellipse(25, 8 - k, 9, 6, '#9aa0a8'); p.ellipse(25, 7 - k, 7, 4, '#c8ccd2');
  p.ellipse(21, 8 - k, 1.8, 1.8, '#f0e040'); p.ellipse(29, 8 - k, 1.8, 1.8, '#f0e040');
  p.vline(25, 0, 3 - k, '#5a6270'); p.set(25, 0, '#e84a3a');
  // うで（大きな ハサミ）
  p.rect(1, 16 - k, 8, 5, '#5a6270'); p.rect(41, 16 - k, 8, 5, '#5a6270');
  p.rect(0, 21 - k, 3, 6, '#3a4048'); p.rect(6, 21 - k, 3, 6, '#3a4048'); p.rect(41, 21 - k, 3, 6, '#3a4048'); p.rect(47, 21 - k, 3, 6, '#3a4048');
  return { p, oc: '#140608' };
}
// 空とぶ カプセル（24×26。ガラスの ドームの 中に 博士・下に プロペラ）
function paintCapsule(f) {
  const p = new Painter(24, 26);
  const k = f % 2;
  p.ellipse(12, 25, 7, 1, '#0a0e14');
  p.ellipse(12, 15, 10, 5, '#9aa0a8'); p.hline(2, 21, 15, '#c83a3a'); p.ellipse(12, 17, 8, 3, '#6a7078');
  // ドームと 博士
  p.ellipse(12, 9, 7, 7, '#a8d8f0');
  p.ellipse(12, 9, 3.5, 3.5, '#f8d8b8'); p.hline(9, 15, 6, '#f4f4f8'); p.set(8, 8, '#f4f4f8'); p.set(16, 8, '#f4f4f8');
  p.hline(10, 11, 9, '#3a3a4a'); p.hline(13, 14, 9, '#3a3a4a'); p.hline(10, 14, 12, '#f4f4f8');
  p.ellipse(8, 5, 1.5, 1, '#ffffff');
  // プロペラ
  p.vline(12, 20, 22, '#5a6270');
  if (k) p.hline(6, 18, 22, '#c8ccd2'); else p.hline(9, 15, 22, '#c8ccd2');
  return { p, oc: '#101418' };
}

export function paintC12cSpecial(kind, dir, f) {
  switch (kind) {
    case 'c12c_bubble': return paintBubbleBot(f);
    case 'c12c_machine': return paintMachine(f);
    case 'c12c_capsule': return paintCapsule(f);
    default: return null;
  }
}
export const C12C_SPECIALS = ['c12c_bubble', 'c12c_machine', 'c12c_capsule'];
