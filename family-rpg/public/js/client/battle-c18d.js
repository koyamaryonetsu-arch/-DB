// 第6部 第1章 第4幕の ボスの がめん（client/battle-c18.js に まざる。サーバーがわは shared/battle-c18d.js）※ ネタバレ注意
// ・借り巣: 手前に 三つの 巣（太い枝・葉の中・細い枝）。枝の 太さ・巣の 深さ・字で 見分ける。今 いる 巣に「今ここ」・ゆれた 枝は 横に ゆれて「次」「その次」。先に 入った 人は 巣の 中に 顔が 見える
// ・息づまり: 仲間の 頭の 上に 胸の 風（丸い うず。入った 数だけ うずが 巻く・まだは 空の 丸）。吐く 番の 人・吐いた 人・こぶが 向いた 人は 字で
//   人の まど（名前の 段）にも 同じ 形（●●○）と「吐く番」。大息づまりは 数を 出さず「少し」「顔が赤い」
// ・★ 色だけで 見分けさせない: 形と 字でも。点めつ しない（ゆれは ゆっくり）
import { ENTER, BLOW } from '../shared/data/abilities-c18d.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m19-props.js';

export const C18_ENTER = 'c18enter', C18_BLOW = 'c18blow';
export const SEND18D = { [C18_ENTER]: ENTER, [C18_BLOW]: BLOW };
const IKI = ['muku', 'yurumu', 'tome', 'hodoke'];
export const POSES18D = { karisu: ['fukai', 'asai', 'ochi', 'saru'], ikizumari: IKI, ooiki: [...IKI, 'ibiki'] };
const NOW = ['#3a2a08', '#ffe9a0'], DARK = ['#20283c', '#dce4f4'], WIND = ['#1c3044', '#e4f2f8'], BAD = ['#6c1c14', '#ffe8dc'], LEAF = ['#24341c', '#e8f4d4'];
const item = (text, value, tag, disabled = false) => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual', disabled });
const nameOf = (scene, id) => scene?.c?.get?.(id)?.name || (scene?.allies?.() || []).find((a) => a.id === id)?.name || '仲間';
const same = (a, b) => a != null && b != null && String(a) === String(b);

// ───── 借り巣 ─────
export const NEST18 = { futoi: '太い枝', ha: '葉の中', hoso: '細い枝' };
const inNest = (c, n) => c.shut18d?.[n] ?? (n === 'futoi' && c.fuura18 ? 'fuura' : null);
const openNest = (c) => (c.next18 || []).find((n) => inNest(c, n) == null) || null;
// ───── 息づまり ─────
const muneOf = (c, id) => c.mune18?.[id] || 0;
export const turn18 = (c) => c.blow18 ?? c.blew18 ?? null; // この 間の 吐く 番の 人（選んだ 人が 先）
const full = (c, n) => n >= (c.dim18 ? 3 : (c.cap18 || 4) - 1);
const puffs = (c, n) => (c.dim18 ? (n >= 3 ? '顔が赤い' : n ? '少し' : '') : n ? `${'●'.repeat(n)}${'○'.repeat(Math.max(0, (c.cap18 || 4) - 1 - n))}` : '');

const iki = (big) => ({
  mark: (c, scene) => {
    if (c.ibiki18) return { text: '次の番、大いびき！', col: BAD };
    if (c.blow18 != null) return { text: `今は、${nameOf(scene, c.blow18)}の番`, col: WIND, art: 'm19iki' };
    if (c.loose18) return { text: c.loose18 > 1 ? `${big ? '布' : '帆'}がゆるんだ：攻撃だ！` : `少し、ゆるんだ：攻撃だ`, col: NOW, art: 'bigstar' };
    if (c.aim18 != null) return { text: '次の番、重い風が来る！', col: BAD };
    if (c.tome18) return { text: '次の番は、風が来ない', col: DARK };
    return { text: big ? '顔色を、見よう' : `胸の風は、${c.cap18 - 1}つまで`, col: WIND };
  },
  state: (c, me) => { const t = turn18(c); return `${Math.min(3, muneOf(c, me))}${t == null ? '' : same(t, me) ? 'me' : `other${t}`}${c.ibiki18 ? 'i' : ''}${same(c.aim18, me) ? 'a' : ''}`; },
  note: (c) => `${c.loose18}|${c.aim18}|${c.blow18}|${c.blew18}|${c.ibiki18}|${c.tome18}|${JSON.stringify(c.mune18 || {})}`,
  items: (c, me, scene) => {
    const n = muneOf(c, me), t = turn18(c), other = t != null && !same(t, me), up = full(c, n);
    const it = [item('息を吐く', C18_BLOW, !n ? '風が無い' : other ? '重なる' : big ? (up ? '強い' : '弱い') : ['', '弱い', '強い', 'とても強い'][Math.min(3, n)], !n)];
    const out = (info) => ({ items: it, info });
    if (c.ibiki18) return out('いびきが、とぎれた。……来る！身を守れば、風は入らない。');
    if (same(c.aim18, me)) return out('こぶが、あなたの方を向いている。次は、重い風が二つ分だ。');
    if (up && other) return out(`胸が、いっぱいだ！今は、${nameOf(scene, t)}の番。身を守って、待とう。`);
    if (c.blow18 != null && other) return out(`${nameOf(scene, c.blow18)}が、吐く所だ。重ねると、ぶつかる。`);
    if (c.blew18 != null && other) return out(`${nameOf(scene, c.blew18)}が、吐いた。今は、攻撃だ。重ねると、ぶつかる。`);
    if (c.loose18) return out(big ? '垂れた布が、ゆるんだ。攻撃が、よく効く！' : '帆が、ゆるんだ！攻撃が、よく効く！');
    if (up) return out('胸が、いっぱいだ！吐くか、身を守るかだ！');
    const who = Object.keys(c.mune18 || {}).find((id) => !same(id, me) && full(c, c.mune18[id]));
    if (who != null) return out(big ? `${nameOf(scene, who)}の顔が、赤い。` : `${nameOf(scene, who)}が、苦しそうだ。先に、吐いてもらおう。`);
    if (big) return out(n ? '肩が、上がっている。……何回、すっただろう。' : '古い風が、胸に入って来る。身を守れば、入らない。');
    return out(n > 1 ? '「息を吐く」なら、今でも強い。' : n ? '風が、少したまった。まだ、弱い。' : '古い風が、胸に入って来る。身を守れば、入らない。');
  },
  say: (ev, warn, good, scene) => {
    if (ev.c18iClash) return warn('風と風が、ぶつかった！', 'wind');
    if (ev.c18iChoke) return warn(ev.c18iChoke.ids.length > 1 ? `${ev.c18iChoke.ids.length}人が、むせた！` : 'むせた！風があふれた！', 'wind');
    if (ev.c18iBlow) return ev.c18iBlow.k > 1 ? good(ev.c18iBlow.k > 2 ? 'ゆるんだ！攻撃だ！' : 'ゆるんだ！', 'wind') : false;
    if (ev.c18iSnore) return warn('いびきが、とぎれた！');
    if (ev.c18iAim) return warn(same(ev.c18iAim.id, scene?.myActor?.id ?? scene?.myActor) ? 'こぶが、あなたの方へ' : 'こぶが、向いた');
    if (ev.c18iFast) return warn('風が、早くなった');
    return false;
  },
  down: big ? 'ふう、と、風が出た' : '長い息が、ほどけて行く',
});

export const KIT18D = {
  karisu: {
    mark: (c) => (c.fell18 ? { text: '落ちた：今だ！', col: NOW, art: 'bigstar' } : c.at18 === 'hoso' ? { text: c.creak18 ? '浅い巣：次も同じなら折れる' : '浅い巣：よく効く！', col: NOW } : c.at18 === 'futoi' ? { text: '深い巣：効きにくい', col: DARK } : { text: '葉の巣：普通に打てる', col: LEAF }),
    state: (c, me) => { void me; const n = openNest(c); return `${c.fell18 ? 'fell' : ''}${n || ((c.next18 || []).length ? 'shut' : '')}`; },
    note: (c) => `${c.at18}|${c.fell18}|${(c.next18 || []).join()}|${JSON.stringify(c.shut18d || {})}|${c.fuura18}|${c.creak18}`,
    items: (c, me, scene) => {
      const l = c.next18 || [], n = openNest(c), who = l[0] && inNest(c, l[0]);
      const it = [item('先に入る', C18_ENTER, n ? NEST18[n] : l.length ? 'もう入った' : 'ゆれていない', !n)];
      const out = (info) => ({ items: it, info });
      if (c.fell18) return out('枝ごと、落ちた！今、大きな技だ！');
      if (who === 'fuura') return out('フウラが、太い枝に、止まっている。借り巣は、入れない。');
      if (who != null) return out(`${same(who, me) ? 'あなた' : nameOf(scene, who)}が、先に入った。借り巣は、入れない。`);
      if (l[0]) return out(c.creak18 ? '細い枝が、鳴っている。もう一度いれば、折れる。' : `${NEST18[l[0]]}の巣の枝が、ゆれた。「先に入る」と、そこへは入れない。`);
      if (c.at18 === 'hoso') return out('浅い巣だ。攻撃が、よく効く！');
      if (c.at18 === 'futoi') return out('深い巣だ。攻撃が、効きにくい。');
      return out('葉の巣にいる。普通に、打てる。');
    },
    say: (ev, warn, good) => {
      if (ev.c18kFall) return good('枝が折れて、落ちた！今だ！');
      if (ev.c18kFuura) return good('羽の音。フウラだ！');
      if (ev.c18kIn) return ev.c18kIn.now ? good(ev.c18kIn.stuck ? '動けない！枝が折れるぞ' : '先に、巣へ入った！') : false;
      if (ev.c18kFast) return warn('二つ先まで、ゆれる');
      if (ev.c18kSway) return warn(`次は、${NEST18[ev.c18kSway.route[0]]}の巣だ`);
      return false;
    },
    down: '影が、小さくなって行く',
  },
  ikizumari: iki(false),
  ooiki: iki(true),
};
export const SEEN18 = (c) => ({ seen: turn18(c) }); // 「息を吐く」に 付ける: 今 画面で 見えて いる 吐く 番の 人（shared/battle-c18d.js の block）

// 人の まどの しるし（札の 形と 置き場〈.sts の 先頭〉は battle-c18.js の CSS）
const tag = (k, text, bg, ring = '') => `.b-mem.${k} .sts::before { content: ${text}; background: ${bg}; }${ring ? `\n.b-mem.${k} { box-shadow: 0 0 0 2px ${ring} inset; }` : ''}`;
export const MARKS18D = ['c18-nest', 'c18-m1', 'c18-m2', 'c18-m3', 'c18-blow', 'c18-blew'];
export const CSS18D = [tag('c18-nest', 'attr(data-c18v)', '#4c5c30', '#d8e8b0'), tag('c18-m1', 'attr(data-c18v)', '#34607c'), tag('c18-m2', 'attr(data-c18v)', '#4c4c84'), tag('c18-m3', 'attr(data-c18v)', '#a03c1c', '#f0a070'), tag('c18-blow', 'attr(data-c18v)', '#8c5c10', '#f0c060'), tag('c18-blew', 'attr(data-c18v)', '#3c4454')].join('\n');
const muneLamp = [(c) => `${JSON.stringify(c.mune18 || {})}|${c.blow18}|${c.blew18}|${c.aim18}`, (c, k, sts) => {
  const n = muneOf(c, k), turn = same(c.blow18, k), did = !turn && !n && same(c.blew18, k), p = puffs(c, n);
  sts?.setAttribute?.('data-c18v', turn ? '吐く番' : did ? '吐いた' : `${same(c.aim18, k) ? 'こぶ！' : ''}${p}`);
  const aim = same(c.aim18, k);
  return { 'c18-blow': turn, 'c18-blew': did, 'c18-m3': !turn && !did && (aim || (n && full(c, n))), 'c18-m2': !turn && !aim && n === 2 && !full(c, n), 'c18-m1': !turn && !aim && n === 1 && !full(c, n) };
}];
export const LAMPS18D = {
  karisu: [(c) => JSON.stringify(c.shut18d || {}), (c, k, sts) => { const n = Object.keys(c.shut18d || {}).find((q) => same(c.shut18d[q], k)); if (n) sts?.setAttribute?.('data-c18v', `${NEST18[n]}の巣`); return { 'c18-nest': !!n }; }],
  ikizumari: muneLamp, ooiki: muneLamp,
};

// ───────────── 床の 絵 ─────────────
// 三つの 巣。H: battle-c18.js の 道具（faceOf・label・portrait・free）
const NEST_ART = { futoi: 'm19sufutoi', ha: 'm19suha', hoso: 'm19suhoso' };
const RIM = { futoi: -0.13, ha: -0.03, hoso: 0.12 }; // 巣の ふちの 高さ（わくの たてを 1 と して）
export function nests18(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0, up = H.portrait(), S = up ? 46 : 42, gap = up ? 62 : 70, l = c.next18 || [];
  const y = Math.min(py + h - (up ? 22 : 13), H.free(scene).bottom - S * 0.62 - 7.5);
  Object.keys(NEST_ART).forEach((n, i) => {
    const px = cx + (i - 1) * gap, k = l.indexOf(n), here = c.at18 === n, who = inNest(c, n), r = k >= 0 && who == null ? Math.sin(t / 190) * 0.07 : 0;
    x.save(); x.globalAlpha = base * 0.3; x.fillStyle = '#081018'; x.beginPath(); x.ellipse(px, y + S * 0.44, S * 0.42, 3.6, 0, 0, 7); x.fill(); x.restore();
    if (k === 0 || here) { x.save(); x.globalAlpha = base; x.strokeStyle = here ? '#f4f0e0' : '#ffe9a0'; x.lineWidth = 2; if (!here) x.setLineDash([5, 4]); x.beginPath(); x.ellipse(px, y + S * 0.44, S * 0.56, 6, 0, 0, 7); x.stroke(); x.restore(); }
    // 先に 入った 人は 巣の 上に 顔（巣の ふちで 体の 下が かくれる）
    if (who != null && who !== 'fuura') { const a = (scene.allies?.() || []).find((q) => same(q.id, who)); if (a) { const img = H.faceOf(a), HH = S * 0.62, W = (img.width / img.height) * HH; x.save(); x.globalAlpha = base; x.imageSmoothingEnabled = true; x.drawImage(img, px - W / 2, y + S * (RIM[n] + 0.08) - HH, W, HH); x.restore(); } }
    P(x, NEST_ART[n], px, y, S, { a: base * (here || k >= 0 || who != null ? 1 : 0.8), r });
    if (who === 'fuura') P(x, 'm19tori', px, y + S * RIM[n] - 10 + Math.sin(t / 600), 26, { a: base });
    const text = who === 'fuura' ? 'フウラ' : who != null ? '入った' : here ? '今ここ' : k === 0 ? '次' : k > 0 ? 'その次' : '';
    if (text) H.label(x, text, px, y - S * (who != null ? 0.66 - RIM[n] : 0.56), base, here ? '#ffffff' : who != null ? '#d8f4b0' : '#ffe9a0', k === 0 && who == null ? 13 : 10);
    H.label(x, NEST18[n], px, y + S * 0.62, base, '#e8e4d4', 10);
  });
}
// 仲間と 胸の 風
export function mune18(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0, max = (c.cap18 || 4) - 1;
  H.row(scene, x, c, cx, py, h, base, H, {
    lean: (a, i) => (a.alive && full(c, muneOf(c, a.id)) ? Math.sin(t / 260 + i) * 0.6 : 0),
    over: (a, i, px, top) => {
      if (!a.alive) return;
      const n = muneOf(c, a.id), turn = same(c.blow18, a.id), did = same(c.blew18, a.id) && !n, aim = same(c.aim18, a.id), q = top - 8;
      if (c.dim18) { if (n) H.label(x, n >= 3 ? '顔が赤い' : '少し', px, q, base, n >= 3 ? '#ffb49c' : '#c8dcec', 10); } else for (let k = 0; k < max; k++) { // 入った 数だけ、うずの 巻いた 丸。まだは 細い 丸
        const qx = px + (k - (max - 1) / 2) * 11, on = k < n;
        x.save(); x.globalAlpha = base * (on ? 1 : 0.7); x.lineCap = 'round';
        x.fillStyle = on ? (n >= max ? '#ffb068' : '#c4e4f4') : 'rgba(16,28,44,.6)'; x.strokeStyle = on ? '#16283c' : '#a8bccc'; x.lineWidth = 1.3;
        x.beginPath(); x.arc(qx, q, on ? 4.8 : 3.2, 0, 7); x.fill(); x.stroke();
        if (on) { x.beginPath(); x.arc(qx, q, 2.2, t / 500 + k, t / 500 + k + 4.4); x.stroke(); }
        x.restore();
      }
      const text = turn ? '吐く番' : aim ? 'こぶが向いた' : did ? '吐いた' : '';
      if (text) H.label(x, text, px, q - 12, base, turn ? '#ffe9a0' : aim ? '#ffb49c' : '#d8e4ec', 10);
      if (turn) P(x, 'm19iki', px + 20, q + 14, 20, { a: base });
    },
  });
}
