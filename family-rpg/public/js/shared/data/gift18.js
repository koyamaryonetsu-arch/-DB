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
