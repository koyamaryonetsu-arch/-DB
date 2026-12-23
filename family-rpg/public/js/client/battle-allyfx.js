// 味方の らん（なまえ・HPの まど）に 出す しるしの しゅるい（battle.js の allyFx。第138回 V9 で 分けた）
//   heal … みどりの 光、revive … 生き返る 光、shield … 青い わく、up・down … ▲▼、charge・fire・ice・wind・bolt・dark・quake・sleep・poison、claw … 赤い ひっかき（敵の こうげき）
import { CH4_ALLY_FX } from './battle-ch4.js';
import { PK_ALLY_FX } from './render/battlefx-pokemon.js';
import { DQ_ALLY_FX } from './render/battlefx-dqm.js';
import { axAllyFx } from './render/axfx.js';

// 味方が 味方に かける 技（回復・守り・強化）で、下の 表に ない もの: 効果の 部品を 見て きめる
//   前は さいごの「claw」に おちて、スープや とりでの 技でも 赤い ひっかきが 出て いた
const HEAL = new Set(['heal', 'regen', 'mpHeal', 'cure', 'loadPoint', 'youkaiCalm']);
const GUARD = /guard|kabau|barrier|cover|shield|hata|toubou|saki$|stance|hime|tenchi|r88dq/i;
const defOnly = (p) => p.type === 'buff' && (p.stats || [p.stat]).every((s) => /def|guard|eva|res/i.test(s || ''));
export function supportKind(eff) {
  const L = eff?.parts?.length ? eff.parts : [eff || {}], has = (fn) => L.some((p) => fn(p.type || '', p));
  if (has((t) => /revive/i.test(t))) return 'revive';
  if (has((t) => HEAL.has(t) && t !== 'cure')) return 'heal';
  if (has((t, p) => GUARD.test(t) || defOnly(p))) return 'shield';
  if (has((t) => t === 'buff' || t === 'atbSet')) return 'up';
  if (has((t) => HEAL.has(t))) return 'heal';
  if (has((t) => /charge|chant/i.test(t))) return 'charge';
  return 'up';
}
const forFriends = (fx, ab) => fx?.side === 'ally' && /^(ally|allies|self|deadAlly|deadAllies)$/.test(ab?.target || '');

export function allyFxKind(anim, fx, ab) {
  const k = baseKind(anim, fx, ab);
  return k === 'claw' && forFriends(fx, ab) ? supportKind(ab.effect) : k;
}
function baseKind(anim, fx, ab) {
  const eff = ab?.effect;
  if (eff) {
    if (eff.type === 'heal' || eff.type === 'cure') return 'heal';
    if (eff.type === 'revive') return 'revive';
    if (eff.type === 'buff') return 'up';
    if (eff.type === 'debuff') return 'down';
    if (eff.type === 'cover') return 'shield';
    if (eff.type === 'charge') return 'charge';
    if (eff.type === 'status') return eff.status === 'sleep' ? 'sleep' : eff.status === 'poison' ? 'poison' : 'dark';
  }
  if (CH4_ALLY_FX[anim]) return CH4_ALLY_FX[anim];
  if (PK_ALLY_FX[anim]) return PK_ALLY_FX[anim];
  if (DQ_ALLY_FX[anim]) return DQ_ALLY_FX[anim];
  if (axAllyFx(anim)) return axAllyFx(anim);
  const el = fx.element;
  if (/^bolt|gigabreak|dragon_beam/.test(anim) || el === 'bolt') return 'bolt';
  if (anim === 'dark_slash') return 'dark';
  if (/^fire|blast|meteor|summon/.test(anim) || el === 'fire') return 'fire';
  if (/^ice/.test(anim) || el === 'ice' || el === 'water') return 'ice';
  if (/^wind/.test(anim) || el === 'wind') return 'wind';
  if (anim === 'dark1' || el === 'dark' || anim === 'void') return 'dark';
  if (anim === 'sleep') return 'sleep';
  if (anim === 'quake') return 'quake';
  if (anim === 'stage' || anim === 'dance' || anim === 'hearts') return 'up';
  if (/^heal|revive/.test(anim)) return anim === 'revive' ? 'revive' : 'heal';
  if (anim === 'buff' || anim === 'warcry') return 'up';
  if (anim === 'debuff') return 'down';
  if (anim === 'guard') return 'shield';
  if (anim === 'charge') return 'charge';
  return 'claw';
}
