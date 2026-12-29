// 第3部 第1章 第1幕「星ふるえの夜」の 人の え と とくべつな え（render/c8r-npc-art.js が まぜる）
// ※ ネタバレ注意（docs/plan-part3.md の 9）
// 人（C9A_NPC_LOOKS）: 第1部の 仲間（ガルド・ミーナ・ポポロ・リン・ティナ。酒場の 仲間と 同じ 色）・3人組（キラジョ・ボヤッチ・ズラッカ）・
//   かけら買いの スズ・村の 子ども ラン
// とくべつな え（paintC9aSpecial）: 星の子 スピカ（小さな 光る 子。フィールドの 連れと くぼ地の 子。コマで 光が またたく）・
//   石の ふくろう ホシモリ（ためしの 場面。24×24）・光る 道しるべ（ささやきの森の 入口）
import { Painter } from './pixel.js';
// 第91回 A班: 第3部 第1章 第2幕の 人の え（render/c9b-npc-art.js。ここで まぜる）
import { C9B_NPC_LOOKS, paintC9bSpecial, C9B_SPECIALS } from './c9b-npc-art.js';
// 第92回 A班: 第3部 第1章 第3幕の とくべつな え（render/c9c-npc-art.js。ここで まぜる）
import { paintC9cSpecial, C9C_SPECIALS } from './c9c-npc-art.js';
// 第93回 A班: 第3部 第1章 第4幕の とくべつな え（render/c9d-npc-art.js）
import { paintC9dSpecial, C9D_SPECIALS } from './c9d-npc-art.js';
// 第94回 A班: 第3部 第2章 第1幕の とくべつな え（render/c10a-npc-art.js）
import { paintC10aSpecial, C10A_SPECIALS } from './c10a-npc-art.js';
// 第95回 A班: 第3部 第2章 第2幕の とくべつな え（render/c10b-npc-art.js）
import { paintC10bSpecial, C10B_SPECIALS } from './c10b-npc-art.js';
import { paintC10cSpecial, C10C_SPECIALS } from './c10c-npc-art.js';
// 第99回 A班: 第3部 第2章 第4幕（render/c10d-npc-art.js）
import { paintC10dSpecial, C10D_SPECIALS } from './c10d-npc-art.js';
// 第100回 A班: 第3部 第3章 第1幕（render/c11a-npc-art.js）
import { paintC11aSpecial, C11A_SPECIALS, C11A_NPC_LOOKS } from './c11a-npc-art.js';
// 第102回 A班: 第3部 第3章 第2幕（render/c11b-npc-art.js）
import { paintC11bSpecial, C11B_SPECIALS, C11B_NPC_LOOKS } from './c11b-npc-art.js';
// 第103回 A班: 第3部 第3章 第3幕（render/c11c-npc-art.js）
import { paintC11cSpecial, C11C_SPECIALS } from './c11c-npc-art.js';
// 第104回 A班: 第3部 第3章 第4幕（render/c11d-npc-art.js）
import { paintC11dSpecial, C11D_SPECIALS } from './c11d-npc-art.js';
// 第120回 A班: 第4部 第1章 第1幕（render/c12a-npc-art.js）
import { paintC12aSpecial, C12A_SPECIALS, C12A_NPC_LOOKS } from './c12a-npc-art.js';
// 第121回 A班: 第4部 第1章 第2幕（render/c12b-npc-art.js）
import { paintC12bSpecial, C12B_SPECIALS, C12B_NPC_LOOKS } from './c12b-npc-art.js';
// 第122回 A班: 第4部 第1章 第3幕（render/c12c-npc-art.js）
import { paintC12cSpecial, C12C_SPECIALS, C12C_NPC_LOOKS } from './c12c-npc-art.js';
// 第123回 A班: 第4部 第1章 第4幕（render/c12d-npc-art.js）
import { paintC12dSpecial, C12D_SPECIALS, C12D_NPC_LOOKS } from './c12d-npc-art.js';
// 第124回 A班: 第4部 第2章 第1幕（render/c13a-npc-art.js）
import { paintC13aSpecial, C13A_SPECIALS, C13A_NPC_LOOKS } from './c13a-npc-art.js';
// 第125回 A班: 第4部 第2章 第2幕（render/c13b-npc-art.js）
import { paintC13bSpecial, C13B_SPECIALS, C13B_NPC_LOOKS } from './c13b-npc-art.js';
// 第126回 A班: 第4部 第2章 第3幕（render/c13c-npc-art.js）
import { paintC13cSpecial, C13C_SPECIALS, C13C_NPC_LOOKS } from './c13c-npc-art.js';
// 第127回 A班: 第4部 第2章 第4幕（render/c13d-npc-art.js）
import { paintC13dSpecial, C13D_SPECIALS, C13D_NPC_LOOKS } from './c13d-npc-art.js';
// 第140回 C: 第4部 第3章 第1幕（render/c14a-npc-art.js。はじめから こまかい 絵）
import { paintC14aSpecial, C14A_SPECIALS } from './c14a-npc-art.js';
// 第140回 A班: 第4部 第3章 第1幕の A班の 分（render/c14a-npc-x.js）
import { paintC14axSpecial, C14AX_SPECIALS } from './c14a-npc-x.js';
// 第146回 A班: 第4部 第3章 第2幕の A班の 分（render/c14b-npc-x.js）
import { paintC14bxSpecial, C14BX_SPECIALS } from './c14b-npc-x.js';
import { paintC14dxSpecial, C14DX_SPECIALS } from './c14d-npc-x.js'; // 第148回 A役
import { paintC15dSpecial, C15D_SPECIALS } from './c15d-npc-art.js'; // 第154回 第5部 第4幕（王の 卵・魚・大きな 骨）
// 第147回 A役: 第4部 第3章 第3幕の A役の 分（render/c14c-npc-x.js）
import { paintC14cxSpecial, C14CX_SPECIALS } from './c14c-npc-x.js';
import { paintC15axSpecial, C15AX_SPECIALS } from './c15ax-npc-art.js'; // 第150回: 第5部 第1章 第1幕の 物語の 係の 分（発見帳・小物）
import { paintC15cSpecial, C15C_SPECIALS } from './c15c-npc-art.js'; // 第153回 第3幕（ドンドコ村の 人・太鼓の 合図）
import { paintC16aSpecial, C16A_SPECIALS } from './c16a-npc-art.js'; // 第156回 第5部 第2章 第1幕（湯に つかる 竜・境目で 寝る 小さな 竜）
import { paintC16sideSpecial, C16SIDE_SPECIALS } from './c16side-art.js'; // 第158回 第5部 第2章の より道
import { paintC16bcSpecial, C16BC_SPECIALS } from './c16bc-npc-art.js'; // 第157回 第5部 第2章 第2幕・第3幕（火を ともす 竜・よう岩ガメ・毛の 竜）
import { paintC17bxSpecial, C17BX_SPECIALS, C17BX_HIDDEN } from './c17bx-npc-art.js'; // 第159回 第3章 第2幕（船の 小物。仮の 形）
import { paintC17dxSpecial, C17DX_SPECIALS } from './c17dx-npc-art.js'; // 第159回 第3章 第4幕（星の 甲板）
import { paintC17cxSpecial, C17CX_SPECIALS } from './c17cx-npc-art.js'; // 第159回 第3章 第3幕（浮いた 物。仮の 形）
import { paintC17sideSpecial, C17SIDE_SPECIALS } from './c17side-art.js'; // 第159回 第3章の より道
import { paintC17xSpecial, C17X_SPECIALS, C17X_HIDDEN } from './c17x-npc-art.js'; // 第159回 第3章 第1幕（卵番・ねむる ロボット。仮の 形）
import { paintC16xSpecial, C16X_SPECIALS } from './c16x-npc-art.js'; // 第157回 第2章 第2幕・第3幕の 遊びの 物
import { paintC15dxSpecial, C15DX_SPECIALS, C15DX_HIDDEN } from './c15dx-npc-art.js'; // 第154回 第4幕の 遊びの 小物
import { paintC15cxSpecial, C15CX_SPECIALS } from './c15cx-npc-art.js'; // 第153回 第3幕の 遊びの 小物
import { paintC15bxSpecial, C15BX_SPECIALS, C15BX_HIDDEN } from './c15bx-npc-art.js'; // 第151回 第2幕
import { paintC15cCrew, C15C_CREW_SPECIALS } from './c15c-crew-art.js'; // 第153回 第5部 第1章 第3幕（船団の 人・チクタク）
import { paintC14cSpecial, C14C_SPECIALS } from './c14c-npc-art.js'; // 第147回 第3幕（今の 王・小さな 光・食卓の 小物）
import { paintC14bSpecial, C14B_SPECIALS } from './c14b-npc-art.js'; // 第146回 第2幕（祭りの 人・4人の 子・ガリガン）
import { paintC18aSpecial, C18A_SPECIALS } from './c18a-npc-art.js'; // 第6部 第1章 第1幕の 人
import { paintC18bSpecial, C18B_SPECIALS } from './c18b-npc-art.js'; // 第6部 第1章 第2幕の 人
import { paintC18cSpecial, C18C_SPECIALS } from './c18c-towa-art.js'; // 第6部 第1章 第3幕の 帆守り頭
import { paintC18cFolk, C18C_FOLK } from './c18c-folk-art.js'; // 第3幕の 船の 人・待つ 人・町の 人
import { paintC18dPeople, C18D_PEOPLE } from './c18d-people.js'; // 第4幕の 人の 動き
import { paintC19aPeople, C19A_PEOPLE } from './c19a-people.js'; // 第2章 第1幕の 人たち
import { paintC19bPeople, C19B_PEOPLE } from './c19b-people.js'; // 第2章 第2幕の 人たち
import { paintC18dBird, C18D_BIRDS } from './c18d-fuura-art.js'; // 第4幕の 白い 大鳥・小さな 1羽
import { paintC15aSpecial, C15A_SPECIALS } from './c15a-npc-art.js'; // 第150回 第5部（相棒・ドンドコ族・チズ）


export const C9A_NPC_LOOKS = {
  c9a_gard: { hair: 3, hairStyle: 'short', skin: 1, outfit: 'armor', cloth: '#7a5a3a' },
  c9a_mina: { hair: 1, hairStyle: 'long', skin: 0, outfit: 'robe', robeMain: '#f4f2fa', robeTrim: '#3f7fd0', female: true, hat: 'cowl', hatColor: '#f4f2fa' },
  c9a_poporo: { hair: 5, hairStyle: 'short', skin: 0, outfit: 'robe', robeMain: '#3a5ab0', robeTrim: '#f2c14e', small: true, hat: 'wizard', hatColor: '#3a5ab0' },
  c9a_rin: { hair: 0, hairStyle: 'pony', skin: 1, outfit: 'gi', cloth: '#c83a3a', female: true, hat: 'headband', hatColor: '#f4f4f4' },
  c9a_tina: { hair: 6, hairStyle: 'long', skin: 0, outfit: 'dress', cloth: '#f08cc0', female: true, hat: 'feather' },
  c9a_kirajo: { hair: '#e8a0d8', hairStyle: 'long', skin: 0, outfit: 'dress', cloth: '#2a1a3a', female: true, glasses: true, hat: 'ribbon', hatColor: '#e83a8a' },
  c9a_boyacchi: { hair: 0, hairStyle: 'short', skin: 0, outfit: 'vest', cloth: '#5a6a3a', glasses: true, hat: 'cap' },
  c9a_zurakka: { hair: 1, hairStyle: 'bald', skin: 2, outfit: 'tunic', cloth: '#8a5a2a', beard: true },
  c9a_buyer: { hair: 4, hairStyle: 'bun', skin: 0, outfit: 'apron', cloth: '#f2c14e', female: true },
  c9a_kid: { hair: 3, hairStyle: 'short', skin: 1, outfit: 'tunic', cloth: '#3fa35a', small: true },
  ...C9B_NPC_LOOKS,
  ...C11A_NPC_LOOKS,
  ...C11B_NPC_LOOKS,
  ...C12A_NPC_LOOKS,
  ...C12B_NPC_LOOKS,
  ...C12C_NPC_LOOKS,
  ...C12D_NPC_LOOKS,
  ...C13A_NPC_LOOKS,
  ...C13B_NPC_LOOKS,
  ...C13C_NPC_LOOKS,
  ...C13D_NPC_LOOKS,
};

// 星の子 スピカ（16×21。白い ワンピース・金の 星の かみかざり・体の まわりに 光の つぶ）
const SPC = { skin: '#fff0e0', skinD: '#f0d0b8', hair: '#f8f0c8', hairD: '#e0c878', dress: '#f8fcff', dressD: '#c8dcf0', star: '#ffe060', glow: '#fff8c0' };
function paintSpica(dir, f) {
  const p = new Painter(16, 21);
  const k = f % 2;
  // 光の わ（足もと）
  p.ellipse(8, 19, 5, 1.2, '#fff4b0');
  // ワンピース
  for (let y = 11; y < 18; y++) { const w = 2 + Math.floor((y - 11) / 2); p.hline(8 - w, 8 + w, y, SPC.dress); }
  p.hline(5, 11, 17, SPC.dressD);
  p.vline(8, 12, 16, SPC.dressD);
  // 足
  p.set(6, 18, SPC.skinD); p.set(10, 18, SPC.skinD);
  // うで
  p.vline(4, 12, 14 + k, SPC.skin); p.vline(12, 12, 15 - k, SPC.skin);
  // 頭
  p.ellipse(8, 7, 4, 4, SPC.hair);
  if (dir !== 'up') {
    p.ellipse(8, 8, 3, 2.8, SPC.skin);
    if (dir === 'down') { p.set(7, 8, '#3a5a9a'); p.set(9, 8, '#3a5a9a'); p.set(8, 10, '#e89aa8'); }
    else { const ex = dir === 'left' ? 6 : 10; p.set(ex, 8, '#3a5a9a'); }
    p.hline(5, 11, 4, SPC.hair); p.set(5, 6, SPC.hair); p.set(11, 6, SPC.hair);
  } else {
    p.ellipse(8, 7, 3.5, 3.5, SPC.hairD);
  }
  // 星の かみかざり
  p.set(11, 3, SPC.star); p.set(10, 3, SPC.star); p.set(12, 3, SPC.star); p.set(11, 2, SPC.star); p.set(11, 4, SPC.star);
  // 光の つぶ（コマで またたく）
  const dots = k ? [[2, 5], [14, 9], [3, 15]] : [[13, 4], [1, 11], [14, 16]];
  for (const [x, y] of dots) p.set(x, y, SPC.glow);
  return { p, oc: '#8a7a3a' };
}

// 石の ふくろう ホシモリ（24×24。ためしの とびらの 前で 目を さます）
function paintOwl(f) {
  const p = new Painter(24, 24);
  const k = f % 2;
  const S = { d: '#4a4038', b: '#7a6a5a', l: '#a8988a', hl: '#d0c4b4' };
  p.ellipse(12, 22, 9, 1.5, '#1a1410');
  p.ellipse(12, 15, 8, 7, S.d);
  p.ellipse(12, 14, 7, 6.5, S.b);
  p.ellipse(12, 16, 4, 4, S.l);
  for (let y = 14; y < 20; y += 2) p.hline(10, 14, y, S.b);
  // 頭と みみ
  p.ellipse(12, 7, 7, 5.5, S.b);
  p.set(6, 2, S.d); p.set(7, 3, S.d); p.set(18, 2, S.d); p.set(17, 3, S.d);
  // 目（星の 光）
  p.ellipse(9, 7, 2.5, 2.5, S.hl); p.ellipse(15, 7, 2.5, 2.5, S.hl);
  p.ellipse(9, 7, 1.5, 1.5, k ? '#ffe060' : '#f0b040'); p.ellipse(15, 7, 1.5, 1.5, k ? '#ffe060' : '#f0b040');
  p.set(9, 7, '#2a2014'); p.set(15, 7, '#2a2014');
  p.set(12, 10, '#c89a4a'); p.set(12, 11, '#a87a3a');
  // つばさ
  p.ellipse(4, 15, 2.5, 5, S.d); p.ellipse(20, 15, 2.5, 5, S.d);
  if (k) { p.set(2, 4, '#fff4b0'); p.set(21, 5, '#fff4b0'); }
  return { p, oc: '#1a1410' };
}

// 光る 道しるべ（12×21。木の 柱に 星の 光が ともる）
function paintSignpost(f) {
  const p = new Painter(12, 21);
  const k = f % 2;
  p.ellipse(6, 19, 4, 1.2, '#2a2014');
  p.rect(5, 6, 2, 13, '#6a4426'); p.vline(5, 6, 18, '#9a6a3a');
  // 森を 指す 板
  p.rect(2, 7, 9, 3, '#8a5a30'); p.hline(2, 10, 7, '#b88a50'); p.set(10, 8, '#b88a50'); p.set(11, 8, '#8a5a30');
  // 星の 光
  p.ellipse(6, 3, 2.5, 2.5, k ? '#fff8c0' : '#ffe060');
  p.set(6, 0, '#fff8c0'); p.set(6, 6, '#ffe060'); p.set(3, 3, '#ffe060'); p.set(9, 3, '#ffe060');
  if (k) { p.set(1, 1, '#fff8c0'); p.set(11, 12, '#fff8c0'); } else { p.set(10, 0, '#fff8c0'); p.set(0, 13, '#fff8c0'); }
  return { p, oc: '#3a2a14' };
}

export function paintC9aSpecial(kind, dir, f) {
  switch (kind) {
    case 'c9a_spica': return paintSpica(dir, f);
    case 'c9a_owl': return paintOwl(f);
    case 'c9a_signpost': return paintSignpost(f);
    default: return paintC9bSpecial(kind, dir, f) || paintC9cSpecial(kind, dir, f) || paintC9dSpecial(kind, dir, f) || paintC10aSpecial(kind, dir, f) || paintC10bSpecial(kind, dir, f) || paintC10cSpecial(kind, dir, f) || paintC10dSpecial(kind, dir, f) || paintC11aSpecial(kind, dir, f) || paintC11bSpecial(kind, dir, f) || paintC11cSpecial(kind, dir, f) || paintC11dSpecial(kind, dir, f) || paintC12aSpecial(kind, dir, f) || paintC12bSpecial(kind, dir, f) || paintC12cSpecial(kind, dir, f) || paintC12dSpecial(kind, dir, f) || paintC13aSpecial(kind, dir, f) || paintC13bSpecial(kind, dir, f) || paintC13cSpecial(kind, dir, f) || paintC13dSpecial(kind, dir, f) || paintC14aSpecial(kind, dir, f) || paintC14axSpecial(kind, dir, f) || paintC14bSpecial(kind, dir, f) || paintC14bxSpecial(kind, dir, f) || paintC14cSpecial(kind, dir, f) || paintC14cxSpecial(kind, dir, f) || paintC14dxSpecial(kind, dir, f) || paintC15axSpecial(kind, dir, f) || paintC15cCrew(kind, dir, f) || paintC15cSpecial(kind, dir, f) || paintC15cxSpecial(kind, dir, f) || paintC15bxSpecial(kind, dir, f) || paintC15aSpecial(kind, dir, f) || paintC15dSpecial(kind, dir, f) || paintC16aSpecial(kind, dir, f) || paintC16sideSpecial(kind, dir, f) || paintC16bcSpecial(kind, dir, f) || paintC16xSpecial(kind, dir, f) || paintC17xSpecial(kind, dir, f) || paintC17sideSpecial(kind, dir, f) || paintC17bxSpecial(kind, dir, f) || paintC17cxSpecial(kind, dir, f) || paintC17dxSpecial(kind, dir, f) || paintC15dxSpecial(kind, dir, f) || paintC18aSpecial(kind, dir, f) || paintC18dPeople(kind, dir, f) || paintC19aPeople(kind, dir, f) || paintC19bPeople(kind, dir, f) || paintC18dBird(kind, dir, f) || paintC18bSpecial(kind, dir, f) || paintC18cFolk(kind, dir, f) || paintC18cSpecial(kind, dir, f);
  }
}
// わざと 見えない 役者（場所だけ・ほかの 絵の 係が 体を かく）。絵の 一覧（C9A_SPECIALS）には 入れない:
//   一覧の 絵は「空っぽなら まちがい」、ここの 物だけ「空っぽで 正しい」（test/ch6-step12.test.js）
export const HIDDEN_SPECIALS = [...C15BX_HIDDEN, ...C15DX_HIDDEN, ...C17X_HIDDEN, ...C17BX_HIDDEN];
export const C9A_SPECIALS = ['c9a_spica', 'c9a_owl', 'c9a_signpost', ...C9B_SPECIALS, ...C9C_SPECIALS, ...C9D_SPECIALS, ...C10A_SPECIALS, ...C10B_SPECIALS, ...C10C_SPECIALS, ...C10D_SPECIALS, ...C11A_SPECIALS, ...C11B_SPECIALS, ...C11C_SPECIALS, ...C11D_SPECIALS, ...C12A_SPECIALS, ...C12B_SPECIALS, ...C12C_SPECIALS, ...C12D_SPECIALS, ...C13A_SPECIALS, ...C13B_SPECIALS, ...C13C_SPECIALS, ...C13D_SPECIALS, ...C14A_SPECIALS, ...C14AX_SPECIALS, ...C14B_SPECIALS, ...C14BX_SPECIALS, ...C14C_SPECIALS, ...C14CX_SPECIALS, ...C14DX_SPECIALS, ...C15A_SPECIALS, ...C15AX_SPECIALS, ...C15C_CREW_SPECIALS, ...C15C_SPECIALS, ...C15CX_SPECIALS, ...C15BX_SPECIALS, ...C15D_SPECIALS, ...C16A_SPECIALS, ...C16BC_SPECIALS, ...C16SIDE_SPECIALS, ...C16X_SPECIALS, ...C17X_SPECIALS, ...C17SIDE_SPECIALS, ...C17BX_SPECIALS, ...C17DX_SPECIALS, ...C17CX_SPECIALS, ...C15DX_SPECIALS, ...C18A_SPECIALS, ...C18B_SPECIALS, ...C18C_SPECIALS, ...C18C_FOLK, ...C18D_PEOPLE, ...C19A_PEOPLE, ...C19B_PEOPLE, ...C18D_BIRDS];
