// 第134回 B1: 何回も 当たる 攻撃の 文を 1体ずつ まとめる（docs/plan-r118-trim.md の「R134 メモ」）
//
// なおす 前: 7回 当たる 技で「ゴルドーンに15のダメージ！」が 7行 ならび、スマホの 文の まど（3行 ほど）では
//   さいごの 3回 だけが 見えて、何回 当たったか・合計 いくつか わからなかった（技の 名前の 行も 上に かくれる）。
// なおした 後: 同じ 相手に 2回 いじょう 当たった 所を 1行に まとめる。
//   「ゴルドーンに7回当たって、合計98のダメージ！」・外れた 回が あれば「3回中2回当たって」・ぜんぶ 外れたら「3回ともかわした」
//   味方が 受けた 時は「ユウは3回攻撃を受けて、合計45のダメージ！」
//   会心の一撃が 何回も 出た 時は「会心の一撃が2回！」。弱点の 文などは 1回 だけ。倒した 文は 合計の 後ろ
//
// しくみ（サーバーだけ。数の ポップは client/battle.js が 1回ずつ ずらして 出す）
//   ・battle.js の physHit・magicHit・damage が、1回 当たる（外れる）ごとに ev.hitMarks に しるしを 足す（hitMark）
//       { from, main, to, id, name, side, by, dmg, miss } … ev.lines の [from, to) が その 1回の 文。main が「〜のダメージ！」の 行
//   ・つづいて いる しるし（前の to と 次の from が 同じ）を 1つの ひとまとまりと して、同じ 相手が 2回 いじょう あれば まとめる
//   ・ev.lines が とちゅうで 入れかわって いたら（main の 行の 文が ちがう）、まとめずに そのまま 出す（こわさない）
//   ・battle.js の emit で よぶ（行動の 時間〈lock〉は まとめる 前の 行の 数の まま。数の ポップを ずらして 出す 時間に なる）

// 何回 出ても 1行に まとめて「〜が2回！」に する 文
const COUNTABLE = {
  '会心の一撃！': (k) => `会心の一撃が${k}回！`,
  'つうこんの一撃！': (k) => `つうこんの一撃が${k}回！`,
  '魔力が暴走した！': (k) => `魔力が${k}回暴走した！`,
};

// 1回 当たった（外れた）しるしを つける。from … その 1回の 文の はじめ（会心の一撃！・追撃！ など）
export function hitMark(ev, m) {
  if (!ev || !Array.isArray(ev.lines) || !Number.isInteger(m.main) || !ev.lines[m.main]) return;
  (ev.hitMarks || (ev.hitMarks = [])).push({ ...m, text: ev.lines[m.main] });
}

// ev.lines の at の 所に n 行 入れた（れんけい！の 行 など。battle.js の afterDamage）。しるしの 行の 番号を ずらす
export function shiftHits(ev, at, n = 1) {
  for (const m of ev?.hitMarks || []) {
    if (m.from >= at) m.from += n;
    if (m.main >= at) m.main += n;
    if (m.to > at) m.to += n; // to は その 次の 行（at と 同じ なら 入れた 行は しるしの 外）
  }
  if (Number.isInteger(ev?.hitLead) && ev.hitLead >= at) ev.hitLead += n;
}

// 次に 当たる 1回の 文の はじめ（追撃！ など。physHit が 使って 消す）
export function hitLead(ev) {
  if (ev && Array.isArray(ev.lines)) ev.hitLead = ev.lines.length;
}
export function takeHitLead(ev) {
  const v = ev?.hitLead;
  if (ev) delete ev.hitLead;
  return Number.isInteger(v) && v <= ev.lines.length ? v : ev?.lines?.length ?? 0;
}

// 合計の 1行
export function hitSummary({ name, side, n, hit, sum }) {
  const ally = side === 'ally';
  if (hit <= 0) return ally ? `${name}は${n}回ともひらりと身をかわした！` : `ミス！${name}は${n}回とも素早く身をかわした！`;
  const cnt = hit === n ? `${n}回` : `${n}回中${hit}回`;
  if (sum <= 0) return ally ? `${name}は${cnt}攻撃を受けたが、ダメージはない！` : `${name}に${cnt}当たったが、ダメージを与えられない！`;
  return ally ? `${name}は${cnt}攻撃を受けて、合計${sum}のダメージ！` : `${name}に${cnt}当たって、合計${sum}のダメージ！`;
}

const countLine = (line, k) => (k > 1 && COUNTABLE[line] ? COUNTABLE[line](k) : line);

// 1体ぶんを まとめた 文（ms … その 相手の しるし。lines … ev.lines）
function mergeTarget(ms, lines) {
  const pre = new Map(), post = [];
  for (const m of ms) {
    for (let i = m.from; i < m.main; i++) pre.set(lines[i], (pre.get(lines[i]) || 0) + 1);
    for (let i = m.main + 1; i < m.to; i++) if (!post.includes(lines[i])) post.push(lines[i]);
  }
  const n = ms.length;
  const hit = ms.filter((m) => !m.miss && m.dmg > 0).length;
  const sum = ms.reduce((s, m) => s + (m.miss ? 0 : m.dmg || 0), 0);
  const tried = ms.filter((m) => !m.miss).length;
  const head = ms[0];
  // ダメージを 受けない（メタル・効かない）回は「当たった」に 入れない。ぜんぶ 当たったが 0 の 時は「ダメージを 与えられない」
  const out = [...[...pre].map(([l, k]) => countLine(l, k))];
  out.push(hit > 0 || tried === 0 ? hitSummary({ name: head.name, side: head.side, n, hit, sum }) : hitSummary({ name: head.name, side: head.side, n, hit: tried, sum: 0 }));
  out.push(...post);
  return out;
}

// ev.lines を まとめる（ev.hitMarks は 消す）。まとめたら true
export function mergeHits(ev) {
  const marks = ev?.hitMarks;
  if (ev) {
    delete ev.hitMarks;
    delete ev.hitLead;
  }
  if (!marks || marks.length < 2 || !Array.isArray(ev.lines)) return false;
  const lines = ev.lines;
  // 文が 入れかわって いないか（とちゅうで 行を けした・前に 足した 時は まとめない）
  for (const m of marks) {
    if (!(m.from <= m.main && m.main < m.to && m.to <= lines.length) || lines[m.main] !== m.text) return false;
  }
  const ms = [...marks].sort((a, b) => a.from - b.from);
  // 同じ 行を 2つの しるしが ふくむ（入れこ）時も まとめない
  for (let i = 1; i < ms.length; i++) if (ms[i].from < ms[i - 1].to) return false;
  // つづいて いる ひとまとまり
  const runs = [];
  for (const m of ms) {
    const r = runs[runs.length - 1];
    if (r && r[r.length - 1].to === m.from) r.push(m);
    else runs.push([m]);
  }
  let changed = false;
  const out = [];
  let at = 0;
  for (const r of runs) {
    const by = new Map();
    for (const m of r) {
      if (!by.has(m.id)) by.set(m.id, []);
      by.get(m.id).push(m);
    }
    if (![...by.values()].some((x) => x.length >= 2)) continue;
    const from = r[0].from, to = r[r.length - 1].to;
    for (let i = at; i < from; i++) out.push(lines[i]);
    for (const list of by.values()) {
      if (list.length === 1) for (let i = list[0].from; i < list[0].to; i++) out.push(lines[i]);
      else out.push(...mergeTarget(list, lines));
    }
    at = to;
    changed = true;
  }
  if (!changed) return false;
  for (let i = at; i < lines.length; i++) out.push(lines[i]);
  ev.lines = out;
  return true;
}
