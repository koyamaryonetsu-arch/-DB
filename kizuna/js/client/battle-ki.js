// 第119回 R8: ためた 気・力ためを 戦いの 画面に 出す（shared/battle-ki.js の kiPub）
//   ・kiMarks … 仲間の まどの 小さな 札「気●●○」（ためた 数／上限。1つも ない 時は 出さない）・「ため2倍」（気を高める など。次の 攻撃が 強い）
//     battle-buffs.js の unitMarks（バフの 札と 同じ 所。スマホでも 同じ まどに 出る）
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）
import { KI_MAX } from '../shared/data/ki-r119.js?v=101ae38dcea4';

const CSS = `
.b-mem .sts .bm.ki { color: #ffd23a; background: rgba(120, 80, 0, 0.35); font-weight: bold; letter-spacing: -0.05em; }
.b-mem .sts .bm.chg { color: #ffb070; background: rgba(140, 60, 0, 0.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r119-ki-css')) {
  const s = document.createElement('style');
  s.id = 'r119-ki-css';
  s.textContent = CSS;
  document.head.append(s);
}

// 「気●●○」（n … ためた 数）
export const kiText = (n, max = KI_MAX) => `気${'●'.repeat(Math.max(0, Math.min(max, n)))}${'○'.repeat(Math.max(0, max - Math.max(0, Math.min(max, n))))}`;

// 1人ぶんの 札（a … pub）。{ text, cls }
export function kiMarks(a) {
  const out = [];
  if (!a?.alive) return out;
  if (a.ki > 0) out.push({ text: kiText(a.ki), cls: 'ki' });
  if (a.chargeX > 1) out.push({ text: `ため${a.chargeX}倍`, cls: 'chg' });
  return out;
}
