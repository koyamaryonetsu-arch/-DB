// 謎解きの扉・名探偵の 確かめ（家で 開発する時の 道具。ゲームは 使わない）
//   node tools/mystery-case-check.mjs            … ★1〜5 × 1〜5人 × くじ 1000通り: 犯人が 1人に 決まる・1人の 手がかりでは 決まらない・うそを くずせる・かたよりが ない
//   node tools/mystery-case-check.mjs --n 200    … くじの 数を かえる
//   node tools/mystery-case-check.mjs --read 3 7 … ★3・種7 の 事件を はじめから 終わりまで 読む（--ids 2 で 人数）
import { CASES } from '../public/js/shared/data/mystery-cases.js';
import { makeCase, suspectsLeft, withSays, allClueIds, breaks, present, openingLines, truthLines, endLines, clueOf, personOf, fits } from '../public/js/shared/mystery-logic.js';
import { makeRng } from '../public/js/shared/rng.js';

const arg = (k, d) => { const i = process.argv.indexOf(k); return i < 0 ? d : process.argv[i + 1]; };

export function checkOne(star, n, seed) {
  const ids = Array.from({ length: n }, (_, i) => 'p' + (i + 1));
  const G = makeCase({ star, rng: makeRng(seed), ids }), bad = [];
  const all = withSays(G, allClueIds(G));
  const left = suspectsLeft(G, all);
  if (left.length !== 1 || left[0] !== G.c) bad.push('全部で 1人に ならない: ' + left);
  // 決め手の 2つを 使わなくても、消していけば 1人に なる
  const no = suspectsLeft(G, [...all].filter((k) => k !== 'a' && clueOf(G, k)?.kind !== 'b'));
  if (no.length !== 1 || no[0] !== G.c) bad.push('消していく 道で 1人に ならない: ' + no);
  if (n > 1) for (const id of ids) {
    const K = withSays(G, Object.keys(G.own).filter((k) => G.own[k] === id));
    if (suspectsLeft(G, K).length < 2) bad.push(id + ' だけで 決まる');
    if (!G.clues.some((c) => c.key && G.own[c.id] === id)) bad.push(id + ' に 決め手が ない');
  }
  // うそを ついて いる 人は、だれかの 証拠で くずせる。その 人の「本当は」も 確かめられる
  for (const p of CASES[star].people) if (['hide', 'lone', 'culprit', 'double'].includes(G.role[p.id])) {
    if (!G.clues.some((c) => breaks(G, c.id).includes(p.id))) bad.push(p.name + ' の うそが くずせない');
    if (G.role[p.id] !== 'double' && !clueOf(G, 'p:' + p.id)) bad.push(p.name + ' の「本当は」が 確かめられない');
  }
  // 近道が ない: どの 手がかりも、1つだけ（と、それで 聞ける 話）では 決まらない
  for (const c of G.clues) if (suspectsLeft(G, withSays(G, [c.id])).length < 2) bad.push(c.id + ' 1つだけで 決まる');
  // 名前つきの 品は 3人分（1人は 犯人）。無実の 2人は、品を 使わずに 疑いが 晴れて、その 品は 現場の 決め手とも 合わない
  const named = G.clues.filter((c) => c.kind === 'b');
  if (named.length !== 3 || new Set(named.map((c) => c.who)).size !== 3 || named.filter((c) => c.who === G.c).length !== 1) bad.push('名前つきの 品が おかしい: ' + named.map((c) => c.who));
  for (const c of named) if (c.who !== G.c && (no.includes(c.who) || fits(G, c.id, c.who) || fits(G, c.id, G.c))) bad.push(c.id + ' の おとりが 晴れない');
  if (new Set(G.clues.map((c) => c.title)).size !== G.clues.length) bad.push('同じ 名前の 手がかり: ' + G.clues.map((c) => c.title));
  // 文の うめ忘れ・場所の まちがい
  const spots = Object.values(CASES[star].rooms).flatMap((r) => Object.keys(r.spots));
  for (const c of G.clues) {
    if (!c.text || /[{}]|undefined/.test(c.text + c.short + c.title)) bad.push('文が おかしい: ' + c.id + ' ' + c.text);
    if (c.spot && !spots.includes(c.spot)) bad.push('場所が ない: ' + c.spot);
    if (!c.spot && (!c.by || c.by === G.c)) bad.push('話す 人が おかしい: ' + c.id);
  }
  for (const [, s] of [...truthLines(G), ...endLines(G), ...openingLines(G).map((x) => [0, x])]) if (!s || /[{}]|undefined/.test(s)) bad.push('話が おかしい: ' + s);
  return { G, bad };
}

function runAll(N) {
  let fail = 0;
  for (const star of [1, 2, 3, 4, 5]) for (const n of [1, 2, 3, 4, 5]) {
    const cnt = {}, ways = new Set(), f = { trick: 0, clues: 0, cult: 0 };
    for (let s = 1; s <= N; s++) {
      let r; try { r = checkOne(star, n, s * 7919 + star * 31 + n); } catch (e) { console.log('★' + star, n + '人', '種' + s, e.message); fail++; continue; }
      if (r.bad.length) { fail++; if (fail < 20) console.log('★' + star, n + '人', '種' + s, r.bad.join(' / ')); }
      const G = r.G; cnt[G.c] = (cnt[G.c] || 0) + 1; ways.add(G.c + G.way + '/' + G.t + G.f + (G.swap || '')); f.trick += G.trick; f.clues += G.clues.length;
    }
    if (n === 2 || n === 5) console.log(`★${star} ${n}人: 犯人の 割合 ${Object.entries(cnt).sort().map(([k, v]) => personOf({ star }, k).name + Math.round(v / N * 100) + '%').join(' ')} ／ 犯人×方法×時こくの 組 ${ways.size} ／ 仕掛け ${Math.round(f.trick / N * 100)}% ／ 手がかり 平均${(f.clues / N).toFixed(1)}`);
  }
  // 近道が ないか: 「見た目の しるし」で 犯人を 当てた 時の 当たる 割合（でたらめ なら 1/人数）
  for (const star of [1, 2, 3, 4, 5]) {
    const H = { でたらめ: 0, 見せかけを信じる: 0, 本当はも全部うその人: 0, 記録がいちばん少ない人: 0, 記録がいちばん多い人: 0, はじめの人: 0, 名前つきの品だけ: 0, '名前つきの品と亡くなり方': 0 };
    const P = CASES[star].people;
    for (let s = 1; s <= N; s++) {
      const G = makeCase({ star, rng: makeRng(s * 104729 + star), ids: ['a', 'b', 'c'] }), rng = makeRng(s);
      const hit = (list) => (list.length && rng.pick(list) === G.c ? 1 : 0), S = (p) => (clueOf(G, 'o:' + p.id) || clueOf(G, 'w:' + p.id)).S.length;
      H.でたらめ += hit(P.map((p) => p.id));
      const all = withSays(G, allClueIds(G).filter((k) => !['a', 'b', 'time', 'swap'].includes(clueOf(G, k).kind)));
      H.見せかけを信じる += hit(suspectsLeft(G, all, { belief: true }));
      const lie = P.filter((p) => { const c = clueOf(G, 'p:' + p.id); return c && !c.S.length; });
      H.本当はも全部うその人 += lie.length ? 1 : 0;
      const mn = Math.min(...P.map(S)), mx = Math.max(...P.map(S));
      H.記録がいちばん少ない人 += hit(P.filter((p) => S(p) === mn).map((p) => p.id));
      H.記録がいちばん多い人 += hit(P.filter((p) => S(p) === mx).map((p) => p.id));
      H.はじめの人 += P[0].id === G.c ? 1 : 0;
      const named = G.clues.filter((c) => c.kind === 'b'), w = personOf(G, G.c).ways[G.way].w;
      H.名前つきの品だけ += hit(named.map((c) => c.who));
      H.名前つきの品と亡くなり方 += hit(named.filter((c) => personOf(G, c.who).ways.some((x) => x.w === w && x.b.title === c.title)).map((c) => c.who));
    }
    console.log(`★${star} 近道の 当たる 割合: ` + Object.entries(H).map(([k, v]) => `${k} ${Math.round(v / N * 100)}%`).join(' ／ '));
  }
  console.log(fail ? `だめ: ${fail}件` : `ぜんぶ よい（★5 × 人数5 × ${N}通り）`);
  process.exitCode = fail ? 1 : 0;
}

function read(star, seed, n) {
  const { G, bad } = checkOne(star, n, seed), C = CASES[star];
  console.log(`\n================ ★${star} ${C.name}（種${seed}・${n}人）\n`);
  for (const s of openingLines(G)) console.log('  ' + s);
  console.log('\n--- 容疑者の 話');
  for (const p of C.people) console.log(`・${p.name}（${p.job}${p.mask ? '・' + p.mask + 'の仮面' : ''}）「${p.claim}」\n   ${personOf(G, p.motive.by).name}が ${p.name}の 事を「${p.motive.text}」`);
  console.log('\n--- 手がかり（気づく 人）');
  for (const c of G.clues) console.log(`[${G.own[c.id]}] ${c.by ? personOf(G, c.by).name + 'の話' : c.title}: ${c.text}`);
  console.log('\n--- つきつける');
  for (const c of G.clues) for (const w of breaks(G, c.id)) { const r = present(G, c.id, w); console.log(`${c.title} → ${personOf(G, w).name}「${r.text}」`); const q = clueOf(G, 'p:' + w); if (q) console.log(`   ${q.title}: ${q.text}\n   → 「${present(G, q.id, w, true).text}」`); }
  console.log('\n--- 真相');
  for (const [w, s] of [...truthLines(G), ...endLines(G)]) console.log(w ? `  ${w}「${s}」` : '  ' + s);
  console.log('\n（役）', C.people.map((p) => p.name + ':' + G.role[p.id] + ' S' + G.at[p.id].S + ' H' + G.at[p.id].H).join(' ／ '), 't' + G.t, 'f' + G.f, bad);
}

if (import.meta.url === 'file://' + process.argv[1]) {
  const i = process.argv.indexOf('--read');
  if (i > 0) read(+process.argv[i + 1], +process.argv[i + 2], +arg('--ids', 3));
  else runAll(+arg('--n', 1000));
}
