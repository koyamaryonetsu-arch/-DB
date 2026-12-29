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

// 体の 無い 相手（第6部 第4幕の 風・第2章の 雨雲）: 身は かわさない
const AIR = new Set(['c18d_ikizumari', 'c18d_ooiki', 'c19a_nagaame']);
export const missLine = (t) => (AIR.has(t.species) ? `${t.name}を、すり抜けた！` : `${t.name}は素早く身をかわした！`);

// 合計の 1行
export function hitSummary({ name, side, n, hit, sum, air = false }) {
  const ally = side === 'ally';
  if (hit <= 0 && air) return `ミス！${n}回とも、${name}をすり抜けた！`;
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
  out.push(hit > 0 || tried === 0 ? hitSummary({ name: head.name, side: head.side, n, hit, sum, air: head.air }) : hitSummary({ name: head.name, side: head.side, n, hit: tried, sum: 0 }));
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

// ───────────── 第138回: 大技の 文を 短く（同じ 形の 文は 1行に） ─────────────
// 大技・合体技・敵の 大技が 何体にも 当たると、「◯◯に◯のダメージ！」「◯◯を倒した！」「◯◯の攻撃力が上がった！」が 人の 数だけ ならび、
// 絵が 終わった あとも 文を 待って いた（5体で 6〜16びょう）。1体ずつの 数は 画面に 出て いるので、文は まとめる:
//   「敵みんなに、合わせて4035のダメージ！」「仲間全員は、合わせて320のダメージを受けた！」
//   名前だけ ちがう 文 … 「はぐれウルフA・Bを倒した！」「敵をみんな倒した！」「仲間全員の攻撃力が上がった！」（みんなの 時は「敵みんな」「仲間全員」）
//   弱点・会心の 文は 1回（会心は 回数）。せりふ・（ ）の 文・ほかの 文は そのまま
// 行の 所は さいごに 出た 所（倒した 文は ダメージの 後）。戦いの 中みには さわらない（battle.js の executeNext が 行動の さいごに よぶ）
const DMG_E = /^(@)に(?:\d+回(?:中\d+回)?当たって、合計)?(\d+)のダメージ！$/;
const DMG_A = /^(@)は(?:\d+回攻撃を受けて、合計)?(\d+)のダメージ(?:を受けた)?！$/;
const HEAL = /^(@)の(HP|MP)が(\d+)回復した！$/;
const CRITS = [['会心の一撃！', /^会心の一撃が(\d+)回！$/], ['つうこんの一撃！', /^つうこんの一撃が(\d+)回！$/], ['魔力が暴走した！', /^魔力が(\d+)回暴走した！$/]];

// 名前の ならび: みんな → 「敵みんな」「仲間全員」、少し → 「はぐれウルフA・B」、長い 時 → 「敵3体」「仲間3人」
export function groupName(list, all, short = false) {
  const ally = list[0].side === 'ally';
  if (all) return ally ? '仲間全員' : '敵みんな';
  if (list.length === 1) return list[0].name;
  if (!short) {
    let out = list[0].name;
    for (let i = 1; i < list.length; i++) {
      const p = list[i - 1].name, n = list[i].name;
      out += `・${n.length > 1 && p.slice(0, -1) === n.slice(0, -1) && /[A-Z]$/.test(n) ? n.slice(-1) : n}`;
    }
    if (out.length <= 18) return out;
  }
  return ally ? `仲間${list.length}人` : `敵${list.length}体`;
}

// lines を まとめた 新しい 文（かえる 所が なければ 同じ lines）。list … 戦いに いる 人 [{ name, side, alive, fled }]
export function tidyLines(lines, list) {
  if (!lines || lines.length < 3) return lines;
  const who = [...list].filter((c) => c.name).sort((a, b) => b.name.length - a.name.length);
  const groups = new Map(); // 形 → { at, people, sum, n, make }
  const put = (key, i, c, sum, make) => {
    let g = groups.get(key);
    if (!g) groups.set(key, g = { at: i, first: i, people: new Set(), sum: 0, n: 0, make });
    g.at = i;
    g.n++;
    if (c) g.people.add(c);
    g.sum += sum;
  };
  const isAll = (g, side) => list.every((c) => c.side !== side || !c.alive || c.fled || g.people.has(c));
  const name = (g, short) => { const p = [...g.people]; return groupName(p, p.length > 1 && isAll(g, p[0].side), short); };
  const key = lines.map((l, i) => {
    if (typeof l !== 'string' || l.includes('「') || l[0] === '（') return null;
    for (const [one, re] of CRITS) {
      const m = l === one ? 1 : Number(re.exec(l)?.[1] || 0);
      if (m) { put(one, i, null, m, (g) => countLine(one, g.sum)); return one; }
    }
    const c = who.find((x) => l.includes(x.name));
    if (!c) {
      if (/\d/.test(l)) return null;
      put(l, i, null, 0, () => l);
      return l;
    }
    const at = l.indexOf(c.name), rest = l.slice(at + c.name.length);
    if (rest.includes(c.name)) return null;
    const s = `${l.slice(0, at)}@${rest}`;
    let m = DMG_E.exec(s) || DMG_A.exec(s);
    if (m && s[1] === 'に' && c.side === 'enemy') {
      put('D', i, c, Number(m[2]), (g) => (g.people.size > 1 ? `${name(g, true)}に、合わせて${g.sum}のダメージ！` : g.n > 1 ? `${c.name}に、合計${g.sum}のダメージ！` : l));
      return 'D';
    }
    if (m && s[1] === 'は' && c.side === 'ally') {
      put('d', i, c, Number(m[2]), (g) => (g.people.size > 1 ? `${name(g, true)}は、合わせて${g.sum}のダメージを受けた！` : g.n > 1 ? `${c.name}は、合計${g.sum}のダメージを受けた！` : l));
      return 'd';
    }
    m = HEAL.exec(s);
    if (m) {
      const k = `${c.side}${m[2]}`;
      put(k, i, c, Number(m[3]), (g) => (g.n < 2 ? l : `${name(g)}の${m[2]}が、${g.people.size > 1 ? '合わせて' : ''}${g.sum}回復した！`));
      return k;
    }
    // ほかの 数の ある 文・2人の 名前が 出る 文は そのまま
    if (/\d/.test(s) || who.some((x) => x !== c && s.includes(x.name))) return null;
    const k = `${c.side}|${s}`;
    if (s === '@を倒した！') {
      put(k, i, c, 0, (g) => (g.people.size < 2 ? l : isAll(g, c.side) ? '敵をみんな倒した！' : `${name(g)}を倒した！`));
      return k;
    }
    put(k, i, c, 0, (g) => (g.people.size > 1 ? s.replace('@', name(g)) : l));
    return k;
  });
  if (groups.size === key.filter(Boolean).length) return lines;
  // 弱点の 文は ダメージの 後
  const weak = groups.get('弱点をついた！'), dmg = groups.get('D');
  const order = lines.map((_, i) => i);
  if (weak && dmg && weak.at < dmg.at) { order.splice(order.indexOf(weak.at), 1); order.splice(order.indexOf(dmg.at) + 1, 0, weak.at); }
  const out = [];
  order.forEach((i) => {
    const l = lines[i], k = key[i];
    if (k === null) { out.push(l); return; }
    const g = groups.get(k);
    if (i !== g.at) return;
    // だれかの MPが 回復した 時の「満タンだ。」は いらない
    if (/^(ally|enemy)\|@のMPは満タンだ。$/.test(k) && groups.has(`${k.split('|')[0]}MP`)) return;
    out.push(g.make(g));
  });
  return out;
}

// 何回も 当たる 数を ずらして 出す 間（ms・戦いの 速さ 1）。n … 同じ 相手に 当たる 回数。多い 技は つめて、ぜんぶで 1.4びょうまで
export const HIT_POP_GAP = 200;
const HIT_POP_ALL = 1400;
export const hitPopGap = (n) => (n > 1 ? Math.min(HIT_POP_GAP, HIT_POP_ALL / (n - 1)) : HIT_POP_GAP);
// 同じ 相手に いちばん 多く 当たった 回数
export function maxHits(results) {
  const by = new Map();
  let n = 0;
  for (const r of results || []) if (!r.vanish && (r.dmg >= 0 || r.miss)) { const k = (by.get(r.id) || 0) + 1; by.set(r.id, k); if (k > n) n = k; }
  return n;
}

// はじめの 行（だれが 何を した・かけ声）の 数。のこり（ダメージ・回復 など）は 画面の 数と いっしょに 出す（client/battle.js の say）
const RESULT_AT = /のダメージ|回復した|かわした|すり抜けた|倒した|効かなかった|効いていない|上がった|下がった|^(れんけい|会心|つうこん|弱点|追撃|魔力が)/;
export function leadLines(lines, name = '') {
  if (!lines?.length) return 0;
  const use = Math.max(0, name ? lines.findIndex((l) => l.includes(name)) : 0);
  for (let i = use + 1; i < lines.length; i++) if (!lines[i].includes('「') && RESULT_AT.test(lines[i])) return i;
  return Math.min(lines.length, use + 1);
}
