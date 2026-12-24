// 第4部 第3章 第1幕「霧の向こう」の ガブロク・フエフキンの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c14a.js）
// ・技の 絵は ぜんぶ render/skfx-m4.js（敵の 技も。曲ごとの 前ぶれは ev.fxAs。その 時の 音は SONG_CUE）。ここは「今 どう なって いるか」の しるしだけ
// ・しるし: ガブロク「音を消せ！」（耳を すませて いる 間。頭の 上に 音符）・「きょろきょろ」 ／ フエフキン … 今 吹いて いる 曲の 絵（兵隊・ひつじ・くつ）と そなえ方
// ・大きな 知らせ: 耳を すませた・止めた・呼ばれた・曲の 名前・起きた こと・勝った
// ・曲ごとの 構えの 絵「c14a_piper~march」などは battle-mon-state.js（こまかい 絵が ある 時だけ）
import { C14A_RAT, C14A_PIPER, RAT_SHORT, PIPER_SHORT } from '../shared/data/monsters-c14a.js';
import { SONGS } from '../shared/battle-c14a.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m4-props.js';

export const LISTEN_TAG = '音を消せ！';
export const DAZE_TAG = 'きょろきょろ';
export const SONG_ART = { march: 'm4heitai', lull: 'm4hitsuji', dance: 'm4kutsu' };
export const SONG_CUE = { march: 'c14_cue_march', lull: 'c14_cue_lullaby', dance: 'c14_cue_dance' };
const SONG_COL = { march: ['#4a1410', '#ffd8a8'], lull: ['#141c4a', '#d0e0ff'], dance: ['#4a1038', '#ffd0f0'] };
const NOTE = ['#ff6ab0', '#ffb03a', '#5ad88a', '#4ab8ff'];
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;

export function tag(x, tx, ty, text, base, [bg, fg]) {
  x.font = 'bold 7px sans-serif';
  const wd = Math.ceil(x.measureText(text).width) + 8;
  x.globalAlpha = base * 0.92;
  x.fillStyle = bg;
  x.fillRect(Math.round(tx - wd / 2), Math.round(ty - 5), wd, 10);
  x.globalAlpha = base;
  x.fillStyle = fg;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillText(text, tx, ty + 0.5);
  x.textAlign = 'start';
  x.textBaseline = 'alphabetic';
}
// いまの しるし（{ text, col, art, who }。ない 時 null）
export function c14aMark(c, nameOf = () => '') {
  if (!c?.alive) return null;
  if (c.species === C14A_RAT) return c.listen14 ? { text: LISTEN_TAG, col: ['#3a1a50', '#f0d8ff'], art: 'm4onpu' } : c.daze14 ? { text: DAZE_TAG, col: ['#0a2a1a', '#c0ffd8'], art: 'quest' } : null;
  if (c.species !== C14A_PIPER || !SONGS[c.song14]) return null;
  const who = c.song14 === 'dance' ? nameOf(c.who14) : '';
  return { text: who ? `踊りの曲：${who}だけ守れ！` : SONGS[c.song14].tag, col: SONG_COL[c.song14], art: SONG_ART[c.song14] };
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c14aDraw(scene, x, m, c, px, py, w, h, base) {
  void m;
  const k = c14aMark(c, (id) => scene?.c?.get?.(id)?.name || '');
  if (!k) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2, top = Math.max(12, py - 6);
  x.save();
  x.globalAlpha = base;
  for (let i = -1; i < 2; i++) P(x, k.art, cx + i * 19, top + Math.sin(now * 5 + i * 1.3) * 2.4 - (i ? 0 : 3), i ? 13 : 18, { a: base, c: k.art === 'quest' ? '#ffe9a0' : NOTE[i + 1], r: Math.sin(now * 4 + i) * 0.14 });
  x.restore();
  // 札は 技の 絵（ひつじ など）より 手前に: ここでは おぼえるだけ。c14aFront が さいごに かく
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.62 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}

// 札（battle.js が 技の 絵の あとに よぶ）
export function c14aFront(scene, x) {
  const t = scene?.c14Tag;
  if (!t) return;
  scene.c14Tag = null;
  x.save();
  if (t.m) x.setTransform(t.m);
  tag(x, t.x, t.y, t.text, t.base, t.col);
  x.restore();
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
export function c14aPresent(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const nm = (id) => scene.c?.get?.(id)?.name || '仲間';
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); };
  if (ev.c14aDown) {
    good(ev.c14aDown.kind === 'rat' ? `${RAT_SHORT}の目が、覚めた！` : `${PIPER_SHORT}は、笛を下ろした！`);
    return;
  }
  if (ev.c14aHush) good('笛の音を、消した！');
  else if (ev.c14aListen) warn('耳をすませた！音を消せ！');
  else if (ev.c14aCall) warn(`子ネズミが、${ev.c14aCall.n}ひき来た！`);
  // 曲ごとの 合図の 音（F班の SFX）と、曲の 名前（音を 消して いても わかる）。そなえ方は 文と 札に 出る（大きな 知らせは 14字 くらいまで）
  else if (ev.c14aSong) warn(`${SONGS[ev.c14aSong.song].name}を、吹き始めた！`, SONG_CUE[ev.c14aSong.song]);
  else if (ev.c14aDo) {
    const d = ev.c14aDo, n = d.kept?.length || 0;
    if (d.song === 'march' && n) good(n >= d.n ? 'みんなで、ふんばった！' : `${n}人が、ふんばった！`, 'buff');
    if (d.song === 'lull' && !d.slept?.length) good('だれも、ねむらなかった！');
    if (d.song === 'dance' && d.held) good(`${nm(d.who)}は、踊らなかった！`);
    if (d.song === 'march') scene.shake?.(400, 3);
  }
}
