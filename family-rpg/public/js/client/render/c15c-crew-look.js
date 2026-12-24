// 第5部 第1章 第3幕（第153回）: 船団の 人の 名前と 見た目の 色（ここ 1か所。名前や 色を かえる 時は ここだけ）
//   絵は c15c-crew-art.js（人・顔・チクタク）と mon-fine-c15c-crew.js（戦い）。どちらも この 表を よむ。形は c15c-crew-parts.js
//   モチーフは「釣り道具」。鉤（かぎ）は こわくない 丸い 釣り針で、先に コルクの 玉
export const CREW_NAME = { c15c_captain: 'ツリバリ船長', c15c_ukio: 'ウキ', c15c_omori: 'オモリ', c15c_reel: 'リール', c15c_tick: 'チクタク', c15c_barrel: 'ころがりだる', c15c_ship: '大だる船' };
export const CREW_LOOK = {
  team: { a: '#e2564c', s: '#c8302e', b: '#fff4e2', gold: '#f0b83c' }, // 船団の しま もよう（赤と 白）と 金
  c15c_captain: { skin: '#f8cda6', nose: '#f4907c', hair: '#a85a30', beard: '#f09c40', hat: '#2f7f92', hatIn: '#1f5a70', feather: '#fff4e6', tip: '#e8506a', shirt: '#fff0d0', pants: '#5a4a90', boot: '#f6c63e', cuff: '#fff4e2', scarf: '#48b0a4', hook: '#aab4cc', cork: '#dca468', lure: '#54b8e4', iris: ['#1e5a5a', '#38a89a', '#d0fff0'] },
  c15c_ukio: { skin: '#fbd8b8', hair: '#8ad0ec', top: '#fff6e8', low: '#ee6a58', cap: '#ffd24c', pants: '#6a9ad0', boot: '#f09a5a', iris: ['#2a5a94', '#58a4e4', '#d8f2ff'] },
  c15c_omori: { skin: '#dba680', hair: '#4a6a54', top: '#7f8cab', low: '#66718f', cap: '#8c98b8', pants: '#5a6484', boot: '#5a5470', iris: ['#4a3a24', '#8a7040', '#e4d0a0'] },
  c15c_reel: { skin: '#f6d2b4', hair: '#a874d0', top: '#58bc7c', low: '#f0b83c', cap: '#c85a90', pants: '#8a5a9a', boot: '#4a7a9a', iris: ['#5a2a7a', '#a060d0', '#f0d8ff'] },
  c15c_tick: { body: '#6cc068', back: '#46a064', belly: '#fff0b8', spike: '#f8a44c', nose: '#8ad47c', glow: '#ffe27a', clock: '#f0685c', iris: ['#7a4a10', '#f0a030', '#fff0b0'] },
  c15c_ship: { wood: '#c48a54', dark: '#9a6440', hoop: '#8c96b0', rail: '#8a6ad0', head: '#6cc068' },
};
