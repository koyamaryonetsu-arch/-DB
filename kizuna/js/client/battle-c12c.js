// 第4部 第1章 第3幕「水をためる国」の バブルボーイ・ワイダムマシンの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c12c.js）
// ・え: あわ（中に つつまれた 人の 絵を かさねる）・止まった バブルボーイ（コマ 2・3）・ワイダムマシンの 色（赤 c12c_waidam・青・黄）・
//   にげた あとの カプセル（c12c_capsule）
// ・しるし（え の 下）: バブルボーイ「あわが来る！」／ あわ「○○」「こわして助けよう！」／ ワイダムマシン「赤：水に弱そう」など（色の 文と 同じ 中み）
// ・大きな 知らせ: あわの 前ぶれ・つつんだ・こわした・ボディの 色が かわった・勝った（カプセルで にげた）
import { C12C_BUBBLEBOY, C12C_BALL, C12C_WAIDAM, BUBBLE_NAME, WAIDAM_NAME, WAIDAM_COLORS } from '../shared/data/monsters-c12c.js?v=bd2ce6914a77';
import { ELEMENT_NAMES } from '../shared/data/abilities.js?v=bd2ce6914a77';
import { monsterCanvas } from './render/monsters.js?v=bd2ce6914a77';
import { heroCanvas } from './render/hero.js?v=bd2ce6914a77';
import { equipKey } from './render/chars.js?v=bd2ce6914a77';
import { makeCanvas, ctxOf } from './render/pixel.js?v=bd2ce6914a77';

// 色が かわった マシン・にげる カプセル の え（render/c12c-art.js。2倍の こまかさ）
export const WAIDAM_ART = ['c12c_waidam', 'c12c_waidam_blue', 'c12c_waidam_yellow'];
export const CAPSULE_ART = 'c12c_capsule';
// 全体の 技は がめんの まん中に 大きく（client/battle-ch4.js の SCREEN_ANIMS）
export const C12C_SCREEN_ANIMS = ['c12c_dust', 'c12c_wind', 'c12c_curse', 'c12c_steam', 'c12q_rain', 'c12y_wave', 'c12y_flood', 'c12y_thunder'];
// 味方が 受ける 時の えんしゅつ（client/battle-ch4.js の ALLY_FX）
export const C12C_ALLY_FX = {
  c12c_tongue: 'claw', c12c_dust: 'wind', c12c_claw: 'claw', c12c_wind: 'wind', c12c_bite: 'claw', c12c_curse: 'dark', c12c_slash: 'claw', c12c_horn: 'quake', c12c_jet: 'ice', c12c_rust: 'claw', c12c_steam: 'down',
  c12q_shot: 'ice', c12q_rain: 'ice', c12q_kick: 'quake', c12q_trap: 'ice',
  c12y_heat: 'quake', c12y_wave: 'down', c12y_cutter: 'claw', c12y_flood: 'ice', c12y_spark: 'bolt', c12y_thunder: 'bolt', c12y_missile: 'quake',
};
// 音（client/battle.js の SFX）
export const C12C_SFX = {
  c12c_tongue: 'hit', c12c_dust: 'wind', c12c_claw: 'hit', c12c_wind: 'wind', c12c_bite: 'hit', c12c_curse: 'void', c12c_slash: 'hit', c12c_guard: 'buff', c12c_horn: 'smash', c12c_jet: 'ice', c12c_rust: 'hit', c12c_steam: 'blast',
  c12q_shot: 'ice', c12q_rain: 'ice', c12q_kick: 'smash', c12q_trap: 'warn', c12q_float: 'sparkle',
  c12y_heat: 'smash', c12y_wave: 'blast', c12y_cutter: 'hit', c12y_flood: 'rumble', c12y_spark: 'hit', c12y_thunder: 'blast', c12y_missile: 'blast',
};
const isBubble = (c) => c?.species === C12C_BUBBLEBOY;
const isBall = (c) => c?.species === C12C_BALL;
const isWaidam = (c) => c?.species === C12C_WAIDAM;
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

// あわの 中の 人の 絵（client/battle-temple.js の 水のろうと 同じ かき方。人を 小さく・水色に して、あわの ふちを 上に かさねる）
const cache = new Map();
const personKey = (p) => `${p.mon || ''}|${JSON.stringify(p.look || null)}|${p.job || ''}|${p.eq || ''}`;
function personCanvas(p) {
  if (p.mon) return monsterCanvas(p.mon, 0);
  return heroCanvas(p.look || {}, p.job || 'warrior', equipKey(p.eq || undefined, p.job || 'warrior'), 'down', 0, 10);
}
function ballCanvas(p, frame) {
  const key = `${personKey(p)}|${frame}`;
  let out = cache.get(key);
  if (out) return out;
  const bub = monsterCanvas(C12C_BALL, frame);
  out = makeCanvas(bub.width, bub.height);
  out.res = bub.res || 1;
  const o = ctxOf(out);
  const who = personCanvas(p);
  const k = Math.min((bub.width * 0.56) / who.width, (bub.height * 0.62) / who.height);
  const w = who.width * k, h = who.height * k;
  const tmp = makeCanvas(who.width, who.height);
  const t = ctxOf(tmp);
  t.drawImage(who, 0, 0);
  t.globalCompositeOperation = 'source-atop';
  t.fillStyle = 'rgba(120,200,255,0.35)';
  t.fillRect(0, 0, tmp.width, tmp.height);
  // すきとおった あわの 中みの 色
  o.fillStyle = 'rgba(190,235,255,0.25)';
  o.beginPath();
  o.ellipse(bub.width / 2, bub.height * 0.52, bub.width * 0.41, bub.height * 0.41, 0, 0, Math.PI * 2);
  o.fill();
  o.imageSmoothingEnabled = true;
  o.drawImage(tmp, (bub.width - w) / 2, bub.height * 0.54 - h / 2, w, h);
  o.drawImage(bub, 0, 0);
  cache.set(key, out);
  return out;
}

// ───────────── え（client/battle-c9b.js の c9bSprite から）─────────────
export function c12cSprite(c, frame) {
  const f = frame ? 1 : 0;
  if (isBall(c) && c.inside) return ballCanvas(c.inside, f);
  if (isBubble(c) && c.bDown12c) {
    // 止まった（消えない）
    c.dead = -1;
    return monsterCanvas(C12C_BUBBLEBOY, 2 + f);
  }
  if (!isWaidam(c)) return null;
  if (c.wDown12c) {
    // マシンは こわれて、カプセルで にげる（消えない）
    c.dead = -1;
    return monsterCanvas(CAPSULE_ART, f);
  }
  const i = Number(c.color12c) || 0;
  return i > 0 ? monsterCanvas(WAIDAM_ART[i] || WAIDAM_ART[0], f) : null;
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
// 色の しるし（え の 下）: 「赤：水に弱そう」
const TAG_COL = { red: ['#4a0a0a', '#ffb0a0'], blue: ['#0a1a4a', '#a8d0ff'], yellow: ['#3a2a00', '#fff08a'] };
export function colorTagText(i) {
  const col = WAIDAM_COLORS[i] || WAIDAM_COLORS[0];
  return `${col.name}：${ELEMENT_NAMES[col.weak]}に弱そう`;
}

// ───────────── たたかいの え（client/battle-c9b.js の c9bDraw の さいご）─────────────
export function c12cDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.alive || (!isBubble(c) && !isBall(c) && !isWaidam(c))) return;
  const T = scene?.time || 0;
  const ty = portrait() ? py + h * 0.62 : py + h + 4;
  if (isWaidam(c)) {
    if (c.wDown12c) return;
    const i = Number(c.color12c) || 0;
    const col = WAIDAM_COLORS[i] || WAIDAM_COLORS[0];
    const [bg, fg] = TAG_COL[col.key] || TAG_COL.red;
    const text = colorTagText(i);
    tag(x, px + w / 2, ty, text, base, bg, fg, text.length * 7 + 6);
  } else if (isBall(c)) {
    // あわの まわりの きらきら
    for (let k = 0; k < 3; k++) {
      const a = T / 400 + k * 2.1;
      x.globalAlpha = base * 0.8;
      x.fillStyle = '#e6fbff';
      x.fillRect(Math.round(px + w / 2 + Math.cos(a) * w * 0.42) - 1, Math.round(py + h * 0.52 + Math.sin(a) * h * 0.42) - 1, 2, 2);
    }
    const who = String(c.heldName12c || '');
    if (who && who.length <= 8 && !portrait()) tag(x, px + w / 2, ty, who, base, '#0a2a3a', '#b0f0ff', Math.max(30, who.length * 7 + 6));
    // スマホの たては あわの 中の 人が かくれない ように、あわの 下の はしに 1つだけ
    tag(x, px + w / 2, portrait() ? py + h - 3 : !who ? ty : ty + 11, 'こわして助けよう！', base, '#0a2a1a', '#b0ffd8', 70);
  } else if (isBubble(c) && c.trap12c && !c.bDown12c) {
    tag(x, px + w / 2, ty, 'あわが来る！', base, '#3a1a00', '#ffd060', 50);
  }
  x.globalAlpha = base;
}

// ───────────── イベントを 見せる とき（client/battle-c9b.js の c9bPresent の さいご）─────────────
export function c12cPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t) => { g.audio?.sfx?.('warn'); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  const col = ev.c12cColor ? WAIDAM_COLORS[ev.c12cColor.color] : null;
  const say = [
    ev.c12cWarn && [warn, '！大きなあわが来るぞ！'],
    ev.c12cTrap && [warn, 'あわに包まれた！あわをこわして助けよう！'],
    ev.c12cPop?.byHit && [good, 'あわをこわした！'],
    col && [warn, `ボディが${col.glow}光った！${ELEMENT_NAMES[col.weak]}に弱そうだ！`],
  ].find((s) => s && s[1]);
  if (say && !ev.c12cDown) say[0](say[1]);
  if (ev.c12cColor) scene.shake?.(400, 3);
  if (ev.c12cDown) {
    scene.shake?.(600, 5);
    good(ev.c12cDown.kind === 'waidam' ? `${WAIDAM_NAME}は、カプセルでにげていった！` : `${BUBBLE_NAME}が、止まった！`);
  }
}
