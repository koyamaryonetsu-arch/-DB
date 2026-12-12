// 第4部 第2章 第1幕「食べ物の国」の つまみぐい 3きょうだい・みどりの グリンチョの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c13a.js）
// ・え: ごちそうを 抱えあげた グリンチョ（コマ 2・3）・すわりこんだ グリンチョ（c13a_grincho_sit。消えない）
// ・しるし（え の 下）: パンに 手を のばした 子「パンを食べるぞ！ねらえ！」／ グリンチョ「ごちそうが来る！身を守れ！」
// ・大きな 知らせ: 手を のばした・食べた・止めた・にげた・抱えあげた・投げた（守った 人の 数）・勝った（にげた・すわりこんだ）
import { C13A_GRINCHO, C13A_GRINCHO_SIT, GRINCHO_NAME, SNACK_NAME } from '../shared/data/monsters-c13a.js?v=9d84e321cc0a';
import { monsterCanvas } from './render/monsters.js?v=9d84e321cc0a';

export const SIT_ART = C13A_GRINCHO_SIT;
// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C13A_SCREEN_ANIMS = ['c13a_wind', 'c13a_smell', 'c13a_goo', 'c13a_spore', 'c13s_dish', 'c13s_burp', 'c13s_pepper', 'c13g_crumb', 'c13g_laugh', 'c13g_throw'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C13A_ALLY_FX = {
  c13a_peck: 'claw', c13a_wind: 'wind', c13a_roll: 'quake', c13a_bite: 'claw', c13a_smell: 'wind', c13a_splat: 'quake', c13a_goo: 'ice', c13a_bonk: 'quake', c13a_spore: 'wind', c13a_chomp: 'claw',
  c13s_fork: 'claw', c13s_dish: 'down', c13s_belly: 'quake', c13s_burp: 'wind', c13s_scratch: 'claw', c13s_pepper: 'wind',
  c13g_claw: 'claw', c13g_sack: 'quake', c13g_crumb: 'wind', c13g_laugh: 'wind', c13g_throw: 'down',
};
// 音（client/battle.js の SFX）
export const C13A_SFX = {
  c13a_peck: 'hit', c13a_wind: 'wind', c13a_roll: 'smash', c13a_skin: 'buff', c13a_bite: 'hit', c13a_smell: 'wind', c13a_splat: 'smash', c13a_goo: 'ice', c13a_bonk: 'smash', c13a_spore: 'wind', c13a_chomp: 'hit', c13a_lid: 'buff',
  c13s_fork: 'hit', c13s_dish: 'blast', c13s_belly: 'smash', c13s_burp: 'wind', c13s_scratch: 'hit', c13s_pepper: 'wind', c13s_reach: 'warn', c13s_eat: 'sparkle',
  c13g_claw: 'hit', c13g_sack: 'smash', c13g_crumb: 'wind', c13g_laugh: 'wind', c13g_lift: 'warn', c13g_throw: 'rumble',
};
const isGr = (c) => c?.species === C13A_GRINCHO;
const isSnack = (c) => c?.c13aKind === 'snack';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
//   c13aArtOf … どの え の どの コマか（{ sp, frame } か null。ふだんの え は null）
export function c13aArtOf(c, frame) {
  if (!isGr(c)) return null;
  const f = frame ? 1 : 0;
  if (c.sit13a) {
    // すわりこんだ（消えない）
    c.dead = -1;
    return { sp: SIT_ART, frame: f };
  }
  // ごちそうを 抱えあげて いる 間（前ぶれ）
  if (c.lift13a) return { sp: C13A_GRINCHO, frame: 2 + f };
  return null;
}
export function c13aSprite(c, frame) {
  const a = c13aArtOf(c, frame);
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
export const REACH_TAG = 'パンを食べるぞ！ねらえ！';
export const LIFT_TAG = 'ごちそうが来る！身を守れ！';

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c13aDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  void scene;
  if (!c?.alive) return;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isSnack(c)) {
    if (c.reach13a) tag(x, px + w / 2, ty, REACH_TAG, base, '#3a1a00', '#ffd060', 84);
  } else if (isGr(c) && !c.sit13a && c.lift13a) tag(x, px + w / 2, ty, LIFT_TAG, base, '#3a0a0a', '#ffb0a0', 88);
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
export function c13aPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const kept = ev.c13aThrow?.kept?.length || 0;
  const say = [
    ev.c13aStop && [good, '食べるのを止めた！'],
    ev.c13aReach && [warn, 'パンを食べる気だ！手を伸ばした子をねらえ！'],
    ev.c13aEat && [warn, 'パンを食べて、元気になった！'],
    ev.c13aLift && [warn, 'ごちそうの山が来るぞ！身を守れ！'],
    ev.c13aThrow && (kept ? [good, `${kept}人が身を守った！`] : [warn, 'ごちそうの山が、ふってきた！']),
  ].find((s) => s && s[1]);
  if (say && !ev.c13aDown) say[0](say[1]);
  if (ev.c13aThrow) scene.shake?.(500, 4);
  if (ev.c13aDown) {
    scene.shake?.(400, 3);
    good(ev.c13aDown.kind === 'grincho' ? `${GRINCHO_NAME}は、座りこんで、ないてしまった！` : `${SNACK_NAME}は、にげていった！`);
  }
}
