// 謎解きの扉の「名探偵」: 調べる・話を聞く・証拠を つきつける・全員で 犯人を 選ぶ・真相（土台は mystery.js・くじと 計算は shared/mystery-logic.js・文は data/mystery-case1〜5.js）
//   G（この 事件の 秘密。ふつうの データだけ）= makeCase の 形 ＋
//     found … { 人: [見つけた 手掛かりの id] } ／ said … { 人: { 容疑者: 1 } } 「本当は」を 聞いた ／ ph … 'look' 調べる・'ask' 推理を 始めて よいか・'vote' 答えを 選ぶ
//     votes … { 人: { who, clue } }（全員の 答えが 出るまで、だれにも 送らない）
//     clues[].any … 長く 手を 止めて いる 人の 分。だれでも 気づける
//     wait … 'ask'・'vote' に なってからの 時間 ／ last … さいごに だれかが 答えた 時の wait（G.t は 事件の 時こく。時計に 使わない）
import { CASE_RULES, CASE_RULE_SOLO } from '../data/mystery-cases.js';
import { makeCase, moveClues, present, breaks, verdict, fits, openingLines, truthLines, endLines, caseOf, personOf, clueOf, caseWords } from '../mystery-logic.js';
import { makeRng } from '../rng.js';
import { MY_MODES } from './mystery.js';

export { MY_MODES };
const ASK_MS = 40000, VOTE_MS = 120000, LATE_MS = 30000; // 返事の ない 人を 待つ 時間 ／ ほかの 全員が 答えて、のこりの 人が さわって いない 時間
const OK = ['ask', 'vote'];
const found = (G, id) => (G.found[id] ||= []);
// 気づける 物: 自分の 分・見つけた 物・長く 手を 止めて いる 人の 分（any。みんなが 気づける）
const can = (G, id, c) => G.own[c.id] === id || !!c.any || found(G, id).includes(c.id);
const mine = (G, id) => G.clues.filter((c) => can(G, id, c) && !found(G, id).includes(c.id));
// 新しく 気づける 物が 増えた 人へ（どこが 増えたかは 言わない。l … 手掛かり）
function gain(M, id, l) {
  const at = [...new Set(l.filter((c) => !found(M.G, id).includes(c.id)).map((c) => (c.by ? cardId(c.by) : c.spot)))]; if (!at.length) return;
  if (M.gain) M.gain(id, at); else M.tell(id, '新しく気づける物が、増えたようだ');
}
const slots = (G) => caseOf(G).slots;
const man = (G, who) => `${personOf(G, who).name}（${personOf(G, who).job}${personOf(G, who).mask ? `・${personOf(G, who).mask}の仮面` : ''}）`;
const roomOf = (M, room) => M.place.rooms[room]?.name || '';
const spotOf = (M, id) => M.place.spots.find((s) => s.id === id);
const q = (s) => `「${s}」`;
const noteId = (cid) => `n:${cid}`;

// ───── 手帳 ─────
function baseNotes(M, id) {
  const G = M.G, C = caseOf(G), W = caseWords(G), solo = M.prac && M.ids().length < 2;
  const rules = solo ? [...CASE_RULES.slice(0, 3), CASE_RULE_SOLO] : CASE_RULES;
  if (!M.has(id, 'case')) M.note(id, { id: 'case', title: '事件のあらまし', where: C.place, lines: openingLines(G).slice(-2), words: [...C.people.map((p) => p.name), ...C.slots] });
  if (!M.has(id, 'rule')) M.note(id, { id: 'rule', title: '推理の決まり', lines: rules.map((t, i) => `${i + 1}. ${t}`), words: C.people.map((p) => p.name) });
  void W;
}
// 容疑者の 1まい（聞いた 話が たまって いく）
function personNote(M, id, who, add) {
  const G = M.G, l = ((G.talk[id] ||= {})[who] ||= {}); Object.assign(l, add);
  const p = personOf(G, who);
  M.note(id, { id: `pe:${who}`, title: man(G, who), where: roomOf(M, p.at), face: [who, 'norm'], lines: [l.claim && `昨夜の事：${q(l.claim)}`, l.why && `うわさ：${l.why}`, l.conf && `本当の話：${q(l.conf)}`].filter(Boolean), words: [p.name, p.o.place, ...(l.conf ? [p.p.place] : []), ...slots(G)] });
}
function take(M, id, c) {
  const G = M.G, l = found(G, id); if (l.includes(c.id)) return;
  l.push(c.id); const w = M.st.who.get(id); if (w) w.lv = 0; // 進んだ: その 人の ヒントを はじめの 段から
  const at = c.by ? `${personOf(G, c.by).name}の話` : roomOf(M, spotOf(M, c.spot)?.room);
  M.note(id, { id: noteId(c.id), title: c.title, where: at, ...(c.by ? { face: [c.by, 'norm'] } : { art: [spotOf(M, c.spot)?.art, { place: M.st.key }] }), lines: [c.by ? q(c.text) : c.text], words: [c.short, ...(c.who ? [personOf(G, c.who).name] : []), ...slots(G)] });
}

// ───── 物を 調べる ─────
function lookSpot(M, id, s) {
  const G = M.G, here = G.clues.filter((c) => c.spot === s.id), my = here.filter((c) => can(G, id, c));
  const fog = here.length > my.length;
  if (!my.length) return { lines: [s.line.replace(/\{f\}/g, slots(G)[G.f]), ...(fog ? ['何か気になる。でも、自分には分からない…'] : [])], ...(fog ? { fog: 1 } : {}) };
  if (my.some((c) => !found(G, id).includes(c.id))) M.sfx('quest');
  for (const c of my) take(M, id, c);
  return { title: my[0].title, lines: [...my.map((c) => c.text), ...(fog ? ['（まだ何か気になるが、自分には分からない）'] : [])], words: [...my.map((c) => c.short), ...slots(G)] };
}

// ───── 話を 聞く ─────
const cardId = (who) => `man:${who}`;
function talkCard(M, id, who, say, o = {}) {
  const G = M.G, p = personOf(G, who), about = caseOf(G).people.find((x) => x.motive.by === who), more = mine(G, id).some((c) => c.by === who);
  const acts = [
    { a: 'claim', label: '昨夜の事' }, { a: 'why', label: `${about.name}の事` },
    { a: 'more', label: more ? '気になる事！' : '気になる事' }, { a: 'show', label: '証拠を見せる', off: !found(G, id).length },
  ];
  return { id: cardId(who), title: man(G, who), sub: roomOf(M, p.at), face: [who, o.mood || 'norm'], lines: Array.isArray(say) ? say : [say], acts, words: o.words || [p.name, p.o.place, ...slots(G)] };
}
function showCard(M, id, who) {
  const G = M.G;
  return { id: cardId(who), title: `${personOf(G, who).name}に、どれを見せる？`, face: [who, 'norm'], lines: ['話と合わない証拠を見せると、本当の事を話すかもしれない。'], ui: { k: 'evid', l: evid(M, id) }, acts: [{ a: 'back', label: '話にもどる' }] };
}
const evid = (M, id) => found(M.G, id).map((cid) => clueOf(M.G, cid)).map((c) => ({ id: c.id, t: c.title, s: c.short }));
function talk(M, id, who, a, v) {
  const G = M.G, p = personOf(G, who);
  if (a === 'claim') { personNote(M, id, who, { claim: p.claim }); return talkCard(M, id, who, q(p.claim)); }
  if (a === 'why') {
    const x = caseOf(G).people.find((y) => y.motive.by === who);
    personNote(M, id, x.id, { why: `${p.name}${q(x.motive.text)}` });
    return talkCard(M, id, who, q(x.motive.text), { words: [x.name, p.name] });
  }
  if (a === 'more') {
    const l = G.clues.filter((c) => c.by === who), my = l.filter((c) => can(G, id, c));
    if (my.length) { if (my.some((c) => !found(G, id).includes(c.id))) M.sfx('quest'); for (const c of my) take(M, id, c); return talkCard(M, id, who, my.map((c) => q(c.text)), { words: [...my.map((c) => c.short), ...slots(G)] }); }
    return talkCard(M, id, who, l.length ? `${p.name}は、何か言いかけて、やめた。\n（ほかの人になら、話すかもしれない）` : `${p.name}は、少し考えて首をふった。\nほかに話す事は、ないようだ。`);
  }
  if (a === 'show') return showCard(M, id, who);
  if (a === 'try') {
    const cid = String(v || ''); if (!found(G, id).includes(cid)) return talkCard(M, id, who, q(p.hello));
    const said = (G.said[id] ||= {}), r = present(G, cid, who, !!said[who]);
    if (r.k === 'conf' || r.k === 'swap') {
      if (!said[who]) { said[who] = 1; M.sfx('surprise'); }
      personNote(M, id, who, { conf: r.text });
      M.note(id, { id: `says:${who}`, title: `${p.name}の本当の話`, where: roomOf(M, p.at), face: [who, 'worry'], lines: [q(r.text)], words: [r.k === 'swap' ? `${p.name}は仮面を取り替えていた` : `${p.name}は、本当は${p.p.place}にいたと言っている`, ...slots(G)] });
      return talkCard(M, id, who, [`${p.name}の顔色が変わった。`, q(r.text)], { mood: 'worry', words: [r.k === 'swap' ? `${p.name}は仮面を取り替えていた` : `${p.name}は、本当は${p.p.place}にいたと言っている`] });
    }
    if (r.k === 'ok') return talkCard(M, id, who, `${p.name}は、だまってうなずいた。\nこの証拠は、${p.name}の話の通りだ。`);
    return talkCard(M, id, who, q(r.text), { mood: r.k === 'relief' ? 'smile' : r.k === 'stuck' ? 'worry' : 'norm' });
  }
  return talkCard(M, id, who, q(p.hello));
}

// ───── 全員で 選ぶ ─────
const TABLE = 'table';
const ready = (M, id) => ({ id: 'ready', title: '推理を始める', lines: M.G.yes[id] ? ['ほかの人の返事を待っている…'] : [`${M.name(M.G.by)}が、推理を始めようとしている。`, '始めると、全員が犯人と決め手の証拠を選ぶ。もう調べにはもどれない。'], acts: M.G.yes[id] ? [] : [{ a: 'yes', label: '始めよう！', main: 1 }, { a: 'no', label: 'もう少し調べたい' }] });
// 残り … 締め切りまでの 時間（だれも 答えない 間は、0に なっても 待つ。1人の 時は 締め切りが ない）
function voteCard(M, id) {
  const G = M.G, v = G.votes[id], ids = M.ids(), n = ids.filter((x) => G.votes[x]).length, left = ids.length > 1 ? Math.max(0, VOTE_MS - G.wait) : null;
  if (v) return { id: 'vote', title: '犯人は、だれだ', lines: ['自分の答えを決めた。', `ほかの人を待っている…（${n}／${ids.length}人）`], ui: { k: 'accwait', left } };
  return { id: 'vote', title: '犯人は、だれだ', sub: '答えは、全員が決めるまで見えない', lines: [], ui: { k: 'accuse', left, late: ids.length > 1 && n >= ids.length - 1 ? LATE_MS / 1000 : 0, who: caseOf(G).people.map((p) => ({ id: p.id, n: p.name, j: p.mask ? `${p.mask}の仮面` : p.job })), l: evid(M, id) } };
}
// 集まって、答えを 選ぶ（みんなは 容疑者の 前に 並ぶ）
function toVote(M) {
  M.wake(); // 手を 止めて いた 人も 数えて、いっしょに 集める。答える 時間も 同じだけ ある
  const [x, y] = M.place.start; M.ids().forEach((id, i) => M.put(id, x + [0, -1, 1, -2, 2][i % 5], y + 0.3));
  M.G.ph = 'vote'; M.G.wait = 0; M.G.last = Infinity; M.G.votes = {}; M.sfx('encounter'); M.refresh();
}
function check(M) {
  const G = M.G, ids = M.ids(); if (!ids.length) return;
  if (G.ph === 'ask' && ids.every((id) => G.yes[id])) toVote(M);
  else if (G.ph === 'vote' && ids.every((id) => G.votes[id])) reveal(M);
}
function reveal(M) {
  const G = M.G, C = caseOf(G), v = verdict(G, G.votes), c = personOf(G, G.c), ids = Object.keys(G.votes).filter((id) => G.votes[id].who), nm = (x) => personOf(G, x).name;
  G.ph = 'end'; G.right = v.right;
  const good = ids.filter((id) => G.votes[id].who === G.c && fits(G, G.votes[id].clue, G.c));
  const said = ids.map((id) => `${M.name(id)}：${nm(G.votes[id].who)}`), pages = []; for (let i = 0; i < said.length; i += 3) pages.push([null, said.slice(i, i + 3).join('\n')]);
  const lines = [[null, 'みんなの答えが出た。'], ...pages, [null, `みんなで名指しするのは…${v.who ? `${nm(v.who)}！` : 'だれもいない。'}`]];
  if (v.right) lines.push([null, `推理は、当たっていた！${good.length ? `\n決め手の証拠も合っていた人：${good.map((id) => M.name(id)).join('・')}` : ''}`]);
  else lines.push([null, `${v.who ? `${nm(v.who)}は、静かに首をふった。\n` : ''}…その時、後ろで、だれかが笑った。`], [c.name, C.wrong[c.id] || '…残念。見る目のない探偵さんたちだ。']);
  M.scene([...lines, ...truthLines(G)], 'boss');
}

// ───── ヒント ─────
function hint(M, id, lv) {
  const G = M.G, C = caseOf(G), left = mine(G, id)[0], t = '推理のヒント';
  if (left) {
    const who = left.by && personOf(G, left.by), s = left.spot && spotOf(M, left.spot), room = roomOf(M, who ? who.at : s.room);
    return { title: t, lines: [lv < 2 ? `${room}に、自分だけが気づける手掛かりが、まだある。` : who ? `${room}の${who.name}に「気になる事」を聞いてみよう。` : `${room}の「${s.name}」を調べてみよう。`] };
  }
  const said = G.said[id] || {}, b = found(G, id).flatMap((cid) => breaks(G, cid).map((who) => [clueOf(G, cid), who])).find(([, who]) => !said[who]);
  if (b) return { title: t, lines: [lv < 2 ? '話と合わない記録を、持っているようだ。本人に見せてみよう。' : `「${b[0].title}」を、${personOf(G, b[1]).name}に見せてみよう。`] };
  if (lv < 2) return { title: t, lines: ['自分の手掛かりは、もう全部見つけた。', M.ids().length > 1 ? 'みんなと伝え合って、事件の時刻に居場所の分からない人を探そう。' : '事件の時刻に、居場所の分からない人を探そう。'] };
  if (lv < 3) return { title: t, lines: [`事件が起きたのは、${slots(G)[G.t]}。`, G.swap ? '見られていたのは、仮面だけ。中の人が、同じとは限らない。' : 'その時の居場所を、1人ずつ確かめよう。'] };
  const other = C.people.filter((p) => p.id !== G.c && G.role[p.id] !== 'plain')[0] || C.people.find((p) => p.id !== G.c), two = C.people.filter((p) => p.id === G.c || p === other);
  return { title: t, lines: [lv < 4 ? '現場に残った決め手が、だれの物、だれの事か。2つをつなげてみよう。' : `疑いが残るのは、${two.map((p) => p.name).join('か')}だ。`] };
}

// 続きの 記録（mystery-save.js）: 今の 版の 事件と 合うか
function caseFits(G, P) {
  const C = caseOf(G), men = C.people.map((p) => p.id), N = C.slots.length, nums = (l) => Array.isArray(l) && l.every((i) => Number.isInteger(i) && i >= 0 && i < N), has = (o, k) => Object.hasOwn(o, k);
  return men.includes(G.c) && !!personOf(G, G.c).ways[G.way] && nums([G.t, G.f]) && (!G.swap || men.includes(G.swap)) && (!G.trait || C.traits.some((x) => x.id === G.trait)) && ['look', 'ask', 'vote', 'end'].includes(G.ph)
    && [G.role, G.at].every((o) => Object.keys(o).length === men.length && men.every((x) => has(o, x))) && men.every((x) => nums(G.at[x].S) && nums(G.at[x].H) && P.seats[personOf(G, x).at])
    && G.clues.length > 0 && G.clues.every((c) => (c.by ? men.includes(c.by) : P.spots.some((s) => s.id === c.spot)) && (!c.who || men.includes(c.who)) && (!c.S || nums(c.S)) && has(G.own, c.id))
    && Object.values(G.found).every((l) => l.every((x) => clueOf(G, x))) && Object.values(G.votes).every((v) => men.includes(v.who) && (!v.clue || clueOf(G, v.clue)));
}

MY_MODES.case = {
  check: caseFits,
  // 「始めよう」の 返事を 待って いた 時は、調べる 所から（答えを 選んで いる 途中は、そのまま）
  back(G) { if (G.ph === 'ask') Object.assign(G, { ph: 'look', yes: {}, wait: 0 }); },
  then: { boss: (M) => M.boss({ strong: !M.G.right }), notes(M) { for (const id of M.ids()) baseNotes(M, id); } },
  where: (M, id) => (M.G.ph === 'vote' ? '推理の時間' : M.G.ph === 'end' ? '答えが出た所' : `見つけた手掛かり${found(M.G, id).length}`),
  make({ star, ids, rng, past = new Set() }) {
    const R = makeRng(Math.floor(rng() * 4294967296));
    let G; for (let i = 0; i < 8; i++) { G = makeCase({ star, rng: R, ids }); if (!past.has(G.c)) break; } // 同じ 犯人を 続けない
    return { memo: [G.c], found: {}, said: {}, talk: {}, votes: {}, yes: {}, ph: 'look', wait: 0, last: Infinity, by: '', begun: 0, right: null, ...G }; // くじの 中身を 上書き しない
  },
  seats(M, ids) {
    const G = M.G, moved = moveClues(G, ids);
    for (const id of ids) { if (G.begun) baseNotes(M, id); gain(M, id, moved.filter(([cid, to]) => to === id && !clueOf(G, cid).any).map(([cid]) => clueOf(G, cid))); }
    if (OK.includes(G.ph)) check(M);
  },
  // 長く 手を 止めて いる 人の 分を、のこりの 人も 気づけるように（その 人の 分は そのまま）
  idle(M, id) {
    const G = M.G, l = G.clues.filter((c) => G.own[c.id] === id && !c.any); for (const c of l) c.any = 1;
    for (const s of M.sess()) if (s.charId !== id && !s.away) gain(M, s.charId, l);
  },
  spots(M) {
    const G = M.G, P = M.place;
    return [...caseOf(G).people.map((p) => ({ id: cardId(p.id), at: P.seats[p.at], name: p.name, room: p.at })), { id: TABLE, at: P.table, w: 1.6, name: '集合のベル', room: 'way' }];
  },
  look(M, id, s) {
    if (s.id === TABLE) {
      const n = mine(M.G, id).length;
      return { id: TABLE, title: '集合のベル', art: ['dev_bell', { place: M.st.key }], lines: ['鳴らすと、容疑者が集まり、推理が始まる。全員が、自分の画面で犯人と決め手の証拠を選ぶ。一番多い答えに決まる。', n ? '（自分だけが気づける手掛かりが、まだ残っていそうだ）' : '自分の手掛かりは、もう全部見つけた。'], acts: [{ a: 'go', label: '推理を始める', main: 1 }] };
    }
    if (s.id.startsWith('man:')) { const who = s.id.slice(4); return talkCard(M, id, who, q(personOf(M.G, who).hello)); }
    return lookSpot(M, id, s);
  },
  act(M, id, a, v, cid) {
    const G = M.G;
    if (cid === 'ready' && G.ph === 'ask') {
      if (a === 'yes') { G.yes[id] = 1; M.refresh(); check(M); } else if (a === 'no') { G.ph = 'look'; M.say(`${M.name(id)}は、もう少し調べたいようだ`, 4000); M.refresh(); }
      return null;
    }
    if (cid === 'vote' && G.ph === 'vote') {
      const who = v?.who, clue = String(v?.clue || '');
      if (a !== 'try' || G.votes[id] || !caseOf(G).people.some((p) => p.id === who)) return null;
      G.votes[id] = { who, clue: found(G, id).includes(clue) ? clue : '' }; G.last = G.wait; M.sfx('confirm'); M.refresh(); check(M); return null;
    }
    if (G.ph !== 'look') return null;
    if (cid === TABLE && a === 'go') { Object.assign(G, { ph: 'ask', by: id, yes: { [id]: 1 }, wait: 0 }); M.card(id, null); M.refresh(); check(M); return null; }
    if (cid.startsWith('man:')) return personOf(G, cid.slice(4)) ? talk(M, id, cid.slice(4), a, v) : null;
    return null;
  },
  force(M, id) { return M.G.ph === 'ask' ? ready(M, id) : M.G.ph === 'vote' ? voteCard(M, id) : null; },
  objs(M) {
    const G = M.G, P = M.place, l = caseOf(G).people;
    if (G.ph === 'vote' || G.ph === 'end') return l.map((p, i) => ({ id: cardId(p.id), s: `mysman:${p.id}`, x: P.start[0] + (i - (l.length - 1) / 2) * (l.length > 5 ? 1.15 : 1.4), y: P.start[1] - 1.25, d: 'down' })); // 集まった 容疑者
    return [...caseOf(G).people.map((p) => ({ id: cardId(p.id), s: `mysman:${p.id}`, x: P.seats[p.at][0], y: P.seats[p.at][1], d: 'down' })), { id: TABLE, s: 'mys_dev_bell', x: P.table[0], y: P.table[1] }];
  },
  block(M) { if (M.G.ph === 'vote' || M.G.ph === 'end') return []; const P = M.place, at = ([x, y]) => [Math.floor(x), Math.floor(y - 0.01)]; return [...caseOf(M.G).people.map((p) => at(P.seats[p.at])), at(P.table)]; },
  hud(M, id) { const G = M.G, n = found(G, id).length; return { s: G.ph === 'look' ? `自分の手掛かり　${n}／${n + mine(G, id).length}` : '推理の時間' }; },
  hint,
  tick(M, dt) {
    const G = M.G;
    if (!G.begun) { G.begun = 1; M.scene([...openingLines(G).map((t) => [null, t]), [null, '自分が見つけた事は、自分の手帳にだけ残る。\nチャットで伝え合って、犯人をつきとめよう！']].slice(0, M.ids().length < 2 ? -1 : undefined), 'notes'); return; }
    if (!OK.includes(G.ph)) return;
    G.wait += dt;
    if (G.ph === 'ask' && G.wait > ASK_MS) toVote(M);
    else if (G.ph === 'vote' && G.wait - G.last > LATE_MS && M.ids().every((id) => G.votes[id] || M.calm(id) > LATE_MS)) reveal(M);
    else if (G.ph === 'vote' && G.wait > VOTE_MS && M.ids().some((id) => G.votes[id])) reveal(M);
  },
  outro: (M) => endLines(M.G), // ボスに 勝った あとの 話（土台が 宝箱の 部屋の 前に 流す）
};
