// 第142回 Q: サブクエスト 12この 待って いる 人の だいほん（data/quests-v2-scripts.js の QV_SCRIPTS に まぜる）
//   遊びの 中みは 台本では なく 場面（world/qv-scenes-a.js・qv-scenes-b.js）。ここは 話す 所 だけ
import { S, N } from './fq-common.js';
import { QB_MEET, QB_EXTRA } from './quests-b.js';
import { qvFlag, qvKey, QV_TAKEN } from './quests-v2.js';

const popBits = (b) => [1, 2, 4, 8].filter((k) => b & k).length;
// 受けて いる 時に 出す 文（はじめから ない 物は during だけ）
const READY = { b2: (b) => popBits(b) >= 4, b9: (b) => popBits(b) >= 3 };

export function qbScripts({ QV_HOOKS, askSteps, acceptSteps, talk }) {
  const cmd = (id, c) => ['call', (run) => QV_HOOKS.scene?.(run, id, c)];
  const host = (q) => (x) => {
    const T = talk[q.id];
    if (!x.flag(qvFlag.met(q.id)) && !x.flag(q.wait)) return null;
    // おわった あと（もう 一度 遊べる 物は たずねる）
    if (x.flag(qvFlag.done(q.id))) {
      const after = T.after?.(x) || T.thanks;
      if (!T.again) return S(q.who, ...after);
      if (q.night && !x.night) return S(q.who, ...after);
      return [...S(q.who, ...after), ['choice', 'もう一度、遊ぶ？（ごほうびは、なし）', ['遊ぶ', 'やめておく'], [[...S(q.who, ...T.again), ['call', (run) => QV_HOOKS.again?.(run, q.id)]], []]]];
    }
    if (q.night && !x.night && T.day) return S(q.who, ...T.day);
    if (x.flag(qvFlag.on(q.id))) {
      const b = x.quest(qvKey(q.id, 'b')) || 0;
      const ready = READY[q.id]?.(b);
      const lines = S(q.who, ...(ready ? T.ready : T.during));
      if (T.start) return [...lines, ['choice', T.go || '始める？', T.start, [[cmd(q.id, 'start')], []]]];
      if (ready) return [...lines, ['choice', '始める？', ['始める', 'まだ'], [[cmd(q.id, 'start')], []]]];
      return [...lines, cmd(q.id, 'talk')];
    }
    // 一度 やめた（つづきから）
    if ((x.quest(qvKey(q.id)) || 0) >= QV_TAKEN) {
      return [...S(q.who, 'おかえり！　この前の続き、やる？'), ['choice', '続きをやる？', ['やる', '後で'], [[...acceptSteps(q), ...S(q.who, ...T.during.slice(-1))], []]]];
    }
    return [...S(q.who, ...T.ask), askSteps(q)];
  };
  return {
    ...Object.fromEntries(QB_MEET.map((q) => [q.npc, host(q)])),
    // おわった あとに 町や 洞窟に いる 人と 物（data/quests-b.js の QB_EXTRA）
    ...Object.fromEntries(QB_EXTRA.map((e) => [e.id, (x) => (e.say ? S(e.name, ...(typeof e.say === 'function' ? e.say(x) : e.say)) : N(...e.look))])),
  };
}
