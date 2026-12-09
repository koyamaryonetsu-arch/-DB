// 第71回 E: メニューの「覚えた技」の 見方（家族の ねがい「一覧だと見づらすぎる」。docs/plan-r69-skill-menu.md）
//   種類ごとの タブ: 呪文・特技 に わけて、その 中を 戦いの 技えらびと おなじ 種類（今の職業・攻撃1体・攻撃全体・回復・強くする・弱くする・そのほか）
//   中は 弱い じゅん（shared/skill-sort.js）。空の タブは 出さない。タブは L・R（Q・E）で じゅんに かえる
//   使う 所: client/ui/menu.js の skillsView（呪文・技の 覚えた技）と skillOffView（作戦の 使う技を選ぶ）
// 第119回 R6・R9（家族の 声「職業はいらない」）: 「職業で見る」（learnedJobTabs・LEARN_VIEWS）は 呪文・技・作戦の どちらの 画面からも なくし、ここからも けした
// ここは 画面に よらない きまり（テスト: test/skill-menu-r71.test.js）
import { skillTabs } from './skill-tabs.js?v=6d15d4f21285';
import { sortByStdPower, favSection } from './skill-sort.js?v=6d15d4f21285';

export const LEARN_SECS = [['spell', '呪文'], ['skill', '特技']];

// 種類の タブ: [{ key: 'spell:one', sec: 'spell', id, label, title, ids }]。呪文の タブが 先、つぎに 特技
//   abs: id → 技（男の子むけの 名前 など）。job: 今の 職業（「今の職業」の タブ）。★お気に入りの タブは 出さない（「お気に入り」の タブが ある）
export function learnedKindTabs(ids, { abs, job } = {}) {
  const sorted = sortByStdPower(ids);
  const secOf = (id) => favSection(abs(id)) || 'skill';
  return LEARN_SECS.flatMap(([k]) => skillTabs(sorted.filter((id) => secOf(id) === k), { abs, job })
    .filter((t) => t.id !== 'fav')
    .map((t) => ({ ...t, sec: k, key: `${k}:${t.id}` })));
}

// 前に 見た タブ（なければ 1つめ）。kind の 見方で 前の タブが ない ときは おなじ 呪文・特技の 1つめ
export function pickLearnTab(tabs, last) {
  if (!tabs.length) return null;
  const hit = tabs.find((t) => t.key === last);
  if (hit) return hit;
  const sec = String(last || '').split(':')[0];
  return tabs.find((t) => t.sec && t.sec === sec) || tabs[0];
}

// L・R: となりの タブ（はしから はしへ まわる）
export function nextLearnTab(tabs, key, d) {
  if (!tabs.length) return null;
  const i = Math.max(0, tabs.findIndex((t) => t.key === key));
  return tabs[(i + d + tabs.length) % tabs.length];
}
