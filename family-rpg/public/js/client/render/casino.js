// カジノの 絵（スロットの 絵がら・トランプ・コイン・小さなメダル）
// 第141回: 絵がらは casino-symbols.js・トランプは casino-cards.js の こまかい 絵。ここは 出し入れ と 名前（まえと おなじ）
import { Painter, scale2x, makeCanvas, ctxOf } from './pixel.js';
import { monsterCanvas } from './monsters.js';
import { miniInto, putMini } from './mon-mini.js';
import { drawSymbol, SYM_K } from './casino-symbols.js';
import { CW, CH, drawCard, drawBack, drawJoker } from './casino-cards.js';
import { JOKER, cardSuit, cardRank } from '../../shared/data/casino.js';

const symCache = new Map();
// こまかい ぷるりん（第139回 D1）: うらで できたら、おぼえて ある 絵を さしかえる。mk … 絵（FINE_K ばいの こまかさ）
const FINE_K = 3;
function finer(cache, key, w, h, mk) {
  miniInto('pururin', 20, (m) => {
    const c = makeCanvas(w * FINE_K, h * FINE_K), x = ctxOf(c);
    x.scale(FINE_K, FINE_K);
    mk(x, m);
    c.fine = true;
    c.res = (cache.get(key)?.res || 1) * FINE_K;
    cache.set(key, c);
    const old = urlCache.get(key), u = `${c.toDataURL()}#hero`;
    urlCache.set(key, u);
    if (old && typeof document !== 'undefined') for (const im of document.querySelectorAll('img')) if (im.src === old) im.src = u;
  });
}
// 絵がら・カードを おく（こまかい 絵も おなじ 大きさに）
export function putSymbol(ctx, id, x, y, s = 64) {
  const c = symbolCanvas(id), old = ctx.imageSmoothingEnabled;
  ctx.imageSmoothingEnabled = !!c.fine;
  ctx.drawImage(c, x, y, s, s);
  ctx.imageSmoothingEnabled = old;
}
// 絵がらの キャンバス（64×64。res 4）
export function symbolCanvas(id) {
  if (symCache.has(id)) return symCache.get(id);
  let c;
  if (id === 'pururin') {
    // ぷるりんは フィールドと おなじ え
    const src = monsterCanvas('pururin', 0, true);
    c = makeCanvas(64, 64);
    const x = ctxOf(c);
    const k = Math.min(56 / src.width, 56 / src.height);
    const w = Math.round(src.width * k), h = Math.round(src.height * k);
    x.drawImage(src, Math.round((64 - w) / 2), Math.round((64 - h) / 2) + 2, w, h);
    finer(symCache, id, 64, 64, (y, m) => putMini(y, m, 32, 32, 64));
  } else {
    c = drawSymbol(id); // こまかい 絵（render/casino-symbols.js）
    c.fine = true;
    c.res = 4 * SYM_K;
    symCache.set(id, c);
    return c;
  }
  c.res = 4;
  symCache.set(id, c);
  return c;
}

const urlCache = new Map();
export function symbolURL(id) {
  if (!urlCache.has(id)) {
    // 一覧の 小さい 絵（<img>）用に 96×96 に ちぢめて おく
    const c = symbolCanvas(id), n = c.fine ? 96 : c.width, u = makeCanvas(n, n), x = u.getContext('2d');
    x.imageSmoothingEnabled = !!c.fine;
    x.imageSmoothingQuality = 'high';
    x.drawImage(c, 0, 0, n, n);
    urlCache.set(id, u.toDataURL());
  }
  return urlCache.get(id);
}

// ───────────── トランプ（絵は render/casino-cards.js）─────────────
export const CARD_SIZE = { w: CW, h: CH };
const cardCache = new Map();
const CARD_KEEP = 24; // おぼえておく 枚数（古い ものから すてる）
// card: 0〜52（52 は ジョーカー）。null は うら
export function cardCanvas(card) {
  const key = card === null || card === undefined ? 'back' : card;
  if (cardCache.has(key)) return cardCache.get(key);
  let c;
  if (key === 'back') c = drawBack();
  else if (key === JOKER) {
    // まん中に ぷるりん（こまかい 絵が できたら さしかえる）
    const src = monsterCanvas('pururin', 0, true);
    c = drawJoker((x) => {
      const k = Math.min(56 / src.width, 50 / src.height);
      x.drawImage(src, 48 - (src.width * k) / 2, 76 - (src.height * k) / 2, src.width * k, src.height * k);
    });
    miniInto('pururin', 20, (m) => cardCache.set(JOKER, drawJoker((x) => putMini(x, m, 48, 77, 56))));
  } else c = drawCard(cardSuit(card), cardRank(card));
  for (const k of cardCache.keys()) { if (cardCache.size < CARD_KEEP) break; if (k !== 'back' && k !== JOKER) cardCache.delete(k); }
  if (key !== JOKER || !cardCache.has(key)) cardCache.set(key, c);
  return cardCache.get(key);
}

// ───────────── コイン・小さなメダルの しるし（12×12）─────────────
const ICON_ART = {
  coin: {
    rows: [
      '...oooooo...',
      '..oYYYYYYo..',
      '.oYWWYYYYDo.',
      'oYWYYYYYYYDo',
      'oYWYYDDYYYDo',
      'oYYYDYYDYYDo',
      'oYYYDYYDYYDo',
      'oYYYYDDYYYDo',
      'oYYYYYYYYYDo',
      '.oYYYYYYYDo.',
      '..oDDDDDDo..',
      '...oooooo...',
    ],
    pal: { o: '#6a4208', Y: '#f6c84a', W: '#fff4c0', D: '#c8922a' },
  },
  medal: {
    rows: [
      '...BB..RR...',
      '...BBRRRR...',
      '....RRBB....',
      '...oooooo...',
      '..oYYYYYYo..',
      '.oYYWYYYYDo.',
      '.oYWYYSYYDo.',
      '.oYYYSSSYDo.',
      '.oYYYYSYYDo.',
      '.oYYYYYYYDo.',
      '..oDDDDDDo..',
      '...oooooo...',
    ],
    pal: { o: '#5a3a08', Y: '#f2c14e', W: '#fff4c0', D: '#b8862a', S: '#ffffff', B: '#3a64c8', R: '#d8303a' },
  },
};
const iconCache = new Map();
export function iconURL(kind) {
  if (iconCache.has(kind)) return iconCache.get(kind);
  const art = ICON_ART[kind];
  const p = new Painter(12, 12);
  p.stamp(0, 0, art.rows, art.pal);
  const u = scale2x(scale2x(p)).toCanvas().toDataURL();
  iconCache.set(kind, u);
  return u;
}
