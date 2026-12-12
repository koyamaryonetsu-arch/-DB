// 第4部 第2章 第3幕「風の国」の 空とぶ猿の兵たち・西の魔女 ウエスティアの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c13c.js）
// ・え: 猿の兵 … 仲間を つかんで 飛び上がった すがた（コマ 2・3）
//       ウエスティア … ほうきを 回して いる（コマ 2・3）・ほうきが ぐらついた〈風で 弱まった・金のくつで 止まった〉（4・5）・
//       ほうきが おれて 落ちた すがた（c13c_witch_fall。消えない）
// ・しるし（え の 下）: 猿の兵「この猿をねらえ！」／ ウエスティア「風の技を当てろ！」・「弱まった！」
// ・大きな 知らせ: つかんだ・運ばれた・手を はなした・ほうきを 回した・弱まった・たつまき・金のくつ・勝った
// ・味方の まど: 運ばれた 人は「運ばれた」（client/battle-earth.js の 地われの しるしと おなじ data-trap）。「手をのばす」は 出さない
// ・道具の 一覧: 金のくつ（ほうきを 回して いる 間だけ 光る … c13cItemEntries。client/battle-ch4.js の ch4ItemEntries から）
import { C13C_MONKEY, C13C_WITCH, C13C_WITCH_FALL, MONKEYS_NAME, WITCH_NAME, C13C_CARRY_KIND as CARRY_KIND } from '../shared/data/monsters-c13c.js?v=acfaed37b046';
import { BOOTS, BOOTS_NAME } from '../shared/data/items-c13c.js?v=acfaed37b046';
import { ITEMS } from '../shared/data/items.js?v=acfaed37b046';
import { monsterCanvas } from './render/monsters.js?v=acfaed37b046';
import { TRAP_LABEL, NO_REACH_TRAPS } from './battle-earth.js?v=acfaed37b046';

export const FALL_ART = C13C_WITCH_FALL;
// 運ばれた 人の 名前の 上の しるし（地われと おなじ data-trap）・「手をのばす」は 出さない
TRAP_LABEL[CARRY_KIND] = '運ばれた';
NO_REACH_TRAPS.add(CARRY_KIND);
// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C13C_SCREEN_ANIMS = ['c13c_wool', 'c13c_caw', 'c13c_flour', 'c13c_dust', 'c13c_gust', 'c13m_wing', 'c13w_gust', 'c13w_hex', 'c13w_tornado'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C13C_ALLY_FX = {
  c13c_ram: 'quake', c13c_wool: 'wind', c13c_peck: 'claw', c13c_caw: 'wind', c13c_bite: 'claw', c13c_flour: 'wind', c13c_spin: 'quake', c13c_dust: 'wind', c13c_horn: 'claw', c13c_slam: 'quake', c13c_gust: 'wind',
  c13m_claw: 'claw', c13m_dive: 'quake', c13m_wing: 'wind',
  c13w_broom: 'quake', c13w_kick: 'quake', c13w_gust: 'wind', c13w_hex: 'wind', c13w_tornado: 'down',
};
// 音（client/battle.js の SFX）
export const C13C_SFX = {
  c13c_ram: 'smash', c13c_wool: 'wind', c13c_peck: 'hit', c13c_caw: 'debuff', c13c_bite: 'hit', c13c_flour: 'wind', c13c_spin: 'smash', c13c_dust: 'wind', c13c_horn: 'hit', c13c_turn: 'buff', c13c_slam: 'smash', c13c_gust: 'wind',
  c13m_claw: 'hit', c13m_dive: 'smash', c13m_wing: 'wind', c13m_grab: 'warn', c13m_carry: 'wind',
  c13w_broom: 'smash', c13w_kick: 'hit', c13w_gust: 'wind', c13w_hex: 'dark', c13w_spin: 'warn', c13w_tornado: 'rumble', c13w_stop: 'sparkle', c13w_boots: 'sparkle',
};
const isMk = (c) => c?.species === C13C_MONKEY;
const isWi = (c) => c?.species === C13C_WITCH;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
//   c13cArtOf … どの え の どの コマか（{ sp, frame } か null。ふだんの え は null）
export function c13cArtOf(c, frame) {
  const f = frame ? 1 : 0;
  if (isMk(c)) return c.grab13c && c.alive ? { sp: C13C_MONKEY, frame: 2 + f } : null;
  if (isWi(c)) {
    if (c.fall13c) {
      // ほうきが おれて 落ちた（消えない）
      c.dead = -1;
      return { sp: FALL_ART, frame: f };
    }
    if (c.weak13c || c.stop13c) return { sp: C13C_WITCH, frame: 4 + f };
    if (c.spin13c) return { sp: C13C_WITCH, frame: 2 + f };
  }
  return null;
}
export function c13cSprite(c, frame) {
  const a = c13cArtOf(c, frame);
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
export const GRAB_TAG = 'この猿をねらえ！';
export const SPIN_TAG = '風の技を当てろ！';
export const WEAK_TAG = 'たつまきが弱まった！';

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c13cDraw(scene, x, m, c, px, py, w, h, base) {
  void scene;
  void m;
  if (!c?.alive) return;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isMk(c) && c.grab13c) tag(x, px + w / 2, ty, GRAB_TAG, base, '#3a1010', '#ffd0c0', 66);
  else if (isWi(c) && !c.fall13c && c.spin13c) {
    if (c.weak13c) tag(x, px + w / 2, ty, WEAK_TAG, base, '#0a2a1a', '#c0ffd8', 78);
    else tag(x, px + w / 2, ty, SPIN_TAG, base, '#102a10', '#d8ff90', 70);
  }
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
export function c13cPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const say = [
    ev.c13cBoots && [good, '金のくつが光った！たつまきが消えた！'],
    ev.c13cWeak && [good, '風がぶつかった！たつまきが弱まった！'],
    ev.c13cDrop && [good, '猿が手を離した！運ばれずに、すんだ！'],
    ev.c13cGrab && [warn, '仲間がつかまった！その猿をねらえ！'],
    ev.c13cCarry && [warn, '仲間が、遠くへ運ばれてしまった…！'],
    ev.c13cSpin && [warn, 'ほうきを回している！風の技を当てろ！'],
    ev.c13cTornado && !ev.c13cTornado.weak && [warn, '大きなたつまきだ！'],
    ev.c13cBack && [good, '運ばれた仲間が、もどってきた！'],
  ].find((s) => s && s[1]);
  if (say && !ev.c13cDown) say[0](say[1]);
  if (ev.c13cTornado) scene.shake?.(ev.c13cTornado.weak ? 250 : 500, ev.c13cTornado.weak ? 2 : 4);
  if (ev.c13cBoots) scene.fx?.flashAt?.(0, 'rgba(255,230,120,0.55)', 500);
  if (ev.c13cDown) {
    scene.shake?.(400, 3);
    good(ev.c13cDown.kind === 'witch' ? `ほうきがおれて、${WITCH_NAME}が落ちてきた！` : `${MONKEYS_NAME}を、追い払った！`);
  }
}

// ───────────── 道具の 一覧（client/battle-ch4.js の ch4ItemEntries から）─────────────
// 金のくつ（だいじな 物。より道 2.0 の 先回りの わく … リーダーが 持って いると、この 戦いで パーティーの だれでも 1回 使える）:
//   魔女の pub の boots13c（2 使える・1 使った・0 ない）を 見る。ほうきを 回して いる 間は 光る（「今だ！」）・ほかの 時は うすく（えらべない）。
//   ない 戦いでは 出さない。品は 消えない（つぎの 戦いでも また 1回）
export const BOOTS_ID = BOOTS;
const bootsName = () => ITEMS[BOOTS]?.name || BOOTS_NAME;
export function c13cItemEntries(scene, a) {
  void a;
  const w = (scene?.enemies?.() || []).find((e) => isWi(e));
  const have = w?.boots13c || 0;
  if (!have) return [];
  const nm = bootsName();
  if (have === 1 || scene.bootsUsed13c) return [{ label: nm, right: '使った', value: BOOTS, disabled: true }];
  if (!(w.alive && w.spin13c)) return [{ label: nm, right: 'ほうきの時', value: BOOTS, disabled: true }];
  return [{ html: `<span class="dual-cmd">${nm}</span><span class="tag">今だ！</span>`, label: nm, value: BOOTS, cls: 'k-dual' }];
}
// えらんだ 道具が 金のくつなら、そのまま 使う（true）。だれも ねらわない
export function c13cItemPick(scene, id) {
  if (id !== BOOTS) return false;
  scene.send({ type: 'item', id });
  return true;
}
export const BOOTS_INFO = '不思議な力のある、金色のくつ。魔女のたつまきに、飛ばされない。\n魔女がほうきを回している時に使うと、そのたつまきを消す。1つの戦いで1回だけ（使ってもなくならない）。';
// 使った ことを おぼえる（client/battle-c9b.js の c9bPresent から。1つの 戦いで 1回）
export function c13cNoteBoots(scene, ev) {
  if (ev?.c13cBoots) scene.bootsUsed13c = true;
}
