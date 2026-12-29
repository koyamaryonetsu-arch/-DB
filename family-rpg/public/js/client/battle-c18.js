// 第6部 第1章「帰らずの嵐」の ボスの がめん（client/battle-c9b.js から よぶ。サーバーがわは shared/battle-c18.js・battle-c18a.js・battle-c18b.js）※ ネタバレ注意
// ・技の 絵は render/skfx-m16.js・skfx-m17.js・skfx-m18.js（第3幕の 2体は battle-c18c.js）。ここは「今 どこに いるか・次に 何が 来るか」の 絵と 命令だけ
// ・船呑み: 床の 三つの 輪（遠い・近い・口の前）に、仲間の 姿が 立つ。息の 時は 口へ 流れる 風。次の 番に 飲まれる 人の 頭の 上に しるし
// ・綱切り: 床に 仲間の 姿。つるされた 荷が 頭の 上に（綱つき）、送った 荷は 綱切りの 上に 重なる
// ・声集め: 手前に 三本の びん。中みは 色・びんの 形と 中の 絵（炎・葉〈仮の 絵は しずく〉・盾）・字（攻め・いやし・守り）の 3つで 分かる。次に 入る 声も びんの 下に
// ・★ 色だけで 見分けさせない: 輪に 字・人の まどにも 字（「近い」「口の前」「飲まれる！」）
// ・目に 安全に: 流れる 線は ゆっくり（点めつ しない）
// ・ようすの 絵（c18a_funanomi~inhale・c18b_tsuna~blade・c18b_koe~call など）は battle-mon-state.js
import { BRACE } from '../shared/data/abilities-c18a.js';
import { PULL } from '../shared/data/abilities-c18b.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m16-props.js';
import './render/skfx-m17-props.js'; // 荷・びん（こまかい 絵が 無い 間）
import { TRAP_LABEL, NO_REACH_TRAPS } from './battle-earth.js';
import { warmArt } from './render/skfx-m10.js';
import { MONS, fineOf } from './render/mon-fine-cache.js';
import { personArt, personFine } from './battle-mon-state.js';
import { SEND18C, POSES18C, KIT18C, CSS18C, MARKS18C, LAMPS18C, lamps18, seams18, row } from './battle-c18c.js'; // 第3幕: 灯食い・ほころび
import { SEND18D, POSES18D, KIT18D, CSS18D, MARKS18D, LAMPS18D, SEEN18, C18_BLOW, nests18, mune18 } from './battle-c18d.js'; // 第4幕: 借り巣・息づまり・大息づまり
import { SEND19A, POSES19A, KIT19A, CSS19A, MARKS19A, LAMPS19A, C19_TSUMU, pick19, again19, sprouts19, sky19 } from './battle-c19a.js'; // 第2章 第1幕: ねこそぎ・ながあめ
import { SEND19B, POSES19B, KIT19B, CSS19B, MARKS19B, LAMPS19B, C19_AOGU, pick19b, again19b, sounds19, smoke19 } from './battle-c19b.js'; // 第2幕: 鳴りやまず・くすぶり
import { needleUpdate } from './needle18.js'; // ほころびの 針の 場面

export const C18_BRACE = 'c18brace', C18_PULL = 'c18pull';
const SEND = { [C18_BRACE]: BRACE, [C18_PULL]: PULL, ...SEND18C, ...SEND18D, ...SEND19A, ...SEND19B };
export const C18_CMDS = new Set(Object.keys(SEND)); 
// 次の 番に 飲まれる 時・自分の 上に 荷が 落ちる 時だけ、カーソルを はじめから ここに（ふだんは、近くに のこるかを 自分で えらぶ。battle.js の cmdAt）
export const c18Urgent = (scene, a) => { const g = a && bodyOf(scene); return !!g && (g.c18Kind === 'tsuna' ? !!g.blade18 && !!g.load18?.[a.id] : g.c18Kind === 'hokorobi' ? !!g.gasp18 && g.hold18 == null : g.c18Kind === 'karisu' ? !!g.creak18 && !!g.next18?.length : KIT[g.c18Kind].urgent ? KIT[g.c18Kind].urgent(g, a.id) : risk18(g, a.id)); };
export const C18_POSES = { ikari: ['drop', 'lift', 'down'], nomi: ['inhale', 'hold', 'spit', 'down'], tsuna: ['hang', 'blade', 'cut', 'dizzy', 'down'], koe: ['call', 'sing', 'crack', 'down'], ...POSES18C, ...POSES18D, ...POSES19A, ...POSES19B };
const MOUTH = 'c18nomi';
TRAP_LABEL[MOUTH] = '口の中';
NO_REACH_TRAPS.add(MOUTH);
export const PLACE18 = ['遠い', '近い', '口の前', '口の中'];
const portrait = () => typeof window !== 'undefined' && window.innerHeight > window.innerWidth;
const bodyOf = (scene) => (scene.enemies?.() || []).find((e) => e.c18Kind && e.alive) || null;
const posOf = (c, id) => c.pos18?.[id] ?? 0;
export const risk18 = (c, id) => !!c.air18 && (c.risk18 || []).includes(id);
const NOW = ['#3a2a08', '#ffe9a0'], WIND = ['#1c3044', '#e4f2f8'], IRON = ['#2c2a30', '#ece4d8'], BAD = ['#6c1c14', '#ffe8dc'];
const item = (text, value, tag, disabled = false) => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual', disabled });
const STEP = ['', '一歩', '二歩'];
const loadsOf = (c) => Object.keys(c.load18 || {});
// 声: 名前・びんの 絵（shared/battle-c18b.js の VOICES・VOICE_NAME と 同じ 順）
const VOICE = { atk: { name: '攻め', col: '#ffb0a0', prop: 'm17vialA' }, heal: { name: 'いやし', col: '#b8f0c4', prop: 'm17vialH' }, def: { name: '守り', col: '#b4d4ff', prop: 'm17vialD' } };
const voices = (l) => l.map((v) => VOICE[v].name).join('か');

const KIT = {
  // 錨鳴らし: いかりが 今 どこに あるか（立っている・下りている・上がっている）
  ikari: {
    mark: (c) => (c.open18 ? { text: '胸元が空いた：今だ！', col: NOW, art: 'bigstar' } : c.mode18 === 'down' ? { text: '守りがかたい：立て直そう', col: IRON, art: 'm16ikari' } : { text: `いかりを下ろすまで、あと${c.left18}回`, col: IRON }),
    state: (c) => c.mode18,
    items: (c) => ({ items: [], info: c.open18 ? 'いかりを引き上げている。胸元が、がら空きだ！大きな技を使うなら、今。体力が少ない人は、防御だ。' : c.mode18 === 'down' ? '守りが、とてもかたい。今は、回復と強める技だ。次に引き上げる時を、待とう。' : '' }),
    say: (ev, warn, good) => {
      if (ev.c18iLift) return good('胸元が空いた！今だ！');
      if (ev.c18iDrop) return warn('いかりが、下りた', 'smash');
      return false;
    },
    down: 'いかりが、手からはなれた',
  },
  // 船呑み: 三つの 輪と 仲間
  nomi: {
    mark: (c) => (c.rest18 ? { text: 'せきこんでいる：今だ！', col: NOW, art: 'bigstar' } : c.air18 ? { text: `次の番、${STEP[c.step18]}引かれる！`, col: BAD } : { text: `引き寄せまで、あと${c.left18 + 1}回`, col: WIND }),
    state: (c, me) => `${c.rest18 ? 'rest' : c.air18 ? 'air' : ''}${posOf(c, me)}${risk18(c, me) ? '!' : ''}${(c.eat18 || []).length ? 'e' : ''}`,
    items: (c, me) => {
      const p = posOf(c, me), can = p === 1 || p === 2, it = can ? [item('ふんばる', C18_BRACE, `「${PLACE18[p - 1]}」へもどる`)] : [];
      if (p === 3) return { items: [], info: '' };
      if (risk18(c, me)) return { items: can ? it : [], info: can ? `このままだと、飲まれる！「ふんばる」で、一歩もどろう。` : 'このままだと、飲まれる！防御だ！' };
      if (c.rest18) return { items: it, info: 'せきこんでいる。今のうちに、思い切り攻撃しよう！' };
      if ((c.eat18 || []).length) return { items: it, info: '仲間が、飲まれている！強い一撃で、吐き出させよう。' };
      return { items: it, info: p === 2 ? '口の前。攻撃が一番効く。受ける傷も、一番深い。' : p === 1 ? '「近い」。攻撃が、よく効く。受ける傷も、少し深い。' : '「遠い」。受ける傷は浅い。攻撃は、効きにくい。' };
    },
    say: (ev, warn, good) => {
      if (ev.c18nOut) return good(ev.c18nOut.self ? '口の中から、もどった！' : 'せきこんだ！今だ！');
      if (ev.c18nBreath) return ev.c18nBreath.eat.length ? warn(`${ev.c18nBreath.eat.length}人が、飲まれた！`, 'dark') : warn('口の方へ、引かれた！', 'wind');
      if (ev.c18nAir) return warn(ev.c18nAir.ids.length ? '口の前の人は、もどれ！' : '息を、吸い始めた！', 'wind');
      if (ev.c18nDeep) return warn('次の息は、二歩だ！');
      return false;
    },
    down: '雲の中へ、もぐって行く',
  },
  // 綱切り: 頭の 上の 荷。「引く」は いつも 見せて、引ける 荷が 無い 番は えらべない
  tsuna: {
    mark: (c) => (c.rest18 ? { text: c.heavy18 ? '大きくふらついた：今だ！' : 'ふらついている：今だ！', col: NOW, art: 'bigstar' } : c.blade18 ? { text: '次の番、荷が落ちる！', col: BAD } : { text: `荷が落ちるまで、あと${c.left18 + 1}回`, col: IRON }),
    state: (c, me) => `${c.rest18 ? 'rest' : c.blade18 ? 'blade' : ''}${loadsOf(c).length ? 'n' : ''}${c.load18?.[me] ? '!' : ''}`,
    items: (c, me) => {
      const n = loadsOf(c).length, mine = !!c.load18?.[me], it = [item('引く', C18_PULL, n ? '荷を、綱切りの上へ' : '荷が無い', !n)];
      if (c.rest18) return { items: it, info: 'ふらついている。今のうちに、思い切り攻撃しよう！' };
      if (c.blade18) return { items: it, info: mine ? '次の番、倒れるほど重い荷が、あなたの上に落ちる！「引く」か、防御で助かる！' : n ? '次の番、倒れるほど重い荷が、仲間の上へ落ちて来る！「引く」で、助けよう！' : 'みんなの上に、荷はもう無い。今は、攻撃だ！' };
      if (mine) return { items: it, info: '頭の上の荷は、当たると倒れるほど重い。「引く」で、綱切りの上へ送ろう。' };
      if (n) return { items: it, info: `仲間の頭の上に、荷が${n}つ。「引く」で、綱切りの上へ送れる。` };
      return { items: it, info: c.over18 ? `綱切りの上に、荷が${c.over18}つ。重なるほど、大きくふらつく。` : '荷がつるされるまで、ふつうに攻撃しよう。' };
    },
    say: (ev, warn, good) => {
      const f = ev.c18tFall;
      if (f) return f.n > 1 ? good('荷が、重なって落ちた！') : f.n ? good('綱切りが、ふらついた！') : f.ids.length ? warn('荷が、落ちた！', 'smash') : false;
      if (ev.c18tHang?.first) return warn('荷は、倒れるほど重い！');
      if (ev.c18tBlade) return warn(ev.c18tBlade.ids.length ? '荷が落ちる！引くか防御！' : '刃が、上がった');
      return false;
    },
    down: '刃が、止まった',
  },
  // 声集め: 三本の びん。命令は ふだんの まま（何を するかで、入る 声が かわる）
  koe: {
    mark: (c) => (c.rest18 ? { text: '聞きほれている：今だ！', col: NOW, art: 'bigstar' } : c.full18 ? { text: '次の番、びんが開く！', col: BAD } : c.call18 ? { text: '次の番、声がびんに入る', col: WIND } : { text: `栓を抜くまで、あと${c.left18}回`, col: IRON }),
    state: () => '',
    // だれかが 動くたびに かわる 一行（まどは 開き直さない）
    note: (c) => `${c.rest18 ? 'r' : c.full18 ? 'f' : c.call18 ? 'c' : ''}|${(c.jars18 || []).join()}|${c.last18?.name || ''}${c.last18?.v || ''}`,
    items: (c) => {
      const l = c.last18, w = c.want18 || [], n = (c.jars18 || []).filter((v) => v === 'atk').length;
      const now = l && VOICE[l.v] ? `今のままだと、${l.name}の「${VOICE[l.v].name}」が入る。` : '最後に動いた人の声が、びんに入る。';
      if (c.rest18) return { items: [], info: '三つの声に、聞きほれている。今のうちに、思い切り攻撃しよう！' };
      if (c.full18) return { items: [], info: n ? '次の番に、びんが開く。攻めの声が跳ね返る！弱っている人は、防御だ。' : '次の番に、びんが開く。攻めの声は、入っていない。' };
      if (c.call18) return { items: [], info: `${now}${!w.length || w.length > 2 ? '' : w.includes(l?.v) ? 'ちょうど、ほしい声だ。' : `ほしいのは、${voices(w)}の声だ。`}` };
      return { items: [], info: w.length && w.length < 3 ? `あと、${w.map((v) => VOICE[v].name).join('と')}の声がそろえば、響き合う。` : w.length ? '攻め・いやし・守り。ちがう声が三つそろうと、響き合う。' : '同じ声が、重なった。三本たまると、びんが開く。' };
    },
    say: (ev, warn, good) => {
      if (ev.c18kChord) return good('三つの声が、響き合った！');
      if (ev.c18kOpen) return ev.c18kOpen.atk ? warn('攻めの声が、返って来た！', 'dark') : warn('三本のびんが、開いた');
      if (ev.c18kCork?.n === 3) return warn('三本たまった。次に開く！');
      if (ev.c18kCall) return warn('栓が抜けた。最後の声は？');
      return false;
    },
    down: '声が、ほどけて行く',
  },
  ...KIT18C,
  ...KIT18D,
  ...KIT19A,
  ...KIT19B,
};
// 札を 横へ よける ボス: 綱切りは 左の 上（まん中の 下は 人・上は 重なった 荷）・声集めは 右の 上（下は 三本の びんと 字・左の 上は 頭）
//   灯食い・ほころびも 下に 人が ならぶ（灯食いは 左の 上・ほころびは 口が 左なので 右の 上）
const SIDE = { tsuna: -80, koe: 80, hikui: -80, hokorobi: 80, karisu: -80, ikizumari: -80, ooiki: -80, nekosogi: -80, nagaame: 84, nariyamazu: -80, kusuburi: -80 };
// いまの 札。ない 時 null
export function c18Mark(c, scene) {
  if (!c?.alive || !c.c18Kind || c.down18) return null;
  return KIT[c.c18Kind].mark(c, scene);
}

// ───────────── 人の まどの しるし（サーバーの ようすが かわった 時だけ）─────────────
// 札は まどの いちばん 下の 段（.sts。状態の 印の 行の 先頭）に ならべる: HP・MP・名前・職業・Lv・矢印・ゲージの どれにも かさならない
//   c18-row … この 戦いの 間は、札が ない 人の まども 段を あけて おく（札が 出入り しても、まどの 高さ・絵・命令が 動かない）
//   c18-in（口の中）… 上に はみ出す 地割れの 札（battle-earth.js）の 代わりに、おなじ 段に 出す
const CSS = `.b-status .b-mem.c18-row .sts { display: block; min-height: 18px; }
.b-mem.c18-tag .sts::before { display: inline-block; margin-right: 5px; padding: 0 6px; border-radius: 7px; font-size: 11px; font-weight: 700; line-height: 16px; color: #fff; white-space: nowrap; }
.b-mem.c18-row.n1-trap::after { display: none; }
.b-mem.c18-p1 .sts::before { content: '近い'; background: #34607c; }
.b-mem.c18-p2 { box-shadow: 0 0 0 2px #e0a048 inset; }
.b-mem.c18-p2 .sts::before { content: '口の前'; background: #96560c; }
.b-mem.c18-in .sts::before { content: '口の中'; background: #3a2230; outline: 1px solid #d8a060; }
.b-mem.c18-risk { box-shadow: 0 0 0 2px #e8604c inset, 0 0 10px rgba(232, 96, 76, 0.55); }
.b-mem.c18-risk .sts::before { content: '飲まれる！'; background: #a82c1c; }
.b-mem.c18-load .sts::before { content: '荷'; background: #6c5030; }
.b-mem.c18-fall { box-shadow: 0 0 0 2px #e8604c inset, 0 0 10px rgba(232, 96, 76, 0.55); }
.b-mem.c18-fall .sts::before { content: '荷が落ちる！'; background: #a82c1c; }
.b-mem.c18-last .sts::before { content: '最後：' attr(data-c18v); background: #44406c; }
${CSS18C}
${CSS18D}
${CSS19A}
${CSS19B}
@media (orientation: landscape) and (max-height: 500px) { .b-status .b-mem.c18-row .sts { min-height: 14px; } .b-mem.c18-tag .sts::before { line-height: 13px; } }`;
let css = false;
const LAMPS = {
  nomi: [(c) => `${JSON.stringify(c.pos18)}|${c.air18}|${(c.risk18 || []).join()}`, (c, k) => { const p = posOf(c, k), r = risk18(c, k); return { 'c18-risk': r, 'c18-in': !r && p === 3, 'c18-p2': !r && p === 2, 'c18-p1': !r && p === 1 }; }],
  tsuna: [(c) => `${JSON.stringify(c.load18)}|${c.blade18}`, (c, k) => { const n = !!c.load18?.[k]; return { 'c18-fall': n && !!c.blade18, 'c18-load': n && !c.blade18 }; }],
  koe: [(c) => `${c.call18}|${c.last18?.id}|${c.last18?.v}`, (c, k, sts) => { const l = c.last18, n = !!c.call18 && !!l && String(l.id) === String(k); if (n) sts?.setAttribute?.('data-c18v', VOICE[l.v]?.name || ''); return { 'c18-last': n }; }],
  ...LAMPS18C, ...LAMPS18D, ...LAMPS19A, ...LAMPS19B,
};
const MARKS = ['c18-risk', 'c18-in', 'c18-p2', 'c18-p1', 'c18-fall', 'c18-load', 'c18-last', ...MARKS18C, ...MARKS18D, ...MARKS19A, ...MARKS19B];
function boxes(scene, c) {
  const L = LAMPS[c.c18Kind];
  if (!L) return;
  const on = c.alive && !c.down18, key = on ? L[0](c) : '';
  const first = scene.statusBoxes?.values?.().next().value?.box; // まどを 作り直した 時（人の 出入り）も つけ直す
  if ((scene.c18Boxes ?? '') === key && scene.c18BoxN === scene.statusBoxes?.size && scene.c18Box0 === first || typeof document === 'undefined') return;
  scene.c18Boxes = key; scene.c18BoxN = scene.statusBoxes?.size; scene.c18Box0 = first;
  if (!css) { css = true; const s = document.createElement('style'); s.textContent = CSS; document.head.append(s); }
  for (const [k, s] of scene.statusBoxes || []) {
    const now = on ? L[1](c, k, s.sts) : {};
    now['c18-tag'] = Object.values(now).some(Boolean); now['c18-row'] = on;
    for (const m of ['c18-row', 'c18-tag', ...MARKS]) s.box?.classList?.toggle(m, !!now[m]);
  }
}

// ───────────── 床の 三つの 輪（船呑み）─────────────
const ROW = [1, 0.52, 0.08]; // 遠い・近い・口の前 の、輪の 中心から 手前への 深さ
const RING = ['#a8c8d8', '#e0c078', '#e88060'], FACE = new Map();
function faceOf(a) {
  const key = `${a.id}|${a.job}|${a.mon || ''}|${JSON.stringify(a.eq || 0)}`, had = FACE.get(a.id);
  if (had?.key === key && had.fine) return had.c;
  const fine = personFine(a), c = personArt(a, 0);
  FACE.set(a.id, { key, fine, c });
  if (FACE.size > 16) FACE.delete(FACE.keys().next().value);
  return c;
}
function label(x, text, px, py, a, col, size = 9) {
  x.save();
  x.globalAlpha = a; x.font = `800 ${size}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round';
  x.lineWidth = 3; x.strokeStyle = 'rgba(12, 20, 32, 0.85)'; x.strokeText(text, px, py);
  x.fillStyle = col; x.fillText(text, px, py);
  x.restore();
}
function floor(scene, x, c, cx, py, w, h, base) {
  const list = (scene.allies?.() || []).filter((a) => a.kind !== 'guest' && c.pos18 && a.id in c.pos18), t = scene.time ?? 0;
  if (!list.length || c.down18) return;
  const up = portrait(), D = up ? Math.min(60, h * 0.5) : Math.min(50, h * 0.42), Y0 = py + h - D + (up ? -3 : 12), R = up ? 94 : 100; // たては、下の「星の子の光」に かくれない 所まで
  const rowY = (p) => Y0 + D * ROW[p], rowR = (p) => R * [1, 0.76, 0.5][p];
  x.save();
  // 輪（手前の 半分だけ。口の前が いちばん 小さい）
  for (let p = 0; p < 3; p++) {
    x.globalAlpha = base * (p === 2 && c.air18 ? 0.95 : 0.7);
    x.strokeStyle = RING[p]; x.lineWidth = p === 2 ? 2.4 : 1.6;
    x.setLineDash(p === 2 ? [] : p === 1 ? [10, 4] : [3, 5]);
    x.beginPath(); x.ellipse(cx, Y0 - 4, rowR(p), D * ROW[p] + 9, 0, 0.06, Math.PI - 0.06); x.stroke();
  }
  x.setLineDash([]);
  for (let p = 0; p < 3; p++) label(x, PLACE18[p], Math.max(21, cx - R - 13), rowY(p) - 5, base * 0.95, RING[p]);
  // 吸う 風: 手前から 口へ（吸い始めたら 太く・速く。ふだんは うすく）
  const n = c.air18 ? 14 : 5, len = c.air18 ? 1100 : 2600;
  for (let i = 0; i < n; i++) {
    const u = (t / len + i * 0.618) % 1, k = u * u, x0 = cx + (((i * 0.382) % 1) - 0.5) * R * 2.3, y0 = Y0 + D + 12, tx = cx, ty = Y0 - h * 0.2;
    const at = (q) => [x0 + (tx - x0) * q * q, y0 + (ty - y0) * q];
    const [ax, ay] = at(k), [bx, by] = at(Math.min(1, k + (c.air18 ? 0.16 : 0.09)));
    x.globalAlpha = base * Math.sin(u * Math.PI) * (c.air18 ? 0.75 : 0.35);
    x.strokeStyle = '#e8f6fc'; x.lineWidth = c.air18 ? 2 : 1.2; x.lineCap = 'round';
    x.beginPath(); x.moveTo(ax, ay); x.lineTo(bx, by); x.stroke();
  }
  // 仲間（横の ならびは 同じ まま、たての 深さだけ 動く）
  const at = (scene.c18At = scene.c18At || new Map()), gap = Math.min(up ? 40 : 46, (R * 1.62) / Math.max(1, list.length - 1 || 1));
  const eaten = [];
  const draw = list.map((a, i) => {
    const p = posOf(c, a.id), was = at.get(a.id);
    if (!was) at.set(a.id, { p, from: p, t0: -1e4 });
    else if (was.p !== p) at.set(a.id, { p, from: was.p, t0: t });
    const s = at.get(a.id), u = Math.max(0, Math.min(1, (t - s.t0 - 260) / 420)), e = 1 - (1 - u) ** 3, yy = (q) => (q > 2 ? Y0 - h * 0.18 : rowY(q)), sc = (q) => [1, 0.86, 0.74, 0.3][q];
    const wide = (q) => [1, 0.86, 0.68, 0][q], X = i - (list.length - 1) / 2;
    return { a, p, y: yy(s.from) + (yy(p) - yy(s.from)) * e, k: sc(s.from) + (sc(p) - sc(s.from)) * e, x: cx + X * gap * (wide(s.from) + (wide(p) - wide(s.from)) * e), done: p === 3 && u >= 1 };
  }).sort((q, r) => q.y - r.y);
  for (const d of draw) {
    if (d.done) { eaten.push(d.a); continue; }
    const img = faceOf(d.a), H = (up ? 34 : 30) * d.k * (d.a.mon ? 0.9 : 1), W = (img.width / img.height) * H, lean = c.air18 && d.p < 3 ? Math.sin(t / 130 + d.x) * 0.6 : 0;
    x.globalAlpha = base * 0.3; x.fillStyle = '#081018';
    x.beginPath(); x.ellipse(d.x, d.y, W * 0.4, 3, 0, 0, 7); x.fill();
    x.globalAlpha = base * (d.a.alive ? 1 : 0.35);
    x.imageSmoothingEnabled = true;
    x.drawImage(img, d.x - W / 2 + lean, d.y - H, W, H);
    if (d.a.id === (scene.myActor?.id ?? scene.myActor)) { x.globalAlpha = base; x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(d.x - 4, d.y + 5); x.lineTo(d.x + 4, d.y + 5); x.lineTo(d.x, d.y + 1); x.fill(); }
    if (risk18(c, d.a.id)) label(x, '！', d.x, d.y - H - 6 - Math.abs(Math.sin(t / 420)) * 2, base, '#ff9a80', 15);
  }
  // 口の 中の 人（のどの ゲージ: 満ちると 吐き出す）
  if (eaten.length) {
    const gw = 84, gx = cx - gw / 2, gy = py + h * 0.5;
    eaten.forEach((a, i) => { const img = faceOf(a), H = 22, W = (img.width / img.height) * H; x.globalAlpha = base * 0.85; x.drawImage(img, cx + (i - (eaten.length - 1) / 2) * 20 - W / 2, gy - H - 4 + Math.sin(t / 300 + i) * 1.5, W, H); });
    x.globalAlpha = base * 0.85; x.fillStyle = '#101820'; x.fillRect(gx - 1.5, gy - 1.5, gw + 3, 8);
    x.globalAlpha = base; x.fillStyle = '#ffd070'; x.fillRect(gx, gy, gw * Math.max(0, Math.min(1, c.gut18 || 0)), 5);
    label(x, '吐き出させる', cx, gy + 13, base, '#ffe9b8', 9);
  }
  x.restore();
}

// ───────────── 画面の 札（HTML）を よける ─────────────
// 絵の 上の はし・下の はしに 出る 札の ぶんを のぞいた、字を 置ける 高さ（絵の 中の ドット）: top … ここより 下・bottom … ここより 上
//   「星の子の光」の 帯（.c9a-hud。よこ・PCは 左上、たては 左下）・「選ぶまで、待っているよ」（.b-hold。よこは 右下、たては 左上。出たり 消えたり するので、一度 見えたら 同じ 高さの まま）
const FREE = { top: 0, bottom: 144 };
function free(scene) {
  const t = scene.time ?? 0, cv = scene.canvas, had = scene.c18Free;
  if (!cv?.getBoundingClientRect || !scene.stage) return FREE;
  if (had && Math.abs(t - had.t) < 250) return had; // はかるのは 0.25秒に 1回
  const v = cv.getBoundingClientRect(), k = v.height / 144, same = had && had.h === v.height, f = same ? { ...had, t } : { ...FREE, h: v.height, t };
  for (const e of [scene.c9hud?.el, scene.holdEl]) {
    const r = e?.getBoundingClientRect?.();
    if (!(k > 0 && r?.height > 0) || r.right <= v.left || r.left >= v.right) continue; // 絵の 外（PCの 右はし など）
    if (r.bottom < v.top + v.height / 2) f.top = Math.max(f.top, (r.bottom - v.top) / k);
    else f.bottom = Math.min(f.bottom, (r.top - v.top) / k);
  }
  return (scene.c18Free = f);
}

// ───────────── 荷と びん（綱切り・声集め）─────────────
// 小さい 絵を 1つ。こまかい 絵（art）が まだなら 仮の 絵（prop）。(cx, cy) は まん中・size は わくの たて（荷 40×42・びん 28×30・響き合い 62×50 ドットの わく。輪の 上の ふちは わくの 上から 2ドット ＝ まん中から size の 0.45）
function fig(x, art, prop, cx, cy, size, a, r = 0) {
  const c = MONS.on() && fineOf(art) ? MONS.small(art, 0, 64, { first: false }) : null;
  if (!c) { P(x, prop, cx, cy, size, { a, r }); return; }
  const W = (c.width / c.height) * size;
  x.save(); x.globalAlpha = a; x.imageSmoothingEnabled = true; x.translate(cx, cy); if (r) x.rotate(r);
  x.drawImage(c, -W / 2, -size / 2, W, size);
  x.restore();
}
const LOAD = [null, ['c18b_load', 'm17taru'], ['c18b_load~ikari', 'm16ikari'], ['c18b_load~ishi', 'm17ishi']];
function cord(x, px, y0, y1, a, tight) {
  x.save(); x.lineCap = 'round';
  for (const [w, col, k] of [[tight ? 3 : 3.6, '#4c3c28', 0.8], [tight ? 1.6 : 2, '#d8c49c', 1]]) { x.globalAlpha = a * k; x.lineWidth = w; x.strokeStyle = col; x.beginPath(); x.moveTo(px, y0); x.lineTo(px, y1); x.stroke(); }
  x.restore();
}
function cargo(scene, x, c, cx, py, w, h, base) {
  if (c.down18) return;
  const list = (scene.allies?.() || []).filter((a) => a.kind !== 'guest'), t = scene.time ?? 0, up = portrait(), me = scene.myActor?.id ?? scene.myActor;
  const y = py + h + (up ? -3 : 8), gap = Math.min(up ? 44 : 50, 190 / Math.max(1, list.length - 1 || 1)), H = up ? 32 : 28, S = 28;
  // 綱切りの 上に 重なった 荷（頭の 上。綱で つるして ある）
  const n = Math.min(4, c.over18 || 0);
  for (let i = 0; i < n; i++) {
    const px = cx + (i - (n - 1) / 2) * 30, q = py + 12 + (i % 2) * 7 + Math.sin(t / 700 + i) * 1.2, k = LOAD[1 + (i % 3)];
    cord(x, px, Math.min(0, py - 30), q - 32 * 0.42, base, c.blade18);
    fig(x, k[0], k[1], px, q, 32, base, Math.sin(t / 900 + i) * 0.05);
  }
  if (n) label(x, `荷 ${n}つ`, cx, py + 34, base, '#ffe9b8', 10);
  list.forEach((a, i) => {
    const px = cx + (i - (list.length - 1) / 2) * gap, img = faceOf(a), HH = H * (a.mon ? 0.9 : 1), W = (img.width / img.height) * HH, k = LOAD[c.load18?.[a.id]];
    x.save();
    x.globalAlpha = base * 0.3; x.fillStyle = '#081018'; x.beginPath(); x.ellipse(px, y, W * 0.4, 3, 0, 0, 7); x.fill();
    x.globalAlpha = base * (a.alive ? 1 : 0.35); x.imageSmoothingEnabled = true;
    x.drawImage(img, px - W / 2, y - HH, W, HH);
    if (a.id === me) { x.globalAlpha = base; x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(px - 4, y + 5); x.lineTo(px + 4, y + 5); x.lineTo(px, y + 1); x.fill(); }
    x.restore();
    if (!k) return;
    const q = y - HH - S * 0.55 - 3, sway = c.blade18 ? 0 : Math.sin(t / 800 + i * 2) * 0.06;
    cord(x, px, q - S - (up ? 26 : 20), q - S * 0.42, base, c.blade18); // 上の はしは、綱切りの 体に かかりすぎない 長さ
    fig(x, k[0], k[1], px, q, S, base, sway);
    if (c.blade18) label(x, '！', px + S * 0.62, q - 4 - Math.abs(Math.sin(t / 420)) * 2, base, '#ff9a80', 15);
  });
}
function vials(scene, x, c, cx, py, w, h, base) {
  if (c.down18) return;
  const t = scene.time ?? 0, up = portrait(), jars = c.jars18 || [], S = up ? 44 : 40, gap = up ? 50 : 54, ring = !!c.rest18;
  const y = Math.min(py + h - (up ? 25 : 16), free(scene).bottom - S * 0.62 - 7.5); // 名前が、下の 札（星の子の光・選ぶまで…）に かくれない 所まで
  if (ring) fig(x, 'c18b_chord', 'm17wa', cx, y - 4 + Math.sin(t / 600) * 1.5, 62, base);
  for (let i = 0; i < 3; i++) {
    const v = ring ? ['atk', 'heal', 'def'][i] : jars[i], V = VOICE[v], next = !ring && i === jars.length && !!c.call18, soon = next && VOICE[c.last18?.v];
    const px = cx + (i - 1) * (ring ? gap * 1.35 : gap), q = y + (next ? Math.sin(t / 420) * 1.6 : 0);
    if (ring && i === 1) { label(x, '響き合い', cx, y + S * 0.62, base, '#ffe9b8', 10); continue; }
    x.save(); x.globalAlpha = base * 0.3; x.fillStyle = '#081018'; x.beginPath(); x.ellipse(px, y + S * 0.46, S * 0.32, 3.4, 0, 0, 7); x.fill(); x.restore();
    if (next) { x.save(); x.globalAlpha = base; x.strokeStyle = '#ffe9a0'; x.lineWidth = 2; x.beginPath(); x.ellipse(px, y + S * 0.46, S * 0.46, 6, 0, 0, 7); x.stroke(); x.restore(); }
    fig(x, V ? `c18b_vial~${v}` : 'c18b_vial', V ? V.prop : 'm17vial', px, q, S, base * (V || next ? 1 : 0.7));
    label(x, V ? V.name : soon ? `${soon.name}？` : '空', px, y + S * 0.62, base, V ? V.col : next ? '#ffe9a0' : '#c4d0d8', 10);
  }
}

const TOOLS = { faceOf, label, portrait, free, row }; // battle-c18c.js・battle-c18d.js へ わたす 道具

// ───────────── たたかいの え（battle-c9b.js の c9bDraw の さいご）─────────────
export function c18Draw(scene, x, m, c, px, py, w, h, base) {
  void m;
  if (!c?.c18Kind) return;
  const now = (scene?.time ?? 0) / 1000, cx = px + w / 2;
  if (scene) {
    boxes(scene, c);
    refresh18(scene, c);
    // 先に 絵を たのむ（技の とちゅうで 止まらない・姿が おくれない ように）
    if (!scene.c18Warm && now > 1) { scene.c18Warm = 1; warmArt(c.species, [0]); }
    if (now > 3 && !scene.c18Pose) { scene.c18Pose = 1; for (const k of C18_POSES[c.c18Kind]) if (MONS.on() && fineOf(`${c.species}~${k}`)) MONS.battle(`${c.species}~${k}`, 0); }
    if (c.c18Kind === 'nomi') floor(scene, x, c, cx, py, w, h, base);
    if (c.c18Kind === 'tsuna') cargo(scene, x, c, cx, py, w, h, base);
    if (c.c18Kind === 'koe') vials(scene, x, c, cx, py, w, h, base);
    if (c.c18Kind === 'hikui') lamps18(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'karisu') nests18(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'nekosogi') sprouts19(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'nagaame') sky19(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'nariyamazu') sounds19(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'kusuburi') smoke19(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.mune18) mune18(scene, x, c, cx, py, w, h, base, TOOLS);
    if (c.c18Kind === 'hokorobi') { seams18(scene, x, c, cx, py, w, h, base, TOOLS); needleUpdate(scene, c); }
  }
  const k = c18Mark(c, scene);
  if (!k) return;
  const top = Math.max(18, py + 2);
  if (k.art) { x.save(); x.globalAlpha = base; for (const s of [-1, 1]) P(x, k.art, cx + s * w * 0.4, top + 8 + Math.sin(now * 2 + s) * 2, 28, { a: base, sx: s, ...(k.art === 'bigstar' ? { c: '#ffe04a', sx: 1 } : {}) }); x.restore(); }
  const said = (scene.time ?? 0) - (scene.c18Said ?? -1e9); // 船呑み: 大きな 知らせが 出て いる 間は、札を 重ねない
  if (!(c.c18Kind === 'nomi' && said < 1500)) scene.c14Tag = { m: x.getTransform?.(), x: cx + (SIDE[c.c18Kind] || 0), y: SIDE[c.c18Kind] ? py + 36 : c.c18Kind === 'nomi' ? Math.max(12, py + 4, free(scene).top + 7) : portrait() ? py + h * 0.84 : py + h + 4, text: k.text, base, col: k.col };
  x.globalAlpha = base;
}
// コマンドの まどを 開いて いる 間に、えらべる 命令が かわったら、いちばん 上の まどを 開き直す（ようすが かわった 時に 1回だけ）
export function refresh18(scene, c) {
  const K = KIT[c.c18Kind], now = K.state(c, scene.myActor?.id ?? scene.myActor), was = scene.c18Now, note = K.note?.(c);
  scene.c18Now = now;
  if (note !== scene.c18Note) { // 一行だけ かわる 時は、まどを 開き直さない（カーソルが とばない）
    scene.c18Note = note;
    again19b(scene, c); // 「だれへあおぐ？」
    again19(scene, c); // 「どこをつむ？」の まどを 開いて いる 間
    if (c.alive && scene.myActor && scene.menu && scene.cmdEl?.querySelector?.('.who')?.textContent?.includes('はどうする？')) scene.info?.(K.items(c, scene.myActor?.id ?? scene.myActor, scene).info);
  }
  if (was === undefined || was === now || !scene.myActor || !scene.menu || typeof scene.openCommand !== 'function') return false;
  const title = scene.cmdEl?.querySelector?.('.who')?.textContent || '';
  if (!title.includes('はどうする？')) return false; // 技や 相手を えらんで いる とちゅうは そのまま
  scene.openCommand();
  return true;
}

// ───────────── コマンド（battle-c9b.js の c9bCmdItems・c9bCmdPick）─────────────
export function c18CmdItems(scene, a) {
  const g = a && bodyOf(scene);
  return g && !g.down18 ? KIT[g.c18Kind].items(g, a.id, scene) : { items: [], info: '' };
}
export function c18CmdPick(scene, a, value) {
  if (!C18_CMDS.has(value)) return false;
  if (value === C19_AOGU) { pick19b(scene, bodyOf(scene)); return true; } // 相手を えらぶ
  if (value === C19_TSUMU) { pick19(scene, bodyOf(scene)); return true; } // 所を えらぶ
  const g = value === C18_BLOW && bodyOf(scene);
  scene.send({ type: 'ability', id: SEND[value], ...(g ? SEEN18(g) : {}) });
  return true;
}

// ───────────── イベントを 見せる とき（battle-c9b.js の c9bPresent の さいご）─────────────
// 1つの 行動で 出す 大きな 知らせは 1つ（大事な 順）。16字まで
export function c18Present(scene, ev) {
  const g = scene?.game;
  if (!g || typeof scene.banner !== 'function') return;
  const warn = (t, s = 'warn') => { g.audio?.sfx?.(s); scene.c18Said = scene.time ?? 0; scene.banner(t, 'danger'); return true; };
  const good = (t, s = 'sparkle') => { g.audio?.sfx?.(s); scene.c18Said = scene.time ?? 0; scene.banner(t, 'combo'); return true; };
  if (ev.c18Down && KIT[ev.c18Down.kind]) { good(KIT[ev.c18Down.kind].down); return; }
  for (const K of Object.values(KIT)) if (K.say(ev, warn, good, scene)) return;
}
