// 謎解きの扉の 画面（調べる 窓・手帳・伝える 札）。サーバーは shared/world/mystery.js（送られて くるのは 自分の 分だけ）
//   窓 … 物を 調べると 出る。中の 図と 仕掛けは mystery-ui.js（名探偵は mystery-case-ui.js）
//   手帳 … 見つけた 物・ヒント。右上の「手帳」・T・M（コントローラーは SELECT か L2）
//   伝える … 言葉の 札を つないで チャットへ（ふつうの チャット { t: 'chat' } を 送る だけ）
import { el, askText, confirmBox, toast } from './ui/dom.js';
import { padNav } from './ui/padnav.js';
import { LOW } from './ui/land-css.js';
import { MY_VIEWS, MY_UIS, symEl, board } from './mystery-ui.js';
import './mystery-case-ui.js';
import { drawFind } from './render/mystery-find.js';
import { drawFace } from './render/mystery-face.js';
import { isMyMap } from '../shared/data/mystery.js';

export { MY_VIEWS, MY_UIS };
const CSS = `
.my-back { z-index: 2; background: rgba(4, 4, 14, 0.62); }
.my { position: absolute; z-index: 3; inset: calc(6px + var(--safe-t)) calc(6px + var(--safe-r)) calc(6px + var(--safe-b)) calc(6px + var(--safe-l)); margin: auto; max-width: 860px; max-height: 620px; box-sizing: border-box; padding: 10px; background: #0a0b1c; overflow: hidden; display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto; }
.my-top { display: flex; align-items: center; gap: 0.5em; line-height: 1.25; }
.my-top .t { flex: 1; min-width: 0; font-weight: bold; font-size: 1.12em; color: var(--accent); } .my-top small { display: block; font-size: 0.78em; font-weight: normal; color: #cdd0ee; }
.my .btn { min-height: 42px; padding: 0.1em 0.8em; touch-action: manipulation; }
.my-body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-content: start; }
.my-look { display: grid; gap: 10px; align-content: start; min-width: 0; }
.my-art { width: 100% !important; border-radius: 8px; background: #14142a; display: block; aspect-ratio: 4 / 3; max-height: 34vh; object-fit: contain; }
.my.has .my-art { max-height: 16vh; } .my.ui .my-art { display: none; }
.my-body { grid-row: 2; } .my-more { position: absolute; z-index: 2; left: 50%; transform: translateX(-50%); font: inherit; font-size: 0.86em; color: #1a1000; background: rgba(255, 224, 138, 0.95); border: 0; border-radius: 99px; padding: 3px 14px; line-height: 1.4; touch-action: manipulation; box-shadow: 0 0 0 3px #0a0b1c; } .my-more[hidden] { display: none; }
.my-txt { font-size: 1.06em; line-height: 1.65; white-space: pre-line; } .my-txt.fog { color: #aeb0cc; } .my-txt .bad { color: #ffb0a0; font-weight: bold; }
.my-main { min-width: 0; display: grid; justify-items: center; align-content: start; gap: 8px; }
.my-main > * { max-width: 100%; }
.my-foot { display: flex; flex-wrap: wrap; gap: 7px; } .my-foot .btn { flex: 1 1 30%; } .my-foot:empty { display: none; }
.my .btn.go { font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; } .my .btn.go:disabled { opacity: 0.45; }
.my-talk { font-size: 0.86em; line-height: 1.4; color: #dfe2fa; max-height: 4.2em; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; border-top: 1px solid rgba(255, 255, 255, 0.18); padding-top: 5px; } .my-talk:empty { display: none; } .my-talk b, .my-log b { color: var(--accent); font-weight: normal; } .my-talk .no, .my-log .no { color: #ffd98a; }
.my-bd { display: block; max-width: 100%; } .my-cap { font-size: 0.9em; color: #cdd0ee; text-align: center; line-height: 1.45; }
.my-row:has(> .my-ov) { width: 100%; --oh: min(36vh, 300px); } .my-col { width: 100%; display: grid; grid-template-columns: minmax(0, 1fr); gap: 8px; justify-items: center; } .my-row { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; justify-content: center; } .my-eqs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.my-ov { position: relative; aspect-ratio: var(--ar); width: min(100%, calc(var(--ar) * var(--oh, min(46vh, 340px)))); } .my-ov > canvas { width: 100% !important; height: 100%; }
.my-hit { position: absolute; padding: 0; border: 0; background: none; border-radius: 6px; touch-action: manipulation; }
.my-btns { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.my-key { font: inherit; color: #fff; min-width: 54px; min-height: 54px; padding: 4px; border: 2px solid rgba(255, 255, 255, 0.35); border-radius: 10px; background: #1a1c3c; display: grid; justify-items: center; align-content: center; touch-action: manipulation; } .my-key.on { border-color: var(--accent); background: #3a3664; }
.my-dig { display: flex; gap: 10px; } .my-dig > div { display: grid; justify-items: center; gap: 4px; } .my-dig b { font-size: 2em; width: 1.7em; text-align: center; background: #f4ecd8; color: #2a1c10; border-radius: 6px; line-height: 1.35; } .my-dig .btn { width: 3.4em; }
.my-books { display: flex; gap: 4px; align-items: flex-end; padding: 8px 8px 0; border-bottom: 8px solid #7a4a24; } .my-books button { font: inherit; font-weight: bold; width: 44px; height: 112px; padding: 0; color: var(--t); border: 2px solid rgba(0, 0, 0, 0.6); border-radius: 5px 5px 0 0; background: linear-gradient(90deg, rgba(255, 255, 255, 0.35), transparent 30%, rgba(0, 0, 0, 0.3)), var(--c); touch-action: manipulation; } .my-books button.on { transform: translateY(-12px); outline: 3px solid #fff; }
.my-lev { display: flex; gap: 6px; } .my-lev button { font: inherit; color: #fff; width: 42px; padding: 4px 0; display: grid; justify-items: center; gap: 2px; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 8px; background: #1a1c3c; touch-action: manipulation; } .my-lev i { position: relative; width: 12px; height: 78px; border-radius: 6px; background: #05060f; border: 1px solid #55597c; } .my-lev i::before { content: ''; position: absolute; left: -8px; width: 26px; height: 26px; border-radius: 50%; bottom: 0; background: radial-gradient(circle at 35% 30%, #ffb0a8, #c03038 55%, #60101c); } .my-lev .up i::before { bottom: 50px; } .my-lev .up { background: #3a3664; border-color: var(--accent); }
.my-seq { display: flex; flex-wrap: wrap; gap: 4px; justify-content: center; } .my-seq span { min-width: 34px; height: 34px; display: grid; place-items: center; border: 1px dashed rgba(255, 255, 255, 0.4); border-radius: 6px; color: #9a9ec4; } .my-seq span.in { border-style: solid; background: #2a2c54; } .my-seq.kana span { font-size: 1.4em; min-width: 46px; height: auto; min-height: 46px; color: #fff; } .my-seq em { display: flex; gap: 2px; padding: 3px 0; } .my-seq em canvas { width: 24px !important; }
.my-ctl { display: grid; gap: 8px; } .my-ctl .r { display: flex; gap: 6px; align-items: center; } .my-ctl small { width: 4em; } .my-ctl .btn { width: 3.4em; } .my-now { font-size: 1.4em; text-align: center; }
.my-row > canvas { width: 170px !important; }
.my-kana { display: flex; flex-direction: row; gap: 3px; width: 100%; max-width: 390px; } .my-kana > div { flex: 1; min-width: 0; display: grid; gap: 3px; grid-auto-rows: 1fr; } .my-kana button { font: inherit; width: 100%; height: 38px; padding: 0; color: #fff; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 6px; background: #1a1c3c; touch-action: manipulation; }
.my-pairs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .my-pairs span { display: flex; align-items: center; gap: 6px; padding: 5px 12px 5px 8px; border-radius: 8px; background: #20234a; font-size: 1.1em; }
.my.bk { grid-template-rows: auto auto minmax(0, 1fr) auto; } .my-tabs { display: flex; gap: 5px; overflow-x: auto; } .my-tabs button { font: inherit; flex: none; color: #fff; min-width: 46px; min-height: 38px; padding: 2px 8px; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 8px; background: #14162e; display: flex; align-items: center; justify-content: center; } .my-tabs button.sel { border-color: var(--accent); background: #3a3664; }
.my-bk { min-height: 0; display: grid; gap: 8px; grid-template-rows: minmax(0, 0.8fr) minmax(0, 1fr); } .my-list { min-height: 0; overflow-y: auto; display: grid; grid-auto-rows: max-content; gap: 5px; align-content: start; padding: 3px; } .my-list button { font: inherit; color: #fff; text-align: left; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 0 8px; align-items: center; min-height: 46px; padding: 3px 9px; border: 2px solid rgba(255, 255, 255, 0.2); border-radius: 8px; background: #14162e; } .my-list button.sel { border-color: var(--accent); background: #2c2e5a; } .my-list small { display: block; color: #bfc3e6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-list i { font-style: normal; font-size: 0.8em; color: #a8e0b0; } .my-list .my-rib + i:empty { display: none; } .my-list button.end { opacity: 0.72; } .my-rib { display: inline-block; width: 11px; height: 22px; background: #ff7a9a; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%); } .my-list .r { display: flex; align-items: center; gap: 6px; }
.my-one { min-height: 0; overflow-y: auto; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; padding: 9px; display: grid; gap: 9px; align-content: start; justify-items: center; } .my-one .my-txt { justify-self: stretch; } .my-one .hd { justify-self: stretch; display: flex; align-items: center; gap: 0.5em; font-weight: bold; } .my-one .hd span { flex: 1; } .my-none { color: #aeb0cc; padding: 1em; text-align: center; }
.my-tell { z-index: 5; max-height: 560px; grid-template-rows: auto auto auto minmax(0, 1fr) auto; } .my-log { font-size: 0.92em; line-height: 1.45; max-height: 6em; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; } .my-line { font: inherit; text-align: left; min-height: 46px; padding: 5px 10px; color: #2a1c10; background: #f8f2e2; border: 0; border-radius: 8px; white-space: pre-wrap; } .my-line.no { color: #8a7c68; }
.my-ws { min-height: 0; overflow-y: auto; display: grid; gap: 6px; align-content: start; padding: 3px; } .my-ws h3 { margin: 3px 0 0; font-size: 0.86em; font-weight: normal; color: #cdd0ee; } .my-ws div { display: flex; flex-wrap: wrap; gap: 6px; } .my-ws button { font: inherit; color: #fff; min-width: 42px; min-height: 40px; padding: 2px 10px; border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 8px; background: #20234a; touch-action: manipulation; } .my-ws .q button { background: #1c4a44; } .my-ws .kn { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; } .my-ws .kn button { min-width: 0; padding: 0; min-height: 36px; }
.my .pad-focus, .my-tell .pad-focus { outline: 3px solid #fff !important; outline-offset: 0 !important; box-shadow: 0 0 0 5px #ff9d2e !important; }
body:has(> #app .my, #ui > .my) #toast { top: auto; bottom: calc(8px + var(--safe-b)); }
.my-hud.new::after { content: ''; display: inline-block; width: 0.55em; height: 0.55em; margin-left: 0.3em; border-radius: 50%; background: #ff6a4c; }
@media (orientation: landscape) { .my-body.two { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); } .my-body.one .my-look { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); align-items: start; } .my-art { max-height: 60vh; } .my.has .my-art { display: block; max-height: 28vh; } .my-bk { grid-template-rows: minmax(0, 1fr); grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); } .my-foot .btn { flex: 1 1 20%; } }
@media ${LOW} { .my { gap: 5px; padding: 7px 9px; } .my .btn { min-height: 36px; } .my-top small { display: inline; margin-left: 0.7em; } .my.has .my-art { max-height: 25vh; order: 2; } .my.ui .my-art { display: none; } .my-ov, .my-row:has(> .my-ov) { --oh: calc(100vh - 142px); } .my-col:has(> .my-ov) { display: flex; align-items: center; justify-content: center; } .my-col > .my-ov { flex: 0 1 auto; } .my-ov + .my-cap { flex: none; width: 7.6em; font-size: 0.8em; } .my-row:has(> .my-ov) { flex-wrap: nowrap; } .my-ov + .my-btns { flex: none; width: 100px; } .my-talk { max-height: 1.75em; padding-top: 3px; } .my-talk > div { flex: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-txt { font-size: 1em; line-height: 1.5; } .my-key { min-width: 46px; min-height: 46px; } .my-books button { height: 92px; width: 38px; } .my-lev button { width: 37px; } .my-kana button { height: 29px; } .my-seq.kana span { min-width: 40px; min-height: 40px; font-size: 1.2em; } .my-seq.kana { flex-wrap: nowrap; } .my-row:has(> .kana) { flex-wrap: nowrap; } .my-row:has(> .kana) .btn { white-space: nowrap; padding: 0 6px; } .my-log { max-height: 3em; } .my-tabs button { min-height: 34px; } .my-row > canvas { width: 140px !important; } .my-lev i { height: 66px; } .my-lev .up i::before { bottom: 39px; } }
@media (orientation: portrait) and (max-width: 380px) { .my-books button { width: 40px; } .my-lev { gap: 3px; } .my-lev button { width: 36px; } .my-kana { gap: 2px; } .my.bk .my-top { flex-wrap: wrap; } .my.bk .my-top .t { flex: 1 0 100%; } .my.bk .my-top small { display: inline; margin-left: 0.8em; } .my.bk .my-top .btn { flex: 1 1 auto; padding: 0 0.3em; } }
@media (orientation: portrait) and (max-height: 700px) { .my { gap: 6px; padding: 8px; } .my.has .my-art { display: none; } .my-art { max-height: 26vh; } .my .btn { min-height: 38px; } .my-txt { font-size: 1em; line-height: 1.5; } .my-talk { max-height: 1.75em; padding-top: 3px; } .my-talk > div { flex: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-body, .my-main, .my-col, .my-row { gap: 6px; } .my-ov, .my-row:has(> .my-ov) { --oh: calc(100vh - 340px); } .my-key { min-width: 46px; min-height: 46px; } .my-btns { gap: 6px; } .my-row > canvas { width: 116px !important; } .my-books button { height: 92px; } .my-kana button { height: 31px; } .my-seq.kana span { min-width: 40px; min-height: 40px; font-size: 1.2em; } .my-main > canvas, .my-main > .my-col > canvas { max-height: calc(100vh - 330px); object-fit: contain; } }`;
const QUICK = ['だれか分かる？', 'これ、見てほしい', '分かった！', 'もう一度言って', '試してみるね', '少し待って', 'ありがとう！'];
const NUM = '0123456789'.split('');
const css = () => { if (!document.getElementById('my-css')) document.head.append(el('style', { id: 'my-css', text: CSS })); };
const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

export class MysteryView {
  constructor(game) { this.game = game; this.st = null; this.w = null; this.tell = null; this.log = []; this.mem = {}; this.tab = 'all'; this.sel = null; this.run = null; }
  get on() { return !!this.st && isMyMap(this.game.field?.map?.id); }
  sfx(x) { this.game.audio?.sfx(x); }
  send(m) { this.game.net.send({ t: 'my', ...m }); }

  // ───── サーバーから ─────
  onMsg(m) {
    const st = this.st;
    if (m.k === 'st') { this.recall(m.run); if (!st || st.run !== m.run) { this.mem = {}; this.tab = 'all'; this.sel = null; this.fresh = false; } this.st = m; this.want = m.card || null; if (this.w && this.w.kind === 'card' && !m.card) this.close(true); else if (this.w?.kind === 'book') this.paintBook(); }
    else if (m.k === 'end') this.end();
    else if (!st) return;
    else if (m.k === 'card') { st.card = m.card; if (m.card) this.want = m.card; else { this.want = null; if (this.w?.kind === 'card') this.close(true); if (this.w?.kind === 'book' && st.ph !== 'play') this.close(); } }
    else if (m.k === 'note') { const i = st.notes.findIndex((n) => n.id === m.note.id); if (i < 0) st.notes.push(m.note); else st.notes[i] = m.note; if (this.w?.kind === 'book') this.paintBook(); }
    else if (m.k === 'hint') { st.hints = m.hints; this.fresh = true; if (!this.notice('手帳に、ヒントが1つ入った')) toast('手帳に、ヒントが1つ入った', 4000); this.sfx('sparkle'); if (this.w?.kind === 'book') this.paintBook(); }
    this.frame();
  }
  onChat(from, text) { this.log.push([from, text]); if (this.log.length > 20) this.log.shift(); try { if (this.st) sessionStorage.setItem('kizuna_mylog', JSON.stringify([this.st.run, this.log])); } catch { /* 残せない ブラウザ */ } this.paintLog(); }
  // 画面を 読み直しても、この 冒険の チャットは 窓に 残す（この 画面の 中だけ）
  sweep() { for (const t of document.querySelectorAll('#toast > .t')) { this.onChat('', t.textContent); t.remove(); } } // 窓を 開く 前から 出て いた 知らせも
  recall(run) { if (this.run === run) return; this.run = run; if (this.log.length) return; try { const [r, l] = JSON.parse(sessionStorage.getItem('kizuna_mylog') || '[]'); if (r === run) this.log = l; } catch { /* こわれて いたら 使わない */ } }
  // 窓が 開いて いる 間の 短い 知らせ: 文に 重ねず、下の チャットの 行へ。返す: 出したか
  notice(text) { if (!this.w) return false; this.onChat('', text); return true; }
  end() { this.close(true); this.st = null; this.want = null; this.log = []; this.mem = {}; this.run = null; if (this.btn) this.btn.hidden = true; }
  // 画面を 作り直した 時（つなぎ直し など）
  reset() { this.readRun = null; this.w = null; this.tell = null; this.btn = null; if (this.st) this.send({ k: 'in' }); }
  // サーバーへ: 見て いる 話を 読み終わった（進める 人だけを ずっと 待たない ため）・画面に さわった（放って ある 画面と 見分ける。5びょうに 1回まで）
  report(g) {
    if (g.watchRun && !g.script.running && this.readRun !== g.watchRun) { this.readRun = g.watchRun; this.send({ k: 'read', run: g.watchRun }); }
    if (!this.touch) { this.touch = () => { this.hot = true; }; for (const e of ['pointerdown', 'keydown']) addEventListener(e, this.touch, { capture: true, passive: true }); }
    const pad = g.input.pad; if (pad?.dir?.x || pad?.dir?.y || Object.values(pad?.prev || {}).some(Boolean)) this.hot = true;
    const t = performance.now(); if (this.hot && !(t - this.hiAt < 5000)) { this.hot = false; this.hiAt = t; this.send({ k: 'hi' }); }
  }
  // まいフレーム（フィールドの 間だけ。game.js）
  frame() {
    if (!this.st) return;
    const g = this.game, on = this.on && g.state === 'field';
    if (on) this.report(g);
    if (!on) { if (this.w || this.tell) this.close(true); if (this.btn) this.btn.hidden = true; return; }
    if (!this.btn?.isConnected) { css(); this.btn = el('button', { class: 'win hud-btn my-hud', text: '手帳', onclick: () => this.book() }); g.hud.btns.prepend(this.btn); }
    this.btn.hidden = false; this.btn.classList.toggle('new', !!this.fresh);
    if (this.w && !this.w.root.isConnected) this.close(true);
    if (this.want && !g.busy && !g.menuOpen && !this.tell) { const c = this.want; this.want = null; this.card(c); }
  }

  // ───── 窓の わく ─────
  shell(kind, cls, label, onB, start) {
    css(); this.close(true); const back = el('div', { class: 'modal-back my-back' }), root = el('div', { class: `win my ${cls}`, role: 'dialog', 'aria-label': label });
    document.getElementById('ui').append(back, root); this.sweep();
    this.w = { kind, back, root }; this.w.nav = this.game.input.push(padNav(root, { onB, start, sound: (x) => this.sfx(x), preview: () => this.w?.sc }));
    return this.w;
  }
  // quiet … サーバーへ 知らせない（サーバーから 閉じた・画面が かわった）
  close(quiet = false) {
    this.shutTell(); const w = this.w; if (!w) return;
    this.w = null; clearInterval(w.timer); cancelAnimationFrame(w.raf); this.game.input.pop(w.nav); w.root.remove(); w.back.remove();
    if (w.kind === 'book') this.send({ k: 'book', v: 0 }); else if (!quiet) this.send({ k: 'shut' });
  }
  // 下に まだ 続きが ある 時の 印（押すと 進む）。sc … スクロールする 所
  more(root, sc, w = this.w) {
    const b = el('button', { class: 'my-more', text: '▼ 続きがある', onclick: stop(() => { this.sfx('cursor'); sc.scrollBy({ top: sc.clientHeight * 0.7, behavior: 'smooth' }); }) });
    const see = () => { if (!sc.isConnected) return; const a = sc.getBoundingClientRect(), r = root.getBoundingClientRect(); b.hidden = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 7; b.style.bottom = `${Math.round(r.bottom - a.bottom + 2 + (sc.querySelector('.now')?.offsetHeight || 0))}px`; }; // .now … 下に 残る 行（名探偵の 答え選び）
    root.append(b); if (w) w.sc = sc; sc.addEventListener('scroll', see, { passive: true }); const ro = new ResizeObserver(() => (sc.isConnected ? see() : ro.disconnect())); ro.observe(sc); for (const c of sc.children) { ro.observe(c); for (const d of c.children) ro.observe(d); } see();
  }
  btnOf(cls, text, fn) { return el('button', { class: `btn ${cls}`, text, onclick: stop(fn) }); }
  shut() { this.sfx('cancel'); this.close(); }

  // ───── 調べる 窓 ─────
  card(c) {
    const same = this.w?.kind === 'card' && this.w.id === c.id, w = same ? this.w : this.shell('card', '', c.title || '調べる', () => { if (!this.w?.force) this.shut(); }, () => this.w.go || this.w.root.querySelector('.my-foot .btn') || this.w.x);
    Object.assign(w, { id: c.id, force: !!c.force, c, go: null }); clearInterval(w.timer); cancelAnimationFrame(w.raf);
    if (!same) this.sfx(c.fresh ? 'item' : 'confirm'); if (c.say) this.sfx('buzz');
    const cur = same && w.nav.current ? w.nav.current.getAttribute('aria-label') || w.nav.current.textContent : null, foot = el('div', { class: 'my-foot' }), art = this.art(c), h = this.tools(w, c, foot);
    const main = c.ui && MY_UIS[c.ui.k] ? MY_UIS[c.ui.k](c.ui, h) : c.view && MY_VIEWS[c.view.k] ? MY_VIEWS[c.view.k](c.view, h) : null;
    const lines = el('div', { class: `my-txt ${c.fog ? 'fog' : ''}` }, (c.lines || []).join('\n'), c.say ? el('div', { class: 'bad', text: c.say.join('\n') }) : null);
    w.root.className = `win my ${c.ui ? 'ui' : ''} ${main ? 'has' : ''}`; let body;
    w.root.replaceChildren(this.top(c), body = el('div', { class: `my-body ${main ? 'two' : 'one'}` }, el('div', { class: 'my-look' }, art, lines), main ? el('div', { class: 'my-main' }, main) : null), foot, (w.talk = el('div', { class: 'my-talk' })));
    for (const a of c.acts || []) { const b = this.btnOf(a.main ? 'go' : '', a.label, () => { this.sfx('confirm'); this.send({ k: 'act', id: c.id, a: a.a, v: a.v }); }); b.disabled = !!a.off; foot.append(b); }
    if (w.go) foot.append(w.go);
    this.paintLog(); h.paint(); this.more(w.root, body);
    if (cur) { const e = [...w.root.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent) === cur); if (e && !e.disabled) w.nav.focusEl(e); }
  }
  top(c, more = []) {
    const w = this.w, mk = c.mark === undefined ? null : symEl(c.mark, 34);
    w.x = c.force ? null : this.btnOf('', '閉じる', () => this.shut());
    return el('div', { class: 'my-top' }, mk, el('div', { class: 't' }, c.title || '', el('small', { text: c.sub || c.where || '' })), ...more, this.btnOf('', '伝える', () => this.openTell(c.words)), w.x);
  }
  // 大きな 絵（動く。物か、人の 顔）
  art(c) {
    if (!c.art && !c.face) return null;
    const t0 = performance.now(), b = board(320, 240, (x) => { const r = { x: 0, y: 0, w: 320, h: 240 }, ms = performance.now() - t0; if (c.face) drawFace(x, c.face[0], c.face[1] || 'norm', { ...r, x: 40, w: 240 }, ms); else drawFind(x, c.art[0], c.art[1] || {}, r, ms); }, 'my-art');
    const w = this.w; let last = 0; const loop = (t) => { if (!b.isConnected || this.w !== w) return; if (t - last > 66) { last = t; b.redraw(); } w.raf = requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    return b;
  }
  tools(w, c, foot) {
    const g = this.game, mem = (this.mem[c.id] ||= {}), till = c.ui?.wait ? performance.now() + c.ui.wait : 0; let get = null, label = '';
    const h = {
      el, mem, game: g, audio: g.audio, sfx: (x) => this.sfx(x), act: (a, v) => this.send({ k: 'act', id: c.id, a, v }),
      focus: (e) => { if (w.nav.current) w.nav.focusEl(e); },
      go: (t, f) => { label = t; get = f; w.go = this.btnOf('go', t, () => { const v = get(); if (v !== null) h.act('try', v); }); },
      paint: () => { if (!w.go) return; const s = Math.ceil((till - performance.now()) / 1000); w.go.disabled = s > 0 || get() === null; w.go.textContent = s > 0 ? `あと${s}秒待つ` : label; },
    };
    if (till) w.timer = setInterval(() => { h.paint(); if (performance.now() > till) clearInterval(w.timer); }, 250);
    return h;
  }

  // ───── 手帳 ─────
  book() {
    const g = this.game; if (!this.on || this.w || g.busy || g.menuOpen || g.state !== 'field' || g.input.busy) return;
    this.sfx('confirm'); this.shell('book', 'bk', '手帳', () => this.shut(), () => this.w.root.querySelector('.my-list .sel') || this.w.x); this.send({ k: 'book', v: 1 }); this.fresh = false; this.paintBook();
  }
  paintBook() {
    const w = this.w, st = this.st, marks = [...new Set(st.notes.map((n) => n.mark).filter((m) => m !== undefined))].sort(), tabs = [['all', '全部'], ...marks.map((m) => [m, symEl(m, 26), m]), ...(st.notes.some((n) => n.my) ? [['my', 'しおり']] : []), ['hint', `ヒント${st.hints.length ? ` ${st.hints.length}` : ''}`]];
    if (!tabs.some((t) => t[0] === this.tab)) this.tab = 'all';
    const l = this.tab === 'hint' ? st.hints.map((q, i) => ({ ...q, id: `h${i}`, hint: 1 })).reverse() : st.notes.filter((n) => this.tab === 'all' || (this.tab === 'my' ? n.my : n.mark === this.tab)).sort((a, b) => (a.done || 0) - (b.done || 0) || b.no - a.no), one = l.find((n) => n.id === this.sel) || l[0] || null; this.sel = one?.id;
    const key = w.nav.current?.dataset.k, tab = (t, v) => el('button', { class: t === this.tab ? 'sel' : '', role: 'tab', 'aria-label': typeof v === 'string' ? v : '印ごと', 'data-k': `t${t}`, onclick: stop(() => { this.tab = t; this.sel = null; this.sfx('cursor'); this.paintBook(); }) }, v);
    const list = el('div', { class: 'my-list' }, l.length ? l.map((n) => el('button', { class: `${n === one ? 'sel' : ''} ${n.done ? 'end' : ''}`, 'data-k': `n${n.id}`, onclick: stop(() => { this.sel = n.id; this.sfx('cursor'); this.paintBook(); }) }, n.mark === undefined ? el('span') : symEl(n.mark, 26), el('span', {}, n.title, el('small', { text: n.hint ? n.lines[0] : [n.where, ...(n.lines || [])].filter(Boolean).join('　') })), el('span', { class: 'r' }, n.my ? el('span', { class: 'my-rib', role: 'img', 'aria-label': 'しおり' }) : null, el('i', { text: n.done ? '解けた' : '' })))) : el('div', { class: 'my-none', text: this.tab === 'hint' ? '進めなくなると、ここにヒントが入る' : '見つけた物が、ここに残る' }));
    const old = w.root.querySelector('.my-list')?.scrollTop || 0;
    w.root.replaceChildren(this.top({ title: '手帳', sub: `${st.name}　自分だけに見える`, words: one?.words }, [this.btnOf('', '広間へ帰る', () => this.quit())]), el('div', { class: 'my-tabs' }, tabs.map(([t, v]) => tab(t, v))), el('div', { class: 'my-bk' }, list, this.one(one)), (w.talk = el('div', { class: 'my-talk' })));
    list.scrollTop = old; this.paintLog(); this.more(w.root, w.root.querySelector('.my-one'));
    if (key) { const e = [...w.root.querySelectorAll('[data-k]')].find((b) => b.dataset.k === key); if (e) w.nav.focusEl(e); }
  }
  one(n) {
    if (!n) return el('div', { class: 'my-one' });
    const view = n.view && MY_VIEWS[n.view.k] ? MY_VIEWS[n.view.k](n.view, { el, sfx: (x) => this.sfx(x), audio: this.game.audio, game: this.game, mem: {} }) : null;
    return el('div', { class: 'my-one' }, el('div', { class: 'hd' }, el('span', { text: n.where ? `${n.title}（${n.where}）` : n.title }), n.hint ? null : el('button', { class: 'btn', 'data-k': 'my', text: n.my ? 'しおりを外す' : 'しおりを付ける', onclick: stop(() => { this.sfx('click'); this.send({ k: 'mark', id: n.id }); }) })), el('div', { class: 'my-txt', text: (n.lines || []).join('\n') }), view);
  }
  async quit() { this.sfx('confirm'); if (await confirmBox(this.game.input, 'この冒険をやめて、広間へ帰る？\n（見つけた物は、消えてしまう）', '広間へ帰る', '続ける', (x) => this.sfx(x))) this.send({ k: 'quit' }); }

  // ───── 伝える（チャットの 札）─────
  paintLog() {
    const put = (box, n) => box?.replaceChildren(...this.log.slice(-n).map(([a, t]) => el('div', { class: a ? '' : 'no' }, a ? el('b', { text: a }) : null, a ? `：${t}` : t)));
    put(this.w?.talk, 3); put(this.tell?.log, 6);
  }
  openTell(words = null) {
    if (this.tell || !this.on) return; css(); this.sfx('confirm');
    const back = el('div', { class: 'modal-back', style: { zIndex: 4 } }), root = el('div', { class: 'win my my-tell', role: 'dialog', 'aria-label': '伝える' }), t = (this.tell = { back, root, line: '' });
    const say = (x) => { this.game.net.send({ t: 'chat', text: x.slice(0, 80) }); this.sfx('confirm'); this.shutTell(); };
    const line = el('button', { class: 'my-line', onclick: stop(async () => { const x = await askText(this.game.input, { title: 'みんなへ伝える', max: 80, initial: t.line, placeholder: '文字で打つ' }); if (x === null || this.tell !== t) return; if (x) say(x); }) }), paint = () => { line.textContent = t.line || '（ここを押すと、文字で打てる）'; line.classList.toggle('no', !t.line); ok.disabled = !t.line; };
    const add = (x) => { this.sfx('click'); if ((t.line + x).length <= 80) t.line += x; paint(); }, ok = this.btnOf('go', '送る', () => say(t.line)), chip = (x, fn) => el('button', { text: x, onclick: stop(() => fn(x)) }), kana = (words || []).includes('@かな'), own = [...new Set(words || [])].filter((x) => x[0] !== '@'), rooms = this.st.rooms || [];
    root.append(el('div', { class: 'my-top' }, el('div', { class: 't' }, '伝える', el('small', { text: '家族みんなに届く' })), this.btnOf('', '1つ消す', () => { this.sfx('cancel'); t.line = t.line.replace(/(.{1,2}|　)$/u, ''); paint(); }), this.btnOf('', 'もどる', () => { this.sfx('cancel'); this.shutTell(); })), (t.log = el('div', { class: 'my-log' })), line, el('div', { class: 'my-ws' },
      own.length ? el('h3', { text: '言葉をつなぐ' }) : null, el('div', {}, [...own, ...NUM.filter((n) => !own.includes(n)), 'は', 'が', 'と', 'の', 'を', 'より', '、', '→'].map((x) => chip(x, add))),
      kana ? el('h3', { text: 'ひらがな' }) : null, kana ? el('div', { class: 'kn' }, [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん'].map((x) => chip(x, add))) : null,
      el('h3', { text: '押すと、すぐに送る' }), el('div', { class: 'q' }, QUICK.map((x) => chip(x, say)), rooms.map((r) => chip(`${r}に来て`, say)))), ok);
    this.sweep(); document.getElementById('ui').append(back, root); t.nav = this.game.input.push(padNav(root, { onB: () => { this.sfx('cancel'); this.shutTell(); }, start: () => root.querySelector('.my-ws button'), sound: (x) => this.sfx(x) }));
    paint(); this.paintLog(); this.more(root, root.querySelector('.my-ws'), null);
  }
  shutTell() { const t = this.tell; if (!t) return; this.tell = null; this.game.input.pop(t.nav); t.root.remove(); t.back.remove(); }
}
