// 謎解きの扉の 画面（調べる 窓・手帳・伝える 札）。サーバーは shared/world/mystery.js（送られて くるのは 自分の 分だけ）
//   窓 … 物を 調べると 出る。中の 図と 仕掛けは mystery-ui.js（名探偵は mystery-case-ui.js）
//   押す ボタン（bar）… どの 窓でも 同じ 並び。歩く 時の A・B の 上に 重なる ように 右下へ（左手用は 左右 反対）
//     縦 … 下の 段: 伝える｜戻る（B の 所）、その 上: 手帳｜決める（A の 所） ／ 横 … 右の 列に 下から 戻る・決める・伝える・手帳
//     コントローラー B 戻る・A 決める・Y 伝える・SELECT 手帳・R 決める ボタンへ（キーボード X・Z・Y・M・E）。窓の 外を 押しても 戻る
//     窓が 出た すぐ後・閉じた すぐ後の 押しすぎは 受けとらない（GUARD）。「決める」は A の 真下なので もっと 長く（GO）。取り返しの つかない「広間へ帰る」は 手帳の 上の はし
//   手帳 … 見つけた 物・ヒント。右上の「手帳」・T・M（コントローラーは SELECT か L2）
//   伝える … 言葉の 札を つないで チャットへ（ふつうの チャット { t: 'chat' } を 送る だけ）
import { el, askText, confirmBox, toast } from './ui/dom.js';
import { padNav } from './ui/padnav.js';
import { LOW } from './ui/land-css.js';
import { currentLayout } from './ui/layout.js';
import { handPref } from './ui/hand.js';
import { MY_VIEWS, MY_UIS, symEl, board } from './mystery-ui.js';
import './mystery-case-ui.js';
import { drawFind } from './render/mystery-find.js';
import { drawFace } from './render/mystery-face.js';
import { isMyMap } from '../shared/data/mystery.js';

export { MY_VIEWS, MY_UIS };
const CSS = `
.my-back { z-index: 2; background: rgba(4, 4, 14, 0.62); }
.my { --bh: 54px; --bw: 180px; position: absolute; z-index: 3; left: calc(6px + var(--safe-l)); right: calc(6px + var(--safe-r)); bottom: calc(6px + var(--safe-b)); margin: 0 0 0 auto; max-width: 860px; max-height: calc(100% - 12px - var(--safe-t) - var(--safe-b)); box-sizing: border-box; padding: 10px; background: #0a0b1c; overflow: hidden; display: grid; gap: 8px; grid-template: "top" auto "body" minmax(0, 1fr) "talk" auto "foot" auto "bar" auto / minmax(0, 1fr); } .my.lh { margin: 0 auto 0 0; }
.my-top { grid-area: top; } .my-body { grid-area: body; } .my-talk { grid-area: talk; } .my-foot { grid-area: foot; }
.my-bar { grid-area: bar; display: grid; gap: 8px; grid-template-columns: minmax(0, 1fr) minmax(0, 1.4fr); grid-template-areas: "note go" "tell back"; } .my.lh .my-bar { grid-template-columns: minmax(0, 1.4fr) minmax(0, 1fr); grid-template-areas: "go note" "back tell"; } @media (orientation: portrait) { .my.bk, .my-tell { height: 100%; } .my.one { --bh: 58px; } } .my.one .my-bar { grid-template-columns: minmax(0, 1fr) minmax(0, 2fr); } .my.one.lh .my-bar { grid-template-columns: minmax(0, 2fr) minmax(0, 1fr); } .my-bar .note { grid-area: note; } .my-bar .go { grid-area: go; } .my-bar .tell { grid-area: tell; } .my-bar .back { grid-area: back; }
.my .my-bar .btn { position: relative; min-height: var(--bh); padding: 0 3px; line-height: 1.2; } .my-bar .back { font-weight: bold; border-color: #fff; background: #2a2d6a; }
.my-bar [data-p]::after { content: attr(data-p); position: absolute; right: 3px; bottom: 2px; min-width: 1.4em; padding: 0 0.25em; box-sizing: border-box; font-size: 0.62em; font-weight: bold; line-height: 1.4; text-align: center; color: #fff; background: rgba(0, 0, 0, 0.55); border-radius: 99px; } .my-bar .pad-focus[data-a]::after { content: attr(data-a); }
.my-top { display: flex; align-items: center; gap: 0.5em; line-height: 1.25; }
.my-top .t { flex: 1; min-width: 0; font-weight: bold; font-size: 1.12em; color: var(--accent); } .my-top small { display: block; font-size: 0.78em; font-weight: normal; color: #cdd0ee; }
.my .btn { min-height: 48px; padding: 0.1em 0.8em; touch-action: manipulation; }
.my-body { min-height: 0; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 10px; grid-template-columns: minmax(0, 1fr); align-content: start; }
.my-look { display: grid; gap: 10px; align-content: start; min-width: 0; }
.my-art { width: 100% !important; border-radius: 8px; background: #14142a; display: block; aspect-ratio: 4 / 3; max-height: 34vh; object-fit: contain; }
.my.has .my-art { max-height: 16vh; } .my.ui .my-art { display: none; }
.my-more { position: absolute; z-index: 2; left: 50%; transform: translateX(-50%); font: inherit; font-size: 0.86em; color: #1a1000; background: rgba(255, 224, 138, 0.95); border: 0; border-radius: 99px; padding: 3px 14px; line-height: 1.4; touch-action: manipulation; box-shadow: 0 0 0 3px #0a0b1c; } .my-more[hidden] { display: none; }
.my-txt { font-size: 1.06em; line-height: 1.65; white-space: pre-line; } .my-txt.fog { color: #aeb0cc; } .my-txt .bad { color: #ffb0a0; font-weight: bold; }
.my-main { min-width: 0; display: grid; justify-items: center; align-content: start; gap: 8px; }
.my-main > * { max-width: 100%; }
.my-foot { display: grid; gap: 8px; grid-template-columns: repeat(2, minmax(0, 1fr)); } .my-foot:empty { display: none; }
.my .btn.go { font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; } .my .btn.go:disabled, .my .btn.go.soon { opacity: 0.45; }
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
.my-kana { display: flex; flex-direction: row; gap: 4px; width: 100%; max-width: 520px; } .my-kana > div { flex: 1; min-width: 0; display: grid; gap: 3px; grid-auto-rows: 1fr; } .my-kana button { font: inherit; width: 100%; height: 48px; padding: 0; color: #fff; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 6px; background: #1a1c3c; touch-action: manipulation; }
.my-pairs { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; } .my-pairs span { display: flex; align-items: center; gap: 6px; padding: 5px 12px 5px 8px; border-radius: 8px; background: #20234a; font-size: 1.1em; }
.my.bk { grid-template: "top" auto "tabs" auto "body" minmax(0, 1fr) "talk" auto "bar" auto / minmax(0, 1fr); } .my-tabs { grid-area: tabs; display: flex; gap: 5px; overflow-x: auto; } .my-tabs button { font: inherit; flex: none; color: #fff; min-width: 52px; min-height: 48px; padding: 2px 8px; border: 1px solid rgba(255, 255, 255, 0.35); border-radius: 8px; background: #14162e; display: flex; align-items: center; justify-content: center; } .my-tabs button.sel { border-color: var(--accent); background: #3a3664; }
.my-bk { grid-area: body; min-height: 0; display: grid; gap: 8px; grid-template-rows: minmax(0, 0.8fr) minmax(0, 1fr); } .my-list { min-height: 0; overflow-y: auto; display: grid; grid-auto-rows: max-content; gap: 5px; align-content: start; padding: 3px; } .my-list button { font: inherit; color: #fff; text-align: left; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: 0 8px; align-items: center; min-height: 48px; padding: 3px 9px; border: 2px solid rgba(255, 255, 255, 0.2); border-radius: 8px; background: #14162e; } .my-list button.sel { border-color: var(--accent); background: #2c2e5a; } .my-list small { display: block; color: #bfc3e6; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-list i { font-style: normal; font-size: 0.8em; color: #a8e0b0; } .my-list .my-rib + i:empty { display: none; } .my-list button.end { opacity: 0.72; } .my-rib { display: inline-block; width: 11px; height: 22px; background: #ff7a9a; clip-path: polygon(0 0, 100% 0, 100% 100%, 50% 74%, 0 100%); } .my-list .r { display: flex; align-items: center; gap: 6px; }
.my-one { min-height: 0; overflow-y: auto; border: 1px solid rgba(255, 255, 255, 0.2); border-radius: 8px; padding: 9px; display: grid; gap: 9px; align-content: start; justify-items: center; } .my-one .my-txt { justify-self: stretch; } .my-one .hd { justify-self: stretch; display: flex; align-items: center; gap: 0.5em; font-weight: bold; } .my-one .hd span { flex: 1; } .my-none { color: #aeb0cc; padding: 1em; text-align: center; }
.my-tell { z-index: 5; grid-template: "top" auto "see" auto "log" auto "line" auto "body" minmax(0, 1fr) "bar" auto / minmax(0, 1fr); } .my-see { grid-area: see; max-height: 36vh; overflow-y: auto; overscroll-behavior: contain; display: grid; gap: 6px; justify-items: center; padding: 6px 9px; border: 1px solid rgba(255, 255, 255, 0.25); border-radius: 8px; background: #14162e; } .my-see .my-txt { justify-self: stretch; font-size: 0.95em; line-height: 1.5; } .my-see b { justify-self: stretch; color: var(--accent); font-size: 0.9em; } .my-see:empty { display: none; } .my-see canvas { max-width: 100%; max-height: 22vh; object-fit: contain; }
.my-log { grid-area: log; } .my-log:empty { display: none; } .my-line { grid-area: line; } .my-ws { grid-area: body; } .my-log { font-size: 0.92em; line-height: 1.45; max-height: 5.8em; overflow: hidden; display: flex; flex-direction: column; justify-content: flex-end; } .my-line { font: inherit; text-align: left; min-height: 48px; padding: 5px 10px; color: #2a1c10; background: #f8f2e2; border: 0; border-radius: 8px; white-space: pre-wrap; } .my-line.no { color: #8a7c68; }
.my-ws { min-height: 0; overflow-y: auto; display: grid; gap: 6px; align-content: start; padding: 3px; } .my-ws h3 { margin: 3px 0 0; font-size: 0.86em; font-weight: normal; color: #cdd0ee; } .my-ws div { display: flex; flex-wrap: wrap; gap: 6px; } .my-ws button { font: inherit; color: #fff; min-width: 48px; min-height: 48px; padding: 2px 10px; border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 8px; background: #20234a; touch-action: manipulation; } .my-ws .q button { background: #1c4a44; } .my-ws .kn { display: grid; grid-template-columns: repeat(10, minmax(0, 1fr)); gap: 3px; } .my-ws .kn button { min-width: 0; padding: 0; min-height: 44px; }
.my .pad-focus, .my-tell .pad-focus { outline: 3px solid #fff !important; outline-offset: 0 !important; box-shadow: 0 0 0 5px #ff9d2e !important; }
body:has(> #app .my, #ui > .my) #toast { top: auto; bottom: calc(140px + var(--safe-b)); }
#btn-note { width: 56px; height: 56px; font-size: 14px; right: calc(106px + var(--safe-r)); bottom: calc(106px + var(--safe-b)); } #btn-note.new::after { content: ''; position: absolute; right: 2px; top: 2px; width: 12px; height: 12px; border-radius: 50%; background: #ff6a4c; }
@media (orientation: portrait) { body[data-hand="left"] #btn-note { right: auto; left: calc(106px + var(--safe-l)); } body[data-hand="oneR"] #btn-note { right: calc(122px + var(--safe-r)); bottom: calc(182px + var(--safe-b)); } body[data-hand="oneL"] #btn-note { right: auto; left: calc(122px + var(--safe-l)); bottom: calc(182px + var(--safe-b)); } }
.my-hud.big { min-width: 60px; min-height: 48px; } .my-hud.new::after { content: ''; display: inline-block; width: 0.55em; height: 0.55em; margin-left: 0.3em; border-radius: 50%; background: #ff6a4c; }
@media (orientation: landscape) { .my { column-gap: 14px !important; height: min(100%, 620px); grid-template: "top top" auto "body bar" minmax(0, 1fr) "talk bar" auto "foot bar" auto / minmax(0, 1fr) var(--bw); } .my.lh { grid-template: "top top" auto "bar body" minmax(0, 1fr) "bar talk" auto "bar foot" auto / var(--bw) minmax(0, 1fr); } body:not(.touch) .my { top: 0; bottom: 0; margin: auto; }
.my .my-bar, .my.lh .my-bar { gap: 6px; grid-template: "." minmax(0, 1fr) "note" var(--bh) "tell" var(--bh) "go" var(--bh) "back" var(--bh) / minmax(0, 1fr); } .my-foot { grid-template-columns: none; grid-auto-flow: column; grid-auto-columns: minmax(0, 1fr); }
.my.bk { grid-template: "top top" auto "tabs bar" auto "body bar" minmax(0, 1fr) "talk bar" auto / minmax(0, 1fr) var(--bw); } .my.bk.lh { grid-template: "top top" auto "bar tabs" auto "bar body" minmax(0, 1fr) "bar talk" auto / var(--bw) minmax(0, 1fr); }
.my-tell { grid-template: "top top bar" auto "see line bar" auto "see body bar" minmax(0, 1fr) "log body bar" auto / minmax(0, 0.7fr) minmax(0, 1fr) var(--bw); } .my-tell.lh { grid-template: "bar top top" auto "bar see line" auto "bar see body" minmax(0, 1fr) "bar log body" auto / var(--bw) minmax(0, 0.7fr) minmax(0, 1fr); } .my-tell .my-see { max-height: none; align-content: start; }
.my-body.two.flat { grid-template-columns: minmax(0, 1fr); } body.touch .my:not(.lh) .flat :is(.my-main, .my-col) { justify-items: end; } body.touch .my:not(.lh) .flat :is(.my-btns, .my-row, .my-seq) { justify-content: flex-end; } body.touch .my:not(.lh) .flat .my-row { width: auto; } body:has(> #app .my, #ui > .my) #toast { bottom: calc(8px + var(--safe-b)); } .my-body.two { grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); } .my-body.one .my-look { grid-template-columns: minmax(0, 0.9fr) minmax(0, 1fr); align-items: start; } .my-art { max-height: 60vh; } .my.has .my-art { display: block; max-height: 28vh; } .my-bk { grid-template-rows: minmax(0, 1fr); grid-template-columns: minmax(0, 0.8fr) minmax(0, 1fr); } }
@media ${LOW} { #ui > .my { --bw: 168px; } #btn-note { right: calc(28px + var(--safe-r)); bottom: calc(148px + var(--safe-b)); } .my-body, .my-main, .my-col { gap: 6px; } .my.ui .my-txt { line-height: 1.4; } .my { gap: 6px; padding: 7px 9px; height: 100%; } .my .btn { min-height: 44px; } .my-top small { display: inline; margin-left: 0.7em; } .my.has .my-art { max-height: 25vh; order: 2; } .my.ui .my-art { display: none; } .my-ov, .my-row:has(> .my-ov) { --oh: calc(100vh - 118px); } .my-col:has(> .my-ov) { gap: 2px; } .my-ov:has(+ .my-cap) { --oh: calc(100vh - 142px); } .my-ov + .my-cap { font-size: 0.8em; line-height: 1.3; } .my-row:has(> .my-ov) { flex-wrap: nowrap; } .my-ov + .my-btns { flex: none; width: 100px; } .my-talk { max-height: 1.75em; padding-top: 3px; } .my-talk > div { flex: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-txt { font-size: 1em; line-height: 1.5; } .my-key { min-width: 46px; min-height: 46px; } .my-books button { height: 92px; width: 38px; } .my-lev button { width: 37px; } .my-kana button { height: 28px; } .my-body.flat .my-row > .my-ov { --oh: calc(100vh - 172px); } .my-seq.kana span { min-width: 40px; min-height: 40px; font-size: 1.2em; } .my-seq.kana { flex-wrap: nowrap; } .my-row:has(> .kana) { flex-wrap: nowrap; } .my-row:has(> .kana) .btn { white-space: nowrap; padding: 0 6px; } .my-see canvas { max-height: 46vh; } .my-tabs button { min-height: 40px; } .my-row > canvas { width: 140px !important; } .my-lev i { height: 66px; } .my-lev .up i::before { bottom: 39px; } }
@media (orientation: portrait) and (max-width: 380px) { .my-books button { width: 40px; } .my-lev { gap: 3px; } .my-lev button { width: 36px; } .my-kana { gap: 2px; } }
@media (orientation: portrait) and (max-height: 700px) { .my-see { max-height: 32vh; gap: 3px; } .my-see canvas { max-height: 15vh; } .my-log { display: none; } .my-ws button { min-height: 44px; } .my { --bh: 50px; gap: 6px; padding: 8px; } .my-bar { gap: 6px; } .my.has .my-art { display: none; } .my-art { max-height: 26vh; } .my-txt { font-size: 1em; line-height: 1.5; } .my-talk { max-height: 1.75em; padding-top: 3px; } .my-talk > div { flex: none; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; } .my-body, .my-main, .my-col, .my-row { gap: 6px; } .my-ov, .my-row:has(> .my-ov) { --oh: calc(100vh - 334px); } .my-row > .my-ov { --oh: calc(100vh - 404px); } .my-key { min-width: 46px; min-height: 46px; } .my-btns { gap: 6px; } .my-row > canvas { width: 116px !important; } .my-books button { height: 92px; } .my-kana button { height: 33px; } .my-seq.kana span { min-width: 40px; min-height: 40px; font-size: 1.2em; } .my-main > canvas, .my-main > .my-col > canvas { max-height: calc(100vh - 330px); object-fit: contain; } }`;
const QUICK = ['だれか分かる？', 'これ、見てほしい', '分かった！', 'もう一度言って', '試してみるね', '少し待って', 'ありがとう！'];
// 自分で A・B を 並べた 人の「手帳」: A と B の そばで、ほかの 物に 重ならない 所。[x, y] まん中 | null
//   a・b … [x, y, 半径] ／ blocks … よける 物 [左, 上, 右, 下] ／ r … 手帳の 半径
export function noteSpot({ w, h, a, b, blocks = [], r = 28, gap = 8 }) {
  let best = null, least = Infinity;
  for (const [x, y, q] of [a, b]) for (const far of [0, 12, 24, 40, 60]) for (let i = 0; i < 24; i++) {
    const d = q + r + gap + far, u = x + Math.cos(i * Math.PI / 12) * d, v = y + Math.sin(i * Math.PI / 12) * d, s = Math.hypot(u - a[0], v - a[1]) + Math.hypot(u - b[0], v - b[1]);
    if (s >= least || u - r < 6 || v - r < 6 || u + r > w - 6 || v + r > h - 6) continue;
    if ([a, b].some((c) => Math.hypot(u - c[0], v - c[1]) < c[2] + r + gap - 0.01) || blocks.some(([l, t, R, B]) => Math.hypot(u - Math.max(l, Math.min(R, u)), v - Math.max(t, Math.min(B, v))) < r + 4)) continue;
    least = s; best = [u, v];
  }
  return best;
}
const NUM = '0123456789'.split('');
const GUARD = 350, POP = 800, MENU = 700; // 窓が 出た すぐ後に、続けて 押した 分は 受けとらない（POP … 自分で 開いて いない 窓） ／ 閉じてから B で メニューを 開かない 間
const GO = { ui: 1200, other: 800 }; // 開いてから「決める」を 受けとらない 間（ui … 仕掛け。前に 入れた 答えが 残って いても、2回押しで 送らない）
const FLAT = ['kana', 'order', 'lever', 'seq', 'digit', 'scale', 'evid', 'clock', 'latin']; // 横に 広い 仕掛け: 横持ちでも 文を 上に
// A・B が 左に ある 並びか（縦持ちの 左手用・自分で 並べた 時。ui/hand.js・ui/layout.js）
const sideCls = () => { const lay = currentLayout(), p = innerHeight > innerWidth ? handPref() : 'right'; return lay ? (lay.a.x < 0.5 ? 'lh' : '') : `${['left', 'oneL'].includes(p) ? 'lh' : ''} ${p.startsWith('one') ? 'one' : ''}`; };
const css = () => { if (!document.getElementById('my-css')) document.head.append(el('style', { id: 'my-css', text: CSS })); };
const stop = (fn) => (e) => { e.stopPropagation(); fn(); };

export class MysteryView {
  constructor(game) { this.game = game; this.st = null; this.w = null; this.tell = null; this.log = []; this.mem = {}; this.tab = 'all'; this.sel = null; this.run = null; this.draft = ''; this.spot = [0, 0]; this.under = null; addEventListener('resize', () => { this.hand(); this.laid = ''; }); }
  get on() { return !!this.st && isMyMap(this.game.field?.map?.id); }
  sfx(x) { this.game.audio?.sfx(x); }
  send(m) { this.game.net.send({ t: 'my', ...m }); }
  hand() { const l = sideCls().split(' '); for (const r of [this.w?.root, this.tell?.root, this.story?.w?.root]) for (const k of ['lh', 'one']) r?.classList.toggle(k, l.includes(k)); } // 向きが かわった
  // 閉じた すぐ後の B（同じ 所に 歩く 時の B が 出る。メニューを 開かない）と、A で 閉じた 続きの A（また 開かない）。ほかの 調べる・歩くは 止めない（game.js）
  hold(a) { const t = performance.now() - this.shutAt; return this.on && ((a === 'b' && t < MENU) || (a === 'a' && !!this.byA && t < GUARD)); }

  // ───── サーバーから ─────
  onMsg(m) {
    const st = this.st;
    if (m.k === 'sy' || m.k === 'ev') { this.openStory(m); return; }
    if (m.k === 'st') { this.recall(m.run); if (!st || st.run !== m.run) { this.mem = {}; this.tab = 'all'; this.sel = null; this.fresh = false; this.draft = ''; this.spot = [0, 0]; } this.under = null; this.st = m; this.want = m.card || null; if (this.w && this.w.kind === 'card' && !m.card) this.close(true); else if (this.w?.kind === 'book') this.paintBook(); }
    else if (m.k === 'end') this.end();
    else if (!st) return;
    else if (m.k === 'card') { this.under = null; st.card = m.card; if (m.card) this.want = m.card; else { this.want = null; if (this.w?.kind === 'card') this.close(true); if (this.w?.kind === 'book' && st.ph !== 'play') this.close(); } }
    else if (m.k === 'note') { const i = st.notes.findIndex((n) => n.id === m.note.id); if (i < 0) st.notes.push(m.note); else st.notes[i] = m.note; if (this.w?.kind === 'book') this.paintBook(); }
    else if (m.k === 'hint') { st.hints = m.hints; this.fresh = true; if (!this.notice('手帳に、ヒントが1つ入った')) toast('手帳に、ヒントが1つ入った', 4000); this.sfx('sparkle'); if (this.w?.kind === 'book') this.paintBook(); }
    this.frame();
  }
  onChat(from, text) { this.story?.chat(from, text); this.log.push([from, text]); if (this.log.length > 20) this.log.shift(); try { if (this.st) sessionStorage.setItem('kizuna_mylog', JSON.stringify([this.st.run, this.log])); } catch { /* 残せない ブラウザ */ } this.paintLog(); }
  // 画面を 読み直しても、この 冒険の チャットは 窓に 残す（この 画面の 中だけ）
  sweep() { for (const t of document.querySelectorAll('#toast > .t')) { this.onChat('', t.textContent); t.remove(); } } // 窓を 開く 前から 出て いた 知らせも
  recall(run) { if (this.run === run) return; this.run = run; if (this.log.length) return; try { const [r, l] = JSON.parse(sessionStorage.getItem('kizuna_mylog') || '[]'); if (r === run) this.log = l; } catch { /* こわれて いたら 使わない */ } }
  // 窓が 開いて いる 間の 短い 知らせ: 文に 重ねず、下の チャットの 行へ。返す: 出したか
  notice(text) { if (this.story?.w) { this.story.tellNews(text); return true; } if (!this.w) return false; this.onChat('', text); return true; }
  // 名探偵の 物語の 事件（★1）: 画面は 始めた 時だけ 読みこむ。読みこむ 間に 来た 分は、とどいた 順に 後から（client/mystery-story-ui.js）
  openStory(m) {
    if (this.story) { if (m.k === 'sy') this.story.onState(m.s); else this.story.onEv(m); return; }
    if (this.wait) { this.wait.push(m); return; } if (m.k === 'sy' && !m.s) return; this.wait = [m];
    import('./mystery-story-ui.js').then(({ StoryView }) => { const l = this.wait; this.wait = null; this.story = new StoryView(this); for (const x of l) this.openStory(x); }).catch(() => { this.wait = null; toast('画面を開けなかった。もう一度つなぎます', 4000); setTimeout(() => { if (this.st) this.send({ k: 'in' }); }, 2500); });
  }
  end() { this.story?.end(); this.wait = null; this.close(true); this.st = null; this.want = null; this.under = null; this.log = []; this.mem = {}; this.run = null; this.draft = ''; if (this.btn) this.btn.hidden = true; }
  // 画面を 作り直した 時（つなぎ直し など）
  reset() { this.story?.end(); this.wait = null; this.readRun = null; this.w = null; this.tell = null; this.under = null; this.btn?.remove(); this.btn = null; if (this.st) this.send({ k: 'in' }); }
  // サーバーへ: 見て いる 話を 読み終わった（進める 人だけを ずっと 待たない ため）・画面に さわった（放って ある 画面と 見分ける。5びょうに 1回まで）
  report(g) {
    if (g.watchRun && !g.script.running && this.readRun !== g.watchRun) { this.readRun = g.watchRun; this.send({ k: 'read', run: g.watchRun }); }
    if (!this.touch) { this.touch = () => { this.hot = true; }; for (const e of ['pointerdown', 'keydown', 'wheel']) addEventListener(e, this.touch, { capture: true, passive: true }); }
    const pad = g.input.pad; if (pad?.dir?.x || pad?.dir?.y || pad?.rs?.dir || Object.values(pad?.prev || {}).some(Boolean)) this.hot = true;
    const t = performance.now(); if (this.hot && !(t - this.hiAt < 5000)) { this.hot = false; this.hiAt = t; this.send({ k: 'hi' }); }
  }
  // まいフレーム（フィールドの 間だけ。game.js）
  frame() {
    if (!this.st) return;
    const g = this.game, on = this.on && g.state === 'field';
    if (on) this.report(g);
    const sy = this.story?.on ? this.story : null; if (sy) { sy.frame(on); if (this.btn) this.btn.hidden = true; if (on) return; }
    if (!on) { if (this.w || this.tell) this.close(true); if (this.btn) this.btn.hidden = true; return; }
    // 手帳: スマホは A・B の そば（自分で 並べた 時は、空いて いる 所を さがす。無ければ 右上の ボタンの 列へ、大きめに）
    if (g.menuOpen) this.laid = ''; // 並べ方を かえた かも しれない
    const own = g.input.touch && !!document.body.classList.contains('lay-custom'); if (!own) this.free = null; else if (!this.laid) this.lay();
    const hud = !g.input.touch || (own && !this.free), by = hud ? g.hud.btns : document.getElementById('touch');
    if (this.btn?.parentNode !== by) { css(); this.btn?.remove(); this.btn = el('button', { class: hud ? 'win hud-btn my-hud' : 'tbtn', ...(hud ? {} : { id: 'btn-note' }), text: '手帳', onclick: stop(() => this.book()) }); by.prepend(this.btn); }
    this.btn.classList.toggle('big', hud && own); const at = this.free, set = (v) => (at ? v : ''); Object.assign(this.btn.style, { left: at ? `${Math.round(at[0] - 28)}px` : '', top: at ? `${Math.round(at[1] - 28)}px` : '', right: set('auto'), bottom: set('auto') });
    this.btn.hidden = false; this.btn.classList.toggle('new', !!this.fresh);
    if (this.w && !this.w.root.isConnected) this.close(true);
    if (this.want && !g.busy && !g.menuOpen && !this.tell) { const c = this.want; this.want = null; this.card(c); }
  }

  // 自分で 並べた A・B の そばの、空いて いる 所（this.free。まだ 画面に 出て いなければ 次の フレームで）
  lay() {
    const L = currentLayout(), T = document.getElementById('touch'); if (!L || T.hidden) return; const W = innerWidth, H = innerHeight;
    const ball = (k, id) => { const e = document.getElementById(id); return [L[k].x * W, L[k].y * H, (e?.offsetWidth || 68) * L[k].s / 2]; }, sq = ([x, y, r]) => [x - r, y - r, x + r, y + r];
    const seen = [...document.querySelectorAll('.hud-btns, .hud-map, .hud-party, .hud-area, .qs-hud')].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height).map((r) => [r.left, r.top, r.right, r.bottom]);
    this.free = noteSpot({ w: W, h: H, a: ball('a', 'btn-a'), b: ball('b', 'btn-b'), blocks: [sq(ball('run', 'btn-run')), sq(ball('stick', 'stick')), ...seen] }); this.laid = 'ok';
  }

  // ───── 窓の わく ─────
  shell(kind, cls, label, start) {
    css(); this.close(true); const w = (this.w = { kind });
    Object.assign(w, this.frameOf(w, `my ${cls}`, label, 'my-back', () => w.sc, start)); this.sweep();
    return w;
  }
  // 後ろの 幕・わく・操作（窓と「伝える」で 同じ）。w … { leave 戻る, keys { 操作: 動き }, guard 受けとらない 時間 }
  frameOf(w, cls, label, bcls, preview, start) {
    const fast = () => performance.now() - w.at < (w.guard || GUARD), eat = (e) => { if (fast() || (w.go?.contains(e.target) && performance.now() <= w.goAt)) { e.stopPropagation(); e.preventDefault(); } };
    const back = el('div', { class: `modal-back ${bcls}`, onclick: () => { if (!fast()) w.leave?.(); } }), root = el('div', { class: `win ${cls} ${sideCls()}`, role: 'dialog', 'aria-label': label });
    w.at = performance.now(); w.guard = 0; root.addEventListener('click', eat, true); document.getElementById('ui').append(back, root);
    const nav = padNav(root, { onB: () => w.leave?.(), start, sound: (x) => this.sfx(x), preview }), on = nav.onNav; nav.yKey = true;
    nav.onNav = (a, rep) => { if ((a === 'a' || a === 'b') && (rep || fast())) return;
      if (a === 'a' && !nav.current?.isConnected && (w.c?.ui || w.first)) { nav.focusEl(w.first?.() || root.querySelector('.my-main button:not([disabled])') || w.x || w.go); return; } // 仕掛けは、はじめの A では 選ぶ 印を 出す だけ
      const k = w.keys?.[a]; this.viaA = a === 'a'; if (k) { if (!rep) k(); } else on(a, rep); this.viaA = false; };
    return { back, root, nav: this.game.input.push(nav) };
  }
  // 右下の ボタン。kind … note・go・tell・back。小さい 印: コントローラー・キーボード・画面の A と B
  bar(...l) { return el('div', { class: 'my-bar' }, l); }
  put(kind, b) {
    const i = this.game.input, M = i.pad?.on ? { back: ['B'], go: ['R', 'A'], tell: ['Y'], note: ['SELECT'] } : i.touch ? { back: ['B'], go: ['A'] } : { back: ['X'], go: ['E', 'Z'], tell: ['Y'], note: ['M'] };
    b.classList.add(kind); const [p, a] = M[kind] || []; if (p) b.dataset.p = p; if (a) b.dataset.a = a; return b;
  }
  // quiet … サーバーへ 知らせない（サーバーから 閉じた・画面が かわった）
  close(quiet = false) {
    this.shutTell(); const w = this.w; if (!w) return;
    if (w.kind === 'book') this.spot = this.spotOf(w);
    this.shutAt = performance.now(); this.byA = !!this.viaA; this.w = null; clearInterval(w.timer); cancelAnimationFrame(w.raf); this.game.input.pop(w.nav); w.root.remove(); w.back.remove();
    if (w.kind === 'book') this.send({ k: 'book', v: 0 }); else if (!quiet) this.send({ k: 'shut' });
  }
  // 下に まだ 続きが ある 時の 印（押すと 進む）。sc … スクロールする 所
  more(root, sc, w = this.w) {
    const b = el('button', { class: 'my-more', text: '▼ 続きがある', onclick: stop(() => { this.sfx('cursor'); sc.scrollBy({ top: sc.clientHeight * 0.7, behavior: 'smooth' }); }) });
    const see = () => { if (!sc.isConnected) return; const a = sc.getBoundingClientRect(), r = root.getBoundingClientRect(); b.hidden = sc.scrollHeight - sc.scrollTop - sc.clientHeight < 7; b.style.bottom = `${Math.round(r.bottom - a.bottom + 2)}px`; };
    root.append(b); if (w) w.sc = sc; sc.addEventListener('scroll', see, { passive: true }); const ro = new ResizeObserver(() => (sc.isConnected ? see() : ro.disconnect())); ro.observe(sc); for (const c of sc.children) { ro.observe(c); for (const d of c.children) ro.observe(d); } see();
  }
  btnOf(cls, text, fn) { return el('button', { class: `btn ${cls}`, text, onclick: stop(fn) }); }
  shut() { this.sfx('cancel'); this.close(); }
  spotOf(w) { return ['.my-list', '.my-one'].map((q) => w.root.querySelector(q)?.scrollTop || 0); }

  // ───── 調べる 窓 ─────
  // was … 手帳から 戻った 時の { top 見て いた 所, cur 選んで いた ボタン }
  card(c, was = null) {
    const same = this.w?.kind === 'card' && this.w.id === c.id, w = same ? this.w : this.shell('card', '', c.title || '調べる', () => this.w.go || this.w.root.querySelector('.my-foot .btn') || this.w.x), old = same ? w.c : null, seen = same ? w.root.querySelector('.my-body')?.scrollTop || 0 : 0;
    if (old && (old.ui?.k !== c.ui?.k || !!old.force !== !!c.force)) w.at = performance.now(); if (c.force && !same) w.guard = POP; if (!same) w.goAt = was ? 0 : w.at + (c.ui ? GO.ui : GO.other);
    Object.assign(w, { id: c.id, force: !!c.force, c, go: null, x: null, leave: null, alt: null }); c.at ??= performance.now(); clearInterval(w.timer); cancelAnimationFrame(w.raf);
    if (!same && !was) this.sfx(c.fresh ? 'item' : 'confirm'); if (c.say) this.sfx('buzz');
    const cur = same && w.nav.current ? w.nav.current.getAttribute('aria-label') || w.nav.current.textContent : was?.cur, foot = el('div', { class: 'my-foot' }), art = this.art(c), h = this.tools(w, c, !!was);
    const main = c.ui && MY_UIS[c.ui.k] ? MY_UIS[c.ui.k](c.ui, h) : c.view && MY_VIEWS[c.view.k] ? MY_VIEWS[c.view.k](c.view, h) : null;
    const lines = el('div', { class: `my-txt ${c.fog ? 'fog' : ''}` }, (c.lines || []).join('\n'), c.say ? el('div', { class: 'bad', text: c.say.join('\n') }) : null);
    w.root.className = `win my ${c.ui ? 'ui' : ''} ${main ? 'has' : ''} ${sideCls()}`; let body;
    // ボタン: 決める 物は A の 所へ、「もどる」・「やめておく」は B の 所へ、のこりは その 上の 段へ
    const send = (a) => { this.sfx(a.a === 'back' ? 'cancel' : 'confirm'); this.send({ k: 'act', id: c.id, a: a.a, v: a.v }); }, of = (a, text = a.label) => { const b = this.btnOf('', text, () => send(a)); b.disabled = !!a.off; return b; };
    let go = w.go, x = w.alt?.b, tell; const back = () => this.shut(); if (!c.force) { w.leave = back; x = this.btnOf('', '戻る', () => w.leave()); }
    for (const a of c.acts || []) { if (a.a === 'back') w.leave = () => send(a); else if (a.main && !go) go = of(a); else if (c.force && !x) { x = of(a); w.leave = () => send(a); } else foot.append(of(a)); }
    if (w.alt) w.leave = w.alt.leave; w.go = go; w.x = x;
    const note = c.ui && !c.force ? this.btnOf('', '手帳', () => this.peek()) : null; tell = this.btnOf('', '伝える', () => this.openTell(c.words, c));
    if (go) { go.classList.add('go'); this.put('go', go); }
    // 開いた すぐ後の、押しても 受けとらない 間（GO.ui）は 暗く 見せる（見た目だけ。押せない 台と 同じ 色）
    const soon = c.ui && go ? w.goAt - performance.now() : 0; if (soon > 0) { go.classList.add('soon'); setTimeout(() => go.classList.remove('soon'), soon + 20); }
    w.keys = { y: () => tell.click(), chat: () => tell.click(), ...(note ? { map: () => note.click(), quick: () => note.click() } : {}), ...(go ? { r: () => { if (!go.disabled) { this.sfx('cursor'); w.nav.focusEl(go); } } } : {}) };
    w.root.replaceChildren(this.top(c), body = el('div', { class: `my-body ${main ? 'two' : 'one'} ${FLAT.includes(c.ui?.k) ? 'flat' : ''}` }, el('div', { class: 'my-look' }, art, lines), main ? el('div', { class: 'my-main' }, main) : null), (w.talk = el('div', { class: 'my-talk' })), foot, this.bar(...[note && this.put('note', note), go, this.put('tell', tell), x && this.put('back', x)].filter(Boolean)));
    this.paintLog(); h.paint(); this.more(w.root, body);
    // 見て いた 所の まま（ちがった 時は、その 文が 見える 所へ・ほかの 話に なったら 上から）
    if (was) body.scrollTop = was.top; else if (c.ui && old?.ui?.k === c.ui.k) { body.scrollTop = seen; if (c.say) lines.lastChild.scrollIntoView({ block: 'nearest' }); }
    if (cur) { const e = [...w.root.querySelectorAll('button')].find((b) => (b.getAttribute('aria-label') || b.textContent) === cur); if (e && !e.disabled) w.nav.focusEl(e); }
  }
  // 仕掛けの 窓から 手帳を 見る。戻ると、入れた 物も 見て いた 所も その まま（サーバーでは 窓を 開いた まま）
  peek() {
    const w = this.w; if (w?.kind !== 'card' || this.tell) return; const e = w.nav.current, was = { c: w.c, top: w.root.querySelector('.my-body').scrollTop, cur: e && !w.root.querySelector('.my-bar').contains(e) ? e.getAttribute('aria-label') || e.textContent : null };
    this.close(true); this.under = was; this.openBook();
  }
  unpeek() { const u = this.under; this.under = null; this.sfx('cancel'); this.close(); if (u && this.st?.ph === 'play') this.card(u.c, u); }
  top(c, more = []) {
    const mk = c.mark === undefined ? null : symEl(c.mark, 34);
    return el('div', { class: 'my-top' }, mk, el('div', { class: 't' }, c.title || '', el('small', { text: c.sub || c.where || '' })), ...more);
  }
  // 大きな 絵（動く。物か、人の 顔）
  art(c) {
    if (!c.art && !c.face) return null;
    const t0 = performance.now(), b = board(320, 240, (x) => { const r = { x: 0, y: 0, w: 320, h: 240 }, ms = performance.now() - t0; if (c.face) drawFace(x, c.face[0], c.face[1] || 'norm', { ...r, x: 40, w: 240 }, ms); else drawFind(x, c.art[0], c.art[1] || {}, r, ms); }, 'my-art');
    const w = this.w; let last = 0; const loop = (t) => { if (!b.isConnected || this.w !== w) return; if (t - last > 66) { last = t; b.redraw(); } w.raf = requestAnimationFrame(loop); }; requestAnimationFrame(loop);
    return b;
  }
  tools(w, c, again = false) {
    const g = this.game, mem = (this.mem[c.id] ||= {}), till = c.ui?.wait ? c.at + c.ui.wait : 0; let get = null, label = '', first = null;
    const h = {
      el, mem, again, game: g, audio: g.audio, sfx: (x) => this.sfx(x), act: (a, v) => this.send({ k: 'act', id: c.id, a, v }),
      focus: (e) => { if (w.nav.current) w.nav.focusEl(e); },
      // same … まだ はじめの 形の まま か（はじめの 形が 答えに ならない 仕掛け だけ。その 間は 押せない）
      go: (t, f, same = null) => { label = t; get = f; first = same; w.go = this.btnOf('go', t, () => { const v = get(); if (v !== null) h.act('try', v); }); },
      // 閉じられない 窓の、右下の ボタン。leave … B の 時
      alt: (fn, leave) => { const b = this.btnOf('', '', fn); w.alt = { b, leave }; return b; },
      paint: () => { if (!get) return; const s = Math.ceil((till - performance.now()) / 1000); w.go.disabled = s > 0 || get() === null || !!first?.(); w.go.textContent = s > 0 ? `あと${s}秒待つ` : label; },
    };
    if (till) w.timer = setInterval(() => { h.paint(); if (performance.now() > till) clearInterval(w.timer); }, 250);
    return h;
  }

  // ───── 手帳 ─────
  book() {
    if (this.story?.w) { this.story.board(); return; }
    const g = this.game; if (!this.on || this.w || g.busy || g.menuOpen || g.state !== 'field' || g.input.busy) return;
    this.under = null; this.openBook();
  }
  openBook() {
    this.sfx('confirm'); const w = this.shell('book', 'bk', '手帳', () => this.w.root.querySelector('.my-list .sel') || this.w.x); w.leave = () => this.unpeek(); w.spot = this.spot;
    this.send({ k: 'book', v: 1 }); this.fresh = false; this.paintBook();
  }
  paintBook() {
    const w = this.w, st = this.st, was = this.sel, marks = [...new Set(st.notes.map((n) => n.mark).filter((m) => m !== undefined))].sort(), tabs = [['all', '全部'], ...marks.map((m) => [m, symEl(m, 26), m]), ...(st.notes.some((n) => n.my) ? [['my', 'しおり']] : []), ['hint', `ヒント${st.hints.length ? ` ${st.hints.length}` : ''}`]];
    if (!tabs.some((t) => t[0] === this.tab)) this.tab = 'all';
    const l = this.tab === 'hint' ? st.hints.map((q, i) => ({ ...q, id: `h${i}`, hint: 1 })).reverse() : st.notes.filter((n) => this.tab === 'all' || (this.tab === 'my' ? n.my : n.mark === this.tab)).sort((a, b) => (a.done || 0) - (b.done || 0) || b.no - a.no), one = l.find((n) => n.id === this.sel) || l[0] || null; this.sel = one?.id;
    const key = w.nav.current?.dataset.k, tab = (t, v) => el('button', { class: t === this.tab ? 'sel' : '', role: 'tab', 'aria-label': typeof v === 'string' ? v : '印ごと', 'data-k': `t${t}`, onclick: stop(() => { this.tab = t; this.sel = null; this.sfx('cursor'); this.paintBook(); }) }, v);
    const list = el('div', { class: 'my-list' }, l.length ? l.map((n) => el('button', { class: `${n === one ? 'sel' : ''} ${n.done ? 'end' : ''}`, 'data-k': `n${n.id}`, onclick: stop(() => { this.sel = n.id; this.sfx('cursor'); this.paintBook(); }) }, n.mark === undefined ? el('span') : symEl(n.mark, 26), el('span', {}, n.title, el('small', { text: n.hint ? n.lines[0] : [n.where, ...(n.lines || [])].filter(Boolean).join('　') })), el('span', { class: 'r' }, n.my ? el('span', { class: 'my-rib', role: 'img', 'aria-label': 'しおり' }) : null, el('i', { text: n.done ? '解けた' : '' })))) : el('div', { class: 'my-none', text: this.tab === 'hint' ? '進めなくなると、ここにヒントが入る' : '見つけた物が、ここに残る' }));
    const [old, at] = w.spot || this.spotOf(w); w.spot = null; w.x = this.btnOf('', '戻る', () => w.leave()); const tell = this.btnOf('', '伝える', () => this.openTell(one?.words, one)); w.keys = { y: () => tell.click(), chat: () => tell.click(), map: w.leave, quick: w.leave };
    w.root.replaceChildren(this.top({ title: '手帳', sub: `${st.name}　自分だけに見える` }, [this.btnOf('', '広間へ帰る', () => this.quit())]), el('div', { class: 'my-tabs' }, tabs.map(([t, v]) => tab(t, v))), el('div', { class: 'my-bk' }, list, this.one(one)), (w.talk = el('div', { class: 'my-talk' })), this.bar(this.put('tell', tell), this.put('back', w.x)));
    list.scrollTop = old; if (was === this.sel) w.root.querySelector('.my-one').scrollTop = at; this.paintLog(); this.more(w.root, w.root.querySelector('.my-one'));
    if (key) { const e = [...w.root.querySelectorAll('[data-k]')].find((b) => b.dataset.k === key); if (e) w.nav.focusEl(e); }
  }
  one(n) {
    if (!n) return el('div', { class: 'my-one' });
    const view = n.view && MY_VIEWS[n.view.k] ? MY_VIEWS[n.view.k](n.view, { el, sfx: (x) => this.sfx(x), audio: this.game.audio, game: this.game, mem: {} }) : null;
    return el('div', { class: 'my-one' }, el('div', { class: 'hd' }, el('span', { text: n.where ? `${n.title}（${n.where}）` : n.title }), n.hint ? null : el('button', { class: 'btn', 'data-k': 'my', text: n.my ? 'しおりを外す' : 'しおりを付ける', onclick: stop(() => { this.sfx('click'); this.send({ k: 'mark', id: n.id }); }) })), el('div', { class: 'my-txt', text: (n.lines || []).join('\n') }), view);
  }
  // 「伝える」の 間も 見える ように: 今 見て いる 物の 文と 図
  see(n) {
    const v = n?.view && MY_VIEWS[n.view.k] ? MY_VIEWS[n.view.k](n.view, { el, sfx: (x) => this.sfx(x), audio: this.game.audio, game: this.game, mem: {} }) : null;
    return el('div', { class: 'my-see' }, n?.lines?.length || v ? [el('b', { text: n.title || '' }), n.lines?.length ? el('div', { class: 'my-txt', text: n.lines.join('\n') }) : null, v] : []);
  }
  async quit() { this.sfx('confirm'); const more = this.story?.on && this.story.s.rooms.some((r) => r.who?.length); // 物語の 事件: 家族が 残って いれば、扉から 続きに もどれる
    if (await confirmBox(this.game.input, `${this.story?.on ? 'この冒険をやめる？' : 'この冒険をやめて、広間へ帰る？'}\n（${more ? '家族がいる間は、扉からまた続きに入れる' : '見つけた物は、消えてしまう'}）`, this.story?.on ? 'やめる' : '広間へ帰る', '続ける', (x) => this.sfx(x))) this.send({ k: 'quit' }); }

  // ───── 伝える（チャットの 札）─────
  paintLog() {
    const put = (box, n) => box?.replaceChildren(...this.log.slice(-n).map(([a, t]) => el('div', { class: a ? '' : 'no' }, a ? el('b', { text: a }) : null, a ? `：${t}` : t)));
    put(this.w?.talk, 3); put(this.tell?.log, 2);
  }
  openTell(words = null, src = null) {
    if (this.tell || !this.on) return; css(); this.sfx('confirm');
    const t = (this.tell = { line: this.draft }), { root } = Object.assign(t, this.frameOf(t, 'my my-tell', '伝える', 'my-back2', () => root.querySelector('.my-ws'), () => root.querySelector('.my-ws button')));
    const say = (x) => { this.game.net.send({ t: 'chat', text: x.slice(0, 80) }); this.sfx('confirm'); if (x === t.line) t.line = ''; this.shutTell(); };
    t.leave = () => { this.sfx('cancel'); this.shutTell(); }; // 作りかけの 文は 残す
    const line = el('button', { class: 'my-line', onclick: stop(async () => { const x = await askText(this.game.input, { title: 'みんなへ伝える', max: 80, initial: t.line, placeholder: '文字で打つ', onCancel: (v) => { t.line = v; if (this.tell === t) paint(); else this.draft = v; } }); if (x === null || this.tell !== t) return; t.line = ''; if (x) say(x); else paint(); }) }), paint = () => { line.textContent = t.line || '（ここを押すと、文字で打てる）'; line.classList.toggle('no', !t.line); ok.disabled = !t.line; };
    const add = (x) => { this.sfx('click'); if ((t.line + x).length <= 80) t.line += x; paint(); }, ok = this.btnOf('go', '送る', () => say(t.line)), del = this.btnOf('', '1つ消す', () => { this.sfx('cancel'); t.line = t.line.replace(/(.{1,2}|　)$/u, ''); paint(); }), chip = (x, fn) => el('button', { text: x, onclick: stop(() => fn(x)) }), kana = (words || []).includes('@かな'), own = [...new Set(words || [])].filter((x) => x[0] !== '@'), names = this.story?.on ? Object.values(this.story.s.who).map((p) => p.name) : [], rooms = this.story?.on ? this.story.s.rooms.map((r) => r.name) : this.st.rooms || [];
    root.append(el('div', { class: 'my-top' }, el('div', { class: 't' }, '伝える', el('small', { text: '家族みんなに届く' }))), this.see(src), (t.log = el('div', { class: 'my-log' })), line, el('div', { class: 'my-ws' },
      own.length || names.length ? el('h3', { text: '言葉をつなぐ' }) : null, el('div', {}, [...own, ...(names.length ? names : NUM.filter((n) => !own.includes(n))), 'は', 'が', 'と', 'の', 'を', 'より', '、', '→'].map((x) => chip(x, add))),
      kana ? el('h3', { text: 'ひらがな' }) : null, kana ? el('div', { class: 'kn' }, [...'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわん'].map((x) => chip(x, add))) : null,
      el('h3', { text: '押すと、すぐに送る' }), el('div', { class: 'q' }, QUICK.map((x) => chip(x, say)), rooms.map((r) => chip(`${r}に来て`, say)))), this.bar(del, this.put('go', ok), this.btnOf('tell', '文字で打つ', () => line.click()), this.put('back', this.btnOf('', '戻る', () => t.leave()))));
    del.classList.add('note'); t.keys = { r: () => { if (!ok.disabled) { this.sfx('cursor'); t.nav.focusEl(ok); } } }; this.sweep();
    paint(); this.paintLog(); this.more(root, root.querySelector('.my-ws'), null);
  }
  shutTell() { const t = this.tell; if (!t) return; this.tell = null; this.draft = t.line; this.shutAt = performance.now(); this.byA = !!this.viaA; if (this.w) { this.w.at = this.shutAt; this.w.guard = 0; } this.game.input.pop(t.nav); t.root.remove(); t.back.remove(); }
}
