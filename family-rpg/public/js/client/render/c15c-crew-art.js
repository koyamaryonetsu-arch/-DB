// 第5部 第1章 第3幕（第153回）: 船団の 人と チクタクの 地図の 絵・顔（res 8。名前と 色は c15c-crew-look.js、形は c15c-crew-parts.js）
//   c15c_captain（ツリバリ船長）・c15c_ukio（ウキ）・c15c_omori（オモリ）・c15c_reel（リール）・c15c_tick（チクタク。大きい）
//   うしろに _odoroku（びくっ）・_warau（うれしい）・_sabishii（しょんぼり）・_gaman（泣きべそ）。なにも つけない … ふだん（船長は えらそう）
//   大きい 顔: <ID>_face・<ID>_face_<気もち>（40×40）
//   チクタクだけ: _hug（船長へ うでを のばす）。どの 絵も 2コマで しっぽを ふり、おなかの 時計が 光る
//   c15c_barrel … 転がる たる（2コマで 半分ずつ まわる）・c15c_barrel_0〜7 … 1周を 8つに 分けた 絵（役者で じゅんに 出すと なめらか。左へ 転がる。みぎむきは 右へ）
import { at } from './mon-fine-kit.js';
import { kit } from './c15-kit.js';
import { render, C14A_MOODS } from './c14a-npc-art.js';
import { captain, ukio, omori, reel, tick, barrel } from './c15c-crew-parts.js';

const V = { down: 'front', left: 'side', up: 'back' };
const man = (paint, size, k, face, bob = 0.7) => ({ size, paint: (cv, d, f, m) => paint(kit(cv, at(d === 'left' ? 1 : 0, 0, 0, k)), { v: V[d], w: f ? 1 : -1, b: f ? bob : 0, mood: m }), bust: (cv, m) => paint(kit(cv, at(face[0], face[1], m === 'warau' ? -0.03 : m === 'sabishii' ? 0.04 : 0, face[2])), { v: 'front', w: 0, mood: m, ...face[3] }) });
const WHO = {
  c15c_captain: man(captain, [42, 40], 0.98, [0, 35.6, 1.44, {}]),
  c15c_ukio: man(ukio, [24, 32], 0.84, [0, 34, 1.6, { b: 1.6 }]),
  c15c_omori: man(omori, [28, 34], 0.9, [0, 45, 1.56, {}]),
  c15c_reel: man(reel, [22, 36], 0.86, [0, 43, 1.5, {}]),
  c15c_tick: { size: [70, 60], paint: (cv, d, f, m) => { const hug = m === 'hug'; tick(kit(cv, at(d === 'left' ? -9 : -4, 0, 0, 1.32)), { v: V[d], w: f ? 1 : -1, sway: f ? 1 : -1, glow: f ? 1 : 0.35, t: f ? 0.12 : 0, mood: hug ? 'warau' : m, hug }); }, bust: (cv, m) => tick(kit(cv, at(0, 53, m === 'sabishii' ? 0.05 : 0, 1.6)), { v: 'front', w: 0, sway: 0.4, glow: 1, t: 0.12, b: 0, mood: m }) },
};
const IDS = Object.keys(WHO);
export function paintC15cCrew(kind, dir, f) {
  { const b = /^c15c_barrel(?:_([0-7]))?$/.exec(kind); if (b) { const p = render([27, 22], 1, (cv) => barrel(kit(cv, at(-1, -19.4, 0, 1)), b[1] ? -b[1] / 8 * 6.2832 : (f % 2) * 3.1416 + 0.2)); return { done: dir === 'right' ? p.flipX() : p }; } }
  const id = IDS.find((k) => kind === k || kind.startsWith(`${k}_`)); if (!id) return null;
  const l = kind.slice(id.length + 1).split('_').filter(Boolean), face = l[0] === 'face' && !!l.shift(), mood = l[0] || '', o = WHO[id];
  if (l.length > 1 || !(C14A_MOODS.includes(mood) || (mood === 'hug' && id === 'c15c_tick' && !face))) return null;
  if (face) return { done: render([40, 40], 1, (cv) => o.bust(cv, mood)) };
  const p = render(o.size, 1, (cv) => o.paint(cv, dir === 'right' ? 'left' : dir, f % 2, mood)); return { done: dir === 'right' ? p.flipX() : p };
}
export const C15C_CREW_SPECIALS = [...IDS.flatMap((id) => C14A_MOODS.flatMap((m) => [m ? `${id}_${m}` : id, m ? `${id}_face_${m}` : `${id}_face`])), 'c15c_tick_hug', 'c15c_barrel', ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `c15c_barrel_${i}`)];
