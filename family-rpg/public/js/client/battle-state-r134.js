// 第134回 B1: 次の 行動に 効く 状態の 札（shared/battle-state-r134.js の stateR134Pub。docs/plan-r118-trim.md の「R134 メモ」）
//   仲間の まど（.b-mem .sts）と 敵の 足もと（キャンバス。battle-buffs.js の drawEnemyMarks）に、バフの 札と 同じ 形で 出す
//   分身3 … 分身の術（かわしやすい。数は のこりの 行動）  分身×4 … 影分身（人数）
//   反撃 … 反撃の構え  前触れ・呪文 … 敵の 大技・呪文の 前ぶれ（呪文は となえる 呪文だけ）  ため2倍 … 力ため（札は battle-ki.js の kiMarks。敵の ぶんも pub した）
//   バリア120・剣気3・二重2・先読み（読まれた 敵）
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）
const CSS = `
.b-mem .sts .bm.bs { color: #b8f0ff; background: rgba(40, 140, 200, 0.22); }
.b-mem .sts .bm.cn { color: #ffb070; background: rgba(160, 70, 0, 0.3); }
`;
if (typeof document !== 'undefined' && !document.getElementById('r134-state-css')) {
  const s = document.createElement('style');
  s.id = 'r134-state-css';
  s.textContent = CSS;
  document.head.append(s);
}

// キャンバスの 札の 色（[うら, 字]。battle-buffs.js の COLORS に 足す）
export const R134_COLORS = { bs: ['#08283a', '#b8f0ff'], cn: ['#3a1a04', '#ffb070'], tg: ['#3a0606', '#ff8a8a'], chg: ['#3a1a04', '#ffb070'] };

// 分身の術の 間は「かいひ↑」の 札の かわりに「分身」
export const hidesEva = (a) => !!a?.bunshin;

// 1人ぶんの 札（a … pub）。{ text, cls }
export function stateMarks(a) {
  const out = [];
  if (!a?.alive) return out;
  if (a.bunshin) out.push({ text: `分身${a.bunshin < 9 ? a.bunshin : ''}`, cls: 'bs' });
  if (a.clones?.n > 0) out.push({ text: `分身×${a.clones.n}`, cls: 'bs' });
  // 反撃の構え（ほかの 構え〈ばくりゅうは・飛竜しょう天は〉は それぞれの 札）
  if (a.stance === 'counter') out.push({ text: '反撃', cls: 'cn' });
  if (a.side === 'enemy' && a.telegraph) out.push({ text: a.chantSpell && a.chant !== null && a.chant !== undefined ? '呪文' : '前触れ', cls: 'tg' });
  if (a.barrierN > 0) out.push({ text: `バリア${a.barrierN}`, cls: 'cv' });
  if (a.kenkiN > 0) out.push({ text: `剣気${a.kenkiN}`, cls: 'up' });
  if (a.twinN > 0) out.push({ text: `二重${a.twinN}`, cls: 'up' });
  if (a.yomiOn) out.push({ text: '先読み', cls: 'dn' });
  return out;
}
