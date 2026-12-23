// 第115回: 弱点の しるしを 敵の 絵の 下に 出す（docs/plan-r114-skills-kanji.md の「第115回 しるしの 広げ 実装メモ」）
//   技の 一覧（呪文・特技）で 技に カーソルを 合わせた 時・いちばん 上の コマンドで「戦う」に カーソルが ある 時。
//   相手を えらぶ 画面が 出ない 時（敵全体の 技・敵が 1体）でも 見える ように。技の 一覧の 文字には 出さない。
//   1体・グループ・全体の 技は どれも 敵 みんなに（その 技で その 敵を ねらった 時の しるし）。
//   出す 条件・倍は 相手を えらぶ 時と 同じ（client/battle.js の weakMark。shared/skill-identity.js）
//   置き場所: 敵の 足もと（絵の すぐ 下）。バフ・デバフの 札（battle-buffs.js の drawEnemyMarks）は その 下に 1行。
//   スマホの たてで え の 下の はしに 出る 札（星の子の光 など）と かさなる 時は その 上（stageBlocks・wkTagTop）
import { ABILITIES } from '../shared/data/abilities.js';
import { MONSTERS } from '../shared/data/monsters.js';
import { dexSpecies } from '../shared/data/monsters-nushi.js';
import { ATK_KEY, MARK_NAMES, skillMark, attackMark, wkSet, wkKnown } from '../shared/skill-identity.js';

// 敵に 当たる 技の 相手
const FOE_TARGETS = new Set(['enemy', 'group', 'enemies']);
// しるしの 札の 高さ（キャンバスの 大きさ BW×BH で）
export const WK_TAG_H = 9;
// [下じき, 文字・わく]（css の .aff-line.wk-* と 同じ 色）
const WK_COLORS = {
  superWeak: ['#3a0c06', '#ff6a4a'],
  weak: ['#3a2406', '#ffd66b'],
  resist: ['#0c1a2a', '#9ab8d8'],
  superResist: ['#0a1430', '#7a9ac8'],
  immune: ['#2a1a06', '#ffb347'],
};

// 第114回 A2班: 弱点の しるし（その 技で その 敵が どう なるか。超弱点・弱点・耐性・超耐性・無効。client/battle.js の weakMark から）
//   出す 条件: その 敵の 種類を たおした ことが あり（char.kills・この 戦いで たおした 物も）、かつ その 技を その 種類に 当てた ことが ある
//   当てた きろくは 技を 使う 人（自分・自分の 仲間）ごと（char.wkHit ＋ この 戦いの wkLocal）。敵の 種族は 見せない
//   第115回: 戦う（ATK_KEY）は 武器の 属性・種族に 強い 倍（a.atkWk。shared/skill-identity.js の attackMark）
//   b … 戦いの 画面（myActor・game.me・wkLocal・enemies）
export function wkMarkOf(b, e, skill) {
  const a = b.myActor;
  const me = b.game?.me;
  const atk = skill === ATK_KEY;
  const ab = atk ? null : ABILITIES[skill];
  const mon = MONSTERS[e?.species];
  if (!a || !me || !(ab || atk) || !mon) return null;
  const ch = a.charId === me.id ? me : (me.companions || []).find((x) => x?.char?.id === a.charId)?.char;
  const hits = wkSet(ch?.wkHit);
  for (const tk of b.wkLocal?.get(a.id) || []) hits.add(tk);
  // 幻の主の 倒した数は 仲間の すがたの 方に ある（dexSpecies）
  const killedNow = (me.kills?.[dexSpecies(e.species)] || 0) > 0 || b.enemies().some((x) => x.species === e.species && !x.alive && !x.fled);
  if (!wkKnown(me.kills, hits, e.species, skill, killedNow)) return null;
  const info = { resist: mon.resist || {}, race: mon.race, flying: !!mon.flying, boss: !!e.boss };
  return atk ? attackMark(a.atkWk, info) : skillMark(ab.effect, info);
}

// カーソルの 物（コマンドの 'attack' か 技の id）→ しるしを 出す 技（ATK_KEY か 技の id）。出さない 物は null
export function wkPreviewKey(value) {
  if (value === 'attack') return ATK_KEY;
  const ab = typeof value === 'string' ? ABILITIES[value] : null;
  return ab && FOE_TARGETS.has(ab.target) ? value : null;
}

// 敵 ごとの しるし（Map: 敵の id → 'superWeak' など）。b … 戦いの 画面（client/battle.js。weakMark・enemies）
export function wkPreviewMarks(b, key) {
  const out = new Map();
  if (!key) return out;
  for (const e of b.enemies()) {
    if (!e.alive || e.burrow) continue;
    const mk = b.weakMark(e, key);
    if (mk) out.set(e.id, mk);
  }
  return out;
}

// 絵の 上に かさなる 画面の 札（星の子の光・敵の 強さ・待っているよ など。スマホの たてでは え の 下の はしに 出る）を
//   キャンバスの 大きさ（bw×bh）の 四角に して かえす（[{ x0, x1, y0, y1 }]）。しるしは その 上に 出す（かくれない ように）
export function stageBlocks(scene, bw, bh) {
  const out = [];
  const cv = scene?.canvas;
  if (!cv?.getBoundingClientRect || !scene.stage?.children) return out;
  const cr = cv.getBoundingClientRect();
  if (!cr.width || !cr.height) return out;
  for (const el of scene.stage.children) {
    if (el === cv || el === scene.floatEl || el.hidden) continue;
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) continue;
    const b = { x0: (r.left - cr.left) / cr.width * bw, x1: (r.right - cr.left) / cr.width * bw, y0: (r.top - cr.top) / cr.height * bh, y1: (r.bottom - cr.top) / cr.height * bh };
    if (b.x1 <= 0 || b.x0 >= bw || b.y1 <= 0 || b.y0 >= bh) continue;
    out.push(b);
  }
  return out;
}

// 札の 上の はし（ふつうは 絵の すぐ 下。画面の 札と かさなる 時は その 上へ。いちばん 上でも 絵の まん中より 下）
export function wkTagTop(m, w, bottom, blocks = []) {
  const h = WK_TAG_H;
  const px = Math.round(m.x + m.w / 2 - w / 2);
  let py = Math.min(bottom - h, Math.round(m.y + m.h + 1.5));
  for (let k = 0; k < 4; k++) {
    const hit = blocks.find((b) => b.x0 < px + w && b.x1 > px && b.y0 < py + h && b.y1 > py);
    if (!hit) break;
    py = Math.floor(hit.y0 - h - 1);
  }
  return { px, py: Math.max(py, Math.round(m.y + m.h / 2)) };
}

// 1体の 足もとに しるしの 札（x … キャンバス・m … computeLayout の 1体・bottom … かいて よい 下の はし・blocks … stageBlocks）
export function drawWkTag(x, m, mark, bottom, blocks = []) {
  const text = MARK_NAMES[mark];
  if (!text) return;
  const [bg, fg] = WK_COLORS[mark] || WK_COLORS.weak;
  x.save();
  // エフェクトが のこした かきかたの 設定を もどす（battle-buffs.js と 同じ）
  x.globalCompositeOperation = 'source-over';
  x.shadowBlur = 0;
  x.shadowColor = 'transparent';
  x.filter = 'none';
  x.textAlign = 'left';
  x.imageSmoothingEnabled = true;
  x.font = 'bold 8px "M PLUS 1p", "KizunaDot", sans-serif';
  x.textBaseline = 'middle';
  const h = WK_TAG_H;
  const w = Math.ceil(x.measureText(text).width) + 5;
  const { px, py } = wkTagTop(m, w, bottom, blocks);
  x.globalAlpha = 0.9;
  x.fillStyle = bg;
  x.fillRect(px, py, w, h);
  x.globalAlpha = 1;
  x.strokeStyle = fg;
  x.lineWidth = 0.8;
  x.strokeRect(px + 0.4, py + 0.4, w - 0.8, h - 0.8);
  x.fillStyle = fg;
  x.fillText(text, px + 2.5, py + h / 2 + 0.4);
  x.restore();
}
