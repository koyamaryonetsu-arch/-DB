// 家族ダンジョンの「職業と装備」の 窓: 出発の 前に、1人ずつ 自分の 画面で 選ぶ（サーバーは world/fd-kit.js、選べる 物と 確かめは shared/fd-kit.js）
//   ・扉の 前（t: 'fdKit' の open）… 下の ボタンは「やめる・元にもどす・準備よし」。みんなの「選択中／よし」と 残り時間も 出る
//   ・レースの 乗り物の 画面から（openRace）… 同じ 窓。選ぶたびに サーバーへ とどく ので、時間が 来たら 今 出て いる 組合せで 走る
//   ・職業の 札 → 職業の 一覧（pickJob）・装備の 札 → 絵で 選ぶ 画面（ui/gear-screen.js の pickTile）
//   新しい 扉を 足す 時は、下の LINES（技の 1行の 説明）と NOTES（装備が 何に 効くか）に 1つずつ 足す。ない 扉では 出ない だけ
import { el, ListMenu, esc } from './ui/dom.js';
import { padNav } from './ui/padnav.js';
import { LOW } from './ui/land-css.js';
import { gearCss } from './ui/gear-css.js';
import { gearStage } from './ui/gear-stage.js';
import { askBox, gearTile, gearRows, pickTile, warmGear } from './ui/gear-screen.js';
import { kitItems, kitJobs, kitClean, kitLook, isPlain, NO_PICK, KIT_NONE } from '../shared/fd-kit.js';
import { ITEMS, SLOT_NAMES, WEAPON_CAT_NAMES } from '../shared/data/items.js';
import { JOBS } from '../shared/data/jobs.js';
import { ABILITIES } from '../shared/data/abilities.js';
import { FORMS, HUES, jobSign, signOf } from '../shared/data/job-signs.js';
import { TENNIS_FORMS } from '../shared/data/tennis.js';
import { RACE_FORMS } from '../shared/data/race-skills.js';
import { tierLines, tierOf } from '../shared/data/job-tier.js';
import { armOf } from '../shared/data/famact.js';
import { fdOf, starMark } from '../shared/data/family-dungeon.js';
import { computeStats } from '../shared/stats.js';
import { gearScore } from '../shared/equip-plan.js';
import { gotRank } from '../shared/got-order.js';
import { shownEquip } from '../shared/look-equip.js';
import { jobLabel } from '../shared/job-label.js';

const SLOT_ROW = ['weapon', 'shield', 'head', 'armor', 'acc'];
// 横から見る 冒険での 技（数は shared/data/famact-skills.js）
const SIDE = { rush: '前へ突進して、ふれた敵をはじく', sweep: 'まわりの敵を、まとめてなぎ払う', shot: '前へまっすぐ、大きな一発を飛ばす', beam: '前へ光線を出し続ける', storm: '広い範囲に、3回続けて当たる', drop: '前の方へ、空から次々に落とす', combo: 'すぐ前へ、6回続けて攻撃する', heal: '全員のハートを満タンに。泡の仲間も助ける', guard: '6秒間、全員が攻撃を受けない', stop: '近くの敵を、4秒間止める', cheer: '8秒間、全員の攻撃が1.5倍' };
const first = (t) => String(t || '').split('。')[0];
const LINES = {
  chase: (q) => first(ABILITIES[signOf(q.job)]?.desc),
  side: (q) => SIDE[q.form === 'shot' && q.skin === 'beam' ? 'beam' : q.form],
  race: (q) => RACE_FORMS[q.form]?.line,
  tennis: (q) => TENNIS_FORMS[q.form]?.line,
};
// 上の 段の 職業の 技に つく 追加の 効き目の 色（文は data/job-tier.js の tierLines）
export const TIER_COLORS = ['', '#cfe0ff', '#ffe27a', '#ffc46a', '#ffc46a'];
LINES.escape = LINES.case = LINES.chase; // 謎解きの扉: 選んだ 職業と 装備は、終わりの ボス戦で 使う
export const lineOf = (game, job) => (LINES[game] || ((q) => FORMS[q.form]))({ ...jobSign(job), job }) || '';
const ARMS = { sword: '前を広く切る', spear: '遠くまで届く', claw: '速く攻撃できる', shot: '遠くへ飛ばす' };
const STATS = [['atk', '攻撃'], ['dfn', '守備'], ['agi', '素早さ'], ['mag', '魔力'], ['heal', '回復'], ['maxHp', 'HP']];
const NOTES = {
  chase: (c, base) => { const a = computeStats(c), b = computeStats(base); return `<span class="fk-lab">終わりの戦いでの強さ</span>${STATS.map(([k, n]) => `<span class="st">${n} <b>${a[k]}</b>${a[k] === b[k] ? '' : `<i class="${a[k] > b[k] ? 'up' : 'dn'}">${a[k] > b[k] ? '↑' : '↓'}${Math.abs(a[k] - b[k])}</i>`}</span>`).join('')}`; },
  side: (c) => { const cat = ITEMS[c.equip?.weapon]?.cat; return `<span class="fk-lab">攻撃の動き</span>${esc(cat ? WEAPON_CAT_NAMES[cat] || '武器' : '素手')}…${ARMS[armOf(cat)]}（ほかは見た目だけ）`; },
  race: () => '<span class="fk-lab">装備</span>レースでは見た目だけが変わる',
  tennis: () => '<span class="fk-lab">装備</span>テニスでは見た目だけが変わる',
};
NOTES.escape = NOTES.case = NOTES.chase;

const CSS = `
.fk-back { z-index: 2; }
.fk { position: absolute; z-index: 3; inset: calc(6px + var(--safe-t)) calc(6px + var(--safe-r)) calc(6px + var(--safe-b)) calc(6px + var(--safe-l)); margin: auto; max-width: 900px; max-height: 760px; box-sizing: border-box; padding: 10px; background: #06081a; overflow: hidden; display: grid; gap: 9px;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1fr); grid-template-rows: auto minmax(150px, 1fr) auto auto auto auto; grid-template-areas: 'top top' 'stage job' 'gear gear' 'note note' 'who who' 'foot foot'; }
.fk-top { grid-area: top; display: flex; align-items: center; gap: 0.6em; line-height: 1.3; }
.fk-top .t { flex: 1; min-width: 0; font-weight: bold; font-size: 1.12em; color: var(--accent); }
.fk-top small { display: block; font-size: 0.8em; font-weight: normal; color: #d6d8f4; }
.fk-top .left { flex: none; font-variant-numeric: tabular-nums; padding: 0.15em 0.7em; border: 1px solid rgba(255, 255, 255, 0.4); border-radius: 1em; }
.fk-top .left.hurry { color: #1a1000; background: var(--accent); font-weight: bold; }
.fk .gs-stage { grid-area: stage; --gy: 80%; --u: 1; }
.fk-job { grid-area: job; font: inherit; color: #fff; text-align: left; min-width: 0; min-height: 0; overflow: hidden; display: flex; flex-direction: column; gap: 0.3em; padding: 0.6em 0.75em; border: 2px solid var(--h, #fff); border-radius: 10px; background: linear-gradient(150deg, color-mix(in srgb, var(--h, #fff) 26%, #0b0e2a), #0b0e2a 72%); touch-action: manipulation; }
.fk-lab { flex: none; color: #b9b8d8; font-size: 0.84em; margin-right: 0.6em; }
.fk-job .j { font-size: 1.3em; font-weight: bold; line-height: 1.25; }
.fk-job .s { font-weight: bold; color: var(--h, #fff); line-height: 1.3; }
.fk-job .d { font-size: 0.95em; line-height: 1.45; color: #eceeff; min-height: 0; overflow: hidden; }
/* 上の段の効き目 */
.fk-job .tr { font-size: 0.88em; font-weight: bold; line-height: 1.4; } .fk-job .tr span { display: inline-block; margin-right: 0.8em; }
.fk-job .ch { margin-top: auto; align-self: flex-end; padding: 0.15em 0.8em; border: 1px solid rgba(255, 255, 255, 0.6); border-radius: 6px; background: rgba(6, 8, 26, 0.6); font-size: 0.9em; }
.fk-gear { grid-area: gear; display: grid; grid-template-columns: repeat(5, minmax(0, 1fr)); gap: 5px; }
.fk-gear button { font: inherit; color: #fff; padding: 0; border: 0; background: none; height: 112px; min-width: 0; border-radius: 8px; touch-action: manipulation; --tw: min(100%, 72px); }
.fk-gear .gt-star, .fk-gear .gt-slot { font-size: 11.5px !important; } .fk-gear .gt-nm { font-size: 11.5px !important; }
.fk-gear button.new .gt { box-shadow: 0 0 0 2px var(--accent); }
.fk-note { grid-area: note; font-size: 0.92em; line-height: 1.5; color: #eceeff; min-height: 1.5em; }
.fk-note .st { display: inline-block; margin-right: 0.8em; white-space: nowrap; } .fk-note b { font-size: 1.08em; color: #fff; }
.fk-note i { font-style: normal; font-size: 0.88em; margin-left: 0.15em; } .fk-note .up { color: #7df09a; } .fk-note .dn { color: #ff9a9a; }
.fk-who { grid-area: who; display: flex; flex-wrap: wrap; gap: 5px; font-size: 0.9em; }
.fk-who span { padding: 0.15em 0.7em; border-radius: 6px; background: #171c50; border-left: 4px solid #8d93b8; } .fk-who span.ok { border-left-color: var(--accent); color: var(--accent); }
.fk-foot { grid-area: foot; display: flex; gap: 7px; }
.fk-foot .btn { min-height: 46px; padding: 0.1em 0.8em; } .fk-foot .btn:disabled { opacity: 0.4; }
.fk-foot .ok { flex: 1; font-size: 1.12em; font-weight: bold; color: #1a1000; background: linear-gradient(#ffe08a, #e8a92a); border-color: #fff; }
.fk.wait .fk-job, .fk.wait .fk-gear { opacity: 0.55; }
.fk .pad-focus { outline: 3px solid #fff !important; outline-offset: 0 !important; box-shadow: 0 0 0 5px #ff9d2e !important; }
@media (orientation: portrait) { .fk { max-height: 660px; } .fkj { max-height: 760px; } }
@media (orientation: portrait) and (max-height: 720px) { .fk { gap: 6px; padding: 8px; grid-template-rows: auto minmax(120px, 1fr) auto auto auto auto; } .fk-gear button { height: 98px; } .fk-foot .btn { min-height: 42px; } .fk-job { padding: 0.45em 0.6em; gap: 0.15em; } .fk .gs-stage { --u: 0.8; } }
@media (orientation: landscape) { .fk { grid-template-columns: minmax(0, 0.62fr) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto auto auto; grid-template-areas: 'top top' 'stage job' 'stage gear' 'stage note' 'stage who' 'foot foot'; } }
@media ${LOW} { .fk { gap: 5px; padding: 7px 9px; } .fk-top small { display: inline; margin-left: 0.8em; } .fk-gear button { height: 88px; --tw: min(100%, 64px); } .fk-foot .btn { min-height: 38px; } .fk-job { display: grid; grid-template-columns: auto 1fr auto; align-content: center; align-items: center; gap: 0 0.8em; padding: 0.3em 0.7em; } .fk-job .fk-lab { display: none; } .fk-job .d { grid-column: 1 / -1; font-size: 0.9em; line-height: 1.35; } .fk-job .tr { grid-column: 1 / -1; font-size: 0.84em; line-height: 1.3; } .fk-job .ch { margin: 0; grid-row: 1; grid-column: 3; } .fk-note { font-size: 0.86em; line-height: 1.4; } .fk-who { font-size: 0.84em; } }
@media (orientation: landscape) and (min-width: 900px) and (min-height: 600px) { .fk { max-height: 660px; gap: 12px; padding: 16px; } .fk .gs-stage { --u: 1.4; } .fk-gear button { height: 132px; --tw: min(100%, 88px); } .fk-gear .gt-star, .fk-gear .gt-slot, .fk-gear .gt-nm { font-size: 13px !important; } }

.fkj { z-index: 5; grid-template-rows: auto minmax(120px, max-content) minmax(0, 1fr) auto; grid-template-areas: 'top top' 'stage job' 'list list' 'foot foot'; }
.fkj .fk-job .d, .fkj .fk-job .tr { flex: none; } /* 長い技の名の職業でも、説明が切れない */
.fkj .menu { grid-area: list; min-height: 0; overflow-y: auto; overscroll-behavior: contain; margin: 0; display: grid; grid-template-columns: minmax(0, 1fr); grid-auto-rows: max-content; gap: 5px; align-content: start; padding: 3px; }
.fkj .menu .item { min-height: 3.1em; margin: 0; padding: 0.25em 0.7em; border: 2px solid rgba(255, 255, 255, 0.22); border-left: 5px solid var(--h, #fff); border-radius: 8px; background: #0f1336; }
.fkj .menu .item::before { display: none; }
.fkj .menu .item.sel { border-color: var(--accent); background: #2a2f6a; }
.fkj .menu .item .l { display: block; width: 100%; min-width: 0; padding: 0; white-space: normal; line-height: 1.35; }
.fkj .menu .item .n { font-weight: bold; margin-right: 0.7em; } .fkj .menu .item .k { color: var(--h, #fff); font-size: 0.92em; }
.fkj .menu .item .e { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; font-size: 0.86em; color: #cfd2f0; } .fkj .fk-tag { display: inline-block; white-space: nowrap; font-size: 0.74em; margin-left: 0.6em; padding: 0 0.5em; border-radius: 3px; background: #fff; color: #0b0e2a; font-weight: bold; }
.fkj .menu .hdr { color: var(--muted); padding: 0.4em; }
@media (orientation: landscape) { .fkj { grid-template-rows: auto minmax(0, 0.9fr) minmax(0, 1fr) auto; grid-template-areas: 'top top' 'stage list' 'job list' 'foot foot'; } }
@media ${LOW} { .fkj { grid-template-rows: auto minmax(0, 1.5fr) auto auto; } .fkj .fk-job { display: block; } .fkj .fk-job .j { font-size: 1.05em; margin-right: 0.7em; } .fkj .fk-job .d, .fkj .fk-job .tr { display: block; } }`;
function css() { gearCss(); if (!document.getElementById('fk-css')) document.head.append(el('style', { id: 'fk-css', text: CSS })); }
const hue = (job) => HUES[jobSign(job).hue]?.[1] || '#fff';
const uiRoot = () => document.getElementById('ui');

export class FdKitWindow {
  constructor(game) { this.game = game; this.w = null; }
  get open() { return !!this.w; }
  sfx(x) { this.game.audio?.sfx(x); }

  // ───── サーバーから（扉の 前）─────
  onMsg(m) {
    if (m.k === 'close') { if (this.w && !this.w.race) this.close(); return; }
    if (!this.game.me) return;
    if (m.k === 'open') { this.game.menu?.close(); this.make({ game: m.game, sub: `${fdOf(m.game)?.name || ''}　${starMark(m.star)}${m.prac ? '（練習）' : ''}${m.join ? '　とちゅうから入る' : ''}`, base: this.game.me, pick: m.pick, send: (k, pick) => this.game.net.send({ t: 'fdKit', k, ...(pick ? { pick } : {}) }) }); }
    if (this.w && !this.w.race) { this.w.st = m; this.w.end = m.left ? performance.now() + m.left : 0; this.paintWho(); }
  }
  // 画面を 作り直した 時（つなぎ直し・立て直し）: 窓は 消えて いるので、まだ 準備の 間なら 送り直して もらう
  reset() { if (!this.w) return; const race = this.w.race; this.close(); if (!race) this.game.net.send({ t: 'fdKit', k: 'in' }); }

  // ───── レースの 乗り物の 画面から ─────
  //   o … { base: 本物の 職業と 装備の キャラ, pick, send(pick), leftMs() … 残り ミリ秒 }
  openRace(o) { this.make({ game: 'race', sub: '決めると、乗り物の画面へ戻る', ...o, race: true, send: (k, pick) => { if (k === 'set') o.send(pick); } }); }

  make(o) {
    this.close(); css(); warmGear([o.base]);
    const hooks = new Set(), w = this.w = { ...o, pick: kitClean(o.base, o.pick), hooks, st: null, host: { game: this.game, hook: (f) => { hooks.add(f); return () => hooks.delete(f); } } };
    const btn = (cls, text, fn) => el('button', { class: `btn ${cls}`, text, onclick: (e) => { e.stopPropagation(); fn(); } });
    w.back = el('div', { class: 'modal-back fk-back' }); w.left = el('span', { class: 'left', hidden: true });
    w.stage = el('div', { class: 'gs-stage' }); w.job = el('button', { class: 'fk-job', onclick: (e) => { e.stopPropagation(); this.jobs(); } }); w.gear = el('div', { class: 'fk-gear' }); w.note = el('div', { class: 'fk-note' }); w.who = el('div', { class: 'fk-who' });
    w.plain = btn('plain', '元に戻す', () => { this.sfx('confirm'); this.set({ ...NO_PICK, e: {} }); }); w.ok = btn('ok', '', () => this.ready());
    w.quit = o.race ? null : btn('quit', 'やめる', () => this.quit());
    w.root = el('div', { class: 'win fk', role: 'dialog', 'aria-label': '職業と装備' }, el('div', { class: 'fk-top' }, el('div', { class: 't' }, '職業と装備を選ぶ', el('small', { text: o.sub })), w.left), w.stage, w.job, w.gear, w.note, w.who, el('div', { class: 'fk-foot' }, w.quit, w.plain, w.ok));
    uiRoot().append(w.back, w.root);
    w.nav = this.game.input.push(padNav(w.root, { start: () => w.ok, sound: (x) => this.sfx(x), onB: () => (o.race ? this.ready() : this.mine()?.[2] ? this.ready() : this.quit()) }));
    // 装備の 札の はしから、左右で 下の「やめる」へ とばない ように
    const nav = w.nav.onNav; w.nav.onNav = (a, rep) => { const l = [...w.gear.children], i = l.indexOf(w.nav.current); if (i >= 0 && ((a === 'left' && !i) || (a === 'right' && i === l.length - 1))) return; nav(a, rep); };
    if (this.game.input.pad?.on) w.nav.focusEl(w.ok);
    w.timer = setInterval(() => this.tick(), 250);
    this.paint(); this.tick();
  }
  close() {
    const w = this.w; if (!w) return;
    this.w = null; clearInterval(w.timer);
    for (const f of [...w.hooks]) f();
    this.game.input.pop(w.nav); w.root.remove(); w.back.remove();
  }
  tick() {
    const w = this.w; if (!w) return;
    if (!w.root.isConnected) { this.close(); return; }
    const ms = w.race ? w.leftMs?.() || 0 : w.end ? w.end - performance.now() : 0, s = Math.max(0, Math.ceil(ms / 1000));
    w.left.hidden = !(ms > 0 || w.end); w.left.textContent = `残り${s}秒`; w.left.classList.toggle('hurry', s <= 15);
  }
  mine() { return this.w?.st?.who?.[this.w.st.me]; }
  look(p = this.w.pick) { return kitLook(this.w.base, p); }

  // ───── 1枚を かく ─────
  paint() {
    const w = this.w, c = this.look(), ek = `${c.job}|${JSON.stringify(shownEquip(c))}`;
    if (w.ek !== ek) { w.ek = ek; w.stage.replaceChildren(this.figure(c)); }
    this.jobCard(w.job, c.job, true); w.job.classList.toggle('new', !!w.pick.j);
    const at = [...w.gear.children].indexOf(w.nav.current); // 札は 作り直す ので、カーソルを 同じ 札へ もどす
    w.gear.replaceChildren(...SLOT_ROW.map((s) => el('button', { class: w.pick.e[s] ? 'new' : '', 'aria-label': `${SLOT_NAMES[s]}　${ITEMS[c.equip?.[s]]?.name || 'なし'}`, onclick: (e) => { e.stopPropagation(); this.slot(s); } }, gearTile(c.equip?.[s] || null, { slot: SLOT_NAMES[s] }))));
    w.note.innerHTML = NOTES[w.game]?.(c, this.look(NO_PICK)) || '';
    this.paintWho(); if (at >= 0) w.nav.focusEl(w.gear.children[at]); else if (w.nav.current) w.nav.refresh();
  }
  figure(c) { return gearStage(this.game, c, shownEquip(c)).el; }
  jobCard(box, job, change = false) {
    const S = jobSign(job), more = tierLines(this.w.game, job, S.form);
    box.style.setProperty('--h', hue(job));
    box.replaceChildren(el('span', { class: 'fk-lab', text: '職業' }), el('span', { class: 'j', text: jobLabel(job, this.w.base) }), el('span', { class: 's', text: `技　${S.name}` }), el('span', { class: 'd', text: lineOf(this.w.game, job) }), more.length ? el('span', { class: 'tr', style: { color: TIER_COLORS[tierOf(job)] } }, ...more.map((t) => el('span', { text: `＋${t}` }))) : '', change ? el('span', { class: 'ch', text: '職業を変える' }) : '');
  }
  paintWho() {
    const w = this.w, me = this.mine(), ok = !!me?.[2], l = w.st?.who || [];
    w.root.classList.toggle('wait', ok);
    w.who.hidden = l.length < 2;
    w.who.replaceChildren(...l.map(([, name, y]) => el('span', { class: y ? 'ok' : '', text: `${name}　${y ? '準備よし' : '選択中'}` })));
    w.plain.disabled = ok || isPlain(w.pick);
    w.ok.textContent = w.race ? 'これで決める' : ok ? '選び直す' : '準備よし';
  }

  // ───── 選ぶ ─────
  set(p) { const w = this.w; if (!w) return; w.pick = kitClean(w.base, p); w.send('set', w.pick); this.paint(); }
  locked() { if (!this.mine()?.[2]) return false; this.sfx('buzz'); return true; }
  ready() {
    const w = this.w; if (!w) return;
    if (w.race) { this.sfx('confirm'); this.close(); return; }
    const me = this.mine(), ok = !!me?.[2]; this.sfx(ok ? 'cancel' : 'confirm');
    w.send(ok ? 'un' : 'ok', w.pick); if (me) me[2] = ok ? 0 : 1; this.paintWho();
  }
  // やめる: ほかの 家族が いる 時は 聞く（はじめた 人が やめると、みんなの 出発も 取りやめに なる）
  async quit() {
    const w = this.w; if (!w) return; this.sfx('cancel');
    if (w.st?.who?.length > 1 && await askBox(w.host, w.st.me === w.st.host ? '出発をやめる？\n（家族も、いっしょに取りやめになる）' : 'この冒険に行くのをやめる？', [{ label: '続けて選ぶ', value: null }, { label: 'やめる', value: 'yes' }]) !== 'yes') return;
    if (this.w === w) { w.send('q'); this.close(); }
  }
  async slot(slot) {
    const w = this.w; if (!w || this.locked()) return; this.sfx('confirm');
    const c = this.look(), base = w.base, cur = c.equip?.[slot] || null, own = base.equip?.[slot] || null, got = gotRank(base);
    const choices = kitItems(base, slot).map((x) => ({ ...x, from: null, score: gearScore(c, slot, x.id) }));
    const rows = gearRows(c, slot, cur, choices, { tag: (x) => (x.id === own ? '元の装備' : null) });
    const now = cur && { value: 'now', id: cur, tags: [['選択中', 'now']], same: true };
    const r = await pickTile(w.host, {
      title: `${SLOT_NAMES[slot]}を選ぶ`, sub: 'この冒険の間だけ。元の装備は変わらない', c, slot, cur,
      lead: now ? [{ value: 'off', id: null, word: '外す' }, now] : [], rows,
      eqOf: (q) => shownEquip(!q || q.same ? c : this.look(kitClean(base, { ...w.pick, e: { ...w.pick.e, [slot]: q.id || KIT_NONE } }))),
      sorts: ['got', 'power', 'rare', 'type'], rank: got, start: cur ? 'now' : undefined, now: { id: cur }, empty: 'この場所の装備を、持っていない。',
    });
    if (!r || this.w !== w) return;
    const e = { ...w.pick.e }; if (r.value === 'off') e[slot] = KIT_NONE; else e[slot] = r.id;
    this.set({ ...w.pick, e });
  }
  async jobs() {
    const w = this.w; if (!w || this.locked()) return; this.sfx('confirm');
    const j = await this.pickJob(); if (j && this.w === w) this.set({ ...w.pick, j });
  }
  // 職業の 一覧: 動かすと、左の 姿と 技の 説明が かわる。元の 職業が 先、あとは 上の 段の 職業から
  pickJob() {
    const w = this.w, g = this.game, base = w.base, now = this.look().job, l = kitJobs(base), list = [l[0], ...l.slice(1).sort((a, b) => (JOBS[b].tier || 0) - (JOBS[a].tier || 0))];
    return new Promise((resolve) => {
      let over = false, t = 0;
      const back = el('div', { class: 'modal-back', style: { zIndex: 4 } }), stage = el('div', { class: 'gs-stage' }), card = el('div', { class: 'fk-job' });
      const done = (v) => { if (over) return; over = true; clearTimeout(t); unhook(); m.blur(); back.remove(); root.remove(); resolve(v); };
      const wear = (job) => stage.replaceChildren(this.figure({ ...this.look(), job })), show = (it) => { if (!it?.value) return; this.jobCard(card, it.value); clearTimeout(t); t = setTimeout(() => wear(it.value), 90); };
      const items = list.map((j, i) => ({ value: j, node: () => el('span', { class: 'l2' }, el('span', { class: 'n', text: jobLabel(j, base) }), el('span', { class: 'k', text: jobSign(j).name }), i ? null : el('span', { class: 'fk-tag', text: '今の職業' }), el('span', { class: 'e', text: lineOf(w.game, j) })) }));
      if (list.length < 2) items.push({ header: true, label: '職業をマスター（レベル10）すると、ここで選べるようになる' });
      const m = new ListMenu(g.input, { items, start: list.indexOf(now), list: true, sound: (x) => this.sfx(x), back: null, onMove: show, onSelect: (it) => done(it.value), onCancel: () => done(null) });
      m.handler.pad = false; [...m.root.children].forEach((li, i) => list[i] && li.style.setProperty('--h', hue(list[i])));
      const b = (cls, text, fn) => el('button', { class: `btn ${cls}`, text, onclick: (e) => { e.stopPropagation(); fn(); } });
      const root = el('div', { class: 'win fk fkj' }, el('div', { class: 'fk-top' }, el('div', { class: 't' }, '職業を選ぶ', el('small', { text: 'マスターした職業から。転職はしない' }))), stage, card, m.root, el('div', { class: 'fk-foot' }, b('', 'もどる', () => { this.sfx('cancel'); done(null); }), b('ok', 'この職業にする', () => { this.sfx('confirm'); done(m.current?.value); })));
      uiRoot().append(back, root); const unhook = w.host.hook(() => done(null));
      this.jobCard(card, now); wear(now); m.focus(); requestAnimationFrame(() => m.scrollToSel());
    });
  }
}
