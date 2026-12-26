// 第144回: 絵で 選ぶ 装備の 画面・見た目装備の 画面の CSS（ui/gear-screen.js）。色・わくは 今までの まどに そろえる（紺・白い わく・金の 字）
import { el } from './dom.js';

const CSS = `
.gs { position: absolute; z-index: 5; inset: calc(6px + var(--safe-t)) calc(6px + var(--safe-r)) calc(6px + var(--safe-b)) calc(6px + var(--safe-l)); display: grid; gap: 6px; padding: 8px; max-width: 1180px; max-height: 860px; margin: auto; background: #06081a; overflow: hidden; }
.gs .menu { display: contents; }
.gs-top { display: flex; align-items: center; gap: 0.6em; min-width: 0; grid-area: top; }
.gs-top .t { color: var(--accent); font-weight: bold; min-width: 0; line-height: 1.25; flex: 1; }
.gs-top .t .s { display: block; color: var(--muted); font-weight: normal; font-size: var(--fs-small); }
.gs-top .btn { flex: none; min-height: 36px; padding: 0.1em 0.7em; }

/* まん中の 舞台: 紺の 空・光の 台（--gl … 光の 色、--gy … 足もとの 高さ、--u … 人の 大きさ〈絵の 1画素 = 何 css px。1 で 頭から 足まで 約160px〉、--d … 台の 大きさ。人の 大きさから〈gear-stage.js〉） */
.gs-stage { --gl: 255, 224, 140; --gy: 74%; --gx: 50%; --u: 1; position: relative; min-width: 0; min-height: 0; border-radius: 6px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.28);
  background: radial-gradient(circle at var(--gx) var(--gy), #33429a 0%, #1b2462 38%, #0a0e2c 100%); }
.gs.look .gs-stage { --gl: 255, 190, 240; background: radial-gradient(circle at var(--gx) var(--gy), #874896 0%, #4c2764 38%, #1b0d2c 100%); }
.gs-stage::before { content: ''; position: absolute; inset: 0; opacity: 0.5; background-image: radial-gradient(#fff 0.7px, transparent 1.2px), radial-gradient(#ffd66b 0.6px, transparent 1.1px); background-size: 61px 73px, 97px 89px; background-position: 13px 7px, 41px 35px; -webkit-mask-image: linear-gradient(#000, transparent 86%); mask-image: linear-gradient(#000, transparent 86%); }
.gs-spot { --d: 3.4px; position: absolute; left: var(--gx); top: var(--gy); width: 0; height: 0; pointer-events: none; }
.gs-hero { position: absolute; max-width: none; image-rendering: auto; }
.gs-beam { position: absolute; left: calc(var(--d) * -24); bottom: 0; width: calc(var(--d) * 48); height: calc(var(--d) * 58); background: linear-gradient(to top, rgba(var(--gl), 0.3), rgba(var(--gl), 0) 94%); -webkit-mask-image: linear-gradient(90deg, transparent, #000 34%, #000 66%, transparent); mask-image: linear-gradient(90deg, transparent, #000 34%, #000 66%, transparent); }
/* 全体の 画面は 舞台が 広い: うしろに 大きな 光の 輪・光の 柱を 高く・台の 下に もう 1段 */
.gs-halo, .gs-step { position: absolute; display: none; }
.gs-main .gs-halo, .gs-main .gs-step { display: block; }
.gs-main .gs-beam { height: calc(var(--d) * 70); }
.gs-main .gs-halo { left: calc(var(--d) * -47); top: calc(var(--d) * -61); width: calc(var(--d) * 94); height: calc(var(--d) * 94); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(var(--gl), 0.2), rgba(var(--gl), 0.05) 55%, transparent 70%, transparent 72%, rgba(var(--gl), 0.4) 73%, transparent 74.5%, transparent 95%, rgba(var(--gl), 0.3) 97%, transparent 99%); -webkit-mask-image: linear-gradient(#000 40%, transparent 78%); mask-image: linear-gradient(#000 40%, transparent 78%); }
.gs-main .gs-step { left: calc(var(--d) * -39); top: calc(var(--d) * -9.5); width: calc(var(--d) * 78); height: calc(var(--d) * 31); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(var(--gl), 0.34) 60%, rgba(var(--gl), 0.06) 92%, rgba(var(--gl), 0.6) 97%), #1d2566; box-shadow: 0 calc(var(--d) * 3) 0 #10153c, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.35), 0 calc(var(--d) * 7) calc(var(--d) * 14) rgba(var(--gl), 0.28); }
.gs-main.look .gs-step { background-color: #502a66; box-shadow: 0 calc(var(--d) * 3) 0 #2b1440, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.35), 0 calc(var(--d) * 7) calc(var(--d) * 14) rgba(var(--gl), 0.28); }
.gs-base { position: absolute; left: calc(var(--d) * -27); top: calc(var(--d) * -10); width: calc(var(--d) * 54); height: calc(var(--d) * 21); border-radius: 50%;
  background: radial-gradient(ellipse 13% 13% at 50% 49%, rgba(6, 8, 26, 0.55) 60%, transparent), radial-gradient(closest-side, rgba(var(--gl), 0.5), rgba(var(--gl), 0.14) 62%, rgba(var(--gl), 0.6) 66%, rgba(var(--gl), 0.6) 69%, rgba(var(--gl), 0.12) 73%, rgba(var(--gl), 0.2) 93%, rgba(var(--gl), 0.95) 96%), #28327c;
  box-shadow: 0 calc(var(--d) * 3) 0 #151b4c, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.45), 0 calc(var(--d) * 5) calc(var(--d) * 9) rgba(var(--gl), 0.3); }
.gs.look .gs-base { background-color: #6a3a80; box-shadow: 0 calc(var(--d) * 3) 0 #3a1c4e, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.45), 0 calc(var(--d) * 5) calc(var(--d) * 9) rgba(var(--gl), 0.3); }
.gs-turn { position: absolute; right: 4px; bottom: 4px; min-height: 34px; padding: 0.1em 0.6em; font-size: var(--fs-small); background: rgba(6, 8, 26, 0.72); }

/* 押せる 広さは 見た目より 広く */
.gs-turn::after { content: ''; position: absolute; inset: -8px -4px -4px -8px; } .gs-pick .gs-turn { right: 2px; bottom: 2px; min-height: 28px; padding: 0 0.4em; }

/* 札 */
.gt { position: relative; display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; min-width: 0; border-radius: 7px; padding: 3px; --rc: #8d93b8; border: 2px solid color-mix(in srgb, var(--rc) 78%, #0b0e2a); background: linear-gradient(160deg, color-mix(in srgb, var(--rc) 30%, #0b0e2a), #0b0e2a 72%); }
.gt.r1 { --rc: #59c97a; } .gt.r2 { --rc: #4ea3ea; } .gt.r3 { --rc: #b06df0; } .gt.r4 { --rc: #ff9440; } .gt.r5 { --rc: #ffd23a; }
.gt.r5 { border-color: transparent; background: linear-gradient(160deg, #4a3a1a, #0b0e2a 72%) padding-box, linear-gradient(135deg, #ff9ad8, #ffd23a 30%, #8af0b0 60%, #7cc8ff) border-box; }
.gt-pic { position: relative; flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.gt-pic > canvas, .gt-pic > img { width: auto !important; height: auto !important; max-width: 100%; max-height: 100%; aspect-ratio: 1; }
.gt-star { position: absolute; left: 3px; top: 1px; z-index: 1; font-size: max(10.5px, 0.74em); line-height: 1.2; font-weight: bold; color: #ffe27a; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; }
.gt-foot { position: absolute; left: 2px; right: 2px; bottom: 1px; display: flex; flex-direction: column; } .gt-cnt { display: flex; justify-content: space-between; align-items: flex-end; } .gt-foot .gt-tags { position: static; }
.gt-d { position: absolute; right: 3px; top: 1px; z-index: 1; font-size: max(10.5px, 0.74em); line-height: 1.2; font-weight: bold; white-space: nowrap; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; } .gt-d.long { font-size: max(10px, 0.68em); } .gt-d.up { color: #7df09a; } .gt-d.down { color: #ff9a9a; }
.gt-d + .gt-who { top: 1.15em; }
.gt-plus { font-size: 0.8em; line-height: 1.1; font-weight: bold; color: #fff; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; }
.gt-n { font-size: 0.72em; line-height: 1.1; color: #d6d8f4; text-shadow: 0 0 2px #000, 0 0 3px #000; }
.gt-who { position: absolute; right: 1px; top: 1px; z-index: 1; width: 1.75em; height: 1.75em; border-radius: 4px; border: 1px solid #fff; background: #1a1f4a; object-fit: contain; }
.gt-nm { flex: none; width: 100%; text-align: center; font-size: clamp(11px, 0.77em, 14px); line-height: 1.18; min-height: 2.36em; color: #fff; overflow-wrap: anywhere; display: flex; align-items: center; justify-content: center; }
.gt-nm > span, .gt.word .gt-pic > span { display: block; max-width: 100%; text-wrap: balance; line-break: strict; }
/* 部位の 札・比べる 札: わくの 下に 名前（わくより 広く） */
.gt-out { display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; min-width: 0; }
.gt-out > .gt { flex: 1 1 0; min-height: 0; width: var(--tw, 62px); }
/* 「★5 よろい」が 1行に 入る 字の 大きさ（文字を 大きく する 設定でも） */
.gt-out .gt-star, .gt-out .gt-slot { font-size: min(calc(var(--tw, 62px) * 0.18), max(10.5px, 0.74em)); }
.gt-out > .gt-nm { font-size: clamp(11px, 0.77em, min(14px, calc(var(--tw, 62px) * 0.195))); align-items: flex-start; padding-top: 3px; min-height: calc(2.36em + 3px); text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 4px #000; }
.gt-out > .gt-nm.long { font-size: clamp(11px, calc(var(--tw, 62px) * 0.16), 14px); }
.gt-tags { position: absolute; left: 2px; right: 2px; bottom: 0; display: flex; flex-wrap: wrap; gap: 1px; justify-content: center; }
.gt-out:has(.gt-tags) > .gt-nm { padding-top: 9px; } .gt-out .gt-foot:has(.gt-tags) { bottom: -10px; }
.gs-main.look { --sh: clamp(282px, 40vh, 360px); --slh: 100px; }
.gt-tag { font-size: max(9.5px, 0.64em); line-height: 1.35; padding: 0 0.35em; border-radius: 3px; background: #2a2f6a; color: #dfe4ff; white-space: nowrap; }
.gt-tag.rec { background: #d99a16; color: #1a1000; font-weight: bold; } .gt-tag.base { background: #1f5f96; color: #fff; } .gt-tag.now { background: #fff; color: #0b0e2a; font-weight: bold; }
.gt.none { border-style: dashed; background: #0b0e2a; }
.gt.none .gt-pic { color: var(--muted); font-size: 1.7em; }
.gt.word .gt-pic { font-size: 0.84em; line-height: 1.3; text-align: center; color: #fff; font-weight: bold; padding: 0 0.2em; }
.gt-slot { flex: none; align-self: stretch; text-align: right; font-size: max(10.5px, 0.74em); line-height: 1.2; margin-top: -1px; color: var(--accent); white-space: nowrap; }
.gt.none .gt-slot { text-align: center; }

.gs .menu .item { padding: 0; margin: 0; min-height: 0; border: 0; background: none; display: block; min-width: 0; position: relative; border-radius: 8px; }
.gs .menu .item::before { display: none; }
.gs .menu .item > .l { display: block; width: 100%; height: 100%; min-width: 0; padding: 0; }
.gs .menu .item { transition: transform 0.1s; }
.gs .menu .item.sel { box-shadow: 0 0 0 3px #fff, 0 0 16px 5px rgba(255, 236, 170, 0.85); z-index: 2; }
.gs .menu .item.gs-slot.sel { box-shadow: none; } .gs .menu .item.gs-slot.sel .gt { box-shadow: 0 0 0 2.5px #fff, 0 0 14px 4px rgba(255, 236, 170, 0.8); }
.gs .menu .item.gs-slot.sel { transform: scale(1.03); } .gs .menu.gp-grid .item.sel { transform: scale(1.07); }
.gs .menu .item.sel .gt { background: linear-gradient(160deg, color-mix(in srgb, var(--rc) 62%, #39408a), #232a66 78%); }
.gs .menu .item.sel .gt.r5 { background: linear-gradient(160deg, #a5822e, #232a66 78%) padding-box, linear-gradient(135deg, #ff9ad8, #ffd23a 30%, #8af0b0 60%, #7cc8ff) border-box; }
.gs .menu .hdr.gs-none { display: none; }

/* サーバーの 返事を 待って いる 札・ボタン */
.gs .menu .item.wait::after { content: '…'; position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center; border-radius: 7px; background: rgba(6, 8, 26, 0.66); color: var(--accent); font-size: 1.7em; font-weight: bold; animation: gs-wait 0.9s ease-in-out infinite alternate; }
@keyframes gs-wait { to { color: #fff; opacity: 0.75; } }

/* 全体の 画面（たて） */
/*   --sh … 舞台の 高さ。のこりは ぜんぶ 文字の 側（強さ・説明）に */
.gs-main { --sh: clamp(258px, 38vh, 340px); grid-template-columns: repeat(24, minmax(0, 1fr)); grid-template-rows: auto repeat(3, calc((var(--sh) - 12px) / 3)) auto minmax(0, 1fr) auto auto; }
.gs-main .gs-top { grid-area: 1 / 1 / 2 / -1; }
.gs-main .gs-stage { grid-area: 2 / 1 / 5 / -1; }
.gs-main .gs-stats { grid-area: 5 / 1 / 6 / -1; }
.gs-main .gs-note { grid-area: 6 / 1 / 7 / -1; }
.gs .menu .item.gs-slot { align-self: center; justify-self: center; width: 78px; height: min(100%, var(--slh, 88px)); }
.gs .menu .item.s-weapon { grid-area: 2 / 1 / 3 / 7; justify-self: start; } .gs .menu .item.s-shield { grid-area: 3 / 1 / 4 / 7; justify-self: start; } .gs .menu .item.s-acc { grid-area: 4 / 1 / 5 / 7; justify-self: start; }
.gs .menu .item.s-head { grid-area: 2 / 19 / 3 / 25; justify-self: end; } .gs .menu .item.s-armor { grid-area: 3 / 19 / 4 / 25; justify-self: end; }
.gs .menu .item.gs-btn { grid-row: 7; } .gs .menu .item.gs-btn .l { display: flex; align-items: center; justify-content: center; text-align: center; min-height: 44px; line-height: 1.2; padding: 0.15em 0.3em; border: 1px solid rgba(255, 255, 255, 0.5); border-radius: 6px; background: #171c50; color: #fff; font-size: 0.9em; }
.gs .menu .item.gs-btn.dis .l { opacity: 0.4; }
.gs.look .menu .item.gs-btn { grid-column: 1 / -1; }
.gs .menu .item.gs-face { grid-row: 8; align-self: start; } .gs .menu .item.gs-face .l { display: flex; flex-direction: column; align-items: center; width: 100%; height: auto; color: #d6d8f4; }
.gs-face img { display: block; margin: 0 auto; width: 38px; height: 38px; max-width: 100%; object-fit: contain; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 6px; background: #131843; }
.gs-face.now img { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); } .gs .menu .item.gs-face.now .l { color: var(--accent); }
/* 名前（8文字まで）: 1行に 4文字・長い 名前は 2行（点々に しない）。--fz … ならぶ 人数（--fn。gear-screen.js）で、4文字が 1人ぶんの はばに 入る 大きさ。
   10px でも 入らない せまい 所（横持ちで 8人 など）は、字を 小さく しないで 1行 3文字・3行まで。--fw … 1人ぶんの はばの 上限 */
.gs { --fz: clamp(10px, calc((100vw - 32px) / 4 / var(--fn, 7) - 0.5px), 13px); --fw: max(44px, calc(var(--fz) * 4 + 1px)); }
.gs-face .l2 { width: 100%; }
@media (orientation: portrait) and (max-width: 340px) { body.big-text .gs-face img { height: 27px; } } /* いちばん 小さい スマホの 文字「大」: 顔を 低くして、名前の 見える 所を ふやす */
.gs-face .fn { width: min(100%, calc(var(--fz) * 4 + 1px)); margin: 1px auto 0; font-size: var(--fz); line-height: 1.15; text-align: center; white-space: normal; line-break: anywhere; word-break: break-all; text-wrap: balance; max-height: 3.45em; overflow: hidden; }
.gs-stats { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 2px 8px; font-size: 0.92em; line-height: 1.5; font-variant-numeric: tabular-nums; }
body.big-text .gs-stats { grid-template-columns: repeat(auto-fit, minmax(6.2em, 1fr)); }
.gs-stats .st { display: flex; align-items: baseline; gap: 0.5em; min-width: 0; white-space: nowrap; border-bottom: 1px solid rgba(255, 255, 255, 0.14); }
.gs-stats .k { color: #b9b8d8; font-size: 0.9em; } .gs-stats b { font-size: 1.2em; line-height: 1.3; color: #fff; }
.gs-note { font-size: 0.95em; line-height: 1.42; color: #d6d8f4; min-height: 0; overflow-y: auto; overscroll-behavior: contain; white-space: pre-line; padding-top: 0.1em; }
.gs-note .n { color: #fff; font-weight: bold; } .gs-note .gd-sum { margin-top: 0.15em; }
/* つづきが ある 時の「▼」（dom.js の moreMark） */
.gs-note.more::after, .gp-info.more::after { content: '▼'; position: sticky; bottom: -0.35em; display: block; height: 1.3em; margin-top: -1.3em; text-align: right; font-size: 0.85em; line-height: 1.3em; color: var(--accent); pointer-events: none; }
@media (orientation: portrait) and (max-height: 720px) { .gs { gap: 5px; padding: 6px; } .gs-note { font-size: 0.9em; line-height: 1.35; } }

/* 部位を 選ぶ 画面（たて） */
.gs-pick { grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr); grid-template-rows: auto clamp(160px, 21vh, 200px) auto minmax(0, 1fr) auto auto; }
.gs-pick .gs-top { grid-area: 1 / 1 / 2 / -1; }
.gs-pick .gs-stage { grid-area: 2 / 1 / 3 / 2; --gy: 80%; --gx: 45%; --u: 0.75; }
.gp-side { grid-area: 2 / 2 / 3 / 3; display: flex; flex-direction: column; gap: 5px; min-height: 0; min-width: 0; }
.gp-tabs { display: flex; gap: 4px; flex: none; } .gp-tabs .btn { flex: 1; min-height: 32px; padding: 0.05em 0.2em; color: var(--muted); } .gp-tabs .btn.on { color: #fff; border-color: #fff; background: #22296e; font-weight: bold; }
.gp-pair { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 3px; align-items: stretch; }
.gp-pair .to { align-self: center; color: var(--accent); font-size: 1.2em; }
.gp-pair .c { display: flex; flex-direction: column; min-height: 0; min-width: 0; } .gp-pair .cap { flex: none; font-size: max(10.5px, 0.74em); text-align: center; color: var(--muted); line-height: 1.3; } .gp-pair .c.new .cap { color: var(--accent); }
.gp-pair .cap { padding-bottom: 1px; } .gp-pair .gt-out { flex: 0 1 auto; height: 92px; min-height: 0; }
/* 比べる 表: 持ち物の 札の 下（開いても 札が 動かない ように）。まだ 選んで いない 間は たたむ */
.gs-pick.fold .gp-info { display: none; }
.gp-info { grid-area: 5 / 1 / 6 / -1; min-height: 5.6em; max-height: min(15em, 25vh); overflow-y: auto; overscroll-behavior: contain; font-size: 0.92em; line-height: 1.42; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 6px; padding: 0.3em 0.55em; background: rgba(255, 255, 255, 0.04); }
.gp-info .gw { color: #9ad8ff; } .gp-info .eqc-same, .gp-info .eqc-legend { margin-top: 0.3em; } .gp-info .eqc-none { margin-top: 0; }
/* 1つの 強さを 1行で: 名前 ｜ 今 → これ ↑差 ｜ もと（小さく・入らない 時は 下の 行） */
.eql-list { font-variant-numeric: tabular-nums; }
.eql { display: flex; flex-wrap: wrap; align-items: baseline; gap: 0 0.8em; border-bottom: 1px dashed rgba(255, 255, 255, 0.16); }
.eql-n { color: #fff; min-width: 3.4em; } .eql-now { white-space: nowrap; font-size: 1.1em; } .eql-a { color: #c9c8e8; } .eql-to { color: var(--accent); margin: 0 0.35em; } .eql-v { color: #fff; font-weight: bold; } .eql .eqc-d { font-weight: bold; margin-left: 0.5em; font-size: 1em; }
.eql-base { margin-left: auto; white-space: nowrap; font-size: 0.82em; color: #b9b8d8; } .eql-base .eql-v { color: inherit; font-weight: normal; } .eql-base .eql-to { color: inherit; margin: 0 0.2em; } .eql-base .eqc-d { font-weight: normal; margin-left: 0.3em; }
.gs.look .gp-info { min-height: 2.9em; }
.gp-bars { grid-area: 3 / 1 / 4 / -1; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.gp-bar { display: flex; gap: 4px; align-items: center; overflow-x: auto; scrollbar-width: none; } .gp-bar::-webkit-scrollbar { display: none; }
.gp-bar .btn { flex: none; min-height: 32px; padding: 0.05em 0.6em; font-size: 0.82em; white-space: nowrap; color: var(--muted); } .gp-bar .btn.on { color: #fff; border-color: #fff; background: rgba(255, 255, 255, 0.14); font-weight: bold; }
.gp-bar .cap { flex: none; font-size: 0.72em; color: var(--muted); }
.gs .menu.gp-grid { grid-area: 4 / 1 / 5 / -1; display: grid; grid-template-columns: repeat(auto-fill, minmax(max(70px, 21.5%), 1fr)); grid-auto-rows: max-content; gap: 7px; align-content: start; overflow-y: auto; overscroll-behavior: contain; padding: 7px; min-height: 0; max-height: none; }
.gs .menu.gp-grid .item { height: calc(1.9em + 68px); content-visibility: auto; contain-intrinsic-size: 80px 95px; }
/* しるし（今の装備・おすすめ など）が ある 札: 絵を 小さくして、絵 → しるし → 名前 と ならべる（重ねない） */
.gp-grid .gt:has(.gt-tags) .gt-pic { padding-bottom: calc(max(9.5px, 0.64em) * 1.35 + 1px); }
.gs .menu.gp-grid .hdr { grid-column: 1 / -1; }
.gp-foot { grid-area: 6 / 1 / 7 / -1; display: flex; gap: 8px; align-items: center; } .gp-foot .cnt { color: var(--muted); font-size: var(--fs-small); min-width: 6em; } .gp-foot .ok { flex: 1; min-height: 46px; font-size: 1.08em; font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; } .gp-foot .ok:disabled { opacity: 0.4; }
.gs-pop-back { z-index: 6 !important; } .gs-pop { z-index: 7 !important; }

/* よこ: 左に 舞台（3つの 札は 8だんずつ）、右に 強さ・説明・ボタン・顔 */
@media (orientation: landscape) {
  .gs { --fz: clamp(10px, calc(44vw / 4 / var(--fn, 7) - 0.5px), 13px); }
  .gs-main { gap: 0 8px; grid-template-rows: auto repeat(24, minmax(0, 1fr)) auto; }
  .gs-main .gs-top { grid-area: 1 / 1 / 2 / -1; margin-bottom: 6px; } .gs-note { font-size: 0.9em; line-height: 1.38; }
  .gs-main .gs-stage { grid-area: 2 / 1 / 27 / 14; }
  .gs .menu .item.s-weapon { grid-area: 2 / 1 / 10 / 5; } .gs .menu .item.s-shield { grid-area: 10 / 1 / 18 / 5; } .gs .menu .item.s-acc { grid-area: 18 / 1 / 26 / 5; }
  .gs .menu .item.s-head { grid-area: 2 / 10 / 10 / 14; } .gs .menu .item.s-armor { grid-area: 10 / 10 / 18 / 14; }
  .gs-main .gs-stats { grid-area: 2 / 14 / 7 / -1; align-content: start; }
  .gs-main .gs-note { grid-area: 7 / 14 / 21 / -1; margin-bottom: 4px; } .gs-main.look .gs-note { grid-row: 2 / 21; }
  .gs .menu .item.gs-btn { grid-row: 21 / 26; align-self: center; } .gs.look .menu .item.gs-btn { grid-column: 14 / -1; } .gs .menu .item.gs-face { grid-row: 26; }
  .gs-pick { grid-template-columns: minmax(0, 0.62fr) minmax(0, 0.84fr) minmax(0, 1.24fr); grid-template-rows: auto minmax(0, 1.35fr) minmax(0, 0.65fr) auto auto; }
  .gs-pick .gs-stage { grid-area: 2 / 1 / 4 / 2; } .gp-side { grid-area: 2 / 2 / 3 / 3; } .gp-info, .gs.look .gp-info { display: block; grid-area: 3 / 2 / 5 / 3; height: auto; min-height: 0; max-height: none; font-size: 0.86em; padding: 0.2em 0.4em; }
  .gp-pair .gt-out { height: min(100%, 92px); } .gp-pair .c { justify-content: flex-start; }
  .gp-bars { grid-area: 4 / 1 / 5 / 2; display: contents; }
  .gp-bar.sort { grid-area: 5 / 1 / 6 / 3; } .gp-bar.cats { grid-area: 4 / 1 / 5 / 2; }
  .gs .menu.gp-grid { grid-area: 2 / 3 / 5 / 4; } .gp-foot { grid-area: 5 / 3 / 6 / 4; } .gp-foot .ok { min-height: 40px; }
}
@media (orientation: landscape) and (max-height: 520px) { body.big-text .gs-stats { grid-template-columns: repeat(4, minmax(0, 1fr)); font-size: 0.78em; } body.big-text .gs-stats .st { gap: 0.3em; } }
/* タブレット・PC: 舞台が 広い ぶん、人も 札も 大きく（つり合いは おなじ） */
@media (min-width: 700px) and (min-height: 600px) {
  .gs-main, .gs-main.look { --sh: clamp(300px, 36vh, 340px); --slh: 122px; } .gs-main .gs-stage { --u: 1.3; } .gs-pick .gs-stage { --u: 1; }
  .gs .menu .item.gs-slot { width: 100px; --tw: 84px; }
  .gs-pick { grid-template-rows: auto clamp(212px, 20vh, 236px) auto minmax(0, 1fr) auto auto; } .gp-pair .gt-out { height: 122px; --tw: 84px; }
  .gs .menu.gp-grid { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); } .gs .menu.gp-grid .item { height: calc(1.9em + 84px); contain-intrinsic-size: 96px 120px; }
  .gs-face img { width: 46px; height: 46px; } .gs { --fz: 14px; --fw: 60px; }
}
@media (orientation: landscape) and (min-width: 900px) and (min-height: 600px) {
  .gs-main .gs-stage { --u: 1.5; --gy: 70%; } .gs-pick .gs-stage { --u: 1.25; --gy: 72%; }
  .gs .menu .item.gs-slot { width: 112px; --tw: 96px; } .gs-main, .gs-main.look { --slh: 138px; }
  .gs-pick { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.04fr) minmax(0, 1.5fr); grid-template-rows: auto minmax(0, 0.62fr) minmax(0, 1fr) auto auto; } .gp-info, .gs.look .gp-info { font-size: 0.86em; }
  /* 種類の 帯: 比べる 表の 下まで 横いっぱい。入りきらない 時は 2段 */
  .gs-pick:has(.gp-bar.cats) .gp-info { grid-area: 3 / 2 / 4 / 3; } .gp-bar.cats { grid-area: 4 / 1 / 5 / 3; flex-wrap: wrap; }
}
`;
export function gearCss() {
  if (typeof document === 'undefined' || document.getElementById('gear-r144-css')) return;
  document.head.append(el('style', { id: 'gear-r144-css', text: CSS }));
}
