// 第6部 第1章 第3幕 10-3「針を、渡す」: 戦いの 中の 短い 場面（家族 みんなの ボタン）※ ネタバレ注意。文と 間は shared/data/c18c-battle.js・時間を はかるのは サーバー（shared/battle-c18c.js の c18cHold）
// ・サーバーの ようす needle18 { step: open → ask → give, by } を 見るだけ。途中から 入った 人・つなぎ直した 人にも、今の 所から 出る。needle18 が null に なったら とじる
// ・open … 折れた 針の 大写しと 一言 ／ ask … 三本の 針の 大写しと ボタン（一番 早い 人。のこり時間の 線つき）／ give … ボタンを しまって、間
// ・ボタンは 指・Enter／スペース／Z・コントローラーの A。自分の 番で なくても・倒れて いても 押せる。トワの 顔は うつさない・説明は しない
// ・絵が かけない 端末でも 止まらない（暗い 幕と ボタンだけ）
import { el } from './ui/dom.js';
import { makeCanvas } from './render/pixel.js';
import { BATTLE18C } from '../shared/data/c18c-battle.js';

const N = BATTLE18C.needle;
const CSS = `.needle18 { position: absolute; inset: 0; z-index: 60; background: #0c1018; opacity: 0; transition: opacity .35s; display: flex; flex-direction: column; align-items: center; justify-content: flex-end; padding-bottom: max(9vh, 28px); }
.needle18.on { opacity: 1; }
.needle18 canvas { position: absolute; inset: 0; width: 100%; height: 100%; }
.needle18 .n18-say { position: relative; margin-bottom: 14px; padding: 8px 18px; border-radius: 12px; background: rgba(10, 14, 26, .82); color: #fff; font-size: var(--fs-body, 17px); min-height: 1.5em; }
.needle18 .n18-say:empty { visibility: hidden; }
.needle18 .n18-btn { position: relative; min-width: 220px; min-height: 60px; padding: 12px 30px; border-radius: 16px; border: 2px solid #f0e4c4; background: #4a3a28; color: #fff8e4; font-size: 22px; font-weight: 700; touch-action: manipulation; }
.needle18 .n18-btn:active, .needle18 .n18-btn.sent { background: #7c6440; }
.needle18 .n18-bar { position: relative; width: 220px; height: 5px; margin-top: 10px; border-radius: 3px; background: #2c2c34; overflow: hidden; }
.needle18 .n18-bar i { display: block; height: 100%; background: #f0e4c4; animation: n18bar linear forwards; }
@keyframes n18bar { from { width: 100%; } to { width: 0; } }`;
let css = false;

function cut(S, id) {
  S.cut = id; S.pic = null; S.t0 = performance.now();
  import('./render/c18c-cut-art.js').then((m) => { if (S.cut !== id || S.off) return; const k = Math.min(globalThis.devicePixelRatio || 1, 1.5), W = Math.max(2, Math.round(S.box.clientWidth * k)), H = Math.max(2, Math.round(S.box.clientHeight * k)); S.cv.width = W; S.cv.height = H; S.pic = m.paintCut18c(id, W, H); }).catch((e) => console.warn('needle18', e));
}
function frame(S) {
  if (S.off) return;
  if (!S.box.isConnected) { closeNeedle(S.scene); return; } // 戦いの 画面が とじた
  S.raf = requestAnimationFrame(() => frame(S));
  const n = performance.now();
  if (!S.pic || n - (S.last || 0) < 30) return;
  S.last = n;
  const g = S.cv.getContext('2d');
  try { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; if (S.pic.base) g.drawImage(S.pic.base, 0, 0, S.cv.width, S.cv.height); S.pic.tick?.(g, (n - S.t0) / 1000); } catch (e) { console.warn('needle18', e); S.pic = null; }
}
// 決まった 間で 流す（steps: { cut } { sfx } { say } と ms）
function play(S, steps, late) {
  let at = 0;
  for (const s of steps) {
    if (!late || s.cut) S.timers.push(setTimeout(() => { if (S.off) return; if (s.cut) cut(S, s.cut); if (s.sfx) S.scene.game.audio?.sfx?.(s.sfx); if (s.say) S.say.textContent = `${s.say[0]}「${s.say[1]}」`; }, late ? 0 : at));
    at += s.ms || 0;
  }
}
function press(S) {
  if (S.step !== 'ask' || S.sent) return;
  const me = S.scene.mine?.[0];
  if (!me) return;
  S.sent = true;
  S.btn.classList.add('sent');
  S.scene.game.audio?.sfx?.('ok');
  S.scene.game.net.send({ t: 'battle', actor: me, cmd: { type: 'needle18' } });
}
function open(scene) {
  if (!css) { css = true; document.head.append(el('style', { text: CSS })); }
  const S = { scene, step: '', timers: [], off: false, sent: false };
  S.cv = makeCanvas(2, 2);
  S.say = el('div', { class: 'n18-say' });
  S.box = el('div', { class: 'needle18' }, S.cv, S.say);
  S.handler = { onNav: (a) => { if (a === 'a') press(S); } }; // 場面の 間は、うしろの コマンドを うごかさない
  scene.root.append(S.box);
  scene.game.input?.push?.(S.handler);
  requestAnimationFrame(() => S.box.classList.add('on'));
  frame(S);
  return S;
}
export function closeNeedle(scene) {
  const S = scene?.needle18;
  if (!S) return;
  scene.needle18 = null;
  S.off = true;
  S.timers.forEach(clearTimeout);
  cancelAnimationFrame(S.raf);
  scene.game.input?.pop?.(S.handler);
  S.box.classList.remove('on');
  setTimeout(() => S.box.remove(), 380);
}
// まいフレーム（battle-c18.js の c18Draw から。c … ほころび）
export function needleUpdate(scene, c) {
  const n = c.needle18;
  if (!n || typeof document === 'undefined' || !scene.root) { if (scene.needle18) closeNeedle(scene); return; }
  const S = scene.needle18 || (scene.needle18 = open(scene)), first = !S.step;
  if (S.step === n.step) return;
  S.step = n.step;
  if (n.step === 'open') play(S, N.open, false);
  else if (n.step === 'ask') {
    S.say.textContent = '';
    cut(S, N.cut);
    if (scene.mine?.length) {
      S.btn = el('button', { class: 'n18-btn', type: 'button', text: N.button });
      S.btn.addEventListener('click', (e) => { e.stopPropagation(); press(S); });
      S.bar = el('div', { class: 'n18-bar' }, first ? null : el('i', { style: { animationDuration: `${N.wait}ms` } }));
      S.box.append(S.btn, S.bar);
    }
  } else {
    S.btn?.remove(); S.bar?.remove();
    if (S.cut !== N.cut) cut(S, N.cut);
    if (n.by) S.say.textContent = `${n.by}が、針を一本、差し出した。`;
    play(S, N.close, false);
  }
}
