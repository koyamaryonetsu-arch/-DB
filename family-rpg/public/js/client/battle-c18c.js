// 第6部 第1章 第3幕の ボスの がめん（client/battle-c18.js に まざる。サーバーがわは shared/battle-c18c.js）※ ネタバレ注意
// ・灯食い: 床の 仲間の 頭の 上に 手持ちの 灯。かかげた 人は 灯が 高く 上がって「灯」・前に かじられた 人は「休む番」・食われた 人は 暗い 灯と のこりの 回。札は 高い 所／下りて 来た／迷って いる
// ・ほころび: 手前に ぬい目の 点（ぬえた 所は ×の 糸・まだは 丸い 穴）と 数字・押さえて いる 人は 帆の ふちを にぎる 形と「押さえ◯回目」・引き裂く 前は 人の まどにも「こらえる！」
// ・★ 色だけで 見分けさせない: 形と 字でも。点めつ しない（ゆれは ゆっくり）
// ・針を 渡す 場面は client/needle18.js（家族 みんなの ボタン）
import { RAISE, HOLD, LETGO } from '../shared/data/abilities-c18c.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m18-props.js';

export const C18_RAISE = 'c18raise', C18_HOLD = 'c18hold', C18_SWAP = 'c18swap', C18_LETGO = 'c18letgo';
export const SEND18C = { [C18_RAISE]: RAISE, [C18_HOLD]: HOLD, [C18_SWAP]: HOLD, [C18_LETGO]: LETGO };
export const POSES18C = { hikui: ['oriru', 'kaji', 'mayou', 'tojiru', 'kieru'], hokorobi: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'suu'] };
const NOW = ['#3a2a08', '#ffe9a0'], DARK = ['#20283c', '#dce4f4'], WIND = ['#1c3044', '#e4f2f8'], BAD = ['#6c1c14', '#ffe8dc'], SEAM = ['#38302c', '#f8f0e0'];
const item = (text, value, tag, disabled = false) => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual', disabled });
const nameOf = (scene, id) => scene?.c?.get?.(id)?.name || (scene?.allies?.() || []).find((a) => a.id === id)?.name || '仲間';
const same = (a, b) => a != null && b != null && String(a) === String(b);

export const KIT18C = {
  hikui: {
    mark: (c) => (c.lost18 ? { text: c.lost18 > 1 ? '少し迷っている：今だ！' : '迷っている：今だ！', col: NOW, art: 'bigstar' } : c.lamp18 != null ? { text: '下りて来た：攻撃だ！', col: NOW } : c.prev18 != null && !c.solo18 ? { text: '次は、別の人が灯を！', col: DARK } : { text: '高くて、効きにくい', col: DARK }),
    state: (c, me) => `${c.lost18 ? 'lost' : c.lamp18 != null ? 'low' : 'high'}${c.ate18?.[me] ? 'x' : ''}`,
    note: (c) => `${c.lost18}|${c.lamp18}|${c.prev18}|${c.solo18}|${JSON.stringify(c.ate18 || {})}`,
    items: (c, me, scene) => {
      const n = c.ate18?.[me] || 0, up = c.lamp18 != null, high = !up && !c.lost18;
      const it = [item('灯をかかげる', C18_RAISE, n ? '灯が、ない' : !high ? '今は、いらない' : '灯食いを、呼び下ろす', !!n || !high)];
      if (c.lost18) return { items: it, info: '灯食いが、迷っている。今のうちに、思い切り攻撃だ！' };
      if (n) return { items: it, info: `灯が、ない。あと${n}回で、つく。` };
      if (up) return { items: it, info: same(c.lamp18, me) ? '灯食いが、あなたの灯へ来る。今なら、攻撃がよく効く！' : `灯食いが、${nameOf(scene, c.lamp18)}の灯へ来る。今なら、攻撃がよく効く！` };
      if (c.solo18) return { items: it, info: 'もう一度かかげると、灯食いは、少し迷う。' };
      if (c.prev18 != null) return { items: it, info: same(c.prev18, me) ? '続けてかかげると、灯を食われる。一回、待とう。' : '次は、別の人がかかげよう。灯食いが、迷う。' };
      return { items: it, info: '高くて、攻撃が効きにくい。灯を「かかげる」と、下りて来る。' };
    },
    say: (ev, warn, good) => {
      if (ev.c18hLost) return good(ev.c18hLost.soft ? '灯食いは、少し迷った' : '向きを失った！今だ！');
      if (ev.c18hAte) return warn('灯が、食われた！', 'dark');
      if (ev.c18hLow) return good('灯へ、下りて来た！');
      if (ev.c18hFast) return warn('回るのが、速くなった');
      if (ev.c18hBite) return warn('灯を、かじられた！');
      return false;
    },
    down: '灯が、町へもどって行く',
  },
  hokorobi: {
    mark: (c) => (c.broke18 ? { text: '針が、折れた', col: SEAM } : c.shut18 ? { text: '口がふさがった：今だ！', col: NOW, art: 'bigstar' } : c.gasp18 ? { text: c.hold18 != null ? 'このまま、こらえよう' : '次の番、引き裂かれる！', col: c.hold18 != null ? WIND : BAD } : { text: `ぬい目 ${c.seam18}／${c.need18}`, col: SEAM }),
    state: (c, me) => `${c.shut18 ? 'shut' : c.gasp18 ? 'gasp' : ''}${c.hold18 == null ? '' : same(c.hold18, me) ? 'me' : 'other'}`,
    note: (c) => `${c.shut18}|${c.gasp18}|${c.hold18}|${c.seam18 >= 5}`,
    items: (c, me, scene) => {
      const mine = same(c.hold18, me), t = c.hold18 != null && !mine;
      const it = [mine ? item('手を放す', C18_LETGO, '押さえるのを、やめる') : t ? item('代わる', C18_SWAP, '押さえている人と交代') : item('押さえる', C18_HOLD, '帆のふちを、押さえ続ける')];
      if (c.shut18) return { items: it, info: '口が、ふさがった。今、大きな技だ！' };
      if (c.gasp18) return { items: it, info: mine ? 'あなたがいる。このまま、こらえよう。' : t ? `${nameOf(scene, c.hold18)}がいる。このまま、こらえよう。` : '次の番、引き裂きに来る！だれかが、押さえていれば防げる。' };
      if (mine) return { items: it, info: '続けるほど、早くぬえる。風も、強くなる。' };
      if (c.seam18 >= 5) return { items: it, info: 'ぬい目が、増えて来た。攻撃が、効きやすい！' };
      if (t) return { items: it, info: `${nameOf(scene, c.hold18)}が、押さえている。苦しそうなら、「代わる」だ。` };
      return { items: it, info: '今は、ハルカが押さえている。「押さえる」と、早くぬえる。' };
    },
    say: (ev, warn, good) => {
      if (ev.c18rShut) return good('ぬい目が、そろった！今だ！');
      if (ev.c18rRip) return ev.c18rRip.hold != null ? good('ぬい目は、ほどけない！') : ev.c18rRip.n ? warn(`ぬい目が、${ev.c18rRip.n}つほどけた！`, 'wind') : warn('帆が、引き裂かれた！', 'wind');
      if (ev.c18rGasp) return warn(ev.c18rGasp.hold != null ? '引き裂きに来る！こらえろ' : '引き裂きに来る！押さえろ', 'wind');
      if (ev.c18rTear) return warn('別の所が、裂けた', 'wind');
      return false;
    },
    down: '裂け目が、閉じた',
  },
};

// 人の まどの しるし
const tag = (k, text, bg, ring = '') => `.b-mem.${k}::after { content: ${text}; background: ${bg}; }${ring ? `\n.b-mem.${k} { box-shadow: 0 0 0 2px ${ring} inset; }` : ''}`;
const ALL = ['c18-lamp', 'c18-prev', 'c18-ate', 'c18-hold', 'c18-brace'];
export const CSS18C = `${ALL.map((k) => `.b-mem.${k}::after`).join(', ')} { position: absolute; right: 46px; top: -5px; padding: 0 6px; border-radius: 8px; font-size: 11px; font-weight: 700; line-height: 17px; color: #fff; z-index: 3; pointer-events: none; }
${[tag('c18-lamp', "'灯'", '#8c5c10', '#f0c060'), tag('c18-prev', "'灯は休み'", '#4c4470'), tag('c18-ate', "'灯なし：' attr(data-c18v)", '#343c4c'), tag('c18-hold', "'押さえ' attr(data-c18v)", '#5c4c38', '#e8dcc0'), tag('c18-brace', "'こらえる！'", '#34607c', '#a8d8f0')].join('\n')}`;
export const MARKS18C = ALL;
export const LAMPS18C = {
  hikui: [(c) => `${c.lamp18}|${c.prev18}|${c.solo18}|${JSON.stringify(c.ate18 || {})}`, (c, k, box) => { const n = c.ate18?.[k]; if (n) box?.setAttribute?.('data-c18v', `あと${n}`); return { 'c18-lamp': same(c.lamp18, k), 'c18-ate': !!n, 'c18-prev': !n && !c.solo18 && same(c.prev18, k) }; }],
  hokorobi: [(c) => `${c.hold18}|${c.streak18}|${c.gasp18}`, (c, k, box) => { const m = same(c.hold18, k); if (m) box?.setAttribute?.('data-c18v', c.streak18 ? `${c.streak18}回` : ''); return { 'c18-brace': m && !!c.gasp18, 'c18-hold': m && !c.gasp18 }; }],
};

// ───────────── 床の 絵 ─────────────
// H: { faceOf, label, portrait }（battle-c18.js の 道具）
function row(scene, x, c, cx, py, h, base, H, each) {
  const list = (scene.allies?.() || []).filter((a) => a.kind !== 'guest'), up = H.portrait(), me = scene.myActor?.id ?? scene.myActor;
  const y = py + h + (up ? -3 : 8), gap = Math.min(up ? 44 : 50, 190 / Math.max(1, list.length - 1 || 1)), S = up ? 32 : 28;
  list.forEach((a, i) => {
    const px = cx + (i - (list.length - 1) / 2) * gap, img = H.faceOf(a), HH = S * (a.mon ? 0.9 : 1), W = (img.width / img.height) * HH, dx = each.lean?.(a, i) || 0;
    x.save();
    x.globalAlpha = base * 0.3; x.fillStyle = '#081018'; x.beginPath(); x.ellipse(px, y, W * 0.4, 3, 0, 0, 7); x.fill();
    x.globalAlpha = base * (a.alive ? 1 : 0.35); x.imageSmoothingEnabled = true;
    x.drawImage(img, px - W / 2 + dx, y - HH, W, HH);
    if (same(a.id, me)) { x.globalAlpha = base; x.fillStyle = '#ffe9a0'; x.beginPath(); x.moveTo(px - 4, y + 5); x.lineTo(px + 4, y + 5); x.lineTo(px, y + 1); x.fill(); }
    x.restore();
    each.over?.(a, i, px, y - HH, HH);
  });
  return y;
}
export function lamps18(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0;
  row(scene, x, c, cx, py, h, base, H, {
    over: (a, i, px, top) => {
      if (!a.alive) return;
      const up = same(c.lamp18, a.id), n = c.ate18?.[a.id], q = top - (up ? 20 : 9) + Math.sin(t / 700 + i * 2) * (up ? 1.4 : 0.6);
      if (up) { const g = x.createRadialGradient(px, q, 1, px, q, 26); g.addColorStop(0, 'rgba(255,216,130,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)'); x.save(); x.globalAlpha = base; x.fillStyle = g; x.fillRect(px - 26, q - 26, 52, 52); x.restore(); }
      P(x, n ? 'm18kieta' : 'm18akari', px, q, up ? 24 : 16, { a: base * (n ? 0.9 : up ? 1 : 0.8) });
      if (n) H.label(x, `あと${n}`, px, q - 13, base, '#c4ccdc', 10);
      else if (!up && !c.solo18 && same(c.prev18, a.id)) H.label(x, '休み', px, q - 13, base, '#dcd0ff', 10);
    },
  });
}
export function seams18(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0;
  const y = row(scene, x, c, cx, py, h, base, H, {
    lean: (a, i) => (same(c.hold18, a.id) ? Math.sin(t / (c.gasp18 ? 170 : 420) + i) * 0.7 : 0),
    over: (a, i, px, top, HH) => {
      if (!same(c.hold18, a.id)) return;
      P(x, 'm18fuchi', px, top + HH * 0.36, 30, { a: base });
      H.label(x, c.gasp18 ? 'こらえる！' : `押さえ${c.streak18 ? ` ${c.streak18}回` : ''}`, px, top - 8, base, '#ffe9b8', 10);
    },
  });
  // ぬい目の 列: ぬえた 所は 白い ×の 糸・まだは 丸い 穴
  const N = c.need18 || 8, up = H.portrait(), gap = up ? 17 : 19, sy = y - (up ? 62 : 56);
  x.save(); x.lineCap = 'round';
  x.globalAlpha = base * 0.72; x.fillStyle = '#20242c'; x.beginPath(); x.roundRect ? x.roundRect(cx - (N * gap) / 2 - 6, sy - 9, N * gap + 12, 18, 9) : x.rect(cx - (N * gap) / 2 - 6, sy - 9, N * gap + 12, 18); x.fill();
  for (let i = 0; i < N; i++) {
    const px = cx + (i - (N - 1) / 2) * gap, on = i < c.seam18;
    x.globalAlpha = base;
    if (on) { for (const [l, col] of [[4.6, '#5c4c38'], [2.4, '#fff6e0']]) { x.strokeStyle = col; x.lineWidth = l; x.beginPath(); x.moveTo(px - 4.4, sy - 4.4); x.lineTo(px + 4.4, sy + 4.4); x.moveTo(px + 4.4, sy - 4.4); x.lineTo(px - 4.4, sy + 4.4); x.stroke(); } } else { x.strokeStyle = '#a8b0bc'; x.lineWidth = 1.4; x.beginPath(); x.arc(px, sy, 3.2, 0, 7); x.stroke(); }
  }
  x.restore();
}
