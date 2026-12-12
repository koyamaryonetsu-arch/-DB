// 第4部 第1章 第4幕「みなもとの約束」の ポケットロボ・ガブリュウの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c12d.js）
// ・え: 湖に 口を 近づけた ガブリュウ（コマ 2・3）・ねむった ガブリュウ（c12d_gabryu_sleep。消えない）
//   ロボが こわれると ロボは ふつうに 消えて、第1幕の え の 3人（c12d_musa など）が 出て くる
// ・しるし（え の 下）: ロボ「中に3人！」／ ガブリュウ「水を飲むぞ！」と 止める までの ゲージ・せきこむ 番は「ゲホゲホ」
// ・大きな 知らせ: 水を 飲む 前ぶれ・止めた・飲んだ・ロボが こわれた・3人が 下がった・勝った（にげた・ねむった）
import { C12D_ROBO, C12D_GABRYU, C12D_GABRYU_SLEEP, GABRYU_NAME, POCKET_NAME } from '../shared/data/monsters-c12d.js?v=a0bfb042960f';
import { monsterCanvas } from './render/monsters.js?v=a0bfb042960f';

export const SLEEP_ART = C12D_GABRYU_SLEEP;
// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C12D_SCREEN_ANIMS = ['c12d_echo', 'c12d_mist', 'c12d_splash', 'c12r_spin', 'c12r_bomb', 'c12g_breath', 'c12g_wave'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C12D_ALLY_FX = {
  c12d_fang: 'claw', c12d_echo: 'wind', c12d_punch: 'quake', c12d_claw: 'claw', c12d_spout: 'ice', c12d_bounce: 'quake', c12d_mist: 'ice', c12d_pinch: 'claw', c12d_bite: 'claw', c12d_splash: 'ice',
  c12r_punch: 'quake', c12r_spin: 'wind', c12r_bomb: 'down',
  c12g_bite: 'claw', c12g_tail: 'quake', c12g_breath: 'ice', c12g_wave: 'ice',
};
// 音（client/battle.js の SFX）
export const C12D_SFX = {
  c12d_fang: 'hit', c12d_echo: 'wind', c12d_punch: 'smash', c12d_moss: 'buff', c12d_claw: 'hit', c12d_spout: 'ice', c12d_bounce: 'smash', c12d_mist: 'ice', c12d_pinch: 'hit', c12d_shell: 'buff', c12d_bite: 'hit', c12d_splash: 'ice',
  c12r_punch: 'smash', c12r_spin: 'wind', c12r_bomb: 'blast',
  c12g_bite: 'hit', c12g_tail: 'smash', c12g_breath: 'ice', c12g_wave: 'rumble', c12g_lean: 'warn', c12g_drink: 'sparkle', c12g_cough: 'hit',
};
const isRobo = (c) => c?.species === C12D_ROBO;
const isGab = (c) => c?.species === C12D_GABRYU;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
//   c12dArtOf … どの え の どの コマか（{ sp, frame } か null。ふだんの え は null）
export function c12dArtOf(c, frame) {
  if (!isGab(c)) return null;
  const f = frame ? 1 : 0;
  if (c.sleep12d) {
    // ねむった（消えない）
    c.dead = -1;
    return { sp: SLEEP_ART, frame: f };
  }
  // 湖に 口を 近づけて いる 間（前ぶれ）
  if (c.warn12d) return { sp: C12D_GABRYU, frame: 2 + f };
  return null;
}
export function c12dSprite(c, frame) {
  const a = c12dArtOf(c, frame);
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
// 止める までの ゲージ（gauge12d 0〜1）
function gauge(x, tx, ty, v, base) {
  const w = 54;
  x.globalAlpha = base * 0.9;
  x.fillStyle = '#0a1a2a';
  x.fillRect(Math.round(tx - w / 2) - 1, Math.round(ty) - 1, w + 2, 5);
  x.fillStyle = '#ffd060';
  x.fillRect(Math.round(tx - w / 2), Math.round(ty), Math.round(w * Math.max(0, Math.min(1, Number(v) || 0))), 3);
  x.globalAlpha = base;
}
export const WARN_TAG = '水を飲むぞ！止めろ！';

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c12dDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  void scene;
  if (!c?.alive || (!isRobo(c) && !isGab(c))) return;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isRobo(c)) {
    if (!c.broke12d) tag(x, px + w / 2, ty, '中に3人！ロボをこわそう', base, '#2a1a0a', '#ffd8a0', 92);
  } else if (!c.sleep12d) {
    if (c.warn12d) {
      tag(x, px + w / 2, ty, WARN_TAG, base, '#3a1a00', '#ffd060', 86);
      gauge(x, px + w / 2, ty + 7, c.gauge12d, base);
    } else if (c.cough12d) tag(x, px + w / 2, ty, 'ゲホゲホ…', base, '#0a2a3a', '#b0f0ff', 44);
  }
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
export function c12dPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const say = [
    ev.c12dStop && [good, '飲むのを止めた！'],
    ev.c12dWarn && [warn, '湖の水を飲むぞ！みんなで攻撃を集めろ！'],
    ev.c12dDrink && [warn, `${GABRYU_NAME}が水を飲んだ！攻撃が強くなった！`],
    ev.c12dBreak && [good, `ロボをこわした！${POCKET_NAME}が出てきた！`],
  ].find((s) => s && s[1]);
  if (say && !ev.c12dDown) say[0](say[1]);
  if (ev.c12dBreak) scene.shake?.(500, 4);
  if (ev.c12dDown) {
    scene.shake?.(400, 3);
    good(ev.c12dDown.kind === 'gabryu' ? `${GABRYU_NAME}は、満足してねむった！` : `${POCKET_NAME}は、にげていった！`);
  }
}
