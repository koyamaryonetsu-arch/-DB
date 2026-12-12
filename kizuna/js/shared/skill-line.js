// 第114回 A1班: 技の 系れつ（メラ → メラミ → メラゾーマ → メラガイアー など）
//   お気に入りで「上の 技を 覚えたら、同じ 系れつの 下の 技を 入れかえる」・おすすめで「系れつの いちばん 上だけ」に 使う
//   （docs/plan-r114-skills-kanji.md の A1・「A1班の 実装メモ」）
//
// 技の データには「系れつ」の 項目が ない ので、今の データから 決める。
//   上の 技（h）が 下の 技（l）の 上位（skillSupersedes(h, l)）なのは、つぎを ぜんぶ みたす 時:
//   1. どちらも ダメージ・回復の 量が ある 技（skill-sort.js の skillStdPower > 0）で、h の ほうが 大きい
//   2. 呪文／特技・相手（1体・グループ・全体・味方 など）・効果の 種類（type）・属性・stat が 同じ
//      （いくつも 効果の ある 技〈multi〉・ランダムの 技〈random〉は 入れない）
//   3. l の とくべつな 効果（種族特効・デバフ・会心 など。数の 大きさは 見ない）を h も ぜんぶ もつ（h が 上位ごかん）
//   4. 職業が つながる（h の 職業が l の 職業と 同じか、l の 職業から 進んだ 職業。jobAncestry）
//   5. 名前（かな）が にている（どちらかが もう 一方を ふくむ・頭の 2文字 いじょうが 同じ）
//      例: めら・めらみ・めらぞーま／ほいみ・べほいみ／べほいみ・べほま／ざおらる・ざおりく
//   5. が ない と「大地斬 → ゴムゴムのバズーカ」の ような ちがう 技まで 入れかわる ので、名前で しぼる。
//   ヒャド（1体）→ ヒャダルコ（グループ）の ように 相手が かわる 技は 同じ 系れつに しない（使い道が ちがう）。
//   強くする・弱くする だけの 技（スクルト など）は 量で くらべられない ので 入れない。
import { ABILITIES } from './data/abilities.js?v=fe13f94bb44c';
import { JOBS, jobAncestry } from './data/jobs.js?v=fe13f94bb44c';
import { skillStdPower } from './skill-sort.js?v=fe13f94bb44c';

// 大きさ だけの 項目（同じ 系れつで 上の 技が かえる 数）
const SIZE_KEYS = new Set(['base', 'mult', 'acc', 'thr', 'critBonus', 'dur', 'chance', 'hpRatio', 'add', 'hits', 'turns']);

// とくべつな 効果の しるし（{ vsRace: { slime: 1.4 } } → 'vsRace'・'vsRace.slime'。文字の 値は 値まで）
function featsOf(e, pre = '', out = new Set()) {
  for (const [k, v] of Object.entries(e || {})) {
    // 第117回 S班: 型・場面の しるし（idn。技ごとに key が ちがう）は 見ない（系れつは 今までの 効果で 決める）
    if (k === 'type' || k === 'element' || k === 'idn' || SIZE_KEYS.has(k)) continue;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out.add(pre + k);
      featsOf(v, `${pre}${k}.`, out);
    } else if (typeof v === 'string') out.add(`${pre}${k}=${v}`);
    else if (Array.isArray(v)) out.add(`${pre}${k}=${v.join('/')}`);
    else if (v) out.add(pre + k);
  }
  return out;
}

// 名前（かな）が にているか
function nameNear(l, h) {
  if (!l || !h) return false;
  if ((l.length >= 2 && h.includes(l)) || (h.length >= 2 && l.includes(h))) return true;
  let i = 0;
  while (i < l.length && l[i] === h[i]) i++;
  return i >= 2;
}

let ROWS = null;
function build() {
  // 職業の ない 技（ひらめき・ほかの 職業でも 覚える 技）は 覚える 職業（JOBS の learn）
  const learners = {};
  for (const j of Object.values(JOBS)) for (const [, id] of j.learn || []) (learners[id] || (learners[id] = new Set())).add(j.id);
  const rows = new Map();
  for (const [id, a] of Object.entries(ABILITIES)) {
    if (!a?.effect || a.kind === 'monster' || a.kind === 'bond') continue;
    const e = a.effect;
    if (e.type === 'multi' || e.type === 'random') continue;
    const pow = skillStdPower(id);
    if (!(pow > 0)) continue;
    const sec = a.kind === 'spell' || a.spellLike ? 'spell' : 'skill';
    rows.set(id, {
      key: [sec, a.target, e.type, e.element || '', e.stat || ''].join('|'),
      pow,
      feats: featsOf(e),
      jobs: a.job ? [a.job] : [...(learners[id] || [])],
      kana: a.kana || a.name || '',
    });
  }
  return rows;
}
function rowOf(id) {
  if (!ROWS) ROWS = build();
  return ROWS.get(id) || null;
}

// h が l の 上位（同じ 系れつで 上）か
export function skillSupersedes(h, l) {
  if (h === l) return false;
  const H = rowOf(h), L = rowOf(l);
  if (!H || !L || H.key !== L.key || !(H.pow > L.pow)) return false;
  for (const f of L.feats) if (!H.feats.has(f)) return false;
  if (!H.jobs.some((hj) => L.jobs.some((lj) => jobAncestry(hj).has(lj)))) return false;
  return nameNear(L.kana, H.kana);
}

// 同じ 系れつか（どちらかが 上位）
export function sameSkillLine(x, y) {
  return skillSupersedes(x, y) || skillSupersedes(y, x);
}

// ids の うち、ids の 中に 上位の 技が ない 物（系れつの いちばん 上）。ならびは そのまま
export function lineTops(ids) {
  const list = Array.isArray(ids) ? ids : [];
  return list.filter((l) => !list.some((h) => skillSupersedes(h, l)));
}
