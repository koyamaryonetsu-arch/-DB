// 第6部 第2章 第1幕: 雨の 島の 雨（まわりの 音 'rain19'。曲とは べつの 線）※ ネタバレ注意（docs/part6/serifu-c19a.txt 4-8）
//   重ね 7つの 大きさ lv = [一番 上の 段, 2段目, 3段目, 4段目, 一番 下の 段, 船の 腹を 打つ 音, その 音の おそさ]（0〜1。0 の 線は 鳴らない）
//   上の 段ほど 高い 線。長く 聞いても うるさくない ように、どの 線も 高い 音を けずって ある
//   startRain19(engine, dest, lv) → { id, set(lv), pump(until), stop(fade) }（music-amb.js の 環境音と 同じ 形。止める 決まりも 同じ）
import { longNoise } from './music-amb.js';

export const RAIN19 = 'rain19';
export const RAIN19_BASE = [0.5, 0.6, 0.7, 0.6, 0.5, 0.2, 0];
const LINE = [[2000, 0.06, 1250], [1450, 0.056, 980], [1050, 0.054, 760], [740, 0.056, 590], [500, 0.064, 450]]; // [ざあざあの 高さ, 大きさ, しずくの 高さ]
const TOP = 2500; // これより 上は 鳴らさない（Hz）

// ───── どの 線が 鳴るか ─────
const cl = (v) => Math.max(0, Math.min(1, v)), sm = (a, b, s) => { const u = cl((s - a) / (b - a)); return u * u * (3 - 2 * u); }, q = (v) => Math.round(v * 20) / 20;
// 一段ずつ やむ 絵（cut_e_yamu）: 段ごとの [やみ始める, やむ]（秒。絵の yamu() と 同じ 数）・drop さいごの 一しずくが 水に 落ちる
export const YAMU19 = { cut: 'cut_e_yamu', rows: [[8, 14.6], [15, 20.8], [21, 26], [26, 31], [31, 35]], hull: [21, 33], drop: 40.95 };
export function yamuRain19(s) {
  const rows = YAMU19.rows.map(([a, b]) => q(0.8 * (1 - sm(a, b, s)))), [h0, h1] = YAMU19.hull;
  return [...rows, s >= h1 ? 0 : q(0.7 - 0.25 * sm(h0, h1, s)), s >= h1 ? 0 : q(sm(h0 - 3, h1 - 3, s))]; // とん…… とん……
}
// いま いる 所の 近い 段ほど 大きい（1 一番 上 〜 5 一番 下）。船の 腹の 下では、外の 雨は 遠く、板を 打つ 低い 音
const HULL19 = { map: 'c19a_ame_2', x: [7, 40], y: [36.5, 46] };
export function fieldRain19({ mapId = '', map = null, x = 0, y = 0, hasFlag = () => false, pic = null } = {}) {
  const m = /^c19a_ame_([123])$/.exec(String(mapId || ''));
  if (!m) return null;
  if (pic?.kind === YAMU19.cut) return yamuRain19(pic.s);
  if (map?.skin19 && hasFlag(map.skin19.flag)) return [0, 0, 0, 0, 0, 0, 0]; // やんだ 後
  const under = mapId === HULL19.map && x >= HULL19.x[0] && x < HULL19.x[1] && y >= HULL19.y[0] && y < HULL19.y[1];
  const at = { 3: 1, 2: 2, 1: 3 }[m[1]] + Math.round(cl(y / (map?.h || 46)) * 4) / 2 * (m[1] === '1' ? 1 : 0.75);
  const rows = LINE.map((_, i) => q((0.35 + 0.55 * Math.exp(-((i + 1 - at) ** 2) / 1.4)) * (under ? 0.35 : 1)));
  return [...rows, under ? 0.7 : m[1] === '2' ? 0.25 : 0, 0];
}
// 戦い（ながあめ）: 今の 空で かわる。雨の ボスで なければ null
export function battleRain19(enemies = []) {
  const e = (enemies || []).find((x) => x && x.side !== 'ally' && x.c18Kind === 'nagaame');
  if (!e) return null;
  const k = e.down18 ? 0.35 : { ko: 0.35, zaa: 0.9, kami: 0.5, hare: 0 }[e.sky19?.[0]] ?? 0.35;
  return [k, k, k, k, k, 0, 0].map(q);
}

// ───── 音 ─────
export function startRain19(eng, dest, lv = null) {
  const ctx = eng.ctx, t0 = ctx.currentTime, rnd = eng.rand, srcs = [];
  let now = [...(lv || RAIN19_BASE)];
  const master = ctx.createGain();
  master.gain.value = 0;
  master.gain.setValueAtTime(0, t0);
  master.gain.setTargetAtTime(1, t0, 0.5);
  const cap = ctx.createBiquadFilter();
  cap.type = 'lowpass'; cap.frequency.value = TOP; cap.Q.value = 0.5;
  cap.connect(master); master.connect(dest);
  const line = (type, f, wide, level) => {
    const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
    s.buffer = longNoise(eng); s.loop = true;
    fl.type = type; fl.frequency.value = f; fl.Q.value = wide;
    g.gain.value = level;
    s.connect(fl); fl.connect(g); g.connect(cap);
    s.start(t0, rnd() * 3); srcs.push(s);
    return g;
  };
  const amp = LINE.map(([, v]) => v), HULL = 0.12;
  const lines = LINE.map(([f, v], i) => line('bandpass', f, 0.7, v * now[i]));
  const hull = line('lowpass', 210, 0.6, HULL * now[5]);
  const blip = (t, f0, f1, dec, vol) => {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dec);
    g.gain.value = 0;
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0004, t + dec);
    o.connect(g); g.connect(cap);
    o.start(t); o.stop(t + dec + 0.02);
  };
  let drop = t0 + 0.4, tap = t0 + 0.7;
  return {
    id: RAIN19,
    levels: () => [...now],
    set(next) {
      if (!next) return;
      const t = ctx.currentTime;
      now = [...next];
      lines.forEach((g, i) => g.gain.setTargetAtTime(amp[i] * now[i], t, 0.6));
      hull.gain.setTargetAtTime(HULL * now[5], t, 0.6);
    },
    pump(until) {
      let guard = 0;
      while (drop < until && guard++ < 500) { // しずく: 大きい 線ほど よく 落ちる
        if (drop < ctx.currentTime) drop = ctx.currentTime + 0.02;
        const sum = now.slice(0, 5).reduce((a, v) => a + v, 0);
        let r = rnd() * sum, i = 0;
        while (i < 4 && r > now[i]) r -= now[i++];
        if (sum > 0) { const f = LINE[i][2] * (0.85 + rnd() * 0.3); blip(drop, f, f * 1.35, 0.05, (0.008 + rnd() * 0.01) * Math.min(1, now[i] + 0.2)); }
        drop += sum > 0 ? (0.09 + rnd() * 0.22) * (eng.quality === 'light' ? 2 : 1) / Math.min(1, 0.35 + sum / 3) : 0.25;
      }
      guard = 0;
      while (tap < until && guard++ < 100) { // とん（船の 腹）
        if (tap < ctx.currentTime) tap = ctx.currentTime + 0.02;
        if (now[5] > 0) { const v = now[5] * (0.7 + rnd() * 0.3); blip(tap, 150, 92, 0.16, 0.06 * v); blip(tap, 330, 240, 0.09, 0.03 * v); }
        tap += (0.34 + rnd() * 0.3) * (1 - now[6]) + 1.9 * now[6];
      }
    },
    stop(fade = 1.5) {
      const t = ctx.currentTime;
      master.gain.cancelScheduledValues(t);
      master.gain.setValueAtTime(master.gain.value, t);
      master.gain.setTargetAtTime(0, t, fade / 3);
      for (const s of srcs) { try { s.stop(t + fade * 1.5); } catch { /* */ } }
      setTimeout(() => { try { master.disconnect(); } catch { /* */ } }, fade * 1500 + 300);
      drop = tap = Infinity;
    },
  };
}
