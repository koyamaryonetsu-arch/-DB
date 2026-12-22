// 家族の パーティーで まものが なかまに なった とき、いっしょに 戦った 家族の 酒場にも 同じ しゅるいの まものを
//
// ・受け取る 人（今の しくみ: 戦いに 出ていた リーダー。いなければ 魔物に ふれた 人）は 今の まま
//   （パーティー → 馬車 → 酒場の じゅん。world.js の offerBefriend・scripts.js の 'befriend'）
// ・「はい」で 仲間に した ときだけ、その 戦いに 出ていた ほかの 家族（人）の キャラの 酒場に 入る
//   （パーティー・馬車は かえない。レベルは befriendLevel()・名前は その 人の 仲間と かさならない もの・＋値なし）
//   - 戦いに 出ていた 人 … 戦いの おわりの ctx.sids（とちゅうから かけつけた 人・馬車に 乗った 人・
//     通信が とぎれて オートで 戦っていた 人も）。同じ パーティーでも 戦いに 出ていない 人・オフラインの 人は 入らない
//   - 家族の キャラの「うつし」（サポートの 仲間）は 入れない（その 人は 遊んでいない。ひとりの 時と 同じに するため）
//   - 酒場が いっぱい（ROSTER_MAX）なら、その 人に ふだんと 同じ「どうする？」の まどを 出す（第131回 M。下の befriendWait）
// ・知らせ: 遊んでいる 人には その 場で（戦いの けっかを とじてから）。今 いない 人は c.tavernNews に のこし、
//   つぎに 入った ときに 出す（world.js の takeTavernNews）
import { MONSTERS } from '../data/monsters.js?v=ffde3a3f3031';
import { addMonsterEntry } from './party.js?v=ffde3a3f3031';
import { MONSTER_FRIENDS } from '../data/companions.js?v=ffde3a3f3031';
// 第50回 N6: 家族から もらった 道具の 知らせも 同じ 所に のこす（world/gift.js）
import { giftNewsText } from './gift.js?v=ffde3a3f3031';

export const TAVERN_NEWS_MAX = 10;

// 戦いに 出ていた 家族（人）の キャラの id（受け取る 人を のぞく。同じ キャラは 1回）
export function befriendShare(sessions, receiver) {
  const out = [];
  for (const m of sessions || []) {
    const id = m?.charId;
    if (!id || m === receiver || id === receiver?.charId || out.includes(id)) continue;
    out.push(id);
  }
  return out;
}

// 今 遊んでいる（知らせが とどく）セッション
function liveSession(world, charId) {
  for (const m of world.sessions.values()) if (m.charId === charId && m.inWorld && m.conn && !m.away) return m;
  return null;
}

// 知らせの 文
export function tavernNewsText(n) {
  if (n?.gift) return giftNewsText(n);
  const sp = MONSTERS[n?.species]?.name || '魔物';
  const who = String(n?.who || '');
  if (n?.full) return `${sp}が${who}の仲間にもなりたそうだったが、\n酒場がいっぱいで入れなかった…\n（酒場でだれかと別れると入れるよ）`;
  const name = String(n?.name || sp);
  return `${name}が、ルミナの町の酒場で待っている！\n（${n?.from ? `${n.from}と一緒に戦った` : ''}${sp}が、${who}の仲間にもなった）`;
}

// 「はい」で 仲間に なった あと: 家族の 酒場にも 入れる。もどりち: { got: [入った 人], full: [いっぱいだった 人], spName }
//   第131回 M: いっぱいだった 人には、その 人の 手が あいた 時に ふだんと 同じ えらぶ まどを 出す（queueBefriendWait）
export function shareBefriend(world, s, species, level, share) {
  const got = [], full = [];
  const spName = MONSTERS[species]?.name || '';
  if (!Array.isArray(share) || !share.length || !spName) return { got, full, spName };
  const from = s?.char?.name || '';
  for (const id of share) {
    const c = world.data.characters[id];
    if (!c || c === s?.char) continue;
    const r = addMonsterEntry(c, species, level);
    if (!r.ok && !r.full) continue;
    if (r.full) {
      // 酒場が いっぱい: その 人の キャラに「まっている 魔物」を のこす（今 いない 人も、つぎに 入った 時に えらべる）
      if (queueBefriendWait(c, species, level, from)) full.push(c.name);
      continue;
    }
    const note = r.ok ? { species, name: r.name, from, who: c.name } : { species, from, who: c.name, full: true };
    (r.ok ? got : full).push(c.name);
    const m = liveSession(world, id);
    if (m) {
      world.send(m, { t: 'toast', text: tavernNewsText(note), afterBattle: true, sfx: r.ok ? 'join' : null });
      world.sendSelf(m);
    } else {
      const list = Array.isArray(c.tavernNews) ? c.tavernNews : [];
      c.tavernNews = [...list, note].slice(-TAVERN_NEWS_MAX);
    }
  }
  if (got.length || full.length) world.markDirty();
  return { got, full, spName };
}

// のこっている 知らせを 文に して けす（入った とき・つなぎなおした とき）
export function takeTavernNews(c) {
  if (!c || c.tavernNews === undefined) return [];
  const list = Array.isArray(c.tavernNews) ? c.tavernNews : [];
  delete c.tavernNews;
  return list.filter((n) => n && typeof n === 'object').map(tavernNewsText);
}

// ───────────── 第131回 M: 家族の 冒険に 加わって いる 時、自分の 酒場が いっぱいでも 選ばせる ─────────────
// 家族の 声（2026-12-13）「誰かの冒険に加わっている時に、酒場がいっぱいだと仲間にならない。普段の時と同じように、どうするか選ばせて」
// ・c.befriendWait … まっている 魔物の ならび（{ id, species, level, from }。BEFRIEND_WAIT_MAX まで。キャラと いっしょに のこる）
// ・その 人の 手が あいたら（台本・戦い・けっかの まどが ない 時。world.js の tick → checkBefriendWait）、
//   world.js の offerBefriend で ふだんと 同じ「はい／いいえ」→ いっぱいなら 4たく（world/farewell.js の befriendFullSteps）
// ・まどは その 人だけ（runSteps）。家族の ほかの 人は 待たない。えらぶ 前に 冒険が 進んでも 魔物は 待っている
// ・えらび おわる（仲間に した・いいえ・やめる）まで ならびから けさない（scripts.js の 'befriend' → dropBefriendWait）。
//   とちゅうで 通信が 切れても、つぎに 入った 時に また たずねる
export const BEFRIEND_WAIT_MAX = 5;

const waitOk = (w) => w && typeof w === 'object' && typeof w.id === 'string' && !!MONSTERS[w.species] && !!MONSTER_FRIENDS[w.species];

export function befriendWaitList(c) {
  return Array.isArray(c?.befriendWait) ? c.befriendWait.filter(waitOk) : [];
}

export function queueBefriendWait(c, species, level, from) {
  if (!c || !MONSTERS[species] || !MONSTER_FRIENDS[species]) return false;
  const id = 'w' + Date.now().toString(36) + Math.floor(Math.random() * 1e6).toString(36);
  const lv = Math.max(1, Math.floor(Number(level) || 1));
  c.befriendWait = [...befriendWaitList(c), { id, species, level: lv, from: String(from || '') }].slice(-BEFRIEND_WAIT_MAX);
  return true;
}

export function dropBefriendWait(c, id) {
  if (!c || c.befriendWait === undefined) return;
  const list = befriendWaitList(c).filter((w) => w.id !== id);
  if (list.length) c.befriendWait = list;
  else delete c.befriendWait;
}

// 手が あいて いれば、まっている 魔物の まどを 出す（world.js の tick から）
export function checkBefriendWait(world, s) {
  if (!s?.char || s.char.befriendWait === undefined) return false;
  if (!world.sessions.has(s.id) || !s.inWorld || s.busy || s.away || s.battleId || (s.reading && s.invuln > 0)) return false;
  const list = befriendWaitList(s.char);
  if (!list.length) {
    delete s.char.befriendWait;
    return false;
  }
  const w = list[0];
  world.offerBefriend(s, w.species, w.level, null, { wait: w.id, from: w.from });
  return !!s.busy;
}
