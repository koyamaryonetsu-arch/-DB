// 第85回 A班: スレイヤーズの 系統の 戦いの 画面（shared/battle-r85a.js の 次の 呪文を 強く する 力・ギガ・スレイブ）
//   ・r85aMarks … 仲間の まどの 小さな 札「呪文↑3」（次の 呪文が 強く なる。数は のこりの 行動の 回数。金色）。battle-buffs.js の unitMarks。家族 みんなの 画面に 出る（pub の r85aChant）
//   ・r85aPresent … 力を ためた（札が 金色に 光る）・大きな呪文を うった（ギガ・スレイブは 画面が 黒く ゆれる）
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（battle-buffs.js と おなじ やりかた）

export const CHANT_COLOR = '#ffd36a';
const CSS = `
.b-mem .sts .bm.ch85 { color: ${CHANT_COLOR}; background: rgba(40, 24, 0, 0.6); font-weight: bold; }
`;
if (typeof document !== 'undefined' && !document.getElementById('r85a-chant-css')) {
  const s = document.createElement('style');
  s.id = 'r85a-chant-css';
  s.textContent = CSS;
  document.head.append(s);
}

// 1人ぶんの 札（a … pub）。{ text, cls }
export function r85aMarks(a) {
  if (!a?.alive || !(a.r85aChant > 0)) return [];
  return [{ text: `呪文↑${a.r85aChant}`, cls: 'ch85' }];
}

// 行動の えんしゅつ（client/battle.js の 行動の ところから）
export function r85aPresent(view, ev) {
  if (ev.r85aChant) view.glowStatus(ev.r85aChant, CHANT_COLOR);
  if (ev.r85aGiga) view.banner(`ギガ・スレイブ！（MP${ev.r85aGiga.used}）`, 'combo');
}
