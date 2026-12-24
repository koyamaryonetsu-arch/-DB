// 第147回: わが家の一品（第4部 第3章 第4幕「わけあう日」）で えらべる 物の 表
//   dish = { k: 種類, f: 形, t: 味, d: [かざり…] }
//     k … DISH_KINDS の id（'rice' など）・f … その 種類の forms の id（'onigiri' など）・t … その 種類の tastes の id
//     d … DISH_DECOS の id を 0〜DISH_DECO_MAX こ（じゅんばんは 絵に 影響しない。同じ 物は 1つ）
//   絵は client/render/dish-art.js の dishCanvas(dish, size)。同じ えらび方なら いつも 同じ 絵
//   ここの id は セーブに のこるので、あとから かえない（名前と 並びは かえてよい・足すのも よい）
const O = (s) => s.split(' ').map((x) => { const [id, name] = x.split(':'); return { id, name }; });

export const DISH_KINDS = [
  { id: 'rice', name: 'ごはん', forms: O('onigiri:おにぎり curry:カレーライス omurice:オムライス don:どんぶり sushi:すし bento:お弁当'), tastes: O('shio:塩 shoyu:しょうゆ ume:梅 egg:卵 spice:スパイス ketchup:ケチャップ') },
  { id: 'meat', name: '肉', forms: O('steak:ステーキ hamburg:ハンバーグ karaage:からあげ bone:骨つき肉 yakitori:焼き鳥 sausage:ソーセージ'), tastes: O('shio:塩 shoyu:しょうゆ miso:みそ sauce:ソース hot:ピリ辛 cheese:チーズ') },
  { id: 'fish', name: '魚', forms: O('grill:焼き魚 ebifry:エビフライ sashimi:刺身 crab:カニ takoyaki:たこ焼き'), tastes: O('shio:塩 shoyu:しょうゆ miso:みそ lemon:レモン hot:ピリ辛 butter:バター') },
  { id: 'veg', name: '野菜', forms: O('salad:サラダ corn:とうもろこし potato:じゃがいも stick:野菜スティック pumpkin:かぼちゃ'), tastes: O('shio:塩 dressing:ドレッシング goma:ごま mayo:マヨネーズ cheese:チーズ tomato:トマト') },
  { id: 'bread', name: 'パン', forms: O('toast:トースト melon:メロンパン sand:サンドイッチ burger:ハンバーガー hotdog:ホットドッグ pizza:ピザ'), tastes: O('butter:バター berry:いちご choco:チョコ cheese:チーズ curry:カレー matcha:抹茶') },
  { id: 'sweet', name: 'あまい物', forms: O('cake:ケーキ pudding:プリン ice:アイス dango:だんご cookie:クッキー donut:ドーナツ'), tastes: O('vanilla:バニラ berry:いちご choco:チョコ matcha:抹茶 orange:みかん grape:ぶどう soda:ソーダ') },
  { id: 'soup', name: 'スープ', forms: O('miso:みそ汁 stew:シチュー potage:ポタージュ ramen:ラーメン nabe:なべ'), tastes: O('miso:みそ shoyu:しょうゆ shio:塩 tomato:トマト cream:クリーム curry:カレー') },
];
export const DISH_DECOS = O('flag:旗 star:星 heart:ハート face:にこにこ顔 egg:目玉焼き steam:ゆげ berry:いちご negi:ねぎ flower:花 cheese:とろけるチーズ parsley:パセリ ribbon:リボン candle:ろうそく sparkle:きらきら');
export const DISH_DECO_MAX = 3; // かざりは 3つまで

// えらばなかった 時の 一品（書かなくても 進める）
export const DEFAULT_DISH = { k: 'rice', f: 'onigiri', t: 'shio', d: [] };
export const DEFAULT_DISH_NAME = 'おにぎり';

export const dishKind = (k) => DISH_KINDS.find((x) => x.id === k) || null;

// どんな 値でも 正しい 一品に する（知らない id は はじめの 物に。かざりは 表の じゅんに ならべて 3つまで）
//   サーバーで 受けとった 時も、絵を かく 時も これを 通す
export function normDish(v) {
  const o = v && typeof v === 'object' ? v : {};
  const K = dishKind(o.k) || DISH_KINDS[0];
  const pick = (l, id) => (l.find((x) => x.id === id) || l[0]).id;
  const want = Array.isArray(o.d) ? o.d.slice(0, 40) : [];
  return { k: K.id, f: pick(K.forms, o.f), t: pick(K.tastes, o.t), d: DISH_DECOS.filter((x) => want.includes(x.id)).slice(0, DISH_DECO_MAX).map((x) => x.id) };
}
export const dishKey = (v) => { const d = normDish(v); return [d.k, d.f, d.t, ...d.d].join('.'); };
// 「しょうゆ味のおにぎり」（家族が つけた 名前とは べつの、中みの 説明）
export function dishLabel(v) {
  const d = normDish(v), K = dishKind(d.k), nm = (l, id) => l.find((x) => x.id === id).name;
  return `${nm(K.tastes, d.t)}味の${nm(K.forms, d.f)}`;
}

// 祭りの 食卓の 大皿の だん（client/render/dish-art.js の platterCanvas(だん, はば)）
export const PLATTER_STAGES = O('empty:空 few:少し half:半分 full:いっぱい heap:山もり');
