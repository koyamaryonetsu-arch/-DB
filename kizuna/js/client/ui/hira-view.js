// 第107回: ひらめき技の 見せ方（メニューの「呪文・技」の「ひらめき」の タブ。docs/plan-r107-grid.md）
//   3つの 段で 名前と 条件の 文字の 色を 分ける:
//     got  … ひらめいた（今までどおり。みどりの 札）
//     near … もうすぐ（回数が ぜんぶ たりて、使えば ひらめく かも）。金色の 文字＋「もうすぐ！」の 札
//     grow … 回数を 重ねる 必要が ある。名前は うすい 色。条件は 1つずつ
//            たりた（ok）… みどり・あと少し（half。半分 いじょう）… 金色・まだ（low。半分 より 少ない）… うすい 白。
//            たりない 物は「あと○回」も 出す
//   画面に よらない（node の テストでも 読める）。CSS は 下の HIRA_CSS（menu.js が 入れる）
import { HIRAMEKI } from '../../shared/data/hirameki.js?v=739a40ff9572';
import { hiraProgress } from '../../shared/stats.js?v=739a40ff9572';
import { abilityFor } from '../../shared/ability-label.js?v=739a40ff9572';

const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// 段（known … 覚えた 技の Set）
export function hiraTier(c, id, known) {
  if (known.has(id)) return 'got';
  return hiraProgress(c, id) >= 1 ? 'near' : 'grow';
}

// 1回 ぶんの 条件の ようす（have/need。たりた・半分 いじょう・まだ）
export function hiraReqState(have, need) {
  if (have >= need) return 'ok';
  return have * 2 >= need ? 'half' : 'low';
}

// 条件（もとに なる 技と 回数）の ならび: [{ k, name, seen, have, need, st, left }]
//   seen … 名前を 出して よいか（ふつうの 攻撃・覚えた 技・1回でも 使った 技）。出さない 時は「？？？」で 回数も「?」
export function hiraReqs(c, id, known) {
  const use = c?.skillUse || {};
  return Object.entries(HIRAMEKI[id]?.from || {}).map(([k, n]) => {
    const seen = k === '@atk' || known.has(k) || use[k] > 0;
    const name = k === '@atk' ? 'ふつうの攻撃' : seen ? abilityFor(k, c)?.name || '？？？' : '？？？';
    const have = Math.min(use[k] || 0, n);
    return { k, name, seen, have, need: n, st: hiraReqState(have, n), left: Math.max(0, n - have) };
  });
}

// 条件の 文（例「大地斬 6/10回（あと4回）」）。tier … 段（ひらめいた・もうすぐ は「あと」を 出さない）
export function hiraReqText(r, tier) {
  const cnt = `${r.name} ${r.seen ? r.have : '?'}/${r.need}回`;
  return tier === 'grow' && r.seen && r.left > 0 ? `${cnt}（あと${r.left}回）` : cnt;
}

// 1行の 中み（ListMenu の html）と 行の クラス
//   whoText … 掛け合わせ技の ひとこと・brief … ひらめいた 技の みじかい せつめい
export function hiraRow(c, id, known, { whoText = '', brief = '' } = {}) {
  const a = abilityFor(id, c);
  const tier = hiraTier(c, id, known);
  const reqs = hiraReqs(c, id, known);
  const tag = tier === 'got' ? '<span class="tag good">ひらめいた</span>' : tier === 'near' ? '<span class="tag gold">もうすぐ！</span>' : '';
  // 条件: ひらめいた … 今までどおり（色なし）・もうすぐ … ぜんぶ 金色・重ねる … 1つずつ（たりた・あと少し・まだ）
  const q = reqs.map((r) => `<span class="hq${tier === 'grow' ? ` hq-${r.st}` : ''}">${esc(hiraReqText(r, tier))}</span>`).join('　');
  return {
    tier,
    reqs,
    cls: `hira-${tier}${tier === 'got' ? '' : ' locked'}`,
    html: `<span class="nm">${tier === 'got' ? esc(a.name) : '？？？？'}</span>${tag}<span class="ln hira-q">${q}</span>${whoText ? `<span class="ln gold">${esc(whoText)}</span>` : ''}${tier === 'got' && brief ? `<span class="ln muted">${esc(brief)}</span>` : ''}`,
  };
}

// 色の 見方（一らんの 上に 1行）
export const HIRA_LEGEND_HTML = '<span>色の見方：<span class="hl-near">金色</span>…もうすぐひらめく</span>　<span><span class="hl-grow">うすい色</span>…もっと使う</span>　<span>（回数の<span class="hq-ok">みどり</span>…たりた・<span class="hq-half">金色</span>…半分こえた）</span>';

// 暗い まどで 読める 色（テーマの 色: --good・--accent・--muted）
export const HIRA_CSS = `
.menu .item.sk-row.locked.hira-near .nm, .combo-row.hira-near .nm { color: var(--accent); }
.menu .item.sk-row.locked.hira-near .hq, .combo-row.hira-near .hq { color: var(--accent); }
.menu .item.sk-row.locked.hira-grow .nm, .combo-row.hira-grow .nm { color: var(--muted); }
.menu .item.sk-row .hira-q .hq, .combo-row .hira-q .hq { white-space: nowrap; }
.hq-ok { color: var(--good); }
.hq-half { color: var(--accent); }
.hq-low { color: rgba(255, 255, 255, 0.58); }
.hira-legend { font-size: 0.74em; color: #d8d6ee; margin: 0.1em 0 0.3em; line-height: 1.4; }
.hira-legend span { white-space: nowrap; }
.hira-legend .hl-near { color: var(--accent); }
.hira-legend .hl-grow { color: var(--muted); text-decoration: underline dotted; }
`;
