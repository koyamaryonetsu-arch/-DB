// 第38回 C: 戦いの 画面の バフ・デバフ・じわじわ回復の しるし（だれに 何が かかっているか・あと 何回か）
//   ・仲間の まど（.b-mem .sts）… 「攻↑3」「守↓↓2」「回復4」「かばう2」の 小さな 札（ui/info.js の buffMarks）
//   ・敵 … すがたの 足もとに 小さな 札（キャンバスに かく。数が 多い ときは 入るだけ ＋「…」）
//   数は のこりの 行動の 回数（かかった 人が 行動するたびに 1 へる）。ずっと つづく ものは 数なし
// css/style.css は ほかの 人も かえるので、CSS は ここで 入れる（r35-css.js と おなじ やりかた）
//   .tag.slv … 小さな みどりの 札（作戦・形・玉の「今」など。第118回 R1: 技の Lv の 札は なくした）
import { el } from './ui/dom.js';
import { buffMarks, regenMark, statusNames } from './ui/info.js';
// 第82回 A: ようかい化・大よう化・おすわり・ばくりゅうはの かまえの 札（battle-r82a.js）
import { r82aMarks } from './battle-r82a.js';
// 第82回 B班: 今の 玉・きょだい化・雷神の守りの 札（battle-r82b.js）
import { r82bMarks } from './battle-r82b.js';
// 第83回 B班: おにの手・かくせい・体をはって守る の 札（battle-r83b.js）
import { r83bMarks } from './battle-r83b.js';
// 第83回 A班: 作戦・先読み・守りの旗・強化ふうじの 札（battle-r83a.js）
import { r83aMarks, paintPlanMarks } from './battle-r83a.js';
// 第84回 B班: 水と お湯の すがた・心の水・よけ・かまえ・いかりの 札（battle-r84b.js）
import { r84bMarks, paintFormMarks } from './battle-r84b.js';
// 第84回 A班: のこりの れい丸・仲間のために・立ち上がった あとの 力の 札（battle-r84a.js）
import { r84aMarks } from './battle-r84a.js';
// 第85回 B班: まどかの けっかい・るいの まぼろしの 札（battle-r85b.js）
import { r85bMarks } from './battle-r85b.js';
// 第85回 A班: となえて いる 札（battle-r85a.js）
import { r85aMarks } from './battle-r85a.js';
// 第86回 A班: ためた力・きずなの力・人とようかいのきずなの 札（battle-r86a.js）
import { r86aMarks } from './battle-r86a.js';
// 第88回 M1班: 天地魔闘の構えの 札（battle-r88m.js）
import { r88mMarks } from './battle-r88m.js';
// 第119回 R8: ためた 気「気●●○」・力ため「ため2倍」の 札（battle-ki.js）
import { kiMarks } from './battle-ki.js';
// 第134回 B1: 分身・反撃・前ぶれ・敵の 力ため・バリア・剣気・二重呪文・先読みの 札（battle-state-r134.js）
import { stateMarks, hidesEva, R134_COLORS } from './battle-state-r134.js';
import { BUFF_MARKS } from '../shared/buff-acts.js';

const CSS = `
.b-mem .sts .bm { display: inline-block; font-size: 0.92em; line-height: 1.15; padding: 0 0.25em; margin: 0 0.2em 0.1em 0; border-radius: 4px; white-space: nowrap; border: 1px solid currentColor; }
.b-mem .sts .bm.up { color: #ffd66b; background: rgba(255, 170, 40, 0.16); }
.b-mem .sts .bm.dn { color: #9ec4ff; background: rgba(80, 120, 255, 0.18); }
.b-mem .sts .bm.rg { color: #8ff0a8; background: rgba(60, 200, 110, 0.16); }
.b-mem .sts .bm.cv { color: #e8c8ff; background: rgba(170, 110, 255, 0.16); }
.b-mem .sts .st { margin-right: 0.3em; }
.menu .tag.slv { color: #8ff0a8; font-size: 0.62em; }
@media (max-aspect-ratio: 1/1) {
  .b-mem .sts .bm { font-size: 0.86em; padding: 0 0.15em; margin-right: 0.12em; }
}
@media (orientation: landscape) and (max-height: 500px) {
  .b-mem .sts .bm { font-size: 0.86em; padding: 0 0.15em; margin-right: 0.12em; }
}
`;
if (typeof document !== 'undefined' && !document.getElementById('r38-buff-css')) {
  const s = document.createElement('style');
  s.id = 'r38-buff-css';
  s.textContent = CSS;
  document.head.append(s);
}

// 1人ぶんの 札（{ text, cls }）。a … pub（buffs・buffLeft・regen・covering・coverLeft）
export function unitMarks(a) {
  // 第134回 B1: 分身の術の 間は「かいひ↑」の かわりに「分身」の 札（stateMarks）
  const evaMk = hidesEva(a) ? BUFF_MARKS.eva : null;
  const out = buffMarks(a.buffs, a.buffLeft).filter((m) => !(evaMk && m.up && m.text.startsWith(evaMk))).map((m) => ({ text: m.text, cls: m.up ? 'up' : 'dn' }));
  if (a.regen) out.push({ text: regenMark(a.regen), cls: 'rg' });
  if (a.covering && a.side === 'ally') out.push({ text: `かばう${Number.isFinite(a.coverLeft) ? a.coverLeft : ''}`, cls: 'cv' });
  out.push(...r82aMarks(a));
  out.push(...r82bMarks(a));
  out.push(...r83bMarks(a));
  out.push(...r83aMarks(a));
  out.push(...r84bMarks(a));
  out.push(...r84aMarks(a));
  out.push(...r85bMarks(a));
  out.push(...r85aMarks(a));
  out.push(...r86aMarks(a));
  out.push(...r88mMarks(a));
  out.push(...kiMarks(a));
  out.push(...stateMarks(a));
  return firstMarks(out);
}

// 第135回 F2: 次の 行動に かかわる 大事な 札（前触れ・ため・反撃）を 先に ならべる（敵の 足もとは 入る ぶん だけ で、のこりは「…」に なる ため）
const FIRST = ['tg', 'chg', 'cn'];
const firstMarks = (list) => {
  const rank = (m) => { const i = FIRST.indexOf(m.cls); return i < 0 ? FIRST.length : i; };
  return list.map((m, i) => ({ m, i })).sort((x, y) => rank(x.m) - rank(y.m) || x.i - y.i).map((x) => x.m);
};

// 仲間の まどの じょうたいの 行（client/battle.js の renderStatus）
export function fillStatusRow(box, a) {
  box.replaceChildren();
  if (!a.alive) {
    box.textContent = '死んでいる';
    return;
  }
  const st = [a.defending ? '防御' : '', statusNames(a.status)].filter(Boolean).join(' ');
  if (st) box.append(el('span', { class: 'st', text: st }));
  for (const m of unitMarks(a)) box.append(el('span', { class: `bm ${m.cls}`, text: m.text }));
  // 第82回 B班: 玉の 札は 玉の 色（battle-r82b.js）
  for (const sp of box.querySelectorAll('.bm.tm')) sp.style.setProperty('--tm', unitMarks(a).find((m) => m.cls === 'tm')?.color || '');
  // 第83回 A班: 作戦の 札は 作戦の 色（battle-r83a.js）
  paintPlanMarks(box, a);
  // 第84回 B班: すがたの 札は すがたの 色（battle-r84b.js）
  paintFormMarks(box, a);
}

// 敵の 足もとの 札（x … キャンバス〈BW×BH の 大きさで かく〉、m … computeLayout の 1体、bottom … かいて よい 下の はし）
//   第115回: below … 弱点の しるし（battle-wk.js）の ぶん 下げる・rows … 何行 まで（しるしが ある 時は 1行）
const COLORS = { up: ['#3a2406', '#ffd66b'], dn: ['#0c1a3a', '#9ec4ff'], rg: ['#0a2a16', '#8ff0a8'], cv: ['#22103a', '#e8c8ff'], ...R134_COLORS };
export function drawEnemyMarks(x, m, c, bottom, { below = 0, rows: maxRows = 2 } = {}) {
  if (!c.alive || c.dead > 0 || c.burrow) return;
  const marks = unitMarks(c);
  if (!marks.length) return;
  x.save();
  // エフェクトが のこした かきかたの 設定（光・かげ・文字の よせ方）を もとに もどす
  x.globalCompositeOperation = 'source-over';
  x.shadowBlur = 0;
  x.shadowColor = 'transparent';
  x.filter = 'none';
  x.textAlign = 'left';
  x.imageSmoothingEnabled = true;
  x.font = 'bold 7px "M PLUS 1p", "KizunaDot", sans-serif';
  x.textBaseline = 'middle';
  const h = 8, gap = 1.5;
  const widths = marks.map((k) => Math.ceil(x.measureText(k.text).width) + 3);
  // 1行に 入る ぶんだけ（すがたの はば ＋ すこし）で 2行まで。入らない ときは「…」
  //   第135回 F2: 大事な 札（前触れ・ため）は 2つ まで、小さな 敵でも 1行に 入る はばを とる
  const need2 = marks.slice(0, 2).every((k) => FIRST.includes(k.cls)) && marks.length > 1 ? widths[0] + gap + widths[1] : 0;
  const room = Math.max(m.w + 10, 34, need2);
  const rows = [[]];
  let used = 0, shown = 0;
  for (let i = 0; i < marks.length; i++) {
    if (rows[rows.length - 1].length && used + widths[i] > room) {
      if (rows.length >= maxRows) break;
      rows.push([]);
      used = 0;
    }
    rows[rows.length - 1].push(i);
    used += widths[i] + gap;
    shown++;
  }
  const more = shown < marks.length;
  const top = Math.min(bottom - h * rows.length - gap * (rows.length - 1), Math.round(m.y + m.h + 1.5 + below));
  rows.forEach((row, r) => {
    const last = r === rows.length - 1;
    const total = row.reduce((sum, i) => sum + widths[i] + gap, 0) - gap + (last && more ? 7 : 0);
    let px = Math.round(m.x + m.w / 2 - total / 2);
    const py = top + r * (h + gap);
    for (const i of row) {
      const [bg, fg] = COLORS[marks[i].cls] || COLORS.up;
      x.globalAlpha = 0.85;
      x.fillStyle = bg;
      x.fillRect(px, py, widths[i], h);
      x.globalAlpha = 1;
      x.strokeStyle = fg;
      x.lineWidth = 0.6;
      x.strokeRect(px + 0.3, py + 0.3, widths[i] - 0.6, h - 0.6);
      x.fillStyle = fg;
      x.fillText(marks[i].text, px + 1.5, py + h / 2 + 0.3);
      px += widths[i] + gap;
    }
    if (last && more) {
      x.fillStyle = '#ffffff';
      x.fillText('…', px, py + h / 2);
    }
  });
  x.restore();
}
