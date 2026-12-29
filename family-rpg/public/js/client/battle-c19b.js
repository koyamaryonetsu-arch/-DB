// 第6部 第2章 第2幕の ボスの がめん（client/battle-c18.js に まざる。サーバーがわは shared/battle-c19b.js）※ ネタバレ注意
// ・鳴りやまず: ならんだ 仲間の 頭の 上に、その 人の 音。四角（打つ）・ひし形（呪文）・丸（いやし）・たて（守り）が、重なった 数だけ 横に ならぶ。「だまる」を えらんだ 人は 字で
// ・くすぶり: 上に 火の 印（点が 三つ・炎の 形・丸と 線）と 字。二つの けむりは、包んで いる 人・ボスの まわりに。赤い 時は ねらう 人へ 線が のびる
//   命令「あおぐ」は 相手を えらぶ まどを 開く（もう 包まれて いる 人は えらべない。とちゅうで 動いたら、まどの 中みも かわる）
// ・★ 色だけで 見分けさせない: 形と 字でも。点めつ しない
import { AOGU, AOGUB, DAMARU } from '../shared/data/abilities-c19b.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m21-props.js';
import './render/skfx-m21-mons.js';

export const C19_DAMARU = 'c19damaru', C19_AOGU = 'c19aogu';
export const SEND19B = { [C19_DAMARU]: DAMARU, [C19_AOGU]: AOGU }; // あおぐは 相手の まどから 送る（pick19b）
export const POSES19B = { nariyamazu: ['mimi', 'hibi', 'ware', 'waremimi', 'warehibi', 'tome'], kusuburi: ['aka', 'shiro', 'seki', 'oki', 'okiaka', 'okishiro', 'okiseki', 'tome'] };
const NOW = ['#3a2a08', '#ffe9a0'], SALT = ['#2c2840', '#ece4f8'], BAD = ['#6c1c14', '#ffe8dc'], ASH = ['#2c2628', '#f0e4dc'];
const item = (text, value, tag, disabled = false, info = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual', disabled, info });
const same = (a, b) => a != null && b != null && String(a) === String(b);
const has = (l, id) => (l || []).some((x) => same(x, id));
const people = (scene) => (scene?.allies?.() || []).filter((a) => a.kind !== 'guest');
const nameOf = (scene, id) => scene?.c?.get?.(id)?.name || people(scene).find((a) => same(a.id, id))?.name || '仲間';

// ───── 鳴りやまず ─────
export const OTO19 = { utsu: ['打つ', 'm21utsu', '#ffd0a0'], toku: ['呪文', 'm21toku', '#dcd0ff'], iya: ['いやし', 'm21iya', '#c8f4c8'], mamo: ['守り', 'm21mamo', '#cce8f8'] };
const otoOf = (c, id) => c.oto19?.[id] || null;
const rings = (c) => Object.keys(c.oto19 || {});

// ───── くすぶり ─────
export const FIRE19 = { ten: ['くすぶっている', 'm21ten', '#ffb890'], aka: ['赤い', 'm21aka', '#ff9a80'], shiro: ['白い：熱い', 'm21shiro', '#fff4dc'] };
const inKemu = (c, id) => has(c.kemu19, id);
const onBoss = (c) => (c.kemu19 || []).filter((id) => same(id, c.id)).length;
const goingBoss = (c) => Object.values(c.aogu19 || {}).filter((id) => same(id, c.id)).length;
const sentTo = (c, id) => Object.keys(c.aogu19 || {}).find((k) => same(c.aogu19[k], id)) ?? null;
const bare = (c) => c.iro19 === 'aka' && c.nera19 != null && !inKemu(c, c.nera19); // ねらわれた 人が、けむりの 外
export function targets19(c, scene) {
  const me = scene?.myActor?.id ?? scene?.myActor, n = onBoss(c), g = goingBoss(c);
  const l = people(scene).filter((a) => a.alive).map((a) => {
    const inn = inKemu(c, a.id), aim = c.iro19 === 'aka' && same(c.nera19, a.id), who = sentTo(c, a.id);
    const info = inn ? 'もう、けむりの中だ。' : who != null && !same(who, me) ? `${nameOf(scene, who)}が、あおぐ所だ。ほかの相手を、選ぼう。` : aim ? '次の番、はぜ火が来る！けむりの中なら、当たらない。' : 'けむりで包む。一人をねらう技が、当たらなくなる。攻撃は、弱くなる。';
    return item(same(a.id, me) ? `${a.name}（自分）` : a.name, { id: AOGU, target: a.id }, inn ? 'もう、けむりの中' : who != null ? `${nameOf(scene, who)}があおぐ` : aim ? 'ねらわれている' : 'けむりの外', inn, info);
  });
  l.push(item('くすぶり', { id: AOGUB }, n + g > 1 ? 'せきこむ所' : n + g ? 'あと一つで、せきこむ' : 'けむり二つで、せきこむ', false, n ? 'これで二つだ。くすぶりが、せきこむ！その間、だれも、かくれていない。' : 'くすぶりに、けむりを送る。二つそろうと、せきこんで、よく効く！'));
  return l;
}
// 相手を えらぶ まど。はじめの カーソル … ねらわれて いる 人（けむりの 外）→ ボスに 一つ かかって いれば ボス → けむりの 外の 人
export function pick19b(scene, c, at = null) {
  const l = targets19(c, scene), aim = l.findIndex((x) => !x.disabled && x.value.id === AOGU && bare(c) && same(x.value.target, c.nera19));
  const i = at ?? (aim >= 0 && sentTo(c, c.nera19) == null ? aim : onBoss(c) || goingBoss(c) ? l.length - 1 : l.findIndex((x) => !x.disabled));
  scene.showMenu(l, (it) => scene.send({ type: 'ability', ...it.value }), () => scene.openCommand(), 'だれへあおぐ？', (it) => scene.info?.(it?.info || ''), Math.max(0, i));
  scene.c19Fan = scene.menu;
}
// まどを 開いて いる 間に けむりが 動いたら、中みを 直す（カーソルは その まま）
export const again19b = (scene, c) => { if (scene.c19Fan && scene.menu === scene.c19Fan && c.alive && !c.down18) { if (c.open18) scene.openCommand?.(); else pick19b(scene, c, scene.menu.idx ?? 0); } };

export const KIT19B = {
  nariyamazu: {
    mark: (c) => {
      const n = rings(c).length;
      if (c.open18) return { text: 'しずまった：今だ！', col: NOW };
      if (c.mimi19) return n ? { text: '次の番、音が返る！', col: BAD } : { text: '音は無い：このまま待つ', col: SALT };
      if (Object.values(c.oto19 || {}).some((x) => x[1] > 2)) return { text: '音が、鳴り響いている', col: BAD };
      return { text: '続けた分だけ、返る', col: SALT };
    },
    urgent: (c, me) => !!c.mimi19 && !!otoOf(c, me),
    state: (c, me) => `${c.mimi19 ? 'm' : ''}${otoOf(c, me) ? 'o' : ''}${c.open18 ? 'h' : ''}`,
    note: (c) => `${JSON.stringify(c.oto19 || {})}|${c.mimi19}|${(c.dama19 || []).join()}|${c.open18}`,
    items: (c, me, scene) => {
      const mine = otoOf(c, me), left = rings(c).filter((id) => !has(c.dama19, id)), it = [item('だまる', C19_DAMARU, c.mimi19 ? (mine ? '急げ' : '音は無い') : mine ? `${OTO19[mine[0]][0]}×${mine[1]}を消す` : '音は無い', !c.mimi19 && !mine)], out = (info) => ({ items: it, info });
      if (c.open18) return out('自分の音に、くらくらしている。今なら、よく効く！');
      if (c.mimi19) {
        if (!mine) return out(left.length ? `${nameOf(scene, left[0])}の音が、残っている。みんな消えれば、返らない。` : 'みんなの音が、消えている。もう、返って来ない。');
        return out(mine[0] === 'mamo' ? '守りの音は、小さい。みんなで消せば、何も返らない。' : mine[1] > 2 ? '重なった音が、返って来る！だまって、消そう。' : 'あなたの音が、返って来る。みんなで、だまれば……。');
      }
      if (!mine) return out('同じ事を続けると、強くなる。重なった分だけ、返る。');
      if (mine[1] > 2) return out(`${OTO19[mine[0]][0]}の音が、三つ。いちばん強い。返る音も、大きい。`);
      return out(`${OTO19[mine[0]][0]}の音が、${mine[1] > 1 ? '二つ' : '一つ'}。続けると、強くなる。変えると、一つ目から。`);
    },
    say: (ev, warn, good) => {
      if (ev.c19nHibi) return good('しずまった！今だ！');
      if (ev.c19nWare) return warn('音が、消えきらない！', 'smash');
      if (ev.c19nKaeru) return warn(ev.c19nKaeru.n > 2 ? '大きな音が、返った！' : '音が、返って来た！', 'smash');
      if (ev.c19nMimi) return warn('音が、返って来るぞ！');
      return false;
    },
    down: '初めて、だまった',
  },
  kusuburi: {
    mark: (c, scene) => {
      if (c.open18) return { text: 'せきこんでいる：今だ！', col: NOW };
      if (c.iro19 === 'aka') return bare(c) ? { text: `${nameOf(scene, c.nera19)}を見ている！`, col: BAD } : { text: 'けむりが、かくしている', col: ASH };
      if (onBoss(c)) return { text: 'あと一つで、せきこむ', col: ASH };
      return { text: 'けむりは、二つだけ', col: ASH };
    },
    urgent: (c) => bare(c) && sentTo(c, c.nera19) == null,
    state: (c, me) => `${c.iro19}${bare(c) ? 'b' : ''}${c.open18 ? 's' : ''}${inKemu(c, me) ? 'k' : ''}${onBoss(c)}`,
    note: (c) => `${(c.kemu19 || []).join()}|${c.iro19}|${c.nera19}|${c.open18}|${JSON.stringify(c.aogu19 || {})}`,
    items: (c, me, scene) => {
      const it = [item('あおぐ', C19_AOGU, c.open18 ? 'せきこみ中' : bare(c) ? '急げ' : onBoss(c) ? 'あと一つ' : 'だれをかくす？', !!c.open18)], out = (info) => ({ items: it, info });
      const mine = inKemu(c, me), aim = same(c.nera19, me), who = c.nera19 != null ? sentTo(c, c.nera19) : null;
      if (c.open18) return out('火が、むき出しだ。今なら、よく効く！だれも、かくれていない。');
      if (c.iro19 === 'aka') {
        if (!bare(c)) return out(aim ? 'あなたは、けむりの中だ。はぜ火は、当たらない。' : `${nameOf(scene, c.nera19)}は、けむりの中だ。はぜ火は、当たらない。`);
        if (who != null) return out(`${nameOf(scene, who)}が、${aim ? 'あなた' : nameOf(scene, c.nera19)}へ、あおぐ所だ。`);
        return out(aim ? 'あなたが、ねらわれている！けむりを、自分へ。' : `${nameOf(scene, c.nera19)}が、ねらわれている！けむりを送ろう。`);
      }
      if (onBoss(c)) return out('くすぶりに、けむりが一つ。もう一つで、せきこむ！');
      if (c.iro19 === 'shiro') return out('火が白い。打つと、少し熱い。立て直すなら、今だ。');
      return out(mine ? 'けむりの中だ。当たりにくいが、攻撃も弱い。' : 'けむりは、二つだけ。包まれた人は、当たらないが、弱い。');
    },
    say: (ev, warn, good) => {
      if (ev.c19kSeki) return good('せきこんだ！今だ！');
      if (ev.c19kHaze?.hit) return warn('はぜ火が、当たった！', 'smash');
      if (ev.c19kFast) return warn('けむりを、吸い込むぞ！');
      if (ev.c19kSuu) return warn('けむりを、吸い込んだ！');
      if (ev.c19kAka) return warn('火が、赤い！');
      return false;
    },
    down: 'ゆれて、消えた',
  },
};

// 人の まどの しるし（札の 形と 置き場〈.sts の 先頭〉は battle-c18.js の CSS）
const tag = (k, bg, ring = '') => `.b-mem.${k} .sts::before { content: attr(data-c18v); background: ${bg}; }${ring ? `\n.b-mem.${k} { box-shadow: 0 0 0 2px ${ring} inset; }` : ''}`;
export const MARKS19B = ['c19b-oto', 'c19b-dama', 'c19b-kemu', 'c19b-nera'];
export const CSS19B = [tag('c19b-oto', '#5c4a80'), tag('c19b-dama', '#34607c', '#a8d4e8'), tag('c19b-kemu', '#5c5864'), tag('c19b-nera', '#a82c1c', '#e8604c')].join('\n');
export const LAMPS19B = {
  nariyamazu: [(c) => `${JSON.stringify(c.oto19 || {})}|${(c.dama19 || []).join()}`, (c, k, sts) => {
    const d = has(c.dama19, k), o = otoOf(c, k);
    if (d || o) sts?.setAttribute?.('data-c18v', d ? (o ? 'だまる' : '音は無い') : `${OTO19[o[0]][0]}×${o[1]}`);
    return { 'c19b-dama': d, 'c19b-oto': !d && !!o };
  }],
  kusuburi: [(c) => `${(c.kemu19 || []).join()}|${c.iro19}|${c.nera19}`, (c, k, sts) => {
    const inn = inKemu(c, k), aim = c.iro19 === 'aka' && same(c.nera19, k) && !inn;
    if (inn || aim) sts?.setAttribute?.('data-c18v', aim ? 'ねらわれている' : 'けむりの中');
    return { 'c19b-nera': aim, 'c19b-kemu': inn };
  }],
};

// ───────────── 仲間の ならびと 印の 絵 ─────────────
// H: battle-c18.js の 道具（faceOf・label・portrait・free・row）
export function sounds19(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0, at = (scene.c19Oto = scene.c19Oto || {});
  H.row(scene, x, c, cx, py, h, base, H, {
    over: (a, i, px, top) => {
      if (!a.alive) return;
      const o = otoOf(c, a.id), key = o ? o.join() : '', dama = has(c.dama19, a.id);
      if (at[a.id]?.key !== key) at[a.id] = { key, t0: at[a.id] ? t : -1e4 };
      if (o) {
        const u = Math.min(1, (t - at[a.id].t0) / 360), S = 13, n = o[1];
        for (let k = 0; k < n; k++) P(x, OTO19[o[0]][1], px + (k - (n - 1) / 2) * (S - 0.6), top - 5, S * (k === n - 1 ? 1 + Math.sin(u * Math.PI) * 0.4 : 1), { a: base }); // 重なった 時に、新しい 一つだけ ふくらむ
      }
      if (dama) H.label(x, o ? 'だまる' : '……', px, o ? top - 17 : top - 5, base, '#d4ecf8', 8);
      else if (o && c.mimi19) H.label(x, '！', px, top - 17, base, '#ff9a80', 12);
    },
  });
}
export function smoke19(scene, x, c, cx, py, w, h, base, H) {
  if (c.down18) return;
  const t = scene.time ?? 0, f = FIRE19[c.iro19] || FIRE19.ten, n = onBoss(c), at = (scene.c19Kemu = scene.c19Kemu || {});
  const fx = cx + Math.min(104, w * 0.5 + 8), fy = Math.max(H.free(scene).top + 22, py + 26);
  // ボスに かかった けむり（一つ … 片方だけ・二つ … 両わき）
  for (let i = 0; i < n; i++) P(x, 'm21kumo', cx + (i ? -1 : 1) * w * 0.42 + Math.sin(t / 900 + i) * 2, py + h * 0.56, Math.min(38, h * 0.32), { a: base * 0.85, sx: i ? -1 : 1 });
  let aim = null;
  H.row(scene, x, c, cx, py, h, base, H, {
    over: (a, i, px, top, hh) => {
      if (!a.alive) return;
      const inn = inKemu(c, a.id), who = sentTo(c, a.id), nera = c.iro19 === 'aka' && same(c.nera19, a.id);
      if (at[a.id]?.on !== inn) at[a.id] = { on: inn, t0: at[a.id] ? t : -1e4 };
      const u = Math.min(1, (t - at[a.id].t0) / 420);
      if (inn) P(x, 'm21moya', px + Math.sin(t / 800 + i) * 1.4, top + hh - 3, 44 * (0.6 + 0.4 * u), { a: base * 0.8 * u }); // 足もとだけ（ボスの 火を かくさない）
      if (nera) aim = { px, top, inn };
      if (who != null && !inn) P(x, 'm21uchiwa', px + 15, top + 4, 18, { a: base, r: 0.3 });
    },
  });
  // ねらう 線（炎の 印から、その 人の 頭へ）
  if (aim) {
    x.save(); x.lineCap = 'round'; x.setLineDash([6, 5]); x.lineDashOffset = -t / 60;
    for (const [lw, col] of [[4.4, '#5c1c10'], [2, aim.inn ? '#c8b0a8' : '#ffb49c']]) { x.globalAlpha = base * (aim.inn ? 0.6 : 0.95); x.lineWidth = lw; x.strokeStyle = col; x.beginPath(); x.moveTo(fx - 4, fy + 14); x.quadraticCurveTo(fx, (fy + aim.top) / 2 + 10, aim.px, aim.top - (aim.inn ? 12 : 15)); x.stroke(); }
    x.restore();
    if (!aim.inn) H.label(x, '！', aim.px, aim.top - 8, base, '#ff9a80', 14);
  }
  if (c.open18) { H.label(x, 'せきこみ中', fx, fy + 19, base, '#ffe9a0', 9); P(x, 'm21ten', fx, fy, 26, { a: base }); return; }
  P(x, f[1], fx, fy, (c.iro19 === 'aka' ? 34 : 28) * (1 + Math.sin(t / 420) * 0.03), { a: base });
  H.label(x, f[0], fx, fy + 21, base, f[2], 9);
}
