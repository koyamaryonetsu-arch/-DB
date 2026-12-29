// 第139回 D1: 戦いの 中で 絵が かわる 魔物の こまかい 絵（battle.js の computeLayout・monStart）
//   ・鏡の番兵 … まくの 色の 絵「<id>~<色>」（battle-c10d.js の c10dSprite と おなじ きまり）・うつぼの 兄弟 … おこると 「<id>_mad」・デカ〜の 子分 … 1.8ばい
//   ・鏡のうつし身・水のろう … 人の 絵も こまかい 物に（battle-temple.js から よぶ）
//   こまかい 絵が まだ・ない 時は null → これまでの 絵（それぞれの …Sprite）
import { MONS, fineOf, monActor } from './render/mon-fine-cache.js';
import { F } from './render/mon-fine.js';
import { heroCanvas } from './render/hero.js';
import { equipKey } from './render/chars.js';
import { MONSTER_ART, monsterCanvas } from './render/monsters.js';
import { makeCanvas } from './render/pixel.js';
import { NOTE_COLORS } from '../shared/battle-c10d.js';
import { battleArt } from './battle-gaia.js';

const GIGA_K = 1.8; // battle-c8c.js と おなじ
const state14b = (c) => (c.shake14 ? 'shake' : c.cover14 ? 'sara' : c.tool14 || (c.egg14 === 1 ? 'crack' : ''));
const state14d = (c) => (c.small14d ? 'small' : c.calm14d ? 'calm' : c.grow14d ? `grow${Math.min(2, c.grow14d)}` : '');
const state15a = (c) => (c.c15aKind === 'twin' ? (c.dizzy15 ? 'dizzy' : c.up15 ? 'up' : '') : c.naked15 ? 'naked' : c.tight15 ? 'tight' : c.shell15 === 'mirror' ? 'mirror' : '');
// 綱切り: hang つるして いる・blade 刃を 上げた・dizzy ふらつく／声集め: call 栓を 抜いた・sing びんが 開く 前・crack 聞きほれて いる
const iki18 = (c) => (c.ibiki18 ? 'ibiki' : c.loose18 > 1 ? 'yurumu' : c.aim18 != null ? 'muku' : c.tome18 ? 'tome' : '');
const state18b = { tsuna: (c) => (c.rest18 ? 'dizzy' : c.blade18 ? 'blade' : Object.keys(c.load18 || {}).length ? 'hang' : ''), koe: (c) => (c.rest18 ? 'crack' : c.full18 ? 'sing' : c.call18 ? 'call' : ''),
  // 灯食い: mayou 迷って いる・oriru 灯へ 下りて 来た／ほころび: shut 口が ふさがった・suu 息を すった・n1〜n8 ぬい目が 進んだ 数（6つで 足りる 時は 絵も 早く ふさがる）
  hikui: (c) => (c.lost18 ? 'mayou' : c.lamp18 != null ? 'oriru' : ''), hokorobi: (c) => (c.shut18 ? 'shut' : c.gasp18 ? 'suu' : c.seam18 ? `n${Math.min(8, Math.round((c.seam18 / (c.need18 || 8)) * 8))}` : ''),
  // 借り巣: ochi 落ちた・asai 細い枝・fukai 太い枝（ふだんは 葉の 巣）／息づまり: ibiki いびきが とぎれた・yurumu 帆が ゆるんだ・muku こぶが 向いた・tome 息を 止めた
  karisu: (c) => (c.fell18 ? 'ochi' : { hoso: 'asai', futoi: 'fukai' }[c.at18] || ''), ikizumari: iki18, ooiki: iki18,
  // 第2章 ねこそぎ: hige 体力が 半分から・futo・futo2 太った 数／ながあめ: hiku 半分から・zaa どしゃ降り・kami 雷・hare 晴れ間（小雨は 付けない）
  nekosogi: (c) => `${c.fast18 ? 'hige' : ''}${['', 'futo', 'futo2'][c.futo19 || 0]}`, nagaame: (c) => `${c.fast18 ? 'hiku' : ''}${{ zaa: 'zaa', kami: 'kami', hare: 'hare' }[c.sky19?.[0]] || ''}`,
  // 第2幕 鳴りやまず: ware 体力が 半分から・mimi 耳を すます・hibi 自分の 音が ひびいた／くすぶり: oki 半分から・aka 赤い・shiro 白い・seki せきこむ
  nariyamazu: (c) => `${c.fast18 ? 'ware' : ''}${c.open18 ? 'hibi' : c.mimi19 ? 'mimi' : ''}`, kusuburi: (c) => `${c.fast18 ? 'oki' : ''}${c.open18 ? 'seki' : { aka: 'aka', shiro: 'shiro' }[c.iro19] || ''}` };
// カゾエール: count 数えて いる・dizzy 目が 回る・calm おちついた
// ツマミーア: hold つまんで いる・drop 荷物が 頭に 落ちた・calm つめを 開いた
const DOWN18 = { hikui: 'tojiru', hokorobi: 'shut', karisu: 'saru', ikizumari: 'hodoke', ooiki: 'hodoke', nekosogi: 'tome', nagaame: 'tome', nariyamazu: 'tome', kusuburi: 'tome' }; // 去る 前の 姿（ほかは down）
const state18 = (c) => (c.down18 ? DOWN18[c.c18Kind] || 'down' : state18b[c.c18Kind] ? state18b[c.c18Kind](c) : c.c18Kind === 'ikari' ? { down: 'drop', lift: 'lift' }[c.mode18] || '' : c.rest18 ? 'spit' : c.eat18?.length ? 'hold' : c.air18 ? 'inhale' : '');
const state17 = (c) => (c.c17Kind === 'zero' ? (c.down17 ? 'calm' : c.rest17 && !c.hush17 ? 'oh' : '') : c.c17Kind === 'claw' ? (c.down17 ? 'calm' : c.rest17 ? 'drop' : c.held17 ? 'hold' : '') : c.c17Kind === 'counter' ? (c.down17 ? 'calm' : c.rest17 ? 'dizzy' : c.count17 ? 'count' : '') : c.c17Kind === 'cleaner' ? (c.down17 ? 'clean' : c.rest17 ? 'shine' : c.foam17 ? 'foam' : '') : '');
// いまの ようすの 絵の 名前と 大きさ。ふだんの 絵なら null。has … その 名前の 絵が あるか（ふつうは こまかい 絵。formOf は これまでの 絵）
export function monState(c, has = fineOf) {
  if (c.veil10?.length && c.c10Kind === 'gate') { const sp = `${c.species}~${NOTE_COLORS[c.veil10[0]]?.id}`; return has(sp) ? { sp, k: 1 } : null; }
  if (c.mad12b && c.alive) { const sp = `${c.species}_mad`; return has(sp) ? { sp, k: 1 } : null; }
  // 第4部 第3章 第1幕: 笛吹きフエフキンの 曲ごとの 構え「c14a_piper~march」・〜lull・〜dance
  if (c.song14 && c.alive) { const sp = `${c.species}~${c.song14}`; return has(sp) ? { sp, k: 1 } : null; }
  // 第4部 第3章 第2幕: 大ガチョウの おしり「c14b_goose~shake」・ガリガンの 手の 物「c14b_giant~nabe」・〜saji・〜mame・大皿「〜sara」・かえりそうな 卵「c14b_egg~crack」
  const s14 = c.alive && state14b(c);
  if (s14) { const sp = `${c.species}~${s14}`; if (has(sp)) return { sp, k: 1 }; }
  // 第4部 第3章 第3幕: ほしがりの 弱った すがた「c14c_hw~weak」など（わくは ふだんと 同じ）
  if (c.down14c) { const sp = `${c.species}~weak`; return has(sp) ? { sp, k: 1 } : null; }
  // 第4部 第3章 第4幕: 大きなほしがり「c14d_big~grow1」・〜grow2・静まる「〜calm」・小さく なる「〜small」（わくは 同じ）
  const s14d = c.phase14d && state14d(c);
  if (s14d) { const sp = `${c.species}~${s14d}`; return has(sp) ? { sp, k: 1 } : null; }
  // 第5部 第1章 第1幕: 大ガニ「c15a_twin~up」（はさみを ふり上げる）・「~dizzy」（twin2 も）・大ヤドカリ「c15a_hermit~mirror」・「~naked」・「~tight」（かがみの貝の 時に きゅうくつなら「~mirror」で 代わり）
  const s15 = c.alive && c.c15aKind && state15a(c);
  if (s15) { const sp = `${c.species}~${s15 === 'tight' && c.shell15 === 'mirror' ? 'mirror' : s15}`; if (has(sp)) return { sp, k: 1 }; }
  // 第5部 第1章 第2幕: オオツバサ「c15b_wing~dive」・「~tired」・ドスン「c15b_dosun~ball」・「~dizzy」・「~sleep」
  const s15b = c.c15bKind === 'wing' ? (c.up15b ? 'dive' : c.rest15b || c.down15b ? 'tired' : '') : c.c15bKind ? (c.down15b ? 'sleep' : c.ball15b ? 'ball' : c.rest15b ? 'dizzy' : '') : '';
  if (s15b) { const sp = `${c.species}~${s15b}`; if (has(sp)) return { sp, k: 1 }; }
  // 第5部 第1章 第3幕: からくりおり「c15c_cage~open」・「~full」・船長「c15c_captain~barrel」・「~tick」・「~tangle」・「~run」（battle-c15c.js の c15cPub）
  const s15c = c.c15cKind15 === 'cage' ? (c.open15c ? 'open' : c.full15c ? 'full' : '') : c.c15cKind15 ? (c.down15c ? 'run' : c.rest15c ? 'tangle' : c.tick15c ? 'tick' : c.barrel15c?.length ? 'barrel' : '') : '';
  if (s15c || c.c15cKind15 === 'cage') { const sp = s15c ? `${c.species}~${s15c}` : c.species; if (has(sp)) return { sp, k: c.c15cKind15 === 'cage' ? 1.5 : 1 }; } // おりは 人が 入る 大きさ
  // 第5部 第1章 第4幕: カゲバシリの長「c15d_pack~call」・「~bow」・大あごの王「c15d_king~open」・「~bone」・「~roar」・「~kneel」（battle-c15d.js の c15dPub）
  const s15d = c.c15dKind15 === 'pack' ? (c.down15d ? 'bow' : c.circle15d ? 'call' : '') : c.c15dKind15 ? (c.down15d ? 'kneel' : c.roar15d ? 'roar' : c.open15d ? 'open' : c.rest15d ? 'bone' : '') : '';
  if (s15d) { const sp = `${c.species}~${s15d}`; if (has(sp)) return { sp, k: 1 }; }
  // 第5部 第2章 第1幕: ノボセ「c16a_nobose~hot」・「~cold」・「~calm」（battle-c16a.js の c16aPub）
  const s16a = c.c16aKind ? (c.heat16a || (c.rest16a || c.down16a ? 'calm' : '')) : '';
  if (s16a) { const sp = `${c.species}~${s16a}`; if (has(sp)) return { sp, k: 1 }; }
  // 第2幕・第3幕: ドロドン「c16b_dorodon~crack1」・「~crack2」・「~calm」・モフ大王「c16c_mofu~quake」・「~calm」（battle-c16bc.js の c16bcPub）
  const s16bc = c.c16bKind ? (c.down16b ? 'calm' : c.crack16b ? `crack${c.crack16b}` : '') : c.c16cKind ? (c.rest16c || c.down16c ? 'calm' : c.quake16c ? 'quake' : '') : '';
  if (s16bc) { const sp = `${c.species}~${s16bc}`; if (has(sp)) return { sp, k: 1 }; }
  // 第4幕: ヒエモエ「c16d_hiemoe~red」・「~blue」・「~steam」・「~calm」（battle-c16d.js の c16dPub）
  const s16d = c.c16dKind ? (c.down16d ? 'calm' : c.hue16d || (c.steam16d ? 'steam' : '')) : '';
  if (s16d) { const sp = `${c.species}~${s16d}`; if (has(sp)) return { sp, k: 1 }; }
  // 第3章: ピカピカン「c17a_pikapikan~foam」・「~shine」・「~clean」／カゾエール「c17b_kazoeru~count」・「~dizzy」・「~calm」／ツマミーア「c17c_tsumamia~hold」・「~drop」・「~calm」／ゼロバン「c17d_zeroban~oh」・「~calm」（battle-c17.js の c17Pub）
  const s17 = c.c17Kind ? state17(c) : '';
  if (s17) { const sp = `${c.species}~${s17}`; if (has(sp)) return { sp, k: 1 }; }
  // 第6部: 錨鳴らし「c18a_ikari~drop」（下ろして いる）・「~lift」（引き上げ）・「~down」（ひざをつく）／船呑み「c18a_funanomi~inhale」・「~hold」（だれかを 口に 入れて いる）・「~spit」（せきこむ）・「~down」（battle-c18a.js の pub）
  const s18 = c.c18Kind ? state18(c) : '';
  if (s18) { const sp = `${c.species}~${s18}`; if (has(sp)) return { sp, k: 1 }; }
  if (c.fdDizzy && c.alive && has(`${c.species}~dizzy`)) return { sp: `${c.species}~dizzy`, k: 1 }; // 家族ダンジョンの 主
  if (c.giga && has(c.species)) return { sp: c.species, k: GIGA_K };
  return null;
}
// 第156回: こまかい 絵を 出さない・とちゅうで やめた 機械でも 出す「かわった 姿」の 名前（これまでの 絵が ある 物だけ）。ふだんの 姿・絵が ない 時は ''
const oldArt = (n) => Object.hasOwn(MONSTER_ART, n);
export const formK = (c) => monState(c, oldArt)?.k || 1; // その時の 大きさ（人が 入る おり など）
export const formOf = (c) => { const sp = monState(c, oldArt)?.sp; return sp && sp !== battleArt(c.species) ? sp : ''; };
// 先に たのむ 絵の 名前。人の 絵に なる 敵（鏡のうつし身）は なし
export const monNames = (list) => list.filter((c) => !c.mirror && !(c.person && c.look)).map((c) => monState(c)?.sp || battleArt(c.species));
const NEXT_14B = { goose: ['c14b_goose~shake', 'c14b_egg', 'c14b_egg~crack', 'c14b_gosling'], giant: ['nabe', 'saji', 'mame', 'sara'].map((k) => `c14b_giant~${k}`) };
// とちゅうで 出る 物（水のろう・おこった うつぼ）: 1まい目だけ 先に
export const monNext = (list) => [...new Set(list.flatMap((c) => (/^(morgana|phantom_morgana)/.test(c.species) ? ['water_prison'] : /^c12b_n?y?ururi$/.test(c.species) ? [`${c.species}_mad`] : c.c14aKind === 'piper' ? ['march', 'lull', 'dance'].map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c14bKind ? NEXT_14B[c.c14bKind].filter((sp) => fineOf(sp)) : c.c15bKind ? (c.c15bKind === 'wing' ? ['dive', 'tired'] : ['ball', 'dizzy', 'sleep']).map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c16dKind ? ['red', 'blue', 'steam', 'calm'].map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c16bKind || c.c16cKind ? (c.c16bKind ? ['crack1', 'crack2', 'calm'] : ['quake', 'calm']).map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c16aKind ? ['hot', 'cold', 'calm'].map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c15dKind15 ? (c.c15dKind15 === 'pack' ? ['call', 'bow'] : ['open', 'bone', 'roar', 'kneel']).map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c15cKind15 ? (c.c15cKind15 === 'cage' ? ['open', 'full'] : ['barrel', 'tick', 'tangle', 'run']).map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.phase14d ? ['grow1', 'grow2', 'calm', 'small'].map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : c.c14cKind ? [`${c.species}~weak`].filter((sp) => fineOf(sp)) : c.c15aKind ? (c.c15aKind === 'twin' ? ['up', 'dizzy'] : ['mirror', 'naked', 'tight']).map((k) => `${c.species}~${k}`).filter((sp) => fineOf(sp)) : [])))];

// 人（look・職業・見た目装備）の こまかい 絵（正面）。魔物の 仲間は こまかい 魔物の 絵。出せない 時は これまでの 絵
const SHOW = 3.2; // できた 絵の 大きさ（せかいの 1ドットが 何画素の つもりか。だいたい 40×52）
export function personArt(p, frame = 0, fine = MONS.on()) {
  if (p.mon?.startsWith('side_')) return monActor(`monf:${p.mon}@72`); // 横から見る 冒険の 主（家族の 絵）
  if (p.mon) return (fine && MONS.battle(p.mon, frame ? 3 : 0)) || monsterCanvas(p.mon, frame);
  const job = p.job || 'warrior', c = heroCanvas(p.look || {}, job, equipKey(p.eq || undefined, job), 'down', 0, 8);
  c.res = SHOW;
  return c;
}
// できた 絵か（魔物の 仲間の 絵が まだの 間は おぼえない）
export const personFine = (p) => MONS.on() && (!p.mon || p.mon.startsWith('side_') || !fineOf(p.mon) || !!MONS.battle(p.mon, 0));
// 水のろう: こまかい 水の たまの 中に 人。f … コマ（mon-fine.js）
export function prisonArt(p, f) {
  const bub = MONS.battle('water_prison', f);
  if (!bub) return null;
  const out = makeCanvas(bub.width, bub.height), o = out.getContext('2d'), who = personArt(p, 0), ov = MONS.over('water_prison');
  const bw = bub.width / (1 + ov[0] * 2), bh = bub.height / (1 + ov[1]), cx = bub.width / 2, cy = bub.height - bh * 0.5 + (f === F.down ? bh * 0.06 : 0), k = Math.min((bw * 0.62) / who.width, (bh * 0.7) / who.height), w = who.width * k, h = who.height * k;
  const tmp = makeCanvas(who.width, who.height), t = tmp.getContext('2d');
  t.drawImage(who, 0, 0);
  t.globalCompositeOperation = 'source-atop';
  t.fillStyle = 'rgba(40,110,200,0.42)';
  t.fillRect(0, 0, tmp.width, tmp.height);
  o.imageSmoothingEnabled = true;
  o.drawImage(bub, 0, 0);
  o.globalAlpha = 0.92;
  o.drawImage(tmp, cx - w / 2, cy - h / 2, w, h);
  o.globalAlpha = 0.3;
  o.drawImage(bub, 0, 0);
  out.res = bub.res;
  out.src = bub;
  return out;
}
