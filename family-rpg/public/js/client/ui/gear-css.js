// 第144回: 絵で 選ぶ 装備の 画面・見た目装備の 画面の CSS（ui/gear-screen.js）。色・わくは 今までの まどに そろえる（紺・白い わく・金の 字）
import { el } from './dom.js';

const CSS = `
.gs { position: absolute; z-index: 5; inset: calc(6px + var(--safe-t)) calc(6px + var(--safe-r)) calc(6px + var(--safe-b)) calc(6px + var(--safe-l)); display: grid; gap: 6px; padding: 8px; max-width: 1180px; max-height: 860px; margin: auto; background: #06081a; overflow: hidden; }
.gs .menu { display: contents; }
.gs-top { display: flex; align-items: center; gap: 0.6em; min-width: 0; grid-area: top; }
.gs-top .t { color: var(--accent); font-weight: bold; min-width: 0; line-height: 1.25; flex: 1; }
.gs-top .t .s { display: block; color: var(--muted); font-weight: normal; font-size: var(--fs-small); }
.gs-top .btn { flex: none; min-height: 36px; padding: 0.1em 0.7em; }

/* まん中の 舞台: 紺の 空・光の 台（--gl … 光の 色、--gy … 足もとの 高さ、--d … 1ドットの 大きさ〈gear-stage.js〉） */
.gs-stage { --gl: 255, 224, 140; --gy: 60%; position: relative; min-width: 0; min-height: 0; border-radius: 6px; overflow: hidden; border: 1px solid rgba(255, 255, 255, 0.28);
  background: radial-gradient(circle at 50% var(--gy), #33429a 0%, #1b2462 38%, #0a0e2c 100%); }
.gs.look .gs-stage { --gl: 255, 190, 240; background: radial-gradient(circle at 50% var(--gy), #874896 0%, #4c2764 38%, #1b0d2c 100%); }
.gs-stage::before { content: ''; position: absolute; inset: 0; opacity: 0.5; background-image: radial-gradient(#fff 0.7px, transparent 1.2px), radial-gradient(#ffd66b 0.6px, transparent 1.1px); background-size: 61px 73px, 97px 89px; background-position: 13px 7px, 41px 35px; -webkit-mask-image: linear-gradient(#000, transparent 86%); mask-image: linear-gradient(#000, transparent 86%); }
.gs-spot { --d: 2px; position: absolute; left: 50%; top: var(--gy); width: 0; height: 0; pointer-events: none; }
.gs-hero { position: absolute; max-width: none; image-rendering: auto; }
.gs-beam { position: absolute; left: calc(var(--d) * -24); bottom: 0; width: calc(var(--d) * 48); height: calc(var(--d) * 58); background: linear-gradient(to top, rgba(var(--gl), 0.3), rgba(var(--gl), 0) 94%); -webkit-mask-image: linear-gradient(90deg, transparent, #000 34%, #000 66%, transparent); mask-image: linear-gradient(90deg, transparent, #000 34%, #000 66%, transparent); }
/* 全体の 画面は 舞台が 広い: うしろに 大きな 光の 輪・光の 柱を 高く・台の 下に もう 1段 */
.gs-halo, .gs-step { position: absolute; display: none; }
.gs-main .gs-halo, .gs-main .gs-step { display: block; }
.gs-main .gs-beam { height: calc(var(--d) * 108); }
.gs-main .gs-halo { left: calc(var(--d) * -47); top: calc(var(--d) * -61); width: calc(var(--d) * 94); height: calc(var(--d) * 94); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(var(--gl), 0.2), rgba(var(--gl), 0.05) 55%, transparent 70%, transparent 72%, rgba(var(--gl), 0.4) 73%, transparent 74.5%, transparent 95%, rgba(var(--gl), 0.3) 97%, transparent 99%); -webkit-mask-image: linear-gradient(#000 40%, transparent 78%); mask-image: linear-gradient(#000 40%, transparent 78%); }
.gs-main .gs-step { left: calc(var(--d) * -39); top: calc(var(--d) * -9.5); width: calc(var(--d) * 78); height: calc(var(--d) * 31); border-radius: 50%;
  background: radial-gradient(closest-side, rgba(var(--gl), 0.34) 60%, rgba(var(--gl), 0.06) 92%, rgba(var(--gl), 0.6) 97%), #1d2566; box-shadow: 0 calc(var(--d) * 3) 0 #10153c, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.35), 0 calc(var(--d) * 7) calc(var(--d) * 14) rgba(var(--gl), 0.28); }
.gs-main.look .gs-step { background-color: #502a66; box-shadow: 0 calc(var(--d) * 3) 0 #2b1440, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.35), 0 calc(var(--d) * 7) calc(var(--d) * 14) rgba(var(--gl), 0.28); }
.gs-base { position: absolute; left: calc(var(--d) * -27); top: calc(var(--d) * -10); width: calc(var(--d) * 54); height: calc(var(--d) * 21); border-radius: 50%;
  background: radial-gradient(ellipse 13% 13% at 50% 49%, rgba(6, 8, 26, 0.55) 60%, transparent), radial-gradient(closest-side, rgba(var(--gl), 0.5), rgba(var(--gl), 0.14) 62%, rgba(var(--gl), 0.6) 66%, rgba(var(--gl), 0.6) 69%, rgba(var(--gl), 0.12) 73%, rgba(var(--gl), 0.2) 93%, rgba(var(--gl), 0.95) 96%), #28327c;
  box-shadow: 0 calc(var(--d) * 3) 0 #151b4c, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.45), 0 calc(var(--d) * 5) calc(var(--d) * 9) rgba(var(--gl), 0.3); }
.gs.look .gs-base { background-color: #6a3a80; box-shadow: 0 calc(var(--d) * 3) 0 #3a1c4e, 0 calc(var(--d) * 3.5) 0 rgba(var(--gl), 0.45), 0 calc(var(--d) * 5) calc(var(--d) * 9) rgba(var(--gl), 0.3); }
.gs-turn { position: absolute; right: 6px; bottom: 6px; min-height: 34px; padding: 0.1em 0.6em; font-size: var(--fs-small); background: rgba(6, 8, 26, 0.72); }

/* 札 */
.gt { position: relative; display: flex; flex-direction: column; align-items: center; width: 100%; height: 100%; min-width: 0; border-radius: 7px; padding: 3px; --rc: #8d93b8; border: 2px solid color-mix(in srgb, var(--rc) 78%, #0b0e2a); background: linear-gradient(160deg, color-mix(in srgb, var(--rc) 30%, #0b0e2a), #0b0e2a 72%); }
.gt.r1 { --rc: #59c97a; } .gt.r2 { --rc: #4ea3ea; } .gt.r3 { --rc: #b06df0; } .gt.r4 { --rc: #ff9440; } .gt.r5 { --rc: #ffd23a; }
.gt.r5 { border-color: transparent; background: linear-gradient(160deg, #4a3a1a, #0b0e2a 72%) padding-box, linear-gradient(135deg, #ff9ad8, #ffd23a 30%, #8af0b0 60%, #7cc8ff) border-box; }
.gt-pic { position: relative; flex: 1 1 auto; min-height: 0; width: 100%; display: flex; align-items: center; justify-content: center; }
.gt-pic > canvas, .gt-pic > img { width: auto !important; height: auto !important; max-width: 100%; max-height: 100%; aspect-ratio: 1; }
.gt-star { position: absolute; left: 3px; top: 1px; z-index: 1; font-size: 0.72em; line-height: 1.2; font-weight: bold; color: #ffe27a; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; }
.gt-foot { position: absolute; left: 2px; right: 2px; bottom: 0; display: flex; flex-direction: column; } .gt-cnt { display: flex; justify-content: space-between; align-items: flex-end; } .gt-foot .gt-tags { position: static; }
.gt-d { position: absolute; right: 3px; top: 1px; z-index: 1; font-size: 0.72em; line-height: 1.2; font-weight: bold; white-space: nowrap; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; } .gt-d.long { font-size: 0.62em; } .gt-d.up { color: #7df09a; } .gt-d.down { color: #ff9a9a; }
.gt-d + .gt-who { top: 1.15em; }
.gt-plus { font-size: 0.8em; line-height: 1.1; font-weight: bold; color: #fff; text-shadow: 0 0 2px #000, 0 1px 2px #000, 0 0 3px #000; }
.gt-n { font-size: 0.72em; line-height: 1.1; color: #d6d8f4; text-shadow: 0 0 2px #000, 0 0 3px #000; }
.gt-who { position: absolute; right: 1px; top: 1px; z-index: 1; width: 1.75em; height: 1.75em; border-radius: 4px; border: 1px solid #fff; background: #1a1f4a; object-fit: contain; }
.gt-nm { flex: none; width: 100%; text-align: center; font-size: 0.66em; line-height: 1.18; min-height: 2.36em; color: #fff; overflow-wrap: anywhere; display: flex; align-items: center; justify-content: center; }
.gt-nm > span, .gt.word .gt-pic > span { display: block; max-width: 100%; text-wrap: balance; line-break: strict; }
.gt-nm.long { font-size: 0.58em; }
.gt-tags { position: absolute; left: 2px; right: 2px; bottom: 0; display: flex; flex-wrap: wrap; gap: 1px; justify-content: center; }
.gt-tag { font-size: 0.6em; line-height: 1.35; padding: 0 0.35em; border-radius: 3px; background: #2a2f6a; color: #dfe4ff; white-space: nowrap; }
.gt-tag.rec { background: #d99a16; color: #1a1000; font-weight: bold; } .gt-tag.base { background: #1f5f96; color: #fff; } .gt-tag.now { background: #fff; color: #0b0e2a; font-weight: bold; }
.gt.none { border-style: dashed; background: #0b0e2a; }
.gt.none .gt-pic { color: var(--muted); font-size: 1.7em; }
.gt.word .gt-pic { font-size: 0.84em; line-height: 1.3; text-align: center; color: #fff; font-weight: bold; padding: 0 0.2em; }
.gt-slot { flex: none; padding-left: 1.6em; text-align: center; font-size: 0.7em; line-height: 1.25; color: var(--accent); }

.gs .menu .item { padding: 0; margin: 0; min-height: 0; border: 0; background: none; display: block; min-width: 0; position: relative; border-radius: 8px; }
.gs .menu .item::before { display: none; }
.gs .menu .item > .l { display: block; width: 100%; height: 100%; min-width: 0; padding: 0; }
.gs .menu .item { transition: transform 0.1s; }
.gs .menu .item.sel { box-shadow: 0 0 0 3px #fff, 0 0 16px 5px rgba(255, 236, 170, 0.85); z-index: 2; }
.gs .menu .item.gs-slot.sel, .gs .menu.gp-grid .item.sel { transform: scale(1.07); }
.gs .menu .item.sel .gt { background: linear-gradient(160deg, color-mix(in srgb, var(--rc) 62%, #39408a), #232a66 78%); }
.gs .menu .item.sel .gt.r5 { background: linear-gradient(160deg, #a5822e, #232a66 78%) padding-box, linear-gradient(135deg, #ff9ad8, #ffd23a 30%, #8af0b0 60%, #7cc8ff) border-box; }
.gs .menu .hdr.gs-none { display: none; }

/* サーバーの 返事を 待って いる 札・ボタン */
.gs .menu .item.wait::after { content: '…'; position: absolute; inset: 0; z-index: 3; display: flex; align-items: center; justify-content: center; border-radius: 7px; background: rgba(6, 8, 26, 0.66); color: var(--accent); font-size: 1.7em; font-weight: bold; animation: gs-wait 0.9s ease-in-out infinite alternate; }
@keyframes gs-wait { to { color: #fff; opacity: 0.75; } }

/* 全体の 画面（たて） */
.gs-main { grid-template-columns: repeat(24, minmax(0, 1fr)); grid-template-rows: auto repeat(3, minmax(0, 1fr)) auto auto auto auto; }
.gs-main .gs-top { grid-area: 1 / 1 / 2 / -1; }
.gs-main .gs-stage { grid-area: 2 / 1 / 5 / -1; }
.gs-main .gs-stats { grid-area: 5 / 1 / 6 / -1; }
.gs-main .gs-note { grid-area: 6 / 1 / 7 / -1; }
.gs .menu .item.gs-slot { align-self: center; justify-self: center; width: min(100% - 12px, 80px); height: min(100% - 14px, 116px); }
.gs .menu .item.s-weapon { grid-area: 2 / 1 / 3 / 7; } .gs .menu .item.s-shield { grid-area: 3 / 1 / 4 / 7; } .gs .menu .item.s-acc { grid-area: 4 / 1 / 5 / 7; }
.gs .menu .item.s-head { grid-area: 2 / 19 / 3 / 25; } .gs .menu .item.s-armor { grid-area: 3 / 19 / 4 / 25; }
.gs .menu .item.gs-btn { grid-row: 7; } .gs .menu .item.gs-btn .l { display: flex; align-items: center; justify-content: center; text-align: center; min-height: 44px; line-height: 1.2; padding: 0.15em 0.3em; border: 1px solid rgba(255, 255, 255, 0.5); border-radius: 6px; background: #171c50; color: #fff; font-size: 0.9em; }
.gs .menu .item.gs-btn.dis .l { opacity: 0.4; }
.gs.look .menu .item.gs-btn { grid-column: 1 / -1; }
.gs .menu .item.gs-face { grid-row: 8; align-self: center; justify-self: center; } .gs .menu .item.gs-face .l { display: flex; flex-direction: column; align-items: center; width: 44px; height: auto; font-size: 0.6em; line-height: 1.15; color: var(--muted); }
.gs-face img { width: 38px; height: 38px; object-fit: contain; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 6px; background: #131843; }
.gs-face.now img { border-color: var(--accent); box-shadow: 0 0 0 1px var(--accent); } .gs .menu .item.gs-face.now .l { color: var(--accent); }
.gs-face .fn { width: 46px; text-align: center; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.gs-stats { display: grid; grid-template-columns: repeat(4, auto); justify-content: space-between; gap: 0 0.6em; font-size: 0.86em; line-height: 1.5; font-variant-numeric: tabular-nums; padding: 0 0.3em; }
.gs-stats .k { color: var(--muted); margin-right: 0.35em; font-size: 0.86em; }
.gs-note { font-size: var(--fs-small); line-height: 1.4; color: #d6d8f4; height: 5.2em; overflow-y: auto; white-space: pre-line; border-top: 1px dashed rgba(255, 255, 255, 0.25); padding-top: 0.2em; }
.gs-note .n { color: #fff; } .gs-note .f { color: var(--accent); }

/* 部位を 選ぶ 画面（たて） */
.gs-pick { grid-template-columns: minmax(0, 0.92fr) minmax(0, 1fr); grid-template-rows: auto minmax(120px, 23vh) auto minmax(0, 1fr) auto auto; }
.gs-pick .gs-top { grid-area: 1 / 1 / 2 / -1; }
.gs-pick .gs-stage { grid-area: 2 / 1 / 3 / 2; }
.gp-side { grid-area: 2 / 2 / 3 / 3; display: flex; flex-direction: column; gap: 5px; min-height: 0; min-width: 0; }
.gp-tabs { display: flex; gap: 4px; flex: none; } .gp-tabs .btn { flex: 1; min-height: 32px; padding: 0.05em 0.2em; color: var(--muted); } .gp-tabs .btn.on { color: #fff; border-color: #fff; background: #22296e; font-weight: bold; }
.gp-pair { flex: 1; min-height: 0; display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); gap: 3px; align-items: stretch; }
.gp-pair .to { align-self: center; color: var(--accent); font-size: 1.2em; }
.gp-pair .c { display: flex; flex-direction: column; min-height: 0; min-width: 0; } .gp-pair .cap { flex: none; font-size: 0.66em; text-align: center; color: var(--muted); line-height: 1.3; } .gp-pair .c.new .cap { color: var(--accent); }
.gp-pair .gt { flex: 1; min-height: 0; }
/* 比べる 表: 持ち物の 札の 下（開いても 札が 動かない ように）。まだ 選んで いない 間は たたむ */
.gs-pick.fold .gp-info { display: none; }
.gp-info { grid-area: 5 / 1 / 6 / -1; height: 8.2em; overflow-y: auto; overscroll-behavior: contain; font-size: 0.88em; line-height: 1.4; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 6px; padding: 0.25em 0.5em; background: rgba(255, 255, 255, 0.04); }
.gp-info .eqc-head { display: none; } .gp-info .eqc-tbl { margin-top: 0; font-size: 1em; } .gp-info .eqc-tbl th, .gp-info .eqc-tbl td { padding: 0.24em 0.2em; } .gp-info .gw { color: #9ad8ff; }
.gs.look .gp-info { height: auto; min-height: 2.6em; }
.gp-bars { grid-area: 3 / 1 / 4 / -1; display: flex; flex-direction: column; gap: 4px; min-width: 0; }
.gp-bar { display: flex; gap: 4px; align-items: center; overflow-x: auto; scrollbar-width: none; } .gp-bar::-webkit-scrollbar { display: none; }
.gp-bar .btn { flex: none; min-height: 32px; padding: 0.05em 0.6em; font-size: 0.82em; white-space: nowrap; color: var(--muted); } .gp-bar .btn.on { color: #fff; border-color: #fff; background: rgba(255, 255, 255, 0.14); font-weight: bold; }
.gp-bar .cap { flex: none; font-size: 0.72em; color: var(--muted); }
.gs .menu.gp-grid { grid-area: 4 / 1 / 5 / -1; display: grid; grid-template-columns: repeat(auto-fill, minmax(max(76px, 21.5%), 1fr)); grid-auto-rows: max-content; gap: 7px; align-content: start; overflow-y: auto; overscroll-behavior: contain; padding: 7px; min-height: 0; max-height: none; }
.gs .menu.gp-grid .item { height: calc(5.4em + 34px); content-visibility: auto; contain-intrinsic-size: 84px 112px; }
.gs .menu.gp-grid .hdr { grid-column: 1 / -1; }
.gp-foot { grid-area: 6 / 1 / 7 / -1; display: flex; gap: 8px; align-items: center; } .gp-foot .cnt { color: var(--muted); font-size: var(--fs-small); min-width: 6em; } .gp-foot .ok { flex: 1; min-height: 46px; font-size: 1.08em; font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; } .gp-foot .ok:disabled { opacity: 0.4; }
.gs-pop-back { z-index: 6 !important; } .gs-pop { z-index: 7 !important; }

@media (orientation: landscape) {
  .gs-slot .gt-nm, .gp-pair .gt-nm { min-height: 1.25em; }
  .gs-main { grid-template-rows: auto repeat(3, minmax(0, 1fr)) auto; }
  .gs-main .gs-top { grid-area: 1 / 1 / 2 / -1; }
  .gs-main .gs-stage { grid-area: 2 / 1 / 6 / 14; --gy: 64%; }
  .gs .menu .item.gs-slot { width: min(100%, 118px); height: min(100% - 6px, 138px); }
  .gs .menu .item.s-weapon { grid-area: 2 / 1 / 3 / 5; margin-left: 6px; } .gs .menu .item.s-shield { grid-area: 3 / 1 / 4 / 5; margin-left: 6px; } .gs .menu .item.s-acc { grid-area: 4 / 1 / 5 / 5; margin-left: 6px; }
  .gs .menu .item.s-head { grid-area: 2 / 10 / 3 / 14; margin-right: 6px; } .gs .menu .item.s-armor { grid-area: 3 / 10 / 4 / 14; margin-right: 6px; }
  .gs-main .gs-stats { grid-area: 2 / 14 / 3 / -1; align-content: center; }
  .gs-main .gs-note { grid-area: 3 / 14 / 4 / -1; height: auto; min-height: 0; }
  .gs .menu .item.gs-btn { grid-row: 4; align-self: center; } .gs.look .menu .item.gs-btn { grid-column: 14 / -1; } .gs .menu .item.gs-face { grid-row: 5; }
  .gs-pick { grid-template-columns: minmax(0, 0.56fr) minmax(0, 0.84fr) minmax(0, 1.24fr); grid-template-rows: auto minmax(0, 1fr) minmax(0, 1fr) auto auto; }
  .gs-pick .gs-stage { grid-area: 2 / 1 / 4 / 2; } .gp-side { grid-area: 2 / 2 / 3 / 3; } .gp-info, .gs.look .gp-info { display: block; grid-area: 3 / 2 / 5 / 3; height: auto; min-height: 0; font-size: 0.8em; padding: 0.2em 0.35em; }
  .gp-bars { grid-area: 4 / 1 / 5 / 2; display: contents; }
  .gp-bar.sort { grid-area: 5 / 1 / 6 / 3; } .gp-bar.cats { grid-area: 4 / 1 / 5 / 2; }
  .gs .menu.gp-grid { grid-area: 2 / 3 / 5 / 4; } .gp-foot { grid-area: 5 / 3 / 6 / 4; } .gp-foot .ok { min-height: 40px; }
}
@media (min-width: 900px) and (min-height: 600px) {
  .gs .menu.gp-grid { grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); } .gs .menu.gp-grid .item { height: 136px; } .gt-nm { font-size: 0.72em; } .gt-nm.long { font-size: 0.64em; }
  .gs-face img { width: 46px; height: 46px; } .gs .menu .item.gs-face .l { width: 60px; } .gs-face .fn { width: 60px; }
}
@media (orientation: landscape) and (min-width: 900px) and (min-height: 600px) {
  .gs-pick { grid-template-columns: minmax(0, 0.76fr) minmax(0, 1.04fr) minmax(0, 1.5fr); grid-template-rows: auto minmax(0, 0.7fr) minmax(0, 1fr) auto auto; } .gp-info, .gs.look .gp-info { font-size: 0.8em; }
  /* 種類の 帯: 比べる 表の 下まで 横いっぱい。入りきらない 時は 2段 */
  .gs-pick:has(.gp-bar.cats) .gp-info { grid-area: 3 / 2 / 4 / 3; } .gp-bar.cats { grid-area: 4 / 1 / 5 / 3; flex-wrap: wrap; }
}
`;
export function gearCss() {
  if (typeof document === 'undefined' || document.getElementById('gear-r144-css')) return;
  document.head.append(el('style', { id: 'gear-r144-css', text: CSS }));
}
