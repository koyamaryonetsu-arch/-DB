// 第4部 第1章 第4幕「みなもとの約束」の とくべつな え（render/c9a-npc-art.js が まぜる。第123回 A班）
// ※ ネタバレ注意（docs/plan-part4.md の 9）
// 人は 今 ある 絵（王・手紙の 子・博士 … render/c12c-npc-art.js。ポケット団 … render/c12a-npc-art.js）
// とくべつな え: 湖の 竜（起きて いる・ねむって いる）・ポケット団が 乗った 古い ロボ（山の 3階の 中ボスの すがた）
import { Painter } from './pixel.js?v=a0bfb042960f';

export const C12D_NPC_LOOKS = {};

const DR = { d: '#1a4a5a', b: '#2a7a8a', l: '#4aa8b8', hl: '#8ad8e0', belly: '#c8e8d0', fin: '#e8c050' };
// 湖の 竜（56×48。湖から くびを 出した 青い 竜。まるい 目・頭の ひれ）
function paintDragon(f, sleep) {
  const p = new Painter(56, 48);
  const k = sleep ? 0 : f % 2;
  // 水の わ
  p.ellipse(28, 44, 24, 3, '#2a6a9a'); p.ellipse(28, 43, 20, 2, '#6ab4e0');
  // せなか（水から 出た こぶ）
  p.ellipse(10, 40, 7, 5, DR.b); p.ellipse(46, 41, 6, 4, DR.b); p.set(10, 36, DR.fin); p.set(46, 38, DR.fin);
  // くび
  const top = sleep ? 22 : 8 - k;
  p.rect(22, top + 10, 12, 42 - top - 10, DR.b); p.vline(22, top + 10, 41, DR.l); p.vline(33, top + 10, 41, DR.d);
  for (let y = top + 14; y < 41; y += 4) p.hline(25, 30, y, DR.belly);
  // 頭
  p.ellipse(28, top + 7, 11, 8, DR.b); p.ellipse(28, top + 6, 9, 6, DR.l);
  p.ellipse(28, top + 12, 7, 3.5, DR.belly); // 口の まわり
  if (sleep) {
    p.hline(21, 25, top + 6, DR.d); p.hline(31, 35, top + 6, DR.d); // とじた 目
    p.set(40, top - 2, '#ffffff'); p.set(43, top - 5, '#ffffff'); p.set(42, top - 6, '#ffffff'); // ねいきの あわ
  } else {
    p.ellipse(23, top + 5, 2.4, 2.6, '#ffffff'); p.ellipse(33, top + 5, 2.4, 2.6, '#ffffff');
    p.ellipse(23, top + 6, 1.2, 1.4, '#1a2a3a'); p.ellipse(33, top + 6, 1.2, 1.4, '#1a2a3a');
    p.hline(25, 31, top + 12, DR.d);
  }
  // 頭の ひれ（金）・ひげ
  p.vline(20, top - 2, top + 3, DR.fin); p.vline(36, top - 2, top + 3, DR.fin); p.set(19, top - 3, DR.fin); p.set(37, top - 3, DR.fin);
  p.hline(15, 19, top + 11, DR.hl); p.hline(37, 41, top + 11, DR.hl);
  return { p, oc: '#081820' };
}
// ポケット団が 乗った 古い ロボ（46×42。さびた 丸い 体・ガラスの まどに 3人・太い 足）
function paintRobo(f) {
  const p = new Painter(46, 42);
  const k = f % 2;
  p.ellipse(23, 40, 18, 1.6, '#0a0e14');
  // 足
  p.rect(10, 29, 7, 10, '#6a6458'); p.rect(29, 29, 7, 10, '#6a6458'); p.rect(8, 37, 11, 3, '#4a443a'); p.rect(27, 37, 11, 3, '#4a443a');
  // 体（さびた 茶色）
  p.ellipse(23, 20 - k, 17, 12, '#8a6a4a'); p.ellipse(23, 18 - k, 15, 9, '#a8845a');
  p.set(9, 20 - k, '#c86a3a'); p.set(36, 24 - k, '#c86a3a'); p.set(14, 28 - k, '#c86a3a'); // さび
  // ガラスの まど（3人の かげ）
  p.ellipse(23, 14 - k, 10, 6, '#a8d8f0');
  p.ellipse(17, 15 - k, 2.2, 2.2, '#e85a8a'); // むらさきの かみの 人
  p.ellipse(23, 15 - k, 2.2, 2.2, '#5a7ae8'); // 青い かみの 人
  p.ellipse(29, 16 - k, 2, 1.8, '#e8d8b0'); p.set(28, 14 - k, '#e8d8b0'); p.set(30, 14 - k, '#e8d8b0'); // ねこ
  p.ellipse(19, 11 - k, 1.5, 1, '#ffffff');
  // うで
  p.rect(1, 18 - k, 6, 4, '#6a6458'); p.rect(39, 18 - k, 6, 4, '#6a6458'); p.ellipse(3, 24 - k, 2.5, 2.5, '#4a443a'); p.ellipse(43, 24 - k, 2.5, 2.5, '#4a443a');
  // むねの P の しるし
  p.ellipse(23, 26 - k, 3, 3, '#f0c040'); p.vline(22, 24 - k, 28 - k, '#8a3a2a'); p.hline(22, 24, 24 - k, '#8a3a2a'); p.hline(22, 24, 26 - k, '#8a3a2a'); p.set(24, 25 - k, '#8a3a2a');
  return { p, oc: '#140c06' };
}

export function paintC12dSpecial(kind, dir, f) {
  switch (kind) {
    case 'c12d_dragon': return paintDragon(f, false);
    case 'c12d_dragon_sleep': return paintDragon(f, true);
    case 'c12d_robo': return paintRobo(f);
    default: return null;
  }
}
export const C12D_SPECIALS = ['c12d_dragon', 'c12d_dragon_sleep', 'c12d_robo'];
