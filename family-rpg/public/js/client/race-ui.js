// レースの えらぶ 画面: 遊び方 →（ボスを抜く 時は ミッション）→ コース（★）→ 乗り物 → じゅんび／結果と 点
//   えらぶのは 1人（host）。ほかの 家族には 同じ 画面が 出て、今 どれを 見て いるかが 分かる。乗り物は それぞれが えらぶ
import { COURSES, planOf } from '../shared/data/race.js';
import { TYPES, typeOf } from '../shared/data/race-rides.js';
import { RACE_FORMS } from '../shared/data/race-skills.js';
import { jobSign, HUES } from '../shared/data/job-signs.js';
import { tierOf, tierLines } from '../shared/data/job-tier.js';
import { TIER_COLORS } from './fd-kit.js';
import { buildTrack, posAt } from '../shared/race-phys.js';
import { timeText } from '../shared/data/fd-record.js';
import { Race2D } from './render/race-2d.js';
import { bossFrame, BOSS_H } from './render/race-boss.js';
import { BOSSES, MISSIONS } from '../shared/data/race-boss.js';
import { colorOf } from './render/race-view.js';

const CSS = `
#race .ru{position:absolute;inset:0;padding:calc(8px + var(--safe-t,0px)) calc(10px + var(--safe-r,0px)) calc(8px + var(--safe-b,0px)) calc(10px + var(--safe-l,0px));display:flex;flex-direction:column;gap:8px;background:rgba(8,6,24,.5);pointer-events:auto;font-size:15px}
#race .ru h2{margin:0;font-size:1.35em;letter-spacing:.08em;display:flex;align-items:baseline;gap:.8em;text-shadow:0 2px 0 #120e24;padding-right:76px;white-space:nowrap}#race .ru h2 small{min-width:0;overflow:hidden;text-overflow:ellipsis;font-size:.62em;color:#cfd6ea;font-weight:normal;letter-spacing:0}
#race .c{border:2px solid rgba(255,255,255,.3);border-radius:10px;background:rgba(14,10,32,.8);overflow:hidden;position:relative;display:flex;min-width:0;min-height:0;color:#fff;font:inherit;text-align:left;padding:0;touch-action:manipulation}
#race .c.sel{border-color:#ffd25a;box-shadow:0 0 0 2px #ffd25a55,0 0 22px #ffb03a66}#race .c.off{border-style:dashed;color:#98a0ba}#race .c canvas{display:block}
#race .nn{font-weight:bold;font-size:1.1em}#race .ss{color:#ffd23f;letter-spacing:.05em}#race .mm{font-size:.84em;color:#cfd6ea;line-height:1.5}#race .bb{font-size:.84em;color:#9fe3ff}
#race .grow{flex:1;min-height:0;display:flex;gap:8px}#race .tt{padding:.5em .7em;min-width:0}
#race .two .c{flex:1;flex-direction:column;justify-content:flex-end}#race .two canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}#race .two .tt{position:relative;background:linear-gradient(transparent,rgba(10,6,26,.92) 45%);padding-top:3.2em}#race .two .nn{font-size:1.5em;text-shadow:0 2px 0 #120e24}
#race .mi .c{flex:1;flex-direction:column}#race .mi canvas{width:100%;flex:1;min-height:0;object-fit:contain;background:rgba(10,8,26,.5)}#race .mi .nn{font-size:1.25em}#race .gl{font-size:.9em;color:#ffe2a0;line-height:1.35;text-wrap:balance}#race .gl b{margin-right:.7em;color:#ffd25a}#race .five .c{flex:1;flex-direction:column}#race .five canvas{width:100%;height:50%;object-fit:cover}
#race .seg{display:flex;gap:7px;align-items:center;font-size:.92em;flex-wrap:wrap}#race .seg button,#race .go{font:inherit;color:#fff;padding:.5em 1em;border:2px solid rgba(255,255,255,.35);border-radius:8px;background:rgba(14,10,32,.8);touch-action:manipulation}#race .seg button.sel{border-color:#ffd25a;color:#ffd25a;font-weight:bold}
#race .seg .sp0{flex:1}#race .seg .go{margin-left:auto}#race .ru .go{background:linear-gradient(#f0b040,#c0701c);border-color:#ffe6a0;font-weight:bold;min-width:7.5em;text-align:center;text-shadow:0 1px 2px #502800}#race .ru .go[disabled]{filter:grayscale(1);opacity:.6}
#race .grid{flex:1.5;display:grid;grid-template-columns:repeat(4,1fr);grid-auto-rows:minmax(104px,1fr);gap:6px;overflow-y:auto;overscroll-behavior:contain;min-height:0;touch-action:pan-y;-webkit-overflow-scrolling:touch}#race .grid .c{flex-direction:column;align-items:center;justify-content:flex-end;padding-bottom:.25em}#race .grid canvas,#race .info canvas{flex:1;min-height:0;width:92%;object-fit:contain;padding:4px;box-sizing:border-box}#race .grid .nn{font-size:.8em;white-space:nowrap;max-width:100%;overflow:hidden;text-overflow:ellipsis}
#race .info{flex:1;flex-direction:column;padding:.6em .9em;gap:.3em}#race .br{display:flex;align-items:center;gap:.6em;font-size:.88em}#race .br span{width:3.2em}#race .br i{flex:1;display:flex;gap:3px}#race .br u{flex:1;height:.6em;background:rgba(255,255,255,.16);transform:skewX(-20deg)}#race .br u.on{background:linear-gradient(#ffe69a,#f0a030)}
#race .pad-focus{outline:3px solid #fff!important;outline-offset:-1px!important;box-shadow:0 0 0 5px #ff9d2e,0 0 18px 4px rgba(255,190,80,.9)!important;z-index:2}#race .grid .pad-focus{outline-offset:-3px!important;box-shadow:inset 0 0 0 6px #ff9d2e!important}#race .ph{color:#ffe07a;text-align:center;line-height:1.2}
#race .who{display:flex;gap:6px;font-size:.84em;flex-wrap:wrap}#race .who span{padding:.3em .7em;border-radius:6px;background:rgba(14,10,32,.8);border-left:4px solid var(--k)}#race .who .ok{color:#ffe07a}
#race .tb{flex:1;min-height:0;display:flex;flex-direction:column;gap:4px;overflow-y:auto;max-width:640px;width:100%;margin:0 auto}#race .tb div{flex:1;max-height:42px;min-height:26px;display:grid;grid-template-columns:2.6em 1fr 6em 4em 4.4em;align-items:center;background:rgba(14,10,32,.8);border-left:5px solid var(--k);padding:0 .7em;font-variant-numeric:tabular-nums}#race .tb div.me{background:rgba(96,74,24,.86)}#race .tb b{font-size:1.15em;font-style:italic}#race .tb .p{text-align:right}#race .tb .t{color:#ffe07a;font-weight:bold;text-align:right}
#race .hd{text-align:center;font-size:1.7em;font-weight:900;font-style:italic;letter-spacing:.06em;color:#ffd25a;text-shadow:0 2px 0 #120e24,0 0 8px #120e24}#race .hd span{display:inline-block;white-space:nowrap;line-height:1.25}#race .hd.lose{color:#c8d0e8}#race .nw{text-align:center;color:#9ff0c0;font-weight:bold}
#race .ask{position:absolute;left:50%;top:42%;transform:translate(-50%,-50%);background:rgba(12,9,32,.96);border:2px solid #e8c25a;border-radius:12px;padding:18px;text-align:center;pointer-events:auto;width:min(310px,84%);font-size:16px;z-index:5}#race .ask button{font:inherit;color:#fff;margin:14px 6px 0;padding:10px 16px;border:2px solid rgba(255,255,255,.5);background:rgba(40,34,72,.9);border-radius:9px}
#race .ld ul{list-style:none;width:max-content;max-width:100%;box-sizing:border-box;margin:.7em 0 0;padding:.6em 0 0;border-top:1px solid rgba(255,255,255,.28);text-align:left;font-size:.95em}#race .ld li{padding:.12em 0 .12em 5.2em;line-height:1.45;position:relative}#race .ld li b{position:absolute;left:0;color:#ffd25a}
#race .ld{position:absolute;left:50%;bottom:12%;transform:translateX(-50%);background:rgba(12,8,28,.88);padding:.8em 1.1em;border-radius:10px;text-align:center;line-height:1.7;width:max-content;max-width:94%;box-sizing:border-box}
#race .tb.bo div{grid-template-columns:2.2em 1fr 5.6em 5.2em 5.2em}
@media(orientation:portrait){#race .mi{flex-direction:column}#race .tb.bo div{grid-template-columns:1.4em 1fr 4.9em 4.7em 4.9em}#race .five{flex-direction:column}#race .five .c{flex-direction:row}#race .five canvas{width:36%;height:100%}#race .two,#race .pick{flex-direction:column}#race .grid{grid-template-columns:repeat(3,1fr);flex:1.35}#race .info{flex:none}#race .info canvas{flex:none;height:5.6em}#race .grid{grid-auto-rows:minmax(100px,170px)}#race .ru h2{gap:.5em;letter-spacing:.03em}#race .seg .who{flex-basis:100%}#race .hd{font-size:1.3em;padding:0 74px}#race .tb div{grid-template-columns:2.2em 1fr 5.4em 3em 3.4em;padding:0 .5em}}
@media(max-width:340px){#race .ld{font-size:13px}#race .ld li{padding-left:4.8em}}
@media(orientation:portrait) and (max-height:720px){#race .info canvas{display:none}#race .ru{font-size:14px}}
@media(orientation:landscape) and (max-height:520px){#race .ld{bottom:5%;line-height:1.5}#race .ru{font-size:14px;gap:6px}#race .five .mm{line-height:1.35}#race .seg button,#race .go{padding:.42em .9em}}
@media(orientation:landscape) and (max-height:350px){#race .ld{line-height:1.35;padding:.5em 1em}#race .ld ul{margin-top:.4em;padding-top:.4em}#race .info{padding:.3em .7em;gap:.1em;display:block;overflow-y:auto}#race .info canvas{display:none}#race .br{display:inline-flex;width:48%;gap:.3em}#race .br span{width:3.3em;white-space:nowrap}#race .seg .who{flex-wrap:nowrap;overflow:hidden;flex-basis:100%;font-size:.72em}#race .who span{white-space:nowrap;padding:.2em .5em}}
`;
export const el = (tag, cls = '', html = '') => { const e = document.createElement(tag); e.className = cls; if (html) e.innerHTML = html; return e; };
export const esc = (t) => String(t ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const tms = (ms) => (ms ? `${Math.floor(ms / 60000)}:${((ms % 60000) / 1000).toFixed(2).padStart(5, '0')}` : '—');
const HELP = [['左右', 'アクセルは自動。曲がる方を押す'], ['ブレーキ', '曲がり角の前で速さを落とす'], ['ドリフト', '曲がりながらブレーキ。抜けると加速'], ['技', '青い結晶でたまる。満タンで使える']];
// ボスを抜く 時だけの 行（家族が いる 時）
const AID = ['助ける', '家族が転んだら、半分のゲージで助け起こせる'], LEEWARD = ['風よけ', '家族のすぐ後ろは速い'], RAGE = ['怒り', '『怒り中』の間は効かない。当てると長引く'], GOAL = ['ゴール', 'ゴールすると、もう当てられない。手前で止める'];
const tips = (o, n) => (o.mode !== 'boss' ? [] : o.mission === 'stop' ? [...(n > 1 ? [AID] : []), RAGE, GOAL] : n > 1 ? [AID, LEEWARD] : []);
const POS = [0, 330, 190, 230, 150, 130];
export class RaceUi {
  constructor(root, g) { this.g = g; this.root = root; this.css = el('style'); this.css.textContent = this.cssText; this.box = el('div', 'ru'); this.askBox = el('div', 'ask', '広間へ帰る？<br><small>（家族は、続きを遊べる）</small><br>'); this.askBox.hidden = true; const no = el('button', '', '続ける'), yes = el('button', '', '帰る'); this.askB = [no, yes]; no.onclick = () => { this.askBox.hidden = true; }; yes.onclick = () => { this.askBox.hidden = true; g.ev(['q']); g.send(true); }; this.askBox.append(no, yes); root.append(this.css, this.box, this.askBox); this.step = 'mode'; this.th = new Map(); this.btns = []; this.cards = []; this.f = null; this.ring = !!g.game.input.pad?.on; this.off = () => { if (this.ring) { this.ring = false; this.mark(); } }; root.addEventListener('pointerdown', this.off, true); }
  get cssText() { return CSS; }
  get word() { return 'レース'; }
  close() {}
  ask() {
    const s = this.g.st, alone = s && [...s.ps.values()].filter((o) => !o.cpu).length < 2;
    this.askBox.firstChild.textContent = s?.won && alone ? `${this.word}を終わる？` : '広間へ帰る？'; this.askBox.querySelector('small').innerHTML = s?.won ? (alone ? '（勝った分の宝箱の部屋へ進む）' : '勝った分の宝箱を、まだ開けていない。<br>（家族が中にいる間は、扉からもどれる）') : alone ? '' : '（家族は、続きを遊べる）';
    this.askBox.hidden = !this.askBox.hidden; this.askI = 0; this.still = true; this.mark();
  }
  // えらぶ 間に うしろで ながれる 道
  early(s) { return !!s.r && this.g.srv() < s.t0 - 3000; }
  scene() { const s = this.g.st, star = s.ph === 'result' ? s.res.star : s.ph === 'ride' ? s.plan[0][0] : s.opt.star; if (this.sc?.star !== star) this.sc = buildTrack(COURSES[star - 1]); return this.sc; }
  // コースの 小さな 絵（1回だけ かいて おく）
  thumb(star, boss) {
    const k = `${star}${boss ? 'b' : ''}`; let c = this.th.get(k);
    if (!c) { c = document.createElement('canvas'); const T = buildTrack(COURSES[star - 1]), R = new Race2D(c), at = boss ? 520 : POS[star], p = posAt(T, at), l = posAt(T, at + 16); R.setTrack(T); R.size(boss ? 420 : 240, boss ? 300 : 170, 1.5); const h = boss ? 300 : 170, id = BOSSES[star - 1].id, b = boss && bossFrame(id, { now: 0 }); R.draw({ s: at, X: p.X, Z: p.Z, Y: p.Y + 4.6, a: l.a * 0.6 + p.a * 0.4, hor: 0.4, f: h * 0.9 }, b ? [{ s: at + 27, x: 0.4, y: 0, c: b, h: BOSS_H[id], shadow: 5 }] : [], 600); this.th.set(k, c); }
    const o = document.createElement('canvas'); o.width = c.width; o.height = c.height; o.getContext('2d').drawImage(c, 0, 0); return o;
  }
  card(cls, cv, html, fn) { const b = el('button', `c ${cls}`); if (cv) b.append(cv); b.append(el('div', 'tt', html)); if (fn) b.addEventListener('click', fn); return b; }
  show(g) {
    if (g.game.fdKit?.w?.race && (g.st.ph !== 'ride' || g.st.my?.ok)) g.game.fdKit.close();
    const s = g.st, key = s.ph === 'menu' ? `menu${this.step}` : s.ph + s.seq; if (this.box.dataset.k !== key) { this.sel = 0; this.pickRide = null; this.top0 = 0; this.f = null; this.still = true; this.at0 = performance.now(); } const fresh = this.box.dataset.k !== key; this.box.dataset.k = key; this.btns = [];
    if (s.ph === 'menu' && s.host === s.me && this.wantO && performance.now() - this.wantO.at < 1500) s.opt = this.wantO.o; // 早く 動かした 時、おくれて 来た 前の 答えで もどらない
    this.box.hidden = s.ph === 'race' && !this.early(s); if (s.ph === 'race' && !this.box.hidden) { this.box.style.background = 'none'; this.box.textContent = ''; this.bar = null; this.cards = []; this.load(s); return; } this.bar = null; const gr = this.box.querySelector('.grid'); if (gr) this.top0 = gr.scrollTop; this.box.style.background = s.ph === 'load' ? 'none' : ''; this.box.textContent = ''; this.cards = [];
    if (s.ph === 'menu') (s.host !== s.me ? this.mode : this.step === 'course' ? this.course : this.step === 'mission' ? this.mission : this.mode).call(this, s); else if (s.ph === 'ride') this.ride(s); else if (s.ph === 'load') this.load(s); else if (s.ph === 'result') this.result(s);
    const go = this.btns.findIndex((b) => b.classList.contains('go')), c = this.cards[this.f?.i];
    if (!this.f) this.f = this.cards.length ? { g: 'c', i: this.sel } : { g: 'b', i: Math.max(0, go) }; else if (this.f.g === 'c' && !c?.classList.contains('off')) this.f.i = this.sel;
    if (this.g.game.input.pad?.on && this.btns.length) this.box.append(el('div', 'mm ph', 'コントローラー：Aで決める・Bで戻る・STARTでやめる'));
    if (s.ph === 'ride' && this.grid) this.grid.scrollTop = this.top0 || 0; // 下の ボタンまで ならんで、高さが きまってから
    this.mark(); if (fresh && this.ring) this.cards[this.sel]?.scrollIntoView?.({ block: 'nearest' });
  }
  H(t, sm) { this.box.append(el('h2', '', `${t}<small>${esc(sm)}</small>`)); }
  opt(o) { const g = this.g; g.st.opt = { ...g.st.opt, ...o }; this.wantO = { o: g.st.opt, at: performance.now() }; g.ev(['o', g.st.opt]); g.send(true); g.snd('cursor'); this.show(g); }
  seg() { const d = el('div', 'seg'); this.box.append(d); return d; }
  btn(p, t, fn, cls = '') { const b = el('button', cls, t); b.addEventListener('click', fn); p.append(b); this.btns.push(b); return b; }
  mode(s) {
    const host = s.host === s.me, o = s.opt, H = s.ps.get(s.host);
    this.H('レース', host ? '遊び方を選ぶ' : `${H?.name || ''}が選んでいます　${o.mode === 'boss' ? this.label(s) : `家族で競う・${o.races}レース`}　${'★'.repeat(o.star)} ${COURSES[o.star - 1].name}`);
    const two = el('div', 'grow two'), go = (mode) => () => { if (!host) return; this.step = mode === 'boss' ? 'mission' : 'course'; this.opt({ mode, races: mode === 'boss' ? 1 : o.races }); };
    const a = this.card(o.mode === 'family' ? 'sel' : '', this.thumb(2), '<div class="nn">家族で競う</div><div class="mm">8人で順位を争う。技での妨害あり</div>', go('family')), b = this.card(o.mode === 'boss' ? 'sel' : '', this.thumb(5, 1), '<div class="nn">ボスを抜く</div><div class="mm">家族は味方。ミッションを選び、力を合わせて勝つ</div>', go('boss'));
    two.append(a, b); this.box.append(two); if (!host) return; this.cards = [a, b]; this.sel = o.mode === 'boss' ? 1 : 0;
    const d = this.seg(); d.append('レースの数'); this.btn(d, '1レース', () => this.opt({ races: 1, mode: 'family' }), o.races === 1 ? 'sel' : ''); this.btn(d, '3レース（合計点で優勝）', () => this.opt({ races: 3, mode: 'family' }), o.races === 3 && o.mode === 'family' ? 'sel' : '');
  }
  // ミッション（と エース）: 1人の 時は、全員と エースが 同じなので 2つだけ
  crew(s) { return [...s.ps.values()].filter((p) => !p.cpu); }
  label(s) { const a = s.ps.get(s.opt.ace); return `${this.g.mission()}${s.opt.mission === 'ace' && a && this.crew(s).length > 1 ? `（${a.name}）` : ''}`; }
  mission(s) {
    const o = s.opt, l = this.crew(s), solo = l.length < 2, box = el('div', 'grow mi'); this.mis = solo ? ['ace', 'stop'] : ['all', 'ace', 'stop']; this.H('ミッションを選ぶ', 'ボスを抜く'); this.sel = Math.max(0, this.mis.indexOf(solo && o.mission === 'all' ? 'ace' : o.mission));
    this.mis.forEach((k, i) => { const M = MISSIONS[k], b = this.card(i === this.sel ? 'sel' : '', this.sketch(k, solo), `<div class="nn">${solo ? { ace: 'ボスを抜く', stop: 'ボスを止める' }[k] : M.name}</div><div class="mm">${solo && k === 'ace' ? 'ボスより先にゴールする' : M.line}</div>`, () => { if (i !== this.sel) this.opt({ mission: k }); }); box.append(b); this.cards.push(b); });
    this.box.append(box); const d = this.seg(); this.btn(d, '戻る', () => { this.step = 'mode'; this.show(this.g); });
    if (o.mission === 'ace' && !solo) { d.append(el('span', '', 'エース')); for (const p of l) this.btn(d, esc(p.name), () => this.opt({ ace: p.i }), p.i === o.ace ? 'sel' : ''); }
    d.append(el('span', 'sp0')); this.btn(d, 'コースへ', () => this.next(), 'go');
  }
  // 札で A・縦の 画面で 左右: 下の ボタンへ（エースの 時は 名前へ）。札を さわっても 先へは 進まない ―「コースへ」だけ
  down() { const k = (c) => this.btns.findIndex((b) => b.classList.contains(c)); this.f = { g: 'b', i: k('sel') < 0 ? k('go') : k('sel') }; this.g.snd('cursor'); this.mark(); }
  next() { this.step = 'course'; this.g.snd('confirm'); this.show(this.g); }
  // ミッションの 絵: 道のりの 線と、走って いる 時と 同じ 印（ひし形 家族・赤い 三角 ボス・白黒 ゴール）
  sketch(k, solo) {
    const c = el('canvas'), x = c.getContext('2d'), W = c.width = 360, H = c.height = 150, y = 92, dia = (X, r, col) => { x.fillStyle = col; x.strokeStyle = '#120e24'; x.lineWidth = 4; x.beginPath(); x.moveTo(X, y - r); x.lineTo(X + r, y); x.lineTo(X, y + r); x.lineTo(X - r, y); x.closePath(); x.stroke(); x.fill(); }, boss = (X, a = 1) => { x.globalAlpha = a; x.fillStyle = '#ff5a4a'; x.beginPath(); x.moveTo(X - 24, y - 66); x.lineTo(X + 24, y - 66); x.lineTo(X, y - 26); x.closePath(); x.fill(); x.globalAlpha = 1; };
    x.fillStyle = 'rgba(255,255,255,.2)'; x.fillRect(20, y - 5, W - 40, 10); for (let i = 0; i < 12; i++) { x.fillStyle = (i + (i >> 1)) % 2 ? '#fff' : '#3a3654'; x.fillRect(W - 44 + (i % 2) * 11, y - 33 + (i >> 1) * 11, 11, 11); } const C = [0, 1, 2].map((i) => colorOf({ i }));
    if (k === 'all') { boss(138); [286, 246, 206].forEach((X, i) => dia(X, 17, C[i])); } else if (k === 'ace') { boss(206); if (!solo) { x.strokeStyle = '#8ff0b8'; x.lineWidth = 5; x.lineCap = 'round'; for (const d of [-9, 0, 9]) { x.beginPath(); x.moveTo(176, y + d); x.lineTo(232 - Math.abs(d), y + d); x.stroke(); } dia(112, 15, C[1]); dia(150, 15, C[2]); } dia(272, 23, C[0]); } else {
      boss(262, 0.75); x.strokeStyle = '#ffe07a'; x.lineWidth = 6; x.lineCap = 'round'; for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283 + 0.3; x.beginPath(); x.moveTo(262 + Math.cos(a) * 32, y - 50 + Math.sin(a) * 26); x.lineTo(262 + Math.cos(a) * 46, y - 50 + Math.sin(a) * 38); x.stroke(); } (solo ? [150] : [90, 138, 186]).forEach((X, i) => dia(X, 17, C[i])); }
    return c;
  }
  course(s) {
    const o = s.opt; this.H('コースを選ぶ', o.mode === 'boss' ? this.label(s) : `家族で競う・${o.races}レース`); const five = el('div', 'grow five');
    COURSES.forEach((c, i) => { const off = c.star > s.top, B = BOSSES[i], t = s.best[i]; const q = el('canvas'); if (off) { q.width = 60; q.height = 42; const x = q.getContext('2d'); x.fillStyle = '#1c1836'; x.fillRect(0, 0, 60, 42); x.fillStyle = '#98a0ba'; x.font = 'bold 20px sans-serif'; x.textAlign = 'center'; x.fillText('？', 30, 28); }
      const b = this.card(`${off ? 'off' : ''}${c.star === o.star ? ' sel' : ''}`, off ? q : this.thumb(c.star), `<div class="ss">${'★'.repeat(c.star)}</div><div class="nn">${off ? '？？？' : c.name}</div><div class="mm">${off ? `★${c.star - 1}で勝つと開く` : o.mode === 'boss' ? `ボス　${c.boss}` : c.sub}</div>${t && !off ? `<div class="bb">最速 ${timeText(t)}</div>` : ''}`, () => { if (off) { this.g.snd('cancel'); return; } if (this.g.st.opt.star === c.star) this.go(); else this.opt({ star: c.star }); }); five.append(b); this.cards.push(b); if (B && c.star === o.star) this.sel = i; });
    this.box.append(five); const d = this.seg(); this.btn(d, '戻る', () => this.prev()); if (o.races === 3 && o.mode === 'family') d.append(el('span', 'mm', planOf(o.star, 3).map(([st, f]) => `${COURSES[st - 1].name}${f ? '（逆向き）' : ''}`).join(' → '))); d.append(el('span', 'sp0')); this.btn(d, 'これに決める', () => this.go(), 'go');
  }
  // コースから 1つ 前へ
  prev() { this.step = this.step === 'course' && this.g.st.opt.mission && this.g.st.opt.mode === 'boss' ? 'mission' : 'mode'; this.show(this.g); }
  go() { const g = this.g; this.step = 'mode'; g.ev(['go']); g.send(true); g.snd('confirm'); }
  ride(s) {
    const L = s.rides, my = s.my; if (this.wantR && !my.ok && performance.now() - this.wantR.at < 1500) my.ride = this.wantR.id; const cur = L.find((r) => r.id === my.ride) || L[0], ty = TYPES[typeOf(cur.id)], S = jobSign(my.job), more = tierLines('race', my.job, S.form); this.H('乗り物を選ぶ', L[0].loan ? '馬車を借りて出場' : `持っている乗り物　${L.length}`); this.goal(s); const g = el('div', 'grow pick'), gr = el('div', 'grid'); this.stills = [];
    L.forEach((r, i) => { const c = el('canvas'), b = el('button', `c${r.id === cur.id ? ' sel' : ''}`); b.append(c, el('div', 'nn', esc(r.name))); b.addEventListener('click', () => this.take(r.id)); gr.append(b); this.cards.push(b); this.stills.push([c, r.id, b]); if (r.id === cur.id) this.sel = i; });
    const info = el('div', 'c info'), big = el('canvas'); info.append(big, el('div', 'nn', esc(cur.name)), el('div', 'mm', `${ty.name}・${ty.line}`)); this.stills.unshift([big, cur.id, null]);
    for (const [l, k] of [['速さ', 'v'], ['加速', 'a'], ['曲がり', 't'], ['重さ', 'w']]) info.append(el('div', 'br', `<span>${l}</span><i>${[1, 2, 3, 4, 5].map((j) => `<u class="${j <= ty[k] ? 'on' : ''}"></u>`).join('')}</i>`));
    info.append(el('div', 'mm', `<b style="color:${HUES[S.hue][1]}">技　${esc(S.name)}</b><br>${RACE_FORMS[S.form].line}${s.opt.mode === 'boss' && s.opt.mission === 'stop' && (S.form === 'heal' || S.form === 'cheer') ? '。使った後の体当たりが、ボスに効く' : ''}${more.length ? `<br>${more.map((t) => `<b style="color:${TIER_COLORS[tierOf(my.job)]};display:inline-block;margin-right:.8em">＋${t}</b>`).join('')}` : ''}`)); g.append(gr, info); this.box.append(g); this.grid = gr;
    const d = this.seg(), w = el('div', 'who', [...s.ps.values()].filter((o) => !o.cpu).map((o) => `<span class="${o.ok ? 'ok' : ''}" style="--k:${colorOf(o)}">${s.opt.mode === 'boss' && s.opt.mission === 'ace' && o.i === s.opt.ace && this.crew(s).length > 1 ? '<b>エース</b>　' : ''}${esc(o.name)}　${o.ok ? '決定' : '選択中'}</span>`).join('')); d.append(w, el('span', 'sp0')); this.bar = el('span', 'mm'); d.append(this.bar); this.back = null; if (s.host === s.me && !my.ok) this.back = this.btn(d, '戻る', () => { this.g.ev(['back']); this.g.send(true); }); if (s.kit && !my.ok) this.btn(d, '職業と装備', () => this.kit()); const b = this.btn(d, my.ok ? '家族を待っています' : 'これで走る', () => this.ok(), 'go'); b.disabled = !!my.ok;
  }
  goal(s) { if (s.opt.mode === 'boss') this.box.append(el('div', 'gl', `<b>${esc(this.g.mission())}</b>${esc(this.g.aim())}`)); }
  // 職業と 装備（出発の 前の 窓と 同じ 物。client/fd-kit.js）。s.kit … サーバーが 送る 本物の 職業・装備と、今 選んで いる 物
  kit() { const g = this.g, k = g.st.kit; g.snd('confirm'); g.game.fdKit.openRace({ base: { ...g.game.me, job: k.job, equip: k.equip, lookEquip: k.lookEquip }, pick: k.pick, leftMs: () => (g.st?.untilAt || 0) - performance.now(), send: (pick) => { g.ev(['k', pick]); g.send(true); } }); }
  take(id) { const g = this.g, s = g.st; if (s.my.ok) return; if (s.my.ride === id) { this.ok(); return; } s.my.ride = id; this.wantR = { id, at: performance.now() }; g.ev(['r', id]); g.send(true); g.snd('cursor'); this.show(g); }
  ok() { const g = this.g; if (g.st.my.ok) return; g.st.my.ok = 1; g.ev(['ok']); g.send(true); g.snd('confirm'); this.show(g); }
  // スタート前の 札: コースの 名前と 操作（カウントの 前まで 出す）
  load(s) { const [star, flip] = s.plan[s.no], c = COURSES[star - 1]; this.box.append(el('div', 'ld', `${s.plan.length > 1 ? `<b>${s.no + 1} / ${s.plan.length} レース目</b><br>` : ''}<span class="ss">${'★'.repeat(star)}</span> <b style="font-size:1.4em">${c.name}</b>${flip ? '（逆向き）' : ''}<br><span class="mm">${s.opt.mode === 'boss' ? `<b style="color:#ffd25a">${esc(this.g.mission())}</b><br>${esc(this.g.aim())}` : c.sub}</span><ul>${[...HELP, ...tips(s.opt, this.crew(s).length)].map(([k, t]) => `<li><b>${k}</b>${t}</li>`).join('')}</ul>`)); }
  result(s) {
    const R = s.res, boss = s.opt.mode === 'boss', name = (i) => esc(s.ps.get(i)?.name || ''), last = !R.more, sorted = last && s.plan.length > 1 ? R.l.slice().sort((a, b) => b[2] - a[2]) : R.l;
    // 見出し: 縦の 画面では、名前の 後で 折る。長い 名前は 小さく
    const hd = (...t) => { const d = el('div', `hd${R.win ? '' : ' lose'}`, `<span>${t.join(innerHeight > innerWidth ? '<br>' : '')}</span>`); this.box.append(d); const w = Math.max(160, d.clientWidth - (innerHeight > innerWidth ? 148 : 170)), n = d.firstChild.offsetWidth; if (n > w) d.style.fontSize = `${Math.floor((parseFloat(getComputedStyle(d).fontSize) * w) / n)}px`; }; hd(...(boss ? (R.win ? [R.mission === 'stop' ? '' : R.mission === 'ace' ? `${name(R.ace)}が、` : R.vd.of > 1 ? `${R.vd.of}人全員で、` : '', `${COURSES[R.star - 1].boss}を${R.mission === 'stop' ? '止めた' : '抜いた'}！`].filter(Boolean) : [`${COURSES[R.star - 1].boss}${R.mission === 'stop' ? 'を' : 'に'}`, R.mission === 'stop' ? '止められなかった…' : '逃げ切られた…']) : [last && s.plan.length > 1 ? `優勝　${name(sorted[0][0])}` : `1位　${name(R.l[0][0])}`]));
    if (boss) this.box.append(el('div', 'mm ph', this.why(R, name)));
    if (s.prac) this.box.append(el('div', 'nw', '<b>練習　おわり</b>　<span style="color:#cfd6ea">記録とごほうびはなし</span>')); else if (R.news.includes(s.me)) this.box.append(el('div', 'nw', `${'★'.repeat(R.star + 1)}「${COURSES[R.star].name}」が開いた！`)); else if (!boss && !R.win) this.box.append(el('div', 'nw', `<span style="color:#cfd6ea">家族のだれかが1位になると、次のコースが開く</span>`));
    const tb = el('div', `tb${boss ? ' bo' : ''}`); sorted.forEach(([i, done, pts, add, hit, aid], k) => { const o = s.ps.get(i); if (!o) return; tb.append(el('div', i === s.me ? 'me' : '', `<b>${boss && !done ? '' : k + 1}</b><span>${name(i)}${i === s.me && R.rec[i] ? '　<span class="bb">新記録！</span>' : ''}</span><span class="p">${tms(done)}</span><span class="p">${boss ? `当てた ${hit}` : s.plan.length < 2 ? '' : `+${add}`}</span><span class="t">${boss ? `助けた ${aid}` : s.plan.length < 2 ? '' : `${pts}点`}</span>`)); tb.lastChild.style.setProperty('--k', colorOf(o)); }); this.box.append(tb);
    const d = this.seg(); this.bar = el('span', 'mm'); d.append(this.bar, el('span', 'sp0')); if (s.host !== s.me) { d.append(el('span', 'mm', `${name(s.host)}を待っています`)); return; } const ev = (e) => () => { this.g.ev([e]); this.g.send(true); this.g.snd('confirm'); }; if (R.more) this.btn(d, '次のレースへ', ev('N'), 'go'); else { this.btn(d, 'もう一度', ev('M')); this.btn(d, !s.prac && (s.won || R.win) ? '広間へ（宝箱）' : '広間へ', ev('E'), 'go'); }
  }
  // ボスを抜く: どう なったか（負けた わけ）。だれが おそかったかは 書かない
  why(R, name) {
    const V = R.vd; if (!V) return ''; if (R.mission === 'stop') return V.why === 'out' ? `止める前に、全員がゴールした　当てた技 ${R.hits} / ${R.need}` : R.win ? `当てた技 ${R.hits}回` : `当てた技 ${R.hits} / ${R.need}　あと${R.need - R.hits}回だった`;
    if (R.win) return `当てた技 ${R.hits}回`; return R.mission === 'ace' && R.l.length > 1 ? `エースの${name(R.ace)}は、ゴールまであと${V.gap}mだった` : V.of > 1 ? `先にゴールした人 ${V.n} / ${V.of}　あと${V.gap}mだった` : `ゴールまであと${V.gap}mだった`;
  }
  // ───── キーボード・ゲームパッド ─────
  //   ring … 今 どこに いるかの わく（コントローラーか キーボードを 使った 時だけ。さわると 消える）。f … わくの 所（c 札・b 下の ボタン）
  //   はしでは 止まる（ボタンの ならぶ ほかの 画面 ui/padnav.js と 同じ）。札へ うごくと それを えらぶ。開いて いない 札は、わくだけ のる（決めると「ブッ」）
  navs() { const p = this.g.st?.ph; return !this.askBox.hidden || p === 'menu' || p === 'ride' || p === 'result'; }
  mark() {
    const f = this.f, wait = this.g.st?.ph === 'ride' && this.g.st.my?.ok, on = this.ring && this.askBox.hidden && !wait;
    this.cards.forEach((b, i) => { b.classList.toggle('sel', i === this.sel); b.classList.toggle('pad-focus', on && f?.g === 'c' && f.i === i); });
    this.btns.forEach((b, i) => b.classList.toggle('pad-focus', on && f?.g === 'b' && f.i === i)); this.askB.forEach((b, i) => b.classList.toggle('pad-focus', this.ring && i === this.askI));
  }
  cols() { const p = innerHeight > innerWidth, s = this.g.st; return s.ph === 'ride' ? (p ? 3 : 4) : p ? 1 : this.cards.length; }
  move(a) {
    const s = this.g.st, f = this.f, n = this.cards.length, m = this.btns.length, d = a === 'left' || a === 'up' ? -1 : 1, side = a === 'left' || a === 'right'; if (!f || (s.ph === 'ride' && s.my.ok)) return;
    if (s.ph === 'menu' && this.step === 'mission' && f.g === 'c' && side && this.cols() === 1) { this.down(); return; }
    let g = f.g, i = f.i;
    if (g === 'b') { if (side) i = Math.max(0, Math.min(m - 1, i + d)); else if (a === 'up' && n) { g = 'c'; i = this.sel; } }
    else if (side) i = Math.max(0, Math.min(n - 1, i + d));
    else { const c = this.cols(), t = i + d * c; if (t >= 0 && t < n) i = t; else if (d > 0 && Math.floor(i / c) < Math.floor((n - 1) / c)) i = n - 1; else if (d > 0 && m) { g = 'b'; const go = this.btns.findIndex((b) => b.classList.contains('go')); i = go >= 0 ? go : Math.max(0, this.btns.findIndex((b) => b.classList.contains('sel'))); } }
    if (g === f.g && i === f.i) return;
    this.f = { g, i };
    if (g === 'c' && i !== this.sel && !this.cards[i].classList.contains('off')) { if (s.ph === 'ride') this.take(s.rides[i].id); else this.opt(this.step === 'course' ? { star: i + 1 } : this.step === 'mission' ? { mission: this.mis[i] } : { mode: i ? 'boss' : 'family' }); } else { this.g.snd('cursor'); this.mark(); }
    if (g === 'c') this.cards[i]?.scrollIntoView?.({ block: 'nearest' });
  }
  key(a) {
    const s = this.g.st, I = this.g.game.input, dir = ['left', 'right', 'up', 'down'].includes(a), ask = !this.askBox.hidden; if (!this.ring) { this.ring = true; this.mark(); }
    if (dir && this.still && I.via === 'pad') return ask || this.navs(); // 前の 画面から たおした ままの スティックでは 動かない
    if (ask) { if (a === 'a') this.askB[this.askI].click(); else if (a === 'b' || a === 'menu' || a === 'start') this.askBox.hidden = true; else if (dir) { this.askI = a === 'left' || a === 'up' ? 0 : 1; this.g.snd('cursor'); } this.mark(); return true; }
    if (!s || s.ph === 'race' || s.ph === 'load') return false;
    if (dir) this.move(a);
    else if (a === 'a') { if (s.ph === 'result' && performance.now() - this.at0 < 650) return true; if (this.f?.g === 'b') this.btns[this.f.i]?.click(); else if (s.ph === 'ride') this.ok(); else if (s.ph === 'menu' && this.step === 'mission') this.down(); else this.cards[this.f?.i]?.click(); } // 走って いた 時の 連打では きめない
    else if (a === 'b') { if (s.ph === 'menu' && this.step !== 'mode') this.prev(); else if (s.ph === 'ride' && this.back) this.back.click(); else this.ask(); }
    else if (a === 'menu' || a === 'start') this.ask();
    return true;
  }
  update(g, now) {
    const s = g.st, P = g.game.input.pad; if (this.still && !P?.dir?.x && !P?.dir?.y) this.still = false; if (!!P?.on !== !!this.padOn) { this.padOn = !!P?.on; this.ring = this.padOn; if (this.navs() && s.ph !== 'race') this.show(g); this.mark(); } if (s.ph === 'race' && !this.box.hidden && !this.early(s)) this.box.hidden = true;
    if (this.bar && now - (this.at || 0) > 250) { this.at = now; const n = s.untilAt ? Math.max(0, Math.ceil((s.untilAt - now) / 1000)) : 0; this.bar.textContent = n && n < 30 ? `あと${n}秒で${s.ph === 'ride' ? '出発' : '次のレース'}` : ''; }
    if (s.ph === 'ride') for (const o of s.ps.values()) if (o.ok && !o.cpu) g.view.art.frames(o); // 決まった 人の 絵から 先に
    if (s.ph !== 'ride' || !this.stills?.length) return; let n = 0; // 乗り物の 絵: 見えて いる 分だけ、少しずつ
    const view = this.grid.getBoundingClientRect(); for (const q of this.stills) { if (q[3] || n > 2) continue; if (q[2]) { const r = q[2].getBoundingClientRect(); if (r.bottom < view.top - 60 || r.top > view.bottom + 60) continue; } n++; const c = g.view.art.still(q[1], s.my.stage); if (c) { q[3] = 1; q[0].width = c.width; q[0].height = c.height; q[0].getContext('2d').drawImage(c, 0, 0); } }
  }
}
