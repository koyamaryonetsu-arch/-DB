// 第119回 R7: 戦いの 技の 一覧で「もうすぐ ひらめきそうな 技」を 黄色の 文字に（docs/plan-r118-trim.md の R7の 実装メモ）
//   もうすぐ … メニューの ひらめきの「もうすぐ！」（第107回 client/ui/hira-view.js の hiraTier の near）と 同じ きまり:
//     まだ 覚えて いない ひらめき技で、もとに なる 技の 回数が ぜんぶ たりた（hiraRatio ≧ 1。hiraProgress ≧ 1）
//   どの ひらめき技を 見るかは 戦いで 本当に ひらめける 物（battle.js の rollHirameki と 同じ: hiraAllowed・ぶきが 合う）
//   その ひらめき技の もとに なる 技（from の キー）が「ひらめきそうな 技」。普通の 攻撃は '@atk'
//   サーバーの pub（battle.js）が { id, req: [[もとの 技, 回数, いる 回数], …] } の ならびを おくり、画面（client/battle.js）が 色と 説明の 1行に 使う
import { HIRAMEKI, hiraRatio } from './data/hirameki.js?v=a0bfb042960f';
import { ABILITIES } from './data/abilities.js?v=a0bfb042960f';
import { hiraAllowed, weaponOk } from './stats.js?v=a0bfb042960f';

export const HIRA_SOON_TEXT = 'もうすぐひらめきそう！';

// 戦いの 味方（use … 技を 使った 回数・abilities・penChar・weaponCat）。もうすぐの ひらめき技の ならび
export function hiraSoonList(c) {
  if (!c || !c.use || c.mon || !c.penChar?.job) return [];
  const known = new Set(c.abilities || []);
  const out = [];
  for (const [id, h] of Object.entries(HIRAMEKI)) {
    if (known.has(id)) continue;
    const a = ABILITIES[id];
    if (!a || !hiraAllowed(c.penChar, id)) continue;
    if (a.weapon && !weaponOk(a, c.weaponCat)) continue;
    if (!(hiraRatio(c.use, h.from) >= 1)) continue;
    out.push({ id, req: Object.entries(h.from).map(([k, n]) => [k, Math.min(c.use[k] || 0, n), n]) });
  }
  return out;
}

// pub で 毎回 数えないよう、回数・覚えた 技・職業・ぶきが かわらない 間は 前の 答え（c._hs）
export function hiraSoonOf(c) {
  if (!c || c.side !== 'ally') return [];
  const key = `${c.useN || 0}|${(c.abilities || []).length}|${c.penChar?.job || ''}|${c.weaponCat || ''}|${c.mon ? 1 : 0}|${c.use ? 1 : 0}`;
  if (c._hs?.key !== key) c._hs = { key, list: hiraSoonList(c) };
  return c._hs.list;
}

// ひらめきそうな 技（もとの 技の キー）の Set
export function hiraSoonKeys(list) {
  const s = new Set();
  for (const x of list || []) for (const [k] of x.req || []) s.add(k);
  return s;
}

// 説明の まどの 1行（メニューと 同じ 形「メラ 10/10回」。ひらめき技が いくつか ある 時は「／」で 分ける）
//   nameOf … もとの 技の 名前（男の子むけの 名前 など）。'@atk' は「普通の攻撃」
export function hiraSoonLine(list, key, nameOf = (k) => ABILITIES[k]?.name) {
  const hit = (list || []).filter((x) => (x.req || []).some(([k]) => k === key));
  if (!hit.length) return '';
  const q = hit.map((x) => x.req.map(([k, have, need]) => `${k === '@atk' ? '普通の攻撃' : nameOf(k) || '？？？'} ${have}/${need}回`).join('・')).join('／');
  return `${HIRA_SOON_TEXT}（${q}）`;
}
