// 第134回 B1: 次の 行動に 効く 状態を 戦いの 画面に 出す（client/battle-state-r134.js の 札。docs/plan-r118-trim.md の「R134 メモ」）
//   ・分身の術・影分身の術（かわしやすく なる 強化）… その 強化に bunshin の しるし。札は「分身3」（のこりの 行動の 数）。
//     切れた 時は「ユウの分身が消えた！」、分身で よけた 時は「分身だった！」
//   ・影分身（日の火影の c.clones）… 札「分身×4」（人数）。使った あとの のこりの 文
//   ・力ため（気を高める・テンションバーン・力をためる。c.charge）… 敵にも 札「ため2倍」。ためた 時・使った 時の 文
//   ・バリア・剣気・二重呪文・先読みされた 敵（battle-r51b.js）… 画面に 出して いなかった ので 札に する
//   ・反撃の構え・前ぶれ（敵。stance・telegraph は 前から pub に ある）… 札は クライアントで 出す
// サーバーでも ブラウザでも 使う（canvas・DOM なし）

// 分身の 強化（かわしやすく なる 技の 名前に「分身」が ある）
export const isBunshinName = (name) => /分身/.test(String(name || ''));

// クライアントに 見せる（pub。前の 中みに かさねる ので、ない 時も 0・null を のせる）
export function stateR134Pub(c) {
  const eva = c?.buffs?.eva;
  const o = {
    bunshin: eva?.bunshin ? (Number.isFinite(eva.left) ? Math.max(1, eva.left) : 9) : 0,
    barrierN: c?.barrier > 0 ? Math.round(c.barrier) : 0,
    kenkiN: c?.kenki > 0 ? c.kenki : 0,
    twinN: c?.twinCast?.left > 0 ? c.twinCast.left : 0,
    yomiOn: !!c?.yomi,
  };
  if (c?.side === 'ally') o.clones = c.clones?.n > 0 ? { n: c.clones.n, left: c.clones.left } : null;
  // 味方の 力ためは battle-ki.js の kiPub（chargeX）。敵の ぶんは ここ
  else o.chargeX = c?.charge > 1 ? Math.round(c.charge * 10) / 10 : 0;
  return o;
}

const fmt = (x) => String(Math.round(x * 10) / 10);

// 力を ためた（battle.js の applyAbility の charge）。was … ためる 前の 倍・mult … この 技の 倍
//   第135回 F2: mult が 1 の 技（界王拳・ひじんけっそう・禁断の契約 など。HPを けずる だけで 力は ためない）は 何も 言わない
export function chargeLine(c, was, ev, mult = Infinity) {
  if (!c || !ev || !(mult > 1)) return;
  // 「攻撃」では なく「一撃の力」… ためは 最初に 当たった 1回の 攻撃力に だけ のる（何回も 当たる 技の 合計は 2倍に ならない）
  if ((c.charge || 1) > (was || 1)) ev.lines.push(`${c.name}の次の一撃の力が${fmt(c.charge)}倍になる！`);
  else ev.lines.push(`${c.name}の力は、もうたまっている！`);
}

// 止められる 前触れ（effect.chant）が 呪文か。職業クエストの 投球・シャッフル、闘技場の まい などは「技」
export const chantIsSpell = (a) => a?.kind === 'spell' || !!a?.spellLike || /呪文/.test(a?.name || '');
export const chantWord = (spell) => (spell ? '呪文' : '技');

// ためた 力を 使った（1回の 行動で 1人 1回 だけ 言う。攻撃した 人と 反撃した 人が どちらも 使う ことも ある）
const usedOn = new WeakMap();
export function chargeUsedLine(c, ev) {
  if (!c || !ev) return;
  const who = usedOn.get(ev) || new Set();
  if (who.has(c)) return;
  usedOn.set(ev, who.add(c));
  ev.lines.push(`${c.name}は、ためた力を解き放った！`);
}

// 第135回 F2: 反撃など（physHit を 通らない 物理）で ためた 力を 使ったか。b.calcPhys の かわりに よぶ
//   使った 時は 文と、画面への 知らせ（ev.upd。攻撃が 外れた 時は damage が 入れない ので「ため」の 札が のこって いた）
export function calcPhysCharge(b, c, t, eff, ev, powMult, element) {
  const was = c.charge > 1;
  const res = b.calcPhys(c, t, eff, powMult, element);
  if (was && !(c.charge > 1)) {
    chargeUsedLine(c, ev);
    if (!ev.upd.includes(c)) ev.upd.push(c);
  }
  return res;
}
