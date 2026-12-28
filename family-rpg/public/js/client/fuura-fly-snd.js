// 「フウラと飛ぶ」の 音（曲は 表の bgm）
export const SND = {
  snd(id, v = 1) {
    const A = this.game.audio, T = (f, d, o = {}) => A.tone?.(f, d, { ...o, vol: (o.vol || 0.1) * v }), N = (d, o = {}) => A.noise?.(d, { ...o, vol: (o.vol || 0.2) * v });
    if (id === 'shot') { N(0.14, { vol: 0.16, type: 'bandpass', from: 1200, to: 4200, q: 1.4 }); T(700, 0.12, { type: 'triangle', vol: 0.1, slide: 1300 }); } else if (id === 'shot2') N(0.12, { vol: 0.07, type: 'bandpass', from: 1000, to: 3200, q: 1.4 });
    else if (id === 'burst') { N(0.2, { vol: 0.34, from: 2600, to: 240 }); T(240, 0.14, { type: 'triangle', vol: 0.16, slide: 90 }); } else if (id === 'hurt') { N(0.42, { vol: 0.5, from: 1500, to: 70 }); T(120, 0.4, { type: 'triangle', vol: 0.26, slide: 46 }); }
    else if (id === 'warn') N(0.5, { vol: 0.09, type: 'bandpass', from: 380, to: 900, q: 2 }); else if (id === 'flap') N(0.26, { vol: 0.12, type: 'lowpass', from: 520, to: 130 }); else if (id === 'fall') { N(1.4, { vol: 0.3, type: 'bandpass', from: 1600, to: 160, q: 0.9 }); T(520, 1.2, { type: 'triangle', vol: 0.07, slide: 120 }); }
  },
  // 風の 音（かさねて 鳴らす。強さは 表の hum と 風の 筋）・はばたき・曲
  wind(now) {
    const s = this.st, F = s.F, D = s.p.D, S = F.secs.find((q) => D < q.end) || F.secs.at(-1), hush = S.events.some(([d, k]) => k === 'hush' && D > d); if (s.ph === 'fly' && F.bgm !== this.bgm) { this.bgm = F.bgm; this.phase = -1; this.game.audio.play?.(F.bgm); }
    // 曲の だん: 区切りごとに 0・1・2。フウラが 鳴く 少し 前から 3（曲が 引く）
    const k = F.secs.indexOf(S), cry = S.events.find(([, q]) => q === 'cry')?.[0], ph = cry !== undefined && D > cry - 33 ? 3 : k; if (s.ph === 'fly' && this.phase !== ph) { this.phase = ph; this.game.audio.setPhase?.(ph); } if (cry !== undefined && D >= cry && D < cry + 20 && s.ph === 'fly' && s.cried !== s.no) { s.cried = s.no; this.game.audio.sfx?.('c18a_fuura'); }
    if (s.ph === 'fly' && !hush && now > (this.windAt || 0)) { this.windAt = now + 700; const h = S.hum * 0.8 + (s.wind ? 0.35 : 0) + (s.gust ? 0.4 : 0), f = 260 + 340 * Math.random(); this.game.audio.noise?.(1.5, { vol: 0.03 + 0.09 * h, type: 'bandpass', from: f, to: f * (0.7 + 0.8 * Math.random()), q: 0.8 }); }
    const beat = Math.floor((s.pose.ph - 1.2) / (Math.PI * 2)); if (beat !== s.beat) { s.beat = beat; if (s.ph === 'fly' && s.pose.power > 0.4) this.snd('flap'); }
  },
};
