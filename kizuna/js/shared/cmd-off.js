// 第71回: 「オートで 使わない 技」と「命令の 一覧に 出さない 技」を 分けた（家族の ねがい。docs/plan-r69-skill-menu.md）
//   char.autoOff … オート（主人公の オート・仲間の 作戦）で AIが 使わない 技（ai.js）
//   char.cmdOff  … 自分で 命令する とき（主人公・「めいれいさせろ」の 仲間）に 戦いの 技の 一覧に 出さない 技（client/battle.js の openCommand）
//   どちらも 技の id の 配列。同じ 名前の 技（大神官と 大賢者の ザオリク など）は いっしょに 入れる。フィールドで 使う 一覧は かわらない
//
// 第118回 R2（M4。家族の 答え）: 2つを 1つの「使わない 技」に まとめた。オフ ＝ オートでも 自分で 選ぶ 時も 出ない。
//   データの キー（autoOff・cmdOff）は のこし、いつも 同じ 中み に する（setOffList）。
//   前の セーブは、どちらかで オフ だった 技を オフに する（offList ＝ 2つを あわせた もの。ロードの 時に migrateCmdOff で そろえる）。
//   docs/plan-r118-trim.md
import { ABILITIES } from './data/abilities.js?v=b640d92fe16f';

const ids = (x) => (Array.isArray(x) ? x.filter((id) => typeof id === 'string') : []);

// 第118回 R2: 今の「使わない 技」（autoOff と cmdOff を あわせた もの。同じ じゅん・だぶり なし）
export function offList(char) {
  if (!char) return [];
  return [...new Set([...ids(char.autoOff), ...ids(char.cmdOff)])];
}

// 前の 名前（命令の 一覧に 出さない 技）。第118回 R2 から「使わない 技」と 同じ
export function cmdOffList(char) {
  return offList(char);
}

// 第118回 R2: 「使わない 技」を 2つの キーに 同じ 中みで 入れる（autoOff は 空なら 消す・cmdOff は 空でも 配列で のこす）
export function setOffList(char, list) {
  if (!char || typeof char !== 'object') return char;
  const l = ids(list);
  char.cmdOff = l.slice();
  if (l.length) char.autoOff = l.slice();
  else delete char.autoOff;
  return char;
}

// 2つの キーが ちがう 人を そろえる（どちらかで オフの 技は オフ）。かえた ときは true
//   どちらも 空の 人は なにも しない
export function migrateCmdOff(char) {
  if (!char || typeof char !== 'object') return false;
  const u = offList(char);
  if (!u.length) return false;
  const same = (x) => Array.isArray(x) && x.length === u.length && ids(x).length === u.length && new Set(x).size === u.length && x.every((id) => u.includes(id));
  if (same(char.autoOff) && same(char.cmdOff)) return false;
  setOffList(char, u);
  return true;
}

// かえる 前に（サーバーの autoSkill・cmdSkill・戦いの 中の 切りかえ）: 2つを そろえる
export function fixCmdOff(char) {
  if (char && typeof char === 'object') setOffList(char, offList(char));
  return char;
}

// 自分・仲間（馬車・あずかり所も）の ぶん まとめて
export function migrateCmdOffAll(c) {
  if (!c) return;
  migrateCmdOff(c);
  for (const e of [...(Array.isArray(c.companions) ? c.companions : []), ...(Array.isArray(c.storage) ? c.storage : [])]) migrateCmdOff(e?.char);
}

// list の 技と、同じ 名前の 技（abilities の 中から）を ぜんぶ（autoOffFor・cmdOffFor）
export function sameNameOff(list, abilities) {
  if (!Array.isArray(list) || !list.length) return [];
  const names = new Set(list.map((id) => ABILITIES[id]?.name).filter(Boolean));
  return (abilities || []).filter((id) => list.includes(id) || names.has(ABILITIES[id]?.name));
}

// メニューの 切りかえ（サーバーの autoSkill・cmdSkill）。cur: 今の 配列 / learned: 覚えている 技 / op: 'on'（使う・出す）・'off'・'all'（全部 もどす）
//   第111回 A班: 'onMany'・'offMany' … list の 技を まとめて（作戦の 技の 画面の「全部使う・全部使わない」。今 見えて いる タブの 技）
//   もどりち: あたらしい 配列（だめな ときは null）
export const OFF_MANY_MAX = 600;
export function toggleOffList(cur, learned, op, id, list = null) {
  const off = new Set(ids(cur));
  // 同じ 名前の 技は いっしょに（第41回）
  const flip = (k, on) => {
    for (const x of learned.filter((y) => ABILITIES[y]?.name === ABILITIES[k].name)) {
      if (on) off.delete(x);
      else off.add(x);
    }
  };
  if (op === 'all') off.clear();
  else if (op === 'onMany' || op === 'offMany') {
    if (!Array.isArray(list) || !list.length || list.length > OFF_MANY_MAX) return null;
    const ks = [...new Set(list.map((x) => String(x || '')))].filter((k) => ABILITIES[k] && learned.includes(k));
    if (!ks.length) return null;
    for (const k of ks) flip(k, op === 'onMany');
  } else {
    if (op !== 'on' && op !== 'off') return null;
    const k = String(id || '');
    if (!ABILITIES[k] || !learned.includes(k)) return null;
    flip(k, op === 'on');
  }
  // 第111回 A班: 全部使わない（全部出さない）でも 入る ように 200 → OFF_MANY_MAX
  return [...off].filter((x) => ABILITIES[x]).slice(0, OFF_MANY_MAX);
}
