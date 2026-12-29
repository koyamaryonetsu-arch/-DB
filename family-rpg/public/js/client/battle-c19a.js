// 第6部 第2章 第1幕の ボスの がめん（client/battle-c18.js に まざる。サーバーがわは shared/battle-c19a.js）※ ネタバレ注意
// ・ねこそぎ: 手前に 三つの 所（左・真ん中・右）。芽・つぼみ・実は 形と 字で。ひげが のびた 実へは 根が のびる。つむと えらんだ 人は その 所の 上に 顔
//   命令「つむ」は 所を えらぶ まどを 開く（とちゅうで 育ったら、まどの 中みも かわる）
// ・ながあめ: 上に 三つの 空（今・次・その次）。点・たての線・折れ線・下へ ひろがる 光と 字で。仲間の 上に 開いた かさ（あと いくつの 空か）
// ・★ 色だけで 見分けさせない: 形と 字でも。点めつ しない
import { PICK, KASA } from '../shared/data/abilities-c19a.js';
import { P } from './render/skfx-k1-kit.js';
import './render/skfx-m20-props.js';
import './render/skfx-m20-mons.js';

export const C19_TSUMU = 'c19tsumu', C19_KASA = 'c19kasa';
export const SEND19A = { [C19_TSUMU]: PICK[2], [C19_KASA]: KASA }; // つむは 所の まどから 送る（pick19）
const HIKU = ['zaa', 'kami', 'hare'];
export const POSES19A = { nekosogi: ['futo', 'futo2', 'hige', 'higefuto', 'higefuto2', 'tome'], nagaame: [...HIKU, 'hiku', ...HIKU.map((k) => `hiku${k}`), 'tome'] };
const NOW = ['#3a2a08', '#ffe9a0'], RAIN = ['#1c3044', '#e4f2f8'], BAD = ['#6c1c14', '#ffe8dc'], LEAF = ['#24341c', '#e8f4d4'];
const item = (text, value, tag, disabled = false, info = '') => ({ html: `<span class="dual-cmd">${text}</span>${tag ? `<span class="tag">${tag}</span>` : ''}`, value, cls: 'k-dual', disabled, info });
const nameOf = (scene, id) => scene?.c?.get?.(id)?.name || (scene?.allies?.() || []).find((a) => a.id === id)?.name || '仲間';
const same = (a, b) => a != null && b != null && String(a) === String(b);
const has = (l, id) => (l || []).some((x) => same(x, id));

// ───── ねこそぎ ─────
export const SPOT19 = ['左', '真ん中', '右'], GROW19 = ['土', '芽', 'つぼみ', '実'];
const max = (c) => Math.max(0, ...(c.me19 || []));
const pickedBy = (c, i) => c.tsumu19?.[i] ?? null;
const reachOpen = (c) => c.hige19 != null && pickedBy(c, c.hige19) == null;
const EFFECT = ['', '残りが育つ', 'みんな少し回復', '次の攻撃が大きい'];
const DETAIL = ['今は、土だけだ。', '芽をつむ。残りの芽が、一段、育つ。', 'つぼみをつむ。みんなの体力が、少しもどる。残りは、一段、育つ。', '実をつんで、食べる。次の攻撃が、大きくなる！残りは、一段、育つ。'];
export function spots19(c, scene) {
  return (c.me19 || []).map((v, i) => {
    if (v < 0) return null;
    const who = pickedBy(c, i), reach = same(c.hige19, i);
    return item(`${SPOT19[i]}　${GROW19[v]}`, i, who != null ? `${nameOf(scene, who)}がつむ` : reach ? 'ひげがのびている' : v ? EFFECT[v] : '土だけ', !v, who != null ? `${nameOf(scene, who)}が、つむ所だ。ほかの所を、選ぼう。` : reach ? `ひげが、のびている。先につめば、食べられない。次の攻撃も、大きくなる！` : DETAIL[v]);
  }).filter(Boolean);
}
// 所を えらぶ まど。はじめの カーソル … ひげが のびた 実 → 実 → いちばん 育った 所
export function pick19(scene, c, at = null) {
  const l = spots19(c, scene);
  let i = at ?? l.findIndex((x) => reachOpen(c) && x.value === c.hige19);
  if (i < 0) for (let v = 3; v > 0 && i < 0; v--) i = l.findIndex((x) => c.me19[x.value] === v && pickedBy(c, x.value) == null);
  scene.showMenu(l, (it) => scene.send({ type: 'ability', id: PICK[it.value] }), () => scene.openCommand(), 'どこをつむ？', (it) => scene.info?.(it?.info || ''), Math.max(0, i));
  scene.c19Sub = scene.menu;
}
// まどを 開いて いる 間に 育ったら、中みを 直す（カーソルは その まま）
export const again19 = (scene, c) => { if (scene.c19Sub && scene.menu === scene.c19Sub && c.alive && !c.down18) pick19(scene, c, scene.menu.idx ?? 0); };

// ───── ながあめ ─────
export const SKYNAME19 = { ko: '小雨', zaa: 'どしゃ降り', kami: '雷', hare: '晴れ間' };
const kasaOf = (c, id) => c.kasa19?.[id] || null;
const hostOf = (c, id) => Object.keys(c.kasa19 || {}).find((k) => same(c.kasa19[k].in, id)) ?? null; // この 人が 入って いる かさの 人
const anyOpen = (c) => Object.keys(c.kasa19 || {})[0] ?? null;

export const KIT19A = {
  nekosogi: {
    mark: (c) => {
      if (c.hige19 != null) return { text: reachOpen(c) ? '次の番、実を食べる！' : '食べられる前に、つむ', col: BAD };
      if (max(c) === 3) return { text: '実がなった：つもう', col: NOW };
      if (c.futo19) return { text: c.futo19 > 1 ? '二回り、太っている' : '一回り、太っている', col: BAD };
      return { text: max(c) === 2 ? 'つぼみ：次は実になる' : '芽が、育っている', col: LEAF };
    },
    urgent: (c, me) => reachOpen(c) && !has(c.big19, me),
    state: (c, me) => `${max(c)}${reachOpen(c) ? 'r' : ''}${has(c.big19, me) ? 'b' : ''}`,
    note: (c) => `${(c.me19 || []).join()}|${c.hige19}|${c.futo19}|${(c.big19 || []).join()}|${JSON.stringify(c.tsumu19 || {})}`,
    items: (c, me, scene) => {
      const n = max(c), it = [item('つむ', C19_TSUMU, reachOpen(c) ? '急げ' : ['土だけ', '芽だけ', 'つぼみがある', '実がある'][n], !n)], out = (info) => ({ items: it, info });
      const who = c.hige19 != null ? pickedBy(c, c.hige19) : null;
      if (has(c.big19, me)) return out('力が、わいている。次の攻撃は、とても大きい！');
      if (who != null) return out(`${nameOf(scene, who)}が、${SPOT19[c.hige19]}の実をつむ所だ。`);
      if (c.hige19 != null) return out(`ひげが、${SPOT19[c.hige19]}の実へのびている。食べられると、太る！`);
      if (n === 3) return out('実がなった。つんだ人の、次の攻撃が、大きくなる！');
      if (c.futo19) return out('太って、力がましている。実の力の一撃で、もどせる。');
      return out('一つつむと、残りが育つ。実をつめば、次の一撃が大きい。');
    },
    say: (ev, warn, good) => {
      if (ev.c19nEat) return warn(ev.c19nEat.grow > 1 ? '食べられた！二回り目だ' : '食べられた！太った！', 'smash');
      if (ev.c19nBig) return good('実の力の、一撃だ！');
      if (ev.c19nPick?.v === 3) return good('実を、つんだ！');
      if (ev.c19nFast) return warn('実になるのが、早い！');
      if (ev.c19nReach) return warn('ひげが、実へのびた！');
      return false;
    },
    down: 'ひげが、土を放した',
  },
  nagaame: {
    mark: (c) => {
      const next = c.sky19?.[1];
      if (c.ochi19) return { text: '雷が落ちた：今だ！', col: NOW };
      if (c.sky19?.[0] === 'hare') return { text: '晴れ間：今だ！', col: NOW };
      if (c.soon19) return { text: `次の番、${SKYNAME19[next]}だ`, col: next === 'zaa' || next === 'kami' ? BAD : RAIN };
      return { text: `次の空は、${SKYNAME19[next]}`, col: RAIN };
    },
    urgent: (c, me) => c.sky19?.[1] === 'zaa' && c.sky19?.[2] !== 'kami' && anyOpen(c) == null && !(c.hiraku19 || []).length && me != null,
    state: (c, me) => `${(c.sky19 || []).join()}${kasaOf(c, me) ? 'o' : ''}${hostOf(c, me) != null ? 'i' : ''}`,
    note: (c) => `${(c.sky19 || []).join()}|${c.ochi19}|${c.soon19}|${JSON.stringify(c.kasa19 || {})}|${(c.hiraku19 || []).join()}`,
    items: (c, me, scene) => {
      const [now, next, then] = c.sky19 || [], mine = kasaOf(c, me), host = hostOf(c, me), open = anyOpen(c), soon = (c.hiraku19 || []).find((id) => !same(id, me));
      const it = [item('かさを開く', C19_KASA, mine ? '開いている' : `${SKYNAME19[next]}→${SKYNAME19[then]}`, !!mine)], out = (info) => ({ items: it, info });
      if (c.ochi19) return out('雷が、ながあめに落ちた。今なら、よく効く！');
      if (now === 'hare' && !c.soon19) return out('雲が、切れている。今なら、よく効く！');
      if (next === 'kami') return out(mine ? '次は、雷。あなたのかさに、落ちる。身を守ろう！' : open != null ? `次は、雷。${nameOf(scene, open)}のかさに、落ちる。` : '次は、雷。だれも開かなければ、ながあめに落ちる。');
      if (next === 'zaa') {
        if (mine || host != null) return out('次は、どしゃ降り。かさの中だ。傷は、四分の一ですむ。');
        if (soon != null) return out(`${nameOf(scene, soon)}が、かさを開く所だ。`);
        return out(then === 'kami' ? '次は、どしゃ降り。その次は、雷。開くと、雷を呼ぶ。' : '次は、どしゃ降り。かさの中なら、傷は四分の一だ。');
      }
      if (now === 'hare') return out('雲が、切れている。今なら、よく効く！');
      return out('かさは、二つの空の間、開いたまま。雷は、開いたかさに、落ちる。');
    },
    say: (ev, warn, good) => {
      const s = ev.c19aSky;
      if (s?.now === 'kami') return s.hit != null ? good('ながあめに、落ちた！', 'thunder') : warn('かさに、落ちた！', 'thunder');
      if (s?.now === 'zaa') return warn('どしゃ降りだ！', 'wind');
      if (s?.now === 'hare') return good('雲が切れた！今だ！');
      if (ev.c19aFast) return warn('空の移りが、早い！');
      return false;
    },
    down: 'うすく、ほどけて行く',
  },
};

// 人の まどの しるし（札の 形と 置き場〈.sts の 先頭〉は battle-c18.js の CSS）
const tag = (k, bg, ring = '') => `.b-mem.${k} .sts::before { content: attr(data-c18v); background: ${bg}; }${ring ? `\n.b-mem.${k} { box-shadow: 0 0 0 2px ${ring} inset; }` : ''}`;
export const MARKS19A = ['c19-big', 'c19-pick', 'c19-kasa', 'c19-in'];
export const CSS19A = [tag('c19-big', '#8c5c10', '#f0c060'), tag('c19-pick', '#4c5c30'), tag('c19-kasa', '#34507c', '#a8c4e8'), tag('c19-in', '#34607c')].join('\n');
export const LAMPS19A = {
  nekosogi: [(c) => `${(c.big19 || []).join()}|${JSON.stringify(c.tsumu19 || {})}`, (c, k, sts) => {
    const big = has(c.big19, k), i = Object.keys(c.tsumu19 || {}).find((q) => same(c.tsumu19[q], k));
    if (big || i) sts?.setAttribute?.('data-c18v', big ? '実の力' : `${SPOT19[i]}をつむ`);
    return { 'c19-big': big, 'c19-pick': !big && i != null };
  }],
  nagaame: [(c) => `${JSON.stringify(c.kasa19 || {})}|${(c.hiraku19 || []).join()}`, (c, k, sts) => {
    const mine = kasaOf(c, k), inn = hostOf(c, k) != null, soon = has(c.hiraku19, k);
    if (mine || inn || soon) sts?.setAttribute?.('data-c18v', mine ? `かさ・あと${mine.left}` : inn ? 'かさの中' : 'かさを開く');
    return { 'c19-kasa': !!mine, 'c19-in': !mine && (inn || soon) };
  }],
};

// ───────────── 床の 絵 ─────────────
// H: battle-c18.js の 道具（faceOf・label・portrait・free・row）
const ART = ['m20tsuchi', 'm20me', 'm20tsubomi', 'm20mi'];
export function sprouts19(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0, up = H.portrait(), S = up ? 36 : 34, gap = up ? 66 : 74, at = (scene.c19At = scene.c19At || {});
  const y = Math.min(py + h - (up ? 22 : 13), H.free(scene).bottom - S * 0.62 - 7.5);
  (c.me19 || []).forEach((v, i) => {
    if (v < 0) return;
    const px = cx + (i - 1) * gap, reach = same(c.hige19, i), who = pickedBy(c, i);
    if (at[i]?.v !== v) at[i] = { v, t0: at[i] ? t : -1e4 };
    const u = Math.min(1, (t - at[i].t0) / 420), k = 1 + Math.sin(u * Math.PI) * 0.16; // 育った 時に 1回だけ ふくらむ
    x.save(); x.globalAlpha = base * 0.3; x.fillStyle = '#081018'; x.beginPath(); x.ellipse(px, y + S * 0.42, S * 0.42, 3.6, 0, 0, 7); x.fill(); x.restore();
    if (reach) { // ねこそぎから のびて 来る ひげ
      const sway = Math.sin(t / 520) * 2, x0 = cx + (i - 1 || 0.7) * 16, y0 = py + h * 0.52, xm = px + (i === 1 ? 16 : 0);
      x.save(); x.lineCap = 'round';
      for (const [lw, col] of [[7, '#1c1a1c'], [4.4, '#c4b498'], [1.4, '#f0e6d0']]) { x.globalAlpha = base; x.lineWidth = lw; x.strokeStyle = col; x.beginPath(); x.moveTo(x0, y0); x.quadraticCurveTo(xm + sway * 2, y0 - 22, px + sway, y - S * 0.5); x.stroke(); }
      x.restore();
      x.save(); x.globalAlpha = base; x.strokeStyle = '#ffb49c'; x.lineWidth = 2; x.setLineDash([5, 4]); x.beginPath(); x.ellipse(px, y + S * 0.42, S * 0.56, 6, 0, 0, 7); x.stroke(); x.restore();
    }
    P(x, ART[v], px, v ? y : y - S * 0.3, S * k, { a: base }); // 土は 小さな 山（字に かくれない 高さ）
    if (who != null) { const a = (scene.allies?.() || []).find((q) => same(q.id, who)); if (a) { const img = H.faceOf(a), HH = S * 0.6, W = (img.width / img.height) * HH; x.save(); x.globalAlpha = base; x.imageSmoothingEnabled = true; x.drawImage(img, px + S * 0.42 - W / 2, y + S * 0.42 - HH, W, HH); x.restore(); } }
    if (who != null) H.label(x, 'つむ所', px, y - S * 0.66, base, '#d8f4b0', 11);
    H.label(x, `${reach && who == null ? '▼' : ''}${SPOT19[i]} ${GROW19[v]}`, px, y + S * 0.62, base, reach && who == null ? '#ffb49c' : v === 3 ? '#ffe9a0' : '#e8e4d4', v === 3 ? 11 : 10);
  });
}
const SKYART = { ko: 'm20ko', zaa: 'm20zaa', kami: 'm20kami', hare: 'm20hare' };
export function sky19(scene, x, c, cx, py, w, h, base, H) {
  void w;
  if (c.down18) return;
  const t = scene.time ?? 0, up = H.portrait(), l = c.sky19 || [], key = l.join(), had = (scene.c19Sky = scene.c19Sky || { key, t0: -1e4 });
  if (had.key !== key) Object.assign(had, { key, t0: t });
  const u = 1 - (1 - Math.min(1, (t - had.t0) / 520)) ** 3, y = Math.max(34, H.free(scene).top + 33), x0 = cx - 102;
  // 右の 空が、一つ 左へ ずれて 来る
  const X = [x0, x0 + 40, x0 + 77, x0 + 108], SZ = [32, 24, 21, 16];
  l.slice(0, 3).forEach((s, i) => {
    const px = X[i + 1] + (X[i] - X[i + 1]) * u, S = SZ[i + 1] + (SZ[i] - SZ[i + 1]) * u, a = base * (i === 2 ? u : 1);
    x.save(); x.globalAlpha = a * (i ? 0.5 : 0.72); x.fillStyle = '#0c1420'; x.beginPath(); x.ellipse(px, y, S * 0.6, S * 0.56, 0, 0, 7); x.fill();
    x.globalAlpha = a; x.strokeStyle = i ? '#a8bccc' : '#ffe9a0'; x.lineWidth = i ? 1 : 1.8; x.stroke(); x.restore();
    P(x, SKYART[s], px, y, S * 0.92, { a });
    H.label(x, ['今', '次', 'その次'][i], px, y - S * 0.62 - 3, a, i ? '#d8e4ec' : '#ffe9a0', 8);
    H.label(x, SKYNAME19[s], px, y + S * 0.62 + 5, a, '#ffffff', i ? 7 : 8);
  });
  H.row(scene, x, c, cx, py, h, base, H, {
    over: (a, i, px, top) => {
      if (!a.alive) return;
      const mine = kasaOf(c, a.id), host = hostOf(c, a.id), soon = has(c.hiraku19, a.id);
      const roof = (k, a) => { x.save(); x.beginPath(); x.rect(px - 40, top - 60, 80, 64); x.clip(); P(x, 'm20kasa', px, top + 3 + Math.sin(t / 900 + i) * 0.8, k, { a }); x.restore(); }; // 柄が 顔に かからない ように、上の 布だけ
      if (mine) { roof(42, base); H.label(x, `あと${mine.left}`, px, top - 21, base, '#ffe9a0', 9); } else if (host != null) { roof(32, base * 0.8); H.label(x, '中', px, top - 16, base, '#d8e4ec', 9); } else if (soon) P(x, 'm20kasatoji', px + 13, top + 14, 24, { a: base });
    },
  });
}
