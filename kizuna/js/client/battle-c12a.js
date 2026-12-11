// 第4部 第1章 第1幕「流れついた手紙」の ポケット団・大ダコの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c12a.js）
// ・え: ムーサと コージは 名乗りの 前ぶれ・名乗りの 間 ポーズの え（コマ 2・3）。大ダコは 勝った あと 目を 回す え（コマ 2・3）
// ・しるし（え の 下）: 名乗りの 前ぶれ「名乗りが始まる！」・名乗りの 間「名乗り中 守り↑」・大ダコの 本体「足 のこり3本」
// ・大きな 知らせ: 名乗りの 前ぶれ・名乗りの おわり・下がった・足を たおした・にげていった
import { C12A_MUSA, C12A_KOJI, C12A_NYANJI, C12A_TAKO, C12A_LEG, NYANJI_NAME, TAKO_NAME, POCKET_NAME } from '../shared/data/monsters-c12a.js?v=a2b077040956';
import { monsterCanvas } from './render/monsters.js?v=a2b077040956';

// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C12A_SCREEN_ANIMS = ['c12e_stomp', 'c12a_echo', 'c12a_sand', 'c12a_fluff', 'c12a_moon', 'c12p_petal', 'c12n_bomb', 'c12o_ink', 'c12o_wave'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C12A_ALLY_FX = {
  c12a_branch: 'claw', c12a_fang: 'claw', c12a_rope: 'claw', c12a_sand: 'down', c12a_tail: 'claw', c12a_pinch: 'claw', c12a_tackle: 'quake', c12a_kick: 'claw', c12a_moon: 'bolt',
  c12e_horn: 'quake', c12e_stomp: 'quake',
  c12p_whip: 'claw', c12p_petal: 'down', c12p_kick: 'claw', c12n_bomb: 'quake', c12n_net: 'down', c12n_peel: 'down', c12n_scratch: 'claw',
  c12o_ink: 'down', c12o_press: 'quake', c12o_wave: 'down', c12l_slap: 'quake', c12l_wrap: 'claw',
};
// 音（client/battle.js の SFX）
export const C12A_SFX = {
  c12a_branch: 'hit', c12a_echo: 'warn', c12a_fang: 'hit', c12a_howl: 'buff', c12a_rope: 'hit', c12a_sand: 'hit', c12a_tail: 'hit', c12a_pinch: 'smash',
  c12a_tackle: 'smash', c12a_fluff: 'sleep', c12a_kick: 'hit', c12a_moon: 'sparkle',
  c12e_horn: 'smash', c12e_stomp: 'smash', c12e_call: 'buff',
  c12p_whip: 'hit', c12p_kiss: 'debuff', c12p_petal: 'sparkle', c12p_kick: 'hit', c12p_nanori: 'buff', c12p_rest: 'sleep',
  c12n_bomb: 'blast', c12n_net: 'debuff', c12n_peel: 'debuff', c12n_scratch: 'hit',
  c12o_ink: 'void', c12o_press: 'smash', c12o_wave: 'hit', c12l_slap: 'smash', c12l_wrap: 'debuff',
};
const isDuo = (c) => c?.species === C12A_MUSA || c?.species === C12A_KOJI;
const isTrio = (c) => isDuo(c) || c?.species === C12A_NYANJI;
const isBody = (c) => c?.species === C12A_TAKO;
const isLeg = (c) => c?.species === C12A_LEG;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
// ムーサ・コージ … 名乗りの 前ぶれ・名乗りの 間は ポーズ（コマ 2・3）／ 大ダコ … 勝った あとは 目を 回す（コマ 2・3。消えない）
export function c12aSprite(c, frame) {
  if (isDuo(c) && c.alive && (c.nanori12 || c.warn12)) return monsterCanvas(c.species, (frame ? 1 : 0) + 2);
  if (isBody(c) && c.c12Down) {
    c.dead = -1;
    return monsterCanvas(C12A_TAKO, (frame ? 1 : 0) + 2);
  }
  return null;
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

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c12aDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.alive || (!isTrio(c) && !isBody(c) && !isLeg(c))) return;
  const T = scene?.time || 0;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isDuo(c)) {
    if (c.nanori12) {
      // 名乗りの 間: きらきら ＋「名乗り中 守り↑」
      for (let k = 0; k < 4; k++) {
        const a = T / 260 + k * 1.57;
        x.globalAlpha = base * (0.6 + Math.sin(T / 90 + k) * 0.3);
        x.fillStyle = k % 2 ? '#ffe070' : '#ff9ad0';
        x.fillRect(Math.round(px + w / 2 + Math.cos(a) * w * 0.4), Math.round(py + h * 0.3 + Math.sin(a) * h * 0.2), 2, 2);
      }
      tag(x, px + w / 2, ty, '名乗り中！守り↑', base, '#3a1a3a', '#ffd0f0', 62);
    } else if (c.warn12) tag(x, px + w / 2, ty, '名乗りが始まる！', base, '#3a1a00', '#ffd060', 66);
  } else if (c.species === C12A_NYANJI && (scene?.enemies?.() || []).some((e) => isDuo(e) && e.alive && (e.nanori12 || e.warn12))) {
    tag(x, px + w / 2, ty, '今がチャンス！', base, '#0a2a1a', '#b0ffd8', 56);
  }
  if (isBody(c) && Number.isInteger(c.legs12) && !c.c12Down) {
    tag(x, px + w / 2, ty, c.legs12 ? `足の残り${c.legs12}本` : '足は、もうない！', base, c.legs12 ? '#1a2440' : '#0a2a1a', c.legs12 ? '#d8e8ff' : '#b0ffd8', 54);
  }
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
export function c12aPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const say = [
    ev.c12aWarn && [warn, `！名乗りが始まる！${NYANJI_NAME}をねらおう！`],
    ev.c12aNanoriEnd && [good, '名乗りが終わった！一斉に攻撃だ！'],
    ev.c12aOut && [good, ev.c12aOut.left ? '一人、目を回して下がった！' : ''],
    ev.c12aLeg && [good, ev.c12aLeg.left ? `足を倒した！${TAKO_NAME}の攻撃が弱くなった！` : `足を全部倒した！${TAKO_NAME}の攻撃が、とても弱くなった！`],
  ].find((s) => s && s[1]);
  if (say && !ev.c12aDown) say[0](say[1]);
  if (ev.c12aLeg) scene.shake?.(300, 3);
  if (ev.c12aDown) {
    scene.shake?.(500, 4);
    good(ev.c12aDown.kind === 'octo' ? `${TAKO_NAME}は海へ帰り、${POCKET_NAME}は空のかなたへ！` : ev.c12aDown.kind === 'elder' ? '長老が、力を認めてくれた！' : `${POCKET_NAME}は、にげていった！`);
  }
}
