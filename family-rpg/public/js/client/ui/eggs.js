// 第117回 T班: 魔物の 卵（メニューの「道具」の「魔物の卵」タブ・卵の 絵・ようすの まど）
// 家族の 声:「報酬に 魔物の 卵。卵は 歩いた 歩数で かえる」
//   ・卵の 絵は 歩くと ひびが 入る（eggStage。0〜4）。ようすは ことばで（あと 何歩 かは 数で 出さない）
//   ・あたためる 卵は 3こ まで。ほかは 卵の 預かり所（ここで あたためる・預ける を えらぶ）
//   サーバーの しくみは shared/world/eggs.js、きまりは shared/data/eggs.js
import { byAt } from '../../shared/got-order.js';
import { el, ListMenu, esc } from './dom.js';
import { makeCanvas, ctxOf } from '../render/pixel.js';
import { hash2 } from '../../shared/rng.js';
import { eggName, eggRarLabel, eggWords, eggStage, EGG_WARM_MAX } from '../../shared/data/eggs.js';

const CSS = `
.egg-view { width: min(92vw, 400px); z-index: 5; background: var(--win-solid); align-items: center; gap: 0.4em; }
.egg-view .egg-title { align-self: stretch; }
.egg-view canvas { image-rendering: pixelated; }
.egg-view .egg-info { align-self: stretch; white-space: pre-wrap; line-height: 1.55; }
.egg-view .menu { align-self: stretch; }
.menu .tag.egg-warm { color: #ffb070; border-color: rgba(255, 176, 112, 0.6); }
.menu .tag.egg-box { color: var(--muted); }
.menu .tag.egg-r { color: #8fd0ff; }
.menu .tag.egg-sr { color: #2a1c00; background: linear-gradient(180deg, #ffe98a, #e8b830); border-color: #ffe27a; }
.egg-pop canvas { image-rendering: pixelated; }
.egg-shake { animation: eggshake 0.35s ease-in-out infinite; }
@keyframes eggshake { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-9deg); } 75% { transform: rotate(9deg); } }
`;
let cssDone = false;
function ensureCss() {
  if (cssDone || typeof document === 'undefined') return;
  cssDone = true;
  document.head.append(el('style', { text: CSS }));
}

// テーマの 色（から・もよう）
const EGG_COLORS = {
  lava: ['#f08060', '#c03a22', '#ffd66b'], ice: ['#d8f0ff', '#7ab8e8', '#ffffff'], earth: ['#d8b888', '#8a6238', '#f0e0c0'],
  bolt: ['#fff0a0', '#e0b020', '#7a5ad8'], water: ['#8ac0f8', '#2a6ad0', '#e0f4ff'], wind: ['#c8f4dc', '#5ab890', '#ffffff'],
  dark: ['#8a6aa8', '#3a2250', '#d8b0ff'], forest: ['#a8e090', '#4a9a3a', '#f0f8a0'], light: ['#fffbe8', '#f0c850', '#ffffff'],
  machine: ['#c8c8d0', '#6a6a78', '#e0b040'],
};

// 卵の 絵（20×24 の ドット。scale … 1ドットの 大きさ）。ひびは ステージで ふえる。超レアは 星・金の 地図の 卵は 金の ふち
export function eggCanvas(egg, scale = 3) {
  ensureCss();
  const W = 20, H = 24;
  const cv = makeCanvas(W * scale, H * scale);
  const x = ctxOf(cv);
  const [base, dark, spot] = EGG_COLORS[egg?.theme] || EGG_COLORS.earth;
  const seed = Array.from(String(egg?.id || 'egg')).reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) & 0xffff, 7);
  const px = (i, j, c) => { x.fillStyle = c; x.fillRect(i * scale, j * scale, scale, scale); };
  const inside = (i, j) => {
    const cx = 9.5, cy = 13.2;
    const ry = j < cy ? 11.5 : 9.6;
    return ((i - cx) / 8.6) ** 2 + ((j - cy) / ry) ** 2 <= 1;
  };
  for (let j = 0; j < H; j++) {
    for (let i = 0; i < W; i++) {
      if (!inside(i, j)) continue;
      const edge = !inside(i - 1, j) || !inside(i + 1, j) || !inside(i, j - 1) || !inside(i, j + 1);
      let c = base;
      if (edge) c = egg?.gold ? '#e8b830' : '#2a1c30';
      else if (i + j * 0.4 > 17) c = dark;
      else if (i < 6 && j < 9 && (i + j) % 5 === 0) c = '#ffffff';
      else if (hash2(i, j, seed) < 0.09) c = spot;
      px(i, j, c);
    }
  }
  // つやの 光
  px(6, 6, '#ffffff'); px(5, 7, '#ffffff'); px(6, 7, '#ffffffcc');
  // 超レア: 星の もよう
  if (egg?.rar === 'sr') for (const [i, j] of [[11, 9], [10, 10], [11, 10], [12, 10], [11, 11], [7, 15], [14, 16]]) px(i, j, '#ffe27a');
  else if (egg?.rar === 'r') for (const [i, j] of [[11, 10], [8, 15], [13, 16]]) px(i, j, '#8fd0ff');
  // ひび（ステージ 1〜4）
  const stage = egg?.hatching ? 4 : eggStage(egg);
  const cracks = [
    [[9, 3], [10, 4], [9, 5], [10, 6]],
    [[4, 11], [5, 12], [4, 13], [5, 14], [6, 14]],
    [[14, 8], [15, 9], [14, 10], [15, 11], [16, 12], [13, 11]],
    [[8, 18], [9, 19], [10, 18], [11, 19], [12, 18], [7, 9], [8, 10], [7, 11]],
  ];
  for (let k = 0; k < Math.min(stage, cracks.length); k++) for (const [i, j] of cracks[k]) px(i, j, '#1a1020');
  return cv;
}

// ───────────── メニューの「道具」の 行 ─────────────
// 第141回: 入手順（新しい 卵が 上。old なら 古い 卵が 上。温め中と 預かり所は まぜて ならべる）
export function eggRows(c, old = false) {
  ensureCss();
  const row = (egg, warm) => {
    const name = eggName(egg);
    const rarCls = egg.rar === 'sr' ? 'egg-sr' : egg.rar === 'r' ? 'egg-r' : 'egg-n';
    return {
      html: `${esc(name)}<span class="tag ${rarCls}">${esc(eggRarLabel(egg))}</span><span class="tag ${warm ? 'egg-warm' : 'egg-box'}">${warm ? '温め中' : '預かり所'}</span>`,
      label: name, value: `egg:${egg.id}`, egg: egg.id,
    };
  };
  const warm = Array.isArray(c?.eggs) ? c.eggs : [];
  return byAt([...warm, ...(Array.isArray(c?.eggBox) ? c.eggBox : [])], old).map((e) => row(e, warm.includes(e)));
}
const findEgg = (game, id) => {
  const c = game.me || {};
  const w = (c.eggs || []).find((e) => e.id === id);
  if (w) return { egg: w, warm: true };
  const b = (c.eggBox || []).find((e) => e.id === id);
  return b ? { egg: b, warm: false } : null;
};
// せつめいの 文
export function eggDetail(game, id) {
  const f = findEgg(game, id);
  if (!f) return '';
  const { egg, warm } = f;
  const where = warm ? `温めている（${EGG_WARM_MAX}こまで）` : '卵の預かり所にある（温めると、また歩数が進む）';
  return `${eggName(egg)}（${eggRarLabel(egg)}）${egg.gold ? '・金の地図の卵' : ''}\n${eggWords(egg)}\n${where}\n${egg.bow ? '虹のふもとで見つけた卵。' : `宝の地図Lv${egg.lv}の洞窟で見つけた卵。`}`;
}

// 卵の ようすの まど（あたためる・預ける）
export function openEgg(menu, id) {
  const g = menu.game;
  const f = findEgg(g, id);
  if (!f) return;
  ensureCss();
  menu.sub?.blur();
  const { egg, warm } = f;
  const back = el('div', { class: 'modal-back', style: { zIndex: 4 } });
  const box = el('div', { class: 'win panel center-panel egg-view' });
  box.append(
    el('div', { class: 'gold egg-title', text: `${eggName(egg)}（${eggRarLabel(egg)}）` }),
    eggCanvas(egg, 6),
    el('div', { class: 'small egg-info', text: eggDetail(g, id) }),
  );
  const done = () => {
    lm.blur();
    back.remove();
    box.remove();
    menu.popupOpen = false;
    setTimeout(() => { if (menu.root) menu.focusSub(menu.itemsList(true)); }, 150);
  };
  const lm = new ListMenu(g.input, {
    items: [
      warm ? { label: '卵の預かり所に預ける', value: 'store' } : { label: '温める', value: 'warm' },
      { label: '閉じる', value: null },
    ],
    sound: menu.sfx,
    back: null,
    onCancel: () => done(),
    onSelect: (it) => {
      if (it.value) g.net.send({ t: 'menu', action: 'egg', op: it.value, id: egg.id });
      done();
    },
  });
  box.append(lm.root);
  back.addEventListener('click', () => { menu.sfx('cancel'); done(); });
  document.getElementById('ui').append(back, box);
  menu.popupOpen = true;
  lm.focus();
}
