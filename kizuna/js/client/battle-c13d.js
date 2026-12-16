// 第4部 第2章 第4幕「四つの王の約束」の ポケット団・ほしがりの影の がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c13d.js）
// ・え: ポケット団 … 第1章の え（c13d_musa など）。道具を 持った 人は 手を 高く 上げた すがた（コマ 2・3）と、頭の 上に その 道具
//       ほしがりの影 … うばった しるしの 数で え が かわる（コマ 2×数 ＋ 0・1。まわりに しるしの 玉）・手を のばした すがた（コマ 10・11）・
//       湖へ にげる すがた（c13d_shadow_flee。消えない）
// ・しるし（え の 下）: ポケット団「道具を持ってる！ねらえ！」／ ほしがりの影「攻撃を集めろ！」と 取りもどす までの ゲージ・ひるんだ 番は「ひるんだ！」
// ・大きな 知らせ: 道具を 出した・使った・落とした・座りこんだ・手を のばした・うばった・取りもどした・勝った（降参・にげた）
import { C13D_TRIO, C13D_SHADOW, C13D_SHADOW_FLEE, SHADOW_NAME, POCKET_NAME } from '../shared/data/monsters-c13d.js?v=23d9ec4275c2';
import { monsterCanvas } from './render/monsters.js?v=23d9ec4275c2';

export const FLEE_ART = C13D_SHADOW_FLEE;
// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C13D_SCREEN_ANIMS = ['c13q_call', 'c13q_glow', 'c13q_wave', 'c13q_flash', 'c13q_rally', 'c13h_swirl', 'c13h_voice', 'c13p_use_lamp'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C13D_ALLY_FX = {
  c13q_dive: 'quake', c13q_call: 'wind', c13q_sting: 'quake', c13q_glow: 'wind', c13q_coil: 'claw', c13q_wave: 'ice', c13q_flame: 'fire', c13q_flash: 'wind', c13q_claw: 'claw', c13q_slash: 'claw', c13q_rally: 'wind',
  c13h_claw: 'claw', c13h_hand: 'quake', c13h_swirl: 'wind', c13h_voice: 'wind',
  c13p_use_lamp: 'wind',
};
// 音（client/battle.js の SFX）
export const C13D_SFX = {
  c13q_dive: 'smash', c13q_call: 'wind', c13q_sting: 'hit', c13q_glow: 'sparkle', c13q_coil: 'hit', c13q_wave: 'ice', c13q_flame: 'fire', c13q_flash: 'sparkle', c13q_claw: 'hit', c13q_stone: 'buff', c13q_slash: 'hit', c13q_rally: 'debuff',
  c13p_tool: 'warn', c13p_use: 'buff',
  ...Object.fromEntries(['bread', 'lamp', 'mill', 'flask'].flatMap((k) => [[`c13p_tool_${k}`, 'warn'], [`c13p_use_${k}`, k === 'lamp' ? 'sparkle' : 'buff']])),
  ...Object.fromEntries(['water', 'harvest', 'light', 'wind'].map((k) => [`c13h_steal_${k}`, 'rumble'])),
  c13h_claw: 'hit', c13h_hand: 'smash', c13h_swirl: 'dark', c13h_voice: 'dark', c13h_reach: 'warn', c13h_steal: 'rumble', c13h_flinch: 'sparkle',
};
const TRIO = new Set(C13D_TRIO);
const isTrio = (c) => TRIO.has(c?.species);
const isSh = (c) => c?.species === C13D_SHADOW;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
//   c13dArtOf … どの え の どの コマか（{ sp, frame } か null。ふだんの え は null）
export function c13dArtOf(c, frame) {
  const f = frame ? 1 : 0;
  // 道具を 持った 人: 手を 高く 上げた すがた（第1章の 名のりの コマ）
  if (isTrio(c)) return c.tool13d && c.alive ? { sp: c.species, frame: 2 + f } : null;
  if (!isSh(c)) return null;
  if (c.flee13d) {
    // 湖へ にげる（消えない）
    c.dead = -1;
    return { sp: FLEE_ART, frame: f };
  }
  if (c.reach13d) return { sp: C13D_SHADOW, frame: 10 + f };
  const n = Math.max(0, Math.min(4, Number(c.stolenSeals) || 0));
  return n ? { sp: C13D_SHADOW, frame: n * 2 + f } : null;
}
export function c13dSprite(c, frame) {
  const a = c13dArtOf(c, frame);
  return a ? monsterCanvas(a.sp, a.frame) : null;
}

function tag(x, tx, ty, text, base, bg, fg, wd = 30) {
  x.globalAlpha = base * 0.9;
  x.fillStyle = bg;
  x.fillRect(Math.round(tx - wd / 2), Math.round(ty - 5), wd, 10);
  x.globalAlpha = base;
  x.fillStyle = fg;
  x.font = 'bold 7px sans-serif';
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, tx, ty + 0.5);
  x.textAlign = 'start';
  x.textBaseline = 'alphabetic';
}
// 取りもどす までの ゲージ（gauge13d 0〜1）
function gauge(x, tx, ty, v, base) {
  const w = 54;
  x.globalAlpha = base * 0.9;
  x.fillStyle = '#140a1e';
  x.fillRect(Math.round(tx - w / 2) - 1, Math.round(ty) - 1, w + 2, 5);
  x.fillStyle = '#ffe080';
  x.fillRect(Math.round(tx - w / 2), Math.round(ty), Math.round(w * Math.max(0, Math.min(1, Number(v) || 0))), 3);
  x.globalAlpha = base;
}
// 道具の 小さな え（頭の 上。cx・cy … まん中・s … 大きさ）
const TOOL_COLORS = { bread: ['#c8843a', '#f0c070'], lamp: ['#a8802a', '#fff0a0'], mill: ['#8a5a3a', '#f4ecdc'], flask: ['#2a6ab0', '#9ad0ff'] };
export function drawTool(x, kind, cx, cy, s, t = 0) {
  const [d, l] = TOOL_COLORS[kind] || ['#888', '#ccc'];
  x.save();
  x.translate(Math.round(cx), Math.round(cy));
  if (kind === 'bread') {
    x.fillStyle = d;
    x.beginPath();
    x.ellipse(0, 0, s, s * 0.6, 0, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = l;
    for (let i = -1; i <= 1; i++) x.fillRect(Math.round(i * s * 0.5 - 1), Math.round(-s * 0.3), 2, Math.max(1, Math.round(s * 0.5)));
  } else if (kind === 'lamp') {
    x.fillStyle = 'rgba(255,240,160,0.35)';
    x.beginPath();
    x.arc(0, 0, s * 1.4, 0, Math.PI * 2);
    x.fill();
    x.fillStyle = d;
    x.fillRect(-s * 0.5, s * 0.3, s, s * 0.35);
    x.fillStyle = l;
    x.beginPath();
    x.ellipse(0, -s * 0.05, s * 0.45, s * 0.55, 0, 0, Math.PI * 2);
    x.fill();
  } else if (kind === 'mill') {
    x.strokeStyle = l;
    x.lineWidth = Math.max(1, s * 0.25);
    for (let i = 0; i < 4; i++) {
      const a = t + (i * Math.PI) / 2;
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * s, Math.sin(a) * s);
      x.stroke();
    }
    x.fillStyle = d;
    x.beginPath();
    x.arc(0, 0, s * 0.25, 0, Math.PI * 2);
    x.fill();
  } else {
    x.fillStyle = d;
    x.fillRect(-s * 0.45, -s * 0.6, s * 0.9, s * 1.3);
    x.fillStyle = l;
    x.fillRect(-s * 0.3, -s * 0.4, s * 0.25, s * 0.9);
    x.fillStyle = '#5a3a20';
    x.fillRect(-s * 0.2, -s * 0.85, s * 0.4, s * 0.25);
  }
  x.restore();
}
export const TOOL_TAG = '道具を持ってる！ねらえ！';
export const REACH_TAG = '攻撃を集めろ！';
export const FLINCH_TAG = 'ひるんだ！';

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c13dDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.alive || (!isTrio(c) && !isSh(c))) return;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isTrio(c)) {
    if (!c.tool13d) return;
    const now = (scene?.time ?? (typeof performance !== 'undefined' ? performance.now() : 0)) / 1000;
    drawTool(x, c.tool13d, px + w / 2, py + 2 + Math.sin(now * 4) * 1.5, 6, now * 6);
    tag(x, px + w / 2, ty, TOOL_TAG, base, '#3a1a10', '#ffe0b0', 84);
  } else if (!c.flee13d) {
    if (c.reach13d) {
      tag(x, px + w / 2, ty, REACH_TAG, base, '#24102e', '#ffe080', 62);
      gauge(x, px + w / 2, ty + 7, c.gauge13d, base);
    } else if (c.flinch13d) tag(x, px + w / 2, ty, FLINCH_TAG, base, '#0a2a1a', '#c0ffd8', 46);
  }
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
const SEAL_NAME = { water: '水', harvest: '実り', light: '明かり', wind: '風' };
const TOOL_NAME = { bread: 'パン', lamp: 'ランプ', mill: '風車の羽', flask: '水筒' };
export function c13dPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const say = [
    ev.c13dRetake && [good, ev.c13dRetake.back ? `${SEAL_NAME[ev.c13dRetake.back]}のしるしを、取り戻した！` : '影の手を、はらいのけた！'],
    ev.c13dDrop && [good, `${TOOL_NAME[ev.c13dDrop.item] || '道具'}を落とした！使わせずに、すんだ！`],
    ev.c13dTool && [warn, `${TOOL_NAME[ev.c13dTool.item] || '道具'}を出した！その人をねらえ！`],
    ev.c13dUse && [warn, `${TOOL_NAME[ev.c13dUse.item] || '道具'}を使われた！`],
    ev.c13dReach && [warn, 'しるしに手を伸ばした！みんなで攻撃を集めろ！'],
    ev.c13dSteal && [warn, ev.c13dSteal.seal ? `${SEAL_NAME[ev.c13dSteal.seal]}のしるしを、うばわれた！` : '影が、しるしの力を吸い込んだ！'],
  ].find((s) => s && s[1]);
  if (say && !ev.c13dDown) say[0](say[1]);
  if (ev.c13dSteal) scene.shake?.(350, 3);
  if (ev.c13dRetake) scene.fx?.flashAt?.(0, 'rgba(255,240,170,0.5)', 400);
  if (ev.c13dDown) {
    scene.shake?.(400, 3);
    good(ev.c13dDown.kind === 'shadow' ? `${SHADOW_NAME}は、湖へにげていった！` : `${POCKET_NAME}は、降参した！`);
  }
}
