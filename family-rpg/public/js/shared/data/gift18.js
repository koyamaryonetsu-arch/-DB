// 第6部: 人が 手渡す 見た目の 品（1人 1つ）。物語の 宝箱には 装備を 入れない（data/chest-swap.js の きまり）ので、見た目の 品は 人から わたす
//   ・話しかけた 人と、同じ 地図に いる 家族 みんなへ（まだ もらって いない 人だけ）。いなかった 人・切れて いた 人は、後で 自分で 話せば もらえる
//   ・しるしと 品は 同じ 時に つける（どこで 切れても、二重にも、もらい損ねにも ならない）。品が まだ 無い 間は、文も 出ない
import { ITEMS } from './items.js';
import { addItem } from '../stats.js';
import { partyOf } from '../world/party.js';
import { screenOld } from '../screen-maps.js';

//   screen … その 幕の 名前（c18b_side など。画面が その 幕を まだ 知らない 人には わたさない。第1幕は 品の 名前の 章の 番号だけで 分かる）
export const hand18 = (flag, item, talk, screen = item) => ['call', async (run) => {
  const w = run.world, me = run.init, it = ITEMS[item]; if (!it || !me.char || me.char.flags[flag] || screenOld(me, screen)) return;
  await run.runSteps(talk); if (run.aborted) return;
  const family = (partyOf(w, me)?.members || []).map((id) => w.sessions.get(id)).filter((m) => m && m !== me && m.inWorld && m.map === me.map && !m.away && !screenOld(m, screen));
  const l = [me, ...family].filter((m) => !m.char.flags[flag]);
  for (const m of l) { m.char.flags[flag] = true; addItem(m.char, item, 1); }
  if (l.includes(me)) { run.batch.push(['sfx', 'item']); run.say(`${me.char.name}は${it.name}を手に入れた！`); }
  for (const m of l) if (m !== me) { w.sendSelf(m); w.send(m, { t: 'toast', text: `${me.char.name}と一緒に、もらった！\n${it.name}を手に入れた` }); }
  w.markDirty?.();
}];

// 話しかけた 人 1人だけに わたす（家族は それぞれ 自分で 話して 1回）。第5部の お礼の 品（story-c16b.js の gift16）・発見帳の ごほうび（story-c15a-camp.js・story-c16-finds.js）
//   steps … 話 → 品・お金（後ろに まとめる）。話が 終わって から、しるしと 品を 同じ 時に つける
//   （前は 品の 後で しるしを つけて いて、もらい始めた その 時に 切れると、しるしだけ 無く、もう 1つ もらえた）
//   しるしが 無くて 品を 持って いる 人には、ふつうに わたす: 家族から もらった 物かも しれず、止めると 自分の 分を もらえなく なる
export const handMe = (flag, steps) => ['call', async (run) => {
  const me = run.init.char, parts = run.parts, k = steps.findIndex(([op]) => op === 'item' || op === 'gold'); if (!me || me.flags[flag]) return;
  run.parts = [run.init]; run.solo = true;
  try {
    await run.runSteps(steps.slice(0, k)); if (run.aborted || me.flags[flag] || !run.everyone.length) return; // とちゅうで 切れたら、また はじめから もらえる
    me.flags[flag] = true; const got = run.runSteps(steps.slice(k)); run.world.markDirty?.(); await got; // 品・お金の 段は 待たない（world/scripts.js）ので、ここまで 一息
  } finally { run.parts = parts; run.solo = false; }
}];
