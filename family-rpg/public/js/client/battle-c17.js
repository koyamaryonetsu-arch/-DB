// 第5部 第3章「落ちてきた星」の ボスの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c17.js・battle-c17a.js）※ ネタバレ注意
// ・技の 絵は ぜんぶ render/skfx-m15.js。ここは「今 どう すれば よいか」の しるしと 命令だけ
// ・★ 色だけで 見分けさせない: 人の まどには 字（「ぴかぴか」「次の技が大」）・ボスの 上には 形と 字の 札
// ・目に 安全に: しるしは ゆっくり ゆらすだけ（点めつ しない）
// ・ようすの 絵（c17a_pikapikan~foam など）は battle-mon-state.js
import { RAISE } from '../shared/data/abilities-c17a.js';
import { SAY } from '../shared/data/abilities-c17b.js';
import { CALL } from '../shared/data/abilities-c17c.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m15-props.js';
import './render/skfx-m15b-props.js';
import './render/skfx-m15c-props.js';
import './render/skfx-m15d-props.js';
import { drawFriend17, friendIn17, nameBack17, numbers17, tagWho17, warmFriend17, zeroPick17 } from './battle-c17d.js';
import { TRAP_LABEL, NO_REACH_TRAPS } from './battle-earth.js';
import { warmArt } from './render/skfx-m10.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';

export const C17_RAISE = 'c17raise', C17_SAY = 'c17say', C17_CALL = 'c17call';
const SEND = { [C17_RAISE]: RAISE, [C17_SAY]: SAY, [C17_CALL]: CALL };
export const C17_CMDS = new Set(Object.keys(SEND)); // ある 時は カーソルを はじめから ここ（battle.js の cmdAt）
export const C17_POSES = { cleaner: ['foam', 'shine', 'clean'], counter: ['count', 'dizzy', 'calm'], claw: ['hold', 'drop', 'calm'], zero: ['oh', 'calm'] };
// つままれた 人の まどの しるし「荷物　4」（地われと おなじ data-trap）・「手をのばす」は 出さない
const CLAW = 'c17claw';
TRAP_LABEL[CLAW] = '荷物';
NO_REACH_TRAPS.add(CLAW);
const nameOf = (scene, id) => (scene.allies?.() || []).find((a) => a.id === id)?.name || '仲間';
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c17Kind && e.alive) || null;
const NOW = ['#3a2a08', '#ffe9a0'];

// ───────────── ボスごと: 札（16字まで）・数の しるし・命令・知らせ ─────────────
const item = (text, value, tag) => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual' });
const KIT = {
  cleaner: {
    mark: (c) => (c.rest17 ? { text: '自分を磨き中：今だ！', col: NOW, art: 'bigstar' } : c.foam17 ? { text: `お次の方、どうぞ！あと${c.left17}人`, col: ['#14507c', '#f0fcff'], art: 'm15awa', dots: 1 } : null),
    // ぴかぴかに なった 人の 数だけ、泡が 大きく なる
    dots: (c) => ({ n: c.left17 + (c.shiny17 || []).length, got: (c.shiny17 || []).length, art: 'm15awa' }),
    state: (c, me) => (c.foam17 ? ((c.shiny17 || []).includes(me) ? 'clean' : 'foam') : c.rest17 ? 'rest' : ''),
    items: (c, me) => {
      if (c.rest17) return { items: [], info: '自分を磨くのに夢中で、すきだらけだ！今のうちに、思い切り攻撃しよう！' };
      if (!c.foam17) return { items: [], info: '' };
      if ((c.shiny17 || []).includes(me)) return { items: [], info: (c.big17 || []).includes(me) ? 'あなたは、もうぴかぴか！次の技が大きくなる。得意な技を出そう！' : `あなたは、もうぴかぴか！あと${c.left17}人で、全員ぴかぴかだ！` };
      return { items: [item('手を上げる', C17_RAISE, `あと${c.left17}人`)], info: '「手を上げる」と、泡で洗ってもらえる！次の技が大きくなる。全員ぴかぴかで、大チャンス！' };
    },
    say: (ev, warn, good) => {
      if (ev.c17aAll) return good('全員ぴかぴか！今だ！');
      if (ev.c17aRaise) return good(`ぴかぴか！あと${ev.c17aRaise.left}人！`, 'buff');
      if (ev.c17aWash) return good(`つるん！…ぴかぴか！あと${ev.c17aWash.left}人`, 'buff');
      if (ev.c17aFoam) return warn('お次の方、どうぞ！', 'buff');
      return false;
    },
    down: '手が、ぴたりと止まった',
  },
  // カゾエール: 今の 数（大きな 字）と、あと いくつ ずらせば よいか
  counter: {
    mark: (c) => (c.rest17 ? { text: '目が回っている：今だ！', col: NOW, art: 'spiral' } : c.count17 === 1 ? { text: '次は0！光るぞ！', col: ['#7c2408', '#ffe8d0'], art: 'm15bn0', dots: 1 } : c.count17 ? { text: `今「${c.count17}」！あと${c.left17}回`, col: ['#3c2468', '#f4ecff'], art: `m15bn${c.count17 > 7 ? 10 : c.count17 > 4 ? 7 : 4}`, dots: 1 } : null),
    dots: (c) => { const n = Math.min(7, c.need17); return { n, got: Math.floor((c.held17 / c.need17) * n), art: 'm15bnq' }; },
    state: (c) => (c.rest17 ? 'rest' : c.count17 === 1 ? 'last' : c.count17 ? 'count' : ''),
    items: (c) => {
      if (c.rest17) return { items: [], info: '数が分からなくなって、目が回っている！今のうちに、思い切り攻撃しよう！' };
      if (!c.count17) return { items: [], info: '' };
      const it = [item('ちがう数を言う', C17_SAY, `あと${c.left17}回`)];
      return { items: it, info: c.count17 === 1 ? '次は0で、まぶしく光る！「ちがう数を言う」か、防御だ！' : '「ちがう数を言う」と、数が2つずれる！何の数でもいい。技を使っても、1つずれるぞ！' };
    },
    say: (ev, warn, good) => {
      if (ev.c17bLost) return good('目が、ぐるぐる！今だ！');
      if (ev.c17bLight) return warn('0の光！', 'holy');
      if (ev.c17bSay) return good(`数がずれた！あと${ev.c17bSay.left}回！`, 'buff');
      if (ev.c17bSlip) return ev.c17bSlip.big ? good(`歌で数がずれた！あと${ev.c17bSlip.left}回`, 'buff') : false;
      if (ev.c17bTick) return ev.c17bTick.n === 1 ? warn('次は、0だ！') : false;
      if (ev.c17bStart) return warn('10から、数えます！', 'buff');
      return false;
    },
    down: '指が、ぴたりと止まった',
  },
  // ツマミーア: つままれた 人の 番号の 札
  claw: {
    mark: (c) => (c.rest17 ? { text: '荷物の下：今だ！', col: NOW, art: 'm15chako' } : c.held17 ? { text: `荷物「${c.num17}」！名前をよぼう`, col: ['#5c3010', '#fff0c8'], art: 'm15cfuda' } : null),
    state: (c, me) => (c.rest17 ? 'rest' : c.held17 ? `${c.held17 === me ? 'me' : 'held'}${c.held17}` : ''),
    items: (c, me, scene) => {
      if (c.rest17) return { items: [], info: '自分の荷物が、頭に落ちて、すきだらけだ！今のうちに、思い切り攻撃しよう！' };
      if (!c.held17 || c.held17 === me) return { items: [], info: '' };
      return { items: [item('名前をよぶ', C17_CALL)], info: `${nameOf(scene, c.held17)}が、つままれた！「名前をよぶ」と、びっくりして、手がすべるぞ！` };
    },
    say: (ev, warn, good) => {
      if (ev.c17cSlip) return good('荷物が、ごちん！今だ！');
      if (ev.c17cDrop) return warn('おとどけでーす！', 'smash');
      if (ev.c17cPinch) return warn('名前をよんで、助けよう！');
      return false;
    },
    down: 'つめが、そっと開いた',
  },
  // ゼロバン: 番号札の 人の 名前が 番号に なる（人の まど … battle-c17d.js）
  zero: {
    mark: (c) => (c.hush17 ? null : c.rest17 ? { text: 'びっくり中：今だ！', col: NOW, art: 'bigstar' } : c.tags17?.length ? { text: `「${c.nums17[0]}番」の名前をよぼう`, col: ['#34406c', '#f4f6ff'], art: 'm15dfuda' } : (c.big17 || []).length > 1 ? { text: 'みんなの技が大：今だ！', col: NOW, art: 'bigstar' } : null),
    state: (c, me) => (c.hush17 ? 'hush' : `${c.rest17 ? 'rest' : ''}${(c.tags17 || []).includes(me) ? 'me' : ''}${(c.tags17 || []).join()}`),
    items: (c, me, scene) => {
      if (c.hush17) return { items: [], info: '…とても、静かだ。小さな声が、聞こえる気がする…。' };
      if ((c.tags17 || []).includes(me)) return { items: [], info: '番号のままだと、力が半分だ！名前をよばれるまで、守りや回復をしよう！' };
      const who = tagWho17(scene, c, me);
      if (!who.length) return { items: [], info: c.rest17 ? 'びっくりして、動けない！今のうちに、思い切り攻撃しよう！' : '' };
      return { items: [item('名前をよぶ', C17_CALL, who.length > 1 ? `${who.length}人` : '')], info: `${who[0].name}の「名前をよぶ」と、札が外れて、次の技が大きくなるぞ！` };
    },
    say: (ev, warn, good, scene) => {
      if (ev.c17dKyu) { nameBack17(scene, ev.c17dKyu.id, 1); return true; }
      if (ev.c17dFriend) { friendIn17(scene, ev.c17dFriend); return good(`${ev.c17dFriend.name}が来てくれた！`, 'buff'); }
      if (ev.c17dCall) { nameBack17(scene, ev.c17dCall.who); return true; }
      if (ev.c17dKeep) { nameBack17(scene, ev.c17dKeep.who); return true; }
      if (ev.c17dStage) return ev.c17dStage.n === 1 ? warn('なぜ、呼ぶのですか', 'buff') : warn('全員に、番号を…', 'buff');
      if (ev.c17dTag) return warn('番号札！名前をよぼう！');
      return false;
    },
    down: '札が、もう、くっつかない',
  },
};

// いまの 札。ない 時 null
export function c17Mark(c) {
  if (!c?.alive || !c.c17Kind || c.down17) return null;
  return KIT[c.c17Kind].mark(c);
}

// ───────────── 人の まどの しるし（サーバーの ようすが かわった 時だけ）─────────────
const CSS = `.b-mem.c17-shiny, .b-mem.c17-big { box-shadow: 0 0 0 2px #8ad8ff inset, 0 0 10px rgba(138, 216, 255, 0.5); }
.b-mem.c17-big { box-shadow: 0 0 0 2px #ffd84a inset, 0 0 12px rgba(255, 216, 74, 0.6); }
.b-mem.c17-shiny::after, .b-mem.c17-big::after { position: absolute; right: 46px; top: -5px; padding: 0 6px; border-radius: 8px; font-size: 11px; font-weight: 700; line-height: 17px; color: #fff; z-index: 3; pointer-events: none; }
.b-mem.c17-shiny::after { content: 'ぴかぴか'; background: #1c6a9c; }
.b-mem.c17-big::after { content: '次の技が大！'; background: #a05a08; }`;
let css = false;
function boxes(scene, c) {
  const on = c.alive && !c.down17, big = on ? c.big17 || [] : [], shiny = on ? c.shiny17 || [] : [], key = `${big.join()}|${shiny.join()}`;
  if ((scene.c17Boxes ?? '|') === key || typeof document === 'undefined') return;
  scene.c17Boxes = key;
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) { s.box?.classList?.toggle('c17-big', big.includes(k)); s.box?.classList?.toggle('c17-shiny', !big.includes(k) && shiny.includes(k)); }
}

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c17Draw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c17Kind) return;
  const K = KIT[c.c17Kind], now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    boxes(scene, c);
    if (c.c17Kind === 'zero') { numbers17(scene, c); warmFriend17(scene, c); }
    refresh17(scene, c);
    if (c.held17) TRAP_LABEL[CLAW] = `荷物　${c.num17}`;
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c17Warm && now > 1) { scene.c17Warm = 1; warmArt(c.species, [0]); }
    if (now > 3 && !scene.c17Pose) { scene.c17Pose = 1; for (const k of C17_POSES[c.c17Kind]) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
  }
  if (c.c17Kind === 'zero' && scene) { drawFriend17(scene, x, py, h, base); scene.c17At = { m: x.getTransform?.(), w, base }; if (scene.c17Name?.big) return; }
  const k = c17Mark(c);
  if (!k) return;
  const top = Math.max(18, py + 2);
  x.save();
  x.globalAlpha = base;
  for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 8 + Math.sin(now * 2 + s) * 2, 28, { a: base, ...(k.art === 'bigstar' ? { c: '#ffe04a' } : k.art === 'spiral' ? { c: '#ffe04a', r: now } : {}) });
  if (k.dots) { const d = K.dots(c); if (d.n > 1) for (let i = 0; i < d.n; i++) P(x, d.art, cx + (i - (d.n - 1) / 2) * 20, top - 2, i < d.got ? 20 : 12, { a: base * (i < d.got ? 1 : 0.4) }); }
  x.restore();
  scene.c14Tag = { m: x.getTransform?.(), x: cx, y: portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、えらべる 命令が かわったら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh17(scene, c) {
  const now = KIT[c.c17Kind].state(c, scene.myActor?.id ?? scene.myActor), was = scene.c17Now;
  scene.c17Now = now;
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
export function c17CmdItems(scene, a) {
  const g = a && bodyOf(scene);
  return g && !g.down17 ? KIT[g.c17Kind].items(g, a.id, scene) : { items: [], info: '' };
}
export function c17CmdPick(scene, a, value) {
  if (!C17_CMDS.has(value)) return false;
  const g = value === C17_CALL && bodyOf(scene);
  if (g?.c17Kind === 'zero' && zeroPick17(scene, g, a, SEND[value])) return true;
  scene.send({ type: 'ability', id: SEND[value] });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
// 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）。16字まで
export function c17Present(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.banner(t, 'danger'); return true; };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.banner(t, 'combo'); return true; };
  if (ev.c17Down) { good(KIT[ev.c17Down.kind].down); return; }
  for (const K of Object.values(KIT)) if (K.say(ev, warn, good, scene)) return;
}
