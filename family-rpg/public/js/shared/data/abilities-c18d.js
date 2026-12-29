// 第6部 第1章 第4幕の 魔物・借り巣・息づまり・大息づまりの 技（戦いの 係。abilities.js で まぜる。きまりは abilities-c18a.js と おなじ。文は docs/part6/serifu-c18d.txt）※ ネタバレ注意
// 呪文の ダメージは base（thr: 99 で 魔力に よらない）
// とくべつな こうか（shared/battle-c18d.js）: c18kEnter 命令「先に入る」・c18kShift 巣を 移る・c18kClimb 登って もどる ／ c18iBlow 命令「息を吐く」・c18iHeavy 重い風・c18iStill 息を 止める・c18iSnore いびきが とぎれる（前ぶれ）・c18iRoar 大いびき
// 絵は ぜんぶ 主役の 見える skfx の 形（client/render/skfx-m19.js）
export const ENTER = 'm19k_enter', SHIFT = 'm19k_shift', CLIMB = 'm19k_climb';
export const BLOW = 'm19i_blow', HEAVY = 'm19i_heavy', STILL = 'm19i_still', SNORE = 'm19o_snore', ROAR = 'm19o_roar';
const M = { kind: 'monster', mp: 0 };
const me = (name, kana, type, desc) => ({ name, kana, ...M, target: 'self', effect: { type }, cast: '', anim: 'charge', desc });
const cmd = (name, kana, type, desc) => ({ name, kana, kind: 'skill', mp: 0, target: 'self', noAuto: true, cmdOnly: true, effect: { type }, cast: '', anim: 'charge', desc });
const own = (name, kana, mp, target, effect, cast, anim, desc, more = {}) => ({ name, kana, kind: 'monster', mp, target, ...more, effect, cast, anim, desc });
const two = (...parts) => ({ type: 'multi', parts });

export const C18D_ABILITIES = {
  // ── 空き巣グモ ──
  m19_ak_drop: own('足音なし', 'あしおとなし', 6, 'enemy', two({ type: 'phys', mult: 1.52 }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}は、音もなく下りて来た！', 'slash_heavy', '糸一本で、真上から下りる。1体にダメージ。守りを下げる事がある。'),
  m19_ak_web: own('留守の糸', 'るすのいと', 9, 'enemies', two({ type: 'phys', mult: 0.8 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.32 }), '{a}は、留守の糸を張った！', 'quake', '帰り道に、糸を張る。敵みんなにダメージ。素早さを下げる事がある。'),
  // ── 枝ひろい ──
  m19_eh_swing: own('拾った枝', 'ひろったえだ', 6, 'enemy', { type: 'phys', mult: 1.62 }, '{a}は、拾った枝で打ってきた！', 'smash', '一番良い枝で、打つ。1体に大きなダメージ。'),
  m19_eh_pile: own('枝の山', 'えだのやま', 8, 'allies', two({ type: 'buff', stat: 'def', mult: 1.2, dur: 28 }, { type: 'regen', base: [30, 38], thr: 70, dur: 16 }), '{a}は、枝を積んで、かくれた！', 'heal_dance', '枝を積んで、みんなをかくす。味方みんなの守りを上げ、少しずつ回復する。'),
  // ── 羽ぬけ ──
  m19_hn_heap: own('羽だまり', 'はねだまり', 9, 'enemies', two({ type: 'magic', base: [134, 148], thr: 99, element: 'wind' }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}が、まわりに積もった！', 'wind_petal', '軽い羽が、いつの間にか重い。敵みんなに風のダメージ。力を下げる事がある。'),
  m19_hn_wish: own('風だのみ', 'かぜだのみ', 8, 'allies', two({ type: 'buff', stat: 'mag', mult: 1.16, dur: 28 }, { type: 'buff', stat: 'agi', mult: 1.12, dur: 28 }), '{a}は、風を待っている……来ない。', 'heal_dance', '風が来れば、飛べるはず。味方みんなの魔力と素早さを上げる。'),
  // ── 殻かぶり ──
  m19_kk_bump: own('殻ごと', 'からごと', 6, 'enemy', two({ type: 'phys', mult: 1.5 }, { type: 'debuff', stat: 'agi', mult: 0.86, chance: 0.3 }), '{a}は、殻ごとぶつかってきた！', 'smash', '前が見えないまま、ぶつかる。1体にダメージ。素早さを下げる事がある。'),
  m19_kk_hide: own('殻の中', 'からのなか', 9, 'allies', two({ type: 'heal', base: [150, 180], thr: 99 }, { type: 'buff', stat: 'def', mult: 1.14, dur: 26 }), '{a}は、殻に引っ込んだ！', 'heal_dance', '中は、思ったより広い。味方みんなのHPを回復し、守りを上げる。'),
  // ── 年輪うず ──
  m19_nr_year: own('一年分', 'いちねんぶん', 7, 'enemy', two({ type: 'magic', base: [236, 262], thr: 99, element: 'light' }, { type: 'debuff', stat: 'def', mult: 0.87, chance: 0.28 }), '{a}は、一年分、回った！', 'holy', '年輪一つ分、回る。1体に光のダメージ。守りを下げる事がある。'),
  m19_nr_hundred: own('百年分', 'ひゃくねんぶん', 11, 'enemies', { type: 'magic', base: [152, 170], thr: 99, element: 'wind' }, '{a}は、百年分、回った！', 'wind_petal', '年輪百こ分、回る。自分も目が回る。敵みんなに風のダメージ。'),
  // ── 葉ずれ ──
  m19_hz_edge: own('うす刃', 'うすば', 6, 'enemy', two({ type: 'phys', mult: 0.8, hits: 2 }, { type: 'debuff', stat: 'atk', mult: 0.87, chance: 0.28 }), '{a}の葉が、うすく切った！', 'slash_heavy', '紙より薄い葉で、2回切る。1体を2回攻撃。力を下げる事がある。'),
  m19_hz_rustle: own('ざわめき', 'ざわめき', 9, 'enemies', two({ type: 'magic', base: [130, 144], thr: 99, element: 'dark' }, { type: 'debuff', stat: 'mag', mult: 0.87, chance: 0.28 }), '葉が、一斉に、ざわめいた！', 'void', '風も無いのに、鳴る。敵みんなに闇のダメージ。魔力を下げる事がある。'),

  // ── 借り巣 ──
  m19k_peck: { name: 'つつき', kana: 'つつき', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.54 }, cast: '{a}が、巣の中から、{t}をつついた！', anim: 'slash_heavy', desc: '巣の中から、するどくつつく。1体にダメージ。' },
  m19k_rain: { name: '羽の雨', kana: 'はねのあめ', ...M, target: 'enemies', effect: { type: 'magic', base: [350, 380], thr: 99, element: 'wind' }, cast: 'よその巣の羽が、降って来た！', anim: 'wind_petal', desc: 'よその巣の羽を、まき散らす。全員に風のダメージ。' },
  m19k_twig: { name: '折った枝', kana: 'おったえだ', ...M, target: 'self', effect: { type: 'buff', stat: 'atk', mult: 1.2, dur: 24 }, cast: '{a}は、枝を折って、体にさした！', anim: 'charge', desc: 'よその巣の枝を、体にさす。力が上がる。' },
  [SHIFT]: me('巣移り', 'すうつり', 'c18kShift', '枝のゆれた巣へ、移る。先に人が入っていれば、別の巣へ行く。'),
  [CLIMB]: me('登って来る', 'のぼってくる', 'c18kClimb', '折れた枝を伝って、葉の巣へもどる。'),
  [ENTER]: cmd('先に入る', 'さきにはいる', 'c18kEnter', '枝のゆれた巣へ、先に入る。借り巣は、その巣へ入れない。入った人は、つつき出される。'),

  // ── 息づまり ──
  m19i_knob: { name: 'こぶで打つ', kana: 'こぶでうつ', ...M, target: 'enemy', effect: { type: 'phys', mult: 0.455 }, cast: '木のこぶが、{t}を打った！', anim: 'smash', desc: '重い木のこぶで打つ。1体にダメージ。' },
  m19i_whirl: { name: '胸のうず', kana: 'むねのうず', ...M, target: 'enemies', effect: { type: 'magic', base: [208, 230], thr: 99, element: 'wind' }, cast: '{a}の胸で、葉と古い羽が、うずを巻いた！', anim: 'wind_petal', desc: '胸にたまった葉と羽が、うずを巻く。全員に風のダメージ。' },
  [HEAVY]: me('息を送る', 'いきをおくる', 'c18iHeavy', '重い風を、こぶの向いた人の胸へ送る。身を守っていれば、入らない。'),
  [STILL]: me('止まる息', 'とまるいき', 'c18iStill', '息を止める。次に動くまで、風が入らない。'),
  [BLOW]: cmd('息を吐く', 'いきをはく', 'c18iBlow', '胸にたまった風を、吐き返す。たまるほど強い。同じ間に二人が吐くと、ぶつかってむせる。'),

  // ── 大息づまり ──
  m19o_roll: { name: '寝返り', kana: 'ねがえり', ...M, target: 'enemies', effect: { type: 'phys', mult: 0.26 }, cast: '根が、うねった！　全員、足をすくわれた！', anim: 'quake', desc: '寝返りを打つ。全員にダメージ。' },
  [SNORE]: me('いびきのとぎれ', 'いびきのとぎれ', 'c18iSnore', 'いびきが、急に止まる。次の番に、大いびきが来る。身を守っていれば、風は入らない。'),
  [ROAR]: me('大いびき', 'おおいびき', 'c18iRoar', '根の底をゆらす、大いびき。守っていない人の胸に、風が二つ入る。'),
};
