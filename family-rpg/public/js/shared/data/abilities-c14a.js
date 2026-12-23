// 第4部 第3章 第1幕「霧の向こう」の 魔物・ガブロク・フエフキンの 技（B: 戦い。abilities.js で まぜる）
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）。レベル22から 0.7倍に なる（battle.js の enemyFixedScale）
// とくべつな こうか（shared/battle-c14a.js の c14aEffect）:
//   c14aListen … 笛の 音に 耳を すませる（ガブロクの 前ぶれ。攻撃 しない）・c14aCall … 子ネズミを 呼ぶ・c14aDaze … 笛が 聞こえなく なって きょろきょろ（止められた つぎの 番）
//   c14aSong … 曲を 吹き始める（フエフキンの 前ぶれ。攻撃 しない。どの 曲かは battle-c14a.js が 決める）・c14aMarch・c14aLull・c14aDance … その 曲の こと
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m4.js。敵が 使っても 味方が 使っても 出る）。anim は それが 使えない 時の かわり
export const LISTEN = 'm14g_listen';
export const CALL = 'm14g_call';
export const DAZE = 'm14g_daze';
export const SONG = 'm14p_song';
export const SONG_ACT = { march: 'm14p_march', lull: 'm14p_lull', dance: 'm14p_dance' };
export const C14A_ABILITIES = {
  // ── おさらくん ──
  m14_pl_spin: {
    name: 'くるくる皿回し', kana: 'くるくるさらまわし', kind: 'monster', mp: 3, target: 'enemy',
    effect: { type: 'phys', mult: 1.38 }, cast: '{a}が、くるくる回りながら、{t}にぶつかった！', anim: 'smash',
    desc: 'お皿の体をくるくる回して、1体に大きなダメージ。',
  },
  m14_pl_shine: {
    name: 'ぴかぴかみがき', kana: 'ぴかぴかみがき', kind: 'monster', mp: 6, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'def', mult: 1.25, dur: 30 }, cast: 'きゅっ、きゅっ！{a}が、みんなをぴかぴかにみがいた！', anim: 'heal_dance',
    desc: 'きゅっきゅとみがいて、味方みんなの守りを上げる。',
  },
  // ── きりわらべ ──
  m14_ms_touch: {
    name: 'ひんやりおでこ', kana: 'ひんやりおでこ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [206, 228], thr: 99, element: 'ice' }, { type: 'debuff', stat: 'agi', mult: 0.85, chance: 0.25 }] }, cast: '{a}の冷たい手が、{t}のおでこに、ぴとっ！', anim: 'ice1',
    desc: '冷たい手でおでこにさわって、1体に氷のダメージ。素早さを下げることがある。',
  },
  m14_ms_hide: {
    name: '霧のかくれんぼ', kana: 'きりのかくれんぼ', kind: 'monster', mp: 8, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [116, 130], thr: 99, element: 'wind' }, { type: 'status', status: 'blind', chance: 0.2, turns: [2, 2] }] }, cast: '「もういいかい？」…{a}の霧が、辺り一面に広がった！', anim: 'void',
    desc: '白い霧を広げて、敵みんなに風のダメージ。前が見えなくなることがある。',
  },
  // ── からぶくろ ──
  m14_sk_suck: {
    name: 'ごっそり吸い込み', kana: 'ごっそりすいこみ', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'drainHp', mult: 1.3 }, cast: '{a}が、大きく口を開けて、{t}の元気を吸い込んだ！', anim: 'void',
    desc: '大きな口で吸い込んで、1体にダメージ。減らした分の半分、自分のHPが回復する。',
  },
  m14_sk_puff: {
    name: '粉吹雪', kana: 'こなふぶき', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [120, 134], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.25 }] }, cast: '{a}が、ぼふーっ！真っ白な粉が、吹雪のように舞った！', anim: 'wind_petal',
    desc: '底に残った粉を吹き出して、敵みんなに風のダメージ。力を下げることがある。',
  },
  // ── つられネズミ ──
  m14_mo_parade: {
    name: 'ネズミの大行列', kana: 'ねずみのだいぎょうれつ', kind: 'monster', mp: 5, target: 'enemy',
    effect: { type: 'phys', mult: 0.5, hits: 3 }, cast: 'トコトコトコ…{a}の後ろに、ネズミの長い列ができた！', anim: 'slash_heavy',
    desc: '仲間のネズミが列になって、1体を次々にかじる。3回ダメージ。',
  },
  m14_mo_dance: {
    name: 'つられステップ', kana: 'つられすてっぷ', kind: 'monster', mp: 7, target: 'allies', role: 'sup',
    effect: { type: 'buff', stat: 'agi', mult: 1.25, dur: 30 }, cast: '{a}の足が、勝手に踊り始めた！みんなも、つられて踊り始めた！', anim: 'heal_dance',
    desc: '楽しいステップで、味方みんなの素早さを上げる。',
  },
  // ── おさじ兵 ──
  m14_sp_scoop: {
    name: 'てんこもりすくい', kana: 'てんこもりすくい', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'phys', mult: 1.36, debuff: { stat: 'def', mult: 0.85, dur: 25, chance: 0.3 } }, cast: '{a}が、大きなおさじで、{t}をひょいっとすくい上げた！', anim: 'smash',
    desc: '大きなおさじですくい上げて、1体に大きなダメージ。守りを下げることがある。',
  },
  m14_sp_soup: {
    name: 'あつあつスープ', kana: 'あつあつすーぷ', kind: 'monster', mp: 9, target: 'enemies',
    effect: { type: 'magic', base: [124, 138], thr: 99, element: 'fire' }, cast: '{a}が、大なべのスープを、ざっぱーん！「熱いうちに、どうぞ！」', anim: 'fire2',
    desc: '大なべのスープをまいて、敵みんなに炎のダメージ。',
  },
  // ── ころがりダル ──
  m14_br_roll: {
    name: '止まらない大玉', kana: 'とまらないおおだま', kind: 'monster', mp: 7, target: 'enemies',
    effect: { type: 'phys', mult: 0.92 }, cast: 'ゴロゴロゴロゴロ…{a}が、止まれなくなった！', anim: 'quake',
    desc: '止まれなくなって転がり、敵みんなにダメージ。',
  },
  m14_br_pop: {
    name: 'すっぽんぶた', kana: 'すっぽんぶた', kind: 'monster', mp: 4, target: 'enemy',
    effect: { type: 'magic', base: [212, 234], thr: 99, element: 'blast' }, cast: '{a}のふたが…すっぽーーん！{t}めがけて飛んだ！', anim: 'blast1',
    desc: 'ふたを勢いよく飛ばして、1体に爆発のダメージ。',
  },

  // ── 中ボス: 大ネズミのガブロク ──
  m14g_bite: {
    name: '大きながぶりつき', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.4 }, cast: '{a}が、大きな前歯で、{t}にがぶりついた！', anim: 'slash_heavy',
    desc: '大きな前歯でがぶりついて、1人にダメージ。',
  },
  m14g_tail: {
    name: 'しっぽの一回転', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.38 }, cast: '{a}が、ぐるんと回って、長いしっぽで{t}をはたいた！', anim: 'smash',
    desc: '長いしっぽではたいて、1人にダメージ。',
  },
  m14g_burp: {
    name: 'チーズのげっぷ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [236, 258], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.85, chance: 0.2 }] }, cast: '{a}「…げふーーっ」\nチーズのにおいが、辺り一面に広がった！', anim: 'void',
    desc: 'くさいげっぷで、敵みんなに風のダメージ。力を下げることがある。',
  },
  m14g_crate: {
    name: '木箱くずし', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'phys', mult: 0.29 }, cast: '{a}が、ドンと柱にぶつかると、積んであった木箱が、くずれてきた！', anim: 'quake',
    desc: '積んである木箱をくずして、敵みんなにダメージ。',
  },
  m14g_nibble: {
    name: 'こそこそかじり', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.5 }, cast: '{a}が、{t}のくつを、かじかじかじ！', anim: 'slash_heavy',
    desc: 'こっそり近づいて、1人をかじる。',
  },
  [LISTEN]: {
    name: '耳をすませる', kind: 'monster', target: 'self',
    effect: { type: 'c14aListen' }, cast: '', anim: 'charge',
    desc: '笛の音に、耳をすませる。次の番に、子ネズミを呼ぶ。ねむり・沈黙・音の技で、笛の音は聞こえなくなる。',
  },
  [CALL]: {
    name: '子ネズミを呼ぶ', kind: 'monster', target: 'self',
    effect: { type: 'c14aCall' }, cast: '', anim: 'charge',
    desc: '笛の音につられた子ネズミたちを、呼び集める。',
  },
  [DAZE]: {
    name: 'きょろきょろ', kind: 'monster', target: 'self',
    effect: { type: 'c14aDaze' }, cast: '', anim: 'charge',
    desc: '笛の音が聞こえなくなって、きょろきょろしている。',
  },

  // ── 幕の ボス: 笛吹きフエフキン ──
  m14p_poke: {
    name: '笛のひと突き', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'phys', mult: 0.36 }, cast: '{a}が、くるりと笛を回して、{t}をつついた！', anim: 'smash',
    desc: '長い笛でつついて、1人にダメージ。',
  },
  m14p_note: {
    name: 'はねる音符', kind: 'monster', mp: 0, target: 'enemy',
    effect: { type: 'magic', base: [318, 344], thr: 99, element: 'light' }, cast: '{a}の笛から飛び出した音符が、ぴょんぴょんはねて、{t}に当たった！', anim: 'holy',
    desc: 'はねる音符を飛ばして、1人に光のダメージ。',
  },
  m14p_gust: {
    name: 'つむじ風の調べ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'magic', base: [240, 262], thr: 99, element: 'wind' }, cast: '{a}の笛の音が、つむじ風に変わった！', anim: 'wind_petal',
    desc: '笛の音でつむじ風を起こして、敵みんなに風のダメージ。',
  },
  m14p_off: {
    name: '調子っぱずれ', kind: 'monster', mp: 0, target: 'enemies',
    effect: { type: 'multi', parts: [{ type: 'magic', base: [230, 252], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'def', mult: 0.85, chance: 0.25 }] }, cast: '{a}「おっと、指がすべった」\nプピィーーッ！耳が、キーンとする！', anim: 'void',
    desc: 'ひどい音を鳴らして、敵みんなに闇のダメージ。守りを下げることがある。',
  },
  [SONG]: {
    name: '曲を吹き始める', kind: 'monster', target: 'self',
    effect: { type: 'c14aSong' }, cast: '', anim: 'charge',
    desc: '曲を吹き始める。曲ごとに、次に起きることが決まっている（行進・子守歌・踊り）。',
  },
  [SONG_ACT.march]: {
    name: '行進の曲', kind: 'monster', target: 'enemies',
    effect: { type: 'c14aMarch' }, cast: '', anim: 'quake',
    desc: 'おもちゃの兵隊の大行進が、みんなをふみつぶす大ダメージ。守っていれば、小さくなる。',
  },
  [SONG_ACT.lull]: {
    name: '子守歌', kind: 'monster', target: 'enemies',
    effect: { type: 'c14aLull' }, cast: '', anim: 'void',
    desc: 'じっとしている人と、守っている人を、ねむらせる。体を動かしていれば、ねむらない。',
  },
  [SONG_ACT.dance]: {
    name: '踊りの曲', kind: 'monster', target: 'enemy',
    effect: { type: 'c14aDance' }, cast: '', anim: 'smash',
    desc: '名前を呼ばれた1人が、つられて踊って、仲間をなぐってしまう。その人が守っていれば、ふんばれる。',
  },
};
