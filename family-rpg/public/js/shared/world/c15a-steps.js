// 第5部 第1章 第1幕（第150回 物語の 係）: 相棒が だれの うしろを 歩くか・首長の 足（しりもち・くぐりぬけ）。world.js から 読む
// ※ ネタバレ注意（docs/plan-part5.md）
// ・相棒: 卵が かえった あと、第5部の 土地（map.c15）だけ。はじめて 見た 顔（リーダーの キャラの c15pal）の 人の そばを 歩く。
//   その 人が 組に いない・第5部の 土地に いない 時は リーダー（いつも 1ぴき だけ）。戦いの わく・仲間の 数には 入らない（場所を 決めるのは 画面 client/c15-view.js）
// ・首長: 足が 下りる 時に その そばに いると「しりもち」を ついて 手前へ もどる（HPは へらない。何回でも）。くぐりぬけると 知らせ
import { MAPS } from '../maps/index.js';
import { C15A } from '../maps/c15a-flags.js';
import { footfalls, herdNow } from '../c15-herd.js';
import { partyOf } from './party.js';
import { palAway17 } from '../maps/c17c-flags.js'; // 第3章 第3幕の 終わり〜第4幕: 相棒は 船の 中

// 相棒の 大きさ（幕ごとに 大きく なる。第151回: 第2幕は ひざの 高さ・第153回: 第3幕は 肩の 高さ）
export const buddyStage = (flags) => (flags?.c17d_morning ? 6 : flags?.c16d_side ? 5 : flags?.c15d_start ? 4 : flags?.c15c_start ? 3 : flags?.c15b_start ? 2 : flags?.[C15A.hatch] ? 1 : 0);

// 乗り物の 絵の 段。相棒が いない 間は、村の 三本角（4段めの 顔）が 代わりに 乗せて くれる
export const rideStage = (flags) => (palAway17(flags) ? 4 : buddyStage(flags));

// その 人の そばを、相棒が 歩いて いるか（大きさ 1〜6。6は 第3章の あと。いなければ 0）
export function buddyAt(world, s) {
  if (!s?.inWorld || !MAPS[s.map]?.c15 || s.flying) return 0;
  const p = partyOf(world, s);
  const host = (p && world.sessions.get(p.leader)) || s;
  const st = buddyStage(host.char?.flags);
  if (!st || palAway17(host.char.flags)) return 0;
  const mates = (p ? p.members : [s.id]).map((id) => world.sessions.get(id)).filter((m) => m?.inWorld && MAPS[m.map]?.c15 && !MAPS[m.map].race16 && !m.flying);
  const holder = mates.find((m) => m.charId === host.char.c15pal) || mates.find((m) => m === host) || mates[0];
  if (holder !== s) return 0;
  if (world.qvScenes?.size) for (const g of world.qvScenes.values()) if (g.d.sitPal && !g.dead && g.people.includes(s)) return 0; // その 場面の 絵の 中に すわって いる（氷の中の昔話。第158回）
  return st;
}
// 同じ 地図の だれかの そばに いる 相棒（むいて 調べる）
export function buddyNear(world, s) {
  const p = partyOf(world, s);
  for (const id of p ? p.members : [s.id]) {
    const m = world.sessions.get(id);
    if (m?.map === s.map && Math.hypot(m.x - s.x, m.y - s.y) < 5 && buddyAt(world, m)) return true;
  }
  return false;
}

const BUMP = 0.95; // 足の そば（マス。大人の 足で）
export function tickC15a(world) {
  const now = world.now();
  for (const s of world.sessions.values()) {
    const map = s.inWorld && MAPS[s.map];
    // 歩いた マスを 数える（攻めの クエスト「大地のものさし」。data/quests-c15a-scripts.js）
    if (s.walk15) {
      const w = s.walk15, x = Math.floor(s.x), y = Math.floor(s.y);
      if (!map?.c15) s.walk15 = null;
      else if ((x !== w.x || y !== w.y) && !s.busy) { w.n += 1; w.x = x; w.y = y; }
    }
    const h = map && map.c15 ? map.herd : null;
    if (!h) { if (s.c15h) s.c15h = null; continue; }
    const last = s.c15h?.t || now;
    const st = (s.c15h ||= { t: now, side: 0, under: false, n: 0 });
    st.t = now;
    if (s.away || s.flying || Math.abs(s.y - h.y) > 9) { st.side = 0; st.under = false; continue; }
    const side = s.y > h.y + 2.4 ? 1 : s.y < h.y - 2.4 ? -1 : 0;
    if (side) {
      if (st.side && side !== st.side && st.under && !s.busy) {
        st.n += 1;
        world.send(s, { t: 'toast', text: st.n === 1 ? '首長の足の間をくぐり抜けた！' : `くぐり抜けた！（${st.n}回目）`, sfx: 'bond' });
      }
      st.side = side;
      st.under = false;
      continue;
    }
    if (herdNow(h, now).some((d) => Math.abs(d.x - s.x) < 5.5 * d.s)) st.under = true;
    if (s.busy || s.invuln > 0 || map.ride15) continue; // 相棒の 背中（第154回）なら、足の 間も へいき
    const hit = footfalls(h, last, now).find((f) => Math.hypot(f.x - s.x, (f.y - s.y) * 1.3) < BUMP * (f.s / 0.72));
    if (!hit) continue;
    const back = st.side || (s.y >= h.y ? 1 : -1);
    world.placeSession(s, s.map, s.x, h.y + 0.5 + back * 3.5, back > 0 ? 'up' : 'down', true);
    st.under = false;
    world.send(s, { t: 'toast', text: hit.s < 0.5 ? 'とすん！\n子どもの足にびっくりして、しりもちをついた' : 'ずしーん！\n地面がゆれてしりもちをついた', sfx: 'c15_stomp' });
  }
}
